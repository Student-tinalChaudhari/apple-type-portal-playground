import type {
  AuditEntry,
  BeneficiaryRequest,
  CaseStatus,
  Company,
  ContentFlag,
  Db,
  DocStatus,
  FieldVisit,
  FundingRequest,
  Grievance,
  Indicator,
  Interest,
  Milestone,
  Notification,
  Org,
  OrgDoc,
  OrgStatus,
  Pledge,
  Project,
  ProjectStatus,
  ProjectUpdate,
  RequestStatus,
  Rfp,
  Role,
  Theme,
  User,
} from "./types";

/* All records below are synthetic demo data. No real people or organisations. */

const at = <T,>(arr: readonly T[], i: number): T => arr[((i % arr.length) + arr.length) % arr.length] as T;
const pad = (n: number, w = 3) => String(n).padStart(w, "0");
const day = (offset: number, hour = 10) => {
  // Fixed reference date keeps server and browser output identical.
  const base = Date.UTC(2026, 11, 20, hour - 5, 30);
  return new Date(base + offset * 86400000).toISOString();
};
const L = 100000;

export const TALUKAS = [
  "Jalgaon",
  "Bhusawal",
  "Amalner",
  "Chalisgaon",
  "Chopda",
  "Raver",
  "Yawal",
  "Pachora",
  "Jamner",
  "Parola",
  "Erandol",
  "Dharangaon",
  "Bhadgaon",
  "Muktainagar",
  "Bodwad",
];

export const THEMES: Theme[] = [
  {
    id: "water",
    name: "Water, sanitation and environment",
    short: "Water & environment",
    blurb: "Water audits, rainwater harvesting, groundwater recharge, sanitation and waste management.",
  },
  {
    id: "agri",
    name: "Agriculture and rural livelihoods",
    short: "Agriculture & livelihoods",
    blurb: "Farmer skills, climate-resilient practices, value addition and producer-group capacity.",
  },
  {
    id: "education",
    name: "Education and skills",
    short: "Education & skills",
    blurb: "Digital learning, vocational training, scholarships and career readiness.",
  },
  {
    id: "health",
    name: "Healthcare and nutrition",
    short: "Health & nutrition",
    blurb: "Screening camps, preventive-health awareness, maternal and child-health referral, nutrition.",
  },
  {
    id: "women",
    name: "Women's empowerment",
    short: "Women's empowerment",
    blurb: "Self-help-group capacity, entrepreneurship, financial literacy and livelihood training.",
  },
  {
    id: "tribal",
    name: "Tribal and remote-community inclusion",
    short: "Tribal & remote inclusion",
    blurb: "Community-led service access, education support and locally designed infrastructure.",
  },
];

export const REASON_CODES = [
  "Complete and public-safe",
  "Missing required information",
  "Document expired",
  "Document unclear or unreadable",
  "Possible duplicate record",
  "Privacy concern in content",
  "Unsupported impact claim",
  "Safeguarding concern received",
  "Requested by organisation",
  "Outside pilot geography",
];

export const DOC_TYPES = [
  "Registration certificate",
  "PAN",
  "12A / 12AB registration",
  "80G certificate",
  "CSR-1 / CRN",
  "Audited financial statements",
  "Annual report",
  "Governing-body details",
  "Safeguarding policy",
];

export const TARGET_GROUPS = [
  "Farmers",
  "Women",
  "Children",
  "Youth",
  "Tribal communities",
  "Village households",
];

const ORG_ROWS: [string, string, number, string[], OrgStatus, string][] = [
  ["Tapi Jal Sevā Sanstha", "Public trust", 0, ["water", "agri"], "Reviewed for Listing", "Asha Demo"],
  ["Khandesh Shikshan Mitra Foundation", "Section 8 company", 1, ["education"], "Reviewed for Listing", "Rohan Sample"],
  ["Satpuda Adivasi Vikas Mandal", "Society", 6, ["tribal", "health"], "Reviewed for Listing", "Meera Example"],
  ["Girna Mahila Bachat Sangh", "Society", 3, ["women", "agri"], "Reviewed for Listing", "Sunita Demo"],
  ["Arogya Setu Gramin Trust", "Public trust", 2, ["health"], "Reviewed for Listing", "Dr. Vikram Sample"],
  ["Kela Utpadak Krushi Vikas Sanstha", "Society", 5, ["agri"], "Reviewed for Listing", "Prakash Example"],
  ["Bahinabai Kaushalya Kendra", "Section 8 company", 0, ["education", "women"], "Reviewed for Listing", "Kavita Demo"],
  ["Waghur Paryavaran Mitra", "Public trust", 8, ["water"], "Reviewed for Listing", "Nitin Sample"],
  ["Purna Gram Vikas Pratishthan", "Public trust", 13, ["water", "tribal"], "Review Update Required", "Sanjay Example"],
  ["Erandol Yuva Prerna Sanstha", "Society", 10, ["education"], "Under Review", "Pooja Demo"],
  ["Chopda Arogya Sakhi Sangh", "Society", 4, ["health", "women"], "More Info Required", "Lata Sample"],
  ["Parola Shetkari Seva Kendra", "Community organisation", 9, ["agri"], "Submitted", "Ganesh Example"],
];

