// THE CANTOR'S ENTRANCE: HIS ECHO ANSWERS (docs/audit/2026-12-20/boss-intros/HOW_TO_DRAW.md). Nothing of the game imports this file: his
// entrance's pictures are painted from it alone, and his fight's Mob (art/cantor.ts) is as it was.
//
// WHAT HE CARRIES (art/cantor.ts, his brief): a long staff with a crook at its head and a bronze bell hung in it. THE BELL HE SWINGS IS THAT
// ONE: the staff thrust up one-handed over his head and swept wide, the bell flung out on its crook.
//
// THE KEY POSES (step 1, stills: each a move of one held pose): `walkTop`, his walk, the bell at the top of its swing; `answer`, the three
// of them with their bells lifted; and THE ECHO COMING OUT OF THE ROCK (`paintEmerge`): his `stepOut` in the see-through pink his fight's
// sound-copies are painted in (art/cantor.ts ghostInto), cut off by the wall it steps out of, the stone still running off it.
// Frame: x the way he faces, y to his left, z up.

import { CANTOR, CANTOR_REST, MORE_BELLS, airRing, bellMouth, bodyBits, carried, staffOf } from './cantor';
import { INK, PINK, hash } from './kit';
import { FLAME, SOCKET } from './mkit';
import { momentOf, paintBits } from './new_mobs3';
import type { Mob, MobMove, Moment } from './new_mobs3';
import { Px, rgba } from '../engine/px';
import { heading } from './skeleton';
import type { Bones } from './skeleton';
import type { Sheet, Stage } from './skin';
import { sideCanvas, sideStage } from './mob_turned';
import { MORE_TURN } from './sides_more';
import type { WuSide } from './warrior_up';

type P = Partial<Bones>;
const R = CANTOR_REST;

/** THE WALK, THE BELL AT THE TOP OF ITS SWING: a long stride onto his left foot, his chest up and thrown open, all of him leaning off the staff he has swept up over his right shoulder. */
const WALK_TOP: P = carried({
  px: 5, py: 5, pz: R.pz - 1, pitch: 1, roll: -7, yaw: 14, twist: -24, bend: -10, side: -9,
  faceUp: 22, faceTurn: -14, faceTilt: 5,
  lfx: 24, lfy: 9, lfz: 1.5, lfp: -18, rfx: -7, rfy: 1, rfz: 2, rfp: 16,
  lhx: 15, lhy: 14, lhz: 3, le: -30, draw: 0.85,
}, [7, -14, 27], heading(-80, 64), 14);

/** THE ANSWER: both feet planted wide, his chest and his head thrown back, the staff thrust straight up as high as it goes, his other hand flung up as a choirmaster brings his choir in. */
const ANSWER: P = carried({
  px: 0, py: 0, pz: R.pz - 0.5, pitch: -3, roll: 0, yaw: 0, twist: 0, bend: -11, side: 0,
  faceUp: 30, faceTurn: 0, faceTilt: 0,
  lfx: 4, lfy: 9, lft: 22, rfx: -2, rfy: -9, rft: -22,
  lhx: 7, lhy: 13, lhz: 25, le: 10, draw: 1,
}, [7, -7, 31], heading(-90, 80), 12);

/** OUT OF THE ROCK: his stride's last step, its front knee and its chest through first, the staff thrust out before it, up and to its right. */
const OUT_BODY: P = {
  px: 6, py: 1, pz: R.pz - 2, pitch: 12, roll: -2, yaw: 4, twist: 10, bend: 4, side: 0,
  faceUp: 10, faceTurn: 0,
  lfx: 24, lfz: 0, lfp: 0, rfx: -18, rfz: 3, rfp: 24,
  lhx: 22, lhy: 12, lhz: -2, le: -20, draw: 0.9,
};
const STEP_OUT: P = carried(OUT_BODY, [16, -9, 25], heading(-50, 62), 20);
/** (the other wall's: his staff on the other half of its sweep, so that it too is seen broad) */
const STEP_OUT_L: P = carried({ ...OUT_BODY, twist: 16 }, [20, 0, 24], heading(32, 60), 20);

