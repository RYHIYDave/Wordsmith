// THE TWO PILLARS OF THE CHAINED ONE'S ENTRANCE (docs/audit/2026-12-20/boss-intros/HOW_TO_DRAW.md): made for his scene and nothing else;
// nothing of the game imports this file. Drums of his hall's own stone on a square foot under a square cap, two iron bands, and from the
// upper band a ring his chain runs through. PICTURES OF THEIR OWN, never a part of his frames: each pillar is laid in the world at its
// own foot, so that they sort before and behind him and his frames stay no bigger than he is.
//
// Every solid is found pixel by pixel (where the eye's line meets it), so each pixel knows where on the stone it is: the joints, the
// mottling, the cracks and the chips are ON the stone and go with it as it leans and falls.

import { hash } from './kit';
import type { Px } from '../engine/px';
import { add, cross, dot, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { stage, toneOf } from './skin';
import type { Sheet, Stage } from './skin';
import { turnedStage } from './warrior_up';

/** The light, as every part is lit by it (art/skin.ts). */
const LX = -0.52;
const LY = -0.62;
const LZ = 0.59;
/** His hall's stone (art/prison.ts STONE), as it stands in his light. */
const STONE = ['#13131c', '#252530', '#3c3a48', '#585464', '#7d7687'] as const;
const IRONS = ['#0b0a12', '#1b1824', '#34303f', '#5f5868', '#9a8f95'] as const;
const SEAM = '#0a0a10';
const RUST = '#5a2c18';

/** The pillar's own lengths (his: he stands about 128 high). */
export const PILLAR = { r: 17, foot: 12, footHalf: 23, drum: 35.4, drums: 5, cap: 12, capHalf: 21, tall: 12 + 35.4 * 5 + 12 } as const;
/** How high the band with the ring is. */
export const RING_UP = 183;
/** Where each pillar's middle is, from his place on the floor (x toward the gate, y to his left). */
export const PILLAR_AT: Readonly<Record<'L' | 'R', readonly [number, number]>> = { L: [-64, 47], R: [-64, -47] };
/** The way each ring stands off its pillar: toward him and toward the gate. */
const RING_WAY: Readonly<Record<'L' | 'R', V3>> = { L: norm([0.95, -0.3, 0]), R: norm([0.95, 0.3, 0]) };

export const PILLAR_CANVAS = { w: 540, h: 420, ax: 170, ay: 240 } as const;

type Tex = (a: number, b: number, side: 'round' | 'end', tone: number) => string | null;

function toneAt(st: Stage, n: V3): number {
  const s = st.seen(n);
  const l = Math.hypot(s[0], s[1], s[2]) || 1;
  return (s[0] * LX + s[1] * LY + s[2] * LZ) / l;
}
/** The eye's line through a pixel: a point on it and its way (the point `n` near the eye is p + n * d). */
function lineAt(st: Stage, can: { ax: number; ay: number }, x: number, y: number): { p: V3; d: V3 } {
  const sx = x + 0.5 - can.ax;
  const sy = y + 0.5 - can.ay;
  const b = st.back;
  return { p: [0, 1, 2].map((i) => b[i][0] * sx + b[i][1] * sy) as unknown as V3, d: [b[0][2], b[1][2], b[2][2]] };
}
type Can = { w: number; h: number; ax: number; ay: number };

/** A DRUM: round `u` (a unit) from `c`, `r` out and `h` each way along it. `tex(way round, along, ...)`. */
export function drum(sh: Sheet, st: Stage, can: Can, c: V3, u: V3, r: number, h: number, tex: Tex, way0: V3 = [1, 0, 0]): void {
  const e1 = norm(sub(way0, mul(u, dot(way0, u))), norm(cross(u, [0.3, 0.9, 0.1])));
  const e2 = cross(u, e1);
  const R = Math.hypot(r, h) * 1.2;
  const [cx, cy] = st.at(c);
  for (let y = Math.max(0, Math.floor(cy - R)); y <= Math.min(can.h - 1, cy + R); y++) {
    for (let x = Math.max(0, Math.floor(cx - R)); x <= Math.min(can.w - 1, cx + R); x++) {
      const { p, d } = lineAt(st, can, x, y);
      const q = sub(p, c);
      const qu = dot(q, u);
      const du = dot(d, u);
      const a = sub(q, mul(u, qu));
      const b = sub(d, mul(u, du));
      let best = -Infinity;
      let col: string | null = null;
      const A = dot(b, b);
      const B2 = dot(a, b);
      const C = dot(a, a) - r * r;
      const D = B2 * B2 - A * C;
      if (D >= 0 && A > 1e-9) {
        const n = (-B2 + Math.sqrt(D)) / A;
        const v = qu + du * n;
        if (Math.abs(v) <= h) {
          const s = mul(add(a, mul(b, n)), 1 / r);
          best = n;
          col = tex(Math.atan2(dot(s, e2), dot(s, e1)), v, 'round', toneAt(st, s));
        }
      }
      const top = du > 0 ? 1 : -1;
      if (Math.abs(du) > 1e-6) {
        const n = (top * h - qu) / du;
        const s = add(a, mul(b, n));
        if (n > best && dot(s, s) <= r * r) {
          const cc = tex(dot(s, e1), dot(s, e2), 'end', toneAt(st, mul(u, top)));
          if (cc) {
            best = n;
            col = cc;
          }
        }
      }
      if (col) sh.put(x, y, col, best);
    }
  }
}
/** A BLOCK: from `c`, its three half ways. */
export function block(sh: Sheet, st: Stage, can: Can, c: V3, ax: readonly [V3, V3, V3], tex: (a: number, b: number, face: number, tone: number) => string | null): void {
  const L = ax.map((a) => Math.hypot(a[0], a[1], a[2]));
  const U = ax.map((a, i) => mul(a, 1 / L[i]));
  const R = Math.hypot(L[0], L[1], L[2]) * 1.2;
  const [cx, cy] = st.at(c);
  for (let y = Math.max(0, Math.floor(cy - R)); y <= Math.min(can.h - 1, cy + R); y++) {
    for (let x = Math.max(0, Math.floor(cx - R)); x <= Math.min(can.w - 1, cx + R); x++) {
      const { p, d } = lineAt(st, can, x, y);
      const q = sub(p, c);
      let n1 = Infinity;
      let n0 = -Infinity;
      let face = 0;
      for (let i = 0; i < 3; i++) {
        const o = dot(q, U[i]);
        const k = dot(d, U[i]);
        if (Math.abs(k) < 1e-9) {
          if (Math.abs(o) > L[i]) n1 = -Infinity;
          continue;
        }
        const a = (L[i] - o) / k;
        const b = (-L[i] - o) / k;
        if (Math.max(a, b) < n1) {
          n1 = Math.max(a, b);
          face = i * 2 + (a > b ? 0 : 1);
        }
        n0 = Math.max(n0, Math.min(a, b));
      }
      if (n1 < n0) continue;
      const s = add(q, mul(d, n1));
      const i = face >> 1;
      const col = tex(dot(s, U[(i + 1) % 3]), dot(s, U[(i + 2) % 3]), face, toneAt(st, mul(U[i], face % 2 ? -1 : 1)));
      if (col) sh.put(x, y, col, n1);
    }
  }
}

/** Smooth noise, one value a cell. */
const noise = (x: number, y: number, k: number): number => {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const f = (v: number): number => v * v * (3 - 2 * v);
  const u = f(x - i);
  const v = f(y - j);
  const h = (a: number, b: number): number => hash(a + 500, b + 500, k);
  return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
};
/** Stone: its tone by the light it takes, mottled, pitted. */
function stone(nl: number, a: number, b: number, seed: number, down = 0): string {
  const m = noise(a / 5, b / 5, seed) * 0.6 + noise(a / 2, b / 2, seed + 3) * 0.4;
  let t = toneOf(nl * 0.9 + (m - 0.5) * 0.55 - down);
  if (hash(Math.round(a), Math.round(b), seed + 9) < 0.035) t = Math.max(0, t - 1);
  return STONE[t];
}
/** A drum's own skin: worn edges top and bottom, a chip or two out of them; `crack` 0..1, how far broken: a jagged split running round and up it. */
const drumTex = (h: number, r: number, seed: number, crack = 0, broken = false): Tex => (a, b, side, nl) => {
  if (side === 'end') {
    const d = Math.hypot(a, b) / r;
    if (broken && noise(a / 4, b / 4, seed + 40) > 0.5) return stone(nl, a, b, seed + 5, 0.35);
    return d > 0.9 ? STONE[4] : stone(nl, a, b, seed + 5, d < 0.16 ? 0.7 : 0.08);
  }
  const w = a * r;
  const top = h - b;
  const low = h + b;
  const chip = (e: number): number => Math.max(0, (noise(w / 6, e, seed + 20) - 0.58) * 16);
  if (top < 1.1 || low < 1.0) return SEAM;
  if (top < 1.1 + chip(1) || low < 1 + chip(7)) return STONE[1];
  if (top < 2.6 + chip(1)) return STONE[Math.min(4, toneOf(nl) + 1)];
  if (crack > 0) {
    const zig = (k: number): number => (noise(w / 5, k, seed + 60) - 0.5) * 16 + (noise(w / 2, k, seed + 61) - 0.5) * 5;
    const c1 = b - zig(1) + h * 0.15;
    const run = Math.abs(c1);
    if (run < 0.7 + 1.6 * crack) return SEAM;
    if (c1 < 0 && run < 2.2 + 1.6 * crack) return STONE[4];
    for (const [at, k] of [[-0.9, 2], [0.5, 3], [1.9, 4], [-2.3, 5]] as const) {
      const off = w - at * r - (noise(b / 4, k, seed + 66) - 0.5) * 12;
      if (Math.abs(off) < 0.5 + 0.8 * crack && (k % 2 ? c1 > 0 : c1 < 0)) return SEAM;
      if (off > 0 && off < 1.9 + 0.8 * crack && (k % 2 ? c1 > 0 : c1 < 0)) return STONE[4];
    }
  }
  return stone(nl, w, b, seed);
};
const bandTex = (r: number): Tex => (a, b, side, nl) => {
  if (side === 'end') return IRONS[3];
  const w = a * r;
  const k = ((w % 9) + 9) % 9;
  if (Math.abs(b) < 1.4 && k < 2.6) return k < 1.3 ? IRONS[4] : IRONS[1];
  if (hash(Math.round(w / 2), Math.round(b), 77) < 0.12) return RUST;
  return IRONS[Math.min(4, toneOf(nl) + (b > 1.6 ? 1 : 0))];
};
const blockTex = (seed: number, half: readonly number[]): ((a: number, b: number, face: number, tone: number) => string | null) => (a, b, face, nl) => {
  const i = face >> 1;
  const ea = half[(i + 1) % 3] - Math.abs(a);
  const eb = half[(i + 2) % 3] - Math.abs(b);
  if (Math.min(ea, eb) < 1.1) return STONE[Math.min(4, toneOf(nl) + 1)];
  return stone(nl, a, b, seed + face);
};

/** How a pillar stands: leaned `fwd` degrees toward the gate and `inw` toward him, about its foot; `crack` 0..1 broken at the foot; `bend`
 * degrees more forward from its middle up, split there too; `slip`, how far its upper band has been dragged down it; `t`, a clock for what it sheds. */
export interface Lean { fwd: number; inw: number; crack: number; bend: number; slip: number; t: number }
/** Where it is split in its middle. */
const MID = PILLAR.foot + PILLAR.drum * 3;
/** A point of a pillar as it leans (from his place on the floor). */
export function leant(side: 'L' | 'R', l: Lean, p: V3): V3 {
  const D = Math.PI / 180;
  const at = PILLAR_AT[side];
  const sgn = side === 'L' ? -1 : 1;
  const z0 = PILLAR.foot;
  let [x, y, z] = [p[0], p[1], p[2] - z0];
  if (p[2] > MID && l.bend) {
    const [cb, sb, up] = [Math.cos(l.bend * D), Math.sin(l.bend * D), p[2] - MID];
    [x, z] = [x * cb + up * sb, MID - z0 - x * sb + up * cb];
  }
  const cf = Math.cos(l.fwd * D);
  const sf = Math.sin(l.fwd * D);
  const x1 = x * cf + z * sf;
  const z1 = -x * sf + z * cf;
  const ci = Math.cos(l.inw * D);
  const si = Math.sin(l.inw * D) * sgn;
  return [at[0] + x1, at[1] + y * ci + z1 * si, z0 + -y * si + z1 * ci];
}
/** Where a pillar's ring is, as it leans: what his chain runs through. */
export const ringOf = (side: 'L' | 'R', l: Lean): V3 => leant(side, l, add([0, 0, RING_UP - l.slip], mul(RING_WAY[side], PILLAR.r + 4.5)));

/**
 * WHAT THE EYE SEES THE SCENE FROM: his front, the game's own side of him as he faces the gate (his lean out from the pillars is seen as a lean
 * so: turned SCENE_TURN degrees more toward the eye, as it once was, it was seen end on). `frontL`: the hall whose gate is to the left of the
 * screen (floor3v4_n2): the same from his other front.
 */
export const SCENE_TURN = 0;
export type SceneView = 'front' | 'frontL';
type Can0 = { w: number; h: number; ax: number; ay: number };
export function sceneStage(view: SceneView, can: Can0): Stage {
  const deg = view === 'front' ? -SCENE_TURN : SCENE_TURN;
  const st = turnedStage(stage(view, can.ax, can.ay, can), deg);
  // (the way back from the picture to the figure's own space, turned as the rest is: a turned stage keeps the old one)
  const c = Math.cos((deg * Math.PI) / 180);
  const s = Math.sin((deg * Math.PI) / 180);
  const [bx, by, bz] = st.back;
  const row = (a: V3, k: number, b: V3, m: number): V3 => [a[0] * k + b[0] * m, a[1] * k + b[1] * m, a[2] * k + b[2] * m];
  return { ...st, back: [row(bx, c, by, s), row(by, c, bx, -s), bz] };
}
const stageOf = sceneStage;
/** Which side of him is away from the eye in each view (1 his left, -1 his right): the side the hero and his fight's own facing are toward. */
export const awayOf = (view: SceneView): 1 | -1 => (view === 'front' ? 1 : -1);

/** The stone a pillar throws off as it goes: bits falling from its top, dust in the air by them. */
function grit(st: Stage, from: V3, n: number, seed: number, fall: number, wide: number, t: number): void {
  for (let i = 0; i < n; i++) {
    const h1 = hash(i, seed, 1);
    const h2 = hash(i, seed, 2);
    const h3 = (hash(i, seed, 3) + t * 1.7) % 1;
    const p: V3 = [from[0] + (h1 - 0.5) * wide, from[1] + (h2 - 0.5) * wide, Math.max(1, from[2] - h3 * h3 * fall)];
    const [x, y] = st.at(p);
    const s = h1 > 0.86 ? 4 : h1 > 0.6 ? 3 : 2;
    const c = h2 > 0.6 ? STONE[4] : h2 > 0.3 ? STONE[3] : '#a89c9c';
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) if (s < 3 || (a + b > 0 && a + b < 2 * s - 2)) st.over.set(Math.round(x) + a, Math.round(y) + b, b === s - 1 ? STONE[2] : c);
  }
}

