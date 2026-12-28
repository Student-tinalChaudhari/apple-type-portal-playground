import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Info, ShieldCheck, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDb } from "@/data/store";

type Tone = "success" | "info" | "warning" | "danger" | "neutral";
const TONES: Record<string, Tone> = {
  Published: "success",
  Active: "success",
  Completed: "success",
  Verified: "success",
  "Reviewed for Listing": "success",
  Accepted: "success",
  Selected: "success",
  Received: "info",
  Resolved: "success",
  Open: "success",
  Utilised: "success",
  Edited: "success",
  Submitted: "info",
  "Under Review": "info",
  Shortlisted: "info",
  "Due Diligence": "info",
  "In Progress": "info",
  Assigned: "info",
  Contacted: "info",
  Referred: "info",
  Committed: "info",
  Disbursed: "info",
  "Enquiry Sent": "info",
  Pledged: "info",
  "Meeting Requested": "info",
  Acknowledged: "info",
  "In Review": "info",
  Invited: "info",
  Returned: "warning",
  "More Info Required": "warning",
  "Review Update Required": "warning",
  Expired: "warning",
  "Correction Requested": "warning",
  Pending: "warning",
  "More Info Requested": "warning",
  Escalated: "warning",
  Rejected: "danger",
  Suspended: "danger",
  "Not Selected": "danger",
  Declined: "danger",
  Cancelled: "danger",
  Unpublished: "danger",
};
const TONE_CLASS: Record<Tone, string> = {
  success: "bg-success/12 text-success",
  info: "bg-primary/10 text-primary",
  warning: "bg-warning/14 text-warning",
  danger: "bg-destructive/10 text-destructive",
  neutral: "bg-secondary text-muted-foreground",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const t = useT();
  const tone = TONES[status] ?? "neutral";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 t-caption font-semibold",
        TONE_CLASS[tone],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {t(status)}
    </span>
  );
}

export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full bg-secondary px-2.5 py-1 t-caption font-medium text-foreground", className)}>
      {children}
    </span>
  );
}

export function Notice({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: "info" | "warning" | "trust";
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  const Icon = tone === "warning" ? TriangleAlert : tone === "trust" ? ShieldCheck : Info;
  return (
    <div className={cn("flex gap-3 rounded-2xl bg-secondary p-4 t-subhead text-foreground", className)} role="note">
      <Icon className={cn("mt-0.5 size-5 shrink-0", tone === "warning" ? "text-warning" : "text-primary")} aria-hidden />
      <div className="min-w-0">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div className="text-muted-foreground">{children}</div>
      </div>
    </div>
  );
}

export function PageIntro({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  children?: ReactNode;
}) {
  return (
    <header className="container-page pt-12 pb-8 md:pt-20 md:pb-12">
      {eyebrow ? <p className="t-subhead font-semibold text-primary">{eyebrow}</p> : null}
      <h1 className="mt-2 max-w-3xl t-large md:t-hero text-balance">{title}</h1>
      {lead ? <p className="mt-4 max-w-2xl t-title3 font-normal text-muted-foreground text-pretty">{lead}</p> : null}
      {children ? <div className="mt-6">{children}</div> : null}
    </header>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  required,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string | undefined;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <Label htmlFor={htmlFor} className="t-subhead font-medium">
        {label}
        {required ? <span className="text-destructive"> *</span> : null}
      </Label>
      {children}
      {hint && !error ? <p className="t-footnote text-muted-foreground">{hint}</p> : null}
      {error ? (
        <p className="t-footnote font-medium text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Select with an optional "all" entry. Empty string means nothing chosen. */
export function Pick({
  value,
  onChange,
  options,
  placeholder,
  all,
  id,
  label,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  options: readonly (string | { value: string; label: string })[];
  placeholder?: string;
  all?: string;
  id?: string;
  label?: string;
  className?: string;
}) {
  const t = useT();
  const opts = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  return (
    <Select value={value || (all ? "__all" : "")} onValueChange={(v) => onChange(v === "__all" ? "" : v)}>
      <SelectTrigger id={id} aria-label={label ?? placeholder ?? all} className={className}>
        <SelectValue placeholder={placeholder ? t(placeholder) : undefined} />
      </SelectTrigger>
      <SelectContent>
        {all ? <SelectItem value="__all">{t(all)}</SelectItem> : null}
        {opts.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {t(o.label)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-hairline px-6 py-12 text-center">
      <p className="t-headline">{title}</p>
      {children ? <p className="mx-auto mt-1 max-w-md t-subhead text-muted-foreground">{children}</p> : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function Stat({ label, value, hint, to }: { label: string; value: ReactNode; hint?: string; to?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <p className="t-footnote text-muted-foreground">{label}</p>
      <p className="mt-1 t-title1 tabular-nums">{value}</p>
      {hint ? <p className="mt-1 t-footnote text-muted-foreground">{hint}</p> : null}
      {to}
    </div>
  );
}

export function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 border-b border-border py-2.5 last:border-0 t-subhead">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words font-medium">{children}</dd>
    </div>
  );
}

export function useLookups() {
  const db = useDb();
  const t = useT();
  return {
    db,
    themeName: (id: string) => t(db.themes.find((x) => x.id === id)?.name ?? id),
    themeShort: (id: string) => t(db.themes.find((x) => x.id === id)?.short ?? id),
    org: (id: string) => db.orgs.find((o) => o.id === id),
    company: (id: string) => db.companies.find((c) => c.id === id),
    project: (id: string) => db.projects.find((p) => p.id === id),
  };
}

/** Dialog that collects a reason code and note before a moderation action. */
export function ReasonDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  destructive,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description?: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: (reason: string, note: string) => void;
}) {
  const db = useDb();
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) {
          setReason("");
          setNote("");
          setTried(false);
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {description ?? "Choose a reason code. The action, your name and the time are recorded in the audit log."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <Field label="Reason code" required error={tried && !reason ? "Choose a reason code." : undefined}>
            <Pick value={reason} onChange={setReason} options={db.reasonCodes} placeholder="Select a reason" label="Reason code" />
          </Field>
          <Field label="Note to the submitter" htmlFor="reason-note" hint="Plain language. Do not include beneficiary personal details.">
            <Textarea id="reason-note" value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant={destructive ? "destructive" : "default"}
            onClick={() => {
              setTried(true);
              if (!reason) return;
              onConfirm(reason, note.trim());
              onOpenChange(false);
              setReason("");
              setNote("");
              setTried(false);
            }}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ReviewLabels({ docsReviewed, fieldVisit }: { docsReviewed: boolean; fieldVisit: boolean }) {
  const t = useT();
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      <Chip className={docsReviewed ? "bg-success/12 text-success" : ""}>
        {docsReviewed ? t("Documents reviewed") : t("Documents not yet reviewed")}
      </Chip>
      {fieldVisit ? <Chip className="bg-success/12 text-success">{t("Field visit completed")}</Chip> : null}
    </span>
  );
}

export function TextLink({ to, children }: { to: "/disclaimer" | "/privacy" | "/terms"; children: ReactNode }) {
  return (
    <Link to={to} className="text-primary underline-offset-4 hover:underline">
      {children}
    </Link>
  );
}

export const LIMITS = {
  funding: "Listing does not guarantee funding.",
  diligence: "Companies must carry out their own due diligence.",
  funds: "ImpactConnect does not hold or route funds.",
  receipts: "Receipts and tax certificates are issued by the recipient organisation.",
} as const;
