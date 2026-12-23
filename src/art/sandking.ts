// THE BOSS OF THE OPEN DUNES (the desert's first floor), a giant king of scorpions: his LOOK. `sandking` in files; he has no
// name for players yet. Nothing of the game imports this file (`SANDKING_ON` is off).
//
// Agreed: he is huge; he burrows under the sand and comes up with a tail strike, so the player watches the ground ripple.
// Not the canyon's knee-high scorpion made bigger (art/canyon_scorpions.ts): old, armoured in lames like a knight's harness,
// two claws that are not alike, a hook of a tail over his own back, and on his back what he took from those who crossed him.
//
// HOW HE IS BUILT: not of balls and rods, but of SHEETS OF SHELL: patches (`patch`: a grid of points in space, painted triangle
// by triangle with the light on each) and tubes with a shape of their own along them and round them (`tube`). Each piece is a
// part of the game's own stage (art/skin.ts), so the nearer skin wins, the indigo seams fall between his plates, and the enemy's
// pink edge goes round him as round every monster. Any pose (`SkPose`) is painted from any of the eight sides (`skStage`).

import { Px } from '../engine/px';
import { INK, edge, hash } from './kit';
import type { Painted, Ramp } from './kit';
import type { Light } from '../engine/px';
import { ENEMY_RIM, FLAME } from './mkit';
import { MORE_TURN } from './sides_more';
import type { MoreSide } from './sides_more';
import { stage } from './skin';
import type { Stage } from './skin';
import type { V3 } from './skeleton';
import { turnedStage } from './warrior_up';

/** THE SWITCH, OFF: nothing of the game reads this file. */
export const SANDKING_ON = { on: false };

const D = Math.PI / 180;
const TAU = Math.PI * 2;
const cl01 = (v: number): number => Math.max(0, Math.min(1, v));
const sm = (v: number): number => cl01(v) ** 2 * (3 - 2 * cl01(v));
const fr = (v: number): number => v - Math.floor(v);
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V3, or: V3 = [0, 0, 1]): V3 => (len(a) > 1e-9 ? mul(a, 1 / len(a)) : or);
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lerp = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

// ---------------------------------------------------------------------------------------------
// HIS COLOURS

/** Black bronze, where the light lies along his plates; and the violet it goes to down his flanks. */
export const BRONZE: Ramp = ['#0b0714', '#191024', '#301d34', '#50313a', '#8c5636'];
export const VIOLET: Ramp = ['#0a0716', '#160e2a', '#271a42', '#3b2a5c', '#5e4884'];
/** The worn lip of a plate; the crust on him; his horn (claw tips, teeth, the barb). */
const LIP: Ramp = ['#2a1828', '#5a3634', '#96603c', '#d09450', '#f4cc84'];
const CRUST: Ramp = ['#2c2030', '#4a3844', '#6f5650', '#957660', '#b8987a'];
const HORN: Ramp = ['#08060e', '#130d1c', '#2a1e34', '#56425c', '#b49a9c'];
const BONE_TOOTH: Ramp = ['#4a3a4e', '#8a7480', '#c4aea0', '#e6d6bc', '#fbf2da'];
/** What he took: grey wood, rusted iron, the banner's red, old stone. */
const WOOD: Ramp = ['#2a1c22', '#4a3230', '#7a5644', '#a87e5c', '#d0a878'];
const IRON: Ramp = ['#17141e', '#2e2a38', '#565264', '#8a8694', '#c8c4cc'];
const RAG: Ramp = ['#3c0a18', '#6a1020', '#a01c28', '#cc3830', '#ea6a48'];
const STONE: Ramp = ['#3a3444', '#5a5260', '#857c84', '#b0a69e', '#d8cebc'];
/** The dunes' sand: deep shade, shade, middle, lit, and the crest in the sun. */
export const SAND: Ramp = ['#5A4460', '#8C5F68', '#C48F5A', '#E0B26C', '#f0cc8c'];
const PINK = FLAME;

// ---------------------------------------------------------------------------------------------
// THE PAINTER: sheets of shell

const LX = -0.52, LY = -0.62, LZ = 0.59;
/**
 * WHAT HE IS PAINTED ON: one canvas for all his parts, each pixel keeping its nearest skin and which part that was (the stage's own
 * painter, art/skin.ts `whole`, holds a sheet for every part: at his size, with some seventy parts, that is slow and heavy).
 */
export class Ink {
  readonly rgb: Uint32Array;
  readonly z: Float32Array;
  readonly id: Int16Array;
  part = 0;
  constructor(readonly w: number, readonly h: number) {
    this.rgb = new Uint32Array(w * h);
    this.z = new Float32Array(w * h).fill(-Infinity);
    this.id = new Int16Array(w * h).fill(-1);
  }
  put(x: number, y: number, c: string, z: number): void {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const k = y * this.w + x;
    if (z < this.z[k]) return;
    this.z[k] = z;
    this.rgb[k] = packed(c);
    this.id[k] = this.part;
  }
  wipe(): void { this.z.fill(-Infinity); this.id.fill(-1); }
}
const PACKED = new Map<string, number>();
function packed(c: string): number {
  let v = PACKED.get(c);
  if (v === undefined) PACKED.set(c, (v = parseInt(c.slice(1), 16)));
  return v;
}

/** A skin: where on the patch (`s` round or across, `t` along, both 0 to 1), the light it takes, and the pixel. */
export type Hide = (s: number, t: number, nl: number) => string | null;
const toneAt = (nl: number, by = 0): number => {
  const v = nl + by;
  return v > 0.92 ? 4 : v > 0.56 ? 3 : v > 0.2 ? 2 : v > -0.22 ? 1 : 0;
};

/** How strongly he is lit from below as he is painted now (SkPose.under), and what his dark shell goes to in that light. */
let UNDER = 0, BACK = 0;
const WARMED: Record<string, string> = {
  '#0b0714': '#3a1230', '#191024': '#5a1e3c', '#301d34': '#8c3a40', '#50313a': '#b8643e',
  '#0a0716': '#3a1230', '#160e2a': '#561c40', '#271a42': '#823450', '#3b2a5c': '#a85448',
  '#08060e': '#321028', '#130d1c': '#54203a', '#2a1e34': '#8a4a48', '#2c2030': '#54203a', '#4a3844': '#8a4a48',
};
/** A PATCH: `g[i][j]` its points, i along (t), j across (s). Painted from both faces, lit by the face toward the eye. */
export function patch(p: Ink, st: Stage, g: V3[][], hide: Hide, wrap = false): void {
  const I = g.length, J = g[0].length;
  const N: V3[][] = [], S: (readonly [number, number])[][] = [], Z: number[][] = [];
  for (let i = 0; i < I; i++) {
    N.push([]); S.push([]); Z.push([]);
    for (let j = 0; j < J; j++) {
      const ja = wrap ? (j === 0 ? J - 2 : j - 1) : Math.max(0, j - 1);
      const jb = wrap ? (j === J - 1 ? 1 : j + 1) : Math.min(J - 1, j + 1);
      let di = sub(g[Math.min(I - 1, i + 1)][j], g[Math.max(0, i - 1)][j]);
      if (len(di) < 1e-6) di = [0, 0, 1];
      let dj = sub(g[i][jb], g[i][ja]);
      if (len(dj) < 1e-3) {
        const k = i === 0 ? 1 : i - 1;
        dj = sub(g[k][jb], g[k][ja]);
      }
      const n = st.seen(norm(cross(di, dj)));
      const l = len(n) || 1;
      N[i].push([n[0] / l, n[1] / l, n[2] / l]);
      const q = st.at(g[i][j]);
      S[i].push([q[0], q[1]]);
      Z[i].push(st.near(g[i][j]));
    }
  }
  const tri = (a: [number, number], b: [number, number], c: [number, number]): void => {
    const A = S[a[0]][a[1]], B = S[b[0]][b[1]], C = S[c[0]][c[1]];
    const det = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]);
    if (Math.abs(det) < 1e-6) return;
    const x0 = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]) - 0.5)), x1 = Math.min(p.w - 1, Math.ceil(Math.max(A[0], B[0], C[0])));
    const y0 = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]) - 0.5)), y1 = Math.min(p.h - 1, Math.ceil(Math.max(A[1], B[1], C[1])));
    const na = N[a[0]][a[1]], nb = N[b[0]][b[1]], nc = N[c[0]][c[1]];
    const e = -1e-4;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5 - A[0], py = y + 0.5 - A[1];
        const kb = (px * (C[1] - A[1]) - (C[0] - A[0]) * py) / det;
        const kc = ((B[0] - A[0]) * py - px * (B[1] - A[1])) / det;
        const ka = 1 - kb - kc;
        if (ka < e || kb < e || kc < e) continue;
        const nx = na[0] * ka + nb[0] * kb + nc[0] * kc, ny = na[1] * ka + nb[1] * kb + nc[1] * kc, nz = na[2] * ka + nb[2] * kb + nc[2] * kc;
        const nn = (Math.hypot(nx, ny, nz) || 1) * (nz < 0 ? -1 : 1);
        const t = (a[0] * ka + b[0] * kb + c[0] * kc) / (I - 1), s = (a[1] * ka + b[1] * kb + c[1] * kc) / (J - 1);
        const nl = (nx * LX + ny * LY + nz * LZ) / nn;
        let col: string | null;
        if (UNDER > 0) {
          // (what faces down the screen, and a little what faces the eye, takes the light off the pit)
          const low = (ny * 0.86 + nz * 0.2 + nx * 0.16) / nn;
          col = hide(s, t, nl - BACK * 0.62 + UNDER * 0.5 * Math.max(0, low));
          if (col && low > 0.34 - 0.2 * (UNDER - 1) && nl < 0.4) col = WARMED[col] ?? col;
        } else col = hide(s, t, nl - BACK * 0.62);
        // (the light behind him: what turns away from the eye, upward or to the light's side, burns)
        if (BACK > 0 && col) {
          const e = (1 - nz / nn) * 0.9 + Math.max(0, -ny / nn) * 0.28 + Math.max(0, nx / nn) * 0.16;
          if (e > 1.02 - 0.12 * BACK && ny / nn < 0.45) col = e > 1.16 ? '#ffd27a' : e > 1.04 ? '#f0a04c' : '#b85a3c';
        }
        if (col) p.put(x, y, col, Z[a[0]][a[1]] * ka + Z[b[0]][b[1]] * kb + Z[c[0]][c[1]] * kc);
      }
    }
  };
  for (let i = 0; i < I - 1; i++) for (let j = 0; j < J - 1; j++) {
    tri([i, j], [i + 1, j], [i + 1, j + 1]);
    tri([i, j], [i + 1, j + 1], [i, j + 1]);
  }
}

/** A line of points made smooth (`n` to each step). */
export function curve(pts: V3[], n = 5): V3[] {
  const out: V3[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n, u = t * t, w = u * t;
      out.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * w)) as unknown as V3);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
