// THE CANTOR, PAINTED AGAIN (floor 8's boss; behind CANTOR_ANEW, off). The same man on the same bones (art/cantor.ts: his build, his rest, his
// staff's length and foot), as a solid of flat pieces under one light from the upper left (art/anew_solid.ts), as the salt worm is painted.
// Nothing of what he sends out is painted here (the game lays that itself): only him, his staff and his bell.
//   HIS PIPES: nine hollow bones, each its own length and thickness, in two rows, so that from the side they have depth and from in front one throws
//   its shadow on the next; bound in iron; some broken off at the top; a glow in their mouths. They spread as he draws breath (`open`), shudder as he
//   sings (`shake`), and once struck hard one of them stays cracked (`cracked`).
// Frame: x the way he faces, y to his left, z up; a length is a picture dot.
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { Drawn7, RGB, Stuff } from './anew_solid';
import { CANTOR_BODY, STAFF_LONG } from './cantor';
import { ENEMY_RIM, FLAME, SOCKET } from './mkit';
import { stage } from './skin';
import type { Stage } from './skin';
import { MORE_TURN } from './sides_more';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { Skeleton, V3 } from './skeleton';
import type { Light, Px } from '../engine/px';
import type { WuSide } from './warrior_up';

const B = CANTOR_BODY;
const D = Math.PI / 180;
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (k: number): number => { const v = clamp01(k); return v * v * (3 - 2 * v); };
const h1 = (i: number, j = 0): number => { const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };

// ---- his stuffs: seven tones, darkest first; the light side warm, the dark side violet and indigo ----
export const RAMPS = {
  robe: ramp7('#130a2e', '#21113f', '#371d61', '#532f86', '#7a4aa8', '#a878c4', '#dcbadc'),
  mantle: ramp7('#0c0722', '#170c36', '#26164e', '#3b246a', '#5a3e8a', '#8a6cac', '#c8b0d0'),
  lining: ramp7('#14041e', '#26082e', '#440c3e', '#6a144a', '#92225a', '#b84470', '#e08898'),
  stole: ramp7('#3a0c40', '#661052', '#a01a62', '#dc2a76', '#ff5c8e', '#ff9cac', '#ffe0d4'),
  skin: ramp7('#2a1a3e', '#4a3456', '#7a5f74', '#a98d92', '#d2baac', '#eedcc8', '#fff6e6'),
  bone: ramp7('#2a2044', '#4d3e60', '#7f6c78', '#b09a8a', '#d8c6a2', '#f2e6c4', '#fffbea'),
  iron: ramp7('#120f28', '#231f40', '#3b3760', '#5b5880', '#8583a4', '#b9b8cc', '#f2f0f2'),
  wood: ramp7('#180d24', '#2e1a34', '#4b2b3c', '#704640', '#96684c', '#be966a', '#e6c896'),
  bronze: ramp7('#201232', '#43263a', '#74463a', '#a87038', '#d6a04a', '#f6d482', '#fff8d0'),
  hollow: ramp7('#0c0618', '#0c0618', '#140a24', '#1c0e2e', '#241238', '#2c1640', '#341a48'),
  dust: ramp7('#2c1a3a', '#4e3246', '#7a5250', '#a4745a', '#c8966c', '#e2b888', '#f4d8ac'),
} as const;
/** HIS FIGHT'S OWN TONES (`Look.pale`): nothing of him goes near black: every stuff ends in a deep tone of its own, and every hollow in wine. THE PIPES ARE BONE, in four
 *  clear tones: the gap between two of them, their shaded side (a warm brown violet, both), the bone, its lit side; soot only as a dark lip round their mouths. */
export const PALE = {
  ...RAMPS,
  robe: ramp7('#2d1d54', '#2d1d54', '#412a70', '#573690', '#7a4aa8', '#a878c4', '#dcbadc'),
  mantle: ramp7('#2a1b4c', '#2a1b4c', '#332159', '#442c74', '#5f4390', '#8a6cac', '#c8b0d0'),
  lining: ramp7('#4a1446', '#4a1446', '#5a184a', '#741a50', '#92225a', '#b84470', '#e08898'),
  stole: ramp7('#561250', '#6c1454', '#a01a62', '#dc2a76', '#ff5c8e', '#ff9cac', '#ffe0d4'),
  iron: ramp7('#2f2b4e', '#3a3660', '#4a4770', '#5f5c86', '#8583a4', '#b9b8cc', '#f2f0f2'),
  wood: ramp7('#38213a', '#40263c', '#4f2f40', '#704640', '#96684c', '#be966a', '#e6c896'),
  bronze: ramp7('#48283c', '#523040', '#74463a', '#a87038', '#d6a04a', '#f6d482', '#fff8d0'),
  hollow: ramp7('#2e1a35', '#2e1a35', '#2e1a36', '#321c3a', '#36203e', '#3a2242', '#402848'),
  bone: ramp7('#4c3a44', '#4c3a44', '#6e565c', '#a58e80', '#e2d0aa', '#f0e2c0', '#fbf3dc'),
  soot: ramp7('#38262e', '#38262e', '#42303a', '#4c3a42', '#5a464a', '#6a5454', '#7a625e'),
} as const;
const flat = (...c: string[]): readonly RGB[] => ramp7(...(c.length === 1 ? Array(7).fill(c[0]) : c));
/** His light on what is near it (dark to bright): the cult's pink burning to gold. */
export const PINK_GLOW = ramp7('#5a0e4c', '#8c145c', '#c0206a', '#f03c7c', '#ff7a8c', '#ffb888', '#fff0b8');

/** What the crack's seven tones (`CRACK` of bodyAnew) become once he is cracked. */
export const CRACKED = { from: RAMPS.bone.map(([a, e, g]) => [a, e, g ^ 1] as const), to: ramp7('#0c0618', '#0c0618', '#4a0c40', '#a01458', '#e02c70', '#ff5e8e', '#ffb070') };

/** How he is at a moment, besides his bones. */
export interface Look {
  /** Seconds, for what shivers. */
  t: number;
  /** How far his body has come since a moment before (cloth lags behind). */
  come: V3;
  /** His jaw: 0 shut, 1 as wide as it goes (too wide). */
  jaw: number;
  /** The light in his pipes and his mouth, 0 to 1; over 1 it blazes. */
  sing: number;
  /** His pipes: how far spread (0 as he stands, 1 wide open, less than 0 drawn together); how hard they shudder. */
  open: number;
  shake: number;
  /** How far the crown nods to his left, and back. */
  nod?: readonly [number, number];
  /** And how far it hangs behind his own turning. */
  lag?: readonly [number, number];
  /** How far each pipe is gone (0 whole, 1 burst away). */
  burst?: readonly number[];
  /** Seen from behind: how far he looks round over his shoulder, past his pipes (1 to his left, -1 to his right). */
  peek?: number;
  /** The bell: out to his right (a share of a right angle), flung along the staff (0 hangs), and the clapper's own way (-1 to 1). */
  swing: number;
  fling: number;
  clap: number;
  /** The wind of his own voice on his cloth: which way and how hard (his own frame), and a running moment for its flutter. */
  wind: V3;
  flutter: number;
  /** His robe gone to ribbons, 0 to 1 (his death). */
  torn: number;
  /** Nothing of him but staff and bell. */
  gone?: boolean;
  /** The bell off its crook: where the middle of it is, the way its mouth looks, how far it has rolled (radians). */
  loose?: { at: V3; down: V3; roll: number };
  /** His staff: its foot and the way it points. */
  staff: { foot: V3; up: V3 };
  /** Whether his left hand is on the staff. */
  leftOn: boolean;
  // (HIS FIGHT DRAWN ANEW, tools/cantor_fight_drawn.ts; none of it said, he is as he was)
  /** His bell, so many times as great (1). */
  bellK?: number;
  /** His bell's mouth turned so far toward one who looks on (`to`: the way to the eye), and driven so deep into the ground (dots). */
  bellTo?: { to: V3; k: number; deep: number };
  /** His pipes drawn out of one another, 0 to 1: at 1 nearly twice as tall. */
  rise?: number;
  /** Pipes whose voice is gone (0 to 8): dark, whatever he sings. */
  mute?: readonly number[];
  /** HIS FIGHT'S FIGURE: in tones of its own (`PALE`), and each pair of pipes, the middle one and the chest they stand in each in a bone of its own, a step of one colour off
   *  the bone (`VOICE_BONE`), so that the game's list of colours can put out one pair alone, or burn them all to ash. */
  coded?: boolean;
  // (HIS FIGHT MADE PLAIN, art/cantor_fight.ts; none of it said, he is as he was)
  /** His robe parted before him from the waist down, as a coat is, his legs seen in it: 0 shut, 1 wide. */
  split?: number;
  /** How fast he turns (to his left; less than 0 to his right; 1 as fast as he can): his robe hangs behind his turning, torn tails of it, and flies out where it trails. */
  spin?: number;
  /** His chest filled, 0 to 1. */
  swell?: number;
  /** How far the light has climbed in each of his nine pipes, from below (0 none, 1 out of the top of it). */
  fill?: readonly number[];
  /** Where he is seen from (paintAnew sets it): so far round each lit pipe it stays dark, toward the next. */
  eye?: V3;
  /** Which way his left is for the staff's crook, if it is not his chest's (a staff that stands by itself does not turn with him). */
  crook?: V3;
}
/** The bone of each voice's two pipes (0 the deepest voice: the two beside the middle one; 4 his own: the middle one, and the chest under them all), and what it becomes once
 *  that voice is gone, or his last note has burnt them out: ash (`ASH`), in the same four tones. */
