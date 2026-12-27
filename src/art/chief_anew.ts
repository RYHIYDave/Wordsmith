// THE TROLL CHIEFTAIN PAINTED ANEW: floor 9's side boss, the same troll, as a solid of flat pieces under one light (art/anew_solid.ts). How he MOVES is
// art/chief_anew_moves.ts; the bake, tools/chief_anew_bake.ts. In the game behind CHIEF_ANEW (godot/scripts/chief_anew.gd), off.
// WHO HE IS stays, the owner's picks (docs/mockups/f9_side_bosses, art/f9_bosses_sculpt.ts): “A new troll chieftain”; “Huge, crowned in bones” (half again the
// prison trolls' size, war paint, a crown of antlers and skulls, a tree-trunk club bound with iron); his blows, their times and where they land; “his club
// switches hands”: it is in his RIGHT hand from every side; “Keep his size”. His end: moves.ts END.
// WHAT IS NEW: A HILL THAT GOT UP. The hump of his shoulders is his highest point, his head hangs low and heavy before it. A hide like wet slate, thick,
// folding at neck, elbow and knee as an elephant's does; moss and old arrow stumps in his back; a belly with a scar across it sewn with rope; dull red
// paint smeared on with a hand. A whole elk's antlers lashed on with sinew, three skulls before them. A bear's hide over his left shoulder, its own head on
// it. THE CLUB is a young tree torn out, its roots for a head, stones grown into them, two bands of iron round it.
// Lengths are HIS OWN (art/f9_bosses_sculpt.ts): f the way he faces, l to his left, u up, from the floor under him; all of him is made CK times as big at the end.
import { leftOut } from './body_only';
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
const SLATE = ramp7('#2c2656', '#3e4078', '#526c92', '#8095b0', '#afb9c5', '#dcdfd5', '#f0f1e6');
/** Its thin skin: palms, belly's scar, lips. */
const LIP = ramp7('#22122e', '#3c2040', '#5e3450', '#845260', '#aa7a78', '#cea698', '#eed4c0');
/** War paint: dull red, smeared. */
const RED = ramp7('#240c22', '#421228', '#641a2a', '#8a282a', '#aa3e30', '#c6644a', '#e09a78');
/** His belly and breast: the same hide where the light gets at it, warmer. */
const BELLY = ramp7('#2e2652', '#434070', '#5c6888', '#8a97a4', '#b8bfc0', '#dcdfd0', '#f6f4e2');
/** HIS HIDE IS A BURNING HILL OF AUTUMN (the page with the owner's yes, docs/audit/2026-12-23/chieftain-anew/his_fight_drawn.png): leaves in large clumps, each clump
 *  gold, orange or red, all of them violet in the shade. STRAW gold, FLAME orange, CRIMSON red. */
const STRAW = ramp7('#341a40', '#5a2e4a', '#94584a', '#c0864a', '#e3b254', '#f9d67c', '#fff2bc');
const FLAME = ramp7('#34143c', '#5e1e40', '#9a3438', '#cc502e', '#e47a38', '#f49c46', '#fcc264');
const CRIMSON = ramp7('#2e123e', '#501840', '#7c2038', '#a72c36', '#cd4c40', '#e17b40', '#f2a04e');
const EARTH = ramp7('#1a1026', '#2c1a2e', '#452a34', '#62403a', '#835a44', '#a67c58', '#ceaa7c');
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
const EYE = ramp7('#6a2410', '#b0501a', '#ea8a1c', '#ffb428', '#ffd24a', '#ffec90', '#fffce4');
/** What his club tears out of the air: dust with fire at its edge. */
const SWEEP = ramp7('#4a1e3c', '#7c2a4a', '#b83c58', '#e8646a', '#ffa078', '#ffd49a', '#fff4d0');
/** The light on him where he stands against the dark, on the light's side. */
const COLD: RGB = [216, 234, 230];
/** And the sky's, down his shadow side. */
const NIGHT: RGB = [128, 164, 226];

// --- HOW HE STANDS ----------------------------------------------------------------------------------------------------------------------------
/** One moment of him. `hip`: his pelvis from where it stands. `lean`: his chest pitched forward (his hips take a third of it); `twist` to his left, `roll` over to
 * his right. His head: `hu` his face up from the level, `ht` to his left, `hf` thrust further forward, `hr` tipped. Fists as they are over the floor but going with `hip`.
 * `dir`: the club's way from his right fist. `two`: how much his left fist has the club's end too (0, 1). `open`: his left hand open. */
export interface Pose {
  hip: V3; lean: number; twist: number; roll: number; hu: number; ht: number; hf: number; hr: number; jaw: number; breath: number;
  fistR: V3; dir: V3; fistL: V3; two: number; open: number; elR: V3; elL: V3; footL: V3; footR: V3; toeL: number; toeR: number; turn: number;
  /** Head over heels, forward, about the middle of him. */
  flip: number;
}
/** What of him comes after him, on springs (moves.ts): his belly, his cheeks, the hide's tail, the kilt; how fast he whirls. */
export interface Hang { belly: V3; cheek: V3; hide: V3; kilt: V3; fling: number }
export interface CaFrame {
  p: Pose; hang: Hang; t: number;
  /** Where the club was, these last moments: its middle and its end, oldest first. */
  smear?: readonly (readonly [V3, V3])[];
  /** His rage on him, 0 to 1. */
  rage?: number;
  /** No enemy's edge (dying). */
  rimless?: boolean;
  /** What his left hand holds: a haunch of meat (his arrival); `up`: upright on its bone, a great one (his meal). */
  meat?: boolean | 'up';
  /** Another haunch in that hand than the great one (chief_jungle_meat.ts). */
  haunch?: (b: Solid7, meat: number, bone: number, o: V3, ax: V3, q: V3) => void;
  /** His own tree is not in his hands (it stands where he drove it in). */
  bare?: boolean;
  /** Drawn in under his mantle: how far the hill has rolled, how far it is pressed down (chief_anew_things.ts). */
  ball?: { roll: number; squash: number };
  /** HIS END: how far the turf on his back is up on his last breath, 0 to 1. */
  swell?: number;
  /** His eyes shut, 0 to 1. */
  shut?: number;
  /** Sunk into the ground: what of him is under it is not there; how far the earth has heaved up round what went in, 0 to 1. */
  sunk?: number;
  /** His own tree broken in two (his end): the stub in his fist; the rest of it from where his fist would be on it, along itself. `at`: how far from his fist it broke. */
  broke?: { h: V3; d: V3; at: number };
  /** More than him, added in his own lengths before he is turned on the floor (a tree he has torn out). */
  more?: (b: Solid7, M: Mats, r: Rig) => void;
}
export const STILL: Hang = { belly: [0, 0, 0], cheek: [0, 0, 0], hide: [0, 0, 0], kilt: [0, 0, 0], fling: 0 };
/** HIM STANDING: the tree lying on his right shoulder, his fist low on it, his elbow by his ribs, his head a little to the other side; his left arm hanging heavy, bent, open. */
export const STAND: Pose = {
  hip: [0, 0, 0], lean: 10, twist: -4, roll: 1.5, hu: 9, ht: 5, hf: 2, hr: -7, jaw: 0.12, breath: 0,
  fistR: [31, -34, 66], dir: [-0.76, -0.12, 0.64], fistL: [19, 47, 50], two: 0, open: 0.6, elR: [-0.1, -0.35, -1], elL: [-0.7, 0.75, -0.2],
  footL: [7, 20, 5], footR: [-4, -21, 5], toeL: 14, toeR: -20, turn: 0, flip: 0,
};
/** Where a point of him is once he has gone over (`flip`); `way` -1: and back. */
export const flipped = (p: Pose, way = 1): ((q: V3) => V3) => { const c: V3 = [p.hip[0] + 6, p.hip[1], p.hip[2] + 54]; return p.flip % 360 ? (q) => add(c, turned(sub(q, c), [0, 1, 0], way * p.flip)) : (q) => q; };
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
export const row = (p: V3, x: number, y = x, o = 0): Row => ({ p, x, y, o });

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
    b.loft(`${nm}n`, nail, along([row(at3(p, v, -0.6), 1.0 * K ** 0.7), row(at3(p, turned(v, ax, 24), 4.2), 0.15)], n, 4), { cap: [true, true] });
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

