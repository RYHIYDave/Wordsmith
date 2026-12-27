// THE CLERIC'S LISTS FOR THE GAME (tools/first/bake.ts): standing and her plain chain of three. Painted by art/first/cleric.ts from the poses of art/first/cleric_moves.ts; what flies from a blow
// is laid with her before she is painted, so that it goes behind her where the head does.
import { CF_CANVAS } from '../../src/art/first/cleric';
import type { CfSide } from '../../src/art/first/cleric';
import { CF_FLAIL } from '../../src/art/first/cleric_bones';
import { MOVES, STAND, blowFrame } from '../../src/art/first/cleric_drape';
import { FR, poseOf } from '../../src/art/first/cleric_moves';
import type { Move } from '../../src/art/first/cleric_flail';
import { lerp3 } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import type { FirstHero, FirstList } from './bake';

function list(m: Move, more: Partial<FirstList> = {}, shown: (i: number) => number = (i) => i): FirstList {
  return {
    n: m.frames, fps: 30, ...(m.hit === undefined ? {} : { hit: m.hit }), ...more,
    // (`tip`: what strikes: the lowest point of the flail's head, or the middle of the shield)
    room: (i) => { const p = poseOf(m, shown(i) * FR); return { feet: [lerp3(p.s.heelL, p.s.toeL, 0.5), lerp3(p.s.heelR, p.s.toeR, 0.5)] as readonly V3[], root: p.s.handR, tip: m.name === 'tap2' ? p.shield.c : [p.iron[0], p.iron[1], Math.max(0, p.iron[2] - CF_FLAIL.iron)] }; },
    shot: (side, i) => { const p = blowFrame(m, shown(i), side as CfSide); return { w: CF_CANVAS.w, h: CF_CANVAS.h, d: p.px.d, ax: CF_CANVAS.ax, ay: CF_CANVAS.ay }; },
  };
}
export const HERO: FirstHero = {
  hero: 'cleric', tall: 72,
  lists: {
    stand: list(STAND, {}, (i) => i - (i % 2)),
    // (one goes round: whoever it meets is thrown along its way; two is a wall that comes at them; three comes down on them and through the floor)
    tap1: list(MOVES.tap1, { blow: { shove: 1.15 } }),
    tap2: list(MOVES.tap2, { blow: { way: [1, 0], shove: 1.7, throw: 2.0, chips: 0.8 } }),
    tap3: list(MOVES.tap3, { blow: { way: [1, 0.12], shove: 1.8, throw: 2.4, high: 42, chips: 1.6, kick: 3 } }),
  },
};
