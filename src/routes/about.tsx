import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { DocPage } from "@/components/site/prose";
import { Notice } from "@/components/site/kit";
import { seo } from "@/lib/seo";
import { useT } from "@/i18n";

export const Route = createFileRoute("/about")({
  head: () => seo("About", "ImpactConnect is a Jalgaon-focused coordination platform connecting communities, NGOs, donors and corporate CSR teams."),
  component: About,
});

const SECTIONS = [
  { h: "Our vision", p: ["To make credible social-impact opportunities in Jalgaon visible, understandable and easier to support, by connecting community needs, capable implementing organisations, responsible donors and corporate CSR partners through one trusted digital workflow."] },
  { h: "Why Jalgaon", p: ["Jalgaon is an agricultural and commercial district in North Maharashtra with 15 talukas and a wide rural and urban footprint. The pilot starts here so that onboarding, language and field checks can be done locally and well."] },
  {
    h: "Our principles",
    li: [
      "Trust before scale: organisation documents are reviewed before a review label is shown.",
      "Beneficiary dignity: we collect the minimum information and never publish sensitive data.",
      "Evidence over claims: projects define baselines, targets and sources of evidence.",
      "Separate funding paths: corporate CSR partnerships and individual donations are kept apart.",
      "Local-first simplicity: familiar language, short forms, mobile layouts and a human fallback.",
      "Transparent limitations: listing does not guarantee funding, and companies do their own due diligence.",
    ],
  },
  {
    h: "What ImpactConnect is not",
    li: [
      "Not a bank, payment service or custodian of CSR funds.",
      "Not a government accreditation or legal certification.",
      "Not a provider of legal, tax, audit or CSR-eligibility opinions.",
      "Not a replacement for the National CSR Exchange Portal or other national platforms.",
    ],
  },
  { h: "Who is behind it", p: ["ImpactConnect is a college project built by a twelve-member team as a product concept and controlled district pilot. Everything shown in this prototype is sample data."] },
] as const;

function About() {
  const t = useT();
  return (
    <DocPage eyebrow="About" title="A local coordination layer for social impact" lead="Hyperlocal, trust-led and built for Jalgaon District." sections={SECTIONS}>
      <Notice title={t("Positioning")}>{t("ImpactConnect complements national platforms with deeper local onboarding, Marathi-first usability, beneficiary feedback routes and simpler reporting for small organisations.")}</Notice>
      <div className="mt-6 flex flex-wrap gap-2.5">
        <Button asChild size="lg">
          <Link to="/how-it-works">{t("How it works")}</Link>
        </Button>
        <Button asChild size="lg" variant="secondary">
          <Link to="/contact">{t("Contact")}</Link>
        </Button>
      </div>
    </DocPage>
  );
}
