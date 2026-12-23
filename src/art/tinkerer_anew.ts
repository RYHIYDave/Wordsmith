// THE TINKERER PAINTED ANEW: the same woman, on the same bones, in the same things and the same family of colours, painted as a true solid under
// one light with the tool the heroes share (art/anew_solid.ts). BEHIND A SWITCH THAT IS OFF: `TINKERER_ANEW`; with it off nothing of the game reaches this.
//   dev/sculpt_tinkerer.ts sculptTinkerer poses her and lays all of her as it always has; with the switch on it hands that here in place of its own
//   last line (`Laid`), and is given back what that gives: the picture and its stage. So every move, every frame's time, where her hands are, where the
//   wrench runs, how her hair swings and what she holds are today's own numbers, read off the solids she was built of.
// SHE IS AN ENGINEER: overalls of washed-out denim (pale worn knees, a turned-up hem, one strap down), a leather harness that lies ON the cloth,
// three vials in loops at the chest, her rack of vials on her back; copper hair in big locks tied up like a flame; a wrench that has weight.
import type { Px } from '../engine/px';
import type { Drawn, Prim } from '../dev/sculpt';
import { LAST, Sculpt } from '../dev/sculpt';
import { ghostOf, marched, seven } from './anew_marched';
import { Solid7, along, paint7, ramp7, ring, steady } from './anew_solid';
import type { Drawn7, RGB } from './anew_solid';
import { CANVAS3, Sheet, stage } from './skin';
import type { PaintView } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub, trunkOf } from './skeleton';
import type { Build, Skeleton, V3 } from './skeleton';
import { gone, stillPose } from './warrior_anew';
import { turnedStage } from './warrior_up';

/** THE SWITCH: OFF. `calm`: her tones held still from picture to picture (off only to measure it); `stand`: her stand's pictures
 * a second as the game shows them (tools/tinkerer_anew_bake.ts sets it by today's file), by which she is calmed. */
export const TINKERER_ANEW = { on: false, calm: true, stand: 10 };

// --- HER COLOURS: today's own families, seven tones each, the light warm and pale, the dark going to indigo and wine
const DENIM = ramp7('#15133a', '#232a62', '#34498c', '#4d70b4', '#749ad0', '#a9c6e6', '#e0ecf6');
const SHIRT = ramp7('#120f2e', '#1c1c4c', '#2a2f6c', '#3d4a90', '#566cb0', '#7f97cc', '#b4c4e4');
const SKIN7 = ramp7('#4a1c40', '#7e3a54', '#b0605e', '#d98d74', '#f3b592', '#ffd9b8', '#fff2de');
const HAIR = ramp7('#2c0828', '#560e2c', '#861a28', '#b02c22', '#d04822', '#ee7434', '#ffb070');
const LEATHER = ramp7('#1c0c22', '#38182a', '#5a2c2a', '#824a30', '#aa6e40', '#d09a62', '#f0cc98');
const BOOT = ramp7('#1a0c24', '#32162c', '#52262c', '#783e2e', '#a0603c', '#c88c5a', '#ecc090');
const BRASS7 = ramp7('#2a1230', '#54262c', '#86501e', '#bc8424', '#e6b640', '#fbe084', '#fffbe0');
const STEEL = ramp7('#17123a', '#2f2b64', '#4c4c90', '#7a80bc', '#aab2dc', '#dce2f6', '#fffdf2');
const WOOD = ramp7('#1a0a20', '#341628', '#54281f', '#7c4426', '#a46a38', '#c8945a', '#e8c08c');
const TEAL7 = ramp7('#0c1238', '#0e2a50', '#114a68', '#1a7484', '#2ea09c', '#66cab4', '#b4ecd0');
const GLASSD = ramp7('#0a1438', '#0f2c50', '#144e6c', '#1f8090', '#44b8bc', '#9ce8e0', '#ffffff');
const CYANG = ramp7('#0a4a66', '#0f7f9c', '#1ca6c4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff');
const VIOLETG = ramp7('#1a0a3c', '#33145e', '#552690', '#7e48c0', '#a87ae0', '#d4b4f6', '#ffffff');
const AMBERG = ramp7('#2c0f28', '#58241c', '#8e4a14', '#c87c1c', '#eeb03c', '#fbdc80', '#ffffff');
const INK7 = ramp7(...Array.from({ length: 7 }, () => '#160a20'));

const D = Math.PI / 180;
const sq = (v: V3, w: V3): V3 => norm(sub(v, mul(w, dot(v, w))), [1, 0, 0]);
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, e = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  return z ? add(p, mul(z, e)) : p;
};
const floor = (p: V3, least = 0): V3 => (p[2] < least ? [p[0], p[1], least] : p);

/** A fist as the old hand has it: its middle, the way out along the arm, the way what it holds runs. */
export interface Fist { c: V3; d: V3; g: V3 }
/** What dev/sculpt_tinkerer.ts laid of her: her solids (`sc`), and which of them are what (from, to). */
export interface Laid {
  sc: Sculpt;
  s: Skeleton;
  B: Build;
  turn: number;
  view: PaintView;
  tall: number;
  wrench: readonly [number, number];
  /** Where her own wrench is, if it is her own that she holds. */
  plain: { c: V3; d: V3; way: V3; len: number; k: number } | null;
  /** A thing in her left fist (a bomb, a Contraption, a vial). */
  held: readonly [number, number];
  pony: readonly [number, number];
  pack: boolean;
  fistL: Fist | null;
  fistR: Fist | null;
}
export interface Seen extends Drawn { seven: Drawn7; s: Skeleton; told: Sculpt }
/** For `calmHer` only: the pieces her light is taken from; and when only her pieces are wanted, where they are put. */
const HER = { still: null as Solid7 | null, only: false, got: null as Solid7 | null };

