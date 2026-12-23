// THE PHARAOH baked for Godot (art/pharaoh_fight.ts; read by godot/scripts/pharaoh.gd): godot/assets/pharaoh/
//   king_<n>.bin   every picture of him, one byte a dot: a place in the list of colours; king_inks.png: that list, and a second row, grey
//   king.json  which sheet each is on and where; his moves' pictures and their times; and from what point it is drawn; where his bands come from (dots: forward, his left, up)
//   npx tsx tools/godot_pharaoh.ts
import fs from 'node:fs';
import crypto from 'node:crypto';
import os from 'node:os';
import zlib from 'node:zlib';
import { CLIPS, DEAD, LAIN, PART, SEEN_AS, WEIGHT, WRAP, clip, dead, king, lain, loose, mask, shamble, weight, wrapTurn } from '../src/art/pharaoh_fight';
import { SEEN } from '../src/art/skin';
import { GOLD, KING_K, asPaint, sculptKing } from '../src/art/pharaoh';
import { ENEMY_RIM } from '../src/art/mkit';
import type { Drawn } from '../src/dev/sculpt';
import { encodePng } from './png.mjs';

const OUT = 'godot/assets/pharaoh', W = 2048, MOST = 2048;
fs.mkdirSync(OUT, { recursive: true });
const ink = new Map<string, number>();
// (a picture of his body costs a seventh of a second: each is kept outside the repository, by its pose and the painter's own source)
const KEPT = `${os.tmpdir()}/ws_pharaoh`;
fs.mkdirSync(KEPT, { recursive: true });
const painter = crypto.createHash('sha1').update(king.toString() + fs.readFileSync('src/art/pharaoh.ts', 'utf8') + fs.readFileSync('src/dev/sculpt.ts', 'utf8')).digest('hex');
const kingOf = (as: Parameters<typeof king>[0]): { px: { w: number; h: number; get: (x: number, y: number) => string | null }; at: Record<string, readonly number[]> } => {
  const f = `${KEPT}/${crypto.createHash('sha1').update(painter + JSON.stringify(as)).digest('hex')}.json`;
  if (!fs.existsSync(f)) {
    const m = king(as), px = m.d.px, dots: (string | null)[] = [];
    for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) dots.push(px.get(x, y) ?? null);
    const cs = [...new Set(dots)], no = new Map(cs.map((c, i) => [c, i]));
    fs.writeFileSync(f, JSON.stringify({ w: px.w, h: px.h, cs, d: Buffer.from(Uint8Array.from(dots.map((c) => no.get(c)!))).toString('base64'), at: m.at }));
  }
  const k = JSON.parse(fs.readFileSync(f, 'utf8')) as { w: number; h: number; cs: (string | null)[]; d: string; at: Record<string, readonly number[]> };
  const d = Buffer.from(k.d, 'base64');
  return { px: { w: k.w, h: k.h, get: (x, y) => (x < 0 || y < 0 || x >= k.w || y >= k.h ? null : k.cs[d[y * k.w + x]]) }, at: k.at };
};
const inkOf = (c0: string): number => {
  const c = c0.toLowerCase();
  if (!ink.has(c)) ink.set(c, ink.size + 1);
  if (ink.size > 255) throw new Error('more than 255 colours');
  return ink.get(c)!;
};
type Pic = { name: string; w: number; h: number; x: number; y: number; d: Uint8Array };
const pics: Pic[] = [];
const lay = (name: string, d: Pick<Drawn, never> & { px: { w: number; h: number; get: (x: number, y: number) => string | null | undefined } }, ax: number, ay: number, colour?: (x: number, y: number) => string | null): void => {
  const px = d.px, at = colour ?? ((x: number, y: number) => px.get(x, y) ?? (px.get(x - 1, y) || px.get(x + 1, y) || px.get(x, y - 1) || px.get(x, y + 1) ? ENEMY_RIM : null));
  let x0 = px.w, y0 = px.h, x1 = -1, y1 = -1;
  const all: (string | null)[] = [];
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) { const c = at(x, y); all.push(c); if (c) (x0 = Math.min(x0, x)), (x1 = Math.max(x1, x)), (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y)); }
  if (x0 === 0 || y0 === 0 || x1 === px.w - 1 || y1 === px.h - 1) if (!colour) throw new Error(`${name} is cut by its picture's edge`);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, o = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = all[(y + y0) * px.w + x + x0]; if (c) o[y * w + x] = inkOf(c); }
  pics.push({ name, w, h, x: x0 - ax, y: y0 - ay, d: o });
};
// HIS MOVES: each picture's time, and from where his hands and his back are in it
const clips: Record<string, unknown> = {};
const from: Record<string, unknown> = {};
const wasSame = new Map<string, number>();
const t0 = Date.now();
for (const [n, c] of Object.entries(CLIPS)) {
  const list = clip(n).map(({ t, as }) => {
    const key = JSON.stringify(as) + (c.fists ?? '');
    if (!wasSame.has(key)) {
      const id = wasSame.size, m = kingOf(as);
      wasSame.set(key, id);
      lay(`k${id}`, m, SEEN_AS.ax, SEEN_AS.ay);
      // (his fists again by themselves, laid over the band they hold)
      if (c.fists) {
        const spots = c.fists.map((h) => { const [f, l, u] = m.at[h]; return [SEEN_AS.ax + l * SEEN, SEEN_AS.ay - u + f * (SEEN / 2)]; });
        const px = m.px, gold = new Set(GOLD.map((q) => q.toLowerCase()));
        const isGold = (x: number, y: number): boolean => { const q = px.get(x, y); return !!q && gold.has(q.toLowerCase()); };
        lay(`f${id}`, m, SEEN_AS.ax, SEEN_AS.ay, (x, y) => { const q = px.get(x, y); return q && spots.some(([X, Y]) => Math.hypot(x - X, y - Y) < 13) && (isGold(x, y) || isGold(x + 1, y) || isGold(x - 1, y) || isGold(x, y + 1) || isGold(x, y - 1)) ? q : null; });
      }
      from[id] = Object.fromEntries(Object.entries(m.at).map(([k, p]) => [k, p.map((v) => Math.round(v * 10) / 10)]));
    }
    return [Math.round(t * 1000) / 1000, wasSame.get(key)];
  });
  clips[n] = list;
}
console.log(`his moves: ${wasSame.size} pictures, ${Math.round((Date.now() - t0) / 1000)} s`);
// UNWOUND: the face by where it looks (nine ways) and how it laughs; it falls, and spins on the floor as a plate does; his hands, from
// held high to flat on the floor
for (let y = 0; y < 9; y++) [0, 0.5, 1].forEach((m, j) => lay(`mask_${y}_${j}`, mask((y - 4) * 15, -4, (y - 4) * -2, m), PART.ax, PART.ay));
for (let i = 0; i < 6; i++) lay(`mask_fall_${i}`, mask(10 + i * 14, -8 - i * 10.5, 10 + i * 2, 0.5), PART.ax, PART.ay);
for (let i = 0; i < 16; i++) lay(`mask_spin_${i}`, mask(i * 22.5, -66, 0, 0.5), PART.ax, PART.ay);
lay('mask_still', mask(24, -80, 0, 0.5), PART.ax, PART.ay);
const way = (a: number[], b: number[], k: number): [number, number, number] => a.map((v, i) => v + (b[i] - v) * k) as [number, number, number];
for (const s of [-1, 1] as const)
  for (let i = 0; i < 8; i++) {
    const k = i / 7;
    lay(`hand${s < 0 ? 'R' : 'L'}_${i}`, loose(way([-0.25, s * 0.25, 1], [1, s * -0.12, -0.12], k), way([1, s * -0.25, 0.15], [0, 0, -1], k), 0.72 + 0.28 * k, s < 0 ? 1 : -1), PART.ax, PART.ay);
  }
