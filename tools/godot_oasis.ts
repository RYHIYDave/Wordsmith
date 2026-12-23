// THE OASIS TOWN baked for Godot (art/oasis.ts; read by godot/scripts/oasis.gd): godot/assets/oasis/
//   <place>_ground.png            the ground whole; <place>_1.png, <place>_2.png: what stands, and the cloth roofs, cut into slices by depth
//   land.json                     where every slice, lamp and foe is; layout.json, monsters.json: the grid and the horde, as every floor's
//   npx tsx tools/godot_oasis.ts [place ...] [--look <dir>]     (the arena by itself: npx tsx tools/godot_oasis.ts arena)
//     (--look: also each place put together, a picture to judge by)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { PLACES, SPAN } from '../src/art/oasis';
import { look, rnd, vn } from '../src/art/oasis_trace';
import type { Dot } from '../src/art/oasis_trace';
import { encodePng } from './png.mjs';

// (the djinn's square is wider than the rest: his camera stands further off)
const BIG = process.argv.includes('arena');
export const W = BIG ? 1984 : 1440, H = BIG ? 1200 : 800, X0 = -W / 2, Y0 = BIG ? -640 : -400;
const OUT = 'godot/assets/oasis';
const HANDS = 4;
const args = process.argv.slice(2);
const opt = (k: string): string => (args.includes(k) ? args[args.indexOf(k) + 1] : '');
const TMP = path.join(os.tmpdir(), 'oasis');
fs.mkdirSync(TMP, { recursive: true });
/** The layers: 1 the ground and what stands, 2 the cloth roofs. A dot: r g b fire (bytes), then d, t, id (floats). */
const LAYERS = [1, 2];

if (args[0] === '--hand') {
  const [, name, hand] = args;
  const P = PLACES[name]();
  P.W.seal();
  const rows = Array.from({ length: H }, (_, y) => y).filter((y) => Math.floor(y / 8) % HANDS === Number(hand));
  const dot: Dot = { r: 0, g: 0, b: 0, d: 0, t: 0, id: 0, fire: 0 };
  for (const l of LAYERS) {
    const c = new Uint8Array(rows.length * W * 4), f = new Float32Array(rows.length * W * 3).fill(-1e6);
    rows.forEach((y, j) => {
      for (let x = 0; x < W; x++) {
        if (!look(P.W, x + X0, y + Y0, l, dot)) continue;
        const i = j * W + x;
        c[i * 4] = Math.min(255, dot.r * 255); c[i * 4 + 1] = Math.min(255, dot.g * 255); c[i * 4 + 2] = Math.min(255, dot.b * 255); c[i * 4 + 3] = 100 + dot.fire;
        f[i * 3] = dot.d; f[i * 3 + 1] = dot.t; f[i * 3 + 2] = dot.id;
      }
    });
    fs.writeFileSync(`${TMP}/${name}_${l}_${hand}`, Buffer.concat([Buffer.from(c.buffer), Buffer.from(f.buffer)]));
  }
  process.exit(0);
}