const orgs: Org[] = ORG_ROWS.map(([name, entityType, ti, themes, status, contactName], i) => {
  const taluka = at(TALUKAS, ti);
  const reviewed = status === "Reviewed for Listing" || status === "Review Update Required";
  return {
    id: `org-${i + 1}`,
    name,
    entityType,
    regNo: `MH/JLG/${2008 + i}/${pad(1040 + i * 37, 5)}`,
    pan: `AAAT${String.fromCharCode(65 + i)}${pad(1200 + i * 11, 4)}K`,
    crn: i < 8 ? `CSR000${pad(41200 + i * 173, 5)}` : "",
    address: `Demo Office ${i + 1}, Main Road, ${taluka}, Jalgaon District, Maharashtra`,
    taluka,
    talukas: [taluka, at(TALUKAS, ti + 3), at(TALUKAS, ti + 7)],
    themes,
    contactName,
    email: `contact${i + 1}@example.org`,
    about: `${name} works with communities in ${taluka} and nearby talukas on ${themes
      .map((t) => THEMES.find((x) => x.id === t)?.short.toLowerCase())
      .join(" and ")}. This is a synthetic demonstration profile.`,
    experienceYears: 4 + ((i * 3) % 14),
    status,
    reviewDate: reviewed ? day(-120 + i * 6) : "",
    refreshDate: reviewed ? day(status === "Review Update Required" ? -5 : 245 + i * 6) : "",
    docsReviewed: reviewed,
    fieldVisit: reviewed && i % 3 !== 2,
    statusNote:
      status === "More Info Required"
        ? "Please upload a current 12A/12AB registration and the latest audited statements."
        : status === "Review Update Required"
          ? "80G certificate has expired. Upload the renewed certificate to refresh the review."
          : "",
  };
});

// One deliberate look-alike pair so the duplicate check has something to show.
const dupA = orgs[9];
const dupB = orgs[11];
if (dupA && dupB) dupB.address = dupA.address;

const docs: OrgDoc[] = orgs.flatMap((o, oi) =>
  DOC_TYPES.map((type, di): OrgDoc => {
    let status: DocStatus = "Verified";
    let note = "Checked against submitted original.";
    if (o.status === "Submitted" || o.status === "Under Review") {
      status = "Pending";
      note = "";
    }
    if (o.status === "More Info Required") {
      status = di === 2 ? "Rejected" : di === 5 ? "Pending" : "Verified";
      note = di === 2 ? "Scan is unreadable. Please upload a clear copy." : note;
    }
    if (o.status === "Review Update Required" && di === 3) {
      status = "Expired";
      note = "Validity ended. Renewed certificate required.";
    }
    if (type === "CSR-1 / CRN" && !o.crn) {
      status = "Not applicable";
      note = "Organisation has not filed Form CSR-1.";
    }
    if (oi === 0 && di === 8) {
      status = "Pending";
      note = "";
    }
    const date = day(-130 + oi * 5 + di);
    return {
      id: `doc-${oi + 1}-${di + 1}`,
      orgId: o.id,
      type,
      status,
      note,
      date,
      fileName: `${type.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pdf`,
      history: [
        { status: "Pending", date: day(-140 + oi * 5 + di), note: "Uploaded by organisation." },
        ...(status !== "Pending" ? [{ status, date, note }] : []),
      ],
    };
  }),
);

const COMPANY_ROWS: [string, string[], number[], string][] = [
  ["Khandesh Agro Industries Ltd", ["agri", "water"], [0, 5, 6], "₹25–50 lakh"],
  ["Tapi Polymers Pvt Ltd", ["education", "health"], [0, 1], "₹10–25 lakh"],
  ["Girna Textiles Ltd", ["women", "education"], [3, 7], "₹10–25 lakh"],
  ["Suvarna Foods & Dairy Ltd", ["health", "agri"], [2, 9, 10], "₹5–10 lakh"],
  ["Satpuda Solar Energy Ltd", ["tribal", "water"], [4, 5, 6], "Above ₹50 lakh"],
  ["Deccan Irrigation Systems Ltd", ["water", "agri"], [0, 8, 13], "₹25–50 lakh"],
];

const companies: Company[] = COMPANY_ROWS.map(([name, themes, tis, budgetBand], i) => ({
  id: `co-${i + 1}`,
  name,
  cin: `U${pad(15100 + i * 911, 5)}MH${2001 + i * 2}PLC${pad(130000 + i * 4127, 6)}`,
  contact: at(["Anita Demo", "Rahul Sample", "Neha Example", "Amit Demo", "Priya Sample", "Kiran Example"], i),
  email: `csr${i + 1}@example.com`,
  themes,
  talukas: tis.map((t) => at(TALUKAS, t)),
  budgetBand,
  contactPref: i % 2 ? "Portal messages only" : "Portal messages, then scheduled call",
  about: `${name} is a synthetic demonstration company with operations in Jalgaon district. Its CSR policy prioritises local-area projects.`,
  status: i === 5 ? "Under Review" : "Reviewed for Listing",
}));

