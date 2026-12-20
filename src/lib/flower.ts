/* ============================================================
   flower.ts — TypeScript port of the original Python ASCII
   lily renderer.
   ------------------------------------------------------------
   The procedural scene is preserved exactly: two lilies, a
   bud, stems, leaves, fibers, smoke, sparkles and glitter,
   rendered to an ASCII grid with the original character
   ramps. Only the runtime changed (numpy/pygame → typed
   arrays/canvas). Constants below mirror the Python source.
   ============================================================ */

export const WIDTH = 1080;
export const HEIGHT = 1920;
export const INTRO_SECONDS = 4.0;
export const LOOP_SECONDS = 11.0;
export const LOOP_TOTAL = INTRO_SECONDS + LOOP_SECONDS;
export const BACKGROUND: V3 = [4, 2, 3];
const SEED = 11;
const VIEW_WIDTH = 1.0;
const STEM_TIMES = [0.0, 1.4];
const LEAF_TIMES = [0.9, 1.9];
const FIBER_TIMES: [number, number][] = [
  [0.0, 1.2],
  [0.9, 1.6],
];
const BUD_TIMES = [1.3, 2.8];
const SMOKE_TIMES = [0.3, 1.2, 1.0];
const SPARKLE_TIMES = [3.0, 3.7];
const FILL_HEAD = 1.4;

type LilySpec = [
  number, number, number, V3, number, number, [number, number], number, V3
];
const LILIES: LilySpec[] = [
  [0.53, 0.59, 0.0, [0.03, 0.62, 0.78], 0.52, 8.0, [1.6, 3.5], 0, [0.03, 0.74, 0.67]],
  [0.29, 1.13, 0.06, [-0.5, 0.42, 0.75], 0.49, 22.0, [1.0, 3.0], 1, [-0.4, 0.55, 0.73]],
];

const PETAL_WIDTH = 0.31;
const SEPAL_WIDTH = 0.23;
const PETAL_STEPS = [132, 40];
const OPEN_PROFILE = [
  [24, 44, 64, 84, 106, 132],
  [28, 50, 70, 92, 116, 142],
];
const CLOSED_PROFILE = [24, 14, 4, -4, -10, -15];
const PETAL_CUP = 0.17;
const PETAL_RUFFLE = 0.05;
const FILAMENT_REACH = 0.7;
const FILAMENT_SPREAD = 0.24;
const PISTIL_REACH = 0.84;
const ANTHER_LENGTH = 0.13;
const ANTHER_RADIUS = 0.016;
const ANTHER_BLEND = 0.9;
const ANTHER_LIFT = 0.6;
const BUD_BASE: V3 = [0.69, 1.31, 0.03];
const BUD_AXIS: V3 = [0.36, 0.9, 0.25];
const BUD_LENGTH = 0.56;
const BUD_RADIUS = 0.098;
const BUD_TWIST = 50.0;

type StemSpec = [[number, number][], number];
const STEMS: StemSpec[] = [
  [[[0.54, 0.66], [0.56, 0.98], [0.6, 1.38], [0.61, 1.84]], 0.01],
  [[[0.33, 1.17], [0.44, 1.36], [0.56, 1.58], [0.59, 1.84]], 0.009],
  [[[0.69, 1.31], [0.68, 1.47], [0.65, 1.64], [0.62, 1.84]], 0.008],
];
const STEM_DEPTH = -0.04;

type LeafSpec = [[number, number][], number, number, number];
const LEAVES: LeafSpec[] = [
  [[[0.55, 0.84], [0.68, 0.76], [0.82, 0.71], [0.95, 0.62]], 0.034, 60.0, -0.02],
  [[[0.58, 1.34], [0.72, 1.24], [0.85, 1.16], [0.97, 1.03]], 0.03, -50.0, 0.02],
  [[[0.56, 1.5], [0.43, 1.43], [0.3, 1.37], [0.17, 1.24]], 0.03, 40.0, 0.03],
  [[[0.6, 1.64], [0.68, 1.5], [0.78, 1.42], [0.9, 1.36]], 0.024, -30.0, 0.04],
];
const LEAF_FOLD = 0.25;
const FIBERS = 120;
const FIBER_ROOT: [number, number] = [0.6, 1.84];
const FIBER_TARGETS: [number, number][] = [
  [0.53, 0.64], [0.33, 1.17], [0.69, 1.31], [0.93, 0.63], [0.96, 1.04],
  [0.12, 1.3], [0.1, 0.92], [0.88, 0.9], [0.42, 0.82], [0.82, 1.38],
  [0.58, 0.75], [0.45, 1.05], [0.25, 1.42], [0.75, 1.02],
];
const FIBER_WIDTH = 0.0045;
const SWAY = 5.0;
const ROLL = 1.2;
const NOD = 2.0;
const BREATH = 0.04;
const GLOW_BREATH = 0.08;
const CAUSTIC = 1.3;
const CAUSTIC_SHARPNESS = 10;
const SPARKLES = 300;
const GLITTER = 140;
const GLITTER_SPREAD = 0.22;
const SPARK_ARM = 0.7;
const DETAIL_CELL = 3.5e-5;
const SMOKE_LIGHT = 430.0;
/** tuned for the browser grid so the haze reads as air, not noise */
const SMOKE_GAIN = 0.4;
const SMOKE_LINES = [4, 12];
const SMOKE_SHARPNESS = 10;
const SMOKE_VEIL = 0.45;
const SMOKE_EDGE = 0.9;
const SMOKE_WISP = 0.8;
const SMOKE_HAZE = 0.03;
const SMOKE_COVER = [0.18, 0.58];
const SMOKE_REACH = 0.13;
const SMOKE_AURA = 1.8;
const SMOKE_TOP = 0.4;
const SMOOTHING = 0.6;
const BRIGHTNESS = 1.1;
const CHAR_GAIN = 1.0;
const EXPOSURE = 0.5;
const WHITE_POINT = [520.0, 1800.0];
const NEON_SHARE = 0.45;
const PETAL_PINK: V3 = [242, 98, 162];
const PETAL_DEEP: V3 = [208, 46, 124];
const PETAL_RIM: V3 = [255, 228, 242];
const PETAL_MIDRIB: V3 = [255, 196, 218];
const PETAL_THROAT: V3 = [255, 232, 224];
const PETAL_LIGHT = 0.53;
const RIM_LIGHT = 1.0;
const MIDRIB_LIGHT = 0.5;
const THROAT_LIGHT = 0.3;
const VEINS = 7;
const VEIN_LIGHT = 0.45;
const BUD_PINK: V3 = [238, 120, 164];
const BUD_DEEP: V3 = [214, 74, 136];
const BUD_LIGHT = 0.65;
const SEAM_LIGHT = 1.4;
const STEM_COLOR: V3 = [186, 228, 160];
const STEM_LIGHT = 0.45;
const LEAF_COLOR: V3 = [160, 214, 146];
const LEAF_RIM: V3 = [236, 255, 224];
const LEAF_LIGHT = 0.6;
const FIBER_COLORS: V3[] = [
  [214, 240, 180],
  [255, 238, 204],
  [255, 214, 168],
  [255, 192, 212],
];
const FIBER_CHANCE = [0.35, 0.3, 0.2, 0.15];
const FIBER_LIGHT = 1.1;
const FILAMENT_COLOR: V3 = [255, 230, 222];
const PISTIL_COLOR: V3 = [252, 238, 220];
const FILAMENT_LIGHT = 2.4;
const STIGMA_COLOR: V3 = [246, 214, 206];
const ANTHER_COLORS: [V3, V3][] = [
  [[104, 20, 50], [178, 52, 88]],
  [[150, 78, 34], [232, 150, 72]],
];
const SMOKE_COPPER: V3 = [218, 110, 132];
const SMOKE_ROSE: V3 = [240, 136, 182];
const SMOKE_CREST: V3 = [255, 214, 232];
const SPARK_COLOR: V3 = [255, 250, 255];
const NEON_GLOW: V3 = [255, 105, 170];
const KIND_GLOW = [0.22, 0.65, 0.5, 0.55, 0.45, 0.2, 2.2, 0.5];

export const RAMPS = [
  " .,:;~", ".,:;+*#", ".,:;+*", ".:+*", ".:;+*", ".:+*", ".+*", "=+*",
];
const LUMA: V3 = [0.3, 0.59, 0.11];
const TAU = Math.PI * 2;
const HALF = HEIGHT / WIDTH / 2;
const LIGHT_DIR = normalize([-0.3, 0.6, 0.74]);

const PETAL_M = 1;
const GREEN_M = 2;
const FILAMENT_M = 3;
const ANTHER_M = 4;
const STIGMA_M = 5;
const SPARK_M = 6;
const PISTIL_M = 7;

/* ============================ math ============================ */

export type V3 = [number, number, number];
type M3 = [V3, V3, V3];

