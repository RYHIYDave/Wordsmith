// THE FLESHMANCER PAINTED ANEW: floor 5's boss, the same man, as a solid of flat pieces under two lights (art/anew_solid.ts): the place's, cold,
// from the upper left, and the fire in the skull on his staff, which goes where the staff goes and lies on whatever faces it. How he MOVES is
// art/fleshmancer_anew_moves.ts; what he sends out, art/fleshmancer_anew_fx.ts; the bake, tools/fleshmancer_anew_bake.ts. In the game behind
// FLESH_ANEW (godot/scripts/fleshmancer_anew.gd), off.
// WHO HE IS stays (art/fleshmancer.ts, the owner's picks): a hooded priest whose face is never seen, two hot points in the black; hands of power; a
// staff of fused bone with a burning skull; he glides; nothing gory.
// WHAT IS NEW: heavy cloth in great folds that lags behind him (`Cloth`, moves.ts); a mantle stiff as a board with finger bones sewn along its
// edge; three pairs of ribs that rise out of his collar and close over his hood; hands half as big again as a man's, every finger a thing of its
// own; the skull a carved solid with a jaw that drops.
// Lengths are the heroes' (art/skeleton.ts): x the way he faces, y to his left, z up; 1 is a picture dot.
import { Px, rgba } from '../engine/px';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { RGB } from './anew_solid';
import { stage } from './skin';
import type { PaintView, Stage } from './skin';
import { add, buildOf, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { Build, Rot, Skeleton, V3 } from './skeleton';

const D = Math.PI / 180;
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;

/** His body: a head taller than the knight, upright, broad in the shoulder, long in the arm. */
export const FA_BODY: Build = buildOf(58, 1.04, { shoulders: 1.22, chest: 1.0, depth: 1.0, waist: 0.78, hips: 0.8, arms: 1.12, trunk: 1.06, limbs: 0.84, pad: 2.4 });
/** His canvas, and the point on it that stands on the floor. */
export const FA_CANVAS = { w: 380, h: 330, ax: 190, ay: 232 };

// --- WHAT HE IS MADE OF: seven tones each, darkest first ----------------------------------------------------------------------------------
/** Old wool, wine gone violet. */
export const ROBE = ramp7('#120b2a', '#231440', '#3d1c55', '#5f2662', '#873a6c', '#b45a78', '#e09a94');
/** The mantle: hide, waxed and stiff, redder, brighter, worn pale along its edge. */
const HIDE = ramp7('#1a0c30', '#331146', '#591850', '#86205a', '#b43662', '#da6070', '#f8a48c');
/** The hood: the robe's wool dyed deeper. */
export const HOOD = ramp7('#0f0a26', '#1f123c', '#38184e', '#5b2160', '#87306a', '#b85076', '#e88e8a');
/** What shows of his linings. */
export const LINING = ramp7('#1c0820', '#380c32', '#5e1240', '#8a1e4e', '#b8345c', '#e0606c', '#ffa488');
export const BONE = ramp7('#2a1c40', '#4c3856', '#7a6068', '#a98a7a', '#d2b694', '#efdfbe', '#fffaea');
/** The bones of his hands: paler, colder. */
export const HAND = ramp7('#30244a', '#574664', '#877482', '#b9a49e', '#dccbb8', '#f4e8d6', '#fffdf4');
export const TRIM = ramp7('#3a0c34', '#6c1444', '#a8244e', '#e04a5c', '#ff8c62', '#ffc474', '#fff0ae');
export const BLACK = ramp7('#080414', '#080414', '#0a0518', '#0c061c', '#0c061c', '#0c061c', '#0c061c');
/** The enemy's fire: pink burning to gold (art/mkit.ts FLAME), white at its heart. */
export const FIRE7 = ramp7('#4c0c46', '#7a1058', '#c0206a', '#ff4f8a', '#ffb070', '#fff0a0', '#fffbea');
/** What that fire makes of a plane it lies on, by the plane's own tone. */
export const WARM = ramp7('#3c0c40', '#7a1652', '#bc2c60', '#f0586c', '#ff9470', '#ffcc90', '#fff2cc');
/** His dead's bones: colder and older than his. */
export const DEAD = ramp7('#1c1836', '#363052', '#5a5470', '#86808e', '#b2aaa4', '#d8d0ba', '#f4eedc');
export const RUBBLE = ramp7('#0e0b22', '#1c1834', '#322c4a', '#4e4664', '#70667e', '#98909c', '#c8c2c0');

/** HIMSELF AGAIN (his new fight only, art/fleshmancer_fight_moves.ts): plum wool, a mantle of dried red, and the skull's fire on him rose going to violet. */
const AGAIN = {
  robe: ramp7('#0d0a22', '#1a1233', '#2b1a46', '#3f2354', '#582e60', '#74406c', '#96587a'),
  hide: ramp7('#15091e', '#2a0f28', '#451532', '#651c36', '#86293c', '#a53f46', '#c4625a'),
  hood: ramp7('#0b081e', '#170f2e', '#26163e', '#391d48', '#502852', '#6c375a', '#8e4c66'),
  lining: ramp7('#14071a', '#260a26', '#3e0f30', '#5a1838', '#782440', '#94384a', '#b0525a'),
  trim: ramp7('#280a28', '#4a1034', '#74203c', '#9c3a46', '#bc6050', '#d08c64', '#e4b886'),
  skin: ramp7('#241a3a', '#3e3050', '#625066', '#8c7680', '#b8a298', '#dccab2', '#f2e6cc'),
  warm: ramp7('#241044', '#3e1656', '#662262', '#93306a', '#bc4c78', '#dc7a8c', '#f4b4ac'),
};

/** What a pose says that the bones do not. */
export interface Extra {
  /** The skull's jaw, 0 shut to 1 dropped wide; its fire, 0 out, 1 as it burns, 2 roaring. */
  jaw: number;
  heat: number;
  /** The left hand: how closed (0 spread wide to 1 a fist), bent back at the wrist (degrees), rolled about the forearm (degrees), its fire (0 to 2). */
  curl: number;
  wrist: number;
  roll: number;
  palm: number;
  /** The left hand is on the staff, so many lengths below the right (null: it is not). */
  onStaff: number | null;
  /** The eyes: 0 dark, 1, 2 blazing. */
  eyes: number;
  /** (his apprentice's: how far his left hand is up his sleeve, 0 out to 1 hidden) */
  slv?: number;
  /** The right hand has let go of the staff, which stands or lies at `staff` (its foot, its way). */
  staff?: { foot: V3; way: V3; roll?: number } | null;
  /** (planted, but his right hand is closed round it all the same: his last act's end, art/fleshmancer_end.ts) */
  gripR?: boolean;
  /** How far the skull looks up from where it looks as it sits on the staff, towards the staff's end, degrees (71: straight out over it: art/fleshmancer_onearm_moves.ts FLAME). */
  nod?: number;
}
/** The robe as it hangs this moment (moves.ts): the middle of each of its rings below the hips, how each is turned, how far each flares. */
export interface Hang { c: V3[]; turn: number[]; flare: number[]; flap: number[] }
export interface FaFrame {
  s: Skeleton;
  x: Extra;
  hang: Hang;
  /** The moment, for what flickers (seconds), and which way the skull is going (its own lengths a second). */
  t: number;
  skullV: V3;
  /** The floor open under him: the pit (its radius; `at`: not where he stands but there), and the hands of his dead on him. */
  pit?: { r: number; seed: number; lit: number; at?: readonly [number, number] } | null;
  dead?: readonly DeadArm[];
  /** How much of him is lit out (his death's end): 0 to 1. */
  out?: number;
}
/** An arm of his dead: out of the floor at `root`, its hand at `grip` closed round the way `about`; `shut` 0 open to 1. */
export interface DeadArm { root: V3; bend: V3; hand: V3; about: V3; shut: number; big?: number }

/** What a frame gives besides its picture. */
export interface FaMarks { skull: V3; mouth: V3; handL: V3; handR: V3; tips: V3[]; top: V3 }

export const STAFF = 74, GRIP = 39, SKULL_UP = 10.5;
export function staffOfAnew(s: Skeleton, x?: Extra): { foot: V3; way: V3; fwd: V3; left: V3; top: V3; skull: V3 } {
  const way = x?.staff ? norm(x.staff.way) : s.point;
  const foot = x?.staff ? x.staff.foot : add(s.handR, mul(way, -GRIP));
  const hf = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]);
  const fwd = norm(sub(hf, mul(way, dot(hf, way))), [0, 0, 1]);
  const left = norm(cross(way, fwd), [0, 1, 0]);
  const top = add(foot, mul(way, STAFF));
  return { foot, way, fwd, left, top, skull: add(add(top, mul(way, SKULL_UP - 1)), mul(fwd, 0.6)) };
}

