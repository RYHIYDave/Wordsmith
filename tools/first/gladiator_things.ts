// WHAT FLIES OF HIS: his shield on its way, one turn of it in twelve pictures, as large and as fine as the one on his arm.   npx tsx tools/first/gladiator_things.ts <out.png>     (then tools/first/gladiator_lay.py)
import fs from 'node:fs';
import { GF_CANVAS as C, gfPosed } from '../../src/art/first/gladiator_bones';
import type { GfPosed } from '../../src/art/first/gladiator_bones';
import { REST } from '../../src/art/first/gladiator_moves';
import { paintGladiator } from '../../src/art/first/gladiator';
import { about, cross, heading, norm } from '../../src/art/skeleton';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const S = 36, N = 12, buf = Buffer.alloc(S * N * S * 4), p0 = gfPosed(REST), n = heading(0, 66), up0 = norm(cross(n, [0, 1, 0]));
for (let i = 0; i < N; i++) {
  const p: GfPosed = { ...p0, shield: { c: [0, 0, 60], n, up: about(up0, n, (i / N) * 360), r: 14, back: false } }, d = paintGladiator(p, 'frontL', { no: ['body', 'swords'] }).drawn.px.d;
  let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0; for (let q = 0; q < C.w * C.h; q++) if (d[q * 4 + 3]) { x0 = Math.min(x0, q % C.w); x1 = Math.max(x1, q % C.w); y0 = Math.min(y0, Math.floor(q / C.w)); y1 = Math.max(y1, Math.floor(q / C.w)); }
  const ox = Math.round((x0 + x1) / 2) - S / 2, oy = Math.round((y0 + y1) / 2) - S / 2;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) for (let k = 0; k < 4; k++) buf[(y * S * N + i * S + x) * 4 + k] = d[((y + oy) * C.w + x + ox) * 4 + k];
}
fs.writeFileSync(process.argv[2], encodePng(S * N, S, buf));
