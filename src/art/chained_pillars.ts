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
export const PILLAR = { r: 17, foot: 12, footHalf: 23, drum: 31, drums: 4, cap: 13, capHalf: 20, tall: 12 + 31 * 4 + 13 } as const;
/** How high the band with the ring is. */
export const RING_UP = 135;
/** Where each pillar's middle is, from his place on the floor (x toward the gate, y to his left). */
export const PILLAR_AT: Readonly<Record<'L' | 'R', readonly [number, number]>> = { L: [-30, 146], R: [-30, -146] };
/** The way each ring stands off its pillar: toward him and toward the gate. */
const RING_WAY: Readonly<Record<'L' | 'R', V3>> = { L: norm([0.75, -0.66, 0]), R: norm([0.66, 0.75, 0]) };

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

/** How a pillar stands: leaned `fwd` degrees toward the gate and `inw` toward him, about its foot; `crack` 0..1 broken at the foot. */
export interface Lean { fwd: number; inw: number; crack: number }
/** A point of a pillar as it leans (from his place on the floor). */
export function leant(side: 'L' | 'R', l: Lean, p: V3): V3 {
  const D = Math.PI / 180;
  const at = PILLAR_AT[side];
  const sgn = side === 'L' ? -1 : 1;
  const z0 = PILLAR.foot;
  const [x, y, z] = [p[0], p[1], p[2] - z0];
  const cf = Math.cos(l.fwd * D);
  const sf = Math.sin(l.fwd * D);
  const x1 = x * cf + z * sf;
  const z1 = -x * sf + z * cf;
  const ci = Math.cos(l.inw * D);
  const si = Math.sin(l.inw * D) * sgn;
  return [at[0] + x1, at[1] + y * ci + z1 * si, z0 + -y * si + z1 * ci];
}
/** Where a pillar's ring is, as it leans: what his chain runs through. */
export const ringOf = (side: 'L' | 'R', l: Lean): V3 => leant(side, l, add([0, 0, RING_UP], mul(RING_WAY[side], PILLAR.r + 4.5)));

/**
 * WHAT THE EYE SEES THE SCENE FROM: his front (the game's own side of him as he faces the gate), the whole of it, him and his pillars, turned
 * SCENE_TURN degrees more toward the eye, so that the two pillars stand apart across the screen with him between them and not one up behind the
 * other. `mirror`: the hall whose gate is to the left of the screen (floor3v4_n2): the same from his other front.
 */
export const SCENE_TURN = 30;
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
/**
 * WHICH WAY THEY FALL: not straight down the picture but round toward the gate, where the hero stands: SCENE_TURN degrees to the side of him
 * that is away from the eye, which is his fight's own way of facing. `awayOf`: that side of him in each view (1 his left, -1 his right).
 */
export const awayOf = (view: SceneView): 1 | -1 => (view === 'front' ? 1 : -1);
const fallWay = (view: SceneView): number => (awayOf(view) * SCENE_TURN * Math.PI) / 180;
/** How far the nearer one, which stands further back from the gate as he is turned, skids on as it breaks. */
const SKID = 40;
const skidOf = (view: SceneView, side: 'L' | 'R'): number => ((side === 'L') === (awayOf(view) === 1) ? 0 : SKID);
const roundTo = (view: SceneView, p: V3): V3 => {
  const a = fallWay(view);
  return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a), p[2]];
};