function normalize(v: V3): V3 {
  const n = Math.hypot(v[0], v[1], v[2]) || 1e-9;
  return [v[0] / n, v[1] / n, v[2] / n];
}
function cross(a: V3, b: V3): V3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}
function sub(a: V3, b: V3): V3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
function add(a: V3, b: V3): V3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}
function scaleV(a: V3, s: number): V3 {
  return [a[0] * s, a[1] * s, a[2] * s];
}
function dot(a: V3, b: V3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
function smoothstep(lo: number, hi: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - lo) / (hi - lo)));
  return t * t * (3 - 2 * t);
}
function spike(x: number, power: number): number {
  let result: number | null = null;
  let p = power;
  while (p) {
    if (p & 1) result = result === null ? x : result * x;
    p >>= 1;
    if (p) x = x * x;
  }
  return result as number;
}
function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
function mix3(a: V3, b: V3, t: number): V3 {
  return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
}
function world(x: number, y: number, z = 0): V3 {
  return [x - 0.5, HALF - y, z];
}
function rotation(axis: V3, angle: number): M3 {
  const [x, y, z] = normalize(axis);
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const k = 1 - c;
  return [
    [c + x * x * k, x * y * k - z * s, x * z * k + y * s],
    [y * x * k + z * s, c + y * y * k, y * z * k - x * s],
    [z * x * k - y * s, z * y * k + x * s, c + z * z * k],
  ];
}
function transpose(m: M3): M3 {
  return [
    [m[0][0], m[1][0], m[2][0]],
    [m[0][1], m[1][1], m[2][1]],
    [m[0][2], m[1][2], m[2][2]],
  ];
}
function matMul(a: M3, b: M3): M3 {
  const r: M3 = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      r[i][j] = a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j];
  return r;
}
function flowerFrame(axis: V3, spin: number): M3 {
  const ax = normalize(axis);
  const side = normalize(cross(ax, [0, 0, 1]));
  const front = cross(side, ax);
  const c = Math.cos(spin);
  const s = Math.sin(spin);
  return [
    [c * side[0] + s * front[0], c * side[1] + s * front[1], c * side[2] + s * front[2]],
    [ax[0], ax[1], ax[2]],
    [c * front[0] - s * side[0], c * front[1] - s * side[1], c * front[2] - s * side[2]],
  ];
}
function valueNoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = smoothstep(0, 1, x - xi);
  const fy = smoothstep(0, 1, y - yi);
  const corner = (i: number, j: number) => {
    const h = Math.sin((xi + i) * 127.1 + (yi + j) * 311.7 + seed * 74.7) * 43758.5453;
    return h - Math.floor(h);
  };
  const top = corner(0, 0) + (corner(1, 0) - corner(0, 0)) * fx;
  const bottom = corner(0, 1) + (corner(1, 1) - corner(0, 1)) * fx;
  return top + (bottom - top) * fy;
}
function fbm(x: number, y: number, octaves: number, seed: number): number {
  let total = 0;
  let amp = 0.5;
  let norm = 0;
  for (let k = 0; k < octaves; k++) {
    total += amp * valueNoise(x, y, seed + k);
    norm += amp;
    x = x * 2.03 + 1.7;
    y = y * 2.03 + 9.2;
    amp *= 0.5;
  }
  return total / norm;
}
function bezier(points: V3[], n: number): V3[] {
  const out: V3[] = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1);
    const u = 1 - t;
    out.push([
      u * u * u * points[0][0] + 3 * u * u * t * points[1][0] + 3 * u * t * t * points[2][0] + t * t * t * points[3][0],
      u * u * u * points[0][1] + 3 * u * u * t * points[1][1] + 3 * u * t * t * points[2][1] + t * t * t * points[3][1],
      u * u * u * points[0][2] + 3 * u * u * t * points[1][2] + 3 * u * t * t * points[2][2] + t * t * t * points[3][2],
    ]);
  }
  return out;
}
/** grid indexed [i][j] of V3 → per-cell area via gradient cross product */
function sheetArea(grid: V3[][]): number[] {
  const n = grid.length;
  const m = grid[0].length;
  const out = new Array(n * m).fill(0);
  const at = (i: number, j: number): V3 =>
    grid[Math.min(n - 1, Math.max(0, i))][Math.min(m - 1, Math.max(0, j))];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      const du = sub(at(i + 1, j), at(i - 1, j));
      const dv = sub(at(i, j + 1), at(i, j - 1));
      const c = cross(du, dv);
      out[i * m + j] = Math.hypot(c[0], c[1], c[2]);
    }
  }
  return out;
}
function tube(path: V3[], radius: number | number[], around: number) {
  const n = path.length;
  const tangent: V3[] = [];
  for (let i = 0; i < n; i++) {
    const a = path[Math.max(0, i - 1)];
    const b = path[Math.min(n - 1, i + 1)];
    tangent.push(normalize(sub(b, a)));
  }
  const pos: V3[] = [];
  const ring: V3[] = [];
  const area: number[] = [];
  for (let i = 0; i < n; i++) {
    const t = tangent[i];
    const ref: V3 = Math.abs(t[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    const side = normalize(cross(t, ref));
    const up = cross(t, side);
    const r = Array.isArray(radius) ? radius[i] : radius;
    const seg = Math.hypot(
      path[i][0] - path[Math.max(0, i - 1)][0],
      path[i][1] - path[Math.max(0, i - 1)][1],
      path[i][2] - path[Math.max(0, i - 1)][2]
    );
    for (let k = 0; k < around; k++) {
      const a = (TAU * k) / around;
      const nrm: V3 = [
        Math.cos(a) * side[0] + Math.sin(a) * up[0],
        Math.cos(a) * side[1] + Math.sin(a) * up[1],
        Math.cos(a) * side[2] + Math.sin(a) * up[2],
      ];
      ring.push(nrm);
      pos.push([
        path[i][0] + r * nrm[0],
        path[i][1] + r * nrm[1],
        path[i][2] + r * nrm[2],
      ]);
      area.push((seg * r * TAU) / around);
    }
  }
  return { pos, ring, area };
}
function linspace(a: number, b: number, n: number): number[] {
  if (n === 1) return [a];
  const out = new Array(n);
  for (let i = 0; i < n; i++) out[i] = a + ((b - a) * i) / (n - 1);
  return out;
}
function interp(x: number, xp: number[], fp: number[]): number {
  if (x <= xp[0]) return fp[0];
  if (x >= xp[xp.length - 1]) return fp[fp.length - 1];
  let i = 0;
  while (i < xp.length - 2 && xp[i + 1] < x) i++;
  const t = (x - xp[i]) / (xp[i + 1] - xp[i]);
  return fp[i] + (fp[i + 1] - fp[i]) * t;
}
function percentile(sorted: Float32Array, p: number): number {
  if (sorted.length === 0) return 1;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx] || 1;
}

/* ============================ RNG ============================ */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
class RNG {
  private f: () => number;
  constructor(seed: number) {
    this.f = mulberry32(seed);
  }
  random(): number {
    return this.f();
  }
  uniform(lo: number, hi: number): number {
    return lo + (hi - lo) * this.f();
  }
  integers(lo: number, hi: number): number {
    return lo + Math.floor(this.f() * (hi - lo));
  }
  normal(): number {
    let u = 0;
    let v = 0;
    while (u === 0) u = this.f();
    while (v === 0) v = this.f();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v);
  }
  choice(p: number[]): number {
    const r = this.f();
    let acc = 0;
    for (let i = 0; i < p.length; i++) {
      acc += p[i];
      if (r < acc) return i;
    }
    return p.length - 1;
  }
}

/* ============================ petal color ============================ */

function petalColor(s: number, v: number): V3 {
  const a = Math.abs(v);
  const deep =
    Math.exp(-(((a - 0.45) / 0.26) ** 2)) *
    smoothstep(0.12, 0.45, s) *
    smoothstep(1.0, 0.65, s);
  let color = mix3(PETAL_PINK, PETAL_DEEP, 0.75 * deep);
  const midrib = Math.exp(-((v / 0.07) ** 2)) * smoothstep(0.95, 0.3, s);
  const throat = smoothstep(0.3, 0.04, s);
  const rim = Math.max(smoothstep(0.93, 1.0, a), smoothstep(0.96, 1.0, s));
  const vein =
    spike(0.5 + 0.5 * Math.cos(Math.PI * VEINS * v + 2.5 * s * Math.sign(v)), 12) *
    smoothstep(0.08, 0.3, s) *
    smoothstep(0.98, 0.7, s);
  color = mix3(color, PETAL_MIDRIB, Math.max(0.6 * midrib, 0.7 * vein));
  color = mix3(color, PETAL_THROAT, throat);
  color = mix3(color, PETAL_RIM, rim);
  const light =
    PETAL_LIGHT * (0.75 + 0.5 * smoothstep(0.2, 0.9, a)) +
    RIM_LIGHT * rim +
    MIDRIB_LIGHT * midrib +
    THROAT_LIGHT * throat +
    VEIN_LIGHT * vein;
  return scaleV(color, light);
}

/* ============================ Lily ============================ */

const STEPS = 240;

class Lily {
  steps: [number, number];
  center: V3;
  size: number;
  times: [number, number];
  frame: M3;
  antherColors: [V3, V3];
  offset: number;
  nodAxis: V3;
  kind: Float32Array;
  step: Int32Array;
  phi: Float32Array;
  across: Float32Array;
  lift: Float32Array;
  s: Float32Array;
  v: Float32Array;
  color: Float32Array;
  shimmer: Float32Array;
  cosPhi: Float32Array;
  sinPhi: Float32Array;
  area: Float32Array;
  linePos!: Float32Array;
  lineColor!: Float32Array;
  antherPos!: Float32Array;
  antherNrm!: Float32Array;
  antherKind!: Int32Array;
  paint = new Float32Array(0);
  linePaint = new Float32Array(0);

