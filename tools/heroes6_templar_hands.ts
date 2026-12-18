// THE TEMPLAR'S HANDS AT THE GAME'S SIZE, MEASURED (heroes6, 18 Dec 2026), against the dispatcher's ruling on Movement 10
// at a hero's size: every frame of her stance, walk and run, from in front and from behind, how many game pixels of each
// hand are seen and how wide and tall they lie (her right fist on the censer's chain, her open left hand before the ward);
// the frame where each is smallest. Each hand is found by drawing the frame again with that hand painted one flat colour.
//   npx tsx tools/heroes6_templar_hands.ts
import { LONG, matronAt } from '../src/dev/matron_moves';
import type { MMove } from '../src/dev/matron_moves';
import { draw } from '../src/dev/sculpt';
import { MATRON_CANVAS } from '../src/dev/sculpt_matron3';
import { FRIEND_RIM } from '../src/art/hero3_knight';

const HAND = new Set(['fist', 'fingers', 'knuckle', 'thumb', 'palm', 'finger']);
export function handBox(m: MMove, f: number, turn: number, side: 'armR' | 'armL'): { n: number; w: number; h: number; cx: number; cy: number } {
  const fig = matronAt(m, f, turn);
  const keep = fig.sc.prims.filter((p) => p.piece.startsWith(side) && HAND.has(p.tag ?? ''));
  const mats = new Set(keep.map((p) => p.mat));
  const saved = [...mats].map((i) => [i, fig.sc.mats[i].paint] as const);
  for (const i of mats) fig.sc.mats[i] = { ...fig.sc.mats[i], paint: (h) => (h.prim.piece.startsWith(side) && HAND.has(h.prim.tag ?? '') ? '#ff00ff' : saved.find((s) => s[0] === i)?.[1]?.(h) ?? null) };
  const d = draw(fig.sc, 'front', MATRON_CANVAS.ax, MATRON_CANVAS.ay, MATRON_CANVAS, undefined, FRIEND_RIM);
  let n = 0, x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
  for (let y = 0; y < d.px.h; y++) for (let x = 0; x < d.px.w; x++) {
    const o = (y * d.px.w + x) * 4;
    if (d.px.d[o] === 255 && d.px.d[o + 1] === 0 && d.px.d[o + 2] === 255 && d.px.d[o + 3] === 255) { n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  }
  return { n, w: n ? x1 - x0 + 1 : 0, h: n ? y1 - y0 + 1 : 0, cx: Math.round((x0 + x1) / 2), cy: Math.round((y0 + y1) / 2) };
}
if (process.argv[1]?.endsWith('heroes6_templar_hands.ts') && process.argv[2] === 'at') {
  // (where each hand is in the frames asked: side,move,frame,turn ... -> its box, for the close-ups)
  for (const a of process.argv.slice(3)) {
    const [side, m, f, t] = a.split(',');
    const b = handBox(m as MMove, Number(f), Number(t), side as 'armR' | 'armL');
    console.log(`${a} ${b.cx} ${b.cy} ${b.w} ${b.h} ${b.n}`);
  }
} else if (process.argv[1]?.endsWith('heroes6_templar_hands.ts')) {
  for (const side of ['armR', 'armL'] as const) for (const m of ['idle', 'walk', 'run', 'tap'] as MMove[]) for (const turn of [0, 90]) {
    let worst = { n: 1e9, w: 0, h: 0, f: -1 };
    let under = 0;
    for (let f = 0; f < LONG[m]; f++) {
      const b = handBox(m, f, turn, side);
      if (Math.min(b.w, b.h) < 4) under++;
      if (b.n < worst.n) worst = { ...b, f };
    }
    console.log(`${side === 'armR' ? 'censer fist' : 'open hand'} ${m} ${turn ? 'behind' : 'front'}: smallest ${worst.n} px seen (${worst.w} x ${worst.h}) at frame ${worst.f}; frames under 4 x 4: ${under} of ${LONG[m]}`);
  }
}
