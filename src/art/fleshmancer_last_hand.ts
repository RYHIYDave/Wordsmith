// THE LAST OF THE FLESHMANCER: HIS GREAT HAND (godot/scripts/flesh_onearm_end.gd). His arm has come apart, his robe is down; the hand stands. The skull on his staff flares up, and its fire runs along the
// hand's own stitches: it was the staff that drove the flesh, all along. The hand comes for the hero, on its fingers; rears up on its heel, five fingers spread over him, and there it stops, shaking. The fire
// goes out: the flesh slides off it, from the finger ends down; the bare bones of a giant hand stand there, still reaching; and come down in a heap.
// Everything of it hangs on the same joints (`Hold`): its skin (art/fleshmancer_hand.ts, as on his arm), its stitches, its bones. Lengths are his: x the way it goes, y to its left, z up; the place of each
// picture is where the hand began that step (`STEP`: how far one takes it). Painted by tools/flesh_last_hand.ts.
import type { Solid7 } from './anew_solid';
import { ramp7, ring } from './anew_solid';
import { boneOf, clamp, mixn, turn } from './fleshmancer_anew';
import { stitch } from './fleshmancer_fight';
import type { PropStuffs } from './fleshmancer_fight';
import { fleshLimb, fleshOf } from './fleshmancer_flesh';
import { back, fleshFinger, sewnOn } from './fleshmancer_hand';
import { hash } from './kit';
import { add, cross, dot, lerp3, mul, norm, reach, sub } from './skeleton';
import type { V3 } from './skeleton';

const at = (p: V3, ...a: (V3 | number)[]): V3 => { let q = p; for (let i = 0; i < a.length; i += 2) q = add(q, mul(a[i] as V3, a[i + 1] as number)); return q; };
const UP: V3 = [0, 0, 1], LONG = [0.96, 1.08, 1.03, 0.84], THICK = [0.17, 0.178, 0.172, 0.152, 0.185];
const smooth = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
/** A value told at a few moments; between them evenly eased (`!`: it comes in fast and stops dead). */
const told = (K: readonly (readonly [number, number, string?])[], t: number): number => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const [t0, a] = K[i], [t1, c, how] = K[i + 1], u = clamp((t - t0) / (t1 - t0)); return a + (c - a) * (how === '!' ? u * u : smooth(u)); };

/** One finger's four points and the hinge they bend about. */
interface Fin { Q: V3[]; hinge: V3 }
/** THE HAND AS IT IS HELD: its wrist, its way, the way its back looks, the way across it, how large; its five fingers (the thumb last); any place of its palm: how far along, across (1 toward the thumb), up. */
export interface Hold { w: V3; d: V3; n: V3; a: V3; B: number; F: Fin[]; P: (u: number, v: number, z: number) => V3; stump: V3[] }
type Bare = Omit<Hold, 'F' | 'stump'>;
const palm = (w: V3, d0: V3, n0: V3, B: number): Bare => { const d = norm(d0), n = norm(sub(n0, mul(d, dot(n0, d))), UP), a = norm(cross(n, d)); return { w, d, n, a, B, P: (u, v, z) => at(w, d, u * B, a, -v * B, n, z * B) }; };
const rootOf = (H: Bare, i: number): V3 => (i === 4 ? H.P(0.42, 0.48, -0.03) : H.P(1.0 - 0.05 * Math.abs(i - 1.2), 0.4 - 0.27 * i, 0.03));
const bones = (H: Bare, i: number): number[] => (i === 4 ? [0.46, 0.36, 0.28].map((q) => q * H.B) : [0.5, 0.35, 0.27].map((q) => q * LONG[i] * H.B));
/** On its end, as a leg stands: out from the knuckle, a high knee, the last bone down on its tip `T`. */
function onTip(H: Bare, i: number, T: V3): Fin {
  const K = rootOf(H, i), L = bones(H, i), r = THICK[i] * H.B, way = norm([T[0] - K[0], T[1] - K[1], 0], [1, 0, 0]), t = at(T, UP, r * 0.5), J2 = at(t, UP, L[2] * 0.93, way, -L[2] * 0.3), k = reach(K, J2, L[0], L[1], at(UP, way, 0.25));
  return { Q: [K, k.mid, k.end, at(k.end, norm(sub(t, k.end)), L[2])], hinge: norm(cross(UP, way)) };
}
/** In the air, shut so far (0 to 1; under 0: bent back), the fingers so far apart. */
function inAir(H: Bare, i: number, c: number, sp: number, hook = 0): Fin {
  const K = rootOf(H, i), L = bones(H, i), { d, n, a } = H;
  if (i < 4) {
    const dir = norm(at(d, a, -(0.34 - 0.225 * i) * sp * (1 - 0.75 * Math.max(0, c)), n, 0.1 * (1 - c))), ax = norm(cross(norm(sub(n, mul(dir, dot(n, dir)))), dir)), q1 = turn(dir, ax, mixn(4, 74, c)), q2 = turn(q1, ax, mixn(12, 92, c) + hook * 0.7), q3 = turn(q2, ax, mixn(10, 66, c) + hook), J1 = at(K, q1, L[0]), J2 = at(J1, q2, L[1]);
    return { Q: [K, J1, J2, at(J2, q3, L[2])], hinge: ax };
  }
  const dir = norm(at(mul(d, mixn(0.62, 0.75, c)), a, -mixn(0.95, 0.2, c), n, mixn(-0.08, -0.6, c))), nn0 = at(n, a, -0.5), nn = norm(sub(nn0, mul(dir, dot(nn0, dir)))), ax = norm(cross(nn, dir)), q2 = turn(dir, ax, mixn(8, 38, c)), q3 = turn(q2, ax, mixn(6, 44, c)), J1 = at(K, dir, L[0]), J2 = at(J1, q2, L[1]);
  return { Q: [K, J1, J2, at(J2, q3, L[2])], hinge: ax };
}
const between = (A: Fin, C: Fin, k: number): Fin => ({ Q: A.Q.map((q, j) => lerp3(q, C.Q[j], k)), hinge: norm(lerp3(A.hinge, C.hinge, k), A.hinge) });