  constructor(spec: LilySpec, rng: RNG, detail: number) {
    const [x, y, z, axis, size, spin, times, anther, stamenAxis] = spec;
    this.steps = [
      Math.max(16, Math.round(PETAL_STEPS[0] * detail)),
      Math.max(16, Math.round(PETAL_STEPS[1] * detail)),
    ];
    this.center = world(x, y, z);
    this.size = size;
    this.times = times;
    this.frame = flowerFrame(axis, (spin * Math.PI) / 180);
    this.antherColors = [ANTHER_COLORS[anther][0], ANTHER_COLORS[anther][1]];
    this.offset = rng.uniform(0, TAU);
    this.nodAxis = [Math.cos(this.offset), 0, Math.sin(this.offset)];

    const parts = [0, 1, 2, 3, 4, 5].map((k) => this.petal(k, rng));
    const n = parts[0].s.length * 6;
    this.kind = new Float32Array(n);
    this.step = new Int32Array(n);
    this.phi = new Float32Array(n);
    this.across = new Float32Array(n);
    this.lift = new Float32Array(n);
    this.s = new Float32Array(n);
    this.v = new Float32Array(n);
    this.color = new Float32Array(n * 3);
    this.shimmer = new Float32Array(n);
    parts.forEach((p, k) => {
      const off = k * p.s.length;
      this.kind.set(p.kind, off);
      this.step.set(p.step, off);
      this.phi.set(p.phi, off);
      this.across.set(p.across, off);
      this.lift.set(p.lift, off);
      this.s.set(p.s, off);
      this.v.set(p.v, off);
      this.color.set(p.color, off * 3);
      this.shimmer.set(p.shimmer, off);
    });
    this.cosPhi = new Float32Array(n);
    this.sinPhi = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      this.cosPhi[i] = Math.cos(this.phi[i]);
      this.sinPhi[i] = Math.sin(this.phi[i]);
    }
    // area from the local(1.0) grid
    const grid = this.local(1.0);
    const per = this.steps[0] * this.steps[1];
    this.area = new Float32Array(n);
    for (let k = 0; k < 6; k++) {
      const g: V3[][] = [];
      for (let i = 0; i < this.steps[0]; i++) {
        const row: V3[] = [];
        for (let j = 0; j < this.steps[1]; j++) {
          const idx = k * per + i * this.steps[1] + j;
          row.push([grid[idx * 3], grid[idx * 3 + 1], grid[idx * 3 + 2]]);
        }
        g.push(row);
      }
      const a = sheetArea(g);
      this.area.set(a, k * per);
    }
    this.stamens(rng, normalize([
      this.frame[0][0] * stamenAxis[0] + this.frame[0][1] * stamenAxis[1] + this.frame[0][2] * stamenAxis[2],
      this.frame[1][0] * stamenAxis[0] + this.frame[1][1] * stamenAxis[1] + this.frame[1][2] * stamenAxis[2],
      this.frame[2][0] * stamenAxis[0] + this.frame[2][1] * stamenAxis[1] + this.frame[2][2] * stamenAxis[2],
    ]));
  }

  private petal(k: number, rng: RNG) {
    const kind = k % 2;
    const width = kind ? SEPAL_WIDTH : PETAL_WIDTH;
    const [ns, nv] = this.steps;
    const sVals = linspace(0, 1, ns);
    const vVals = linspace(-1, 1, nv);
    const n = ns * nv;
    const kindA = new Float32Array(n);
    const stepA = new Int32Array(n);
    const phiA = new Float32Array(n);
    const acrossA = new Float32Array(n);
    const liftA = new Float32Array(n);
    const sA = new Float32Array(n);
    const vA = new Float32Array(n);
    const colorA = new Float32Array(n * 3);
    const shimmerA = new Float32Array(n);
    const waveBase = rng.uniform(0, TAU);
    const phi = (TAU * k) / 6 + rng.uniform(-0.06, 0.06);
    let idx = 0;
    for (let i = 0; i < ns; i++) {
      for (let j = 0; j < nv; j++) {
        const s = sVals[i];
        const v = vVals[j];
        const wave = 17 * s + waveBase + 1.2 * Math.sign(v);
        const shape = Math.max(Math.sin(Math.PI * Math.pow(0.07 + 0.93 * s, 0.95)), 0) ** 0.8;
        let lift =
          ((PETAL_CUP * v * v - 0.055 * Math.exp(-((v / 0.16) ** 2))) * shape * width) / 0.29;
        lift += PETAL_RUFFLE * Math.sin(wave) * Math.abs(v) ** 2.5 * shape;
        kindA[idx] = kind;
        stepA[idx] = Math.round(s * STEPS);
        phiA[idx] = phi;
        acrossA[idx] = v * shape * width;
        liftA[idx] = lift;
        sA[idx] = s;
        vA[idx] = v;
        const c = petalColor(s, v);
        colorA[idx * 3] = c[0];
        colorA[idx * 3 + 1] = c[1];
        colorA[idx * 3 + 2] = c[2];
        shimmerA[idx] = fbm(s * 5 + 3.1 * k, v * 2.2 + 7 * k, 3, 50 + k);
        idx++;
      }
    }
    return { kind: kindA, step: stepA, phi: phiA, across: acrossA, lift: liftA, s: sA, v: vA, color: colorA, shimmer: shimmerA };
  }

  private stamens(rng: RNG, up: V3) {
    const side = normalize(cross(up, [0, 0, 1]));
    const ahead = cross(up, side);
    const linePos: number[] = [];
    const lineArea: number[] = [];
    const lineColor: number[] = [];
    const antherPos: number[] = [];
    const antherNrm: number[] = [];
    const antherKind: number[] = [];

    for (let k = 0; k < 7; k++) {
      const pistil = k === 6;
      const angle = (TAU * (k + 0.5)) / 6 + rng.uniform(-0.15, 0.15);
      const out: V3 = [
        Math.cos(angle) * side[0] + Math.sin(angle) * ahead[0],
        Math.cos(angle) * side[1] + Math.sin(angle) * ahead[1],
        Math.cos(angle) * side[2] + Math.sin(angle) * ahead[2],
      ];
      const reach = pistil ? PISTIL_REACH : FILAMENT_REACH * rng.uniform(0.92, 1.05);
      const spread = pistil ? 0.1 : FILAMENT_SPREAD * rng.uniform(0.85, 1.1);
      const path = bezier(
        [
          scaleV(up, 0.05),
          add(scaleV(up, reach * 0.4), scaleV(out, 0.17 * spread)),
          add(scaleV(up, reach * 0.8), scaleV(out, 0.38 * spread)),
          add(scaleV(up, reach), scaleV(out, spread)),
        ],
        48
      );
      const radius = pistil ? linspace(0.016, 0.022, 48) : linspace(0.012, 0.008, 48);
      const tubeRes = tube(path, radius, 10);
      const col = pistil ? PISTIL_COLOR : FILAMENT_COLOR;
      tubeRes.pos.forEach((p) => linePos.push(p[0], p[1], p[2]));
      lineArea.push(...tubeRes.area);
      tubeRes.pos.forEach(() => lineColor.push(col[0], col[1], col[2]));
      path.slice(4).forEach((p) => {
        antherPos.push(p[0], p[1], p[2]);
        antherNrm.push(0, 0, 0);
        antherKind.push(pistil ? PISTIL_M : FILAMENT_M);
      });

      if (pistil) {
        for (let i = 0; i < 700; i++) {
          const ball = normalize([rng.normal(), rng.normal(), rng.normal()]);
          const lobes = 1 + 0.22 * Math.cos(3 * Math.atan2(ball[2], ball[0]));
          const tip = path[path.length - 1];
          antherPos.push(
            tip[0] + ball[0] * 0.04 * lobes,
            tip[1] + ball[1] * 0.026 * lobes,
            tip[2] + ball[2] * 0.04 * lobes
          );
          antherNrm.push(ball[0], ball[1], ball[2]);
          antherKind.push(STIGMA_M);
        }
      } else {
        const along = linspace(-1, 1, 18);
        const tangent = normalize(sub(path[path.length - 1], path[path.length - 6]));
        const bar: V3[] = along.map((a) => [
          path[path.length - 1][0] + 0.5 * ANTHER_LENGTH * a * tangent[0] + 0.015 * a * a * out[0],
          path[path.length - 1][1] + 0.5 * ANTHER_LENGTH * a * tangent[1] + 0.015 * a * a * out[1],
          path[path.length - 1][2] + 0.5 * ANTHER_LENGTH * a * tangent[2] + 0.015 * a * a * out[2],
        ]);
        const radii = along.map((a) => ANTHER_RADIUS * Math.sqrt(Math.max(0, 1.15 - a * a)));
        const t2 = tube(bar, radii, 12);
        t2.pos.forEach((p) => antherPos.push(p[0], p[1], p[2]));
        t2.ring.forEach((p) => antherNrm.push(p[0], p[1], p[2]));
        t2.pos.forEach(() => antherKind.push(ANTHER_M));
      }
    }

    this.linePos = new Float32Array(linePos);
    this.lineColor = new Float32Array(lineColor.length);
    for (let i = 0; i < linePos.length / 3; i++) {
      const w = FILAMENT_LIGHT * lineArea[i] * this.size * this.size;
      this.lineColor[i * 3] = lineColor[i * 3] * w;
      this.lineColor[i * 3 + 1] = lineColor[i * 3 + 1] * w;
      this.lineColor[i * 3 + 2] = lineColor[i * 3 + 2] * w;
    }
    this.antherPos = new Float32Array(antherPos);
    this.antherNrm = new Float32Array(antherNrm);
    this.antherKind = new Int32Array(antherKind);
  }

  private curves(bloom: number) {
    const s = linspace(0, 1, STEPS + 1);
    const knots = linspace(0, 1, 6);
    const closed = s.map((x) => interp(x, knots, CLOSED_PROFILE));
    const opened = OPEN_PROFILE.map((p) => s.map((x) => interp(x, knots, p)));
    const sin = new Float32Array(2 * (STEPS + 1));
    const cos = new Float32Array(2 * (STEPS + 1));
    const r = new Float32Array(2 * (STEPS + 1));
    const h = new Float32Array(2 * (STEPS + 1));
    const step = 1 / STEPS;
    for (let row = 0; row < 2; row++) {
      let rc = 0;
      let hc = 0;
      for (let i = 0; i <= STEPS; i++) {
        const theta = ((closed[i] + (opened[row][i] - closed[i]) * bloom) * Math.PI) / 180;
        const sn = Math.sin(theta);
        const cs = Math.cos(theta);
        rc += sn * step;
        hc += cs * step;
        const idx = row * (STEPS + 1) + i;
        sin[idx] = sn;
        cos[idx] = cs;
        r[idx] = 0.05 + rc;
        h[idx] = hc;
      }
    }
    return { sin, cos, r, h };
  }

  local(bloom: number): Float32Array {
    const { sin, cos, r, h } = this.curves(bloom);
    const n = this.s.length;
    const out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const key = this.kind[i] * (STEPS + 1) + this.step[i];
      const radial = r[key] - this.lift[i] * cos[key];
      const height = h[key] + this.lift[i] * sin[key];
      const across = this.across[i] * (0.55 + 0.45 * bloom);
      out[i * 3] = (radial * this.cosPhi[i] - across * this.sinPhi[i]) * this.size;
      out[i * 3 + 1] = height * this.size;
      out[i * 3 + 2] = (radial * this.sinPhi[i] + across * this.cosPhi[i]) * this.size;
    }
    return out;
  }

  state(seconds: number, phase: number): [number, number, number] {
    const [t0, t1] = this.times;
    const span = t1 - t0;
    const fill = ((seconds - t0) / span) * 1.25;
    const bloom =
      smoothstep(t0 + 0.25 * span, t1, seconds) *
      (1 - 0.5 * BREATH * (1 - Math.cos(phase + this.offset)));
    const glow = 1 + GLOW_BREATH * Math.sin(phase + this.offset);
    return [fill, bloom, glow];
  }

  placement(phase: number, turn: M3, pivot: V3): [M3, V3] {
    const nod = rotation(this.nodAxis, ((NOD * Math.PI) / 180) * Math.sin(phase + 2 * this.offset));
    const matrix = matMul(this.frame, matMul(transpose(nod), transpose(turn)));
    const c = sub(this.center, pivot);
    const origin: V3 = [
      c[0] * turn[0][0] + c[1] * turn[1][0] + c[2] * turn[2][0] + pivot[0],
      c[0] * turn[0][1] + c[1] * turn[1][1] + c[2] * turn[2][1] + pivot[1],
      c[0] * turn[0][2] + c[1] * turn[1][2] + c[2] * turn[2][2] + pivot[2],
    ];
    return [matrix, origin];
  }
}

/* ============================ Bud ============================ */

class Bud {
  base: V3;
  offset: number;
  nodAxis: V3;
  pos: Float32Array;
  s: Float32Array;
  color: Float32Array;
  area: Float32Array;
  paint = new Float32Array(0);

