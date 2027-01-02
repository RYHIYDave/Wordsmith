// WHAT THE TINKERER DOES, DRAWN LARGE: every move as keys on her approved figure (tinkerer_holds.ts B: the wrench on her RIGHT shoulder). x the way she faces, y her left, z up, thirty pictures a second.
//   THE WRENCH STAYS ON HER SHOULDER in every move: it rides her chest (`carry`), flatter the further she leans ahead, as in her run. HER LEFT ARM does the work, out of the shoulder.
//   FLING (tap)      the lid flips, a folded turret jumps half out, she reaches back over her own left shoulder, rips it out and hurls it overhand with her whole body behind it; then up on her toes to see it land
//   WHISTLE (hold)   a breath, two fingers in her mouth, everything of her thrown forward into the whistle; then the arm flies out: there!
//   DRAGONS          the pack swings open, she braces wide, a fist on its strap; every dragon knocks her back on her heels, and she holds on and grins
import { aimFor, elbowFor, heading, norm, solve, sub, dot, add, mul } from '../skeleton';
import type { Bones, Posed, Skeleton, V3 } from '../skeleton';
import { TF_BODY as B } from './tinkerer_bones';
import { B as HELD, riding } from './tinkerer_holds';
import { RUN, runAt } from './tinkerer_moves';
import { Mane } from './tinkerer_mane';
import type { Flight, Lock } from './tinkerer_mane';
import type { TfAround } from './tinkerer';

export const FR = 1 / 30, D = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v)), soft = (k: number): number => { const c = clamp(k); return c * c * (3 - 2 * c); };
/** What of a pose goes smoothly from key to key. Her left hand from its shoulder in the chest's own ways (hx, hy, hz), the way its elbow lies (ex, ey, ez); her lid, the pack thrown up and back, how far a turret is
 *  out of it (`rise`); `low`: her right fist so much lower, so that the shaft does not cross her face as her chest turns; `lips`: her hand at her mouth, wherever her head goes (1); `off`: the wrench off her shoulder, 1 wholly: her right hand then at (wx, wy, wz) of her floor, the wrench the way (az, el). */
const BODY = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'faceTurn', 'faceUp', 'faceTilt', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'lk', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'rk', 'lkUp', 'rkUp', 'hunch', 'shrug'] as const;
const MORE = ['hx', 'hy', 'hz', 'ex', 'ey', 'ez', 'lid', 'up', 'back', 'rise', 'off', 'wx', 'wy', 'wz', 'az', 'el', 'bounce', 'lips', 'low'] as const;
type Num = Record<(typeof BODY)[number] | (typeof MORE)[number], number>;
/** What changes at once, from that key on. */
interface Says { left?: number; hand?: 'two' | 'point'; holds?: 'turret' | null; palm?: V3; eyes?: number; mouth?: number; glint?: number }
export type Key = Partial<Num> & { at: number; says?: Says };
const LEAD: Partial<Record<keyof Num, number>> = { px: -0.7, pz: -0.7, yaw: -0.7, pitch: -0.5, twist: -0.3, bend: -0.3, side: -0.3, hx: 0.35, hy: 0.35, hz: 0.35 };
const F: readonly (keyof Num)[] = [...BODY, ...MORE];

const R0 = HELD.stand(0), S0 = solve(B, R0 as Posed);
const own = (s: Skeleton, v: V3): V3 => [dot(v, s.chest[0]), dot(v, s.chest[1]), dot(v, s.chest[2])], back = (s: Skeleton, v: V3): V3 => [0, 1, 2].map((i) => s.chest[0][i] * v[0] + s.chest[1][i] * v[1] + s.chest[2][i] * v[2]) as unknown as V3;
/** Her left arm as a pose has it, in those ways. */
function armOf(s: Skeleton): Pick<Num, 'hx' | 'hy' | 'hz' | 'ex' | 'ey' | 'ez'> { const h = own(s, sub(s.handL, s.shoulderL)), e = norm(own(s, sub(s.elbowL, mul(add(s.shoulderL, s.handL), 0.5)))); return { hx: h[0], hy: h[1], hz: h[2], ex: e[0], ey: e[1], ez: e[2] }; }
const numsOf = (q: Bones, s: Skeleton): Num => ({ ...Object.fromEntries(F.map((f) => [f, 0])), ...Object.fromEntries(BODY.map((f) => [f, (q as unknown as Record<string, number>)[f] ?? 0])), ...armOf(s) }) as Num;
/** As she stands. */
export const REST: Num = numsOf(R0, S0);