// --- HOW IT GOES -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export const BIG_HAND = 26;
/** How far one step takes it; where its five tips are as it stands. */
export const STEP = 34;
const FEET: readonly V3[] = [[23, -29, 0], [32, -10.5, 0], [31, 9, 0], [19, 27, 0], [-5, -34, 0]];
/** THE TORN WRIST, short: it goes back from the hand and up, like a neck; seen from behind (`aw`) it is shorter still, and low, or one would see it and no hand. */
const neck = (H: Bare, up: number, aw = 0): V3[] => { const o = norm(at(mul([H.d[0], H.d[1], H.d[2] * (1 - aw)], -1), UP, up * (1 - 0.85 * aw))), q = 1 - 0.3 * aw; return [H.w, at(H.w, H.d, -5.5 * q, o, 1.5), at(H.w, H.d, -9.5 * q, o, 6 * q), at(H.w, H.d, -11 * q, o, 12 * q)]; };
/** Standing: it hangs in its five fingers and is never quite still. `k`: how far it has started up as the fire runs into it. `aw`: how far it is seen from behind (1: quite): then it carries its knuckles high and
 *  its wrist low, so that one sees its back, and that it is a hand. */
export function stands(k = 0, sh = 0, aw = 0): Hold {
  const H = palm([-12 - 1.5 * k + 1.5 * aw, 0.5 * Math.sin(sh * 2.1), 28 + 5.5 * k - 8 * aw + 0.5 * Math.sin(sh * 3)], [1, 0.02 * Math.sin(sh), -0.12 + 0.16 * k + 0.5 * aw], [0.1, 0.05 * Math.sin(sh * 1.7), 1], BIG_HAND);
  return { ...H, F: FEET.map((T, i) => onTip(H, i, [T[0] - 3.5 * k + (i === 1 ? 0.8 * Math.sin(sh) : 0), T[1] * (1 - 0.05 * k + 0.12 * aw), 0])), stump: neck(H, 1.1 + 0.4 * k, aw) };
}
/** COMING DOWN off the arm that is gone: `u` 0 to 1. */
export function drops(u: number): Hold { const H = palm([-13, 0, told([[0, 40], [0.55, 21, '!'], [1, 28]], u)], [1, 0, told([[0, -0.35], [0.55, 0.05], [1, -0.12]], u)], [0.1, 0, 1], BIG_HAND); return { ...H, F: FEET.map((T, i) => onTip(H, i, [T[0], T[1], told([[0, 15], [0.5, 0, '!'], [1, 0]], u - 0.04 * i)])), stump: neck(H, 1.1) }; }
/** ONE STEP, `u` 0 to 1: it crouches back, is thrown forward and up, its two foremost fingers far out; they strike and are dragged home over the stone; it comes down on them with all its weight, and up. */
export function steps(u: number, aw = 0): Hold {
  const x = told([[0, 0], [0.12, -2.5], [0.5, 21], [0.72, 32, '!'], [1, STEP]], u), z = told([[0, 28], [0.13, 23], [0.4, 37], [0.68, 18.5, '!'], [1, 28]], u), p = told([[0, -0.12], [0.13, 0.04], [0.36, 0.34], [0.64, -0.42], [0.84, -0.2], [1, -0.12]], u), y = 2.2 * Math.sin(u * Math.PI * 2);
  const H = palm([-12 + x + 1.5 * aw, y, z - 8 * aw], [1, 0, p + 0.5 * aw], [0.1, 0.1 * Math.sin(u * Math.PI * 2), 1], BIG_HAND), go = [[0.08, 0.55], [0.1, 0.58], [0.26, 0.7], [0.3, 0.76], [0.2, 0.78]];
  return { ...H, F: FEET.map((T, i) => { const [a, c] = go[i], v = clamp((u - a) / (c - a)), far = i < 2 ? 12 : i < 4 ? 5 : 3, on = u < a ? 0 : u < c ? (STEP + far) * smooth(v) : STEP + far * (1 - smooth((u - c) / (0.97 - c))); return onTip(H, i, [T[0] + on, T[1] * (1 + 0.12 * aw + (i < 2 ? 0.12 : 0) * Math.sin(v * Math.PI)), (i < 2 ? 21 : 13) * Math.sin(Math.PI * v ** 0.85)]); }), stump: neck(H, 1.1 + 0.9 * Math.sin(u * Math.PI), aw) };
}
/** The same, turned so many degrees to its left about its place. */
function about(H: Hold, deg: number): Hold {
  if (!deg) return H;
  const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180), r = (p: V3): V3 => [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]], B = palm(r(H.w), r(H.d), r(H.n), H.B);
  return { ...B, F: H.F.map((f) => ({ Q: f.Q.map(r), hinge: r(f.hinge) })), stump: H.stump.map(r) };
}
/** ONE LAST GRAB, `u` 0 to 1 (over 1: it stands there, shaking, `sh` where in it): gathered low; up on its heel, flung back, every finger open; and it leans in over him, its ends hooked. `to`: how far its palm
 *  is turned to who looks on (1: straight at him; -1: its back): so much the straighter it stands, or one would see its finger ends and no hand. */
