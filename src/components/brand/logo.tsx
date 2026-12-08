import { LOGO_PATH } from "./logo-path";
import { cn } from "@/lib/utils";

export function LogoMark({ className, title = "BEALTHY" }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 487 488" className={cn("shrink-0", className)} role="img" aria-label={title}>
      <defs>
        <linearGradient id="bealthy-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#40C9E8" />
          <stop offset="100%" stopColor="#69D6B2" />
        </linearGradient>
      </defs>
      <path d={LOGO_PATH} fill="url(#bealthy-g)" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className="size-8" />
      <span className="font-heading text-[1.05rem] font-extrabold tracking-[0.18em]">BEALTHY</span>
    </span>
  );
}
