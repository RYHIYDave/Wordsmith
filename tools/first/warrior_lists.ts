// THE WARRIOR'S LISTS FOR THE GAME (tools/first/bake.ts): his great sword, standing, running, his plain chain. Each picture is painted by art/warrior_first.ts from the
// poses of art/warrior_first_moves.ts; the stroke of a blow is laid with him before he is painted, so that it goes behind him where the blade does.
import { WF_CANVAS, paintFirst } from '../../src/art/warrior_first';
import type { Coat } from '../../src/art/warrior_first';
import { HIT, WF_MOVES, drape, skeletonAt, splintersOf, strokeOf } from '../../src/art/warrior_first_moves';
import type { WfMove } from '../../src/art/warrior_first_moves';
import { laySplinters, layStroke } from '../../src/art/first_sweep';
import { ENDS } from '../../src/art/first_scarf';
import { add, lerp3, mul } from '../../src/art/skeleton';
import type { Skeleton, V3 } from '../../src/art/skeleton';
import { swordOf } from '../../src/art/warrior_first';
import type { FirstHero, FirstList, Room } from './bake';

/** (the coat of a move is stepped through once for each painter, whatever sides it paints) */
const hung = new Map<string, Coat[]>();
const coatOf = (m: WfMove): Coat[] => { let c = hung.get(m.name); if (!c) hung.set(m.name, (c = drape(m))); return c; };
/** Places in his own room, in dots: the middle of each foot; the knot of his scarf; hips and neck; the sword. */
function roomOf(s: Skeleton): Room {
  const w = swordOf(s), [cf, cl, cu] = s.upper, knot = add(add(add(s.neck, mul(cf, -6.6)), mul(cl, 3.4)), mul(cu, 0.4));
  return { head: s.head, feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)] as readonly V3[], knot, trunk: [s.pelvis, s.neck] as readonly V3[], root: w.guard, tip: w.tip };
}
function list(m: WfMove, more: Partial<FirstList> = {}): FirstList {
  return {
    n: m.n, fps: m.fps, ...(m.hit === undefined ? {} : { hit: m.hit }), ...more,
    room: (i) => roomOf(skeletonAt(m, i, m.fps)),
    shot: (side, i) => {
      const p = paintFirst(skeletonAt(m, i, m.fps), side, { coat: coatOf(m)[Math.min(m.n - 1, i)], with: (f, cam) => {
        const q = strokeOf(m, i), sp = splintersOf(m, i);
        if (q) layStroke(f, q.path, { left: q.left, seed: 3 });
        if (sp) laySplinters(f, sp.at, sp.way, cam.eye, sp.t, 9);
      } });
      return { w: WF_CANVAS.w, h: WF_CANVAS.h, d: p.drawn.px.d, ax: WF_CANVAS.ax, ay: WF_CANVAS.ay };
    },
  };
}
void HIT;
/** His scarf's two ends (art/first_scarf.ts), hung by the game from the knot behind his neck. */
const WINE = ['#26062c', '#5a0f3a', '#9c1c40', '#d2344c', '#f47468'];
const scarf = ENDS.map((e, i) => ({ at: 'knot', off: [0, 0, i ? -0.8 : 0.6], long: e.long, n: e.n, w: e.w, beat: e.beat, seed: e.seed, heavy: e.heavy, tear: e.tear, tones: WINE, shade: i ? -0.5 : 0, trunk: 9.5, head: 13 }));
export const HERO: FirstHero = {
  hero: 'warrior', tall: 72, cloth: scarf,
  lists: {
    stand: list(WF_MOVES.stand), run: list(WF_MOVES.run, { stride: 2.3 }),
    tap1: list(WF_MOVES.cut1), tap2: list(WF_MOVES.cut2), tap3: list(WF_MOVES.cut3),
  },
};
