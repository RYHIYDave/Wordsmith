// AN ENTRANCE'S OWN MOVE, BAKED FOR GODOT (boss intros: docs/audit/2026-12-20/boss-intros/HOW_TO_DRAW.md). A move made for a boss's
// entrance only (src/art/headsman2_whet.ts: the Headsman's whetstone) is painted for ONE facing and laid beside his baked pictures in
// godot/assets/monsters: a sheet of its own (<figure>-<list>.png), its frames and parts added to <figure>.json, the list named at
// the end of his lists in lists.json. Its frames are put in the front's place (side 0) and in the place of the side they are painted
// from: every other side has none of that list, and the game shows the front's for it (godot/scripts/baked_figure.gd), so whichever
// way he faces as it plays, this one painting is what is seen. Nothing else of his is painted again, nor changed.
//   npx tsx tools/godot_bake_entrance_move.ts <figure> <list> <side> [folder]          bake it (again: what it laid before is taken out first)
//   npx tsx tools/godot_bake_entrance_move.ts <figure> <list> peek <dir> [sides...]      a strip of its frames from each side, to choose
// <side>: front, back, toward, frontL, sideL, backL, away, side (baked_figure.gd EIGHT_ORDER). Only lists named in an entrance file's
// ENTRANCE_MOVES (below, ENTRANCES) can be baked.
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { toSprite } from '../src/art/kit';
import { canvasOf, paintMob, paintMobOn } from '../src/art/new_mobs3';
import type { Mob } from '../src/art/new_mobs3';
import { sideCanvas, sideStage } from '../src/art/mob_turned';
import type { WuSide } from '../src/art/warrior_up';
import { HEADSMAN_ENTRANCE, ENTRANCE_MOVES as HEADSMAN_MOVES } from '../src/art/headsman2_whet';
import { encodePng } from './png.mjs';

declare const process: { argv: string[]; exit(n: number): never };
(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};

/** Each figure's entrance moves, and the Mob that has them (its fight's moves and these beside them). */
const ENTRANCES: Record<string, { mob: Mob; lists: readonly string[] }> = {
  headsman: { mob: HEADSMAN_ENTRANCE, lists: HEADSMAN_MOVES },
};
const EIGHT = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
const FPS = 30;
const SHEET = 2048;

const [figure, list, side, a4, ...rest] = process.argv.slice(2);
const E = ENTRANCES[figure];
if (!E || !E.lists.includes(list)) {
  console.error(`no entrance move ${list} for ${figure} (known: ${Object.entries(ENTRANCES).map(([f, e]) => `${f}: ${e.lists.join(', ')}`).join('; ')})`);
  process.exit(1);
}
const mob = E.mob;
const mv = mob.more?.[list];
if (!mv) throw new Error(`${figure} has no move ${list}`);
const keys = mv.motion.keys;
const N = Math.round(keys[keys.length - 1].at * FPS) + 1;

/** One frame from one side, as the game holds a monster's picture (art/mob_turned.ts turnedSet; new_mobs3.ts mobSet for the back). */
function frame(view: string, i: number): { px: Px; part: Record<string, unknown> } {
  const t = i / FPS;
  const can = view === 'back' ? canvasOf(mob) : sideCanvas(mob, view as WuSide);
  const painted = view === 'back' ? paintMob(mob, list, t, 'back') : paintMobOn(mob, list, t, sideStage(mob, view as WuSide));
  const aura = mob.aura && view !== 'back' && can.ax !== canvasOf(mob).ax ? { ...mob.aura, x: can.w - mob.aura.x } : mob.aura;
  const s = toSprite(painted, aura ?? null, can.ax, can.ay) as unknown as { img: Px; w: number; h: number; ax: number; ay: number; density?: number; lights?: unknown[]; aura?: unknown };
  return { px: s.img, part: { w: s.w, h: s.h, ax: s.ax, ay: s.ay, density: s.density ?? 1, lights: s.lights ?? [], ...(s.aura ? { aura: s.aura } : {}) } };
}

const t0 = Date.now();
if (side === 'peek') {
  // (a strip of every other frame, from each side asked: to choose the side it is seen best from)
  const dir = a4;
  mkdirSync(dir, { recursive: true });
  for (const view of rest.length ? rest : EIGHT) {
    const pics = [];
    for (let i = 0; i < N; i++) pics.push(frame(view, i).px);
    const cw = Math.max(...pics.map((p) => p.w));
    const ch = Math.max(...pics.map((p) => p.h));
    const strip = new Px(cw * pics.length, ch);
    pics.forEach((p, k) => {
      for (let y = 0; y < p.h; y++)
        for (let x = 0; x < p.w; x++) {
          const s = (y * p.w + x) * 4;
          const d = ((ch - p.h + y) * strip.w + k * cw + x) * 4;
          for (let c = 0; c < 4; c++) strip.d[d + c] = p.d[s + c];
        }
    });
    writeFileSync(`${dir}/${figure}_${list}_${view}.png`, Buffer.from(encodePng(strip.w, strip.h, strip.d)));
    console.log(view, N, 'frames', `${dir}/${figure}_${list}_${view}.png`);
  }
  console.log('painted in', Date.now() - t0, 'ms');
  process.exit(0);
}

