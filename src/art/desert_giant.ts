// THE SAND GIANT OF THE OPEN DUNES (the floor's one big one): three times the hero's height, packed sand in beds like a cliff's, great
// weathered blocks of some buried city stuck in it for shoulders and brow; he crumbles as
// he moves (clods hanging off his joints, sand pouring from every seam) and closes again. His eyes and the cracks over his heart burn
// the enemy's pink to gold. He drags a fallen fluted pillar by its broken end. Umber sand and grey stone, darker than the floor.
import { Px } from '../engine/px';
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';
import { Fig, SAND, TAU, clamp01, dot3, easeIn, easeOut, hash, jointsOf, keyed, lerp, lerp3, linear, mod, planted, shadeOf, smooth, stride } from './desert_kit';
import type { Canvas, Clip, Frame, Joints, ManPose } from './desert_kit';

export const GS_CANVAS: Canvas = { w: 620, h: 560, ax: 310, ay: 410 };
const PACKED: Ramp = ['#1e1228', '#40263a', '#704046', '#a2664c', '#d29a62'];
const BLOCK: Ramp = ['#1c1a34', '#3c3a58', '#686684', '#9c9aae', '#d4d0d4'];
const MARBLE: Ramp = ['#41345a', '#7c6a80', '#bcaa9e', '#efe2c4', '#fffbe8'];

const FRAME: Frame = { hipU: 62, hipOut: 14, thigh: 31, shin: 29, waist: [0, 0, 78], shoulder: [4, 37, 122], neck: [8, 0, 130], armUp: 42, armFore: 42 };
export interface GsPose extends ManPose {
  /** The pillar's way from his right fist to its great end, how far along it he holds it; his left fist on it too, this far along. */
  pillar: V3;
  grip: number;
  both: number;
  /** His left fist taken from where the pose puts it to the pillar (0 to 1). */
  join: number;
  /** How much sand pours off him (0 to 1), and the moment (frames), for its falling. */
  pour: number;
  at: number;
  /** COMING APART: frames since he was killed (below 0: whole); the pillar let go: the end of it, where it lies. */
  apart: number;
  let?: V3;
  gone: number;
  /** The stones on his shoulders jolted loose, each its own way (0 seated to 1). */
  loose: number;
}
/** STANDING: bowed under his own shoulders, the pillar dragged behind him with its end in the sand. */
export const GS_STAND: GsPose = {
  hip: [0, 0, -3], hips: [4, 0, 0], chest: [9, 0, -6], head: [-22, 0, 8],
  handR: [6, -56, 53], handL: [24, 52, 46], footR: [-12, -21, 9], footL: [10, 19, 9], outR: -22, outL: 18,
  elbowR: [-0.8, -0.8, 0], elbowL: [-0.6, 1, 0], pillar: norm([-0.86, -0.1, -0.46]), grip: 11, both: 6, join: 0, pour: 0.6, at: 0, apart: -1, gone: 0, loose: 0,
};
/** THE TOP OF HIS SWING: both arms up, all of him bent back like a bow under the pillar, his weight on his rear foot, the other come off
 *  the ground for the step he will bring it down with. */
export const GS_TOP: GsPose = {
  hip: [4, 0, -2], hips: [-8, 0, -8], chest: [-17, -6, 4], head: [14, 4, -4],
  handR: [-18, -26, 204], handL: [-8, 12, 190], footR: [-21, -23, 9], footL: [36, 20, 26], toeL: -20, outR: -30, outL: 6,
  elbowR: [0.15, -1, 0.1], elbowL: [0.3, 1, 0.1], kneeL: [1, 0.25, 0.6], pillar: norm([-0.42, -0.66, 0.62]), grip: 34, both: 6, join: 1, pour: 1, at: 0, apart: -1, gone: 0, loose: 0,
};
/** The pillar's length and its half across. */
const LONG = 104;
const THICK = 9;

