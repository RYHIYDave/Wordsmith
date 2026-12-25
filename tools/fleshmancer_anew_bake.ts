// THE FLESHMANCER PAINTED ANEW, BAKED FOR GODOT (src/art/fleshmancer_anew.ts, _moves.ts):
//   npx tsx tools/fleshmancer_anew_bake.ts            all of him; `lists=attack,fire` or `sides=front` only for a look (the rest as it stands is lost)
// Makes godot/assets/monsters/fleshmancer_anew.json and its sheets, a figure as baked_figure.gd reads one, held a move and a side at a time (`groups`),
// ONE BYTE A DOT: each a place in his list of colours (fleshmancer_anew_ink.png, 256 by 1; godot/scripts/fleshmancer_anew.gd has the shader).
// And godot/scripts/fleshmancer_anew_jaws.gd: where the skull's jaws are in every picture of his fire.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { paintFa, staffOfAnew } from '../src/art/fleshmancer_anew';
import { AP_LISTS } from '../src/art/fleshmancer_apprentice_moves';
import { MINI_CLIPS, miniFrame } from '../src/art/minifm_picked';
import { onCanvas } from '../src/art/cult_picked';
import { SIDES } from '../src/art/dead_solid';
import type { FaMove } from '../src/art/fleshmancer_anew_moves';
import { FA_LISTS, FA_MOVES, frameOf } from '../src/art/fleshmancer_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { TILE3 } from '../src/art/new_mobs3';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
// (`who=apprentice`: the mini fleshmancer as he was picked, art/minifm_picked.ts, into minifm_anew.json)
const AP = arg('who') === 'apprentice', LISTS: readonly string[] = AP ? AP_LISTS : FA_LISTS, MOVES: Readonly<Record<string, Pick<FaMove, 'n' | 'fps' | 'hold'>>> = AP ? MINI_CLIPS : FA_MOVES;
/** Him, as his master's painter gives a picture: on a canvas, what he gives off laid from his own fires. */
function mini(list: string, i: number, side: string) {
  const v = SIDES.findIndex((s) => s.name === side), p = miniFrame(list, i, v), ax = 120, ay = 170;
  return { px: onCanvas(p, 240, 210, ax, ay), ax, ay, marks: { skull: [0, 0], hand: [0, 0] }, heat: 0, palm: 0, fires: (p.hearths ?? []).map(([x, y, r, a, c]) => [x + ax, y + ay, r, a, c]) as unknown as [number, number, number, number, string][] };
}
const lists = arg('lists')?.split(',') ?? [...LISTS];
const sides = arg('sides')?.split(',') ?? [...ORDER];

interface Meta { list: string; i: number; w: number; h: number; ax: number; ay: number; at: number; lights: unknown[] }
if (arg('worker')) {
  // --- one side's lists painted, their pictures cut to size, into one file
  const [side, out] = (arg('worker') as string).split('|');
  const metas: Meta[] = [], bufs: Buffer[] = [];
  let at = 0;
  for (const list of lists) {
    const m = MOVES[list];
    for (let i = 0; i < m.n; i++) {
      const was = m.hold && m.hold(i) !== i ? metas.find((q) => q.list === list && q.i === m.hold!(i)) : undefined;
      if (was) { metas.push({ ...was, i }); continue; }
      const p = AP ? mini(list, i, side) : { ...paintFa(frameOf(FA_MOVES[list], i), EIGHT_VIEW[side as 'front']), fires: [] };
      const { w: W, h: H, d } = p.px;
      let x0 = W, x1 = -1, y0 = H, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < 0) { x0 = p.ax; x1 = x0; y0 = p.ay; y1 = y0; }
      if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) console.log(`CUT by its canvas: ${side} ${list} ${i}`);
      const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
      for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
      // (what he gives off: the skull's fire, his hand's; game pixels from the picture's corner)
      const L: unknown[] = [];
      const [sx, sy] = p.marks.skull, [hx, hy] = p.marks.hand, r2 = (v: number): number => Math.round(v * 50) / 100;
      if (p.heat > 0.05 && sy < p.ay + 30) {
        L.push({ x: r2(sx - x0), y: r2(sy - y0 - 6), r: Math.round((9 + 8 * Math.min(2, p.heat)) * 10) / 10, color: '#ff5a86', a: Math.round((0.12 + 0.09 * p.heat) * 100) / 100 });
        L.push({ x: r2(sx - x0), y: r2(sy - y0 - 8), r: Math.round((4 + 3 * p.heat) * 10) / 10, color: '#ffc070', a: 0.1 });
      }
      if (p.palm > 0.2) L.push({ x: r2(hx - x0), y: r2(hy - y0), r: Math.round((4 + 2.4 * p.palm) * 10) / 10, color: '#ff6a8a', a: Math.round(0.13 * Math.min(2, p.palm + 0.4) * 100) / 100 });
      for (const [fx, fy, r, a, c] of p.fires) L.push({ x: r2(fx - x0), y: r2(fy - y0), r: Math.round(r * 5) / 10, color: c, a: Math.round(a * 20) / 20 });
      metas.push({ list, i, w, h, ax: p.ax - x0, ay: p.ay - y0, at, lights: L });
      bufs.push(b);
      at += b.length;
    }
  }
  writeFileSync(`${out}.bin`, Buffer.concat(bufs));
  writeFileSync(`${out}.json`, JSON.stringify(metas));
  process.exit(0);
}

