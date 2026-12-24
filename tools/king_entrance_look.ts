// THE KING'S ENTRANCE, LOOKED AT without the game: its layers laid together at moments of its clock, one PNG each (src/art/king_scene.ts).
//   npx tsx tools/king_entrance_look.ts <dir> <seconds> [seconds ...]
import { mkdirSync, writeFileSync } from 'node:fs';
import * as S from '../src/art/king_scene';
import { KE_CANVAS } from '../src/art/king_entrance';
import { Px } from '../src/engine/px';
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
const dir = process.argv[2];
mkdirSync(dir, { recursive: true });
for (const a of process.argv.slice(3)) {
  const t = Number(a);
  const out = new Px(KE_CANVAS.w, KE_CANVAS.h);
  const lay = (p: Px): void => {
    for (let i = 0; i < p.d.length; i += 4) if (p.d[i + 3] > 0) out.d.set(p.d.subarray(i, i + 4), i);
  };
  lay(S.bedPicture(t < S.T.HEAVE));
  if (t < S.T.HEAVE) lay(S.bodyPicture(t));
  lay(S.curtains(t));
  if (t >= S.T.HEAVE) {
    if (t >= S.T.CRUSH + 0.1) lay(S.sheetPicture(t));
    lay(S.bodyPicture(t));
  }
  writeFileSync(`${dir}/${a}.png`, Buffer.from(encodePng(out.w, out.h, out.d)));
}
