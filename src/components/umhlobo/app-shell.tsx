import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { ArrowLeft, HeartHandshake, Home, Info, MessageCircle, Pill, Settings2, UsersRound } from "lucide-react";
import type { ReactNode } from "react";
import clinicLogo from "@/assets/philani-clinic-logo.png.asset.json";
import { useAppState } from "@/lib/preferences";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useAppState();
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isHome = pathname === "/" || pathname === "/chat";

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto grid h-16 max-w-3xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4">
          <div className="flex min-w-0 items-center gap-2">
            {!isHome && (
              <button
                type="button"
                onClick={() => router.history.back()}
                className="inline-flex h-11 shrink-0 items-center gap-1 rounded-full px-3 text-base font-bold text-primary hover:bg-accent"
              >
                <ArrowLeft className="size-5" aria-hidden />
                <span className="hidden sm:inline">{t("back")}</span>
                <span className="sr-only sm:hidden">{t("back")}</span>
              </button>
            )}
            <Link to="/home" className="flex min-w-0 items-center gap-2 rounded-full pr-2">
              <img
                src={clinicLogo.url}
                alt="Philani Clinic logo"
                className="size-10 shrink-0 rounded-xl border border-border bg-background object-cover"
              />
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-lg font-extrabold text-foreground">{t("appName")}</span>
                <span className="block truncate text-xs font-semibold text-muted-foreground">
                  {t("clinicName")}
                </span>
              </span>
            </Link>
          </div>
          <div className="flex items-center gap-2">
            {pathname === "/chat" && (
              <Link
                to="/staff"
                className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-sky-soft px-3 text-sm font-bold text-primary hover:bg-sky"
              >
                <UsersRound className="size-5" aria-hidden />
                <span className="hidden sm:inline">{t("optStaff")}</span>
                <span className="sm:hidden">Staff</span>
              </Link>
            )}
            <Link
              to="/settings"
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-border px-3 text-sm font-bold text-foreground hover:bg-accent"
              activeProps={{ className: "bg-accent" }}
            >
              <Settings2 className="size-5" aria-hidden />
              <span>{t("settings")}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className={cn("mx-auto w-full max-w-3xl flex-1", pathname === "/chat" ? "pb-20" : "pb-28")}>{children}</main>

      <BottomNav />
    </div>
  );
}

const NAV_ITEMS = [
  { to: "/chat", icon: MessageCircle, label: "navChat" },
  { to: "/medication", icon: Pill, label: "navMedication" },
  { to: "/home", icon: Home, label: "navHome" },
  { to: "/clinic", icon: Info, label: "navClinic" },
  { to: "/help", icon: HeartHandshake, label: "navHelp" },
] as const;

function BottomNav() {
  const { t } = useAppState();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto grid h-20 max-w-3xl grid-cols-5">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <li key={to} className="flex">
            <Link
              to={to}
              activeOptions={{ exact: to === "/home" }}
              className="group flex flex-1 flex-col items-center justify-center gap-1 text-xs font-bold text-muted-foreground sm:text-sm"
              activeProps={{ className: "is-active text-primary", "aria-current": "page" }}
            >
              <span
                className={cn(
                  "flex h-9 w-14 items-center justify-center rounded-full transition-colors",
                  "group-[.is-active]:bg-sky-soft group-hover:bg-muted",
                )}
              >
                <Icon className="size-6" aria-hidden />
              </span>
              <span className="max-w-full truncate px-1">{t(label)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
