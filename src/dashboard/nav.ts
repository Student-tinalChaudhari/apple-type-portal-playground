import type { Role } from "@/data/types";

export type DashRole = Exclude<Role, "public">;

export interface NavItem {
  slug: string;
  label: string;
}

export const ROLE_META: Record<DashRole, { label: string; short: string; home: string; blurb: string; sections: NavItem[] }> = {
  ngo: {
    label: "NGO / Implementing Agency",
    short: "NGO / IA",
    home: "overview",
    blurb: "Manage your organisation profile, projects, funding requests and reports.",
    sections: [
      { slug: "overview", label: "Overview" },
      { slug: "profile", label: "Organisation Profile" },
      { slug: "verification", label: "Verification Checklist" },
      { slug: "projects", label: "My Projects" },
      { slug: "funding-requests", label: "Funding Requests" },
      { slug: "enquiries", label: "Company Enquiries" },
      { slug: "milestones", label: "Milestones & Reports" },
      { slug: "referrals", label: "Beneficiary Referrals" },
      { slug: "documents", label: "Document Vault" },
      { slug: "notifications", label: "Notifications" },
      { slug: "settings", label: "Settings" },
    ],
  },
  company: {
    label: "Company / CSR team",
    short: "Company CSR",
    home: "overview",
    blurb: "Discover projects, shortlist partners, issue RFPs and review milestones.",
    sections: [
      { slug: "overview", label: "Overview" },
      { slug: "profile", label: "CSR Profile" },
      { slug: "discover", label: "Discover Projects" },
      { slug: "shortlist", label: "Shortlist" },
      { slug: "rfps", label: "RFPs" },
      { slug: "proposals", label: "Incoming Proposals" },
      { slug: "due-diligence", label: "Due Diligence" },
      { slug: "partnerships", label: "Active Partnerships" },
      { slug: "milestone-review", label: "Milestone Review" },
      { slug: "reports", label: "Reports & Analytics" },
      { slug: "notifications", label: "Notifications" },
      { slug: "settings", label: "Settings" },
    ],
  },
  donor: {
    label: "Individual Donor",
    short: "Donor",
    home: "overview",
    blurb: "Follow the projects you support and keep a record of your pledges.",
    sections: [
      { slug: "overview", label: "Overview" },
      { slug: "discover", label: "Discover Projects" },
      { slug: "saved", label: "Saved Projects" },
      { slug: "pledges", label: "My Pledges & Support History" },
      { slug: "updates", label: "Project Updates" },
      { slug: "receipts", label: "Receipts" },
      { slug: "notifications", label: "Notifications" },
      { slug: "settings", label: "Profile & Settings" },
    ],
  },
  beneficiary: {
    label: "Beneficiary / community member",
    short: "Beneficiary",
    home: "requests",
    blurb: "Track your requests and share feedback safely.",
    sections: [
      { slug: "requests", label: "My Requests" },
      { slug: "feedback", label: "Feedback & Grievance" },
      { slug: "notifications", label: "Notifications" },
      { slug: "settings", label: "Language & Settings" },
    ],
  },
  admin: {
    label: "Platform Administrator",
    short: "Admin",
    home: "overview",
    blurb: "Review profiles and projects, manage users and keep the audit trail.",
    sections: [
      { slug: "overview", label: "Overview" },
      { slug: "org-review", label: "Organisation Review Queue" },
      { slug: "company-review", label: "Company Review Queue" },
      { slug: "project-moderation", label: "Project Moderation" },
      { slug: "documents", label: "Document Checklist" },
      { slug: "users", label: "Users & Roles" },
      { slug: "beneficiary-requests", label: "Beneficiary Requests" },
      { slug: "grievances", label: "Grievances & Complaints" },
      { slug: "field-visits", label: "Field Visits" },
      { slug: "duplicates", label: "Duplicate Checks" },
      { slug: "content-moderation", label: "Content Moderation" },
      { slug: "reports", label: "Reports & Exports" },
      { slug: "audit-log", label: "Audit Log" },
      { slug: "master-data", label: "Master Data" },
      { slug: "notifications", label: "Notifications" },
      { slug: "settings", label: "Settings" },
    ],
  },
  verifier: {
    label: "Field Verifier",
    short: "Field Verifier",
    home: "assigned",
    blurb: "Complete assigned visits and record what you observed.",
    sections: [
      { slug: "assigned", label: "Assigned Visits" },
      { slug: "completed", label: "Completed Visits" },
      { slug: "notifications", label: "Notifications" },
      { slug: "settings", label: "Settings" },
    ],
  },
};

export const DASH_ROLES = Object.keys(ROLE_META) as DashRole[];
export const isDashRole = (r: string): r is DashRole => r in ROLE_META;
