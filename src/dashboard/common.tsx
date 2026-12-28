import type { ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Empty, Row } from "@/components/site/kit";
import { LangSwitch } from "@/components/site/header";
import { mutate, resetDemo, setRole, useDb, ROLE_ACTOR } from "@/data/store";
import { fmtDateTime } from "@/lib/format";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";
import { ROLE_META, type DashRole } from "./nav";

export interface SectionSearch {
  id?: string | undefined;
  view?: string | undefined;
  tab?: string | undefined;
}
export interface SectionProps {
  role: DashRole;
  search: SectionSearch;
  /** Replace the section's detail state. Pass {} to go back to the list. */
  go: (next: SectionSearch) => void;
}

export function Head({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) {
  const t = useT();
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="t-large">{t(title)}</h1>
        {lead ? <p className="mt-1 max-w-2xl t-subhead text-muted-foreground">{t(lead)}</p> : null}
      </div>
      {children ? <div className="flex flex-wrap gap-2">{children}</div> : null}
    </div>
  );
}

export function Panel({ title, children, className, action }: { title?: string; children: ReactNode; className?: string; action?: ReactNode }) {
  const t = useT();
  return (
    <section className={cn("rounded-3xl border border-border bg-card p-5 md:p-6", className)}>
      {title ? (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="t-headline">{t(title)}</h2>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function StatLink({ role, section, label, value, hint }: { role: DashRole; section: string; label: string; value: ReactNode; hint?: string }) {
  const t = useT();
  return (
    <Link to="/dashboard/$role/$section" params={{ role, section }} className="rounded-3xl border border-border bg-card p-5 transition-shadow hover:shadow-soft">
      <p className="t-footnote text-muted-foreground">{t(label)}</p>
      <p className="mt-1 t-large tabular-nums">{value}</p>
      {hint ? <p className="mt-1 t-footnote text-muted-foreground">{t(hint)}</p> : null}
    </Link>
  );
}

export function Tabs_({ value, onChange, tabs }: { value: string; onChange: (v: string) => void; tabs: readonly { id: string; label: string; count?: number }[] }) {
  const t = useT();
  return (
    <div className="mb-4 overflow-x-auto">
      <div className="inline-flex gap-1 rounded-full bg-secondary p-1" role="tablist">
        {tabs.map((x) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            aria-selected={value === x.id}
            onClick={() => onChange(x.id)}
            className={cn("cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 t-footnote font-medium transition-colors", value === x.id ? "bg-background shadow-soft" : "text-muted-foreground hover:text-foreground")}
          >
            {t(x.label)}
            {x.count !== undefined ? <span className="ml-1.5 tabular-nums text-muted-foreground">{x.count}</span> : null}
          </button>
        ))}
      </div>
    </div>
  );
}

export function TableWrap({ children }: { children: ReactNode }) {
  return <div className="overflow-x-auto rounded-3xl border border-border bg-card">{children}</div>;
}

export function Notifications({ role }: SectionProps) {
  const db = useDb();
  const t = useT();
  const navigate = useNavigate();
  const items = db.notifications.filter((n) => n.to === role);
  const unread = items.filter((n) => !n.read).length;
  return (
    <>
      <Head title="Notifications" lead="Updates about submissions, reviews, interest, deadlines and milestones. They never contain sensitive beneficiary details.">
        <Button
          variant="outline"
          disabled={!unread}
          onClick={() =>
            mutate((d) => {
              d.notifications.forEach((n) => {
                if (n.to === role) n.read = true;
              });
            })
          }
        >
          {t("Mark all read")}
        </Button>
      </Head>
      {items.length === 0 ? (
        <Empty title={t("You're all caught up.")} />
      ) : (
        <ul className="overflow-hidden rounded-3xl border border-border bg-card">
          {items.map((n) => (
            <li key={n.id} className="border-b border-border last:border-0">
              <button
                type="button"
                className="flex w-full cursor-pointer gap-3 px-5 py-4 text-left hover:bg-secondary"
                onClick={() => {
                  mutate((d) => {
                    const x = d.notifications.find((y) => y.id === n.id);
                    if (x) x.read = true;
                  });
                  navigate({ to: "/dashboard/$role/$section", params: { role, section: n.section } });
                }}
              >
                <span className={cn("mt-2 size-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-primary")} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block t-subhead font-semibold">{t(n.title)}</span>
                  <span className="block t-subhead text-muted-foreground">{n.body}</span>
                </span>
                <span className="hidden shrink-0 t-caption text-muted-foreground sm:block">{fmtDateTime(n.at)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

const PREFS = [
  ["inApp", "In-app notifications", "Show updates in the bell and in this dashboard."],
  ["email", "Email notifications", "Send a copy by email (sent from phase 2 onwards)."],
  ["deadlines", "Deadline reminders", "Remind me before RFP and milestone due dates."],
] as const;

export function Settings({ role }: SectionProps) {
  const db = useDb();
  const t = useT();
  const navigate = useNavigate();
  return (
    <>
      <Head title={ROLE_META[role].sections.find((s) => s.slug === "settings")?.label ?? "Settings"} />
      <div className="grid max-w-2xl gap-5">
        <Panel title="Account">
          <dl>
            <Row label={t("Signed in as")}>{role === "donor" ? db.session.donorName : ROLE_ACTOR[role]}</Row>
            <Row label={t("Role")}>{t(ROLE_META[role].label)}</Row>
          </dl>
        </Panel>
        <Panel title="Language">
          <p className="mb-3 t-subhead text-muted-foreground">{t("Your choice is remembered on this device.")}</p>
          <LangSwitch />
        </Panel>
        <Panel title="Notifications">
          <ul className="grid gap-4">
            {PREFS.map(([key, label, hint]) => (
              <li key={key} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                <label htmlFor={`pref-${key}`} className="cursor-pointer">
                  <span className="block t-subhead font-medium">{t(label)}</span>
                  <span className="block t-footnote text-muted-foreground">{t(hint)}</span>
                </label>
                <Switch
                  id={`pref-${key}`}
                  checked={db.session.prefs[key] ?? false}
                  onCheckedChange={(c) => {
                    mutate((d) => {
                      d.session.prefs[key] = c;
                    });
                    toast.success(t("Preference saved"));
                  }}
                />
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Privacy">
          <p className="t-subhead text-muted-foreground">{t("Ask us to correct or remove information, or withdraw optional consent.")}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link to="/feedback">{t("Make a privacy request")}</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link to="/privacy">{t("Privacy notice")}</Link>
            </Button>
          </div>
        </Panel>
        <Panel title="Demonstration">
          <p className="t-subhead text-muted-foreground">{t("Everything you change is saved in this browser only. Reset to return to the original sample data.")}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => {
                resetDemo();
                toast.success(t("Demo data reset"));
                navigate({ to: "/" });
              }}
            >
              {t("Reset demo data")}
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setRole("public");
                toast(t("Signed out"));
                navigate({ to: "/" });
              }}
            >
              {t("Sign out")}
            </Button>
          </div>
        </Panel>
      </div>
    </>
  );
}
