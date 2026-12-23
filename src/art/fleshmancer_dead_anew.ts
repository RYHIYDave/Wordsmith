// HIS THREE DEAD IN THE ENTRANCE, THEIR BONES THE PRISON'S NEW ONES (art/dead_bones.ts; behind DEAD_ANEW, off: godot/scripts/act1/dead2.gd). The
// scene and its moments are art/fleshmancer_bones.ts's own: each bone hangs, drops, kneels and rises where `bonesNow` has it, and ends in the first
// picture of the new skeleton's own stand. Under their robes they are as they were (`paintDead`). Baked by tools/fleshmancer_dead_anew_bake.ts.
import { Px } from '../engine/px';
import type { Light } from '../engine/px';
import { CULT_CANVAS, REST_OF, paintCult } from './cult_anew';
import type { CuPose } from './cult_anew';
import { HOW, LONG, STAND, build, flat, solve } from './dead_bones';
import type { Look, Pose } from './dead_bones';
import { CLIPS } from './dead_moves';
import { D, M, PALETTE, RAMPS, Solid, add, clamp, mix3, mul, norm, paint, sub } from './dead_solid';
import type { V3 } from './dead_solid';
import { DEAD_CANVAS, DROP, GRABS, LAST_RAG, QUIET, STANDS_DEG, TORN, TURNS, TURN_GAP, UP, bonesNow, robedNow } from './fleshmancer_bones';
import type { Skeleton } from './skeleton';

/** Which of the skeleton's looks each is: none with the helm, that no hood would have hidden. */
export const LOOKS: readonly (0 | 1 | 2)[] = [0, 2, 0];
const APART = GRABS(1) - GRABS(0);
const lin = (t: number, a: number, b: number): number => clamp((t - a) / (b - a));
const smooth = (k: number): number => k * k * (3 - 2 * k);
/** The colours of the prison's dead, their teal the violet of the robe. */
const hexes = (s: string): readonly [number, number, number, number] => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16), 255];
const ROBE = ['#150a2a', LAST_RAG[0], '#40206a', '#59318e', '#6e4498', '#8f62bd', '#b48ad8'].map(hexes);
export const ROBED_PALETTE = PALETTE.map((c, i) => (i >= 2 + M.Teal * 7 && i < 2 + M.Teal * 7 + RAMPS[M.Teal].length ? ROBE[i - 2 - M.Teal * 7] : c));

