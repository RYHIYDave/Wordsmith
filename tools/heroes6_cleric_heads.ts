// HER HEAD IS THE PAGE'S HEAD: node --import tsx tools/heroes6_cleric_heads.ts [<out.png>]
// The eight heads of the page that was said yes to (docs/audit/2026-12-24/heroes6/cleric/nun/page_heads.json, painted by the page's own painter) against the painter's
// now. The stand: every dot of the 24 x 26 round her head. The other upright lists: every dot of her face and her white band that is seen in both (an arm, a pane or
// the ball may lie before it). With <out.png>: page and now side by side, nine times enlarged; then a row of each list.
// @ts-ignore
import { readFileSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from './png.mjs';
import { SIDES, paintCleric } from '../src/art/heroes6/cleric_anew';
import type { Side } from '../src/art/heroes6/cleric_anew';
import { FR, MOVES, poseOf } from '../src/art/heroes6/cleric_moves';
declare const process: { argv: string[] };
declare const Buffer: { from(b: unknown): Uint8Array };
const C = 38, page = JSON.parse(readFileSync('docs/audit/2026-12-24/heroes6/cleric/nun/page_heads.json', 'utf8')) as Record<string, number[]>;
interface Head { d: number[]; own: boolean[] }
const OWN = /^(face|cheek|jaw|chin|nose|lip|mouth|eye|brow|band|lid|white|dot)/;
function head(mv: string, f: number, side: Side): Head {
  const p = poseOf(MOVES[mv], f * FR), g = paintCleric(p, side, { noPane: mv !== 'stand' }), [hx, hy] = g.st.at(p.s.head), d: number[] = [], own: boolean[] = [];
  // (her head lies a whole dot from where the stand has it: looked for within two dots, for the body under it may be half a dot on)
  for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) { const k = (Math.floor(hy) - 19 + y) * g.px.w + Math.floor(hx) - 19 + x; for (let e = 0; e < 4; e++) d.push(g.px.d[k * 4 + e]); own.push(OWN.test(g.drawn.names[g.drawn.piece[k]] ?? '')); }
  return { d, own };
}
const same = (a: number[], i: number, b: number[], j: number): boolean => [0, 1, 2, 3].every((e) => a[i * 4 + e] === b[j * 4 + e]);
let bad = 0;
const stand = {} as Record<Side, Head>;
for (const s of SIDES) {
  const h = (stand[s] = head('stand', 0, s)), q = page[`stand:0:${s}`];
  let n = 0;
  for (let y = 6; y < 32; y++) for (let x = 7; x < 31; x++) if (!same(h.d, y * C + x, q, y * C + x)) n++;
  bad += n;
  console.log(`stand ${s}: ${n} dots of 624 other than the page's`);
}
const rows: Head[][] = [];
for (const mv of ['stand', 'run', 'town_stand', 'town_walk', 'tap1', 'tap2', 'tap3', 'hold', 'hold_on', 'hold_end']) {
  let other = 0, seen = 0, n = 0; const row: Head[] = [], worst: string[] = [];
  for (const s of ['front', 'toward', 'frontL', 'sideL', 'side'] as Side[]) for (let f = 0; f < MOVES[mv].frames; f += mv.includes('stand') ? 6 : 2) {
    const h = head(mv, f, s), S = stand[s]; let best = [1e9, 0];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      let o = 0, k = 0;
      for (let y = 2; y < C - 2; y++) for (let x = 2; x < C - 2; x++) { const i = y * C + x, j = (y + dy) * C + x + dx; if (S.own[i] && h.own[j]) { k++; if (!same(S.d, i, h.d, j)) o++; } }
      if (o - k < best[0] - best[1]) best = [o, k];
    }
    other += best[0]; seen += best[1]; n++;
    if (best[0] > 12) worst.push(`${s} ${f}: ${best[0]} of ${best[1]}`);
    if (row.length < 8 && s === 'toward' && f % 4 === 0) row.push(h);
  }
  rows.push(row); console.log(`${mv}: ${n} pictures, ${other} dots of ${seen} of her face other than the stand's${worst.length ? ': ' + worst.join('; ') : ''}`);
}
console.log(`HEADS: the stand ${bad} dots other than the page's`);
if (process.argv[2]) {
  const K = 9, W = 4 * (2 * C * K + 12), H = 2 * (C * K + 12), o = new Uint8Array(W * H * 4).fill(255);
  const lay = (d: number[], X: number, Y: number): void => { for (let y = 0; y < C * K; y++) for (let x = 0; x < C * K; x++) { const i = (Math.floor(y / K) * C + Math.floor(x / K)) * 4, a = d[i + 3] / 255; for (let e = 0; e < 3; e++) o[((Y + y) * W + X + x) * 4 + e] = Math.round([44, 42, 66][e] * (1 - a) + d[i + e] * a); } };
  SIDES.forEach((s, i) => { const X = (i % 4) * (2 * C * K + 12), Y = (i >> 2) * (C * K + 12); lay(page[`stand:0:${s}`], X, Y); lay(stand[s].d, X + C * K + 2, Y); });
  writeFileSync(process.argv[2], encodePng(W, H, Buffer.from(o.buffer)));
}
