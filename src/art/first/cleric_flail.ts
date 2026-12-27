// THE CLERIC'S FLAIL AND HOW SHE IS POSED BEHIND IT (src/art/first: the heroes drawn anew, larger). One rule makes it iron and not a rope or a stick: THE HEAD
// HANGS AT THE WHOLE LENGTH OF ITS CHAIN, ALWAYS. A key says which way the haft points and which way the chain runs from the haft's end; the head is where that
// takes it. While it pulls, the chain is one straight line; where a key says `slack` it bellies, and only there. In a blow the haft leads, the chain comes after
// it, and at the hit fist, haft, chain and head lie in one line; then the head goes past and drags the haft, and her, after it.
import { add, cross, dot, heading, len, lerp3, mul, norm, solve, standing, sub } from '../skeleton';
import type { Bones, Build, Posed, Skeleton, V3 } from '../skeleton';
import { CF_FLAIL, shieldAt } from './cleric_bones';
import type { ShieldAt } from './cleric_bones';

export const FR = 1 / 30;
export const D = Math.PI / 180;
export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
export const soft = (u: number): number => { const v = clamp(u); return v * v * (3 - 2 * v); };
/** From the middle of her fist to the haft's end; the chain; from its last link to the middle of the head; the head's own half (its spikes stand out past it). */
export const HAFT = CF_FLAIL.out, CHAIN = CF_FLAIL.chain, RING = CF_FLAIL.neck, HEAD = CF_FLAIL.iron;
/** From the haft's end to the middle of the head. */
export const OUT = CHAIN + RING;

export type P = Partial<Bones>;
/** (which way: degrees to her left of the way she faces, degrees above level) */
export type Way = readonly [number, number];
export interface Extra {
  /** How much the chain hangs loose: 0 one straight line, 1 the head at three fifths of its length. */
  slack?: number;
  /** Of the chain how much is out (the rest wound round the haft). */
  out?: number;
  /** Her left hand is on the haft too (0 to 1). */
  both?: number;
  /** The shield: which way it faces (degrees to her left of ahead, above level, tipped to her right). */
  sh?: readonly [number, number, number];
  open?: number; heat?: number; s?: number; grown?: number; flare?: number; facets?: number; gust?: number;
}
export interface Key extends Extra { f: number; p: P; h: Way; c: Way }
export interface Raw { q: Bones; h: V3; c: V3; slack: number; out: number; both: number; open: number; heat: number; s: number; grown: number; flare: number; facets: number; gust: number; sh: [number, number, number]; stride?: number }
export interface Move { name: string; how: string; frames: number; loop?: boolean; hit?: number; at(t: number): Raw }

/** What the painter gets (the fields of heroes6/cleric_anew.ts `Pose`, and two more). */
export interface Pose {
  s: Skeleton; q: Bones;
  tip: V3; chain: readonly V3[]; iron: V3; up: V3; turn: number; haft: V3;
  pane: { s: number; grown: number; flare: number; facets: number };
  /** The shield as cleric_bones.ts has it. */
  shield: ShieldAt;
  open: number; heat: number; lag: V3; spun: number; fling: number; veil: V3; both: number; gust: number;
  robe?: { at: number; was: readonly Skeleton[] };
}

