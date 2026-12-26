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
import { COMP_ATTACK, COMP_GAIT, TORT_FEET, quadPose, tortPose } from './companions_art_moves';
import type { Kind, QuadPose } from './companions_art_moves';
import { layGift, layWake } from './companions_anew_gifts';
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
/** THE LOPE: the back is lowest as the forepaws take the weight and highest in the long moment when no paw is down (from `off` of the turn to its end): body
 * and paws go up together, and the shade stays on the floor under them. */
function loped(P: QuadPose, k: 'wolf' | 'fox', which: string, t: number): QuadPose {
  if (which !== 'walk') return P;
  const T = COMP_GAIT[k].period, ph = t / T - Math.floor(t / T), off = k === 'wolf' ? 0.74 : 0.72, up = ph > off ? Math.sin((Math.PI * (ph - off)) / (1 - off)) : 0;
  const hop = 3.2 * up;
  return { ...P, z: 0.9 * Math.cos(Math.PI * 2 * (ph - 0.87)) - 0.3 + hop, feet: P.feet.map((f) => (ph > off ? [f[0], f[1], f[2] + hop] as V3 : f)) };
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
      case 'fox': return foxAnew(b, strode(loped(quadPose(FOX_FEET, which, t), 'fox', which, t), FOX_FEET.feet, z));
      case 'snake': return snakeAnew(b, snakeCoil(which, t, side === 'frontL' || side === 'back'));
      case 'tortoise': return tortoiseAnew(b, strode(tortPose(which, t), TORT_FEET, z));
      default: return wolfAnew(b, strode(loped(quadPose(WOLF_FEET, which, t), 'wolf', which, t), WOLF_FEET.feet, z));
    }
  })();
  sized(b, z);
  const by = (p: V3): V3 => [p[0] * z, p[1] * z, p[2] * z];
  return { b, tip: by(made.tip), paws: made.paws.map(by), mid: by(made.mid) };
}
export function animalStage(side: AnewSide): Stage {
  return turnedStage(stage('front' as GameView, ANEW_CANVAS.ax, ANEW_CANVAS.ay, ANEW_CANVAS), SPIN[side]);
}
/** How broad the air is torn by what strikes (picture dots): talons, a head, jaws, a muzzle, a nose, a shell. */
const WAKE: Record<Kind, number> = { hawk: 6, snake: 6, wolf: 6.5, bat: 5, fox: 5, tortoise: 7 };
/** One picture of it; of its bite, with the wake of the strike under it and what it leaves over it. */
export function animalPainted(k: Kind, which: string, t: number, side: AnewSide, rim: string | null = ANEW_RIM): Drawn7 {
  const A = animalSolid(k, which, t, side);
  const D = paint7(A.b, animalStage(side), [], ANEW_CANVAS.w, ANEW_CANVAS.h, rim);
  if (which !== 'attack') return D;
  const st = animalStage(side), at = (p: V3): readonly [number, number] => { const q = st.at(p); return [q[0], q[1]]; }, H = COMP_ATTACK;
  const tip = (tt: number): V3 => animalSolid(k, 'attack', tt, side).tip;
  if (t > H.strike + 0.01 && t < H.hit + 0.01) layWake(D.px, Array.from({ length: 9 }, (_, i) => at(tip(H.strike - 0.01 + ((t - H.strike + 0.004) * i) / 8))), WAKE[k], k.length);
  layGift(D.px, k, t - H.hit, at, (since) => tip(H.hit + since), A.mid);
  return D;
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
/** Their icons, square: each itself at the moment it is best known by, in the middle of it, in the same paint and at the same size. */
export const ANEW_ICON = 54;
const ICON: Record<Kind, readonly [string, number, AnewSide]> = { hawk: ['attack', 0.3, 'front'], snake: ['attack', 0.3667, 'front'], wolf: ['stand', 0.9, 'frontL'], bat: ['attack', 0.3, 'front'], fox: ['stand', 0.6, 'frontL'], tortoise: ['stand', 0, 'front'] };
export function animalIcon(k: Kind): Px {
  const [which, t, side] = ICON[k], p = paint7(animalSolid(k, which, t, side).b, animalStage(side), [], ANEW_CANVAS.w, ANEW_CANVAS.h, ANEW_RIM).px;
  const b = p.bounds(1) as { x: number; y: number; w: number; h: number };
  return p.crop(Math.round(b.x + b.w / 2 - ANEW_ICON / 2), Math.round(b.y + b.h / 2 - ANEW_ICON / 2), ANEW_ICON, ANEW_ICON);
}
