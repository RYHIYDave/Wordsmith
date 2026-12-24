// THE EYESPAWN PAINTED AGAIN (floor 10; behind MOUNTAIN_TWO_ANEW, off). WHAT IT IS stays (eyespawn2_sculpt.ts, eyespawn2_moves.ts; his picks: “An eye on
// tentacles (Recommended)”, “A tentacle lash (Recommended)”, “A gold gaze beam (Recommended)”; act1/spawn.gd): its lash at 16 thirtieths; its gaze from 1.0 to
// 1.65 s along the way it faces, 0.4 to 2.6 tiles out; it hatches in 1.3 s.
// NOW OF THE DROWNED EYE'S OWN FLESH (eye_bog.ts): peat, bark, roots, one gold eye. Its outline: A HUSK THAT OPENS. Two lids of old bark, torn along
// their edges into teeth, a crest of broken bark standing off the back; between them the eye, gold, slit, the only bright thing in it; it stands on
// bent roots, and one root, longer than all of it, is its arm. (Before: a pale ball with veins on pale tentacles.)
import { Body, steps, TILE, WORLD, X, add, at, chips, clamp, dir, hash, keyed, lerp, mix3, mul, norm, puff, cross, smooth, tipped, turned } from './mountain2_solid';
import type { Clip, Pose, V3 } from './mountain2_solid';

const REST: Pose = { x: 0, h: 33, pitch: -9, roll: 0, yaw: 0, open: 1, lookx: 0, looky: 0, slit: 1, size: 1, legs: 1, run: 0, ph: 0, aa: 62, ae: 34, ac: 118, al: 0.72, aw: 0, limp: 0, flat: 0, hot: 0, far: -1, warn: -1, burnt: -1, dust: -1, spill: 0 };
const R = 16.5;
/** Its arm, root to point: `aa` where it points (degrees round, 0 forward, 90 its left), `ae` how high, `ac` how much it is wound up, `al` how far out. */
export function arm(P: Pose): V3[] {
  const T = turned(WORLD, [P.x, 0, P.h * P.size], P.pitch, P.roll, P.yaw), n = 10, pts: V3[] = [at(T, [2, 9 * P.size, -9 * P.size])];
  const L = (82 * P.al * P.size) / n;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), a = ((P.aa + P.aw * u * u) * Math.PI) / 180, e = ((P.ae + (P.ac > 0 ? P.ac * u * u * 1.6 : P.ac * u)) * Math.PI) / 180, q = pts[i], d: V3 = [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)], p = add(q, d, L);
    pts.push([p[0], p[1], Math.max(2, p[2])]);
  }
  return pts;
}
export const eyeAt = (P: Pose): V3 => at(turned(WORLD, [P.x, 0, P.h * P.size], P.pitch, P.roll, P.yaw), [12.5 * P.size, 0, 0]);

