// THE CANNONEER'S FEET AND ANKLES: the Brawler's (brawler_feet.ts, art/first-brawler-whole 4fd0b5acd), on this one's measures; cannoneer_bones.ts does it last of all to his joints.
// It bends at ONE place, the ankle, and no further than an ankle does: toes up at most 20 degrees off square to the shin, pointed at most 50.
//   ON THE FLOOR the ball stays where the pose has it. The foot lies flat, heel and ball down; where the shin leans further over it than an ankle gives, or the leg reaches back, the heel comes up and
//     he stands on the ball, the toes along the floor (brawler.ts paints them so). The ankle goes where that puts it, and the knee after it, over the toes.
//   IN THE AIR the ankle stays where the pose has it (so the blow is the blow it was) and the foot is turned on it till it is within its reach. A blow may say how it is held (`Held`): pointed along the
//     shin where the shin strikes, square to it where the sole or the heel leads.
// `trued` is the last thing done to his joints, after he is turned or tipped over; done twice it changes nothing more.
import { add, cross, dot, mul, norm, sub } from '../skeleton';
import type { Skeleton, V3 } from '../skeleton';
/** (his build: cannoneer_bones.ts gives it, which has need of this file) */
let B = { thigh: 1, shank: 1, heel: 1, ball: 1, ankle: 1 };
export const builtAs = (b: typeof B): void => { B = b; };

/** How far the foot stands off the shin, degrees: 90 square to it. */
export const LEAST = 70, MOST = 140;
/** the heel no higher than this on the ball, degrees */
const TIPTOE = 56;
/** How a foot in the air is held: from picture, to picture, degrees off the shin. */
export type Held = { L?: readonly (readonly [number, number, number])[]; R?: readonly (readonly [number, number, number])[] };
const D = Math.PI / 180, clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const len = (v: V3): number => Math.hypot(v[0], v[1], v[2]), deg = (a: V3, b: V3): number => Math.acos(clamp(dot(a, b), -1, 1)) / D;
/** `v` without what of it goes along `d`. */
const off = (v: V3, d: V3): V3 => sub(v, mul(d, dot(v, d)));
const mix = (a: V3, b: V3, k: number): V3 => add(mul(a, 1 - k), mul(b, k));
/** `v` turned toward `to` till no more than `most` degrees are between them. */
function within(v: V3, to: V3, most: number): V3 {
  const a = deg(v, to);
  if (a <= most) return v;
  const p = off(v, to), q = len(p) < 1e-4 ? norm(off([0, 0, 1], to)) : norm(p);
  return add(mul(to, Math.cos(most * D)), mul(q, Math.sin(most * D)));
}
/** The knee between a hip and an ankle, on the side `pole` looks to; the ankle drawn in where the leg does not reach. */
function kneeOf(hip: V3, ankle: V3, pole: V3): { knee: V3; ankle: V3 } {
  const a = B.thigh, b = B.shank, v = sub(ankle, hip), far = clamp(len(v), 4, a + b - 0.15), d = norm(v), k = (a * a - b * b + far * far) / (2 * far), h = Math.sqrt(Math.max(0, a * a - k * k)), p = off(pole, d);
  return { knee: add(add(hip, mul(d, k)), mul(len(p) < 1e-3 ? norm(off([1, 0, 0], d)) : norm(p), h)), ankle: add(hip, mul(d, far)) };
}
interface Leg { knee: V3; ankle: V3; heel: V3; toe: V3 }
const footAt = (ankle: V3, ft: V3, up: V3): { heel: V3; toe: V3 } => ({ heel: add(ankle, add(mul(ft, -B.heel), mul(up, -B.ankle))), toe: add(ankle, add(mul(ft, B.ball), mul(up, -B.ankle))) });

