// A MONSTER ON THE BONES FROM FOUR SIDES, A BOSS FROM EIGHT (the art rulebook, Monsters 9; the owner's words, 8 Dec 2026: “I want all
// mobs to have 4 real paintings for directions, and bosses to have 8”; and 11 Dec 2026: “For the next hour I want you to throw as
// many helpers you can at upgrading enemies to the four facings and bosses to 8”).
//
// A figure sculpted on the heroes' bones (art/new_mobs3.ts Mob) is solid: every side of it is the same figure at the same moment of
// the same move, truly turned before the game's camera (art/skeleton.ts `project`), never another side's picture in a mirror. What is
// in its right hand stays in its right, a strap over its left shoulder stays on its left, and the light still falls from the upper
// left on every side (art/skin.ts lays the light on what is seen).
//
// THE SIDES IN THE GAME'S ORDER (src/render/monster_sides.ts declares each figure's count):
//   FOUR:  0 front (facing down and to the right), 1 back (the game's back as it has always been), 2 frontL (facing down and to the
//          left, truly turned), 3 backL (facing up and to the left, truly turned).
//   EIGHT: the heroes' order (art/sides.ts EIGHT_ORDER): front, back, toward, frontL, sideL, backL, away, side.
// Its front and back are the very pictures the game has today (mobSet(mob, 'front' | 'back')), to the pixel.

import type { ActorArt, AnimSet } from './actor_types';
import { canvasOf, mobSet } from './new_mobs3';
import type { Mob, SideView } from './new_mobs3';
import { sidesOf } from '../render/monster_sides';

/** The four sides of a monster, in the game's order, as each is painted. */
export const FOUR_VIEWS: readonly SideView[] = ['front', 'back', 'frontL', 'rearL'];
/** The eight sides of a boss, in the game's order (art/sides.ts EIGHT_ORDER: front, back, toward, frontL, sideL, backL, away, side). */
export const EIGHT_VIEWS: readonly SideView[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'rearL', 'away', 'sideR'];
/** The names the game's art gives the sides (art/warrior_up.ts WuSide), in the same order. */
export const SIDE_NAMES = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
export type SideName = (typeof SIDE_NAMES)[number];
const FOUR_NAMES: readonly SideName[] = ['front', 'back', 'frontL', 'backL'];

/**
 * A figure turned round may reach where its own canvas, made for its front and back, does not (the Princess's vine lashed out to her
 * left): its turned sides painted on a canvas grown by `PAD` all round, the floor point kept where it is on it, so nothing is cut off.
 * (A frame is cut down to the figure as the game holds it, art/kit.ts toSprite: the room round it costs nothing.)
 */
const PAD = 200;
export function roomyMob(mob: Mob): Mob {
  const c = canvasOf(mob);
  return { ...mob, aura: { ...mob.aura, x: mob.aura.x + PAD, y: mob.aura.y + PAD }, canvas: { w: c.w + PAD * 2, h: c.h + PAD * 2, ax: c.ax + PAD, ay: c.ay + PAD } };
}
const turnedSet = (mob: Mob, v: SideView, pace: number): AnimSet => mobSet(v === 'front' || v === 'back' ? mob : roomyMob(mob), v, pace);

/** A figure's sets from `n` sides, in the game's order. */
export function mobSides(mob: Mob, n: 4 | 8, pace = mob.pace): AnimSet[] {
  return (n === 8 ? EIGHT_VIEWS : FOUR_VIEWS).map((v) => turnedSet(mob, v, pace));
}

/**
 * A figure's pictures from `n` sides as the game holds a monster's: `front` and `back` as ever, and the rest by their sides' names
 * (frontL and backL; with eight, toward, sideL, away and side too).
 */
export function mobArt(mob: Mob, n: 4 | 8, pace = mob.pace): ActorArt & Partial<Record<SideName, AnimSet>> {
  const sets = mobSides(mob, n, pace);
  const names = n === 8 ? SIDE_NAMES : FOUR_NAMES;
  const out: Partial<Record<SideName, AnimSet>> = {};
  names.forEach((k, i) => (out[k] = sets[i]));
  return out as ActorArt & Partial<Record<SideName, AnimSet>>;
}

/** The view each side is painted in, by the side's name (for a figure painted by its own hand, not by mobSet). */
export const VIEW_OF: Readonly<Record<SideName, SideView>> = {
  front: 'front',
  back: 'back',
  toward: 'toward',
  frontL: 'frontL',
  sideL: 'sideL',
  backL: 'rearL',
  away: 'away',
  side: 'sideR',
};

/**
 * A figure's art as the game has it (its `front` and `back`), given the rest of its `n` sides by `setOf` (each side's own set, truly
 * turned): what render/monster_sides.ts asks of a figure declared there. Its front and back are left as they are, to the pixel.
 */
export function withSidesBy<A extends ActorArt>(art: A, n: 4 | 8, setOf: (view: SideView) => AnimSet): A {
  const names = n === 8 ? SIDE_NAMES : FOUR_NAMES;
  const out = art as A & Partial<Record<SideName, AnimSet>>;
  for (const k of names) if (k !== 'front' && k !== 'back' && !out[k]) out[k] = setOf(VIEW_OF[k]);
  return out;
}
/** The same for a figure on the bones (art/new_mobs3.ts mobSet), at the pace its art was made at. */
export function withSides<A extends ActorArt>(art: A, mob: Mob, n: 4 | 8, pace = mob.pace): A {
  return withSidesBy(art, n, (v) => turnedSet(mob, v, pace));
}
/**
 * A figure's art given the sides render/monster_sides.ts declares for it (`figure`: its name as the bestiary has it, 'pguard:1' for a
 * kind's other look): none more if it is not declared, so that the game is as it was.
 */
export function declaredSides<A extends ActorArt>(figure: string, art: A, setOf: (view: SideView) => AnimSet): A {
  const n = sidesOf(figure);
  return n === 2 ? art : withSidesBy(art, n, setOf);
}
/** The same for a figure on the bones. */
export function declaredMob<A extends ActorArt>(figure: string, art: A, mob: Mob, pace = mob.pace): A {
  return declaredSides(figure, art, (v) => turnedSet(mob, v, pace));
}