for (const s of [-1, 1] as const) lay(`clap${s < 0 ? 'R' : 'L'}`, loose([0.12, s * -0.16, 1], [0.35, -s, 0], 0.95, s < 0 ? 1 : -1), PART.ax, PART.ay);
// (his dead, from eight sides: a step of eight pictures, a blow of six)
for (let y = 0; y < 8; y++) {
  for (let i = 0; i < 8; i++) lay(`dead_${y}_w${i}`, shamble(y * 45, i / 8, 0), DEAD.ax, DEAD.ay);
  for (let i = 0; i < 6; i++) lay(`dead_${y}_h${i}`, shamble(y * 45, 0.1, [0.2, 0.45, 0.6, 0.75, 0.88, 1][i]), DEAD.ax, DEAD.ay);
}
for (let i = 0; i < 3; i++) lay(`wrap${i}`, wrapTurn(i), WRAP.ax, WRAP.ay);
for (let i = 0; i < 16; i++) lay(`weight${i}`, weight((i / 16) * Math.PI * 2), WEIGHT.ax, WEIGHT.ay);
[[-62, 0], [28, 1], [118, 0]].forEach(([t, w], i) => lay(`lain${i}`, lain(t, w === 1), LAIN.ax, LAIN.ay));
// (his picture on the wall gone: the white shape of him as he sat there)
const big = { w: 460, h: 420, ax: 230, ay: 330 };
const d = sculptKing('seated', 0, big, null, KING_K * 1.02), f = asPaint(d);
const inn = (x: number, y: number): boolean => Math.abs(x - big.ax) < 101 && y < big.ay + 8 && !!f(x, y);
lay('paint_gone', d, big.ax, big.ay, (x, y) => (inn(x, y) ? (!inn(x - 1, y) || !inn(x, y - 1) ? '#8d6a5c' : '#fff9ea') : null));
// (and come back at his end, its eyes shut)
const ds = sculptKing('seated', 0, big, null, KING_K * 1.02, true), fs2 = asPaint(ds);
lay('paint_shut', ds, big.ax, big.ay, (x, y) => (Math.abs(x - big.ax) < 101 && y < big.ay + 8 ? fs2(x, y) : null));

