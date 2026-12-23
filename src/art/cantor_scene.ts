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
  /** The wall's face (forward of where it stands, his own lengths): what is behind it is still the rock's own, pressing out of it for `RELIEF` more, and then not there. None: right out. */
  wall?: number;
  /** How high the stone still clings, his own lengths from the floor: over it he is sound, under it stone running off him. 0: none. */
  stone: number;
}

/** How deep behind the wall's face he still shows as a swelling of the rock, his own lengths. */
const RELIEF = 16;
/** The rock swelling with him: the walls' own bands (src/art/canyon.ts), dark to light. */
const SWELL = ['#5c3e36', '#82504a', '#a46c54', '#bc8060', '#cc9670'] as const;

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
  // (how far forward a painted pixel's own skin is, found again from how near the eye it is, then turned back to his own way:
  // frontL and backL are stages of their own, their axes already his; the rest are the front's, turned)
  const b = st.back;
  const ang = side === 'frontL' || side === 'backL' ? 0 : (-MORE_TURN[side] * Math.PI) / 180;
  const fwd = (sh: Sheet, x: number, y: number): number => {
    const k = y * sh.w + x;
    const n = sh.z[k] !== sh.z[k] ? sh.near : sh.z[k];
    const sx = x + 0.5 - can.ax;
    const sy = y + 0.5 - can.ay;
    return (b[0][0] * sx + b[0][1] * sy + b[0][2] * n) * Math.cos(ang) - (b[1][0] * sx + b[1][1] * sy + b[1][2] * n) * Math.sin(ang);
  };
  if (e.wall !== undefined) for (const sh of sheets) for (let y = 0; y < sh.h; y++) for (let x = 0; x < sh.w; x++) {
    if (!sh.has(x, y) || fwd(sh, x, y) >= e.wall - RELIEF) continue;
    sh.erase(x, y);
    sh.z[y * sh.w + x] = NaN;
  }
  let ids: Int16Array | null = null;
  const px = st.whole(null, (w) => { ids = w.slice(); });
  const won = ids as unknown as Int16Array;
  const d = px.d;
  const W = px.w;
  const solid = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < W && y < px.h && d[(y * W + x) * 4 + 3] > 0;
  /** Whether a pixel of him is still the wall's (a seam goes by what is beside it). */
  const inWall = (x: number, y: number): boolean => {
    if (e.wall === undefined) return false;
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const id = won[(y + dy) * W + x + dx];
      if (id >= 0 && sheets[id].has(x + dx, y + dy)) return fwd(sheets[id], x + dx, y + dy) < e.wall;
    }
    return false;
  };
  const rock = new Uint8Array(W * px.h);
  if (e.wall !== undefined) for (let y = 1; y < px.h - 1; y++) for (let x = 1; x < W - 1; x++) if (solid(x, y) && inWall(x, y)) rock[y * W + x] = 1;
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
    if (rock[y * W + x]) {
      set(x, y, SWELL[seam ? 0 : lum < 34 ? 1 : lum < 90 ? 2 : lum < 150 ? 3 : 4]);
      continue;
    }
    // (the stone's edge: tongues of it, each column's own, some hanging long)
    const high = (can.ay - y) / up;
    const tongue = 13 * hash(gx >> 1, 3, seed) + 9 * Math.sin(gx * 0.55 + seed) - 26 * (hash(gx >> 1, 5, seed) < 0.16 ? 1 : 0);
    if (e.stone > 0 && high < e.stone + tongue) {
      const edgeOf = high > e.stone + tongue - 3;
      const run = hash(gx, (gy / 14) | 0, 9 + seed);
      const tone = seam ? 0 : Math.max(1, Math.min(4, (lum < 34 ? 1 : lum < 80 ? 2 : 3) + (run > 0.86 ? 1 : run < 0.1 ? -1 : 0)));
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
  /** A game pixel. */
  const dot = (gx: number, gy: number, c: string): void => {
    for (let j = 0; j < 4; j++) if (gx >= 0 && gy >= 0 && gx * 2 + 1 < W && gy * 2 + 1 < px.h) set(gx * 2 + (j & 1), gy * 2 + (j >> 1), c);
  };
  if (e.stone > 0) {
    const was = new Uint8Array(W * px.h);
    for (let k = 0; k < was.length; k++) was[k] = d[k * 4 + 3] > 0 ? 1 : 0;
    const stood = (gx: number, gy: number): boolean => was[gy * 2 * W + gx * 2] > 0 || was[gy * 2 * W + gx * 2 + 1] > 0;
    // (it runs out over the floor round his hem as a pool does: flat, its edge rippling, ring within ring)
    const [fx, fy] = st.at([m.s.pelvis[0], m.s.pelvis[1], 0]);
    const cx = Math.round(fx / 2);
    const cy = Math.round(fy / 2);
    for (let y = -13; y <= 13; y++) for (let x = -30; x <= 30; x++) {
      const a = Math.atan2(y * 2, x);
      const edge = 23 + 2.6 * Math.sin(a * 5 + seed) + 1.8 * Math.sin(a * 9 + seed * 2);
      const q = Math.hypot(x, y * 2.1) / edge;
      if (q > 1 || stood(cx + x, cy + y)) continue;
      const wave = Math.sin(q * 15);
      dot(cx + x, cy + y, q > 0.94 ? STONE[y > 0 ? 0 : 1] : STONE[wave > 0.55 ? 4 : wave > -0.35 ? 3 : 2]);
    }
    // (and pours off what juts out, in ropes: two or three game pixels wide, lit on their left, breaking into drops)
    for (let j = 0; j < 13; j++) {
      const gx = cx + Math.round((hash(j, 21, seed) - 0.5) * 56);
      let low = -1;
      for (let gy = 0; gy < cy - 12; gy++) if (stood(gx, gy)) low = gy;
      if (low < 0 || low > cy - 16 || rock[low * 2 * W + gx * 2]) continue;
      const long = 9 + Math.round(17 * hash(j, 22, seed));
      const wide = 2 + (hash(j, 23, seed) > 0.6 ? 1 : 0);
      for (let q = 1; q < long && low + q < cy + 4; q++) {
        if (q > long * 0.65 && (q + j) % 4 < 2) continue;
        for (let k = 0; k < (q > long * 0.5 ? wide - 1 : wide); k++) if (!stood(gx + k, low + q)) dot(gx + k, low + q, STONE[k === 0 ? 4 : k === wide - 1 ? 1 : 3]);
      }
    }
  }
  // (THE WALL'S FACE GIVES ROUND HIM AS WATER DOES: rings of it, broken, light over dark, out from where he comes through)
  if (e.wall !== undefined) {
    const from: [number, number][] = [];
    for (let y = 2; y < px.h - 2; y += 2) for (let x = 2; x < W - 2; x += 2) if (rock[y * W + x] && (!solid(x - 2, y) || !solid(x + 2, y) || !solid(x, y - 2))) from.push([x >> 1, y >> 1]);
    const [, floor] = st.at([0, 0, 0]);
    if (from.length) for (let gy = 1; gy < (floor >> 1) - 14; gy++) for (let gx = 1; gx < (W >> 1) - 1; gx++) {
      if (solid(gx * 2, gy * 2)) continue;
      let q = 1e9;
      for (const [x, y] of from) q = Math.min(q, (x - gx) * (x - gx) + (y - gy) * (y - gy));
      q = Math.sqrt(q);
      for (const [i, at] of [5, 11, 18].entries()) {
        const o = q - at;
        if (o < 0 || o >= 2 || hash((Math.atan2(gy - from[0][1], gx - from[0][0]) * 9) | 0, i, seed) < 0.12 + i * 0.2) continue;
        dot(gx, gy, o < 1 ? SWELL[1] : i === 0 ? STONE[4] : SWELL[4]);
      }
    }
  }
  return { px, ax: can.ax, ay: can.ay };
}

