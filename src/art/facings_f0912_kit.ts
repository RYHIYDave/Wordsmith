// FLOORS 9 TO 12: THEIR FIGURES TRULY TURNED (art Monsters 9, his words of 8 Dec 2026: “I want all mobs to have 4 real paintings for
// directions, and bosses to have 8”; and of 11 Dec 2026, “upgrading enemies to the four facings and bosses to 8”). A monster's
// sides, in the order the game numbers them: 0 its front (facing down and to the right), 1 its back as the game has always had it,
// 2 `frontL` (facing down and to the left, the figure turned a quarter round before the camera, never its front flipped: what is in
// its right hand stays in its right, the light still from the upper left), 3 `backL` (up and to the left, turned round likewise). A
// boss's eight are the heroes' (art/sides.ts EIGHT_ORDER), each truly turned (art/skeleton.ts project, TURN_SPIN). Behind the game's
// switch FACINGS (godot/scripts/facings.gd): until he says yes, the game shows the first two as ever.

import type { ActorArt, AnimSet } from './actor_types';
import { mobSet } from './new_mobs3';
import type { Mob, MobView } from './new_mobs3';
import type { PaintView } from './skin';

/**
 * A monster painted from four sides; `trueBack`, for Godot's bake, its back truly turned (`rear`: facing up the screen and to the
 * right, what is in its right hand on its right), where today's back is a mirror (src/dev/bake_monsters_page.ts, build/facings-all).
 */
export type FourArt = ActorArt & { frontL: AnimSet; backL: AnimSet; trueBack?: AnimSet };
/** A boss painted from all eight (the heroes' names for them, art/sides.ts EIGHT_ORDER). */
export type EightSides = ActorArt & { toward: AnimSet; frontL: AnimSet; sideL: AnimSet; backL: AnimSet; away: AnimSet; side: AnimSet; trueBack?: AnimSet };

/** The views a monster's four sides are painted in, in the game's order. */
export const FOUR_VIEWS: readonly PaintView[] = ['front', 'back', 'frontL', 'rearL'];
/**
 * The views a boss's eight are painted in, in the game's order (EIGHT_ORDER: front, back, toward, frontL, sideL, backL, away,
 * side): its back as the game has it today (docs/art/facings.md: sides 0 and 1 stay today's pictures, so that with the switch off
 * nothing changes), the other six truly turned.
 */
export const EIGHT_VIEWS: readonly PaintView[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'rearL', 'away', 'sideR'];

/** Of a monster on the bones (art/new_mobs3.ts Mob), its four sides. */
export function mobFour(mob: Mob, pace: number): FourArt {
  return { front: mobSet(mob, 'front', pace), back: mobSet(mob, 'back', pace), frontL: mobSet(mob, 'frontL', pace), backL: mobSet(mob, 'rearL', pace) };
}

/** A figure's four sides from a maker of one side (its own painter, given the view to paint it in). */
export function fourOf(set: (view: PaintView) => AnimSet): FourArt {
  return { front: set('front'), back: set('back'), frontL: set('frontL'), backL: set('rearL'), trueBack: set('rear') };
}

/** A boss's eight sides from a maker of one side. */
export function eightOf(set: (view: PaintView) => AnimSet): EightSides {
  const [front, back, toward, frontL, sideL, backL, away, side] = EIGHT_VIEWS.map(set);
  return { front, back, toward, frontL, sideL, backL, away, side, trueBack: set('rear') };
}

/** Of a boss on the bones, its eight sides. */
export function mobEight(mob: Mob, pace: number): EightSides {
  return eightOf((v) => mobSet(mob, v as MobView, pace));
}

/** The keys a boss's eight are held under, in the game's order (art/sides.ts EIGHT_ORDER). */
export const EIGHT_KEYS = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
/** Each of a boss's eight sides with the view it is painted in (for a maker that dresses each side after making it). */
export function eightPairs(art: EightSides): [AnimSet, PaintView][] {
  const out: [AnimSet, PaintView][] = EIGHT_KEYS.map((k, i) => [art[k], EIGHT_VIEWS[i]]);
  if (art.trueBack) out.push([art.trueBack, 'rear']);
  return out;
}
