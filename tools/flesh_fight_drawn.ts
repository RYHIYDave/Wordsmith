// THE FLESHMANCER'S FIGHT, DRAWN: every figure of it, one picture each, out of his live painter.  npx tsx tools/flesh_fight_drawn.ts <out dir> [name,name]
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { paintFa, clamp } from '../src/art/fleshmancer_anew';
import type { FaMore } from '../src/art/fleshmancer_anew';
import { FA_MOVES, REST, frameOf } from '../src/art/fleshmancer_anew_moves';
import type { FaMove, Pose } from '../src/art/fleshmancer_anew_moves';
import { greatHand, greatRib, heartOf, limb, paintProp, walkingHand, waxStuff, wrap } from '../src/art/fleshmancer_fight';
import type { HandWay, PropStuffs } from '../src/art/fleshmancer_fight';
import { ramp7 } from '../src/art/anew_solid';
import type { Solid7 } from '../src/art/anew_solid';
import { ROBED_PALETTE, paintRobed } from '../src/art/fleshmancer_dead_anew';
import { HOW, STAND, build, solve } from '../src/art/dead_bones';
import type { Pose as BonePose } from '../src/art/dead_bones';
import { paint } from '../src/art/dead_solid';
import { boneOf, deadArm, skullSolid } from '../src/art/fleshmancer_anew';
import { through } from '../src/art/fleshmancer_fight';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import type { Skeleton, V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';

const [out, only] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
export type Side = keyof typeof EIGHT_VIEW;
type Actor = { px: Px; ax: number; ay: number; keys?: Record<string, [number, number]> };
const BIG = { w: 560, h: 420, ax: 280, ay: 320 };
/** His size: a man, an eighth larger than he stands today. */
const K = 1.12;
const held = (p: Partial<Pose>, go = 0): FaMove => ({ long: 1, fps: 1, n: 1, go: () => go, pose: () => ({ ...REST, ...p }) });
const him = (p: Partial<Pose>, side: Side, o: FaMore = {}, go = 0): Actor => {
  const c = o.canvas ?? BIG, r = paintFa(frameOf(held(p, go), 0), EIGHT_VIEW[side], { canvas: c, k: K, ...o });
  return { px: r.px, ax: c.ax, ay: c.ay, keys: { skull: r.marks.skull, hand: r.marks.hand } };
};
/** The great arm at his left shoulder: its elbow and its wrist from that shoulder, its hand. `fat` 1 as he begins, 0.4 spent. */
interface Arm { el: V3; wr: V3; hand: Omit<HandWay, 'w' | 'big' | 'side'>; fat?: number; big?: number }
const arm = (q: Arm) => (b: Solid7, m: Record<string, number>, s: Skeleton): void => {
  const f = q.fat ?? 1, wax = waxStuff(b), P = (v: V3): V3 => [s.shoulderL[0] + v[0], s.shoulderL[1] + v[1], s.shoulderL[2] + v[2]];
  const e = P(q.el), w = P(q.wr), R = 8.2 * f + 1.6;
  // (it swells out from under his mantle, a hump of it on his shoulder)
  const L = limb(b, 'great', wax, [P([-5, -4, -6]), P([-3, 4, -3.5]), [(P([-3, 4, -3.5])[0] + e[0]) / 2, (P([-3, 4, -3.5])[1] + e[1]) / 2 + 1, (P([-3, 4, -3.5])[2] + e[2]) / 2 + 1.5], e, [(e[0] + w[0]) / 2, (e[1] + w[1]) / 2, (e[2] + w[2]) / 2 + 0.5], w], [R * 0.8, R * 1.12, R * 1.0, R * 0.86, R * 1.05, R * 0.66], [0, 0, 1], 2, 14);
  wrap(b, 'gw1', m.trim, L, 6, R * 1.12, [0, 0, 1], 1.5);
  wrap(b, 'gw2', m.wool, L, 12, R * 0.98, [0, 0, 1], 2.4);
  wrap(b, 'gw3', m.wool, L, 9, R * 1.14, [0, 0, 1], 1.3);
  b.ball('gelbow', m.bone, [e[0], e[1] + R * 0.7, e[2] - R * 0.35], [3, 0, 0], [0, 2.4, 0], [0, 0, 2.6], 3, 6);
  greatHand(b, 'ghand', { wax, bone: m.bone }, { ...q.hand, w, big: (q.big ?? 17) * (0.55 + 0.45 * f), side: 1 });
};
const ACT1: FaMore = { noLeft: true };
/** The hand up beside his hood, open, its palm to whoever looks from `v`. */
const RAISED = (n: V3 = [-1, 0.15, 0.1]): Arm => ({ el: [3, 27, -13], wr: [8, 36, 8], hand: { d: [0.12, 0.1, 1], n, curl: [0.22, 0.12, 0.18, 0.3], thumb: 0.15 } });
const armed = (p: Partial<Pose>, side: Side, a: Arm, o: FaMore = {}, go = 0): Actor => him(p, side, { ...ACT1, ...o, add: arm(a) }, go);

// --- ACT 2: two arms that carry him ----------------------------------------------------------------------------------------------------------
/** One of the two: elbow and wrist on his own ground (x before him, y to his left, z up), its hand. `gone`: it is not there. */
interface Two { el: V3; wr: V3; d: V3; n: V3; curl: number; gone?: boolean; thumb?: number }
const onHands = (l: Two, r: Two) => (b: Solid7, m: Record<string, number>, s: Skeleton): void => {
  const wax = waxStuff(b), [cf, cl, cu] = s.chest, N = s.neck;
  const at = (x: number, y: number, z: number): V3 => [0, 1, 2].map((i) => N[i] + cf[i] * x + cl[i] * y + cu[i] * z) as unknown as V3;
  // (a yoke of the dead across his back: their flesh, their robes, two of their skulls)
  limb(b, 'yoke', wax, [at(-8, -20, -3), at(-12, -9, 2), at(-13, 0, 3), at(-12, 9, 2), at(-8, 20, -3)], [9, 11.5, 10.5, 11.5, 9], [0, 0, 1], 4, 12);
  for (const [S, q] of [[1, l], [-1, r]] as const) {
    const root = at(-8, S * 18, -2);
    if (q.gone) { limb(b, `stump${S}`, wax, [root, at(-7, S * 27, 0), at(-5, S * 34, -4)], [10, 9, 5], [0, 0, 1], 9, 7); continue; }
    const mid = (a: V3, c: V3, k: number, up: number): V3 => [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k, a[2] + (c[2] - a[2]) * k + up];
    const L = limb(b, `two${S}`, wax, [root, mid(root, q.el, 0.5, 3), q.el, mid(q.el, q.wr, 0.45, 1), q.wr], [10, 15.5, 9.5, 15, 7.4], [0.2, 0, 1], 5 + S, 18, 0.24);
    wrap(b, `tw1${S}`, m.wool, L, 16, 10.6, [0.2, 0, 1], 3.6); wrap(b, `tw2${S}`, m.trim, L, 9, 11.6, [0.2, 0, 1], 1.6); wrap(b, `tw3${S}`, m.wool, L, 10, 12.4, [0.2, 0, 1], 2.6);
    // (the ribs of who is in it, bent about the upper arm; a skull at the shoulder)
    for (const k of [3, 5, 7]) for (const h of [1, -1]) greatRib(b, `hoop${S}${k}${h}`, m.old, [[L[k][0] - 4, L[k][1], L[k][2] + 15], [L[k][0] + 8, L[k][1] + h * 7, L[k][2] + 13], [L[k][0] + 15, L[k][1] + h * 6, L[k][2] + 2], [L[k][0] + 15, L[k][1] + h * 1.5, L[k][2] - 6]], 1.7, [0, 1, 0], 7, 0.5);
    boneOf(b, `ulna${S}`, m.bone, [q.el[0] - 7, q.el[1] + S * 8, q.el[2] + 11], [L[13][0] - 4, L[13][1] + S * 14, L[13][2]], 2.6, 1.7);
    // (one of them whole: his hooded head and his arm hang from it)
    const hg = L[6]; skullSolid(b, `hang${S}`, { bone: m.old, black: m.black, fire: m.fire }, [hg[0] + 14, hg[1], hg[2] - 14], [1, 0, 0], [0, 1, 0], [0, 0, 1], 0.8, 0.02, 0.9);
    skullSolid(b, `sk${S}`, { bone: m.old, black: m.black, fire: m.fire }, at(-1, S * 22, 9), cf, cl, cu, 0.5, 0.02, 0.95);
    greatHand(b, `two${S}h`, { wax, bone: m.bone }, { w: q.wr, d: q.d, n: q.n, big: 24, curl: q.curl, thumb: q.thumb ?? 0.1, spread: 1.25, side: S });
  }
};
const FLAT = (S: 1 | -1, x = 0, y = 44): Two => ({ el: [-10, S * 54, 88], wr: [6 + x, S * y, 15], d: [0.86, S * 0.3, -0.32], n: [0.3, 0, 1], curl: 0.16 });
const HIGH: Partial<Pose> = { pz: 32, pitch: 8, bend: 8, faceUp: -8, heat: 1.6, jaw: 0.6, eyes: 2, rhx: 10, rhy: -13, rhz: -6, phi: 80, lean: -0.35, lhx: 14, lhy: 10, lhz: -4, curl: 0.1, palm: 1.4 };
const TALL = { w: 640, h: 520, ax: 320, ay: 400 };
const carried = (p: Partial<Pose>, side: Side, l: Two, r: Two, o: FaMore = {}): Actor => him({ ...HIGH, ...p }, side, { canvas: TALL, ...o, add: onHands(l, r) });

// --- HIS DEAD ---------------------------------------------------------------------------------------------------------------------------------
const dead = (P: Partial<BonePose>, deg: number, n: 0 | 1 | 2 = 0): Actor => {
  const Q = { ...STAND, has: 0, ...P } as BonePose, o = build(solve(Q, 'skeleton'), { who: 'skeleton', n }, HOW(Q)), c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180);
  const R = (v: V3): V3 => [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
  for (const t of o.tris) { t.p = t.p.map((v) => R(v as V3)) as never; t.n = R(t.n as V3) as never; }
  for (const m of o.marks) m.p = R(m.p as V3) as never;
  o.lamps = o.lamps.map((v) => R(v as V3)) as never;
  const p = paint(o, 0, true), px = new Px(200, 190);
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const k = p.d[y * p.w + x], X = x + p.x + 100, Y = y + p.y + 150; if (k && X >= 0 && Y >= 0 && X < 200 && Y < 190) px.d.set(ROBED_PALETTE[k], (Y * 200 + X) * 4); }
  return { px, ax: 100, ay: 150 };
};
const LINKED: Partial<BonePose> = { hips: [6, 0, 0], chest: [14, 0, 0], head: [-26, 0, 0], jaw: 30, handR: [5, -19, 27], handL: [5, 19, 27], footR: [-6, -5, 2.4], footL: [7, 5, 2.4], glow: 2 };
const prop = (c: { w: number; h: number; ax: number; ay: number }, side: Side, make: (b: Solid7, m: PropStuffs) => void, rim = true): Actor => { const r = paintProp(c, EIGHT_VIEW[side], make, rim); return { px: r.px, ax: c.ax, ay: c.ay }; };
const SM = { w: 320, h: 320, ax: 160, ay: 240 };
/** A body that swells: its robe a tight mound, a hand's shape pushed up in it; `k` how far. */
const swollen = (k: number) => (b: Solid7, m: PropStuffs): void => {
  const top = 26 * k + 9;
  const row = (z: number, r: number, l: number): V3[] => Array.from({ length: 16 }, (_, j) => { const a = (j / 16) * Math.PI * 2, f = 1 + 0.09 * (j % 2 ? 1 : -1); return [Math.cos(a) * l * f, Math.sin(a) * r * f, z] as V3; });
  b.loft('mound', m.robe, [row(0, 21, 31), row(top * 0.35, 18.5, 26), row(top * 0.75, 12.5, 16), row(top, 5, 7)], { cap: [false, true], dk: (_i, j) => (j % 2 ? 0.07 : -0.08) });
  greatHand(b, 'push', { wax: m.wax, bone: m.bone }, { w: [0, 0, top - 14], d: [0.1, 0, 1], n: [-1, 0.6, 0], big: 15 + 7 * k, curl: 0.35, spread: 1.1, side: 1 });
  for (const [x, y] of [[-28, 9], [25, 13], [9, -21]] as const) deadArm(b, `a${x}`, m.old, { root: [x * 0.7, y * 0.7, 3], bend: [x, y, 9], hand: [x * 1.35, y * 1.35, 3], about: [0, 0, 1], shut: 0.4 });
};
const pitted = (p: Partial<Pose>, side: Side, r: number, o: FaMore = {}): Actor => {
  const c = o.canvas ?? BIG, f = frameOf(held(p), 0), q = paintFa({ ...f, pit: { r, seed: 7, lit: 1 } }, EIGHT_VIEW[side], { canvas: c, k: K, ...o });
  return { px: q.px, ax: c.ax, ay: c.ay, keys: { skull: q.marks.skull } };
};
const dying = (i: number, side: Side): Actor => { const q = paintFa(frameOf(FA_MOVES.die, i), EIGHT_VIEW[side], { canvas: BIG, k: K }); return { px: q.px, ax: BIG.ax, ay: BIG.ay, keys: { skull: q.marks.skull } }; };