/**
 * THE HAZE he comes out of: the canyon's own dust hanging over the floor at the far end of his ground, in long flat drifts: three flat
 * see-through tones, their edges whole game pixels (no smooth fade). Its middle on the floor at `ax`, `ay`.
 */
export function paintHaze(w: number, h: number, seed: number): { px: Px; ax: number; ay: number } {
  const px = new Px(w, h);
  const drifts = Array.from({ length: 11 }, (_, i) => ({ x: w * (0.22 + 0.56 * hash(i, 1, seed)), y: h * (0.3 + 0.52 * hash(i, 2, seed)), rx: w * (0.12 + 0.12 * hash(i, 3, seed)), ry: h * (0.06 + 0.07 * hash(i, 4, seed)) }));
  const [cr, cg, cb] = rgba('#f2dcb8');
  for (let gy = 0; gy < h >> 1; gy++) for (let gx = 0; gx < w >> 1; gx++) {
    const y = gy * 2 + 5 * Math.sin(gx * 0.06 + seed) + 3 * Math.sin(gx * 0.17 + seed * 2);
    let v = 0;
    for (const q of drifts) v += Math.max(0, 1 - Math.hypot((gx * 2 - q.x) / q.rx, (y - q.y) / q.ry));
    const a = v > 0.95 ? 165 : v > 0.5 ? 115 : v > 0.16 ? 60 : 0;
    if (a) for (let j = 0; j < 4; j++) px.d.set([cr, cg, cb, a], ((gy * 2 + (j >> 1)) * w + gx * 2 + (j & 1)) * 4);
  }
  return { px, ax: w >> 1, ay: Math.round(h * 0.72) };
}
