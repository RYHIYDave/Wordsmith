// A look at the floor of the Fleshmancer's last act: npx tsx tools/flesh_chest_look.ts <out.png>
import { writeFileSync } from 'node:fs';
import { chestFloor } from '../src/art/fleshmancer_chest';
import { Solid7, paint7 } from '../src/art/anew_solid';
import { stage } from '../src/art/skin';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const W = 700, H = 360, cv = { w: W, h: H, ax: 350, ay: 185 }, K = 2, out = Buffer.alloc(W * K * H * K * 2 * 4);
[false, true].forEach((beat, n) => { const b = new Solid7(); chestFloor(b, beat); console.log(b.tris.length); const p = paint7(b, stage(EIGHT_VIEW.toward, 350, 185, cv), [], W, H, null).px;
  for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) { const q = ((y >> 1) * W + (x >> 1)) * 4, o = ((y + n * H * K) * W * K + x) * 4, a = p.d[q + 3]; for (let i = 0; i < 3; i++) out[o + i] = a ? p.d[q + i] : [44, 38, 74][i]; out[o + 3] = 255; } });
writeFileSync(process.argv[2], encodePng(W * K, H * K * 2, out));
