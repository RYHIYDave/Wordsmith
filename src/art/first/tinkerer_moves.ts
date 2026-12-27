// HOW THE TINKERER DRAWN LARGE STRIKES (her figure: art/first/tinkerer.ts). Numbers only: bones by keys, thirty pictures a second; x is the way she faces, y to her
// left, z up. HER TAP sends a folded turret where she aims. When it leaves her is the rules' own time (picture 7), the next begins at picture 15; what is new is how:
// THE MACHINE ON HER BACK SPITS THE TURRET UP OUT OF ITS MOUTH, AND SHE KNOCKS IT AWAY WITH THE GREAT WRENCH, both hands on it, her whole small body behind it.
//   ONE    THE SCOOP      out of her stand: right round behind her, down past her right foot and up through it; it ends high over her left shoulder
//   TWO    THE SERVE      from up there: she goes up after it, both feet off the floor, bent back like a bow, and comes over the top with all of her
//   THREE  THE HOME RUN   out of that crouch: a whole turn on her right foot, the left leg flung round; her back is to the mark as the machine throws it up; she comes
//                         round and takes it level, her front leg a post. The greatest: it drags her on round, onto one foot.
import { add, bonesAt, buildOf, cross, dot, len, lerp3, mul, norm, solve, standing, sub, trunkOf } from '../skeleton';
import type { Bones, Build, Key3, Posed, Skeleton, V3 } from '../skeleton';

export const FR = 1 / 30, D = Math.PI / 180;
/** (her bones till her figure's own stand: 72 from sole to crown) */
export const BODY: Build = buildOf(72, 1.2, { shoulders: 0.94, chest: 0.96, waist: 0.84, hips: 1.08, legs: 1.0, arms: 1.04, limbs: 0.95 });
/** Her wrench: from her right fist to the middle of its head, and to its butt; where along it her left fist is. */
export const LONG = 43, BUTT = 13, GRIP2 = -9;
export type P = Partial<Bones>;
export const REST: Bones = { ...standing(BODY), px: -1, pz: -6, yaw: -34, twist: -14, pitch: 6, bend: 8, side: -4, hunch: 4, faceTurn: 2, faceUp: 0, lfx: 17, lfy: 3, lft: 10, lk: 12, rfx: -16, rfy: -4, rft: -50, rk: -40,
  rhIn: 2, rhx: 0, rhy: -15, rhz: 34, re: 10, lhIn: 3, lhx: GRIP2, lhy: 0, lhz: 0, le: 10, wAz: -166, wEl: 18 };
const toes = (deg: number): number => { const a = deg * D; return BODY.ball * Math.sin(a) + BODY.ankle * Math.cos(a) - BODY.ankle; };
export const H = (x: number, y: number, z: number, az: number, el: number, re = 10, le = 10): P => ({ rhIn: 2, rhx: x, rhy: y, rhz: z, wAz: az, wEl: el, re, le });
export const L = (x: number, y: number, z = 0, up = 0, turn = 8, knee = 10): P => ({ lfx: x, lfy: y, lfz: z + (up > 0 ? toes(up) : 0), lfp: up, lft: turn, lk: knee });
export const Q = (x: number, y: number, z = 0, up = 0, turn = -44, knee = -34): P => ({ rfx: x, rfy: y, rfz: z + (up > 0 ? toes(up) : 0), rfp: up, rft: turn, rk: knee });
export const key = (f: number, ...p: P[]): Key3 => ({ at: f * FR, pose: Object.assign({}, ...p) as P });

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
export interface Blow { name: string; keys: Key3[]; n: number; hit: number; next: number; spit: number; top: V3; meet: V3; from?: Blow }
/** Where the wrench's head is; her machine's mouth, and the way it points. */
export const headOf = (s: Skeleton): V3 => add(s.handR, mul(s.point, LONG));
export function packOf(s: Skeleton, up = 0, back = 0): { c: V3; mouth: V3; f: V3; l: V3; u: V3 } {
  const [f, l, u] = s.chest, r = trunkOf(BODY, s)[0].c, c = add(r, add(mul(f, -13 - back), mul(u, 3 + up)));
  return { c, mouth: add(c, mul(u, 18)), f, l, u };
}
const turned = (p: P, deg: number): P => ({ ...p, yaw: (p.yaw ?? REST.yaw) + deg, faceTurn: (p.faceTurn ?? REST.faceTurn) + deg, lft: (p.lft ?? REST.lft) + deg, rft: (p.rft ?? REST.rft) + deg, lk: (p.lk ?? REST.lk) + deg, rk: (p.rk ?? REST.rk) + deg });

