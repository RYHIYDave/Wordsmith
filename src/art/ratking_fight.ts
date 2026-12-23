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
import { Comp, about, add, cross, dot, lerp, lerpV, mul, norm, placedBits, sub, RAD } from './ratking_parts';
import { EYE, ratAt, ratSolids } from './ratking_knot';
import { rope } from './ratking_giant';
import type { GiantPose, Part } from './ratking_giant';
import * as H from './ratking_herald';

const COAT: Ramp = ['#0d0b10', '#151218', '#1e1a1f', '#2a2528', '#383134'];
const BONE: Ramp = ['#5a5244', '#94886e', '#c4b898', '#e8deBE', '#fffaea'].map((c) => c.toLowerCase()) as unknown as Ramp;
const PIT: Ramp = ['#040206', '#060308', '#0a040c', '#10060f', '#180814'];
const MAW: Ramp = ['#1a0409', '#2c070f', '#420c18', '#5e1222', '#7c1a2c'];
/** The hall's light, from over the screen's upper left (a way in the world, he turned however he is). */
const HALL: V3 = norm([0, -0.55, 0.84]);
const Z: V3 = [0, 0, 1];
/** How far his burst throws the furthest of him: the ring it strikes (4.3 tiles). */
export const FAR = 172;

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
interface FightPart extends Part { roll?: boolean; spin?: number; head?: boolean; rest?: FightPart }

