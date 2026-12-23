// THE PHYSICIAN'S ENTRANCE (floor 14), THE EXAMINATION: HIS AUDIENCE. The theatre's gallery (art/floor14.ts `gallery`: three tiers of standing
// room, each with its rail, no seats) given a bench along each tier, and on the benches his patients: in the ward's linen, bandaged to the
// eyes, their hands in their laps, quite still, their heads bowed; at the rap of his cane every head comes up and turns to you, and the eyes
// open; at the end they clap, dull and not quite together; and in his fight their heads go after the hero. Each patient's every moment is a
// small picture of its own (`paintSitter`), hung from where they sit (SEATS); each tier's bench goes behind its row, its rail before it.
// Nothing of the game imports this file.

import { Px } from '../engine/px';
import { hash } from './kit';
import type { Ramp } from './kit';
import { FLAME } from './mkit';
import { paintBits, sphere } from './new_mobs3';
import type { Bit, Put } from './new_mobs3';
import { stage } from './skin';
import type { Ring } from './skin';
import { add, cross, lerp3, mul, norm } from './skeleton';
import type { V3 } from './skeleton';
import { spun, turnedStage } from './warrior_up';

/** The gallery's canvas, higher by the heads of the last row (its point moved down with it). */
export const AUD = { w: 440, h: 360, ax: 220, ay: 276 } as const;
const D = Math.PI / 180;
const cl = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);

const LINEN: Ramp[] = [
  ['#45423a', '#45423a', '#8e8a7a', '#b8b2a0', '#cdc7b4'],
  ['#48443e', '#48443e', '#928c80', '#bcb6a8', '#d0cabc'],
  ['#3c4038', '#3c4038', '#7c8272', '#a4aa96', '#bcc2ac'],
];
const GAUZE: Ramp = ['#4e4a42', '#4e4a42', '#a49e8c', '#d2ccb8', '#e8e2ce'];
/** (their hands as they clap: the gauze in the lamps' light, so that they are seen across the room) */
const PALM: Ramp = ['#8a8474', '#c8c2ae', '#efe9d6', '#fffdf2', '#fffdf2'];
const SHAWL: Ramp = ['#1e2026', '#1e2026', '#40434e', '#5a5e6a', '#5a5e6a'];
const SKIN: Ramp = ['#4e403c', '#4e403c', '#8e7c70', '#b09c8c', '#b09c8c'];
const OAK: Ramp = ['#22161a', '#382621', '#53392d', '#6e4f3b', '#8a684d'];

/** A patient at a moment. */
export interface Sat {
  /** 0 bowed over their hands, 1 the head up and the eyes wide; a little over 0 or under it: nodding. */
  readonly up: number;
  /** Which way the head is turned from the way they sit, degrees to their left (what is the right of the picture). */
  readonly yaw: number;
  /** Clapping: how far apart the hands are (0 together, 1 apart); none, the hands in the lap. */
  readonly clap?: number;
}
/** One of them: where on the gallery (its own lengths, 40 to a tile, picture dots up), which way they face (degrees about), their number. */
export interface Seat {
  readonly at: V3;
  readonly a: number;
  readonly tier: number;
  readonly i: number;
}
const K = 1.5;
const P = (a: number, r: number, z: number): V3 => [(-Math.cos(a) * r + 40) * K, (-Math.sin(a) * r + 40) * K, z * K];
const A0 = Math.PI * 0.02;
const A1 = Math.PI * 0.48;
/** Where a point of the gallery is on the canvas (floor4.ts Scene.at). */
const on = (p: V3): [number, number] => [AUD.ax + (p[0] - p[1]) * 0.8, AUD.ay + (p[0] + p[1]) * 0.4 - p[2]];
export const SEATS: readonly Seat[] = [5, 6, 7].flatMap((n, tier) =>
  Array.from({ length: n }, (_, k) => {
    const u = (k + 0.5) / n;
    const a = A0 + (A1 - A0) * (0.03 + 0.94 * u);
    return { at: P(a, 52 + tier * 14 + 6.2, tier * 14 + 14), a: a / D, tier, i: tier * 8 + k };
  }),
);