/** A PILLAR STANDING, or leaning as he hauls on it. Painted round its own foot (its canvas's floor point is its middle on the floor). */
export function paintPillar(side: 'L' | 'R', l: Lean, view: SceneView, can: Can = PILLAR_CANVAS): Px {
  const st = stageOf(view, can);
  const at = PILLAR_AT[side];
  const here = (p: V3): V3 => {
    const q = leant(side, l, p);
    return [q[0] - at[0], q[1] - at[1], q[2]];
  };
  /** The ways of it at a height: up it, to its front, to its side. */
  const ways = (z: number): readonly [V3, V3, V3] => [norm(sub(here([0, 0, z + 2]), here([0, 0, z]))), norm(sub(here([10, 0, z]), here([0, 0, z]))), norm(sub(here([0, 10, z]), here([0, 0, z])))];
  const { r } = PILLAR;
  const seed = side === 'L' ? 11 : 47;
  const F = PILLAR.footHalf;
  // (its foot stays where it is)
  block(st.part([0, 0, 0]), st, can, [0, 0, PILLAR.foot / 2], [[F, 0, 0], [0, F, 0], [0, 0, PILLAR.foot / 2]], blockTex(seed + 1, [F, F, PILLAR.foot / 2]));
  for (let i = 0; i < PILLAR.drums; i++) {
    const h = PILLAR.drum / 2;
    const c = here([0, 0, PILLAR.foot + h + i * PILLAR.drum + (l.crack && i > 0 ? l.crack * 1.2 : 0)]);
    const [up, ex] = ways(PILLAR.foot + h + i * PILLAR.drum);
    drum(st.part(c), st, can, c, up, r - (i % 2) * 0.5, h, drumTex(h, r, seed + 7 * i, Math.max(0, Math.min(1, l.crack * 1.7 - i * 0.22)) * (i === 0 || i === 3 ? 1 : 0.7)), ex);
  }
  for (const z of [PILLAR.foot + PILLAR.drum * 1.0, RING_UP - l.slip]) {
    const c = here([0, 0, z]);
    const [up, ex] = ways(z);
    drum(st.part(c), st, can, c, up, r + 1.8, 4.2, bandTex(r), ex);
  }
  const H = PILLAR.capHalf;
  const [up, ex, ey] = ways(PILLAR.tall - PILLAR.cap / 2);
  const cc = here([0, 0, PILLAR.tall - PILLAR.cap / 2]);
  block(st.part(cc), st, can, cc, [mul(ex, H), mul(ey, H), mul(up, PILLAR.cap / 2)], blockTex(seed + 2, [H, H, PILLAR.cap / 2]));
  // THE RING: an eye bolted on the band, a heavy ring through it, pulled the way the chain pulls
  {
    const ring = ringOf(side, l);
    const c: V3 = [ring[0] - at[0], ring[1] - at[1], ring[2]];
    const w = norm(sub(c, here([0, 0, RING_UP - l.slip])));
    const sh = st.part(add(c, mul(st.eye, 3)));
    const bolt = here(add([0, 0, RING_UP - l.slip], mul(RING_WAY[side], r + 1.5)));
    drum(sh, st, can, bolt, w, 3.4, 1.8, bandTex(4), ex);
    const across = norm(cross(w, st.eye));
    const updown = norm(cross(across, st.eye));
    for (let k = 0; k < 40; k++) {
      const a = (k / 40) * Math.PI * 2;
      const p = add(c, add(mul(across, Math.cos(a) * 5.4), mul(updown, Math.sin(a) * 5.4)));
      const [x, y] = st.at(p);
      for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) sh.put(Math.round(x) + dx, Math.round(y) + dy, Math.sin(a) < -0.2 ? IRONS[4] : IRONS[2 + (dy ? 0 : 1)], st.near(p) + 3);
    }
  }
  if (l.crack > 0) {
    grit(st, here([4, 0, PILLAR.tall]), Math.round(46 * l.crack), seed, 150, 62, l.t);
    grit(st, here([12, 0, MID]), Math.round(26 * l.crack), seed + 3, 90, 40, l.t);
    grit(st, here([8, 0, PILLAR.foot + 16]), Math.round(34 * l.crack), seed + 5, 26, 74, l.t);
  }
  return st.whole(null);
}

