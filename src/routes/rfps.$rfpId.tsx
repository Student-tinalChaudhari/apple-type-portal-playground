import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Chip, Empty, Field, Notice, Pick, Row, StatusBadge, useLookups, LIMITS } from "@/components/site/kit";
import { mutate, nowIso, setRole, useReady } from "@/data/store";
import { isPublicProject } from "@/lib/rules";
import { fmtDate, inr } from "@/lib/format";
import { useT } from "@/i18n";

export const Route = createFileRoute("/rfps/$rfpId")({
  head: () => ({
    meta: [
      { title: "RFP details — ImpactConnect" },
      { name: "description", content: "Objectives, location, theme, indicative budget, eligibility, deadline and evaluation criteria for a company RFP." },
      { property: "og:title", content: "RFP details — ImpactConnect" },
      { property: "og:description", content: "Objectives, budget, eligibility, deadline and evaluation criteria for a company RFP." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RfpPage,
});

function RfpPage() {
  const { rfpId } = Route.useParams();
  const { db, themeName, company } = useLookups();
  const ready = useReady();
  const t = useT();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [projectId, setProjectId] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const r = db.rfps.find((x) => x.id === rfpId);
  if (!r && !ready) return <div className="container-page py-24" aria-busy />;
  if (!r || (r.status === "Draft" && db.session.role !== "company" && db.session.role !== "admin")) {
    return (
      <div className="container-page py-24">
        <Empty
          title={t("This RFP is not available")}
          action={
            <Button asChild>
              <Link to="/rfps">{t("RFPs")}</Link>
            </Button>
          }
        />
      </div>
    );
  }
  const mine = db.projects.filter((p) => p.orgId === db.session.orgId && isPublicProject(p));
  const myOrg = db.orgs.find((o) => o.id === db.session.orgId);
  const eligible = myOrg?.status === "Reviewed for Listing";
  const n = Number(amount);
  const errs = {
    project: projectId ? undefined : "Choose one of your published projects.",
    amount: n >= 1000 && n <= r.budget ? undefined : `Enter an amount between ₹1,000 and ${inr(r.budget)}.`,
    note: note.trim().length >= 20 ? undefined : "Describe your proposal in at least 20 characters.",
  };
  return (
    <div className="container-page pt-8 md:pt-12">
      <nav aria-label="Breadcrumb" className="t-footnote text-muted-foreground">
        <Link to="/rfps" className="hover:text-foreground hover:underline">
          {t("RFPs")}
        </Link>
      </nav>
      <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={r.status} />
            <Link to="/projects" search={{ theme: r.theme }}>
              <Chip className="hover:bg-border">{themeName(r.theme)}</Chip>
            </Link>
          </div>
          <h1 className="mt-4 t-large md:t-hero text-balance">{r.title}</h1>
          <p className="mt-3 t-title3 font-normal text-muted-foreground">{company(r.companyId)?.name}</p>
          <h2 className="mt-10 t-title2">{t("Objectives")}</h2>
          <p className="mt-2 t-body text-muted-foreground">{r.objectives}</p>
          <h2 className="mt-8 t-title2">{t("Eligibility requirements")}</h2>
          <p className="mt-2 t-body text-muted-foreground">{r.eligibility}</p>
          <h2 className="mt-8 t-title2">{t("Evaluation criteria")}</h2>
          <ul className="mt-3 grid gap-2 t-body text-muted-foreground">
            {r.criteria.map((c) => (
              <li key={c} className="flex gap-2.5">
                <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                {t(c)}
              </li>
            ))}
          </ul>
          <h2 className="mt-8 t-title2">{t("Timeline")}</h2>
          <p className="mt-2 t-body text-muted-foreground">{r.timeline}</p>
        </div>
        <aside>
          <div className="rounded-3xl border border-border p-6 lg:sticky lg:top-20">
            <dl>
              <Row label={t("Indicative budget")}>{inr(r.budget)}</Row>
              <Row label={t("Location")}>{r.talukas.join(", ")}</Row>
              <Row label={t("Submission deadline")}>{fmtDate(r.deadline)}</Row>
              <Row label={t("Published")}>{fmtDate(r.createdAt)}</Row>
            </dl>
            <Button
              className="mt-5 w-full"
              size="lg"
              disabled={r.status !== "Open"}
              onClick={() => {
                if (db.session.role !== "ngo") {
                  setRole("ngo");
                  toast(t("Continuing as the demo NGO"));
                }
                setOpen(true);
              }}
            >
              {r.status === "Open" ? t("Submit proposal") : t("This RFP is closed")}
            </Button>
            <p className="mt-3 t-caption text-muted-foreground">{t(LIMITS.funding)}</p>
          </div>
        </aside>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          {!eligible || mine.length === 0 ? (
            <>
              <DialogHeader>
                <DialogTitle>{t("Not ready to respond yet")}</DialogTitle>
                <DialogDescription>
                  {!eligible ? t("Your organisation profile must be reviewed for listing before you can respond to an RFP.") : t("You need at least one published project to attach to a proposal.")}
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button asChild>
                  <Link to="/dashboard/$role/$section" params={{ role: "ngo", section: eligible ? "projects" : "verification" }}>
                    {eligible ? t("Go to My Projects") : t("Go to Verification Checklist")}
                  </Link>
                </Button>
              </DialogFooter>
            </>
          ) : (
            <form
              noValidate
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                setTried(true);
                if (errs.project || errs.amount || errs.note) return;
                const id = `FR-${Math.floor(3000 + Math.random() * 6999)}`;
                mutate(
                  (d) => {
                    d.fundingRequests.unshift({ id, orgId: d.session.orgId, projectId, companyId: r.companyId, rfpId: r.id, kind: "RFP Proposal", amount: n, status: "Submitted", submittedAt: nowIso(), note: note.trim(), decisionNote: "" });
                  },
                  { action: "Submitted proposal", entity: id, summary: `Response to ${r.title}` },
                  { to: "company", title: "New proposal received", body: `${myOrg?.name ?? "An organisation"} responded to ${r.title}.`, section: "proposals" },
                );
                setOpen(false);
                toast.success(`${t("Proposal submitted. Reference")} ${id}`);
                navigate({ to: "/dashboard/$role/$section", params: { role: "ngo", section: "funding-requests" } });
              }}
            >
              <DialogHeader>
                <DialogTitle>{t("Submit proposal")}</DialogTitle>
                <DialogDescription>{r.title}</DialogDescription>
              </DialogHeader>
              <Field label={t("Project")} required error={tried && errs.project ? t(errs.project) : undefined}>
                <Pick value={projectId} onChange={setProjectId} options={mine.map((p) => ({ value: p.id, label: p.title }))} placeholder="Choose a project" label={t("Project")} />
              </Field>
              <Field label={t("Amount requested (INR)")} htmlFor="rfp-amt" required error={tried && errs.amount ? errs.amount : undefined}>
                <Input id="rfp-amt" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, ""))} />
              </Field>
              <Field label={t("Proposal summary")} htmlFor="rfp-note" required error={tried && errs.note ? t(errs.note) : undefined}>
                <Textarea id="rfp-note" value={note} maxLength={1500} onChange={(e) => setNote(e.target.value)} />
              </Field>
              <Notice>{t("Your reviewed organisation documents are shared with this company for its own due diligence.")}</Notice>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  {t("Cancel")}
                </Button>
                <Button type="submit">{t("Submit proposal")}</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
