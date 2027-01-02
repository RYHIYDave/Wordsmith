// BORROWED ARMS, THE TWO THAT BEND (gladiator_borrowed.ts has the trident and how the keys are said).
//   THE SPIKED CHAIN   in loops in his right hand, the spiked end swinging low before him. Whipped to the left, to the right, overhead, and once full circle over his head, he down under it. It flies late and bent, winds itself round
//                      whom it meets (a curl, two metres ahead of him), is drawn taut for a moment and torn loose with his whole back; what is torn loose flies on and lies on the floor behind him, till the next blow fetches it.
//   NET AND SWORD      the net over his left forearm, its weights hanging. It lashes low; the sword stabs; it lashes high; and it is thrown open over them, its neck still in his fist, and hauled home.
// The blows land at 8, 38, 68, 98. His own sword hangs at his hip while the chain is out; with the net he has it in his right hand.
import { GF_BODY as B, GF_REST } from './gladiator_bones';
import type { GfArms, GfPosed } from './gladiator_bones';
import type { Thing } from './gladiator_arena';
import { GF_RUN } from './gladiator_gait';
import { at, mv, poseAt } from './gladiator_keys';
import type { GBones, Key, Move } from './gladiator_keys';
import { betweenBlows, freed } from './gladiator_face';
import { Bd, D, HITS, L, LF, RF, SH, TAU, W, cL, cR, fR, hung, key, nudged, sq, ways } from './gladiator_borrowed';
import type { Ks } from './gladiator_borrowed';
import { rope, whip, wound } from './gladiator_rope';
import type { Rope } from './gladiator_rope';
import { add, cross, dot, heading, len, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';

type Row = readonly [f: number, ...v: number[]];
/** Numbers that go from key to key, smoothly and never past one. */
export function track(rows: readonly Row[]): (f: number) => number[] {
  const n = rows.length, T = rows.map((r) => r[0]), Y = Array.from({ length: rows[0].length - 1 }, (_, c) => rows.map((r) => r[c + 1] as number));
  const M = Y.map((y) => { const d = T.slice(1).map((t, i) => (y[i + 1] - y[i]) / (t - T[i])); return y.map((_, i) => (i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]))); });
  return (f) => { if (f <= T[0]) return Y.map((y) => y[0]); if (f >= T[n - 1]) return Y.map((y) => y[n - 1]); let i = 0; while (f >= T[i + 1]) i++; const h = T[i + 1] - T[i], u = (f - T[i]) / h, u2 = u * u, u3 = u2 * u; return Y.map((y, c) => (2 * u3 - 3 * u2 + 1) * y[i] + (u3 - 2 * u2 + u) * h * M[c][i] + (-2 * u3 + 3 * u2) * y[i + 1] + (u3 - u2) * h * M[c][i + 1]); };
}
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v)), step = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** A fist closes square to its arm round what runs through it. */
const gripOf = (el: V3, ha: V3, way: V3): V3 => { const fd = norm(sub(ha, el)), across = sub(way, mul(fd, dot(way, fd))); return len(across) > 0.35 ? norm(across) : sq([1, 0, 0.2], fd, [0, 0, 1]); };

