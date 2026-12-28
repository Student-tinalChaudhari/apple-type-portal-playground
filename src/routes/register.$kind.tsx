import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Empty, Field, Notice, Pick, Row, LIMITS } from "@/components/site/kit";
import { MultiChips } from "@/components/site/multi";
import { Upload } from "@/components/site/upload";
import { DOC_TYPES } from "@/data/seed";
import { mutate, nowIso, uid, useDb } from "@/data/store";
import { BUDGET_BANDS } from "@/lib/rules";
import { seo } from "@/lib/seo";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/register/$kind")({
  head: () => seo("Register", "Register on ImpactConnect as an NGO or implementing agency, a company CSR team or an individual donor."),
  component: Register,
});

const ENTITY = ["Public trust", "Society", "Section 8 company", "Community organisation", "Statutory or government-created entity"];
const KINDS = {
  ngo: { title: "Register as NGO / Implementing Agency", steps: ["Account", "Organisation", "Documents", "Review and submit"] },
  company: { title: "Register as Company / CSR team", steps: ["Account", "Company", "CSR preferences", "Review and submit"] },
  donor: { title: "Register as Individual Donor", steps: ["Your details"] },
} as const;

const blank = {
  name: "", email: "", mobile: "", password: "", consent: false,
  legalName: "", entityType: "", regNo: "", pan: "", crn: "", address: "", taluka: "", about: "",
  talukas: [] as string[], themes: [] as string[],
  cin: "", contactName: "", budgetBand: "", contactPref: "",
  docs: {} as Record<string, string>,
};
type Form = typeof blank;
type Errs = Partial<Record<keyof Form, string>>;

function validate(kind: keyof typeof KINDS, step: number, f: Form): Errs {
  const e: Errs = {};
  if (step === 0) {
    if (!f.name.trim()) e.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = "Enter a valid email address.";
    if (f.mobile && !/^[6-9]\d{9}$/.test(f.mobile)) e.mobile = "Enter a 10-digit mobile number.";
    if (f.password.length < 8) e.password = "Use at least 8 characters.";
    if (!f.consent) e.consent = "Please give your consent to continue.";
  }
  if (kind === "ngo" && step === 1) {
    if (!f.legalName.trim()) e.legalName = "Enter the legal name.";
    if (!f.entityType) e.entityType = "Choose the entity type.";
    if (!f.regNo.trim()) e.regNo = "Enter the registration number.";
    if (f.pan && !/^[A-Z]{5}\d{4}[A-Z]$/.test(f.pan)) e.pan = "PAN has 5 letters, 4 digits and 1 letter.";
    if (!f.address.trim()) e.address = "Enter the office address.";
    if (!f.taluka) e.taluka = "Choose the taluka.";
    if (!f.talukas.length) e.talukas = "Choose at least one taluka where you work.";
    if (!f.themes.length) e.themes = "Choose at least one theme.";
  }
  if (kind === "ngo" && step === 2) {
    if (!f.docs["Registration certificate"]) e.docs = "Upload the registration certificate to continue. Other documents can follow later.";
  }
  if (kind === "company" && step === 1) {
    if (!/^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/.test(f.cin)) e.cin = "CIN has 21 characters, for example U15100MH2001PLC130000.";
    if (!f.legalName.trim()) e.legalName = "Enter the registered name.";
    if (!f.contactName.trim()) e.contactName = "Enter the CSR contact person.";
  }
  if (kind === "company" && step === 2) {
    if (!f.themes.length) e.themes = "Choose at least one theme.";
    if (!f.talukas.length) e.talukas = "Choose at least one preferred taluka.";
    if (!f.budgetBand) e.budgetBand = "Choose an indicative budget band.";
  }
  return e;
}