const FIELDS = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'faceTurn', 'faceUp', 'faceTilt', 'lhx', 'lhy', 'lhz', 'rhx', 'rhy', 'rhz', 'le', 're', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp', 'out', 'hunch', 'shrug'] as const;
/** One smooth curve through each number of the keys: it never overshoots a key, and what holds still holds still. */
export function curve(T: readonly number[], y: readonly number[]): (t: number) => number {
  const n = T.length;
  if (n === 1) return () => y[0];
  const d = Array.from({ length: n - 1 }, (_, i) => (y[i + 1] - y[i]) / Math.max(1e-9, T[i + 1] - T[i]));
  const m = y.map((_, i) => (i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(d[i]) < 1e-9) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], r = a * a + b * b;
    if (r > 9) { const k = 3 / Math.sqrt(r); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
  }
  return (t) => {
    if (t <= T[0]) return y[0];
    if (t >= T[n - 1]) return y[n - 1];
    let i = 0;
    while (i < n - 2 && t > T[i + 1]) i++;
    const h = T[i + 1] - T[i], u = (t - T[i]) / h;
    return (2 * u ** 3 - 3 * u ** 2 + 1) * y[i] + (u ** 3 - 2 * u ** 2 + u) * h * m[i] + (-2 * u ** 3 + 3 * u ** 2) * y[i + 1] + (u ** 3 - u ** 2) * h * m[i + 1];
  };
}
/** A direction through the keys' directions, round the ball of directions by the short way each time: it goes through every key at speed (what swings does not stop). */
export function turning(T: readonly number[], W: readonly V3[]): (t: number) => V3 {
  const slerp = (a: V3, b: V3, u: number): V3 => {
    const c = clamp(dot(a, b), -1, 1), w = Math.acos(c);
    if (w < 1e-4) return a;
    if (w > Math.PI - 1e-3) return norm(lerp3(a, b, u), a);
    return norm(add(mul(a, Math.sin((1 - u) * w) / Math.sin(w)), mul(b, Math.sin(u * w) / Math.sin(w))));
  };
  const ang = (a: V3, b: V3): number => Math.acos(clamp(dot(a, b), -1, 1));
  return (t) => {
    if (t <= T[0]) return W[0];
    const n = T.length;
    if (t >= T[n - 1]) return W[n - 1];
    let i = 0;
    while (i < n - 2 && t > T[i + 1]) i++;
    const h = T[i + 1] - T[i], u = (t - T[i]) / h, all = ang(W[i], W[i + 1]);
    if (all < 1e-4) return W[i];
    // (how fast it goes round at each end of this stretch: the middle of the two beside it, if it goes on the same way there)
    const rate = (j: number): number => {
      if (j <= 0 || j >= n - 1) return 0;
      const a = ang(W[j - 1], W[j]) / (T[j] - T[j - 1]), b = ang(W[j], W[j + 1]) / (T[j + 1] - T[j]), on = dot(norm(sub(W[j], W[j - 1]), [0, 0, 0]), norm(sub(W[j + 1], W[j]), [0, 0, 0]));
      return Math.max(0, on) * Math.min((a + b) / 2, 3 * Math.min(a, b));
    };
    const m0 = (rate(i) * h) / all, m1 = (rate(i + 1) * h) / all, g = clamp((u ** 3 - 2 * u ** 2 + u) * m0 + (-2 * u ** 3 + 3 * u ** 2) + (u ** 3 - u ** 2) * m1);
    return slerp(W[i], W[i + 1], g);
  };
}