export function rears(u: number, sh = -1, to = 0, yaw = 0): Hold {
  const aw = Math.max(0, -to), s = sh < 0 ? 0 : 1, tr = (i: number): number => s * (Math.sin(sh * 2.4 + i * 2.1) + 0.6 * Math.sin(sh * 5.3 + i)), on = Math.max(0, to), high = 74 + 21 * on + 6 * Math.max(0, -to);
  const lean = told([[0, -7 + 26 * aw], [0.16, -17 + 26 * aw], [0.42, 48], [0.72, 104 + 4 * on], [1, high]], u) + 1.1 * tr(7), g = (lean * Math.PI) / 180, side = 0.022 * tr(3), H = palm([told([[0, -12], [0.16, -15], [0.45, -9], [1, -4]], u), 0, told([[0, 28 - 8 * aw], [0.16, 20 - 6 * aw], [0.45, 14 - 2 * aw], [0.75, 9], [1, 8.5]], u)], [Math.cos(g), side, Math.sin(g)], [-Math.sin(g), 0, Math.cos(g)], BIG_HAND + 4.5 * smooth((u - 0.1) * 1.3));
  const off = smooth((u - 0.14) / 0.3), shut = told([[0, 0.5], [0.3, 0.62], [0.72, -0.14], [1, 0.1 - 0.17 * on]], u), sp = told([[0, 1], [0.35, 1.1], [0.72, 1.95], [1, 1.8]], u), each = [0.05, -0.03, 0.03, 0.11], hook = 26 * smooth((u - 0.66) / 0.34) * (1 - 0.68 * on);
  const F = FEET.map((T, i) => { const A = inAir(H, i, i < 4 ? shut + each[i] * smooth((u - 0.6) / 0.4) + 0.04 * tr(i) : mixn(0.4, 0.04, smooth((u - 0.2) / 0.5)) + 0.03 * tr(4), sp, hook * [0.85, 0.7, 1, 1.25, 0.6][i]); return off >= 1 ? A : off <= 0 ? onTip(H, i, [T[0] - 5 * smooth(u / 0.16), T[1] * 0.95, 0]) : between(onTip(H, i, [T[0] - 5, T[1] * 0.95, 0]), A, off); });
  // (its stump goes down behind it, and is what it leans on)
  const lies = smooth((u - 0.2) / 0.45), N = neck(H, 1.1, aw), D: V3[] = [H.w, [H.w[0] - 8, 0.5, 8.6], [H.w[0] - 15, 1, 8], [H.w[0] - 21, 1.5, 7.4]];
  return about({ ...H, F, stump: N.map((p, i) => lerp3(p, D[i], lies)) }, yaw * smooth((u - 0.15) / 0.5));
}

