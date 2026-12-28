export type Role = "public" | "ngo" | "company" | "donor" | "beneficiary" | "admin" | "verifier";
export type Lang = "en" | "mr";

export type OrgStatus =
  | "Draft"
  | "Submitted"
  | "Under Review"
  | "More Info Required"
  | "Reviewed for Listing"
  | "Review Update Required"
  | "Suspended"
  | "Rejected";
export type ProjectStatus =
  | "Draft"
  | "Submitted"
  | "Under Review"
  | "Published"
  | "Returned"
  | "Rejected"
  | "Active"
  | "Completed"
  | "Suspended"
  | "Archived";
export type RequestStatus =
  | "Draft"
  | "Submitted"
  | "Under Review"
  | "Shortlisted"
  | "Due Diligence"
  | "Selected"
  | "Not Selected"
  | "Withdrawn"
  | "Closed";
export type FundStatus =
  | "Pledged"
  | "Committed"
  | "Disbursed"
  | "Received"
  | "Utilised"
  | "Refunded"
  | "Cancelled";
export type CaseStatus =
  | "Received"
  | "Assigned"
  | "Contacted"
  | "Referred"
  | "In Progress"
  | "Resolved"
  | "Closed"
  | "Withdrawn";
export type DocStatus = "Pending" | "Verified" | "Rejected" | "Expired" | "Not applicable";

export interface Theme {
  id: string;
  name: string;
  short: string;
  blurb: string;
}

export interface Org {
  id: string;
  name: string;
  entityType: string;
  regNo: string;
  pan: string;
  crn: string;
  address: string;
  taluka: string;
  talukas: string[];
  themes: string[];
  contactName: string;
  email: string;
  about: string;
  experienceYears: number;
  status: OrgStatus;
  reviewDate: string;
  refreshDate: string;
  docsReviewed: boolean;
  fieldVisit: boolean;
  statusNote: string;
}

export interface OrgDoc {
  id: string;
  orgId: string;
  type: string;
  status: DocStatus;
  note: string;
  date: string;
  fileName: string;
  history: { status: DocStatus; date: string; note: string }[];
}

export interface Company {
  id: string;
  name: string;
  cin: string;
  contact: string;
  email: string;
  themes: string[];
  talukas: string[];
  budgetBand: string;
  contactPref: string;
  about: string;
  status: OrgStatus;
}

export interface Budget {
  requested: number;
  committed: number;
  received: number;
  utilised: number;
}

export interface Project {
  id: string;
  orgId: string;
  title: string;
  theme: string;
  tags: string[];
  taluka: string;
  village: string;
  targetGroup: string;
  beneficiaries: number;
  need: string;
  objectives: string[];
  activities: string[];
  risks: string;
  budget: Budget;
  budgetLines: { item: string; amount: number }[];
  durationMonths: number;
  startDate: string;
  status: ProjectStatus;
  updatedAt: string;
  statusNote: string;
}

export type MilestoneStatus =
  | "Planned"
  | "In Progress"
  | "Submitted"
  | "Accepted"
  | "Correction Requested";

export interface Milestone {
  id: string;
  projectId: string;
  title: string;
  due: string;
  status: MilestoneStatus;
  narrative: string;
  evidence: string[];
  spend: number;
  reviewNote: string;
}

export interface Indicator {
  id: string;
  projectId: string;
  name: string;
  kind: "Output" | "Outcome";
  baseline: number;
  target: number;
  actual: number;
  unit: string;
  source: string;
  period: string;
}

export interface ProjectUpdate {
  id: string;
  projectId: string;
  date: string;
  title: string;
  body: string;
}

export interface Rfp {
  id: string;
  companyId: string;
  title: string;
  theme: string;
  talukas: string[];
  budget: number;
  deadline: string;
  objectives: string;
  eligibility: string;
  criteria: string[];
  timeline: string;
  status: "Draft" | "Open" | "Closed";
  createdAt: string;
}

export interface FundingRequest {
  id: string;
  orgId: string;
  projectId: string;
  companyId: string;
  rfpId: string;
  kind: "Request for Fund" | "RFP Proposal";
  amount: number;
  status: RequestStatus;
  submittedAt: string;
  note: string;
  decisionNote: string;
}

export type InterestStatus =
  | "Shortlisted"
  | "Enquiry Sent"
  | "Accepted"
  | "Declined"
  | "Meeting Requested"
  | "More Info Requested";

export interface Interest {
  id: string;
  companyId: string;
  projectId: string;
  status: InterestStatus;
  note: string;
  createdAt: string;
  messages: { from: "company" | "ngo"; text: string; at: string }[];
}

export interface Pledge {
  id: string;
  donorId: string;
  donorName: string;
  projectId: string;
  amount: number;
  kind: "Interest" | "Pledge";
  status: FundStatus;
  createdAt: string;
  receipt: string;
}

export interface BeneficiaryRequest {
  id: string;
  category: string;
  taluka: string;
  firstName: string;
  contactMethod: string;
  contact: string;
  details: string;
  status: CaseStatus;
  orgId: string;
  projectId: string;
  createdAt: string;
  consent: boolean;
  publicityConsent: boolean;
  consentVersion: string;
  assisted: boolean;
  history: { status: CaseStatus; at: string; note: string }[];
}

export interface Grievance {
  id: string;
  kind: "Feedback" | "Concern" | "Grievance" | "Privacy";
  subject: string;
  body: string;
  related: string;
  status: "Received" | "Acknowledged" | "In Review" | "Resolved" | "Escalated";
  createdAt: string;
  resolution: string;
}

export interface FieldVisit {
  id: string;
  orgId: string;
  projectId: string;
  verifier: string;
  date: string;
  status: "Assigned" | "Completed";
  checklist: Record<string, boolean>;
  observations: string;
  recommendation: string;
  evidence: string[];
  location: string;
}

export interface Notification {
  id: string;
  to: Role;
  title: string;
  body: string;
  at: string;
  read: boolean;
  section: string;
}

export interface AuditEntry {
  id: string;
  actor: string;
  action: string;
  entity: string;
  at: string;
  summary: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  roles: Role[];
  status: "Active" | "Suspended" | "Invited";
  lang: Lang;
}

export interface ContentFlag {
  id: string;
  projectId: string;
  reason: string;
  excerpt: string;
  status: "Open" | "Edited" | "Dismissed" | "Unpublished";
  at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  at: string;
}

export interface Session {
  role: Role;
  lang: Lang;
  orgId: string;
  companyId: string;
  donorId: string;
  donorName: string;
  verifier: string;
  beneficiaryRefs: string[];
  prefs: Record<string, boolean>;
}

export interface Db {
  version: number;
  session: Session;
  talukas: string[];
  themes: Theme[];
  reasonCodes: string[];
  orgs: Org[];
  docs: OrgDoc[];
  companies: Company[];
  projects: Project[];
  milestones: Milestone[];
  indicators: Indicator[];
  updates: ProjectUpdate[];
  rfps: Rfp[];
  fundingRequests: FundingRequest[];
  interests: Interest[];
  pledges: Pledge[];
  saved: string[];
  beneficiaryRequests: BeneficiaryRequest[];
  grievances: Grievance[];
  fieldVisits: FieldVisit[];
  notifications: Notification[];
  audit: AuditEntry[];
  users: User[];
  flags: ContentFlag[];
  contactMessages: ContactMessage[];
  dueDiligence: Record<string, Record<string, boolean>>;
  dismissedDuplicates: string[];
}
