// THE FOG WOLF AS PICKED: ITS LISTS (wolf_picked.ts its paint): December's five, at its poses, as long and as fast (wolf2_moves.ts); and the three this set
// has beside them, in the same body: asleep in its fog, waking, thrown down flat and up again.
import { Body, TILE } from './mountain_solid';
import type { Clip, Entry } from './mountain_solid';
import { step } from './picked_paint';
import { WF_CLIPS, poseAt } from './wolf2_moves';
import { WF_STAND, spineOf } from './wolf2_sculpt';
import type { WfPose } from './wolf2_sculpt';
import type { V3 } from './skeleton';
import { LIST, bodyAt, paintWolf } from './wolf_picked';
import type { Ghost } from './wolf_picked';
import { WOOD_LIST, paintWoodWolf } from './wood_wolf';

const START = poseAt(WF_CLIPS.idle, 0);
/** How many times its fog comes round in a list: whole turns where it loops. */
const ROUNDS: Record<string, number> = { idle: 2, walk: 1, attack: 2, die: 1.5, reel: 1 };
function moment(which: string, f: number): Ghost {
  const c = WF_CLIPS[which], t = f / c.fps, P = poseAt(c, t), before = poseAt(c, Math.max(0, t - 0.1)), dying = which === 'die';
  const g: Ghost = { P, churn: (ROUNDS[which] * f) / c.frames, drag: P.ahead - before.ahead + (which === 'walk' ? 3 * TILE * 0.05 : 0), torn: c.torn?.(t) ?? 0, whole: c.solidHead?.(t) ?? 0, dying, run: which === 'walk' ? 1 : which === 'attack' && t > 0.56 && t < 1 ? 0.9 : 0.5 };
  for (const [a, b] of c.strikes ?? []) if (t > a + 1e-6 && t < b + 0.04) {
    const from = Math.min(t, b);
    g.trail = { k: t > b + 1e-6 ? 0.6 : 1, at: (k) => { const u = from - (from - a) * k; return { P: poseAt(c, u), back: c.carry!(t) - c.carry!(u) }; } };
  }
  g.bursts = (c.bursts ?? []).flatMap(([at, what], i) => {
    const a = t - at, Q = poseAt(c, at), long = what === 'all' ? 0.7 : 0.36;
    if (a < -1e-6 || a > long) return [];
    const jaws = what === 'jaws', p: V3 = jaws ? spineOf(Q).headTurn([41, 0, 25]) : bodyAt(Q, [0, 0, 25]), gone = jaws ? c.carry!(t) - c.carry!(at) : 0;
    return [{ p: [p[0] - gone, p[1], p[2]] as V3, age: a / long + 0.05, n: jaws ? 11 : what === 'all' ? (i ? 14 : 32) : 14, seed: 3 + i + (jaws ? 20 : 0), far: what === 'all' ? 36 : jaws ? 14 : 22 }, ...(jaws ? [{ p: [2, 0, 1] as V3, age: a / long + 0.05, n: 13, seed: 41, far: 30, flat: true }] : [])];
  });
  return g;
}
function between(a: WfPose, b: WfPose, k: number): WfPose {
  const o = { ...b } as unknown as Record<string, unknown>;
  for (const [n, v] of Object.entries(a)) if (typeof v === 'number') o[n] = v + ((b as unknown as Record<string, number>)[n] - v) * k;
  o.legs = a.legs.map((v, i) => v + (b.legs[i] - v) * k);
  return o as unknown as WfPose;
}
type Key = readonly [number, Partial<WfPose>, ('in' | 'out' | 'lin')?];
function keyed(from: WfPose, keys: readonly Key[]): (f: number) => WfPose {
  let q = from;
  const all = keys.map(([f, p, e]) => ({ f, q: (q = { ...q, ...p }), e }));
  return (f) => {
    for (let i = 1; i < all.length; i++) if (f <= all[i].f) { const k = Math.max(0, (f - all[i - 1].f) / (all[i].f - all[i - 1].f)), e = all[i].e; return between(all[i - 1].q, all[i].q, e === 'out' ? 1 - (1 - k) ** 3 : e === 'in' ? k * k : e === 'lin' ? k : step(0, 1, k)); }
    return all[all.length - 1].q;
  };
}
// (asleep: down in its own fog, its head laid along its side, its eyes shut)
const LIES: WfPose = { ...WF_STAND, lift: -9, crouch: 0.6, pitch: 0, neck: -30, headTurn: 46, gape: 0, snarl: 0, ears: 0.9, tail: -4, legs: [62, 54, 58, 50], eyes: 0 };
const sleep = (f: number): Ghost => ({ P: { ...LIES, lift: -9 + 0.5 * Math.sin((f / 8) * Math.PI * 2) }, churn: f / 8 });
const wakes = keyed(LIES, [[0, {}], [3, { eyes: 1.3, ears: 0.1, headTurn: 14, neck: 6 }, 'out'], [9, { lift: 0, crouch: 0.3, neck: 2, headTurn: 0, legs: [16, 6, 4, 14] }], [12, { lift: 1, crouch: 0, headTurn: 18, snarl: 1, gape: 0.3 }], [15, { headTurn: -16 }], [20, { ...START }]]);
// (thrown: flung up and back, down flat with its legs from under it, up again front first)
const downs = keyed(START, [[0, {}], [3, { lift: 9, ahead: -8, pitch: 26, neck: 22, headTurn: -24, gape: 0.8, snarl: 1, ears: 1, eyes: 1.4, tail: 16, legs: [48, 34, -30, -44] }, 'out'], [8, { lift: -12, pitch: -6, crouch: 0.3, neck: -12, headTurn: 30, gape: 0.3, legs: [78, 66, -76, -66], stretch: 0.15 }, 'in'], [17, { headTurn: 12, legs: [70, 62, -66, -60], eyes: 1.1 }], [22, { lift: -7, pitch: 12, neck: 0, headTurn: 0, legs: [18, 8, 40, 30], stretch: 0 }], [27, { lift: 0, pitch: 4, crouch: 0.3, legs: [10, -4, 8, 2] }], [32, { ...START }]]);
const tornDown = (f: number): number => (f < 3 ? f / 3 : f < 17 ? 1 - (f - 3) / 14 : 0) * 0.24;

