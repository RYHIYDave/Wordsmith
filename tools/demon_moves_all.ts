// EVERY PICTURE OF THE DEMON'S (or the Warlock's) NEW MOVES, one side: raw, for the sheets, the film and the bake.   npx tsx tools/demon_moves_all.ts <side 0-7> <dir> [w [books]] | [d <list,list>]
//   `books`: him with each of his other books, <dir>-<book>/; `d` and names: only those lists, <dir>/<side>-more.json.gz
//   -> <dir>/<side>.json.gz: [{list, i, w, h, ax, ay, d: its dots, RGBA, base64}], of the Demon only the pictures that are painted (`shownAs`); says which picture touches the canvas' edge.
import { mkdirSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { paintWithoutCanvas } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { MORE_TURN } from '../src/art/sides_more';
import type { MoreSide } from '../src/art/sides_more';
import { DEMON_ANEW } from '../src/art/demon_anew';
import { DEMON_MOVES_ANEW, drawDemonMove, shownAs } from '../src/art/demon_moves_anew';
import { WARLOCK_MOVES_ANEW, paintWarlockAnew } from '../src/art/demon_moves_anew_warlock';
import { TOME_SKIN_LIST } from '../src/art/tome_skins';
import { PLAIN_TOME, WARLOCK_TOME } from '../src/dev/sculpt_warlock';
import type { Px } from '../src/engine/px';
paintWithoutCanvas();
gameSwitches();
DEMON_ANEW.on = true;
export const SIDES: MoreSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
const [side, dir, who, what] = process.argv.slice(2), S = SIDES[Number(side)], pics: object[] = [], edge: string[] = [];
mkdirSync(dir, { recursive: true });
const take = (list: string, i: number, px: Px, ax: number, ay: number): void => {
  let x0 = px.w, y0 = px.h, x1 = -1, y1 = -1;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) { x0 = x1 = ax; y0 = y1 = ay; } else if (x0 === 0 || y0 === 0 || x1 === px.w - 1 || y1 === px.h - 1) edge.push(`${list}:${i}`);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) Buffer.from(px.d.buffer, px.d.byteOffset + ((y + y0) * px.w + x0) * 4, w * 4).copy(d, y * w * 4);
  pics.push({ list, i, w, h, ax: ax - x0, ay: ay - y0, d: d.toString('base64') });
};
const warlock = (): void => { for (const [id, m] of Object.entries(WARLOCK_MOVES_ANEW)) for (let i = 0; i < m.n; i++) { const p = paintWarlockAnew(m, i, S as 'side'), [ax, ay] = p.st.at([0, 0, 0]).map(Math.round); take(id, i, p.px, ax, ay); } };
if (who === 'w' && what === 'books') {
  for (const t of TOME_SKIN_LIST) if (t !== PLAIN_TOME) { WARLOCK_TOME.skin = t; pics.length = 0; warlock(); mkdirSync(`${dir}-${t.id}`, { recursive: true }); writeFileSync(`${dir}-${t.id}/${side}.json.gz`, gzipSync(JSON.stringify(pics), { level: 1 })); }
  console.log(`side ${side} books; at the edge: ${edge.join(' ') || 'none'}`);
  process.exit(0);
}
if (who === 'w') warlock();
else for (const [id, m] of Object.entries(DEMON_MOVES_ANEW)) if (!what || what.split(',').includes(id)) for (let i = 0; i < m.n; i++) if (shownAs(id, i) === i) take(id, i, drawDemonMove(m, i, MORE_TURN[S]).px, 220, 276);
writeFileSync(`${dir}/${side}${what ? '-more' : ''}.json.gz`, gzipSync(JSON.stringify(pics), { level: 1 }));
console.log(`side ${side} ${S}: ${pics.length} pictures; at the edge: ${edge.join(' ') || 'none'}`);
