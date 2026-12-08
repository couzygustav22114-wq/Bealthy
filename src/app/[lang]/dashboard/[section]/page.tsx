import { Suspense } from "react";
import { notFound } from "next/navigation";
import { DashboardModule } from "@/components/dashboard/modules";
import { dashboardSections, isDashboardSection } from "@/components/dashboard/sections";
import { AuthGate } from "@/components/dashboard/shell";

export function generateStaticParams() {
  return dashboardSections.map((section) => ({ section }));
}

async function SectionContent({ params }: { params: PageProps<"/[lang]/dashboard/[section]">["params"] }) {
  const { section } = await params;
  if (!isDashboardSection(section)) notFound();
  return (
    <AuthGate>
      <DashboardModule section={section} />
    </AuthGate>
  );
}

export default function DashboardSectionPage(props: PageProps<"/[lang]/dashboard/[section]">) {
  return (
    <Suspense fallback={<div className="h-[480px] animate-pulse rounded-[1.25rem] bg-surface-2" aria-busy="true" />}>
      <SectionContent params={props.params} />
    </Suspense>
  );
}
