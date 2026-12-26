// THE NECROMANCER, NUMBER TWO, PAINTED LIKE THE REST (src/art/heroes6/queen_painted.ts): her STILL.
//   npx tsx tools/heroes6_queen_painted.ts pictures <dir>    what she was (old_) and what she is (new_), each from eight sides, one dot a dot (tools/heroes6_queen_painted_page.py lays them out)
//   npx tsx tools/heroes6_queen_painted.ts bake              the one list she has so far, `stand`, for the running game: godot/assets/heroes/necromancer_painted_anew(.json, -go-<side>.png), one byte a dot
//                                                            (six_art.gd PAINTED, `--queenpainted=1`)
// @ts-ignore - node typings are not part of this project
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from './png.mjs';
import { CANVAS } from '../src/art/heroes6/necromancer';
import { QREST, paintQueen } from '../src/art/heroes6/necromancer_queen';
import { PREST, paintQueenPainted } from '../src/art/heroes6/queen_painted';
import type { WuSide } from '../src/art/warrior_up';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[] };
declare const Buffer: any;
paintWithoutCanvas();
const [mode, dir] = process.argv.slice(2), C = CANVAS;
/** The sides in the order the GAME counts them (godot/scripts/baked_hero.gd SIDES). */
const SIDES: readonly WuSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
if (mode === 'pictures') {
  mkdirSync(dir, { recursive: true });
  for (const s of SIDES) for (const [n, p] of [['old', paintQueen(QREST, s, { t: 0.1, dead: 0 })], ['new', paintQueenPainted(PREST, s, { t: 0.1, dead: 0 })]] as const) writeFileSync(`${dir}/${n}_${s}.png`, encodePng(C.w, C.h, Buffer.from(p.px.d.buffer)));
} else if (mode === 'bake') {
  const DIR = 'godot/assets/heroes/', NAME = 'necromancer_painted_anew', at = new Map<number, number>([[-1, 0]]), inks = new Array<string>(256).fill('#00000000'), parts: object[] = [], packs: object[] = [];
  SIDES.forEach((side, s) => {
    const { px } = paintQueenPainted(PREST, side, { t: 0.1, dead: 0 });
    let x0 = px.w, y0 = px.h, x1 = -1, y1 = -1;
    for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    x0 -= Math.abs(C.ax - x0) % 2; y0 -= Math.abs(C.ay - y0) % 2;
    const w = Math.ceil((x1 - x0 + 1) / 2) * 2, h = Math.ceil((y1 - y0 + 1) / 2) * 2, grey = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const q = ((y + y0) * px.w + x + x0) * 4, o = (y * w + x) * 4;
      let v = 0;
      if (px.d[q + 3]) {
        // (one byte knows no half-clear dot: the friend's edge is the colour it has over a dark floor, as in every sheet)
        const rim = px.d[q + 3] < 255, c = rim ? (28 << 16) | (128 << 8) | 146 : (px.d[q] << 16) | (px.d[q + 1] << 8) | px.d[q + 2];
        let n = at.get(c);
        if (n === undefined) { n = at.size; if (n > 255) throw new Error('more than 255 colours'); at.set(c, n); inks[n] = `#${c.toString(16).padStart(6, '0')}`; }
        v = n;
      }
      grey[o] = grey[o + 1] = grey[o + 2] = v; grey[o + 3] = 255;
    }
    const file = `${NAME}-go-${s}.png`;
    writeFileSync(DIR + file, encodeGrey(w, h, grey));
    parts.push({ w: w / 2, h: h / 2, ax: (C.ax - x0) / 2, ay: (C.ay - y0) / 2, density: 2, aura: { x: (C.ax - x0) / 2, y: (C.ay - y0) / 2 - 15, r: 23, color: '#28dcf0', a: 0.2 } });
    packs.push({ name: `go:${s}`, sheet: file, frames: [[0, 0, w, h, s]], at: [0, s, 0, 0, 0] });
  });
  writeFileSync(`${DIR}${NAME}.json`, JSON.stringify({ group: NAME, sheets: [], frames: [], parts, keys: [{ cls: 'necromancer', place: 'dungeon', vet: false, lens: SIDES.map(() => [1]), at: [] }], packs, lists: { stand: { at: 0, n: 1, fps: 30, loop: 0 } }, names: { stand: 0 }, inks }));
  console.log(`${NAME}: ${SIDES.length} pictures, ${at.size - 1} colours`);
} else console.log('pictures <dir> | bake');
/** One byte a dot, as the sheets of the new heroes are. */
function encodeGrey(w: number, h: number, d: Uint8ClampedArray): any { const one = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) one[i] = d[i * 4]; return greyPng(w, h, one); }
// @ts-ignore
import { crc32, deflateSync } from 'node:zlib';
function greyPng(w: number, h: number, d: Uint8Array): any {
  const raw = Buffer.alloc((w + 1) * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = d[y * w + x];
  const part = (t: string, b: any): any => { const o = Buffer.alloc(b.length + 12); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(crc32(o.subarray(4, 8 + b.length)) >>> 0, 8 + b.length); return o; }, ih = Buffer.alloc(13);
  ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', ih), part('IDAT', deflateSync(raw, { level: 9 })), part('IEND', Buffer.alloc(0))]);
}
