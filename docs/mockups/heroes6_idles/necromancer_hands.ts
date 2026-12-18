// HER HANDS CLOSE UP (the dispatcher's ruling on hands, 18 Dec 2026, Movement 10 at a hero's size): for each of her eight sides,
// standing and gliding, her right fist on the haft and her open left hand under the soul, at the picture of each loop where the
// hand is smallest on the screen and where it is most turned (its wrist bent furthest). A MOCK-UP'S CHECK; NOTHING OF THE GAME
// IMPORTS IT.
//
//   npx -y tsx docs/mockups/heroes6_idles/necromancer_hands.ts <outdir>
//   <outdir>/hand_<kind>_<side>_<R|L>_<small|turned>.png   the whole picture; <outdir>/hands.json: where each hand is, its size
//   (picture pixels across and down on the screen) and the picture's number

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import type { Px } from '../../../src/engine/px';
import { QUEEN_FPS, QUEEN_IDLE_LONG, QUEEN_WALK_LONG, queenSideFrame } from '../../../src/dev/necromancer_idle';
import { QUEEN_LAST, seenAt } from '../../../src/dev/sculpt_necromancer';

const SIDES: readonly (readonly [string, number])[] = [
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
mkdirSync(out, { recursive: true });
const HANDS = { R: ['fist', 'thumb', 'knuckles'], L: ['palm', 'finger', 'thumb'] } as const;
const meta: unknown[] = [];
for (const kind of ['idle', 'walk'] as const) {
  const n = Math.round((kind === 'idle' ? QUEEN_IDLE_LONG : QUEEN_WALK_LONG) * QUEEN_FPS);
  for (const [side, spin] of SIDES) {
    const r = (spin * Math.PI) / 180;
    const rot = (p: readonly number[]): readonly [number, number, number] => [p[0] * Math.cos(r) - p[1] * Math.sin(r), p[0] * Math.sin(r) + p[1] * Math.cos(r), p[2]];
    for (const hand of ['R', 'L'] as const) {
      let small = { i: 0, area: Infinity };
      let turned = { i: 0, bend: -1 };
      const at: Record<number, { cx: number; cy: number; w: number; h: number; bend: number }> = {};
      for (let i = 0; i < n; i++) {
        queenSideFrame(kind, i, spin);
        const s = QUEEN_LAST.s!;
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        for (const p of QUEEN_LAST.prims) {
          if (p.piece !== `arm${hand}` || !(HANDS[hand] as readonly string[]).includes(p.tag ?? '')) continue;
          const c = p.k === 'cone' ? [p.a, p.b] : p.k === 'tri' ? [] : [p.c];
          for (const q of c) {
            const v = seenAt('front', rot(q));
            x0 = Math.min(x0, v[0]); x1 = Math.max(x1, v[0]); y0 = Math.min(y0, v[1]); y1 = Math.max(y1, v[1]);
          }
        }
        // (how far the wrist is bent: the hand's middle off the line of the forearm)
        const el = hand === 'R' ? s.elbowR : s.elbowL;
        const ha = hand === 'R' ? s.handR : s.handL;
        const mid = QUEEN_LAST.prims.find((p) => p.piece === `arm${hand}` && p.tag === (hand === 'R' ? 'fist' : 'palm'));
        let bend = 0;
        if (mid && mid.k === 'box') {
          const f = [ha[0] - el[0], ha[1] - el[1], ha[2] - el[2]];
          const g = [mid.c[0] - ha[0], mid.c[1] - ha[1], mid.c[2] - ha[2]];
          const d = (f[0] * g[0] + f[1] * g[1] + f[2] * g[2]) / Math.hypot(...f) / Math.hypot(...g);
          bend = (Math.acos(Math.max(-1, Math.min(1, d))) * 180) / Math.PI;
        }
        const w = x1 - x0;
        const h = y1 - y0;
        at[i] = { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w, h, bend };
        if (w * h < small.area) small = { i, area: w * h };
        if (bend > turned.bend) turned = { i, bend };
      }
      for (const [which, i] of [['small', small.i], ['turned', turned.i]] as const) {
        const d = queenSideFrame(kind, i, spin);
        writeFileSync(join(out, `hand_${kind}_${side}_${hand}_${which}.png`), png(d.px));
        meta.push({ kind, side, hand, which, picture: i + 1, ...at[i] });
      }
    }
  }
}
writeFileSync(join(out, 'hands.json'), JSON.stringify(meta));
console.log('done', meta.length);
