// THE WARDEN WEARS THE PRISON, BAKED FOR GODOT (src/art/warden_prison.ts, _moves.ts):
//   npx tsx tools/warden_prison_bake.ts            all of him; `lists=slam` or `sides=front` only for a look (the rest as it stands is lost)
// Makes godot/assets/monsters/warden_anew.json and its sheets, a figure as baked_figure.gd reads one, held a move and a side at a time (`groups`),
// ONE BYTE A DOT: each a place in his list of colours (warden_anew_ink.png, 256 by 1). As tools/fleshmancer_anew_bake.ts does it.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Px } from '../src/engine/px';
import { WD_CANVAS, WD_TURN } from '../src/art/warden2_sculpt';
import { paintPrison } from '../src/art/warden_prison';
import { PRISON_STAND } from '../src/art/warden_prison_poses';
import { WP_LISTS as LISTS, WP_MOVES as MOVES, seenFrom } from '../src/art/warden_prison_moves';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
const lists = arg('lists')?.split(',') ?? [...LISTS];
const sides = arg('sides')?.split(',') ?? [...ORDER];

interface Meta { list: string; i: number; w: number; h: number; ax: number; ay: number; at: number; lights: unknown[] }
if (arg('worker')) {
  // --- one side's lists painted, their pictures cut to size, into one file
  const [side, out] = (arg('worker') as string).split('|');
  const metas: Meta[] = [], bufs: Buffer[] = [], C = WD_CANVAS;
  let at = 0;
  for (const list of lists) {
    const m = MOVES[list];
    // (at his end he has a cell of one of the hall's two far walls at his back: seen from those two sides only)
    if (['fled', 'haul', 'end'].includes(list) && side !== 'front' && side !== 'frontL') continue;
    for (let i = 0; i < m.n; i++) {
      const was = m.hold && m.hold(i) !== i ? metas.find((q) => q.list === list && q.i === m.hold!(i)) : undefined;
      if (was) { metas.push({ ...was, i }); continue; }
      const p = paintPrison(seenFrom(m.at[i], side), PRISON_STAND, WD_TURN[side], C), { w: W, h: H, d } = p.px;
      let x0 = W, x1 = -1, y0 = H, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) console.log(`CUT by its canvas: ${side} ${list} ${i}`);
      const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
      for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
      // (the one light he goes about with)
      const [lx, ly] = p.at(p.lamp), r2 = (v: number): number => Math.round(v * 50) / 100;
      metas.push({ list, i, w, h, ax: C.ax - x0, ay: C.ay - y0, at, lights: [{ x: r2(lx - x0), y: r2(ly - y0), r: 26, color: '#ffb050', a: 0.16 }, { x: r2(lx - x0), y: r2(ly - y0), r: 9, color: '#ffd890', a: 0.2 }] });
      bufs.push(b);
      at += b.length;
    }
  }
  writeFileSync(`${out}.bin`, Buffer.concat(bufs));
  writeFileSync(`${out}.json`, JSON.stringify(metas));
  process.exit(0);
}

