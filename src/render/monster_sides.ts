// THE MONSTERS' TRUE FACINGS: WHICH FIGURES ARE BAKED FROM FOUR SIDES, AND WHICH FROM EIGHT (the art rulebook's Monsters 9: “I want
// all mobs to have 4 real paintings for directions, and bosses to have 8”; docs/art/facings.md, the recipe).
//
// ONE LINE A FIGURE, `name: 4` or `name: 8` (its name as the bestiary has it, art/bestiary.ts MonsterFigure: 'fieldhand:1' for a
// kind's other look). Each worker adds only its own lines, in the block of its floors, so that the merges stay trivial.
//
// A figure declared here must give, from its make function (art/bestiary.ts `of`), the AnimSets of its other sides, each the figure
// TURNED ROUND FOR REAL, never a flipped picture:
//   4: `frontL` and `backL` beside `front` and `back` (FOUR_ORDER), baked in that order: 0 front (facing down the screen and to the
//      right), 1 back (as it is today: facing up the screen), 2 frontL (facing down the screen and to the left), 3 backL (facing up
//      the screen and to the left). The game picks them as godot/scripts/baked_figure.gd side_of: left when fx - fy < 0, away when
//      fx + fy < -0.2.
//   8: the heroes' eight (art/sides.ts EIGHT_ORDER: front, back, toward, frontL, sideL, backL, away, side).
// The bake (tools/godot_bake_figures.mjs, the release's tools/bake_monsters.mjs) then bakes every side (art/sides.ts heroSides), and
// the game draws each truly once his switch is on (godot/scripts/facings.gd FACINGS, off till he has seen them and said yes).

import type { ActorArt, AnimSet } from '../art/actor_types';

export const MONSTER_SIDES: Readonly<Record<string, 4 | 8>> = {
  // (the proof of the plumbing: the skeleton, art/monster_bones.ts makeSkeletonArt, its frontL and backL painted turned)
  skeleton: 4,
  // floors 9 to 12's (build/facings-f09-12)
  deer: 4,
  drowned: 4,
  hushed: 4,
  'hushed:1': 4,
  'hushed:2': 4,
  watch: 4,
  'watch:1': 4,
  scribe: 4,
  hound: 4,
  rat: 4,
  dredger: 4,
  stag: 8,
  mistwolf: 8,
  crier: 8,
  ratking: 8,
  // --- floors' workers: your lines below, one a figure ---
  // (floors 1 to 4, the Crypt, and the practice room: art/mob_turned.ts turns each on the bones; the archer as the skeleton is)
  archer: 4,
  cultist: 4,
  priest: 4,
  shade: 4,
  boneward: 4,
  champion: 4,
  marksman: 4,
  dagger: 4,
  headsman: 8,
  chained: 8,
  chained1: 8,
  chained2: 8,
  stoker: 8,
  amalgam: 8,
  minifm: 8,
  // (the lesser fleshmancer at the diggers' breach, floor 4: baked by tools/godot_bake_breach_figs.ts fm)
  breachfm: 8,
  // floors 5 to 8 (art/facings_f05_08.ts: each figure's own front painted again truly turned, art/facings_turn.ts)
  fleshmancer: 8, // floor 5's boss
  keyblade: 8, // floor 5's key-bearers, side bosses with fights of their own
  keyflame: 8,
  firepot: 4, // floor 6's
  chanter: 4,
  vulture: 4, // floor 7's
  queen: 8, // floor 7's boss, the Carrion Queen
  scorpion: 4, // floor 8's
  cantor: 8, // floor 8's boss
  // (floors 13 to 16: the art lane's facings-f13-16; each on the bones or sculpted, truly turned: art/mob_sides.ts)
  fieldhand: 4,
  'fieldhand:1': 4,
  carter: 4,
  patient: 4,
  orderly: 4,
  bookwarden: 4,
  swan: 4,
  gardener: 4,
  groom: 4,
  pguard: 4,
  'pguard:1': 4,
  'pguard:2': 4,
  'pguard:3': 4,
  scraper: 8,
  quill: 8,
  physician: 8,
  censor: 8,
  princess: 8,
  // --- floors 17 to 20 and the endless floors (art/facings_f17.ts; docs/mockups/facings/f17-20/) ---
  // (floor 17, the Masque: the footmen; the twelve dancers, six rooms' ladies and gentlemen; the Silent Order, its armed (19) and
  // its masks (20); the Prince, its boss)
  footman: 4,
  dancer: 4,
  'dancer:1': 4,
  'dancer:2': 4,
  'dancer:3': 4,
  'dancer:4': 4,
  'dancer:5': 4,
  'dancer:6': 4,
  'dancer:7': 4,
  'dancer:8': 4,
  'dancer:9': 4,
  'dancer:10': 4,
  'dancer:11': 4,
  order: 4,
  'order:1': 4,
  'order:2': 4,
  prince: 8,
  // (floor 18, the Gallery: the ladies-in-waiting, the Queen's guard; the Queen, its boss)
  lady: 4,
  qguard: 4,
  gqueen: 8,
  // (floor 19, the Keep: the crossbowmen, the King's knights, the banner furled and without it; the King riding, alone, and his Hush)
  xbow: 4,
  kknight: 4,
  'kknight:1': 4,
  gking: 8,
  'gking:1': 8,
  'gking:2': 8,
  // (floor 20, the Quiet Tower: the Hush shapes, the rime shades, the royals' shadows; the Moth, its boss)
  hshape: 4,
  rshade: 4,
  rshadow: 4,
  'rshadow:1': 4,
  'rshadow:2': 4,
  'rshadow:3': 4,
  moth: 8,
};

