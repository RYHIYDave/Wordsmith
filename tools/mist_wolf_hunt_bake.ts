// THE MIST WOLF AS HE HUNTS ON HIS LAKE, BAKED FOR GODOT (src/art/mist_wolf_hunt.ts, painted by mist_wolf_anew.ts), as tools/mist_wolf_anew_bake.ts bakes him in his glade:
//   npx tsx tools/mist_wolf_hunt_bake.ts            all of it (some minutes); `lists=run,crouch` or `sides=front` only for a look (the rest as it stands is lost)
//   npx tsx tools/mist_wolf_hunt_bake.ts keep=1 lists=fall     these lists painted again and put in the place of what they were: every other sheet and his list of colours stay as they are
// Makes godot/assets/monsters/mistwolf_hunt.json and its sheets, held a move and a side at a time (`groups`), ONE BYTE A DOT, its list of colours beside it (mistwolf_hunt_ink.png);
// and mistwolf_hunt_paws.json: where each of his four paws is in every picture of a move that scores the ice (tiles forward, to his left; dots up): the furrows are drawn from that.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { K, jointsOf, paintWa } from '../src/art/mist_wolf_anew';
import { HUNT as WA_MOVES, HUNT_LISTS as WA_LISTS, TILE, huntAt, seenFrom } from '../src/art/mist_wolf_hunt';
import type { HuntList } from '../src/art/mist_wolf_hunt';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';
import { decodePng } from './png_read';

const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
const SIZE = { w: 680, h: 440, ax: 340, ay: 310 } as const;
const seen = (list: string, side: string): boolean => (list === 'walk' ? ['front', 'frontL', 'toward'].includes(side) : seenFrom(list, side));
/** (the side whose pictures another shows: he lies only the two ways that have his legs toward us) */
const standsFor = (list: string, side: string): string => (list === 'fall' ? (['frontL', 'sideL', 'backL', 'toward'].includes(side) ? 'sideL' : 'side') : side);
const frameOf = (l: HuntList, i: number, side: string): ReturnType<typeof huntAt> => huntAt(l, i / WA_MOVES[l].fps, side), pictureOf = (_l: HuntList, i: number): number => i;
// --- where his paws are, as he scores the ice with them (seen from his left and from his right they may differ: his fall); and the way his forepaw takes through the air as he slashes by,
// 120 to a second (`swipeL`, `swipeR`): what it leaves behind is drawn along it (snow/wolf_ice.gd Swipe). `only=paws`: this alone.
function writePaws(): void {
  const scored = ['pounce', 'skidL', 'skidR', 'round', 'slamL', 'slamR', 'fall', 'haul', 'runL', 'runR', 'run', 'bound'] as const, r3 = (v: number): number => Math.round(v * 1000) / 1000;
  const at = (p: ReturnType<typeof huntAt>, qs: readonly (typeof p.pawFL)[]): number[] => { const J = jointsOf(p); return qs.flatMap((q) => { const v = J.paw(q); return [r3(v[0] / TILE), r3(v[1] / TILE), Math.round(v[2] * K)]; }); };
  const out: Record<string, number[][]> = {};
  for (const l of scored) out[l] = Array.from({ length: WA_MOVES[l].n }, (_, i) => { const p = frameOf(l, i, 'front'); return at(p, [p.pawFL, p.pawFR, p.pawHL, p.pawHR]); });
  for (const l of ['slashL', 'slashR'] as const) out[l.replace('slash', 'swipe')] = Array.from({ length: 56 }, (_, i) => { const p = huntAt(l, i / 120, 'front'); return at(p, [l === 'slashL' ? p.pawFL : p.pawFR]); });
  // (and where his jaws are shut, a little behind his fangs, as he drags one by the leg)
  out.jaws = Array.from({ length: WA_MOVES.haul.n }, (_, i) => { const J = jointsOf(frameOf('haul', i, 'front')), a = J.H([27, 0, -3.5]), b = J.J([25, 0, 1]); return [r3((a[0] + b[0]) / 2 / K / TILE), r3((a[1] + b[1]) / 2 / K / TILE), Math.round((a[2] + b[2]) / 2)]; });
  writeFileSync(path.join('godot/assets/monsters', 'mistwolf_hunt_paws.json'), JSON.stringify(out));
}
if (arg('only') === 'paws') { writePaws(); process.exit(0); }
const lists = (arg('lists')?.split(',') ?? [...WA_LISTS]) as (typeof WA_LISTS)[number][];
const sides = arg('sides')?.split(',') ?? [...ORDER];

