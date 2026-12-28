import { useRef } from "react";
import { Paperclip, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n";

const MAX = 5 * 1024 * 1024;
const TYPES = ["application/pdf", "image/jpeg", "image/png"];

/** Demo upload: only the file name is kept. Type and size are checked like the real flow will. */
export function Upload({ value, onChange, label }: { value: string; onChange: (name: string) => void; label: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const t = useT();
  return (
    <div className="flex min-w-0 items-center gap-2">
      <input
        ref={ref}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        className="sr-only"
        aria-label={label}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          if (!TYPES.includes(f.type)) toast.error(t("Use a PDF, JPG or PNG file."));
          else if (f.size > MAX) toast.error(t("File is larger than 5 MB."));
          else onChange(f.name);
          e.target.value = "";
        }}
      />
      {value ? (
        <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-secondary py-1 pl-3 pr-1 t-footnote">
          <Paperclip className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">{value}</span>
          <button type="button" className="grid size-6 cursor-pointer place-items-center rounded-full hover:bg-border" aria-label={`${t("Remove")} ${value}`} onClick={() => onChange("")}>
            <X className="size-3.5" />
          </button>
        </span>
      ) : null}
      <Button type="button" variant="outline" size="sm" onClick={() => ref.current?.click()}>
        {value ? t("Replace") : t("Choose file")}
      </Button>
    </div>
  );
}