export const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
export const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
/** Turned about `k` by `deg`. */
export const turn = (v: V3, k: V3, deg: number): V3 => {
  const c = Math.cos(deg * D), s = Math.sin(deg * D);
  return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)));
};

/** A bone: a shaft with a knuckle at each end, five-sided. */
export function boneOf(b: Solid7, name: string, m: number, a: V3, c: V3, r: number, knob = 1.5, n = 5): void {
  const t = norm(sub(c, a)), x = sq([0.3, 0.8, 0.4], t), y = cross(t, x), L = len(sub(c, a));
  const rg = (h: number, k: number): V3[] => ring(at3(a, t, h), mul(x, r * k), mul(y, r * k), n, undefined, 20);
  b.loft(name, m, [rg(-r * 0.5, knob * 0.7), rg(r * 0.5, knob), rg(Math.min(L * 0.25, r * 2.4), 1), rg(Math.max(L * 0.75, L - r * 2.4), 0.94), rg(L - r * 0.5, knob * 0.95), rg(L + r * 0.5, knob * 0.6)], { cap: [true, true] });
}

/**
 * A HAND OF BONE: from the wrist `w` along `d`, the back of it toward `n`; `curl` 0 spread to 1 shut. `big`: 1 a man's. Four fingers and a thumb,
 * each three bones, each a part of its own, so that every one is seen. Its fingertips.
 */
export function bonyHand(b: Solid7, name: string, m: number, tip: number, w: V3, d: V3, n: V3, side: number, curl: number, big: number, hot: boolean, spread = 1): V3[] {
  const a = norm(cross(n, d));
  const tips: V3[] = [];
  const S = 4.3 * big;
  // the palm: a flat wedge, its bones showing as ridges
  const pal = (h: number, wd: number, th: number): V3[] => [[-1, -0.5], [-1, 0.5], [0, 1], [1, 0.5], [1, -0.5], [0, -0.8]].map(([u, v]) => at3(w, d, h, a, u * wd, n, v * th));
  b.loft(`${name}palm`, m, [pal(-0.4, 1.0 * big, 0.9 * big), pal(S * 0.45, 1.9 * big, 1.0 * big), pal(S, 2.2 * big, 0.8 * big)], { cap: [true, true] });
  const LONG = [5.6, 6.7, 6.4, 5.0];
  const finger = (nm: string, base: V3, dir: V3, nn: V3, L: number, bend: number, r: number): void => {
    const ax = norm(cross(nn, dir));
    let p = base, v = dir;
    const pts: V3[] = [p];
    [0.42, 0.33, 0.25].forEach((f, j) => {
      v = turn(v, ax, j === 0 ? bend * 0.6 : bend);
      p = at3(p, v, L * f);
      pts.push(p);
    });
    const rs = [r * 1.05, r * 1.0, r * 0.86, r * 0.42];
    b.loft(nm, m, along(pts.slice(0, 3).map((q, i) => ({ p: q, x: rs[i], y: rs[i] })), nn, 4, 45), { cap: [true, true] });
    b.loft(hot ? `${nm}t` : nm, hot ? tip : m, along(pts.slice(2).map((q, i) => ({ p: q, x: rs[i + 2], y: rs[i + 2] })), nn, 4, 45), { cap: [true, true] });
    tips.push(p);
  };
  for (let i = 0; i < 4; i++) {
    const k = (i - 1.5) / 1.5;
    const dir = norm(at3(d, a, k * Math.tan(27 * D) * spread * (1 - 0.72 * curl), n, 0.16 * (1 - curl)));
    finger(`${name}f${i}`, at3(w, d, S, a, k * 1.8 * big), dir, norm(sub(n, mul(dir, dot(n, dir)))), LONG[i] * big * 1.12, mixn(9, 82, curl), 0.92 * big ** 0.6);
  }
  {
    const s2 = side;
    const dir = norm(at3(mul(d, 0.62), a, s2 * mixn(0.95, 0.35, curl), n, -0.35 * curl - 0.05));
    finger(`${name}th`, at3(w, d, S * 0.32, a, s2 * 1.7 * big), dir, norm(sub(n, mul(dir, dot(n, dir)))), 5.4 * big, mixn(4, 46, curl), 0.98 * big ** 0.6);
  }
  return tips;
}

/** Fingers closed round a shaft: at `g` along `ax`, the hand come to it from `from`. */
export function gripHand(b: Solid7, name: string, m: number, tip: number, g: V3, ax: V3, from: V3, r: number, big: number): V3[] {
  const o = sq(from, ax), t = cross(ax, o);
  const P = (deg: number, k: number, h: number): V3 => at3(g, o, Math.cos(deg * D) * k, t, Math.sin(deg * D) * k, ax, h);
  // the back of the hand, over the shaft on the forearm's side
  const pal = (deg: number, wd: number): V3[] => [P(deg, r + 0.2, -wd), P(deg, r + 0.2, wd), P(deg, r + 2.0 * big, wd * 0.9), P(deg, r + 2.0 * big, -wd * 0.9)];
  b.loft(`${name}palm`, m, [pal(-52, 1.8 * big), pal(0, 2.6 * big), pal(52, 2.7 * big)], { cap: [true, true] });
  const tips: V3[] = [];
  for (let i = 0; i < 4; i++) {
    const h = (i - 1.5) * 1.42 * big;
    const LAST = [205, 222, 216, 196][i];
    const pts = [44, 100, 152, LAST].map((deg, j) => P(deg, r + [1.7, 1.55, 1.2, 1.0][j] * big ** 0.5, h - j * 0.5));
    b.loft(`${name}f${i}`, m, along(pts.slice(0, 3).map((p, j) => ({ p, x: 0.95 - j * 0.06, y: 0.95 - j * 0.06 })), ax, 4, 45), { cap: [true, true] });
    b.loft(`${name}f${i}t`, tip, along(pts.slice(2).map((p, j) => ({ p, x: 0.8 - j * 0.36, y: 0.8 - j * 0.36 })), ax, 4, 45), { cap: [true, true] });
    tips.push(pts[3]);
  }
  const th = [P(-46, r + 1.9 * big, 2.0 * big), P(-104, r + 1.6, 3.3 * big), P(-160, r + 1.1, 3.7 * big)];
  b.loft(`${name}th`, m, along(th.map((p, j) => ({ p, x: 1.1 - j * 0.25, y: 1.1 - j * 0.25 })), ax, 4, 45), { cap: [true, true] });
  return tips;
}

