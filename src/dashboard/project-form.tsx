import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Indicator, Project } from "@/data/types";
import { TARGET_GROUPS } from "@/data/seed";
import { mutate, nowIso, uid, useDb } from "@/data/store";
import { inr } from "@/lib/format";
import { useT } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, Notice, Pick, Row } from "@/components/site/kit";
import { Upload } from "@/components/site/upload";
import { cn } from "@/lib/utils";
import { Head, Panel } from "./common";

const STEPS = ["Basics", "Need and plan", "Budget and timeline", "Outputs and outcomes", "Review"];
type Ind = { name: string; kind: "Output" | "Outcome"; target: string; unit: string; source: string };

function initial(p: Project | undefined, inds: Indicator[]) {
  return {
    title: p?.title ?? "",
    theme: p?.theme ?? "",
    taluka: p?.taluka ?? "",
    village: p?.village ?? "",
    targetGroup: p?.targetGroup ?? "",
    beneficiaries: p ? String(p.beneficiaries) : "",
    need: p?.need ?? "",
    objectives: p?.objectives.join("\n") ?? "",
    activities: p?.activities.join("\n") ?? "",
    risks: p?.risks ?? "",
    lines: (p?.budgetLines ?? [{ item: "Programme activities and materials", amount: 0 }, { item: "Field staff and training", amount: 0 }]).map((l) => ({ item: l.item, amount: l.amount ? String(l.amount) : "" })),
    months: p ? String(p.durationMonths) : "",
    start: p?.startDate.slice(0, 10) ?? "",
    inds: (inds.length ? inds.map((i) => ({ name: i.name, kind: i.kind, target: String(i.target), unit: i.unit, source: i.source })) : [{ name: "", kind: "Output", target: "", unit: "", source: "" }]) as Ind[],
    attachment: "",
  };
}
type F = ReturnType<typeof initial>;

function validate(f: F): Record<number, Record<string, string>> {
  const e: Record<number, Record<string, string>> = { 0: {}, 1: {}, 2: {}, 3: {} };
  const s0 = e[0]!, s1 = e[1]!, s2 = e[2]!, s3 = e[3]!;
  if (f.title.trim().length < 8) s0["title"] = "Give the project a clear title (at least 8 characters).";
  if (!f.theme) s0["theme"] = "Choose the primary theme.";
  if (!f.taluka) s0["taluka"] = "Choose the taluka.";
  if (!f.village.trim()) s0["village"] = "Enter the village or ward (a public-safe label).";
  if (!f.targetGroup) s0["targetGroup"] = "Choose the target group.";
  if (!(Number(f.beneficiaries) > 0)) s0["beneficiaries"] = "Enter the expected number of people (aggregate).";
  if (f.need.trim().length < 40) s1["need"] = "Describe the local need in a few sentences.";
  if (!f.objectives.trim()) s1["objectives"] = "Add at least one objective.";
  if (!f.activities.trim()) s1["activities"] = "Add at least one activity.";
  if (!f.risks.trim()) s1["risks"] = "Describe the main risks and how you will manage them.";
  const lines = f.lines.filter((l) => l.item.trim() || l.amount);
  if (!lines.length || lines.some((l) => !l.item.trim() || !(Number(l.amount) > 0))) s2["lines"] = "Each budget line needs a description and an amount above zero.";
  const m = Number(f.months);
  if (!(m >= 1 && m <= 60)) s2["months"] = "Enter a duration between 1 and 60 months.";
  if (!f.start) s2["start"] = "Choose a planned start date.";
  const inds = f.inds.filter((i) => i.name.trim() || i.target);
  if (!inds.length || inds.some((i) => !i.name.trim() || !(Number(i.target) > 0) || !i.unit.trim() || !i.source.trim())) s3["inds"] = "Each indicator needs a name, a target above zero, a unit and an evidence source.";
  return e;
}