  constructor(rng: RNG, detail: number) {
    this.base = world(...BUD_BASE);
    const frame = flowerFrame(BUD_AXIS, 0);
    this.offset = rng.uniform(0, TAU);
    this.nodAxis = [Math.cos(this.offset), 0, Math.sin(this.offset)];
    const ns = Math.round(130 * detail);
    const na = Math.round(110 * detail);
    const sVals = linspace(0, 1, ns);
    const aVals = linspace(0, TAU, na + 1).slice(0, na);
    const grid: V3[][] = [];
    const sFlat: number[] = [];
    const colorFlat: number[] = [];
    for (let i = 0; i < ns; i++) {
      const s = sVals[i];
      const row: V3[] = [];
      for (let j = 0; j < na; j++) {
        const a = aVals[j];
        const twist = a + ((BUD_TWIST * Math.PI) / 180) * s;
        const lobes = 1 + 0.08 * Math.cos(3 * twist);
        const r =
          BUD_RADIUS *
          Math.max(Math.max(Math.sin(Math.PI * Math.pow(s, 1.6)), 0) ** 0.7 * lobes, 0.14 * (1 - s));
        const p: V3 = [r * Math.cos(a), s * BUD_LENGTH, r * Math.sin(a)];
        // p @ frame (row-vector)
        row.push([
          p[0] * frame[0][0] + p[1] * frame[1][0] + p[2] * frame[2][0],
          p[0] * frame[0][1] + p[1] * frame[1][1] + p[2] * frame[2][1],
          p[0] * frame[0][2] + p[1] * frame[1][2] + p[2] * frame[2][2],
        ]);
        const seam = Math.exp(-(1 + Math.cos(3 * twist)) / 0.05);
        let col = mix3(BUD_DEEP, BUD_PINK, smoothstep(0.25, 0.85, s));
        col = mix3(col, PETAL_RIM, Math.max(seam, smoothstep(0.88, 1.0, s)));
        col = mix3(col, STEM_COLOR, smoothstep(0.14, 0.03, s));
        const light = BUD_LIGHT * (1 + SEAM_LIGHT * seam + 0.8 * smoothstep(0.86, 1.0, s));
        colorFlat.push(col[0] * light, col[1] * light, col[2] * light);
        sFlat.push(s);
      }
      grid.push(row);
    }
    this.pos = new Float32Array(ns * na * 3);
    grid.forEach((row, i) =>
      row.forEach((p, j) => {
        const idx = (i * na + j) * 3;
        this.pos[idx] = p[0];
        this.pos[idx + 1] = p[1];
        this.pos[idx + 2] = p[2];
      })
    );
    this.s = new Float32Array(sFlat);
    this.color = new Float32Array(colorFlat);
    this.area = new Float32Array(sheetArea(grid));
  }

  placement(phase: number, turn: M3, pivot: V3): [M3, V3] {
    const nod = rotation(this.nodAxis, ((NOD * Math.PI) / 180) * Math.sin(phase + this.offset));
    const matrix = matMul(transpose(nod), transpose(turn));
    const c = sub(this.base, pivot);
    const origin: V3 = [
      c[0] * turn[0][0] + c[1] * turn[1][0] + c[2] * turn[2][0] + pivot[0],
      c[0] * turn[0][1] + c[1] * turn[1][1] + c[2] * turn[2][1] + pivot[1],
      c[0] * turn[0][2] + c[1] * turn[1][2] + c[2] * turn[2][2] + pivot[2],
    ];
    return [matrix, origin];
  }
}

/* ============================ Greenery ============================ */

class Greenery {
  pos: Float32Array;
  color: Float32Array;
  area: Float32Array;
  u: Float32Array;
  start: Float32Array;
  length: Float32Array;
  paint = new Float32Array(0);

  constructor(rng: RNG, detail: number) {
    const pos: number[] = [];
    const color: number[] = [];
    const area: number[] = [];
    const u: number[] = [];
    const start: number[] = [];
    const length: number[] = [];

    const push = (
      p: V3[], c: V3[], a: number[], uu: number[], st: number, ln: number
    ) => {
      p.forEach((v) => pos.push(v[0], v[1], v[2]));
      c.forEach((v) => color.push(v[0], v[1], v[2]));
      area.push(...a);
      u.push(...uu);
      p.forEach(() => {
        start.push(st);
        length.push(ln);
      });
    };

    for (const [points, radius] of STEMS) {
      const around = Math.max(10, Math.round(22 * detail));
      const path = bezier(points.map(([x, y]) => world(x, y, STEM_DEPTH)), Math.round(220 * detail));
      const t = tube(path, radius, around);
      const uu: number[] = [];
      path.forEach((_, i) => {
        for (let k = 0; k < around; k++) uu.push(1 - i / (path.length - 1));
      });
      const col = scaleV(STEM_COLOR, STEM_LIGHT);
      push(t.pos, t.pos.map(() => col), t.area, uu, STEM_TIMES[0], STEM_TIMES[1] - STEM_TIMES[0]);
    }

    for (const [points, width, twist, depth] of LEAVES) {
      const n = Math.round(140 * detail);
      const m = Math.max(8, Math.round(16 * detail));
      const path = bezier(points.map(([x, y]) => world(x, y, depth)), n);
      const sVals = linspace(0, 1, n);
      const vVals = linspace(-1, 1, m);
      const tangent: V3[] = path.map((_, i) =>
        normalize(sub(path[Math.min(n - 1, i + 1)], path[Math.max(0, i - 1)]))
      );
      const grid: V3[][] = [];
      const colGrid: V3[][] = [];
      const uu: number[] = [];
      for (let i = 0; i < n; i++) {
        const t = tangent[i];
        const side0 = normalize(cross(t, [0, 0, 1]));
        const normal0 = cross(t, side0);
        const turn = ((twist * Math.PI) / 180) * sVals[i];
        const side: V3 = [
          Math.cos(turn) * side0[0] + Math.sin(turn) * normal0[0],
          Math.cos(turn) * side0[1] + Math.sin(turn) * normal0[1],
          Math.cos(turn) * side0[2] + Math.sin(turn) * normal0[2],
        ];
        const normal: V3 = [
          Math.cos(turn) * normal0[0] - Math.sin(turn) * side0[0],
          Math.cos(turn) * normal0[1] - Math.sin(turn) * side0[1],
          Math.cos(turn) * normal0[2] - Math.sin(turn) * side0[2],
        ];
        const half = width * Math.max(Math.sin(Math.PI * Math.pow(sVals[i], 0.8)), 0) ** 0.7;
        const row: V3[] = [];
        const crow: V3[] = [];
        for (let j = 0; j < m; j++) {
          const v = vVals[j];
          const across = v * half;
          row.push([
            path[i][0] + across * side[0] + LEAF_FOLD * Math.abs(across) * normal[0],
            path[i][1] + across * side[1] + LEAF_FOLD * Math.abs(across) * normal[1],
            path[i][2] + across * side[2] + LEAF_FOLD * Math.abs(across) * normal[2],
          ]);
          const rim = smoothstep(0.7, 1.0, Math.abs(v));
          const mid = Math.exp(-((v / 0.12) ** 2));
          const col = mix3(LEAF_COLOR, LEAF_RIM, rim);
          const l = LEAF_LIGHT * (1 + 1.6 * rim + 0.6 * mid);
          crow.push([col[0] * l, col[1] * l, col[2] * l]);
          uu.push(sVals[i]);
        }
        grid.push(row);
        colGrid.push(crow);
      }
      push(
        grid.flat(),
        colGrid.flat(),
        sheetArea(grid),
        uu,
        LEAF_TIMES[0],
        LEAF_TIMES[1] - LEAF_TIMES[0]
      );
    }

    for (let i = 0; i < FIBERS; i++) {
      const n = Math.round(260 * detail);
      const target: [number, number] = [
        FIBER_TARGETS[i % FIBER_TARGETS.length][0] + rng.normal() * 0.035,
        FIBER_TARGETS[i % FIBER_TARGETS.length][1] + rng.normal() * 0.035,
      ];
      const root: [number, number] = [FIBER_ROOT[0] + rng.normal() * 0.018, FIBER_ROOT[1]];
      const lift: [number, number] = [rng.normal() * 0.05, -rng.uniform(0.25, 0.5)];
      const bend: [number, number] = [rng.normal() * 0.1, rng.uniform(0.08, 0.3)];
      const depth = rng.uniform(-0.06, 0.06);
      let path = bezier(
        [
          world(root[0], root[1], depth),
          world(root[0] + lift[0], root[1] + lift[1], depth),
          world(target[0] + bend[0], target[1] + bend[1], depth),
          world(target[0], target[1], depth),
        ],
        n
      );
      const uVals = linspace(0, 1, n);
      const tangent: V3[] = path.map((_, j) =>
        normalize(sub(path[Math.min(n - 1, j + 1)], path[Math.max(0, j - 1)]))
      );
      const waveAmp = rng.uniform(0.008, 0.035);
      const waveFreq = rng.uniform(1.0, 2.6);
      const wavePhase = rng.uniform(0, TAU);
      path = path.map((p, j) => {
        const t = tangent[j];
        const across: V3 = [-t[1], t[0], 0];
        const wave = waveAmp * Math.sin(TAU * waveFreq * uVals[j] + wavePhase) * Math.sin(Math.PI * uVals[j]);
        return [p[0] + across[0] * wave, p[1] + across[1] * wave, p[2] + across[2] * wave];
      });
      const seg: number[] = path.map((_, j) => {
        const a = path[Math.max(0, j - 1)];
        return Math.hypot(path[j][0] - a[0], path[j][1] - a[1], path[j][2] - a[2]);
      });
      const strength = uVals.map(
        (uu) =>
          FIBER_LIGHT *
          rng.uniform(0.15, 1.0) ** 1.6 *
          smoothstep(1.0, 0.75, uu) *
          smoothstep(0.0, 0.1, uu)
      );
      const col = FIBER_COLORS[rng.choice(FIBER_CHANCE)];
      const cols = strength.map((s) => [col[0] * s, col[1] * s, col[2] * s] as V3);
      const areas = seg.map((s) => s * FIBER_WIDTH);
      push(
        path,
        cols,
        areas,
        uVals,
        rng.uniform(FIBER_TIMES[0][0], FIBER_TIMES[0][1]),
        rng.uniform(FIBER_TIMES[1][0], FIBER_TIMES[1][1])
      );
    }

    this.pos = new Float32Array(pos);
    this.color = new Float32Array(color);
    this.area = new Float32Array(area);
    this.u = new Float32Array(u);
    this.start = new Float32Array(start);
    this.length = new Float32Array(length);
  }
}

/* ============================ Smoke ============================ */

class Smoke {
  n0: Float32Array;
  n1: Float32Array;
  q1: Float32Array;
  q2: Float32Array;
  r0: Float32Array;
  r1: Float32Array;
  strength: Float32Array;
  color: Float32Array;
  crest: Float32Array;
  delay: Float32Array;