// on as many sheets as they need
const at = new Map<Pic, [number, number, number]>();
const high: number[] = [0];
{
  let x = 0, y = 0, row = 0, n = 0;
  for (const p of [...pics].sort((a, b) => b.h - a.h)) {
    if (x + p.w > W) (x = 0), (y += row + 1), (row = 0);
    if (y + p.h > MOST) (n++), (x = 0), (y = 0), (row = 0), high.push(0);
    at.set(p, [n, x, y]);
    x += p.w + 1;
    row = Math.max(row, p.h);
    high[n] = Math.max(high[n], y + p.h);
  }
}
let held = 0;
for (const f of fs.readdirSync(OUT)) if (/^king.*\.bin$/.test(f)) fs.unlinkSync(`${OUT}/${f}`);
const sheets = high.map((H) => new Uint8Array(W * H));
for (const p of pics) { const [n, sx, sy] = at.get(p)!; for (let j = 0; j < p.h; j++) sheets[n].set(p.d.subarray(j * p.w, (j + 1) * p.w), (sy + j) * W + sx); }
sheets.forEach((sheet, n) => {
  const head = Buffer.alloc(8);
  head.writeUInt32LE(W, 0);
  head.writeUInt32LE(high[n], 4);
  held += sheet.length;
  fs.writeFileSync(`${OUT}/king_${n}.bin`, Buffer.concat([head, zlib.deflateSync(sheet, { level: 9 })]));
});
const inks = new Uint8Array(256 * 2 * 4);
for (const [c, i] of ink) {
  inks.set([1, 3, 5].map((q) => parseInt(c.slice(q, q + 2), 16)).concat(255), i * 4);
  inks.set([...dead(c), 255], (256 + i) * 4);
}
fs.writeFileSync(`${OUT}/king_inks.png`, encodePng(256, 2, inks));
fs.writeFileSync(`${OUT}/king.json`, JSON.stringify({ pics: Object.fromEntries(pics.map((p) => [p.name, [...at.get(p)!, p.w, p.h, p.x, p.y]])), from, clips, sheets: sheets.length }));
console.log(`${pics.length} pictures, ${ink.size} colours, ${sheets.length} sheets: ${(held / 1e6).toFixed(1)} MB held`);
// (PEEK=<file.png>: the pictures named by PICK, a pattern, side by side)
if (process.env.PEEK) {
  const some = pics.filter((p) => new RegExp(process.env.PICK ?? '.').test(p.name)), PW = 1400;
  let px = 0, py = 0, r = 0;
  const put: [Pic, number, number][] = some.map((p) => { if (px + p.w > PW) (px = 0), (py += r + 4), (r = 0); const o: [Pic, number, number] = [p, px, py]; px += p.w + 4; r = Math.max(r, p.h); return o; });
  const PH = py + r, o = new Uint8Array(PW * PH * 4).fill(60);
  for (let i = 3; i < o.length; i += 4) o[i] = 255;
  for (const [p, X, Y] of put) for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const v = p.d[j * p.w + i]; if (v) o.set(inks.subarray(v * 4, v * 4 + 3), ((Y + j) * PW + X + i) * 4); }
  fs.writeFileSync(process.env.PEEK, encodePng(PW, PH, o));
}