/** Her pieces, from what was laid of her. */
export function tinkererSolid(o: Laid): Solid7 {
  const { s, B, sc } = o;
  const b = new Solid7();
  b.sun = 0.55;
  b.dotsOwn = true;
  const [cf, cl, cu] = s.chest;
  const [hf, hl, hu] = s.hips;
  const [ff, fl, fu] = s.face;
  const [ribs, belly, pel] = trunkOf(B, s);

  // --- WHAT SHE IS MADE OF
  const denim = b.stuff({ ramp: DENIM, gain: 1.35, lift: -0.03, steps: [1, 1, 2, 3, 4, 4, 5], seam: 0.8, whole: 4, takes: 0.4 });
  const hem = b.stuff({ ramp: DENIM, gain: 1.1, lift: 0.17, steps: [2, 2, 3, 4, 5, 6, 6], seam: 0.5, whole: 3, takes: 0 });
  // (her trouser legs, `u` down the leg, `v` round it from the front: the knee worn pale, two great folds that run round to the back of the knee)
  const jean = b.stuff({
    ramp: DENIM, gain: 1.35, lift: -0.03, steps: [1, 1, 2, 3, 4, 4, 5], seam: 0.8, whole: 3, takes: 0.4,
    paint: (u, v, t) => {
      const a = Math.min(v, 1 - v) * 2, f = u - 0.16 * a;
      if (u > 0.44 && u < 0.68 && a < 0.42 - 2.4 * Math.abs(u - 0.56) && t >= 3) return 1;
      if ((f > 0.2 && f < 0.26) || (f > 0.72 && f < 0.78)) return t >= 3 ? -1 : 0;
      return 0;
    },
  });
  const shirt = b.stuff({ ramp: SHIRT, gain: 1.35, lift: 0.04, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.8, whole: 4, takes: 0.3 });
  const skin = b.stuff({ ramp: SKIN7, gain: 1.15, lift: 0.07, steps: [1, 2, 3, 3, 4, 5, 5], least: 1, whole: 3, takes: 0.3 });
  const face = b.stuff({ ramp: SKIN7, gain: 1.05, lift: 0.1, steps: [2, 2, 2, 3, 4, 5, 5], least: 2, whole: 2, takes: 0 });
  const hair = b.stuff({ ramp: HAIR, gain: 1.5, lift: -0.07, steps: [1, 1, 2, 3, 3, 4, 4], edge: true, whole: 3, takes: 0 });
  const strap = b.stuff({ ramp: LEATHER, gain: 1.2, lift: 0.06, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.35, whole: 2, takes: 0, bold: 1.5 });
  const glove = b.stuff({ ramp: LEATHER, gain: 1.2, lift: -0.02, steps: [1, 1, 2, 3, 4, 4, 5], seam: 0.4, whole: 3, takes: 0.4 });
  const boot = b.stuff({ ramp: BOOT, gain: 1.4, lift: 0, steps: [1, 1, 2, 3, 4, 4, 5], seam: 0.5, whole: 4, edge: true });
  const brass = b.stuff({ ramp: BRASS7, gain: 1.4, lift: -0.09, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.4, whole: 2, gloss: 0.9, shine: 1, takes: 0, bold: 1.3 });
  const steel = b.stuff({ ramp: STEEL, gain: 1.4, lift: -0.06, steps: [1, 1, 2, 3, 3, 4, 5], seam: 0.4, whole: 3, edge: true, gloss: 0.95, shine: 1, bold: 1.2 });
  const wood = b.stuff({ ramp: WOOD, gain: 1.2, lift: 0, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.5, whole: 2, takes: 0.3 });
  const teal = b.stuff({ ramp: TEAL7, gain: 1.3, lift: 0.05, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.5, whole: 3, takes: 0 });
  const lens = b.stuff({ ramp: GLASSD, takes: 0, paint: (u, v, t) => (v < 0.5 ? 1 : 2) + (t >= 4 ? 1 : 0) - t });
  const glass = [CYANG, AMBERG, VIOLETG].map((r, i) => b.stuff({ ramp: r, takes: 0, glows: i === 0, lift: 0.05, gain: 1.3, seam: 0.5, bold: 1.4, whole: 2 }));
  const cork = b.stuff({ ramp: BRASS7, takes: 0, lift: 0.08 });
  const ink = b.stuff({ ramp: INK7, takes: 0 });
  const grin = b.stuff({ ramp: ramp7('#4a1030', '#6a1a38', '#8a2c40', '#b84c50', '#e8d8d0', '#fff6ec', '#ffffff'), takes: 0 });

  // --- HER LEGS: overalls, cut wide enough to work in, pale at the knee, turned up over the boot
  const [lH, lK, lA] = B.legR;
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L';
    const hip = left ? s.hipL : s.hipR, knee = left ? s.kneeL : s.kneeR, ankle = left ? s.ankleL : s.ankleR;
    const heel = left ? s.heelL : s.heelR, toe = left ? s.toeL : s.toeR;
    const foot = norm(sub(toe, heel));
    const L = (t: number): V3 => lerp3(hip, knee, t), K = (t: number): V3 => lerp3(knee, ankle, t);
    const out = mul(hl, left ? 1 : -1);
    // (flat before and behind, a crease down the front of it: six sides, the front one an edge)
    b.loft(`leg${S}`, jean, along([
      { p: at3(L(0.02), hu, 1.2), x: lH + 0.7, y: lH + 0.6 },
      { p: L(0.42), x: lH + 0.9, y: lH + 0.7 },
      { p: L(0.84), x: lK + 1.2, y: lK + 1.0 },
      { p: K(0.06), x: lK + 1.5, y: lK + 1.1 },
      { p: K(0.3), x: lK + 0.8, y: lK + 1.2 },
      { p: K(0.66), x: lA + 1.6, y: lA + 1.6 },
    ], foot, 6), { cap: [true, true], dk: (i) => (i === 4 ? -0.05 : 0) });
    // the hem turned up: the pale inside of the cloth
    b.loft(`hem${S}`, hem, along([{ p: K(0.62), x: lA + 1.9, y: lA + 1.9 }, { p: K(0.66), x: lA + 2.35, y: lA + 2.3 }, { p: K(0.8), x: lA + 2.3, y: lA + 2.2 }], foot, 7), { cap: [true, true] });
    // THE BOOT: a shaft, a heel, a hard round toe; laced to the ankle
    const fu0 = norm(sub([0, 0, 1], mul(foot, foot[2])), [0, 0, 1]), fs = norm(cross(fu0, foot)), long = len(sub(toe, heel));
    const sd = norm(sub(ankle, knee)), sf = sq(foot, sd), ss = norm(cross(sd, sf));
    b.loft(`shaft${S}`, boot, [ring(K(0.74), mul(sf, lA + 1.3), mul(ss, lA + 1.0), 6), ring(K(1.0), mul(sf, lA + 1.3), mul(ss, lA + 0.8), 6)], { cap: [true, true] });
    const sole = add(heel, mul(fu0, -Math.min(1, Math.max(0, heel[2]))));
    const row = (x: number, w: number, hi: number): V3[] => [[-1, 0], [-0.85, 0.7], [0, 1], [0.85, 0.7], [1, 0]].map(([l, z]) => floor(at3(at3(sole, foot, x), fs, l * w, fu0, z * hi), 0.02));
    b.loft(`foot${S}`, boot, [row(-1.5, 1.7, 3.0), row(long * 0.22, 2.1, 4.6), row(long * 0.6, 2.5, 3.5), row(long + 0.4, 2.5, 3.1), row(long + 1.9, 1.5, 1.7)], { cap: [true, true] });
    b.quad(`lace${S}`, strap, at3(ankle, sf, lA + 1.55, ss, 1.0, sd, 0.2), at3(ankle, sf, lA + 1.55, ss, -1.0, sd, 0.2), at3(ankle, sf, lA + 1.5, ss, -1.0, sd, -1.2), at3(ankle, sf, lA + 1.5, ss, 1.0, sd, -1.2), 0.1);
    void out;
  }

  // --- HER TRUNK: the shirt, and the overalls over it from the hips to a bib on her chest
  const upR = (k: number): V3 => at3(ribs.c, cu, ribs.h[2] * k);
  b.loft('shirt', shirt, [
    ring(at3(s.neck, cu, -0.4), mul(cf, 1.9), mul(cl, 2.4), 10, undefined, 18),
    ring(at3(s.neck, cu, -2.2, cf, -0.3), mul(cf, 2.6), mul(cl, B.shoulderHalf * 0.9), 10, undefined, 18),
    ring(upR(0.1), mul(cf, ribs.h[0] + 0.9), mul(cl, ribs.h[1] + 0.5), 10, undefined, 18),
    ring(upR(-0.8), mul(cf, ribs.h[0] - 0.1), mul(cl, ribs.h[1] - 0.6), 10, undefined, 18),
    ring(belly.c, mul(belly.r[0], belly.h[0] + 0.3), mul(belly.r[1], belly.h[1] + 0.3), 10, undefined, 18),
  ], { cap: [true, true] });
  const waistC = at3(pel.c, hu, 2.4);
  b.loft('seat', denim, [
    ring(at3(belly.c, belly.r[2], 0.2), mul(belly.r[0], belly.h[0] + 0.9), mul(belly.r[1], belly.h[1] + 0.8), 10, undefined, 18),
    ring(at3(pel.c, hu, 1.0), mul(hf, pel.h[0] + 0.7), mul(hl, pel.h[1] + 0.5), 10, undefined, 18),
    ring(at3(pel.c, hu, -2.2), mul(hf, pel.h[0] + 0.4), mul(hl, pel.h[1] + 0.3), 10, undefined, 18),
  ], { cap: [true, true] });
  // THE BIB: three planes round the front of her, its left corner fallen forward with its strap undone: the pale inside of the cloth
  const bib = (deg: number, up: number, o = 0): V3 => {
    const c = upR(up), a = deg * D, w = up > -0.4 ? 1 : 0.86;
    return at3(c, cf, (ribs.h[0] + 1.6 + o) * Math.cos(a) * w, cl, (ribs.h[1] + 1.2 + o) * Math.sin(a) * w);
  };
  const base = (deg: number): V3 => at3(belly.c, belly.r[0], (belly.h[0] + 1.1) * Math.cos(deg * D), belly.r[1], (belly.h[1] + 1.0) * Math.sin(deg * D));
  const degs = [-66, -26, 26, 62], tops = [0.42, 0.42, 0.42, 0.0];
  b.loft('bib', denim, [degs.map(base), degs.map((d) => bib(d, -0.55)), degs.map((d, i) => bib(d, tops[i]))], { open: true, back: hem });
  // its right strap, up over the shoulder; behind, both, crossed under the rack
  const over = (side: 1 | -1, deg: number, w: number): V3 => {
    const c = at3(side > 0 ? lerp3(s.neck, s.shoulderL, 0.62) : lerp3(s.neck, s.shoulderR, 0.62), cu, -1.6);
    const a = deg * D;
    return at3(at3(c, cl, w), cf, Math.cos(a) * 3.2, cu, Math.sin(a) * 3.4);
  };
  const band = (name: string, m: number, side: 1 | -1, w: number, at: V3 | null, fwd: number): void => {
    const rows: V3[][] = [];
    if (at) rows.push([at3(at, cl, -w), at3(at, cl, w)]);
    for (const a of [20, 65, 110, 160]) rows.push([over(side, a, -w), over(side, a, w)].map((p) => at3(p, cf, fwd)));
    b.loft(name, m, rows, { open: true, dk: () => 0.05 });
  };
  band('braceR', denim, -1, 0.9, bib(-42, 0.42, 0.2), 0);

  // --- THE HARNESS, lying on the cloth: a broad belt with its buckle, and a band from her right shoulder to her left hip with three vials in loops
  b.loft('belt', strap, [[1.1, 0.7], [0.9, 1.35], [-1.0, 1.45], [-1.2, 0.8]].map(([y, r]) => ring(at3(waistC, hu, y), mul(hf, pel.h[0] + 0.1 + r), mul(hl, pel.h[1] - 0.3 + r), 10, undefined, 18)));
  const front = at3(waistC, hf, pel.h[0] + 1.6);
  b.block('buckle', brass, front, mul(hl, 1.5), mul(hu, 1.35), mul(hf, 0.35), 0.05);
  {
    const A = at3(lerp3(s.neck, s.shoulderR, 0.72), cu, 1.1, cf, 0.6), Z = at3(waistC, hf, 1.4, hl, pel.h[1] + 1.1, hu, 1.2);
    const row: V3[][] = [], mids: V3[] = [], outs: V3[] = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6, p = lerp3(A, Z, t), c = lerp3(at3(s.neck, cu, -2), waistC, t);
      const f0 = dot(sub(p, c), cf), l0 = dot(sub(p, c), cl);
      const dp = (t < 0.12 ? 2.6 : ribs.h[0] + 2.3 - 0.9 * Math.max(0, t - 0.6) * 2.5), wd = ribs.h[1] + 2.0;
      const x = Math.max(-0.98, Math.min(0.98, l0 / wd)), q = at3(p, cf, Math.max(f0, dp * Math.sqrt(1 - x * x)) - f0);
      const on = norm(at3([0, 0, 0], cf, Math.sqrt(1 - x * x), cl, x * 0.7));
      mids.push(q); outs.push(on);
    }
    for (let i = 0; i <= 6; i++) {
      const run = norm(sub(mids[Math.min(6, i + 1)], mids[Math.max(0, i - 1)])), ac = norm(cross(outs[i], run));
      row.push([at3(mids[i], ac, 1.15), at3(mids[i], ac, -1.15)]);
    }
    b.loft('band', strap, row, { open: true, dk: () => 0.06 });
    // (three, one each of her brews; the cyan one highest: it lights her chin a little)
    [1.75, 3.05, 4.35].forEach((k, i) => {
      const n = Math.floor(k), p = lerp3(mids[n], mids[n + 1], k - n), on = outs[n], c = at3(p, on, 0.9), side = norm(cross(cu, on));
      const V = (y: number, r: number): V3[] => ring(at3(c, cu, y), mul(on, r), mul(side, r), 6);
      b.loft(`vial${i}`, glass[i], [V(-1.6, 0.95), V(1.2, 1.05)], { cap: [true, true] });
      b.loft(`cork${i}`, cork, [V(1.2, 0.7), V(1.7, 0.6)], { cap: [true, true] });
      if (!i) b.glows.push({ a: c, b: at3(c, cu, 1), r: 3.4, k: 0.8 });
    });
  }

  // --- THE CLOTH KNOTTED AT HER THROAT, low, so that her neck is seen
  const wrap = (z: number, r: number, tip: number): V3[] => ring(at3(s.neck, cu, z), mul(cf, 2.1 + r), mul(cl, 2.5 + r), 8, undefined, 22.5).map((p) => at3(p, cu, -tip * dot(norm(sub(p, s.neck)), cf)));
  b.loft('scarf', teal, [wrap(0.9, -0.2, 0.3), wrap(0.3, 0.8, 0.6), wrap(-1.3, 1.1, 1.0), wrap(-2.0, 0.3, 1.0)]);
  {
    const k = at3(s.neck, cf, 3.1, cu, -1.6, cl, 0.5), e = at3(k, cf, 1.4, cu, -3.4, cl, 0.9);
    b.quad('knot', teal, at3(k, cl, -0.8, cu, 0.5), at3(k, cl, 0.9, cu, 0.4), at3(e, cl, 1.1), at3(e, cl, -0.7, cu, -0.8), 0.06);
  }

  // --- HER ARMS: sleeves rolled to the elbow; strong forearms, a burn on one, brass on the other; gloves with the fingers cut off
  const [aS, aE, aW] = B.armR;
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L';
    const sh = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, hand = left ? s.handL : s.handR;
    const outS = mul(cl, left ? 1 : -1), ud = norm(sub(el, sh), [0, 0, -1]), fd = norm(sub(hand, el), cf);
    let bend = sub(ud, fd);
    bend = len(bend) > 0.15 ? norm(bend) : mul(cf, -1);
    const uf = sq(bend, ud), us = norm(cross(ud, uf));
    const U = (t: number, r: number, k = 1): V3[] => ring(lerp3(sh, el, t), mul(uf, r), mul(us, r * k), 6);
    b.loft(`sleeve${S}`, shirt, [ring(at3(sh, outS, -0.4, cu, 1.6), mul(cf, 1.3), mul(outS, 1.0), 6), ring(at3(sh, outS, 0.5, cu, 0.4), mul(cf, 2.2), mul(outS, 1.9), 6), U(0.3, aS + 0.6), U(0.66, aS + 0.35), U(0.96, aE + 0.9)], { cap: [true, true] });
    // (the roll: thick, a tone lighter, the wrong side of the cloth out)
    const vf = sq(bend, fd), vs = norm(cross(fd, vf));
    b.loft(`roll${S}`, shirt, [U(0.86, aE + 0.9), U(0.9, aE + 1.35), ring(at3(el, fd, 1.5), mul(vf, aE + 1.25), mul(vs, aE + 1.2), 6), ring(at3(el, fd, 1.9), mul(vf, aE + 0.6), mul(vs, aE + 0.6), 6)], { dk: () => 0.14 });
    const V = (t: number, r: number, k = 1): V3[] => ring(lerp3(el, hand, t), mul(vf, r), mul(vs, r * k), 6);
    b.loft(`fore${S}`, skin, [V(0, aE + 0.4), V(0.3, aE + 0.65), V(0.62, aW + 0.45), V(0.95, aW + 0.15)], { cap: [true, true] });
    if (left) {
      // THE BRACER: two plates of brass and one great gear, her own work
      b.loft('bracer', brass, [V(0.3, aE + 0.7), V(0.33, aE + 1.0), V(0.7, aW + 0.85), V(0.72, aW + 0.5)], { cap: [true, true] });
      const o1 = sq(outS, fd), gc = at3(lerp3(el, hand, 0.5), o1, 2.0), gs = norm(cross(fd, o1));
      b.loft('gear', brass, [ring(gc, mul(fd, 1.7), mul(gs, 1.7), 8, (_d, j) => (j % 2 ? 0.82 : 1.1)), ring(at3(gc, o1, 0.7), mul(fd, 1.7), mul(gs, 1.7), 8, (_d, j) => (j % 2 ? 0.82 : 1.1))], { cap: [false, true], dk: () => 0.1 });
      b.dot(at3(gc, o1, 0.8), ink, 1, 'gear');
    } else {
      b.dot(at3(lerp3(el, hand, 0.4), outS, aE + 0.4), skin, 1, 'foreR');
      b.dot(at3(lerp3(el, hand, 0.4), outS, aE + 0.4), skin, 2, 'foreR', 1, 0);
    }
    const F = left ? o.fistL : o.fistR;
    b.loft(`cuff${S}`, glove, [V(0.76, aW + 0.7), V(0.8, aW + 1.15), V(1.02, aW + 0.9)], { cap: [true, true] });
    if (F) {
      // THE FIST: the glove on the back of it, her own bare fingers bent round what they hold, the thumb across them
      const g = F.g, reach = sq(F.d, g), ov = norm(cross(g, reach)), bh = dot(ov, sub(F.c, ribs.c)) >= 0 ? ov : mul(ov, -1);
      const P = ([x, y]: readonly [number, number], t: number, w = 2.2): V3 => at3(F.c, reach, x, bh, y, g, t * w);
      const back = [[-2.3, 0.9], [-0.4, 2.0], [1.1, 2.0], [1.0, 0], [-2.2, -1.2]] as const, fing = [[0.9, 2.1], [2.1, 1.4], [2.4, -0.3], [1.5, -1.9], [-0.6, -2.0], [-0.4, 0.2]] as const;
      const slab = (name: string, m: number, l: readonly (readonly [number, number])[], w: number, dk: number): void => {
        b.loft(name, m, [l.map((p) => P(p, -1, w)), l.map((p) => P(p, 1, w))], { cap: [true, true], dk: () => dk });
      };
      slab(`hand${S}`, glove, back, 2.15, 0);
      slab(`fingers${S}`, skin, fing, 2.3, 0.04);
      const th = (x: number, y: number, z: number, r: number): V3[] => [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([i, j]) => at3(at3(F.c, reach, x, bh, y, g, z), g, i * r, bh, j * r));
      b.loft(`thumb${S}`, skin, [th(-1.4, -1.0, 1.7, 0.9), th(0.4, -2.2, 2.0, 0.95), th(1.9, -2.3, 1.3, 0.7)], { cap: [true, true], dk: () => 0.05 });
    }
  }

  // --- HER HEAD ------------------------------------------------------------------------------------------------------------------
  const R = B.headR;
  const H = (f: number, l: number, u: number): V3 => at3(s.head, ff, R[0] * f, fl, R[1] * l, fu, R[2] * u);
  b.loft('neck', skin, [ring(at3(s.neck, cu, -1.0), mul(cf, 1.7), mul(cl, 1.7), 6), ring(H(-0.05, 0, -0.45), mul(ff, 1.6), mul(fl, 1.6), 6)], { dk: () => -0.1 });
  // (rings of her face from her chin up: how far forward, how far back, how wide, how flat before: cheekbones out, the jaw drawn in to a small chin)
  const FACE: readonly (readonly [number, number, number, number])[] = [[-0.92, 0.72, 0.3, 0.2], [-0.68, 0.84, -0.3, 0.56], [-0.34, 0.9, -0.62, 0.78], [0.0, 0.88, -0.74, 0.92], [0.24, 0.84, -0.78, 0.9], [0.5, 0.84, -0.7, 0.86], [0.8, 0.5, -0.5, 0.6]];
  b.loft('face', face, FACE.map(([u, f, k, w]) => [[f, 0], [f * 0.94, w * 0.42], [f * 0.62, w * 0.86], [(f + k) / 2 - 0.1, w], [k, w * 0.5], [k, -w * 0.5], [(f + k) / 2 - 0.1, -w], [f * 0.62, -w * 0.86], [f * 0.94, -w * 0.42]].map(([x, y]) => H(x, y, u))), { cap: [true, true] });
  // her nose: a small straight wedge, its light side and its dark one
  b.tri('face', face, H(0.86, 0.02, 0.18), H(1.1, 0, -0.22), H(0.82, 0.2, -0.26), 0.02);
  b.tri('face', face, H(0.86, -0.02, 0.18), H(0.82, -0.2, -0.26), H(1.1, 0, -0.22), 0.1);
  b.tri('face', face, H(1.1, 0, -0.22), H(0.82, -0.2, -0.28), H(0.82, 0.2, -0.28), -0.25);
  for (const e of [1, -1]) b.loft('ear' + e, skin, [[-0.05, 0.86, 0.14], [0.06, 1.0, 0.0], [-0.1, 0.88, -0.3]].map(([f, l, u]) => [H(f + 0.1, l * e, u), H(f - 0.16, l * e, u)]), { open: true });

  // --- HER HAIR: big locks drawn up off her brow and her neck to the tie, and out of the tie a flame
  const tie = sc.prims[o.pony[0]] as Extract<Prim, { k: 'cone' }>;
  const T0 = tie ? tie.a : H(-0.42, 0, 0.78);
  const RIM: readonly (readonly [number, number, number])[] = [[0.8, 0, 0.5], [0.7, 0.55, 0.44], [0.36, 0.94, 0.28], [0.0, 1.04, 0.1], [-0.42, 1.0, -0.2], [-0.8, 0.62, -0.42], [-0.94, 0, -0.5], [-0.8, -0.62, -0.42], [-0.42, -1.0, -0.2], [0.0, -1.04, 0.1], [0.36, -0.94, 0.28], [0.7, -0.55, 0.44]];
  const rows: V3[][] = [[], [], [], []];
  for (let i = 0; i < 24; i++) {
    const A = RIM[i >> 1], Z = RIM[((i >> 1) + 1) % 12], e = i % 2 ? lerp3(A as unknown as V3, Z as unknown as V3, 0.5) : (A as unknown as V3), k = i % 2 ? 1.0 : 1.12;
    const p = H(e[0] * k, e[1] * k, e[2]), c = H(-0.1, 0, 0.1);
    const bulge = (t: number, r: number): V3 => {
      const q = lerp3(p, T0, t), w = norm(sub(q, c));
      return at3(c, w, (len(sub(p, c)) * (1 - t) + len(sub(T0, c)) * t) * r * (i % 2 ? 0.94 : 1.03));
    };
    rows[0].push(at3(p, fu, i % 2 ? 0.3 : -0.35)); rows[1].push(bulge(0.3, 1.12)); rows[2].push(bulge(0.65, 1.1)); rows[3].push(at3(T0, norm(sub(p, T0)), 1.3));
  }
  b.loft('hair', hair, rows, { cap: [false, true] });
  /** One lock: a blade with a ridge along it, broad and then a point. */
  const lock = (name: string, ps: readonly V3[], w: number, up: V3, dk = 0): void => {
    const n = ps.length - 1, sec = ps.map((p, i) => {
      const t = norm(sub(ps[Math.min(n, i + 1)], ps[Math.max(0, i - 1)])), a = norm(cross(t, up), fl), h = norm(cross(a, t)), k = w * (i === n ? 0.05 : Math.sin(Math.PI * (0.3 + 0.55 * (i / n))));
      return [at3(p, a, k), at3(p, h, k * 0.8), at3(p, a, -k), at3(p, h, -k * 0.5)];
    });
    b.loft(name, hair, sec, { cap: [true, false], dk: () => dk });
  };
  // the fringe, thrown over to her right; a lock before each ear
  lock('lockA', [H(0.3, 0.5, 0.86), H(0.86, 0.3, 0.72), H(1.0, -0.2, 0.5), H(0.86, -0.7, 0.2)], 1.6, ff);
  lock('lockB', [H(0.4, 0.6, 0.8), H(0.8, 0.66, 0.52), H(0.62, 0.98, 0.14)], 1.2, ff);
  lock('lockC', [H(0.34, -0.8, 0.5), H(0.4, -1.04, 0.05), H(0.42, -0.94, -0.5)], 1.0, mul(fl, -1));
  lock('lockD', [H(0.2, 0.9, 0.4), H(0.26, 1.06, -0.05), H(0.3, 0.94, -0.52)], 1.0, fl);
  // the tie, and the flame: along the line her ponytail takes today, thicker, in three tongues of three lengths
  const line: V3[] = [];
  for (let i = o.pony[0]; i < o.pony[1]; i++) { const p = sc.prims[i]; if (p.k === 'cone') { if (!line.length) line.push(p.a); line.push(p.b); } }
  if (line.length > 3) {
    b.loft('tie', teal, along([{ p: at3(T0, norm(sub(line[1], T0)), -0.5), x: 1.7, y: 1.7 }, { p: at3(T0, norm(sub(line[1], T0)), 1.0), x: 1.6, y: 1.6 }], ff, 6), { cap: [true, true] });
    const n = line.length - 1, X = norm(cross(sub(line[n], line[0]), fu), fl);
    const width = [1.4, 2.4, 2.8, 2.4, 1.7, 0.15];
    b.loft('pony', hair, along(line.map((p, i) => ({ p, x: width[i] ?? 0.2, y: (width[i] ?? 0.2) * 0.95 })), X, 8, 0, (_i, deg) => (Math.round(deg / 45) % 2 ? 0.8 : 1.08)), { cap: [true, false] });
    const dirAt = (i: number): V3 => norm(sub(line[Math.min(n, i + 1)], line[Math.max(0, i - 1)]));
    // (they lick out along it and curl up at the end, one after another, all the one way: never a pair, or they are ears)
    const tongue = (name: string, i: number, side: number, long: number, w: number): void => {
      const d = dirAt(i), h = norm(sub(fu, mul(d, dot(fu, d))), ff), a = at3(line[i], X, side * 0.9, h, 0.5), e = norm(at3(d, X, side * 0.42, h, 0.22));
      lock(name, [at3(a, d, -1.8), at3(a, e, long * 0.35), at3(at3(a, e, long * 0.72), h, 0.2), at3(at3(a, e, long), h, 1.2)], w, h);
    };
    // (and two short licks low out of the tie, the way the whole of it goes: from in front it is a fire then, not a cone; as she runs it streams)
    const lick = (name: string, i: number, side: number, long: number, w: number): void => {
      const d = dirAt(i), a = at3(line[i], X, side * 0.7), e = norm(at3(at3([0, 0, 0], d, 1), X, side * 0.95, fu, 0.3));
      lock(name, [a, at3(a, e, long * 0.4), at3(at3(a, e, long * 0.75), d, 0.4), at3(at3(a, e, long * 0.95), d, 1.6)], w, fu);
    };
    lick('lickA', 1, 1, 5.0, 1.5);
    lick('lickB', 0, -1, 4.4, 1.2);
    tongue('tongueA', 2, 0.7, 6.4, 1.9);
    tongue('tongueB', 3, -0.8, 6.0, 1.7);
    tongue('tongueC', 4, 0.5, 4.6, 1.4);
  }

  // --- HER GOGGLES, pushed up on her hair: brass, thick, with a hard glint in the glass
  b.loft('gogband', strap, [0.24, 0.5].map((u) => ring(H(-0.06, 0, u + 0.18), mul(ff, R[0] * 1.02), mul(fl, R[1] * 1.12), 10)), { dk: () => 0 });
  for (const e of [1, -1]) {
    const c = H(0.62, e * 0.47, 0.82), n = norm(at3([0, 0, 0], ff, 1, fl, e * 0.22, fu, 0.45)), x = sq(fl, n), y = norm(cross(n, x)), G = (z: number, r: number): V3[] => ring(at3(c, n, z), mul(x, r), mul(y, r), 8, undefined, 22.5);
    b.loft(`rim${e}`, brass, [G(-1.2, 1.5), G(0.4, 1.9), G(0.8, 1.75), G(0.8, 1.15)], { cap: [true, false], dk: (i) => (i === 2 ? 0.1 : 0) });
    b.loft(`lens${e}`, lens, [G(0.6, 1.25), G(0.65, 0.05)], {});
    b.dot(at3(c, n, 0.65), lens, 6, `lens${e}`, -1, -1);
  }

  // --- HER FACE: dark eyes under dark brows, freckles, a grin with teeth in it
  for (const e of [1, -1]) {
    const ex = H(0.86, e * 0.4, 0.06);
    b.dot(ex, ink, 0, 'face');
    b.dot(ex, ink, 0, 'face', 0, -1);
    b.dot(H(0.84, e * 0.44, 0.34), hair, 1, 'face');
    b.dot(H(0.84, e * 0.44, 0.34), hair, 1, 'face', e, 0);
    b.dot(H(0.84, e * 0.5, -0.2), face, 2, 'face');
  }
  for (const [dx, m, t] of [[-1, grin, 5], [0, grin, 6], [1, grin, 5], [-2, grin, 1], [2, grin, 1]] as const) b.dot(H(0.88, 0, -0.46), m, t, 'face', dx, 0);

  // --- HER RACK OF VIALS (the owner's pick), high between her shoulder blades: a frame of wood, a brass lid, two rows of three
  if (o.pack) {
    const K = 1.4, deep = 1.8 * K, Wd = 2.6, back = at3(ribs.c, cf, -(ribs.h[0] + 1.1), cu, 1.9), C = at3(back, cf, -deep);
    const P = (b2: number, lf: number, up: number): V3 => at3(C, cf, -b2 * K, cl, lf * K, cu, up * K);
    b.block('board', wood, P(-0.9, 0, 0), mul(cf, 0.7), mul(cl, Wd * K), mul(cu, 3.7 * K), -0.12);
    for (const e of [1, -1]) for (const [n, x] of [[0, 0.95], [1, -0.7]]) b.block(`post${e}${n}`, wood, P(x, e * Wd, 0), mul(cf, 0.7), mul(cl, 0.6), mul(cu, 3.7 * K), 0.03);
    for (const [i, z] of [-3.5, 0.0].entries()) b.block(`shelf${i}`, wood, P(0.1, 0, z), mul(cf, deep), mul(cl, (Wd + 0.1) * K), mul(cu, 0.55), 0.08);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) {
      const c = P(0.6, (i - 1) * Wd * 0.62, -1.75 + r * 3.35), V = (y: number, k: number): V3[] => ring(at3(c, cu, y), mul(cf, k), mul(cl, k), 6);
      b.loft(`rv${r}${i}`, glass[(i + r * 2) % 3], [V(-1.5, 1.05), V(0.9, 1.05), V(1.5, 0.5)], { cap: [true, true] });
    }
    const lid = (z: number, k: number): V3[] => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([x, y]) => at3(P(0, 0, z), cf, x * (deep + 0.3) * k, cl, y * (Wd + 0.35) * K * k));
    b.loft('lid', brass, [lid(3.3, 1.0), lid(4.1, 1.02), lid(5.0, 0.62)], { cap: [true, true] });
    const ax = P(0.6, -Wd - 0.1, 0.6), arm = at3(ax, cl, -1.2, cf, -0.5), gp = at3(arm, cf, -2.0, cu, -0.9);
    b.loft('crank', steel, along([{ p: ax, x: 0.55, y: 0.55 }, { p: arm, x: 0.55, y: 0.55 }, { p: gp, x: 0.55, y: 0.55 }], cu, 4), { cap: [true, true] });
  }

  // --- HER WRENCH --------------------------------------------------------------------------------------------------------------------
  if (o.plain) {
    // HER OWN: a forged bar with a groove along it and an open jaw one could turn a ship's bolt with; where it is and as long as today
    const { c, d, way, len: L, k } = o.plain, side = norm(cross(way, d)), th = norm(cross(way, side)), w1 = at3(c, way, L);
    const Q = (base: V3, u: number, v: number, t: number): V3 => at3(base, way, u * k, side, v * k, th, t * k);
    const bar = (u: V3, r: number, t: number): V3[] => [[1, 0.55], [0.4, 1], [-0.4, 1], [-1, 0.55], [-1, -0.55], [-0.4, -1], [0.4, -1], [1, -0.55]].map(([x, y]) => at3(u, side, x * r * k, th, y * t * k));
    b.loft('wrench', steel, [bar(at3(c, way, -2.2 * k), 0.95, 0.62), bar(at3(c, way, -1.2 * k), 0.7, 0.6), bar(at3(w1, way, -0.6 * k), 0.8, 0.62), bar(at3(w1, way, 0.1 * k), 1.15, 0.7)], { cap: [true, true] });
    const head = (name: string, l: readonly (readonly [number, number])[], t: number, dk = 0): void => {
      b.loft(name, steel, [l.map(([u, v]) => Q(w1, u, v, -t)), l.map(([u, v]) => Q(w1, u, v, t))], { cap: [true, true], dk: () => dk });
    };
    head('jaw', [[-0.7, 1.0], [0.3, 2.05], [1.3, 2.2], [1.15, 0.6], [0.8, 0], [1.15, -0.6], [1.3, -2.2], [0.3, -2.05], [-0.7, -1.0]], 0.75);
    head('jaw', [[1.3, 2.2], [2.6, 2.0], [2.95, 1.15], [1.15, 0.62]], 0.75);
    head('jaw', [[1.3, -2.2], [2.45, -2.05], [2.7, -1.2], [1.15, -0.62]], 0.75);
  }
  return b;
}

