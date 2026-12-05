from django.db import transaction
from django.db.models import Q
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import DjangoModelPermissionsOrAnonReadOnly, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    Project,
    ProjectJoinRequest,
    ProjectMembership,
    Publication,
    ResearchDomain,
    ResearcherProfile,
)
from .permissions import (
    IsAdminGroup,
    ProjectJoinRequestPermission,
    ProjectPermission,
    ResearchDomainPermission,
    ResearcherProfilePermission,
    is_in_group,
)
from .serializers import (
    ProjectJoinRequestSerializer,
    ProjectMembershipSerializer,
    ProjectSerializer,
    PublicationSerializer,
    ResearchDomainSerializer,
    ResearcherProfileSerializer,
    UserGroupUpdateSerializer,
)


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile = getattr(request.user, "researcher_profile", None)
        if profile is not None:
            return Response(ResearcherProfileSerializer(profile).data)
        group = request.user.groups.first()
        return Response(
            {
                "id": request.user.id,
                "username": request.user.username,
                "email": request.user.email,
                "system_group": group.name if group else "Members",
                "permissions": sorted(request.user.get_all_permissions()),
            }
        )


class ResearchDomainViewSet(viewsets.ModelViewSet):
    queryset = ResearchDomain.objects.all()
    serializer_class = ResearchDomainSerializer
    permission_classes = [ResearchDomainPermission]

    def perform_destroy(self, instance):
        if instance.projects.exists():
            raise ValidationError(
                "Cannot delete a Research Domain that still has assigned projects."
            )
        instance.delete()


class ProjectViewSet(viewsets.ModelViewSet):
    queryset = Project.objects.select_related(
        "domain", "principal_investigator", "research_lead"
    ).prefetch_related("published_links", "memberships")
    serializer_class = ProjectSerializer
    permission_classes = [ProjectPermission]


class ResearcherProfileViewSet(viewsets.ModelViewSet):
    queryset = ResearcherProfile.objects.select_related("user", "domain").all()
    serializer_class = ResearcherProfileSerializer
    permission_classes = [ResearcherProfilePermission]

    @action(
        detail=True,
        methods=["patch"],
        url_path="system-group",
        permission_classes=[IsAdminGroup],
    )
    def set_system_group(self, request, pk=None):
        profile = self.get_object()
        serializer = UserGroupUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        target_group = serializer.validated_data["group"]

        if profile.user_id == request.user.id and target_group.name != "Admin":
            return Response(
                {"detail": "An Admin cannot remove their own Admin group membership."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        profile.user.groups.set([target_group])
        return Response(ResearcherProfileSerializer(profile).data)


class ProjectMembershipViewSet(viewsets.ModelViewSet):
    queryset = ProjectMembership.objects.select_related("project", "researcher").all()
    serializer_class = ProjectMembershipSerializer
    permission_classes = [DjangoModelPermissionsOrAnonReadOnly]


class ProjectJoinRequestViewSet(viewsets.ModelViewSet):
    queryset = ProjectJoinRequest.objects.select_related(
        "project", "requester", "reviewed_by"
    ).all()
    serializer_class = ProjectJoinRequestSerializer
    permission_classes = [ProjectJoinRequestPermission]

    def get_queryset(self):
        user = self.request.user
        if is_in_group(user, "Admin"):
            return super().get_queryset()
        profile = getattr(user, "researcher_profile", None)
        if profile is None:
            return ProjectJoinRequest.objects.none()
        return (
            super()
            .get_queryset()
            .filter(
                Q(requester=profile)
                | Q(project__principal_investigator=profile)
                | Q(project__research_lead=profile)
            )
            .distinct()
        )

    def perform_create(self, serializer):
        profile = getattr(self.request.user, "researcher_profile", None)
        if profile is None:
            raise ValidationError("Authenticated user must have a ResearcherProfile.")
        project = serializer.validated_data["project"]
        if ProjectMembership.objects.filter(project=project, researcher=profile).exists():
            raise ValidationError("You are already a member of this project.")
        if ProjectJoinRequest.objects.filter(
            project=project, requester=profile, status="Pending"
        ).exists():
            raise ValidationError("A pending join request already exists for this project.")
        serializer.save(requester=profile, status="Pending")

    @action(detail=True, methods=["post"])
    @transaction.atomic
    def approve(self, request, pk=None):
        join_request = self.get_object()
        if join_request.status != "Pending":
            return Response(
                {"detail": "Join request has already been resolved."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        reviewer = getattr(request.user, "researcher_profile", None)
        join_request.status = "Approved"
        join_request.reviewed_by = reviewer
        join_request.save(update_fields=["status", "reviewed_by"])

        ProjectMembership.objects.get_or_create(
            project=join_request.project,
            researcher=join_request.requester,
            defaults={
                "role": join_request.requested_role,
                "task": join_request.message[:255],
            },
        )
        return Response(ProjectJoinRequestSerializer(join_request).data)

    @action(detail=True, methods=["post"])
    def decline(self, request, pk=None):
        join_request = self.get_object()
        if join_request.status != "Pending":
            return Response(
                {"detail": "Join request has already been resolved."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        reviewer = getattr(request.user, "researcher_profile", None)
        join_request.status = "Declined"
        join_request.reviewed_by = reviewer
        join_request.save(update_fields=["status", "reviewed_by"])
        return Response(ProjectJoinRequestSerializer(join_request).data)


class PublicationViewSet(viewsets.ModelViewSet):
    queryset = Publication.objects.select_related("domain").prefetch_related(
        "authors", "projects"
    )
    serializer_class = PublicationSerializer
    permission_classes = [DjangoModelPermissionsOrAnonReadOnly]
