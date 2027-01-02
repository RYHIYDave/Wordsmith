// THE CANNONEER DRAWN ANEW (the heroes first): HIS BONES, HIS GUN'S MEASURE, AND HOW A POSE IS SAID. Nothing here is painted (cannoneer.ts beside this) and no move is told
// here (cannoneer_stands.ts: how he stands, runs, waits in town; cannoneer_moves.ts: his blows).
//   HE IS A POWER LIFTER WHO CARRIES GUNPOWDER ALL DAY: 77 dots from sole to crown when he stands straight, 74 as he stands (he is never straight: his knees are bent and wide), shoulders
//   as wide as two men's, a trunk like a cask, legs a hip and a half apart, forearms like hams, a head that is small on all that and pushed forward.
//   x is the way he faces, y to his left, z up; picture dots; degrees. The joints are named as in art/skeleton.ts.
//   THE GUN IS ON NUMBERS OF ITS OWN (from the middle of his chest: `gx gy gz`; its way `gaz gel`; its roll `grl`), and his hands are put on it: so that they never slide on the iron.
import { CF_EASED, CF_ELBOWS } from './cannoneer_elbows';
import { builtAs, trued } from './cannoneer_feet';
import { about, add, cross, heading, lerp3, norm, solve, standing, sub, trunkOf } from '../skeleton';
import type { Bones, Build, Posed, Skeleton, V3 } from '../skeleton';

export const CF_BUILD: Build = {
  tall: 77, ankle: 3.6, shank: 15.2, thigh: 15.4, hipHalf: 7.4, stance: 14.5, waist: 6.4, ribs: 8.2, chest: 13.2, shoulderHalf: 18.4, shoulderDrop: 4.6,
  neck: 5.8, headUp: 4.6, headFwd: 3.2, headR: [6.7, 6.1, 6.8], upperArm: 18.4, foreArm: 19.6, heel: 4.0, ball: 9.6,
  ribHalf: 15.4, ribDeep: 10.6, waistHalf: 15.0, waistDeep: 12.4, pelvisHalf: 12.6, pelvisDeep: 9.2,
  armR: [6.8, 5.4, 4.2], legR: [8.4, 6.6, 5.2], pad: 1.2,
};

/** THE GUN along its own middle, from the middle of the tiller his right fist is round: where the breech begins, its rings, the bare neck of the barrel where his left palm bears it, the
 * swell, the mouth. `CF_IRON`: how thick it is there (place, radius). */
export const CF_GUN = { butt: -9, breech: 3.6, ring1: 9.4, ring2: 22.4, bear: 30, swell: 37, mouth: 46, bore: 5.8, trunnion: 16, pin: 11 };
export const CF_IRON: readonly (readonly [number, number])[] = [[-9, 2.6], [-7.6, 3.4], [-6.2, 2.5], [3.4, 2.6], [3.6, 4.6], [5.4, 7.0], [7.8, 8.2], [10.8, 8.2], [21, 7.6], [24, 7.2], [36, 6.2], [38.4, 6.8], [41, 8.6], [42.6, 9.6], [46, 9.6]];
export const cfIron = (x: number): number => {
  const p = CF_IRON;
  if (x <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) if (x <= p[i][0]) { const k = (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k; }
  return p[p.length - 1][1];
};
/** Where the gun is: the middle of its tiller, its way, its own up. */
export interface Gun { p: V3; u: V3; up: V3 }
export const gunAt = (g: Gun, x: number, y = 0, z = 0): V3 => { const l = cross(g.up, g.u); return [0, 1, 2].map((i) => g.p[i] + g.u[i] * x + l[i] * y + g.up[i] * z) as unknown as V3; };
/** THE FULL SIZED BARREL he sets down: its middle, its way up, which side is turned to him; `lit`: how far its fuse is burnt (0 to 1). As high as his belt. */
export interface Keg { p: V3; u: V3; f?: V3; lit?: number }
export const CF_BARREL = { half: 17, end: 9.6, belly: 12.6 };
export const barrelR = (z: number): number => CF_BARREL.end + (CF_BARREL.belly - CF_BARREL.end) * Math.cos((Math.min(1, Math.abs(z) / CF_BARREL.half) * Math.PI) / 2);
export const CF_ROD = 42;

/** What a fist is closed round (its way); an open hand, its palm this way; or a hand bent round a barrel: from the barrel's middle line out to the palm, that line's way, how thick it is there. */
export type Grip = V3 | { palm: V3 } | { over: V3; u: V3; r: number };

/** What a hand is on: the gun, the keg he handles, the rammer, or nothing (its place from the middle of his chest, along the figure's own ways). */
/** ('under': his left palm under the barrel, bearing it up) */
/** ('cask': an arm round the barrel, `cl`, `cr` so far round it from the side turned to him, `cz` so high on it) */
/** ('over': his left hand laid over the barrel, `ou` along it, `oa` so far round it from its top to his left, the fingers bent round it) */
export type On = 'gun' | 'over' | 'under' | 'keg' | 'cask' | 'rod' | 'free' | 'floor';
export interface Pose extends Partial<Bones> {
  /** The gun's tiller: from the middle of his chest along the figure's own ways, or (`gf`) where it stands on the floor's measure. */
  gx?: number; gy?: number; gz?: number; gaz?: number; gel?: number; grl?: number; gf?: 0 | 1;
  /** Where on the gun each hand is: along, to its left, up. */
  lu?: number; lv?: number; lw?: number; ru?: number; rv?: number; rw?: number;
  ou?: number; oa?: number;
  /** The gun stands on its foot. */
  gs?: 0 | 1;
  l?: On; r?: On;
  /** Each hand where it is free: from the middle of his chest (or on the floor's measure: 'floor'); and its open palm's way (all 0: a fist). */
  lx?: number; ly?: number; lz?: number; rx?: number; ry?: number; rz?: number;
  lp?: V3 | null; rp?: V3 | null;
  /** The keg he handles: there or not, where (from his chest; `kf` on the floor's measure), which way up, its fuse. */
  k?: 0 | 1; kx?: number; ky?: number; kz?: number; kaz?: number; kel?: number; kf?: 0 | 1; kl?: number;
  /** The rammer: there or not, how deep in the gun its head is (along the gun from its mouth, back), and how long out. The ball at the mouth. */
  d?: 0 | 1; dd?: number; b?: 0 | 1; bd?: number;
  /** The match in the gun, his eyes, kegs gone from his back in this move (0 or 1). */
  em?: number; shut?: 0 | 1; less?: 0 | 1;
  /** (in a `local` move) the gun's numbers are by his chest's own ways, not the figure's. */
  gl?: 0 | 1;
  /** How far from the rammer's head his upper hand is (they slide on it). */
  rh?: number;
  cl?: number; cr?: number; cz?: number; crz?: number;
  /** The wind's own time, in turns: his scarf's ends wave once from 0 to 1 (a loop goes from 0 to a whole number). */
  wv?: number;
  /** How fast he goes forward, dots a picture (his cloth streams behind him by it). */
  vx?: number;
  /** What hangs on him thrown by a blow, dots over and above its own swing: belly, beard, kegs: forward, to his left, up (up to 5). */
  sx?: number; sy?: number; sz?: number;
  /** His mouth: 0 shut, 1 a roar. How hot the gun is inside after a shot: 1 white orange, 0 black again. */
  roar?: number; hot?: number;
}
export interface K { f: number; p: Pose }
export interface CfMove {
  name: string; keys: K[];
  /** How many pictures; a loop's last key is its first again and is not painted. */
  n: number; loop?: boolean;
  /** The picture in which the blow lands. */
  hit?: number;
  /** From which picture on the next one of its row may begin (the pictures after it are his way home). */
  chain?: number;
  /** The gun goes over with his chest (a roll, a fall): its way is curved in his chest's own ways. */
  local?: boolean;
  /** He lies or rolls on whatever of him is lowest: 'on' (never above the floor either), 'up' (only kept out of it). */
  ground?: 'on' | 'up';
  fps?: number;
  /** His kegs and his shirt swing after him. */
  swings?: boolean;
  /** HE FLOWS (`flowed`): only what lies between these two pictures is sudden. `soft`: how many pictures a change takes at the least, about; `breath`: how deep he breathes in it. `left`: when his left hand goes from one thing to the next, where the blow itself tears it off. */
  flow?: { blow?: readonly (readonly [number, number])[]; soft?: number; breath?: number; /** how slowly an elbow finds its place (1.6) */ elbow?: number; left?: readonly (readonly [number, number])[] };
}
const LEN_ROD = CF_ROD;

const NUM = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'hunch', 'shrug', 'faceTurn', 'faceUp', 'faceTilt', 'le', 're', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp',
  'gaz', 'gel', 'grl', 'lu', 'lv', 'lw', 'ru', 'rv', 'rw', 'kaz', 'kel', 'kl', 'dd', 'bd', 'em', 'rh', 'cl', 'cr', 'cz', 'crz', 'ou', 'oa', 'wv', 'vx', 'sx', 'sy', 'sz', 'roar', 'hot'] as const;

