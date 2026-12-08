import Link from "next/link";
import { ChevronRight, FlaskConical, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";
import { MeshPanel } from "./mesh";

export function SectionHeading({
  eyebrow,
  title,
  text,
  align = "left",
  action,
  as: As = "h2",
  className,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  align?: "left" | "center";
  action?: React.ReactNode;
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-8 flex flex-col gap-4 md:mb-12",
        align === "center" ? "items-center text-center" : "md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && (
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
        )}
        <As
          className={cn(
            "font-heading font-bold text-fg",
            As === "h1" ? "text-4xl leading-[1.1] md:text-5xl" : "text-3xl leading-tight md:text-4xl",
          )}
        >
          {title}
        </As>
        {text && <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">{text}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "accent" | "mint" | "warning" | "danger";
  className?: string;
}) {
  const tones = {
    neutral: "bg-surface-2 text-muted border-line",
    accent: "bg-accent/10 text-accent border-accent/25",
    mint: "bg-accent-2/10 text-accent-2 border-accent-2/25",
    warning: "bg-warning/10 text-warning border-warning/30",
    danger: "bg-danger/10 text-danger border-danger/30",
  };
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function DemoBadge({ label }: { label: string }) {
  return (
    <Badge tone="warning">
      <FlaskConical className="size-3" aria-hidden /> {label}
    </Badge>
  );
}

export function Notice({
  children,
  tone = "info",
  icon,
  className,
}: {
  children: React.ReactNode;
  tone?: "info" | "warning" | "danger";
  icon?: React.ReactNode;
  className?: string;
}) {
  const tones = {
    info: "border-accent/25 bg-accent/5",
    warning: "border-warning/30 bg-warning/5",
    danger: "border-danger/30 bg-danger/5",
  };
  return (
    <div className={cn("flex gap-3 rounded-xl border p-4 text-sm leading-relaxed text-muted", tones[tone], className)}>
      {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function Breadcrumb({ items, label }: { items: { label: string; href?: string }[]; label: string }) {
  return (
    <nav aria-label={label} className="mb-6 text-sm text-subtle">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="size-3.5 opacity-60" aria-hidden />}
            {it.href ? (
              <Link href={it.href} className="hover:text-accent">
                {it.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-muted">
                {it.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function EmptyState({ title, text, action, icon }: { title: string; text?: string; action?: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line px-6 py-14 text-center">
      <div className="mb-4 grid size-12 place-items-center rounded-full bg-surface-2 text-subtle">
        {icon ?? <Inbox className="size-5" aria-hidden />}
      </div>
      <p className="font-heading font-semibold">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ProgressBar({ value, max = 100, label, className }: { value: number; max?: number; label?: string; className?: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={className}>
      <div
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        className="h-2 w-full overflow-hidden rounded-full bg-surface-2"
      >
        <div className="h-full rounded-full bg-gradient-to-r from-cyan to-mint transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  text,
  children,
  breadcrumb,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  children?: React.ReactNode;
  breadcrumb?: React.ReactNode;
}) {
  return (
    <section className="container-x pt-4 md:pt-6">
      <MeshPanel className="rounded-[1.75rem] px-6 py-12 shadow-[0_30px_80px_-30px_rgb(47_111_228/0.55)] md:rounded-[2.25rem] md:px-12 md:py-16">
        {breadcrumb}
        {eyebrow && <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-white/75">{eyebrow}</p>}
        <h1 className="max-w-3xl font-heading text-4xl font-bold leading-[1.1] md:text-5xl">{title}</h1>
        {text && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{text}</p>}
        {children && <div className="mt-8">{children}</div>}
      </MeshPanel>
    </section>
  );
}
