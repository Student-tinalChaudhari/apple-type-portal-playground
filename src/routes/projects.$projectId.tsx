import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/site/kit";
import { ProjectDetail } from "@/components/site/project-detail";
import { useDb, useReady } from "@/data/store";
import { isPublicProject } from "@/lib/rules";
import { useT } from "@/i18n";

export const Route = createFileRoute("/projects/$projectId")({
  validateSearch: z.object({ tab: z.string().optional().catch(undefined) }),
  head: () => ({
    meta: [
      { title: "Project details — ImpactConnect" },
      { name: "description", content: "Local need, objectives, budget, milestones, outcomes and evidence for a social-impact project in Jalgaon District." },
      { property: "og:title", content: "Project details — ImpactConnect" },
      { property: "og:description", content: "Need, budget, milestones, outcomes and evidence for a project in Jalgaon District." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProjectPage,
});

function ProjectPage() {
  const { projectId } = Route.useParams();
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  const db = useDb();
  const ready = useReady();
  const t = useT();
  const p = db.projects.find((x) => x.id === projectId);
  const role = db.session.role;
  const allowed = p && (isPublicProject(p) || role === "admin" || (role === "ngo" && p.orgId === db.session.orgId));

  if (!p && !ready) return <div className="container-page py-24" aria-busy />;
  if (!p || !allowed) {
    return (
      <div className="container-page py-24">
        <Empty
          title={t("This project is not publicly available")}
          action={
            <Button asChild>
              <Link to="/projects">{t("Explore Projects")}</Link>
            </Button>
          }
        >
          {t("It may be under review, archived, or the link may be incorrect.")}
        </Empty>
      </div>
    );
  }
  return <ProjectDetail project={p} tab={tab ?? "overview"} onTab={(x) => navigate({ to: ".", search: { tab: x }, replace: true, resetScroll: false })} />;
}
