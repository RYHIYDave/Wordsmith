// AN ENTRANCE'S OWN MOVES, BAKED FOR GODOT (boss intros: docs/audit/2026-12-20/boss-intros/HOW_TO_DRAW.md). Moves made for a boss's
// entrance only (src/art/headsman2_scene.ts: the Headsman's whetstone, light and turn) are painted for ONE facing and laid beside his
// baked pictures in godot/assets/monsters: each a sheet of its own (<figure>-<list>.png), its frames and parts added to <figure>.json
// (marked under `entrance`), its name at the end of his lists in lists.json. Its frames are put in the front's place (side 0) and in
// the place of the side they are painted from: every other side has none of that list, and the game shows the front's for it
// (godot/scripts/baked_figure.gd), so whichever way he faces as it plays, this one painting is what is seen. And an entrance's PROPS,
// pictures of their own laid in the world (the Headsman's whetstone lying where he dropped it): <figure>-<prop>.png, their size and anchor
// under `entrance.props`. Nothing else of his is painted again, nor changed.
//   npx tsx tools/godot_bake_entrance_move.ts <figure> <list,list,...> <side> [folder]   bake them (what was laid before taken out first)
//   npx tsx tools/godot_bake_entrance_move.ts <figure> <move> peek <dir> [sides...]       a strip of a move's frames from each side
// <side>: front, back, toward, frontL, sideL, backL, away, side (baked_figure.gd EIGHT_ORDER). Only lists named in an entrance's
// moves (ENTRANCES, below) can be baked; peek paints any move of his, his fight's too.
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { toSprite } from '../src/art/kit';
import { canvasOf, paintMob, paintMobOn } from '../src/art/new_mobs3';
import type { Mob } from '../src/art/new_mobs3';
import { sideCanvas, sideStage } from '../src/art/mob_turned';
import type { WuSide } from '../src/art/warrior_up';
import { HEADSMAN_ENTRANCE, ENTRANCE_MOVES as HEADSMAN_MOVES } from '../src/art/headsman2_entrance';
import { STAGE_TIMES, STONE_LYING, TURN_LONG } from '../src/art/headsman2_turn';
import { encodePng } from './png.mjs';

declare const process: { argv: string[]; exit(n: number): never };
(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};

/** Each figure's entrance: the Mob with its moves, the lists it bakes, and its props (a Mob painting only the prop, its move, when). */
const ENTRANCES: Record<string, { mob: Mob; lists: readonly string[]; props?: Record<string, { mob: Mob; move: string; t: number }>; times?: Readonly<Record<string, readonly [number, string]>> }> = {
  headsman: { mob: HEADSMAN_ENTRANCE, lists: HEADSMAN_MOVES, props: { stoneLying: { mob: STONE_LYING, move: 'turn', t: TURN_LONG } }, times: STAGE_TIMES },
};
const EIGHT = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
const FPS = 30;
const SHEET = 2048;

const [figure, what, side, a4, ...rest] = process.argv.slice(2);
const E = ENTRANCES[figure];
if (!E) {
  console.error(`no entrance for ${figure} (known: ${Object.keys(ENTRANCES).join(', ')})`);
  process.exit(1);
}

type Pic = { px: Px; part: Record<string, unknown> };
/** One frame of `mob`'s move `list` at `t` from one side, as the game holds a monster's picture (art/mob_turned.ts turnedSet; mobSet for the back). */
function paint(mob: Mob, list: string, view: string, t: number): Pic {
  const can = view === 'back' ? canvasOf(mob) : sideCanvas(mob, view as WuSide);
  const painted = view === 'back' ? paintMob(mob, list, t, 'back') : paintMobOn(mob, list, t, sideStage(mob, view as WuSide));
  const aura = mob.aura && view !== 'back' && can.ax !== canvasOf(mob).ax ? { ...mob.aura, x: can.w - mob.aura.x } : mob.aura;
  const s = toSprite(painted, aura ?? null, can.ax, can.ay) as unknown as { img: Px; w: number; h: number; ax: number; ay: number; density?: number; lights?: unknown[]; aura?: unknown };
  return { px: s.img, part: { w: s.w, h: s.h, ax: s.ax, ay: s.ay, density: s.density ?? 1, lights: s.lights ?? [], ...(s.aura ? { aura: s.aura } : {}) } };
}
const framesOf = (mob: Mob, list: string): number => {
  const mv = mob.more?.[list];
  if (!mv) throw new Error(`${figure} has no move ${list}`);
  const keys = mv.motion.keys;
  return Math.round(keys[keys.length - 1].at * FPS) + 1;
};