const gunOf = (p: V3, az: number, el: number, roll: number): Gun => {
  const u = heading(az, el);
  // (upright stays upright: "up" of a gun on its end is the way it would tip back to)
  const h = heading(az, 0), up0 = norm(sub([-h[0] * Math.sin((el * Math.PI) / 180), -h[1] * Math.sin((el * Math.PI) / 180), Math.cos((el * Math.PI) / 180)], [0, 0, 0]));
  return { p, u, up: about(up0, u, roll) };
};
/** A smooth curve through `ys` at `xs` that never passes them (Fritsch and Carlson). */
function curve(xs: number[], ys: number[], x: number, loop: boolean): number {
  const n = xs.length;
  if (n === 1 || x <= xs[0]) return ys[0];
  if (x >= xs[n - 1]) return ys[n - 1];
  let i = 0;
  while (x > xs[i + 1]) i++;
  const h = (j: number): number => xs[j + 1] - xs[j], d = (j: number): number => (ys[j + 1] - ys[j]) / h(j);
  const slope = (j: number): number => {
    let a: number, b: number, ha: number, hb: number;
    if (j === 0 || j === n - 1) {
      if (!loop) return 0;
      a = d(n - 2); b = d(0); ha = h(n - 2); hb = h(0);
    } else { a = d(j - 1); b = d(j); ha = h(j - 1); hb = h(j); }
    if (a * b <= 0) return 0;
    const w1 = 2 * hb + ha, w2 = hb + 2 * ha;
    return (w1 + w2) / (w1 / a + w2 / b);
  };
  const H = h(i), t = (x - xs[i]) / H, m0 = slope(i) * H, m1 = slope(i + 1) * H, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * m1;
}

/** How far along the gun that palm is. */
const UNDER = CF_GUN.bear;
/** From the barrel's middle line out to a hand laid over it: from its top (whichever way it is rolled) so far round to his left. */
const overAt = (g: Gun, deg: number): V3 => { const l = norm(cross([0, 0, 1], g.u), [0, 1, 0]), up = cross(g.u, l), a = (deg * Math.PI) / 180; return [0, 1, 2].map((i) => up[i] * Math.cos(a) + l[i] * Math.sin(a)) as unknown as V3; };
/** ... and how far: the iron there and a little of his palm. */
const overR = (u: number): number => cfIron(u) + 1.5;
const B = CF_BUILD, BASE = standing(B);
const chestC = (s: Skeleton): V3 => trunkOf(B, s)[0].c;
const bonesOf = (n: Record<string, number>): Posed => ({ ...BASE, ...n, lhIn: 2, rhIn: 2 } as unknown as Posed);
/** HE FLOWS. Every number of a move is drawn out over its neighbours in time (as a stiff wire laid through its places), but for the blow and the two ends, which stay what they are. THE HIPS GO FIRST: belly,
 * chest, shoulders, gun and the free hand come each a little after; and under it all he breathes, no two pictures alike. */
