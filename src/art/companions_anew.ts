// THE RANGER'S SIX ANIMALS, PAINTED ANEW beside his new paint, behind a switch that is OFF (`COMPANIONS_ANEW`; godot/scripts/companions.gd reads the
// pictures only with its own switch of that name): a hawk, a snake, a wolf, a bat, a fox and a tortoise, each a NEW drawing with the tool
// the new heroes are made with (art/anew_solid.ts). What stays: which six, their colours by nature, their lists, their lengths and the moment each
// bites (art/companions_art_moves.ts). What is new: every shape, the light, the paint, and FOUR true sides, none of them a mirror's.
import type { GameView, Stage } from './skin';
import { stage } from './skin';
import { turnedStage } from './warrior_up';
import { Solid7, paint7 } from './anew_solid';
import type { Drawn7 } from './anew_solid';
import type { V3 } from './skeleton';
import { quadPose } from './companions_art_moves';
import type { Kind } from './companions_art_moves';
import { FOX_FEET, foxAnew } from './companions_anew_fox';
import { batAnew, hangOf, hawkAnew } from './companions_anew_wings';
import { WOLF_FEET, wolfAnew } from './companions_anew_wolf';

/** The four ways they are painted from, as the game numbers a figure of four sides (godot/scripts/baked_figure.gd): how far each is turned. */
export const ANEW_SIDES = ['front', 'back', 'frontL', 'backL'] as const;
export type AnewSide = (typeof ANEW_SIDES)[number];
const SPIN: Record<AnewSide, number> = { front: 0, back: 90, frontL: -90, backL: 180 };
/** The canvas they are painted on, and the floor point under them on it. */
export const ANEW_CANVAS = { w: 168, h: 150, ax: 84, ay: 108 };
export const ANEW_RIM = '#22d0e0';

/** One of them at a moment, laid in pieces. */
export function animalSolid(k: Kind, which: string, t: number, side: AnewSide): { b: Solid7; tip: V3; paws: V3[]; mid: V3 } {
  const b = new Solid7();
  b.sun = 0.55;
  // (he who looks stands to the right of one who faces to the right of the picture, to the left of the others)
  const eyeR = side === 'front' || side === 'back' ? 1 : -1;
  switch (k) {
    case 'hawk': return { b, ...hawkAnew(b, hangOf('hawk', which, t, eyeR)) };
    case 'bat': return { b, ...batAnew(b, hangOf('bat', which, t, eyeR)) };
    case 'fox': return { b, ...foxAnew(b, quadPose(FOX_FEET, which, t)) };
    default: return { b, ...wolfAnew(b, quadPose(WOLF_FEET, which, t)) };
  }
}
export function animalStage(side: AnewSide): Stage {
  return turnedStage(stage('front' as GameView, ANEW_CANVAS.ax, ANEW_CANVAS.ay, ANEW_CANVAS), SPIN[side]);
}
/** One picture of it. */
export function animalPainted(k: Kind, which: string, t: number, side: AnewSide, rim: string | null = ANEW_RIM): Drawn7 {
  const A = animalSolid(k, which, t, side);
  return paint7(A.b, animalStage(side), [], ANEW_CANVAS.w, ANEW_CANVAS.h, rim);
}
