// THE GODOT PORT: THE NEW SWIPE+HOLD MOVES' OWN PICTURES (his card "Build the six new swipe+hold moves"), baked as a hero's group is
// (scripts/baked_hero.gd reads it: `<group>.json`, its sheets `<group>-N.png`, one key, the dungeon's, its lists by place), from all
// eight of his sides in the game's order (baked_hero.gd SIDES). A group of their own, so that nothing of his own bake changes:
//   aimed-warrior: THE LUNGE (src/art/warrior_lunge2.ts): 0 settling into the couch (COUCH_IN), 1 the couch held (a loop),
//     2 the drive (its flight, by how far through it he is: DRIVE_SPAN), 3 its end (the skid, the point held, the wind-down).
//   aimed-mage: THE BEAM (src/art/mage_beam_walk.ts), all of it in the beam's wind as it throws her back (art/mage_up.ts MU_WIND):
//     0 her run with it pouring, a turn of it, BEAM_RUN_FRAMES pictures (the game picks one by how far she has gone,
//     BEAM_RUN_STRIDE a turn; backwards as she backs away); 1 it begun from her guard, 2 held (a loop from its fourth), 3 let go:
//     her own beam's poses, as her own group has them (lists 42, 41, 43), timed as hers.
//   aimed-ranger: THE POWER DRAW (src/art/ranger_power_draw.ts), him walking with the draw held, a turn of his stalk in
//     DRAW_WALK_FRAMES pictures, the four ways he goes while he faces his mark (moves3.ts WALKS: toward it, to his left, backing
//     away, to his right): 0 to 3 the draw at his cheek, 4 to 7 at its fullest. (Standing, he is his Snipe's own pictures.)
//   node node_modules/tsx/dist/cli.mjs tools/godot_bake_aimed.ts [group,...] [--anew: the same moves by the painters of 23 Dec 2026, as <group>-anew]
import fs from 'node:fs';
import path from 'node:path';
import type { Sprite } from '../src/engine/px';
import type { Px } from '../src/engine/px';
import { paintWithoutCanvas, paintingOf } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { wuSprite } from '../src/art/warrior_up_art';
import type { WuSide } from '../src/art/warrior_up';
import { COUCH_IN, COUCH_LOOP, DRIVE_END, DRIVE_SPAN, WU_COUCH3, WU_DRIVE3 } from '../src/art/warrior_lunge2';
import { muSprite } from '../src/art/mage_up_art';
import { BEAM_RUN_PERIOD, beamRun3 } from '../src/art/mage_beam_walk';
import { MU_MOVES } from '../src/art/mage_up_moves';
import { MU_WIND } from '../src/art/mage_up';
import { ruSprite } from '../src/art/ranger_up_art';
import { DRAW_WALK_PERIOD, drawWalks } from '../src/art/ranger_power_draw';
import { WARRIOR_ANEW } from '../src/art/warrior_anew';
import { MAGE_ANEW } from '../src/art/mage_anew';
import { RANGER_ANEW } from '../src/art/ranger_anew';
import { MAGE_CALM } from '../src/art/mage_calm';
import { RANGER_CALM } from '../src/art/ranger_calm';
import { encodePng } from './png.mjs';

paintWithoutCanvas();
gameSwitches();
const ANEW = process.argv.includes('--anew');
if (ANEW) WARRIOR_ANEW.on = MAGE_ANEW.on = RANGER_ANEW.on = true;
// (the Ranger and the Mage in the paint of the other ten: src/art/ranger_calm.ts, mage_calm.ts; PAINT=anew: as they were before that)
if (ANEW) MAGE_CALM.on = RANGER_CALM.on = process.env.PAINT !== 'anew';

const OUT = path.resolve('godot/assets/heroes');
const FPS = 30;
/** The game's order of the eight sides (scripts/baked_hero.gd SIDES). */
const SIDES: readonly WuSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
type Lister = (side: WuSide) => Sprite[][];

