import { Check } from "lucide-react";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";

export function MultiChips({ value, onChange, options, label }: { value: string[]; onChange: (v: string[]) => void; options: readonly { value: string; label: string }[]; label: string }) {
  const t = useT();
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((o) => {
        const on = value.includes(o.value);
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((x) => x !== o.value) : [...value, o.value])}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 t-footnote font-medium transition-colors",
              on ? "border-primary bg-primary text-primary-foreground" : "border-hairline hover:bg-secondary",
            )}
          >
            {on ? <Check className="size-3.5" aria-hidden /> : null}
            {t(o.label)}
          </button>
        );
      })}
    </div>
  );
}
