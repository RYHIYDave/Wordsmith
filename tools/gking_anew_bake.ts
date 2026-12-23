// THE KING PAINTED ANEW, BAKED FOR GODOT (src/art/gking_anew.ts, _moves.ts):
//   npx tsx tools/gking_anew_bake.ts        all of him; `figs=0,1,2` (0 the Hush on his back, 1 he alone, 2 the Hush alone): only those
// Makes godot/assets/monsters/gking_anew.json, gking_anew_1.json, gking_anew_2.json and their sheets, figures as baked_figure.gd reads one, held a move and a side
// at a time (`groups`), ONE BYTE A DOT: each a place in their one list of colours (gking_anew_ink.png, 256 by 1; godot/scripts/gking_anew.gd has the shader).
// Several numbers of a list may name one picture (moves.ts shownAs): slow stretches are painted at 15 a second.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { KEEPS, paintHush, paintKa } from '../src/art/gking_anew';
import type { Slow } from '../src/art/gking_anew_moves';
import { HU_LISTS, HU_MOVES, KA_LISTS, KA_MOVES, frameOf, hushFrame, shownAs } from '../src/art/gking_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
const NAMES = ['gking_anew', 'gking_anew_1', 'gking_anew_2'], LISTS: readonly (readonly string[])[] = [KA_LISTS, KA_LISTS.slice(0, 8), HU_LISTS];
const move = (fig: number, l: string): { n: number; fps: number; slow?: Slow } => (fig === 2 ? HU_MOVES[l] : KA_MOVES[l]);
// (these three he begins square to the hall, act3/gking.gd square_of, and does not turn in: seen from four sides only)
const SQUARE = ['decree', 'weight', 'curtains'], seen = (fig: number, l: string, side: number): boolean => fig === 2 || !SQUARE.includes(l) || [0, 1, 3, 5].includes(side);
interface Meta { fig: number; side: number; li: number; i: number; w: number; h: number; ax: number; ay: number; at: number }
if (arg('worker')) {
  // --- one side of one figure painted, its pictures cut to size, into one file
  const [f, s, out] = (arg('worker') as string).split('|'), fig = Number(f), side = Number(s), view = EIGHT_VIEW[ORDER[side]];
  const metas: Meta[] = [], bufs: Buffer[] = [];
  let at = 0;
  LISTS[fig].forEach((list, li) => {
    if (!seen(fig, list, side)) return;
    const m = move(fig, list);
    for (let i = 0; i < m.n; i++) {
      if (shownAs(m, i) !== i) continue;
      const hf = fig === 2 ? hushFrame(list, i) : null, p = hf ? paintHush(hf.h, hf.t, view) : paintKa(frameOf(KA_MOVES[list], i, fig === 0), view);
      const { w: W, h: H, d } = p.px;
      let x0 = W, x1 = -1, y0 = H, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < 0) { x0 = p.ax; x1 = x0; y0 = p.ay; y1 = y0; }
      if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) console.log(`CUT by its canvas: ${NAMES[fig]} ${ORDER[side]} ${list} ${i}`);
      const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
      for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
      metas.push({ fig, side, li, i, w, h, ax: p.ax - x0, ay: p.ay - y0, at });
      bufs.push(b);
      at += b.length;
    }
  });
  writeFileSync(`${out}.bin`, Buffer.concat(bufs));
  writeFileSync(`${out}.json`, JSON.stringify(metas));
  process.exit(0);
}

