// HER FACE THROUGH HER LISTS, enlarged, to look for flicker: node --import tsx tools/heroes6_cleric_faces.ts <out.png> <times> <move:side:from-to/step> ...   (a row each)
// And counted: how many dots of her head change from a picture to the next while her head's turn stays the same (shadow of an arm, the pane, the haft before it).
// @ts-ignore
import { writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from './png.mjs';
import { paintCleric } from '../src/art/heroes6/cleric_anew';
import type { Side } from '../src/art/heroes6/cleric_anew';
import { FR, MOVES, poseOf } from '../src/art/heroes6/cleric_moves';
declare const process: { argv: string[] };
declare const Buffer: { from(b: unknown): Uint8Array };
const [out, k0, ...rows] = process.argv.slice(2), K = Number(k0), C = 26;
const all = rows.map((r) => {
  const [mv, side, span] = r.split(':'), [a, step] = (span ?? `0-${MOVES[mv].frames - 1}`).split('/'), [p, q] = a.split('-').map(Number);
  const cells: Uint8Array[] = []; let eyes = '';
  for (let f = p; f <= q; f += Number(step ?? 1)) {
    const pose = poseOf(MOVES[mv], f * FR), g = paintCleric(pose, side as Side, { fit: true }), [hx, hy] = g.st.at(pose.s.head), d = new Uint8Array(C * C * 3); let n = 0;
    for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) { const X = Math.round(hx) - C / 2 + x, Y = Math.round(hy) - C / 2 + y, i = (Y * g.px.w + X) * 4, on = X >= 0 && Y >= 0 && X < g.px.w && Y < g.px.h ? g.px.d[i + 3] / 255 : 0; for (let e = 0; e < 3; e++) d[(y * C + x) * 3 + e] = Math.round([44, 42, 66][e] * (1 - on) + (on ? g.px.d[i + e] : 0) * on); if (on === 1 && g.px.d[i] === 14 && g.px.d[i + 1] === 10 && g.px.d[i + 2] === 34) n++; }
    cells.push(d); eyes += n > 9 ? '+' : n;
  }
  console.log(`${mv} ${side}: eyes seen ${eyes}`);
  return cells;
});
const n = Math.max(...all.map((c) => c.length)), W = n * C * K, H = all.length * C * K, o = new Uint8Array(W * H * 4).fill(255);
all.forEach((row, r) => row.forEach((d, c) => { for (let y = 0; y < C * K; y++) for (let x = 0; x < C * K; x++) for (let e = 0; e < 3; e++) o[((r * C * K + y) * W + c * C * K + x) * 4 + e] = x && y ? d[(Math.floor(y / K) * C + Math.floor(x / K)) * 3 + e] : 90; }));
writeFileSync(out, encodePng(W, H, Buffer.from(o.buffer)));
