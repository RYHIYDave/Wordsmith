// THE PHYSICIAN'S ENTRANCE (floor 14), THE EXAMINATION: how he is posed and painted in it. His own body, clothes and colours (the Physician
// his fight has now: art/physician.ts by way of art/physician_action.ts, whose Diagnosis has the great brass lens); only the poses are new, and
// what is in his hands. Painted from his side, as the scene sees him (`side`: facing the right of the picture). His fight's files are not
// touched, and nothing of the game imports this file.
// The poses themselves, as they move: art/physician_scene.ts. Here: how he and what he holds are painted: the great lens (and shut on its
// handle), the white cloth, the cane in his hand or tucked under his arm.
// His syringe is in his coat till his fight begins.

import type { Ramp } from './kit';
import { physicianActionMob } from './physician_action';
import { PH_BODY, PH_REST, caneOf } from './physician';
import { paintMobOn, sphere } from './new_mobs3';
import type { Bit, Mob, MobMove, Moment, Put } from './new_mobs3';
import type { Painted } from './kit';
import { sideStage } from './mob_turned';
import type { Stage } from './skin';
import { add, cross, dot, lerp3, mul, norm, solve, sub } from './skeleton';
import type { Bones, Posed, Skeleton, V3 } from './skeleton';

const BRASS: Ramp = ['#38280f', '#5a4218', '#a07a36', '#d0a656', '#ecca7c'];
const CLOTH: Ramp = ['#6c6a72', '#8e8c92', '#c6c2be', '#ece8de', '#fffdf4'];
const EBONY: Ramp = ['#0d0b0b', '#0d0b0b', '#2a2320', '#3e3530', '#4c423c'];
const SILVER: Ramp = ['#3a3c44', '#3a3c44', '#868a94', '#c0c4cc', '#dfe2e8'];

/** The lens here: as his fight's (art/physician_action.ts LENS), a hair bigger. */
export const LENS_R = 9.4;
const HANDLE = 6.5;
/** Where the lens is: up out of his left fist, its glass turned from the way he faces a good part toward the eye, so that its round is seen. */
export function lensHere(s: Skeleton, eye: V3): { c: V3; n: V3; u: V3; v: V3 } {
  const flat = norm([eye[0], eye[1], 0]);
  const f = norm([s.chest[0][0], s.chest[0][1], 0]);
  const n = norm(add(add(mul(f, 0.5), mul(flat, 1)), [0, 0, 0.35]));
  const up = norm(sub([0.12 * f[0], 0.12 * f[1], 1], mul(n, dot([0.12 * f[0], 0.12 * f[1], 1], n))));
  const u = norm(cross(up, n));
  return { c: add(s.handL, mul(up, HANDLE + LENS_R)), n, u, v: up };
}
function lens(put: Put, s: Skeleton, eye: V3, shine: number, fold: number): void {
  const O = lensHere(s, eye);
  // (shut: turned down on its hinge, at the top of the handle, till the glass lies over his hand)
  const g = fold * Math.PI * 0.94;
  const hinge = add(O.c, mul(O.v, -LENS_R - 1));
  const v = add(mul(O.v, Math.cos(g)), mul(O.n, Math.sin(g)));
  const L = { u: O.u, v, n: norm(cross(O.u, v)), c: add(hinge, mul(v, LENS_R + 1)) };
  put('lens', 'handle', { k: 'rod', a: add(s.handL, mul(O.v, -3)), b: hinge, ra: 0.95, rb: 0.95, ramp: BRASS });
  put('lens', 'handle', { k: 'ball', c: add(s.handL, mul(O.v, -3.4)), ax: sphere(1.4), skin: BRASS });
  put('lens', 'glass', {
    k: 'panel', c: L.c, u: mul(L.u, LENS_R), v: mul(L.v, LENS_R),
    skin: (a0, b0) => {
      const a = a0 / LENS_R;
      const b = b0 / LENS_R;
      const r = Math.hypot(a, b);
      if (r > 1) return null;
      // (the lamp's light caught in it: brightest at its upper left, one long glare across)
      const g = a * 0.7 + b * 0.7;
      if (Math.abs(g - 0.34) < 0.1 && r < 0.86) return '#fffdf0';
      if (Math.abs(g - 0.08) < 0.05 && r < 0.8) return '#f4f0d2';
      const v = 0.52 + 0.3 * b - 0.25 * a + 0.3 * shine;
      return r > 0.84 ? '#8e9276' : v > 0.95 ? '#d6dcae' : v > 0.7 ? '#b8c28e' : v > 0.45 ? '#98a474' : '#7c885e';
    },
  });
  const N = 24;
  const at = (i: number): V3 => add(L.c, add(mul(L.u, Math.cos((i / N) * Math.PI * 2) * LENS_R), mul(L.v, Math.sin((i / N) * Math.PI * 2) * LENS_R)));
  for (let i = 0; i < N; i++) put('lens', 'rim', { k: 'rod', a: at(i), b: at(i + 1), ra: 1.15, rb: 1.15, ramp: BRASS });
  put('lens', 'flare', { k: 'glow', p: add(L.c, L.n), c: '#f4ecd2', r: 14, a: 0.08 });
}
/** The white cloth in his right hand: a pad of it pressed on the glass under his fingers, the rest hanging in folds. */
function cloth(put: Put, s: Skeleton, L: { c: V3; n: V3; u: V3; v: V3 }): void {
  // (bunched over his fingers, so that all that is seen of the hand at the glass is white)
  const h = add(s.handR, mul(L.n, 0.9));
  put('cloth', 'pad', { k: 'ball', c: h, ax: [mul(L.u, 4.3), mul(L.v, 3.7), mul(L.n, 2.4)], skin: CLOTH });
  const hang = [[-3.2, -9.5, 1.5], [-1.2, -12.5, 1.7], [1.1, -11, 1.6], [3.3, -7.8, 1.4]];
  for (const [x, z, r] of hang) {
    const a = add(h, mul(L.u, x * 0.5));
    put('cloth', 'fold', { k: 'rod', a, b: add(add(a, mul(L.u, x * 0.75)), [0, 0, z]), ra: r, rb: r * 0.75, ramp: CLOTH });
  }
}
/** The cane tucked under his left arm, its knob before him. */
function tucked(put: Put, s: Skeleton): void {
  const pit = add(lerp3(s.shoulderL, s.ribs, 0.34), mul(s.chest[1], 2.2));
  const way = norm(add(mul(s.chest[0], 1), mul([0, 0, 1], 0.2)));
  const knob = add(pit, mul(way, 11));
  const tip = add(pit, mul(way, -23));
  put('cane', 'cane', { k: 'rod', a: knob, b: tip, ra: 0.8, rb: 0.65, ramp: EBONY });
  put('cane', 'cane', { k: 'ball', c: knob, ax: sphere(1.5), skin: SILVER });
  put('cane', 'cane', { k: 'rod', a: add(tip, mul(way, 1.8)), b: tip, ra: 0.8, rb: 0.65, ramp: SILVER });
}

