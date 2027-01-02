// THE BEAST'S PICTURES, raw (art/demon_beast.ts; 480 by 440, his foot's point at 240, 296).
//   npx tsx tools/demon_beast_pics.ts <dir> <move:0-34/2:side> [...]   -> <dir>/<move>_<side>_<picture, three figures>.png     (from picture 0 to 34, every second)
import { mkdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
import { paintWithoutCanvas } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { MORE_TURN } from '../src/art/sides_more';
import type { MoreSide } from '../src/art/sides_more';
import { DEMON_ANEW } from '../src/art/demon_anew';
import { DEMON_BEAST, drawBeast } from '../src/art/demon_beast';

paintWithoutCanvas();
gameSwitches();
DEMON_ANEW.on = true;
export function png(w: number, h: number, d: Uint8Array | Uint8ClampedArray): Buffer {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
  const part = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(b.length + 12); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(crc32(o.subarray(4, 8 + b.length)) >>> 0, 8 + b.length); return o; };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', ih), part('IDAT', deflateSync(raw, { level: 1 })), part('IEND', Buffer.alloc(0))]);
}
const [dir, ...what] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
for (const w of what) {
  const [id, range, side] = w.split(':'), [span, step] = range.split('/'), [a, b] = span.split('-').map(Number), m = DEMON_BEAST[id];
  for (let f = a; f <= (b ?? a); f += Number(step ?? 1)) { const d = drawBeast(m, f, MORE_TURN[side as MoreSide]); writeFileSync(`${dir}/${id}_${side}_${String(f).padStart(3, '0')}.png`, png(d.px.w, d.px.h, d.px.d)); }
}
