// HOW THE CANNONEER IS POSED: his bones as every hero's (art/skeleton.ts), and THE GUN ON NUMBERS OF ITS OWN: where its tiller is, which way it points, how
// it is rolled. His hands are then put on it, picture by picture, so that they never slide on it. Between two keys everything goes by a smooth curve that
// never passes a key (so nothing overshoots into his body).
import { heading, about, add, cross, lerp3, norm, solve, standing, sub, trunkOf } from '../skeleton';
import type { Bones, Posed, Skeleton, V3 } from '../skeleton';
import { CN_BUILD, GUN, ROD, barrelR, buildCannoneer, gunAt } from './cannoneer';
import type { CnState, Gun, Keg } from './cannoneer';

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
}
export interface K { f: number; p: Pose }
export interface CnMove {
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
}
const LEN_ROD = ROD;

const NUM = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'hunch', 'shrug', 'faceTurn', 'faceUp', 'faceTilt', 'le', 're', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp',
  'gaz', 'gel', 'grl', 'lu', 'lv', 'lw', 'ru', 'rv', 'rw', 'kaz', 'kel', 'kl', 'dd', 'bd', 'em', 'rh', 'cl', 'cr', 'cz', 'crz', 'ou', 'oa'] as const;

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
const UNDER = 21;
/** From the barrel's middle line out to a hand laid over it: from its top (whichever way it is rolled) so far round to his left. */
const overAt = (g: Gun, deg: number): V3 => { const l = norm(cross([0, 0, 1], g.u), [0, 1, 0]), up = cross(g.u, l), a = (deg * Math.PI) / 180; return [0, 1, 2].map((i) => up[i] * Math.cos(a) + l[i] * Math.sin(a)) as unknown as V3; };
/** ... and how far: the iron there and a little of his palm. */
const overR = (u: number): number => 6.1 - 0.066 * Math.max(0, u - 17) + 1.2;
const B = CN_BUILD, BASE = standing(B);
const chestC = (s: Skeleton): V3 => trunkOf(B, s)[0].c;
const bonesOf = (n: Record<string, number>): Posed => ({ ...BASE, ...n, lhIn: 2, rhIn: 2 } as unknown as Posed);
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
const CACHE = new WeakMap<CnMove, Known[]>();

/** A place on the barrel's side: round from where he is, `out` dots off its staves. */
function caskAt(k: Keg, left: boolean, n: Record<string, number>, out: number): V3 {
  const a = ((left ? n.cl : -n.cr) * Math.PI) / 180, h = norm([-(k.f ?? [1, 0, 0])[0], -(k.f ?? [1, 0, 0])[1], 0], [-1, 0, 0]), l: V3 = [h[1], -h[0], 0], z = left ? n.cz : n.crz, r = barrelR(z) + out;
  const o: V3 = [h[0] * Math.cos(a) + l[0] * Math.sin(a), h[1] * Math.cos(a) + l[1] * Math.sin(a), 0], up = k.u, w = norm(sub(o, [0, 1, 2].map((i) => up[i] * (o[0] * up[0] + o[1] * up[1] + o[2] * up[2])) as unknown as V3));
  return add(k.p, [up[0] * z + w[0] * r, up[1] * z + w[1] * r, up[2] * z + w[2] * r]);
}
function holdOf(on: On, left: boolean, n: Record<string, number>, g: Gun, keg: Keg | null, rod: { a: V3; b: V3 } | null): V3 | null {
  if (on === 'gun') return left ? gunAt(g, n.lu, n.lv, n.lw) : gunAt(g, n.ru, n.rv, n.rw);
  if (on === 'over') { const o = overAt(g, n.oa), r = overR(n.ou); return add(gunAt(g, n.ou), [o[0] * r, o[1] * r, o[2] * r]); }
  if (on === 'under') { const c = gunAt(g, UNDER), h = norm([g.u[1], -g.u[0], 0], [0, -1, 0]), s = h[0] > 0 ? 1 : -1; return add(c, [h[0] * -3 * s, h[1] * -3 * s, -6.8]); }
  if (on === 'cask' && keg) return caskAt(keg, left, n, 1.6);
  if (on === 'keg' && keg) return add(keg.p, [keg.u[0] * 6.2, keg.u[1] * 6.2, keg.u[2] * 6.2]);
  if (on === 'rod' && rod) { const u = norm(sub(rod.b, rod.a)), k = left ? n.rh - 5.6 : n.rh; return add(rod.a, [u[0] * k, u[1] * k, u[2] * k]); }
  return null;
}
const rodOf = (g: Gun, deep: number): { a: V3; b: V3 } => { const a = gunAt(g, GUN.mouth - deep); return { a, b: add(a, [g.u[0] * LEN_ROD, g.u[1] * LEN_ROD, g.u[2] * LEN_ROD]) }; };

