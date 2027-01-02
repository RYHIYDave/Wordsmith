// THE CLERIC MADE WHOLE: EVERY MOVE OF HERS (January 2027). Her figure: art/first/cleric.ts; standing, running, town: cleric_stand.ts. What the owner picked (docs/audit/2026-12-30/queue/hero_attacks.md):
//   relentless: she marches straight into them, every blow takes her a step on, the shield is pushed out AHEAD of her, always; the chain flies, or hangs by its weight, and is never slack in a blow.
//   ONE    the wide swing: the head torn round from behind her right at the height of her shoulders, over the shield, and away to her left
//   TWO    the shove: she sinks behind the shield and drives it straight into them, the whole of her one line behind it, the head dragged straight out after her
//   THREE  all the way round: once round on her feet, the chain level at her shoulders, everyone near is met
//   WARD   low behind the shield, its light grown; let go: the whole of her behind it, and it blows apart
//   JUDGEMENT  round over her head, wider and wider as she lets out chain, standing or marching; then over and down before her, and it stays down
// HOW A MOVE IS SAID: keys in the room she stands in as the move begins (`gone`: how far the game has carried her since; it is taken off at the end, so a foot that is set down stays where it is set).
//   `spin` turns the whole of her, hands and flail with it; `l`, `r` the hands from the upright line through her hips, ahead and to her left, and their height; `h`, `c` the ways of haft and chain (they may go round
//   as often as they like). Every number runs along one smooth curve through its keys.
import { heading, solve, standing } from '../skeleton';
import type { Bones, Posed, Skeleton, V3 } from '../skeleton';
import { CF_BODY as B, CF_FLAIL, CF_LINE, CF_REST as REST, shieldAt } from './cleric_bones';
import type { ShieldAt } from './cleric_bones';
import { PACE, RUN, chainOfStanding, footOf, swungBack } from './cleric_stand';
import { clothOf } from './cleric_hung';
import { bowed, hang, hungAt, taut } from './cleric_chain';
import type { Hung, Moment, Told, Way as Hangs } from './cleric_chain';
import { add, mul } from '../skeleton';

export const FR = 1 / 30, D = Math.PI / 180;
export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v), soft = (v: number): number => { const u = clamp(v); return u * u * (3 - 2 * u); };
const mix = (a: number, b: number, u: number): number => a + (b - a) * u;
type P = Partial<Bones>;
/** (which way: degrees to her left of the way she faces, degrees above level) */
export type Way = readonly [number, number];
export type Foot = readonly [number, number, number?, number?, number?, number?]; // ahead, to her left (of where it stands), up, on its toes, turned, the knee's way
export interface Key {
  f: number; spin?: number; /** hips: ahead, left, up (from standing), turned, tipped forward, to her right */ hip?: readonly [number, number, number, number?, number?, number?];
  /** chest over them: turned to her left, bent forward, to her right; (hunch, shrug) */ up?: readonly [number, number, number, number?, number?]; face?: readonly [number, number, number?];
  l?: V3; r?: V3; le?: number; re?: number; lf?: Foot; rf?: Foot; h?: Way; c?: Way;
  /** of the chain so much is out (1: as it always is); hangs: 0 as the key says, 1 straight down by its weight; the shield: how much of it is there, how much greater, how bright; what the air does */
  out?: number; hangs?: number; s?: number; grown?: number; bright?: number; wind?: V3; roll?: number;
}
export interface Move { name: string; frames: number; hit?: number; loop?: number; stride?: number; /** the move it comes out of and the picture of it */ after?: readonly [string, number]; gone?: (f: number) => number; at: (f: number) => Now; nums?: (f: number) => typeof HOME; beats?: number; /** from, to: the pictures the head cuts */ cut?: readonly [number, number] }
export interface Now { s: Skeleton; q: Bones; tip: V3; iron: V3; h: V3; c: V3; out: number; shield: ShieldAt; there: number; grown: number; bright: number; wind: V3; /** the chain's links, from the cap to the ring (cleric_chain.ts) */ links?: V3[] }

/** One smooth curve through each number of the keys: it never overshoots a key, and what holds still holds still. */
export function curve(T: readonly number[], y: readonly number[]): (t: number) => number {
  const n = T.length;
  if (n === 1) return () => y[0];
  const d = Array.from({ length: n - 1 }, (_, i) => (y[i + 1] - y[i]) / Math.max(1e-9, T[i + 1] - T[i]));
  const m = y.map((_, i) => (i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(d[i]) < 1e-9) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], r = a * a + b * b;
    if (r > 9) { const k = 3 / Math.sqrt(r); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
  }
  return (t) => {
    if (t <= T[0]) return y[0];
    if (t >= T[n - 1]) return y[n - 1];
    let i = 0;
    while (i < n - 2 && t > T[i + 1]) i++;
    const h = T[i + 1] - T[i], u = (t - T[i]) / h;
    return (2 * u ** 3 - 3 * u ** 2 + 1) * y[i] + (u ** 3 - 2 * u ** 2 + u) * h * m[i] + (-2 * u ** 3 + 3 * u ** 2) * y[i + 1] + (u ** 3 - u ** 2) * h * m[i + 1];
  };
}
const toes = (a: number): number => (a > 0 ? B.ball * Math.sin(a * D) + B.ankle * (Math.cos(a * D) - 1) : 0);
const STANDS = B.ankle + B.shank + B.thigh;
/** How she stands, as a key. */
export const HOME: Required<Omit<Key, 'f' | 'wind'>> & { f: number } = {
  f: 0, spin: 0, hip: [REST.px, REST.py, REST.pz, REST.yaw, REST.pitch, REST.roll], up: [REST.twist, REST.bend, REST.side, 0, 0], face: [REST.faceTurn, REST.faceUp, 0], l: [26.5, 14, 45], r: [-2, -24, 39], le: REST.le, re: REST.re,
  lf: [5, 13, 0, 0, 34, 34], rf: [-3, -6, 0, 0, -46, -40], h: [-66, 34], c: [-66, -60], out: 1, hangs: 1, s: 1, grown: 0, bright: 1, roll: 0,
};
/** What a key leaves unsaid is as the key before has it. */
function whole(keys: readonly Key[]): (typeof HOME)[] {
  let was: typeof HOME = HOME;
  return keys.map((k) => { const pad = (a: readonly (number | undefined)[] | undefined, b: readonly (number | undefined)[]): number[] => b.map((v, i) => (a && a[i] !== undefined ? (a[i] as number) : a ? (i < 3 ? 0 : (v as number)) : (v as number))); const o = { ...was, ...k } as unknown as Record<string, unknown>; for (const n of ['hip', 'up', 'face', 'lf', 'rf'] as const) o[n] = pad(k[n] as readonly number[], was[n] as readonly number[]); return (was = o as unknown as typeof HOME); });
}
const PARTS: [keyof typeof HOME, number][] = [['hip', 6], ['up', 5], ['face', 3], ['l', 3], ['r', 3], ['lf', 6], ['rf', 6], ['h', 2], ['c', 2]], ONES = ['spin', 'le', 're', 'out', 'hangs', 's', 'grown', 'bright', 'roll'] as const;
export const nothing: V3 = [-160, -14, 0];
/** Her bones and what she holds, out of the numbers of a moment. */
export function nowOf(n: typeof HOME, gone = 0, wind: V3 = nothing): Now {
  const a = n.spin * D, co = Math.cos(a), si = Math.sin(a), hx = n.hip[0], hy = n.hip[1], H = (p: V3): V3 => [hx - gone + p[0] * co - p[1] * si, hy + p[0] * si + p[1] * co, p[2]];
  const l = H(n.l), r = H(n.r), lf = n.lf as number[], rf = n.rf as number[], hAz = n.h[0] + n.spin;
  let q = { ...standing(B), px: hx - gone, py: hy, pz: n.hip[2], yaw: n.spin + (n.hip[3] as number), pitch: n.hip[4], roll: n.hip[5], twist: n.up[0], bend: n.up[1], side: n.up[2], hunch: n.up[3], shrug: n.up[4], faceTurn: n.face[0] + n.spin, faceUp: n.face[1], faceTilt: n.face[2],
    lhIn: 2, lhx: l[0], lhy: l[1], lhz: l[2], rhIn: 2, rhx: r[0], rhy: r[1], rhz: r[2], le: n.le, re: n.re, wAz: hAz, wEl: n.h[1],
    lfx: lf[0] - gone, lfy: lf[1], lfz: lf[2] + toes(lf[3]), lfp: lf[3], lft: lf[4], lk: lf[5], rfx: rf[0] - gone, rfy: rf[1], rfz: rf[2] + toes(rf[3]), rfp: rf[3], rft: rf[4], rk: rf[5] } as unknown as Bones;
  // (a foot on the floor stays on it: where the hips have gone farther than the leg is long it goes up on its toes, then is drawn after them)
  const o = q as unknown as Record<string, number>, max = (B.shank + B.thigh) * 0.995;
  for (let round = 0; round < 2; round++) {
    const s = solve(B, q as Posed);
    for (const [k, hip, w] of [['l', s.hipL, lf], ['r', s.hipR, rf]] as const) {
      if (w[2] > 0.8) continue;
      const sg = k === 'l' ? B.stance : -B.stance, far = (): number => Math.hypot(o[`${k}fx`] - hip[0], o[`${k}fy`] + sg - hip[1], o[`${k}fz`] + B.ankle - hip[2]);
      for (let g = 0; g < 14 && far() > max && o[`${k}fp`] < 62 && w[3] >= 0; g++) { o[`${k}fp`] += 5; o[`${k}fz`] = toes(o[`${k}fp`]); }
      const d = far(); if (d <= max) continue;
      const dz = o[`${k}fz`] + B.ankle - hip[2], can = Math.sqrt(Math.max(0, max * max - dz * dz)), dx = o[`${k}fx`] - hip[0], dy = o[`${k}fy`] + sg - hip[1], flat = Math.hypot(dx, dy);
      o[`${k}fx`] = hip[0] + (dx * can) / flat; o[`${k}fy`] = hip[1] + (dy * can) / flat - sg;
    }
  }
  q = o as unknown as Bones;
  const s = solve(B, q as Posed), h = heading(hAz, n.h[1]), tip = add(s.handR, mul(h, CF_FLAIL.out)), c0 = heading(n.c[0] + n.spin, n.c[1]), w = clamp(n.hangs), cd = add(mul(c0, 1 - w), [0, 0, -w]), m = Math.hypot(...cd) || 1, c: V3 = [cd[0] / m, cd[1] / m, cd[2] / m], long = CF_FLAIL.chain * n.out + CF_FLAIL.neck;
  let iron = add(tip, mul(c, long));
  // (it lies on the floor, it does not go into it; the chain as long as it is, along the floor)
  if (iron[2] < CF_FLAIL.iron) { const fl = Math.hypot(iron[0] - tip[0], iron[1] - tip[1]) || 1, can = Math.sqrt(Math.max(0, long * long - (tip[2] - CF_FLAIL.iron) ** 2)), k = Math.min(can / fl, 1.6); iron = [tip[0] + (iron[0] - tip[0]) * k, tip[1] + (iron[1] - tip[1]) * k, CF_FLAIL.iron]; }
  return { s, q, tip, iron, h, c, out: n.out, shield: shieldAt(s, n.spin, 0), there: clamp(n.s), grown: n.grown, bright: n.bright, wind };
}
export function keyed(name: string, keys: readonly Key[], more: Partial<Move> = {}): Move {
  const K = whole(keys), T = K.map((k) => k.f), C = new Map<string, ((f: number) => number)[]>();
  for (const [n, m] of PARTS) C.set(n, Array.from({ length: m }, (_, i) => curve(T, K.map((k) => (k[n] as readonly number[])[i]))));
  const O = new Map(ONES.map((n) => [n, curve(T, K.map((k) => k[n] as number))])), W = [0, 1, 2].map((i) => curve(T, keys.map((k) => (k.wind ?? nothing)[i])));
  const nums = (f: number): typeof HOME => {
    const n = { f } as Record<string, unknown>;
    for (const [k, v] of C) n[k] = v.map((c) => c(f));
    for (const [k, v] of O) n[k] = v(f);
    // (a foot that goes from one place to another on the floor is lifted; where both have to, one after the other)
    let i = 0; while (i < K.length - 2 && f >= T[i + 1]) i++;
    const a = K[i], z = K[i + 1], long = T[i + 1] - T[i], u = clamp((f - T[i]) / long), goes = (['lf', 'rf'] as const).map((s) => Math.min(a[s][2] as number, z[s][2] as number) < 2.5 && Math.hypot(a[s][0] - z[s][0], a[s][1] - z[s][1]) > 2);
    (['lf', 'rf'] as const).forEach((s, j) => {
      if (!goes[j]) return;
      const both = goes[0] && goes[1] && long > 1.5, w = both ? clamp(j ? u * 2 - 1 : u * 2) : u, e = soft(w), far = Math.hypot(a[s][0] - z[s][0], a[s][1] - z[s][1]), v = n[s] as number[];
      for (let k = 0; k < 6; k++) v[k] = mix(a[s][k] as number, z[s][k] as number, e);
      v[2] += Math.min(5, 1.2 + far * 0.18) * Math.sin(Math.PI * w);
    });
    return n as unknown as typeof HOME;
  };
  const at = (f: number): Now => nowOf(nums(f), more.gone?.(f) ?? 0, W.map((c) => c(f)) as unknown as V3);
  return { name, frames: Math.round(T[T.length - 1]) + (more.loop === undefined ? 1 : 0), at, nums, ...more };
}

