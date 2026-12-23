// THE TROLL CHIEFTAIN PAINTED ANEW: floor 9's side boss, the same troll, as a solid of flat pieces under one light (art/anew_solid.ts). How he MOVES is
// art/chief_anew_moves.ts; the bake, tools/chief_anew_bake.ts. In the game behind CHIEF_ANEW (godot/scripts/chief_anew.gd), off.
// WHO HE IS stays, the owner's picks (docs/mockups/f9_side_bosses, art/f9_bosses_sculpt.ts): “A new troll chieftain”; “Huge, crowned in bones” (half again the
// prison trolls' size, war paint, a crown of antlers and skulls, a tree-trunk club bound with iron); his blows, their times and where they land; “his club
// switches hands”: it is in his RIGHT hand from every side; “Keep his size”; his death: down on one knee on his club, a last roar, and TURNED TO STONE.
// WHAT IS NEW: A HILL THAT GOT UP. The hump of his shoulders is his highest point, his head hangs low and heavy before it. A hide like wet slate, thick,
// folding at neck, elbow and knee as an elephant's does; moss and old arrow stumps in his back; a belly with a scar across it sewn with rope; dull red
// paint smeared on with a hand. A whole elk's antlers lashed on with sinew, three skulls before them. A bear's hide over his left shoulder, its own head on
// it. THE CLUB is a young tree torn out, its roots for a head, stones grown into them, two bands of iron round it.
// Lengths are HIS OWN (art/f9_bosses_sculpt.ts): f the way he faces, l to his left, u up, from the floor under him; all of him is made CK times as big at the end.
import type { Px } from '../engine/px';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { Drawn7, RGB, Stuff } from './anew_solid';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { CHIEF_STAND, CK, chiefKilt, chiefLegs } from './f9_bosses_sculpt';

const D = Math.PI / 180;
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
export const sm = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
export const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
/** `a` made square to `to`. */
export const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
/** Turned about `k` by `deg`. */
export const turned = (v: V3, k: V3, deg: number): V3 => {
  const c = Math.cos(deg * D), s = Math.sin(deg * D);
  return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)));
};

/** The canvas, and the point on it that stands on the floor. */
export const CA_CANVAS = { w: 720, h: 760, ax: 360, ay: 560 };

// --- WHAT HE IS MADE OF: seven tones each, darkest first ----------------------------------------------------------------------------------
/** His hide: wet slate. Violet black in the shade, blue grey in the middle, a green-white shine where it is wet. */
const SLATE = ramp7('#1a1638', '#262450', '#343e6a', '#465a80', '#5f7990', '#7f9ca4', '#c2d8ce');
/** Its thin skin: palms, belly's scar, lips. */
const LIP = ramp7('#22122e', '#3c2040', '#5e3450', '#845260', '#aa7a78', '#cea698', '#eed4c0');
/** War paint: dull red, smeared. */
const RED = ramp7('#240c22', '#421228', '#641a2a', '#8a282a', '#aa3e30', '#c6644a', '#e09a78');
const MOSS = ramp7('#11152a', '#182636', '#243a38', '#375239', '#526c3c', '#78894a', '#a8ac68');
/** The bear. */
const BEAR = ramp7('#140c1e', '#221426', '#341f2c', '#48302f', '#604235', '#805d42', '#aa8560');
const PELT = ramp7('#2a1a28', '#452e36', '#684a44', '#8e6c56', '#b2906e', '#d2b692', '#eedcbc');
/** Antler and bone. */
const HORN = ramp7('#2a1a30', '#4a3440', '#74584c', '#a08360', '#c8ae82', '#e8d8b0', '#fffae0');
const SKULL = ramp7('#2c2440', '#51465c', '#827678', '#b0a698', '#d6ceb8', '#f0ead6', '#fffff4');
const BARK = ramp7('#160e20', '#2a1a2a', '#432c32', '#61443a', '#846248', '#ac8a60', '#dcc090');
/** The tree's flesh, where it is broken. */
const WOOD = ramp7('#3a2430', '#60403a', '#8a6244', '#b48a56', '#d6b272', '#f0d69a', '#fff2cc');
const ROCK = ramp7('#1a1830', '#303048', '#4c4e62', '#6e727e', '#96999a', '#c0c0b6', '#ecead8');
const IRON = ramp7('#14122a', '#282842', '#42445e', '#64687e', '#9296a4', '#c8ccd0', '#fafcf8');
const ROPE = ramp7('#2a1c2a', '#4a3436', '#70523e', '#987650', '#be9c68', '#dec28c', '#f8e8be');
const LEATHER = ramp7('#170d1c', '#2c1a26', '#48302e', '#6a4a3a', '#8e6a4c', '#b69068', '#e0c49a');
const MAW = ramp7('#0c0614', '#160a1c', '#260e24', '#40142c', '#5e2036', '#823444', '#a85456');
const EYE = ramp7('#7a1040', '#c0206a', '#ff3a78', '#ff7a70', '#ffb070', '#ffe090', '#fffbe0');
/** What he turns to as he dies. */
const STONE = ramp7('#1e1c28', '#34323c', '#504e52', '#716e6a', '#959086', '#bab4a4', '#dcd6c4');
/** What his club tears out of the air: dust with fire at its edge. */
const SWEEP = ramp7('#4a1e3c', '#7c2a4a', '#b83c58', '#e8646a', '#ffa078', '#ffd49a', '#fff4d0');
/** The light on him where he stands against the dark, on the light's side. */
const COLD: RGB = [186, 212, 216];

// --- HOW HE STANDS ----------------------------------------------------------------------------------------------------------------------------
/** One moment of him. `hip`: his pelvis from where it stands. `lean`: his chest pitched forward (his hips take a third of it); `twist` to his left, `roll` over to
 * his right. His head: `hu` his face up from the level, `ht` to his left, `hf` thrust further forward, `hr` tipped. Fists as they are over the floor but going with `hip`.
 * `dir`: the club's way from his right fist. `two`: how much his left fist has the club's end too (0, 1). `open`: his left hand open. */
export interface Pose {
  hip: V3; lean: number; twist: number; roll: number; hu: number; ht: number; hf: number; hr: number; jaw: number; breath: number;
  fistR: V3; dir: V3; fistL: V3; two: number; open: number; elR: V3; elL: V3; footL: V3; footR: V3; toeL: number; toeR: number; turn: number;
}
/** What of him comes after him, on springs (moves.ts): his belly, his cheeks, the hide's tail, the kilt; how fast he whirls. */
export interface Hang { belly: V3; cheek: V3; hide: V3; kilt: V3; fling: number }
export interface CaFrame {
  p: Pose; hang: Hang; t: number;
  /** How far he has turned to stone, 0 to 1. */
  stone?: number;
  /** Where the club was, these last moments: its middle and its end, oldest first. */
  smear?: readonly (readonly [V3, V3])[];
  /** His rage on him, 0 to 1. */
  rage?: number;
  /** No enemy's edge (dying). */
  rimless?: boolean;
  /** Spit off his roar: how long ago it began. */
  spit?: number;
  /** (his arrival) What his left hand holds: a haunch of meat. */
  meat?: boolean;
}
export const STILL: Hang = { belly: [0, 0, 0], cheek: [0, 0, 0], hide: [0, 0, 0], kilt: [0, 0, 0], fling: 0 };
/** HIM STANDING: the tree upright beside him, its roots over his shoulder; his left fist up before his breast. */
export const STAND: Pose = {
  hip: [0, 0, 0], lean: 10, twist: -6, roll: 0, hu: 2, ht: 4, hf: 0, hr: 0, jaw: 0.12, breath: 0,
  fistR: [20, -49, 58], dir: [-0.12, -0.36, 0.92], fistL: [35, 27, 54], two: 0, open: 0, elR: [-0.5, -0.8, -0.7], elL: [-0.2, 1, -0.5],
  footL: [7, 20, 5], footR: [-4, -21, 5], toeL: 14, toeR: -20, turn: 0,
};
/** The club, along itself from his right fist: its butt, where his left hand goes, the bole its roots grow from. */
export const CLUB = { butt: -15, left: -9.5, bole: 54.8, end: 68 } as const;