const NAMES = { walkTop: 'entrance: the walk', answer: 'entrance: the three', stepOut: 'entrance: out of the rock', stepOutL: 'entrance: out of the other' } as const;
MORE_BELLS[NAMES.walkTop] = () => ({ swing: 1.5, fling: 0 });
MORE_BELLS[NAMES.answer] = () => ({ swing: 0.75, fling: 0 });
MORE_BELLS[NAMES.stepOut] = () => ({ swing: 1.1, fling: 0 });
MORE_BELLS[NAMES.stepOutL] = () => ({ swing: -1.1, fling: 0 });
const JAW = { walkTop: 0, answer: 0.8, stepOut: 0.3, stepOutL: 0.3 } as const;
const held = (k: keyof typeof NAMES, pose: P): MobMove => ({ name: NAMES[k], motion: { keys: [{ at: 0, ease: 'lin', pose }] }, rest: CANTOR_REST, jaw: () => JAW[k] });

export const CANTOR_ENTRANCE: Mob = { ...CANTOR, more: { ...CANTOR.more, walkTop: held('walkTop', WALK_TOP), answer: held('answer', ANSWER), stepOut: held('stepOut', STEP_OUT), stepOutL: held('stepOutL', STEP_OUT_L) },
  // (his robe swung out behind his stride and off to the side his staff is not: cloth hangs back by how he has come)
  bits: (st, m) => {
    const bits = CANTOR.bits(st, m.move === NAMES.walkTop ? { ...m, come: [1, -4.5, 0] } : m);
    if (!m.bare) rung(st, m);
    return bits;
  } };

/** THE BELL RUNG, seen: rings of his sound in the air round it (as his fight rings it: art/cantor.ts airRing). NO STREAK behind the staff's head as it sweeps: solid, it made a scythe of it. */
function rung(st: Stage, m: Moment): void {
  const how = m.move === undefined ? undefined : MORE_BELLS[m.move];
  if (!how) return;
  const sf = staffOf(m.s, m.q);
  const at = bellMouth(sf.foot, sf.up, m.s.chest[1], how(m.t).swing, 0);
  const three = m.move === NAMES.answer;
  for (const [j, tau] of (three ? [0.05, 0.13, 0.22, 0.32] : [0.05, 0.13, 0.22]).entries()) airRing(st, at, tau, 0.45, 5, three ? 40 : 32, 6101 + j, 1);
}

const moveOf = (which: string): MobMove => (which === 'walk' ? CANTOR.walk! : CANTOR_ENTRANCE.more![which]);

/** What of an echo is out of the wall and out of its stone. */
export interface Emerge {
  /** The wall's face: what is behind it (forward of where it stands, his own lengths) is not there yet. None: right out. */
  wall?: number;
  /** How high the stone still clings, his own lengths from the floor: over it he is sound, under it stone running off him. 0: none. */
  stone: number;
}

const ink = rgba(INK);
/** The canyon's walls' own red rock, lit (art/cantor.ts ROCK, a step more of it). */
const STONE = ['#4c3832', '#82504a', '#a46c54', '#c48a66', '#dcb08a'] as const;

/**
 * AN ECHO, `t` seconds into a move of his, seen from a side: his fight's sound-copy (pink by how light he is, every other game pixel, its
 * seam whole), as much of it as is through the wall; and the stone still on it, solid, running down off it in tongues.
 */
