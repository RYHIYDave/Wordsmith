// WHAT STANDS IN THE CHAINED ONE'S NEW FIGHT, BAKED FOR GODOT (src/art/chained_fight_fx.ts), as tools/chained_anew_fx_bake.ts bakes its own:
//   node --import tsx tools/chained_fight_fx_bake.ts                 godot/assets/fx/chainedfight.json, its sheets (a byte a dot) and its list of colours
//   node --import tsx tools/chained_fight_fx_bake.ts look <out.png>  a sheet of them to look at, nothing written
import { readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { Px } from '../src/engine/px';
import * as F from '../src/art/chained_fight_fx';
import * as H from '../src/art/chained_fight_hall';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';
const look = process.argv[2] === 'look';
const cells: { name: string; px: Px; ax: number; ay: number }[] = [];
const every = (name: string, n: number, f: (i: number) => F.Pic, some: number[]): void => { for (let i = 0; i < n; i++) if (!look || some.includes(i)) cells.push({ name, ...f(i) }); };
for (const [k, n] of ['great', 'loose', 'sweep'].entries()) for (const e of ['a', 'b']) every(`${n}${e}`, F.WAYS * F.KINDS, (i) => F.paintChain(k, i % F.WAYS, e === 'a', Math.floor(i / F.WAYS)), k ? [0, 29, 58] : [0, 4, 33, 62]);
every('ghota', F.WAYS, (i) => F.paintChain(0, i, true, 0, true), [2]); every('ghotb', F.WAYS, (i) => F.paintChain(0, i, false, 0, true), [2]); every('hook', F.HOOKS, F.paintHook2, [0, 5]);
for (let k = 0; k < 3; k++) every(`dead${k}`, 1, () => H.paintDead(k), [0]);
for (let k = 0; k < 2; k++) { every(`heap${k}`, 1, () => H.paintHeap(k), [0]); every(`bones${k}`, 1, () => H.paintBones(k), [0]); every(`derrick${k}`, 1, () => H.paintDerrick(k ? 1 : -1), [0]); every(`balcony${k}`, 1, () => H.paintBalcony(k ? 1 : -1), [0]); }
for (let k = 0; k < 2; k++) { every(`crater${k}`, 1, () => H.paintCrater(k), [0]); } for (let k = 0; k < 3; k++) { every(`chunk${k}`, 8, (i) => H.paintChunk(i, k), [0, 3]); every(`furrow${k}`, 16, (i) => H.paintFurrow(i, k), [0, 3]); }
every('hole', 1, H.paintHole, [0]);
every('straw', 1, H.paintStraw, [0]); every('drain', 1, H.paintDrain, [0]); every('round', 1, H.paintRound, [0]);
every('post', 1, F.paintPost, [0]);
for (let s = 0; s < 5; s++) every(`stone${s}`, s ? 24 : 8, (i) => F.paintStone(s, i % 8, i >> 3), s === 4 ? [0, 3, 9, 13, 16] : [1, 12]);
every('column', 3, F.paintColumn, [0, 1, 2]); every('basket', 1, F.paintBasket, [0]);
every('flame', F.FLAME_N, (i) => F.paintFlame(i, 0), [0, 3]); every('flameL', 3, (i) => F.paintFlame(i * 3, -1), [0]); every('flameR', 3, (i) => F.paintFlame(i * 3, 1), [0]);
const isFlat = (_n: string): boolean => false;
const cut = cells.map((c) => {
  const { w: W, h: H, d } = c.px;
  let x0 = W, x1 = -1, y0 = H, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) x0 = x1 = y0 = y1 = 0;
  if (!isFlat(c.name) && !/^(dust|sparks)/.test(c.name) && x1 > 0 && (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1)) console.log(`CUT by its canvas: ${c.name}`);
  return { ...c, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
});
const max = look ? 1200 : 1024, order = cut.map((_, i) => i).sort((a, b) => cut[b].h - cut[a].h), pos: number[][] = [], sizes: number[][] = [[0, 0]];
{ let x = 0, y = 0, row = 0, s = 0; for (const i of order) { const c = cut[i]; if (x + c.w > max) { x = 0; y += row + 1; row = 0; } if (y + c.h > (look ? 9999 : 1024)) { s++; sizes.push([0, 0]); x = y = row = 0; } pos[i] = [s, x, y]; x += c.w + 1; row = Math.max(row, c.h); sizes[s] = [Math.max(sizes[s][0], x), Math.max(sizes[s][1], y + row)]; } }
if (look) {
  const [W, H] = sizes[0], o = Buffer.alloc(W * H * 4, 255);
  for (let i = 0; i < W * H; i++) { o[i * 4] = 52; o[i * 4 + 1] = 48; o[i * 4 + 2] = 66; }
  cut.forEach((c, n) => { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const i = ((c.y0 + y) * c.px.w + c.x0 + x) * 4, a = c.px.d[i + 3] / 255, q = ((pos[n][2] + y) * W + pos[n][1] + x) * 4; if (a) for (let k = 0; k < 3; k++) o[q + k] = c.px.d[i + k] * a + o[q + k] * (1 - a); } });
  writeFileSync(process.argv[3], encodePng(W, H, o));
  process.exit(0);
}
const key = (d: Uint8ClampedArray, i: number): number => ((d[i + 3] << 24) | (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]) >>> 0, seen = new Map<number, number>();
for (const c of cut) for (let i = 0; i < c.px.d.length; i += 4) if (c.px.d[i + 3]) { const k = key(c.px.d, i); seen.set(k, (seen.get(k) ?? 0) + 1); }
const INK = [...seen].sort((a, b) => b[1] - a[1]).map(([k]) => k).slice(0, 255), col = new Map(INK.map((k, i) => [k, i + 1]));
const far = (a: number, b: number): number => [0, 8, 16, 24].reduce((s, q) => s + (((a >>> q) & 255) - ((b >>> q) & 255)) ** 2, 0);
for (const k of seen.keys()) if (!col.has(k)) col.set(k, INK.reduce((p, q, i) => (far(k, q) < far(k, INK[p]) ? i : p), 0) + 1);
const dir = 'godot/assets/fx', NAME = 'chainedfight';
for (const f of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png$`).test(f)) rmSync(path.join(dir, f));
let mem = 0, disk = 0;
const data = sizes.map(([w, h]) => new Uint8Array(w * h));
cut.forEach((c, n) => { const [s, X, Y] = pos[n], w = sizes[s][0]; for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const i = ((c.y0 + y) * c.px.w + c.x0 + x) * 4; if (c.px.d[i + 3]) data[s][(Y + y) * w + X + x] = col.get(key(c.px.d, i)) as number; } });
sizes.forEach(([w, h], s) => { const p = encodeGrey(w, h, data[s]); writeFileSync(path.join(dir, `${NAME}-${s}.png`), p); mem += w * h; disk += p.length; });
const ink = Buffer.alloc(1024);
INK.forEach((k, i) => { ink[(i + 1) * 4] = (k >>> 16) & 255; ink[(i + 1) * 4 + 1] = (k >>> 8) & 255; ink[(i + 1) * 4 + 2] = k & 255; ink[(i + 1) * 4 + 3] = k >>> 24; });
writeFileSync(path.join(dir, `${NAME}_ink.png`), encodePng(256, 1, ink));
const films: Record<string, [number, number]> = {};
cells.forEach((c, i) => { if (!films[c.name]) films[c.name] = [i, 1]; else films[c.name][1]++; });
writeFileSync(path.join(dir, `${NAME}.json`), JSON.stringify({ sheets: sizes.map((_, s) => `${NAME}-${s}.png`), films, pics: cut.map((c, n) => [...pos[n], c.w, c.h, c.x0 - c.ax, c.y0 - c.ay]) }));
console.log(`${cells.length} pictures, ${sizes.length} sheets, ${seen.size} colours; ${(mem / 1e6).toFixed(1)} MB in memory, ${(disk / 1e6).toFixed(2)} MB on disk`);