/** Of a laid sculpture, some of its solids alone. */
function some(o: Laid, a: number, z: number): Sculpt {
  const its = new Sculpt();
  its.spin = o.turn;
  its.mats.push(...o.sc.mats.map((m) => ({ ...m })));
  its.prims.push(...o.sc.prims.slice(a, z));
  return its;
}
const lumOf = (c: RGB): number => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];

/** What was sculpted for the game already (her unique wrenches, her bomb, her Contraption), marched as today and painted by this light: its own shape,
 * its own colours in seven tones; what is the friend's light on it stays that light. */
export function laySolids(b: Solid7, its: Sculpt, pre: string, view: PaintView, st: ReturnType<typeof stage>, ax: number, ay: number, size: { w: number; h: number }): void {
  ghostOf(b, its);
  const of = new Map<number, number>(), own7 = new Map<string, number>();
  const glow = b.stuff({ ramp: CYANG, takes: 0, glows: true });
  marched(b, its, view, st, ax, ay, size, pre, (d, _hit, i, own, lift) => {
    const r = its.mats[i].ramp;
    if (own) {
      const c = ramp7(own)[0], cyan = c[2] > 150 && c[1] > 130 && c[0] < c[1] - 20;
      let m = cyan ? glow : own7.get(own);
      if (m === undefined) own7.set(own, (m = b.stuff({ ramp: seven([own, own, own, own, own]).map((_, _n, l) => l[3]), takes: 0 })));
      d.m = m;
      d.tone = cyan ? (lumOf(c) > 200 ? 6 : 3) : 3;
      return;
    }
    let m = of.get(i);
    if (m === undefined) {
      const mid = ramp7(r[3])[0], metal = Math.max(...mid) > 120;
      of.set(i, (m = mid[2] > 200 && mid[0] < 120 ? b.stuff({ ramp: CYANG, takes: 0, glows: true, lift: 0.02, gain: 1.3, seam: 0.4 }) : b.stuff({ ramp: seven(r), gain: 1.35, lift: Math.min(...mid) > 110 ? -0.14 : metal ? -0.08 : 0.03, least: 2, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.4, whole: 3, spark: metal ? 14 : undefined })));
    }
    d.m = m;
    if (lift) d.lift = lift;
  });
}

