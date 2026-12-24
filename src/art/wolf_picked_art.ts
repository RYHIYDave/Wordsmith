// THE FOG WOLF AS PICKED: ITS LISTS (wolf_picked.ts its paint). October's five, at October's poses and as long and as fast (fog_wolves.ts; its lunge action_f9_pinewood.ts);
// and the three this week's set has beside them, in the same body: asleep in its fog, waking, thrown down and up again.
import { LEAP, LEAP_STRIKE, jawsOf, leapCarry, leapPose } from './action_f9_pinewood';
import { WOLF_DIE, WOLF_REEL, basePose, worldOf } from './fog_wolves';
import type { WolfPose } from './fog_wolves';
import { Body, TILE } from './mountain_solid';
import type { Clip, Entry } from './mountain_solid';
import { LIST, paintWolf } from './wolf_picked';
import type { Ghost } from './wolf_picked';
import { step } from './picked_paint';
import type { V3 } from './skeleton';

const at0 = basePose('stand', 0);
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
type Part = Partial<WolfPose>;
function blend(a: WolfPose, b: WolfPose, k: number): WolfPose {
  const o = { ...a } as unknown as Record<string, unknown>;
  for (const [n, v] of Object.entries(b)) { const w = (a as unknown as Record<string, unknown>)[n]; if (typeof v === 'number') o[n] = lerp(w as number, v, k); else if (Array.isArray(v)) o[n] = v.map((q: number, i) => lerp((w as number[])[i], q, k)); }
  return o as unknown as WolfPose;
}
/** Poses by the frame, each from the one before it. */
function keyed(from: WolfPose, keys: readonly (readonly [number, Part, ('in' | 'out' | 'lin')?])[]): (f: number) => WolfPose {
  let q = from;
  const all = keys.map(([f, p, e]) => ({ f, q: (q = { ...q, ...p }), e }));
  return (f) => {
    for (let i = 1; i < all.length; i++) if (f <= all[i].f) { const k = Math.max(0, (f - all[i - 1].f) / (all[i].f - all[i - 1].f)), e = all[i].e; return blend(all[i - 1].q, all[i].q, e === 'out' ? 1 - (1 - k) ** 3 : e === 'in' ? k * k : e === 'lin' ? k : step(0, 1, k)); }
    return all[all.length - 1].q;
  };
}
// (asleep: down in its own fog, its head laid along its side, its eyes shut)
const LIES: WolfPose = { ...at0, x: 0, y: 0, z: -11, pitch: 0, roll: 0, yaw: 0, neck: 24, head: [34, 14, 6], gape: 0, snarl: 0, ears: -50, tail: -20, swing: [62, 54, 58, 48], bend: [118, 112, 104, 98], eyes: 0, churn: 0, tear: 0, solid: 0.12 };
const sleep = (f: number): WolfPose => { const a = (f / 8) * Math.PI * 2; return { ...LIES, z: -11 + 0.5 * Math.sin(a), head: [34, 14 + 1.5 * Math.sin(a), 6], churn: f / 8 }; };
const wakes = keyed(LIES, [[0, {}], [3, { eyes: 1.9, ears: -5, head: [6, -4, 0], neck: 4 }, 'out'], [9, { z: -2, neck: -8, head: [0, -2, 0], swing: [16, 4, -6, 10], bend: [40, 34, 46, 40], solid: 0 }], [12, { z: 1, head: [16, 0, 9], snarl: 0.8, gape: 0.25, tear: 0.25 }], [15, { head: [-14, 0, -8], tear: 0.15 }], [20, { ...at0, churn: 1 }]]);
// (thrown: over on its side, its legs after it; up again front first)
const downs = keyed(at0, [[0, {}], [3, { z: 7, roll: 50, pitch: -8, neck: -14, tear: 0.55, gape: 0.6, snarl: 1, ears: -50, eyes: 2, swing: [40, 14, -26, -44], bend: [20, 40, 24, 30] }, 'out'], [8, { z: -13.5, roll: 82, pitch: 0, neck: 6, tear: 0.4, gape: 0.2, swing: [18, 36, -12, 14] }, 'in'], [17, { swing: [30, 20, 6, -10], bend: [50, 60, 54, 44], tear: 0.15, snarl: 0.6 }], [22, { z: -8, roll: 26, pitch: -8, neck: -10 }], [27, { z: -1, roll: 0, pitch: 3, snarl: 0.4, gape: 0.1 }], [32, { ...at0, churn: 2 }]]);

