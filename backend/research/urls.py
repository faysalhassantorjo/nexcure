from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    CurrentUserView,
    ProjectJoinRequestViewSet,
    ProjectMembershipViewSet,
    ProjectViewSet,
    PublicationViewSet,
    ResearchDomainViewSet,
    ResearcherProfileViewSet,
)

router = DefaultRouter()
router.register(r"domains", ResearchDomainViewSet, basename="researchdomain")
router.register(r"projects", ProjectViewSet, basename="project")
router.register(r"researchers", ResearcherProfileViewSet, basename="researcherprofile")
router.register(r"memberships", ProjectMembershipViewSet, basename="projectmembership")
router.register(r"join-requests", ProjectJoinRequestViewSet, basename="projectjoinrequest")
router.register(r"publications", PublicationViewSet, basename="publication")

urlpatterns = [
    path("auth/me/", CurrentUserView.as_view(), name="current-user"),
    path("", include(router.urls)),
]
