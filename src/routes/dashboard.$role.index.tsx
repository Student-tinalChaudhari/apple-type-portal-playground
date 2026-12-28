import { createFileRoute, Navigate } from "@tanstack/react-router";
import { ROLE_META, isDashRole } from "@/dashboard/nav";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/dashboard/$role/")({
  head: () => ({ meta: [...seo("Dashboard", "Your ImpactConnect workspace.").meta, { name: "robots", content: "noindex" }] }),
  component: RoleIndex,
});

function RoleIndex() {
  const { role } = Route.useParams();
  if (!isDashRole(role)) return <Navigate to="/sign-in" replace />;
  return <Navigate to="/dashboard/$role/$section" params={{ role, section: ROLE_META[role].home }} replace />;
}