// --- WHAT IT IS SEEN AS --------------------------------------------------------------------------------------------------------------------------------------------------------------------
const CUTS = new WeakMap<Solid7, number>();
/** Its flesh where it is torn through: the skin's own family, a tone of rose under it; no blood. */
const cutOf = (b: Solid7): number => { let q = CUTS.get(b); if (q === undefined) CUTS.set(b, (q = b.stuff({ ramp: ramp7('#432052', '#6a3260', '#8f4a6e', '#b0647c', '#c9828a', '#dda09a', '#ecc0b0'), gain: 1.2, lift: 0.05, whole: 4, takes: 0.4, least: 1 }))); return q; };
const RAWS = new WeakMap<Solid7, number>();
/** The torn end of the arm: lighter, or its bones look out of a dark hole like an eye. */
const rawOf = (b: Solid7): number => { let q = RAWS.get(b); if (q === undefined) RAWS.set(b, (q = b.stuff({ ramp: ramp7('#8f4a6e', '#a45a76', '#b8707f', '#c9828a', '#d79795', '#e2aa9f', '#ecc0b0'), gain: 1, lift: 0.1, whole: 4, takes: 0.4, least: 1 }))); return q; };
/** The outline of its palm at `u` of its length (art/fleshmancer_hand.ts `back`), met from its middle at `g` radians (0 toward the thumb, a quarter on its back). */
const ROWS = [[-0.2, 0.24, 0.22, 0.23], [0.04, 0.3, 0.27, 0.27], [0.32, 0.42, 0.31, 0.3], [0.64, 0.52, 0.31, 0.28], [0.9, 0.56, 0.27, 0.22], [1.05, 0.52, 0.17, 0.15]], SHAPE = [[1.02, -0.45], [1.06, 0.2], [0.8, 0.78], [0.5, 0.96], [0.25, 1.05], [0, 1.02], [-0.26, 1], [-0.52, 0.84], [-0.8, 0.66], [-1.05, 0.1], [-0.98, -0.5], [-0.4, -1], [0.4, -1]];
function onPalm(H: Hold, u: number, g: number, off = 0): V3 {
  let i = 0; while (i < ROWS.length - 2 && u > ROWS[i + 1][0]) i++; const k = clamp((u - ROWS[i][0]) / (ROWS[i + 1][0] - ROWS[i][0])), [wd, hi, lo] = [1, 2, 3].map((j) => mixn(ROWS[i][j], ROWS[i + 1][j], k)), c = Math.cos(g), s = Math.sin(g), pts = SHAPE.map(([v, z]) => [v * wd, z > 0 ? z * hi : z * lo]);
  for (let j = 0; j < pts.length; j++) { const [x0, y0] = pts[j], [x1, y1] = pts[(j + 1) % pts.length], ex = x1 - x0, ey = y1 - y0, den = c * ey - s * ex; if (Math.abs(den) < 1e-6) continue; const t = (x0 * ey - y0 * ex) / den, q = (x0 * s - y0 * c) / den; if (t > 0 && q >= -1e-6 && q <= 1 + 1e-6) return H.P(u, c * (t + off), s * (t + off)); }
  return H.P(u, c * wd, s * hi);
}
interface Sewn { P: V3[]; O: V3[]; s: number[]; every: number; long: number }
/** THE STITCHES OF THE HAND: round its wrist; slantwise all the way round its palm, where two men meet; round the root of every finger, for each was another's. `s`: how far along the hand each point is (0 its wrist, 1 its fingers): so far the fire has run into it. */
function seams(H: Hold): Sewn[] {
  const out: Sewn[] = [], N = 22, loop = (u: (g: number) => number, s: (g: number) => number, every: number, long: number): void => { const G = Array.from({ length: N + 1 }, (_, i) => (i / N) * Math.PI * 2), P = G.map((g) => onPalm(H, u(g), g, 0.012)); out.push({ P, O: G.map((g, i) => norm(sub(P[i], H.P(u(g), 0, 0)))), s: G.map(s), every, long }); };
  loop((g) => -0.13 + 0.02 * Math.cos(g * 2), (g) => 0.06 * (1 - Math.cos(g)), 2, 0.085);
  loop((g) => 0.55 - 0.2 * Math.cos(g - 0.35) + 0.02 * Math.sin(3 * g), (g) => 0.42 - 0.18 * Math.cos(g - 0.35), 2, 0.1);
  H.F.forEach(({ Q, hinge }, i) => { const k = THICK[i] * H.B, v = norm(sub(Q[1], Q[0])), c = at(Q[0], v, k * (i === 4 ? 0.7 : 0.95)), s = norm(sub(hinge, mul(v, dot(hinge, v)))), up = cross(v, s), G = Array.from({ length: 13 }, (_, j) => (j / 12) * Math.PI * 2), O = G.map((g) => at(mul(up, Math.cos(g)), s, Math.sin(g))); out.push({ P: O.map((o) => at(c, o, k * 1.1)), O, s: G.map(() => (i === 4 ? 0.55 : 0.84) + 0.05 * i * (i < 4 ? 1 : 0)), every: 2, long: 0.075 }); });
  return out;
}
/** `run`: so far the fire has come (under 0: none; over 1.2: it burns in all of them), `sh`: for its flicker. */
function sewnUp(b: Solid7, m: PropStuffs, H: Hold, run: number, sh: number): void {
  const F = fleshOf(b), B = H.B;
  seams(H).forEach((S, j) => {
    const n = S.P.length - 1, tone = (i: number): number => { const past = run - S.s[i]; return past < 0 ? -1 : past < 0.16 ? 6 : Math.max(3, 5 - (hash(i, j, Math.round(sh * 3)) > 0.62 ? 1 : 0) - (hash(j, Math.round(sh * 2), 3) > 0.7 ? 1 : 0)); };
    const strip = (p: V3, q: V3, o: V3, w: number, mat: number, t: number): void => { const v = norm(sub(q, p)), s = cross(o, v); b.quad('sewn', mat, at(p, s, -w), at(p, s, w), at(q, s, w), at(q, s, -w), 0, -1, t >= 0 ? [t, 0, t, 0] : [0, 0, 1, 1]); };
    for (let i = 0; i < n; i++) { const t = tone(i); if (t >= 0) strip(S.P[i], S.P[i + 1], S.O[i], 0.036 * B, m.fire, t); else strip(S.P[i], S.P[i + 1], S.O[i], 0.02 * B, F.seam, -1); }
    for (let i = 0; i < n; i += S.every) {
      const t = tone(i), p = S.P[i], v = norm(sub(S.P[(i + 1) % n], S.P[i])), x = norm(cross(S.O[i], v)), y = norm(at(x, v, 0.5 * (hash(i, j, 7) - 0.5))), L = S.long * (0.85 + 0.4 * hash(i, 5, j)) * B;
      if (t >= 0) { strip(at(p, y, -L, S.O[i], 0.012 * B), at(p, y, L, S.O[i], 0.012 * B), S.O[i], 0.03 * B, m.fire, Math.max(3, t - 1)); } else stitch(b, F.thread, p, y, S.O[i], L, 0.024 * B);
    }
    // (it lights the skin beside it)
    if (run >= 0) for (const i of [0, Math.floor(n / 3), Math.floor((2 * n) / 3)]) if (tone(i) >= 0) b.glows.push({ a: S.P[i], b: S.P[(i + Math.floor(n / 3)) % n], r: j < 2 ? 8.5 : 6, k: j < 2 ? 0.62 : 0.5 });
  });
}
function skinned(b: Solid7, H: Hold): void {
  const F = fleshOf(b), { B, d, n, a } = H, s0 = F.skin[0]; back(b, 'handback', s0, H.P);
  H.F.forEach(({ Q, hinge }, i) => { const r = THICK[i]; fleshFinger(b, i < 4 ? `f${i}` : 'th', Q, hinge, r * B, i === 3 ? F.skin[1] : s0); if (i > 3) return; const kr = r * B * 1.12, u0 = norm(sub(Q[1], Q[0])), kn = norm(at(n, sub(d, u0), 0.5)); b.ball('handback', s0, at(Q[0], kn, r * B * 0.16, d, -0.02 * B), mul(d, kr * 1.12), mul(a, kr * 0.98), mul(n, kr * 0.98), 5, 8, 0.03); });
  void sewnOn;
}
/** The torn end of his arm, its two bones looking out of it: nothing hangs from it. */
function stumpOf(b: Solid7, m: PropStuffs, S: readonly V3[]): void {
  const P = fleshLimb(b, 'stump', S, [7.4, 8.3, 8.4, 7.2], [1, 0, 0.2], 9, 8, { cuts: [], whose: [1], veins: false }), v = norm(sub(S[3], S[2])), e = S[3], x = norm(cross(v, [0.2, 1, 0.1])), y = cross(v, x);
  // (torn: its edge in teeth, the cut a tone of rose)
  const N = 14, tooth = (j: number): number => (j % 2 ? 3.4 : 0.4) + 2.2 * hash(j, 4, 9), rim = Array.from({ length: N }, (_, j) => { const g = (j / N) * Math.PI * 2; return at(e, x, Math.cos(g) * 6.6, y, Math.sin(g) * 6.6, v, tooth(j)); }), foot = Array.from({ length: N }, (_, j) => { const g = (j / N) * Math.PI * 2; return at(e, x, Math.cos(g) * 7.3, y, Math.sin(g) * 7.3, v, -1.5); }), hole = Array.from({ length: N }, (_, j) => { const g = (j / N) * Math.PI * 2; return at(e, x, Math.cos(g) * 3, y, Math.sin(g) * 3, v, -0.6); });
  b.loft('stump', fleshOf(b).skin[1], [foot, rim]); b.loft('torn', rawOf(b), [rim, hole], { cap: [false, true] });
  boneOf(b, 'ulna', m.bone, at(P[6], y, 1.6), at(e, v, 11.5, y, 3.6), 2.5, 1.5); boneOf(b, 'radius', m.bone, at(P[6], y, -2), at(e, v, 7.5, y, -4), 2.1, 1.5);
}
/** THE HAND, whole. */
export function lastHand(b: Solid7, m: PropStuffs, H: Hold, run = -1, sh = 0): void { skinned(b, H); stumpOf(b, m, H.stump); sewnUp(b, m, H, run, sh); }

