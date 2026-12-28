import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Empty, Field, PageIntro } from "@/components/site/kit";
import { CaseTimeline } from "@/components/site/case-timeline";
import { useDb } from "@/data/store";
import { useT } from "@/i18n";

export const Route = createFileRoute("/track")({
  validateSearch: z.object({ ref: z.string().optional().catch(undefined) }),
  head: () => ({
    meta: [
      { title: "Track my request — ImpactConnect" },
      { name: "description", content: "Check the status of a support request using your reference number." },
      { property: "og:title", content: "Track my request — ImpactConnect" },
      { property: "og:description", content: "Check the status of a support request using your reference number." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Track,
});

function Track() {
  const { ref } = Route.useSearch();
  const navigate = Route.useNavigate();
  const db = useDb();
  const t = useT();
  const [value, setValue] = useState(ref ?? "");
  const found = ref ? db.beneficiaryRequests.find((r) => r.id.toLowerCase() === ref.trim().toLowerCase()) : undefined;
  return (
    <>
      <PageIntro eyebrow={t("Find Support")} title={t("Track my request")} lead={t("Enter the reference number you received when you sent your request.")} />
      <div className="container-page max-w-2xl">
        <form
          className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            navigate({ to: ".", search: value.trim() ? { ref: value.trim().toUpperCase() } : {}, replace: true });
          }}
        >
          <Field label={t("Reference number")} htmlFor="ref" hint={t("Example: REF-70412")}>
            <Input id="ref" value={value} onChange={(e) => setValue(e.target.value)} maxLength={20} autoCapitalize="characters" />
          </Field>
          <Button type="submit" className="mb-[26px] h-11">
            {t("Check status")}
          </Button>
        </form>
        <div className="mt-8">
          {found ? (
            <CaseTimeline request={found} />
          ) : ref ? (
            <Empty
              title={t("We could not find that reference")}
              action={
                <Button asChild variant="outline">
                  <Link to="/contact">{t("Contact us")}</Link>
                </Button>
              }
            >
              {t("Check the number and try again. It starts with REF- followed by five digits.")}
            </Empty>
          ) : null}
        </div>
        {db.session.beneficiaryRefs.length ? (
          <div className="mt-10">
            <h2 className="t-headline">{t("References used on this device")}</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {db.session.beneficiaryRefs.map((r) => (
                <Button key={r} asChild variant="secondary" size="sm">
                  <Link to="/track" search={{ ref: r }} onClick={() => setValue(r)}>
                    {r}
                  </Link>
                </Button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}
