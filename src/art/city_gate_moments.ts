// THE CITY TOWN'S MOMENTS, THE GATEHOUSE'S TWO (the Art and Build lane's, 5 Dec 2026). The camp inside Vellum's gate changes
// at its gate as the story moves, as the prison town's stairs, cage and gate do. His words, 3 Dec 2026: “I'd like to get some
// ideas for the city town and, like the prison town, have moments that interact with the town to move the story and the levels
// around.  Like the stairs crumbling, the cage coming up, the gate opening, all that stuff.  We don't have it for the city town.”
// The ideas: docs/gameplay/city_town_moments.md (design/city-town-moments); his pick, 4 Dec 2026: “Our 4 picks (Recommended)”.
// These are its moments 1 and 3. Nothing of the web game uses them: the Godot version lays them (tools/godot_city_gate.ts,
// godot/scripts/city_gate.gd), behind its switch CITY_MOMENTS_GATE, off until his yes to their pictures.
//
// MOMENT 1, THE GATE DROPS BEHIND HIM: his first time into the camp from floor 10 the portcullis stands raised in the wall over
// the arch, its spiked foot under the crown; a few steps in, it judders, drops in a flash, smashes its spikes into the ground,
// bounces and settles, dust bursting out through the arch and grit falling from the crown; then the bar is run out of the left
// jamb across behind the arch's mouth and drops home in its brackets. From then on it stands down and barred.
// MOMENT 3, THE ORDER'S BANNER COMES DOWN: until the Crier (floor 11) is beaten the gatehouse flies the Silent Order's black
// banner, the city's arms inked over, a shard of the dome glowing pink in the right tower (floor 11's own gate, art/floor11.ts
// cityGate); after, the city's own banner, bright blue with its cream book (made bold, to read on a phone), the arms scrubbed,
// no shard and no pink light. The first time he is home after, the change is seen happen: the shard's light gutters and dies, the dead glass
// slides out of the tower and breaks at its foot; the black banner's ties are cut, it swings from one corner, drops fluttering
// and folds up on the ground; the city's own is let down from its rod, and the ink is gone from the arms.
// Pink glows only on the enemy's side: the shard's light is the Order's, and it goes out. Nothing here glows cyan.
//
// Every picture is the gate as cityGate paints it, with its parts told otherwise (CityGateLook): the same 3D gate, so what is
// shown before, during and after is one gate, lit and seamed as the Gate Ward's.

import type { Scene, V3 } from './floor4';
import { toneAt } from './floor4';
import type { CityGateLook } from './floor11';
import { STONE, SOFT_ID } from './act2_kit';
import type { Ramp } from './kit';
import { hash } from './kit';

/** The gate as the camp has it in both its looks: its front along +x (cityGate's `k` 1), at the camp's own place for it. */
export const GATE_K = 1;
/** The portcullis raised: its foot this far off the floor (the crown of the arch is at 76, its springing at 58). */
export const PORT_UP = 62;

/** What every look of it below is laid over: the gate with no portcullis, no bar, no banner, no ink, no shard. */
export const BASE: CityGateLook = { port: null, order: null, city: null, ink: 0, shard: null };

/** THE BANNERS' STILLS (the gate's banner, arms and shard): before the Crier falls, and after. Nothing of the portcullis. */
export const BANNER_ORDER: CityGateLook = { port: null, order: 0, city: null, ink: 1, shard: 'lit' };
export const BANNER_CITY: CityGateLook = { port: null, order: null, city: 1, ink: 0, shard: null, bold: true };

/** THE PORTCULLIS'S STILLS: raised (his first coming in, until it drops), and down and barred (from then on). */
export const PORT_RAISED: CityGateLook = { port: PORT_UP, bar: 0, order: null, city: null, ink: 0, shard: null };
export const PORT_SHUT: CityGateLook = { port: 0, bar: 1, order: null, city: null, ink: 0, shard: null, paint: (S) => grit(S, Infinity) };

/** Dust of the city's stone, and the mortar shaken out of the arch. */
const DUST: Ramp = ['#4a4250', '#625868', '#7e7380', '#9a8e94', '#b6a89e'];

/** A 4 by 4 ordered dither: whether the pixel (x, y) is kept for something `frac` there (0 none, 1 all). */
function kept(x: number, y: number, frac: number): boolean {
  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  return (B[(((y & 3) + 4) & 3) * 4 + (((x & 3) + 4) & 3)] + 0.5) / 16 < frac;
}

/** The world's point of a point of the gate's own frame (the scene is turned and built 1.4 times as big). */
function worldOf(S: Scene, p: V3): V3 {
  const t = (S as unknown as { turnPt?: (p: readonly number[]) => V3 }).turnPt;
  return t ? t(p) : p;
}

