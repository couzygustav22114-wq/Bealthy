"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { buildBrainCloud } from "./brain-geometry";

/** Animated point-cloud brain with neural links. Shared by the hero and the explorer. */
export function BrainCloud({
  count = 4500,
  links = 420,
  pointSize = 0.016,
  opacity = 1,
  spin = 0.12,
  sway = false,
  tone = "brand",
  pulse = true,
}: {
  count?: number;
  links?: number;
  pointSize?: number;
  opacity?: number;
  spin?: number;
  pulse?: boolean;
  /** Oscillate around a three-quarter view instead of spinning fully (reads more clearly as a brain). */
  sway?: boolean;
  /** brand: cyan→mint on dark; white: for blue mesh panels; ink: deep blue for light backgrounds. */
  tone?: "brand" | "white" | "ink";
}) {
  const group = useRef<THREE.Group>(null);
  const lineMat = useRef<THREE.LineBasicMaterial>(null);
  const cloud = useMemo(() => buildBrainCloud(count, links), [count, links]);

  const pointsGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(cloud.positions, 3));
    let colors = cloud.colors;
    if (tone === "white") colors = cloud.colors.map((c, i) => 0.78 + 0.22 * c + (i % 3 === 2 ? 0.05 : 0));
    if (tone === "ink") colors = cloud.colors.map((c, i) => (i % 3 === 0 ? 0.12 : i % 3 === 1 ? 0.35 : 0.8) * (0.6 + 0.6 * c));
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return g;
  }, [cloud, tone]);
  const lineGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(cloud.lines, 3));
    return g;
  }, [cloud]);

  useFrame((state, delta) => {
    if (group.current && spin) {
      if (sway) group.current.rotation.y = -1.15 + Math.sin(state.clock.elapsedTime * spin * 2.2) * 0.55;
      else group.current.rotation.y += delta * spin;
    }
    if (lineMat.current && pulse) lineMat.current.opacity = (0.18 + 0.12 * Math.sin(state.clock.elapsedTime * 1.6)) * opacity;
  });

  return (
    <group ref={group}>
      <points geometry={pointsGeo}>
        <pointsMaterial
          size={pointSize}
          vertexColors
          transparent
          opacity={(tone === "ink" ? 0.85 : 0.95) * opacity}
          sizeAttenuation
          depthWrite={false}
          blending={tone === "ink" ? THREE.NormalBlending : THREE.AdditiveBlending}
        />
      </points>
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial
          ref={lineMat}
          color={tone === "ink" ? "#2F6FE4" : tone === "white" ? "#E6F4FF" : "#40C9E8"}
          transparent
          opacity={0.25 * opacity}
          depthWrite={false}
          blending={tone === "ink" ? THREE.NormalBlending : THREE.AdditiveBlending}
        />
      </lineSegments>
    </group>
  );
}