const t0 = performance.now();
const tmp = mkdtempSync(path.join(tmpdir(), 'fa-'));
const queue = [...sides];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let s = queue.shift(); s; s = queue.shift()) {
    const side = s;
    await new Promise<void>((ok, no) => {
      const c = spawn(process.execPath, ['--import', 'tsx', process.argv[1], `worker=${side}|${path.join(tmp, side)}`, `lists=${lists.join(',')}`, ...(AP ? ['who=apprentice'] : [])], { stdio: 'inherit' });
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
const dir = 'godot/assets/monsters', NAME = AP ? 'minifm_anew' : 'fleshmancer_anew';
for (const f of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png`).test(f)) rmSync(path.join(dir, f));
const QUIET = ['idle', 'walk', 'reel', 'setOff', 'halt'];
const frames: number[][] = [], parts: unknown[] = [], at: number[] = [], sheets: string[] = [], groups: Record<string, number[]> = {};
const lens = ORDER.map(() => LISTS.map(() => 0));
let mem = 0, disk = 0;
const partOf = new Map<string, number>();
for (const g of got) {
  const si = ORDER.indexOf(g.s as 'front'), v = new Uint32Array(g.b.buffer.slice(g.b.byteOffset, g.b.byteOffset + g.b.length));
  const heaps = [QUIET.filter((l) => lists.includes(l)), ...lists.filter((l) => !QUIET.includes(l)).map((l) => [l])].filter((h) => h.length);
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
// --- where the jaws are, a frame of his fire at a time: tiles before him, tiles to his left, picture dots up
if (!AP) {
const J: string[] = [];
for (let i = 0; i < FA_MOVES.fire.n; i++) {
  const fr = frameOf(FA_MOVES.fire, i), sf = staffOfAnew(fr.s, fr.x), c = sf.skull;
  J.push([c[0] / TILE3, c[1] / TILE3, c[2]].map((q) => q.toFixed(3)).join(', '));
}
writeFileSync('godot/scripts/fleshmancer_anew_jaws.gd', `## WRITTEN BY tools/fleshmancer_anew_bake.ts, never by hand: where the skull is in each picture of his fire (30 a second): tiles before him, tiles\n## to his left, picture dots up.\nextends RefCounted\n\nconst FIRE: Array[float] = [\n${J.map((l) => `\t${l},`).join('\n')}\n]\n`);
}
rmSync(tmp, { recursive: true });
console.log(`${frames.length} pictures, ${sheets.length} sheets, ${cols.length} colours; ${(mem / 1e6).toFixed(1)} MB in memory if all were held (a side: ${(mem / 8e6).toFixed(1)}), ${(disk / 1e6).toFixed(1)} MB on disk; ${Math.round((performance.now() - t0) / 1000)} s`);
