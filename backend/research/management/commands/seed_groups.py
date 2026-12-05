from django.contrib.auth.models import Group, Permission
from django.core.management.base import BaseCommand


GROUP_PERMISSION_MAP = {
    "Admin": [
        ("research", "add_researchdomain"),
        ("research", "change_researchdomain"),
        ("research", "delete_researchdomain"),
        ("research", "view_researchdomain"),
        ("research", "add_project"),
        ("research", "change_project"),
        ("research", "delete_project"),
        ("research", "view_project"),
        ("research", "add_projectmembership"),
        ("research", "change_projectmembership"),
        ("research", "delete_projectmembership"),
        ("research", "view_projectmembership"),
        ("research", "request_join_project"),
        ("research", "approve_join_request"),
        ("research", "view_projectjoinrequest"),
        ("research", "add_publication"),
        ("research", "change_publication"),
        ("research", "delete_publication"),
        ("research", "view_publication"),
        ("research", "add_organizationalrole"),
        ("research", "change_organizationalrole"),
        ("research", "delete_organizationalrole"),
        ("research", "view_organizationalrole"),
        ("research", "add_roleassignment"),
        ("research", "change_roleassignment"),
        ("research", "delete_roleassignment"),
        ("research", "view_roleassignment"),
        ("auth", "change_user"),
        ("auth", "view_user"),
    ],
    "Researchers": [
        ("research", "add_researchdomain"),
        ("research", "change_researchdomain"),
        ("research", "view_researchdomain"),
        ("research", "add_project"),
        ("research", "change_project"),
        ("research", "view_project"),
        ("research", "add_projectmembership"),
        ("research", "change_projectmembership"),
        ("research", "view_projectmembership"),
        ("research", "request_join_project"),
        ("research", "approve_join_request"),
        ("research", "view_projectjoinrequest"),
        ("research", "add_publication"),
        ("research", "change_publication"),
        ("research", "view_publication"),
        ("research", "view_organizationalrole"),
        ("research", "view_roleassignment"),
    ],
    "Members": [
        ("research", "view_researchdomain"),
        ("research", "view_project"),
        ("research", "view_projectmembership"),
        ("research", "view_publication"),
        ("research", "view_organizationalrole"),
        ("research", "view_roleassignment"),
        ("research", "request_join_project"),
        ("research", "view_projectjoinrequest"),
    ],
}


class Command(BaseCommand):
    help = "Seeds default Django Groups (Admin, Researchers, Members) and assigns DRF permissions."

    def handle(self, *args, **options):
        for group_name, perm_specs in GROUP_PERMISSION_MAP.items():
            group, created = Group.objects.get_or_create(name=group_name)
            permissions = []
            for app_label, codename in perm_specs:
                perm = Permission.objects.filter(
                    content_type__app_label=app_label, codename=codename
                ).first()
                if perm is not None:
                    permissions.append(perm)
            group.permissions.set(permissions)
            action_label = "Created" if created else "Updated"
            self.stdout.write(
                self.style.SUCCESS(
                    f"{action_label} System Role '{group_name}' with {len(permissions)} permissions."
                )
            )