// --- THE HALL AS HIS BODY: ribs round its rim, cords in its floor, all of one ground (x toward the eye, y to the right) ----------------------------
const HALLC = { w: 960, h: 640, ax: 480, ay: 430 };
const RIM = 228, TALLNESS = 0.74;
const ROOTS = [-20, 20, -52, 52, -86, 86] as const;
const onRim = (deg: number, r = RIM): V3 => [-Math.cos((deg * Math.PI) / 180) * r, Math.sin((deg * Math.PI) / 180) * r, 0];
/** A rib of the hall: out of its floor at `deg`, up and over; `k`: how far it has risen (1 whole). */
const hallRib = (b: Solid7, m: PropStuffs, deg: number, k = 1): void => {
  const R = onRim(deg), u: V3 = [-R[0] / RIM, -R[1] / RIM, 0], P = (o: number, z: number): V3 => [R[0] + u[0] * o, R[1] + u[1] * o, z * k * TALLNESS];
  greatRib(b, `hr${deg}`, m.bone, [P(4, -10), P(-16, 60), P(4, 138), P(62 * k, 196), P(118 * k, 206)], 10, [-u[1], u[0], 0], 16, 0.16);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283, q: V3 = [R[0] + Math.cos(a) * 17, R[1] + Math.sin(a) * 17, 3]; b.block(`hs${deg}${i}`, m.stone, q, [6 * Math.cos(a), 6 * Math.sin(a), 4], [-6 * Math.sin(a), 6 * Math.cos(a), 0], [-1.4, 0, 2]); }
};
/** One that bites: it bends to the floor at `to`. */
const bites = (b: Solid7, m: PropStuffs, deg: number, to: V3, down: number): void => {
  const R = onRim(deg), T: V3 = [to[0], to[1], 120 * (1 - down) - 6], mid = (k: number, z: number): V3 => [R[0] + (T[0] - R[0]) * k, R[1] + (T[1] - R[1]) * k, z];
  greatRib(b, 'bite', m.bone, [[R[0], R[1], -10], mid(-0.12, 50), mid(0.2, 104), mid(0.72, 112 - 36 * down), T], 10.5, [0.4, 0.4, 0.8], 18, 0.2);
  for (let i = 0; i < 9 && down > 0.9; i++) { const a = (i / 9) * 6.283, h = 5 + (i % 3) * 3; b.block(`bs${i}`, m.stone, [T[0] + Math.cos(a) * 20, T[1] + Math.sin(a) * 20, h * 0.6], [7 * Math.cos(a), 7 * Math.sin(a), h * 0.7], [-7 * Math.sin(a), 7 * Math.cos(a), 0], [-2 * Math.cos(a), -2 * Math.sin(a), 2]); }
};
/** THE CORDS in the floor from under the heart to every rib, forking; `at`: how far out the beat has run (null: they lie flat). */
const PATHS: V3[][] = ROOTS.concat([118, -134] as never).map((deg, i) => {
  const e = onRim(deg), W = (k: number, o: number): V3 => [e[0] * k - e[1] * o, e[1] * k + e[0] * o, 0], h = (j: number): number => (((Math.sin(i * 91.7 + j * 37.3) * 4371.3) % 1) + 1) % 1 - 0.5;
  return [[0, 0, 0], W(0.16, h(1) * 0.12), W(0.34, h(2) * 0.5), W(0.52, h(3) * 0.42), W(0.7, h(4) * 0.5), W(0.86, h(5) * 0.2), W(0.98, 0)] as V3[];
});
const cords = (at: number | null, one = -1) => (b: Solid7, m: PropStuffs): void => {
  const dim = b.stuff({ ramp: ramp7('#160c28', '#2a1640', '#452152', '#6a3260', '#93496c', '#bd6a78', '#e09a8e'), gain: 1.2, lift: -0.04, takes: 0.5, whole: 5 });
  const run = (nm: string, P: readonly V3[], r0: number, r1: number, k0: number, k1: number): void => {
    const n = P.length - 1, K = (j: number): number => k0 + (k1 - k0) * (j / n), near = (k: number): number => (at === null ? 0 : Math.max(0, 1 - Math.abs(k - at) / 0.13));
    const row = (j: number): V3[] => { const t = P[Math.min(n, j + 1)].map((v, d) => v - P[Math.max(0, j - 1)][d]), L = Math.hypot(t[0], t[1]) || 1, a = [-t[1] / L, t[0] / L], r = (r0 + (r1 - r0) * (j / n)) * (1 + 1.5 * near(K(j))) * (1 + 0.18 * Math.sin(j * 2.3 + r0)); return [[-1, 0], [-0.8, 0.55], [0, 0.95], [0.8, 0.55], [1, 0]].map(([u, z]) => [P[j][0] + a[0] * r * u, P[j][1] + a[1] * r * u, z * r]) as V3[]; };
    // (where the beat is, his fire shows through it)
    for (let j = 0; j < n; j++) b.loft(nm, near(K(j + 0.5)) > 0.25 ? m.waxHot : dim, [row(j), row(j + 1)], { open: true });
  };
  PATHS.forEach((Q, i) => {
    const was = at;
    if (one >= 0 && one !== i) at = null;
    const P = through(Q, 34);
    run(`cord${i}`, P, 6.4, 2.6, 0, 1);
    for (const [j, l, S] of [[11, 0.24, 1], [18, 0.3, -1], [25, 0.2, 1]] as const) {
      const c = P[j], d = P[j + 3], q = i % 2 ? S : -S, w: V3 = [d[0] - c[0], d[1] - c[1], 0], L = Math.hypot(w[0], w[1]), u: V3 = [w[0] / L, w[1] / L, 0], v: V3 = [-u[1] * q, u[0] * q, 0], T = l * RIM;
      run(`twig${i}${j}`, through([c, [c[0] + (u[0] * 0.45 + v[0] * 0.3) * T, c[1] + (u[1] * 0.45 + v[1] * 0.3) * T, 0], [c[0] + (u[0] * 0.7 + v[0] * 0.8) * T, c[1] + (u[1] * 0.7 + v[1] * 0.8) * T, 0]], 9), 3.2, 1.2, j / 34, j / 34 + l * 0.8);
    }
    at = was;
  });
};
const floorWay = (p: V3): [number, number] => { const r = paintProp({ w: 8, h: 8, ax: 0, ay: 0 }, EIGHT_VIEW.toward, () => undefined, false); return r.at(p); };
const scene = (make: (b: Solid7, m: PropStuffs) => void, keys: Record<string, V3> = {}): Actor => ({ ...prop(HALLC, 'toward', make), keys: Object.fromEntries(Object.entries(keys).map(([k, v]) => { const q = floorWay(v); return [k, [q[0] + HALLC.ax, q[1] + HALLC.ay]]; })) as never });