const OFFS = [[1, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 1], [0, 1, 1]] as const;
export const VOICE_BONE: readonly (readonly RGB[])[] = OFFS.map((o) => PALE.bone.map(([a, e, g]) => [a ^ o[0], e ^ o[1], g ^ o[2]] as const));
/** THE LIGHT THAT CLIMBS IN HIS PIPES (`Look.fill`): the bone lit through from within, pink at its edges, gold in the middle of it; each voice's two in a step of one colour of their own, as their bone is. */
export const FILL = ramp7('#6a0f50', '#a01a60', '#e23a78', '#ff6a8c', '#ff9c7e', '#ffc884', '#fff2b4');
export const VOICE_FILL: readonly (readonly RGB[])[] = OFFS.map((o) => FILL.map(([a, e, g]) => [a ^ o[0], e ^ o[1], g ^ o[2]] as const));
export const ASH = ramp7('#463f4c', '#463f4c', '#605867', '#8b8389', '#b4aaa8', '#beb5b0', '#cac1ba');
export const LOOK0: Look = { t: 0, come: [0, 0, 0], jaw: 0, sing: 0.4, open: 0, shake: 0, swing: 0, fling: 0, clap: 0, wind: [0, 0, 0], flutter: 0, torn: 0, staff: { foot: [0, 0, 0], up: [0, 0, 1] }, leftOn: false };

/** His canvas, his floor point on it. */
export const ANEW_CANVAS = { w: 520, h: 480, ax: 260, ay: 340 } as const;

// =============================================================================================
// HIS PIPES
// AN ORGAN'S FRONT, not a fan: nine great pipes side by side, upright, touching, their feet on one arched wind chest of bone wider than his shoulders, the
// outermost down at his hips; their tops climb evenly to the middle: a gable. Behind them a second rank, in the gaps, fills it.
/** How high each one's mouth stands over the chest's middle, and how far its foot is under it. */
const P_TOP = [38, 49, 60, 71, 83, 71, 60, 49, 38];
const DROP = (i: number): number => 0.9 * i * i;
const STEP = 4.35;
const P_R = [2.35, 2.4, 2.45, 2.5, 2.75, 2.5, 2.45, 2.4, 2.35];
export interface Pipe { pts: V3[]; r: number; dir: V3; top: V3; long: number; drop: number }
/** The nine, and then the eight behind them. */
export function pipesAnew(s: Skeleton, L: Pick<Look, 't' | 'open' | 'shake' | 'nod' | 'lag' | 'peek' | 'rise'>): Pipe[] {
  const [cf, cl, cu] = s.chest;
  const back = mul(cf, -1);
  const at = add(add(s.ribs, mul(back, B.ribDeep + 1.5)), mul(cu, B.chest * 0.2));
  const k2 = (v: number, m: number): number => Math.max(-m, Math.min(m, v));
  const nod = [k2((L.nod?.[0] ?? 0) + (L.lag?.[0] ?? 0), 0.2) - 0.3 * (L.peek ?? 0), (L.nod?.[1] ?? 0) + (L.lag?.[1] ?? 0)];
  const one = (i: number, top: number, r: number, behind: boolean, n: number): Pipe => {
    // (the chest is bent round him: the outer ones stand further forward)
    const drop = DROP(i), foot = add(add(at, mul(cl, i * STEP)), add(mul(back, (behind ? 10.5 : 6.2) - 0.42 * i * i), mul(cu, -drop)));
    const j1 = L.shake * 0.022 * Math.sin(L.t * 67 + n * 2.3), j2 = L.shake * 0.03 * Math.cos(L.t * 53 + n * 1.7);
    // (so great a weight stands more upright than his back does)
    const dir = norm(add(add(norm(lerp3(cu, [0, 0, 1], 0.42)), mul(cl, i * (0.006 + 0.011 * (L.rise ?? 0)) + j1 + nod[0])), mul(back, 0.075 + j2 + nod[1])));
    // (as he draws breath they rise in the chest, the middle ones most)
    const long = top + drop + L.open * (7 - 0.8 * Math.abs(i)) + (L.rise ?? 0) * top * 0.8, N = 5, pts = Array.from({ length: N + 1 }, (_, q) => add(foot, mul(dir, (long * q) / N)));
    return { pts, r, dir, top: pts[N], long, drop };
  };
  const front = P_TOP.map((top, n) => one(n - 4, top, P_R[n], false, n));
  const rear = Array.from({ length: 8 }, (_, n) => one(n - 3.5, (P_TOP[n] + P_TOP[n + 1]) / 2 - 1.5, 2.6, true, n + 20));
  return [...front, ...rear];
}

// =============================================================================================
// HIS CLOTH
/** Where cloth round `c` stands off it toward `a` degrees (from `f` toward `l`): an ellipse, and never inside of what is under it. */
function off(c: V3, f: V3, l: V3, deep: number, wide: number, a: number, under: readonly (readonly [V3, number])[]): number {
  const co = Math.cos(a), si = Math.sin(a);
  let r = (deep * wide) / Math.hypot(wide * co, deep * si);
  const d = add(mul(f, co), mul(l, si));
  for (const [p, pad] of under) {
    const v = sub(p, c);
    const on = dot(v, d);
    const side = Math.abs(dot(v, add(mul(f, -si), mul(l, co))));
    if (on > 0) r = Math.max(r, (on + pad) * (1 - Math.min(1, side / (pad * 2.6)) ** 2 * 0.45) - Math.max(0, side - pad * 1.6) * 0.6);
  }
  return r;
}
/** The robe's folds: a ridge, a valley, a ridge (degrees from his front to his left): few and broad, no two alike. */
const RIDGE = [21, 58, 97, 131, 164, 199, 232, 268, 303, 339];
const FOLD_AT: { a: number; k: number }[] = RIDGE.flatMap((a, i) => {
  const b = RIDGE[(i + 1) % RIDGE.length] + (i === RIDGE.length - 1 ? 360 : 0);
  return [{ a, k: 1 }, { a: a + (b - a) * (0.56 + 0.16 * (h1(i, 9) - 0.5)), k: -1 }];
});

