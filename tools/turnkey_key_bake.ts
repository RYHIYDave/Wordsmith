// THE TURNKEY PAINTED ANEW, HIM OF THE GREAT KEY, BAKED FOR GODOT (src/art/turnkey_key.ts, _moves.ts):
//   npx tsx tools/turnkey_key_bake.ts            all of him; `lists=attack,draw` or `sides=front` only for a look (the rest as it stands is lost)
// Makes godot/assets/monsters/turnkey_anew.json and its sheets, a figure as baked_figure.gd reads one, held a move and a side at a time (`groups`),
// ONE BYTE A DOT: each a place in his list of colours (turnkey_anew_ink.png, 256 by 1; godot/scripts/turnkey_anew.gd has the shader).
// `cell_row` in his json: the moments the game needs; `hand`: where his left hand is once the irons have left it, by side and picture; `paths`: the ways the key's
// bit takes, as numbers (tiles from him: ahead, to his left, up), of which the sheets it sweeps are made (painted in his own pictures).
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { KEY, TK_CANVAS, keyAt, paintTk } from '../src/art/turnkey_key';
import { CUT, FALL, HAUL, LOCK, PADLOCK, PLAIN, TILE3, TK_LISTS as TA_LISTS, TK_MOVES as TA_MOVES, WAKE, frameOf, stoodAt } from '../src/art/turnkey_key_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { shrunk } from '../src/art/turnkey_key';
import { stage } from '../src/art/skin';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
const lists = arg('lists')?.split(',') ?? [...TA_LISTS];
const sides = arg('sides')?.split(',') ?? [...ORDER];

interface Meta { list: string; i: number; w: number; h: number; ax: number; ay: number; at: number; lights: unknown[]; keys: number[][] }
if (arg('worker')) {
  // --- one side's lists painted, their pictures cut to size, into one file
  const [side, out] = (arg('worker') as string).split('|');
  const metas: Meta[] = [], bufs: Buffer[] = [];
  let at = 0;
  for (const list of lists) {
    const m = TA_MOVES[list];
    for (let i = 0; i < m.n; i++) {
      const fr = frameOf(m, i), p = paintTk(fr, EIGHT_VIEW[side as 'front']);
      const { w: W, h: H, d } = p.px;
      let x0 = W, x1 = -1, y0 = H, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < 0) { x0 = p.ax; x1 = x0; y0 = p.ay; y1 = y0; }
      if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) console.log(`CUT by its canvas: ${side} ${list} ${i}`);
      const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
      for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
      const L: unknown[] = [], r2 = (v: number): number => Math.round(v * 50) / 100;
      // (what light his coals give off: a point before his face, when his face is to be seen)
      const e = p.at([fr.head.c[0] + fr.head.r[0][0] * 7, fr.head.c[1] + fr.head.r[0][1] * 7, fr.head.c[2] + fr.head.r[0][2] * 7]);
      if (!fr.fall && fr.eyes > 0.5 && !['back', 'away', 'backL'].includes(side)) L.push({ x: r2(e[0] - x0), y: r2(e[1] - y0), r: 2.6, color: '#ff4f8a', a: 0.4 });
      // (and his lantern)
      if (fr.lamp && fr.lamp.k > 0.08) { const q = p.at(fr.lamp.c); L.push({ x: r2(q[0] - x0), y: r2(q[1] - y0), r: 5, color: '#ffb050', a: +(0.5 * fr.lamp.k).toFixed(2) }); }
      // (each long key of his mantle: from its bow to its tip, dots from his feet, and how much of it is to be seen: one of them glows while it holds a lock shut)
      const keys = fr.fall ? [] : fr.mantle.slice(0, 9).map((k, q) => { const a = p.at(k.c), z = p.at([k.c[0] + k.d[0] * k.L, k.c[1] + k.d[1] * k.L, k.c[2] + k.d[2] * k.L]); return [Math.round(a[0]) - p.ax, Math.round(a[1]) - p.ay, Math.round(z[0]) - p.ax, Math.round(z[1]) - p.ay, p.seen(q)]; });
      metas.push({ list, i, w, h, ax: p.ax - x0, ay: p.ay - y0, at, lights: L, keys });
      bufs.push(b);
      at += b.length;
    }
  }
  writeFileSync(`${out}.bin`, Buffer.concat(bufs));
  writeFileSync(`${out}.json`, JSON.stringify(metas));
  process.exit(0);
}

