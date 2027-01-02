// WHAT THE CANNONEER'S POWDER DOES, AS LISTS FOR THE GAME (tools/first/bake.ts cannoneer_fx; painted by tools/first/cannoneer_fx.ts; laid by godot/scripts/first/cannoneer.gd).
import { BLAST_T, POWER, STRIKE_T, ball, blast, broken, heel, muzzle, strike, wake } from './cannoneer_fx';
import type { Pic } from './cannoneer_fx';
import { CF_SPIN, cfStuffs, layCfBarrel } from '../../src/art/first/cannoneer';
import type { CfSide } from '../../src/art/first/cannoneer';
import { CF_BARREL } from '../../src/art/first/cannoneer_bones';
import { Solid7, paint7 } from '../../src/art/anew_solid';
import { stage } from '../../src/art/skin';
import { WU_RIM, turnedStage } from '../../src/art/warrior_up';
import type { FirstHero, FirstList } from './bake';
import { paintWithoutCanvas } from '../../tests/helpers';
paintWithoutCanvas();
const by = (n: number, fps: number, f: (side: CfSide, i: number) => Pic): FirstList => ({ n, fps, shot: (side, i) => f(side as CfSide, i) });
/** The same from every side: painted once. */
const once = (n: number, fps: number, f: (i: number) => Pic): FirstList => { const had = new Map<number, Pic>(); return { n, fps, shot: (_s, i) => { let p = had.get(i); if (!p) had.set(i, (p = f(i))); return p; } }; };
/** THE BARREL SET DOWN, the one out of his arms to the dot; picture `i` of 16: its fuse burnt down by so much (its spark goes smaller and larger). */
const BARREL_N = 16;
function barrel(side: CfSide, i: number): Pic {
  const b = new Solid7(); b.sun = 0.56;
  layCfBarrel(b, cfStuffs(b, 0), { p: [0, 0, CF_BARREL.half], u: [0, 0, 1], f: [1, 0, 0], lit: 0.04 + (0.92 * i) / (BARREL_N - 1) }, 'kegheld');
  const W = 64, H = 80, ax = 32, ay = 62, { px } = paint7(b, turnedStage(stage('front', ax, ay, { w: W, h: H }), CF_SPIN[side]), [], W, H, WU_RIM);
  return { w: W, h: H, ax, ay, d: px.d as unknown as Uint8ClampedArray };
}
const lists: Record<string, FirstList> = {
  flash1: by(7, 30, (s, i) => muzzle(s, i, 1, 5)), flash2: by(7, 30, (s, i) => muzzle(s, i, 1.3, 11)), flash3: by(7, 30, (s, i) => muzzle(s, i, 1.6, 17)),
  ball_hot: by(4, 30, (s, i) => ball(s, i, 0.9 - i * 0.24)), ball: by(8, 24, (s, i) => ball(s, i, 0)), ball_big: by(8, 24, (s, i) => ball(s, i, 0, 15)),
  wake0: by(8, 20, (s, i) => wake(s, 0, i)), wake1: by(8, 20, (s, i) => wake(s, 1, i)), wake2: by(8, 20, (s, i) => wake(s, 2, i)), heel: by(10, 24, heel),
  strike1: once(9, 20, (i) => strike(i, 3, true)), strike2: once(9, 20, (i) => strike(i, 8, true)),
  // (Broadside's, a list for each of its three steps, as wide as its harm: heroes/cannoneer.gd `round`, 2, 3 and 4 tiles; the last one's stands a little inside its ring)
  blast1: once(BLAST_T.length, 20, (i) => blast(i, 120, 21)), blast2: once(BLAST_T.length, 20, (i) => blast(i, 176, 34)), blast3: once(BLAST_T.length, 20, (i) => blast(i, 230, 47)),
  // (a word that widens it; and his barrels', 2.5, 3.5 and 5 tiles: first/cannoneer.gd WIDE)
  blast4: once(BLAST_T.length, 20, (i) => blast(i, 300, 53)),
  keg1: once(BLAST_T.length, 20, (i) => blast(i, 150, 61, true)), keg2: once(BLAST_T.length, 20, (i) => blast(i, 210, 67, true)), keg3: once(BLAST_T.length, 20, (i) => blast(i, 300, 73, true)),
  broken1: once(1, 1, () => broken(4, 0.72, 0.6)), broken2: once(1, 1, () => broken(5, 0.84, 0.7)),
  burnt1: once(1, 1, () => broken(4, 0.72, 1, false)), burnt2: once(1, 1, () => broken(5, 0.84, 1, false)),
  barrel: by(BARREL_N, 1, barrel),
};
export const HERO: FirstHero = { hero: 'cannoneer_fx', tall: 0, lists, more: { strike: STRIKE_T.slice(0, 9), blast: BLAST_T, power: POWER.map((c) => `${c}ff`) } };