function knownOf(m: CnMove, rest: Pose): Known[] {
  let out = CACHE.get(m);
  if (out) return out;
  out = m.keys.map(({ p }) => {
    const key: Pose = { ...rest, ...p }, n: Record<string, number> = {};
    for (const f of NUM) n[f] = (key as Record<string, number | undefined>)[f] ?? (BASE as unknown as Record<string, number>)[f] ?? (f === 'lu' ? GUN.trunnion : f === 'lv' ? GUN.pin : f === 'em' ? 0.35 : f === 'ru' ? -1.8 : f === 'rh' ? 28 : 0);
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
  // (round by the short way from key to key)
  for (let i = 1; i < out.length; i++) for (const j of [3, 5]) { const was = out[i - 1].loc[j]; while (out[i].loc[j] - was > 180) out[i].loc[j] -= 360; while (out[i].loc[j] - was < -180) out[i].loc[j] += 360; }
  CACHE.set(m, out);
  return out;
}

/** How deep a point is in the gun's skin (less than nothing: outside it). */
function gunR(g: Gun, p: V3): number {
  const d = sub(p, g.p), u = d[0] * g.u[0] + d[1] * g.u[1] + d[2] * g.u[2], c = Math.max(3.6, Math.min(GUN.mouth, u)), a = gunAt(g, c), r = c < 5 ? 3.2 : c < 7 ? 5 : c < 11 ? 6.6 : c < 29 ? 5.4 : 7;
  return r - Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]);
}
export { gunR };
const lifted = (p: V3, z: number): V3 => [p[0], p[1], p[2] + z];
export interface CnPosed extends Omit<CnState, 'worn'> { less: 0 | 1; q: Posed; miss: number }
/** HIM at picture `f` of a move (a fraction will do). `past`: at what picture his neckcloth was (for the way it is blown). */
export function poseCannoneer(m: CnMove, rest: Pose, f: number, blown = true): CnPosed {
  const ks = knownOf(m, rest), xs = m.keys.map((k) => k.f), loop = !!m.loop, end = xs[xs.length - 1];
  if (loop) f = ((f % end) + end) % end;
  let i = 0;
  while (i < ks.length - 1 && f >= xs[i + 1] - 1e-6) i++;
  const a = ks[i], z = ks[Math.min(ks.length - 1, i + 1)], at = (g: (k: Known) => number): number => curve(xs, ks.map(g), f, loop);
  const v3 = (g: (k: Known) => V3): V3 => [at((k) => g(k)[0]), at((k) => g(k)[1]), at((k) => g(k)[2])];
  const n: Record<string, number> = {};
  for (const c of NUM) n[c] = at((k) => k.n[c]);
  const s0 = solve(B, bonesOf({ ...n, lhx: 20, lhy: 9, lhz: 40, rhx: 20, rhy: -9, rhz: 40 })), c = chestC(s0);
  const gunP = a.key.gf && z.key.gf ? v3((k) => k.gunAbs) : add(c, v3((k) => k.gunRel));
  let gun = gunOf(gunP, n.gaz, n.gel, n.grl);
  if (m.local && !(a.key.gf && z.key.gf)) {
    const o = [0, 1, 2, 3, 4, 5].map((j) => at((k) => k.loc[j])), g = gunOf([0, 0, 0], o[3], o[4], o[5]);
    gun = { p: add(c, outOf(s0.chest, [o[0], o[1], o[2]])), u: outOf(s0.chest, g.u), up: outOf(s0.chest, g.up) };
  }
  const kegP = a.key.kf && z.key.kf ? v3((k) => k.kegAbs) : add(c, v3((k) => k.kegRel)), keg: Keg = { p: kegP, u: heading(n.kaz, n.kel), f: facing(kegP, n), lit: n.kl > 0 ? n.kl : undefined };
  const rod = rodOf(gun, n.dd), hold = (left: boolean): V3 => {
    const oa = (left ? a.key.l : a.key.r) ?? 'gun', oz = (left ? z.key.l : z.key.r) ?? 'gun';
    if (oa === oz && oa !== 'free' && oa !== 'floor') return holdOf(oa, left, n, gun, keg, rod) as V3;
    if (oa === oz && oa === 'floor') return v3((k) => (left ? k.lAbs : k.rAbs));
    return add(c, v3((k) => (left ? k.l : k.r)));
  };
  const L = hold(true), R = hold(false), hands = { lhx: L[0], lhy: L[1], lhz: L[2], rhx: R[0], rhy: R[1], rhz: R[2] };
  // (EACH ELBOW KEEPS CLEAR OF THE GUN: of the ways it can hang between shoulder and hand, the clear ones weigh most, those near its own place more)
  const SW = [-70, -56, -42, -28, -14, 0, 14, 28, 42, 56, 70], sum = [[0, 0], [0, 0]];
  for (const w of SW) {
    const t = solve(B, bonesOf({ ...n, ...hands, le: n.le + w, re: n.re + w }));
    [[t.shoulderL, t.elbowL, t.handL], [t.shoulderR, t.elbowR, t.handR]].forEach(([a0, e0, h0], i) => {
      let into = 0;
      for (const [p, r] of [[lerp3(a0, e0, 0.6), 4.2], [e0, 4.2], [lerp3(e0, h0, 0.35), 4.6], [lerp3(e0, h0, 0.7), 3.6]] as [V3, number][]) into += Math.max(0, gunR(gun, p) + r + 0.4);
      const k = Math.exp(-(into * into * 0.5 + (w / 60) ** 2 * 1.4));
      sum[i][0] += k * w; sum[i][1] += k;
    });
  }
  const q = bonesOf({ ...n, ...hands, le: n.le + sum[0][0] / sum[0][1], re: n.re + sum[1][0] / sum[1][1] }), s = solve(B, q);
  const grip = (left: boolean): CnState['gripL'] => {
    const on = (left ? a.key.l : a.key.r) ?? 'gun', oz = (left ? z.key.l : z.key.r) ?? 'gun', palm = left ? a.key.lp : a.key.rp, pz = left ? z.key.lp : z.key.rp;
    const half = f > (xs[i] + xs[Math.min(xs.length - 1, i + 1)]) / 2;
    if ((on === 'over' && (oz === 'over' || !half)) || (oz === 'over' && half)) return { over: overAt(gun, n.oa), u: gun.u, r: overR(n.ou) };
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
  if (blown && (loop || f > 0)) { const was = poseCannoneer(m, rest, loop ? f - 1.5 : Math.max(0, f - 1.5), false).s.head; const v = sub(was, s.head); lag = v.map((x) => Math.max(-9, Math.min(9, x * 1.3))) as unknown as V3; }
  let swing: V3 | undefined;
  if (blown && m.swings) { const c1 = chestC(poseCannoneer(m, rest, loop ? f - 2.5 : Math.max(0, f - 2.5), false).s), c0 = chestC(s); swing = [0, 1, 2].map((i) => Math.max(-1.3, Math.min(1.3, (c1[i] - c0[i]) * 0.45))) as unknown as V3; }
  const off = (p: V3, h: V3): number => Math.hypot(p[0] - h[0], p[1] - h[1], p[2] - h[2]);
  const out: CnPosed = { s, q, gun, gripL: grip(true), gripR: grip(false), keg: a.key.k ? keg : null, rod: a.key.d ? rod : null, ball: a.key.b ? gunAt(gun, GUN.mouth + 3.4 - n.bd) : null, ember: n.em, shut: !!a.key.shut, foot: !!a.key.gs && gunAt(gun, -6)[2] < 0.95 && gun.u[2] > 0.7, lag, ...(swing ? { swing } : {}), less: a.key.less ?? 0, miss: Math.max(off(L, s.handL), off(R, s.handR)) };
  if (!m.ground || !blown) return out;
  let low = 1e9;
  for (const t of buildCannoneer({ ...out, worn: 3 }).tris) for (const p of t.p) low = Math.min(low, p[2]);
  if (m.ground === 'up' ? low >= 0 : Math.abs(low) < 0.05) return out;
  const up: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(s)) up[k] = Array.isArray(v) && typeof v[0] === 'number' && !['point', 'across', 'poleL', 'poleR'].includes(k) ? lifted(v as unknown as V3, -low) : v;
  return { ...out, s: up as unknown as Skeleton, gun: { ...gun, p: lifted(gun.p, -low) }, keg: out.keg ? { ...out.keg, p: lifted(out.keg.p, -low) } : null };
}
/** THE SAME POSE TOLD ANOTHER WAY: the gun from the middle of his chest, and both hands by the gun's own measure, whatever it was told by (so that any pose can go over into any other
 * with neither hand off the iron). */
export function toldByGun(p: Pose, rest: Pose): Pose {
  const m: CnMove = { name: '', n: 0, keys: [{ f: 0, p }] }, a = poseCannoneer(m, rest, 0, false), c = chestC(a.s), g = a.gun, l = cross(g.up, g.u), d3 = (x: V3, y: V3): number => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
  const on = (h: V3): V3 => { const d = sub(h, g.p); return [d3(d, g.u), d3(d, l), d3(d, g.up)]; }, L = on(a.s.handL), R = on(a.s.handR), r = sub(g.p, c);
  return { ...rest, ...p, gf: 0, gl: 0, gs: 0, gx: r[0], gy: r[1], gz: r[2], l: 'gun', lu: L[0], lv: L[1], lw: L[2], r: 'gun', ru: R[0], rv: R[1], rw: R[2], lp: null, rp: null };
}
/** On his toes: the heel up by so many degrees, the ball still on the floor. */
export const toes = (deg: number): number => { const a = (deg * Math.PI) / 180; return B.ball * Math.sin(a) + B.ankle * Math.cos(a) - B.ankle; };
