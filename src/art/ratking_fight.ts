// THE RAT KING FIGHTS AS THE GIANT HE IS (floor 12's boss; behind RATKING_GIANT in the game, off). The same King as his entrance ends
// with (art/ratking_giant.ts: his skeleton, his ropes of tails), painted for the fight: at one dot to a dot of the phone's, all eight
// ways, his light the hall's and not his own (it stays where it is as he turns), his eyes, his teeth and his snout made to be read
// small. HERE: how he stands, sits up, rears, rolls, bursts, and heaps himself up again. Nothing of the game imports this file.
// Lengths the world's (39.19 to a tile), x before him, y to his left, z up.
import type { Ramp } from './kit';
import { hash } from './kit';
import { FLAME } from './mkit';
import { CORD, SKIN } from './rat_king';
import type { Bit } from './new_mobs3';
import type { V3 } from './skeleton';
import { about, add, cross, dot, lerp, lerpV, mul, norm, placedBits, sub, RAD } from './ratking_parts';
import { EYE } from './ratking_knot';
import { COATS, EARS, IVORY, LIGHT, pieceOf, ratInto } from './ratking_skin';
import type { Ramp7, RatLie, Skin, Vtx } from './ratking_skin';
import { rope } from './ratking_giant';
import type { GiantPose, Part } from './ratking_giant';
import * as H from './ratking_herald';

const COAT: Ramp = ['#0d0b10', '#151218', '#1e1a1f', '#2a2528', '#383134'];
const BONE: Ramp = ['#5a5244', '#94886e', '#c4b898', '#e8deBE', '#fffaea'].map((c) => c.toLowerCase()) as unknown as Ramp;
const PIT: Ramp = ['#040206', '#060308', '#0a040c', '#10060f', '#180814'];
const MAW: Ramp = ['#1a0409', '#2c070f', '#420c18', '#5e1222', '#7c1a2c'];
const Z: V3 = [0, 0, 1];
export const R = RAD;
/** How far his burst throws the furthest of him: the ring it strikes (4.3 tiles). */
export const FAR = 172;
/** The first of his burst, straight before him: how much of that way it goes, how high it is as it is flung and as it is down. */
export const FIRST = { r: 0.93, z: [74, 8] } as const;

export interface FightPose extends GiantPose {
  /** His head's and his jaws' breadth (1: as he stands). */
  wide?: number;
  /** His head turned to his left, and laid over (degrees). */
  look?: number; tilt?: number;
  /** His belly and his throat swollen: each a ball of rats (where, how big). */
  swell?: { at: V3; r: number }[];
  /** No higher than this is he there yet (his heaping up): ragged at its edge. */
  upTo?: number;
  /** The heap he comes up out of: how big a round of rats lies over him. */
  mound?: number;
  /** How many of his rats are still on him (1: all); those of his head stay till `keepHead` lets them go. */
  keep?: number; keepHead?: number;
  /** His rats flung out from here, so many times as far as they lie (his bursting). */
  burst?: { from: V3; k: number; fall?: number; dive?: number; far?: number };
}

function deep(P: Part, p: V3): number {
  const ab = sub(P.b, P.a);
  const q = Math.max(0, Math.min(1, dot(sub(p, P.a), ab) / (dot(ab, ab) || 1)));
  return Math.hypot(...sub(p, lerpV(P.a, P.b, q))) / lerp(P.ra, P.rb, q);
}
interface FightPart extends Part { roll?: boolean; spin?: number; head?: boolean; rest?: FightPart; back?: boolean }

/** A rat of his, laid where he stands, turned as he is. */
function laid(c: Skin, at: V3, yaw: number, R: RatLie): void {
  const q = (v: V3): V3 => about(v, Z, yaw);
  ratInto(c, { ...R, c: add(at, q(R.c)), f: q(R.f), u: q(R.u), lie: { n: q(R.lie.n), k: R.lie.k }, tail: R.tail.map((v) => add(at, q(v))) });
}
/** A slow noise through his body, 0 to 1: his coats lie in patches. */
function patch(p: V3, seed: number): number {
  const i = p.map(Math.floor), f = p.map((v, k) => { const t = v - i[k]; return t * t * (3 - 2 * t); });
  let v = 0;
  for (let n = 0; n < 8; n++) { const o = [n & 1, (n >> 1) & 1, n >> 2]; v += hash(i[0] + o[0] + 91 * (i[2] + o[2]), i[1] + o[1] + 57, seed) * (o[0] ? f[0] : 1 - f[0]) * (o[1] ? f[1] : 1 - f[1]) * (o[2] ? f[2] : 1 - f[2]); }
  return v;
}
/** Which coat a rat has by where it lies: black, chestnut, dun, and a few cream; on his head no black (the lightest of him). */
function coatAt(p: V3, id: number, head: boolean): Ramp7 {
  const v = patch(mul(p, 1 / 36), 61) + 0.13 * (hash(id, 30, 40) - 0.5);
  if (head) return COATS[v < 0.4 ? 1 : v < 0.66 ? 2 : hash(id, 31, 40) < 0.4 ? 3 : 2];
  return COATS[v < 0.46 ? 0 : v < 0.59 ? 1 : v < 0.77 ? 2 : 3];
}