/** A TUBE along `path`: `size(t)` its half-width (along `side`) and half-thickness there; `form(a, t)` its shape round (1 a plain oval). */
export function tubeGrid(path: V3[], side0: V3, size: (t: number) => readonly [number, number], form: (a: number, t: number) => number = () => 1, n = 20): V3[][] {
  const g: V3[][] = [];
  let side = side0;
  for (let i = 0; i < path.length; i++) {
    const dir = norm(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
    side = norm(sub(side, mul(dir, side[0] * dir[0] + side[1] * dir[1] + side[2] * dir[2])), [0, 1, 0]);
    const up = cross(dir, side);
    const t = i / (path.length - 1);
    const [w, h] = size(t);
    const row: V3[] = [];
    for (let j = 0; j <= n; j++) {
      const a = (j / n) * TAU;
      const k = form(a, t);
      row.push(add(path[i], add(mul(side, Math.cos(a) * w * k), mul(up, Math.sin(a) * h * k))));
    }
    g.push(row);
  }
  // (its ends closed)
  const shut = (i: number): V3[] => g[i].map((q) => lerp(path[i], q, 0.02));
  return [shut(0), ...g, shut(g.length - 1)];
}
/** Read a shape from points [t, value], straight between them. */
const along = (pts: ReadonlyArray<readonly [number, number]>) => (t: number): number => {
  for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return mix(pts[i - 1][1], pts[i][1], sm((t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0] || 1)));
  return pts[pts.length - 1][1];
};
/** Lumps, `f` to the length, smooth. */
function lumps(x: number, y: number, seed: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), a = sm(x - xi), b = sm(y - yi);
  return mix(mix(hash(xi, yi, seed), hash(xi + 1, yi, seed), a), mix(hash(xi, yi + 1, seed), hash(xi + 1, yi + 1, seed), a), b);
}

/**
 * HIS SHELL: bronze where the light lies, violet at the edges; a worn bright lip where a plate ends, a dark groove before it; pits
 * and scratches; crust in lumps. `W`, `L`: how many grains it is round and along. `crust` 0 to 1.
 */
function shell(seed: number, W: number, L: number, o: { crust?: number; lip?: number; violet?: (s: number, t: number) => number; sand?: number } = {}): Hide {
  const lip = o.lip ?? 0.12;
  return (s, t, nl) => {
    const x = Math.floor(s * W), y = Math.floor(t * L);
    const big = lumps((s * W) / 9, (t * L) / 9, seed);
    const chip = lip * (0.75 + 0.6 * lumps((s * W) / 5, 3, seed + 9));
    if (lip > 0 && t > 1 - chip * 0.55) return LIP[toneAt(nl, hash(x >> 1, y, seed) < 0.2 ? -0.4 : 0)];
    if (o.sand && t < 0.42 && nl > 0.5 && lumps((s * W) / 6, (t * L) / 5, seed + 4) > 1 - o.sand + t * 0.9) return SAND[Math.max(1, Math.min(3, toneAt(nl, -0.3)))];
    let by = 0;
    if (lip > 0 && t > 1 - chip * 1.25) by -= 0.45;
    const h = hash(x, y, seed);
    if (h < 0.05) by -= 0.4;
    else if (h > 0.965) by += 0.32;
    if (hash(x >> 2, Math.floor((t * L + s * W * 0.6) / 1.5), seed + 3) > 0.985) by += 0.35;
    if ((o.crust ?? 0) > 0 && big > 1 - (o.crust ?? 0) * 0.55) return CRUST[toneAt(nl, by - 0.18 + (h < 0.25 ? -0.35 : 0))];
    const v = o.violet ? o.violet(s, t) : 0.4;
    const ramp = v + (big - 0.5) * 0.5 > 0.5 ? VIOLET : BRONZE;
    return ramp[toneAt(nl, by)];
  };
}
const plain = (ramp: Ramp, seed = 1, W = 12, L = 40, rough = 0.12): Hide => (s, t, nl) => {
  const h = hash(Math.floor(s * W), Math.floor(t * L), seed);
  return ramp[toneAt(nl, h < rough ? -0.4 : h > 1 - rough / 2 ? 0.3 : 0)];
};
/** The light deep in his joints: hot in the middle, dying to violet at its edges. */
const DARK = ['#3a0c38', '#180a22'];
const hotTone = (v: number): string => (v > 0.98 ? PINK[2] : v > 0.5 ? PINK[1] : v > 0.26 ? PINK[0] : v > 0.08 ? DARK[0] : DARK[1]);
const ember = (hot = 1): Hide => (s, t, nl) => hotTone(lumps(s * 9, t * 5, 12) * 0.7 + nl * 0.55 - Math.abs(t - 0.5) * 0.7 + 0.12 * Math.min(1.6, hot) - (hot < 1 ? 1.1 * (1 - hot) : 0));

// ---------------------------------------------------------------------------------------------
// HIS MEASURES (the knight is 58 tall; a tile 39 long). x forward, y to his left, z up; his own frame's origin is his body's middle.

/** His body's middle over the sand as he stands: his back is at about 74, over the hero's head. */
export const SK_Z = 45;
export const SK_CANVAS = { w: 960, h: 760, ax: 480, ay: 470 } as const;
/** Half his body's width, and how high his back stands over its middle, from his tail's root (0) to his brow (1). */
const X0 = -88, X1 = 84;
const wide = along([[0, 25], [0.2, 47], [0.45, 65], [0.68, 61], [0.86, 53], [1, 38]]);
const high = along([[0, 17], [0.2, 28], [0.45, 36], [0.68, 36], [0.86, 31], [1, 19]]);
const at01 = (x: number): number => cl01((x - X0) / (X1 - X0));
/** His tail: six lengths and the sting; how thick each is. */
export const SK_SEG = [50, 53, 55, 55, 53, 50];
const SEG_R = [23, 22, 21, 20, 18.5, 17];
const TAIL_ROOT: V3 = [-80, 0, 5];
/** Where his legs come out of him, front pair first, left then right. */
const HIP: V3[] = [[36, 47, -7], [36, -47, -7], [10, 51, -8], [10, -51, -8], [-17, 51, -8], [-17, -51, -8], [-45, 43, -7], [-45, -43, -7]];
export const SK_FEET: V3[] = [[56, 132, 0], [56, -132, 0], [10, 150, 0], [10, -150, 0], [-44, 148, 0], [-44, -148, 0], [-102, 122, 0], [-102, -122, 0]];

export interface Claw {
  /** Its elbow and its wrist (his own frame), the way it points, the way its fingers part (its moving finger's side), how far open (0 to 1). */
  elbow: V3; wrist: V3; way: V3; part: V3; open: number;
}
export interface SkPose {
  x: number; y: number; z: number; yaw: number; pitch: number; roll: number;
  /** Each foot on the floor's grid (his legs' lengths never change: his knees are found from them). */
  feet: V3[];
  /** Each length of his tail's way, degrees up from forward in the tail's plane; the last is the sting's. And that plane turned to his left. */
  tail: number[]; tailYaw: number;
  /** Each length turned to his left of the tail's plane besides (degrees): the lash of it when it is swung round. */
  bend?: number[];
  /** Still living: the enemy's pink edge is round him. */
  alive?: boolean;
  /** The clock his running sand and his rag go by. */
  t?: number;
  /** His crusher (his left) and his spear (his right). */
  crusher: Claw; spear: Claw;
  /** The pink in him (1 as he stands). */
  hot: number;
  /** Light thrown up at him from below, off the sand and out of his own joints (0 none; 1 as he bursts out of the pit). */
  under?: number;
  /** How hard the sand runs off him (0 to 1). */
  pour: number;
  /** The sand about him: over what height it stands at a place (what of him is under it is not seen); none, the flat floor. */
  ground?: (x: number, y: number) => number;
  /** Where the ground is to be drawn heaped (the reach of it), and what is thrown up. */
  heap?: { c: V3; r: number }[];
  spray?: Spray[];
  /** Curtains of sand torn up along a way (his tail swept round): each place of it, how high it was thrown there, how long ago (seconds). */
  curtain?: { p: V3; up: number; t: number }[][];
  /** (his entrance, sandking_scene.ts) The light behind him: dark toward the eye, his edges burning in it (0 none, 1 full). */
  back?: number;
  /** How thick the crusher's arm is, and plated from 1.3 on (1 as ever). */
  arm?: number;
  /** No wind: his rag hangs from its pole (0 blown out as ever, 1 straight down). */
  limp?: number;
  /** Things painted among him as he is, and sand among his sand. */
  extra?: (put: Paint, st: Stage) => void;
  sand?: (p: Ink, st: Stage, ground: (x: number, y: number) => number) => void;
}
/** A ring of thrown sand: its middle, its reach, how high it goes behind and in front, how far it leans out, its grains. */
export interface Spray { c: V3; r: number; up: number; front: number; lean: number; grains: number; seed: number;
  /** Seconds since it was thrown, how long it stands; a wall of it (whole, not tongues); slabs of crust thrown with it. */
  t: number; life: number; wall?: number; slabs?: number }

export const SK_STAND: SkPose = {
  x: 0, y: 0, z: SK_Z, yaw: 0, pitch: -3, roll: 0,
  feet: SK_FEET, 
  tail: [128, 104, 76, 44, 8, -34, -72], tailYaw: 0,
  crusher: { elbow: [112, 104, 8], wrist: [146, 138, -8], way: [1, -0.2, 0.02], part: [0.2, 0.94, 0.16], open: 0.85 },
  spear: { elbow: [108, -108, 14], wrist: [146, -142, -4], way: [1, 0.1, -0.05], part: [0.1, -0.86, 0.5], open: 0.3 },
  hot: 1, pour: 0.22,
};

/** A place of his own frame, on the floor's. */
export function skWorld(P: SkPose, p: V3): V3 {
  const cy = Math.cos(P.yaw * D), sy = Math.sin(P.yaw * D), cp = Math.cos(P.pitch * D), sp = Math.sin(P.pitch * D), cr = Math.cos(P.roll * D), sr = Math.sin(P.roll * D);
  const a: V3 = [p[0], p[1] * cr - p[2] * sr, p[1] * sr + p[2] * cr];
  const b: V3 = [a[0] * cp + a[2] * sp, a[1], -a[0] * sp + a[2] * cp];
  return [P.x + b[0] * cy - b[1] * sy, P.y + b[0] * sy + b[1] * cy, P.z + b[2]];
}
/** His tail's joints on the floor's grid, his sting's root last, and each length's way. */
export function skTail(P: SkPose): { pts: V3[]; ways: V3[]; sides: V3[] } {
  const yaws = P.tail.map((_, i) => (P.yaw + P.tailYaw + (P.bend?.[i] ?? 0)) * D);
  const pts = [skWorld(P, TAIL_ROOT)];
  const ways: V3[] = P.tail.map((d, i) => [Math.cos(d * D) * Math.cos(yaws[i]), Math.cos(d * D) * Math.sin(yaws[i]), Math.sin(d * D)]);
  SK_SEG.forEach((l, i) => pts.push(add(pts[i], mul(ways[i], l))));
  return { pts, ways, sides: yaws.map((y): V3 => [-Math.sin(y), Math.cos(y), 0]) };
}
/** His sting: the sac's middle, the crown where its arms leave it, and its point. */
export function skSting(P: SkPose): { sac: V3; crown: V3; tip: V3; way: V3; fore: V3 } {
  const { pts, ways, sides } = skTail(P);
  const way = ways[6];
  const side = sides[6];
  const fore = cross(way, side);
  const root = pts[6];
  const sac = add(root, mul(way, 20));
  const crown = add(root, add(mul(way, 62), mul(fore, 8)));
  return { sac, crown, tip: add(root, add(mul(way, 104), mul(fore, -9))), way, fore };
}