  constructor(x: Float32Array, y: Float32Array, aura: Float32Array) {
    const count = x.length;
    const f = (fn: (i: number) => number) => {
      const out = new Float32Array(count);
      for (let i = 0; i < count; i++) out[i] = fn(i);
      return out;
    };
    const w1 = f((i) => fbm(x[i] * 1.6, y[i] * 1.6, 4, 21));
    const w2 = f((i) => fbm(x[i] * 1.6 + 5.2, y[i] * 1.6 + 1.3, 4, 23));
    this.n0 = f((i) => fbm(x[i] * 1.8 + 1.4 * w1[i], y[i] * 0.7 + 1.2 * w2[i], 5, 25));
    this.n1 = f((i) => fbm(x[i] * 2.4 + 1.6 * w2[i], y[i] * 0.55 - 0.8 * w1[i], 4, 29));
    this.q1 = f((i) => fbm(x[i] * 2.0, y[i] * 2.0, 3, 31) - 0.5);
    this.q2 = f((i) => fbm(x[i] * 2.0 + 3.3, y[i] * 2.0, 3, 37) - 0.5);
    this.r0 = f((i) => fbm(x[i] * 3.0 + 2.0 * w2[i], y[i] * 2.4, 3, 45));
    this.r1 = f((i) => fbm(x[i] * 3.6, y[i] * 3.0 + 2.0 * w1[i], 3, 47));
    const density = f((i) => smoothstep(SMOKE_COVER[0], SMOKE_COVER[1], fbm(x[i] * 1.1 + 0.6 * w1[i], y[i] * 0.8, 4, 41)));
    const envelope = f(
      (i) => SMOKE_AURA * Math.pow(aura[i], 0.8) * smoothstep(1.95, 1.4, y[i]) + SMOKE_TOP * smoothstep(0.5, 0.0, y[i])
    );
    // SMOKE_GAIN keeps the haze below the character threshold on coarser grids
    this.strength = f((i) => SMOKE_LIGHT * SMOKE_GAIN * density[i] * envelope[i]);
    const tint = f((i) => fbm(x[i] * 2.0 + 9.0, y[i] * 2.0, 3, 43));
    this.color = new Float32Array(count * 3);
    this.crest = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const c = mix3(SMOKE_COPPER, SMOKE_ROSE, smoothstep(0.35, 0.65, tint[i]));
      this.color[i * 3] = c[0] / 255;
      this.color[i * 3 + 1] = c[1] / 255;
      this.color[i * 3 + 2] = c[2] / 255;
      this.crest[i * 3] = SMOKE_CREST[0] / 255 - c[0] / 255;
      this.crest[i * 3 + 1] = SMOKE_CREST[1] / 255 - c[1] / 255;
      this.crest[i * 3 + 2] = SMOKE_CREST[2] / 255 - c[2] / 255;
    }
    this.delay = f((i) => SMOKE_TIMES[1] * Math.min(1, Math.max(0, (HALF * 2 - y[i]) / (HALF * 2))));
  }

  light(seconds: number, phase: number): Float32Array {
    const count = this.n0.length;
    const out = new Float32Array(count * 3);
    const c = Math.cos(phase);
    const s = Math.sin(phase);
    const fade = seconds < SMOKE_TIMES[0] + SMOKE_TIMES[1] + SMOKE_TIMES[2];
    for (let i = 0; i < count; i++) {
      const a = TAU * SMOKE_LINES[0] * this.n0[i] + 1.2 * (this.q1[i] * c + this.q2[i] * s) - phase;
      const b = TAU * SMOKE_LINES[1] * this.n1[i] + 0.8 * (this.q2[i] * c - this.q1[i] * s) - 2 * phase;
      const gateA = smoothstep(0.25, 0.95, 0.5 + 0.5 * Math.cos(TAU * 2 * this.r0[i] + phase));
      const gateB = smoothstep(0.25, 0.95, 0.5 + 0.5 * Math.cos(TAU * 2 * this.r1[i] - phase));
      const wave = 0.5 + 0.5 * Math.cos(a);
      const veil = (0.5 + 0.5 * gateA) * smoothstep(0.5, 0.95, wave);
      const edge = (0.3 + 0.7 * gateA) * Math.exp(-(((wave - 0.55) / 0.07) ** 2));
      const wisp = (0.2 + 0.8 * veil) * gateB * spike(0.5 + 0.5 * Math.cos(b), SMOKE_SHARPNESS);
      let strength =
        this.strength[i] * (SMOKE_VEIL * veil + SMOKE_EDGE * edge + SMOKE_WISP * wisp + SMOKE_HAZE);
      if (fade) strength *= smoothstep(0, SMOKE_TIMES[2], seconds - SMOKE_TIMES[0] - this.delay[i]);
      const w = edge + wisp;
      const lift = Math.min(0.8 * w, 0.6);
      out[i * 3] = (this.color[i * 3] + this.crest[i * 3] * lift) * strength;
      out[i * 3 + 1] = (this.color[i * 3 + 1] + this.crest[i * 3 + 1] * lift) * strength;
      out[i * 3 + 2] = (this.color[i * 3 + 2] + this.crest[i * 3 + 2] * lift) * strength;
    }
    return out;
  }
}

/* ============================ Scene ============================ */

export interface RenderResult {
  color: Float32Array; // count*3
  kind: Int32Array; // count
  emit: Float32Array; // count*3
  bloom: number;
  glow: number;
  letters: number;
}

interface Batch {
  pos: Float32Array;
  paint: Float32Array;
  group: number;
}

export interface ViewConfig {
  /** world x span visible on screen */
  viewWidth: number;
  /** world y at the top row */
  yTop: number;
  /** world y span visible on screen */
  ySpan: number;
}

export class Scene {
  cols: number;
  rows: number;
  count: number;
  unit: [number, number];
  cellArea: number;
  viewWidth: number;
  yTop: number;
  ySpan: number;
  lilies: Lily[];
  bud: Bud;
  green: Greenery;
  pivot: V3;
  smoke: Smoke;
  sparkles: [Int32Array, Int32Array][];
  sparkRate: Int32Array;
  sparkOffset: Float32Array;
  sparkStart: Float32Array;
  glitterPos: Float32Array;
  glitterRate: Int32Array;
  glitterOffset: Float32Array;
  glitterStart: Float32Array;
  private batch: Batch[] = [];

