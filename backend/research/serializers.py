from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.models import Group
from django.contrib.auth.password_validation import validate_password
from django.db import transaction
from django.db.models import Q
from django.utils.text import slugify
from rest_framework import serializers

from .models import (
    OrganizationalRole,
    Project,
    ProjectJoinRequest,
    ProjectMembership,
    Publication,
    PublishedLink,
    ResearchDomain,
    ResearcherProfile,
    RoleAssignment,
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
    username = serializers.CharField(source="user.username", read_only=True)
    system_role = serializers.SerializerMethodField()
    permissions = serializers.SerializerMethodField()

    class Meta:
        model = ResearcherProfile
        fields = [
            "id",
            "user",
            "username",
            "slug",
            "name",
            "email",
            "professional_title",
            "domain",
            "status",
            "system_role",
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
        read_only_fields = ["user", "username", "system_role", "permissions"]

    def get_system_role(self, obj) -> str:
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


class OrganizationalRoleSerializer(serializers.ModelSerializer):
    active_holders_count = serializers.SerializerMethodField()

    class Meta:
        model = OrganizationalRole
        fields = [
            "id",
            "title",
            "category",
            "rank_order",
            "description",
            "active_holders_count",
        ]

    def get_active_holders_count(self, obj) -> int:
        return obj.assignments.filter(active=True).count()


class RoleAssignmentSerializer(serializers.ModelSerializer):
    researcher_name = serializers.CharField(source="researcher.name", read_only=True)
    role_title = serializers.CharField(source="role.title", read_only=True)
    role_category = serializers.CharField(source="role.category", read_only=True)
    domain_title = serializers.CharField(source="domain.title", read_only=True)

    class Meta:
        model = RoleAssignment
        fields = [
            "id",
            "researcher",
            "researcher_name",
            "role",
            "role_title",
            "role_category",
            "domain",
            "domain_title",
            "start_date",
            "end_date",
            "active",
            "assigned_by",
        ]
        read_only_fields = ["assigned_by"]


class UserSystemRoleUpdateSerializer(serializers.Serializer):
    system_role = serializers.ChoiceField(choices=["Admin", "Researchers", "Members"])

    def validate_system_role(self, value: str) -> Group:
        try:
            return Group.objects.get(name=value)
        except Group.DoesNotExist as exc:
            raise serializers.ValidationError(
                f"System Role '{value}' is not seeded. Run 'python manage.py seed_groups'."
            ) from exc


class RegisterSerializer(serializers.Serializer):
    username = serializers.RegexField(
        regex=r"^[a-zA-Z0-9._-]{3,32}$",
        max_length=32,
        error_messages={
            "invalid": (
                "Username must be 3–32 characters and may only contain letters, "
                "numbers, dots, underscores, or hyphens."
            )
        },
    )
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8, trim_whitespace=False)

    def validate_username(self, value: str) -> str:
        clean = value.strip()
        if User.objects.filter(username__iexact=clean).exists():
            raise serializers.ValidationError("That username is already registered.")
        return clean

    def validate_email(self, value: str) -> str:
        clean = value.strip().lower()
        if (
            User.objects.filter(email__iexact=clean).exists()
            or ResearcherProfile.objects.filter(email__iexact=clean).exists()
        ):
            raise serializers.ValidationError("An account with that email address already exists.")
        return clean

    def validate_password(self, value: str) -> str:
        validate_password(value)
        return value

    @transaction.atomic
    def create(self, validated_data):
        username = validated_data["username"]
        email = validated_data["email"]
        password = validated_data["password"]

        user = User.objects.create_user(username=username, email=email, password=password)
        members_group, _ = Group.objects.get_or_create(name="Members")
        user.groups.add(members_group)

        default_domain = ResearchDomain.objects.first()
        if default_domain is not None:
            parts = [part for part in username.replace(".", " ").replace("_", " ").replace("-", " ").split() if part]
            display_name = " ".join(p.capitalize() for p in parts) if parts else username
            words = display_name.split()
            initials = (
                f"{words[0][0]}{words[1][0]}".upper()
                if len(words) >= 2
                else display_name[:2].upper() or "NX"
            )
            base_slug = slugify(username) or "member"
            slug = base_slug
            counter = 1
            while ResearcherProfile.objects.filter(slug=slug).exists():
                counter += 1
                slug = f"{base_slug}-{counter}"

            ResearcherProfile.objects.create(
                user=user,
                slug=slug,
                name=display_name,
                email=email,
                professional_title="Research Portal Member",
                domain=default_domain,
                status="Active",
                avatar_tone="sage",
                initials=initials,
                biography="Registered member of the NexCure Research Lab workspace.",
            )

        return user


class LoginSerializer(serializers.Serializer):
    identifier = serializers.CharField(trim_whitespace=True)
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        identifier = attrs.get("identifier", "").strip()
        password = attrs.get("password", "")
        if not identifier or not password:
            raise serializers.ValidationError("Username or email and password are required.")

        candidate = User.objects.filter(
            Q(username__iexact=identifier) | Q(email__iexact=identifier)
        ).first()
        if candidate is None:
            raise serializers.ValidationError("Invalid username/email or password.")

        user = authenticate(
            request=self.context.get("request"),
            username=candidate.username,
            password=password,
        )
        if user is None or not user.is_active:
            raise serializers.ValidationError("Invalid username/email or password.")

        attrs["user"] = user
        return attrs


class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True, trim_whitespace=False)
    new_password = serializers.CharField(write_only=True, min_length=8, trim_whitespace=False)
    confirm_new_password = serializers.CharField(
        write_only=True, required=False, trim_whitespace=False
    )

    def validate_current_password(self, value: str) -> str:
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError("Current password is incorrect.")
        return value

    def validate(self, attrs):
        user = self.context["request"].user
        new_password = attrs["new_password"]
        confirm = attrs.get("confirm_new_password")

        if confirm is not None and new_password != confirm:
            raise serializers.ValidationError(
                {"confirm_new_password": "New password confirmation does not match."}
            )

        if attrs["current_password"] == new_password:
            raise serializers.ValidationError(
                {"new_password": "New password must be different from your current password."}
            )

        validate_password(new_password, user=user)
        return attrs