/** HER WRENCH ON HER SHOULDER, and that arm: as she stands, and the further she leans ahead the flatter, as she runs. */
function carry(q: Bones, bounce = 0, low = 0): Bones { const k = clamp((q.pitch + q.bend) / 20); return riding({ ...q, rhIn: 0, rhx: 10.1 + 1.7 * k, rhy: -2 + 0.2 * k, rhz: -0.9 + 3.5 * k - low, re: -22 }, 184.5 + 0.5 * k, 32 - 21 * k - 0.85 * clamp(q.pitch + q.bend - 20, 0, 24) + bounce, 95, 3, 54); }
/** Her bones of such numbers. */
export function bonesOf(n: Num): Bones {
  const was = { ...R0, ...Object.fromEntries(BODY.map((f) => [f, n[f]])), lhIn: 0, lhx: n.hx, lhy: n.hy, lhz: n.hz } as Bones, s0 = solve(B, was as Posed);
  const m = n.lips > 0 ? add(add(add(s0.head, mul(s0.face[0], 9.4)), mul(s0.face[1], 3.4)), mul(s0.face[2], -5.6)) : null, l = m ? own(s0, sub(m, s0.shoulderL)) : null, q0 = l ? { ...was, lhx: n.hx + (l[0] - n.hx) * n.lips, lhy: n.hy + (l[1] - n.hy) * n.lips, lhz: n.hz + (l[2] - n.hz) * n.lips } : was, q1 = { ...q0, le: elbowFor(B, q0 as Posed, true, back(s0, norm([n.ex, n.ey, n.ez])), q0.le) };
  const c = carry(q1, n.bounce, n.low);
  if (n.off <= 0.001) return c;
  const s = solve(B, c as Posed), k = soft(n.off), to = heading(n.az, n.el), h = add(mul(s.handR, 1 - k), mul([n.wx, n.wy, n.wz], k)), way = norm(add(mul(s.point, 1 - k), mul(to, k))), ac = norm(add(mul(s.across, 1 - k), mul([-Math.sin(n.az * D), Math.cos(n.az * D), 0], k)));
  return { ...c, rhIn: 2, rhx: h[0], rhy: h[1], rhz: h[2], re: -22 - 30 * k, ...aimFor(way, ac) };
}
/** One curve through the keys, never past one; the hips a little before the chest, the hand a little after. */
export function curve(keys: readonly Key[], from: Num = REST): (f: number) => Num {
  const Q = keys.map((k) => ({ ...from, ...k }) as Num & { at: number }), n = Q.length, T: Record<string, number[]> = {}, W: Record<string, number[]> = {};
  for (const f of F) {
    const w = (W[f] = Q.map((q, i) => q.at + (i && i < n - 1 ? (LEAD[f] ?? 0) : 0))), y = Q.map((q) => q[f]), d = y.slice(1).map((v, i) => (v - y[i]) / (w[i + 1] - w[i])), m = y.map((_, i) => (!i || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
    d.forEach((v, i) => { if (Math.abs(v) < 1e-9) { m[i] = m[i + 1] = 0; return; } const a = m[i] / v, b = m[i + 1] / v, r = a * a + b * b; if (r > 9) { const u = 3 / Math.sqrt(r); m[i] = u * a * v; m[i + 1] = u * b * v; } });
    T[f] = m;
  }
  return (at) => Object.fromEntries(F.map((f) => { const w = W[f]; let i = 0; while (i < n - 2 && at >= w[i + 1]) i++; const h = w[i + 1] - w[i], u = clamp((at - w[i]) / h), a = u * u, b = a * u; return [f, (2 * b - 3 * a + 1) * Q[i][f] + (b - 2 * a + u) * h * T[f][i] + (3 * a - 2 * b) * Q[i + 1][f] + (b - a) * h * T[f][i + 1]]; })) as Num;
}
const says = (keys: readonly Key[], f: number): Says => keys.reduce<Says>((s, k) => (k.at <= f + 1e-6 && k.says ? { ...s, ...k.says } : s), { left: 0, palm: [0.35, 0, 1], eyes: 1, mouth: 1 });

export interface Deed { n: number; fps?: number; hit?: number; loop?: boolean; keys?: readonly Key[]; /** or her numbers at a picture, and what she says */ nums: (i: number) => Num; say: (i: number) => Says; /** it begins, it ends as she stands */ from?: boolean; home?: boolean; /** she runs in it */ runs?: boolean; /** turns of her flywheel a second; its beats */ wheel?: (i: number) => number; stride?: number; fly?: (i: number) => Flight }
const JOINTS = ['pelvis', 'neck', 'head', 'elbowL', 'elbowR', 'handL', 'handR', 'kneeL', 'kneeR', 'heelL', 'heelR'] as const;
/** EVEN: between two pictures `parts` names, the same way is gone in the same time, but so that what is fastest in her goes evenly: slow out of the one, slow into the other. */
function even(c: (f: number) => Num, parts: readonly (readonly [number, number])[]): (f: number) => Num {
  const M = parts.map(([a, b]) => { const N = Math.round((b - a) * 6), S = Array.from({ length: N + 1 }, (_, i) => solve(B, bonesOf(c(a + ((b - a) * i) / N)) as Posed)), way = [0]; for (let i = 1; i <= N; i++) way.push(way[i - 1] + 0.03 + Math.max(...JOINTS.map((j) => Math.hypot(...sub(S[i][j], S[i - 1][j]))))); return { a, b, N, way }; });
  return (f) => { const m = M.find((q) => f > q.a && f < q.b); if (!m) return c(f); const long = m.b - m.a, s = Math.min(1.3, long / 3), v = 1 / (long - s), x = f - m.a, g = (x < s ? (v * x * x) / (2 * s) : x > long - s ? 1 - (v * (long - x) ** 2) / (2 * s) : v * (x - s / 2)) * m.way[m.N]; let j = 0; while (j < m.N - 1 && m.way[j + 1] < g) j++; return c(m.a + (long * (j + (g - m.way[j]) / (m.way[j + 1] - m.way[j]))) / m.N); };
}
const deed = (n: number, keys: readonly Key[], more: Partial<Deed> & { parts?: readonly (readonly [number, number])[] } = {}): Deed => { const c = more.parts ? even(curve(keys), more.parts) : curve(keys); return { n, keys, nums: c, say: (i) => says(keys, i), ...more }; };
const toes = (deg: number): number => { const a = Math.abs(deg) * D; return (deg < 0 ? B.heel : B.ball) * Math.sin(a) + B.ankle * (Math.cos(a) - 1); };
const L = (x: number, y: number, turn: number, p = 0, z = 0): Partial<Num> => ({ lfx: x, lfy: y, lft: turn, lfp: p, lfz: z + toes(p) }), R = (x: number, y: number, turn: number, p = 0, z = 0): Partial<Num> => ({ rfx: x, rfy: y, rft: turn, rfp: p, rfz: z + toes(p) });
const hand = (x: number, y: number, z: number, ex: number, ey: number, ez: number): Partial<Num> => ({ hx: x, hy: y, hz: z, ex, ey, ez });
const T = (px: number, pz: number, yaw: number, twist: number, pitch: number, bend: number, side = 0, more: Partial<Num> = {}): Partial<Num> => ({ px, pz, yaw, twist, pitch, bend, side, roll: 0, ...more });
const look = (up: number, tilt = -4, turn = 0): Partial<Num> => ({ faceTurn: turn, faceUp: up, faceTilt: tilt });

// --- FLING ---------------------------------------------------------------------------------------------------------------------------------------
const OPENS: Says = { left: 0.9, palm: [-0.2, -0.3, -1], mouth: 1 }, GOT: Says = { holds: 'turret', left: 1, palm: [-0.5, 0.1, 0.9], mouth: 3 }, GONE: Says = { holds: null, left: 0.45, palm: [0.4, -0.7, -0.6], mouth: 2 };
const REACH: Partial<Num> = { ...T(-6, -6, 20, 24, 0, -2, 12, { py: 3 }), ...look(6, -8), ...L(-9, 8, 48), ...R(6, -6, -8), ...hand(-11, 3, 12, 0.25, 0.85, 0.5), lid: 1, rise: 0.85, up: 1.5, low: 4, bounce: 9 };
const WOUND: Partial<Num> = { ...T(-11, -7, 28, 32, -13, -15, 2, { py: 3 }), ...look(4, 0), ...L(-14, 8, 56), ...R(11, -7, -6, -12, 5), ...hand(-15, 8, 14, -0.1, 0.8, 0.5), lid: 1, rise: 0, up: -2, low: 8, bounce: 20 };
const LOOSE: Partial<Num> = { ...T(15, -10, -14, -28, 17, 5, 0, { py: 0 }), ...look(6, 0), ...L(-17, 7, 30, 48), ...R(26, -7, -4), ...hand(21, 3, 11, 0.2, 0.9, 0.2), lid: 0.5 };
const AFTER: Partial<Num> = { ...T(20, -12, -26, -38, 22, 13, 2, { py: -1 }), ...look(6, 0), ...L(-17, 6, 20, 62), ...R(26, -7, -4), ...hand(7, -16, -17, 0.5, 0.7, -0.5), lid: 0 };
const PEEK: Partial<Num> = { ...T(16, -3, -4, -10, 10, -6, 4), ...look(-4, -6), ...L(-8, 7, 26, 46), ...R(24, -7, -6, 16), ...hand(6, 8, -19, -0.3, 1, -0.2) };
const TAP: Key[] = [
  { at: 0 }, { at: 3.2, ...T(-3, -5, 15, 12, 2, 2, 17, { py: 4 }), ...look(8, -12), ...L(-7, 8, 40), ...R(4, -5, -8, 0, 1), ...hand(0, 13, 0, 0, 1, 0.15), lid: 0.4, says: { left: 0.4 } }, { at: 6.4, ...REACH, says: OPENS }, { at: 7, ...REACH, pz: -7.5, rise: 1, says: GOT },
  { at: 9.6, ...WOUND }, { at: 11, ...LOOSE, says: GONE }, { at: 14.6, ...AFTER }, { at: 17, ...AFTER, pz: -13.6, bend: 15 }, { at: 23, ...PEEK, says: { left: 0, mouth: 1 } }, { at: 26, ...PEEK, pz: -3.6, pitch: 9 }, { at: 36 },
];
/** She taps again before her arm is home: out of the follow-through straight into the next reach. */
const AGAIN: Key[] = [{ at: 0, ...AFTER, pz: -13.6, bend: 15 }, { at: 3, ...T(8, -10, -4, -6, 20, 10, 4), ...look(6, -4), ...L(-15, 7, 36, 36), ...R(17, -7, -6, 0, 2), ...hand(4, 6, -19, -0.2, 1, 0), says: { left: 0.5 } }, { at: 9.4, ...REACH, says: OPENS }, ...TAP.slice(3).map((k) => ({ ...k, at: k.at + 3 }))];
/** ... or as she stands up on her toes to see. */
const ANEW: Key[] = [{ at: 0, ...PEEK }, { at: 3.4, ...T(4, -6, 10, 6, 6, 0, 10), ...look(6, -8), ...L(-8, 8, 36, 20), ...R(13, -6, -8, 0, 3), ...hand(0, 12, -7, 0, 1, 0), lid: 0.4, says: { left: 0.4 } }, { at: 7.4, ...REACH, says: OPENS }, ...TAP.slice(3).map((k) => ({ ...k, at: k.at + 1 }))];

// --- WHISTLE -------------------------------------------------------------------------------------------------------------------------------------
const LIPS = { ...hand(8.6, -4.6, 5.2, 0.4, 1, 0), lips: 1 };
const BLOWN: Partial<Num> = { ...T(8, -3, -2, 4, 20, 8, 8), ...look(7, -6), ...L(-10, 8, 30, 34), ...R(12, -6, -8, 6), ...LIPS, up: 1 };
const THERE: Partial<Num> = { ...T(13, -7, -10, -24, 16, 2, 6), ...look(4, -4), ...L(-15, 8, 30, 40), ...R(19, -7, -6), ...hand(22.5, 3, 3.5, 0, 0.6, -0.8) };
const WHISTLE: Key[] = [
  { at: 0 }, { at: 3.4, ...T(-5, -4, 14, 10, -8, -8, 14), ...look(8, -10), ...L(-7, 8, 40), ...R(4, -5, -8), ...hand(13, 4, -3, 0.3, 1, 0), says: { hand: 'two', mouth: 0 } },
  { at: 6, ...T(-8, -3, 16, 14, -13, -14, 12), ...look(16, -10), ...L(-7, 8, 40), ...R(4, -5, -8), ...LIPS, lips: 0.8, says: { mouth: 2 } },
  { at: 8, ...BLOWN, says: { eyes: 0, mouth: 0 } }, { at: 11, ...BLOWN, pz: -2, pitch: 23, up: 2.2 }, { at: 14, ...BLOWN, pz: -3.6, pitch: 21, up: 0.6 },
  { at: 17, ...T(4, -6, 10, 14, 6, 0, 8), ...look(6, -6), ...L(-12, 8, 34, 20), ...R(14, -7, -6, 0, 1), ...hand(8, 14, 4, -0.5, 0.8, 0), says: { eyes: 1, mouth: 2, hand: 'point' } },
  { at: 23.5, ...THERE }, { at: 27, ...THERE, pz: -8.4, pitch: 18 }, { at: 37, says: { hand: undefined, left: 0, mouth: 1 } },
];

// --- DRAGONS -------------------------------------------------------------------------------------------------------------------------------------
const STRAP = hand(8.6, -2.6, -6.4, 0.1, 1, -0.45);
const SPREAD = { ...L(15, 12, 30), ...R(-17, -13, -52) };
const BRACE: Partial<Num> = { ...T(-2, -13, 10, -8, 14, 9, 8), ...look(5, -4), ...SPREAD, ...STRAP, lid: 1 };
const SHAKEN: Partial<Num> = { ...T(-5, -13, 6, -4, 0, 0, 6), ...look(3, -6), ...SPREAD, ...STRAP, lid: 1 };
const OPEN: Key[] = [{ at: 0 }, { at: 4, ...T(-3, -5, 12, 2, 2, 0, 14), ...look(8, -10), ...L(6, 9, 28, 0, 4), ...R(-6, -6, -24), ...hand(8, 8, -11, 0.2, 1, -0.2), lid: 0.5, up: 3, says: { mouth: 1 } }, { at: 7, ...BRACE, pz: -15, up: -2 }, { at: 10, ...BRACE }];
const aim = (k: number): Num => { const b = Math.sin(k * Math.PI * 2), c = Math.cos(k * Math.PI * 2); return { ...REST, ...BRACE, pz: -13 + 0.8 * b, twist: -8 + 1.6 * c, bend: 9 - 0.8 * b, up: 0.5 * b } as Num; };
/** EIGHT DRAGONS, one every two pictures from the third on. Each whips her whole spine back, her heels plough, and she catches herself; no two alike: over the one side, over the other, straight back with a foot torn off the
 *  floor; the last nearly sits her down, and she comes up grinning. [how far back, down, hips turned, chest turned, tipped back, bent back, to her right, her left toes up, her right foot: up off the floor, its toes] */
const EIGHT: readonly (readonly [number, number, number, number, number, number, number, number, number, number])[] = [
  [-7, -13, 14, 8, -13, -12, -18, -24, 0, 0], [-10, -15, 0, -10, -12, -14, 23, -12, 0, -14], [-13, -11, 6, 0, -25, -18, 8, -34, 0, 0], [-8, -18, 13, 7, -12, -10, -21, -20, 5, -16],
  [-11, -14, -4, -10, -13, -14, 25, -36, 0, 0], [-14, -20, 2, 2, -24, -12, 2, -10, 0, -22], [-10, -13, 8, 4, -14, -14, -17, -38, 7, 10], [-17, -25, 4, -2, -25, -12, 10, -34, 0, 0]];
const KICKS: Key[] = [{ at: 0, ...BRACE }, { at: 2, ...BRACE, px: 3, pz: -14, pitch: 20, says: { mouth: 1 } }, ...EIGHT.flatMap(([px, pz, yaw, twist, pitch, bend, side, l, up, r], i): Key[] => { const n = EIGHT[Math.min(7, i + 1)], m = (a: number, b: number, c: number): number => (a + b) * 0.25 + c * 0.5; return [
  { at: 3 + 2 * i, ...SHAKEN, px, py: -side * 0.2, roll: side * 0.25, pz, yaw, twist, pitch, bend, side, ...L(17, 12, 30, l), ...R(-18, -13, -52, r, up), ...look(6 + (i % 3) * 5, side > 12 ? -14 : side < -12 ? 12 : 0), up: -3.5, back: 2, bounce: 4, says: { eyes: i % 3 === 1 ? 0 : 1, mouth: 3 } },
  // (caught: forward over her feet again, a little lower each time)
  ...(i < 7 ? [{ at: 4 + 2 * i, ...SHAKEN, px: m(px, n[0], -2), py: -(side + n[6]) * 0.08, roll: (side + n[6]) * 0.1, pz: m(pz, n[1], -16), yaw: m(yaw, n[2], 6), twist: m(twist, n[3], -4), pitch: m(pitch, n[4], 7), bend: m(bend, n[5], 4), side: (side + n[6]) * 0.45, ...L(15, 12, 30, l * 0.3), ...R(-17, -13, -52, r * 0.3, up * 0.4), up: 3, back: -0.5, bounce: -2 }] : [])]; }),
  { at: 18.6, ...SHAKEN, px: -12, pz: -23, pitch: -10, bend: -4, up: 2, says: { eyes: 1, mouth: 1 } }, { at: 21, ...SHAKEN }];
const SHUT: Key[] = [{ at: 0, ...SHAKEN, says: { mouth: 1 } }, { at: 4, ...T(6, -7, 8, -2, 12, 6, 10), ...look(8, -10), ...L(12, 9, 26), ...R(-12, -8, -34, 20), ...hand(8, 2, -11, 0.2, 1, -0.2), lid: 0.6, up: 2, says: { mouth: 2 } }, { at: 7, ...T(3, -5, 8, -3, 5, 2, 16), ...L(4, 8.5, 30, 0, 3), ...R(-5, -6, -20), ...hand(6, 9, -14, 0, 1, 0), lid: 0, up: -1.5, says: { mouth: 1 } }, { at: 10 }];

// --- STRUCK, FALLEN, ROLLED ------------------------------------------------------------------------------------------------------------------------
const STRUCK_F: Key[] = [{ at: 0 }, { at: 3.6, ...T(-9, -8, 8, 6, -14, -10, 12), ...look(-8, 6), ...L(-15, 9, 44), ...R(5, -6, -8, -14), ...hand(8, 12, -8, 0, 1, -0.3), up: -2, says: { left: 0.35, mouth: 3, eyes: 0 } }, { at: 6.5, ...T(-9, -9, 4, 2, 6, 10, 14), ...look(2, 2), ...L(-15, 9, 44), ...R(5, -6, -8), ...hand(8, 10, -13, -0.3, 1, -0.3), up: 1.5, says: { eyes: 1, left: 0 } }, { at: 12, says: { mouth: 1 } }];
const STRUCK_B: Key[] = [{ at: 0 }, { at: 3, ...T(8, -7, 8, -2, 16, -6, 12), ...look(12, -6), ...L(-5, 8, 34, 30), ...R(9, -5, -8), ...hand(6, 14, -6, -0.3, 0.7, -0.6), up: 3, says: { left: 0.35, mouth: 2 } }, { at: 6.5, ...T(8, -10, 6, -2, 26, 12, 12), ...look(4, -6), ...L(-5, 8, 34, 34), ...R(12, -5, -8), ...hand(9, 9, -13, -0.2, 1, -0.2), up: -1.5, says: { mouth: 3, left: 0 } }, { at: 12, says: { mouth: 1 } }];
const HIPS = B.ankle + B.shank + B.thigh;
const FLAT: Partial<Num> = { ...T(-8, 7 - HIPS, 4, 4, 86, 2), ...look(-2, 0, 62), lfx: -46, lfy: 6, lft: 16, lfp: 78, lfz: 4, lk: 10, rfx: -44, rfy: -6, rft: -20, rfp: 78, rfz: 4, rk: -10, hx: 3, hy: 15, hz: 15, ex: -0.3, ey: 1, ez: -0.2, off: 1, wx: 26, wy: -24, wz: 3, az: -28, el: 0 };
const FALLS: Key[] = [
  { at: 0 }, { at: 4, ...T(-9, -8, 8, 8, -12, -10, 12), ...look(-6, 8), ...L(-15, 9, 44), ...R(6, -6, -8, -10), ...hand(9, 12, -7, 0, 1, -0.3), up: -2, says: { left: 0.35, mouth: 3, eyes: 0 } },
  { at: 12, ...T(-4, -12, 4, 2, 24, 22, 12), ...look(-20, -4), ...L(-12, 8, 34, 20), ...R(10, -7, -8), ...hand(10, -4, -16, 0.1, 1, -0.3), up: 2, says: { eyes: 1, left: 0 } },
  { at: 20, ...T(-6, -24, 2, 2, 22, 18, 10), ...look(-22, -4), ...L(-24, 8, 20, 62), ...R(13, -8, -8), ...hand(13, 2, -19, 0, 1, -0.2), says: { left: 0.35, palm: [0.3, 0, -1] } },
  { at: 27, ...T(-6, -25, 2, 2, 30, 20, 8), ...look(-26, -2), ...L(-25, 8, 20, 64), ...R(13, -8, -8), ...hand(14, 3, -18, 0, 1, -0.2), off: 0.1, wx: 24, wy: -24, wz: 8, az: -28, el: 0 },
  { at: 36, ...FLAT, px: -5, pz: 13 - HIPS, pitch: 70, lfx: -38, lfp: 70, rfx: -28, rfp: 62, rfz: 3, off: 0.95, says: { eyes: 0, mouth: 0 } }, { at: 39, ...FLAT }, { at: 41, ...FLAT, pz: 8.3 - HIPS, up: 1.2 }, { at: 44, ...FLAT }, { at: 50, ...FLAT },
];
type Foot = { own: readonly [number, number, number, number] } | { on: readonly [number, number, number] };
/** Over her left shoulder, small as a ball round her engine. */
function tumbled(at: number, a: number, px: number, z: number, bend: number, faced: number, l: Foot, r: Foot): Key {
  const c = Math.cos(a * D), n = Math.sin(a * D);
  const foot = (q: Foot, left: boolean): Partial<Num> => { const o = 'own' in q ? q.own : null, g = 'on' in q ? q.on : null, x = o ? px + o[0] * c - o[2] * n : g![0], y = o ? o[1] : g![1], up = o ? z - o[0] * n - o[2] * c - B.ankle : toes(g![2]), p = o ? a + o[3] : g![2] + (a > 180 ? 360 : 0), rise = o ? 58 - a : 0; return left ? { lfx: x, lfy: y, lfz: up, lfp: p, lft: 6, lk: 4, lkUp: rise } : { rfx: x, rfy: y, rfz: up, rfp: p, rft: -6, rk: -6, rkUp: rise }; };
  return { at, px, py: 0, pz: z - HIPS, yaw: 8, twist: 8, pitch: a, bend, side: 6, roll: 0, hunch: 10, shrug: 0.6, faceTurn: 0, faceTilt: 0, faceUp: faced, ...foot(l, true), ...foot(r, false), ...hand(13, -3, -13, 0, 1, -0.2), bounce: -26 };
}
const spun = (q: Partial<Num> = {}): Partial<Num> => ({ ...q, pitch: (q.pitch ?? REST.pitch) + 360, faceUp: (q.faceUp ?? REST.faceUp) - 360, lfp: (q.lfp ?? 0) + 360, rfp: (q.rfp ?? 0) + 360 });
const ROLLS: Key[] = [
  { at: 0, ...T(3, -16, 8, 4, 26, 20, 8), ...look(0), ...L(-12, 8, 30, 30), ...R(14, -6, -8), ...hand(13, 2, -12, 0, 1, -0.2), bounce: -10, says: { mouth: 3 } },
  tumbled(1.4, 62, 0, 30, 26, -40, { own: [6, 4, 24, 50] }, { own: [-5, -4, 27, 50] }), tumbled(2.7, 124, -2, 33, 44, -150, { own: [16, 4, 13, 40] }, { own: [9, -4, 17, 46] }), tumbled(4, 190, 5, 30, 52, -240, { own: [18, 4, 8, 20] }, { own: [14, -4, 11, 34] }),
  tumbled(5.2, 250, 8, 21, 52, -310, { own: [17, 4, 10, 10] }, { own: [18, -4, 8, 20] }), tumbled(6.5, 300, 6, 16, 44, -350, { own: [8, 5, 19, -6] }, { own: [10, -3, 14, 30] }), tumbled(7.8, 338, 1, 21, 34, -364, { on: [-18, 7, 46] }, { on: [20, -6, 0] }),
  { at: 10, ...spun({ ...T(2, -12, 8, 0, 20, 14, 12), ...look(4), ...L(-10, 8, 32, 16), ...R(9, -5, -8), ...hand(8, 8, -14, 0, 1, 0) }), says: { mouth: 1 } }, { at: 13, ...spun() },
];

// --- STANDING, RUNNING; AND BOTH ARMS BUSY WHILE HER LEGS RUN ------------------------------------------------------------------------------------------
const loopNums = (at: (k: number) => Bones, n: number): Num[] => Array.from({ length: n }, (_, i) => { const q = at(i / n); return { ...numsOf(q, solve(B, q as Posed)), ...{} }; });
/** HER LEGS GO THE WAY SHE GOES, her chest looks where she throws: a run turned `to` degrees to her left of the way she looks (her hips go half the way with it; backward she runs backward). `k`: where in the run. */
export function legs(k: number, to: number, size = 1): Partial<Num> {
  const rev = Math.abs(to) > 91, a = (rev ? to - Math.sign(to) * 180 : to) * D, r = runAt(rev ? 1 - k : k) as unknown as Record<string, number>, c = Math.cos(a), s = Math.sin(a), turn = (a / D) * 0.62, lead = Math.cos(Math.PI * 2 * (k - 0.02));
  const ft = (x: number, y: number, sg: number): [number, number] => [(x + 1.5) * size * c - (y + sg * 4.6 * (1 - Math.abs(s) * 0.5)) * s, (x + 1.5) * size * s + (y + sg * 4.6) * c - sg * 4.6];
  const [lx, ly] = ft(r.lfx, r.lfy, 1), [rx, ry] = ft(r.rfx, r.rfy, -1);
  return { lfx: lx, lfy: ly, lfz: r.lfz, lfp: r.lfp, lft: 6 + turn * 1.3, lk: 9, rfx: rx, rfy: ry, rfz: r.rfz, rfp: r.rfp, rft: -6 + turn * 1.3, rk: -8, px: 1.5 * c, py: r.py, pz: r.pz - (1 - size) * -1, yaw: turn - 8 * lead * size };
}
export const STRIDE = (154 * RUN) / 39.19, RUN_N = 14;
const runNums = (k: number): Num => { const q = HELD.run(((k % 1) + 1) % 1); return numsOf(q, solve(B, q as Posed)); };
const between = (a: Num, b: Num, k: number): Num => Object.fromEntries(F.map((f) => [f, a[f] * (1 - k) + b[f] * k])) as Num;
/** The fling as she runs, `to` the way she goes, the run at `k0` as it begins; it comes out of her run and goes back into it. */
const runFling = (to: number, k0: number): Deed => { const c = even(curve([{ ...runNums(k0), at: 0 }, ...TAP.slice(1)]), [[0, 6.4], [11, 17], [17, 33]]), n = 26, slow = (i: number): number => (i < 13 ? (i * 11) / 13 : i - 2); return { n, hit: 13, runs: true, keys: TAP, say: (i) => says(TAP, slow(i)), nums: (i) => {
  const j = slow(i), w = c(j <= 17 ? j : Math.min(36, 17 + (j - 17) * 1.9)), k = k0 + i / RUN_N, g = legs(k, to), turn = g.yaw as number, u = soft((i - 17) / 9), lean = soft(i / 4);
  const q = { ...w, ...g, roll: 0, twist: clamp(w.yaw + w.twist - turn, -62, 62), pitch: w.pitch + (Math.max(4, w.pitch * 0.7 + 8) - w.pitch) * lean, bend: w.bend + (w.bend * 0.8 + 3 - w.bend) * lean, side: w.side * (1 - 0.4 * lean) } as Num, r = runNums(k), on = { ...r, ...g, twist: clamp(r.yaw + r.twist - turn, -62, 62) } as Num;
  return between(q, on, u); } }; };
/** From her stand into her run, and out of it (the run at a quarter, a half ... of its round). */
const into: Deed = { n: 5, runs: true, say: (i) => easy(i, 99), nums: (i) => between(REST, runNums((i * 30) / 30 / (RUN * 30)), soft((i + 1) / 6)) };
const outOf = (k0: number): Deed => ({ n: 7, home: false, say: (i) => easy(i, 99), nums: (i) => between(runNums(k0 + 0.03 * (i + 1)), REST, soft((i + 1) / 8)) });
const aimWalk = (to: number): Deed => ({ n: 20, loop: true, runs: true, stride: STRIDE * 0.62, say: () => ({ left: 0, palm: [0.35, 0, 1], eyes: 1, mouth: 1 }), nums: (i) => { const g = legs(i / 20, to, 0.62), q = { ...REST, ...BRACE } as Num; return { ...q, ...g, roll: 0, pz: (g.pz as number) - 1.5, twist: clamp(2 - (g.yaw as number), -58, 58), pitch: 10, bend: 7, up: 1.2 * Math.cos((i / 20) * 4 * Math.PI) }; } });
const STANDN = loopNums(HELD.stand, 24), RUNN = loopNums(HELD.run, 16);
function easy(i: number, n: number): Says { return { left: 0, palm: [0.35, 0, 1], mouth: 1, eyes: Math.abs(i / n - 0.8) < 0.03 ? 0 : 1 }; }

export const DEEDS: Record<string, Deed> = {
  tap1: deed(37, TAP, { hit: 11, from: true, home: true, parts: [[0, 6.4], [11, 17], [17, 23], [26, 36]] }), tap2: deed(40, AGAIN, { hit: 14, home: true, parts: [[0, 9.4], [14, 20], [20, 26], [29, 39]] }), tap3: deed(38, ANEW, { hit: 12, home: true, parts: [[0, 7.4], [12, 18], [18, 24], [27, 37]] }),
  hold: deed(38, WHISTLE, { hit: 8, from: true, home: true, parts: [[14, 23.5], [27, 37]] }),
  sv_in: deed(11, OPEN, { from: true }), sv_aim: { n: 12, fps: 15, loop: true, nums: (i) => aim(i / 12), say: () => ({ left: 0, palm: [0.35, 0, 1], eyes: 1, mouth: 1 }) },
  sv_kick: deed(22, KICKS, { fly: (i) => ({ gust: [170, 260 * (Math.floor((i - 3) / 2) % 2 ? 1 : -1), -60], low: 0.6, bow: 0 }) }), sv_out: deed(11, SHUT, { home: true }),
  ...Object.fromEntries(([['sv_go0', 0], ['sv_goL1', 45], ['sv_goL2', 90], ['sv_goR1', -45], ['sv_goR2', -90]] as const).map(([n, to]) => [n, aimWalk(to)])),
  ...Object.fromEntries([0, 1, 2, 3].map((k) => [`tap${k + 1}_walk0`, runFling(0, k / 4)])), ...Object.fromEntries([90, 180, -90].flatMap((to, w) => [[`tap1_walk${w + 1}`, runFling(to, 0)], [`tap3_walk${w + 1}`, runFling(to, 0.5)]])),
  run_in: into, ...Object.fromEntries([0, 1, 2, 3].map((k) => [`run_out${k}`, outOf(k / 4)])),
  struck_f: deed(13, STRUCK_F, { from: true, home: true }), struck_b: deed(13, STRUCK_B, { from: true, home: true }), fall: deed(51, FALLS, { from: true }), roll: deed(14, ROLLS, { home: true }),
};
/** The further she bends over, the more her tail is only heavy: it lies along her back and streams behind her, it does not stand up from the knot. */
const heavy = (f: Flight, s: Skeleton): Flight => { const k = clamp((s.upper[0][2] + 0.12) / -0.5), g = f.gust ?? [-165, 30, 30]; return { ...f, under: 11, low: (f.low ?? 0) + 1.1 * k, bow: (f.bow ?? 0) * (1 - k), gust: [g[0] - 90 * k, g[1] * (1 - 0.4 * k), g[2] * (1 - k) - 30 * k] }; };
/** One picture of hers: her bones, her hair, what the painter is told. */
export interface Shown { q: Bones; s: Skeleton; n: Num; around: TfAround }
const SHOWN = new Map<string, Shown[]>(), SLIDE = 3;
/** (from one hair to another: as each hangs from its own head) */
const mixLocks = (a: readonly Lock[], sa: Skeleton, b: readonly Lock[], sb: Skeleton, k: number): Lock[] => { const A = Mane.tie(sa).p, C = Mane.tie(sb).p; return a.map((l, i) => ({ ...l, p: l.p.map((p, j) => [0, 1, 2].map((c) => A[c] + (p[c] - A[c]) * (1 - k) + (b[i].p[j][c] - C[c]) * k) as unknown as V3) })); };
/** (in a move her tail is heavy and quick: its own time runs so much faster) */
const QUICK = 2.6;
/** All of a move: her bones, her tail stepped along with them (it comes out of her stand, or her run, and where the move ends as she stands, so does it). */
export function shown(name: string): Shown[] {
  const had = SHOWN.get(name); if (had) return had;
  let out: Shown[];
  if (['stand', 'run'].includes(name)) {
    const run = name === 'run', n = run ? 16 : 24, N = run ? RUNN : STANDN, secs = run ? RUN : 2, at = run ? HELD.run : HELD.stand, fly = run ? HELD.tailRun! : HELD.tail!, air = run ? HELD.blow : HELD.wind, per = Math.round((secs / n) * 240), m = new Mane(solve(B, at(0) as Posed)); out = [];
    for (let r = 0; r < 5; r++) for (let i = 0; i < n * per; i++) { const k = i / (n * per), q = at(k), s = solve(B, q as Posed); m.step(s, secs / (n * per), air(k), fly(k)); if (r === 4 && i % per === 0) out.push({ q, s, n: N[i / per], around: { ...easy(i / per, n), mane: m.locks(), slide: SLIDE, wheel: i / per / n } }); }
  } else {
    const d = DEEDS[name], fps = d.fps ?? 30, sub2 = 8, dt = 1 / fps / sub2, last = d.n - 1, sk = (i: number): Skeleton => solve(B, bonesOf(d.nums(i)) as Posed), air = d.runs ? HELD.blow : HELD.wind, fly = d.runs ? HELD.tailRun! : HELD.tail!, blown = d.fly, rest = shown('stand')[0].around.mane as Lock[], sr = shown('stand')[0].s;
    const s0 = sk(0), m = new Mane(s0), lap = (i: number): number => (d.loop ? ((i % d.n) + d.n) % d.n : clamp(i, 0, last)); out = [];
    const on = (i: number): void => { for (let j = 0; j < sub2; j++) { const u = sk(lap(i + (j + 1) / sub2)), w = sub(Mane.tie(u).p, Mane.tie(sk(lap(i + j / sub2))).p); m.along([w[0] * (blown ? 0 : 0.35), w[1] * (blown ? 0 : 0.35), w[2]]); m.step(u, dt * QUICK, air((i / 30) % 1), blown && i > 3 ? { ...blown(i), under: 9 } : heavy(fly((i / 30) % 1), sk(lap(i)))); } };
    for (let i = d.loop ? -3 * d.n : -40; i < 0; i++) on(d.loop ? i : -1);
    for (let i = 0; i < d.n; i++) {
      const q = bonesOf(d.nums(i)), s = solve(B, q as Posed), v = d.nums(i); let mane = m.locks();
      if (d.home && last - i < 9) mane = mixLocks(mane, s, rest, sr, soft(1 - (last - i) / 9)); if (d.from && i < 4) mane = mixLocks(mane, s, rest, sr, 1 - i / 4);
      out.push({ q, s, n: v, around: { ...d.say(i), mane, slide: SLIDE, wheel: i / (d.loop ? d.n : 12), pack: { up: v.up, back: v.back, lid: v.lid }, rise: v.rise } }); on(i);
    }
  }
  SHOWN.set(name, out); return out;
}

/** SHE TAPS AGAIN while her arm is still on its way home: at which picture of the next fling (`tap2` from its start, `tap1` from hers) she is nearest to where the last one (`from`) has her, for each of its pictures from `after` on:
 *  [list, picture]. */
export function enters(from: string, after: number): [string, number][] {
  const far = (a: Skeleton, b: Skeleton): number => Math.max(...JOINTS.map((j) => Math.hypot(...sub(a[j], b[j])))), way = [...Array.from({ length: 9 }, (_, i) => ['tap2', i] as [string, number]), ...Array.from({ length: 5 }, (_, i) => ['tap3', i] as [string, number]), ...Array.from({ length: 6 }, (_, i) => ['tap1', i] as [string, number])];
  return Array.from({ length: DEEDS[from].n - after }, (_, i) => way.map((w) => [w, far(shown(from)[after + i].s, shown(w[0])[w[1]].s) + w[1] * 0.4] as const).sort((a, b) => a[1] - b[1])[0][0]);
}
