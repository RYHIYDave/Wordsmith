// THE RANGER'S SIX ANIMALS, PAINTED ANEW beside his new paint, behind a switch that is OFF (`COMPANIONS_ANEW`; godot/scripts/companions.gd reads the
// pictures only with its own switch of that name): a hawk, a snake, a wolf, a bat, a fox and a tortoise, each a NEW drawing with the tool
// the new heroes are made with (art/anew_solid.ts). What stays: which six, their colours by nature, their lists, their lengths and the moment each
// bites (art/companions_art_moves.ts). What is new: every shape, the light, the paint, and FOUR true sides, none of them a mirror's.
import type { GameView, Stage } from './skin';
import { stage } from './skin';
import { turnedStage } from './warrior_up';
import { Solid7, paint7, steady } from './anew_solid';
import { Px } from '../engine/px';
import type { Drawn7 } from './anew_solid';
import type { V3 } from './skeleton';
import { TILE3 } from './new_mobs3';
import { COMP_ATTACK, TORT_FEET, moveFrames, quadPose, tortPose } from './companions_art_moves';
import type { Kind } from './companions_art_moves';
import { FOX_FEET, foxAnew } from './companions_anew_fox';
import { snakeAnew, snakeCoil } from './companions_anew_snake';
import { tortoiseAnew } from './companions_anew_tortoise';
import { batAnew, hangOf, hawkAnew } from './companions_anew_wings';
import { WOLF_FEET, wolfAnew } from './companions_anew_wolf';

/** The four ways they are painted from, as the game numbers a figure of four sides (godot/scripts/baked_figure.gd): how far each is turned. */
export const ANEW_SIDES = ['front', 'back', 'frontL', 'backL'] as const;
export type AnewSide = (typeof ANEW_SIDES)[number];
const SPIN: Record<AnewSide, number> = { front: 0, back: 90, frontL: -90, backL: 180 };
/** The canvas they are painted on, and the floor point under them on it. */
export const ANEW_CANVAS = { w: 168, h: 150, ax: 84, ay: 108 };
export const ANEW_RIM = '#22d0e0';

/** How large each is on the screen beside how it is sculpted: none more than a seventh over October's. */
const SIZE: Record<Kind, number> = { hawk: 1, snake: 1, wolf: 0.93, bat: 1, fox: 0.94, tortoise: 0.94 };
/** A walker's feet as its sculptor is to have them, so that made `k` as large they go over the floor just as fast as before. */
function strode<T extends { feet: V3[] }>(P: T, rest: readonly V3[], k: number): T {
  return { ...P, feet: P.feet.map((f, i) => [rest[i][0] + (f[0] - rest[i][0]) / k, f[1], f[2]] as V3) };
}
/** The whole of it made `k` as large about the floor point under it. */
function sized(b: Solid7, k: number): void {
  if (k === 1) return;
  const by = (p: V3): V3 => [p[0] * k, p[1] * k, p[2] * k];
  for (const t of b.tris) (t as { p: readonly [V3, V3, V3] }).p = [by(t.p[0]), by(t.p[1]), by(t.p[2])];
  for (const d of b.dots) d.p = by(d.p);
}
/** One of them at a moment, laid in pieces. */
export function animalSolid(k: Kind, which: string, t: number, side: AnewSide): { b: Solid7; tip: V3; paws: V3[]; mid: V3 } {
  const b = new Solid7();
  b.sun = 0.55;
  // (he who looks stands to the right of one who faces to the right of the picture, to the left of the others)
  const eyeR = side === 'front' || side === 'back' ? 1 : -1, away = side === 'back' || side === 'backL';
  const z = SIZE[k];
  const made = ((): { tip: V3; paws: V3[]; mid: V3 } => {
    switch (k) {
      case 'hawk': return hawkAnew(b, hangOf('hawk', which, t, eyeR, away));
      case 'bat': return batAnew(b, hangOf('bat', which, t, eyeR, away));
      case 'fox': return foxAnew(b, strode(quadPose(FOX_FEET, which, t), FOX_FEET.feet, z));
      case 'snake': return snakeAnew(b, snakeCoil(which, t, side === 'frontL' || side === 'back'));
      case 'tortoise': return tortoiseAnew(b, strode(tortPose(which, t), TORT_FEET, z));
      default: return wolfAnew(b, strode(quadPose(WOLF_FEET, which, t), WOLF_FEET.feet, z));
    }
  })();
  sized(b, z);
  const by = (p: V3): V3 => [p[0] * z, p[1] * z, p[2] * z];
  return { b, tip: by(made.tip), paws: made.paws.map(by), mid: by(made.mid) };
}
export function animalStage(side: AnewSide): Stage {
  return turnedStage(stage('front' as GameView, ANEW_CANVAS.ax, ANEW_CANVAS.ay, ANEW_CANVAS), SPIN[side]);
}
/** One picture of it. */
export function animalPainted(k: Kind, which: string, t: number, side: AnewSide, rim: string | null = ANEW_RIM): Drawn7 {
  const A = animalSolid(k, which, t, side);
  return paint7(A.b, animalStage(side), [], ANEW_CANVAS.w, ANEW_CANVAS.h, rim);
}

