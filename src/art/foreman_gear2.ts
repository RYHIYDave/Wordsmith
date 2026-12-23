// WHAT GOES WITH THE FOREMAN AND IS BENT BY THE GAME (godot/scripts/jungle/foreman_gear.gd), as flat stuff to lay along a line: his blade in five lights, the other
// man's gloves one by one (turned sixteen ways, three up and down, their wood upright or lying), what is left of his sleeves, the forest's creepers and their leaves.
import { ramp7, Solid7, ring, along, paint7 } from './anew_solid';
import type { RGB } from './anew_solid';
import { limb } from './herd_folk_small';
import { RIM, stage } from './herd_folk_kit';
import { K, ARC, grip } from './foreman_body2';
import { D, TAU, dot3, hash, lerp3, mod, vnoise } from './jungle_kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

export interface Piece { name: string; w: number; h: number; x: number; y: number; d: Uint8ClampedArray }
const STEEL = ramp7('#141232', '#2a2a52', '#474c74', '#6a7490', '#929caa', '#c0c6c4', '#f4f0e0'), RUSTY = ramp7('#3a1a30', '#6a2c34', '#9a4c38', '#c47a44', '#e6ac64', '#f8d694', '#fff2cc');
const PITCH = ramp7('#160a18', '#2e1622', '#4e2830', '#743e36', '#9a5e42', '#c28a58', '#e6bc80'), DUST = ramp7('#6a3c4a', '#94584a', '#c07c44', '#e4a44c', '#f8c868', '#ffe49a', '#fff8d4');
const GLOVE = ramp7('#38162c', '#6e2c2a', '#a85426', '#dc8a2c', '#fab644', '#ffdc7c', '#fff6c8'), ROPE = ramp7('#22163a', '#46304a', '#76584e', '#a88656', '#d2b270', '#f0dca0', '#fff8d8'), HOLE = ramp7('#0c0418', '#0f061c', '#160a22', '#200e28', '#2c142e', '#3a1c34', '#4a263c');
const RED = ramp7('#2a0e2a', '#4e1a30', '#7a2a36', '#a2423c', '#c0604a', '#da8a66', '#f0b890'), CREAM = ramp7('#30223e', '#5a4454', '#8a7068', '#b89e84', '#d8c2a0', '#eedebc', '#fcf4dc');
const VINE = ramp7('#0a1030', '#142a4a', '#22504c', '#407440', '#78983e', '#b4bc54', '#ecea9c'), WOODY = ramp7('#100e2a', '#221e40', '#3e3448', '#665048', '#94744e', '#c49e62', '#eed094'), LEAFY = ramp7('#08102c', '#10244a', '#175058', '#28784a', '#5ca042', '#a8c848', '#f0f08c');
const cl = (v: number): number => Math.max(0, Math.min(6, Math.round(v)));
const sheet = (name: string, w: number, h: number, at: (x: number, y: number) => RGB | null): Piece => { const d = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = at(x, y); if (c) d.set([c[0], c[1], c[2], 255], (y * w + x) * 4); } return { name, w, h, x: 0, y: 0, d }; };