const CAST: Partial<Pose> = { pz: 8, pitch: -8, bend: -12, twist: -18, heat: 1.6, jaw: 0.7, eyes: 2, phi: 74, lean: -0.4 };
const THROWN: Partial<Pose> = { pz: 1, px: 8, pitch: 20, bend: 20, twist: 26, heat: 1.6, jaw: 1, eyes: 2, rhx: -2, rhy: -14, rhz: -4, phi: 70, lean: -0.4 };
const A: Record<string, () => Actor> = {
  old_toward: () => him({}, 'toward', { k: 1 }), old_front: () => him({}, 'front', { k: 1 }), look: () => armed({}, 'toward', RAISED()), look_front: () => armed({}, 'front', RAISED([-0.8, 0.9, 0])),
  // 1 the arm
  arm1: () => armed({ ...CAST, twist: 12, bend: -4, faceTurn: 12 }, 'front', { el: [-10, 33, 6], wr: [-10, 42, 36], hand: { d: [-0.35, 0.1, 1], n: [-0.8, 0.7, 0], curl: 0.1, thumb: 0.1 }, big: 20 }),
  arm2: () => armed(THROWN, 'front', { el: [24, 14, 2], wr: [52, 4, -34], hand: { d: [0.9, -0.1, -0.3], n: [0.3, 0.1, 1], curl: 0.08, thumb: 0.05, spread: 1.2 }, big: 21 }),
  arm3: () => armed({ ...THROWN, bend: 26, heat: 0.7, jaw: 0.3 }, 'front', { el: [22, 12, -6], wr: [44, 4, -32], hand: { d: [0.9, -0.1, -0.35], n: [0.3, 0.1, 1], curl: 0.5 }, big: 19, fat: 0.42 }),
  // 2 body to body
  sinks: () => pitted({ pz: -30, bend: 6, pitch: 4, heat: 1.4, jaw: 0.8, eyes: 2, rhx: 2, rhz: 6, phi: 88 }, 'front', 21, { ...ACT1, add: arm({ el: [6, 20, 6], wr: [10, 24, 28], hand: { d: [0.1, 0.1, 1], n: [-0.8, 0.8, 0], curl: 0.2 }, big: 18 }) }),
  swell1: () => prop(SM, 'front', swollen(0.25)), swell2: () => prop(SM, 'front', swollen(1)),
  burst: () => pitted({ pz: 6, bend: -24, pitch: -16, heat: 2, jaw: 1, eyes: 2, rhx: 0, rhz: 14, phi: 80 }, 'frontL', 23, { ...ACT1, add: arm({ el: [4, 24, 14], wr: [8, 34, 42], hand: { d: [0.1, 0.3, 1], n: [-0.9, -0.7, 0], curl: 0.05, spread: 1.2 }, big: 21 }) }),
  onback: () => him({ pz: -21, pitch: -58, bend: -16, faceUp: 24, heat: 0.4, jaw: 0.9, eyes: 0.7, rhx: -2, rhy: -16, rhz: 6, phi: 130, lean: -0.6 }, 'frontL', { ...ACT1, add: arm({ el: [8, 22, 2], wr: [14, 28, 22], hand: { d: [0.3, 0.2, 1], n: [-0.9, -0.7, 0], curl: 0.45 }, big: 17, fat: 0.8 }) }),
  // 3 the rib
  rib1: () => armed({ ...CAST, bend: -4, twist: 14, faceTurn: 10 }, 'front', { el: [2, 20, 10], wr: [4, 13, 30], hand: { d: [0.1, -0.55, 0.8], n: [-0.6, 0.9, 0.3], curl: 0.8, thumb: 0.7 }, big: 15 }, {}),
  rib2: () => armed({ ...THROWN, bend: 14 }, 'front', { el: [20, 16, 6], wr: [40, 12, 8], hand: { d: [1, -0.1, 0.05], n: [0, 0.6, 1], curl: 0.05, spread: 1.1 }, big: 18 }, { gone: [0] }),
  rib3: () => armed({ heat: 0.6, faceUp: 0, eyes: 1.6, twist: 20 }, 'front', { el: [12, 18, -8], wr: [30, 16, 4], hand: { d: [0.9, 0, 0.45], n: [0, 0.8, 0.8], curl: 0.35 }, big: 17 }, { gone: [0, 1, 2] }),
  spear: () => prop({ w: 260, h: 120, ax: 130, ay: 60 }, 'side', (b, m) => { greatRib(b, 'r', m.bone, [[-44, 0, -10], [-24, 0, 6], [10, 0, 9], [54, 0, -6]], 4.4, [0, 0, 1]); }),
  planted: () => prop(SM, 'front', (b, m) => { greatRib(b, 'r', m.bone, [[-52, -22, 52], [-46, -20, 66], [-24, -10, 56], [-4, -2, 26], [4, 2, -8]], 5, [0, 1, 0], 14, 0.4); for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.28; b.block(`s${i}`, m.stone, [Math.cos(a) * 9, Math.sin(a) * 9, 2], [4, 1, 1.5], [-1, 3, 0], [-1, 0, 2]); } }),
  broken: () => prop(SM, 'front', (b, m) => { greatRib(b, 'r', m.bone, [[-8, -4, 22], [-4, -2, 10], [4, 2, -8]], 5, [0, 1, 0], 6, 0.8); greatRib(b, 'q', m.bone, [[-2, 34, 5], [-22, 26, 9], [-44, 10, 4]], 4.6, [0, 0, 1], 8, 0.5); for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.28; b.block(`s${i}`, m.stone, [Math.cos(a) * 9, Math.sin(a) * 9, 2], [4, 1, 1.5], [-1, 3, 0], [-1, 0, 2]); } }),
  // 4 the flesh
  takes1: () => armed({ ...CAST, bend: 4, pitch: 6, twist: 4 }, 'front', { el: [18, 18, -2], wr: [36, 14, 4], hand: { d: [1, 0, 0.1], n: [0, 0.75, 0.8], curl: 0.3 }, big: 17, fat: 0.55 }),
  takes2: () => armed({ ...CAST, pz: 12 }, 'front', { el: [6, 26, 4], wr: [14, 32, 34], hand: { d: [0.1, 0.1, 1], n: [-0.8, 0.8, 0], curl: 0.7, thumb: 0.5 }, big: 22, fat: 1.3 }),
  takes3: () => armed({ pz: 0, px: -8, bend: 34, pitch: 6, twist: 14, faceUp: -26, heat: 0.2, jaw: 0.6, eyes: 0.5, phi: 76, lean: -0.5 }, 'front', { el: [10, 18, -14], wr: [24, 16, -24], hand: { d: [0.7, 0, -0.7], n: [0, 0.8, 0.8], curl: 0.6 }, big: 16, fat: 0.25 }),
  // the first change
  change1: () => armed({ ...CAST, pz: 20, bend: -20, faceUp: -10, heat: 2 }, 'toward', { el: [2, 24, 12], wr: [2, 28, 40], hand: { d: [0, 0.15, 1], n: [-1, 0, 0], curl: 0.05, spread: 1.2 }, big: 23, fat: 1.35 }),
  tall: () => carried({}, 'toward', FLAT(1), FLAT(-1)), tall_front: () => carried({}, 'front', FLAT(1), FLAT(-1)),
  // 5 the two hands
  two1: () => carried({ twist: 16, roll: 8 }, 'front', { el: [4, 56, 90], wr: [38, 58, 108], d: [0.6, 0.1, 0.8], n: [-0.8, 0.6, 0.2], curl: 0.08 }, FLAT(-1)),
  two2: () => carried({ pz: 24, pitch: 22, bend: 14, twist: -14 }, 'front', { el: [34, 46, 70], wr: [70, 30, 16], d: [0.95, 0, -0.22], n: [0.25, 0.1, 1], curl: 0.03 }, FLAT(-1, -10)),
  two3: () => him({ pz: 0, px: 14, pitch: 48, bend: -6, faceUp: 6, heat: 0.4, jaw: 0.9, eyes: 0.5, rhx: 14, rhy: -14, rhz: -2, phi: 170, lean: -0.7 }, 'front', { canvas: TALL, add: onHands({ el: [-10, 62, 34], wr: [40, 84, 11], d: [0.9, 0.3, -0.05], n: [0, 0, 1], curl: 0.25 }, { el: [-26, -58, 40], wr: [30, -78, 11], d: [0.9, -0.3, -0.1], n: [0, 0, 1], curl: 0.7 }) }),
  // 7 the hand that walks
  pulls: () => carried({ pz: 22, roll: -14, bend: -10, faceTurn: 30 }, 'front', { el: [10, 46, 92], wr: [44, 66, 62], d: [0.8, 0.3, -0.5], n: [0.1, 0.7, 0.8], curl: 0.4, gone: true }, FLAT(-1)),
  limps: () => carried({ pz: 20, roll: -14, bend: 12, pitch: 14, faceUp: 4 }, 'front', { el: [0, 0, 0], wr: [0, 0, 0], d: [1, 0, 0], n: [0, 0, 1], curl: 0, gone: true }, { ...FLAT(-1, -4, 36), el: [-8, -50, 78] }),
  crushes: () => carried({ pz: 24, roll: 10, bend: 16, pitch: 22, twist: 26, heat: 0.6 }, 'front', { el: [0, 0, 0], wr: [0, 0, 0], d: [1, 0, 0], n: [0, 0, 1], curl: 0, gone: true }, { el: [36, -40, 72], wr: [70, -22, 24], d: [0.95, 0.1, -0.26], n: [0.25, 0, 1], curl: 0.1 }),
  walkhand: () => prop({ w: 320, h: 260, ax: 160, ay: 190 }, 'side', (b, m) => walkingHand(b, m, 27, 0.5)), walkhandF: () => prop({ w: 320, h: 260, ax: 160, ay: 190 }, 'front', (b, m) => walkingHand(b, m, 27, 2.2, 0.7)), walkhandR: () => prop({ w: 320, h: 260, ax: 160, ay: 190 }, 'front', (b, m) => walkingHand(b, m, 29, 0.6, 0.15)), walkhandL: () => prop({ w: 320, h: 260, ax: 160, ay: 190 }, 'frontL', (b, m) => walkingHand(b, m, 27, 1.2, 0)),
  // the second change; act 3
  gives: () => him({ pz: 2, bend: -26, pitch: -14, faceUp: -20, twist: 0, heat: 0.3, jaw: 0.9, eyes: 2, lhx: 10, lhy: 8, lhz: 24, le: 60, curl: 0, wrist: 20, turnh: 0, palm: 2.2, phi: 82, lean: -0.5 }, 'toward', { gone: [0, 1, 2, 3, 4, 5] }),
  heart0: () => prop(SM, 'toward', (b, m) => heartOf(b, m, [0, 0, 60], 30, 0, 1)), heart1: () => prop(SM, 'toward', (b, m) => heartOf(b, m, [0, 0, 60], 30, 1, 0.35)), heartS: () => prop(SM, 'toward', (b, m) => heartOf(b, m, [0, 0, 40], 24, 0, 1)), heartC: () => prop(SM, 'toward', (b, m) => heartOf(b, m, [0, 0, 40], 24, 1, 0.35)),
  rises: () => pitted({ pz: -26, pitch: 16, bend: 16, twist: 30, heat: 2.2, jaw: 1, eyes: 2, rhx: 15, rhy: 2, rhz: 2, phi: 146, lon: 1, lat: 14, le: 34 }, 'front', 21, { gone: [0, 1, 2, 3, 4, 5] }),
  stuck: () => pitted({ pz: -30, pitch: 20, bend: 34, faceUp: -10, heat: 0.4, jaw: 0.5, eyes: 0.6, rhx: 15, rhy: -4, rhz: -8, phi: 176 }, 'frontL', 17, { gone: [0, 1, 2, 3, 4, 5] }),
  doubled: () => him({ pz: -12, bend: 46, pitch: 24, faceUp: -34, heat: 0.1, jaw: 0.7, eyes: 0.4, lhx: 7, lhy: 2, lhz: -14, curl: 0.8, palm: 0, phi: 74, lean: -0.4 }, 'front', { gone: [0, 1, 2, 3, 4, 5] }),
  ribs: () => scene((b, m) => ROOTS.forEach((d) => hallRib(b, m, d)), Object.fromEntries(ROOTS.map((d) => { const R = onRim(d), k = 1 - 112 / RIM; return [`t${d}`, [R[0] * k, R[1] * k, 206 * TALLNESS] as V3]; }))), ribsHalf: () => scene((b, m) => ROOTS.forEach((d, i) => hallRib(b, m, d, 0.3 + 0.07 * i))), ribsLess: () => scene((b, m) => ROOTS.filter((d) => d !== 52).forEach((d) => hallRib(b, m, d))),
  cords: () => scene(cords(null)), cordsL: () => scene(cords(0.55, 7)), cords0: () => scene(cords(0.08)), cords1: () => scene(cords(0.42)), cords2: () => scene(cords(0.72)),
  biteUp: () => scene((b, m) => bites(b, m, 52, [30, 70, 0], 0.25), { to: [30, 70, 0] }), biteDown: () => scene((b, m) => bites(b, m, 52, [30, 70, 0], 1), { to: [30, 70, 0] }),
  forearm: () => prop(SM, 'front', (b, m) => { limb(b, 'fa', m.wax, [[0, 0, -6], [-2, 2, 14], [0, 0, 34]], [8, 9.5, 6], [1, 0, 0], 3, 8); greatHand(b, 'fh', { wax: m.wax, bone: m.bone }, { w: [0, 0, 32], d: [0.15, 0.1, 1], n: [-0.8, 0.8, 0], big: 17, curl: 0.12, spread: 1.2, side: 1 }); }),
  lumps: () => prop(SM, 'front', (b, m) => { for (let i = 0; i < 5; i++) { const a = i * 1.7, r = 16 + (i * 7) % 15; limb(b, `l${i}`, m.wax, [[Math.cos(a) * r - 6, Math.sin(a) * r, 5 + (i % 3) * 9], [Math.cos(a) * r, Math.sin(a) * r + 3, 8 + (i % 3) * 9], [Math.cos(a) * r + 6, Math.sin(a) * r + 2, 4 + (i % 3) * 9]], [2.5, 5.5, 2.5], [0, 0, 1], i, 6); } }),
  die1: () => dying(16, 'toward'), die2: () => dying(30, 'toward'), die3: () => dying(50, 'toward'),
  robed0: () => ({ ...paintRobed(0, 0), ax: 100, ay: 150 }), robed1: () => ({ ...paintRobed(1, 0), ax: 100, ay: 150 }), robed2: () => ({ ...paintRobed(2, 0), ax: 100, ay: 150 }),
  ...Object.fromEntries([0.4, 0.8, 1.2, 1.6, 2.0, 2.4, 2.8, 3.2, 3.5].flatMap((t) => [0, 1, 2].map((i) => [`hung${i}_${t * 10}`, () => ({ ...paintRobed(i, t), ax: 100, ay: 150 })]))),
  up1: () => dead({ hip: [0, 0, -9], hips: [22, 0, 0], chest: [30, 0, 0], jaw: 30, footR: [-10, -6, 3], footL: [9, 6, 2.4], handR: [9, -13, 12], handL: [12, 12, 15] }, 0, 0),
  ...Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`link${i}`, () => dead(LINKED, i * 30, (i % 3) as 0 | 1 | 2)])),
  fallen: () => dead({ ...LINKED, hip: [-6, 0, -12], chest: [-34, 0, 10], head: [-30, 20, 0], handR: [-14, -24, 14], handL: [-8, 26, 30], jaw: 50 }, 20, 1),
};
const file = `${out}/actors.json`, J = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
for (const [n, f] of Object.entries(A)) {
  if (only && !only.split(',').some((q) => (q.endsWith('*') ? n.startsWith(q.slice(0, -1)) : q === n))) continue;
  const a = f(), { w, h, d } = a.px;
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x0 === 0 || y0 === 0 || x1 === w - 1 || y1 === h - 1) console.log('CUT BY ITS EDGE', n);
  const W = x1 - x0 + 1, H = y1 - y0 + 1, o = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) o.set(d.subarray(((y + y0) * w + x0) * 4, ((y + y0) * w + x1 + 1) * 4), y * W * 4);
  writeFileSync(`${out}/${n}.png`, encodePng(W, H, o));
  J[n] = { ax: a.ax - x0, ay: a.ay - y0, keys: Object.fromEntries(Object.entries(a.keys ?? {}).map(([k, v]) => [k, [Math.round(v[0] - a.ax), Math.round(v[1] - a.ay)]])) };
}
writeFileSync(file, JSON.stringify(J));
void clamp; void through;