const P = (
  title: string,
  theme: string,
  org: number,
  taluka: number,
  village: string,
  group: number,
  ben: number,
  lakh: number,
  months: number,
  status: ProjectStatus,
) => ({ title, theme, org, taluka, village, group, ben, lakh, months, status });

const PROJECT_ROWS = [
  P("Rainwater harvesting for 12 village schools", "water", 1, 0, "Mhasawad cluster", 2, 2400, 18, 12, "Published"),
  P("Groundwater recharge through check dams", "water", 1, 8, "Shendurni", 0, 1850, 42, 18, "Active"),
  P("Drip irrigation training for banana growers", "agri", 1, 5, "Nimbhora", 0, 320, 9.5, 9, "Published"),
  P("Village water audit and budgeting", "water", 1, 6, "Sakali", 5, 900, 6, 6, "Draft"),
  P("Farm pond desilting and bund repair", "water", 1, 0, "Asoda", 0, 640, 14, 8, "Returned"),
  P("Community sanitation blocks for weekly markets", "water", 1, 1, "Varangaon", 5, 3100, 27, 10, "Under Review"),
  P("Digital learning labs in Zilla Parishad schools", "education", 2, 1, "Kandari", 2, 1600, 22, 12, "Published"),
  P("Career readiness for first-generation learners", "education", 2, 0, "Jalgaon city wards", 3, 480, 7.5, 9, "Active"),
  P("Mobile health screening in Satpuda hamlets", "health", 3, 6, "Pal", 4, 2200, 31, 12, "Published"),
  P("Solar street lighting for remote padas", "tribal", 3, 4, "Vaijapur", 4, 760, 16, 6, "Active"),
  P("Residential bridge school support", "tribal", 3, 5, "Lalmati", 2, 180, 24, 24, "Published"),
  P("Self-help-group enterprise accelerator", "women", 4, 3, "Mehunbare", 1, 420, 12, 12, "Published"),
  P("Financial literacy for women farmers", "women", 4, 7, "Nagardeola", 1, 650, 5.5, 6, "Completed"),
  P("Maternal and child nutrition gardens", "health", 5, 2, "Mangrul", 1, 540, 8, 12, "Published"),
  P("Preventive health awareness in schools", "health", 5, 9, "Tamaswadi", 2, 3800, 11, 10, "Active"),
  P("Banana fibre value-addition unit", "agri", 6, 5, "Savda", 0, 150, 38, 18, "Published"),
  P("Climate-resilient cotton practices", "agri", 6, 8, "Pahur", 0, 900, 19, 14, "Under Review"),
  P("Tailoring and garment skills for young women", "women", 7, 0, "Mehrun", 3, 240, 13, 9, "Active"),
  P("Vocational electrician training", "education", 7, 11, "Paladhi", 3, 120, 15, 8, "Published"),
  P("River-bank plantation and waste clean-up", "water", 8, 8, "Neri", 5, 1200, 10, 12, "Completed"),
  P("Solid waste segregation for three villages", "water", 8, 12, "Kajgaon", 5, 4100, 21, 12, "Submitted"),
  P("Drinking water points for hill settlements", "tribal", 9, 13, "Kurha", 4, 980, 29, 10, "Suspended"),
  P("Reading rooms for rural youth", "education", 10, 10, "Kasoda", 3, 700, 6.5, 8, "Rejected"),
  P("Seed bank and millet revival", "agri", 6, 14, "Nadgaon", 0, 260, 4.5, 12, "Archived"),
  P("Menstrual health and hygiene outreach", "health", 5, 2, "Shirud", 1, 1500, 9, 9, "Published"),
  P("Post-harvest storage for pulses", "agri", 1, 9, "Shelave", 0, 410, 16.5, 10, "Published"),
] as const;