/** A SLAB lying on the floor: a broken-edged plate round `c` (its corners `pts`, from its middle), `t` thick: its sides, then its face. */
function slab(sh: Sheet, st: Stage, c: V3, pts: readonly (readonly [number, number])[], t: number, seed: number): void {
  const R = Math.max(...pts.map((q) => Math.hypot(q[0], q[1])));
  const inside = (x: number, y: number): number => {
    let least = Infinity;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      least = Math.min(least, ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / l);
    }
    return least;
  };
  const up = toneAt(st, [0, 0, 1]);
  for (let z = 0; z <= t + 1e-6; z += 0.5) {
    const face = z + 0.5 > t;
    for (let a = -R; a <= R; a += 0.45) {
      for (let b = -R; b <= R; b += 0.45) {
        const e = inside(a, b);
        if (e < 0) continue;
        const p: V3 = [c[0] + a, c[1] + b, c[2] + z];
        const [x, y] = st.at(p);
        sh.put(Math.floor(x), Math.floor(y), face ? (e < 0.9 ? STONE[4] : stone(up, a, b, seed, 0.12)) : STONE[1], st.near(p));
      }
    }
  }
}

// ---------------------------------------------------------------------------------------------
// THEY COME DOWN BEHIND HIM: each pillar comes apart at its joints, and each drum of it falls on its own from where the haul left it to
// where it comes to lie, at his heels and out to that side; struck, it hops once and lies. `t`, seconds from when they go.

