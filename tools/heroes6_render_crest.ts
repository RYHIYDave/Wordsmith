// THE CRESTBEARER'S TEN LOOKS, PAINTED TO FILES (heroes6, 10 Dec 2026): each look from in front and from behind (truly turned,
// +90°, as the Brawler is), and the Brawler himself (dev/sculpt_veteran.ts, his stance) for the measure, each a PNG of the
// painter's own pixels on the Brawler's canvas. tools/heroes6_sheet.py lays them out on the sheet, with looks.json (each look's number, name and line).
//   npx tsx tools/heroes6_render_crest.ts <out dir> [ids, comma-separated; `pick` for his pick, CREST_PICK]
import fs from 'node:fs';
import path from 'node:path';
import { encodePng } from './png.mjs';
import { CREST_LOOKS, CREST_PICK, paintCrestbearer } from '../src/dev/heroes6/sculpt_crestbearer';
import { VET_STANCE, paintVeteran } from '../src/dev/sculpt_veteran';

const out = process.argv[2] ?? 'shots/heroes6/gladiator';
const only = process.argv[3] ? new Set(process.argv[3].split(',')) : null;
fs.mkdirSync(out, { recursive: true });
const save = (name: string, px: { w: number; h: number; d: Uint8ClampedArray }): void => {
  fs.writeFileSync(path.join(out, name), encodePng(px.w, px.h, px.d));
};
if (!only || only.has('brawler')) {
  save('brawler_front.png', paintVeteran(VET_STANCE, 0).px);
  save('brawler_back.png', paintVeteran(VET_STANCE, 90).px);
}
// (`pick`: his pick alone, CREST_PICK)
const looks = only?.has('pick') ? [CREST_PICK] : CREST_LOOKS;
fs.writeFileSync(path.join(out, 'looks.json'), JSON.stringify(looks.filter((l) => !only || only.has(l.id)).map((l) => ({ id: l.id, num: l.id === 'pick' ? '10' : l.id, name: l.name, line: l.line })), null, 1));
for (const look of looks) {
  if (only && !only.has(look.id)) continue;
  const t0 = Date.now();
  save(`${look.id}_front.png`, paintCrestbearer(look, 0).px);
  save(`${look.id}_back.png`, paintCrestbearer(look, 90).px);
  console.log(`${look.id} ${look.name}: ${Date.now() - t0} ms`);
}
