// HER IDLE AND HER WALK PAINTED (src/dev/necromancer_idle.ts): every picture of each loop, from in front and from behind (as the
// game paints the heroes from behind: the figure turned +90°), each 176 x 176 picture pixels, her floor point at (84, 132).
// The films and the strips are laid out by necromancer_idle.py.
//
//   npx -y tsx docs/mockups/heroes6_idles/necromancer_idle.ts <outdir> [idle|walk]
//
//   <outdir>/idle_front_NN.png, idle_back_NN.png, walk_front_NN.png, walk_back_NN.png   each picture (clear where she is not)
//   <outdir>/still_front.png, still_back.png   her standing as drawn (the pick), to measure the loops against
//   <outdir>/loops.json                  each loop: pictures, pictures a second

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import type { Px } from '../../../src/engine/px';
import { HERO_SPEED, QUEEN_FPS, QUEEN_IDLE_LONG, QUEEN_WALK_LONG, queenIdleFrame, queenWalkFrame } from '../../../src/dev/necromancer_idle';
import { QUEEN_PICK, sculptQueen } from '../../../src/dev/sculpt_necromancer';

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
const only = process.argv[3];
mkdirSync(out, { recursive: true });
const t0 = Date.now();
const loops = { idle: { long: QUEEN_IDLE_LONG, frame: queenIdleFrame }, walk: { long: QUEEN_WALK_LONG, frame: queenWalkFrame } };
const meta: Record<string, unknown> = { fps: QUEEN_FPS, speed: HERO_SPEED };
for (const [name, { long, frame }] of Object.entries(loops)) {
  const n = Math.round(long * QUEEN_FPS);
  meta[name] = { frames: n, long };
  if (only && only !== name) continue;
  for (let i = 0; i < n; i++) {
    for (const view of ['front', 'back'] as const) {
      writeFileSync(join(out, `${name}_${view}_${String(i).padStart(2, '0')}.png`), png(frame(i, view).px));
    }
  }
}
writeFileSync(join(out, 'still_front.png'), png(sculptQueen(QUEEN_PICK, 'front').px));
writeFileSync(join(out, 'still_back.png'), png(sculptQueen(QUEEN_PICK, 'front', 90).px));
writeFileSync(join(out, 'loops.json'), JSON.stringify(meta));
console.log('painted in', Date.now() - t0, 'ms');