/** What she is made of, told as the old sculptor tells it (nothing of it is drawn), for who makes something of her picture afterwards: her reflection's
 * cracks lie on her trunk and head and are never seen through a limb, and its eyes are hers (art/reflections_up.ts). */
function told(o: Laid, b: Solid7): Sculpt {
  const t = new Sculpt(), hexOf = (c: RGB): string => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
  t.spin = o.turn;
  for (const s of b.stuffs) t.mat({ ramp: [1, 2, 3, 4, 5].map((i) => hexOf(s.ramp[i])) as unknown as Parameters<Sculpt['mat']>[0]['ramp'] });
  const [ribs, belly, pel] = trunkOf(o.B, o.s);
  for (const [p, tag] of [[ribs, 'ribs'], [belly, 'belly'], [pel, 'pelvis']] as const) t.ell(0, 'trunk', p.c, [mul(p.r[0], p.h[0] + 1), mul(p.r[1], p.h[1] + 1), mul(p.r[2], p.h[2])], 1, { tag });
  const skull = o.sc.prims.find((p) => p.tag === 'skull' && p.k === 'ell');
  if (skull) t.prims.push({ ...skull, mat: 0 });
  // (her trouser legs, her skin, gloves, boots, bracer and steel: all but her trunk's own)
  for (const m of [2, 4, 8, 9, 10, 11]) t.cone(m, 'armR', o.s.handR, o.s.handR, 0.1, 0.1);
  for (const m of o.sc.marks) if (m.c === '#1a0c1a') t.marks.push({ ...m, on: -1 });
  return t;
}

