import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useDb, useReady } from "@/data/store";
import { ROLE_META, isDashRole } from "@/dashboard/nav";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/dashboard/")({
  head: () => ({ meta: [...seo("Dashboard", "Your ImpactConnect workspace.").meta, { name: "robots", content: "noindex" }] }),
  component: DashboardIndex,
});

function DashboardIndex() {
  const role = useDb().session.role;
  const ready = useReady();
  if (!ready) return <div className="container-page py-24" aria-busy />;
  if (!isDashRole(role)) return <Navigate to="/sign-in" replace />;
  return <Navigate to="/dashboard/$role/$section" params={{ role, section: ROLE_META[role].home }} replace />;
}
