// THE GUNSLINGER, looked at: raw pictures of him, each a PNG on his own canvas.
//   node --import tsx tools/heroes6_spellslinger_pics.ts <dir> <move:seconds:side[:lamps]> [...]    -> <dir>/<n>.png, and where the light of each wand is
// @ts-ignore - node typings are not part of this project
import { mkdirSync, writeFileSync } from 'node:fs';
import { paintSpellslinger } from '../src/art/heroes6/spellslinger';
import { SL_MOVES, stateAt } from '../src/art/heroes6/spellslinger_moves';
import type { WuSide } from '../src/art/warrior_up';
import { paintWithoutCanvas } from '../tests/helpers';
// @ts-ignore
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
paintWithoutCanvas();
const [dir, ...what] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const told: object[] = [];
what.forEach((w, n) => {
  const [key, t, side, lamps] = w.split(':'), f = { ...stateAt(SL_MOVES[key], Number(t)), lamps: lamps ? Number(lamps) : 6 };
  const p = paintSpellslinger(f, side as WuSide);
  writeFileSync(`${dir}/${String(n).padStart(3, '0')}.png`, encodePng(p.px.w, p.px.h, new Uint8Array(p.px.d)));
  // (the way each wand points along the floor, as the picture has it: degrees, 0 to the right, 90 up)
  const way = (az: number): number => { const a = az * Math.PI / 180, [x0, y0] = p.st.at([0, 0, 0]), [x1, y1] = p.st.at([Math.cos(a) * 50, Math.sin(a) * 50, 0]); return Math.round(Math.atan2(y0 - y1, x1 - x0) * 180 / Math.PI + 360) % 360; };
  told.push({ w, ax: p.ax, ay: p.ay, r: p.muzzleR, l: p.muzzleL, rd: way(f.q.wAz), ld: way(f.q.pAz) });
});
writeFileSync(`${dir}/told.json`, JSON.stringify(told));
