// WHAT THE FLESHMANCER PAINTED ANEW SENDS OUT, BAKED FOR GODOT (src/art/fleshmancer_anew_fx.ts):
//   npx tsx tools/fleshmancer_anew_fx_bake.ts               godot/assets/fx/fleshanew.json, its sheets (a byte a dot) and its list of colours
//   npx tsx tools/fleshmancer_anew_fx_bake.ts look <out.png>  a sheet of them to look at, nothing written
// `films`: name to [first picture, how many]; `pics`: [sheet, x, y, w, h, off x, off y], dots from the point it stands at.
import { readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { Px } from '../src/engine/px';
import { FIRE_HIT, FA_MOVES, stoodAt } from '../src/art/fleshmancer_anew_moves';
import { BOY_HIT, BOY_MOVES, BOY_STOP } from '../src/art/fleshmancer_boy_moves';
import { staffOfAnew } from '../src/art/fleshmancer_anew';
import * as F from '../src/art/fleshmancer_anew_fx';
import { TILE3 } from '../src/art/new_mobs3';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const look = process.argv[2] === 'look';
// (the root of the stream: where the skull's jaws are while it pours, the mean of it)
{
  let r = 0, z = 0, n = 0;
  for (let t = FIRE_HIT + 0.1; t < 2.2; t += 0.05) { const g = stoodAt(FA_MOVES.fire, t), s = staffOfAnew(g.s, g.x).skull; r += Math.hypot(s[0], s[1]) / TILE3; z += s[2]; n++; }
  F.STREAM_ROOT.r = r / n + 0.12;
  F.STREAM_ROOT.z = z / n - 5;
  console.log(`the stream's root: ${F.STREAM_ROOT.r.toFixed(2)} tiles before him, ${F.STREAM_ROOT.z.toFixed(1)} dots up`);
}
// (his apprentice's: from his open hand)
{
  let r = 0, z = 0, n = 0;
  for (let t = BOY_HIT + 0.05; t < BOY_STOP; t += 0.04) { const h = stoodAt(BOY_MOVES.attack, t).s.handL; r += Math.hypot(h[0], h[1]) / TILE3; z += h[2]; n++; }
  F.BOY_ROOT.r = r / n + 0.2;
  F.BOY_ROOT.z = z / n - 3;
  console.log(`the apprentice's: ${F.BOY_ROOT.r.toFixed(2)} tiles, ${F.BOY_ROOT.z.toFixed(1)} dots up`);
}
type Cell = { name: string; px: Px; ax: number; ay: number };
const cells: Cell[] = [];
const TAU = Math.PI * 2;
const add = (name: string, p: { px: Px; ax: number; ay: number }): void => { cells.push({ name, ...p }); };
const every = (n: number, f: (i: number) => void, some: number[]): void => { for (let i = 0; i < n; i++) if (!look || some.includes(i)) f(i); };
every(F.SHARD_WAYS, (w) => { for (let r = 0; r < F.SHARD_ROLLS; r++) if (!look || r < 2) add('shard', F.paintShard((w / F.SHARD_WAYS) * TAU, 0.0, (r / F.SHARD_ROLLS) * TAU)); }, [0, 3, 6, 10, 20]);
F.SHARD_UPS.forEach((u, k) => every(F.SHARD_WAYS, (w) => add(`up${k}`, F.paintShard((w / F.SHARD_WAYS) * TAU, u, k * 1.3)), [3]));
for (let k = 0; k < 3; k++) every(F.BURST_N, (i) => add(`burst${k}`, F.paintBurst(i, k)), k ? [] : [0, 2, 5]);
for (let k = 0; k < F.ARM_KINDS; k++) every(F.ARM_N, (i) => add(`arm${k}`, F.paintArm(i, k)), k === 0 ? [0, 1, 3, 6, 9, 16] : [5]);
for (let k = 0; k < F.FLAME_KINDS; k++) every(F.FLAME_N, (i) => add(`flame${k}`, F.paintFlame(i, k)), [k * 2]);
every(F.SWELL.all, (i) => add('swell', F.paintSwell(i, true)), [6, 13, 19, 21, 24, 30]);
every(F.SMALL.all, (i) => add('small', F.paintSwell(i, false)), [10, 17, 20, 28]);
every(F.STREAM_WAYS, (w) => { for (let k = 0; k < F.STREAM_N; k++) if (!look || k === 0) add('stream', F.paintStream((w / F.STREAM_WAYS) * TAU, k)); }, [0, 4, 13, 26]);
const flats: [string, { dark: Px; glow: Px; ax: number; ay: number }][] = [...[0, 1, 2].map((k) => [`lane${k}`, F.flatLane(k)] as [string, never]), ...[0, 1, 2, 3, 4].map((i) => [`ring${i}`, F.flatRing(i)] as [string, never]), ...[0, 1].map((k) => [`char${k}`, F.flatChar(k)] as [string, never])];
for (const [n, f] of flats) { add(`${n}d`, { px: f.dark, ax: f.ax, ay: f.ay }); add(`${n}g`, { px: f.glow, ax: f.ax, ay: f.ay }); }
// HIS APPRENTICE'S OWN SET (`boy:`), in files of its own, fleshboy: his fire and what it leaves, and the floor broken where his dead come up
every(F.STREAM_WAYS, (w) => { for (let k = 0; k < F.STREAM_N; k++) if (!look || k === 0) add('boy:stream', F.paintStream((w / F.STREAM_WAYS) * TAU, k, F.BOY_ROOT)); }, [0, 4, 13, 26]);
for (const c of [...cells]) if (/^(flame|small)/.test(c.name)) cells.push({ ...c, name: `boy:${c.name}` });
for (const k of [0, 1]) { const f = F.flatChar(k, 3.1, 24); add(`boy:char${k}d`, { px: f.dark, ax: f.ax, ay: f.ay }); add(`boy:char${k}g`, { px: f.glow, ax: f.ax, ay: f.ay }); }

// --- cut to size
const cut = cells.map((c) => {
  const { w: W, h: H, d } = c.px;
  let x0 = W, x1 = -1, y0 = H, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) x0 = x1 = y0 = y1 = 0;
  if (!/^(boy:)?(lane|ring|char)/.test(c.name) && (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1)) console.log(`CUT by its canvas: ${c.name}`);
  return { ...c, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
});
type Cut = (typeof cut)[number];
const pack = (max: number, cut: Cut[]): { pos: number[][]; sizes: number[][] } => {
  const order = cut.map((_, i) => i).sort((a, b) => cut[b].h - cut[a].h), pos: number[][] = [], sizes: number[][] = [[0, 0]];
  let x = 0, y = 0, row = 0, s = 0;
  for (const i of order) {
    const c = cut[i];
    if (x + c.w > max) { x = 0; y += row + 1; row = 0; }
    if (y + c.h > max) { s++; sizes.push([0, 0]); x = y = row = 0; }
    pos[i] = [s, x, y];
    x += c.w + 1; row = Math.max(row, c.h);
    sizes[s] = [Math.max(sizes[s][0], x), Math.max(sizes[s][1], y + row)];
  }
  return { pos, sizes };
};
if (look) {
  const { pos, sizes } = pack(1500, cut);
  const [W, H] = sizes[0], K = 1, o = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) { o[i * 4] = 44; o[i * 4 + 1] = 42; o[i * 4 + 2] = 56; o[i * 4 + 3] = 255; }
  cut.forEach((c, n) => { if (pos[n][0]) return; for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const i = ((c.y0 + y) * c.px.w + c.x0 + x) * 4, a = c.px.d[i + 3] / 255, q = ((pos[n][2] + y) * W + pos[n][1] + x) * 4; if (a) for (let k = 0; k < 3; k++) o[q + k] = c.px.d[i + k] * a + o[q + k] * (1 - a); } });
  void K;
  writeFileSync(process.argv[3], encodePng(W, H, o));
  process.exit(0);
}
const col = new Map<number, number>();
const key = (d: Uint8ClampedArray, i: number): number => ((d[i + 3] << 24) | (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]) >>> 0;
const seen = new Map<number, number>();
for (const c of cut) for (let i = 0; i < c.px.d.length; i += 4) if (c.px.d[i + 3]) { const k = key(c.px.d, i); seen.set(k, (seen.get(k) ?? 0) + 1); }
const INK = [...seen].sort((a, b) => b[1] - a[1]).map(([k]) => k).slice(0, 255);
INK.forEach((k, i) => col.set(k, i + 1));
const far = (a: number, b: number): number => [0, 8, 16, 24].reduce((s, q) => s + (((a >>> q) & 255) - ((b >>> q) & 255)) ** 2, 0);
for (const k of seen.keys()) if (!col.has(k)) col.set(k, INK.reduce((p, q, i) => (far(k, q) < far(k, INK[p]) ? i : p), 0) + 1);
const dir = 'godot/assets/fx';
const ink = Buffer.alloc(1024);
INK.forEach((k, i) => { ink[(i + 1) * 4] = (k >>> 16) & 255; ink[(i + 1) * 4 + 1] = (k >>> 8) & 255; ink[(i + 1) * 4 + 2] = k & 255; ink[(i + 1) * 4 + 3] = k >>> 24; });
writeFileSync(path.join(dir, 'fleshanew_ink.png'), encodePng(256, 1, ink));
for (const [NAME, own] of [['fleshanew', cut.filter((c) => !c.name.startsWith('boy:'))], ['fleshboy', cut.filter((c) => c.name.startsWith('boy:')).map((c) => ({ ...c, name: c.name.slice(4) }))]] as const) {
  const { pos, sizes } = pack(2040, own as Cut[]);
  for (const f of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png$`).test(f)) rmSync(path.join(dir, f));
  let mem = 0, disk = 0;
  const data = sizes.map(([w, h]) => new Uint8Array(w * h));
  own.forEach((c, n) => { const [s, X, Y] = pos[n], w = sizes[s][0]; for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const i = ((c.y0 + y) * c.px.w + c.x0 + x) * 4; if (c.px.d[i + 3]) data[s][(Y + y) * w + X + x] = col.get(key(c.px.d, i))!; } });
  sizes.forEach(([w, h], s) => { const p = encodeGrey(w, h, data[s]); writeFileSync(path.join(dir, `${NAME}-${s}.png`), p); mem += w * h; disk += p.length; });
  const films: Record<string, [number, number]> = {};
  own.forEach((c, i) => { if (!films[c.name]) films[c.name] = [i, 1]; else films[c.name][1]++; });
  writeFileSync(path.join(dir, `${NAME}.json`), JSON.stringify({ sheets: sizes.map((_, s) => `${NAME}-${s}.png`), films, pics: own.map((c, n) => [...pos[n], c.w, c.h, c.x0 - c.ax, c.y0 - c.ay]) }));
  console.log(`${NAME}: ${own.length} pictures, ${sizes.length} sheets, ${seen.size} colours; ${(mem / 1e6).toFixed(1)} MB in memory, ${(disk / 1e6).toFixed(2)} MB on disk`);
}