export interface Mats { [k: string]: number }
export function mats(b: Solid7): Mats {
  const M: Mats = {}, S = (k: string, s: Stuff): void => { M[k] = b.stuff(s); };
  // THE HIDE: great calm planes, a crease here and there. `u` along a part, `v` round it.
  const creased = (n: number, k: number) => (u: number, v: number, t: number): number => {
    const w = Math.sin(v * 21 + k) * 0.035 + Math.sin(v * 8 + k * 2) * 0.05, x = (u + w) * n, q = x - Math.floor(x), there = hash(Math.floor(x), Math.floor(v * 5), 40 + k) > 0.9;
    // (a crease, dark, its lower lip lit)
    if (there && q < 0.09) return -2;
    if (there && q < 0.2 && t > 1) return 1;
    return 0;
  };
  S('hide', { ramp: SLATE, gain: 1.42, lift: -0.09, gloss: 0.988, shine: 1, whole: 9, paint: creased(7, 1) });
  S('limb', { ramp: SLATE, gain: 1.36, lift: -0.09, gloss: 0.985, shine: 1, whole: 9, paint: creased(8, 2) });
  S('belly', { ramp: BELLY, gain: 1.35, lift: 0.0, gloss: 0.985, shine: 1, whole: 9, least: 1, paint: creased(6, 3) });
  S('grass', { ramp: STRAW, gain: 1.3, lift: -0.09, whole: 5, glows: true });
  S('flame', { ramp: FLAME, gain: 1.3, lift: -0.04, whole: 5, glows: true });
  S('crimson', { ramp: CRIMSON, gain: 1.35, lift: -0.05, whole: 5, glows: true });
  S('sod', { ramp: STRAW, gain: 1.15, lift: -0.2, whole: 6 });
  S('earth', { ramp: EARTH, gain: 1.5, lift: 0.0, paint: (u, v) => (hash(Math.floor(u * 9), Math.floor(v * 40), 81) > 0.78 ? 1 : hash(Math.floor(u * 7), Math.floor(v * 30), 82) < 0.2 ? -1 : 0) });
  S('root', { ramp: EARTH, gain: 1.4, lift: 0.1, bold: 1.4 });
  S('nose', { ramp: SLATE, gain: 0.9, lift: 0.0, whole: 6 });
  S('face', { ramp: SLATE, gain: 1.4, lift: 0.12, least: 1, gloss: 0.95, shine: 1, whole: 3 });
  S('red', { ramp: RED, gain: 1.4, lift: 0.04 });
  S('lip', { ramp: LIP, gain: 1.4, lift: 0.0 });
  const hair = (n: number, k: number) => (u: number, v: number): number => { const h = hash(Math.floor(v * n), Math.floor(u * 7 + 3 * hash(Math.floor(v * n), 2, k)), k); return h > 0.78 ? 1 : h < 0.24 ? -1 : 0; };
  // (A BELT OF BARK: broad strips torn off a trunk, their grain down them)
  S('kilt', { ramp: BARK, gain: 1.6, lift: 0.04, edge: true, paint: (u, v) => { const g = (v * 3 + 0.06 * Math.sin(u * 7 + v * 5) + 9) % 1; return g < 0.12 ? -2 : g < 0.3 ? 1 : g > 0.62 && g < 0.7 && Math.sin(u * 19 + v * 30) > -0.2 ? -1 : 0; } });
  S('horn', { ramp: HORN, gain: 1.55, lift: 0.07, bold: 1.5, least: 1 });
  S('skull', { ramp: SKULL, gain: 1.6, lift: 0.08, least: 1 });
  S('tusk', { ramp: SKULL, gain: 1.6, lift: 0.2, least: 3 });
  S('dark', { ramp: ramp7('#0e0820', '#0e0820', '#150c28', '#1c1230', '#241838', '#2c1e40', '#362648'), takes: 0, bold: 1.3 });
  S('bark', { ramp: BARK, gain: 1.7, lift: 0.02, edge: true, paint: (u, v) => { const g = (v * 9 + 0.6 * Math.sin(u * 17) + 0.3 * Math.sin(u * 41)) % 1, h = hash(Math.floor(v * 9), Math.floor(u * 9), 16); return g < 0.22 ? -2 : g < 0.4 && h > 0.4 ? 1 : 0; } });
  S('wood', { ramp: WOOD, gain: 1.4, lift: 0.06 });
  S('rock', { ramp: ROCK, gain: 1.7, lift: 0.04, gloss: 0.95, shine: 1 });
  S('iron', { ramp: IRON, gain: 1.6, lift: -0.05, gloss: 0.94, shine: 1, paint: (u, v) => (hash(Math.floor(u * 8), Math.floor(v * 16), 17) > 0.86 ? -2 : 0) });
  S('rope', { ramp: ROPE, gain: 1.5, lift: 0.04, bold: 1.3, paint: (u, v) => ((Math.floor(u * 9 + v * 3) % 2) ? 0 : -1) });
  S('leather', { ramp: LEATHER, gain: 1.5, lift: 0.0 });
  S('maw', { ramp: MAW, gain: 1.2, lift: 0.02, takes: 0.4 });
  S('eye', { ramp: EYE, glows: true, takes: 0, bold: 2.6, paint: (u, _v, t) => Math.round(u) - t });
  M.sweep = b.stuff({ ramp: SWEEP, glows: true, takes: 0, paint: (u, _v, t) => Math.round(u) - t });
  M.dust = b.stuff({ ramp: ramp7('#2a1c34', '#46303e', '#684a48', '#8e6a56', '#b28e6e', '#d2b68e', '#f0dcb4'), glows: true, takes: 0, paint: (u, _v, t) => Math.round(u) - t });
  M.meat = b.stuff({ ramp: ramp7('#280c1c', '#4a1424', '#702430', '#98403a', '#bc664c', '#dc986c', '#f6d0a0'), gain: 1.5, lift: 0.02 });
  return M;
}