/** THE BLADE, laid flat: `BL` dots long; its middle line BM dots from the top; its teeth down. Five lights. */
export const BL = Math.round(ARC * K), BH = 50, BM = 18;
const prof = (t: number): number => 3.6 + 3.2 * Math.sin(Math.PI * t) ** 0.8;
function steel(light: number): Piece {
  const TN = 38;
  return sheet(`blade${light}`, BL, BH, (x, y) => {
    const t = (x + 0.5) / BL, o = (y + 0.5 - BM) / K, p = prof(t), T = light + 1;
    if (o < -p) return null;
    if (o <= p) {
      const v = (o + p) / (2 * p), q: V3 = [t * ARC, 40, o], n = vnoise(q, 8, 21) * 0.6 + vnoise(q, 2, 22) * 0.4;
      if (n > 0.7) return RUSTY[cl(T)];
      const k = T + (v > 0.9 ? 1 : 0) + (v < 0.08 ? 1 : 0) + (Math.abs(v - 0.34 - 0.04 * Math.sin(t * 40)) < 0.025 ? -1 : n < 0.36 ? -1 : vnoise([q[0] * 0.3, 1, q[2] * 0.3], 3, 23) > 0.68 ? 1 : 0);
      return STEEL[cl(k)];
    }
    // (its teeth in fives: four long, then the short one that clears the cut; two are gone)
    const f = t * TN, i = Math.floor(f), m = mod(i, 5); if (i < 1 || i >= TN - 1) return null;
    const gone = i === 14 || i === 27, l = gone ? 1.2 : m === 4 ? 2 : 4.8, u = f - i, h = (o - p) / l; if (h > 1) return null;
    const lean = m < 2 ? 0.25 : 0.75, a = 0.06 + (lean - 0.06) * h, b = 0.94 + (lean - 0.94) * h; if (u < a - 0.05 || u > b + 0.05) return null;
    const n = vnoise([t * ARC, 7, o], 1.5, 24) * 0.6 + vnoise([t * ARC, 7, o], 5, 25) * 0.4;
    return n < 0.42 ? PITCH[cl(T)] : n > 0.62 ? DUST[cl(T)] : STEEL[cl(T + (u < lean ? 1 : 0))];
  });
}
/** ONE GLOVE on its wood, nobody in it: `dw` which way the blade ran into it, `hold` the wood's way, `sg` the right one or the left. */
function glove(dw: V3, hold: V3, sg: number): Solid7 {
  const b = new Solid7(), sd = norm(cross(dw, hold), [0, 1, 0]);
  const gl = b.stuff({ ramp: GLOVE, lift: 0.05, gain: 1.2, edge: true, whole: 4, paint: (_u, _v, _t, p) => (vnoise(mul(p, 1 / K), 2, 31) < 0.28 ? -1 : 0) }), rope = b.stuff({ ramp: ROPE, bold: 1.4 }), hole = b.stuff({ ramp: HOLE, lift: -0.1 }), wood = b.stuff({ ramp: ramp7('#1e1028', '#44243a', '#744438', '#a86c3c', '#d49a50', '#f2c878', '#fff0b8'), lift: 0.05 });
  const O: V3 = [0, 0, 0], hang = norm(add(dw, [0, 0, -0.5])), wr = add(mul(hang, 5.4), mul(sd, sg * 1.2)), cf = add(wr, add(mul(hang, 6.6), [0, 0, -1.6]));
  limb(b, 'wood', wood, [mul(hold, -5.6), mul(hold, 5.6)], [1.7, 1.6], 6);
  grip(b, 'g', gl, O, hold, mul(dw, -1), mul(sd, -sg), 1.18);
  for (const v of [-1.2, 1.4]) { const pts = Array.from({ length: 10 }, (_, i): V3 => { const a = (i / 9) * TAU; return add(mul(hold, v + 0.5 * Math.sin(a)), add(mul(dw, 0.2 + Math.cos(a) * 5.8), mul(sd, Math.sin(a) * 5.6))); }); limb(b, `gr${v}`, rope, pts, pts.map(() => 0.75), 4); }
  b.loft('gc', gl, along([{ p: mul(wr, 0.6), x: 3.5, y: 3.3 }, { p: wr, x: 3.1, y: 2.9 }, { p: lerp3(wr, cf, 0.5), x: 4.4, y: 4 }, { p: cf, x: 5.2, y: 4.8 }], hold, 8, 22, (i, d) => (i === 3 ? 1 + 0.12 * Math.sin(d * D * 3 + sg) : 1)), { cap: [true, false], back: hole });
  { const e = norm(sub(cf, wr)); b.loft('gh', hole, [ring(add(cf, mul(e, -0.6)), mul(hold, 4.4), mul(sd, 4.1), 8), ring(add(cf, mul(e, -0.8)), [0.1, 0, 0], [0, 0.1, 0], 8)], {}); }
  b.loft('gl', rope, along([{ p: mul(wr, 0.82), x: 3.9, y: 3.7 }, { p: lerp3(wr, cf, 0.12), x: 3.8, y: 3.6 }], hold, 8, 22), {});
  b.tris.forEach((t, i) => { b.tris[i] = { ...t, p: [mul(t.p[0], K), mul(t.p[1], K), mul(t.p[2], K)] }; }); void dot3;
  return b;
}
export const GYAW = 16, GUP = [-50, 0, 50] as const;
/** (their ways are the picture's: x to the right, y toward the eye, z up) */
function gloves(): Piece[] {
  const out: Piece[] = [], W = 130, H = 130, st = { ...stage(0, W, H, 65, 65) } as ReturnType<typeof stage>;
  for (let a = 0; a < GYAW; a++) GUP.forEach((e, j) => { for (const h of [0, 1]) for (const sg of [1, -1]) {
    // (stage 0: x to the right, y away from the eye)
    const A = (a / GYAW) * TAU, E = e * D, dw: V3 = [Math.cos(E) * Math.cos(A), -Math.cos(E) * Math.sin(A), Math.sin(E)], l: V3 = [Math.sin(A), Math.cos(A), 0], up = norm(cross(dw, l)), hold = h ? l : up[2] < 0 ? mul(up, -1) : up;
    const p = paint7(glove(dw, hold, sg), st, [], W, H, RIM); let x0 = W, x1 = 0, y0 = H, y1 = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (p.px.d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const w = x1 - x0 + 1, hh = y1 - y0 + 1, d = new Uint8ClampedArray(w * hh * 4); for (let y = 0; y < hh; y++) d.set(p.px.d.subarray(((y + y0) * W + x0) * 4, ((y + y0) * W + x0 + w) * 4), y * w * 4);
    out.push({ name: `glove_${a}_${j}_${h}_${sg > 0 ? 0 : 1}`, w, h: hh, x: x0 - 65, y: y0 - 65, d });
  } });
  return out;
}
/** WHAT IS LEFT OF A SLEEVE: broad limp cloth, dull red and cream round it, torn at its end. It lies along a line from the glove (left) to its end (right). */
export const SL = 74, SH = 30;
const sleeve = (n: number): Piece => sheet(`sleeve${n}`, SL, SH, (x, y) => {
  const t = x / SL, v = (y + 0.5) / SH - 0.5, wide = 0.34 + 0.13 * Math.sin(Math.min(1, t * 1.6) * 1.57) - 0.05 * vnoise([x, n * 9, 0], 9, 41), torn = 0.8 + 0.2 * vnoise([y * 1.3, n * 7, 3], 5, 42) - (hash(Math.floor(y / 4), n, 43) > 0.6 ? 0.2 : 0);
  if (Math.abs(v) > wide || t > torn) return null;
  // (a hole worn through it, two folds along it)
  if (Math.hypot((t - 0.6) * 9, (v + 0.1) * 14) < 0.62 + 0.3 * hash(x, y, 44)) return null;
  const fold = Math.sin((v / wide) * 5.2 + t * 2.4 + n), k = 3.2 + fold * 1.15 - (v / wide) * 1.1 + (vnoise([x, y, n], 5, 45) - 0.5) * 1.2, stripe = mod(x + 3 * Math.sin(v * 9 + n) , 15) < 8;
  return (stripe ? RED : CREAM)[cl(k - (t > torn - 0.05 ? 1 : 0))];
});
/** A CREEPER, laid along a line; its upper edge in the light. Three kinds. */
export const CL = 96, CH = 16;
const creeper = (n: number): Piece => sheet(`creeper${n}`, CL, CH, (x, y) => {
  const v = ((y + 0.5) / CH) * 2 - 1, R = n === 1 ? WOODY : VINE, k = 3.3 - v * 2.3 + (v < -0.6 ? 0.6 : 0);
  if (n === 1) return R[cl(k + (mod(v * 5 + Math.sin(x * 0.13) * 0.6, 1) < 0.28 ? -1 : 0))];
  return R[cl(k + (mod(x + v * 5 + n * 5, 19) < 2.4 ? -1.6 : mod(x + v * 5 + n * 5, 19) < 4 ? 0.8 : 0) + (vnoise([x, y, n], 4, 46) - 0.5))];
});
/** Its leaves, eight ways about. */
const leaf = (n: number): Piece => { const S = 27, a = (n * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a), L = 13; const p = sheet(`leaf${n}`, S, S, (x, y) => {
  const dx = x - 13, dy = y - 13, u = (dx * c + dy * s) / L, v = (dy * c - dx * s) / L; if (u < 0 || u > 1) return null;
  const w = 0.42 * Math.sin(Math.PI * u ** 0.75); if (Math.abs(v) > w) return null;
  const up = -(c * v + s * 0.2); return LEAFY[cl(3.6 + up * 3.4 + (Math.abs(v) < 0.05 ? 1.4 : 0) - u * 0.4)];
}); p.x = -13; p.y = -13; return p; };
export const gear = (): Piece[] => [0, 1, 2, 3, 4].map(steel).concat(gloves(), [0, 1].map(sleeve), [0, 1, 2].map(creeper), Array.from({ length: 8 }, (_, n) => leaf(n)));
