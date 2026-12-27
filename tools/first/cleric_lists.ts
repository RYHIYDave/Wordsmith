// THE CLERIC'S LISTS FOR THE GAME (tools/first/bake.ts): standing, running, at ease in town (art/first/cleric_stand.ts) and her plain chain of three. Painted by art/first/cleric.ts from the poses of art/first/cleric_moves.ts; what flies from a blow
// is laid with her before she is painted, so that it goes behind her where the head does.
import { CF_CANVAS, paintCleric } from '../../src/art/first/cleric';
import type { CfSide } from '../../src/art/first/cleric';
import { CF_FLAIL } from '../../src/art/first/cleric_bones';
import { MOVES, blowFrame } from '../../src/art/first/cleric_drape';
import { FR, poseOf } from '../../src/art/first/cleric_moves';
import { CF_STANDING, frameOf } from '../../src/art/first/cleric_stand';
import type { Move } from '../../src/art/first/cleric_flail';
import { lerp3 } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import type { FirstHero, FirstList, Shot } from './bake';
import { Px } from '../../src/engine/px';

/** What she does all the time (HERO CLERIC, FIGURE). `every`: a picture is held so long. */
function calm(name: string, more: Partial<FirstList> = {}, every = 1): FirstList {
  const m = CF_STANDING[name], shown = (i: number): number => i - (i % every);
  return {
    n: m.frames, fps: 30, ...more,
    room: (i) => { const { s, around } = frameOf(m, shown(i)), h = around.head as V3; return { feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)] as readonly V3[], root: s.handR, tip: [h[0], h[1], Math.max(0, h[2] - CF_FLAIL.iron)] }; },
    shot: (side, i) => { const { s, around } = frameOf(m, shown(i)), p = paintCleric(s, side as CfSide, around); return { w: CF_CANVAS.w, h: CF_CANVAS.h, d: p.px.d, ax: CF_CANVAS.ax, ay: CF_CANVAS.ay }; },
  };
}
const shotOf = (p: Px): Shot => ({ w: CF_CANVAS.w, h: CF_CANVAS.h, d: p.d, ax: CF_CANVAS.ax, ay: CF_CANVAS.ay });
const blowOf = (m: Move, i: number, side: CfSide): { her: Px; over: Px } => { const over = new Px(CF_CANVAS.w, CF_CANVAS.h); return { her: blowFrame(m, i, side, { over }).px, over }; };
function list(m: Move, more: Partial<FirstList> = {}, shown: (i: number) => number = (i) => i): FirstList {
  return {
    n: m.frames, fps: 30, ...(m.hit === undefined ? {} : { hit: m.hit }), ...more,
    // (`tip`: what strikes: the lowest point of the flail's head, or the middle of the shield)
    room: (i) => { const p = poseOf(m, shown(i) * FR); return { feet: [lerp3(p.s.heelL, p.s.toeL, 0.5), lerp3(p.s.heelR, p.s.toeR, 0.5)] as readonly V3[], root: p.s.handR, tip: m.name === 'tap2' ? p.shield.c : [p.iron[0], p.iron[1], Math.max(0, p.iron[2] - CF_FLAIL.iron)] }; },
    shot: (side, i) => shotOf(blowOf(m, shown(i), side as CfSide).her),
    // (her light, before her: over whoever stands before her too, and the edge drawn round her in a crowd does not go round it)
    over: (side, i) => { const o = blowOf(m, shown(i), side as CfSide).over; return o.d.some((v) => v > 0) ? shotOf(o) : null; },
  };
}
export const HERO: FirstHero = {
  hero: 'cleric', tall: 72,
  lists: {
    stand: calm('stand', {}, 3), run: calm('run', { stride: (CF_STANDING.run.stride as number) / 39.19 }), town_stand: calm('town', {}, 3),
    // (one goes round: whoever it meets is thrown along its way; two is a wall that comes at them; three comes down on them and through the floor)
    tap1: list(MOVES.tap1, { blow: { shove: 1.15 } }),
    tap2: list(MOVES.tap2, { blow: { way: [1, 0], shove: 1.7, throw: 2.0, chips: 0.8 } }),
    tap3: list(MOVES.tap3, { blow: { way: [1, 0.12], shove: 1.8, throw: 2.4, high: 42, chips: 1.6, kick: 3 } }),
  },
};
