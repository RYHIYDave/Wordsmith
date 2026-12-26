// THE NEW NECROMANCER'S LISTS LAID OUT, for whoever checks them: every picture of a list from the sides one asks for, her foot on one spot, numbered; bare: the pictures have no effect in them.
//   node --import tsx tools/necro_new_b_sheet.ts <out.png> <list> <side,side> [from] [to] [step] [times] [columns]
// Her dead: `rib:dead_run`, `giant:giant_strike` (art/necro_new_dead_moves.ts).
// With `--frames=<dir>` each picture also as a file of its own (one size, for a film).
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { NB_ROOM, bodyOf, lookOf, paintB, scytheOf } from '../src/art/necro_new_b';
import { DEAD_ROOM, paintDead } from '../src/art/necro_new_dead';
import type { DeadKind } from '../src/art/necro_new_dead';
import { deadLists } from '../src/art/necro_new_dead_moves';
import { QUEEN } from '../src/art/necro_new_moves';
import { solve } from '../src/art/skeleton';
import type { WuSide } from '../src/art/warrior_up';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const args = process.argv.slice(2).filter((a) => !a.startsWith('--')), dir = process.argv.find((a) => a.startsWith('--frames='))?.slice(9);
const [out, name, sides, a, b, st, kk, cc] = args, [who, what] = name.includes(':') ? name.split(':') : ['', name], dead = who ? deadLists(who as DeadKind)[what] : null, L = dead ?? QUEEN[what], ROOM = dead ? DEAD_ROOM : NB_ROOM, from = Number(a ?? 0), to = Math.min(L.n - 1, Number(b ?? L.n - 1)), step = Number(st ?? 1), k = Number(kk ?? 2), cols = Number(cc ?? 8), W0 = ROOM.w, H0 = ROOM.h;
const SEEN: Record<string, number> = { front: -45, side: -90, back: -135, away: 180, toward: 0, frontL: 45, sideL: 90, backL: 135 }, fs: number[] = [];
for (let i = from; i <= to; i += step) fs.push(i);
const pics = (sides.split(',') as WuSide[]).map((s) => fs.map((i) => { if (dead) return { i, s, d: paintDead(who as DeadKind, s, { canvas: ROOM, pose: dead.pose(i), still: dead.still }).px }; const Q = QUEEN[what], look = lookOf(SEEN[s]); return { i, s, d: paintB(s, { canvas: NB_ROOM, pose: Q.pose(i, look), still: Q.still === undefined ? undefined : Q.pose(Q.still, look) }).px }; }));
const boxes = pics.map((r) => { let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; for (const p of r) { const q = p.d.bounds(1); if (!q) continue; x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x + q.w); y1 = Math.max(y1, q.y + q.h); if (q.x < 2 || q.y < 2 || q.x + q.w > W0 - 2 || q.y + q.h > H0 - 2) console.log('CUT', p.s, p.i); } return [x0 - 2, y0 - 8, x1 + 2, y1 + 2]; });
const w = Math.max(...boxes.map((q) => q[2] - q[0])), hs = boxes.map((q) => q[3] - q[1]), rows = Math.ceil(fs.length / cols), W = Math.min(cols, fs.length) * w, H = hs.reduce((s, h) => s + h * rows, 0), o = new Uint8Array(W * H * 4);
for (let j = 0; j < W * H; j++) o.set([0x5a, 0x55, 0x5e, 255], j * 4);
const DIGITS = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111'];
let Y = 0;
pics.forEach((r, n) => {
  const [x0, y0] = boxes[n];
  r.forEach((p, m) => {
    const X = (m % cols) * w, y2 = Y + Math.floor(m / cols) * hs[n], own = new Uint8Array(w * hs[n] * 4);
    for (let y = 0; y < hs[n]; y++) for (let x = 0; x < w; x++) {
      const q = ((y + y0) * W0 + x + x0) * 4, j = ((y2 + y) * W + X + x) * 4;
      if (y + y0 >= H0 || x + x0 >= W0 || y + y0 < 0 || x + x0 < 0) continue;
      const al = p.d.d[q + 3] / 255;
      for (let c = 0; c < 3; c++) o[j + c] = Math.round(o[j + c] * (1 - al) + p.d.d[q + c] * al);
    }
    String(p.i).split('').forEach((ch, d) => { for (let g = 0; g < 15; g++) if (DIGITS[Number(ch)][g] === '1') o.set(p.i === L.hit ? [255, 90, 90, 255] : [255, 240, 120, 255], ((y2 + 2 + Math.floor(g / 3)) * W + X + 2 + d * 4 + (g % 3)) * 4); });
    if (dir) { for (let y = 0; y < hs[n]; y++) for (let x = 0; x < w; x++) own.set(o.subarray(((y2 + y) * W + X + x) * 4, ((y2 + y) * W + X + x) * 4 + 4), (y * w + x) * 4); mkdirSync(dir, { recursive: true }); writeFileSync(`${dir}/${p.s}_${String(p.i).padStart(3, '0')}.png`, Buffer.from(encodePng(w, hs[n], own))); }
  });
  Y += hs[n] * rows;
});
const O = new Uint8Array(W * k * H * k * 4);
for (let y = 0; y < H * k; y++) for (let x = 0; x < W * k; x++) O.set(o.subarray((Math.floor(y / k) * W + Math.floor(x / k)) * 4, (Math.floor(y / k) * W + Math.floor(x / k)) * 4 + 4), (y * W * k + x) * 4);
writeFileSync(out, Buffer.from(encodePng(W * k, H * k, O)));
// (how far a hand is from the place of the haft it should be on, more than a dot)
const off = dead ? [] : fs.flatMap((i) => { const p = QUEEN[what].pose(i, 0), s = solve(bodyOf(p), p.q), sc = scytheOf(p.scythe); return p.gone || p.ball ? [] : ([['L', p.L, s.handL], ['R', p.R, s.handR]] as const).flatMap(([h, q, at]) => { if (q === null) return []; const g = sc.haft(q), d = Math.hypot(g[0] - at[0], g[1] - at[1], g[2] - at[2]); return d > 1 ? [`${i}${h} ${d.toFixed(1)}`] : []; }); });
console.log(out, W * k, H * k, dead ? '' : off.length ? `hands off the haft: ${off.join(', ')}` : 'hands on the haft');