/** How the shield faces as she stands: straight ahead, where she looks (HERO CLERIC, FIGURE: BONES.md). */
export const SH0: readonly [number, number, number] = [0, 0, 0];
export interface Body { B: Build; REST: Bones }
/** A key's hands, whatever they were measured from, both from their own shoulders along the way she faces. */
export function whole(b: Body, k: { p: P }): Record<string, number> {
  const q = { ...b.REST, ...k.p } as Bones, s = solve(b.B, q as Posed), l = sub(s.handL, s.shoulderL), r = sub(s.handR, s.shoulderR);
  return { hunch: 0, shrug: 0, ...q, lhIn: 1, rhIn: 1, lhx: l[0], lhy: l[1], lhz: l[2], rhx: r[0], rhy: r[1], rhz: r[2] } as unknown as Record<string, number>;
}
export function keyed(b: Body, name: string, how: string, keys: readonly Key[], more: Partial<Move> = {}): Move {
  const W = keys.map((k) => whole(b, k)), T = keys.map((k) => k.f), fs = new Map(FIELDS.map((f) => [f, curve(T, W.map((w) => w[f] ?? 0))]));
  const of = (g: (k: Key) => number): ((t: number) => number) => curve(T, keys.map(g));
  const h = turning(T, keys.map((k) => heading(k.h[0], k.h[1]))), c = turning(T, keys.map((k) => heading(k.c[0], k.c[1])));
  const sh = [0, 1, 2].map((i) => curve(T, keys.map((k) => (k.sh ?? SH0)[i])));
  const n = { slack: of((k) => k.slack ?? 0), out: of((k) => k.out ?? 1), both: of((k) => k.both ?? 0), heat: of((k) => k.heat ?? 1), s: of((k) => k.s ?? 1), grown: of((k) => k.grown ?? 0), flare: of((k) => k.flare ?? 0), gust: of((k) => k.gust ?? 0) };
  return {
    name, how, frames: Math.round(T[T.length - 1]) + (more.loop ? 0 : 1), ...more,
    at(t) {
      const f = t / FR, q = { ...b.REST, lhIn: 1, rhIn: 1 } as unknown as Record<string, number>;
      for (const [k, v] of fs) q[k] = v(f);
      let i = 0;
      while (i < keys.length - 1 && f >= keys[i + 1].f - 1e-6) i++;
      // (a foot that goes from one place on the floor to another is lifted; where both have to, one after the other)
      if (i < keys.length - 1) {
        const a = W[i], z = W[i + 1], long = T[i + 1] - T[i], u = (f - T[i]) / long;
        const goes = (['l', 'r'] as const).map((s) => long > 1.5 && Math.min(a[`${s}fz`], z[`${s}fz`]) < 2.5 && Math.hypot(a[`${s}fx`] - z[`${s}fx`], a[`${s}fy`] - z[`${s}fy`]) > 1.4);
        (['l', 'r'] as const).forEach((s, j) => {
          if (!goes[j]) return;
          const both = goes[0] && goes[1], w = both ? clamp(j ? u * 2 - 1 : u * 2) : u, e = soft(w), far = Math.hypot(a[`${s}fx`] - z[`${s}fx`], a[`${s}fy`] - z[`${s}fy`]);
          for (const k of ['fx', 'fy', 'ft', 'fp', 'fz']) q[s + k] = a[s + k] + (z[s + k] - a[s + k]) * e;
          q[`${s}fz`] += Math.min(4.2, 1.4 + far * 0.2) * Math.sin(Math.PI * w);
        });
      }
      return { q: q as unknown as Bones, h: h(f), c: c(f), slack: n.slack(f), out: n.out(f), both: n.both(f), open: keys[i].open ?? 1, heat: n.heat(f), s: n.s(f), grown: n.grown(f), flare: n.flare(f), facets: keys[i].facets ?? 4, gust: n.gust(f), sh: [sh[0](f), sh[1](f), sh[2](f)] };
    },
  };
}

