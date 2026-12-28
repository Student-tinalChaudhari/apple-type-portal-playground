import { getDb, mutate, nowIso, uid } from "./store";
import type { BeneficiaryRequest, Grievance, Pledge } from "./types";

/* Named after the Phase 2 API groups so each can be swapped for a real request later. */

export function toggleSave(projectId: string) {
  const saved = getDb().saved.includes(projectId);
  mutate((db) => {
    db.saved = saved ? db.saved.filter((x) => x !== projectId) : [...db.saved, projectId];
  });
  return !saved;
}

export function shortlistProject(projectId: string) {
  const db = getDb();
  const companyId = db.session.companyId;
  if (db.interests.some((i) => i.companyId === companyId && i.projectId === projectId)) return false;
  const title = db.projects.find((p) => p.id === projectId)?.title ?? projectId;
  mutate(
    (d) => {
      d.interests.unshift({ id: uid("int"), companyId, projectId, status: "Shortlisted", note: "", createdAt: nowIso(), messages: [] });
    },
    { action: "Shortlisted project", entity: title, summary: "Added to shortlist" },
  );
  return true;
}

export function sendEnquiry(projectId: string, text: string) {
  const db = getDb();
  const companyId = db.session.companyId;
  const title = db.projects.find((p) => p.id === projectId)?.title ?? projectId;
  const company = db.companies.find((c) => c.id === companyId)?.name ?? "A company";
  mutate(
    (d) => {
      let it = d.interests.find((i) => i.companyId === companyId && i.projectId === projectId);
      if (!it) {
        it = { id: uid("int"), companyId, projectId, status: "Shortlisted", note: "", createdAt: nowIso(), messages: [] };
        d.interests.unshift(it);
      }
      it.status = "Enquiry Sent";
      it.messages.push({ from: "company", text, at: nowIso() });
    },
    { action: "Sent enquiry", entity: title, summary: "Shortlisted → Enquiry Sent" },
    { to: "ngo", title: "New company enquiry", body: `${company} sent an enquiry about ${title}.`, section: "enquiries" },
  );
}

export function createPledge(projectId: string, amount: number, kind: Pledge["kind"]) {
  const db = getDb();
  const id = `PL-${Math.floor(6000 + Math.random() * 3999)}`;
  const title = db.projects.find((p) => p.id === projectId)?.title ?? projectId;
  mutate(
    (d) => {
      d.pledges.unshift({
        id,
        donorId: d.session.donorId,
        donorName: d.session.donorName,
        projectId,
        amount,
        kind,
        status: "Pledged",
        createdAt: nowIso(),
        receipt: "",
      });
    },
    { action: kind === "Pledge" ? "Recorded pledge" : "Recorded donation interest", entity: title, summary: `${id} · status Pledged (not received)` },
    { to: "donor", title: "Pledge recorded", body: `Your reference ${id} for ${title} was recorded.`, section: "pledges" },
  );
  return id;
}

export function createBeneficiaryRequest(input: Pick<BeneficiaryRequest, "category" | "taluka" | "firstName" | "contactMethod" | "contact" | "details" | "publicityConsent" | "assisted" | "projectId">) {
  const id = `REF-${Math.floor(80000 + Math.random() * 19999)}`;
  const at = nowIso();
  mutate(
    (d) => {
      d.beneficiaryRequests.unshift({
        ...input,
        id,
        status: "Received",
        orgId: "",
        createdAt: at,
        consent: true,
        consentVersion: "v1.0",
        history: [{ status: "Received", at, note: "Request recorded." }],
      });
      d.session.beneficiaryRefs.unshift(id);
    },
    undefined,
    { to: "admin", title: "Beneficiary request received", body: `A new ${input.assisted ? "assisted " : ""}request is waiting to be assigned.`, section: "beneficiary-requests" },
  );
  return id;
}

export function submitGrievance(input: Pick<Grievance, "kind" | "subject" | "body" | "related">) {
  const id = `GRV-${Math.floor(1000 + Math.random() * 8999)}`;
  mutate(
    (d) => {
      d.grievances.unshift({ ...input, id, status: "Received", createdAt: nowIso(), resolution: "" });
    },
    undefined,
    { to: "admin", title: "New grievance", body: `A ${input.kind.toLowerCase()} needs acknowledgement.`, section: "grievances" },
  );
  return id;
}
