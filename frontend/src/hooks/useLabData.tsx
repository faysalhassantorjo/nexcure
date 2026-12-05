import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  initialJoinRequests,
  initialMilestones,
  initialNewsItems,
  initialNotifications,
  initialOrganizationalRoles,
  initialProjectMemberships,
  initialProjects,
  initialProjectUpdates,
  initialPublications,
  initialResearchAreas,
  initialResearchers,
  initialReviewRequests,
  initialRoleAssignments,
} from '@/src/data/mock/researchData';
import {
  DJANGO_GROUP_PERMISSIONS,
  DjangoPermissionCodename,
  LabNewsItem,
  LabNotification,
  Milestone,
  MilestoneStatus,
  OrganizationalRole,
  Project,
  ProjectJoinRequest,
  ProjectMembership,
  ProjectRoleType,
  ProjectStatus,
  ProjectUpdate,
  Publication,
  PublishedLink,
  ResearchArea,
  Researcher,
  ReviewRequest,
  RoleAssignment,
  SystemGroup,
} from '@/src/types/research';

import { LAB_IMAGES } from '@/src/data/mock/images';

export interface ProjectTeamMemberDraft {
  researcherId: string;
  role: ProjectRoleType;
  task: string;
}

export interface CreateResearchAreaInput {
  title: string;
  shortTitle?: string;
  summary: string;
  focusAreaTitles?: string[];
}

export interface CreateProjectInput {
  code?: string;
  title: string;
  researchAreaId: string;
  status: ProjectStatus;
  startYear: number;
  abstract: string;
  detailsMarkdown: string;
  members: ProjectTeamMemberDraft[];
  publishedLinks?: Omit<PublishedLink, 'id'>[];
}

export interface SubmitJoinRequestInput {
  projectId: string;
  requestedRole: ProjectRoleType;
  message: string;
}

export interface RegisterUserInput {
  username: string;
  email: string;
  password: string;
}

export interface LoginUserInput {
  identifier: string;
  password: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface AuthActionResult {
  ok: boolean;
  error?: string;
}

interface StoredCredential {
  salt: string;
  hash: string;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function createRandomSalt(): string {
  const arr = new Uint8Array(16);
  crypto.getRandomValues(arr);
  return bytesToHex(arr);
}

async function hashPasswordWithSalt(password: string, salt: string): Promise<string> {
  const encoded = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return bytesToHex(new Uint8Array(digest));
}

function deriveDisplayNameFromUsername(username: string): string {
  const parts = username
    .split(/[._-]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return username;
  return parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
}

function deriveInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0].charAt(0)}${words[1].charAt(0)}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || 'NX';
}

const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,32}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validatePasswordStrength(password: string): string | null {
  if (password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must contain at least one letter and one number.';
  }
  return null;
}

interface LabDataContextValue {
  researchAreas: ResearchArea[];
  projects: Project[];
  researchers: Researcher[];
  organizationalRoles: OrganizationalRole[];
  roleAssignments: RoleAssignment[];
  projectMemberships: ProjectMembership[];
  milestones: Milestone[];
  projectUpdates: ProjectUpdate[];
  publications: Publication[];
  newsItems: LabNewsItem[];
  reviewRequests: ReviewRequest[];
  joinRequests: ProjectJoinRequest[];
  notifications: LabNotification[];
  currentUserId: string;
  currentUser: Researcher;
  isAuthenticated: boolean;
  hasStoredPassword: boolean;
  setCurrentUserId: (id: string) => void;
  registerUser: (input: RegisterUserInput) => Promise<AuthActionResult>;
  loginUser: (input: LoginUserInput) => Promise<AuthActionResult>;
  logoutUser: () => void;
  changePassword: (input: ChangePasswordInput) => Promise<AuthActionResult>;

  // Django Group & Permission helpers
  hasPermission: (codename: DjangoPermissionCodename) => boolean;
  isAdmin: boolean;
  isResearcherGroup: boolean;
  isMemberGroup: boolean;
  canCreateDomain: boolean;
  canDeleteDomain: boolean;
  canCreateProject: boolean;
  canDeleteProject: boolean;
  canCreatePublication: boolean;
  canManageUserGroups: boolean;
  canAssignOrganizationalRoles: boolean;
  canEditProject: (projectId: string) => boolean;
  canEditPublication: (pub: Publication) => boolean;
  canDeletePublication: (pub: Publication) => boolean;
  canManageJoinRequests: (projectId: string) => boolean;
  isProjectMember: (projectId: string, researcherId?: string) => boolean;

