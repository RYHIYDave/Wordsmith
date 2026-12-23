// THE CURSED GUARDS OF THE OASIS TOWN (medium, in fours): the town's old guard still walks its rounds, and there is NOBODY IN THE ARMOUR.
// A pointed helmet with a curtain of mail hung all round from its brim; a coat of brass scales to the knee, an oxblood sash; a round
// shield, a spear half as long again as he is. Where a neck, an elbow, a knee would show there is smoke, and behind the mail a dull ember.
// No face, no eyes, no hands but gauntlets. BY OUTLINE: the spike, the disc, the long line of the spear.
import type { Ramp } from './kit';
import { ENEMY_RIM } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';
import { D, Fig, TAU, dot3, hash, jointsOf, lerp3, mod, offRod, shadeOf } from './desert_kit';
import type { Canvas, Frame, Joints, ManPose } from './desert_kit';
import { FIRE, IRON, OXBLOOD, WOOD, grain, loose, sized, smoke, thicken } from './town_kit';
import type { Tongue } from './town_kit';

export const GD_CANVAS: Canvas = { w: 340, h: 280, ax: 160, ay: 190 };
const SCALE: Ramp = ['#2a120e', '#663a18', '#ac7424', '#e2ac40', '#ffec9c'];
const VOID: Ramp = ['#08040a', '#120a14', '#1e1220', '#2c1c2c', '#3c2838'];
const F: Frame = { hipU: 29, hipOut: 4.2, thigh: 15, shin: 14.4, waist: [0, 0, 33.5], shoulder: [0, 9.4, 47.5], neck: [0.6, 0, 50], armUp: 12.6, armFore: 12.6 };

export interface GdPose extends ManPose {
  /** The spear's way from his right fist, and how much of it lies behind the fist (of its 92). */
  spear: V3;
  butt: number;
  /** Which way his shield faces. */
  shield: V3;
  /** Where what hangs off him blows to. */
  wind: V3;
  /** The ember in him (1 as it glows at rest); his clock (seconds). */
  ember: number;
  t: number;
}
/** ON HIS ROUND, AT A HALT: straight, the spear grounded by his foot, the shield before his left side. */
export const GD_STAND: GdPose = {
  hip: [0, 0, -0.8], hips: [0, 0, -8], chest: [3, 0, -4], head: [2, 0, 8],
  handR: [8, -19, 37], handL: [11, 13, 35], footR: [-2.5, -6, 2.8], footL: [4, 5, 2.8], outR: -26, outL: 12,
  elbowR: [-0.7, -0.8, -0.4], elbowL: [-0.6, 0.8, -0.4],
  spear: norm([0.02, -0.13, 1]), butt: 35, shield: norm([1, 0.34, 0.08]), wind: [-0.3, 0.1, 0], ember: 2.4, t: 0,
};
/** THE THRUST, AT FULL LENGTH: a stride as long as his legs go, his back leg one line with the spear, his shoulder behind it, the shield
 *  driven forward edge to edge with the next man's, the point far past it, over the notch between the two. */
export const GD_THRUST: GdPose = {
  hip: [12, 0, -10.5], hips: [20, 0, 22], chest: [20, 0, 26], head: [-20, 0, -44],
  handR: [40, -8.5, 45], handL: [28, 11, 29], footR: [-19, -7, 3.6], footL: [31, 5, 2.8], toeR: 46, outR: -28, outL: 4,
  elbowR: [-0.2, -0.8, 0.7], elbowL: [-0.4, 0.9, -0.5],
  spear: norm([1, 0.02, -0.12]), butt: 30, shield: norm([1, 0.06, 0.05]), wind: [-1.2, 0, 0.5], ember: 3, t: 0.2,
};
/** (it was built a size smaller than it stands) */
const BIG = 1.1;
export const gdJoints = (Q: GdPose): Joints => jointsOf(F, Q);
/** His spear's point, and the middle of his chest. */
export const gdPoint = (Q: GdPose): V3 => mul(add(gdJoints(Q).arm.R.fist, mul(norm(Q.spear), 92 - Q.butt)), BIG);
export const gdChest = (Q: GdPose): V3 => mul(gdJoints(Q).chest.to([0, 0, 42]), BIG);