/** How each piece falls: the five drums from the foot up, then the cap's two halves: where it lies (forward of its foot, out to its side), which way it lies round (degrees from forward), when it strikes. */
const LANDS: ReadonlyArray<{ at: readonly [number, number]; turn: number; t: number }> = [
  { at: [16, 6], turn: 20, t: 0.24 }, { at: [40, 30], turn: 62, t: 0.31 }, { at: [2, 52], turn: -35, t: 0.37 }, { at: [46, 72], turn: 15, t: 0.42 }, { at: [10, 100], turn: 80, t: 0.46 },
  { at: [52, 116], turn: 40, t: 0.5 }, { at: [-16, 84], turn: -20, t: 0.47 },
];
/** The crash: when most of it strikes. */
export const CRASH = 0.44;
const HOP = 0.24;
const smooth = (u: number): number => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };
/** Where each lies, by its pillar: the one on the side away from the eye falls further on, behind him as he stands after his stride; the nearer one stays back, so that nothing of it crosses him. */
const landOf = (view: SceneView, side: 'L' | 'R', i: number): readonly [number, number] => {
  const [x, y] = LANDS[i].at;
  return (side === 'L') === (awayOf(view) === 1) ? [x + 14 + 15 * i, y + 6] : [x - 4, y];
};
/** Where piece `i` is, and the way its length runs, `t` seconds after they go. */
export function pieceAt(view: SceneView, side: 'L' | 'R', i: number, t: number, from: Lean): { c: V3; u: V3 } {
  const at = PILLAR_AT[side];
  const out = side === 'L' ? 1 : -1;
  const h0 = i < 5 ? PILLAR.foot + PILLAR.drum * (i + 0.5) : PILLAR.tall - PILLAR.cap / 2;
  const c0 = leant(side, from, [i === 5 ? 10 : i === 6 ? -10 : 0, 0, h0]);
  const u0 = norm(sub(leant(side, from, [0, 0, h0 + 2]), leant(side, from, [0, 0, h0])));
  const L = LANDS[i];
  const z1 = i < 5 ? PILLAR.r : 9;
  const to = landOf(view, side, i);
  const c1: V3 = [at[0] + to[0], at[1] + out * to[1], z1];
  const D = Math.PI / 180;
  const u1: V3 = [Math.cos(L.turn * D), out * Math.sin(L.turn * D), 0];
  const k = Math.max(0, Math.min(1, t / L.t));
  // (it leans away first, then drops: slow, then as a stone falls)
  const along = k * k * (1.6 - 0.6 * k);
  let z = c0[2] + (z1 - c0[2]) * k * k;
  let u = norm(add(mul(u0, 1 - smooth(k * 1.05)), mul(add(u1, [0, 0, 0.35 * (1 - k)]), smooth(k * 1.05))), [1, 0, 0]);
  let more = 0;
  if (t > L.t) {
    const b = Math.min(1, (t - L.t) / HOP);
    z += 15 * 4 * b * (1 - b);
    more = 9 * smooth(b);
    u = norm(add(u, [0, 0, 0.5 * 4 * b * (1 - b) * (i % 2 ? 1 : -1)]));
  }
  return { c: [c0[0] + (c1[0] - c0[0]) * along + more * 0.3, c0[1] + (c1[1] - c0[1]) * along + out * more, z], u };
}
/** THEM COMING DOWN, `t` seconds after they go; stones thrown up where each piece strikes. */
export function paintFall(side: 'L' | 'R', t: number, from: Lean, view: SceneView, can: Can = PILLAR_CANVAS): Px {
  const st = stageOf(view, can);
  const at = PILLAR_AT[side];
  const seed = side === 'L' ? 11 : 47;
  const F = PILLAR.footHalf;
  const { r } = PILLAR;
  block(st.part([0, 0, 0]), st, can, [0, 0, PILLAR.foot / 2], [[F, 0, 0], [0, F, 0], [0, 0, PILLAR.foot / 2]], blockTex(seed + 1, [F, F, PILLAR.foot / 2]));
  LANDS.forEach((L, i) => {
    const p = pieceAt(view, side, i, t, from);
    const c: V3 = [p.c[0] - at[0], p.c[1] - at[1], p.c[2]];
    if (i < 5) {
      const h = PILLAR.drum / 2;
      drum(st.part(c), st, can, c, p.u, r - (i % 2) * 0.5, h, drumTex(h, r, seed + 7 * i, t > L.t ? 0.75 : i === 0 || i === 3 ? 1 : 0.4, true), [0, 0.2, 1]);
      if (i === 1 || i === 4) drum(st.part(c), st, can, add(c, mul(p.u, i === 1 ? -h + 5 : h - 6 - from.slip)), p.u, r + 1.8, 4.2, bandTex(r), [0, 0.2, 1]);
    } else {
      const e = norm(cross(p.u, [0.2, 0.1, 1]));
      block(st.part(c), st, can, c, [mul(p.u, PILLAR.cap / 2), mul(e, PILLAR.capHalf * 0.9), mul(cross(p.u, e), 10)], blockTex(seed + i, [PILLAR.cap / 2, PILLAR.capHalf * 0.9, 10]));
    }
    // (what it knocks up: stones flung from under it, up and out, and down again)
    const a = t - L.t;
    if (a <= 0 || a > 0.75) return;
    const out = side === 'L' ? 1 : -1;
    for (let k = 0; k < 9; k++) {
      const h1 = hash(i * 20 + k, seed, 31);
      const h2 = hash(i * 20 + k, seed, 32);
      const h3 = hash(i * 20 + k, seed, 33);
      const z = 6 + (90 + 210 * h3) * a - 420 * a * a;
      if (z < 1) continue;
      const q: V3 = [c[0] + (h1 - 0.75) * 120 * a, c[1] + (h2 - 0.3) * out * 150 * a, z];
      const s = 1.4 + 3.4 * h1 * h1;
      const w = norm([Math.cos(a * 9 + k), Math.sin(a * 9 + k), h2]);
      const y = norm(cross(w, [h1, 0.3, 1]));
      block(st.part(q), st, can, q, [mul(w, s * 1.3), mul(y, s), mul(cross(w, y), s * 0.8)], blockTex(seed + k, [s * 1.3, s, s * 0.8]));
    }
  });
  return st.whole(null);
}
/** WHAT IS LEFT when the dust has gone: slabs and shards of it lying low and flat behind him, nothing standing: walked over. */
export function paintRubble(side: 'L' | 'R', view: SceneView, can: Can = PILLAR_CANVAS): Px {
  const st = stageOf(view, can);
  const seed = side === 'L' ? 11 : 47;
  const out = side === 'L' ? 1 : -1;
  for (let i = 0; i < 62; i++) {
    const h1 = hash(i, seed, 81);
    const h2 = hash(i, seed, 82);
    const h3 = hash(i, seed, 83);
    const big = i < 17;
    const L = landOf(view, side, i % 7);
    const c: V3 = [L[0] + (h1 - 0.5) * (big ? 26 : 74), out * (L[1] + (h2 - 0.5) * (big ? 26 : 84)), 0];
    const s = big ? 7 + 7 * h3 : 1.6 + 4 * h3 * h3;
    const n = 5 + Math.floor(hash(i, seed, 84) * 3);
    const w0 = hash(i, seed, 85) * 6.28;
    const pts = Array.from({ length: n }, (_, k) => {
      const w = w0 + ((k + 0.5 * hash(i * 9 + k, seed, 86)) / n) * Math.PI * 2;
      const r = s * (0.62 + 0.5 * hash(i * 9 + k, seed, 87));
      return [Math.cos(w) * r * 1.2, Math.sin(w) * r * 0.9] as const;
    });
    slab(st.part(c), st, c, pts, big ? 3 + 3 * h1 : 1.5 + h3, seed + i);
  }
  return st.whole(null);
}

