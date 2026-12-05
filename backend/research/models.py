from django.conf import settings
from django.db import models


class ResearchDomain(models.Model):
    code = models.CharField(max_length=32, unique=True)
    slug = models.SlugField(max_length=120, unique=True)
    title = models.CharField(max_length=200)
    short_title = models.CharField(max_length=120)
    summary = models.TextField()
    vision = models.TextField(blank=True)
    cover_image = models.URLField(blank=True)
    image_caption = models.CharField(max_length=255, blank=True)
    focus_areas = models.JSONField(default=list, blank=True)
    topics = models.JSONField(default=list, blank=True)
    featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["code"]

    def __str__(self) -> str:
        return f"{self.code} - {self.title}"


class ResearcherProfile(models.Model):
    STATUS_CHOICES = [
        ("Active", "Active"),
        ("Visiting", "Visiting"),
        ("Sabbatical", "Sabbatical"),
    ]
    AVATAR_TONE_CHOICES = [
        ("forest", "Forest"),
        ("sage", "Sage"),
        ("stone", "Stone"),
        ("slate", "Slate"),
    ]

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="researcher_profile",
    )
    slug = models.SlugField(max_length=120, unique=True)
    name = models.CharField(max_length=160)
    email = models.EmailField(unique=True)
    professional_title = models.CharField(max_length=180)
    domain = models.ForeignKey(
        ResearchDomain,
        on_delete=models.PROTECT,
        related_name="researchers",
    )
    status = models.CharField(max_length=24, choices=STATUS_CHOICES, default="Active")
    avatar_tone = models.CharField(max_length=24, choices=AVATAR_TONE_CHOICES, default="forest")
    initials = models.CharField(max_length=8)
    biography = models.TextField(blank=True)
    research_interests = models.JSONField(default=list, blank=True)
    expertise = models.JSONField(default=list, blank=True)
    education = models.JSONField(default=list, blank=True)
    links = models.JSONField(default=dict, blank=True)
    featured = models.BooleanField(default=False)

    class Meta:
        ordering = ["name"]

    def __str__(self) -> str:
        return self.name


class Project(models.Model):
    STATUS_CHOICES = [
        ("Proposed", "Proposed"),
        ("Ongoing", "Ongoing"),
        ("Completed", "Completed"),
        ("On Hold", "On Hold"),
    ]

    code = models.CharField(max_length=32, unique=True)
    slug = models.SlugField(max_length=160, unique=True)
    title = models.CharField(max_length=240)
    domain = models.ForeignKey(
        ResearchDomain,
        on_delete=models.PROTECT,
        related_name="projects",
    )
    status = models.CharField(max_length=24, choices=STATUS_CHOICES, default="Proposed")
    start_year = models.PositiveIntegerField()
    last_updated = models.DateField(auto_now=True)
    cover_image = models.URLField(blank=True)
    abstract = models.TextField()
    details_markdown = models.TextField(blank=True)
    problem_statement = models.TextField(blank=True)
    objectives = models.JSONField(default=list, blank=True)
    methodology = models.TextField(blank=True)
    expected_outcomes = models.JSONField(default=list, blank=True)
    principal_investigator = models.ForeignKey(
        ResearcherProfile,
        on_delete=models.PROTECT,
        related_name="pi_projects",
    )
    research_lead = models.ForeignKey(
        ResearcherProfile,
        on_delete=models.PROTECT,
        related_name="lead_projects",
    )
    datasets = models.JSONField(default=list, blank=True)
    featured = models.BooleanField(default=False)

    class Meta:
        ordering = ["-start_year", "code"]

    def __str__(self) -> str:
        return f"{self.code} - {self.title}"


class PublishedLink(models.Model):
    LINK_TYPES = [
        ("Journal", "Journal"),
        ("Conference", "Conference"),
        ("Preprint", "Preprint"),
        ("Repository", "Repository"),
        ("Dataset", "Dataset"),
    ]

    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name="published_links",
    )
    title = models.CharField(max_length=240)
    venue = models.CharField(max_length=200)
    url = models.URLField()
    type = models.CharField(max_length=24, choices=LINK_TYPES)
    year = models.PositiveIntegerField(null=True, blank=True)
    doi = models.CharField(max_length=120, blank=True)

    def __str__(self) -> str:
        return self.title


