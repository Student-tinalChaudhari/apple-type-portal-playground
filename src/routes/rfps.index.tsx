import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, MapPin } from "lucide-react";
import { Chip, Empty, Notice, PageIntro, StatusBadge, useLookups, LIMITS } from "@/components/site/kit";
import { fmtDate, inrShort } from "@/lib/format";
import { useT } from "@/i18n";

export const Route = createFileRoute("/rfps/")({
  head: () => ({
    meta: [
      { title: "Company RFPs — ImpactConnect" },
      { name: "description", content: "Requests for Proposal from companies looking for implementing partners in Jalgaon District." },
      { property: "og:title", content: "Company RFPs — ImpactConnect" },
      { property: "og:description", content: "Requests for Proposal from companies looking for implementing partners in Jalgaon District." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Rfps,
});

function Rfps() {
  const { db, themeShort, company } = useLookups();
  const t = useT();
  const list = db.rfps.filter((r) => r.status !== "Draft").sort((a, b) => a.status.localeCompare(b.status) * -1 || a.deadline.localeCompare(b.deadline));
  return (
    <>
      <PageIntro eyebrow={t("Requests for Proposal")} title={t("RFPs from companies")} lead={t("Companies describe what they want to support. Reviewed organisations can respond with a proposal.")} />
      <div className="container-page">
        {list.length === 0 ? (
          <Empty title={t("No open RFPs right now")}>{t("New requests appear here when a company publishes one.")}</Empty>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {list.map((r) => (
              <Link key={r.id} to="/rfps/$rfpId" params={{ rfpId: r.id }} className="flex flex-col rounded-3xl border border-border p-6 transition-shadow hover:shadow-soft">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={r.status} />
                  <Chip>{themeShort(r.theme)}</Chip>
                </div>
                <h2 className="mt-3 t-title3">{r.title}</h2>
                <p className="mt-1 t-subhead text-muted-foreground">{company(r.companyId)?.name}</p>
                <dl className="mt-4 grid gap-2 t-footnote text-muted-foreground sm:grid-cols-3">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="size-3.5 shrink-0" aria-hidden />
                    <dd>{r.talukas.join(", ")}</dd>
                  </div>
                  <div>
                    <dd>
                      {t("Indicative budget")} {inrShort(r.budget)}
                    </dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CalendarDays className="size-3.5 shrink-0" aria-hidden />
                    <dd>
                      {t("Closes")} {fmtDate(r.deadline)}
                    </dd>
                  </div>
                </dl>
              </Link>
            ))}
          </div>
        )}
        <Notice className="mt-10" title={t("Responding to an RFP does not guarantee selection")}>
          {t(LIMITS.diligence)}
        </Notice>
      </div>
    </>
  );
}
