"use client";
import { useMediaQuery } from "@/lib/use-media";
import { useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BrainCloud } from "./brain-cloud";

function Parallax() {
  const { camera, pointer } = useThree();
  const target = useRef(new THREE.Vector3());
  useFrame(() => {
    target.current.set(pointer.x * 0.35, 0.25 + pointer.y * 0.2, 3.2);
    camera.position.lerp(target.current, 0.04);
    camera.lookAt(0, -0.05, 0);
  });
  return null;
}

function Dust({ n = 260 }: { n?: number }) {
  const ref = useRef<THREE.Points>(null);
  const geo = (() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      p[i * 3] = (Math.sin(i * 12.9898) * 43758.5453) % 3;
      p[i * 3 + 1] = (Math.sin(i * 78.233) * 12345.678) % 2;
      p[i * 3 + 2] = (Math.sin(i * 39.425) * 24634.634) % 2;
    }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    return g;
  })();
  useFrame((_, d) => {
    if (ref.current) ref.current.rotation.y -= d * 0.02;
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial
        size={0.01}
        color="#FFFFFF"
        transparent
        opacity={0.55}
        depthWrite={false}
      />
    </points>
  );
}

export default function HeroBrainCanvas() {
  const mobile = useMediaQuery("(max-width: 767px)");
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  return (
    <Canvas
      dpr={[1, mobile ? 1.5 : 2]}
      camera={{ position: [0, 0.25, 3.2], fov: 40 }}
      gl={{ antialias: !mobile, alpha: true, powerPreference: "low-power" }}
      frameloop={reduced ? "demand" : "always"}
      aria-hidden
    >
      <group rotation={[0.18, 0, 0]}>
        <BrainCloud
          count={mobile ? 2200 : 5200}
          links={mobile ? 180 : 460}
          pointSize={mobile ? 0.02 : 0.016}
          spin={reduced ? 0 : 0.1}
          pulse={!reduced}
          sway
          tone="white"
        />
      </group>
      {!mobile && <Dust />}
      {!reduced && <Parallax />}
    </Canvas>
  );
}
