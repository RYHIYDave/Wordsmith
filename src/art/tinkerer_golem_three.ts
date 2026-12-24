// THREE NEW GOLEMS FOR THE TINKERER, DRAWN ONLY (nothing of the game reads this), so that the owner can point at one: THE IRON BULL, THE GREAT APE, THE BOILER.
// Each is one dark mass of riveted iron with few bright edges and a fire of cyan in it, as her turrets are built. x is the way he faces, y to his left, z up.
import { FRIEND_RIM } from './hero3_knight';
import { Solid7, paint7, ramp7, ring } from './anew_solid';
import type { Drawn7 } from './anew_solid';
import { Sheet, stage } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, reach, sub } from './skeleton';
import type { V3 } from './skeleton';
import { turnedStage } from './warrior_up';

const D = Math.PI / 180;
const at3 = (c: V3, x: V3, a: number, y: V3 = [0, 0, 0], b = 0, z: V3 = [0, 0, 0], e = 0): V3 => add(c, add(mul(x, a), add(mul(y, b), mul(z, e))));
const IRON = ramp7('#08070f', '#100f1b', '#191826', '#252434', '#353343', '#565361', '#9a9393');
const DARK = ramp7('#06050c', '#0b0a14', '#11101c', '#191828', '#242234', '#3a3748', '#625d68');
const WORN = ramp7('#0f0d1e', '#1c1a2e', '#2f2d42', '#4a4758', '#736d78', '#a59d9c', '#ded5c8');
const BRASS = ramp7('#170b1c', '#2c1826', '#472c24', '#694628', '#8c6430', '#b48b48', '#e2c484');
const BELL = ramp7('#0a0812', '#14111b', '#1f1a24', '#2f282d', '#443b3a', '#665a50', '#a89880');
const FIRE = ramp7('#0a2c48', '#0d5674', '#128aa6', '#28c0d2', '#70ecee', '#c8fff8', '#ffffff');
const BLACK = ramp7('#04030a', '#05040c', '#07060f', '#090813', '#0c0a18', '#100e1f', '#141226');