// --- HER THREE ------------------------------------------------------------------------------------------------------------------------------------------
/** The picture a blow lands in; the one the next takes over from; how far a blow carries her (the game's own step, a third of a tile), and in which pictures. */
export const HIT = 10, NEXT = 35, END = 31;
/** SHE MARCHES INTO THEM: how far each of the three carries her, dots: her right foot goes with the flail; the left is drawn up and the right shoots out again under the shove (the longest); then once round, left foot, right foot. The foot comes down before the blow does. */
export const STEPS: Record<string, number> = { tap1: 20, tap2: 38, tap3: 30 };
/** HER WEAPON IS SLOW: between a blow and the next lie some 25 pictures, and she does not stand up between them. What the keys of the first two say from picture 13 to 19 is drawn out over that: the iron
 *  swings on, slower and slower, she gathers herself under it. After it, nothing following, home. */
export const slowly = (keys: readonly Key[]): Key[] => keys.map((k) => ({ ...k, f: k.f <= 13 ? k.f : k.f <= 19 ? 13 + ((k.f - 13) * 22) / 6 : Math.round(35 + (k.f - 19) * 1.1) }));
/** The picture each of them is left at for the next, or for her run. */
export const LEFT: Record<string, number> = { tap1: NEXT, tap2: NEXT, tap3: 19 };
/** (how far the game has carried her since a blow began) */
const on = (n: string) => (f: number): number => STEPS[n] * soft((f - 5.8) / 4.4);
const S1 = STEPS.tap1, S2 = STEPS.tap2, S3 = STEPS.tap3;
/** She stands again, `x` farther on. */
const home = (f: number, x: number, turns = 0): Key => ({ ...HOME, f, spin: turns, hip: [HOME.hip[0] + x, HOME.hip[1], HOME.hip[2], HOME.hip[3], 0, HOME.hip[5]], lf: [5 + x, 13, 0, 0, 34 + turns, 34 + turns], rf: [-3 + x, -6, 0, 0, -46 + turns, -40 + turns] });
export const ONE: Key[] = [
  { ...HOME },
  { f: 2.2, hip: [-1, -2, -6, -34, 0, 1], up: [-4, 0, 0], face: [10, 3], l: [27, 14, 43], r: [-10, -25, 42], lf: [5, 12, 0, 0, 26, 26], rf: [0, -6, 2, 6, -46, -38], h: [-112, 4], c: [-92, -46], hangs: 0.2 },
  // (hips first, then the chest; the head of the flail swings out behind her and up)
  { f: 4.4, hip: [0, 1, -10, -52, -2, 0], up: [-24, -3, -3], face: [26, 5], l: [27, 13, 40], r: [-20, -21, 47], lf: [5, 11, 0, 0, 22, 22], rf: [10, -8, 6, 8, -30, -22], h: [-142, -8], c: [-134, -26], hangs: 0 },
  // TOP: wound the other way, her weight on the back leg, the head at the whole length of its chain behind her
  { f: 7.6, hip: [2, 1, -14, -64, -6, -2], up: [-40, -6, -6], face: [42, 8], l: [27, 11, 37], r: [-24, -17, 43], lf: [5, 10, 0, 6, 20, 20], rf: [32, -9, 7, -8, -16, -10], h: [-166, -12], c: [-168, -16] },
  { f: 9, hip: [16, 0, -15, -22, 6, -1], up: [-38, 2, 2], face: [24, 6], l: [25, 12, 33], r: [-10, -29, 47], lf: [4, 9, 0, 34, 22, 20], rf: [47, -9, 0, -6, -12, -12], h: [-98, -6], c: [-148, -12] },
  // THE HIT: fist, haft, chain, head, one line, dead ahead, at the height of her shoulders; the hips are past it already
  { f: 10, hip: [26, 1, -16, 40, 18, -3], up: [34, 8, -4], face: [-12, 6], l: [19, 18, 31], r: [27, -9, 52], lf: [4, 8, 0, 54, 24, 22], rf: [48, -9, 0, 0, -10, -12], h: [-2, 3], c: [-8, 1] },
  { f: 11.3, hip: [29, -1, -16, 58, 15, 2], up: [42, 8, 2], face: [-22, 6], l: [18, 19, 31], r: [24, 13, 49], lf: [5, 8, 0, 58, 24, 20], rf: [48, -9, 0, 0, -6, -8], h: [46, 4], c: [58, 2] },
  { f: 13, hip: [29, -3, -15, 68, 9, 7], up: [44, 7, 6], face: [-24, 6], l: [18, 18, 33], r: [12, 24, 49], lf: [8, 8, 0, 56, 26, 22], rf: [48, -9, 0, 0, -2, -4], h: [92, 16], c: [108, 20] },
  { f: 15.5, hip: [29, -3, -13, 70, 5, 8], up: [42, 5, 7], face: [-20, 5], l: [19, 17, 36], r: [1, 24, 53], lf: [16, 8, 0, 44, 30, 26], rf: [48, -9, 0, 0, 2, 0], h: [124, 30], c: [140, 32] },
  { f: 19, hip: [30, -3, -11, 60, 3, 7], up: [34, 5, 5], face: [-14, 5], l: [21, 16, 39], r: [-4, 18, 60], lf: [22, 9, 0, 30, 32, 28], rf: [48, -9, 0, 0, 4, 2], h: [150, 36], c: [164, 32] },
  // (nothing follows: it swings on over her shoulder and down at her right side, and she steps up over her feet)
  { f: 23, hip: [25, -4, -7, 30, 1, 3], up: [22, 3, 1], face: [-4, 4], l: [24, 15, 42], r: [2, -4, 64], lf: [26, 12, 0, 8, 32, 30], rf: [42, -8, 2, 0, -16, -14], h: [214, 44], c: [214, 20], hangs: 0 },
  { f: 27, hip: [20, -4, -4.6, -4, 0, 3], up: [16, 1, -3], face: [2, 4], l: [26, 14, 44.5], r: [0, -22, 50], lf: [25, 13, 0, 0, 34, 34], rf: [22, -6, 0, 0, -42, -36], h: [272, 48], c: [262, -30], hangs: 0.6 },
  { ...home(END, S1), h: [294, 34], c: [290, -60] },
];
export const TWO: Key[] = [
  { f: 0, hip: [30 - S1, -3, -11, 60, 3, 7], up: [34, 5, 5], face: [-14, 5], l: [21, 16, 39], r: [-4, 18, 60], lf: [22 - S1, 9, 0, 30, 32, 28], rf: [48 - S1, -9, 0, 0, 4, 2], h: [150, 36], c: [164, 32], hangs: 0 },
  // (the shield is drawn in to her breast, the shoulder goes down behind it; the head goes on round behind her to her right)
  { f: 2.6, hip: [16, -3, -13, 34, 3, 3], up: [18, 9, 2], face: [-6, 6], l: [20, 13, 41], r: [-10, 0, 54], lf: [14, 9, 4, 12, 24, 22], rf: [28, -9, 0, 0, -4, -6], h: [166, 14], c: [172, 10], grown: 0.04 },
  { f: 5, hip: [18, -3, -18, 30, 2, 0], up: [20, 14, 0, 8, 0.4], face: [-10, 10], l: [18, 10, 40], r: [-17, -16, 45], lf: [25, 9, 0, 0, 22, 20], rf: [28, -9, 0, 6, -8, -10], h: [178, -8], c: [180, -14], grown: 0.08, bright: 1 },
  // TOP: as small as she can make herself behind it, all her weight on the back leg
  { f: 7.6, hip: [14, -3, -21, 36, 0, 0], up: [26, 18, 0, 10, 0.5], face: [-16, 14], l: [13, 12, 38], r: [-20, -20, 39], lf: [26, 9, 0, 0, 26, 22], rf: [52, -8, 9, -8, -10, -10], h: [182, -14], c: [184, -18], grown: 0.1, bright: 1 },
  { f: 9, hip: [22, -2, -19, 26, 16, 0], up: [16, 14, 0, 6, 0.5], face: [-8, 12], l: [16, 11, 41], r: [-22, -20, 39], lf: [26, 9, 0, 42, 24, 18], rf: [80, -8, 0, -6, -8, -10], h: [178, -14], c: [182, -18], grown: 0.16, bright: 1 },
  // THE SHOVE: heel, hip, back, shoulder, arm, shield: one line; haft and chain straight out behind her
  { f: 10, hip: [60, -2, -19, 8, 31, 0], up: [-40, 12, 0, 0, 0.7], face: [10, 12], l: [50, 5, 42], r: [-18, -23, 42], lf: [28, 10, 0, 60, 20, 14], rf: [84, -8, 0, 0, -6, -8], h: [174, -12], c: [176, -10], grown: 0.28, bright: 1.25 },
  { f: 11.6, hip: [62, -2, -20, 8, 32, 0], up: [-42, 13, 0, 0, 0.7], face: [12, 12], l: [50.5, 5, 41], r: [-18, -23, 42.5], lf: [30, 10, 0, 62, 20, 14], rf: [84, -8, 0, 0, -6, -8], h: [175, -9], c: [175, -5], grown: 0.24, bright: 1 },
  { f: 14, hip: [61, -2, -17, 4, 22, 0], up: [-32, 10, 0, 0, 0.3], face: [8, 10], l: [39, 9, 42], r: [-17, -24, 42], lf: [36, 10, 0, 58, 22, 16], rf: [84, -8, 0, 0, -8, -10], h: [184, -6], c: [186, -6], grown: 0.1, bright: 1 },
  { f: 19, hip: [64, -3, -13, -8, 8, 0], up: [-4, 6, -1, 0, 0], face: [4, 7], l: [30, 13, 42], r: [-17, -25, 45], lf: [60, 10, 0, 24, 28, 26], rf: [84, -8, 0, 0, -14, -14], h: [205, 4], c: [208, 0], grown: 0, bright: 1 },
  { f: 23.5, hip: [51, -4, -8, -16, 2, 2], up: [6, 3, -3], face: [4, 5], l: [27, 14, 44], r: [-10, -25, 44], lf: [56, 12, 0, 6, 32, 32], rf: [70, -8, 2, 0, -30, -26], h: [240, 12], c: [232, -28], hangs: 0.3 },
  { f: 27.5, hip: [38, -4.5, -4.8, -20, 0, 3], up: [12, 1, -4], face: [3, 4], l: [26.5, 14, 45], r: [-4, -25, 40], lf: [44, 13, 0, 0, 34, 34], rf: [47, -6, 1, 0, -42, -36], h: [280, 26], c: [276, -56], hangs: 0.8 },
  { ...home(END, S2), h: [294, 34], c: [290, -60] },
];
const deg = 360;
export const THREE: Key[] = [
  { f: 0, hip: [64 - S2, -3, -13, -8, 8, 0], up: [-4, 6, -1, 0, 0], face: [4, 7], l: [30, 13, 42], r: [-17, -25, 45], lf: [60 - S2, 10, 0, 24, 28, 26], rf: [84 - S2, -8, 0, 0, -14, -14], h: [-155, 4], c: [-152, 0], hangs: 0, bright: 1 },
  // (coiled to her right, both knees deep, the chain already level behind her)
  { f: 3.2, spin: -18, hip: [28, -4, -13, -22, 2, -2], up: [-20, 4, -4], face: [34, 7], l: [25, 13, 42], r: [-20, -22, 51], lf: [23, 10, 0, 16, 18, 16], rf: [46, -8, 0, 0, -20, -18], h: [-150, 7], c: [-146, 4] },
  { f: 6.2, spin: -30, hip: [26, -4, -15, -30, -2, -4], up: [-30, 2, -7], face: [44, 8], l: [24, 13, 42], r: [-22, -21, 54], lf: [23, 10, 0, 22, 10, 10], rf: [46, -8, 0, 0, -22, -20], h: [-136, 5], c: [-138, 4] },
  // (the hips tear her round; then the chest; then the arm; the head is still behind)
  { f: 7.8, spin: -24, hip: [31, -2, -14, -22, 0, -5], up: [-30, 2, -8], face: [22, 6], l: [26, 12, 43], r: [-2, -30, 54], lf: [24, 9, 1, 40, 24, 20], rf: [46, -8, 0, 10, 4, 2], h: [-124, 4], c: [-134, 3] },
  { f: 9, spin: 8, hip: [40, 4, -16, -4, 4, -12], up: [-20, 2, -9], face: [6, 6], l: [25, 12, 43], r: [2, -30, 55], lf: [36, -12, 6, 24, 60, 56], rf: [46, -8, 0, 24, 50, 44], h: [-112, 3], c: [-133, 2] },
  // THE HIT: dead ahead as it goes by; she leans out against it, the chain one level line
  { f: 10, spin: 72, hip: [47, 8, -15, 0, 4, -15], up: [-6, 2, -11], face: [-20, 5], l: [25, 12, 44], r: [9, -28, 55], lf: [54, -18, 3, 0, 116, 112], rf: [46, -8, 0, 36, 100, 92], h: [-66, 3], c: [-76, 1] },
  { f: 11, spin: 156, hip: [51, 7, -14, 0, 3, -16], up: [0, 2, -12], face: [-24, 5], l: [25, 12, 44], r: [10, -28, 55], lf: [57, -14, 0, 10, 182, 180], rf: [46, -8, 2, 30, 156, 150], h: [-56, 3], c: [-63, 1] },
  { f: 12, spin: 226, hip: [53, 2, -14, 0, 3, -16], up: [2, 2, -12], face: [-20, 5], l: [25, 12, 44], r: [10, -28, 55], lf: [57, -14, 0, 30, 236, 232], rf: [56, -26, 6, 14, 220, 216], h: [-54, 4], c: [-58, 2] },
  { f: 13, spin: 274, hip: [55, -2, -14, 0, 3, -15], up: [3, 2, -11], face: [-14, 5], l: [25, 12, 44], r: [10, -28, 55], lf: [57, -14, 0, 36, 280, 276], rf: [68, -22, 4, 0, 276, 272], h: [-58, 5], c: [-62, 3] },
  { f: 14.4, spin: 314, hip: [56, -4, -15, 0, 4, -12], up: [2, 3, -8], face: [-4, 5], l: [26, 12, 44], r: [8, -28, 54], lf: [57, -12, 0, 34, 318, 316], rf: [72, -14, 0, 0, 316, 314], h: [-64, 6], c: [-69, 2] },
  { f: 16.4, spin: 342, hip: [55, -4, -12, -2, 5, -4], up: [0, 4, -5], face: [0, 5], l: [27, 13, 43], r: [4, -28, 50], lf: [56, -6, 0, 34, 352, 350], rf: [72, -12, 0, 0, 342, 340], h: [-73, 6], c: [-80, -3] },
  { f: 19, spin: 356, hip: [50, -4, -11, -10, 4, 0], up: [4, 4, -4], face: [2, 5], l: [27, 14, 43], r: [-3, -28, 45], lf: [54, 4, 0, 24, 376, 376], rf: [70, -11, 0, 0, 338, 336], h: [-86, 8], c: [-96, -18], hangs: 0.05 },
  { f: 23, spin: deg, hip: [38, -4.3, -7, -17, 1, 2], up: [10, 2, -4], face: [3, 4], l: [26.5, 14, 44], r: [-4, -26, 41], lf: [44, 12, 0, 6, 392, 392], rf: [46, -7, 1, 0, 320, 324], h: [-82, 20], c: [-84, -48], hangs: 0.5 },
  { ...home(28, S3, deg) },
];
/** As a move leaves it, its head where it has got to. */
// --- THE WARD -----------------------------------------------------------------------------------------------------------------------------------------------
/** Low behind it, as she holds it: the front knee deep, the back leg a strut, the head of the flail hanging behind her. */
const BRACE: Key = { ...HOME, f: 0, hip: [3, -3, -13, -10, 12, 0], up: [4, 10, 0, 6, 0.5], face: [2, 8], l: [30, 9, 41], r: [-14, -33, 41], lf: [-20, 4, 0, 26, 30, 24], rf: [22, -8, 0, 0, -14, -14], h: [-102, -4], c: [-128, -48], hangs: 0, grown: 0.36, bright: 1 };
const wave = (f: number, n: number, late = 0): number => Math.sin((f / n) * 2 * Math.PI - late);
const braced = (f: number, n: number): Key => ({ ...BRACE, hip: [3 + 0.5 * wave(f, n), -3, -13 - 0.8 * (0.5 - 0.5 * Math.cos((f / n) * 2 * Math.PI)), -10, 12 + 0.8 * wave(f, n, 0.5), 0], l: [30 + 0.5 * wave(f, n, 0.8), 9, 41 + 0.7 * wave(f, n, 0.6)], h: [-102 + 3 * wave(f, n, 0.6), -4 + 3 * wave(f, n, 0.3)], c: [-128, -48 + 12 * wave(f, n, 1)], grown: 0.36 + 0.03 * wave(f, n, 0.4), bright: 1 });
const asNow = (k: Key, gone = 0): Now => nowOf(whole([k])[0], gone, k.wind ?? nothing);

