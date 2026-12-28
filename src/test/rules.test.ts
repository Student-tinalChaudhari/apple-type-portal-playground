import { describe, expect, it } from "vitest";
import { buildSeed } from "@/data/seed";
import { budgetBand, canOpenDashboard, fundSummary, publicProjects, validateBudget } from "@/lib/rules";

describe("ImpactConnect rules", () => {
  it("shows only published, active or completed projects in public discovery", () => {
    const db = buildSeed();
    const visible = publicProjects(db).map((p) => p.status);
    expect(visible.length).toBeGreaterThan(0);
    for (const hidden of ["Draft", "Submitted", "Under Review", "Returned", "Rejected", "Suspended", "Archived"]) {
      expect(visible).not.toContain(hidden);
    }
  });

  it("never counts a pledge as received funds", () => {
    const s = fundSummary({ requested: 100000, committed: 50000, received: 40000, utilised: 10000 }, [
      { amount: 5000, status: "Pledged", kind: "Pledge" },
      { amount: 2000, status: "Received", kind: "Pledge" },
      { amount: 9000, status: "Pledged", kind: "Interest" },
    ]);
    expect(s.pledged).toBe(5000);
    expect(s.received).toBe(40000);
    expect(s.pledgesReceived).toBe(2000);
    expect(s.remaining).toBe(30000);
  });

  it("prevents negative totals and spending more than was received", () => {
    expect(validateBudget({ requested: 100, committed: 0, received: 0, utilised: -1 })).toMatch(/negative/);
    expect(validateBudget({ requested: 100, committed: 50, received: 20, utilised: 30 })).toMatch(/received/);
    expect(validateBudget({ requested: 100, committed: 50, received: 30, utilised: 30 })).toBeNull();
    expect(fundSummary({ requested: 100, committed: 0, received: 10, utilised: 30 }, []).remaining).toBe(0);
  });

  it("opens a dashboard only for its own role", () => {
    expect(canOpenDashboard("ngo", "ngo")).toBe(true);
    expect(canOpenDashboard("donor", "admin")).toBe(false);
    expect(canOpenDashboard("public", "ngo")).toBe(false);
  });

  it("puts budgets into the right band", () => {
    expect(budgetBand(450000)).toBe("Under ₹5 lakh");
    expect(budgetBand(1800000)).toBe("₹10–25 lakh");
    expect(budgetBand(6000000)).toBe("Above ₹50 lakh");
  });

  it("ships the sample data volumes the demo needs", () => {
    const db = buildSeed();
    expect(db.talukas).toHaveLength(15);
    expect(db.orgs.length).toBeGreaterThanOrEqual(12);
    expect(db.companies.length).toBeGreaterThanOrEqual(6);
    expect(db.projects.length).toBeGreaterThanOrEqual(24);
    expect(db.pledges.length).toBeGreaterThanOrEqual(20);
    expect(db.beneficiaryRequests.length).toBeGreaterThanOrEqual(15);
    expect(db.audit.length).toBeGreaterThanOrEqual(60);
  });
});