export function paintEcho(which: string, t: number, side: WuSide, e: Emerge = { stone: 0 }, seed = 1): { px: Px; ax: number; ay: number } {
  const can = sideCanvas(CANTOR, side);
  const st = sideStage(CANTOR, side);
  const m = momentOf(CANTOR_ENTRANCE, moveOf(which), t);
  const sheets: Sheet[] = [];
  const st2: Stage = { ...st, part: (where) => { const sh = st.part(where); sheets.push(sh); return sh; } };
  const bits = bodyBits(m, true);
  rung(st, m);
  paintBits(st2, bits, m.s.pelvis);
  // (the wall's cut: each pixel's own place in the round found again from how near the eye it is, then turned back to his own way)
  const cut = new Set<number>();
  if (e.wall !== undefined) {
    const b = st.back;
    // (frontL and backL are stages of their own, their axes already his; the rest are the front's, turned)
    const own = side === 'frontL' || side === 'backL';
    const a = own ? 0 : (-MORE_TURN[side] * Math.PI) / 180;
    for (const sh of sheets) for (let y = 0; y < sh.h; y++) for (let x = 0; x < sh.w; x++) {
      if (!sh.has(x, y)) continue;
      const k = y * sh.w + x;
      const n = sh.z[k] !== sh.z[k] ? sh.near : sh.z[k];
      const sx = x + 0.5 - can.ax;
      const sy = y + 0.5 - can.ay;
      const X = b[0][0] * sx + b[0][1] * sy + b[0][2] * n;
      const Y = b[1][0] * sx + b[1][1] * sy + b[1][2] * n;
      if (X * Math.cos(a) - Y * Math.sin(a) >= e.wall) continue;
      sh.erase(x, y);
      sh.z[k] = NaN;
      cut.add(k);
    }
  }
  const px = st.whole(null);
  const d = px.d;
  const W = px.w;
  const solid = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < W && y < px.h && d[(y * W + x) * 4 + 3] > 0;
  // (where the wall's face closes round it: a lip of broken stone)
  const lip: [number, number][] = [];
  for (const k of cut) {
    const x = k % W;
    const y = (k / W) | 0;
    if (!solid(x, y) && (solid(x + 1, y) || solid(x - 1, y) || solid(x, y + 1) || solid(x, y - 1))) lip.push([x, y]);
  }
  // (picture pixels to one of his lengths, up the screen)
  const up = Math.abs(st.seen([0, 0, 1])[1]);
  const set = (x: number, y: number, c: string): void => { px.set(x, y, c); };
  for (let y = 0; y < px.h; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    if (d[i + 3] === 0) continue;
    const gx = x >> 1;
    const gy = y >> 1;
    const lum = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
    const seam = d[i] === ink[0] && d[i + 1] === ink[1] && d[i + 2] === ink[2];
    // (the stone's edge: tongues of it, each column's own, some hanging long)
    const high = (can.ay - y) / up;
    const tongue = 13 * hash(gx >> 1, 3, seed) + 9 * Math.sin(gx * 0.55 + seed) - 26 * (hash(gx >> 1, 5, seed) < 0.16 ? 1 : 0);
    if (e.stone > 0 && high < e.stone + tongue) {
      const edgeOf = high > e.stone + tongue - 3;
      const grain = hash(gx, gy, 7 + seed);
      const run = hash(gx, (gy / 5) | 0, 9 + seed);
      const tone = seam ? 0 : Math.max(1, Math.min(4, (lum < 34 ? 1 : lum < 80 ? 2 : 3) + (run > 0.82 ? 1 : run < 0.14 ? -1 : 0) + (grain > 0.94 ? 1 : 0)));
      set(x, y, edgeOf && !seam ? FLAME[3] : STONE[tone]);
      continue;
    }
    if (seam) {
      set(x, y, FLAME[0]);
      continue;
    }
    if (((gx + gy) & 1) !== 0) {
      d[i + 3] = 0;
      continue;
    }
    set(x, y, lum < 60 ? FLAME[1] : lum < 130 ? SOCKET : PINK[3]);
  }
  const blob = (x: number, y: number, r: number, c: string): void => {
    for (let dy = -r; dy < r; dy++) for (let dx = -r; dx < r; dx++) if (dx * dx + dy * dy < r * r) {
      const xx = 2 * ((x + dx) >> 1);
      const yy = 2 * ((y + dy) >> 1);
      for (let j = 0; j < 4; j++) if (xx + (j & 1) >= 0 && xx + (j & 1) < W && yy + (j >> 1) >= 0 && yy + (j >> 1) < px.h) set(xx + (j & 1), yy + (j >> 1), c);
    }
  };
  lip.forEach(([x, y], j) => {
    if (hash(j, 1, seed) > 0.3) return;
    const r = 2 + ((hash(j, 2, seed) * 4) | 0);
    const ox = x + (hash(j, 3, seed) - 0.5) * 8;
    const oy = y + (hash(j, 4, seed) - 0.5) * 8;
    blob(ox, oy + 2, r, STONE[0]);
    blob(ox, oy, r, STONE[2 + ((hash(j, 5, seed) * 3) | 0)]);
  });
  // (what has run off it, falling: grains and lumps under its arms and staff, and heaped round its feet)
  if (e.stone > 0) {
    const [fx, fy] = st.at([m.s.pelvis[0], m.s.pelvis[1], 0]);
    // (a low heap of it round his hem, thick near him, its light side up)
    for (let j = 0; j < 46; j++) {
      const a = hash(j, 11, seed) * Math.PI * 2;
      const r = 14 + 20 * hash(j, 12, seed);
      const x = fx + Math.cos(a) * r;
      const y = fy + Math.sin(a) * r * 0.5;
      const big = 2 + ((hash(j, 13, seed) * 3) | 0);
      if (solid(x, y) && Math.sin(a) < 0.2) continue;
      blob(x, y + 2, big, STONE[0]);
      blob(x, y, big, STONE[2 + ((hash(j, 14, seed) * 3) | 0)]);
    }
    // (and the streams of it: straight down off what juts out, long and thin as water off a ledge)
    for (let j = 0; j < 26; j++) {
      const x = 2 * Math.round((fx + (hash(j, 21, seed) - 0.5) * 100) / 2);
      let low = -1;
      for (let y = 0; y < fy - 30; y++) if (solid(x, y)) low = y;
      if (low < 0) continue;
      const long = 8 + 30 * hash(j, 22, seed);
      for (let y = low + 2; y < Math.min(fy, low + long); y += 2) if (hash(j, y, seed) > (0.55 * (y - low)) / long) blob(x, y, 1, STONE[2 + ((hash(j, y >> 2, 31) * 3) | 0)]);
    }
  }
  return { px, ax: can.ax, ay: can.ay };
}