// --- ITS BONES ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
interface Rod { nm: string; a: V3; c: V3; r: number; knob: number; loose: number }
/** Large single bones (those the first arm leaves behind: art and size), each a little apart from the next. */
function rodsOf(H: Hold): Rod[] {
  const R: Rod[] = [], put = (nm: string, a: V3, c: V3, r: number, knob: number, loose: number, off = 0.5): void => { const v = norm(sub(c, a)); R.push({ nm, a: at(a, v, r * off), c: at(c, v, -r * off), r, knob, loose }); };
  for (let i = 0; i < 5; i++) { const { Q } = H.F[i], k = i === 4 ? 1.08 : [0.98, 1.05, 1, 0.92][i], e = at(Q[3], norm(sub(Q[3], Q[2])), 1.5); put(`mc${i}`, i === 4 ? H.P(0.08, 0.26, -0.04) : H.P(0.2, 0.2 - 0.14 * i, 0.02), Q[0], 3 * k, 1.5, 0.07 + 0.015 * i); put(`pa${i}`, Q[0], Q[1], 2.55 * k, 1.42, 0.03 + 0.012 * i); put(`pb${i}`, Q[1], Q[2], 2.2 * k, 1.38, 0.01 + 0.01 * i); put(`pc${i}`, Q[2], e, 1.85 * k, 1.28, 0.01 * i); }
  put('ulna', H.stump[0], at(H.stump[3], norm(sub(H.stump[3], H.stump[2])), 7), 3.4, 1.55, 0.07, 0); put('radius', at(H.stump[0], H.a, 5), at(H.stump[3], H.a, 4.5, norm(sub(H.stump[3], H.stump[2])), 4), 2.9, 1.5, 0.07, 0);
  // (the small ones of the wrist: a knot of them)
  for (const [i, [u, v, z]] of ([[0.0, 0.1, 0.03], [0.04, -0.1, 0.03]] as const).entries()) { const p = H.P(u, v, z); R.push({ nm: `cp${i}`, a: at(p, H.a, -1.6), c: at(p, H.a, 1.6), r: 3.2, knob: 1.15, loose: 0.05 }); }
  return R;
}
const drawRods = (b: Solid7, m: PropStuffs, R: readonly Rod[]): void => { for (const q of R) boneOf(b, q.nm, m.bone, q.a, q.c, q.r, q.knob, 6); };
/** THEY COME DOWN: each bone two ends that keep their distance, with their weight, on the floor and on one another; what they are at each of `T` (seconds after they let go), and at the last at rest. */
function fallen(R0: readonly Rod[], T: readonly number[]): Rod[][] {
  const n = R0.length, p: V3[] = R0.flatMap((q) => [[...q.a] as unknown as V3, [...q.c] as unknown as V3]), v: V3[] = R0.flatMap((q, i) => { const f = 10 + 16 * hash(i, 1, 6), y = 18 * (hash(i, 2, 6) - 0.5), t = 46 * (hash(i, 3, 6) - 0.5); return [[f * 0.6, y - t * 0.5, 0], [f, y + t * 0.5, 0]] as V3[]; }), L = R0.map((q) => Math.hypot(...sub(q.c, q.a))), out: Rod[][] = [], dt = 1 / 480, G = 640;
  // (they come down in on one another, a little before where it stood)
  const C0 = at(mul(R0.reduce((q, r) => add(q, add(r.a, r.c)), [0, 0, 0] as V3), 0.5 / n), [1, 0, 0], 2);
  let t = 0; const till = T[T.length - 1] + 1.2;
  const shot = (): Rod[] => R0.map((q, i) => ({ ...q, a: p[2 * i], c: p[2 * i + 1] }));
  for (let k = 0; t <= till; t += dt) {
    while (k < T.length && t >= T[k] && k < T.length - 1) { out.push(shot()); k++; }
    const calm = t > T[T.length - 1] ? 0.985 : 0.9995;
    for (let i = 0; i < n; i++) if (t >= R0[i].loose) for (const j of [2 * i, 2 * i + 1]) { const pull = p[j][2] > R0[i].r * 2 ? 24 : 0; v[j] = [v[j][0] * calm + pull * (C0[0] - p[j][0]) * dt, v[j][1] * calm + pull * (C0[1] - p[j][1]) * dt, v[j][2] - G * dt]; p[j] = add(p[j], mul(v[j], dt)); }
    for (let it = 0; it < 4; it++) {
      for (let i = 0; i < n; i++) { if (t < R0[i].loose) continue; const A = 2 * i, C = A + 1, e = sub(p[C], p[A]), l = Math.hypot(...e) || 1e-6, f = mul(e, (0.5 * (l - L[i])) / l); p[A] = add(p[A], f); p[C] = sub(p[C], f); v[A] = add(v[A], mul(f, 0.35 / dt)); v[C] = sub(v[C], mul(f, 0.35 / dt)); }
      // (no two in one place: three points of each against three of the other)
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        // (in the air they pass one another; it is on the floor that they lie on each other)
        if (Math.min(p[2 * i][2], p[2 * i + 1][2]) > 11 || Math.min(p[2 * j][2], p[2 * j + 1][2]) > 11) continue;
        const near = (R0[i].r + R0[j].r) * 1.02; for (const x of [0.06, 0.5, 0.94]) for (const y of [0.06, 0.5, 0.94]) {
          const a = lerp3(p[2 * i], p[2 * i + 1], x), c = lerp3(p[2 * j], p[2 * j + 1], y), e = sub(a, c), l = Math.hypot(...e); if (l >= near || l < 1e-5) continue; const f0 = mul(e, (0.5 * (near - l)) / l * 0.5), f: V3 = [f0[0] * 0.8, f0[1] * 0.8, f0[2] * 0.6 + Math.sign(e[2] || i - j) * (near - l) * 0.05];
          for (const [q, s, w] of [[2 * i, 1, 1 - x], [2 * i + 1, 1, x], [2 * j, -1, 1 - y], [2 * j + 1, -1, y]] as const) { p[q] = at(p[q], f, s * w); v[q] = at(v[q], f, (s * w * 0.2) / dt); }
        }
      }
      for (let i = 0; i < n; i++) for (const j of [2 * i, 2 * i + 1]) { const r = R0[i].r * 1.05; if (p[j][2] < r) { p[j] = [p[j][0], p[j][1], r]; if (v[j][2] < 0) v[j] = [v[j][0] * 0.86, v[j][1] * 0.86, -v[j][2] * 0.12]; } }
    }
    // (none is flung out of the heap: what would lie far off is drawn in)
    for (let i = 0; i < n; i++) { const x = 0.5 * (p[2 * i][0] + p[2 * i + 1][0]) - C0[0], y = 0.5 * (p[2 * i][1] + p[2 * i + 1][1]) - C0[1], d = Math.hypot(x, y), k = Math.max(0, d - 25) * 14 * dt; if (k > 0) for (const j of [2 * i, 2 * i + 1]) p[j] = [p[j][0] - (k * x) / d, p[j][1] - (k * y) / d, p[j][2]]; }
  }
  out.push(shot()); return out;
}

