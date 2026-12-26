// The carved runes as raw pictures, each size painted for itself: node --import tsx tools/runes_carved_page.ts <out dir> [sizes]   -> <out>/<size>/<word>.rgba
import { mkdirSync, writeFileSync } from 'node:fs';
import { RUNES, paintRune } from '../src/art/runes_carved';
const [dir, sizes = '48'] = process.argv.slice(2);
for (const n of sizes.split(',').map(Number)) {
  mkdirSync(`${dir}/${n}`, { recursive: true });
  for (const k in RUNES) { const p = paintRune(k, n); writeFileSync(`${dir}/${n}/${k}.rgba`, Buffer.concat([Buffer.from(Uint32Array.of(p.w, p.h).buffer), Buffer.from(Uint8Array.from(p.d))])); }
  console.log(n, Object.keys(RUNES).length, 'runes');
}