/** His bones at a pose, in his own lengths, `hip` in them. */
export interface Rig {
  T: (q: V3) => V3; R: (v: V3) => V3; Lo: (q: V3) => V3;
  head: { c: V3; f: V3; l: V3; u: V3 }; root: V3;
  shR: V3; shL: V3; elR: V3; elL: V3; wrR: V3; wrL: V3; fistR: V3; fistL: V3; dir: V3;
  legs: { s: number; hipJ: V3; knee: V3; ankle: V3 }[];
}
const ARM = [25, 26] as const;
function bend(a: V3, b: V3, la: number, lb: number, hint: V3): V3 {
  const ab = sub(b, a), d0 = len(ab), dir = mul(ab, 1 / (d0 || 1)), d = Math.min(d0, la + lb - 0.4), x = (la * la - lb * lb + d * d) / (2 * d);
  return at3(at3(a, dir, x), sq(hint, dir), Math.sqrt(Math.max(0, la * la - x * x)));
}
const turnOf = (lean: number, twist: number, roll: number) => (q: V3): V3 => {
  const cl = Math.cos(lean * D), sl = Math.sin(lean * D), ct = Math.cos(twist * D), st = Math.sin(twist * D), cr = Math.cos(roll * D), sr = Math.sin(roll * D);
  const l0 = q[1] * cr - q[2] * sr, u0 = q[1] * sr + q[2] * cr, f1 = q[0] * cl + u0 * sl, u1 = -q[0] * sl + u0 * cl;
  return [f1 * ct - l0 * st, f1 * st + l0 * ct, u1];
};
export function rigOf(p: Pose): Rig {
  const P0: V3 = [-2, 0, 36], P1: V3 = [-3, 0, 52];
  const lo = turnOf(p.lean * 0.34, p.twist * 0.3, p.roll * 0.3), hi = turnOf(p.lean, p.twist, p.roll);
  const Lo = (q: V3): V3 => add(add(lo(sub(q, P0)), P0), p.hip), p1 = Lo(P1);
  const Hi = (q: V3): V3 => add(hi(sub(q, P1)), p1);
  const T = (q: V3): V3 => lerp3(Lo(q), Hi(q), sm((q[2] - 40) / 26));
  const shR = Hi([2, -31, 79]), shL = Hi([2, 31, 79]), fistR = add(p.fistR, p.hip), dir = norm(p.dir);
  let fistL = add(p.fistL, p.hip);
  if (p.two > 0) fistL = lerp3(fistL, at3(fistR, dir, CLUB.left), sm(p.two));
  const wrist = (sh: V3, f: V3, h: V3): V3 => { const e = bend(sh, f, ARM[0], ARM[1] + 5, h); return at3(f, norm(sub(e, f)), 6.4); };
  const hR = hi(p.elR), hL = hi(p.elL), wrR = wrist(shR, fistR, hR), wrL = wrist(shL, fistL, hL);
  // (his head: thrust out of his chest, low; its own way of looking)
  const root = Hi([11 + p.hf * 0.4, 0, 81]), yaw = p.twist * 0.55 + p.ht, hd = turnOf(-p.hu, yaw, p.hr);
  const n = hi(norm([1, 0, 0.02 + 0.5 * Math.max(0, Math.sin(p.hu * D))])), c = at3(root, n, 13.5 + p.hf, [0, 0, 1], 1.5 - 2.5 * clamp(p.lean / 50));
  return {
    T, R: hi, Lo, head: { c, f: hd([1, 0, 0]), l: hd([0, 1, 0]), u: hd([0, 0, 1]) }, root,
    shR, shL, elR: bend(shR, wrR, ARM[0], ARM[1] - 1.4, hR), elL: bend(shL, wrL, ARM[0], ARM[1] - 1.4, hL), wrR, wrL, fistR, fistL, dir, legs: chiefLegs(p),
  };
}
/** The club's end a pose has (his own lengths): where it lands. */
export const clubAt = (p: Pose, d: number): V3 => at3(add(p.fistR, p.hip), norm(p.dir), d);

// --- THE PIECES -------------------------------------------------------------------------------------------------------------------------------
type Row = { p: V3; x: number; y: number; o?: number };
const row = (p: V3, x: number, y = x, o = 0): Row => ({ p, x, y, o });