/** His joints at a pose, his left fist on the pillar as far as the pose says. */
export function gsJoints(Q: GsPose): Joints {
  const J = jointsOf(FRAME, Q);
  if (Q.join <= 0) return J;
  return jointsOf(FRAME, { ...Q, handL: lerp3(Q.handL, add(J.arm.R.fist, mul(norm(Q.pillar), Q.both - Q.grip)), Q.join) });
}
/** The middle of the pillar's great end; of his chest; his feet. */
export const gsHead = (Q: GsPose): V3 => add(gsJoints(Q).arm.R.fist, mul(norm(Q.pillar), LONG - Q.grip));
export const gsChest = (Q: GsPose): V3 => gsJoints(Q).chest.to([2, 0, 112]);
export const gsSkull = (Q: GsPose): number => gsJoints(Q).head.to([19, 0, 153])[2];
export const gsFeet = (Q: GsPose): V3[] => { const J = gsJoints(Q); return [J.leg.R.ankle, J.leg.L.ankle]; };

export function sandGiant(yaw: number, pose: Partial<GsPose> = {}, C: Canvas = GS_CANVAS): Drawn {
  const Q = { ...GS_STAND, ...pose };
  const g = new Fig(yaw);
  const pd = norm(Q.pillar);
  const J = gsJoints(Q);
  const T = J.chest;
  const P0 = Q.let ? lerp3(add(J.arm.R.fist, mul(pd, -Q.grip)), Q.let, Q.gone) : add(J.arm.R.fist, mul(pd, -Q.grip));
  const CR: readonly (readonly [number, number, number, number])[] = [[0, 116, 7, 106], [7, 106, 3, 97], [0, 116, -9, 110], [-9, 110, -14, 100], [0, 116, 3, 126], [3, 97, 8, 88], [-9, 110, -5, 101]];
  const packed = g.sc.mat({
    ramp: PACKED,
    crease: 0.3,
    paint: (h: Hit) => {
      const tag = h.prim.tag ?? '';
      const q = T.back(g.own(h));
      if (tag === 'chest' && q[0] > 4) {
        let best = 9;
        for (const [a, b, c, d] of CR) {
          const k = Math.max(0, Math.min(1, ((q[1] - a) * (c - a) + (q[2] - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)));
          best = Math.min(best, Math.hypot(q[1] - a - (c - a) * k, q[2] - b - (d - b) * k));
        }
        if (out0) best = best < 2.2 ? 9 : best;
        if (best < 0.75) return FLAME[4];
        if (best < 1.5) return FLAME[3];
        if (best < 2.2) return FLAME[1];
      }
      // (packed in beds, thick and thin, bent a little; pebbles in some)
      const p = tag === 'chest' || tag === 'trunk' ? q : g.own(h);
      const w = p[2] + Math.sin(p[1] * 0.09 + p[0] * 0.07) * 2.6;
      const bed = Math.floor(w / 6.4);
      const in6 = mod(w, 6.4);
      if (in6 < 1.1) return shadeOf(PACKED, h.tone - 1.3);
      if (in6 < 2.1 && h.tone >= 2) return shadeOf(PACKED, h.tone + 0.9);
      if (hash(bed, 2, 3) < 0.4 && hash(Math.floor(p[1] / 2.4) + Math.floor(p[0] / 2.4) * 31, Math.floor(p[2] / 2), 4) < 0.1) return shadeOf(BLOCK, h.tone);
      return null;
    },
  });
  const block = g.sc.mat({ ramp: BLOCK, crease: 0.2, paint: (h) => {
    // (a carved band of upright strokes, worn, along the lintels and the brow; a crack or two)
    const q = T.back(g.own(h));
    if (h.prim.tag === 'carved' && h.tone < 3 && h.tone > 0 && mod(q[1] + q[0], 4.6) < 1.3 && mod(q[2], 11) > 3.6) return shadeOf(BLOCK, h.tone - 1.2);
    return hash(Math.floor(h.x / 2), Math.floor(h.y / 2), 8) < 0.05 ? shadeOf(BLOCK, h.tone - 1) : null;
  } });
  const side = norm(cross(pd, [0.3, 1, 0.2]));
  const side2 = cross(pd, side);
  const marble = g.sc.mat({
    ramp: MARBLE,
    crease: 0.15,
    paint: (h) => {
      const v = sub(g.own(h), P0);
      const a = Math.atan2(dot3(v, side2), dot3(v, side));
      if (h.prim.tag !== 'shaft') return null;
      // (its flutes; a joint between its drums)
      if (mod(dot3(v, pd), 27) < 1.2) return shadeOf(MARBLE, 0);
      return mod(a / TAU, 1 / 14) * 14 < 0.36 ? shadeOf(MARBLE, h.tone - 1.4) : null;
    },
  });
  const out0 = Q.apart > 14;
  const eye = g.sc.mat({ ramp: FLAME, paint: (h) => (out0 ? '#1e1028' : shadeOf(FLAME, h.tone >= 2 ? 4 : 3)) });
  const dark = g.sc.mat({ ramp: ['#120a1c', '#120a1c', '#1e1028', '#2a1630', '#3a2038'] });
  /** A squared block set in him, tilted its own way. */
  const slab = (c: V3, r: V3, s: number, on = T, piece = 'block', stuff = block): void => {
    const t = (n: number): number => (hash(s, n, 6) - 0.5) * 0.5;
    const x = norm([1, t(1), t(2)]);
    const y = norm(cross([t(3), t(4), 1], x));
    const z = cross(x, y);
    g.boxOn(stuff, piece + s, on.to(c), on.way(mul(x, r[0])), on.way(mul(y, r[1])), on.way(mul(z, r[2])), stuff === block ? 1.4 : 4, stuff === block ? 0.4 : 0, stuff === block ? undefined : 'chest');
  };

  // HIS LEGS: two columns of beds, spreading into the ground he stands in
  for (const s of ['R', 'L'] as const) {
    const { hip, knee, ankle } = J.leg[s];
    const y = s === 'L' ? 1 : -1;
    g.cone(packed, 'leg' + s, hip, knee, 15, 11.5, 4);
    g.cone(packed, 'leg' + s, knee, ankle, 11, 14.5, 4);
    g.ellOn(packed, 'leg' + s, add(ankle, [5, 0, -3]), [20, 0, 0], [0, 15.5, 0], [0, 0, 7.5], 5);
    slab(add(knee, mul(norm(sub(knee, mul(add(hip, ankle), 0.5)), [1, 0, 0]), 10)), [5, 8.5, 8], y + 3, { to: (q) => q, way: (v) => v, back: (p) => p }, 'knee');
    slab(add(ankle, [-13, 0, -1]), [4.5, 8, 6], y + 7, { to: (q) => q, way: (v) => v, back: (p) => p }, 'heel');
    for (const k of [-1, 0, 1]) g.boxOn(block, 'toe' + s + k, add(ankle, [23 - Math.abs(k) * 3, k * 9, -5]), [5, k, 0], [-k * 0.6, 3.8, 0], [0, 0, 4], 1.4, 0.3);
  }
  // HIS TRUNK: a narrow worn waist under a cliff of a chest
  if (Q.apart < 0) {
    g.ell(packed, 'body', [0, 0, 64], [16, 23, 13], 5, 'trunk', J.hips);
    g.cone(packed, 'body', [0, 0, 68], [1, 0, 96], 15, 18, 6, 'trunk', J.waist);
    g.ell(packed, 'body', [2, 0, 112], [22, 35, 22], 7, 'chest', T);
    g.ell(packed, 'body', [-7, 0, 126], [17, 31, 13], 6, 'trunk', T);
  } else {
    // (COMING APART: his trunk is cracked through from the first moment, in rough blocks of packed sand that work away from each other)
    const open = 1 + 0.16 * smooth(Q.apart / 10) + 0.1 * smooth((Q.apart - 10) / 25);
    PARTS.forEach(([c, r], i) => {
      const m: V3 = [c[0] * open, c[1] * open, 64 + (c[2] - 64) * (1 + (open - 1) * 0.6)];
      const on = c[2] < 76 ? J.hips : T;
      slab(m, [r[0] * 0.97, r[1] * 0.97, r[2] * 0.97], 40 + i, on, 'part', packed);
    });
  }
  // (two great carved lintels for shoulders, one broken shorter; one block in his back, one in his ribs: no more, or he is a heap of boxes)
  const lintel = (c: V3, x: V3, y: V3, z: V3, n: string, off: V3, tilt: number): void => {
    // (jolted: each lifted off its own way, and tipped)
    const k = Q.loose;
    const t = (v: V3): V3 => { const q = tilt * k; return [v[0], v[1] * Math.cos(q) - v[2] * Math.sin(q), v[1] * Math.sin(q) + v[2] * Math.cos(q)]; };
    g.boxOn(block, 'lintel' + n, T.to(add(c, mul(off, k))), T.way(t(x)), T.way(t(y)), T.way(t(z)), 2.4, 0.4, 'carved');
  };
  lintel([1, -39, 134], [19, 2, 1], [-1.5, 15, -5], [0, 2.6, 7.4], 'R', [-6, -9, 3], 0.45);
  lintel([-1, 39, 133], [14, -3, 0], [2, 13, 4], [0, -2.2, 6.6], 'L', [2, 9, 4], -0.5);
  lintel([-5, -30, 146], [8, 3, 0], [-2, 6, -2], [1, 2, 6], 'R2', [-12, -2, 13], 0.9);
  lintel([-24, 6, 116], [5, 1, -1], [-1, 15, 3], [1, -3, 12], 'B', [-9, 6, -4], 0.3);
  slab([17, -21, 102], [6, 8, 6], 16);
  // HIS HEAD: thrust out between them on a thick neck: a jaw of sand, a stone brow broken at one corner, two burning pits
  const H = J.head;
  g.cone(packed, Q.apart < 0 ? 'body' : 'headn', T.back(T.to([2, 0, 126])), T.back(H.to([14, 0, 139])), 17, 12, 4, 'trunk', T);
  g.ell(packed, 'head', [19, 0, 141], [14, 13.5, 12.5], 4, 'head', H);
  g.box(packed, 'jaw', [27, 0, 131.5], [9.5, 11.5, 6], 3, 2, 'head', H);
  g.box(dark, 'pit', [30.5, 0, 144], [4, 11.4, 4.6], 1.4, 0.2, undefined, H);
  for (const s of [1, -1]) g.ell(eye, 'eye' + s, [33.8, s * 6.4, 143.4], [2.2, 3.9, 1.9], 0.1, undefined, H);
  g.box(dark, 'mouth', [36, 0, 132.6], [1.6, 8.5, 1.7], 0.6, 0.1, undefined, H);
  g.box(block, 'brow', [24.5, 1, 151.4], [13.5, 15.5, 5], 1.8, 0.4, 'carved', H);
  g.box(block, 'nose', [33.4, 0, 142], [3, 2.6, 7.4], 0.8, 0.3, undefined, H);
  // HIS ARMS: hung from the blocks of his shoulders, broken at the elbow, the forearms heavier than the arms
  for (const s of ['R', 'L'] as const) {
    const { top, elbow, fist } = J.arm[s];
    const y = s === 'L' ? 1 : -1;
    const fa = norm(sub(fist, elbow));
    const wrist = add(fist, mul(fa, -11));
    g.cone(packed, 'arm' + s, top, lerp3(top, elbow, 0.86), 14, 9, 4, 'arm');
    g.cone(packed, 'fore' + s, lerp3(elbow, wrist, 0.1), wrist, 10, 13, 3, 'arm');
    const ax = norm(cross(fa, [0, 0, 1]), [0, 1, 0]);
    const az = cross(ax, fa);
    g.boxOn(block, 'cuff' + s, add(lerp3(elbow, wrist, 0.62), mul(ax, y * -9.5)), mul(fa, 11), mul(ax, 4), mul(az, 8), 1.4, 0.4);
    g.boxOn(block, 'cuffb' + s, add(lerp3(elbow, wrist, 0.4), mul(az, 9)), mul(fa, 8), mul(ax, 7), mul(az, 3.4), 1.4, 0.4);
    const haft = s === 'R' || Q.join > 0.6 ? pd : norm(cross(fa, [0.3, 1, 0]));
    g.hand(packed, 'hand' + s, wrist, fist, haft, 5, s === 'R' || Q.join > 0.6 ? THICK / 5 : 0.4);
    // (clods come loose round the joint)
    for (let i = 0; i < 6; i++) {
      const drop = mod(hash(i, y, 3) + Q.at / 48, 1);
      // (each works loose, falls a little way and is taken back)
      const o: V3 = [(hash(i, y, 1) - 0.5) * 30, (hash(i, y, 2) - 0.5) * 24 + y * 9, 9 - Math.sin(drop * Math.PI) * 30];
      const r = 1.6 + hash(i, y, 4) * 2.6;
      g.boxOn(i % 2 ? packed : block, 'clod' + s + i, add(elbow, o), [r, r * 0.3, 0], [-r * 0.3, r, 0], [0, 0, r * 0.9], 0.8, 0);
    }
  }
  // THE PILLAR: fluted drums, a moulded foot where it thickens, broken off slantwise at the end he holds
  const PL = (n: number): V3 => add(P0, mul(pd, n));
  g.cone(marble, 'pillar', PL(0), PL(LONG - 12), THICK * 0.94, THICK * 1.1, 0.4, 'shaft');
  // (broken off slantwise: a tongue of it left standing longer on one side)
  g.boxOn(marble, 'pillar', add(PL(-3), mul(side, 2.6)), mul(pd, 6), mul(side, 4.6), mul(side2, 6.2), 1.2, 1.5, 'broken');
  g.cone(marble, 'cap', PL(LONG - 13), PL(LONG - 11), THICK * 1.3, THICK * 1.3, 0.2);
  g.cone(marble, 'cap', PL(LONG - 9), PL(LONG - 4), THICK * 1.3, THICK * 1.75, 0.4);
  g.boxOn(marble, 'abacus', PL(LONG + 3), mul(pd, 4.4), mul(side, 18), mul(side2, 18), 1.2, 0.2);
  if (Q.apart >= 0) crumble(g, Q.apart, packed, g.sc.mat({ ramp: ['#40263a', '#704046', '#a2664c', '#c48f5a', '#e0b26c'], crease: 0.15, paint: (h) => (hash(h.x, h.y, 5) < 0.2 ? shadeOf(SAND, h.tone - 0.6 + hash(h.y, h.x, 6) * 1.6) : null) }));
  const d = draw(g.sc, 'front', C.ax, C.ay, C, undefined, Q.apart > 60 ? null : ENEMY_RIM);

  // SAND POURING OFF HIM, in threads that widen as they fall, and what has fallen lying round his feet
  const from: [V3, number][] = [[J.arm.R.elbow, 7], [J.arm.L.elbow, 7], [J.waist.to([12, 15, 80]), 5], [T.to([8, -40, 112]), Q.loose > 0 ? 0 : 6], [T.to([8, 40, 112]), Q.loose > 0 ? 0 : 6], [H.to([28, 0, 122]), Q.loose > 0 ? 0 : 5], [J.arm.R.fist, 5], [J.arm.L.fist, 5], [J.leg.L.knee, 5]];
  const under = new Px(C.w, C.h);
  const put = (px: Px, x: number, y: number, col: string): void => {
    if (x < 0 || y < 0 || x >= C.w || y >= C.h) return;
    const v = parseInt(col.slice(1), 16);
    px.d.set([(v >> 16) & 255, (v >> 8) & 255, v & 255, 255], (y * C.w + x) * 4);
  };
  for (let i = 0; i < 700; i++) {
    const a = hash(i, 1, 21) * TAU;
    const r = 26 + 26 * hash(i, 2, 21) ** 1.6;
    const p = d.st.at(g.W([Math.cos(a) * r, Math.sin(a) * r * 1.05, 0]));
    put(under, Math.round(p[0]), Math.round(p[1]), shadeOf(SAND, 0.6 + hash(i, 3, 21) * 3.4));
  }
  const falls: [number, number, string][] = [];
  from.forEach(([o, w], n) => {
    if (w === 0) return;
    for (let i = 0; i < 80 * Q.pour; i++) {
      const k = mod(hash(i, n, 22) + Q.at / 26, 1) ** 1.6;
      const u = o[2] * (1 - k);
      const s = w * (0.25 + k * 0.7);
      const p = d.st.at(g.W([o[0] + (hash(i, n, 23) - 0.5) * s * 2, o[1] + (hash(i, n, 24) - 0.5) * s * 2, u]));
      const c = shadeOf(SAND, 1.6 + hash(i, n, 25) * 2.4);
      for (let l = 0; l < 2 + Math.round(k * 3); l++) falls.push([Math.round(p[0]), Math.round(p[1]) + l, c]);
    }
  });
  const out = new Px(C.w, C.h);
  out.d.set(under.d);
  for (let k = 0; k < C.w * C.h; k++) {
    const a = d.px.d[k * 4 + 3];
    if (!a || (a < 255 && out.d[k * 4 + 3])) continue;
    for (let q = 0; q < 4; q++) out.d[k * 4 + q] = d.px.d[k * 4 + q];
  }
  for (const [x, y, c] of falls) if (x >= 0 && y >= 0 && x < C.w && y < C.h && d.stuff[y * C.w + x] !== eye) put(out, x, y, c);
  return { ...d, px: out };
}

/** His trunk's blocks as he comes apart: where each is, its half sizes. */
const PARTS: readonly (readonly [V3, V3])[] = [
  [[4, -26, 124], [15, 11, 12]], [[4, 24, 125], [14, 13, 11]], [[2, 0, 128], [15, 13, 10]], [[8, -14, 106], [14, 13, 10]], [[8, 14, 105], [13, 14, 11]],
  [[-10, 2, 108], [9, 20, 13]], [[3, -8, 88], [14, 10, 10]], [[3, 10, 87], [13, 9, 9]], [[0, -11, 66], [13, 11, 11]], [[0, 11, 65], [13, 11, 11]],
];
/** WHICH OF HIM GOES WHEN (frames), stone by stone: the stones on his shoulders, an arm, his head, then his trunk from the top, block by
 *  block, the other arm, his legs; the pillar is the last thing standing. */
const GOES: readonly (readonly [RegExp, number])[] = [
  [/^lintelR2/, 0], [/^lintelL|^block16/, 3], [/^lintelR/, 7], [/^lintelB/, 10], [/^foreL|^handL|^cuff.?L|^clod/, 11], [/^armL/, 15], [/^brow|^nose|^eye|^pit|^mouth|^head|^jaw/, 19],
  [/^part42/, 23], [/^part41/, 25], [/^part40/, 28], [/^part45/, 31], [/^part44/, 33], [/^part43/, 36], [/^armR/, 38], [/^foreR|^handR|^cuff.?R/, 40], [/^part47/, 42], [/^part46/, 44], [/^part/, 48],
  [/^knee|^legR|^toeR|^heel/, 51], [/^legL|^toeL/, 54],
];
/** Each piece let go in its turn: it drops, thrown a little outward, and lies; what was packed sand goes to sand as it lands. */
function crumble(g: Fig, t: number, packed: number, loose: number): void {
  const heap = clamp01((t - 18) / 46);
  const kept: (typeof g.sc.prims)[number][] = [];
  g.sc.prims.forEach((p, i) => {
    const go = GOES.find(([r]) => r.test(p.piece));
    if (!go) { kept.push(p); return; }
    const s = (t - go[1] - hash(i, 1, 61) * 5) / 30;
    if (s <= 0) { kept.push(p); return; }
    const mid: V3 = p.k === 'cone' ? mul(add(p.a, p.b), 0.5) : p.k === 'tri' ? p.a : p.c;
    const size = p.k === 'cone' ? Math.max(p.ra, p.rb) : p.k === 'tri' ? 1 : Math.max(...p.axes.map((a) => Math.abs(a[2])));
    const fall = Math.max(0, mid[2] - size * 0.8);
    const land = Math.sqrt((2 * fall) / 520);
    const on = Math.min(s, land);
    const o = norm([mid[0], mid[1], 0], [1, 0, 0]);
    const by: V3 = [o[0] * on * (16 + hash(i, 2, 61) * 34), o[1] * on * (16 + hash(i, 2, 61) * 34), -Math.min(fall, 260 * s * s) + (s > land ? Math.max(0, Math.sin((s - land) * 14)) * 3 * Math.exp(-(s - land) * 9) : 0)];
    const k = p.mat === packed ? 1 - clamp01((s - land * 0.6) / 0.35) : 1;
    if (k < 0.08) return;
    const m = (q: V3): V3 => add(add(mid, mul(sub(q, mid), k)), by);
    if (p.k === 'cone') kept.push({ ...p, a: m(p.a), b: m(p.b), ra: p.ra * k, rb: p.rb * k });
    else if (p.k === 'tri') kept.push(p);
    else kept.push({ ...p, c: m(p.c), axes: p.axes.map((a) => mul(a, k)) as unknown as readonly [V3, V3, V3] });
  });
  g.sc.prims.splice(0, g.sc.prims.length, ...kept);
  if (heap > 0) {
    for (let i = 0; i < 30; i++) {
      const a = hash(i, 5, 71) * TAU;
      const r = Math.sqrt(hash(i, 6, 71)) * 46 * heap;
      const w = (10 + hash(i, 7, 71) * 9) * heap;
      g.ell(loose, 'heap', [Math.cos(a) * r, Math.sin(a) * r, 0], [w, w * 0.9, (15 * (1 - r / 58) + 2) * heap], 5);
    }
  }
}

// ------------------------------------------------------------------------------------------------ HIS MOVES
/** The pillar trailed: its great end on the sand, whatever height his fist is at. */
const trailing = (way: V3, fist: number, grip: number): V3 => {
  const u = Math.max(-0.9, Math.min(0.2, (13 - fist) / (LONG - grip)));
  const f = norm([way[0], way[1], 0]);
  const c = Math.sqrt(1 - u * u);
  return [f[0] * c, f[1] * c, u];
};
const STAND: Clip<GsPose> = {
  frames: 72, loop: true,
  pose: (f) => {
    const b = Math.sin((f / 72) * TAU);
    const s = Math.sin((f / 72) * TAU + 1);
    return { ...GS_STAND, hip: [0, s * 1.6, -3 + b * 1.6], chest: [9 - b * 2.4, s * 1.5, -6 + s * 2], head: [-22 + b * 2, 0, 8 + Math.sin((f / 36) * TAU) * 5], handL: [24 + b * 2, 52, 46 + b * 3], at: f * (72 / 72), pour: 0.6 };
  },
};
/** HIS WALK, 52 frames a round: each foot is hauled up out of the sand, swung, and dropped; all of him sinks onto it and pours. */
export const GS_PACE = 0.75 * 39.19 / 30;
const TRAMP: Clip<GsPose> = {
  frames: 52, loop: true,
  carry: (f) => [f * GS_PACE, 0],
  pose: (f) => {
    const p = f / 52;
    const go = GS_PACE * 52;
    const [r, ru] = stride(p, 0.64, go, 15);
    const [l, lu] = stride(p + 0.5, 0.64, go, 15);
    // (the drop as each foot takes him)
    const sink = (k: number): number => { const q = mod(k, 1); return q < 0.5 ? Math.sin(Math.min(1, q / 0.16) * Math.PI * 0.5) * (1 - smooth((q - 0.16) / 0.34)) : 0; };
    const S = sink(p) + sink(p + 0.5);
    const side = Math.cos((p - 0.12) * TAU);
    const u = 54 - S * 5;
    return {
      ...GS_STAND, hip: [2, -side * 6, -5 - S * 9], hips: [6, side * 5, -side * 9], chest: [13 + S * 7, -side * 7, side * 13 - 4], head: [-24 - S * 4, side * 3, -side * 6 + 4],
      footR: [r - 2, -20, 9 + ru], footL: [l - 2, 19, 9 + lu], toeR: ru > 2 ? 16 : 0, toeL: lu > 2 ? 16 : 0,
      handR: [2 + side * 4, -56, u], handL: [22 - side * 17, 50, 48 - S * 7], pillar: trailing([-0.98, -0.12 + side * 0.03, 0], u, 11), at: f, pour: 0.6 + S * 0.7,
    };
  },
};
/** THE PILLAR, 116 frames: he hauls it up out of the sand past his side, gets both fists on it over his head, bends back under it till one
 *  foot comes off the ground, HANGS there; then all of him goes after it (it lands at frame 52, the length of a house in front of him); he
 *  falls onto it and sinks; it lies buried; he drags it out and round to where he trails it. */
export const GS_HIT = 52;
const SLAM: Clip<GsPose> = {
  frames: 116, hit: GS_HIT,
  pose: (() => {
    const down: V3 = [87, -9, 38];
    const b = keyed<GsPose>(GS_STAND, [
      [0, { at: 0 }],
      [12, { hip: [-3, -4, -13], hips: [8, 0, -12], chest: [22, -8, -18], head: [-28, 0, 14], handR: [4, -60, 50], grip: 18, pillar: trailing([-0.97, -0.24, 0], 50, 18), handL: [34, 40, 66], pour: 0.9 }],
      [26, { hip: [-2, -2, -4], hips: [0, 0, -12], chest: [4, -8, -16], head: [-10, 0, 16], handR: [-2, -62, 126], grip: 30, pillar: norm([-0.72, -0.5, 0.45]), handL: [30, 26, 140] }],
      [38, { ...GS_TOP, chest: [-10, -4, 2] }],
      [44, { chest: [-18, -6, 4] }], [50, { ...GS_TOP, chest: [-25, -6, 4], hip: [-3, 0, -5], head: [13, 4, -4] }],
      [51, { hip: [13, 0, -5], hips: [8, 0, 0], chest: [14, 0, 2], head: [-10, 0, 0], handR: [44, -18, 172], pillar: norm([0.42, -0.2, 0.88]) }, linear],
      [52, { hip: [30, 0, -17], hips: [17, 0, 0], chest: [33, 0, 2], head: [-80, 0, -4], handR: down, pillar: norm([0.93, 0.02, -0.37]), pour: 1.6, loose: 0.7 }, linear],
      [55, { hip: [33, 0, -25], hips: [20, 0, 0], chest: [35, 0, 2], head: [-84, 0, -4], loose: 1 }, easeOut], [60, { loose: 0.6 }], [70, { hip: [32, 0, -23], head: [-80, 0, 0], loose: 0.5 }],
      [76, { hip: [20, 0, -17], hips: [13, 0, 0], chest: [28, 0, -4], join: 0.99, head: [-54, 0, 4], pour: 1 }],
      [87, { hip: [4, 0, -8], hips: [6, 0, -8], chest: [16, -4, -14], handR: [46, -40, 56], grip: 24, pillar: trailing([0.8, -0.6, 0], 56, 24), join: 0, handL: [40, 34, 62], head: [-26, 0, 8], loose: 0 }],
      [100, { hip: [0, 0, -6], chest: [13, 0, -14], handR: [12, -64, 54], grip: 15, pillar: trailing([-0.35, -0.93, 0], 54, 15) }],
      [116, { ...GS_STAND, pillar: GS_STAND.pillar }],
    ]);
    const R = planted(GS_STAND.footR, [[14, 25, [-21, -23, 9], 9], [92, 104, GS_STAND.footR, 9]]);
    const L = planted(GS_STAND.footL, [[36, 46, [38, 20, 27], 4], [50, 52, [40, 19, 9], 0], [78, 91, GS_STAND.footL, 9]]);
    return (f) => {
      const q = b(f);
      const strain = f > 38 && f < 51 ? Math.sin(f * 2.3) * 0.8 : 0;
      return { ...q, footR: R(f), footL: L(f), toeR: f >= 51 && f < 76 ? 22 : 0, toeL: f > 38 && f < 52 ? -20 : 0, handR: [q.handR[0], q.handR[1] + strain, q.handR[2]] as V3, at: f };
    };
  })(),
};
const HURT: Clip<GsPose> = {
  frames: 16,
  pose: (() => {
    const b = keyed<GsPose>(GS_STAND, [[0, {}], [2, { chest: [-9, 6, 14], hip: [-6, 0, -5], head: [-34, 6, 26], handL: [34, 60, 66], pour: 2.4 }, easeOut], [7, { chest: [17, 0, -4], hip: [-2, 0, -9], head: [-14, 0, 4], handL: [20, 50, 42] }], [16, { ...GS_STAND }]]);
    return (f) => ({ ...b(f), at: f * 2 });
  })(),
};
/** HIS END, 100 frames: his fire goes out, and he comes apart, stone by stone from the shoulders down, his sand running out from under his
 *  own weight; the pillar, held up by nothing, stands a moment more, and goes over. */
const APART: Clip<GsPose> = {
  frames: 100,
  pose: (() => {
    const b = keyed<GsPose>(GS_STAND, [
      [0, { apart: 0, let: [16, -58, 96] }], [6, { chest: [-6, 6, 10], head: [-34, 0, 20], pour: 2.4 }, easeOut], [26, { chest: [20, 0, -8], hip: [0, 0, -10], head: [10, 0, 0] }],
      [36, { pillar: norm([-0.8, -0.1, -0.6]) }], [42, { gone: 0 }], [54, { gone: 1, pillar: norm([-0.72, -0.1, -0.7]), hip: [0, 0, -14] }],
      [68, { pillar: norm([-0.6, -0.12, -0.8]) }], [78, { let: [-2, -58, 13], pillar: norm([-0.99, -0.12, 0.05]) }, easeIn], [80, { let: [-2, -58, 17] }], [83, { let: [-2, -58, 12] }, easeIn], [100, { pour: 0 }],
    ]);
    return (f) => ({ ...b(f), at: f, apart: f, pour: 2.4 * (1 - clamp01((f - 40) / 26)) });
  })(),
};
export const GS_CLIPS = { stand: STAND, walk: TRAMP, attack: SLAM, hurt: HURT, die: APART };
void lerp;
