import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, Notice, PageIntro, Pick } from "@/components/site/kit";
import { mutate, nowIso, uid } from "@/data/store";
import { seo } from "@/lib/seo";
import { useT } from "@/i18n";

export const Route = createFileRoute("/contact")({
  head: () => seo("Contact", "Contact the ImpactConnect team about the Jalgaon pilot, onboarding, partnerships or the portal."),
  component: Contact,
});

const TOPICS = ["General question", "NGO / IA onboarding", "Company / CSR partnership", "Donor question", "Technical problem", "Media or research"];

function Contact() {
  const t = useT();
  const [f, setF] = useState({ name: "", email: "", topic: "", message: "" });
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const errs = {
    name: f.name.trim() ? undefined : "Enter your name.",
    email: /^\S+@\S+\.\S+$/.test(f.email.trim()) ? undefined : "Enter a valid email address.",
    topic: f.topic ? undefined : "Choose a topic.",
    message: f.message.trim().length >= 10 ? undefined : "Write at least a short sentence.",
  };
  return (
    <>
      <PageIntro eyebrow={t("Contact")} title={t("Talk to the ImpactConnect team")} lead={t("Questions about the pilot, onboarding or the portal. We reply within 3 working days.")} />
      <div className="container-page grid max-w-5xl gap-10 md:grid-cols-[minmax(0,1fr)_320px]">
        {sent ? (
          <div className="rounded-3xl bg-surface p-6">
            <CircleCheck className="size-10 text-success" aria-hidden />
            <h2 className="mt-3 t-title2">{t("Message sent")}</h2>
            <p className="mt-1 t-subhead text-muted-foreground">{t("Thank you. We will reply to the email address you gave.")}</p>
            <Button
              variant="outline"
              className="mt-5"
              onClick={() => {
                setSent(false);
                setF({ name: "", email: "", topic: "", message: "" });
                setTried(false);
              }}
            >
              {t("Send another")}
            </Button>
          </div>
        ) : (
          <form
            noValidate
            className="grid gap-5"
            onSubmit={(e) => {
              e.preventDefault();
              setTried(true);
              if (errs.name || errs.email || errs.topic || errs.message) return;
              mutate((d) => {
                d.contactMessages.unshift({ id: uid("msg"), name: f.name.trim(), email: f.email.trim(), topic: f.topic, message: f.message.trim(), at: nowIso() });
              });
              setSent(true);
            }}
          >
            <Field label={t("Your name")} htmlFor="ct-name" required error={tried && errs.name ? t(errs.name) : undefined}>
              <Input id="ct-name" value={f.name} maxLength={100} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" />
            </Field>
            <Field label={t("Email")} htmlFor="ct-email" required error={tried && errs.email ? t(errs.email) : undefined}>
              <Input id="ct-email" type="email" value={f.email} maxLength={200} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" />
            </Field>
            <Field label={t("Topic")} required error={tried && errs.topic ? t(errs.topic) : undefined}>
              <Pick value={f.topic} onChange={(v) => setF({ ...f, topic: v })} options={TOPICS} placeholder="Choose a topic" label={t("Topic")} />
            </Field>
            <Field label={t("Message")} htmlFor="ct-msg" required error={tried && errs.message ? t(errs.message) : undefined}>
              <Textarea id="ct-msg" value={f.message} maxLength={1500} onChange={(e) => setF({ ...f, message: e.target.value })} />
            </Field>
            <div>
              <Button type="submit" size="lg">
                {t("Send message")}
              </Button>
            </div>
          </form>
        )}
        <aside className="grid content-start gap-3">
          <Notice title={t("Need help for yourself or your community?")}>
            <Link to="/find-support" className="text-primary hover:underline">
              {t("Find Support")}
            </Link>{" "}
            {t("is the quickest route. No account needed.")}
          </Notice>
          <Notice tone="warning" title={t("Something worrying to report?")}>
            <Link to="/feedback" className="text-primary hover:underline">
              {t("Report a concern")}
            </Link>{" "}
            {t("goes to a restricted reviewer.")}
          </Notice>
          <div className="rounded-2xl bg-surface p-4 t-subhead">
            <p className="font-semibold">{t("Pilot office")}</p>
            <p className="text-muted-foreground">{t("College project team, Jalgaon, Maharashtra. Sample contact details for demonstration.")}</p>
          </div>
        </aside>
      </div>
    </>
  );
}
