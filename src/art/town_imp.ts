// THE FIRE IMPS OF THE OASIS TOWN (small, a swarm): born in the burning stalls. A LUMP OF CLINKER, not a devil: no horns, no tail, no fork.
// Knee-high to the hero: a head that is nearly all of it, split across by a furnace mouth from side to side with broken crust for its
// teeth, two slits burnt through above it; a pot of a belly, bandy legs with great flat feet, arms as long as it is tall. Its hair is a
// flame half as tall again as itself, that leans with every hop. They steal: one drags a lantern, one wears a copper bowl, one rides.
import type { Ramp } from './kit';
import { ENEMY_RIM } from './mkit';
import { add, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';
import { Fig, crack, dot3, jointsOf, seg, shadeOf } from './desert_kit';
import type { Canvas, Frame, Joints, ManPose } from './desert_kit';
import { BRASSY, COAL, EMBER, FIRE, SOOT, fire } from './town_kit';
import type { Tongue } from './town_kit';

export const IM_CANVAS: Canvas = { w: 220, h: 200, ax: 110, ay: 140 };
const COPPER: Ramp = ['#3a120e', '#7a2e1a', '#bc5a2c', '#ee9450', '#ffd89a'];
const F: Frame = { hipU: 8, hipOut: 3.2, thigh: 5.2, shin: 5, waist: [0, 0, 9.5], shoulder: [0.4, 5.4, 14.6], neck: [0.6, 0, 16], armUp: 7, armFore: 7.4 };

export interface ImPose extends ManPose {
  /** Its jaw dropped (0 to 1); its fire leaning (its own lengths, over its height), how tall it burns (1 as a rule), its clock (seconds). */
  gape: number;
  lean: V3;
  blaze: number;
  t: number;
  /** All of it off the floor, and turned over (degrees forward, to its left). */
  up: number;
  tip: readonly [number, number];
  /** What it has stolen: a lantern dragged by its ring, a copper bowl on its head. An ember in its right hand (0 none). */
  loot: 'none' | 'lantern' | 'bowl';
  ember: number;
  /** It runs alight: fire down its back and off its heels. */
  alight: number;
  look: number;
}
/** CROUCHED TO HOP: its seat between its heels, its knuckles near the floor, its head stuck out. */
export const IM_STAND: ImPose = {
  hip: [-1, 0, -2.2], hips: [14, 0, 0], chest: [20, 0, 0], head: [-56, 0, 8],
  handR: [8, -9.5, 5], handL: [6, 10, 8], footR: [-1.5, -5.2, 1.6], footL: [2, 5.2, 1.6], outR: -34, outL: 30, elbowR: [-0.7, -1, 0.3], elbowL: [-0.7, 1, 0.3],
  gape: 0.62, lean: [-0.35, 0, 1], blaze: 1, t: 0, up: 0, tip: [0, 0], loot: 'none', ember: 0, alight: 0, look: 0,
};
/** THE THROW, AS IT LETS GO: leapt off the floor with its whole body flung after its arm, one leg kicked out behind, its mouth wide. */
export const IM_THROW: ImPose = {
  ...IM_STAND, hip: [3, 0, 2], hips: [24, 0, 8], chest: [30, 0, 14], head: [-72, 0, -22],
  handR: [18, -11, 24], handL: [-10, 12, 19], footR: [-11, -5, 4], footL: [9, 5.5, 5], toeR: 60, toeL: -30, outR: -20, outL: 10, elbowR: [0, -0.8, 1], elbowL: [-0.6, 0.6, 0.6],
  gape: 1, lean: [-0.9, 0.1, 0.8], blaze: 1.3, up: 12, ember: 0,
};
/** RUNNING ALIGHT through the crowd: bent flat, both arms thrown back, its fire a comet's tail behind it. */
export const IM_RUN: ImPose = {
  ...IM_STAND, hip: [2, 0, 0], hips: [34, 0, 8], chest: [40, 0, -8], head: [-92, 0, 0],
  handR: [-10, -11, 17], handL: [-8, 12, 20], footR: [11, -3.6, 5], footL: [-10, 3.6, 6], toeR: -30, toeL: 70, outR: 0, outL: 0, elbowR: [-0.5, -0.8, 0.5], elbowL: [-0.5, 0.8, 0.5],
  gape: 1, lean: [-1.35, 0, 0.42], blaze: 1.75, up: 4, alight: 1,
};
/** HANGING ON another's back: its arms round that one's brow, its knees up. */
export const IM_RIDE: ImPose = { ...IM_STAND, hips: [10, 0, 0], chest: [16, 0, 0], head: [-42, 0, -10], handR: [9, -5, 8], handL: [3, 9.5, 23], footR: [6, -7, 2], footL: [6, 7, 2], elbowL: [0, 1, 0.4], gape: 0.9, lean: [-0.5, 0.1, 1] };

/** (it was built a size smaller than it stands) */
const BIG = 1.16;
const LOW = (Q: ImPose): ReturnType<typeof seg> => seg([0, 0, 9], Q.tip[0], Q.tip[1], 0, [0, 0, Q.up]);
export function imJoints(Q: ImPose): Joints { return jointsOf(F, Q); }
/** Its right fist and the middle of its body. */
export const imHand = (Q: ImPose): V3 => mul(LOW(Q).to(imJoints(Q).arm.R.fist), BIG);
export const imChest = (Q: ImPose): V3 => mul(LOW(Q).to(imJoints(Q).chest.to([0, 0, 13])), BIG);

/** One imp's solids into a figure, `on` what it stands or sits on; its fires, to be laid on once it is drawn. */
function build(g: Fig, Q: ImPose, by: V3, n: number): Tongue[] {
  const first = g.sc.prims.length;
  const J = imJoints(Q);
  const P = LOW(Q);
  const T = (p: V3): V3 => add(P.to(p), by);
  const own = (h: Hit): V3 => P.back(sub(g.own(h), by));
  const H = J.head;
  const crust = (tag: 'head' | 'body') => g.sc.mat({
    ramp: SOOT, crease: 0.4,
    paint: (h: Hit) => {
      const q = (tag === 'head' ? H : J.chest).back(own(h));
      const c = crack([q[0] + n * 7, q[1], q[2]], tag === 'head' ? 5.4 : 4.4);
      // (its crust in plates, the heat seen in the cracks: hottest low down in the belly and round the mouth)
      if (c < 0.34) return tag === 'head' ? SOOT[0] : (q[2] < 13 && q[0] > 2 ? EMBER[2] : SOOT[0]);
      return null;
    },
  });
  const skull = crust('head');
  const body = crust('body');
  const coal = g.sc.mat({ ramp: COAL });
  /** (the furnace: white-gold deep in it, going to red at its lips) */
  const oven = g.sc.mat({ ramp: EMBER, crease: 0, paint: (h: Hit) => {
    const q = H.back(own(h));
    const r = Math.hypot(q[1] / 8.2, (q[2] - 18.8 + Q.gape * 1.6) / (2.2 + Q.gape * 3.4));
    return FIRE[r < 0.42 ? 5 : r < 0.66 ? 4 : r < 0.86 ? 3 : 2];
  } });
  const eye = g.sc.mat({ ramp: EMBER, crease: 0, paint: () => FIRE[4] });
  const B = (p: V3): V3 => T(p);
  const id = String(n);
  // ITS BODY: a pot, slung low, a hump of shoulders
  const E = (m: number, piece: string, c: V3, r: V3, s: typeof H, blend = 1): void => {
    const C0 = T(s.to(c));
    const w = (v: V3): V3 => P.way(s.way(v));
    g.ellOn(m, piece + id, C0, w([r[0], 0, 0]), w([0, r[1], 0]), w([0, 0, r[2]]), blend);
  };
  E(body, 'body', [0.8, 0, 9.4], [5.4, 5.6, 4.6], J.waist, 1.4);
  E(body, 'body', [0, 0, 14], [4.4, 5.6, 3.4], J.chest, 1.4);
  for (const s of ['R', 'L'] as const) {
    const y = s === 'L' ? 1 : -1;
    const A = J.arm[s];
    g.cone(body, 'arm' + s + id, B(A.top), B(A.elbow), 1.9, 1.35, 0.6);
    g.cone(body, 'arm' + s + id, B(A.elbow), B(A.fist), 1.5, 1.9, 0.6);
    // (a hand of three blunt coals and a thumb)
    const fw = norm(sub(A.fist, A.elbow));
    const sd = norm([fw[1], -fw[0], 0.01], [0, 1, 0]);
    g.ell(coal, 'hand' + s + id, B(A.fist), [1.9, 1.9, 1.9], 0.6);
    const shut = Q.ember && s === 'R' ? 0.4 : 1;
    for (const k of [-1, 0, 1]) g.cone(coal, 'hand' + s + id, B(add(A.fist, mul(sd, k * 1.1))), B(add(A.fist, add(mul(sd, k * 2.0 * shut), mul(fw, 3.5)))), 0.95, 0.5, 0.2);
    g.cone(coal, 'hand' + s + id, B(A.fist), B(add(A.fist, add(mul(fw, 1.3), mul(sd, y * 2.6)))), 0.9, 0.5, 0.2);
    const L = J.leg[s];
    g.cone(body, 'leg' + s + id, B(L.hip), B(L.knee), 2.3, 1.8, 0.8);
    g.cone(body, 'leg' + s + id, B(L.knee), B(L.ankle), 1.8, 1.5, 0.8);
    // (great flat feet, three toes)
    const a = (L.out * Math.PI) / 180;
    const t = (L.toe * Math.PI) / 180;
    const fx: V3 = [Math.cos(a) * Math.cos(t), Math.sin(a) * Math.cos(t), -Math.sin(t)];
    const fs: V3 = [-Math.sin(a), Math.cos(a), 0];
    g.cone(coal, 'foot' + s + id, B(L.ankle), B(add(L.ankle, mul(fx, 3.6))), 1.7, 1.5, 0.6);
    for (const k of [-1, 0, 1]) g.cone(coal, 'foot' + s + id, B(add(L.ankle, add(mul(fx, 3), mul(fs, k * 0.9)))), B(add(L.ankle, add(mul(fx, 6), mul(fs, k * 2.1)))), 1.05, 0.7, 0.3);
  }
  // ITS HEAD: a cracked cinder, wider than its shoulders, split by the mouth
  E(skull, 'head', [1.4, 0, 24.0], [7.2, 8.8, 4.6], H, 1.2);
  E(skull, 'head', [-2.2, 0, 19.6], [4.4, 7.4, 5.2], H, 1.2);
  // (its brow: two broken ledges that meet over the slits)
  for (const s of [1, -1]) g.cone(skull, 'brow' + id, T(H.to([8.2, s * 0.6, 24.6])), T(H.to([5.4, s * 6.2, 25.6])), 1.2, 1.1, 0.8);
  const jaw = seg([-1, 0, 19.4], 6 + Q.gape * 30, 0, 0, [0, 0, 0], H);
  E(oven, 'maw', [4.4, 0, 18.8 - Q.gape * 1.2], [4.3, 7.0, 2.2 + Q.gape * 2.6], H, 0.2);
  const Jw = (m: number, piece: string, c: V3, r: V3, b = 1): void => E(m, piece, c, r, jaw, b);
  Jw(skull, 'jaw', [1.8, 0, 15.2], [6.6, 8.0, 2.0]);
  // (its teeth: the crust's own broken edge, black against the fire, none like the next)
  for (const [a, l, up] of [[-1.15, 2.6, 1], [-0.42, 1.6, 1], [0.16, 3.0, 1], [0.95, 2.0, 1], [-0.75, 1.6, 0], [0.5, 2.0, 0], [1.2, 1.4, 0]] as const) {
    const at = (r: number, y: number, u: number): V3 => T((up ? H : jaw).to([2.2 + r * Math.cos(a), y * Math.sin(a), u]));
    if (up) g.cone(skull, 'tooth' + id, at(6.0, 8.0, 21.4), at(6.2, 7.8, 21 - l), 1.3, 0.35, 0.3);
    else g.cone(skull, 'toothj' + id, at(5.6, 7.2, 16), at(5.8, 7.2, 16.4 + l), 1.2, 0.35, 0.3);
  }
  for (const s of [1, -1]) {
    const c = T(H.to([8.0, s * 3.5, 23.4]));
    const w = (v: V3): V3 => P.way(H.way(v));
    g.ellOn(eye, 'eye' + s + id, c, w([1.3, s * -0.5, 0]), w([0.4, s * 2.2, 0.9]), w([0, -0.3 * s, 1.0]), 0.02);
  }
  const hair: Tongue[] = [];
  if (Q.loot === 'bowl') {
    // A COPPER BOWL, upside down over one eye, its rim beaten; the fire comes out all round under it
    const S = seg([0, 0, 25], 12, 16, 0, [0, 0, 0], H);
    const cu = g.sc.mat({ ramp: COPPER, paint: (h: Hit) => { const q = S.back(own(h)); const a = Math.atan2(q[1], q[0] - 0.4); return q[2] < 26.7 && q[2] > 25.6 && Math.sin(a * 15) > 0.2 ? COPPER[0] : (Math.sin(a * 6 + q[2] * 2.4) > 0.86 ? shadeOf(COPPER, h.tone + 1) : null); } });
    E(cu, 'bowl', [0.4, 0, 27.0], [8.2, 9.0, 5.0], S, 0.3);
    E(cu, 'bowl', [0.4, 0, 25.0], [9.4, 10.2, 1.1], S, 0.3);
    E(cu, 'bowl', [0.4, 0, 32.4], [2.4, 2.4, 0.9], S, 0.3);
  }
  if (Q.loot === 'lantern') {
    // A LANTERN OF PIERCED BRASS as big as its own body, dragged by its ring
    const f = J.arm.R.fist;
    const c: V3 = [f[0] - 14, f[1] - 2.5, 5.6];
    const ax = norm(sub(f, c));
    const br = g.sc.mat({ ramp: BRASSY });
    const pane = g.sc.mat({ ramp: EMBER, crease: 0, paint: (h: Hit) => { const q = sub(own(h), c); const u = dot3(q, ax); return Math.abs((u * 0.9 + 9) % 3 - 1.5) < 0.42 || Math.abs((h.p[0] - h.p[1] + 60) % 3.2 - 1.6) < 0.4 ? BRASSY[1] : FIRE[h.tone > 2 ? 5 : 4]; } });
    g.cone(pane, 'lamp' + id, B(add(c, mul(ax, -3.6))), B(add(c, mul(ax, 3))), 4.4, 3.8, 0.2);
    g.cone(br, 'lampb' + id, B(add(c, mul(ax, -5.4))), B(add(c, mul(ax, -3.8))), 3.4, 5.0, 0.4);
    g.cone(br, 'lampt' + id, B(add(c, mul(ax, 3.6))), B(add(c, mul(ax, 8))), 4.7, 0.9, 0.4);
    g.cone(br, 'lampr' + id, B(add(c, mul(ax, 7.6))), B(f), 0.7, 0.7, 0.2);
  }
  if (Q.ember > 0) {
    const f = add(J.arm.R.fist, mul(norm(sub(J.arm.R.fist, J.arm.R.elbow)), 3.4));
    const lump = g.sc.mat({ ramp: EMBER, crease: 0, paint: (h: Hit) => (crack(sub(own(h), f), 2.2) < 0.4 ? COAL[1] : FIRE[Math.min(5, 2 + Math.round(h.tone * 0.8))]) });
    g.ell(lump, 'lump' + id, B(f), [3.0, 2.8, 2.7], 0.1);
  }
  // ITS HAIR: a flame, leaning
  const tall = 21 * Q.blaze;
  const lw = Q.lean;
  const five: readonly (readonly [number, number, number, number])[] = Q.loot === 'bowl'
    ? [[-6.5, -5, 0.62, 3.2], [-7.5, 0, 0.9, 3.8], [-6.5, 5, 0.7, 3.2], [-2, 8.4, 0.5, 2.8], [-2, -8.4, 0.45, 2.8]]
    : [[-1.5, 0, 1, 5.4], [1.8, -3.4, 0.66, 3.8], [1.6, 3.4, 0.74, 3.8], [-4, -3.6, 0.7, 3.9], [-4, 3.6, 0.6, 3.8]];
  five.forEach(([f, l, k, w], i) => {
    const at = T(add(H.to([-0.4, 0, 22.4]), [f, l, Q.loot === 'bowl' ? 0.4 : 4.4]));
    const o = norm(add(lw, [0, l * 0.035, 0]));
    hair.push({ at, way: [k * tall, 0], w: w * (0.8 + 0.2 * Q.blaze), seed: i + n * 5, bend: 0.13, ...({ dir: o } as object) } as Tongue);
  });
  if (Q.alight > 0) {
    // (alight all down its back, and the strip it leaves)
    for (let i = 0; i < 4; i++) hair.push({ at: T(J.chest.to([-3.4, (i - 1.5) * 2.4, 8 + i * 2.2])), way: [tall * (0.55 + 0.12 * i), 0], w: 3.6, seed: 31 + i, ...({ dir: norm([-1.3, (i - 1.5) * 0.14, 0.35]) } as object) } as Tongue);
  }
  // (all of it a size up)
  for (const q of g.sc.prims.slice(first)) {
    const w = q as unknown as Record<string, unknown>;
    for (const k of ['a', 'b', 'c']) if (w[k]) w[k] = mul(w[k] as V3, BIG);
    for (const k of ['ra', 'rb', 'thick', 'round']) if (w[k]) w[k] = (w[k] as number) * BIG;
    if (w.axes) w.axes = (w.axes as V3[]).map((v) => mul(v, BIG));
  }
  return hair.map((h) => ({ ...h, at: mul(h.at, BIG), w: h.w * BIG, way: [h.way[0] * BIG, 0] as const }));
}
/** (a tongue's way, told in its own lengths, as it lies in the picture) */
function turned(d: Drawn, g: Fig, all: Tongue[]): Tongue[] {
  return all.map((T) => {
    const dir = (T as unknown as { dir: V3 }).dir;
    const a = d.st.at(g.W(T.at));
    const b = d.st.at(g.W(add(T.at, mul(dir, T.way[0]))));
    return { ...T, way: [b[0] - a[0], b[1] - a[1]] as const };
  });
}
export function imp(yaw: number, pose: Partial<ImPose> = {}, rider: Partial<ImPose> | null = null, C: Canvas = IM_CANVAS): Drawn {
  const Q = { ...IM_STAND, ...pose };
  const g = new Fig(yaw);
  g.floor = Q.up < 1;
  const a = build(g, Q, [0, 0, 0], 0);
  const b = rider ? build(g, { ...IM_RIDE, ...rider }, [-8, 0, 13.5], 1) : null;
  const d = draw(g.sc, 'front', C.ax, C.ay, C, undefined, ENEMY_RIM);
  fire(d, g, turned(d, g, a), Q.t, { near: 1.5 });
  if (b) fire(d, g, turned(d, g, b), Q.t + 0.3, { near: 1.5, seed: 2 });
  return d;
}

/** AN EMBER IN THE AIR, its torn tail behind it (`way`: where it is going, in the picture). */
export function ember(way: readonly [number, number], t = 0): Drawn {
  const g = new Fig(45);
  g.floor = false;
  const f: V3 = [0, 0, 20];
  const lump = g.sc.mat({ ramp: EMBER, crease: 0, paint: (h: Hit) => (crack(sub(g.own(h), f), 2.4) < 0.5 ? COAL[1] : FIRE[Math.min(5, 2 + Math.round(h.tone * 0.8))]) });
  g.ell(lump, 'lump', f, [3.6, 3.3, 3.2], 0.1);
  const d = draw(g.sc, 'front', 40, 60, { w: 80, h: 80 }, undefined, null);
  const n = Math.hypot(way[0], way[1]) || 1;
  fire(d, g, [0, 1, 2].map((i) => ({ at: f, way: [(-way[0] / n) * (24 - i * 6) + (i - 1) * 4, (-way[1] / n) * (24 - i * 6) - i * 2] as const, w: 3.4 - i * 0.5, seed: 80 + i })), t, { near: -1 });
  return d;
}