/** THE RATS ON HIM, lying as fur lies, in streams from his nose back over him into his tail, and down his limbs to the paws. */
function cover(c: Skin, parts: FightPart[], at: V3, yaw: number, P0: { upTo?: number; burst?: { from: V3; k: number; fall?: number; dive?: number; far?: number }; keep?: number; keepHead?: number }, late: FightPart[][] = []): void {
  const eye = about(EYE, Z, -yaw);
  const place = (b: Bit[]): Bit[] => placedBits(b, at, yaw);
  if (P0.burst) { flungInto(c, P0.burst); return; }
  for (const P of parts) {
    if (P.ra < 1) continue;
    const kept = P.head ? P0.keepHead ?? P0.keep ?? 1 : P0.keep ?? 1;
    const was = late.map((L) => L.find((q) => q.id === P.id) ?? P);
    const s = P.head ? 0.66 : P.ra < 20 ? 0.95 : 1.22;
    if (kept > 0.2) {
      // (under them, dark fur)
      const U = 0.93 * (0.3 + 0.7 * kept);
      const ball = (o: V3, q: number): Bit => ({ part: 'u', piece: 'coat', shape: { k: 'ball', c: o, ax: [[q, 0, 0], [0, q, 0], [0, 0, q]], skin: COAT } });
      c.bits(place(P.id === 30 ? [ball([-2, 0, P.ra * 0.62], P.ra * 0.6)] : [{ part: 'u', piece: 'coat', shape: { k: 'rod', a: P.a, b: P.b, ra: P.ra * U, rb: P.rb * U, ramp: COAT } }, ball(P.a, P.ra * U), ball(P.b, P.rb * U)]), P.head ? () => ({ r: COATS[1] }) : pieceOf, P.head ? -0.5 : -1.1);
    }
    const ax = norm(sub(P.b, P.a));
    const e1 = norm(cross(ax, Math.abs(ax[2]) > 0.9 ? [0, 1, 0] : Z));
    const e2 = cross(ax, e1);
    const L = Math.hypot(...sub(P.b, P.a));
    const R0 = P.rest ?? P;
    const ax0 = norm(sub(R0.b, R0.a)), f1 = norm(cross(ax0, Math.abs(ax0[2]) > 0.9 ? [0, 1, 0] : Z)), f2 = cross(ax0, f1);
    // (his arms reach further than they stand: enough for that)
    const L0 = Math.hypot(...sub(R0.b, R0.a)) * (P.id >= 15 && P.id <= 18 ? 1.5 : 1);
    // (as many on it whatever he does: counted off him as he stands; a row to two thirds of a rat, as fur laps)
    const rows = Math.max(1, Math.round((L0 + (R0.ra + R0.rb) * 1.1) / ((P.head ? 10.4 : 12.8) * s)));
    for (let r = 0; r <= rows; r++) {
      const run0 = lerp(-R0.ra * 0.92, L0 + R0.rb * 0.92, r / rows);
      const q0 = Math.max(0, Math.min(1, run0 / (L0 || 1))), past0 = run0 < 0 ? run0 / R0.ra : run0 > L0 ? (run0 - L0) / R0.rb : 0;
      const w0 = Math.sqrt(Math.max(0.02, 1 - past0 * past0)), r0 = lerp(R0.ra, R0.rb, q0);
      const many = Math.max(3, Math.round((2 * Math.PI * r0 * w0) / ((P.head ? 6.3 : 5.6) * s)));
      const run = lerp(-P.ra * 0.92, L + P.rb * 0.92, r / rows);
      const q = Math.max(0, Math.min(1, run / (L || 1)));
      const R = lerp(P.ra, P.rb, q);
      const past = run < 0 ? run / P.ra : run > L ? (run - L) / P.rb : 0;
      const w = Math.sqrt(Math.max(0.02, 1 - past * past));
      for (let i = 0; i < many; i++) {
        const id = P.id * 4000 + r * 130 + i;
        if (hash(id, 13, 40) > kept) continue;
        const a = ((i + (r % 2) * 0.5 + 0.5 * (hash(id, 1, 40) - 0.5)) / many) * Math.PI * 2 + (P.spin ?? 0) * RAD;
        const nrm = norm(add(add(mul(e1, Math.cos(a) * w), mul(e2, Math.sin(a) * w)), mul(ax, past)));
        const facing = dot(nrm, eye);
        if (facing < -0.3) continue;
        let on = add(lerpV(P.a, P.b, q), mul(nrm, R));
        if (on[2] < 1.5 || parts.some((M) => M !== P && M.id !== 30 && deep(M, on) < 0.95)) continue;
        const beat = hash(id, 21, 40);
        if (was.length && beat > 0.45) { const W = was[beat > 0.78 ? Math.min(1, was.length - 1) : 0]; on = add(lerpV(W.a, W.b, q), mul(nrm, lerp(W.ra, W.rb, q))); if (on[2] < 1.5) on = [on[0], on[1], 1.5]; }
        const a0 = a - (P.spin ?? 0) * RAD;
        const home = add(lerpV(R0.a, R0.b, q0), mul(add(add(mul(f1, Math.cos(a0) * w0), mul(f2, Math.sin(a0) * w0)), mul(ax0, past0)), r0));
        const coat = coatAt(home, id, !!P.head);
        // (along him as fur lies, the streams swinging a little; a head here and there lifted out of it)
        const rim = Math.abs(facing) < 0.36;
        const along = P.roll ? norm(cross(ax, nrm)) : mul(ax, P.back ? -1 : 1);
        const swing = 0.5 * Math.sin(home[0] * 0.07 + home[2] * 0.05 + P.id) + 0.45 * (hash(id, 5, 40) - 0.5);
        const up = P.head ? 0.03 : rim ? 0.16 + 0.5 * (hash(id, 4, 40) < 0.4 ? 1 : 0) : 0.1 + (hash(id, 4, 40) < 0.2 ? 0.4 : 0);
        const f = norm(add(add(along, mul(nrm, up)), mul(cross(along, nrm), P.head ? swing * 0.35 : swing)));
        const big = s * (0.88 + 0.3 * hash(id, 2, 40)) * (rim && !P.head ? 1.12 : 1);
        let p = add(on, mul(nrm, P.head ? -0.9 * big : -0.4 * big));
        if (p[2] < 3 * big) p = [p[0], p[1], 3 * big];
        const l = cross(nrm, f);
        const awake = !P.head && hash(id, 6, 40) < 0.22;
        const sd = dot(eye, l) > 0 ? 1 : -1;
        const root = add(p, add(mul(f, -9 * big), mul(nrm, 1.0 * big)));
        // (its tail along him; over his lower edge it hangs: a fringe)
        const hang = nrm[2] < 0.12 && !P.head && facing > -0.3 ? Math.min(1, (0.12 - nrm[2]) * 3) : 0;
        // (at his lower edge they do not lie, they hang on: here and there a tail let down its whole length, two hind legs trailing by it)
        const low = !P.head && P.id < 20 && P.id !== 5 && P.id !== 7 && nrm[2] < -0.12 && nrm[2] > -0.85 && facing > -0.25;
        const hems = low && hash(id, 24, 40) < 0.5;
        if (hems) {
          const g = (x: number, y: number, z: number): V3 => { const v = add(add(p, mul(f, -x)), add(mul(l, y), [0, 0, z])); return v[2] < 0.9 ? [v[0], v[1], 0.9] : v; };
          const k2 = 0.8 + 0.6 * hash(id, 25, 40), sw = 6 * (hash(id, 26, 40) - 0.5);
          const leg: Bit[] = [1, -1].flatMap((q): Bit[] => { const a = g(3, q * 2.4, -1), b = g(4, q * 3.6 + sw * 0.3, -8 * k2), e = g(5, q * 3.8 + sw * 0.5, -13 * k2); return [{ part: 'hem', piece: 'coat', shape: { k: 'rod', a, b, ra: 2.5, rb: 1.5, ramp: COAT } }, { part: 'hem', piece: 'tail', shape: { k: 'rod', a: b, b: e, ra: 1.2, rb: 0.7, ramp: COAT } }]; });
          c.bits(place(leg), (m) => (m === 'coat' ? { r: coat } : pieceOf(m)), 0.4);
          c.bits(place([[0, 0], [1, 0.4], [2, 1]].map(([m, y]): Bit => ({ part: 'hem', piece: 'tail', shape: { k: 'rod', a: g(5 + m, sw * y, -2 - 9 * k2 * m), b: g(6 + m, sw * (y + 0.6), -2 - 9 * k2 * (m + 1)), ra: 1.5 - 0.35 * m, rb: 1.15 - 0.35 * m, ramp: COAT } }))), pieceOf, 0.7);
        }
        const len = (8 + 6 * hash(id, 8, 40)) * big;
        const bow = (hash(id, 9, 40) - 0.5) * 7 * big;
        const back: V3 = norm(add(mul(f, -(1 - hang)), mul(Z, -1.2 * hang)));
        const tail = P.head ? [] : [root, add(root, add(mul(back, len * 0.5), add(mul(l, bow * 0.5), mul(nrm, 0.7 * big)))), add(root, add(mul(back, len), add(mul(l, bow * 0.3), mul(nrm, 0.2 * big))))].map((v): V3 => (v[2] < 0.8 ? [v[0], v[1], 0.8] : v));
        laid(c, at, yaw, { c: p, f, u: nrm, s: big, coat, lie: { n: nrm, k: P.head ? 0.8 : 0.56 }, tail, ears: !P.head, eye: awake, turn: awake ? sd * (0.5 + 0.5 * hash(id, 7, 40)) : 0.4 * (hash(id, 7, 40) - 0.5), ao: P.head ? 0.95 : rim ? 0.1 : 0 });
      }
    }
  }
}