/** A figure's four sides, in the order the game numbers them (godot/scripts/baked_figure.gd side_of). */
export const FOUR_ORDER = ['front', 'back', 'frontL', 'backL'] as const;
export type FourSide = (typeof FOUR_ORDER)[number];

/**
 * How far each of the four is turned round from the front, degrees TO THE FIGURE'S LEFT (as art/centipede.ts CP_SIDES and
 * art/foreman_art.ts have it), for a figure sculpted in three dimensions and painted from any angle; and the view of art/skeleton.ts
 * `project` (and art/new_mobs3.ts paintMob, art/skin.ts PaintView) that sees it so: `rearL` is the backL.
 * (Today's `back` view, the figure seen over its left shoulder and turned over as in a mirror, is kept as side 1, as the game has it
 * now; a figure painted truly from behind may use `rear` for it, on his yes to its pictures.)
 */
export const FOUR_TURN: Readonly<Record<FourSide, { turn: number; view: 'front' | 'back' | 'frontL' | 'rearL' }>> = {
  front: { turn: 0, view: 'front' },
  back: { turn: 90, view: 'back' },
  frontL: { turn: -90, view: 'frontL' },
  backL: { turn: 180, view: 'rearL' },
};

/** A figure baked from four sides. */
export type FourArt = ActorArt & Record<FourSide, AnimSet> & { sides: 4 };

/** How many sides a figure is declared to be baked from: 2 (front and back, the game mirroring them), 4 or 8. */
export function sidesOf(figure: string): 2 | 4 | 8 {
  return MONSTER_SIDES[figure] ?? 2;
}

/**
 * A figure's art as declared (art/bestiary.ts `of`, as each is made): one declared 4 marked so (`sides: 4`, which art/sides.ts
 * heroSides reads), one declared 4 or 8 checked to have its sides. A declared figure without them stops the bake, naming what is
 * missing, rather than be baked from two.
 */
export function sided<A extends ActorArt>(figure: string, art: A): A {
  const n = sidesOf(figure);
  const has = (k: string): boolean => Object.prototype.hasOwnProperty.call(art, k) && !!(art as unknown as Record<string, unknown>)[k];
  if (n === 4) {
    const missing = FOUR_ORDER.filter((k) => !has(k));
    if (missing.length) throw new Error(`${figure}: declared 4 sides (render/monster_sides.ts) but its art has no ${missing.join(', ')} (docs/art/facings.md)`);
    (art as unknown as { sides: number }).sides = 4;
  } else if (n === 8) {
    const missing = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'].filter((k) => !has(k));
    if (missing.length) throw new Error(`${figure}: declared 8 sides (render/monster_sides.ts) but its art has no ${missing.join(', ')} (docs/art/facings.md)`);
  }
  return art;
}
