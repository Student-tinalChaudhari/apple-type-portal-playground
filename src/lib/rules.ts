import type { Budget, Db, Pledge, Project, ProjectStatus, Role } from "@/data/types";

/** Project states that may appear in public discovery. Everything else stays private. */
export const PUBLIC_PROJECT_STATUSES: ProjectStatus[] = ["Published", "Active", "Completed"];

export function isPublicProject(p: Pick<Project, "status">): boolean {
  return PUBLIC_PROJECT_STATUSES.includes(p.status);
}

export function publicProjects(db: Pick<Db, "projects">): Project[] {
  return db.projects.filter(isPublicProject);
}

export interface FundSummary {
  requested: number;
  committed: number;
  received: number;
  utilised: number;
  remaining: number;
  /** Individual pledges that are not yet confirmed as received. Never added to `received`. */
  pledged: number;
  /** Individual pledges confirmed as received by the organisation. */
  pledgesReceived: number;
}

export function fundSummary(budget: Budget, pledges: Pick<Pledge, "amount" | "status" | "kind">[]): FundSummary {
  const sum = (status: Pledge["status"]) =>
    pledges.filter((p) => p.status === status && p.kind === "Pledge").reduce((a, p) => a + p.amount, 0);
  return {
    requested: budget.requested,
    committed: budget.committed,
    received: budget.received,
    utilised: budget.utilised,
    remaining: Math.max(0, budget.received - budget.utilised),
    pledged: sum("Pledged"),
    pledgesReceived: sum("Received"),
  };
}

/** Returns a plain-language problem, or null when the figures are acceptable. */
export function validateBudget(b: Budget): string | null {
  const values = [b.requested, b.committed, b.received, b.utilised];
  if (values.some((v) => !Number.isFinite(v))) return "Enter a number for every amount.";
  if (values.some((v) => v < 0)) return "Amounts cannot be negative.";
  if (b.requested <= 0) return "Requested amount must be more than zero.";
  if (b.utilised > b.received) return "Utilised amount cannot be more than the amount received.";
  return null;
}

export const BUDGET_BANDS = ["Under ₹5 lakh", "₹5–10 lakh", "₹10–25 lakh", "₹25–50 lakh", "Above ₹50 lakh"] as const;
export function budgetBand(amount: number): (typeof BUDGET_BANDS)[number] {
  const lakh = amount / 100000;
  if (lakh < 5) return "Under ₹5 lakh";
  if (lakh < 10) return "₹5–10 lakh";
  if (lakh < 25) return "₹10–25 lakh";
  if (lakh <= 50) return "₹25–50 lakh";
  return "Above ₹50 lakh";
}

export const DURATION_BANDS = ["Up to 6 months", "7–12 months", "13–24 months", "Over 24 months"] as const;
export function durationBand(months: number): (typeof DURATION_BANDS)[number] {
  if (months <= 6) return "Up to 6 months";
  if (months <= 12) return "7–12 months";
  if (months <= 24) return "13–24 months";
  return "Over 24 months";
}

/** A dashboard opens only for the role it belongs to. */
export function canOpenDashboard(sessionRole: Role, dashboardRole: string): boolean {
  return sessionRole !== "public" && sessionRole === dashboardRole;
}

export const MAX_COMPARE = 3;
