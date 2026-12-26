// SHE WHO RAISES THE DEAD, NEW (A), looked at while she is made: each side a cut-out picture, 1:1.
//   npx tsx tools/necro_new_a_look.ts <out dir> <side,side,...> [{"look": ...} as JSON]
// @ts-ignore - node typings are not part of this project
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { INKS, LOOK, paintNa, solidNa, standNa } from '../src/art/necro_new_a';
import type { Look } from '../src/art/necro_new_a';
// @ts-ignore
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
declare const Buffer: { from(b: unknown): Uint8Array };
(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const [dir, sides, more] = process.argv.slice(2), m = more ? JSON.parse(more) : {};
mkdirSync(dir, { recursive: true });
const look: Look = { ...LOOK, ...m, inks: { ...INKS, ...(m.inks ?? {}) } }, b = solidNa(standNa(), look);
for (const side of sides.split(',')) {
  const p = paintNa(b, side).px;
  writeFileSync(`${dir}/${side}.png`, Buffer.from(encodePng(p.w, p.h, p.d)));
}
