// MONSTERS AND BOSSES TRULY TURNED ROUND (the art rulebook's Monsters 9: “I want all mobs to have 4 real paintings for directions,
// and bosses to have 8”, 8 Dec 2026; the owner's word of 11 Dec 2026: “For the next hour I want you to throw as many helpers you can
// at upgrading enemies to the four facings and bosses to 8”).
//
// HOW: every figure painted on the bones (art/skin.ts stage: the Mob figures of art/new_mobs3.ts, and those painted the same way)
// is built in its own space and only then seen by the game's camera. So each of its moves, painted by ITS OWN CODE from in front,
// is painted again with the stage turned (skin.ts STAGE_TURN): the very same pose at the same moment, the figure turned on the floor
// and seen so. Nothing is flipped: what is in its right hand stays in its right, a pad on its left shoulder stays on its left, and
// the light is laid as the eye sees it (skin.ts LX, LY, LZ), so it still falls from the upper left on every side.
//
// Its FRONT is not touched, to the pixel: the game's own pictures. Of a figure painted from four sides, its BACK is today's too;
// the two more are `frontL` (facing down and to the left) and `backL` (up and to the left). Of a boss painted from eight, its front and
// back are today's and the six others the figure turned (art/sides.ts EIGHT_ORDER, art/sides_more.ts MORE_TURN).

import type { ActorArt, AnimSet, Clip } from './actor_types';
import { lazyFrames } from './kit';
import { STAGE_TURN } from './skin';
import type { PaintView } from './skin';
import type { Sprite } from '../engine/px';
import type { WuSide } from './warrior_up';

/** The two more sides of a figure painted from four, in the game's order after its front (0) and back (1): 2 `frontL`, 3 `backL`. */
export const FOUR_MORE: readonly { name: 'frontL' | 'backL'; view: PaintView }[] = [
  { name: 'frontL', view: 'frontL' },
  { name: 'backL', view: 'rearL' },
];

/** Each of the eight sides of a boss (art/sides.ts EIGHT_ORDER), the view it is painted in: the figure turned MORE_TURN degrees to its left. */
export const EIGHT_VIEW: Readonly<Record<WuSide, PaintView>> = {
  front: 'front',
  back: 'rear',
  toward: 'turn-45',
  frontL: 'frontL',
  sideL: 'turn-135',
  backL: 'rearL',
  away: 'turn135',
  side: 'turn45',
};

/** `make` with every stage asked for from in front turned to `view`. */
export function seenAs<T>(view: PaintView, make: () => T): T {
  const was = STAGE_TURN.to;
  STAGE_TURN.to = view;
  try {
    return make();
  } finally {
    STAGE_TURN.to = was;
  }
}

/** A list of frames, each painted from `of` (the figure's own list from in front) with the stage turned to `view`. */
function turnedList(of: readonly Sprite[], view: PaintView): Sprite[] {
  return lazyFrames(of.length, (i) => seenAs(view, () => of[i]));
}

function turnedClip(c: Clip, view: PaintView): Clip {
  return { ...c, frames: turnedList(c.frames, view) };
}

/** A figure's set from in front (made fresh for this side: its frames not yet painted), every list of it turned to `view`. */
export function turnedSet(front: AnimSet, view: PaintView): AnimSet {
  const out: AnimSet = { ...front };
  // (its lists read by name, never by looking at their frames: reading a frame is what paints it, art/kit.ts lazyFrames)
  for (const k of ['idle', 'walk', 'attack', 'heavy', 'leap'] as const) if (front[k]) out[k] = turnedList(front[k]!, view);
  if (front.walkWays) out.walkWays = front.walkWays.map((l) => turnedList(l, view));
  if (front.stops) out.stops = front.stops.map((c) => turnedClip(c, view));
  if (front.start) out.start = turnedClip(front.start, view);
  const c = front.clips;
  if (c) {
    const clips: NonNullable<AnimSet['clips']> = { ...c };
    const cr = clips as unknown as Record<string, unknown>;
    for (const [k, v] of Object.entries(c)) {
      if (k === 'moves' || !v || typeof v !== 'object') continue;
      if (Array.isArray(v)) cr[k] = (v as Clip[]).map((x) => turnedClip(x, view));
      else if ('frames' in (v as object)) cr[k] = turnedClip(v as Clip, view);
      else cr[k] = Object.fromEntries(Object.entries(v as Record<string, Clip>).map(([n, x]) => [n, turnedClip(x, view)]));
    }
    if (c.moves) {
      const moves: Record<string, Clip> = {};
      for (const [k, v] of Object.entries(c.moves)) moves[k] = turnedClip(v, view);
      clips.moves = moves;
    }
    out.clips = clips;
  }
  return out;
}

/**
 * A figure's art with its turned sides: `make` is how the game makes it (called once for the game's own two sides, and again,
 * fresh, for each turned side). Four: its own front and back, `frontL` and `backL` added. Eight: its own front and back, the six
 * others turned (art/sides.ts EightArt, its sides in EIGHT_ORDER).
 */
export function turnedArt(make: () => ActorArt, count: 4 | 8): ActorArt {
  const art = make();
  const side = (view: PaintView): AnimSet => turnedSet(make().front, view);
  if (count === 4) {
    const more: Record<string, AnimSet> = {};
    for (const s of FOUR_MORE) more[s.name] = side(s.view);
    return { ...art, ...more } as ActorArt;
  }
  const eight: Record<string, AnimSet> = {};
  // (its front and back today's pictures, to the pixel (docs/art/facings.md): a figure painted truly from behind, `trueBack`, has
  // today's back the very view `rear`; one seen from behind over its left shoulder keeps that, as the game shows it now)
  for (const [name, view] of Object.entries(EIGHT_VIEW)) eight[name] = name === 'front' ? art.front : name === 'back' ? art.back : side(view);
  return { ...art, ...eight } as ActorArt;
}

/** A figure's sides in the game's order (four: front, back, frontL, backL; eight: art/sides.ts EIGHT_ORDER). */
export function turnedSides(art: ActorArt, count: 4 | 8): AnimSet[] {
  const a = art as unknown as Record<string, AnimSet>;
  return count === 4 ? [a.front, a.back, a.frontL, a.backL] : (['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const).map((k) => a[k]);
}