// HIS LIMBS: two bones each, of one length always
const ankleOf = (hip: V3, foot: V3): V3 => { const o = norm([foot[0] - hip[0], foot[1] - hip[1], 0], [0, 1, 0]); return [foot[0] - o[0] * 5, foot[1] - o[1] * 5, foot[2] + 27]; };
const inStand = (p: V3): V3 => [p[0], p[1], p[2] + SK_Z];
const KNEE_UP = [36, 36, 40, 40, 40, 40, 38, 38];
const LEG = HIP.map((h, i) => {
  const hip = inStand(h), foot = SK_FEET[i], a = ankleOf(hip, foot);
  const knee: V3 = [mix(hip[0], foot[0], 0.52), mix(hip[1], foot[1], 0.52), hip[2] + KNEE_UP[i]];
  return [len(sub(knee, hip)), len(sub(a, knee))] as const;
});
/** The joint between two bones `la` and `lb` from `a` to `b`, bent toward `hint`; and by how much the bones fall short (1: they reach). */
function joint(a: V3, b: V3, la: number, lb: number, hint: V3): { j: V3; short: number } {
  const v = sub(b, a), d = Math.max(1e-6, len(v)), w = mul(v, 1 / d);
  const short = Math.max(1, d / (la + lb));
  const A = la * short, B = lb * short, dd = Math.max(d, Math.abs(A - B) + 0.1);
  const x = (A * A - B * B + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, A * A - x * x));
  const up = norm(sub(hint, mul(w, hint[0] * w[0] + hint[1] * w[1] + hint[2] * w[2])));
  return { j: add(a, add(mul(w, x), mul(up, h))), short };
}
const SHOULDER: V3 = [66, 36, -5];
export interface Limbs { hips: V3[]; knees: V3[]; ankles: V3[]; arms: { sh: V3; elbow: V3; wrist: V3 }[]; short: number }
/** His legs' and his arms' joints on the floor's grid; `short`: the most any leg would have to stretch (1: none). */
export function skLimbs(P: SkPose): Limbs {
  let short = 1;
  const hips = HIP.map((h) => skWorld(P, h));
  const ankles = P.feet.map((f, i) => ankleOf(hips[i], f));
  const knees = hips.map((h, i) => {
    const out = norm([P.feet[i][0] - h[0], P.feet[i][1] - h[1], 0], [0, 1, 0]);
    const k = joint(h, ankles[i], LEG[i][0], LEG[i][1], [out[0] * 0.25, out[1] * 0.25, 1]);
    short = Math.max(short, k.short);
    return k.j;
  });
  const arms = (['crusher', 'spear'] as const).map((w, i) => {
    const S = SK_STAND[w], s: V3 = [SHOULDER[0], i ? -SHOULDER[1] : SHOULDER[1], SHOULDER[2]];
    const la = len(sub(S.elbow, s)), lb = len(sub(S.wrist, S.elbow));
    let wr = P[w].wrist;
    const far = len(sub(wr, s)), most = (la + lb) * 0.985;
    if (far > most) wr = add(s, mul(sub(wr, s), most / far));
    const e = joint(s, wr, la, lb, sub(P[w].elbow, mul(add(s, wr), 0.5))).j;
    return { sh: skWorld(P, s), elbow: skWorld(P, e), wrist: skWorld(P, wr) };
  });
  return { hips, knees, ankles, arms, short };
}
/** How near two rods pass (their middles' lines), roughly. */
function gapOf(a: V3, b: V3, c: V3, d: V3): number {
  let m = 1e9;
  for (let u = 0; u <= 8; u++) for (let v = 0; v <= 8; v++) m = Math.min(m, len(sub(lerp(a, b, u / 8), lerp(c, d, v / 8))));
  return m;
}
/** A foot his body has left behind is dragged after it: his legs never stretch. */
export function skReach(P: SkPose): SkPose {
  const feet = P.feet.map((f, i): V3 => {
    const hip = skWorld(P, HIP[i]), most = (LEG[i][0] + LEG[i][1]) * 0.995;
    if (len(sub(ankleOf(hip, f), hip)) <= most) return f;
    let lo = 0, hi = 1;
    for (let n = 0; n < 9; n++) { const m = (lo + hi) / 2, q: V3 = [mix(f[0], hip[0], m), mix(f[1], hip[1], m), f[2]]; if (len(sub(ankleOf(hip, q), hip)) > most) lo = m; else hi = m; }
    return [mix(f[0], hip[0], hi), mix(f[1], hip[1], hi), f[2]];
  });
  return { ...P, feet };
}
/** Each arm lifted, as little as will do, until it clears his own fore legs. */
export function skClear(P: SkPose): SkPose {
  const need = (w: 'crusher' | 'spear', up: number): SkPose => ({ ...P, [w]: { ...P[w], elbow: add(P[w].elbow, [up * 0.7, 0, up]), wrist: add(P[w].wrist, [up * 0.75, 0, up * 0.7]) } });
  for (const [w, k] of [['crusher', 0], ['spear', 1]] as const) {
    const bad = (up: number): boolean => {
      const Q = need(w, up), L = skLimbs(Q), A = L.arms[k], big = k === 0, r = big ? 15 : 11;
      const f = norm(sub(skWorld(Q, Q[w].way), skWorld(Q, [0, 0, 0])));
      const rods: [V3, V3, number][] = [[lerp(A.sh, A.elbow, 0.3), A.elbow, r], [A.elbow, lerp(A.elbow, A.wrist, 0.8), r], [add(A.wrist, mul(f, big ? 22 : 9)), add(A.wrist, mul(f, big ? 58 : 56)), big ? 24 : 12]];
      // (and its fingers, as far as they stand open)
      const O = skWorld(Q, [0, 0, 0]), pp = sub(skWorld(Q, Q[w].part), O), m = norm(sub(pp, mul(f, pp[0] * f[0] + pp[1] * f[1] + pp[2] * f[2])));
      if (big) for (const s of [1, -1]) { const t = Q[w].open * 0.52, base = add(A.wrist, add(mul(f, 61), mul(m, s * 26))); rods.push([base, add(base, add(mul(f, 134 * Math.cos(t)), mul(m, s * 134 * Math.sin(t)))), 10]); }
      else rods.push([add(A.wrist, mul(f, 60)), add(A.wrist, mul(f, 185)), 7]);
      return rods.some(([a, b, q]) => [k, k + 2, k + 4].some((i) => gapOf(a, b, lerp(L.hips[i], L.knees[i], 0.35), L.knees[i]) < q + 12.5 || gapOf(a, b, L.knees[i], L.ankles[i]) < q + 9.5));
    };
    if (!bad(0)) continue;
    let hi = 10;
    while (hi < 130 && bad(hi)) hi += 10;
    let lo = hi - 10;
    for (let n = 0; n < 5; n++) { const m = (lo + hi) / 2; if (bad(m)) lo = m; else hi = m; }
    P = need(w, hi);
  }
  return P;
}
/** The middle of what a claw's jaws close on (the point his crusher's blow lands with), and a claw's furthest point (his spear's). */
export function skClaw(P: SkPose, which: 'crusher' | 'spear', reach: number): V3 {
  const O = skWorld(P, [0, 0, 0]);
  return add(skLimbs(P).arms[which === 'crusher' ? 0 : 1].wrist, mul(norm(sub(skWorld(P, P[which].way), O)), reach));
}
export const CRUSH_AT = 146;
export const SPEAR_AT = 190;

// ---------------------------------------------------------------------------------------------
// HIS PARTS. Each `put` is a part of its own (the seams fall between them).

export type Paint = (name: string, where: V3, draw: (p: Ink) => void) => void;
/** What the checks read of him: his limbs as rods with a thickness. */
export interface Bone { part: string; a: V3; b: V3; r: number }

