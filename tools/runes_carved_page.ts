// The carved runes as raw pictures, each size painted for itself: node --import tsx tools/runes_carved_page.ts <out dir> [sizes] [words, or part/parts]
//   -> <out>/<size>/<word>.rgba. All of them in all sizes: four at once, `36,48,60,144 0/4` to `3/4`, about a minute.
import { mkdirSync, writeFileSync } from 'node:fs';
import { paintRune } from '../src/art/runes_carved';
import { RUNES } from '../src/art/runes_signs';
const [dir, sizes = '48', which = '0/1'] = process.argv.slice(2), [part, parts] = which.includes('/') ? which.split('/').map(Number) : [0, 0];
const keys = parts ? Object.keys(RUNES).filter((_, i) => i % parts === part) : which.split(',');
for (const n of sizes.split(',').map(Number)) {
  mkdirSync(`${dir}/${n}`, { recursive: true });
  for (const k of keys) { const p = paintRune(k, n); writeFileSync(`${dir}/${n}/${k}.rgba`, Buffer.concat([Buffer.from(Uint32Array.of(p.w, p.h).buffer), Buffer.from(Uint8Array.from(p.d))])); }
}
console.log(sizes, keys.length, 'runes');
