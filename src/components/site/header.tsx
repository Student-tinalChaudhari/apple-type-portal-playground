import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Bell, ChevronDown, LayoutDashboard, LogOut, Menu, RotateCcw, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { mutate, resetDemo, setLang, setRole, useDb } from "@/data/store";
import { DASH_ROLES, ROLE_META, isDashRole } from "@/dashboard/nav";
import { publicProjects } from "@/lib/rules";
import { fmtDateTime } from "@/lib/format";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";
import { LogoMark } from "./logo";

const NAV = [
  { to: "/projects", label: "Explore Projects" },
  { to: "/organisations", label: "Organisations" },
  { to: "/find-support", label: "Find Support" },
  { to: "/rfps", label: "RFPs" },
  { to: "/about", label: "About" },
  { to: "/faqs", label: "FAQs" },
  { to: "/contact", label: "Contact" },
] as const;

export function LangSwitch({ className }: { className?: string }) {
  const lang = useDb().session.lang;
  return (
    <div className={cn("inline-flex rounded-full bg-secondary p-0.5", className)} role="group" aria-label="Language">
      {(["en", "mr"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={cn(
            "cursor-pointer rounded-full px-3 py-1 t-footnote font-medium transition-colors",
            lang === l ? "bg-background text-foreground shadow-soft" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {l === "en" ? "English" : "मराठी"}
        </button>
      ))}
    </div>
  );
}

function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const db = useDb();
  const t = useT();
  const navigate = useNavigate();
  const projects = useMemo(() => publicProjects(db), [db]);
  const orgs = db.orgs.filter((o) => o.status === "Reviewed for Listing" || o.status === "Review Update Required");
  const go = (fn: () => void) => {
    onOpenChange(false);
    fn();
  };
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder={t("Search projects and organisations")} />
      <CommandList>
        <CommandEmpty>{t("Nothing found. Try a taluka, theme or organisation name.")}</CommandEmpty>
        <CommandGroup heading={t("Projects")}>
          {projects.map((p) => (
            <CommandItem
              key={p.id}
              value={`${p.title} ${p.taluka} ${p.village}`}
              onSelect={() => go(() => navigate({ to: "/projects/$projectId", params: { projectId: p.id } }))}
            >
              <span className="truncate">{p.title}</span>
              <span className="ml-auto shrink-0 t-caption text-muted-foreground">{p.taluka}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading={t("Organisations")}>
          {orgs.map((o) => (
            <CommandItem
              key={o.id}
              value={`${o.name} ${o.taluka}`}
              onSelect={() => go(() => navigate({ to: "/organisations/$orgId", params: { orgId: o.id } }))}
            >
              <span className="truncate">{o.name}</span>
              <span className="ml-auto shrink-0 t-caption text-muted-foreground">{o.taluka}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

function Bell_() {
  const db = useDb();
  const t = useT();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const role = db.session.role;
  const items = db.notifications.filter((n) => n.to === role).slice(0, 6);
  const unread = db.notifications.filter((n) => n.to === role && !n.read).length;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`${t("Notifications")}${unread ? ` (${unread})` : ""}`}>
          <Bell />
          {unread ? (
            <span className="absolute right-1 top-1 grid min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] font-semibold leading-4 text-destructive-foreground">
              {unread}
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[340px] rounded-2xl p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="t-headline">{t("Notifications")}</p>
          {isDashRole(role) && unread ? (
            <button
              type="button"
              className="cursor-pointer t-footnote font-medium text-primary hover:underline"
              onClick={() =>
                mutate((d) => {
                  d.notifications.forEach((n) => {
                    if (n.to === role) n.read = true;
                  });
                })
              }
            >
              {t("Mark all read")}
            </button>
          ) : null}
        </div>
        {!isDashRole(role) ? (
          <div className="p-4 t-subhead text-muted-foreground">
            <p>{t("Sign in to see updates about your projects, requests and pledges.")}</p>
            <Button asChild size="sm" className="mt-3" onClick={() => setOpen(false)}>
              <Link to="/sign-in">{t("Sign in")}</Link>
            </Button>
          </div>
        ) : items.length === 0 ? (
          <p className="p-4 t-subhead text-muted-foreground">{t("You're all caught up.")}</p>
        ) : (
          <ul className="max-h-[380px] overflow-y-auto">
            {items.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  className="flex w-full cursor-pointer gap-3 border-b border-border px-4 py-3 text-left last:border-0 hover:bg-secondary"
                  onClick={() => {
                    setOpen(false);
                    mutate((d) => {
                      const x = d.notifications.find((y) => y.id === n.id);
                      if (x) x.read = true;
                    });
                    navigate({ to: "/dashboard/$role/$section", params: { role, section: n.section } });
                  }}
                >
                  <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-primary")} aria-hidden />
                  <span className="min-w-0">
                    <span className="block t-subhead font-semibold">{n.title}</span>
                    <span className="block t-footnote text-muted-foreground">{n.body}</span>
                    <span className="mt-0.5 block t-caption text-muted-foreground">{fmtDateTime(n.at)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {isDashRole(role) ? (
          <div className="border-t border-border p-2">
            <Button asChild variant="ghost" size="sm" className="w-full" onClick={() => setOpen(false)}>
              <Link to="/dashboard/$role/$section" params={{ role, section: "notifications" }}>
                {t("See all notifications")}
              </Link>
            </Button>
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}

export function SiteHeader() {
  const db = useDb();
  const t = useT();
  const navigate = useNavigate();
  const role = db.session.role;
  const [search, setSearch] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    document.documentElement.lang = db.session.lang;
  }, [db.session.lang]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const switchTo = (r: (typeof DASH_ROLES)[number]) => {
    setRole(r);
    toast.success(`${t("Now viewing as")} ${t(ROLE_META[r].short)}`);
    navigate({ to: "/dashboard/$role/$section", params: { role: r, section: ROLE_META[r].home } });
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-border glass">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
        {t("Skip to content")}
      </a>
      <div className="container-page flex h-14 items-center gap-3">
        <Link to="/" className="flex shrink-0 items-center gap-2" aria-label="ImpactConnect home">
          <LogoMark className="size-7" />
          <span className="t-headline tracking-tight">ImpactConnect</span>
        </Link>

        <nav className="ml-4 hidden items-center gap-0.5 xl:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="rounded-full px-3 py-1.5 text-[14px] text-foreground/80 transition-colors hover:text-foreground"
              activeProps={{ className: "bg-secondary !text-foreground font-medium" }}
            >
              {t(n.label)}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => setSearch(true)} aria-label={t("Search")}>
            <Search />
          </Button>
          <LangSwitch className="hidden md:inline-flex" />
          <Bell_ />

          {isDashRole(role) ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="sm" className="ml-1 max-w-[46vw]">
                  <span className="truncate">{t(ROLE_META[role].short)}</span>
                  <ChevronDown />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 rounded-2xl p-1.5">
                <DropdownMenuLabel className="t-footnote font-normal text-muted-foreground">
                  {t("Signed in as (demo)")}
                  <span className="block t-subhead font-semibold text-foreground">{t(ROLE_META[role].label)}</span>
                </DropdownMenuLabel>
                <DropdownMenuItem asChild>
                  <Link to="/dashboard/$role/$section" params={{ role, section: ROLE_META[role].home }}>
                    <LayoutDashboard /> {t("My dashboard")}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="t-caption font-medium uppercase tracking-wide text-muted-foreground">
                  {t("Switch demo role")}
                </DropdownMenuLabel>
                {DASH_ROLES.filter((r) => r !== role).map((r) => (
                  <DropdownMenuItem key={r} onSelect={() => switchTo(r)}>
                    {t(ROLE_META[r].short)}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => {
                    resetDemo();
                    toast.success(t("Demo data reset"));
                    navigate({ to: "/" });
                  }}
                >
                  <RotateCcw /> {t("Reset demo data")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => {
                    setRole("public");
                    toast(t("Signed out"));
                    navigate({ to: "/" });
                  }}
                >
                  <LogOut /> {t("Sign out")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link to="/sign-in">{t("Sign in")}</Link>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" className="ml-1">
                    {t("Register")} <ChevronDown />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60 rounded-2xl p-1.5">
                  <DropdownMenuItem asChild>
                    <Link to="/register/$kind" params={{ kind: "ngo" }}>
                      {t("NGO / Implementing Agency")}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/register/$kind" params={{ kind: "company" }}>
                      {t("Company / CSR team")}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/register/$kind" params={{ kind: "donor" }}>
                      {t("Individual Donor")}
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}

          <Sheet open={menu} onOpenChange={setMenu}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="xl:hidden" aria-label={t("Menu")}>
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[86vw] overflow-y-auto sm:max-w-sm">
              <SheetHeader>
                <SheetTitle>{t("Menu")}</SheetTitle>
                <SheetDescription className="sr-only">Site navigation</SheetDescription>
              </SheetHeader>
              <nav className="mt-4 grid" aria-label="Mobile">
                {NAV.map((n) => (
                  <Link
                    key={n.to}
                    to={n.to}
                    onClick={() => setMenu(false)}
                    className="border-b border-border py-3.5 t-title3 font-medium"
                  >
                    {t(n.label)}
                  </Link>
                ))}
                {!isDashRole(role) ? (
                  <Link to="/sign-in" onClick={() => setMenu(false)} className="border-b border-border py-3.5 t-title3 font-medium text-primary">
                    {t("Sign in")}
                  </Link>
                ) : null}
              </nav>
              <LangSwitch className="mt-6" />
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <SearchDialog open={search} onOpenChange={setSearch} />
    </header>
  );
}