interface Kit { b: Solid7; iron: number; dark: number; worn: number; brass: number; bell: number; black: number; hot: (t: number) => number; scar: number }
function kit(): Kit {
  const b = new Solid7(); b.sun = 0.58; b.dotsOwn = true;
  const hots = new Map<number, number>();
  return {
    b,
    iron: b.stuff({ ramp: IRON, gain: 1.6, lift: -0.1, steps: [1, 1, 2, 3, 4, 4, 5], seam: 0.5, whole: 6, edge: true, takes: 0.9 }),
    dark: b.stuff({ ramp: DARK, gain: 1.45, lift: -0.04, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.5, whole: 6, takes: 0.9 }),
    worn: b.stuff({ ramp: WORN, gain: 1.5, lift: -0.08, steps: [1, 1, 2, 3, 4, 5, 6], seam: 0.45, whole: 4, edge: true, gloss: 0.92, shine: 1, takes: 0.6 }),
    brass: b.stuff({ ramp: BRASS, gain: 1.4, lift: -0.1, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.45, whole: 3, takes: 0.4 }),
    bell: b.stuff({ ramp: BELL, gain: 1.6, lift: -0.14, steps: [1, 1, 2, 3, 3, 4, 4], seam: 0.5, whole: 7, takes: 0.8 }),
    black: b.stuff({ ramp: BLACK, takes: 0.25 }),
    scar: b.stuff({ ramp: WORN, takes: 0 }),
    hot: (t) => { const k = Math.max(0, Math.min(6, Math.round(t))); let m = hots.get(k); if (m === undefined) hots.set(k, (m = b.stuff({ ramp: FIRE, takes: 0, glows: true, paint: (_u, _v, n) => k - n }))); return m; },
  };
}
/** A frame: a place, its forward, left and up. */
interface F3 { c: V3; f: V3; l: V3; u: V3 }
const P = (F: F3, x: number, y: number, z: number): V3 => at3(F.c, F.f, x, F.l, y, F.u, z);
const turned = (yaw: number, pitch: number, roll = 0, c: V3 = [0, 0, 0]): F3 => {
  // (`pitch`: nose up)
  const cy = Math.cos(yaw * D), sy = Math.sin(yaw * D), cp = Math.cos(pitch * D), sp = Math.sin(pitch * D), f: V3 = [cy * cp, sy * cp, sp], l0: V3 = [-sy, cy, 0], u0 = cross(f, l0), cr = Math.cos(roll * D), sr = Math.sin(roll * D);
  return { c, f, l: add(mul(l0, cr), mul(u0, sr)), u: add(mul(u0, cr), mul(l0, -sr)) };
};
/** An oblong ring with flats: `sq` how square (1 round, 0 a box with its corners cut). */
const slabRing = (F: F3, x: number, w: number, h: number, up = 0, n = 10, flat = 0.82): V3[] => Array.from({ length: n }, (_, j) => { const a = ((j + 0.5) / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = (v: number): number => Math.sign(v) * Math.abs(v) ** flat; return P(F, x, q(c) * w, up + q(s) * h); });
/** A thick pipe between two points, its ends closed; `n` sides. */
function pipe(k: Kit, name: string, m: number, a: V3, z: V3, ra: number, rz: number, n = 8, ref: V3 = [0, 0, 1], flat = 1): void {
  const w = norm(sub(z, a)), X = norm(sub(ref, mul(w, dot(ref, w))), norm(cross(w, [0.3, 0.9, 0.2]))), Y = cross(w, X);
  k.b.loft(name, m, [ring(a, mul(X, ra), mul(Y, ra * flat), n, undefined, 180 / n), ring(z, mul(X, rz), mul(Y, rz * flat), n, undefined, 180 / n)], { cap: [true, true] });
}
/** Rivets: single lit dots on a plate. */
function rivets(k: Kit, on: string, ps: readonly V3[], tone = 4): void { for (const p of ps) k.b.dot(p, k.scar, tone, on, 0, 0, 2.2); }
/** A block with its edges cut: half-lengths along the frame. */
function block(k: Kit, name: string, m: number, F: F3, x: number, y: number, z: number, hx: number, hy: number, hz: number, cut = 0.25, dk = 0): void {
  const q = (s: number, g: number): V3[] => [[1, 1 - cut], [1 - cut, 1], [-1 + cut, 1], [-1, 1 - cut], [-1, -1 + cut], [-1 + cut, -1], [1 - cut, -1], [1, -1 + cut]].map(([a, b]) => P(F, x + s, y + a * hy * g, z + b * hz * g));
  const c = Math.min(hx, hy, hz) * cut; k.b.loft(name, m, [q(-hx, 1 - c / Math.min(hy, hz)), q(-hx + c, 1), q(hx - c, 1), q(hx, 1 - c / Math.min(hy, hz))], { cap: [true, true], dk: () => dk });
}
/** A chain from `a` to `z`: iron links by turns broadside and on edge, hanging `sag` deep. */
export function chain(k: Kit, a: V3, z: V3, size = 3.4, sag = 0): void {
  const n = Math.max(2, Math.round(len(sub(z, a)) / (size * 1.55))), at = (t: number): V3 => add(lerp3(a, z, t), [0, 0, -sag * 4 * t * (1 - t)]);
  for (let i = 0; i < n; i++) {
    const p = at(i / n), q = at((i + 1) / n), w = norm(sub(q, p)), s0 = norm(cross(w, [0, 0, 1]), [0, 1, 0]), u0 = cross(s0, w), s = i % 2 ? u0 : s0, o = i % 2 ? s0 : u0, c = lerp3(p, q, 0.5), L = len(sub(q, p)) * 0.86;
    for (const e of [1, -1]) k.b.block(`ln${i}s${e}`, k.dark, at3(c, s, e * size * 0.55), mul(w, L * 0.72), mul(s, size * 0.25), mul(o, size * 0.32), 0.3);
    for (const e of [1, -1]) k.b.block(`ln${i}e${e}`, k.dark, at3(c, w, e * L * 0.62), mul(w, size * 0.27), mul(s, size * 0.64), mul(o, size * 0.32), 0.3);
  }
}

// =================================================================================================================================
// A. THE IRON BULL
export interface BullPose {
  /** His hips; the way his back runs there (round, nose up), and how much more it turns by the shoulders (round, up). */
  hip: V3; yaw: number; pitch: number; bendY: number; bendP: number;
  /** His head against his shoulders: round, up, and over. */
  hy: number; hp: number; hr: number;
  fl: V3; fr: V3; bl: V3; br: V3;
  anger: number;
  /** His build: shoulders, haunches, length, horns (how far out, forward, up, how broad), head. */
  sh?: number; ha?: number; lo?: number; horn?: readonly [number, number, number, number]; hd?: number; low?: number;
}
export function bull(q: BullPose): Kit {
  const k = kit(), { b } = k, sh = q.sh ?? 1.16, ha = q.ha ?? 0.87, lo = q.lo ?? 0.96, hd = q.hd ?? 1.12, low = q.low ?? 0;
  // (his back: stations from his rump to his neck: along, half across, half up, how far under the line of the back its middle lies)
  const ST: readonly (readonly [number, number, number, number])[] = [[-13, 8 * ha, 9 * ha, -2], [-6, 14 * ha, 15 * ha, -1], [8, 15 * ha, 15.5 * ha, 0], [24, 13, 13, 3], [39, 18 * sh, 17.5 * sh, 6], [54, 23 * sh, 23.5 * sh, 8.5], [66, 21.5 * sh, 21.5 * sh, 6], [75, 16.5 * sh, 16.5 * sh, -1 - low]];
  const N = ST.length, Fs: F3[] = []; let c: V3 = q.hip, was = 0;
  for (const [x0] of ST) { const x = x0 * lo, t = Math.max(0, Math.min(1, x / (66 * lo))), F = turned(q.yaw + q.bendY * t, q.pitch + q.bendP * t); c = add(c, mul(F.f, x - was)); was = x; Fs.push({ ...F, c }); }
  const R = (i: number, g = 1, dx = 0): V3[] => slabRing({ ...Fs[i], c: at3(Fs[i].c, Fs[i].f, dx) }, 0, ST[i][1] * g, ST[i][2] * g, ST[i][3], 12, 0.86);
  // (lapped plates, each its own; the ones toward his head lie over the ones behind)
  for (let i = 0; i < N - 1; i++) for (const [n, a, z] of [['t', 1, 5], ['l', 5, 8], ['u', 7, 11], ['r', 10, 13]] as const) {
    const ra = R(i, i > 2 ? 1.0 : 0.985, i ? -1.5 : 0), rb = R(i + 1, 1.0), pick = (r: V3[]): V3[] => Array.from({ length: z - a + 1 }, (_, j) => r[(a + j) % 12]);
    b.loft(`bk${i}${n}`, n === 'u' ? k.dark : i === 3 ? k.dark : k.iron, [pick(ra), pick(rb)], { open: true });
  }
  b.loft('rump', k.dark, [R(0), slabRing(Fs[0], -4, ST[0][1] * 0.5, ST[0][2] * 0.5, -2, 12, 0.86)], { cap: [false, true] });
  // (two straps of brass round him, before and behind the barrel)
  for (const i of [2, 4]) b.loft('strap' + i, k.brass, [R(i, 1.02, 1), R(i, 1.06, 1.4), R(i, 1.06, 5), R(i, 1.02, 5.4)], {});
  for (const i of [1, 4, 5, 6]) rivets(k, `bk${i}t`, [1, 2, 3, 4].map((j) => lerp3(R(i, 1.0)[j], R(i + 1, 1.0)[j], 0.18)), 4);
  // THE NECK: two collars of plate lapped toward the head, and between them his fire when he is angry
  const last = Fs[N - 1], base = P(last, 6, 0, -5 - low), Hd = turned(q.yaw + q.bendY + q.hy, q.pitch + q.bendP + q.hp, q.hr), H: F3 = { ...Hd, c: at3(base, last.f, 9, Hd.f, 13 * hd) };
  const neck = (t: number, g: number): V3[] => { const a = R(N - 1), z = slabRing(H, -12 * hd, 11.5 * hd, 12.5 * hd, 2, 12, 0.86), m = add(lerp3(last.c, H.c, t), [0, 0, 0]); return a.map((p, j) => { const w = lerp3(p, z[j], t); return add(m, mul(sub(w, m), g)); }); };
  b.loft('throat', q.anger > 0.3 ? k.hot(1 + 3 * q.anger) : k.black, [neck(0, 0.97), neck(1, 0.95)], {});
  b.loft('col1', k.iron, [neck(0.02, 1.06), neck(0.39 - 0.1 * q.anger ** 3, 1.05)], { cap: [false, false] }); b.loft('col2', k.dark, [neck(0.44, 1.07), neck(0.77 - 0.12 * q.anger ** 3, 1.05)], {}); b.loft('col3', k.iron, [neck(0.81, 1.08), neck(1, 1.02)], {});
  if (q.anger > 0.3) b.glows.push({ a: lerp3(last.c, H.c, 0.35), b: lerp3(last.c, H.c, 0.75), r: 26, k: 0.55 * q.anger });
  // THE HEAD: one casting, a wedge of a ram: broad brow, straight face, a square muzzle with the fire in its nostrils
  const hx = (x: number, w: number, top: number, bot: number, cut = 0.3): V3[] => { const u = (top + bot) / 2, h = (top - bot) / 2; return [[1, 1 - cut * 1.5], [1 - cut, 1], [-1 + cut, 1], [-1, 1 - cut * 1.5], [-1, -1 + cut], [-1 + cut, -1], [1 - cut, -1], [1, -1 + cut]].map(([y, z]) => P(H, x * hd, y * w * hd, (u + z * h) * hd)); };
  b.loft('skull', k.iron, [hx(-13, 11.5, 12, -11), hx(-4, 14.5, 14.6, -12), hx(3, 14.2, 12.6, -12)], { cap: [true, false] });
  b.loft('face', k.iron, [hx(3, 13.2, 12, -11.6), hx(9, 10.2, 8, -11.4), hx(13, 9, 5, -11.4)], {}); b.loft('muzzle', k.dark, [hx(11.6, 10.2, 5, -12.4), hx(17.4, 10.4, 3.4, -12.4), hx(19.6, 8.6, 1.4, -10.4)], { cap: [true, true] });
  b.loft('brow', k.worn, [hx(-2, 15.4, 16.4, 8.6), hx(4.4, 15, 14.8, 7.4), hx(8, 12.6, 12, 6.4)], { cap: [true, true] });
  for (const e of [1, -1]) {
    b.block('eye' + e, k.hot(3 + 2 * q.anger), P(H, 6.4 * hd, e * 11.4 * hd, 4.6 * hd), mul(norm(at3(H.f, H.l, -e * 0.55)), 2.4 * hd), mul(norm(at3(H.l, H.f, e * 0.55)), 1.5 * hd), mul(H.u, 1.5 * hd));
    b.block('nos' + e, k.hot(3 + 3 * q.anger), P(H, 19.6 * hd, e * 4.8 * hd, -3 * hd), mul(H.f, 0.9 * hd), mul(H.l, 2.1 * hd), mul(H.u, 1.7 * hd));
    b.glows.push({ a: P(H, 22, e * 4.6, -3), b: P(H, 25, e * 4.6, -6), r: 9, k: 0.7 * q.anger });
    // THE HORNS: two ploughshares, out from his temples and swept forward, broad and then a point, their cutting edge bright
    const [ho, hf, hu, hw] = q.horn ?? [1, 1, 1, 1], way: readonly (readonly [number, number, number, number])[] = [[-4, 11, 7, 6.2], [-5 * hf, 22 * ho, 7.4, 7.4], [-6 * hf, 33 * ho, 11 * hu, 8.2], [-7 * hf, 39 * ho, 23 * hu, 7.2], [-3 * hf, 37 * ho, 38 * hu, 4.6], [5 * hf, 30 * ho, 53 * hu, 0.4]];
    const pts = way.map(([x, y, z]) => P(H, x * hd, e * y * hd, z * hd)), sec = pts.map((p, i) => { const t = norm(sub(pts[Math.min(5, i + 1)], pts[Math.max(0, i - 1)])), v = norm(sub(H.f, mul(t, dot(H.f, t)))), o = cross(t, v), w = way[i][3] * hw * hd; return [at3(p, v, w), at3(p, o, w * 0.45), at3(p, v, -w * 0.9), at3(p, o, -w * 0.45)]; });
    b.loft('horn' + e, k.worn, sec, { cap: [true, false], dk: (i) => (i < 2 ? -0.2 : 0) });
    pipe(k, 'hsock' + e, k.dark, P(H, -3.6 * hd, e * 11 * hd, 7 * hd), P(H, -4.4 * hd, e * 18 * hd, 7.4 * hd), 7.2 * hd, 7.4 * hd, 8, H.u);
  }
  // HIS LEGS: thick, short; a plate over each shoulder and haunch; hooves like flat irons
  const leg = (n: string, F: F3, y: number, z: number, hoof: V3, front: boolean, e: number): void => {
    const top = P(F, front ? 2 : -1, y, z), ank: V3 = add(hoof, [-2, 0, 7]), { mid, end } = reach(top, ank, front ? 23 * (sh * 0.5 + 0.5) : 21, front ? 23 : 22, at3([0, 0, 0], F.f, front ? -1 : 1, F.l, e * 0.15)), low2 = front ? lerp3(mid, end, 0.5) : end;
    pipe(k, 'up' + n, k.dark, top, mid, front ? 10 * sh : 9.6 * ha, front ? 7.6 : 6.8, 8, F.f); pipe(k, 'lo' + n, k.iron, mid, low2, front ? 7.6 : 6.6, front ? 6.6 : 5.2, 8, F.f); if (front) pipe(k, 'lo2' + n, k.dark, low2, end, 7.6, 6.6, 8, F.f);
    pipe(k, 'cuff' + n, k.brass, lerp3(mid, end, 0.72), lerp3(mid, end, 0.9), front ? 8.2 : 7.4, front ? 8 : 7.2, 8, F.f);
    const w = norm([F.f[0], F.f[1], 0]), s: V3 = [-w[1], w[0], 0], tip = hoof[2] > 2 ? (front ? -0.7 : -0.9) : 0, hf: V3 = norm([w[0], w[1], tip]), hu = cross(hf, s), row = (zz: number, g: number): V3[] => [[13, 0], [6, 5.4], [-4, 7.4], [-9, 6.6], [-9, -6.6], [-4, -7.4], [6, -5.4]].map(([a, d]) => at3(hoof, hf, a * g, s, d * g, hu, zz));
    b.loft('hoof' + n, k.worn, [row(0, 1), row(2.6, 1)], { cap: [true, true] }); b.loft('hoofb' + n, k.dark, [row(2.6, 0.9), row(8.6, 0.62)], { cap: [false, true] });
  };
  const sho = Fs[5], hau = Fs[1];
  leg('FL', sho, 17 * sh, -8, q.fl, true, 1); leg('FR', sho, -17 * sh, -8, q.fr, true, -1); leg('BL', hau, 10 * ha, -3, q.bl, false, 1); leg('BR', hau, -10 * ha, -3, q.br, false, -1);
  for (const e of [1, -1]) {
    const o: V3 = add(mul(sho.l, e), mul(sho.u, 0.12)), c0 = P(sho, 0, e * 22.4 * sh, 2), pl = (g: number, d: number): V3[] => [[14, 9], [15, -6], [7, -18], [-7, -19], [-15, -6], [-13, 10], [0, 17]].map(([x, z]) => at3(at3(c0, sho.f, x * g * sh, sho.u, z * g * sh), o, d - (Math.abs(z) * 0.16)));
    b.loft('shp' + e, k.iron, [pl(1, -2), pl(1, 1.6), pl(0.72, 4.4)], { cap: [false, true] }); rivets(k, 'shp' + e, pl(0.86, 3), 5);
    const h0 = P(hau, 3, e * 13 * ha, 0), hp = (g: number, d: number): V3[] => [[11, 7], [12, -8], [3, -15], [-9, -11], [-12, 3], [-2, 12]].map(([x, z]) => at3(at3(h0, hau.f, x * g * ha, hau.u, z * g * ha), hau.l, e * (d - Math.abs(z) * 0.14)));
    b.loft('hap' + e, k.iron, [hp(1, -2), hp(1, 1.4), hp(0.7, 3.6)], { cap: [false, true] });
  }
  // (his tail: a length of strap with a wedge at its end)
  const t0 = P(Fs[0], -4, 0, 6), t1 = P(Fs[0], -13, 3, 4), t2 = P(Fs[0], -17, 5, -10); pipe(k, 'tail1', k.dark, t0, t1, 2, 1.7, 6); pipe(k, 'tail2', k.dark, t1, t2, 1.7, 1.5, 6); block(k, 'tail3', k.worn, { ...Fs[0], c: t2 }, 0, 0, -4, 2, 3, 4.5);
  return k;
}
const stood = (o: Partial<BullPose> = {}): BullPose => ({ hip: [-38, 9, 48], yaw: -37, pitch: 4, bendY: 0, bendP: 0, hy: -21, hp: -8, hr: 0, fl: [34, 14, 0], fr: [12, -26, 0], bl: [-42, 22, 0], br: [-42, -4, 0], anger: 0.75, ...o });
export const BULLS: Record<string, BullPose> = {
  stand: stood(),
  paw: stood({ pitch: 0, bendP: -9, hp: -40, hy: 0, fr: [22, -18, 9], anger: 0.8 }),
  toss: stood({ hip: [-32, 0, 37], yaw: -6, pitch: 28, bendP: 12, hy: -34, hp: -20, hr: 6, fl: [36, 14, 34], fr: [26, -20, 26], bl: [-42, 14, 0], br: [-32, -14, 0], anger: 1 }),
};

// =================================================================================================================================
// B. THE GREAT APE
export interface ApePose {
  hip: V3; yaw: number; pitch: number; roll: number; hy: number; hp: number;
  /** His ball's middle; how far out on its chain (0 in the winch); his left hand's palm, the way its fingers point, how far open. */
  wrist: V3; ball: V3 | null; hand: V3; point: V3; open: number;
  fl: V3; fr: V3; ring: number; sag?: number;
  sh?: number; arm?: number; belly?: number; balls?: number; head?: number;
}
export function ape(q: ApePose): Kit {
  const k = kit(), { b } = k, sh = q.sh ?? 1.2, ar = q.arm ?? 1.08, bl = q.belly ?? 0.92, bs = q.balls ?? 1.2, hs = q.head ?? 1.2;
  // (his chest is a bell, its crown between his shoulders, its mouth over his hips. `pitch`: how far he leans forward)
  const T = turned(q.yaw, 90 - q.pitch, 0), up = T.f, F = mul(T.u, -1), Lf = T.l, r = q.roll * D, C: F3 = { c: q.hip, f: F, l: add(mul(Lf, Math.cos(r)), mul(up, Math.sin(r))), u: add(mul(up, Math.cos(r)), mul(Lf, -Math.sin(r))) };
  const R = (z: number, w: number, d: number, x = 0): V3[] => Array.from({ length: 12 }, (_, j) => { const a = ((j + 0.5) / 12) * Math.PI * 2; return P(C, x + Math.cos(a) * d, Math.sin(a) * w, z); });
  const prof: readonly (readonly [number, number, number])[] = [[2, 20.4 * bl, 18.4 * bl], [5.4, 21 * bl, 19 * bl], [9, 18.8 * bl, 17 * bl], [19, 18.6 * bl, 16.6 * bl], [29, 20.4, 17], [38, 19, 14.6], [44, 11, 9]];
  b.loft('inside', k.black, [R(2, 18 * bl, 16 * bl), R(9, 12, 10)], { cap: [false, true] });
  b.loft('lip', k.worn, [R(...prof[0]), R(...prof[1])], { cap: [true, false] });
  b.loft('bella', k.bell, [R(...prof[1]), R(...prof[2]), R(...prof[3])], {}); b.loft('bellb', k.bell, [R(prof[3][0], prof[3][1] * 1.0, prof[3][2]), R(...prof[4]), R(...prof[5]), R(...prof[6])], { cap: [false, true] });
  b.loft('band', k.dark, [R(8, 19.6 * bl, 17.8 * bl), R(11, 19.6 * bl, 17.7 * bl)], { cap: [true, true] });
  // THE CRACK: from the lip up his breast, a jag of his fire
  const cr: readonly (readonly [number, number, number])[] = [[12, -4, 0.5], [16, 1, 2.6], [20, -5, 3.4], [25, 3, 3.6], [30, -3, 3.2], [35, 5, 2.4], [40, 2, 0.6]];
  const surf = (z: number, y: number): V3 => { let i = 0; while (i < prof.length - 2 && z > prof[i + 1][0]) i++; const t = (z - prof[i][0]) / (prof[i + 1][0] - prof[i][0]), w = prof[i][1] + (prof[i + 1][1] - prof[i][1]) * t, d = prof[i][2] + (prof[i + 1][2] - prof[i][2]) * t; return P(C, d * Math.sqrt(Math.max(0, 1 - (y / w) ** 2)) * 1.0 + 1.0, y, z); };
  for (let i = 0; i < cr.length - 1; i++) { const [z0, y0, w0] = cr[i], [z1, y1, w1] = cr[i + 1]; b.quad('crackd', k.black, surf(z0, y0 - w0 - 0.9), surf(z0, y0 + w0 + 0.9), surf(z1, y1 + w1 + 0.7), surf(z1, y1 - w1 - 0.7)); const o = mul(C.f, 0.5); b.quad('crack', k.hot(2 + 3 * q.ring), add(surf(z0, y0 - w0 * 0.6), o), add(surf(z0, y0 + w0 * 0.6), o), add(surf(z1, y1 + w1 * 0.6), o), add(surf(z1, y1 - w1 * 0.6), o)); }
  b.glows.push({ a: surf(16, 0), b: surf(34, 2), r: 20, k: 0.5 + 0.5 * q.ring });
  // (his loins: a pelvis of plate under the bell's mouth, narrower than it)
  pipe(k, 'loin', k.dark, P(C, -2, 0, -6), P(C, -1, 0, 8), 13, 15, 10, C.f, 1.2);
  // HIS YOKE: a beam of plate across the crown, on which his arms hang; two humps of iron, broader than anything of him
  const YW = 25 * sh; block(k, 'yoke', k.dark, C, -3, 0, 41, 12, YW - 4, 8.5, 0.35);
  // HIS HEAD: no neck: sunk before the crown, a brow like a lintel, a jaw like a drawer
  const h0 = P(C, 13, 0, 56), Hd = turned(q.yaw + q.hy, q.hp), H: F3 = { ...Hd, c: at3(h0, Hd.f, 4 * hs) };
  block(k, 'pate', k.iron, H, -4 * hs, 0, 7 * hs, 9 * hs, 9.6 * hs, 7 * hs, 0.45); block(k, 'crest', k.worn, H, -5 * hs, 0, 14 * hs, 8.4 * hs, 2 * hs, 2.6 * hs, 0.4);
  block(k, 'sock', k.black, H, 4.6 * hs, 0, 1.6 * hs, 3 * hs, 8.6 * hs, 3.6 * hs, 0.2); block(k, 'brow', k.worn, H, 6.4 * hs, 0, 6.2 * hs, 4.4 * hs, 11.4 * hs, 2.9 * hs, 0.35);
  block(k, 'jaw', k.iron, H, 6 * hs, 0, -6 * hs, 7.6 * hs, 9.4 * hs, 5.4 * hs, 0.35); block(k, 'jawb', k.dark, H, 0, 0, -1, 6 * hs, 9 * hs, 7 * hs, 0.3);
  for (const e of [1, -1]) b.block('slit' + e, k.hot(5), P(H, 7.8 * hs, e * 4.4 * hs, 1.5 * hs), mul(H.f, 0.6), mul(H.l, 2.9 * hs), mul(H.u, 0.95 * hs));
  for (const y of [-6, -2, 2, 6]) b.dot(P(H, 13.6 * hs, y * hs, -3.4 * hs), k.black, 1, 'jaw', 0, 0, 2.4);
  // HIS LEGS: short, thick, bowed at the knee only as weight bows them
  for (const [e, foot] of [[1, q.fl], [-1, q.fr]] as const) {
    const n = e > 0 ? 'L' : 'R', top = add(q.hip, add(mul(C.l, e * 11), mul(C.u, 0))), ank: V3 = add(foot, [-3, 0, 7]), w = norm([Math.cos(q.yaw * D), Math.sin(q.yaw * D) + e * 0.3, 0]), { mid, end } = reach(top, ank, 15, 14, at3(w, [0, 0, 1], 0.2)), s: V3 = [-w[1], w[0], 0];
    pipe(k, 'th' + n, k.dark, top, mid, 10.5, 9, 8, w); pipe(k, 'shn' + n, k.iron, mid, end, 9.4, 8, 8, w);
    const row = (z: number, g: number): V3[] => [[13, 5], [13, -5], [3, -9], [-8, -7.5], [-8, 7.5], [3, 9]].map(([a, d]) => at3(foot, w, a * g, s, d * g, [0, 0, 1], z)); b.loft('ft' + n, k.dark, [row(0, 1), row(4.4, 1), row(8, 0.72)], { cap: [true, true] });
  }
  // HIS ARMS
  const arm = (e: 1 | -1, wrist: V3): { sh: V3; el: V3; w: V3; d: V3 } => {
    const n = e > 0 ? 'L' : 'R', s0 = P(C, 0, e * (YW + 3), 40), { mid, end } = reach(s0, wrist, 27 * ar, 25 * ar, add(mul(C.l, e * 0.9), add(mul(C.f, -0.7), [0, 0, 0.1])));
    pipe(k, 'ua' + n, k.dark, s0, mid, 10.5, 9.2, 8, C.f);
    // (a cap of three lapped plates over the shoulder)
    const o = norm(add(mul(C.l, e), mul(C.u, 0.55))), side = C.f, dn = cross(side, o); for (let i = 0; i < 3; i++) { const g = (15 - i * 1.4) * sh, c = at3(s0, o, 3.5 - i * 0.4, dn, (i - 0.6) * 6.6 * e); b.loft(`cap${n}${i}`, i === 1 ? k.dark : k.iron, [ring(at3(c, o, -7), mul(side, g), mul(dn, 6.6), 8, undefined, 22.5), ring(at3(c, o, 2.5), mul(side, g * 0.92), mul(dn, 6), 8, undefined, 22.5), ring(at3(c, o, 7), mul(side, g * 0.6), mul(dn, 3.4), 8, undefined, 22.5)], { cap: [true, true] }); }
    return { sh: s0, el: mid, w: end, d: norm(sub(end, mid)) };
  };
  {
    // THE RIGHT: the forearm is a winch, a drum across two cheeks of plate with the chain wound on it; its fist a wrecking ball
    const a = arm(-1, q.wrist), X = norm(cross(a.d, C.f), C.l), Y = cross(X, a.d); pipe(k, 'elR', k.brass, at3(a.el, X, -9.5), at3(a.el, X, 9.5), 7, 7, 8, a.d);
    for (const e of [1, -1]) { const ck = (g: number): V3[] => [[-0.32, 7], [0.2, 10.5], [0.8, 10.5], [1.06, 6], [1.06, -6], [0.8, -10.5], [0.2, -10.5], [-0.32, -7]].map(([t, y]) => at3(lerp3(a.el, a.w, t), Y, y, X, e * g)); b.loft('cheek' + e, k.iron, [ck(8), ck(11.4)], { cap: [true, true] }); rivets(k, 'cheek' + e, [[0.2, 7], [0.8, 7], [0.2, -7], [0.8, -7]].map(([t, y]) => at3(lerp3(a.el, a.w, t), Y, y, X, e * 11.6)), 5); }
    pipe(k, 'drum', k.dark, at3(lerp3(a.el, a.w, 0.45), X, -8), at3(lerp3(a.el, a.w, 0.45), X, 8), 8.6, 8.6, 10, a.d); for (const y of [-5.4, -1.8, 1.8, 5.4]) pipe(k, 'coil' + y, y > 0 && y < 5 ? k.worn : k.dark, at3(lerp3(a.el, a.w, 0.45), X, y - 1.3), at3(lerp3(a.el, a.w, 0.45), X, y + 1.3), 10.4, 10.4, 10, a.d);
    const c = q.ball ?? at3(a.w, a.d, 13.5 * bs), g = 14.5 * bs, d = norm(sub(c, a.w), a.d), U = norm(sub([0, 0, 1], mul(d, d[2])), Y), S = cross(U, d);
    if (q.ball) chain(k, at3(a.w, a.d, -2), at3(c, d, -g - 1), 7.6, q.sag ?? 0);
    // (a lump of iron, not a ball: flat dents beaten into it, a seam torn open round it, one bolt broken off short; a collar and a ring where the chain takes hold)
    const lat = [-1, -0.8, -0.3, 0.24, 0.72, 1], rad = [0.5, 0.8, 1, 1.02, 0.74, 0.36], hash = (n: number): number => { const v = Math.sin(n * 127.1 + 4.7) * 43758.5453; return v - Math.floor(v); };
    const lump = (t: number, i: number, m: number, k2 = 1): V3 => { const jj = m % 9, an = ((jj + (i % 2 ? 0.4 : 0)) / 9) * Math.PI * 2, dent = hash(i * 9 + jj) > 0.72 ? 0.74 : 0.92 + 0.14 * hash(i * 31 + jj * 7), g2 = rad[i] * g * dent * k2; return at3(at3(c, d, t * g * (0.94 + 0.1 * hash(i + jj * 3))), U, Math.cos(an) * g2, S, Math.sin(an) * g2); };
    const rg = lat.map((t, i) => Array.from({ length: 9 }, (_, m) => lump(t, i, m)));
    for (let i = 0; i < 5; i++) for (const [n, a0, z0] of [['a', 0, 3], ['b', 3, 6], ['c', 6, 9]] as const) b.loft(`ball${n}${i < 3 ? 0 : 1}`, i < 3 === (n === 'b') ? k.dark : k.iron, [Array.from({ length: z0 - a0 + 1 }, (_, m) => rg[i][(a0 + m) % 9]), Array.from({ length: z0 - a0 + 1 }, (_, m) => rg[i + 1][(a0 + m) % 9])], { open: true });
    b.loft('balle', k.dark, [rg[5], rg[5]], { cap: [true, true] }); b.loft('ballf', k.dark, [rg[0], rg[0]], { cap: [true, true] });
    for (let m = 0; m < 9; m++) { const p0 = lump(0.24, 3, m, 1.04), p1 = lump(0.24, 3, m + 1, 1.04), w0 = m % 3 ? 1.5 : 3.6, w1 = (m + 1) % 3 ? 1.5 : 3.6; b.quad('rent', k.black, at3(p0, d, -w0), at3(p0, d, w0 * 0.7), at3(p1, d, w1 * 0.7), at3(p1, d, -w1)); if (m % 3 === 0) b.quad('lipr', k.worn, at3(p0, d, w0 * 0.7), at3(p0, d, w0 * 0.7 + 1.8, U, 0.6), at3(p1, d, w1 * 0.7 + 1.2, U, 0.6), at3(p1, d, w1 * 0.7)); }
    { const p = lump(-0.3, 2, 2), o = norm(sub(p, c)); pipe(k, 'bolt', k.worn, at3(p, o, -2), at3(p, o, 3.2), 3.2, 2.9, 6, d); pipe(k, 'bolt2', k.black, at3(p, o, 3.1), at3(p, o, 3.5), 1.7, 1.7, 6, d); }
    pipe(k, 'collar', k.worn, at3(c, d, -g * 1.12), at3(c, d, -g * 0.74), g * 0.42, g * 0.6, 8, U);
  }
  {
    // THE LEFT: an open hand of plates and rivets
    const a = arm(1, q.hand); pipe(k, 'elL', k.brass, at3(a.el, C.f, -8), at3(a.el, C.f, 8), 7, 7, 8, a.d); pipe(k, 'faL', k.iron, a.el, a.w, 9, 11.5, 8, C.f); pipe(k, 'cfL', k.brass, lerp3(a.el, a.w, 0.76), lerp3(a.el, a.w, 0.94), 12.4, 12.6, 8, C.f);
    const w = norm(q.point), S = norm(cross(w, a.d), C.l), S2 = Math.abs(dot(w, a.d)) > 0.95 ? C.l : S, N = cross(S2, w), pc = at3(a.w, w, 7), G: F3 = { c: pc, f: w, l: S2, u: N }; block(k, 'palm', k.dark, G, 0, 0, 0, 8, 10, 4.6, 0.3);
    for (let i = 0; i < 3; i++) { const y = -7 + i * 7, cl = (1 - q.open) * 80 * D, p0 = P(G, 7, y, 0), d1 = norm(at3(mul(w, Math.cos(cl * 0.5)), N, -Math.sin(cl * 0.5), S2, (i - 1) * 0.16 * q.open)), p1 = at3(p0, d1, 9), d2 = norm(at3(mul(w, Math.cos(cl * 1.5)), N, -Math.sin(cl * 1.5), S2, (i - 1) * 0.12 * q.open)), p2 = at3(p1, d2, 8.5); pipe(k, `fg${i}a`, k.iron, p0, p1, 3.7, 3.6, 6, N); pipe(k, `fg${i}b`, k.worn, p1, p2, 3.6, 2.6, 6, N); }
    const t0 = P(G, -2, -9.5, -1), t1 = at3(t0, S2, -6, w, 5), t2 = at3(t1, w, 8, N, -4); pipe(k, 'tha', k.iron, t0, t1, 4, 3.7, 6, N); pipe(k, 'thb', k.worn, t1, t2, 3.6, 2.6, 6, N);
  }
  return k;
}
const squat = (o: Partial<ApePose> = {}): ApePose => ({ hip: [-16, 0, 34], yaw: 4, pitch: 13, roll: 0, hy: -14, hp: 0, wrist: [18, -52, 32], ball: null, hand: [27, 52, 19], point: [0.2, 0, -1], open: 0.1, fl: [-20, 17, 0], fr: [-32, -16, 0], ring: 0.8, ...o });
export const APES: Record<string, ApePose> = {
  stand: squat(),
  beat: squat({ hip: [-2, 0, 29], pitch: 6, hp: 12, wrist: [26, -20, 58], hand: [26, 14, 50], point: [-0.4, -1, 0.1], open: 0.2, fl: [2, 16, 0], fr: [-4, -16, 0], ring: 1 }),
  swing: squat({ hip: [-26, 8, 36], yaw: -28, pitch: 34, roll: -4, hy: -4, hp: 6, wrist: [56, -26, 66], ball: [116, -22, 66], sag: 5, hand: [34, 30, 15], point: [0.8, -0.3, -0.5], open: 0.7, fl: [-4, 26, 0], fr: [-58, 6, 0], ring: 1, balls: 1.35 }),
};

// =================================================================================================================================
// C. THE BOILER
export interface BoilerPose {
  c: V3; yaw: number; pitch: number; roll: number;
  /** His two arms: where each points (round, up), and how far shot out (-0.2 cocked, 1 to twice its length). */
  l: readonly [number, number, number]; r: readonly [number, number, number];
  fl: V3; fr: V3; heat: number; /** Back on his heels: how far his toes are up. */ heels?: number;
  rad?: number; long?: number; stack?: readonly [number, number, number]; fist?: number; leg?: number;
}
export function boiler(q: BoilerPose): Kit {
  const k = kit(), { b } = k, r = 25 * (q.rad ?? 1), L = 27 * (q.long ?? 0.94), fs = q.fist ?? 1.15, lg = q.leg ?? 1.35, B = turned(q.yaw, q.pitch, q.roll, q.c), n = 14;
  const R = (x: number, g: number, up = 0): V3[] => ring(P(B, x, 0, up), mul(B.u, r * g), mul(B.l, r * g), n, undefined, 180 / n);
  // THE DRUM: three courses of plate, lapped and riveted, a domed back, two straps
  const xs = [-L, -L * 0.34, L * 0.32, L * 0.9];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const a = [0, 4, 7, 10][j], z = [4, 7, 10, 14][j], cut = (v: V3[]): V3[] => Array.from({ length: z - a + 1 }, (_, m) => v[(a + m + 12) % n]); b.loft(`dr${i}${j}`, (i + j) % 3 === 1 ? k.dark : k.iron, [cut(R(xs[i], 0.98 + 0.02 * (i % 2))), cut(R(xs[i + 1] + 1, 0.98 + 0.02 * (i % 2)))], { open: true }); }
  b.loft('dome', k.dark, [R(-L, 0.98), R(-L - 7, 0.8), R(-L - 10, 0.35)], { cap: [false, true] });
  for (const x of [xs[1], xs[2]]) { b.loft('hoop' + x, k.brass, [R(x - 2, 1.0), R(x - 1.8, 1.045), R(x + 1.8, 1.045), R(x + 2, 1.0)], {}); }
  for (const i of [0, 2]) for (let j = 0; j < 4; j++) { const v = R(i ? xs[3] - 3 : xs[0] + 3, 1.0); rivets(k, `dr${i}${j}`, [0, 1, 2, 3].map((m) => v[([0, 4, 7, 10][j] + m + 12) % n]), 4); }
  // THE DOOR: he has no head: this is his face. A thick ring, his fire behind five bars, a heavy hinge
  b.loft('rim', k.worn, [R(L * 0.9, 1.05), R(L * 0.9 + 6, 1.05), R(L * 0.9 + 7.4, 0.97), R(L * 0.9 + 7.4, 0.76)], { cap: [true, false] });
  const fx = L * 0.9 + 3, T = q.heat; b.loft('hole', k.black, [R(fx + 4, 0.77), R(fx, 0.7)], { cap: [false, true] });
  // (the fire: torn tongues standing on the door's lower lip, brighter inside)
  const flame = (g: number, t: number, o: number, seed: number): void => { const m = k.hot(t), pts: V3[] = []; for (let i = 0; i <= 12; i++) { const y = (1 - (2 * i) / 12) * 0.62 * g, lip = -Math.sqrt(Math.max(0, 0.66 ** 2 - y * y)), hgt = lip + (0.5 + 0.55 * Math.abs(Math.sin(i * 2.1 + seed)) * (i % 2 ? 1.5 : 0.7)) * g * (0.75 + 0.5 * T); pts.push(P(B, o, y * r, Math.min(Math.sqrt(Math.max(0, 0.66 ** 2 - y * y)) * 0.96, hgt) * r)); } const base = pts.map((_, i) => { const y = (1 - (2 * i) / 12) * 0.62 * g; return P(B, o, y * r, -Math.sqrt(Math.max(0, 0.66 ** 2 - y * y)) * r); }); for (let i = 0; i < 12; i++) b.quad('fire', m, base[i], pts[i], pts[i + 1], base[i + 1]); };
  { const bed = (g: number, t: number, o: number): V3[] => R(o, g); b.loft('glowb', k.hot(1), [bed(0.72, 0, fx + 0.2), bed(0.02, 0, fx + 0.3)], {}); }
  flame(1.05, 2, fx + 0.6, 0.4); flame(0.95, 3.2, fx + 1.0, 1.7); flame(0.78, 4.2, fx + 1.4, 3.1); flame(0.52, 5.4, fx + 1.8, 0.9);
  // (the hatch: a round lid swung right back on its one hinge, hanging crooked; its inside is lit)
  { const hin = P(B, L * 0.9 + 6, r * 1.02, r * 0.16), op = 128 * D, out: V3 = norm(at3(mul(B.l, Math.sin(op - Math.PI / 2)), B.f, Math.cos(op - Math.PI / 2), B.u, -0.34)), nrm = norm(sub(B.f, mul(out, dot(B.f, out)))), face = norm(cross(out, B.u)), upp = norm(cross(face, out)), hr = r * 0.8, hc = at3(hin, out, hr * 0.98), Q = (g: number, o: number): V3[] => ring(at3(hc, face, o), mul(out, hr * g), mul(upp, hr * g), 12, undefined, 15);
    b.loft('hatch', k.iron, [Q(0.96, -2.6), Q(1, -2), Q(1, 1.6), Q(0.8, 2.2)], { cap: [true, false] }); b.loft('hatchi', k.dark, [Q(0.8, 1.2), Q(0.8, 1.3)], { cap: [true, true] }); b.block('hstay', k.worn, at3(hc, face, 2), mul(out, hr * 0.72), mul(upp, 2), mul(face, 1));
    pipe(k, 'hingep', k.brass, at3(hin, B.u, -5), at3(hin, B.u, 5), 3.6, 3.6, 7, B.f); void nrm; }
  b.glows.push({ a: P(B, fx + 12, -8, -8), b: P(B, fx + 12, 8, 2), r: 32 + 8 * T, k: 0.42 + 0.3 * T });
  // THE CHIMNEY: thick, bent back, torn off at a slant
  const [sx, sh, sl] = q.stack ?? [1.05, 1.5, 1], s0 = P(B, L * 0.42 * sx, 0, r * 0.93), s1 = P(B, (L * 0.3 * sx) - 6 * sh, 0, r + 20 * sh), sF = norm(sub(s1, s0)), sX = norm(sub(B.f, mul(sF, dot(B.f, sF)))), sY = cross(sF, sX);
  b.loft('skirt', k.brass, [ring(at3(s0, sF, -2), mul(sX, 13), mul(sY, 13), 10), ring(at3(s0, sF, 3), mul(sX, 11), mul(sY, 11), 10)], { cap: [true, true] });
  const torn = (o: number): V3[] => Array.from({ length: 10 }, (_, j) => { const a = (j / 10) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return at3(s1, sX, c * (10.4 - o), sY, s * (10.4 - o), sF, -c * 9 * sl + (j % 2 ? 2.8 : -1.8) + o * -0.6); });
  b.loft('stack', k.iron, [ring(at3(s0, sF, 2), mul(sX, 9.4), mul(sY, 9.4), 10), ring(lerp3(s0, s1, 0.55), mul(sX, 9.6), mul(sY, 9.6), 10), torn(0)], {}); b.loft('stackin', k.black, [torn(1.4), ring(at3(s0, sF, 8), mul(sX, 7), mul(sY, 7), 10)], { cap: [false, true] }); b.loft('stacklip', k.worn, [torn(0), torn(1.4)], {});
  // HIS LEGS: two, short and thick, under the middle of him
  for (const [e, foot] of [[1, q.fl], [-1, q.fr]] as const) {
    const m = e > 0 ? 'L' : 'R', top = P(B, -4, e * r * 0.56, -r * 0.66), ank: V3 = add(foot, [-2, 0, 8]), w = norm([Math.cos(q.yaw * D), Math.sin(q.yaw * D) + e * 0.18, 0]), s: V3 = [-w[1], w[0], 0], { mid, end } = reach(top, ank, 15 * lg, 14 * lg, w);
    pipe(k, 'th' + m, k.dark, top, mid, 12, 11, 8, w); pipe(k, 'kn' + m, k.brass, at3(mid, s, -10), at3(mid, s, 10), 6.4, 6.4, 8, w); pipe(k, 'sn' + m, k.iron, mid, end, 11, 10, 8, w);
    const row = (z: number, g: number): V3[] => [[15, 7], [15, -7], [6, -11.5], [-10, -10], [-10, 10], [6, 11.5]].map(([a, d]) => { const h = (q.heels ?? 0) * D, fw = at3(mul(w, Math.cos(h)), [0, 0, 1], Math.sin(h)), fu = at3(mul([0, 0, 1], Math.cos(h)), w, -Math.sin(h)); return at3(at3(foot, w, -10 + 10 * Math.cos(h)), fw, a * g + 0, s, d * g, at3([0, 0, 0], fu, 1, [0, 0, 1], 0), z + 0) as V3; }).map((p) => [p[0], p[1], p[2] + 10 * Math.sin((q.heels ?? 0) * D)] as V3); b.loft('ft' + m, k.dark, [row(0, 1), row(5, 1), row(9.5, 0.76)], { cap: [true, true] });
  }
  // HIS ARMS: two pistons on trunnions at his sides; the sleeve, the bright rod, the fist a paving block shod with iron
  for (const [e, a] of [[1, q.l], [-1, q.r]] as const) {
    const m = e > 0 ? 'L' : 'R', T0 = P(B, -5, e * (r + 18), 3), A = { ...turned(q.yaw + a[0], q.pitch * 0.4 + a[1], 0), c: T0 }, out = a[2] * 34;
    pipe(k, 'trun' + m, k.brass, P(B, -5, e * r * 0.9, 3), T0, 9.5, 8.6, 8, B.f);
    pipe(k, 'slv' + m, k.iron, P(A, -26, 0, 0), P(A, 12, 0, 0), 11.6, 11.6, 9, A.u); pipe(k, 'slb' + m, k.dark, P(A, -29, 0, 0), P(A, -24, 0, 0), 9, 12.6, 9, A.u); pipe(k, 'slc' + m, k.worn, P(A, 9.4, 0, 0), P(A, 14, 0, 0), 13, 13, 9, A.u); pipe(k, 'slh' + m, k.brass, P(A, -9, 0, 0), P(A, -5, 0, 0), 12.6, 12.6, 9, A.u);
    pipe(k, 'rod' + m, k.worn, P(A, 10, 0, 0), P(A, 18 + out, 0, 0), 6.4, 6.4, 8, A.u); if (a[2] > 0.5) pipe(k, 'rod2' + m, k.iron, P(A, 12, 0, 0), P(A, 14 + out * 0.5, 0, 0), 8.6, 8.6, 8, A.u);
    const h = 14 * fs, x = 18 + out + h * 0.8; block(k, 'fist' + m, k.iron, A, x, 0, 0, h * 0.86, h, h, 0.2); block(k, 'shoe' + m, k.worn, A, x + h * 0.72, 0, 0, h * 0.24, h * 1.06, h * 1.06, 0.16); block(k, 'fcol' + m, k.dark, A, x - h * 0.9, 0, 0, 3, 9.6, 9.6, 0.3);
    rivets(k, 'fist' + m, [[1, 1], [1, -1], [-1, 1], [-1, -1]].flatMap(([y, z]) => [P(A, x, y * h, z * h * 0.62), P(A, x, y * h * 0.62, z * h)]), 5);
  }
  return k;
}
const planted = (o: Partial<BoilerPose> = {}): BoilerPose => ({ c: [0, 0, 63], yaw: -18, pitch: 6, roll: 0, l: [5, -12, -0.4], r: [-5, -12, -0.4], fl: [6, 20, 0], fr: [-8, -20, 0], heat: 0.8, ...o });
export const BOILERS: Record<string, BoilerPose> = {
  stand: planted(),
  cock: planted({ yaw: 0, c: [-4, 0, 56], pitch: -14, l: [0, -26, -0.3], r: [0, -26, -0.3], heat: 1 }),
  third: planted({ yaw: -8, c: [-24, 0, 56], pitch: 22, l: [4, 26, 1], r: [-4, 26, 1], fl: [6, 20, 0], fr: [-6, -20, 0], heels: 24, heat: 1 }),
};