export function guard(yaw: number, pose: Partial<GdPose> = {}, C: Canvas = GD_CANVAS): Drawn {
  const Q = { ...GD_STAND, ...pose };
  const g = new Fig(yaw);
  g.whole = sized(BIG);
  const J = gdJoints(Q);
  /** SCALES: rows that overlap, each scale round at its foot, a dark line under it, dull ones and lost ones among them. */
  const scales = (r: Ramp, u: number, a: number, tone: number, size = 2.7): string | null => {
    const row = Math.floor(u / size);
    const v = u / size - row;
    const c = a / (size * 0.92) + (row % 2) * 0.5;
    const w = c - Math.floor(c) - 0.5;
    const n = hash(Math.floor(c), row, 12);
    if (n < 0.035) return VOID[1];
    if (v < 0.24 + w * w * 1.5) return shadeOf(r, tone - 1.7);
    return n > 0.86 ? shadeOf(r, tone - 0.9) : v > 0.72 && n < 0.3 ? shadeOf(r, tone + 0.8) : null;
  };
  const coat = g.sc.mat({ ramp: SCALE, crease: 0.4, paint: (h: Hit) => {
    const S = h.prim.tag === 'chest' ? J.chest : J.hips;
    const q = S.back(g.own(h));
    return scales(SCALE, q[2], Math.atan2(q[1], q[0]) * 7.2, h.tone);
  } });
  const hang = g.sc.mat({ ramp: SCALE, crease: 0.4, paint: (h: Hit) => { const q = J.hips.back(g.own(h)); return scales(SCALE, q[2], Math.atan2(q[1], q[0]) * 9, h.tone, 2.9); } });
  const plate = g.sc.mat({ ramp: SCALE, crease: 0.3 });
  const steel = g.sc.mat({ ramp: IRON, crease: 0.2 });
  const cloth = g.sc.mat({ ramp: OXBLOOD });
  const wood = g.sc.mat({ ramp: WOOD, crease: 0 });
  const nothing = g.sc.mat({ ramp: VOID, crease: 0.1, paint: (h: Hit) => (grain(h.p[0] * 0.5 + h.p[1] * 0.5, h.p[2] * 0.5 - Q.t * 4, 4) > 0.72 ? VOID[4] : null) });
  const glove = g.sc.mat({ ramp: IRON });
  const H = J.head;
  /** THE MAIL: rings in rows; where he should have a face the ember is seen through them, dull, brightest in its middle. */
  const mail = g.sc.mat({ ramp: IRON, crease: 0.25, paint: (h: Hit) => {
    const q = H.back(g.own(h));
    const a = Math.atan2(q[1], q[0]);
    const row = Math.floor(q[2] / 1.35);
    const ring = mod(a * 6 + (row % 2) * 0.5, 1) < 0.5;
    const e = (1 - Math.hypot(a * 1.15, (q[2] - 54.2) / 4.6)) * Q.ember;
    if (!ring && e > 0.05) return FIRE[e > 1.1 ? 4 : e > 0.6 ? 3 : e > 0.28 ? 2 : 1];
    return ring ? null : shadeOf(IRON, h.tone - 1.8);
  } });

  // HIS LEGS: greaves and shoes of plate with smoke for a knee
  for (const s of ['R', 'L'] as const) {
    const L = J.leg[s];
    const low = lerp3(L.knee, L.ankle, 0.2);
    g.cone(nothing, 'leg' + s, L.hip, L.knee, 3.6, 2.7, 1);
    g.cone(nothing, 'leg' + s, L.knee, low, 2.7, 2.4, 1);
    g.cone(steel, 'greave' + s, low, L.ankle, 3.5, 2.5, 0.5);
    g.cone(plate, 'cop' + s, add(L.knee, [0.6, 0, 1.2]), add(L.knee, [1.4, 0, -1]), 3.1, 2.4, 0.4);
    const a = L.out * D;
    const t = L.toe * D;
    const fx: V3 = [Math.cos(a) * Math.cos(t), Math.sin(a) * Math.cos(t), -Math.sin(t)];
    const heel = add(L.ankle, add(mul(fx, -1.4), [0, 0, -0.6]));
    g.cone(steel, 'foot' + s, heel, add(heel, mul(fx, 7.4)), 2.4, 1.7, 0.6);
    g.cone(steel, 'foot' + s, add(heel, mul(fx, 7.4)), add(add(heel, mul(fx, 9.4)), [0, 0, 0.8]), 1.6, 0.6, 0.5);
  }
  // HIS COAT: scales over chest and belly, and in broad panels to the knee, oxblood under them
  g.ell(coat, 'body', [0, 0, 30.5], [6.0, 7.2, 5], 1.6, 'hips', J.hips);
  g.cone(coat, 'body', [0, 0, 33], [0, 0, 38.5], 5.8, 6.8, 1.6, 'chest', J.waist);
  g.ell(coat, 'body', [0, 0, 43], [6.6, 8.8, 6.6], 2, 'chest', J.chest);
  const c0 = J.hips.to([0, 0, 31]);
  const panel = (m: number, piece: string, i: number, n: number, r: number, hem: number, long: number, thick: number, wide: number): void => {
    const a = ((i + 0.5) / n) * TAU;
    const w = J.hips.way([Math.cos(a), Math.sin(a), 0]);
    const out = norm([w[0], w[1], 0]);
    const across: V3 = [-out[1], out[0], 0];
    const pts: V3[] = [];
    const wd: number[] = [];
    for (let j = 0; j < 5; j++) {
      const k = j / 4;
      let p = add(add(c0, mul(out, r + (hem - r) * k)), add([0, 0, -long * k], mul(Q.wind, k * k * long * 0.4)));
      for (let q = 0; q < 3; q++) for (const s of ['R', 'L'] as const) { const L = J.leg[s]; for (const [A, B, R] of [[L.hip, L.knee, 6.4], [L.knee, L.ankle, 5.6]] as const) { const f = offRod(p, A, B); if (f.d < R) p = add(p, mul(norm(add(f.out, mul(out, 0.8))), R - f.d)); } }
      pts.push(p);
      wd.push(((r + (hem - r) * k) * TAU / n) * wide);
    }
    g.strip(m, piece + (i % 2), pts, wd, across, thick, m === cloth ? 3.5 : 0, 'skirt');
  };
  for (let i = 0; i < 8; i++) panel(cloth, 'under', i, 8, 5.4, 9.2, 21, 0.5, 1.1);
  for (let i = 0; i < 7; i++) panel(hang, 'tasset', i, 7, 6.6, 10, 15, 1.0, 1.02);
  g.ell(cloth, 'sash', [0, 0, 32.4], [6.9, 8.1, 1.9], 0.4, undefined, J.hips);
  g.ell(plate, 'buckle', [6.6, 0, 32.4], [1.2, 2.4, 2.1], 0.2, undefined, J.hips);
  // (what is left of a cloak, from his shoulders to his belt: from behind it is what parts one man of the four from the next)
  const lat = J.chest.way([0, 1, 0]);
  const cw = norm(add([-0.3, 0, -1], Q.wind));
  for (const [y, long] of [[-5.6, 21], [0, 26], [5.6, 19]] as const) loose(g, cloth, 'cloak' + (y ? 1 : 0), J.chest.to([-7.4, y, 48]), cw, long, 7.4, lat, 1.6, 6, y + Q.t * 5);
  // HIS ARMS: a shoulder of three lames, smoke, a bracer, a gauntlet
  for (const s of ['R', 'L'] as const) {
    const y = s === 'L' ? 1 : -1;
    const { top, elbow, fist } = J.arm[s];
    const wrist = add(fist, mul(norm(sub(elbow, fist)), 2.9));
    g.cone(nothing, 'arm' + s, top, elbow, 3.0, 2.4, 1);
    g.cone(nothing, 'arm' + s, elbow, wrist, 2.4, 1.8, 1);
    const dn = norm(sub(elbow, top));
    const out = J.chest.way([0, y, 0.35]);
    for (let i = 0; i < 3; i++) g.ellOn(plate, 'lame' + s + i, add(add(top, mul(dn, i * 2.7 - 0.6)), mul(out, 0.8 - i * 0.2)), mul(dn, 2.3), mul(norm(cross(dn, out), [1, 0, 0]), 5.4 - i * 0.7), mul(out, 4.5 - i * 0.6), 0.3);
    g.cone(steel, 'brace' + s, lerp3(elbow, wrist, 0.22), wrist, 3.1, 2.3, 0.4);
    if (s === 'R') g.hand(glove, 'hand' + s, wrist, fist, Q.spear, 1.02);
    else g.hand(glove, 'hand' + s, wrist, fist, norm(cross(Q.shield, [0, 0.3, 1])), 0.95, 0.5);
  }
  // THE SPEAR: ash wood, a brass collar, a tassel, a long leaf of a blade
  {
    const d = norm(Q.spear);
    const f = J.arm.R.fist;
    const at = (n: number): V3 => add(f, mul(d, n - Q.butt));
    g.cone(wood, 'haft', at(1), at(76), 1.0, 0.9, 0.1);
    g.cone(plate, 'butt', at(0), at(4), 0.5, 1.4, 0.1);
    g.cone(plate, 'collar', at(73), at(78), 1.7, 1.1, 0.1);
    const e = norm(cross(d, Math.abs(d[2]) > 0.8 ? [0.5, 1, 0] : [0, 0, 1]));
    const e2 = Math.abs(d[2]) > 0.8 ? e : norm(cross(e, d));
    const e3 = norm(cross(d, e2));
    for (const s of [1, -1]) for (const x of [e2, e3]) g.tri(steel, 'blade', at(77.5), add(at(82), mul(x, s * 3.3)), at(94), 0.7, 0.1);
    const tw = norm(add(Q.wind, [0, 0, -1.1]));
    for (const s of [0, 1, 2]) g.cone(cloth, 'tassel', at(73.4), add(at(72.6), add(mul(tw, 7 - s), mul(e, (s - 1) * 1.6))), 1.4, 0.6, 0.4);
  }
  // THE SHIELD: a round of oxblood hide on wood, a brass rim, a boss, eight brass rays, scorched and notched
  {
    const n = norm(Q.shield);
    const x = norm(cross([0, 0, 1], n));
    const u = cross(n, x);
    const c = add(J.arm.L.fist, mul(n, 4.2));
    const face = g.sc.mat({ ramp: OXBLOOD, crease: 0.15, shade: -0.16, paint: (h: Hit) => {
      const v = sub(g.own(h), c);
      const a = Math.atan2(dot3(v, u), dot3(v, x));
      const r = Math.hypot(dot3(v, u), dot3(v, x));
      if (dot3(v, n) < 0) return shadeOf(WOOD, h.tone - 1);
      const k = Math.abs(mod(a / (TAU / 8) + 0.5, 1) - 0.5);
      if (r > 4 && r < 11.6 && k < 0.34 * (1 - r / 12.4)) return shadeOf(SCALE, h.tone + (k < 0.04 ? 0 : -0.4));
      if (grain(v[0] + v[1] + 40, v[2] * 1.1 + 40, 31) > 0.86) return OXBLOOD[0];
      return r > 10.2 && r < 11.2 ? OXBLOOD[1] : null;
    } });
    g.ellOn(face, 'shield', c, mul(x, 13), mul(u, 13), mul(n, 2.2), 0.1);
    for (let i = 0; i < 20; i++) { const p = (k: number): V3 => add(c, add(mul(x, 13 * Math.cos((k / 20) * TAU)), mul(u, 13 * Math.sin((k / 20) * TAU)))); g.cone(plate, 'rim', p(i), p(i + 1), 1.35, 1.35, 0.1); }
    g.ellOn(plate, 'boss', add(c, mul(n, 2.2)), mul(x, 3.7), mul(u, 3.7), mul(n, 3.0), 0.1);
    g.cone(steel, 'spike', add(c, mul(n, 4)), add(c, mul(n, 9)), 1.3, 0.3, 0.1);
  }
  // HIS HELMET: a tall fluted cone with a spike, a brow band, the mail hung all round it
  g.cone(nothing, 'neck', [0, 0, 48], [0.6, 0, 56], 4.4, 4.6, 0.6, undefined, H);
  g.cone(mail, 'mail', [0.4, 0, 48.4], [0.8, 0, 56.4], 7.6, 5.7, 0.4, undefined, H);
  const helm = g.sc.mat({ ramp: SCALE, crease: 0.2, paint: (h: Hit) => { const q = H.back(g.own(h)); const a = Math.atan2(q[1], q[0] - 0.8); return q[2] > 60.6 && mod(a * 2.2 + 0.2, 1) < 0.16 ? shadeOf(SCALE, h.tone - 1.4) : null; } });
  g.ell(helm, 'helm', [0.8, 0, 58.6], [6.6, 6.5, 4.6], 0.6, undefined, H);
  g.cone(helm, 'helm', [0.8, 0, 60], [0.4, 0, 69], 5.4, 1.4, 1.6, undefined, H);
  g.ell(steel, 'band', [0.8, 0, 57.9], [7.2, 7.1, 1.5], 0.2, undefined, H);
  g.cone(steel, 'finial', [0.4, 0, 69], [0.2, 0, 77], 1.3, 0.35, 0.2, undefined, H);
  g.cone(steel, 'nasal', [7.6, 0, 59], [7.8, 0, 53.4], 0.95, 0.7, 0.2, undefined, H);
  // (an oxblood tail of horsehair from the spike's foot)
  const tw = norm(add(Q.wind, [-0.25, 0, -0.7]));
  const r0 = H.to([-0.6, 0, 69.6]);
  const r1 = add(r0, add(mul(norm(Q.wind), 3), [0, 0, 1.6]));
  g.rod(cloth, 'tail', [r0, r1, add(r1, mul(tw, 7)), add(add(r1, mul(tw, 13)), [0, 0, -1])], [1.0, 1.7, 1.9, 0.5], 0.6);
  thicken(g, BIG);
  const d = draw(g.sc, 'front', C.ax, C.ay, C, undefined, ENEMY_RIM);
  // WHAT HE IS MADE OF, leaking from his neck, his elbows, his knees
  const w2 = Q.wind;
  const px = (v: V3, n: number): readonly [number, number] => { const a = d.st.at(g.W(v)); const b = d.st.at(g.W(add(v, mul(norm(add(w2, [0, 0, 0.9])), n)))); return [b[0] - a[0], b[1] - a[1]]; };
  const out: Tongue[] = [];
  const nk = H.to([-5.5, 0, 52]);
  out.push({ at: nk, way: px(nk, 25), w: 3.4, seed: 1 }, { at: H.to([-3, 4, 51]), way: px(nk, 18), w: 2.6, seed: 2 });
  for (const s of ['R', 'L'] as const) out.push({ at: J.arm[s].elbow, way: px(J.arm[s].elbow, 14), w: 2.2, seed: 3 }, { at: J.leg[s].knee, way: px(J.leg[s].knee, 11), w: 2.2, seed: 5 });
  smoke(d, g, out, Q.t, ['#2a1a30', '#4a3450', '#6e5470'], 0.5);
  return d;
}
