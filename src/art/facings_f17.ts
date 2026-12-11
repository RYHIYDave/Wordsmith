// FLOORS 17 TO 20 FROM EVERY SIDE (the art rulebook's Monsters 9: “I want all mobs to have 4 real paintings for directions, and
// bosses to have 8”; his words of 11 Dec 2026: “For the next hour I want you to throw as many helpers you can at upgrading enemies to
// the four facings and bosses to 8”). The High City's figures are each sculpted on the Mob's bones (art/new_mobs3.ts), so every side
// is the very figure TURNED ROUND BEFORE THE GAME'S CAMERA, never a picture flipped: what is in its right hand stays in its right, the
// light stays from the upper left (art/skin.ts lights what the eye sees), and every move it has (its stand, walk, attack, its own
// moves, struck, its death) is painted from that side.
//
// `front` and `back` are the very lists the game has today (art/new_mobs3.ts mobSet), to the pixel. A side that faces the left of the
// screen (frontL, sideL, backL) has its canvas's floor point, and its pool of light, as far the other way, so that what reaches out
// before it (a blade, a flash, a thrown tray) has the room it has facing right.
//
// Read only through render/monster_sides.ts's declarations and drawn only with godot/scripts/facings.gd FACINGS on (off).

import type { ActorArt, AnimSet, Clip } from './actor_types';
import { lazyFrames, toSprite } from './kit';
import { DEATH_FPS } from './mkit';
import { canvasOf, fallApartOn, mobSet, paintMobOn, walkFpsAt } from './new_mobs3';
import type { Mob } from './new_mobs3';
import { stage } from './skin';
import type { Stage } from './skin';
import { MORE_TURN } from './sides_more';
import { turnedStage } from './warrior_up';
import type { WuSide } from './warrior_up';
import type { Sprite } from '../engine/px';

/** Frames a second of what is played once (mobSet's own). */
const CLIP_FPS = 30;

/** The sides that face the left of the screen. */
export const FACES_LEFT: ReadonlySet<WuSide> = new Set<WuSide>(['frontL', 'sideL', 'backL']);

const leftOf = new WeakMap<Mob, Mob>();
/** The figure with its canvas's floor point and its pool of light mirrored across the canvas, for a side that faces left. */
export function leftMob(mob: Mob): Mob {
  let m = leftOf.get(mob);
  if (!m) {
    const can = canvasOf(mob);
    m = { ...mob, canvas: { ...can, ax: can.w - can.ax }, aura: { ...mob.aura, x: can.w - mob.aura.x } };
    leftOf.set(mob, m);
  }
  return m;
}

/** The figure as a side has it (its canvas mirrored for one facing left), and its stage for a frame: the figure turned for the side. */
export function sideMob(mob: Mob, side: WuSide): Mob {
  return FACES_LEFT.has(side) ? leftMob(mob) : mob;
}
export function sideStage(mob: Mob, side: WuSide): Stage {
  const can = canvasOf(mob);
  return turnedStage(stage('front', can.ax, can.ay, can), MORE_TURN[side]);
}

/** One side's pictures as the game holds a monster's, its every list as long as mobSet makes the front's and the back's. */
export function turnedSet(mob0: Mob, side: WuSide, pace: number): AnimSet {
  const mob = sideMob(mob0, side);
  const can = canvasOf(mob);
  const fr = (which: string, t: number): Sprite => toSprite(paintMobOn(mob, which, t, sideStage(mob, side)), mob.aura, can.ax, can.ay);
  const idle = lazyFrames(mob.idleFrames, (i) => fr('stand', i / mob.idleFps));
  const walk = lazyFrames(mob.walkFrames, (i) => fr('walk', i / mob.walkFps));
  const keys = mob.attack.motion.keys;
  const n = Math.round(keys[keys.length - 1].at * CLIP_FPS) + 1;
  const attack: Clip = { frames: lazyFrames(n, (i) => fr('attack', i / CLIP_FPS)), fps: CLIP_FPS, hit: mob.hit };
  const pick = (s: number): number => Math.max(0, Math.min(n - 1, Math.round(s * CLIP_FPS)));
  const picks = [pick(mob.hit * 0.7), pick(mob.hit + 0.035), pick(((n - 1) / CLIP_FPS + mob.hit) / 2)];
  // (its death from this side too: its pieces fall where they fall, seen so; no pool of light, no edge, as every dying one's)
  const dieN = Math.round(mob.dieTime * DEATH_FPS) + 1;
  const die: Clip = { frames: lazyFrames(dieN, (i) => toSprite(fallApartOn(mob, i / (dieN - 1), sideStage(mob, side), `:f17${side}`), null, can.ax, can.ay)), fps: DEATH_FPS };
  const rn = Math.round(mob.reelTime * CLIP_FPS) + 1;
  const reel: Clip = { frames: lazyFrames(rn, (i) => fr('reel', i / CLIP_FPS)), fps: CLIP_FPS };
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
        const ks = mv.motion.keys;
        const n2 = Math.round(ks[ks.length - 1].at * CLIP_FPS) + 1;
        const c: Clip = { frames: lazyFrames(n2, (i) => fr(name, i / CLIP_FPS)), fps: CLIP_FPS };
        if (mv.motion.hit !== undefined) c.hit = mv.motion.hit;
        moves[name] = c;
      }
    }
    clips.moves = moves;
  }
  return { idle, walk, attack: lazyFrames(3, (i) => attack.frames[picks[i]]), idleFps: mob.idleFps, walkFps: walkFpsAt(mob, pace), clips };
}

/** A monster from FOUR sides (render/monster_sides.ts FOUR_ORDER): today's front and back, and the two more truly turned. */
export function fourArt(mob: Mob, pace = mob.pace): ActorArt {
  return { front: mobSet(mob, 'front', pace), back: mobSet(mob, 'back', pace), frontL: turnedSet(mob, 'frontL', pace), backL: turnedSet(mob, 'backL', pace) } as ActorArt;
}

/** A boss from all EIGHT sides (art/sides.ts EIGHT_ORDER): today's front and back, and the six more truly turned. */
export function eightArt(mob: Mob, pace = mob.pace): ActorArt {
  const out: Record<string, AnimSet> = { front: mobSet(mob, 'front', pace), back: mobSet(mob, 'back', pace) };
  for (const side of ['toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const) out[side] = turnedSet(mob, side, pace);
  return out as unknown as ActorArt;
}

/** With the figure declared in render/monster_sides.ts, its art from its sides; else as the game has it (front and back). */
export function asDeclared(sides: 2 | 4 | 8, mob: Mob, two: () => ActorArt, pace = mob.pace): ActorArt {
  return sides === 4 ? fourArt(mob, pace) : sides === 8 ? eightArt(mob, pace) : two();
}
