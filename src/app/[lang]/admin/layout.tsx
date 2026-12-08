import { Suspense } from "react";
import type { Metadata } from "next";
import { getDictionary } from "@/dictionaries";
import { isLocale } from "@/lib/i18n/config";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { AdminForbidden, AdminShell } from "@/components/admin/shell";

export async function generateMetadata({ params }: LayoutProps<"/[lang]/admin">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: getDictionary(lang).admin.title, robots: { index: false, follow: false } };
}

/**
 * With Supabase configured, the role is verified on the server before any admin UI renders
 * (and RLS protects the data itself). In demo mode the client-side <AdminGate> simulates it.
 */
async function ServerRoleGate({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured) return <>{children}</>;
  const { getCurrentRole } = await import("@/lib/supabase/server");
  const role = await getCurrentRole();
  if (role !== "admin") return <AdminForbidden />;
  return <>{children}</>;
}

export default function AdminLayout({ children }: LayoutProps<"/[lang]/admin">) {
  return (
    <div className="container-x py-8 md:py-10">
      <Suspense fallback={<div className="h-[560px] animate-pulse rounded-[1.25rem] bg-surface-2" aria-busy="true" />}>
        <ServerRoleGate>
          <AdminShell>{children}</AdminShell>
        </ServerRoleGate>
      </Suspense>
    </div>
  );
}
