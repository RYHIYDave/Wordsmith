// THE MONSTERS' TRUE FACINGS FOR A MONSTER ON THE BONES (art/new_mobs3.ts Mob; render/monster_sides.ts, docs/art/facings.md; the
// art rulebook's Monsters 9: “I want all mobs to have 4 real paintings for directions, and bosses to have 8”). A figure sculpted in
// three dimensions is painted from any side by turning it before the game's camera (art/skeleton.ts `project`, art/warrior_up.ts
// turnedStage): what is in his right hand stays in his right, what hangs on his left side stays on his left, and the light still
// falls from the upper left of the screen, as it does on every side of a hero. Never a side's picture in a mirror.
//
// Its `front` and `back` are left as the game has them today (art/new_mobs3.ts mobSet, untouched); the others are made here, each
// with every move the front has: its stand, its walk, its attack, its reel, its other moves and its death.

import type { ActorArt, AnimSet, Clip } from './actor_types';
import { lazyFrames, toSprite } from './kit';
import type { Light } from '../engine/px';
import { DEATH_FPS } from './mkit';
import { canvasOf, deathOfMobOn, paintMobOn, walkFpsAt } from './new_mobs3';
import type { Mob, MobCanvas } from './new_mobs3';
import { stage } from './skin';
import type { Stage } from './skin';
import { MORE_TURN } from './sides_more';
import { mobSet } from './new_mobs3';
import { turnedStage } from './warrior_up';
import type { WuSide } from './warrior_up';
import { FOUR_ORDER, sidesOf } from '../render/monster_sides';
import { EIGHT_ORDER } from './sides';

/** The sides that face the left of the screen: their floor point is as far over the other way, so that what reaches out before the figure (a blade, a flung hand) has the room it has facing right. */
const FACES_LEFT: ReadonlySet<WuSide> = new Set<WuSide>(['frontL', 'sideL', 'backL']);

/** The canvas a side is painted on: the figure's own, its floor point mirrored across it for a side facing left. */
export function sideCanvas(mob: Mob, side: WuSide): MobCanvas {
  const can = canvasOf(mob);
  return FACES_LEFT.has(side) ? { ...can, ax: can.w - can.ax } : can;
}

/** The stage a side is painted on: the game's own views for its four (`frontL`, and `rearL` for the backL), and the front turned round (art/sides_more.ts MORE_TURN) for the other four of the eight. */
export function sideStage(mob: Mob, side: WuSide): Stage {
  const can = sideCanvas(mob, side);
  if (side === 'frontL') return stage('frontL', can.ax, can.ay, can);
  if (side === 'backL') return stage('rearL', can.ax, can.ay, can);
  return turnedStage(stage('front', can.ax, can.ay, can), MORE_TURN[side]);
}

/** Its pool of light, as far behind it on a side facing left as it is on the right. */
function auraOn(mob: Mob, side: WuSide): Light {
  const can = canvasOf(mob);
  const a = mob.aura;
  return FACES_LEFT.has(side) ? { ...a, x: can.w - a.x } : a;
}

const CLIP_FPS3 = 30;
const endOf = (keys: ReadonlyArray<{ at: number }>): number => keys[keys.length - 1].at;

