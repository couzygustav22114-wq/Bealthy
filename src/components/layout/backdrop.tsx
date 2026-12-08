"use client";
import { useEffect, useRef } from "react";

/**
 * Page-wide mesh gradient backdrop.
 * - Three slowly drifting colour blobs (CSS animations).
 * - A large soft "cursor blob" that eases toward the mouse, and a gentle parallax
 *   on the other blobs, so the background reacts to the pointer.
 * Disabled for touch-only devices and prefers-reduced-motion.
 */
export function Backdrop() {
  const follow = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    let tx = window.innerWidth * 0.7;
    let ty = window.innerHeight * 0.3;
    let x = tx;
    let y = ty;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };
    const tick = () => {
      x += (tx - x) * 0.06;
      y += (ty - y) * 0.06;
      if (follow.current) follow.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      if (layer.current) {
        const dx = (x / window.innerWidth - 0.5) * 2;
        const dy = (y / window.innerHeight - 0.5) * 2;
        layer.current.style.setProperty("--dx", dx.toFixed(3));
        layer.current.style.setProperty("--dy", dy.toFixed(3));
      }
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={layer} aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 [transform:translate3d(calc(var(--dx,0)*-30px),calc(var(--dy,0)*-30px),0)] transition-transform duration-300">
        <div className="backdrop-blob -right-[10%] -top-[15%] h-[60vh] w-[55vw] animate-[drift-b_30s_ease-in-out_infinite] bg-[var(--blob-1)]" />
        <div className="backdrop-blob -left-[15%] top-[30%] h-[55vh] w-[45vw] animate-[drift-a_34s_ease-in-out_infinite] bg-[var(--blob-2)]" />
      </div>
      <div className="absolute inset-0 [transform:translate3d(calc(var(--dx,0)*24px),calc(var(--dy,0)*24px),0)]">
        <div className="backdrop-blob -bottom-[20%] right-[20%] h-[50vh] w-[40vw] animate-[drift-c_38s_ease-in-out_infinite] bg-[var(--blob-3)]" />
      </div>
      <div
        ref={follow}
        className="absolute left-0 top-0 h-[42vmax] w-[42vmax] rounded-full opacity-[var(--follow-opacity)] blur-[80px] [background:radial-gradient(circle,var(--follow-color)_0%,transparent_65%)]"
        style={{ transform: "translate3d(70vw, 30vh, 0) translate(-50%, -50%)" }}
      />
    </div>
  );
}