/** How much longer the new bones are than the scene's: from the floor to the hip. */
const K = (LONG.hipU + STAND.hip[2]) / 21.5;
/** Lean forward, roll to the left, turn to the left of a place turned `x`, `y`, `z` (dead_solid.ts `turned`, the other way about), on one turned `on`. */
type Rot = readonly [V3, V3, V3];
const inside = (on: Rot, v: V3): V3 => [0, 1, 2].map((i) => on[i][0] * v[0] + on[i][1] * v[1] + on[i][2] * v[2]) as unknown as V3;
function leans(on: Rot, r: Rot): V3 {
  const [x, y, z] = r.map((v) => inside(on, v));
  return [Math.atan2(-x[2], z[2]) / D, Math.asin(clamp(-y[2], -1, 1)) / D, Math.atan2(-y[0], y[1]) / D];
}
const ID: Rot = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
/** The new skeleton's pose of what the scene's has. */
function said(s: Skeleton, armed: boolean): Pose {
  const hips = s.hips as unknown as Rot, chest = s.chest as unknown as Rot, face = s.face as unknown as Rot;
  const p = (v: V3): V3 => mul(v, K), mid = (a: V3, b: V3, c: V3): V3 => norm(sub(b, mul(add(a, c), 0.5)), [-1, 0, 0]);
  const toe = (h: V3, t: V3): number => Math.atan2(h[2] - t[2], Math.hypot(t[0] - h[0], t[1] - h[1])) / D, out = (h: V3, t: V3): number => Math.atan2(t[1] - h[1], t[0] - h[0]) / D;
  const w = armed ? norm(s.point) : STAND.sword;
  return {
    ...STAND, hip: sub(p(s.pelvis), [0, 0, LONG.hipU]), hips: leans(ID, hips), chest: leans(hips, chest), head: add(leans(chest, face), [-20, 0, 0]),
    handR: p(s.handR), handL: p(s.handL), footR: p(s.ankleR), footL: p(s.ankleL), toeR: toe(s.heelR, s.toeR), toeL: toe(s.heelL, s.toeL), outR: out(s.heelR, s.toeR), outL: out(s.heelL, s.toeL),
    elbowR: mid(s.shoulderR, s.elbowR, s.handR), elbowL: mid(s.shoulderL, s.elbowL, s.handL), kneeR: mid(s.hipR, s.kneeR, s.ankleR), kneeL: mid(s.hipL, s.kneeL, s.ankleL),
    sword: w, edge: flat(w), has: armed ? 1 : 0,
  };
}
function mixed(a: Pose, b: Pose, k: number): Pose {
  const o = { ...a } as unknown as Record<string, unknown>, q = b as unknown as Record<string, unknown>;
  for (const f of Object.keys(o)) {
    const u = o[f], v = q[f];
    if (f === 'has') continue;
    if (Array.isArray(u)) o[f] = f === 'sword' || f === 'edge' ? norm(mix3(u as unknown as V3, v as V3, k)) : u.map((n, i) => n + ((v as number[])[i] - n) * k);
    else if (typeof u === 'number') o[f] = u + ((v as number) - u) * k;
  }
  return o as unknown as Pose;
}
/** One's bones, `t` seconds into the scene, `to` the way it is turned at last. */
export function poseNow(i: number, t: number, to: number): { P: Pose; deg: number } {
  const b = bonesNow(i, t, to), d = DROP + APART * i, armed = t >= GRABS(i) - 1e-6, a = TURNS + TURN_GAP * i;
  let P = said(b.s, armed), deg = b.deg;
  const S0 = CLIPS.skeleton.idle.pose!(0), low: Pose = { ...S0, head: [-6, 4, 0], jaw: 4 };
  // (up off its knee into its own stand; the skull hanging till it is turned)
  const up = smooth(lin(t, d + 0.55, UP + 0.08 + 0.05 * i));
  if (up > 0) P = mixed(P, low, up);
  if (t >= a) {
    // THE SKULL TURNS, and what is under it after: overshot, and back
    const head = smooth(lin(t, a, a + 0.17)), body = smooth(lin(t, a + 0.13, a + 0.42)), over = Math.sin(lin(t, a + 0.1, a + 0.36) * Math.PI);
    const turn = to - STANDS_DEG;
    P = mixed(low, S0, smooth(lin(t, a, a + 0.24)));
    deg = STANDS_DEG + turn * body;
    P = { ...P, head: [P.head[0], P.head[1] + 8 * over, P.head[2] + turn * (head - body) * 1.02 + 9 * over * Math.sign(turn)], jaw: P.jaw + 30 * over, glow: 1 + over };
  }
  // the jaw: knocked open as it is torn and as it lands, chattering as it shakes; the ribs thrown wide by the pull
  const f = Math.round((t - d) * 30), shake = lin(t, d + 0.42, d + 0.5) * (1 - lin(t, UP - 0.12, UP + 0.06)), torn = lin(t, TORN - 0.1, TORN) * (1 - lin(t, TORN + 0.3, QUIET - 0.2)), land = t >= d + 0.2 ? Math.exp(-(t - d - 0.2) * 9) : 0;
  P.jaw = clamp(P.jaw + 34 * torn + 30 * land + shake * (f & 2 ? 26 : 0), 0, 56);
  P.open = clamp(0.85 * torn + 0.5 * land + 0.22 * shake * (f & 1));
  // (no light in a socket till it is on its feet: then it comes)
  P.glow *= smooth(lin(t, UP - 0.25 + 0.08 * i, UP + 0.1 + 0.08 * i));
  P.wind = add(add([0, 0, 0], [-0.9, 0.2, 0.5], torn), [0, 0, 0.5], land);
  return { P, deg };
}
/** THEM IN THEIR ROBES, out of the cult painted anew (art/cult_anew.ts; behind CULT_ANEW): a woman, an old man whose cowl has fallen from his head, a
 * huge one; as `robedNow` has each lie, be dragged up, hang and be torn at. */
