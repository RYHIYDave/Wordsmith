// WHAT THE PRINCESS PAINTED ANEW SENDS OUT, BAKED (src/art/princess_anew_fx.ts):  npx tsx tools/princess_anew_fx_bake.ts   Makes godot/assets/monsters/princess_anew_fx
// (the snare and her swans, a byte a dot) and princess_anew_grow.png with princess_anew_grow.json (what lies on the floor: small, in its own colours). `look=<png>`: a sheet, nothing baked.
import { writeFileSync } from 'node:fs';
import * as F from '../src/art/princess_anew_fx';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import type { Px } from '../src/engine/px';
import { cellOf, writeInk } from './ink_sheets';
import type { Cell } from './ink_sheets';
import { encodePng } from './png.mjs';
const run = <T>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(i));
const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
const small: [string, Px[], number, number][] = [
  ['sprout', run(F.SPROUT_KINDS * F.SPROUT_N, (i) => F.sproutAt((i / F.SPROUT_N) | 0, i % F.SPROUT_N)), F.SPROUT.ax, F.SPROUT.ay], ['grey', run(F.SPROUT_KINDS * 5, (i) => F.sproutAt((i / 5) | 0, i % 5, true)), F.SPROUT.ax, F.SPROUT.ay],
  ['creep', run(16, (i) => F.creeperAt(i % 8, i > 7)), 12, 12], ['puff', run(F.PUFF_KINDS * F.PUFF_N, (i) => F.puffAt((i / F.PUFF_N) | 0, i % F.PUFF_N)), 8, F.PUFF.h - 5], ['clod', run(6, F.clodAt), 10, 11], ['feather', run(8, F.featherAt), 8, 8],
];
const lay = (list: Px[], W: number, bg: number[] | null): { d: Buffer; H: number; pos: number[][] } => {
  const pos: number[][] = []; let x = 0, y = 0, row = 0;
  for (const p of list) { if (x + p.w > W) { x = 0; y += row; row = 0; } pos.push([x, y]); x += p.w; row = Math.max(row, p.h); }
  const H = y + row, d = Buffer.alloc(W * H * 4);
  if (bg) for (let i = 0; i < W * H; i++) d.set([...bg, 255], i * 4);
  list.forEach((p, n) => { for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const q = (j * p.w + i) * 4, a = p.d[q + 3] / 255, o = ((pos[n][1] + j) * W + pos[n][0] + i) * 4; if (!p.d[q + 3]) continue; for (let c = 0; c < 3; c++) d[o + c] = bg ? p.d[q + c] * a + d[o + c] * (1 - a) : p.d[q + c]; d[o + 3] = bg ? 255 : p.d[q + 3]; } });
  return { d, H, pos };
};
const look = process.argv.find((a) => a.startsWith('look='))?.slice(5);
if (look) {
  const list = [...small.flatMap((s) => s[1]), ...[1, 2, 6, 14, 24, 42, 50, 53, 59, 63, 67].flatMap((n) => [F.snareAt(F.snareSpec(n), false), F.snareAt(F.snareSpec(n), true)]), ...[0, 3, 6, 9].flatMap((i) => (['front', 'side', 'back', 'frontL'] as const).map((v) => F.swanAt(false, i, EIGHT_VIEW[v]))), ...(['front', 'side', 'back', 'sideL'] as const).map((v) => F.swanAt(true, 2, EIGHT_VIEW[v]))];
  const W = 1500, { d, H } = lay(list, W, [58, 72, 48]);
  writeFileSync(look, encodePng(W, H, d));
} else {
  const flat = small.flatMap((s) => s[1]), W = 400, { d, H, pos } = lay(flat, W, null);
  writeFileSync('godot/assets/monsters/princess_anew_grow.png', encodePng(W, H, d));
  let n = 0;
  writeFileSync('godot/assets/monsters/princess_anew_grow.json', JSON.stringify(Object.fromEntries(small.map(([name, l, ax, ay]) => [name, { w: l[0].w, h: l[0].h, ax, ay, at: l.map(() => pos[n++]) }]))));
  const cells: Cell[] = [], pics: Record<string, number[]> = {}, same = new Map<string, number>();
  const list = (name: string, k: number, key: (i: number) => string, make: (i: number) => Px, ax: number, ay: number): void => { pics[name] = run(k, (i) => { const q = `${name}${key(i)}`, had = same.get(q); if (had !== undefined) return had; cells.push(cellOf(make(i), ax, ay)); same.set(q, cells.length - 1); return cells.length - 1; }); };
  for (const h of ['far', 'near']) list(`snare_${h}`, F.SNARE_FRAMES, (i) => JSON.stringify(F.snareSpec(i)), (i) => F.snareAt(F.snareSpec(i), h === 'near'), F.SNARE.ax, F.SNARE.ay);
  ORDER.forEach((v, s) => { list(`fly${s}`, F.FLY_N, String, (i) => F.swanAt(false, i, EIGHT_VIEW[v]), F.SWAN.ax, F.SWAN.ay); list(`dive${s}`, F.DIVE_N, String, (i) => F.swanAt(true, i, EIGHT_VIEW[v]), F.SWAN.ax, F.SWAN.ay); });
  console.log(`grow: ${W} by ${H}`, writeInk('princess_anew_fx', cells, { pics }));
}
