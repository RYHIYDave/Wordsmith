// HOW THE CLERIC MOVES: a flail in her right hand, a shield of light before her left palm, and a broad woman who puts her whole back into both.
//   ONE    the flail from over her shoulder round and across at breast height, the chain taut as it lands
//   TWO    the shield shoved flat into them, off her back leg; the ball goes round behind her head meanwhile
//   THREE  the ball once round over her head and out straight, to the chain's full length
// The haft leads, the chain comes after it, the ball last and furthest: a haft as long as her forearm, six links, never more (only Judgement lets out chain).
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
/** Where the iron is at a key: round her (az, out, up), or hanging from her fist (swung forward and to her left by so many degrees, so long a chain). */
type Iron = { az: number; r: number; z: number } | { fwd: number; left: number; long: number; about: number };
/** `long`: how much chain is out. `h`: which way the haft points (forward, left, up), and `hw` how much it does so (0: toward the ball). `s`, `grown`, `flare`,
 * `facets`: the shield (cleric_anew.ts `Pose.pane`). */
interface Extra { open?: number; long?: number; h?: V3; hw?: number; heat?: number; loose?: number; s?: number; grown?: number; flare?: number; facets?: number; /** Wind from before her: her veil and her skirt blown back by so many dots. */ gust?: number; /** She strides: where she is in her two steps (0 to 1). Her habit is open in front and the legs come through it (cleric_anew.ts `Pose.robe`). */ stride?: number }
interface Key extends Extra { f: number; p: P; c: Iron }
/** A move of hers. `frames`: how many pictures; `loop`: it goes round. `hit`: the picture its blow lands in. */
export interface Move { name: string; frames: number; loop?: boolean; hit?: number; at(t: number): Raw; how: string; held?: boolean }
interface Raw { q: Bones; iron: V3; open: number; long: number; h: V3; hw: number; heat: number; loose: number; s: number; grown: number; flare: number; facets: number; gust?: number; stride?: number }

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
const HEART: P = lc(9.2, -1, -11.6, 8);
/** ... or, wherever there may be a fight, the shield before her: the forearm level, the palm open. */
const GUARD: P = lh(14, 0, -9.5, 6);
/** The haft as she carries it: forward from her hip and up, the ball hanging before her knee (the forward rule, HELPERS.md 27). */
const CARRY: V3 = norm([0.68, -0.1, 0.72]);
export const REST: Bones = { ...standing(B), pz: -1.8, yaw: -6, twist: 0, bend: 2, faceTurn: -2, faceUp: 2, ...L(4.5, 3.2), ...Rf(-4.5, -3.2), side: -1, ...rh(7, -4, -11.5, 0), ...GUARD } as Bones;
/** The haft from her fist to its end; the chain: six links. */
export const HAFT = 13, LONG = 24;

