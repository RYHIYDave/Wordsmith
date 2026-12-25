// THE GLADIATOR'S MOVES: a showman who fights for the crowd. Poses of the bones (art/skeleton.ts) with what is his own (gladiator.ts GBones): the whole of him
// turned or tumbled, his shield's face, the shield held by its rim or thrown. Thirty pictures a second.
import { bonesAt, solve, standing } from '../skeleton';
import type { Bones, Posed, V3 } from '../skeleton';
import { G_BUILD, posed } from './gladiator';
import type { GBones, GLook, GPosed } from './gladiator';

export const FPS = 30;
export type GP = Partial<GBones>;
export interface GKey { f: number; p: GP; /** arrives at speed (a blow): the curve is not flattened here */ through?: boolean }
export interface GMove { keys: readonly GKey[]; rest: GBones; loop?: boolean; /** pictures in which a blow lands */ hits?: readonly number[]; n: number; /** how much of him is in THE GUARD at picture `f`, 0 to 1: the right arm, the left (two swords); without it his keys alone */ guard?: (f: number) => Guard }
/** `sway`: how far the fists go forward and back with his stride, the right as it says, the left against it. `back`, 0 to 1: a blow being wound up inside
 * the guard: the fists drawn back along his hips, the points opening; -1 to 0: the other way, the points dipping and turned in toward each
 * other. */
export interface Guard { r: number; l?: number; sway?: number; back?: number; /** with `back`: the points stay straight ahead (a stab) */ stab?: boolean; /** one place for the whole list (a stand, a run): the fist goes with his hip, the blade does not stir in it */ steady?: boolean }

const EXTRA = { spin: 0, tumble: 0, tz: 26, ox: 0, oy: 0, oz: 0, sAz: 20, sEl: 6, hold: 0, shield: 1, helm: 1, fire: 0, pin: 0, finger: 0, laidSword: 0, laidShield: 0 };
const BASE: GBones = { ...standing(G_BUILD), ...EXTRA };
const STEPS = new Set(['shield', 'helm', 'pin', 'lhIn', 'rhIn', 'prop', 'stow', 'laidSword', 'laidShield']);

/** A hand given another way (from its shoulder along the figure's own axes: 1; from the floor point: 2), said in the chest's own space: one measure for all. */
function inChest(q: GBones): GBones {
  if (!q.lhIn && !q.rhIn) return q;
  const s = solve(G_BUILD, q as Posed), out = { ...q };
  const of = (h: V3, a: V3): V3 => [0, 1, 2].map((i) => (h[0] - a[0]) * s.chest[i][0] + (h[1] - a[1]) * s.chest[i][1] + (h[2] - a[2]) * s.chest[i][2]) as unknown as V3;
  if (q.lhIn) { [out.lhx, out.lhy, out.lhz] = of(s.handL, s.shoulderL); out.lhIn = 0; }
  if (q.rhIn) { [out.rhx, out.rhy, out.rhz] = of(s.handR, s.shoulderR); out.rhIn = 0; }
  return out;
}