// --- JUDGEMENT ------------------------------------------------------------------------------------------------------------------------------------------------
/** In how many pictures the head goes once round over her; how far out it goes at each of her three steps: [the haft above level, how much of the chain is out, how wide the fist itself goes round]. */
export const ROUND = 12;
const WIDE = [[46, 0.5, 2], [26, 1.75, 4], [14, 3.25, 6]] as const;
/** The head round over her at angle `a` (degrees to her left of ahead), `w` 0 to 2 how wide; the rest of her under it: `low` what her legs do. */
function under(a: number, w: number, low: Partial<Key>, sway = 1): Key {
  const i = Math.min(1, Math.floor(w)), u = w - i, W = WIDE[i].map((v, k) => mix(v, WIDE[i + 1][k], u)), ca = Math.cos(a * D), sa = Math.sin(a * D), pull = sway * (1.6 + 1.5 * w), hp = (low.hip ?? [0, -1, -9]) as readonly number[];
  // (she leans out against it: hips one way, the head the other; the fist goes before the haft, the haft before the chain)
  const lead = (d: number): [number, number] => [Math.cos((a + d) * D), Math.sin((a + d) * D)], f = lead(18);
  return { ...HOME, f: 0, ...low, hip: [hp[0] - pull * ca, hp[1] - pull * sa, hp[2], (hp[3] ?? -4) + 7 * sa * sway, (hp[4] ?? 2) - 3 * ca * sway, 3 * sa * sway], up: [6 + 6 * sa, -5 - 3 * ca, -4 + 4 * sa, 0, 0.3], face: [0, 8],
    l: [26, 13, 41 + 0.8 * sa], r: [3 + pull * ca + W[2] * f[0], -9 + pull * sa + W[2] * f[1], 77.5 + hp[2] * 0.55], re: 14, h: [a + 14, W[0]], c: [a, W[0] * 0.18 - 2], out: W[1], hangs: 0, s: 1, bright: 1 + 0.15 * w } as Key;
}
const PLANT: Partial<Key> = { hip: [1, -1, -9, -4, 2, 0], lf: [14, 10, 0, 0, 24, 24], rf: [-11, -8, 0, 0, -44, -36] };
/** One round of her steps under it, `p` from 0 to 1; `F`: a longer or shorter stride than her run's. */
export const MARCH = { frames: 24, stride: 1.84 } as const;
function march(p: number, tiles: number, deep: number): Partial<Key> {
  const k = (tiles * 39.19) / (4.6 * 39.19 * (16 / 30)), one = (q: number): [number, number, number, number, number, number] => { const o = footOf(q); return [o.x * k * 0.96 + 2, 0, Math.max(0, o.z - toes(o.toes)) * 0.75, o.toes * 0.8, 0, 0]; }, l = one(p), r = one(p + 0.5), c = Math.cos(p * 2 * Math.PI);
  return { hip: [1, 1.2 * Math.sin(p * 2 * Math.PI + 0.5) - 0.5, -deep + 1.1 * Math.cos(4 * Math.PI * (p - 0.44)), -9 * c, 7, 0], lf: [l[0], 1.6, l[2], l[3], 9, 8], rf: [r[0], -1.6, r[2], r[3], -11, -10] };
}
/** How the head is carried from where it hangs to over her, standing or going; the first round of it. */
const A0 = -66;
const rising = (f: number, low: Partial<Key>): Key => {
  const e = soft(f / 15), a = A0 + 360 * (f / 24) ** 1.35 * 1.0 + (f / 24) * 66 * 1.0, k = under(a, 0, low, e), lift = soft(f / 9), m = (x: readonly number[], y: readonly number[], u: number): number[] => x.map((v, i) => mix(v ?? 0, (y[i] ?? 0) as number, u));
  return { ...k, hip: m(HOME.hip as number[], k.hip as number[], e) as unknown as Key['hip'], up: m(HOME.up as number[], k.up as number[], e) as unknown as Key['up'], l: m(HOME.l, k.l as V3, e) as unknown as V3, r: m(HOME.r, k.r as V3, lift) as unknown as V3, h: [a + 14 * e, mix(34, 46, lift) + 14 * Math.sin(Math.PI * lift)], c: [a - 24 * (1 - e), mix(-60, 6, soft(f / 11))], out: mix(1, 0.5, e), hangs: 1 - soft(f / 7), lf: low.lf ?? HOME.lf, rf: low.rf ?? HOME.rf };
};
const turned = (f: number, w: number): number => (f / ROUND) * 360;
const between = (f: number, a: number): number => soft(f / 10) + a;
/** DOWN: from wherever it was in its round (`q` quarters past ahead), round behind her, up and over, down before her; there it lies. */
export function down(q: number, w: number): Key[] {
  const a0 = q * 90, to = q <= 1 ? 190 : 190 + 360 - 0, P0 = under(a0, w, PLANT), near = q > 1 && q < 2.6 ? 190 : to, turnsTo = q > 2.5 ? 550 : near, st = (u: number): number => mix(a0, turnsTo, u), W = (P0.out as number);
  const z = (v: number): number => v + turnsTo - 190;
  return [
    { ...P0, f: 0 },
    { f: 2.5, hip: [-4, -3, -10, -18, -4, 0], up: [-8, -8, -3], face: [12, 9], l: [27, 12, 42], r: [-4, -12, 73], re: 12, lf: [13, 12, 0, 0, 24, 24], rf: [-8, -8, 1, 6, -44, -36], h: [st(0.5), 38], c: [st(0.44), 16], out: mix(W, 1.1, 0.5), hangs: 0, bright: 1 },
    // TOP: bent back like a bow, the front foot off the floor, the head hanging far behind her
    { f: 6, hip: [-4, 0, -12, -30, -14, 0], up: [-18, -16, -4], face: [26, 14], l: [27, 12, 44], r: [-16, -13, 69], re: 8, lf: [12, 13, 0, 0, 26, 24], rf: [16, -8, 11, -12, -20, -14], h: [z(186), 30], c: [z(190), 2], out: 1, bright: 1 },
    { f: 7.6, hip: [14, -1, -8, -14, 4, 0], up: [-10, -4, 0], face: [12, 10], l: [27, 11, 40], r: [0, -14, 74], re: 4, lf: [12, 13, 0, 24, 24, 20], rf: [42, -8, 6, -10, -12, -10], h: [z(184), 78], c: [z(188), 44], out: 1.05 },
    // THE SLAM: one knee nearly on the floor, all her weight after it, haft and chain one line from fist to floor
    { f: 9, hip: [28, 0, -18.5, 14, 27, 0], up: [8, 18, 0], face: [-4, 18], l: [24, 15, 27], r: [25, -12, 32], re: 0, lf: [8, 14, 0, 62, 20, 14], rf: [54, -6, 0, 0, -8, -8], h: [z(190), 180 + 16], c: [z(188), 180 + 25], out: 1.25, bright: 1.2 },
    { f: 11, hip: [30, 0, -20.5, 16, 29, 0], up: [9, 21, 0], face: [-4, 20], l: [24, 15, 25], r: [25, -12, 29], lf: [8, 14, 0, 62, 20, 14], rf: [54, -6, 0, 0, -8, -8], h: [z(190), 180 + 12], c: [z(188), 180 + 22], out: 1.25, bright: 1 },
    { f: 17, hip: [29.5, 0, -19.5, 15, 27, 0], up: [8, 19, 0], face: [-4, 18], l: [24.5, 15, 26.5], r: [25, -12, 30], lf: [8, 14, 0, 62, 20, 14], rf: [54, -6, 0, 0, -8, -8], h: [z(190), 180 + 13], c: [z(188), 180 + 23], out: 1.25, bright: 1 },
  ];
}
/** And up again: leaned back against it, it is heaved out of the floor, swings by her and hangs. */
const HEAVE: Key[] = [
  { ...down(2, 1)[6], f: 0, h: [10, -13], c: [8, -23] },
  { f: 4, hip: [22, -1, -17, 4, 12, 0], up: [2, 10, 0], face: [0, 12], l: [26, 14, 33], r: [22, -16, 36], lf: [9, 14, 0, 46, 24, 20], rf: [54, -6, 0, 0, -14, -14], h: [2, 4], c: [6, -26], out: 1.15 },
  { f: 8, hip: [14, -3, -12, -16, 0, 0], up: [-6, 2, -3], face: [6, 8], l: [27, 14, 39], r: [8, -25, 42], lf: [8, 13, 0, 14, 28, 28], rf: [44, -6, 0, 0, -26, -24], h: [-30, 22], c: [-14, -38], out: 1.02, hangs: 0.1 },
  { f: 13, hip: [3, -4.5, -6.5, -24, -1, 2], up: [6, 1, -5], face: [4, 5], l: [26.5, 14, 43.5], r: [-3, -25, 41], lf: [6, 13, 0, 0, 32, 33], rf: [10, -6, 1, 0, -40, -36], h: [-70, 30], c: [-84, -62], out: 1, hangs: 0.5 },
  { ...HOME, f: 20 },
];