const LATE: Record<string, number> = { pitch: 0.7, bend: 0.9, twist: 0.9, side: 0.7, hunch: 1.3, shrug: 1.3, faceTurn: 1.1, faceUp: 1.5, faceTilt: 1.5, gun: 1.6, hand: 1.9 };
const BREATH: Record<string, readonly [number, number, number]> = { pz: [0.85, 21, 0], bend: [1.3, 21, 0.3], py: [0.5, 27, 0.2], side: [0.9, 27, 0.55], hunch: [1, 21, 0.5], gel: [1.3, 21, 0.62], gaz: [0.9, 27, 0.1], faceUp: [1, 23, 0.75], handz: [0.7, 21, 0.45], handx: [0.6, 27, 0.8] };
const FINE = 2, WIRES = new WeakMap<CfMove, Map<string, Float64Array[]>>(), DONE = new WeakMap<CfMove, Map<string, Float64Array>>();
const ease3 = (x: number): number => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (6 * x - 15) + 10); };
/** How free of blow and ends a picture is, 0 to 1. */
function loose(m: CfMove, f: number): number {
  return ease3(Math.min(f, m.n - f, ...(m.flow?.blow ?? []).map(([b0, b1]) => (f < b0 ? b0 - f : f > b1 ? f - b1 : 0))) / 3);
}
/** The wire: what each picture's place becomes out of all the places. */
function wire(m: CfMove, soft: number, even = false): Float64Array[] {
  const N = m.n * FINE + 1, sudden = (f: number): boolean => (m.flow?.blow ?? []).some(([b0, b1]) => f >= b0 && f <= b1), k = Math.pow((soft * FINE) / (2 * Math.PI), 4), A = Array.from({ length: N }, () => new Float64Array(2 * N));
  for (let i = 0; i < N; i++) { const f = i / FINE, w = i === 0 || i === N - 1 ? 1e5 : !even && sudden(f) ? 1500 : 1; A[i][i] += w; A[i][N + i] = w; }
  for (let i = 1; i < N - 1; i++) { const q = [[i - 1, 1], [i, -2], [i + 1, 1]] as const; for (const [a, x] of q) for (const [b, y] of q) A[a][b] += k * x * y; }
  for (let i = 0; i < N; i++) { const p = A[i][i]; for (let j = i; j < 2 * N; j++) A[i][j] /= p; for (let r = 0; r < N; r++) { const q = A[r][i]; if (r === i || q === 0) continue; for (let j = i; j < 2 * N; j++) A[r][j] -= q * A[i][j]; } }
  return A.map((a) => a.slice(N));
}
function flowed(m: CfMove, xs: number[], places: () => number[], f: number, what: string): number {
  let done = DONE.get(m); if (!done) DONE.set(m, (done = new Map()));
  let o = done.get(what);
  if (!o) {
    const ys = places();
    const foot = /^[lr](f[xyzpt]|k|kUp)$/.test(what), soft = (m.flow?.soft ?? 7) * (foot ? 0.95 : what.startsWith('elbow') ? m.flow?.elbow ?? 1.6 : 1), late = LATE[what] ?? (/^(gaz|gel|grl|gun[xyz])$/.test(what) ? LATE.gun : /^hand/.test(what) ? LATE.hand : 0), N = m.n * FINE + 1, first = m.flow?.blow?.[0]?.[0] ?? 0;
    let all = WIRES.get(m); if (!all) WIRES.set(m, (all = new Map()));
    const even = what.startsWith('elbow'); let W = all.get(`${soft}${even}`); if (!W) all.set(`${soft}${even}`, (W = wire(m, soft, even)));
    const y = Float64Array.from({ length: N }, (_, i) => curve(xs, ys, i / FINE - late * loose(m, i / FINE) * (i / FINE < first ? 0.3 : 1), false)), same = y.every((v) => Math.abs(v - y[0]) < 1e-9);
    o = same ? y : Float64Array.from(W, (w) => { let t = 0; for (let j = 0; j < N; j++) t += w[j] * y[j]; return t; });
    const b = BREATH[what];
    if (b && m.flow?.breath !== 0) for (let i = 0; i < N; i++) o[i] += b[0] * (m.flow?.breath ?? 1) * loose(m, i / FINE) * Math.sin((i / FINE / b[1] + b[2]) * 2 * Math.PI);
    done.set(what, o);
  }
  const t = Math.max(0, Math.min(m.n, f)) * FINE, i = Math.min(o.length - 2, Math.floor(t)), q = t - i;
  return o[i] + (o[i + 1] - o[i]) * q;
}
interface Known { key: Pose; n: Record<string, number>; gunRel: V3; gunAbs: V3; l: V3; r: V3; lAbs: V3; rAbs: V3; loc: number[]; kegRel: V3; kegAbs: V3 }
type Rot3 = readonly [V3, V3, V3];
const into = (r: Rot3, v: V3): V3 => [v[0] * r[0][0] + v[1] * r[0][1] + v[2] * r[0][2], v[0] * r[1][0] + v[1] * r[1][1] + v[2] * r[1][2], v[0] * r[2][0] + v[1] * r[2][1] + v[2] * r[2][2]];
const outOf = (r: Rot3, v: V3): V3 => [0, 1, 2].map((i) => r[0][i] * v[0] + r[1][i] * v[1] + r[2][i] * v[2]) as unknown as V3;
const deg = 180 / Math.PI;
/** A gun's way said as round, up and roll. */
function said(u: V3, up: V3): V3 {
  const az = Math.atan2(u[1], u[0]) * deg, el = Math.asin(Math.max(-1, Math.min(1, u[2]))) * deg, g = gunOf([0, 0, 0], az, el, 0), l = cross(g.up, g.u);
  return [az, el, Math.atan2(-(up[0] * l[0] + up[1] * l[1] + up[2] * l[2]), up[0] * g.up[0] + up[1] * g.up[1] + up[2] * g.up[2]) * deg];
}
/** The way from him to the barrel, on the floor. */
const facing = (p: V3, n: Record<string, number>): V3 => norm([p[0] - n.px, p[1] - n.py, 0], [1, 0, 0]);
const CACHE = new WeakMap<CfMove, Known[]>();

/** A place on the barrel's side: round from where he is, `out` dots off its staves. */
function caskAt(k: Keg, left: boolean, n: Record<string, number>, out: number): V3 {
  const a = ((left ? n.cl : -n.cr) * Math.PI) / 180, h = norm([-(k.f ?? [1, 0, 0])[0], -(k.f ?? [1, 0, 0])[1], 0], [-1, 0, 0]), l: V3 = [h[1], -h[0], 0], z = left ? n.cz : n.crz, r = barrelR(z) + out;
  const o: V3 = [h[0] * Math.cos(a) + l[0] * Math.sin(a), h[1] * Math.cos(a) + l[1] * Math.sin(a), 0], up = k.u, w = norm(sub(o, [0, 1, 2].map((i) => up[i] * (o[0] * up[0] + o[1] * up[1] + o[2] * up[2])) as unknown as V3));
  return add(k.p, [up[0] * z + w[0] * r, up[1] * z + w[1] * r, up[2] * z + w[2] * r]);
}
function holdOf(on: On, left: boolean, n: Record<string, number>, g: Gun, keg: Keg | null, rod: { a: V3; b: V3 } | null): V3 | null {
  if (on === 'gun') return left ? gunAt(g, n.lu, n.lv, n.lw) : gunAt(g, n.ru, n.rv, n.rw);
  if (on === 'over') { const o = overAt(g, n.oa), r = overR(n.ou); return add(gunAt(g, n.ou), [o[0] * r, o[1] * r, o[2] * r]); }
  if (on === 'under') { const o = overAt(g, 180), r = overR(UNDER); return add(gunAt(g, UNDER), [o[0] * r, o[1] * r, o[2] * r]); }
  if (on === 'cask' && keg) return caskAt(keg, left, n, 1.6);
  if (on === 'keg' && keg) return add(keg.p, [keg.u[0] * 8, keg.u[1] * 8, keg.u[2] * 8]);
  if (on === 'rod' && rod) { const u = norm(sub(rod.b, rod.a)), k = left ? n.rh - 5.6 : n.rh; return add(rod.a, [u[0] * k, u[1] * k, u[2] * k]); }
  return null;
}
const rodOf = (g: Gun, deep: number): { a: V3; b: V3 } => { const a = gunAt(g, CF_GUN.mouth - deep); return { a, b: add(a, [g.u[0] * LEN_ROD, g.u[1] * LEN_ROD, g.u[2] * LEN_ROD]) }; };

