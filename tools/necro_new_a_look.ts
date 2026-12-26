// SHE WHO RAISES THE DEAD, NEW (A), looked at while she is made: each side a cut-out picture, 1:1.
//   npx tsx tools/necro_new_a_look.ts <out dir> <side,side,...> [crown] [cloak]
// @ts-ignore - node typings are not part of this project
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { LOOK, paintNa, solidNa, standNa } from '../src/art/necro_new_a';
import type { Look } from '../src/art/necro_new_a';
// @ts-ignore
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
declare const Buffer: { from(b: unknown): Uint8Array };
(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const [dir, sides, crown, cloak] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const look: Look = { ...LOOK, ...(crown ? { crown: crown as Look['crown'] } : {}), ...(cloak ? { cloak: cloak as Look['cloak'] } : {}) };
const s = standNa();
for (const side of sides.split(',')) {
  const p = paintNa(solidNa(s, look), side).px;
  writeFileSync(`${dir}/${side}.png`, Buffer.from(encodePng(p.w, p.h, p.d)));
}
