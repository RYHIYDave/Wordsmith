// THE HOLLOW STAG PAINTED ANEW, BAKED FOR GODOT (src/art/stag_bull.ts, stag_bull_moves.ts):  npx tsx tools/stag_anew_bake.ts
// Makes godot/assets/monsters/stag_anew.json and its sheets, a figure as baked_figure.gd reads one, held a move and a side at a time (`groups`), ONE BYTE A
// DOT: each a place in one list of colours (stag_anew_ink.png, 256 by 1). Places 1 to 6 are his EYE's alone: the game lays iris and slit on them, looking at the
// hero (godot/scripts/stag_anew.gd); 7 to 12 the light on the ground and his breath, which no blow's flash lights; where the eye is in each picture, and how high he stands in each list, is in stag_anew_lists.json.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { IVORY, ON_GROUND, VAPOUR } from '../src/art/stag_bull';
import { SB_LISTS as SA_LISTS, SB_MOVES as SA_MOVES, poseAt, shownAs, stagBull } from '../src/art/stag_bull_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
const NAME = 'stag_anew';
interface Meta { ex: number; ey: number; side: number; li: number; i: number; w: number; h: number; ax: number; ay: number; at: number }
if (arg('worker')) {
  // --- one side of one figure painted, its pictures cut to size, into one file
  const [s, out] = (arg('worker') as string).split('|'), side = Number(s), view = EIGHT_VIEW[ORDER[side]];
  const metas: Meta[] = [], bufs: Buffer[] = [];
  let at = 0;
  SA_LISTS.forEach((list, li) => {
    const m = SA_MOVES[list];
    for (let i = 0; i < m.n; i++) {
      if (shownAs(list, i) !== i) continue;
      const p = stagBull(list, i / m.fps, view);
      const { w: W, h: H, d } = p.px;
      let x0 = W, x1 = -1, y0 = H, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < 0) { x0 = p.ax; x1 = x0; y0 = p.ay; y1 = y0; }
      if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) console.log(`CUT by its canvas: ${ORDER[side]} ${list} ${i}`);
      const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
      for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
      metas.push({ ex: Math.round(p.eye[0] - p.ax), ey: Math.round(p.eye[1] - p.ay), side, li, i, w, h, ax: p.ax - x0, ay: p.ay - y0, at });
      bufs.push(b);
      at += b.length;
    }
  });
  writeFileSync(`${out}.bin`, Buffer.concat(bufs));
  writeFileSync(`${out}.json`, JSON.stringify(metas));
  process.exit(0);
}

