// THE GUNSLINGER'S CYLINDER AND HIS WHIRL'S LIGHT, looked at: one PNG, each picture `zoom` times.   node --import tsx tools/heroes6_spellslinger_cylinder.ts <out.png> [zoom]
// @ts-ignore - node typings are not part of this project
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { CYL, chamber, cylinder, load, loaded, wheel } from '../src/art/heroes6/spellslinger_fx';
import type { FxPicture } from '../src/art/heroes6/spellslinger_fx';
import { paintWithoutCanvas } from '../tests/helpers';
// @ts-ignore
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
paintWithoutCanvas();
const [out, z0] = process.argv.slice(2), Z = Number(z0 ?? 6);
/** The cylinder with `lit` of its `n` chambers loaded. */
export function full(n: number, lit: number, turn: number, step: number): FxPicture {
  const tip = CYL.tips[step], f = cylinder(n, turn, tip), l = loaded(tip);
  for (let k = n - lit; k < n; k++) { const [x, y] = chamber((k * 360) / n + turn, tip); for (let j = 0; j < 13; j++) for (let i = 0; i < 13; i++) { const q = (j * 13 + i) * 4; if (l.px.d[q + 3]) f.px.d.set(l.px.d.subarray(q, q + 4), ((f.ay + y + j - 6) * f.px.w + f.ax + x + i - 6) * 4); } }
  return f;
}
const P: FxPicture[] = [...[6, 5, 3, 1, 0].map((n) => full(6, n, 0, 0)), full(6, 6, 20, 0), full(6, 6, 40, 0), full(7, 7, 0, 0), ...[1, 2, 3, 4].map((s) => full(6, s, 0, s)), load(0), load(1), ...[0, 45, 90].flatMap((a) => [wheel(a, 'back'), wheel(a, 'front')])];
const wide = 1500, S = new Px(wide, 900);
for (let k = 0; k < wide * 900; k++) S.d.set(((k % wide) / 375 | 0) % 2 ? [150, 142, 150, 255] : [46, 42, 58, 255], k * 4);
let x = 6, y = 6, tall = 0;
for (const p of P) {
  if (x + p.px.w * Z > wide) { x = 6; y += tall + 6; tall = 0; }
  for (let j = 0; j < p.px.h * Z; j++) for (let i = 0; i < p.px.w * Z; i++) { const q = ((j / Z | 0) * p.px.w + (i / Z | 0)) * 4; if (p.px.d[q + 3] && y + j < 900) S.d.set(p.px.d.subarray(q, q + 4), ((y + j) * wide + x + i) * 4); }
  x += p.px.w * Z + 6; tall = Math.max(tall, p.px.h * Z);
}
writeFileSync(out, encodePng(S.w, S.h, new Uint8Array(S.d)));