function knownOf(m: CfMove, rest: Pose): Known[] {
  let out = CACHE.get(m);
  if (out) return out;
  out = m.keys.map(({ p }) => {
    const key: Pose = { ...rest, ...p }, n: Record<string, number> = {};
    for (const f of NUM) n[f] = (key as Record<string, number | undefined>)[f] ?? (BASE as unknown as Record<string, number>)[f] ?? (f === 'lu' ? CF_GUN.trunnion : f === 'lv' ? CF_GUN.pin : f === 'em' ? 0.35 : f === 'ru' ? -1.8 : f === 'rh' ? 28 : 0);
    const s = solve(B, bonesOf({ ...n, lhx: 20, lhy: 9, lhz: 40, rhx: 20, rhy: -9, rhz: 40 })), c = chestC(s);
    const g0: V3 = [key.gx ?? 0, key.gy ?? 0, key.gz ?? 0], k0: V3 = [key.kx ?? 0, key.ky ?? 0, key.kz ?? 0], kegAbs = key.kf ? k0 : add(c, k0);
    let gunAbs = key.gf ? g0 : add(c, g0);
    let gun = gunOf(gunAbs, n.gaz, n.gel, n.grl);
    if (key.gl) gun = { p: add(c, outOf(s.chest, g0)), u: outOf(s.chest, gun.u), up: outOf(s.chest, gun.up) };
    const lp = into(s.chest, sub(gun.p, c)), la = key.gl ? [n.gaz, n.gel, n.grl] : said(into(s.chest, gun.u), into(s.chest, gun.up)), loc = [...lp, ...la];
    const keg: Keg = { p: kegAbs, u: heading(n.kaz, n.kel), f: facing(kegAbs, n) }, rod = rodOf(gun, n.dd);
    gunAbs = gun.p;
    const free = (left: boolean): V3 => { const v: V3 = left ? [key.lx ?? 6, key.ly ?? 16, key.lz ?? -16] : [key.rx ?? 6, key.ry ?? -16, key.rz ?? -16]; return (left ? key.l : key.r) === 'floor' ? v : add(c, v); };
    const lAbs = holdOf(key.l ?? 'under', true, n, gun, keg, rod) ?? free(true), rAbs = holdOf(key.r ?? 'gun', false, n, gun, keg, rod) ?? free(false);
    return { key, n, gunRel: sub(gunAbs, c), gunAbs, kegRel: sub(kegAbs, c), kegAbs, l: sub(lAbs, c), r: sub(rAbs, c), lAbs, rAbs, loc };
  });
  // (a barrel not there yet, or no longer, is where it is first seen, or was last)
  out.forEach((k, i) => { if (k.key.k) return; const near = out!.map((q, j) => [q, Math.abs(j - i)] as const).filter((q) => q[0].key.k).sort((x, y) => x[1] - y[1])[0]?.[0]; if (!near) return; k.kegRel = near.kegRel; k.kegAbs = near.kegAbs; k.key.kf = near.key.kf; for (const c of ['kaz', 'kel', 'cl', 'cr', 'cz', 'crz']) k.n[c] = near.n[c]; });
  out.forEach((k, i) => { if (k.key.d) return; const near = out!.map((q, j) => [q, Math.abs(j - i)] as const).filter((q) => q[0].key.d).sort((x, y) => x[1] - y[1])[0]?.[0]; if (near) for (const c of ['dd', 'rh']) k.n[c] = near.n[c]; });
  // (round by the short way from key to key)
  for (let i = 1; i < out.length; i++) for (const j of [3, 5]) { const was = out[i - 1].loc[j]; while (out[i].loc[j] - was > 180) out[i].loc[j] -= 360; while (out[i].loc[j] - was < -180) out[i].loc[j] += 360; }
  CACHE.set(m, out);
  return out;
}

/** How deep a point is in the gun's skin (less than nothing: outside it). */
export function gunR(g: Gun, p: V3): number {
  const d = sub(p, g.p), u = d[0] * g.u[0] + d[1] * g.u[1] + d[2] * g.u[2], c = Math.max(CF_GUN.breech, Math.min(CF_GUN.mouth, u)), a = gunAt(g, c);
  return cfIron(c) - Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]);
}
/** WHAT OF AN ARM IS IN HIM: how deep, all its places together, it is in his trunk, his head and beard and the kegs on his back; and how far an upper arm is swung over his breast or back behind him past what a shoulder gives (a dot for
 * every four degrees). */
