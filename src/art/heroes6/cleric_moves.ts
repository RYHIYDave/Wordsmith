// HOW THE CLERIC MOVES: iron the weight of a child on three arm-lengths of chain, and a woman who throws her whole body against it. She is never where the
// iron is: it goes one way and she hangs the other. Every blow starts in her back foot; the iron comes last and goes furthest, and never stops: each of the
// three swings of her tap begins where the one before it has carried it.
//   ONE    round and across at the chain's whole length, she hung out against it
//   TWO    the chain caught on her left elbow and sent back the other way, low, at the knees
//   THREE  once round the back of her neck and out over her shoulder, straight, like a spear, and she behind it
// A key says her bones (art/skeleton.ts) and where the iron is: round her (`az`, degrees to her left of the way she faces), how far out, how high. Painted
// by cleric_anew.ts.
import { bonesAt, solve, standing, add, cross, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { Bones, Posed, Skeleton, V3 } from '../skeleton';
import { CLERIC as B } from './cleric_anew';
import type { Pose } from './cleric_anew';

export const FR = 1 / 30;
const D = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const cosd = (a: number): number => Math.cos(a * D), sind = (a: number): number => Math.sin(a * D);
export const onToes = (deg: number): number => (deg > 0 ? B.ball * sind(deg) + B.ankle * (cosd(deg) - 1) : 0);
type P = Partial<Bones>;
type Via = 'none' | 'elbow' | 'neck';
/** Where the iron is at a key: round her (az, out, up), or hanging from her fist (swung forward and to her left by so many degrees, so long a chain). */
type Iron = { az: number; r: number; z: number } | { fwd: number; left: number; long: number; about: number };
interface Extra { via?: Via; open?: number; wound?: number; heat?: number; loose?: number }
interface Key extends Extra { f: number; p: P; c: Iron }
/** A move of hers. `frames`: how many pictures; `loop`: it goes round. `hit`: the picture its blow lands in. */
export interface Move { name: string; frames: number; loop?: boolean; hit?: number; at(t: number): Raw; how: string; held?: boolean }
interface Raw { q: Bones; iron: V3; via: Via; open: number; wound: number; heat: number; loose: number }

const L = (x: number, y: number, z = 0, toes = 0, turn = 14, knee = 12): P => ({ lfx: x, lfy: y, lfz: z + onToes(toes), lfp: toes, lft: turn, lk: knee });
const Rf = (x: number, y: number, z = 0, toes = 0, turn = -30, knee = -24): P => ({ rfx: x, rfy: y, rfz: z + onToes(toes), rfp: toes, rft: turn, rk: knee });
/** Her fists: the right from its own shoulder along the way she faces; the left on her chest's own measure. */
const rh = (x: number, y: number, z: number, re = 0): P => ({ rhIn: 1, rhx: x, rhy: y, rhz: z, re });
const lh = (x: number, y: number, z: number, le = 0): P => ({ lhIn: 1, lhx: x, lhy: y, lhz: z, le });
const lc = (x: number, y: number, z: number, le = 0): P => ({ lhIn: 0, lhx: x, lhy: y, lhz: z, le });
const rc = (x: number, y: number, z: number, re = 0): P => ({ rhIn: 0, rhx: x, rhy: y, rhz: z, re });
const O = (az: number, r: number, z: number): Iron => ({ az, r, z });
const hang = (fwd: number, left: number, long: number, about = 0): Iron => ({ fwd, left, long, about });

/** She as she stands: feet wide, the iron hanging from her right fist, her left hand laid on her breast. */
const HEART: P = lc(9.2, -7.4, -11.6, 26);
export const REST: Bones = { ...standing(B), pz: -1.8, yaw: -14, twist: 2, bend: 2, faceTurn: -4, faceUp: 2, ...L(4.5, 3.2), ...Rf(-4.5, -3.2), side: -3, ...rh(-1.5, -16.6, -8.6, 0), ...HEART } as Bones;
const LONG = 9;

const FIELDS = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'faceTurn', 'faceUp', 'faceTilt', 'lhx', 'lhy', 'lhz', 'rhx', 'rhy', 'rhz', 'le', 're', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp', 'out'] as const;
/** The censer's middle hangs this far under the ring its chain is made fast to. */
export const RING = 8.6;
const hung = (h: V3, c: { fwd: number; left: number; long: number }): V3 => {
  const d = norm([sind(c.fwd), sind(c.left), -Math.max(0.05, cosd(c.fwd) * cosd(c.left))]);
  return add(h, mul(d, c.long + RING));
};
/** A key's hands both measured from their own shoulders along the way she faces, and its iron round her. */
function whole(k: Key): { q: Record<string, number>; c: [number, number, number] } {
  const q = { ...REST, ...k.p } as Bones, s = solve(B, q as Posed);
  const l = sub(s.handL, s.shoulderL), r = sub(s.handR, s.shoulderR);
  const out = { ...q, lhIn: 1, rhIn: 1, lhx: l[0], lhy: l[1], lhz: l[2], rhx: r[0], rhy: r[1], rhz: r[2] } as unknown as Record<string, number>;
  if ('az' in k.c) return { q: out, c: [k.c.az, k.c.r, k.c.z] };
  const p = hung(s.handR, k.c), az = Math.atan2(p[1], p[0]) / D;
  return { q: out, c: [az + Math.round((k.c.about - az) / 360) * 360, Math.hypot(p[0], p[1]), p[2]] };
}
/** One smooth curve through each number of the keys (a monotone cubic: it never overshoots a key, and what holds still holds still). `round`: a loop. */
function curve(T: readonly number[], y: readonly number[]): (t: number) => number {
  const n = T.length;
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
function keyed(name: string, how: string, keys: Key[], more: Partial<Move> = {}): Move {
  const W = keys.map(whole), T = keys.map((k) => k.f);
  const fs = new Map(FIELDS.map((f) => [f, curve(T, W.map((w) => w.q[f] ?? 0))]));
  const cs = [0, 1, 2].map((i) => curve(T, W.map((w) => w.c[i])));
  const wound = curve(T, keys.map((k) => k.wound ?? 5)), heat = curve(T, keys.map((k) => k.heat ?? 1.4)), loose = curve(T, keys.map((k) => k.loose ?? 0));
  return {
    name, how, frames: Math.round(T[T.length - 1]) + (more.loop ? 0 : 1), ...more,
    at(t) {
      const f = t / FR, q = { ...REST, lhIn: 1, rhIn: 1 } as unknown as Record<string, number>;
      for (const [n, c] of fs) q[n] = c(f);
      let i = 0;
      while (i < keys.length - 1 && f >= keys[i + 1].f - 1e-6) i++;
      // (A FOOT THAT GOES FROM ONE PLACE ON THE FLOOR TO ANOTHER IS LIFTED: where both have to, one after the other)
      if (i < keys.length - 1) {
        const a = W[i].q, b = W[i + 1].q, long = T[i + 1] - T[i], u = (f - T[i]) / long;
        const goes = (['l', 'r'] as const).map((n) => long > 1.5 && Math.min(a[`${n}fz`], b[`${n}fz`]) < 2.5 && Math.hypot(a[`${n}fx`] - b[`${n}fx`], a[`${n}fy`] - b[`${n}fy`]) > 1.2);
        (['l', 'r'] as const).forEach((n, j) => {
          if (!goes[j]) return;
          const both = goes[0] && goes[1], w = both ? clamp(j ? u * 2 - 1 : u * 2) : u, e = w * w * (3 - 2 * w), far = Math.hypot(a[`${n}fx`] - b[`${n}fx`], a[`${n}fy`] - b[`${n}fy`]);
          for (const k of ['fx', 'fy', 'ft', 'fp', 'fz']) q[n + k] = a[n + k] + (b[n + k] - a[n + k]) * e;
          q[`${n}fz`] += Math.min(3.4, 1.2 + far * 0.2) * Math.sin(Math.PI * w);
        });
      }
      const az = cs[0](f), r = cs[1](f);
      return { q: q as unknown as Bones, iron: [cosd(az) * r, sind(az) * r, cs[2](f)], via: keys[i].via ?? 'none', open: keys[i].open ?? 0, wound: wound(f), heat: heat(f), loose: loose(f) };
    },
  };
}

/** The most chain she can let out, from her fist to the ring. */
const MOST = 66;
/** She at a moment of a move, ready for the painter. */
export function poseOf(m: Move, t: number): Pose {
  const long = m.frames * FR, wrap = (u: number): number => (m.loop ? ((u % long) + long) % long : clamp(u, 0, long));
  const now = m.at(wrap(t)), s = solve(B, now.q as Posed);
  const was = (n: number): Raw => m.at(wrap(t - n * FR));
  const p2 = was(2.2), s2 = solve(B, p2.q as Posed);
  // (what her clothes do: left behind by her hips, turned back round her by their turning, flung out by it)
  let turned = now.q.yaw - p2.q.yaw;
  if (m.loop) turned -= Math.round(turned / 360) * 360;
  const lag = mul(sub(s.pelvis, s2.pelvis), -0.62);
  const head = mul(sub(s.head, s2.head), -0.75);
  const b1 = was(1), v = sub(now.iron, b1.iron);
  // THE CHAIN: from her fist, round what it has caught on, to the ring on the roof; straight when it is taut, bellied when it is not, left behind a little
  const [cf, cl, cu] = s.chest, back = now.via === 'neck' ? [add(s.neck, add(mul(cl, -5.4), add(mul(cu, 0.6), mul(cf, 0.5)))), add(s.neck, add(mul(cf, -5.6), mul(cu, 1.6))), add(s.neck, add(mul(cl, 5.6), add(mul(cu, 0.9), mul(cf, 0.8))))]
    : now.via === 'elbow' ? [add(s.elbowL, add(mul(cf, 3.4), mul(cu, 0.6))), add(s.elbowL, add(mul(cl, 4.2), mul(cf, 0.4)))] : [];
  const via: V3[] = [s.handR, ...back], from = via[via.length - 1];
  let used = 0;
  for (let i = 1; i < via.length; i++) used += len(sub(via[i], via[i - 1]));
  let iron = now.iron, d = sub(iron, from), out = len(d);
  if (out + used > MOST + RING) { iron = add(from, mul(d, (MOST + RING - used) / out)); d = sub(iron, from); out = len(d); }
  const free = Math.max(0.1, out - RING), slack = now.loose;
  const pull = norm(sub(from, iron), [0, 0, 1]), up = norm(add(pull, [0, 0, slack * 1.4]), [0, 0, 1]);
  const ringAt = add(iron, mul(up, RING - 0.8));
  const speed = len(v), drag = speed > 0.5 ? mul(v, -Math.min(0.1, free * 0.0024) ) : ([0, 0, 0] as V3);
  const belly = add([0, 0, -slack * free * 0.8] as V3, drag);
  const N = 7, chain: V3[] = [...via];
  for (let i = 1; i <= N; i++) { const u = i / N, k = 4 * u * (1 - u); const q = add(lerp3(from, ringAt, u), mul(belly, k)); chain.push(q[2] < 0.8 ? [q[0], q[1], 0.8] : q); }
  if (iron[2] < 7) iron = [iron[0], iron[1], Math.max(iron[2], 4.6 + 2.4 * Math.abs(up[2]))];
  return {
    s, chain, iron, up, turn: 24, wound: now.wound, open: now.open, heat: now.heat,
    lag: [lag[0], lag[1], clamp(lag[2], -2.5, 3.5)], spun: clamp(-turned * 0.75, -46, 46), fling: clamp(Math.abs(turned) * 0.09 + Math.max(0, s2.pelvis[2] - s.pelvis[2]) * 0.35, 0, 5),
    veil: len(head) > 8 ? mul(head, 8 / len(head)) : head,
  };
}
void bonesAt; void cross; void dot;

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// STANDING
const wave = (f: number, n: number): number => Math.cos((f / n) * Math.PI * 2);
const fn = (name: string, how: string, frames: number, g: (f: number) => { p: P; c: Iron } & Extra, more: Partial<Move> = {}): Move => {
  // (a loop told picture by picture)
  const N = more.loop ? frames : frames - 1;
  const at = (t: number): Raw => {
    const f = t / FR, k = g(more.loop ? f : Math.min(f, N)), w = whole({ f, ...k });
    return { q: w.q as unknown as Bones, iron: [cosd(w.c[0]) * w.c[1], sind(w.c[0]) * w.c[1], w.c[2]], via: k.via ?? 'none', open: k.open ?? 0, wound: k.wound ?? 5, heat: k.heat ?? 1.4, loose: k.loose ?? 0 };
  };
  return { name, how, frames, at, ...more };
};
const stand = fn('stand', 'breathes; the iron hangs and swings a hand to each side', 60, (f) => {
  const w = wave(f, 60);
  return { p: { pz: -1.8 - 0.35 * (1 - w), bend: 2 + 0.8 * (1 - w), rhz: -8.6 - 0.3 * (1 - w) }, c: hang(5 * w, -2 - 3 * w, LONG, -70), open: 2 };
}, { loop: true });
/** Now and then: she lifts the iron before her and blows on the coals. */
const standCoals = keyed('stand_coals', 'lifts the house before her and blows: the coals flare', [
  { f: 0, p: {}, c: hang(5, -5, LONG, -70), open: 2 },
  { f: 12, p: { ...rh(13.5, 3.5, -2.5, -10), yaw: -10, bend: -1, faceUp: -10 }, c: hang(3, 3, 3.2, 0), open: 2, wound: 5 },
  { f: 18, p: { ...rh(13, 5, 1, -10), yaw: -8, bend: -4, pitch: -2, faceUp: 4 }, c: hang(0, 0, 2.6, 0), open: 2, wound: 5 },
  { f: 24, p: { ...rh(13, 5, 1, -10), yaw: -6, bend: 9, pitch: 2, faceUp: -16 }, c: hang(5, 0, 2.6, 0), open: 2, heat: 2.9 },
  { f: 34, p: { ...rh(13, 4.6, 0.6, -10), yaw: -8, bend: 6, faceUp: -10 }, c: hang(3, 0, 2.6, 0), open: 2, heat: 2.5 },
  { f: 48, p: {}, c: hang(-8, -2, LONG, -45), open: 2 }, { f: 54, p: {}, c: hang(5, -5, LONG, -70), open: 2 },
]);
/** Now and then: one round of chain is shaken loose and jerked tight again round her forearm. */
const standChain = keyed('stand_chain', 'swings the iron once round and winds the chain tight', [
  { f: 0, p: {}, c: hang(5, -5, LONG, -70), open: 2 },
  { f: 6, p: { side: 4, yaw: -20 }, c: hang(-42, -14, 11, -70), open: 2, wound: 4 },
  { f: 12, p: { side: -2, bend: 0, yaw: -8, faceTurn: -14 }, c: hang(48, -10, 13, -20), open: 2, wound: 4 },
  { f: 17, p: { side: -5, bend: -5, yaw: -10, faceTurn: -20, faceUp: 8, ...rh(6, -10.5, 4, 30) }, c: hang(70, -26, 5, -30), open: 2, wound: 5 },
  { f: 22, p: { side: 0, bend: 6, pz: -3.4, yaw: -16 }, c: hang(-6, 0, LONG, -45), open: 2 },
  { f: 30, p: {}, c: hang(10, -4, LONG, -45), open: 2 }, { f: 38, p: {}, c: hang(5, -5, LONG, -70), open: 2 },
]);
const town = fn('town_stand', 'at ease: her feet closer, the chain wound short, the coals low', 60, (f) => {
  const w = wave(f, 60);
  return { p: { pz: -0.8 - 0.3 * (1 - w), yaw: -8, twist: 0, bend: 0.5 + 0.7 * (1 - w), faceTurn: 0, faceUp: 0, ...L(1.5, 1.6), ...Rf(-1.5, -1.6, 0, 0, -20, -14), side: -1.5, ...rh(1, -14.5, -12 - 0.3 * (1 - w), 0), ...HEART }, c: hang(3 * w, -2 + 2 * w, 5, -60), open: 2, heat: 0.8 };
}, { loop: true });

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// GOING: a broad woman who leans into it with long steps, knees low; the iron is carried at her side on a short chain and swings once a stride
const STANCE = 0.4;
function going(g: { reach: number; push: number; kick: number; lean: number; hunch: number; sink: number; bob: number; hips: number }, ph: number): P {
  const foot = (phase: number): { x: number; z: number; p: number } => {
    const h = ((phase % 1) + 1) % 1;
    if (h < STANCE) { const u = h / STANCE, p = u < 0.25 ? -8 * (1 - u / 0.25) : 38 * ((u - 0.25) / 0.75) ** 2; return { x: g.reach - (g.reach + g.push) * u, z: onToes(p), p }; }
    const v = (h - STANCE) / (1 - STANCE), go = v * v * (3 - 2 * v), p = v < 0.25 ? 38 + 24 * (v / 0.25) : Math.max(-8, 62 - 70 * ((v - 0.25) / 0.6));
    return { x: -g.push + (g.reach + g.push) * go, z: g.kick * Math.sin(Math.PI * v ** 0.75) + (1 - v) * onToes(38) * (v < 0.3 ? 1 : 0), p };
  };
  const turn = Math.cos(ph * Math.PI * 2), l = foot(ph), r = foot(ph + 0.5);
  return { pz: -g.sink - g.bob * Math.cos((2 * ph - STANCE) * Math.PI * 2), yaw: -6 - g.hips * turn, pitch: g.lean, roll: 2.4 * Math.cos((ph - STANCE / 2) * Math.PI * 2), twist: 1.7 * g.hips * turn, bend: g.hunch + 1.2 * Math.cos(ph * Math.PI * 4), side: 0,
    faceTurn: 0, faceUp: -2, lfx: l.x, lfy: 0.4, lfz: l.z, lfp: l.p, lft: 5, lk: 5, rfx: r.x, rfy: -0.4, rfz: r.z, rfp: r.p, rft: -5, rk: -5 };
}
const run = fn('run', 'leans into it; the iron streams at her side on a short chain', 16, (f) => {
  const ph = f / 16, sw = Math.cos(ph * Math.PI * 2);
  return { p: { ...going({ reach: 11.5, push: 15, kick: 7.5, lean: 17, hunch: 8, sink: 3, bob: 1.5, hips: 11 }, ph), ...rc(4.5 + 2 * sw, -8.5, -11 + 0.6 * sw, 8), ...lc(7.5 - 4.2 * sw, 1.5, -11 + 1.6 * -sw, 0) }, c: hang(-60 - 8 * Math.cos(ph * Math.PI * 2 - 0.9), -30, 10, -120), heat: 1.6, wound: 4 };
}, { loop: true });
const walk = fn('town_walk', 'an even, heavy walk, the iron going like a bell', 24, (f) => {
  const ph = f / 24, sw = Math.cos(ph * Math.PI * 2);
  return { p: { ...going({ reach: 7.5, push: 8.5, kick: 3.6, lean: 3, hunch: 2.5, sink: 1.2, bob: 0.8, hips: 6 }, ph), ...rc(7.6 + 0.8 * sw, -5, -13), ...lc(5 - 3.4 * sw, 2.4, -14.5, 0) }, c: hang(-8 - 15 * Math.cos(ph * Math.PI * 2 - 1), -6, 4.4, -90), heat: 0.8 };
}, { loop: true });

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// THE TAP. Each blow lands in picture 8 (0.27 s); the next tap may take over from picture 13; left alone she is home again at 22 (0.73 s).
export const HIT = 8, NEXT = 13;
const ONE: Key[] = [
  { f: 0, p: {}, c: hang(5, -5, LONG, -70) },
  // (hips first: she turns away from her mark, sits back on the right leg and lets the iron run out behind her)
  { f: 2.4, p: { ...L(9, 3, 1.5, 0, 4, 10), ...Rf(-9, -4, 0, 0, -56, -40), px: -3, pz: -5, yaw: -46, twist: -20, side: 4, faceTurn: 0, ...rh(-3, -15, -7), ...lh(12, 5, -4) }, c: O(-104, 40, 15), wound: 3 },
  { f: 6, p: { ...L(12, 3, 0, 22, 4, 12), ...Rf(-15, -5, 0, 0, -70, -48), px: -11, py: -2, pz: -10, yaw: -74, twist: -44, pitch: -5, bend: -4, side: 8, faceTurn: 4, ...rh(-15, -9, -3), ...lh(15, 2, 0) }, c: O(-178, 72, 27), wound: 1 },
  // THE STRIKE: the front foot stamps out, the hips tear round, the chest after them; the iron is still behind her ...
  { f: 7, p: { ...L(23, 5, 2.5, -8, 12, 12), ...Rf(-15, -5, 0, 26, -44, -30), px: 1, py: 3, pz: -8, yaw: -18, twist: -38, pitch: 0, bend: 2, side: -4, faceTurn: 4, ...rh(-5, -18, 4), ...lh(6, 13, -6) }, c: O(-108, 84, 27), wound: 0 },
  // ... and it comes round and across at the whole length of the chain, while she throws herself out the other way
  { f: 8, p: { ...L(27, 6, 0, 0, 20, 14), ...Rf(-15, -4, 0, 44, -20, -14), px: 7, py: 6, pz: -11, yaw: 30, twist: 20, pitch: -9, bend: -9, side: -8, faceTurn: 2, ...rh(19.5, 2, 3.5), ...lh(-10, 12, -8) }, c: O(-2, 92, 28), wound: 0 },
  { f: 9, p: { ...L(27, 6, 0, 0, 24, 18), ...Rf(-15, -4, 0, 46, -10, -8), px: 6, py: 4, pz: -12, yaw: 50, twist: 34, pitch: -12, bend: -11, side: 0, faceTurn: 12, ...rh(12, 16, 3), ...lh(-13, 9, -9) }, c: O(46, 84, 29), wound: 0 },
  { f: 11, p: { ...L(27, 6, 0, 0, 30, 24), ...Rf(-14, -3, 0, 48, 0, 0), px: 9, py: -3, pz: -12, yaw: 68, twist: 42, pitch: 2, bend: 4, side: 9, faceTurn: 24, ...rh(0, 19, 1), ...lh(-14, 5, -9) }, c: O(98, 78, 27), wound: 0 },
  { f: 13, p: { ...L(27, 6, 0, 0, 32, 26), ...Rf(-13, -2, 0, 46, 4, 4), px: 10, py: -5, pz: -11, yaw: 74, twist: 44, pitch: 5, bend: 8, side: 8, faceTurn: 28, ...rh(-6, 16, -1), ...lh(-13, 5, -9) }, c: O(124, 71, 22), wound: 0 },
  // (nothing follows: the iron swings on low behind her and she hauls the chain in, hand over hand)
  { f: 17, p: { ...L(18, 5, 1.6, 0, 22, 18), ...Rf(-11, -3, 0, 24, -14, -10), px: 5, py: 0, pz: -6, yaw: 24, twist: 12, pitch: 3, bend: 6, faceTurn: 8, ...rh(9, 6, -9), ...lh(11, 0, -10) }, c: O(142, 38, 14), wound: 3, loose: 0.15 },
  { f: 19.5, p: { ...L(9, 3.4), ...Rf(-6, -3, 1, 0), px: 1, pz: -3, yaw: -6, twist: 4, bend: 4, ...rh(9.5, -4, -12) }, c: O(256, 25, 12), wound: 4, loose: 0.1 },
  { f: 22, p: {}, c: hang(5, -5, LONG, 290) },
];
const TWO: Key[] = [
  { ...ONE[7], f: 0 },
  // (her left elbow goes up and out into the chain: it folds round it, and the iron is stopped, rises and hangs)
  { f: 2.5, p: { ...L(27, 6, 0, 0, 34, 28), ...Rf(-15, -1, 1.6, 20, 10, 8), px: 3, py: -4, pz: -11, yaw: 80, twist: 44, pitch: 2, bend: 8, side: 4, faceTurn: 24, ...rh(6, 17, -6), ...lh(-5, 11, 5, 40) }, c: O(150, 58, 30), via: 'elbow', wound: 0 },
  { f: 6, p: { ...L(26, 6, 0, 10, 36, 30), ...Rf(-19, 0, 0, 0, 12, 10), px: -7, py: -4, pz: -17, yaw: 88, twist: 48, pitch: 0, bend: 14, side: -6, faceTurn: 22, faceUp: 6, ...rh(4, 18, -9), ...lh(-9, 9, 6, 46) }, c: O(188, 66, 22), via: 'elbow', wound: 0 },
  // THE STRIKE: the elbow throws it off, she comes round low on the bent front leg, and it scythes back at the knees
  { f: 7, p: { ...L(27, 6, 0, 0, 22, 20), ...Rf(-16, -6, 2, 30, -14, -10), px: 4, py: -2, pz: -18, yaw: 40, twist: 44, pitch: 8, bend: 18, side: -4, faceTurn: 8, faceUp: 8, ...rh(4, 18, -10), ...lh(-4, 17, 2) }, c: O(100, 78, 13), wound: 0 },
  { f: 8, p: { ...L(27, 6, 0, 0, 6, 10), ...Rf(-19, -10, 0, 40, -30, -24), px: 8, py: 5, pz: -19.5, yaw: -28, twist: -14, pitch: 8, bend: 14, side: -16, faceTurn: -2, faceUp: 8, ...rh(19, -3, -11), ...lh(-6, 17, 4) }, c: O(4, 92, 11), wound: 0 },
  { f: 9, p: { ...L(27, 6, 0, 0, 0, 6), ...Rf(-19, -10, 0, 30, -44, -34), px: 5, py: 7, pz: -18, yaw: -52, twist: -30, pitch: 4, bend: 10, side: -14, faceTurn: -10, faceUp: 6, ...rh(10, -17, -9), ...lh(-1, 18, 5) }, c: O(-46, 86, 14), wound: 0 },
  { f: 11, p: { ...L(27, 6, 0, 0, -6, 2), ...Rf(-18, -10, 0, 10, -62, -46), px: 0, py: 6, pz: -14, yaw: -72, twist: -40, pitch: 0, bend: 4, side: -6, faceTurn: -18, faceUp: 2, ...rh(-3, -19, -3), ...lh(6, 16, 2) }, c: O(-100, 79, 20), wound: 0 },
  { f: 13, p: { ...L(26, 6, 0, 0, -8, 0), ...Rf(-17, -9, 0, 0, -68, -50), px: -2, py: 4, pz: -11, yaw: -78, twist: -42, pitch: -2, bend: 0, side: 0, faceTurn: -14, faceUp: 2, ...rh(-10, -16, 3), ...lh(10, 13, 0) }, c: O(-128, 70, 27), wound: 0 },
  { f: 17, p: { ...L(17, 4.6, 1.6, 0, 4, 6), ...Rf(-11, -5, 0, 0, -44, -34), px: -1, py: 1, pz: -6, yaw: -44, twist: -22, bend: 2, faceTurn: -8, ...rh(1, -13, -9), ...lh(12, 4, -8) }, c: O(-146, 40, 15), wound: 3, loose: 0.12 },
  { f: 19.5, p: { ...L(8, 3.6, 0.8), ...Rf(-6, -3.4), pz: -3, yaw: -22, twist: -4, ...rh(6, -9, -13), }, c: O(-92, 27, 11), wound: 4 },
  { f: 22, p: {}, c: hang(5, -5, LONG, -70) },
];
const THREE: Key[] = [
  { ...TWO[7], f: 0 },
  // (a whole turn of the chain laid round the back of her neck: the iron climbs behind her, over, and hangs out on her left)
  { f: 2.2, p: { ...L(25, 6, 1.6, 0, 2, 4), ...Rf(-16, -7, 0, 8, -56, -42), px: 0, py: 1, pz: -7, yaw: -58, twist: -24, pitch: -3, bend: -4, side: 6, faceTurn: -4, ...rh(1, -10, 9), ...lh(12, 9, -2) }, c: O(-176, 52, 52), wound: 0 },
  { f: 4.2, p: { ...L(18, 5, 3, 10, 0, 6), ...Rf(-15, -5, 0, 14, -50, -36), px: -3, py: 0, pz: -5, yaw: -44, twist: -16, pitch: -7, bend: -10, side: 0, faceTurn: 0, ...rh(8, -5, 5), ...lh(13, 7, 2) }, c: O(-216, 46, 50), via: 'neck', wound: 0 },
  { f: 6, p: { ...L(13, 4, 4, 14, 0, 10), ...Rf(-15, -5, 0, 18, -46, -34), px: -9, py: 0, pz: -8, yaw: -34, twist: -34, pitch: -9, bend: -14, side: -4, faceTurn: 2, faceUp: 4, ...rh(8, -5, 2), ...lh(16, 6, 4) }, c: O(-202, 62, 32), via: 'neck', wound: 0 },
  // THE STRIKE: she goes at it with the whole of her, one line from the back heel to her fist, and it goes out over her shoulder ahead of her
  { f: 7, p: { ...L(27, 5, 4, -10, 4, 12), ...Rf(-16, -4, 0, 44, -20, -14), px: 6, py: 0, pz: -9, yaw: 6, twist: -6, pitch: 16, bend: 6, side: -4, faceTurn: 2, faceUp: 4, ...rh(9, 2, 6), ...lh(4, 14, 0) }, c: O(-264, 38, 52), via: 'neck', wound: 0 },
  { f: 8, p: { ...L(36, 5, 0, 0, 8, 10), ...Rf(-19, -4, 0, 62, -8, -6), px: 17, py: 0, pz: -14, yaw: 34, twist: 26, pitch: 30, bend: 10, side: 0, faceTurn: 2, faceUp: 6, ...rh(21, 2, 1), ...lh(-15, 7, -6) }, c: O(-360, 112, 35), wound: 0 },
  { f: 9, p: { ...L(36, 5, 0, 0, 8, 10), ...Rf(-19, -4, 0, 64, -8, -6), px: 19, py: 0, pz: -15.5, yaw: 38, twist: 28, pitch: 33, bend: 11, faceTurn: 2, faceUp: 8, ...rh(21, 1, 0), ...lh(-16, 6, -4) }, c: O(-362, 114, 29), wound: 0 },
  // (the chain snaps taut and gives the iron back: she leans on it)
  { f: 11, p: { ...L(36, 5, 0, 0, 8, 10), ...Rf(-18, -4, 0, 58, -10, -8), px: 15, py: 0, pz: -15, yaw: 22, twist: 14, pitch: 22, bend: 9, faceTurn: 2, faceUp: 8, ...rh(17, -2, -4), ...lh(-10, 11, -7) }, c: O(-364, 92, 14), wound: 0, loose: 0.1 },
  { f: 13, p: { ...L(35, 5, 0, 0, 8, 10), ...Rf(-16, -4, 0, 44, -16, -12), px: 9, py: 0, pz: -12, yaw: 0, twist: -4, pitch: 12, bend: 8, faceTurn: 0, faceUp: 6, ...rh(11, -6, -9), ...lh(-2, 13, -9) }, c: O(-368, 70, 9), wound: 1, loose: 0.22 },
  { f: 17, p: { ...L(20, 4, 2, 0, 10, 10), ...Rf(-10, -4, 0, 10, -28, -22), px: 1, pz: -6, yaw: -20, twist: -8, pitch: 2, bend: 5, ...rh(6, -9, -11), ...lh(10, 5, -9) }, c: O(-384, 40, 10), wound: 3, loose: 0.12 },
  { f: 22, p: {}, c: hang(5, -5, LONG, -430) },
];
const tap = (n: string, how: string, k: Key[]): Move => keyed(n, how, k.map((x) => ({ ...x, heat: x.heat ?? (x.f >= 7 && x.f <= 12 ? 2.4 : 1.7) })), { hit: HIT });
const tap1 = tap('tap1', 'turns away, then round: the iron across at the whole length of the chain, she hung out against it', ONE);
const tap2 = tap('tap2', 'the elbow into the chain, down into the knees, and it scythes back the other way', TWO);
const tap3 = tap('tap3', 'round the back of her neck and out over the shoulder like a spear, she behind it', THREE);

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// THE HOLD, THE WARD: the free hand thrown out and the pane stands before it (cleric_fx.ts). It stands from picture 4.
const WARD: P = { ...L(15, 4, 0, 0, 6, 10), ...Rf(-14, -5, 0, 0, -58, -42), px: 2, pz: -8, yaw: 26, twist: 18, pitch: 8, bend: 4, side: 0, faceTurn: 0, faceUp: 0, ...lh(19.5, 2, -4.5), ...rh(-9, -12, -9) };
const ward = keyed('hold', 'the free hand thrown out, the back foot dug in: the pane stands before it', [
  { f: 0, p: {}, c: hang(5, -5, LONG, -70), open: 2 },
  { f: 2, p: { ...L(9, 3.5, 3, 0, 8, 10), px: -4, pz: -4, yaw: -26, twist: -16, bend: -3, ...lh(5, 4, 2), ...rh(2, -13, -11) }, c: hang(-20, -14, 8, -80), open: 1, heat: 1.6 },
  { f: 4, p: WARD, c: hang(-48, -8, 9, -140), open: 1, heat: 2 },
  { f: 5, p: { ...WARD, px: 4, pz: -9, pitch: 10 }, c: hang(-40, -8, 9, -140), open: 1, heat: 2 },
  { f: 8, p: WARD, c: hang(-6, -6, 9, -140), open: 1, heat: 2 },
]);
const wardOn = fn('hold_on', 'leans into it, trembling with what it takes', 20, (f) => {
  const w = wave(f, 20);
  return { p: { ...WARD, px: 2 + 0.4 * (1 - w), pz: -8 - 0.4 * (1 - w), bend: 4 + 0.7 * (1 - w) }, c: hang(-6 * w, -6, 9, -140), open: 1, heat: 2 };
}, { loop: true });
const wardEnd = keyed('hold_end', 'both arms: the pane is shoved out over them and goes to splinters', [
  { f: 0, p: WARD, c: hang(-6, -6, 9, -140), open: 1, heat: 2 },
  { f: 3, p: { ...WARD, px: -5, pz: -10, yaw: -14, twist: -10, bend: -2, pitch: 0, ...lh(8, 1, -1), ...rh(-7, -13, -8) }, c: hang(-26, -10, 9, -140), open: 1, heat: 2.4 },
  { f: 4, p: { ...WARD, ...L(24, 5, 2, 0, 8, 10), ...Rf(-15, -5, 0, 36, -40, -28), px: 8, pz: -9, yaw: 34, twist: 26, pitch: 16, bend: 6, ...lh(20.5, 4, -3), ...rh(-14, -12, -6) }, c: hang(-60, -10, 9, -150), open: 1, heat: 2.8 },
  { f: 6, p: { ...WARD, ...L(25, 5, 0, 0, 8, 10), ...Rf(-15, -5, 0, 44, -34, -24), px: 12, pz: -12, yaw: 42, twist: 30, pitch: 20, bend: 9, ...lh(19, 8, 1), ...rh(-15, -10, -7) }, c: hang(-34, -10, 9, -150), open: 1, heat: 2.4 },
  { f: 10, p: { ...L(18, 4, 0, 0, 8, 10), ...Rf(-11, -4, 0, 18, -40, -30), px: 5, pz: -6, yaw: 8, twist: 6, pitch: 7, bend: 5, ...lh(12, 5, -3), ...rh(-3, -11, -11) }, c: hang(14, -6, 8, -100), open: 1 },
  { f: 16, p: {}, c: hang(5, -5, LONG, -70), open: 2 },
], { hit: 4 });

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// THE ROLL: heavy, over her right shoulder, the iron hugged to her; nine pictures over (0.30 s, the game carries her), four to come up behind it
const roll = ((): Move => {
  const hipH = B.ankle + B.shank + B.thigh;
  const ball = (theta: number, more: P = {}): P => {
    const a = theta * D, at = (f: number, u: number): [number, number] => [Math.cos(a) * f + Math.sin(a) * u, -Math.sin(a) * f + Math.cos(a) * u];
    const [hx, hz] = at(-4.5, -7.5), [fx, fz] = at(6.5, -7.5), [kx, kz] = at(8, 3.5), z = 14.6 + hz, tip = Math.sin(a) * 16;
    return { px: hx, py: 0, pz: z - hipH, pitch: theta, yaw: -14, roll: tip, twist: -8, bend: 70, faceTurn: 0, faceUp: -theta - 100, lfx: hx + fx, lfy: 1, lfz: Math.max(0, z + fz - B.ankle), lfp: theta + 30, lk: 0, lkUp: 52 - theta,
      rfx: hx + fx - 2, rfy: -1, rfz: Math.max(0, z + fz - B.ankle), rfp: theta + 30, rk: 0, rkUp: 52 - theta, lhIn: 2, lhx: hx + kx, lhy: 4, lhz: z + kz, rhIn: 2, rhx: hx + kx, rhy: -4, rhz: z + kz, ...more } as P;
  };
  const tucked = (theta: number): Iron => { const a = theta * D, f = 13.5, u = 5.5; return { az: 0, r: -4.5 * Math.cos(a) - 7.5 * Math.sin(a) + 4 + Math.cos(a) * f + Math.sin(a) * u, z: Math.max(6, 14.6 - Math.sin(a) * f + Math.cos(a) * u) }; };
  const keys: Key[] = [
    { f: 0, p: { ...L(9, 3, 0, 0), ...Rf(-8, -3, 0, 20), px: 3, pz: -9, pitch: 24, bend: 26, yaw: -24, twist: -14, faceUp: -14, ...rc(9, 3, -10), ...lc(10, -2, -10) }, c: O(-20, 17, 24), loose: 0.4 },
    { f: 1, p: { ...L(9, 3, 0, 20), ...Rf(-9, -3, 2, 50), px: 8, pz: -16, pitch: 62, bend: 46, yaw: -24, twist: -14, faceUp: -70, ...rc(9, 4, -10), ...lc(10, -3, -10) }, c: O(-10, 21, 13), loose: 0.4 },
  ];
  for (let i = 0; i <= 6; i++) { const th = 92 + (270 * i) / 6; keys.push({ f: 2 + i * 0.95, p: ball(th), c: tucked(th), loose: 0.4 }); }
  // (up on one knee behind it, the iron already swinging out)
  keys.push({ f: 9, p: { ...L(13, 4, 0, 0, 10, 10), ...Rf(-14, -3, 0, 56, -14, -10), px: 1, pz: -17, pitch: 378, bend: 20, yaw: -16, twist: 0, faceUp: -4, ...rh(12, -6, -8), ...lh(9, 6, -10) }, c: O(-8, 28, 11), loose: 0.1 });
  keys.push({ f: 11, p: { ...L(12, 4, 0, 0, 10, 10), ...Rf(-13, -3, 0, 40, -20, -16), px: 1, pz: -11, pitch: 370, bend: 14, yaw: -16, faceUp: -2, ...rh(11, -8, -10) }, c: O(-30, 28, 13), wound: 4 });
  keys.push({ f: 13, p: { pitch: 360 }, c: hang(5, -5, LONG, -70), wound: 5 });
  // (the feet and the hands of the tucked pictures are where the ball has them: told straight from picture to picture)
  const K = keys.map((k) => ({ ...k, w: whole(k) }));
  return { name: 'roll', how: 'heavy, over one shoulder, the iron hugged to her; up on one knee behind it', frames: 14,
    at(t) {
      const f = clamp(t / FR, 0, 13);
      let i = 0;
      while (i < K.length - 2 && f > K[i + 1].f) i++;
      const u = clamp((f - K[i].f) / (K[i + 1].f - K[i].f)), q = { ...REST, lhIn: 1, rhIn: 1 } as unknown as Record<string, number>;
      for (const n of FIELDS) q[n] = (K[i].w.q[n] ?? 0) * (1 - u) + (K[i + 1].w.q[n] ?? 0) * u;
      const c = [0, 1, 2].map((j) => K[i].w.c[j] * (1 - u) + K[i + 1].w.c[j] * u);
      return { q: q as unknown as Bones, iron: [cosd(c[0]) * c[1], sind(c[0]) * c[1], c[2]], via: 'none', open: 0, wound: 5, heat: 1.2, loose: (K[i].loose ?? 0) * (1 - u) + (K[i + 1].loose ?? 0) * u };
    } };
})();

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// JUDGEMENT: feet wide, the iron round over her head; with each step a circle wider, faster, brighter, and she lower and leaning harder against it
interface Ring { r: number; n: number; deep: number; lean: number; wide: number; heat: number; high: number }
export const RINGS: readonly Ring[] = [
  { r: 38, n: 12, deep: 5, lean: 7, wide: 7, heat: 1.7, high: 74 }, { r: 54, n: 12, deep: 9, lean: 13, wide: 11, heat: 2.3, high: 80 }, { r: 72, n: 12, deep: 13, lean: 20, wide: 15, heat: 3, high: 86 },
];
/** She with the iron at `az` over her head. It goes to her left (from her right, before her, to her left): the way of the first blow. */
function whirling(g: Ring, az: number): { p: P; c: Iron } & Extra {
  const c = cosd(az), n = sind(az), y = clamp(n) - clamp(-n);
  return { p: { ...L(g.wide, 3 + g.wide * 0.35, 0, 0, 22, 20), ...Rf(-g.wide, -3 - g.wide * 0.35, 0, 0, -40, -34), px: -c * g.lean * 0.34, py: -n * g.lean * 0.34, pz: -g.deep, yaw: -12 + 20 * y, twist: 12 * y, pitch: -c * g.lean * 0.5, bend: -c * g.lean * 0.6 - 3, roll: n * g.lean * 0.4, side: n * g.lean * 0.6,
    faceTurn: 8 * y, faceUp: 6, rhIn: 1, rhx: 1 + c * 6, rhy: -3 + n * 6, rhz: 19, re: 0, lhIn: 1, lhx: 5 - c * 9, lhy: 13 - n * 4, lhz: -8 + g.lean * 0.3 * n, le: 0 }, c: O(az, g.r, g.high + 5 * -c * (g.lean / 20)), wound: Math.max(0, 3.4 - g.r / 18), heat: g.heat };
}
const START = -90;
const bigIn = keyed('big_in', 'plants her feet wide, throws the iron up and lets out chain: it goes round over her head', [
  { f: 0, p: {}, c: hang(5, -5, LONG, -70) },
  { f: 3, p: { ...L(7, 4, 2.4, 0, 20, 18), ...Rf(-4.5, -3.2, 0, 0, -36, -30), pz: -6, yaw: -30, twist: -18, bend: 6, side: 6, ...rh(-3, -12, -12), ...lh(8, 4, -8) }, c: O(-128, 30, 12), wound: 4 },
  { f: 6, p: { ...L(7, 5.4, 0, 0, 22, 20), ...Rf(-6, -4.6, 2, 0, -38, -32), px: -2, pz: -3, yaw: 6, twist: 14, bend: -2, side: -6, ...rh(13, -5, 6), ...lh(2, 13, -5) }, c: O(-8, 38, 40), wound: 2 },
  ...[8, 10, 12, 14, 16, 18, 20, 22, 24].map((f, i) => { const w = whirling({ ...RINGS[0], r: 33 + i * 0.6 }, 40 + [0, 38, 80, 124, 170, 217, 266, 316, 368].map((a) => a * (290 / 368))[i]); return { f, ...w }; }),
].map((k) => k as Key));
// (it ends with the iron at az 330 = -30; the loops begin there)
const LOOP0 = 330;
/** The round in which a circle becomes the next one: each step is one round of growing, then its own circle goes on (all of them twelve pictures round, so
 * that whichever picture she is in, the iron is where it was). */
const grown = (i: number): Move => fn(`big_${i + 1}in`, 'one round, and the circle is the next', 12, (f) => {
  const u = f / 12, k = u * u * (3 - 2 * u), a = RINGS[i - 1], b = RINGS[i], m = (x: keyof Ring): number => a[x] + (b[x] - a[x]) * k;
  return whirling({ r: m('r'), n: 12, deep: m('deep') + 3 * Math.sin(u * Math.PI), lean: m('lean'), wide: m('wide'), heat: m('heat') + 0.6 * Math.sin(u * Math.PI), high: m('high') }, LOOP0 + 30 * f);
});
/** LET GO in picture `i` of a circle: how many more pictures of it to play (at twice the pace) and which picture of big_go to begin with. */
export const GO_FROM: readonly (readonly [number, number])[] = [[0, 0], [0, 1], [0, 2], [0, 2], [0, 3], [0, 4], [0, 4], [0, 5], [4, 0], [3, 0], [2, 0], [1, 0]];
const big = (i: number): Move => fn(`big_${i + 1}`, ['a circle over her head', 'wider and faster, she sinks and leans against it', 'the whole chain out, the iron white: she hangs in it like a thrower'][i], RINGS[i].n, (f) => whirling(RINGS[i], LOOP0 + (360 * f) / RINGS[i].n), { loop: true });
// LET GO: at the end of the circle the whole weight goes up behind her and over, out along the aim, and comes down there: her one blow into the floor.
const bigGo = keyed('big_go', 'the last round goes up behind her and over: all of it comes down along the aim', [
  { f: 0, ...whirling(RINGS[2], LOOP0) },
  { f: 2, ...whirling(RINGS[2], LOOP0 + 70) },
  // (the free hand comes up to the other: both of them on the chain)
  { f: 5, p: { ...L(12, 7, 0, 18, 12, 16), ...Rf(-17, -7, 0, 0, -52, -40), px: -10, py: 0, pz: -11, yaw: -22, twist: -18, pitch: -12, bend: -18, faceUp: 10, faceTurn: 0, ...rh(-6, -3, 19), ...lh(-2, 0, 18) }, c: O(540, 74, 52), heat: 3 },
  { f: 7, p: { ...L(12, 6, 3, 20, 8, 14), ...Rf(-15, -6, 0, 38, -34, -26), px: -6, pz: 3.5, yaw: -8, twist: -6, pitch: -8, bend: -20, faceUp: 14, faceTurn: 0, ...rh(-8, -1, 19), ...lh(-4, -2, 18) }, c: O(540, 60, 96), heat: 3 },
  // (over the top)
  { f: 8, p: { ...L(24, 6, 6, 0, 6, 14), ...Rf(-13, -5, 1, 56, -18, -14), px: 5, pz: 2, yaw: 0, twist: 0, pitch: 12, bend: 0, faceUp: 4, faceTurn: 0, ...rh(9, 1, 18.5), ...lh(9, -3, 17) }, c: O(540, -46, 108), heat: 3 },
  { f: 9, p: { ...L(35, 6, 0, 0, 6, 12), ...Rf(-14, -5, 0, 62, -10, -8), px: 15, pz: -17, yaw: 6, twist: 4, pitch: 34, bend: 26, faceUp: -2, faceTurn: 0, ...rh(17, 5, -8), ...lh(16, -4, -9) }, c: O(540, -104, 7), heat: 3 },
  { f: 11, p: { ...L(35, 6, 0, 0, 6, 12), ...Rf(-14, -5, 0, 60, -10, -8), px: 16, pz: -19.5, yaw: 6, twist: 4, pitch: 36, bend: 30, faceUp: 4, faceTurn: 0, ...rh(16, 5, -10), ...lh(15, -4, -11) }, c: O(540, -104, 6), heat: 3, loose: 0.06 },
  { f: 17, p: { ...L(35, 6, 0, 0, 6, 12), ...Rf(-14, -5, 0, 56, -12, -10), px: 15, pz: -18.6, yaw: 4, twist: 2, pitch: 33, bend: 27, faceUp: 10, faceTurn: 0, ...rh(16, 5, -10), ...lh(15, -4, -11) }, c: O(540, -104, 6), heat: 2.6, loose: 0.1 },
], { hit: 9 });
const bigEnd = keyed('big_end', 'heaves the iron free with her back, hauls the chain in, and stands', [
  { f: 0, p: { ...L(35, 6, 0, 0, 6, 12), ...Rf(-14, -5, 0, 56, -12, -10), px: 15, pz: -18.6, yaw: 4, twist: 2, pitch: 33, bend: 27, faceUp: 10, faceTurn: 0, ...rh(16, 5, -10), ...lh(15, -4, -11) }, c: O(0, 104, 6), heat: 2.6, wound: 0, loose: 0.1 },
  { f: 5, p: { ...L(35, 6, 0, 0, 6, 12), ...Rf(-15, -5, 0, 10, -40, -30), px: -2, pz: -13, yaw: -14, twist: -10, pitch: 0, bend: 4, faceUp: 0, ...rh(17, 4, -8), ...lh(17, -4, -10) }, c: O(-2, 92, 7), heat: 2, wound: 0 },
  { f: 9, p: { ...L(22, 5, 2, 0, 8, 12), ...Rf(-14, -5, 0, 0, -46, -36), px: -6, pz: -9, yaw: -30, twist: -22, pitch: -5, bend: -6, ...rh(4, -8, -8), ...lh(14, 0, -9) }, c: O(-10, 50, 14), wound: 2, heat: 1.7, loose: 0.1 },
  { f: 13, p: { ...L(10, 4), ...Rf(-8, -4), px: -1, pz: -4, yaw: -22, twist: -6, bend: 2, ...rh(5, -9, -12) }, c: O(-70, 26, 11), wound: 4 },
  { f: 18, p: {}, c: hang(5, -5, LONG, -70), open: 2 },
]);

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// STRUCK: it takes a great deal to move her: the chest gives, one foot goes back and stamps, and the chin comes down again
const struckF = keyed('struck_f', 'rocked from in front: a foot goes back and stamps, the chin comes down again', [
  { f: 0, p: {}, c: hang(5, -5, LONG, -70) },
  { f: 2, p: { ...Rf(-13, -4, 3, 0, -36, -28), px: -7, pz: -4, yaw: -26, twist: -14, pitch: -8, bend: -16, side: 6, faceUp: 26, ...rh(9, -11, -6), ...lh(7, 10, -4) }, c: hang(46, -14, LONG, -45) },
  { f: 4, p: { ...Rf(-16, -5, 0, 0, -40, -32), px: -8, pz: -8, yaw: -28, twist: -12, pitch: 0, bend: -2, faceUp: 6, ...rh(6, -11, -11), ...lh(9, 7, -8) }, c: hang(14, -12, LONG, -45) },
  { f: 7, p: { ...Rf(-14, -5, 0, 0, -38, -30), px: -2, pz: -6, yaw: -10, twist: -2, pitch: 7, bend: 10, faceUp: -12 }, c: hang(-26, -6, LONG, -45) },
  { f: 11, p: {}, c: hang(5, -5, LONG, -70), open: 2 },
]);
const struckB = keyed('struck_b', 'shoved from behind: a stamp forward, and a look over her shoulder', [
  { f: 0, p: {}, c: hang(5, -5, LONG, -70) },
  { f: 2, p: { ...L(14, 4, 3, 0), px: 6, pz: -4, pitch: 4, bend: -12, faceUp: 18, ...rh(2, -12, -10), ...lh(6, 11, -6) }, c: hang(-44, -8, LONG, -80) },
  { f: 4, p: { ...L(18, 4.6), ...Rf(-6, -3.4, 0, 20), px: 9, pz: -9, pitch: 14, bend: 18, faceUp: -18, ...lh(9, 7, -9) }, c: hang(-8, -8, LONG, -60) },
  { f: 7, p: { ...L(15, 4), px: 4, pz: -6, yaw: -34, twist: -28, pitch: 3, bend: 4, faceTurn: -66, faceUp: 0, ...rh(4, -12, -12) }, c: hang(26, -10, LONG, -60) },
  { f: 11, p: {}, c: hang(5, -5, LONG, -70), open: 2 },
]);

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// HER END: she plants her feet, wraps the chain once round her fist, and dies standing. The head goes down last; then the coals.
const END: P = { ...L(8, 5.4, 0, 0, 20, 18), ...Rf(-8, -5.4, 0, 0, -32, -26), pz: -3.6, yaw: -10, twist: 0, pitch: 0, bend: 3, faceTurn: 0 };
const fall = keyed('fall', 'plants her feet, wraps the chain once round her fist, and dies standing; the head goes down last', [
  { f: 0, p: {}, c: hang(5, -5, LONG, -70) },
  { f: 3, p: { ...Rf(-12, -4, 2, 0), px: -8, pz: -5, yaw: -28, twist: -12, pitch: -9, bend: -18, side: 8, faceUp: 30, ...rh(7, -12, -4), ...lh(6, 11, -2) }, c: hang(56, -14, 9, -45), wound: 4 },
  { f: 8, p: { ...Rf(-12, -5), px: -3, pz: -9, yaw: -20, pitch: 6, bend: 20, side: 0, faceUp: -26, ...rh(8, -5, -14), ...lh(9, -2, -13) }, c: hang(-6, 0, 6, -45), wound: 4 },
  // (one foot, then the other: set down wide, and she straightens on them)
  { f: 13, p: { ...END, ...L(8, 5.4, 3, 0, 20, 18), px: -2, pz: -6, bend: 14, faceUp: -10, ...rh(9, -5, -11) }, c: hang(8, -6, 7, -45), wound: 4 },
  { f: 16, p: { ...END, pz: -5.6, bend: 10, faceUp: -4, ...rh(9, -4, -9) }, c: hang(-4, 0, 8, -45), wound: 4 },
  // (once round the fist: the arm goes up and round, the iron with it)
  { f: 21, p: { ...END, bend: 0, side: -4, faceUp: 4, ...rh(9, -12, 0) }, c: hang(40, -58, 6, -45), wound: 4 },
  { f: 25, p: { ...END, bend: -2, side: 2, faceUp: 6, ...rh(9, -11, 2) }, c: hang(-50, -52, 4, -100), wound: 5 },
  { f: 30, p: { ...END, bend: 0, faceUp: 7, ...rh(1, -15.5, -7), ...HEART }, c: hang(8, -6, 5, -70), wound: 5, open: 2 },
  { f: 42, p: { ...END, bend: 1, faceUp: 8, ...rh(0.5, -15, -9), ...HEART }, c: hang(-4, 0, 5, -70), wound: 5, open: 2, heat: 1.8 },
  { f: 54, p: { ...END, bend: 2, faceUp: 6, ...rh(0.5, -14.6, -10), ...HEART }, c: hang(2, 0, 5, -70), wound: 5, open: 2, heat: 1.2 },
  { f: 66, p: { ...END, bend: 6, faceUp: -40, ...rh(0.5, -14, -11.4), ...HEART }, c: hang(0, 0, 5, -70), wound: 5, open: 2, heat: 0.7 },
  { f: 80, p: { ...END, bend: 7, faceUp: -44, ...rh(0.5, -14, -11.6), ...HEART }, c: hang(0, 0, 5, -70), wound: 5, open: 2, heat: 0 },
]);

export const MOVES: Record<string, Move> = Object.fromEntries([stand, standCoals, standChain, run, town, walk, tap1, tap2, tap3, ward, wardOn, wardEnd, roll, bigIn, big(0), grown(1), big(1), grown(2), big(2), bigGo, bigEnd, struckF, struckB, fall].map((m) => [m.name, m]));
