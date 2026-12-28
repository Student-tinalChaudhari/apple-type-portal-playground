import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Notice, PageIntro, LIMITS } from "@/components/site/kit";
import { STEPS } from "@/data/content";
import { seo } from "@/lib/seo";
import { useT } from "@/i18n";

export const Route = createFileRoute("/how-it-works")({
  head: () => seo("How it works", "The ImpactConnect lifecycle: identify a need, review, publish, discover, partner, monitor and share impact."),
  component: How,
});

const WHO: Record<string, { who: string; to: "/find-support" | "/register/$kind" | "/projects" | "/rfps" | "/organisations"; kind?: string; cta: string }> = {
  identify: { who: "Communities and local organisations", to: "/find-support", cta: "Find Support" },
  review: { who: "Organisations and platform reviewers", to: "/register/$kind", kind: "ngo", cta: "Register as NGO / IA" },
  publish: { who: "Organisations and platform reviewers", to: "/organisations", cta: "Organisations" },
  discover: { who: "Companies and donors", to: "/projects", cta: "Explore Projects" },
  partner: { who: "Companies and organisations", to: "/rfps", cta: "RFPs" },
  monitor: { who: "Organisations and funders", to: "/projects", cta: "Explore Projects" },
  impact: { who: "Everyone", to: "/projects", cta: "Explore Projects" },
};

function How() {
  const t = useT();
  return (
    <>
      <PageIntro eyebrow={t("How it works")} title={t("From a local need to a published impact summary")} lead={t("Seven clear steps. Every step records who did what, and when.")} />
      <div className="container-page max-w-3xl">
        <ol className="grid gap-4">
          {STEPS.map((s, i) => {
            const w = WHO[s.id];
            return (
              <li key={s.id} id={s.id} className="scroll-mt-24 rounded-3xl bg-surface p-6 target:ring-2 target:ring-primary">
                <p className="t-footnote font-semibold tabular-nums text-primary">
                  {t("Step")} {i + 1}
                </p>
                <h2 className="mt-1 t-title2">{t(s.title)}</h2>
                <p className="mt-2 t-body text-muted-foreground">{t(s.body)}</p>
                {w ? (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="t-footnote text-muted-foreground">
                      {t("Who is involved")}: {t(w.who)}
                    </p>
                    <Button asChild variant="outline" size="sm">
                      <Link to={w.to} {...(w.kind ? { params: { kind: w.kind } } : {})}>
                        {t(w.cta)}
                      </Link>
                    </Button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
        <Notice className="mt-8" title={t(LIMITS.funding)}>
          {t(LIMITS.diligence)} {t(LIMITS.funds)}
        </Notice>
      </div>
    </>
  );
}