/** THE SKULL, carved: its middle, its face's way, left and up; the jaw 0 to 1; `k` its size. */
export function skullSolid(b: Solid7, name: string, m: { bone: number; black: number; fire: number }, c: V3, f: V3, l: V3, u: V3, jaw: number, heat: number, k = 1): { mouth: V3; crown: V3; sockets: V3[]; crack: V3[] } {
  const P = (x: number, y: number, z: number): V3 => at3(c, f, x * k, l, y * k, u, z * k);
  // THE CRANIUM: rings from the brow's level up and over; broad at the temples, long behind
  const R = (z: number, fr: number, bk: number, w: number, n = 10): V3[] => Array.from({ length: n }, (_, j) => {
    const a = ((j + 0.5) / n) * Math.PI * 2, cx = Math.cos(a), sy = Math.sin(a);
    return P(cx > 0 ? cx * fr : cx * bk, sy * w, z);
  });
  b.loft(`${name}cran`, m.bone, [R(-3.2, 4.0, 4.6, 4.4), R(-0.6, 5.4, 6.4, 5.9), R(2.6, 5.9, 7.2, 6.8), R(5.0, 5.0, 6.2, 5.9), R(6.8, 2.8, 3.6, 3.4), R(7.3, 0.5, 0.6, 0.5)], { cap: [true, true] });
  // (hollow at the temples; a crack from the brow back over the crown, where the fire has split it)
  for (const s of [1, -1]) b.quad(`${name}eye`, m.black, P(-0.4, s * 6.5, -1.4), P(1.8, s * 6.3, -1.6), P(1.4, s * 7.05, 1.0), P(-0.8, s * 7.05, 1.0));
  const CR = [[4.6, 1.2, 5.6], [2.4, 0.2, 7.2], [0.4, 1.7, 7.4], [-2.2, 0.8, 7.3], [-4.2, 2.4, 6.0], [-6.4, 1.2, 4.2], [-7.7, 2.0, 1.8], [-7.3, 0.4, -0.6]] as const;
  for (let i = 0; i + 1 < CR.length; i++) {
    const [x0, y0, z0] = CR[i], [x1, y1, z1] = CR[i + 1], w = [0.45, 0.6, 0.95, 1.25, 1.15, 0.9, 0.5][i];
    // (split open, and the fire in it: from behind it is what one reads of him)
    b.quad(`${name}crack`, heat > 0.3 && i > 1 ? m.fire : m.black, P(x0, y0 - w, z0 + 0.5), P(x0, y0 + w, z0 + 0.5), P(x1, y1 + w, z1 + 0.5), P(x1, y1 - w, z1 + 0.5), 0, -1, [heat > 1.2 ? 5 : 4, 0, heat > 1.2 ? 5 : 4, 0]);
  }
  // THE BACK OF IT: the seam from ear to ear over it; the hollow at its foot, where the staff goes in, a ridge of bone over that; the ends of the jaw
  const SEAM = [[-2.0, 6.6, 3.4], [-4.6, 5.4, 4.6], [-6.2, 3.6, 3.4], [-7.1, 1.9, 4.0], [-7.1, -1.6, 3.2], [-6.4, -3.4, 4.2], [-4.6, -5.4, 3.8], [-2.0, -6.6, 3.0]] as const;
  for (let i = 0; i + 1 < SEAM.length; i++) { const [x0, y0, z0] = SEAM[i], [x1, y1, z1] = SEAM[i + 1]; b.quad(`${name}seam`, m.black, P(x0 - 0.45, y0 * 1.05, z0 - 0.32), P(x0 - 0.45, y0 * 1.05, z0 + 0.32), P(x1 - 0.45, y1 * 1.05, z1 + 0.32), P(x1 - 0.45, y1 * 1.05, z1 - 0.32)); }
  b.loft(`${name}nape`, m.bone, [[4.6, -3.0], [2.4, -6.4], [0, -7.3], [-2.4, -6.4], [-4.6, -3.0]].map(([y, x]) => ring(P(x, y, -1.5), mul(f, 0.9 * k), mul(u, 0.75 * k), 4)), { cap: [true, true] });
  { const H: V3[] = [[2.5, -2.4], [1.7, -4.4], [-1.7, -4.4], [-2.5, -2.4]].map(([y, z]) => P(-5.9 - (z < -4 ? -1.2 : 0), y, z)); b.quad(`${name}hollow`, m.black, H[0], H[1], H[2], H[3]); }
  for (const s of [1, -1]) b.loft(`${name}hinge`, m.bone, [ring(P(-1.4, s * 5.6, -2.6), mul(f, 1.3 * k), mul(l, 0.8 * k), 5), ring(P(-1.0, s * 5.0, -5.6), mul(f, 1.5 * k), mul(l, 0.8 * k), 5), ring(P(0.6, s * 4.2, -7.2 - 1.6 * jaw), mul(f, 1.1 * k), mul(l, 0.7 * k), 5)], { cap: [true, true] });
  // THE BROW, a heavy ridge frowning over the sockets
  for (const s of [1, -1]) {
    b.loft(`${name}brow`, m.bone, [[0.3, 6.2, 1.6, 0.9], [3.2, 6.1, 3.3, 1.15], [6.3, 3.0, 2.8, 1.0]].map(([y, x, z, r]) => ring(P(x, s * y, z), mul(f, r * 0.9 * k), mul(u, r * k), 5)), { cap: [true, true] });
    // THE CHEEKBONE, out and back to the temple
    b.loft(`${name}cheek`, m.bone, [[1.9, 6.2, -4.6, 1.2], [4.6, 4.9, -4.3, 1.3], [6.4, 0.4, -2.6, 0.9]].map(([y, x, z, r]) => ring(P(x, s * y, z), mul(f, r * k), mul(u, r * k), 5)), { cap: [true, true] });
    // THE SOCKET: a great dark hole, slanting down and out; the fire deep in it
    const S: V3[] = [[5.8, 0.9, -0.6], [5.7, 1.9, 1.7], [5.0, 4.4, 2.4], [4.0, 5.9, 0.2], [4.7, 5.0, -3.0], [5.8, 2.0, -3.4]].map(([x, y, z]) => P(x + 0.7, s * y, z));
    for (let i = 1; i < 5; i++) b.tri(`${name}eye`, m.black, S[0], S[i], S[i + 1]);
    if (heat > 0.05) {
      const e = P(6.6, s * 3.2, -0.7), g = 0.9 + 0.35 * Math.min(1.5, heat);
      b.quad(`${name}ember`, m.fire, at3(e, l, -g * k, u, -0.5 * k), at3(e, l, 0, u, -g * k), at3(e, l, g * k, u, 0.2 * k), at3(e, l, 0, u, g * k), 0, -1, [heat > 1.3 ? 5 : heat > 0.5 ? 4 : 2, 0, heat > 1.3 ? 5 : heat > 0.5 ? 4 : 2, 0]);
    }
  }
  // THE MUZZLE and the upper teeth
  b.loft(`${name}face`, m.bone, [[-1.0, 5.9, 2.0], [-3.8, 6.9, 2.8], [-5.6, 6.7, 3.2]].map(([z, x, w]) => [P(x - 4, w, z), P(x - 0.7, w * 0.8, z), P(x, 0, z), P(x - 0.7, -w * 0.8, z), P(x - 4, -w, z)]), { cap: [true, true] });
  b.tri(`${name}eye`, m.black, P(7.3, 0, -1.2), P(7.8, 1.2, -4.0), P(7.8, -1.2, -4.0));
  for (let i = 0; i < 5; i++) {
    const y = (i - 2) * 1.25, h = i === 3 ? 1.0 : 1.9;
    b.block(`${name}tooth${i}`, m.bone, P(6.7 - Math.abs(i - 2) * 0.45, y, -6.2 - h * 0.25), mul(f, 0.55 * k), mul(l, 0.46 * k), mul(u, h * 0.5 * k), 0.1);
  }
  // THE JAW on its hinges
  const open = -jaw * 40 * D, hx = 0.2, hz = -3.6;
  const J = (x: number, y: number, z: number): V3 => P(hx + (x - hx) * Math.cos(open) - (z - hz) * Math.sin(open), y, hz + (x - hx) * Math.sin(open) + (z - hz) * Math.cos(open));
  // (the throat, black, and the fire in it)
  if (jaw > 0.12) {
    b.quad(`${name}throat`, m.black, P(3.6, 2.9, -5.2), P(3.6, -2.9, -5.2), J(3.2, -2.9, -7.4), J(3.2, 2.9, -7.4));
    if (heat > 0.6) b.quad(`${name}gorge`, m.fire, P(4.0, 2.0, -5.6), P(4.0, -2.0, -5.6), J(3.6, -1.7, -7.2), J(3.6, 1.7, -7.2), 0, -1, [heat > 1.3 ? 6 : 4, 0, heat > 1.3 ? 5 : 3, 0]);
  }
  const U = (z: number, w: number, x: number, th: number): V3[] => [J(0, w, z + 1.8), J(3.4, w * 0.95, z), J(x - 0.8, w * 0.6, z), J(x, 0, z), J(x - 0.8, -w * 0.6, z), J(3.4, -w * 0.95, z), J(0, -w, z + 1.8), J(0, -w + th, z + 1.8), J(3.2, -(w - th) * 0.9, z), J(x - th, 0, z), J(3.2, (w - th) * 0.9, z), J(0, w - th, z + 1.8)];
  b.loft(`${name}jaw`, m.bone, [U(-7.0, 3.9, 6.3, 0.9), U(-9.4, 3.3, 6.5, 0.9), U(-10.2, 2.4, 5.6, 0.9)], { cap: [true, true] });
  for (const i of [0, 1, 3, 4]) {
    const y = (i - 2) * 1.2;
    b.block(`${name}lt${i}`, m.bone, J(5.9 - Math.abs(i - 2) * 0.5, y, -6.6), mul(f, 0.5 * k), mul(l, 0.42 * k), mul(u, 0.75 * k), 0.06);
  }
  return { mouth: P(7.5, 0, -6.6 - 1.6 * jaw), crown: P(-1.5, 0, 7), sockets: [P(6, 3.4, -0.3), P(6, -3.4, -0.3)], crack: CR.slice(1).map(([x, y, z]) => P(x * 1.03, y, z + 0.6)) };
}

