// THE PHARAOH'S SEVEN MOMENTS: how he stands in each, what he holds, what flies (pharaoh2_king.ts builds him, tools/godot_pharaoh2.ts bakes them).
import { rnd } from './endless_splash';
import { crook, flail, headpiece, king, pulled, ribbon, scarab } from './pharaoh2_king';
import type { Built, Pose } from './pharaoh2_king';
import { BONE, GOLD, LINEN, Mat, SKIN, Solid, add, at, clamp, cross, mix, mul, norm, sub, turned, vn } from './pharaoh2_solid';
import type { Frame, Look, V3 } from './pharaoh2_solid';

/** How big he is: four heroes, sole to crown. */
export const SIZE = 0.87;
export type Moment = { name: string; yaw: number; make: (o: Solid) => Look };
const UP: V3 = [0, 0, 1], LEFT: V3 = [1, 0, 0];
const grip = (B: Built, s: 'L' | 'R'): V3 => at(B.hands[s], 0, 0.13, 0.5);
/** What flies: `n` torn bits of linen and crumbs of resin round `c`, thrown outward. */
function scraps(o: Solid, c: V3, n: number, far: number, seed: number): void {
  for (let i = 0; i < n; i++) {
    const h = (k: number): number => rnd(i, k, seed);
    const d = norm([h(0) * 2 - 1, (h(1) * 2 - 1) * 0.7 + 0.3, h(2) * 2 - 0.7]), r = far * (0.35 + 0.75 * h(3)), p = add(c, d, r);
    if (p[2] < 0.1) continue;
    if (h(4) < 0.4) {
      const x = norm([h(5) - 0.5, h(6) - 0.5, h(7) - 0.5]), q = add(p, x, 0.2 + 0.35 * h(8));
      ribbon(o, [p, add(mix(p, q, 0.5), UP, 0.12 * h(9)), q], norm([h(6) - 0.5, h(5) - 0.5, 0.4]), 0.14 + 0.12 * h(10), seed + i);
    } else o.dots.push({ p, r: h(5) < 0.25 ? 3 : 2, c: h(6) < 0.3 ? GOLD[4] : h(6) < 0.65 ? SKIN[4] : LINEN[4] });
  }
}