/** A FOOT THAT IS MEANT TO BE ON THE FLOOR IS ON IT: where the hips have gone further than the leg is long, its toe is drawn after them along the floor, not lifted off it. */
function feetDown(B: Build, q: Bones): Bones {
  const s = solve(B, q as Posed), o = { ...q } as unknown as Record<string, number>, max = (B.shank + B.thigh) * 0.996;
  for (const [n, S, hip] of [['l', 'L', s.hipL], ['r', 'R', s.hipR]] as const) {
    const toes = o[`${n}fp`], on = toes > 0 ? B.ball * Math.sin(toes * D) + B.ankle * (Math.cos(toes * D) - 1) : 0;
    if (o[`${n}fz`] - on > 0.8) continue;
    const x = o[`${n}fx`], y = (S === 'L' ? B.stance : -B.stance) + o[`${n}fy`], z = B.ankle + o[`${n}fz`], dx = x - hip[0], dy = y - hip[1], dz = z - hip[2], flat = Math.hypot(dx, dy), can = Math.sqrt(Math.max(0, max * max - dz * dz));
    if (flat <= can || flat < 1e-3) continue;
    o[`${n}fx`] += dx * (can / flat - 1); o[`${n}fy`] += dy * (can / flat - 1);
  }
  return o as unknown as Bones;
}
/** Her bones at a moment, her left hand on the haft where the move has it there. */
export function bonesOf(b: Body, r: Raw): { s: Skeleton; q: Bones } {
  const el = Math.asin(clamp(r.h[2], -1, 1)) / D, az = Math.atan2(r.h[1], r.h[0]) / D, q0 = feetDown(b.B, { ...r.q, wAz: az, wEl: el } as Bones);
  let s = solve(b.B, q0 as Posed);
  if (r.both < 0.02) return { s, q: q0 };
  // (under the right one, toward the butt)
  const to = lerp3(s.handL, add(s.handR, mul(r.h, -6.8)), soft(r.both)), q = { ...q0, lhIn: 2 as const, lhx: to[0], lhy: to[1], lhz: to[2] };
  s = solve(b.B, q as Posed);
  return { s, q };
}
/** The haft's end, the chain and the head, from her fist and the two ways. */
export function flailAt(s: Skeleton, r: Raw, v: V3 = [0, 0, 0]): { tip: V3; chain: V3[]; iron: V3; up: V3; haft: V3 } {
  const long = CHAIN * r.out, slack = clamp(r.slack), tip = add(s.handR, mul(r.h, HAFT));
  let iron = add(tip, mul(r.c, long * (1 - 0.42 * slack) + RING));
  if (iron[2] < HEAD) iron = [iron[0], iron[1], HEAD];
  const pull = norm(sub(tip, iron), [0, 0, 1]), up = norm(add(pull, [0, 0, slack * 1.1]), pull), ringAt = add(iron, mul(up, RING - 0.8));
  const chord = len(sub(ringAt, tip)), sag = 0.72 * Math.sqrt(Math.max(0, (long + 0.8) ** 2 - chord * chord)) / 1.6 * (slack > 0.02 || chord < long - 1 ? 1 : 0);
  // (what is loose falls, and stays behind the way the head goes)
  const sp = len(v), belly = mul(norm(add([0, 0, -1], mul(v, sp > 0.5 ? -0.08 : 0)), [0, 0, -1]), sag), N = 10;
  const chain = Array.from({ length: N + 1 }, (_, i): V3 => { const u = i / N, p = add(lerp3(tip, ringAt, u), mul(belly, 4 * u * (1 - u))); return p[2] < 1 ? [p[0], p[1], 1] : p; });
  return { tip, chain, iron, up, haft: r.h };
}
export function poseOf(b: Body, m: Move, t: number): Pose {
  const all = m.frames * FR, wrap = (u: number): number => (m.loop ? ((u % all) + all) % all : clamp(u, 0, all)), was = (n: number): Raw => m.at(wrap(t - n * FR));
  const now = was(0), { s, q } = bonesOf(b, now), p2 = was(2.2), s2 = bonesOf(b, p2).s, b1 = was(1), f1 = flailAt(bonesOf(b, b1).s, b1), v = sub(flailAt(s, now).iron, f1.iron);
  let turned = now.q.yaw - p2.q.yaw;
  if (m.loop) turned -= Math.round(turned / 360) * 360;
  const lag = mul(sub(s.pelvis, s2.pelvis), -0.7), g = now.gust, veil = add(mul(sub(s.head, s2.head), -0.9), [-g, 0, g * 0.3]);
  return {
    s, q, ...flailAt(s, now, v), turn: 24, pane: { s: clamp(now.s * (1 - now.both)), grown: clamp(now.grown), flare: clamp(now.flare), facets: now.facets }, shield: shieldAt(s, now.sh[0], now.sh[1], now.sh[2]), open: now.both > 0.5 ? 0 : now.open, heat: now.heat, both: now.both, gust: g,
    lag: [lag[0] - g * 0.5, lag[1], clamp(lag[2], -3, 4.5)], spun: clamp(-turned * 0.5, -36, 36), fling: clamp(Math.abs(turned) * 0.07 + Math.max(0, s2.pelvis[2] - s.pelvis[2]) * 0.3, 0, 5), veil: len(veil) > 14 + g ? mul(veil, (14 + g) / len(veil)) : veil,
    ...(now.stride === undefined ? {} : { robe: { at: now.stride, was: [s, ...[1, 2, 3, 4].map((n) => bonesOf(b, was(n)).s)] } }),
  };
}
void cross; void standing;