// =============================================================================================
/** HIM AS A SOLID. */
export function bodyAnew(s: Skeleton, L: Look): Solid7 {
  const b = new Solid7(), R7 = L.coded ? PALE : RAMPS;
  const st = (r: readonly RGB[], o: Partial<Stuff> = {}): number => b.stuff({ ramp: r, ...o });
  // (the canyon's dust on his hem, higher in places)
  const DUST = st(R7.dust, { gain: 0.9 });
  const ROBE = st(R7.robe, { gain: 1.22, lift: 0.03, edge: true, whole: 5, paint: (_u, v, tone, p) => (p[2] < 2.2 + 1.8 * Math.sin(v * 31) + 1.2 * Math.sin(v * 73) ? [DUST, Math.max(0, tone - 2)] : 0) });
  const MANTLE = st(R7.mantle, { gain: 1.3, lift: 0.04, edge: true, whole: 5 });
  const LINING = st(R7.lining, { gain: 1.0 });
  const STOLE = st(R7.stole, { gain: 1.15, lift: 0.02, edge: true, takes: 0.6 });
  const [hf, hl, hu] = s.face;
  // (his face, by where on it: sockets under the brow, hollow cheeks, the blade of his nose, the slot of his mouth)
  const SKIN = st(R7.skin, { gain: 1.15, lift: -0.02, whole: 3 });
  const FACE = st(R7.skin, { gain: 1.0, lift: 0.05, whole: 3, paint: (_u, _v, tone, p) => {
    const d = mul(sub(p, headAt(s)), 1 / HEAD_K), F = dot(d, hf), l0 = dot(d, hl) / 0.92, U = dot(d, hu), A = Math.abs(l0);
    if (F < 1.2) return 0;
    const lit = Math.max(2, tone);
    if (U > 1.05 && U < 2.9 && A > 0.85 && A < 3.5) return [FACE, 0];
    if (U >= 2.9 && U < 4.2 && A < 3.8) return [FACE, Math.min(5, lit + 1)];
    if (U > -1.4 && U < 2.9 && A <= 0.85) return [FACE, Math.min(5, lit + (l0 < -0.2 ? 0 : 1))];
    if (U <= 1.05 && U > -0.5 && A < 3.9) return [FACE, Math.min(5, lit + 1)];
    if (U < -2.35 && U > -3.3 && A < 2.3 && L.jaw < 0.1) return [HOLLOW, 0];
    if (U <= -0.5 && U > -5 && A > 1.9) return [FACE, 1];
    if (U <= -0.5 && A <= 1.9) return [FACE, lit];
    return 0;
  } });
  const HANDS = st(R7.skin, { gain: 1.0, lift: 0.06, bold: 1.7, whole: 3 });
  const IRON = st(R7.iron, { gain: 1.2, gloss: 0.9, shine: 2, edge: true });
  const WOOD = st(R7.wood, { gain: 1.1, lift: 0.04, bold: 1.3 });
  const BRONZE = st(R7.bronze, { gain: 1.3, lift: 0.02, gloss: 0.93, shine: 2, edge: true });
  const HOLLOW = st(R7.hollow, { takes: 0 });
  const sing = L.sing;
  // (what burns: by how loud he is)
  const hot = sing > 0.85 ? [FLAME[2], FLAME[3], FLAME[4]] : sing > 0.5 ? [FLAME[1], FLAME[2], FLAME[3]] : sing > 0.22 ? [FLAME[0], FLAME[1], FLAME[2]] : ['#2c0e34', FLAME[0], FLAME[1]];
  const FIRE = st(flat(hot[0], hot[0], hot[0], hot[1], hot[1], hot[2], hot[2]), { glows: true, takes: 0, lift: 0.1 });
  const FIRE2 = st(flat(hot[1]), { glows: true, takes: 0 });
  const FIRE3 = st(flat(hot[2]), { glows: true, takes: 0 });
  const EYE = st(flat(SOCKET), { glows: true, takes: 0 });
  const tube = (name: string, m: number, ps: readonly (readonly [V3, number])[], n: number, ref: V3, cap: readonly [boolean, boolean] = [true, true]): void => {
    b.loft(name, m, along(ps.map(([p, r]) => ({ p, x: r, y: r })), ref, n, 180 / n), { cap });
  };

  // ---- HIS STAFF AND BELL ----
  const [cf, cl, cu] = s.chest;
  staffSolid(b, L, L.crook ?? cl, { WOOD, IRON, BRONZE, HOLLOW }, tube);
  if (L.gone) return b;

  const f = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]);
  const l: V3 = [-f[1], f[0], 0];
  const cl0 = Math.min(1, 5.5 / Math.max(1e-6, Math.hypot(L.come[0], L.come[1])));
  const come: V3 = [L.come[0] * cl0, L.come[1] * cl0, 0];
  const lag = mul(come, -1.5);
  const wind = L.wind;
  // (how his own voice shakes the cloth at a place: more the lower and the freer)
  const flap = (free: number, a: number): V3 => add(mul(wind, free), mul([0, 0, 1], len(wind) * free * 0.28 * Math.sin(L.flutter * 31 + a * 2.7)));

  // ---- his feet, bare, bony ----
  for (const [side, heel, toe] of [['L', s.heelL, s.toeL], ['R', s.heelR, s.toeR]] as const) {
    const d = norm(sub(toe, heel), [1, 0, 0]), x = norm(cross([0, 0, 1], d));
    b.loft(`foot${side}`, SKIN, [[-1.1, 1.3, 2.6], [2.5, 1.5, 3.6], [6, 1.9, 2.0], [9.4, 1.7, 1.0]].map(([o, w, h]) => {
      const c = add(heel, mul(d, o));
      return [add(add(c, mul(x, -w)), [0, 0, -0.3]), add(add(c, mul(x, -w * 0.6)), [0, 0, h]), add(add(c, mul(x, w * 0.6)), [0, 0, h]), add(add(c, mul(x, w)), [0, 0, -0.3])];
    }), { cap: [true, true] });
  }

  // ---- HIS ROBE ----
  const waistC = add(s.pelvis, mul(s.hips[2], B.waist * 0.6));
  const be = s.belly;
  const knee = lerp3(s.kneeL, s.kneeR, 0.5);
  const footMid = lerp3(lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5), 0.5);
  const kneesU: [V3, number][] = [[s.kneeL, 4.2], [s.kneeR, 4.2]];
  const shinU: [V3, number][] = [[lerp3(s.kneeL, s.ankleL, 0.55), 4.6], [lerp3(s.kneeR, s.ankleR, 0.55), 4.6], [s.kneeL, 5.2], [s.kneeR, 5.2]];
  const feetU: [V3, number][] = [[s.ankleL, 5.0], [s.ankleR, 5.0], [lerp3(s.heelL, s.toeL, 0.55), 2.6], [lerp3(s.heelR, s.toeR, 0.55), 2.6], [s.kneeL, 6], [s.kneeR, 6]];
  const pelv: V3 = [s.pelvis[0], s.pelvis[1], s.pelvis[2] - 1.2];
  type R = { c: V3; f: V3; l: V3; deep: number; wide: number; fold: number; under?: [V3, number][]; free: number; z?: number };
  const hang = (k: number): V3 => [footMid[0] * k + pelv[0] * (1 - k), footMid[1] * k + pelv[1] * (1 - k), pelv[2] * (1 - k) + 0.8 * k];
  const robe: R[] = [
    { c: add(s.neck, mul(cu, 0.4)), f: cf, l: cl, deep: 3.4, wide: 4, fold: 0, free: 0 },
    { c: lerp3(s.ribs, s.neck, 0.66), f: cf, l: cl, deep: B.ribDeep + 2.5, wide: B.shoulderHalf + 2, fold: 0, free: 0 },
    { c: add(s.ribs, mul(cf, 3.5 * (L.swell ?? 0))), f: cf, l: cl, deep: B.ribDeep + 6 + 5.5 * (L.swell ?? 0), wide: B.ribHalf + 5 + 4 * (L.swell ?? 0), fold: 0.03, free: 0 },
    { c: waistC, f: be[0], l: be[1], deep: B.waistDeep + 10, wide: B.waistHalf + 10, fold: 0.05, free: 0 },
    { c: pelv, f, l, deep: B.pelvisDeep + 13, wide: B.pelvisHalf + 11, fold: 0.09, free: 0.03 },
    { c: lerp3(hang(0.42), [knee[0], knee[1], hang(0.42)[2]], 0.5), f, l, deep: B.pelvisDeep + 15, wide: B.pelvisHalf + 12, fold: 0.13, under: kneesU, free: 0.2 },
    { c: hang(0.72), f, l, deep: B.pelvisDeep + 18, wide: B.pelvisHalf + 15.5, fold: 0.15, under: shinU, free: 0.5 },
    { c: hang(0.93), f, l, deep: B.pelvisDeep + 21, wide: B.pelvisHalf + 20, fold: 0.14, under: feetU, free: 0.85 },
    { c: hang(1), f, l, deep: B.pelvisDeep + 22, wide: B.pelvisHalf + 24, fold: 0.13, under: feetU, free: 1 },
  ];
  const sTop = add(L.staff.foot, mul(L.staff.up, 40));
  const sf = L.staff.up[2] > 0.9 && L.staff.foot[2] < 8 && dot(sub(L.staff.foot, pelv), l) < -4 ? { foot: L.staff.foot, top: sTop } : null;
  const at = (r: R, a0: number, k: number, more = 0): V3 => {
    const a = a0 * D;
    const rad = off(r.c, r.f, r.l, r.deep, r.wide, a, r.under ?? []) * (1 + r.fold * k) + more;
    const behind = Math.max(0, -Math.cos(a));
    const p = add(r.c, add(mul(r.f, Math.cos(a) * rad), mul(r.l, Math.sin(a) * rad)));
    const drag = add(mul(lag, r.free * (0.5 + 0.8 * behind)), mul(r.f, -behind * behind * r.free * 15));
    const q = add(add(p, drag), flap(r.free, a0));
    // (it never lies over the foot of his own staff, nor through it: it is held in there)
    if (sf && r.free > 0) {
      const z = Math.max(0, Math.min(1, q[2] / Math.max(1, sf.top[2]))), c0 = lerp3(sf.foot, sf.top, z), rel = sub(q, c0), sd = dot(rel, l), fw = dot(rel, f);
      const lim = Math.max(0, 1 - Math.max(0, Math.abs(fw) - 3) / 9) * (3 - sd);
      if (lim > 0 && sd < 3) { const q3 = add(q, mul(l, Math.min(lim, 30))); return [q3[0], q3[1], Math.max(0.5, q3[2])]; }
    }
    return [q[0], q[1], Math.max(0.5, q[2] + (r.free === 1 ? (k > 0 ? 0 : 0.9) : 0))];
  };
  const split = L.split ?? 0;
  if (split > 0.02 || L.spin) {
    // (AS A COAT: whole down to his waist; under it parted, by the leg that goes before; its tails hang behind his turning and fly where they trail)
    const lead = s.ankleL[0] * f[0] + s.ankleL[1] * f[1] >= s.ankleR[0] * f[0] + s.ankleR[1] * f[1] ? 1 : -1;
    const G = SPLIT_AT, spin = L.spin ?? 0;
    b.loft('robe', ROBE, robe.slice(0, 4).map((r) => FOLD_AT.map(({ a, k }) => at(r, a, k))), { back: LINING });
    const skirt = robe.slice(3).map((r, i0) => {
      const i = i0 + 3, w = split * G[i], c0 = lead * split * 9, free = r.free, r2: R = split > 0.3 ? { ...r, under: (r.under ?? []).filter(([p]) => dot(sub(p, pelv), f) < 6) } : r;
      const A = [{ a: 3, k: 0.4 }, ...FOLD_AT.filter(({ a }) => a > 6 && a < 354), { a: 357, k: 0.4 }];
      return A.map(({ a, k }) => {
        const a1 = c0 + w + (a / 360) * (360 - 2 * w), turnd = a1 - spin * 46 * free;
        // (where it trails it stands off him, most a third of the way round behind the way he turns)
        const fly = Math.abs(spin) * free * (0.16 + 0.5 * Math.max(0, Math.cos((a1 - (spin > 0 ? 235 : 125)) * D))), q = at(r2, turnd, k * (1 + 0.8 * Math.abs(spin) * free));
        const o = sub(q, r.c);
        return add(q, [o[0] * fly, o[1] * fly, (k > 0 ? 1.4 : 0.5) * fly * 24]);
      });
    });
    b.loft('skirt', ROBE, skirt, { back: LINING, open: true });
    legs(b, s, f, st, R7);
  } else if (L.torn < 0.02) b.loft('robe', ROBE, robe.map((r) => FOLD_AT.map(({ a, k }) => at(r, a, k))), { back: LINING });
  else ribbons(b, robe.map((r) => FOLD_AT.map(({ a, k }) => at(r, a, k))), ROBE, LINING, L);
  // (a cord round his waist, twice)
  const W0 = robe[3];
  for (const up of [-0.6, 1.0]) b.loft('cord', WOOD, [-0.65, 0.65].map((o) => ring(add(W0.c, mul(be[2], up + o)), mul(be[0], W0.deep + 0.7), mul(be[1], W0.wide + 0.7), 14)));

  // ---- HIS ARMS: sleeves that hang open from the wrist, long bony hands ----
  for (const side of ['L', 'R'] as const) {
    const sh = side === 'L' ? s.shoulderL : s.shoulderR, el = side === 'L' ? s.elbowL : s.elbowR, hand = side === 'L' ? s.handL : s.handR;
    const fore = norm(sub(hand, el), [0, 0, -1]), flen = len(sub(hand, el));
    const down = norm(sub([0, 0, -1], mul(fore, dot([0, 0, -1], fore))), mul(cf, -1));
    const across = norm(cross(down, fore));
    const upA = norm(sub(el, sh));
    const upRef = norm(sub(down, mul(upA, dot(down, upA))), cf);
    const upY = norm(cross(upRef, upA));
    // (how much the mouth can hang: all when his arm is level, none when it hangs straight)
    const level = Math.sqrt(Math.max(0, 1 - fore[2] * fore[2]));
    const swing = add(mul(lag, 0.9), mul(wind, 0.8));
    const sl = (u: number, r: number, drop: number, pull: number): V3[] => {
      const c = add(el, mul(fore, flen * u));
      return Array.from({ length: 10 }, (_, j) => {
        const a = (j / 10) * 360 * D;
        const co = Math.cos(a), low = Math.max(0, co);
        const p = add(c, add(mul(down, co * r + low * low * drop * level), mul(across, Math.sin(a) * r * (1 - 0.25 * low * (drop > 3 ? 1 : 0)))));
        return add(add(p, mul(fore, -low * low * pull)), mul(swing, low * drop * 0.08));
      });
    };
    b.loft(`sleeve${side}`, ROBE, [
      ring(add(sh, mul(upA, -0.6)), mul(upRef, 5.0), mul(upY, 5.0), 10), ring(lerp3(sh, el, 0.5), mul(upRef, 5.0), mul(upY, 4.8), 10),
      sl(0.02, 5.0, 2, 0), sl(0.36, 5.8, 9, 0.5), sl(0.8, 7.4, 19, 3.6),
    ], { back: LINING });
    // (its edge, the cult's pink)
    const e0 = sl(0.8, 7.7, 19.4, 3.6), e1 = sl(0.7, 7.3, 16.8, 3.0);
    b.loft(`cuff${side}`, STOLE, [e1, e0], { back: LINING });
    const wrist = add(el, mul(fore, flen - 2.0));
    tube(`arm${side}`, SKIN, [[add(el, mul(fore, flen * 0.35)), 1.7], [add(el, mul(fore, flen * 0.7)), 1.35], [wrist, 1.15]], 6, down);
    handSolid(b, HANDS, side, hand, fore, L, s);
  }

  // ---- HIS MANTLE: heavy, over his shoulders to his elbows; and its collar ----
  const armU: [V3, number][] = [[lerp3(s.shoulderL, s.elbowL, 0.12), 6.4], [lerp3(s.shoulderR, s.elbowR, 0.12), 6.4]];
  const lowU: [V3, number][] = [[lerp3(s.shoulderL, s.elbowL, 0.5), 7], [lerp3(s.shoulderR, s.elbowR, 0.5), 7]];
  const chestC = lerp3(s.ribs, s.neck, 0.84);
  const mant: R[] = [
    { c: add(s.neck, mul(cu, 1.6)), f: cf, l: cl, deep: 4.0, wide: 4.4, fold: 0, free: 0 },
    { c: add(chestC, mul(cf, 2 * (L.swell ?? 0))), f: cf, l: cl, deep: B.ribDeep + 4.0 + 3.5 * (L.swell ?? 0), wide: B.shoulderHalf + 5.5 + 3 * (L.swell ?? 0), fold: 0.02, under: armU, free: 0 },
    { c: add(lerp3(s.ribs, s.neck, 0.34), mul(cf, 3 * (L.swell ?? 0))), f: cf, l: cl, deep: B.ribDeep + 8.5 + 5 * (L.swell ?? 0), wide: B.shoulderHalf + 10 + 4 * (L.swell ?? 0), fold: 0.06, under: lowU, free: 0.08 },
    { c: add(s.ribs, mul(cu, -4.5)), f: cf, l: cl, deep: B.ribDeep + 11 + 3 * (L.swell ?? 0), wide: B.shoulderHalf + 12 + 3 * (L.swell ?? 0), fold: 0.1, under: [], free: 0.3 + 0.5 * Math.abs(L.spin ?? 0) },
  ];
  const lift = (side: 'L' | 'R'): number => { const a = side === 'L' ? sub(s.elbowL, s.shoulderL) : sub(s.elbowR, s.shoulderR); return clamp01((dot(norm(a), cu) + 0.75) / 1.5); };
  const upL = lift('L'), upR = lift('R');
  const MF = [16, 44, 74, 104, 136, 164, 196, 224, 256, 286, 316, 344].map((a, i) => ({ a, k: i % 2 ? -1 : 1 }));
  const mAt = (i: number, a0: number, k: number, more = 0): V3 => {
    const r = mant[i], p = at(r, a0, k, more), si = Math.sin(a0 * D);
    if (i < 2) return p;
    // (over an arm that goes up it goes up with it; its hem hangs lowest behind, in points)
    const up = si > 0 ? upL : upR, w = Math.abs(si) ** 1.4;
    const hem = i === 3 ? (k > 0 ? -2.6 : 0.6) - 4.4 * Math.max(0, -Math.cos(a0 * D)) : 0;
    return add(p, mul(cu, up * w * (i === 3 ? 13 : 7) + hem));
  };
  b.loft('mantle', MANTLE, mant.map((_, i) => MF.map(({ a, k }) => mAt(i, a, k))), { back: LINING });
  // (its pink edge)
  b.loft('mhem', STOLE, [MF.map(({ a, k }) => lerp3(mAt(2, a, k, 0.5), mAt(3, a, k, 0.5), 0.86)), MF.map(({ a, k }) => mAt(3, a, k, 0.5))], { back: LINING });
  // (THE COLLAR: stands high behind his head and round it, open in front, dark within: his face is seen against it, never against the pipes)
  const DARKIN = st(R7.hollow, { gain: 1, takes: 0.35 });
  const low = 1 - 0.88 * Math.abs(L.peek ?? 0);
  const colR = (up: number, r: number): V3[] => [64, 84, 104, 126, 152, 180, 208, 234, 256, 276, 296].map((a) => { const b0 = Math.max(0, 0.35 - 0.65 * Math.cos(a * D)) ** 1.3; return add(add(s.neck, mul(cu, 0.6 + low * up * (0.3 + 0.7 * b0))), add(mul(cf, Math.cos(a * D) * r * (Math.cos(a * D) < 0 ? 0.82 : 1) + 1), mul(cl, Math.sin(a * D) * r * 1.12))); });
  b.loft('collar', MANTLE, [colR(0, 4.4), colR(11, 9.2), colR(21, 11.4)], { open: true, back: DARKIN });
  b.loft('collaredge', STOLE, [colR(20, 11.6), colR(21.4, 11.9)], { open: true, back: STOLE });

  // ---- THE STOLE: over his neck, down before him to his shins, hanging free, a little behind him in all he does ----
  for (const sd of [1, -1]) {
    const path = (a0: number): V3[] => {
      const a = sd * a0;
      const p: V3[] = [
        add(add(s.neck, mul(cu, 3.0)), add(mul(cf, -1.6), mul(cl, sd * (3.6 + a0 * 0.05)))),
        add(at(mant[0], a * 1.9, 0, 0.9), mul(cu, 0.4)), at(mant[1], a * 1.1, 0, 0.9), mAt(2, a, 0, 1.0), mAt(3, a, 0, 1.0),
      ];
      // (from his chest it falls straight, unless the robe is before it)
      let last = p[p.length - 1];
      for (const i of [4, 5, 6, 7]) {
        const r = robe[i];
        // (parted, the coat takes its two bands with it, one to either side)
        const wide = sd * split * (SPLIT_AT[i] - 6) + (split > 0.02 ? (s.ankleL[0] * f[0] + s.ankleL[1] * f[1] >= s.ankleR[0] * f[0] + s.ankleR[1] * f[1] ? 9 : -9) * split : 0);
        if (split > 0.3) { last = add(at(r, a * (1 - 0.06 * i) + wide, 0.6, 1.1), add(mul(lag, 0.2 * (i - 3)), [0, 0, i === 7 ? 4 : 0])); p.push(last); continue; }
        const on = at(r, a * (1 - 0.06 * i) + wide, 0.6, 0.9);
        const fw = Math.max(dot(sub(on, r.c), f), dot(sub(last, r.c), f) - 1.2);
        const q: V3 = add(add(r.c, mul(f, fw)), mul(l, dot(sub(on, r.c), l)));
        last = add([q[0], q[1], on[2] + (i === 7 ? 4 : 0)], add(mul(lag, 0.25 * (i - 3)), mul(wind, 0.18 * (i - 3))));
        p.push(last);
      }
      return p;
    };
    const A = path(9), M = path(18), C = path(29);
    b.loft('stole', STOLE, [A, M.map((p) => add(p, mul(f, 0.35))), C], { open: true, back: LINING, dk: (_i, j) => (j === 8 ? -0.16 : 0) });
    // (its end: a dark bar and a fringe of bone)
    const n = A.length - 1;
    const bar = (p: V3[], k: number, o: number): V3 => add(lerp3(p[n], p[n - 1], k), mul(f, o));
    b.quad('stoleend', IRON, bar(A, 0.12, 0.7), bar(C, 0.12, 0.7), bar(C, 0.3, 0.7), bar(A, 0.3, 0.7), 0, IRON);
  }

  // ---- HIS PIPES ----
  // (WHERE ONE PIPE CRACKS when he is struck hard, and stays so: painted as bone, each tone one step of blue off it, so that the list of colours the
  // game lays on his pictures (a dot is its place in that list) can turn those dots alone into a burning crack: CRACKED)
  const CRACK = st(RAMPS.bone.map(([a, e, g]) => [a, e, g ^ 1] as const), { takes: 0 });
  // (where the light comes from, by the picture: right, toward the eye, up; as anew_solid.ts has it)
  const LIT: V3 = [-0.6, 0.42, 0.68];
  const pipes = pipesAnew(s, L);
  const back = mul(cf, -1);
  pipes.forEach((pp, n) => {
    const burst = L.burst?.[n < 9 ? n : n - 9] ?? 0;
    if (burst >= 1) return;
    const { r } = pp;
    const name = `pipe${n}`;
    const { long } = pp, sounds = sing > 0.62 && n < 9 && !L.mute?.includes(n);
    // (AN ORGAN PIPE'S MOUTH, low on it, before and behind: the dark slit, the lit lip over it, the flat below)
    const m0 = pp.drop + 25;
    const voice = Math.round(n < 9 ? Math.abs(n - 4) - 1 : Math.abs(n - 12.5) - 0.5);
    const full = L.fill ? (n < 9 ? L.fill[n] : Math.min(L.fill[n - 9], L.fill[n - 8]) * 0.98) : 0;
    const LIGHT = full > 0.01 ? st(L.coded && voice >= 0 ? VOICE_FILL[voice] : FILL, { glows: true, takes: 0, gain: 1.1, lift: 0.22 }) : -1;
    // (which way round it is turned to the eye, a share of it all round: as its rings are laid below)
    const X = norm(sub(back, mul(pp.dir, dot(back, pp.dir)))), eye = L.eye ?? back, facing = (Math.atan2(dot(eye, cross(pp.dir, X)), dot(eye, X)) * 180 / Math.PI - 12) / 360;
    // (and across it as one sees it: -1 at its left edge, 1 at its right)
    const right = norm(cross(L.coded ? pp.dir : [0, 0, 1], eye), [1, 0, 0]), Xr = dot(X, right), Yr = dot(cross(pp.dir, X), right);
    // (in his fight its dark flank is the one that covers the pipe beside it, never the one hidden by it: each told from the next bowed as upright; unless the light tells them apart by itself, from the left)
    const step = n === 8 || n === pipes.length - 1 ? sub(pp.pts[2], pipes[n - 1].pts[2]) : sub(pipes[n + 1].pts[2], pp.pts[2]), beside = norm(sub(step, mul(pp.dir, dot(step, pp.dir)))), midst = norm(sub(eye, mul(pp.dir, dot(eye, pp.dir))));
    const sun = norm(add(mul(norm(cross([0, 0, 1], eye), [1, 0, 0]), LIT[0]), add(mul(norm([eye[0], eye[1], 0]), LIT[1]), [0, 0, LIT[2]]))), onMid = Math.max(0, dot(sun, midst)), onLeft = Math.max(0, 0.6 * dot(sun, midst) - 0.8 * dot(sun, right));
    const turn = L.coded && dot(right, beside) * dot(eye, beside) > 0.1 && (onMid > 0.56 || onLeft < 0.25) ? -1 : 1;
    const across = (v: number): number => turn * (Xr * Math.cos((v * 360 + 12) * D) + Yr * Math.sin((v * 360 + 12) * D));
    const SOOT = L.coded ? st(PALE.soot, { gain: 1, lift: 0, takes: 0.3 }) : -1;
    // (the rank that stands nearer to the eye in bone's own shade where no light comes, the one behind it a tone down: what is seen of it between them is the gap)
    const nearer = dot(eye, X) * (n < 9 ? -1 : 1), lit = L.coded ? { gain: 1.0, lift: nearer > 0.25 ? 0.13 : nearer < -0.25 ? -0.04 : 0.08 } : { gain: 1.28, lift: n < 9 ? 0.02 : -0.16 };
    const BONE = st(L.coded ? VOICE_BONE[voice < 0 ? 4 : voice] : R7.bone, { ...lit, whole: L.coded ? 2 : 4, paint: (u, v, tone) => {
      const d = u * long, face = Math.min(Math.abs(v - 0.5), v, 1 - v);
      // (soot: a dark lip round its mouth, lower on one side than on the other)
      if (SOOT >= 0 && d > long - 1.5 - 1.1 * h1(n, Math.floor(v * 5))) return [SOOT, tone > 2 ? 3 : 0];
      // (filled so far: wine at its root, pink, gold under its foremost edge, and that edge white-gold; and each pipe told from the next, before and behind: its spine lighter, its flanks darker)
      if (LIGHT >= 0 && u < full) {
        // (and between one pipe and the next it stays dark, a dot to each side as one sees it, most of all from behind, where the hinder row stands close: else his back is one block of light)
        if (Math.abs(((v - facing + 1.5) % 1) - 0.5) > (n < 9 ? 0.135 : 0.1)) return [BONE, n < 9 ? 1 : 0];
        const up = u / full, at = 1.2 + 3.4 * up * up + 0.9 * full + 0.45 * (tone - 3) + (face < 0.07 ? 0.8 : 0) - (n < 9 ? 0 : 0.4);
        return [LIGHT, full < 0.995 && (full - u) * long < 3.5 ? 6 : Math.max(1, Math.min(5, Math.round(at)))];
      }
      if (!L.coded && n === 5 && d > 24 && Math.abs(((v * 3 + 0.5) % 1) / 3 - 1 / 6 - 0.035 * Math.sin(u * 27)) < 0.05 + 0.05 * u) return [CRACK, tone];
      if (face < 0.14) {
        if (d > m0 && d < m0 + 3) return sounds && face < 0.1 ? [FIRE2, 3] : SOOT < 0 ? [HOLLOW, 1] : d < m0 + 2 ? [BONE, 1] : [BONE, Math.min(4, tone + 1)];
        if (d >= m0 + 3 && d < m0 + 5) return [BONE, Math.min(5, tone + 1)];
        if (d > m0 - 3 && d <= m0) return [BONE, Math.max(1, tone - 1)];
      }
      // (FOUR TONES, and each pipe round by itself, in the light as in the shade: the flank turned from the light a tone down)
      if (SOOT >= 0) { const s = across(v); return [BONE, tone >= 4 ? (s > 0.5 ? 3 : 4) : tone === 3 ? (s > 0.45 ? 2 : 3) : tone === 2 ? (s > 0.42 ? 1 : s < -0.5 ? 3 : 2) : nearer > -0.25 && s < 0.42 && s > -0.8 ? 2 : 1]; }
      return tone;
    } });
    b.stuffs[BONE].paint = wrapTone(b.stuffs[BONE].paint as NonNullable<Stuff['paint']>);
    const N = pp.pts.length;
    const rag = n === 1 || n === 6 ? 1.6 : 0.2;
    const prof = [0.92, 0.98, 1, 1, 1, 1.1];
    const rings = along(pp.pts.map((p, i) => ({ p, x: r * prof[i], y: r * prof[i] })), back, 9, 12);
    rings[N - 1] = rings[N - 1].map((p, j) => add(p, mul(pp.dir, rag * (h1(n * 9 + j, 1) - 0.62))));
    b.loft(name, BONE, rings);
    // (its wall, and what is in it)
    const c = pp.top;
    const inn = (k: number, d: number): V3[] => rings[N - 1].map((p, j) => { const o = add(c, mul(pp.dir, dot(sub(p, c), pp.dir))); return add(lerp3(o, d ? add(lerp3(c, rings[N - 1][j], 1), mul(pp.dir, -dot(sub(p, c), pp.dir))) : p, k), mul(pp.dir, -d)); });
    b.loft(`${name}lip`, SOOT >= 0 ? SOOT : BONE, [rings[N - 1], inn(0.68, 0)]);
    b.loft(`${name}in`, HOLLOW, [inn(0.68, 0), inn(0.62, 2.2)]);
    const deep = inn(0.62, 2.2), mid = add(c, mul(pp.dir, -2.6));
    for (let j = 0; j < deep.length; j++) b.tri(`${name}in`, sounds ? FIRE3 : HOLLOW, mid, deep[j], deep[(j + 1) % deep.length]);
  });
  // (two iron rails across them, before and behind; dull ones in his fight: a glint along them was a white line across his back)
  const RAIL = L.coded ? st(R7.iron, { gain: 0.9, lift: -0.05 }) : IRON;
  for (const [from, to, d] of [[0, 8, 22], [2, 6, 46]] as const) for (const s2 of [1, -1]) {
    const on = pipes.map((pp, n) => ({ pp, n })).filter(({ n }) => (s2 < 0 ? n < 9 && n >= from && n <= to : n >= 9 + from && n <= 8 + to) && (L.burst?.[n < 9 ? n : n - 9] ?? 0) < 1);
    if (on.length < 2) continue;
    b.loft(`rail${d}${s2}`, RAIL, along(on.map(({ pp }) => ({ p: add(add(pp.pts[0], mul(pp.dir, d + pp.drop)), mul(back, s2 * (pp.r + 0.4))), x: 1.1, y: 0.7 })), cu, 4, 45), { cap: [true, true] });
  }
  // (THE WIND CHEST: one arched beam of bone across his back, wider than his shoulders, from hip to hip; a knuckle under each pipe)
  if ((L.burst ?? []).filter((k) => k >= 1).length < 9) {
    const CHEST = st(L.coded ? VOICE_BONE[4] : R7.bone, { gain: 1.25, lift: -0.02, whole: 4 });
    const cat = (i: number): V3 => { const i0 = Math.max(-4, Math.min(4, i)); const p0 = pipes[4].pts[0]; return add(add(p0, mul(cl, i * STEP)), add(mul(back, 1.6 - 0.42 * i * i), mul(cu, -DROP(i) - 0.6 + 0 * i0))); };
    b.loft('chest', CHEST, along([-4.7, -4.2, -3, -2, -1, 0, 1, 2, 3, 4.2, 4.7].map((i) => ({ p: cat(i), x: Math.abs(i) > 4.5 ? 1.2 : Math.abs(i) > 4 ? 2.4 : 4.0, y: Math.abs(i) > 4.5 ? 1.4 : Math.abs(i) > 4 ? 3 : 4.8 })), cu, 8, 22.5), { cap: [true, true] });
    for (let i = -4; i <= 4; i++) b.ball(`root${i}`, CHEST, add(pipes[i + 4].pts[0], mul(cu, 2.6)), mul(cl, 2.9), mul(back, 3.4), mul(cu, 2.0), 3, 7);
  }

  headSolid(b, s, L, { SKIN: FACE, HOLLOW, FIRE2, FIRE3, EYE, TOOTH: st(RAMPS.bone, { gain: 0.4, lift: 0.5, bold: 2.4, takes: 0 }) });

  // ---- his light ----
  if (L.jaw > 0.12 || sing > 0.6) {
    const [ff, , fu] = s.face;
    const m = add(add(headAt(s), mul(ff, 8.5)), mul(fu, -3.5 - 4 * L.jaw));
    b.glows.push({ a: m, b: add(m, mul(ff, 3)), r: 6 + 6 * L.jaw, k: 0.5 + 0.5 * L.jaw });
  }
  if (L.fill) pipes.slice(0, 9).forEach((pp, n) => { const k = L.fill![n]; if (k > 0.05 && (L.burst?.[n] ?? 0) < 1) b.glows.push({ a: add(pp.pts[0], mul(pp.dir, pp.long * Math.max(0, k - 0.35))), b: add(pp.pts[0], mul(pp.dir, pp.long * k)), r: 6, k: 0.55 }); });
  if (sing > 0.62) for (const pp of pipes.slice(0, 9).filter((_, n) => !L.mute?.includes(n))) b.glows.push({ a: add(pp.top, mul(pp.dir, 1)), b: add(pp.top, mul(pp.dir, 4)), r: 5 * sing, k: 0.8 * sing });
  return b;
}
/** (a paint that gives back the tone it was told: no change) */
function wrapTone(f: NonNullable<Stuff['paint']>): NonNullable<Stuff['paint']> {
  return (u, v, tone, p) => { const r = f(u, v, tone, p); return typeof r === 'number' ? (r === tone ? 0 : r) : r; };
}