/** A limb as long slabs: each strip of it down its length has nearly one way of facing, so that it is muscle under a hide and no patchwork. */
/** THE GREAT HAUNCH, as large as a man: from `o` (where it is held) along `ax`, the bitten side toward -(ax x q). Roasted dark, its fat in bands and running down it in
 *  strips that shine in the fire's light; the bone thick, its two knuckles white. */
export function greatHaunch(b: Solid7, meat: number, bone: number, o: V3, ax: V3, q: V3): void {
  const k = 1.75, wd = norm(cross(ax, q)), R = (h: number, side: number, x: number, y = x): Row => row(at3(o, ax, h * k, wd, side * k), x * k, y * k), bite = (d: number): boolean => Math.cos((d - 90) * D) > 0.55;
  b.loft('bone', bone, along([R(-14, 0, 1.4), R(-12.6, 0, 4.4, 3.2), R(-10.6, 0, 3.8, 3), R(-8.6, 0, 1.8), R(17, 0, 2)], q, 8), { cap: [true, true] });
  b.loft('haunch', meat, along([R(12, 0, 2.4), R(13.4, 0, 4.4, 4), R(18, 0, 5.8, 5.2), R(24, -1, 9.8, 8.8), R(31, -2, 13.2, 11.2), R(38, -2, 12.8, 11), R(43, -1, 8.6, 7.4), R(45.4, 0, 2.4, 2)], q, 20, 0, (i, d) => 1 + 0.06 * Math.sin(d * D * 3 + i) - (i > 2 && i < 6 && bite(d) ? 0.32 + 0.06 * Math.sin(d * 0.4 + i * 2) : 0)),
    { cap: [true, true], dk: (i, j) => (i > 2 && i < 6 && bite(j * 18) ? 0.24 : i < 3 ? -0.04 : (hash(i, j, 71) - 0.5) * 0.34) });
  b.loft('fatband', bone, along([R(25.4, -1.3, 11.0, 9.9), R(27.6, -1.6, 12.3, 10.9)], q, 16, 0, (_i, d) => (bite(d) ? 0.6 : 1)), {});
  for (const [a, h0, h1, w] of [[12, 28, 40, 1.5], [150, 28, 39, 1.3], [200, 28, 42, 1.6], [245, 28, 36, 1.2], [285, 28, 41, 1.5], [330, 28, 37, 1.3]] as const) {
    const at = (h: number, r: number): V3 => at3(at3(o, ax, h * k, wd, -2 * k), q, r * k * Math.cos(a * D) * 0.88, wd, r * k * Math.sin(a * D)), out = norm(sub(at(h0, 2), at(h0, 1)));
    b.loft(`fat${a}`, bone, along([{ ...row(at(h0, 12.6), 0.6 * k), y: 0.5 }, { ...row(at((h0 + h1) / 2, 13.3), w * k), y: 1.2 }, { ...row(at(h1, 11.6), 0.5 * k), y: 0.5 }], out, 6), { cap: [true, true] });
  }
}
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
export function clubSolid(b: Solid7, M: Mats, h: V3, d: V3): void {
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

/** THE CROWN: two antlers, an elk's, grown out of his own head. `H`: a point on his head. */
function crownSolid(b: Solid7, M: Mats, H: (f: number, l: number, u: number) => V3, hv: { f: V3; l: V3; u: V3 }): void {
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
  }
}