/** THE BURST, ONE WHOLE ROUND OF RATS, the same from every side: they go out every way, evenly; seven in ten low over the floor toward the
 * ring they will stand in, two in ten high, one in ten at the eye; and none so far apart that a slice of it is seen to be missing. */
function flungInto(c: Skin, B: NonNullable<FightPose['burst']>): void {
  const N = 230, out = Math.min(1, B.k / 2.2), far = B.far ?? FAR;
  const toEye = norm(EYE);
  for (let i = 0; i < N; i++) {
    const h = (n: number): number => hash(i, n, 47);
    // (golden angle: any run of them lies evenly about the round)
    const a = i === 0 ? 0 : i * 2.399963 + 0.16 * (h(1) - 0.5);
    const way: V3 = [Math.cos(a), Math.sin(a), 0];
    const sort = i % 10;
    const u = h(2);
    let p: V3, f: V3, s = 1.3 + 0.7 * h(3);
    if (sort < 7) {
      const R = far * (i === 0 ? FIRST.r : 0.26 + 0.78 * Math.sqrt(u)) * out;
      p = [way[0] * R, way[1] * R, i === 0 ? lerp(FIRST.z[0], FIRST.z[1], Math.min(1, B.dive ?? 0)) : lerp(10 + 92 * h(4), 6 + 5 * h(4), Math.min(1, B.dive ?? 0))];
      f = [way[0], way[1], 0.12 - 0.3 * (B.dive ?? 0) * (1 - (B.dive ?? 0))];
    } else if (sort < 9) {
      const el = 0.5 + 0.75 * u;
      const R = far * (0.4 + 0.5 * h(5)) * out;
      p = [way[0] * R * Math.cos(el), way[1] * R * Math.cos(el), 50 + R * Math.sin(el)];
      f = [way[0] * Math.cos(el), way[1] * Math.cos(el), Math.sin(el) - 1.6 * (B.fall ?? 0)];
      p = [p[0], p[1], Math.max(7, p[2] * (1 - (B.fall ?? 0)))];
    } else {
      // (at the eye: over the middle of it, the nearest and the biggest)
      const R = far * (0.2 + 0.5 * h(5)) * out;
      const o = norm(add(mul(toEye, 1), mul(way, 0.75 * Math.sqrt(u))));
      p = add([way[0] * 24, way[1] * 24, 46], mul(o, R));
      f = add(o, [0, 0, -1.4 * (B.fall ?? 0)]);
      p = [p[0], p[1], Math.max(9, p[2] * (1 - (B.fall ?? 0)))];
      s *= 1.35;
    }
    f = norm(add(f, [0.3 * (h(6) - 0.5), 0.3 * (h(7) - 0.5), 0]));
    loose(c, [0, 0, 0], 0, { p, f, s, coat: COATS[Math.floor(h(8) * 3.6)], u: h(9), reach: 1 });
  }
}

/** THE HEAP HE COMES IN AS (his entrance's quarter second between the bars bursting and his rearing): rats, a whole wall of them, out of the
 * hole at `from`; `k`, how far they have come (0 to 1) to where he will stand. */
export function heapInto(c: Skin, from: V3, k: number): void {
  const q = 1 - (1 - k) ** 2;
  const front: V3 = [lerp(from[0] + 46, 8, q), lerp(from[1], 0, q), lerp(46, 58, q)];
  const mid = lerpV(add(from, [0, 0, 40]), front, 0.5);
  const part = (id: number, a: V3, b: V3, ra: number, rb: number): FightPart => ({ id, a, b, ra, rb, s: 1.8, big: 1.6, tone: 1, lit: 0, spin: k * 40 } as FightPart);
  cover(c, [part(94, add(from, [6, 0, 38]), mid, 42, lerp(46, 56, q)), part(95, mid, front, lerp(46, 56, q), lerp(44, 62, q)), part(96, add(front, [-6, 40 * q, -22]), add(front, [14 * q, 34 * q, -30]), 26 * q + 8, 22 * q + 6), part(97, add(front, [-6, -40 * q, -22]), add(front, [14 * q, -34 * q, -30]), 26 * q + 8, 22 * q + 6)], [0, 0, 0], 0, {});
  // (all of it rats head over heels, one climbing the next, out over the front: no hide to be seen)
  const back = add(from, [16, 0, 40]);
  for (let i = 0; i < 230; i++) {
    const h = (n: number): number => hash(i, n, 59);
    const w = i * 2.399963, m = i / 230;
    // (six in ten along it, the rest round its front)
    const cap = i % 5 > 2;
    const r = lerp(44, lerp(46, 62, q), m) + 7 * (h(1) - 0.3);
    const o: V3 = cap ? norm([0.15 + h(2), Math.cos(w), Math.sin(w) * 0.95 + 0.12]) : [0, Math.cos(w), Math.sin(w)];
    const p = add(cap ? front : lerpV(back, front, h(3)), mul(o, r));
    if (p[2] < 7 || dot(o, norm(EYE)) < -0.55 && !cap) continue;
    const f = norm(add(add(mul(o, 0.55), [0.9, 0, 0]), [1.5 * (h(4) - 0.5), 1.7 * (h(5) - 0.5), 1.7 * (h(6) - 0.5)]));
    loose(c, [0, 0, 0], 0, { p, f, s: 1.35 + 0.75 * h(7), coat: COATS[Math.floor(h(8) * 3.7)], u: (h(9) + k * 2.5) % 1, reach: h(10) < 0.6 ? 1 : 0 });
  }
  // (thrown off the front of it, and running before it)
  for (let i = 0; i < 46; i++) {
    const h = (n: number): number => hash(i, n, 53);
    const a = (i / 46 - 0.5) * 3.7 + 0.2 * (h(1) - 0.5);
    const R = lerp(52, 64, q) + (10 + 62 * h(2)) * (0.35 + 0.65 * k);
    const low = i % 5 < 3;
    const p: V3 = [front[0] + Math.cos(a) * R, front[1] + Math.sin(a) * R, low ? 8 : 30 + 92 * h(3)];
    loose(c, [0, 0, 0], 0, { p, f: norm([Math.cos(a), Math.sin(a), low ? 0 : 0.5 - h(4)]), s: 1.4 + 0.6 * h(5), coat: COATS[Math.floor(h(6) * 3.6)], u: h(7) + k * 2, reach: low ? 0 : 1 });
  }
}

