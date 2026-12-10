// THE HARBOUR BRUTE'S HOLDS, PAINTED TO FILES (heroes6, 10 Dec 2026): each hold of the cannon from in front and from behind (truly
// turned, +90°, as the Brawler is), and the Brawler himself (dev/sculpt_veteran.ts, his stance) for the measure, each a PNG of the
// painter's own pixels on the Brawler's canvas. tools/heroes6_cannoneer_sheet.py lays them out on the sheet, with looks.json.
//   npx tsx tools/heroes6_render_cannoneer.ts <out dir> [ids, comma-separated]
import fs from 'node:fs';
import path from 'node:path';
import { encodePng } from './png.mjs';
import { CANNON_HOLDS, paintBrute } from '../src/dev/heroes6/sculpt_cannoneer';
import { VET_STANCE, paintVeteran } from '../src/dev/sculpt_veteran';

const out = process.argv[2] ?? 'shots/heroes6/cannoneer';
const only = process.argv[3] ? new Set(process.argv[3].split(',')) : null;
fs.mkdirSync(out, { recursive: true });
const save = (name: string, px: { w: number; h: number; d: Uint8ClampedArray }): void => {
  fs.writeFileSync(path.join(out, name), encodePng(px.w, px.h, px.d));
};
if (!only || only.has('brawler')) {
  save('brawler_front.png', paintVeteran(VET_STANCE, 0).px);
  save('brawler_back.png', paintVeteran(VET_STANCE, 90).px);
}
fs.writeFileSync(path.join(out, 'looks.json'), JSON.stringify(CANNON_HOLDS.map((h) => ({ id: h.id, num: h.id, name: h.name, line: h.line })), null, 1));
for (const h of CANNON_HOLDS) {
  if (only && !only.has(h.id)) continue;
  const t0 = Date.now();
  save(`${h.id}_front.png`, paintBrute(h, 0).px);
  save(`${h.id}_back.png`, paintBrute(h, 90).px);
  console.log(`${h.id} ${h.name}: ${Date.now() - t0} ms`);
}
