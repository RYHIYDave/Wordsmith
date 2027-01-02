// THE PICTURES OF THE LAST THREE HEROES' UNIQUES (src/art/items_last_uniques.ts): node --import tsx tools/last_uniques_icons.ts <raw dir>; then OUT=last_uniques.png python3 tools/new_uniques_icons.py <raw dir>
import { mkdirSync, writeFileSync } from 'node:fs';
import { LARGE, paintThing, SMALL } from '../src/art/items_bench';
import { LAST_UNIQUES } from '../src/art/items_last_uniques';
const dir = process.argv[2];
mkdirSync(dir, { recursive: true });
writeFileSync(`${dir}/order.json`, JSON.stringify(Object.keys(LAST_UNIQUES)));
for (const [k, t] of Object.entries(LAST_UNIQUES)) for (const box of [SMALL, LARGE]) {
  const px = paintThing(t, box);
  writeFileSync(`${dir}/${k}.${box}.rgba`, Buffer.concat([Buffer.from(Uint32Array.of(px.w, px.h).buffer), Buffer.from(Uint8Array.from(px.d))]));
}