const GROUPS: Record<string, Lister> = {
  'aimed-warrior': (side) => {
    const at = (m: typeof WU_COUCH3, t: number): Sprite => wuSprite(m, t, side);
    const n = (secs: number): number => Math.round(secs * FPS);
    return [
      Array.from({ length: n(COUCH_IN) }, (_, i) => at(WU_COUCH3, i / FPS)),
      Array.from({ length: n(COUCH_LOOP) }, (_, i) => at(WU_COUCH3, COUCH_IN + i / FPS)),
      Array.from({ length: n(DRIVE_SPAN) }, (_, i) => at(WU_DRIVE3, (DRIVE_SPAN * i) / (n(DRIVE_SPAN) - 1))),
      Array.from({ length: n(DRIVE_END) }, (_, i) => at(WU_DRIVE3, DRIVE_SPAN + (i + 1) / FPS)),
    ];
  },
  'aimed-mage': (side) => {
    MU_WIND.blow = 1;
    const m = beamRun3();
    const clip = (mv: typeof m, n: number): Sprite[] => Array.from({ length: n }, (_, i) => muSprite(mv, i / FPS, side));
    const lists = [
      Array.from({ length: BEAM_RUN_FRAMES }, (_, i) => muSprite(m, (BEAM_RUN_PERIOD * i) / BEAM_RUN_FRAMES, side)),
      clip(MU_MOVES.beamstart, 5),
      clip(MU_MOVES.beam, 17),
      clip(MU_MOVES.beamend, 8),
    ];
    MU_WIND.blow = 0;
    return lists;
  },
  'aimed-ranger': (side) => {
    const ways = [...drawWalks(0), ...drawWalks(1)];
    return ways.map((m) => Array.from({ length: DRAW_WALK_FRAMES }, (_, i) => ruSprite(m, (DRAW_WALK_PERIOD * i) / DRAW_WALK_FRAMES, side)));
  },
};
/** How many pictures a turn of his stalk with the draw held has. */
const DRAW_WALK_FRAMES = 16;
/** How many pictures a turn of her run with the beam has (her run's 16). */
const BEAM_RUN_FRAMES = 16;

const SHEET = 2048;
const want = (process.argv.slice(2).find((a) => !a.startsWith('--')) ?? Object.keys(GROUPS).join(',')).split(',');
for (const move of want) {
  const group = ANEW ? `${move}-anew` : move;
  const t0 = Date.now();
  const frames: number[][] = [];
  const parts: Record<string, unknown>[] = [];
  const partsOf = new Map<string, number>();
  const sheets: string[] = [];
  const lens: number[][] = [];
  const at: number[] = [];
  let cur: { px: Px; x: number; y: number }[] = [];
  let x = 0;
  let y = 0;
  let row = 0;
  let wide = 0;
  const close = (): void => {
    if (!cur.length) return;
    const W = wide;
    const H = y + row;
    const d = new Uint8ClampedArray(W * H * 4);
    for (const p of cur) for (let j = 0; j < p.px.h; j++) d.set(p.px.d.subarray(j * p.px.w * 4, (j + 1) * p.px.w * 4), ((p.y + j) * W + p.x) * 4);
    const file = `${group}-${sheets.length}.png`;
    fs.writeFileSync(path.join(OUT, file), encodePng(W, H, Buffer.from(d.buffer)));
    sheets.push(file);
    cur = [];
    x = 0;
    y = 0;
    row = 0;
    wide = 0;
  };
  for (const f of fs.readdirSync(OUT)) if (new RegExp(`^${group}-\\d+\\.png(\\.import)?$`).test(f)) fs.rmSync(path.join(OUT, f));
  SIDES.forEach((side, v) => {
    const lists = GROUPS[move](side);
    lens.push(lists.map((l) => l.length));
    lists.forEach((l, li) => l.forEach((s, fi) => {
      const img = paintingOf(s);
      const { img: _img, ...rest } = s;
      const pj = JSON.stringify(rest);
      let pi = partsOf.get(pj);
      if (pi === undefined) {
        pi = parts.length;
        parts.push(JSON.parse(pj));
        partsOf.set(pj, pi);
      }
      if (x + img.w > SHEET) {
        y += row;
        x = 0;
        row = 0;
      }
      if (y + img.h > SHEET) close();
      cur.push({ px: img, x, y });
      at.push(v, li, fi, frames.length);
      frames.push([sheets.length, x, y, img.w, img.h, pi]);
      x += img.w;
      wide = Math.max(wide, x);
      row = Math.max(row, img.h);
    }));
  });
  close();
  const keys = [{ place: 'dungeon', vet: false, lens, at }];
  fs.writeFileSync(path.join(OUT, `${group}.json`), JSON.stringify({ mark: 'godot', group, sheets, frames, parts, keys }));
  console.log(`baked ${group}: ${lens[0].join(', ')} a side; ${frames.length} frames, ${sheets.length} sheets, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
