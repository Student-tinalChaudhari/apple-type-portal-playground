import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { CircleCheck } from "lucide-react";
import type { Project } from "@/data/types";
import { createPledge } from "@/data/actions";
import { setRole, useDb } from "@/data/store";
import { inr } from "@/lib/format";
import { useT } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, LIMITS, Notice, useLookups } from "./kit";

export function PledgeDialog({ project, open, onOpenChange }: { project: Project; open: boolean; onOpenChange: (o: boolean) => void }) {
  const t = useT();
  const db = useDb();
  const { org } = useLookups();
  const [amount, setAmount] = useState("");
  const [kind, setKind] = useState<"Pledge" | "Interest">("Pledge");
  const [consent, setConsent] = useState(false);
  const [tried, setTried] = useState(false);
  const [ref, setRef] = useState("");
  const n = Number(amount);
  const amountError = !amount ? "Enter an amount in rupees." : !Number.isFinite(n) || n < 100 ? "Enter at least ₹100." : n > 10000000 ? "Enter an amount up to ₹1 crore." : undefined;
  const o = org(project.orgId);
  const close = (v: boolean) => {
    onOpenChange(v);
    if (!v) {
      setAmount("");
      setConsent(false);
      setTried(false);
      setRef("");
    }
  };
  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent>
        {ref ? (
          <>
            <DialogHeader>
              <CircleCheck className="size-10 text-success" aria-hidden />
              <DialogTitle>{t("Your pledge is recorded")}</DialogTitle>
              <DialogDescription>{t("This is a record of your intent. No money has been collected.")}</DialogDescription>
            </DialogHeader>
            <div className="rounded-2xl bg-secondary p-4">
              <p className="t-footnote text-muted-foreground">{t("Reference number")}</p>
              <p className="t-title1 tabular-nums">{ref}</p>
              <p className="mt-2 t-subhead">
                {inr(n)} · {t("Pledged")} · {t("not received")}
              </p>
            </div>
            <Notice title={t("Next step")}>
              {t("The receiving organisation is")} <strong className="text-foreground">{o?.name}</strong>. {t("It will share its authorised contribution channel with you.")} {t(LIMITS.receipts)}
            </Notice>
            <DialogFooter>
              <Button variant="outline" onClick={() => close(false)}>
                {t("Done")}
              </Button>
              <Button asChild>
                <Link to="/dashboard/$role/$section" params={{ role: "donor", section: "pledges" }}>
                  {t("View my support history")}
                </Link>
              </Button>
            </DialogFooter>
          </>
        ) : (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              setTried(true);
              if (amountError || !consent) return;
              if (db.session.role !== "donor") setRole("donor");
              setRef(createPledge(project.id, n, kind));
            }}
            className="grid gap-4"
          >
            <DialogHeader>
              <DialogTitle>{t("Support this project")}</DialogTitle>
              <DialogDescription>{project.title}</DialogDescription>
            </DialogHeader>
            <RadioGroup value={kind} onValueChange={(v) => setKind(v === "Interest" ? "Interest" : "Pledge")} className="grid gap-2">
              {(
                [
                  ["Pledge", "Record a pledge", "I intend to contribute this amount to the organisation."],
                  ["Interest", "Register interest", "I want to hear more before deciding."],
                ] as const
              ).map(([v, label, hint]) => (
                <label key={v} className="flex cursor-pointer gap-3 rounded-2xl border border-border p-3.5 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent">
                  <RadioGroupItem value={v} className="mt-1" />
                  <span>
                    <span className="block t-subhead font-semibold">{t(label)}</span>
                    <span className="block t-footnote text-muted-foreground">{t(hint)}</span>
                  </span>
                </label>
              ))}
            </RadioGroup>
            <Field label={t("Amount (INR)")} htmlFor="pledge-amount" required error={tried && amountError ? t(amountError) : undefined} hint={t("Whole rupees. Example: 5000")}>
              <Input id="pledge-amount" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, ""))} aria-invalid={tried && !!amountError} />
            </Field>
            <div>
              <label className="flex cursor-pointer items-start gap-3 t-subhead">
                <Checkbox checked={consent} onCheckedChange={(c) => setConsent(c === true)} className="mt-0.5" />
                <span>{t("I agree that ImpactConnect may store this pledge and share my name and pledge with the receiving organisation so it can contact me.")}</span>
              </label>
              {tried && !consent ? (
                <p className="mt-1 t-footnote font-medium text-destructive" role="alert">
                  {t("Please give your consent to continue.")}
                </p>
              ) : null}
            </div>
            <Notice tone="warning" title={t("No payment is taken here")}>
              {t(LIMITS.funds)} {t("We never ask for card, UPI or bank details.")}
            </Notice>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => close(false)}>
                {t("Cancel")}
              </Button>
              <Button type="submit">{kind === "Pledge" ? t("Record pledge") : t("Register interest")}</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