// --- STRUCK, THE ROLL, THE FALL --------------------------------------------------------------------------------------------------------------------------------
const struck = (back: number): Key[] => [
  { ...HOME },
  { f: 2, hip: [-1 - 7 * back, -5, -6, -24, -9 * back, 4], up: [8, -7 * back, -2], face: [6, back > 0 ? 9 : -8, 4], l: [25, 14, 44 + 2 * back], r: [-6, -25, 41], lf: [5, 13, 0, back > 0 ? -8 : 10, 34, 34], rf: [-3, -6, 0, 0, -46, -40], h: [-76, 30], c: [-60, -50], hangs: 0.4, bright: 1 },
  { f: 4, hip: [-1 - 9 * back, -5, -8, -26, -11 * back, 4], up: [6, -8 * back, -2], face: [5, back > 0 ? 6 : -6, 3], l: [24, 14, 44], r: [-7, -25, 41], lf: [5, 13, 0, 0, 34, 34], rf: [-8 * (back > 0 ? 1 : 0.2), -7, 0, 0, -48, -42], h: [-78, 28], c: [-50, -52], hangs: 0.5 },
  { f: 8, hip: [-4 - 2 * back, -4.7, -5.5, -22, 2, 3], up: [12, 3, -4], face: [3, 5], l: [26, 14, 44.5], r: [-3, -25, 39.5], lf: [5, 13, 0, 0, 34, 34], rf: [-5, -6, 0, 0, -46, -40], h: [-68, 32], c: [-80, -66], hangs: 0.8 },
  { ...HOME, f: 12 },
];
/** WHERE SHE LEAVES HER FEET her bones are said whole (`p`), her hands in whatever room; between two keys everything goes straight from one to the other, as one smooth curve. */
interface Raw { f: number; p: P; h: Way; c: Way; out?: number; hangs?: number; s?: number; grown?: number }
/** The haft turned out to her right in her fist by so many degrees, whichever way it points. */
function aside(az: number, el: number, by: number): readonly [number, number] { if (!by) return [az, el]; const h = heading(az, el), c = Math.cos(by * D), x = h[0] * c, y = h[1] * c - Math.sin(by * D), z = h[2] * c, l = Math.hypot(x, y, z); return [Math.atan2(y, x) / D, Math.asin(clamp(z / l, -1, 1)) / D]; }
function loose(name: string, keys: readonly Raw[], more: Partial<Move> & { aside?: (f: number) => number } = {}): Move {
  const Q = keys.map((k) => { const q = { ...standing(B), ...REST, ...k.p } as Bones, s = solve(B, q as Posed); return { ...q, lhIn: 2, rhIn: 2, hunch: q.hunch ?? 0, shrug: q.shrug ?? 0, lkUp: q.lkUp ?? 0, rkUp: q.rkUp ?? 0, lhx: s.handL[0] - q.px, lhy: s.handL[1], lhz: s.handL[2] - q.pz, rhx: s.handR[0] - q.px, rhy: s.handR[1], rhz: s.handR[2] - q.pz } as unknown as Record<string, number>; });
  const T = keys.map((k) => k.f), names = Object.keys(Q[0]).filter((n) => typeof Q[0][n] === 'number'), C = names.map((n) => curve(T, Q.map((q) => q[n] ?? 0))), of = (g: (k: Raw) => number): ((f: number) => number) => curve(T, keys.map(g));
  const ha = of((k) => k.h[0]), he = of((k) => k.h[1]), ca = of((k) => k.c[0]), ce = of((k) => k.c[1]), out = of((k) => k.out ?? 1), hg = of((k) => k.hangs ?? 0), sh = of((k) => k.s ?? 0), gr = of((k) => k.grown ?? 0);
  return { name, frames: T[T.length - 1] + 1, ...more, at: (f) => {
    const o: Record<string, number> = {}; names.forEach((n, i) => { o[n] = C[i](f); });
    o.lhx += o.px; o.rhx += o.px; o.lhz = Math.max(2.5, o.lhz + o.pz); o.rhz = Math.max(2.5, o.rhz + o.pz); o.lhIn = 2; o.rhIn = 2; const hw = aside(ha(f), he(f), more.aside?.(f) ?? 0); o.wAz = hw[0]; o.wEl = hw[1];
    const q = o as unknown as Bones, s = solve(B, q as Posed), h = heading(hw[0], hw[1]), long = CF_FLAIL.chain * out(f) + CF_FLAIL.neck, d = add(mul(heading(ca(f), ce(f)), 1 - hg(f)), [0, 0, -hg(f)]), m = Math.hypot(...d) || 1, tip = add(s.handR, mul(h, CF_FLAIL.out)); let iron = add(tip, mul(d, long / m));
    if (iron[2] < CF_FLAIL.iron) iron = [iron[0], iron[1], CF_FLAIL.iron];
    return { s, q, tip, iron, h, c: mul(d, 1 / m), out: out(f), shield: shieldAt(s, 0), there: clamp(sh(f)), grown: gr(f), bright: 1, wind: [-60, -6, 0] };
  } };
}
const kL = (x: number, y: number, z = 0, tip = 0, turn = 10, knee = 10): P => ({ lfx: x, lfy: y, lfz: z + toes(tip), lfp: tip, lft: turn, lk: knee }), kR = (x: number, y: number, z = 0, tip = 0, turn = -14, knee = -12): P => ({ rfx: x, rfy: y, rfz: z + toes(tip), rfp: tip, rft: turn, rk: knee });
const body = (px: number, pz: number, yaw: number, twist: number, pitch: number, bend: number, side = 0, roll = 0): P => ({ px, py: 0, pz, yaw, twist, pitch, bend, side, roll }), looks = (faceTurn: number, faceUp: number, faceTilt = 0): P => ({ faceTurn, faceUp, faceTilt });
const lhAt = (x: number, y: number, z: number, le = 0): P => ({ lhIn: 2, lhx: x, lhy: y, lhz: z, le }), rhAt = (x: number, y: number, z: number, re = 0): P => ({ rhIn: 2, rhx: x, rhy: y, rhz: z, re });
/** Turned over by `a` degrees as she rolls, small as a ball, her feet tucked against her (each in her own room: ahead, left, down, tipped). */
function tumbled(f: number, a: number, hips: readonly [number, number], bend: number, up: number, l: readonly number[], r: readonly number[], h: Way, c: Way): Raw {
  const co = Math.cos(a * D), n = Math.sin(a * D), [x, z] = hips;
  const foot = (q: readonly number[], k: 'l' | 'r'): P => ({ [`${k}fx`]: x + q[0] * co - q[2] * n, [`${k}fy`]: q[1] + (k === 'l' ? -B.stance : B.stance), [`${k}fz`]: z - q[0] * n - q[2] * co - B.ankle, [`${k}fp`]: a + q[3], [`${k}ft`]: k === 'l' ? 4 : -6, [`${k}k`]: k === 'l' ? 4 : -6, [`${k}kUp`]: 58 - a });
  return { f, p: { ...body(x, z - STANDS, 10, 10, a, bend), hunch: 16, shrug: 1, ...looks(0, up), ...foot(l, 'l'), ...foot(r, 'r'), rhIn: 0, rhx: 18, rhy: 2, rhz: -12, lhIn: 0, lhx: 16, lhy: -3, lhz: -14, re: 10, le: 10 }, h, c, out: 0.8 };
}
const over = (q: P): P => ({ ...REST, ...q, pitch: (q.pitch ?? 0) + 360, faceUp: (q.faceUp ?? REST.faceUp) - 360, lfp: 360, rfp: 360 });
const ROLLS: Raw[] = [
  { f: 0, p: { ...REST, ...body(3, -18, -8, 10, 32, 22), ...rhAt(8, -20, 30), ...lhAt(24, 10, 26) }, h: [-50, 30], c: [-120, -30], out: 0.9 },
  tumbled(1.4, 62, [-2, 29], 20, -40, [2, 4, 32, 50], [-10, -4, 32, 50], [-20, 10], [-176, -8]),
  tumbled(2.6, 124, [-4, 30], 44, -170, [12, 4, 25, 40], [0, -4, 30, 46], [-12, -50], [-182, 4]),
  tumbled(3.8, 190, [5, 27], 56, -262, [16, 4, 14, 20], [11, -4, 18, 34], [-10, -116], [-184, 12]),
  tumbled(5, 250, [9, 15], 58, -318, [14, 4, 18, 10], [16, -4, 14, 20], [-10, -176], [-184, 16]),
  tumbled(6.2, 300, [6, 13], 50, -350, [4, 5, 25, -6], [2, -3, 14, 30], [-14, -226], [-184, 22]),
  { f: 8, p: over({ ...body(1, -20, -6, 8, 24, 24), ...kL(18, 4), ...kR(-14, -5), lfp: 360, rfp: 360, ...rhAt(6, -22, 24), ...lhAt(22, 10, 32) }), h: [-34, -310], c: [-186, 10], out: 0.95 },
  { f: 10, p: over({ ...body(0, -11, -14, 12, 8, 8), ...kL(10, 9, 0, 0, 24, 24), ...kR(-6, -6, 0, 0, -36, -30), lfp: 360, rfp: 360, ...rhAt(-1, -27, 35), ...lhAt(25, 10, 41) }), h: [-60, -322], c: [-160, -30], hangs: 0.4, s: 0.6 },
  { f: 12, p: over({}), h: [-66, -326], c: [-90, -60], hangs: 1, s: 1 },
];
/** SHE FALLS: into the blow, down on one knee behind the shield, and it goes out; both knees; then forward and flat, the iron beside her. */
const FLAT: P = { ...body(-8, 7 - STANDS, 4, 4, 86, 2), ...looks(56, -4), ...kL(-52, 4, 0, 0, 16, 10), ...kR(-50, -4, 0, 0, -20, -10), lfz: 3, rfz: 3, lfp: 78, rfp: 78, hunch: 0, shrug: 0, ...rhAt(40, -24, 3.5, 40), ...lhAt(20, 25, 3, 60) };
const FALLS: Raw[] = [
  { f: 0, p: {}, h: [-66, 34], c: [-66, -60], hangs: 1, s: 1 },
  { f: 4, p: { ...body(-7, -6, -24, 10, -10, -6, -2, 4), ...looks(8, 12, 5), ...lhAt(18, 10, 47), ...rhAt(-10, -28, 42) }, h: [-80, 30], c: [-50, -50], hangs: 0.4, s: 1, grown: 0.1 },
  { f: 12, p: { ...body(-5, -19, -14, 8, 14, 20, 0, 4), ...looks(2, -14, 2), ...kL(14, 8, 0, 0, 20, 18), ...kR(-20, -7, 0, 60, -18, -12), ...lhAt(22, 9, 32), ...rhAt(4, -24, 24) }, h: [-48, 2], c: [-50, -50], hangs: 0.8, s: 1 },
  { f: 19, p: { ...body(-6, -20.5, -12, 8, 17, 24, 0, 4), ...looks(2, -24, 0), ...kL(14, 8, 0, 0, 20, 18), ...kR(-20, -7, 0, 62, -18, -12), ...lhAt(21, 10, 27), ...rhAt(8, -24, 18) }, h: [-36, -14], c: [-30, -20], s: 0.5 },
  { f: 26, p: { ...body(-7, -21, -8, 6, 20, 30, 0, 6), ...looks(0, -32, -3), ...kL(-16, 8, 0, 62, 14, 12), ...kR(-22, -7, 0, 64, -16, -12), ...lhAt(14, 14, 20), ...rhAt(12, -23, 14) }, h: [-28, -12], c: [-22, -8], s: 0 },
  { f: 32, p: { ...FLAT, ...body(-7, 14 - STANDS, 0, 4, 64, 10), ...looks(24, -12), ...kL(-40, 6, 0, 0, 16, 10), ...kR(-38, -6, 0, 0, -18, -12), lfz: 4, rfz: 4, lfp: 70, rfp: 70, ...rhAt(34, -24, 7, 30), ...lhAt(22, 20, 6, 50) }, h: [-20, -4], c: [-14, -4] },
  { f: 35, p: FLAT, h: [-18, 0], c: [-10, 0] }, { f: 37, p: { ...FLAT, pz: 8.3 - STANDS }, h: [-18, 2], c: [-10, 0] }, { f: 40, p: FLAT, h: [-18, 0], c: [-10, 0] }, { f: 50, p: FLAT, h: [-18, 0], c: [-10, 0] },
];