/** HER, painted: in place of the old sculptor's `draw`. */
export function paintTinkererAnew(o: Laid, rim: string | null): Seen {
  if (HER.only) {
    HER.got = tinkererSolid(o);
    return null as unknown as Seen;
  }
  const size = { w: CANVAS3.w, h: CANVAS3.h + o.tall }, ax = CANVAS3.ax, ay = CANVAS3.ay + o.tall;
  const raw = stage(o.view, ax, ay, size), sheets: Sheet[] = [], part0 = raw.part;
  raw.part = (where) => { const p = part0(where); sheets.push(p); return p; };
  const st = turnedStage(raw, o.turn);
  const b = tinkererSolid(o);
  if (!o.plain && o.wrench[1] > o.wrench[0]) laySolids(b, some(o, ...o.wrench), 'wrench', o.view, st, ax, ay, size);
  if (o.held[1] > o.held[0]) laySolids(b, some(o, ...o.held), 'held', o.view, st, ax, ay, size);
  const drawn = paint7(b, st, sheets, size.w, size.h, rim, HER.still);
  const sc = (LAST.sc = told(o, b));
  // (the stage not yet turned, as the old sculptor hands it back: whoever draws on her picture afterwards turns his points himself)
  return { px: drawn.px as Px, z: drawn.z, stuff: drawn.stuff, st: raw, seven: drawn, s: o.s, told: sc };
}

