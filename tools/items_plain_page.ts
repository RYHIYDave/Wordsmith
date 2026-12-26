// The plainer things and the cut runes, both choices, as raw pictures: node --import tsx tools/items_plain_page.ts <out dir>   -> <out>/18/<key>.rgba, <out>/27/<key>.rgba
import { mkdirSync, writeFileSync } from 'node:fs';
import { PLAIN, paintPlain } from '../src/art/items_plain';
import { SIGNS, paintRune } from '../src/art/runes_cut';
import type { Px } from '../src/engine/px';
for (const n of [18, 27] as const) {
  const dir = `${process.argv[2]}/${n}`;
  mkdirSync(dir, { recursive: true });
  const put = (k: string, p: Px): void => writeFileSync(`${dir}/${k}.rgba`, Buffer.concat([Buffer.from(Uint32Array.of(p.w, p.h).buffer), Buffer.from(Uint8Array.from(p.d))]));
  for (const k in PLAIN[n]) { try { put(k, paintPlain(PLAIN[n][k], n)); } catch (e) { console.log(n, k, String(e)); } }
  for (const k in SIGNS) put(`word:${k}`, paintRune(k, n));
  console.log(n, 'dots:', Object.keys(PLAIN[n]).length, 'things', Object.keys(SIGNS).length, 'runes');
}
