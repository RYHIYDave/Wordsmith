// THE NECROMANCER, DESIGNED NEW (D), LOOKED AT:  npx tsx tools/necro_new_d_look.ts <out dir>   (SIDES=front,back,...; RIM=0: without her edge)   each side a picture of its own, 1:1
import { mkdirSync, writeFileSync } from 'node:fs';
import * as N from '../src/art/necro_new_d';
import { ramp7 } from '../src/art/anew_solid';
import { encodePng } from './png.mjs';
const out = process.argv[2];
mkdirSync(out, { recursive: true });
for (const s of (process.env.SIDES ?? 'front,back,toward,side').split(',') as N.NdSide[]) {
  const p = N.paintNd(s, { lining: process.env.LINING ? ramp7(...process.env.LINING.split(',')) : undefined, ...(process.env.LOOK ? JSON.parse(process.env.LOOK) : {}) }, process.env.RIM === '0' ? null : N.ND_RIM);
  writeFileSync(`${out}/${s}.png`, encodePng(p.px.w, p.px.h, Buffer.from(p.px.d.buffer, p.px.d.byteOffset, p.px.d.length)));
}