  // Selectors
  getResearchAreaById: (id: string) => ResearchArea | undefined;
  getResearchAreaBySlug: (slug: string) => ResearchArea | undefined;
  getProjectById: (id: string) => Project | undefined;
  getProjectBySlug: (slug: string) => Project | undefined;
  getResearcherById: (id: string) => Researcher | undefined;
  getResearcherBySlug: (slug: string) => Researcher | undefined;
  getProjectsByArea: (areaId: string) => Project[];
  getResearchersByArea: (areaId: string) => Researcher[];
  getPublicationsByArea: (areaId: string) => Publication[];
  getPublicationsByProject: (projectId: string) => Publication[];
  getPublicationsByResearcher: (researcherId: string) => Publication[];
  getProjectMembers: (projectId: string) => Array<ProjectMembership & { researcher: Researcher }>;
  getProjectsForResearcher: (
    researcherId: string
  ) => Array<{ project: Project; role: ProjectRoleType; task: string }>;
  getActiveAssignmentsForResearcher: (
    researcherId: string
  ) => Array<RoleAssignment & { role: OrganizationalRole }>;
  getJoinRequestsForProject: (projectId: string) => ProjectJoinRequest[];
  getJoinRequestsForUser: (userId: string) => ProjectJoinRequest[];
  getPendingJoinRequestForUserProject: (
    projectId: string,
    userId?: string
  ) => ProjectJoinRequest | undefined;

  // Mutations (session state)
  updateResearcherProfile: (researcherId: string, patch: Partial<Researcher>) => void;
  updateResearcherSystemGroup: (
    researcherId: string,
    group: SystemGroup
  ) => { ok: boolean; error?: string };
  createResearchArea: (
    input: CreateResearchAreaInput
  ) => { ok: true; area: ResearchArea } | { ok: false; error: string };
  deleteResearchArea: (areaId: string) => { ok: boolean; error?: string };
  createProject: (input: CreateProjectInput) => Project;
  updateProject: (projectId: string, patch: Partial<Project>) => void;
  deleteProject: (projectId: string) => { ok: boolean; error?: string };
  updateProjectStatus: (projectId: string, status: ProjectStatus) => void;
  setProjectTeam: (projectId: string, members: ProjectTeamMemberDraft[]) => void;
  addProjectUpdate: (update: Omit<ProjectUpdate, 'id'>) => void;
  addMilestone: (milestone: Omit<Milestone, 'id'>) => void;
  updateMilestoneStatus: (milestoneId: string, status: MilestoneStatus) => void;
  assignProjectMember: (
    projectId: string,
    researcherId: string,
    role: ProjectRoleType,
    task: string
  ) => void;
  updateProjectMember: (
    membershipId: string,
    patch: { role?: ProjectRoleType; task?: string }
  ) => void;
  removeProjectMember: (membershipId: string) => void;
  addPublishedLink: (projectId: string, link: Omit<PublishedLink, 'id'>) => void;
  removePublishedLink: (projectId: string, linkId: string) => void;
  createPublication: (input: Omit<Publication, 'id'>) => Publication;
  updatePublication: (publicationId: string, patch: Partial<Publication>) => void;
  deletePublication: (publicationId: string) => void;
  createOrganizationalRole: (
    payload: Omit<OrganizationalRole, 'id'>
  ) => { ok: true; role: OrganizationalRole } | { ok: false; error: string };
  updateOrganizationalRole: (
    roleId: string,
    patch: Partial<Omit<OrganizationalRole, 'id'>>
  ) => { ok: boolean; error?: string };
  deleteOrganizationalRole: (roleId: string) => { ok: boolean; error?: string };
  assignOrganizationalRole: (payload: Omit<RoleAssignment, 'id'>) => { ok: boolean; error?: string };
  toggleRoleAssignmentActive: (assignmentId: string) => void;
  removeRoleAssignment: (assignmentId: string) => void;
  submitJoinRequest: (
    input: SubmitJoinRequestInput
  ) => { ok: true; request: ProjectJoinRequest } | { ok: false; error: string };
  resolveJoinRequest: (
    requestId: string,
    decision: 'Approved' | 'Declined'
  ) => { ok: boolean; error?: string };
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resolveReviewRequest: (id: string, status: 'Approved' | 'Revision Requested') => void;
}

const LabDataContext = createContext<LabDataContextValue | null>(null);

