// THE MOUNTAIN'S SECOND HALF BAKED FOR THE GAME: godot/assets/mountain2/two_<who>.json, its sheets two_<who>-<n>.png (one byte a dot: which colour of
// mountain2_solid.ts PALETTE), pal_<who>_<look>.png and lists.json beside them. As tools/godot_bake_small.ts does it; from eight sides or four (SIDED).
//   node --import tsx tools/godot_bake_mountain2.ts [who | lists]      one of them, or the names of all their lists, or (none) all, each in a process of its own at the same time; prints what each holds
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { ALL, FOUR, LOOKS, SIDED } from '../src/art/mountain2_all';
import { show } from '../src/art/mountain2_solid';
import type { Shown } from '../src/art/mountain_solid';
import { encodePng } from './png.mjs';

const dir = path.resolve('godot/assets/mountain2'), who = process.argv[2];
fs.mkdirSync(dir, { recursive: true });
const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function grey(w: number, h: number, d: Uint8Array): Buffer {
  const chunk = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); let c = 0xffffffff; for (let i = 4; i < 8 + b.length; i++) c = CRC[(c ^ o[i]) & 255] ^ (c >>> 8); o.writeUInt32BE((c ^ 0xffffffff) >>> 0, 8 + b.length); return o; };
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w, w).copy(raw, y * (w + 1) + 1);
  const H = Buffer.alloc(13); H.writeUInt32BE(w, 0); H.writeUInt32BE(h, 4); H[8] = 8;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', H), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
const crop = (p: Shown): Shown => {
  let x0 = p.w, y0 = p.h, x1 = -1, y1 = -1;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[y * p.w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) return { w: 1, h: 1, x: 0, y: 0, d: new Uint8Array(1), shines: [] };
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) d.set(p.d.subarray((y0 + y) * p.w + x0, (y0 + y) * p.w + x0 + w), y * w);
  return { w, h, x: p.x + x0, y: p.y + y0, d, shines: p.shines };
};
const SHEET = 1024;
function bake(k: string): void {
  const name = `two_${k}`, clips = ALL[k], names = Object.keys(clips), t0 = Date.now();
  for (const f of fs.readdirSync(dir)) if (new RegExp(`^${name}-\\d+\\.png$`).test(f)) fs.rmSync(path.join(dir, f));
  const pics: Shown[] = [], had = new Map<string, number>(), at: number[] = [], by: Record<string, number> = {}, got = new Map<string, number>();
  names.forEach((m, l) => {
    const c = clips[m];
    for (let s = 0; s < SIDED[k]; s++) for (let i = 0; i < c.frames; i++) {
      const v = SIDED[k] === 4 ? FOUR[s] : s, side = s;
      const i0 = c.hold ? c.hold(i) : i, v0 = c.one ? 0 : v, key = `${m},${v0},${i0}`;
      let n = got.get(key);
      if (n === undefined) {
        const p = crop(c.pic ? c.pic(i0, side) : show(c.draw(i0, v0), v0)), s = `${p.w},${p.x},${p.y},${Buffer.from(p.d).toString('latin1')}`;
        n = had.get(s);
        if (n === undefined) { n = pics.length; had.set(s, n); pics.push(p); by[m] = (by[m] ?? 0) + p.w * p.h; }
        got.set(key, n);
      }
      at.push(s, l, i, n);
    }
  });
  const left = pics.map((_, i) => i).sort((a, b) => pics[b].h - pics[a].h || pics[b].w - pics[a].w);
  const frames: number[][] = [], sheets: string[] = [], parts: unknown[] = [], partOf = new Map<string, number>();
  let sheet = new Uint8Array(SHEET * SHEET), x = 0, y = 0, row = 0, mem = 0, disk = 0;
  const close = (): void => { const h = y + row; if (!h) return; const f = `${name}-${sheets.length}.png`, b = grey(SHEET, h, sheet); fs.writeFileSync(path.join(dir, f), b); sheets.push(f); mem += SHEET * h; disk += b.length; sheet = new Uint8Array(SHEET * SHEET); x = y = row = 0; };
  while (left.length) {
    let i = left.findIndex((n) => x + pics[n].w <= SHEET && (row === 0 || pics[n].h <= row));
    if (i < 0) { y += row; x = 0; row = 0; i = 0; }
    const n = left[i], p = pics[n];
    if (row === 0) { if (y + p.h > SHEET) { close(); continue; } row = p.h; }
    for (let q = 0; q < p.h; q++) sheet.set(p.d.subarray(q * p.w, (q + 1) * p.w), (y + q) * SHEET + x);
    // (the game's pixel is two of the picture's)
    const lights = p.shines.map((e) => ({ x: (e.x - p.x) / 2, y: (e.y - p.y) / 2, r: Math.round(e.r * 4) / 4, color: e.color, a: Math.round(e.a * 100) / 100 }));
    const part = { ax: -p.x / 2, ay: -p.y / 2, density: 2, ...(lights.length ? { lights } : {}) }, key = JSON.stringify(part);
    let pn = partOf.get(key);
    if (pn === undefined) { pn = parts.length; partOf.set(key, pn); parts.push(part); }
    frames[n] = [sheets.length, x, y, p.w, p.h, pn];
    x += p.w; left.splice(i, 1);
  }
  close();
  const js = JSON.stringify({ figure: name, frames, parts, lens: Array.from({ length: SIDED[k] }, () => names.map((m) => clips[m].frames)), at, sheets });
  fs.writeFileSync(path.join(dir, `${name}.json`), js);
  LOOKS[k].forEach((P, i) => fs.writeFileSync(path.join(dir, `pal_${k}_${i}.png`), encodePng(P.length, 1, Buffer.from(P.flatMap((c) => [...c])))));
  console.log(`${name}: ${pics.length} pictures, ${sheets.length} sheets, ${(mem / 1048576).toFixed(2)} MB held, ${((disk + js.length) / 1048576).toFixed(2)} MB on disk, ${((Date.now() - t0) / 1000).toFixed(0)} s;`, Object.entries(by).map(([m, b]) => `${m} ${(b / 1024).toFixed(0)}k`).join(', '));
}
const lists = (): void => fs.writeFileSync(path.join(dir, 'lists.json'), JSON.stringify(Object.fromEntries(Object.keys(ALL).map((k) => [`two_${k}`, { sides: SIDED[k], lists: Object.keys(ALL[k]).map((m) => ({ name: m, fps: ALL[k][m].fps })) }]))));
if (who === 'lists') lists();
else if (who) bake(who);
else {
  lists();
  for (const k of Object.keys(ALL)) spawn('node', ['--import', 'tsx', 'tools/godot_bake_mountain2.ts', k], { stdio: 'inherit' });
}
