// THE QUEEN'S ENTRANCE (floor 18), ITS PICTURES (src/art/glass_queen_entrance.ts), laid in a folder: npx tsx tools/bake_gqueen_entrance.ts <dir>
// THE STILLS' BAKE: a picture to a file, for the poses; the scene's own sheets come with its motion.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import * as G from '../src/art/glass_queen_entrance';
import { HALL_MIRRORS, TALK_GLASS } from '../src/art/queen_fx';
import { GRID } from '../src/art/skeleton';
import { Px } from '../src/engine/px';
import { inflateSync } from 'node:zlib';
import { encodePng } from './png.mjs';

declare const process: { argv: string[] };
const dir = process.argv[2];
mkdirSync(dir, { recursive: true });
const save = (name: string, px: Px): void => writeFileSync(`${dir}/${name}.png`, Buffer.from(encodePng(px.w, px.h, px.d)));
// (the floor's own picture, round her glass: its foot at the middle of `floor`)
const F = JSON.parse(readFileSync('godot/assets/looks/floor18.json', 'utf8'));
const L = JSON.parse(readFileSync('godot/assets/floor18/land.json', 'utf8')).gallery.hall.mirror;
const FOOT = [(L.x - L.y) * 32, (L.x + L.y) * 16];
/** A picture read (8 bits a channel, with or without its alpha, or by its palette, its rows not interlaced: what the floor's own pictures are). */
function decodePng(buf: Buffer): { w: number; h: number; rgba: Uint8Array } {
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  const kind = buf[25];
  if (buf[24] !== 8 || buf[28] !== 0) throw new Error('a picture of another kind');
  const n = kind === 6 ? 4 : kind === 2 ? 3 : 1;
  const parts: Buffer[] = [];
  let pal: Buffer | null = null;
  for (let o = 8; o < buf.length; ) {
    const len = buf.readUInt32BE(o);
    const t = buf.toString('latin1', o + 4, o + 8);
    if (t === 'IDAT') parts.push(buf.subarray(o + 8, o + 8 + len));
    if (t === 'PLTE') pal = buf.subarray(o + 8, o + 8 + len);
    o += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(parts));
  const row = w * n;
  const d = new Uint8Array(row * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (row + 1)];
    for (let x = 0; x < row; x++) {
      const a = x >= n ? d[y * row + x - n] : 0;
      const b = y ? d[(y - 1) * row + x] : 0;
      const c = x >= n && y ? d[(y - 1) * row + x - n] : 0;
      const p = a + b - c;
      const [pa, pb, pc] = [Math.abs(p - a), Math.abs(p - b), Math.abs(p - c)];
      d[y * row + x] = raw[y * (row + 1) + 1 + x] + (f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : f === 4 ? (pa <= pb && pa <= pc ? a : pb <= pc ? b : c) : 0);
    }
  }
  const rgba = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    for (let j = 0; j < 3; j++) rgba[i * 4 + j] = pal ? pal[d[i] * 3 + j] : d[i * n + j];
    rgba[i * 4 + 3] = 255;
  }
  return { w, h, rgba };
}
const blocks = new Map<string, { w: number; h: number; rgba: Uint8Array }>();
const floorAt = (x: number, y: number): [number, number, number] => {
  const n = F.blocks.size;
  const i = Math.floor(x / n);
  const j = Math.floor(y / n);
  const e = F.blocks.list.find((b: [number, number, string]) => b[0] === i && b[1] === j);
  if (!e) return [7, 5, 10];
  let p = blocks.get(e[2]);
  if (!p) blocks.set(e[2], (p = decodePng(readFileSync(`godot/assets/looks/${e[2]}`))));
  const q = p;
  const k = (Math.floor(y - j * n) * q.w + Math.floor(x - i * n)) * 4;
  return [q.rgba[k], q.rgba[k + 1], q.rgba[k + 2]];
};
const hex = (v: number[]): string => `#${v.map((c) => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, '0')).join('')}`;
/** THE HALL IN THE GLASS: each point of it the floor's own dot at its image's place, going away into the dark. `lit`: her light behind it. */
const T = 32 / GRID;
const hall = (lit: number): G.Colour => (a, b) => {
  // (the floor's image at (-back, side) is seen where the glass's point (0, a, b) is: side - back = a, back + side = a + 2 b / GRID)
  const back = b / GRID;
  const side = a + back;
  const wx = L.x + back / T;
  const wy = L.y - side / T;
  const c = floorAt((wx - wy) * 32, (wx + wy) * 16);
  const far = Math.max(0, Math.min(1, (b - 40) / 92));
  const k = 1.2 * (1 - far) ** 1.4 + 0.04;
  const cold = [0.86, 0.9, 1.12];
  const v = c.map((q, i) => q * k * cold[i] + [10, 10, 24][i] * 0.6);
  if (lit > 0) {
    const g = Math.max(0, 1 - Math.hypot(a * 0.8, (b - 78) * 0.62) / 60) ** 0.8;
    // (in steps, each edge of them broken up dot by dot)
    const s = Math.floor(g * 7 + ((Math.floor(a) + Math.floor(b)) & 1) * 0.5) / 7;
    return hex(v.map((q, i) => q * 0.35 + [150, 146, 214][i] * lit * s + [44, 46, 92][i] * lit * 0.8));
  }
  // (a sheen: glass, not a door)
  const sheen = (a * 0.5 + b + 400) % 62;
  return hex(sheen < 2 ? v.map((q) => q + 26) : sheen < 7 ? v.map((q) => q + 9) : v);
};
void TALK_GLASS;
const over = (top: G.Colour, under: G.Colour): G.Colour => (a, b, x, y) => top(a, b, x, y) ?? under(a, b, x, y);
save('great_clear', G.greatGlass(hall(0)));
save('great_hole', G.greatGlass(() => null));
save('great_mask', (() => {
  const m = G.greatGlass(() => '#ff00ff');
  for (let i = 0; i < m.d.length; i += 4) if (!(m.d[i] === 255 && m.d[i + 1] === 0 && m.d[i + 2] === 255)) m.d[i + 3] = 0;
  return m;
})());
save('great_lit', G.greatGlass(hall(1)));
const th = G.throughPainted();
save('great_rings', (() => {
  const no = '#010203';
  const m = G.greatGlass((a, b) => G.rings(th.line)(a, b) ?? no);
  const c = G.greatGlass(() => no);
  for (let i = 0; i < m.d.length; i += 4) if (m.d[i] === c.d[i] && m.d[i + 1] === c.d[i + 1] && m.d[i + 2] === c.d[i + 2]) m.d[i + 3] = 0;
  return m;
})());
save('great_cracked', G.greatGlass(G.crackedAt(3, 88, 7921)));
void over;
save('through_out', th.out);
save('through_in', th.into);
const sh = G.shoulderPainted();
save('shoulder', sh.px);
save('shoulder_hand', sh.over as Px);
save('full', G.fullPainted());
HALL_MIRRORS.forEach((m, i) => {
  if (m.side === 1) save(`hall_${i}`, G.hallGlass(i, G.crackedAt((i % 5) * 5 - 10, 52 + ((i * 7) % 5) * 7, 7930 + i, 0.9)));
});
