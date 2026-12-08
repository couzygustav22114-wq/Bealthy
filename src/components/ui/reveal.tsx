import { cn } from "@/lib/utils";

/**
 * Scroll reveal using CSS scroll-driven animations (no JS).
 * Content is fully visible where the feature is unsupported, without JS, and for reduced-motion users.
 */
export function Reveal({ children, className }: { children: React.ReactNode; delay?: number; className?: string; y?: number }) {
  return <div className={cn("reveal", className)}>{children}</div>;
}