const t0 = performance.now();
const tmp = mkdtempSync(path.join(tmpdir(), 'wa-'));
const queue = [...sides];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let s = queue.shift(); s; s = queue.shift()) {
    const side = s;
    await new Promise<void>((ok, no) => {
      const c = spawn(process.execPath, ['--import', 'tsx', process.argv[1], `worker=${side}|${path.join(tmp, side)}`, `lists=${lists.join(',')}`], { stdio: 'inherit' });
      c.on('exit', (code) => (code ? no(new Error(`${side}: ${code}`)) : ok()));
    });
    console.log(`${side} painted, ${Math.round((performance.now() - t0) / 1000)} s`);
  }
}));
// --- his list of colours
const got = sides.map((s) => ({ s, m: JSON.parse(readFileSync(path.join(tmp, `${s}.json`), 'utf8')) as Meta[], b: readFileSync(path.join(tmp, `${s}.bin`)) }));
const count = new Map<number, number>();
for (const g of got) {
  const v = new Uint32Array(g.b.buffer.slice(g.b.byteOffset, g.b.byteOffset + g.b.length));
  let last = -1, n = 0;
  for (let i = 0; i < v.length; i++) { if (v[i] === last) { n++; continue; } if (n) count.set(last, (count.get(last) ?? 0) + n); last = v[i]; n = 1; }
  if (n) count.set(last, (count.get(last) ?? 0) + n);
}
const clear = (c: number): boolean => c >>> 24 === 0;
const cols = [...count].filter(([c]) => !clear(c)).sort((a, b) => b[1] - a[1]).map(([c]) => c);
const INK = cols.slice(0, 255);
const near = new Map<number, number>();
const dist = (a: number, b: number): number => ((a & 255) - (b & 255)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 * 1.4 + (((a >> 16) & 255) - ((b >> 16) & 255)) ** 2 + ((a >>> 24) - (b >>> 24)) ** 2 * 4;
INK.forEach((c, i) => near.set(c, i + 1));
for (const c of cols.slice(255)) near.set(c, INK.reduce((p, q, i) => (dist(c, q) < dist(c, INK[p]) ? i : p), 0) + 1);
// --- the sheets: a side's quiet lists together, each of its moves by itself
const dir = 'godot/assets/monsters', NAME = 'warden_anew';
for (const f of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png`).test(f)) rmSync(path.join(dir, f));
const QUIET = ['idle', 'walk'];
const frames: number[][] = [], parts: unknown[] = [], at: number[] = [], sheets: string[] = [], groups: Record<string, number[]> = {};
const lens = ORDER.map(() => LISTS.map(() => 0));
let mem = 0, disk = 0;
const partOf = new Map<string, number>();
for (const g of got) {
  const si = ORDER.indexOf(g.s as 'front'), v = new Uint32Array(g.b.buffer.slice(g.b.byteOffset, g.b.byteOffset + g.b.length));
  const heaps = [QUIET.filter((l) => lists.includes(l)), ...lists.filter((l) => !QUIET.includes(l)).map((l) => [l])].filter((h) => h.length).filter((h) => g.m.some((m) => h.includes(m.list)));
  for (const heap of heaps) {
    const ms = g.m.filter((m) => heap.includes(m.list)).sort((a, b) => b.h - a.h || a.at - b.at || a.i - b.i);
    // (a picture held for two is laid once)
    const one = ms.filter((m, k) => !k || ms[k - 1].at !== m.at);
    const area = one.reduce((q, m) => q + (m.w + 1) * (m.h + 1), 0);
    // (rows of like heights; of several widths the one that wastes least)
    let best: { w: number; h: number; pos: number[][] } | null = null;
    for (let w = Math.ceil(Math.sqrt(area) * 0.8); w <= Math.min(2048, Math.sqrt(area) * 1.6 + 200); w += 16) {
      let x = 0, y = 0, row = 0;
      const pos = one.map((m) => { if (x + m.w > w) { x = 0; y += row + 1; row = 0; } const q = [x, y]; x += m.w + 1; row = Math.max(row, m.h); return q; });
      const h = y + row;
      if (h <= 2048 && (!best || w * h < best.w * best.h)) best = { w, h, pos };
    }
    if (!best) throw new Error(`no room: ${g.s} ${heap}`);
    const d = new Uint8Array(best.w * best.h), n = sheets.length;
    const no = new Map<number, number>();
    ms.forEach((m) => {
      const li = LISTS.indexOf(m.list);
      lens[si][li] = Math.max(lens[si][li], m.i + 1);
      const had = no.get(m.at);
      if (had !== undefined) { at.push(si, li, m.i, had); return; }
      const [X, Y] = best!.pos[no.size];
      no.set(m.at, frames.length);
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const c = v[m.at / 4 + y * m.w + x]; if (!clear(c)) d[(Y + y) * best!.w + X + x] = near.get(c)!; }
      const part = { w: m.w / 2, h: m.h / 2, ax: m.ax / 2, ay: m.ay / 2, density: 2, lights: m.lights }, key = JSON.stringify(part);
      if (!partOf.has(key)) { partOf.set(key, parts.length); parts.push(part); }
      at.push(si, li, m.i, frames.length);
      frames.push([n, X, Y, m.w, m.h, partOf.get(key)!]);
    });
    const png = encodeGrey(best.w, best.h, d);
    sheets.push(`${NAME}-${n}.png`);
    writeFileSync(path.join(dir, `${NAME}-${n}.png`), png);
    for (const l of heap) (groups[`${si}:${LISTS.indexOf(l)}`] ??= []).push(n);
    mem += best.w * best.h; disk += png.length;
  }
}
writeFileSync(path.join(dir, `${NAME}.json`), JSON.stringify({ mark: 'anew', figure: NAME, sheets, frames, parts, lens, at, groups }));
const ink = new Uint8Array(256 * 4);
INK.forEach((c, i) => { ink[(i + 1) * 4] = c & 255; ink[(i + 1) * 4 + 1] = (c >> 8) & 255; ink[(i + 1) * 4 + 2] = (c >> 16) & 255; ink[(i + 1) * 4 + 3] = c >>> 24; });
writeFileSync(path.join(dir, `${NAME}_ink.png`), encodePng(256, 1, Buffer.from(ink)));
// --- his lists' names and paces, beside every monster's own
const listsFile = path.join(dir, 'lists.json'), info = readFileSync(listsFile, 'utf8'), all = JSON.parse(info);
const mine = { sides: 8, lists: LISTS.map((l) => ({ name: l, fps: MOVES[l].fps })) };
if (JSON.stringify(all[NAME]) !== JSON.stringify(mine)) { all[NAME] = mine; writeFileSync(path.join(dir, `${NAME}_lists.json`), JSON.stringify({ [NAME]: mine })); }
rmSync(tmp, { recursive: true });
console.log(`${frames.length} pictures, ${sheets.length} sheets, ${cols.length} colours; ${(mem / 1e6).toFixed(1)} MB in memory if all were held (a side: ${(mem / 8e6).toFixed(1)}), ${(disk / 1e6).toFixed(1)} MB on disk; ${Math.round((performance.now() - t0) / 1000)} s`);