const t0 = Date.now();
if (side === 'peek') {
  // (a strip of every frame, from each side asked: to choose the side it is seen best from)
  const dir = a4;
  mkdirSync(dir, { recursive: true });
  const N = framesOf(E.mob, what);
  for (const view of rest.length ? rest : EIGHT) {
    const pics = Array.from({ length: N }, (_, i) => paint(E.mob, what, view, i / FPS).px);
    const cw = Math.max(...pics.map((p) => p.w));
    const ch = Math.max(...pics.map((p) => p.h));
    const strip = new Px(cw * pics.length, ch);
    pics.forEach((p, k) => {
      for (let y = 0; y < p.h; y++) strip.d.set(p.d.subarray(y * p.w * 4, (y + 1) * p.w * 4), ((ch - p.h + y) * strip.w + k * cw) * 4);
    });
    writeFileSync(`${dir}/${figure}_${what}_${view}.png`, Buffer.from(encodePng(strip.w, strip.h, strip.d)));
    console.log(view, N, 'frames', `${dir}/${figure}_${what}_${view}.png`);
  }
  console.log('painted in', Date.now() - t0, 'ms');
  process.exit(0);
}

const lists = what.split(',');
for (const l of lists) if (!E.lists.includes(l)) throw new Error(`no entrance move ${l} for ${figure} (known: ${E.lists.join(', ')})`);
const v = EIGHT.indexOf(side);
if (v < 0) throw new Error(`side ${side}? one of ${EIGHT.join(', ')}`);
const dir = a4 ?? 'godot/assets/monsters';
const jsonPath = `${dir}/${figure}.json`;
const listsPath = `${dir}/lists.json`;
type Laid = { sheet: number; frame0: number; part0: number; index: number; side: string };
type Baked = { sheets: string[]; frames: number[][]; parts: Record<string, unknown>[]; lens: number[][]; at: number[]; entrance?: Record<string, unknown> };
const baked = JSON.parse(readFileSync(jsonPath, 'utf8')) as Baked;
const allLists = JSON.parse(readFileSync(listsPath, 'utf8')) as Record<string, { sides: number; lists: { name: string; fps: number }[] }>;
const L = allLists[figure].lists;

// (EVERYTHING AN ENTRANCE LAID BEFORE TAKEN OUT FIRST, the last laid first: its frames, its parts and its sheet are the last of each)
const laid = Object.entries(baked.entrance ?? {}).filter(([k]) => k !== 'props') as [string, Laid][];
laid.sort((a, b) => b[1].index - a[1].index);
for (const [name, was] of laid) {
  if (was.sheet !== baked.sheets.length - 1) throw new Error(`${name} is not the last thing laid in ${jsonPath}`);
  const at: number[] = [];
  for (let i = 0; i < baked.at.length; i += 4) if (baked.at[i + 1] !== was.index) at.push(...baked.at.slice(i, i + 4));
  baked.at = at;
  for (const l of baked.lens) if (l.length > was.index) l.length = was.index;
  baked.frames.length = was.frame0;
  baked.parts.length = was.part0;
  const sheet = baked.sheets.pop() as string;
  if (existsSync(`${dir}/${sheet}`)) unlinkSync(`${dir}/${sheet}`);
  const k = L.findIndex((l) => l.name === name);
  if (k >= 0) L.splice(k, 1);
}
// (just after his ordinary bake: his json holds nothing of the entrance, but lists.json still names its lists: those names taken out)
if (!baked.entrance) for (const name of E.lists) for (let k = L.length - 1; k >= 0; k--) if (L[k].name === name) L.splice(k, 1);
for (const p of Object.keys((baked.entrance?.props ?? {}) as Record<string, unknown>)) if (existsSync(`${dir}/${figure}-${p}.png`)) unlinkSync(`${dir}/${figure}-${p}.png`);
const entrance: Record<string, unknown> = {};

