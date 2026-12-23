// THE PHARAOH AS HE FIGHTS (art/pharaoh.ts is his first look; godot/scripts/pharaoh.gd plays him; tools/godot_pharaoh.ts bakes him).
// His body and his gold are pictures made here; HIS BANDS ARE NOT: they are laid live (pharaoh_band.gd), from the places told here.
// Lengths: a dot up; `f` toward where he faces, `l` to his left (the picture's right when he faces us), `u` up; 39.2 of them a tile.

import type { Ramp } from './kit';
import { FLAME } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { Sculpt, draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';
import { GOLD, INSIDE, KING_K, LAPIS, LINEN, MALACHITE, OCHRE, bend, face, hand, sunDisc, ways, wound } from './pharaoh';
import { viewOf } from './skin';

const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const D = Math.PI / 180;

export interface Grip { at: V3; to: V3; palm: V3; open: number; hint: V3 }
export interface KingAs {
  up: boolean;
  hip: V3;
  chest: V3;
  /** The head's place from the neck, its nod (forward) and its tilt (to his left), degrees. */
  head: V3;
  nod: number;
  tilt: number;
  mouth?: number;
  /** His right hand and his left. */
  hands: readonly [Grip, Grip];
  feet: readonly [V3, V3];
  /** His breast pulled open, and nobody in it. */
  open?: boolean;
  /** His gold gone grey: the light has left him. */
  grey?: boolean;
}
/** Where his breast is torn open: a hollow this wide and deep, from the throat to the belt. */
const SLIT = { at: [13, 0, -7] as V3, r: [20, 12.5, 22] as V3 };
const SEAT = { up: false, hip: [-9, 0, 40] as V3, feet: [[24, -11, 4.4], [24, 11, 4.4]] as const };
const REST = (s: number): Grip => ({ at: [9, s * 27, 52], to: [1, 0, -0.55], palm: [0, 0, -1], open: 0.75, hint: [-0.7, s * 0.9, 0] });
/** HIS POSES. */
export const KING: Record<string, KingAs> = {
  // on his throne, one hand lifted: the bands stand up to it
  rule: { ...SEAT, chest: [-6, 0, 83], head: [3, 0, 26], nod: 2, tilt: 0, hands: [REST(-1), { at: [26, 42, 96], to: [0.25, 0.25, 1], palm: [0.6, -0.5, 0.35], open: 1, hint: [-0.3, 0.8, -1] }] },
  // the whip cracked: all of him thrown after his arm, half off his seat
  crack: { ...SEAT, hip: [-4, 0, 41], chest: [15, 7, 78], head: [8, 4, 25], nod: 5, tilt: 11, mouth: 0.5, hands: [{ at: [-16, -46, 72], to: [-0.5, -0.8, 0.1], palm: [0, 0, -1], open: 0.9, hint: [-0.6, -0.7, 0.8] }, { at: [68, 50, 66], to: [0.8, 0.62, -0.3], palm: [0, 0, -1], open: 0.15, hint: [0, 0.4, 0.9] }], feet: [[14, -14, 4.4], [34, 15, 4.4]] },
  // he hauls: laid back against the pull, both fists on the band
  haul: { ...SEAT, chest: [-10, -13, 79], head: [1, -3, 25], nod: -5, tilt: -13, mouth: 0.35, hands: [{ at: [24, -17, 80], to: [0.3, 0.85, -0.1], palm: [-0.8, 0.3, 0.2], open: 0, hint: [-0.4, -1, 0.1] }, { at: [42, 22, 74], to: [0.3, 0.85, -0.1], palm: [-0.8, 0.3, 0.3], open: 0, hint: [-0.2, 0.7, -0.9] }], feet: [[30, -15, 4.4], [34, 17, 4.4]] },
  // the light gone from him: he hangs in his own bandages
  sag: { ...SEAT, chest: [0, 8, 75], head: [9, 11, 17], nod: 19, tilt: 34, grey: true, hands: [{ at: [20, -30, 30], to: [0.35, -0.1, -1], palm: [0.3, 0.8, 0.2], open: 0.55, hint: [-0.5, -0.9, 0.2] }, { at: [30, 39, 28], to: [0.35, 0.2, -1], palm: [0.3, -0.8, 0.2], open: 0.55, hint: [-0.4, 0.9, 0.2] }] },
  // THE GREAT MOMENT: up on his feet, his breast torn open with both hands
  tear: { up: true, hip: [-3, 0, 61], chest: [-4, 0, 102], head: [-1, 0, 27], nod: -15, tilt: -6, mouth: 1, open: true, hands: [{ at: [26, -36, 114], to: [0.35, -0.75, 0.35], palm: [-0.5, -0.5, -0.6], open: 0, hint: [-0.3, -0.75, 1] }, { at: [26, 37, 106], to: [0.35, 0.8, 0.25], palm: [-0.5, 0.5, -0.6], open: 0, hint: [-0.3, 0.75, 1] }], feet: [[16, -31, 4.4], [2, 31, 4.4]] },
};
export const SEEN_AS = { w: 420, h: 380, ax: 210, ay: 300 } as const;
export interface Made { d: Drawn; at: Record<string, V3> }

/** THE KING in one of his poses; and where his bands come from. */
export function king(as: KingAs, size: { w: number; h: number; ax: number; ay: number } = SEEN_AS): Made {
  const k = KING_K, up = as.up;
  const sc = new Sculpt();
  const { F, L, P: P0 } = ways(0);
  const P = (f: number, l: number, u: number): V3 => P0(f * k, l * k, u * k);
  const V = (v: V3): V3 => P(v[0], v[1], v[2]);
  const W = (v: V3): V3 => P0(v[0], v[1], v[2]);
  const loc = (p: V3): V3 => [dot(p, F) / k, dot(p, L) / k, p[2] / k];
  const A = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => [mul(F, rf * k), mul(L, rl * k), [0, 0, ru * k]];
  const hip = as.hip, chest = as.chest;
  // the trunk's own way up, from his hips to his breast; its side
  const ax0 = norm(sub(chest, hip));
  const T = W(ax0);
  const TL = norm(sub(L, mul(T, dot(L, T))));
  const TF = cross(TL, T);
  const B = (f: number, l: number, u: number): V3 => add(V(chest), add(mul(TF, f * k), add(mul(TL, l * k), mul(T, u * k))));
  const BA = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => [mul(TF, rf * k), mul(TL, rl * k), mul(T, ru * k)];
  const inB = (p: V3): V3 => { const q = sub(p, V(chest)); return [dot(q, TF) / k, dot(q, TL) / k, dot(q, T) / k]; };

  const turns = wound((h) => inB(h.p)[2], (h) => Math.atan2(inB(h.p)[1], inB(h.p)[0] + 14) * 0.9, 5.6, 11);
  const linen = sc.mat({
    ramp: LINEN,
    crease: 0.4,
    paint: (h) => {
      if (as.open) {
        const q = inB(h.p);
        if (q.reduce((v, c, i) => v + ((c - SLIT.at[i]) / (SLIT.r[i] + 0.7)) ** 2, 0) < 1) {
          // (the back of his own wrappings, from within)
          const t = (q[2] + q[1] * 0.3 + 60) / 4.2;
          return t - Math.floor(t) < 0.3 ? '#0c0818' : INSIDE[clamp(h.tone - 1, 0, 2)];
        }
      }
      return turns(h);
    },
  });
  const limb = (a: V3, b: V3, seed: number): number => {
    const d = norm(sub(b, a));
    const ref = norm(cross(d, Math.abs(d[2]) > 0.8 ? L : [0, 0, 1]));
    const o = cross(d, ref);
    return sc.mat({ ramp: LINEN, crease: 0.35, paint: wound((h) => dot(sub(h.p, a), d) / k, (h) => Math.atan2(dot(sub(h.p, a), ref), dot(sub(h.p, a), o)) / Math.PI, 4.8, seed) });
  };
  const gold = sc.mat({ ramp: GOLD, crease: 0.3 });

  // THE TRUNK: a cage of ribs and no belly
  sc.ell(linen, 'body', V([hip[0], hip[1], hip[2] + 2]), A(6.8, 10.6, 8), 4);
  sc.cone(linen, 'body', V([hip[0], hip[1], hip[2] + 4]), B(-1.5, 0, -13), 5.6 * k, 6.4 * k, 6 * k);
  sc.ell(linen, 'body', B(0, 0, -3), BA(as.open ? 10.5 : 8.6, as.open ? 16 : 13, as.open ? 17 : 14.5), 7 * k);
  sc.cone(linen, 'body', B(0, -15.5, 8), B(0, 15.5, 8), 4.6 * k, 4.6 * k, 7 * k);
  if (as.open) {
    // (cut open from the throat to the belt: the back of his own wrappings, from within, and a glow far down)
    sc.ell(linen, 'body', B(...SLIT.at), BA(...SLIT.r), 0.8 * k, { carve: true });
  }

  // THE COLLAR: rows of the four colours, lying on his shoulders
  const collar = sc.mat({
    ramp: GOLD,
    crease: 0.2,
    paint: (h) => {
      const [f, l, u] = inB(h.p);
      const r = Math.hypot(l * 0.9, (u - 15) * 1.15, (f - 1) * 0.8);
      const i = Math.floor(r / 3.1), v = r / 3.1 - i;
      if (v < 0.26) return GOLD[clamp(h.tone, 1, 4)];
      const a = Math.atan2(l, 18 - u);
      if (i % 2 === 0 && Math.floor(a * r * 0.42 + 40) % 2) return GOLD[clamp(h.tone, 1, 4)];
      return [GOLD, LAPIS, OCHRE, LAPIS, MALACHITE, LAPIS, GOLD][i % 7][clamp(h.tone, 1, 4)];
    },
  });
  sc.ell(collar, 'collar', B(2.6, 0, as.open ? 9 : 6.5), BA(9, 18.5, as.open ? 9 : 10.5), 0);
  if (as.open) sc.ell(collar, 'collar', B(12, 0, -3), BA(18, 9.5, 14), 0.5 * k, { carve: true });
  const belt = sc.mat({ ramp: GOLD, paint: (h) => (Math.floor((loc(h.p)[1] + 60) / 3) % 3 === 0 ? LAPIS[clamp(h.tone, 1, 3)] : null) });
  sc.ell(belt, 'belt', V([hip[0] + 0.4, hip[1], hip[2] + 8]), A(7.8, 9.8, 2.6), 0);

  // HIS LEGS
  ([-1, 1] as const).forEach((s, i) => {
    const h0 = V([hip[0], hip[1] + s * 6.4, hip[2]]);
    const ank = V(as.feet[i]);
    const len = up ? 38 : 36;
    const knee = bend(h0, ank, len * k, len * k, add(F, mul(L, s * (up ? 0.6 : 0.22))));
    sc.cone(limb(h0, knee, 20 + s), `leg${s}`, h0, knee, 5.2 * k, 3.7 * k, 2);
    sc.cone(limb(knee, ank, 30 + s), `leg${s}`, knee, ank, 3.9 * k, 2.7 * k, 1);
    sc.cone(gold, `foot${s}`, add(ank, [0, 0, -1.6 * k]), add(ank, add(mul(F, 11 * k), add(mul(L, s * 3 * k), [0, 0, -2 * k]))), 2.9 * k, 2 * k, 1);
    sc.cone(gold, `anklet${s}`, lerp3(knee, ank, 0.8), lerp3(knee, ank, 0.93), 3.7 * k, 3.7 * k, 0);
  });
  // HIS KILT: pleated, a gold hem
  const lowU = up ? hip[2] - 29 : hip[2] - 9;
  const kilt = sc.mat({
    ramp: LINEN,
    crease: 0.3,
    paint: (h) => {
      const [f, l, u] = loc(h.p);
      if (up ? u < lowU + 4 + Math.abs(l) * 0.1 : f > 24) return (Math.floor((l + 60) / 3.2) % 3 === 0 ? LAPIS : GOLD)[clamp(h.tone, 1, 4)];
      const q = (up ? l / (0.55 + (hip[2] + 6 - u) * 0.016) : l) / 3 + 40;
      return q - Math.floor(q) < 0.3 ? LINEN[clamp(h.tone - 2, 0, 4)] : null;
    },
  });
  if (up) for (const q of [-1, -0.5, 0, 0.5, 1]) sc.cone(kilt, 'kilt', P(hip[0], q * 3, hip[2] + 4), P(hip[0] + 5, q * 15, lowU - 8), 8.4 * k, 9 * k, 8 * k, { cuts: [{ n: [0, 0, -1] as V3, o: -lowU * k }] });
  else sc.box(kilt, 'kilt', V([hip[0] + 18, hip[1], hip[2] + 3]), [mul(norm(add(F, [0, 0, 0.06])), 18.5 * k), mul(L, 16.5 * k), [0, 0, 6.4 * k]], 5 * k, 0);

  // HIS ARMS: far too long
  const at: Record<string, V3> = {};
  ([-1, 1] as const).forEach((s, i) => {
    const g = as.hands[i];
    const a = B(0, s * 19, 8);
    const la = 34 * k, lb = 35 * k;
    const e = bend(a, V(g.at), la, lb, W(g.hint));
    const w = add(e, mul(norm(sub(V(g.at), e)), Math.min(lb, Math.hypot(...sub(V(g.at), e)))));
    sc.ell(gold, `pad${s}`, add(a, [0, 0, 1.5 * k]), BA(5.6, 6.2, 4.6), 0);
    sc.cone(limb(a, e, 40 + s), `arm${s}`, a, e, 4.2 * k, 3.3 * k, 1);
    sc.cone(limb(e, w, 50 + s), `arm${s}`, e, w, 3.4 * k, 2.6 * k, 1);
    sc.cone(gold, `cuff${s}`, lerp3(e, w, 0.6), lerp3(e, w, 0.9), 4.1 * k, 3.6 * k, 0);
    at[s < 0 ? 'right' : 'left'] = hand(sc, gold, `hand${s}`, w, W(norm(g.to)), W(norm(g.palm)), g.open, s < 0 ? 1 : -1, k * 1.3);
    at[s < 0 ? 'rcuff' : 'lcuff'] = lerp3(e, w, 0.6);
    if (as.open) {
      // (the breast of his wrappings in his fist, drawn out from its edge)
      const flap = sc.mat({ ramp: LINEN, crease: 0.3, paint: (h: Hit) => { const q = dot(sub(h.p, a), T) / k / 5 + 9; const v = q - Math.floor(q); return LINEN[clamp(h.tone - (v < 0.3 ? 1 : 0), 1, 4)]; } });
      const fist = at[s < 0 ? 'right' : 'left'];
      sc.tri(flap, `flap${s}`, B(6, s * 10.5, 7), B(7.5, s * 11, -13), fist, 1.1 * k, 1.5);
      sc.tri(flap, `flap${s}`, B(7.5, s * 11, -13), B(4.5, s * 8, -23), add(fist, mul(T, -4 * k)), 1.0 * k, 1.5);
    }
  });
  at.back = B(-9, 0, 4);

  // HIS HEAD: the striped cloth, the face, the disc
  const hu = norm(add([0, 0, 1], add(mul(F, Math.tan(as.nod * D)), mul(L, Math.tan(as.tilt * D)))));
  const hl = norm(sub(L, mul(hu, dot(L, hu))));
  const hf = cross(hl, hu);
  const neck = B(1, 0, 15);
  const H = add(neck, V(as.head));
  const h3 = (f: number, l: number, u: number): V3 => add(H, add(mul(hf, f * k), add(mul(hl, l * k), mul(hu, u * k))));
  sc.cone(linen, 'neck', B(1, 0, 9), h3(-3, 0, -10), 4.4 * k, 3.8 * k, 4 * k);
  const hood = sc.mat({
    ramp: LAPIS,
    crease: 0.25,
    paint: (h) => {
      const v = sub(h.p, H);
      const u = dot(v, hu) / k, l = Math.abs(dot(v, hl) / k);
      const q = (u > 6 ? u * 0.55 + l * 0.9 : u + l * 0.35) / 3.5;
      return q - Math.floor(q) < 0.46 ? GOLD[clamp(h.tone, 1, 4)] : null;
    },
  });
  sc.ell(hood, 'hood', h3(-4, 0, 9), [mul(hf, 11 * k), mul(hl, 13.5 * k), mul(hu, 16 * k)], 0);
  for (const s of [1, -1]) {
    sc.tri(hood, 'hood', h3(-3, s * 9, 18), h3(-4, s * 21, -17), h3(-2, s * 8, -17), 2.4 * k, 4);
    if (!as.open) sc.box(hood, `lap${s}`, h3(5, s * 11, -26), [mul(hf, 1.7 * k), mul(hl, 3.7 * k), mul(hu, 11 * k)], 1.2, 2);
  }
  sc.cone(gold, 'brow', h3(4.6, -11, 15.5), h3(4.6, 11, 15.5), 1.7 * k, 1.7 * k, 0);
  sc.cone(gold, 'brow', h3(6.4, 0, 16), h3(9.5, 0, 22), 1.5 * k, 1.0 * k, 1);
  face(sc, h3(4, 0, -1), hf, hl, hu, k, false, as.mouth ?? 0);
  for (const s of [1, -1]) {
    sc.cone(gold, 'horn', h3(-1, s * 4, 24), h3(-1, s * 12.5, 30), 1.8 * k, 1.6 * k, 1);
    sc.cone(gold, 'horn', h3(-1, s * 12.5, 30), h3(-1, s * 15.5, 41), 1.6 * k, 1.1 * k, 1.4);
    sc.cone(gold, 'horn', h3(-1, s * 15.5, 41), h3(-1, s * 13, 53), 1.1 * k, 0.5 * k, 1);
  }
  at.disc = h3(0, 0, 38);
  sunDisc(sc, at.disc, hf, hl, hu, k);
  return { d: draw(sc, 'front', size.ax, size.ay, size), at: Object.fromEntries(Object.entries(at).map(([n, p]) => [n, [dot(p, F), dot(p, L), p[2]] as V3])) };
}

// ---------------------------------------------------------------------------------------------------------------------------
// UNWOUND: what is left of him, each by itself. Their middles are the pictures' own.

export const PART = { w: 300, h: 300, ax: 150, ay: 150 } as const;
/** The gold face alone, `yaw` turned to its left, `nod` forward, laughing by `mouth`; nothing behind it. */
export function mask(yaw: number, nod: number, tilt: number, mouth: number): Drawn {
  const sc = new Sculpt();
  const { F, L } = ways(yaw);
  const hu = norm(add([0, 0, 1], add(mul(F, Math.tan(nod * D)), mul(L, Math.tan(tilt * D)))));
  const hl = norm(sub(L, mul(hu, dot(L, hu))));
  const hf = cross(hl, hu);
  const K = KING_K * 2.5;
  face(sc, mul(hu, 4 * K), hf, hl, hu, K, true, mouth, false);
  // (the band of his brow, broken off at either side, and the cobra on it)
  const gold = sc.mat({ ramp: GOLD, crease: 0.2 });
  const p = (f: number, l: number, u: number): V3 => add(mul(hu, (4 + u) * K), add(mul(hf, f * K), mul(hl, l * K)));
  sc.cone(gold, 'brow', p(5, -9, 13), p(8.2, 0, 13.6), 1.0 * K, 1.5 * K, 0);
  sc.cone(gold, 'brow', p(8.2, 0, 13.6), p(5, 9, 13), 1.5 * K, 1.0 * K, 0);
  sc.cone(gold, 'cobra', p(8, 0, 14), p(9.5, 0, 21), 1.6 * K, 1.9 * K, 1);
  sc.cone(gold, 'cobra', p(9.5, 0, 21), p(12.5, 0, 23), 1.5 * K, 0.9 * K, 1);
  return draw(sc, 'front', PART.ax, PART.ay, PART);
}
/** A hand alone, its cuff of gold, cut clean and dark at the wrist. */
export function loose(to: V3, palm: V3, open: number, thumb: 1 | -1): Drawn {
  const sc = new Sculpt();
  const { P } = ways(0);
  const K = KING_K * 3.1;
  const d = norm(P(...to)), n = norm(P(...palm));
  const gold = sc.mat({ ramp: GOLD, crease: 0.22 });
  const w = mul(d, -6 * K);
  hand(sc, gold, 'hand', w, d, n, open, thumb, K);
  const band = sc.mat({ ramp: LAPIS, paint: (h) => { const q = dot(sub(h.p, w), d) / K; return Math.floor((q + 40) / 1.7) % 2 ? GOLD[clamp(h.tone, 1, 4)] : null; } });
  sc.cone(band, 'cuff', add(w, mul(d, -7.4 * K)), add(w, mul(d, 0.4 * K)), 4.3 * K, 3.1 * K, 0, { cuts: [{ n: mul(d, -1), o: -dot(d, w) + 7 * K }] });
  const dark = sc.mat({ ramp: ['#0c0818', '#0c0818', '#1c1430', '#2a1e3c', '#43304c'] });
  sc.ell(dark, 'cut', add(w, mul(d, -7 * K)), [mul(d, 0.7 * K), mul(norm(cross(d, n)), 3.4 * K), mul(norm(cross(d, cross(d, n))), 3.4 * K)], 0);
  return draw(sc, 'front', PART.ax, PART.ay, PART);
}

/** THE WEIGHT at a band's end: a heavy bud of gold, its point the way the band runs; `a`: that way on the picture, from the right going down. */
export const WEIGHT = { w: 80, h: 80, ax: 40, ay: 40 } as const;
export function weight(a: number): Drawn {
  const sc = new Sculpt();
  const { back, eye } = viewOf('front');
  const col = (n: number): V3 => [back[0][n], back[1][n], back[2][n]];
  const X = norm(col(0)), Y = norm(cross(eye, X));
  const s = dot(Y, norm(col(1))) < 0 ? -1 : 1;
  const d = norm(add(mul(X, Math.cos(a)), add(mul(Y, Math.sin(a) * s), mul(eye, 0.22))));
  const q = norm(cross(d, eye)), r = cross(d, q);
  const paint = (h: Hit): string | null => {
    const t = dot(h.p, d), w = Math.atan2(dot(h.p, r), dot(h.p, q));
    if (t > -9 && t < -5.5) return LAPIS[clamp(h.tone, 1, 4)];
    if (t > -4.4 && t < -2.6) return OCHRE[clamp(h.tone, 1, 4)];
    const l = (w / (Math.PI * 2)) * 8 + 8.25;
    return t > -1 && l - Math.floor(l) < 0.17 ? GOLD[clamp(h.tone - 2, 0, 4)] : null;
  };
  const gold = sc.mat({ ramp: GOLD, crease: 0.2, paint });
  sc.cone(gold, 'w', mul(d, -8), mul(d, 2), 5.2, 11.4, 0);
  sc.cone(gold, 'w', mul(d, 2), mul(d, 17), 11.4, 2.2, 5);
  sc.cone(gold, 'ring', add(mul(d, -13), mul(q, -6.5)), add(mul(d, -13), mul(q, 6.5)), 2.4, 2.4, 1);
  return draw(sc, 'front', WEIGHT.ax, WEIGHT.ay, WEIGHT);
}

/** ONE OF HIS OWN DEAD lying on the floor, bound from head to foot, his arms crossed; `turn`: which way he lies. */
export const LAIN = { w: 130, h: 100, ax: 65, ay: 56 } as const;
export function lain(turn: number, wakes: boolean): Drawn {
  const sc = new Sculpt();
  const { F, L } = ways(turn);
  const PL: Ramp = ['#3c2c48', '#76606c', '#b49c88', '#dcc8a4', '#f6ead0'];
  const p = (f: number, l: number, u: number): V3 => add(mul(F, f * 1.06), add(mul(L, l * 1.06), [0, 0, u]));
  const body = sc.mat({ ramp: PL, crease: 0.4, paint: (h) => { const f = dot(h.p, F), l = dot(h.p, L); const q = (f + l * (Math.floor(f / 9) % 2 ? 0.7 : -0.7)) / 3.8, v = q - Math.floor(q); return PL[clamp(h.tone - (v < 0.26 ? 2 : 0), 0, 4)]; } });
  const dark = sc.mat({ ramp: ['#120a1c', '#120a1c', '#1c0f28', '#2a1836', '#2a1836'] });
  const lift = wakes ? 15 : 0;
  sc.cone(body, 'b', p(-34, 0, 4), p(-6, 0, 6), 4, 7.4, 0);
  sc.cone(body, 'b', p(-6, 0, 6), p(17, 0, 7 + lift * 0.7), 7.4, 9, 5);
  sc.ell(body, 'h', p(31, 0, 8 + lift * 1.35), [mul(F, 8), mul(L, 6.8), [0, 0, 7]], 2);
  sc.cone(body, 'f', p(-36, 0, 5), p(-37, 0, 11), 4, 3, 1);
  sc.cone(body, 'a1', p(12, -8, 11 + lift * 0.6), p(8, 5, 15 + lift * 0.5), 2.8, 2.3, 0.5);
  if (wakes) {
    sc.cone(body, 'a2', p(16, 9, 12 + lift * 0.7), p(20, 17, 26), 2.8, 2.4, 0.5);
    sc.cone(body, 'a2', p(20, 17, 26), p(29, 15, 38), 2.4, 1.9, 0.5);
    for (let i = -1; i <= 1; i++) sc.cone(body, `n${i}`, p(29, 15 + i, 38), p(32, 15 + i * 2.6, 44), 1.1, 0.6, 0.3);
  } else sc.cone(body, 'a2', p(12, 8, 11), p(8, -4, 15), 2.8, 2.3, 0.5);
  sc.ell(dark, 'm', p(31, 0, 14.6 + lift * 1.35), [mul(F, 2), mul(L, 2.6), [0, 0, 1.6]], 0);
  if (wakes) for (const s of [1, -1]) sc.mark(p(35, s * 2.8, 14 + lift * 1.35), FLAME[3], 2, 2, 0, 0, 5);
  return draw(sc, 'front', LAIN.ax, LAIN.ay, LAIN);
}
/** HIS GOLD GONE GREY: each colour of him, the light out of it. */
export function dead(c: string): [number, number, number] {
  const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const l = v[0] * 0.35 + v[1] * 0.5 + v[2] * 0.15;
  const warm = v[0] > v[2] + 40;
  const g = Math.min(178, l * (warm ? 0.74 : 0.8) + 6);
  return [Math.round(g * 0.97 + v[0] * 0.03), Math.round(g * 0.95), Math.round(Math.min(200, g * 1.06 + 9))];
}
