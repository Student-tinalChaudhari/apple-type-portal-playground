import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, Notice, Pick } from "@/components/site/kit";
import { setRole } from "@/data/store";
import { DASH_ROLES, ROLE_META, type DashRole } from "@/dashboard/nav";
import { seo } from "@/lib/seo";
import { useT } from "@/i18n";

export const Route = createFileRoute("/sign-in")({
  head: () => seo("Sign in", "Sign in to ImpactConnect as an NGO, company, donor, beneficiary, administrator or field verifier."),
  component: SignIn,
});

function SignIn() {
  const t = useT();
  const navigate = useNavigate();
  const [f, setF] = useState({ email: "", password: "", role: "" });
  const [tried, setTried] = useState(false);
  const enter = (r: DashRole) => {
    setRole(r);
    toast.success(`${t("Signed in as")} ${t(ROLE_META[r].short)}`);
    navigate({ to: "/dashboard/$role/$section", params: { role: r, section: ROLE_META[r].home } });
  };
  const errs = {
    email: /^\S+@\S+\.\S+$/.test(f.email.trim()) ? undefined : "Enter a valid email address.",
    password: f.password.length >= 8 ? undefined : "Enter your password (at least 8 characters).",
    role: f.role ? undefined : "Choose the role to sign in as.",
  };
  return (
    <div className="container-page grid gap-10 py-12 md:py-20 lg:grid-cols-2">
      <section>
        <h1 className="t-large md:t-hero">{t("Sign in")}</h1>
        <p className="mt-3 max-w-md t-body text-muted-foreground">{t("This is a demonstration. Choose a role to open its dashboard instantly. No password is needed.")}</p>
        <ul className="mt-8 grid gap-2.5">
          {DASH_ROLES.map((r) => (
            <li key={r}>
              <button type="button" onClick={() => enter(r)} className="grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border p-4 text-left transition-colors hover:bg-secondary">
                <span className="min-w-0">
                  <span className="block t-headline">{t(ROLE_META[r].label)}</span>
                  <span className="block t-footnote text-muted-foreground">{t(ROLE_META[r].blurb)}</span>
                </span>
                <ArrowRight className="size-5 text-primary" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-3xl bg-surface p-6 md:p-8 lg:self-start">
        <h2 className="t-title2">{t("Sign in with email")}</h2>
        <form
          noValidate
          className="mt-5 grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            setTried(true);
            if (errs.email || errs.password || errs.role) return;
            enter(f.role as DashRole);
          }}
        >
          <Field label={t("Email")} htmlFor="si-email" required error={tried && errs.email ? t(errs.email) : undefined}>
            <Input id="si-email" type="email" value={f.email} maxLength={200} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" />
          </Field>
          <Field label={t("Password")} htmlFor="si-pw" required error={tried && errs.password ? t(errs.password) : undefined}>
            <Input id="si-pw" type="password" value={f.password} maxLength={100} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="current-password" />
          </Field>
          <Field label={t("Role")} required error={tried && errs.role ? t(errs.role) : undefined}>
            <Pick value={f.role} onChange={(v) => setF({ ...f, role: v })} options={DASH_ROLES.map((r) => ({ value: r, label: ROLE_META[r].label }))} placeholder="Choose a role" label={t("Role")} />
          </Field>
          <Button type="submit" size="lg">
            {t("Sign in")}
          </Button>
          <Link to="/forgot-password" className="t-subhead text-primary hover:underline">
            {t("Forgot password?")}
          </Link>
        </form>
        <Notice className="mt-6 bg-background">{t("In this demonstration any email and password are accepted. Real sign-in arrives in phase 2.")}</Notice>
        <p className="mt-6 t-subhead text-muted-foreground">
          {t("New here?")}{" "}
          {(["ngo", "company", "donor"] as const).map((k, i) => (
            <span key={k}>
              {i ? " · " : ""}
              <Link to="/register/$kind" params={{ kind: k }} className="text-primary hover:underline">
                {t(ROLE_META[k].short)}
              </Link>
            </span>
          ))}
        </p>
      </section>
    </div>
  );
}
