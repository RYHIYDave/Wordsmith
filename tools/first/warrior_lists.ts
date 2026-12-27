// THE WARRIOR'S LISTS FOR THE GAME (tools/first/bake.ts): his great sword, standing, running (art/warrior_first_moves.ts), his plain chain (art/first/warrior_blows.ts), all painted by
// art/warrior_first.ts. The stroke of steel is a picture of its own over him.
import { WF_BODY, WF_CANVAS, paintFirst, swordOf } from '../../src/art/warrior_first';
import type { Coat } from '../../src/art/warrior_first';
import { WF_MOVES, drape, skeletonAt } from '../../src/art/warrior_first_moves';
import type { WfMove } from '../../src/art/warrior_first_moves';
import { BLOWS, blowPicture, inBlow } from '../../src/art/first/warrior_blows';
import type { Blow } from '../../src/art/first/warrior_blows';
import { ENDS } from '../../src/art/first_scarf';
import { add, lerp3, mul } from '../../src/art/skeleton';
import type { Skeleton, V3 } from '../../src/art/skeleton';
import type { FirstHero, FirstList, Room, Shot } from './bake';

/** (the coat of a move is stepped through once for each painter, whatever sides it paints) */
const hung = new Map<string, Coat[]>();
const coatOf = (m: WfMove): Coat[] => { let c = hung.get(m.name); if (!c) hung.set(m.name, (c = drape(m))); return c; };
/** Places in his own room, in dots: the middle of each foot; the knot of his scarf; hips and neck; the sword. */
function roomOf(s: Skeleton): Room {
  const w = swordOf(s), [cf, cl, cu] = s.upper, knot = add(add(add(s.neck, mul(cf, -6.6)), mul(cl, 3.4)), mul(cu, 0.4));
  // (the middle of his burning slit: art/warrior_first.ts helm)
  const eye = add(add(s.head, mul(s.face[0], WF_BODY.headR[0] * 1.22 - 0.4)), mul(s.face[2], WF_BODY.headR[2] * 0.2));
  return { head: s.head, eye, feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)] as readonly V3[], knot, trunk: [s.pelvis, s.neck] as readonly V3[], root: w.guard, tip: w.tip };
}
const shot = (d: Uint8ClampedArray, part?: ArrayLike<number>): Shot => ({ w: WF_CANVAS.w, h: WF_CANVAS.h, d, ax: WF_CANVAS.ax, ay: WF_CANVAS.ay, ...(part ? { part } : {}) });
function going(m: WfMove, more: Partial<FirstList> = {}): FirstList {
  return {
    n: m.n, fps: m.fps, ...more,
    room: (i) => roomOf(skeletonAt(m, i, m.fps)),
    shot: (side, i) => { const { drawn } = paintFirst(skeletonAt(m, i, m.fps), side, { coat: coatOf(m)[Math.min(m.n - 1, i)] }); return shot(drawn.px.d, drawn.part); },
  };
}
function blow(m: Blow): FirstList {
  return {
    n: m.n, hit: m.hit, ...(m.answer ? { blow: m.answer } : {}),
    room: (i) => roomOf(inBlow(m, i)),
    shot: (side, i) => shot(blowPicture(m, side, i).d),
    over: (side, i) => { const o = Math.abs(i - m.hit) > 8 ? null : blowPicture(m, side, i, true, true).over; return o ? shot(o) : null; },
  };
}
/** His scarf's two ends (art/first_scarf.ts), hung by the game from the knot behind his neck. */
const WINE = ['#26062c', '#5a0f3a', '#9c1c40', '#d2344c', '#f47468'];
const scarf = ENDS.map((e, i) => ({ at: 'knot', off: [0, 0, i ? -0.8 : 0.6], long: e.long, n: e.n, w: e.w, beat: e.beat, seed: e.seed, heavy: e.heavy, tear: e.tear, tones: WINE, shade: i ? -0.5 : 0, trunk: 9.5, head: 13 }));
export const HERO: FirstHero = {
  // (the point of his great sword is 2.2 tiles from the middle of him as each of the three lands; it was 1.7: tools/first/warrior_reach.ts)
  hero: 'warrior', tall: 72, reach: 2.2, cloth: scarf,
  lists: {
    stand: going(WF_MOVES.stand, { steady: 3 }), run: going(WF_MOVES.run, { stride: 2.3 }),
    tap1: blow(BLOWS.cut1), tap2: blow(BLOWS.cut2), tap3: blow(BLOWS.cut3),
  },
};
