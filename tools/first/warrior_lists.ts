// THE WARRIOR'S LISTS FOR THE GAME (tools/first/bake.ts): his great sword, standing, running (art/warrior_first_moves.ts), his plain chain (art/first/warrior_blows.ts), all painted by
// art/warrior_first.ts. The stroke of steel is a picture of its own over him.
import { WF_CANVAS, paintFirst, swordOf } from '../../src/art/warrior_first';
import type { Coat } from '../../src/art/warrior_first';
import { WF_MOVES, drape, skeletonAt } from '../../src/art/warrior_first_moves';
import type { WfMove } from '../../src/art/warrior_first_moves';
import { BLOWS, blowPicture, blowSkeleton, inBlow } from '../../src/art/first/warrior_blows';
import type { Blow } from '../../src/art/first/warrior_blows';
import type { Painted } from '../../src/art/first_paint';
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
  return { head: s.head, feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)] as readonly V3[], knot, trunk: [s.pelvis, s.neck] as readonly V3[], root: w.guard, tip: w.tip };
}
/** Where his burning slit is seen in a picture: of its dots the one nearest their middle; null with fewer than three (from behind, or an arm before it). */
function slit(p: Painted): readonly [number, number] | null {
  const k = p.names.indexOf('slit'), all: [number, number][] = [];
  if (k >= 0) for (let i = 0; i < p.part.length; i++) if (p.part[i] === k) all.push([i % WF_CANVAS.w, Math.floor(i / WF_CANVAS.w)]);
  if (all.length < 3) return null;
  const mx = all.reduce((a, [x]) => a + x, 0) / all.length, my = all.reduce((a, [, y]) => a + y, 0) / all.length, far = ([x, y]: [number, number]): number => Math.hypot(x - mx, y - my);
  return all.reduce((a, b) => (far(b) < far(a) ? b : a));
}
const shot = (d: Uint8ClampedArray, him?: Painted): Shot => ({ w: WF_CANVAS.w, h: WF_CANVAS.h, d, ax: WF_CANVAS.ax, ay: WF_CANVAS.ay, ...(him ? { part: him.part, eye: slit(him) } : {}) });
function going(m: WfMove, more: Partial<FirstList> = {}): FirstList {
  return {
    n: m.n, fps: m.fps, ...more,
    room: (i) => roomOf(skeletonAt(m, i, m.fps)),
    shot: (side, i) => { const { drawn } = paintFirst(skeletonAt(m, i, m.fps), side, { coat: coatOf(m)[Math.min(m.n - 1, i)], away: m.away }); return shot(drawn.px.d, drawn); },
  };
}
function blow(m: Blow): FirstList {
  return {
    n: m.n, hit: m.hit, ...(m.answer ? { blow: m.answer } : {}),
    room: (i) => roomOf(inBlow(m, i)),
    shot: (side, i) => { const { d, him } = blowPicture(m, side, i); return shot(d, him); },
    path: { at: [m.hit - 1, m.hit + 4], of: (f) => { const s = blowSkeleton(m.keys, f), w = swordOf(s); return { root: w.guard, tip: w.tip, mid: lerp3(s.ribs, s.neck, 0.5) }; } },
    over: (side, i) => { const o = Math.abs(i - m.hit) > 8 ? null : blowPicture(m, side, i, true, true).over; return o ? shot(o) : null; },
  };
}
/** His scarf's two ends (art/first_scarf.ts), hung by the game from the knot behind his neck; its tones are those of the scarf round his neck (art/warrior_first.ts WINE). */
const WINE = ['#2c0a33', '#4f0e38', '#84173a', '#ae2641', '#d8505a'];
const scarf = ENDS.map((e, i) => ({ at: 'knot', off: [0, 0, i ? -0.8 : 0.6], long: e.long, n: e.n, w: e.w, beat: e.beat, seed: e.seed, heavy: e.heavy, tear: e.tear, tones: WINE, shade: i ? -0.7 : -0.3, trunk: 9.5, head: 13 }));
export const HERO: FirstHero = {
  // (the point of his great sword is 2.2 tiles from the middle of him as each of the three lands; it was 1.7: tools/first/warrior_reach.ts)
  hero: 'warrior', tall: 72, reach: 2.2, cloth: scarf,
  lists: {
    stand: going(WF_MOVES.stand, { steady: 3 }), run: going(WF_MOVES.run, { stride: 2.18 }),
    town_stand: going(WF_MOVES.town, { steady: 3 }), town_run: going(WF_MOVES.townrun, { stride: 2.18 }),
    tap1: blow(BLOWS.cut1), tap2: blow(BLOWS.cut2), tap3: blow(BLOWS.cut3),
  },
};
