import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/site/kit";
import { DashboardShell } from "@/dashboard/shell";
import { ROLE_META, isDashRole } from "@/dashboard/nav";
import { SECTIONS } from "@/dashboard/registry";
import { seo } from "@/lib/seo";
import { useT } from "@/i18n";

export const Route = createFileRoute("/dashboard/$role/$section")({
  validateSearch: z.object({
    id: z.string().optional().catch(undefined),
    view: z.string().optional().catch(undefined),
    tab: z.string().optional().catch(undefined),
  }),
  head: () => ({ meta: [...seo("Dashboard", "Your ImpactConnect workspace.").meta, { name: "robots", content: "noindex" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { role, section } = Route.useParams();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const t = useT();
  const View = isDashRole(role) ? SECTIONS[role][section] : undefined;
  if (!isDashRole(role) || !View) {
    return (
      <div className="container-page py-24">
        <Empty
          title={t("This screen does not exist")}
          action={
            <Button asChild>
              <Link to="/sitemap">{t("Sitemap")}</Link>
            </Button>
          }
        >
          {isDashRole(role) ? t(ROLE_META[role].label) : null}
        </Empty>
      </div>
    );
  }
  return (
    <DashboardShell role={role} section={section}>
      <View role={role} search={search} go={(next) => navigate({ to: ".", search: next, resetScroll: true })} />
    </DashboardShell>
  );
}