export function armIn(s: Skeleton, left: boolean, sh: V3, el: V3, ha: V3, gun?: Gun): number {
  let t = 0;
  // (a hand on the gun: his forearm comes across it, not along it, or the gun's rear would stand in it)
  if (gun) { const d = sub(ha, gun.p), x = dot3(d, gun.u); if (x > -8 && x < CF_GUN.mouth - 4 && Math.hypot(d[0] - gun.u[0] * x, d[1] - gun.u[1] * x, d[2] - gun.u[2] * x) < 12) t += Math.max(0, 41 - Math.acos(Math.min(1, Math.abs(dot3(norm(sub(ha, el)), gun.u)))) * deg) / 4; }
  const at: [V3, number][] = [[lerp3(sh, el, 0.72), 5], [el, 4], [lerp3(el, ha, 0.25), 5], [lerp3(el, ha, 0.5), 4.6], [lerp3(el, ha, 0.75), 3.6]], egg = (p: V3, c: V3, r: readonly V3[], h: readonly number[], f: number): number => { const d = sub(p, c), k = Math.hypot(dot3(d, r[0]) / (h[0] + f), dot3(d, r[1]) / (h[1] + f), dot3(d, r[2]) / (h[2] + f)); return Math.max(0, (1 - k) * (Math.min(h[0], h[1], h[2]) + f)); };
  const [cf, cl, cu] = s.upper, back = add(s.neck, [0, 1, 2].map((i) => cu[i] * -15 - cf[i] * (B.ribDeep + 5.4)) as unknown as V3);
  for (const [p, f] of at) {
    for (const q of trunkOf(B, s)) t += egg(p, q.c, q.r, q.h, f);
    t += egg(p, s.head, s.face, [7, 7, 10], f * 0.7);
    for (const y of [-13, 13, 0]) t += egg(p, add(back, [0, 1, 2].map((i) => cl[i] * y + cu[i] * (y ? -1.6 : 3.6)) as unknown as V3), s.upper, [7, 7, 11], f * 0.7);
  }
  const u = norm(sub(el, sh)), x = dot3(u, s.chest[0]), y = dot3(u, s.chest[1]) * (left ? 1 : -1);
  if (Math.hypot(x, y) > 0.4 && x > -0.2) t += Math.max(0, -Math.atan2(y, x) * deg - 12) / 4;
  return t + Math.max(0, Math.asin(Math.max(-1, Math.min(1, -x))) * deg - 42) / 4;
}
const lifted = (p: V3, z: number): V3 => [p[0], p[1], p[2] + z];
export interface CfPosed {
  s: Skeleton; q: Posed; gun: Gun;
  /** What each hand is closed round, or laid on. */
  gripL: Grip; gripR: Grip;
  /** The barrel in his arms or set down; the rammer; a ball at the mouth. */
  keg: Keg | null; rod: { a: V3; b: V3 } | null; ball: V3 | null;
  /** How bright the match burns in the gun, 0 to 1. His eyes shut. The gun stands on its foot. */
  ember: number; shut: boolean; foot: boolean;
  /** Where his cloth is blown (a dot or two for every dot he went), and how far his belly, his kegs and his beard are behind his own going. */
  lag: V3; swing?: V3;
  /** A keg gone from his back. The wind's own time, in turns. */
  less: 0 | 1; wave: number;
  roar: number; hot: number;
  /** By how much a hand does not reach what it holds: nought in a good pose. */
  miss: number;
}
/** WHICH WAY HIS ELBOWS STAND OUT from the line between shoulder and hand, in every picture of a move, each drawn out over its neighbours: by how much more an elbow is turned for that. */
/** HIS FEET, each a foot that bends at the ankle alone and no further than an ankle does (cannoneer_feet.ts). */
function feetOf(_m: CfMove, _rest: Pose, _f: number, s: Skeleton): Skeleton { builtAs(B); return trued(s); }
interface Swing { u: V3[]; r: V3[]; turn: number[] }
const ELBOWS = new WeakMap<CfMove, Swing[]>();
const dot3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const along3 = (s: Skeleton, left: boolean): V3 => norm(sub(left ? s.handL : s.handR, left ? s.shoulderL : s.shoulderR));
const square = (v: V3, u: V3): V3 => { const k = dot3(v, u); return norm([v[0] - u[0] * k, v[1] - u[1] * k, v[2] - u[2] * k], [0, 0, -1]); };
const outward = (s: Skeleton, left: boolean): V3 => square(sub(left ? s.elbowL : s.elbowR, left ? s.shoulderL : s.shoulderR), along3(s, left));
/** (a way that stood square to `a`, carried over to stand square to `b` by the shortest turn) */
const carried = (v: V3, a: V3, b: V3): V3 => { const x = cross(a, b), l = Math.hypot(x[0], x[1], x[2]); return l < 1e-6 ? v : square(about(v, [x[0] / l, x[1] / l, x[2] / l], Math.atan2(l, dot3(a, b)) * deg), b); };
const turnOf = (v: V3, r: V3, u: V3): number => Math.atan2(dot3(v, cross(u, r)), dot3(v, r)) * deg;
function elbowsOf(m: CfMove, rest: Pose, f: number, pose: (l: number, r: number) => Skeleton): [number, number] {
  let o = ELBOWS.get(m);
  if (!o) {
    const q = Array.from({ length: m.n + 1 }, (_, x) => poseCf(m, rest, x, false, true) as unknown as { way: V3[]; line: V3[] });
    o = [0, 1].map((k) => {
      const u = q.map((x) => x.line[k]), r: V3[] = [q[0].way[k]], turn = [0];
      for (let x = 1; x < q.length; x++) { r.push(carried(r[x - 1], u[x - 1], u[x])); let t = turnOf(q[x].way[k], r[x], u[x]); while (t - turn[x - 1] > 180) t -= 360; while (t - turn[x - 1] < -180) t += 360; turn.push(t); }
      return { u, r, turn };
    });
    ELBOWS.set(m, o);
  }
  const p0 = pose(0, 0), p1 = pose(1, 1), xs = o[0].turn.map((_, i) => i), x = Math.max(0, Math.min(m.n, Math.round(f)));
  return ([true, false] as const).map((left, k) => { const w = o![k], u = along3(p0, left), r = carried(w.r[x], w.u[x], u), now = turnOf(outward(p0, left), r, u); let one = turnOf(outward(p1, left), r, u) - now; if (Math.abs(one) > 180) one -= Math.sign(one) * 360; return (flowed(m, xs, () => w.turn, f, `elbow${k}`) - now) * (one < 0 ? -1 : 1); }) as unknown as [number, number];
}
/** An elbow on the ring it hangs on between shoulder and hand, out from their line that way. */
export const elbowOn = (s: Skeleton, left: boolean, out: V3): V3 => {
  const sh = left ? s.shoulderL : s.shoulderR, u = along3(s, left), d = sub(left ? s.handL : s.handR, sh), far = Math.min(B.upperArm + B.foreArm - 1e-3, Math.hypot(d[0], d[1], d[2])), x = (B.upperArm ** 2 - B.foreArm ** 2 + far * far) / (2 * far), h = Math.sqrt(Math.max(0, B.upperArm ** 2 - x * x)), o = square(out, u);
  return [0, 1, 2].map((i) => sh[i] + u[i] * x + o[i] * h) as unknown as V3;
};
/** HIS ELBOWS AS THEY WERE FOUND for the whole move at once (tools/first/cannoneer_elbows.ts), told in his chest's own ways. */
function elbowed(m: CfMove, f: number, s: Skeleton): Skeleton {
  const t = CF_ELBOWS[m.name]; if (!t || t[0].length !== m.n + 1) return s;
  const i = Math.max(0, Math.min(m.n, Math.floor(f))), z = Math.min(m.n, i + 1), k = Math.max(0, Math.min(1, f - i)), o = [true, false].map((left, a) => elbowOn(s, left, outOf(s.chest, lerp3(t[a][i] as V3, t[a][z] as V3, k))));
  return { ...s, elbowL: o[0], elbowR: o[1] };
}
const lerpN = (a: readonly number[], b: readonly number[], k: number): number[] => a.map((v, i) => v + (b[i] - v) * k);
/** HIM at picture `f` of a move (a fraction will do). `past`: at what picture his neckcloth was (for the way it is blown). */
export function poseCf(m: CfMove, rest: Pose, f: number, blown = true, probe = false): CfPosed {
  const ks = knownOf(m, rest), xs = m.keys.map((k) => k.f), loop = !!m.loop, end = xs[xs.length - 1];
  if (loop) f = ((f % end) + end) % end;
  let i = 0;
  while (i < ks.length - 1 && f >= xs[i + 1] - 1e-6) i++;
  const a = ks[i], z = ks[Math.min(ks.length - 1, i + 1)], flow = !loop && !!m.flow;
  // (standing he breathes too, in whole breaths to a round, never quite still)
  const calm = (what: string): number => { const b = loop && m.flow ? BREATH[what] : undefined; return b ? b[0] * (m.flow?.breath ?? 1) * Math.sin((f * Math.round(end / b[1]) / end + b[2]) * 2 * Math.PI) : 0; };
  const at = (g: (k: Known) => number, what = ''): number => (flow ? flowed(m, xs, () => ks.map(g), f, what) : curve(xs, ks.map(g), f, loop) + calm(what));
  const v3 = (g: (k: Known) => V3, what = ''): V3 => [at((k) => g(k)[0], what && `${what}x`), at((k) => g(k)[1], what && `${what}y`), at((k) => g(k)[2], what && `${what}z`)];
  const n: Record<string, number> = {};
  for (const c of NUM) n[c] = at((k) => k.n[c], c);
  const s0 = solve(B, bonesOf({ ...n, lhx: 20, lhy: 9, lhz: 40, rhx: 20, rhy: -9, rhz: 40 })), c = chestC(s0);
  const both = (abs: V3, rel: V3, g: (k: Known) => number, what: string): V3 => lerp3(add(c, rel), abs, Math.max(0, Math.min(1, at(g, what))));
  const gunP = flow ? both(v3((k) => k.gunAbs, 'absgun'), v3((k) => k.gunRel, 'gun'), (k) => (k.key.gf ? 1 : 0), 'floorgun') : a.key.gf && z.key.gf ? v3((k) => k.gunAbs) : add(c, v3((k) => k.gunRel, 'gun'));
  // (what the hands are eased by, a dot or two, so that both arms are clear: found with the elbows. [the gun 3, the left hand 3, the right 3, his left palm along the barrel, both hands along the rammer])
  const eased = CF_EASED[m.name]?.length === m.n + 1 ? lerpN(CF_EASED[m.name][Math.max(0, Math.min(m.n, Math.floor(f)))], CF_EASED[m.name][Math.max(0, Math.min(m.n, Math.ceil(f)))], f - Math.floor(f)) : null;
  if (eased) { n.ou += eased[9]; n.rh += eased[10]; }
  let gun = gunOf(gunP, n.gaz, n.gel, n.grl);
  if (m.local && !(a.key.gf && z.key.gf)) {
    const o = [0, 1, 2, 3, 4, 5].map((j) => at((k) => k.loc[j], `loc${j}`)), g = gunOf([0, 0, 0], o[3], o[4], o[5]);
    gun = { p: add(c, outOf(s0.chest, [o[0], o[1], o[2]])), u: outOf(s0.chest, g.u), up: outOf(s0.chest, g.up) };
  }
  if (eased) gun = { ...gun, p: add(gun.p, [eased[0], eased[1], eased[2]]) };
  const kegP = flow ? both(v3((k) => k.kegAbs, 'abskeg'), v3((k) => k.kegRel, 'keg'), (k) => (k.key.kf ? 1 : 0), 'floorkeg') : a.key.kf && z.key.kf ? v3((k) => k.kegAbs) : add(c, v3((k) => k.kegRel)), keg: Keg = { p: kegP, u: heading(n.kaz, n.kel), f: facing(kegP, n), lit: n.kl > 0 ? n.kl : undefined };
  const rod = rodOf(gun, n.dd), hold = (left: boolean): V3 => {
    const oa = (left ? a.key.l : a.key.r) ?? 'gun', oz = (left ? z.key.l : z.key.r) ?? 'gun';
    if (oa === oz && oa !== 'free' && oa !== 'floor') return holdOf(oa, left, n, gun, keg, rod) as V3;
    if (oa === oz && oa === 'floor') return v3((k) => (left ? k.lAbs : k.rAbs));
    return add(c, v3((k) => (left ? k.l : k.r)));
  };
  // (FLOWING, a hand leaves one thing and comes to the next in six pictures or more, both of them where they are by then; and nothing it holds not yet, or no longer, is asked where it was)
  const passes = (left: boolean): V3 => {
    const on = (k: Known): On => ((left ? k.key.l : k.key.r) ?? (left ? 'under' : 'gun')) as On, runs: [number, number][] = [];
    ks.forEach((k, j) => { if (j && on(k) === on(ks[j - 1])) runs[runs.length - 1][1] = j; else runs.push([j, j]); });
    const place = ([j0, j1]: [number, number]): V3 => {
      const o = on(ks[j0]), T = Math.max(xs[j0], Math.min(xs[j1], f));
      if (o === 'free' || o === 'floor') {
        const g = (k: Known): V3 => (o === 'floor' ? (left ? k.lAbs : k.rAbs) : left ? k.l : k.r), sx = xs.slice(j0, j1 + 1), sk = ks.slice(j0, j1 + 1);
        const p = [0, 1, 2].map((d) => curve(sx, sk.map((k) => g(k)[d]), T, false)) as unknown as V3, br = (w: string): number => { const b = BREATH[w]; return b[0] * (m.flow?.breath ?? 1) * loose(m, f) * Math.sin((f / b[1] + b[2]) * 2 * Math.PI); };
        return o === 'floor' ? p : add(c, [p[0] + br('handx'), p[1], p[2] + br('handz')]);
      }
      const own = (o === 'gun' || o === 'over') && !(on(a) === o && on(z) === o) ? ks[f < (xs[j0] + xs[j1]) / 2 ? j0 : j1].n : null;
      const live = holdOf(o, left, own ? { ...n, lu: own.lu, lv: own.lv, lw: own.lw, ru: own.ru, rv: own.rv, rw: own.rw, ou: own.ou, oa: own.oa } : n, gun, keg, rod) as V3;
      // (what he has let go of may fly where it will: his hand sets out from where it was, and comes to where the next will be)
      const late = f > xs[j1] ? f - xs[j1] : f < xs[j0] ? xs[j0] - f : 0, k = ks[f > xs[j1] ? j1 : j0];
      return late > 0 ? lerp3(live, add(c, left ? k.l : k.r), Math.min(1, late / 5)) : live;
    };
    // (on its way, or free, an arm is never pulled quite straight: that is where an elbow snaps round)
    const sh = left ? s0.shoulderL : s0.shoulderR, arm = B.upperArm + B.foreArm, bent = (t: V3): V3 => { const d = sub(t, sh), k = Math.hypot(d[0], d[1], d[2]) / arm; if (k < 0.86) { const q = Math.pow(k ** 6 + 0.4 ** 6, 1 / 6) / Math.max(0.05, k); return add(sh, [d[0] * q, d[1] * q, d[2] * q]); } const q = (0.86 + 0.11 * (1 - Math.exp(-(k - 0.86) / 0.11))) / k; return add(sh, [d[0] * q, d[1] * q, d[2] * q]); };
    let p = place(runs[0]), way = on(ks[0]) === 'free' ? 1 : 0;
    for (let q = 1; q < runs.length; q++) {
      const x0 = xs[runs[q - 1][1]], x1 = xs[runs[q][0]], mid = (x0 + x1) / 2, half = Math.max(4.2, (x1 - x0) / 2), bl = m.flow?.blow ?? [], lo = Math.max(0, mid - half, ...bl.filter((b) => b[1] <= x1 + 0.6).map((b) => b[1] - 1.5)), hi = Math.min(m.n, Math.max(mid + half, lo + 7.5), ...bl.filter((b) => b[0] >= x1).map((b) => b[0])), own = left ? m.flow?.left?.[q - 1] : undefined, u = Math.max(0, Math.min(1, own ? (f - own[0]) / (own[1] - own[0]) : (f - lo) / (hi - lo))), e = u * u * (3 - 2 * u) * 0.75 + u * 0.25;
      if (e > 0) { p = e >= 1 ? place(runs[q]) : lerp3(p, place(runs[q]), e); const arc = 4 * e * (1 - e) * 10, [fw] = s0.chest; if (on(ks[runs[q][0]]) === 'free' || on(ks[runs[q - 1][0]]) === 'free') p = add(p, [fw[0] * arc, fw[1] * arc, fw[2] * arc - arc * 0.3]); const to = on(ks[runs[q][0]]) === 'free' ? 1 : 0; way = Math.max(way + (to - way) * e, 4 * e * (1 - e)); }
    }
    return way > 0 ? lerp3(p, bent(p), Math.min(1, way)) : p;
  };
  // (HIS LEFT PALM SLIDES BACK ALONG THE BARREL where the arm would have to go straight to keep its place on it)
  if (flow && ((a.key.l ?? 'under') === 'over' || (z.key.l ?? 'under') === 'over')) for (let u = n.ou; u > 13; u -= 0.5) { const o = overAt(gun, n.oa), q = overR(u), h = add(gunAt(gun, u), [o[0] * q, o[1] * q, o[2] * q]), d = sub(h, s0.shoulderL); n.ou = u; if (Math.hypot(d[0], d[1], d[2]) < 35.4) break; }
  const by = (p: V3, i: number): V3 => (eased ? add(p, [eased[i], eased[i + 1], eased[i + 2]]) : p), L = by(flow ? passes(true) : hold(true), 3), R = by(flow ? passes(false) : hold(false), 6), hands = { lhx: L[0], lhy: L[1], lhz: L[2], rhx: R[0], rhy: R[1], rhz: R[2] };
  // (EACH ELBOW KEEPS CLEAR OF THE GUN: of the ways it can hang between shoulder and hand, the clear ones weigh most, those near its own place more)
  // (`from`: looked for from there, and no farther than 48 degrees from it)
  const swung = (from?: readonly [number, number]): [number, number] => {
    const SW = from ? [-48, -36, -24, -12, 0, 12, 24, 36, 48] : [-70, -56, -42, -28, -14, 0, 14, 28, 42, 56, 70], sum = [[0, 0], [0, 0]], wide = from ? 42 : 60;
    for (const w of SW) {
      const t = solve(B, bonesOf({ ...n, ...hands, le: n.le + (from?.[0] ?? 0) + w, re: n.re + (from?.[1] ?? 0) + w }));
      [[t.shoulderL, t.elbowL, t.handL], [t.shoulderR, t.elbowR, t.handR]].forEach(([a0, e0, h0], i) => {
        let into = 0;
        for (const [p, r] of [[lerp3(a0, e0, 0.6), 4.2], [e0, 4.2], [lerp3(e0, h0, 0.35), 4.6], [lerp3(e0, h0, 0.7), 3.6]] as [V3, number][]) into += Math.max(0, gunR(gun, p) + r + 0.4);
        into += armIn(t, i === 0, a0, e0, h0, gun) * 0.6;
        const k = Math.exp(-(into * into * 0.5 + (w / wide) ** 2 * 1.4));
        sum[i][0] += k * w; sum[i][1] += k;
      });
    }
    return [(from?.[0] ?? 0) + sum[0][0] / sum[0][1], (from?.[1] ?? 0) + sum[1][0] / sum[1][1]];
  };
  const posedAt = (l: number, r: number): Skeleton => solve(B, bonesOf({ ...n, ...hands, le: n.le + l, re: n.re + r }));
  if (probe) { const w = swung(), t = posedAt(w[0], w[1]); return { way: [outward(t, true), outward(t, false)], line: [along3(t, true), along3(t, false)] } as unknown as CfPosed; }
  // (FLOWING, an elbow that finds itself another way round goes there in its own time)
  // (and what of it is still in him there is moved out by as little as does it)
  // (and a blow's elbows are found beforehand for all its pictures together)
  const found = CF_ELBOWS[m.name]?.[0].length === m.n + 1, [wl, wr] = found ? [0, 0] : flow ? swung(elbowsOf(m, rest, f, posedAt)) : swung();
  const q = bonesOf({ ...n, ...hands, le: n.le + wl, re: n.re + wr }), s1 = found ? elbowed(m, f, solve(B, q)) : solve(B, q), s = blown ? feetOf(m, rest, f, s1) : s1;
  const grip = (left: boolean): Grip => {
    const on = (left ? a.key.l : a.key.r) ?? 'gun', oz = (left ? z.key.l : z.key.r) ?? 'gun', palm = left ? a.key.lp : a.key.rp, pz = left ? z.key.lp : z.key.rp;
    const half = f > (xs[i] + xs[Math.min(xs.length - 1, i + 1)]) / 2;
    // (a hand bent round a barrel it is not on yet, or no longer, is a claw: on its way there it is a fist)
    const onIt = (): boolean => { const o = overAt(gun, n.oa), h = left ? s.handL : s.handR, d = sub(h, gun.p), x = dot3(d, gun.u), w = gunAt(gun, x), q = overR(x); return Math.hypot(h[0] - w[0] - o[0] * q, h[1] - w[1] - o[1] * q, h[2] - w[2] - o[2] * q) < 4.5; };
    if (((on === 'over' && (oz === 'over' || !half)) || (oz === 'over' && half)) && onIt()) return { over: overAt(gun, n.oa), u: gun.u, r: overR(n.ou) };
    if (on === 'gun' || (oz === 'gun' && f > (xs[i] + xs[Math.min(xs.length - 1, i + 1)]) / 2)) return left ? cross(gun.up, gun.u) : gun.u;
    if (on === 'under' || oz === 'under') return { palm: [0, 0, 1] };
    if (on === 'cask' && (oz === 'cask' || f < (xs[i] + xs[Math.min(xs.length - 1, i + 1)]) / 2)) { const o = caskAt(keg, left, n, 0), z = left ? n.cz : n.crz, mid = add(keg.p, [keg.u[0] * z, keg.u[1] * z, keg.u[2] * z]); return { palm: norm(sub(mid, o)) }; }
    if (on === 'keg') return { palm: [-keg.u[0], -keg.u[1], -keg.u[2]] };
    if (on === 'rod') return gun.u;
    if (palm) return { palm: pz ? lerp3(palm, pz, 0.5) : palm };
    const fd = norm(sub(left ? s.handL : s.handR, left ? s.elbowL : s.elbowR));
    return norm(cross(fd, s.chest[1]), s.chest[0]);
  };
  let lag: V3 = [0, 0, 0];
  if (blown && (loop || f > 0)) { const was = poseCf(m, rest, loop ? f - 1.5 : Math.max(0, f - 1.5), false).s.head; const v = sub(was, s.head); lag = v.map((x) => Math.max(-9, Math.min(9, x * 1.3))) as unknown as V3; }
  // (his headband's ends are soft cloth: they stream away from where he goes; that he goes down does not stand them on end)
  if (blown && (loop || f > 2)) { const a1 = poseCf(m, rest, loop ? f - 2 : Math.max(0, f - 2), false).s.head, b1 = poseCf(m, rest, loop ? f - 4.5 : Math.max(0, f - 4.5), false).s.head; lag = [lag[0] * 0.5 + (b1[0] - a1[0]) * 0.5, lag[1] * 0.5 + (b1[1] - a1[1]) * 0.5, lag[2]]; }
  lag = [lag[0] - n.vx * 1.9, lag[1], Math.max(-3, Math.min(1.2, lag[2] * 0.3))];
  // (blown straight back it would stand up off his head for an eye he comes toward: it goes over his left shoulder, and hangs)
  { const b = Math.hypot(lag[0], lag[1]); lag = [lag[0] * 0.86, lag[1] + b * 0.62, lag[2] - b * 0.34]; }
  let swing: V3 | undefined;
  if (blown && m.swings) { const c1 = chestC(poseCf(m, rest, loop ? f - 2.5 : Math.max(0, f - 2.5), false).s), c0 = chestC(s); swing = [0, 1, 2].map((i) => Math.max(-1.3, Math.min(1.3, (c1[i] - c0[i]) * 0.45))) as unknown as V3; }
  if (n.sx || n.sy || n.sz) swing = [0, 1, 2].map((i) => Math.max(-5, Math.min(5, (swing?.[i] ?? 0) + [n.sx, n.sy, n.sz][i]))) as unknown as V3;
  const off = (p: V3, h: V3): number => Math.hypot(p[0] - h[0], p[1] - h[1], p[2] - h[2]);
  const out: CfPosed = { s, q, gun, gripL: grip(true), gripR: grip(false), keg: a.key.k ? keg : null, rod: a.key.d ? rod : null, ball: a.key.b ? gunAt(gun, CF_GUN.mouth + 3.4 - n.bd) : null, ember: n.em, wave: n.wv, roar: n.roar, hot: n.hot, shut: !!a.key.shut, foot: !!a.key.gs && gunAt(gun, -6)[2] < 0.95 && gun.u[2] > 0.7, lag, ...(swing ? { swing } : {}), less: a.key.less ?? 0, miss: Math.max(off(L, s.handL), off(R, s.handR)) };
  if (!m.ground || !blown) return out;
  const low = lowOf(out);
  if (m.ground === 'up' ? low >= 0 : Math.abs(low) < 0.05) return out;
  const up: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(s)) up[k] = Array.isArray(v) && typeof v[0] === 'number' && !['point', 'across', 'poleL', 'poleR'].includes(k) ? lifted(v as unknown as V3, -low) : v;
  return { ...out, s: up as unknown as Skeleton, gun: { ...gun, p: lifted(gun.p, -low) }, keg: out.keg ? { ...out.keg, p: lifted(out.keg.p, -low) } : null };
}
/** How high the lowest of him lies (his bones as thick as he is, his gun). */
export function lowOf(o: CfPosed): number {
  const { s, gun } = o, [ta, tb, tc] = trunkOf(B, s), [aS, aE, aW] = B.armR, [lH, lK, lA] = B.legR;
  let low = Math.min(s.heelL[2], s.heelR[2], s.toeL[2], s.toeR[2], s.head[2] - B.headR[0], s.shoulderL[2] - aS, s.shoulderR[2] - aS, s.elbowL[2] - aE, s.elbowR[2] - aE, s.handL[2] - aW, s.handR[2] - aW, s.hipL[2] - lH, s.hipR[2] - lH, s.kneeL[2] - lK, s.kneeR[2] - lK, s.ankleL[2] - lA, s.ankleR[2] - lA);
  for (const t of [ta, tb, tc]) low = Math.min(low, t.c[2] - Math.hypot(t.r[0][2] * t.h[0], t.r[1][2] * t.h[1], t.r[2][2] * t.h[2]));
  for (const x of [CF_GUN.butt, CF_GUN.ring1, CF_GUN.mouth]) low = Math.min(low, gunAt(gun, x)[2] - cfIron(x) * Math.hypot(gun.u[0], gun.u[1]));
  return low;
}
/** THE SAME POSE TOLD ANOTHER WAY: the gun from the middle of his chest, and both hands by the gun's own measure, whatever it was told by (so that any pose can go over into any other
 * with neither hand off the iron). */
export function toldByGun(p: Pose, rest: Pose): Pose {
  const m: CfMove = { name: '', n: 0, keys: [{ f: 0, p }] }, a = poseCf(m, rest, 0, false), c = chestC(a.s), g = a.gun, l = cross(g.up, g.u), d3 = (x: V3, y: V3): number => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
  const on = (h: V3): V3 => { const d = sub(h, g.p); return [d3(d, g.u), d3(d, l), d3(d, g.up)]; }, L = on(a.s.handL), R = on(a.s.handR), r = sub(g.p, c);
  return { ...rest, ...p, gf: 0, gl: 0, gs: 0, gx: r[0], gy: r[1], gz: r[2], l: 'gun', lu: L[0], lv: L[1], lw: L[2], r: 'gun', ru: R[0], rv: R[1], rw: R[2], lp: null, rp: null };
}
/** On his toes: the heel up by so many degrees, the ball still on the floor. */
export const toes = (deg: number): number => { const a = (deg * Math.PI) / 180; return B.ball * Math.sin(a) + B.ankle * Math.cos(a) - B.ankle; };