/** HIS HEAD. */
function headSolid(b: Solid7, M: Mats, r: Rig, p: Pose, cheek: V3, shut = 0): (f: number, l: number, u: number) => V3 {
  const h = r.head, HK = 1.42, H = (f: number, l: number, u: number): V3 => at3(h.c, h.f, f * HK, h.l, l * HK, h.u, u * HK), ck = (q: V3, k: number): V3 => add(q, mul(cheek, k));
  const jw = clamp(p.jaw, 0, 1.1), JP: V3 = [-3, 0, -2.5], J = (f: number, l: number, u: number): V3 => { const a = jw * 34 * D, x = f - JP[0], z = u - JP[2]; return H(JP[0] + x * Math.cos(a) + z * Math.sin(a) - jw * 1.2, l, JP[2] - x * Math.sin(a) + z * Math.cos(a) - jw * 1.6); };
  const face = (f: number, w: number, top: number, bot: number, n = 10): V3[] => Array.from({ length: n }, (_, j) => { const a = ((j + 0.5) / n) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); return H(f, Math.sign(s) * Math.abs(s) ** 0.8 * w, c > 0 ? c ** 0.85 * top : -(Math.abs(c) ** 0.85) * bot); });
  // the skull, long and low; the brow a heavy shelf over the eyes; the cheeks; the muzzle
  // (RED BROWS: war paint laid thick along the ledge over his eyes, both sides, drawn up at its ends)
  const spin = -p.turn, smeared = b.stuff({ ...b.stuffs[M.face], paint: (u, v, t, q0) => {
    const own = b.stuffs[M.face].paint, base = own ? own(u, v, t, q0) : 0;
    if (typeof base !== 'number') return base;
    const q = sub(turned(mul(q0, 1 / CK), [0, 0, 1], spin), h.c), f = dot(q, h.f) / HK, l = Math.abs(dot(q, h.l) / HK), z = dot(q, h.u) / HK;
    if (f > 1 && l > 0.9 && l < 10.8 && z > 3.6 + 0.16 * l && z < 6.3 + 0.16 * l + 0.4 * Math.sin(l * 2.1)) return [M.red, clamp(t, 2, 5)];
    return base;
  } });
  b.loft('skullb', smeared, [face(-10, 4.5, 4.5, 3), face(-7, 8.6, 8.4, 6), face(-1, 10.4, 9.8, 7), face(4.5, 9.8, 8.6, 6), face(7.0, 8.4, 6.6, 4.5)], { cap: [true, true], dk: (i, j) => (hash(i, j, 22) - 0.5) * 0.08 });
  // THE BROW: a ledge of bone from side to side, broken once
  b.loft('brow', smeared, [-10.4, -7.0, -3.0, 0, 3.0, 7.0, 10.4].map((l, i) => { const a = Math.abs(l), f = 10.8 - a * a * 0.04, u = 4.0 + 0.24 * a - (a < 1 ? 0.5 : 0), t = [1.5, 2.3, 2.5, 2.0, 2.4, 2.4, 1.5][i]; return [H(f - 0.2, l, u - t * 0.7), H(f + 0.9, l, u + 0.4), H(f - 1.0, l, u + t), H(f - 5.0, l, u + t * 1.1), H(f - 4.6, l, u - t * 0.7)]; }), { cap: [true, true], dk: (i, j) => (j === 1 ? 0.06 : 0) + (hash(i, j, 23) - 0.5) * 0.1 });
  for (const S of [1, -1]) {
    // (the socket, black and deep under the ledge; the eye in it, gold, the brightest thing on him)
    b.quad(`sock${S}`, M.dark, H(8.4, S * 1.5, 4.0), H(6.6, S * 8.6, 4.4), H(7.4, S * 8.0, -1.4), H(9.0, S * 1.9, -1.2), 0, -1);
    // (dying, the lid comes down over it)
    if (shut > 0.05) b.quad(`lid${S}`, smeared, H(9.0, S * 7.8, 3.6), H(9.9, S * 2.0, 1.8), H(10.0, S * 2.0, 1.8 - 2.9 * shut), H(9.0, S * 7.6, 3.6 - 3.7 * shut), 0, -1);
    if (shut < 0.95) {
      b.quad(`eye${S}`, M.eye, H(9.6, S * 2.2, -0.9), H(8.8, S * 6.7, 0.2), H(8.5, S * 7.5, 3.1), H(9.4, S * 2.8, 1.3), 0, -1, [3, 0, 3, 0]);
      b.quad(`eyec${S}`, M.eye, H(9.9, S * 3.5, -0.2), H(9.6, S * 5.4, 0.3), H(9.5, S * 5.7, 2.1), H(9.8, S * 3.9, 1.4), 0, -1, [5, 0, 5, 0]);
    }
    // (the cheek: a slab that hangs)
    b.loft(`cheek${S}`, smeared, along([row(H(6.4, S * 8.4, -1.0), 1.9, 1.8), row(ck(H(7.0, S * 8.6, -3.8), 0.5), 3.0, 3.2), row(ck(H(5.4, S * 8.8, -7.4), 1), 3.1, 3.6), row(ck(H(3.4, S * 8.2, -10.4), 1), 1.4, 1.6)], h.f, 7), { cap: [true, true] });
    b.loft(`ear${S}`, smeared, [[H(-2, S * 9, 3.6), H(-5, S * 9, 0)], [H(-4.5, S * 14, 5.0), H(-7, S * 13.4, 0)], [H(-8.5, S * 18.0, 3.0), H(-9.5, S * 16.6, 0)], [H(-11.5, S * 19.6, -0.6), H(-11.4, S * 19.2, -1.2)]], { open: true, back: M.lip });
  }
  // THE NOSE: broad, flat, broken; in half tone
  b.loft('nose', M.nose, [[H(9.0, -1.9, 2.6), H(10.0, 0, 2.8), H(9.0, 1.9, 2.6)], [H(9.8, -3.2, -0.8), H(11.8, 0.3, -0.4), H(9.8, 3.2, -0.8)], [H(9.6, -5.0, -3.0), H(12.6, 0.4, -2.6), H(9.6, 5.0, -3.0)], [H(8.6, -4.8, -4.6), H(11.4, 0.2, -4.5), H(8.6, 4.8, -4.6)]], { open: true, dk: (i, j) => (j ? -0.05 : 0.02) });
  for (const S of [1, -1]) b.ball(`nos${S}`, M.dark, H(11.0, S * 2.7, -3.9), mul(h.f, 0.9), mul(h.l, 1.05), mul(h.u, 0.7), 2, 5);
  // (the upper lip and what teeth he has)
  b.loft('muz', smeared, [[H(6, -7.6, -3.6), H(9.8, -4.4, -3.8), H(10.8, 0, -4.0), H(9.8, 4.4, -3.8), H(6, 7.6, -3.6)], [H(5.6, -7.4, -6.4), H(9.6, -4.4, -6.6), H(10.6, 0, -6.2), H(9.6, 4.4, -6.6), H(5.6, 7.4, -6.4)]], { open: true });
  // THE MOUTH behind them, a dark throat
  b.loft('maw', M.maw, [[H(9.0, -5.4, -5.2), H(9.8, 0, -5), H(9.0, 5.4, -5.2), H(2, 5.6, -4.6), H(2, -5.6, -4.6)], [J(8.4, -5.6, -7.6), J(9.6, 0, -7.6), J(8.4, 5.6, -7.6), J(1, 5.6, -7), J(1, -5.6, -7)]], { cap: [true, true] });
  // THE JAW, thrust out beyond all of it
  b.loft('jaw', smeared, [
    [J(-2, -8.8, -5.2), J(7, -9.0, -6.4), J(13.6, -5.4, -7.0), J(15.0, 0, -7.2), J(13.6, 5.4, -7.0), J(7, 9.0, -6.4), J(-2, 8.8, -5.2)],
    [J(-3, -9.2, -8.6), J(7, -9.4, -10.4), J(14.4, -5.6, -10.8), J(16.0, 0, -10.8), J(14.4, 5.6, -10.8), J(7, 9.4, -10.4), J(-3, 9.2, -8.6)],
    [J(-3, -6.6, -12.0), J(6, -6.4, -14.4), J(11.6, -3.6, -14.4), J(12.8, 0, -14.4), J(11.6, 3.6, -14.4), J(6, 6.4, -14.4), J(-3, 6.6, -12.0)],
  ], { cap: [false, true], dk: (i, j) => (i === 0 ? 0.05 : -0.05) + (hash(i, j, 24) - 0.5) * 0.06 });
  b.loft('lipl', M.lip, [[J(6, -8.0, -6.3), J(13.0, -5.0, -6.6), J(14.4, 0, -6.9), J(13.0, 5.0, -6.6), J(6, 8.0, -6.3)], [J(5, -6.6, -5.6), J(11.0, -4.2, -5.8), J(12.0, 0, -6.1), J(11.0, 4.2, -5.8), J(5, 6.6, -5.6)]], { open: true });
  for (const [l, z] of [[-2.6, 1.7], [-0.6, 1.2], [1.6, 1.9]] as const) b.loft(`tooth${l}`, M.skull, along([row(J(13.0, l, -6.6), 1.0), row(J(13.3, l, -6.4 + z), 0.4)], h.f, 4, 45), { cap: [true, true] });
  // THE TUSKS, white: his right one whole, thick as his thumb, up past his nose; his left broken off short, long ago
  b.loft('tuskR', M.tusk, along([row(J(11.0, -6.2, -8.6), 2.7), row(J(14.0, -9.2, -5.4), 2.7), row(J(14.4, -11.8, -1.0), 2.1), row(J(11.6, -13.0, 4.2), 0.3)], h.f, 7), { cap: [true, true] });
  b.loft('tuskL', M.tusk, along([row(J(11.0, 6.2, -8.6), 2.8), row(J(14.0, 9.2, -5.4), 2.8), row(J(14.4, 11.4, -1.6), 2.3), row(J(13.6, 11.9, 0.6), 1.9), row(J(13.9, 12.8, 1.8), 0.4)], h.f, 7), { cap: [true, true] });
  return H;
}

