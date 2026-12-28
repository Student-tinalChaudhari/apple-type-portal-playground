import type { ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { setRole, useDb, useReady } from "@/data/store";
import { canOpenDashboard } from "@/lib/rules";
import { useT } from "@/i18n";
import { ROLE_META, type DashRole } from "./nav";

export function DashboardShell({ role, section, children }: { role: DashRole; section: string; children: ReactNode }) {
  const db = useDb();
  const ready = useReady();
  const t = useT();
  const navigate = useNavigate();
  const meta = ROLE_META[role];

  if (!ready) {
    return (
      <div className="container-page py-10" aria-busy>
        <div className="h-9 w-64 animate-pulse rounded-full bg-secondary" />
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-3xl bg-secondary" />
          ))}
        </div>
      </div>
    );
  }

  if (!canOpenDashboard(db.session.role, role)) {
    return (
      <div className="container-page max-w-xl py-20 text-center">
        <Lock className="mx-auto size-10 text-muted-foreground" aria-hidden />
        <h1 className="mt-4 t-large">{t("Access restricted")}</h1>
        <p className="mt-2 t-body text-muted-foreground">
          {t("This area is only for")} {t(meta.label)}. {t("Sign in with that role to continue.")}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Button
            size="lg"
            onClick={() => {
              setRole(role);
              navigate({ to: "/dashboard/$role/$section", params: { role, section } });
            }}
          >
            {t("Continue as")} {t(meta.short)} ({t("demo")})
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link to="/sign-in">{t("Sign in")}</Link>
          </Button>
        </div>
      </div>
    );
  }

  const unread = db.notifications.filter((n) => n.to === role && !n.read).length;
  return (
    <div className="container-page grid gap-6 py-6 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-10 lg:py-10">
      <aside className="no-print min-w-0">
        <p className="hidden px-3 t-caption font-semibold uppercase tracking-wide text-muted-foreground lg:block">{t(meta.label)}</p>
        <nav aria-label={t("Dashboard")} className="-mx-5 flex gap-1.5 overflow-x-auto px-5 pb-1 lg:sticky lg:top-20 lg:mx-0 lg:mt-3 lg:grid lg:gap-0.5 lg:overflow-visible lg:px-0">
          {meta.sections.map((s) => (
            <Link
              key={s.slug}
              to="/dashboard/$role/$section"
              params={{ role, section: s.slug }}
              className="flex shrink-0 items-center justify-between gap-2 whitespace-nowrap rounded-full bg-secondary px-3.5 py-2 t-footnote font-medium text-muted-foreground transition-colors hover:text-foreground lg:rounded-xl lg:bg-transparent lg:t-subhead lg:hover:bg-secondary"
              activeProps={{ className: "!bg-accent !text-primary" }}
            >
              {t(s.label)}
              {s.slug === "notifications" && unread ? <span className="rounded-full bg-primary px-1.5 t-caption text-primary-foreground">{unread}</span> : null}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