function Register() {
  const { kind: raw } = Route.useParams();
  const db = useDb();
  const t = useT();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [f, setF] = useState<Form>(blank);
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState("");

  if (raw !== "ngo" && raw !== "company" && raw !== "donor") {
    return (
      <div className="container-page py-24">
        <Empty title={t("Choose how you want to register")}>
          <Link to="/sign-in" className="text-primary hover:underline">
            {t("Sign in")}
          </Link>
        </Empty>
      </div>
    );
  }
  const kind = raw;
  const meta = KINDS[kind];
  const last = step === meta.steps.length - 1;
  const errs = validate(kind, step, f);
  const show = (k: keyof Form) => (tried && errs[k] ? t(errs[k] as string) : undefined);
  const set = (patch: Partial<Form>) => setF((s) => ({ ...s, ...patch }));
  const themeOpts = db.themes.map((x) => ({ value: x.id, label: x.short }));
  const talukaOpts = db.talukas.map((x) => ({ value: x, label: x }));

  const submit = () => {
    const at = nowIso();
    if (kind === "ngo") {
      const id = uid("org");
      mutate(
        (d) => {
          d.orgs.push({
            id, name: f.legalName.trim(), entityType: f.entityType, regNo: f.regNo.trim(), pan: f.pan, crn: f.crn.trim(), address: f.address.trim(),
            taluka: f.taluka, talukas: f.talukas, themes: f.themes, contactName: f.name.trim(), email: f.email.trim(), about: f.about.trim() || `${f.legalName.trim()} works in ${f.taluka} taluka.`,
            experienceYears: 0, status: "Submitted", reviewDate: "", refreshDate: "", docsReviewed: false, fieldVisit: false, statusNote: "",
          });
          DOC_TYPES.forEach((type, i) => {
            const file = f.docs[type] ?? "";
            d.docs.push({ id: `${id}-doc-${i}`, orgId: id, type, status: "Pending", note: file ? "" : "Not uploaded yet.", date: at, fileName: file, history: file ? [{ status: "Pending", date: at, note: "Uploaded by organisation." }] : [] });
          });
          d.users.push({ id: uid("usr"), name: f.name.trim(), email: f.email.trim(), roles: ["ngo"], status: "Active", lang: d.session.lang });
          d.session.orgId = id;
          d.session.role = "ngo";
        },
        { action: "Submitted organisation profile", entity: f.legalName.trim(), summary: "Draft → Submitted" },
        { to: "admin", title: "Organisation submitted for review", body: `${f.legalName.trim()} submitted its profile.`, section: "org-review" },
      );
      setDone("ngo");
    } else if (kind === "company") {
      const id = uid("co");
      mutate(
        (d) => {
          d.companies.push({ id, name: f.legalName.trim(), cin: f.cin, contact: f.contactName.trim(), email: f.email.trim(), themes: f.themes, talukas: f.talukas, budgetBand: f.budgetBand, contactPref: f.contactPref || "Portal messages only", about: f.about.trim(), status: "Submitted" });
          d.users.push({ id: uid("usr"), name: f.name.trim(), email: f.email.trim(), roles: ["company"], status: "Active", lang: d.session.lang });
          d.session.companyId = id;
          d.session.role = "company";
        },
        { action: "Submitted company profile", entity: f.legalName.trim(), summary: "Draft → Submitted" },
        { to: "admin", title: "Company submitted for review", body: `${f.legalName.trim()} submitted its profile.`, section: "company-review" },
      );
      setDone("company");
    } else {
      const id = uid("donor");
      mutate(
        (d) => {
          d.users.push({ id: uid("usr"), name: f.name.trim(), email: f.email.trim(), roles: ["donor"], status: "Active", lang: d.session.lang });
          d.session.donorId = id;
          d.session.donorName = f.name.trim();
          d.session.role = "donor";
        },
        { action: "Registered", entity: "Individual donor", summary: f.name.trim() },
      );
      setDone("donor");
    }
    window.scrollTo({ top: 0 });
  };

  if (done) {
    const role = done as "ngo" | "company" | "donor";
    return (
      <div className="container-page max-w-2xl py-16 md:py-24">
        <CircleCheck className="size-12 text-success" aria-hidden />
        <h1 className="mt-4 t-large">{role === "donor" ? t("Welcome to ImpactConnect") : t("Submitted for review")}</h1>
        <p className="mt-2 t-body text-muted-foreground">
          {role === "donor"
            ? t("Your donor account is ready. Browse projects and record a pledge whenever you like.")
            : t("A reviewer will check your profile and documents, usually within 5 working days. You can follow each item in your dashboard.")}
        </p>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Button size="lg" onClick={() => navigate({ to: "/dashboard/$role/$section", params: { role, section: role === "ngo" ? "verification" : role === "company" ? "profile" : "overview" } })}>
            {t("Go to my dashboard")}
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link to="/projects">{t("Explore Projects")}</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page max-w-2xl py-12 md:py-16">
      <h1 className="t-large">{t(meta.title)}</h1>
      <p className="mt-2 t-subhead text-muted-foreground">
        {t("Already registered?")}{" "}
        <Link to="/sign-in" className="text-primary hover:underline">
          {t("Sign in")}
        </Link>
      </p>
      {meta.steps.length > 1 ? (
        <ol className="mt-8 flex gap-1.5" aria-label={t("Steps")}>
          {meta.steps.map((l, i) => (
            <li key={l} className="min-w-0 flex-1" aria-current={i === step ? "step" : undefined}>
              <span className={cn("block h-1 rounded-full", i <= step ? "bg-primary" : "bg-border")} />
              <span className={cn("mt-2 block truncate t-footnote", i === step ? "font-semibold" : "text-muted-foreground")}>
                {i + 1}. {t(l)}
              </span>
            </li>
          ))}
        </ol>
      ) : null}

      <form
        noValidate
        className="mt-8 grid gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
          if (Object.keys(errs).length) return;
          setTried(false);
          if (last) submit();
          else {
            setStep(step + 1);
            window.scrollTo({ top: 0 });
          }
        }}
      >
        {step === 0 ? (
          <>
            <Field label={kind === "donor" ? t("Your name") : t("Contact person's name")} htmlFor="r-name" required error={show("name")}>
              <Input id="r-name" value={f.name} maxLength={100} onChange={(e) => set({ name: e.target.value })} autoComplete="name" />
            </Field>
            <Field label={t("Email")} htmlFor="r-email" required error={show("email")}>
              <Input id="r-email" type="email" value={f.email} maxLength={200} onChange={(e) => set({ email: e.target.value })} autoComplete="email" />
            </Field>
            <Field label={t("Mobile number")} htmlFor="r-mobile" hint={t("Optional. 10 digits.")} error={show("mobile")}>
              <Input id="r-mobile" inputMode="numeric" value={f.mobile} maxLength={10} onChange={(e) => set({ mobile: e.target.value.replace(/\D/g, "") })} autoComplete="tel-national" />
            </Field>
            <Field label={t("Create a password")} htmlFor="r-pw" required hint={t("At least 8 characters.")} error={show("password")}>
              <Input id="r-pw" type="password" value={f.password} maxLength={100} onChange={(e) => set({ password: e.target.value })} autoComplete="new-password" />
            </Field>
            <div>
              <label className="flex cursor-pointer items-start gap-3 t-subhead">
                <Checkbox checked={f.consent} onCheckedChange={(c) => set({ consent: c === true })} className="mt-0.5" />
                <span>
                  {t("I have read the")}{" "}
                  <Link to="/privacy" className="text-primary hover:underline">
                    {t("Privacy notice")}
                  </Link>{" "}
                  {t("and agree that ImpactConnect may store these details to run my account.")}
                </span>
              </label>
              {show("consent") ? (
                <p className="mt-1 t-footnote font-medium text-destructive" role="alert">
                  {show("consent")}
                </p>
              ) : null}
            </div>
            {kind === "donor" ? <Notice>{t(LIMITS.funds)} {t(LIMITS.receipts)}</Notice> : null}
          </>
        ) : null}

        {kind === "ngo" && step === 1 ? (
          <>
            <Field label={t("Legal name of the organisation")} htmlFor="r-legal" required error={show("legalName")}>
              <Input id="r-legal" value={f.legalName} maxLength={150} onChange={(e) => set({ legalName: e.target.value })} />
            </Field>
            <Field label={t("Entity type")} required error={show("entityType")}>
              <Pick value={f.entityType} onChange={(v) => set({ entityType: v })} options={ENTITY} placeholder="Choose entity type" label={t("Entity type")} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t("Registration number")} htmlFor="r-reg" required error={show("regNo")}>
                <Input id="r-reg" value={f.regNo} maxLength={40} onChange={(e) => set({ regNo: e.target.value })} />
              </Field>
              <Field label="PAN" htmlFor="r-pan" hint={t("Example: AAATA1234K")} error={show("pan")}>
                <Input id="r-pan" value={f.pan} maxLength={10} onChange={(e) => set({ pan: e.target.value.toUpperCase() })} />
              </Field>
            </div>
            <Field label={t("CSR-1 registration number (CRN)")} htmlFor="r-crn" hint={t("Only if your organisation has filed Form CSR-1.")}>
              <Input id="r-crn" value={f.crn} maxLength={20} onChange={(e) => set({ crn: e.target.value.toUpperCase() })} />
            </Field>
            <Field label={t("Office address")} htmlFor="r-addr" required error={show("address")}>
              <Textarea id="r-addr" value={f.address} maxLength={300} onChange={(e) => set({ address: e.target.value })} />
            </Field>
            <Field label={t("Office taluka")} required error={show("taluka")}>
              <Pick value={f.taluka} onChange={(v) => set({ taluka: v })} options={db.talukas} placeholder="Choose a taluka" label={t("Office taluka")} />
            </Field>
            <Field label={t("Talukas where you work")} required error={show("talukas")}>
              <MultiChips value={f.talukas} onChange={(v) => set({ talukas: v })} options={talukaOpts} label={t("Talukas where you work")} />
            </Field>
            <Field label={t("Themes")} required error={show("themes")}>
              <MultiChips value={f.themes} onChange={(v) => set({ themes: v })} options={themeOpts} label={t("Themes")} />
            </Field>
            <Field label={t("About your work")} htmlFor="r-about" hint={t("Optional. Two or three sentences.")}>
              <Textarea id="r-about" value={f.about} maxLength={600} onChange={(e) => set({ about: e.target.value })} />
            </Field>
          </>
        ) : null}

        {kind === "ngo" && step === 2 ? (
          <>
            <Notice tone="trust" title={t("Your documents stay private")}>
              {t("Only reviewers see the files. Public pages show only the status of each document. PDF, JPG or PNG, up to 5 MB each.")}
            </Notice>
            <ul className="grid gap-0 rounded-2xl border border-border px-4">
              {DOC_TYPES.map((type) => (
                <li key={type} className="grid gap-2 border-b border-border py-3 last:border-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                  <span className="t-subhead font-medium">
                    {t(type)}
                    {type === "Registration certificate" ? <span className="text-destructive"> *</span> : null}
                  </span>
                  <Upload label={t(type)} value={f.docs[type] ?? ""} onChange={(name) => set({ docs: { ...f.docs, [type]: name } })} />
                </li>
              ))}
            </ul>
            {show("docs") ? (
              <p className="t-footnote font-medium text-destructive" role="alert">
                {show("docs")}
              </p>
            ) : null}
          </>
        ) : null}

        {kind === "company" && step === 1 ? (
          <>
            <Field label={t("Corporate Identification Number (CIN)")} htmlFor="r-cin" required hint={t("21 characters.")} error={show("cin")}>
              <Input id="r-cin" value={f.cin} maxLength={21} onChange={(e) => set({ cin: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") })} />
            </Field>
            <Field label={t("Registered company name")} htmlFor="r-legal" required error={show("legalName")}>
              <Input id="r-legal" value={f.legalName} maxLength={150} onChange={(e) => set({ legalName: e.target.value })} />
            </Field>
            <Field label={t("CSR contact person")} htmlFor="r-contact" required error={show("contactName")}>
              <Input id="r-contact" value={f.contactName} maxLength={100} onChange={(e) => set({ contactName: e.target.value })} />
            </Field>
            <Field label={t("About the company and its CSR policy")} htmlFor="r-about" hint={t("Optional.")}>
              <Textarea id="r-about" value={f.about} maxLength={600} onChange={(e) => set({ about: e.target.value })} />
            </Field>
          </>
        ) : null}

        {kind === "company" && step === 2 ? (
          <>
            <Field label={t("CSR policy themes")} required error={show("themes")}>
              <MultiChips value={f.themes} onChange={(v) => set({ themes: v })} options={themeOpts} label={t("CSR policy themes")} />
            </Field>
            <Field label={t("Preferred talukas")} required error={show("talukas")}>
              <MultiChips value={f.talukas} onChange={(v) => set({ talukas: v })} options={talukaOpts} label={t("Preferred talukas")} />
            </Field>
            <Field label={t("Indicative budget band per project")} required error={show("budgetBand")}>
              <Pick value={f.budgetBand} onChange={(v) => set({ budgetBand: v })} options={BUDGET_BANDS} placeholder="Choose a band" label={t("Indicative budget band per project")} />
            </Field>
            <Field label={t("Contact preference")}>
              <Pick value={f.contactPref} onChange={(v) => set({ contactPref: v })} options={["Portal messages only", "Portal messages, then scheduled call"]} placeholder="Choose a preference" label={t("Contact preference")} />
            </Field>
          </>
        ) : null}

        {kind !== "donor" && last ? (
          <>
            <dl className="rounded-2xl border border-border px-4">
              <Row label={t("Contact")}>
                {f.name} · {f.email}
              </Row>
              <Row label={kind === "ngo" ? t("Legal name") : t("Registered company name")}>{f.legalName}</Row>
              {kind === "ngo" ? (
                <>
                  <Row label={t("Entity type")}>{t(f.entityType)}</Row>
                  <Row label={t("Registration number")}>{f.regNo}</Row>
                  <Row label={t("Documents uploaded")}>
                    {Object.values(f.docs).filter(Boolean).length} / {DOC_TYPES.length}
                  </Row>
                </>
              ) : (
                <>
                  <Row label="CIN">{f.cin}</Row>
                  <Row label={t("Budget band")}>{t(f.budgetBand)}</Row>
                </>
              )}
              <Row label={t("Themes")}>{f.themes.map((x) => t(db.themes.find((y) => y.id === x)?.short ?? x)).join(", ")}</Row>
              <Row label={t("Talukas")}>{f.talukas.join(", ")}</Row>
            </dl>
            <Notice title={kind === "ngo" ? t(LIMITS.funding) : t(LIMITS.diligence)}>
              {kind === "ngo"
                ? t("A review by ImpactConnect is a platform check. It is not a government certification.")
                : t("Platform review labels support, and never replace, your own legal and financial review.")}
            </Notice>
          </>
        ) : null}

        <div className="flex flex-wrap gap-2">
          {step > 0 ? (
            <Button type="button" variant="ghost" onClick={() => { setStep(step - 1); setTried(false); }}>
              <ArrowLeft /> {t("Back")}
            </Button>
          ) : null}
          <Button type="submit" size="lg">
            {last ? (kind === "donor" ? t("Create account") : t("Submit for review")) : t("Continue")}
          </Button>
        </div>
      </form>
    </div>
  );
}
