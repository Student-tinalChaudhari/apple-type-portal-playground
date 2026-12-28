import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Building2, HandHeart, HeartHandshake, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Notice, LIMITS } from "@/components/site/kit";
import { ProjectCard } from "@/components/site/project-card";
import { useDb } from "@/data/store";
import { FAQS, STEPS } from "@/data/content";
import { publicProjects } from "@/lib/rules";
import { themeImage } from "@/lib/themes";
import { useT } from "@/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ImpactConnect — CSR & Social Impact Portal for Jalgaon" },
      { name: "description", content: "Find, support and monitor credible social-impact projects in Jalgaon District. For communities, NGOs, donors and corporate CSR teams." },
      { property: "og:title", content: "ImpactConnect — CSR & Social Impact Portal for Jalgaon" },
      { property: "og:description", content: "Find, support and monitor credible social-impact projects in Jalgaon District." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const SERVES = [
  { Icon: Users, title: "Communities and beneficiaries", body: "Find local services by need and location, ask for a referral and share feedback safely.", cta: "Find Support", to: "/find-support" as const },
  { Icon: HeartHandshake, title: "NGOs and implementing agencies", body: "Build one reusable profile, publish structured projects and report progress in one place.", cta: "Register as NGO / IA", to: "/register/$kind" as const, kind: "ngo" },
  { Icon: Building2, title: "Companies and CSR teams", body: "Search by taluka and theme, compare proposals, shortlist partners and issue RFPs.", cta: "Register as Company", to: "/register/$kind" as const, kind: "company" },
  { Icon: HandHeart, title: "Individual donors", body: "See what a contribution supports, record a pledge and follow approved updates.", cta: "Support a Project", to: "/projects" as const },
];

function Home() {
  const db = useDb();
  const t = useT();
  const pub = publicProjects(db);
  const featured = pub.filter((p) => p.status === "Published").slice(0, 3);
  const reviewed = db.orgs.filter((o) => o.status === "Reviewed for Listing").length;
  const talukas = new Set(pub.map((p) => p.taluka)).size;

  return (
    <>
      <section className="container-page pt-14 text-center md:pt-24">
        <p className="t-subhead font-semibold text-primary">{t("Jalgaon District pilot · Maharashtra")}</p>
        <h1 className="mx-auto mt-3 max-w-4xl t-hero text-balance">{t("Local needs. Credible projects. The right partners.")}</h1>
        <p className="mx-auto mt-5 max-w-2xl t-title3 font-normal text-muted-foreground text-pretty">
          {t("ImpactConnect helps social needs in Jalgaon become structured, discoverable and monitorable projects, and helps donors and CSR teams find them.")}
        </p>
        <div className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-2.5">
          <Button asChild size="lg">
            <Link to="/projects">{t("Explore Projects")}</Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link to="/find-support">{t("Find Support")}</Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link to="/projects" search={{ status: "Published" }}>
              {t("Support a Project")}
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/register/$kind" params={{ kind: "ngo" }}>
              {t("NGO / IA Register")}
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/register/$kind" params={{ kind: "company" }}>
              {t("Company / CSR Register")}
            </Link>
          </Button>
        </div>
      </section>

      <section className="container-page mt-14" aria-label={t("Themes")}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {db.themes.map((th, i) => {
            const img = themeImage(th.id);
            return (
              <Link
                key={th.id}
                to="/projects"
                search={{ theme: th.id }}
                className="group relative overflow-hidden rounded-3xl bg-secondary"
              >
                <img
                  src={img.url}
                  alt={img.alt}
                  width={1200}
                  height={800}
                  loading={i < 3 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : "auto"}
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] md:aspect-[3/2]"
                />
                <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 glass md:inset-x-4 md:bottom-4">
                  <span className="min-w-0 t-subhead font-semibold md:t-headline">{t(th.short)}</span>
                  <ArrowRight className="size-4 shrink-0 text-primary" aria-hidden />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="container-page mt-24">
        <h2 className="t-large">{t("Who it serves")}</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SERVES.map((s) => (
            <Link
              key={s.title}
              to={s.to}
              {...(s.kind ? { params: { kind: s.kind } } : {})}
              className="group flex flex-col rounded-3xl bg-surface p-6 transition-colors hover:bg-secondary"
            >
              <s.Icon className="size-7 text-primary" aria-hidden />
              <h3 className="mt-5 t-title3">{t(s.title)}</h3>
              <p className="mt-2 flex-1 t-subhead text-muted-foreground">{t(s.body)}</p>
              <span className="mt-5 inline-flex items-center gap-1 t-subhead font-medium text-primary">
                {t(s.cta)} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-24 bg-surface py-20">
        <div className="container-page">
          <h2 className="t-large">{t("How it works")}</h2>
          <p className="mt-2 max-w-2xl t-body text-muted-foreground">{t("One clear lifecycle, from a local need to a published impact summary.")}</p>
          <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.id}>
                <Link to="/how-it-works" hash={s.id} className="flex h-full flex-col rounded-3xl bg-background p-5 transition-shadow hover:shadow-soft">
                  <span className="t-footnote font-semibold tabular-nums text-primary">{String(i + 1).padStart(2, "0")}</span>
                  <span className="mt-2 t-headline">{t(s.title)}</span>
                  <span className="mt-1 t-footnote text-muted-foreground">{t(s.body)}</span>
                </Link>
              </li>
            ))}
            <li>
              <Link to="/how-it-works" className="flex h-full items-center justify-between rounded-3xl bg-primary p-5 text-primary-foreground">
                <span className="t-headline">{t("See the full lifecycle")}</span>
                <ArrowRight className="size-5" aria-hidden />
              </Link>
            </li>
          </ol>
        </div>
      </section>

      <section className="container-page mt-24">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="t-large">{t("Featured projects")}</h2>
          <Link to="/projects" className="inline-flex items-center gap-1 t-callout font-medium text-primary hover:underline">
            {t("See all projects")} <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      </section>

      <section className="container-page mt-24" aria-label={t("Pilot in numbers")}>
        <dl className="grid grid-cols-2 gap-4 rounded-3xl bg-surface p-6 md:grid-cols-4 md:p-10">
          {[
            { v: pub.length, l: "Public projects", to: "/projects" as const },
            { v: reviewed, l: "Organisations reviewed for listing", to: "/organisations" as const },
            { v: `${talukas} / ${db.talukas.length}`, l: "Talukas with a project", to: "/projects" as const },
            { v: db.rfps.filter((r) => r.status === "Open").length, l: "Open company RFPs", to: "/rfps" as const },
          ].map((s) => (
            <Link key={s.l} to={s.to} className="rounded-2xl p-3 text-center transition-colors hover:bg-background">
              <dd className="t-hero tabular-nums">{s.v}</dd>
              <dt className="mt-1 t-footnote text-muted-foreground">{t(s.l)}</dt>
            </Link>
          ))}
        </dl>
        <p className="mt-3 text-center t-caption text-muted-foreground">{t("Sample figures from demonstration data.")}</p>
      </section>

      <section className="container-page mt-24">
        <h2 className="t-large">{t("Clear about what we are, and are not")}</h2>
        <div className="mt-8 grid gap-3 md:grid-cols-2">
          <Notice tone="trust" title={t("Documents reviewed, not certified")}>
            {t("Our review labels show what the platform checked. They are not a government accreditation or legal approval.")}
          </Notice>
          <Notice title={t(LIMITS.funding)}>{t("A published project is visible to funders. Each funder decides for itself.")}</Notice>
          <Notice title={t(LIMITS.diligence)}>{t("Platform labels support, and never replace, a company's legal and financial review.")}</Notice>
          <Notice title={t(LIMITS.funds)}>{t("We record interest and pledges only. Contributions go through the recipient organisation's authorised channel.")}</Notice>
        </div>
        <Link to="/disclaimer" className="mt-4 inline-flex items-center gap-1 t-callout font-medium text-primary hover:underline">
          {t("Read the full disclaimer")} <ArrowRight className="size-4" aria-hidden />
        </Link>
      </section>

      <section className="container-page mt-24 max-w-3xl">
        <h2 className="t-large">{t("Common questions")}</h2>
        <Accordion type="single" collapsible className="mt-6">
          {FAQS.slice(0, 4).map((f) => (
            <AccordionItem key={f.q} value={f.q}>
              <AccordionTrigger className="text-left t-headline">{t(f.q)}</AccordionTrigger>
              <AccordionContent className="t-body text-muted-foreground">{t(f.a)}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <Link to="/faqs" className="mt-5 inline-flex items-center gap-1 t-callout font-medium text-primary hover:underline">
          {t("All FAQs")} <ArrowRight className="size-4" aria-hidden />
        </Link>
      </section>
    </>
  );
}
