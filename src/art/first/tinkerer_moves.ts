// HOW THE TINKERER DRAWN LARGE STRIKES (her figure: art/first/tinkerer.ts). Numbers only: bones by keys, thirty pictures a second; x is the way she faces, y to her
// left, z up. HER TAP sends a folded turret where she aims. When it leaves her is the rules' own time (picture 7), the next begins at picture 15; what is new is how:
// THE MACHINE ON HER BACK SPITS THE TURRET UP OUT OF ITS MOUTH, AND SHE KNOCKS IT AWAY WITH THE GREAT WRENCH, both hands on it, her whole small body behind it.
//   ONE    THE SCOOP      out of her stand: right round behind her, down past her right foot and up through it; it ends high over her left shoulder
//   TWO    THE SERVE      from up there: she goes up after it, both feet off the floor, bent back like a bow, and comes over the top with all of her
//   THREE  THE HOME RUN   out of that crouch: a whole turn on her right foot, the left leg flung round; her back is to the mark as the machine throws it up; she comes
//                         round and takes it level, her front leg a post. The greatest: it drags her on round, onto one foot.
import { add, bonesAt, len, mul, solve, sub } from '../skeleton';
import type { Bones, Key3, Posed, Skeleton, V3 } from '../skeleton';
import { TF_BODY, TF_PACK, TF_REST, TF_WRENCH, onPack } from './tinkerer_bones';

export const FR = 1 / 30, D = Math.PI / 180, B = TF_BODY;
/** Along her wrench from the middle of her right fist: where the turret meets it (between its jaws and their root), and where her left fist holds it. */
export const MEET = 36, GRIP2 = -10.5;
export type P = Partial<Bones>;
const R0 = solve(B, TF_REST as Posed);
/** Her stand, both hands told where a blow tells them: the right on the floor's measure, the left on the wrench (it is still free: `Blow.held`). */
export const REST: Bones = { hunch: 0, shrug: 0, ...TF_REST, rhIn: 2, rhx: R0.handR[0], rhy: R0.handR[1], rhz: R0.handR[2], lhIn: 3, lhx: GRIP2, lhy: 0, lhz: 0 };
/** (the poses were found on a body a little larger) */
const K = 0.915, LONGS = new Set(['px', 'py', 'pz', 'rhx', 'rhy', 'rhz', 'lfx', 'lfy', 'lfz', 'rfx', 'rfy', 'rfz']);
const toes = (deg: number): number => { const a = deg * D; return (B.ball * Math.sin(a) + B.ankle * Math.cos(a) - B.ankle) / K; };
export const H = (x: number, y: number, z: number, az: number, el: number, re = 10, le = 10): P => ({ rhx: x, rhy: y, rhz: z, wAz: az, wEl: el, re, le });
export const L = (x: number, y: number, z = 0, up = 0, turn = 8, knee = 10): P => ({ lfx: x, lfy: y, lfz: z + (up > 0 ? toes(up) : 0), lfp: up, lft: turn, lk: knee });
export const Q = (x: number, y: number, z = 0, up = 0, turn = -44, knee = -34): P => ({ rfx: x, rfy: y, rfz: z + (up > 0 ? toes(up) : 0), rfp: up, rft: turn, rk: knee });
export const key = (f: number, ...p: P[]): Key3 => ({ at: f * FR, pose: Object.fromEntries(Object.entries(Object.assign({}, ...p)).map(([n, v]) => [n, LONGS.has(n) ? (v as number) * K : v])) as P });

const FIELDS = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'hunch', 'shrug', 'faceTurn', 'faceUp', 'faceTilt', 'lhx', 'lhy', 'lhz', 'rhx', 'rhy', 'rhz', 'le', 're',
  'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp', 'wAz', 'wEl', 'wRoll'] as const;
