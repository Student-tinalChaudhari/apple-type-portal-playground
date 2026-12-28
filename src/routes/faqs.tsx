import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Empty, PageIntro } from "@/components/site/kit";
import { FAQS } from "@/data/content";
import { seo } from "@/lib/seo";
import { useT } from "@/i18n";

export const Route = createFileRoute("/faqs")({
  head: () => seo("FAQs", "Answers about funding, review labels, pledges, receipts, privacy and how to use ImpactConnect."),
  component: Faqs,
});

function Faqs() {
  const t = useT();
  const [q, setQ] = useState("");
  const list = FAQS.filter((f) => `${t(f.q)} ${t(f.a)}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageIntro eyebrow={t("Help")} title={t("Frequently asked questions")} />
      <div className="container-page max-w-3xl">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input type="search" className="pl-10" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search questions")} aria-label={t("Search questions")} />
        </div>
        {list.length ? (
          <Accordion type="multiple" className="mt-4">
            {list.map((f) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger className="text-left t-headline">{t(f.q)}</AccordionTrigger>
                <AccordionContent className="t-body text-muted-foreground">{t(f.a)}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          <div className="mt-6">
            <Empty title={t("No matching question")}>{t("Try different words, or send us your question.")}</Empty>
          </div>
        )}
        <div className="mt-8 flex flex-wrap gap-2.5">
          <Button asChild>
            <Link to="/contact">{t("Contact us")}</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link to="/glossary">{t("Glossary")}</Link>
          </Button>
        </div>
      </div>
    </>
  );
}
