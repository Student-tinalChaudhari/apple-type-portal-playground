import type { BeneficiaryRequest } from "@/data/types";
import { fmtDateTime } from "@/lib/format";
import { useT } from "@/i18n";
import { StatusBadge, useLookups } from "./kit";

const NEXT: Record<string, string> = {
  Received: "A reviewer will assign your request to a participating organisation, usually within 3 working days.",
  Assigned: "The organisation will contact you through the channel you chose.",
  Contacted: "The organisation is confirming which service fits your need.",
  Referred: "You have been referred to a programme. The organisation will tell you the next visit or session.",
  "In Progress": "Your request is being followed up.",
  Resolved: "This request is marked resolved. You can share feedback if something is not right.",
  Closed: "This request is closed.",
  Withdrawn: "This request was withdrawn.",
};

export function CaseTimeline({ request: r }: { request: BeneficiaryRequest }) {
  const t = useT();
  const { themeName } = useLookups();
  return (
    <div className="rounded-3xl border border-border p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="t-footnote text-muted-foreground">{t("Reference number")}</p>
          <p className="t-title2 tabular-nums">{r.id}</p>
        </div>
        <StatusBadge status={r.status} />
      </div>
      <p className="mt-2 t-subhead text-muted-foreground">
        {themeName(r.category)} · {r.taluka}
      </p>
      <div className="mt-4 rounded-2xl bg-secondary p-4 t-subhead">
        <p className="font-semibold">{t("What happens next")}</p>
        <p className="text-muted-foreground">{t(NEXT[r.status] ?? "")}</p>
      </div>
      <ol className="mt-5 grid border-l border-hairline pl-5">
        {[...r.history].reverse().map((h, i) => (
          <li key={i} className="relative pb-4 last:pb-0">
            <span className="absolute -left-[26px] top-1.5 size-2.5 rounded-full bg-primary" aria-hidden />
            <p className="t-subhead font-semibold">{t(h.status)}</p>
            <p className="t-footnote text-muted-foreground">
              {t(h.note)} · {fmtDateTime(h.at)}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
