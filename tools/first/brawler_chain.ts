// A CHAIN OF HIS BLOWS AS IT IS PLAYED, thirty pictures a second, his own painter, the band moving: a contact sheet or raw pictures for a film.
//   npx tsx tools/first/brawler_chain.ts sheet <out.png> <blows,..> <side> <every nth> [times]
//   npx tsx tools/first/brawler_chain.ts raw <blows,..> <side>        (480 x 300 rgb24 on stdout, for ffmpeg)
import { BR_CANVAS as C, paintBrawler } from '../../src/art/first/brawler';
import { ENDS, End } from '../../src/art/first/brawler_band';
import { knotOf } from '../../src/art/first/brawler';
import { BLOWS, TILE, at } from '../../src/art/first/brawler_moves';
import { add, mul } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { sheet } from './brawler_kit';
import type { Cell } from './brawler_kit';
import { AIR_CANVAS as A, paintAir } from '../../src/art/first/brawler_air';
import { Px } from '../../src/engine/px';

const AIR = process.env.AIR !== '0';
/** Floor, what is behind him, he, what is before him: one picture on the air's canvas. */
function whole(him: ReturnType<typeof paintBrawler>, b: (typeof BLOWS)[string], f: number, spin: number): Px {
  const out = new Px(A.w, A.h), { air, floor } = paintAir(b, f, spin), dx = A.ax - C.ax, dy = A.ay - C.ay;
  for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) {
    const i = y * A.w + x, bx = x - dx, by = y - dy, j = bx >= 0 && by >= 0 && bx < C.w && by < C.h ? by * C.w + bx : -1, body = j >= 0 && him.drawn.px.d[j * 4 + 3] > 0, z = j >= 0 ? him.drawn.z[j] : -1e9;
    const src = air.px.d[i * 4 + 3] && AIR && (!body || air.z[i] > z) ? [air.px.d, i] as const : body ? [him.drawn.px.d, j] as const : floor.px.d[i * 4 + 3] && AIR ? [floor.px.d, i] as const : null;
    if (src) for (let q = 0; q < 4; q++) out.d[i * 4 + q] = src[0][src[1] * 4 + q];
  }
  return out;
}

export function* chain(ids: readonly string[], spin: number): Generator<Cell & { id: string; f: number; x: number; y: number }> {
  let gone = 0, ends: End[] | null = null;
  const G = Math.SQRT1_2 * (2 / Math.sqrt(3)), a = (spin * Math.PI) / 180, dt = 1 / 240;
  for (const id of ids) {
    const b = BLOWS[id], n = id === ids[ids.length - 1] ? b.long + 1 : b.long;
    for (let f = 0; f < n; f++) {
      const p = at(b, f), X = gone + p.place, off: V3 = [X, 0, 0];
      ends ??= ENDS.map((of) => new End(of, add(knotOf(p.s), off), [-1, 0, 0]));
      // (the band in the room: from this picture to the next in eight steps)
      const nxt = at(b, Math.min(b.long, f + 1)), k0 = add(knotOf(p.s), off), k1 = add(knotOf(nxt.s), [gone + nxt.place, 0, 0]);
      const drawn = paintBrawler(p.s, p.q, spin, { ends: ends.map((e) => ({ of: e.of, pieces: (eye: V3) => e.pieces(eye).map((x) => ({ ...x, q: x.q.map((v) => add(v, mul(off, -1))) })) }) as unknown as End) });
      yield { px: whole(drawn, b, f, spin), ax: A.ax, ay: A.ay, id, f, x: Math.round(G * X * (Math.cos(a) + Math.sin(a))), y: Math.round((G / 2) * X * (Math.cos(a) - Math.sin(a))) };
      for (let i = 0; i < 8; i++) { const u = (i + 1) / 8, r = add(mul(k0, 1 - u), mul(k1, u)); ends.forEach((e, j) => e.step(add(r, [0, 0, j ? -1.2 : 0.6]), [-60, 10, 14], { a: add(p.s.pelvis, off), b: add(p.s.neck, off), r: 13 }, dt)); }
    }
    gone += b.place[b.long] * TILE;
  }
}
if (process.argv[1].endsWith('brawler_chain.ts')) {
  const [mode, ...r] = process.argv.slice(2);
  if (mode === 'sheet') {
    const [out, ids, side, every, times = '1'] = r, cells: Cell[] = [], span = every.includes('-') ? every.split('-').map(Number) : null, pick = (n: number, c: { f: number }): boolean => (span ? c.f >= span[0] && c.f <= span[1] : n % Number(every) === 0);
    let i = 0;
    for (const c of chain(ids.split(','), Number(side))) if (pick(i++, c)) cells.push({ px: c.px, ax: c.ax, ay: c.ay });
    const per = process.env.PER ? Number(process.env.PER) : Math.min(14, Math.ceil(cells.length / Math.ceil(cells.length / 14))), rows = [];
    for (let j = 0; j < cells.length; j += per) rows.push(cells.slice(j, j + per));
    sheet(out, rows, Number(times), [-90, -130, 130, 74], [70, 66, 80]);
  }
}