/** Round his place on the floor: what the dust is painted on. */
export const DUST_CANVAS = { w: 860, h: 440, ax: 430, ay: 320 } as const;
/** Dust, as stone gives it off: from its dark foot to where the light is on it; and its under side where the hall's fires light it. */
const DUST = ['#2b2732', '#403a46', '#5a525d', '#777077', '#968c8f'] as const;
const WARM = ['#3a2a2c', '#4d363a', '#6d4a40', '#8f6246', '#b07f55'] as const;
/** How long the dust is in the air. */
export const DUST_LONG = 1.9;
/** When, under it, the fallen drums give way to what is left of them. */
export const BROKEN = 1.0;
/** THE WALL OF DUST behind him from one side of the picture to the other, `t` seconds after they go: up at the crash, over his height, hanging, thinning from its edges; one cloud, never before him. `near`: what boils up low
 * over the fallen drums themselves, before them and still behind him: under it they are broken to what is left (paintRubble, laid at BROKEN). */
export function paintDust(t: number, view: SceneView, near: boolean, can: Can = DUST_CANVAS): Px {
  const st = stageOf(view, can);
  const all: { x: number; y: number; r: number; base: number }[] = [];
  if (near) {
    for (let i = 0; i < 70; i++) {
      const h1 = hash(i, 7, 91);
      const h2 = hash(i, 7, 92);
      const h3 = hash(i, 7, 93);
      const side = i % 2 ? 'L' : 'R';
      const n = (i >> 1) % 7;
      const L = { t: LANDS[n].t, at: landOf(view, side, n) };
      const a = t - L.t - 0.12 * h3;
      if (a <= 0) continue;
      const up = 1 - Math.exp(-a * 4.5);
      const foot = PILLAR_AT[side];
      const p: V3 = [foot[0] + L.at[0] + 12 + (h1 - 0.5) * 40 * up, foot[1] + (side === 'L' ? 1 : -1) * (L.at[1] + (h2 - 0.4) * 60 * up), 4 + 44 * h3 * up];
      const [x, y] = st.at(p);
      all.push({ x, y, r: (6 + 15 * up) * (1 - 0.25 * h3), base: st.at([p[0], p[1], 0])[1] });
    }
  } else for (let i = 0; i < 96; i++) {
    const h1 = hash(i, 5, 91);
    const h2 = hash(i, 5, 92);
    const h3 = hash(i, 5, 93);
    const wide = (h1 - 0.5) * 2;
    const born = 0.2 + 0.2 * Math.abs(wide) + 0.1 * h2;
    const a = t - born;
    if (a <= 0) continue;
    const up = 1 - Math.exp(-a * 6.5);
    // (a wall across the picture, behind the pillars and behind where he comes to stand: along it, and back from the eye)
    const g = awayOf(view);
    const along = wide * (125 + 85 * up);
    const deep = 14 + 34 * (1 - h2) + 14 * up;
    const p: V3 = [14 + 0.707 * along - 0.707 * deep, g * (18 + 0.707 * along + 0.707 * deep), 5 + h3 * 122 * up * (1 - 0.25 * Math.abs(wide)) + 10 * a];
    const r = (9 + 15 * up + 7 * h2) * (1 - 0.3 * h3);
    const [x, y] = st.at(p);
    all.push({ x, y, r, base: st.at([p[0], p[1], 0])[1] });
  }
  const F = near ? smooth((t - 1.05) / 0.75) : smooth((t - 0.95) / 0.95);
  const H = new Float32Array(can.w * can.h);
  const low = new Float32Array(can.w * can.h);
  for (const q of all) {
    const R = q.r * 1.25;
    for (let y = Math.max(0, Math.floor(q.y - R)); y <= Math.min(can.h - 1, q.y + R); y++) {
      for (let x = Math.max(0, Math.floor(q.x - R)); x <= Math.min(can.w - 1, q.x + R); x++) {
        const d = Math.hypot(x + 0.5 - q.x, (y + 0.5 - q.y) / 0.84) / R + (noise(x / 9, y / 8, 7) - 0.5) * 0.42 + (noise(x / 3.5, y / 3.5, 8) - 0.5) * 0.1;
        if (d >= 1) continue;
        const h = q.r * (1 - d * d);
        const k = y * can.w + x;
        if (h > H[k]) low[k] = q.base - y;
        H[k] = Math.max(H[k], h) + 0.28 * Math.min(H[k], h);
      }
    }
  }
  for (let y = 3; y < can.h - 3; y++) {
    for (let x = 3; x < can.w - 3; x++) {
      const k = y * can.w + x;
      const h = H[k];
      if (h <= 0.6) continue;
      // (its edge breaks up into grains)
      if (h < 3.2 && (x + y) % 2) continue;
      // (it goes in rags, not in balls: worn through, thin places first)
      if (F > 0 && 0.62 * noise(x / 13, y / 9, 21) + 0.23 * noise(x / 4, y / 3, 22) + 0.15 * hash(x & 3, y & 3, 23) + Math.min(0.12, h / 120) < F * 1.02) continue;
      const gx = (H[k + 3] - H[k - 3]) / 6;
      const gy = (H[k + 3 * can.w] - H[k - 3 * can.w]) / 6;
      const n = Math.sqrt(1 + gx * gx + gy * gy);
      const l = (0.5 * gx + 0.75 * gy + 0.34) / n + Math.min(0.22, h / 90) - 0.1;
      const tone = l > 0.74 ? 4 : l > 0.44 ? 3 : l > 0.12 ? 2 : l > -0.22 ? 1 : 0;
      // (the fires under it: on what faces down, the lower the more)
      const fire = -0.8 * gy / n - 0.02 - low[k] / 70 + (noise(x / 46, 3, 12) - 0.5) * 0.7;
      st.over.set(x, y, fire > 0.12 ? WARM[Math.min(4, Math.max(1, Math.round(1 + fire * 3)))] : DUST[tone]);
    }
  }
  return st.whole(null);
}