export const WOLF_GHOSTS: Record<string, { frames: number; fps: number; of: (f: number) => Ghost; hold?: (f: number) => number }> = {
  idle: { frames: 36, fps: 15, of: (f) => moment('idle', f), hold: () => 2 },
  walk: { frames: 12, fps: 16, of: (f) => moment('walk', f) },
  attack: { frames: 46, fps: 30, of: (f) => moment('attack', f), hold: (f) => (f < 16 ? 2 : 1) },
  die: { frames: 43, fps: 30, of: (f) => moment('die', f), hold: (f) => (f < 6 ? 1 : 2) },
  reel: { frames: 15, fps: 30, of: (f) => moment('reel', f) },
  sleep: { frames: 8, fps: 4, of: sleep },
  wake: { frames: 21, fps: 30, of: (f) => ({ P: wakes(f), churn: f / 20 }) },
  down: { frames: 33, fps: 30, of: (f) => ({ P: downs(f), churn: f / 16, torn: tornDown(f) }), hold: () => 2 },
};
const clipsOf = (paint: typeof paintWolf): Record<string, Clip> => Object.fromEntries(Object.entries(WOLF_GHOSTS).map(([l, c]) => [l, {
  frames: c.frames, fps: c.fps, hold: c.hold, draw: () => new Body(),
  pic: (f: number, s: number) => { const p = paint(c.of(f), s); return { w: p.w, h: p.h, x: -p.ax, y: -p.ay, d: p.d, shines: p.eyes.map((e) => ({ x: Math.round(e.p[0] - p.ax), y: Math.round(e.p[1] - p.ay), r: 4.5, color: '#ff8a68', a: Math.min(0.5, 0.36 * e.k) })) }; },
}]));
export const WOLF_PICKED = clipsOf(paintWolf);
/** The same lists in the autumn wood's own paint (wood_wolf.ts). */
export const WOOD_WOLF = clipsOf(paintWoodWolf);
/** THREE OF THEM, for nothing: as it is; a darker, smokier one; one paler and warmer. */
const turned = (k: number, to: readonly [number, number, number], of: Pick<typeof LIST, 'pal' | 'names'> = LIST): Entry[] => of.pal.map((c, i) => (i < 3 || (of === LIST ? ['flame', 'bone'] : ['flame', 'bone', 'ink', 'gum']).includes(of.names[Math.floor((i - 3) / 7)]) ? c : [...[0, 1, 2].map((q) => Math.round(Math.min(255, c[q] * to[q] * k))), c[3]]) as unknown as Entry);
export const WOLF_PICKED_LOOKS: Entry[][] = [turned(1, [1, 1, 1]), turned(0.87, [1, 0.98, 1.02]), turned(0.98, [1.03, 1, 0.95])];
/** (and of the autumn wood's: slate; a browner one; a greyer, paler one) */
export const WOOD_WOLF_LOOKS: Entry[][] = [turned(1, [1, 1, 1], WOOD_LIST), turned(0.98, [1.16, 1.0, 0.86], WOOD_LIST), turned(1.14, [1, 1, 0.98], WOOD_LIST)];
