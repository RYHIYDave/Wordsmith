// THE KING AS HIS ENTRANCE SHOWS HIM: ONE ENORMOUS RAT MADE OF RATS (docs/audit/2026-12-23/ratking). Reared on his haunches, his forelegs
// up, claws of twisted tails; a long snout bent down over you, a mouth of drain bones; round ears, whiskers of tails; the great plait his
// tail. His own rats (art/rat_king.ts ratBits) lie along him as fur lies: big ones on his outline, their heads out against the dark, small
// dark ones within; about one in four with its eyes lit. AND THE KNOT he comes out of the wall as. Nothing of the game imports this file.
// Lengths the world's (39.19 to a tile), x before him, y to his left, z up.
import type { Ramp } from './kit';
import { hash } from './kit';
import { FLAME } from './mkit';
import { CORD, SKIN } from './rat_king';
import type { Bit } from './new_mobs3';
import type { V3 } from './skeleton';
import { Comp, RAD, about, add, cross, dot, lerp, lerpV, mul, norm, placedBits, sub } from './ratking_parts';
import { EYE, ratAt, ratSolids } from './ratking_knot';

/** A part of him: from `a` to `b`, so thick at each, his fur lying from a to b; `s` how big its rats are; `big` how much bigger on his outline. */
export interface Part { id: number; a: V3; b: V3; ra: number; rb: number; s: number; big: number; gap?: number; flat?: number; lit?: number; tone?: number; bare?: boolean }

const COAT: Ramp = ['#0d0b10', '#151218', '#1e1a1f', '#2a2528', '#383134'];
const BONE: Ramp = ['#4a4438', '#7a705c', '#a89c80', '#d0c4a4', '#f0e6cc'];
const TAILS: Ramp[] = [['#3a2a30', '#5a4248', '#7c5e60', '#a07e78', '#c49e94'], ['#33262c', '#503a42', '#70545a', '#906e6e', '#b08c84'], SKIN];
const LIGHT: V3 = norm([0.05, -0.55, 0.84]);