/** ONE SIDE of a monster on the bones, truly turned, in the shape the game holds a monster's pictures (as art/new_mobs3.ts mobSet: the same lists, the same lengths). */
export function turnedSet(mob: Mob, side: WuSide, pace: number): AnimSet {
  const can = sideCanvas(mob, side);
  const aura = auraOn(mob, side);
  const fr = (which: string, t: number) => toSprite(paintMobOn(mob, which, t, sideStage(mob, side)), aura, can.ax, can.ay);
  const idle = lazyFrames(mob.idleFrames, (i) => fr('stand', i / mob.idleFps));
  const walk = lazyFrames(mob.walkFrames, (i) => fr('walk', i / mob.walkFps));
  const n = Math.round(endOf(mob.attack.motion.keys) * CLIP_FPS3) + 1;
  const attack: Clip = { frames: lazyFrames(n, (i) => fr('attack', i / CLIP_FPS3)), fps: CLIP_FPS3, hit: mob.hit };
  const pick = (seconds: number): number => Math.max(0, Math.min(n - 1, Math.round(seconds * CLIP_FPS3)));
  const picks = [pick(mob.hit * 0.7), pick(mob.hit + 0.035), pick(((n - 1) / CLIP_FPS3 + mob.hit) / 2)];
  const dieN = Math.round(mob.dieTime * DEATH_FPS) + 1;
  // (a dying thing has no pool of light behind it, and no edge of light round it)
  const die: Clip = { frames: lazyFrames(dieN, (i) => toSprite(deathOfMobOn(mob, i / (dieN - 1), sideStage(mob, side), `:${side}`), null, can.ax, can.ay)), fps: DEATH_FPS };
  const rn = Math.round(mob.reelTime * CLIP_FPS3) + 1;
  const reel: Clip = { frames: lazyFrames(rn, (i) => fr('reel', i / CLIP_FPS3)), fps: CLIP_FPS3 };
  const clips: NonNullable<AnimSet['clips']> = { attack, die, reel };
  if (mob.more) {
    const moves: Record<string, Clip> = {};
    for (const [name, mv] of Object.entries(mob.more)) {
      if (mv.motion.loop !== undefined) {
        const walking = mv.ground !== undefined;
        const fps = walking ? walkFpsAt(mob, pace) : mob.idleFps;
        const n2 = walking ? mob.walkFrames : mob.idleFrames;
        const at = walking ? mob.walkFps : mob.idleFps;
        moves[name] = { frames: lazyFrames(n2, (i) => fr(name, i / at)), fps, loop: 0 };
      } else {
        const n2 = Math.round(endOf(mv.motion.keys) * CLIP_FPS3) + 1;
        const c: Clip = { frames: lazyFrames(n2, (i) => fr(name, i / CLIP_FPS3)), fps: CLIP_FPS3 };
        if (mv.motion.hit !== undefined) c.hit = mv.motion.hit;
        moves[name] = c;
      }
    }
    clips.moves = moves;
  }
  return { idle, walk, attack: lazyFrames(3, (i) => attack.frames[picks[i]]), idleFps: mob.idleFps, walkFps: walkFpsAt(mob, pace), clips };
}

/**
 * A MONSTER ON THE BONES FROM ALL ITS SIDES: its `front` and `back` as the game has them today (mobSet), and its others truly turned
 * (turnedSet): 4 (a monster: frontL, backL) or 8 (a boss: art/sides.ts EIGHT_ORDER). `art`, where given, is its front and back as
 * its maker made them (a maker that changes what mobSet gives keeps its own).
 */
export function mobSides(mob: Mob, pace: number, n: 4 | 8, art?: ActorArt): ActorArt {
  const out: Record<string, AnimSet> = { front: art?.front ?? mobSet(mob, 'front', pace), back: art?.back ?? mobSet(mob, 'back', pace) };
  const sides: readonly WuSide[] = n === 8 ? EIGHT_ORDER : (FOUR_ORDER as readonly WuSide[]);
  for (const side of sides) if (!(side in out)) out[side] = turnedSet(mob, side, pace);
  return out as unknown as ActorArt;
}

/**
 * A FIGURE AS DECLARED (render/monster_sides.ts): `art`, its front and back as its maker made them, alone while it is declared to be
 * baked from two; from four or eight, with its other sides truly turned (mobSides). Its maker calls this with its own name.
 */
export function asDeclared(figure: string, mob: Mob, pace: number, art: ActorArt): ActorArt {
  const n = sidesOf(figure);
  return n === 2 ? art : mobSides(mob, pace, n, art);
}