/** THE LAMPS on the rails' ends, one at each end of each tier, from the lowest up: where each stands. */
const lampAt = (i: number): V3 => {
  const tier = i >> 1;
  return P(i % 2 ? A0 : A1, 52 + tier * 14 + 1.5, tier * 14 + 14 + 12);
};
const LAMPLIT: Ramp = ['#7f8f55', '#a8b97a', '#cfdca0', '#ecf3cc', '#fffff0'];
const LAMPDARK: Ramp = ['#1b2116', '#283120', '#38442c', '#4b5a3a', '#617248'];
const BRASS: Ramp = ['#3a2a18', '#5c4224', '#86622e', '#b08a40', '#d6b466'];
function lamp(put: Put, at: V3, lit: boolean): void {
  const z = (k: number): V3 => add(at, [0, 0, k]);
  put('lamp', 'stem', { k: 'rod', a: z(0), b: z(5), ra: 1.6, rb: 1.1, ramp: BRASS });
  put('lamp', 'font', { k: 'ball', c: z(5.5), ax: [[3, 0, 0], [0, 3, 0], [0, 0, 1.4]], skin: BRASS });
  put('glass', 'glass', { k: 'ball', c: z(11), ax: [[4.4, 0, 0], [0, 4.4, 0], [0, 0, 5]], skin: lit ? LAMPLIT : LAMPDARK });
  put('cap', 'cap', { k: 'ball', c: z(16), ax: [[2.2, 0, 0], [0, 2.2, 0], [0, 0, 1.4]], skin: BRASS });
}