/** Where a point is on a part: 0 on its middle line, 1 at its skin. */
function deep(P: Part, p: V3): number {
  const ab = sub(P.b, P.a);
  const L = dot(ab, ab) || 1;
  const q = Math.max(0, Math.min(1, dot(sub(p, P.a), ab) / L));
  const d = sub(p, lerpV(P.a, P.b, q));
  return Math.hypot(...d) / lerp(P.ra, P.rb, q);
}
/** His coat under the rats: dark fur, hair by hair, so that what no rat covers is dark. */
function under(P0: Part, k: number): Bit[] {
  const P = { ...P0, ra: P0.ra * k, rb: P0.rb * k };
  return [{ part: `u${P.id}`, piece: 'coat', shape: { k: 'rod', a: P.a, b: P.b, ra: P.ra * 0.8, rb: P.rb * 0.8, ramp: COAT } },
    { part: `u${P.id}`, piece: 'coat', shape: { k: 'ball', c: P.a, ax: [[P.ra * 0.8, 0, 0], [0, P.ra * 0.8, 0], [0, 0, P.ra * 0.8]], skin: COAT } },
    { part: `u${P.id}`, piece: 'coat', shape: { k: 'ball', c: P.b, ax: [[P.rb * 0.8, 0, 0], [0, P.rb * 0.8, 0], [0, 0, P.rb * 0.8]], skin: COAT } }];
}
/** THE RATS ON HIM. `turn`: what he is turned by as he is set down (so that his outline is the eye's). */
export function cover(c: Comp, parts: Part[], place: (b: Bit[]) => Bit[], eye: V3, o: { dark?: number; keep?: number } = {}): number {
  let n = 0;
  for (const P of parts) {
    c.add(place(under(P, 0.35 + 0.65 * (o.keep ?? 1))));
    if (P.bare) continue;
    const ax = norm(sub(P.b, P.a));
    const e1 = norm(cross(ax, Math.abs(ax[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1]));
    const e2 = cross(ax, e1);
    const L = Math.hypot(...sub(P.b, P.a));
    const gap = P.gap ?? 8.2 * P.s;
    const rows = Math.max(1, Math.round((L + (P.ra + P.rb) * 1.1) / (gap * 1.15)));
    for (let r = 0; r <= rows; r++) {
      // (from over its one end to over its other: round caps at both)
      const run = lerp(-P.ra * 0.92, L + P.rb * 0.92, r / rows);
      const q = Math.max(0, Math.min(1, run / (L || 1)));
      const R = lerp(P.ra, P.rb, q);
      const past = run < 0 ? run / P.ra : run > L ? (run - L) / P.rb : 0;
      const w = Math.sqrt(Math.max(0.02, 1 - past * past));
      const many = Math.max(3, Math.round((2 * Math.PI * R * w) / gap));
      for (let i = 0; i < many; i++) {
        const id = P.id * 1000 + r * 50 + i;
        const a = ((i + (r % 2) * 0.5 + 0.3 * (hash(id, 1, 40) - 0.5)) / many) * Math.PI * 2;
        const nrm = norm(add(add(mul(e1, Math.cos(a) * w), mul(e2, Math.sin(a) * w)), mul(ax, past)));
        const facing = dot(nrm, eye);
        if (facing < -0.32) continue;
        const on = add(lerpV(P.a, P.b, q), mul(nrm, R));
        if (on[2] < 1.5 || parts.some((M) => M !== P && deep(M, on) < 0.93)) continue;
        const rim = Math.abs(facing) < 0.42;
        const s = P.s * (rim ? P.big * (0.9 + 0.2 * hash(id, 2, 40)) : 0.85 + 0.25 * hash(id, 2, 40));
        if (rim && hash(id, 3, 40) < 0.28) continue;
        // (`keep`: how many of them are still on him, the rest run off)
        if (hash(id, 13, 40) > (o.keep ?? 1)) continue;
        // (along him as fur lies; on his outline its head and shoulders lifted out of him)
        const out = rim ? 0.75 + 0.35 * hash(id, 4, 40) : 0.12;
        const f = norm(add(add(mul(ax, 1), mul(nrm, out)), mul(cross(ax, nrm), 0.7 * (hash(id, 5, 40) - 0.5))));
        let p = add(on, mul(nrm, rim ? -1.2 * s : -1.6 * s));
        if (p[2] < 3.8 * s) p = [p[0], p[1], 3.8 * s];
        const awake = rim ? hash(id, 6, 40) < 0.34 : hash(id, 6, 40) < (P.lit ?? 0.2);
        const rat = ratAt(p, f, nrm, { s, look: awake ? add(eye, [0, 0, 0.1]) : add(f, mul(nrm, 0.2)), gape: rim && awake ? 0.95 : awake ? 0.5 : 0.05, claw: rim && hash(id, 7, 40) < 0.6, tailTo: add(p, add(mul(f, -11 * s), mul(nrm, rim ? 1.5 * s : -1 * s))), bow: mul(nrm, 1.2 * s), seed: id % 19 });
        // (his own light and shade: his big shape, lit from the upper left; what is within him darker than his outline)
        const k = 0.33 + 0.66 * Math.max(0, Math.min(1, 0.3 + 0.75 * dot(nrm, LIGHT))) + (rim ? 0.24 : 0);
        const kt = k * (P.tone ?? 1);
        c.add(place(ratSolids(rat, `${id}`, 1, { eyes: false })), { shade: Math.min(1.25, kt) * (o.dark ?? 1) });
        if (awake) c.add(place(ratSolids(rat, `${id}`, 1, { body: false })));
        n++;
      }
    }
  }
  return n;
}
/** A rope of tails through points, thinning; `n` of them wound round one another. */
export function rope(id: string, pts: V3[], r0: number, r1: number, n: number, turns: number): Bit[] {
  const at = (q: number): V3 => {
    const x = Math.min(0.99999, Math.max(0, q)) * (pts.length - 1);
    const i = Math.floor(x), k = x - i;
    const g = (j: number): V3 => pts[Math.max(0, Math.min(pts.length - 1, j))];
    const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    return [0, 1, 2].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * k + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * k * k + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * k * k * k)) as unknown as V3;
  };
  const N = 9 * (pts.length - 1);
  const bits: Bit[] = [];
  for (let j = 0; j < n; j++) {
    const p = (i: number): V3 => {
      const q = i / N;
      const w = norm(sub(at(Math.min(1, q + 0.02)), at(Math.max(0, q - 0.02))));
      const a = norm(cross(w, Math.abs(w[2]) > 0.8 ? [0, 1, 0] : [0, 0, 1]));
      const b = cross(w, a);
      const t = q * turns * Math.PI * 2 + (j * Math.PI * 2) / n;
      const r = n === 1 ? 0 : lerp(r0, r1, q) * 0.55;
      return add(at(q), add(mul(a, Math.cos(t) * r), mul(b, Math.sin(t) * r)));
    };
    const th = (i: number): number => lerp(r0, r1, i / N) * (n === 1 ? 1 : 0.55);
    for (let i = 0; i < N; i++) bits.push({ part: `${id}${j}`, piece: 'tail', shape: { k: 'rod', a: p(i), b: p(i + 1), ra: th(i) * (i % 2 ? 1 : 0.9), rb: th(i + 1) * (i % 2 ? 1 : 0.9), ramp: TAILS[j % 3] } });
  }
  return bits;
}

