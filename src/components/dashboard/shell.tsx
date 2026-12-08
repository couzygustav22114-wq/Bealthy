"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Activity,
  Bell,
  BookmarkCheck,
  CalendarDays,
  ClipboardCheck,
  LayoutDashboard,
  Lock,
  LogIn,
  Settings,
  ShieldCheck,
  SmilePlus,
  Target,
  UserRound,
} from "lucide-react";
import { useAuth } from "@/components/providers/auth";
import { useI18n } from "@/components/providers/i18n";
import { Badge, EmptyState } from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/button";
import { formatDate } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import type { DashboardSection } from "./sections";

export function useDashboardNav() {
  const { t } = useI18n();
  const d = t.dashboard;
  const items: { key: "overview" | DashboardSection; label: string; icon: typeof Activity }[] = [
    { key: "overview", label: d.overview, icon: LayoutDashboard },
    { key: "profile", label: d.profile, icon: UserRound },
    { key: "tests", label: d.tests, icon: ClipboardCheck },
    { key: "saved", label: d.saved, icon: BookmarkCheck },
    { key: "appointments", label: d.appointments, icon: CalendarDays },
    { key: "goals", label: d.goals, icon: Target },
    { key: "training", label: d.training, icon: Activity },
    { key: "mood", label: d.mood, icon: SmilePlus },
    { key: "notifications", label: d.notifications, icon: Bell },
    { key: "settings", label: d.settings, icon: Settings },
    { key: "privacy", label: d.privacy, icon: ShieldCheck },
  ];
  return items;
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { t, href, lang } = useI18n();
  const { user, ready, demo } = useAuth();
  const pathname = usePathname();
  const items = useDashboardNav();
  const base = href("/dashboard");
  const active = pathname === base ? "overview" : pathname.slice(base.length + 1).split("/")[0];

  // Children always render (needed for instant-navigation validation); <AuthGate> inside each page decides what to show.
  if (!ready) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[264px_minmax(0,1fr)]">
        <div className="hidden h-[560px] animate-pulse rounded-[1.25rem] bg-surface-2 lg:block" aria-hidden />
        <div className="min-w-0">{children}</div>
      </div>
    );
  }
  if (!user) return <>{children}</>;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[264px_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="card p-4">
          <div className="flex items-center gap-3 p-2">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-accent to-accent-2 font-heading text-lg font-bold text-white">{initials(user.name)}</span>
            <div className="min-w-0">
              <p className="truncate font-heading font-semibold">{user.name}</p>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                <Badge tone="accent">{t.auth.roles[user.role]}</Badge>
                {demo && <Badge tone="warning">{t.common.demoMode}</Badge>}
              </div>
            </div>
          </div>
          <p className="px-2 pb-2 text-xs text-subtle">
            {t.dashboard.memberSince}: {formatDate(user.createdAt, lang)}
          </p>
          <nav aria-label={t.dashboard.title} className="-mx-1 mt-2 flex gap-1 overflow-x-auto pb-1 lg:mx-0 lg:grid lg:overflow-visible lg:pb-0">
            {items.map((it) => {
              const on = active === it.key;
              return (
                <Link
                  key={it.key}
                  href={it.key === "overview" ? base : `${base}/${it.key}`}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "relative flex shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    on ? "text-accent" : "text-muted hover:bg-surface-2 hover:text-fg",
                  )}
                >
                  {on && <motion.span layoutId="dash-nav" className="absolute inset-0 rounded-xl bg-accent/10" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  <it.icon className="relative size-4" aria-hidden />
                  <span className="relative">{it.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Shows the login prompt instead of personal content when nobody is signed in. */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { t, href } = useI18n();
  const { user, ready } = useAuth();
  const pathname = usePathname();
  if (!ready) return <div className="h-[560px] animate-pulse rounded-[1.25rem] bg-surface-2" aria-busy="true" />;
  if (!user)
    return (
      <div className="mx-auto max-w-lg py-10">
        <EmptyState
          icon={<Lock className="size-5" aria-hidden />}
          title={t.dashboard.title}
          text={t.dashboard.loginPrompt}
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <ButtonLink href={`${href("/login")}?next=${encodeURIComponent(pathname)}`}>
                <LogIn className="size-4" aria-hidden /> {t.nav.login}
              </ButtonLink>
              <ButtonLink href={`${href("/register")}?next=${encodeURIComponent(pathname)}`} variant="secondary">
                {t.nav.register}
              </ButtonLink>
            </div>
          }
        />
      </div>
    );
  return <>{children}</>;
}
