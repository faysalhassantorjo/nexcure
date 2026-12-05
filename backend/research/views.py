from django.contrib.auth import update_session_auth_hash
from django.db import transaction
from django.db.models import Q
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny, DjangoModelPermissionsOrAnonReadOnly, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from .models import (
    OrganizationalRole,
    Project,
    ProjectJoinRequest,
    ProjectMembership,
    Publication,
    ResearchDomain,
    ResearcherProfile,
    RoleAssignment,
)
from .permissions import (
    IsAdminGroup,
    OrganizationalRolePermission,
    ProjectJoinRequestPermission,
    ProjectPermission,
    ResearchDomainPermission,
    ResearcherProfilePermission,
    RoleAssignmentPermission,
    is_in_group,
)
from .serializers import (
    ChangePasswordSerializer,
    LoginSerializer,
    OrganizationalRoleSerializer,
    ProjectJoinRequestSerializer,
    ProjectMembershipSerializer,
    ProjectSerializer,
    PublicationSerializer,
    RegisterSerializer,
    ResearchDomainSerializer,
    ResearcherProfileSerializer,
    RoleAssignmentSerializer,
    UserSystemRoleUpdateSerializer,
)


def _serialize_user_payload(user):
    profile = getattr(user, "researcher_profile", None)
    if profile is not None:
        return ResearcherProfileSerializer(profile).data
    group = user.groups.first()
    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "system_role": group.name if group else "Members",
        "permissions": sorted(user.get_all_permissions()),
    }


def _issue_jwt_response(user, status_code=status.HTTP_200_OK):
    refresh = RefreshToken.for_user(user)
    return Response(
        {
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "user": _serialize_user_payload(user),
        },
        status=status_code,
    )


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return _issue_jwt_response(user, status_code=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        return _issue_jwt_response(user, status_code=status.HTTP_200_OK)


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data["new_password"])
        request.user.save(update_fields=["password"])
        update_session_auth_hash(request, request.user)
        return Response({"detail": "Password updated successfully."}, status=status.HTTP_200_OK)


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(_serialize_user_payload(request.user))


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
        url_path="system-role",
        permission_classes=[IsAdminGroup],
    )
    def set_system_role(self, request, pk=None):
        profile = self.get_object()
        serializer = UserSystemRoleUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        target_group = serializer.validated_data["system_role"]

        if profile.user_id == request.user.id and target_group.name != "Admin":
            return Response(
                {"detail": "An Admin cannot remove their own Admin system role."},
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


class OrganizationalRoleViewSet(viewsets.ModelViewSet):
    queryset = OrganizationalRole.objects.prefetch_related("assignments").all()
    serializer_class = OrganizationalRoleSerializer
    permission_classes = [OrganizationalRolePermission]

    def perform_destroy(self, instance):
        if instance.assignments.filter(active=True).exists():
            raise ValidationError(
                "Cannot delete an Organizational Role that still has active assignments."
            )
        instance.delete()


class RoleAssignmentViewSet(viewsets.ModelViewSet):
    queryset = RoleAssignment.objects.select_related(
        "researcher", "role", "domain", "assigned_by"
    ).all()
    serializer_class = RoleAssignmentSerializer
    permission_classes = [RoleAssignmentPermission]

    def perform_create(self, serializer):
        researcher = serializer.validated_data["researcher"]
        role = serializer.validated_data["role"]
        domain = serializer.validated_data.get("domain")
        if RoleAssignment.objects.filter(
            researcher=researcher, role=role, domain=domain, active=True
        ).exists():
            raise ValidationError(
                "This user already holds an active assignment for the selected role and domain."
            )
        admin_profile = getattr(self.request.user, "researcher_profile", None)
        serializer.save(assigned_by=admin_profile)

    @action(detail=True, methods=["post"], url_path="toggle-active")
    def toggle_active(self, request, pk=None):
        assignment = self.get_object()
        assignment.active = not assignment.active
        assignment.end_date = None if assignment.active else timezone.localdate()
        assignment.save(update_fields=["active", "end_date"])
        return Response(RoleAssignmentSerializer(assignment).data)