function leg(hip: V3, was: Leg, held: number | null, how: number): Leg {
  const ft0 = norm(sub(was.toe, was.heel)), up0 = norm(sub(was.ankle, add(was.heel, mul(ft0, B.heel)))), line = norm(sub(was.ankle, hip)), bend = off(sub(was.knee, hip), line);
  const flatWay: V3 = [ft0[0], ft0[1], 0], w = len(flatWay) > 0.15 ? norm(flatWay) : norm([up0[0], up0[1], 0.001]);
  // (the knee looks where the toes do, as nearly as a hip lets it)
  const want = len(bend) > 1.5 ? norm(bend) : norm(off(w, line)), look = norm(off(w, line)), pole = len(off(w, line)) > 0.25 ? within(want, look, 48) : want;
  // --- in the air
  const A = kneeOf(hip, was.ankle, pole), sh = norm(sub(A.ankle, A.knee)), up = mul(sh, -1);
  const before = len(off(pole, sh)) > 0.1 ? norm(off(pole, sh)) : norm(off(ft0, sh));
  let p = len(off(ft0, sh)) > 0.12 ? norm(off(ft0, sh)) : before;
  p = norm(off(within(p, before, 42), sh));
  let a = clamp(deg(ft0, up), LEAST, MOST);
  if (held !== null) a += (held - a) * how;
  const ftA = add(mul(up, Math.cos(a * D)), mul(p, Math.sin(a * D))), side = norm(cross(p, up)), upA = norm(cross(ftA, side));
  const upOf = dot(upA, up) < 0 ? mul(upA, -1) : upA;
  let airAnkle = A.ankle;
  const fa = footAt(airAnkle, ftA, upOf), under = Math.min(fa.heel[2], fa.toe[2]);
  if (under < 0) airAnkle = add(airAnkle, [0, 0, -under]);
  // --- on the floor
  const g = clamp((3.6 - was.toe[2]) / 2.4) * clamp((up0[2] - 0.25) / 0.3) * clamp((3.0 + was.toe[2] * -0.0 - Math.max(0, was.toe[2] - was.heel[2])) / 2.0);
  if (g <= 0) { const k = kneeOf(hip, airAnkle, pole), f = footAt(k.ankle, ftA, upOf); return { knee: k.knee, ankle: k.ankle, ...f }; }
  const ball: V3 = [was.toe[0], was.toe[1], Math.max(0, was.toe[2]) * (g > 0.99 ? 0 : 1)];
  const tip0 = Math.asin(clamp(-ft0[2], -1, 1)) / D, tip = tip0 <= 10 ? 0 : tip0 < 30 ? (tip0 - 10) * 1.5 : Math.min(TIPTOE, tip0);
  // (the way his knee bends, along the floor: a foot that stands turns on its ball toward it where he turns over it)
  const kneeWay: V3 = [bend[0], bend[1], 0], to = len(bend) > 3 && len(kneeWay) > 1.5 ? norm(kneeWay) : w, apart = deg(w, to), sgn = w[0] * to[1] - w[1] * to[0] < 0 ? -1 : 1;
  const on = (t: number, y: number, x = 0): { ft: V3; up: V3; ankle: V3; k: { knee: V3; ankle: V3 }; cost: number } => {
    const c = Math.cos(t * D), n = Math.sin(t * D), yc = Math.cos(y * sgn * D), yn = Math.sin(y * sgn * D), v: V3 = [w[0] * yc - w[1] * yn, w[0] * yn + w[1] * yc, 0], ft: V3 = [v[0] * c, v[1] * c, -n], u: V3 = [v[0] * n, v[1] * n, c];
    const ankle = add(add(ball, mul(v, x)), add(mul(ft, -B.ball), mul(u, B.ankle))), l2 = norm(sub(ankle, hip)), lk = off(v, l2), k = kneeOf(hip, ankle, len(lk) > 0.25 ? within(len(bend) > 1.5 ? norm(off(bend, l2)) : norm(lk), norm(lk), 46) : pole), s = deg(ft, norm(sub(k.knee, k.ankle)));
    return { ft, up: u, ankle, k, cost: Math.abs(t - tip) * 0.25 + y * 0.1 + Math.abs(x) * 1.1 + 0.3 * Math.max(0, apart - y - 46) + 4 * Math.max(0, LEAST + 1 - s, s - MOST + 1) + 12 * len(sub(k.ankle, ankle)) };
  };
  // (and where he sits so deep over it that no ankle would give, it stands so much further out under his knee)
  let best = on(tip, 0), at = tip, yaw = 0, out = 0;
  const tried = (t: number, y: number, x: number): void => { const o = on(t, y, x); if (o.cost < best.cost - 1e-6) { best = o; at = t; yaw = y; out = x; } };
  for (let y = 0; y <= apart; y += 10) for (let t = 0; t <= TIPTOE; t += 4) for (let x = 0; x <= 15; x += 3) tried(t, y, x);
  for (const q of [4, 2, 1, 0.5, 0.25, 0.25]) for (const [dt, dy, dx] of [[-q, 0, 0], [q, 0, 0], [0, -q * 2, 0], [0, q * 2, 0], [0, 0, -q * 0.5], [0, 0, q * 0.5]]) tried(clamp(at + dt, 0, TIPTOE), clamp(yaw + dy, 0, apart), clamp(out + dx, 0, 16));
  if (g > 0.99) return { knee: best.k.knee, ankle: best.k.ankle, ...footAt(best.k.ankle, best.ft, best.up) };
  // (coming down, or going up: between the two)
  const ankle = mix(airAnkle, best.k.ankle, g), k = kneeOf(hip, ankle, mix(pole, norm(off(sub(best.k.knee, hip), line)), g)), shin = norm(sub(k.knee, k.ankle)), ft1 = norm(mix(ftA, best.ft, g)), a1 = deg(ft1, shin), a2 = clamp(a1, LEAST, MOST);
  const ft = a1 === a2 ? ft1 : add(mul(shin, Math.cos(a2 * D)), mul(norm(off(ft1, shin)), Math.sin(a2 * D))), u = norm(off(mix(upOf, best.up, g), ft)), f = footAt(k.ankle, ft, u), dz: V3 = [0, 0, Math.max(0, -Math.min(f.heel[2], f.toe[2]))];
  return { knee: k.knee, ankle: add(k.ankle, dz), heel: add(f.heel, dz), toe: add(f.toe, dz) };
}
/** The way a foot is held at picture `f`, and how much of it (it comes on over three pictures and goes over five). */
function heldAt(list: Held['L'], f: number): [number | null, number] {
  for (const [a, b, d] of list ?? []) { const k = f < a ? 1 - (a - f) / 3 : f > b ? 1 - (f - b) / 5 : 1; if (k > 0) return [d, k * k * (3 - 2 * k)]; }
  return [null, 0];
}
/** His joints with his feet made true (above); `held`, at picture `f` of a blow. */
export function trued(s: Skeleton, held?: Held, f = 0): Skeleton {
  const l = leg(s.hipL, { knee: s.kneeL, ankle: s.ankleL, heel: s.heelL, toe: s.toeL }, ...heldAt(held?.L, f)), r = leg(s.hipR, { knee: s.kneeR, ankle: s.ankleR, heel: s.heelR, toe: s.toeR }, ...heldAt(held?.R, f));
  return { ...s, kneeL: l.knee, ankleL: l.ankle, heelL: l.heel, toeL: l.toe, kneeR: r.knee, ankleR: r.ankle, heelR: r.heel, toeR: r.toe };
}
/** What is measured of a foot: how far it stands off the shin (90 square), how far it looks to the side of where the shin's front does, how high its heel and its ball are. */
export function measured(s: Skeleton, L: boolean): { angle: number; aside: number; heel: number; ball: number; knee: number } {
  const hip = L ? s.hipL : s.hipR, kn = L ? s.kneeL : s.kneeR, an = L ? s.ankleL : s.ankleR, he = L ? s.heelL : s.heelR, to = L ? s.toeL : s.toeR, up = norm(sub(kn, an)), ft = norm(sub(to, he)), b = off(sub(kn, hip), norm(sub(an, hip))), p = off(ft, up), q = off(b, up);
  return { angle: deg(ft, up), aside: len(b) > 2 && len(p) > 0.1 ? deg(norm(p), norm(q)) : 0, heel: he[2], ball: to[2], knee: 180 - deg(norm(sub(hip, kn)), norm(sub(an, kn))) };
}
