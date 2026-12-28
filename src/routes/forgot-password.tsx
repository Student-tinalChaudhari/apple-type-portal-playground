import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/site/kit";
import { seo } from "@/lib/seo";
import { useT } from "@/i18n";

export const Route = createFileRoute("/forgot-password")({
  head: () => seo("Forgot password", "Reset the password for your ImpactConnect account."),
  component: Forgot,
});

function Forgot() {
  const t = useT();
  const [email, setEmail] = useState("");
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const bad = !/^\S+@\S+\.\S+$/.test(email.trim());
  return (
    <div className="container-page max-w-md py-16 md:py-24">
      {sent ? (
        <>
          <MailCheck className="size-12 text-primary" aria-hidden />
          <h1 className="mt-4 t-large">{t("Check your email")}</h1>
          <p className="mt-2 t-body text-muted-foreground">{t("If an account exists for that address, a reset link is on its way. In this demonstration no email is actually sent.")}</p>
          <Button asChild size="lg" className="mt-6">
            <Link to="/sign-in">{t("Back to sign in")}</Link>
          </Button>
        </>
      ) : (
        <form
          noValidate
          className="grid gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            setTried(true);
            if (!bad) setSent(true);
          }}
        >
          <div>
            <h1 className="t-large">{t("Forgot password")}</h1>
            <p className="mt-2 t-body text-muted-foreground">{t("Enter your account email and we will send a reset link.")}</p>
          </div>
          <Field label={t("Email")} htmlFor="fp-email" required error={tried && bad ? t("Enter a valid email address.") : undefined}>
            <Input id="fp-email" type="email" value={email} maxLength={200} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </Field>
          <Button type="submit" size="lg">
            {t("Send reset link")}
          </Button>
          <Link to="/sign-in" className="t-subhead text-primary hover:underline">
            {t("Back to sign in")}
          </Link>
        </form>
      )}
    </div>
  );
}
