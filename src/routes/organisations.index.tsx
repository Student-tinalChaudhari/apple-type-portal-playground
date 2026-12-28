import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { MapPin, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Chip, Empty, PageIntro, Pick, ReviewLabels, StatusBadge, useLookups } from "@/components/site/kit";
import { isPublicProject } from "@/lib/rules";
import { useT } from "@/i18n";

export const Route = createFileRoute("/organisations/")({
  validateSearch: z.object({
    q: z.string().optional().catch(undefined),
    taluka: z.string().optional().catch(undefined),
    theme: z.string().optional().catch(undefined),
  }),
  head: () => ({
    meta: [
      { title: "Organisation Directory — ImpactConnect" },
      { name: "description", content: "NGOs and implementing agencies working in Jalgaon District, with review status, themes and operating talukas." },
      { property: "og:title", content: "Organisation Directory — ImpactConnect" },
      { property: "og:description", content: "NGOs and implementing agencies working in Jalgaon District, with review status and themes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Orgs,
});

function Orgs() {
  const f = Route.useSearch();
  const navigate = Route.useNavigate();
  const { db, themeShort } = useLookups();
  const t = useT();
  const set = (patch: Partial<typeof f>) => navigate({ to: ".", search: (p) => ({ ...p, ...patch }), replace: true, resetScroll: false });
  const q = (f.q ?? "").toLowerCase();
  const list = db.orgs.filter(
    (o) =>
      (o.status === "Reviewed for Listing" || o.status === "Review Update Required") &&
      (!q || `${o.name} ${o.taluka} ${o.about}`.toLowerCase().includes(q)) &&
      (!f.taluka || o.talukas.includes(f.taluka)) &&
      (!f.theme || o.themes.includes(f.theme)),
  );
  const any = f.q || f.taluka || f.theme;
  return (
    <>
      <PageIntro eyebrow={t("Directory")} title={t("Organisations")} lead={t("Implementing organisations whose profiles have been reviewed for listing on ImpactConnect.")} />
      <div className="container-page">
        <div className="grid gap-2 md:grid-cols-[minmax(0,1fr)_220px_240px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input type="search" className="pl-10" value={f.q ?? ""} onChange={(e) => set({ q: e.target.value || undefined })} placeholder={t("Search organisations")} aria-label={t("Search organisations")} />
          </div>
          <Pick value={f.taluka ?? ""} onChange={(v) => set({ taluka: v || undefined })} options={db.talukas} all="All talukas" label={t("Taluka")} />
          <Pick value={f.theme ?? ""} onChange={(v) => set({ theme: v || undefined })} options={db.themes.map((x) => ({ value: x.id, label: x.short }))} all="All themes" label={t("Theme")} />
        </div>
        <p className="mt-5 t-subhead text-muted-foreground" aria-live="polite">
          {list.length} {t("organisations")}
        </p>
        {list.length === 0 ? (
          <div className="mt-5">
            <Empty
              title={t("No organisations match")}
              action={
                any ? (
                  <Button variant="outline" onClick={() => navigate({ to: ".", search: {}, replace: true })}>
                    {t("Clear all filters")}
                  </Button>
                ) : undefined
              }
            >
              {t("Try another taluka or theme.")}
            </Empty>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {list.map((o) => {
              const count = db.projects.filter((p) => p.orgId === o.id && isPublicProject(p)).length;
              return (
                <Link key={o.id} to="/organisations/$orgId" params={{ orgId: o.id }} className="flex flex-col rounded-3xl border border-border p-6 transition-shadow hover:shadow-soft">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={o.status} />
                    <ReviewLabels docsReviewed={o.docsReviewed} fieldVisit={o.fieldVisit} />
                  </div>
                  <h2 className="mt-3 t-title3">{o.name}</h2>
                  <p className="mt-1 flex items-center gap-1.5 t-footnote text-muted-foreground">
                    <MapPin className="size-3.5" aria-hidden /> {o.taluka} · {t(o.entityType)}
                  </p>
                  <p className="mt-3 line-clamp-2 flex-1 t-subhead text-muted-foreground">{o.about}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-1.5">
                    {o.themes.map((x) => (
                      <Chip key={x}>{themeShort(x)}</Chip>
                    ))}
                    <span className="ml-auto t-footnote text-muted-foreground">
                      {count} {t("public projects")}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
