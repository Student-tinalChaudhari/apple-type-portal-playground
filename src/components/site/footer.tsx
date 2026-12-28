import { Link } from "@tanstack/react-router";
import { useT } from "@/i18n";
import { LangSwitch } from "./header";
import { LogoMark } from "./logo";

const COLS = [
  {
    title: "Discover",
    links: [
      { to: "/projects", label: "Explore Projects" },
      { to: "/organisations", label: "Organisations" },
      { to: "/rfps", label: "RFPs" },
      { to: "/find-support", label: "Find Support" },
      { to: "/track", label: "Track my request" },
    ],
  },
  {
    title: "ImpactConnect",
    links: [
      { to: "/about", label: "About" },
      { to: "/how-it-works", label: "How it works" },
      { to: "/faqs", label: "FAQs" },
      { to: "/glossary", label: "Glossary" },
      { to: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Trust and privacy",
    links: [
      { to: "/privacy", label: "Privacy notice" },
      { to: "/terms", label: "Terms" },
      { to: "/disclaimer", label: "Disclaimer" },
      { to: "/feedback", label: "Report a concern" },
      { to: "/sitemap", label: "Sitemap" },
    ],
  },
] as const;

export function SiteFooter() {
  const t = useT();
  return (
    <footer className="no-print mt-24 border-t border-border bg-surface">
      <div className="container-page py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link to="/" className="flex items-center gap-2">
              <LogoMark className="size-7" />
              <span className="t-headline">ImpactConnect</span>
            </Link>
            <p className="mt-3 max-w-xs t-footnote text-muted-foreground">
              {t("A Jalgaon-focused coordination platform for social-impact projects. Listing does not guarantee funding. ImpactConnect does not hold or route funds.")}
            </p>
            <LangSwitch className="mt-4" />
          </div>
          {COLS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <p className="t-footnote font-semibold">{t(c.title)}</p>
              <ul className="mt-3 grid gap-2.5">
                {c.links.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="t-footnote text-muted-foreground hover:text-foreground hover:underline">
                      {t(l.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-10 border-t border-border pt-6 t-caption text-muted-foreground">
          {t("College project prototype for a controlled pilot in Jalgaon District, Maharashtra. All organisations, people and figures shown are sample data.")}
        </p>
      </div>
    </footer>
  );
}
