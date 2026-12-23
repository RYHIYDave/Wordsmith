// THE PHARAOH baked for Godot (art/pharaoh_fight.ts; read by godot/scripts/pharaoh.gd): godot/assets/pharaoh/
//   king.bin   every picture of him, one byte a dot: a place in the list of colours; king_inks.png: that list, and a second row, grey
//   king.json  where each lies on the sheet and from what point it is drawn; where his bands come from (dots: forward, his left, up)
//   npx tsx tools/godot_pharaoh.ts
import fs from 'node:fs';
import zlib from 'node:zlib';
import { KING, LAIN, PART, SEEN_AS, WEIGHT, dead, king, lain, loose, mask, weight } from '../src/art/pharaoh_fight';
import { SEEN } from '../src/art/skin';
import { GOLD, KING_K, asPaint, sculptKing, sculptMummy } from '../src/art/pharaoh';
import { ENEMY_RIM } from '../src/art/mkit';
import type { Drawn } from '../src/dev/sculpt';
import { encodePng } from './png.mjs';

const OUT = 'godot/assets/pharaoh', W = 1024;
fs.mkdirSync(OUT, { recursive: true });
const ink = new Map<string, number>();
const inkOf = (c0: string): number => {
  const c = c0.toLowerCase();
  if (!ink.has(c)) ink.set(c, ink.size + 1);
  if (ink.size > 255) throw new Error('more than 255 colours');
  return ink.get(c)!;
};
type Pic = { name: string; w: number; h: number; x: number; y: number; d: Uint8Array };
const pics: Pic[] = [];
const lay = (name: string, d: Drawn, ax: number, ay: number, colour?: (x: number, y: number) => string | null): void => {
  const px = d.px, at = colour ?? ((x: number, y: number) => px.get(x, y) ?? (px.get(x - 1, y) || px.get(x + 1, y) || px.get(x, y - 1) || px.get(x, y + 1) ? ENEMY_RIM : null));
  let x0 = px.w, y0 = px.h, x1 = -1, y1 = -1;
  const all: (string | null)[] = [];
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) { const c = at(x, y); all.push(c); if (c) (x0 = Math.min(x0, x)), (x1 = Math.max(x1, x)), (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y)); }
  if (x0 === 0 || y0 === 0 || x1 === px.w - 1 || y1 === px.h - 1) if (!colour) throw new Error(`${name} is cut by its picture's edge`);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, o = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = all[(y + y0) * px.w + x + x0]; if (c) o[y * w + x] = inkOf(c); }
  pics.push({ name, w, h, x: x0 - ax, y: y0 - ay, d: o });
};
const from: Record<string, unknown> = {};
for (const [n, as] of Object.entries(KING)) {
  const m = king(as);
  lay(`king_${n}`, m.d, SEEN_AS.ax, SEEN_AS.ay);
  // (his fists again by themselves, laid over the band they hold)
  if (n === 'haul' || n === 'crack') {
    const spots = (n === 'haul' ? ['right', 'left'] : ['left']).map((h) => { const [, l, u] = m.at[h], [f] = m.at[h]; return [SEEN_AS.ax + l * SEEN, SEEN_AS.ay - u + f * (SEEN / 2)]; });
    const px = m.d.px, gold = new Set([...GOLD.map((c) => c.toLowerCase()), '#1a1228']);
    const mine = (x: number, y: number): string | null => { const c = px.get(x, y); return c && spots.some(([X, Y]) => Math.hypot(x - X, y - Y) < 13) && (gold.has(c.toLowerCase()) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const q = px.get(x + a, y + b); return q && gold.has(q.toLowerCase()); })) ? c : null; };
    lay(`fists_${n}`, m.d, SEEN_AS.ax, SEEN_AS.ay, mine);
  }
  from[n] = Object.fromEntries(Object.entries(m.at).map(([k, p]) => [k, p.map((v) => Math.round(v * 10) / 10)]));
}
lay('mask_laugh', mask(16, -4, -8, 1), PART.ax, PART.ay);
lay('hand_strike', loose([0.55, -0.35, -1], [0.75, 0.3, 0.35], 0.8, 1), PART.ax, PART.ay);
lay('hand_high', loose([0.1, 0.35, 1], [0.9, -0.3, 0.1], 0.72, -1), PART.ax, PART.ay);
for (let i = 0; i < 16; i++) lay(`weight${i}`, weight((i / 16) * Math.PI * 2), WEIGHT.ax, WEIGHT.ay);
[[-62, 0], [28, 1], [118, 0]].forEach(([t, w], i) => lay(`lain${i}`, lain(t, w === 1), LAIN.ax, LAIN.ay));
[-34, 30].forEach((yaw, i) => lay(`mummy${i}`, sculptMummy(null, yaw, i * 3), 95, 128));
// (his picture on the wall gone: the white shape of him as he sat there)
const big = { w: 460, h: 420, ax: 230, ay: 330 };
const d = sculptKing('seated', 0, big, null, KING_K * 1.02), f = asPaint(d);
const inn = (x: number, y: number): boolean => Math.abs(x - big.ax) < 101 && y < big.ay + 8 && !!f(x, y);
lay('paint_gone', d, big.ax, big.ay, (x, y) => (inn(x, y) ? (!inn(x - 1, y) || !inn(x, y - 1) ? '#8d6a5c' : '#fff9ea') : null));

let x = 0, y = 0, row = 0;
const at = new Map<Pic, [number, number]>();
for (const p of [...pics].sort((a, b) => b.h - a.h)) {
  if (x + p.w > W) (x = 0), (y += row + 1), (row = 0);
  at.set(p, [x, y]);
  x += p.w + 1;
  row = Math.max(row, p.h);
}
const H = y + row, sheet = new Uint8Array(W * H);
for (const p of pics) { const [sx, sy] = at.get(p)!; for (let j = 0; j < p.h; j++) sheet.set(p.d.subarray(j * p.w, (j + 1) * p.w), (sy + j) * W + sx); }
const head = Buffer.alloc(8);
head.writeUInt32LE(W, 0);
head.writeUInt32LE(H, 4);
fs.writeFileSync(`${OUT}/king.bin`, Buffer.concat([head, zlib.deflateSync(sheet, { level: 9 })]));
const inks = new Uint8Array(256 * 2 * 4);
for (const [c, i] of ink) {
  inks.set([1, 3, 5].map((q) => parseInt(c.slice(q, q + 2), 16)).concat(255), i * 4);
  inks.set([...dead(c), 255], (256 + i) * 4);
}
fs.writeFileSync(`${OUT}/king_inks.png`, encodePng(256, 2, inks));
fs.writeFileSync(`${OUT}/king.json`, JSON.stringify({ pics: Object.fromEntries(pics.map((p) => [p.name, [...at.get(p)!, p.w, p.h, p.x, p.y]])), from }));
console.log(`${pics.length} pictures, ${ink.size} colours, ${W} x ${H}: ${((W * H) / 1e6).toFixed(2)} MB held, ${Math.round(fs.statSync(`${OUT}/king.bin`).size / 1024)} KB on disk`);
if (process.env.PEEK) {
  const o = new Uint8Array(W * H * 4).fill(60);
  for (let i = 0; i < W * H; i++) { o[i * 4 + 3] = 255; if (sheet[i]) o.set(inks.subarray(sheet[i] * 4, sheet[i] * 4 + 3), i * 4); }
  fs.writeFileSync(process.env.PEEK, encodePng(W, H, o));
}
