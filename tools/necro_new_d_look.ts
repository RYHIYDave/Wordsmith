// THE NECROMANCER, DESIGNED NEW (D), LOOKED AT:  npx tsx tools/necro_new_d_look.ts <out dir>   (shapes | look)   each side a picture of its own, 1:1
import { mkdirSync, writeFileSync } from 'node:fs';
import * as N from '../src/art/necro_new_d';
import { encodePng } from './png.mjs';
const [out, what = 'look', ...rest] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const sides = (process.env.SIDES ?? 'front,back,toward,side').split(',') as N.NdSide[];
const save = (name: string, p: N.NdPicture): void => writeFileSync(`${out}/${name}.png`, encodePng(p.px.w, p.px.h, Buffer.from(p.px.d.buffer, p.px.d.byteOffset, p.px.d.length)));
if (what === 'shapes') for (const [n, sh] of Object.entries({ niche: N.NICHE, niche3: N.NICHE3, ring: N.RING })) { const b = N.solidOf(sh); for (const s of sides) save(`${n}_${s}`, N.paintNd(b, s, null)); }
void rest;
