// THE PRINCE OF THE NEW FIGHT, BAKED FOR GODOT (src/art/prince_fight.ts), as tools/prince_anew_bake.ts bakes the one before him:
//   npx tsx tools/prince_fight_bake.ts            all of him; `lists=` or `sides=` only for a look; `out=` another folder. Then tools/prince_fight_glow.py: where his cloak is in each picture
// Makes godot/assets/monsters/prince_fight.json and its sheets, a move and a side at a time, one byte a dot; the places FIXED (158 and on) of his list of colours are
// his cloak (seven tones), its six rents, their edges, and his mask: godot/scripts/prince_fight_show.gd paints those as the fight has it.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { PF_LISTS as PA_LISTS, PF_MOVES as PA_MOVES, TIMES, bladePath, paintPf } from '../src/art/prince_fight';
import { MASK7 } from '../src/art/prince_anew';
import { edge } from '../src/art/kit';
import { ENEMY_RIM } from '../src/art/mkit';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
/** The first of the fixed places, and how a dot of kind `k`, tone `t` is told on the way there: a colour nobody has, its fourth 254. */
const FIXED = 158;
const told = (k: number, t: number): number[] => [k, t, 77, 254];
const RIM = [1, 3, 5].map((k) => parseInt(ENEMY_RIM.slice(k, k + 2), 16));
const lists = arg('lists')?.split(',') ?? [...PA_LISTS];
const sides = arg('sides')?.split(',') ?? [...ORDER];

interface Meta { list: string; i: number; w: number; h: number; ax: number; ay: number; at: number; lights: unknown[] }
if (arg('worker')) {
  // --- one side's lists painted, their pictures cut to size, into one file
  const [side, out] = (arg('worker') as string).split('|');
  const metas: Meta[] = [], bufs: Buffer[] = [];
  let at = 0;
  for (const list of lists) {
    const m = PA_MOVES[list];
    for (let i = 0; i < m.n; i++) {
      const p = paintPf(list, i, side as 'front');
      edge(p.px, ENEMY_RIM);
      const late: number[][] = [];
      const { w: W, h: H, d } = p.px;
      // (the thin edge round him goes with the cloth it goes round: beside a rent it is that rent's own)
      for (let k = W + 1; k < W * H - W - 1; k++) if (!p.kind[k] && d[k * 4 + 3] && d[k * 4] === RIM[0] && d[k * 4 + 1] === RIM[1] && d[k * 4 + 2] === RIM[2]) { let of = 0, other = false; for (const q of [k - 1, k + 1, k - W, k + W]) if (d[q * 4 + 3] && !(d[q * 4] === RIM[0] && d[q * 4 + 1] === RIM[1] && d[q * 4 + 2] === RIM[2])) { if (p.kind[q] >= 2 && p.kind[q] <= 7) of = p.kind[q]; else other = true; } if (of && !other) { late.push([k, of]); } }
      for (const [k, of] of late) { p.kind[k] = of; p.tone[k] = 0; }
      for (let k = 0; k < W * H; k++) if (p.kind[k] && d[k * 4 + 3]) d.set(told(p.kind[k], p.tone[k]), k * 4);
      let x0 = W, x1 = -1, y0 = H, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < 0) { x0 = p.ax; x1 = x0; y0 = p.ay; y1 = y0; }
      if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) console.log(`CUT by its canvas: ${side} ${list} ${i}`);
      const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
      for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
      const r2 = (v: number): number => Math.round(v * 5) / 10;
      metas.push({ list, i, w, h, ax: p.ax - x0, ay: p.ay - y0, at, lights: (p.mask ? [{ x: r2(p.mask[0] - x0), y: r2(p.mask[1] - y0), r: 13, color: '#ffc45a', a: 0.13 }] : []) });
      bufs.push(b);
      at += b.length;
    }
  }
  writeFileSync(`${out}.bin`, Buffer.concat(bufs));
  writeFileSync(`${out}.json`, JSON.stringify(metas));
  process.exit(0);
}

