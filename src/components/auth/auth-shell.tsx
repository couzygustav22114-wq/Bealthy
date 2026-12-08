import { Suspense } from "react";
import { Check } from "lucide-react";
import type { Dictionary } from "@/dictionaries";
import { MeshPanel } from "@/components/ui/mesh";
import { HeroBrain } from "@/components/home/hero-brain";

/** Two-column auth layout: form card + mesh panel with the 3D brain. */
export function AuthShell({ t, children }: { t: Dictionary; children: React.ReactNode }) {
  return (
    <div className="container-x max-w-[1440px] py-8 md:py-12">
      <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="card flex items-center p-6 sm:p-10 lg:p-14">
          <div className="mx-auto w-full max-w-md">
            <Suspense fallback={<div className="h-[480px] animate-pulse rounded-2xl bg-surface-2" aria-busy="true" />}>{children}</Suspense>
          </div>
        </div>
        <MeshPanel className="relative hidden h-[calc(100svh-8rem)] max-h-[820px] min-h-[600px] overflow-hidden rounded-[2rem] lg:sticky lg:top-24 lg:block lg:self-start">
          <div className="absolute inset-x-0 top-0 bottom-40">
            <HeroBrain />
          </div>
          <div className="absolute inset-x-0 bottom-0 z-10 p-10">
            <p className="font-heading text-3xl font-bold leading-tight">{t.auth.sideTitle}</p>
            <p className="mt-3 max-w-md text-sm opacity-85">{t.auth.sideText}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {t.auth.sidePoints.map((p) => (
                <li key={p} className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3 py-1.5 text-xs font-medium backdrop-blur-sm">
                  <Check className="size-3.5" aria-hidden /> {p}
                </li>
              ))}
            </ul>
          </div>
        </MeshPanel>
      </div>
    </div>
  );
}