type Lay = { c: Uint8Array; f: Float32Array };
const read = (name: string, l: number): Lay => {
  const c = new Uint8Array(W * H * 4), f = new Float32Array(W * H * 3);
  for (let h = 0; h < HANDS; h++) {
    const b = fs.readFileSync(`${TMP}/${name}_${l}_${h}`), rows = Array.from({ length: H }, (_, y) => y).filter((y) => Math.floor(y / 8) % HANDS === h), n = rows.length * W;
    const bc = b.subarray(0, n * 4), bf = new Float32Array(b.buffer.slice(b.byteOffset + n * 4, b.byteOffset + n * 16));
    rows.forEach((y, j) => { c.set(bc.subarray(j * W * 4, (j + 1) * W * 4), y * W * 4); f.set(bf.subarray(j * W * 3, (j + 1) * W * 3), y * W * 3); });
  }
  return { c, f };
};
const HOT = [['#7c2214', '#c43a14', '#f0761c', '#ffb83c', '#fff0b0'], ['#7a1058', '#c0206a', '#ff4f8a', '#ffb070', '#fff0a0']].map((r) => r.map((s) => [1, 3, 5].map((k) => parseInt(s.slice(k, k + 2), 16))));
/** THE INK between a thing and what is far behind it, the light along its upper edge; then FLAMES, grown up from every dot that burns. */
function finish(L: Lay, seed: number): void {
  const { c, f } = L, src = c.slice(), id = (i: number): number => f[i * 3 + 2], t = (i: number): number => f[i * 3 + 1];
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x;
    if (src[i * 4 + 3] !== 100) continue;
    let ink = false, edge = false;
    for (const k of [i - 1, i + 1, i - W, i + W]) {
      if (src[k * 4 + 3] === 0) continue;
      const q = t(i) - t(k);
      if (q > 0.5 || (q > 0.12 && id(k) !== id(i))) ink = true;
      if ((k === i - 1 || k === i - W) && q < -0.7) edge = true;
    }
    if (ink) { c[i * 4] = src[i * 4] * 0.5 + 6; c[i * 4 + 1] = src[i * 4 + 1] * 0.46 + 4; c[i * 4 + 2] = src[i * 4 + 2] * 0.56 + 14; }
    else if (edge && id(i) > 0) for (let q = 0; q < 3; q++) c[i * 4 + q] = Math.min(255, src[i * 4 + q] * 1.22 + 8);
  }
  for (let x = 2; x < W - 2; x++) for (let y = 0; y < H; y++) {
    const i = y * W + x;
    if (src[i * 4 + 3] > 100) continue;
    for (let k = 1; k < 92; k++) {
      const X = Math.round(x + (2.6 * Math.sin(y * 0.16 + x * 0.05 + seed) + 1.6 * Math.sin(y * 0.37 + seed * 2)) * Math.min(1, k / 14)), j = (y + k) * W + X;
      if (y + k >= H || X < 0 || X >= W) break;
      const h = src[j * 4 + 3];
      if (h <= 100) continue;
      const n = vn(X / (h > 102 ? 9 : 6), (y + k) / 60, seed + 3) * 0.7 + 0.3 * rnd(Math.floor(X / 2), 3, seed), tall = h > 102 ? 1.75 : 1, most = 52 * tall * Math.max(0, n - 0.27) ** 1.2 * 1.35;
      if (t(i) < t(j) - 0.5) continue;
      if (k > most) break;
      const q = k / most, r = HOT[h % 2 ? 0 : 1][q < 0.1 ? 4 : q < 0.34 ? 3 : q < 0.68 ? 2 : q < 0.88 ? 1 : 0];
      c[i * 4] = r[0]; c[i * 4 + 1] = r[1]; c[i * 4 + 2] = r[2]; c[i * 4 + 3] = 200;
      f[i * 3] = f[j * 3] + 0.02; f[i * 3 + 1] = f[j * 3 + 1]; f[i * 3 + 2] = id(j);
      break;
    }
  }
}
type Slice = { d: number; x: number; y: number; w: number; h: number; sx: number; sy: number; at: number[] };
/** What stands, cut by thing and by how far forward, on one sheet. */
function cut(L: Lay): { slices: Slice[]; w: number; h: number; px: Uint8Array } {
  const by = new Map<string, number[]>();
  for (let i = 0; i < W * H; i++) {
    if (L.c[i * 4 + 3] === 0 || L.f[i * 3 + 2] < 1) continue;
    const k = `${L.f[i * 3 + 2]}:${Math.floor(L.f[i * 3])}`, l = by.get(k);
    if (l) l.push(i); else by.set(k, [i]);
  }
  const slices = [...by].map(([k, at]): Slice => {
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (const i of at) { const x = i % W, y = (i / W) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return { d: Number(k.split(':')[1]) + 0.5, x: x0 + X0, y: y0 + Y0, w: x1 - x0 + 1, h: y1 - y0 + 1, sx: 0, sy: 0, at };
  }).sort((a, b) => b.h - a.h);
  const w = 2048, shelves: { y: number; h: number; x: number }[] = [];
  let h = 0;
  for (const s of slices) {
    let q = shelves.find((o) => o.x + s.w <= w && s.h <= o.h);
    if (!q) shelves.push((q = { y: h, h: s.h, x: 0 })), (h += s.h + 1);
    s.sx = q.x; s.sy = q.y; q.x += s.w + 1;
  }
  if (h > 4096) throw new Error(`a sheet ${h} high`);
  const px = new Uint8Array(w * h * 4);
  for (const s of slices) for (const i of s.at) {
    const o = ((s.sy + ((i / W) | 0) + Y0 - s.y) * w + s.sx + (i % W) + X0 - s.x) * 4;
    px[o] = L.c[i * 4]; px[o + 1] = L.c[i * 4 + 1]; px[o + 2] = L.c[i * 4 + 2]; px[o + 3] = 255;
  }
  return { slices, w, h, px };
}

if (BIG && args.filter((a) => PLACES[a]).length > 1 && args[0] !== '--hand') throw new Error('the arena is baked by itself');
const names = args.filter((a, i) => PLACES[a] && args[i - 1] !== '--look');
const doing = names.length ? names : Object.keys(PLACES).filter((n) => n !== 'arena');
const t0 = Date.now();
fs.mkdirSync(OUT, { recursive: true });
const landFile = `${OUT}/land.json`;
const land = fs.existsSync(landFile) ? JSON.parse(fs.readFileSync(landFile, 'utf8')) : { places: {} };
for (const name of doing) {
  await Promise.all(Array.from({ length: HANDS }, (_, i) => new Promise<void>((ok, no) => { spawn(process.execPath, [...process.execArgv, process.argv[1], '--hand', name, String(i)], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`${name} ${i}: ${c}`)) : ok())); })));
  const P = PLACES[name](), [A, B] = LAYERS.map((l) => read(name, l));
  finish(A, 1); finish(B, 2);
  // THE GROUND: under what stands it is never seen, so it is left dark there
  const g = new Uint8Array(W * H * 4);
  for (let i = 0; i < W * H; i++) { const on = A.f[i * 3 + 2] < 1; g[i * 4] = on ? A.c[i * 4] : 12; g[i * 4 + 1] = on ? A.c[i * 4 + 1] : 10; g[i * 4 + 2] = on ? A.c[i * 4 + 2] : 30; g[i * 4 + 3] = 255; }
  fs.writeFileSync(`${OUT}/${name}_ground.png`, encodePng(W, H, g));
  const sheets = [A, B].map(cut);
  sheets.forEach((s, k) => fs.writeFileSync(`${OUT}/${name}_${k + 1}.png`, encodePng(s.w, Math.max(1, s.h), s.px)));
  land.places[name] = {
    x: X0, y: Y0, foes: P.foes, walls: P.walls, glows: P.W.glows.map((q) => q.map((v) => Math.round(v * 100) / 100)),
    stands: sheets[0].slices.map((s) => [s.d, s.x, s.y, s.w, s.h, s.sx, s.sy]), roofs: sheets[1].slices.map((s) => [s.d, s.x, s.y, s.w, s.h, s.sx, s.sy]),
  };
  if (opt('--look')) {
    const o = new Uint8Array(W * H * 4);
    for (let i = 0; i < W * H; i++) { const L = B.c[i * 4 + 3] && B.f[i * 3] > A.f[i * 3] - 0.01 && B.f[i * 3 + 1] < A.f[i * 3 + 1] ? B : A; o.set(L.c.subarray(i * 4, i * 4 + 3), i * 4); o[i * 4 + 3] = 255; }
    const w = BIG ? W : 1266, h = BIG ? H : 585, ox = BIG ? 0 : 87, oy = BIG ? 0 : 108, v = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) v.set(o.subarray(((y + oy) * W + ox) * 4, ((y + oy) * W + ox + w) * 4), y * w * 4);
    fs.writeFileSync(`${opt('--look')}/${name}.png`, encodePng(w, h, v));
  }
  console.log(`${name}: ${P.W.solids.length} solids, ${P.W.lamps.length} lights, ${sheets.map((s) => `${s.slices.length} slices on ${s.w} x ${s.h}`).join(', ')}; ${Math.round((Date.now() - t0) / 1000)} s`);
}
// THE GRID AND THE HORDE: the game's own monsters standing in for the desert's
const NAMES = Object.keys(PLACES), w = SPAN * NAMES.length, h = SPAN;
land.w = w; land.h = h;
const walk = new Array(w * h).fill(0) as number[];
const from = (f: string, k: string): Record<string, unknown> => {
  const all: Record<string, unknown>[] = JSON.parse(fs.readFileSync(`godot/assets/${f}/monsters.json`, 'utf8')).monsters.filter((m: Record<string, unknown>) => m.kind === k);
  const m = all.find((e) => !e.elite && !e.champion && !e.rarity) ?? all[0];
  if (!m) throw new Error(`no ${k} on ${f}`);
  return { ...m, elite: false, champion: false, rarity: undefined };
};
const KIND: Record<string, Record<string, unknown>> = { skeleton: from('floor1', 'skeleton'), archer: from('floor1', 'archer'), brute: from('floor1', 'brute'), scorpion: from('floor8', 'scorpion'), cultist: from('floor10', 'dagger') };
const monsters: unknown[] = [];
NAMES.forEach((name, n) => {
  const q = land.places[name];
  if (!q) return;
  const cx = n * SPAN + SPAN / 2, cy = SPAN / 2;
  q.at = [cx, cy];
  for (let y = 3; y < SPAN - 3; y++) for (let x = 3; x < SPAN - 3; x++) {
    const X = x - SPAN / 2 + 0.5, Y = y - SPAN / 2 + 0.5;
    if (!q.walls.some((r: number[]) => X > r[0] - 0.2 && X < r[2] + 0.2 && Y > r[1] - 0.2 && Y < r[3] + 0.2)) walk[y * w + n * SPAN + x] = 1;
  }
  for (const [k, x, y] of q.foes) monsters.push({ ...KIND[k], id: monsters.length + 1, x: cx + x, y: cy + y, packId: monsters.length + 1, state: 'chase', words: [], carries: [], half: [] });
});
const defs = Object.assign({}, ...['floor1', 'floor8', 'floor10'].map((f) => JSON.parse(fs.readFileSync(`godot/assets/${f}/monsters.json`, 'utf8')).defs));
// THE DJINN'S SQUARE ON THE SMALL MAP: its own ways, not a flat field: the paving between the houses, the arches and the streets out of it
const tiles = walk.map(() => 1);
{
  const n = NAMES.indexOf('arena'), [cx, cy] = [2, 2];
  const WAYS = [[-13.6, -11, 12.8, 12.6, 1], [1.4, 12.6, 12.6, 19, 1], [12.8, -6, 19, -0.4, 1], [-1.4, -15.5, 1.6, -11, 0], [-18, -1, -13.6, 1.7, 0]];
  const STALLS = [[-6.8, -10, -4, -8.6], [4.6, -10.1, 7.4, -8.7], [-12.6, -7.2, -11.2, -4.4], [-12.5, 5, -11.1, 7.8]];
  const within = (r: number[], X: number, Y: number): boolean => X > r[0] && X < r[2] && Y > r[1] && Y < r[3];
  for (let y = 0; y < SPAN; y++) for (let x = 0; x < SPAN; x++) {
    const X = x - SPAN / 2 + 0.5 - cx, Y = y - SPAN / 2 + 0.5 - cy, i = y * w + n * SPAN + x, way = WAYS.find((r) => within(r, X, Y)), stall = STALLS.some((r) => within(r, X, Y));
    tiles[i] = way && !stall ? 1 : 0;
    if (!way || stall || !way[4]) walk[i] = 0;
  }
}
const start = { x: SPAN / 2, y: SPAN / 2 }, zero = walk.map(() => 0);
fs.writeFileSync(`${OUT}/monsters.json`, JSON.stringify({ hero: start, monsters, defs }));
fs.writeFileSync(`${OUT}/layout.json`, JSON.stringify({
  depth: 7, seed: 1, w, h, title: { name: 'The Oasis Town', level: '' }, ways: null, body: null, tiles, variant: zero, cut: null, height: null, walk, low: zero,
  stair: null, step: null, open: walk, start: { ...start, fx: 0.7071, fy: 0.7071 }, boss: start,
  rooms: [{ id: 0, x: 2, y: 2, w: w - 4, h: h - 4, kind: 'start', path: 0 }], props: [], doors: [], stairs: [], waypoint: null, hazards: [], levers: [], packs: [], arena: null,
}));
fs.writeFileSync(landFile, JSON.stringify(land));