// --- FIRE, painted in the picture's own dots: torn tongues, none a bead, none a smooth ribbon -------------------------------------------------
/** A bed the tongues are laid in: for each dot how hot (0 to 1). */
export class Flames {
  readonly v: Float32Array;
  constructor(readonly w: number, readonly h: number) { this.v = new Float32Array(w * h); }
  /**
   * A tongue through `pts` (the picture's dots), `wide` across at its thickest; hot along its middle, torn at its edges; its tip `tail` of its
   * length thin. `hot`: how white its root is.
   */
  tongue(pts: readonly (readonly [number, number])[], wide: number, hot: number, seed: number, grip = 0.12): void {
    const n = pts.length - 1;
    let L = 0;
    const at: number[] = [0];
    for (let i = 1; i <= n; i++) at.push((L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])));
    if (L < 1) return;
    const R = wide * 0.7 + 1.5;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    for (let y = Math.max(0, Math.floor(y0 - R)); y <= Math.min(this.h - 1, Math.ceil(y1 + R)); y++) for (let x = Math.max(0, Math.floor(x0 - R)); x <= Math.min(this.w - 1, Math.ceil(x1 + R)); x++) {
      let best = 0;
      const px = x + 0.5, py = y + 0.5;
      for (let i = 1; i <= n; i++) {
        const [ax, ay] = pts[i - 1], bx = pts[i][0] - ax, by = pts[i][1] - ay, bb = bx * bx + by * by || 1;
        const u = clamp(((px - ax) * bx + (py - ay) * by) / bb);
        const k = (at[i - 1] + u * (at[i] - at[i - 1])) / L;
        const off = ((px - ax) * by - (py - ay) * bx) / Math.sqrt(bb);
        const d = Math.hypot(px - ax - bx * u, py - ay - by * u);
        const w0 = k < grip ? 0.55 + 0.45 * Math.sqrt(k / grip) : (1 - ((k - grip) / (1 - grip)) ** 1.5) ** 0.9;
        // (its edge torn: notches that run back along it, different on its two sides)
        const c = Math.floor(k * L * 0.45 + (off > 0 ? 11 : 0));
        const tear = 0.62 + 0.55 * hash(c, seed * 7 + (off > 0 ? 3 : 0), 5) * (0.4 + 0.6 * k) + 0.25 * (1 - k);
        const hw = (wide / 2) * w0 * Math.min(1.12, tear);
        if (d > hw || hw < 0.35) continue;
        const v = (1 - (d / hw) ** 1.4 * 0.62) * (1 - 0.62 * k ** 1.2) * hot;
        if (v > best) best = v;
      }
      const j = y * this.w + x;
      if (best > this.v[j]) this.v[j] = best;
    }
  }
  /** Onto a layer: five tones, hard steps. `keep` says a dot stays as it is. */
  lay(p: Px, keep?: (x: number, y: number) => boolean): void {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const v = this.v[y * this.w + x];
      if (v < 0.2 || keep?.(x, y)) continue;
      const c = FIRE7[v > 0.98 ? 6 : v > 0.78 ? 5 : v > 0.6 ? 4 : v > 0.4 ? 3 : v > 0.27 ? 2 : 1];
      const i = (y * this.w + x) * 4;
      p.d[i] = c[0]; p.d[i + 1] = c[1]; p.d[i + 2] = c[2]; p.d[i + 3] = 255;
    }
  }
}
/** Tongues standing on (x, y): `tall`, `wide`; blown over by (vx, vy) dots; each with its own way; `ph` radians of a round that closes. */
export function fireOn(fl: Flames, x: number, y: number, tall: number, wide: number, n: number, ph: number, hot: number, vx = 0, vy = 0, seed = 1): void {
  for (let j = 0; j < n; j++) {
    const mid = n > 1 ? (j / (n - 1)) * 2 - 1 : 0;
    const r = hash(j, seed, 3), r2 = hash(j, seed, 9);
    const beat = Math.sin(ph * (1 + (j % 3)) + r * 6.3), sway = Math.sin(ph * (1 + ((j + 1) % 2)) + r2 * 6.3);
    const T = tall * (1 - 0.42 * Math.abs(mid) ** 1.3) * (0.72 + 0.2 * r + 0.2 * beat);
    const pts: [number, number][] = [];
    for (let i = 0; i <= 7; i++) {
      const k = i / 7;
      pts.push([x + mid * wide * 0.34 * (1 - 0.35 * k) + sway * k * k * wide * 0.28 + Math.sin(k * 4.2 + ph + j * 2) * wide * 0.09 * k + vx * k ** 1.5, y - 0.16 * wide * (mid * mid + 0.6 * r) * (1 - k) * 2 - T * k + vy * k ** 1.5]);
    }
    fl.tongue(pts, wide * (0.62 - 0.12 * Math.abs(mid)), hot * (1 - 0.12 * Math.abs(mid)), seed * 13 + j + Math.floor(((ph / 6.2832) * 8 + 80) % 8) * 31, 0.2);
  }
}

/** Broken floor and the dark in it: the pit's own picture, under everything of him. Its hole, for what is seen through it. */
function pitUnder(st: Stage, W: number, H: number, pit: { r: number; seed: number; lit: number; at?: readonly [number, number] }): Uint8Array {
  const hole = new Uint8Array(W * H);
  const [cx, cy] = st.at([pit.at?.[0] ?? 0, pit.at?.[1] ?? 0, 0]);
  const R = pit.r;
  if (R < 1) return hole;
  const o = st.under.d;
  const put = (x: number, y: number, c: RGB): void => { const i = (y * W + x) * 4; o[i] = c[0]; o[i + 1] = c[1]; o[i + 2] = c[2]; o[i + 3] = 255; };
  // (an edge of straight breaks, no two alike)
  const N = 11;
  const rad = Array.from({ length: N }, (_, i) => 0.78 + 0.4 * hash(i, pit.seed, 2));
  const at = (x: number, y: number): number => {
    const dx = x + 0.5 - cx, dy = (y + 0.5 - cy) * 2, a = ((Math.atan2(dy, dx) / (Math.PI * 2) + 1) % 1) * N, i = Math.floor(a);
    const A0 = (i / N) * Math.PI * 2, A1 = ((i + 1) / N) * Math.PI * 2, r0 = rad[i], r1 = rad[(i + 1) % N];
    const p0 = [Math.cos(A0) * r0, Math.sin(A0) * r0], p1 = [Math.cos(A1) * r1, Math.sin(A1) * r1];
    const nx = p1[1] - p0[1], ny = p0[0] - p1[0], q = nx * p0[0] + ny * p0[1];
    return (nx * dx + ny * dy) / q / R;
  };
  for (let y = Math.max(1, Math.floor(cy - R)); y < Math.min(H - 1, cy + R); y++) for (let x = Math.max(1, Math.floor(cx - R * 1.4)); x < Math.min(W - 1, cx + R * 1.4); x++) {
    const d = at(x, y);
    if (d > 1) continue;
    hole[y * W + x] = 1;
    // the far wall of it is seen: broken stone in courses, lit from below; the near lip hides the rest
    const up = at(x, y - Math.round(3 + R * 0.16)), deep = up > 1;
    const course = Math.floor((x - cx) / 5 + hash(y >> 2, pit.seed, 8) * 3);
    if (deep) put(x, y, RUBBLE[pit.lit > 0.4 && hash(course, y >> 2, 4) > 0.35 ? 3 : 2]);
    else {
      const e = (1 - d) * (0.75 + 0.5 * hash(x >> 1, y >> 1, pit.seed)) * pit.lit;
      put(x, y, e > 0.62 ? FIRE7[2] : e > 0.36 ? FIRE7[1] : e > 0.2 ? FIRE7[0] : BLACK[0]);
    }
  }
  return hole;
}

/** The slabs of the floor broken up round a pit, tilted, as solids. */
function slabs(b: Solid7, m: number, r: number, seed: number, at: readonly [number, number] = [0, 0]): void {
  if (r < 3) return;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + hash(i, seed, 4) * 0.5, big = 2.2 + 3.0 * hash(i, seed, 5), R = r * (1.02 + 0.22 * hash(i, seed, 6));
    const o: V3 = [Math.cos(a), Math.sin(a), 0], s: V3 = [-Math.sin(a), Math.cos(a), 0], k = 0.35 + 0.65 * hash(i, seed, 7);
    const up = norm([-o[0] * k, -o[1] * k, 1.0]), out = sq(o, up);
    b.block(`slab${i}`, m, [at[0] + o[0] * R, at[1] + o[1] * R, 0.6 + big * 0.22], mul(out, big), mul(s, big * (0.7 + 0.5 * hash(i, seed, 9))), mul(up, 0.9));
  }
}

/** What a figure built on his may ask for (art/fleshmancer_fight.ts; none of it in the game): another canvas, `k` times his size, no left arm of his
 * own, the ribs over his hood that are gone (0 to 5, the widest pair first), no staff, and pieces of its own put in with his stuffs. */