const t0 = performance.now(), dir = 'godot/assets/monsters';
const tmp = mkdtempSync(path.join(tmpdir(), 'sa-'));
const queue = ORDER.map((_, s) => s);
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let s = queue.shift(); s !== undefined; s = queue.shift()) {
    await new Promise<void>((ok, no) => {
      const c = spawn(process.execPath, ['--import', 'tsx', process.argv[1], `worker=${s}|${path.join(tmp, `${s}`)}`], { stdio: 'inherit' });
      c.on('exit', (code) => (code ? no(new Error(`${s}: ${code}`)) : ok()));
    });
    console.log(`${ORDER[s]} painted, ${Math.round((performance.now() - t0) / 1000)} s`);
  }
}));
const got = ORDER.map((_, s) => ({ s, m: JSON.parse(readFileSync(path.join(tmp, `${s}.json`), 'utf8')) as Meta[], b: readFileSync(path.join(tmp, `${s}.bin`)) }));
const u32 = (b: Buffer): Uint32Array => new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
const count = new Map<number, number>();
for (const g of got) { const v = u32(g.b); for (let i = 0; i < v.length; i++) if (v[i] >>> 24) count.set(v[i], (count.get(v[i]) ?? 0) + 1); }
const cols = [...count].sort((a, b) => b[1] - a[1]).map(([c]) => c);
// (the eye's six first, in their order)
const INK: number[] = [...IVORY.slice(0, 6).map(([r, g, b]) => [r, g, b, 255]), ...ON_GROUND.map((c, i) => [...c, [100, 130, 165][i]]), ...VAPOUR.map((c) => [...c, 255])].map(([r, g, b, a]) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0);
const near = new Map<number, number>();
const dist = (a: number, b: number): number => ((a & 255) - (b & 255)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 * 1.4 + (((a >> 16) & 255) - ((b >> 16) & 255)) ** 2 + ((a >>> 24) - (b >>> 24)) ** 2 * 4;
// (tones no eye tells apart are one: the most used of them)
for (const c of cols) if (INK.length < 255 && !INK.includes(c) && !INK.slice(12).some((q) => dist(c, q) < 170)) INK.push(c);
INK.forEach((c, i) => near.set(c, i + 1));
for (const c of cols) if (!near.has(c)) near.set(c, INK.reduce((p, q, i) => (i >= 12 && dist(c, q) < dist(c, INK[p]) ? i : p), 12) + 1);
// --- the sheets: a side's quiet lists together, each of its moves by itself
let mem = 0, disk = 0, pics = 0, nsheets = 0;
const fight: number[] = [];
{
  for (const q of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png`).test(q)) rmSync(path.join(dir, q));
  const QUIET: readonly string[] = ['idle', 'walk', 'reel'];
  const frames: number[][] = [], parts: unknown[] = [], at: number[] = [], sheets: string[] = [], groups: Record<string, number[]> = {}, partOf = new Map<string, number>();
  for (const g of got) {
    const v = u32(g.b), num = new Map<string, number>(), rest = SA_LISTS.filter((l) => !QUIET.includes(l)).map((l) => [l]);
    for (const heap of [QUIET, ...rest] as (readonly string[])[]) {
      const ms = g.m.filter((m) => heap.includes(SA_LISTS[m.li])).sort((a, b) => b.h - a.h || a.at - b.at), area = ms.reduce((q, m) => q + (m.w + 1) * (m.h + 1), 0);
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
      for (const l of heap) (groups[`${g.s}:${(SA_LISTS as readonly string[]).indexOf(l)}`] ??= []).push(n);
      mem += best.w * best.h; disk += png.length; fight.push(best.w * best.h);
      pics += ms.length;
    }
    SA_LISTS.forEach((l, li) => { for (let i = 0; i < SA_MOVES[l].n; i++) at.push(g.s, li, i, num.get(`${li}:${shownAs(l, i)}`)!); });
  }
  nsheets += sheets.length;
  const js = JSON.stringify({ mark: 'anew', figure: NAME, sheets, frames, parts, lens: ORDER.map((_, s) => SA_LISTS.map((l) => SA_MOVES[l].n)), at, groups });
  disk += js.length;
  writeFileSync(path.join(dir, `${NAME}.json`), js);
}
// (packed as tight as deflate goes, where the machine has python's zopfli: 8% less; without it they are as they are)
const packed = await new Promise<string>((ok) => { let o = ''; const c = spawn('python3', ['tools/png_tight.py', ...readdirSync(dir).filter((q) => new RegExp(`^${NAME}-\\d+\\.png$`).test(q)).map((q) => path.join(dir, q))]); c.stdout.on('data', (d) => { o += d; }); c.on('error', () => ok('')); c.on('exit', () => ok(o.trim())); });
console.log(packed || 'not packed tighter: no zopfli here');
const ink = new Uint8Array(256 * 4);
INK.forEach((c, i) => { ink[(i + 1) * 4] = c & 255; ink[(i + 1) * 4 + 1] = (c >> 8) & 255; ink[(i + 1) * 4 + 2] = (c >> 16) & 255; ink[(i + 1) * 4 + 3] = c >>> 24; });
writeFileSync(path.join(dir, 'stag_anew_ink.png'), encodePng(256, 1, Buffer.from(ink)));
// (where his eye is from his floor point, dots: x, y of each picture; the highest of him in each list, game pixels)
const eyes = got.map((g) => SA_LISTS.map((l, li) => { const of = new Map(g.m.filter((m) => m.li === li).map((m) => [m.i, m])); return Array.from({ length: SA_MOVES[l].n }, (_, i) => { const m = of.get(shownAs(l, i))!; return [m.ex, m.ey]; }).flat(); }));
const tops = Object.fromEntries(SA_LISTS.map((l, li) => { const hs = got.flatMap((g) => g.m.filter((m) => m.li === li).map((m) => m.ay / 2)).sort((a, b) => a - b); return [l, Math.round(hs[Math.floor(hs.length * 0.9)])]; }));
// (how far his eye is turned up, white, in each picture)
const white = Object.fromEntries(SA_LISTS.map((l) => [l, Array.from({ length: SA_MOVES[l].n }, (_, i) => Math.round(100 * (poseAt(l, shownAs(l, i) / SA_MOVES[l].fps).white ?? 0)))]).filter(([, w]) => (w as number[]).some((v) => v > 0)));
const js2 = JSON.stringify({ [NAME]: { sides: 8, lists: SA_LISTS.map((l) => ({ name: l, fps: SA_MOVES[l].fps })) }, eyes, tops, white });
disk += js2.length;
writeFileSync(path.join(dir, 'stag_anew_lists.json'), js2);
rmSync(tmp, { recursive: true });
console.log(`${pics} pictures, ${nsheets} sheets, ${cols.length} colours; ${(mem / 1e6).toFixed(1)} MB in memory if all were held, the largest sheet ${(Math.max(...fight) / 1e6).toFixed(2)}; ${(disk / 1e6).toFixed(1)} MB on disk; ${Math.round((performance.now() - t0) / 1000)} s`);