interface Laid { P: Record<string, number>[]; T: number[]; tan: Record<string, number[]> }
const LAID = new WeakMap<GMove, Laid>();
function laid(m: GMove): Laid {
  const have = LAID.get(m);
  if (have) return have;
  const P = m.keys.map((k) => inChest({ ...m.rest, ...k.p }) as unknown as Record<string, number>), T = m.keys.map((k) => k.f), n = P.length;
  const tan: Record<string, number[]> = {};
  for (const f of Object.keys(m.rest)) {
    if (STEPS.has(f)) continue;
    const y = P.map((p) => p[f] ?? 0), d = Array.from({ length: n - 1 }, (_, i) => (y[i + 1] - y[i]) / (T[i + 1] - T[i]));
    const t = y.map((_, i) => {
      const a = i ? d[i - 1] : m.loop ? d[n - 2] : NaN, b = i < n - 1 ? d[i] : m.loop ? d[0] : NaN;
      if (a !== a || b !== b) return m.keys[i].through ? (a !== a ? b : a) : 0;
      if (a * b <= 0) return 0;
      return m.keys[i].through ? Math.sign(a) * Math.min(3 * Math.min(Math.abs(a), Math.abs(b)), Math.max(Math.abs(a), Math.abs(b))) : (2 * a * b) / (a + b);
    });
    for (let i = 0; i < n - 1; i++) {
      if (Math.abs(d[i]) < 1e-9) { t[i] = 0; t[i + 1] = 0; continue; }
      const a = t[i] / d[i], b = t[i + 1] / d[i], r = a * a + b * b;
      if (r > 9) { const k = 3 / Math.sqrt(r); t[i] = k * a * d[i]; t[i + 1] = k * b * d[i]; }
    }
    tan[f] = t;
  }
  const L = { P, T, tan };
  LAID.set(m, L);
  return L;
}
/** The pose at picture `f` (it may lie between two), before a planted foot is held still. */
function rawAt(m: GMove, f: number): GBones {
  const { P, T, tan } = laid(m), n = P.length;
  if (m.loop) f = T[0] + ((((f - T[0]) % (T[n - 1] - T[0])) + (T[n - 1] - T[0])) % (T[n - 1] - T[0]));
  f = Math.max(T[0], Math.min(T[n - 1], f));
  let i = 0;
  while (i < n - 2 && f >= T[i + 1]) i++;
  const h = T[i + 1] - T[i], u = (f - T[i]) / h, out: Record<string, number> = { ...P[i] };
  if (f >= T[n - 1]) return { ...P[n - 1] } as unknown as GBones;
  for (const k of Object.keys(tan)) {
    const a = P[i][k] ?? 0, b = P[i + 1][k] ?? 0, u2 = u * u, u3 = u2 * u;
    out[k] = a === b ? a : (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h * tan[k][i] + (-2 * u3 + 3 * u2) * b + (u3 - u2) * h * tan[k][i + 1];
  }
  return out as unknown as GBones;
}
/** THE FOOT THAT STANDS (`pin`): while he turns on it, he is moved so that its ball stays where it is; what that has moved him goes away again over the pictures
 * in which no foot is pinned. Worked out for the whole of a move, picture by picture. */
const PINS = new WeakMap<GMove, V3[]>();
function pins(m: GMove): V3[] {
  const have = PINS.get(m);
  if (have) return have;
  const out: V3[] = [];
  let off: V3 = [0, 0, 0], was: { foot: number; at: V3 } | null = null;
  const free: number[] = Array.from({ length: m.n }, (_, i) => rawAt(m, i).pin);
  for (let i = 0; i < m.n; i++) {
    const q = rawAt(m, i), s = posed(q).s, ball = (k: number): V3 => (k > 0 ? s.toeL : s.toeR);
    if (q.pin) {
      const b = ball(q.pin);
      if (was && was.foot === q.pin) off = [was.at[0] - b[0], was.at[1] - b[1], 0];
      else was = { foot: q.pin, at: [b[0] + off[0], b[1] + off[1], 0] };
    } else {
      was = null;
      let left = 0;
      while (i + left < m.n && !free[i + left]) left++;
      const k = i + left >= m.n ? 1 - 1 / Math.max(1, left) : 1 - 1 / Math.max(3, left);
      off = [off[0] * k, off[1] * k, 0];
    }
    out.push(off);
  }
  PINS.set(m, out);
  return out;
}
/** THE GUARD (his own pick of December, docs/mockups/heroes6_idles/gladiator_arms/standing_after.png): the fist closed round the grip low beside his own hip, thumb up, the elbow behind it, the blade
 * forward and rising out of the fist. Found picture by picture from where his hip is, so that it never drifts across his belly; into a blow and home again the arm carries it, the blade by the
 * shortest way round. In his own frame, before he is turned or tumbled. */
export const GUARD = { fore: 2.8, out: 10.6, up: -3.4, rise: 33, aside: -8, elbow: 0 };
const RAD = Math.PI / 180, v3dot = (a: readonly number[], b: readonly number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const aimOf = (az: number, el: number): V3 => [Math.cos(el * RAD) * Math.cos(az * RAD), Math.cos(el * RAD) * Math.sin(az * RAD), Math.sin(el * RAD)];
/** Two ways, `k` of the way from the one to the other by the shortest way round. */
const between = (a: V3, b: V3, k: number): V3 => { const t = Math.acos(Math.max(-1, Math.min(1, v3dot(a, b)))); if (t < 1e-3) return b; const x = Math.sin((1 - k) * t) / Math.sin(t), y = Math.sin(k * t) / Math.sin(t); return [a[0] * x + b[0] * y, a[1] * x + b[1] * y, a[2] * x + b[2] * y]; };
const over = (v: number, most: number): number => Math.max(0, v - most) ** 2;
/** How far a blade held in `hand` along `g` is into his thighs and shins (0: clear of them). */
const legs = (s: ReturnType<typeof solve>, hand: V3, g: V3): number => {
  let sum = 0;
  for (const [a, b, r] of [[s.hipL, s.kneeL, 5], [s.hipR, s.kneeR, 5], [s.kneeL, s.ankleL, 4.4], [s.kneeR, s.ankleR, 4.4]] as const) for (const u of [6, 11, 17, 23]) {
    const p = [0, 1, 2].map((i) => hand[i] + g[i] * u - a[i]), d = [0, 1, 2].map((i) => b[i] - a[i]), t = Math.max(0, Math.min(1, v3dot(p, d) / v3dot(d, d)));
    sum += over(r, Math.hypot(p[0] - d[0] * t, p[1] - d[1] * t, p[2] - d[2] * t));
  }
  return sum;
};
/** THE HAND FINDS ITS PLACE: as low at the hip and as near GUARD as a straight wrist and an elbow kept in behind it allow: how high the fist, how the blade lies, how the elbow hangs. */
function settle(q: GBones, left: boolean, go: number, back: number, stab = false, all: number[] | null = null): { h: V3; az: number; el: number; e: number; x: number[] } {
  const sg = left ? 1 : -1, s0 = solve(G_BUILD, q as Posed), hip = left ? s0.hipL : s0.hipR;
  // (up, aside, rise, elbow, fore)
  const fore = GUARD.fore - (stab ? 6.6 : back > 0 ? 4.4 : 2.4) * back, open = GUARD.aside + (stab ? 6 : back > 0 ? 23 : 9) * back, rise = GUARD.rise + (stab ? -12 : back > 0 ? 4 : 15) * back;
  let x = [GUARD.up, open, rise, GUARD.elbow, fore];
  const place = (v: number[]): V3 => [hip[0] + v[4] + go, s0.pelvis[1] + sg * GUARD.out, hip[2] + v[0] + go * 0.2];
  const cost = (v: number[]): number => {
    const h = place(v), s = solve(G_BUILD, { ...q, ...(left ? { lhIn: 2, lhx: h[0], lhy: h[1], lhz: h[2], le: v[3] } : { rhIn: 2, rhx: h[0], rhy: h[1], rhz: h[2], re: v[3] }) } as Posed);
    const hand = left ? s.handL : s.handR, el = left ? s.elbowL : s.elbowR, sh = left ? s.shoulderL : s.shoulderR, d = [hand[0] - el[0], hand[1] - el[1], hand[2] - el[2]], l = Math.hypot(...d), fd = d.map((c) => c / l), g = aimOf(sg * v[1], v[2]);
    const fl = Math.hypot(fd[0], fd[1]) || 1, side = [-fd[1] / fl, fd[0] / fl, 0], slant = Math.acos(Math.max(-1, Math.min(1, v3dot(g, fd)))) / RAD, aside = Math.abs(Math.asin(Math.max(-1, Math.min(1, v3dot(g, side)))) / RAD);
    return over(slant, 83) + over(45, slant) + over(aside, 19) + 3 * over((el[1] - sh[1]) * sg, 4.5) + 30 * over((el[1] - hand[1]) * sg, 0.9) + 14 * legs(s, hand, g) + 4 * over(el[0] - hand[0], -2.2) + 6 * over(v[0], 4.4) + over(Math.abs(v[1]), 16) * 4 + over(v[2], 37) * 4 + over(17, v[2]) * 4 + 6 * over(v[4], 5.5) + 9 * over(-2.3, v[4]) + 10 * over(hip[2] - hand[2], 3) + 10 * over(hand[0] - hip[0], 6) + 4 * over(7.4, (hand[1] - s.pelvis[1]) * sg)
      + 0.5 * (v[0] - GUARD.up) ** 2 + 0.03 * (v[1] - open) ** 2 + 0.06 * (v[2] - rise) ** 2 + 0.002 * v[3] ** 2 + 0.6 * (v[4] - fore) ** 2;
  };
  if (all) return { h: place(all), az: sg * all[1], el: all[2], e: all[3], x: all };
  const down = (from: number[]): [number, number[]] => {
    let y0 = from, c = cost(y0);
    for (const step of [2, 1, 0.5, 0.25, 0.12]) for (let again = 0; again < 8; again++) {
      let moved = false;
      for (let i = 0; i < 5; i++) for (const d of [1, -1]) { const y = [...y0]; y[i] += d * step * [1, 4, 3, 9, 1][i]; const e = cost(y); if (e < c - 1e-9) { y0 = y; c = e; moved = true; break; } }
      if (!moved) break;
    }
    return [c, y0];
  };
  let best = down(x);
  // (coiled far round, the elbow may have to go the other way about: looked for only where the plain way leaves the wrist bent)
  if (best[0] > 45) for (const e of [-70, -35, 35, 70]) { const other = down([0, 8, 30, e, fore]); if (other[0] < best[0] - 8) best = other; }
  x = best[1];
  return { h: place(x), az: sg * x[1], el: x[2], e: x[3], x };
}
/** The one place of a hand in a list that goes round: the middle of what every picture of it would have. */
const ONE = new WeakMap<GMove, Map<boolean, number[]>>();
function onePlace(m: GMove, left: boolean): number[] {
  let have = ONE.get(m);
  if (!have) ONE.set(m, (have = new Map()));
  const known = have.get(left);
  if (known) return known;
  const all = Array.from({ length: m.n }, (_, f) => settle(rawAt(m, f), left, 0, 0).x), out = all[0].map((_, i) => all.reduce((t, x) => t + x[i], 0) / all.length);
  have.set(left, out);
  return out;
}
const SETTLED = new WeakMap<GMove, Map<number, GBones>>();
function guarded(m: GMove, q: GBones, f: number): GBones {
  const w = m.guard?.(f);
  if (!w || (w.r <= 0 && !(w.l && w.l > 0))) return q;
  let have = SETTLED.get(m);
  if (!have) SETTLED.set(m, (have = new Map()));
  const known = have.get(f);
  if (known) return known;
  const s = solve(G_BUILD, q as Posed), out = { ...q };
  for (const left of [false, true]) {
    const k = left ? (w.l ?? 0) : w.r;
    if (k <= 0) continue;
    const was = left ? s.handL : s.handR, t = settle(q, left, (w.sway ?? 0) * (left ? -1 : 1), w.back ?? 0, w.stab, w.steady ? onePlace(m, left) : null), h = [0, 1, 2].map((i) => was[i] + (t.h[i] - was[i]) * k);
    const d = between(aimOf(left ? (q.lAz ?? 0) : q.wAz, left ? (q.lEl ?? 0) : q.wEl), aimOf(t.az, t.el), k), az = Math.atan2(d[1], d[0]) / RAD, el = Math.asin(Math.max(-1, Math.min(1, d[2]))) / RAD;
    if (left) Object.assign(out, { lhIn: 2, lhx: h[0], lhy: h[1], lhz: h[2], le: q.le + (t.e - q.le) * k, lAz: az, lEl: el });
    else Object.assign(out, { rhIn: 2, rhx: h[0], rhy: h[1], rhz: h[2], re: q.re + (t.e - q.re) * k, wAz: az, wEl: el, wRoll: q.wRoll * (1 - k) });
  }
  have.set(f, out);
  return out;
}
export function at(m: GMove, f: number): GBones {
  const q = guarded(m, rawAt(m, f), f);
  if (m.loop) return q;
  const p = pins(m), g = Math.max(0, Math.min(m.n - 1, f)), i = Math.floor(g), j = Math.min(m.n - 1, i + 1), u = g - i;
  return { ...q, ox: q.ox + p[i][0] * (1 - u) + p[j][0] * u, oy: q.oy + p[i][1] * (1 - u) + p[j][1] * u };
}
export const poseAt = (m: GMove, f: number, look: GLook = {}): GPosed => posed(at(m, f), look);
void bonesAt;

/** HIS STANCE: tall, the chest out, the chin up, the weight on his back leg and the shield foot out before him; the shield on his forearm at his side, its face
 * to the foe; the sword held out and up for all to see. */
export const REST: GBones = {
  ...BASE,
  px: -0.8, py: -0.6, pz: -2.4, yaw: -20, pitch: -3, roll: 0, twist: 2, bend: -4, side: 0, faceTurn: 2, faceUp: 6,
  lhx: 10.0, lhy: -7.5, lhz: -8.0, le: 12, rhx: 3.0, rhy: -9.5, rhz: -4.5, re: -10,
  lfx: 8.0, lfy: 1.6, lft: 4, rfx: -7.0, rfy: -2.0, rft: -50, lk: 4, rk: -40,
  wAz: -112, wEl: 60, wRoll: 0, sAz: -26, sEl: 12,
};
export const still = (p: GP = {}): GMove => ({ rest: REST, keys: [{ f: 0, p }, { f: 1, p }], n: 1 });
export type { Bones };

// ---------------------------------------------------------------------------------------------------------------------------------------------------------
// THE LISTS. `f`: pictures of thirty a second.
const mv = (n: number, keys: GKey[], more: Partial<GMove> = {}): GMove => ({ rest: REST, keys, n, ...more });
const k = (f: number, p: GP, through = false): GKey => ({ f, p, through });
/** The left elbow's own way at these pictures' keys (found so that it never swings over). */
const elbows = (m: GMove, le: Record<number, number>): GMove => ({ ...m, keys: m.keys.map((q) => (q.f in le ? { ...q, p: { ...q.p, le: le[q.f] } } : q)) });
const R = REST;

/** HE STANDS: he breathes, his weight goes a little from one leg to the other, the crest after his head. Two seconds. */
const STAND = mv(60, [
  k(0, {}),
  k(15, { pz: R.pz + 0.5, px: R.px + 0.5, bend: R.bend - 2, lhz: R.lhz + 0.5, rhz: R.rhz + 0.5, faceTurn: 6 }),
  k(30, { py: R.py + 0.8, pz: R.pz - 0.3, faceTurn: 2, wEl: R.wEl - 3 }),
  k(45, { pz: R.pz + 0.5, px: R.px - 0.3, bend: R.bend - 2, lhz: R.lhz + 0.5, rhz: R.rhz + 0.5, faceTurn: -2 }),
  k(60, {}),
], { loop: true });

/** HABIT ONE: the sword thrown up to the crowd, the chest out, and his head goes slowly along the rows. */
const CHEER = elbows(mv(54, [
  k(0, {}),
  k(8, { pz: -4.5, yaw: -34, rhx: 0, rhy: -9, rhz: -9, wAz: -120, wEl: 30, lhz: -9.5 }),
  k(15, { px: 1, pz: -0.2, yaw: -8, bend: -12, faceUp: 20, rhx: 2, rhy: -4, rhz: 19, wAz: -100, wEl: 84, lhx: 4, lhy: 9, lhz: -9, sAz: 62, le: -30, rfx: -4, faceTurn: -20 }, true),
  k(18, { px: 1, pz: 0, yaw: -6, bend: -13, faceUp: 22, rhx: 2, rhy: -4, rhz: 20, wAz: -95, wEl: 88, lhx: 3, lhy: 10, lhz: -8.5, sAz: 68, le: -30, rfx: -4, faceTurn: -34 }),
  k(38, { px: 1, pz: -0.3, yaw: -6, bend: -13, faceUp: 18, rhx: 2, rhy: -5, rhz: 19.5, wAz: -95, wEl: 84, lhx: 3, lhy: 10, lhz: -8.5, sAz: 68, le: -30, rfx: -4, faceTurn: 52 }),
  k(54, {}),
]), { 8: 60, 38: -100 });
/** HABIT TWO: he beats the flat of the blade twice on the shield's rim: come on, then. */
const BEAT = mv(36, [
  k(0, {}),
  k(7, { yaw: -26, rhx: 6, rhy: -9, rhz: -2, wAz: -60, wEl: 74 }),
  k(9, { yaw: -12, twist: 6, pz: -3.2, rhx: 12, rhy: -6, rhz: -3, wAz: -4, wEl: 62 }, true),
  k(14, { yaw: -26, rhx: 6, rhy: -9.5, rhz: -1, wAz: -60, wEl: 74 }),
  k(16, { yaw: -10, twist: 8, pz: -3.8, rhx: 12, rhy: -6, rhz: -3, wAz: -2, wEl: 60, faceUp: 0 }, true),
  k(23, { yaw: -16, bend: -9, faceUp: 14, rhx: 5, rhy: -10, rhz: 2, wAz: -104, wEl: 50 }),
  k(36, {}),
]);

// --- HIS RUN: upright, the chest carried like a prize, long easy steps from the hip, shield before him, the sword held out quiet
const STRIDE = 16, PACE = 6.01; // (4.6 tiles a second: how far the floor goes under him in a picture)
function step(ph: number): { x: number; z: number; p: number } {
  // (a foot: on the floor for the first three tenths, going back under him just as fast as the floor does; then up behind, low, and forward)
  const u = ((ph % 1) + 1) % 1, D0 = 0.3, A = (PACE * STRIDE * D0) / 2;
  if (u < D0) return { x: A * (1 - (2 * u) / D0), z: u > 0.17 ? (u - 0.17) * 34 : 0, p: u < 0.05 ? -14 * (1 - u / 0.05) : u > 0.16 ? (u - 0.16) * 300 : 0 };
  const v = (u - D0) / (1 - D0), s = v * v * (3 - 2 * v);
  return { x: -A + 2 * A * s, z: 3.4 * (1 - v) + 7.5 * Math.sin(Math.PI * Math.min(1, v * 1.1)) * (1 - 0.4 * v), p: 42 + 24 * Math.sin(Math.PI * Math.min(1, v * 1.4)) - 56 * v };
}
const gait = (n: number, of: (u: number) => GP): GMove => mv(n, Array.from({ length: n + 1 }, (_, i) => ({ f: i, p: of(i / n), through: true })), { loop: true });
const runAt = (u: number, bare = false): GP => {
  const l = step(u), r = step(u + 0.5), c = Math.cos(u * 2 * Math.PI), c2 = Math.cos((u - 0.13) * 4 * Math.PI);
  return {
    px: 1.5, py: 0, pz: -2.4 - 1.9 * c2, yaw: -10 - 9 * c, pitch: 9, twist: 14 * c, bend: 0, faceTurn: 0, faceUp: 4,
    lfx: l.x, lfy: -1.2, lfz: Math.max(0, l.z), lfp: l.p, lft: 2, rfx: r.x, rfy: 1.2, rfz: Math.max(0, r.z), rfp: r.p, rft: -4, lk: 2, rk: -2,
    ...(bare ? { shield: 0, lhx: -2 - 9 * c, lhy: 4, lhz: -14 + 2 * Math.abs(c), le: 0 } : { lhx: 10.0 - 0.8 * c, lhy: -7, lhz: -8, le: 12 }), rhx: 0.5 + 2.6 * c, rhy: -10.5, rhz: -3.5, re: -8,
    wAz: -120, wEl: 58, sAz: -24, sEl: 12,
  };
};
const RUN = gait(STRIDE, (u) => runAt(u));
const RUN_BARE = gait(STRIDE, (u) => runAt(u, true));

// --- IN TOWN: the shield on his back, a fist on his hip; he walks as if there were flowers in the air
const T0: GP = { stow: 1, px: 0, py: -0.6, pz: -0.8, yaw: -10, pitch: -3, twist: 0, bend: -6, faceTurn: 4, faceUp: 8, lfx: 4, lfy: 1, lft: 10, rfx: -3, rfy: -1.2, rft: -34, lk: 8, rk: -26, rhx: -0.5, rhy: -8.5, rhz: -14, re: -46, lhx: 1.5, lhy: 3.4, lhz: -19, le: 0 };
const TOWN_STAND = mv(60, [
  k(0, T0), k(15, { ...T0, pz: -0.3, bend: -8, faceTurn: 14 }), k(30, { ...T0, py: 0.4, faceTurn: 22, lhx: 2.4 }), k(45, { ...T0, pz: -0.3, bend: -8, faceTurn: 2 }), k(60, T0),
], { loop: true });
/** (a wave to somebody he knows) */
const TOWN_WAVE = mv(42, [
  k(0, T0), k(9, { ...T0, lhx: 6, lhy: 9, lhz: 12, le: -30, faceTurn: 30, bend: -9, finger: 0 }), k(15, { ...T0, lhx: 5, lhy: 14, lhz: 11, le: -30, faceTurn: 34, bend: -9 }), k(21, { ...T0, lhx: 6, lhy: 7, lhz: 13, le: -30, faceTurn: 34, bend: -9 }), k(27, { ...T0, lhx: 5, lhy: 14, lhz: 11, le: -30, faceTurn: 30, bend: -9 }), k(42, T0),
]);
const TOWN_WALK = gait(20, (u) => {
  // (the town has the same pace as the floors: a long easy lope, he floats between two steps)
  const st = (ph: number): { x: number; z: number; p: number } => {
    const w = ((ph % 1) + 1) % 1, D0 = 0.26, A = (PACE * 20 * D0) / 2;
    if (w < D0) return { x: A * (1 - (2 * w) / D0), z: w > 0.17 ? (w - 0.17) * 34 : 0, p: w < 0.05 ? -16 * (1 - w / 0.05) : w > 0.14 ? (w - 0.14) * 320 : 0 };
    const v = (w - D0) / (1 - D0), s = v * v * (3 - 2 * v);
    return { x: -A + 2 * A * s, z: 3.1 * (1 - v) + 5.0 * Math.sin(Math.PI * Math.min(1, v * 1.1)) * (1 - 0.4 * v), p: 38 + 14 * Math.sin(Math.PI * Math.min(1, v * 1.4)) - 54 * v };
  };
  const l = st(u), r = st(u + 0.5), c = Math.cos(u * 2 * Math.PI), c2 = Math.cos((u - 0.12) * 4 * Math.PI);
  return { ...T0, px: 0.5, py: 0, pz: -2.0 - 1.5 * c2, yaw: -6 * c, twist: 12 * c, pitch: 4, bend: -5, faceTurn: 0, faceUp: 8, lfx: l.x, lfy: -0.6, lfz: Math.max(0, l.z), lfp: l.p, lft: 5, rfx: r.x, rfy: 0.6, rfz: Math.max(0, r.z), rfp: r.p, rft: -7, lk: 3, rk: -4, lhx: -7.5 * c + 1, lhy: 4.5, lhz: -18.2 + 1.2 * Math.abs(c), rhx: 7.5 * c + 1, rhy: -4.8, rhz: -18.2 + 1.2 * Math.abs(c), re: 0 };
});

// --- THE TAP, three blows. Each begins where the one before it ended; `_home` brings him from there to his stance when no other follows.
/** After the first: turned to his left over the front foot, the shield arm drawn far back, the sword before his chest. */
const T1: GP = { px: 4, pz: -5, yaw: 26, pitch: 2, twist: 22, bend: 2, faceTurn: 0, faceUp: 2, lhx: -3, lhy: 13, lhz: -3, le: -20, sAz: 100, sEl: 30, rhx: 9, rhy: 2, rhz: -8, re: -20, wAz: 52, wEl: 34, lfx: 11, lfy: 2, lft: 8, rfx: -8, rfy: -2, rft: -36, rfp: 14, rfz: 1.4, lk: 10, rk: -26 };
/** After the second: wound to his right, the shield before his breast, the sword drawn back past his hip for the round blow. */
const T2: GP = { px: 1.5, py: -1.5, pz: -6, yaw: -50, pitch: 4, twist: -26, bend: 4, faceTurn: -8, faceUp: 0, lhx: 12, lhy: -9, lhz: -4, le: -34, sAz: -30, sEl: 30, rhx: -8, rhy: -10, rhz: -4, re: 0, wAz: -170, wEl: 24, lfx: 10, lfy: 2, lft: -14, rfx: -8, rfy: -3, rft: -70, lk: -10, rk: -56 };
/** ONE: from behind the shield, a stab with the whole of him behind it. */
const TAP1 = mv(15, [
  k(0, {}),
  k(4, { px: -6.5, pz: -6.5, yaw: -50, pitch: -5, twist: -34, bend: 0, faceTurn: 0, faceUp: 0, lhx: 12, lhy: -7, lhz: -1, le: -34, sAz: 0, sEl: 10, rhx: -8.0, rhy: -9.5, rhz: -5, re: -10, wAz: 3, wEl: 4, lfx: 7, lfz: 2.4, lfp: -14, rfx: -7, rft: -60 }),
  k(5, { px: 11, pz: -8.5, yaw: 30, pitch: 14, twist: 34, bend: 8, faceTurn: 0, faceUp: -2, rhIn: 1, rhx: 20.6, rhy: 1.5, rhz: 0.5, re: 0, wAz: 1, wEl: 1, lhx: -5, lhy: 12, lhz: -5, le: -20, sAz: 95, sEl: 10, lfx: 18, lfy: 1, lft: 4, rfx: -9, rfy: -2, rft: -32, rfp: 42, rfz: 5.2, lk: 4, rk: -20 }, true),
  k(7, { px: 12, pz: -9, yaw: 33, pitch: 15, twist: 37, bend: 9, faceTurn: 0, faceUp: -2, rhIn: 1, rhx: 20.6, rhy: 2.5, rhz: 0, re: 0, wAz: 2, wEl: 0, lhx: -6, lhy: 12.5, lhz: -4, le: -20, sAz: 100, sEl: 14, lfx: 18, lfy: 1, lft: 4, rfx: -8, rfy: -2, rft: -30, rfp: 44, rfz: 5.5, lk: 4, rk: -18 }),
  k(15, { ...T1, lfx: 14 }),
], { hits: [5] });
const T1b: GP = { ...T1, lfx: 14 };
/** TWO: the shield's edge, flung flat across the face from left to right. */
const TAP2 = mv(16, [
  k(0, T1b),
  k(4, { ...T1b, px: -1.5, pz: -7.5, yaw: 52, twist: 42, pitch: -4, bend: -6, lhx: -10, lhy: 12, lhz: 3, le: -10, sAz: 124, sEl: 54, wAz: 70, wEl: 30, rfp: 0, rfz: 0, rfx: -9 }),
  k(5, { px: 8, pz: -6, yaw: -22, twist: -14, pitch: 10, bend: 6, faceTurn: 2, faceUp: 0, lhIn: 1, lhx: 19, lhy: 5, lhz: 4, le: -60, sAz: 60, sEl: 78, rhx: -4, rhy: -8, rhz: -6, re: 0, wAz: -80, wEl: 10, lfx: 15, lfy: 0, lft: -4, rfx: -9, rfy: -1, rft: -40, rfp: 34, rfz: 4, lk: 0, rk: -20 }, true),
  k(7, { px: 7, py: -2, pz: -6.5, yaw: -58, twist: -40, pitch: 8, bend: 8, faceTurn: -8, faceUp: 0, lhIn: 1, lhx: 9, lhy: -18, lhz: 2, le: -70, sAz: 20, sEl: 72, rhx: -9, rhy: -9, rhz: -5, re: 0, wAz: -160, wEl: 14, lfx: 15, lfy: 0, lft: -20, rfx: -8, rfy: -2, rft: -60, rfp: 20, rfz: 2, lk: -12, rk: -40 }),
  k(16, { ...T2, lfx: 12 }),
], { hits: [5] });
const T2b: GP = { ...T2, lfx: 12 };
/** THREE: the sword round his whole body and out. He goes round on the ball of his front foot, back to the foe, and the arm comes last; and then he
 * LOOKS at the crowd. */
const TAP3 = elbows(mv(22, [
  k(0, { ...T2b, pin: 1 }, true),
  k(3, { ...T2b, pin: 1, spin: -56, px: 2, pz: -9.5, yaw: -34, twist: -20, faceTurn: 40, rhx: -2, rhy: -14, rhz: 1, re: 0, wAz: -62, wEl: 30, lhx: 10, lhy: -8, lhz: -3, rfz: 6, rfp: 20, lfx: 8 }, true),
  k(6, { pin: 1, spin: -128, px: 1, pz: -11, yaw: -2, twist: -4, pitch: 4, bend: 8, faceTurn: 56, faceUp: 0, rhx: 13, rhy: 8, rhz: 4, re: 0, wAz: 36, wEl: 24, lhx: 5, lhy: 9, lhz: -5, le: -24, sAz: 70, sEl: 14, lfx: 3, lfy: 1, lft: 0, lfp: 16, lfz: 1.5, rfx: -5, rfy: 1, rfz: 5, rfp: 24, rft: -20, lk: 6, rk: -8 }, true),
  k(7, { pin: 1, spin: -200, px: 7, pz: -9, yaw: 4, twist: 4, pitch: 8, bend: 6, faceTurn: 60, faceUp: 0, rhx: 18.5, rhy: 2, rhz: 9, re: 0, wAz: 16, wEl: 26, lhx: 0, lhy: 12, lhz: -4, le: -20, sAz: 80, sEl: 12, lfx: 3, lfy: 1, lft: 0, lfp: 18, lfz: 1.7, rfx: -4, rfy: -1, rfz: 6, rfp: 26, rft: -20, lk: 6, rk: -8 }, true),
  k(8, { pin: 1, spin: -330, px: 12, pz: -6.5, yaw: 4, twist: 2, pitch: 10, bend: 4, faceTurn: -30, faceUp: 0, rhx: 18, rhy: -9, rhz: -3, re: 0, wAz: -26, wEl: -6, lhx: -4, lhy: 13, lhz: -4, le: -20, sAz: 90, sEl: 10, lfx: 3, lfy: 1, lft: 0, lfp: 16, lfz: 1.5, rfx: -7, rfy: -5, rfz: 6, rfp: 34, rft: -30, lk: 6, rk: -26 }, true),
  k(9, { pin: 1, spin: -344, px: 7, py: -1, pz: -6, yaw: -16, twist: -10, pitch: 6, bend: 2, faceTurn: -34, faceUp: 2, rhx: 13, rhy: -15.5, rhz: 0, re: 0, wAz: -52, wEl: 2, lhx: -3, lhy: 13, lhz: -4, le: -20, sAz: 80, sEl: 8, lfx: 5, lfy: 2, lft: 2, lfp: 8, lfz: 0.6, rfx: -8, rfy: -5, rfz: 4, rfp: 26, rft: -44, lk: 5, rk: -36 }, true),
  k(10, { pin: 1, spin: -354, px: 4, py: -1.5, pz: -5, yaw: -30, twist: -22, pitch: 3, bend: -2, faceTurn: -44, faceUp: 4, rhx: 8, rhy: -18, rhz: 2, re: 0, wAz: -76, wEl: 8, lhx: 0, lhy: 12, lhz: -5, le: -20, sAz: 66, sEl: 6, lfx: 8, lfy: 2, lft: 4, rfx: -8, rfy: -4, rfz: 0, rfp: 0, rft: -58, lk: 4, rk: -44 }, true),
  k(13, { spin: -360, px: -1, py: -1, pz: -1.5, yaw: -26, twist: -14, bend: -12, pitch: -3, faceTurn: -78, faceUp: 16, rhx: 2, rhy: -12, rhz: 13, re: -10, wAz: -118, wEl: 58, lhx: 7, lhy: 5, lhz: -10, le: -24, sAz: 34, sEl: 2, lfx: 8.5, lft: 4, rfx: -7, rft: -56 }),
  k(17, { spin: -360, px: -1, py: -1, pz: -1.2, yaw: -24, twist: -12, bend: -13, pitch: -3, faceTurn: -80, faceUp: 19, rhx: 2, rhy: -11, rhz: 14.5, re: -10, wAz: -116, wEl: 66, lhx: 7, lhy: 5, lhz: -10.5, le: -24, sAz: 34, sEl: 2, lft: 4, rft: -54 }),
  k(22, { spin: -360 }),
], { hits: [8] }), { 3: 30, 6: 30, 7: -20, 8: -20, 9: -20, 10: -20, 13: -24, 17: -24 });
const TAP1_HOME = mv(8, [k(0, T1b), k(8, {})]);
const TAP2_HOME = mv(8, [k(0, T2b), k(8, {})]);

// --- THE HOLD: THE FINISH. The shield goes under them and heaves them up; he turns once below them with the blade out; and stands, his arm raised, while they fall.
const HERO: GP = { spin: 360, px: 0, py: -0.5, pz: -0.2, yaw: -14, twist: -4, bend: -13, pitch: -2, faceTurn: -26, faceUp: 20, rhx: 2, rhy: -4, rhz: 20, re: 0, wAz: -100, wEl: 86, lhx: 5, lhy: 8, lhz: -11.5, le: -24, sAz: 44, sEl: 2, lfx: 7, lfy: 2, rfx: -5.5, rfy: -2, rft: -52 };
const HOLD = elbows(mv(28, [
  k(0, {}),
  k(5, { px: -3, pz: -15, yaw: -34, pitch: 18, twist: -14, bend: 26, faceTurn: 0, faceUp: 14, lhIn: 1, lhx: 13, lhy: -7, lhz: -13, le: -40, sAz: 6, sEl: 28, rhx: -8, rhy: -9, rhz: -5, wAz: -160, wEl: 30, lfx: 9, lfy: 2, rfx: -9, rfy: -2.5 }),
  k(7, { px: 5, pz: -1, yaw: 6, pitch: -4, twist: 12, bend: -16, faceTurn: 0, faceUp: 40, lhIn: 1, lhx: 15, lhy: 1, lhz: 14, le: -50, sAz: 0, sEl: 62, rhx: -6, rhy: -11, rhz: -4, wAz: -140, wEl: 10, lfx: 10, lfy: 1.5, lfp: 34, lfz: 3.6, rfx: -6, rfy: -2, rfp: 40, rfz: 4.6 }, true),
  k(9, { px: 5, pz: 1, oz: 4, yaw: 14, pitch: -4, twist: 14, bend: -20, faceTurn: 0, faceUp: 44, lhIn: 1, lhx: 13, lhy: 5, lhz: 15.5, le: -50, sAz: 0, sEl: 74, rhx: -6, rhy: -13, rhz: -4, wAz: -130, wEl: 6, lfx: 8, lfy: 1, lfp: 46, lfz: 5, rfx: -5, rfy: -2, rfp: 48, rfz: 5.6 }),
  k(12, { spin: -14, px: 0, pz: -6, yaw: -30, pitch: 0, twist: -26, bend: 0, faceTurn: 4, faceUp: 14, lhx: 11, lhy: -2, lhz: 4, le: -44, sAz: 0, sEl: 40, rhx: -6, rhy: -13, rhz: 7, re: 0, wAz: -150, wEl: 40, lfx: 9, lfy: 2, lfp: 0, lfz: 0, rfx: -8, rfy: -3, rfz: 0, rfp: 0, rft: -60 }),
  k(15, { spin: -34, px: -4, pz: -12, yaw: -46, pitch: 2, twist: -40, bend: 6, faceTurn: 14, faceUp: 10, lhx: 12, lhy: -5, lhz: -2, le: -44, sAz: 0, sEl: 30, rhx: -13, rhy: -10, rhz: 9, re: 0, wAz: -158, wEl: 34, lfx: 9, lfy: 2, rfx: -8, rfy: -3, rft: -60, pin: 1 }),
  k(16, { spin: 0, px: 1, pz: -12.5, yaw: -14, pitch: 8, twist: -14, bend: 10, faceTurn: 2, faceUp: 6, lhx: 5, lhy: 9, lhz: -3, le: -30, sAz: 50, sEl: 16, rhx: -3, rhy: -20, rhz: 1, re: 0, wAz: -92, wEl: 8, lfx: 9, lfy: 2, lfp: 8, lfz: 0.6, rfx: -8, rfy: -3, rfz: 4, rfp: 20, rft: -50, pin: 1 }, true),
  k(17, { spin: 38, px: 8, pz: -11, yaw: 4, pitch: 12, twist: 14, bend: 8, faceTurn: -14, faceUp: 4, lhx: -4, lhy: 13, lhz: -4, le: -20, sAz: 90, sEl: 10, rhx: 17, rhy: -11, rhz: -1, re: 0, wAz: -36, wEl: 1, lfx: 9, lfy: 2, lfp: 14, lfz: 1.3, rfx: -8, rfy: -4, rfz: 5, rfp: 30, rft: -40, pin: 1 }, true),
  k(21, { spin: 218, px: 3, pz: -9.5, yaw: 6, pitch: 5, twist: 10, bend: 6, faceTurn: 40, faceUp: 6, lhx: -1, lhy: 13, lhz: -4, le: -20, sAz: 84, sEl: 8, rhx: 13, rhy: -15, rhz: 0, re: 0, wAz: -50, wEl: 5, lfx: 9, lfy: 2, lfp: 16, lfz: 1.5, rfx: -7, rfy: -4, rfz: 5, rfp: 30, rft: -40, pin: 1 }, true),
  k(24, { spin: 346, px: 1, pz: -6, yaw: 0, pitch: 2, twist: 4, bend: -2, faceTurn: -14, faceUp: 8, lhx: 3, lhy: 10, lhz: -8, le: -24, sAz: 60, sEl: 4, rhx: 11, rhy: -13, rhz: 6, re: 0, wAz: -60, wEl: 30, lfx: 8, lfy: 2, lfp: 6, lfz: 0.5, rfx: -5.5, rfy: -2, rfz: 2.5, rfp: 16, rft: -46, pin: 1 }, true),
  k(26, { ...HERO, lfz: 1.2, rfz: 2.4, rfp: 10, pz: -2, rhx: 5, rhy: -8, rhz: 15, wAz: -80, wEl: 66 }, true),
  k(28, HERO),
], { hits: [7, 17] }), { 5: -100, 7: -100, 9: 0, 12: 50 });
const HOLD_ON = mv(16, [k(0, HERO), k(8, { ...HERO, pz: 0.3, rhz: 20.5, bend: -15, faceTurn: -34 }), k(16, HERO)], { loop: true });
const HOLD_END = mv(10, [k(0, HERO), k(10, { spin: 360 })]);

// --- THE ROLL: down over the shield's back, over and up, both arms thrown wide for a blink
const BALL: GP = { pz: -17, pitch: 40, twist: 0, yaw: 0, bend: 46, hunch: 34, shrug: 0.5, faceTurn: 0, faceUp: -78, lhx: 16, lhy: -7, lhz: -3.5, le: -40, sAz: 0, sEl: 0, rhx: 11, rhy: 1, rhz: -7, re: 0, wAz: 84, wEl: 4, lfx: 6, lfy: 0, lfz: 7, lfp: 20, rfx: 3, rfy: 0, rfz: 6, rfp: 24, rft: -8, lk: 4, rk: -4, lkUp: 20, rkUp: 20, tz: 13 };
const ROLL = mv(13, [
  k(0, { hunch: 0, shrug: 0 }),
  k(2, { ...BALL, tumble: 50, px: 4, pz: -13, pitch: 34, bend: 40, lfz: 1, rfz: 3, rfx: -6, rfp: 50, lhx: 6.2, lhy: 3.9, lhz: -1.3, le: -14, sAz: 15, sEl: 32, rhx: 12.5, rhy: 7.3, rhz: -5.2, wAz: 93, wEl: -9, faceUp: -75 }, true),
  k(5, { ...BALL, tumble: 195, lhx: 14.8, lhy: 7.3, lhz: -3.8, le: -24, sAz: 7, sEl: 17, rhx: 8, rhy: 0.3, rhz: -2.8, wAz: 113, wEl: -12, faceUp: -80 }, true),
  k(8, { ...BALL, tumble: 318, bend: 40, pitch: 26, hunch: 20, lfz: 3, rfz: 2, lhx: 17.5, lhy: -4.8, lhz: -7.1, le: -7, sAz: 2, sEl: -30, rhx: 9, rhy: 0.6, rhz: -5.8, wAz: 103, wEl: -27, faceUp: -60 }, true),
  k(10, { tumble: 360, tz: 13, px: 1, pz: -13, yaw: -18, pitch: 14, bend: 12, hunch: 0, shrug: 0, faceUp: 4, lhx: 4, lhy: 12, lhz: -3, le: -20, sAz: 55, rhx: 6, rhy: -12, rhz: -3, wAz: -30, wEl: 34, lfx: 9, rfx: -9, rfp: 40, rfz: 5 }, true),
  k(11, { tumble: 360, tz: 13, hunch: 0, shrug: 0, px: -0.5, pz: -3, yaw: -18, bend: -12, faceUp: 14, lhx: 3, lhy: 14, lhz: 3, le: -10, sAz: 58, rhx: 2, rhy: -15, rhz: -3, wAz: -90, wEl: 40, rfx: -8, rfp: 10, rfz: 1.2 }, true),
  k(13, { tumble: 360, tz: 13, hunch: 0, shrug: 0 }),
]);

// --- SWIPE AND HOLD: THE DISCUS. The shield slides down into his left hand, held by its rim; he goes round and round under it, each round lower and wider.
/** The three rounds: how deep he is, how far the disc goes out, how high it rides. He goes round to his right, the disc a long way behind him. */
const wound = (n: 1 | 2 | 3): GP => {
  const low = [0, -5, -10, -16][n], out = [0, 16, 19, 20.5][n];
  return { hold: 1, yaw: 0, twist: [0, 26, 34, 40][n], pitch: [0, 2, 8, 14][n], bend: [0, 0, 6, 12][n], side: [0, 2, 4, 6][n], pz: low, px: 1, faceTurn: -20, faceUp: 4, lhIn: 0, lhx: -3, lhy: out, lhz: [0, -7, -3, 0][n], le: -10, sAz: 140, sEl: [0, 34, 50, 62][n], rhx: 8, rhy: [0, -11, -14, -15][n], rhz: [0, -4, -2, 0][n], re: 0, wAz: -46, wEl: [0, 26, 14, 6][n], lfx: [0, 5, 7, 9][n], lfy: [0, 2, 4, 6.5][n], lft: 14, rfx: [0, -4, -6, -8][n], rfy: [0, -2, -4, -6.5][n], rft: -30, lk: 16, rk: -24, lfp: 10, lfz: 1, rfp: 24, rfz: 2.6 };
};
/** `p` with the ball of his left foot on the spot he stands on: that foot turns on itself, and he goes round it. */
const onFoot = (p: GP): GP => { const s = posed({ ...REST, ...p, ox: 0, oy: 0 } as GBones).s; return { ...p, ox: -s.toeL[0], oy: -s.toeL[1] }; };
const BIG_IN = elbows(mv(8, [
  k(0, {}),
  k(4, { hold: 0.55, lfz: 2.2, rfz: 0.8, px: -2, pz: -6, yaw: 20, twist: 18, lhx: 7, lhy: 11, lhz: -8, le: -20, sAz: 90, sEl: 30, rhx: 8, rhy: -9, rhz: -4, wAz: -40, wEl: 34 }),
  k(8, onFoot(wound(1))),
]), { 4: -100 });
const ring = (n: 1 | 2 | 3, frames: number): GMove => {
  const w = wound(n), pump = [0, 0.8, 1.1, 1.0][n];
  return mv(frames, Array.from({ length: frames + 1 }, (_, i) => {
    const u = i / frames, c = Math.cos(u * 2 * Math.PI), lift = Math.max(0, Math.sin(u * 2 * Math.PI)), other = Math.max(0, -Math.sin(u * 2 * Math.PI));
    return { f: i, through: true, p: onFoot({ ...w, spin: -360 * u, pz: (w.pz as number) + pump * c, lfz: 1.3 + 0.6 * other, lfp: 14 + 6 * other, rfz: 2.6 + 3 * lift, rfp: 24 + 16 * lift }) };
  }), { loop: true });
};
const BIG_1 = ring(1, 16), BIG_2 = ring(2, 16), BIG_3 = ring(3, 8);
/** LET GO: the last round goes through him from the heels; at the seventh picture the hand is open and he is dragged off the floor after it. */
const BIG_GO = elbows(mv(20, [
  k(0, { ...onFoot(wound(3)), pin: 1 }),
  k(2, { ...onFoot(wound(3)), pin: 1, spin: -70, pz: -18, twist: 46, lhx: -7 }, true),
  k(5, { ...onFoot(wound(3)), pin: 1, spin: -285, pz: -13, twist: 30, lhx: 0, lhz: 2 }, true),
  k(7, { spin: -360, hold: 1, shield: 1, px: 11, pz: -3, oz: 3, yaw: -34, twist: -30, pitch: 16, bend: -6, side: 0, faceTurn: 0, faceUp: 8, lhIn: 1, lhx: 19.5, lhy: 4, lhz: 6, le: -20, sAz: 100, sEl: 74, rhx: -10, rhy: -14, rhz: -2, re: 0, wAz: -160, wEl: 10, lfx: 14, lfy: 0, lfp: 40, lfz: 4, lft: 0, rfx: -14, rfy: -2, rfp: 62, rfz: 9, rft: -20, lk: 2, rk: -10 }, true),
  k(8, { spin: -366, hold: 1, shield: 0, px: 13, pz: -3, oz: 3.4, yaw: -48, twist: -44, pitch: 18, bend: -2, faceTurn: 0, faceUp: 8, lhIn: 1, lhx: 20, lhy: -3, lhz: 6, le: -30, sAz: 60, sEl: 74, rhx: -9, rhy: -16, rhz: 0, re: 0, wAz: -170, wEl: 20, lfx: 14, lfy: 0, lfp: 44, lfz: 4.5, lft: 0, rfx: -12, rfy: -2, rfp: 66, rfz: 12, rft: -20, lk: 2, rk: -10 }, true),
  k(11, { spin: -392, shield: 0, px: 10, py: -1, pz: -9, oz: 0, yaw: -62, twist: -40, pitch: 20, bend: 10, faceTurn: 26, faceUp: 4, lhx: 8, lhy: -14, lhz: -5, le: -40, sAz: 0, sEl: 40, rhx: -6, rhy: -17, rhz: 2, re: 0, wAz: -170, wEl: 34, lfx: 16, lfy: 0, lft: -10, rfx: -2, rfy: -4, rfp: 34, rfz: 7, rft: -40, lk: -6, rk: -20 }),
  k(20, { spin: -360, shield: 0, lhx: 5, lhy: 12, lhz: -6, le: 40, sAz: 60, sEl: 10, px: 0, bend: -8, faceUp: 12 }),
], { hits: [7] }), { 7: -100, 8: -40, 11: 60 });
const BARE: GP = { shield: 0, lhx: 5, lhy: 12, lhz: -6, le: 40, sAz: 60, sEl: 10, px: 0, bend: -8, faceUp: 12 };
/** While it is away: he stands with the arm held out for it. */
const BIG_WAIT = mv(24, [k(0, BARE), k(12, { ...BARE, pz: R.pz + 0.6, faceTurn: 10, lhz: -5.4 }), k(24, BARE)], { loop: true });
/** THE CATCH, without looking: his face is to the crowd; it slams home on the forearm, swings him half round, and he lets it. */
const BIG_END = elbows(mv(14, [
  k(0, { ...BARE }),
  k(3, { ...BARE, faceTurn: -76, faceUp: 14, lhx: 7, lhy: 15, lhz: 0, yaw: -14, sAz: 40 }),
  k(4, { ...BARE, shield: 1, faceTurn: -78, faceUp: 14, lhx: 7, lhy: 15, lhz: 0, yaw: -12, sAz: 30, sEl: 6 }),
  k(6, { shield: 1, faceTurn: -80, faceUp: 14, px: -4, pz: -5, yaw: 24, twist: 24, bend: -6, lhx: -3, lhy: 14, lhz: -2, le: -20, sAz: 60, sEl: 8, rhx: 3, rhy: -13, rhz: -3 }),
  k(9, { shield: 1, faceTurn: -60, faceUp: 14, px: -2, pz: -3, yaw: 4, bend: -8, lhx: 4, lhy: 9, lhz: -6, le: -26, sAz: 36, sEl: 6 }),
  k(14, {}),
], { hits: [4] }), { 9: -80 });

// --- STRUCK: from in front it rings on the shield and shoves him; from behind it throws his chest out and his arms up
const STRUCK_F = elbows(mv(9, [
  k(0, {}),
  k(2, { px: -7, pz: -6, yaw: -34, pitch: -14, bend: 14, faceTurn: -14, faceUp: -10, lhx: 7, lhy: -5, lhz: -3, sAz: -8, sEl: 12, rhx: -6, rhy: -12, rhz: -6, wAz: -130, wEl: 20, lfx: 7, lfp: -24, lfz: 1, rfx: -10 }, true),
  k(4, { px: -6, pz: -6, yaw: -30, pitch: -8, bend: 12, faceTurn: -8, faceUp: -4, lhx: 9, lhy: -5, lhz: -4, sAz: 0, sEl: 10, rhx: -4, rhy: -12, rhz: -6, wAz: -125, wEl: 30, rfx: -9 }),
  k(9, {}),
]), { 2: -40, 4: -50 });
const STRUCK_B = mv(9, [
  k(0, {}),
  k(2, { px: 7, pz: -4, yaw: -6, pitch: 12, bend: -24, faceTurn: 0, faceUp: 30, lhx: 5, lhy: 13, lhz: 1, le: -20, sAz: 60, rhx: -2, rhy: -14, rhz: 2, wAz: -120, wEl: 34, lfx: 9, lfz: 0.8, rfx: -6, rfp: 30, rfz: 3.4 }, true),
  k(4, { px: 7, pz: -7, yaw: -10, pitch: 14, bend: -8, faceTurn: 0, faceUp: 12, lhx: 7, lhy: 9, lhz: -3, le: -24, sAz: 44, rhx: 0, rhy: -13, rhz: -3, wAz: -118, wEl: 40, lfx: 13, rfx: -5, rfp: 20, rfz: 2.2 }),
  k(9, {}),
]);

// --- HIS FALL: down on one knee; the helm comes off and the crest goes out; one finger up, for the crowd's mercy; then he lies down on his shield
const KNEE: GP = { px: 0, py: 0, pz: -19, yaw: -14, pitch: 6, twist: 0, bend: 10, faceTurn: 0, faceUp: -10, lfx: 11, lfy: 2, lft: 6, lk: 4, rfx: -13, rfy: -1, rfp: 62, rfz: 5, rft: -12, rk: -14, rkUp: -40, lhx: 14, lhy: -2, lhz: -4.5, le: 0, sAz: 4, sEl: 14, rhx: 6, rhy: -8, rhz: -12, re: 0, wAz: -30, wEl: 0 };
const NOW: GP = { ...KNEE, laidSword: 1, helm: 0 };
const FALL = mv(72, [
  k(0, {}),
  k(4, { px: -5, pz: -7, yaw: -30, pitch: -10, bend: 16, faceUp: -16, rhx: -3, rhy: -12, rhz: -8, wAz: -120, wEl: 10, rfx: -9 }),
  k(11, { ...KNEE, rhx: 8, rhz: -12, wEl: 10 }),
  k(15, { ...KNEE, pitch: 14, bend: 24, faceUp: -26, rhx: 8, rhy: -7, rhz: -15.5, wAz: -28, wEl: 0 }),
  k(16, { ...KNEE, pitch: 14, bend: 24, faceUp: -26, rhx: 8, rhy: -7, rhz: -15, laidSword: 1 }),
  k(21, { ...KNEE, bend: 18, faceUp: -30, rhx: 9, rhy: 3, rhz: 5, laidSword: 1 }),
  k(23, { ...NOW, pitch: 14, bend: 26, faceUp: -30, faceTurn: -20, rhx: 6, rhy: -13, rhz: -12 }),
  k(29, { ...NOW, bend: 6, faceUp: 10, rhx: 4, rhy: -11, rhz: -13 }),
  k(35, { ...NOW, bend: -6, faceUp: 26, faceTurn: 26, rhx: 3, rhy: -3, rhz: 19.5, re: -10, lhx: 9, lhy: -1, lhz: -10, finger: 1 }),
  k(45, { ...NOW, bend: -5, faceUp: 24, faceTurn: 40, rhx: 3, rhy: -3, rhz: 20, re: -10, lhx: 9, lhy: -1, lhz: -10, finger: 1 }),
  k(48, { ...NOW, px: -1, pz: -19.5, yaw: 0, pitch: -2, bend: 6, faceUp: 4, faceTurn: 24, rhx: 3, rhy: -7, rhz: -6, lhx: 2, lhy: 5, lhz: -13, le: -10, sAz: 80, sEl: 40, rfx: -5, rfy: -4, rfp: 40, rfz: 6, rft: -14, rk: -20, rkUp: -10, lfx: 13 }, true),
  k(52, { ...NOW, px: -2, pz: -21.5, yaw: 10, pitch: -12, bend: 8, faceUp: -6, faceTurn: 10, rhx: 1, rhy: -8, rhz: -16, lhx: -8, lhy: 7, lhz: -14, le: 10, sAz: 150, sEl: 60, rfx: 6, rfy: -2, rfp: 0, rfz: 0, rft: -14, rk: -12, rkUp: 10, lfx: 14 }),
  k(53, { ...NOW, laidShield: 1, px: -2, pz: -22, yaw: 8, pitch: -16, bend: 8, faceUp: -4, faceTurn: 6, rhx: 1, rhy: -8, rhz: -16, lhx: -7, lhy: 7, lhz: -14, le: 10, sAz: 150, sEl: 60, rfx: 8, rfy: -2, rfp: 0, rfz: 0, rft: -14, rk: -12, rkUp: 14, lfx: 15 }),
  k(63, { ...NOW, laidShield: 1, px: -1, pz: -22.5, yaw: 0, pitch: -76, bend: 4, faceUp: 62, faceTurn: 0, rhx: 4, rhy: -4, rhz: -17, lhx: 7, lhy: -7, lhz: -10, le: -20, rfx: 22, rfy: -3, rfp: -40, rfz: 2, rft: -20, rk: -12, rkUp: 30, lfx: 14, lk: 6, lkUp: 50 }),
  k(72, { ...NOW, laidShield: 1, px: -1, pz: -22.8, yaw: 0, pitch: -80, bend: 4, faceUp: 58, faceTurn: 30, rhx: 4, rhy: -5, rhz: -18, lhx: 7, lhy: -7, lhz: -10.5, le: -20, rfx: 23, rfy: -4, rfp: -50, rfz: 2, rft: -34, rk: -14, rkUp: 30, lfx: 14.5, lk: 10, lkUp: 50 }),
]);

export const MOVES: Record<string, GMove> = {
  stand: STAND, cheer: CHEER, beat: BEAT, run: RUN, run_bare: RUN_BARE, town_stand: TOWN_STAND, town_wave: TOWN_WAVE, town_walk: TOWN_WALK,
  tap1: TAP1, tap2: TAP2, tap3: TAP3, tap1_home: TAP1_HOME, tap2_home: TAP2_HOME, hold: HOLD, hold_on: HOLD_ON, hold_end: HOLD_END, roll: ROLL,
  big_in: BIG_IN, big_1: BIG_1, big_2: BIG_2, big_3: BIG_3, big_go: BIG_GO, big_wait: BIG_WAIT, big_end: BIG_END, struck_f: STRUCK_F, struck_b: STRUCK_B, fall: FALL,
};