export interface FaMore {
  canvas?: { w: number; h: number; ax: number; ay: number }; k?: number; noLeft?: boolean; gone?: readonly number[]; noStaff?: boolean;
  /** Himself again: darker and wider, a chin and a sewn mouth in the hood, the skull's fire at his edges only. */
  again?: boolean;
  /** (asked for by the stills only: art/fleshmancer_onearm.ts) His hood quite black, as on his drawn page: nothing in it but two embers, and they always burn. */
  embers?: boolean;
  /** (asked for by tools/flesh_onearm_bake.ts) Whose each dot of the picture is: the parts' names, and for each dot which of them (under 0: nobody's). */
  tell?: (names: readonly string[], piece: Int32Array, stuff: Int32Array) => void;
  /** (his fight with one great arm: one of them drawn out of his back, and growing again) How much there is of each rib over his hood, 0 to 1. */
  ribs?: readonly number[];
  add?: (b: Solid7, m: Record<'wool' | 'hide' | 'hood' | 'lining' | 'bone' | 'hand' | 'trim' | 'black' | 'fire' | 'old' | 'stone', number>, s: Skeleton) => void;
}
/** HIM, one moment, from one side. */
export function paintFa(fr: FaFrame, view: PaintView, o: FaMore = {}): { px: Px; ax: number; ay: number; marks: { skull: [number, number]; mouth: [number, number]; hand: [number, number] }; heat: number; palm: number } {
  const { w: W, h: H, ax, ay } = o.canvas ?? FA_CANVAS;
  const st0 = stage(view, ax, ay, o.canvas ?? FA_CANVAS), sz = o.k ?? 1;
  const st: Stage = sz === 1 ? st0 : { ...st0, at: (p) => st0.at(mul(p, sz)), near: (p) => st0.near(mul(p, sz)) };
  const { s, x, hang, t } = fr;
  const b = new Solid7();
  const G = o.again ? AGAIN : null;
  b.fire = G ? G.warm : WARM;
  const wool = b.stuff({ ramp: G?.robe ?? ROBE, gain: 1.35, lift: 0.045, edge: true, whole: 5 });
  const hide = b.stuff({ ramp: G?.hide ?? HIDE, gain: 1.4, lift: -0.07, edge: true, whole: 5 });
  const hood = b.stuff({ ramp: G?.hood ?? HOOD, gain: 1.4, lift: 0.03, edge: true, whole: 5 });
  const lining = b.stuff({ ramp: G?.lining ?? LINING, gain: 1.1, lift: -0.12, whole: 4 });
  const bone = b.stuff({ ramp: BONE, gain: 1.4, lift: 0.1, edge: true, bold: 1.3, whole: 3 });
  const hand = b.stuff({ ramp: HAND, gain: 1.3, lift: 0.16, bold: 1.8, takes: 0.7 });
  const trim = b.stuff({ ramp: G?.trim ?? TRIM, gain: 1.2, lift: -0.02 });
  const black = b.stuff({ ramp: BLACK, takes: 0 });
  const fire = b.stuff({ ramp: FIRE7, takes: 0, glows: true, bold: 1.6, paint: (u, _v, tn) => Math.round(u) - tn });
  const stone = b.stuff({ ramp: RUBBLE, gain: 1.3 });
  const old = b.stuff({ ramp: DEAD, gain: 1.35, lift: 0.0, bold: 1.5, whole: 3 });
  const lamp = 1 - (fr.out ?? 0);
  const heat = x.heat * lamp;

  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips;

  // --- THE ROBE: from his ribs to the floor, in five great folds, each a lit plane and a dark one; the skirt goes where `hang` says --------------
  {
    const N = 20;
    const FOLD = [1, 0.25, -1, -0.3];
    const fold = (j: number, k: number, a: number): number => 1 + a * FOLD[(j + 0 * k) % 4] * (0.8 + 0.4 * hash(j >> 2, 3, 1));
    const rows: V3[][] = [];
    const add_ = (c: V3, fx: V3, fy: V3, rx: number, ry: number, a: number, k: number): void => { rows.push(ring(c, mul(fx, rx), mul(fy, ry), N, (_d, j) => fold(j, k, a), 9)); };
    add_(at3(s.neck, cu, -5), cf, cl, 5.6, 8.4, 0.02, 0);
    add_(lerp3(s.ribs, s.waist, 0.35), cf, cl, 6.6, 8.2, 0.05, 0);
    add_(s.waist, norm(add(cf, hf)), norm(add(cl, hl)), 6.0, 7.2, 0.08, 0);
    add_(at3(s.pelvis, hu, 0.5), hf, hl, 7.0, 8.4, 0.11, 0);
    const n = hang.c.length;
    hang.c.forEach((c, i) => {
      const k = (i + 1) / n, a = hang.turn[i] * D;
      const up = norm(sub(i ? hang.c[i - 1] : s.pelvis, c), [0, 0, 1]);
      const f0: V3 = [Math.cos(a), Math.sin(a), 0], fx = sq(f0, up), fy = cross(up, fx);
      const r = hang.flare[i] * (G ? 1.1 + 0.26 * k : 1);
      const rr = ring(c, mul(fx, r * 0.96), mul(fy, r * 1.04), N, (_d, j) => fold(j, 0, 0.13 + 0.12 * k), 9);
      if (i === n - 1) {
        // THE HEM: torn into long points, each its own length, going the way the last of it goes
        rows.push(rr.map((p, j) => {
          const long = [5.2, 1.4, 3.6, 0.2][j % 4] * (0.6 + 0.8 * hash(j, 5, 2));
          const out = norm(sub(p, c));
          const fl = hang.flap[j % hang.flap.length];
          return at3(at3(p, up, -long), out, long * 0.25 + fl, up, Math.max(0, fl) * 0.7);
        }));
      } else rows.push(rr);
    });
    b.loft('robe', wool, rows, {
      back: lining,
      cap: [true, false],
      dk: (i, j) => (j % 4 === 1 || j % 4 === 2 ? -0.07 : 0.03) - (i < 3 ? 0.05 : 0),
    });
    // (himself again: the bones of his dead sewn along the hem, a long one to each fold)
    if (G) for (let j = 0; j < N; j += 2) {
      const e = rows[rows.length - 1][j], up = norm(sub(rows[rows.length - 2][j], e)), c = hang.c[n - 1], ot = norm(sub([e[0], e[1], 0], [c[0], c[1], 0])), L = 5.4 + 2.6 * hash(j, 9, 4);
      boneOf(b, `hem${j}`, bone, at3(e, up, 5.4, ot, 1.3), at3(e, up, 5.4 - L, ot, 1.5), 0.95, 1.6);
    }
    // THE STOLE: two long strips of his cult's colour from under the mantle down the front of him, a bone at each end
    for (const sd of [1, -1]) {
      const P = (i: number, o: number, wd: number): V3 => {
        const row = rows[i], c = mul(row.reduce((q, p) => add(q, p), [0, 0, 0] as V3), 1 / N);
        const deg = sd * o, a = (((deg - 9) / 360) * N + N) % N, j = Math.floor(a), p = lerp3(row[j], row[(j + 1) % N], a - j);
        return at3(add(p, mul(norm(sub(p, c)), 0.9)), hl, wd);
      };
      const upto = Math.min(rows.length - 2, 3 + Math.max(2, n - 1));
      const A: V3[][] = [];
      for (let i = 0; i <= upto; i++) A.push([P(i, 20, -1.6), P(i, 20, 1.6)]);
      b.loft(`stole${sd}`, trim, A, { open: true, dk: () => -0.02 });
      const e = A[A.length - 1], dn = norm(sub(e[0], A[A.length - 2][0]));
      b.tri(`stole${sd}`, trim, e[0], e[1], at3(lerp3(e[0], e[1], 0.5), dn, 3.4));
    }
  }

  // --- THE MANTLE: hide boiled hard, over his shoulders and off them; two layers; where an arm goes up it rides up on it ---------------------------
  const collar = at3(s.neck, cu, 1.0);
  {
    const N = 14;
    const edgeAt = (drop: number, fx: number, wy: number, z0: number): V3[] => Array.from({ length: N }, (_, j) => {
      const a = ((j + 0.5) / N) * 360 * D, c = Math.cos(a), q = Math.sin(a);
      let p = at3(s.neck, cf, c * fx - 0.6, cl, q * wy, cu, z0 - drop * (0.75 + 0.25 * Math.abs(q)));
      for (const S of [1, -1]) {
        const g = clamp(q * S - 0.25) / 0.75;
        if (g <= 0) continue;
        const sh = S > 0 ? s.shoulderL : s.shoulderR, el = S > 0 ? s.elbowL : s.elbowR;
        const ud = norm(sub(el, sh));
        // (how far the arm is raised from hanging: the mantle over it lies along it)
        const up = clamp((ud[2] + 0.86) / 1.2);
        const nn = sq(add(cu, mul(cl, S * 0.25)), ud);
        const over = at3(sh, ud, wy * 0.52 + drop * 0.18, nn, 4.6 - drop * 0.06, cf, c * fx * 0.7);
        p = lerp3(p, over, g ** 0.8 * (0.25 + 0.75 * up));
      }
      return p;
    });
    const top = ring(collar, mul(cf, 5.0), mul(cl, 5.6), N, undefined, 360 / N / 2);
    const mid = edgeAt(3.4, 8.8, 14.4, 0.6);
    const low = edgeAt(12.5, 11.8, 19.6, 0.4).map((p, j) => at3(p, cu, j % 2 ? -1.9 : 1.1));
    b.loft('mantle', hide, [top, mid, low], { back: lining, dk: (i, j) => (j % 2 ? 0.05 : -0.09) + (i ? 0 : -0.03) });
    // (its thickness, then the bones sewn along it: finger bones, hanging, no two as long)
    const under = low.map((p) => at3(p, norm(sub(s.ribs, p)), 1.0, cu, -0.5));
    b.loft('mantlerim', trim, [low.map((p) => at3(p, cu, 0.7, norm(sub(p, s.ribs)), 0.7)), low.map((p) => at3(p, cu, -0.5, norm(sub(p, s.ribs)), 0.7)), under]);
    for (let j = 0; j < N; j++) for (const h of [0, 0.5]) {
      const p = lerp3(low[j], low[(j + 1) % N], h), o = norm(sub(p, at3(s.neck, cu, -10)));
      const L = 2.6 + 1.8 * hash(j, h * 2 + 1, 6);
      const dn = norm(at3(mul(cu, -1), o, 0.16));
      b.loft(`fringe${j}${h}`, bone, along([{ p: at3(p, o, 0.7), x: 0.95, y: 0.95 }, { p: at3(p, o, 0.8, dn, L * 0.5), x: 0.62, y: 0.62 }, { p: at3(p, o, 0.8, dn, L), x: 0.85, y: 0.85 }], cl, 4, 45), { cap: [true, true] });
    }
    // the collar, standing
    b.loft('collar', hide, [ring(at3(collar, cu, -0.6), mul(cf, 5.8), mul(cl, 6.4), 10), ring(at3(collar, cu, 3.6, cf, -0.8), mul(cf, 7.0), mul(cl, 7.8), 10, (d) => 1 + 0.06 * Math.cos(d * D * 5))], { back: lining });
  }

  // --- THE HOOD: a deep cowl, its brow drawn forward to a point, its end fallen behind; black in it ----------------------------------------------
  const [ff, fl, fu] = s.face;
  {
    const c = at3(s.head, ff, -0.3, fu, 0.2);
    const O = (x0: number, hw: number, up: number, dn: number, z: number, beak = 0, pinch = 0): V3[] => Array.from({ length: 14 }, (_, j) => {
      const a = (j / 14) * Math.PI * 2, y = Math.sin(a), v = Math.cos(a);
      return at3(c, ff, x0 + beak * Math.max(0, v) ** 2 - (v < 0 ? -v * 1.6 : 0), fl, y * hw * (v < 0 ? 1 - 0.35 * v * v : 1 - pinch * v * v), fu, z + (v > 0 ? v * up : v * dn));
    });
    const mouth = O(7.4, 6.3, 10.2, 8.4, -0.4, 3.0, 0.5);
    b.loft('hood', hood, [mouth, O(4.0, 7.9, 12.0, 9.2, 0, 1.8, 0.42), O(-1.0, 8.1, 11.6, 9.4, 0.2, 0, 0.34), O(-5.8, 7.1, 9.0, 8.6, -0.4, 0, 0.2), O(-9.0, 4.4, 4.6, 5.6, -2.2), O(-11.6, 1.4, 1.2, 1.6, -6.0)], {
      cap: [false, true], dk: (i, j) => (i < 4 ? [0.05, -0.05, 0.02, 0, -0.04, 0.03, 0, 0, 0.03, -0.04, 0, 0.02, -0.05, 0.05][j] : 0),
    });
    // its rim turned back: lit
    b.loft('brim', trim, [O(7.0, 6.9, 11.0, 8.8, -0.4, 3.0, 0.5), O(8.0, 6.5, 10.4, 8.5, -0.4, 3.0, 0.5), O(7.5, 5.6, 9.2, 7.7, -0.4, 3.0, 0.48)], { dk: (_i, j) => (j > 4 && j < 11 ? -0.12 : 0) });
    // the dark in it
    const back = O(4.6, 5.6, 9.0, 7.4, -0.8, 2.4, 0.45);
    b.loft('dark', black, [O(7.2, 5.6, 9.2, 7.7, -0.4, 2.8, 0.48), o.embers ? O(6.5, 5.6, 9.2, 7.7, -0.4, 2.7, 0.48) : G ? O(1.6, 5.4, 8.8, 7.4, -0.8, 1.6, 0.45) : back], { cap: [false, true] });
    if (G && !o.embers) {
      // WHAT IS IN IT: shadow above; below it a gaunt chin and a thin mouth sewn shut with black thread, lit by the skull on his staff
      // (painted by where on it a dot is, not by the light: dark under the cheekbones, one even pale down to the chin, its far side in shadow; the mouth a
      // hair of black, straight, four stitches of thread across it)
      const skin = b.stuff({ ramp: G.skin, takes: 0, paint: (y, z) => {
        if ((Math.abs(z + 3.5) < 0.42 && Math.abs(y) < 2.5) || ([-1.9, -0.5, 0.9, 2.1].some((q, i) => Math.abs(y - q) < 0.36 && z < -2.5 + 0.3 * (i % 2) && z > -4.7 - 0.4 * (i % 3)))) return [black, 0] as const;
        return [skin, (z > -0.2 ? 1 : z > -1.7 ? 2 : 4) - (y > 1.7 ? 1 : 0) - (y < -2.4 ? 1 : 0)] as const;
      } });
      const ROW = [[1.2, 3.7, 5.4], [-0.8, 3.7, 6.4], [-2.4, 3.2, 7.0], [-4.4, 2.8, 7.2], [-6.4, 2.5, 7.4], [-8.8, 1.5, 7.0]] as const, COL = [-3.4, -2.2, 0, 2.2, 3.4];
      const at_ = (i: number, j: number): V3 => at3(c, ff, ROW[i][2] - [2.6, 0.5, 0, 0.5, 2.6][j], fl, (COL[j] / 3.4) * ROW[i][1], fu, ROW[i][0]);
      for (let i = 0; i + 1 < ROW.length; i++) for (let j = 0; j < 4; j++) b.quad('chin', skin, at_(i, j), at_(i, j + 1), at_(i + 1, j + 1), at_(i + 1, j), 0, -1, [COL[j], ROW[i][0], COL[j + 1], ROW[i + 1][0]]);
      // (two embers far back, one lower and smaller, rose; seen only now and then, and when he strikes)
      const seen_ = x.eyes > 1.25 ? 1 : x.eyes > 0.3 && Math.sin(t * 2.62 + 0.4) > 0.72 ? 0.6 : 0;
      if (seen_ * lamp > 0.1) for (const S of [1, -1]) {
        const e = at3(c, ff, 3.9, fl, S * 2.5 + 0.25, fu, S > 0 ? 2.7 : 1.9), g = (S > 0 ? 0.95 : 0.7) * (0.8 + 0.3 * seen_), hot = seen_ > 0.8 && S > 0 ? 3 : 2;
        b.quad(`eye${S}`, fire, at3(e, fl, -g), at3(e, fu, -g * 0.7), at3(e, fl, g), at3(e, fu, g * 0.7), 0, -1, [hot, 0, hot, 0]);
      }
    } else if (o.embers || x.eyes * lamp > 0.1) for (const S of [1, -1]) {
      const e = at3(c, ff, 7.6, fl, S * 2.7, fu, 0.6);
      const g = o.embers ? 1.36 : 0.85 + 0.28 * Math.min(2, x.eyes), hot = o.embers || x.eyes > 1.2 ? 5 : 4;
      b.quad(`eye${S}`, fire, at3(e, fl, -g * 1.25, fu, -S * 0.25), at3(e, fu, -g * 0.8), at3(e, fl, g * 1.25, fu, S * 0.25), at3(e, fu, g * 0.8), 0, -1, [hot, 0, hot, 0]);
    }
  }

  // --- THE RIBS that close over his hood: three pairs out of his spine, up and over; real bone, lit and throwing shadow --------------------------
  {
    // (sprung from his back, but closed over his HOOD: they go most of the way with it as he bends, or they would stand before his face like jaws)
    const cu = norm(lerp3(s.chest[2], s.face[2], 0.72)), cl = sq(lerp3(s.chest[1], s.face[1], 0.6), cu), cf = cross(cl, cu);
    const base = add(lerp3(at3(s.neck, s.chest[0], -5.4, s.chest[2], -1.0), at3(s.head, cf, -8.4, cu, -11.5), 0.45), mul(cu, 0.4));
    boneOf(b, 'spine', bone, at3(base, cu, -4.5), at3(base, cu, 4.5, cf, -1.6), 1.7, 1.35);
    // (how far up his spine it springs, how wide, how tall, how far its tip comes forward: the widest is the lowest, so that all three are seen from before)
    const RIBS = [[0.0, 17.5, 19.0, 5.5], [3.5, 14.0, 26.0, 7.5], [7.0, 8.6, 31.0, 5.0]] as const;
    RIBS.forEach(([z, wide, tall, tipF], i) => {
      for (const S of [1, -1]) {
        const much = o.ribs?.[i * 2 + (S > 0 ? 0 : 1)] ?? 1;
        if (o.gone?.includes(i * 2 + (S > 0 ? 0 : 1)) || much < 0.12) continue;
        const p0 = at3(base, cu, z - 3, cl, S * 1.2);
        const p1 = at3(base, cu, z + 3.0, cl, S * wide * 0.72, cf, -2.0);
        const p2 = at3(base, cu, z + (tall - z) * 0.45, cl, S * wide, cf, 0.6);
        const p3 = at3(base, cu, tall * 0.92, cl, S * wide * 0.74, cf, 3 + tipF * 0.7);
        const p4 = at3(base, cu, tall + 0.6, cl, S * (wide * 0.32 - 0.6), cf, 5 + tipF);
        const Q = [p0, p1, p2, p3, p4], pts: V3[] = [];
        for (let k = 0; k <= 9; k++) {
          const u = (k / 9) * 4, a = Math.min(3, Math.floor(u)), v = u - a;
          const A = Q[Math.max(0, a - 1)], B = Q[a], C = Q[a + 1], E = Q[Math.min(4, a + 2)];
          pts.push([0, 1, 2].map((d) => 0.5 * (2 * B[d] + (C[d] - A[d]) * v + (2 * A[d] - 5 * B[d] + 4 * C[d] - E[d]) * v * v + (3 * B[d] - A[d] - 3 * C[d] + E[d]) * v ** 3)) as unknown as V3);
        }
        const kept = much < 1 ? pts.slice(0, Math.max(3, Math.round(10 * much))) : pts, last = kept.length - 1;
        b.loft(`rib${i}${S}`, bone, along(kept.map((p, k) => ({ p, x: k === last ? 0.4 : 1.3 - 0.06 * k, y: k === last ? 0.4 : 1.1 - 0.05 * k })), cf, 5), { cap: [true, true] });
      }
    });
  }

  // --- THE STAFF: three long bones grown together, wound once about each other; a crook of ribs under the skull --------------------------------
  const sf = staffOfAnew(s, x);
  const on = (h: number, a = 0, o = 0): V3 => at3(sf.foot, sf.way, h, sf.fwd, Math.cos(a) * o, sf.left, Math.sin(a) * o);
  if (!o.noStaff) {
    const JOIN = [0, 21, 41, 60];
    for (let i = 0; i < 3; i++) for (const [ph, r] of [[0, 1.35], [Math.PI, 1.1]] as const) {
      const a0 = i * 1.9 + ph, a1 = a0 + 1.5;
      boneOf(b, `staff${i}${ph ? 1 : 0}`, bone, on(JOIN[i] + (ph ? 3 : 0), a0, 0.95), on(JOIN[i + 1] + (ph ? 2.5 : -0.5), a1, 0.95), r, 1.65);
    }
    b.loft('ferrule', bone, along([{ p: on(-3.5), x: 0.3, y: 0.3 }, { p: on(1.5), x: 1.9, y: 1.9 }], sf.fwd, 5), { cap: [true, true] });
    boneOf(b, 'neckbone', bone, on(59), on(STAFF + 1), 1.8, 1.5);
    // (what has grown out of it: two bent ribs that hold the skull)
    for (const S of [1, -1]) b.loft(`crook${S}`, bone, along([{ p: on(61), x: 1.0, y: 1.0 }, { p: at3(on(65), sf.left, S * 4.4, sf.fwd, -3), x: 1.1, y: 1.1 }, { p: at3(on(71), sf.left, S * 7.6, sf.fwd, -4.6), x: 0.95, y: 0.95 }, { p: at3(on(78), sf.left, S * 9.0, sf.fwd, -3.0), x: 0.3, y: 0.3 }], sf.fwd, 4, 45), { cap: [true, true] });
    boneOf(b, 'spur', bone, on(46), at3(on(51), sf.left, -5.0, sf.fwd, -2), 0.85, 1.2);
  }
  // (the skull looks where he looks, a little down over the staff's head)
  const nod = x.nod ? 0.3278 + (x.nod * Math.PI) / 180 : 0, su = nod ? norm(at3(mul(sf.way, Math.cos(nod)), sf.fwd, -Math.sin(nod))) : norm(at3(sf.way, sf.fwd, -0.34)), sfw = sq(nod ? add(mul(sf.fwd, Math.cos(nod)), mul(sf.way, Math.sin(nod))) : sf.fwd, su), sl = cross(su, sfw);
  const sk = skullSolid(b, 'skull', { bone, black, fire }, sf.skull, sfw, sl, su, x.jaw, heat, 1.16);
  if (heat > 0.05) {
    b.glows.push({ a: at3(sf.skull, su, 2), b: at3(sf.skull, su, 13), r: 17 + 9 * Math.min(2, heat), k: (0.62 + 0.42 * Math.min(2, heat)) * (G ? 0.5 : 1) });
  }

  // --- THE ARMS: a wide sleeve, two bare bones out of it, a great hand ------------------------------------------------------------------------
  const tips: V3[] = [];
  const palmOn = x.palm * lamp;
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L';
    if (left && o.noLeft) continue;
    const sh = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR;
    const wrist = left ? s.handL : s.handR;
    const ud = norm(sub(el, sh), [0, 0, -1]), fd = norm(sub(wrist, el), cf);
    // (a raised arm's sleeve slides down it to the elbow)
    const slid = clamp((fd[2] + 0.15) / 0.8), cuffAt = mixn(0.74, 0.3, slid);
    const down: V3 = [0, 0, -1], fall = sq(down, fd), fs = cross(fd, fall), uf = sq(down, ud), us = cross(ud, uf);
    const drag = mul(sub(hang.c[1], s.pelvis), 0);
    const c1 = add(lerp3(el, wrist, cuffAt), drag);
    const H1 = 1 - 0.35 * slid;
    const F = (j: number): number => 1 + [0.1, -0.06, 0.08, -0.1][j % 4];
    const rr = (c: V3, a: V3, d: V3, ra: number, rb: number, o: number): V3[] => ring(at3(c, a, o), mul(a, ra), mul(d, rb), 12, (_d, j) => F(j));
    b.loft(`sleeve${S}`, wool, [
      rr(at3(sh, ud, -1), uf, us, 4.8, 4.8, 0),
      rr(lerp3(sh, el, 0.55), uf, us, 5.2, 4.8, 0.3),
      rr(el, norm(add(uf, fall)), norm(add(us, fs)), 5.8, 4.9, 0.9),
      rr(lerp3(el, c1, 0.55), fall, fs, 6.8 * H1 + 0.6, 5.0, 1.8 * H1),
      rr(c1, fall, fs, 8.8 * H1 + 0.8, 5.6, 3.6 * H1).map((p, j) => at3(p, fd, -([0, 0.8, 1.8, 2.4][Math.min(j, 12 - j) >> 1] ?? 0) * 0.6)),
    ], { back: lining, cap: [true, false], dk: (_i, j) => (j % 4 === 1 ? -0.05 : 0.02) });
    b.loft(`cuff${S}`, trim, [rr(at3(c1, fd, -1.2), fall, fs, 8.9 * H1 + 0.9, 5.9, 3.6 * H1), rr(at3(c1, fd, 0.3), fall, fs, 9.1 * H1 + 0.9, 5.9, 3.7 * H1)], { dk: () => -0.06 });
    // (two bones of the forearm)
    const shaft = left ? x.onStaff !== null : !x.staff || !!x.gripR;
    const far = shaft ? at3(wrist, fd, -2.4) : wrist;
    boneOf(b, `fore${S}a`, hand, lerp3(el, far, 0.2), at3(far, fs, 0.9), 1.05, 1.3);
    boneOf(b, `fore${S}b`, hand, at3(lerp3(el, far, 0.2), fs, -1.8), at3(far, fs, -1.1), 0.9, 1.3);
    if (shaft) {
      const g = add(sf.foot, mul(sf.way, dot(sub(wrist, sf.foot), sf.way)));
      tips.push(...gripHand(b, `hand${S}`, hand, fire2(b), g, sf.way, sub(el, g), 2.0, 1.16));
    } else {
      const n0 = sq(add(mul([0, 0, 1], 1 - Math.abs(fd[2])), mul(hf, -Math.max(0, fd[2]) + Math.max(0, -fd[2]))), fd);
      const n1 = turn(n0, fd, left ? x.roll : -x.roll);
      const axis = cross(n1, fd);
      const d2 = turn(fd, axis, -(left ? x.wrist : 20)), n2 = turn(n1, axis, -(left ? x.wrist : 20));
      const T = bonyHand(b, `hand${S}`, hand, fire2(b), wrist, d2, n2, left ? -1 : 1, left ? x.curl : 0.35, 1.55, lamp > 0.4);
      if (left) {
        tips.push(...T);
        if (palmOn > 0.1) {
          const heart = at3(wrist, d2, 8.5, n2, -4.5);
          b.glows.push({ a: heart, b: heart, r: 9 + 4 * palmOn, k: 0.75 * Math.min(1.4, palmOn) });
          (fr as { heart?: V3 }).heart = heart;
        }
      }
    }
  }
  function fire2(q: Solid7): number { return (q as unknown as { hot?: number }).hot ??= q.stuff({ ramp: FIRE7, takes: 0, glows: true, bold: 1.9, paint: (u, _v, tn) => (u > 0.5 ? 5 : 4) - tn }); }

  // --- HIS DEAD ------------------------------------------------------------------------------------------------------------------------------
  for (const [i, d] of (fr.dead ?? []).entries()) deadArm(b, `dead${i}`, old, d);
  o.add?.(b, { wool, hide, hood, lining, bone, hand, trim, black, fire, old, stone }, s);
  const [pitX, pitY] = fr.pit?.at ?? [0, 0];
  if (fr.pit) slabs(b, stone, fr.pit.r, fr.pit.seed, [pitX, pitY]);
  if (fr.pit && fr.pit.r > 2) b.glows.push({ a: [pitX, pitY, -4], b: [pitX, pitY, 1], r: fr.pit.r * 1.1, k: 0.95 * fr.pit.lit });

  // --- SEEN ------------------------------------------------------------------------------------------------------------------------------------
  const hole = fr.pit ? pitUnder(st, W, H, fr.pit) : null;
  const dr = paint7(b, st, [], W, H, null);
  const out = dr.px;
  // (under the floor nothing of him is seen but through the hole in it)
  const [, y00] = st.at([pitX, pitY, 0]);
  const bk = st.back;
  for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) {
    const k = y * W + xx;
    if (dr.stuff[k] < 0) continue;
    const z = bk[2][0] * (xx + 0.5 - ax) + bk[2][1] * (y + 0.5 - ay) + bk[2][2] * dr.z[k];
    if (z >= -0.4) continue;
    const i = k * 4, u = st.under.d;
    if (hole?.[k] && y > y00 - (fr.pit?.r ?? 0) * 0.5 + 4) continue;
    dr.stuff[k] = -1;
    if (hole?.[k]) { out.d[i] = u[i]; out.d[i + 1] = u[i + 1]; out.d[i + 2] = u[i + 2]; out.d[i + 3] = 255; } else out.d[i + 3] = 0;
  }
  if (dr.stuff.some((v, k) => v < 0 && out.d[k * 4 + 3] > 0 && !st.under.d[k * 4 + 3])) {
    // (the dark line of what was cut away goes with it)
    for (let k = W; k < W * H; k++) if (dr.stuff[k] < 0 && out.d[k * 4 + 3] && !st.under.d[k * 4 + 3] && dr.stuff[k - 1] < 0 && dr.stuff[k - W] < 0) out.d[k * 4 + 3] = 0;
  }
  // the fire: behind the skull and up; out of its eyes; in his hand. What of the skull's face it would hide it leaves.
  const f1 = new Flames(W, H);
  const P = (p: V3): [number, number] => st.at(p) as [number, number];
  const vis = (p: V3): boolean => p[2] > -1;
  const face = new Set<number>();
  const names = dr.names;
  for (let k = 0; k < W * H; k++) if (dr.stuff[k] >= 0 && dr.stuff[k] < 1000) {
    const nm = names[dr.piece[k]] ?? '';
    if (nm.startsWith('skull') || nm.startsWith('hand') || nm.startsWith('crook')) face.add(k);
  }
  const vv = st.seen(fr.skullV);
  const bl = (q: number): number => clamp(-q * 0.05, -26, 26);
  if (heat > 0.05 && vis(sk.crown)) {
    // (thrown head down, it burns up round the skull from its middle)
    const [cx, cy] = P(sf.way[2] > 0.2 ? sk.crown : at3(sf.skull, [0, 0, 1], 1));
    const tall = 9 + 11 * heat;
    fireOn(f1, cx, cy + 6, tall + 6, 14 + 2.5 * heat, 6, t * Math.PI * 2 * 1.25, 0.9 + 0.12 * heat, bl(vv[0]), Math.min(8, bl(vv[1])), 2);
  }
  f1.lay(out, (xx, y) => face.has(y * W + xx));
  // (and up out of the crack in it, wherever the crack is seen: over the bone)
  if (heat > 0.3) {
    const f3 = new Flames(W, H), away = clamp(dot(sfw, st.eye) * -1.4 + 0.35);
    // (one flame rooted low in the split, licking up over the crown: the bone is left at both sides of it)
    const c = sk.crack[4], [cx, cy] = P(c), kk = Math.floor(cy) * W + Math.floor(cx);
    if (away > 0.3 && vis(c) && dr.z[kk] - st.near(c) < 2.5) {
      const tall = 15 + 10 * heat, q = t * Math.PI * 2 * 1.25, lx = bl(vv[0]) * 0.8, ly = Math.min(8, bl(vv[1])) * 0.8;
      for (const [o, w, h, k] of [[-1.6, 5.5, 0.62, 1], [1.7, 5, 0.5, 2], [0, 8, 1, 3]] as const) {
        const T = tall * h * (0.9 + 0.14 * Math.sin(q * k + k)), pts: [number, number][] = [];
        for (let n = 0; n <= 6; n++) { const v = n / 6; pts.push([cx + o * (1 + v) + Math.sin(v * 4 + q + k) * 1.7 * v + lx * v ** 1.5, cy + 3 - T * v + ly * v ** 1.5]); }
        f3.tongue(pts, w * (0.75 + 0.25 * away), 1.02, 700 + k + Math.floor(((q / 6.2832) * 8 + 80) % 8) * 31, 0.3);
      }
    }
    f3.lay(out);
  }
  const f2 = new Flames(W, H);
  const heart = (fr as { heart?: V3 }).heart;
  if (heart && palmOn > 0.1 && vis(heart)) {
    const [cx, cy] = P(heart);
    fireOn(f2, cx, cy + 3, 5 + 6 * palmOn, 5 + 2.4 * palmOn, 4, t * Math.PI * 2 * 1.25 + 1, 0.95 + 0.1 * palmOn, 0, 0, 5);
    const hz = st.near(heart);
    f2.lay(out, (xx, y) => { const k = y * W + xx; return dr.stuff[k] >= 0 && (face.has(k) || dr.z[k] > hz + 1); });
  }
  if (G) {
    // THE SKULL'S LIGHT AT HIS EDGES, and no further in: rose close to it, violet further off; from the other side one thin cold rim
    const [qx, qy] = P(sf.skull), rim: [number, readonly number[]][] = [], ROSE = [[232, 104, 130], [168, 62, 122], [104, 48, 124]], COLD = [118, 134, 206];
    for (let y = 1; y < H - 1; y++) for (let xx = 1; xx < W - 1; xx++) {
      const k = y * W + xx, nm = dr.stuff[k] >= 0 && dr.stuff[k] < 1000 ? names[dr.piece[k]] ?? '' : 'skull';
      if (/^(skull|staff|crook|neckbone|spur|ferrule|eye|slab|chin|mouth|stitch)/.test(nm)) continue;
      let ox = 0, oy = 0;
      for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (dr.stuff[k + i + j * W] < 0 && !out.d[(k + i + j * W) * 4 + 3]) { ox += i; oy += j; }
      if (!ox && !oy) continue;
      const dx = qx - xx, dy = qy - y, d = Math.hypot(dx, dy) || 1, f = (ox * dx + oy * dy) / d / Math.hypot(ox, oy);
      if (f > 0.35 && heat > 0.2 && d < 46 + 26 * heat) rim.push([k, ROSE[d < 24 ? 0 : d < 44 ? 1 : 2]]);
      else if (f < -0.55 && oy <= 0) rim.push([k, COLD]);
    }
    for (const [k, c] of rim) { out.d[k * 4] = c[0]; out.d[k * 4 + 1] = c[1]; out.d[k * 4 + 2] = c[2]; }
  }
  edge(out, ENEMY_RIM);
  void rgba; o.tell?.(names, dr.piece, dr.stuff);
  return { px: out, ax, ay, marks: { skull: P(sf.skull), mouth: P(sk.mouth), hand: P(heart ?? s.handL) }, heat, palm: heart ? palmOn : 0 };
}

/** An arm of his dead, bone to the elbow and past it, its hand closing on what it has hold of. */
export function deadArm(b: Solid7, name: string, m: number, d: DeadArm): void {
  const k = d.big ?? 1;
  boneOf(b, `${name}u`, m, d.root, d.bend, 1.35 * k, 1.5);
  const fd = norm(sub(d.hand, d.bend)), sd = sq(d.about, fd);
  boneOf(b, `${name}a`, m, d.bend, at3(d.hand, sd, 0.8 * k), 1.05 * k, 1.35);
  boneOf(b, `${name}b`, m, at3(d.bend, sd, -1.6 * k), at3(d.hand, sd, -0.9 * k), 0.85 * k, 1.3);
  const n = cross(fd, sd);
  bonyHand(b, name, m, m, d.hand, fd, n, 1, d.shut, 1.25 * k, false);
}
export type { Rot };
