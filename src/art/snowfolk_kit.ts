// THE SNOW'S OTHER FIVE (the half-thawed, the crossbowman, the shield wall, the high horse, the catapult): what they share. The men, the
// coats and the ice are the army's own (snow_army.ts); here is ice one can see into, a crew in one sculpt, and what they carry.
import type { Ramp } from './kit';
import { ENEMY_RIM } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw7 as draw } from './snow_light';
import type { Hit, Sculpt } from '../dev/sculpt';
import { D, Fig, clamp01, dot3, hash, len3, ramp7, seg, shadeOf } from './snow_kit';
import type { Canvas, Joints } from './snow_kit';
import { BRASS, COAT, ICE, LYING, MARK, STEEL, WOOD, iced, vnoise } from './snow_army';
import type { Shot } from './snow_army';

/** The way to the eye, in the sculpt's own space. */
export const EYE: V3 = norm([Math.cos(30 * D) * Math.SQRT1_2, -Math.cos(30 * D) * Math.SQRT1_2, 0.5]);
/** The clear ice of their blocks: ICE by a hair, so that the game knows it (its cracks are the shader's: godot/scripts/snow/ink.gd). */
export const CLEAR: Ramp = ramp7('#362f78', '#524c9c', '#7872be', '#a29ada', '#c2b6e8', '#e0d2f2', '#fef0e8');

/** One of several in one sculpt: his pieces keep names of their own, so that he is inked off his neighbour. */
export class One extends Fig {
  constructor(yaw: number, sc: Sculpt, k: number, readonly pre: string) { super(yaw, sc, k); }
  override cone(...a: Parameters<Fig['cone']>): void { a[1] = this.pre + a[1]; super.cone(...a); }
  override ell(...a: Parameters<Fig['ell']>): void { a[1] = this.pre + a[1]; super.ell(...a); }
  override boxOn(...a: Parameters<Fig['boxOn']>): void { a[1] = this.pre + a[1]; super.boxOn(...a); }
  override ellOn(...a: Parameters<Fig['ellOn']>): void { a[1] = this.pre + a[1]; super.ellOn(...a); }
  override tri(...a: Parameters<Fig['tri']>): void { a[1] = this.pre + a[1]; super.tri(...a); }
}

/** What stands in the ice: rods in the sculpt's own space. */
export interface Ghost { a: V3; b: V3; r: number; ramp: Ramp }
export function ghostsOf(g: Fig, J: Joints, coat: Ramp, boots: Ramp, hem = 9): Ghost[] {
  const out: Ghost[] = [];
  const W = (a: V3, b: V3, r: number, ramp: Ramp): void => { out.push({ a: g.W(a), b: g.W(b), r: r * g.k, ramp }); };
  for (const s of ['R', 'L'] as const) { const q = J.leg[s]; W(q.hip, q.knee, 5, boots); W(q.knee, q.ankle, 3.9, boots); W(q.ankle, add(q.ankle, [6, 0, -1]), 2.6, boots); }
  W(J.hips.to([0, 0, 26]), J.hips.to([-1, 0, 14]), hem, coat);
  return out;
}
/** Plates of broken ice: how far a point is from the edge of its plate, and which plate it is. */
export function plate(q: V3, size: number, s: number): [number, number] {
  const p = [q[0] / size, q[1] / size, q[2] / size], c = p.map(Math.floor);
  let a = 9, b = 9, id = 0;
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    const i = c[0] + x, j = c[1] + y + (c[2] + z) * 37;
    const d = Math.hypot(i + hash(i, j, s) - p[0], c[1] + y + hash(i, j, s + 1) - p[1], c[2] + z + hash(i, j, s + 2) - p[2]);
    if (d < a) { b = a; a = d; id = hash(i, j, s + 3); } else if (d < b) b = d;
  }
  return [(b - a) * size, id];
}
/** ICE ONE CAN SEE INTO: snow on its upper sides, its plates each with a tone of its own, bright where they meet, and deep in it whoever
 *  is caught there, in his colours, paler the deeper he is. `crackd` 0 whole to 1 about to fly apart. */
