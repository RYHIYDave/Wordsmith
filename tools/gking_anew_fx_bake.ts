// WHAT THE KING PAINTED ANEW SENDS OUT, BAKED (src/art/gking_anew_fx.ts):  npx tsx tools/gking_anew_fx_bake.ts        `look=<out.png>,<times>`: only a picture to look at
// Makes godot/assets/fx/gking_anew.png and godot/scripts/act3/gk_anew_fx.gd: each picture's place in it [x, y, wide, high, its floor point across, down].
import { writeFileSync } from 'node:fs';
import { crown, face, knight } from '../src/art/gking_anew_fx';
import type { Pic } from '../src/art/gking_anew_fx';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const run = <T>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(i));
interface Cut { d: Uint8ClampedArray; w: number; h: number; ax: number; ay: number }
const cuts: Cut[] = [];
const cut = (p: Pic): number => {
  const { w: W, h: H, d } = p.px;
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) console.log('CUT by its canvas', cuts.length);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, o = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) o.set(d.subarray(((y0 + y) * W + x0) * 4, ((y0 + y) * W + x0 + w) * 4), y * w * 4);
  return cuts.push({ d: o, w, h, ax: p.ax - x0, ay: p.ay - y0 }) - 1;
};
const KNIGHT = (['front', 'back', 'frontL', 'backL'] as const).map((v) => run(12, (i) => cut(knight(i / 12, EIGHT_VIEW[v]))));
// (as he falls: the light out of the slit, over each of the twelve: only the dots it changes; then empty armour falling in, five pictures, the last lying)
const VIEWS = ['front', 'back', 'frontL', 'backL'] as const;
const KNIGHT_OUT = VIEWS.map((v) => run(12, (i) => {
  const a = knight(i / 12, EIGHT_VIEW[v]), o = knight(i / 12, EIGHT_VIEW[v], 0), A = a.px.d, O = o.px.d;
  let n = 0;
  for (let q = 0; q < O.length; q += 4) if (A[q] === O[q] && A[q + 1] === O[q + 1] && A[q + 2] === O[q + 2] && A[q + 3] === O[q + 3]) O[q + 3] = 0; else n++;
  if (!n) O.set([5, 4, 12, 255], ((o.ay - 60) * o.px.w + o.ax) * 4);
  return cut(o);
}));
const KNIGHT_FALLS = VIEWS.map((v) => [0.2, 0.42, 0.62, 0.82, 1].map((k) => cut(knight(0, EIGHT_VIEW[v], k))));
const FACE = run(4, (k) => [1, -1].flatMap((s) => run(3, (f) => cut(face(k, s, f)))));
const K = 5;
const CROWN = run(12, (i) => cut(crown(K, i * 30, 7, i * 30 + 40))), CROWN_GROW = [1, 1.9, 3, 4.1].map((k, i) => cut(crown(k, i * 20, 8 - i, 30)));
const CROWN_ROCK = [18, 6, 13, 3, 8, 1, 4, 0].map((t, i) => cut(crown(K, 40 + i * 3, t, i % 2 ? 200 : 20)));
const CROWN_OPEN = [0.12, 0.34, 0.62, 0.86, 1].map((o) => cut(crown(K, 48, 1, 0, o)));
// --- rows of like heights
const W = 1024, pos: [number, number][] = [];
let x = 0, y = 0, row = 0;
for (const i of cuts.map((_, k) => k).sort((a, b) => cuts[b].h - cuts[a].h)) { const c = cuts[i]; if (x + c.w > W) { x = 0; y += row + 1; row = 0; } pos[i] = [x, y]; x += c.w + 1; row = Math.max(row, c.h); }
const H = y + row, out = Buffer.alloc(W * H * 4);
cuts.forEach((c, i) => { for (let q = 0; q < c.h; q++) Buffer.from(c.d.buffer, q * c.w * 4, c.w * 4).copy(out, ((pos[i][1] + q) * W + pos[i][0]) * 4); });
const look = process.argv.find((a) => a.startsWith('look='))?.slice(5).split(',');
if (look) {
  for (let i = 0; i < out.length; i += 4) if (!out[i + 3]) { out[i] = 44; out[i + 1] = 42; out[i + 2] = 56; out[i + 3] = 255; }
  writeFileSync(look[0], encodePng(W, H, out));
} else {
  const png = encodePng(W, H, out), at = (i: number): string => `[${[pos[i][0], pos[i][1], cuts[i].w, cuts[i].h, cuts[i].ax, cuts[i].ay].join(', ')}]`, list = (a: number[]): string => `[${a.map(at).join(', ')}]`;
  writeFileSync('godot/assets/fx/gking_anew.png', png);
  writeFileSync('godot/scripts/act3/gk_anew_fx.gd', `## WRITTEN BY tools/gking_anew_fx_bake.ts, never by hand: where each picture of what the King painted anew sends out lies in its sheet:\n## [x, y, wide, high, its floor point across, down], picture dots.\nextends RefCounted\n\nconst SHEET := "res://assets/fx/gking_anew.png"\n## (his knights by the way they march: down right, up right, down left, up left; twelve to a round)\nconst KNIGHT := [${KNIGHT.map(list).join(', ')}]\n## (the same with the light gone out of the slit: only the dots that change; and falling in, the last lying: gk_anew_marks.gd _fallen)\nconst KNIGHT_OUT := [${KNIGHT_OUT.map(list).join(', ')}]\nconst KNIGHT_FALLS := [${KNIGHT_FALLS.map(list).join(', ')}]\n## (the faces: each three pictures turned to the right of the screen, three to the left)\nconst FACE := [${FACE.map(list).join(', ')}]\nconst CROWN := ${list(CROWN)}\nconst CROWN_GROW := ${list(CROWN_GROW)}\nconst CROWN_ROCK := ${list(CROWN_ROCK)}\n## (cracked in two on whom it fell, its halves thrown open: gk_anew_marks.gd _crown)\nconst CROWN_OPEN := ${list(CROWN_OPEN)}\n`);
  console.log(`${cuts.length} pictures, ${W} x ${H}, ${((W * H * 4) / 1e6).toFixed(1)} MB in memory, ${(png.length / 1e3).toFixed(0)} kB on disk`);
}
