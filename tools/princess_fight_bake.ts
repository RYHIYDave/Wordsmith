// THE PRINCESS'S FIGHT, BAKED FOR GODOT (src/art/princess_flock.ts, _moves.ts): the swan and she, each as princess_anew_bake.ts bakes her, one byte a dot:
//   npx tsx tools/princess_fight_bake.ts swan      godot/assets/monsters/princess_swan*      one bird, eight sides, shown eleven times
//   npx tsx tools/princess_fight_bake.ts her       godot/assets/monsters/princess_fight*     she with her train and crown
// `lists=run,fly` or `sides=front` only for a look (the rest as it stands is lost); `look=<dir>` a sheet of pictures there and nothing baked.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { paintPw } from '../src/art/princess_anew';
import { Solid7, paint7 } from '../src/art/anew_solid';
import { edge } from '../src/art/kit';
import { ENEMY_RIM } from '../src/art/mkit';
import { stage } from '../src/art/skin';
import { swan } from '../src/art/princess_flock';
import { heap } from '../src/art/princess_heap';
import { BIG, HER_LISTS, SWAN_LISTS, herFrame } from '../src/art/princess_flock_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
/** HER ENTRANCE'S OWN: the largest heap closed to open, its half behind her and its half before her; she standing up in it; great wings close by the eye. One side. */
const BY = ['side', 'sideL', 'frontL', 'toward'] as const;
const SCENE = [{ name: 'heapB', fps: 12, n: 15 }, { name: 'heapF', fps: 12, n: 15 }, { name: 'stand', fps: 15, n: 22 }, ...BY.map((_, i) => ({ name: `by${i}`, fps: 12, n: 6, loop: true }))];
const WHAT = process.argv[2] === 'her' ? 'her' : process.argv[2] === 'scene' ? 'scene' : 'swan', HERS = HER_LISTS.filter((l) => l.name !== 'stand'), ALL: { name: string; fps: number; n: number; loop?: boolean }[] = WHAT === 'her' ? HERS : WHAT === 'scene' ? SCENE : SWAN_LISTS, NAMES = ALL.map((l) => l.name), NAME = WHAT === 'her' ? 'princess_fight' : WHAT === 'scene' ? 'princess_heap' : 'princess_swan';
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
const lists = arg('lists')?.split(',') ?? [...NAMES];
const sides = arg('sides')?.split(',') ?? (WHAT === 'scene' ? ['front'] : [...ORDER]);