const NEED: Record<string, string> = {
  water:
    "Households and farms in this cluster report falling water tables and seasonal shortages. Local consultations asked for simple, community-managed structures and clear water budgeting.",
  agri: "Smallholders depend on a narrow set of crops and face rising input costs. Farmer groups asked for practical training and shared infrastructure that lowers loss and improves price realisation.",
  education:
    "Schools and youth in this area have limited access to devices, mentors and structured career guidance. Teachers and parents asked for sustained, in-school support rather than one-off events.",
  health:
    "The nearest health facility is far for many families, and preventive screening is irregular. Community health workers asked for regular outreach and a clear referral route.",
  women:
    "Women's groups in this cluster save regularly but lack market linkages, bookkeeping skills and working capital knowledge to grow their enterprises.",
  tribal:
    "Remote settlements in the Satpuda foothills have weak access to basic services. Community meetings prioritised locally designed, community-maintained solutions.",
};
const OBJECTIVES: Record<string, string[]> = {
  water: ["Increase local water storage and recharge", "Form and train a village water committee", "Publish a simple annual water budget"],
  agri: ["Improve farm practices through hands-on training", "Reduce post-harvest loss", "Strengthen a farmer producer group"],
  education: ["Improve learning access through equipped spaces", "Train teachers and facilitators", "Track attendance and learning progress"],
  health: ["Provide regular preventive screening", "Create a documented referral pathway", "Raise awareness through community sessions"],
  women: ["Build enterprise and bookkeeping skills", "Link groups to markets and credit", "Mentor new group leaders"],
  tribal: ["Improve access to a basic service", "Train a community maintenance group", "Document community feedback each quarter"],
};
const ACTIVITIES: Record<string, string[]> = {
  water: ["Baseline water survey", "Construction and repair works", "Committee training sessions", "Seasonal monitoring"],
  agri: ["Farmer enrolment and baseline", "Demonstration plots", "Training camps", "Market linkage meetings"],
  education: ["Site readiness and equipment set-up", "Facilitator training", "Weekly learning sessions", "Term-end assessment"],
  health: ["Camp scheduling with village leaders", "Screening camps", "Referral follow-up", "Awareness sessions"],
  women: ["Group selection and baseline", "Skill and bookkeeping workshops", "Exposure visits", "Buyer meets"],
  tribal: ["Community design meetings", "Installation or construction", "Maintenance training", "Quarterly feedback meetings"],
};
const INDICATORS: Record<string, [string, "Output" | "Outcome", string, number][]> = {
  water: [["Structures completed", "Output", "structures", 12], ["Committee members trained", "Output", "people", 45], ["Households with improved water access", "Outcome", "households", 380]],
  agri: [["Farmers trained", "Output", "farmers", 300], ["Demonstration plots set up", "Output", "plots", 20], ["Farmers adopting at least one practice", "Outcome", "farmers", 180]],
  education: [["Learning sessions delivered", "Output", "sessions", 240], ["Facilitators trained", "Output", "people", 24], ["Learners attending regularly", "Outcome", "learners", 900]],
  health: [["Screening camps held", "Output", "camps", 36], ["People screened", "Output", "people", 1800], ["Referrals completed", "Outcome", "referrals", 260]],
  women: [["Workshops delivered", "Output", "workshops", 30], ["Groups with updated books", "Output", "groups", 25], ["Women reporting higher monthly income", "Outcome", "women", 160]],
  tribal: [["Units installed", "Output", "units", 60], ["Maintenance volunteers trained", "Output", "people", 20], ["Households using the service", "Outcome", "households", 310]],
};

const projects: Project[] = PROJECT_ROWS.map((r, i) => {
  const requested = Math.round(r.lakh * L);
  const live = r.status === "Active";
  const done = r.status === "Completed";
  const committed = done ? requested : live ? Math.round(requested * 0.8) : i % 4 === 0 && r.status === "Published" ? Math.round(requested * 0.25) : 0;
  const received = done ? requested : live ? Math.round(requested * 0.5) : 0;
  const utilised = done ? Math.round(requested * 0.97) : live ? Math.round(requested * 0.32) : 0;
  return {
    id: `prj-${pad(i + 1)}`,
    orgId: `org-${r.org}`,
    title: r.title,
    theme: r.theme,
    tags: [at(["Community-led", "Low-cost", "Scalable", "Youth", "Climate"], i), at(["Training", "Infrastructure", "Awareness"], i)],
    taluka: at(TALUKAS, r.taluka),
    village: r.village,
    targetGroup: at(TARGET_GROUPS, r.group),
    beneficiaries: r.ben,
    need: NEED[r.theme] ?? "",
    objectives: OBJECTIVES[r.theme] ?? [],
    activities: ACTIVITIES[r.theme] ?? [],
    risks: "Seasonal access, staff turnover and delayed approvals. Mitigation: buffer in timeline, trained local volunteers and monthly review meetings.",
    budget: { requested, committed, received, utilised },
    budgetLines: [
      { item: "Programme activities and materials", amount: Math.round(requested * 0.62) },
      { item: "Field staff and training", amount: Math.round(requested * 0.22) },
      { item: "Monitoring and reporting", amount: Math.round(requested * 0.08) },
      { item: "Administration", amount: requested - Math.round(requested * 0.62) - Math.round(requested * 0.22) - Math.round(requested * 0.08) },
    ],
    durationMonths: r.months,
    startDate: day(done ? -400 : live ? -150 + i * 3 : 40 + i),
    status: r.status,
    updatedAt: day(-30 + i),
    statusNote:
      r.status === "Returned"
        ? "Budget breakdown does not add up to the requested amount, and the photo shows identifiable children. Please correct and resubmit."
        : r.status === "Rejected"
          ? "Outside the reviewed organisation's listed operating area."
          : r.status === "Suspended"
            ? "Organisation's 80G certificate expired. Listing paused until the review is refreshed."
            : "",
  };
});

