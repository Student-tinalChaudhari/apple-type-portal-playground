export const STEPS = [
  { id: "identify", title: "Identify a need", body: "A community need is described by an organisation that works locally, using a simple structured template." },
  { id: "review", title: "Register and review", body: "The organisation submits its profile and documents. A reviewer checks each document and records the result." },
  { id: "publish", title: "Publish a project", body: "A project with budget, location, target group and measurable outcomes is checked for completeness and privacy, then published." },
  { id: "discover", title: "Discover and match", body: "Companies and donors search by taluka, theme, budget and duration, compare proposals and shortlist." },
  { id: "partner", title: "Record interest and partnership", body: "Enquiries, RFPs, proposals and decisions are recorded so both sides see the same status." },
  { id: "monitor", title: "Monitor milestones", body: "The organisation posts milestones, spend summaries and evidence. Funders can accept or ask for corrections." },
  { id: "impact", title: "Share progress and impact", body: "An approved, plain-language summary of progress and outcomes is published on the project page." },
] as const;

export const FAQS = [
  { q: "What is ImpactConnect?", a: "A Jalgaon-focused portal that helps local social needs become structured, discoverable projects, and helps donors and corporate CSR teams find credible opportunities and follow their progress." },
  { q: "Does listing a project guarantee funding?", a: "No. Listing makes a project visible to companies and donors. Funding depends on each funder's own decision and due diligence." },
  { q: "Does ImpactConnect collect or hold money?", a: "No. In this release the portal only records a donation interest or pledge. Any actual contribution is made through the recipient organisation's authorised channel, and the portal never asks for card, UPI or bank details." },
  { q: "What does “Documents reviewed” mean?", a: "It means the platform's reviewer has checked the organisation's submitted documents against a checklist. It is not a government certification, legal approval or a substitute for a company's own due diligence." },
  { q: "What does “Field visit completed” mean?", a: "A field verifier visited the organisation or project site and recorded observations. A visit is one input to due diligence, not a guarantee of performance." },
  { q: "Who issues donation receipts or tax certificates?", a: "The recipient organisation, where it is legally entitled to do so. ImpactConnect is not the charitable recipient and does not issue receipts." },
  { q: "I need help. Do I need an account?", a: "No. Use Find Support to browse services by need and location, and send a short request. You receive a reference number to track it. Your details stay private." },
  { q: "What information do you ask from a person requesting support?", a: "Only what is needed to respond: a first name or preferred contact method, broad location, the kind of help and your consent. We never ask for Aadhaar, bank details, caste certificates or medical records." },
  { q: "How can a company use the portal?", a: "Register with your CIN, set CSR themes and preferred talukas, search and compare projects, shortlist, send enquiries, publish an RFP and review proposals and milestones." },
  { q: "How can an NGO or implementing agency join?", a: "Register, complete the organisation profile, upload the applicable documents and submit for review. Once reviewed for listing you can create projects and funding requests." },
  { q: "Which languages are supported?", a: "English and Marathi for the main journeys. You can switch at any time from the top of the page." },
  { q: "How do I report a problem or a privacy concern?", a: "Use Report a concern in the footer. Concerns go to a restricted reviewer and you receive a reference number." },
] as const;

export const GLOSSARY = [
  ["CSR", "Corporate Social Responsibility under Section 135 of the Companies Act, 2013 and applicable rules."],
  ["Implementing Agency (IA)", "An entity through which a company undertakes CSR activities, subject to applicable Rule 4 criteria."],
  ["CSR-1 / CRN", "Form CSR-1 registration filing and the CSR Registration Number generated for covered implementing entities."],
  ["CIN", "Corporate Identification Number used to identify a company registered under the Companies Act."],
  ["RFP", "Request for Proposal: a corporate request inviting proposals for an identified CSR opportunity."],
  ["RFF", "Request for Fund: an implementing agency request seeking funding for a project."],
  ["Beneficiary", "A person or community intended to receive the service or benefit of a social-impact project."],
  ["Output", "A direct deliverable of an activity, such as training sessions delivered or water points repaired."],
  ["Outcome", "A measured change expected from the project, such as improved access, skills or service uptake."],
  ["Due diligence", "A company's review of an implementing agency, project, finances, capacity, controls and risks before selection."],
  ["MVP", "Minimum Viable Product: the smallest usable release that tests the core workflows safely."],
] as const;

export const FUND_DEFS = [
  ["Requested", "requested", "The amount the organisation is asking for to deliver this project."],
  ["Committed", "committed", "The amount a funder has formally agreed to provide. Not yet money received."],
  ["Received", "received", "The amount the organisation confirms it has received, with evidence."],
  ["Utilised", "utilised", "The amount spent on the project so far, as reported in milestone updates."],
  ["Remaining", "remaining", "Received minus utilised. Never shown below zero."],
] as const;
