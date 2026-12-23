// THE WARRIOR PAINTED ANEW, A FEW LISTS OF HIM FOR A LOOK IN THE GAME: a copy of his group (godot/assets/heroes/warrior.json) as
// `warrior-anew`, in which his standing guard, his run and his strike in a dungeon, from all eight sides, are painted by the new painter
// (art/warrior_anew.ts) onto sheets of their own; every other list is still today's, read from today's sheets. Not a whole bake.
//   npx tsx tools/warrior_anew_bake.ts        (godot/scripts/hero.gd WARRIOR_ANEW shows it: `--warrioranew=1`)
// @ts-ignore - node typings are not part of this project
import { readFileSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { Buffer } from 'node:buffer';
// @ts-ignore
import { encodePng } from './png.mjs';
import type { Light } from '../src/engine/px';
import { CANVAS3 } from '../src/art/skin';
import { paintWu } from '../src/art/warrior_up_art';
import { WARRIOR_ANEW, WA_TAILS } from '../src/art/warrior_anew';
import { WU_REAR3, WU_RUN3, WU_STRIKE3 } from '../src/art/warrior_up_moves';
import type { WuSide } from '../src/art/warrior_up';
import { paintWithoutCanvas } from '../tests/helpers';

paintWithoutCanvas();
WARRIOR_ANEW.on = true;
const DIR = 'godot/assets/heroes', S = 2048;
const file = JSON.parse(readFileSync(`${DIR}/warrior.json`, 'utf8'));
const key = file.keys.find((k: { place: string }) => k.place === 'dungeon');
// (the bake's order of his sides: art/sides.ts EIGHT_ORDER; his lists: godot/scripts/baked_hero.gd IDLE, WALK, ATTACK)
const SIDES: WuSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
const LISTS = new Map([[0, WU_REAR3], [2, WU_RUN3], [14, WU_STRIKE3]]);
const sheets: Uint8Array[] = [];
let x = S, y = S, tall = 0, n = 0, ms = 0;
for (let i = 0; i < key.at.length; i += 4) {
  const [side, list, k] = key.at.slice(i, i + 3), move = LISTS.get(list);
  if (!move) continue;
  const keys = move.motion.keys, t0 = Date.now();
  const f = paintWu(move, Math.min(keys[keys.length - 1].at, k / 30), SIDES[side]);
  ms += Date.now() - t0;
  const b = f.px.bounds(2)!;
  if (x + b.w > S) { x = 0; y += tall; tall = 0; }
  if (y + b.h > S) { sheets.push(new Uint8Array(S * S * 4)); x = 0; y = 0; tall = 0; }
  const to = sheets[sheets.length - 1];
  for (let r = 0; r < b.h; r++) to.set(f.px.d.subarray(((b.y + r) * f.px.w + b.x) * 4, ((b.y + r) * f.px.w + b.x + b.w) * 4), ((y + r) * S + x) * 4);
  const game = (l: Light): Light => ({ ...l, x: (l.x - b.x) / 2, y: (l.y - b.y) / 2, r: l.r / 2 });
  const ax = f.ax === CANVAS3.ax ? f.ax - 4 : f.ax + 4;
  file.parts.push({
    w: b.w / 2, h: b.h / 2, ax: (f.ax - b.x) / 2, ay: (f.ay - b.y) / 2, density: 2, lights: f.lights.map(game),
    aura: game({ x: ax, y: CANVAS3.ay - 30, r: 46, color: '#28dcf0', a: 0.2 }), tails: (f.tails ?? []).map((t) => ({ ...t, x: (t.x - b.x) / 2, y: (t.y - b.y) / 2 })),
  });
  file.frames.push([file.sheets.length + sheets.length - 1, x, y, b.w, b.h, file.parts.length - 1]);
  key.at[i + 3] = file.frames.length - 1;
  x += b.w; tall = Math.max(tall, b.h); n++;
}
file.group = 'warrior-anew';
file.tails = WA_TAILS;
let bytes = 0;
sheets.forEach((d, i) => {
  const used = i === sheets.length - 1 ? y + tall : S, name = `warrior-anew-${i}.png`, png = encodePng(S, used, Buffer.from(d.buffer, 0, S * used * 4));
  writeFileSync(`${DIR}/${name}`, png);
  file.sheets.push(name);
  bytes += png.length;
});
writeFileSync(`${DIR}/warrior-anew.json`, JSON.stringify(file));
console.log(`warrior-anew: ${n} frames painted (${(ms / n).toFixed(1)} ms each), ${sheets.length} sheets, ${(bytes / 1e6).toFixed(2)} MB on disk, the last ${y + tall} dots high`);
