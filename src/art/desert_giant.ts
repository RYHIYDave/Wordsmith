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
import { D, Fig, SAND, TAU, dot3, hash, jointsOf, lerp3, mod, shadeOf } from './desert_kit';
import type { Canvas, Frame, ManPose } from './desert_kit';

export const GS_CANVAS: Canvas = { w: 480, h: 480, ax: 240, ay: 380 };
const PACKED: Ramp = ['#1e1228', '#40263a', '#704046', '#a2664c', '#d29a62'];
const BLOCK: Ramp = ['#1c1a34', '#3c3a58', '#686684', '#9c9aae', '#d4d0d4'];
const MARBLE: Ramp = ['#41345a', '#7c6a80', '#bcaa9e', '#efe2c4', '#fffbe8'];

const FRAME: Frame = { hipU: 62, hipOut: 14, thigh: 31, shin: 29, waist: [0, 0, 78], shoulder: [4, 37, 122], neck: [8, 0, 130], armUp: 42, armFore: 42 };
export interface GsPose extends ManPose {
  /** The pillar's way from his right fist to its great end, how far along it he holds it; his left fist on it too, this far along. */
  pillar: V3;
  grip: number;
  both?: number;
  /** How much sand pours off him (0 to 1). */
  pour: number;
}
/** STANDING: bowed under his own shoulders, the pillar dragged behind him with its end in the sand. */
export const GS_STAND: GsPose = {
  hip: [0, 0, -3], hips: [4, 0, 0], chest: [9, 0, -6], head: [-22, 0, 8],
  handR: [6, -56, 53], handL: [24, 52, 46], footR: [-12, -21, 9], footL: [10, 19, 9], outR: -22, outL: 18,
  elbowR: [-0.8, -0.8, 0], elbowL: [-0.6, 1, 0], pillar: norm([-0.86, -0.1, -0.46]), grip: 11, pour: 0.6,
};
/** THE TOP OF HIS SWING: both arms up, all of him bent back like a bow under the pillar, his weight on his rear foot, the other come off
 *  the ground for the step he will bring it down with. */
export const GS_TOP: GsPose = {
  hip: [4, 0, -2], hips: [-8, 0, -8], chest: [-17, -6, 4], head: [14, 4, -4],
  handR: [-18, -26, 204], handL: [-8, 12, 190], footR: [-30, -22, 9], footL: [36, 20, 26], toeL: -20, outR: -30, outL: 6,
  elbowR: [0.15, -1, 0.1], elbowL: [0.3, 1, 0.1], kneeL: [1, 0.25, 0.6], pillar: norm([-0.42, -0.66, 0.62]), grip: 34, both: 6, pour: 1,
};
/** The pillar's length and its half across. */
const LONG = 104;
const THICK = 9;

