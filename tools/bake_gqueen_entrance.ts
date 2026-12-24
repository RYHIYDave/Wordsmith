// THE QUEEN OF THE HIGH CITY'S ENTRANCE, BAKED FOR GODOT (src/art/glass_queen_entrance.ts; played by godot/scripts/boss_cines/gqueen.gd). As the
// Carrion Queen's (tools/bake_queen_entrance.ts): a figure of its own, read as floor 18 is laid and let go of as her fight begins; nothing of
// her fight's files is opened.
//   npx tsx tools/bake_gqueen_entrance.ts     (run again, the same bytes)
//   npx tsx tools/bake_gqueen_entrance.ts anew     the same scene with her painted anew in it (gqueen_anew_entrance.json: src/art/gqueen_anew_entrance.ts)
// Makes godot/assets/monsters/gqueen_entrance.json and its sheets, and godot/scripts/gqueen_entrance_times.gd. Then: godot --headless --path godot --import
import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { toSprite } from '../src/art/kit';
import * as G0 from '../src/art/glass_queen_entrance';
import * as A from '../src/art/gqueen_anew_entrance';
import { paintList } from '../src/art/gqueen_anew_glass';
import { QA_CANVAS } from '../src/art/gqueen_anew';
import { HALL_MIRRORS } from '../src/art/queen_fx';
import { paintMobOn } from '../src/art/new_mobs3';
import { sideCanvas, sideStage } from '../src/art/mob_turned';
import { GRID } from '../src/art/skeleton';
import { Px } from '../src/engine/px';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};
const ANEW = process.argv.includes('anew');
const G = { ...G0, ...(ANEW ? { framePainted: A.framePainted, burstPainted: A.burstPainted, GQ_CANVAS: QA_CANVAS } : {}) };
const DIR = 'godot/assets/monsters';
const SHEET = 2048;
type Pic = { px: Px; part: Record<string, unknown> };
const picOf = (px: Px, ax: number, ay: number, lights: unknown[] = [], aura: unknown = null): Pic => {
  const s = toSprite({ px, lights } as never, aura as never, ax, ay) as unknown as { img: Px; w: number; h: number; ax: number; ay: number; density?: number; lights?: unknown[]; aura?: unknown };
  return { px: s.img, part: { w: s.w, h: s.h, ax: s.ax, ay: s.ay, density: s.density ?? 1, lights: s.lights ?? [], ...(s.aura ? { aura: s.aura } : {}) } };
};
/** Pictures laid in rows on sheets, the tallest first; one the same as one before is laid once. */
class Sheets {
  frames: number[][] = [];
  parts: Record<string, unknown>[] = [];
  private pics: Pic[] = [];
  private seen = new Map<string, number>();
  add(p: Pic): number {
    const key = `${JSON.stringify(p.part)}:${Buffer.from(p.px.d.buffer, p.px.d.byteOffset, p.px.d.length).toString('base64')}`;
    const was = this.seen.get(key);
    if (was !== undefined) return was;
    this.pics.push(p);
    this.seen.set(key, this.pics.length - 1);
    return this.pics.length - 1;
  }
  write(name: string): { sheets: string[]; raw: number } {
    const order = this.pics.map((_, i) => i).sort((a, b) => this.pics[b].px.h - this.pics[a].px.h || a - b);
    const sheets: { rows: { y: number; h: number; x: number }[]; at: [number, number, number][]; high: number }[] = [];
    this.frames = this.pics.map(() => []);
    this.parts = this.pics.map((p) => p.part);
    for (const i of order) {
      const { w, h } = this.pics[i].px;
      let done = false;
      for (let k = 0; k <= sheets.length && !done; k++) {
        if (k === sheets.length) sheets.push({ rows: [], at: [], high: 0 });
        const sh = sheets[k];
        let row = sh.rows.find((r) => r.h >= h && r.x + w <= SHEET);
        if (!row && sh.high + h <= SHEET) {
          row = { y: sh.high, h, x: 0 };
          sh.rows.push(row);
          sh.high += h;
        }
        if (!row) continue;
        this.frames[i] = [k, row.x, row.y, w, h, i];
        sh.at.push([i, row.x, row.y]);
        row.x += w;
        done = true;
      }
    }
    let raw = 0;
    const names = sheets.map((sh, k) => {
      const wide = Math.max(...sh.at.map(([i, x]) => x + this.pics[i].px.w));
      const px = new Px(wide, sh.high);
      for (const [i, x, y] of sh.at) {
        const p = this.pics[i].px;
        for (let r = 0; r < p.h; r++) px.d.set(p.d.subarray(r * p.w * 4, (r + 1) * p.w * 4), ((y + r) * wide + x) * 4);
      }
      raw += px.d.length;
      const file = `${name}-${k}.png`;
      writeFileSync(`${DIR}/${file}`, Buffer.from(encodePng(px.w, px.h, px.d)));
      return file;
    });
    for (let k = names.length; existsSync(`${DIR}/${name}-${k}.png`); k++) unlinkSync(`${DIR}/${name}-${k}.png`);
    return { sheets: names, raw };
  }
}

