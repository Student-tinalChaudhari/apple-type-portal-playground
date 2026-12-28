import { useMemo, useState, type ReactNode } from "react";
import { LayoutGrid, List, Search, SlidersHorizontal, X } from "lucide-react";
import type { Project } from "@/data/types";
import { useDb } from "@/data/store";
import { BUDGET_BANDS, DURATION_BANDS, MAX_COMPARE, budgetBand, durationBand, publicProjects } from "@/lib/rules";
import { TARGET_GROUPS } from "@/data/seed";
import { inrShort } from "@/lib/format";
import { useT } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Empty, Pick, StatusBadge, useLookups } from "./kit";
import { ProjectCard } from "./project-card";

export interface ProjectFilters {
  q?: string | undefined;
  taluka?: string | undefined;
  theme?: string | undefined;
  budget?: string | undefined;
  duration?: string | undefined;
  status?: string | undefined;
  group?: string | undefined;
  review?: string | undefined;
  sort?: string | undefined;
  view?: string | undefined;
  page?: number | undefined;
}

const PAGE = 9;
const SORTS = [
  { value: "recent", label: "Recently updated" },
  { value: "budget-low", label: "Budget: low to high" },
  { value: "budget-high", label: "Budget: high to low" },
  { value: "duration", label: "Shortest duration" },
  { value: "az", label: "Title A–Z" },
];
const REVIEW = [
  { value: "docs", label: "Documents reviewed" },
  { value: "visit", label: "Field visit completed" },
];

export function filterProjects(all: Project[], f: ProjectFilters, orgFlags: (orgId: string) => { docs: boolean; visit: boolean; name: string }) {
  const q = (f.q ?? "").trim().toLowerCase();
  const out = all.filter((p) => {
    const o = orgFlags(p.orgId);
    if (q && !`${p.title} ${p.village} ${p.taluka} ${p.need} ${o.name}`.toLowerCase().includes(q)) return false;
    if (f.taluka && p.taluka !== f.taluka) return false;
    if (f.theme && p.theme !== f.theme) return false;
    if (f.budget && budgetBand(p.budget.requested) !== f.budget) return false;
    if (f.duration && durationBand(p.durationMonths) !== f.duration) return false;
    if (f.status && p.status !== f.status) return false;
    if (f.group && p.targetGroup !== f.group) return false;
    if (f.review === "docs" && !o.docs) return false;
    if (f.review === "visit" && !o.visit) return false;
    return true;
  });
  const sort = f.sort ?? "recent";
  return out.sort((a, b) =>
    sort === "budget-low"
      ? a.budget.requested - b.budget.requested
      : sort === "budget-high"
        ? b.budget.requested - a.budget.requested
        : sort === "duration"
          ? a.durationMonths - b.durationMonths
          : sort === "az"
            ? a.title.localeCompare(b.title)
            : b.updatedAt.localeCompare(a.updatedAt),
  );
}

