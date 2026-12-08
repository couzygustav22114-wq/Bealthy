"use client";
import dynamic from "next/dynamic";

function Fallback() {
  return (
    <div className="absolute inset-0 grid place-items-center" aria-hidden>
      <div className="size-64 animate-pulse-soft rounded-full bg-[radial-gradient(circle,rgba(64,201,232,0.35),transparent_65%)]" />
    </div>
  );
}

/** Code-split: three.js loads only on the client, after the hero text renders. */
const HeroBrainCanvas = dynamic(() => import("@/components/three/hero-brain-canvas"), { ssr: false, loading: Fallback });

export function HeroBrain() {
  return (
    <div className="absolute inset-0">
      <HeroBrainCanvas />
    </div>
  );
}