/** How far to either side of the leg that goes before his robe is parted, ring by ring down (degrees, at its widest). */
const SPLIT_AT = [0, 0, 0, 2, 18, 42, 56, 64, 68];
/** HIS LEGS, seen when his robe parts: gaunt and long: dark hose to the knee, the bony shin bare under it, wound once with linen over the ankle. */
function legs(b: Solid7, s: Skeleton, f: V3, st: (r: readonly RGB[], o?: Partial<Stuff>) => number, R7: typeof RAMPS | typeof PALE): void {
  const HOSE = st(R7.mantle, { gain: 1.2, lift: 0.10, edge: true, whole: 4 }), SHIN = st(R7.skin, { gain: 1.1, lift: 0.0, whole: 3 }), BAND = st(R7.dust, { gain: 1.1, lift: 0.04 });
  for (const [n, hip, knee, ankle] of [['L', s.hipL, s.kneeL, s.ankleL], ['R', s.hipR, s.kneeR, s.ankleR]] as const) {
    const at = (a: V3, c: V3, k: number): V3 => lerp3(a, c, k);
    b.loft(`thigh${n}`, HOSE, along([{ p: hip, x: 6.0, y: 5.6 }, { p: at(hip, knee, 0.5), x: 5.4, y: 5.0 }, { p: at(hip, knee, 0.9), x: 4.2, y: 4.0 }, { p: at(knee, ankle, 0.12), x: 4.0, y: 3.8 }], f, 7, 20), { cap: [true, true] });
    b.loft(`shin${n}`, SHIN, along([{ p: at(knee, ankle, 0.08), x: 3.3, y: 3.0 }, { p: at(knee, ankle, 0.32), x: 3.2, y: 2.9 }, { p: at(knee, ankle, 0.7), x: 2.2, y: 2.0 }, { p: ankle, x: 2.0, y: 1.9 }], f, 7, 20), { cap: [true, true] });
    b.loft(`band${n}`, BAND, along([{ p: at(knee, ankle, 0.66), x: 2.9, y: 2.7 }, { p: at(knee, ankle, 0.92), x: 2.7, y: 2.6 }], f, 7, 20));
  }
}