/** HOW HE STANDS: where each piece of him is. */
export interface GiantPose {
  hips: V3; chest: V3; head: V3;
  /** His head bent down (degrees); his mouth open (degrees). */
  nod: number; jaw: number;
  /** His elbows and hands, left and right; how far his claws are spread. */
  arms: [[V3, V3], [V3, V3]]; claws: number;
  feet: [V3, V3];
  tail: V3[];
}
export const REARED: GiantPose = {
  hips: [-28, 0, 38], chest: [-4, 0, 96], head: [54, 0, 132], nod: 12, jaw: 42,
  arms: [[[34, 42, 74], [80, 44, 76]], [[20, -52, 66], [62, -66, 74]]], claws: 1.25,
  feet: [[22, 40, 0], [26, -42, 0]],
  // (back to the hole in the wall he came out of)
  tail: [[-56, 0, 18], [-82, 14, 10], [-104, 40, 9], [-117, 68, 10], [-124, 86, 16]],
};
/** Its head's own lines, and a point of it. */
export function headFrame(P: GiantPose): (x: number, y: number, z: number) => V3 {
  const f: V3 = [Math.cos(P.nod * RAD), 0, -Math.sin(P.nod * RAD)];
  const u: V3 = [Math.sin(P.nod * RAD), 0, Math.cos(P.nod * RAD)];
  return (x, y, z) => add(P.head, add(add(mul(f, x), [0, y, 0]), mul(u, z)));
}
/** Where the small one stands on him: his brow, between his ears. */
export const browOf = (P: GiantPose): V3 => headFrame(P)(2, 0, 25);