const t0 = performance.now(), figs = (arg('figs') ?? '0,1,2').split(',').map(Number), dir = 'godot/assets/monsters';
const tmp = mkdtempSync(path.join(tmpdir(), 'ka-'));
const queue = figs.flatMap((f) => ORDER.map((_, s) => [f, s] as const));
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let j = queue.shift(); j; j = queue.shift()) {
    const [f, s] = j;
    await new Promise<void>((ok, no) => {
      const c = spawn(process.execPath, ['--import', 'tsx', process.argv[1], `worker=${f}|${s}|${path.join(tmp, `${f}-${s}`)}`], { stdio: 'inherit' });
      c.on('exit', (code) => (code ? no(new Error(`${f} ${s}: ${code}`)) : ok()));
    });
    console.log(`${NAMES[f]} ${ORDER[s]} painted, ${Math.round((performance.now() - t0) / 1000)} s`);
  }
}));
// --- their list of colours (one for the three: it is kept as it stands when only some are baked, and only added to)
const got = figs.flatMap((f) => ORDER.map((_, s) => ({ f, s, m: JSON.parse(readFileSync(path.join(tmp, `${f}-${s}.json`), 'utf8')) as Meta[], b: readFileSync(path.join(tmp, `${f}-${s}.bin`)) })));
const u32 = (b: Buffer): Uint32Array => new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
const count = new Map<number, number>();
for (const g of got) { const v = u32(g.b); for (let i = 0; i < v.length; i++) if (v[i] >>> 24) count.set(v[i], (count.get(v[i]) ?? 0) + 1); }
const cols = [...count].sort((a, b) => b[1] - a[1]).map(([c]) => c), inkFile = path.join(tmpdir(), 'gking_anew_ink.json');
let INK: number[] = figs.length < 3 && existsSync(inkFile) ? (JSON.parse(readFileSync(inkFile, 'utf8')) as number[]) : [];
for (const c of cols) if (INK.length < 255 && !INK.includes(c)) INK.push(c);
writeFileSync(inkFile, JSON.stringify(INK));
const near = new Map<number, number>();
const dist = (a: number, b: number): number => ((a & 255) - (b & 255)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 * 1.4 + (((a >> 16) & 255) - ((b >> 16) & 255)) ** 2 + ((a >>> 24) - (b >>> 24)) ** 2 * 4;
INK.forEach((c, i) => near.set(c, i + 1));
for (const c of cols) if (!near.has(c)) near.set(c, INK.reduce((p, q, i) => (dist(c, q) < dist(c, INK[p]) ? i : p), 0) + 1);
// --- the sheets: a side's quiet lists together, each of its moves by itself
let mem = 0, disk = 0, pics = 0, nsheets = 0;
const fight: number[] = [];
for (const f of figs) {
  const NAME = NAMES[f];
  for (const q of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png`).test(q)) rmSync(path.join(dir, q));
  const QUIET = f === 2 ? ['idle', 'wrap'] : ['idle', 'walk', 'reel'];
  const frames: number[][] = [], parts: unknown[] = [], at: number[] = [], sheets: string[] = [], groups: Record<string, number[]> = {}, partOf = new Map<string, number>();
  for (const g of got.filter((q) => q.f === f)) {
    const v = u32(g.b), num = new Map<string, number>(), rest = LISTS[f].filter((l) => !QUIET.includes(l) && seen(f, l, g.s)).map((l) => [l]);
    for (const heap of [QUIET, ...rest]) {
      const ms = g.m.filter((m) => heap.includes(LISTS[f][m.li])).sort((a, b) => b.h - a.h || a.at - b.at), area = ms.reduce((q, m) => q + (m.w + 1) * (m.h + 1), 0);
      // (rows of like heights; of several widths the one that wastes least)
      let best: { w: number; h: number; pos: number[][] } | null = null;
      for (let w = Math.max(ms.reduce((q, m) => Math.max(q, m.w), 0), Math.ceil(Math.sqrt(area) * 0.6)); w <= Math.min(4096, Math.sqrt(area) * 1.9 + 300); w += 8) {
        let x = 0, y = 0, row = 0;
        const pos = ms.map((m) => { if (x + m.w > w) { x = 0; y += row + 1; row = 0; } const q = [x, y]; x += m.w + 1; row = Math.max(row, m.h); return q; }), h = y + row;
        if (h <= 4096 && (!best || w * h < best.w * best.h)) best = { w, h, pos };
      }
      if (!best) throw new Error(`no room: ${NAME} ${heap}`);
      const d = new Uint8Array(best.w * best.h), n = sheets.length;
      ms.forEach((m, k) => {
        const [X, Y] = best!.pos[k];
        for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const c = v[m.at / 4 + y * m.w + x]; if (c >>> 24) d[(Y + y) * best!.w + X + x] = near.get(c)!; }
        const part = { w: m.w / 2, h: m.h / 2, ax: m.ax / 2, ay: m.ay / 2, density: 2, lights: [] }, key = JSON.stringify(part);
        if (!partOf.has(key)) { partOf.set(key, parts.length); parts.push(part); }
        num.set(`${m.li}:${m.i}`, frames.length);
        frames.push([n, X, Y, m.w, m.h, partOf.get(key)!]);
      });
      const png = encodeGrey(best.w, best.h, d);
      sheets.push(`${NAME}-${n}.png`);
      writeFileSync(path.join(dir, `${NAME}-${n}.png`), png);
      for (const l of heap) (groups[`${g.s}:${LISTS[f].indexOf(l)}`] ??= []).push(n);
      mem += best.w * best.h; disk += png.length; fight.push(best.w * best.h);
      pics += ms.length;
    }
    LISTS[f].forEach((l, li) => { if (!seen(f, l, g.s)) return; const m = move(f, l); for (let i = 0; i < m.n; i++) at.push(g.s, li, i, num.get(`${li}:${shownAs(m, i)}`)!); });
  }
  nsheets += sheets.length;
  const js = JSON.stringify({ mark: 'anew', figure: NAME, sheets, frames, parts, lens: ORDER.map((_, s) => LISTS[f].map((l) => (seen(f, l, s) ? move(f, l).n : 0))), at, groups });
  disk += js.length;
  writeFileSync(path.join(dir, `${NAME}.json`), js);
}
// (its second row: how much of each keeps its light whatever the room does)
const ink = new Uint8Array(256 * 2 * 4);
INK.forEach((c, i) => { ink[(i + 1) * 4] = c & 255; ink[(i + 1) * 4 + 1] = (c >> 8) & 255; ink[(i + 1) * 4 + 2] = (c >> 16) & 255; ink[(i + 1) * 4 + 3] = c >>> 24; });
INK.forEach((c, i) => { const q = KEEPS.find(([k]) => k[0] === (c & 255) && k[1] === ((c >> 8) & 255) && k[2] === ((c >> 16) & 255)), o = (256 + i + 1) * 4; ink[o] = Math.round((q?.[1] ?? 0) * 255); ink[o + 3] = 255; });
writeFileSync(path.join(dir, 'gking_anew_ink.png'), encodePng(256, 2, Buffer.from(ink)));
writeFileSync(path.join(dir, 'gking_anew_lists.json'), JSON.stringify(Object.fromEntries(NAMES.map((n, f) => [n, { sides: 8, lists: LISTS[f].map((l) => ({ name: l, fps: move(f, l).fps })) }]))));
rmSync(tmp, { recursive: true });
console.log(`${pics} pictures, ${nsheets} sheets, ${cols.length} colours; ${(mem / 1e6).toFixed(1)} MB in memory if all were held, the largest sheet ${(Math.max(...fight) / 1e6).toFixed(2)}; ${(disk / 1e6).toFixed(1)} MB on disk; ${Math.round((performance.now() - t0) / 1000)} s`);
