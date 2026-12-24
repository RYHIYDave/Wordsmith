// His mask as another wears it, from the eight sides (tools/prince_fight_guests.py packs them):  npx tsx tools/prince_fight_masks.ts <dir>
import { mkdirSync, writeFileSync } from 'node:fs';
import { GOLD7, maskSolid } from '../src/art/prince_anew';
import { Solid7, paint7, ramp7 } from '../src/art/anew_solid';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { stage } from '../src/art/skin';
import { encodePng } from './png.mjs';
const out = process.argv[2]; mkdirSync(out, { recursive: true });
['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'].forEach((v, i) => {
  const b = new Solid7(), gold = b.stuff({ ramp: GOLD7, gain: 1.4, lift: 0.15 }), black = b.stuff({ ramp: ramp7('#07040c', '#07040c', '#0a0510', '#0a0510', '#0c0612', '#0c0612', '#0c0612'), takes: 0 });
  maskSolid(b, 'mask', { gold, black, dull: black, inside: gold }, [0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], 0.98);
  const st = stage(EIGHT_VIEW[v as 'front'], 12, 12, { w: 24, h: 24 }), p = paint7(b, st, [], 24, 24, null).px;
  writeFileSync(`${out}/m${i}.png`, encodePng(24, 24, Buffer.from(p.d.buffer, p.d.byteOffset, p.d.length)));
});
