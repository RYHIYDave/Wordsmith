// SOLIDS MADE INTO ONE BODY: a creature's own balls, rods and bands (new_mobs3.ts Bit), as his pick has them, melted into each other by the sculptor (dev/sculpt.ts), and told
// dot by dot to the painter (picked_paint.ts `given`): where, how it faces, which solid it is, whether the light reaches it. For the figures painted as picked that are flesh and not cloth.
import { Field, Sculpt, draw } from '../dev/sculpt';
import type { Hit, Prim } from '../dev/sculpt';
import { lightOf } from './picked_paint';
import type { Given, Look } from './picked_paint';
import type { PaintView, Stage } from './skin';
import { add, mul } from './skeleton';
import type { V3 } from './skeleton';

const d3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export interface Mould { sc: Sculpt; mats: Map<string, number>; mat: (name: string, meld?: boolean) => number }
export function mould(): Mould {
  const sc = new Sculpt(), mats = new Map<string, number>();
  return { sc, mats, mat: (name, meld = false) => { let m = mats.get(name); if (m === undefined) mats.set(name, (m = sc.mat({ ramp: ['#000000', '#000000', '#000000', '#000000', '#000000'], meld }))); return m; } };
}
/** A band round something: a ring of rods along `at` (a turn is 1). */
export function ring(M: Mould, mat: string, piece: string, tag: string, at: (a: number) => V3, r: (a: number) => number, n = 14): void {
  for (let i = 0; i < n; i++) M.sc.cone(M.mat(mat), piece, at(i / n), at((i + 1) / n), r(i / n), r((i + 1) / n), 0.3, { tag });
}
/** Every dot of it that is seen, with what `look` says lies there; `own` which part of the picture's seams it belongs to. */
export function dotsOf(M: Mould, st: Stage, view: PaintView, size: { w: number; h: number; ax: number; ay: number }, look: (h: Hit, tag: string, mat: string) => Look, pieceOf: (tag: string, prim: Prim) => string, reach = 9): Map<string, Given[]> {
  const L = lightOf(st), at = new Map<number, Hit>(), names = [...M.mats.keys()], out = new Map<string, Given[]>();
  for (const m of M.sc.mats) m.paint = (h) => { const k = h.y * size.w + h.x, was = at.get(k); if (!was || st.near(h.p) >= st.near(was.p)) at.set(k, { ...h }); return null; };
  draw(M.sc, view, size.ax, size.ay, size, undefined, null);
  const field = new Field(M.sc);
  for (const h of at.values()) {
    const tag = h.prim.tag ?? h.prim.piece, l = look(h, tag, names[h.prim.mat]);
    if (!l) continue;
    let lit = true;
    if (d3(h.n, L) > 0) for (let i = 1; i < reach && lit; i++) if (field.at(add(add(h.p, mul(h.n, 0.6)), mul(L, 0.9 + i * 1.7))).d < -0.15) lit = false;
    const piece = pieceOf(tag, h.prim);
    if (!out.has(piece)) out.set(piece, []);
    out.get(piece)!.push({ x: h.x, y: h.y, p: h.p, n: h.n, look: l, lit });
  }
  return out;
}
