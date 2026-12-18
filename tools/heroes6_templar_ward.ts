// THE TEMPLAR'S WARD FROM BEHIND, MEASURED (heroes6, 18 Dec 2026): in every frame of her stance, walk and run seen from
// behind, how many pixels of her head and veil lie inside the ward's outline on the screen (the ward over or behind her
// head: from behind it read as growing out of it), and the frames where any do. Her head and veil are found by drawing the
// frame with them painted one flat colour; the ward's outline is its four corners carried to the screen.
//   npx tsx tools/heroes6_templar_ward.ts
import { cross, norm, add, mul } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { LONG, matronAt } from '../src/dev/matron_moves';
import type { MMove } from '../src/dev/matron_moves';
import { draw } from '../src/dev/sculpt';
import { MATRON_CANVAS } from '../src/dev/sculpt_matron3';
import { FRIEND_RIM } from '../src/art/hero3_knight';

export function wardOverHead(m: MMove, f: number, turn = 90): number {
  const fig = matronAt(m, f, turn);
  for (let i = 0; i < fig.sc.mats.length; i++) {
    const old = fig.sc.mats[i].paint;
    fig.sc.mats[i] = { ...fig.sc.mats[i], paint: (h) => (h.prim.piece === 'head' || h.prim.piece === 'veil' ? '#ff00ff' : old?.(h) ?? null) };
  }
  const d = draw(fig.sc, 'front', MATRON_CANVAS.ax, MATRON_CANVAS.ay, MATRON_CANVAS, undefined, FRIEND_RIM);
  const w = fig.ward!;
  const side = norm(cross(w.up, w.n));
  const st = (d as unknown as { st: { at: (p: V3) => number[] } }).st;
  const corner = (a: number, b: number): number[] => st.at(fig.sc.at(add(w.c, add(mul(side, a * w.hw), mul(w.up, b * w.hh)))));
  const poly = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)];
  const inside = (x: number, y: number): boolean => {
    let c = false;
    for (let i = 0, j = 3; i < 4; j = i++) {
      const [xi, yi] = poly[i];
      const [xj, yj] = poly[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  let n = 0;
  for (let y = 0; y < d.px.h; y++) for (let x = 0; x < d.px.w; x++) {
    const o = (y * d.px.w + x) * 4;
    if (d.px.d[o] === 255 && d.px.d[o + 1] === 0 && d.px.d[o + 2] === 255 && inside(x + 0.5, y + 0.5)) n++;
  }
  return n;
}
if (process.argv[1]?.endsWith('heroes6_templar_ward.ts')) {
  for (const m of ['idle', 'walk', 'run', 'tap'] as MMove[]) {
    const over: string[] = [];
    for (let f = 0; f < LONG[m]; f++) { const n = wardOverHead(m, f); if (n > 0) over.push(`${f}:${n}`); }
    console.log(`${m}: from behind, the ward over or behind her head or veil in ${over.length} of ${LONG[m]} frames${over.length ? ' (frame:pixels ' + over.join(' ') + ')' : ''}`);
  }
}