const dir = 'godot/assets/monsters', NAME = 'turnkey_anew';
// --- his left hand at each picture of the haul and of the throw that falls short: dots of the picture from his feet
const handOf = (side: string, list: string): number[][] => Array.from({ length: TA_MOVES[list].n }, (_, i) => { const p = AT[side](stoodAt(TA_MOVES[list], i / TA_MOVES[list].fps).s.handL); return [Math.round(p[0]), Math.round(p[1])]; });
const AT = Object.fromEntries(ORDER.map((s) => { const w = shrunk(stage(EIGHT_VIEW[s], 0, 0, TK_CANVAS)); return [s, (q: readonly [number, number, number]) => w.at(q as never) as unknown as number[]]; }));
const hand = Object.fromEntries((['haul', 'miss'] as const).map((l) => [l, ORDER.map((s) => handOf(s, l))]));
// --- how high the top of his cap is, a move at a time (as bars_by_figure.gd counts it: half dots, and room for the bar): his name stands over it, never on it
const tops = Object.fromEntries((['wake', 'right', 'left', 'cut', 'haul', 'lock', 'hold'] as const).map((l) => [l, Array.from({ length: TA_MOVES[l].n }, (_, i) => { const h = stoodAt(TA_MOVES[l], i / TA_MOVES[l].fps).head, c = h.c, u = h.r[2]; return Math.max(44, Math.round(-AT.side([c[0] + u[0] * 8, c[1] + u[1] * 8, c[2] + u[2] * 8])[1] / 2 + 8)); })]));
// --- HIS LANTERN in the room, picture by picture: tiles ahead of him, to his left, up (a unit of height 39.2 dots: solid_place.gd ZPX), how bright: its light on the floor is the game's (turnkey_lantern.gd)
const lamps = Object.fromEntries(TA_LISTS.map((l) => [l, Array.from({ length: TA_MOVES[l].n }, (_, i) => { const q = frameOf(TA_MOVES[l], i).lamp!, c = q.c, up = (AT.side([c[0], c[1], 0])[1] - AT.side(c)[1]) / 39.2; return [c[0] / TILE3, c[1] / TILE3, up, q.k].map((v) => +v.toFixed(3)); })]));
const path1 = (list: string, a: number, b: number): number[][] => Array.from({ length: Math.round((b - a) * 60) + 1 }, (_, i) => { const p = keyAt(stoodAt(TA_MOVES[list], a + i / 60).key, (KEY.bit0 + KEY.bit1) / 2); return p.map((v) => +(v / TILE3).toFixed(3)); });
const paths = Object.fromEntries((['right', 'left', 'cut', 'haul', 'lock'] as const).map((l) => [l, (TA_MOVES[l].sheet ?? []).map(([a, b]) => ({ from: a, to: b, every: 1 / 60, bit: path1(l, a, b) }))]));
if (process.argv.includes('numbers')) {
  // (`numbers`: only these written again, his pictures left as they are)
  const f = path.join(dir, `${NAME}.json`);
  writeFileSync(f, JSON.stringify({ ...JSON.parse(readFileSync(f, 'utf8')), hand, tops, paths, lamps }));
  process.exit(0);
}

const t0 = performance.now();
const tmp = mkdtempSync(path.join(tmpdir(), 'ta-'));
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
for (const f of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png`).test(f)) rmSync(path.join(dir, f));
const QUIET = ['idle', 'walk', 'reel', 'miss'], PLAINS = ['right', 'left'];
const frames: number[][] = [], parts: unknown[] = [], at: number[] = [], sheets: string[] = [], groups: Record<string, number[]> = {};
const lens = ORDER.map(() => TA_LISTS.map(() => 0));
let mem = 0, disk = 0;
const partOf = new Map<string, number>();
for (const g of got) {
  const si = ORDER.indexOf(g.s as 'front'), v = new Uint32Array(g.b.buffer.slice(g.b.byteOffset, g.b.byteOffset + g.b.length));
  const heaps = [QUIET.filter((l) => lists.includes(l)), PLAINS.filter((l) => lists.includes(l)), ...lists.filter((l) => !QUIET.includes(l) && !PLAINS.includes(l)).map((l) => [l])].filter((h) => h.length);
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
      const li = TA_LISTS.indexOf(m.list as 'idle');
      at.push(si, li, m.i, frames.length);
      frames.push([n, X, Y, m.w, m.h, partOf.get(key)!]);
      lens[si][li] = Math.max(lens[si][li], m.i + 1);
    });
    const png = encodeGrey(best.w, best.h, d);
    sheets.push(`${NAME}-${n}.png`);
    writeFileSync(path.join(dir, `${NAME}-${n}.png`), png);
    for (const l of heap) (groups[`${si}:${TA_LISTS.indexOf(l as 'idle')}`] ??= []).push(n);
    mem += best.w * best.h; disk += png.length;
  }
}
// --- the glowing key: from each side the one of them that is best seen from there, in every picture
const lit = got.map((g) => { const best = Array.from({ length: 9 }, (_, q) => q).reduce((p, q) => { const n = (k: number): number => g.m.reduce((s, m) => s + (m.keys.length ? Math.min(30, m.keys[k][4]) : 0), 0); return n(q) > n(p) ? q : p; }, 0); return Object.fromEntries(lists.map((l) => [l, g.m.filter((m) => m.list === l && m.keys.length).sort((a, b) => a.i - b.i).map((m) => m.keys[best].slice(0, 4))])); });
writeFileSync(path.join(dir, `${NAME}_lit.json`), JSON.stringify(ORDER.map((s) => lit[got.findIndex((g) => g.s === s)] ?? {})));
writeFileSync(path.join(dir, `${NAME}.json`), JSON.stringify({ mark: 'anew', figure: NAME, sheets, frames, parts, lens, at, groups, hand, tops, paths, lamps, cell_row: { plain: PLAIN, cut: CUT, haul: HAUL, lock: LOCK, padlock: PADLOCK, wake: WAKE, fall: FALL } }));
const ink = new Uint8Array(256 * 4);
INK.forEach((c, i) => { ink[(i + 1) * 4] = c & 255; ink[(i + 1) * 4 + 1] = (c >> 8) & 255; ink[(i + 1) * 4 + 2] = (c >> 16) & 255; ink[(i + 1) * 4 + 3] = c >>> 24; });
writeFileSync(path.join(dir, `${NAME}_ink.png`), encodePng(256, 1, Buffer.from(ink)));
// --- his lists' names and paces
writeFileSync(path.join(dir, `${NAME}_lists.json`), JSON.stringify({ [NAME]: { sides: 8, lists: TA_LISTS.map((l) => ({ name: l, fps: TA_MOVES[l].fps })) } }));
rmSync(tmp, { recursive: true });
console.log(`${frames.length} pictures, ${sheets.length} sheets, ${cols.length} colours; ${(mem / 1e6).toFixed(1)} MB in memory if all were held (a side: ${(mem / 8e6).toFixed(1)}), ${(disk / 1e6).toFixed(1)} MB on disk; ${Math.round((performance.now() - t0) / 1000)} s`);