const of = (P: WolfPose, more: Partial<Ghost> = {}): Ghost => ({ P, ...more });
const chest = (P: WolfPose): V3 => worldOf(P, [4, 0, 24]);
function lunge(f: number): Ghost {
  const t = f / 30, P = leapPose(t), [s0, s1] = LEAP_STRIKE, since = t - s1, g = of(P);
  if (t > s0 + 1e-6 && t < s1 + 0.04) {
    const from = Math.min(t, s1);
    g.trail = { k: t > s1 + 1e-6 ? 0.6 : 1, at: (k) => { const u = from - (from - s0) * k, Q = { ...leapPose(u) }; Q.x += (leapCarry(u) - leapCarry(t)) * TILE; return Q; } };
  }
  if (since > -1e-6 && since < 0.36) {
    const j = jawsOf(leapPose(s1));
    g.bursts = [{ p: [j[0] - (leapCarry(t) - LEAP.leap) * TILE, j[1], j[2]], age: since / 0.3 + 0.08, n: 10, seed: 3, far: 13 }, { p: [4, 0, 1], age: since / 0.36 + 0.05, n: 13, seed: 4, far: 30, flat: true }];
  }
  return g;
}
function dying(f: number): Ghost {
  const t = f / 30, P = basePose('dying', t), a = t - WOLF_DIE.burst;
  return of(P, a < 0 ? {} : { bursts: [{ p: chest(basePose('dying', WOLF_DIE.burst)), age: a / 0.75 + 0.04, n: 34, seed: 5, far: 36 }, ...(t > 0.4 ? [{ p: chest(basePose('dying', 0.4)), age: (t - 0.4) / 0.6, n: 16, seed: 6, far: 20 }] : [])] });
}
const struck = (f: number): Ghost => { const t = f / 30, a = t - WOLF_REEL.freeze; return of({ ...basePose('reel', t) }, a < 0 ? {} : { bursts: [{ p: chest(at0), age: a / 0.34 + 0.05, n: 14, seed: 7, far: 21 }] }); };

export const WOLF_GHOSTS: Record<string, { frames: number; fps: number; of: (f: number) => Ghost; hold?: (f: number) => number }> = {
  idle: { frames: 36, fps: 15, of: (f) => of(dragged((u) => basePose('stand', u), f / 15)), hold: () => 2 },
  walk: { frames: 12, fps: 16, of: (f) => { const P = dragged((u) => basePose('walk', u), f / 16); P.drag = [P.drag[0] + 3 * TILE * 0.05, P.drag[1], P.drag[2]]; return of(P); } },
  attack: { frames: 46, fps: 30, of: lunge, hold: (f) => (f < 16 ? 2 : f < 28 ? 1 : 2) },
  die: { frames: 43, fps: 30, of: dying, hold: (f) => (f < 6 ? 1 : 2) },
  reel: { frames: 15, fps: 30, of: struck, hold: (f) => (f < 5 ? 1 : 2) },
  sleep: { frames: 8, fps: 4, of: (f) => of(sleep(f)) },
  wake: { frames: 21, fps: 30, of: (f) => of({ ...wakes(f), churn: f / 20 }), hold: () => 2 },
  down: { frames: 33, fps: 30, of: (f) => of({ ...downs(f), churn: f / 16 }), hold: () => 2 },
};
function dragged(g: (t: number) => WolfPose, t: number): WolfPose { const P = { ...g(t) }, a = worldOf(P, [0, 0, 22]), b = worldOf(g(t - 0.1), [0, 0, 22]); P.drag = [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; return P; }
export const WOLF_PICKED: Record<string, Clip> = Object.fromEntries(Object.entries(WOLF_GHOSTS).map(([l, c]) => [l, {
  frames: c.frames, fps: c.fps, hold: c.hold, draw: () => new Body(),
  pic: (f: number, s: number) => { const p = paintWolf(c.of(f), s); return { w: p.w, h: p.h, x: -p.ax, y: -p.ay, d: p.d, shines: p.eyes.map((e) => ({ x: Math.round(e.p[0] - p.ax), y: Math.round(e.p[1] - p.ay), r: 5, color: '#ff8a68', a: Math.min(0.6, 0.36 * e.k) })) }; },
}]));
/** THREE OF THEM, for nothing: as it is; a darker, smokier one; one paler and warmer. */
const turned = (k: number, to: readonly [number, number, number]): Entry[] => LIST.pal.map((c, i) => (i < 3 || LIST.names[Math.floor((i - 3) / 7)] === 'flame' || LIST.names[Math.floor((i - 3) / 7)] === 'bone' ? c : [...[0, 1, 2].map((q) => Math.round(Math.min(255, c[q] * to[q] * k))), c[3]]) as unknown as Entry);
export const WOLF_PICKED_LOOKS: Entry[][] = [turned(1, [1, 1, 1]), turned(0.84, [1, 0.97, 1.03]), turned(1.04, [1.03, 1, 0.96])];
