import { createFileRoute, Link } from "@tanstack/react-router";
import { PageIntro } from "@/components/site/kit";
import { DASH_ROLES, ROLE_META } from "@/dashboard/nav";
import { seo } from "@/lib/seo";
import { useT } from "@/i18n";

export const Route = createFileRoute("/sitemap")({
  head: () => seo("Sitemap", "Every screen in the ImpactConnect portal, as a working link."),
  component: Sitemap,
});

const PUBLIC = [
  ["/", "Home"],
  ["/projects", "Explore Projects"],
  ["/organisations", "Organisations"],
  ["/find-support", "Find Support"],
  ["/track", "Track my request"],
  ["/feedback", "Feedback and concerns"],
  ["/rfps", "RFPs"],
  ["/about", "About"],
  ["/how-it-works", "How it works"],
  ["/faqs", "FAQs"],
  ["/glossary", "Glossary"],
  ["/contact", "Contact"],
  ["/privacy", "Privacy notice"],
  ["/terms", "Terms"],
  ["/disclaimer", "Disclaimer"],
  ["/sign-in", "Sign in"],
  ["/forgot-password", "Forgot password"],
] as const;

function Sitemap() {
  const t = useT();
  const link = "t-subhead text-primary hover:underline";
  return (
    <>
      <PageIntro eyebrow={t("Reference")} title={t("Sitemap")} lead={t("Every screen in the portal. Dashboard screens open after you choose that role on the Sign in page.")} />
      <div className="container-page grid gap-10 md:grid-cols-2 lg:grid-cols-3">
        <section>
          <h2 className="t-headline">{t("Public pages")}</h2>
          <ul className="mt-3 grid gap-2">
            {PUBLIC.map(([to, label]) => (
              <li key={to}>
                <Link to={to} className={link}>
                  {t(label)}
                </Link>
              </li>
            ))}
            {(["ngo", "company", "donor"] as const).map((k) => (
              <li key={k}>
                <Link to="/register/$kind" params={{ kind: k }} className={link}>
                  {t("Register")}: {t(ROLE_META[k].label)}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/projects/$projectId" params={{ projectId: "prj-001" }} className={link}>
                {t("Project detail (example)")}
              </Link>
            </li>
            <li>
              <Link to="/organisations/$orgId" params={{ orgId: "org-1" }} className={link}>
                {t("Organisation profile (example)")}
              </Link>
            </li>
            <li>
              <Link to="/rfps/$rfpId" params={{ rfpId: "rfp-001" }} className={link}>
                {t("RFP detail (example)")}
              </Link>
            </li>
          </ul>
        </section>
        {DASH_ROLES.map((r) => (
          <section key={r}>
            <h2 className="t-headline">
              {t(ROLE_META[r].label)} {t("dashboard")}
            </h2>
            <ul className="mt-3 grid gap-2">
              {ROLE_META[r].sections.map((s) => (
                <li key={s.slug}>
                  <Link to="/dashboard/$role/$section" params={{ role: r, section: s.slug }} className={link}>
                    {t(s.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
