import type { ReactNode } from "react";
import { useT } from "@/i18n";
import { PageIntro } from "./kit";

export function DocPage({ eyebrow, title, lead, sections, children }: { eyebrow?: string; title: string; lead?: string; sections: readonly { h: string; p?: readonly string[]; li?: readonly string[] }[]; children?: ReactNode }) {
  const t = useT();
  return (
    <>
      <PageIntro {...(eyebrow ? { eyebrow: t(eyebrow) } : {})} title={t(title)} {...(lead ? { lead: t(lead) } : {})} />
      <div className="container-page max-w-3xl">
        {sections.map((s) => (
          <section key={s.h} className="mb-10">
            <h2 className="t-title2">{t(s.h)}</h2>
            {s.p?.map((x) => (
              <p key={x} className="mt-3 t-body text-muted-foreground">
                {t(x)}
              </p>
            ))}
            {s.li ? (
              <ul className="mt-3 grid gap-2 t-body text-muted-foreground">
                {s.li.map((x) => (
                  <li key={x} className="flex gap-2.5">
                    <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                    {t(x)}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
        {children}
      </div>
    </>
  );
}