export function LabDataProvider({ children }: { children: React.ReactNode }) {
  const [researchAreas, setResearchAreas] = useState<ResearchArea[]>(initialResearchAreas);
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [researchers, setResearchers] = useState<Researcher[]>(initialResearchers);
  const [organizationalRoles, setOrganizationalRoles] = useState<OrganizationalRole[]>(
    initialOrganizationalRoles
  );
  const [roleAssignments, setRoleAssignments] = useState<RoleAssignment[]>(initialRoleAssignments);
  const [projectMemberships, setProjectMemberships] = useState<ProjectMembership[]>(
    initialProjectMemberships
  );
  const [milestones, setMilestones] = useState<Milestone[]>(initialMilestones);
  const [projectUpdates, setProjectUpdates] = useState<ProjectUpdate[]>(initialProjectUpdates);
  const [publications, setPublications] = useState<Publication[]>(initialPublications);
  const [newsItems] = useState<LabNewsItem[]>(initialNewsItems);
  const [reviewRequests, setReviewRequests] = useState<ReviewRequest[]>(initialReviewRequests);
  const [joinRequests, setJoinRequests] = useState<ProjectJoinRequest[]>(initialJoinRequests);
  const [notifications, setNotifications] = useState<LabNotification[]>(initialNotifications);
  const [currentUserId, setCurrentUserIdState] = useState<string>('res-henrik');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [credentialsByUserId, setCredentialsByUserId] = useState<Record<string, StoredCredential>>(
    {}
  );

  const setCurrentUserId = (id: string) => {
    setCurrentUserIdState(id);
    setIsAuthenticated(true);
  };

  const currentUser = useMemo(
    () => researchers.find((r) => r.id === currentUserId) ?? researchers[0],
    [researchers, currentUserId]
  );

  const hasStoredPassword = Boolean(credentialsByUserId[currentUser.id]);

  const registerUser = async (input: RegisterUserInput): Promise<AuthActionResult> => {
    const cleanUsername = input.username.trim();
    const cleanEmail = input.email.trim().toLowerCase();

    if (!USERNAME_REGEX.test(cleanUsername)) {
      return {
        ok: false,
        error:
          'Username must be 3–32 characters and may only contain letters, numbers, dots, underscores, or hyphens.',
      };
    }
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return {
        ok: false,
        error: 'Please enter a valid email address.',
      };
    }
    const pwError = validatePasswordStrength(input.password);
    if (pwError) {
      return { ok: false, error: pwError };
    }

    const duplicateUsername = researchers.some(
      (r) => r.username.toLowerCase() === cleanUsername.toLowerCase()
    );
    if (duplicateUsername) {
      return { ok: false, error: 'That username is already registered.' };
    }

    const duplicateEmail = researchers.some((r) => r.email.toLowerCase() === cleanEmail);
    if (duplicateEmail) {
      return { ok: false, error: 'An account with that email address already exists.' };
    }

    const now = Date.now();
    const displayName = deriveDisplayNameFromUsername(cleanUsername);
    const baseSlug = cleanUsername
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 64);
    const slugExists = researchers.some((r) => r.slug === baseSlug);
    const slug = slugExists || !baseSlug ? `${baseSlug || 'member'}-${now.toString().slice(-4)}` : baseSlug;

    const newResearcher: Researcher = {
      id: `res-${now}`,
      username: cleanUsername,
      slug,
      name: displayName,
      email: cleanEmail,
      professionalTitle: 'Research Portal Member',
      divisionAreaId: researchAreas[0]?.id ?? 'area-aiml',
      status: 'Active',
      systemGroup: 'Members',
      avatarTone: 'sage',
      initials: deriveInitials(displayName),
      biography: 'Registered member of the NexCure Research Lab workspace.',
      researchInterests: [],
      expertise: [],
      education: [],
      links: {},
      featured: false,
    };

    const salt = createRandomSalt();
    const hash = await hashPasswordWithSalt(input.password, salt);

    setResearchers((prev) => [...prev, newResearcher]);
    setCredentialsByUserId((prev) => ({
      ...prev,
      [newResearcher.id]: { salt, hash },
    }));
    setCurrentUserIdState(newResearcher.id);
    setIsAuthenticated(true);
    setNotifications((prev) => [
      {
        id: `notif-${now}`,
        title: 'Account registered',
        detail: `Welcome, ${displayName}. Your account is assigned the Members System Role.`,
        timestamp: 'Just now',
        read: false,
        link: '/portal/profile',
      },
      ...prev,
    ]);

    return { ok: true };
  };

  const loginUser = async (input: LoginUserInput): Promise<AuthActionResult> => {
    const identifier = input.identifier.trim().toLowerCase();
    if (!identifier || !input.password) {
      return { ok: false, error: 'Please enter both your username or email and password.' };
    }

    const target = researchers.find(
      (r) => r.username.toLowerCase() === identifier || r.email.toLowerCase() === identifier
    );

    if (!target) {
      return { ok: false, error: 'Invalid username/email or password.' };
    }

    const stored = credentialsByUserId[target.id];
    if (!stored) {
      return {
        ok: false,
        error:
          'Showcase profiles do not carry preset passwords. Use Quick Preview Sign-In below or register a new account.',
      };
    }

    const candidateHash = await hashPasswordWithSalt(input.password, stored.salt);
    if (candidateHash !== stored.hash) {
      return { ok: false, error: 'Invalid username/email or password.' };
    }

    setCurrentUserIdState(target.id);
    setIsAuthenticated(true);
    return { ok: true };
  };

  const logoutUser = () => {
    setIsAuthenticated(false);
  };

  const changePassword = async (input: ChangePasswordInput): Promise<AuthActionResult> => {
    if (!isAuthenticated) {
      return { ok: false, error: 'You must be signed in to change your password.' };
    }

    const existing = credentialsByUserId[currentUser.id];
    if (existing) {
      if (!input.currentPassword) {
        return { ok: false, error: 'Please enter your current password.' };
      }
      const currentHash = await hashPasswordWithSalt(input.currentPassword, existing.salt);
      if (currentHash !== existing.hash) {
        return { ok: false, error: 'Current password is incorrect.' };
      }
    }

    if (input.currentPassword && input.currentPassword === input.newPassword) {
      return { ok: false, error: 'New password must be different from your current password.' };
    }

    const pwError = validatePasswordStrength(input.newPassword);
    if (pwError) {
      return { ok: false, error: pwError };
    }

    const salt = createRandomSalt();
    const hash = await hashPasswordWithSalt(input.newPassword, salt);
    setCredentialsByUserId((prev) => ({
      ...prev,
      [currentUser.id]: { salt, hash },
    }));

    return { ok: true };
  };

  const hasPermission = (codename: DjangoPermissionCodename) => {
    const perms = DJANGO_GROUP_PERMISSIONS[currentUser.systemGroup] ?? [];
    return perms.includes(codename);
  };

  const isAdmin = currentUser.systemGroup === 'Admin';
  const isResearcherGroup = currentUser.systemGroup === 'Researchers';
  const isMemberGroup = currentUser.systemGroup === 'Members';

  const canCreateDomain = hasPermission('add_researchdomain');
  const canDeleteDomain = hasPermission('delete_researchdomain');
  const canCreateProject = hasPermission('add_project');
  const canDeleteProject = hasPermission('delete_project');
  const canCreatePublication = hasPermission('add_publication');
  const canManageUserGroups = hasPermission('change_user_group');
  const canAssignOrganizationalRoles = isAdmin;

  const canEditProject = (projectId: string) => {
    if (isAdmin) return true;
    if (!hasPermission('change_project')) return false;
    const project = projects.find((p) => p.id === projectId);
    if (!project) return false;
    return (
      project.principalInvestigatorId === currentUser.id ||
      project.researchLeadId === currentUser.id
    );
  };

  const canManageJoinRequests = (projectId: string) => {
    if (isAdmin) return true;
    if (!hasPermission('approve_join_request')) return false;
    const project = projects.find((p) => p.id === projectId);
    if (!project) return false;
    return (
      project.principalInvestigatorId === currentUser.id ||
      project.researchLeadId === currentUser.id
    );
  };

  const canEditPublication = (pub: Publication) => {
    if (isAdmin) return true;
    if (!hasPermission('change_publication')) return false;
    return pub.authorIds.includes(currentUser.id) || !pub.isDemoRecord;
  };

  const canDeletePublication = (pub: Publication) => {
    if (isAdmin) return true;
    return hasPermission('delete_publication') && pub.authorIds.includes(currentUser.id);
  };

  const isProjectMember = (projectId: string, researcherId = currentUser.id) => {
    const project = projects.find((p) => p.id === projectId);
    if (
      project &&
      (project.principalInvestigatorId === researcherId || project.researchLeadId === researcherId)
    ) {
      return true;
    }
    return projectMemberships.some(
      (m) => m.projectId === projectId && m.researcherId === researcherId
    );
  };

  const getResearchAreaById = (id: string) => researchAreas.find((a) => a.id === id);
  const getResearchAreaBySlug = (slug: string) => researchAreas.find((a) => a.slug === slug);
  const getProjectById = (id: string) => projects.find((p) => p.id === id);
  const getProjectBySlug = (slug: string) => projects.find((p) => p.slug === slug);
  const getResearcherById = (id: string) => researchers.find((r) => r.id === id);
  const getResearcherBySlug = (slug: string) => researchers.find((r) => r.slug === slug);

  const getProjectsByArea = (areaId: string) => projects.filter((p) => p.researchAreaId === areaId);

  const getResearchersByArea = (areaId: string) => {
    const areaProjectIds = new Set(getProjectsByArea(areaId).map((p) => p.id));
    const memberIds = new Set(
      projectMemberships.filter((m) => areaProjectIds.has(m.projectId)).map((m) => m.researcherId)
    );
    return researchers.filter((r) => r.divisionAreaId === areaId || memberIds.has(r.id));
  };

  const getPublicationsByArea = (areaId: string) =>
    publications.filter((pub) => pub.researchAreaId === areaId);

  const getPublicationsByProject = (projectId: string) =>
    publications.filter((pub) => pub.projectIds.includes(projectId));

  const getPublicationsByResearcher = (researcherId: string) =>
    publications.filter((pub) => pub.authorIds.includes(researcherId));

  const getProjectMembers = (projectId: string) => {
    return projectMemberships
      .filter((m) => m.projectId === projectId)
      .map((m) => {
        const researcher = researchers.find((r) => r.id === m.researcherId);
        return researcher ? { ...m, researcher } : null;
      })
      .filter((item): item is ProjectMembership & { researcher: Researcher } => item !== null);
  };

  const getProjectsForResearcher = (researcherId: string) => {
    const seen = new Set<string>();
    const results: Array<{ project: Project; role: ProjectRoleType; task: string }> = [];
    for (const m of projectMemberships) {
      if (m.researcherId === researcherId && !seen.has(m.projectId)) {
        const project = projects.find((p) => p.id === m.projectId);
        if (project) {
          seen.add(m.projectId);
          results.push({ project, role: m.role, task: m.task });
        }
      }
    }
    return results;
  };

  const getActiveAssignmentsForResearcher = (researcherId: string) => {
    return roleAssignments
      .filter((ra) => ra.researcherId === researcherId && ra.active)
      .map((ra) => {
        const role = organizationalRoles.find((r) => r.id === ra.roleId);
        return role ? { ...ra, role } : null;
      })
      .filter((item): item is RoleAssignment & { role: OrganizationalRole } => item !== null);
  };

  const getJoinRequestsForProject = (projectId: string) =>
    joinRequests.filter((jr) => jr.projectId === projectId);

  const getJoinRequestsForUser = (userId: string) =>
    joinRequests.filter((jr) => jr.requesterId === userId);

  const getPendingJoinRequestForUserProject = (projectId: string, userId = currentUser.id) =>
    joinRequests.find(
      (jr) => jr.projectId === projectId && jr.requesterId === userId && jr.status === 'Pending'
    );

  const updateResearcherProfile = (researcherId: string, patch: Partial<Researcher>) => {
    setResearchers((prev) =>
      prev.map((r) => (r.id === researcherId ? { ...r, ...patch } : r))
    );
  };

  const updateResearcherSystemGroup = (
    researcherId: string,
    group: SystemGroup
  ): { ok: boolean; error?: string } => {
    if (!canManageUserGroups) {
      return {
        ok: false,
        error: 'Only users in the Admin group may assign system-level groups.',
      };
    }
    if (researcherId === currentUser.id && group !== 'Admin') {
      return {
        ok: false,
        error: 'You cannot remove your own Admin group membership.',
      };
    }
    setResearchers((prev) =>
      prev.map((r) => (r.id === researcherId ? { ...r, systemGroup: group } : r))
    );
    return { ok: true };
  };

  const createResearchArea = (
    input: CreateResearchAreaInput
  ): { ok: true; area: ResearchArea } | { ok: false; error: string } => {
    if (!canCreateDomain) {
      return {
        ok: false,
        error: 'Only Admin and Researchers groups have permission to create research domains.',
      };
    }
    const now = Date.now();
    const baseSlug = input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 64);
    const slugExists = researchAreas.some((a) => a.slug === baseSlug);
    const slug =
      slugExists || !baseSlug ? `${baseSlug || 'domain'}-${now.toString().slice(-4)}` : baseSlug;
    const focusTitles = (input.focusAreaTitles ?? []).map((t) => t.trim()).filter(Boolean);

    const newArea: ResearchArea = {
      id: `area-${now}`,
      slug,
      code: `DOM-${String(researchAreas.length + 1).padStart(2, '0')}`,
      title: input.title.trim(),
      shortTitle: input.shortTitle?.trim() || input.title.trim().slice(0, 28),
      summary: input.summary.trim(),
      vision: input.summary.trim(),
      coverImage: LAB_IMAGES.heroLab,
      imageCaption: `${input.title.trim()} research program`,
      focusAreas: focusTitles.map((title) => ({
        title,
        description: `Applied and methodological investigations in ${title.toLowerCase()}.`,
      })),
      topics:
        focusTitles.length > 0 ? focusTitles : [input.shortTitle?.trim() || input.title.trim()],
      featured: false,
    };

    setResearchAreas((prev) => [...prev, newArea]);
    return { ok: true, area: newArea };
  };

  const deleteResearchArea = (areaId: string): { ok: boolean; error?: string } => {
    if (!canDeleteDomain) {
      return {
        ok: false,
        error: 'Only users in the Admin group have permission to delete research domains.',
      };
    }
    const linkedProjects = projects.filter((p) => p.researchAreaId === areaId);
    if (linkedProjects.length > 0) {
      return {
        ok: false,
        error: `Cannot delete a domain with ${linkedProjects.length} active or archived ${
          linkedProjects.length === 1 ? 'project' : 'projects'
        }. Reassign or delete those projects first.`,
      };
    }
    setResearchAreas((prev) => prev.filter((a) => a.id !== areaId));
    return { ok: true };
  };

  const createProject = (input: CreateProjectInput): Project => {
    const now = Date.now();
    const today = new Date().toISOString().slice(0, 10);
    const area = researchAreas.find((a) => a.id === input.researchAreaId);
    const baseSlug = input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 64);
    const slugExists = projects.some((p) => p.slug === baseSlug);
    const slug =
      slugExists || !baseSlug
        ? `${baseSlug || 'research-project'}-${now.toString().slice(-4)}`
        : baseSlug;

    const cleanMembers = input.members.filter((m) => m.researcherId);
    const effectiveMembers: ProjectTeamMemberDraft[] =
      cleanMembers.length > 0
        ? cleanMembers
        : [
            {
              researcherId: currentUser.id,
              role: 'Principal Investigator',
              task: 'Overall scientific leadership and project coordination',
            },
          ];

    const piId =
      effectiveMembers.find((m) => m.role === 'Principal Investigator')?.researcherId ??
      effectiveMembers[0].researcherId;
    const leadId =
      effectiveMembers.find((m) => m.role === 'Research Lead')?.researcherId ?? piId;

    const projectId = `proj-${now}`;
    const code =
      input.code?.trim() ||
      `NXC-${input.startYear}-${String(projects.length + 1).padStart(2, '0')}`;

    const newProject: Project = {
      id: projectId,
      code,
      slug,
      title: input.title.trim(),
      researchAreaId: input.researchAreaId,
      status: input.status,
      startYear: input.startYear,
      lastUpdated: today,
      coverImage: area?.coverImage ?? LAB_IMAGES.heroLab,
      abstract: input.abstract.trim(),
      detailsMarkdown:
        input.detailsMarkdown.trim() || `## Investigation Scope\n\n${input.abstract.trim()}`,
      publishedLinks: (input.publishedLinks ?? []).map((l, idx) => ({
        ...l,
        id: `pl-${now}-${idx}`,
      })),
      problemStatement: input.abstract.trim(),
      objectives: [],
      methodology: '',
      expectedOutcomes: [],
      principalInvestigatorId: piId,
      researchLeadId: leadId,
      datasets: [],
      featured: false,
    };

    const newMemberships: ProjectMembership[] = effectiveMembers.map((m, idx) => ({
      id: `pm-${now}-${idx}`,
      projectId,
      researcherId: m.researcherId,
      role: m.role,
      task: m.task.trim() || 'Collaborative research & analysis',
      joinedDate: today,
    }));

    setProjects((prev) => [newProject, ...prev]);
    setProjectMemberships((prev) => [...prev, ...newMemberships]);
    return newProject;
  };

  const updateProject = (projectId: string, patch: Partial<Project>) => {
    const today = new Date().toISOString().slice(0, 10);
    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, ...patch, lastUpdated: today } : p))
    );
  };

  const deleteProject = (projectId: string): { ok: boolean; error?: string } => {
    if (!canDeleteProject) {
      return {
        ok: false,
        error: 'Only users in the Admin group have permission to delete projects.',
      };
    }
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
    setProjectMemberships((prev) => prev.filter((m) => m.projectId !== projectId));
    setJoinRequests((prev) => prev.filter((jr) => jr.projectId !== projectId));
    return { ok: true };
  };

  const updateProjectStatus = (projectId: string, status: ProjectStatus) => {
    updateProject(projectId, { status });
  };

  const setProjectTeam = (projectId: string, members: ProjectTeamMemberDraft[]) => {
    const today = new Date().toISOString().slice(0, 10);
    const now = Date.now();
    const cleanMembers = members.filter((m) => m.researcherId);

    setProjectMemberships((prev) => {
      const existingForProj = prev.filter((m) => m.projectId === projectId);
      const others = prev.filter((m) => m.projectId !== projectId);
      const nextForProj: ProjectMembership[] = cleanMembers.map((draft, idx) => {
        const existing = existingForProj.find((e) => e.researcherId === draft.researcherId);
        return {
          id: existing?.id ?? `pm-${now}-${idx}`,
          projectId,
          researcherId: draft.researcherId,
          role: draft.role,
          task: draft.task.trim() || 'Collaborative research & analysis',
          joinedDate: existing?.joinedDate ?? today,
        };
      });
      return [...others, ...nextForProj];
    });

    if (cleanMembers.length > 0) {
      const piId =
        cleanMembers.find((m) => m.role === 'Principal Investigator')?.researcherId ??
        cleanMembers[0].researcherId;
      const leadId = cleanMembers.find((m) => m.role === 'Research Lead')?.researcherId ?? piId;
      updateProject(projectId, {
        principalInvestigatorId: piId,
        researchLeadId: leadId,
      });
    }
  };

  const addProjectUpdate = (update: Omit<ProjectUpdate, 'id'>) => {
    const newItem: ProjectUpdate = {
      ...update,
      id: `upd-${Date.now()}`,
    };
    setProjectUpdates((prev) => [newItem, ...prev]);
    updateProject(update.projectId, {});
  };

  const addMilestone = (milestone: Omit<Milestone, 'id'>) => {
    const newItem: Milestone = {
      ...milestone,
      id: `ms-${Date.now()}`,
    };
    setMilestones((prev) => [...prev, newItem]);
  };

  const updateMilestoneStatus = (milestoneId: string, status: MilestoneStatus) => {
    setMilestones((prev) =>
      prev.map((m) => (m.id === milestoneId ? { ...m, status } : m))
    );
  };

  const assignProjectMember = (
    projectId: string,
    researcherId: string,
    role: ProjectRoleType,
    task: string
  ) => {
    const trimmedTask = task.trim() || 'Collaborative research & analysis';
    const existing = projectMemberships.find(
      (m) => m.projectId === projectId && m.researcherId === researcherId
    );
    if (existing) {
      setProjectMemberships((prev) =>
        prev.map((m) => (m.id === existing.id ? { ...m, role, task: trimmedTask } : m))
      );
    } else {
      setProjectMemberships((prev) => [
        ...prev,
        {
          id: `pm-${Date.now()}`,
          projectId,
          researcherId,
          role,
          task: trimmedTask,
          joinedDate: new Date().toISOString().slice(0, 10),
        },
      ]);
    }
    if (role === 'Principal Investigator') {
      updateProject(projectId, { principalInvestigatorId: researcherId });
    } else if (role === 'Research Lead') {
      updateProject(projectId, { researchLeadId: researcherId });
    }
  };

  const updateProjectMember = (
    membershipId: string,
    patch: { role?: ProjectRoleType; task?: string }
  ) => {
    const target = projectMemberships.find((m) => m.id === membershipId);
    if (!target) return;
    const nextRole = patch.role ?? target.role;
    const nextTask = patch.task !== undefined ? patch.task.trim() || target.task : target.task;
    setProjectMemberships((prev) =>
      prev.map((m) => (m.id === membershipId ? { ...m, role: nextRole, task: nextTask } : m))
    );
    if (patch.role === 'Principal Investigator') {
      updateProject(target.projectId, { principalInvestigatorId: target.researcherId });
    } else if (patch.role === 'Research Lead') {
      updateProject(target.projectId, { researchLeadId: target.researcherId });
    }
  };

  const removeProjectMember = (membershipId: string) => {
    setProjectMemberships((prev) => prev.filter((m) => m.id !== membershipId));
  };

  const addPublishedLink = (projectId: string, link: Omit<PublishedLink, 'id'>) => {
    const today = new Date().toISOString().slice(0, 10);
    const newLink: PublishedLink = {
      ...link,
      id: `pl-${Date.now()}`,
    };
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, publishedLinks: [newLink, ...p.publishedLinks], lastUpdated: today }
          : p
      )
    );
  };

  const removePublishedLink = (projectId: string, linkId: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              publishedLinks: p.publishedLinks.filter((l) => l.id !== linkId),
              lastUpdated: today,
            }
          : p
      )
    );
  };

  const createPublication = (input: Omit<Publication, 'id'>): Publication => {
    const newPub: Publication = {
      ...input,
      id: `pub-${Date.now()}`,
    };
    setPublications((prev) => [newPub, ...prev]);
    return newPub;
  };

  const updatePublication = (publicationId: string, patch: Partial<Publication>) => {
    setPublications((prev) =>
      prev.map((pub) => (pub.id === publicationId ? { ...pub, ...patch } : pub))
    );
  };

  const deletePublication = (publicationId: string) => {
    setPublications((prev) => prev.filter((pub) => pub.id !== publicationId));
  };

  const createOrganizationalRole = (
    payload: Omit<OrganizationalRole, 'id'>
  ): { ok: true; role: OrganizationalRole } | { ok: false; error: string } => {
    if (!canAssignOrganizationalRoles) {
      return {
        ok: false,
        error: 'Only users with the Admin system role may create organizational roles.',
      };
    }
    const trimmedTitle = payload.title.trim();
    if (!trimmedTitle) {
      return { ok: false, error: 'Role title is required.' };
    }
    const newRole: OrganizationalRole = {
      ...payload,
      id: `role-${Date.now()}`,
      title: trimmedTitle,
      description: payload.description.trim(),
    };
    setOrganizationalRoles((prev) => [...prev, newRole]);
    return { ok: true, role: newRole };
  };

  const updateOrganizationalRole = (
    roleId: string,
    patch: Partial<Omit<OrganizationalRole, 'id'>>
  ): { ok: boolean; error?: string } => {
    if (!canAssignOrganizationalRoles) {
      return {
        ok: false,
        error: 'Only users with the Admin system role may update organizational roles.',
      };
    }
    setOrganizationalRoles((prev) =>
      prev.map((r) => (r.id === roleId ? { ...r, ...patch } : r))
    );
    return { ok: true };
  };

  const deleteOrganizationalRole = (roleId: string): { ok: boolean; error?: string } => {
    if (!canAssignOrganizationalRoles) {
      return {
        ok: false,
        error: 'Only users with the Admin system role may delete organizational roles.',
      };
    }
    const inUse = roleAssignments.some((ra) => ra.roleId === roleId && ra.active);
    if (inUse) {
      return {
        ok: false,
        error: 'Cannot delete a role that still has active user assignments.',
      };
    }
    setOrganizationalRoles((prev) => prev.filter((r) => r.id !== roleId));
    setRoleAssignments((prev) => prev.filter((ra) => ra.roleId !== roleId));
    return { ok: true };
  };

  const assignOrganizationalRole = (payload: Omit<RoleAssignment, 'id'>) => {
    if (!canAssignOrganizationalRoles) {
      return {
        ok: false,
        error: 'Only users with the Admin system role are authorized to assign organizational roles.',
      };
    }
    const duplicate = roleAssignments.some(
      (ra) =>
        ra.active &&
        ra.researcherId === payload.researcherId &&
        ra.roleId === payload.roleId &&
        (ra.divisionAreaId ?? '') === (payload.divisionAreaId ?? '')
    );
    if (duplicate) {
      return {
        ok: false,
        error: 'This user already holds an active assignment for the selected role and domain.',
      };
    }
    const newAssignment: RoleAssignment = {
      ...payload,
      id: `ra-${Date.now()}`,
    };
    setRoleAssignments((prev) => [newAssignment, ...prev]);
    return { ok: true };
  };

  const toggleRoleAssignmentActive = (assignmentId: string) => {
    if (!canAssignOrganizationalRoles) return;
    const today = new Date().toISOString().slice(0, 10);
    setRoleAssignments((prev) =>
      prev.map((ra) => {
        if (ra.id !== assignmentId) return ra;
        const nextActive = !ra.active;
        return {
          ...ra,
          active: nextActive,
          endDate: nextActive ? undefined : today,
        };
      })
    );
  };

  const removeRoleAssignment = (assignmentId: string) => {
    if (!canAssignOrganizationalRoles) return;
    setRoleAssignments((prev) => prev.filter((ra) => ra.id !== assignmentId));
  };

  const submitJoinRequest = (
    input: SubmitJoinRequestInput
  ): { ok: true; request: ProjectJoinRequest } | { ok: false; error: string } => {
    if (!hasPermission('request_join_project')) {
      return {
        ok: false,
        error: 'Your group does not have permission to submit project join requests.',
      };
    }
    if (isProjectMember(input.projectId, currentUser.id)) {
      return {
        ok: false,
        error: 'You are already assigned to this project team.',
      };
    }
    if (getPendingJoinRequestForUserProject(input.projectId, currentUser.id)) {
      return {
        ok: false,
        error: 'You already have a pending join request for this project.',
      };
    }

    const project = projects.find((p) => p.id === input.projectId);
    const today = new Date().toISOString().slice(0, 10);
    const newRequest: ProjectJoinRequest = {
      id: `jr-${Date.now()}`,
      projectId: input.projectId,
      requesterId: currentUser.id,
      requestedRole: input.requestedRole,
      message: input.message.trim() || 'Requesting to collaborate on this research project.',
      submittedDate: today,
      status: 'Pending',
    };

    setJoinRequests((prev) => [newRequest, ...prev]);
    if (project) {
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: 'New project join request',
          detail: `${currentUser.name} (${currentUser.systemGroup}) requested to join ${project.code}.`,
          timestamp: 'Just now',
          read: false,
          link: `/portal/projects/${project.id}`,
        },
        ...prev,
      ]);
    }
    return { ok: true, request: newRequest };
  };

  const resolveJoinRequest = (
    requestId: string,
    decision: 'Approved' | 'Declined'
  ): { ok: boolean; error?: string } => {
    const req = joinRequests.find((jr) => jr.id === requestId);
    if (!req) {
      return { ok: false, error: 'Join request not found.' };
    }
    if (!canManageJoinRequests(req.projectId)) {
      return {
        ok: false,
        error:
          'Only Admin users or the project PI/Lead (Researchers) may approve or decline join requests.',
      };
    }

    setJoinRequests((prev) =>
      prev.map((item) =>
        item.id === requestId ? { ...item, status: decision, reviewedById: currentUser.id } : item
      )
    );

    if (decision === 'Approved' && !isProjectMember(req.projectId, req.requesterId)) {
      assignProjectMember(req.projectId, req.requesterId, req.requestedRole, req.message);
    }

    return { ok: true };
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const resolveReviewRequest = (id: string, status: 'Approved' | 'Revision Requested') => {
    setReviewRequests((prev) => prev.map((req) => (req.id === id ? { ...req, status } : req)));
  };

  return (
    <LabDataContext.Provider
      value={{
        researchAreas,
        projects,
        researchers,
        organizationalRoles,
        roleAssignments,
        projectMemberships,
        milestones,
        projectUpdates,
        publications,
        newsItems,
        reviewRequests,
        joinRequests,
        notifications,
        currentUserId,
        currentUser,
        isAuthenticated,
        hasStoredPassword,
        setCurrentUserId,
        registerUser,
        loginUser,
        logoutUser,
        changePassword,
        hasPermission,
        isAdmin,
        isResearcherGroup,
        isMemberGroup,
        canCreateDomain,
        canDeleteDomain,
        canCreateProject,
        canDeleteProject,
        canCreatePublication,
        canManageUserGroups,
        canAssignOrganizationalRoles,
        canEditProject,
        canEditPublication,
        canDeletePublication,
        canManageJoinRequests,
        isProjectMember,
        getResearchAreaById,
        getResearchAreaBySlug,
        getProjectById,
        getProjectBySlug,
        getResearcherById,
        getResearcherBySlug,
        getProjectsByArea,
        getResearchersByArea,
        getPublicationsByArea,
        getPublicationsByProject,
        getPublicationsByResearcher,
        getProjectMembers,
        getProjectsForResearcher,
        getActiveAssignmentsForResearcher,
        getJoinRequestsForProject,
        getJoinRequestsForUser,
        getPendingJoinRequestForUserProject,
        updateResearcherProfile,
        updateResearcherSystemGroup,
        createResearchArea,
        deleteResearchArea,
        createProject,
        updateProject,
        deleteProject,
        updateProjectStatus,
        setProjectTeam,
        addProjectUpdate,
        addMilestone,
        updateMilestoneStatus,
        assignProjectMember,
        updateProjectMember,
        removeProjectMember,
        addPublishedLink,
        removePublishedLink,
        createPublication,
        updatePublication,
        deletePublication,
        createOrganizationalRole,
        updateOrganizationalRole,
        deleteOrganizationalRole,
        assignOrganizationalRole,
        toggleRoleAssignmentActive,
        removeRoleAssignment,
        submitJoinRequest,
        resolveJoinRequest,
        markNotificationRead,
        markAllNotificationsRead,
        resolveReviewRequest,
      }}
    >
      {children}
    </LabDataContext.Provider>
  );
}

export function useLabData() {
  const ctx = useContext(LabDataContext);
  if (!ctx) {
    throw new Error('useLabData must be used within LabDataProvider');
  }
  return ctx;
}