export const MOVES: Record<string, Move> = {
  tap1: keyed('tap1', slowly(ONE), { hit: HIT, gone: on('tap1'), cut: [9, 11], beats: 1.3 }),
  tap2: keyed('tap2', slowly(TWO), { hit: HIT, gone: on('tap2'), after: ['tap1', NEXT], beats: 1.3 }),
  tap3: keyed('tap3', THREE, { hit: HIT, gone: on('tap3'), after: ['tap2', NEXT], cut: [9, 14], beats: 1.3 }),
  hold: keyed('hold', [{ ...HOME }, { f: 2, hip: [-1, -4, -8, -18, 2, 2], up: [6, 4, -2], face: [3, 6], l: [25, 12, 44], r: [-8, -25, 41], lf: [-7, 10, 0, 10, 32, 28], rf: [7, -8, 4, 0, -34, -28], h: [-112, 26], c: [-120, -60], hangs: 0.5, grown: 0.1, bright: 1 }, { ...BRACE, f: 4.5, hip: [6, -3, -14, -8, 15, 0], l: [32, 9, 41], grown: 0.42, bright: 1.3 }, { ...BRACE, f: 8 }], { hit: 4 }),
  hold_on: { name: 'hold_on', frames: 28, loop: 0, beats: 1, at: (f) => asNow(braced(f, 28)) },
  // (a blow caught: she is driven into it, and leans in again)
  hold_hit: keyed('hold_hit', [{ ...BRACE }, { f: 1.4, hip: [-3, -3, -15, -12, 7, 0], up: [2, 8, 0, 6, 0.8], face: [2, 6], l: [24, 9, 41], r: [-16, -32, 41], h: [-105, -7], c: [-126, -36], grown: 0.3, bright: 1.7 }, { f: 4, hip: [-1, -3, -14, -11, 9, 0], up: [3, 9, 0, 6, 0.6], face: [2, 7], l: [27, 9, 41], h: [-103, -5], c: [-129, -58], grown: 0.33, bright: 1.25 }, { ...BRACE, f: 8 }]),
  hold_walk: { name: 'hold_walk', frames: 16, loop: 0, stride: 1.4, beats: 1, at: (f) => { const p = f / 16, m = march(p, 1.4, 12), b = braced(f, 16); return asNow({ ...b, ...m, hip: [2, (m.hip as number[])[1] - 1, (m.hip as number[])[2], -6 + 0.5 * (m.hip as number[])[3], 12, 0] }); } },
  // LET GO: the whole of her behind it. It is out of her hand in the third picture, and comes again as she stands up
  hold_end: keyed('hold_end', [{ ...BRACE }, { f: 1, hip: [10, -2, -18, 4, 22, 0], up: [8, 11, 0, 2, 0.8], face: [-2, 11], l: [34, 8, 41], r: [6, -22, 42], lf: [-16, 4, 0, 44, 26, 18], rf: [40, -6, 2, -6, -8, -10], h: [-108, 0], c: [-128, -34], hangs: 0.1, grown: 0.44, bright: 1.7 },
    { f: 2.2, hip: [20, -1, -20, 2, 33, 0], up: [0, 15, 0, 4, 1], face: [0, 14], l: [42, 7, 36], r: [38, -7, 33], lf: [-12, 4, 0, 60, 20, 12], rf: [46, -6, 0, 0, -6, -8], h: [-126, 8], c: [-146, -4], hangs: 0, grown: 0.5, bright: 2 },
    { f: 3.1, s: 0, grown: 0.5, hip: [22, -1, -20.5, 2, 34, 0], up: [0, 15, 0, 4, 1], l: [43, 7, 36], r: [39, -7, 33], h: [-130, 10], c: [-152, 2] }, { f: 6.4, hip: [21, -1, -19, 0, 29, 0], up: [0, 13, 0, 3, 0.8], l: [41, 10, 37], r: [34, -12, 34], h: [-134, 8], c: [-158, 0], s: 0, grown: 0 },
    { f: 11, hip: [12, -3, -12, -6, 9, 0], up: [2, 6, -1, 0, 0.2], face: [2, 8], l: [33, 11, 44], r: [6, -25, 42], lf: [2, 9, 0, 26, 26, 24], rf: [40, -7, 0, 0, -20, -18], h: [-130, 8], c: [-146, -30], hangs: 0.2, s: 0.25, bright: 1 }, { f: 15, hip: [3, -4, -7, -18, 2, 2], up: [8, 2, -3], face: [3, 5], l: [27.5, 13.5, 44.5], r: [-5, -25, 41], lf: [5, 12, 0, 0, 32, 33], rf: [16, -7, 1, 0, -36, -32], h: [-90, 28], c: [-90, -56], hangs: 0.7, s: 1, bright: 1 }, { ...HOME, f: 20 }], { hit: 0 }),
  big_in: { name: 'big_in', frames: 24, beats: 1, at: (f) => asNow(rising(f, { hip: PLANT.hip, lf: [mix(5, 14, soft((f - 2) / 5)), mix(13, 10, soft((f - 2) / 5)), 3 * Math.sin(Math.PI * clamp((f - 2) / 5)), 0, 28, 28], rf: [mix(-3, -11, soft((f - 7) / 5)), mix(-6, -8, soft((f - 7) / 5)), 3 * Math.sin(Math.PI * clamp((f - 7) / 5)), 0, -45, -38] })) },
  big_1: { name: 'big_1', frames: ROUND, loop: 0, beats: 1, at: (f) => asNow(under(turned(f, 0), 0, PLANT)) },
  big_2: { name: 'big_2', frames: ROUND * 2, loop: ROUND, beats: 2, at: (f) => asNow(under(turned(f, 1), between(f, 0), PLANT)) },
  big_3: { name: 'big_3', frames: ROUND * 2, loop: ROUND, beats: 2, at: (f) => asNow(under(turned(f, 2), between(f, 1), PLANT)) },
  big_walk_in: { name: 'big_walk_in', frames: 24, stride: MARCH.stride, beats: 1, at: (f) => asNow(rising(f, march(f / 24, MARCH.stride, 8))) },
  big_walk: { name: 'big_walk', frames: 24, loop: 0, stride: MARCH.stride, beats: 1, at: (f) => asNow(under(turned(f, 0), 0, march(f / 24, MARCH.stride, 8))) },
  big_walk_2: { name: 'big_walk_2', frames: 36, loop: ROUND, stride: MARCH.stride, beats: 2, at: (f) => asNow(under(turned(f, 1), between(f, 0), march(f / 24, MARCH.stride, 8))) },
  big_walk_3: { name: 'big_walk_3', frames: 36, loop: ROUND, stride: MARCH.stride, beats: 2, at: (f) => asNow(under(turned(f, 2), between(f, 1), march(f / 24, MARCH.stride, 8))) },
  ...Object.fromEntries([0, 1, 2, 3].map((q) => [`big_go${q}`, keyed(`big_go${q}`, down(q, 1), { hit: 9, cut: [7, 9] })])),
  big_end: keyed('big_end', HEAVE),
  roll: loose('roll', ROLLS, { stride: 1.2, /* (small as a ball she would have its end in her face) */ aside: (f) => (45 * soft(f / 1.8) + 30 * soft(f - 2)) * (1 - soft((f - 6) / 3)) }), fall: loose('fall', FALLS),
  struck_f: keyed('struck_f', struck(1)), struck_b: keyed('struck_b', struck(-1)),
};
// --- SHE MARCHES AS SHE STRIKES: her legs run on the way she goes, the blow is her upper half's ----------------------------------------------------------------
/** Her run at `p` of its round, in the same numbers. */
function running(p: number): typeof HOME {
  const b = RUN.bones((((p % 1) + 1) % 1) * RUN.frames) as unknown as Record<string, number>, c = Math.cos((p - 0.2) * 2 * Math.PI);
  return { ...HOME, hip: [b.px, b.py, b.pz, b.yaw, b.pitch, b.roll], up: [b.twist, b.bend, b.side, 0, 0], face: [b.faceTurn, b.faceUp, 0], l: [b.lhx - b.px, b.lhy - b.py, b.lhz], r: [b.rhx - b.px, b.rhy - b.py, b.rhz], le: b.le, re: b.re, lf: [b.lfx, b.lfy, b.lfz - toes(b.lfp), b.lfp, b.lft, b.lk], rf: [b.rfx, b.rfy, b.rfz - toes(b.rfp), b.rfp, b.rft, b.rk], h: [b.wAz, b.wEl], c: [180, -70 + 14 * c], hangs: 0.15 };
}
function mixed(a: typeof HOME, b: typeof HOME, u: number): typeof HOME {
  const o = { ...b } as unknown as Record<string, unknown>, near = (x: number, y: number): number => x + ((((y - x) % 360) + 540) % 360) - 180;
  for (const [n] of PARTS) { const x = a[n] as number[], y = b[n] as number[]; o[n] = x.map((v, i) => mix(v, (n === 'h' || n === 'c') && i === 0 ? near(v, y[i]) : y[i], u)); }
  for (const n of ONES) o[n] = mix(a[n] as number, b[n] as number, u);
  return o as unknown as typeof HOME;
}
/** The numbers of a blow at `f` laid on her running legs at `p`. */
function marched(m: Move, f: number, p: number): typeof HOME {
  const n = (m.nums as (f: number) => typeof HOME)(f), R = running(p), h = n.hip as number[], x = R.hip as number[], y = clamp(h[3] * 0.5, -32, 32);
  return { ...n, hip: [x[0] + 0.3 * (h[0] - (m.gone?.(f) ?? 0)), 0.5 * h[1] + 0.5 * x[1], x[2] - 2.5, y + 0.4 * x[3], 0.6 * h[4] + 4, 0.7 * h[5]], up: [clamp(n.up[0] + h[3] - y, -62, 62), n.up[1], n.up[2], n.up[3], n.up[4]], lf: R.lf, rf: R.rf };
}
const phase = (from: number, over: number) => (f: number): number => from + (over * f) / NEXT;
const steps: Record<string, [string, (f: number) => number, boolean]> = { tap1_walk0: ['tap1', phase(0, 35 / 16), true], tap1_walk0b: ['tap1', phase(0.5, 35 / 16), true], tap2_walk0: ['tap2', phase(3 / 16, 29 / 16), false], tap2_walk0b: ['tap2', phase(11 / 16, 37 / 16), false] };
for (const [n, [of, p, fresh]] of Object.entries(steps)) MOVES[n] = { name: n, frames: NEXT + 1, hit: HIT, stride: 2.45, cut: MOVES[of].cut, beats: 1.3, after: fresh ? undefined : [n.replace('tap2', 'tap1'), NEXT], at: (f) => { const q = marched(MOVES[of], f, p(f)); return nowOf(fresh && f < 4 ? mixed(running(p(f)), q, soft(f / 4)) : q); } };
/** (a whole turn taken off her feet, too) */
const unwound = (q: typeof HOME): typeof HOME => (q.spin > 180 ? { ...q, lf: q.lf.map((v, i) => (i > 3 ? (v as number) - 360 : v)) as unknown as Foot, rf: q.rf.map((v, i) => (i > 3 ? (v as number) - 360 : v)) as unknown as Foot } as typeof HOME : q);
/** OUT OF A BLOW SHE RUNS ON, in ten pictures: [the blow (or the blow on the march), where in the round of her run she then is as she begins]. The game runs on from there (godot/scripts/first/cleric.gd). */
export const OFF: Record<string, [string, number]> = { off1: ['tap1', 0], off2: ['tap2', 0], off3: ['tap3', 0], off1w: ['tap1_walk0', 3 / 16], off1wb: ['tap1_walk0b', 11 / 16], off2w: ['tap2_walk0', 0] };
for (const [n, [of, p0]] of Object.entries(OFF)) { const base = of.slice(0, 4), m = MOVES[base], last = m.frames - 1; MOVES[n] = { name: n, frames: 10, stride: 2.45, after: [of, LEFT[base]], beats: 0.5, at: (f) => { const p = p0 + f / 16, g = Math.min(last, LEFT[base] + f * 0.8), a = of.includes('walk') ? marched(m, g, p) : ((q) => ({ ...q, spin: q.spin > 180 ? q.spin - 360 : q.spin, hip: [(q.hip as number[])[0] - STEPS[base], ...(q.hip as number[]).slice(1)], lf: [(q.lf as number[])[0] - STEPS[base] - 3 * f, ...(q.lf as number[]).slice(1)], rf: [(q.rf as number[])[0] - STEPS[base] - 3 * f, ...(q.rf as number[]).slice(1)] }) as unknown as typeof HOME)(unwound((m.nums as (f: number) => typeof HOME)(g))); const u = soft((f + 1) / 10), q = mixed(a, running(p), u), r = q.r as V3; /* (out of the swing her hand comes back before her breast, not through it) */ return nowOf(base === 'tap1' ? { ...q, r: [r[0] + 20 * Math.sin(Math.PI * u), r[1], r[2] - 5 * Math.sin(Math.PI * u)] } : q); } }; }
// --- HER STEP CUT SHORT: nobody ahead to march on, or somebody close before her: the same three, each carrying her a third of a metre, her stride as much shorter, so that her feet stay where they are set ---
export const SHORT = 13;
/** The keys with so much less way in them: a foot that is down stays where it was set until it next moves. */
function shortened(keys: readonly Key[], n: string): Key[] {
  const less = STEPS[n] - SHORT, K = whole(keys), had = { lf: 0, rf: 0 }, first = { lf: 0, rf: 0 };
  return keys.map((k, i) => {
    const w = K[i], o = { ...k }, D = less * soft((w.f - 5.8) / 4.4), hp = w.hip as readonly number[]; o.hip = [hp[0] - D, ...hp.slice(1)] as unknown as Key['hip'];
    for (const s of ['lf', 'rf'] as const) { const a = w[s] as readonly number[], b = (i ? K[i - 1][s] : a) as readonly number[]; if (i && Math.hypot(a[0] - b[0], a[1] - b[1]) > 2 && w.f > 6) had[s] = Math.max(had[s], D); o[s] = [a[0] - had[s], ...a.slice(1)] as unknown as Foot; }
    void first; return o;
  });
}
for (const [n, keys] of [['tap1', slowly(ONE)], ['tap2', slowly(TWO)], ['tap3', THREE]] as const) {
  // (the blow before it was as likely a whole one: they begin alike, in the same place)
  const m = keyed(n, shortened(keys, n), { hit: HIT, gone: (f) => SHORT * soft((f - 5.8) / 4.4), ...(MOVES[n].after ? { after: MOVES[n].after } : {}), ...(MOVES[n].cut ? { cut: MOVES[n].cut } : {}), beats: 1.3 });
  MOVES[`${n}_near`] = { ...m, name: `${n}_near` };
}
// --- HER RIGHT ELBOW NEVER LEAPS: for every picture of a move the elbow's own swing is chosen, out of all it may be, so that it goes the calmest way through them; the hand, the iron and all else stay as they are ---
const SWINGS = Array.from({ length: 23 }, (_, i) => -110 + i * 10);
for (const m of Object.values(MOVES)) {
  const was = m.at, N = m.frames; let plan: ((f: number) => number) | null = null;
  const chosen = (): ((f: number) => number) => {
    const E = Array.from({ length: N }, (_, i) => { const p = was(i), own = (p.q as unknown as { re: number }).re; return { own, e: SWINGS.map((v) => solve(B, { ...p.q, re: v } as Posed).elbowR), g: m.gone?.(i) ?? 0 }; });
    let cost = SWINGS.map((v) => ((v - E[0].own) / 6) ** 2 * (m.loop === undefined ? 1 : 0.02)); const from: number[][] = [];
    for (let i = 1; i < N; i++) {
      const pick: number[] = [], next = SWINGS.map((v, b) => { let best = 1e9, k = 0; for (let a = 0; a < SWINGS.length; a++) { const d = Math.hypot(E[i].e[b][0] + E[i].g - E[i - 1].e[a][0] - E[i - 1].g, E[i].e[b][1] - E[i - 1].e[a][1], E[i].e[b][2] - E[i - 1].e[a][2]), c = cost[a] + d * d + Math.max(0, d - 9) ** 2 * 6; if (c < best) { best = c; k = a; } } pick.push(k); return best + ((v - E[i].own) / 30) ** 2; });
      from.push(pick); cost = next;
    }
    if (m.loop === undefined) cost = cost.map((c, b) => c + ((SWINGS[b] - E[N - 1].own) / 6) ** 2);
    let b = cost.indexOf(Math.min(...cost)); const way = [SWINGS[b]]; for (let i = N - 2; i >= 0; i--) { b = from[i][b]; way.unshift(SWINGS[b]); }
    const at = way.map((v, i) => (m.loop === undefined && (i === 0 || i === N - 1) ? E[i].own : v)), ease = at.map((v, i) => (i === 0 || i === N - 1 ? v : (at[i - 1] + 2 * v + at[i + 1]) / 4));
    return curve(ease.map((_, i) => i), ease);
  };
  m.at = (f) => { const p = was(f); plan ??= chosen(); const q = { ...p.q, re: plan(Math.max(0, Math.min(N - 1, f))) } as Bones; return { ...p, q, s: solve(B, q as Posed) }; };
}
// --- HER CHAIN: after the blow, and out of what went before it, worked out and not keyed (cleric_chain.ts). The keys' own `c`, `hangs` say where it is in the blow and in the three pictures before it ------------
/** As it was keyed, before the chain was worked out (for setting the two side by side, and for what the chain is told). */
export const KEYED: Record<string, (f: number) => Now> = Object.fromEntries(Object.values(MOVES).map((m) => [m.name, m.at]));
const TOLD = new Map<string, Told>(), CHAINS = new Map<string, Hangs>(), stands = (f = 0): Hung => hungAt(chainOfStanding('stand'), f), runs = (f: number): Hung => hungAt(chainOfStanding('run'), f);
export const wayOf = (name: string): Hangs | null => { const had = CHAINS.get(name); if (had) return had; const t = told(name); if (!t) return null; TOLD.set(name, t); const w = hang(t); CHAINS.set(name, w); return w; };
const left = (name: string, f: number): Hung => hungAt(wayOf(name) as Hangs, f);
/** She sets off as she leaves a blow: the iron, which was going her blow's way, is left behind by so much. */
const torn = (h: Hung, by: number): Hung => ({ p: h.p, v: h.v.map((v): V3 => [v[0] - by, v[1], v[2]]) });
const SLACK = 1.7;
function told(name: string): Told | null {
  const m = MOVES[name], key = KEYED[name], speed = m.stride ? (name.startsWith('big') ? (m.stride * 39.19 * 30) / 24 : name === 'hold_walk' ? (m.stride * 39.19 * 30) / 16 : PACE) : 0;
  const at = (f: number): Moment => { const p = key(m.loop !== undefined ? f % m.frames : f); return { s: p.s, tip: p.tip, iron: p.iron, out: p.out, shield: p.there > 0.5 ? p.shield : null, grown: p.grown, gone: m.gone?.(f) ?? 0, on: speed }; };
  const wind = speed > 100 ? (): readonly [V3, V3] => [[-460, -40, 0], [-170, -40, 0]] : (): readonly [V3, V3] => [[-260, -20, 0], [0, 0, 0]], base = { frames: m.frames, at, wind, drag: 0.7, cloth: clothOf(name) }, ends = (over: number, as: Hung = swungBack()): Pick<Told, 'ends'> => ({ ends: { over, as } });
  const of = name.replace('_near', ''), home = !/walk/.test(name);
  // (she lets it swing ahead of her first, and tears it back from there: as long a wind-up as ever it had)
  if (/^tap1/.test(of)) return { ...base, wind: (f) => (f < 3.5 ? [[0, 0, 0], [7600, 0, 2400]] : wind()), from: home ? stands() : runs(name.endsWith('b') ? 8 : 0), into: 0.5, held: [[7, HIT]], ...(home ? ends(8) : {}) };
  if (/^tap2/.test(of)) return { ...base, from: left(home ? 'tap1' : name.replace('tap2', 'tap1'), NEXT), into: 1, held: [[7, HIT]], ...(home ? ends(8) : {}) };
  if (of === 'tap3') return { ...base, from: left('tap2', NEXT), into: 1, held: [[7, 13]], ...ends(7) };
  if (name in OFF) { const [b, p0] = OFF[name]; return { ...base, from: torn(left(b, LEFT[b.slice(0, 4)]), 90), ...ends(6, runs(p0 * 16 + 9)) }; }
  if (name === 'hold') return { ...base, from: stands(), ...ends(4, left('hold_on', 0)) };
  if (name === 'hold_on' || name === 'hold_walk') return { ...base, loop: true };
  if (name === 'hold_hit') return { ...base, from: left('hold_on', 0), ...ends(4, left('hold_on', 0)) };
  // (thrown forward with her fist it goes by on her right, not before her face)
  if (name === 'hold_end') return { ...base, wind: (f) => [[-260, -20, 0], [0, f < 6 ? -1500 : 0, 0]], drag: 2.2, from: left('hold_on', 0), ...ends(8) };
  if (name.startsWith('struck')) return { ...base, from: stands(), ...ends(6) };
  if (name === 'fall') return { ...base, from: stands() };
  if (name === 'roll') return { ...base, wind: (f) => { const y = f > 1 && f < 7 ? -1600 : 0; return [[0, y, 0], [0, y, 0]]; }, from: runs(0), ...ends(4) };
  if (name === 'big_in' || name === 'big_walk_in') return { ...base, from: name === 'big_in' ? stands() : runs(0), into: 0.5, held: [[10, 23]] };
  // (down in the floor it lies fast, and what she had let out falls slack after it; heaved up she takes it in again, hand over hand, and the iron comes last)
  if (name.startsWith('big_go')) return { ...base, n: 9, held: [[0, 9]], stuck: [9, 99], out: (f) => (f < 9 ? key(f).out : 1.25 + (SLACK - 1.25) * soft((f - 9) / 2.5)) };
  if (name === 'big_end') return { ...base, n: 9, from: left('big_go2', 17), stuck: [0, 2.5], out: (f) => 1 + (SLACK - 1) * (1 - soft((f - 1) / 9)), ...ends(7) };
  return null;
}
const WHIRLS = /^big_(1|2|3|walk|walk_2|walk_3|in|walk_in|go\d)$/;
for (const m of Object.values(MOVES)) {
  const key = KEYED[m.name], name = m.name, go = name.startsWith('big_go');
  m.at = (f) => {
    const p = key(f), w = wayOf(name);
    // (round over her head, and up to three pictures before it comes down: the iron where it is keyed, the chain after it in a bow)
    if (WHIRLS.test(name) && !(go && f > 9) && !(name.endsWith('in') && f < 10)) { const q = key(Math.max(0, f - 0.5)), z = key(f + 0.5 > m.frames - 1 && m.loop === undefined ? f : f + 0.5), d: V3 = [z.iron[0] - q.iron[0] - z.tip[0] + q.tip[0], z.iron[1] - q.iron[1] - z.tip[1] + q.tip[1], z.iron[2] - q.iron[2] - z.tip[2] + q.tip[2]]; return { ...p, links: bowed(p.tip, p.iron, d, 0.085 * (go ? 1 - soft((f - 4) / 3) : name.endsWith('in') ? soft((f - 9) / 4) : 1), 9).slice(0, -1) }; }
    if (!w) return { ...p, links: taut(p.tip, p.iron).slice(0, -1) };
    const h = hungAt(w, f).p, t = TOLD.get(name) as Told, held = (t.held ?? []).some(([a, b]) => f >= a && f <= b), iron = held ? p.iron : h[h.length - 1], d = Math.hypot(iron[0] - p.tip[0], iron[1] - p.tip[1], iron[2] - p.tip[2]) || 1;
    return { ...p, iron, out: t.out ? t.out(f) : p.out, c: [(iron[0] - p.tip[0]) / d, (iron[1] - p.tip[1]) / d, (iron[2] - p.tip[2]) / d], links: [p.tip, ...h.slice(1, -1)] };
  };
}
export const poseOf = (m: Move, f: number): Now => m.at(m.loop === undefined ? clamp(f, 0, m.frames - 1) : ((f % m.frames) + m.frames) % m.frames);
void (0 as unknown as Posed); void CF_LINE;
