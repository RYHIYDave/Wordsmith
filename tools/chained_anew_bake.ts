// THE CHAINED ONE PAINTED ANEW, BAKED FOR GODOT (src/art/chained_anew.ts, _moves.ts):
//   node --import tsx tools/chained_anew_bake.ts && python3 tools/png_small.py godot/assets/monsters/chained_anew*.png
//            all three of him (his chains worked out first); `free=0` one of them, `sides=front,side` for a look (the rest of that one is lost)
// Makes godot/assets/monsters/chained_anew0.json, 1, 2 and their sheets, read a side and a move at a time (`groups`: baked_figure.gd), ONE BYTE A DOT: each a place in
// their one list of colours (chained_anew_ink.png); chained_anew_lists.json; and godot/scripts/chained_anew_marks.gd: where what he flings runs out from.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { paintCo } from '../src/art/chained_anew';
import type { Free } from '../src/art/chained_anew';
import type { CaMove } from '../src/art/chained_anew_moves';
import { caMove, caMoves, collarRing } from '../src/art/chained_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { TILE3 } from '../src/art/new_mobs3';
import { clean } from './chained_anew_clean';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';
import { framesOf, workAll } from './chained_anew_work';
const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
interface Meta { list: string; i: number; w: number; h: number; ax: number; ay: number; at: number; lights: unknown[] }
if (arg('worker')) {
  const [fr, side, out] = (arg('worker') as string).split('|'), free = Number(fr) as Free, metas: Meta[] = [], bufs: Buffer[] = [];
  let at = 0;
  for (const m of caMoves(free)) framesOf(free, m.list).forEach((g, i) => {
    if (m.as && m.as(i) !== i) return;
    const p = paintCo(g, EIGHT_VIEW[side as 'front']), { w: W, h: H, d } = p.px;
    let x0 = W, x1 = -1, y0 = H, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) console.log(`CUT by its canvas: ${free} ${side} ${m.list} ${i}`);
    clean(p.px);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
    const L: unknown[] = [];
    // (his two eyes are three dots apart: one light between them)
    if (p.eyes > 0.1) L.push({ x: Math.round((p.marks.eyeL[0] + p.marks.eyeR[0]) / 4 - x0 / 2), y: Math.round((p.marks.eyeL[1] + p.marks.eyeR[1]) / 4 - y0 / 2), r: Math.round(3.4 + 1.8 * Math.min(2, p.eyes)), color: '#ff4f8a', a: Math.round((0.32 + 0.24 * Math.min(2, p.eyes)) * 20) / 20 });
    for (const q of p.hot) if (q.k > 0.3) L.push({ x: Math.round((q.at[0] - x0) / 2), y: Math.round((q.at[1] - y0) / 2), r: Math.round(4 + 7 * q.k), color: '#ff7a48', a: Math.round(0.26 * q.k * 20) / 20 });
    metas.push({ list: m.list, i, w, h, ax: p.ax - x0, ay: p.ay - y0, at, lights: L });
    bufs.push(b);
    at += b.length;
  });
  writeFileSync(`${out}.bin`, Buffer.concat(bufs));
  writeFileSync(`${out}.json`, JSON.stringify(metas));
  process.exit(0);
}
/** The picture shown at frame `i` of a list. */
const shownAt = (m: CaMove, i: number): number => { let r = i; while (m.as && m.as(r) !== r) r = m.as(r); return r; };
const t0 = performance.now(), secs = (): number => Math.round((performance.now() - t0) / 1000);
const frees = (arg('free')?.split(',').map(Number) ?? [0, 1, 2]) as Free[], sides = arg('sides')?.split(',') ?? [...ORDER];
await workAll(frees);
console.log(`worked out, ${secs()} s`);
const tmp = mkdtempSync(path.join(tmpdir(), 'ca-')), queue = frees.flatMap((f) => sides.map((s) => `${f}|${s}`));
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let q = queue.shift(); q; q = queue.shift()) {
    const job = q;
    await new Promise<void>((ok, no) => { const c = spawn(process.execPath, ['--import', 'tsx', process.argv[1], `worker=${job}|${path.join(tmp, job.replace('|', '-'))}`], { stdio: 'inherit' }); c.on('exit', (e) => (e ? no(new Error(`${job}: ${e}`)) : ok())); });
    console.log(`${job} painted, ${secs()} s`);
  }
}));
// --- one list of colours for all of them
const got = frees.flatMap((f) => sides.map((s) => { const n = path.join(tmp, `${f}-${s}`), b = readFileSync(`${n}.bin`); return { f, s, m: JSON.parse(readFileSync(`${n}.json`, 'utf8')) as Meta[], v: new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)) }; }));
const count = new Map<number, number>();
for (const g of got) { let last = -1, n = 0; for (const c of g.v) { if (c === last) { n++; continue; } if (n) count.set(last, (count.get(last) ?? 0) + n); last = c; n = 1; } if (n) count.set(last, (count.get(last) ?? 0) + n); }
const clear = (c: number): boolean => c >>> 24 === 0;
const dist = (a: number, b: number): number => ((a & 255) - (b & 255)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 * 1.4 + (((a >> 16) & 255) - ((b >> 16) & 255)) ** 2 + ((a >>> 24) - (b >>> 24)) ** 2 * 4;
const cols = [...count].filter(([c]) => !clear(c)).sort((a, b) => b[1] - a[1]).map(([c]) => c), INK: number[] = [];
// (the commonest first; but one that is nearly another already taken waits till the rest have had their place)
for (const c of cols) if (INK.length < 255 && INK.every((q) => dist(c, q) > 60)) INK.push(c);
for (const c of cols) if (INK.length < 255 && !INK.includes(c)) INK.push(c);
const near = new Map(INK.map((c, i) => [c, i + 1]));
for (const c of cols) if (!near.has(c)) near.set(c, INK.reduce((p, q, i) => (dist(c, q) < dist(c, INK[p]) ? i : p), 0) + 1);
const dir = 'godot/assets/monsters', QUIET = ['idle', 'walk', 'setOff', 'halt', 'halt1', 'halt2', 'halt3', 'reel'];
const info: Record<string, unknown> = {};
for (const free of [0, 1, 2] as Free[]) info[`chained_anew${free}`] = { sides: 8, lists: caMoves(free).map((m) => ({ name: m.list, fps: m.fps })) };
let mem = 0, disk = 0, most = 0, all = 0;
for (const free of frees) {
  const NAME = `chained_anew${free}`, LISTS = caMoves(free).map((m) => m.list);
  for (const f of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png$`).test(f)) rmSync(path.join(dir, f));
  const frames: number[][] = [], parts: unknown[] = [], at: number[] = [], sheets: string[] = [], groups: Record<string, number[]> = {}, partOf = new Map<string, number>();
  for (const g of got.filter((q) => q.f === free)) {
    const si = ORDER.indexOf(g.s as 'front'), heaps = [QUIET.filter((l) => LISTS.includes(l)), ...LISTS.filter((l) => !QUIET.includes(l)).map((l) => [l])], where = new Map<string, number>();
    for (const heap of heaps) {
      const ms = g.m.filter((m) => heap.includes(m.list)).sort((a, b) => b.h - a.h || a.at - b.at), area = ms.reduce((q, m) => q + (m.w + 1) * (m.h + 1), 0);
      let best: { w: number; h: number; pos: number[][] } | null = null;
      for (let w = Math.ceil(Math.sqrt(area) * 0.6); w <= Math.min(3072, Math.sqrt(area) * 1.7 + 300); w += 16) {
        let x = 0, y = 0, row = 0;
        const pos = ms.map((m) => { if (x + m.w > w) { x = 0; y += row + 1; row = 0; } const q = [x, y]; x += m.w + 1; row = Math.max(row, m.h); return q; }), h = y + row;
        if (h <= 3072 && ms.every((m) => m.w <= w) && (!best || w * h < best.w * best.h)) best = { w, h, pos };
      }
      if (!best) throw new Error(`no room: ${free} ${g.s} ${heap}`);
      const { w: BW, h: BH, pos } = best, d = new Uint8Array(BW * BH), n = sheets.length;
      ms.forEach((m, k) => {
        const [X, Y] = pos[k];
        for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const c = g.v[m.at / 4 + y * m.w + x]; if (!clear(c)) d[(Y + y) * BW + X + x] = near.get(c) as number; }
        // (its width and height are its picture's own)
        const part = { ax: m.ax / 2, ay: m.ay / 2, density: 2, lights: m.lights }, key = JSON.stringify(part);
        if (!partOf.has(key)) { partOf.set(key, parts.length); parts.push(part); }
        where.set(`${m.list}:${m.i}`, frames.length);
        frames.push([n, X, Y, m.w, m.h, partOf.get(key) as number]);
      });
      const png = encodeGrey(BW, BH, d);
      sheets.push(`${NAME}-${n}.png`);
      writeFileSync(path.join(dir, `${NAME}-${n}.png`), png);
      for (const l of heap) (groups[`${si}:${LISTS.indexOf(l)}`] ??= []).push(n);
      mem += BW * BH; disk += png.length; most = Math.max(most, BW * BH);
    }
    for (const m of caMoves(free)) for (let i = 0; i < m.n; i++) at.push(si, LISTS.indexOf(m.list), i, where.get(`${m.list}:${shownAt(m, i)}`) as number);
  }
  all += frames.length;
  const js = JSON.stringify({ mark: 'anew', figure: NAME, sheets, frames, parts, lens: ORDER.map((s) => (sides.includes(s) ? caMoves(free).map((m) => m.n) : LISTS.map(() => 0))), at, groups });
  writeFileSync(path.join(dir, `${NAME}.json`), js); disk += js.length;
}
const ink = Buffer.alloc(1024);
INK.forEach((c, i) => { ink[(i + 1) * 4] = c & 255; ink[(i + 1) * 4 + 1] = (c >> 8) & 255; ink[(i + 1) * 4 + 2] = (c >> 16) & 255; ink[(i + 1) * 4 + 3] = c >>> 24; });
writeFileSync(path.join(dir, 'chained_anew_ink.png'), encodePng(256, 1, ink));
writeFileSync(path.join(dir, 'chained_anew_lists.json'), JSON.stringify(info));
// --- where what he flings runs out from: his foremost hand, a frame at a time; and how his chain and his ball lie when each has broken
const T = (p: readonly number[]): string => [p[0] / TILE3, p[1] / TILE3, p[2] / 2].map((q) => q.toFixed(3)).join(', ');
const hands = (free: Free, list: string): string => `[\n${framesOf(free, list).map((g) => { const { handL: l, handR: r } = g.s; return `\t\t${T(l[0] > r[0] ? l : r)}, ${T(collarRing(g.s))},`; }).join('\n')}\n\t]`;
const lie = (free: Free, list: string, rope: string): string => { const p = framesOf(free, list).slice(-1)[0].ropes[rope].pts; return `[${p.map((q) => T(q)).join(', ')}]`; };
writeFileSync('godot/scripts/chained_anew_marks.gd', `## WRITTEN BY tools/chained_anew_bake.ts, never by hand: in each picture of his hook and his ball (30 a second), as free as he is, his foremost hand and the ring of his\n## collar: tiles before him, tiles to his left, game pixels up, the one after the other; and how his two broken chains lie, a point after another.\nextends RefCounted\n\nconst HOOK := [\n\t${([0, 1, 2] as Free[]).map((q) => hands(q, 'hook')).join(',\n\t')},\n]\nconst BALL := [\n\t${([0, 1] as Free[]).map((q) => hands(q, 'ball')).join(',\n\t')},\n]\nconst LEFT_L := ${lie(0, 'breakL', 'L')}\nconst LEFT_BALL := ${lie(1, 'breakBall', 'ball')}\n`);
rmSync(tmp, { recursive: true });
void caMove;
console.log(`${all} pictures, ${cols.length} colours; ${(mem / 1e6).toFixed(1)} MB if all were held, the biggest sheet ${(most / 1e6).toFixed(2)}; ${(disk / 1e6).toFixed(1)} MB on disk; ${secs()} s`);