/** His robe in his own voice: every fold torn from the next, streaming away. */
function ribbons(b: Solid7, rings: V3[][], m: number, lining: number, L: Look): void {
  const n = rings[0].length;
  for (let j = 0; j < n; j += 2) {
    const strip = [2, 1, 0].map((q) => rings.map((r, i) => {
      const k = smooth(clamp01(L.torn * 1.6 - 0.6 * h1(j, 2))) * (i / (rings.length - 1)) ** 1.3;
      const p = r[(j + q) % n], c = mul(r.reduce((s, x) => add(s, x), [0, 0, 0] as V3), 1 / n);
      const out = norm(sub(p, c), [1, 0, 0]);
      const wave = Math.sin(L.flutter * 23 + j * 1.9 + i * 0.9);
      const mid = r[(j + 1) % n];
      const q2 = lerp3(p, mid, 0.55 * k * (0.5 + 0.5 * (i / rings.length)));
      return add(q2, add(mul(out, k * (16 + 12 * h1(j, 4))), [0, 0, k * (10 + 30 * h1(j, 6) + 8 * wave)]));
    }));
    b.loft(`rib${j}`, m, strip, { open: true, back: lining });
  }
}

type Tube = (name: string, m: number, ps: readonly (readonly [V3, number])[], n: number, ref: V3, cap?: readonly [boolean, boolean]) => void;
export const BELL_LONG = 11;
/** Where the bell hangs from, and the ways its crook goes. */
export function bellAt(L: Pick<Look, 'staff' | 'swing' | 'fling' | 'bellK' | 'bellTo'>, cl: V3): { hook: V3[]; hang: V3; down: V3; out: V3 } {
  const { foot, up } = L.staff;
  const head = add(foot, mul(up, STAFF_LONG));
  const side = norm(sub(cl, mul(up, dot(cl, up))), [0, 1, 0]);
  const out = mul(side, -1), hk = 1 + ((L.bellK ?? 1) - 1) * 0.62;
  const hook: V3[] = ([[-3, 0], [2.4, 0.3], [6.4, 1.8], [8.8, 5.0], [8.6, 8.6], [6.2, 10.6], [3.6, 10.0]] as const).map(([u, o]) => add(head, add(mul(up, u * hk), mul(out, o * hk))));
  const hang = hook[hook.length - 1];
  const hd = norm(add([0, 0, -1], mul(out, L.swing)), [0, 0, -1]);
  let down = norm(lerp3(hd, up, L.fling), [0, 0, -1]);
  if (L.bellTo && L.bellTo.k > 0) down = norm(lerp3(down, L.bellTo.to, L.bellTo.k), down);
  return { hook, hang, down, out };
}
function staffSolid(b: Solid7, L: Look, cl: V3, m: { WOOD: number; IRON: number; BRONZE: number; HOLLOW: number }, tube: Tube): void {
  const { foot, up } = L.staff;
  const { hook, hang, down } = bellAt(L, cl);
  const at = (z: number): V3 => add(foot, mul(up, z)), K = L.bellK ?? 1, th = 1 + (K - 1) * 0.3;
  tube('staff', m.WOOD, [[at(1), 1.15 * th], [at(STAFF_LONG * 0.3), 1.35 * th], [at(STAFF_LONG * 0.62), 1.2 * th], [at(STAFF_LONG - 2), 1.3 * th]], 6, cl);
  tube('ferrule', m.IRON, [[at(-0.4), 0.9], [at(1.2), 1.75], [at(5), 1.7]], 6, cl);
  tube('collar1', m.IRON, [[at(STAFF_LONG - 5), 2.0], [at(STAFF_LONG - 1), 2.2]], 6, cl);
  tube('knot', m.WOOD, [[at(STAFF_LONG * 0.8), 1.2], [at(STAFF_LONG * 0.82), 2.0], [at(STAFF_LONG * 0.85), 1.2]], 6, cl);
  tube('crook', m.WOOD, hook.map((p, i) => [p, [1.5, 1.6, 1.5, 1.45, 1.35, 1.2, 0.9][i] * th] as const), 6, norm(cross(up, cl)));
  const H = BELL_LONG * K;
  if (L.loose) { bellSolid(b, add(L.loose.at, mul(L.loose.down, -H / 2)), L.loose.down, L.loose.roll, L.clap, m, tube, K); return; }
  let low = 1e9;
  for (const [h, r] of [[H, 6.3 * K], [H * 0.5, 4 * K]] as const) low = Math.min(low, hang[2] + down[2] * h - r * Math.sqrt(Math.max(0, 1 - down[2] * down[2])));
  bellSolid(b, add(hang, [0, 0, Math.max(0, 0.4 - low - (L.bellTo?.deep ?? 0))]), down, 0, L.clap, m, tube, K);
}
/** THE BELL, as big as his head: old bronze, a dent in its side; its clapper. */
export function bellSolid(b: Solid7, top: V3, down: V3, roll: number, clap: number, m: { IRON: number; BRONZE: number; HOLLOW: number }, tube: Tube, K = 1): void {
  const H = BELL_LONG;
  const x1 = norm(cross(down, Math.abs(down[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0])), x2 = cross(down, x1);
  const e1 = add(mul(x1, Math.cos(roll)), mul(x2, Math.sin(roll))), e2 = cross(down, e1);
  const prof: [number, number][] = [[0.4, 1.0], [1.2, 2.5], [2.4, 3.5], [5.4, 4.0], [8.2, 4.7], [9.9, 6.0], [H, 6.2]];
  const rr = (h: number, r: number, k = 1): V3[] => ring(add(top, mul(down, h * K)), mul(e1, r * k * K), mul(e2, r * k * K), 12, (_d, j) => (j === 4 && h > 3 && h < 9 ? 0.82 : 1), 15);
  b.loft('bell', m.BRONZE, prof.map(([h, r]) => rr(h, r)), { cap: [true, false], dk: (i, j) => (i === 3 ? -0.05 : 0) - (j === 3 || j === 4 ? 0.12 : 0) });
  b.loft('belllip', m.BRONZE, [rr(H, 6.2), rr(H + 0.1, 5.3)], { dk: () => 0.05 });
  b.loft('bellin', m.HOLLOW, [rr(H, 5.3), rr(3, 3.2)]);
  b.loft('bellband', m.BRONZE, [rr(4.0, 4.15), rr(5.0, 4.3)], { dk: () => 0.1 });
  tube('eye', m.IRON, [[add(top, mul(down, -1.4 * K)), 1.3 * K], [add(top, mul(down, 0.8 * K)), 1.3 * K]], 6, e1);
  const cd = norm(add(down, mul(e2, clap * 0.42)));
  tube('clapper', m.IRON, [[add(top, mul(down, 4 * K)), 0.6 * K], [add(top, mul(cd, (H - 0.6) * K)), 0.7 * K], [add(top, mul(cd, (H + 0.8) * K)), 1.7 * K], [add(top, mul(cd, (H + 2.8) * K)), 1.5 * K]], 6, e1);
}

/** A HAND: long, bony; open, or closed round the staff. */
function handSolid(b: Solid7, m: number, side: 'L' | 'R', hand: V3, fore: V3, L: Look, s: Skeleton): void {
  const name = `hand${side}`;
  const { foot, up } = L.staff;
  const rel = sub(hand, foot);
  const holds = side === 'R' || L.leftOn || len(sub(rel, mul(up, dot(rel, up)))) < 1.6;
  if (holds) {
    // (the palm on the staff, four fingers round it, the thumb over them)
    const x = norm(sub(fore, mul(up, dot(fore, up))), s.chest[0]), y = cross(up, x);
    const c = add(foot, mul(up, dot(rel, up)));
    b.block(name, m, add(c, mul(x, -1.7)), mul(x, 1.0), mul(y, 1.3), mul(up, 2.1));
    for (let i = 0; i < 4; i++) {
      const o = add(c, mul(up, 2.3 - i * 1.45));
      const pts = [-150, -80, -10, 60, 120].map((a) => add(o, add(mul(x, Math.cos(a * D) * 1.95), mul(y, Math.sin(a * D) * 1.95))));
      b.loft(`${name}f${i}`, m, along(pts.map((p) => ({ p, x: 0.72, y: 0.72 })), up, 4, 45), { cap: [true, true] });
    }
    b.loft(`${name}t`, m, along([[-1.6, 1.4, 1.6], [0.4, 2.1, 3.2], [1.8, 1.0, 3.6]].map(([a, c2, u]) => ({ p: add(add(c, mul(x, a)), add(mul(y, c2), mul(up, u))), x: 0.7, y: 0.7 })), up, 4, 45), { cap: [true, true] });
    return;
  }
  // (open, palm up and out: he leads a choir)
  const cu = s.chest[2], cl = s.chest[1];
  const inn = side === 'L' ? mul(cl, -1) : cl;
  const x = norm(sub(inn, mul(fore, dot(inn, fore))), cu), n = norm(cross(fore, x));
  const c = add(hand, mul(fore, -0.2));
  b.block(name, m, c, mul(fore, 1.9), mul(x, 1.7), mul(n, 0.8));
  const bent = [0.1, 0.34, 0.2, 0.02];
  for (let i = 0; i < 4; i++) {
    const w = (i - 1.5) * 0.95, out = (i - 1.5) * 0.2;
    const d1 = norm(add(add(fore, mul(x, out)), mul(n, -bent[i]))), d2 = norm(add(add(fore, mul(x, out * 1.3)), mul(n, bent[i] * 1.6)));
    const p0 = add(c, add(mul(fore, 1.6), mul(x, w))), l1 = [3.0, 3.4, 3.2, 2.6][i], p1 = add(p0, mul(d1, l1)), p2 = add(p1, mul(d2, l1 * 0.9));
    b.loft(`${name}f${i}`, m, along([{ p: p0, x: 0.62, y: 0.62 }, { p: p1, x: 0.6, y: 0.6 }, { p: p2, x: 0.42, y: 0.42 }], x, 4, 45), { cap: [true, true] });
  }
  const t0 = add(c, add(mul(x, 1.4), mul(fore, -0.8))), t1 = add(t0, add(mul(x, 2.2), mul(fore, 1.4)));
  b.loft(`${name}t`, m, along([{ p: t0, x: 0.7, y: 0.7 }, { p: t1, x: 0.6, y: 0.6 }, { p: add(t1, add(mul(x, 0.6), mul(fore, 2))), x: 0.42, y: 0.42 }], n, 4, 45), { cap: [true, true] });
}

const HEAD_K = 1.55;
/** The middle of it: a third bigger than his bones have it, it stands so much higher and further forward. */
export const headAtOf = (s: Skeleton): V3 => headAt(s);
const headAt = (s: Skeleton): V3 => add(s.head, add(mul(s.face[2], 2.6), mul(s.face[0], 2.2)));
/** HIS HEAD: long, gaunt, hairless: a high forehead, hollow cheeks, a heavy brow, a jaw that drops too far. */
function headSolid(b: Solid7, s: Skeleton, L: Look, m: { SKIN: number; HOLLOW: number; FIRE2: number; FIRE3: number; EYE: number; TOOTH: number }): void {
  const [ff, fl, fu] = s.face;
  const K = HEAD_K;
  const P = (f: number, l: number, u: number): V3 => add(headAt(s), add(mul(ff, f * K), add(mul(fl, l * K * 0.92), mul(fu, u * K))));
  type Half = readonly (readonly [number, number])[];
  const round = (h: Half, u: number | ((i: number) => number)): V3[] => {
    const z = (i: number): number => (typeof u === 'number' ? u : u(i));
    const a = h.map(([f, l], i) => P(f, l, z(i)));
    const c = h.slice(1, -1).map(([f, l], i) => P(f, -l, z(i + 1))).reverse();
    return [...a, ...c];
  };
  const neckTop = P(-1.6, 0, -4.4);
  b.loft('neck', m.SKIN, along([{ p: add(s.neck, mul(s.chest[2], -1)), x: 2.5, y: 2.8 }, { p: lerp3(s.neck, neckTop, 0.5), x: 1.9, y: 2.0 }, { p: neckTop, x: 2.3, y: 2.5 }], ff, 7, 0), {});
  // (the skull, from his upper lip to his crown)
  b.loft('head', m.SKIN, [
    round([[4.7, 0], [4.3, 1.5], [2.5, 2.6], [0, 3.2], [-2.8, 3.0], [-4.4, 1.8], [-4.8, 0]], -2.6),
    round([[4.9, 0], [4.4, 1.6], [2.4, 2.7], [0.2, 3.5], [-3, 3.5], [-5, 2.1], [-5.5, 0]], -1.0),
    round([[4.9, 0], [4.7, 1.8], [3.7, 3.6], [0.6, 4.3], [-3.2, 4.2], [-5.6, 2.5], [-6.1, 0]], (i) => (i === 2 ? 0.4 : 0.7)),
    round([[4.9, 0], [3.5, 1.7], [3.2, 3.4], [0.7, 4.3], [-3.3, 4.4], [-5.9, 2.6], [-6.4, 0]], 2.1),
    round([[5.7, 0], [5.6, 1.9], [4.3, 3.7], [0.7, 4.5], [-3.4, 4.6], [-6.0, 2.7], [-6.6, 0]], (i) => (i === 0 ? 3.1 : i === 1 ? 3.3 : 3.7)),
    round([[5.3, 0], [5.0, 2.0], [3.8, 3.6], [0.5, 4.5], [-3.5, 4.6], [-6.0, 2.7], [-6.6, 0]], 6.0),
    round([[4.0, 0], [3.7, 1.7], [2.6, 3.0], [0, 3.6], [-3.4, 3.7], [-5.3, 2.1], [-5.8, 0]], 8.1),
    round([[1.2, 0], [1.0, 0.8], [0.4, 1.4], [-0.6, 1.7], [-2.2, 1.6], [-3.2, 0.9], [-3.4, 0]], 9.3),
  ], { cap: [false, true] });
  // (his nose: a thin blade)
  const n0 = P(5.6, 0, 3.0), n1 = P(7.3, 0, -0.7), n2 = P(4.8, 0, -1.5);
  for (const sd of [1, -1]) {
    b.tri('nose', m.SKIN, n0, n1, P(4.6, sd * 1.15, -0.7), 0.02);
    b.tri('nose', m.SKIN, n1, n2, P(4.6, sd * 1.15, -0.7), -0.1);
  }
  for (const sd of [1, -1]) b.block(`ear${sd}`, m.SKIN, P(-0.6, sd * 4.5, 1.0), mul(ff, 0.9), mul(fl, 0.5), mul(fu, 2.0));
  // (his jaw: on its hinge before his ears)
  const ang = (4 + 52 * L.jaw) * D, co = Math.cos(ang), si = Math.sin(ang), hf = -0.4, hu = -0.6, drop = 4 * L.jaw;
  const J = (f: number, l: number, u: number): V3 => { const x = f - hf, y = u - hu; return P(hf + x * co + y * si, l * (1 + 0.26 * L.jaw), hu - x * si + y * co - drop); };
  const half = (h: Half, u: number[]): V3[] => [...h.map(([f, l], i) => J(f, l, u[i])), ...h.slice(1, -1).map(([f, l], i) => J(f, -l, u[i + 1])).reverse()];
  const lipJ: Half = [[4.7, 0], [4.2, 1.45], [2.5, 2.4], [0.2, 3.1], [-1.6, 2.9], [-1.8, 0]];
  b.loft('jaw', m.SKIN, [
    half(lipJ, [-2.7, -2.7, -2.6, -1.9, -1.2, -1.6]),
    half([[4.7, 0], [4.3, 1.5], [2.3, 2.3], [0.1, 2.9], [-1.5, 2.6], [-1.6, 0]], [-4.4, -4.4, -4.2, -3.4, -2.4, -2.6]),
    half([[5.2, 0], [4.6, 1.8], [2.0, 2.2], [-0.2, 2.3], [-1.4, 1.8], [-1.4, 0]], [-7.2, -7.1, -5.8, -4.6, -3.4, -3.6]),
  ], { cap: [false, true] });
  // (what is between: his throat, burning when he sings; strings of skin at the corners)
  const lipU: Half = [[4.3, 0], [3.9, 1.3], [2.3, 2.3], [0, 2.9]];
  const mouthM = m.HOLLOW;
  for (const sd of [1, -1]) for (let i = 0; i < 3; i++) {
    const a = P(lipU[i][0] - 0.5 - 1.6 * L.jaw, sd * lipU[i][1] * 0.95, -2.2), c = P(lipU[i + 1][0] - 0.5 - (i < 1 ? 1.2 * L.jaw : 0), sd * lipU[i + 1][1] * 0.95, -2.2);
    const a2 = J(lipJ[i][0] - 0.5 - 1.2 * L.jaw, sd * lipJ[i][1] * 0.95, -3.0), c2 = J(lipJ[i + 1][0] - 0.5, sd * lipJ[i + 1][1] * 0.95, -3.0);
    b.quad('throat', i < 2 ? mouthM : m.HOLLOW, a, c, c2, a2);
  }
  if (L.jaw > 0.25) {
    // (A SINGER'S MOUTH, torn wide: a dark round, his long teeth above, the light behind the teeth; the cheeks stretched thin)
    const w = 2.9 + 0.7 * L.jaw, high = 1.6 + 1.7 * L.jaw;
    const row = (f: number, u: number, k: number): V3[] => [-1, -0.62, -0.22, 0.22, 0.62, 1].map((x) => P(f - 1.5 * x * x, x * w * k, u));
    const up = row(4.1, -2.4, 1), lo = row(3.5, -2.4 - high, 0.94);
    for (let i = 0; i < 5; i++) b.quad('throat2', m.FIRE2, up[i], up[i + 1], lo[i + 1], lo[i]);
    // (four of them, long, apart)
    for (const [i, x] of [-1.95, -0.7, 0.55, 1.8].entries()) {
      const f0 = 5.3 - 0.16 * x * x, long = i % 3 ? 2.7 : 1.9;
      b.quad(`tooth${i}`, m.TOOTH, P(f0, x - 0.44, -2.1), P(f0, x + 0.44, -2.1), P(f0 - 0.2, x + 0.34, -2.1 - long), P(f0 - 0.2, x - 0.34, -2.1 - long), 0.5);
    }
    for (const sd of [1, -1]) b.quad('cheek', m.SKIN, P(1.2, sd * 3.2, -2.4), P(-1.4, sd * 3.2, -2.2), J(-1.2, sd * 2.8, -2.2), J(0.6, sd * 2.8, -2.4), -0.12);
  }
  for (const sd of [1, -1]) for (const e of [1.7, 2.6]) b.dot(P(3.7, sd * e, 1.95), m.EYE, 3, 'head', 0, 0, e > 2 ? 0.4 : 1.8);
}

// =============================================================================================
/** The stage of one of his eight sides. */
export function anewStage(side: WuSide): Stage {
  const c = ANEW_CANVAS;
  return stage(side === 'front' ? 'front' : (`turn${MORE_TURN[side as keyof typeof MORE_TURN]}` as never), c.ax, c.ay, c);
}
/** HIS HEAD ROUND OVER HIS SHOULDER: craned out to that side and turned back, till his cheek is seen past the pipes from behind. */
function looksRound(s: Skeleton, k: number): Skeleton {
  const n = Math.abs(k), a = k * 122 * D, up = 14 * D;
  const f0 = norm([s.face[0][0], s.face[0][1], 0], [1, 0, 0]), l0: V3 = [-f0[1], f0[0], 0];
  const out = add(mul(f0, Math.cos(a)), mul(l0, Math.sin(a))), turned: V3 = add(mul(out, Math.cos(up)), [0, 0, Math.sin(up)]);
  // (level as he looks round, however far he leans)
  const f = norm(lerp3(add(mul(s.face[0], Math.cos(a)), mul(s.face[1], Math.sin(a))), turned, n)), l = norm(cross(norm(lerp3(s.face[2], [0, 0, 1], n)), f));
  const face: Skeleton['face'] = [f, l, cross(f, l)];
  return { ...s, face, head: add(s.head, add(mul(s.chest[1], 13 * k), add(mul(s.chest[0], -1.5 * n), [0, 0, 1.5 * n]))) };
}
/** NO BLACK LINE ROUND HIM: the painter's one dark line, where he ends on the side away from the light, takes the deep tone of whatever it runs along. */
export function unlined(d: Drawn7, b: Solid7): Drawn7 {
  const { px, stuff } = d, W = px.w, o = px.d;
  for (let k = W; k < stuff.length; k++) {
    if (stuff[k] >= 0 || o[k * 4 + 3] !== 255 || o[k * 4] !== 18 || o[k * 4 + 1] !== 15 || o[k * 4 + 2] !== 44) continue;
    const n = stuff[k - 1] >= 0 ? stuff[k - 1] : stuff[k - W];
    if (n >= 0 && n < 1000) o.set(b.stuffs[n].ramp[0], k * 4);
  }
  return d;
}
export interface AnewPicture { px: Px; lights: Light[]; stage: Stage }
/** HIM PAINTED: his bones, his look, his side. */
export function paintAnew(s0: Skeleton, L: Look, st: Stage, rim: string | null = ENEMY_RIM): AnewPicture {
  const s = L.peek ? looksRound(s0, L.peek) : s0;
  const b = bodyAnew(s, L.fill || L.coded ? { ...L, eye: st.eye } : L);
  const { px } = L.coded ? unlined(paint7(b, st, [], ANEW_CANVAS.w, ANEW_CANVAS.h, rim, null, PINK_GLOW), b) : paint7(b, st, [], ANEW_CANVAS.w, ANEW_CANVAS.h, rim, null, PINK_GLOW);
  const lights: Light[] = [];
  if (!L.gone && L.sing > 0.2) {
    const pp = pipesAnew(s, L), [x, y] = st.at(pp[4].top), [x2, y2] = st.at(lerp3(pp[1].top, pp[7].top, 0.5));
    lights.push({ x: (x + x2) / 2, y: (y + y2) / 2, r: 14 + 18 * L.sing, color: FLAME[2], a: 0.12 + 0.16 * L.sing });
    if (L.jaw > 0.2) { const [a, c] = st.at(add(s.head, mul(s.face[0], 5))); lights.push({ x: a, y: c, r: 10 + 14 * L.jaw, color: FLAME[3], a: 0.3 * L.jaw }); }
  }
  return { px, lights, stage: st };
}