class ProjectMembership(models.Model):
    ROLE_CHOICES = [
        ("Principal Investigator", "Principal Investigator"),
        ("Research Lead", "Research Lead"),
        ("Contributor", "Contributor"),
        ("Advisor", "Advisor"),
    ]

    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name="memberships",
    )
    researcher = models.ForeignKey(
        ResearcherProfile,
        on_delete=models.CASCADE,
        related_name="project_memberships",
    )
    role = models.CharField(max_length=32, choices=ROLE_CHOICES, default="Contributor")
    task = models.CharField(max_length=255)
    joined_date = models.DateField(auto_now_add=True)

    class Meta:
        unique_together = ("project", "researcher")

    def __str__(self) -> str:
        return f"{self.researcher.name} -> {self.project.code} ({self.role})"


class ProjectJoinRequest(models.Model):
    STATUS_CHOICES = [
        ("Pending", "Pending"),
        ("Approved", "Approved"),
        ("Declined", "Declined"),
    ]

    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name="join_requests",
    )
    requester = models.ForeignKey(
        ResearcherProfile,
        on_delete=models.CASCADE,
        related_name="join_requests",
    )
    requested_role = models.CharField(
        max_length=32,
        choices=ProjectMembership.ROLE_CHOICES,
        default="Contributor",
    )
    message = models.TextField()
    submitted_date = models.DateField(auto_now_add=True)
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default="Pending")
    reviewed_by = models.ForeignKey(
        ResearcherProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_join_requests",
    )

    class Meta:
        ordering = ["-submitted_date", "-id"]
        permissions = [
            ("request_join_project", "Can request to join a research project"),
            ("approve_join_request", "Can approve or decline project join requests"),
        ]

    def __str__(self) -> str:
        return f"{self.requester.name} -> {self.project.code} [{self.status}]"


class Publication(models.Model):
    PUBLICATION_TYPES = [
        ("Journal Article", "Journal Article"),
        ("Conference Paper", "Conference Paper"),
        ("Preprint", "Preprint"),
        ("Book Chapter", "Book Chapter"),
        ("Dataset", "Dataset"),
        ("Other Research Output", "Other Research Output"),
    ]

    title = models.CharField(max_length=280)
    authors = models.ManyToManyField(ResearcherProfile, related_name="publications", blank=True)
    external_authors = models.JSONField(default=list, blank=True)
    domain = models.ForeignKey(
        ResearchDomain,
        on_delete=models.PROTECT,
        related_name="publications",
    )
    projects = models.ManyToManyField(Project, related_name="publications", blank=True)
    venue = models.CharField(max_length=200)
    year = models.PositiveIntegerField()
    type = models.CharField(max_length=40, choices=PUBLICATION_TYPES)
    doi = models.CharField(max_length=120, blank=True)
    abstract = models.TextField()
    external_url = models.URLField()

    class Meta:
        ordering = ["-year", "title"]

    def __str__(self) -> str:
        return self.title


class OrganizationalRole(models.Model):
    CATEGORY_CHOICES = [
        ("Executive Leadership", "Executive Leadership"),
        ("Scientific Advisors", "Scientific Advisors"),
        ("Advisory Board", "Advisory Board"),
        ("Research Division Heads", "Research Division Heads"),
        ("Scientific Research Team", "Scientific Research Team"),
    ]

    title = models.CharField(max_length=160)
    category = models.CharField(max_length=64, choices=CATEGORY_CHOICES)
    rank_order = models.PositiveIntegerField(default=1)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["rank_order", "title"]

    def __str__(self) -> str:
        return f"{self.title} ({self.category})"


class RoleAssignment(models.Model):
    researcher = models.ForeignKey(
        ResearcherProfile,
        on_delete=models.CASCADE,
        related_name="role_assignments",
    )
    role = models.ForeignKey(
        OrganizationalRole,
        on_delete=models.CASCADE,
        related_name="assignments",
    )
    domain = models.ForeignKey(
        ResearchDomain,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="role_assignments",
    )
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    active = models.BooleanField(default=True)
    assigned_by = models.ForeignKey(
        ResearcherProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="granted_role_assignments",
    )

    class Meta:
        ordering = ["-active", "-start_date", "-id"]

    def __str__(self) -> str:
        status_label = "Active" if self.active else "Ended"
        return f"{self.researcher.name} -> {self.role.title} [{status_label}]"