export const MOMENTS: Moment[] = [
  {
    // HE STANDS before his throne: the crook planted like a tree, the flail up at his shoulder, its weights hanging still
    name: 'stand', yaw: -0.35,
    make: (o) => {
      const ax = norm([0.05, -0.04, 1]), fx = norm([-0.3, 0.24, 0.92]);
      const P: Pose = {
        hip: [0, -0.1, 3.86], pelvis: [0.05, 0, 0.05], chest: [0.24, 0, -0.06], head: [-0.5, 0, -0.12],
        L: { p: add([2.05, 0.4, 0], ax, 4.3), side: mul(ax, -1), curl: 1, pole: [0.8, -0.7, -0.6], d: [0.1, 1, 0.1] },
        R: { p: [-2.25, 0.95, 4.15], side: fx, curl: 1, pole: [-0.8, -0.8, -0.5], d: [0.2, 1, 0.05] },
        fl: { p: [0.78, 0.35, 0], turn: 0.3 }, fr: { p: [-0.74, -0.25, 0], turn: -0.35 },
        wound: true, masked: true,
      };
      const B = king(o, P), l = grip(B, 'L'), r = grip(B, 'R');
      crook(o, add(l, ax, -l[2] / ax[2]), add(l, ax, 2.6), [1, 0.35, 0]);
      const b = add(r, fx, 1.9);
      flail(o, add(r, fx, -1.4), b, [add(b, [-0.35, 0.1, -2.2]), add(b, [0.02, 0.3, -2.55]), add(b, [0.4, 0.05, -2.1])], [add(b, [-0.5, 0.2, -0.4]), add(b, [0.0, 0.4, -0.5]), add(b, [0.45, 0.2, -0.4])]);
      return { glows: [{ p: at(B.head, 0.28, 0.75, 0.05), r: 0.3, k: 0.45 }] };
    },
  },
  {
    // THE FLAIL AT ITS HIGHEST: weight on the back leg, the front foot off the floor, back bent like a bow, both shoulders up, the weights far behind
    name: 'up', yaw: -1.1,
    make: (o) => {
      const fx = norm([0.12, -0.72, 0.55]);
      const P: Pose = {
        hip: [0, -0.35, 3.55], pelvis: [-0.22, 0, -0.25], chest: [-0.42, 0.06, -0.55], head: [0.18, 0, 0.45],
        R: { p: [-0.95, -0.9, 8.7], side: fx, curl: 1, pole: [-1, 0.5, 0.1], d: [0.1, -0.2, 1] },
        L: { p: [1.7, 2.5, 5.1], side: norm([-0.25, -0.25, -1]), curl: 1, pole: [1, -0.2, -0.7], d: [0, 1, 0.2] },
        fl: { p: [0.75, 2.0, 0.75], turn: 0.1, heel: -0.35 }, fr: { p: [-0.8, -1.35, 0], turn: -0.75 },
        wound: true, masked: true, shrug: [0.6, 1.3],
      };
      const B = king(o, P), l = grip(B, 'L'), r = grip(B, 'R'), cx = norm([0.25, 0.25, 1]);
      crook(o, add(l, cx, -3.1), add(l, cx, 2.3), [0.3, 1, 0]);
      const b = add(r, fx, 2.0);
      flail(o, add(r, fx, -1.5), b, [add(b, [-1.3, -2.6, 0.5]), add(b, [0.2, -2.9, -0.8]), add(b, [1.5, -1.7, -2.2])], [add(b, [-0.5, -1.3, 1.1]), add(b, [0.1, -1.6, 0.8]), add(b, [0.8, -1.3, 0.3])]);
      return { glows: [{ p: at(B.head, 0.28, 0.75, 0.05), r: 0.3, k: 0.45 }] };
    },
  },
  {
    // DOWN: the whole of him behind it, one long lunge, the breast on the knee, the arm straight, the three weights in the floor
    name: 'down', yaw: -1.1,
    make: (o) => {
      const fx = norm([0.1, 0.9, -0.36]);
      const P: Pose = {
        hip: [0, 0.35, 2.75], pelvis: [0.55, 0, 0.3], chest: [0.5, -0.05, 0.5], head: [-1.2, 0, -0.35],
        R: { p: [-0.2, 4.9, 2.1], side: fx, curl: 1, pole: [-1, 0, 0.6], d: [0.35, 0.8, -0.3] },
        L: { p: [2.5, -1.2, 4.7], side: norm([-0.35, 0.55, -0.8]), curl: 1, pole: [0.4, -1, 0.3], d: [0.6, -0.6, 0.3] },
        fl: { p: [0.75, 2.15, 0], turn: 0.05 }, fr: { p: [-0.75, -2.35, 0], turn: -0.35, heel: 0.75 },
        wound: true, masked: true, shrug: [0.2, 0.5],
      };
      const B = king(o, P), l = grip(B, 'L'), r = grip(B, 'R'), cx = norm([0.35, -0.55, 0.8]);
      crook(o, add(l, cx, -2.6), add(l, cx, 2.4), [0.6, -0.8, 0]);
      const b = add(r, fx, 2.0);
      flail(o, add(r, fx, -1.5), b, [[-2.0, 8.0, 0.5], [0.05, 8.9, 0.5], [2.05, 7.9, 0.5]], [add(b, [-0.95, 0.9, 0.55]), add(b, [0, 1.3, 0.85]), add(b, [1.0, 0.9, 0.55])]);
      return { glows: [{ p: at(B.head, 0.28, 0.75, 0.05), r: 0.3, k: 0.45 }] };
    },
  },
  {
    // THE CROOK HAULED HOME: thrown back on his heels, the elbow drawn far behind him, the hook ripping up the floor; the flail already rising
    name: 'haul', yaw: -0.85,
    make: (o) => {
      const P: Pose = {
        hip: [0, -1.05, 2.75], pelvis: [-0.32, 0, 0.45], chest: [-0.12, 0, 0.6], head: [-0.05, 0, -0.75],
        L: { p: [1.75, -0.05, 3.55], side: norm([-0.02, -0.93, 0.37]), curl: 1, pole: [0.9, -1, 0.1], d: [0.3, 0.55, -0.8] },
        R: { p: [-2.35, -0.6, 6.7], side: norm([-0.45, -0.5, 0.75]), curl: 1, pole: [-1, -0.6, -0.6], d: [-0.2, 0.2, 1] },
        fl: { p: [0.75, 1.55, 0], turn: 0.15, heel: -0.3 }, fr: { p: [-0.75, -1.35, 0], turn: -0.7 },
        wound: true, masked: true, shrug: [-0.3, 0.9],
      };
      const B = king(o, P), l = grip(B, 'L'), r = grip(B, 'R');
      const end: V3 = [1.6, 5.1, 1.35], cx = norm(sub(end, l));
      crook(o, add(l, cx, -1.7), end, [0, 0, -1], 0.7);
      const fx = norm([-0.45, -0.5, 0.75]), b = add(r, fx, 1.8);
      flail(o, add(r, fx, -1.5), b, [add(b, [-0.9, -0.9, -1.9]), add(b, [-0.1, -1.4, -1.9]), add(b, [0.5, -0.6, -2.2])], [add(b, [-0.8, -0.8, 0.1]), add(b, [-0.2, -1.2, 0.1]), add(b, [0.4, -0.7, -0.1])]);
      return { glows: [{ p: at(B.head, 0.28, 0.75, 0.05), r: 0.3, k: 0.45 }] };
    },
  },
  {
    // THE TEARING: planted wide, thrown back, screaming; one fist high, one low, his own linen between them and his breast; the ribs stand open
    name: 'tear', yaw: -0.22,
    make: (o) => {
      const P: Pose = {
        hip: [0, 0.35, 3.45], pelvis: [-0.12, 0, 0], chest: [-0.34, 0.05, 0.1], head: [-0.3, 0.16, -0.1],
        R: { p: [-2.95, 1.0, 8.0], side: norm([-0.7, 0.1, 0.5]), curl: 1, pole: [-1, -0.5, -0.8], d: [-0.2, 0.2, 1] },
        L: { p: [3.0, 1.9, 4.1], side: norm([-0.45, -0.1, -0.8]), curl: 1, pole: [0.7, -0.9, 0.3], d: [0.7, 0.5, -0.3] },
        fl: { p: [1.35, 0.55, 0], turn: 0.55 }, fr: { p: [-1.3, -0.1, 0], turn: -0.6 },
        wound: false, legs: true, masked: false, jaw: 1, open: 1, shrug: [0.3, 1.0],
      };
      const B = king(o, P), l = grip(B, 'L'), r = grip(B, 'R');
      const from = (s: number, th: number): V3 => { const p = B.trunk(s, th); return add(p, norm(sub(p, B.heart)), 0.1); };
      const C = B.chest;
      // (each broad to the eye: from his breast up to the high fist, from his belly and side down to the low one)
      const E = norm([0.19, 0.85, 0.5]), across = (a: V3, b: V3): V3 => norm(cross(sub(b, a), E));
      ([[0.95, -0.55, 0.62, 0.42], [0.8, -1.35, 0.66, 0.2], [0.62, -1.9, 0.56, 0.02]] as const).forEach(([s, th, w, f], i) => {
        const a = add(from(s, th), E, f), e = add(r, [-0.05 + 0.04 * i, 0.12 - 0.08 * i, 0.12 - 0.2 * i]), sd = across(a, e);
        pulled(o, a, sd, w, e, sd, 0.32, 1100 + i, [add(e, [-0.55, 0.2, 0.42 - 0.5 * i]), add(e, [-1.05, 0.3, -0.1 - 0.6 * i]), add(e, [-1.2, 0.15, -1.25 - 0.4 * i])]);
      });
      ([[0.5, 0.75, 0.62, 0.5], [0.33, 0.55, 0.6, 0.45], [0.72, 1.7, 0.6, 0.1]] as const).forEach(([s, th, w, f], i) => {
        const a = add(from(s, th), E, f), e = add(l, [0.05 * i, 0.12 - 0.08 * i, 0.16 - 0.2 * i]), sd = across(a, e);
        pulled(o, a, sd, w, e, sd, 0.32, 1120 + i, [add(e, [0.55, 0.3, 0.3 - 0.35 * i]), add(e, [1.0, 0.3, -0.5 - 0.4 * i]), add(e, [0.95 - 0.35 * i, 0.1, -1.5 - 0.3 * i])]);
      });
      // (the mask, torn off with it, turning over as it falls: whole in sight, its face to the light)
      const M0 = turned({ o: [0, 0, 0], x: LEFT, y: [0, 1, 0], z: UP }, [3.75, 1.0, 7.7], -0.2, 0.55, -0.45), M: Frame = { o: M0.o, x: mul(M0.x, 0.88), y: mul(M0.y, 0.88), z: mul(M0.z, 0.88) };
      headpiece(o, M, true, null);
      scraps(o, B.heart, 90, 4.2, 1200);
      for (let i = 0; i < 16; i++) { const h = (k: number): number => rnd(i, k, 1300), d = norm([h(0) * 2 - 1, 0.7, h(1) * 1.7 - 0.8]); scarab(o, add(B.heart, d, 1.4 + 1.7 * h(2)), norm([h(3) - 0.5, h(4), h(5) - 0.5]), d, 0.2 + 0.1 * h(6), Mat.Beetle, i); }
      return { glows: [{ p: add(B.heart, C.y, 0.75), r: 1.25, k: 1.35 }, { p: at(B.head, 0, 0.7, -0.5), r: 0.35, k: 0.8 }] };
    },
  },
  {
    // LOW AND FAST: on one hand and the balls of his feet, the other hand thrown out for the hero, the head up, the curse running out of his ribs
    name: 'low', yaw: -0.95,
    make: (o) => {
      const P: Pose = {
        hip: [0, -1.5, 2.75], pelvis: [0.72, 0, 0.1], chest: [0.02, 0.1, 0.75], head: [-0.85, 0, -0.7],
        R: { p: [-1.55, 1.95, 0.28], side: norm([1, 0.25, 0]), curl: 0.12, spread: 1, pole: [-1, -0.8, 0.8], d: [-0.2, 1, -0.02] },
        L: { p: [1.35, 3.95, 4.3], side: norm([0.9, 0, 0.3]), curl: 0.42, spread: 1, pole: [1, -0.6, 0.9], d: [0, 1, 0.35] },
        fl: { p: [0.85, -0.7, 0], turn: 0.15, heel: 0.55, pole: [0.5, 1, 0.3] }, fr: { p: [-0.85, -4.1, 0], turn: -0.2, heel: 0.95, pole: [-0.3, 1, 0] },
        wound: false, masked: false, jaw: 0.85, open: 0.9, kilt: 0.36, shrug: [0.9, 0.2],
      };
      const B = king(o, P);
      const h0 = B.heart;
      for (let i = 0; i < 26; i++) { const h = (k: number): number => rnd(i, k, 1400), u = h(0); scarab(o, add(h0, [(h(1) - 0.5) * 1.2, 0.5 + (h(2) - 0.4) * 1.4 * u, -0.9 - u * (h0[2] - 1.0)]), norm([h(3) - 0.5, h(4), -0.6]), norm([h(5) - 0.5, 0.6, 0.4]), 0.2 + 0.1 * h(6), Mat.Beetle, i); }
      return { glows: [{ p: add(h0, B.chest.y, 0.7), r: 1.2, k: 1.3 }, { p: at(B.head, 0, 0.7, -0.4), r: 0.35, k: 0.8 }] };
    },
  },
  {
    // HIS END: on his knees in the shaft of sun, one arm up against it; where it stands on him he is dust and blows away
    name: 'end', yaw: -0.5,
    make: (o) => {
      const P: Pose = {
        hip: [0, -0.35, 1.75], pelvis: [-0.06, 0.05, 0], chest: [0.02, -0.16, 0.1], head: [-0.7, -0.16, -0.3],
        R: { p: [-1.9, 0.9, 5.7], side: norm([1, 0.2, 0.25]), curl: 0.2, spread: 1.2, pole: [-1, 0.3, -0.8], d: [-0.3, 0.1, 1] },
        L: { p: [2.05, 0.9, 0.3], side: norm([1, -0.4, 0]), curl: 0.15, spread: 0.9, pole: [0.9, -0.9, 0.3], d: [0.45, 1, -0.05] },
        fl: { p: [0.95, -1.7, 0], turn: 0.15, pole: [0.4, 1, -0.6], heel: 1.2 }, fr: { p: [-0.9, -1.7, 0], turn: -0.15, heel: 1.2, pole: [-0.4, 1, -0.6] },
        wound: false, masked: false, jaw: 0.75, open: 0.7, kilt: 0.3, shrug: [-0.3, 0.8],
      };
      const B = king(o, P);
      // (the dust off him, blown to his left)
      for (let i = 0; i < 900; i++) {
        const h = (k: number): number => rnd(i, k, 1500), t = h(0) ** 1.4, q = h(7) < 0.6 ? mix(add(B.hands.R.o, [0, 0, 0.8]), B.hands.R.o, h(1)) : mix(B.hands.R.o, at(B.chest, -1.2, 0, 0.8), h(1));
        o.dots.push({ p: add(q, [4.6 * t, -0.2 - 1.5 * t + 0.7 * (h(2) - 0.5), 0.3 + 0.9 * t + 0.5 * Math.sin(t * 5 + h(3)) - 0.6 * t * t + 0.8 * (h(4) - 0.5)]), r: h(5) < 0.12 ? 3 : h(5) < 0.55 ? 2 : 1, c: h(6) < 0.35 ? BONE[4] : h(6) < 0.7 ? LINEN[4] : BONE[3] });
      }
      return { glows: [{ p: add(B.heart, B.chest.y, 0.7), r: 0.7, k: 0.75 }], dust: undefined };
    },
  },
];
/** One of them, whole: built, made his size, turned. */
export function moment(name: string, turn = 0): { o: Solid; L: Look; yaw: number } {
  const m = MOMENTS.find((q) => q.name === name);
  if (!m) throw new Error(`no moment ${name}`);
  const o = new Solid(), L = m.make(o), yaw = m.yaw + turn;
  o.size(SIZE);
  o.yaw(yaw);
  const c = Math.cos(yaw), s = Math.sin(yaw);
  L.glows = L.glows?.map((g) => { const p = mul(g.p, SIZE); return { p: [p[0] * c + p[1] * s, -p[0] * s + p[1] * c, p[2]] as V3, r: g.r * SIZE, k: g.k }; });
  if (name === 'end') {
    // (dust where the sun stands on him: his raised hand first, then down the arm, over the shoulder)
    L.dust = (P) => { const d = (P[2] / SIZE - 4.6) * 0.42 - (P[0] / SIZE + 1.15) * 0.62; return 0.62 - d * 0.62 + 0.75 * (vn(P[0] * 3.1, P[2] * 3.1 + P[1] * 2, 91) - 0.5) + 0.4 * (vn(P[0] * 9, P[2] * 9 + P[1] * 7, 92) - 0.5); };
  }
  return { o, L, yaw };
}
void clamp;