/** Keep, in a dither, `frac` of what is drawn (for what is half there: an after-image, dust thinning out). */
function thin(S: Scene, frac: number): (wl: V3) => boolean {
  return (wl) => {
    const [x, y] = S.at(worldOf(S, wl));
    return kept(Math.floor(x), Math.floor(y), frac);
  };
}

// =================================================================================================
// MOMENT 1: THE GATE DROPS BEHIND HIM

/** Its beats, frames at 30 a second from the moment it lets go: the judder, the drop, the landing, the bounce, the bar. */
export const DROP = { fps: 30, frames: 72, falls: 6, lands: 15, bounce: 19, barFrom: 42, barHome: 54 };

/** How high the portcullis's foot stands at frame `f` of the drop. */
export function dropHeight(f: number): number {
  const D = DROP;
  if (f < D.falls) return PORT_UP + [0, 1.2, -0.6, 0.8, -0.3, 0.4][f];
  // (a clear drop: it falls the whole of its height, gathering speed, over a third of a second; then a hard stop, the least of
  // a rebound and it is still)
  if (f < D.lands) {
    const x = (f - D.falls + 1) / (D.lands - D.falls + 1);
    return PORT_UP * (1 - x * x);
  }
  if (f < D.bounce) return 2.5 * Math.sin((Math.PI * (f - D.lands)) / (D.bounce - D.lands));
  return [0, 0.6, 0, 0.2, 0][Math.min(4, f - D.bounce)];
}

/** How far the bar is run across at frame `f`: out of the left jamb, fast, slowing, home with a knock. */
export function barAt(f: number): number {
  const D = DROP;
  if (f < D.barFrom) return 0;
  if (f >= D.barHome) return 1;
  const x = (f - D.barFrom) / (D.barHome - D.barFrom);
  return 1 - (1 - x) ** 2.4;
}

/** The jolts of the drop, for its sounds and the screen's kick: [frame, what, how hard]. */
export const DROP_JOLTS: [number, string, number][] = [
  [0, 'the chain lets go', 0.2],
  [DROP.lands, 'the portcullis lands', 1.0],
  [DROP.bounce, 'its bounce lands', 0.25],
  [DROP.barHome, 'the bar drops home', 0.5],
];

/** The bits of mortar shaken out of the arch's crown as it lands: where each starts, how far out it falls (gate's frame). */
const GRIT = Array.from({ length: 9 }, (_, i) => ({
  x: (hash(i, 1, 941) - 0.5) * 26,
  y: -1 + hash(i, 2, 941) * 4,
  z: 64 + hash(i, 3, 941) * 10,
  vy: 0.15 + hash(i, 4, 941) * 0.4,
  r: 0.8 + hash(i, 5, 941) * 0.7,
  late: Math.floor(hash(i, 6, 941) * 5),
}));

/** The grit, `age` frames after the landing (Infinity: where it lies for good, in the arch's mouth). */
function grit(S: Scene, age: number): void {
  GRIT.forEach((g, i) => {
    const a = age - g.late;
    if (a < 0) return;
    const z = Math.max(g.r * 0.7, g.z - 0.55 * a * a);
    const y = g.y + g.vy * Math.min(a, Math.sqrt(g.z / 0.55));
    S.egg([g.x, y, z], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [g.r * 1.2, g.r, g.r * 0.8], (n) => toneAt(n, STONE, 0.1), SOFT_ID + 200 + i);
  });
}

/** THE DUST burst out along the ground as the spikes strike: each puff from the portcullis's foot, out through the arch toward
 * the camp (most) or back the way he came, rising a little, growing, slowing, thinning out. */
// (enough of it, and pale enough, to be seen on a phone: out through the arch and spreading wide along the wall's foot either
// side of it, beyond the towers' feet)
const PUFFS = Array.from({ length: 84 }, (_, i) => {
  const out = hash(i, 1, 953) < 0.75 ? 1 : -1;
  const wide = hash(i, 10, 953) < 0.45;
  return {
    x: (hash(i, 2, 953) - 0.5) * 36,
    y: -8 + out * 1.5,
    vy: out * (wide ? 0.8 + hash(i, 3, 953) * 1.6 : 2.4 + hash(i, 3, 953) * 4.2),
    vx: (hash(i, 4, 953) - 0.5) * (wide ? 11 : 3.2),
    vz: 0.2 + hash(i, 5, 953) * 0.9,
    r: 2.6 + hash(i, 6, 953) * 3.4,
    life: 26 + hash(i, 7, 953) * 22,
    late: Math.floor(hash(i, 8, 953) * 4),
    tone: hash(i, 9, 953) < 0.5 ? 0.2 : -0.1,
  };
});