export function glass(g: Fig, ghosts: readonly Ghost[], seed: number, o: { size?: number; snow?: number; crackd?: number; deep?: number } = {}): number {
  const size = (o.size ?? 11) * g.k, deep = (o.deep ?? 24) * g.k, snow = o.snow ?? 1, hurt = o.crackd ?? 0;
  const bit = (c: string, h: Hit): string => (MARK.on ? '#' + ((parseInt(c.slice(1), 16) & ~1) | (h.n[2] > 0.6 ? 1 : 0)).toString(16).padStart(6, '0') : c);
  return g.sc.mat({ ramp: CLEAR, crease: 0.25, paint: (h) => bit(inside(h), h) });
  function inside(h: Hit): string {
    const n = vnoise(h.p, 4.5 * g.k, seed);
    if (h.n[2] * 0.8 + n * 0.6 > 1.18 - 0.22 * snow) return shadeOf(LYING, h.tone + (n > 0.6 ? 0.7 : 0));
    const [e, id] = plate(h.p, size, seed);
    if (hurt > 0 && e < 0.4 + hurt * 1.3) return e < 0.2 + hurt * 0.6 ? shadeOf(CLEAR, 0) : shadeOf(CLEAR, 4);
    if (e < 0.42 * g.k) return shadeOf(CLEAR, h.tone + 1.4);
    let best: string | null = null;
    // (the line of sight goes on into it)
    for (let t = 0.5; t < deep && !best; t += 1.3) {
      const q = add(h.p, mul(EYE, -t));
      for (const c of ghosts) {
        const ab = sub(c.b, c.a), u = clamp01(dot3(sub(q, c.a), ab) / (dot3(ab, ab) || 1));
        const v = sub(q, add(c.a, mul(ab, u)));
        const l = len3(v);
        if (l < c.r) { const lit = Math.max(0, Math.min(4, h.tone * 0.6 + (v[2] / (l || 1)) * 0.9 + 0.5)); best = t < deep * 0.5 ? shadeOf(c.ramp, lit) : shadeOf(CLEAR, h.tone - 1.6); break; }
      }
    }
    return best ?? shadeOf(CLEAR, h.tone + (id > 0.72 ? 0.8 : id < 0.3 ? -0.8 : 0));
  }
}
export function drip(g: Fig, m: number, at: V3, long: number, w = 1): void { if (long > 0.8) g.cone(m, 'drip', at, add(at, [0, 0, -long]), w, 0.14, 0.3, 'drip'); }
export const clearIce = (g: Fig): number => g.sc.mat({ ramp: ICE, crease: 0 });

