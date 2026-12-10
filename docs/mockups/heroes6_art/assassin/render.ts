// THE ASSASSIN'S TEN LOOKS, PAINTED (heroes6, 10 Dec 2026): each look of src/dev/sculpt_assassin.ts standing as he stands, from
// in front (the game's view, facing down and to the right) and from behind (truly turned, facing up and to the right, as the
// Brawler's back is drawn: art/brawler_art.ts TURN); and the Brawler, the measure (the rulebook's How art is made 10), standing
// as the game has him (his stand's first picture: dev/brawler_moves.ts), from in front and behind. Each a PNG with its clear
// background, at the pictures' own grain (two picture pixels to a game pixel), its floor point in `anchors.json`.
//   npx tsx docs/mockups/heroes6_art/assassin/render.ts <out dir> [look ids...]
// The Grin in four greens (GRIN_GREEN, his “can he be more greenscale?”), with 04 as it was beside them for the measure:
//   npx tsx docs/mockups/heroes6_art/assassin/render.ts <out dir> grin
// compose.py lays them out as the sheet.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import type { Px } from '../../../../src/engine/px';
import { CANVAS3 } from '../../../../src/art/skin';
import { ASSASSIN_LOOKS, GRIN_GREEN, sculptAssassin } from '../../../../src/dev/sculpt_assassin';
import { brawlerAt, brawlerMoves, drawBrawlerOf } from '../../../../src/dev/brawler_moves';

const CRC = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (b: Uint8Array): number => {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type: string, data: Uint8Array): Uint8Array => {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  dv.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
};
/** A PNG of a picture, its clear pixels kept clear. */
function pngA(px: Px): Uint8Array {
  const raw = new Uint8Array((px.w * 4 + 1) * px.h);
  for (let y = 0; y < px.h; y++) {
    raw[y * (px.w * 4 + 1)] = 0;
    for (let i = 0; i < px.w * 4; i++) raw[y * (px.w * 4 + 1) + 1 + i] = px.d[y * px.w * 4 + i];
  }
  const ihdr = new Uint8Array(13);
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, px.w);
  dv.setUint32(4, px.h);
  ihdr.set([8, 6, 0, 0, 0], 8);
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', new Uint8Array(0))];
  const out = new Uint8Array(parts.reduce((a, p) => a + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

const out = process.argv[2];
const grin = process.argv[3] === 'grin';
const LOOKS = grin ? [...GRIN_GREEN, ASSASSIN_LOOKS[3]] : ASSASSIN_LOOKS;
const only = grin ? [] : process.argv.slice(3);
mkdirSync(out, { recursive: true });
const t0 = Date.now();
for (const look of LOOKS) {
  if (only.length && !only.includes(look.id)) continue;
  writeFileSync(join(out, `${look.id}_front.png`), pngA(sculptAssassin('front', look).px));
  writeFileSync(join(out, `${look.id}_back.png`), pngA(sculptAssassin('front', look, undefined, 90).px));
}
if (!only.length || only.includes('brawler')) {
  const [stand] = brawlerMoves();
  const at = brawlerAt(stand, 0);
  writeFileSync(join(out, 'brawler_front.png'), pngA(drawBrawlerOf('front', at, 0).px));
  writeFileSync(join(out, 'brawler_back.png'), pngA(drawBrawlerOf('front', at, 90).px));
}
writeFileSync(join(out, 'anchors.json'), JSON.stringify({ ax: CANVAS3.ax, ay: CANVAS3.ay, w: CANVAS3.w, h: CANVAS3.h }));
writeFileSync(join(out, 'looks.json'), JSON.stringify(LOOKS.map((l) => ({ id: l.id, name: l.name, line: l.line, ramps: { hood: l.hoodRamp, tunic: l.tunic, sleeves: l.sleeves, cape: l.capeRamp, trousers: l.trousers, boots: l.boots, belt: l.beltRamp, trim: l.trim ?? l.tunic } }))));
console.log(`painted in ${Date.now() - t0} ms`);