export function sandkingParts(P: SkPose, st: Stage, put: Paint, bones: Bone[], lights: Light[]): void {
  const W = (p: V3): V3 => skWorld(P, p);
  const O = W([0, 0, 0]);
  const Wd = (v: V3): V3 => sub(W(v), O);
  const glow = (p: V3, r: number, a: number): void => {
    if (p[2] < (P.ground ? P.ground(p[0], p[1]) : 0)) return; // (under the sand it does not shine)
    const [x, y] = st.at(p);
    if (P.hot > 0.05) lights.push({ x, y, r: r * (0.75 + 0.25 * P.hot), color: PINK[2], a: a * Math.min(1.7, P.hot) });
  };
  /** A cone: a tooth, a spike, a claw's end. */
  const cone = (p: Ink, a: V3, b: V3, r: number, hide: Hide, bend: V3 = [0, 0, 0]): void => {
    const m = add(lerp(a, b, 0.55), bend);
    patch(p, st, tubeGrid(curve([a, m, b], 4), Math.abs(norm(sub(b, a))[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], (t) => [r * (1 - t) + 0.25, r * (1 - t) + 0.25], undefined, 8), hide, true);
  };

  const L = skLimbs(P);
  const T = P.t ?? 0;
  // HIS BODY: the dark of him under his plates, pink where they part
  put('core', O, (p) => {
    const path: V3[] = [];
    for (let i = 0; i <= 20; i++) path.push(W([mix(X0 - 6, X1 - 3, i / 20), 0, 0]));
    const g = path.map((_, i) => {
      const x = mix(X0 - 6, X1 - 3, i / 20), k = at01(x), e = i === 0 || i === 20 ? 0.02 : 1;
      const row: V3[] = [];
      for (let j = 0; j <= 24; j++) {
        const a = (j / 24) * TAU, c = Math.cos(a), s = Math.sin(a);
        row.push(W([x, wide(k) * 0.88 * c * e, (s > 0 ? high(k) * 0.86 : 19) * s * e - 2]));
      }
      return row;
    });
    const lames = 10;
    patch(p, st, g, (s, t, nl) => {
      const low = s > 0.5;
      const f = fr(t * lames);
      if (!low && f < 0.5) return PINK[nl > 0.5 ? 1 : 0];
      return VIOLET[Math.max(0, toneAt(nl, -0.35) - (f < 0.15 ? 1 : 0))];
    }, true);
  });
  // HIS LAMES: seven arched plates down his back, each lying over the next behind it, their lower corners drawn back to points
  const lame = (i: number, xa: number, xb: number, seed: number, more: { crust: number; brow?: boolean }): void => {
    put(`lame${i}`, W([(xa + xb) / 2, 0, 20]), (p) => {
      const g: V3[][] = [];
      const I = 8, J = 26;
      for (let a = 0; a <= I; a++) {
        const t = a / I;
        const row: V3[] = [];
        for (let j = 0; j <= J; j++) {
          const s = (j / J) * 2 - 1;
          const th = s * 104 * D;
          const x = mix(xa, xb, t) - 13 * Math.abs(s) ** 4 * t - (more.brow ? 0 : 5 * (1 - Math.abs(s)) * t) + (more.brow ? -9 * Math.abs(s) ** 3 * (1 - t) : 0);
          const k = at01(mix(xa, xb, t));
          // (five keels: the ridge of his back, one down each shoulder, one along each flank)
          const keel = Math.max(0, 1 - Math.abs(s) / 0.07) * 0.07 + Math.max(0, 1 - Math.abs(Math.abs(s) - 0.4) / 0.07) * 0.06 + Math.max(0, 1 - Math.abs(Math.abs(s) - 0.76) / 0.06) * 0.05;
          // (each lifts and flares toward its lip, over the next)
          const out = 0.98 + 0.075 * t * t + keel;
          row.push(W([x, wide(k) * Math.sin(th) * out, high(k) * Math.cos(th) * out + 3 * t * t]));
        }
        g.push(row);
      }
      patch(p, st, g, shell(seed, 110, 24, { crust: more.crust, lip: more.brow ? 0.13 : 0.2, sand: more.brow ? 0 : 0.36, violet: (s) => Math.abs(s - 0.5) * 1.5 }));
      // (knobs worn bright along his keels, at the lip)
      for (const s of [-0.76, -0.4, 0, 0.4, 0.76]) {
        const row = g[I - 1];
        const at = row[Math.round(((s + 1) / 2) * J)];
        const c = W([(xa + xb) / 2, 0, 0]);
        const out = norm(sub(at, c));
        cone(p, sub(at, mul(out, 1)), add(at, add(mul(out, s === 0 ? 7 : 5), Wd([-6, 0, 0]))), s === 0 ? 4.2 : 3.4, plain(LIP, seed, 6, 6));
      }
    });
  };
  const EDGE = [34, 13, -7, -26, -44, -60, -74, -87];
  for (let i = 6; i >= 0; i--) lame(i + 1, EDGE[i] + 9, EDGE[i + 1] - 1, 20 + i, { crust: [0.5, 0.3, 0.7, 0.45, 0.6, 0.3, 0.4][i] });
  // his head-plate, one great piece from his brow to his shoulders, a horn at each corner of it
  lame(0, 85, 30, 11, { crust: 0.42, brow: true });
  put('horns', W([78, 0, 16]), (p) => {
    for (const s of [1, -1]) cone(p, W([66, s * 34, 14]), W([110, s * 48, 30]), 8, plain(HORN, 5, 8, 14), Wd([4, s * 5, -3]));
  });
  // HIS FACE, low in front under the brow: dark, a cluster of small eyes, two fangs like picks
  put('face', W([78, 0, -4]), (p) => {
    const g: V3[][] = [];
    for (let i = 0; i <= 7; i++) {
      const t = i / 7, k = Math.sqrt(Math.max(0, 1 - t * t));
      const row: V3[] = [];
      for (let j = 0; j <= 20; j++) {
        const a = (j / 20) * TAU;
        row.push(W([76 + 16 * t, 34 * k * Math.cos(a), -4 + 17 * k * Math.sin(a)]));
      }
      g.push(row);
    }
    patch(p, st, g, plain(VIOLET, 8, 50, 10, 0.16), true);
  });
  for (const s of [1, -1]) {
    put(`fang${s}`, W([90, s * 10, -8]), (p) => {
      patch(p, st, tubeGrid(curve([W([80, s * 13, -6]), W([98, s * 15, -4]), W([108, s * 13, -11])], 5), Wd([0, 1, 0]), (t) => [along([[0, 7], [0.5, 10], [1, 6]])(t), along([[0, 6], [0.5, 8], [1, 5]])(t)]), shell(60 + s, 24, 16, { lip: 0.15, crust: 0.2 }), true);
      cone(p, W([106, s * 13, -9]), W([109, s * 6, -34]), 6, plain(HORN, 6, 8, 12), Wd([5, s * 2, 0]));
    });
  }
  const EYES: [number, number, number][] = [[7, 3.5, 3.6], [-7, 3.5, 3.6], [15, 6, 2.7], [-15, 6, 2.7], [16, -1, 2.3], [-16, -1, 2.3], [21.5, 2.5, 2], [-21.5, 2.5, 2]];
  put('eyes', W([88, 0, 2]), (p) => {
    for (const [y, z, r0] of EYES) {
      const r = r0 * 1.12;
      const c: V3 = [92.5 - (y * y) / 62, y * 1.15, z + 1.5];
      const g: V3[][] = [];
      for (let i = 0; i <= 5; i++) {
        const a = (i / 5) * Math.PI;
        g.push(Array.from({ length: 11 }, (_, j) => W([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a) * Math.cos((j / 10) * TAU), c[2] + r * Math.sin(a) * Math.sin((j / 10) * TAU)])));
      }
      patch(p, st, g, (_s, _t, nl) => (P.hot < 0.35 ? (nl > 0.7 ? HORN[3] : HORN[1]) : nl > 0.75 ? PINK[4] : nl > 0.4 ? PINK[3] : PINK[2]), true);
    }
  });
  if (st.eye[0] * Wd([1, 0, 0])[0] + st.eye[1] * Wd([1, 0, 0])[1] + st.eye[2] * Wd([1, 0, 0])[2] > 0) glow(W([96, 0, 3]), 44, 0.45);
  for (let i = 0; i < 6; i++) bones.push({ part: 'body', a: W([X0 + 12 + i * 24, 0, 0]), b: W([X0 + 24 + i * 24, 0, 0]), r: high(at01(X0 + 18 + i * 24)) * 0.8 });

  // HIS LEGS: eight, each a hip-piece, a thigh thrown up to a high knee, a shin, and a foot like a spike in the sand
  P.feet.forEach((foot, i) => {
    const hip = L.hips[i], knee = L.knees[i], ankle = L.ankles[i];
    const out = norm([foot[0] - hip[0], foot[1] - hip[1], 0], [0, 1, 0]);
    const side = cross(out, [0, 0, 1]);
    const toe: V3 = [foot[0], foot[1], foot[2] - 5];
    const ridge = (a: number): number => 1 + 0.12 * Math.max(0, Math.cos(2 * a)) ** 3;
    put(`shin${i}`, lerp(knee, ankle, 0.5), (p) => {
      patch(p, st, tubeGrid(curve([knee, add(lerp(knee, ankle, 0.5), mul(out, 6)), ankle], 5), side, (t) => { const r = along([[0, 6], [0.18, 12.5], [0.8, 7], [0.92, 8.4], [1, 4]])(t); return [r * 0.85, r]; }, ridge, 12), shell(70 + i, 26, 40, { lip: 0.1, crust: 0.3, violet: (s) => 0.35 + 0.3 * Math.sin(s * TAU) }), true);
      for (let k = 1; k < 4; k++) { const b = add(lerp(knee, ankle, k * 0.24), mul(out, 11)); cone(p, sub(b, mul(out, 4)), add(b, add(mul(out, 7), [0, 0, -5])), 2.4, plain(HORN)); }
    });
    put(`foot${i}`, foot, (p) => patch(p, st, tubeGrid(curve([add(ankle, [0, 0, 1]), lerp(ankle, toe, 0.5), toe], 5), side, (t) => { const r = mix(5.4, 0.8, t); return [r, r]; }, undefined, 10), plain(HORN, 30 + i, 10, 20), true));
    put(`thigh${i}`, lerp(hip, knee, 0.5), (p) => {
      patch(p, st, tubeGrid(curve([hip, add(lerp(hip, knee, 0.5), [0, 0, 5]), knee], 5), side, (t) => { const r = along([[0, 10], [0.3, 17], [0.8, 13], [0.94, 15], [1, 7]])(t); return [r * 0.8, r]; }, ridge, 14), shell(80 + i, 30, 36, { lip: 0.12, crust: 0.4, violet: (s) => 0.3 + 0.35 * Math.sin(s * TAU) }), true);
      cone(p, add(knee, [0, 0, 5]), add(knee, add(mul(out, 6), [0, 0, 20])), 5, plain(LIP, 3, 6, 8));
    });
    put(`kneelight${i}`, knee, (p) => patch(p, st, tubeGrid([add(knee, mul(out, -4)), add(knee, mul(out, 1)), add(knee, add(mul(out, 6), [0, 0, -4]))], side, () => [6.6, 6.6], undefined, 10), ember(P.hot), true));
    bones.push({ part: `leg${i}`, a: lerp(hip, knee, 0.35), b: knee, r: 10 }, { part: `leg${i}`, a: knee, b: ankle, r: 7 }, { part: `leg${i}`, a: ankle, b: foot, r: 3 });
  });

  // HIS TAIL: six lengths, each a drum of plate that swells to a lip over the next, light in the joints between
  const { pts, sides } = skTail(P);
  for (let i = 0; i < 6; i++) {
    const side = sides[i];
    const a = pts[i], b = pts[i + 1], r = SEG_R[i];
    const way = norm(sub(b, a));
    const back = cross(side, way); // (outward: the outer side of the hook)
    const outer = mul(back, -1);
    if (i > 0) put(`joint${i}`, a, (p) => patch(p, st, tubeGrid([sub(a, mul(way, 9)), a, add(a, mul(way, 9))], side, () => [r * 0.7, r * 0.7], undefined, 14), ember(P.hot), true));
    if (i > 0) glow(a, 26, 0.2);
    put(`tail${i}`, lerp(a, b, 0.5), (p) => {
      const prof = along([[0, 0.55], [0.1, 0.84], [0.55, 1], [0.84, 1.04], [0.95, 1.16], [1, 0.82]]);
      const path = Array.from({ length: 13 }, (_, k) => add(lerp(add(a, mul(way, 1.5)), sub(b, mul(way, 0.5)), k / 12), mul(outer, 2.4 * Math.sin((k / 12) * Math.PI))));
      patch(p, st, tubeGrid(path, side, (t) => [r * prof(t) * 1.04, r * prof(t)], (q) => 1 + 0.075 * Math.cos(6 * q + 0.5) ** 2 * (Math.sin(q) > -2 ? 1 : 0), 26), shell(100 + i, 64, 34, { lip: 0.13, crust: i < 4 ? 0.42 : 0.25, violet: (s) => 0.32 + 0.4 * Math.sin(s * TAU + 0.6) }), true);
      for (const s of [-0.62, 0.62]) for (const k of [0.42, 0.88]) {
        const at = add(lerp(a, b, k), add(mul(outer, r * 0.85), mul(side, r * s)));
        cone(p, at, add(at, add(mul(outer, k > 0.8 ? 13 : 8), add(mul(way, 7), mul(side, s * 7)))), k > 0.8 ? 5 : 3.6, plain(k > 0.8 ? LIP : HORN, i, 8, 8));
      }
    });
    bones.push({ part: 'tail', a, b, r: r * 1.05 });
  }
  // HIS STING: a sac of pink light caged in black ribs, and behind it a barb like a ship's anchor: a shank, its two arms and its point
  {
    const S = skSting(P);
    const root = pts[6];
    const side = sides[6];
    put('sacjoint', root, (p) => patch(p, st, tubeGrid([sub(root, mul(S.way, 8)), add(root, mul(S.way, 6))], side, () => [10.5, 10.5], undefined, 12), ember(P.hot), true));
    put('sac', S.sac, (p) => {
      const path = Array.from({ length: 15 }, (_, k) => add(root, add(mul(S.way, 1 + 42 * (k / 14)), mul(S.fore, -3 * Math.sin((k / 14) * Math.PI)))));
      const prof = along([[0, 9], [0.12, 16], [0.42, 25], [0.7, 20], [0.9, 11], [1, 8]]);
      patch(p, st, tubeGrid(path, side, (t) => [prof(t), prof(t)], (a, t) => 1 + 0.05 * (fr((a / TAU) * 7) < 0.3 ? 1 : 0) * (t > 0.05 ? 1 : 0), 42), (s, t, nl) => {
        // (its outer side roofed by a last plate; black ribs round the rest; the light swimming behind them)
        const roof = Math.abs(s - 0.25) < 0.17 + 0.05 * Math.sin(t * 9);
        if (roof || t < 0.13 || t > 0.86) return shell(120, 60, 34, { lip: 0.08, crust: 0.2 })(s, t, nl);
        const rib = fr(s * 7 + 0.5 * Math.sin(t * 3));
        if (rib < 0.36) return HORN[toneAt(nl, rib < 0.07 ? 0.35 : -0.1)];
        const mid = 1 - Math.abs(t - 0.5) * 2 - Math.abs(rib - 0.68) * 1.3 + (nl - 0.3) * 0.35 + (lumps(s * 40, t * 9, 4) - 0.5) * 0.5 + (P.hot > 1 ? 0.5 * (P.hot - 1) : -1.3 * (1 - P.hot));
        if (mid < -0.35) return DARK[mid < -0.7 ? 1 : 0];
        return mid > 0.92 ? PINK[4] : mid > 0.72 ? PINK[3] : mid > 0.26 ? PINK[2] : mid > 0 ? PINK[1] : PINK[0];
      }, true);
    });
    glow(S.sac, 74, 0.5);
    glow(S.sac, 34, 0.4);
    put('barb', S.crown, (p) => {
      const path = curve([add(root, mul(S.way, 38)), add(S.crown, mul(S.fore, 1)), add(root, add(mul(S.way, 82), mul(S.fore, 5))), S.tip], 6);
      patch(p, st, tubeGrid(path, side, (t) => { const r = along([[0, 8], [0.3, 11.5], [0.6, 8.5], [1, 0.4]])(t); return [r, r]; }, (a) => 1 + 0.12 * Math.max(0, Math.cos(2 * a)), 14), plain(HORN, 41, 16, 46, 0.08), true);
    });
    // (its arms, swept out from the crown and back up, each ending in a broad fluke)
    for (const s of [1, -1]) put(`arm${s}`, add(S.crown, mul(side, s * 20)), (p) => {
      const at = (o: number, back: number): V3 => add(S.crown, add(mul(side, s * o), add(mul(S.way, -back), mul(S.fore, s * o * 0.32))));
      patch(p, st, tubeGrid(curve([at(3, -4), at(22, -7), at(39, 6), at(45, 32)], 5), S.fore, (t) => { const r = along([[0, 8.5], [0.5, 6], [0.72, 11], [1, 0.4]])(t); return [r, Math.min(r, 5)]; }, undefined, 12), plain(HORN, 43 + s, 14, 36, 0.08), true);
    });
    bones.push({ part: 'sting', a: root, b: S.crown, r: 18 }, { part: 'sting', a: S.crown, b: S.tip, r: 6 });
  }

  // HIS CLAWS
  const claw = (which: 'crusher' | 'spear'): void => {
    const C = P[which];
    const big = which === 'crusher';
    const sd = big ? 1 : -1;
    const { sh, elbow, wrist } = L.arms[big ? 0 : 1];
    const f = norm(Wd(C.way));
    const part0 = Wd(C.part);
    const m = norm(sub(part0, mul(f, part0[0] * f[0] + part0[1] * f[1] + part0[2] * f[2]))); // the moving finger's side
    const n = cross(f, m);
    const seed = big ? 140 : 160;
    const ra = big ? 15 * (P.arm ?? 1) : 11, plated = big && (P.arm ?? 1) > 1.25;
    // (THE ARM AS STRONG AS ITS HAND: lames that ride over each other like a gauntlet's, each with its lip worn bright and a thorn at its back)

    const K = big ? 1.22 : 1.12;
    const at = (a: number, b: number, c = 0): V3 => add(wrist, add(mul(f, a * K), add(mul(m, b * K), mul(n, c * K))));
    const sideOf = (a: V3, b: V3): V3 => norm(cross(norm(sub(b, a)), [0, 0, 1]), [0, 1, 0]);
    put(`${which}-upper`, lerp(sh, elbow, 0.5), (p) => patch(p, st, tubeGrid(curve([sh, add(lerp(sh, elbow, 0.5), [0, 0, 4]), elbow], 5), sideOf(sh, elbow), (t) => { const r = ra * along([[0, 0.7], [0.4, 0.95], [0.9, 1.2], [1, 0.6]])(t); return [r, r]; }, (a) => 1 + 0.08 * Math.cos(3 * a) ** 2, 16), shell(seed, 40, 36, { crust: 0.4, violet: (s) => 0.35 + 0.35 * Math.sin(s * TAU) }), true));
    put(`${which}-elbow`, elbow, (p) => patch(p, st, tubeGrid([add(elbow, mul(norm(sub(sh, elbow)), 5)), elbow, add(elbow, mul(norm(sub(wrist, elbow)), 9))], sideOf(elbow, wrist), () => [ra * 0.82, ra * 0.82], undefined, 12), ember(P.hot), true));
    put(`${which}-fore`, lerp(elbow, wrist, 0.5), (p) => {
      patch(p, st, tubeGrid(curve([add(elbow, mul(norm(sub(wrist, elbow)), 3)), add(lerp(elbow, wrist, 0.5), [0, 0, 3]), wrist], 5), sideOf(elbow, wrist), (t) => { const r = ra * along([[0, 0.7], [0.4, 1.15], [0.88, 1.2], [1, 0.7]])(t); return [r, r]; }, (a) => 1 + 0.08 * Math.cos(3 * a) ** 2, 16), shell(seed + 1, 40, 30, { crust: 0.3, violet: (s) => 0.35 + 0.35 * Math.sin(s * TAU) }), true);
      const e = add(elbow, [0, 0, ra * 0.8]);
      cone(p, e, add(e, add(mul(norm(sub(elbow, sh)), 11), [0, 0, 12])), 6, plain(LIP, 4, 6, 8));
    });
    if (plated) for (const [a, b, n, k] of [[sh, elbow, 3, 0], [elbow, wrist, 3, 1]] as const) for (let q = 0; q < n; q++) {
      const t0 = 0.1 + (q / n) * 0.86, t1 = t0 + 0.4 / n + 0.2, w = norm(sub(b, a)), sd = sideOf(a, b), c0 = lerp(a, b, t0), c1 = lerp(a, b, Math.min(1.02, t1));
      put(`${which}-lame${k}${q}`, c0, (p) => {
        patch(p, st, tubeGrid([c0, lerp(c0, c1, 0.5), c1], sd, (t) => { const R = ra * (1.12 + 0.26 * t) * (k ? 1.04 - 0.05 * q : 0.98); return [R, R]; }, (u) => 1 + 0.07 * Math.cos(3 * u) ** 2, 22), (u, t, nl) => (t > 0.84 ? LIP[Math.max(1, toneAt(nl, 0.12))] : t > 0.78 ? INK : shell(seed + 9 + q + k * 4, 44, 14, { crust: 0.26, violet: (v) => 0.3 + 0.4 * Math.sin(v * TAU) })(u, t, nl)), true);
        for (const s of [1, -1]) { const h = add(c1, mul(sd, s * ra * 1.3)); cone(p, h, add(h, add(mul(sd, s * 13), mul(w, 7))), 6.5, plain(LIP, q, 6, 8)); }
              });
    }
    put(`${which}-wrist`, wrist, (p) => patch(p, st, tubeGrid([at(-7, 0), at(7, 0)], m, () => [ra * 0.8, ra * 0.8], undefined, 12), ember(P.hot), true));
    const o = C.open;
    if (big) {
      // THE CRUSHER, as big as a gate: a humped palm, and two long flat jaws with great teeth down both edges, like a portcullis on
      // its side; the edges chipped to bright bronze; between them, light
      put('crusher-palm', at(30, 0), (p) => {
        patch(p, st, tubeGrid(Array.from({ length: 16 }, (_, k) => at(2 + 60 * (k / 15), 0, 0)), m, (t) => { const q = along([[0, 9], [0.16, 26], [0.5, 40], [0.8, 40], [0.95, 31], [1, 18]])(t); return [q * K, q * 0.5 * K]; }, (a, t) => 1 + 0.07 * Math.cos(4 * a) ** 4 * Math.sin(t * Math.PI), 34), shell(seed + 2, 100, 50, { crust: 0.34, lip: 0.12, violet: (s) => 0.12 + 0.42 * Math.abs(Math.sin(s * Math.PI * 2 + 0.5)) }), true);
        for (const s of [1, -1]) for (let k = 0; k < 3; k++) { const b = at(18 + k * 14, s * along([[0, 27], [0.5, 40], [1, 41]])(k / 2), 0); cone(p, sub(b, mul(m, s * 4)), add(b, add(mul(m, s * 11), mul(f, -6))), 6, plain(LIP, k, 6, 8)); }
      });
      const jaw = (name: string, s: number): void => {
        const turn = o * 0.52, c = Math.cos(turn), q = Math.sin(turn);
        const J = (a: number, b: number): V3 => at(50 + a * c - b * q, s * 21 + s * (a * q + b * c), 0); // (b: outward from the bite)
        put(name, J(50, 0), (p) => {
          const path = curve([J(-6, 0), J(26, 9), J(64, 8), J(98, -3), J(124, -20)], 6);
          patch(p, st, tubeGrid(path, m, (t) => { const r = along([[0, 14], [0.2, 19], [0.6, 15.5], [0.85, 9], [1, 0.6]])(t); return [r * K, (r * 0.62 + 1) * K]; }, (a) => 1 + 0.1 * Math.cos(2 * a) ** 6, 24), (u, t, nl) => {
            // (the edge of the bite, its bronze worn bright and chipped; the outer edge a thin line of it)
            const w = s > 0 ? Math.abs(u - 0.5) : Math.min(u, 1 - u);
            const chip = 0.085 + 0.05 * lumps(t * 22, s + 3, 17);
            if (w < chip && t < 0.93) return LIP[Math.max(1, toneAt(nl, w < chip * 0.5 ? 0.4 : 0.1))];
            return t > 0.8 + 0.05 * hash(Math.floor(u * 14), 1, 5) ? plain(HORN, 8, 20, 40)(u, t, nl) : shell(seed + 4 + s, 56, 60, { lip: 0, crust: 0.28, violet: (v) => 0.28 + 0.4 * Math.sin(v * TAU) })(u, t, nl);
          }, true);
          for (let k = 0; k < 7; k++) {
            const a = 14 + k * 15, e = along([[0, 9], [0.25, 9], [0.6, 7], [1, -9]])(a / 124), w = along([[0, 16], [0.25, 18.5], [0.6, 15.5], [1, 5]])(a / 124);
            cone(p, J(a, e - w + 5), J(a + 3, e - w - (k % 2 ? 11 : 16) * (1 - k * 0.05)), 6.4 - k * 0.35, (u, t, nl) => (t < 0.3 ? LIP : BONE_TOOTH)[toneAt(nl, 0.12)]);
          }
        });
        bones.push({ part: name, a: J(6, 2), b: J(110, -8), r: 9 });
      };
      jaw('crusher-fixed', -1);
      jaw('crusher-moving', 1);
      bones.push({ part: 'crusher', a: at(18, 0), b: at(48, 0), r: 24 });
      glow(wrist, 26, 0.2);
    } else {
      // THE SPEAR: a lean palm and two long straight fingers that shut to one point
      put('spear-palm', at(28, 0), (p) => {
        patch(p, st, tubeGrid(Array.from({ length: 12 }, (_, k) => at(3 + 56 * (k / 11), 0, 0)), m, (t) => { const q = along([[0, 7], [0.2, 14], [0.6, 16], [1, 10]])(t); return [q * K, q * 0.72 * K]; }, (a) => 1 + 0.1 * Math.cos(4 * a) ** 4, 22), shell(seed + 2, 54, 46, { crust: 0.35, lip: 0.08, violet: (s) => 0.4 + 0.35 * Math.sin(s * TAU) }), true);
      });
      for (const s of [-1, 1]) {
        const turn = (s > 0 ? 0.34 : 0.04) * o, c = Math.cos(turn), q = Math.sin(turn);
        const J = (a: number, b: number): V3 => at(54 + a * c, s * 6.4 + s * a * q + b * c, 0);
        put(`spear-finger${s}`, J(50, 0), (p) => {
          const path = curve([J(-4, 0), J(34, s * 2.5), J(74, s * 1.5), J(116, s * -5)], 6);
          patch(p, st, tubeGrid(path, m, (t) => { const r = along([[0, 7.5], [0.3, 7], [0.75, 4.8], [1, 0.4]])(t); return [r, r * 1.15]; }, (a) => 1 + 0.14 * Math.max(0, Math.cos(2 * a)) ** 2, 12), (u, t, nl) => (t > 0.5 + 0.06 * hash(Math.floor(u * 9), 2, 5) ? plain(HORN, 9, 16, 60, 0.06)(u, t, nl) : shell(seed + 5, 26, 60, { lip: 0, crust: 0.2 })(u, t, nl)), true);
        });
        bones.push({ part: `spear-finger${s}`, a: J(4, 0), b: J(112, s * -4), r: 4 });
      }
      bones.push({ part: 'spear', a: at(8, 0), b: at(50, 0), r: 12 });
    }
    bones.push({ part: `${which}-arm`, a: lerp(sh, elbow, 0.3), b: elbow, r: ra }, { part: `${which}-arm`, a: elbow, b: lerp(elbow, wrist, 0.8), r: ra });
  };
  claw('crusher');
  claw('spear');

  // WHAT HE TOOK, sunk in his shell, standing round the root of his tail like a crown
  const top = (x: number, s: number, down = 4): V3 => { const k = at01(x), th = s * 104 * D; return [x, (wide(k) - down) * Math.sin(th), (high(k) - down) * Math.cos(th)]; };
  const stick = (name: string, base: V3, tip: V3, r: number, ramp: Ramp, seed: number, end?: 'spear' | 'broken'): void => {
    const a = W(base), b = W(tip), way = norm(sub(b, a));
    const sd0 = norm(cross(way, [0, 0, 1]), [0, 1, 0]);
    put(name, lerp(a, b, 0.5), (p) => {
      patch(p, st, tubeGrid([a, lerp(a, b, 0.33), lerp(a, b, 0.66), b], sd0, () => [r, r], undefined, 8), plain(ramp, seed, 6, 30, 0.2), true);
      if (end === 'broken') for (const k of [-1, 0.2, 1]) cone(p, add(b, mul(sd0, k * r * 0.6)), add(b, add(mul(way, 6 + 4 * hash(seed, k * 5, 2)), mul(sd0, k * 2))), r * 0.55, plain(WOOD, seed, 4, 4));
      if (end === 'spear') {
        const h = curve([b, add(b, mul(way, 9)), add(b, mul(way, 27))], 5);
        patch(p, st, tubeGrid(h, sd0, (t) => [along([[0, 2.5], [0.35, 7.5], [1, 0.3]])(t), along([[0, 2.5], [0.35, 2.6], [1, 0.3]])(t)], undefined, 8), plain(IRON, seed, 6, 14, 0.25), true);
        patch(p, st, tubeGrid([sub(b, mul(way, 5)), add(b, mul(way, 1))], sd0, () => [r + 1.4, r + 1.4], undefined, 8), plain(RAG, seed, 6, 6), true);
      }
    });
    bones.push({ part: `took-${name}`, a, b: end === 'spear' ? add(b, mul(way, 27)) : b, r });
  };
  stick('spearA', top(-22, 0.3), [-20, 58, 124], 3, WOOD, 201, 'spear');
  stick('spearB', top(-48, -0.32), [-70, -62, 128], 3, WOOD, 202, 'spear');
  stick('spearC', top(-14, -0.3), [4, -48, 88], 3, WOOD, 203, 'broken');
  stick('spearD', top(-70, 0.6), [-116, 58, 106], 2.8, WOOD, 204, 'broken');
  stick('spearE', top(-68, -0.66), [-116, -64, 104], 2.8, WOOD, 205, 'spear');
  {
    // the banner's pole, a cross-piece near its head and a torn rag of red hung off it, blown out to his side
    const base = top(-50, 0.36), tip: V3 = [-62, 90, 156];
    stick('pole', base, tip, 3.6, WOOD, 206, 'broken');
    const a = lerp(base, tip, 0.93), hang = P.limp ?? 0, fly = norm([-1 + 0.93 * hang, 0.25 - 0.2 * hang, 0.02 - 1.02 * hang]), calm = 1 - 0.9 * hang;
    put('rag', W(add(a, mul(fly, 24))), (p) => {
      const g: V3[][] = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const c = add(a, add(mul(fly, 84 * t), mul([2 * Math.sin(t * 6 - T * 7), 9 * t * Math.sin(t * 6 - T * 7), -16 * t * t + 5 * t * Math.sin(t * 7 - T * 8)], calm)));
        g.push(Array.from({ length: 9 }, (_, j) => W(add(c, [-hang * (j / 8) * mix(34, 22, t) , (2.2 + 3.4 * hang) * Math.sin(j * (0.8 + 0.7 * hang) + t * 5 - T * 6 * calm), -(j / 8) * mix(58, 40, t) * (1 - 0.72 * hang)]))));
      }
      patch(p, st, g, (s, t, nl) => (t > 0.78 + 0.3 * lumps(s * 5, 1, 7) || s > 0.78 + 0.22 * lumps(t * 7, 2, 8) || hash(Math.floor(t * 9), Math.floor(s * 5), 77) > 0.96 ? null : (Math.abs(s - 0.42) < 0.09 && t < 0.7 ? LIP : RAG)[toneAt(nl, hash(Math.floor(t * 40), Math.floor(s * 26), 6) < 0.12 ? -0.35 : 0.08)]));
    });
  }
  {
    // half a cart wheel, stood on end in his flank, its broken rim up
    const c = W(top(-32, -0.33, 0)), u = norm(Wd([1, -0.04, 0.16])), v = norm(Wd([-0.16, -0.2, 0.95]));
    const R = 40, from = -8 * D, to = 200 * D;
    const on = (a: number, r: number): V3 => add(c, add(mul(u, Math.cos(a) * r), mul(v, Math.sin(a) * r)));
    const ax = cross(u, v);
    put('wheel', c, (p) => {
      patch(p, st, tubeGrid(Array.from({ length: 28 }, (_, k) => on(mix(from, to, k / 27), R)), ax, () => [5.4, 4.6], undefined, 8), (s, t, nl) => (s > 0.62 && s < 0.88 ? IRON : WOOD)[toneAt(nl, hash(Math.floor(t * 60), Math.floor(s * 6), 3) < 0.16 || fr(t * 5) < 0.05 ? -0.5 : 0)], true);
      for (let k = 0; k < 6; k++) { const a = mix(14, 168, k / 5) * D, e = k === 3 ? 0.6 : 0.96; patch(p, st, tubeGrid([on(a, 4), on(a, R * e)], ax, () => [3, 3], undefined, 7), plain(WOOD, 210 + k, 5, 18, 0.15), true); }
      patch(p, st, tubeGrid([add(c, mul(ax, -8)), add(c, mul(ax, 8))], u, () => [10, 10], undefined, 12), plain(WOOD, 215, 10, 8), true);
    });
    bones.push({ part: 'took-wheel', a: on(30 * D, R), b: on(90 * D, R), r: 4 }, { part: 'took-wheel', a: on(90 * D, R), b: on(150 * D, R), r: 4 });
  }
  {
    // a toppled stone, cut once with words nobody reads
    const c = top(-6, 0.36, 0), up = norm([-0.3, 0.3, 0.9]), ac = norm(cross(up, [0.9, 0.4, 0])), th = cross(up, ac);
    const box = (a: number, b: number, t: number): V3 => W(add(c, add(mul(up, a), add(mul(ac, b), mul(th, t)))));
    put('stone', W(add(c, mul(up, 20))), (p) => {
      const cut = (a: number, b: number): number => a - (b > 0 ? b * 0.35 : -b * 0.1);
      for (const s of [1, -1]) patch(p, st, Array.from({ length: 9 }, (_, i) => Array.from({ length: 7 }, (_2, j) => { const b = mix(-19, 19, j / 6), a = mix(-10, 58, i / 8); return box(i === 8 ? cut(a, b) : Math.min(a, cut(58, b)), b, s * 7); })), (q, t, nl) => {
        const l = Math.floor(t * 9);
        if (s === 1 && l > 2 && l < 8 && fr(t * 9) > 0.45 && fr(t * 9) < 0.8 && q > 0.16 && q < 0.84 && hash(Math.floor(q * 11), l, 5) > 0.35) return STONE[0];
        return STONE[toneAt(nl, hash(Math.floor(q * 24), Math.floor(t * 44), 31) < 0.14 ? -0.4 : 0)];
      });
      const rim: V3[][] = [-7, 7].map((t) => [[-10, -19], [56.1, -19], [58, 0], [51.4, 19], [-10, 19]].map(([a, b]) => box(a, b, t)));
      for (let k = 0; k < 4; k++) patch(p, st, [[rim[0][k], rim[0][k + 1]], [rim[1][k], rim[1][k + 1]]], plain(STONE, 33, 20, 6));
    });
    bones.push({ part: 'took-stone', a: W(add(c, mul(up, 8))), b: W(add(c, mul(up, 48))), r: 10 });
  }
}

