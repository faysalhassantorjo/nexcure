from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from rest_framework import serializers

from .models import (
    Project,
    ProjectJoinRequest,
    ProjectMembership,
    Publication,
    PublishedLink,
    ResearchDomain,
    ResearcherProfile,
)

User = get_user_model()


class ResearchDomainSerializer(serializers.ModelSerializer):
    class Meta:
        model = ResearchDomain
        fields = [
            "id",
            "code",
            "slug",
            "title",
            "short_title",
            "summary",
            "vision",
            "cover_image",
            "image_caption",
            "focus_areas",
            "topics",
            "featured",
        ]


class PublishedLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = PublishedLink
        fields = ["id", "title", "venue", "url", "type", "year", "doi"]


class ProjectMembershipSerializer(serializers.ModelSerializer):
    researcher_name = serializers.CharField(source="researcher.name", read_only=True)

    class Meta:
        model = ProjectMembership
        fields = ["id", "project", "researcher", "researcher_name", "role", "task", "joined_date"]


class ProjectSerializer(serializers.ModelSerializer):
    published_links = PublishedLinkSerializer(many=True, read_only=True)
    memberships = ProjectMembershipSerializer(many=True, read_only=True)

    class Meta:
        model = Project
        fields = [
            "id",
            "code",
            "slug",
            "title",
            "domain",
            "status",
            "start_year",
            "last_updated",
            "cover_image",
            "abstract",
            "details_markdown",
            "problem_statement",
            "objectives",
            "methodology",
            "expected_outcomes",
            "principal_investigator",
            "research_lead",
            "datasets",
            "featured",
            "published_links",
            "memberships",
        ]


class ResearcherProfileSerializer(serializers.ModelSerializer):
    system_group = serializers.SerializerMethodField()
    permissions = serializers.SerializerMethodField()

    class Meta:
        model = ResearcherProfile
        fields = [
            "id",
            "user",
            "slug",
            "name",
            "email",
            "professional_title",
            "domain",
            "status",
            "system_group",
            "permissions",
            "avatar_tone",
            "initials",
            "biography",
            "research_interests",
            "expertise",
            "education",
            "links",
            "featured",
        ]
        read_only_fields = ["user", "system_group", "permissions"]

    def get_system_group(self, obj) -> str:
        group = obj.user.groups.first()
        return group.name if group else "Members"

    def get_permissions(self, obj) -> list[str]:
        return sorted(obj.user.get_all_permissions())


class ProjectJoinRequestSerializer(serializers.ModelSerializer):
    requester_name = serializers.CharField(source="requester.name", read_only=True)
    project_code = serializers.CharField(source="project.code", read_only=True)
    project_title = serializers.CharField(source="project.title", read_only=True)

    class Meta:
        model = ProjectJoinRequest
        fields = [
            "id",
            "project",
            "project_code",
            "project_title",
            "requester",
            "requester_name",
            "requested_role",
            "message",
            "submitted_date",
            "status",
            "reviewed_by",
        ]
        read_only_fields = ["requester", "submitted_date", "status", "reviewed_by"]


class PublicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Publication
        fields = [
            "id",
            "title",
            "authors",
            "external_authors",
            "domain",
            "projects",
            "venue",
            "year",
            "type",
            "doi",
            "abstract",
            "external_url",
        ]


class UserGroupUpdateSerializer(serializers.Serializer):
    group = serializers.ChoiceField(choices=["Admin", "Researchers", "Members"])

    def validate_group(self, value: str) -> Group:
        try:
            return Group.objects.get(name=value)
        except Group.DoesNotExist as exc:
            raise serializers.ValidationError(
                f"Django Group '{value}' is not seeded. Run 'python manage.py seed_groups'."
            ) from exc