// --- THE LEAVES ----------------------------------------------------------------------------------------------------------------------------------
/** THE CLUMPS his hide is made of, each a mound of leaves of one colour, on a ball (the hill he makes of himself) or on the dome of his back (`domed`). No two of one
 *  colour side by side where it can be helped; most of them gold. `deg`, `k`: where its middle is on his back. */
interface Clump { d: V3; leaf: 'grass' | 'flame' | 'crimson'; deg: number; k: number }
/** A place on his back (`deg` round, `k` down from the crest) as a direction. */
export const domed = (deg: number, k: number): V3 => { const a = 0.1 + k * 1.75; return [Math.cos(deg * D) * Math.sin(a), Math.sin(deg * D) * Math.sin(a), Math.cos(a)]; };
const CLUMPS: Clump[] = ((): Clump[] => {
  const N = 34, o: Clump[] = [];
  for (let i = 0; i < N; i++) {
    const z = 1 - (2 * (i + 0.5)) / N, a = i * 137.508 * D + 0.7 * (hash(i, 1, 210) - 0.5), z1 = clamp(z + 0.1 * (hash(i, 2, 210) - 0.5), -0.99, 0.99), s = Math.sqrt(1 - z1 * z1), d: V3 = [Math.cos(a) * s, Math.sin(a) * s, z1];
    const by = { grass: 0, flame: 0.72, crimson: 1.12 };
    for (const q of o) { const g = Math.acos(clamp(dot(q.d, d), -1, 1)); if (g < 0.95) by[q.leaf] += 1.3 - g; }
    const leaf = (Object.keys(by) as Clump['leaf'][]).reduce((m, k) => (by[k] < by[m] ? k : m));
    o.push({ d, leaf, deg: Math.atan2(d[1], d[0]) / D, k: (Math.acos(z1) - 0.1) / 1.75 });
  }
  return o;
})();
/** The clump a direction is in: which, how high its mound is there (1 its middle, 0 where it meets the next), how dark, and what leaf grows (a few of the next one's among them). */
export function clumpAt(d: V3): { i: number; high: number; dark: number; leaf: (h: number) => string; mid: V3 } {
  let a = -1, i = 0, c = -1, j = 0;
  CLUMPS.forEach((q, n) => { const v = dot(q.d, d) + 0.016 * Math.sin(d[0] * 9 + n * 2.1) + 0.016 * Math.sin(d[1] * 11 + d[2] * 8 + n); if (v > a) { c = a; j = i; a = v; i = n; } else if (v > c) { c = v; j = n; } });
  const in1 = Math.acos(clamp(a, -1, 1)), in2 = Math.acos(clamp(c, -1, 1)), edge1 = clamp((in2 - in1) / 0.34), high = sm(edge1 * 0.75 + 0.25 * clamp(1 - in1 / 0.4));
  return { i, high, dark: edge1 < 0.2 ? -0.3 : edge1 < 0.42 ? -0.1 : 0.05, leaf: (h) => CLUMPS[edge1 < 0.5 && h > 0.86 ? j : i].leaf, mid: CLUMPS[i].d };
}
/** The way a leaf faces the light: its clump's mound more than the hill, so that every clump has a lit side and a violet one. `side`: from the clump's middle to it. */
export const clumpLight = (out: V3, side: V3, c: { high: number }): V3 => norm(at3(out, side, 0.052 * (1.35 - 0.7 * c.high)));
/** A TUFT: three leaves, broad and pointed, one half of each a tone lighter than the other. */
export function leafTuft(b: Solid7, name: string, m: number, p0: V3, way: V3, out: V3, light: V3, L: number, w: number, dk: number, s: number, floor = 0.9): void {
  const sd = norm(cross(way, out)), from = b.tris.length, z = (q: V3): V3 => [q[0], q[1], Math.max(floor, q[2])];
  for (const q of [-1, 1, 0]) {
    const h = hash(s, q + 3, 211), v = norm(at3(way, sd, q * 0.52 + 0.2 * (h - 0.5))), sv = norm(cross(v, out)), l = L * (q ? 0.74 + 0.2 * h : 1), o = at3(p0, sd, q * w * 0.55), up = q ? 0 : 0.7;
    const base = at3(o, out, up), mid = at3(o, v, l * 0.46, out, l * 0.17 + up), tip = z(at3(o, v, l, out, l * 0.06 + up));
    b.tri(name, m, base, z(at3(mid, sv, -w)), tip, dk + 0.07); b.tri(name, m, base, z(at3(mid, sv, w)), tip, dk - 0.07);
  }
  for (const t of (b.tris as unknown as { n: V3 }[]).slice(from)) t.n = light;
}