interface Meta { list: string; i: number; w: number; h: number; ax: number; ay: number; at: number; lights: unknown[] }
if (arg('worker')) {
  // --- one side's lists painted, their pictures cut to size, into one file
  const [side, out] = (arg('worker') as string).split('|');
  const metas: Meta[] = [], bufs: Buffer[] = [];
  let at = 0;
  for (const list of lists) {
    const m = WA_MOVES[list];
    if (!seen(list, side)) continue;
    for (let i = 0; i < m.n; i++) {
      if (pictureOf(list, i) !== i) continue;
      const fr = frameOf(list, i, side), p = paintWa(fr, EIGHT_VIEW[side as 'front'], SIZE);
      const { w: W, h: H, d } = p.px;
      let x0 = W, x1 = -1, y0 = H, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < 0) { x0 = p.ax; x1 = x0; y0 = p.ay; y1 = y0; }
      if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) console.log(`CUT by its canvas: ${side} ${list} ${i}`);
      const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
      for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
      // (what it gives off: its eyes; game pixels from the picture's corner)
      const L: unknown[] = [], r2 = (v: number): number => Math.round(v * 50) / 100;
      if (fr.eyes > 0.3) { const J = jointsOf(fr), [gx, gy] = p.at(J.H([13, 0, 4])); L.push({ x: r2(gx - x0), y: r2(gy - y0), r: Math.round(60 + 20 * fr.eyes) / 10, color: '#ff4f8a', a: Math.round(8 * fr.eyes) / 100 }); }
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
const KEEP = !!arg('keep'), OUT = 'godot/assets/monsters/mistwolf_hunt', was = KEEP ? JSON.parse(readFileSync(`${OUT}.json`, 'utf8')) as { sheets: string[]; frames: number[][]; parts: unknown[]; lens: number[][]; at: number[]; groups: Record<string, number[]> } : null;
/** (the colours he has now, as they stand: to them what is painted again is put) */
const inkNow = (): number[] => { const { rgba: d } = decodePng(readFileSync(`${OUT}_ink.png`)); return Array.from({ length: 255 }, (_, i) => (d[(i + 1) * 4] | (d[(i + 1) * 4 + 1] << 8) | (d[(i + 1) * 4 + 2] << 16) | (d[(i + 1) * 4 + 3] << 24)) >>> 0).filter((c) => c >>> 24); };
const INK = was ? inkNow() : cols.slice(0, 255);
const near = new Map<number, number>();
const dist = (a: number, b: number): number => ((a & 255) - (b & 255)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 * 1.4 + (((a >> 16) & 255) - ((b >> 16) & 255)) ** 2 + ((a >>> 24) - (b >>> 24)) ** 2 * 4;
INK.forEach((c, i) => near.set(c, i + 1));
for (const c of was ? cols.filter((q) => !near.has(q)) : cols.slice(255)) near.set(c, INK.reduce((p, q, i) => (dist(c, q) < dist(c, INK[p]) ? i : p), 0) + 1);
if (was) console.log(`${cols.length} colours in what is painted again, ${cols.filter((c) => !INK.includes(c)).length} of them not among his ${INK.length}: put to the nearest`);
// --- the sheets: a side's quiet lists together, each of its moves by itself
const dir = 'godot/assets/monsters', NAME = 'mistwolf_hunt';
if (!was) for (const f of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png`).test(f)) rmSync(path.join(dir, f));
const QUIET = ['idle', 'stalkL', 'stalkR'], FOGGED = ['runL', 'runR', 'run'];
const frames: number[][] = [], parts: unknown[] = [], at: number[] = [], sheets: string[] = [], groups: Record<string, number[]> = {};
// (the sheets that stay: all but those of the lists painted again, whose files go; the new ones take the next free numbers)
if (was) {
  const gone = (l: number): boolean => lists.includes(WA_LISTS[l]), out = new Set(Object.entries(was.groups).filter(([k]) => gone(Number(k.split(':')[1]))).flatMap(([, v]) => v)), to = new Map<number, number>();
  for (const [k, v] of Object.entries(was.groups)) if (!gone(Number(k.split(':')[1])) && v.some((n) => out.has(n))) throw new Error(`${k} shares a sheet with what is painted again: name its lists too`);
  was.sheets.forEach((f, n) => { if (out.has(n)) rmSync(path.join(dir, f), { force: true }); else { to.set(n, sheets.length); sheets.push(f); } });
  for (const [k, v] of Object.entries(was.groups)) if (!gone(Number(k.split(':')[1]))) groups[k] = v.map((n) => to.get(n)!);
  parts.push(...was.parts);
  const seenF = new Map<number, number>();
  for (let i = 0; i < was.at.length; i += 4) { const [s, l, k, f] = was.at.slice(i, i + 4); if (gone(l)) continue; if (!seenF.has(f)) { seenF.set(f, frames.length); frames.push([to.get(was.frames[f][0])!, ...was.frames[f].slice(1)]); } at.push(s, l, k, seenF.get(f)!); }
}
const free = (): string => { const have = new Set(sheets); let n = 0; while (have.has(`${NAME}-${n}.png`)) n++; return `${NAME}-${n}.png`; };
const lens = sides.length === 8 ? ORDER.map((s) => WA_LISTS.map((l) => ((was || lists.includes(l)) && seen(l, standsFor(l, s)) ? WA_MOVES[l].n : 0))) : ORDER.map(() => WA_LISTS.map((l) => WA_MOVES[l].n));
let mem = 0, disk = 0;
const partOf = new Map<string, number>(parts.map((q, i) => [JSON.stringify(q), i])), where = new Map<string, number>();
for (const g of got) {
  const si = ORDER.indexOf(g.s as 'front'), v = new Uint32Array(g.b.buffer.slice(g.b.byteOffset, g.b.byteOffset + g.b.length));
  const heaps = [QUIET.filter((l) => lists.includes(l)), FOGGED.filter((l) => lists.includes(l as 'run')), ...lists.filter((l) => !QUIET.includes(l) && !FOGGED.includes(l)).map((l) => [l])].filter((h) => h.length);
  for (const heap of heaps) {
    const ms = g.m.filter((m) => heap.includes(m.list)).sort((a, b) => b.h - a.h || a.at - b.at);
    if (!ms.length) continue;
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
      const li = WA_LISTS.indexOf(m.list as 'idle');
      where.set(`${si}:${li}:${m.i}`, frames.length);
      frames.push([n, X, Y, m.w, m.h, partOf.get(key)!]);
    });
    const png = encodeGrey(best.w, best.h, d);
    sheets.push(was ? free() : `${NAME}-${n}.png`);
    writeFileSync(path.join(dir, sheets[n]), png);
    for (const l of heap) (groups[`${si}:${WA_LISTS.indexOf(l as 'idle')}`] ??= []).push(n);
    mem += best.w * best.h; disk += png.length;
  }
}
ORDER.forEach((s, si) => WA_LISTS.forEach((l, li) => {
  const from = ORDER.indexOf(standsFor(l, s) as 'front');
  for (let i = 0; i < lens[si][li]; i++) { const f = where.get(`${from}:${li}:${pictureOf(l, i)}`); if (f !== undefined) at.push(si, li, i, f); }
  if (from !== si && lists.includes(l) && groups[`${from}:${li}`]) groups[`${si}:${li}`] = groups[`${from}:${li}`];
}));
writeFileSync(path.join(dir, `${NAME}.json`), JSON.stringify({ mark: 'anew', figure: NAME, sheets, frames, parts, lens, at, groups }));
const ink = new Uint8Array(256 * 4);
INK.forEach((c, i) => { ink[(i + 1) * 4] = c & 255; ink[(i + 1) * 4 + 1] = (c >> 8) & 255; ink[(i + 1) * 4 + 2] = (c >> 16) & 255; ink[(i + 1) * 4 + 3] = c >>> 24; });
if (!was) writeFileSync(path.join(dir, `${NAME}_ink.png`), encodePng(256, 1, Buffer.from(ink)));
// --- its lists' names and paces
writeFileSync(path.join(dir, `${NAME}_lists.json`), JSON.stringify({ [NAME]: { sides: 8, lists: WA_LISTS.map((l) => ({ name: l, fps: WA_MOVES[l].fps })) } }));
writePaws();
rmSync(tmp, { recursive: true });
console.log(`${frames.length} pictures, ${sheets.length} sheets, ${cols.length} colours; ${(mem / 1e6).toFixed(1)} MB in memory if all were held (a side: ${(mem / 8e6).toFixed(1)}), ${(disk / 1e6).toFixed(1)} MB on disk; ${Math.round((performance.now() - t0) / 1000)} s`);
