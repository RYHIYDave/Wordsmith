// THE PHYSICIAN'S NEW FIGHT, BAKED FOR GODOT (src/art/physician_fight.ts):  npx tsx tools/physician_fight_bake.ts [things=1: only what stands in the hall]
// As tools/physician_anew_bake.ts bakes him: godot/assets/monsters/physician_fight.json and its sheets, one byte a dot; his list of colours four times
// (the glass pale, red, green, blue); where the glass, the quill and the lens are in each picture (_keys.json); and what stands in the hall
// (assets/fx/physician_fight_things).
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { JUICE, PF_LISTS as PA_LISTS, PF_MOVES as PA_MOVES, PF_THINGS, paintPf, paintThing } from '../src/art/physician_fight';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { TILE3 } from '../src/art/new_mobs3';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
const lists = arg('lists')?.split(',') ?? [...PA_LISTS];
const sides = arg('sides')?.split(',') ?? [...ORDER];

interface Meta { list: string; i: number; w: number; h: number; ax: number; ay: number; at: number; lights: unknown[] }
if (arg('worker')) {
  // --- one side's lists painted, their pictures cut to size, into one file
  const [side, out] = (arg('worker') as string).split('|');
  const keyed: unknown[] = [], metas: Meta[] = [], bufs: Buffer[] = [];
  let at = 0;
  for (const list of lists) {
    const m = PA_MOVES[list];
    for (let i = 0; i < m.n; i++) {
      const p = paintPf(list, i, EIGHT_VIEW[side as 'front']);
      const { w: W, h: H, d } = p.px;
      let x0 = W, x1 = -1, y0 = H, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < 0) { x0 = p.ax; x1 = x0; y0 = p.ay; y1 = y0; }
      if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) console.log(`CUT by its canvas: ${side} ${list} ${i}`);
      const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
      for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
      // (what he gives off: the word in the syringe, the lens; game pixels from the picture's corner)
      const L: unknown[] = [], r2 = (v: number): number => Math.round(v * 50) / 100;
      const gives = (q: readonly [number, number, number], r: number, color: string, a: number): void => { const [gx, gy] = p.at(q); L.push({ x: r2(gx - x0), y: r2(gy - y0), r: Math.round(r * 10) / 10, color, a: Math.round(a * 100) / 100 }); };
      if (p.keys.lens) gives(p.keys.lens, 14, '#ffe4a6', 0.3);
      if (p.keys.mid) keyed.push([list, i, p.at(p.keys.mid)[0] - p.ax, p.at(p.keys.mid)[1] - p.ay, p.at(p.keys.tip)[0] - p.ax, p.at(p.keys.tip)[1] - p.ay, p.keys.lens ? p.at(p.keys.lens)[0] - p.ax : 0, p.keys.lens ? p.at(p.keys.lens)[1] - p.ay : 0]);
      metas.push({ list, i, w, h, ax: p.ax - x0, ay: p.ay - y0, at, lights: L });
      bufs.push(b);
      at += b.length;
    }
  }
  writeFileSync(`${out}.bin`, Buffer.concat(bufs));
  writeFileSync(`${out}.json`, JSON.stringify(metas));
  writeFileSync(`${out}.keys.json`, JSON.stringify(keyed));
  process.exit(0);
}