  constructor(
    width: number,
    height: number,
    cellW: number,
    cellH: number,
    view?: Partial<ViewConfig>
  ) {
    this.cols = Math.max(12, Math.floor(width / cellW));
    this.rows = Math.max(12, Math.floor(height / cellH));
    this.count = this.cols * this.rows;
    // Default reproduces the original Python framing exactly.
    this.ySpan = view?.ySpan ?? height / width;
    this.yTop = view?.yTop ?? HALF;
    this.viewWidth = view?.viewWidth ?? VIEW_WIDTH;
    this.unit = [this.viewWidth / this.cols, this.ySpan / this.rows];
    this.cellArea = this.unit[0] * this.unit[1];
    const rng = new RNG(SEED);
    const detail = Math.min(1.5, Math.max(0.45, Math.sqrt(DETAIL_CELL / this.cellArea)));
    this.lilies = LILIES.map((spec) => new Lily(spec, rng, detail));
    this.bud = new Bud(rng, detail);
    this.green = new Greenery(rng, detail);
    this.pivot = world(FIBER_ROOT[0], FIBER_ROOT[1]);
    for (const lily of this.lilies) {
      lily.paint = new Float32Array(lily.color.length);
      for (let i = 0; i < lily.color.length; i++)
        lily.paint[i] = lily.color[i] * (lily.area[Math.floor(i / 3)] / this.cellArea);
      lily.linePaint = new Float32Array(lily.lineColor.length);
      for (let i = 0; i < lily.lineColor.length; i++) lily.linePaint[i] = lily.lineColor[i] / this.cellArea;
    }
    this.bud.paint = new Float32Array(this.bud.color.length);
    for (let i = 0; i < this.bud.color.length; i++)
      this.bud.paint[i] = this.bud.color[i] * (this.bud.area[Math.floor(i / 3)] / this.cellArea);
    this.green.paint = new Float32Array(this.green.color.length);
    for (let i = 0; i < this.green.color.length; i++)
      this.green.paint[i] = this.green.color[i] * (this.green.area[Math.floor(i / 3)] / this.cellArea);

    const x = new Float32Array(this.count);
    const y = new Float32Array(this.count);
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const idx = r * this.cols + c;
        const wx = -this.viewWidth / 2 + (c + 0.5) * this.unit[0];
        const wy = this.yTop - (r + 0.5) * this.unit[1];
        // smoke works in image coordinates: x 0..1, y 0..HEIGHT/WIDTH
        x[idx] = wx + 0.5;
        y[idx] = HALF - wy;
      }
    }
    this.smoke = new Smoke(x, y, this.aura());

    const picks: Int32Array[] = this.lilies.map((l) => {
      const arr = new Int32Array(SPARKLES);
      for (let i = 0; i < SPARKLES; i++) arr[i] = Math.floor(rng.random() * l.s.length);
      return arr;
    });
    this.sparkles = this.lilies.map((_, i) => {
      const chosen: number[] = [];
      for (let j = 0; j < SPARKLES; j++) if (rng.random() < 0.5 + 0.5 * (i === 0 ? 1 : 0)) chosen.push(j);
      return [new Int32Array(chosen), picks[i]];
    });
    this.sparkRate = new Int32Array(SPARKLES);
    this.sparkOffset = new Float32Array(SPARKLES);
    this.sparkStart = new Float32Array(SPARKLES);
    for (let i = 0; i < SPARKLES; i++) {
      this.sparkRate[i] = rng.integers(1, 4);
      this.sparkOffset[i] = rng.uniform(0, TAU);
      this.sparkStart[i] = rng.uniform(SPARKLE_TIMES[0], SPARKLE_TIMES[1]);
    }
    const dust = new RNG(SEED + 7);
    const home: V3[] = [...this.lilies.map((l) => l.center), this.bud.base];
    this.glitterPos = new Float32Array(GLITTER * 3);
    this.glitterRate = new Int32Array(GLITTER);
    this.glitterOffset = new Float32Array(GLITTER);
    this.glitterStart = new Float32Array(GLITTER);
    for (let i = 0; i < GLITTER; i++) {
      const h = home[dust.integers(0, home.length)];
      this.glitterPos[i * 3] = h[0] + dust.normal() * GLITTER_SPREAD * 1.0;
      this.glitterPos[i * 3 + 1] = h[1] + dust.normal() * GLITTER_SPREAD * 1.2;
      this.glitterPos[i * 3 + 2] = h[2] + dust.normal() * GLITTER_SPREAD * 0.3;
      this.glitterRate[i] = dust.integers(1, 4);
      this.glitterOffset[i] = dust.uniform(0, TAU);
      this.glitterStart[i] = dust.uniform(SPARKLE_TIMES[0], SPARKLE_TIMES[1]);
    }
  }

  private aura(): Float32Array {
    const light = new Float32Array(this.count);
    for (const lily of this.lilies) {
      const local = lily.local(1.0);
      const pos = new Float32Array(local.length);
      for (let i = 0; i < local.length / 3; i++) {
        pos[i * 3] = local[i * 3] * lily.frame[0][0] + local[i * 3 + 1] * lily.frame[1][0] + local[i * 3 + 2] * lily.frame[2][0] + lily.center[0];
        pos[i * 3 + 1] = local[i * 3] * lily.frame[0][1] + local[i * 3 + 1] * lily.frame[1][1] + local[i * 3 + 2] * lily.frame[2][1] + lily.center[1];
        pos[i * 3 + 2] = local[i * 3] * lily.frame[0][2] + local[i * 3 + 1] * lily.frame[1][2] + local[i * 3 + 2] * lily.frame[2][2] + lily.center[2];
      }
      const { cell, ok } = this.cells(pos);
      for (let i = 0; i < cell.length; i++) if (ok[i]) light[cell[i]] += lily.area[i];
    }
    const budPos = new Float32Array(this.bud.pos.length);
    for (let i = 0; i < this.bud.pos.length / 3; i++) {
      budPos[i * 3] = this.bud.pos[i * 3] + this.bud.base[0];
      budPos[i * 3 + 1] = this.bud.pos[i * 3 + 1] + this.bud.base[1];
      budPos[i * 3 + 2] = this.bud.pos[i * 3 + 2] + this.bud.base[2];
    }
    const bc = this.cells(budPos);
    for (let i = 0; i < bc.cell.length; i++) if (bc.ok[i]) light[bc.cell[i]] += this.bud.area[i];
    const blurred = softGlow(light, this.rows, this.cols, Math.max(2, Math.round(SMOKE_REACH / this.unit[0])));
    const sorted = new Float32Array(blurred).sort();
    const p = percentile(sorted, 99.5);
    const out = new Float32Array(this.count);
    for (let i = 0; i < this.count; i++) out[i] = Math.sqrt(Math.min(1, Math.max(0, blurred[i] / p)));
    return out;
  }

  private cells(pos: Float32Array): { cell: Int32Array; ok: Uint8Array } {
    const n = pos.length / 3;
    const cell = new Int32Array(n);
    const ok = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const col = Math.floor((pos[i * 3] + this.viewWidth / 2) / this.unit[0]);
      const row = Math.floor((this.yTop - pos[i * 3 + 1]) / this.unit[1]);
      const inside = col >= 0 && col < this.cols && row >= 0 && row < this.rows;
      ok[i] = inside ? 1 : 0;
      cell[i] = inside ? row * this.cols + col : 0;
    }
    return { cell, ok };
  }

  private splat(pos: Float32Array, paint: Float32Array, group: number) {
    this.batch.push({ pos, paint, group });
  }

  private flush(smoke: Float32Array): [Float32Array, Int32Array] {
    const { count } = this;
    const light = new Float32Array(3 * count);
    light.set(smoke);
    const groups = new Float32Array(4 * count);
    for (const b of this.batch) {
      const { cell, ok } = this.cells(b.pos);
      const n = b.pos.length / 3;
      for (let i = 0; i < n; i++) {
        if (!ok[i]) continue;
        const c = cell[i];
        light[c] += b.paint[i * 3];
        light[count + c] += b.paint[i * 3 + 1];
        light[2 * count + c] += b.paint[i * 3 + 2];
        groups[b.group * count + c] +=
          b.paint[i * 3] * LUMA[0] + b.paint[i * 3 + 1] * LUMA[1] + b.paint[i * 3 + 2] * LUMA[2];
      }
    }
    for (let i = 0; i < count; i++) groups[i] += smoke[i * 3] * LUMA[0] + smoke[i * 3 + 1] * LUMA[1] + smoke[i * 3 + 2] * LUMA[2];

    // smoothing per channel: grid + SMOOTHING * (blur(grid) - grid)
    const soft = new Float32Array(3 * count);
    for (let ch = 0; ch < 3; ch++) {
      const grid = light.subarray(ch * count, (ch + 1) * count);
      const b1 = boxBlur(grid, this.rows, this.cols, 1, 1);
      const b2 = boxBlur(b1, this.rows, this.cols, 1, 0);
      for (let i = 0; i < count; i++) soft[ch * count + i] = b2[i];
    }
    const toned = new Float32Array(3 * count);
    for (let i = 0; i < count; i++) {
      let r = light[i] + SMOOTHING * (soft[i] - light[i]);
      let g = light[count + i] + SMOOTHING * (soft[count + i] - light[count + i]);
      let b = light[2 * count + i] + SMOOTHING * (soft[2 * count + i] - light[2 * count + i]);
      const luma = r * LUMA[0] + g * LUMA[1] + b * LUMA[2];
      const shown = 255 * (1 - Math.exp(-(luma * (EXPOSURE / 255))));
      const k = shown / Math.max(luma, 1e-3);
      r *= k;
      g *= k;
      b *= k;
      const w = 0.85 * smoothstep(WHITE_POINT[0], WHITE_POINT[1], luma);
      toned[i] = Math.min(255, Math.max(0, mix(r, shown, w)));
      toned[count + i] = Math.min(255, Math.max(0, mix(g, shown, w)));
      toned[2 * count + i] = Math.min(255, Math.max(0, mix(b, shown, w)));
    }
    const kind = new Int32Array(count);
    for (let i = 0; i < count; i++) {
      let best = 0;
      for (let g = 1; g < 4; g++) if (groups[g * count + i] > groups[best * count + i]) best = g;
      kind[i] = best;
    }
    return [toned, kind];
  }

  render(seconds: number): RenderResult {
    const phase = (TAU * (seconds - INTRO_SECONDS)) / LOOP_SECONDS;
    const turn = matMul(
      rotation([0, 0, 1], ((ROLL * Math.PI) / 180) * Math.sin(phase + 0.9)),
      rotation([0, 1, 0], ((SWAY * Math.PI) / 180) * Math.sin(phase))
    );
    this.batch = [];
    this.greenery(seconds, turn);
    this.budStep(seconds, phase, turn);
    const opaque: [Int32Array, Float32Array, Int32Array, Float32Array][] = [];
    const sparks: [Float32Array, Int32Array][] = [];
    const blooms: number[] = [];
    const glows: number[] = [];

    this.lilies.forEach((lily, i) => {
      const [fill, bloom, glow] = lily.state(seconds, phase);
      blooms.push(bloom);
      glows.push(glow * Math.min(1, Math.max(fill, 0)));
      if (fill <= 0) return;
      const [matrix, origin] = lily.placement(phase, turn, this.pivot);
      const local = lily.local(bloom);
      const pos = transformPoints(local, matrix, origin);
      const light = new Float32Array(local.length / 3);
      for (let j = 0; j < light.length; j++) {
        let l = glow * (0.3 + 0.7 * bloom * bloom) * (1 + CAUSTIC * spike(0.5 + 0.5 * Math.cos(TAU * 4 * lily.shimmer[j] - phase), CAUSTIC_SHARPNESS));
        if (fill < 1.6) {
          l *= smoothstep(lily.s[j], lily.s[j] + 0.15, fill) + FILL_HEAD * Math.exp(-(((fill - lily.s[j] - 0.08) / 0.07) ** 2));
        }
        light[j] = l;
      }
      const paint = new Float32Array(lily.paint.length);
      for (let j = 0; j < paint.length; j++) paint[j] = lily.paint[j] * light[Math.floor(j / 3)];
      this.splat(pos, paint, PETAL_M);

      const grow = 0.35 + 0.65 * bloom;
      const scale = grow * lily.size;
      const linePos = new Float32Array(lily.linePos.length);
      for (let j = 0; j < linePos.length; j++) linePos[j] = lily.linePos[j] * scale;
      const linePosT = transformPoints(linePos, matrix, origin);
      const linePaint = new Float32Array(lily.linePaint.length);
      const lw = Math.min(1, Math.max(fill - 0.2, 0)) * glow;
      for (let j = 0; j < linePaint.length; j++) linePaint[j] = lily.linePaint[j] * lw;
      this.splat(linePosT, linePaint, FILAMENT_M);

      if (bloom > 0.55) opaque.push(this.anthers(lily, scale, matrix, origin, smoothstep(0.55, 0.9, bloom)));
      const [chosen, index] = this.sparkles[i];
      const sparkPos = new Float32Array(chosen.length * 3);
      for (let j = 0; j < chosen.length; j++) {
        const src = index[chosen[j]] * 3;
        sparkPos[j * 3] = pos[src];
        sparkPos[j * 3 + 1] = pos[src + 1];
        sparkPos[j * 3 + 2] = pos[src + 2];
      }
      sparks.push([sparkPos, chosen]);
    });

    const [color, kind] = this.flush(this.smoke.light(seconds, phase));
    const { count } = this;
    for (const [cell, shade, part, alpha] of opaque) {
      for (let j = 0; j < cell.length; j++) {
        const c = cell[j];
        const under = color[c] * LUMA[0] + color[count + c] * LUMA[1] + color[2 * count + c] * LUMA[2];
        const shadeLuma = shade[j * 3] * LUMA[0] + shade[j * 3 + 1] * LUMA[1] + shade[j * 3 + 2] * LUMA[2];
        const lift = Math.min(2.2, Math.max(1.0, (ANTHER_LIFT * under) / Math.max(shadeLuma, 1.0)));
        const mul = part[j] === ANTHER_M ? lift : 1.0;
        for (let ch = 0; ch < 3; ch++) {
          const target = Math.min(shade[j * 3 + ch] * mul, 255);
          color[ch * count + c] += alpha[j] * (target - color[ch * count + c]);
        }
        if (alpha[j] > 0.35) kind[c] = part[j];
      }
    }
    this.sparkle(color, kind, sparks, seconds, phase);
    this.glitter(color, kind, seconds, phase);

    const emit = new Float32Array(3 * count);
    let letters = 0;
    for (let i = 0; i < count; i++) {
      const luma = color[i] * LUMA[0] + color[count + i] * LUMA[1] + color[2 * count + i] * LUMA[2];
      if (luma >= 7) letters++;
      const neon: V3 = [
        mix(color[i], NEON_GLOW[0] * (luma / 255), NEON_SHARE),
        mix(color[count + i], NEON_GLOW[1] * (luma / 255), NEON_SHARE),
        mix(color[2 * count + i], NEON_GLOW[2] * (luma / 255), NEON_SHARE),
      ];
      const g = KIND_GLOW[kind[i]];
      emit[i] = neon[0] * g;
      emit[count + i] = neon[1] * g;
      emit[2 * count + i] = neon[2] * g;
    }
    return {
      color,
      kind,
      emit,
      bloom: blooms.reduce((a, b) => a + b, 0) / Math.max(1, blooms.length),
      glow: glows.reduce((a, b) => a + b, 0) / Math.max(1, glows.length),
      letters,
    };
  }

  private greenery(seconds: number, turn: M3) {
    const g = this.green;
    const pos = new Float32Array(g.pos.length);
    const turnT = transpose(turn);
    for (let i = 0; i < g.pos.length / 3; i++) {
      const p: V3 = [g.pos[i * 3] - this.pivot[0], g.pos[i * 3 + 1] - this.pivot[1], g.pos[i * 3 + 2] - this.pivot[2]];
      pos[i * 3] = p[0] * turnT[0][0] + p[1] * turnT[1][0] + p[2] * turnT[2][0] + this.pivot[0];
      pos[i * 3 + 1] = p[0] * turnT[0][1] + p[1] * turnT[1][1] + p[2] * turnT[2][1] + this.pivot[1];
      pos[i * 3 + 2] = p[0] * turnT[0][2] + p[1] * turnT[1][2] + p[2] * turnT[2][2] + this.pivot[2];
    }
    const paint = new Float32Array(g.paint.length);
    paint.set(g.paint);
    if (seconds < INTRO_SECONDS) {
      for (let i = 0; i < g.pos.length / 3; i++) {
        const front = ((seconds - g.start[i]) / g.length[i]) * 1.15;
        const f = smoothstep(g.u[i], g.u[i] + 0.08, front) + 2.0 * FILL_HEAD * Math.exp(-(((front - g.u[i] - 0.05) / 0.04) ** 2));
        paint[i * 3] *= f;
        paint[i * 3 + 1] *= f;
        paint[i * 3 + 2] *= f;
      }
    }
    this.splat(pos, paint, GREEN_M);
  }

  private budStep(seconds: number, phase: number, turn: M3) {
    const [t0, t1] = BUD_TIMES;
    const fill = ((seconds - t0) / (t1 - t0)) * 1.2;
    if (fill <= 0) return;
    const [matrix, origin] = this.bud.placement(phase, turn, this.pivot);
    const light = 1 + GLOW_BREATH * Math.sin(phase + this.bud.offset);
    const paint = new Float32Array(this.bud.paint.length);
    for (let i = 0; i < paint.length; i++) paint[i] = this.bud.paint[i] * light;
    if (fill < 1.5) {
      for (let i = 0; i < this.bud.s.length; i++) {
        const f = smoothstep(this.bud.s[i], this.bud.s[i] + 0.12, fill) + FILL_HEAD * Math.exp(-(((fill - this.bud.s[i] - 0.06) / 0.06) ** 2));
        paint[i * 3] *= f;
        paint[i * 3 + 1] *= f;
        paint[i * 3 + 2] *= f;
      }
    }
    this.splat(transformPoints(this.bud.pos, matrix, origin), paint, PETAL_M);
  }

  private anthers(
    lily: Lily,
    scale: number,
    matrix: M3,
    origin: V3,
    fade: number
  ): [Int32Array, Float32Array, Int32Array, Float32Array] {
    const scaled = new Float32Array(lily.antherPos.length);
    for (let i = 0; i < scaled.length; i++) scaled[i] = lily.antherPos[i] * scale;
    const pos = transformPoints(scaled, matrix, origin);
    const normal = transformPoints(lily.antherNrm, matrix, [0, 0, 0]);
    const { cell, ok } = this.cells(pos);
    const n = pos.length / 3;
    const shade = new Float32Array(n * 3);
    const [dark, bright] = lily.antherColors;
    for (let i = 0; i < n; i++) {
      const nd: V3 = [normal[i * 3], normal[i * 3 + 1], normal[i * 3 + 2]];
      const sh = 0.25 + 0.75 * Math.min(1, Math.max(0, dot(nd, LIGHT_DIR)));
      const kind = lily.antherKind[i];
      let col: V3;
      if (kind === STIGMA_M) col = scaleV(STIGMA_COLOR, 0.55 + 0.45 * sh);
      else if (kind === FILAMENT_M) col = FILAMENT_COLOR;
      else if (kind === PISTIL_M) col = PISTIL_COLOR;
      else col = mix3(dark, bright, sh);
      shade[i * 3] = col[0];
      shade[i * 3 + 1] = col[1];
      shade[i * 3 + 2] = col[2];
    }
    // sort by (cell, z)
    const order: number[] = [];
    for (let i = 0; i < n; i++) if (ok[i]) order.push(i);
    order.sort((a, b) => cell[a] - cell[b] || pos[a * 3 + 2] - pos[b * 3 + 2]);
    const lastPos: number[] = [];
    for (let j = 0; j < order.length; j++) {
      if (j === order.length - 1 || cell[order[j + 1]] !== cell[order[j]]) lastPos.push(j);
    }
    const last = lastPos.map((j) => order[j]);
    const counts = lastPos.map((j, k) => j - (k === 0 ? -1 : lastPos[k - 1]));
    const sortedCounts = new Float32Array(counts).sort();
    const p70 = percentile(sortedCounts, 70);
    const outCell = new Int32Array(last.length);
    const outShade = new Float32Array(last.length * 3);
    const outPart = new Int32Array(last.length);
    const outAlpha = new Float32Array(last.length);
    last.forEach((idx, j) => {
      outCell[j] = cell[idx];
      outShade[j * 3] = shade[idx * 3];
      outShade[j * 3 + 1] = shade[idx * 3 + 1];
      outShade[j * 3 + 2] = shade[idx * 3 + 2];
      outPart[j] = lily.antherKind[idx];
      const cover = Math.min(1, Math.max(0.3, counts[j] / Math.max(1, p70)));
      const soft = outPart[j] === ANTHER_M || outPart[j] === STIGMA_M;
      outAlpha[j] = fade * (soft ? ANTHER_BLEND * cover : 1.0);
    });
    return [outCell, outShade, outPart, outAlpha];
  }

  private sparkle(
    color: Float32Array,
    kind: Int32Array,
    sparks: [Float32Array, Int32Array][],
    seconds: number,
    phase: number
  ) {
    for (const [pos, chosen] of sparks) {
      const twinkle = new Float32Array(chosen.length);
      for (let j = 0; j < chosen.length; j++) {
        const idx = chosen[j];
        twinkle[j] =
          smoothstep(0.6, 1.0, 0.5 + 0.5 * Math.sin(this.sparkRate[idx] * phase + this.sparkOffset[idx])) *
          smoothstep(this.sparkStart[idx], this.sparkStart[idx] + 0.3, seconds);
      }
      this.star(color, kind, pos, twinkle);
    }
  }

  private glitter(color: Float32Array, kind: Int32Array, seconds: number, phase: number) {
    const n = this.glitterRate.length;
    const twinkle = new Float32Array(n);
    const pos = new Float32Array(this.glitterPos.length);
    for (let i = 0; i < n; i++) {
      twinkle[i] =
        smoothstep(0.55, 1.0, 0.5 + 0.5 * Math.sin(this.glitterRate[i] * phase + this.glitterOffset[i])) *
        smoothstep(this.glitterStart[i], this.glitterStart[i] + 0.3, seconds);
      pos[i * 3] = this.glitterPos[i * 3] + 0.012 * Math.sin(phase + this.glitterOffset[i]);
      pos[i * 3 + 1] = this.glitterPos[i * 3 + 1] + 0.012 * Math.cos(phase + 2 * this.glitterOffset[i]);
      pos[i * 3 + 2] = this.glitterPos[i * 3 + 2];
    }
    this.star(color, kind, pos, twinkle);
  }

  private star(color: Float32Array, kind: Int32Array, pos: Float32Array, twinkle: Float32Array) {
    const { cell, ok } = this.cells(pos);
    const n = pos.length / 3;
    const { count } = this;
    const arms: [number, number, number][] = [[0, 0, 1]];
    for (const reach of [1, 2]) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as [number, number][]) {
        arms.push([dx * reach, dy * reach, SPARK_ARM ** reach]);
      }
    }
    for (let i = 0; i < n; i++) {
      if (!ok[i] || twinkle[i] <= 0.05) continue;
      const c = cell[i];
      const col = c % this.cols;
      const row = Math.floor(c / this.cols);
      for (const [dx, dy, weight] of arms) {
        const nc = col + dx;
        const nr = row + dy;
        if (nc < 0 || nc >= this.cols || nr < 0 || nr >= this.rows) continue;
        const target = nr * this.cols + nc;
        const spark: V3 = [SPARK_COLOR[0] * weight * twinkle[i], SPARK_COLOR[1] * weight * twinkle[i], SPARK_COLOR[2] * weight * twinkle[i]];
        const sparkLuma = spark[0] * LUMA[0] + spark[1] * LUMA[1] + spark[2] * LUMA[2];
        const curLuma = color[target] * LUMA[0] + color[count + target] * LUMA[1] + color[2 * count + target] * LUMA[2];
        if (sparkLuma > curLuma) {
          color[target] = Math.max(color[target], spark[0]);
          color[count + target] = Math.max(color[count + target], spark[1]);
          color[2 * count + target] = Math.max(color[2 * count + target], spark[2]);
          kind[target] = SPARK_M;
        }
      }
    }
  }
}

