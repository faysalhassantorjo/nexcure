from rest_framework.permissions import BasePermission, DjangoModelPermissionsOrAnonReadOnly, SAFE_METHODS


def is_in_group(user, group_name: str) -> bool:
    if not user or not user.is_authenticated:
        return False
    if user.is_superuser:
        return True
    return user.groups.filter(name=group_name).exists()


def is_project_leader(user, project) -> bool:
    if not user or not user.is_authenticated:
        return False
    profile = getattr(user, "researcher_profile", None)
    if profile is None:
        return False
    return (
        project.principal_investigator_id == profile.id
        or project.research_lead_id == profile.id
    )


class ResearchDomainPermission(DjangoModelPermissionsOrAnonReadOnly):
    """
    Uses Django's default model permissions (add_researchdomain, change_researchdomain,
    delete_researchdomain):
    - Admin group: create, update, delete Research Domains
    - Researchers group: create & update Research Domains (no delete)
    - Members group & anonymous: read-only
    """


class ProjectPermission(DjangoModelPermissionsOrAnonReadOnly):
    """
    Uses Django's default model permissions (add_project, change_project, delete_project)
    plus object-level leader checks:
    - Admin group: full CRUD
    - Researchers group: create projects, edit projects they PI or Lead
    - Members group: read-only
    """

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        if is_in_group(request.user, "Admin"):
            return True
        if request.method == "DELETE":
            return request.user.has_perm("research.delete_project")
        return request.user.has_perm("research.change_project") and is_project_leader(
            request.user, obj
        )


class ProjectJoinRequestPermission(BasePermission):
    """
    - Any authenticated user with `research.request_join_project` (Members, Researchers, Admin)
      can submit a join request.
    - Approving/declining requires `research.approve_join_request` and either Admin group
      or PI/Research Lead ownership of the target project.
    """

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return request.user and request.user.is_authenticated
        if view.action == "create":
            return request.user.is_authenticated and request.user.has_perm(
                "research.request_join_project"
            )
        if view.action in ("approve", "decline"):
            return request.user.is_authenticated and request.user.has_perm(
                "research.approve_join_request"
            )
        return is_in_group(request.user, "Admin")

    def has_object_permission(self, request, view, obj):
        if is_in_group(request.user, "Admin"):
            return True
        if request.method in SAFE_METHODS:
            profile = getattr(request.user, "researcher_profile", None)
            return (profile and obj.requester_id == profile.id) or is_project_leader(
                request.user, obj.project
            )
        if view.action in ("approve", "decline"):
            return request.user.has_perm(
                "research.approve_join_request"
            ) and is_project_leader(request.user, obj.project)
        return False


class ResearcherProfilePermission(BasePermission):
    """
    - Anyone can read public researcher profiles.
    - Users may edit their own ResearcherProfile; Admin may edit any profile.
    """

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return request.user and request.user.is_authenticated

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        if is_in_group(request.user, "Admin"):
            return True
        return obj.user_id == request.user.id


class IsAdminGroup(BasePermission):
    def has_permission(self, request, view):
        return is_in_group(request.user, "Admin") and request.user.has_perm("auth.change_user")


class OrganizationalRolePermission(DjangoModelPermissionsOrAnonReadOnly):
    """
    Only users with the Admin System Role (add/change/delete_organizationalrole)
    may create, update, or remove organizational role definitions.
    """

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return is_in_group(request.user, "Admin") and super().has_permission(request, view)


class RoleAssignmentPermission(DjangoModelPermissionsOrAnonReadOnly):
    """
    Only users with the Admin System Role (add/change/delete_roleassignment)
    may assign, end, reactivate, or remove organizational role assignments.
    """

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return is_in_group(request.user, "Admin") and super().has_permission(request, view)