// (the floor's own pictures, and where her glass stands on it)
const F = JSON.parse(readFileSync('godot/assets/looks/floor18.json', 'utf8'));
const L = JSON.parse(readFileSync('godot/assets/floor18/land.json', 'utf8')).gallery.hall.mirror;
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
const hall = (lit: number): G0.Colour => (a, b) => {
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

const all = new Sheets();
/** A picture cut to what is painted of it; -1 where nothing is. */
const put = (px: Px, ax: number, ay: number): number => {
  let [x0, y0, x1, y1] = [px.w, px.h, -1, -1];
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3] > 0) [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
  if (x1 < 0) return -1;
  x0 &= ~1;
  y0 &= ~1;
  const c = new Px((x1 - x0 + 2) & ~1, (y1 - y0 + 2) & ~1);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) c.d.set(px.d.subarray((y * px.w + x) * 4, (y * px.w + x) * 4 + 4), ((y - y0) * c.w + x - x0) * 4);
  return all.add(picOf(c, ax - x0, ay - y0));
};
const blank = new Px(2, 2);
blank.d[3] = 1;
const NONE = all.add(picOf(blank, 1, 1));
const great = (c: G0.Colour): number => put(G.greatGlass(c), 95, 236);
const masked = (px: Px): Px => {
  for (let i = 0; i < px.d.length; i += 4) {
    if (!(px.d[i] === 255 && px.d[i + 1] === 0 && px.d[i + 2] === 255)) px.d[i + 3] = 0;
    else px.d.set([255, 255, 255, 255], i);
  }
  return px;
};
const mask = masked(G.greatGlass(() => '#ff00ff'));
const FPS = 30;
const FROM = G.FACE - 0.2;
const { ax, ay } = G.GQ_CANVAS;
// (where her pictures out in the hall are hung from: a tile before the glass, 32 across and 16 down)
const HX = 32;
const HY = 16;
const pics: Record<string, number[]> = {
  clear: [great(hall(0))], lit: [great(hall(1))], dark: [great((a, b) => ((a * 0.5 + b + 400) % 62 < 2 ? '#1c1b30' : b < 26 + a * 0.2 ? '#12111f' : '#0a0912'))],
  frame: [great(() => null)], mask: [put(mask, 95, 236)], cracked: [great(G.crackedAt(3, 88, 7921))],
  hall: HALL_MIRRORS.map((m, i) => (m.side === 1 ? put(G.hallGlass(i, G.crackedAt((i % 5) * 5 - 10, 52 + ((i * 7) % 5) * 7, 7930 + i, 0.9)), 70, 176) : -1)),
  hallMask: [put(masked(G.hallGlass(0, () => '#ff00ff')), 70, 176)],
  under: [], over: [], rings: [], burst: [],
};
// IN THE GLASS: slowly while she stands behind him, every picture from the moment she turns to us
const times: number[] = [];
for (let t = G.LINE; t < G.WALL - 0.02; t += 0.2) times.push(t);
for (let t = G.WALL; t < G.CRACK + 0.5; t += 1 / FPS) times.push(t);
const scene: number[] = [];
const outAt = (f: G0.Frame): number => {
  const i = put(f.out, ax + HX, ay + HY);
  return i < 0 ? NONE : i;
};
for (const t of times) {
  const f = G.framePainted(t);
  pics.under.push(put(f.under, ax, ay));
  pics.over.push(put(f.over, ax, ay));
  if (f.line.length > 3 && t < G.BURST + 0.1) {
    const no = '#010203';
    const r = G.rings(f.line, t);
    const px = G.greatGlass((a, b) => r(a, b) ?? no);
    for (let i = 0; i < px.d.length; i += 4) if (mask.d[i + 3] === 0 || (px.d[i] === 1 && px.d[i + 1] === 2 && px.d[i + 2] === 3)) px.d[i + 3] = 0;
    pics.rings.push(put(px, 95, 236));
  } else pics.rings.push(-1);
}
// OUT OF IT: every picture; the last her fight's own first
const N = Math.round((G.LONG - FROM) * FPS);
for (let i = 0; i < N; i++) scene.push(outAt(G.framePainted(FROM + i / FPS)));
const can = sideCanvas(G.QUEEN, 'front');
if (ANEW) scene.push(put(paintList('idle', 0, 'front').px, QA_CANVAS.ax, QA_CANVAS.ay));
else scene.push(put(paintMobOn(G.QUEEN, 'stand', 0, sideStage(G.QUEEN, 'front')).px, can.ax, can.ay));
for (let i = 0; i < Math.ceil((G.CRACK + 0.62 - G.BURST) * FPS); i++) pics.burst.push(put(G.burstPainted(G.BURST + 0.02 + i / FPS), ax, ay));