// --- ITS FLESH, SLIDING ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** A finger's flesh from its root as far as `to` (its joints: 0 to 3.1), bunched in folds where it slides, its torn lip hanging down one side; its bone stands out of it. */
function rest(b: Solid7, nm: string, { Q, hinge }: Fin, k: number, sk: number, to: number): void {
  const dir = [0, 1, 2].map((j) => norm(sub(Q[j + 1], Q[j]))), N = 10, on = (u: number): [V3, V3] => { const j = Math.min(2, Math.max(0, Math.floor(u))); return [lerp3(Q[j], Q[j + 1], u - j), dir[j]]; };
  const row = (u: number, w: number, lip = 0): V3[] => { const [p, t] = on(u), s = norm(sub(hinge, mul(t, dot(hinge, t)))), up = cross(t, s), o = norm(sub([0, 0, -1], mul(t, -t[2])), up); return Array.from({ length: N }, (_, j) => { const g = ((j + 0.5) / N) * Math.PI * 2, r = at(mul(up, Math.cos(g)), s, Math.sin(g)), q = w * k * (1 + 0.14 * (hash(Math.round(u * 7), j, 5) - 0.5)); return at(p, r, q, t, -lip * k * (0.35 * hash(j, 3, 8) + 0.9 * Math.max(0, dot(r, o)))); }); };
  const S: V3[][] = [row(-0.16, 0.96)]; for (let u = 0.25; u < to - 0.6; u += 0.42) S.push(row(u, 0.97));
  const f = (d: number): number => Math.max(-0.1, to - d); S.push(row(f(0.55), 1.0), row(f(0.42), 1.17), row(f(0.3), 1.04), row(f(0.17), 1.2, 0.1), row(f(0.02), 1.0, 0.5), row(f(-0.1), 0.66, 0.6));
  // (it lies close round the bone, in rags: no open end to look into)
  b.loft(nm, sk, S, { cap: [true, false], dk: (i, j) => (i === S.length - 4 ? -0.12 : i === S.length - 2 ? -0.06 + 0.1 * (hash(j, 8, 3) - 0.5) : 0) }); b.loft(`${nm}c`, cutOf(b), [S[S.length - 1], row(f(-0.12), 0.4, 0.3)], {});
}
/** A PIECE of it: heavy and soft, skin over its humped back, torn all round its foot; one side of it, the way `f` on the floor, cut straight through: a pale rim, a tone of rose within. `R` its half length, `T` how it
 *  is tipped (its own up); `two`: how large a second hump it has beside the first, and to which side. */
