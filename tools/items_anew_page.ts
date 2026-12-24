// The new things as raw pictures for the page: node --import tsx tools/items_anew_page.ts <out dir> [names, commas]
import { mkdirSync, writeFileSync } from 'node:fs';
import { BUTTONS, STONES, FLASK, KINDS, UNIQUES, paintThing } from '../src/art/items_anew';
const [dir, only] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const put = (name: string, px: { w: number; h: number; d: ArrayLike<number> }): void => writeFileSync(`${dir}/${name}.rgba`, Buffer.concat([Buffer.from(Uint32Array.of(px.w, px.h).buffer), Buffer.from(Uint8Array.from(px.d))]));
const want = only?.split(',');
for (const k in KINDS) for (const q of [0, 1, 2]) if (!want || want.includes(k)) put(`${k}:${q}`, paintThing(KINDS[k](q)));
for (const k in UNIQUES) if (!want || want.includes(k)) put(`u:${k}`, paintThing(UNIQUES[k]));
if (!want || want.includes('potion')) put('potion', paintThing(FLASK));
for (const [k, x] of [...Object.entries(STONES), ...Object.entries(BUTTONS).map(([k, x]) => [`ability:${k}`, x] as const)]) if (!want || want.includes(k)) put(k, paintThing(x));