function build(P: Pose, was?: Pose[]): Body {
  const o = new Body(), k = P.size, T = turned(WORLD, [P.x, 0, P.h * k], P.pitch, P.roll, P.yaw);
  // ITS ROOTS: six, bent high at the knee, flat to the ground at their ends
  for (let i = 0; i < 6; i++) {
    const a = (0.45 + i * 1.047) + 0.12 * Math.sin(i * 2.7), c = Math.cos(a), s = Math.sin(a), q = (((P.ph + i * 0.5 + (i > 2 ? 0.17 : 0)) % 1) + 1) % 1, m = q < 0.5 ? lerp(0.5, -0.5, q * 2) : lerp(-0.5, 0.5, smooth(q * 2 - 1)), lift = q < 0.5 ? 0 : 7 * Math.sin((q * 2 - 1) * Math.PI) * P.run;
    const out = (23 + 5 * hash(i, 4)) * P.legs * k, hip = at(T, [c * 8 * k, s * 9 * k, -10 * k]);
    let ft: V3 = [c * out + P.x * 0.55 + 17.2 * m * P.run, s * out, lift], kn: V3 = [mix3(hip, ft, 0.52)[0] + c * 5 * k, mix3(hip, ft, 0.52)[1] + s * 5 * k, Math.max(hip[2] * 0.72 + 7 * k * P.legs, 3) + lift];
    if (P.limp > 0) { ft = mix3(ft, [c * out * 1.25 + P.x, s * out * 1.25, 0], P.limp); kn = mix3(kn, [c * out * 0.7 + P.x, s * out * 0.7, 3], P.limp); }
    const end: V3 = [ft[0] + c * 7 * k - s * 4 * k, ft[1] + s * 7 * k + c * 4 * k, ft[2] + 1.5];
    o.next((i % 2 ? -0.05 : 0.04)); o.rod([hip, mix3(hip, kn, 0.55), kn, mix3(kn, ft, 0.55), add(ft, [0, 0, 1.4]), end], [4.6, 3.8, 3.5, 2.6, 1.9, 0.4].map((r) => r * k), i % 3 === 1 ? X.bark : X.root, 5);
    if (i % 2 === 0) { const p = mix3(kn, ft, 0.4); o.next(0.08); o.blade(p, add(p, [c * 5 * k, s * 5 * k, 3.4 * k]), [-s, c, 0], 2.4 * k, X.bark); }
  }
  // WHAT IS BETWEEN ITS LIDS: raw flesh, the ball of the eye, its iris cut like a gem, the slit
  o.next(-0.08); o.ball(T, [-1 * k, 0, 0], [13 * k, 14 * k, 13 * k], X.flesh, 9, 7);
  if (P.open > 0.06) {
    const E = turned({ ...T, o: at(T, [1.5 * k, 0, 0]) }, [0, 0, 0], P.looky, 0, P.lookx), e = (d: number, u: number, r: number): V3 => at(E, [Math.sqrt(Math.max(0, 1 - r * r)) * 14 * k + 0.3, Math.cos(d) * r * 13.4 * k * u, Math.sin(d) * r * 13.4 * k]);
    const n = 12;
    o.next(0.08); for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, b = ((i + 1) / n) * 6.283; o.k = (i % 2 ? 0.05 : -0.05); o.quad(e(a, 1, 0.98), e(b, 1, 0.98), e(b, 1, 0.8), e(a, 1, 0.8), X.peat); o.k = P.hot * 0.35 + (i % 3) * 0.1 - 0.14; o.quad(e(a, 1, 0.8), e(b, 1, 0.8), e(b, 1, 0.44), e(a, 1, 0.44), X.gold); o.k = P.hot * 0.3 + 0.12 + (i % 2) * 0.1; o.tri(e(a, 1, 0.44), e(b, 1, 0.44), e(0, 1, 0.01), X.gold); }
    const w = 0.2 * P.slit; o.next(0); if (P.hot < 0.9) { const s = (y: number, z: number): V3 => at(E, [14.8 * k, y * 13.4 * k, z * 13.4 * k]); o.tri(s(-w, 0), s(0, 0.66), s(w, 0), X.void); o.tri(s(-w, 0), s(0, -0.66), s(w, 0), X.void); }
    const p = at(E, [15 * k, 0, 0]); o.shines.push({ p, r: (5 + 7 * P.hot) * k, color: '#ffb84c', a: clamp(0.34 * P.open + 0.3 * P.hot) });
  }
  // ITS LIDS: slats of bark laid side by side from the hinge at each cheek; their front edges torn to teeth
  const slats = 7, A = 50 * P.open;
  for (const up of [1, -1]) for (let j = 0; j < slats; j++) {
    const y0 = -1 + (2 * j) / slats, y1 = -1 + (2 * (j + 1)) / slats, tooth = (j % 2 ? 12 : 3) + 7 * hash(j, up + 3), from = up > 0 ? A * 0.92 - tooth * 0.5 : -A * 0.74 + tooth * 0.4, to = up > 0 ? 182 : -172, th = (j % 2 ? 1.6 : 0.4) + (up > 0 ? 1.2 : 0), m = (j * 3 + (up > 0 ? 0 : 1)) % 4 === 0 ? X.peat : X.bark;
    const pt = (y: number, a: number, r: number): V3 => { const q = (a * Math.PI) / 180, w = Math.sqrt(Math.max(0, 1 - (y * 0.93) ** 2)); return at(T, [Math.cos(q) * r * w * k, y * R * 1.02 * k, Math.sin(q) * r * w * 0.98 * k]); };
    const N = 5; o.next(up > 0 ? (j % 2 ? 0.04 : -0.05) : j % 2 ? -0.04 : -0.12);
    for (let i = 0; i < N; i++) { const a = lerp(from, to, i / N), b = lerp(from, to, (i + 1) / N), ra = R + th + (i === 0 ? 1.4 : 0), rb = R + th - (i === N - 1 ? 1.5 : 0); if (i === 0) { const mid = (y0 + y1) / 2, tip = pt(mid, from - up * tooth, R + th + 1.6); o.tri(pt(y0, a, ra), pt(y1, a, ra), tip, m); o.quad(pt(y0, a, ra), pt(y1, a, ra), pt(y1, a, R - 3), pt(y0, a, R - 3), X.flesh); } o.quad(pt(y0, a, ra), pt(y1, a, ra), pt(y1, b, rb), pt(y0, b, rb), m); }
  }
  // (its crest: broken bark, standing off the back of the upper lid)
  for (let i = 0; i < 9; i++) { const a = [118, 134, 150, 104, 124, 146, 112, 132, 160][i], y = [-5, 1, -3, 6, -10, 7, 0, 11, 4][i], q = (a * Math.PI) / 180, l = 11 + 8 * hash(i, 7), r0 = R - 1, d: V3 = [Math.cos(q + 0.35), y * 0.03, Math.sin(q + 0.35)], p = at(T, [Math.cos(q) * r0 * k, y * k, Math.sin(q) * r0 * k]); o.next(0.1 * (hash(i, 9) - 0.3)); o.blade(p, add(p, add(add(mul(T.x, d[0]), T.y, d[1]), T.z, d[2]), l * k * (0.55 + 0.45 * P.open)), T.y, (6 + 2 * hash(i, 5)) * k, i % 3 ? X.bark : X.peat, hash(i, 6) > 0.5); }
  // (weed that hangs from its cheeks)
  for (let i = 0; i < 6; i++) { const y = i % 2 ? 1 : -1, p = at(T, [(-6 + i * 2.4) * k, y * 14.6 * k, -5 * k]); o.next(-0.02); o.blade(p, add(p, [-1.5, y * 1.2, -(9 + 7 * hash(i, 2)) * k]), T.x, 3 * k, X.moss, i % 3 === 0); }
  // ITS ARM, a barbed root; and the air it tears, the very sheet it has swept since the picture before
  const L = arm(P); o.next(0.05); o.rod(L, L.map((_, i) => (i === L.length - 1 ? 0.4 : lerp(4.8, 3, i / 10) * (i > 7 ? 1.35 : 1) * (0.86 + 0.32 * hash(i, 31))) * k), X.root, 5);
  for (let i = 3; i < 10; i++) { const u = dir(L[i - 1], L[i]), s = norm(cross(u, [0.2, 0.1, 1])), e = i % 2 ? 1 : -1; o.next(0.12); o.blade(L[i], add(add(L[i], s, e * (4.6 + 0.4 * i) * k), u, 3 * k), u, 3 * k, X.horn); }
  if (was) { const Q = [L, ...was.map(arm)]; const n = Q.length - 1, on = (L: V3[], u: number): V3 => { const i = Math.min(9, Math.floor(u)); return mix3(L[i], L[i + 1], u - i); }, inner = (g: number): number => 6.2 + 2.6 * (g / n) ** 1.4 + (g ? 0.7 * hash(g, 51) : 0), outer = (g: number): number => 10 - (g ? 0.8 * hash(g, 52) * (0.4 + g / n) : 0);
    // (one sheet: broad at the root's end, narrower and tattered behind, its last edge torn to points)
    for (let g = 0; g < n; g++) { o.next(0.22 - 0.3 * (g / n)); if (g < n - 1) o.quad(on(Q[g], inner(g)), on(Q[g], outer(g)), on(Q[g + 1], outer(g + 1)), on(Q[g + 1], inner(g + 1)), X.dust); else for (const [a, b, c] of [[0, 0.5, 0.2], [0.5, 1, 0.8]] as const) { const m = (k: number): number => lerp(inner(g), outer(g), k); o.tri(on(Q[g], m(a)), on(Q[g], m(b)), on(Q[g + 1], m(c)), X.dust); } } }
  // ITS GAZE: a slit of its light creeps out along the rock where it will burn; the beam; the seam it leaves
  const from: V3 = [0.4 * TILE, 0, 0.6], floor = (d: number, y: number): V3 => [d, y, 0.6];
  if (P.warn >= 0) { const d1 = lerp(from[0], 2.6 * TILE, smooth(P.warn)), n = 11; for (let i = 0; i < n; i++) { const a = lerp(from[0], d1, i / n), b = lerp(from[0], d1, (i + 1) / n), y = (j: number): number => (j === 0 ? 0 : 5 * (hash(j, 21) - 0.5)), w = (j: number): number => (1 + 2.6 * hash(j, 22)) * (0.5 + 0.5 * P.warn) * (1 - 0.5 * (j / n)); o.next(-0.42 + 0.3 * P.warn + 0.16 * hash(i, 8)); o.quad(floor(a, y(i) - w(i)), floor(b, y(i + 1) - w(i + 1)), floor(b, y(i + 1) + w(i + 1)), floor(a, y(i) + w(i)), X.beam); if (hash(i, 23) > 0.45) { const e = hash(i, 24) > 0.5 ? 1 : -1, m = (a + b) / 2, q = (y(i) + y(i + 1)) / 2; o.tri(floor(m - 1.4, q), floor(m + 1.4, q), floor(m + 5, q + e * (5 + 6 * hash(i, 25) * P.warn)), X.beam); } } }
  if (P.burnt >= 0) { const d1 = P.far > 0 ? P.far * TILE : 2.6 * TILE, n = 16; for (let i = 0; i < n; i++) { const a = lerp(from[0], d1, i / n), b = lerp(from[0], d1, (i + 1) / n), w = 3.4 + 2.6 * hash(i, 6), c = 1 - P.burnt; if (hash(i, 12) < P.burnt - 0.35) continue; o.next(0); o.quad(floor(a, -w), floor(b, -w * 0.8), floor(b, w), floor(a, w * 0.7), X.void); o.next(-0.1 - 0.5 * P.burnt); if (hash(i, 4) < c * 1.3) o.quad(up1(floor(a, -w * 0.4)), up1(floor(b, -w * 0.3)), up1(floor(b, w * 0.4)), up1(floor(a, w * 0.3)), X.beam); } }
  if (P.far > 0) {
    const a = eyeAt(P), b: V3 = [P.far * TILE, 0, 1], u = dir(a, b), s = norm(cross(u, [0, 0, 1])), n = norm(cross(s, u));
    for (const [w, tone, m] of [[5.4, -0.45, X.beam], [3.4, -0.05, X.beam], [1.5, 0.3, X.beam]] as const) { o.next(tone); const q = (t: number, e: number, f: number): V3 => add(add(mix3(a, b, t), s, e * w * (0.75 + 0.5 * hash(Math.floor(t * 9), e + 4, P.far * 7))), n, f * w * 0.5 + (m === X.beam ? w * -0.12 : 0)); for (let i = 0; i < 9; i++) for (const [e, f] of [[1, 0.6], [-1, -0.6]] as const) o.quad(q(i / 9, -1 * e, f), q((i + 1) / 9, -1 * e, f), q((i + 1) / 9, e, -f), q(i / 9, e, -f), m); }
    chips(o, b, 0.05 + 0.1 * hash(P.far * 13, 1), 12, Math.floor(P.far * 31), [X.beam, X.ember, X.void], 170, 2, 0, 0.6);
    o.shines.push({ p: up1(b), r: 15, color: '#ffb050', a: 0.7, always: true }); o.fires.push({ p: add(b, [-6, 0, 10]), r: 34, k: 0.7, mute: true });
  }
  // (what runs out of it as it dies: gold, thin, into the cracks)
  if (P.spill > 0) for (let i = 0; i < 7; i++) { const a = -1 + i * 0.36, l = (12 + 16 * hash(i, 3)) * P.spill, c = Math.cos(a), s = Math.sin(a), b: V3 = [P.x + 10 * k, 0, 0.5]; o.next(-0.3 - 0.2 * hash(i, 5)); o.tri(add(b, [-s * 3, c * 3, 0]), add(b, [s * 3, -c * 3, 0]), add(b, [c * l, s * l, 0]), X.gold); }
  if (P.dust >= 0) puff(o, [P.x, 0, 0], 32, P.dust, 11, 3, X.dust, 0.25);
  return o;
}
const up1 = (p: V3): V3 => [p[0], p[1], p[2] + 0.5];
const idle = (f: number): Pose => { const a = (f / 24) * 6.283, b = Math.max(0, Math.sin(a - 0.9)) ** 14; return { ...REST, h: 33 + 1.2 * Math.sin(a), open: (1 + 0.08 * Math.sin(a * 2)) * (1 - b), lookx: 16 * Math.sin(a), looky: -4 * Math.sin(a * 2), roll: 3 * Math.sin(a), aa: 62 + 6 * Math.sin(a), ac: 118 + 12 * Math.sin(a + 1) }; };
const walk = (f: number): Pose => { const p = f / 12, a = p * 6.283; return { ...REST, run: 1, ph: p, h: 32 + 2 * Math.cos(a * 2), pitch: -4 + 2 * Math.sin(a * 2), roll: 5 * Math.sin(a), aa: 80, ac: 104 + 14 * Math.sin(a), open: 0.95 }; };
const R0 = idle(0);
// THE LASH: it squats and turns away, its arm wound far back and up; the whole husk is wrenched round and the root goes across before it, low, in two pictures
const LASH = [[0, {}], [4, { h: 27, x: -2, yaw: 12, aa: 100, ae: 26, ac: 80, al: 0.8, open: 0.8 }], [10, { h: 24, x: -9, yaw: 40, pitch: -9, roll: -8, aa: 172, ae: 42, ac: 36, aw: 40, al: 0.94, open: 1.25, slit: 0.6, lookx: -36 }, 'out'], [14, { yaw: 46, x: -10, aa: 180, ae: 46 }, 'lin'], [15, { yaw: 8, x: 2, h: 30, pitch: 6, aa: 66, ae: 14, ac: 0, aw: 36, al: 0.9, lookx: -8 }, 'lin'], [16, { yaw: -26, x: 9, h: 29, pitch: 15, roll: 9, aa: -14, ae: -14, ac: 9, aw: 12, al: 0.86, lookx: 20 }, 'lin'], [17, { yaw: -34, aa: -42, aw: -8, ae: -8, ac: 8, x: 10, roll: 12 }, 'lin'], [21, { yaw: -48, aa: -96, aw: -50, ac: 30, h: 27 }, 'out'], [26, { yaw: -14, x: 3, h: 31, pitch: 4, roll: 0, aa: -20, ae: 30, ac: 90, aw: 0, open: 1, lookx: 0, slit: 1 }], [33, { ...R0 }]] as const;
const lash = keyed(R0, LASH);
// THE GAZE: it settles, its roots braced; the lids creep wide, its light goes out along the rock; it burns; shut tight, it smokes, it blinks
const gaze0 = keyed(R0, [[0, {}], [8, { h: 28, x: -4, pitch: -6, open: 0.35, slit: 0.5, lookx: 0, looky: 0, roll: 0, warn: -1, aa: 96, ac: 140 }], [9, { warn: 0 }, 'lin'], [28, { warn: 1, open: 1.5, slit: 0.35, h: 30, x: -7, pitch: -12, hot: 0.6, legs: 1.14, aa: 120, ae: 50 }], [30, { x: -3, h: 27, pitch: 12, hot: 1, open: 1.6, looky: 14 }, 'in'], [31, { warn: -1 }, 'lin'], [49, { pitch: 2, looky: 4, x: -6, h: 29 }, 'lin'], [51, { hot: 0.3, open: 0.3, x: -8, h: 26, pitch: 6 }, 'out'], [56, { open: 0.02, hot: 0, looky: 0, slit: 1 }], [66, { ...R0 }]]);
const gaze = (f: number): Pose => { const t = f / 30, u = clamp((t - 1) / 0.65), far = t >= 1 - 1e-6 && t <= 1.65 + 1e-6 ? 0.4 + 2.2 * smooth(u) : -1; return { ...gaze0(f), far, warn: f >= 9 && f < 30 ? gaze0(f).warn : -1, burnt: f < 31 ? -1 : f < 50 ? 0.05 : f < 63 ? 0.05 + (f - 49) / 14 : -1 }; };
const reel = keyed(R0, [[0, {}], [1.4, { x: -9, h: 36, pitch: -26, roll: 14, open: 1.5, slit: 0.4, lookx: -24, looky: -20, legs: 1.1, aa: 110, ae: 60, ac: 20, al: 0.9 }, 'snap'], [5, { x: -9, h: 25, pitch: 6, open: 0.1, roll: -4 }, 'in'], [12, { ...R0 }]]);
const D0 = { ...R0, over: 0, hop: 0, tipx: 0 };
// (it dies: flung open, its light beats twice, its roots give way, the husk comes down and falls open; the gold runs out of it)
const die = keyed(D0, [[0, {}], [3, { x: -7, h: 38, pitch: -30, open: 1.7, hot: 0.8, slit: 0.3, aa: 130, ae: 70, ac: 10, al: 1, legs: 1.1 }, 'snap'], [6, { hot: 0.1, h: 34 }], [8, { hot: 0.9 }], [12, { h: 21, pitch: 18, roll: 12, limp: 1, hot: 0, open: 1.2, aa: 60, ae: -4, ac: -8, al: 0.8, dust: 0.05 }, 'in'], [15, { h: 24, dust: 0.4 }, 'out'], [18, { h: 20, open: 0.7, spill: 0.4, dust: 1 }, 'in'], [19, { dust: -1 }], [30, { spill: 1, open: 0.16, slit: 1.4 }], [36, {}]]);
const fly = keyed(D0, [[0, {}], [2, { x: -9, over: 40, hop: 14, h: 34, open: 1.7, hot: 0.7, slit: 0.3, aa: 150, ae: 20, ac: 0, al: 1, legs: 0.8 }, 'snap'], [8, { over: 200, hop: 17, x: -14 }, 'lin'], [11, { over: 172, hop: 0, legs: 0.62, open: 0.9, hot: 0, ae: -40, ac: -10, al: 0.6 }, 'in'], [18, { open: 0.05, legs: 0.5 }], [24, {}]]);
const over = (g: (f: number) => Pose) => (f: number): Body => { const q = g(f); return tipped(build(q), q.x, 28, q.over, q.hop); };
// (IT HATCHES: a shut husk the size of a fist, half in the mud; it swells, splits, the roots burst out, up)
const POD: Pose = { ...R0, size: 0.46, h: 18, legs: 0.35, open: 0, al: 0.2, limp: 0.6, pitch: 12, ac: 160, aa: 90 };
const hatch = keyed(POD, [[0, {}], [5, { size: 0.5, roll: 8 }], [9, { size: 0.48, roll: -8 }], [13, { size: 0.58, roll: 4, open: 0.12 }], [15, { size: 0.55 }], [20, { size: 0.92, h: 40, legs: 0.9, limp: 0, open: 1.6, slit: 0.4, al: 0.9, ac: 10, ae: 60, pitch: -16, roll: 0, dust: 0.05 }, 'snap'], [28, { size: 1, h: 28, legs: 1.1, open: 0.8, pitch: 8, dust: 1, ac: 100 }, 'in'], [29, { dust: -1 }], [39, { ...R0 }]]);
// (asleep: shut, sunk between its folded roots, a stump in the bog)
const SLEEP: Pose = { ...REST, h: 20, open: 0, legs: 0.72, pitch: 14, roll: 8, aa: 118, ae: -14, ac: -30, aw: 90, al: 0.6 };
const wake = keyed(SLEEP, [[0, {}], [3, { open: 0.3, slit: 0.4 }], [8, { h: 39, open: 1.5, slit: 0.35, pitch: -8, roll: 0, legs: 1, aa: 80, ae: 50, ac: 70, aw: 0, al: 0.8 }, 'out'], [12, { ...R0 }]]);
const of = (g: (f: number) => Pose) => (f: number): Body => build(g(f));
export const SPAWN_POSES = { idle, lash };
export const SPAWN: Record<string, Clip> = {
  idle: { frames: 24, fps: 10, draw: of(idle), hold: steps([0, 3]) }, walk: { frames: 12, fps: 15, draw: of(walk) },
  attack: { frames: 34, fps: 30, draw: (f) => build(lash(f), f >= 15 && f <= 18 ? [0.14, 0.28, 0.42, 0.56, 0.7, 0.84].map((d) => lash(Math.max(14, f - d))) : undefined), hold: steps([0, 3], [14, 1], [19, 3]) },
  die: { frames: 37, fps: 20, draw: over(die), hold: steps([0, 2], [20, 6]) }, reel: { frames: 13, fps: 30, draw: of(reel), hold: steps([0, 1], [2, 3]) },
  gaze: { frames: 67, fps: 30, draw: of(gaze), hold: steps([0, 4], [28, 2], [30, 2], [50, 4]) }, hatch: { frames: 40, fps: 30, draw: of(hatch), hold: steps([0, 3], [14, 2], [22, 4]) },
  doze: { frames: 1, fps: 1, draw: () => build(SLEEP) }, wake: { frames: 13, fps: 30, draw: of(wake), hold: steps([0, 2]) }, fly: { frames: 25, fps: 30, draw: over(fly), hold: steps([0, 2], [12, 6]) },
};
