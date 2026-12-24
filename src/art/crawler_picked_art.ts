// THE CLIFF CRAWLER AS PICKED: ITS LISTS (crawler_picked.ts its paint): October's moves at October's moments (ledge_crawlers.ts), in lists as long as the game's of
// today (act1/crawler.gd: after its blow it goes back 1.5 tiles, from its leap it hauls him 1.6: there its legs walk it back over the rock as October's walk
// does); and the set's own: asleep, waking, thrown.
import { CR_PACE, CR_WALK, OFF, REST, poseOf, stepFoot } from './ledge_crawlers';
import type { CrPose } from './ledge_crawlers';
import { LIST, CANVAS, paintCrawler } from './crawler_picked';
import type { Beast } from './crawler_picked';
import { Body, TILE, steps } from './mountain2_solid';
import type { Clip, Entry } from './mountain2_solid';
import { c01, step } from './picked_paint';
import type { V3 } from './skeleton';

const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const STAND = poseOf('stand', 0);
/** How much of the way back it has gone (act1/crawler.gd retreat_share). */
const share = (u0: number, r = 0.25): number => { const u = c01(u0); return u < r ? (u * u) / (2 * r * (1 - r)) : u > 1 - r ? 1 - ((1 - u) * (1 - u)) / (2 * r * (1 - r)) : (u - r / 2) / (1 - r); };
const ROUND = CR_PACE * TILE * CR_WALK.period;
/** `P` going back, `far` of the way gone (lengths), `w` how much of it its legs walk. */
function backing(P: CrPose, far: number, w: number): CrPose {
  if (w <= 0) return P;
  const ph = -far / ROUND, feet = P.feet.map((f, i) => { const q = stepFoot(i, (((ph + OFF[i]) % 1) + 1) % 1); return mix(f, [P.x + q[0], q[1], q[2]], w); });
  return { ...P, z: P.z + w * Math.sin(Math.PI * 2 * ph) ** 2, feet, kneeUp: P.kneeUp.map((k, i) => k + w * 0.6 * feet[i][2]) };
}
const swipe = (f: number): CrPose => poseOf('attack', f / 30);
const swipeBack = (f: number): CrPose => { const t = f / 30; return backing(swipe(f), 1.5 * TILE * share((t - 0.56) / 0.52), step(0.53, 0.66, t) * (1 - step(1.04, 1.16, t))); };
function leap(f: number): CrPose {
  const t = f / 30;
  if (t <= 0.82) return poseOf('leap', t);
  // (it has him: it sinks onto its feet and scuttles back, dragging, its jaws shut on him)
  const L = poseOf('leap', 0.82), e = step(0.84, 1.26, t), x = L.x * (1 - e), up = step(0.9, 1.24, t);
  const P: CrPose = { ...L, x, z: L.z - 2 * Math.sin(Math.PI * step(0.82, 1, t)) + (STAND.z - L.z) * up, squash: L.squash * (1 - up), stretch: -0.2 * (1 - up), pitch: 0.3 * (1 - up), headPitch: 0.3 * (1 - up), headYaw: 0.12 * Math.sin(t * 40) * (1 - up), mouth: 1 + (0.2 - 1) * step(0.82, 0.9, t), eyes: L.eyes + (STAND.eyes - L.eyes) * up, kneeUp: L.kneeUp.map((k, i) => k + (STAND.kneeUp[i] - k) * up), kneeOut: L.kneeOut + (STAND.kneeOut - L.kneeOut) * up, feet: L.feet.map((q, i) => mix(q, REST[i], e)), chips: poseOf('leap', t).chips };
  return backing(P, 1.6 * TILE * share((t - 0.82) / 0.44) + L.x - x, step(0.82, 0.9, t) * (1 - step(1.22, 1.3, t)));
}
const climb = (f: number): CrPose => poseOf('leap', f / 30);
const DOZE: Beast = { ...STAND, z: 10, squash: 1, feet: REST.map((r, i): V3 => [r[0] * (i < 2 ? 1.5 : i > 3 ? 1.5 : 1), r[1] * 0.66, 0]), kneeUp: REST.map(() => 9), kneeOut: 5, mouth: 0, eyes: 0, headPitch: 0.35, headYaw: 0.1 };
function between(a: Beast, b: Beast, k: number): Beast {
  const l = (x: number, y: number): number => x + (y - x) * k;
  return { ...b, x: l(a.x, b.x), z: l(a.z, b.z), squash: l(a.squash, b.squash), pitch: l(a.pitch, b.pitch), yaw: l(a.yaw, b.yaw), headPitch: l(a.headPitch ?? a.pitch, b.headPitch ?? b.pitch), headYaw: l(a.headYaw ?? a.yaw, b.headYaw ?? b.yaw), stretch: l(a.stretch ?? 0, b.stretch ?? 0), kneeOut: l(a.kneeOut, b.kneeOut), kneeUp: a.kneeUp.map((v, i) => l(v, b.kneeUp[i])), feet: a.feet.map((v, i) => mix(v, b.feet[i], k)), mouth: l(a.mouth, b.mouth), eyes: l(a.eyes, b.eyes), crack: l(a.crack, b.crack), roll: l(a.roll ?? 0, b.roll ?? 0) };
}
const UP: Beast = { ...STAND, z: 27, headPitch: -0.35, mouth: 1, eyes: 1.6, kneeUp: REST.map(() => 13), feet: REST.map((r, i): V3 => [r[0] * 1.2, r[1] * 0.94, i < 2 ? 12 : 0]) };
const wake = (f: number): Beast => (f < 5 ? between({ ...DOZE, eyes: f < 2 ? 0 : 1.4 }, UP, step(1, 5, f)) : between(UP, STAND, step(5, 12, f)));
// (thrown: flung up with every leg out, over on its back, its legs folding over it)
const FLUNG: Beast = { ...STAND, x: -8, z: 34, roll: 0.16, mouth: 1, eyes: 1.6, headPitch: -0.5, feet: REST.map((r): V3 => [r[0] * 1.5 - 8, r[1] * 1.06, 24]), kneeUp: REST.map(() => 6), kneeOut: 6 };
const ONBACK: Beast = { ...STAND, x: -14, z: 14.5, squash: 0.2, roll: 0.5, mouth: 0.5, eyes: 0.6, headPitch: -0.2, feet: REST.map((r, i): V3 => [r[0] * 1.1 - 14, r[1] * 0.72, -9 - 3 * (i % 2)]), kneeUp: REST.map(() => 3), kneeOut: 9 };
const LIMP: Beast = { ...ONBACK, eyes: 0, mouth: 0.2, squash: 0.35, z: 13.2, feet: REST.map((r, i): V3 => [r[0] * 0.8 - 14 + 2 * (i % 2), r[1] * 0.5, -3 - 2.5 * (i % 3)]), kneeOut: 12, kneeUp: REST.map(() => 0) };
const fly = (f: number): Beast => {
  const q = f <= 3 ? between(STAND, FLUNG, 1 - (1 - f / 3) ** 2) : f <= 10 ? between(FLUNG, ONBACK, ((f - 3) / 7) ** 1.3) : between(ONBACK, LIMP, step(10, 18, f)), kick = f > 3 && f < 17 ? 1 - Math.max(0, f - 10) / 7 : 0;
  return { ...q, z: q.z + (f > 3 && f < 10 ? 13 * Math.sin((Math.PI * (f - 3)) / 7) : f > 10 && f < 14 ? 2.4 * Math.sin((Math.PI * (f - 10)) / 4) : 0), feet: q.feet.map((p, i): V3 => [p[0] + 4 * kick * Math.sin(f * 1.9 + i * 2.1), p[1] + 3 * kick * Math.sin(f * 2.3 + i), p[2] + 4 * kick * Math.sin(f * 2.1 + i * 1.7)]) };
};
export const CRAWLER_BEASTS: Record<string, { frames: number; fps: number; of: (f: number) => Beast; hold?: (f: number) => number }> = {
  idle: { frames: 16, fps: 10, of: (f) => poseOf('stand', (f / 16) * 1.2), hold: steps([0, 4]) },
  walk: { frames: 16, fps: 16, of: (f) => poseOf('walk', (f % 8) / 16) },
  attack: { frames: 37, fps: 30, of: swipeBack, hold: steps([0, 3], [6, 1], [14, 2], [34, 3]) },
  die: { frames: 31, fps: 30, of: (f) => poseOf('dying', f / 30), hold: steps([0, 3], [3, 1], [6, 2], [18, 3], [24, 7]) },
  reel: { frames: 13, fps: 30, of: (f) => poseOf('reel', f / 30), hold: steps([0, 3], [3, 1], [6, 2]) },
  leap: { frames: 40, fps: 30, of: leap, hold: steps([0, 3], [9, 1], [22, 3], [25, 2]) },
  climb: { frames: 40, fps: 30, of: climb, hold: steps([0, 3], [9, 1], [22, 3], [25, 2]) },
  attackStay: { frames: 37, fps: 30, of: swipe, hold: steps([0, 3], [6, 1], [14, 4]) },
  doze: { frames: 1, fps: 1, of: () => DOZE },
  wake: { frames: 13, fps: 30, of: wake, hold: steps([0, 1], [5, 2]) },
  fly: { frames: 22, fps: 30, of: fly, hold: steps([0, 1], [3, 2], [13, 3], [19, 3]) },
};
export const CRAWLER_PICKED: Record<string, Clip> = Object.fromEntries(Object.entries(CRAWLER_BEASTS).map(([l, c]) => [l, {
  frames: c.frames, fps: c.fps, hold: c.hold, draw: () => new Body(),
  pic: (f: number, s: number) => { const p = paintCrawler(c.of(f), s); return { w: p.w, h: p.h, x: -CANVAS.ax, y: -CANVAS.ay, d: p.d, shines: p.eyes.map((e) => ({ x: Math.round(e.p[0] - CANVAS.ax), y: Math.round(e.p[1] - CANVAS.ay), r: 3, color: '#ff5a8a', a: Math.min(0.4, 0.24 * e.k) })) }; },
}]));
/** THREE OF THEM, for nothing: violet, all of them: as it is; one deeper; one redder, toward plum. */
const turned = (k: readonly [number, number, number]): Entry[] => LIST.pal.map((c, i) => (i < 3 || !['shell', 'hem', 'leg', 'under'].includes(LIST.names[Math.floor((i - 3) / 7)]) ? c : [...[0, 1, 2].map((q) => Math.round(Math.min(255, c[q] * k[q]))), c[3]]) as unknown as Entry);
export const CRAWLER_PICKED_LOOKS: Entry[][] = [turned([1, 1, 1]), turned([0.96, 0.82, 0.9]), turned([1.14, 0.94, 0.9])];
