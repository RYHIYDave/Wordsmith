// THE CANTOR'S FIGHT DONE OVER, BAKED FOR GODOT (src/art/cantor_fight.ts):  npx tsx tools/bake_cantor_fight.ts [figs=0]     then: godot --headless --path godot --import
// Makes godot/assets/monsters/cantor_fight.json and its sheets, a figure as baked_figure.gd reads one, held a move and a side at a time (`groups`), ONE BYTE A DOT: each a
// place in his list of colours (cantor_fight_ink.png, 256 across; a row for each set of voices gone: bit 0 the deepest, whose two pipes are ash in it and take no light; bit 4: his
// last note has burnt them all to ash, and those whose voice is left take the light still); his four singers
// (cantor_singer0 to 3, one list of colours with his: row 0); and their lists (cantor_fight_lists.json).
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { ASH, VOICE_BONE, VOICE_FILL } from '../src/art/cantor_anew';
import { CF_LISTS, SG_LISTS, fightPic, paintedAt, singerPic } from '../src/art/cantor_fight';
import type { Pic } from '../src/art/cantor_fight';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
const NAMES = ['cantor_fight', 'cantor_singer0', 'cantor_singer1', 'cantor_singer2', 'cantor_singer3'], LISTS: readonly (readonly string[])[] = NAMES.map((_, f) => (f ? SG_LISTS : CF_LISTS).map((l) => l.name));
interface Mv { n: number; fps: number }
const move = (fig: number, l: string): Mv => (fig ? SG_LISTS : CF_LISTS).find((q) => q.name === l)!;
const paceOf = (l: string): (typeof CF_LISTS)[number] => CF_LISTS.find((q) => q.name === l)!;
/** Which picture of its list picture `i` is shown as (a held moment is painted fewer times a second). */
const shownAs = (fig: number, l: string, i: number): number => { if (fig) return i; const m = paceOf(l), one = (q: number): number => Math.min(m.n - 1, Math.round(paintedAt(m.pace, q / m.fps) * m.fps)); let j = one(i); while (one(j) !== j) j = one(j); return j; };
const picOf = (fig: number, l: string, i: number, side: number): Pic => (fig ? singerPic(fig - 1, l, i, ORDER[side]) : fightPic(l, i / move(0, l).fps, ORDER[side]));
const seen = (_fig: number, _l: string, _side: number): boolean => true;
interface Meta { fig: number; side: number; li: number; i: number; w: number; h: number; ax: number; ay: number; at: number }
const tables = (): void => writeFileSync('godot/assets/monsters/cantor_fight_lists.json', JSON.stringify(Object.fromEntries(NAMES.map((n, f) => [n, { sides: 8, lists: LISTS[f].map((l) => ({ name: l, fps: move(f, l).fps })) }]))));
// (`tables`: only what the game is told of his moves)
if (process.argv.includes('tables')) { tables(); process.exit(0); }
if (arg('worker')) {
  // --- one side of one figure painted, its pictures cut to size, into one file
  const [f, s, out] = (arg('worker') as string).split('|'), fig = Number(f), side = Number(s);
  const metas: Meta[] = [], bufs: Buffer[] = [];
  let at = 0;
  LISTS[fig].forEach((list, li) => {
    if (!seen(fig, list, side)) return;
    const m = move(fig, list);
    for (let i = 0; i < m.n; i++) {
      if (shownAs(fig, list, i) !== i) continue;
      const p = picOf(fig, list, i, side);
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

const t0 = performance.now(), figs = (arg('figs') ?? '0,1,2,3,4').split(',').map(Number), dir = 'godot/assets/monsters';
const tmp = mkdtempSync(path.join(tmpdir(), 'cf-'));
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
const inkOld = 0, cols0 = [...count], inkFile = path.join(tmpdir(), 'cantor_fight_ink.json');
const key = ([r, g, b]: readonly [number, number, number]): number => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0, coded = VOICE_BONE.map((v, i) => [...v.map(key), ...VOICE_FILL[i].map(key)]), codes = new Set(coded.flat());
if (figs.length < NAMES.length && existsSync(inkFile)) for (const c of JSON.parse(readFileSync(inkFile, 'utf8')) as number[]) count.set(c, (count.get(c) ?? 0) + 1e9);
void inkOld;
const cols = cols0.concat([...count].slice(cols0.length)).sort((a, b) => Number(codes.has(b[0])) - Number(codes.has(a[0])) || b[1] - a[1]).map(([c]) => c);
const INK: number[] = [];
for (const c of cols) if (INK.length < 255 && !INK.includes(c)) INK.push(c);
writeFileSync(inkFile, JSON.stringify(INK));
const near = new Map<number, number>();
const dist = (a: number, b: number): number => ((a & 255) - (b & 255)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 * 1.4 + (((a >> 16) & 255) - ((b >> 16) & 255)) ** 2 + ((a >>> 24) - (b >>> 24)) ** 2 * 4;
INK.forEach((c, i) => near.set(c, i + 1));
for (const c of cols) if (!near.has(c)) near.set(c, INK.reduce((p, q, i) => (!codes.has(q) && dist(c, q) < dist(c, INK[p]) ? i : p), INK.findIndex((q) => !codes.has(q))) + 1);
for (const c of [] as number[]) near.set(c, INK.reduce((p, q, i) => (dist(c, q) < dist(c, INK[p]) ? i : p), 0) + 1);
// --- the sheets: a side's quiet lists together, each of its moves by itself
let mem = 0, disk = 0, pics = 0, nsheets = 0;
const fight: number[] = [];
for (const f of figs) {
  const NAME = NAMES[f];
  for (const q of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png`).test(q)) rmSync(path.join(dir, q));
  const QUIET = f ? LISTS[f] : ['idle', 'walk'];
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
    LISTS[f].forEach((l, li) => { if (!seen(f, l, g.s)) return; const m = move(f, l); for (let i = 0; i < m.n; i++) at.push(g.s, li, i, num.get(`${li}:${shownAs(f, l, i)}`)!); });
  }
  nsheets += sheets.length;
  const js = JSON.stringify({ mark: 'anew', figure: NAME, sheets, frames, parts, lens: ORDER.map((_, s) => LISTS[f].map((l) => (seen(f, l, s) ? move(f, l).n : 0))), at, groups });
  disk += js.length;
  writeFileSync(path.join(dir, `${NAME}.json`), js);
}
const ROWS = 32, ink = new Uint8Array(256 * 4 * ROWS);
for (let row = 0; row < ROWS; row++) INK.forEach((c, i) => {
  const v = coded.findIndex((q) => q.includes(c)), o = (row * 256 + i + 1) * 4, at = v < 0 ? -1 : coded[v].indexOf(c), gone = v >= 0 && v < 4 && (row >> v) & 1;
  if (gone || (v >= 0 && row & 16 && at < 7)) ink.set([...ASH[at % 7], 255], o); else ink.set([c & 255, (c >> 8) & 255, (c >> 16) & 255, c >>> 24], o);
});
writeFileSync(path.join(dir, 'cantor_fight_ink.png'), encodePng(256, ROWS, Buffer.from(ink)));
for (let v = 0; v < 4; v++) writeFileSync(path.join(dir, `cantor_singer${v}_ink.png`), encodePng(256, 1, Buffer.from(ink.subarray(0, 1024))));
tables();
rmSync(tmp, { recursive: true });
console.log(`${pics} pictures, ${nsheets} sheets, ${cols.length} colours; ${(mem / 1e6).toFixed(1)} MB in memory if all were held, the largest sheet ${(Math.max(...fight) / 1e6).toFixed(2)}; ${(disk / 1e6).toFixed(1)} MB on disk; ${Math.round((performance.now() - t0) / 1000)} s`);