const FIELDS = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'faceTurn', 'faceUp', 'faceTilt', 'lhx', 'lhy', 'lhz', 'rhx', 'rhy', 'rhz', 'le', 're', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp', 'out'] as const;
/** The flail's middle hangs this far under the ring its chain is made fast to. */
export const RING = 7.6;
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
  const p = hung(add(s.handR, mul(norm(k.h ?? CARRY), HAFT)), k.c), az = Math.atan2(p[1], p[0]) / D;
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
  const of = (g: (k: Key) => number): ((t: number) => number) => curve(T, keys.map(g)), hand = (k: Key): number => k.hw ?? ('az' in k.c ? 0 : 1);
  const long = of((k) => k.long ?? LONG), heat = of((k) => k.heat ?? 1.4), loose = of((k) => k.loose ?? 0), hw = of(hand), hx = [0, 1, 2].map((i) => of((k) => (k.h ?? CARRY)[i])), sh = of((k) => k.s ?? 1), grown = of((k) => k.grown ?? 0), flare = of((k) => k.flare ?? 0), gust = of((k) => k.gust ?? 0);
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
      return { q: q as unknown as Bones, iron: [cosd(az) * r, sind(az) * r, cs[2](f)], open: keys[i].open ?? 1, long: long(f), h: [hx[0](f), hx[1](f), hx[2](f)], hw: hw(f), heat: heat(f), loose: loose(f), s: sh(f), grown: grown(f), flare: flare(f), facets: keys[i].facets ?? 4, gust: gust(f) };
    },
  };
}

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
  const gust = now.gust ?? 0, head = add(mul(sub(s.head, s2.head), -0.75), [-gust, 0, gust * 0.3]);
  const b1 = was(1), v = sub(now.iron, b1.iron);
  // THE FLAIL: the haft points where the ball is about to be (or as she carries it); from its end the chain, straight when it is taut, bellied when it is not
  const soon = m.at(wrap(t + 0.5 * FR)).iron, to = norm(sub(lerp3(now.iron, soon, 0.6), s.handR), [1, 0, 0]), hw = clamp(now.hw);
  const haft = norm(add(mul(to, 1 - hw), mul(norm(now.h, CARRY), hw)), to), tip = add(s.handR, mul(haft, HAFT));
  let iron = now.iron, d = sub(iron, tip), out = len(d);
  if (out > now.long + RING) { iron = add(tip, mul(d, (now.long + RING) / out)); out = now.long + RING; d = sub(iron, tip); }
  // (the ball is never nearer the haft's end than it can hang)
  const least = now.long < 15 ? 0.1 : RING + 5;
  if (out < least) { iron = add(tip, mul(norm(d, [0, 0, -1]), least)); out = least; }
  if (iron[2] < 7) iron = [iron[0], iron[1], 7];
  const pull = norm(sub(tip, iron), [0, 0, 1]), slackness = clamp(1 - (out - RING) / now.long), up = norm(add(pull, [0, 0, (slackness + now.loose) * 1.2]), [0, 0, 1]);
  const ringAt = add(iron, mul(up, RING - 0.6)), chord = len(sub(ringAt, tip)), sag = 0.8 * Math.sqrt(Math.max(0, now.long * now.long - chord * chord)) / 2;
  const speed = len(v), belly = mul(norm(add([0, 0, -1], mul(v, speed > 0.5 ? -0.08 : 0)), [0, 0, -1]), sag);
  const N = 8, chain: V3[] = [];
  for (let i = 0; i <= N; i++) { const u = i / N, q = add(lerp3(tip, ringAt, u), mul(belly, 4 * u * (1 - u))); chain.push(q[2] < 0.8 ? [q[0], q[1], 0.8] : q); }
  return {
    s, tip, chain, iron, up, turn: 24, open: now.open, heat: now.heat, pane: { s: clamp(now.s), grown: clamp(now.grown), flare: clamp(now.flare), facets: now.facets },
    lag: [lag[0] - gust * 0.5, lag[1], clamp(lag[2], -2.5, 3.5)], spun: clamp(-turned * 0.5, -30, 30), fling: clamp(Math.abs(turned) * 0.06 + Math.max(0, s2.pelvis[2] - s.pelvis[2]) * 0.3, 0, 3.6),
    veil: len(head) > 8 + gust ? mul(head, (8 + gust) / len(head)) : head,
    ...(now.stride === undefined ? {} : { robe: { at: now.stride, was: [s, ...[1, 2, 3, 4].map((n) => solve(B, was(n).q as Posed))] } }),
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
    return { q: w.q as unknown as Bones, iron: [cosd(w.c[0]) * w.c[1], sind(w.c[0]) * w.c[1], w.c[2]], open: k.open ?? 1, long: k.long ?? LONG, h: k.h ?? CARRY, hw: k.hw ?? ('az' in k.c ? 0 : 1), heat: k.heat ?? 1.4, loose: k.loose ?? 0, s: k.s ?? 1, grown: k.grown ?? 0, flare: k.flare ?? 0, facets: k.facets ?? 4, gust: k.gust ?? 0, stride: k.stride };
  };
  return { name, how, frames, at, ...more };
};
const stand = fn('stand', 'breathes; the ball swings a hand to each side, the shield stands before her', 60, (f) => {
  const w = wave(f, 60);
  return { p: { pz: -1.8 - 0.35 * (1 - w), bend: 2 + 0.8 * (1 - w), rhz: -11.5 - 0.3 * (1 - w), lhz: -9.5 - 0.4 * (1 - w) }, c: hang(5 * w, -2 - 3 * w, LONG, -25) };
}, { loop: true });
/** Now and then: she lifts the ball before her on its chain and looks at it. */
const standCoals = keyed('stand_coals', 'lifts the haft before her and looks the ball over', [
  { f: 0, p: {}, c: hang(5, -5, LONG, -25) },
  { f: 14, p: { ...rh(12, -5, -2, 10), yaw: -8, bend: -1, faceUp: -4 }, c: hang(3, 3, LONG, 0), h: [0.45, 0.1, 0.9] },
  { f: 34, p: { ...rh(12, -5, -2, 10), yaw: -8, bend: 3, faceUp: -12 }, c: hang(-3, 0, LONG, 0), h: [0.45, 0.1, 0.9] },
  { f: 54, p: {}, c: hang(5, -5, LONG, -25) },
]);
/** Now and then: the ball once round beside her. */
const standChain = keyed('stand_chain', 'swings the ball forward and back and lets it hang', [
  { f: 0, p: {}, c: hang(5, -5, LONG, -25) },
  { f: 7, p: { side: 2, yaw: -10, ...lh(14, 0.8, -9.5, 9) }, c: hang(-34, -4, LONG, -40) },
  { f: 15, p: { side: -2, yaw: -6, ...lh(14, 0.8, -9.5, 9) }, c: hang(50, 0, LONG, -15) },
  { f: 24, p: {}, c: hang(-18, -3, LONG, -30) },
  { f: 32, p: {}, c: hang(10, -3, LONG, -25) }, { f: 38, p: {}, c: hang(5, -5, LONG, -25) },
]);
const town = fn('town_stand', 'at ease: her feet closer, the chain wound short, the coals low', 60, (f) => {
  const w = wave(f, 60);
  return { p: { pz: -0.8 - 0.3 * (1 - w), yaw: -4, twist: 0, bend: 0.5 + 0.7 * (1 - w), faceTurn: 0, faceUp: 0, ...L(1.5, 1.6), ...Rf(-1.5, -1.6, 0, 0, -20, -14), side: -1.5, ...rh(6.5, -4, -12 - 0.3 * (1 - w), 0), ...HEART }, c: hang(3 * w, -2 + 2 * w, LONG, -25), open: 2, heat: 0.8, s: 0 };
}, { loop: true });

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// GOING: a warrior nun striding into battle: upright, heavy, certain. Heel down, the weight rolls over it, the other leg pushes off; the habit is open in
// front and each leg comes through it in turn. Shoulders against hips, the shield close before her side, the haft low at her hip on a short chain, the ball
// there and back once in two steps beside her knee, clear of the floor. (One gait for the floors and for the town, where the shield is away.)
/** What the floor goes under her in two steps, in tiles and in her own lengths (39.19 to a tile, seen from the side as the game sees it). */
export const STRIDE = 2.453, UNITS = 39.19;
/** The chain on the way: two turns of it are round the haft, so many dots are out. */
export const SHORT = 9;
const STANDS = 0.38;
interface Gait { reach: number; kick: number; lean: number; bend: number; sink: number; bob: number; hips: number; toes: number; /** Another stride than her run's (in tiles), and how much of it a foot stands. */ tiles?: number; stance?: number }
function going(g: Gait, ph: number): P {
  const goes = (g.tiles ?? STRIDE) * UNITS, STANCE = g.stance ?? STANDS, rolls = (p: number): number => (p > 0 ? B.ball * (1 - cosd(p)) + B.ankle * sind(p) : 0), back = g.reach - goes * STANCE + rolls(g.toes);
  const foot = (phase: number): { x: number; z: number; p: number } => {
    const h = ((phase % 1) + 1) % 1;
    // (on the floor: just as fast as the floor; the heel first, then the whole sole, then over the ball of the foot, which stays where it is)
    if (h < STANCE) { const u = h / STANCE, p = u < 0.16 ? -15 * (1 - u / 0.16) : u < 0.5 ? 0 : g.toes * ((u - 0.5) / 0.5) ** 1.5; return { x: g.reach - goes * h + rolls(p), z: onToes(p), p }; }
    const v = (h - STANCE) / (1 - STANCE), m = -goes * (1 - STANCE) * 0.5, x = (2 * v ** 3 - 3 * v ** 2 + 1) * back + (v ** 3 - 2 * v ** 2 + v) * m + (3 * v ** 2 - 2 * v ** 3) * g.reach + (v ** 3 - v ** 2) * m;
    const p = v < 0.24 ? g.toes + 16 * Math.sin((v / 0.24) * Math.PI / 2) : g.toes + 16 - (g.toes + 31) * (0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, (v - 0.24) / 0.62)));
    return { x, z: onToes(g.toes) * (1 - v) ** 2 + g.kick * Math.sin(Math.PI * v ** 0.72) ** 1.15, p };
  };
  const turn = Math.cos((ph - 0.02) * Math.PI * 2), l = foot(ph), r = foot(ph + 0.5), down = Math.cos((ph - 0.13) * Math.PI * 4), over = Math.sin((ph + 0.06) * Math.PI * 2);
  return { px: 1, py: 0.9 * over, pz: -g.sink - g.bob * down, yaw: -3 - g.hips * turn, pitch: g.lean, roll: -1.8 * over, twist: 2.1 * g.hips * turn, bend: g.bend + 0.8 * down, side: 1.6 * over,
    faceTurn: 0, faceUp: 2, lfx: l.x, lfy: -0.5, lfz: l.z, lfp: l.p, lft: 4, lk: 4, rfx: r.x, rfy: 0.5, rfz: r.z, rfp: r.p, rft: -4, rk: -4 };
}
/** The haft on the way: forward and up from her hip, so that the ball hangs beside her knee. */
const LOW: V3 = norm([0.62, -0.18, 0.76]);
const run = fn('run', 'strides: heel down, the weight over it, the leg out through the open habit; the ball beside her knee', 16, (f) => {
  const ph = f / 16, sw = Math.cos((ph - 0.03) * Math.PI * 2), w = Math.cos((ph - 0.24) * Math.PI * 2), b = Math.cos((ph - 0.17) * Math.PI * 4);
  return { p: { ...going({ reach: 15, kick: 6.5, lean: 4, bend: -2.5, sink: 4, bob: 1.2, hips: 8, toes: 46 }, ph), ...rh(4.6 + 1.6 * sw, -5.6, -15.5 + 0.5 * b, -4), ...lh(7.5 - 1.6 * sw, 3, -9.2 - 0.5 * b, 14) }, c: hang(-22 + 18 * w, -17, SHORT, -60), long: SHORT, h: LOW, heat: 1.6, gust: 8 + 1.6 * Math.cos((ph - 0.2) * Math.PI * 4), stride: ph };
}, { loop: true });
const walk = fn('town_walk', 'the same step at her ease: no shield, the free arm goes with it', 16, (f) => {
  const ph = f / 16, sw = Math.cos((ph - 0.03) * Math.PI * 2), w = Math.cos((ph - 0.24) * Math.PI * 2), b = Math.cos((ph - 0.17) * Math.PI * 4);
  return { p: { ...going({ reach: 15, kick: 5.4, lean: 2, bend: -2.5, sink: 3.8, bob: 1, hips: 7, toes: 44 }, ph), ...rh(4.6 + 1.5 * sw, -5.6, -15.5 + 0.4 * b, -4), ...lh(1.5 - 7 * sw, 3.6, -17.5 + 1.6 * Math.abs(sw), 6) }, c: hang(-22 + 16 * w, -17, SHORT, -60), long: SHORT, h: LOW, heat: 0.8, s: 0, open: 0, gust: 6 + 1.4 * Math.cos((ph - 0.2) * Math.PI * 4), stride: ph };
}, { loop: true });

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// THE TAP. Each blow lands in picture 8 (0.27 s); the next tap may take over from picture 13; left alone she is home again at 22 (0.73 s).
export const HIT = 8, NEXT = 13;
const REST0: Key = { f: 0, p: {}, c: hang(5, -5, LONG, -25) };
const ONE: Key[] = [
  REST0,
  // (hips first: she turns away from her mark, sits back on the right leg, and the haft goes up behind her shoulder with the ball after it)
  { f: 2.4, p: { ...L(9, 3, 1.5, 0, 4, 10), ...Rf(-9, -4, 0, 0, -56, -40), px: -4, pz: -4, yaw: -40, twist: -18, side: 6, faceTurn: 16, ...rh(-4, -12, 0), ...lh(15, 4, -6) }, c: O(-120, 30, 40) },
  { f: 6, p: { ...L(12, 3, 0, 22, 4, 12), ...Rf(-15, -5, 0, 0, -70, -48), px: -12, py: -2, pz: -6.5, yaw: -66, twist: -44, pitch: -7, bend: -8, side: 9, faceTurn: 44, ...rh(-12, -7, 9), ...lh(18, 0, -2) }, c: O(-176, 54, 62) },
  // THE STRIKE: the front foot stamps out, the hips tear round, the chest after them; the ball is still behind her ...
  { f: 7, p: { ...L(25, 5, 2.5, -8, 12, 12), ...Rf(-16, -5, 0, 28, -44, -30), px: 4, py: 1, pz: -6.5, yaw: -6, twist: -34, pitch: 4, bend: 2, side: 2, faceTurn: 14, ...rh(-2, -17, 8), ...lh(13, 5, -6) }, c: O(-112, 70, 62) },
  // ... and it comes round and across at breast height, the chain taut, her whole back in it
  { f: 8, p: { ...L(28, 6, 0, 0, 20, 14), ...Rf(-16, -4, 0, 48, -20, -14), px: 16, py: 3, pz: -9.4, yaw: 40, twist: 30, pitch: 16, bend: 8, side: -4, faceTurn: -18, ...rh(21, 1, -1), ...lh(15, 6, -8) }, c: O(-2, 100, 34) },
  { f: 9, p: { ...L(28, 6, 0, 0, 24, 18), ...Rf(-16, -4, 0, 50, -10, -8), px: 17, py: 4, pz: -10.1, yaw: 58, twist: 38, pitch: 14, bend: 10, side: -2, faceTurn: -20, ...rh(14, 15, -3), ...lh(17, 5, -9) }, c: O(40, 92, 30) },
  { f: 11, p: { ...L(28, 6, 0, 0, 30, 24), ...Rf(-15, -3, 0, 50, 0, 0), px: 14, py: 0, pz: -9.4, yaw: 72, twist: 42, pitch: 6, bend: 8, side: 4, faceTurn: -10, ...rh(-1, 18, 0), ...lh(17, 4, -9) }, c: O(100, 74, 30) },
  { f: 13, p: { ...L(28, 6, 0, 0, 32, 26), ...Rf(-14, -2, 0, 48, 4, 4), px: 11, py: -3, pz: -8.6, yaw: 76, twist: 42, pitch: 4, bend: 8, side: 6, faceTurn: -6, ...rh(-5, 15, 2), ...lh(17, 3, -9) }, c: O(142, 56, 34) },
  // (nothing follows: the ball swings on low behind her and she comes up over her feet)
  { f: 17, p: { ...L(18, 5, 1.6, 0, 22, 18), ...Rf(-11, -3, 0, 24, -14, -10), px: 4, py: 0, pz: -6, yaw: 24, twist: 12, pitch: 3, bend: 6, faceTurn: 2, ...rh(3, -4, 6), ...lh(12, 4, -9) }, c: O(236, 40, 52), heat: 1.4 },
  { f: 19.5, p: { ...L(9, 3.4), ...Rf(-6, -3, 1, 0), px: 1, pz: -3, yaw: -6, twist: 4, bend: 4, ...rh(7, -3, -8) }, c: O(318, 28, 16), hw: 0.7, heat: 1.4 },
  { ...REST0, f: 22, c: hang(5, -5, LONG, 335) },
];
const TWO: Key[] = [
  { ...ONE[7], f: 0 },
  // (she is wound the other way already, her left shoulder back: she sinks on the back leg and draws the shield in to it, while the ball goes up behind her)
  { f: 3, p: { ...L(27, 6, 0, 0, 30, 24), ...Rf(-15, -3, 0, 20, 8, 6), px: -3, py: -2, pz: -9.4, yaw: 78, twist: 30, pitch: -2, bend: 6, side: 0, faceTurn: -40, ...rh(-6, 4, 16), ...lh(2, 9, -4, 10) }, c: O(172, 34, 84), flare: 0.15 },
  { f: 6, p: { ...L(20, 6, 3, 10, 24, 20), ...Rf(-19, -3, 0, 0, 10, 8), px: -13, py: -1, pz: -9.2, yaw: 72, twist: 26, pitch: -8, bend: 12, side: 2, faceTurn: -50, faceUp: 6, ...rh(-10, -4, 14), ...lh(3, 8, -4, 14) }, c: O(222, 38, 78), flare: 0.35 },
  // THE SHOVE: the back leg drives, the front foot stamps, hips, back, shoulder, and the pane goes flat into them with all of her behind it
  { f: 7, p: { ...L(30, 5, 3, -8, 10, 12), ...Rf(-18, -4, 0, 34, -6, -6), px: 5, py: 0, pz: -7.9, yaw: 26, twist: 4, pitch: 14, bend: 10, side: 0, faceTurn: -16, faceUp: 4, ...rh(-5, -5, 14), ...lh(15, 4, -11, 6) }, c: O(204, 36, 66), flare: 0.6 },
  { f: 8, p: { ...L(30, 5, 0, 0, 4, 10), ...Rf(-17, -4, 0, 60, -14, -10), px: 23, py: -1, pz: -8.6, yaw: -28, twist: -26, pitch: 21, bend: 10, side: 0, faceTurn: 26, faceUp: 8, ...rh(-6, -5, 14), ...lh(21.5, 1, -5, 6) }, c: O(194, 30, 58), flare: 1, grown: 0.12 },
  { f: 9.5, p: { ...L(30, 5, 0, 0, 4, 10), ...Rf(-17, -4, 0, 63, -14, -10), px: 26, py: -1, pz: -9.2, yaw: -34, twist: -28, pitch: 23, bend: 11, side: 0, faceTurn: 28, faceUp: 10, ...rh(-6, -5, 14), ...lh(21.5, 0, -4, 6) }, c: O(192, 30, 54), flare: 0.8, grown: 0.12 },
  { f: 11, p: { ...L(30, 5, 0, 0, 4, 10), ...Rf(-18, -4, 0, 56, -18, -14), px: 20, py: 0, pz: -8.6, yaw: -36, twist: -24, pitch: 20, bend: 8, side: 0, faceTurn: 24, faceUp: 8, ...rh(-5, -5, 15), ...lh(19, 0, -5, 6) }, c: O(196, 34, 58), flare: 0.35 },
  { f: 13, p: { ...L(31, 5, 0, 0, 4, 10), ...Rf(-17, -4, 0, 44, -26, -10), px: 13, py: 0, pz: -9.4, yaw: -40, twist: -22, pitch: 10, bend: 5, side: 2, faceTurn: 24, faceUp: 4, ...rh(-4, -5, 16), ...lh(17, 1, -6, 6) }, c: O(204, 40, 66), flare: 0 },
  { f: 17, p: { ...L(20, 4.6, 1.6, 0, 4, 6), ...Rf(-11, -5, 0, 10, -36, -28), px: 3, py: 0, pz: -6, yaw: -26, twist: -10, pitch: 2, bend: 2, faceTurn: 8, ...rh(5, -4, 2) }, c: O(300, 34, 44), hw: 0.5, heat: 1.4 },
  { ...REST0, f: 22, c: hang(5, -5, LONG, 335) },
];
const THREE: Key[] = [
  { ...TWO[7], f: 0 },
  // (the ball once round over her head, she under it, drawing herself up and back)
  { f: 2, p: { ...L(27, 5, 1.6, 0, 6, 10), ...Rf(-16, -5, 0, 14, -42, -32), px: 2, py: 0, pz: -6, yaw: -36, twist: -18, pitch: -2, bend: -4, side: 5, faceTurn: 22, faceUp: 6, ...rh(3, -6, 18), ...lh(17, 0, -5) }, c: O(330, 46, 84) },
  { f: 4, p: { ...L(17, 5, 3, 10, 4, 10), ...Rf(-15, -5, 0, 6, -50, -38), px: -6, py: 0, pz: -4, yaw: -40, twist: -24, pitch: -8, bend: -10, side: 0, faceTurn: 26, faceUp: 8, ...rh(2, -1, 19.5), ...lh(18, 0, -4) }, c: O(500, 46, 88) },
  { f: 5, p: { ...L(14, 4, 4, 14, 4, 10), ...Rf(-16, -5, 0, 14, -52, -40), px: -12, py: 0, pz: -8, yaw: -52, twist: -34, pitch: -12, bend: -14, side: 6, faceTurn: 40, faceUp: 8, ...rh(-7, -8, 16), ...lh(18, 0, -4) }, c: O(545, 50, 80) },
  { f: 6, p: { ...L(14, 4, 4, 14, 4, 10), ...Rf(-16, -5, 0, 14, -52, -40), px: -12, py: 0, pz: -8, yaw: -52, twist: -34, pitch: -12, bend: -14, side: 6, faceTurn: 40, faceUp: 8, ...rh(-7, -8, 16), ...lh(18, 0, -4) }, c: O(550, 54, 76) },
  // THE STRIKE: she goes after it with the whole of her, one line from the back heel over her shoulder to the ball
  { f: 7, p: { ...L(29, 5, 5, -10, 4, 12), ...Rf(-17, -4, 0, 46, -20, -14), px: 8, py: 0, pz: -7, yaw: 2, twist: -10, pitch: 16, bend: 2, side: 2, faceTurn: 6, faceUp: 6, ...rh(6, -8, 17), ...lh(12, 7, -4) }, c: O(630, 34, 96) },
  { f: 8, p: { ...L(31, 5, 0, 0, 8, 10), ...Rf(-18, -4, 0, 66, -8, -6), px: 25, py: 0, pz: -8.6, yaw: 40, twist: 28, pitch: 26, bend: 12, side: 0, faceTurn: -20, faceUp: 8, ...rh(22, 1, 1), ...lh(15, 6, -8) }, c: O(720, 128, 34) },
  { f: 9, p: { ...L(31, 5, 0, 0, 8, 10), ...Rf(-18, -4, 0, 68, -8, -6), px: 28, py: 0, pz: -9.8, yaw: 44, twist: 30, pitch: 29, bend: 13, faceTurn: -20, faceUp: 10, ...rh(22, 0, 0), ...lh(15, 6, -8) }, c: O(719, 130, 28) },
  { f: 11, p: { ...L(31, 5, 0, 0, 8, 10), ...Rf(-17, -4, 0, 60, -10, -8), px: 22, py: 0, pz: -9.2, yaw: 26, twist: 16, pitch: 19, bend: 10, faceTurn: -8, faceUp: 8, ...rh(17, -3, 0), ...lh(12, 5, -7) }, c: O(716, 92, 12) },
  { f: 13, p: { ...L(31, 5, 0, 0, 8, 10), ...Rf(-17, -4, 0, 46, -16, -12), px: 14, py: 0, pz: -8.6, yaw: 4, twist: -2, pitch: 13, bend: 8, faceTurn: 0, faceUp: 6, ...rh(11, -3, -5), ...lh(13, 3, -8) }, c: O(712, 62, 9), hw: 0.3 },
  { f: 17, p: { ...L(20, 4, 2, 0, 10, 10), ...Rf(-10, -4, 0, 10, -28, -22), px: 2, pz: -6, yaw: -14, twist: -8, pitch: 2, bend: 5, ...rh(9, -2, -8), ...lh(12, 5, -9) }, c: O(702, 38, 9), hw: 0.8, heat: 1.4 },
  { ...REST0, f: 22, c: hang(5, -5, LONG, 695) },
];
const tap = (n: string, how: string, k: Key[]): Move => keyed(n, how, k.map((x) => ({ ...x, heat: x.heat ?? (n !== 'tap2' && x.f >= 6 && x.f <= 12 ? 2.8 : n === 'tap2' && x.f === 0 ? 1.8 : 1.8) })), { hit: HIT });
const tap1 = tap('tap1', 'from over her shoulder round and across at breast height, her whole back in it', ONE);
const tap2 = tap('tap2', 'the shield flat into them, off her back leg; it flares from edge to edge', TWO);
const tap3 = tap('tap3', 'once round over her head and out straight to its full length', THREE);

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// THE HOLD, THE WARD: the free hand thrown out and the pane stands before it (cleric_fx.ts). It stands from picture 4.
const WARD: P = { ...L(17, 4, 0, 0, 6, 10), ...Rf(-17, -5, 0, 0, -58, -42), px: -3, pz: -8, yaw: 14, twist: 8, pitch: 10, bend: 5, side: 0, faceTurn: -10, faceUp: 6, ...lh(20, 3, 1, 0), ...rh(6, -5.6, -11, -4) };
const ward = keyed('hold', 'the back foot planted, the palm thrown forward: the shield she carries grows to twice her height', [
  REST0,
  { f: 2, p: { ...L(9, 3.5, 3, 0, 8, 10), ...Rf(-13, -4.4, 1.5, 0, -50, -38), px: -5, pz: -5, yaw: 24, twist: 14, bend: -3, faceTurn: -20, ...lh(11, 6, -4), ...rh(5, -4, -11) }, c: hang(-20, -5, LONG, -40), flare: 0.3 },
  // (from here on it is also what is shown when a blow is caught: driven back over her back leg, and into it again with her shoulder)
  { f: 4, p: { ...WARD, px: -9, pz: -8.6, pitch: 1, bend: 1, yaw: 22, ...lh(17, 4, 1, 0) }, c: hang(-29, -3, LONG, -30), grown: 0.9, flare: 0.8, heat: 1.8, gust: 5 },
  { f: 6, p: { ...WARD, px: 1.5, pz: -9.6, pitch: 15, bend: 8 }, c: hang(-20, -3, LONG, -30), grown: 1, flare: 0.4, heat: 1.8 },
  { f: 8, p: WARD, c: hang(-4, -3, LONG, -30), grown: 1, heat: 1.8 },
]);
const wardOn = fn('hold_on', 'leans into it, trembling with what it takes', 20, (f) => {
  const w = wave(f, 20);
  return { p: { ...WARD, px: -3 + 0.4 * (1 - w), pz: -8 - 0.4 * (1 - w), bend: 5 + 0.7 * (1 - w) }, c: hang(-6 * w, -3, LONG, -30), grown: 1, heat: 1.8 };
}, { loop: true });
/** BEHIND HER WARD she goes at half her pace: low, short steps, the pane as still as when she stands. */
export const WARD_STRIDE = 1.4;
const HELD = solve(B, { ...REST, ...WARD } as Posed).handL;
const wardWalk = fn('hold_walk', 'behind her ward, low, step by step into them; the ward does not stir', 16, (f) => {
  const ph = f / 16, sw = Math.cos((ph - 0.03) * Math.PI * 2), w = Math.cos((ph - 0.24) * Math.PI * 2);
  return { p: { ...going({ reach: 12, kick: 4, lean: 10, bend: 5, sink: 7.4, bob: 0.6, hips: 0, toes: 40, tiles: WARD_STRIDE, stance: 0.54 }, ph), px: -3, py: 0, yaw: 14 - 3 * sw, twist: 8 + 3 * sw, faceTurn: -10, faceUp: 6, ...rh(5.5 + sw, -5.6, -14.6, -4), lhIn: 2, lhx: HELD[0], lhy: HELD[1], lhz: HELD[2], le: 0 }, c: hang(-14 + 10 * w, -17, SHORT, -60), long: SHORT, h: LOW, grown: 1, heat: 1.8, gust: 3, stride: ph };
}, { loop: true });
const wardEnd = keyed('hold_end', 'she shoves it out from her whole back and it bursts forward with all it took', [
  { f: 0, p: WARD, c: hang(-4, -3, LONG, -30), grown: 1, heat: 1.8 },
  { f: 3, p: { ...WARD, px: -10, pz: -11, yaw: 34, twist: 20, bend: -2, pitch: -4, faceTurn: -30, ...lh(12, 2, 0), ...rh(4, -3, -11) }, c: hang(-16, -3, LONG, -30), grown: 1, flare: 0.7, heat: 1.8 },
  // (it goes out of her hand: all her weight over the front foot, the arm at its full length, the palm open, the back leg one line with her back, and what bursts from her blows her veil out behind her)
  { f: 4, p: { ...WARD, ...L(31, 5, 1, 0, 8, 10), ...Rf(-18, -5, 0, 52, -30, -22), px: 17, pz: -9, yaw: -18, twist: -18, pitch: 23, bend: 9, faceTurn: 18, ...lh(22, 0, 0), ...rh(-1, -5, -10) }, c: hang(-40, -3, LONG, -30), grown: 1, flare: 1, s: 1, heat: 1.8, gust: 7 },
  { f: 5.5, p: { ...WARD, ...L(32, 5, 0, 0, 8, 10), ...Rf(-18, -5, 0, 62, -30, -22), px: 22, pz: -11, yaw: -26, twist: -24, pitch: 28, bend: 12, faceTurn: 24, ...lh(22, -1, 2), ...rh(-3, -5, -9) }, c: hang(-46, -3, LONG, -30), s: 0, heat: 1.8, gust: 15 },
  { f: 8, p: { ...WARD, ...L(32, 5, 0, 0, 8, 10), ...Rf(-18, -5, 0, 63, -30, -22), px: 23.5, pz: -11.6, yaw: -27, twist: -23, pitch: 28, bend: 12, faceTurn: 24, ...lh(22, 0, 1), ...rh(-1, -4, -10) }, c: hang(-18, -3, LONG, -30), s: 0, heat: 1.8, gust: 15 },
  { f: 12, p: { ...WARD, ...L(32, 5, 0, 0, 8, 10), ...Rf(-18, -5, 0, 58, -30, -22), px: 20, pz: -10.4, yaw: -22, twist: -17, pitch: 22, bend: 10, faceTurn: 20, ...lh(20, 1, -1), ...rh(3, -3, -10) }, c: hang(12, -3, LONG, -30), s: 0, heat: 1.6, gust: 7 },
  { f: 17, p: { ...L(20, 4, 0, 0, 8, 10), ...Rf(-12, -4, 0, 20, -40, -30), px: 6, pz: -6, yaw: -10, twist: -6, pitch: 8, bend: 5, ...lh(14, 3, -6), ...rh(7, -2, -12) }, c: hang(10, -3, LONG, -30), s: 0.3 },
  { f: 22, p: {}, c: hang(5, -5, LONG, -25) },
], { hit: 4 });

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// THE ROLL: heavy, over her right shoulder, the iron hugged to her; nine pictures over (0.30 s, the game carries her), four to come up behind it
const roll = ((): Move => {
  const hipH = B.ankle + B.shank + B.thigh;
  const ball = (theta: number, more: P = {}): P => {
    const a = theta * D, at = (f: number, u: number): [number, number] => [Math.cos(a) * f + Math.sin(a) * u, -Math.sin(a) * f + Math.cos(a) * u];
    const [hx, hz] = at(-4.5, -7.5), [fx, fz] = at(6.5, -7.5), [kx, kz] = at(8, 3.5), z = 14.6 + hz, tip = Math.sin(a) * 16, down = ((theta + 30) % 360 + 360) % 360, low = down < 90 ? onToes(down) + 0.6 : 0;
    return { px: hx, py: 0, pz: z - hipH, pitch: theta, yaw: -14, roll: tip, twist: -8, bend: 70, faceTurn: 0, faceUp: -theta - 100, lfx: hx + fx, lfy: 1, lfz: Math.max(low, z + fz - B.ankle), lfp: theta + 30, lk: 0, lkUp: 52 - theta,
      rfx: hx + fx - 2, rfy: -1, rfz: Math.max(low, z + fz - B.ankle), rfp: theta + 30, rk: 0, rkUp: 52 - theta, lhIn: 2, lhx: hx + kx, lhy: 4, lhz: z + kz, rhIn: 2, rhx: hx + kx, rhy: -4, rhz: z + kz, ...more } as P;
  };
  // (the ball hugged to her right side)
  const tucked = (theta: number): Iron => { const a = theta * D, f = 5, u = 0, x = -4.5 * Math.cos(a) - 7.5 * Math.sin(a) + 4 + Math.cos(a) * f + Math.sin(a) * u; return { az: Math.atan2(-14, x) / D, r: Math.hypot(14, x), z: Math.max(8, 14.6 - Math.sin(a) * f + Math.cos(a) * u) }; };
  const keys: Key[] = [
    { f: 0, p: { ...L(9, 3, 0, 0), ...Rf(-8, -3, 0, 20), px: 3, pz: -9, pitch: 24, bend: 26, yaw: -24, twist: -14, faceUp: -14, ...rc(9, 3, -10), ...lc(10, -2, -10) }, c: O(-50, 22, 20), long: 12, s: 0.55, open: 0 },
    { f: 1, p: { ...L(9, 3, 0, 20), ...Rf(-9, -3, 2, 50), px: 8, pz: -16, pitch: 62, bend: 46, yaw: -24, twist: -14, faceUp: -70, ...rc(9, 4, -10), ...lc(10, -3, -10) }, c: O(-60, 18, 13), long: 6, s: 0, open: 0 },
  ];
  for (let i = 0; i <= 6; i++) { const th = 92 + (270 * i) / 6; keys.push({ f: 2 + i * 0.95, p: ball(th), c: tucked(th), s: 0, open: 0, long: 6 }); }
  // (up on one knee behind it, the iron already swinging out)
  keys.push({ f: 9, p: { ...L(13, 4, 0, 0, 10, 10), ...Rf(-14, -3, 0, 56, -14, -10), px: 1, pz: -17, pitch: 378, bend: 20, yaw: -16, twist: 0, faceUp: -4, ...rh(11, -2, -6), ...lh(15, 1, -4) }, c: O(-14, 38, 12), s: 0.4 });
  keys.push({ f: 11, p: { ...L(12, 4, 0, 0, 10, 10), ...Rf(-13, -3, 0, 40, -20, -16), px: 1, pz: -11, pitch: 370, bend: 14, yaw: -16, faceUp: -2, ...rh(9, -2, -9), ...lh(15, 0, -7) }, c: O(-20, 32, 11), hw: 0.8, s: 1, flare: 0.5 });
  keys.push({ f: 13, p: { pitch: 360 }, c: hang(5, -5, LONG, -25) });
  // (the feet and the hands of the tucked pictures are where the ball has them: told straight from picture to picture)
  const K = keys.map((k) => ({ ...k, w: whole(k) }));
  return { name: 'roll', how: 'heavy, over one shoulder, the iron hugged to her; up on one knee behind it', frames: 14,
    at(t) {
      const f = clamp(t / FR, 0, 13);
      let i = 0;
      while (i < K.length - 2 && f > K[i + 1].f) i++;
      const u = clamp((f - K[i].f) / (K[i + 1].f - K[i].f)), q = { ...REST, lhIn: 1, rhIn: 1 } as unknown as Record<string, number>;
      for (const n of FIELDS) q[n] = (K[i].w.q[n] ?? 0) * (1 - u) + (K[i + 1].w.q[n] ?? 0) * u;
      const c = [0, 1, 2].map((j) => K[i].w.c[j] * (1 - u) + K[i + 1].w.c[j] * u), m = (g: (k: Key) => number): number => g(K[i]) * (1 - u) + g(K[i + 1]) * u;
      return { q: q as unknown as Bones, iron: [cosd(c[0]) * c[1], sind(c[0]) * c[1], c[2]], open: K[i].open ?? 1, long: m((k) => k.long ?? LONG), h: CARRY, hw: m((k) => k.hw ?? ('az' in k.c ? 0 : 1)), heat: 1.2, loose: 0, s: m((k) => k.s ?? 1), grown: 0, flare: m((k) => k.flare ?? 0), facets: 4 };
    } };
})();

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// JUDGEMENT: feet wide, the iron round over her head; with each step a circle wider, faster, brighter, and she lower and leaning harder against it
interface Ring { r: number; n: number; deep: number; lean: number; wide: number; heat: number; high: number }
export const RINGS: readonly Ring[] = [
  { r: 46, n: 12, deep: 5, lean: 7, wide: 8, heat: 2.2, high: 94 }, { r: 62, n: 12, deep: 9, lean: 13, wide: 12, heat: 2.6, high: 102 }, { r: 80, n: 12, deep: 13, lean: 20, wide: 16, heat: 3, high: 110 },
];
/** How much chain a circle of that width wants: she lets it out link by link. */
const letOut = (r: number): number => Math.max(LONG, r - 13);
/** She with the iron at `az` over her head. It goes to her left (from her right, before her, to her left): the way of the first blow. */
function whirling(g: Ring, az: number): { p: P; c: Iron } & Extra {
  const c = cosd(az), n = sind(az), y = clamp(n) - clamp(-n);
  return { p: { ...L(g.wide, 3 + g.wide * 0.35, 0, 0, 22, 20), ...Rf(-g.wide, -3 - g.wide * 0.35, 0, 0, -40, -34), px: -c * g.lean * 0.34, py: -n * g.lean * 0.34, pz: -g.deep, yaw: -12 + 20 * y, twist: 12 * y, pitch: -c * g.lean * 0.5, bend: -c * g.lean * 0.6 - 3, roll: n * g.lean * 0.4, side: n * g.lean * 0.6,
    faceTurn: 8 * y, faceUp: 6, rhIn: 1, rhx: -1 + c * 5, rhy: -5 + n * 5, rhz: 19, re: 0, lhIn: 1, lhx: 16 - c * 2, lhy: 0.5 - n, lhz: -6 + g.lean * 0.1 * n, le: 0 }, c: O(az, g.r + 8, g.high + 5 * -c * (g.lean / 20)), long: letOut(g.r), heat: g.heat };
}
const START = -90;
const bigIn = keyed('big_in', 'plants her feet wide, throws the iron up and lets out chain: it goes round over her head', [
  REST0,
  { f: 3, p: { ...L(7, 4, 2.4, 0, 20, 18), ...Rf(-4.5, -3.2, 0, 0, -36, -30), pz: -6, yaw: -30, twist: -18, bend: 6, side: 6, ...rh(-3, -12, -9), ...lh(15, 4, -7) }, c: O(-128, 34, 14) },
  { f: 6, p: { ...L(7, 5.4, 0, 0, 22, 20), ...Rf(-6, -4.6, 2, 0, -38, -32), px: -2, pz: -3, yaw: 6, twist: 14, bend: -2, side: -6, ...rh(13, -5, 6), ...lh(14, 6, -5) }, c: O(-8, 46, 40), heat: 1.8 },
  ...[8, 10, 12, 14, 16, 18, 20, 22, 24].map((f, i) => { const w = whirling({ ...RINGS[0], r: 41 + i * 0.6 }, 40 + [0, 38, 80, 124, 170, 217, 266, 316, 368].map((a) => a * (290 / 368))[i]); return { f, ...w }; }),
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
// ON HER WAY UNDER IT (his words, 26 Dec 2026: “I should be able to move during the swipe+hold on the cleric”): the same circles, picture for picture, over a walk of her own. Two circles to a round of
// two steps, twenty-four pictures, so that whoever begins to walk or stops finds the iron where it was. Her legs step; the pull of the iron stays in her back and her hips, less wide.
/** How far one round of it carries her (tiles): half her pace. */
export const WHIRL_STRIDE = 1.84;
const LEGS = ['lfx', 'lfy', 'lfz', 'lfp', 'lft', 'lk', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'rk'] as const;
const stepping = (name: string, how: string, frames: number, over: (f: number) => Raw, loop = true): Move => ({
  name, how, frames, ...(loop ? { loop: true } : {}),
  at(t) {
    const f = t / FR, w = over(f), g = going({ reach: 11.5, kick: 4.6, lean: 0, bend: 0, sink: 5, bob: 0.9, hips: 0, toes: 40, tiles: WHIRL_STRIDE, stance: 0.54 }, f / 24) as unknown as Record<string, number>, q = { ...w.q } as unknown as Record<string, number>;
    for (const k of LEGS) q[k] = g[k];
    q.px = q.px * 0.5 + 1; q.py = q.py * 0.5 + g.py; q.pz = Math.max(q.pz * 0.55, -7) * 0.5 + g.pz; q.roll = q.roll * 0.6 + g.roll; q.side = q.side * 0.7 + g.side; q.pitch = q.pitch * 0.7 + 5;
    return { ...w, q: q as unknown as Bones };
  },
});
const round = (i: number): ((f: number) => Raw) => (f) => big(i).at((((f % 12) + 12) % 12) * FR);
const BIG_WALKS: Move[] = [
  stepping('big_walk_in', 'the iron thrown up and let out as she goes', 24, (f) => bigIn.at(Math.min(f, 24) * FR), false),
  stepping('big_walk_1', 'a circle over her head, and she walks under it', 24, round(0)),
  ...[1, 2].map((i) => stepping(`big_walk_${i + 1}`, 'the circle grows as she goes, and goes on', 36, (f) => (f < 12 ? grown(i).at(f * FR) : round(i)(f)))),
];
// LET GO: at the end of the circle the whole weight goes up behind her and over, out along the aim, and comes down there: her one blow into the floor.
const bigGo = keyed('big_go', 'the last round goes up behind her and over: all of it comes down along the aim', [
  { f: 0, ...whirling(RINGS[2], LOOP0) },
  { f: 2, ...whirling(RINGS[2], LOOP0 + 70) },
  // (the ball goes on round and up behind her; the shield is thrown wide, and she bends back like a bow)
  { f: 5, p: { ...L(13, 7, 0, 18, 12, 16), ...Rf(-18, -7, 0, 0, -52, -40), px: -12, py: 0, pz: -11, yaw: -42, twist: -30, pitch: -12, bend: -18, faceUp: 10, faceTurn: 40, ...rh(-9, -5, 16), ...lh(17, 1, 0) }, c: O(540, 84, 60), long: 46, heat: 3 },
  { f: 6, p: { ...L(14, 6, 5, 20, 8, 14), ...Rf(-16, -6, 0, 40, -34, -26), px: -6, pz: 0, yaw: -30, twist: -26, pitch: -8, bend: -22, faceUp: 14, faceTurn: 26, ...rh(-8, -5, 19), ...lh(16, 3, 1) }, c: O(540, 74, 98), long: 46, heat: 3 },
  { f: 7, p: { ...L(14, 6, 5, 20, 8, 14), ...Rf(-16, -6, 0, 40, -34, -26), px: -6, pz: 4, yaw: -30, twist: -26, pitch: -8, bend: -22, faceUp: 14, faceTurn: 26, ...rh(-8, -5, 19), ...lh(16, 3, 1) }, c: O(540, 66, 108), long: 47, heat: 3 },
  // (over the top)
  { f: 8, p: { ...L(28, 6, 7, 0, 6, 14), ...Rf(-15, -5, 1, 58, -18, -14), px: 8, pz: 2, yaw: 6, twist: 4, pitch: 14, bend: 0, faceUp: 4, faceTurn: 0, ...rh(9, 0, 19.5), ...lh(12, 6, -3) }, c: O(540, -66, 120), long: 48, heat: 3 },
  { f: 9, p: { ...L(34, 6, 0, 0, 6, 12), ...Rf(-17, -5, 0, 66, -10, -8), px: 20, pz: -13, yaw: 34, twist: 26, pitch: 32, bend: 26, faceUp: 2, faceTurn: -22, ...rh(20, 4, -6), ...lh(15, 7, -8) }, c: O(540, -134, 7), long: 62, heat: 3 },
  { f: 11, p: { ...L(34, 6, 0, 0, 6, 12), ...Rf(-17, -5, 0, 64, -10, -8), px: 22, pz: -15, yaw: 34, twist: 26, pitch: 34, bend: 30, faceUp: 6, faceTurn: -22, ...rh(19, 4, -9), ...lh(15, 7, -8) }, c: O(540, -134, 7), long: 62, heat: 3 },
  { f: 17, p: { ...L(34, 6, 0, 0, 6, 12), ...Rf(-17, -5, 0, 60, -12, -10), px: 21, pz: -14.5, yaw: 30, twist: 22, pitch: 31, bend: 27, faceUp: 10, faceTurn: -18, ...rh(19, 4, -9), ...lh(15, 7, -8) }, c: O(540, -134, 7), long: 62, heat: 2.8 },
], { hit: 9 });
const bigEnd = keyed('big_end', 'heaves the ball free with her back, the chain comes in link by link, and she stands', [
  { f: 0, p: { ...L(34, 6, 0, 0, 6, 12), ...Rf(-17, -5, 0, 60, -12, -10), px: 21, pz: -14.5, yaw: 30, twist: 22, pitch: 31, bend: 27, faceUp: 10, faceTurn: -18, ...rh(19, 4, -9), ...lh(15, 7, -8) }, c: O(0, 134, 7), long: 62, heat: 2.2 },
  { f: 5, p: { ...L(33, 6, 0, 0, 6, 12), ...Rf(-17, -5, 0, 12, -40, -30), px: 2, pz: -14, yaw: -14, twist: -10, pitch: 0, bend: 4, faceUp: 0, ...rh(18, 0, -5), ...lh(13, 5, -6) }, c: O(-2, 96, 8), long: 50, heat: 1.8 },
  { f: 9, p: { ...L(22, 5, 2, 0, 8, 12), ...Rf(-14, -5, 0, 0, -46, -36), px: -5, pz: -9, yaw: -30, twist: -22, pitch: -5, bend: -6, faceTurn: 16, ...rh(9, -4, -7), ...lh(14, 1, -8) }, c: O(-14, 52, 14), long: 34 },
  { f: 13, p: { ...L(10, 4), ...Rf(-8, -4), px: -1, pz: -4, yaw: -22, twist: -6, bend: 2, ...rh(8, -2, -11) }, c: O(-24, 32, 11), hw: 0.8 },
  { ...REST0, f: 18 },
]);

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// STRUCK: it takes a great deal to move her: the chest gives, one foot goes back and stamps, and the chin comes down again
const struckF = keyed('struck_f', 'rocked from in front: a foot goes back and stamps, the chin comes down again', [
  { f: 0, p: {}, c: hang(5, -5, LONG, -25) },
  { f: 2, p: { ...Rf(-15, -4, 3, 0, -36, -28), px: -11, pz: -4, yaw: -32, twist: -20, pitch: -15, bend: -20, side: 8, faceUp: 26, ...rh(9, -3, -6), ...lh(11, 2, -4) }, c: hang(46, -5, LONG, -25) },
  { f: 4, p: { ...Rf(-19, -5, 0, 0, -40, -32), px: -13, pz: -8.6, yaw: -30, twist: -14, pitch: -6, bend: -6, faceUp: 6, ...rh(6, -3, -11), ...lh(11, 2, -8) }, c: hang(14, -5, LONG, -25) },
  { f: 7, p: { ...Rf(-16, -5, 0, 0, -38, -30), px: -3, pz: -6, yaw: -10, twist: -2, pitch: 7, bend: 10, faceUp: -12 }, c: hang(-26, -5, LONG, -25) },
  { f: 11, p: {}, c: hang(5, -5, LONG, -25) },
]);
const struckB = keyed('struck_b', 'shoved from behind: a stamp forward, and a look over her shoulder', [
  { f: 0, p: {}, c: hang(5, -5, LONG, -25) },
  { f: 2, p: { ...L(14, 4, 3, 0), px: 6, pz: -4, pitch: 4, bend: -12, faceUp: 18, ...rh(5, -3, -10), ...lh(11, 2, -6) }, c: hang(-44, -5, LONG, -25) },
  { f: 4, p: { ...L(18, 4.6), ...Rf(-6, -3.4, 0, 20), px: 9, pz: -9, pitch: 14, bend: 18, faceUp: -18, ...lh(11, 2, -9) }, c: hang(-8, -5, LONG, -25) },
  { f: 7, p: { ...L(15, 4), px: 4, pz: -6, yaw: -34, twist: -28, pitch: 3, bend: 4, faceTurn: -66, faceUp: 0, ...rh(5, -3, -12) }, c: hang(26, -5, LONG, -25) },
  { f: 11, p: {}, c: hang(5, -5, LONG, -25) },
]);

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// HER END: she plants her feet, the shield goes out facet by facet, and she dies standing. The head goes down last.
const END: P = { ...L(8, 5.4, 0, 0, 20, 18), ...Rf(-8, -5.4, 0, 0, -32, -26), pz: -3.6, yaw: -10, twist: 0, pitch: 0, bend: 3, faceTurn: 0 };
const fall = keyed('fall', 'plants her feet, the shield goes out facet by facet, and she dies standing; the head goes down last', [
  { f: 0, p: {}, c: hang(5, -5, LONG, -25) },
  { f: 3, p: { ...Rf(-12, -4, 2, 0), px: -8, pz: -5, yaw: -28, twist: -12, pitch: -9, bend: -18, side: 8, faceUp: 30, ...rh(7, -3, -4), ...lh(11, 2, -2) }, c: hang(56, -5, LONG, -25) },
  { f: 8, p: { ...Rf(-12, -5), px: -3, pz: -9, yaw: -20, pitch: 6, bend: 20, side: 0, faceUp: -26, ...rh(8, -3, -13), ...lh(11, -2, -13) }, c: hang(-6, 0, LONG, -25) },
  // (one foot, then the other: set down wide, and she straightens on them)
  { f: 13, p: { ...END, ...L(8, 5.4, 3, 0, 20, 18), px: -2, pz: -6, bend: 14, faceUp: -10, ...rh(9, -3, -11) }, c: hang(8, -5, LONG, -25) },
  { f: 16, p: { ...END, pz: -5.6, bend: 10, faceUp: -4, ...rh(9, -3, -9) }, c: hang(-4, 0, LONG, -25) },
  // (once round the fist: the arm goes up and round, the iron with it)
  { f: 21, p: { ...END, bend: 0, side: -4, faceUp: 4, ...rh(9, -3, 0) }, c: hang(40, -5, LONG, -25) },
  { f: 25, p: { ...END, bend: -2, side: 2, faceUp: 6, ...rh(9, -3, 2) }, c: hang(-50, -5, LONG, -25) },
  { f: 30, p: { ...END, bend: 0, faceUp: 7, ...rh(5, -3, -7), ...lh(14, 4, -8) }, c: hang(8, -5, LONG, -25) },
  { f: 42, p: { ...END, bend: 1, faceUp: 8, ...rh(5, -3, -9), ...lh(14, 4, -8) }, c: hang(-4, 0, LONG, -25), facets: 3 },
  { f: 54, p: { ...END, bend: 2, faceUp: 6, ...rh(5, -3, -10), ...lh(14, 4, -8) }, c: hang(2, 0, LONG, -25), facets: 1 },
  { f: 66, p: { ...END, bend: 6, faceUp: -40, ...rh(5, -3, -11.4), ...lh(14, 4, -8) }, c: hang(0, 0, LONG, -25), facets: 0 },
  { f: 80, p: { ...END, bend: 7, faceUp: -44, ...rh(5, -3, -11.6), ...lh(14, 4, -8) }, c: hang(0, 0, LONG, -25), facets: 0 },
]);

export const MOVES: Record<string, Move> = Object.fromEntries([stand, standCoals, standChain, run, town, walk, tap1, tap2, tap3, ward, wardOn, wardWalk, wardEnd, roll, bigIn, big(0), grown(1), big(1), grown(2), big(2), bigGo, bigEnd, struckF, struckB, fall, ...BIG_WALKS].map((m) => [m.name, m]));