/** THE HAZE he comes out of: the canyon's own dust hanging in the air at the far end of his ground, in long low drifts, thin at their edges (whole game pixels, thinned by a checker's steps, no smooth fade). Its middle on the floor at `ax`, `ay`. */
export function paintHaze(w: number, h: number, seed: number): { px: Px; ax: number; ay: number } {
  const px = new Px(w, h);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const drifts = Array.from({ length: 9 }, (_, i) => ({ x: w * (0.18 + 0.64 * hash(i, 1, seed)), y: h * (0.25 + 0.6 * hash(i, 2, seed)), rx: w * (0.16 + 0.2 * hash(i, 3, seed)), ry: h * (0.07 + 0.1 * hash(i, 4, seed)) }));
  for (let gy = 0; gy < h >> 1; gy++) for (let gx = 0; gx < w >> 1; gx++) {
    const x = gx * 2;
    const y = gy * 2 + 6 * Math.sin(gx * 0.045 + seed);
    let v = 0;
    for (const d of drifts) v += Math.max(0, 1 - Math.hypot((x - d.x) / d.rx, (y - d.y) / d.ry)) * 0.75;
    v = Math.min(0.8, v);
    if (v * 16 <= BAYER[(gy & 3) * 4 + (gx & 3)] + 0.5) continue;
    const c = v > 0.55 ? '#f0d2ac' : v > 0.3 ? '#e2b48c' : '#cc9a74';
    for (let j = 0; j < 4; j++) px.set(x + (j & 1), gy * 2 + (j >> 1), c);
  }
  return { px, ax: w >> 1, ay: Math.round(h * 0.8) };
}