/** One of them by itself, all of it seen: at `p`, its way `f`, `u` round its stride; `reach`: flung, its legs out. */
export function loose(c: Skin, at: V3, yaw: number, o: { p: V3; f: V3; s: number; coat: Ramp7; u: number; reach?: number; eye?: boolean }): void {
  const f = norm(o.f), s = o.s;
  const l = norm(cross(Z, f)), u = cross(f, l);
  const w = (x: number, y: number, z: number): V3 => add(o.p, add(add(mul(f, x * s), mul(l, y * s)), mul(u, z * s)));
  const legs: Bit[] = [];
  [[3, 1, 0], [3, -1, 0.5], [-4, 1, 0.5], [-4, -1, 0]].forEach(([x, y, ph], i) => {
    const q = (o.u + ph) % 1, k = q < 0.5 ? lerp(3, -3, q * 2) : lerp(-3, 3, (q - 0.5) * 2), up = q < 0.5 ? 0 : 1.6 * Math.sin((q - 0.5) * 2 * Math.PI);
    const a = w(x, y * 2.2, -1.2), b = o.reach ? w(x + (x > 0 ? 5 : -5), y * 4, -2) : w(x + k, y * 2.9, -4 + up);
    legs.push({ part: `lg${i}`, piece: 'coat', shape: { k: 'rod', a, b, ra: 1.3 * s, rb: 0.7 * s, ramp: COAT } }, { part: `lg${i}`, piece: 'tail', shape: { k: 'rod', a: b, b: add(b, mul(f, 1.7 * s)), ra: 0.75 * s, rb: 0.4 * s, ramp: COAT } });
  });
  c.bits(placedBits(legs, at, yaw), (n) => (n === 'coat' ? { r: o.coat } : pieceOf(n)), -0.4);
  const sway = Math.sin(o.u * Math.PI * 2);
  laid(c, at, yaw, { c: o.p, f, u, s, coat: o.coat, lie: { n: Z, k: 0 }, whole: true, ears: true, eye: o.eye !== false, turn: 0, ao: 0.7, tail: [w(-9, 0, 0.4), w(-13, 1.2 * sway, 0.6), w(-17, 2.4 * sway, 0), w(-21, 1.4 * sway, -1.6)] });
}

/** A point of his head: x before him, y to his left (so many times as broad), z up. */
export function headFrame(P: FightPose): (x: number, y: number, z: number) => V3 {
  let f: V3 = [Math.cos(P.nod * RAD), 0, -Math.sin(P.nod * RAD)];
  let u: V3 = [Math.sin(P.nod * RAD), 0, Math.cos(P.nod * RAD)];
  let l: V3 = [0, 1, 0];
  if (P.tilt) { u = about(u, f, P.tilt); l = about(l, f, P.tilt); }
  if (P.look) { f = about(f, Z, P.look); u = about(u, Z, P.look); l = about(l, Z, P.look); }
  return (x, y, z) => add(P.head, add(add(mul(f, x), mul(l, y * (P.wide ?? 1))), mul(u, z)));
}
export const browOf = (P: FightPose): V3 => headFrame(P)(-2, 0, 25);

/** WHERE HIS JAWS ARE: the middle of his open mouth, near its front (what he bites, or holds between his teeth). */
export function mouthOf(P: FightPose): V3 {
  const h = headFrame(P);
  const j = P.jaw * RAD;
  return lerpV(h(56, 0, -12), h(8 + 46 * Math.cos(j), 0, -15 - 46 * Math.sin(j)), 0.5);
}