/** What stands in the hall: one sheet in true colours, and where each picture is in it: [x, y, w, h, ax, ay]. (`things=1`: these alone.) */
function things(): void {
  const cut: { k: string; w: number; h: number; ax: number; ay: number; d: Buffer }[] = [];
  for (const n of PF_THINGS) for (const [si, s] of ORDER.entries()) {
    if (n === 'needle' && s !== 'side' && s !== 'sideL') continue;
    const p = paintThing(n, EIGHT_VIEW[s]), { w: W, h: H, d } = p.px; let x0 = W, x1 = 0, y0 = H, y1 = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4); for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
    cut.push({ k: `${n}:${si}`, w, h, ax: p.ax - x0, ay: p.ay - y0, d: b });
  }
  cut.sort((a, b) => b.h - a.h);
  { const W = 1024; let x = 0, y = 0, row = 0; const at2: Record<string, number[]> = {}; const pos = cut.map((c) => { if (x + c.w > W) { x = 0; y += row + 1; row = 0; } const q = [x, y]; x += c.w + 1; row = Math.max(row, c.h); return q; }), H = y + row, d = Buffer.alloc(W * H * 4);
    cut.forEach((c, i) => { const [X, Y] = pos[i]; for (let r = 0; r < c.h; r++) c.d.copy(d, ((Y + r) * W + X) * 4, r * c.w * 4, (r + 1) * c.w * 4); at2[c.k] = [X, Y, c.w, c.h, c.ax, c.ay]; });
    writeFileSync('godot/assets/fx/physician_fight_things.png', encodePng(W, H, d)); writeFileSync('godot/assets/fx/physician_fight_things.json', JSON.stringify(at2)); console.log(`what stands in the hall: ${cut.length} pictures, ${W} x ${H}, ${((W * H * 4) / 1e6).toFixed(1)} MB held`); }
}
if (arg('things')) { things(); process.exit(0); }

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
const cols = [...count].filter(([c]) => !clear(c)).sort((a, b) => b[1] - a[1]).map(([c]) => c);
const INK = cols.slice(0, 255);
const near = new Map<number, number>();
const dist = (a: number, b: number): number => ((a & 255) - (b & 255)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 * 1.4 + (((a >> 16) & 255) - ((b >> 16) & 255)) ** 2 + ((a >>> 24) - (b >>> 24)) ** 2 * 4;
INK.forEach((c, i) => near.set(c, i + 1));
for (const c of cols.slice(255)) near.set(c, INK.reduce((p, q, i) => (dist(c, q) < dist(c, INK[p]) ? i : p), 0) + 1);
// --- the sheets: a side's quiet lists together, each of its moves by itself
const dir = 'godot/assets/monsters', NAME = 'physician_fight';
for (const f of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png`).test(f)) rmSync(path.join(dir, f));
const QUIET = ['idle', 'walk', 'reel'], CLUB = ['clubidle', 'clubwalk'], RAT = ['ratidle', 'ratrun'];
const frames: number[][] = [], parts: unknown[] = [], at: number[] = [], sheets: string[] = [], groups: Record<string, number[]> = {};
const lens = ORDER.map(() => PA_LISTS.map(() => 0));
let mem = 0, disk = 0;
const partOf = new Map<string, number>();
for (const g of got) {
  const si = ORDER.indexOf(g.s as 'front'), v = new Uint32Array(g.b.buffer.slice(g.b.byteOffset, g.b.byteOffset + g.b.length));
  const heaps = [QUIET.filter((l) => lists.includes(l)), CLUB.filter((l) => lists.includes(l)), RAT.filter((l) => lists.includes(l)), ...lists.filter((l) => ![...QUIET, ...CLUB, ...RAT].includes(l)).map((l) => [l])].filter((h) => h.length);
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
writeFileSync(path.join(dir, `${NAME}.json`), JSON.stringify({ mark: 'anew', figure: NAME, sheets, frames, parts, lens, at, groups }));
const ink = new Uint8Array(256 * 4);
INK.forEach((c, i) => { ink[(i + 1) * 4] = c & 255; ink[(i + 1) * 4 + 1] = (c >> 8) & 255; ink[(i + 1) * 4 + 2] = (c >> 16) & 255; ink[(i + 1) * 4 + 3] = c >>> 24; });
// (NO COLOUR OF HIS STRONGER THAN 0.43, largest less smallest part, but what is in the glass: his brass, the red arm: so he stands beside the other bosses
// as one hand's work: tools/physician_line_up.py measures it)
{ const glass = new Set(JUICE.pale.map((c) => c.join())); for (let i = 0; i < ink.length; i += 4) { const c = [ink[i], ink[i + 1], ink[i + 2]], s = (Math.max(...c) - Math.min(...c)) / 255; if (s <= 0.44 || glass.has(c.join())) continue; const l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; c.forEach((v, n) => { ink[i + n] = Math.round(l + ((v - l) * 0.43) / s); }); } }
writeFileSync(path.join(dir, `${NAME}_ink.png`), encodePng(256, 1, Buffer.from(ink)));
// (the same list with what is in the glass, and its light on him, red, green or blue)
const packed = (c: readonly number[]): number => (c[0] | (c[1] << 8) | (c[2] << 16) | (255 << 24)) >>> 0;
for (const j of ['red', 'green', 'blue'] as const) { const q = ink.slice(); JUICE.pale.forEach((c, i) => { const k = INK.indexOf(packed(c)); if (k < 0) { console.log(`the glass's tone ${i} is not in his list`); return; } JUICE[j][i].forEach((v, n) => { q[(k + 1) * 4 + n] = v; }); }); writeFileSync(path.join(dir, `${NAME}_ink_${j}.png`), encodePng(256, 1, Buffer.from(q))); }
// --- his lists' names and paces, beside every monster's own
const listsFile = path.join(dir, 'lists.json'), info = readFileSync(listsFile, 'utf8'), all = JSON.parse(info);
const mine = { sides: 8, lists: PA_LISTS.map((l) => ({ name: l, fps: PA_MOVES[l].fps })) };
{ void all; writeFileSync(path.join(dir, 'physician_fight_lists.json'), JSON.stringify({ [NAME]: mine })); }
// --- where the middle of the glass, the quill's point and the lens are in each picture: dots from his floor point (list by list, side by side)
const keysOf: Record<string, number[][][]> = {};
for (const g of got) for (const [l, i, ...v] of JSON.parse(readFileSync(path.join(tmp, `${g.s}.keys.json`), 'utf8')) as [string, number, ...number[]][]) ((keysOf[l] ??= [])[ORDER.indexOf(g.s as 'front')] ??= [])[i] = v.map(Math.round);
writeFileSync(path.join(dir, `${NAME}_keys.json`), JSON.stringify(keysOf));
things();
rmSync(tmp, { recursive: true });
console.log(`${frames.length} pictures, ${sheets.length} sheets, ${cols.length} colours; ${(mem / 1e6).toFixed(1)} MB if all were held (a side: ${(mem / 8e6).toFixed(1)}), ${(disk / 1e6).toFixed(1)} MB on disk; ${Math.round((performance.now() - t0) / 1000)} s`);
