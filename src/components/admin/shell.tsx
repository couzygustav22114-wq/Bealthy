"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ClipboardList,
  FlaskConical,
  FolderTree,
  Languages,
  LayoutDashboard,
  Lock,
  LogIn,
  Mail,
  MessageSquareWarning,
  Settings,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";
import { useAuth } from "@/components/providers/auth";
import { useI18n } from "@/components/providers/i18n";
import { Badge, EmptyState } from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/button";
import { useApplications } from "@/lib/store/applications";
import { cn } from "@/lib/utils";
import type { AdminModule } from "./sections";

const icons: Record<"overview" | AdminModule, typeof Users> = {
  overview: LayoutDashboard,
  users: Users,
  specialists: Stethoscope,
  verification: ShieldCheck,
  articles: BookOpen,
  research: FlaskConical,
  categories: FolderTree,
  assessments: ClipboardList,
  appointments: CalendarDays,
  moderation: MessageSquareWarning,
  translations: Languages,
  newsletter: Mail,
  analytics: BarChart3,
  settings: Settings,
};

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { t, href } = useI18n();
  const { user, ready, demo } = useAuth();
  const [apps] = useApplications();
  const pathname = usePathname();
  const base = href("/admin");
  const active = pathname === base ? "overview" : pathname.slice(base.length + 1).split("/")[0];
  const pending = apps.filter((a) => a.status === "pending").length;
  if (!ready || user?.role !== "admin") return <>{children}</>;
  const keys = Object.keys(icons) as ("overview" | AdminModule)[];
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[256px_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="card p-4">
          <div className="flex items-center justify-between gap-2 px-2 pb-3">
            <p className="font-heading font-bold leading-tight">{t.admin.title}</p>
            {demo && <Badge tone="warning">{t.common.demoMode}</Badge>}
          </div>
          <nav aria-label={t.admin.title} className="-mx-1 flex gap-1 overflow-x-auto pb-1 lg:mx-0 lg:grid lg:overflow-visible lg:pb-0">
            {keys.map((k) => {
              const Icon = icons[k];
              const on = active === k;
              return (
                <Link
                  key={k}
                  href={k === "overview" ? base : `${base}/${k}`}
                  aria-current={on ? "page" : undefined}
                  className={cn("relative flex shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium", on ? "text-accent" : "text-muted hover:bg-surface-2 hover:text-fg")}
                >
                  {on && <motion.span layoutId="admin-nav" className="absolute inset-0 rounded-xl bg-accent/10" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  <Icon className="relative size-4" aria-hidden />
                  <span className="relative">{t.admin.modules[k]}</span>
                  {k === "verification" && pending > 0 && <span className="relative ml-auto grid min-w-5 place-items-center rounded-full bg-warning px-1.5 text-[0.65rem] font-bold text-white">{pending}</span>}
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

/** Client-side role gate (demo). With Supabase, the admin layout also checks the role on the server. */
export function AdminGate({ children }: { children: React.ReactNode }) {
  const { t, href } = useI18n();
  const { user, ready } = useAuth();
  const pathname = usePathname();
  if (!ready) return <div className="h-[560px] animate-pulse rounded-[1.25rem] bg-surface-2" aria-busy="true" />;
  if (user?.role !== "admin") return <AdminForbidden loginHref={`${href("/login")}?next=${encodeURIComponent(pathname)}`} hint={t.admin.forbiddenHint} />;
  return <>{children}</>;
}

export function AdminForbidden({ loginHref, hint }: { loginHref?: string; hint?: string }) {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-lg py-10">
      <EmptyState
        icon={<Lock className="size-5" aria-hidden />}
        title={t.admin.title}
        text={`${t.admin.forbidden}${hint ? ` ${hint}` : ""}`}
        action={
          loginHref ? (
            <ButtonLink href={loginHref}>
              <LogIn className="size-4" aria-hidden /> {t.nav.login}
            </ButtonLink>
          ) : undefined
        }
      />
    </div>
  );
}
