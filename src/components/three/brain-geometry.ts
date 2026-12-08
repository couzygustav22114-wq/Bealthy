import { seeded } from "@/lib/utils";

/**
 * Procedural, schematic brain point cloud (no external model needed).
 * Coordinates: x = left/right, y = up/down, z = front(+)/back(−). Overall size ≈ 1.4 × 1.5 × 2.
 * Replace with a GLB model via NEXT_PUBLIC_BRAIN_MODEL_URL for anatomical accuracy (see docs/3D.md).
 */
export type BrainCloud = { positions: Float32Array; colors: Float32Array; lines: Float32Array; count: number };

const CYAN = [0.251, 0.788, 0.91];
const MINT = [0.412, 0.839, 0.698];

export function buildBrainCloud(count: number, linkCount: number, seed = 7): BrainCloud {
  const rand = seeded(seed);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const randDir = () => {
    const u = rand() * 2 - 1;
    const th = rand() * Math.PI * 2;
    const r = Math.sqrt(1 - u * u);
    return [r * Math.cos(th), u, r * Math.sin(th)];
  };

  for (let i = 0; i < count; i++) {
    const k = rand();
    let x: number, y: number, z: number;
    if (k < 0.84) {
      // Cerebral hemispheres
      const sign = rand() < 0.5 ? -1 : 1;
      const [rdx, dy, dz] = randDir();
      // keep the flat medial wall sparse so it doesn't read as a bright seam
      const dx = rdx * sign < 0 && rand() < 0.8 ? -rdx : rdx;
      const lateral = dx * sign;
      const fold = 1 + 0.045 * Math.sin(dz * 15 + dy * 9) * Math.cos(dy * 13 - lateral * 7) + 0.02 * Math.sin(dz * 31 + dy * 23);
      if (lateral >= 0) x = sign * (0.035 + 0.64 * lateral * fold);
      else x = sign * (0.035 + 0.04 * (1 + lateral)); // flat medial wall
      y = dy * 0.74 * (dy < 0 ? 0.78 : 1) * fold;
      z = dz * 1.0 * fold;
      // temporal lobe bulge (lower, front-middle)
      if (dy < -0.15 && dz > -0.3 && dz < 0.55 && lateral > 0.3) y -= 0.06;
      // slight frontal taper
      if (dz > 0.6) y *= 0.92;
      // jitter inside cortex shell for depth
      const depth = 0.96 + rand() * 0.04;
      x *= depth;
      y *= depth;
      z *= depth;
    } else if (k < 0.95) {
      // Cerebellum
      const [dx, dy, dz] = randDir();
      const fold = 1 + 0.05 * Math.sin(dy * 40);
      x = dx * 0.5;
      y = -0.5 + dy * 0.2 * fold;
      z = -0.7 + dz * 0.3;
    } else {
      // Brainstem
      const a = rand() * Math.PI * 2;
      const h = rand();
      const r = 0.11 + 0.02 * (1 - h);
      x = Math.cos(a) * r;
      y = -0.45 - h * 0.6;
      z = -0.32 + Math.sin(a) * r - h * 0.08;
    }
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    const t = Math.min(1, Math.max(0, (z + 1) / 2));
    const b = 0.55 + rand() * 0.45;
    colors[i * 3] = (CYAN[0] * (1 - t) + MINT[0] * t) * b;
    colors[i * 3 + 1] = (CYAN[1] * (1 - t) + MINT[1] * t) * b;
    colors[i * 3 + 2] = (CYAN[2] * (1 - t) + MINT[2] * t) * b;
  }

  // Neural "connections": nearby pairs from a random subset
  const sample = Math.min(count, 700);
  const idx = Array.from({ length: sample }, () => Math.floor(rand() * count));
  const segs: number[] = [];
  for (let a = 0; a < sample && segs.length / 6 < linkCount; a++) {
    for (let b = a + 1; b < sample && segs.length / 6 < linkCount; b++) {
      const i = idx[a] * 3;
      const j = idx[b] * 3;
      const dx = positions[i] - positions[j];
      const dy = positions[i + 1] - positions[j + 1];
      const dz = positions[i + 2] - positions[j + 2];
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < 0.03 && d2 > 0.002 && rand() < 0.35) {
        segs.push(positions[i], positions[i + 1], positions[i + 2], positions[j], positions[j + 1], positions[j + 2]);
      }
    }
  }
  return { positions, colors, lines: new Float32Array(segs), count };
}
