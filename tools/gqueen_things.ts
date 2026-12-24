// THE PIECES of the Queen of Glass's new fight, each picture into a file of its own for tools/gqueen_things.py:  npx tsx tools/gqueen_things.ts <dir>
import { mkdirSync, writeFileSync } from 'node:fs';
import { LEANS, paintPawn } from '../src/art/gqueen_pawn';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const out = process.argv[2], J: Record<string, number[]> = {};
mkdirSync(out, { recursive: true });
// (they go over slantwise on her board: the four ways between its rows, and stand in one)
for (const side of ['toward', 'sideL', 'away', 'side'] as const) LEANS.forEach((l, i) => {
  if (l === 0 && side !== 'side') return;
  const { px: p, ax, ay } = paintPawn(l, EIGHT_VIEW[side]);
  let x0 = p.w, x1 = 0, y0 = p.h, y1 = 0;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) Buffer.from(p.d.buffer, p.d.byteOffset + ((y0 + y) * p.w + x0) * 4, w * 4).copy(b, y * w * 4);
  const n = l === 0 ? 'pawn' : `pawn_${side}_${i}`;
  writeFileSync(`${out}/${n}.png`, encodePng(w, h, b));
  J[n] = [ax - x0, ay - y0];
});
writeFileSync(`${out}/at.json`, JSON.stringify(J));
