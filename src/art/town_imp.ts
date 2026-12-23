// THE FIRE IMPS OF THE OASIS TOWN (small, a swarm): born in the burning stalls. A LUMP OF CLINKER, not a devil: no horns, no tail, no fork.
// Knee-high to the hero: a head that is nearly all of it, split across by a furnace mouth from side to side with broken crust for its
// teeth, two slits burnt through above it; a pot of a belly, bandy legs with great flat feet, arms as long as it is tall. Its hair is a
// flame half as tall again as itself, that leans with every hop. They steal: one drags a lantern, one wears a copper bowl, one rides.
import type { Ramp } from './kit';
import { ENEMY_RIM } from './mkit';
import { add, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import type { Px } from '../engine/px';
import { draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';
import { Fig, TAU, crack, dot3, hash, jointsOf, keyed, mod, seg, shadeOf } from './desert_kit';
import type { Canvas, Clip, Frame, Joints, ManPose } from './desert_kit';
import { BRASSY, COAL, EMBER, FIRE, SOOT, fire } from './town_kit';
import type { Tongue } from './town_kit';

export const IM_CANVAS: Canvas = { w: 260, h: 230, ax: 130, ay: 160 };
const COPPER: Ramp = ['#3a120e', '#7a2e1a', '#bc5a2c', '#ee9450', '#ffd89a'];
/** PUT OUT: a cold stone. */
const STONE: Ramp = ['#241f2c', '#443e50', '#6a657a', '#9490a4', '#c6c2d0'];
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
  /** Swollen (1 as it is); its cracks glowing (0 to 1); put out: cold stone (1). */
  swell: number;
  hot: number;
  cold: number;
  /** Turned about where it stands (degrees to its left). */
  spin: number;
}
/** CROUCHED TO HOP: its seat between its heels, its knuckles near the floor, its head stuck out. */
export const IM_STAND: ImPose = {
  hip: [-1, 0, -2.2], hips: [14, 0, 0], chest: [20, 0, 0], head: [-56, 0, 8],
  handR: [8, -9.5, 5], handL: [6, 10, 8], footR: [-1.5, -5.2, 1.6], footL: [2, 5.2, 1.6], outR: -34, outL: 30, elbowR: [-0.7, -1, 0.3], elbowL: [-0.7, 1, 0.3],
  gape: 0.62, lean: [-0.35, 0, 1], blaze: 1, t: 0, up: 0, tip: [0, 0], loot: 'none', ember: 0, alight: 0, swell: 1, hot: 0, cold: 0, spin: 0,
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
const LOW = (Q: ImPose): ReturnType<typeof seg> => seg([0, 0, 11], Q.tip[0], Q.tip[1], Q.spin, [0, 0, Q.up]);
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
      if (tag === 'head' && q[0] > 1.6) {
        // (THE SLIT: its two edges each broken in teeth of their own, never a rim)
        const a = Math.atan2(q[1], q[0] - 1.4);
        const saw = (v: number): number => Math.abs(mod(v, 1) - 0.5) * 2;
        const w = Math.cos(Math.min(1.57, Math.abs(a) * 1.18));
        const mid = 19.2 - Q.gape * 0.9;
        const up = mid + (0.7 + Q.gape * 2.9) * w - 2.1 * saw(a * 1.55 + 0.2) * w;
        const lo = mid - (0.6 + Q.gape * 2.7) * w + 1.9 * saw(a * 1.75 + 0.62) * w;
        if (Math.abs(a) < 1.3 && q[2] < up && q[2] > lo) { if (Q.cold > 0.5) return STONE[0]; const k = Math.min(up - q[2], q[2] - lo) / (0.5 + Q.gape * 1.5); return FIRE[k < 0.35 ? 2 : k < 0.8 ? 3 : k < 1.3 ? 4 : 5]; }
      }
      const c = crack([q[0] + n * 7, q[1], q[2]], tag === 'head' ? 5.4 : 4.4);
      if (Q.cold > 0.5) return c < 0.34 ? STONE[0] : shadeOf(STONE, h.tone);
      if (Q.hot > 0 && c < 0.3 + Q.hot * 1.1) return FIRE[c < Q.hot * 0.5 ? 4 : 2];
      // (its crust in plates, the heat seen in the cracks: hottest low down in the belly and round the mouth)
      if (c < 0.34) return tag === 'head' ? SOOT[0] : (q[2] < 13 && q[0] > 2 ? EMBER[2] : SOOT[0]);
      return null;
    },
  });
  const skull = crust('head');
  const body = crust('body');
  const coal = g.sc.mat({ ramp: Q.cold > 0.5 ? STONE : COAL });
  const eye = g.sc.mat({ ramp: EMBER, crease: 0, paint: () => (Q.cold > 0.5 ? STONE[0] : FIRE[4]) });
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
  // ITS HEAD: a cracked cinder, wider than its shoulders; its mouth is one jagged slit burnt across it (painted: `skull`), nothing round it
  E(skull, 'head', [1.4, 0, 23.4], [7.2 * Q.swell, 8.8 * Q.swell, 5.2 * Q.swell], H, 1.4);
  E(skull, 'head', [-1.8, 0, 19.6], [5.0 * Q.swell, 7.6 * Q.swell, 5.4 * Q.swell], H, 1.4);
  E(skull, 'head', [2.0 - Q.gape * 0.4, 0, 17.2 - Q.gape * 1.7], [6.5 * Q.swell, 8.0 * Q.swell, 3.4], H, 1.6);
  for (const s of [1, -1]) g.cone(skull, 'brow' + id, T(H.to([8.2, s * 0.6, 24.6])), T(H.to([5.4, s * 6.2, 25.6])), 1.2, 1.1, 0.8);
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
  if (Q.cold < 0.5 && Q.blaze > 0.05) five.forEach(([f, l, k, w], i) => {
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
/** Where one sits on another's back. */
const RIDES: V3 = [-8, 0, 13.5];
export function imp(yaw: number, pose: Partial<ImPose> = {}, rider: Partial<ImPose> | null = null, ridesAt: V3 = RIDES, C: Canvas = IM_CANVAS): Drawn {
  const Q = { ...IM_STAND, ...pose };
  const g = new Fig(yaw);
  g.floor = true;
  const a = build(g, Q, [0, 0, 0], 0);
  const b = rider ? build(g, { ...IM_RIDE, ...rider }, ridesAt, 1) : null;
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

// ------------------------------------------------------------------------------------------------ ITS MOVES
type Im = { q: ImPose; rider?: Partial<ImPose> | null; at?: V3 };
const one = (f: (f: number) => ImPose): ((f: number) => Im) => (n) => ({ q: { ...f(n), t: n / 30 } });
const REST = IM_STAND;
/** WAITING, 24 frames: it cannot be still: it bobs on its heels, its shoulders shaking at a joke of its own, its head tipping to it. */
const giggle = (over: Partial<ImPose>) => (f: number): ImPose => {
  const a = (f / 24) * TAU;
  const s = Math.sin(a * 4) * (f < 13 ? 1 : 0.25);
  return { ...REST, hip: [-1, Math.sin(a) * 0.8, -2.2 + s * 0.6], chest: [20 + s * 4, Math.sin(a) * 7, 0], head: [-56 + s * 5, Math.sin(a) * 12, 8 + Math.sin(a) * 22], gape: 0.5 + s * 0.28, lean: [-0.3, Math.sin(a) * 0.35, 1], handL: [6, 10, 8 + s], ...over };
};
/** ITS HOP, 14 frames: down on its heels; off both feet at once, knees to its ears; down flat, its hair coming after. */
export const IM_HOP = 40;
const hopping = (over: Partial<ImPose>, high = 13) => (f: number): ImPose => {
  const k = f < 3 ? 0 : f > 10.5 ? 1 : (f - 3) / 7.5;
  const air = Math.sin(k * Math.PI);
  const low = f < 3 ? f / 3 : f > 10.5 ? 1 - (f - 10.5) / 3.5 : 0;
  const tuck = air * 5;
  return { ...REST, hip: [-1 + air * 2, 0, -2.2 - low * 2.8 + air * 2], hips: [14 + low * 14 - air * 8, 0, 0], chest: [20 + low * 12 - air * 14, 0, 0], head: [-56 - low * 14 + air * 12, 0, 0],
    footR: [-1.5 + air * 3, -5.2, 1.6 + tuck * 0.6], footL: [2 + air * 3, 5.2, 1.6 + tuck], toeR: -air * 20, toeL: -air * 25,
    handR: [4 + air * 6 - low * 8, -10 - air * 2, 5 + air * 17], handL: [5 + air * 6 - low * 8, 10 + air * 2, 5 + air * 19],
    gape: 0.35 + air * 0.65, up: air * high, lean: [-0.9 + low * 0.4, 0, 1 - (f < 10.5 && k > 0.5 ? 0 : air * 0.5)], blaze: 0.9 + air * 0.35, ...over };
};
const hopCarry = (f: number): readonly [number, number] => [(Math.max(0, Math.min(1, (f - 3) / 7.5)) + Math.floor(f / 14)) * IM_HOP, 0];
/** THE THROW, 36 frames: a fist into its own mouth; the coal torn out and swung right back behind it, the whole of it wound over its back foot;
 *  then off the floor after its own arm. It lets go on 20. */
export const IM_HIT = 20;
const THROW = keyed<ImPose>(REST, [
  [0, {}],
  [5, { handR: [11, -3, 17], hips: [10, 0, 10], chest: [30, 0, 16], head: [-50, 0, -10], gape: 1, elbowR: [0, -1, 0.2], lean: [-0.2, 0, 1] }],
  [7, { handR: [12, -3, 16], hip: [-1, 0, -3.4], ember: 0 }],
  [8, { ember: 1 }, (k) => k],
  [15, { hip: [-5, 0, -3.6], hips: [-6, 0, -46], chest: [-14, 0, -44], head: [-34, 0, 72], handR: [-16, -13, 21], handL: [14, 6, 21], footL: [7, 4.4, 5], toeL: -24, elbowR: [-0.6, -0.8, 0.6], elbowL: [0, 1, -0.2], gape: 0.55, lean: [0.35, 0.2, 1], blaze: 1.1, ember: 1 }],
  [18, { hip: [-6, 0, -4.4], handR: [-18, -13, 18], chest: [-18, 0, -48], gape: 0.7 }],
  [19, { ...IM_THROW, up: 6, handR: [4, -13, 34], hips: [10, 0, -10], chest: [6, 0, -10], ember: 1 }, (k) => k],
  [20, { ...IM_THROW, ember: 0, handR: [21, -9, 25] }, (k) => k],
  [23, { up: 9, handR: [13, 6, 6], chest: [44, 0, 40], hips: [30, 0, 24], footR: [-13, -5, 9], lean: [-0.6, 0.3, 1] }],
  [26, { ...REST, up: 0, hip: [3, 0, -5], hips: [34, 0, 20], chest: [40, 0, 20], head: [-70, 0, -20], handR: [9, 8, 4], handL: [-10, 12, 14], footR: [-6, -5.2, 1.6], footL: [7, 5.2, 1.6], gape: 1, lean: [-0.2, 0, 1.2] }],
  [36, { ...REST }],
]);
/** RUNNING ALIGHT, 8 frames a round: bent flat, its feet a blur, arms streaming. */
export const IM_RUN_PACE = 9.4 * 39.19 / 30;
const running = (f: number): ImPose => {
  const a = (f / 8) * TAU;
  const leg = (b: number, y: number): V3 => [Math.cos(b) * 13, y, 4.2 + Math.max(0, Math.sin(b)) * 7 - 2.4];
  return { ...IM_RUN, up: 1.5 + Math.abs(Math.sin(a)) * 3.5, footR: leg(-a, -3.6), footL: leg(-a + Math.PI, 3.6), toeR: 20 - Math.cos(a) * 40, toeL: 20 + Math.cos(a) * 40, hips: [34, Math.sin(a) * 8, 8], handR: [-10, -11 - Math.sin(a) * 3, 17 + Math.cos(a) * 4], handL: [-8, 12 + Math.sin(a) * 3, 19 - Math.cos(a) * 4], gape: 0.8 + 0.2 * Math.sin(a * 2) };
};
/** THE SQUEAL, 26 frames, that brings them all: on its toes, both fists shaken over its head, its mouth to the sky. */
const SQUEAL = keyed<ImPose>(REST, [[0, {}], [5, { hip: [-2, 0, -4.4], chest: [36, 0, 0], head: [-50, 0, 0], handR: [6, -8, 3], handL: [6, 8, 3], gape: 0.1 }], [9, { hip: [0, 0, 1.4], hips: [-6, 0, 0], chest: [-12, 0, 0], head: [-46, 0, 0], handR: [2, -9, 28], handL: [2, 9, 28], elbowR: [0, -1, 0], elbowL: [0, 1, 0], toeR: 40, toeL: 40, footR: [-1, -4.6, 3.6], footL: [1, 4.6, 3.6], gape: 1, blaze: 1.9, lean: [-0.05, 0, 1.2] }], [21, {}], [26, { ...REST }]]);
/** ONE TURNED OVER IN THE AIR, 10 frames a turn, a ball with its arms and legs flung out of it: thrown, or leaping off a back. */
const tumble = (f: number): ImPose => { const o = 0.6 + 0.4 * Math.sin((f / 10) * TAU); return { ...REST, up: 10, tip: [f * 36, 0], hips: [30, 0, 0], chest: [30, 0, 0], head: [-50, 0, 0], handR: [6, -8 - o * 5, 14 + o * 9], handL: [6, 8 + o * 5, 14 + o * 9], footR: [6 + o * 3, -5 - o * 2, 3], footL: [7 + o * 3, 5 + o * 2, 4], gape: 1, lean: [Math.sin(f * 36 / 57.3) * -0.9, 0, Math.cos(f * 36 / 57.3) * 0.4 + 0.5], blaze: 1.2 }; };
/** SWINGING FROM A LAMP STRING by its hands, 26 frames: the floor point is under the string; its own weight carries it to and fro. */
const swing = (f: number): ImPose => {
  const a = Math.sin((f / 26) * TAU);
  const v = Math.cos((f / 26) * TAU);
  return { ...REST, up: 4, tip: [a * 34, 0], hip: [0, 0, -1], hips: [4 + v * 16, 0, 0], chest: [-4, 0, 0], head: [-34, v * 10, 0], handR: [3, -4.6, 28], handL: [3, 4.6, 28], elbowR: [0, -1, 0], elbowL: [0, 1, 0], footR: [4 + v * 7, -4, 1 + Math.abs(v) * 3], footL: [2 + v * 8, 4, 2 + Math.abs(v) * 3], toeR: 40, toeL: 40, gape: 0.8 + v * 0.2, lean: [-a * 0.5 - v * 0.7, 0, 1] };
};
/** STRUCK, 10 frames: bowled over backwards on one heel. */
const HURT = keyed<ImPose>(REST, [[0, {}], [2, { hip: [-5, 0, 0], hips: [-24, 0, 14], chest: [-30, 0, 20], head: [-20, 20, 30], handR: [6, -13, 24], handL: [2, 14, 22], footL: [10, 6, 8], toeL: -40, up: 3, gape: 1, lean: [0.9, 0, 0.6], blaze: 0.7, hot: 0.5 }, (k) => k], [6, { hip: [-4, 0, -5], hips: [20, 0, 0], chest: [26, 0, 0], up: 0, footL: [3, 6, 1.6], handR: [3, -9, 3], handL: [3, 9, 3] }], [10, { ...REST }]]);
/** THE ONE BELOW HEAVES HIS RIDER: 16 frames; from 9 the rider is a figure of its own in the air. */
const tossing = (f: number): Im => {
  const b = keyed<ImPose>(REST, [[0, {}], [6, { hip: [0, 0, -5], hips: [40, 0, 0], chest: [44, 0, 0], head: [-80, 0, 0], handR: [2, -8, 14], handL: [2, 8, 14], gape: 0.2 }], [9, { hip: [1, 0, 1.5], hips: [0, 0, 0], chest: [-18, 0, 0], head: [-40, 0, 0], handR: [8, -8, 28], handL: [8, 8, 28], up: 3, gape: 1, elbowR: [0, -1, 0], elbowL: [0, 1, 0] }, (k) => k], [16, { ...REST, up: 0 }]])(f);
  return { q: { ...b, t: f / 30 }, rider: f < 9 ? { t: f / 30 + 0.4, gape: 1, handR: [4, -11, 17], handL: [4, 11, 17] } : null, at: f < 6 ? [-8 + f * 0.6, 0, 13.5 - f * 0.6] : [-4 + (f - 6) * 3, 0, 10 + (f - 6) * 7] };
};
const pair = (f: (f: number) => ImPose) => (n: number): Im => { const q = { ...f(n), t: n / 30 }; const s = Math.sin((n / 24) * TAU * 3); return { q: { ...q, blaze: 0.35 }, rider: { t: n / 30 + 0.5, gape: 0.7 + s * 0.3, up: q.up * 1.12, head: [-42, s * 8, -10 + s * 14], handR: [9 + s * 2, -7, 10 + s * 3] }, at: [-8 + q.hip[0] + 1, 0, 13.5 + (q.hip[2] + 2.2) * 0.9] }; };
/** ITS DEATH, 30 frames: it swells, its cracks go white, it bursts; a lump of coal that was its heart rolls off and dies. */
const DIE_AT = 5;
export interface ImBurst { burst: number; q: ImPose }
const dying = (f: number): Im | ImBurst => (f < DIE_AT ? { q: { ...HURT(Math.min(2, f)), swell: 1 + f * 0.09, hot: 0.4 + f * 0.15, gape: 1, blaze: 1 + f * 0.25, t: f / 30, up: f * 1.2 } } : { burst: f - DIE_AT, q: REST });
/** PUT OUT, 20 frames: its fire goes out from the hair down, it draws itself in and is a stone; and that stone rolling, 12 frames a turn. */
const BALL: ImPose = { ...REST, cold: 1, hip: [0, 0, -4], hips: [50, 0, 0], chest: [50, 0, 0], head: [-40, 0, 0], handR: [9, -5, 4], handL: [9, 5, 4], footR: [3, -4, 1.6], footL: [3, 4, 1.6], gape: 0.15, blaze: 0 };
const quench = (f: number): ImPose => { const q = keyed<ImPose>(REST, [[0, {}], [4, { ...REST, blaze: 0.35, gape: 1, hip: [0, 0, 1], head: [-70, 0, 0], handR: [3, -11, 24], handL: [3, 11, 24] }], [9, { blaze: 0.08, gape: 0.4, hip: [0, 0, -3], chest: [40, 0, 0], handR: [9, -6, 8], handL: [9, 6, 8] }], [14, { ...BALL, cold: 0 }], [20, { ...BALL, cold: 0 }]])(f); return { ...q, cold: f >= 9 ? 1 : 0 }; };
export const IM_CLIPS: Record<string, Clip<Im | ImBurst>> = {
  stand: { frames: 24, loop: true, pose: one(giggle({})) },
  walk: { frames: 14, loop: true, carry: hopCarry, pose: one(hopping({})) },
  attack: { frames: 37, hit: IM_HIT, pose: one(THROW) },
  hurt: { frames: 11, pose: one(HURT) },
  die: { frames: 30, pose: dying },
};
const thief = (loot: ImPose['loot']): Partial<ImPose> => (loot === 'lantern' ? { loot, handR: [-7, -10, 9], elbowR: [-0.4, -1, 0.3] } : { loot });
export const IM_MORE: Record<string, Clip<Im | ImBurst>> = {
  run: { frames: 8, loop: true, carry: (f) => [f * IM_RUN_PACE, 0], pose: one(running) },
  squeal: { frames: 27, pose: one(SQUEAL) },
  tumble: { frames: 10, loop: true, pose: one(tumble) },
  swing: { frames: 26, loop: true, pose: one(swing) },
  lantern: { frames: 14, loop: true, carry: hopCarry, pose: one(hopping(thief('lantern'), 6)) },
  bowl: { frames: 14, loop: true, carry: hopCarry, pose: one(hopping(thief('bowl'))) },
  ride: { frames: 14, loop: true, carry: hopCarry, pose: pair(hopping({}, 8)) },
  toss: { frames: 17, hit: 9, pose: tossing },
  quench: { frames: 21, pose: one(quench) },
  stone: { frames: 12, loop: true, pose: one((f) => ({ ...BALL, tip: [f * 30, 0], up: 1.5 })) },
};
export function impFrame(yaw: number, P: Im | ImBurst): Px {
  if (!('burst' in P)) return imp(yaw, P.q, P.rider ?? null, P.at).px;
  // THE BURST: its crust in lumps, flung; its fire let go all at once; the coal that rolls
  const n = P.burst;
  const g = new Fig(yaw);
  const heart = 1 - Math.min(1, Math.max(0, n - 12) / 12);
  const lump = (c: V3, r: number, turn: number, lit: number, s: number): void => {
    const m = g.sc.mat({ ramp: SOOT, crease: 0.4, paint: (h: Hit) => { const v = sub(g.own(h), c); const w: V3 = [v[0] * Math.cos(turn) + v[2] * Math.sin(turn), v[1], v[2] * Math.cos(turn) - v[0] * Math.sin(turn)]; const k = crack([w[0] + s * 9, w[1], w[2]], r * 0.95); return lit > 0.05 && k < 0.35 + lit * 0.5 ? FIRE[Math.round(lit * 3 + (k < 0.3 ? 1 : 0))] : k < 0.3 ? SOOT[0] : null; } });
    g.ell(m, 'l' + s, c, [r, r * 0.88, r * 0.8], 0.2);
    g.ell(m, 'l' + s, add(c, [r * 0.4 * Math.cos(turn), r * 0.3, -r * 0.4 * Math.sin(turn)]), [r * 0.7, r * 0.7, r * 0.7], 1);
  };
  const roll = 34 * (1 - (1 - Math.min(1, n / 20)) ** 2);
  const hopUp = n < 6 ? 14 * (1 - ((n - 1) / 5) ** 2) : n < 10 ? 3.4 * Math.sin(((n - 6) / 4) * Math.PI) : 0;
  lump([roll, 2, 3.6 + Math.max(0, hopUp)], 4.4, roll / 4.4, heart, 1);
  if (n < 13) for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + hash(i, 1, 3);
    const v = 2.2 + hash(i, 2, 3) * 2.6;
    const u = 12 + (3.4 + hash(i, 3, 3) * 3) * n - 0.42 * n * n;
    const r = (3.3 - i * 0.16) * (1 - n / 16);
    if (u > r) lump([Math.cos(a) * v * n, Math.sin(a) * v * n, u], r, n * 0.6 + i, Math.max(0, 1 - n / 7), i + 2);
  }
  const d = draw(g.sc, 'front', IM_CANVAS.ax, IM_CANVAS.ay, IM_CANVAS, undefined, ENEMY_RIM);
  if (n < 10) {
    const big = n < 2 ? 1 : 1 - (n - 2) / 9;
    fire(d, g, Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * TAU + 0.3; const r = 14 + n * 6 + hash(i, 5, 3) * 20; return { at: [Math.cos(a) * n * 2.2, Math.sin(a) * n * 2.2, 14 + n * 1.5] as V3, way: [Math.cos(a) * r * 1.2 * big, Math.sin(a) * r * 0.8 * big - 8 - n * 1.6] as const, w: (8 - n * 0.6) * (0.7 + hash(i, 6, 3) * 0.6), seed: i }; }), n / 30, { near: 2, heat: 1.15 - n * 0.07 });
  } else if (heart > 0.1) fire(d, g, [{ at: [roll, 2, 6], way: [-4, -11 * heart], w: 2.6 * heart + 0.6, seed: 3 }], n / 30, { near: 2, heat: heart });
  return d.px;
}