const t0 = performance.now();
const tmp = mkdtempSync(path.join(tmpdir(), 'pa-'));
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
const isTold = (c: number): boolean => c >>> 24 === 254;
const cols = [...count].filter(([c]) => !clear(c) && !isTold(c)).sort((a, b) => b[1] - a[1]).map(([c]) => c);
const INK = cols.slice(0, FIXED - 1);
const near = new Map<number, number>();
for (const [c] of count) if (isTold(c)) near.set(c, FIXED + ((c & 255) - 1) * 7 + ((c >> 8) & 255));
const dist = (a: number, b: number): number => ((a & 255) - (b & 255)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 * 1.4 + (((a >> 16) & 255) - ((b >> 16) & 255)) ** 2 + ((a >>> 24) - (b >>> 24)) ** 2 * 4;
INK.forEach((c, i) => near.set(c, i + 1));
for (const c of cols.slice(FIXED - 1)) near.set(c, INK.reduce((p, q, i) => (dist(c, q) < dist(c, INK[p]) ? i : p), 0) + 1);
// --- the sheets: a side's quiet lists together, each of its moves by itself
const dir = arg('out') ?? 'godot/assets/monsters', NAME = 'prince_fight';
for (const f of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png`).test(f)) rmSync(path.join(dir, f));
const QUIET = ['idle', 'walk'];
/** Lists taken in together, for one comes right after the other. */
const PAIRS = [['leap', 'toe', 'tip']];
const frames: number[][] = [], parts: unknown[] = [], at: number[] = [], sheets: string[] = [], groups: Record<string, number[]> = {};
const lens = ORDER.map(() => PA_LISTS.map(() => 0));
let mem = 0, disk = 0;
const partOf = new Map<string, number>();
for (const g of got) {
  const si = ORDER.indexOf(g.s as 'front'), v = new Uint32Array(g.b.buffer.slice(g.b.byteOffset, g.b.byteOffset + g.b.length));
  const heaps = [QUIET.filter((l) => lists.includes(l)), ...PAIRS.map((q) => q.filter((l) => lists.includes(l))), ...lists.filter((l) => !QUIET.includes(l) && !PAIRS.flat().includes(l)).map((l) => [l])].filter((h) => h.length);
  for (const heap of heaps) {
    const ms = g.m.filter((m) => heap.includes(m.list)).sort((a, b) => b.h - a.h || a.at - b.at);
    const area = ms.reduce((q, m) => q + (m.w + 1) * (m.h + 1), 0);
    // (rows of like heights; of several widths the one that wastes least)
    let best: { w: number; h: number; pos: number[][] } | null = null;
    for (let w = Math.ceil(Math.sqrt(area) * 0.8); w <= Math.min(2048, Math.sqrt(area) * 1.6 + 200); w += 16) {
      let x = 0, y = 0, row = 0;
      const pos = ms.map((m) => { if (x + m.w > w) { x = 0; y += row + 1; row = 0; } const q = [x, y]; x += m.w + 1; row = Math.max(row, m.h); return q; });
      const h = y + row;
      if (h <= 2048 && (!best || w * h < best.w * best.h)) best = { w, h, pos };
    }
    if (!best) throw new Error(`no room: ${g.s} ${heap}`);
    const d = new Uint8Array(best.w * best.h), n = sheets.length;
    ms.forEach((m, k) => {
      const [X, Y] = best!.pos[k];
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const c = v[m.at / 4 + y * m.w + x]; if (!clear(c)) d[(Y + y) * best!.w + X + x] = near.get(c)!; }
      const part = { w: m.w / 2, h: m.h / 2, ax: m.ax / 2, ay: m.ay / 2, density: 2, lights: m.lights }, key = JSON.stringify(part);
      if (!partOf.has(key)) { partOf.set(key, parts.length); parts.push(part); }
      const li = PA_LISTS.indexOf(m.list as 'idle');
      at.push(si, li, m.i, frames.length);
      frames.push([n, X, Y, m.w, m.h, partOf.get(key)!]);
      lens[si][li] = Math.max(lens[si][li], m.i + 1);
    });
    const png = encodeGrey(best.w, best.h, d);
    sheets.push(`${NAME}-${n}.png`);
    writeFileSync(path.join(dir, `${NAME}-${n}.png`), png);
    for (const l of heap) (groups[`${si}:${PA_LISTS.indexOf(l as 'idle')}`] ??= []).push(n);
    mem += best.w * best.h; disk += png.length;
  }
}
writeFileSync(path.join(dir, `${NAME}.json`), JSON.stringify({ mark: 'anew', figure: NAME, sheets, frames, parts, lens, at, groups, times: TIMES, blades: Object.fromEntries(lists.filter((l) => PA_MOVES[l].blade).map((l) => [l, ORDER.map((v) => bladePath(l, v))])) }));
/** (his cloak as his list of colours has it, for whoever shows him without his own shader: his likeness in the polished floor; the shader's own: prince_fight_show.gd EMBER, the second to the eighth) */
const COAL7 = ['4e0c1e', '7c1220', 'ac1a1e', 'd8321e', 'f45c26', 'ff8436', 'ffac4a'].map((h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)));
const ink = new Uint8Array(256 * 4);
INK.forEach((c, i) => { ink[(i + 1) * 4] = c & 255; ink[(i + 1) * 4 + 1] = (c >> 8) & 255; ink[(i + 1) * 4 + 2] = (c >> 16) & 255; ink[(i + 1) * 4 + 3] = c >>> 24; });
for (let k = 0; k < 14; k++) for (let i = 0; i < 7; i++) ink.set([...(k < 13 ? COAL7 : MASK7)[k > 0 && k < 7 ? Math.max(0, i - 1) : i], 255], (FIXED + k * 7 + i) * 4);
writeFileSync(path.join(dir, `${NAME}_ink.png`), encodePng(256, 1, Buffer.from(ink)));
// --- his lists' names and paces, beside every monster's own
writeFileSync(path.join(dir, `${NAME}_lists.json`), JSON.stringify({ [NAME]: { sides: 8, lists: PA_LISTS.map((l) => ({ name: l, fps: PA_MOVES[l].fps })) } }));
rmSync(tmp, { recursive: true });
console.log(`${frames.length} pictures, ${sheets.length} sheets, ${cols.length} colours; ${(mem / 1e6).toFixed(1)} MB in memory if all were held (a side: ${(mem / 8e6).toFixed(1)}), ${(disk / 1e6).toFixed(1)} MB on disk; ${Math.round((performance.now() - t0) / 1000)} s`);
