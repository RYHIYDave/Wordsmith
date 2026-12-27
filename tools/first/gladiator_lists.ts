// THE GLADIATOR'S LISTS FOR THE GAME (tools/first/bake.ts): sword and shield, standing, running, his plain chain. Each picture is painted by src/art/first/gladiator.ts from the poses of
// src/art/first/gladiator_moves.ts. What his blows leave on the air lies in lists of its own (`air_tap1` ..: a picture for each of his from the landing on), because it lies OVER the foe and he stands
// behind or before him; where he himself is nearer to the eye it is cut out. godot/scripts/first/gladiator.gd lays it.
import { GF_CANVAS as C } from '../../src/art/first/gladiator_bones';
import type { GfPosed, GfSide } from '../../src/art/first/gladiator_bones';
import { paintGladiator } from '../../src/art/first/gladiator';
import type { Loose } from '../../src/art/first/gladiator';
import { GF_PACE, GF_RUN, GF_STAND, GF_STRIDE, GF_TOWN, gfLoop } from '../../src/art/first/gladiator_gait';
import type { GfLoop } from '../../src/art/first/gladiator_gait';
import { SEEN, airOf } from '../../src/art/first/gladiator_blows';
import { MOVES, poseAt } from '../../src/art/first/gladiator_moves';
import { add, lerp3, mul } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { him } from './gladiator_him';
import type { FirstHero, FirstList, Room, Shot } from './bake';

/** Places in his own room, in dots: the middle of each foot; hips and neck; what he strikes with (the sword, or the shield: its middle and its rim); the crown of his helm. */
function roomOf(p: GfPosed, shield: boolean): Room {
  const s = p.s, w = p.swords[0], h = p.shield;
  return { feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)] as readonly V3[], trunk: [s.pelvis, s.neck] as readonly V3[], crest: add(add(s.head, mul(s.face[2], 16)), mul(s.face[0], -4)),
    ...(shield && h ? { root: h.c, tip: add(h.c, mul(h.up, h.r)) } : w ? { root: w.guard, tip: w.tip } : {}) };
}
const shotOf = (px: { d: Uint8ClampedArray | Uint8Array }): Shot => ({ w: C.w, h: C.h, d: px.d, ax: C.ax, ay: C.ay });
function list(name: string, more: Partial<FirstList> = {}, every = 1): FirstList {
  const m = MOVES[name];
  return { n: Math.round(m.n / every), fps: 30 / every, ...(m.hit === undefined ? {} : { hit: m.hit }), ...(m.stride ? { stride: m.stride } : {}), ...more,
    room: (i) => roomOf(poseAt(m, i * every), name === 'tap2'), shot: (side, i) => shotOf(him(m, i * every, side as GfSide).px) };
}
/** How he stands and runs (src/art/first/gladiator_gait.ts), every so many of its pictures; stepped through once for each painter. */
const WENT = new Map<GfLoop, { p: GfPosed; loose: Loose }[]>();
const went = (l: GfLoop): { p: GfPosed; loose: Loose }[] => { let q = WENT.get(l); if (!q) WENT.set(l, (q = gfLoop(l))); return q; };
const goes = (l: GfLoop, every: number, more: Partial<FirstList> = {}): FirstList => ({ n: l.n / every, fps: 30 / every, ...more, room: (i) => roomOf(went(l)[i * every].p, false),
  shot: (side, i) => { const q = went(l)[i * every]; return shotOf(paintGladiator(q.p, side as GfSide, { loose: q.loose }).drawn.px); } });
const air = (name: string): FirstList => { const m = MOVES[name], hit = m.hit as number; return { n: SEEN[name], shot: (side, i) => shotOf(airOf(name, hit + i, side as GfSide, him(m, hit + i, side as GfSide).z)) }; };
/** Way of each blow as it lands [ahead, to his left]; the kick only for the last of the chain. */
const BLOWS: Record<string, Record<string, unknown>> = { tap1: { way: [1, 0], shove: 1.1 }, tap2: { way: [0.62, 0.78], shove: 1.7, chips: 0.8, throw: 2.0 }, tap3: { way: [1, 0.25], shove: 1.3, chips: 1.6, kick: 3, throw: 2.2, high: 38 } };
export const HERO: FirstHero = {
  hero: 'gladiator', tall: 72,
  lists: {
    stand: goes(GF_STAND, 3), run: goes(GF_RUN, 1, { stride: (GF_PACE * GF_STRIDE) / 39.19 }), town_stand: goes(GF_TOWN, 4),
    tap1: list('tap1', { blow: BLOWS.tap1 }), tap2: list('tap2', { blow: BLOWS.tap2 }), tap3: list('tap3', { blow: BLOWS.tap3 }), tap1_home: list('tap1_home'), tap2_home: list('tap2_home'),
    air_tap1: air('tap1'), air_tap2: air('tap2'), air_tap3: air('tap3'),
  },
};