/** One picture, and its floor point in it. */
function paint(list: string, i: number, side: 'front'): { d: Uint8ClampedArray; w: number; h: number; ax: number; ay: number } {
  const view = EIGHT_VIEW[side];
  if (list.startsWith('heap') || list.startsWith('by')) {
    const by = list.startsWith('by'), W = by ? 640 : 460, H = by ? 560 : 340, X = W / 2, Y = by ? 330 : 210, k = by ? 3 : 1, v2 = by ? EIGHT_VIEW[BY[Number(list[2])]] : view, b = new Solid7(), st = stage(v2, X, Y, { w: W, h: H }), nr = stage(view, 0, 0, { w: 4, h: 4 });
    if (by) { const u = (i / 6) * Math.PI * 2; swan(b, { at: [0, 0, 0], yaw: 0, neck: 'fly', wings: [14 + 36 * Math.cos(u), 5 - 5 * Math.sin(u)], pitch: 12, gape: 0.6 }); for (const s of b.stuffs) if (s.whole) s.whole *= 6; for (const q of b.tris) (q as { p: unknown }).p = q.p.map((p) => p.map((c) => c * k)); }
    else heap(b, i / 14, (v) => (v[2] === 1 ? list === 'heapF' : nr.near(v) > 0 === (list === 'heapF')));
    const px = paint7(b, st, [], W, H, null).px; edge(px, ENEMY_RIM);
    return { d: px.d as Uint8ClampedArray, w: W, h: H, ax: X, ay: Y };
  }
  if (WHAT === 'her' || list === 'stand') {
    const q = herFrame(HER_LISTS.find((l) => l.name === list)!, i), p = paintPw(q.fr, view, { bare: q.bare, more: q.more }, null, ENEMY_RIM, BIG), d = p.px.d as Uint8ClampedArray, W = p.px.w, H = p.px.h;
    // (sinking into her own feathers: nothing of her under the grass)
    if (q.clip) for (let y = p.ay + 13; y < H; y++) for (let x = 0; x < W; x++) d[(y * W + x) * 4 + 3] = 0;
    // (loose dots in the air: the burning hairs of the crown she no longer has)
    const seen = new Uint8Array(W * H);
    for (let k = 0; k < seen.length; k++) { if (seen[k] || !d[k * 4 + 3]) continue; const h = [k]; seen[k] = 1; for (let j = 0; j < h.length; j++) for (const e of [-1, 1, -W, W, W + 1, W - 1, 1 - W, -W - 1]) { const n = h[j] + e; if (n >= 0 && n < seen.length && !seen[n] && d[n * 4 + 3]) { seen[n] = 1; h.push(n); } } if (h.length < 7) for (const n of h) d[n * 4 + 3] = 0; }
    return { d, w: W, h: H, ax: p.ax, ay: p.ay };
  }
  const L = SWAN_LISTS[NAMES.indexOf(list)], b = new Solid7(), st = stage(view, 130, 130, { w: 260, h: 220 });
  swan(b, L.at(L.loop ? i / L.n : i / (L.n - 1), i));
  const px = paint7(b, st, [], 260, 220, null).px; edge(px, ENEMY_RIM);
  return { d: px.d as Uint8ClampedArray, w: 260, h: 220, ax: 130, ay: 130 };
}
interface Meta { list: string; i: number; w: number; h: number; ax: number; ay: number; at: number; lights: unknown[] }
if (arg('worker')) {
  // --- one side's lists painted, their pictures cut to size, into one file
  const [side, out] = (arg('worker') as string).split('|');
  const metas: Meta[] = [], bufs: Buffer[] = [];
  let at = 0;
  for (const list of lists) {
    for (let i = 0; i < ALL[NAMES.indexOf(list)].n; i++) {
      const p = paint(list, i, side as 'front'), { w: W, h: H, d } = p;
      let x0 = W, x1 = -1, y0 = H, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < 0) { x0 = p.ax; x1 = x0; y0 = p.ay; y1 = y0; }
      if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) console.log(`CUT by its canvas: ${side} ${list} ${i}`);
      const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
      for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
      metas.push({ list, i, w, h, ax: p.ax - x0, ay: p.ay - y0, at, lights: [] });
      bufs.push(b);
      at += b.length;
    }
  }
  writeFileSync(`${out}.bin`, Buffer.concat(bufs));
  writeFileSync(`${out}.json`, JSON.stringify(metas));
  process.exit(0);
}