function sitter(put: Put, i: number, say: Sat, eye: V3): void {
  const up = say.up;
  const h = (k: number): number => hash(i, k, 991);
  const big = 1.02 + 0.12 * h(1);
  const gown = LINEN[Math.floor(h(2) * 3)];
  const low = 10;
  const bow = 1 - up;
  // (sat well back, sunk a little over the hands; up, the back straightens)
  const pel: V3 = [-3.5, 0, low + 3.5];
  const neck: V3 = [-3 + 5 * bow, 0, low + 24.5 * big - 2.6 * bow];
  const chest = lerp3(pel, neck, 0.62);
  const spine = norm(add(neck, mul(pel, -1)));
  const fwd = norm(cross([0, 1, 0], spine));
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R';
    const hip = add(pel, [1, s * 3, -0.5]);
    const knee: V3 = [9.5, s * 3.6, low + 2.4];
    const foot: V3 = [9.8, s * 3.4, 1.8];
    put(`shin${S}`, 'shin', { k: 'rod', a: knee, b: foot, ra: 1.9, rb: 1.4, ramp: SKIN });
    put(`foot${S}`, 'foot', { k: 'ball', c: add(foot, [2.2, 0, -0.6]), ax: [[3.6, 0, 0], [0, 1.5, 0], [0, 0, 1.1]], skin: SKIN });
    put('lap', 'thigh', { k: 'rod', a: hip, b: knee, ra: 3.7, rb: 3.1, ramp: gown });
    const sh = add(add(neck, mul(spine, -3)), [0, s * 5.6 * big, 0]);
    const el: V3 = say.clap === undefined ? [chest[0] + 0.6, s * 7.6 * big, low + 10.5] : [chest[0] + 2.4, s * (8 + say.clap) * big, low + 12];
    const hand: V3 = say.clap === undefined ? [6.6, s * 1.3, low + 7.2] : [9.4 - say.clap, s * (1.5 + 6.2 * say.clap), low + 17 - 2 * say.clap];
    put(`arm${S}`, 'arm', { k: 'ball', c: sh, ax: sphere(2.5), skin: gown });
    put(`arm${S}`, 'arm', { k: 'rod', a: sh, b: el, ra: 2.4, rb: 2.1, ramp: gown });
    put(`fore${S}`, 'fore', { k: 'rod', a: el, b: add(hand, [-1.4, s * 0.8, 0]), ra: 2.1, rb: 1.9, ramp: gown });
    put('hands', 'hand', { k: 'ball', c: hand, ax: say.clap === undefined ? [[2.3, 0, 0], [0, 1.5, 0], [0, 0, 1.1]] : [[2.6, 0, 0], [0, 1.9, 0], [0, 0, 3.4]], skin: say.clap === undefined ? GAUZE : PALM });
  }
  // the gown down over both knees
  const across = (c: V3, u: V3, v: V3): Ring => ({ c, u, v });
  put('gown', 'gown', { k: 'cloth', rings: [across([9.6, 0, low - 4], [3.2, 0, 0], [0, 6.6, 0]), across([8.6, 0, low + 2.6], [3.4, 0, 2.2], [0, 6.7, 0])], ramp: gown, look: { folds: [20, -25, 60], lift: 0.06 } });
  put('body', 'body', { k: 'cloth', rings: [
    across(pel, [4.6, 0, 0], [0, 5.8 * big, 0]), across(chest, mul(fwd, 4.2), [0, 6 * big, 0]), across(add(neck, mul(spine, -2.6)), mul(fwd, 3.4), [0, 5.8 * big, 0]), across(neck, mul(fwd, 2.4), [0, 2.6, 0]),
  ], ramp: gown, look: { folds: [0, 35, -35], lift: 0.05 } });
  if (h(3) < 0.35) put('shawl', 'shawl', { k: 'cloth', rings: [across(add(chest, mul(spine, -1)), mul(fwd, 5.2), [0, 8 * big, 0]), across(add(neck, mul(spine, -2)), mul(fwd, 4), [0, 6.6 * big, 0]), across(add(neck, mul(spine, 0.6)), mul(fwd, 2.8), [0, 3, 0])], ramp: SHAWL, look: { folds: [0, 40, -40], lift: 0.05 } });
  // THE HEAD, wound round and round to the eyes: bowed, then up and round to you
  const to = say.yaw + (h(4) - 0.5) * 10 * bow;
  const nod = 40 * bow - 3 * up;
  const dir = (v: V3): V3 => {
    const c = Math.cos(nod * D);
    const s = Math.sin(nod * D);
    return spun([v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c], to);
  };
  const [f, l, u] = [dir([1, 0, 0]), dir([0, 1, 0]), dir([0, 0, 1])];
  const hc = add(neck, add(mul([0, 0, 1], 4.4), mul(f, 1.4 + 1.6 * bow)));
  const r: V3 = [6.1, 5.7, 6.9];
  put('neck', 'neck', { k: 'rod', a: neck, b: hc, ra: 2.3, rb: 2.3, ramp: GAUZE });
  put('head', 'head', {
    k: 'ball', c: hc, ax: [mul(f, r[0]), mul(l, r[1]), mul(u, r[2])],
    skin: (q, tone) => {
      // (the slit left for the eyes, dark; the winds of the gauze, each its own way)
      if (q[0] > 0.45 && q[2] > -0.2 && q[2] < 0.42 && Math.abs(q[1]) < 0.86) return '#1c1016';
      const w = q[2] * 3.1 + q[1] * (i % 2 ? 0.7 : -0.7);
      const e = w - Math.floor(w);
      return GAUZE[Math.max(1, e < 0.26 ? tone - 2 : tone)];
    },
  });
  const wide = cl((up - 0.45) / 0.4);
  if (wide > 0)
    for (const s of [-1, 1]) {
      const out = add(mul(f, r[0] * 0.9), add(mul(l, s * r[1] * 0.4), mul(u, r[2] * 0.12)));
      // (the far one, gone round the side of the head, is not seen)
      const n = norm(out);
      if (n[0] * eye[0] + n[1] * eye[1] + n[2] * eye[2] < 0.52) continue;
      const e = add(hc, mul(out, 0.92));
      // (big: they must be seen from across the room on a phone)
      put('head', 'eyes', wide > 0.6 ? { k: 'mote', p: e, c: FLAME[2], size: 3 } : { k: 'dot', p: e, c: FLAME[1], facing: f });
      if (wide > 0.6) put('head', 'eyes', { k: 'mote', p: e, c: FLAME[4], size: 1 });
    }
}

