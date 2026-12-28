import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Bookmark, BookmarkCheck, CalendarDays, Flag, MapPin, Send, Share2, Star, Users } from "lucide-react";
import { toast } from "sonner";
import type { Project } from "@/data/types";
import { sendEnquiry, shortlistProject, toggleSave } from "@/data/actions";
import { setRole, useDb } from "@/data/store";
import { FUND_DEFS } from "@/data/content";
import { fundSummary, isPublicProject } from "@/lib/rules";
import { fmtDate, inr } from "@/lib/format";
import { themeImage } from "@/lib/themes";
import { useT } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Chip, Empty, Field, LIMITS, Notice, ReviewLabels, Row, StatusBadge, useLookups } from "./kit";
import { PledgeDialog } from "./pledge-dialog";

export const PROJECT_TABS = [
  { id: "overview", label: "Overview" },
  { id: "budget", label: "Budget" },
  { id: "timeline", label: "Timeline & Milestones" },
  { id: "outcomes", label: "Outputs & Outcomes" },
  { id: "evidence", label: "Evidence" },
  { id: "updates", label: "Updates" },
  { id: "organisation", label: "Organisation" },
] as const;

export function ProjectDetail({ project: p, tab, onTab }: { project: Project; tab: string; onTab: (t: string) => void }) {
  const db = useDb();
  const t = useT();
  const navigate = useNavigate();
  const { org, themeName } = useLookups();
  const o = org(p.orgId);
  const img = themeImage(p.theme);
  const role = db.session.role;
  const saved = db.saved.includes(p.id);
  const interest = db.interests.find((i) => i.companyId === db.session.companyId && i.projectId === p.id);
  const [pledge, setPledge] = useState(false);
  const [enquiry, setEnquiry] = useState(false);
  const [text, setText] = useState("");
  const [tried, setTried] = useState(false);
  const [light, setLight] = useState<string | null>(null);
  const isPublic = isPublicProject(p);
  const funds = fundSummary(p.budget, db.pledges.filter((x) => x.projectId === p.id));
  const milestones = db.milestones.filter((m) => m.projectId === p.id);
  const indicators = db.indicators.filter((m) => m.projectId === p.id);
  const updates = db.updates.filter((m) => m.projectId === p.id).sort((a, b) => b.date.localeCompare(a.date));
  const current = PROJECT_TABS.some((x) => x.id === tab) ? tab : "overview";

  const asCompany = (fn: () => void) => {
    if (role !== "company") {
      setRole("company");
      toast(t("Continuing as the demo company"));
    }
    fn();
  };
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: p.title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success(t("Link copied"));
      }
    } catch {
      /* share cancelled */
    }
  };

  const gallery = [
    { src: img.url, alt: img.alt, cap: "Project site" },
    { src: themeImage(db.themes.find((x) => x.id !== p.theme)?.id ?? "water").url, alt: "Nearby area", cap: "Surrounding area" },
    { src: img.url, alt: img.alt, cap: "Work in progress" },
  ];

  return (
    <article className="container-page pt-8 md:pt-12">
      <nav aria-label="Breadcrumb" className="t-footnote text-muted-foreground">
        <Link to="/projects" className="hover:text-foreground hover:underline">
          {t("Explore Projects")}
        </Link>
        <span className="mx-1.5">/</span>
        <Link to="/projects" search={{ theme: p.theme }} className="hover:text-foreground hover:underline">
          {themeName(p.theme)}
        </Link>
      </nav>

      {!isPublic ? (
        <Notice tone="warning" className="mt-4" title={t("Not visible to the public")}>
          {t("This project is")} {t(p.status)}. {t("Only the owning organisation and administrators can see this page.")} {p.statusNote}
        </Notice>
      ) : null}

      <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={p.status} />
            <Link to="/projects" search={{ theme: p.theme }}>
              <Chip className="hover:bg-border">{themeName(p.theme)}</Chip>
            </Link>
            {p.tags.map((x) => (
              <Chip key={x}>{t(x)}</Chip>
            ))}
          </div>
          <h1 className="mt-4 t-large md:t-hero text-balance">{p.title}</h1>
          {o ? (
            <p className="mt-3 t-title3 font-normal text-muted-foreground">
              {t("by")}{" "}
              <Link to="/organisations/$orgId" params={{ orgId: o.id }} className="text-primary hover:underline">
                {o.name}
              </Link>
            </p>
          ) : null}
          <img src={img.url} alt={img.alt} width={1200} height={800} fetchPriority="high" className="mt-6 aspect-[16/9] w-full rounded-3xl object-cover" />
        </div>

        <aside className="lg:pt-2">
          <div className="rounded-3xl border border-border p-6 lg:sticky lg:top-20">
            <p className="t-footnote text-muted-foreground">{t("Requested budget")}</p>
            <p className="t-large tabular-nums">{inr(p.budget.requested)}</p>
            <Progress value={Math.min(100, (funds.committed / Math.max(1, funds.requested)) * 100)} className="mt-3 h-1.5" aria-label={t("Committed share of requested budget")} />
            <p className="mt-2 t-footnote text-muted-foreground">
              {inr(funds.committed)} {t("committed")} · {inr(funds.pledged)} {t("pledged by individuals")}
            </p>
            <dl className="mt-4 grid gap-2.5 t-subhead">
              <div className="flex items-center gap-2">
                <MapPin className="size-4 text-muted-foreground" aria-hidden />
                <dt className="sr-only">{t("Location")}</dt>
                <dd>
                  {p.village},{" "}
                  <Link to="/projects" search={{ taluka: p.taluka }} className="text-primary hover:underline">
                    {p.taluka}
                  </Link>
                </dd>
              </div>
              <div className="flex items-center gap-2">
                <Users className="size-4 text-muted-foreground" aria-hidden />
                <dt className="sr-only">{t("Target group")}</dt>
                <dd>
                  {t(p.targetGroup)} · {p.beneficiaries.toLocaleString("en-IN")} {t("people (aggregate)")}
                </dd>
              </div>
              <div className="flex items-center gap-2">
                <CalendarDays className="size-4 text-muted-foreground" aria-hidden />
                <dt className="sr-only">{t("Duration")}</dt>
                <dd>
                  {p.durationMonths} {t("months")} · {t("from")} {fmtDate(p.startDate)}
                </dd>
              </div>
            </dl>
            {isPublic ? (
              <div className="mt-5 grid gap-2">
                <Button size="lg" onClick={() => setPledge(true)}>
                  {t("Support this project")}
                </Button>
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={() => asCompany(() => setEnquiry(true))}
                >
                  <Send /> {t("Express interest")}
                </Button>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    variant="outline"
                    aria-pressed={!!interest}
                    onClick={() =>
                      asCompany(() => toast.success(shortlistProject(p.id) ? t("Added to your shortlist") : t("Already on your shortlist")))
                    }
                  >
                    <Star className={cn(interest ? "fill-primary text-primary" : "")} /> {t("Shortlist")}
                  </Button>
                  <Button variant="outline" aria-pressed={saved} onClick={() => toast.success(toggleSave(p.id) ? t("Saved to your list") : t("Removed from saved"))}>
                    {saved ? <BookmarkCheck className="text-primary" /> : <Bookmark />} {saved ? t("Saved") : t("Save")}
                  </Button>
                  <Button variant="outline" onClick={share}>
                    <Share2 /> {t("Share")}
                  </Button>
                </div>
                <Button asChild variant="ghost">
                  <Link to="/find-support" search={{ project: p.id }}>
                    {t("Request a referral to this project")}
                  </Link>
                </Button>
                <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
                  <Link to="/feedback" search={{ related: p.id }}>
                    <Flag /> {t("Report a concern")}
                  </Link>
                </Button>
              </div>
            ) : null}
            <p className="mt-4 t-caption text-muted-foreground">
              {t(LIMITS.funding)} {t(LIMITS.funds)}
            </p>
          </div>
        </aside>
      </div>

      <div className="mt-10 overflow-x-auto border-b border-border" role="tablist" aria-label={t("Project sections")}>
        <div className="flex w-max gap-1">
          {PROJECT_TABS.map((x) => (
            <button
              key={x.id}
              role="tab"
              type="button"
              aria-selected={current === x.id}
              onClick={() => onTab(x.id)}
              className={cn(
                "-mb-px cursor-pointer border-b-2 px-3.5 py-3 t-subhead font-medium transition-colors",
                current === x.id ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {t(x.label)}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 max-w-4xl" role="tabpanel">
        {current === "overview" ? (
          <div className="grid gap-10">
            <section>
              <h2 className="t-title2">{t("Local need")}</h2>
              <p className="mt-2 t-body text-muted-foreground">{t(p.need)}</p>
            </section>
            <div className="grid gap-10 md:grid-cols-2">
              <section>
                <h2 className="t-title2">{t("Objectives")}</h2>
                <ul className="mt-3 grid gap-2 t-body text-muted-foreground">
                  {p.objectives.map((x) => (
                    <li key={x} className="flex gap-2.5">
                      <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                      {t(x)}
                    </li>
                  ))}
                </ul>
              </section>
              <section>
                <h2 className="t-title2">{t("Activities")}</h2>
                <ol className="mt-3 grid gap-2 t-body text-muted-foreground">
                  {p.activities.map((x, i) => (
                    <li key={x} className="flex gap-2.5">
                      <span className="t-footnote font-semibold tabular-nums text-primary">{i + 1}</span>
                      {t(x)}
                    </li>
                  ))}
                </ol>
              </section>
            </div>
            <section>
              <h2 className="t-title2">{t("Risks and how they are managed")}</h2>
              <p className="mt-2 t-body text-muted-foreground">{t(p.risks)}</p>
            </section>
            <Notice tone="trust" title={t("Privacy")}>
              {t("This page shows aggregate numbers only. Names, phone numbers, identity documents and home addresses of beneficiaries are never published.")}
            </Notice>
          </div>
        ) : null}

        {current === "budget" ? (
          <div className="grid gap-8">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
              {FUND_DEFS.map(([label, key]) => (
                <div key={key} className="rounded-2xl bg-surface p-4">
                  <p className="t-footnote text-muted-foreground">{t(label)}</p>
                  <p className="mt-1 t-headline tabular-nums">{inr(funds[key])}</p>
                </div>
              ))}
            </div>
            <div className="rounded-2xl border border-border p-5">
              <h2 className="t-headline">{t("Individual pledges (shown separately)")}</h2>
              <dl className="mt-2">
                <Row label={t("Pledged, not yet received")}>{inr(funds.pledged)}</Row>
                <Row label={t("Pledges confirmed as received")}>{inr(funds.pledgesReceived)}</Row>
              </dl>
              <p className="mt-2 t-footnote text-muted-foreground">{t("A pledge is an intent, not money received. Pledged and received amounts are never added together.")}</p>
            </div>
            <section>
              <h2 className="t-title2">{t("Planned use of funds")}</h2>
              <dl className="mt-3">
                {p.budgetLines.map((l) => (
                  <Row key={l.item} label={t(l.item)}>
                    <span className="tabular-nums">{inr(l.amount)}</span>
                  </Row>
                ))}
              </dl>
            </section>
            <section>
              <h2 className="t-title2">{t("What each figure means")}</h2>
              <dl className="mt-3">
                {FUND_DEFS.map(([label, , def]) => (
                  <Row key={label} label={t(label)}>
                    <span className="font-normal text-muted-foreground">{t(def)}</span>
                  </Row>
                ))}
              </dl>
              <p className="mt-3 t-footnote text-muted-foreground">
                {t("All amounts in Indian Rupees (INR). Last updated")} {fmtDate(p.updatedAt)}.
              </p>
            </section>
          </div>
        ) : null}

        {current === "timeline" ? (
          milestones.length ? (
            <ol className="relative grid gap-0 border-l border-hairline pl-6">
              {milestones.map((m) => (
                <li key={m.id} className="relative pb-8 last:pb-0">
                  <span className={cn("absolute -left-[31px] top-1 size-3.5 rounded-full border-2 border-background", m.status === "Accepted" ? "bg-success" : m.status === "Planned" ? "bg-hairline" : "bg-primary")} aria-hidden />
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="t-headline">{t(m.title)}</h3>
                    <StatusBadge status={m.status} />
                  </div>
                  <p className="t-footnote text-muted-foreground">
                    {t("Due")} {fmtDate(m.due)}
                  </p>
                  {m.status === "Accepted" && m.narrative ? <p className="mt-2 t-subhead text-muted-foreground">{m.narrative}</p> : null}
                </li>
              ))}
            </ol>
          ) : (
            <Empty title={t("No milestones yet")}>{t("Milestones appear here once the project plan is confirmed.")}</Empty>
          )
        ) : null}

        {current === "outcomes" ? (
          <div className="grid gap-4">
            {indicators.map((i) => {
              const pct = Math.min(100, Math.round((i.actual / Math.max(1, i.target)) * 100));
              return (
                <div key={i.id} className="rounded-2xl border border-border p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="t-headline">{t(i.name)}</h3>
                    <Chip>{t(i.kind)}</Chip>
                  </div>
                  <Progress value={pct} className="mt-3 h-1.5" aria-label={`${i.name}: ${pct}%`} />
                  <dl className="mt-3 grid grid-cols-2 gap-3 t-footnote sm:grid-cols-4">
                    {(
                      [
                        ["Baseline", `${i.baseline} ${i.unit}`],
                        ["Target", `${i.target.toLocaleString("en-IN")} ${i.unit}`],
                        ["Actual", `${i.actual.toLocaleString("en-IN")} ${i.unit}`],
                        ["Evidence source", `${i.source} · ${i.period}`],
                      ] as const
                    ).map(([l, v]) => (
                      <div key={l}>
                        <dt className="text-muted-foreground">{t(l)}</dt>
                        <dd className="t-subhead font-medium">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              );
            })}
          </div>
        ) : null}

        {current === "evidence" ? (
          <div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {gallery.map((g, i) => (
                <button key={i} type="button" onClick={() => setLight(g.src)} className="group cursor-pointer overflow-hidden rounded-2xl bg-secondary text-left">
                  <img src={g.src} alt={g.alt} loading="lazy" width={1200} height={800} className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                  <span className="block px-3 py-2 t-footnote text-muted-foreground">{t(g.cap)}</span>
                </button>
              ))}
            </div>
            <p className="mt-4 t-footnote text-muted-foreground">{t("Images are checked for consent and identifying details before publication. Illustrative demonstration images.")}</p>
          </div>
        ) : null}

        {current === "updates" ? (
          updates.length ? (
            <div className="grid gap-4">
              {updates.map((u) => (
                <div key={u.id} className="rounded-2xl border border-border p-5">
                  <p className="t-footnote text-muted-foreground">{fmtDate(u.date)}</p>
                  <h3 className="mt-1 t-headline">{t(u.title)}</h3>
                  <p className="mt-1 t-subhead text-muted-foreground">{u.body}</p>
                </div>
              ))}
            </div>
          ) : (
            <Empty title={t("No updates yet")}>{t("Approved progress updates appear here once implementation starts.")}</Empty>
          )
        ) : null}

        {current === "organisation" && o ? (
          <div className="rounded-3xl bg-surface p-6">
            <h2 className="t-title2">{o.name}</h2>
            <p className="mt-1 t-subhead text-muted-foreground">
              {t(o.entityType)} · {o.taluka} · {o.experienceYears} {t("years of work")}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StatusBadge status={o.status} />
              <ReviewLabels docsReviewed={o.docsReviewed} fieldVisit={o.fieldVisit} />
            </div>
            <p className="mt-4 t-body text-muted-foreground">{o.about}</p>
            <Button asChild variant="outline" className="mt-5">
              <Link to="/organisations/$orgId" params={{ orgId: o.id }}>
                {t("View organisation profile")}
              </Link>
            </Button>
          </div>
        ) : null}
      </div>

      <PledgeDialog project={p} open={pledge} onOpenChange={setPledge} />

      <Dialog open={enquiry} onOpenChange={setEnquiry}>
        <DialogContent>
          <form
            noValidate
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              setTried(true);
              if (text.trim().length < 10) return;
              sendEnquiry(p.id, text.trim());
              setEnquiry(false);
              setText("");
              setTried(false);
              toast.success(t("Enquiry sent to the organisation"), {
                action: { label: t("View shortlist"), onClick: () => navigate({ to: "/dashboard/$role/$section", params: { role: "company", section: "shortlist" } }) },
              });
            }}
          >
            <DialogHeader>
              <DialogTitle>{t("Express interest")}</DialogTitle>
              <DialogDescription>{t("Your message goes to the organisation through the portal. Email and phone details are not shared by default.")}</DialogDescription>
            </DialogHeader>
            <Field label={t("Message")} htmlFor="enq" required error={tried && text.trim().length < 10 ? t("Write at least a short sentence.") : undefined}>
              <Textarea id="enq" value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder={t("What would you like to know about this project?")} />
            </Field>
            <Notice>{t("Interest is not approval.")} {t(LIMITS.diligence)}</Notice>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEnquiry(false)}>
                {t("Cancel")}
              </Button>
              <Button type="submit">{t("Send enquiry")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!light} onOpenChange={(o2) => !o2 && setLight(null)}>
        <DialogContent className="max-w-4xl p-2">
          <DialogHeader className="sr-only">
            <DialogTitle>{t("Evidence image")}</DialogTitle>
            <DialogDescription>{p.title}</DialogDescription>
          </DialogHeader>
          {light ? <img src={light} alt={img.alt} className="w-full rounded-2xl" /> : null}
        </DialogContent>
      </Dialog>
    </article>
  );
}