/** HIM as a solid, CK times his own lengths. */
export function solidOf(fr: CaFrame): Solid7 {
  const { p, hang } = fr, swell = fr.swell ?? 0, b = new Solid7(), r = rigOf(p), M = mats(b);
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
    const own = b.stuffs[M.hide].paint!, nU = us.length - 1;
    // (his belly and breast: the same hide, paler)
    const skin = b.stuff({ ...b.stuffs[M.hide], paint: (u, v, t, q) => {
      const base = own(u, v, t, q);
      if (typeof base !== 'number') return base;
      const x = u * nU, i = Math.min(nU - 1, Math.floor(x)), h = mixn(us[i], us[i + 1], x - i), deg = ((v * 360 + 180) % 360) - 180;
      return Math.abs(deg) < 74 - Math.abs(h - 54) * 0.7 + 5 * Math.sin(h * 0.6 + deg * 0.06) && h > 37 && h < 81 ? [M.belly, clamp(t + (t < 3 ? 1 : 0) + base, 1, 5)] : base;
    } });
    b.loft('trunk', skin, us.map((u, i) => Array.from({ length: N }, (_, j) => Tr(u, (j / N) * 360, i === 6 ? -0.8 : (hash(i, j, 27) - 0.5) * 0.7))), { cap: [true, true], dk: (i, j) => (hash(i >> 1, j >> 1, 28) - 0.5) * 0.05 });
    // (the folds of his neck: three heavy rolls round the root of his head)
    for (let k = 0; k < 3; k++) {
      const c = at3(lerp3(T([5, 0, 80]), r.head.c, 0.16 + k * 0.16), Up, -2.4), ax = norm(sub(r.head.c, T([2, 0, 82]))), x = sq(Up, ax), y = cross(ax, x), R = 13.6 - k * 1.9;
      const O = (d: number, q: number): V3[] => ring(at3(c, ax, d), mul(x, q * 0.9), mul(y, q * 1.08), 12, (_a, j) => 1 + (hash(j, k, 29) - 0.5) * 0.07);
      b.loft(`neck${k}`, M.limb, [O(-3.4, R - 2.4), O(-1.6, R + 0.2), O(1.2, R + 0.2), O(3, R - 3)], { cap: [true, true] });
    }
  }

  // --- HIS ARMS: a boulder of a shoulder, the forearm thicker than the arm, folded at the elbow --------------------------------------------------
  for (const S of [1, -1]) {
    const n = S > 0 ? 'L' : 'R', sh = S > 0 ? r.shL : r.shR, el = S > 0 ? r.elL : r.elR, wr = S > 0 ? r.wrL : r.wrR, fi = S > 0 ? r.fistL : r.fistR, a = norm(sub(el, sh)), c = norm(sub(wr, el)), out = sq(mul(Lf, S), a), hinge = norm(cross(a, c), out), fr0 = sq(cross(hinge, c), c);
    const inn = at3(sh, Lf, -S * 12, F, -1, Up, 2);
    limb(b, `arm${n}`, M.limb, [row(inn, 13, 12.5), row(at3(sh, Lf, -S * 3, Up, 2.4), 15, 14.6), row(at3(sh, a, 5.5, out, 1.6), 14.2, 14.0), row(at3(sh, a, 12), 11.8, 11.8), row(at3(el, a, -6), 10.2, 10.4), row(at3(el, a, -2.6), 8.7, 9.0), row(at3(el, a, 1.2), 9.4, 9.4)], F, 11, 0, (i, d) => 1 + 0.06 * Math.sin(d * D * 3 + 0.6) * (i > 0 && i < 5 ? 1 : 0), (i, j) => (i === 5 ? -0.14 : 0) + (hash(1, j, 33) - 0.5) * 0.05);
    limb(b, `fore${n}`, M.limb, [row(at3(el, c, -6.6), 2.6, 2.8), row(at3(el, c, -4.4), 7.4, 7.6), row(at3(el, c, -1.4), 10.2, 10.0), row(at3(el, c, 1.2), 9.4, 9.4), row(at3(el, c, 4.2), 11.8, 11.2), row(at3(el, c, 10), 12.0, 11.2), row(at3(el, c, 16.5), 9.8, 9.2), row(at3(wr, c, 0.6), 7.0, 6.6)], sq(fr0, c), 11, 0, (_i, d) => 1 + 0.06 * Math.sin(d * D * 3 + 2), (i, j) => (i === 2 ? -0.14 : 0) + (hash(1, j, 34) - 0.5) * 0.05, 0.12);
    // (the folds of his wrist)
    b.loft(`wrist${n}`, M.limb, along([row(at3(wr, c, -6.4), 7.6, 7.2), row(at3(wr, c, -4.6), 9.0, 8.6), row(at3(wr, c, -2.0), 8.6, 8.2), row(at3(wr, c, -0.6), 6.8, 6.4)], sq(fr0, c), 11), { cap: [true, true] });
    if (S < 0) grip(b, 'handR', M.limb, M.horn, fi, r.dir, sub(wr, fi), 2.9, 2.35);
    else if (p.two > 0.5) grip(b, 'handL', M.limb, M.horn, fi, r.dir, sub(wr, fi), 2.8, 2.3);
    else if (fr.meat === 'up') {
      // (held by the bone as one holds a drumstick; roasted dark, the fat on it, a bite out of the side at his mouth; the knuckle white under his fist)
      const ax = norm(at3([0, 0, 1], Lf, -0.8, F, 0.1)), q = sq(F, ax);
      grip(b, 'handL', M.limb, M.horn, fi, ax, sub(wr, fi), 2.4, 2.3);
      (fr.haunch ?? greatHaunch)(b, M.meat, M.skull, fi, ax, q);
    } else if (fr.meat) {
      const bone = norm(at3(c, [0, 0, 1], 0.6)), ax = sq(at3(F, Lf, -0.5), c);
      grip(b, 'handL', M.limb, M.horn, fi, ax, sub(wr, fi), 1.6, 2.3);
      void bone;
      const e = at3(fi, ax, 13);
      b.loft('bone', M.skull, along([row(at3(fi, ax, -8), 1.6), row(at3(fi, ax, -6), 1.2), row(e, 1.3)], c, 6), { cap: [true, true] });
      b.loft('haunch', M.meat, along([row(at3(fi, ax, 7), 2), row(at3(fi, ax, 10), 5.4, 5), row(at3(fi, ax, 17), 8, 7), row(at3(fi, ax, 23), 6, 5.4), row(at3(fi, ax, 26), 2, 2)], c, 8, 0, (i, d) => 1 + 0.14 * Math.sin(d * D * 2 + i * 2)), { cap: [true, true] });
    } else if (p.open > 0.05) openHand(b, 'handL', M.limb, M.horn, at3(wr, c, 0.4), c, sq(at3(mul(Lf, 0.4), Up, 1, F, -0.5), c), -1, 1 - p.open, 2.15);
    else grip(b, 'handL', M.limb, M.horn, fi, sq(at3([0, 0, 0.8], F, 0.3, Lf, -0.5), c), sub(wr, fi), 1.1, 2.3);
  }

  // --- THE HILL: one thick mantle of autumn over his hump and shoulders, down his back to the belt: great clumps of leaves (`clumpAt`), its edge leaves too -----------
  {
    const NU = 11, NV = 30, lowest = (deg: number): number => { const a = Math.abs(((deg + 540) % 360) - 180); return a < 40 ? 89 : a < 100 ? mixn(89, 70, sm((a - 40) / 60)) : mixn(70, 39, sm((a - 100) / 55)); };
    // (it stands in mounds, a clump each; it hangs clear of him lower down, and comes after him)
    const lump = (deg: number, k: number): number => 7.4 * clumpAt(domed(deg, k)).high - 3.2;
    const on = (deg: number, k: number, off: number): V3 => {
      const lo = lowest(deg) - 5 * (hash(Math.round(deg / 12), 1, 83) - 0.35) * k ** 4, u = mixn(97.4, lo, k), a = Math.abs(((deg + 540) % 360) - 180), arm = 16 * Math.max(0, Math.cos((a - 94) * D)) ** 2 * clamp(1 - Math.abs(u - 85) / 24), lu = lump(deg, k);
      const q = Tr(Math.max(29, u), deg, (4.6 + lu + 5.5 * clamp(1 - a / 55)) * sm(k * 5) + off + arm + 3.6 * sm((k - 0.45) / 0.5)), w = clamp((k - 0.35) / 0.65);
      const g = at3(at3(add(q, mul(hang.hide, w * w * 0.62)), Up, (4.5 + off) * (1 - sm(k * 3)) + 0.5 * lu * (1 - sm(k * 3))), [0, 0, 1], 7.5 * swell * (1 - k) ** 0.6 * (0.75 + 0.25 * Math.sin(deg * 0.05 + k * 4)));
      return [g[0], g[1], Math.max(1.6, g[2])];
    };
    const ringOf = (k: number, off: number): V3[] => Array.from({ length: NV }, (_, j) => on((j / NV) * 360, k, off));
    const ks = Array.from({ length: NU }, (_, i) => i / (NU - 1));
    b.loft('sod', M.sod, ks.map((k) => ringOf(k, -1.4 - 1.5 * (1 - sm(k * 1.9)))), { cap: [true, false], dk: (i, j) => (hash(i, j, 84) - 0.5) * 0.12 });
    // (its underside, dark, where it hangs clear of him)
    b.loft('soil', M.earth, [ringOf(0.97, 0.4), ringOf(1, 0.2).map((p0) => at3(p0, [0, 0, 1], -1.5)), ringOf(0.93, -6.5)], { dk: () => -0.2 });
    // (laid in rows, the lowest first, each over the one below it; every leaf goes out from its clump's middle and down the hill, and takes its clump's light)
    const ROWS = 17, RN = 40, mids = CLUMPS.map((c) => on(c.deg, clamp(c.k, 0, 1), 0));
    for (let i = 0; i < ROWS * RN; i++) {
      const ro = Math.floor(i / RN), h1 = hash(i, 2, 87), h2 = hash(i, 3, 87), deg = (((i % RN) + (ro % 2) * 0.5 + 0.7 * (h1 - 0.5)) / RN) * 360, k = clamp(0.03 + (ro / (ROWS - 1)) ** 1.25 * 0.93 + 0.05 * (h2 - 0.5), 0.02, 0.985);
      const c = clumpAt(domed(deg, k)), p0 = on(deg, k, 0.4 + 0.7 * h1), dn = norm(sub(on(deg, Math.min(1, k + 0.05), 0.1), on(deg, Math.max(0, k - 0.02), 0.1))), out = norm(sub(on(deg, k, 4), on(deg, k, 0))), low = k > 0.86;
      const off = sub(p0, mids[c.i]), side = sub(off, mul(out, dot(off, out))), from = norm(side, dn), way = low ? norm(at3(at3(dn, [0, 0, -1], 0.8), from, 0.25)) : norm(at3(at3(at3(mul(dn, 0.5 + 0.5 * k), from, 0.75), F, -0.35 * (1 - k)), out, 0.16 + 0.5 * (1 - sm(k * 3))));
      leafTuft(b, `gr${i % 7}`, M[c.leaf(h1)], p0, way, out, clumpLight(out, side, c), (low ? 7.5 : 9) + 4 * h2, 2.5 + 1.0 * h1, c.dark + (hash(i, 4, 87) - 0.5) * 0.14, i);
    }
    // (leaves hanging from its edge, one here, three there)
    for (let i = 0; i < 40; i++) {
      const deg = 62 + (i / 39) * 236 + 4 * (hash(i, 1, 88) - 0.5), h1 = hash(i, 2, 88), out = norm(sub(on(deg, 0.9, 4), on(deg, 0.9, 0))), p0 = add(at3(on(deg, 1, 1.2), [0, 0, 1], -0.5), mul(hang.hide, 0.2)), c = clumpAt(domed(deg, 1));
      leafTuft(b, `tuft${i % 5}`, M[c.leaf(h1)], p0, norm(at3([0, 0, -1], out, 0.2, Lf, 0.4 * (h1 - 0.5))), out, out, 5.5 + 5 * h1, 2.4 + h1, c.dark - 0.05, i + 900);
    }
  }

  // --- THE BELT AND THE KILT: a rope thick as a wrist, flaps of hide and fur (art/f9_bosses_sculpt.ts chiefKilt keeps them off his legs) ----------------
  {
    const kl = chiefKilt({ ...CHIEF_STAND, hip: p.hip, lean: p.lean * 0.34, twist: p.twist * 0.3, footL: p.footL, footR: p.footR, breath: p.breath, swing: hang.kilt, fling: hang.fling });
    for (const d of [0, 1]) {
      const cs = kl.belt.filter((_, i) => i % 3 === 0), O = (o: number, z: number): V3[] => cs.map((g) => { const c = add(g.c, [0, 0, 0]); return at3(c, g.n, o, [0, 0, 1], z + (d ? 1.6 : -1.6)); });
      b.loft(`belt${d}`, M.rope, [O(0.4, -1.8), O(3.0, -1.2), O(3.2, 0.8), O(0.8, 1.8)], { dk: (_i, j) => (j % 2 ? -0.1 : 0.06) });
    }
    for (const [j, fl] of kl.flaps.entries()) {
      const m = M.kilt;
      b.loft(`flap${j}`, m, fl.rows, { open: true, back: M.leather, dk: () => (hash(j, 5, 41) - 0.5) * 0.16 });
      for (const [k, h] of fl.hem.entries()) b.tri(`flap${j}`, m, h[0], h[2], h[1], (hash(j, k, 42) - 0.5) * 0.12);
    }
  }

  // --- HIS HEAD, HIS CROWN, HIS CLUB -----------------------------------------------------------------------------------------------------------------
  const H = headSolid(b, M, r, p, hang.cheek, fr.shut ?? 0);
  crownSolid(b, M, H, r.head);
  if (fr.broke) {
    const { h, d, at } = fr.broke, T0 = b.tris as unknown as { p: V3[] }[];
    // (each half: the whole tree, and of it only what is on its side of the break; the flesh in splinters at both)
    for (const [q, w, low] of [[r.fistR, r.dir, true], [h, d, false]] as const) {
      const n = T0.length;
      clubSolid(b, M, q, w);
      const own = T0.splice(n).filter((t) => { const a = dot(sub(mul(add(add(t.p[0], t.p[1]), t.p[2]), 1 / 3), q), w); return low ? a < at : a > at; });
      for (const t of own) T0.push(t);
      const x = sq([0.3, 0.8, 0.5], w), y = cross(w, x);
      for (let i = 0; i < 8; i++) { const a = i * 45 * D, k = i % 2 ? 3.2 : 1.2, o = at3(at3(q, w, at + (low ? -4 : 4)), x, Math.cos(a) * k, y, Math.sin(a) * k); b.loft(`spl${low ? 0 : 1}${i}`, M.wood, along([row(o, 1.9), row(at3(o, w, (low ? 1 : -1) * (7 + 8 * hash(i, low ? 1 : 2, 203))), 0.25)], x, 4), { cap: [true, true] }); }
    }
  } else if (!fr.bare) clubSolid(b, M, r.fistR, r.dir);
  fr.more?.(b, M, r);
  if ((fr.shut ?? 0) <= 0.6) b.glows.push({ a: H(10.5, 4.8, 1.4), b: H(10.5, -4.8, 1.4), r: 4.6, k: 0.75 });
  // (its way through the air: torn sheets of dust and fire, two or three tones, gone in frames)
  if (fr.smear && fr.smear.length > 1 && !leftOut()) {
    // (shards, none like the next: long near the club, crumbs behind; brown dust, and hot only where the roots have just been)
    const s = fr.smear, n = s.length - 1, P = (q: number, z: number): V3 => { const c = clamp(q, 0, n - 0.001), i = Math.floor(c); return lerp3(lerp3(s[i][0], s[i][1], z), lerp3(s[i + 1][0], s[i + 1][1], z), c - i); };
    // (THE SHEET the tree itself sweeps, from its bole to its roots, whole behind it and torn to strips further back)
    for (let i = Math.floor(n * 0.4); i < n; i++) for (let j = 0; j < 5; j++) {
      const age = (i + 0.5) / n, z0 = 0.3 + j * 0.14, z1 = z0 + 0.15;
      if (hash(j, 9, 71) > age * 1.5 - 0.35) continue;
      const m = M[age > 0.8 && j > 2 ? 'sweep' : 'dust'], tn = clamp(Math.round(0.6 + age * 2.6 + (j - 2) * 0.55), 0, 6);
      b.tri(`sh${j}`, m, P(i, z0), P(i + 1, z0), P(i + 1, z1), 0, -1, [tn, 0, tn, 0, tn, 0]);
      b.tri(`sh${j}`, m, P(i, z0), P(i + 1, z1), P(i, z1), 0, -1, [tn, 0, tn, 0, tn, 0]);
    }
    for (let k = 0; k < 36; k++) {
      const q = n * hash(k, 1, 71) ** 0.62, age = q / n, z = hash(k, 2, 71) ** 0.6, L = n * (0.05 + 0.2 * hash(k, 3, 71)) * (0.35 + age), w = (0.02 + 0.075 * hash(k, 4, 71)) * (0.3 + age * 0.9), a = q - L, e = Math.min(n - 0.01, q + L * 0.5);
      const m = M[age > 0.86 && z > 0.6 ? 'sweep' : 'dust'], tn = clamp(Math.round(1 + age * 3.4 + 1.6 * (hash(k, 5, 71) - 0.4)), 0, 6), o = 0.05 * (hash(k, 6, 71) - 0.5);
      b.tri(`sw${k}`, m, P(a, z + o), P(q, z + w), P(q + L * 0.1, z - w), 0, -1, [tn, 0, tn, 0, tn, 0]);
      b.tri(`sw${k}`, m, P(q, z + w), P(e, z - o * 0.5), P(q + L * 0.1, z - w), 0, -1, [tn, 0, tn, 0, tn, 0]);
    }
  }
  // (all of him turned on the floor, and as big as he is)
  const tn = p.turn, over = flipped(p), G = (q: V3): V3 => mul(tn ? turned(over(q), [0, 0, 1], tn) : over(q), CK);
  for (const t of b.tris as unknown as { p: V3[]; n: V3 }[]) { t.p = t.p.map(G); if (p.flip % 360) t.n = turned(t.n, [0, 1, 0], p.flip); if (tn) t.n = turned(t.n, [0, 0, 1], tn); }
  if (fr.sunk !== undefined) {
    // (the earth heaved up where his antlers, his fists and his brow went in; and nothing of him drawn under the floor)
    const T0 = b.tris as unknown as { p: V3[]; g: number }[], went = T0.filter((t) => { const z = t.p.map((q) => q[2]); return Math.min(...z) < -1 && Math.max(...z) > 0.5; });
    const at: V3[] = [];
    for (const t of went) { const c = mul(add(add(t.p[0], t.p[1]), t.p[2]), 1 / 3); if (at.every((q) => Math.hypot(q[0] - c[0], q[1] - c[1]) > 9)) at.push([c[0], c[1], 0]); }
    const keep = T0.filter((t) => Math.max(...t.p.map((q) => q[2])) > 0.05).map((t) => { t.p = t.p.map((q) => [q[0], q[1], Math.max(0.05, q[2])] as V3); return t; });
    (b.tris as unknown as unknown[]).length = 0;
    for (const t of keep) (b.tris as unknown as unknown[]).push(t);
    if (fr.sunk > 0.05) at.slice(0, 16).forEach((c, i) => {
      const k = fr.sunk! * (0.7 + 0.6 * hash(i, 1, 201)), a = hash(i, 2, 201) * 6.3, x: V3 = [Math.cos(a), Math.sin(a), 0], y: V3 = [-x[1], x[0], 0];
      b.ball(`heave${i}`, M.earth, [c[0], c[1], 0.4], mul(x, 9.5 * k), mul(y, 7 * k), [0, 0, 5.6 * k], 4, 6);
      for (let q = 0; q < 4; q++) { const o = a + q * 1.7, d: V3 = [Math.cos(o), Math.sin(o), 0], f = at3(c, d, 7 * k), s1 = cross(d, [0, 0, 1]); b.tri(`hgr${i}`, M.grass, at3(f, s1, -2.2), at3(f, s1, 2.2), at3(f, d, 5, [0, 0, 1], 6 * k + 3 * hash(i, q, 202)), 0.05); }
    });
  }
  for (const g of b.glows as unknown as { a: V3; b: V3; r: number }[]) { g.a = G(g.a); g.b = G(g.b); g.r *= CK; }
  return b;
}