if (arg('look')) {
  // (every other picture of each list from two sides, one row a list)
  const rows = lists.map((l) => sides.slice(0, 2).flatMap((sd) => Array.from({ length: Math.min(8, ALL[NAMES.indexOf(l)].n) }, (_, k) => paint(l, Math.floor((k * ALL[NAMES.indexOf(l)].n) / Math.min(8, ALL[NAMES.indexOf(l)].n)), sd as 'front'))));
  const cw = Number(arg('cw') ?? 130), ch = Number(arg('ch') ?? 120), W = cw * 16, H = ch * rows.length, o = Buffer.alloc(W * H * 4); for (let k = 0; k < W * H; k++) o.set([46, 64, 46, 255], k * 4);
  rows.forEach((r2, ri) => r2.forEach((p, ci) => { for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const X = x - Math.round(cw * 0.5) + p.ax, Y = y - Math.round(ch * 0.8) + p.ay; if (X < 0 || Y < 0 || X >= p.w || Y >= p.h) continue; const k = (Y * p.w + X) * 4; if (p.d[k + 3] > 60) o.set([p.d[k], p.d[k + 1], p.d[k + 2], 255], ((ri * ch + y) * W + ci * cw + x) * 4); } }));
  writeFileSync(arg('look') as string, encodePng(W, H, o)); process.exit(0);
}
const t0 = performance.now();
const tmp = mkdtempSync(path.join(tmpdir(), 'pw-'));
const queue = [...sides];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let s = queue.shift(); s; s = queue.shift()) {
    const side = s;
    await new Promise<void>((ok, no) => {
      const c = spawn(process.execPath, ['--import', 'tsx', process.argv[1], WHAT, `worker=${side}|${path.join(tmp, side)}`, `lists=${lists.join(',')}`], { stdio: 'inherit' });
      c.on('exit', (code) => (code ? no(new Error(`${side}: ${code}`)) : ok()));
    });
    console.log(`${side} painted, ${Math.round((performance.now() - t0) / 1000)} s`);
  }
}));
// --- her list of colours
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
const dir = 'godot/assets/monsters';
for (const f of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png`).test(f)) rmSync(path.join(dir, f));
const QUIET = WHAT === 'scene' ? ['heapB', 'heapF'] : WHAT === 'her' ? ['idle', 'walk', 'reel', 'point'] : ['idle', 'run', 'runLow', 'attack', 'dart', 'land', 'fall', 'dazed'];
const frames: number[][] = [], parts: unknown[] = [], at: number[] = [], sheets: string[] = [], groups: Record<string, number[]> = {};
const lens = ORDER.map(() => NAMES.map(() => 0));
let mem = 0, disk = 0;
const partOf = new Map<string, number>();
for (const g of got) {
  const si = ORDER.indexOf(g.s as 'front'), v = new Uint32Array(g.b.buffer.slice(g.b.byteOffset, g.b.byteOffset + g.b.length));
  const heaps = [QUIET.filter((l) => lists.includes(l)), ...lists.filter((l) => !QUIET.includes(l)).map((l) => [l])].filter((h) => h.length);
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
      const li = NAMES.indexOf(m.list);
      at.push(si, li, m.i, frames.length);
      frames.push([n, X, Y, m.w, m.h, partOf.get(key)!]);
      lens[si][li] = Math.max(lens[si][li], m.i + 1);
    });
    const png = encodeGrey(best.w, best.h, d);
    sheets.push(`${NAME}-${n}.png`);
    writeFileSync(path.join(dir, `${NAME}-${n}.png`), png);
    for (const l of heap) (groups[`${si}:${NAMES.indexOf(l)}`] ??= []).push(n);
    mem += best.w * best.h; disk += png.length;
  }
}
writeFileSync(path.join(dir, `${NAME}.json`), JSON.stringify({ mark: 'anew', figure: NAME, sheets, frames, parts, lens, at, groups }));
const ink = new Uint8Array(256 * 4);
INK.forEach((c, i) => { ink[(i + 1) * 4] = c & 255; ink[(i + 1) * 4 + 1] = (c >> 8) & 255; ink[(i + 1) * 4 + 2] = (c >> 16) & 255; ink[(i + 1) * 4 + 3] = c >>> 24; });
writeFileSync(path.join(dir, `${NAME}_ink.png`), encodePng(256, 1, Buffer.from(ink)));
// --- her lists' names and paces, beside every monster's own
writeFileSync(path.join(dir, `${NAME}_lists.json`), JSON.stringify({ [NAME]: { sides: 8, lists: ALL.map((l) => ({ name: l.name, fps: l.fps })) } }));
rmSync(tmp, { recursive: true });
console.log(`${frames.length} pictures, ${sheets.length} sheets, ${cols.length} colours; ${(mem / 1e6).toFixed(1)} MB in memory if all were held (a side: ${(mem / 8e6).toFixed(1)}), ${(disk / 1e6).toFixed(1)} MB on disk; ${Math.round((performance.now() - t0) / 1000)} s`);