/** A hand closed round a shaft at `g` along `ax` (its thumb toward `ax`), come to it from `from`. */
function grip(b: Solid7, name: string, m: number, nail: number, g: V3, ax: V3, from: V3, r: number, big: number): void {
  const o = sq(from, ax), t = cross(ax, o);
  const P = (deg: number, k: number, h: number): V3 => at3(g, o, Math.cos(deg * D) * k, t, Math.sin(deg * D) * k, ax, h);
  const pal = (deg: number, wd: number): V3[] => [P(deg, r + 0.1, -wd), P(deg, r + 0.1, wd), P(deg, r + 2.4 * big, wd * 0.86), P(deg, r + 2.4 * big, -wd * 0.86)];
  b.loft(`${name}palm`, m, [pal(-62, 2.2 * big), pal(0, 3.1 * big), pal(58, 3.1 * big)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const h = (i - 1.5) * 1.56 * big, last = [206, 226, 222, 204][i];
    const pts = [44, 98, 150, last].map((deg, j) => P(deg, r + [2.3, 2.0, 1.5, 1.0][j] * big ** 0.7, h));
    b.loft(`${name}f${i}`, m, along(pts.map((p, j) => row(p, (1.08 - j * 0.1) * big ** 0.8)), ax, 5, 45), { cap: [true, true], dk: (k) => (k % 2 ? -0.05 : 0.07) });
    b.ball(`${name}n${i}`, nail, pts[3], mul(ax, 0.6 * big ** 0.7), mul(o, 0.6), mul(t, 0.6), 2, 4);
  }
  const th = [P(-46, r + 1.9 * big, 1.8 * big), P(-104, r + 1.8, 3.2 * big), P(-162, r + 1.2, 3.6 * big)];
  b.loft(`${name}th`, m, along(th.map((p, j) => row(p, (1.5 - j * 0.24) * big ** 0.75)), ax, 5, 45), { cap: [true, true] });
}
/** An open hand, its fingers spread and hooked: from the wrist `w` along `d`, its back toward `n`. */
function openHand(b: Solid7, name: string, m: number, nail: number, w: V3, d: V3, n: V3, side: number, curl: number, K: number): void {
  const a = norm(cross(n, d));
  const pal = (h: number, wd: number, th: number): V3[] => [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([u, v]) => at3(w, d, h * K, a, u * wd * K, n, v * th * K));
  b.loft(`${name}palm`, m, [pal(-0.8, 2.0, 1.5), pal(2.2, 3.1, 1.6), pal(4.8, 3.2, 1.1)], { cap: [true, true] });
  const finger = (nm: string, base: V3, dir: V3, L: number, bd: number): void => {
    const ax = norm(cross(n, dir));
    let p = base, v = dir;
    const pts: V3[] = [p];
    for (const q of [0.44, 0.33, 0.23]) { v = turned(v, ax, bd); p = at3(p, v, L * q); pts.push(p); }
    b.loft(nm, m, along(pts.map((q, i) => row(q, (1.35 - i * 0.2) * K ** 0.85)), n, 5, 45), { cap: [true, true] });
    b.loft(`${nm}n`, nail, along([row(at3(p, v, -0.4), 0.8 * K ** 0.7), row(at3(p, turned(v, ax, 20), 2.6), 0.15)], n, 4), { cap: [true, true] });
  };
  for (let i = 0; i < 4; i++) { const k = (i - 1.5) / 1.5; finger(`${name}f${i}`, at3(w, d, 4.6 * K, a, k * 2.4 * K), norm(at3(d, a, k * 0.46 * (1 - curl))), [5.0, 5.8, 5.6, 4.6][i] * K, mixn(10, 60, curl)); }
  finger(`${name}th`, at3(w, d, 1.6 * K, a, side * 2.4 * K), norm(at3(mul(d, 0.6), a, side * 0.9, n, -0.3)), 5 * K, mixn(8, 34, curl));
}

/** His trunk by its height: its middle, how far before it, behind it, to its side. */
const TRUNK: readonly (readonly [number, number, number, number, number])[] = [
  // u, f, before, behind, side
  [27, -2, 8, 10, 13], [33, -2, 14, 16, 21.5], [39, 0, 21, 17, 25], [45, 2, 25, 17.5, 27], [51, 2.5, 25.5, 18, 27.5], [58, 2, 21, 20, 27.5], [64, 1.5, 17.5, 22, 28.5],
  [71, 1, 18.5, 23.5, 30.5], [78, 0, 18, 23.5, 30.5], [85, -2.5, 15, 21.5, 26.5], [91, -5.5, 11.5, 17, 19.5], [95.5, -8, 6.5, 10.5, 11], [97.5, -9, 1, 1.5, 1.5],
];
const trunkAt = (u: number): readonly number[] => {
  let i = 0;
  while (i < TRUNK.length - 2 && TRUNK[i + 1][0] < u) i++;
  const a = TRUNK[i], c = TRUNK[i + 1], k = clamp((u - a[0]) / (c[0] - a[0]));
  return a.map((v, j) => mixn(v, c[j], k));
};
/** A point on him `deg` round (0 before him, 90 at his left), `u` up, `out` off his hide: standing, before he bends. */
function onTrunk(u: number, deg: number, out: number, belly: V3 = [0, 0, 0], breath = 0): V3 {
  const [, f, fr, bk, sd] = trunkAt(u), a = deg * D, c = Math.cos(a), s = Math.sin(a);
  const chest = clamp(1 - Math.abs(u - 72) / 16) * breath * 1.6, bl = clamp(1 - Math.abs(u - 47) / 14) * Math.max(0, c);
  // (a groove down his back and his breast; two slabs of a chest)
  const ad = Math.abs(((deg + 540) % 360) - 180), spine = ad > 160 ? -1.8 * clamp((u - 50) / 10) * clamp((90 - u) / 8) : 0, brst = u > 62 && u < 82 ? (ad < 12 ? -2.2 : ad < 58 ? 1.6 : 0) : 0;
  const pw = 0.86, x = Math.sign(c) * Math.abs(c) ** pw * ((c > 0 ? fr : bk) + out + chest + brst + spine), y = Math.sign(s) * Math.abs(s) ** pw * (sd + out + chest * 0.6);
  return [f + x + belly[0] * bl, y + belly[1] * bl, u + belly[2] * bl];
}

interface Mats { [k: string]: number }
function mats(b: Solid7, stone: number): Mats {
  const M: Mats = {}, line = stone > 0 ? (-14 + stone * 164) * CK : -1e9;
  // (HIS DEATH: the stone creeping up him from the floor: everything of him under its line)
  const S = (k: string, s: Stuff, takes = true): void => {
    const own = s.paint;
    M[k] = b.stuff(stone > 0 && takes ? { ...s, paint: (u, v, t, p) => {
      const h = p[2] + (hash(Math.floor(p[0] / 5), Math.floor(p[1] / 5) + Math.floor(p[2] / 7) * 9, 61) - 0.5) * 14;
      if (h > line) return own ? own(u, v, t, p) : 0;
      const c = Math.abs(((p[0] * 0.13 + p[2] * 0.21 + 2.2 * Math.sin(p[1] * 0.12 + p[2] * 0.05)) % 6) - 3) < 0.2;
      return [M.stone, clamp(t + (h > line - 5 ? 2 : c ? -2 : 0), 0, 6)];
    } } : s);
  };
  M.stone = b.stuff({ ramp: STONE, gain: 1.5 });
  // THE HIDE: wet; creased; a fleck of old scar here and there. `u` along a part, `v` round it.
  const creased = (n: number, k: number) => (u: number, v: number, t: number): number => {
    const w = Math.sin(v * 21 + k) * 0.035 + Math.sin(v * 8 + k * 2) * 0.05, x = (u + w) * n, q = x - Math.floor(x), there = hash(Math.floor(x), Math.floor(v * 5), 40 + k) > 0.3;
    // (a crease, dark, its lower lip lit)
    if (there && q < 0.09) return -2;
    if (there && q < 0.2 && t > 1) return 1;
    return 0;
  };
  S('hide', { ramp: SLATE, gain: 1.42, lift: -0.09, gloss: 0.988, shine: 1, whole: 9, paint: creased(7, 1) });
  S('limb', { ramp: SLATE, gain: 1.36, lift: -0.09, gloss: 0.985, shine: 1, whole: 9, paint: creased(8, 2) });
  S('face', { ramp: SLATE, gain: 1.4, lift: 0.05, gloss: 0.95, shine: 1, whole: 3 });
  S('red', { ramp: RED, gain: 1.4, lift: 0.04 });
  S('lip', { ramp: LIP, gain: 1.4, lift: 0.0 });
  S('moss', { ramp: MOSS, gain: 1.4, lift: 0.0, bold: 1.2, paint: (u, v) => (hash(Math.floor(u * 7), Math.floor(v * 9), 8) > 0.7 ? 1 : 0) });
  const hair = (n: number, k: number) => (u: number, v: number): number => { const h = hash(Math.floor(v * n), Math.floor(u * 7 + 3 * hash(Math.floor(v * n), 2, k)), k); return h > 0.78 ? 1 : h < 0.24 ? -1 : 0; };
  // (THE PELT: tufts lying over one another, each its own length, dark under its tip: no grain down it, or it is a stump)
  const shag = (nu: number, nv: number, k: number) => (u: number, v: number, t: number): number => {
    const c0 = Math.floor(v * nv + 0.6 * Math.sin(u * 23 + k)), ru = u * nu + hash(c0, 1, k) * 1.0, rw = Math.floor(ru), fy = ru - rw, x = v * nv + 0.6 * Math.sin(u * 23 + k) - c0, h = hash(c0, rw, k);
    if (fy > 0.52 + 0.46 * (1 - Math.abs(x * 2 - 1 + (h - 0.5) * 0.7))) return -2;
    return fy < 0.3 && h > 0.35 && t > 1 ? 1 : h < 0.2 ? -1 : 0;
  };
  S('bear', { ramp: BEAR, gain: 1.6, lift: -0.02, edge: true, paint: shag(15, 30, 12) });
  S('bearh', { ramp: BEAR, gain: 1.6, lift: 0.03, edge: true, paint: hair(17, 13) });
  S('pelt', { ramp: PELT, gain: 1.3, lift: -0.08 });
  S('kilt', { ramp: LEATHER, gain: 1.5, lift: -0.02, edge: true, paint: hair(13, 14) });
  S('fur', { ramp: BEAR, gain: 1.5, lift: 0.03, edge: true, paint: hair(17, 15) });
  S('horn', { ramp: HORN, gain: 1.55, lift: 0.07, bold: 1.5, least: 1 });
  S('skull', { ramp: SKULL, gain: 1.6, lift: 0.08, least: 1 });
  S('dark', { ramp: ramp7('#0e0820', '#0e0820', '#150c28', '#1c1230', '#241838', '#2c1e40', '#362648'), takes: 0, bold: 1.3 });
  S('bark', { ramp: BARK, gain: 1.7, lift: 0.02, edge: true, paint: (u, v) => { const g = (v * 9 + 0.6 * Math.sin(u * 17) + 0.3 * Math.sin(u * 41)) % 1, h = hash(Math.floor(v * 9), Math.floor(u * 9), 16); return g < 0.22 ? -2 : g < 0.4 && h > 0.4 ? 1 : 0; } });
  S('wood', { ramp: WOOD, gain: 1.4, lift: 0.06 });
  S('rock', { ramp: ROCK, gain: 1.7, lift: 0.04, gloss: 0.95, shine: 1 });
  S('iron', { ramp: IRON, gain: 1.6, lift: -0.05, gloss: 0.94, shine: 1, paint: (u, v) => (hash(Math.floor(u * 8), Math.floor(v * 16), 17) > 0.86 ? -2 : 0) });
  S('rope', { ramp: ROPE, gain: 1.5, lift: 0.04, bold: 1.3, paint: (u, v) => ((Math.floor(u * 9 + v * 3) % 2) ? 0 : -1) });
  S('leather', { ramp: LEATHER, gain: 1.5, lift: 0.0 });
  S('maw', { ramp: MAW, gain: 1.2, lift: 0.02, takes: 0.4 });
  S('eye', { ramp: EYE, glows: true, takes: 0, bold: 2.6, paint: (u, _v, t) => Math.round(u) - t }, true);
  M.sweep = b.stuff({ ramp: SWEEP, glows: true, takes: 0, paint: (u, _v, t) => Math.round(u) - t });
  M.dust = b.stuff({ ramp: ramp7('#2a1c34', '#46303e', '#684a48', '#8e6a56', '#b28e6e', '#d2b68e', '#f0dcb4'), glows: true, takes: 0, paint: (u, _v, t) => Math.round(u) - t });
  M.spit = b.stuff({ ramp: SKULL, glows: true, takes: 0, bold: 1.8, paint: (_u, _v, t) => 5 - t });
  M.meat = b.stuff({ ramp: ramp7('#280c1c', '#4a1424', '#702430', '#98403a', '#bc664c', '#dc986c', '#f6d0a0'), gain: 1.5, lift: 0.02 });
  return M;
}

/** A limb as long slabs: each strip of it down its length has nearly one way of facing, so that it is muscle under a hide and no patchwork. */
function limb(b: Solid7, name: string, m: number, rows: readonly Row[], ref: V3, n: number, turn: number, f: ((i: number, deg: number) => number) | undefined, dk: (i: number, j: number) => number, keep = 0.14): void {
  const from = b.tris.length, R = along(rows, ref, n, turn, f), nr = R.length - 1;
  b.loft(name, m, R, { cap: [true, true], dk });
  const T = b.tris as unknown as { n: V3 }[];
  for (let j = 0; j < n; j++) {
    let s: V3 = [0, 0, 0];
    for (let i = 1; i < nr - 1; i++) s = add(s, T[from + (i * n + j) * 2].n);
    s = norm(s);
    for (let i = 0; i < nr; i++) for (const q of [0, 1]) { const t = T[from + (i * n + j) * 2 + q]; if (dot(t.n, s) > 0) t.n = norm(at3(mul(s, 1 - keep), t.n, keep)); }
  }
}

/** THE CLUB from a fist at `h` along `d`. */
function clubSolid(b: Solid7, M: Mats, h: V3, d: V3): void {
  const x = sq([0.3, 0.8, 0.5], d), y = cross(d, x), P = (a: number, u = 0, v = 0): V3 => at3(h, d, a, x, u, y, v);
  // the handle, worn; the trunk, bent a little on its way; the bole
  b.loft('clbut', M.wood, along([row(P(CLUB.butt), 2.2), row(P(CLUB.butt + 1), 2.9)], x, 7), { cap: [true, true] });
  b.loft('clgrip', M.leather, along([row(P(CLUB.butt + 1), 3.0), row(P(-10), 2.9), row(P(-4), 3.0), row(P(3), 3.0), row(P(8), 3.3)], x, 8), { dk: (i, j) => ((i + j) % 2 ? -0.08 : 0.06) });
  b.loft('cltrunk', M.bark, along([row(P(8), 3.7), row(P(16, 0.6, 0.3), 4.3, 4.0), row(P(26, 1.4, -0.4), 4.8, 5.2), row(P(36, 0.8, -1), 5.9, 5.4), row(P(45, 0, -0.4), 6.8, 7.2), row(P(51), 9.0, 8.4), row(P(56), 10.6, 10.2), row(P(60), 8.0, 7.6), row(P(62), 3, 3)], x, 9, 0, (i, a) => 1 + 0.13 * Math.sin(a * D * 3 + i * 1.3) + 0.08 * (hash(i, Math.round(a), 18) - 0.5)), { cap: [true, true] });
  for (const [a, r] of [[31, 6.0], [44.5, 7.7]] as const) {
    b.loft(`clband${a}`, M.iron, along([row(P(a - 1.7), r - 0.4), row(P(a - 1.7), r + 0.7), row(P(a + 1.7), r + 0.95), row(P(a + 1.7), r - 0.4)], x, 9), {});
    b.block(`clriv${a}`, M.iron, P(a, r + 0.9), mul(d, 0.8), mul(y, 0.8), mul(x, 0.8), 0.1);
  }
  // (two branches, broken off short)
  for (const [a, u, v, L] of [[21, 0.9, 0.5, 6.5], [38, -0.8, 0.7, 5.5]] as const) {
    const o = norm(at3(at3([0, 0, 0], x, u, y, v), d, 0.7)), q = P(a);
    b.loft(`clbr${a}`, M.bark, along([row(at3(q, o, 3), 2.2), row(at3(q, o, 6), 1.7), row(at3(q, o, 5 + L), 1.4)], d, 5), {});
    b.loft(`clbe${a}`, M.wood, along([row(at3(q, o, 5 + L), 1.4), row(at3(q, at3(o, d, 0.3), 7.5 + L), 0.3)], d, 5), { cap: [true, true] });
  }
  // THE ROOTS: each its own way out of the bole, thick, crooked, torn off
  for (let i = 0; i < 9; i++) {
    const a = i * 40 + 22 * (hash(i, 1, 19) - 0.5), o = at3(at3([0, 0, 0], x, Math.cos(a * D)), y, Math.sin(a * D)), up = [0.95, 0.15, 1.3, 0.5, 0.0, 1.1, 0.35, 0.8, 0.1][i], L = 9 + 7 * hash(i, 2, 19), rr = 2.5 + 1.1 * hash(i, 3, 19);
    const way = norm(at3(o, d, up)), sd = cross(way, d), p0 = at3(P(55 + (i % 3)), o, 5.5), p1 = at3(p0, way, L * 0.45, sd, 1.4 * (hash(i, 4, 19) - 0.5)), k2 = norm(at3(way, d, i % 2 ? -0.55 : 0.6, sd, hash(i, 5, 19) - 0.5)), p2 = at3(p1, k2, L * 0.36), p3 = at3(p2, norm(at3(k2, d, i % 2 ? 0.7 : -0.5, sd, (hash(i, 6, 19) - 0.5) * 1.6)), L * 0.32);
    b.loft(`clroot${i}`, M.bark, along([row(p0, rr * 1.25), row(p1, rr), row(p2, rr * 0.72), row(p3, 0.35)], d, 6, i * 20), { cap: [true, true] });
  }
  // THE STONES grown into them
  for (const [a, dg, r, k] of [[57, 20, 8.4, 5.4], [60, 150, 6.6, 4.8], [55, 255, 9, 4.6], [62.5, 300, 3.4, 4.2]] as const) {
    const o = at3(at3([0, 0, 0], x, Math.cos(dg * D)), y, Math.sin(dg * D)), c = at3(P(a), o, r);
    b.ball(`clstone${dg}`, M.rock, c, mul(o, k), mul(norm(at3(cross(d, o), d, 0.3)), k * 0.86), mul(norm(at3(d, o, 0.25)), k * 0.94), 4, 6);
  }
}

/** THE CROWN: a band of sinew and hide, three skulls along its front, an elk's antlers either side. `H`: a point on his head. */
function crownSolid(b: Solid7, M: Mats, H: (f: number, l: number, u: number) => V3, hv: { f: V3; l: V3; u: V3 }): void {
  const N = 14, O = (r: number, z: number): V3[] => Array.from({ length: N }, (_, j) => { const a = (j / N) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return H(-1.4 + c * (9.2 + r), s * (9.0 + r), z + 7.0 + 1.2 * c - 0.8 * Math.abs(s)); });
  b.loft('crband', M.rope, [O(0, -1.6), O(1.5, -1.4), O(1.7, 1.2), O(0.2, 1.7)], { dk: (i, j) => (j % 2 ? -0.07 : 0.05) });
  for (const S of [1, -1]) {
    // THE ANTLER: one great beam, out, back and up; its tines off its front edge, long, each its own; the last a fork
    const V = (f: number, l: number, u: number): V3 => H(f, S * l, u);
    const beam: V3[] = S > 0 ? [V(1, 6.5, 8), V(-1.5, 11.5, 13.5), V(-6, 19, 19), V(-10, 25.5, 27), V(-11, 28.5, 35.5), V(-8, 27.5, 43)] : [V(1, 6.5, 8), V(-1.5, 11.5, 14), V(-6.5, 18.5, 20.5), V(-11.5, 24.5, 28), V(-13, 27, 35), V(-11.5, 25, 39)];
    b.loft(`ant${S}`, M.horn, along(beam.map((p, i) => row(p, [2.9, 2.5, 2.2, 1.9, 1.5, 0.4][i])), hv.f, 6, 0, (i, a) => 1 + 0.14 * Math.sin(a * D * 2 + i)), { cap: [true, true] });
    b.ball(`antb${S}`, M.horn, V(1, 6.7, 8.2), mul(hv.f, 3.6), mul(hv.l, 3.2), mul(hv.u, 2.2), 3, 7);
    const tine = (i: number, k: number, to: V3, r = 1.5): void => {
      const p = lerp3(beam[i], beam[i + 1], k), q = add(p, add(add(mul(hv.f, to[0]), mul(hv.l, S * to[1])), mul(hv.u, to[2]))), m = at3(lerp3(p, q, 0.55), hv.u, -0.13 * len(sub(q, p)));
      b.loft(`tine${S}${i}${k}`, M.horn, along([row(p, r), row(m, r * 0.82), row(q, 0.25)], hv.l, 5), { cap: [true, true] });
    };
    tine(0, 0.5, [10, 3, 5.5], 1.6);
    tine(1, 0.35, [8.5, 4, 9.5], 1.6);
    tine(2, 0.4, S > 0 ? [7.5, 3, 11.5] : [3.4, 1.4, 5], 1.6);
    tine(3, 0.5, [6, 1, 11], 1.4);
    if (S > 0) tine(4, 0.2, [-6, 4, 8], 1.2); else tine(4, 0.1, [3, -4, 9], 1.2);
    // (the sinew that lashes it on)
    for (const q of [0.12, 0.3]) { const c = lerp3(beam[0], beam[1], q), d = norm(sub(beam[1], beam[0])); b.loft(`lash${S}${q}`, M.rope, along([row(at3(c, d, -0.8), 3.5), row(at3(c, d, 0.8), 3.5)], hv.f, 7), { cap: [true, true] }); }
  }
  // THE SKULLS: a wolf's in the middle, two men's size either side of it, low over his brow
  for (const [l, k, tw] of [[0, 1.22, 0], [7.2, 0.94, 34], [-7.2, 0.94, -34]] as const) {
    const f = turned(hv.f, hv.u, tw), s = turned(hv.l, hv.u, tw), c = H(l ? 6.6 : 9.2, l, l ? 9.6 : 10.4), Q = (a: number, y: number, z: number): V3 => at3(c, f, a * k, s, y * k, hv.u, z * k), n = `sk${l}`;
    b.loft(n, M.skull, [[-2.4, 1.6, 1.4], [-1, 2.9, 2.7], [1.0, 3.0, 2.8], [2.2, 2.3, 1.9]].map(([a, w, h]) => ring(Q(a, 0, 0.9), mul(s, w * k), mul(hv.u, h * k), 8, undefined, 22)), { cap: [true, true] });
    b.loft(`${n}j`, M.skull, [[Q(0, -1.7, -1.4), Q(0, 1.7, -1.4), Q(2.6, 1.5, -1.2), Q(2.6, -1.5, -1.2)], [Q(0.4, -1.2, -3.6), Q(0.4, 1.2, -3.6), Q(2.5, 1.0, -3.4), Q(2.5, -1.0, -3.4)]], { cap: [true, true] });
    for (const e of [1, -1]) b.quad(`${n}e${e}`, M.dark, Q(2.45, e * 0.5, 0.0), Q(2.45, e * 2.1, 0.1), Q(2.2, e * 2.0, 1.9), Q(2.4, e * 0.6, 1.6));
    b.tri(`${n}n`, M.dark, Q(2.75, -0.5, -1.5), Q(2.75, 0.5, -1.5), Q(2.75, 0, -0.4));
  }
}

/** HIS HEAD. */
function headSolid(b: Solid7, M: Mats, r: Rig, p: Pose, cheek: V3): (f: number, l: number, u: number) => V3 {
  const h = r.head, HK = 1.2, H = (f: number, l: number, u: number): V3 => at3(h.c, h.f, f * HK, h.l, l * HK, h.u, u * HK), ck = (q: V3, k: number): V3 => add(q, mul(cheek, k));
  const jw = clamp(p.jaw, 0, 1.1), JP: V3 = [-3, 0, -2.5], J = (f: number, l: number, u: number): V3 => { const a = jw * 34 * D, x = f - JP[0], z = u - JP[2]; return H(JP[0] + x * Math.cos(a) + z * Math.sin(a) - jw * 1.2, l, JP[2] - x * Math.sin(a) + z * Math.cos(a) - jw * 1.6); };
  const face = (f: number, w: number, top: number, bot: number, n = 10): V3[] => Array.from({ length: n }, (_, j) => { const a = ((j + 0.5) / n) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); return H(f, Math.sign(s) * Math.abs(s) ** 0.8 * w, c > 0 ? c ** 0.85 * top : -(Math.abs(c) ** 0.85) * bot); });
  // the skull, long and low; the brow a heavy shelf over the eyes; the cheeks; the muzzle
  const paint = b.stuffs[M.face].paint;
  const smeared = b.stuff({ ...b.stuffs[M.face], paint: (u, v, t, q) => {
    if (paint) { const own = paint(u, v, t, q); if (own) return own; }
    return 0;
  } });
  b.loft('skullb', smeared, [face(-10, 4.5, 4.5, 3), face(-7, 8.6, 8, 6), face(-1, 10.2, 9.2, 7), face(4.5, 9.6, 8.2, 6), face(7.2, 8.2, 6.2, 4.5)], { cap: [true, true], dk: (i, j) => (hash(i, j, 22) - 0.5) * 0.08 });
  // (THE BROW, smeared over with red from side to side)
  b.loft('brow', M.red, [-9.6, -6.4, -2.2, 0, 2.2, 6.4, 9.6].map((l, i) => { const a = Math.abs(l), f = 8.9 - a * a * 0.045, u = 4.0 - (a < 1 ? 1.1 : 0) + 0.12 * a, t = [1.4, 2.2, 2.5, 2.1, 2.5, 2.2, 1.4][i]; return [H(f + 0.9, l, u - t * 0.8), H(f + 1.5, l, u + 0.3), H(f - 0.6, l, u + t), H(f - 3.5, l, u + t * 0.8), H(f - 3, l, u - t * 0.8)]; }), { cap: [true, true], dk: (i, j) => (hash(i, j, 23) - 0.5) * 0.14 });
  for (const S of [1, -1]) {
    // (the socket, black; the eye, small, deep in it, burning)
    b.quad(`sock${S}`, M.dark, H(8.3, S * 1.7, 2.6), H(7.0, S * 7.4, 3.0), H(7.3, S * 6.9, -0.6), H(8.6, S * 2.3, -0.4), 0, -1);
    b.quad(`eye${S}`, M.eye, H(9.1, S * 2.7, 0.3), H(8.5, S * 5.9, 1.5), H(8.4, S * 6.0, 2.2), H(8.9, S * 3.4, 2.3), 0, -1, [4, 0, 4, 0]);
    b.quad(`eyec${S}`, M.eye, H(9.4, S * 3.4, 0.9), H(9.1, S * 4.7, 1.3), H(9.1, S * 4.6, 2.1), H(9.4, S * 3.5, 1.8), 0, -1, [6, 0, 6, 0]);
    // (the cheek: a slab that hangs)
    b.loft(`cheek${S}`, smeared, along([row(H(6.2, S * 7.8, 0.4), 2.2, 2.0), row(ck(H(7.0, S * 8.0, -2.8), 0.5), 3.2, 3.4), row(ck(H(5.6, S * 8.2, -6.6), 1), 3.1, 3.6), row(ck(H(3.6, S * 7.8, -9.6), 1), 1.4, 1.6)], h.f, 7), { cap: [true, true] });
    // (his ear: long, torn, hung with a ring)
    b.loft(`ear${S}`, smeared, [[H(-2, S * 9, 3.6), H(-5, S * 9, 0)], [H(-4.5, S * 14, 5.6), H(-7, S * 13.4, 0.6)], [H(-8.5, S * 18.4, 4.4), H(-9.5, S * 17, 1.4)], [H(-11.5, S * 20.6, 2.0), H(-11.4, S * 20.2, 1.4)]], { open: true, back: M.lip });
  }
  // (THE NOSE: broad, broken, two black holes)
  b.loft('nose', smeared, [[H(8.4, -1.7, 3.0), H(9.6, 0, 3.4), H(8.4, 1.7, 3.0)], [H(9.6, -2.4, -0.4), H(12.2, 0.4, 0.4), H(9.6, 2.4, -0.4)], [H(9.4, -4.4, -3.0), H(13.6, 0.5, -1.9), H(9.4, 4.4, -3.0)], [H(8.6, -4.0, -4.4), H(11.8, 0.3, -4.2), H(8.6, 4.0, -4.4)]], { open: true, dk: (i, j) => (j ? -0.03 : 0.05) });
  for (const S of [1, -1]) b.ball(`nos${S}`, M.dark, H(11.2, S * 2.1, -3.7), mul(h.f, 0.9), mul(h.l, 1.05), mul(h.u, 0.7), 2, 5);
  // (the upper lip and what teeth he has)
  b.loft('muz', smeared, [[H(6, -7.6, -3.6), H(9.8, -4.4, -3.8), H(10.8, 0, -4.0), H(9.8, 4.4, -3.8), H(6, 7.6, -3.6)], [H(5.6, -7.4, -6.4), H(9.6, -4.4, -6.6), H(10.6, 0, -6.2), H(9.6, 4.4, -6.6), H(5.6, 7.4, -6.4)]], { open: true });
  // THE MOUTH behind them, a dark throat
  b.loft('maw', M.maw, [[H(9.0, -5.4, -5.2), H(9.8, 0, -5), H(9.0, 5.4, -5.2), H(2, 5.6, -4.6), H(2, -5.6, -4.6)], [J(8.4, -5.6, -7.6), J(9.6, 0, -7.6), J(8.4, 5.6, -7.6), J(1, 5.6, -7), J(1, -5.6, -7)]], { cap: [true, true] });
  // THE JAW, thrust out beyond all of it
  b.loft('jaw', smeared, [
    [J(-2, -8.8, -5.2), J(6, -8.4, -6.4), J(11.0, -4.8, -7.0), J(12.2, 0, -7.2), J(11.0, 4.8, -7.0), J(6, 8.4, -6.4), J(-2, 8.8, -5.2)],
    [J(-3, -9.2, -8.6), J(6, -8.8, -10.0), J(11.6, -5.0, -10.2), J(13.0, 0, -10.2), J(11.6, 5.0, -10.2), J(6, 8.8, -10.0), J(-3, 9.2, -8.6)],
    [J(-3, -6.6, -12.0), J(5, -6.2, -13.6), J(9.6, -3.4, -13.4), J(10.6, 0, -13.4), J(9.6, 3.4, -13.4), J(5, 6.2, -13.6), J(-3, 6.6, -12.0)],
  ], { cap: [false, true], dk: (i, j) => (i === 0 ? 0.05 : -0.05) + (hash(i, j, 24) - 0.5) * 0.06 });
  b.loft('lipl', M.lip, [[J(5, -7.4, -6.3), J(10.4, -4.5, -6.6), J(11.6, 0, -6.9), J(10.4, 4.5, -6.6), J(5, 7.4, -6.3)], [J(5, -6.4, -5.8), J(9.4, -4.0, -6.0), J(10.5, 0, -6.3), J(9.4, 4.0, -6.0), J(5, 6.4, -5.8)]], { open: true });
  for (const [l, z] of [[-2.6, 1.7], [-0.6, 1.2], [1.6, 1.9]] as const) b.loft(`tooth${l}`, M.skull, along([row(J(10.3, l, -6.6), 0.9), row(J(10.6, l, -6.4 + z), 0.4)], h.f, 4, 45), { cap: [true, true] });
  // THE TUSKS: his right one whole, long, up past his cheek; his left broken and capped with iron
  b.loft('tuskR', M.skull, along([row(J(8.8, -5.4, -8.4), 2.0), row(J(11.6, -7.4, -4.8), 1.8), row(J(12.4, -9.2, 0.2), 1.3), row(J(11.0, -9.8, 4.8), 0.3)], h.f, 6), { cap: [true, true] });
  b.loft('tuskL', M.skull, along([row(J(8.8, 5.4, -8.4), 2.1), row(J(11.6, 7.2, -5.0), 1.9), row(J(12.0, 7.9, -3.0), 1.8)], h.f, 6), { cap: [true, true] });
  b.loft('tuskI', M.iron, along([row(J(11.8, 7.6, -3.8), 2.3), row(J(12.3, 8.5, -0.8), 2.1), row(J(12.2, 8.8, 0.2), 1.0)], h.f, 6), { cap: [true, true] });
  return H;
}

