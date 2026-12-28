import type { ComponentType } from "react";
import { Notifications, Settings, type SectionProps } from "./common";
import type { DashRole } from "./nav";
import { NgoDocuments, NgoEnquiries, NgoFunding, NgoMilestones, NgoOverview, NgoProfile, NgoProjects, NgoReferrals, NgoVerification } from "./ngo";

type Screens = Record<string, ComponentType<SectionProps>>;
const shared: Screens = { notifications: Notifications, settings: Settings };

/** Screen for each dashboard role and section. A section missing here is not built yet. */
export const SECTIONS: Record<DashRole, Screens> = {
  ngo: {
    ...shared,
    overview: NgoOverview,
    profile: NgoProfile,
    verification: NgoVerification,
    projects: NgoProjects,
    "funding-requests": NgoFunding,
    enquiries: NgoEnquiries,
    milestones: NgoMilestones,
    referrals: NgoReferrals,
    documents: NgoDocuments,
  },
  company: { ...shared },
  donor: { ...shared },
  beneficiary: { ...shared },
  admin: { ...shared },
  verifier: { ...shared },
};