// --- THE SPIKED CHAIN --------------------------------------------------------------------------------------------------------------------------------------------
const LONG = 84, SHORT = 24, PARTS = 16, LOOP = 30, POST = { at: { 8: 88, 38: 97, 68: 115 } as Record<number, number>, high: 31, r: 9 } as const;
/** As it hangs from his hand and swings, `to`: degrees forward of straight down, its end a little more. */
const hangs = (hand: V3, long: number, to: number): V3[] => { const line: V3[] = [hand]; for (let i = 1; i <= PARTS; i++) line.push(add(line[i - 1], mul(heading(0, -90 + to * (0.55 + (0.7 * i) / PARTS)), long / PARTS))); return line; };
/** What is not out hangs in loops from his fist. */
function loops(hand: V3, much: number, swing: number, wrist: V3): Thing[] {
  if (much < 0.3) return [];
  const line: V3[] = [], N = Math.round(much * 26), out: V3 = norm([0, -1, 0]), fw = heading(0, swing), dn = heading(0, swing - 90); void wrist;
  for (let i = 0; i <= N; i++) { const g = (i / 26) * TAU, k = i / 26; line.push(add(hand, add(add(mul(fw, Math.sin(g) * (5.6 + 0.6 * k)), mul(dn, (1 - Math.cos(g)) * (8 - 1.5 * k))), mul(out, 2.2 - 2.9 * k)))); }
  return [{ what: 'chain', line, tail: true }];
}
type Look = (f: number) => readonly [number, number];
// (degrees to his left, up; how many pictures its end comes after his hand; how much its end hangs)
const SIDE = track([[0, 0, -72, 0.5, 0], [3, -74, -34, 1.6, 6], [6, -150, 6, 2.4, 8], [7, -158, 12, 2.6, 6], [7.6, -84, 6, 0.9, 4], [8, 14, -4, 0.26, 4], [11, 20, -6, 0.2, 2], [13, 96, 12, 1.4, 6], [17, 160, 4, 2.2, 14], [24, 176, -30, 2, 20], [33, 172, -12, 2, 14], [36.4, 166, 6, 2.2, 8], [37, 150, 10, 2.4, 6], [37.6, 76, 5, 0.9, 4], [38, -16, -4, 0.26, 4], [41, -22, -6, 0.2, 2], [43, -98, 12, 1.4, 6], [47, -160, 4, 2.2, 14], [54, -178, -30, 2, 20], [62, -180, -22, 2, 16]]);
const OVER = track([[62, 0, 202, 2, 16], [66, 0, 190, 2.2, 10], [67, 0, 150, 2.2, 8], [67.6, 0, 66, 0.8, 2], [68, 0, -12, 0.34, 2], [71, 0, -8, 0.2, 2], [74, -10, 6, 1, 8], [79, -70, -12, 1.6, 16], [86, -148, -22, 2, 18], [94, -168, -8, 2, 12], [96.4, -172, 0, 2, 10], [97, -120, 0, 1.3, 9], [98, 8, -2, 0.55, 15], [99, 118, -1, 0.55, 15], [100, 214, 0, 0.6, 14], [101.4, 292, 0, 0.8, 14], [104, 336, -8, 1.2, 16], [109, 356, -66, 1.2, 6]]);
/** ... and the twirl at his side with which it goes back into loops: once over in the line he faces. */
const TWIRL = track([[109, 0, -66, 1.2, 6], [113, 0, 40, 0.8, 0], [116, 0, 150, 0.8, 0], [119, 0, 236, 0.8, 0], [123, 0, 290, 0.6, 0], [130, 0, 290, 0.4, 0]]);
const looks = (f: number): number[] => (f < 62 ? SIDE(f) : f < 109 ? OVER(f) : TWIRL(f)), chainLong = track([[0, SHORT], [1.4, 30], [5, LONG], [104, LONG], [109, 50], [113, 38], [119, 30], [124, SHORT], [130, SHORT]]);
const HELD = [[8, 1], [38, -1], [68, -1]] as const, SWING0 = 24;
const chainWants = (f: number, hand: V3): V3[] => {
  const long = chainLong(f)[0];
  if (f > 124 || f < 0.01) return hangs(hand, long, SWING0);
  for (const [h, way] of HELD) if (f >= h + 0.45 && f <= h + 3) { const u = clamp((f - h - 0.4) / 1.5); return wound(hand, [POST.at[h], 0, h === 68 ? POST.high + 6 : POST.high], POST.r, 0.42 + 0.62 * u, PARTS, long, way, 7 * (1 - u) * (1 - u), h === 68 ? -9 : -7); }
  const [, , late, droop] = looks(f), look: Look = (g) => looks(g) as unknown as [number, number], q = whip(hand, PARTS, long, late, look, f);
  // (its end hangs: each piece a little lower than the one before it)
  let z = 0; return q.map((v, i) => { if (i) z += (Math.sin((droop * 1.6 * i * D) / PARTS) * long) / PARTS; return [v[0], v[1], Math.max(2, v[2] - z)] as V3; });
};
/** How much the blow has its way with it: all of it in the cut and while it is round them; hardly any as it lies behind him. */
const chainPull = (f: number): number => { if (f < 0.01 || f > 127) return 1; if (f < 6) return 0.5; for (const h of [8, 38, 68]) { if (f >= h - 1.5 && f <= h + 2.9) return 1; if (f > h + 2.9 && f < h + 8) return 0.42; if (f >= h - 8 && f < h - 1.5) return 0.34; } if (f >= 90 && f < 96) return 0.34; if (f >= 96 && f <= 101.5) return 1; if (f > 101.5) return f > 109 ? 0.62 : 0.45; return 0.05; };
const C_REST: GBones = { ...GF_REST, pin: 0, faceUp: 8, rhIn: 1, rhx: 9, rhy: -11.5, rhz: -17.4, re: -10, wAz: 0, wEl: 0 };
const standC = (i: number): GBones => { const a = (i / 96) * TAU, b = 0.5 - 0.5 * Math.cos(a * 2), w = Math.sin(a), R = C_REST; return { ...R, py: R.py + w, px: R.px + 0.3 * w, pz: R.pz + 0.55 * b, roll: R.roll - 1.4 * w, side: R.side + 1.6 * w, bend: R.bend - 2.2 * b, twist: R.twist + 1.5 * w, faceUp: R.faceUp + b, faceTilt: 3 * w, rhx: R.rhx + 0.9 * Math.sin(a * 3), rhz: R.rhz + 0.8 * b, lhz: R.lhz + 0.6 * b, sEl: R.sEl + 1.5 * b }; };
const runC = (i: number): GBones => { const u = i / GF_RUN.n, c = Math.cos(u * TAU), low = Math.cos(2 * u * TAU); return { ...GF_RUN.at(i), pin: 0, twist: 22 * c, rhIn: 1, rhx: 9 + 2.5 * c, rhy: -7.5, rhz: -13 + 0.9 * low, re: 0, wAz: 0, wEl: 0 }; };
const S_LEFT: Ks = { ...L(14.4, 5, 2.4, 20), ...SH(40, 10) };
export const C_KEYS: Key[] = [
  key(0, {}, false),
  // ONE, TO THE LEFT. Folded: the fist thrown back behind his right ear, the elbow bent, the chain out behind him; the shield toward them
  key(3.4, { ...Bd(-4, -0.6, -6.4, -24, -4, -22, -2, 5), ...L(11, 9, -6, 8), ...SH(36, 8), ...fR(-5, -15, -4, 20), ...RF(5, -6.6, 2.6, -9, -13), ...LF(-8, 7, 34), lk: 28, rk: -13 }),
  key(6, { ...Bd(-9.6, -0.8, -8.6, -43, -8, -44, -5, 10), ...S_LEFT, ...cR(-3, -3, 9.6, 36), ...RF(6.4, -6, 5, -16, -14), ...LF(-10, 6, 31), lk: 23, rk: -13 }),
  key(7, { ...Bd(-11.6, -1, -9.4, -47, -10, -49, -7, 11), ...S_LEFT, ...cR(-5, -4, 10, 38), ...RF(7, -6, 6, -17, -15), ...LF(-10.6, 6, 30), lk: 22, rk: -14 }, false),
  key(8, { ...Bd(20, 0, -10, 24, 13, 24, 6, -2), ...L(-5, 16, -2, 0), ...SH(98, 8), ...fR(20, 0, 2, 40), ...RF(28, -8, 0, 0, -3), ...LF(-10.6, 7, 48, 40, 3.6), lk: 29, rk: 1 }),
  key(9, { ...Bd(21.6, 0.6, -11.6, 30, 14, 30, 8, -3), ...L(-8, 14.6, -1, 8), ...SH(108, 8), ...fR(19.4, 4, 0.6, 40), ...RF(28, -8, 0, 0, -1), ...LF(-10, 7, 51, 42, 3.8), lk: 31, rk: 4 }),
  // (it has them: he sits back into it, and then the arm folds and his back goes round: out of them)
  key(10.8, { ...Bd(17, 0.8, -12.8, 34, 6, 32, 4, -4), ...L(-7, 14, 0, 12), ...SH(112, 8), ...fR(17.4, 5, 0, 40), ...RF(28, -8, 1.4, -9, 0), ...LF(-9, 7.2, 51, 24, 2.2), lk: 32, rk: 5 }),
  key(12.6, { ...Bd(10.6, 1.4, -12, 44, -2, 40, 0, -6), ...cL(4, 12, -7, 10), ...SH(112, 8), ...fR(6.6, 12, -1, 34), ...RF(27, -8, 3, -13, 1), ...LF(-8, 7.4, 51, 8, 0.8), lk: 33, rk: 6 }),
  key(16, { ...Bd(7.4, 2, -11.6, 47, -3, 40, 0, -7), ...cL(4.6, 10.6, -4, 30), ...SH(128, 8), ...fR(3.4, 12, -3.4, 30), ...RF(24, -8, 2, -8, 2), ...LF(-7, 7.6, 50), lk: 34, rk: 6 }),
  key(22, { ...Bd(8, 2.2, -12, 45, 0, 36, 3, -6), ...cL(5.4, 10, -4, 30), ...SH(127, 8), ...fR(4, 11.6, -4.6, 30), ...RF(21, -7.6, 0, 0, 2), ...LF(-7, 7.8, 50), faceUp: 9, lk: 34, rk: 5 }),
  // TWO, TO THE RIGHT. Folded: the fist at his left shoulder, the right shoulder toward them, all of him on the left leg
  key(30, { ...Bd(-6.4, 2.1, -12, 46, -5, 40, 2, -7), ...cL(3, 9.4, -2, 30), ...SH(130, 8), ...fR(6, 12, 2.6, 30), ...RF(13, -7, 4.6, -15, 0), ...LF(-10.6, 8, 47), lk: 35, rk: 0 }),
  key(36, { ...Bd(-9.4, 2, -14, 50, -8, 44, 4, -8), ...cL(2.6, 9.4, -1.4, 30), ...SH(134, 8), ...fR(4.6, 11.6, 4, 30), ...RF(13, -7, 6.6, -18, -2), ...LF(-11, 8, 46), lk: 37, rk: -2 }, false),
  key(37, { ...Bd(-8, 1.6, -12.6, 34, -2, 52, 4, -6), ...cL(1, 10, -1, 20), ...SH(128, 8), ...fR(8, 9, 4.6, 26), ...RF(23, -7, 4, -14, -4), ...LF(-10.4, 7.4, 46, 14, 1.3), lk: 30, rk: -4 }),
  key(38, { ...Bd(24, 0, -11, -20, 15, -22, 4, 3), ...L(8, 15, -4, 0), ...SH(66, 8), ...fR(20.2, -2, 2, 8), ...RF(36, -6, 0, 0, -4), ...LF(-7, 5, 42, 44, 4), rk: -4, lk: 16 }),
  key(39, { ...Bd(26, -0.6, -12.6, -30, 16, -30, 6, 4), ...L(9, 14.4, -5, 4), ...SH(58, 8), ...fR(18.6, -7, 0.6, 6), ...RF(36, -6, 0, 0, -4), ...LF(-5, 5, 42, 46, 4.2), rk: -4, lk: 16 }),
  key(40.8, { ...Bd(21, -0.8, -13.8, -36, 7, -34, 2, 5), ...L(10, 13, -5, 10), ...SH(52, 8), ...fR(16, -9.6, 0, 6), ...RF(36, -6, 1.2, -8, -5), ...LF(-4, 5.4, 42, 26, 2.4), rk: -6, lk: 20 }),
  key(42.6, { ...Bd(14, -1, -13, -46, -2, -42, -2, 8), ...L(12.6, 9, -3, 16), ...SH(40, 9), ...fR(-2, -18, -1, 14), ...RF(35, -6.4, 3.4, -13, -8), ...LF(-4, 6, 40, 8, 0.8), rk: -10, lk: 24 }),
  key(46, { ...Bd(10.6, -1.2, -12.4, -50, -3, -43, -1, 9), ...L(13, 8, -3, 20), ...SH(36, 9), ...fR(-7, -15.4, -5, 16), ...RF(32, -7, 2, -8, -10), ...LF(-4, 6.4, 38), rk: -12, lk: 25 }),
  key(52, { ...Bd(11, -1.2, -12.6, -48, 0, -40, 3, 8), ...L(12.6, 8.6, -4, 20), ...SH(40, 8), ...fR(-7.6, -14, -8.4, 14), ...RF(29, -7.4, 0, 0, -12), ...LF(-4, 7, 38), faceUp: 9, rk: -14, lk: 26 }),
  // THREE, OVERHEAD. Folded: the fist behind his crest, the back bent like a bow, the chain down behind him; the shield held out at them
  key(60, { ...Bd(1.6, -0.6, -7, -36, -11, -30, -13, 7), ...L(15.6, 4, 6, 20), ...SH(30, 14), ...cR(-7, -5, 12, 40), ...RF(13, -7, 0, 0, -26), ...LF(4, 7, 22, -10, 3), lk: 16, rk: -28 }),
  key(66, { ...Bd(-3, -0.8, -7.6, -40, -14, -34, -17, 8), ...L(16.4, 3, 8, 20), ...SH(26, 16), ...cR(-9, -4.6, 12.6, 42), ...RF(10, -7, 0, 0, -32), ...LF(8, 7, 18, -16, 5.4), lk: 12, rk: -32 }, false),
  key(67, { ...Bd(4, -0.6, -4, -26, -6, -38, -14, 6), ...L(12, 9, 6, 16), ...SH(56, 12), ...cR(-3, -2, 17, 40), ...RF(10, -7, 1.6, 18, -26), ...LF(22, 7, 12, -12, 4), lk: 14, rk: -22 }),
  key(68, { ...Bd(31, 0, -12, 12, 26, 10, 14, -2), ...L(-7, 14, -3, 0), ...SH(112, 8), ...fR(19.4, 3, 4, 20), ...RF(13, -7, 4, 46, -14), ...LF(41, 7, 6), lk: 8, rk: -2 }),
  key(69, { ...Bd(33, 0, -14.4, 16, 30, 12, 18, -2), ...L(-9, 13, -3, 0), ...SH(118, 8), ...fR(18.6, 4, 0, 20), ...RF(14, -7, 4.4, 50, -12), ...LF(41, 7, 6), lk: 8, rk: 0 }),
  key(71, { ...Bd(29, 0, -16, 12, 22, 6, 14, 0), ...L(-4, 14, -4, 6), ...SH(104, 8), ...fR(17.4, 2, -2, 16), ...RF(16, -7, 3, 34, -18), ...LF(41, 7, 8), lk: 10, rk: -6 }),
  // (home with it, past his right hip)
  key(75, { ...Bd(20.6, -0.4, -14, -18, 4, -22, 2, 4), ...L(9, 12, -5, 12), ...SH(60, 8), ...fR(1, -14, -6, 14), ...RF(17, -7, 0.6, 6, -28), ...LF(40, 7, 14, -10, 1.4), lk: 14, rk: -20 }),
  key(80, { ...Bd(17, -0.8, -14, -42, 1, -36, 2, 8), ...L(12.6, 8, -3, 18), ...SH(40, 9), ...fR(-6, -14, -8, 14), ...RF(17, -7, 0, 0, -34), ...LF(38, 7, 18, -4, 0.5), faceUp: 9, lk: 16, rk: -26 }),
  // FOUR, FULL CIRCLE. Folded: low, far round to his right, the fist out behind him; then up, and the chain goes once about over his bowed head
  key(90, { ...Bd(13, -0.8, -16, -52, 2, -46, 5, 11), ...L(14.6, 4, 2, 20), ...SH(28, 10), ...fR(-12, -11, -2, 20), ...RF(16, -8, 0, 0, -40), ...LF(36, 7, 16), lk: 15, rk: -30 }),
  key(96, { ...Bd(11, -0.8, -18, -57, 1, -50, 7, 13), ...L(15, 3, 3, 20), ...SH(24, 10), ...fR(-13.6, -10, 1, 20), ...RF(15, -8, 0, 0, -44), ...LF(36, 7, 15), lk: 14, rk: -34 }, false),
  key(97, { ...Bd(17, 0, -17, -24, 7, -32, 4, -4), ...L(8, 15, 0, 10), ...SH(76, 8), ...fR(-2, -9, 17, 30), ...RF(16, -9, 1, 10, -32), ...LF(38, 9, 20), faceTilt: -4, faceUp: 0, lk: 20, rk: -24 }),
  key(98, { ...Bd(24, 2, -18.6, 10, 11, 8, 8, -3), ...L(-4.1, 18.4, -3, 0), ...SH(100, 8), ...fR(6.9, 0.6, 20.4, 30), ...RF(16, -10, 1.6, 18, -20), ...LF(40, 10, 26), faceTilt: -3, faceUp: 2, lk: 24, rk: -12 }),
  key(99, { ...Bd(24, 3, -18.6, 26, 9, 12, 8, -3), ...L(-8.2, 16.8, -4.1, 0), ...SH(112, 8), ...fR(5.4, 8.9, 19.2, 30), ...RF(17, -10, 2, 22, -14), ...LF(40, 10, 30), faceTilt: -3, faceUp: 3, lk: 27, rk: -6 }),
  key(100, { ...Bd(22, 2, -17.6, 16, 5, 4, 5, -3), ...L(-4.8, 18.2, -5.4, 0), ...SH(102, 8), ...fR(-4.6, 1.7, 21.1, 30), ...RF(18, -10, 1.6, 16, -18), ...LF(40, 10, 28), faceTilt: -3, faceUp: 3, lk: 26, rk: -12 }),
  key(101.4, { ...Bd(20, 0.6, -15, -6, 3, -10, -2, -6), ...L(5, 16.2, -6.3, 0), ...SH(82, 8), ...fR(-3, -12.7, 15.3, 20), ...RF(18, -10, 0, 0, -26), ...LF(39, 9.4, 24), faceTilt: -3, faceUp: 2, lk: 23, rk: -20 }),
  key(104, { ...Bd(18, -1, -12, -18, 2, -22, -2, 2), ...L(9, 14, -9, 0), ...SH(66, 8), ...fR(5, -17, 3, 10), ...RF(18, -9.6, 0, 0, -30), ...LF(38, 9, 20), faceUp: 5, lk: 20, rk: -24 }),
  // (up; it runs round at his side and back into his hand, while he looks at the rows)
  key(111, { ...Bd(11, -1.4, -6, -8, -3, -16, -9, 0), ...L(5, 15, -13, -12), ...SH(58, 7), ...fR(11, -13.6, -5, 6), ...RF(12, -9, 2, -8, -20), ...LF(20, 9, 30, 8, 0.8), faceUp: 13, lk: 26, rk: -20 }),
  key(118, { ...Bd(4, -1.6, -4.2, 8, -4, -19, -9, -4), ...L(5, 13, -13, -16), ...SH(50, 7), ...fR(10, -12.6, -11, 0), ...RF(6, -9, 0.6, -3, -15), ...LF(2, 9.4, 38, 4, 0.3), faceUp: 13, lk: 31, rk: -15 }),
  key(130, {}, false),
];
export const flailBones = (name: 'chain_chain' | 'net_chain', keys: readonly Key[], arms: GfArms = 'shield'): Move => freed(mv(130, nudged(name, keys), { rest: name === 'net_chain' ? N_REST : C_REST, order: HITS, arms }), at, betweenBlows(HITS, 3));
let CB: Move | null = null;
const chainBones = (): Move => (CB ??= flailBones('chain_chain', C_KEYS));
const CHAIN_ROPE: Rope = { n: 130, parts: PARTS, r: 2, end: 6, heavy: 3, him: (f) => poseAt(chainBones(), f), hand: 'R', long: (f) => chainLong(f)[0], want: chainWants, pull: chainPull };
const swingC = (i: number): number => SWING0 + 11 * Math.sin((i / 96) * TAU * 3), swingR = (i: number): number => 34 + 13 * Math.sin((i / GF_RUN.n) * TAU * 2 + 1);
const chainHas = (line: (p: GfPosed, f: number) => V3[], much: (f: number) => number, swing: (f: number) => number): NonNullable<Move['also']> => (p, f, m) => {
  const l = line(p, f), before = poseAt({ ...m, also: undefined }, m.loop ? f - 2 : Math.max(0, f - 2)), way = norm(sub(l[2], l[0]), [0, 0, -1]), held = much(f);
  return { ...p, arena: [{ what: 'chain', line: l }, ...loops(p.s.handR, held, swing(f) * 0.35, p.s.elbowR)], ...hung(p, before, m.arms === 'two'), grips: { R: held > 0.9 ? gripOf(p.s.elbowR, p.s.handR, [1, 0, 0.15]) : gripOf(p.s.elbowR, p.s.handR, way) } };
};
const between = (all: readonly (readonly V3[])[], f: number): V3[] => { const i = Math.min(all.length - 1, Math.floor(f)), j = Math.min(all.length - 1, i + 1), u = f - i; return u < 1e-6 ? [...all[i]] : all[i].map((v, k) => lerp3(v, all[j][k], u)); };