/** One patient's own canvas, and where on it the floor between their feet is. */
export const SIT = { w: 72, h: 92, ax: 36, ay: 72 } as const;
export function paintSitter(seat: Seat, say: Sat): Px {
  const st = turnedStage(stage('front', SIT.ax, SIT.ay, SIT), -seat.a);
  const bits: Bit[] = [];
  sitter((part, piece, shape) => bits.push({ part, piece, shape }), seat.i, say, st.eye);
  paintBits(st, bits, [0, 0, 16]);
  return st.whole(null);
}
/** (the gallery's lengths as the heroes' stage has them: 39.19 to a tile, its left where the gallery has its right) */
const own = (p: V3): V3 => [p[0] * 0.9798, -p[1] * 0.9798, p[2]];
const RUNS = 14;
const runs = <T>(f: (a: number, b: number, i: number) => T): T[] => Array.from({ length: RUNS }, (_, i) => f(A0 + ((A1 - A0) * i) / RUNS, A0 + ((A1 - A0) * (i + 1)) / RUNS, i));
/** A tier's bench (behind its row) or its rail (before it, as the gallery has it), on the gallery's canvas. */
export function paintTier(tier: number, what: 'bench' | 'rail'): Px {
  const r = 52 + tier * 14;
  const z = tier * 14 + 14;
  const st = stage('front', AUD.ax, AUD.ay, AUD);
  const bits: Bit[] = [];
  const put: Put = (part, piece, shape) => bits.push({ part, piece, shape });
  runs((a, b, i) => {
    if (what === 'bench') {
      put('bench', 'bench', { k: 'rod', a: own(add(P(a, r + 9, z), [0, 0, 8])), b: own(add(P(b, r + 9, z), [0, 0, 8])), ra: 2.6, rb: 2.6, ramp: OAK });
      if (i % 3 === 0) put('legs', 'legs', { k: 'rod', a: own(P(a, r + 9, z)), b: own(add(P(a, r + 9, z), [0, 0, 7])), ra: 1.2, rb: 1.2, ramp: OAK });
      return;
    }
    const end = i === RUNS - 1;
    put('rail', 'rail', { k: 'rod', a: own(P(a, r + 1.5, z + 12)), b: own(P(b, r + 1.5, z + 12)), ra: 1.15, rb: 1.15, ramp: OAK });
    if (i % 2 === 0 || end) put('post', 'post', { k: 'rod', a: own(P(end ? b : a, r + 1.5, z)), b: own(P(end ? b : a, r + 1.5, z + 12)), ra: 0.9, rb: 0.9, ramp: OAK });
  });
  paintBits(st, bits, [0, 0, 0]);
  return st.whole(null);
}
/** A lamp of theirs, lit or not, on a small canvas of its own: its foot at (16, 30). */
export const LAMP = { w: 32, h: 36, ax: 16, ay: 30 } as const;
export function paintLamp(lit: boolean): Px {
  const st = stage('front', LAMP.ax, LAMP.ay, LAMP);
  const bits: Bit[] = [];
  lamp((part, piece, shape) => bits.push({ part, piece, shape }), [0, 0, 0], lit);
  paintBits(st, bits, [0, 0, 0]);
  return st.whole(null);
}
/** Where each of them sits, and each lamp's foot, from the gallery's own point on the picture. */
export const SEAT_AT: readonly (readonly [number, number])[] = SEATS.map((s) => [Math.round(on(s.at)[0]) - AUD.ax, Math.round(on(s.at)[1]) - AUD.ay]);
export const LAMP_AT: readonly (readonly [number, number])[] = Array.from({ length: 6 }, (_, i) => [Math.round(on(lampAt(i))[0]) - AUD.ax, Math.round(on(lampAt(i))[1]) - AUD.ay]);