for (const f of [ANEW ? 'gqueen_anew_entrance' : 'gqueen_entrance']) {
  const { sheets, raw } = all.write(f);
  const lists: [string, number, number[]][] = [['idle', 10, [NONE]], ['scene', FPS, scene]];
  const lens = Array.from({ length: 8 }, (_, s) => (s === 0 ? lists.map((l) => l[2].length) : []));
  const at: number[] = [];
  lists.forEach(([, , fr], li) => fr.forEach((v, i) => at.push(0, li, i, v)));
  const info = { [f]: { sides: 8, lists: lists.map(([n, fps]) => ({ name: n, fps })) } };
  writeFileSync(`${DIR}/${f}.json`, JSON.stringify({ figure: f, sheets, frames: all.frames, parts: all.parts, lens, at, info, pics, times: times.map((t) => Math.round(t * 1e4) / 1e4) }));
  console.log(`${f}: ${all.frames.length} pictures on ${sheets.length} sheets, ${(raw / 1e6).toFixed(1)} MB raw`);
}
const TIMES: [string, number, string][] = [
  ['LINE', G.LINE, 'she is there, at his shoulder, and speaks'], ['WALL', G.WALL, '"on the wall": her face to us'], ['ROUND', G.ROUND, 'her hand off him, round him, to the glass'],
  ['FROM', FROM, 'the first of her out of the glass'], ['FACE', G.FACE, 'her face through it'], ['BURST', G.BURST, 'its glass out with her'], ['GREAT', G.GREAT, 'the great moment'],
  ['CRACK', G.CRACK, 'she comes down: every glass in the hall'], ['LONG', G.LONG, "her fight's own stand"], ['OUT', G.HIM.out, 'where he stands before her glass, tiles: out from it'], ['ALONG', G.HIM.along, 'and along it'],
];
if (!ANEW) writeFileSync('godot/scripts/gqueen_entrance_times.gd', `## WRITTEN BY tools/bake_gqueen_entrance.ts, never by hand: the times of the Queen of the High City's entrance as drawn, seconds from its start
## (src/art/glass_queen_entrance.ts).
extends RefCounted

${TIMES.map(([n, v, w]) => `## ${w}\nconst ${n} := ${v.toFixed(4)}`).join('\n')}
`);