// --- NET AND SWORD -----------------------------------------------------------------------------------------------------------------------------------------------
type Of = (r: number, a: number) => V3;
const N_PARTS = 9, N_LONG = 50;
/** Over his left forearm, on the side away from the shield, its weights hanging: two layers of it, in folds. */
function draped(p: GfPosed, swing: number): Of {
  const s = p.s, fd = norm(sub(s.handL, s.elbowL)), level = norm([fd[0], fd[1], 0], [1, 0, 0]), inn0 = p.shield ? mul(p.shield.n, -1) : mul(s.chest[1], -1), inn = sq([inn0[0], inn0[1], 0], level, mul(s.chest[1], -1)), mid = lerp3(s.elbowL, s.handL, 0.84), out = heading(0, 0);
  return (r, a) => { const x = Math.cos(a), y = Math.sin(a), k = clamp(r / 0.28), h = clamp((r - 0.28) / 0.72), fold = Math.sin(a * 5 + 1), top = add(mid, mul(fd, (x * 10 + 2.5) * k * (1 - 0.1 * h)));
    return add(top, add(add(mul(inn, (1 - Math.cos(k * Math.PI * 0.5)) * 2.6 + 2 * Math.sin(k * Math.PI * 0.5) + (y > 0 ? 4 : -0.5) * h + 0.7 * fold * h), [0, 0, 3.6 * Math.cos(k * Math.PI * 0.5) - h * (18 - 3.6 * y + 1.6 * fold)]), mul(out, swing * h * h * 4 + 0.9 * fold * h))); };
}
/** Gathered along a line from his fist, `wide` at its leaden end, turning as it goes. */
function trailing(line: readonly V3[], wide: number, spin: number): Of {
  const n = line.length - 1, at_ = (u: number): { c: V3; d: V3 } => { const w = clamp(u) * n, i = Math.min(n - 1, Math.floor(w)); return { c: lerp3(line[i], line[i + 1], w - i), d: norm(sub(line[Math.min(n, i + 1)], line[Math.max(0, i - 1)])) }; };
  return (r, a) => { const { c, d } = at_(0.03 + 0.97 * r ** 0.8 * (1 - 0.1 * (0.5 + 0.5 * Math.sin(a * 5 + 1)))), x = sq([0, 0, 1], d, [0, 1, 0]), y = cross(d, x), g = a + spin - 1.1 * (1 - r), b = 1.3 + wide * r ** 1.5 * (1 + 0.16 * Math.sin(a * 3 + spin)), q = add(c, add(mul(x, Math.cos(g) * b * 0.8), mul(y, Math.sin(g) * b))); return [q[0], q[1], Math.max(1, q[2])]; };
}
/** Thrown open: a neck of twisted cord from his fist to its middle, and from there a round roof that comes down on them: `c` its middle, `R` how wide, `dome` how high its middle over its rim. */
function opened(hand: V3, c: V3, R: number, dome: number, spin: number, rim: number): Of {
  const top: V3 = [c[0], c[1], rim + dome], NECK = 0.16;
  return (r, a) => { const g = a + spin; if (r < NECK) { const u = r / NECK, m = lerp3(hand, top, u); return [m[0] + 0.8 * Math.cos(g + u * 5), m[1] + 0.8 * Math.sin(g + u * 5), m[2] - 6 * u * (1 - u)]; } const q = (r - NECK) / (1 - NECK), w = R * q * (1 + 0.06 * Math.sin(a * 3 + 1)), lag = -0.5 * q; return [c[0] + Math.cos(g + lag) * w, c[1] + Math.sin(g + lag) * w, Math.max(0.9, rim + dome * (1 - q * q) * (1 + 0.1 * Math.sin(a * 4)) + (rim > 2 ? 2.4 * Math.sin(a * 5 + 2) * q : 0))]; };
}
const mixOf = (A: Of, Z: Of, u: number): Of => (u <= 0 ? A : u >= 1 ? Z : (r, a) => lerp3(A(r, a), Z(r, a), u));
const NET_LOOK = track([[0, 60, -80, 0.6, 0], [3, 120, -46, 1, 0], [6, 168, -20, 1.6, 0], [7, 176, -16, 1.8, 0], [7.6, 90, -18, 0.7, 0], [8, 6, -20, 0.5, 0], [9, -78, -14, 0.9, 0], [12, -128, -14, 1.2, 4], [16, -110, -40, 1.2, 6], [22, -60, -78, 1, 0], [30, 0, -84, 1, 0], [40, 90, -60, 1, 0], [52, 150, -50, 1, 4], [60, 184, -34, 1.6, 6], [66, 190, -24, 1.8, 6], [67, 186, 10, 1.8, 2], [67.6, 96, 6, 0.7, 0], [68, 4, -4, 0.5, 0], [69, -92, -4, 0.9, 0], [72, -146, -12, 1.3, 6], [78, -150, -40, 1.2, 8], [88, -120, -52, 1, 6], [94, -112, -34, 1.2, 6], [96.4, -106, -20, 1.4, 4], [97, -60, -4, 1, 0], [98, 0, 6, 0.3, 0], [110, 0, -22, 0.1, 0], [114, 4, -18, 0.3, 0], [118, 40, -30, 1, 6], [124, 70, -78, 1, 2], [130, 60, -82, 1, 0]]);
const netLong = track([[0, 26], [4, 40], [7, N_LONG], [12, N_LONG], [20, 34], [26, 27], [44, 27], [56, 40], [64, N_LONG], [72, N_LONG], [82, 42], [96, 46], [97, 54], [98, 62], [110, 62], [114, 44], [118, 36], [124, 28], [130, 26]]), netWide = track([[0, 8], [6, 9], [7, 10], [8, 17], [9, 15], [14, 9], [60, 9], [67, 11], [68, 18], [69, 16], [74, 9], [96, 9], [97, 20], [98, 24], [110, 12], [118, 9], [130, 8]]);
/** How much of it is on his forearm (1) and not in the air (0). */
const netOn = track([[0, 1], [3.4, 0], [14, 0], [25, 1], [44, 1], [55, 0], [112, 0], [116, 0], [127, 1], [130, 1]]);
/** The throw: how open it is (0: a tail from his hand; 1: a roof over them), where its middle is before him, how wide, its middle over its rim, its rim over the floor. */
const THROW = track([[96.4, 0, 30, 8, 10, 30], [97, 0.5, 56, 17, 16, 46], [98, 1, 84, 29, 20, 32], [99, 1, 88, 33, 24, 15], [100, 1, 89, 34, 22, 4], [101, 1, 89, 34, 13, 0.6], [104, 1, 89, 33, 7, 0.6], [109, 1, 88, 32, 6, 0.6], [112, 0.55, 70, 20, 12, 1], [115, 0, 44, 12, 12, 4]]);
const N_REST: GBones = { ...GF_REST, pin: 0, faceUp: 8, lhIn: 1, lhx: 13.6, lhy: 8.4, lhz: -10.6, le: 4, sAz: 80, sEl: 6, rhIn: 1, rhx: 6.4, rhy: -8.6, rhz: -15.4, re: -16, wAz: 0, wEl: -16 };
const standN = (i: number): GBones => { const a = (i / 96) * TAU, b = 0.5 - 0.5 * Math.cos(a * 2), w = Math.sin(a), R = N_REST; return { ...R, py: R.py + w, px: R.px + 0.3 * w, pz: R.pz + 0.55 * b, roll: R.roll - 1.4 * w, side: R.side + 1.6 * w, bend: R.bend - 2.2 * b, twist: R.twist + 1.5 * w, faceUp: R.faceUp + b, faceTilt: 3 * w, lhz: R.lhz + 0.7 * b, rhz: R.rhz + 0.8 * b, rhx: R.rhx + 0.5 * w, wEl: R.wEl + 3 * Math.sin(a + 0.7), wAz: 2 * Math.cos(a + 0.7) }; };
const runN = (i: number): GBones => { const u = i / GF_RUN.n, c = Math.cos(u * TAU), low = Math.cos((u - 0.14) * 2 * TAU), q = GF_RUN.at(i); return { ...q, pin: 0, lhIn: 1, lhx: 12 - 1.6 * c, lhy: 5, lhz: -9 + 0.8 * low, le: 4, sAz: 74, sEl: 6, wAz: 3 * c }; };
export const N_KEYS: Key[] = [
  key(0, {}, false),
  // ONE, THE NET LOW. Folded: the chest full to his left, the left fist far behind his hip, the net out behind him; the sword before him
  key(4, { ...Bd(-4.6, 0.6, -8, 32, 0, 28, 3, 5), ...L(-9, 12.4, -10.8, 0), ...SH(126, 6), ...fR(13, -0.6, -7.2, 10), ...W(0, -6), ...RF(10, -7, 3, -11, -10), ...LF(-8, 7.4, 42), faceUp: 12, lk: 34, rk: -9 }),
  key(6, { ...Bd(-9, 1, -11, 46, -2, 42, 5, -8), ...L(-15, 5, -8.6, 0), ...SH(146, 6), ...fR(13.4, -2, -8, 10), ...W(1, -8), ...RF(10.6, -7, 5, -16, -10), ...LF(-11.4, 7.4, 42), lk: 36, rk: -8 }),
  key(7, { ...Bd(-10.4, 1, -12, 49, -2, 45, 6, -9), ...L(-16.4, 3, -8, 0), ...SH(152, 6), ...fR(13, -2.6, -7.6, 10), ...W(0, -9), ...RF(10.8, -7, 6, -17, -10), ...LF(-12, 7.4, 42), lk: 36, rk: -8 }, false),
  key(8, { ...Bd(19, 0, -17, -22, 21, -24, 12, 3), ...L(18, 1, -9.6, 0), ...SH(60, -14), ...fR(2, -14, -7, 20), ...W(-66, -4), ...RF(31, -8, 0, 0, -2), ...LF(-12, 6, 50, 42, 3.8), rk: -4, lk: 26 }),
  key(9, { ...Bd(21, -1, -18.4, -38, 22, -38, 14, 4), ...L(12, -13, -9, 0), ...SH(-20, -14), ...fR(-4, -13.6, -8, 20), ...W(-112, -8), ...RF(31, -8, 0, 0, 0), ...LF(-11, 6, 53, 43, 3.9), rk: -2, lk: 28 }),
  key(12, { ...Bd(21.4, -1.8, -18, -46, 18, -43, 13, 5), ...L(7, -14, -6.6, 10), ...SH(-34, -8), ...cR(4, -11, -11, 0), ...W(-132, -14), ...RF(31, -8, 0, 0, 1), ...LF(-8, 6, 53, 34, 3), rk: -2, lk: 28 }),
  key(17, { ...Bd(17.4, -1.8, -15, -46, 11, -43, 9, 6), ...L(11, -9, -3, 16), ...SH(-8, 4), ...cR(1, -9, -8, 10), ...W(-106, -8), ...RF(30, -8, 0, 0, -3), ...LF(-6, 6, 48, 20, 1.8), faceUp: 8, rk: -6, lk: 26 }),
  // TWO, THE SWORD. Folded as for his long thrust: the fist at his hip, the elbow far behind; the net arm up before him like a second shield
  key(28, { ...Bd(-6, -0.4, -14, -48, -4, -42, 4, 9), ...L(14.6, 2, 0, 24), ...SH(22, 8), ...fR(-5.4, -10.2, -5.8, 10), ...W(-8, 2), ...RF(11, -6, 6.4, -15, -10), ...LF(-13, 6.6, 36), lk: 29, rk: -6 }),
  key(36, { ...Bd(-10.6, 0, -16.4, -53, -9, -46, 6, 11), ...L(15, 2, 1.4, 28), ...SH(18, 9), ...fR(-6.8, -9.8, -4.6, 10), ...W(-4, 2), ...RF(11, -5.6, 7, -17, -10), ...LF(-13, 6.6, 34), lk: 29, rk: -4 }, false),
  key(37, { ...Bd(-9.6, 0.4, -14.6, -38, -2, -55, 7, 9), ...L(12, 7, 2, 18), ...SH(50, 9), ...fR(-7, -9.8, -4.6, 10), ...W(-3, 1), ...RF(23, -6.6, 6, -14, -8), ...LF(-14, 7, 40, 16, 1.5), lk: 29, rk: -4 }),
  key(38, { ...Bd(23, 0, -15, 42, 24, 34, 11, 0), ...L(-10, 14, -3, 0), ...SH(126, 6), ...fR(20.4, 3, 0.6, 0), ...W(0, 1), ...RF(36, -8.6, 0, 0, -4), ...LF(-15, 8.4, 56, 45, 4.2), rk: 0, lk: 27 }),
  key(39, { ...Bd(25, 0, -16.4, 48, 26, 39, 13, 0), ...L(-12, 13, -3, 0), ...SH(134, 6), ...fR(20.6, 3.4, 0, 0), ...W(0, 0), ...RF(36, -8.6, 0, 0, -4), ...LF(-13, 8.4, 58, 48, 4.6), rk: 0, lk: 27 }),
  key(43, { ...Bd(26, 0.4, -17, 47, 24, 38, 13, -1), ...L(-10, 13, -4, 0), ...SH(132, 6), ...fR(18, 1, -2, 4), ...W(0, 0), ...RF(36, -8.6, 0, 0, -3), ...LF(-10, 8.4, 57, 42, 3.9), rk: 1, lk: 29 }),
  key(49, { ...Bd(19, 1, -14.6, 44, 13, 38, 7, -4), ...L(-7, 14, -5, 0), ...SH(126, 6), ...fR(13, -1, -7, 10), ...W(1, -5), ...RF(32, -8, 0, 0, -3), ...LF(-9, 8, 54, 28, 2.5), faceUp: 8, rk: 0, lk: 32 }),
  // THREE, THE NET HIGH. Folded: the left fist at his ear, the net down his back
  key(62, { ...Bd(-8, 1.2, -9, 46, -8, 44, -5, -10), ...cL(-5, 2.4, 10, 40), ...SH(118, 10), ...fR(13.4, -2, -8, 10), ...W(1, -8), ...RF(12, -7, 5, -16, -9), ...LF(-13, 7.4, 42), lk: 34, rk: -7 }),
  key(66, { ...Bd(-12.2, 1.2, -13, 50, -11, 48, -8, -12), ...cL(-6.4, 2, 10.6, 40), ...SH(122, 12), ...fR(13, -2.6, -7.6, 10), ...W(0, -9), ...RF(12, -7, 6.4, -18, -10), ...LF(-13.6, 7.4, 42), lk: 34, rk: -8 }, false),
  key(67, { ...Bd(-10, 1, -8.4, 24, -4, 56, -4, -8), ...cL(-5, 9, 11, 34), ...SH(112, 10), ...fR(9, -9, -8, 10), ...W(-26, -4), ...RF(21, -7, 4, -16, -8), ...LF(-13, 6.6, 42, 18, 1.6), rk: -10, lk: 27 }),
  key(68, { ...Bd(25, 0, -9.6, -26, 13, -28, 5, 2), ...L(19, 0, 6.4, 30), ...SH(60, 10), ...fR(1, -14, -8, 20), ...W(-76, -6), ...RF(36, -7, 0, 0, -2), ...LF(-13, 6, 50, 42, 3.8), rk: -4, lk: 24 }),
  key(69, { ...Bd(27, -1, -11.4, -40, 15, -40, 8, 3), ...L(12.6, -13, 2.4, 30), ...SH(-20, 8), ...fR(-5, -13, -9, 20), ...W(-118, -10), ...RF(36, -7, 0, 0, 0), ...LF(-11, 6, 53, 43, 3.9), rk: -2, lk: 26 }),
  key(72.6, { ...Bd(27.6, -2, -13.6, -47, 15, -44, 10, 5), ...L(6.4, -14, -4, 20), ...SH(-36, 4), ...cR(4, -11, -11, 0), ...W(-136, -14), ...RF(36, -7, 0, 0, 1), ...LF(-7, 6, 54, 35, 3.1), rk: 0, lk: 28 }),
  key(79, { ...Bd(21, -2, -14, -49, 11, -45, 9, 7), ...L(5, -13.4, -4.4, 20), ...SH(-34, 4), ...cR(3, -12, -10, 4), ...W(-140, -14), ...RF(33, -7, 0, 0, -2), ...LF(-6, 6, 50, 24, 2.2), faceUp: 8, rk: -3, lk: 28 }),
  // FOUR, THE THROW. Folded: low on the back leg, the net gathered at his right hip under the elbow of the sword arm; then the arm goes up and out, and it opens
  key(90, { ...Bd(-1, -1, -16.6, -51, 3, -46, 7, 10), ...L(1.4, -13, -3, 24), ...SH(-34, 4), ...cR(-1, -14, -8, 8), ...W(-132, -10), ...RF(16, -7, 2.4, -9, -12), ...LF(-10, 6.4, 40), rk: -8, lk: 30 }),
  key(96, { ...Bd(-4, -1, -18.4, -55, 1, -49, 9, 12), ...L(-0.6, -13, -2.6, 26), ...SH(-36, 4), ...cR(-3, -14, -7, 8), ...W(-130, -8), ...RF(16, -7, 3.4, -11, -14), ...LF(-10, 6.4, 38), rk: -6, lk: 31 }, false),
  key(97, { ...Bd(4, -0.6, -15, -30, 5, -52, 6, 8), ...L(13, -8, 0, 14), ...SH(0, 4), ...cR(-5, -14, -4, 8), ...W(-128, 0), ...RF(28, -7.6, 4, -14, -8), ...LF(-10, 6.4, 40, 18, 1.6), rk: -6, lk: 27 }),
  key(98, { ...Bd(30, 0, -11, 12, 12, 6, -3, 3), ...L(17.9, 5.9, 8.1, 4), ...SH(70, 14), ...fR(-9.9, -11.1, 1.9, 10), ...W(-146, 12), ...RF(41, -8, 0, 0, -4), ...LF(-9, 7, 50, 44, 4), rk: -4, lk: 27, faceUp: 8 }),
  key(99, { ...Bd(32.6, 0, -11, 22, 14, 14, -3, 4), ...L(18.2, 7.1, 4.9, 4), ...SH(76, 12), ...fR(-11.8, -8.9, 1.1, 10), ...W(-152, 10), ...RF(41, -8, 0, 0, -4), ...LF(-7, 7.4, 52, 46, 4.2), rk: -3, lk: 28, faceUp: 9 }),
  key(104, { ...Bd(32, 0.4, -12, 20, 10, 10, -3, 4), ...L(17.3, 6.0, -1.0, 6), ...SH(72, 8), ...fR(-6.9, -13.0, -4.0, 10), ...W(-132, 0), ...RF(41, -8, 0, 0, -6), ...LF(0, 8, 50, 30, 2.7), rk: -5, lk: 30, faceUp: 10 }),
  // (and home with it: the elbow goes back, he after it)
  key(109, { ...Bd(26, 0.6, -12, 10, 2, 2, -3, 4), ...L(16.6, 5.9, -4.0, 6), ...SH(68, 6), ...fR(2.0, -13.2, -8.0, 0), ...W(-72, -4), ...RF(39, -8, 2, -8, -8), ...LF(5, 8.4, 46, 10, 0.9), rk: -8, lk: 32, faceUp: 10 }),
  key(113, { ...Bd(16, 1, -12, 32, -8, 22, -5, 3), ...L(-2.8, 16.1, -6.8, 0), ...SH(110, 6), ...fR(7.8, -9.9, -10.3, -4), ...W(-24, -6), ...RF(32, -8.4, 4, -14, -8), ...LF(4, 9, 44), rk: -8, lk: 34, faceUp: 12 }),
  key(120, { ...Bd(7, 0, -7, 22, -5, -4, -8, 1), ...L(8.2, 10.8, -13.0, 0), ...SH(88, 6), ...fR(6.8, -9.1, -13.1, -12), ...W(-4, -8), ...RF(16, -9, 4, -12, -12), ...LF(0, 9.4, 40, 8, 0.7), rk: -12, lk: 32, faceUp: 13 }),
  key(130, {}, false),
];
const NB = flailBones('net_chain', N_KEYS), netWants = (f: number, hand: V3): V3[] => { const [, , late, droop] = NET_LOOK(f), long = netLong(f)[0], q = whip(hand, N_PARTS, long, late, (g) => NET_LOOK(g) as unknown as [number, number], f, 2); let z = 0; return q.map((v, i) => { if (i) z += (Math.sin((droop * 2 * i * D) / N_PARTS) * long) / N_PARTS; return [v[0], v[1], Math.max(2.5, v[2] - z)] as V3; }); };
const netPull = (f: number): number => { for (const h of [8, 68]) { if (f >= h - 1.5 && f <= h + 1.4) return 1; if (f > h + 1.4 && f < h + 7) return 0.5; } if (f >= 96 && f <= 99) return 1; return 0.4; };
const NET_ROPE: Rope = { n: 130, parts: N_PARTS, r: 3.4, end: 5, heavy: 2, him: (f) => poseAt(NB, f), hand: 'L', long: (f) => netLong(f)[0], want: netWants, pull: netPull, air: 0.9 };
const netSwords = (p: GfPosed, m: Move, f: number): Partial<GfPosed> => { const right = p.swords.filter((w) => w.hand === 'R'); return m.arms === 'two' ? { ...hung(p, poseAt({ ...m, also: undefined }, m.loop ? f - 2 : Math.max(0, f - 2)), false), swords: right } : { swords: right }; };
const netThing = (of: Of, cords = 9): Thing => ({ what: 'net', cords, thick: cords < 8 ? 0.72 : 0.6, of });
const netHas: NonNullable<Move['also']> = (p, f, m) => {
  const line = between(rope(NET_ROPE), f), on = netOn(f)[0], [open, far, R, dome, rim] = THROW(f), air = trailing(line, netWide(f)[0], 0.2 * f), out = f > 96.4 && f < 115 ? mixOf(air, opened(p.s.handL, [far, 0, 0], R, dome, 0.28 * Math.min(f, 101) - 26, rim), open) : air;
  return { ...p, arena: [netThing(mixOf(out, draped(p, 0.4 * Math.sin(f * 0.5) * (1 - on)), on), open > 0.3 && f > 96 && f < 113 ? 13 : on > 0.5 ? 6 : 8)], ...netSwords(p, m, f), grips: { L: gripOf(p.s.elbowL, p.s.handL, norm(sub(line[2], line[0]), [0, 0, -1])) } };
};
const netLoop = (swing: (f: number) => number): NonNullable<Move['also']> => (p, f, m) => ({ ...p, arena: [netThing(draped(p, swing(f)), 6)], ...netSwords(p, m, f), grips: { L: gripOf(p.s.elbowL, p.s.handL, [0, 0, -1]) } });