/** WHAT LIGHTS HIM: his eyes and the skulls of his teeth, a low red on the fur about them; `k` how strong. */
export function giantLights(P: GiantPose, at: V3, yaw: number, k: number): { p: V3; r: number; c: V3; k: number }[] {
  const h = headFrame(P);
  const w = (p: V3): V3 => add(at, about(p, [0, 0, 1], yaw));
  const RED: V3 = [205, 34, 46];
  return [
    { p: w(h(28, -40, 14)), r: 78, c: RED, k: 0.66 * k }, { p: w(h(28, 34, 20)), r: 56, c: RED, k: 0.5 * k },
    { p: w(h(50, -26, -30)), r: 74, c: RED, k: 0.6 * k }, { p: w(add(P.chest, [48, -34, -22])), r: 84, c: RED, k: 0.42 * k },
  ];
}
/** THE KING, painted into `c`, set down at `at`, turned `yaw`. */
export function giantInto(c: Comp, P: GiantPose, at: V3, yaw: number, keep = 1): number {
  const place = (b: Bit[]): Bit[] => placedBits(b, at, yaw);
  const eye = about(EYE, [0, 0, 1], -yaw);
  const h = headFrame(P);
  const parts: Part[] = [];
  const part = (a: V3, b: V3, ra: number, rb: number, s: number, big: number, more: Partial<Part> = {}): void => { parts.push({ id: parts.length + 1, a, b, ra, rb, s, big, ...more }); };
  const mid = lerpV(P.hips, P.chest, 0.5);
  part(P.hips, mid, 36, 35, 1.75, 1.5, { tone: 0.68 });
  part(mid, P.chest, 35, 28, 1.75, 1.45, { tone: 0.72 });
  part(P.chest, h(-14, 0, -4), 26, 20, 1.6, 1.35, { tone: 0.72 });
  for (const sd of [1, -1]) {
    const F = P.feet[sd === 1 ? 0 : 1];
    const knee: V3 = [F[0] - 10, F[1] + sd * 2, F[2] + 36];
    const tone = sd === 1 ? 0.5 : 1.05;
    part(add(P.hips, [2, sd * 26, -4]), knee, 26, 17, 1.6, 1.4, { tone });
    part([F[0] - 26, F[1], F[2] + 9], [F[0] + 14, F[1] + sd * 3, F[2] + 7], 9, 8, 1.2, 1.2, { tone });
  }
  // (his head: broad between the ears, long before the eyes, his nose; his jaw let down; the lightest of him, its fur lying smooth)
  const H = { tone: 1.4, lit: 0.05 };
  part(h(-12, 0, 0), h(12, 0, 1), 26, 24, 1.35, 1.1, H);
  part(h(16, 0, -1), h(78, 0, -8), 20, 9, 1.15, 1.1, H);
  const j = P.jaw * RAD;
  const jaw = (x: number, z = 0, y = 0): V3 => h(8 + x * Math.cos(j) + z * Math.sin(j), y, -15 - x * Math.sin(j) + z * Math.cos(j));
  part(jaw(2), jaw(54), 11, 6, 1.05, 1.1, { tone: 1.35, lit: 0 });
  P.arms.forEach(([el, hd], i) => {
    const sd = i === 0 ? 1 : -1;
    const tone = sd === 1 ? 0.6 : 1.25;
    part(add(P.chest, [4, sd * 22, -8]), el, 16, 11, 1.35, 1.25, { tone, lit: 0.1 });
    part(el, hd, 11, 8, 1.15, 1.2, { tone, lit: 0.1 });
  });
  const n = cover(c, parts, place, eye, { keep });
  if (keep < 0.75) return n;
  const put = (bits: Bit[], shade = 1): void => c.add(place(bits), { shade });
  // --- his feet's and his hands' claws: tails wound to points ---
  P.arms.forEach(([el, hd], i) => {
    const sd = i === 0 ? 1 : -1;
    const w = norm(sub(hd, el));
    for (let k = 0; k < 4; k++) {
      const y = (k - 1.5) * 6.4 * P.claws;
      const root = add(hd, [w[0] * 4, y * 0.7, w[2] * 4]);
      const o: V3 = norm([1, y * 0.055, 0.5 - 0.1 * k]);
      put(rope(`cl${i}${k}`, [root, add(root, mul(o, 13)), add(root, add(mul(o, 23), [2, 0, -5])), add(root, add(mul(o, 28), [2, 0, -17]))], 4.0, 0.7, 2, 1.6));
    }
    void sd;
  });
  P.feet.forEach((F, i) => { for (let k = 0; k < 4; k++) put(rope(`ft${i}${k}`, [[F[0] + 16, F[1] + (k - 1.5) * 6, 8], [F[0] + 28, F[1] + (k - 1.5) * 8.4, 7], [F[0] + 38, F[1] + (k - 1.5) * 9.6, 1.6]], 3.6, 0.8, 2, 1.2)); });
  // --- his ears: tails wound in a flat coil, rats lying round the edge ---
  for (const sd of [1, -1]) {
    const e = h(-16, sd * 30, 32);
    const ef = norm(add(mul(eye, 0.75), sub(h(1, sd * 0.2, 0), h(0, 0, 0))));
    const eu0 = sub(h(-3, sd * 9, 20), h(0, 0, 0));
    const eu = norm(sub(eu0, mul(ef, dot(eu0, ef))));
    const ew = norm(cross(ef, eu));
    const R = 21;
    const coil: Bit[] = [{ part: `ear${sd}`, piece: 'ear', shape: { k: 'ball', c: add(e, mul(ef, -2)), ax: [mul(ef, 3), mul(ew, R), mul(eu, R)], skin: COAT } }];
    const at2 = (t: number): V3 => { const r = R * 0.8 * (1 - t); const a = t * Math.PI * 6.5; return add(add(e, mul(ef, 2)), add(mul(ew, Math.cos(a) * r), mul(eu, Math.sin(a) * r))); };
    for (let i = 0; i < 60; i++) coil.push({ part: `coil${sd}`, piece: 'tail', shape: { k: 'rod', a: at2(i / 60), b: at2((i + 1) / 60), ra: 2.9, rb: 2.9, ramp: TAILS[i % 2] } });
    put(coil, sd === 1 ? 0.75 : 1.1);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const d = add(mul(ew, Math.cos(a)), mul(eu, Math.sin(a)));
      const t = add(mul(ew, -Math.sin(a)), mul(eu, Math.cos(a)));
      if (dot(d, eu) < -0.6) continue;
      const s = 1.35;
      const p = add(e, mul(d, R));
      put(ratSolids(ratAt(p, add(t, mul(d, 0.12)), d, { s, tailTo: add(p, mul(t, -12)), gape: 0.05, seed: i }), `er${sd}${i}`, 1, { eyes: false }), 0.8);
    }
  }
  // --- his eyes: a hollow, and in it a crowd of eyes ---
  for (const sd of [1, -1]) {
    const e = h(20, sd * 18, 9);
    const o = norm(sub(e, h(14, 0, 0)));
    const a = norm(cross(o, [0, 0, 1]));
    const b = cross(a, o);
    put([{ part: `sock${sd}`, piece: 'eye', shape: { k: 'ball', c: e, ax: [mul(o, 6), mul(a, 11), mul(b, 9.5)], skin: ['#040206', '#060308', '#0a040c', '#10060f', '#180814'] } }]);
    for (let i = 0; i < 9; i++) {
      const w = i === 0 ? 0 : i * 0.785;
      const r = i === 0 ? 5 : 1.8;
      const p = add(add(e, mul(o, i === 0 ? 4 : 4.4)), add(mul(a, Math.cos(w) * (i ? 7.6 : 0)), mul(b, Math.sin(w) * (i ? 6.4 : 0))));
      put([{ part: `ey${sd}${i}`, piece: 'eye', shape: { k: 'ball', c: p, ax: [[r, 0, 0], [0, r, 0], [0, 0, r]], skin: i === 0 ? [FLAME[1], FLAME[2], FLAME[2], FLAME[3], FLAME[4]] : [FLAME[1], FLAME[1], FLAME[1], FLAME[2], FLAME[2]] } }]);
    }
    // (his brow: two rats lying over it, slanting in)
    const s = 1.5;
    const br = add(e, add(mul(o, 2), mul(b, 10)));
    put(ratSolids(ratAt(br, sub(h(40, sd * 5, 8), h(18, sd * 24, 22)), b, { s, tailTo: add(br, [-16, sd * 8, 4]), gape: 0.05, seed: 3 }), `br${sd}`, 1, { eyes: false }), 0.9);
  }
  // --- his nose; the dark of his mouth; his teeth out of the drain: long bones before, small skulls along his jaws ---
  put([{ part: 'nose', piece: 'nose', shape: { k: 'ball', c: h(89, 0, -7), ax: [[6, 0, 0], [0, 7.5, 0], [0, 0, 6]], skin: TAILS[0] } }]);
  const gum = lerpV(h(40, 0, -16), jaw(26, 6), 0.5);
  put([{ part: 'maw', piece: 'maw', shape: { k: 'rod', a: h(16, 0, -14), b: gum, ra: 12, rb: 9, ramp: ['#120408', '#1c060c', '#280a12', '#360e18', '#461220'] } }]);
  put(rope('tongue', [jaw(6, 8), jaw(24, 12), jaw(44, 8), jaw(56, 1)], 5, 1.4, 3, 1.5));
  for (const sd of [1, -1]) {
    const T0 = h(82, sd * 3.6, -14);
    put([{ part: `in${sd}`, piece: 'tooth', shape: { k: 'rod', a: T0, b: add(T0, sub(h(-3, 0, -19), h(0, 0, 0))), ra: 3.4, rb: 1.6, ramp: BONE } }, { part: `in${sd}`, piece: 'tooth', shape: { k: 'ball', c: T0, ax: [[4.4, 0, 0], [0, 3.8, 0], [0, 0, 3.6]], skin: BONE } }]);
    for (let k = 0; k < 4; k++) {
      const x = 30 + k * 12;
      const y = sd * lerp(17, 8, k / 3);
      const p = h(x, y, -14 - 1.2 * (3 - k));
      skull(put, `sk${sd}${k}`, p, sub(h(0, sd * 1, 0.05), h(0, 0, 0)), 6);
      const q = jaw(10 + k * 9, 8, sd * lerp(10, 5, k / 3));
      put([{ part: `lo${sd}${k}`, piece: 'tooth', shape: { k: 'rod', a: q, b: add(q, sub(jaw(1, 10), jaw(0, 0))), ra: 2.4, rb: 0.6, ramp: BONE } }]);
    }
    // (whiskers of tails)
    for (let k = 0; k < 3; k++) {
      const r = h(74, sd * 9, -8 - k * 3);
      put(rope(`wh${sd}${k}`, [r, add(r, [-2, sd * 24, 14 - k * 12]), add(r, [-14, sd * 48, 16 - k * 22]), add(r, [-32, sd * 66, 6 - k * 26])], 2.1, 0.6, 1, 0));
    }
  }
  // --- his tail: the great plait, bound with the Order's cord ---
  put(rope('plait', P.tail, 15, 5, 5, 2.4));
  for (const q of [1, 2]) {
    const p = P.tail[q];
    const w = norm(sub(P.tail[q + 1], P.tail[q - 1]));
    const a = norm(cross(w, [0, 0, 1])), b = cross(w, a);
    const R = lerp(15, 5, q / 4) * 1.12;
    put(Array.from({ length: 42 }, (_, i): Bit => { const m = (i % 3) - 1, t = Math.floor(i / 3); const g = (z: number): V3 => add(add(p, mul(w, m * 2.6)), add(mul(a, Math.cos((z / 14) * Math.PI * 2) * R), mul(b, Math.sin((z / 14) * Math.PI * 2) * R))); return { part: `co${q}${m}`, piece: 'cord', shape: { k: 'rod', a: g(t), b: g(t + 1), ra: 1.5, rb: 1.5, ramp: CORD } }; }));
  }
  return n;
}
/** A little skull out of the drain, looking `way`. */
function skull(put: (b: Bit[]) => void, id: string, p: V3, way: V3, r: number): void {
  const f = norm(way);
  const l = norm(cross([0, 0, 1], f));
  const u = cross(f, l);
  put([{ part: id, piece: 'skull', shape: { k: 'ball', c: p, ax: [mul(f, r), mul(l, r * 0.95), mul(u, r)], skin: (v, t) => ((Math.hypot(Math.abs(v[1]) - 0.42, v[2] - 0.05) < 0.3 && v[0] > 0) || (Math.abs(v[1]) < 0.12 && Math.abs(v[2] + 0.4) < 0.14 && v[0] > 0) ? '#140c10' : BONE[t]) } },
    { part: id, piece: 'skull', shape: { k: 'rod', a: add(p, add(mul(f, r * 0.3), mul(u, -r * 0.8))), b: add(p, add(mul(f, r * 0.3), mul(u, -r * 1.45))), ra: r * 0.55, rb: r * 0.4, ramp: BONE } }]);
}

