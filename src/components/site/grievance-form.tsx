import { useState } from "react";
import { CircleCheck } from "lucide-react";
import type { Grievance } from "@/data/types";
import { submitGrievance } from "@/data/actions";
import { useT } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, Notice, Pick } from "./kit";

const KINDS = [
  { value: "Feedback", label: "Share feedback" },
  { value: "Concern", label: "Report a concern about a project or page" },
  { value: "Grievance", label: "Raise a grievance about my request" },
  { value: "Privacy", label: "Privacy request (correct, remove or withdraw consent)" },
];

export function GrievanceForm({ related = "" }: { related?: string }) {
  const t = useT();
  const [f, setF] = useState({ kind: related ? "Concern" : "", subject: "", body: "", related });
  const [tried, setTried] = useState(false);
  const [ref, setRef] = useState("");
  const errs = {
    kind: f.kind ? undefined : "Choose what this is about.",
    subject: f.subject.trim().length >= 3 ? undefined : "Add a short subject.",
    body: f.body.trim().length >= 10 ? undefined : "Describe it in at least a short sentence.",
  };
  if (ref) {
    return (
      <div className="rounded-3xl bg-surface p-6">
        <CircleCheck className="size-10 text-success" aria-hidden />
        <h2 className="mt-3 t-title2">{t("Thank you. We have received it.")}</h2>
        <p className="mt-1 t-subhead text-muted-foreground">{t("It goes to a restricted reviewer. We aim to acknowledge within 3 working days.")}</p>
        <p className="mt-4 t-footnote text-muted-foreground">{t("Reference number")}</p>
        <p className="t-title1 tabular-nums">{ref}</p>
        <Button
          variant="outline"
          className="mt-5"
          onClick={() => {
            setRef("");
            setF({ kind: "", subject: "", body: "", related: "" });
            setTried(false);
          }}
        >
          {t("Send another")}
        </Button>
      </div>
    );
  }
  return (
    <form
      noValidate
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (errs.kind || errs.subject || errs.body) return;
        setRef(submitGrievance({ kind: f.kind as Grievance["kind"], subject: f.subject.trim(), body: f.body.trim(), related: f.related.trim() }));
      }}
    >
      <Field label={t("What is this about?")} required error={tried && errs.kind ? t(errs.kind) : undefined}>
        <Pick value={f.kind} onChange={(v) => setF({ ...f, kind: v })} options={KINDS} placeholder="Choose one" label={t("What is this about?")} />
      </Field>
      <Field label={t("Subject")} htmlFor="g-sub" required error={tried && errs.subject ? t(errs.subject) : undefined}>
        <Input id="g-sub" value={f.subject} maxLength={120} onChange={(e) => setF({ ...f, subject: e.target.value })} />
      </Field>
      <Field label={t("Details")} htmlFor="g-body" required error={tried && errs.body ? t(errs.body) : undefined}>
        <Textarea id="g-body" value={f.body} maxLength={1500} onChange={(e) => setF({ ...f, body: e.target.value })} />
      </Field>
      <Field label={t("Related reference or project")} htmlFor="g-rel" hint={t("Optional. A request reference (REF-…) or project name.")}>
        <Input id="g-rel" value={f.related} maxLength={80} onChange={(e) => setF({ ...f, related: e.target.value })} />
      </Field>
      <Notice tone="trust">{t("Only restricted reviewers can read this. You do not need to give your name.")}</Notice>
      <div>
        <Button type="submit" size="lg">
          {t("Send")}
        </Button>
      </div>
    </form>
  );
}
