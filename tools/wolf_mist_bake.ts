// THE MIST OF THE MIST WOLF'S LAKE baked for Godot (src/art/wolf_mist.ts; read by godot/scripts/snow/wolf_mist.gd): godot/assets/wolf_lake/mist.png, six banks on
// one sheet, two beside each other: red and green how high each stands over the floor (green 256 times as fine), blue the highest of the eight lines from there on
// toward us (whoever draws it need not look at the eight where that is too low), and under them how uneven it is torn; and mist.json, how each is cut into rows sixteen dots deep (each a node of its own, so that who
// stands in a bank stands between its rows): [its first row, how high it stands there at most, its boxes: [from, to, top, bottom], dots from the bank's middle and
// from the row's middle line: all that is ever seen of the row, as it lies (snow/wolf_mist.gd reckons with it risen)].
//   node --import tsx tools/wolf_mist_bake.ts      (some seconds)
import fs from 'node:fs';
import zlib from 'node:zlib';
import { BANK, BANKS, GRAIN, paintBanks } from '../src/art/wolf_mist';

const t0 = Date.now(), p = paintBanks(), raw = Buffer.alloc((p.w * 3 + 1) * p.h), head = Buffer.alloc(13);
for (let y = 0; y < p.h; y++) Buffer.from(p.rgb.buffer, y * p.w * 3, p.w * 3).copy(raw, y * (p.w * 3 + 1) + 1);
const chunk = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(zlib.crc32(o.subarray(4, 8 + b.length)), 8 + b.length); return o; };
head.writeUInt32BE(p.w, 0); head.writeUInt32BE(p.h, 4); head[8] = 8; head[9] = 2;
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
fs.writeFileSync('godot/assets/wolf_lake/mist.png', png);
const ROW = 16, BOX = 64;
// (as snow/wolf_mist.gd lays it: how high its steps lie, from which dot to which; and how a row's edge wanders)
const HIGH = [1.5, 7.5, 13.5, 20.45, 27.4, 34.3], LAID = [0, 1, 7, 13, 20, 27, 34];
const wanders = (x: number): number => { const d = x + 0.5 - BANK.w / 2; return Math.floor(4 * Math.sin(d * 0.055) + 2.6 * Math.sin(d * 0.131 + 1.3) + 0.5); };
/** The highest dot that a line standing `h` high can be seen at, its roll at its most; -1: it is not seen. */
const ROLLS = 2.6;
const seenTo = (h: number): number => { if (h < 0.49) return -1; let z = -1; for (let k = 0; k < 6; k++) if (h + (ROLLS + 0.05) * Math.min(1, h / 7) > HIGH[k]) z = LAID[k + 1]; return z; };
const rows = BANKS.map((_, n) => {
  const X = (n % 2) * BANK.w, Y = (n >> 1) * BANK.h, out: (number | number[][])[][] = [];
  const at = (x: number, y: number): number => (x < 0 || y < 0 || x >= BANK.w || y >= BANK.h ? 0 : ((p.rgb[((Y + y) * p.w + X + x) * 3] * 256 + p.rgb[((Y + y) * p.w + X + x) * 3 + 1]) / 65280) * BANK.top);
  for (let r = 0; r < BANK.h; r += ROW) {
    // (a row that has no line of its own a dot high is none)
    let m = 0, own = false;
    for (let y = r; y < r + ROW; y++) for (let x = 0; x < BANK.w; x++) if (at(x, y) >= 1) own = true;
    if (!own) continue;
    const boxes: number[][] = [];
    for (let x = 0; x < BANK.w; x += BOX) {
      let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1e9;
      const has = (c: number, a: number, b: number): void => { x0 = Math.min(x0, c); x1 = Math.max(x1, c + 1); y0 = Math.min(y0, a); y1 = Math.max(y1, b + 1); };
      for (let c = x; c < x + BOX; c++) {
        const w = wanders(c);
        for (let y = r + w; y < r + ROW + w; y++) { const h = at(c, y), z = seenTo(h); if (z >= 0) { has(c, y - z, y); m = Math.max(m, h); } }
        // (and what of its floor lies up to three dots behind mist of the next row: the thin veil there is laid by this one)
        for (let y = r + ROW + w - 3; y < r + ROW + w; y++) for (let k = 1; k < 4; k++) if (seenTo(at(c, y + k)) >= 0) { has(c, y, y); break; }
      }
      if (x1 > 0) boxes.push([x0 - BANK.w / 2, x1 - BANK.w / 2, y0 - r - ROW / 2 - 1, y1 - r - ROW / 2]);
    }
    if (boxes.length) out.push([r - BANK.h / 2, Math.ceil(m), boxes]);
  }
  return out;
});
fs.writeFileSync('godot/assets/wolf_lake/mist.json', JSON.stringify({ w: BANK.w, h: BANK.h, top: BANK.top, row: ROW, grain: [0, BANK.h * 3, GRAIN.w, GRAIN.h], banks: BANKS.map((q, n) => ({ at: [(n % 2) * BANK.w, (n >> 1) * BANK.h], a: q.a, b: q.b, rows: rows[n] })) }));
console.log(`the mist: ${BANKS.length} banks of ${BANK.w} by ${BANK.h}, ${(png.length / 1024).toFixed(0)} KB; ${((Date.now() - t0) / 1000).toFixed(1)} s`);
