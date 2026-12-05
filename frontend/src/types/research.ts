export type ProjectStatus = 'Proposed' | 'Ongoing' | 'Completed' | 'On Hold';

export type PublicationType =
  | 'Journal Article'
  | 'Conference Paper'
  | 'Preprint'
  | 'Book Chapter'
  | 'Dataset'
  | 'Other Research Output';

export type OrganizationalCategory =
  | 'Executive Leadership'
  | 'Scientific Advisors'
  | 'Advisory Board'
  | 'Research Division Heads'
  | 'Scientific Research Team';

export type ProjectRoleType =
  | 'Principal Investigator'
  | 'Research Lead'
  | 'Contributor'
  | 'Advisor';

export type MilestoneStatus = 'Completed' | 'In Progress' | 'Scheduled' | 'Deferred';

export type SystemGroup = 'Admin' | 'Researchers' | 'Members';

export type DjangoPermissionCodename =
  | 'add_researchdomain'
  | 'change_researchdomain'
  | 'delete_researchdomain'
  | 'add_project'
  | 'change_project'
  | 'delete_project'
  | 'request_join_project'
  | 'approve_join_request'
  | 'add_publication'
  | 'change_publication'
  | 'delete_publication'
  | 'change_user_group';

export const DJANGO_GROUP_PERMISSIONS: Record<SystemGroup, DjangoPermissionCodename[]> = {
  Admin: [
    'add_researchdomain',
    'change_researchdomain',
    'delete_researchdomain',
    'add_project',
    'change_project',
    'delete_project',
    'request_join_project',
    'approve_join_request',
    'add_publication',
    'change_publication',
    'delete_publication',
    'change_user_group',
  ],
  Researchers: [
    'add_researchdomain',
    'change_researchdomain',
    'add_project',
    'change_project',
    'request_join_project',
    'approve_join_request',
    'add_publication',
    'change_publication',
  ],
  Members: ['request_join_project'],
};

export interface ResearchArea {
  id: string;
  slug: string;
  code: string;
  title: string;
  shortTitle: string;
  summary: string;
  vision: string;
  coverImage: string;
  imageCaption: string;
  focusAreas: {
    title: string;
    description: string;
  }[];
  topics: string[];
  featured: boolean;
}

export interface PublishedLink {
  id: string;
  title: string;
  venue: string;
  url: string;
  type: 'Journal' | 'Conference' | 'Preprint' | 'Repository' | 'Dataset';
  year?: number;
  doi?: string;
}

export interface ProjectDataset {
  id: string;
  name: string;
  format: string;
  size: string;
  accessLevel: 'Open Repository' | 'Controlled Access' | 'Internal Consortium';
  description: string;
}

export interface Project {
  id: string;
  code: string;
  slug: string;
  title: string;
  researchAreaId: string;
  status: ProjectStatus;
  startYear: number;
  lastUpdated: string;
  coverImage: string;
  abstract: string;
  detailsMarkdown: string;
  publishedLinks: PublishedLink[];
  problemStatement: string;
  objectives: string[];
  methodology: string;
  expectedOutcomes: string[];
  principalInvestigatorId: string;
  researchLeadId: string;
  datasets: ProjectDataset[];
  featured: boolean;
}

export interface ResearcherEducation {
  degree: string;
  field: string;
  institution: string;
  year: number;
}

export interface ResearcherLinks {
  orcid?: string;
  googleScholar?: string;
  linkedin?: string;
  github?: string;
  researchGate?: string;
  semanticScholar?: string;
  website?: string;
  cvUrl?: string;
}

export interface Researcher {
  id: string;
  username: string;
  slug: string;
  name: string;
  email: string;
  professionalTitle: string;
  divisionAreaId: string;
  status: 'Active' | 'Visiting' | 'Sabbatical';
  systemGroup: SystemGroup;
  avatarTone: 'forest' | 'sage' | 'stone' | 'slate';
  initials: string;
  biography: string;
  researchInterests: string[];
  expertise: string[];
  education: ResearcherEducation[];
  links: ResearcherLinks;
  featured: boolean;
}

export interface OrganizationalRole {
  id: string;
  title: string;
  category: OrganizationalCategory;
  rankOrder: number;
  description: string;
}

export interface RoleAssignment {
  id: string;
  researcherId: string;
  roleId: string;
  divisionAreaId?: string;
  startDate: string;
  endDate?: string;
  active: boolean;
}

export interface ProjectMembership {
  id: string;
  projectId: string;
  researcherId: string;
  role: ProjectRoleType;
  task: string;
  joinedDate: string;
}

export interface Milestone {
  id: string;
  projectId: string;
  title: string;
  targetDate: string;
  status: MilestoneStatus;
  summary: string;
}

export interface ProjectUpdate {
  id: string;
  projectId: string;
  authorId: string;
  date: string;
  category: 'Milestone' | 'Experiment' | 'Publication' | 'Review';
  title: string;
  summary: string;
}

export interface Publication {
  id: string;
  title: string;
  authorIds: string[];
  externalAuthors?: string[];
  researchAreaId: string;
  projectIds: string[];
  venue: string;
  year: number;
  type: PublicationType;
  doi?: string;
  abstract: string;
  externalUrl: string;
  isDemoRecord: boolean;
}

export interface LabNewsItem {
  id: string;
  date: string;
  category: 'Research Announcement' | 'Lab Update' | 'New Publication' | 'Symposium';
  title: string;
  summary: string;
  relatedPath: string;
}

export interface ReviewRequest {
  id: string;
  projectId: string;
  requesterId: string;
  type: 'Ethics & Data Protocol' | 'Preprint Review' | 'Milestone Sign-off';
  submittedDate: string;
  status: 'Pending' | 'Approved' | 'Revision Requested';
  title: string;
}

export interface ProjectJoinRequest {
  id: string;
  projectId: string;
  requesterId: string;
  requestedRole: ProjectRoleType;
  message: string;
  submittedDate: string;
  status: 'Pending' | 'Approved' | 'Declined';
  reviewedById?: string;
}

export interface LabNotification {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  read: boolean;
  link: string;
}
