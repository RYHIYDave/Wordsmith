// HIS THREE DEAD IN THE ENTRANCE WITH THE PRISON'S NEW BONES, BAKED (src/art/fleshmancer_dead_anew.ts):  npx tsx tools/fleshmancer_dead_anew_bake.ts
// Makes godot/assets/monsters/fleshmancer_dead_anew.json, its sheet and its list of colours: `dead` {R, L} [which][frame], `blades`, `places` as
// fleshmancer_entrance_bones.json has them, `looks` which of the skeleton's looks each is; and assets/dead/pal_robe.png, the prison's dead's
// colours with the teal the robe's violet (act1/dead2.gd `ink`).
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { DEAD, TURNED, paintDead } from '../src/art/fleshmancer_bones';
import type { Pic } from '../src/art/fleshmancer_bones';
import { LOOKS, ROBED_PALETTE, paintBones, paintItsBlade } from '../src/art/fleshmancer_dead_anew';
import { cellOf, writeInk } from './ink_sheets';
import type { Cell } from './ink_sheets';
import { encodePng } from './png.mjs';
(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const NAME = 'fleshmancer_dead_anew', cells: Cell[] = [], had = new Map<string, number>(), r2 = (v: number): number => Math.round(v * 50) / 100;
const add = (p: Pic): number => {
  const k = `${Buffer.from(p.px.d.buffer, p.px.d.byteOffset, p.px.d.length).toString('latin1')}${JSON.stringify(p.lights)}`, was = had.get(k);
  if (was !== undefined) return was;
  const c = cellOf(p.px, p.ax, p.ay);
  c.lights = p.lights.map((l) => ({ x: r2(l.x - c.x0), y: r2(l.y - c.y0), r: r2(l.r), color: l.color, a: +(l.a ?? 0.5).toFixed(2) }));
  cells.push(c); had.set(k, cells.length - 1);
  return cells.length - 1;
};
const n = Math.round(TURNED * 30) + 1;
const dead = Object.fromEntries((['R', 'L'] as const).map((side) => [side, DEAD.map((_, k) => Array.from({ length: n }, (_, i) => add(paintDead(k, i / 30, side === 'R' ? 0 : -90, paintBones))))]));
const blades = DEAD.map((_, k) => add(paintItsBlade(k)));
console.log(writeInk(NAME, cells, { lens: Array.from({ length: 8 }, (_, s) => (s ? [] : [1])), at: [0, 0, 0, 0], info: { [NAME]: { sides: 8, lists: [{ name: 'lie', fps: 30 }] } }, dead, blades, places: DEAD.map((d) => d.at), looks: LOOKS }));
writeFileSync('godot/assets/dead/pal_robe.png', encodePng(ROBED_PALETTE.length, 1, Buffer.from(ROBED_PALETTE.flatMap((c) => [...c]))));