const milestones: Milestone[] = projects.flatMap((p, pi) => {
  if (!["Active", "Completed", "Published"].includes(p.status)) return [];
  const names = ["Baseline and community meetings", "Phase 1 delivery", "Phase 2 delivery", "Completion and outcome report"];
  return names.map((title, mi): Milestone => {
    let status: Milestone["status"] = "Planned";
    if (p.status === "Completed") status = "Accepted";
    if (p.status === "Active") status = (["Accepted", pi % 2 ? "Submitted" : "Correction Requested", "In Progress", "Planned"] as const)[mi] ?? "Planned";
    const doneish = status === "Accepted" || status === "Submitted" || status === "Correction Requested";
    return {
      id: `ms-${pi + 1}-${mi + 1}`,
      projectId: p.id,
      title,
      due: day((p.status === "Completed" ? -380 : p.status === "Active" ? -120 : 70) + mi * 75 + pi),
      status,
      narrative: doneish ? `${title} carried out as planned in ${p.village}. Attendance sheets and photographs without identifiable faces are attached.` : "",
      evidence: doneish ? ["attendance-summary.pdf", "site-photos.zip"] : [],
      spend: doneish ? Math.round(p.budget.requested * 0.16) : 0,
      reviewNote: status === "Correction Requested" ? "Please attach the signed committee resolution and re-check the spend figure." : "",
    };
  });
});

const indicators: Indicator[] = projects.flatMap((p, pi) =>
  (INDICATORS[p.theme] ?? []).map(([name, kind, unit, target], ii): Indicator => {
    const ratio = p.status === "Completed" ? 1.04 : p.status === "Active" ? 0.3 + ((pi + ii) % 4) * 0.1 : 0;
    return {
      id: `ind-${pi + 1}-${ii + 1}`,
      projectId: p.id,
      name,
      kind,
      baseline: 0,
      target,
      actual: Math.round(target * ratio),
      unit,
      source: at(["Attendance registers", "Field survey", "Committee records", "Partner facility records"], pi + ii),
      period: "Quarterly",
    };
  }),
);

const updates: ProjectUpdate[] = projects.flatMap((p, pi) => {
  if (p.status !== "Active" && p.status !== "Completed") return [];
  return [
    { id: `upd-${pi + 1}-1`, projectId: p.id, date: day(-70 + pi), title: "First milestone accepted", body: `Baseline work and community meetings in ${p.village} are complete. The funder has accepted the first milestone report.` },
    { id: `upd-${pi + 1}-2`, projectId: p.id, date: day(-18 + pi), title: p.status === "Completed" ? "Project completed" : "Delivery under way", body: p.status === "Completed" ? "All planned activities are complete. The approved outcome summary is published on this page." : "Phase 1 activities are in progress. The next report is due at the end of the quarter." },
  ];
});

const RFP_ROWS: [number, string, string, number[], number, number, "Open" | "Closed" | "Draft"][] = [
  [1, "Water security for farming villages 2027", "water", [0, 5, 6], 45, 28, "Open"],
  [1, "Farmer training on efficient irrigation", "agri", [5, 6], 20, 41, "Open"],
  [2, "STEM learning in government schools", "education", [0, 1], 18, 19, "Open"],
  [3, "Women-led micro-enterprise programme", "women", [3, 7], 15, 35, "Open"],
  [5, "Energy access for Satpuda settlements", "tribal", [4, 5, 6], 60, -12, "Closed"],
  [4, "Community nutrition pilot", "health", [2, 9], 8, 55, "Draft"],
];
const rfps: Rfp[] = RFP_ROWS.map(([co, title, theme, tis, lakh, due, status], i) => ({
  id: `rfp-${pad(i + 1)}`,
  companyId: `co-${co}`,
  title,
  theme,
  talukas: tis.map((t) => at(TALUKAS, t)),
  budget: lakh * L,
  deadline: day(due),
  objectives: `Invite proposals from implementing organisations for ${title.toLowerCase()} in the listed talukas, with measurable outputs and outcomes.`,
  eligibility: "Organisation profile reviewed for listing on ImpactConnect; at least three years of relevant work; CSR-1 / CRN where applicable.",
  criteria: ["Relevance to local need", "Implementation capacity", "Clarity of budget", "Measurable outcomes", "Sustainability after funding"],
  timeline: "Projects should start within 90 days of selection and complete within 18 months.",
  status,
  createdAt: day(-40 + i * 3),
}));

const FR_STATUS: RequestStatus[] = ["Submitted", "Under Review", "Shortlisted", "Due Diligence", "Selected", "Not Selected", "Draft", "Withdrawn", "Closed"];
const publishedIdx = projects.map((p, i) => (["Published", "Active", "Completed"].includes(p.status) ? i : -1)).filter((i) => i >= 0);
const fundingRequests: FundingRequest[] = Array.from({ length: 15 }, (_, i): FundingRequest => {
  const p = at(projects, at(publishedIdx, i * 3));
  const viaRfp = i % 3 === 0;
  const rfp = at(rfps, i);
  return {
    id: `FR-${pad(2601 + i, 4)}`,
    orgId: p.orgId,
    projectId: p.id,
    companyId: viaRfp ? rfp.companyId : `co-${(i % 5) + 1}`,
    rfpId: viaRfp ? rfp.id : "",
    kind: viaRfp ? "RFP Proposal" : "Request for Fund",
    amount: Math.round(p.budget.requested * (0.6 + (i % 4) * 0.1)),
    status: at(FR_STATUS, i),
    submittedAt: day(-34 + i * 2),
    note: "We request support for the activities described in the linked project, with quarterly reporting.",
    decisionNote: at(FR_STATUS, i) === "Not Selected" ? "Outside this year's theme allocation." : "",
  };
});