/* ============================ blur helpers ============================ */

function boxBlur(data: Float32Array, rows: number, cols: number, radius: number, axis: number): Float32Array {
  const out = new Float32Array(data.length);
  const w = 2 * radius + 1;
  if (axis === 0) {
    // blur along rows (vertical)
    for (let c = 0; c < cols; c++) {
      const col = new Float32Array(rows);
      for (let r = 0; r < rows; r++) col[r] = data[r * cols + c];
      const prefix = new Float32Array(rows + 1);
      for (let r = 0; r < rows; r++) prefix[r + 1] = prefix[r] + col[r];
      for (let r = 0; r < rows; r++) {
        const lo = Math.max(0, r - radius);
        const hi = Math.min(rows, r + radius + 1);
        out[r * cols + c] = (prefix[hi] - prefix[lo]) / w;
      }
    }
  } else {
    for (let r = 0; r < rows; r++) {
      const prefix = new Float32Array(cols + 1);
      for (let c = 0; c < cols; c++) prefix[c + 1] = prefix[c] + data[r * cols + c];
      for (let c = 0; c < cols; c++) {
        const lo = Math.max(0, c - radius);
        const hi = Math.min(cols, c + radius + 1);
        out[r * cols + c] = (prefix[hi] - prefix[lo]) / w;
      }
    }
  }
  return out;
}

function softGlow(data: Float32Array, rows: number, cols: number, radius: number): Float32Array {
  let cur = data;
  cur = boxBlur(cur, rows, cols, radius, 0);
  cur = boxBlur(cur, rows, cols, radius, 1);
  cur = boxBlur(cur, rows, cols, radius, 0);
  cur = boxBlur(cur, rows, cols, radius, 1);
  return cur;
}