// ---------------------------------------------------------------------------------------------
// THE SAND (no edge of light, no seam: laid among him by how near it is)

const sandHide = (seed: number, n = 160): Hide => (s, t, nl) => {
  const h = hash(Math.floor(s * n), Math.floor(t * n), seed);
  const v = nl + (h < 0.1 ? -0.16 : h > 0.93 ? 0.12 : 0);
  return SAND[v > 0.955 ? 4 : v > 0.88 ? 3 : v > 0.6 ? 2 : v > 0.22 ? 1 : 0];
};
/** The ground where it is heaped: every place in reach that stands over the flat. */
function heaped(p: Ink, st: Stage, h: (x: number, y: number) => number, c: V3, r: number, seed: number): void {
  const N = Math.max(8, Math.min(170, Math.ceil(r / 1.5)));
  const hide = sandHide(seed, r * 0.8);
  const g = Array.from({ length: N + 1 }, (_, i) => Array.from({ length: N + 1 }, (_2, j): V3 => { const x = c[0] + mix(-r, r, i / N), y = c[1] + mix(-r, r, j / N); return [x, y, h(x, y)]; }));
  patch(p, st, g, (s, t, nl) => {
    const i = t * N, j = s * N;
    const z = g[Math.round(i)][Math.round(j)][2];
    if (Math.abs(z) < 0.8 + 0.9 * lumps(i / 2.5, j / 2.5, 3)) return null;
    return hide(s, t, nl);
  });
}
/** THE MOUND UNDER WHICH HE TRAVELS: how high the sand stands at a place, he going along +x from under the origin. */
export function rippleHeight(x: number, y: number): number {
  const a = Math.abs(y);
  // (the mound itself: steep before, long behind; its back broken in slabs of crust that ride up over each other)
  const ahead = x > 0 ? x / 62 : x / 120;
  const k = Math.max(0, 1 - ahead * ahead - (y / 74) ** 2);
  const slab = fr((x + a * 0.35) / 27 + 0.12 * lumps(y / 9, x / 40, 5));
  let z = 58 * k ** 0.8 * (1 + 0.13 * (lumps(x / 17 + 9, y / 15 + 5, 5) - 0.5)) + 6.5 * slab * Math.min(1, k * 2.2);
  // (the bow wave pushed up before him, and the ridges it leaves, swept back to either side, one after another, dying)
  for (let n = 0; n < 4; n++) {
    const line = 84 - n * 60 - a * a * (0.0062 + n * 0.0006) - a * 0.35;
    const d = (x - line) / (12 + n);
    z += (15 - n * 2.4) * Math.exp(-d * d) * Math.exp(-((a / 150) ** 2)) * (n ? sm((a - 44) / 30) : 1);
  }
  // (and the trench that falls in behind him, its two lips)
  if (x < -100) {
    const go = sm((-100 - x) / 40) * sm((290 + x) / 120);
    z += go * (7 * Math.exp(-(((a - 40) / 11) ** 2)) - 9 * Math.exp(-((y / 24) ** 2)));
  }
  return z;
}
/** THE SAND THROWN: a ring of it leaning out from its middle, tall behind, low before the eye: it leaps up, hangs, and falls away in rags; its grains; its slabs of crust. */
function thrown(p: Ink, st: Stage, S: Spray): void {
  const up = S.t < 0.1 ? 1 - (1 - S.t / 0.1) ** 2 : 1;
  const age = cl01((S.t - 0.16) / S.life);
  const eye = norm([st.eye[0], st.eye[1], 0]);
  const n = Math.max(20, Math.min(108, Math.round(S.r * 0.9)));
  const wall = S.wall ?? 0;
  const seen = (a: number): number => sm(0.5 + (Math.cos(a) * eye[0] + Math.sin(a) * eye[1]) * 0.75);
  if (age < 1) for (let layer = 0; layer < 2; layer++) {
    const tall = (a: number): number => {
      const q = (a / TAU) * Math.max(7, n / 6);
      const spike = lumps(q, layer * 3, S.seed) ** 1.5 * 0.8 + 0.45 * lumps(q * 2.7, 5 + layer, S.seed) ** 2 + 0.3;
      return mix(spike, 0.42 + 0.72 * spike, wall) * mix(S.up, S.front, seen(a)) * (layer ? 0.72 : 1) * up * (1 - age ** 1.6);
    };
    const g = Array.from({ length: 13 }, (_, i) => Array.from({ length: n + 1 }, (_2, j): V3 => {
      const t = i / 12, a = ((j % n) / n) * TAU, h = tall(a), R = S.r * (layer ? 0.86 : 1) * (1 + 0.22 * age) + S.lean * mix(S.up, S.front, seen(a)) * (0.35 + 0.65 * up) * t ** 1.4 * (0.6 + 0.7 * age);
      return [S.c[0] + Math.cos(a) * R, S.c[1] + Math.sin(a) * R, S.c[2] + h * (1 - (1 - t) ** 1.7)];
    }));
    patch(p, st, g, (s, t, nl) => {
      const x = Math.floor(s * n * 4.4), y = Math.floor(t * 34 + S.t * 60);
      const hole = lumps(s * n * 0.95, t * 5 + S.t * 9, S.seed + 2 + layer) * 0.75 + hash(x, y, S.seed) * 0.35;
      if (hole < t * (0.95 - 0.45 * wall) - 0.16 + age * 1.05) return null;
      const v = nl * 0.7 + 0.02 + t * 0.42 + (lumps(s * n * 0.6, t * 3 + S.t * 7, S.seed + 8) - 0.5) * 0.7;
      return SAND[v > 0.95 ? 4 : v > 0.55 ? 3 : v > 0.26 ? 2 : 1];
    }, true);
  }
  const G = 520;
  for (let i = 0; i < S.grains; i++) {
    const a = hash(i, 1, S.seed) * TAU, top = mix(S.up, S.front, seen(a)) * (0.35 + 1.05 * hash(i, 3, S.seed) ** 0.8);
    const vz = Math.sqrt(2 * G * top), z = vz * S.t - 0.5 * G * S.t * S.t;
    if (z < -S.c[2]) continue;
    const R = S.r * (0.9 + 0.15 * hash(i, 4, S.seed)) + (30 + 190 * hash(i, 2, S.seed) ** 1.5) * S.t;
    const big = hash(i, 5, S.seed), sz = hash(i, 6, S.seed);
    speck(p, st, [S.c[0] + Math.cos(a) * R, S.c[1] + Math.sin(a) * R, S.c[2] + z], SAND[big > 0.9 ? 1 : big > 0.72 ? 2 : big > 0.3 ? 3 : 4], sz > 0.95 ? 6 : sz > 0.7 ? 4 : 2);
  }
  for (let i = 0; i < (S.slabs ?? 0); i++) {
    // (a slab of the crust: a flat broken plate, turning over as it flies)
    const a = (i + hash(i, 11, S.seed)) / (S.slabs ?? 1) * TAU, vz = Math.sqrt(2 * G * S.up * (0.25 + 0.6 * hash(i, 12, S.seed)));
    const z = Math.max(1.5 - S.c[2], vz * S.t - 0.5 * G * S.t * S.t);
    const land = 2 * vz / G, tt = Math.min(S.t, land);
    if (S.t > land + 0.7) continue;
    const R = S.r * 0.7 + (60 + 110 * hash(i, 13, S.seed)) * tt, w = 7 + 11 * hash(i, 14, S.seed);
    const c: V3 = [S.c[0] + Math.cos(a) * R, S.c[1] + Math.sin(a) * R, S.c[2] + z];
    const q = S.t >= land ? Math.PI * Math.round((land * 9) / Math.PI) : tt * 9 + i;
    const u: V3 = [Math.cos(a + 1.3) , Math.sin(a + 1.3), 0], v: V3 = [-Math.sin(a + 1.3) * Math.cos(q), Math.cos(a + 1.3) * Math.cos(q), Math.sin(q)], k = cross(u, v);
    const c4: [number, number][] = [[-1, -0.7], [0.2, -1], [1, -0.3], [0.7, 0.9], [-0.6, 0.8]];
    const face = (h: number): V3[] => [...c4, c4[0]].map(([x, y]) => add(c, add(mul(u, x * w), add(mul(v, y * w), mul(k, h)))));
    for (const h of [-2.5, 2.5]) patch(p, st, [face(h), face(h).map(() => add(c, mul(k, h)))], (s, t, nl) => SAND[toneAt(nl, hash(Math.floor(s * 20), Math.floor(t * 9), i) < 0.15 ? -0.4 : -0.05)]);
    patch(p, st, [face(-2.5), face(2.5)], (_s, _t, nl) => SAND[toneAt(nl, -0.45)]);
  }
}
/** A curtain of sand along the way something went: it leaps, leans outward, thins and falls, the oldest of it first. */
function curtain(p: Ink, st: Stage, C: { p: V3; up: number; t: number }[], seed: number): void {
  if (C.length < 3) return;
  const life = 0.5;
  let run = 0;
  const at = C.map((q, i) => (run += i ? len(sub(q.p, C[i - 1].p)) : 0));
  const tall = C.map((q, i) => q.up * (0.55 + 0.75 * lumps(at[i] / 26, 1, seed)) * (q.t < 0.06 ? q.t / 0.06 : 1) * Math.max(0, 1 - (q.t / life) ** 1.7));
  const g = Array.from({ length: 11 }, (_, i) => C.map((q, j): V3 => {
    const t = i / 10, o = norm([q.p[0], q.p[1], 0]), lean = tall[j] * 0.55 * t ** 1.3 + 40 * q.t * t;
    return [q.p[0] + o[0] * lean, q.p[1] + o[1] * lean, tall[j] * (1 - (1 - t) ** 1.6)];
  }));
  patch(p, st, g, (s, t, nl) => {
    const j = Math.min(C.length - 1, Math.round(s * (C.length - 1))), a = C[j].t / life, x = at[j] + (s * (C.length - 1) - j) * (run / C.length);
    if (a > 1 || lumps(x / 7, t * 5 + C[j].t * 9, seed + 2) * 0.75 + hash(Math.floor(x / 2), Math.floor(t * 30), seed) * 0.35 < t * 0.85 - 0.14 + a * 0.8) return null;
    const v = nl * 0.6 + 0.1 + t * 0.42 + (lumps(x / 12, t * 3, seed + 8) - 0.5) * 0.7;
    return SAND[v > 0.95 ? 4 : v > 0.55 ? 3 : v > 0.26 ? 2 : 1];
  });
}
export function speck(p: Ink, st: Stage, q: V3, c: string, size: number): void {
  const [x, y] = st.at(q);
  const xi = Math.round(x / 2) * 2, yi = Math.round(y / 2) * 2, z = st.near(q);
  for (let a = 0; a < size; a++) for (let b = 0; b < size; b++) if (size < 4 || !((a === 0 || a === size - 1) && (b === 0 || b === size - 1))) p.put(xi + a, yi + b, c, z);
}
/** THE SAND THAT RUNS OUT OF HIS SEAMS: threads of it falling from the corners of his plates, his claws and his tail's joints. */
function pouring(p: Ink, st: Stage, P: SkPose, ground: (x: number, y: number) => number): void {
  const from: [V3, number][] = [];
  const W = (q: V3): V3 => skWorld(P, q);
  for (const x of [34, 13, -7, -26, -44, -60]) for (const s of [1, -1]) from.push([W([x - 8, s * wide(at01(x)) * 1.04, -4]), 1]);
  for (const s of [1, -1]) from.push([W([58, s * 42, -2]), 1]);
  from.push([W(P.crusher.wrist), 1.2], [W(P.spear.wrist), 0.8], [W(P.crusher.elbow), 1], [W(P.spear.elbow), 0.8]);
  const { pts, sides } = skTail(P);
  if (P.pour > 0.4) for (let i = 1; i < 6; i++) for (const s of [1, -1]) from.push([add(pts[i], mul(sides[i], s * SEG_R[i])), 0.6]);
  from.forEach(([a, k], i) => {
    const g = ground(a[0], a[1]);
    if (a[2] < g + 6) return;
    const strands = Math.round(1 + 4 * P.pour * k);
    for (let n = 0; n < strands; n++) {
      const dx = (hash(i, n, 51) - 0.5) * 9, dy = (hash(i, n, 52) - 0.5) * 7;
      const drop = Math.min(a[2] - g, 16 + (P.pour > 0.9 ? 170 : 90) * P.pour * hash(i, n, 53));
      for (let d = 0; d < drop; d += 2) {
        const gap = hash(Math.floor((d - (P.t ?? 0) * 190) / 6), i * 7 + n, 54);
        if (gap < 0.1 + 0.75 * (d / drop) ** 1.3) continue;
        speck(p, st, [a[0] + dx + d * 0.12 * (hash(i, n, 55) - 0.5), a[1] + dy, a[2] - d], SAND[gap > 0.75 ? 4 : gap > 0.35 ? 3 : 2], P.pour > 0.9 && n % 2 ? 4 : 2);
      }
    }
  });
}

