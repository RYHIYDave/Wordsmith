// The new things as raw pictures, in both sizes: node --import tsx tools/items_anew_page.ts <out dir> [names, commas]   -> <out>/39/<key>.rgba, <out>/54/<key>.rgba
import { mkdirSync, writeFileSync } from 'node:fs';
import { LARGE, SMALL } from '../src/art/items_bench';
import { BUTTONS, FLASK, KINDS, STONES, UNIQUES, paintThing } from '../src/art/items_anew';
import { MORE_BUTTONS } from '../src/art/items_buttons';
import { ARMS } from '../src/art/items_uniq_arms';
import { WORN } from '../src/art/items_uniq_wear';
import { REST } from '../src/art/items_rest';
import type { Thing } from '../src/art/items_bench';
const [dir, only] = process.argv.slice(2), want = only?.split(',');
const all: [string, Thing][] = [
  ...Object.entries(KINDS).flatMap(([k, f]) => [0, 1, 2].map((q) => [`${k}:${q}`, f(q)] as [string, Thing])),
  // (the plain kinds as an orange one falls without a name of its own)
  ...['helm', 'hood', 'armor', 'robe', 'gloves', 'boots', 'belt', 'ring', 'amulet'].map((k) => [`${k}:3`, KINDS[k](3)] as [string, Thing]),
  ...Object.entries({ ...UNIQUES, ...Object.fromEntries(Object.entries({ ...ARMS, ...WORN }).map(([k, build]) => [k, { rim: '#f08030', build }])) }).map(([k, t]) => [`u:${k}`, t] as [string, Thing]), ['potion', FLASK], ...Object.entries(REST),
  ...Object.entries(STONES), ...Object.entries({ ...BUTTONS, ...MORE_BUTTONS }).map(([k, t]) => [`ability:${k}`, t] as [string, Thing]),
];
let n = 0;
for (const box of [SMALL, LARGE]) {
  mkdirSync(`${dir}/${box}`, { recursive: true });
  for (const [k, t] of all) if (!want || want.some((w) => k === w || k.startsWith(`${w}:`) || k === `u:${w}`)) {
    const px = paintThing(t, box);
    writeFileSync(`${dir}/${box}/${k}.rgba`, Buffer.concat([Buffer.from(Uint32Array.of(px.w, px.h).buffer), Buffer.from(Uint8Array.from(px.d))]));
    n++;
  }
}
console.log(n, 'pictures');