export function sandGiant(yaw: number, pose: Partial<GsPose> = {}, C: Canvas = GS_CANVAS): Drawn {
  const Q = { ...GS_STAND, ...pose };
  const g = new Fig(yaw);
  const pd = norm(Q.pillar);
  let J = jointsOf(FRAME, Q);
  if (Q.both !== undefined) J = jointsOf(FRAME, { ...Q, handL: add(J.arm.R.fist, mul(pd, Q.both - Q.grip)) });
  const T = J.chest;
  const P0 = add(J.arm.R.fist, mul(pd, -Q.grip));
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
  const eye = g.sc.mat({ ramp: FLAME, paint: (h) => shadeOf(FLAME, h.tone >= 2 ? 4 : 3) });
  const dark = g.sc.mat({ ramp: ['#120a1c', '#120a1c', '#1e1028', '#2a1630', '#3a2038'] });
  /** A squared block set in him, tilted its own way. */
  const slab = (c: V3, r: V3, s: number, on = T, piece = 'block'): void => {
    const t = (n: number): number => (hash(s, n, 6) - 0.5) * 0.5;
    const x = norm([1, t(1), t(2)]);
    const y = norm(cross([t(3), t(4), 1], x));
    const z = cross(x, y);
    g.boxOn(block, piece + s, on.to(c), on.way(mul(x, r[0])), on.way(mul(y, r[1])), on.way(mul(z, r[2])), 1.4, 0.4);
  };

  // HIS LEGS: two columns of beds, spreading into the ground he stands in
  for (const s of ['R', 'L'] as const) {
    const { hip, knee, ankle } = J.leg[s];
    const y = s === 'L' ? 1 : -1;
    g.cone(packed, 'leg' + s, hip, knee, 15, 11.5, 4);
    g.cone(packed, 'leg' + s, knee, ankle, 11, 14.5, 4);
    g.ellOn(packed, 'leg' + s, add(ankle, [5, 0, -3]), [20, 0, 0], [0, 15.5, 0], [0, 0, 7.5], 5);
    slab(add(knee, [9.5, y * 2, 1]), [4, 8, 7.5], y + 3, { to: (q) => q, way: (v) => v, back: (p) => p }, 'knee');
    for (const k of [-1, 0, 1]) g.boxOn(block, 'toe' + s + k, add(ankle, [23 - Math.abs(k) * 3, k * 9, -5]), [5, k, 0], [-k * 0.6, 3.8, 0], [0, 0, 4], 1.4, 0.3);
  }
  // HIS TRUNK: a narrow worn waist under a cliff of a chest
  g.ell(packed, 'body', [0, 0, 64], [16, 23, 13], 5, 'trunk', J.hips);
  g.cone(packed, 'body', [0, 0, 68], [1, 0, 96], 15, 18, 6, 'trunk', J.waist);
  g.ell(packed, 'body', [2, 0, 112], [22, 35, 22], 7, 'chest', T);
  g.ell(packed, 'body', [-7, 0, 126], [17, 31, 13], 6, 'trunk', T);
  // (two great carved lintels for shoulders, one broken shorter; one block in his back, one in his ribs: no more, or he is a heap of boxes)
  const lintel = (c: V3, x: V3, y: V3, z: V3, n: string): void => {
    g.boxOn(block, 'lintel' + n, T.to(c), T.way(x), T.way(y), T.way(z), 2.4, 0.4, 'carved');
  };
  lintel([1, -39, 134], [19, 2, 1], [-1.5, 15, -5], [0, 2.6, 7.4], 'R');
  lintel([-1, 39, 133], [14, -3, 0], [2, 13, 4], [0, -2.2, 6.6], 'L');
  lintel([-5, -30, 146], [8, 3, 0], [-2, 6, -2], [1, 2, 6], 'R2');
  lintel([-24, 6, 116], [5, 1, -1], [-1, 15, 3], [1, -3, 12], 'B');
  slab([17, -21, 102], [6, 8, 6], 16);
  // HIS HEAD: thrust out between them on a thick neck: a jaw of sand, a stone brow broken at one corner, two burning pits
  const H = J.head;
  g.cone(packed, 'body', T.back(T.to([2, 0, 126])), T.back(H.to([14, 0, 139])), 17, 12, 4, 'trunk', T);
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
    const haft = s === 'R' || Q.both !== undefined ? pd : norm(cross(fa, [0.3, 1, 0]));
    g.hand(packed, 'hand' + s, wrist, fist, haft, 5, s === 'R' || Q.both !== undefined ? THICK / 5 : 0.4);
    // (clods come loose round the joint)
    for (let i = 0; i < 6; i++) {
      const o: V3 = [(hash(i, y, 1) - 0.5) * 30, (hash(i, y, 2) - 0.5) * 24 + y * 9, (hash(i, y, 3) - 0.7) * 30];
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
  const d = draw(g.sc, 'front', C.ax, C.ay, C, undefined, ENEMY_RIM);

  // SAND POURING OFF HIM, in threads that widen as they fall, and what has fallen lying round his feet
  const from: [V3, number][] = [[J.arm.R.elbow, 7], [J.arm.L.elbow, 7], [J.waist.to([12, 15, 80]), 5], [T.to([8, -40, 112]), 6], [T.to([8, 40, 112]), 6], [H.to([28, 0, 122]), 5], [J.arm.R.fist, 5], [J.arm.L.fist, 5], [J.leg.L.knee, 5]];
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
    for (let i = 0; i < 80 * Q.pour; i++) {
      const k = hash(i, n, 22) ** 1.5;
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
  void D;
  return { ...d, px: out };
}
