import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Chip, Empty, Field, Notice, ReviewLabels, Row, StatusBadge, useLookups, LIMITS } from "@/components/site/kit";
import { ProjectCard } from "@/components/site/project-card";
import { mutate, nowIso, uid, useReady } from "@/data/store";
import { isPublicProject } from "@/lib/rules";
import { fmtDate } from "@/lib/format";
import { useT } from "@/i18n";

export const Route = createFileRoute("/organisations/$orgId")({
  head: () => ({
    meta: [
      { title: "Organisation profile — ImpactConnect" },
      { name: "description", content: "Organisation profile with review status, themes, operating talukas, document checklist summary and public projects." },
      { property: "og:title", content: "Organisation profile — ImpactConnect" },
      { property: "og:description", content: "Review status, themes, operating talukas and public projects of an implementing organisation." },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OrgPage,
});

function OrgPage() {
  const { orgId } = Route.useParams();
  const { db, themeShort } = useLookups();
  const ready = useReady();
  const t = useT();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [tried, setTried] = useState(false);
  const o = db.orgs.find((x) => x.id === orgId);
  const listed = o && (o.status === "Reviewed for Listing" || o.status === "Review Update Required" || db.session.role === "admin" || db.session.orgId === o.id);
  if (!o && !ready) return <div className="container-page py-24" aria-busy />;
  if (!o || !listed) {
    return (
      <div className="container-page py-24">
        <Empty
          title={t("This organisation is not listed")}
          action={
            <Button asChild>
              <Link to="/organisations">{t("Organisations")}</Link>
            </Button>
          }
        >
          {t("Its profile may still be under review.")}
        </Empty>
      </div>
    );
  }
  const docs = db.docs.filter((d) => d.orgId === o.id);
  const projects = db.projects.filter((p) => p.orgId === o.id && isPublicProject(p));
  const errs = {
    name: form.name.trim() ? undefined : "Enter your name.",
    email: /^\S+@\S+\.\S+$/.test(form.email.trim()) ? undefined : "Enter a valid email address.",
    message: form.message.trim().length >= 10 ? undefined : "Write at least a short sentence.",
  };
  return (
    <div className="container-page pt-8 md:pt-12">
      <nav aria-label="Breadcrumb" className="t-footnote text-muted-foreground">
        <Link to="/organisations" className="hover:text-foreground hover:underline">
          {t("Organisations")}
        </Link>
      </nav>
      <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={o.status} />
            <ReviewLabels docsReviewed={o.docsReviewed} fieldVisit={o.fieldVisit} />
          </div>
          <h1 className="mt-4 t-large md:t-hero text-balance">{o.name}</h1>
          <p className="mt-3 t-title3 font-normal text-muted-foreground">
            {t(o.entityType)} · {o.taluka} · {o.experienceYears} {t("years of work")}
          </p>
          <p className="mt-6 max-w-2xl t-body text-muted-foreground">{o.about}</p>

          <h2 className="mt-10 t-title2">{t("Themes")}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {o.themes.map((x) => (
              <Link key={x} to="/projects" search={{ theme: x }}>
                <Chip className="hover:bg-border">{themeShort(x)}</Chip>
              </Link>
            ))}
          </div>
          <h2 className="mt-8 t-title2">{t("Operating talukas")}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {o.talukas.map((x) => (
              <Link key={x} to="/projects" search={{ taluka: x }}>
                <Chip className="hover:bg-border">{x}</Chip>
              </Link>
            ))}
          </div>

          <h2 className="mt-10 t-title2">{t("Document checklist summary")}</h2>
          <p className="mt-1 t-footnote text-muted-foreground">{t("Statuses only. Tax, bank and identity documents are never shown publicly.")}</p>
          <ul className="mt-3 grid gap-0 rounded-2xl border border-border px-4">
            {docs.map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-3 border-b border-border py-2.5 last:border-0 t-subhead">
                <span>{t(d.type)}</span>
                <StatusBadge status={d.status} />
              </li>
            ))}
          </ul>
        </div>
        <aside>
          <div className="rounded-3xl bg-surface p-6 lg:sticky lg:top-20">
            <h2 className="t-headline">{t("Platform review")}</h2>
            <dl className="mt-2">
              <Row label={t("Status")}>{t(o.status)}</Row>
              <Row label={t("Reviewed on")}>{fmtDate(o.reviewDate)}</Row>
              <Row label={t("Refresh due")}>{fmtDate(o.refreshDate)}</Row>
              <Row label={t("CSR-1 / CRN")}>{o.crn ? t("On record") : t("Not applicable")}</Row>
            </dl>
            <Button className="mt-5 w-full" size="lg" onClick={() => setOpen(true)}>
              {t("Contact this organisation")}
            </Button>
            <p className="mt-3 t-caption text-muted-foreground">
              {t("“Reviewed for Listing” means platform checks are complete. It is not a government certification.")} {t(LIMITS.diligence)}
            </p>
          </div>
        </aside>
      </div>

      <h2 className="mt-16 t-large">{t("Public projects")}</h2>
      {projects.length ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      ) : (
        <div className="mt-6">
          <Empty title={t("No public projects yet")}>{t("Projects appear here once they are reviewed and published.")}</Empty>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <form
            noValidate
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              setTried(true);
              if (errs.name || errs.email || errs.message) return;
              mutate(
                (d) => {
                  d.contactMessages.unshift({ id: uid("msg"), name: form.name.trim(), email: form.email.trim(), topic: `Enquiry to ${o.name}`, message: form.message.trim(), at: nowIso() });
                },
                undefined,
                { to: "ngo", title: "New public enquiry", body: `A visitor sent a message to ${o.name}.`, section: "enquiries" },
              );
              setOpen(false);
              setForm({ name: "", email: "", message: "" });
              setTried(false);
              toast.success(t("Message sent through the portal"));
            }}
          >
            <DialogHeader>
              <DialogTitle>{t("Contact this organisation")}</DialogTitle>
              <DialogDescription>{t("Messages go through the portal. The organisation's private email and phone are not shown.")}</DialogDescription>
            </DialogHeader>
            <Field label={t("Your name")} htmlFor="c-name" required error={tried && errs.name ? t(errs.name) : undefined}>
              <Input id="c-name" value={form.name} maxLength={100} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </Field>
            <Field label={t("Email")} htmlFor="c-email" required error={tried && errs.email ? t(errs.email) : undefined}>
              <Input id="c-email" type="email" value={form.email} maxLength={200} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </Field>
            <Field label={t("Message")} htmlFor="c-msg" required error={tried && errs.message ? t(errs.message) : undefined}>
              <Textarea id="c-msg" value={form.message} maxLength={1000} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </Field>
            <Notice>{t("Do not include personal details of beneficiaries in your message.")}</Notice>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                {t("Cancel")}
              </Button>
              <Button type="submit">{t("Send message")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
