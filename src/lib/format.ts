const inrFmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export const inr = (n: number) => inrFmt.format(n);
export const inrShort = (n: number) => {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2).replace(/\.?0+$/, "")} crore`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1).replace(/\.0$/, "")} lakh`;
  return inr(n);
};
const dFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
const dtFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Kolkata",
});
/** Dates are stored in UTC and shown in India Standard Time. */
export const fmtDate = (iso: string) => (iso ? dFmt.format(new Date(iso)) : "—");
export const fmtDateTime = (iso: string) => (iso ? `${dtFmt.format(new Date(iso))} IST` : "—");

export function downloadCsv(filename: string, rows: Record<string, string | number>[]) {
  const first = rows[0];
  if (!first) return;
  const cols = Object.keys(first);
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = [cols.map(esc).join(","), ...rows.map((r) => cols.map((c) => esc(r[c] ?? "")).join(","))].join("\n");
  const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function downloadText(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
/** Demo stand-in for a stored file: downloads a small note instead of the real document. */
export const downloadDemoFile = (name: string) =>
  downloadText(`${name.replace(/\.[a-z0-9]+$/i, "")}.txt`, `ImpactConnect demonstration file\n\nThis stands in for "${name}". Real files are stored and served securely in phase 2.\n`);