/** How far out from the glass's middle the cloth goes round. */
export const CIRCLE = LENS_R * 0.45;
/** The hand of the cane as high as sets its ferrule on the boards, and no higher (`x`, `y`: from his shoulder). */
export function rapHand(pose: (z: number) => Partial<Bones>, [x, y]: readonly [number, number]): V3 {
  let [a, b] = [-34, -8];
  for (let i = 0; i < 30; i++) {
    const m = (a + b) / 2;
    if (caneOf(solve(PH_BODY, { ...PH_REST, ...pose(m) } as Posed)).tip[2] > 0.6) b = m;
    else a = m;
  }
  return [x, y, b];
}

/** What he has about him at a moment: the lens in his left hand and how the light takes it (none: put away), how far it is shut; the cloth in
 *  his right; the cane under his arm or in his hand; his syringe in his left hand. */
export interface Things {
  readonly lens: number | null;
  readonly fold: number;
  readonly cloth: boolean;
  readonly cane: 'arm' | 'hand';
  readonly syringe: boolean;
}
const NAME = "The Physician's examination";
/** His side as the game's own bake has it (art/mob_turned.ts), on his fight's canvas. */
export const sideOf = (): Stage => sideStage(physicianActionMob(), 'side');
export function paintAs({ pose, things }: { pose: Partial<Bones>; things: Things }): Painted {
  const G = physicianActionMob();
  const bits = (st: Stage, m: Moment): Bit[] => {
    if (m.move !== NAME) return G.bits(st, m);
    const own = G.bits(st, m).filter((b) => (things.syringe || b.part !== 'syringe') && (things.cane === 'hand' || b.part !== 'cane'));
    const put: Put = (part, piece, shape) => own.push({ part, piece, shape });
    if (things.lens !== null) lens(put, m.s, st.eye, things.lens, things.fold);
    if (things.cloth) cloth(put, m.s, lensHere(m.s, st.eye));
    if (things.cane === 'arm') tucked(put, m.s);
    return own;
  };
  const move = { name: NAME, motion: { keys: [{ at: 0, pose }, { at: 1, pose }] }, rest: PH_REST } as MobMove;
  const mob: Mob = { ...G, bits, grains: undefined, more: { ...G.more, exam: move } };
  return paintMobOn(mob, 'exam', 0.5, sideOf());
}