/** THE EDGES OF LIGHT where he stands against the dark: along his hide on the light's side; and one cold line down his whole shadow side. No scrap of either. */
function coldEdge(b: Solid7, dr: Drawn7): void {
  const { w: W, h: H, d } = dr.px, { stuff, tone } = dr;
  const line = (is: (k: number, s: number) => boolean, c: RGB, least: number): void => {
    const on = new Uint8Array(W * H), seen = new Uint8Array(W * H);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; if (stuff[k] >= 0 && is(k, stuff[k])) on[k] = 1; }
    for (let k0 = 0; k0 < on.length; k0++) if (on[k0] && !seen[k0]) {
      const own = [k0];
      seen[k0] = 1;
      for (let i = 0; i < own.length; i++) for (const q of [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1]) { const j = own[i] + q; if (on[j] && !seen[j]) { seen[j] = 1; own.push(j); } }
      if (own.length >= least) for (const k of own) d.set(c, k * 4);
    }
  };
  line((k, s) => b.stuffs[s].ramp === SLATE && tone[k] < 5 && (stuff[k - 1] < 0 || stuff[k - W] < 0), COLD, 5);
  line((k, s) => tone[k] < 4 && stuff[k + 1] < 0 && !b.stuffs[s].glows && b.stuffs[s].ramp !== SWEEP, NIGHT, 4);
}
export interface Shown { px: Px; ax: number; ay: number }
export function paintSolid(b: Solid7, view: PaintView, C = CA_CANVAS, rim = true): Shown {
  const dr = paint7(b, stage(view, C.ax, C.ay, C), [], C.w, C.h, null);
  if (rim) { coldEdge(b, dr); edge(dr.px, ENEMY_RIM); }
  return { px: dr.px, ax: C.ax, ay: C.ay };
}
/** HIM, one moment, from one side. */
export const paintCa = (fr: CaFrame, view: PaintView, C = CA_CANVAS): Shown => paintSolid(solidOf(fr), view, C, !fr.rimless);
