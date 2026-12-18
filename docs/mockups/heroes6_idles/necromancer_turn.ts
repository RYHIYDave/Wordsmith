// THE NECROMANCER TURNED THROUGH THE GAME'S EIGHT SIDES (his words, 18 Dec 2026: “Her scythe doesn’t look right as she turns”).
// A MOCK-UP; NOTHING OF THE GAME IMPORTS IT. Each side is her truly turned before the game's own camera, 45 degrees apart, as the
// heroes brought up are (art/warrior_up.ts WU_SPIN: none a mirror), at the first picture of her idle and of her glide; and a
// slow turn on the spot through all eight, her idle running. And, for the sheet of how she is today, the game's own four (her
// two painted views and their mirrors, as godot's hero.gd shows a hero that has only those two).
//
//   npx -y tsx docs/mockups/heroes6_idles/necromancer_turn.ts <outdir> [sides|turn|game] [before]
//
// `before`: her as she was till now (necromancer_idle.ts ONE_HOLD off: her two holds of the scythe).
//
//   <outdir>/side_<idle|walk>_<side>.png     each side, still            (sides)
//   <outdir>/turn_NNN.png                     the slow turn, 30 a second   (turn)
//   <outdir>/game_<front|back>_<idle|walk>.png  her two painted views     (game)

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import type { Px } from '../../../src/engine/px';
import { QUEEN_FPS, QUEEN_IDLE_LONG, queenIdleFrame, queenSideFrame, queenWalkFrame, setOneHold } from '../../../src/dev/necromancer_idle';

/** The game's eight sides, as art/warrior_up.ts WU_SPIN turns a hero for each (degrees to her left). */
export const SIDES: readonly (readonly [string, number])[] = [
  ['front', 0], ['toward', -45], ['frontL', -90], ['sideL', -135], ['backL', 180], ['away', 135], ['back', 90], ['side', 45],
];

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
const only = process.argv[3] === 'all' ? undefined : process.argv[3];
if (process.argv[4] === 'before') setOneHold(false);
mkdirSync(out, { recursive: true });
if (!only || only === 'game') {
  for (const v of ['front', 'back'] as const) {
    writeFileSync(join(out, `game_${v}_idle.png`), png(queenIdleFrame(0, v).px));
    writeFileSync(join(out, `game_${v}_walk.png`), png(queenWalkFrame(0, v).px));
  }
}
if (!only || only === 'sides') {
  for (const [name, spin] of SIDES) {
    writeFileSync(join(out, `side_idle_${name}.png`), png(queenSideFrame('idle', 0, spin).px));
    writeFileSync(join(out, `side_walk_${name}.png`), png(queenSideFrame('walk', 0, spin).px));
  }
}
if (!only || only === 'turn') {
  // (a whole turn in eight seconds, to her left, from in front; her idle running under it)
  const n = 8 * QUEEN_FPS;
  for (let i = 0; i < n; i++) {
    const spin = (i / n) * 360;
    writeFileSync(join(out, `turn_${String(i).padStart(3, '0')}.png`), png(queenSideFrame('idle', i % Math.round(QUEEN_IDLE_LONG * QUEEN_FPS), spin).px));
  }
}
console.log('done');
