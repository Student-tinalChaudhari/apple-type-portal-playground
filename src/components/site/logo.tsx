export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="15" className="fill-primary" />
      <circle cx="25" cy="32" r="11" fill="none" strokeWidth="5" className="stroke-primary-foreground" />
      <circle cx="39" cy="32" r="11" fill="none" strokeWidth="5" className="stroke-primary-foreground" opacity=".72" />
    </svg>
  );
}
