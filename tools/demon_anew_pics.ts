// THE DEMON PAINTED ANEW: raw pictures of him, today's painter or the new one, each an RGBA PNG on his whole canvas.
//   npx tsx tools/demon_anew_pics.ts <dir> <today|new|hot> <move:seconds:side> [...]      -> <dir>/<who>_<n>.png
// `hot`: the new one as his ring at its widest lights him (the list of colours HOT in place of LOW).
import { mkdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
import { paintWithoutCanvas } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { drawShadowAt, shadowMoves, shadowRoar } from '../src/dev/shadow_moves';
import { SHADOW_MIRRORS } from '../src/art/shadow_art';
import { MORE_TURN } from '../src/art/sides_more';
import type { MoreSide } from '../src/art/sides_more';
import { DEMON_ANEW, HOT } from '../src/art/demon_anew';
import { inkOf } from '../src/art/demon_solid';

paintWithoutCanvas();
gameSwitches();
export function png(w: number, h: number, d: Uint8Array | Uint8ClampedArray): Buffer {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
  const part = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(b.length + 12); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(crc32(o.subarray(4, 8 + b.length)) >>> 0, 8 + b.length); return o; };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', ih), part('IDAT', deflateSync(raw)), part('IEND', Buffer.alloc(0))]);
}
const [dir, who, ...what] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
DEMON_ANEW.on = who !== 'today';
const all = shadowMoves();
const NAMED: Record<string, number> = { stand: 0, run: 1, slashL: 2, slashR: 3, drop: 4, damning: 21, step: 22 };
const t0 = Date.now();
what.forEach((w, n) => {
  const [key, t, side] = w.split(':');
  const m = key === 'roar' ? shadowRoar() : all[NAMED[key] ?? Number(key)];
  const flip = who === 'today' && side in SHADOW_MIRRORS;
  const px = drawShadowAt('front', m, Number(t), MORE_TURN[(flip ? SHADOW_MIRRORS[side as keyof typeof SHADOW_MIRRORS] : side) as MoreSide]).px;
  const d = new Uint8Array(px.d.length);
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) {
    const i = (y * px.w + x) * 4, j = (y * px.w + (flip ? px.w - 1 - x : x)) * 4;
    d.set(px.d.subarray(i, i + 4), j);
    if (who === 'hot' && px.d[i + 3] === 255) { const q = inkOf(px.d[i], px.d[i + 1], px.d[i + 2]); if (q >= 0) d.set([...HOT[q]], j); }
  }
  writeFileSync(`${dir}/${who}_${String(n).padStart(2, '0')}.png`, png(px.w, px.h, d));
});
console.log(`${who}: ${what.length} pictures, ${((Date.now() - t0) / what.length).toFixed(0)} ms each`);
