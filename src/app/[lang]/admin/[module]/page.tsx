import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AdminGate } from "@/components/admin/shell";
import { AdminModuleView } from "@/components/admin/modules";
import { adminModules, isAdminModule } from "@/components/admin/sections";

export function generateStaticParams() {
  return adminModules.map((module) => ({ module }));
}

async function ModuleContent({ params }: { params: PageProps<"/[lang]/admin/[module]">["params"] }) {
  const { module: mod } = await params;
  if (!isAdminModule(mod)) notFound();
  return (
    <AdminGate>
      <AdminModuleView module={mod} />
    </AdminGate>
  );
}

export default function AdminModulePage(props: PageProps<"/[lang]/admin/[module]">) {
  return (
    <Suspense fallback={<div className="h-[480px] animate-pulse rounded-[1.25rem] bg-surface-2" aria-busy="true" />}>
      <ModuleContent params={props.params} />
    </Suspense>
  );
}
