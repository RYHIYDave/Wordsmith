// THE QUARRY GOLEM DONE RIGHT BAKED FOR THE GAME (behind --golemright=1, off): godot/assets/golem_right/two_rgolem.json, its sheets, what he throws and leaves
// (two_m_rgolem), his looks (pal_*), lists.json. As tools/godot_bake_mountain2.ts does it, one byte a dot; four true sides, each painted in a process of its own.
//   node --import tsx tools/golem_right_bake.ts
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { LOOKS, UNLIT, show } from '../src/art/golem_right';
import { GOLEM, M_GOLEM } from '../src/art/golem_right_poses';
import type { Clip } from '../src/art/golem_right_poses';
import type { Shown } from '../src/art/mountain_solid';
import { encodePng } from './png.mjs';

/** (the game's order of a figure's four sides, among the eight: mountain2_all.ts FOUR) */
const FOUR = [0, 1, 3, 5], dir = path.resolve('godot/assets/golem_right'), SETS: Record<string, Record<string, Clip>> = { rgolem: GOLEM, m_rgolem: M_GOLEM }, [mode, tmp, side] = process.argv.slice(2);
const crop = (p: Shown): Shown => {
  let x0 = p.w, y0 = p.h, x1 = -1, y1 = -1;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[y * p.w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) return { w: 1, h: 1, x: 0, y: 0, d: new Uint8Array(1), shines: [] };
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) d.set(p.d.subarray((y0 + y) * p.w + x0, (y0 + y) * p.w + x0 + w), y * w);
  return { w, h, x: p.x + x0, y: p.y + y0, d, shines: p.shines };
};
const heldAt = (c: Clip, f: number): number => (c.hold ? Math.min(c.frames - 1, c.hold(f)) : f);
if (mode === 'side') {
  const s = Number(side), out: Record<string, unknown> = {};
  for (const [k, clips] of Object.entries(SETS)) for (const [l, c] of Object.entries(clips)) { if (c.one && s) continue; for (const f of new Set(Array.from({ length: c.frames }, (_, i) => heldAt(c, i)))) { const p = crop(show(c.draw(f, FOUR[s]), FOUR[s])); out[`${k},${l},${f}`] = { ...p, d: Buffer.from(p.d).toString('base64') }; } }
  fs.writeFileSync(`${tmp}/${s}.json`, JSON.stringify(out));
} else {
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'golem-')), t0 = Date.now();
  await Promise.all([0, 1, 2, 3].map((s) => new Promise<void>((ok, no) => spawn('node', ['--import', 'tsx', 'tools/golem_right_bake.ts', 'side', T, String(s)], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`side ${s}: ${c}`)) : ok())))));
  const drawn = [0, 1, 2, 3].map((s) => JSON.parse(fs.readFileSync(`${T}/${s}.json`, 'utf8')) as Record<string, Omit<Shown, 'd'> & { d: string }>);
  fs.mkdirSync(dir, { recursive: true });
  for (const k of Object.keys(SETS)) pack(k, drawn);
  fs.writeFileSync(path.join(dir, 'lists.json'), JSON.stringify(Object.fromEntries(Object.entries(SETS).map(([k, c]) => [`two_${k}`, { sides: 4, lists: Object.keys(c).map((m) => ({ name: m, fps: c[m].fps })) }]))));
  LOOKS.forEach((P, i) => fs.writeFileSync(path.join(dir, `pal_rgolem_${i}.png`), encodePng(P.length, 1, Buffer.from(P.flatMap((c) => [...c])))));
  fs.writeFileSync(path.join(dir, 'pal_m_rgolem_0.png'), encodePng(LOOKS[0].length, 1, Buffer.from(LOOKS[0].flatMap((c) => [...c]))));
  // (what he leaves lying in the shade: its list without the shade it throws)
  fs.writeFileSync(path.join(dir, 'pal_m_rgolem_1.png'), encodePng(UNLIT.length, 1, Buffer.from(UNLIT.flatMap((c) => [...c]))));
  console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