/** A SPEAR in anybody's fist: `a` of it behind the fist, `b` before it, the blade after that. */
export function spear(g: Fig, fist: V3, way: V3, a: number, b: number, ice: number, seed: number): { tip: V3; butt: V3 } {
  const w = norm(way);
  const M = (r: Ramp, crust = 1): number => g.sc.mat({ ramp: r, paint: iced(r, ice, seed, undefined, crust), crease: 0 });
  const at = (t: number): V3 => add(fist, mul(w, t));
  g.cone(M(WOOD), 'pole2', at(-a), at(b), 1.05, 0.95, 0.1);
  const steel = M(STEEL, 0.6), across = norm(add(norm(cross(w, [0, 0, 1]), [0, 1, 0]), [0, 0, 0.9]));
  g.cone(M(BRASS), 'sock2', at(b - 2), at(b + 2.5), 1.6, 1.6, 0.2);
  for (const s of [1, -1]) g.tri(steel, 'head2', at(b + 1.5), add(at(b + 6), mul(across, 3 * s)), at(b + 15), 0.7, 0.2);
  g.strip(M(COAT.gold), 'tuft2', [0, 1, 2].map((k) => add(at(b - 3), [-k * 3.2, k * 0.8, -k * k * 1.1])), [2, 2.6, 2.2], norm([0, 0.6, 1]), 0.6, 2);
  if (ice > 0.3) for (let i = 0; i < 6; i++) drip(g, clearIce(g), at(-a + 5 + ((a + b - 10) * (i + hash(seed, i, 4) * 0.8)) / 6), 1.5 + hash(seed, i, 5) * 6, 0.65);
  return { tip: at(b + 15), butt: at(-a) };
}
/** A BOLT as thick as a spear, leather for feathers: from its nock along `way`. */
export const BOLT = 40;
export function bolt(g: Fig, nock: V3, way: V3, ice: number, seed: number, piece = 'bolt', long = BOLT): void {
  const w = norm(way);
  const M = (r: Ramp): number => g.sc.mat({ ramp: r, paint: iced(r, ice, seed, undefined, 0.8), crease: 0 });
  const at = (t: number): V3 => add(nock, mul(w, t));
  g.cone(M(WOOD), piece, at(0), at(long - 6), 1.35, 1.35, 0.1);
  g.cone(M(STEEL), piece + 'h', at(long - 8), at(long), 2.5, 0.2, 0.1);
  const vane = M(COAT.red), side = norm(cross(w, [0, 0, 1]), [0, 1, 0]), up = norm(cross(side, w));
  for (const o of [side, mul(side, -1), up]) { g.tri(vane, piece + 'v', at(1), at(12), add(at(-1), mul(o, 5)), 0.6, 0.1); g.tri(vane, piece + 'v', at(12), add(at(-1), mul(o, 5)), add(at(7), mul(o, 4.6)), 0.6, 0.1); }
}
export const BOLT_CANVAS: Canvas = { w: 110, h: 110, ax: 55, ay: 62 };
/** One that missed: head down in the snow, waist high, still leaning the way it came. */
export function stuck(yaw: number, seed: number, ice = 0.5): Shot {
  const g = new Fig(yaw);
  const w = norm([0.5, (hash(seed, 1, 2) - 0.5) * 0.3, -1]);
  bolt(g, mul(w, -34), w, ice, seed);
  const heap = g.sc.mat({ ramp: LYING });
  for (let i = 0; i < 5; i++) g.ell(heap, 'heap', [Math.cos(i * 1.3) * 3.4, Math.sin(i * 1.3) * 3.4, 0.4], [3.2, 2.8, 1.8 + hash(i, seed, 3) * 1.4], 1.4);
  return end(g, BOLT_CANVAS, false);
}
/** One on its way (its middle is its picture's anchor). */
export function flying(yaw: number, up: number): Shot {
  const g = new Fig(yaw);
  g.floor = false;
  bolt(g, [-BOLT / 2, 0, up], [1, 0, 0], 0, 2);
  return end(g, BOLT_CANVAS, true);
}
/** A PIECE OF THEIR ICE, broken off, with snow on it; `wood`: a splinter of a bolt. */
export function shard(seed: number, wood = false): Shot {
  const g = new Fig(45);
  g.floor = false;
  if (wood) bolt(g, [-8, 0, 0], norm([1, 0.2, (hash(seed, 1, 1) - 0.5) * 2]), 0, seed, 'bolt', 16 + (seed % 3) * 5);
  else {
    const M = glass(g, [], seed, { size: 6, snow: 0.9 }), k = 2.2 + (seed % 4) * 1.5;
    for (let i = 0; i < 3; i++) g.box(M, 'shard', [(hash(seed, i, 2) - 0.5) * k * 2, (hash(seed, i, 3) - 0.5) * k * 2, (hash(seed, i, 4) - 0.5) * k], [k * (0.7 + hash(seed, i, 5)), k * 0.8, k * (0.4 + hash(seed, i, 6) * 0.5)], 0.3, 0.2, undefined, seg([0, 0, 0], hash(seed, i, 7) * 90, hash(seed, i, 8) * 90, hash(seed, i, 9) * 90));
  }
  return end(g, BOLT_CANVAS, false);
}
export function end(g: Fig, C: Canvas, rim: boolean, more: Partial<Shot> = {}): Shot {
  return { d: draw(g.sc, 'front', C.ax, C.ay, C, undefined, rim || MARK.on ? ENEMY_RIM : null), g, mouth: [0, 0, 50], tip: [0, 0, 50], ...more };
}