/** HIM as a solid, CK times his own lengths. */
export function solidOf(fr: CaFrame): Solid7 {
  const { p, hang } = fr, b = new Solid7(), r = rigOf(p), M = mats(b, fr.stone ?? 0);
  b.fire = EYE;
  const { T } = r, F = r.R([1, 0, 0]), Lf = r.R([0, 1, 0]), Up = r.R([0, 0, 1]);
  const Tr = (u: number, deg: number, out: number): V3 => T(onTrunk(u, deg, out, hang.belly, p.breath));

  // --- HIS LEGS: two stumps, folded at the knee; feet broad as shields ---------------------------------------------------------------------------
  for (const g of r.legs) {
    const n = g.s > 0 ? 'L' : 'R', toe = (g.s > 0 ? p.toeL : p.toeR) * D, a = g.ankle, up: V3 = [0, 0, 1], th = norm(sub(g.knee, g.hipJ)), sh = norm(sub(a, g.knee)), kf = sq([1, g.s * 0.2, 0], th);
    b.loft(`thigh${n}`, M.limb, along([row(at3(g.hipJ, th, -5), 9, 9), row(g.hipJ, 11.4, 11.6), row(at3(g.hipJ, th, 7), 11.4, 11.6), row(at3(g.hipJ, th, 14), 10.2, 10.2), row(at3(g.knee, th, 1.5), 8.2, 9.0)], kf, 10, 18), { cap: [true, true] });
    b.loft(`shin${n}`, M.limb, along([row(at3(g.knee, sh, -4.5), 6, 7), row(at3(g.knee, sh, -1.5), 9.8, 9.6, 0.9), row(at3(g.knee, sh, 1.6), 9.0, 9.3), row(at3(g.knee, sh, 3.2), 10.4, 10.0), row(at3(a, sh, -4.4), 9.4, 9.2), row(at3(a, sh, -2.4), 8.4, 8.4), row(at3(a, sh, -0.6), 9.6, 9.4), row(at3(a, sh, 2.6), 9.4, 9.2)], sq(kf, sh), 10, 18), { cap: [true, true], dk: (i) => (i === 2 || i === 5 ? -0.14 : 0) });
    const f: V3 = [Math.cos(toe), Math.sin(toe), 0], l: V3 = [-f[1], f[0], 0], dn = a[2] - 5, Z = (q: V3): V3 => [q[0], q[1], Math.max(dn + 0.1, q[2])];
    const sec = (x: number, w: number, hh: number): V3[] => [at3(a, f, x, l, -w, up, -4.9), at3(a, f, x, l, -w * 0.94, up, -4.9 + hh * 0.6), at3(a, f, x, l, -w * 0.4, up, -4.9 + hh), at3(a, f, x, l, w * 0.4, up, -4.9 + hh), at3(a, f, x, l, w * 0.94, up, -4.9 + hh * 0.6), at3(a, f, x, l, w, up, -4.9)].map(Z);
    b.loft(`foot${n}`, M.limb, [sec(-9.5, 5, 4.5), sec(-7, 8.0, 7.5), sec(1, 9.0, 8.4), sec(7.5, 10, 6.2), sec(11.5, 10.4, 4.6)], { cap: [true, true] });
    for (const [y, x, w] of [[-6.8, 12.0, 3.4], [0, 13.6, 3.7], [6.9, 11.6, 3.4]] as const) {
      const c = at3(a, f, x, l, y, up, -2.3), o = norm(at3(f, l, y * 0.03));
      b.ball(`toe${n}${y}`, M.limb, c, mul(o, 4.2), mul(l, w), mul(up, 2.7), 4, 7);
      b.loft(`nail${n}${y}`, M.horn, along([row(at3(c, o, 2.8, up, 0.2), 1.9, 1.3), row(at3(c, o, 6.2, up, -1.2), 0.5, 0.4)], l, 5), { cap: [true, true] });
    }
  }

  // --- HIS TRUNK: one great hill from the belt to the hump ---------------------------------------------------------------------------------------
  {
    const N = 22, us = [27, 33, 39, 44, 49, 54.5, 60, 63, 69, 75, 81, 86, 91, 95, 97.5];
    const scar = (q: V3): boolean => false && q[0] > 0;
    void scar;
    const own = b.stuffs[M.hide].paint!, nU = us.length - 1;
    // (his belly: the scar across it, sewn; a hand's print of red over his heart, dragged down by its fingers; three fingers' smears on his back)
    const skin = b.stuff({ ...b.stuffs[M.hide], paint: (u, v, t, q) => {
      const base = own(u, v, t, q);
      if (typeof base !== 'number') return base;
      const x = u * nU, i = Math.min(nU - 1, Math.floor(x)), h = mixn(us[i], us[i + 1], x - i), deg = ((v * 360 + 180) % 360) - 180;
      // (MOSS: grown over the hump and down the bare half of his back, thick above, in islands lower)
      const g = onTrunk(h, deg, 0), c1 = Math.sin(g[0] * 0.31 + g[2] * 0.2) + Math.sin(g[1] * 0.36 - g[2] * 0.27 + 1.3) + Math.sin(g[0] * 0.23 - g[1] * 0.51 + 2) * 0.8 + (hash(Math.floor(g[0] / 1.7), Math.floor(g[1] / 1.7) + 40 * Math.floor(g[2] / 1.7), 31) - 0.5) * 1.5, up = clamp((h - 68) / 24) * (Math.abs(deg) > 66 ? 1 : clamp((h - 90) / 6)) * 2.5 - 2.1;
      if (c1 + up > 0.2) { const m = hash(Math.floor(g[1] / 1.4), Math.floor(g[2] / 1.4) + 30 * Math.floor(g[0] / 1.4), 32); return [M.moss, clamp(t - 1 + (c1 + up < 0.6 ? -1 : m > 0.8 ? 1 : m < 0.24 ? -1 : 0), 0, 4)]; }
      const sy = 51 + deg * 0.13 + 1.2 * Math.sin(deg * 0.12);
      if (deg > -52 && deg < 44) { const e = Math.abs(h - sy); if (e < 0.75) return [M.dark, 1]; if (e < 1.9) return [M.lip, clamp(t + (h > sy ? 1 : 0), 1, 5)]; }
      // the print: a palm and four fingers, the paint thin at its ends
      const hx = (deg - 27) * 0.42, hy = h - 72, rag = hash(Math.floor(hx * 1.6), Math.floor(hy * 1.3), 25);
      if (Math.hypot(hx, hy * 0.9) < 3.9 && rag > 0.12) return [M.red, clamp(t, 1, 5)];
      for (let k = 0; k < 4; k++) { const fx = -3.3 + k * 2.2; if (Math.abs(hx - fx * (1 + (hy - 3) * 0.05)) < 0.85 && hy > 2 && hy < [7.6, 9.2, 8.8, 6.8][k] && rag > 0.1) return [M.red, clamp(t, 1, 5)]; if (Math.abs(hx - fx) < 0.7 && hy < -2.5 && hy > -9 - 5 * hash(k, 3, 25) && rag > 0.25 - hy * 0.02) return [M.red, clamp(t - 1, 1, 4)]; }
      for (let k = 0; k < 3; k++) if (deg < -128 && deg > -176 && Math.abs(deg + 142 + k * 13 + (h - 66) * 0.7) < 3.6 && h > 52 + k * 2 && h < 80 - k && hash(Math.floor(h * 0.8), k, 26) > 0.1) return [M.red, clamp(t, 1, 5)];
      return base;
    } });
    b.loft('trunk', skin, us.map((u, i) => Array.from({ length: N }, (_, j) => Tr(u, (j / N) * 360, i === 6 ? -0.8 : (hash(i, j, 27) - 0.5) * 0.7))), { cap: [true, true], dk: (i, j) => (hash(i >> 1, j >> 1, 28) - 0.5) * 0.05 });
    // (the rope that sews it: short thick stitches, square across)
    for (let k = 0; k < 7; k++) {
      const deg = -46 + k * 14.2, u = 51 + deg * 0.13 + 1.2 * Math.sin(deg * 0.12), a = Tr(u - 2.8, deg - 2, 0.6), c = Tr(u, deg, 1.4), e = Tr(u + 2.8, deg + 2.6, 0.6);
      b.loft(`stitch${k}`, M.rope, along([row(a, 0.7), row(c, 1.05), row(e, 0.7)], Lf, 5), { cap: [true, true] });
    }
    // (the folds of his neck: three heavy rolls round the root of his head)
    for (let k = 0; k < 3; k++) {
      const c = lerp3(T([5, 0, 82]), r.head.c, 0.18 + k * 0.17), ax = norm(sub(r.head.c, T([2, 0, 82]))), x = sq(Up, ax), y = cross(ax, x), R = 14.2 - k * 1.7;
      const O = (d: number, q: number): V3[] => ring(at3(c, ax, d), mul(x, q * 0.9), mul(y, q * 1.08), 12, (_a, j) => 1 + (hash(j, k, 29) - 0.5) * 0.07);
      b.loft(`neck${k}`, M.limb, [O(-3.4, R - 2.4), O(-1.6, R + 0.2), O(1.2, R + 0.2), O(3, R - 3)], { cap: [true, true] });
    }
    // (THE ARROWS: old, broken off short, two with a rag of feather left)
    for (const [u, deg, L, tip] of [[86, 236, 12, 1], [77, 246, 8, 0], [69, 214, 10, 0], [90, 188, 9, 1]] as const) {
      const c = Tr(u, deg, -1), o = norm(at3(norm(sub(Tr(u, deg, 3), c)), [0, 0, 1], 0.5 - 0.06 * (deg % 7), Lf, 0.1 * ((deg % 5) - 2))), e = at3(c, o, L), s = sq([0, 0, 1], o);
      b.loft(`arrow${deg}`, M.wood, along([row(c, 0.75), row(e, 0.7)], s, 4), { cap: [true, true] });
      if (tip) for (const z of [1, -1]) b.quad(`fea${deg}${z}`, M.fur, at3(e, o, -4.6), at3(e, o, -5.6, s, z * 2.4), at3(e, o, -0.8, s, z * 2.7), at3(e, o, 0));
    }
  }

  // --- HIS ARMS: a boulder of a shoulder, the forearm thicker than the arm, folded at the elbow --------------------------------------------------
  for (const S of [1, -1]) {
    const n = S > 0 ? 'L' : 'R', sh = S > 0 ? r.shL : r.shR, el = S > 0 ? r.elL : r.elR, wr = S > 0 ? r.wrL : r.wrR, fi = S > 0 ? r.fistL : r.fistR, a = norm(sub(el, sh)), c = norm(sub(wr, el)), out = sq(mul(Lf, S), a), hinge = norm(cross(a, c), out), fr0 = sq(cross(hinge, c), c);
    const inn = at3(sh, Lf, -S * 12, F, -1, Up, 2);
    limb(b, `arm${n}`, M.limb, [row(inn, 13, 12.5), row(at3(sh, Lf, -S * 3, Up, 2.4), 15, 14.6), row(at3(sh, a, 5.5, out, 1.6), 14.2, 14.0), row(at3(sh, a, 12), 11.8, 11.8), row(at3(el, a, -6), 10.2, 10.4), row(at3(el, a, -2.6), 8.7, 9.0), row(at3(el, a, 1.2), 9.4, 9.4)], F, 11, 0, (i, d) => 1 + 0.06 * Math.sin(d * D * 3 + 0.6) * (i > 0 && i < 5 ? 1 : 0), (i, j) => (i === 5 ? -0.14 : 0) + (hash(1, j, 33) - 0.5) * 0.05);
    limb(b, `fore${n}`, M.limb, [row(at3(el, c, -6.6), 2.6, 2.8), row(at3(el, c, -4.4), 7.4, 7.6), row(at3(el, c, -1.4), 10.2, 10.0), row(at3(el, c, 1.2), 9.4, 9.4), row(at3(el, c, 4.2), 11.8, 11.2), row(at3(el, c, 10), 12.0, 11.2), row(at3(el, c, 16.5), 9.8, 9.2), row(at3(wr, c, 0.6), 7.0, 6.6)], sq(fr0, c), 11, 0, (_i, d) => 1 + 0.06 * Math.sin(d * D * 3 + 2), (i, j) => (i === 2 ? -0.14 : 0) + (hash(1, j, 34) - 0.5) * 0.05, 0.12);
    // (the prison's iron, still on him; the left one's chain broken off after two links)
    b.loft(`cuff${n}`, M.iron, along([row(at3(wr, c, -7.0), 9.0, 8.6), row(at3(wr, c, -7.0), 10.3, 9.9), row(at3(wr, c, -2.0), 9.2, 8.8), row(at3(wr, c, -2.0), 7.6, 7.2)], sq(fr0, c), 11), {});
    if (S < 0) grip(b, 'handR', M.limb, M.horn, fi, r.dir, sub(wr, fi), 2.9, 2.35);
    else if (p.two > 0.5) grip(b, 'handL', M.limb, M.horn, fi, r.dir, sub(wr, fi), 2.8, 2.3);
    else if (fr.meat) {
      const bone = norm(at3(c, [0, 0, 1], 0.6)), ax = sq(at3(F, Lf, -0.5), c);
      grip(b, 'handL', M.limb, M.horn, fi, ax, sub(wr, fi), 1.6, 2.3);
      void bone;
      const e = at3(fi, ax, 13);
      b.loft('bone', M.skull, along([row(at3(fi, ax, -8), 1.6), row(at3(fi, ax, -6), 1.2), row(e, 1.3)], c, 6), { cap: [true, true] });
      b.loft('haunch', M.meat, along([row(at3(fi, ax, 7), 2), row(at3(fi, ax, 10), 5.4, 5), row(at3(fi, ax, 17), 8, 7), row(at3(fi, ax, 23), 6, 5.4), row(at3(fi, ax, 26), 2, 2)], c, 8, 0, (i, d) => 1 + 0.14 * Math.sin(d * D * 2 + i * 2)), { cap: [true, true] });
    } else if (p.open > 0.05) openHand(b, 'handL', M.limb, M.horn, at3(wr, c, 0.4), c, sq(at3(mul(Lf, 0.4), Up, 1, F, -0.5), c), -1, 1 - p.open, 2.15);
    else grip(b, 'handL', M.limb, M.horn, fi, sq(at3([0, 0, 0.8], F, 0.3, Lf, -0.5), c), sub(wr, fi), 1.1, 2.3);
  }

  // --- THE BEAR'S HIDE: from its head on his left shoulder down the left half of his back; a forepaw across his breast -----------------------------
  {
    const NU = 9, NV = 19, wg = (i: number): number => clamp((i - 3) / 5);
    const at = (i: number, j: number, off: number): V3 => {
      const v = j / (NV - 1), rag = (j === 0 ? 1 : j === NV - 1 ? -1 : 0) * 13 * hash(i, 7, 35), deg = mixn(38, 224, v) + rag + (i / (NU - 1)) ** 2 * 16 * (0.55 - v), mid = Math.sin(v * Math.PI), top = mixn(93, 73, v ** 1.35) + 4 * (hash(j, 8, 35) - 0.5), low = mixn(60, 37, Math.sin(Math.min(1, v * 1.25) * Math.PI) ** 0.6 * (v > 0.8 ? 0.6 : 1)) - 13 * hash(j, 1, 35) * (i / (NU - 1)) ** 3 + 5 * (i / (NU - 1)) ** 3, u = mixn(top, low, i / (NU - 1));
      // (over the boulder of his shoulder; off him where it hangs)
      const arm = 8.5 * Math.max(0, Math.cos((deg - 92) * D)) ** 3 * clamp(1 - Math.abs(u - 84) / 14), w = wg(i), fold = (Math.sin(v * 17 + 0.6 + i * 0.12) + 0.6 * Math.sin(v * 29 + 2 - i * 0.2)) * (0.9 + 2.2 * w);
      const q = Tr(Math.max(28, u), deg, 2.4 + off + arm + fold + 3.4 * w), g = add(q, mul(hang.hide, w * w * (0.7 + 0.5 * hash(j, 2, 35))));
      return [g[0], g[1], Math.max(1.5, g[2])];
    };
    b.loft('bear', M.bear, Array.from({ length: NU }, (_, i) => Array.from({ length: NV }, (_q, j) => at(i, j, 0))), { open: true, back: M.pelt, dk: (_i, j) => 0.09 * Math.sin((j / (NV - 1)) * 25 + 1) + (hash(j, 3, 36) - 0.5) * 0.14 });
    // (its mane where it goes round his neck and shoulder: long locks, none like the next, lying down)
    for (let j = 0, v = 0; v < NV - 1.2; j++) {
      const wd = 1.3 + 1.5 * hash(j, 3, 37), q = (i: number, x: number, o: number): V3 => { const c = clamp(x, 0, NV - 1.001), j0 = Math.floor(c); return lerp3(at(i, j0, o), at(i, j0 + 1, o), c - j0); };
      const L = 1.2 + 2.6 * hash(j, 4, 37), i1 = Math.floor(L), x1 = v + wd * (0.2 + 0.7 * hash(j, 5, 37)), e = lerp3(q(i1, x1, 1.4), q(i1 + 1, x1, 1.4), L - i1), m = v + wd / 2;
      b.loft(`mane${j % 5}`, M.bearh, [[q(0, v - 0.2, 0.6), at3(q(0, m, 1.4), Up, 1.2), q(0, v + wd + 0.3, 0.6)], [lerp3(q(0, v, 1), q(1, v, 1), 0.7), lerp3(q(0, m, 3), q(1, m, 3), 0.8), lerp3(q(0, v + wd, 1), q(1, v + wd, 1), 0.7)], [lerp3(e, q(1, v, 1), 0.06), e, lerp3(e, q(1, v + wd, 1), 0.06)]], { open: true, dk: () => (hash(j, 6, 37) - 0.5) * 0.16 });
      v += wd;
    }
    // (locks all over it, standing off it, each its own way)
    for (let k = 0; k < 64; k++) {
      const i = 2 + 5.4 * hash(k, 1, 51), jj = 0.6 + (NV - 2.4) * hash(k, 2, 51), i0 = Math.floor(i), j0 = Math.floor(jj), q = (di: number, dj: number, o: number): V3 => at(Math.min(NU - 1, i0 + di), Math.min(NV - 1, j0 + dj), o), a = q(0, 0, 0.5), c = q(0, 1, 0.5), w = hash(k, 3, 51), e = lerp3(q(1, 0, 2.6), q(1, 1, 2.6), 0.2 + 0.6 * w), tip = at3(e, norm(sub(e, lerp3(a, c, 0.5))), 1.5 + 2.5 * w);
      const a1 = lerp3(a, c, 0.18), c1 = lerp3(a, c, 0.82);
      b.loft(`lock${k}`, M.bear, [[a1, at3(lerp3(a, c, 0.5), norm(sub(q(0, 0, 3), a)), 1.5), c1], [lerp3(a1, tip, 0.94), tip, lerp3(c1, tip, 0.94)]], { open: true, dk: () => (w - 0.5) * 0.18 });
    }
    // (its hind legs hanging, a paw at the end of each)
    for (const [jj, L] of [[6, 13], [13, 10]] as const) {
      const a = at(NU - 2, jj, 1.2), d = norm(at3([-0.15, 0, -1], r.R([-1, 0, 0]), 0.35)), hg = mul(hang.hide, 1.1), p1 = add(at3(a, d, L * 0.6), mul(hg, 0.6)), p2 = add(at3(a, d, L), hg), z = (q: V3): V3 => [q[0], q[1], Math.max(3, q[2])];
      b.loft(`hleg${jj}`, M.bearh, along([row(at3(a, d, -6), 4.6, 1.6), row(a, 4.4, 2), row(z(p1), 3.0, 1.8), row(z(p2), 3.6, 2.3), row(z(at3(p2, d, 3)), 2.2, 1.6)], Lf, 7), { cap: [true, true] });
      for (const w of [-1.8, 0, 1.8]) b.loft(`hclaw${jj}${w}`, M.horn, along([row(z(at3(p2, d, 3.2, Lf, w)), 0.75), row(z(at3(p2, d, 6, Lf, w * 1.2)), 0.15)], Lf, 4), { cap: [true, true] });
    }
    // ITS HEAD, lying forward over the shoulder, its nose down on his arm, its eyes gone
    const hc = T([10, 30, 95]), f = norm(at3(mul(F, 0.86), Lf, 0.42, Up, -0.34)), u = sq(Up, f), l = cross(u, f), K = 1.16, Q = (a: number, y: number, z: number): V3 => at3(hc, f, a * K, l, y * K, u, z * K);
    const R = (a: number, w: number, t: number, d: number, z = 0): V3[] => Array.from({ length: 9 }, (_, j) => { const an = ((j + 0.5) / 9) * Math.PI * 2, s = Math.sin(an), c = Math.cos(an); return Q(a, s * w, z + (c > 0 ? c * t : c * d)); });
    b.loft('bhead', M.bearh, [R(-9, 5, 3, 3), R(-5, 7.6, 5, 4), R(0, 7.8, 5.2, 4), R(4, 5.6, 3.8, 3.4, -0.6), R(6, 3.6, 2.6, 2.6, -1.2), R(11, 3.0, 2.0, 2.2, -1.8), R(12.6, 2.0, 1.3, 1.6, -1.8)], { cap: [true, true] });
    b.ball('bnose', M.dark, Q(12.4, 0, -0.8), mul(f, 1.5), mul(l, 1.9), mul(u, 1.3), 3, 6);
    for (const S of [1, -1]) {
      b.ball(`bear${S}`, M.bearh, Q(-4.6, S * 6.4, 5.2), mul(f, 1.6), mul(l, 2.9), mul(u, 3.0), 3, 6);
      b.ball(`beye${S}`, M.dark, Q(4.4, S * 3.3, 2.0), mul(f, 1.9), mul(l, 1.7), mul(u, 1.35), 3, 6);
      b.loft(`bbrow${S}`, M.bearh, along([row(Q(3.6, S * 1.0, 4.2), 1.0), row(Q(4.0, S * 3.2, 4.3), 1.3), row(Q(2.2, S * 6.2, 3.2), 0.8)], f, 5), { cap: [true, true] });
      for (const a of [7.2, 10.6]) b.loft(`btooth${S}${a}`, M.skull, along([row(Q(a, S * 2.3, -3.2), 0.75), row(Q(a + 0.3, S * 2.5, a > 9 ? -6.6 : -5.2), 0.2)], f, 4), { cap: [true, true] });
    }
    // (ITS FOREPAW: across his breast to under his right arm, held there by a peg of bone)
    const st: readonly (readonly [number, number])[] = [[83, 44], [77, 26], [70, 6], [64, -16], [60, -34]];
    b.loft('bpaw', M.bearh, st.map(([q, dg], i) => { const w = [4.8, 4.0, 3.4, 3.2, 3.8][i]; return [Tr(q + w, dg + w * 0.8, 1.2), Tr(q + w * 0.4, dg, 3.4), Tr(q - w * 0.5, dg, 3.2), Tr(q - w, dg - w * 0.8, 1.0)]; }), { open: true, cap: [false, false] });
    for (let k = 0; k < 4; k++) { const a = Tr(57.6 + k * 1.9, -36.5, 2.6), c = Tr(55.4 + k * 2.1, -43, 2.4); b.loft(`bclaw${k}`, M.horn, along([row(a, 0.95), row(c, 0.2)], Up, 4), { cap: [true, true] }); }
  }

  // --- THE BELT AND THE KILT: a rope thick as a wrist, flaps of hide and fur (art/f9_bosses_sculpt.ts chiefKilt keeps them off his legs) ----------------
  {
    const kl = chiefKilt({ ...CHIEF_STAND, hip: p.hip, lean: p.lean * 0.34, twist: p.twist * 0.3, footL: p.footL, footR: p.footR, breath: p.breath, swing: hang.kilt, fling: hang.fling });
    for (const d of [0, 1]) {
      const cs = kl.belt.filter((_, i) => i % 3 === 0), O = (o: number, z: number): V3[] => cs.map((g) => { const c = add(g.c, [0, 0, 0]); return at3(c, g.n, o, [0, 0, 1], z + (d ? 1.6 : -1.6)); });
      b.loft(`belt${d}`, M.rope, [O(0.4, -1.8), O(3.0, -1.2), O(3.2, 0.8), O(0.8, 1.8)], { dk: (_i, j) => (j % 2 ? -0.1 : 0.06) });
    }
    for (const [j, fl] of kl.flaps.entries()) {
      const m = fl.fur ? M.fur : M.kilt;
      b.loft(`flap${j}`, m, fl.rows, { open: true, back: M.leather, dk: () => (hash(j, 5, 41) - 0.5) * 0.16 });
      for (const [k, h] of fl.hem.entries()) b.tri(`flap${j}`, m, h[0], h[2], h[1], (hash(j, k, 42) - 0.5) * 0.12);
    }
  }

  // --- HIS HEAD, HIS CROWN, HIS CLUB -----------------------------------------------------------------------------------------------------------------
  const H = headSolid(b, M, r, p, hang.cheek);
  crownSolid(b, M, H, r.head);
  clubSolid(b, M, r.fistR, r.dir);
  if (!(fr.stone && fr.stone > 0.6)) b.glows.push({ a: H(10, 4, 1), b: H(10, -4, 1), r: 4.2, k: 0.62 });
  // (its way through the air: torn sheets of dust and fire, two or three tones, gone in frames)
  if (fr.smear && fr.smear.length > 1) {
    // (shards, none like the next: long near the club, crumbs behind; brown dust, and hot only where the roots have just been)
    const s = fr.smear, n = s.length - 1, P = (q: number, z: number): V3 => { const c = clamp(q, 0, n - 0.001), i = Math.floor(c); return lerp3(lerp3(s[i][0], s[i][1], z), lerp3(s[i + 1][0], s[i + 1][1], z), c - i); };
    for (let k = 0; k < 36; k++) {
      const q = n * hash(k, 1, 71) ** 0.62, age = q / n, z = hash(k, 2, 71) ** 0.6, L = n * (0.05 + 0.2 * hash(k, 3, 71)) * (0.35 + age), w = (0.02 + 0.075 * hash(k, 4, 71)) * (0.3 + age * 0.9), a = q - L, e = Math.min(n - 0.01, q + L * 0.5);
      const m = M[age > 0.86 && z > 0.6 ? 'sweep' : 'dust'], tn = clamp(Math.round(1 + age * 3.4 + 1.6 * (hash(k, 5, 71) - 0.4)), 0, 6), o = 0.05 * (hash(k, 6, 71) - 0.5);
      b.tri(`sw${k}`, m, P(a, z + o), P(q, z + w), P(q + L * 0.1, z - w), 0, -1, [tn, 0, tn, 0, tn, 0]);
      b.tri(`sw${k}`, m, P(q, z + w), P(e, z - o * 0.5), P(q + L * 0.1, z - w), 0, -1, [tn, 0, tn, 0, tn, 0]);
    }
  }
  if (fr.spit !== undefined) for (let i = 0; i < 16; i++) {
    const q = fr.spit * (1.5 + hash(i, 1, 73)) - hash(i, 2, 73) * 0.5;
    if (q <= 0 || q >= 1) continue;
    const o = H(14, 0, -5), d = norm(at3(at3(r.head.f, r.head.l, (hash(i, 3, 73) - 0.5) * 1.5), r.head.u, (hash(i, 4, 73) - 0.4) * 1.1)), c = at3(at3(o, d, 46 * q), [0, 0, 1], -26 * q * q), z = (1.2 + hash(i, 5, 73)) * (1 - q * 0.6);
    b.quad(`spit${i}`, M.spit, at3(c, d, z * 2), at3(c, r.head.u, z * 0.6), at3(c, d, -z), at3(c, r.head.u, -z * 0.6));
  }
  // (all of him turned on the floor, and as big as he is)
  const tn = p.turn, G = (q: V3): V3 => mul(tn ? turned(q, [0, 0, 1], tn) : q, CK);
  for (const t of b.tris as unknown as { p: V3[]; n: V3 }[]) { t.p = t.p.map(G); if (tn) t.n = turned(t.n, [0, 0, 1], tn); }
  for (const g of b.glows as unknown as { a: V3; b: V3; r: number }[]) { g.a = G(g.a); g.b = G(g.b); g.r *= CK; }
  return b;
}