/** THE RATS ON HIM, as art/ratking_giant.ts lays them, lit by the hall. */
function cover(c: Comp, parts: FightPart[], place: (b: Bit[]) => Bit[], yaw: number, P0: { upTo?: number; burst?: { from: V3; k: number; fall?: number; dive?: number; far?: number }; keep?: number; keepHead?: number }, late: FightPart[][] = []): void {
  const eye = about(EYE, Z, -yaw);
  const light = about(HALL, Z, -yaw);
  for (const P of parts) {
    if (P.ra < 1) continue;
    const kept = P.head ? P0.keepHead ?? P0.keep ?? 1 : P0.keep ?? 1;
    // (the same part a beat and two beats ago: a third of his fur is still there)
    const was = late.map((L) => L.find((q) => q.id === P.id) ?? P);
    if (!P0.burst && kept > 0.2) {
      const top = P0.upTo ?? Infinity;
      const lo = Math.min(P.a[2], P.b[2]);
      if (lo > top) continue;
      // (his dark under-coat, no higher than he is)
      const U = 0.82 * (0.3 + 0.7 * kept);
      const cut = (p: V3, q: V3): V3 => (p[2] <= top - 34 || p[2] <= q[2] ? p : lerpV(q, p, Math.max(0, Math.min(1, (top - 34 - q[2]) / (p[2] - q[2])))));
      const a = cut(P.a, P.b), b = cut(P.b, P.a);
      const ball = (at: V3, r: number): Bit => ({ part: `u${P.id}`, piece: 'coat', shape: { k: 'ball', c: at, ax: [[r, 0, 0], [0, r, 0], [0, 0, r]], skin: COAT } });
      if (P.id === 30) c.add(place([ball([-2, 0, P.ra * 0.62], P.ra * 0.6)]));
      else c.add(place([{ part: `u${P.id}`, piece: 'coat', shape: { k: 'rod', a, b, ra: P.ra * U, rb: P.rb * U, ramp: COAT } }, ball(a, P.ra * U), ball(b, P.rb * U)]));
    }
    const ax = norm(sub(P.b, P.a));
    const e1 = norm(cross(ax, Math.abs(ax[2]) > 0.9 ? [0, 1, 0] : Z));
    const e2 = cross(ax, e1);
    const L = Math.hypot(...sub(P.b, P.a));
    const gap = P.gap ?? 8.2 * P.s;
    // (as many rats on it whatever he does: counted off him as he stands)
    const R0 = P.rest ?? P;
    const L0 = Math.hypot(...sub(R0.b, R0.a));
    const rows = Math.max(1, Math.round((L0 + (R0.ra + R0.rb) * 1.1) / (gap * 1.15)));
    for (let r = 0; r <= rows; r++) {
      const run0 = lerp(-R0.ra * 0.92, L0 + R0.rb * 0.92, r / rows);
      const many = Math.max(3, Math.round((2 * Math.PI * lerp(R0.ra, R0.rb, Math.max(0, Math.min(1, run0 / (L0 || 1)))) * Math.sqrt(Math.max(0.02, 1 - (run0 < 0 ? run0 / R0.ra : run0 > L0 ? (run0 - L0) / R0.rb : 0) ** 2))) / gap));
      const run = lerp(-P.ra * 0.92, L + P.rb * 0.92, r / rows);
      const q = Math.max(0, Math.min(1, run / (L || 1)));
      const R = lerp(P.ra, P.rb, q);
      const past = run < 0 ? run / P.ra : run > L ? (run - L) / P.rb : 0;
      const w = Math.sqrt(Math.max(0.02, 1 - past * past));
      for (let i = 0; i < many; i++) {
        const id = P.id * 1000 + r * 50 + i;
        const a = ((i + (r % 2) * 0.5 + 0.3 * (hash(id, 1, 40) - 0.5)) / many) * Math.PI * 2 + (P.spin ?? 0) * RAD;
        const nrm = norm(add(add(mul(e1, Math.cos(a) * w), mul(e2, Math.sin(a) * w)), mul(ax, past)));
        const facing = dot(nrm, eye);
        if (facing < -0.32 && !P0.burst) continue;
        let on = add(lerpV(P.a, P.b, q), mul(nrm, R));
        const beat = hash(id, 21, 40);
        if (hash(id, 13, 40) > kept) continue;
        if (on[2] < 1.5 || parts.some((M) => M !== P && deep(M, on) < 0.93)) continue;
        if (was.length && beat > 0.45) { const W = was[beat > 0.78 ? Math.min(1, was.length - 1) : 0]; on = add(lerpV(W.a, W.b, q), mul(nrm, lerp(W.ra, W.rb, q))); if (on[2] < 1.5) on = [on[0], on[1], 1.5]; }
        if (on[2] > (P0.upTo ?? Infinity) + 16 * (hash(id, 14, 40) - 0.5)) continue;
        const rim = Math.abs(facing) < 0.42;
        const s = P.s * (rim ? P.big * (0.9 + 0.2 * hash(id, 2, 40)) : 0.85 + 0.25 * hash(id, 2, 40));
        if (rim && hash(id, 3, 40) < 0.28) continue;
        const out = rim ? 0.75 + 0.35 * hash(id, 4, 40) : 0.12;
        const along = P.roll ? norm(cross(ax, nrm)) : ax;
        let f = norm(add(add(along, mul(nrm, out)), mul(cross(along, nrm), 0.7 * (hash(id, 5, 40) - 0.5))));
        let p = add(on, mul(nrm, rim ? -1.2 * s : -1.6 * s));
        let up = nrm;
        let tail = add(p, add(mul(f, -11 * s), mul(nrm, rim ? 1.5 * s : -s)));
        const B = P0.burst;
        if (B) {
          // (flung out from the middle of him, each its own way, head first; one in three left out: gaps between them)
          if (hash(id, 15, 40) < 0.6) continue;
          // (half of him pours down over whoever stands there, half goes up and out)
          const dives = hash(id, 22, 40) < 0.5;
          const o: V3 = [on[0] - B.from[0], on[1] - B.from[1], (on[2] - B.from[2]) * (dives ? 0.5 : 1)];
          const l0 = Math.hypot(...o) || 1;
          const far = Math.min(B.far ?? FAR, Math.max(34, Math.min(74, l0)) * B.k * (0.55 + 0.8 * hash(id, 16, 40))) / l0;
          p = add(B.from, mul(o, far));
          p = [p[0], p[1], p[2] * (1 - ((dives ? B.dive : B.fall) ?? 0))];
          if (P.s < 1.3 && hash(id, 19, 40) < 0.6) continue;
          f = norm(add(norm(o), [0.5 * (hash(id, 17, 40) - 0.5), 0.5 * (hash(id, 18, 40) - 0.5), 0.1]));
          up = Z;
        }
        if (p[2] < 3.8 * s) p = [p[0], p[1], 3.8 * s];
        if (B) tail = add(p, mul(f, -15 * s));
        const awake = B ? hash(id, 6, 40) < 0.7 : rim ? hash(id, 6, 40) < 0.34 : hash(id, 6, 40) < (P.lit ?? 0.2);
        const rat = ratAt(p, f, up, { s: B ? Math.max(1.7, s) * (0.85 + 0.5 * hash(id, 20, 40)) : s, look: awake && !B ? add(eye, [0, 0, 0.1]) : add(f, mul(up, 0.2)), gape: B ? 0.9 : rim && awake ? 0.95 : awake ? 0.5 : 0.05, claw: !!B || (rim && hash(id, 7, 40) < 0.6), tailTo: tail, bow: mul(up, 1.2 * s), seed: id % 19 });
        const k = 0.4 + 0.72 * Math.max(0, Math.min(1, 0.28 + 0.78 * dot(nrm, light))) + (rim ? 0.2 : 0);
        c.add(place(ratSolids(rat, `${id}`, 1, { eyes: false })), { shade: Math.min(1.45, k * (P.tone ?? 1)) });
        if (awake) c.add(place(ratSolids(rat, `${id}`, 1, { body: false })));
      }
    }
  }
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
  return lerpV(h(66, 0, -12), h(8 + 54 * Math.cos(j), 0, -15 - 54 * Math.sin(j)), 0.5);
}

