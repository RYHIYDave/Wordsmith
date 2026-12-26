// The plainer things and the cut runes as raw pictures: node --import tsx tools/items_plain_page.ts <out dir>   -> <out>/<key>.rgba
import { mkdirSync, writeFileSync } from 'node:fs';
import { PLAIN, paintPlain } from '../src/art/items_plain';
import { SIGNS, paintRune } from '../src/art/runes_cut';
import type { Px } from '../src/engine/px';
const dir = process.argv[2];
mkdirSync(dir, { recursive: true });
const put = (k: string, p: Px): void => writeFileSync(`${dir}/${k}.rgba`, Buffer.concat([Buffer.from(Uint32Array.of(p.w, p.h).buffer), Buffer.from(Uint8Array.from(p.d))]));
for (const k in PLAIN) put(k, paintPlain(PLAIN[k]));
for (const k in SIGNS) put(`word:${k}`, paintRune(k));
console.log(Object.keys(PLAIN).length, 'things', Object.keys(SIGNS).length, 'runes');