function transformPoints(pos: Float32Array, matrix: M3, origin: V3): Float32Array {
  const out = new Float32Array(pos.length);
  for (let i = 0; i < pos.length / 3; i++) {
    const x = pos[i * 3];
    const y = pos[i * 3 + 1];
    const z = pos[i * 3 + 2];
    out[i * 3] = x * matrix[0][0] + y * matrix[1][0] + z * matrix[2][0] + origin[0];
    out[i * 3 + 1] = x * matrix[0][1] + y * matrix[1][1] + z * matrix[2][1] + origin[1];
    out[i * 3 + 2] = x * matrix[0][2] + y * matrix[1][2] + z * matrix[2][2] + origin[2];
  }
  return out;
}

/* ============================ ASCII output ============================ */

export interface AsciiFrame {
  /** number of coloured segments per row (stable for a given grid) */
  segsPerRow: number;
  /** row-major segment strings, exactly cols characters per row in total */
  texts: string[];
  /** row-major css colours, one per segment */
  colors: string[];
  letters: number;
  bloom: number;
}

const RAMP_CHARS = RAMPS.map((r) => Array.from(r));

/** below this brightness a cell stays empty — keeps the background clean */
export const CHAR_THRESHOLD = 16;
/** >1 spreads the highlights across the ramp so the petals keep their shading */
export const CHAR_GAMMA = 1.25;

/**
 * Render one frame as real ASCII text — the same character ramps the
 * Python renderer uses, in the same monospace grid, so it can be shown
 * in a <pre> instead of painted into a canvas.
 */
export function asciiFrame(scene: Scene, seconds: number, segsPerRow = 8): AsciiFrame {
  const { color, kind, bloom, letters } = scene.render(seconds);
  const { cols, rows, count } = scene;
  const segLen = Math.max(1, Math.ceil(cols / segsPerRow));
  const segs = Math.max(1, Math.ceil(cols / segLen));
  const texts: string[] = new Array(rows * segs);
  const colors: string[] = new Array(rows * segs);

  // per-cell brightness, then adaptive contrast against this frame's
  // brightest values so petals keep their shading instead of saturating
  const lights = new Float32Array(count);
  const hist = new Uint32Array(64);
  let lit = 0;
  for (let i = 0; i < count; i++) {
    const r = color[i] * BRIGHTNESS;
    const g = color[count + i] * BRIGHTNESS;
    const b = color[2 * count + i] * BRIGHTNESS;
    const light = r * LUMA[0] + g * LUMA[1] + b * LUMA[2];
    lights[i] = light;
    if (light >= CHAR_THRESHOLD) {
      lit++;
      hist[Math.min(63, Math.floor((light / 255) * 63))]++;
    }
  }
  let acc = 0;
  let p99bin = 63;
  for (let b = 0; b < 64; b++) {
    acc += hist[b];
    if (acc >= lit * 0.985) {
      p99bin = b;
      break;
    }
  }
  const p99 = Math.max(60, ((p99bin + 1) / 64) * 255);

  const chars = new Array<string>(count);
  for (let i = 0; i < count; i++) {
    const light = lights[i];
    if (light < CHAR_THRESHOLD) {
      chars[i] = " ";
      continue;
    }
    const level = Math.min(
      0.999,
      Math.max(0, Math.pow(Math.min(1, (light / p99) * CHAR_GAIN), CHAR_GAMMA))
    );
    const ramp = RAMP_CHARS[kind[i]] ?? RAMP_CHARS[0];
    chars[i] = ramp[Math.floor(level * ramp.length)] ?? " ";
  }

  for (let r = 0; r < rows; r++) {
    for (let s = 0; s < segs; s++) {
      const start = s * segLen;
      const end = Math.min(cols, start + segLen);
      let text = "";
      let sr = 0;
      let sg = 0;
      let sb = 0;
      let n = 0;
      for (let c = start; c < end; c++) {
        const i = r * cols + c;
        const ch = chars[i];
        text += ch;
        if (ch !== " ") {
          sr += color[i];
          sg += color[count + i];
          sb += color[2 * count + i];
          n++;
        }
      }
      const idx = r * segs + s;
      texts[idx] = text;
      if (n === 0) {
        colors[idx] = "#000000";
        continue;
      }
      let rr = sr / n;
      let gg = sg / n;
      let bb = sb / n;
      // lift very dark averages so glyphs stay readable on near-black
      const m = Math.max(rr, gg, bb);
      const boost = m < 96 ? Math.min(2.4, 96 / Math.max(m, 1)) : 1;
      rr = Math.min(255, rr * boost);
      gg = Math.min(255, gg * boost);
      bb = Math.min(255, bb * boost);
      colors[idx] = `rgb(${rr | 0},${gg | 0},${bb | 0})`;
    }
  }
  return { segsPerRow: segs, texts, colors, letters, bloom };
}

/* ============================ Painter ============================ */

export const CELL_FILL = 0.45;

export class Painter {
  scene: Scene;
  cols: number;
  rows: number;
  cellW: number;
  cellH: number;
  fontSize: number;
  atlas: HTMLCanvasElement[];
  charIndex: Map<string, number>;
  ramps: number[][];
  blank: number;
  mask: HTMLCanvasElement;
  colorCanvas: HTMLCanvasElement;
  emitCanvas: HTMLCanvasElement;

  constructor(width: number, height: number, fontSize: number) {
    this.fontSize = fontSize;
    const measure = document.createElement("canvas").getContext("2d")!;
    measure.font = `700 ${fontSize}px "JetBrains Mono", monospace`;
    this.cellW = Math.max(3, Math.ceil(measure.measureText("0").width));
    this.cellH = Math.max(4, Math.round(fontSize * 0.95));
    this.scene = new Scene(width, height, this.cellW, this.cellH);
    this.cols = this.scene.cols;
    this.rows = this.scene.rows;

    const chars = Array.from(new Set((" " + RAMPS.join("")).split("")));
    this.charIndex = new Map(chars.map((c, i) => [c, i]));
    this.blank = this.charIndex.get(" ")!;
    this.ramps = RAMPS.map((r) => Array.from(r).map((c) => this.charIndex.get(c)!));
    this.atlas = chars.map((ch) => this.buildGlyph(ch));

    this.mask = document.createElement("canvas");
    this.mask.width = this.cols * this.cellW;
    this.mask.height = this.rows * this.cellH;
    this.colorCanvas = document.createElement("canvas");
    this.colorCanvas.width = this.cols;
    this.colorCanvas.height = this.rows;
    this.emitCanvas = document.createElement("canvas");
    this.emitCanvas.width = this.cols;
    this.emitCanvas.height = this.rows;
  }

  private buildGlyph(ch: string): HTMLCanvasElement {
    const c = document.createElement("canvas");
    c.width = this.cellW;
    c.height = this.cellH;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = `rgba(255,255,255,${CELL_FILL})`;
    ctx.fillRect(0, 0, this.cellW, this.cellH);
    ctx.fillStyle = "#ffffff";
    ctx.font = `700 ${this.fontSize}px "JetBrains Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(ch, this.cellW / 2, this.cellH / 2 + 0.5);
    return c;
  }

  draw(ctx: CanvasRenderingContext2D, seconds: number): { bloom: number; glow: number; letters: number } {
    const { color, kind, emit, bloom, glow, letters } = this.scene.render(seconds);
    const { cols, rows, count } = this.scene;
    const maskCtx = this.mask.getContext("2d")!;
    maskCtx.clearRect(0, 0, this.mask.width, this.mask.height);

    // char selection (mirrors Painter.draw)
    const charGrid = new Int32Array(count);
    for (let i = 0; i < count; i++) {
      const r = color[i] * BRIGHTNESS;
      const g = color[count + i] * BRIGHTNESS;
      const b = color[2 * count + i] * BRIGHTNESS;
      const light = r * LUMA[0] + g * LUMA[1] + b * LUMA[2];
      const level = Math.min(0.999, Math.max(0, (light / 255) * CHAR_GAIN));
      const ramp = this.ramps[kind[i]];
      let idx = ramp[Math.floor(level * ramp.length)];
      if (light < 7) idx = this.blank;
      charGrid[i] = idx;
    }
    for (let i = 0; i < count; i++) {
      const idx = charGrid[i];
      if (idx === this.blank) continue;
      const col = i % cols;
      const row = Math.floor(i / cols);
      maskCtx.drawImage(this.atlas[idx], col * this.cellW, row * this.cellH);
    }

    // tint the glyph mask with the scene color (multiply)
    const colorCtx = this.colorCanvas.getContext("2d")!;
    const img = colorCtx.createImageData(cols, rows);
    for (let i = 0; i < count; i++) {
      img.data[i * 4] = Math.min(255, color[i] * BRIGHTNESS);
      img.data[i * 4 + 1] = Math.min(255, color[count + i] * BRIGHTNESS);
      img.data[i * 4 + 2] = Math.min(255, color[2 * count + i] * BRIGHTNESS);
      img.data[i * 4 + 3] = 255;
    }
    colorCtx.putImageData(img, 0, 0);
    maskCtx.globalCompositeOperation = "multiply";
    maskCtx.imageSmoothingEnabled = true;
    maskCtx.drawImage(this.colorCanvas, 0, 0, this.mask.width, this.mask.height);
    maskCtx.globalCompositeOperation = "source-over";

    // glow pass (emit, blurred, additive)
    const emitCtx = this.emitCanvas.getContext("2d")!;
    const eimg = emitCtx.createImageData(cols, rows);
    for (let i = 0; i < count; i++) {
      eimg.data[i * 4] = Math.min(255, emit[i]);
      eimg.data[i * 4 + 1] = Math.min(255, emit[count + i]);
      eimg.data[i * 4 + 2] = Math.min(255, emit[2 * count + i]);
      eimg.data[i * 4 + 3] = 255;
    }
    emitCtx.putImageData(eimg, 0, 0);

    const w = this.mask.width;
    const h = this.mask.height;
    ctx.fillStyle = `rgb(${BACKGROUND[0]},${BACKGROUND[1]},${BACKGROUND[2]})`;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    ctx.imageSmoothingEnabled = true;
    try {
      ctx.filter = "blur(10px)";
    } catch {
      /* filter unsupported — smoothing still softens */
    }
    ctx.drawImage(this.emitCanvas, 0, 0, w, h);
    try {
      ctx.filter = "blur(3px)";
    } catch {
      /* noop */
    }
    ctx.drawImage(this.emitCanvas, 0, 0, w, h);
    ctx.filter = "none";
    ctx.drawImage(this.mask, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    return { bloom, glow, letters };
  }
}
