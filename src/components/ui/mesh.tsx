"use client";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Blue mesh-gradient panel with drifting blobs, film grain and a light that follows the cursor.
 * Children are re-themed to white text via CSS variables (see .mesh-panel in globals.css).
 */
export function MeshPanel({ children, className, as: As = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "section" | "header" }) {
  const ref = useRef<HTMLDivElement>(null);
  const blob = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let tx = 0.7,
      ty = 0.35,
      x = tx,
      y = ty,
      raf = 0,
      running = false;
    const tick = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      el.style.setProperty("--px", `${(x * 100).toFixed(2)}%`);
      el.style.setProperty("--py", `${(y * 100).toFixed(2)}%`);
      if (blob.current) blob.current.style.transform = `translate(${((x - 0.5) * 40).toFixed(2)}%, ${((y - 0.5) * 40).toFixed(2)}%)`;
      if (Math.abs(tx - x) > 0.001 || Math.abs(ty - y) > 0.001) raf = requestAnimationFrame(tick);
      else running = false;
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width;
      ty = (e.clientY - r.top) / r.height;
      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };
    el.addEventListener("pointermove", onMove);
    return () => {
      el.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <As ref={ref as React.Ref<HTMLDivElement>} className={cn("mesh-panel", className)}>
      <span className="mesh-blob a" aria-hidden />
      <span className="mesh-blob b" aria-hidden />
      <span className="mesh-blob c" aria-hidden />
      <span ref={blob} className="mesh-follow" aria-hidden />
      <span className="mesh-spot" aria-hidden />
      {children}
    </As>
  );
}