const RAW = new Map<string, Seen>(), MOVE = new WeakMap<object, number>(), KNOWN = new Map<object, { s: Skeleton; i: number }[]>();
const POSED = new Map<string, Skeleton>();
let moves = 0;
/**
 * A PICTURE OF A MOVE OF HERS, HER TONES HELD STILL (as the Warrior's: art/warrior_anew.ts stillPose, calmed): her light is taken from a pose she has
 * hardly left, and a dot takes the middle tone of the pictures beside it. `tag`: all that is the same through the move (her side, her wrench);
 * `dt`: the time between two of its pictures; `pose`, `paint`: her at a time.
 */
export function calmHer(move: object, tag: string, t: number, long: number, loops: boolean, dt: number, pose: (t: number) => Skeleton, paint: (t: number) => Drawn): Drawn {
  if (!TINKERER_ANEW.calm) return paint(t);
  let id = MOVE.get(move);
  if (id === undefined) MOVE.set(move, (id = moves++));
  const at = (u: number): number => (loops ? ((u % long) + long) % long : Math.max(0, Math.min(long, u)));
  const posed = (u: number): Skeleton => {
    const key = `${id}|${Math.round(u * 6000)}`;
    let s = POSED.get(key);
    if (!s) POSED.set(key, (s = pose(u)));
    return s;
  };
  const raw = (u: number): Seen => {
    const key = `${id}|${tag}|${Math.round(u * 6000)}`;
    let f = RAW.get(key);
    if (!f) {
      const i = Math.round(u / dt), held = stillPose(KNOWN, move, i, loops ? Math.round(long / dt) : 0, (k) => ({ s: posed(at(k * dt)), i: k }));
      if (held && held.i !== i) {
        HER.only = true;
        try { paint(at(held.i * dt)); } finally { HER.only = false; }
        HER.still = HER.got;
      }
      try { f = paint(u) as Seen; } finally { HER.still = HER.got = null; }
      RAW.set(key, f);
      if (RAW.size > 16) RAW.delete(RAW.keys().next().value as string);
    }
    return f;
  };
  const here = posed(at(t)), far = (k: number): number => Math.max(gone(here, posed(at(t - k * dt))), gone(here, posed(at(t + k * dt))));
  let wide = far(1) < 9 ? 1 : 0;
  while (wide && wide < 4 && far(wide + 1) < 4) wide++;
  const own = raw(at(t));
  const near = Array.from({ length: 2 * wide + 1 }, (_, i) => (i === wide ? own : raw(at(t + (i - wide) * dt))).seven);
  LAST.sc = own.told;
  return { ...own, px: steady(near, wide, wide) };
}
