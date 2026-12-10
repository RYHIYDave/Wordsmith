// THE TEN LOOKS OF THE BONE-CROWN QUEEN, painted (src/dev/sculpt_necromancer.ts): each from the front (down and to the right,
// as the heroes face) and from behind, as the sculpted heroes are painted, each picture 176 x 176 picture pixels, her floor
// point at (84, 132); and the sculpted Brawler beside, to measure her by. The sheet is laid out by sheet.py.
//
//   npx -y tsx docs/mockups/heroes6_art/necromancer.ts <outdir> [ids...]
//   (the id `pick` paints his pick, QUEEN_PICK: 06 with 09's headdress)
//
//   <outdir>/NN_front.png, NN_back.png   each look (transparent where she is not)
//   <outdir>/brawler_front.png           the sculpted Brawler, the same canvas
//   <outdir>/looks.json                  each look's number, name and line, and where the middle of her face is

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import type { Px } from '../../../src/engine/px';
import { QUEEN_LOOKS, QUEEN_PICK, queenFaceAt, sculptQueen } from '../../../src/dev/sculpt_necromancer';
import { sculptBrawler } from '../../../src/dev/sculpt_classes';

/** A picture as a PNG with its alpha (where nothing is, clear). */
function png(px: Px): Buffer {
  const crcT = new Uint32Array(256).map((_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (b: Buffer): number => {
    let c = 0xffffffff;
    for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type: string, data: Buffer): Buffer => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const c = Buffer.alloc(4);
    c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(px.w, 0);
  ihdr.writeUInt32BE(px.h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const raw = Buffer.alloc((px.w * 4 + 1) * px.h);
  for (let y = 0; y < px.h; y++) {
    raw[y * (px.w * 4 + 1)] = 0;
    for (let i = 0; i < px.w * 4; i++) raw[y * (px.w * 4 + 1) + 1 + i] = px.d[y * px.w * 4 + i];
  }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const out = process.argv[2];
const only = process.argv.slice(3);
mkdirSync(out, { recursive: true });
const t0 = Date.now();
const looks = only.includes('pick') ? [...QUEEN_LOOKS, QUEEN_PICK] : QUEEN_LOOKS;
for (const look of looks) {
  if (only.length && !only.includes(look.id)) continue;
  for (const view of ['front', 'back'] as const) {
    const d = sculptQueen(look, view);
    writeFileSync(join(out, `${look.id}_${view}.png`), png(d.px));
  }
}
writeFileSync(join(out, 'brawler_front.png'), png(sculptBrawler('front').px));
writeFileSync(join(out, 'looks.json'), JSON.stringify(looks.filter((l) => !only.length || only.includes(l.id)).map((l) => ({ id: l.id, name: l.name, line: l.line, face: queenFaceAt(l).map((v) => Math.round(v)) })), null, 1));
console.log('painted in', Date.now() - t0, 'ms');
