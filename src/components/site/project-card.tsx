import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { CalendarDays, MapPin, Users } from "lucide-react";
import type { Project } from "@/data/types";
import { budgetBand } from "@/lib/rules";
import { themeImage } from "@/lib/themes";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";
import { ReviewLabels, StatusBadge, useLookups } from "./kit";

export function ProjectCard({
  project: p,
  list,
  onFilter,
  actions,
  priority,
}: {
  project: Project;
  list?: boolean;
  onFilter?: (key: "theme" | "taluka", value: string) => void;
  actions?: ReactNode;
  priority?: boolean;
}) {
  const t = useT();
  const { org, themeShort } = useLookups();
  const o = org(p.orgId);
  const img = themeImage(p.theme);
  const chip =
    "cursor-pointer rounded-full bg-secondary px-2.5 py-1 t-caption font-medium transition-colors hover:bg-border";
  return (
    <article
      className={cn(
        "group flex overflow-hidden rounded-3xl border border-border bg-card transition-shadow duration-300 hover:shadow-soft",
        list ? "flex-col sm:flex-row" : "flex-col",
      )}
    >
      <Link
        to="/projects/$projectId"
        params={{ projectId: p.id }}
        className={cn("block shrink-0 overflow-hidden bg-secondary", list ? "sm:w-64" : "")}
        tabIndex={-1}
        aria-hidden
      >
        <img
          src={img.url}
          alt=""
          loading={priority ? "eager" : "lazy"}
          width={1200}
          height={800}
          className={cn("w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]", list ? "aspect-[3/2] sm:h-full" : "aspect-[3/2]")}
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={p.status} />
          {onFilter ? (
            <button type="button" className={chip} onClick={() => onFilter("theme", p.theme)}>
              {themeShort(p.theme)}
            </button>
          ) : (
            <Link to="/projects" search={{ theme: p.theme }} className={chip}>
              {themeShort(p.theme)}
            </Link>
          )}
        </div>
        <h3 className="mt-3 t-title3 text-balance">
          <Link to="/projects/$projectId" params={{ projectId: p.id }} className="hover:text-primary">
            {p.title}
          </Link>
        </h3>
        {o ? (
          <p className="mt-1 t-subhead text-muted-foreground">
            <Link to="/organisations/$orgId" params={{ orgId: o.id }} className="hover:text-primary hover:underline">
              {o.name}
            </Link>
          </p>
        ) : null}
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 t-footnote text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <MapPin className="size-3.5 shrink-0" aria-hidden />
            <dt className="sr-only">{t("Taluka")}</dt>
            <dd>
              {onFilter ? (
                <button type="button" className="cursor-pointer hover:text-primary hover:underline" onClick={() => onFilter("taluka", p.taluka)}>
                  {p.taluka}
                </button>
              ) : (
                <Link to="/projects" search={{ taluka: p.taluka }} className="hover:text-primary hover:underline">
                  {p.taluka}
                </Link>
              )}
            </dd>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="size-3.5 shrink-0" aria-hidden />
            <dt className="sr-only">{t("Target group")}</dt>
            <dd className="truncate">
              {t(p.targetGroup)} · {p.beneficiaries.toLocaleString("en-IN")}
            </dd>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-foreground" aria-hidden>
              ₹
            </span>
            <dt className="sr-only">{t("Requested budget")}</dt>
            <dd>{t(budgetBand(p.budget.requested))}</dd>
          </div>
          <div className="flex items-center gap-1.5">
            <CalendarDays className="size-3.5 shrink-0" aria-hidden />
            <dt className="sr-only">{t("Duration")}</dt>
            <dd>
              {p.durationMonths} {t("months")}
            </dd>
          </div>
        </dl>
        <div className="mt-4 flex flex-1 flex-wrap items-end justify-between gap-3">
          {o ? <ReviewLabels docsReviewed={o.docsReviewed} fieldVisit={o.fieldVisit} /> : <span />}
          {actions}
        </div>
      </div>
    </article>
  );
}