export const GOLEM_CANVAS = { w: 360, h: 300, ax: 180, ay: 220 };
/** How large each stands beside her: the bull 1.35 of her at the shoulder and 2.5 long; the ape 1.6 stood up; the boiler 1.8 to his chimney's torn end. */
export const SIZE: Record<string, number> = { bull: 0.86, ape: 0.85, boiler: 0.82 };
export function golemOf(who: string, pose: string, over: object = {}): Kit {
  const k = who === 'bull' ? bull({ ...BULLS[pose], ...over }) : who === 'ape' ? ape({ ...APES[pose], ...over }) : boiler({ ...BOILERS[pose], ...over }), g = SIZE[who];
  for (const t of k.b.tris) (t as { p: readonly [V3, V3, V3] }).p = [mul(t.p[0], g), mul(t.p[1], g), mul(t.p[2], g)];
  for (const d of k.b.dots) d.p = mul(d.p, g);
  for (const l of k.b.glows) { l.a = mul(l.a, g); l.b = mul(l.b, g); l.r *= g; }
  return k;
}
export function paintGolem(who: string, pose: string, turn: number, over: object = {}): Drawn7 {
  const { b } = golemOf(who, pose, over), size = GOLEM_CANVAS, raw = stage('front', size.ax, size.ay, size), sheets: Sheet[] = [], part0 = raw.part;
  raw.part = (where) => { const p = part0(where); sheets.push(p); return p; };
  return paint7(b, turnedStage(raw, turn), sheets, size.w, size.h, FRIEND_RIM, null);
}
