// THE CHAINED ONE'S NEW FIGHT, BAKED FOR GODOT (src/art/chained_fight_moves.ts):
//   node --import tsx tools/chained_fight_bake.ts && python3 tools/png_small.py godot/assets/monsters/chained_fight*.png
// Makes godot/assets/monsters/chained_fight0.json, 1, 2 and their sheets, read a side and a move at a time, one byte a dot, all by one list of colours (as
// tools/chained_anew_bake.ts, whose way this is); chained_fight_lists.json; and godot/scripts/chained_fight_marks.gd: where in each picture the game's own iron is held.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { paintCo } from '../src/art/chained_anew';
import type { Free } from '../src/art/chained_anew';
import type { CaMove } from '../src/art/chained_anew_moves';
import { BIG, SPIN, TURNED, cfFrame, cfMoves, marksOf } from '../src/art/chained_fight_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { viewOf } from '../src/art/skin';
import type { PaintView } from '../src/art/skin';
import { clean } from './chained_anew_clean';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';
const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const, PARTS = 4;
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
interface Meta { side: string; list: string; i: number; w: number; h: number; ax: number; ay: number; at: number; lights: unknown[] }
const big = new Set<string>();
/** A view seen BIG times as large. */
const seen = (view: string): PaintView => { if (!big.has(view)) { big.add(view); const v = viewOf(view as PaintView); for (const r of v.rows as unknown as number[][]) for (let i = 0; i < 3; i++) r[i] *= BIG; for (const r of v.back as unknown as number[][]) for (let i = 0; i < 3; i++) r[i] /= BIG; } return view as PaintView; };
if (arg('worker')) {
  const [fr, part, out] = (arg('worker') as string).split('|'), free = Number(fr) as Free, metas: Meta[] = [], bufs: Buffer[] = [], marks: Record<string, number[]> = {};
  let at = 0;
  // (each list whole in one hand; the longest dealt out first)
  const all = [...cfMoves(free)].sort((a, b) => b.n - a.n).filter((_, k) => { const q = k % (2 * PARTS); return (q < PARTS ? q : 2 * PARTS - 1 - q) === Number(part); });
  for (const m of all) for (let i = 0; i < m.n; i++) {
    const g = cfFrame(free, m, i);
    (marks[m.list] ??= []).push(...marksOf(g));
    if (m.as && m.as(i) !== i) continue;
    for (const side of ORDER) {
      const p = paintCo(g, seen(SPIN.includes(m.list) ? `turn${TURNED[side] + 11.25 * i}` : EIGHT_VIEW[side])), { w: W, h: H, d } = p.px;
      let x0 = W, x1 = -1, y0 = H, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) console.log(`CUT by its canvas: ${free} ${side} ${m.list} ${i}`);
      clean(p.px);
      const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4), L: unknown[] = [];
      for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
      if (p.eyes > 0.1) L.push({ x: Math.round((p.marks.eyeL[0] + p.marks.eyeR[0]) / 4 - x0 / 2), y: Math.round((p.marks.eyeL[1] + p.marks.eyeR[1]) / 4 - y0 / 2), r: Math.round(4 + 2 * Math.min(2, p.eyes)), color: '#ff4f8a', a: Math.round((0.32 + 0.24 * Math.min(2, p.eyes)) * 20) / 20 });
      for (const q of p.hot) if (q.k > 0.3) L.push({ x: Math.round((q.at[0] - x0) / 2), y: Math.round((q.at[1] - y0) / 2), r: Math.round(5 + 8 * q.k), color: '#ff7a48', a: Math.round(0.26 * q.k * 20) / 20 });
      metas.push({ side, list: m.list, i, w, h, ax: p.ax - x0, ay: p.ay - y0, at, lights: L });
      bufs.push(b); at += b.length;
    }
  }
  writeFileSync(`${out}.bin`, Buffer.concat(bufs)); writeFileSync(`${out}.json`, JSON.stringify({ metas, marks }));
  process.exit(0);
}
const shownAt = (m: CaMove, i: number): number => { let r = i; while (m.as && m.as(r) !== r) r = m.as(r); return r; };
const t0 = performance.now(), secs = (): number => Math.round((performance.now() - t0) / 1000), frees = [0, 1, 2] as Free[];
const tmp = mkdtempSync(path.join(tmpdir(), 'cf-')), jobs = frees.flatMap((f) => Array.from({ length: PARTS }, (_, k) => `${f}|${k}`)), queue = [...jobs];
await Promise.all(Array.from({ length: 4 }, async () => { for (let q = queue.shift(); q; q = queue.shift()) { const job = q; await new Promise<void>((ok, no) => { const c = spawn(process.execPath, ['--import', 'tsx', process.argv[1], `worker=${job}|${path.join(tmp, job.replace('|', '-'))}`], { stdio: 'inherit' }); c.on('exit', (e) => (e ? no(new Error(`${job}: ${e}`)) : ok())); }); } }));
console.log(`painted, ${secs()} s`);
const got = jobs.map((q) => { const n = path.join(tmp, q.replace('|', '-')), b = readFileSync(`${n}.bin`), j = JSON.parse(readFileSync(`${n}.json`, 'utf8')) as { metas: Meta[]; marks: Record<string, number[]> }; return { f: Number(q[0]), ...j, v: new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)) }; });
const count = new Map<number, number>();
for (const g of got) { let last = -1, n = 0; for (const c of g.v) { if (c === last) { n++; continue; } if (n) count.set(last, (count.get(last) ?? 0) + n); last = c; n = 1; } if (n) count.set(last, (count.get(last) ?? 0) + n); }
const clear = (c: number): boolean => c >>> 24 === 0;
const dist = (a: number, b: number): number => ((a & 255) - (b & 255)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 * 1.4 + (((a >> 16) & 255) - ((b >> 16) & 255)) ** 2 + ((a >>> 24) - (b >>> 24)) ** 2 * 4;
const cols = [...count].filter(([c]) => !clear(c)).sort((a, b) => b[1] - a[1]).map(([c]) => c), INK: number[] = [];
for (const c of cols) if (INK.length < 255 && INK.every((q) => dist(c, q) > 60)) INK.push(c);
for (const c of cols) if (INK.length < 255 && !INK.includes(c)) INK.push(c);
const near = new Map(INK.map((c, i) => [c, i + 1]));
for (const c of cols) if (!near.has(c)) near.set(c, INK.reduce((p, q, i) => (dist(c, q) < dist(c, INK[p]) ? i : p), 0) + 1);
const dir = 'godot/assets/monsters', QUIET = ['idle', 'walk', 'setOff', 'halt', 'reel'], info: Record<string, unknown> = {};
let mem = 0, disk = 0, most = 0, all = 0;
const marks: string[] = [];
for (const free of frees) {
  const NAME = `chained_fight${free}`, MS = cfMoves(free), LISTS = MS.map((m) => m.list);
  info[NAME] = { sides: 8, lists: MS.map((m) => ({ name: m.list, fps: m.fps })) };
  for (const f of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png$`).test(f)) rmSync(path.join(dir, f));
  const frames: number[][] = [], parts: unknown[] = [], at: number[] = [], sheets: string[] = [], groups: Record<string, number[]> = {}, partOf = new Map<string, number>(), mine = got.filter((q) => q.f === free);
  marks.push(`\t{${MS.map((m) => `"${m.list}": [${mine.find((g) => g.marks[m.list])!.marks[m.list].join(', ')}]`).join(',\n\t\t')}}`);
  ORDER.forEach((side, si) => {
    const heaps = [QUIET, ...LISTS.filter((l) => !QUIET.includes(l)).map((l) => [l])], where = new Map<string, number>();
    for (const heap of heaps) {
      const ms = mine.flatMap((g) => g.metas.filter((m) => m.side === side && heap.includes(m.list)).map((m) => ({ ...m, v: g.v }))).sort((a, b) => b.h - a.h || a.i - b.i), area = ms.reduce((q, m) => q + (m.w + 1) * (m.h + 1), 0);
      let best: { w: number; h: number; pos: number[][] } | null = null;
      for (let w = Math.ceil(Math.sqrt(area) * 0.6); w <= Math.min(3072, Math.sqrt(area) * 1.7 + 400); w += 16) {
        let x = 0, y = 0, row = 0;
        const pos = ms.map((m) => { if (x + m.w > w) { x = 0; y += row + 1; row = 0; } const q = [x, y]; x += m.w + 1; row = Math.max(row, m.h); return q; }), h = y + row;
        if (h <= 3072 && ms.every((m) => m.w <= w) && (!best || w * h < best.w * best.h)) best = { w, h, pos };
      }
      if (!best) throw new Error(`no room: ${free} ${side} ${heap}`);
      const { w: BW, h: BH, pos } = best, d = new Uint8Array(BW * BH), n = sheets.length;
      ms.forEach((m, k) => {
        const [X, Y] = pos[k];
        for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const c = m.v[m.at / 4 + y * m.w + x]; if (!clear(c)) d[(Y + y) * BW + X + x] = near.get(c) as number; }
        const part = { ax: m.ax / 2, ay: m.ay / 2, density: 2, lights: m.lights }, key = JSON.stringify(part);
        if (!partOf.has(key)) { partOf.set(key, parts.length); parts.push(part); }
        where.set(`${m.list}:${m.i}`, frames.length); frames.push([n, X, Y, m.w, m.h, partOf.get(key) as number]);
      });
      const png = encodeGrey(BW, BH, d);
      sheets.push(`${NAME}-${n}.png`); writeFileSync(path.join(dir, `${NAME}-${n}.png`), png);
      for (const l of heap) (groups[`${si}:${LISTS.indexOf(l)}`] ??= []).push(n);
      mem += BW * BH; disk += png.length; most = Math.max(most, BW * BH);
    }
    for (const m of MS) for (let i = 0; i < m.n; i++) at.push(si, LISTS.indexOf(m.list), i, where.get(`${m.list}:${shownAt(m, i)}`) as number);
  });
  all += frames.length;
  const js = JSON.stringify({ mark: 'fight', figure: NAME, sheets, frames, parts, lens: ORDER.map(() => MS.map((m) => m.n)), at, groups });
  writeFileSync(path.join(dir, `${NAME}.json`), js); disk += js.length;
}
const ink = Buffer.alloc(1024);
INK.forEach((c, i) => { ink[(i + 1) * 4] = c & 255; ink[(i + 1) * 4 + 1] = (c >> 8) & 255; ink[(i + 1) * 4 + 2] = (c >> 16) & 255; ink[(i + 1) * 4 + 3] = c >>> 24; });
writeFileSync(path.join(dir, 'chained_fight_ink.png'), encodePng(256, 1, ink));
writeFileSync(path.join(dir, 'chained_fight_lists.json'), JSON.stringify(info));
writeFileSync('godot/scripts/chained_fight_marks.gd', `## WRITTEN BY tools/chained_fight_bake.ts, never by hand: as free as he is, in each picture of each of his lists (their own pictures a second), where the game's own\n## iron is held: his collar's ring, his right cuff, his two fists' middle, his back; of each tiles before him, tiles to his left, game pixels up (12 numbers a picture).\nextends RefCounted\n\nconst AT := [\n${marks.join(',\n')}\n]\n`);
rmSync(tmp, { recursive: true });
console.log(`${all} pictures, ${cols.length} colours; ${(mem / 1e6).toFixed(1)} MB if all were held, the biggest sheet ${(most / 1e6).toFixed(2)}; ${(disk / 1e6).toFixed(1)} MB on disk; ${secs()} s`);
