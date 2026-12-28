import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageIntro, Notice, LIMITS } from "@/components/site/kit";
import { ProjectExplorer } from "@/components/site/project-explorer";
import { toggleSave } from "@/data/actions";
import { useDb } from "@/data/store";
import { useT } from "@/i18n";

const search = z.object({
  q: z.string().optional().catch(undefined),
  taluka: z.string().optional().catch(undefined),
  theme: z.string().optional().catch(undefined),
  budget: z.string().optional().catch(undefined),
  duration: z.string().optional().catch(undefined),
  status: z.string().optional().catch(undefined),
  group: z.string().optional().catch(undefined),
  review: z.string().optional().catch(undefined),
  sort: z.string().optional().catch(undefined),
  view: z.string().optional().catch(undefined),
  page: z.number().optional().catch(undefined),
});

export const Route = createFileRoute("/projects/")({
  validateSearch: search,
  head: () => ({
    meta: [
      { title: "Explore Projects — ImpactConnect" },
      { name: "description", content: "Browse reviewed social-impact projects in Jalgaon District by taluka, theme, budget, duration and status." },
      { property: "og:title", content: "Explore Projects — ImpactConnect" },
      { property: "og:description", content: "Browse reviewed social-impact projects in Jalgaon District by taluka, theme, budget and status." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Projects,
});

function Projects() {
  const filters = Route.useSearch();
  const navigate = Route.useNavigate();
  const db = useDb();
  const t = useT();
  return (
    <>
      <PageIntro
        eyebrow={t("Jalgaon District")}
        title={t("Explore Projects")}
        lead={t("Reviewed projects from local organisations. Filter by taluka, theme, budget and more.")}
      />
      <div className="container-page">
        <ProjectExplorer
          filters={filters}
          onChange={(patch, reset) =>
            navigate({ to: ".", search: (prev) => (reset ? { view: prev.view } : { ...prev, ...patch }), replace: true, resetScroll: false })
          }
          cardActions={(p) => {
            const saved = db.saved.includes(p.id);
            return (
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={saved ? t("Remove from saved") : t("Save project")}
                aria-pressed={saved}
                onClick={() => toast.success(toggleSave(p.id) ? t("Saved to your list") : t("Removed from saved"))}
              >
                {saved ? <BookmarkCheck className="text-primary" /> : <Bookmark />}
              </Button>
            );
          }}
        />
        <Notice className="mt-10" title={t(LIMITS.funding)}>
          {t(LIMITS.diligence)} {t(LIMITS.funds)}
        </Notice>
      </div>
    </>
  );
}