function lump(b: Solid7, nm: string, c: V3, R: number, high: number, f: V3, T: V3, sk: number, seed: number, sewn: boolean, two: number): void {
  const F = fleshOf(b), nv = 16, up = T, x = norm(sub(f, mul(up, dot(f, up)))), y = cross(up, x), cut = 0.34, own = (k: number, j: number): number => hash(k, j, seed) - 0.5;
  // (how far it goes to the side at `v` of its length, how high it is there: two humps, a fold between them)
  const hump = (v: number): number => { const s = Math.sign(two || 1), k = Math.abs(two), a = Math.sqrt(Math.max(0, 1 - ((v + 0.3 * s * k) / (1 - 0.18 * k)) ** 2)), e = k * Math.sqrt(Math.max(0, 1 - ((v - 0.62 * s) / 0.42) ** 2)); return Math.max(a * (1 - 0.1 * k), e * 0.72, 0); };
  const G = Array.from({ length: nv }, (_, j) => (j / nv) * Math.PI * 2), foot = G.map((g, j) => 1.06 + (j % 2 ? 0.2 : -0.07) + 0.16 * own(j, 21)), H0 = [0, 0.22, 0.55, 0.82, 0.97];
  const P = (g: number, j: number, h: number, k: number): V3 => { const w = Math.sqrt(Math.max(0, 1 - h * h)) * (k === 0 ? foot[j] : 1), v = Math.sin(g) * w, q = Math.min(cut, Math.cos(g) * w); return at(c, x, q * R, y, v * R * 1.18, up, k === 0 ? 0.2 : h * high * (0.35 + 0.65 * hump(Math.max(-0.96, Math.min(0.96, v))))); };
  const rows = H0.map((h, k) => G.map((g, j) => P(g, j, h, k)));
  for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j < nv; j++) { const k = (j + 1) % nv; if (Math.cos(G[j]) > cut + 0.05 && Math.cos(G[k]) > cut + 0.05 && i < 3) continue; b.quad(nm, sk, rows[i][j], rows[i + 1][j], rows[i + 1][k], rows[i][k], (i === 0 ? -0.05 : 0.02) + 0.05 * own(i, j)); }
  { const t = at(c, up, high * (0.35 + 0.65 * hump(0)) * 1.0, x, -0.1 * R), r = rows[rows.length - 1]; for (let j = 0; j < nv; j++) b.tri(nm, sk, t, r[(j + 1) % nv], r[j]); }
  // (the cut: its outline, and a smaller one within)
  const E = (k: number, off: number): V3[] => { const w = Math.sqrt(1 - cut * cut) * 1.18, pts: V3[] = []; for (let i = 0; i <= 10; i++) { const v = -1 + i / 5, z = Math.sqrt(Math.max(0, 1 - v * v)) * (0.35 + 0.65 * hump(v * 0.94)) * (1 + 0.1 * own(i, 31)); pts.push(at(c, x, cut * R + off, y, v * w * R * k, up, (0.03 + z * 0.93 * k) * high)); } return pts; }, O = E(1, 0.15), I = E(0.8, 0.35), m0 = at(c, x, cut * R + 0.3, up, 0.02 * high), K = cutOf(b);
  for (let i = 0; i < 10; i++) { b.quad(`${nm}r`, F.skin[2], O[i], I[i], I[i + 1], O[i + 1], 0.04); b.tri(`${nm}c`, K, m0, I[i + 1], I[i], -0.03); }
  // (the seam it was sewn on by, over its back beside the cut)
  if (sewn) for (let k = 0; k < 3; k++) { const v = (k - 1) * 0.42 + 0.1 * own(k, 4), h = Math.sqrt(1 - v * v - 0.02), p = at(c, x, -0.06 * R, y, v * R * 1.1, up, h * high * (0.35 + 0.65 * hump(v)) * 0.99); stitch(b, F.thread, p, norm(at(x, y, 0.4 * own(k, 2))), norm(at(up, y, v)), 2.3, 0.6); }
}
/** Its few large pieces: where each sits on the hand, where it comes to lie, when it goes (seconds after the fire is out), how large, how high, how its cut side is turned from who looks on, whose skin, whether sewn, its second hump. */
const PIECES: readonly { p: V3; to: V3; t: number; R: number; high: number; g: number; sk: number; sewn: boolean; two: number }[] = [
  { p: [0.95, 0.28, 0.05], to: [27, -18, 0], t: 0.13, R: 8.5, high: 9.5, g: 0.5, sk: 0, sewn: false, two: 0 }, { p: [0.95, -0.28, 0.05], to: [24, 18, 0], t: 0.16, R: 10, high: 11, g: -1.35, sk: 1, sewn: false, two: -0.8 },
  { p: [0.5, 0.3, 0.08], to: [-3, -26, 0], t: 0.21, R: 11.5, high: 13, g: 0.35, sk: 0, sewn: true, two: 0.95 }, { p: [0.42, -0.2, 0.05], to: [-8, 24, 0], t: 0.24, R: 11, high: 12, g: 2.2, sk: 2, sewn: true, two: 0.7 }, { p: [-0.25, 0, 0], to: [-29, -5, 0], t: 0.27, R: 8.5, high: 9.5, g: 1.1, sk: 1, sewn: false, two: -0.6 },
];
/** THE FLESH SLIDES OFF IT, `t` seconds after the fire is out; under it its bones; `left`: how much of what has fallen is still there (it withers). `at_`: its fingers point at who looks on: then they are bare all at
 *  once as far as their middle (a bone that looks out of a finger's end, straight at one, is an eye on a stalk). */