/** The pieces of him in a pose, each with a number of its own that it keeps whatever he does. */
export function partsOf(P: FightPose): FightPart[] {
  const h = headFrame(P);
  const parts: FightPart[] = [];
  const part = (id: number, a: V3, b: V3, ra: number, rb: number, s: number, big: number, more: Partial<FightPart> = {}): void => { parts.push({ id, a, b, ra, rb, s, big, ...more }); };
  const mid = add(lerpV(P.hips, P.chest, 0.5), [0, 0, 3]);
  part(1, P.hips, mid, 36, 35, 1.75, 1.5, { tone: 0.92 });
  part(2, mid, P.chest, 35, 29, 1.75, 1.45, { tone: 0.95 });
  part(3, P.chest, h(-14, 0, -4), 27, 21, 1.6, 1.35, { tone: 0.98 });
  for (const sd of [1, -1]) {
    const F = P.feet[sd === 1 ? 0 : 1];
    const n = sd === 1 ? 4 : 6;
    part(n, add(P.hips, [2, sd * 26, -4]), [F[0] - 8, F[1] + sd * 2, F[2] + 36], 27, 17, 1.6, 1.4, { back: true });
    part(n + 1, [F[0] - 26, F[1], F[2] + 9], [F[0] + 14, F[1] + sd * 3, F[2] + 7], 9, 8, 1.2, 1.2, { back: true });
  }
  // (his head the lightest of him, its fur lying smooth)
  const HD = { tone: 1.22, lit: 0, head: true };
  // (narrow as he stands; broad as he opens on you)
  const cheek = lerp(18.5, 23, Math.max(0, Math.min(1, ((P.wide ?? 1) - 1) / 0.4)));
  part(8, h(-12, 0, 0), h(12, 0, 1), 25, 22, 1.35, 1.1, HD);
  for (const sd of [1, -1]) part(sd === 1 ? 9 : 10, h(-6, sd * 14, -3), h(34, sd * 11, -7), cheek, cheek * 0.7, 1.3, 1.1, HD);
  part(11, h(16, 0, -1), h(70, 0, -8), 21, 11, 1.15, 1.1, HD);
  const jaw = jawOf(P, h);
  part(12, jaw(2), jaw(47), 12, 8, 1.05, 1.1, { ...HD, tone: 1.16 });
  for (const sd of [1, -1]) part(sd === 1 ? 13 : 14, jaw(0, 0, sd * 14), jaw(37, 0, sd * 9), 11, 7, 1.05, 1.1, { ...HD, tone: 1.16 });
  P.arms.forEach(([el, hd], i) => {
    const sd = i === 0 ? 1 : -1;
    part(15 + i * 2, add(P.chest, [4, sd * 22, -8]), el, 17, 12, 1.35, 1.25, { back: true });
    part(16 + i * 2, el, hd, 12, 8.5, 1.15, 1.2, { back: true });
  });
  (P.swell ?? []).forEach((S, i) => { if (S.r > 1) part(20 + i, add(S.at, [0, 0, -2]), add(S.at, [0, 0, 2]), S.r, S.r, 1.6, 1.4, { tone: 1.2, lit: 0.4 }); });
  if ((P.mound ?? 0) > 1) part(30, [-14, 0, 2], [10, 0, 4], P.mound!, P.mound! * 0.96, 1.7, 1.5, { tone: 1.1, lit: 0.45 });
  return parts;
}
export const jawOf = (P: FightPose, h: (x: number, y: number, z: number) => V3) => {
  const j = P.jaw * RAD;
  return (x: number, z = 0, y = 0): V3 => h(8 + x * Math.cos(j) + z * Math.sin(j), y, -15 - x * Math.sin(j) + z * Math.cos(j));
};
let REST: Map<number, FightPart> | null = null;
/** THE KING, painted into `c`, standing at `at`, turned `yaw`; `late`: his poses a beat and two beats ago (his fur runs after him). */
export function kingInto(c: Skin, P: FightPose, at: V3, yaw: number, late: FightPose[] = []): void {
  const place = (b: Bit[]): Bit[] => placedBits(b, at, yaw);
  const eye = about(EYE, Z, -yaw);
  const h = headFrame(P);
  const W = P.wide ?? 1;
  const top = P.upTo ?? Infinity;
  const jaw = jawOf(P, h);
  REST ??= new Map(partsOf(PROWL).map((q) => [q.id, q]));
  const parts = partsOf(P).map((q) => (q.id < 20 ? { ...q, rest: REST!.get(q.id) } : { ...q, rest: { ...q, ra: 44, rb: 44 } }));
  cover(c, parts, at, yaw, P, late.map(partsOf));
  if (P.burst) return;
  const put = (bits: Bit[], shade = 1): void => c.bits(place(bits), burns, (shade - 1) * 3);
  const body = P.keep ?? 1;
  // --- the claws of his hands and his feet: tails wound to points ---
  P.arms.forEach(([el, hd], i) => {
    if (hd[2] > top || body < 0.6) return;
    const w = norm(sub(hd, el));
    const down = hd[2] < 14;
    for (let k = 0; k < 4; k++) {
      const y = (k - 1.5) * 6.4 * P.claws;
      const root = add(hd, [w[0] * 4, y * 0.7, down ? 0 : w[2] * 4]);
      const o: V3 = norm([1, y * 0.055, down ? 0.1 : 0.5 - 0.1 * k]);
      const z = (n: number): number => (down ? -root[2] * n : 0);
      put(rope(`cl${i}${k}`, down ? [root, add(root, [11, y * 0.3, z(0.25)]), add(root, [19, y * 0.5, z(0.55)]), add(root, [25, y * 0.6, z(0.92)])] : [root, add(root, mul(o, 13)), add(root, add(mul(o, 24), [2, 0, -5])), add(root, add(mul(o, 30), [2, 0, -18]))], 4.2, 0.8, 2, 1.6), 1.15);
    }
  });
  if (body >= 0.45) P.feet.forEach((F, i) => { for (let k = 0; k < 4; k++) put(rope(`ft${i}${k}`, [[F[0] + 16, F[1] + (k - 1.5) * 6, F[2] + 8], [F[0] + 28, F[1] + (k - 1.5) * 8.4, F[2] + 7], [F[0] + 38, F[1] + (k - 1.5) * 9.6, F[2] + 1.6]], 3.8, 0.9, 2, 1.2), 1.1); });
  // --- his tail: the great plait, made of tails, bound with the Order's cord ---
  if (body >= 0.5) put(rope('plait', P.tail, 15, 3.5, 5, 2.4), 0.95);
  for (const q of body >= 0.5 ? [1, 2] : []) {
    const p = P.tail[q];
    const w = norm(sub(P.tail[q + 1], P.tail[q - 1]));
    const a = norm(cross(w, Z)), b = cross(w, a);
    const R = lerp(15, 3.5, q / (P.tail.length - 1)) * 1.14;
    put(Array.from({ length: 42 }, (_, i): Bit => { const m = (i % 3) - 1, t = Math.floor(i / 3); const g = (z: number): V3 => add(add(p, mul(w, m * 2.6)), add(mul(a, Math.cos((z / 14) * Math.PI * 2) * R), mul(b, Math.sin((z / 14) * Math.PI * 2) * R))); return { part: `co${q}${m}`, piece: 'cord', shape: { k: 'rod', a: g(t), b: g(t + 1), ra: 1.5, rb: 1.5, ramp: CORD } }; }));
  }
  if (P.head[2] > top || (P.keepHead ?? body) < 0.55) return;
  // --- his ears: round, thin, dark within (a pale round within an ear is taken for an eye) ---
  for (const sd of [1, -1]) {
    const e = h(-18, (sd * 43) / W, 31);
    const ef = norm(add(mul(eye, 0.55), sub(h(1, (sd * 0.5) / W, 0.1), h(0, 0, 0))));
    const eu0 = sub(h(-3, (sd * 11) / W, 20), h(0, 0, 0));
    const eu = norm(sub(eu0, mul(ef, dot(eu0, ef))));
    const ew = norm(cross(ef, eu));
    const R = 23;
    // (a leaf, not a round: narrow where it grows, broad above, its tip leaning out, nicked in old fights; cupped, dark at the root, its
    // edge catching the light, the veins standing in it)
    const q = (v: V3): V3 => add(at, about(v, Z, yaw)), way = (v: V3): V3 => about(v, Z, yaw);
    const face = dot(ef, eye) >= 0 ? 1 : -1;
    const N = 18;
    const edge = (i: number, k: number): V3 => {
      const t = (i / N) * Math.PI * 2;
      const nick = sd === 1 && (i === 6 || i === 7) ? 0.74 : sd === -1 && i === 11 ? 0.78 : 1;
      const up = -Math.cos(t), out = Math.sin(t) * sd;
      const wide = 0.42 + 0.62 * Math.sin(Math.PI * Math.min(1, (up + 1) / 2 + 0.12)) ** 1.1;
      return add(e, add(add(mul(eu, up * R * 1.12 * k * nick), mul(ew, (out * wide + 0.16 * (up + 1) * sd) * R * k * nick)), mul(ef, -4.5 * (1 - k * k) * face + 1.5 * k * k)));
    };
    const vx = (i: number, k: number, ao: number): Vtx => { const t = (i / N) * Math.PI * 2; return { p: q(edge(i, k)), n: way(norm(add(mul(ef, face * 0.85), add(mul(eu, 0.5 * Math.cos(t) * k), mul(ew, -0.5 * Math.sin(t) * sd * k))))), ao }; };
    for (let i = 0; i < N; i++) {
      const rim = face > 0 ? EARS : COATS[1];
      const low = (j: number): number => (Math.cos((j / N) * Math.PI * 2) > 0.2 ? -1.6 : 0);
      c.tri({ ...vx(0, 0, 0.1 + low(i)), p: q(edge(0, 0)) }, vx(i, 0.55, 0.3 + low(i)), vx(i + 1, 0.55, 0.3 + low(i)), rim);
      c.quad(vx(i, 0.55, 0.7 + low(i)), vx(i, 0.9, 1.3 + low(i)), vx(i + 1, 0.9, 1.3 + low(i)), vx(i + 1, 0.55, 0.7 + low(i)), rim);
      c.quad(vx(i, 0.9, 2.4), vx(i, 1, 2.4), vx(i + 1, 1, 2.4), vx(i + 1, 0.9, 2.4), COATS[1]);
    }
    if (face > 0) for (let i = 0; i < 4; i++) put([{ part: 'vein', piece: 'tail', shape: { k: 'rod', a: add(edge(0, 0.6), mul(ef, 1)), b: add(edge(6 + i * 2, 0.74), mul(ef, 1.4)), ra: 0.9, rb: 0.35, ramp: SKIN } }], 0.75);
  }
  // --- his eyes: a dark hollow, one great burning eye in it and the crowd of small ones round it; his brow slanting over ---
  for (const sd of [1, -1]) {
    const e = h(20, (sd * 17) / Math.sqrt(W), 11);
    const o = norm(sub(e, h(12, 0, 2)));
    const a = norm(cross(o, Z));
    const b = cross(a, o);
    put([{ part: `sock${sd}`, piece: 'eye', shape: { k: 'ball', c: e, ax: [mul(o, 5), mul(a, 12), mul(b, 9)], skin: PIT } }]);
    const ey = (q: V3, r: number, k: number): void => c.bits(place([{ part: 'ey', piece: 'eye', shape: { k: 'ball', c: q, ax: [[r, 0, 0], [0, r, 0], [0, 0, r]], skin: k === 0 ? [FLAME[1], FLAME[2], FLAME[2], FLAME[2], FLAME[2]] : [FLAME[3], FLAME[3], FLAME[4], FLAME[4], '#fffbe0'] } }]), burnt);
    // (one great eye that burns, gold in the pink of it; and at its corner the eyes of two who lie there)
    c.bits(place([{ part: 'ey', piece: 'eye', shape: { k: 'ball', c: add(e, mul(o, 1.6)), ax: [mul(o, 5.4), mul(a, 8.4), mul(b, 6.8)], skin: [FLAME[1], FLAME[1], FLAME[2], FLAME[2], FLAME[2]] } }, { part: 'ey', piece: 'eye', shape: { k: 'ball', c: add(e, mul(o, 4)), ax: [mul(o, 4.2), mul(a, 6.2), mul(b, 5.2)], skin: [FLAME[3], FLAME[3], FLAME[4], FLAME[4], '#fffbe0'] } }]), burnt);
    ey(add(e, add(mul(o, 4), add(mul(a, 10.4 * (dot(a, h(1, 0, 0)) > dot(a, h(0, 0, 0)) ? -1 : 1)), mul(b, -3)))), 1.5, 1);
    const br = add(e, add(mul(o, 3), mul(b, 10)));
    laid(c, at, yaw, { c: br, f: sub(h(40, sd * 4, 6), h(16, sd * 24, 24)), u: b, s: 1.25, coat: COATS[2], lie: { n: norm(add(b, o)), k: 0.5 }, tail: [], ears: false, eye: false, ao: 0.5 });
  }
  // --- his nose, the red of his mouth, the tongue of tails, and his teeth: two long bones above, two below, short ones along his jaws ---
  put([{ part: 'nose', piece: 'nose', shape: { k: 'ball', c: h(83, 0, -7), ax: [[6.5, 0, 0], [0, 8.5, 0], [0, 0, 6.5]], skin: ['#5a3640', '#7c4e58', '#a86c74', '#cc9090', '#e8b4ae'] } }]);
  if (P.jaw > 9) {
    const gum = lerpV(h(46, 0, -14), jaw(34, 5), 0.5);
    const r = Math.min(15, 5 + P.jaw * 0.2);
    put([{ part: 'maw', piece: 'maw', shape: { k: 'rod', a: h(14, 0, -14), b: gum, ra: 12, rb: r, ramp: MAW } }, ...(true ? [1, -1].map((sd): Bit => ({ part: 'maw', piece: 'maw', shape: { k: 'rod', a: h(12, sd * 8, -14), b: lerpV(h(40, sd * 9, -14), jaw(28, 5, sd * 9), 0.5), ra: 11, rb: r * 0.85, ramp: MAW } })) : [])], 1.5);
    put(rope('tongue', [jaw(6, 8), jaw(26, 13), jaw(42, 9), jaw(53, 1)], 6, 1.6, 3, 1.5), 1.1);
  }
  for (const sd of [1, -1]) {
    const T0 = h(76, (sd * 4.6) / W, -13);
    put([{ part: `in${sd}`, piece: 'tooth', shape: { k: 'rod', a: T0, b: add(T0, sub(h(-6, 0, -30), h(0, 0, 0))), ra: 4.2, rb: 2, ramp: BONE } }], 1.75);
    const U0 = jaw(47, 5, (sd * 3.6) / W);
    put([{ part: `dn${sd}`, piece: 'tooth', shape: { k: 'rod', a: U0, b: add(U0, sub(jaw(4, 20), jaw(0, 0))), ra: 3.4, rb: 1.6, ramp: BONE } }], 1.75);
    for (let k = 0; k < 4; k++) {
      const p = h(26 + k * 10, sd * lerp(19, 11, k / 3), -13);
      put([{ part: `up${sd}${k}`, piece: 'tooth', shape: { k: 'rod', a: p, b: add(p, sub(h(1, 0, -12), h(0, 0, 0))), ra: 3.4, rb: 0.7, ramp: BONE } }], 1.6);
      const q = jaw(12 + k * 8, 6, sd * lerp(13, 7, k / 3));
      put([{ part: `lo${sd}${k}`, piece: 'tooth', shape: { k: 'rod', a: q, b: add(q, sub(jaw(1, 12), jaw(0, 0))), ra: 3, rb: 0.7, ramp: BONE } }], 1.6);
    }
    for (let k = 0; k < 3; k++) {
      const r = h(67, (sd * 11) / W, -5 - k * 2);
      put(rope(`wh${sd}${k}`, [r, add(r, [-5, sd * 17, 13 - k * 6]), add(r, [-18, sd * 31, 18 - k * 11]), add(r, [-34, sd * 40, 15 - k * 13])], 1.5, 0.5, 1, 0));
    }
  }
}
/** THE SMALL ONE with the crown, on his brow (or wherever he is just then). */
export function riderInto(c: Skin, at: V3, yaw: number, P: H.HeraldPose = H.CROWNED, turn = 0): void {
  c.bits(placedBits(H.heraldBits(P), at, yaw, H.HERALD_S, (v) => about(v, [0, 1, 0], turn)), smallOne, 0.5);
}
const burnt = (): { lit: boolean } => ({ lit: false });
/** What of the small one is what: his fur dun, that he stands out on the great one's brow; what burns, burns. */
export const smallOne = (piece: string): { r?: Ramp7; lit?: boolean } | null => (piece === 'tail' || piece === 'hand' || piece === 'finger' ? pieceOf('tail') : piece === 'crown' ? { r: GREEN } : piece === 'eye' ? { lit: false } : /teeth|mouth|whisker|brow/.test(piece) ? null : piece === 'chest' ? { r: COATS[3] } : piece === 'nose' ? pieceOf('nose') : { r: COATS[2] });
const GREEN: Ramp7 = ['#143024', '#1f4c34', '#357548', '#55a05e', '#86c97e', '#c0eea8', '#f4ffe4'];
const burns = (piece: string): { r?: Ramp7; lit?: boolean } | null => (piece === 'eye' || piece === 'word' ? { lit: false } : pieceOf(piece));
/** The low red of his own mouth and eyes on what is about them: `glow`, how strong. */
export function litIn(c: Skin, P: FightPose | null, at: V3, yaw: number, glow: number): void {
  if (!P) return;
  const w = (p: V3): V3 => add(at, about(p, Z, yaw));
  const h = headFrame(P);
  if (glow > 0) c.glow(w(add(mouthOf(P), [-10, 0, 0])), 52, [120, 22, 16], glow);
  for (const sd of [1, -1]) c.glow(w(h(27, sd * 26, 13)), 22, [110, 40, 40], 0.9);
}

