from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    ChangePasswordView,
    CurrentUserView,
    LoginView,
    OrganizationalRoleViewSet,
    ProjectJoinRequestViewSet,
    ProjectMembershipViewSet,
    ProjectViewSet,
    PublicationViewSet,
    RegisterView,
    ResearchDomainViewSet,
    ResearcherProfileViewSet,
    RoleAssignmentViewSet,
)

router = DefaultRouter()
router.register(r"domains", ResearchDomainViewSet, basename="researchdomain")
router.register(r"projects", ProjectViewSet, basename="project")
router.register(r"researchers", ResearcherProfileViewSet, basename="researcherprofile")
router.register(r"organizational-roles", OrganizationalRoleViewSet, basename="organizationalrole")
router.register(r"role-assignments", RoleAssignmentViewSet, basename="roleassignment")
router.register(r"memberships", ProjectMembershipViewSet, basename="projectmembership")
router.register(r"join-requests", ProjectJoinRequestViewSet, basename="projectjoinrequest")
router.register(r"publications", PublicationViewSet, basename="publication")

urlpatterns = [
    path("auth/register/", RegisterView.as_view(), name="auth-register"),
    path("auth/login/", LoginView.as_view(), name="auth-login"),
    path("auth/change-password/", ChangePasswordView.as_view(), name="auth-change-password"),
    path("auth/me/", CurrentUserView.as_view(), name="current-user"),
    path("", include(router.urls)),
]
