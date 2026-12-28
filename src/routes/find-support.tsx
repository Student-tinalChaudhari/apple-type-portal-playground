import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { ArrowLeft, ArrowRight, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Empty, Field, Notice, PageIntro, Pick, StatusBadge, useLookups } from "@/components/site/kit";
import { createBeneficiaryRequest } from "@/data/actions";
import { publicProjects } from "@/lib/rules";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/find-support")({
  validateSearch: z.object({ project: z.string().optional().catch(undefined) }),
  head: () => ({
    meta: [
      { title: "Find Support — ImpactConnect" },
      { name: "description", content: "Find local services and projects in Jalgaon District by need and location, and send a short, private request for help." },
      { property: "og:title", content: "Find Support — ImpactConnect" },
      { property: "og:description", content: "Find local services by need and location, and send a short, private request for help." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FindSupport,
});

const METHODS = ["Phone call", "SMS", "Through local NGO", "Visit by field coordinator"];
const STEP_LABELS = ["Your need", "Your area", "Available support", "Your request"];

function FindSupport() {
  const { project: preset } = Route.useSearch();
  const { db, themeName, org } = useLookups();
  const t = useT();
  const presetProject = db.projects.find((p) => p.id === preset);
  const [step, setStep] = useState(presetProject ? 3 : 0);
  const [category, setCategory] = useState(presetProject?.theme ?? "");
  const [taluka, setTaluka] = useState(presetProject?.taluka ?? "");
  const [projectId, setProjectId] = useState(presetProject?.id ?? "");
  const [form, setForm] = useState({ firstName: "", method: "", contact: "", details: "", consent: false, publicity: false, assisted: false });
  const [tried, setTried] = useState(false);
  const [ref, setRef] = useState("");

  const matches = publicProjects(db).filter((p) => p.theme === category && p.status !== "Completed");
  const near = matches.filter((p) => p.taluka === taluka);
  const others = matches.filter((p) => p.taluka !== taluka);
  const needsPhone = form.method === "Phone call" || form.method === "SMS";
  const errs = {
    method: form.method ? undefined : "Choose how you would like to be contacted.",
    contact: !needsPhone || /^[6-9]\d{9}$/.test(form.contact) ? undefined : "Enter a 10-digit mobile number.",
    consent: form.consent ? undefined : "Please give your consent so we can respond.",
  };

  if (ref) {
    return (
      <div className="container-page max-w-2xl py-16 md:py-24">
        <CircleCheck className="size-12 text-success" aria-hidden />
        <h1 className="mt-4 t-large">{t("Your request is recorded")}</h1>
        <p className="mt-2 t-body text-muted-foreground">{t("Keep this reference number. You can use it to check the status at any time.")}</p>
        <div className="mt-6 rounded-3xl bg-surface p-6">
          <p className="t-footnote text-muted-foreground">{t("Reference number")}</p>
          <p className="t-hero tabular-nums">{ref}</p>
        </div>
        <Notice className="mt-4" title={t("What happens next")}>
          {t("A reviewer will assign your request to a participating organisation, usually within 3 working days.")} {t("They will contact you through the channel you chose. Your details stay private.")}
        </Notice>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Button asChild size="lg">
            <Link to="/track" search={{ ref }}>
              {t("Track my request")}
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link to="/projects">{t("Explore Projects")}</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageIntro eyebrow={t("No account needed")} title={t("Find Support")} lead={t("Tell us what kind of help you are looking for and where you live. We will show what is available nearby.")}>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="secondary">
            <Link to="/track">{t("Track my request")}</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link to="/feedback">{t("Give feedback or report a concern")}</Link>
          </Button>
        </div>
      </PageIntro>
      <div className="container-page max-w-4xl">
        <ol className="flex gap-1.5" aria-label={t("Steps")}>
          {STEP_LABELS.map((l, i) => (
            <li key={l} className="min-w-0 flex-1">
              <button
                type="button"
                disabled={i > step}
                onClick={() => setStep(i)}
                aria-current={i === step ? "step" : undefined}
                className="w-full cursor-pointer text-left disabled:cursor-default"
              >
                <span className={cn("block h-1 rounded-full", i <= step ? "bg-primary" : "bg-border")} />
                <span className={cn("mt-2 block truncate t-footnote", i === step ? "font-semibold text-foreground" : "text-muted-foreground")}>
                  {i + 1}. {t(l)}
                </span>
              </button>
            </li>
          ))}
        </ol>

        <div className="mt-8">
          {step === 0 ? (
            <section>
              <h2 className="t-title1">{t("What kind of help are you looking for?")}</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {db.themes.map((th) => (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => {
                      setCategory(th.id);
                      setStep(1);
                    }}
                    className={cn("cursor-pointer rounded-3xl border p-5 text-left transition-colors hover:bg-secondary", category === th.id ? "border-primary bg-accent" : "border-border")}
                  >
                    <span className="block t-headline">{t(th.name)}</span>
                    <span className="mt-1 block t-footnote text-muted-foreground">{t(th.blurb)}</span>
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          {step === 1 ? (
            <section>
              <h2 className="t-title1">{t("Which taluka do you live in?")}</h2>
              <p className="mt-1 t-subhead text-muted-foreground">{t("We only need your broad area, not your address.")}</p>
              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
                {db.talukas.map((x) => (
                  <button
                    key={x}
                    type="button"
                    onClick={() => {
                      setTaluka(x);
                      setStep(2);
                    }}
                    className={cn("cursor-pointer rounded-2xl border px-3 py-3 t-subhead font-medium transition-colors hover:bg-secondary", taluka === x ? "border-primary bg-accent" : "border-border")}
                  >
                    {x}
                  </button>
                ))}
              </div>
              <Button variant="ghost" className="mt-6" onClick={() => setStep(0)}>
                <ArrowLeft /> {t("Back")}
              </Button>
            </section>
          ) : null}

          {step === 2 ? (
            <section>
              <h2 className="t-title1">
                {themeName(category)} · {taluka}
              </h2>
              <p className="mt-1 t-subhead text-muted-foreground">{t("Choose a service to ask about, or send a general request and we will find the right organisation.")}</p>
              {[
                { title: "In your taluka", list: near },
                { title: "In other talukas", list: others },
              ].map((g) =>
                g.list.length ? (
                  <div key={g.title} className="mt-6">
                    <h3 className="t-headline">{t(g.title)}</h3>
                    <ul className="mt-3 grid gap-3">
                      {g.list.map((p) => (
                        <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border p-4">
                          <div className="min-w-0">
                            <Link to="/projects/$projectId" params={{ projectId: p.id }} className="t-headline hover:text-primary">
                              {p.title}
                            </Link>
                            <p className="t-footnote text-muted-foreground">
                              {org(p.orgId)?.name} · {p.village}, {p.taluka}
                            </p>
                            <StatusBadge status={p.status} className="mt-2" />
                          </div>
                          <Button
                            size="sm"
                            onClick={() => {
                              setProjectId(p.id);
                              setStep(3);
                            }}
                          >
                            {t("Ask about this")}
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null,
              )}
              {matches.length === 0 ? (
                <div className="mt-6">
                  <Empty title={t("No listed service for this need yet")}>{t("You can still send a general request. A reviewer will look for an organisation that can help.")}</Empty>
                </div>
              ) : null}
              <div className="mt-6 flex flex-wrap gap-2">
                <Button variant="ghost" onClick={() => setStep(1)}>
                  <ArrowLeft /> {t("Back")}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setProjectId("");
                    setStep(3);
                  }}
                >
                  {t("Send a general request")} <ArrowRight />
                </Button>
              </div>
            </section>
          ) : null}

          {step === 3 ? (
            <form
              noValidate
              className="grid max-w-2xl gap-5"
              onSubmit={(e) => {
                e.preventDefault();
                setTried(true);
                if (errs.method || errs.contact || errs.consent) return;
                setRef(
                  createBeneficiaryRequest({
                    category,
                    taluka,
                    firstName: form.firstName.trim(),
                    contactMethod: form.method,
                    contact: needsPhone ? form.contact : "",
                    details: form.details.trim(),
                    publicityConsent: form.publicity,
                    assisted: form.assisted,
                    projectId,
                  }),
                );
                window.scrollTo({ top: 0 });
              }}
            >
              <div>
                <h2 className="t-title1">{t("Send your request")}</h2>
                <p className="mt-1 t-subhead text-muted-foreground">
                  {themeName(category)} · {taluka}
                  {projectId ? ` · ${db.projects.find((p) => p.id === projectId)?.title ?? ""}` : ""}
                </p>
              </div>
              <Notice tone="trust" title={t("We ask only for what is needed")}>
                {t("We never ask for Aadhaar, bank details, caste certificates or medical records. Your request is private and is not shown on any public page.")}
              </Notice>
              <Field label={t("First name or what we should call you")} htmlFor="fs-name" hint={t("Optional")}>
                <Input id="fs-name" value={form.firstName} maxLength={40} onChange={(e) => setForm({ ...form, firstName: e.target.value })} autoComplete="given-name" />
              </Field>
              <Field label={t("How should we contact you?")} required error={tried && errs.method ? t(errs.method) : undefined}>
                <Pick value={form.method} onChange={(v) => setForm({ ...form, method: v })} options={METHODS} placeholder="Choose a contact method" label={t("How should we contact you?")} />
              </Field>
              {needsPhone ? (
                <Field label={t("Mobile number")} htmlFor="fs-phone" required error={tried && errs.contact ? t(errs.contact) : undefined} hint={t("10 digits. Used only to respond to this request.")}>
                  <Input id="fs-phone" inputMode="numeric" value={form.contact} maxLength={10} onChange={(e) => setForm({ ...form, contact: e.target.value.replace(/\D/g, "") })} aria-invalid={tried && !!errs.contact} autoComplete="tel-national" />
                </Field>
              ) : null}
              <Field label={t("Anything that helps us understand your need")} htmlFor="fs-details" hint={t("Optional. Please do not write health, identity or bank details.")}>
                <Textarea id="fs-details" value={form.details} maxLength={500} onChange={(e) => setForm({ ...form, details: e.target.value })} />
              </Field>
              <label className="flex cursor-pointer items-start gap-3 t-subhead">
                <Checkbox checked={form.assisted} onCheckedChange={(c) => setForm({ ...form, assisted: c === true })} className="mt-0.5" />
                <span>{t("I am an NGO worker or field coordinator filling this in on someone's behalf, with their permission.")}</span>
              </label>
              <fieldset className="grid gap-3 rounded-2xl border border-border p-4">
                <legend className="px-1 t-subhead font-semibold">{t("Consent")}</legend>
                <label className="flex cursor-pointer items-start gap-3 t-subhead">
                  <Checkbox checked={form.consent} onCheckedChange={(c) => setForm({ ...form, consent: c === true })} className="mt-0.5" aria-invalid={tried && !!errs.consent} />
                  <span>
                    {t("I agree that ImpactConnect and the assigned organisation may use this information to respond to my request.")} <span className="text-destructive">*</span>
                  </span>
                </label>
                {tried && errs.consent ? (
                  <p className="t-footnote font-medium text-destructive" role="alert">
                    {t(errs.consent)}
                  </p>
                ) : null}
                <label className="flex cursor-pointer items-start gap-3 t-subhead">
                  <Checkbox checked={form.publicity} onCheckedChange={(c) => setForm({ ...form, publicity: c === true })} className="mt-0.5" />
                  <span>
                    {t("Optional: the organisation may ask me later about sharing my story or photo.")}
                    <span className="block t-footnote text-muted-foreground">{t("Saying no does not affect your access to support.")}</span>
                  </span>
                </label>
                <p className="t-footnote text-muted-foreground">
                  {t("Read how we use your information in the")}{" "}
                  <Link to="/privacy" className="text-primary hover:underline">
                    {t("Privacy notice")}
                  </Link>
                  . {t("Consent notice version")} v1.0.
                </p>
              </fieldset>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="ghost" onClick={() => setStep(2)}>
                  <ArrowLeft /> {t("Back")}
                </Button>
                <Button type="submit" size="lg">
                  {t("Send request")}
                </Button>
              </div>
            </form>
          ) : null}
        </div>
      </div>
    </>
  );
}