export const FLAIL_MOVES: Record<string, Move> = {
  ...ways('chain_stand', (arms) => ({ keys: [], rest: C_REST, n: 96, loop: true, arms, bones: standC, also: chainHas((p, f) => hangs(p.s.handR, SHORT, swingC(f)), () => (LONG - SHORT) / LOOP, swingC) })),
  ...ways('chain_run', (arms) => ({ keys: [], rest: C_REST, n: GF_RUN.n, loop: true, arms, stride: 1, bones: runC, also: chainHas((p, f) => hangs(p.s.handR, 19, swingR(f)), () => (LONG - SHORT) / LOOP, swingR) })),
  ...ways('chain_chain', (arms) => ({ ...chainBones(), arms, bones: (f) => at(chainBones(), f), also: chainHas((_p, f) => between(rope(CHAIN_ROPE), f), (f) => (LONG - chainLong(f)[0]) / LOOP, () => SWING0) })),
  ...ways('net_stand', (arms) => ({ keys: [], rest: N_REST, n: 96, loop: true, arms, bones: standN, also: netLoop((f) => 0.3 * Math.sin((f / 96) * TAU * 2)) })),
  ...ways('net_run', (arms) => ({ keys: [], rest: N_REST, n: GF_RUN.n, loop: true, arms, stride: 1, bones: runN, also: netLoop((f) => -0.9 + 0.5 * Math.sin((f / GF_RUN.n) * TAU * 2)) })),
  ...ways('net_chain', (arms) => ({ ...NB, arms, bones: (f) => at(NB, f), also: netHas })),
};
void B;