export const SLIDES = 0.46;
export function slides(b: Solid7, m: PropStuffs, H: Hold, t: number, seen: V3, R: readonly Rod[] = rodsOf(H), left = 1, at_ = false): void {
  if (at_ && t < 0.04) { lastHand(b, m, H); return; }
  const F = fleshOf(b); drawRods(b, m, R);
  H.F.forEach((q, i) => { const go = [0.02, 0, 0.012, 0.03, 0.025][i], to = at_ ? 1.3 - 1.5 * clamp((t - 0.05 - go) / 0.11) : 2.42 - 2.62 * clamp((t - go) / 0.16) ** 1.15; if (t < SLIDES && to > 0.12) rest(b, i < 4 ? `f${i}` : 'th', q, THICK[i] * H.B, i === 3 ? F.skin[1] : F.skin[0], to); });
  PIECES.forEach((q, i) => {
    if (t < Math.max(0.13, q.t - 0.07)) return;
    const u = clamp((t - q.t) / 0.2), p0 = H.P(q.p[0], q.p[1], q.p[2]), slip = clamp((t - q.t + 0.07) / 0.07), big = mixn(0.62, 1, left) * (0.85 + 0.15 * u), away = norm([q.to[0] - p0[0], q.to[1] - p0[1], 0], [1, 0, 0]);
    // (against the hand it stands on its edge; it tips over as it falls, and lies, flatter)
    const c: V3 = [mixn(p0[0], q.to[0], u ** 0.8), mixn(p0[1], q.to[1], u ** 0.8), Math.max(0, mixn(p0[2] - 3 * slip * (1 - u), 0, u * u))], stand = (1 - smooth(u * 1.15)) * 1.1, T = norm(at(mul(UP, Math.cos(stand)), away, Math.sin(stand))), ca = Math.cos(q.g), sa = Math.sin(q.g), f: V3 = [seen[0] * ca - seen[1] * sa, seen[0] * sa + seen[1] * ca, 0];
    lump(b, `lump${i}`, c, q.R * big * (1 + 0.08 * u), q.high * mixn(0.5, 1, left) * (1 - 0.2 * u), f, T, F.skin[left < 0.6 ? 3 : q.sk], i * 7 + 1, q.sewn, q.two);
  });
  // (its palm is whole till the pieces go)
  if (t < 0.13) back(b, 'handback', F.skin[0], H.P);
  if (t < 0.2) fleshLimb(b, 'stump', H.stump, [7.4, 8.3, 8.2, 6.8], [1, 0, 0.2], 9, 8, { cuts: [], whose: [1], veins: false });
}
/** The heap: what its bones are at each of `T` after they let go. */
export const heap = (H: Hold, T: readonly number[]): Rod[][] => fallen(rodsOf(H), T);
/** One of its knuckles, by itself, rolled so far round (radians). */
export function knuckle(b: Solid7, m: PropStuffs, g: number): void { const x: V3 = [0, 1, 0], y: V3 = [Math.cos(g), 0, Math.sin(g)], z = cross(x, y), c: V3 = [0, 0, 4.1]; b.ball('kn', m.bone, c, mul(x, 4.1), mul(y, 4.5), mul(z, 3.6), 5, 8); for (const s of [1, -1]) b.ball('kn', m.bone, at(c, x, s * 2.7, y, 1.5), mul(x, 2.3), mul(y, 2.8), mul(z, 2.7), 4, 7); b.ball('dent', m.old, at(c, y, -4), mul(x, 1.4), mul(y, 0.6), mul(z, 1.4), 3, 6); }
void ring;