/** Where the front of the knot's back is, `k` of the way out: what rides him rides there. */
export const crestAt = (k0: number): V3 => { const k = k0 * k0 * (3 - 2 * k0); return [lerp(40, 146, k), lerp(-22, -34, k), lerp(66, 146, k)]; };
/** THE KNOT coming: out of the arch and up, thick as the hole and then thicker, a crest of big rats leading. `k`: how far out he is, 0 to 1. */
export function knotInto(c: Comp, k: number): number {
  const e = (a: number, b: number): number => { const v = Math.max(0, Math.min(1, (k - a) / (b - a))); return v * v * (3 - 2 * v); };
  const go = e(0, 1);
  const neck: Part = { id: 51, a: [-30, 0, 34], b: [lerp(-10, 44, go), 0, lerp(34, 48, go)], ra: 34, rb: lerp(34, 40, go), s: 1.6, big: 1.4 };
  const body: Part = { id: 52, a: neck.b, b: [lerp(8, 104, go), 0, lerp(36, 88, go)], ra: lerp(34, 46, go), rb: lerp(32, 54, go), s: 1.7, big: 1.55 };
  const crest: Part = { id: 53, a: body.b, b: [lerp(14, 150, go), lerp(0, -14, go), lerp(36, 96, go)], ra: lerp(30, 46, go), rb: lerp(26, 26, go), s: 1.8, big: 1.6, lit: 0.34 };
  return cover(c, [neck, body, crest], (b) => b, EYE);
}
/** Rats flung out ahead of the knot, on the ends of their tails, each a clear shape against the dark. */
export function leapers(c: Comp, k = 1): void {
  const L: [V3, V3, number][] = [[[206, -30, 92], [1, -0.35, 0.15], 1], [[158, 62, 122], [0.8, 0.8, 0.4], 2], [[124, -92, 62], [0.5, -1, 0.2], 3], [[186, 26, 34], [1, 0.25, -0.3], 4], [[112, 10, 168], [0.5, -0.2, 0.9], 5]];
  for (const [p1, w, i] of L) {
    const p = lerpV([60, p1[1] * 0.3, 60], p1, k);
    c.add(ratSolids(ratAt(p, w, [0, 0, 1], { s: 2.7, look: [1, -0.5, 0], gape: 1, claw: true, tailTo: [lerp(110, p[0], 0.25), p[1] * 0.35, lerp(88, p[2], 0.3)], bow: [0, 0, 7], seed: i }), `L${i}`));
  }
}
/** One of the rats too many, running along `w`, `u` round its stride (0 to 1). */
export function runner(w: V3, u: number): Bit[] {
  const s = 2.05;
  const l: V3 = [-w[1], w[0], 0];
  const c: V3 = [0, 0, 4.4 * s + 1.4 * Math.abs(Math.sin(u * 2 * Math.PI))];
  const foot = (fx: number, fy: number, ph: number): V3 => { const q = (u + ph) % 1; const k = q < 0.5 ? lerp(3, -3, q * 2) : lerp(-3, 3, (q - 0.5) * 2); return add(add(mul(w, (fx + k) * s), mul(l, fy * s)), [0, 0, q < 0.5 ? 0 : 5 * Math.sin((q - 0.5) * 2 * Math.PI)]); };
  return ratSolids(ratAt(c, w, [0, 0, 1], { s, gape: 0.3, tailTo: add(c, add(mul(w, -16 * s), [0, 0, -3])), feet: [foot(4, 2.6, 0), foot(4, -2.6, 0.5), foot(-3, 3, 0.5), foot(-3, -3, 0)], seed: 4 }), 'run');
}
