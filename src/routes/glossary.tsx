import { createFileRoute } from "@tanstack/react-router";
import { PageIntro } from "@/components/site/kit";
import { GLOSSARY } from "@/data/content";
import { seo } from "@/lib/seo";
import { useT } from "@/i18n";

export const Route = createFileRoute("/glossary")({
  head: () => seo("Glossary", "Plain-language meanings of CSR, implementing agency, CSR-1, CIN, RFP, RFF, output, outcome and due diligence."),
  component: Glossary,
});

function Glossary() {
  const t = useT();
  return (
    <>
      <PageIntro eyebrow={t("Reference")} title={t("Glossary")} lead={t("Terms used across ImpactConnect, in plain language.")} />
      <dl className="container-page grid max-w-3xl gap-3">
        {GLOSSARY.map(([term, def]) => (
          <div key={term} className="rounded-2xl bg-surface p-5">
            <dt className="t-headline">{t(term)}</dt>
            <dd className="mt-1 t-body text-muted-foreground">{t(def)}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