// --- his poses ---
const TAIL: V3[] = [[-78, 0, 34], [-100, 6, 14], [-116, 26, 7], [-118, 54, 5], [-102, 78, 4]];
/** ON ALL FOURS, mid-step: his scuttle. */
export const PROWL: FightPose = { hips: [-44, 0, 52], chest: [10, 0, 60], head: [54, 0, 80], nod: 15, jaw: 24, wide: 1, arms: [[[22, 38, 30], [48, 38, 8]], [[14, -40, 30], [24, -40, 8]]], claws: 1.35, feet: [[-22, 38, 0], [-44, -38, 0]], tail: TAIL };
/** THE BITE, hung over you: up off his hind legs, his jaws let down as wide as they go, both hands out to the edges of what he will strike. */
export const HANGS: FightPose = { hips: [-40, 0, 50], chest: [8, 0, 118], head: [62, 0, 154], nod: 17, jaw: 60, wide: 1.45, arms: [[[52, 62, 140], [98, 82, 160]], [[-4, -68, 94], [38, -98, 80]]], claws: 1.7, feet: [[2, 40, 0], [-14, -42, 0]], tail: [[-72, 0, 26], [-96, -4, 12], [-118, -18, 7], [-134, -42, 5], [-132, -66, 4]] };
/** STOLEN WORDS: sat up, his throat swollen rat by rat, the word caught between his teeth. */
export const SITS: FightPose = { hips: [-30, 0, 38], chest: [-18, 0, 100], head: [24, 0, 142], nod: -4, jaw: 48, wide: 1.15, arms: [[[2, 58, 92], [26, 76, 114]], [[2, -58, 84], [26, -78, 100]]], claws: 1.5, feet: [[24, 40, 0], [24, -42, 0]], swell: [{ at: [14, 0, 56], r: 30 }, { at: [22, 0, 102], r: 30 }], tail: [[-60, 0, 18], [-86, 6, 9], [-108, 24, 7], [-120, 50, 5], [-116, 76, 4]] };
/** UNKNOT, swollen: the moment before there is no giant (its burst is this one flung apart). */
export const SWOLLEN: FightPose = { ...SITS, jaw: 60, nod: -16, swell: [{ at: [-4, 0, 58], r: 46 }, { at: [4, 0, 104], r: 34 }] };
/** HEAPING UP AGAIN, feet first: `z` how high he is there. */
export const heaped = (z: number): FightPose => ({ ...SITS, swell: [], jaw: 0, upTo: z });
/** HIS BALL's half height; how he lies in it. */
export const BALL_R = 58;
/** THE ROLL: he has fallen together into a ball of rats, his plait wound round it, his face going over with it; `spin` degrees round. */
export function ballInto(c: Skin, at: V3, yaw: number, spin: number): void {
  const place = (b: Bit[]): Bit[] => placedBits(b, at, yaw);
  const M: V3 = [0, 0, BALL_R];
  const R = BALL_R - 5;
  // (a point on his near side: `a` degrees round, `k` of the way out)
  const side = (a: number, k: number): V3 => { const t = (a - spin) * RAD; return add(M, [Math.cos(t) * R * k, -R * Math.sqrt(1 - k * k) * 1.02 - 5, Math.sin(t) * R * k]); };
  cover(c, [{ id: 91, a: [0, -10, BALL_R], b: [0, 10, BALL_R], ra: R, rb: R, s: 1.8, big: 1.6, tone: 1.02, lit: 0.26, roll: true, spin }, { head: true, id: 92, a: side(152, 0.6), b: side(108, 0.52), ra: 25, rb: 23, s: 1.35, big: 1.1, tone: 1.45, lit: 0 }, { head: true, id: 93, a: side(92, 0.52), b: side(18, 0.78), ra: 19, rb: 10, s: 1.15, big: 1.1, tone: 1.5, lit: 0 }], at, yaw, {});
  // (his head tucked down his own near side, his snout after it, his eye and his ear and his long teeth: he is curled up, not gone)
  const O: V3 = [0, -1, 0];
  const ball = (id: string, p: V3, ax: [V3, V3, V3], skin: Ramp): Bit => ({ part: id, piece: 'eye', shape: { k: 'ball', c: p, ax, skin } });
  const eyeAt = add(side(96, 0.56), [0, -20, 0]);
  c.bits(place([ball('bs', eyeAt, [[13, 0, 0], [0, 5, 0], [0, 0, 11]], PIT), ball('be', add(eyeAt, mul(O, 4)), [[7, 0, 0], [0, 6, 0], [0, 0, 7]], [FLAME[2], FLAME[2], FLAME[3], FLAME[3], FLAME[4]])]), burns);
  const ear = add(side(150, 0.74), [0, -30, 0]);
  c.bits(place([ball('bear', ear, [[18, 0, 0], [0, 4, 0], [0, 0, 18]], ['#1c1216', '#2a1a1f', '#38242a', '#462e34', '#54383e'])]), burns);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; const d: V3 = [Math.cos(a), 0, Math.sin(a)]; laid(c, at, yaw, { c: add(ear, mul(d, 18)), f: [-d[2], 0, d[0]], u: d, s: 0.72, coat: COATS[1], lie: { n: norm([d[0], -1, d[2]]), k: 0.5 }, tail: [], ears: false, eye: false, ao: 0.4 }); }
  const tip = add(side(8, 0.88), [0, -3, 0]);
  c.bits(place([ball('bn', tip, [[6, 0, 0], [0, 7, 0], [0, 0, 6]], ['#5a3640', '#7c4e58', '#a86c74', '#cc9090', '#e8b4ae']), ...[0, 1].map((i): Bit => ({ part: `bt${i}`, piece: 'tooth', shape: { k: 'rod', a: add(side(12 - i * 8, 0.72), [0, -8, 0]), b: add(side(-16 - i * 12, 0.42), [0, -12, 0]), ra: 4.4, rb: 1.8, ramp: BONE } }))]), burns);
  // (a point on it: `a` degrees round from its front going over the top backward, `y` to its left, `k` out)
  const on = (a: number, y: number, k = 1): V3 => { const w = Math.sqrt(Math.max(0, 1 - (y / R) ** 2)); const t = (a - spin) * RAD; return add(M, [Math.cos(t) * R * w * k, y * k, Math.sin(t) * R * w * k]); };
  const T: V3[] = Array.from({ length: 15 }, (_, i) => on(i * 23, -6 + i * 2.4, 1.1));
  c.bits(place(rope('bplait', T, 11, 4, 5, 6)));
}
/** THE WORD he has stolen, caught shining between his teeth: the enemy's fire, torn tongues of it, its heart white. */
export function wordInto(c: Skin, P: FightPose, yaw: number, big = 1, now = 0): void {
  const m = mouthOf(P);
  const bits: Bit[] = [];
  const ball = (id: string, p: V3, r: number, sk: Ramp): void => { bits.push({ part: id, piece: 'word', shape: { k: 'ball', c: p, ax: [[r, 0, 0], [0, r, 0], [0, 0, r]], skin: sk } }); };
  ball('w0', m, 11 * big, [FLAME[3], FLAME[3], FLAME[4], '#fff6d8', '#fffdf4']);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + now * 5;
    const o: V3 = norm([-0.5 + 0.5 * hash(i, 1, 55), Math.cos(a), Math.sin(a) + 0.35]);
    const l = (15 + 13 * hash(i, 2 + Math.floor(now * 15), 55)) * big;
    const bend: V3 = add(add(m, mul(o, l * 0.62)), [0, 0, 3]);
    bits.push({ part: `wt${i}`, piece: 'word', shape: { k: 'rod', a: add(m, mul(o, 6 * big)), b: bend, ra: 5.5 * big, rb: 3.4 * big, ramp: [FLAME[2], FLAME[2], FLAME[3], FLAME[3], FLAME[4]] } });
    bits.push({ part: `wt${i}`, piece: 'word', shape: { k: 'rod', a: bend, b: add(add(m, mul(o, l)), [-3, 0, 9]), ra: 3.4, rb: 0.6, ramp: [FLAME[1], FLAME[1], FLAME[2], FLAME[2], FLAME[3]] } });
  }
  c.bits(placedBits(bits, [0, 0, 0], yaw), burnt);
}
/** THE STRIKE'S OWN TEARS: what his claws and his long teeth pull through the air from one pose to the next: thin torn streaks along the blow, ivory, a dim pink at their edge; gone in a frame or two. */
export function tearsInto(c: Skin, from: FightPose, mid: FightPose, to: FightPose, at: V3, yaw: number): void {
  const tips = (P: FightPose): V3[] => {
    const h = headFrame(P);
    const l: V3[] = [];
    for (const [, hd] of P.arms) for (let k = 0; k < 4; k++) l.push(add(hd, [22, (k - 1.5) * 10 * P.claws, -2]));
    for (const sd of [1, -1]) l.push(h(77, sd * 6, -36));
    return l;
  };
  const [A, M, B] = [tips(from), tips(mid), tips(to)];
  const EDGE: Ramp7 = ['#6a2a4c'], CORE: Ramp7 = ['#f4e4c4'], TIP: Ramp7 = ['#fffaea'];
  const toEye = about(EYE, Z, -yaw);
  A.forEach((a, i) => {
    const g = (q: number): V3 => add(add(mul(a, (1 - q) * (1 - q)), mul(M[i], 2 * q * (1 - q))), mul(B[i], q * q));
    let q = 0.12 + 0.2 * hash(i, 1, 71);
    for (let k = 0; q < 1 && k < 9; k++) {
      const e = Math.min(1, q + 0.09 + 0.17 * hash(i, k, 72));
      const w = (0.4 + 1.1 * ((q + e) / 2)) * (i >= 8 ? 1.3 : 1);
      const j = mul([hash(i, k, 73) - 0.5, hash(i, k, 74) - 0.5, hash(i, k, 75) - 0.5], 3.4);
      const [p, r] = [add(g(q), j), add(g(e), j)].map((v) => about(v, Z, yaw)).map((v) => add(at, v));
      if (p[2] > 2 && r[2] > 2) {
        c.rod(add(p, mul(toEye, -2)), add(r, mul(toEye, -2)), w * 0.6, w * 1.5, EDGE, false, 0, 4);
        c.rod(p, r, w * 0.2, w * 0.72, q > 0.6 ? TIP : CORE, false, 0, 4);
      }
      q = e + 0.03 + 0.1 * hash(i, k, 76);
    }
  });
}