/** The pieces of him in a pose, each with a number of its own that it keeps whatever he does. */
function partsOf(P: FightPose): FightPart[] {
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
    part(n, add(P.hips, [2, sd * 26, -4]), [F[0] - 8, F[1] + sd * 2, F[2] + 36], 27, 17, 1.6, 1.4, { tone: 1.06 });
    part(n + 1, [F[0] - 26, F[1], F[2] + 9], [F[0] + 14, F[1] + sd * 3, F[2] + 7], 9, 8, 1.2, 1.2, { tone: 1.06 });
  }
  // (his head the lightest of him, its fur lying smooth)
  const HD = { tone: 1.22, lit: 0, head: true };
  // (narrow as he stands; broad as he opens on you)
  const cheek = lerp(14, 21, Math.max(0, Math.min(1, ((P.wide ?? 1) - 1) / 0.4)));
  part(8, h(-12, 0, 0), h(12, 0, 1), 25, 22, 1.35, 1.1, HD);
  for (const sd of [1, -1]) part(sd === 1 ? 9 : 10, h(-6, sd * 12, -2), h(40, sd * 10, -6), cheek, cheek * 0.67, 1.3, 1.1, HD);
  part(11, h(16, 0, -1), h(84, 0, -8), 20, 9, 1.15, 1.1, HD);
  const jaw = jawOf(P, h);
  part(12, jaw(2), jaw(56), 12, 7, 1.05, 1.1, { ...HD, tone: 1.16 });
  for (const sd of [1, -1]) part(sd === 1 ? 13 : 14, jaw(0, 0, sd * 14), jaw(44, 0, sd * 8), 10, 6, 1.05, 1.1, { ...HD, tone: 1.16 });
  P.arms.forEach(([el, hd], i) => {
    const sd = i === 0 ? 1 : -1;
    part(15 + i * 2, add(P.chest, [4, sd * 22, -8]), el, 17, 12, 1.35, 1.25, { tone: 1.12, lit: 0.1 });
    part(16 + i * 2, el, hd, 12, 8.5, 1.15, 1.2, { tone: 1.2, lit: 0.1 });
  });
  (P.swell ?? []).forEach((S, i) => { if (S.r > 1) part(20 + i, add(S.at, [0, 0, -2]), add(S.at, [0, 0, 2]), S.r, S.r, 1.6, 1.4, { tone: 1.2, lit: 0.4 }); });
  if ((P.mound ?? 0) > 1) part(30, [-14, 0, 2], [10, 0, 4], P.mound!, P.mound! * 0.96, 1.7, 1.5, { tone: 1.1, lit: 0.45 });
  return parts;
}
const jawOf = (P: FightPose, h: (x: number, y: number, z: number) => V3) => {
  const j = P.jaw * RAD;
  return (x: number, z = 0, y = 0): V3 => h(8 + x * Math.cos(j) + z * Math.sin(j), y, -15 - x * Math.sin(j) + z * Math.cos(j));
};
let REST: Map<number, FightPart> | null = null;
/** THE KING, painted into `c`, standing at `at`, turned `yaw`; `late`: his poses a beat and two beats ago (his fur runs after him). */
export function kingInto(c: Comp, P: FightPose, at: V3, yaw: number, late: FightPose[] = []): void {
  const place = (b: Bit[]): Bit[] => placedBits(b, at, yaw);
  const eye = about(EYE, Z, -yaw);
  const h = headFrame(P);
  const W = P.wide ?? 1;
  const top = P.upTo ?? Infinity;
  const jaw = jawOf(P, h);
  REST ??= new Map(partsOf(PROWL).map((q) => [q.id, q]));
  const parts = partsOf(P).map((q) => (q.id < 20 ? { ...q, rest: REST!.get(q.id) } : { ...q, rest: { ...q, ra: 34, rb: 34 } }));
  cover(c, parts, place, yaw, P, late.map(partsOf));
  if (P.burst) return;
  const put = (bits: Bit[], shade = 1): void => c.add(place(bits), { shade });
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
    const n0 = dot(ef, eye) > 0;
    put([{ part: `ear${sd}`, piece: 'ear', shape: { k: 'ball', c: e, ax: [mul(ef, 3), mul(ew, R), mul(eu, R)], skin: ['#1c1216', '#2a1a1f', '#38242a', '#462e34', '#54383e'] } },
      ...(n0 ? [0, 1, 2, 3].map((i): Bit => ({ part: `vein${sd}`, piece: 'tail', shape: { k: 'rod', a: add(e, add(mul(ef, 3), mul(eu, -R * 0.7))), b: add(e, add(mul(ef, 3.4), add(mul(eu, R * 0.62), mul(ew, (i - 1.5) * 8)))), ra: 1.7, rb: 0.8, ramp: SKIN } })) : [])]);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const d = add(mul(ew, Math.cos(a)), mul(eu, Math.sin(a)));
      const t = add(mul(ew, -Math.sin(a)), mul(eu, Math.cos(a)));
      if (dot(d, eu) < -0.6) continue;
      const s = 1.05;
      const p = add(e, mul(d, R));
      put(ratSolids(ratAt(p, add(t, mul(d, 0.12)), d, { s, tailTo: add(p, mul(t, -12)), gape: 0.05, seed: i }), `er${sd}${i}`, 1, { eyes: false }), 1.15);
    }
  }
  // --- his eyes: a dark hollow, one great burning eye in it and the crowd of small ones round it; his brow slanting over ---
  for (const sd of [1, -1]) {
    const e = h(20, (sd * 17) / Math.sqrt(W), 11);
    const o = norm(sub(e, h(12, 0, 2)));
    const a = norm(cross(o, Z));
    const b = cross(a, o);
    put([{ part: `sock${sd}`, piece: 'eye', shape: { k: 'ball', c: e, ax: [mul(o, 6), mul(a, 13), mul(b, 10.5)], skin: PIT } }]);
    for (let i = 0; i < 9; i++) {
      const w = i * 0.785;
      const r = i === 0 ? 6.6 : 1.7;
      const p = add(add(e, mul(o, i === 0 ? 3.4 : 4.4)), add(mul(a, Math.cos(w) * (i ? 9.8 : 0)), mul(b, Math.sin(w) * (i ? 7.8 : 0))));
      put([{ part: `ey${sd}${i}`, piece: 'eye', shape: { k: 'ball', c: p, ax: [[r, 0, 0], [0, r, 0], [0, 0, r]], skin: i === 0 ? [FLAME[2], FLAME[2], FLAME[3], FLAME[3], FLAME[4]] : [FLAME[1], FLAME[1], FLAME[2], FLAME[2], FLAME[2]] } }]);
    }
    const br = add(e, add(mul(o, 3), mul(b, 10)));
    put(ratSolids(ratAt(br, sub(h(40, sd * 4, 6), h(16, sd * 24, 24)), b, { s: 1.6, tailTo: add(br, [-16, sd * 8, 4]), gape: 0.05, seed: 3 }), `br${sd}`, 1, { eyes: false }), 1.05);
  }
  // --- his nose, the red of his mouth, the tongue of tails, and his teeth: two long bones above, two below, short ones along his jaws ---
  put([{ part: 'nose', piece: 'nose', shape: { k: 'ball', c: h(96, 0, -7), ax: [[6.5, 0, 0], [0, 8, 0], [0, 0, 6.5]], skin: ['#5a3640', '#7c4e58', '#a86c74', '#cc9090', '#e8b4ae'] } }]);
  if (P.jaw > 9) {
    const gum = lerpV(h(46, 0, -14), jaw(34, 5), 0.5);
    const r = Math.min(15, 5 + P.jaw * 0.2);
    put([{ part: 'maw', piece: 'maw', shape: { k: 'rod', a: h(14, 0, -14), b: gum, ra: 12, rb: r, ramp: MAW } }, ...(true ? [1, -1].map((sd): Bit => ({ part: 'maw', piece: 'maw', shape: { k: 'rod', a: h(12, sd * 8, -14), b: lerpV(h(40, sd * 9, -14), jaw(28, 5, sd * 9), 0.5), ra: 11, rb: r * 0.85, ramp: MAW } })) : [])], 1.1);
    put(rope('tongue', [jaw(6, 8), jaw(26, 13), jaw(48, 9), jaw(62, 1)], 6, 1.6, 3, 1.5), 1.1);
  }
  for (const sd of [1, -1]) {
    const T0 = h(89, (sd * 4.4) / W, -13);
    put([{ part: `in${sd}`, piece: 'tooth', shape: { k: 'rod', a: T0, b: add(T0, sub(h(-6, 0, -30), h(0, 0, 0))), ra: 4.2, rb: 2, ramp: BONE } }]);
    const U0 = jaw(56, 5, (sd * 3.4) / W);
    put([{ part: `dn${sd}`, piece: 'tooth', shape: { k: 'rod', a: U0, b: add(U0, sub(jaw(4, 20), jaw(0, 0))), ra: 3.4, rb: 1.6, ramp: BONE } }]);
    for (let k = 0; k < 4; k++) {
      const p = h(28 + k * 12, sd * lerp(17, 9, k / 3), -13);
      put([{ part: `up${sd}${k}`, piece: 'tooth', shape: { k: 'rod', a: p, b: add(p, sub(h(1, 0, -12), h(0, 0, 0))), ra: 3.4, rb: 0.7, ramp: BONE } }]);
      const q = jaw(12 + k * 10, 6, sd * lerp(12, 6, k / 3));
      put([{ part: `lo${sd}${k}`, piece: 'tooth', shape: { k: 'rod', a: q, b: add(q, sub(jaw(1, 12), jaw(0, 0))), ra: 3, rb: 0.7, ramp: BONE } }]);
    }
    for (let k = 0; k < 3; k++) {
      const r = h(79, (sd * 9) / W, -5 - k * 2);
      put(rope(`wh${sd}${k}`, [r, add(r, [-5, sd * 17, 13 - k * 6]), add(r, [-18, sd * 31, 18 - k * 11]), add(r, [-34, sd * 40, 15 - k * 13])], 1.5, 0.5, 1, 0));
    }
  }
}
/** THE SMALL ONE with the crown, on his brow (or wherever he is just then). */
export function riderInto(c: Comp, at: V3, yaw: number, P: H.HeraldPose = H.CROWNED, turn = 0): void {
  c.add(placedBits(H.heraldBits(P), at, yaw, H.HERALD_S, (v) => about(v, [0, 1, 0], turn)), { shade: 0.92 });
}
/** The hall's light on him and the low red of his own eyes and mouth: `glow`, how strong. */
export function litIn(c: Comp, P: FightPose | null, at: V3, yaw: number, glow: number, own?: number): void {
  const w = (p: V3): V3 => add(at, about(p, Z, yaw));
  const h = P && headFrame(P);
  const pts = P && h && glow > 0 ? [{ p: w(add(mouthOf(P), [0, 0, 0])), r: 62, c: [226, 60, 52] as V3, k: 0.55 * glow }, { p: w(h(30, 34, 14)), r: 34, c: [205, 34, 46] as V3, k: 0.45 * glow }, { p: w(h(30, -34, 14)), r: 34, c: [205, 34, 46] as V3, k: 0.45 * glow }] : [];
  c.light({ points: pts, edge: { c: [120, 130, 158], w: 3.2, k: 0.62 }, lift: 1.25, own });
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
export function ballInto(c: Comp, at: V3, yaw: number, spin: number): void {
  const place = (b: Bit[]): Bit[] => placedBits(b, at, yaw);
  const M: V3 = [0, 0, BALL_R];
  const R = BALL_R - 5;
  // (a point on his near side: `a` degrees round, `k` of the way out)
  const side = (a: number, k: number): V3 => { const t = (a - spin) * RAD; return add(M, [Math.cos(t) * R * k, -R * Math.sqrt(1 - k * k) * 1.02 - 5, Math.sin(t) * R * k]); };
  cover(c, [{ id: 91, a: [0, -10, BALL_R], b: [0, 10, BALL_R], ra: R, rb: R, s: 1.8, big: 1.6, tone: 1.02, lit: 0.26, roll: true, spin }, { id: 92, a: side(152, 0.6), b: side(108, 0.52), ra: 25, rb: 23, s: 1.35, big: 1.1, tone: 1.45, lit: 0 }, { id: 93, a: side(92, 0.52), b: side(18, 0.78), ra: 19, rb: 10, s: 1.15, big: 1.1, tone: 1.5, lit: 0 }], place, yaw, {});
  // (his head tucked down his own near side, his snout after it, his eye and his ear and his long teeth: he is curled up, not gone)
  const O: V3 = [0, -1, 0];
  const ball = (id: string, p: V3, ax: [V3, V3, V3], skin: Ramp): Bit => ({ part: id, piece: 'eye', shape: { k: 'ball', c: p, ax, skin } });
  const eyeAt = add(side(96, 0.56), [0, -20, 0]);
  c.add(place([ball('bs', eyeAt, [[13, 0, 0], [0, 5, 0], [0, 0, 11]], PIT), ball('be', add(eyeAt, mul(O, 4)), [[7, 0, 0], [0, 6, 0], [0, 0, 7]], [FLAME[2], FLAME[2], FLAME[3], FLAME[3], FLAME[4]])]));
  const ear = add(side(150, 0.74), [0, -30, 0]);
  c.add(place([ball('bear', ear, [[18, 0, 0], [0, 4, 0], [0, 0, 18]], ['#1c1216', '#2a1a1f', '#38242a', '#462e34', '#54383e'])]));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const d: V3 = [Math.cos(a), 0, Math.sin(a)]; const p = add(ear, mul(d, 18)); c.add(place(ratSolids(ratAt(p, [-d[2], 0, d[0]], d, { s: 1.35, tailTo: add(p, [12 * d[2], 0, -12 * d[0]]), gape: 0.05, seed: i }), `ber${i}`, 1, { eyes: false })), { shade: 1.1 }); }
  const tip = add(side(8, 0.88), [0, -3, 0]);
  c.add(place([ball('bn', tip, [[6, 0, 0], [0, 7, 0], [0, 0, 6]], ['#5a3640', '#7c4e58', '#a86c74', '#cc9090', '#e8b4ae']), ...[0, 1].map((i): Bit => ({ part: `bt${i}`, piece: 'tooth', shape: { k: 'rod', a: add(side(12 - i * 8, 0.72), [0, -8, 0]), b: add(side(-16 - i * 12, 0.42), [0, -12, 0]), ra: 4.4, rb: 1.8, ramp: BONE } }))]));
  // (a point on it: `a` degrees round from its front going over the top backward, `y` to its left, `k` out)
  const on = (a: number, y: number, k = 1): V3 => { const w = Math.sqrt(Math.max(0, 1 - (y / R) ** 2)); const t = (a - spin) * RAD; return add(M, [Math.cos(t) * R * w * k, y * k, Math.sin(t) * R * w * k]); };
  const T: V3[] = Array.from({ length: 15 }, (_, i) => on(i * 23, -6 + i * 2.4, 1.1));
  c.add(place(rope('bplait', T, 11, 4, 5, 6)), { shade: 1 });
}
/** THE WORD he has stolen, caught shining between his teeth: the enemy's fire, torn tongues of it, its heart white. */
export function wordInto(c: Comp, P: FightPose, yaw: number, big = 1, now = 0): void {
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
  c.add(placedBits(bits, [0, 0, 0], yaw), { shade: 1 });
}
/** One rat running along `w` (a way on the floor), `u` round its stride; `s` how big. */
export function runner(w: V3, u: number, s: number, seed: number, leap = 0): Bit[] {
  const l: V3 = [-w[1], w[0], 0];
  const c: V3 = [0, 0, 4.4 * s + 1.4 * Math.abs(Math.sin(u * 2 * Math.PI)) + leap];
  const foot = (fx: number, fy: number, ph: number): V3 => { const q = (u + ph) % 1; const k = q < 0.5 ? lerp(3, -3, q * 2) : lerp(-3, 3, (q - 0.5) * 2); return add(add(mul(w, (fx + k) * s), mul(l, fy * s)), [0, 0, leap + (q < 0.5 ? 0 : 5 * Math.sin((q - 0.5) * 2 * Math.PI))]); };
  return ratSolids(ratAt(c, add(w, [0, 0, leap ? 0.25 : 0]), Z, { s, gape: 0.7, tailTo: add(c, add(mul(w, -13 * s), add(mul(l, (seed % 5 - 2) * 3 * s), [0, 0, leap ? 6 : -3]))), feet: [foot(4, 2.6, 0), foot(4, -2.6, 0.5), foot(-3, 3, 0.5), foot(-3, -3, 0)], seed }), 'run');
}
/** One rat going up the heap, its forefeet reaching: at `p` of him, he turned `yaw`. */
export function climber(p: V3, yaw: number, s: number, seed: number): Bit[] {
  const f = norm([0.7 * (hash(seed, 1, 60) - 0.5), 0.9 * (hash(seed, 2, 60) - 0.5), 1]);
  return placedBits(ratSolids(ratAt(p, f, [1, 0, 0.1], { s, gape: 0.6, claw: true, tailTo: add(p, mul(f, -15 * s)), seed: seed % 19 }), `cb${seed}`), [0, 0, 0], yaw);
}
/** THE STRIKE'S OWN TEARS: what his claws and his long teeth pull through the air from one pose to the next: torn, three tones, gone in a frame or two. */
export function tearsInto(c: Comp, from: FightPose, mid: FightPose, to: FightPose, at: V3, yaw: number): void {
  const bits: Bit[] = [];
  const tips = (P: FightPose): V3[] => {
    const h = headFrame(P);
    const l: V3[] = [];
    for (const [, hd] of P.arms) for (let k = 0; k < 4; k++) l.push(add(hd, [22, (k - 1.5) * 9 * P.claws, -2]));
    for (const sd of [1, -1]) l.push(h(84, sd * 6, -32));
    return l;
  };
  const [A, M, B] = [tips(from), tips(mid), tips(to)];
  A.forEach((a, i) => {
    const g = (q: number): V3 => add(add(mul(a, (1 - q) * (1 - q)), mul(M[i], 2 * q * (1 - q))), mul(B[i], q * q));
    // (rags of it, each its own length and thickness, thrown a little out of the way; the oldest dark)
    const N = 11;
    for (let k = 3; k < N; k++) {
      if (hash(i, k, 71) < 0.34) continue;
      const w = (0.5 + 0.5 * (k / N)) * (i >= 8 ? 6 : 4.6) * (0.4 + 1.0 * hash(i, k, 72));
      const j = (n: number): V3 => mul([hash(i, k, n) - 0.5, hash(i, k, n + 1) - 0.5, hash(i, k, n + 2) - 0.5], 9);
      const p = add(g(k / N), j(73)), q = add(g((k + 0.55 + 0.9 * hash(i, k, 79)) / N), j(76));
      if (p[2] < 3 || q[2] < 3) continue;
      const R: Ramp = k / N > 0.8 ? [FLAME[2], FLAME[2], FLAME[3], FLAME[3], FLAME[4]] : k / N > 0.5 ? [FLAME[1], FLAME[1], FLAME[2], FLAME[2], FLAME[3]] : ['#2a0a22', '#4a0e36', FLAME[0], FLAME[0], FLAME[1]];
      bits.push({ part: `tr${i}`, piece: 'tear', shape: { k: 'rod', a: p, b: q, ra: w * 0.35, rb: w, ramp: R } });
    }
  });
  c.add(placedBits(bits, at, yaw), { soft: true });
}