/** Pictures laid in rows on one sheet: the sheet, and where each is. */
function sheetOf(pics: Pic[]): { px: Px; spots: [number, number][] } {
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
  if (high > SHEET) throw new Error(`its frames take ${wide} x ${high}, more than one sheet of ${SHEET}`);
  const px = new Px(wide, high);
  pics.forEach((p, k) => {
    const [sx, sy] = spots[k];
    for (let yy = 0; yy < p.px.h; yy++) px.d.set(p.px.d.subarray(yy * p.px.w * 4, (yy + 1) * p.px.w * 4), ((sy + yy) * wide + sx) * 4);
  });
  return { px, spots };
}

for (const list of lists) {
  const index = L.length;
  if (baked.lens[0].length !== index) throw new Error(`${figure}: its front has ${baked.lens[0].length} lists, lists.json ${index}`);
  const N = framesOf(E.mob, list);
  const pics = Array.from({ length: N }, (_, i) => paint(E.mob, list, side, i / FPS));
  const { px, spots } = sheetOf(pics);
  const name = `${figure}-${list}.png`;
  writeFileSync(`${dir}/${name}`, Buffer.from(encodePng(px.w, px.h, px.d)));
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
  entrance[list] = { sheet: sheetIndex, frame0, part0, index, side } satisfies Laid;
  L.push({ name: list, fps: FPS });
  console.log(`${figure} ${list}: ${N} frames from the ${side}, sheet ${name} ${px.w} x ${px.h}, list ${index} of his`);
}

// (its props: each one picture, cut to what is drawn, its anchor where his feet are, as his frames' are)
const props: Record<string, unknown> = {};
for (const [pname, P] of Object.entries(E.props ?? {})) {
  const p = paint(P.mob, P.move, side, P.t);
  writeFileSync(`${dir}/${figure}-${pname}.png`, Buffer.from(encodePng(p.px.w, p.px.h, p.px.d)));
  props[pname] = { file: `${figure}-${pname}.png`, ...p.part };
  console.log(`${figure} prop ${pname}: ${p.px.w} x ${p.px.h}`);
}
entrance.props = props;
// (and the props alone in a small file of their own, for the game to read as it lays one: boss_cines/<kind>.gd)
writeFileSync(`${dir}/${figure}-entrance.json`, JSON.stringify({ props }, null, 1));
baked.entrance = entrance;
// (and the scene's times for the stage: a script of nothing but numbers, scripts/<figure>_entrance_times.gd)
if (E.times && dir === 'godot/assets/monsters') {
  const said = Object.entries(E.times).map(([k, [s, what]]) => `## ${what}\nconst ${k} := ${Number.isInteger(s) ? s.toFixed(1) : String(s)}\n`);
  writeFileSync(`godot/scripts/${figure}_entrance_times.gd`, `## WRITTEN BY tools/godot_bake_entrance_move.ts, never by hand: the times of ${figure}'s entrance as drawn, seconds (src/art).\nextends RefCounted\n\n${said.join('')}`);
}
writeFileSync(jsonPath, JSON.stringify(baked));
writeFileSync(listsPath, JSON.stringify(allLists, null, 1));
console.log(`laid in ${Date.now() - t0} ms`);