const v = EIGHT.indexOf(side);
if (v < 0) throw new Error(`side ${side}? one of ${EIGHT.join(', ')}`);
const dir = a4 ?? 'godot/assets/monsters';
const jsonPath = `${dir}/${figure}.json`;
const listsPath = `${dir}/lists.json`;
type Baked = { sheets: string[]; frames: number[][]; parts: Record<string, unknown>[]; lens: number[][]; at: number[]; entrance?: Record<string, { sheet: number; frame0: number; part0: number; index: number; side: string }> };
const baked = JSON.parse(readFileSync(jsonPath, 'utf8')) as Baked;
const lists = JSON.parse(readFileSync(listsPath, 'utf8')) as Record<string, { sides: number; lists: { name: string; fps: number }[] }>;
const L = lists[figure].lists;

// (what it laid before taken out first: its frames, its parts and its sheet are the last of each, as it laid them)
const was = baked.entrance?.[list];
if (was) {
  if (was.sheet !== baked.sheets.length - 1) throw new Error(`${list} is not the last thing laid in ${jsonPath}: take the later ones out first`);
  const at: number[] = [];
  for (let i = 0; i < baked.at.length; i += 4) if (baked.at[i + 1] !== was.index) at.push(...baked.at.slice(i, i + 4));
  baked.at = at;
  for (const l of baked.lens) if (l.length > was.index) l.length = was.index;
  baked.frames.length = was.frame0;
  baked.parts.length = was.part0;
  const sheet = baked.sheets.pop() as string;
  if (existsSync(`${dir}/${sheet}`)) unlinkSync(`${dir}/${sheet}`);
  const k = L.findIndex((l) => l.name === list);
  if (k >= 0) L.splice(k, 1);
  delete baked.entrance![list];
}
const index = L.length;
if (baked.lens[0].length !== index) throw new Error(`${figure}: its front has ${baked.lens[0].length} lists, lists.json ${index}`);

// (its frames, each cut to what is drawn, laid in rows on a sheet of its own)
const pics = Array.from({ length: N }, (_, i) => frame(side, i));
let x = 0;
let y = 0;
let row = 0;
let wide = 0;
const spots: [number, number][] = [];
for (const p of pics) {
  if (x + p.px.w > SHEET) {
    y += row;
    x = 0;
    row = 0;
  }
  spots.push([x, y]);
  x += p.px.w;
  row = Math.max(row, p.px.h);
  wide = Math.max(wide, x);
}
const high = y + row;
if (high > SHEET) throw new Error(`${list}: its frames take ${wide} x ${high}, more than one sheet of ${SHEET}`);
const sheet = new Px(wide, high);
pics.forEach((p, k) => {
  const [sx, sy] = spots[k];
  for (let yy = 0; yy < p.px.h; yy++) sheet.d.set(p.px.d.subarray(yy * p.px.w * 4, (yy + 1) * p.px.w * 4), ((sy + yy) * wide + sx) * 4);
});
const name = `${figure}-${list}.png`;
writeFileSync(`${dir}/${name}`, Buffer.from(encodePng(wide, high, sheet.d)));
const sheetIndex = baked.sheets.length;
baked.sheets.push(name);
const frame0 = baked.frames.length;
const part0 = baked.parts.length;
pics.forEach((p, k) => {
  baked.parts.push(p.part);
  baked.frames.push([sheetIndex, spots[k][0], spots[k][1], p.px.w, p.px.h, part0 + k]);
});
// (in the front's place, and in its own side's: every other side shows the front's, baked_figure.gd)
for (const s of v === 0 ? [0] : [0, v]) {
  while (baked.lens[s].length < index) baked.lens[s].push(0);
  baked.lens[s].push(N);
  for (let i = 0; i < N; i++) baked.at.push(s, index, i, frame0 + i);
}
baked.entrance = { ...(baked.entrance ?? {}), [list]: { sheet: sheetIndex, frame0, part0, index, side } };
writeFileSync(jsonPath, JSON.stringify(baked));
L.push({ name: list, fps: FPS });
writeFileSync(listsPath, JSON.stringify(lists, null, 1));
console.log(`${figure} ${list}: ${N} frames from the ${side}, sheet ${name} ${wide} x ${high}, list ${index} of his; painted and laid in ${Date.now() - t0} ms`);