export function ProjectExplorer({
  filters: f,
  onChange,
  compare,
  cardActions,
}: {
  filters: ProjectFilters;
  onChange: (patch: ProjectFilters, reset?: boolean) => void;
  compare?: boolean;
  cardActions?: (p: Project) => ReactNode;
}) {
  const db = useDb();
  const t = useT();
  const { themeName, org } = useLookups();
  const [showFilters, setShowFilters] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [comparing, setComparing] = useState(false);

  const results = useMemo(
    () =>
      filterProjects(publicProjects(db), f, (id) => {
        const o = db.orgs.find((x) => x.id === id);
        return { docs: !!o?.docsReviewed, visit: !!o?.fieldVisit, name: o?.name ?? "" };
      }),
    [db, f],
  );
  const pages = Math.max(1, Math.ceil(results.length / PAGE));
  const page = Math.min(Math.max(1, f.page ?? 1), pages);
  const shown = results.slice((page - 1) * PAGE, page * PAGE);
  const set = (patch: ProjectFilters) => onChange({ ...patch, page: undefined });
  const active = [f.q, f.taluka, f.theme, f.budget, f.duration, f.status, f.group, f.review].filter(Boolean).length;
  const list = f.view === "list";
  const pickedProjects = picked.map((id) => db.projects.find((p) => p.id === id)).filter((p): p is Project => !!p);

  return (
    <div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 sm:flex sm:items-center">
        <div className="relative min-w-0 sm:flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            value={f.q ?? ""}
            onChange={(e) => set({ q: e.target.value || undefined })}
            placeholder={t("Search by keyword, village or organisation")}
            aria-label={t("Search projects")}
            className="pl-10"
          />
        </div>
        <Button variant="outline" className="h-11 lg:hidden" onClick={() => setShowFilters((s) => !s)} aria-expanded={showFilters}>
          <SlidersHorizontal /> {t("Filters")}
          {active ? <span className="rounded-full bg-primary px-1.5 t-caption text-primary-foreground">{active}</span> : null}
        </Button>
        <div className="col-span-2 flex items-center gap-2 sm:col-span-1">
          <Pick value={f.sort ?? "recent"} onChange={(v) => set({ sort: v })} options={SORTS} label={t("Sort")} className="sm:w-52" />
          <div className="inline-flex shrink-0 rounded-full bg-secondary p-1" role="group" aria-label={t("View")}>
            {[
              { v: "grid", Icon: LayoutGrid, label: "Grid view" },
              { v: "list", Icon: List, label: "List view" },
            ].map(({ v, Icon, label }) => (
              <button
                key={v}
                type="button"
                aria-label={t(label)}
                aria-pressed={(f.view ?? "grid") === v}
                onClick={() => onChange({ view: v })}
                className={cn(
                  "grid size-9 cursor-pointer place-items-center rounded-full transition-colors",
                  (f.view ?? "grid") === v ? "bg-background shadow-soft" : "text-muted-foreground",
                )}
              >
                <Icon className="size-4" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={cn("mt-3 grid-cols-2 gap-2 md:grid-cols-4 lg:grid lg:grid-cols-7", showFilters ? "grid" : "hidden")}>
        <Pick value={f.taluka ?? ""} onChange={(v) => set({ taluka: v || undefined })} options={db.talukas} all="All talukas" label={t("Taluka")} />
        <Pick value={f.theme ?? ""} onChange={(v) => set({ theme: v || undefined })} options={db.themes.map((x) => ({ value: x.id, label: x.short }))} all="All themes" label={t("Theme")} />
        <Pick value={f.budget ?? ""} onChange={(v) => set({ budget: v || undefined })} options={BUDGET_BANDS} all="Any budget" label={t("Budget band")} />
        <Pick value={f.duration ?? ""} onChange={(v) => set({ duration: v || undefined })} options={DURATION_BANDS} all="Any duration" label={t("Duration")} />
        <Pick value={f.status ?? ""} onChange={(v) => set({ status: v || undefined })} options={["Published", "Active", "Completed"]} all="Any status" label={t("Project status")} />
        <Pick value={f.group ?? ""} onChange={(v) => set({ group: v || undefined })} options={TARGET_GROUPS} all="Any target group" label={t("Target group")} />
        <Pick value={f.review ?? ""} onChange={(v) => set({ review: v || undefined })} options={REVIEW} all="Any review status" label={t("Organisation review status")} />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <p className="t-subhead text-muted-foreground" aria-live="polite">
          {results.length} {results.length === 1 ? t("project") : t("projects")}
          {f.theme ? ` · ${themeName(f.theme)}` : ""}
          {f.taluka ? ` · ${f.taluka}` : ""}
        </p>
        {active ? (
          <Button variant="ghost" size="sm" onClick={() => onChange({}, true)}>
            <X /> {t("Clear all filters")}
          </Button>
        ) : null}
      </div>

      {shown.length === 0 ? (
        <div className="mt-6">
          <Empty
            title={t("No projects match these filters")}
            action={
              <Button variant="outline" onClick={() => onChange({}, true)}>
                {t("Clear all filters")}
              </Button>
            }
          >
            {t("Try a nearby taluka, a wider budget band or remove a filter. New projects appear here once they are reviewed.")}
          </Empty>
        </div>
      ) : (
        <div className={cn("mt-5 grid gap-5", list ? "" : "sm:grid-cols-2 lg:grid-cols-3")}>
          {shown.map((p, i) => (
            <ProjectCard
              key={p.id}
              project={p}
              list={list}
              priority={i < 3}
              onFilter={(k, v) => set({ [k]: v })}
              actions={
                <div className="flex flex-wrap items-center gap-2">
                  {compare ? (
                    <label className="flex cursor-pointer items-center gap-1.5 t-footnote text-muted-foreground">
                      <Checkbox
                        checked={picked.includes(p.id)}
                        disabled={!picked.includes(p.id) && picked.length >= MAX_COMPARE}
                        onCheckedChange={(c) => setPicked((s) => (c ? [...s, p.id] : s.filter((x) => x !== p.id)))}
                      />
                      {t("Compare")}
                    </label>
                  ) : null}
                  {cardActions?.(p)}
                </div>
              }
            />
          ))}
        </div>
      )}

      {pages > 1 ? (
        <nav className="mt-8 flex items-center justify-center gap-1.5" aria-label={t("Pagination")}>
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onChange({ page: page - 1 })}>
            {t("Previous")}
          </Button>
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Button key={n} size="sm" variant={n === page ? "default" : "ghost"} className="w-8 px-0" aria-current={n === page ? "page" : undefined} onClick={() => onChange({ page: n })}>
              {n}
            </Button>
          ))}
          <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => onChange({ page: page + 1 })}>
            {t("Next")}
          </Button>
        </nav>
      ) : null}

      {compare && picked.length > 0 ? (
        <div className="sticky bottom-20 z-20 mx-auto mt-6 flex w-fit max-w-full items-center gap-3 rounded-full border border-border px-4 py-2 shadow-lift glass lg:bottom-6">
          <span className="t-subhead">
            {picked.length} / {MAX_COMPARE} {t("selected")}
          </span>
          <Button size="sm" disabled={picked.length < 2} onClick={() => setComparing(true)}>
            {t("Compare")}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setPicked([])}>
            {t("Clear")}
          </Button>
        </div>
      ) : null}

      <Dialog open={comparing} onOpenChange={setComparing}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>{t("Compare projects")}</DialogTitle>
            <DialogDescription>{t("Side-by-side facts from each published proposal. Platform labels do not replace your own due diligence.")}</DialogDescription>
          </DialogHeader>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] t-subhead">
              <tbody>
                {(
                  [
                    ["Project", (p: Project) => <span className="font-semibold">{p.title}</span>],
                    ["Organisation", (p: Project) => org(p.orgId)?.name ?? "—"],
                    ["Theme", (p: Project) => themeName(p.theme)],
                    ["Location", (p: Project) => `${p.village}, ${p.taluka}`],
                    ["Target group", (p: Project) => `${p.targetGroup} · ${p.beneficiaries.toLocaleString("en-IN")}`],
                    ["Requested budget", (p: Project) => inrShort(p.budget.requested)],
                    ["Duration", (p: Project) => `${p.durationMonths} months`],
                    ["Status", (p: Project) => <StatusBadge status={p.status} />],
                    ["Documents reviewed", (p: Project) => (org(p.orgId)?.docsReviewed ? "Yes" : "No")],
                    ["Field visit completed", (p: Project) => (org(p.orgId)?.fieldVisit ? "Yes" : "No")],
                  ] as [string, (p: Project) => ReactNode][]
                ).map(([label, cell]) => (
                  <tr key={label} className="border-b border-border last:border-0">
                    <th scope="row" className="w-40 py-2.5 pr-3 text-left align-top font-normal text-muted-foreground">
                      {t(label)}
                    </th>
                    {pickedProjects.map((p) => (
                      <td key={p.id} className="py-2.5 pr-3 align-top">
                        {cell(p)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
