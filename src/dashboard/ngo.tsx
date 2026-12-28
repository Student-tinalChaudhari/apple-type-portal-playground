import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Download, Plus, Printer } from "lucide-react";
import { toast } from "sonner";
import type { CaseStatus, Interest, Milestone } from "@/data/types";
import { mutate, nowIso, uid, useDb } from "@/data/store";
import { fundSummary, isPublicProject, validateBudget } from "@/lib/rules";
import { downloadCsv, downloadDemoFile, fmtDate, fmtDateTime, inr } from "@/lib/format";
import { useT } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Empty, Field, LIMITS, Notice, Pick, ReviewLabels, Row, StatusBadge, useLookups } from "@/components/site/kit";
import { MultiChips } from "@/components/site/multi";
import { Upload } from "@/components/site/upload";
import { Head, Panel, StatLink, TableWrap, Tabs_, type SectionProps } from "./common";
import { ProjectForm } from "./project-form";

function useMine() {
  const l = useLookups();
  const org = l.db.orgs.find((o) => o.id === l.db.session.orgId);
  const projects = l.db.projects.filter((p) => p.orgId === l.db.session.orgId);
  const ids = new Set(projects.map((p) => p.id));
  return { ...l, org, projects, ids };
}

export function NgoOverview({ role }: SectionProps) {
  const { db, org, projects, ids } = useMine();
  const t = useT();
  const docs = db.docs.filter((d) => d.orgId === org?.id);
  const missing = docs.filter((d) => d.status === "Pending" || d.status === "Rejected" || d.status === "Expired").length;
  const enquiries = db.interests.filter((i) => ids.has(i.projectId) && (i.status === "Enquiry Sent" || i.status === "More Info Requested")).length;
  const due = db.milestones.filter((m) => ids.has(m.projectId) && (m.status === "In Progress" || m.status === "Correction Requested")).length;
  return (
    <>
      <Head title="Overview" lead={org?.name ?? ""} />
      {org?.statusNote ? (
        <Notice tone="warning" className="mb-5" title={t(org.status)}>
          {org.statusNote}{" "}
          <Link to="/dashboard/$role/$section" params={{ role, section: "verification" }} className="font-medium text-primary hover:underline">
            {t("Open Verification Checklist")}
          </Link>
        </Notice>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatLink role={role} section="profile" label="Profile status" value={<StatusBadge status={org?.status ?? "Draft"} className="t-subhead" />} hint="Open organisation profile" />
        <StatLink role={role} section="verification" label="Documents needing attention" value={missing} hint="Pending, rejected or expired" />
        <StatLink role={role} section="enquiries" label="Open company enquiries" value={enquiries} hint="Waiting for your reply" />
        <StatLink role={role} section="milestones" label="Milestones to report" value={due} hint="In progress or correction requested" />
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Panel title="Projects by status" action={<Button asChild size="sm" variant="ghost"><Link to="/dashboard/$role/$section" params={{ role, section: "projects" }}>{t("See all")}</Link></Button>}>
          {projects.length ? (
            <ul className="grid gap-2">
              {Object.entries(projects.reduce<Record<string, number>>((a, p) => ({ ...a, [p.status]: (a[p.status] ?? 0) + 1 }), {})).map(([s, n]) => (
                <li key={s} className="flex items-center justify-between">
                  <StatusBadge status={s} />
                  <span className="t-subhead font-semibold tabular-nums">{n}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="t-subhead text-muted-foreground">{t("No projects yet. Create your first project once your profile is reviewed.")}</p>
          )}
        </Panel>
        <Panel title="Funding requests" action={<Button asChild size="sm" variant="ghost"><Link to="/dashboard/$role/$section" params={{ role, section: "funding-requests" }}>{t("See all")}</Link></Button>}>
          <ul className="grid gap-2">
            {db.fundingRequests.filter((r) => r.orgId === org?.id).slice(0, 5).map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 t-subhead">
                <span className="min-w-0 truncate">{r.id} · {db.companies.find((c) => c.id === r.companyId)?.name}</span>
                <StatusBadge status={r.status} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <Notice className="mt-5" title={t(LIMITS.funding)}>{t(LIMITS.funds)}</Notice>
    </>
  );
}

export function NgoProfile() {
  const { db, org } = useMine();
  const t = useT();
  const [f, setF] = useState(() => ({ contactName: org?.contactName ?? "", email: org?.email ?? "", address: org?.address ?? "", about: org?.about ?? "", themes: org?.themes ?? [], talukas: org?.talukas ?? [], years: String(org?.experienceYears ?? 0) }));
  const [tried, setTried] = useState(false);
  if (!org) return <Empty title={t("No organisation profile")} />;
  const errs = {
    contactName: f.contactName.trim() ? undefined : "Enter the contact person.",
    email: /^\S+@\S+\.\S+$/.test(f.email.trim()) ? undefined : "Enter a valid email address.",
    address: f.address.trim() ? undefined : "Enter the office address.",
    themes: f.themes.length ? undefined : "Choose at least one theme.",
    talukas: f.talukas.length ? undefined : "Choose at least one taluka where you work.",
  };
  const e = (k: keyof typeof errs) => (tried && errs[k] ? t(errs[k]) : undefined);
  return (
    <>
      <Head title="Organisation Profile" lead="This profile is reused for every project, proposal and funding request." >
        <Button asChild variant="outline">
          <Link to="/organisations/$orgId" params={{ orgId: org.id }}>{t("View public profile")}</Link>
        </Button>
      </Head>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Panel title="Details you can edit">
          <form
            noValidate
            className="grid gap-5"
            onSubmit={(ev) => {
              ev.preventDefault();
              setTried(true);
              if (Object.values(errs).some(Boolean)) return;
              mutate(
                (d) => {
                  const o = d.orgs.find((x) => x.id === org.id);
                  if (!o) return;
                  Object.assign(o, { contactName: f.contactName.trim(), email: f.email.trim(), address: f.address.trim(), about: f.about.trim(), themes: f.themes, talukas: f.talukas, experienceYears: Math.min(99, Number(f.years) || 0) });
                },
                { action: "Edited organisation profile", entity: org.name, summary: "Contact, work areas or description updated" },
              );
              toast.success(t("Profile saved"));
            }}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t("Contact person")} htmlFor="np-c" required error={e("contactName")}>
                <Input id="np-c" value={f.contactName} maxLength={100} onChange={(x) => setF({ ...f, contactName: x.target.value })} />
              </Field>
              <Field label={t("Email")} htmlFor="np-e" required error={e("email")}>
                <Input id="np-e" type="email" value={f.email} maxLength={200} onChange={(x) => setF({ ...f, email: x.target.value })} />
              </Field>
            </div>
            <Field label={t("Office address")} htmlFor="np-a" required error={e("address")}>
              <Textarea id="np-a" value={f.address} maxLength={300} onChange={(x) => setF({ ...f, address: x.target.value })} />
            </Field>
            <Field label={t("About your work")} htmlFor="np-ab">
              <Textarea id="np-ab" rows={4} value={f.about} maxLength={600} onChange={(x) => setF({ ...f, about: x.target.value })} />
            </Field>
            <Field label={t("Years of experience")} htmlFor="np-y">
              <Input id="np-y" inputMode="numeric" className="max-w-32" value={f.years} maxLength={2} onChange={(x) => setF({ ...f, years: x.target.value.replace(/\D/g, "") })} />
            </Field>
            <Field label={t("Themes")} required error={e("themes")}>
              <MultiChips value={f.themes} onChange={(v) => setF({ ...f, themes: v })} options={db.themes.map((x) => ({ value: x.id, label: x.short }))} label={t("Themes")} />
            </Field>
            <Field label={t("Talukas where you work")} required error={e("talukas")}>
              <MultiChips value={f.talukas} onChange={(v) => setF({ ...f, talukas: v })} options={db.talukas.map((x) => ({ value: x, label: x }))} label={t("Talukas where you work")} />
            </Field>
            <div>
              <Button type="submit">{t("Save changes")}</Button>
            </div>
          </form>
        </Panel>
        <div className="grid content-start gap-5">
          <Panel title="Review status">
            <StatusBadge status={org.status} />
            <div className="mt-2"><ReviewLabels docsReviewed={org.docsReviewed} fieldVisit={org.fieldVisit} /></div>
            <dl className="mt-3">
              <Row label={t("Reviewed on")}>{fmtDate(org.reviewDate)}</Row>
              <Row label={t("Refresh due")}>{fmtDate(org.refreshDate)}</Row>
            </dl>
          </Panel>
          <Panel title="Identity details">
            <dl>
              <Row label={t("Legal name")}>{org.name}</Row>
              <Row label={t("Entity type")}>{t(org.entityType)}</Row>
              <Row label={t("Registration number")}>{org.regNo}</Row>
              <Row label="PAN">{org.pan || "—"}</Row>
              <Row label="CSR-1 / CRN">{org.crn || t("Not applicable")}</Row>
            </dl>
            <p className="mt-3 t-footnote text-muted-foreground">{t("Identity details are reviewed. To change them, contact the administrator.")}</p>
          </Panel>
        </div>
      </div>
    </>
  );
}

export function NgoVerification() {
  const { db, org } = useMine();
  const t = useT();
  if (!org) return <Empty title={t("No organisation profile")} />;
  const docs = db.docs.filter((d) => d.orgId === org.id);
  const canResubmit = org.status === "More Info Required" || org.status === "Review Update Required" || org.status === "Draft";
  return (
    <>
      <Head title="Verification Checklist" lead="See what is missing, what was approved and what needs correction.">
        {canResubmit ? (
          <Button
            onClick={() => {
              mutate(
                (d) => {
                  const o = d.orgs.find((x) => x.id === org.id);
                  if (o) { o.status = "Submitted"; o.statusNote = ""; }
                },
                { action: "Resubmitted organisation profile", entity: org.name, summary: `${org.status} → Submitted` },
                { to: "admin", title: "Organisation submitted for review", body: `${org.name} resubmitted its profile.`, section: "org-review" },
              );
              toast.success(t("Submitted for review"));
            }}
          >
            {t("Submit for review")}
          </Button>
        ) : null}
      </Head>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <StatusBadge status={org.status} />
        <ReviewLabels docsReviewed={org.docsReviewed} fieldVisit={org.fieldVisit} />
      </div>
      {org.statusNote ? <Notice tone="warning" className="mb-5" title={t("Reviewer note")}>{org.statusNote}</Notice> : null}
      <ul className="grid gap-3">
        {docs.map((d) => (
          <li key={d.id} className="grid gap-3 rounded-3xl border border-border bg-card p-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="t-headline">{t(d.type)}</h2>
                <StatusBadge status={d.status} />
              </div>
              <p className="mt-1 t-footnote text-muted-foreground">
                {d.fileName ? `${d.fileName} · ` : ""}{t("Updated")} {fmtDate(d.date)}
              </p>
              {d.note ? <p className="mt-1 t-subhead">{t("Reviewer note")}: {d.note}</p> : null}
            </div>
            {d.status !== "Not applicable" ? (
              <Upload
                label={t(d.type)}
                value=""
                onChange={(name) => {
                  if (!name) return;
                  mutate(
                    (x) => {
                      const doc = x.docs.find((y) => y.id === d.id);
                      if (!doc) return;
                      doc.fileName = name;
                      doc.status = "Pending";
                      doc.note = "";
                      doc.date = nowIso();
                      doc.history.push({ status: "Pending", date: doc.date, note: "Uploaded by organisation." });
                    },
                    { action: "Uploaded document", entity: `${org.name} · ${d.type}`, summary: `${d.status} → Pending` },
                    { to: "admin", title: "Document pending review", body: `${org.name} uploaded ${d.type}.`, section: "documents" },
                  );
                  toast.success(t("Uploaded. Waiting for review."));
                }}
              />
            ) : null}
          </li>
        ))}
      </ul>
      <Notice tone="trust" className="mt-5">{t("Only reviewers see your files. Tax and bank documents are never shown publicly.")}</Notice>
    </>
  );
}

const P_TABS = [
  { id: "all", label: "All", match: () => true },
  { id: "draft", label: "Drafts and returned", match: (s: string) => s === "Draft" || s === "Returned" },
  { id: "review", label: "In review", match: (s: string) => s === "Submitted" || s === "Under Review" },
  { id: "public", label: "Public", match: (s: string) => s === "Published" || s === "Active" || s === "Completed" },
  { id: "closed", label: "Closed", match: (s: string) => s === "Archived" || s === "Rejected" || s === "Suspended" },
] as const;

export function NgoProjects({ search, go }: SectionProps) {
  const { projects, themeShort } = useMine();
  const t = useT();
  if (search.view === "edit") return <ProjectForm key={search.id ?? "new"} projectId={search.id ?? "new"} onDone={() => go({})} />;
  const tab = P_TABS.find((x) => x.id === search.tab) ?? P_TABS[0];
  const list = projects.filter((p) => tab.match(p.status));
  const setStatus = (id: string, title: string, from: string, to: "Submitted" | "Archived") =>
    mutate(
      (d) => {
        const p = d.projects.find((x) => x.id === id);
        if (p) { p.status = to; p.updatedAt = nowIso(); }
      },
      { action: to === "Archived" ? "Archived project" : "Submitted project", entity: title, summary: `${from} → ${to}` },
      to === "Submitted" ? { to: "admin", title: "Project submitted", body: `${title} is awaiting review.`, section: "project-moderation" } : undefined,
    );
  return (
    <>
      <Head title="My Projects" lead="Drafts are private. A project appears in public discovery only after it is reviewed and published.">
        <Button onClick={() => go({ view: "edit", id: "new" })}>
          <Plus /> {t("New project")}
        </Button>
      </Head>
      <Tabs_ value={tab.id} onChange={(v) => go({ tab: v })} tabs={P_TABS.map((x) => ({ id: x.id, label: x.label, count: projects.filter((p) => x.match(p.status)).length }))} />
      {list.length === 0 ? (
        <Empty title={t("No projects here")} action={<Button onClick={() => go({ view: "edit", id: "new" })}>{t("New project")}</Button>} />
      ) : (
        <TableWrap>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("Project")}</TableHead>
                <TableHead>{t("Status")}</TableHead>
                <TableHead>{t("Requested")}</TableHead>
                <TableHead>{t("Updated")}</TableHead>
                <TableHead className="text-right">{t("Actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="min-w-56">
                    <Link to="/projects/$projectId" params={{ projectId: p.id }} className="font-medium hover:text-primary">{p.title}</Link>
                    <p className="t-footnote text-muted-foreground">{themeShort(p.theme)} · {p.taluka}</p>
                    {p.statusNote ? <p className="mt-1 t-footnote text-warning">{p.statusNote}</p> : null}
                  </TableCell>
                  <TableCell><StatusBadge status={p.status} /></TableCell>
                  <TableCell className="tabular-nums">{inr(p.budget.requested)}</TableCell>
                  <TableCell className="whitespace-nowrap">{fmtDate(p.updatedAt)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1.5">
                      {p.status === "Draft" || p.status === "Returned" ? (
                        <Button size="sm" variant="outline" onClick={() => go({ view: "edit", id: p.id })}>{p.status === "Returned" ? t("Correct and resubmit") : t("Edit")}</Button>
                      ) : null}
                      {p.status === "Completed" ? (
                        <Button size="sm" variant="outline" onClick={() => { setStatus(p.id, p.title, p.status, "Archived"); toast.success(t("Project archived")); }}>{t("Archive")}</Button>
                      ) : null}
                      <Button asChild size="sm" variant="ghost">
                        <Link to="/projects/$projectId" params={{ projectId: p.id }}>{t("View")}</Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableWrap>
      )}
    </>
  );
}

export function NgoFunding() {
  const { db, org, projects, company, project } = useMine();
  const t = useT();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ projectId: "", companyId: "", amount: "", note: "" });
  const [tried, setTried] = useState(false);
  const list = db.fundingRequests.filter((r) => r.orgId === org?.id);
  const pub = projects.filter(isPublicProject);
  const n = Number(f.amount);
  const errs = {
    projectId: f.projectId ? undefined : "Choose one of your published projects.",
    companyId: f.companyId ? undefined : "Choose who the request goes to.",
    amount: n >= 1000 ? undefined : "Enter an amount of at least ₹1,000.",
    note: f.note.trim().length >= 20 ? undefined : "Describe your request in at least 20 characters.",
  };
  const e = (k: keyof typeof errs) => (tried && errs[k] ? t(errs[k]) : undefined);
  return (
    <>
      <Head title="Funding Requests" lead="Requests for Fund you send to a company, and proposals you submit to an RFP.">
        <Button asChild variant="outline"><Link to="/rfps">{t("Browse open RFPs")}</Link></Button>
        <Button onClick={() => setOpen(true)}><Plus /> {t("New funding request")}</Button>
      </Head>
      {list.length === 0 ? (
        <Empty title={t("No funding requests yet")}>{t("Create a request for one of your published projects.")}</Empty>
      ) : (
        <TableWrap>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("Reference")}</TableHead>
                <TableHead>{t("Project")}</TableHead>
                <TableHead>{t("Sent to")}</TableHead>
                <TableHead>{t("Amount")}</TableHead>
                <TableHead>{t("Status")}</TableHead>
                <TableHead className="text-right">{t("Actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="whitespace-nowrap font-medium tabular-nums">
                    {r.id}
                    <p className="t-footnote font-normal text-muted-foreground">{t(r.kind)} · {fmtDate(r.submittedAt)}</p>
                  </TableCell>
                  <TableCell className="min-w-48">{project(r.projectId)?.title}</TableCell>
                  <TableCell className="min-w-40">{r.companyId ? company(r.companyId)?.name : t("Platform listing")}</TableCell>
                  <TableCell className="tabular-nums">{inr(r.amount)}</TableCell>
                  <TableCell>
                    <StatusBadge status={r.status} />
                    {r.decisionNote ? <p className="mt-1 t-footnote text-muted-foreground">{r.decisionNote}</p> : null}
                  </TableCell>
                  <TableCell className="text-right">
                    {["Draft", "Submitted", "Under Review", "Shortlisted"].includes(r.status) ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          mutate((d) => { const x = d.fundingRequests.find((y) => y.id === r.id); if (x) x.status = "Withdrawn"; }, { action: "Withdrew funding request", entity: r.id, summary: `${r.status} → Withdrawn` });
                          toast.success(t("Request withdrawn"));
                        }}
                      >
                        {t("Withdraw")}
                      </Button>
                    ) : null}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableWrap>
      )}
      <Notice className="mt-5" title={t("“Selected” is a decision recorded by the company")}>{t("Funding must be evidenced separately.")} {t(LIMITS.funding)}</Notice>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          {org?.status !== "Reviewed for Listing" || pub.length === 0 ? (
            <DialogHeader>
              <DialogTitle>{t("Not ready yet")}</DialogTitle>
              <DialogDescription>{t("You need a profile that is reviewed for listing and at least one published project before sending a funding request.")}</DialogDescription>
            </DialogHeader>
          ) : (
            <form
              noValidate
              className="grid gap-4"
              onSubmit={(ev) => {
                ev.preventDefault();
                setTried(true);
                if (Object.values(errs).some(Boolean)) return;
                const id = `FR-${Math.floor(3000 + Math.random() * 6999)}`;
                const toCo = f.companyId === "platform" ? "" : f.companyId;
                mutate(
                  (d) => { d.fundingRequests.unshift({ id, orgId: d.session.orgId, projectId: f.projectId, companyId: toCo, rfpId: "", kind: "Request for Fund", amount: Math.round(n), status: "Submitted", submittedAt: nowIso(), note: f.note.trim(), decisionNote: "" }); },
                  { action: "Submitted funding request", entity: id, summary: `Status Submitted · ${inr(n)}` },
                  toCo ? { to: "company", title: "New proposal received", body: `${org.name} sent a Request for Fund.`, section: "proposals" } : undefined,
                );
                setOpen(false);
                setF({ projectId: "", companyId: "", amount: "", note: "" });
                setTried(false);
                toast.success(`${t("Request submitted. Reference")} ${id}`);
              }}
            >
              <DialogHeader>
                <DialogTitle>{t("New funding request")}</DialogTitle>
                <DialogDescription>{t("A Request for Fund (RFF) for one of your published projects.")}</DialogDescription>
              </DialogHeader>
              <Field label={t("Project")} required error={e("projectId")}>
                <Pick value={f.projectId} onChange={(v) => setF({ ...f, projectId: v })} options={pub.map((p) => ({ value: p.id, label: p.title }))} placeholder="Choose a project" label={t("Project")} />
              </Field>
              <Field label={t("Send to")} required error={e("companyId")}>
                <Pick value={f.companyId} onChange={(v) => setF({ ...f, companyId: v })} options={[{ value: "platform", label: "Platform listing (visible to all companies)" }, ...db.companies.filter((c) => c.status === "Reviewed for Listing").map((c) => ({ value: c.id, label: c.name }))]} placeholder="Choose a recipient" label={t("Send to")} />
              </Field>
              <Field label={t("Amount requested (INR)")} htmlFor="fr-a" required error={e("amount")}>
                <Input id="fr-a" inputMode="numeric" value={f.amount} onChange={(x) => setF({ ...f, amount: x.target.value.replace(/\D/g, "") })} />
              </Field>
              <Field label={t("Request summary")} htmlFor="fr-n" required error={e("note")}>
                <Textarea id="fr-n" value={f.note} maxLength={1500} onChange={(x) => setF({ ...f, note: x.target.value })} />
              </Field>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>{t("Cancel")}</Button>
                <Button type="submit">{t("Submit request")}</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export function Thread({ interest, me }: { interest: Interest; me: "company" | "ngo" }) {
  const t = useT();
  const [text, setText] = useState("");
  return (
    <div>
      {interest.messages.length ? (
        <ul className="grid gap-2">
          {interest.messages.map((m, i) => (
            <li key={i} className={m.from === me ? "ml-8 rounded-2xl bg-primary px-4 py-2.5 text-primary-foreground" : "mr-8 rounded-2xl bg-secondary px-4 py-2.5"}>
              <p className="t-subhead">{m.text}</p>
              <p className="mt-0.5 t-caption opacity-75">{m.from === me ? t("You") : m.from === "company" ? t("Company") : t("Organisation")} · {fmtDateTime(m.at)}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="t-subhead text-muted-foreground">{t("No messages yet.")}</p>
      )}
      <form
        className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim().length < 2) return;
          mutate(
            (d) => { d.interests.find((x) => x.id === interest.id)?.messages.push({ from: me, text: text.trim(), at: nowIso() }); },
            undefined,
            { to: me === "ngo" ? "company" : "ngo", title: "New message", body: "You have a new reply in an enquiry thread.", section: me === "ngo" ? "shortlist" : "enquiries" },
          );
          setText("");
        }}
      >
        <Input value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder={t("Write a reply")} aria-label={t("Write a reply")} />
        <Button type="submit" className="h-11">{t("Send")}</Button>
      </form>
      <p className="mt-2 t-caption text-muted-foreground">{t("Only the two organisations in this thread can read it. Private email and phone details are not shared by default.")}</p>
    </div>
  );
}

export function NgoEnquiries() {
  const { db, ids, company, project } = useMine();
  const t = useT();
  const [openId, setOpenId] = useState("");
  const list = db.interests.filter((i) => ids.has(i.projectId) && i.status !== "Shortlisted");
  const act = (i: Interest, status: Interest["status"]) => {
    mutate(
      (d) => { const x = d.interests.find((y) => y.id === i.id); if (x) x.status = status; },
      { action: "Responded to enquiry", entity: project(i.projectId)?.title ?? i.id, summary: `${i.status} → ${status}` },
      { to: "company", title: status === "Accepted" ? "NGO accepted your enquiry" : status === "Declined" ? "NGO declined your enquiry" : "Meeting requested", body: `Update on ${project(i.projectId)?.title ?? "a project"}.`, section: "shortlist" },
    );
    toast.success(t("Response recorded"));
  };
  return (
    <>
      <Head title="Company Enquiries" lead="Companies that have shown interest in your projects. Accept, decline or ask for a meeting." />
      {list.length === 0 ? (
        <Empty title={t("No enquiries yet")}>{t("When a company sends an enquiry about one of your projects it appears here.")}</Empty>
      ) : (
        <ul className="grid gap-3">
          {list.map((i) => (
            <li key={i.id} className="rounded-3xl border border-border bg-card p-5">
              <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="t-headline">{company(i.companyId)?.name}</h2>
                    <StatusBadge status={i.status} />
                  </div>
                  <p className="t-footnote text-muted-foreground">{project(i.projectId)?.title} · {fmtDate(i.createdAt)}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {i.status === "Enquiry Sent" || i.status === "More Info Requested" || i.status === "Meeting Requested" ? (
                    <>
                      <Button size="sm" onClick={() => act(i, "Accepted")}>{t("Accept")}</Button>
                      {i.status !== "Meeting Requested" ? <Button size="sm" variant="secondary" onClick={() => act(i, "Meeting Requested")}>{t("Request a meeting")}</Button> : null}
                      <Button size="sm" variant="ghost" onClick={() => act(i, "Declined")}>{t("Decline")}</Button>
                    </>
                  ) : null}
                  <Button size="sm" variant="outline" onClick={() => setOpenId(openId === i.id ? "" : i.id)} aria-expanded={openId === i.id}>
                    {openId === i.id ? t("Hide messages") : `${t("Messages")} (${i.messages.length})`}
                  </Button>
                </div>
              </div>
              {openId === i.id ? <div className="mt-4 border-t border-border pt-4"><Thread interest={i} me="ngo" /></div> : null}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function NgoMilestones({ search, go }: SectionProps) {
  const { db, projects } = useMine();
  const t = useT();
  const live = projects.filter((p) => p.status === "Active" || p.status === "Completed" || p.status === "Published");
  const p = live.find((x) => x.id === search.id) ?? live[0];
  const [add, setAdd] = useState(false);
  const [nm, setNm] = useState({ title: "", due: "" });
  const [report, setReport] = useState<Milestone | null>(null);
  const [rf, setRf] = useState({ narrative: "", spend: "", evidence: "" });
  const [tried, setTried] = useState(false);
  const [bud, setBud] = useState<{ received: string; utilised: string } | null>(null);
  if (!p) return (<><Head title="Milestones & Reports" /><Empty title={t("No published or active projects yet")}>{t("Milestones are reported once a project is public.")}</Empty></>);
  const ms = db.milestones.filter((m) => m.projectId === p.id);
  const funds = fundSummary(p.budget, db.pledges.filter((x) => x.projectId === p.id));
  const budErr = bud ? validateBudget({ ...p.budget, received: Number(bud.received), utilised: Number(bud.utilised) }) : null;
  const rErr = { narrative: rf.narrative.trim().length >= 20 ? undefined : "Describe what was done in at least 20 characters.", evidence: rf.evidence ? undefined : "Attach at least one piece of evidence.", spend: rf.spend !== "" ? undefined : "Enter the amount spent (0 if none)." };
  return (
    <>
      <Head title="Milestones & Reports" lead="Post milestone updates, spend summaries and evidence. Funders and the administrator can ask for corrections.">
        <Button variant="outline" onClick={() => downloadCsv(`${p.id}-milestones.csv`, ms.map((m) => ({ Milestone: m.title, Due: fmtDate(m.due), Status: m.status, "Spend (INR)": m.spend, Narrative: m.narrative })))} disabled={!ms.length}>
          <Download /> {t("Export CSV")}
        </Button>
        <Button variant="outline" onClick={() => window.print()}>
          <Printer /> {t("Print or save as PDF")}
        </Button>
      </Head>
      <div className="no-print mb-5 max-w-md">
        <Pick value={p.id} onChange={(v) => go({ id: v })} options={live.map((x) => ({ value: x.id, label: x.title }))} label={t("Project")} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Panel title={p.title} action={<Button size="sm" className="no-print" onClick={() => setAdd(true)}><Plus /> {t("Add milestone")}</Button>}>
          {ms.length === 0 ? (
            <p className="t-subhead text-muted-foreground">{t("No milestones yet. Add the first one.")}</p>
          ) : (
            <ul className="grid gap-3">
              {ms.map((m) => (
                <li key={m.id} className="rounded-2xl bg-secondary p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="t-headline">{t(m.title)}</h3>
                      <p className="t-footnote text-muted-foreground">{t("Due")} {fmtDate(m.due)}{m.spend ? ` · ${t("Spend")} ${inr(m.spend)}` : ""}</p>
                    </div>
                    <StatusBadge status={m.status} />
                  </div>
                  {m.narrative ? <p className="mt-2 t-subhead text-muted-foreground">{m.narrative}</p> : null}
                  {m.evidence.length ? <p className="mt-1 t-footnote text-muted-foreground">{t("Evidence")}: {m.evidence.join(", ")}</p> : null}
                  {m.reviewNote ? <Notice tone="warning" className="mt-3 bg-background" title={t("Reviewer asked")}>{m.reviewNote}</Notice> : null}
                  {m.status !== "Accepted" && m.status !== "Submitted" ? (
                    <div className="no-print mt-3 flex flex-wrap gap-1.5">
                      {m.status === "Planned" ? (
                        <Button size="sm" variant="outline" onClick={() => mutate((d) => { const x = d.milestones.find((y) => y.id === m.id); if (x) x.status = "In Progress"; }, { action: "Started milestone", entity: `${p.title} · ${m.title}`, summary: "Planned → In Progress" })}>{t("Mark in progress")}</Button>
                      ) : null}
                      <Button size="sm" onClick={() => { setReport(m); setRf({ narrative: m.narrative, spend: m.spend ? String(m.spend) : "", evidence: m.evidence[0] ?? "" }); setTried(false); }}>
                        {m.status === "Correction Requested" ? t("Correct and resubmit") : t("Submit report")}
                      </Button>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <div className="grid content-start gap-5">
          <Panel title="Fund status (INR)" action={!bud ? <Button size="sm" variant="ghost" className="no-print" onClick={() => setBud({ received: String(p.budget.received), utilised: String(p.budget.utilised) })}>{t("Update")}</Button> : null}>
            {bud ? (
              <form
                noValidate
                className="grid gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (budErr) return;
                  mutate(
                    (d) => { const x = d.projects.find((y) => y.id === p.id); if (x) { x.budget.received = Number(bud.received); x.budget.utilised = Number(bud.utilised); x.updatedAt = nowIso(); } },
                    { action: "Edited budget", entity: p.title, summary: `Received ${inr(p.budget.received)} → ${inr(Number(bud.received))}; Utilised ${inr(p.budget.utilised)} → ${inr(Number(bud.utilised))}` },
                  );
                  setBud(null);
                  toast.success(t("Fund status updated"));
                }}
              >
                <Field label={t("Received")} htmlFor="b-r" hint={t("Confirmed with evidence.")}>
                  <Input id="b-r" inputMode="numeric" value={bud.received} onChange={(e) => setBud({ ...bud, received: e.target.value.replace(/\D/g, "") })} />
                </Field>
                <Field label={t("Utilised")} htmlFor="b-u" error={budErr ? t(budErr) : undefined}>
                  <Input id="b-u" inputMode="numeric" value={bud.utilised} onChange={(e) => setBud({ ...bud, utilised: e.target.value.replace(/\D/g, "") })} />
                </Field>
                <div className="flex gap-2">
                  <Button type="submit" size="sm" disabled={!!budErr}>{t("Save")}</Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setBud(null)}>{t("Cancel")}</Button>
                </div>
              </form>
            ) : (
              <dl>
                <Row label={t("Requested")}>{inr(funds.requested)}</Row>
                <Row label={t("Committed")}>{inr(funds.committed)}</Row>
                <Row label={t("Received")}>{inr(funds.received)}</Row>
                <Row label={t("Utilised")}>{inr(funds.utilised)}</Row>
                <Row label={t("Remaining")}>{inr(funds.remaining)}</Row>
                <Row label={t("Individual pledges (not received)")}>{inr(funds.pledged)}</Row>
              </dl>
            )}
            <p className="mt-2 t-caption text-muted-foreground">{t("Last updated")} {fmtDate(p.updatedAt)}. {t("Every change is recorded in the audit log.")}</p>
          </Panel>
          {p.status === "Active" && ms.length > 0 && ms.every((m) => m.status === "Accepted") ? (
            <Panel title="Completion">
              <p className="t-subhead text-muted-foreground">{t("All milestones are accepted. Submit the completion and outcome report.")}</p>
              <Button className="mt-3" onClick={() => { mutate((d) => { const x = d.projects.find((y) => y.id === p.id); if (x) { x.status = "Completed"; x.updatedAt = nowIso(); } d.updates.unshift({ id: uid("upd"), projectId: p.id, date: nowIso(), title: "Project completed", body: "All planned activities are complete. The approved outcome summary is published on this page." }); }, { action: "Submitted completion report", entity: p.title, summary: "Active → Completed" }, { to: "admin", title: "Completion report submitted", body: `${p.title} was marked completed.`, section: "project-moderation" }); toast.success(t("Completion report submitted")); }}>{t("Submit completion report")}</Button>
            </Panel>
          ) : null}
        </div>
      </div>

      <Dialog open={add} onOpenChange={setAdd}>
        <DialogContent>
          <form
            noValidate
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              setTried(true);
              if (nm.title.trim().length < 3 || !nm.due) return;
              mutate((d) => { d.milestones.push({ id: uid("ms"), projectId: p.id, title: nm.title.trim(), due: new Date(`${nm.due}T00:00:00+05:30`).toISOString(), status: "Planned", narrative: "", evidence: [], spend: 0, reviewNote: "" }); }, { action: "Added milestone", entity: `${p.title} · ${nm.title.trim()}`, summary: "Status Planned" });
              setAdd(false);
              setNm({ title: "", due: "" });
              setTried(false);
              toast.success(t("Milestone added"));
            }}
          >
            <DialogHeader>
              <DialogTitle>{t("Add milestone")}</DialogTitle>
              <DialogDescription>{p.title}</DialogDescription>
            </DialogHeader>
            <Field label={t("Milestone")} htmlFor="ms-t" required error={tried && nm.title.trim().length < 3 ? t("Enter a milestone name.") : undefined}>
              <Input id="ms-t" value={nm.title} maxLength={100} onChange={(e) => setNm({ ...nm, title: e.target.value })} />
            </Field>
            <Field label={t("Due date")} htmlFor="ms-d" required error={tried && !nm.due ? t("Choose a due date.") : undefined}>
              <Input id="ms-d" type="date" value={nm.due} onChange={(e) => setNm({ ...nm, due: e.target.value })} />
            </Field>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAdd(false)}>{t("Cancel")}</Button>
              <Button type="submit">{t("Add milestone")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!report} onOpenChange={(o) => !o && setReport(null)}>
        <DialogContent>
          {report ? (
            <form
              noValidate
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                setTried(true);
                if (rErr.narrative || rErr.evidence || rErr.spend) return;
                mutate(
                  (d) => { const x = d.milestones.find((y) => y.id === report.id); if (x) { x.status = "Submitted"; x.narrative = rf.narrative.trim(); x.spend = Number(rf.spend); x.evidence = [rf.evidence]; x.reviewNote = ""; } },
                  { action: "Submitted milestone report", entity: `${p.title} · ${report.title}`, summary: `${report.status} → Submitted` },
                  { to: "company", title: "Milestone submitted for review", body: `${p.title}: ${report.title}.`, section: "milestone-review" },
                );
                setReport(null);
                toast.success(t("Report submitted for review"));
              }}
            >
              <DialogHeader>
                <DialogTitle>{t("Milestone report")}</DialogTitle>
                <DialogDescription>{report.title}</DialogDescription>
              </DialogHeader>
              <Field label={t("What was done")} htmlFor="mr-n" required error={tried && rErr.narrative ? t(rErr.narrative) : undefined} hint={t("Aggregate numbers only. Do not name beneficiaries.")}>
                <Textarea id="mr-n" rows={4} value={rf.narrative} maxLength={1500} onChange={(e) => setRf({ ...rf, narrative: e.target.value })} />
              </Field>
              <Field label={t("Amount spent on this milestone (INR)")} htmlFor="mr-s" required error={tried && rErr.spend ? t(rErr.spend) : undefined}>
                <Input id="mr-s" inputMode="numeric" value={rf.spend} onChange={(e) => setRf({ ...rf, spend: e.target.value.replace(/\D/g, "") })} />
              </Field>
              <Field label={t("Evidence")} required error={tried && rErr.evidence ? t(rErr.evidence) : undefined} hint={t("Photos must not show identifiable faces without consent.")}>
                <Upload label={t("Evidence")} value={rf.evidence} onChange={(v) => setRf({ ...rf, evidence: v })} />
              </Field>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setReport(null)}>{t("Cancel")}</Button>
                <Button type="submit">{t("Submit report")}</Button>
              </DialogFooter>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}

const CASE_NEXT: CaseStatus[] = ["Contacted", "Referred", "In Progress", "Resolved", "Closed"];
export function NgoReferrals() {
  const { db, org, themeShort } = useMine();
  const t = useT();
  const list = db.beneficiaryRequests.filter((r) => r.orgId === org?.id);
  return (
    <>
      <Head title="Beneficiary Referrals" lead="Requests assigned to your organisation. You see only the minimum needed to respond." />
      <Notice tone="trust" className="mb-5" title={t("Handle with care")}>{t("These details are private. Do not copy them into project pages, reports or messages to companies. Every status change is recorded.")}</Notice>
      {list.length === 0 ? (
        <Empty title={t("No referrals assigned")}>{t("An administrator assigns requests to participating organisations.")}</Empty>
      ) : (
        <ul className="grid gap-3">
          {list.map((r) => (
            <li key={r.id} className="grid gap-3 rounded-3xl border border-border bg-card p-5 md:grid-cols-[minmax(0,1fr)_220px] md:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="t-headline tabular-nums">{r.id}</h2>
                  <StatusBadge status={r.status} />
                </div>
                <p className="t-footnote text-muted-foreground">{themeShort(r.category)} · {r.taluka} · {fmtDate(r.createdAt)}{r.assisted ? ` · ${t("Assisted entry")}` : ""}</p>
                <p className="mt-2 t-subhead">{r.details || t("No extra details given.")}</p>
                <p className="mt-1 t-footnote text-muted-foreground">{t("Contact")}: {r.firstName || t("Name not given")} · {t(r.contactMethod)}{r.contact ? ` · ${r.contact}` : ""}</p>
              </div>
              {["Closed", "Withdrawn"].includes(r.status) ? null : (
                <Pick
                  value=""
                  placeholder="Update status"
                  label={`${t("Update status")} ${r.id}`}
                  options={CASE_NEXT.filter((s) => s !== r.status)}
                  onChange={(v) => {
                    if (!v) return;
                    mutate(
                      (d) => { const x = d.beneficiaryRequests.find((y) => y.id === r.id); if (x) { x.status = v as CaseStatus; x.history.push({ status: v as CaseStatus, at: nowIso(), note: "Updated by the assigned organisation." }); } },
                      { action: "Updated beneficiary request", entity: r.id, summary: `${r.status} → ${v}` },
                      { to: "beneficiary", title: "Status updated", body: `Your request ${r.id} is now ${v}.`, section: "requests" },
                    );
                    toast.success(t("Status updated"));
                  }}
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function NgoDocuments() {
  const { db, org, projects } = useMine();
  const t = useT();
  const docs = db.docs.filter((d) => d.orgId === org?.id && d.fileName);
  const ev = db.milestones.filter((m) => projects.some((p) => p.id === m.projectId) && m.evidence.length);
  return (
    <>
      <Head title="Document Vault" lead="Every file you have uploaded, in one place. Files are private unless a reviewer approves them for a public page." />
      <Panel title="Organisation documents">
        {docs.length === 0 ? <p className="t-subhead text-muted-foreground">{t("No documents uploaded yet.")}</p> : (
          <ul>
            {docs.map((d) => (
              <li key={d.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border py-3 last:border-0">
                <div className="min-w-0">
                  <p className="truncate t-subhead font-medium">{t(d.type)}</p>
                  <p className="truncate t-footnote text-muted-foreground">{d.fileName} · {fmtDate(d.date)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={d.status} />
                  <Button size="icon-sm" variant="ghost" aria-label={`${t("Download")} ${d.fileName}`} onClick={() => downloadDemoFile(d.fileName)}><Download /></Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <Panel title="Project evidence" className="mt-5">
        {ev.length === 0 ? <p className="t-subhead text-muted-foreground">{t("No evidence uploaded yet.")}</p> : (
          <ul>
            {ev.flatMap((m) => m.evidence.map((file) => (
              <li key={`${m.id}-${file}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border py-3 last:border-0">
                <div className="min-w-0">
                  <p className="truncate t-subhead font-medium">{file}</p>
                  <p className="truncate t-footnote text-muted-foreground">{projects.find((p) => p.id === m.projectId)?.title} · {t(m.title)}</p>
                </div>
                <Button size="icon-sm" variant="ghost" aria-label={`${t("Download")} ${file}`} onClick={() => downloadDemoFile(file)}><Download /></Button>
              </li>
            )))}
          </ul>
        )}
      </Panel>
    </>
  );
}