export function paintRobed(i: number, t: number): { px: Px } {
  const at = (u: number): ReturnType<typeof robedNow> => robedNow(i, Math.max(0, u)), r = at(t), was = at(t - 1 / 30), s = r.s, k = 25 / 23.6;
  const hips = s.hips as unknown as Rot, chest = s.chest as unknown as Rot, face = s.face as unknown as Rot, p = (v: V3): V3 => mul(v, k);
  const mid = (a: V3, b: V3, c: V3, or: V3): V3 => norm(sub(b, mul(add(a, c), 0.5)), or);
  const go = mul(sub(s.pelvis, was.s.pelvis), 30 * 0.035), rest = REST_OF.cultist, down = leans(hips, chest);
  const Q: CuPose = {
    ...rest, hip: sub(p(s.pelvis), [0, 0, 25]), hips: leans(ID, hips), chest: down, head: add(leans(chest, face), [-6, 0, 0]),
    handR: p(s.handR), handL: p(s.handL), footR: p(s.ankleR), footL: p(s.ankleL), toeR: 30, toeL: 30,
    elbowR: mid(s.shoulderR, s.elbowR, s.handR, [-0.6, -0.6, -0.7]), elbowL: mid(s.shoulderL, s.elbowL, s.handL, [-0.6, 0.6, -0.7]), kneeR: mid(s.hipR, s.kneeR, s.ankleR, [1, -0.3, 0]), kneeL: mid(s.hipL, s.kneeL, s.ankleL, [1, 0.3, 0]),
    fire: 0, eyes: 0, palmL: 0.8, palmR: 0.8, cowl: i === 1 ? 1 : 0, trail: [clamp(-go[0], -9, 9), clamp(-go[1], -9, 9), 0], lift: clamp(-go[2], 0, 6), dead: 1,
  };
  const C = CULT_CANVAS, d = paintCult('cultist', i, 45 + r.deg, Q, C).px, { w, h, ax, ay } = DEAD_CANVAS, px = new Px(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = x - ax + C.ax, Y = y - ay + C.ay;
    if (X >= 0 && Y >= 0 && X < C.w && Y < C.h) px.d.set(d.d.subarray((Y * C.w + X) * 4, (Y * C.w + X) * 4 + 4), (y * w + x) * 4);
  }
  return { px };
}
/** The whole turned on the floor. */
function about(o: Solid, deg: number): Solid {
  const c = Math.cos(deg * D), s = Math.sin(deg * D), r = (v: V3): V3 => [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
  for (const t of o.tris) { t.p = t.p.map(r) as [V3, V3, V3]; t.n = r(t.n); }
  for (const m of o.marks) m.p = r(m.p);
  o.lamps = o.lamps.map(r);
  return o;
}
/** (nothing of it under the floor: raised by what else would be) */
function raised(P: Pose): Pose {
  const F = solve(P, 'skeleton'), low = Math.min(F.shinR.o[2] - 1.4, F.shinL.o[2] - 1.4, F.footR.o[2] - 1.2, F.footL.o[2] - 1.2);
  return low < 0 ? { ...P, hip: add(P.hip, [0, 0, -low]), footR: add(P.footR, [0, 0, -Math.min(0, F.footR.o[2] - 2)]), footL: add(P.footL, [0, 0, -Math.min(0, F.footL.o[2] - 2)]) } : P;
}
export interface DeadPic { px: Px; lights: Light[]; ax: number; ay: number }
function laid(o: Solid, lit: boolean, rim = true): DeadPic {
  const { w, h, ax, ay } = DEAD_CANVAS, px = new Px(w, h), p = paint(o, 0, rim), lights: Light[] = [];
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const c = p.d[y * p.w + x], X = x + p.x + ax, Y = y + p.y + ay;
    if (c && X >= 0 && Y >= 0 && X < w && Y < h) px.d.set(ROBED_PALETTE[c], (Y * w + X) * 4);
  }
  if (lit) for (const [x, y, r] of p.eyes ?? []) lights.push({ x: x + ax, y: y + ay, r: r * 1.6, color: '#ff4f8a', a: 0.3 });
  return { px, lights, ax, ay };
}
const look = (i: number): Look => ({ who: 'skeleton', n: LOOKS[i] });
export function paintBones(i: number, t: number, to: number, rim = true): DeadPic {
  const { P: p, deg } = poseNow(i, t, to), P = raised(p);
  return laid(about(build(solve(P, 'skeleton'), look(i), HOW(P)), deg), P.glow > 0.4, rim);
}
/** ITS BLADE, lying where it will kneel. */
export function paintItsBlade(i: number): DeadPic {
  const { P: p, deg } = poseNow(i, GRABS(i), 0), P = raised(p);
  return laid(about(build(solve(P, 'skeleton'), look(i), HOW(P, { only: ['arms'] })), deg), false);
}