export function ProjectForm({ projectId, onDone }: { projectId: string; onDone: () => void }) {
  const db = useDb();
  const t = useT();
  const existing = db.projects.find((p) => p.id === projectId && p.orgId === db.session.orgId);
  const [f, setF] = useState<F>(() => initial(existing, db.indicators.filter((i) => i.projectId === projectId)));
  const [step, setStep] = useState(0);
  const [tried, setTried] = useState(false);
  const org = db.orgs.find((o) => o.id === db.session.orgId);
  const canSubmit = org?.status === "Reviewed for Listing";
  const errs = validate(f);
  const cur = errs[step] ?? {};
  const show = (k: string) => (tried && cur[k] ? t(cur[k]) : undefined);
  const set = (patch: Partial<F>) => setF((s) => ({ ...s, ...patch }));
  const total = f.lines.reduce((a, l) => a + (Number(l.amount) || 0), 0);
  const firstBad = [0, 1, 2, 3].find((i) => Object.keys(errs[i] ?? {}).length);

  const save = (status: "Draft" | "Submitted") => {
    const id = existing?.id ?? `prj-${uid("n").slice(2).toLowerCase()}`;
    const at = nowIso();
    const lines = f.lines.filter((l) => l.item.trim() && Number(l.amount) > 0).map((l) => ({ item: l.item.trim(), amount: Math.round(Number(l.amount)) }));
    mutate(
      (d) => {
        const base: Project = {
          id,
          orgId: d.session.orgId,
          title: f.title.trim(),
          theme: f.theme,
          tags: existing?.tags ?? [],
          taluka: f.taluka,
          village: f.village.trim(),
          targetGroup: f.targetGroup,
          beneficiaries: Math.round(Number(f.beneficiaries) || 0),
          need: f.need.trim(),
          objectives: f.objectives.split("\n").map((x) => x.trim()).filter(Boolean),
          activities: f.activities.split("\n").map((x) => x.trim()).filter(Boolean),
          risks: f.risks.trim(),
          budget: { requested: lines.reduce((a, l) => a + l.amount, 0), committed: existing?.budget.committed ?? 0, received: existing?.budget.received ?? 0, utilised: existing?.budget.utilised ?? 0 },
          budgetLines: lines,
          durationMonths: Math.round(Number(f.months) || 0),
          startDate: f.start ? new Date(`${f.start}T00:00:00+05:30`).toISOString() : at,
          status,
          updatedAt: at,
          statusNote: status === "Submitted" ? "" : (existing?.statusNote ?? ""),
        };
        const i = d.projects.findIndex((p) => p.id === id);
        if (i >= 0) d.projects[i] = base;
        else d.projects.unshift(base);
        d.indicators = d.indicators.filter((x) => x.projectId !== id);
        f.inds
          .filter((x) => x.name.trim())
          .forEach((x, n) => d.indicators.push({ id: `${id}-ind-${n}`, projectId: id, name: x.name.trim(), kind: x.kind, baseline: 0, target: Math.round(Number(x.target) || 0), actual: 0, unit: x.unit.trim(), source: x.source.trim(), period: "Quarterly" }));
      },
      { action: status === "Submitted" ? "Submitted project" : "Saved project draft", entity: f.title.trim() || "Untitled project", summary: `${existing?.status ?? "New"} → ${status}` },
      status === "Submitted" ? { to: "admin", title: "Project submitted", body: `${f.title.trim()} is awaiting review.`, section: "project-moderation" } : undefined,
    );
    toast.success(status === "Submitted" ? t("Project submitted for review") : t("Draft saved"));
    onDone();
  };

  return (
    <>
      <Head title={existing ? "Edit project" : "New project"} lead="Save a draft at any time. A project becomes public only after review.">
        <Button variant="outline" onClick={onDone}>
          {t("Cancel")}
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            if (f.title.trim().length < 3) {
              setStep(0);
              setTried(true);
              toast.error(t("Add a title before saving a draft."));
              return;
            }
            save("Draft");
          }}
        >
          {t("Save draft")}
        </Button>
      </Head>
      {existing?.status === "Returned" && existing.statusNote ? (
        <Notice tone="warning" className="mb-5" title={t("Returned for correction")}>
          {existing.statusNote}
        </Notice>
      ) : null}
      <ol className="mb-6 flex gap-1.5">
        {STEPS.map((l, i) => (
          <li key={l} className="min-w-0 flex-1">
            <button type="button" className="w-full cursor-pointer text-left" onClick={() => { setStep(i); setTried(false); }} aria-current={i === step ? "step" : undefined}>
              <span className={cn("block h-1 rounded-full", i <= step ? "bg-primary" : "bg-border")} />
              <span className={cn("mt-2 block truncate t-footnote", i === step ? "font-semibold" : "text-muted-foreground")}>
                {i + 1}. {t(l)}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <Panel className="max-w-3xl">
        <div className="grid gap-5">
          {step === 0 ? (
            <>
              <Field label={t("Project title")} htmlFor="p-title" required error={show("title")}>
                <Input id="p-title" value={f.title} maxLength={120} onChange={(e) => set({ title: e.target.value })} />
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t("Primary theme")} required error={show("theme")}>
                  <Pick value={f.theme} onChange={(v) => set({ theme: v })} options={db.themes.map((x) => ({ value: x.id, label: x.name }))} placeholder="Choose a theme" label={t("Primary theme")} />
                </Field>
                <Field label={t("Target group")} required error={show("targetGroup")}>
                  <Pick value={f.targetGroup} onChange={(v) => set({ targetGroup: v })} options={TARGET_GROUPS} placeholder="Choose a group" label={t("Target group")} />
                </Field>
                <Field label={t("Taluka")} required error={show("taluka")}>
                  <Pick value={f.taluka} onChange={(v) => set({ taluka: v })} options={db.talukas} placeholder="Choose a taluka" label={t("Taluka")} />
                </Field>
                <Field label={t("Village or ward")} htmlFor="p-village" required error={show("village")} hint={t("A public-safe place name. No household addresses.")}>
                  <Input id="p-village" value={f.village} maxLength={80} onChange={(e) => set({ village: e.target.value })} />
                </Field>
              </div>
              <Field label={t("Expected number of people reached")} htmlFor="p-ben" required error={show("beneficiaries")} hint={t("Aggregate count only.")}>
                <Input id="p-ben" inputMode="numeric" value={f.beneficiaries} onChange={(e) => set({ beneficiaries: e.target.value.replace(/\D/g, "") })} />
              </Field>
            </>
          ) : null}
          {step === 1 ? (
            <>
              <Field label={t("Local need")} htmlFor="p-need" required error={show("need")} hint={t("What is the problem, and how do you know? Do not name individuals.")}>
                <Textarea id="p-need" rows={5} value={f.need} maxLength={1500} onChange={(e) => set({ need: e.target.value })} />
              </Field>
              <Field label={t("Objectives")} htmlFor="p-obj" required error={show("objectives")} hint={t("One per line.")}>
                <Textarea id="p-obj" rows={4} value={f.objectives} maxLength={1000} onChange={(e) => set({ objectives: e.target.value })} />
              </Field>
              <Field label={t("Activities")} htmlFor="p-act" required error={show("activities")} hint={t("One per line.")}>
                <Textarea id="p-act" rows={4} value={f.activities} maxLength={1000} onChange={(e) => set({ activities: e.target.value })} />
              </Field>
              <Field label={t("Risks and how they are managed")} htmlFor="p-risk" required error={show("risks")}>
                <Textarea id="p-risk" value={f.risks} maxLength={800} onChange={(e) => set({ risks: e.target.value })} />
              </Field>
            </>
          ) : null}
          {step === 2 ? (
            <>
              <Field label={t("Budget breakdown (INR)")} required error={show("lines")}>
                <ul className="grid gap-2">
                  {f.lines.map((l, i) => (
                    <li key={i} className="grid grid-cols-[minmax(0,1fr)_120px_auto] gap-2">
                      <Input aria-label={`${t("Budget line")} ${i + 1}`} value={l.item} maxLength={80} placeholder={t("What the money is for")} onChange={(e) => set({ lines: f.lines.map((x, j) => (j === i ? { ...x, item: e.target.value } : x)) })} />
                      <Input aria-label={`${t("Amount")} ${i + 1}`} inputMode="numeric" value={l.amount} placeholder="₹" onChange={(e) => set({ lines: f.lines.map((x, j) => (j === i ? { ...x, amount: e.target.value.replace(/\D/g, "") } : x)) })} />
                      <Button type="button" variant="ghost" size="icon" className="h-11 w-11" aria-label={t("Remove line")} disabled={f.lines.length <= 1} onClick={() => set({ lines: f.lines.filter((_, j) => j !== i) })}>
                        <Trash2 />
                      </Button>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => set({ lines: [...f.lines, { item: "", amount: "" }] })}>
                    <Plus /> {t("Add line")}
                  </Button>
                  <p className="t-subhead">
                    {t("Requested total")}: <strong className="tabular-nums">{inr(total)}</strong>
                  </p>
                </div>
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t("Duration in months")} htmlFor="p-months" required error={show("months")}>
                  <Input id="p-months" inputMode="numeric" value={f.months} maxLength={2} onChange={(e) => set({ months: e.target.value.replace(/\D/g, "") })} />
                </Field>
                <Field label={t("Planned start date")} htmlFor="p-start" required error={show("start")}>
                  <Input id="p-start" type="date" value={f.start} onChange={(e) => set({ start: e.target.value })} />
                </Field>
              </div>
            </>
          ) : null}
          {step === 3 ? (
            <>
              <Field label={t("Indicators")} required error={show("inds")} hint={t("An output is something you deliver. An outcome is the change you expect.")}>
                <ul className="grid gap-3">
                  {f.inds.map((x, i) => {
                    const upd = (patch: Partial<Ind>) => set({ inds: f.inds.map((y, j) => (j === i ? { ...y, ...patch } : y)) });
                    return (
                      <li key={i} className="grid gap-2 rounded-2xl bg-secondary p-3 sm:grid-cols-2">
                        <Input aria-label={t("Indicator name")} placeholder={t("Indicator name")} value={x.name} maxLength={100} onChange={(e) => upd({ name: e.target.value })} className="sm:col-span-2" />
                        <Pick value={x.kind} onChange={(v) => upd({ kind: v === "Outcome" ? "Outcome" : "Output" })} options={["Output", "Outcome"]} label={t("Type")} />
                        <Input aria-label={t("Target")} placeholder={t("Target")} inputMode="numeric" value={x.target} onChange={(e) => upd({ target: e.target.value.replace(/\D/g, "") })} />
                        <Input aria-label={t("Unit")} placeholder={t("Unit, e.g. farmers")} value={x.unit} maxLength={30} onChange={(e) => upd({ unit: e.target.value })} />
                        <Input aria-label={t("Evidence source")} placeholder={t("Evidence source")} value={x.source} maxLength={60} onChange={(e) => upd({ source: e.target.value })} />
                        <div className="sm:col-span-2">
                          <Button type="button" variant="ghost" size="sm" disabled={f.inds.length <= 1} onClick={() => set({ inds: f.inds.filter((_, j) => j !== i) })}>
                            <Trash2 /> {t("Remove")}
                          </Button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <Button type="button" variant="outline" size="sm" className="mt-2 w-fit" onClick={() => set({ inds: [...f.inds, { name: "", kind: "Outcome", target: "", unit: "", source: "" }] })}>
                  <Plus /> {t("Add indicator")}
                </Button>
              </Field>
              <Field label={t("Supporting attachment")} hint={t("Optional. Approvals, survey summary or site plan. No identity documents.")}>
                <Upload label={t("Supporting attachment")} value={f.attachment} onChange={(v) => set({ attachment: v })} />
              </Field>
            </>
          ) : null}
          {step === 4 ? (
            <>
              <dl>
                <Row label={t("Project title")}>{f.title || "—"}</Row>
                <Row label={t("Theme")}>{t(db.themes.find((x) => x.id === f.theme)?.name ?? "—")}</Row>
                <Row label={t("Location")}>{[f.village, f.taluka].filter(Boolean).join(", ") || "—"}</Row>
                <Row label={t("Target group")}>{f.targetGroup ? `${t(f.targetGroup)} · ${f.beneficiaries || 0}` : "—"}</Row>
                <Row label={t("Requested total")}>{inr(total)}</Row>
                <Row label={t("Duration")}>{f.months ? `${f.months} ${t("months")}` : "—"}</Row>
                <Row label={t("Indicators")}>{f.inds.filter((x) => x.name.trim()).length}</Row>
              </dl>
              {firstBad !== undefined ? (
                <Notice tone="warning" title={t("Some required information is missing")}>
                  {t("Check step")} {firstBad + 1}: {t(STEPS[firstBad] ?? "")}.{" "}
                  <button type="button" className="cursor-pointer font-medium text-primary hover:underline" onClick={() => { setStep(firstBad); setTried(true); }}>
                    {t("Go to that step")}
                  </button>
                </Notice>
              ) : !canSubmit ? (
                <Notice tone="warning" title={t("Your organisation is not yet reviewed for listing")}>
                  {t("You can save this as a draft now and submit it once your organisation profile is reviewed.")}
                </Notice>
              ) : (
                <Notice tone="trust" title={t("Ready to submit")}>
                  {t("An administrator will check completeness, privacy, duplication and category mapping before publishing.")}
                </Notice>
              )}
            </>
          ) : null}
          <div className="flex flex-wrap gap-2">
            {step > 0 ? (
              <Button variant="ghost" onClick={() => { setStep(step - 1); setTried(false); }}>
                {t("Back")}
              </Button>
            ) : null}
            {step < 4 ? (
              <Button
                onClick={() => {
                  setTried(true);
                  if (Object.keys(cur).length) return;
                  setTried(false);
                  setStep(step + 1);
                }}
              >
                {t("Continue")}
              </Button>
            ) : (
              <Button disabled={firstBad !== undefined || !canSubmit} onClick={() => save("Submitted")}>
                {t("Submit for review")}
              </Button>
            )}
          </div>
        </div>
      </Panel>
    </>
  );
}
