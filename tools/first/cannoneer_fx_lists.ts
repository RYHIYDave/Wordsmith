// WHAT THE CANNONEER'S POWDER DOES, AS LISTS FOR THE GAME (tools/first/bake.ts cannoneer_fx; painted by tools/first/cannoneer_fx.ts; laid by godot/scripts/first/cannoneer.gd).
import { STRIKE_T, ball, broken, heel, muzzle, strike, wake } from './cannoneer_fx';
import type { Pic } from './cannoneer_fx';
import type { CfSide } from '../../src/art/first/cannoneer';
import type { FirstHero, FirstList } from './bake';
import { paintWithoutCanvas } from '../../tests/helpers';
paintWithoutCanvas();
const by = (n: number, fps: number, f: (side: CfSide, i: number) => Pic): FirstList => ({ n, fps, shot: (side, i) => f(side as CfSide, i) });
/** The same from every side: painted once. */
const once = (n: number, fps: number, f: (i: number) => Pic): FirstList => { const had = new Map<number, Pic>(); return { n, fps, shot: (_s, i) => { let p = had.get(i); if (!p) had.set(i, (p = f(i))); return p; } }; };
const lists: Record<string, FirstList> = {
  flash1: by(15, 30, (s, i) => muzzle(s, i, 1, 5)), flash2: by(15, 30, (s, i) => muzzle(s, i, 1.05, 11)), flash3: by(15, 30, (s, i) => muzzle(s, i, 1.38, 17)),
  ball_hot: by(4, 30, (s, i) => ball(s, i, 0.9 - i * 0.24)), ball: by(8, 24, (s, i) => ball(s, i, 0)),
  wake0: by(8, 20, (s, i) => wake(s, 0, i)), wake1: by(8, 20, (s, i) => wake(s, 1, i)), wake2: by(8, 20, (s, i) => wake(s, 2, i)), heel: by(10, 24, heel),
  strike1: once(14, 20, (i) => strike(i, 3, true)), strike2: once(14, 20, (i) => strike(i, 8, true)), strike3: once(14, 20, (i) => strike(i, 21, true)),
  broken1: once(1, 1, () => broken(4, 0.72, 0.6)), broken2: once(1, 1, () => broken(5, 0.72, 0.6)), broken3: once(1, 1, () => broken(2, 1, 1)),
  burnt1: once(1, 1, () => broken(4, 0.72, 1, false)), burnt2: once(1, 1, () => broken(5, 0.72, 1, false)), burnt3: once(1, 1, () => broken(2, 1, 1, false)),
};
export const HERO: FirstHero = { hero: 'cannoneer_fx', tall: 0, lists, more: { strike: STRIKE_T } };
