from django.contrib import admin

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

admin.site.register(ResearchDomain)
admin.site.register(ResearcherProfile)
admin.site.register(OrganizationalRole)
admin.site.register(RoleAssignment)
admin.site.register(Project)
admin.site.register(PublishedLink)
admin.site.register(ProjectMembership)
admin.site.register(ProjectJoinRequest)
admin.site.register(Publication)
