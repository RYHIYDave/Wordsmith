// THE FLESHMANCER OF THE NEW FIGHT IN HIS ENTRANCE, BAKED (src/art/fleshmancer_fight_entrance.ts):  npx tsx tools/fleshmancer_fight_entrance_bake.ts
// Makes godot/assets/monsters/fleshmancer_fight_entrance.json, its sheet (a byte a dot) and its list of colours: his four lists (`idle`, `scene`, `lowerR`,
// `lowerL`), and `stream`, the flight of the cloth into the skull, a picture a frame from `stream_from`. boss_cines/fleshmancer.gd lays them.
import { Px } from '../src/engine/px';
import { paintFa } from '../src/art/fleshmancer_anew';
import { FF_ENTRANCE as FA_ENTRANCE, skullOf as skullOver } from '../src/art/fleshmancer_fight_entrance';
import { fightFrame } from '../src/art/fleshmancer_fight_moves';
import { ASH_GONE, HIS_SKULL, TEAR, paintStream } from '../src/art/fleshmancer_bones';
import { project } from '../src/art/skeleton';
import { cellOf, writeInk } from './ink_sheets';
import type { Cell } from './ink_sheets';
(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const NAME = 'fleshmancer_fight_entrance', CANVAS = { w: 640, h: 600, ax: 320, ay: 420 }, t0 = performance.now();
const r2 = (v: number): number => Math.round(v * 50) / 100;
const cells: Cell[] = [], cell = (px: Px, ax: number, ay: number): Cell => { const c = cellOf(px, ax, ay); cells.push(c); return c; };
const names = ['idle', 'scene', 'lowerR', 'lowerL'] as const, at: number[] = [];
names.forEach((n, li) => {
  const m = FA_ENTRANCE[n];
  for (let i = 0; i < m.n; i++) {
    const { fr, o } = fightFrame(m, i), p = paintFa(fr, 'front', { ...o, canvas: CANVAS }), c = cell(p.px, p.ax, p.ay), [sx, sy] = p.marks.skull, [hx, hy] = p.marks.hand;
    c.lights.push({ x: r2(sx - c.x0), y: r2(sy - c.y0 - 6), r: Math.round((8 + 6 * Math.min(2, p.heat)) * 10) / 10, color: '#ff5a86', a: Math.round((0.05 + 0.04 * p.heat) * 100) / 100 });
    if (p.palm > 0.2) c.lights.push({ x: r2(hx - c.x0), y: r2(hy - c.y0), r: Math.round((4 + 2.4 * p.palm) * 10) / 10, color: '#ff6a8a', a: Math.round(0.13 * Math.min(2, p.palm + 0.4) * 100) / 100 });
    at.push(0, li, i, cells.length - 1);
  }
});
HIS_SKULL.at = (t) => skullOver(t, (p) => { const q = project(p, 'front'); return [q[0], q[1]]; });
const from = Math.round(TEAR * 30), stream: number[] = [];
for (let i = 0; i <= Math.round(ASH_GONE * 30) - from; i++) { const p = paintStream((from + i) / 30); if (p && p.px.bounds()) { cell(p.px, p.ax, p.ay); stream.push(cells.length - 1); } else stream.push(-1); }
console.log(writeInk(NAME, cells, {
  lens: Array.from({ length: 8 }, (_, q) => (q ? [] : names.map((n) => FA_ENTRANCE[n].n))), at, info: { [NAME]: { sides: 8, lists: names.map((n) => ({ name: n, fps: FA_ENTRANCE[n].fps })) } }, stream, stream_from: from,
}), `${Math.round((performance.now() - t0) / 1000)} s`);