/** THE EDGE OF LIGHT along whatever of him stands against the dark, on the light's side; no scrap of it. */
function coldEdge(b: Solid7, dr: Drawn7): void {
  const { w: W, h: H, d } = dr.px, { stuff, tone } = dr, on = new Uint8Array(W * H), seen = new Uint8Array(W * H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x, s = stuff[k];
    if (s >= 0 && b.stuffs[s].ramp === SLATE && tone[k] < 5 && (stuff[k - 1] < 0 || stuff[k - W] < 0)) on[k] = 1;
  }
  for (let k0 = 0; k0 < on.length; k0++) if (on[k0] && !seen[k0]) {
    const own = [k0];
    seen[k0] = 1;
    for (let i = 0; i < own.length; i++) for (const q of [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1]) { const j = own[i] + q; if (on[j] && !seen[j]) { seen[j] = 1; own.push(j); } }
    if (own.length >= 5) for (const k of own) d.set(COLD, k * 4);
  }
}
export interface Shown { px: Px; ax: number; ay: number }
export function paintSolid(b: Solid7, view: PaintView, C = CA_CANVAS, rim = true): Shown {
  const dr = paint7(b, stage(view, C.ax, C.ay, C), [], C.w, C.h, null);
  if (rim) { coldEdge(b, dr); edge(dr.px, ENEMY_RIM); }
  return { px: dr.px, ax: C.ax, ay: C.ay };
}
/** HIM, one moment, from one side. */
export const paintCa = (fr: CaFrame, view: PaintView, C = CA_CANVAS): Shown => paintSolid(solidOf(fr), view, C, !fr.rimless);