const INT_STATUS: Interest["status"][] = ["Enquiry Sent", "Shortlisted", "Accepted", "Meeting Requested", "Shortlisted", "Declined", "More Info Requested", "Enquiry Sent"];
const interests: Interest[] = Array.from({ length: 10 }, (_, i): Interest => {
  const p = at(projects, at(publishedIdx, i * 2));
  const status = at(INT_STATUS, i);
  return {
    id: `int-${i + 1}`,
    companyId: `co-${i < 5 ? 1 : (i % 4) + 2}`,
    projectId: p.id,
    status,
    note: i % 2 ? "Strong fit with our local-area priority." : "Compare budget with similar proposals.",
    createdAt: day(-25 + i * 2),
    messages:
      status === "Shortlisted"
        ? []
        : [
            { from: "company", text: "We are interested in this project. Could you share the detailed budget and the latest progress report?", at: day(-20 + i * 2) },
            ...(status === "Accepted" || status === "Meeting Requested"
              ? [{ from: "ngo" as const, text: "Thank you. The documents are in our vault. We would welcome a short call to walk through the plan.", at: day(-18 + i * 2) }]
              : []),
          ],
  };
});

const DONORS = ["Demo Donor", "Sample Supporter A", "Sample Supporter B", "Sample Supporter C", "Sample Supporter D"];
const pledges: Pledge[] = Array.from({ length: 20 }, (_, i): Pledge => {
  const p = at(projects, at(publishedIdx, i));
  const status = at(["Pledged", "Pledged", "Received", "Pledged", "Cancelled", "Received"] as const, i);
  return {
    id: `PL-${pad(5101 + i, 4)}`,
    donorId: `donor-${(i % 5) + 1}`,
    donorName: at(DONORS, i),
    projectId: p.id,
    amount: at([2000, 5000, 10000, 1500, 25000, 7500], i),
    kind: i % 4 === 3 ? "Interest" : "Pledge",
    status,
    createdAt: day(-45 + i * 2),
    receipt: status === "Received" ? `receipt-PL-${pad(5101 + i, 4)}.pdf` : "",
  };
});

const CASE: CaseStatus[] = ["Received", "Assigned", "Contacted", "Referred", "In Progress", "Resolved", "Closed", "Withdrawn"];
const beneficiaryRequests: BeneficiaryRequest[] = Array.from({ length: 15 }, (_, i): BeneficiaryRequest => {
  const status = at(CASE, i);
  const theme = at(THEMES, i);
  const steps = CASE.slice(0, Math.min(CASE.indexOf(status), 5) + 1);
  if (!steps.includes(status)) steps.push(status);
  return {
    id: `REF-${pad(70412 + i * 13, 5)}`,
    category: theme.id,
    taluka: at(TALUKAS, i * 2),
    firstName: at(["S.", "R.", "M.", "A.", "K.", "P."], i),
    contactMethod: at(["Phone call", "Through local NGO", "SMS", "Visit by field coordinator"], i),
    contact: i % 4 === 1 ? "" : `98XXXXXX${pad(10 + i, 2)}`,
    details: at(
      [
        "Looking for information about a water-related support programme for our lane.",
        "Would like to know about farmer training near our village.",
        "Asking about skills classes for a school-leaver.",
        "Need to know when the next health camp visits.",
        "Our savings group wants to join enterprise training.",
        "Requesting information about services for our hamlet.",
      ],
      i,
    ),
    status,
    orgId: status === "Received" ? "" : `org-${(i % 8) + 1}`,
    projectId: "",
    createdAt: day(-28 + i),
    consent: true,
    publicityConsent: false,
    consentVersion: "v1.0",
    assisted: i % 4 === 1,
    history: steps.map((s, si) => ({
      status: s,
      at: day(-28 + i + si * 2),
      note: at(["Request recorded.", "Assigned to a participating organisation.", "Contacted through the chosen channel.", "Referred to the relevant programme.", "Follow-up in progress.", "Marked resolved after confirmation."], CASE.indexOf(s)),
    })),
  };
});

const grievances: Grievance[] = [
  ["Feedback", "Helpful health camp", "The camp staff explained the next step clearly.", "REF-70412", "Resolved"],
  ["Concern", "Photo shows faces of children", "A project page photo appears to show identifiable children.", "prj-007", "In Review"],
  ["Grievance", "No call back received", "I submitted a request two weeks ago and nobody has contacted me.", "REF-70438", "Acknowledged"],
  ["Privacy", "Please remove my phone number", "I want my contact number removed from my request.", "REF-70451", "Received"],
  ["Concern", "Impact numbers look too high", "The page claims more households than live in the village.", "prj-016", "Escalated"],
  ["Feedback", "Marathi form was easy", "The Marathi request form was simple to fill.", "", "Resolved"],
].map(([kind, subject, body, related, status], i) => ({
  id: `GRV-${pad(301 + i, 4)}`,
  kind: kind as Grievance["kind"],
  subject: subject as string,
  body: body as string,
  related: related as string,
  status: status as Grievance["status"],
  createdAt: day(-20 + i * 3),
  resolution: status === "Resolved" ? "Acknowledged and shared with the organisation. No further action needed." : "",
}));