/** Keys laid on one smooth curve that never overshoots: a key is reached exactly, nothing turns back between two that go on. */
export function flow(keys: readonly Key3[], step = FR / 4): Key3[] {
  const pose = keys.map((k) => ({ ...REST, ...k.pose }) as unknown as Record<string, number>), T = keys.map((k) => k.at), n = pose.length, tan: Record<string, number[]> = {};
  for (const f of FIELDS) {
    const y = pose.map((p) => p[f] ?? 0), d = Array.from({ length: n - 1 }, (_, i) => (y[i + 1] - y[i]) / Math.max(1e-9, T[i + 1] - T[i]));
    const m = y.map((_, i) => (i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
    for (let i = 0; i < n - 1; i++) {
      if (Math.abs(d[i]) < 1e-9) { m[i] = m[i + 1] = 0; continue; }
      const r = Math.hypot(m[i] / d[i], m[i + 1] / d[i]);
      if (r > 3) { m[i] *= 3 / r; m[i + 1] *= 3 / r; }
    }
    tan[f] = m;
  }
  const out: Key3[] = [], N = Math.round(T[n - 1] / step);
  for (let j = 0; j <= N; j++) {
    const t = Math.min(T[n - 1], j * step); let i = 0; while (i < n - 2 && t > T[i + 1]) i++;
    const h = T[i + 1] - T[i], u = (t - T[i]) / h, p: Record<string, number> = { rhIn: 2, lhIn: 3 };
    for (const f of FIELDS) p[f] = (2 * u ** 3 - 3 * u * u + 1) * (pose[i][f] ?? 0) + (u ** 3 - 2 * u * u + u) * h * tan[f][i] + (3 * u * u - 2 * u ** 3) * (pose[i + 1][f] ?? 0) + (u ** 3 - u * u) * h * tan[f][i + 1];
    out.push({ at: t, ease: 'lin', pose: p as P });
  }
  return out;
}

/** A blow: its keys, its pictures; `hit` the picture the turret leaves in, `next` the first the next blow may begin at; `spit`: when the machine throws the turret up, `top` the way it goes over, `meet` where the wrench takes it. */
export interface Blow { name: string; keys: Key3[]; n: number; hit: number; next: number; spit: number; top: V3; meet: V3; from?: Blow; /** her left fist goes to the wrench (pictures), and lets go of it */ held: [number, number, number, number] }
/** Where the turret meets her wrench; her machine's mouth, and the way it points. */
export const headOf = (s: Skeleton): V3 => add(s.handR, mul(s.point, MEET));
/** (the wide mouth of the pipe on her boiler: art/first/tinkerer.ts pack) */
export const mouthOf = (s: Skeleton): V3 => onPack(s, [TF_PACK.c[0] - 6.2, -TF_PACK.h[1] - 5.8, TF_PACK.c[2] + 20]);
const turned = (p: P, deg: number): P => ({ ...p, yaw: (p.yaw ?? REST.yaw) + deg, faceTurn: (p.faceTurn ?? REST.faceTurn) + deg, lft: (p.lft ?? REST.lft) + deg, rft: (p.rft ?? REST.rft) + deg, lk: (p.lk ?? REST.lk) + deg, rk: (p.rk ?? REST.rk) + deg });

// --- ONE, THE SCOOP
/** (how it ends: the wrench over her left shoulder, all of her stretched after it) */
const E1: P = { ...L(29, 5, 0, 0, 10, 10), ...Q(-13, -5, 0, 40, -20, -14), px: 9, pz: -7, yaw: 24, twist: 26, pitch: -2, bend: -2, side: 2, faceTurn: 2, faceUp: 8, ...H(16, 15, 65, 152, 32, 30, 30) };
const one = flow([
  key(0),
  key(2.4, { ...L(17, 3, 0, 4, 6, 10), ...Q(-17, -4, 0, 0, -58, -44), px: -7, pz: -11, yaw: -58, twist: -28, pitch: 6, bend: 12, side: -8, hunch: 8, faceTurn: 2, faceUp: 0, ...H(-10, -17, 42, -150, 40) }),
  key(5, { ...L(20, 3, 7, 0, 4, 16), ...Q(-19, -4, 0, 0, -78, -56), px: -13, pz: -12, yaw: -82, twist: -44, pitch: 2, bend: 10, side: -12, hunch: 6, faceTurn: 6, faceUp: 0, ...H(-20, -6, 58, -212, 50, 40, 10) }),
  key(6, { ...L(32, 5, 3, -8, 8, 10), ...Q(-18, -4, 0, 30, -44, -30), px: 0, pz: -15, yaw: -30, twist: -46, pitch: 8, bend: 16, side: -8, hunch: 6, faceTurn: 2, faceUp: -4, ...H(-18, -17, 40, -168, -16) }),
  key(7, { ...L(33, 5, 0, 0, 10, 8), ...Q(-15, -5, 0, 56, -14, -10), px: 13, pz: -12, yaw: 14, twist: 8, pitch: 14, bend: 14, side: 6, hunch: 4, faceTurn: 0, faceUp: 0, ...H(39, -4, 41, 0, -20) }),
  key(8, { ...L(33, 5, 0, 0, 10, 8), ...Q(-13, -5, 1, 62, -8, -6), px: 15, pz: -7, yaw: 34, twist: 24, pitch: 0, bend: -4, side: 10, hunch: 0, faceTurn: 0, faceUp: 10, ...H(41, 4, 53, 12, 18) }),
  key(9, { ...L(33, 5, 0, 0, 10, 8), ...Q(-13, -5, 3, 66, -4, -4), px: 15, pz: -4, yaw: 42, twist: 32, pitch: -8, bend: -14, side: 8, faceTurn: 2, faceUp: 18, ...H(29, 13, 70, 46, 58, 30, 30) }),
  key(10.2, { ...L(33, 5, 0, 0, 10, 8), ...Q(-13, -5, 3, 66, -4, -4), px: 14, pz: -3, yaw: 46, twist: 36, pitch: -10, bend: -14, side: 8, faceTurn: 2, faceUp: 18, ...H(20, 17, 74, 100, 70, 30, 30) }),
  key(12, { ...L(32, 5, 0, 0, 10, 8), ...Q(-13, -5, 0, 56, -10, -8), px: 12, pz: -5, yaw: 38, twist: 34, pitch: -6, bend: -10, side: 6, faceTurn: 2, faceUp: 14, ...H(15, 18, 71, 143, 48, 30, 30) }),
  key(15, E1),
  key(18.5, { ...L(22, 4, 1.5, 0, 10, 12), ...Q(-15, -5, 0, 14, -40, -30), px: 3, pz: -5, yaw: -8, twist: 2, pitch: 2, bend: 4, side: 0, faceTurn: 2, faceUp: 4, ...H(18, -4, 60, 196, 74, 20, 20) }),
  key(22, { wAz: 260 }),
]);
// --- TWO, THE SERVE (the wrench's way told over the top: `wEl` from behind her, 180 and more, to before her)
const E2: P = { wRoll: 60, ...L(29, 5, 0, 0, 14, 16), ...Q(-17, -6, 0, 34, -30, -20), px: 5, pz: -17, yaw: 34, twist: 26, pitch: 16, bend: 18, side: 6, hunch: 4, faceTurn: 0, faceUp: 2, ...H(20, 19, 33, 84, -10) };
const two = flow([
  key(0, E1, { wAz: -28, wEl: 148 }),
  key(2.4, { ...L(27, 5, 0, 10, 12, 14), ...Q(-13, -5, 0, 20, -30, -24), px: 2, pz: -19, yaw: 0, twist: 0, pitch: 18, bend: 18, side: 0, hunch: 6, faceTurn: 0, faceUp: 14, ...H(10, 2, 68, -10, 158, 30, 30) }),
  key(5, { wRoll: 0, ...L(18, 5, 20, 34, 8, 14), ...Q(-24, -6, 26, 80, -30, -18), lkUp: 16, px: 0, pz: 15, yaw: -22, twist: -18, pitch: -14, bend: -26, side: -4, hunch: -4, faceTurn: 0, faceUp: 22, ...H(-14, -4, 94, -4, 226, 30, 30) }),
  key(6, { wRoll: 0, ...L(22, 5, 18, 24, 8, 14), ...Q(-27, -6, 24, 84, -30, -16), lkUp: 8, px: 8, pz: 14, yaw: -2, twist: -8, pitch: 6, bend: -14, faceTurn: 0, faceUp: 12, ...H(-9, -3, 101, 0, 167, 20, 20) }),
  key(7, { wRoll: 0, ...L(27, 5, 10, 8, 8, 12), ...Q(-26, -6, 19, 82, -28, -14), px: 13, pz: 6, yaw: 10, twist: 8, pitch: 22, bend: 22, side: 2, faceTurn: 0, faceUp: 0, ...H(43, 0, 71, 0, 4) }),
  key(8, { wRoll: 0, ...L(31, 5, 2, 0, 10, 14), ...Q(-23, -6, 9, 66, -26, -12), px: 15, pz: -8, yaw: 16, twist: 12, pitch: 32, bend: 30, side: 2, hunch: 8, faceTurn: 0, faceUp: -6, ...H(43, 3, 48, 6, -22) }),
  key(9.6, { wRoll: 20, ...L(31, 5, 0, 0, 12, 18), ...Q(-19, -6, 0, 46, -26, -14), px: 11, pz: -24, yaw: 26, twist: 22, pitch: 30, bend: 32, side: 6, hunch: 8, faceTurn: 0, faceUp: -4, ...H(32, 10, 26, 26, -32) }),
  key(12, { wRoll: 45, ...L(30, 5, 0, 0, 14, 18), ...Q(-18, -6, 0, 38, -28, -18), px: 7, pz: -21, yaw: 34, twist: 28, pitch: 22, bend: 24, side: 8, hunch: 6, faceTurn: 0, faceUp: 0, ...H(22, 19, 29, 72, -16) }),
  key(15, E2),
  key(18.5, { ...L(23, 4, 1.5, 0, 12, 14), ...Q(-17, -5, 0, 12, -44, -32), px: 2, pz: -9, yaw: 0, twist: 0, pitch: 8, bend: 10, ...H(24, 0, 46, 176, 74) }),
  key(22, { wAz: 260 }),
]);
// --- THREE, THE HOME RUN
const E3: P = { ...L(33, 5, 0, 0, 370, 368), ...Q(-7, -3, 0, 48, 352, 350), px: 11, pz: -8, yaw: 392, twist: 38, pitch: 0, bend: 0, side: 6, faceTurn: 362, faceUp: 8, ...H(14, 19, 60, 506, 26, 30, 30) };
const three = flow([
  key(0, E2),
  // (onto her right foot, the wrench dragged after her, the left leg flung out and round)
  key(1.8, { ...L(16, 20, 8, 10, 90, 70), ...Q(-6, -6, 0, 34, 40, 40), px: -1, py: 1, pz: -13, yaw: 96, twist: 22, pitch: 8, bend: 14, side: 4, faceTurn: 60, faceUp: 2, ...H(6, 24, 38, 112, -4) }),
  key(3.4, { ...L(-20, 12, 13, 16, 190, 170), ...Q(-5, -5, 0, 44, 140, 130), px: -5, py: 0, pz: -5, yaw: 180, twist: 2, pitch: 4, bend: 8, side: 0, faceTurn: 196, faceUp: 6, ...H(-21, 8, 48, 146, 10) }),
  key(5, { ...L(0, -24, 16, 12, 292, 300), ...Q(-7, -5, 0, 30, 236, 250), px: -11, py: 1, pz: -8, yaw: 262, twist: -34, pitch: 0, bend: 4, side: -10, faceTurn: 334, faceUp: 8, ...H(-24, 0, 58, 142, 30, 40, 10) }),
  key(6, { ...L(28, -3, 9, -6, 340, 346), ...Q(-9, -5, 0, 38, 290, 300), px: 0, py: 1, pz: -11, yaw: 326, twist: -44, pitch: 2, bend: 6, side: -8, faceTurn: 356, faceUp: 4, ...H(-18, -18, 50, 200, 8) }),
  key(7, { ...L(35, 5, 0, 0, 366, 366), ...Q(-10, -5, 0, 60, 348, 350), px: 14, py: 2, pz: -10, yaw: 378, twist: 10, pitch: 6, bend: 4, side: 10, faceTurn: 360, faceUp: 2, ...H(40, -3, 45, 362, 3) }),
  key(8, { ...L(35, 5, 0, 0, 368, 366), ...Q(-9, -4, 5, 72, 364, 362), px: 17, py: 3, pz: -9, yaw: 402, twist: 30, pitch: -2, bend: -4, side: 10, faceTurn: 360, faceUp: 8, ...H(40, 9, 49, 404, 8, 20, 30) }),
  key(9, { ...L(35, 5, 0, 0, 370, 367), ...Q(-9, -1, 11, 78, 376, 370), px: 18, py: 4, pz: -8, yaw: 414, twist: 40, pitch: -4, bend: -8, side: 8, faceTurn: 362, faceUp: 12, ...H(28, 20, 57, 444, 18, 30, 40) }),
  key(10.2, { ...L(35, 5, 0, 0, 372, 368), ...Q(-8, 2, 16, 82, 384, 376), px: 17, py: 4, pz: -7, yaw: 424, twist: 46, pitch: -8, bend: -14, side: 6, faceTurn: 364, faceUp: 14, ...H(16, 24, 65, 482, 28, 30, 40) }),
  key(12.2, { ...L(35, 5, 0, 0, 372, 368), ...Q(-4, 4, 12, 74, 384, 374), px: 16, py: 4, pz: -6, yaw: 418, twist: 46, pitch: -6, bend: -10, side: 4, faceTurn: 364, faceUp: 12, ...H(8, 23, 67, 516, 30, 30, 40) }),
  key(16, E3),
  key(19.5, { ...L(23, 4, 1.5, 0, 370, 372), ...Q(-15, -4, 0, 14, 320, 330), px: 3, pz: -5, yaw: 354, twist: 4, pitch: 2, bend: 4, side: 0, faceTurn: 362, faceUp: 4, ...H(18, -4, 60, 556, 74, 20, 20) }),
  key(23, turned({}, 360), { wAz: 620 }),
]);
export const BLOWS: Record<string, Blow> = {
  tap1: { name: 'tap1', held: [0.4, 2.6, 16, 19.5], keys: one, n: 23, hit: 7, next: 15, spit: 1.6, top: [10, 6, 104], meet: [0, 0, 0] },
  tap2: { name: 'tap2', held: [-2, -1, 16, 19.5], keys: two, n: 23, hit: 7, next: 15, spit: 2.2, top: [30, 0, 130], meet: [0, 0, 0] },
  tap3: { name: 'tap3', held: [-2, -1, 17, 20.5], keys: three, n: 24, hit: 7, next: 16, spit: 3.0, top: [34, 0, 96], meet: [0, 0, 0] },
};
for (const b of Object.values(BLOWS)) b.meet = add(headOf(stateAt(b, b.hit).s), [6, 0, 0]);
BLOWS.tap2.from = BLOWS.tap1; BLOWS.tap3.from = BLOWS.tap2;
export function stateAt(b: Blow, f: number): { q: Posed; s: Skeleton } {
  const q = bonesAt(b.keys, REST, Math.max(0, f) * FR), [a, c, d, e] = b.held, on = f < c ? (f - a) / (c - a) : f > d ? 1 - (f - d) / (e - d) : 1, u = Math.max(0, Math.min(1, on)), k = u * u * (3 - 2 * u);
  // (her left hand on its way to the wrench, or from it)
  if (k < 1) { q.lhIn = TF_REST.lhIn; q.lhx = TF_REST.lhx; q.lhy = TF_REST.lhy; q.lhz = TF_REST.lhz; q.lh2 = [3, GRIP2, 0, 0]; q.mixK = k; q.le = TF_REST.le + (q.le - TF_REST.le) * k; }
  delete q.from; delete q.to;
  return { q, s: solve(B, q) };
}
/** The turret before she strikes it: out of the machine's mouth, up, and down to where the wrench comes; null before it is spat out. */
export function turretAt(b: Blow, f: number): V3 | null {
  if (f < b.spit || f > b.hit + 0.01) return null;
  const a = mouthOf(stateAt(b, b.spit).s), u = (f - b.spit) / (b.hit - b.spit), k = 1 - (1 - u) ** 1.15;
  return add(mul(a, (1 - k) ** 2), add(mul(b.top, 2 * k * (1 - k)), mul(b.meet, k * k)));
}
/** How far her arms are asked to reach, as a share of their length (1: straight). */
export function reach(b: Blow, f: number): [number, number] {
  const { s } = stateAt(b, f), A = B.upperArm + B.foreArm, w = add(s.handR, mul(s.point, GRIP2)), q = stateAt(b, f).q;
  return [len(sub([q.rhx, q.rhy, q.rhz], s.shoulderR)) / A, len(sub(w, s.shoulderL)) / A];
}
