import type { Metadata } from "next";
import { getDictionary } from "@/dictionaries";
import { isLocale } from "@/lib/i18n/config";
import { DashboardShell } from "@/components/dashboard/shell";

export async function generateMetadata({ params }: LayoutProps<"/[lang]/dashboard">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: getDictionary(lang).dashboard.title, robots: { index: false, follow: false } };
}

/** Personal area. Content is client-rendered from the user's own data (localStorage or Supabase with RLS). */
export default function DashboardLayout({ children }: LayoutProps<"/[lang]/dashboard">) {
  return (
    <div className="container-x py-8 md:py-10">
      <DashboardShell>{children}</DashboardShell>
    </div>
  );
}