export const VISIT_CHECKLIST = [
  "Office or site exists at stated location",
  "Key staff met and identity confirmed",
  "Registration documents sighted in original",
  "Project activity observed or evidenced",
  "Community members confirm awareness of the work",
  "No safeguarding concern observed",
];

const fieldVisits: FieldVisit[] = Array.from({ length: 6 }, (_, i): FieldVisit => {
  const done = i >= 3;
  const o = at(orgs, i + 8 > 11 ? i : i + 8);
  return {
    id: `FV-${pad(41 + i, 3)}`,
    orgId: done ? `org-${i - 2}` : o.id,
    projectId: done ? at(projects, i).id : "",
    verifier: i === 2 ? "Field Verifier B" : "Demo Field Verifier",
    date: day(done ? -60 + i * 4 : 6 + i * 3),
    status: done ? "Completed" : "Assigned",
    checklist: Object.fromEntries(VISIT_CHECKLIST.map((c) => [c, done])),
    observations: done ? "Office and project site visited. Records were available and consistent with the profile." : "",
    recommendation: done ? "Suitable for listing" : "",
    evidence: done ? ["visit-photos.zip", "signed-checklist.pdf"] : [],
    location: done ? `${at(TALUKAS, i)} taluka` : `${o.taluka} taluka`,
  };
});

const users: User[] = [
  ["Asha Demo", "asha@example.org", ["ngo"], "Active"],
  ["Anita Demo", "anita@example.com", ["company"], "Active"],
  ["Demo Donor", "donor@example.net", ["donor"], "Active"],
  ["Demo Admin", "admin@impactconnect.example", ["admin"], "Active"],
  ["Demo Field Verifier", "verifier@impactconnect.example", ["verifier"], "Active"],
  ["Field Verifier B", "verifier.b@impactconnect.example", ["verifier"], "Invited"],
  ["Rohan Sample", "rohan@example.org", ["ngo"], "Active"],
  ["Meera Example", "meera@example.org", ["ngo"], "Active"],
  ["Rahul Sample", "rahul@example.com", ["company"], "Active"],
  ["Neha Example", "neha@example.com", ["company"], "Active"],
  ["Sample Supporter A", "supporter.a@example.net", ["donor"], "Active"],
  ["Sample Supporter B", "supporter.b@example.net", ["donor"], "Suspended"],
  ["Sunita Demo", "sunita@example.org", ["ngo", "donor"], "Active"],
  ["Reviewer Two", "reviewer2@impactconnect.example", ["admin"], "Active"],
].map(([name, email, roles, status], i) => ({
  id: `usr-${i + 1}`,
  name: name as string,
  email: email as string,
  roles: roles as Role[],
  status: status as User["status"],
  lang: i % 3 === 0 ? "mr" : "en",
}));

const NOTIF: [Role, string, string, string][] = [
  ["ngo", "Project returned for correction", "Farm pond desilting and bund repair needs changes before it can be published.", "projects"],
  ["ngo", "New company enquiry", "Khandesh Agro Industries Ltd sent an enquiry about one of your projects.", "enquiries"],
  ["ngo", "Milestone correction requested", "A funder asked for a correction on a submitted milestone.", "milestones"],
  ["ngo", "Document pending review", "Your safeguarding policy is waiting for review.", "verification"],
  ["ngo", "RFP closing soon", "STEM learning in government schools closes in 19 days.", "funding-requests"],
  ["ngo", "Funding request shortlisted", "Your request FR-2603 was shortlisted.", "funding-requests"],
  ["ngo", "New beneficiary referral", "A referral was assigned to your organisation.", "referrals"],
  ["ngo", "Project published", "Post-harvest storage for pulses is now public.", "projects"],
  ["company", "New proposal received", "A proposal was submitted to your RFP.", "proposals"],
  ["company", "Milestone submitted for review", "A partner submitted a milestone report.", "milestone-review"],
  ["company", "NGO accepted your enquiry", "An organisation accepted your enquiry and replied.", "shortlist"],
  ["company", "RFP deadline in 7 days", "Review incoming proposals before the deadline.", "rfps"],
  ["company", "Meeting requested", "An organisation requested a meeting.", "shortlist"],
  ["company", "Due-diligence checklist incomplete", "Two items are still open for a shortlisted partner.", "due-diligence"],
  ["company", "New matching project", "A new water project was published in Raver.", "discover"],
  ["donor", "Pledge recorded", "Your pledge reference PL-5101 was recorded.", "pledges"],
  ["donor", "Project update", "A project you support posted a new update.", "updates"],
  ["donor", "Receipt uploaded", "The recipient organisation uploaded a receipt.", "receipts"],
  ["donor", "Saved project now active", "A project you saved has started implementation.", "saved"],
  ["donor", "Next step for your pledge", "The organisation shared how to complete your contribution.", "pledges"],
  ["admin", "Organisation submitted for review", "Parola Shetkari Seva Kendra submitted its profile.", "org-review"],
  ["admin", "Project submitted", "Solid waste segregation for three villages is awaiting review.", "project-moderation"],
  ["admin", "Document expired", "An 80G certificate has expired.", "documents"],
  ["admin", "New grievance", "A privacy request needs acknowledgement.", "grievances"],
  ["admin", "Possible duplicate", "Two organisation records share an address.", "duplicates"],
  ["admin", "Beneficiary request received", "A new request is waiting to be assigned.", "beneficiary-requests"],
  ["admin", "Field visit completed", "A verifier signed off a visit.", "field-visits"],
  ["admin", "Content flagged", "An impact claim was flagged for review.", "content-moderation"],
  ["verifier", "New visit assigned", "You have a new field visit to complete.", "assigned"],
  ["verifier", "Visit date changed", "A visit was rescheduled by the administrator.", "assigned"],
  ["verifier", "Sign-off acknowledged", "The administrator reviewed your completed visit.", "completed"],
  ["beneficiary", "Request received", "Your request was recorded. Keep your reference number safe.", "requests"],
  ["beneficiary", "Status updated", "An organisation has been assigned to your request.", "requests"],
];
const notifications: Notification[] = Array.from({ length: 44 }, (_, i): Notification => {
  const [to, title, body, section] = at(NOTIF, i);
  return { id: `ntf-${i + 1}`, to, title, body, at: day(-Math.floor(i / 3), 9 + (i % 8)), read: i > 20 || i % 4 === 0, section };
});