function grey(w: number, h: number, d: Uint8Array): Buffer {
  const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const chunk = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); let c = 0xffffffff; for (let i = 4; i < 8 + b.length; i++) c = CRC[(c ^ o[i]) & 255] ^ (c >>> 8); o.writeUInt32BE((c ^ 0xffffffff) >>> 0, 8 + b.length); return o; };
  const raw = Buffer.alloc((w + 1) * h), H = Buffer.alloc(13);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w, w).copy(raw, y * (w + 1) + 1);
  H.writeUInt32BE(w, 0); H.writeUInt32BE(h, 4); H[8] = 8;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', H), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
function pack(k: string, drawn: Record<string, Omit<Shown, 'd'> & { d: string }>[]): void {
  const SHEET = 1024, name = `two_${k}`, clips = SETS[k], names = Object.keys(clips), pics: Shown[] = [], had = new Map<string, number>(), at: number[] = [], by: Record<string, number> = {};
  for (const f of fs.readdirSync(dir)) if (new RegExp(`^${name}-\\d+\\.png$`).test(f)) fs.rmSync(path.join(dir, f));
  names.forEach((m, l) => { const c = clips[m]; for (let s = 0; s < 4; s++) for (let i = 0; i < c.frames; i++) { const q = drawn[c.one ? 0 : s][`${k},${m},${heldAt(c, i)}`], key = `${q.w},${q.x},${q.y},${JSON.stringify(q.shines)},${q.d}`; let n = had.get(key); if (n === undefined) { n = pics.length; had.set(key, n); pics.push({ ...q, d: new Uint8Array(Buffer.from(q.d, 'base64')) }); by[m] = (by[m] ?? 0) + q.w * q.h; } at.push(s, l, i, n); } });
  const left = pics.map((_, i) => i).sort((a, b) => pics[b].h - pics[a].h || pics[b].w - pics[a].w), frames: number[][] = [], sheets: string[] = [], parts: unknown[] = [], partOf = new Map<string, number>();
  let sheet = new Uint8Array(SHEET * SHEET), x = 0, y = 0, row = 0, mem = 0, disk = 0;
  const close = (): void => { const h = y + row; if (!h) return; const f = `${name}-${sheets.length}.png`, b = grey(SHEET, h, sheet); fs.writeFileSync(path.join(dir, f), b); sheets.push(f); mem += SHEET * h; disk += b.length; sheet = new Uint8Array(SHEET * SHEET); x = y = row = 0; };
  while (left.length) {
    let i = left.findIndex((n) => x + pics[n].w <= SHEET && (row === 0 || pics[n].h <= row));
    if (i < 0) { y += row; x = 0; row = 0; i = 0; }
    const n = left[i], p = pics[n];
    if (row === 0) { if (y + p.h > SHEET) { close(); continue; } row = p.h; }
    for (let q = 0; q < p.h; q++) sheet.set(p.d.subarray(q * p.w, (q + 1) * p.w), (y + q) * SHEET + x);
    const lights = p.shines.map((e) => ({ x: (e.x - p.x) / 2, y: (e.y - p.y) / 2, r: Math.round(e.r * 4) / 4, color: e.color, a: Math.round(e.a * 100) / 100 })), part = { ax: -p.x / 2, ay: -p.y / 2, density: 2, ...(lights.length ? { lights } : {}) }, key = JSON.stringify(part);
    let pn = partOf.get(key);
    if (pn === undefined) { pn = parts.length; partOf.set(key, pn); parts.push(part); }
    frames[n] = [sheets.length, x, y, p.w, p.h, pn];
    x += p.w; left.splice(i, 1);
  }
  close();
  const js = JSON.stringify({ figure: name, frames, parts, lens: Array.from({ length: 4 }, () => names.map((m) => clips[m].frames)), at, sheets });
  fs.writeFileSync(path.join(dir, `${name}.json`), js);
  console.log(`${name}: ${pics.length} pictures, ${sheets.length} sheets, ${(mem / 1048576).toFixed(2)} MB held, ${((disk + js.length) / 1048576).toFixed(2)} MB on disk;`, Object.entries(by).map(([m, b]) => `${m} ${(b / 1024).toFixed(0)}k`).join(', '));
}