/** A whole list of it from a side, `n` pictures at `fps`: each dot's tone held still from picture to picture where nothing moves over it. */
export function animalList(k: Kind, which: string, n: number, fps: number, side: AnewSide): Px[] {
  const round = which !== 'attack';
  const all = Array.from({ length: n }, (_, i) => animalPainted(k, which, i / fps, side));
  return all.map((_, i) => {
    const near = [-1, 0, 1].map((d) => (round ? all[(i + d + n) % n] : all[Math.max(0, Math.min(n - 1, i + d))]));
    return steady(near, 1, 1);
  });
}
/** ITS SHADE ON THE FLOOR: how long and how broad (tiles, half its lengths), how dark; and how far before its own spot it lies in each picture of its bite. */
export function animalShade(k: Kind, bite: { n: number; fps: number }): { long: number; wide: number; dark: number; bite: number[] } {
  const S: Record<Kind, readonly [number, number, number]> = { hawk: [0.15, 0.27, 0.2], snake: [0.33, 0.19, 0.28], wolf: [0.4, 0.17, 0.3], bat: [0.13, 0.25, 0.2], fox: [0.31, 0.12, 0.28], tortoise: [0.33, 0.26, 0.3] };
  const [long, wide, dark] = S[k], rest = animalSolid(k, 'attack', 0, 'front').mid[0];
  return { long, wide, dark, bite: Array.from({ length: bite.n }, (_, i) => Math.round(((animalSolid(k, 'attack', i / bite.fps, 'front').mid[0] - rest) / TILE3) * 1000) / 1000) };
}
/** Their icons, square: each itself at the moment it is best known by, made larger, in the same paint. */
export const ANEW_ICON = 44;
const ICON: Record<Kind, { which: string; t: number; side: AnewSide; big: number; x: number; y: number }> = {
  hawk: { which: 'attack', t: 0.3, side: 'front', big: 1, x: 22, y: 60 }, snake: { which: 'attack', t: 0.3667, side: 'front', big: 1, x: 16, y: 34 },
  wolf: { which: 'stand', t: 0.9, side: 'frontL', big: 1, x: 24, y: 36 }, bat: { which: 'attack', t: 0.3, side: 'front', big: 1, x: 22, y: 54 },
  fox: { which: 'stand', t: 0.6, side: 'frontL', big: 1, x: 24, y: 36 }, tortoise: { which: 'stand', t: 0, side: 'front', big: 1, x: 21, y: 34 },
};
export function animalIcon(k: Kind): Px {
  const I = ICON[k], A = animalSolid(k, I.which, I.t, I.side);
  sized(A.b, I.big);
  const st = turnedStage(stage('front' as GameView, I.x, I.y, { w: ANEW_ICON, h: ANEW_ICON }), SPIN[I.side]);
  return paint7(A.b, st, [], ANEW_ICON, ANEW_ICON, ANEW_RIM).px;
}
void COMP_ATTACK; void moveFrames;