// ---------------------------------------------------------------------------------------------
// ONE FRAME OF HIM

/** EVERY COLOUR HE AND HIS SAND ARE PAINTED IN, in a fixed order, for the bake (one byte a dot; tools/sandking_bake.ts): 0 is nothing, 1 the edge of light round him (ENEMY_RIM, as strong as `edge` lays it). */
export function skPalette(scene = false): string[] {
  const all = [INK, ...BRONZE, ...VIOLET, ...LIP, ...CRUST, ...HORN, ...BONE_TOOTH, ...WOOD, ...IRON, ...RAG, ...STONE, ...SAND, ...PINK, ...DARK, ...Object.values(WARMED)];
  if (scene) all.push('#fff0c0', '#ffd27a', '#f0a04c', '#b85a3c', '#ff9a4a', '#d85a3a', '#8c2f36', '#2a1c22', '#4a3230', '#7a5644', '#a87e5c', '#d0a878', '#fbf2da');
  return [...new Set(all.map((c) => c.toLowerCase()))];
}
/** The stage he is painted on from a side: his front truly turned (art/warrior_up.ts turnedStage), never mirrored. */
export function skStage(side: MoreSide, can: { w: number; h: number; ax: number; ay: number } = SK_CANVAS): Stage {
  return turnedStage(stage('front', can.ax, can.ay, can), MORE_TURN[side]);
}
export interface SkPainted extends Painted { bones: Bone[]; /** How near the eye each pixel of him and his sand is (for whoever stands among them). */ near: Float32Array }
const inks = new Map<string, [Ink, Ink]>();
const TOOK = /^(spear[A-E]|pole|rag|wheel|stone)$/;
/** `him`: all of him; only what he took, standing out of the sand (the ripple); or none of him. */
export function paintSandking(P: SkPose, side: MoreSide, can: { w: number; h: number; ax: number; ay: number } = SK_CANVAS, him: boolean | 'took' | RegExp = true): SkPainted {
  const st = skStage(side, can);
  const bones: Bone[] = [], lights: Light[] = [];
  const ground = P.ground ?? ((): number => 0);
  const key = `${can.w}x${can.h}`;
  let pair = inks.get(key);
  if (!pair) inks.set(key, (pair = [new Ink(can.w, can.h), new Ink(can.w, can.h)]));
  const [fig, sand] = pair;
  fig.wipe();
  sand.wipe();
  let n = 0;
  UNDER = P.under ?? 0;
  BACK = P.back ?? 0;
  if (him) sandkingParts(P, st, (name, _where, draw) => { if ((him === 'took' && !TOOK.test(name)) || (him instanceof RegExp && !him.test(name))) return; fig.part = n++; draw(fig); }, bones, lights);
  P.extra?.((_name, _where, draw) => { fig.part = n++; draw(fig); }, st);
  UNDER = BACK = 0;
  // what is under the sand is not seen
  const ex = st.seen([1, 0, 0]), ey = st.seen([0, 1, 0]), ez = st.seen([0, 0, 1]);
  const inv = inverse([[ex[0], ey[0], ez[0]], [ex[1], ey[1], ez[1]], [ex[2], ey[2], ez[2]]]);
  const { w, h } = can;
  for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++) {
    if (fig.id[k] < 0) continue;
    const zz = fig.z[k], sx = x + 0.5 - can.ax, sy = y + 0.5 - can.ay;
    const wx = inv[0][0] * sx + inv[0][1] * sy + inv[0][2] * zz, wy = inv[1][0] * sx + inv[1][1] * sy + inv[1][2] * zz, wz = inv[2][0] * sx + inv[2][1] * sy + inv[2][2] * zz;
    if (wz < ground(wx, wy)) { fig.id[k] = -1; fig.z[k] = -Infinity; }
  }
  // his seams, as the stage lays them (art/skin.ts `whole`), and the enemy's edge
  const out = new Px(w, h);
  const o = out.d, ink = packed(INK);
  const lay = (k: number, c: number): void => { o[k * 4] = c >> 16; o[k * 4 + 1] = (c >> 8) & 255; o[k * 4 + 2] = c & 255; o[k * 4 + 3] = 255; };
  for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++) {
    const id = fig.id[k];
    let seam = false;
    for (let q = 0; q < 4 && !seam; q++) {
      if ((q === 0 && x === 0) || (q === 1 && x === w - 1) || (q === 2 && y === 0) || (q === 3 && y === h - 1)) continue;
      const j = q === 0 ? k - 1 : q === 1 ? k + 1 : q === 2 ? k - w : k + w;
      const other = fig.id[j];
      if (other < 0 || other === id) continue;
      if (id < 0) seam = true;
      else { const dz = fig.z[j] - fig.z[k]; seam = dz > 0.4 || (dz > -0.4 && other > id); }
    }
    if (seam) lay(k, ink);
    else if (id >= 0) lay(k, fig.rgb[k]);
  }
  if (P.back) {
    // (the light behind him runs along his edge, broad where he faces it, over him and to its side)
    const SUNSET = [['#fff0c0', '#ffd27a', '#f0a04c', '#b85a3c'], ['#ffd27a', '#ff9a4a', '#d85a3a', '#8c2f36']].map((q) => q.map(packed)), reach = Math.round(5 * P.back);
    let y0 = h, y1 = 0;
    for (let k = 0; k < w * h; k++) if (fig.id[k] >= 0) { const y = Math.floor(k / w); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++) {
      if (fig.id[k] < 0) continue;
      let d = 99;
      for (let q = 1; q <= reach && d === 99; q++) {
        const up = y - q < 0 || fig.id[k - q * w] < 0, side = x + q < w && fig.id[k + q] < 0;
        if (up || (side && q <= reach - 1) || (x - q >= 0 && fig.id[k - q] < 0 && q <= reach - 3)) d = q;
      }
      if (d < 99 && !(d > 2 && hash(x >> 1, y >> 1, 91) < 0.18 * d)) lay(k, SUNSET[(y - y0) / Math.max(1, y1 - y0) + 0.16 * (hash(x >> 2, y >> 2, 92) - 0.5) > 0.42 ? 1 : 0][Math.min(3, d - 1)]);
    }
  }
  if (P.alive !== false) edge(out, ENEMY_RIM);
  // the sand, among him by how near it is
  for (const q of P.heap ?? []) heaped(sand, st, ground, q.c, q.r, 3);
  if (him === true) P.feet.forEach((f, i) => { if (Math.abs(f[2] - ground(f[0], f[1])) < 0.5) heaped(sand, st, (x, y) => ground(x, y) + 5.5 * Math.max(0, 1 - ((x - f[0]) ** 2 + (y - f[1]) ** 2) / 90) ** 0.8, f, 11, 60 + i); });
  if (him === true && P.pour > 0) pouring(sand, st, P, ground);
  for (const q of P.spray ?? []) if (q.t >= 0) thrown(sand, st, q);
  P.sand?.(sand, st, ground);
  (P.curtain ?? []).forEach((q, i) => curtain(sand, st, q, 21 + i));
  for (let k = 0; k < w * h; k++) if (sand.id[k] >= 0 && sand.z[k] >= fig.z[k]) { lay(k, sand.rgb[k]); fig.z[k] = sand.z[k]; }
  return { px: out, lights: him === 'took' ? [] : lights, bones, near: fig.z };
}
function inverse(m: V3[]): V3[] {
  const [[a, b, c], [d, e, f], [g, h, i]] = m;
  const t = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  return [[(e * i - f * h) / t, (c * h - b * i) / t, (b * f - c * e) / t], [(f * g - d * i) / t, (a * i - c * g) / t, (c * d - a * f) / t], [(d * h - e * g) / t, (b * g - a * h) / t, (a * e - b * d) / t]];
}