function dust(S: Scene, age: number, puffs = PUFFS, idAt = 0): void {
  puffs.forEach((p, i) => {
    const a = age - p.late;
    if (a < 0 || a > p.life) return;
    const k = 6;
    const run = k * (1 - Math.exp(-a / k));
    const c: V3 = [p.x + p.vx * run, p.y + p.vy * run, p.r * 0.6 + p.vz * run * 1.6];
    const r = p.r * (1 + a * 0.07);
    const left = 1 - (a / p.life) ** 1.4;
    const keep = thin(S, left * 0.95);
    S.egg(c, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [r * 1.5, r * 1.5, r], (n, w) => {
      const [x, y] = S.at(w);
      return kept(Math.floor(x), Math.floor(y), left * 0.95) ? toneAt(n, DUST, p.tone) : null;
    }, SOFT_ID + idAt + i, keep);
  });
}

/** The gate's portcullis and bar at frame `f` of the drop (its dust and grit and its after-image in it). */
export function dropLook(f: number): CityGateLook {
  const D = DROP;
  const h = dropHeight(f);
  // (falling, an after-image of where it was a frame and two before, thinned)
  const ghosts: [number, number][] = f >= D.falls && f <= D.lands ? [[dropHeight(f - 1), 0.45], [dropHeight(f - 2), 0.22]] : [];
  return {
    ...BASE,
    port: h,
    bar: barAt(f),
    paint: (S) => {
      for (const [g, frac] of ghosts) {
        if (g <= h + 4) continue;
        const top = Math.min(g + 80, 108);
        for (let x = -15; x <= 15; x += 5) S.rod([x, -8, g - 5], [x, -8, top], 1.1, 1.1, ['#1e1c26', '#302e3c', '#4a4858', '#6c6a7c', '#9492a4'], SOFT_ID + 300, thin(S, frac));
      }
      if (f >= D.lands) {
        dust(S, f - D.lands);
        grit(S, f - D.lands);
      }
    },
  };
}

// =================================================================================================
// MOMENT 3: THE ORDER'S BANNER COMES DOWN

/** Its beats, frames at 30 a second: the shard's light dying, the shard falling, the black banner torn down, the city's let down. */
export const FALL = {
  fps: 30,
  frames: 90,
  /** the shard's light: gutters from 0, out by `lightOut` */
  lightOut: 16,
  /** the dead shard drawn out and falling, `shardFrom` to `shardDown` */
  shardFrom: 14,
  shardDown: 32,
  /** the black banner: its first tie cut at `orderFrom`, lying on the ground by `orderDown` */
  orderFrom: 24,
  orderDown: 54,
  /** the city's banner let down from `cityFrom` to `cityDown`; the ink gone from the arms over the same */
  cityFrom: 56,
  cityDown: 78,
};

/** The shard's light at frame `f`: guttering, then out (its strength, 0..1 of the gate's own 0.4). */
export function fallGlow(f: number): number {
  const G = [1, 0.7, 1, 0.45, 0.95, 0.3, 0.8, 0.15, 0.6, 0.1, 0.4, 0, 0.25, 0, 0.08, 0];
  return f < 0 ? 1 : f < G.length ? G[f] : 0;
}

/** The jolts of the banner's moment: [frame, what, how hard]. */
export const FALL_JOLTS: [number, string, number][] = [
  [FALL.orderFrom, 'the first tie cut', 0.1],
  [FALL.shardDown, 'the shard breaks on the stones', 0.3],
  [FALL.orderFrom + 9, 'the second tie cut', 0.1],
  [FALL.orderDown - 4, 'the banner lands', 0.2],
  [FALL.cityDown, 'the city banner hangs', 0.1],
];

/** The shard's dust as it breaks on the stones at the right tower's foot. */
const SHARD_PUFFS = Array.from({ length: 10 }, (_, i) => ({
  x: 24 + (hash(i, 1, 967) - 0.5) * 10,
  y: 38 + (hash(i, 2, 967) - 0.5) * 8,
  vy: (hash(i, 3, 967) - 0.3) * 1.4,
  vx: (hash(i, 4, 967) - 0.5) * 1.6,
  vz: 0.2 + hash(i, 5, 967) * 0.3,
  r: 1.2 + hash(i, 6, 967) * 1.2,
  life: 14 + hash(i, 7, 967) * 10,
  late: Math.floor(hash(i, 8, 967) * 3),
  tone: 0,
}));

/** The gate's banner, arms and shard at frame `f` of the banner's moment. */
export function fallLook(f: number): CityGateLook {
  const F = FALL;
  const span = (a: number, b: number): number => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const shard: CityGateLook['shard'] = f < F.shardFrom ? (fallGlow(f) > 0.2 ? 'lit' : 'dull') : span(F.shardFrom, F.shardDown);
  const cityX = span(F.cityFrom, F.cityDown);
  return {
    ...BASE,
    shard,
    order: f < F.orderFrom ? 0 : span(F.orderFrom, F.orderDown),
    city: f < F.cityFrom ? null : 1 - (1 - cityX) ** 2,
    bold: true,
    ink: 1 - cityX,
    paint: f >= F.shardDown ? (S) => dust(S, f - F.shardDown, SHARD_PUFFS, 100) : undefined,
  };
}