const AUDIT: [string, string, string, string][] = [
  ["Demo Admin", "Approved project", "Post-harvest storage for pulses", "Under Review → Published"],
  ["Demo Admin", "Returned project", "Farm pond desilting and bund repair", "Under Review → Returned (Missing required information)"],
  ["Asha Demo", "Signed in", "User session", "Role: NGO / IA"],
  ["Demo Admin", "Verified document", "Tapi Jal Sevā Sanstha · PAN", "Pending → Verified"],
  ["Anita Demo", "Shortlisted project", "Rainwater harvesting for 12 village schools", "Added to shortlist"],
  ["Demo Admin", "Changed role", "Sunita Demo", "Added role: Individual donor"],
  ["Asha Demo", "Edited budget", "Groundwater recharge through check dams", "Utilised ₹12,60,000 → ₹13,44,000"],
  ["Demo Admin", "Suspended project", "Drinking water points for hill settlements", "Published → Suspended (Document expired)"],
  ["Anita Demo", "Recorded decision", "FR-2603", "Under Review → Shortlisted"],
  ["Demo Field Verifier", "Completed field visit", "FV-044", "Recommendation: Suitable for listing"],
  ["Demo Admin", "Exported report", "Projects summary CSV", "24 rows"],
  ["Demo Admin", "Marked document expired", "Purna Gram Vikas Pratishthan · 80G certificate", "Verified → Expired"],
];
const audit: AuditEntry[] = Array.from({ length: 60 }, (_, i): AuditEntry => {
  const [actor, action, entity, summary] = at(AUDIT, i);
  return { id: `aud-${pad(60 - i)}`, actor, action, entity, at: day(-Math.floor(i / 2), 9 + (i % 9)), summary };
});

const flags: ContentFlag[] = [
  { id: "flag-1", projectId: "prj-016", reason: "Unsupported impact claim", excerpt: "“Will double the income of every farmer in the taluka.”", status: "Open", at: day(-6) },
  { id: "flag-2", projectId: "prj-007", reason: "Privacy concern in content", excerpt: "Gallery image appears to show identifiable children.", status: "Open", at: day(-4) },
  { id: "flag-3", projectId: "prj-012", reason: "Inappropriate fundraising language", excerpt: "“Guaranteed CSR funding partner.”", status: "Edited", at: day(-15) },
];

export function buildSeed(): Db {
  return {
    version: 1,
    session: {
      role: "public",
      lang: "en",
      orgId: "org-1",
      companyId: "co-1",
      donorId: "donor-1",
      donorName: "Demo Donor",
      verifier: "Demo Field Verifier",
      beneficiaryRefs: ["REF-70412", "REF-70425"],
      prefs: { inApp: true, email: true, deadlines: true },
    },
    talukas: [...TALUKAS],
    themes: THEMES.map((t) => ({ ...t })),
    reasonCodes: [...REASON_CODES],
    orgs,
    docs,
    companies,
    projects,
    milestones,
    indicators,
    updates,
    rfps,
    fundingRequests,
    interests,
    pledges,
    saved: ["prj-001", "prj-009"],
    beneficiaryRequests,
    grievances,
    fieldVisits,
    notifications,
    audit,
    users,
    flags,
    contactMessages: [],
    dueDiligence: {},
    dismissedDuplicates: [],
  };
}
