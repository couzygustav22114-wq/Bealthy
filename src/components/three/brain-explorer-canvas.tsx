"use client";
import { Component, Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { BrainCloud } from "./brain-cloud";
import { buildBrainCloud } from "./brain-geometry";
import { seeded } from "@/lib/utils";
import type { BrainRegion } from "@/content/brain-regions";

const SHELL_COUNT = 5200;
const SHELL_LINKS = 460;
const DEFAULT_POS = new THREE.Vector3(2.75, 0.6, 1.35);
const DEFAULT_LOOK = new THREE.Vector3(0, -0.12, 0);

/** Deep structures have no surface points, so each gets a small schematic cluster. */
const DEEP_SHAPES: Record<
  string,
  {
    scale: [number, number, number];
    bilateral?: boolean;
    arch?: number;
    n: number;
  }
> = {
  hippocampus: {
    scale: [0.05, 0.045, 0.2],
    bilateral: true,
    arch: 0.07,
    n: 240,
  },
  amygdala: { scale: [0.055, 0.05, 0.055], bilateral: true, n: 110 },
  thalamus: { scale: [0.055, 0.06, 0.1], bilateral: true, n: 170 },
  hypothalamus: { scale: [0.05, 0.035, 0.05], n: 80 },
  "basal-ganglia": { scale: [0.06, 0.09, 0.14], bilateral: true, n: 220 },
  "corpus-callosum": { scale: [0.05, 0.03, 0.4], arch: 0.12, n: 300 },
};

let dotTexture: THREE.Texture | null = null;
/** Soft round sprite so enlarged highlight points read as dots, not squares. */
function getDot() {
  if (dotTexture) return dotTexture;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.55, "rgba(255,255,255,0.9)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  dotTexture = new THREE.CanvasTexture(c);
  return dotTexture;
}

/** Region colour mixed toward white so it stays visible on the blue stage. */
function tint(hex: string) {
  return new THREE.Color(hex).lerp(new THREE.Color("#ffffff"), 0.3);
}

function regionPoints(region: BrainRegion, shell: Float32Array): Float32Array {
  const shape = DEEP_SHAPES[region.id];
  const [px, py, pz] = region.position;
  if (shape) {
    const rand = seeded(region.id.length * 97 + shape.n);
    const out: number[] = [];
    const sides = shape.bilateral ? [1, -1] : [1];
    for (const side of sides) {
      for (let i = 0; i < shape.n; i++) {
        // uniform-ish point inside a unit sphere
        let x = 0,
          y = 0,
          z = 0;
        do {
          x = rand() * 2 - 1;
          y = rand() * 2 - 1;
          z = rand() * 2 - 1;
        } while (x * x + y * y + z * z > 1);
        const arch = shape.arch ? shape.arch * (1 - z * z) : 0;
        out.push(side * px + x * shape.scale[0], py + y * shape.scale[1] + arch, pz + z * shape.scale[2]);
      }
    }
    return new Float32Array(out);
  }
  // surface regions: shell points within the region's radius (mirrored to both hemispheres)
  const out: number[] = [];
  const r2 = region.radius * region.radius;
  for (let i = 0; i < shell.length; i += 3) {
    const x = shell[i],
      y = shell[i + 1],
      z = shell[i + 2];
    const dy = y - py,
      dz = z - pz;
    const d1 = (x - px) ** 2 + dy * dy + dz * dz;
    const d2 = (x + px) ** 2 + dy * dy + dz * dz;
    if (d1 < r2 || d2 < r2) out.push(x, y, z);
  }
  return new Float32Array(out);
}

function RegionCloud({ region, shell, selected, hovered }: { region: BrainRegion; shell: Float32Array; selected: boolean; hovered: boolean }) {
  const deep = region.id in DEEP_SHAPES;
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(regionPoints(region, shell), 3));
    return g;
  }, [region, shell]);
  const mat = useRef<THREE.PointsMaterial>(null);
  useFrame((state) => {
    if (!mat.current) return;
    const base = selected ? 1 : hovered ? 0.9 : deep ? 0.42 : 0;
    mat.current.opacity = selected ? base * (0.82 + 0.18 * Math.sin(state.clock.elapsedTime * 3)) : base;
  });
  if (!deep && !selected && !hovered) return null;
  return (
    <points geometry={geo}>
      <pointsMaterial
        ref={mat}
        size={selected ? 0.034 : hovered ? 0.03 : 0.022}
        map={getDot()}
        alphaTest={0.01}
        color={selected ? tint(region.color) : "#ffffff"}
        transparent
        opacity={0}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

function Hotspot({ region, selected, hovered, onSelect, onHover }: { region: BrainRegion; selected: boolean; hovered: boolean; onSelect: (id: string) => void; onHover: (id: string | null) => void }) {
  const ring = useRef<THREE.Mesh>(null);
  const { camera } = useThree();
  useFrame((state) => {
    if (!ring.current) return;
    ring.current.lookAt(camera.position);
    const s = selected ? 1 + 0.25 * Math.sin(state.clock.elapsedTime * 3) : hovered ? 1.15 : 1;
    ring.current.scale.setScalar(s);
  });
  return (
    <group position={region.position}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect(region.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(region.id);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          onHover(null);
          document.body.style.cursor = "";
        }}
      >
        <sphereGeometry args={[0.075, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[selected ? 0.026 : hovered ? 0.022 : 0.016, 16, 16]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={selected || hovered ? 1 : 0.85} />
      </mesh>
      <mesh ref={ring}>
        <ringGeometry args={[selected ? 0.036 : 0.028, selected ? 0.05 : 0.034, 40]} />
        <meshBasicMaterial color={selected || hovered ? region.color : "#ffffff"} transparent opacity={selected ? 1 : hovered ? 0.9 : 0.45} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

const SCRATCH = new THREE.Vector3();

/** Positions the HTML labels over their 3D points each frame (no React re-render). */
function LabelProjector({ regions, elsRef }: { regions: BrainRegion[]; elsRef: React.RefObject<Record<string, HTMLSpanElement | null>> }) {
  const { camera, size } = useThree();
  useFrame(() => {
    for (const r of regions) {
      const el = elsRef.current[r.id];
      if (!el) continue;
      SCRATCH.set(r.position[0], r.position[1], r.position[2]).project(camera);
      const x = (SCRATCH.x * 0.5 + 0.5) * size.width;
      const y = (-SCRATCH.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate(${(x + 12).toFixed(1)}px, ${y.toFixed(1)}px) translateY(-50%)`;
    }
  });
  return null;
}

type Fly = { pos: THREE.Vector3; look: THREE.Vector3; instant: boolean };

function CameraRig({
  focus,
  resetKey,
  reduced,
  controlsRef,
  flyRef,
}: {
  focus: BrainRegion | null;
  resetKey: number;
  reduced: boolean;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  flyRef: React.RefObject<Fly | null>;
}) {
  const { camera, size } = useThree();
  // narrow (portrait) stages need the camera further back to fit the brain's width
  const fit = Math.max(1, 1.1 / (size.width / Math.max(size.height, 1)));
  useEffect(() => {
    if (focus) {
      const [x, y, z] = focus.position;
      const dir = new THREE.Vector3(Math.max(x, 0.55), Math.min(0.6, Math.max(-0.25, y)), z).normalize();
      const look = new THREE.Vector3(x, y, z).multiplyScalar(0.55);
      flyRef.current = {
        pos: look.clone().add(dir.multiplyScalar(2.6 * fit)),
        look,
        instant: reduced,
      };
    } else {
      flyRef.current = {
        pos: DEFAULT_POS.clone().multiplyScalar(fit),
        look: DEFAULT_LOOK.clone(),
        instant: reduced,
      };
    }
  }, [focus, resetKey, reduced, flyRef, fit]);
  useFrame((_, dt) => {
    const f = flyRef.current;
    const c = controlsRef.current;
    if (!f || !c) return;
    if (f.instant) {
      camera.position.copy(f.pos);
      c.target.copy(f.look);
      flyRef.current = null;
    } else {
      const k = 1 - Math.exp(-Math.min(dt, 0.1) * 4.5);
      camera.position.lerp(f.pos, k);
      c.target.lerp(f.look, k);
      if (camera.position.distanceToSquared(f.pos) < 1e-4) flyRef.current = null;
    }
    c.update();
  });
  return null;
}

function GlbBrain({ url }: { url: string }) {
  const { scene } = useGLTF(url, false, false);
  const { model, scale, offset } = useMemo(() => {
    const m = scene.clone(true);
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const k = 2 / Math.max(size.x, size.y, size.z, 1e-6);
    const material = new THREE.MeshStandardMaterial({
      color: "#eaf4ff",
      transparent: true,
      opacity: 0.32,
      roughness: 0.55,
      depthWrite: false,
    });
    m.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).material = material;
    });
    return { model: m, scale: k, offset: center.multiplyScalar(-k) };
  }, [scene]);
  return (
    <group scale={scale} position={offset}>
      <primitive object={model} />
    </group>
  );
}

class ModelBoundary extends Component<{ fallback: React.ReactNode; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export type ExplorerCanvasProps = {
  regions: BrainRegion[];
  labels: Record<string, string>;
  selected: string | null;
  hovered: string | null;
  showLabels: boolean;
  autoRotate: boolean;
  resetKey: number;
  reduced: boolean;
  modelUrl?: string;
  onSelect: (id: string | null) => void;
  onHover: (id: string | null) => void;
  ariaLabel: string;
};

export default function BrainExplorerCanvas({ regions, labels, selected, hovered, showLabels, autoRotate, resetKey, reduced, modelUrl, onSelect, onHover, ariaLabel }: ExplorerCanvasProps) {
  const shell = useMemo(() => buildBrainCloud(SHELL_COUNT, SHELL_LINKS).positions, []);
  const controls = useRef<OrbitControlsImpl>(null);
  const fly = useRef<Fly | null>(null);
  const focus = regions.find((r) => r.id === selected) ?? null;
  const cloud = <BrainCloud count={SHELL_COUNT} links={SHELL_LINKS} pointSize={0.015} opacity={(modelUrl ? 0.35 : 0.9) * (focus ? 0.5 : 1)} spin={0} pulse={!reduced} tone="white" />;

  const labelEls = useRef<Record<string, HTMLSpanElement | null>>({});

  return (
    <div className="relative size-full">
      <Canvas
        dpr={[1, 2]}
        camera={{
          position: DEFAULT_POS.toArray(),
          fov: 40,
          near: 0.1,
          far: 50,
        }}
        gl={{ antialias: true, alpha: true }}
        onPointerMissed={() => onSelect(null)}
        aria-label={ariaLabel}
        role="img"
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[3, 4, 5]} intensity={1.2} />
        {modelUrl ? (
          <ModelBoundary fallback={cloud}>
            <Suspense fallback={cloud}>
              <GlbBrain url={modelUrl} />
              {cloud}
            </Suspense>
          </ModelBoundary>
        ) : (
          cloud
        )}
        {regions.map((r) => (
          <RegionCloud key={r.id} region={r} shell={shell} selected={r.id === selected} hovered={r.id === hovered} />
        ))}
        {regions.map((r) => (
          <Hotspot key={r.id} region={r} selected={r.id === selected} hovered={r.id === hovered} onSelect={onSelect} onHover={onHover} />
        ))}
        <OrbitControls
          ref={controls}
          makeDefault
          enableDamping
          dampingFactor={0.08}
          enablePan={false}
          minDistance={1.6}
          maxDistance={8}
          rotateSpeed={0.7}
          autoRotate={autoRotate && !selected && !reduced}
          autoRotateSpeed={0.6}
          onStart={() => {
            fly.current = null;
          }}
        />
        <CameraRig focus={focus} resetKey={resetKey} reduced={reduced} controlsRef={controls} flyRef={fly} />
        <LabelProjector regions={regions} elsRef={labelEls} />
      </Canvas>
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        {regions.map((r) => {
          const sel = r.id === selected;
          return (
            <span
              key={r.id}
              ref={(el) => {
                labelEls.current[r.id] = el;
              }}
              style={{ transform: "translate(-9999px, 0)" }}
              className={`absolute left-0 top-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm transition-opacity duration-200 ${
                sel ? "z-10 bg-white text-[#14233c]" : "bg-[#14233c]/55 text-white backdrop-blur-sm"
              } ${showLabels || sel || r.id === hovered ? "opacity-100" : "opacity-0"}`}
            >
              {labels[r.id]}
            </span>
          );
        })}
      </div>
    </div>
  );
}