// --- ONE, THE SCOOP
/** (how it ends: the wrench over her left shoulder, all of her stretched after it) */
const E1: P = { ...L(29, 5, 0, 0, 10, 10), ...Q(-13, -5, 0, 40, -20, -14), px: 9, pz: -7, yaw: 24, twist: 26, pitch: -2, bend: -2, side: 2, faceTurn: 2, faceUp: 8, ...H(16, 15, 65, 152, 32, 30, 30) };
const one = flow([
  key(0),
  key(2.4, { ...L(17, 3, 0, 4, 6, 10), ...Q(-17, -4, 0, 0, -58, -44), px: -7, pz: -11, yaw: -58, twist: -28, pitch: 6, bend: 12, side: -8, hunch: 8, faceTurn: 2, faceUp: 0, ...H(-12, -16, 40, -176, 24) }),
  key(5, { ...L(20, 3, 7, 0, 4, 16), ...Q(-19, -4, 0, 0, -78, -56), px: -13, pz: -12, yaw: -82, twist: -44, pitch: 2, bend: 10, side: -12, hunch: 6, faceTurn: 6, faceUp: 0, ...H(-20, -9, 53, -196, 44, 40, 10) }),
  key(6, { ...L(32, 5, 3, -8, 8, 10), ...Q(-18, -4, 0, 30, -44, -30), px: 2, pz: -14, yaw: -24, twist: -34, pitch: 8, bend: 16, side: -4, hunch: 6, faceTurn: 2, faceUp: -4, ...H(4, -20, 38, -92, -32) }),
  key(7, { ...L(33, 5, 0, 0, 10, 8), ...Q(-15, -5, 0, 56, -14, -10), px: 13, pz: -12, yaw: 14, twist: 8, pitch: 14, bend: 14, side: 6, hunch: 4, faceTurn: 0, faceUp: 0, ...H(32, -5, 42, 0, -24) }),
  key(8, { ...L(33, 5, 0, 0, 10, 8), ...Q(-13, -5, 1, 62, -8, -6), px: 15, pz: -7, yaw: 34, twist: 24, pitch: 0, bend: -4, side: 10, hunch: 0, faceTurn: 0, faceUp: 10, ...H(33, 9, 62, 34, 42) }),
  key(9.4, { ...L(33, 5, 0, 0, 10, 8), ...Q(-13, -5, 3, 66, -4, -4), px: 14, pz: -4, yaw: 46, twist: 36, pitch: -8, bend: -14, side: 8, faceTurn: 2, faceUp: 18, ...H(20, 17, 76, 98, 66, 30, 30) }),
  key(11.5, { ...L(32, 5, 0, 0, 10, 8), ...Q(-13, -5, 0, 56, -10, -8), px: 12, pz: -5, yaw: 40, twist: 34, pitch: -6, bend: -10, side: 6, faceTurn: 2, faceUp: 14, ...H(14, 18, 72, 146, 44, 30, 30) }),
  key(15, E1),
  key(18.5, { ...L(22, 4, 1.5, 0, 10, 12), ...Q(-15, -5, 0, 14, -40, -30), px: 3, pz: -5, yaw: -8, twist: 2, pitch: 2, bend: 4, side: 0, faceTurn: 2, faceUp: 4, ...H(20, 0, 62, 172, 58, 20, 20) }),
  key(22, { wAz: 194 }),
]);
// --- TWO, THE SERVE (the wrench's way told over the top: `wEl` from behind her, 180 and more, to before her)
const E2: P = { ...L(29, 5, 0, 0, 14, 16), ...Q(-17, -6, 0, 34, -30, -20), px: 5, pz: -17, yaw: 34, twist: 26, pitch: 16, bend: 18, side: 6, hunch: 4, faceTurn: 0, faceUp: 2, ...H(20, 19, 33, 84, -10) };
const two = flow([
  key(0, E1, { wAz: -28, wEl: 148 }),
  key(2.4, { ...L(27, 5, 0, 10, 12, 14), ...Q(-13, -5, 0, 20, -30, -24), px: 2, pz: -19, yaw: 0, twist: 0, pitch: 18, bend: 18, side: 0, hunch: 6, faceTurn: 0, faceUp: 14, ...H(10, 2, 68, -10, 158, 30, 30) }),
  key(5, { ...L(18, 5, 20, 34, 8, 14), ...Q(-24, -6, 26, 80, -30, -18), lkUp: 16, px: 0, pz: 15, yaw: -22, twist: -18, pitch: -14, bend: -26, side: -4, hunch: -4, faceTurn: 0, faceUp: 22, ...H(-9, -4, 100, -4, 196, 30, 30) }),
  key(6, { ...L(22, 5, 18, 24, 8, 14), ...Q(-27, -6, 24, 84, -30, -16), lkUp: 8, px: 6, pz: 14, yaw: -4, twist: -6, pitch: 0, bend: -10, faceTurn: 0, faceUp: 12, ...H(12, -3, 103, 0, 116, 20, 20) }),
  key(7, { ...L(27, 5, 10, 8, 8, 12), ...Q(-26, -6, 19, 82, -28, -14), px: 13, pz: 6, yaw: 10, twist: 8, pitch: 22, bend: 22, side: 2, faceTurn: 0, faceUp: 0, ...H(37, 0, 74, 0, 10) }),
  key(8.2, { ...L(31, 5, 0, 0, 10, 14), ...Q(-22, -6, 5, 60, -26, -12), px: 14, pz: -14, yaw: 18, twist: 16, pitch: 34, bend: 32, side: 2, hunch: 8, faceTurn: 0, faceUp: -6, ...H(36, 6, 32, 12, -30) }),
  key(9.6, { ...L(31, 5, 0, 0, 12, 18), ...Q(-19, -6, 0, 46, -26, -14), px: 11, pz: -24, yaw: 26, twist: 22, pitch: 30, bend: 32, side: 6, hunch: 8, faceTurn: 0, faceUp: -4, ...H(29, 14, 24, 38, -26) }),
  key(12, { ...L(30, 5, 0, 0, 14, 18), ...Q(-18, -6, 0, 38, -28, -18), px: 7, pz: -21, yaw: 34, twist: 28, pitch: 22, bend: 24, side: 8, hunch: 6, faceTurn: 0, faceUp: 0, ...H(22, 19, 29, 72, -16) }),
  key(15, E2),
  key(18.5, { ...L(23, 4, 1.5, 0, 12, 14), ...Q(-17, -5, 0, 12, -44, -32), px: 2, pz: -9, yaw: 0, twist: 0, pitch: 8, bend: 10, ...H(22, 0, 44, 120, 50) }),
  key(22, { wAz: 194 }),
]);
// --- THREE, THE HOME RUN
const E3: P = { ...L(33, 5, 0, 0, 370, 368), ...Q(-7, -3, 0, 48, 352, 350), px: 11, pz: -8, yaw: 392, twist: 38, pitch: 0, bend: 0, side: 6, faceTurn: 362, faceUp: 8, ...H(14, 19, 60, 506, 26, 30, 30) };
const three = flow([
  key(0, E2),
  // (onto her right foot, the wrench dragged after her, the left leg flung out and round)
  key(1.8, { ...L(16, 20, 8, 10, 90, 70), ...Q(-6, -6, 0, 34, 40, 40), px: -1, py: 1, pz: -13, yaw: 96, twist: 22, pitch: 8, bend: 14, side: 4, faceTurn: 60, faceUp: 2, ...H(6, 24, 38, 112, -4) }),
  key(3.4, { ...L(-20, 12, 13, 16, 190, 170), ...Q(-5, -5, 0, 44, 140, 130), px: -5, py: 0, pz: -5, yaw: 180, twist: 2, pitch: 4, bend: 8, side: 0, faceTurn: 196, faceUp: 6, ...H(-21, 8, 48, 146, 10) }),
  key(5, { ...L(0, -24, 16, 12, 292, 300), ...Q(-7, -5, 0, 30, 236, 250), px: -11, py: 1, pz: -8, yaw: 262, twist: -34, pitch: 0, bend: 4, side: -10, faceTurn: 334, faceUp: 8, ...H(-24, -7, 55, 166, 18, 40, 10) }),
  key(6, { ...L(28, -3, 9, -6, 340, 346), ...Q(-9, -5, 0, 38, 290, 300), px: 1, py: 1, pz: -10, yaw: 328, twist: -30, pitch: 4, bend: 6, side: -2, faceTurn: 356, faceUp: 4, ...H(5, -23, 48, 262, 4) }),
  key(7, { ...L(35, 5, 0, 0, 366, 366), ...Q(-10, -5, 0, 60, 348, 350), px: 14, py: 2, pz: -10, yaw: 378, twist: 10, pitch: 6, bend: 4, side: 10, faceTurn: 360, faceUp: 2, ...H(35, -3, 45, 362, 3) }),
  key(8, { ...L(35, 5, 0, 0, 368, 366), ...Q(-9, -4, 5, 72, 364, 362), px: 17, py: 3, pz: -9, yaw: 402, twist: 30, pitch: -2, bend: -4, side: 10, faceTurn: 360, faceUp: 8, ...H(28, 20, 56, 442, 18, 20, 30) }),
  key(9.4, { ...L(35, 5, 0, 0, 372, 368), ...Q(-8, 2, 15, 82, 384, 376), px: 17, py: 4, pz: -7, yaw: 420, twist: 44, pitch: -8, bend: -14, side: 6, faceTurn: 364, faceUp: 14, ...H(12, 24, 68, 494, 32, 30, 40) }),
  key(11.6, { ...L(35, 5, 0, 0, 372, 368), ...Q(-4, 4, 12, 74, 384, 374), px: 16, py: 4, pz: -6, yaw: 418, twist: 46, pitch: -6, bend: -10, side: 4, faceTurn: 364, faceUp: 12, ...H(8, 23, 67, 516, 30, 30, 40) }),
  key(16, E3),
  key(19.5, { ...L(23, 4, 1.5, 0, 370, 372), ...Q(-15, -4, 0, 14, 320, 330), px: 3, pz: -5, yaw: 354, twist: 4, pitch: 2, bend: 4, side: 0, faceTurn: 362, faceUp: 4, ...H(20, 0, 62, 532, 58, 20, 20) }),
  key(23, turned({}, 360), { wAz: 554 }),
]);
export const BLOWS: Record<string, Blow> = {
  tap1: { name: 'tap1', keys: one, n: 23, hit: 7, next: 15, spit: 1.6, top: [10, 6, 104], meet: [0, 0, 0] },
  tap2: { name: 'tap2', keys: two, n: 23, hit: 7, next: 15, spit: 2.2, top: [30, 0, 130], meet: [0, 0, 0] },
  tap3: { name: 'tap3', keys: three, n: 24, hit: 7, next: 16, spit: 3.0, top: [34, 0, 96], meet: [0, 0, 0] },
};
for (const b of Object.values(BLOWS)) b.meet = add(headOf(stateAt(b, b.hit).s), [6, 0, 0]);
BLOWS.tap2.from = BLOWS.tap1; BLOWS.tap3.from = BLOWS.tap2;
export function stateAt(b: Blow, f: number): { q: Posed; s: Skeleton } {
  const q = bonesAt(b.keys, REST, Math.max(0, f) * FR);
  return { q, s: solve(BODY, q) };
}
/** The turret before she strikes it: out of the machine's mouth, up, and down to where the wrench comes; null before it is spat out. */
export function turretAt(b: Blow, f: number): V3 | null {
  if (f < b.spit || f > b.hit + 0.01) return null;
  const a = packOf(stateAt(b, b.spit).s).mouth, u = (f - b.spit) / (b.hit - b.spit), k = 1 - (1 - u) ** 1.15;
  return add(mul(a, (1 - k) ** 2), add(mul(b.top, 2 * k * (1 - k)), mul(b.meet, k * k)));
}
/** How far her arms are asked to reach, as a share of their length (1: straight). */
export function reach(b: Blow, f: number): [number, number] {
  const { s } = stateAt(b, f), A = BODY.upperArm + BODY.foreArm, w = add(s.handR, mul(s.point, GRIP2)), q = stateAt(b, f).q;
  return [len(sub([q.rhx, q.rhy, q.rhz], s.shoulderR)) / A, len(sub(w, s.shoulderL)) / A];
}
void cross; void dot; void lerp3; void norm;