/** The stone a pillar throws off as it goes: bits falling from its top, dust in the air by them. */
function grit(st: Stage, from: V3, n: number, seed: number, fall: number, wide: number): void {
  for (let i = 0; i < n; i++) {
    const h1 = hash(i, seed, 1);
    const h2 = hash(i, seed, 2);
    const h3 = hash(i, seed, 3);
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
  const up = norm(sub(here([0, 0, 50]), here([0, 0, 20])));
  const ex = norm(sub(here([10, 0, 30]), here([0, 0, 30])));
  const ey = norm(sub(here([0, 10, 30]), here([0, 0, 30])));
  const { r } = PILLAR;
  const seed = side === 'L' ? 11 : 47;
  const F = PILLAR.footHalf;
  // (its foot stays where it is)
  block(st.part([0, 0, 0]), st, can, [0, 0, PILLAR.foot / 2], [[F, 0, 0], [0, F, 0], [0, 0, PILLAR.foot / 2]], blockTex(seed + 1, [F, F, PILLAR.foot / 2]));
  for (let i = 0; i < PILLAR.drums; i++) {
    const h = PILLAR.drum / 2;
    const c = here([0, 0, PILLAR.foot + h + i * PILLAR.drum + (l.crack && i > 0 ? l.crack * 1.2 : 0)]);
    drum(st.part(c), st, can, c, up, r - (i % 2) * 0.5, h, drumTex(h, r, seed + 7 * i, i === 0 ? l.crack : i === 1 ? l.crack * 0.35 : 0), ex);
  }
  for (const z of [PILLAR.foot + PILLAR.drum * 1.0, RING_UP]) {
    const c = here([0, 0, z]);
    drum(st.part(c), st, can, c, up, r + 1.8, 4.2, bandTex(r), ex);
  }
  const H = PILLAR.capHalf;
  const cc = here([0, 0, PILLAR.tall - PILLAR.cap / 2]);
  block(st.part(cc), st, can, cc, [mul(ex, H), mul(ey, H), mul(up, PILLAR.cap / 2)], blockTex(seed + 2, [H, H, PILLAR.cap / 2]));
  // THE RING: an eye bolted on the band, a heavy ring through it, pulled the way the chain pulls
  {
    const ring = ringOf(side, l);
    const c: V3 = [ring[0] - at[0], ring[1] - at[1], ring[2]];
    const w = norm(sub(c, here([0, 0, RING_UP])));
    const sh = st.part(add(c, mul(st.eye, 3)));
    const bolt = here(add([0, 0, RING_UP], mul(RING_WAY[side], r + 1.5)));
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
    grit(st, here([4, 0, PILLAR.tall]), Math.round(46 * l.crack), seed, 150, 62);
    grit(st, here([8, 0, PILLAR.foot + 16]), Math.round(34 * l.crack), seed + 5, 26, 74);
  }
  return st.whole(null);
}

/** A PILLAR BURSTING ON THE FLOOR: its drums broken off each other along the way it fell (`way`, degrees from the way to the gate, toward his middle), its cap in pieces, stone thrown up. */
export function paintBurst(side: 'L' | 'R', view: SceneView, can: Can = PILLAR_CANVAS): Px {
  const st = stageOf(view, can);
  const sgn = side === 'L' ? -1 : 1;
  const seed = side === 'L' ? 11 : 47;
  const D = Math.PI / 180;
  const a0 = fallWay(view);
  const go: V3 = [Math.cos(a0), Math.sin(a0), 0];
  const F = PILLAR.footHalf;
  // (its foot split, tipped up behind it)
  const tip = norm([0.93, 0, 0.36]);
  block(st.part([0, 0, 6]), st, can, [-4, 0, 9], [mul(roundTo(view, tip), F), roundTo(view, [0, F * 0.96, 0]), mul(roundTo(view, norm([-0.36, 0, 0.93])), PILLAR.foot / 2)], blockTex(seed + 1, [F, F * 0.96, PILLAR.foot / 2]));
  const r = PILLAR.r;
  // each drum: how far along, how far aside, how high, its way (round from the fall's, up)
  const lie: ReadonlyArray<readonly [number, number, number, number, number]> = [[30, 0, r + 1, 4, 14], [66, 2 * sgn, r, -9, -3], [103, -5 * sgn, r + 3, 15, 9], [142, 6 * sgn, r + 9, -26, 24]];
  const on = skidOf(view, side);
  lie.forEach(([d0, s, z, turn, el], i) => {
    const d = d0 + (on * (i + 1)) / 4;
    const w = a0 + turn * D * sgn;
    const u = norm([Math.cos(w) * Math.cos(el * D), Math.sin(w) * Math.cos(el * D), Math.sin(el * D)]);
    const c: V3 = [go[0] * d - go[1] * s, go[1] * d + go[0] * s, z];
    const h = PILLAR.drum / 2 - (i === 3 ? 2 : 0);
    drum(st.part(c), st, can, c, u, r, h, drumTex(h, r, seed + 7 * i, 0.5 + 0.2 * (i % 2), true), [0, 0, 1]);
    if (i === 1 || i === 3) drum(st.part(c), st, can, add(c, mul(u, i === 1 ? -h + 5 : 0)), u, r + 1.8, 4.2, bandTex(r), [0, 0, 1]);
  });
  // its cap in three, the stone thrown up and out
  for (let i = 0; i < 11; i++) {
    const h1 = hash(i, seed, 71);
    const h2 = hash(i, seed, 72);
    const h3 = hash(i, seed, 73);
    const s = i < 3 ? 9 - i : 1.8 + 2.6 * h2;
    const far = on + (i < 3 ? 166 + i * 11 : 120 + 80 * h1);
    const c: V3 = [go[0] * far - go[1] * (h2 - 0.5) * 60, go[1] * far + (h2 - 0.5) * 66, i < 3 ? 12 + i * 11 : 22 + 62 * h3];
    const x = norm([h1 - 0.5, h2 - 0.5, h3 - 0.3]);
    const y = norm(cross(x, [h3, h1, 0.6]));
    block(st.part(c), st, can, c, [mul(x, s * 1.3), mul(y, s), mul(cross(x, y), s * 0.8)], blockTex(seed + i, [s * 1.3, s, s * 0.8]));
  }
  grit(st, [go[0] * (130 + on), go[1] * (130 + on), 90], 90, seed + 9, 88, 170);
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
/** WHAT IS LEFT: slabs and shards of it lying low and flat where it fell, nothing standing: walked over. */
export function paintRubble(side: 'L' | 'R', view: SceneView, can: Can = PILLAR_CANVAS): Px {
  const st = stageOf(view, can);
  const seed = side === 'L' ? 11 : 47;
  const lay = (i: number, d: number, off: number, s: number, t: number): void => {
    const n = 5 + Math.floor(hash(i, seed, 84) * 3);
    const w0 = hash(i, seed, 85) * 6.28;
    const at = roundTo(view, [d, off, 0]);
    const pts = Array.from({ length: n }, (_, k) => {
      const w = w0 + ((k + 0.5 * hash(i * 9 + k, seed, 86)) / n) * Math.PI * 2;
      const r = s * (0.62 + 0.5 * hash(i * 9 + k, seed, 87));
      return [Math.cos(w) * r * 1.2, Math.sin(w) * r * 0.9] as const;
    });
    slab(st.part(at), st, at, pts, t, seed + i);
  };
  // (thick where it fell, thinning out from there)
  for (let i = 0; i < 64; i++) {
    const h1 = hash(i, seed, 81);
    const h2 = hash(i, seed, 82) - 0.5;
    const h3 = hash(i, seed, 83);
    if (i < 13) lay(i, -10 + i * (14 + skidOf(view, side) / 13) + 10 * (h3 - 0.5), h2 * 36, 8 + 7 * h3, 3 + 3 * h1);
    else lay(i, -24 + (225 + skidOf(view, side)) * h1, h2 * Math.abs(h2) * 4 * 58, 1.6 + 4 * h3 * h3, 1.5 + h3);
  }
  return st.whole(null);
}

export const FLOOR_CANVAS = { w: 800, h: 460, ax: 300, ay: 190 } as const;

/** THE FLOOR CRACKED where they came down: dark splits run out from under each, their lit lips; flat on the floor. */
export function paintCracks(view: SceneView, can: Can = FLOOR_CANVAS): Px {
  const st = stageOf(view, can);
  const line = (from: V3, way: number, long: number, wide: number, seed: number, deep: number): void => {
    let p = from;
    let w = way;
    const n = Math.round(long / 6);
    for (let i = 0; i < n; i++) {
      w = way + (hash(i, seed, 5) - 0.5) * 1.5;
      const q = add(p, [Math.cos(w) * 6, Math.sin(w) * 6, 0]);
      const k = wide * (1 - i / n);
      for (let j = 0; j < 14; j++) {
        const [x, y] = st.at(add(p, mul(sub(q, p), j / 14)));
        const r = Math.max(1, Math.round(k * 0.7));
        for (let a = 0; a < r * 2; a++) for (let b = 0; b < r; b++) st.over.set(Math.round(x) - r + a, Math.round(y) + b, SEAM);
        for (let a = 0; a < r * 2; a++) if (!st.over.has(Math.round(x) - r + a, Math.round(y) + r)) st.over.set(Math.round(x) - r + a, Math.round(y) + r, STONE[4]);
      }
      if (deep > 0 && i > 0 && hash(i, seed, 6) > 0.62) line(q, w + (hash(i, seed, 7) > 0.5 ? 0.9 : -0.9), long * 0.4, k * 0.7, seed + i * 3 + 1, deep - 1);
      p = q;
    }
  };
  for (const side of ['L', 'R'] as const) {
    const foot = PILLAR_AT[side];
    const y = foot[1];
    const head = add([foot[0], y, 0], roundTo(view, [150 + skidOf(view, side), 0, 0]));
    for (let k = 0; k < 7; k++) line(head, fallWay(view) - 1.6 + k * 0.52 + (side === 'L' ? 0.2 : -0.2), 74 + 44 * hash(k, y, 3), 3, 100 + k * 17 + (side === 'L' ? 300 : 0), 1);
  }
  return st.whole(null);
}

/** Dust, as stone gives it off: its five tones from its dark foot to where the light is on it. */
const DUST = ['#2b2732', '#403a46', '#5a525d', '#777077', '#968c8f'] as const;
/** THE DUST: a wall of it behind him, and what rolls out low from the pillars; one cloud lit from the upper left; never over him; `front`, what of it is nearer the eye than he is. */
export function paintDust(view: SceneView, front: boolean, can: Can = FLOOR_CANVAS): Px {
  const st = stageOf(view, can);
  const out = st.over;
  const all: { x: number; y: number; r: number; n: number }[] = [];
  const puff = (p: V3, r: number): void => {
    const [x, y] = st.at(p);
    all.push({ x, y, r, n: st.near([p[0], p[1], 0]) });
  };
  for (let i = 0; i < 84; i++) {
    const h1 = hash(i, 5, 91);
    const h2 = hash(i, 5, 92);
    const h3 = hash(i, 5, 93);
    const which = i % 2 ? 'L' : 'R';
    const foot = PILLAR_AT[which];
    const out0 = which === 'L' ? 1 : -1;
    // (A WALL OF IT BEHIND HIM, from the one pillar's foot round to the other's, so that he stands out against it)
    if (i < 48) puff([-78 - 30 * h2 + 0.0016 * ((h1 - 0.5) * 330) ** 2, (h1 - 0.5) * 330, 4 + h3 * 62], 18 - 6 * h3 + 5 * h2);
    // (and low along the outside of each as it lies, rolling out and away from him)
    else puff(add([foot[0], foot[1], 0], roundTo(view, [10 + (150 + skidOf(view, which)) * h1, out0 * (30 + 30 * h2), 3 + 11 * h3])), 11 + 5 * h2);
  }
  const his = st.near([0, 0, 0]);
  const some = all.filter((q) => (q.n > his) === front);
  if (!some.length) return st.whole(null);
  // (one cloud, not a heap of balls: how far it stands out toward the eye at each pixel, all its puffs run together, and lit by that)
  const H = new Float32Array(can.w * can.h);
  for (const q of some) {
    const R = q.r * 1.25;
    for (let y = Math.max(0, Math.floor(q.y - R)); y <= Math.min(can.h - 1, q.y + R); y++) {
      for (let x = Math.max(0, Math.floor(q.x - R)); x <= Math.min(can.w - 1, q.x + R); x++) {
        const d = Math.hypot(x + 0.5 - q.x, (y + 0.5 - q.y) / 0.84) / R + (noise(x / 9, y / 8, 7) - 0.5) * 0.42 + (noise(x / 3.5, y / 3.5, 8) - 0.5) * 0.1;
        if (d >= 1) continue;
        const h = q.r * (1 - d * d);
        const k = y * can.w + x;
        // (run together where two meet)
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
      const gx = (H[k + 3] - H[k - 3]) / 6;
      const gy = (H[k + 3 * can.w] - H[k - 3 * can.w]) / 6;
      const l = (0.5 * gx + 0.75 * gy + 0.34) / Math.sqrt(1 + gx * gx + gy * gy) + Math.min(0.22, h / 90) - 0.1;
      out.set(x, y, DUST[l > 0.74 ? 4 : l > 0.44 ? 3 : l > 0.12 ? 2 : l > -0.22 ? 1 : 0]);
    }
  }
  return st.whole(null);
}
