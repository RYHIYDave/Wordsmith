// WHAT HANGS AND FLIES FROM HIS HAND (the talent BORROWED ARMS, gladiator_borrowed.ts): one line of the crowd's chain or net, a real one: it has weight, it lags behind the hand, lies down on the floor, goes round his
// legs and not through them, and the heavy end leads when it is thrown. In a blow it is drawn to where the blow wants it (`want`, so strongly as `pull` says); let go of, it flies on by itself.
// Thirty pictures a second, eight small steps in each; the same every time it is asked.
import { GF_BODY as B } from './gladiator_bones';
import type { GfPosed } from './gladiator_bones';
import { add, cross, dot, heading, len, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';

/** Something round it cannot go through: from a to b, so thick at each. */
export type Rod = readonly [a: V3, b: V3, ra: number, rb: number];
const up: V3 = [0, 0, 1];
/** His body as rods, for what lies against it. `hand`: the one that has it (its own forearm is left out). */
export function rodsOf(p: GfPosed, hand: 'L' | 'R'): Rod[] {
  const s = p.s, [wide] = [B.waistHalf + 1.5], R: Rod[] = [[s.hipL, s.kneeL, B.legR[0] + 1.6, B.legR[1] + 1.4], [s.kneeL, s.ankleL, B.legR[1] + 1.4, B.legR[2] + 1], [s.hipR, s.kneeR, B.legR[0] + 1.6, B.legR[1] + 1.4], [s.kneeR, s.ankleR, B.legR[1] + 1.4, B.legR[2] + 1],
    [s.ankleL, s.toeL, 2.6, 2.4], [s.ankleR, s.toeR, 2.6, 2.4], [add(s.pelvis, mul(s.hips[2], -1)), s.ribs, wide + 1, wide + 1.6], [s.ribs, add(s.neck, mul(s.upper[2], -4)), 9, 8.6], [s.neck, add(s.head, mul(s.face[2], 3)), 7, 8]];
  // (his trunk is broader than deep: two more rods, one each side of its middle)
  for (const g of [1, -1]) R.push([add(s.pelvis, mul(s.hips[1], g * 2.6)), add(s.ribs, mul(s.chest[1], g * 3)), 5.2, 6.6], [add(s.ribs, mul(s.chest[1], g * 3)), add(s.neck, add(mul(s.upper[2], -4), mul(s.upper[1], g * 5))), 6.8, 5.4]);
  if (hand === 'R') R.push([s.shoulderL, s.elbowL, 5, 4.4], [s.elbowL, s.handL, 4.2, 3.6]); else R.push([s.shoulderR, s.elbowR, 5, 4.4], [s.elbowR, s.handR, 4.2, 3.6]);
  return R;
}
/** `q`, pushed out of whatever it is in (`r`: how thick it is itself). */
export function pushed(q: V3, R: readonly Rod[], r: number, shield: GfPosed['shield'], low: number): V3 {
  let c = q;
  for (const [a, b, ra, rb] of R) { const ab = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(c, a), ab) / (dot(ab, ab) || 1))), o = lerp3(a, b, t), d = sub(c, o), l = len(d), w = ra + (rb - ra) * t + r; if (l < w) c = add(o, mul(l > 0.01 ? mul(d, 1 / l) : up, w)); }
  if (shield) { const d = sub(c, shield.c), h = dot(d, shield.n), f = sub(d, mul(shield.n, h)); if (len(f) < shield.r + 1 && Math.abs(h) < 2.6 + r) c = add(c, mul(shield.n, (h >= 0 ? 1 : -1) * (2.6 + r) - h)); }
  return c[2] < low ? [c[0], c[1], low] : c;
}
export interface Rope {
  /** Pictures it is asked for: 0 .. n. */ n: number;
  /** In how many pieces, how thick, how thick its end. */ parts: number; r: number; end: number; /** how much heavier the end is than a piece */ heavy: number;
  /** Him, at any moment; and the hand it hangs from. */ him: (f: number) => GfPosed; hand: 'L' | 'R';
  /** How long it is now; the way it leaves the hand (only so far as `stiff`, 0 to 1). */ long: (f: number) => number;
  /** Where the blow wants it, and how much it gets its way: 0 .. 1 (a picture). */ want: (f: number, hand: V3) => readonly V3[] | null; pull: (f: number) => number;
  /** So much of its speed is left after a picture. */ air?: number;
}
const LAID = new WeakMap<Rope, V3[][]>();
/** The line at each picture, from the hand to its end. */
export function rope(o: Rope): V3[][] {
  const have = LAID.get(o); if (have) return have;
  const SUB = 8, N = o.parts, handAt = (p: GfPosed): V3 => (o.hand === 'R' ? p.s.handR : p.s.handL), air = (o.air ?? 0.95) ** (1 / SUB), g = -0.436 / (SUB * SUB), m = Array.from({ length: N + 1 }, (_, i) => (i === 0 ? 0 : i === N ? 1 / o.heavy : 1));
  let p = o.him(0), h = handAt(p), x: V3[] = (o.want(0, h) ?? Array.from({ length: N + 1 }, (_, i): V3 => [h[0], h[1], h[2] - (o.long(0) * i) / N])).map((v) => [...v] as unknown as V3), was = x.map((v) => v);
  const out: V3[][] = [];
  const settle = o.pull(0) < 1 ? 40 : 0;
  for (let j = -settle * SUB; j <= o.n * SUB; j++) {
    const f = Math.max(0, j / SUB); if (j > -settle * SUB && j >= 0) p = o.him(f); h = handAt(p);
    const R = rodsOf(p, o.hand), L = o.long(f) / N, k = o.pull(f), want = k > 0 ? o.want(f, h) : null, ks = 1 - (1 - k) ** (1 / SUB * 2);
    const now = x; x = x.map((v, i): V3 => { if (!i) return h; const lay = v[2] < (i === N ? o.end : o.r) + 0.4 ? 0.93 : 1, d = sub(v, was[i]), q: V3 = [v[0] + d[0] * air * lay, v[1] + d[1] * air * lay, v[2] + d[2] * air + g]; return want ? lerp3(q, want[i], k >= 1 ? 1 : ks) : q; }); was = now;
    for (let it = 0; it < 26; it++) {
      for (let i = 0; i < N; i++) { const d = sub(x[i + 1], x[i]), l = len(d) || 1e-6, w = m[i] + m[i + 1]; if (!w) continue; const c = mul(d, (l - L) / l / w); x[i] = add(x[i], mul(c, m[i])); x[i + 1] = sub(x[i + 1], mul(c, m[i + 1])); }
      // (links do not fold onto each other: what is two apart stays so far apart at least)
      for (let i = 0; i + 2 <= N; i++) { const d = sub(x[i + 2], x[i]), l = len(d) || 1e-6, least = L * 1.05; if (l < least) { const w = m[i] + m[i + 2], c = mul(d, (l - least) / l / w); x[i] = add(x[i], mul(c, m[i])); x[i + 2] = sub(x[i + 2], mul(c, m[i + 2])); } }
      if (it % 3 === 2 || it > 22) for (let i = 1; i <= N; i++) x[i] = pushed(x[i], i < 2 ? [] : R, i === N ? o.end : o.r, i < 2 ? null : p.shield, i === N ? o.end : o.r);
    }
    if (j >= 0 && j % SUB === 0) out.push(x.map((v) => v));
  }
  LAID.set(o, out); return out;
}
/** A whip as a blow wants it: each piece looks where the hand looked `late` pictures ago (more, the further out it is): [degrees to his left, up]. */
export function whip(hand: V3, parts: number, long: number, late: number, look: (f: number) => readonly [number, number], f: number, low = 1.8, bow = 0.9): V3[] {
  const line: V3[] = [hand];
  for (let i = 1; i <= parts; i++) { const [az, el] = look(f - late * ((i - 0.5) / parts) ** bow), d = heading(az, el), q = line[i - 1]; const z = Math.max(i === parts ? low * 2 : low, q[2] + (d[2] * long) / parts); line.push([q[0] + (d[0] * long) / parts, q[1] + (d[1] * long) / parts, z]); }
  return line;
}
/** Its last pieces laid round somebody at `post` (so thick): from where it comes, `turns` round and down. `way` 1: round to his left. */
export function wound(hand: V3, post: V3, r: number, turns: number, parts: number, long: number, way: 1 | -1, sag = 0, fall = -5): V3[] {
  const d = Math.hypot(post[0] - hand[0], post[1] - hand[1]), az = Math.atan2(post[1] - hand[1], post[0] - hand[0]), off = Math.asin(Math.min(1, r / d)), tl = Math.sqrt(Math.max(1, d * d - r * r)), a = az - way * off, touch: V3 = [hand[0] + Math.cos(a) * tl, hand[1] + Math.sin(a) * tl, post[2]], g0 = Math.atan2(touch[1] - post[1], touch[0] - post[0]), straight = len(sub(touch, hand)), N = 160, fine: V3[] = [];
  for (let i = 0; i <= N; i++) { const u = i / N; fine.push([hand[0] + (touch[0] - hand[0]) * u, hand[1] + (touch[1] - hand[1]) * u, hand[2] + (touch[2] - hand[2]) * u - sag * 4 * u * (1 - u)]); }
  const rest = Math.max(0, long - straight), round = Math.min(turns * 2 * Math.PI, rest / r), M = 120; for (let i = 1; i <= M; i++) { const g = g0 + way * round * (i / M); fine.push([post[0] + Math.cos(g) * r, post[1] + Math.sin(g) * r, post[2] + (fall * round * i) / M / (2 * Math.PI)]); }
  const over = rest - round * r; if (over > 0.1) { const g = g0 + way * round, t: V3 = [-Math.sin(g) * way, Math.cos(g) * way, -0.5], e = fine[fine.length - 1]; fine.push(add(e, mul(norm(t), over))); }
  const at: number[] = [0]; for (let i = 1; i < fine.length; i++) at.push(at[i - 1] + len(sub(fine[i], fine[i - 1]))); const all = at[at.length - 1];
  return Array.from({ length: parts + 1 }, (_, i) => { const w = (i / parts) * all; let j = 0; while (j < at.length - 2 && at[j + 1] < w) j++; return lerp3(fine[j], fine[j + 1], Math.min(1, (w - at[j]) / (at[j + 1] - at[j] || 1))); });
}
void cross;
