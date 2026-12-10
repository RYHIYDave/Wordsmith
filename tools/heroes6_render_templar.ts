// THE TEMPLAR'S TEN LOOKS, PAINTED TO FILES (heroes6, 10 Dec 2026): the Censer Abbess (his pick of the sketches) in ten
// variations, each from in front and from behind (truly turned, +90°, as the Brawler is), and the Brawler himself
// (dev/sculpt_veteran.ts, his stance) for the measure, each a PNG of the painter's own pixels on the Brawler's canvas.
// tools/heroes6_sheet.py lays them out on the sheet, with looks.json (each look's number, name and line).
//   npx tsx tools/heroes6_render_templar.ts <out dir> [numbers, comma-separated, e.g. 01,07]
//   python3 tools/heroes6_sheet.py <out dir> <sheet dir> templar_sheet "Templar: the Censer Abbess, ten looks"
import fs from 'node:fs';
import path from 'node:path';
import { encodePng } from './png.mjs';
import { TEMPLAR_LOOKS, paintTemplar } from '../src/dev/sculpt_templar';
import { VET_STANCE, paintVeteran } from '../src/dev/sculpt_veteran';

const out = process.argv[2] ?? 'shots/heroes6/templar';
const only = process.argv[3] ? new Set(process.argv[3].split(',')) : null;
fs.mkdirSync(out, { recursive: true });
const save = (name: string, px: { w: number; h: number; d: Uint8ClampedArray }): void => {
  fs.writeFileSync(path.join(out, name), encodePng(px.w, px.h, px.d));
};
const num = (i: number): string => String(i + 1).padStart(2, '0');
if (!only || only.has('brawler')) {
  save('brawler_front.png', paintVeteran(VET_STANCE, 0).px);
  save('brawler_back.png', paintVeteran(VET_STANCE, 90).px);
}
fs.writeFileSync(path.join(out, 'looks.json'), JSON.stringify(TEMPLAR_LOOKS.map((l, i) => ({ id: num(i), name: l.name, line: l.line })), null, 1));
TEMPLAR_LOOKS.forEach((look, i) => {
  if (only && !only.has(num(i))) return;
  const t0 = Date.now();
  save(`${num(i)}_front.png`, paintTemplar(look, 0).px);
  save(`${num(i)}_back.png`, paintTemplar(look, 90).px);
  console.log(`${num(i)} ${look.name}: ${Date.now() - t0} ms`);
});
