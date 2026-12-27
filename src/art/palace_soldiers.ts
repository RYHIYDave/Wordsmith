// THE PALACE'S SOLDIERS ANEW (floors 16 to 19): the Palace Guard in his four looks, the Footman, the Queen's Guard, the Crossbowman, the King's
// Knight. Behind the game's PALACE_GUARDS_ANEW, off (godot/scripts/palace_guards.gd); nothing of the game imports this but its bake and its
// pictures. Built, lit and moved as the palace's small ones are (art/palace_folk.ts, city_folk.ts), on the same bones.
//
// WHO THEY ARE is as it was (art/palace_guard.ts, masque_footmen.ts, queens_guard.ts, keep_crossbowmen.ts, kings_knights.ts: the owner's picks of
// October): what each holds, how high he stands, how he strikes and how he falls. NEW: FIVE BLACK SHAPES that nobody could take for one another,
// and none of them an army there ever was:
//   the Guard      a cape of swan's feathers, broad as a roof over long legs; on his closed helm a swan's neck
//   the Footman    a line: the tray high over his head, a powdered wig under it, the tails of his coat standing off like a beetle's wing cases
//   the Queen's    a looking glass for a face, legs like stilts, splinters for shoulders, a long glass blade out to either side
//   the Crossbowman  a wall with teeth, and over it a flat iron hat and a bow as wide as a door
//   the Knight     shoulders like the eaves of a house, a low crowned helm sunk between them, a sword like a plank
import { D, STILL, TAU, clamp01, dot3, hash, jointsOf, lerp, lerp3, seg } from './desert_kit';
import type { Canvas, Frame, Joints } from './desert_kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { lay, light } from './cult_light';
import type { Lamp, Lit, Stuff } from './cult_light';
import { begin, blaze, skirt } from './cult_anew';
import { DOZES } from './city_moves';
import { REST, enlist, hushOut } from './city_folk';
import type { CityPose, Folk } from './city_folk';
import { PT } from './palace_folk';
import { MARKS, breathOut, drawFace, headSolid } from './hushed_head';
import { Px } from '../engine/px';

export const SOLDIERS = ['partisan', 'sworder', 'drawn', 'bare', 'footman', 'mirror', 'bowman', 'knight', 'knightless'] as const;
export type Soldier = (typeof SOLDIERS)[number];
export const isGuard = (w: Soldier): boolean => w === 'partisan' || w === 'sworder' || w === 'drawn' || w === 'bare';
export const isKnight = (w: Soldier): boolean => w === 'knight' || w === 'knightless';
export const sidesOfSoldier = (w: Soldier): readonly number[] => (isKnight(w) ? [45, 135, 0, -45, -90, 225, 180, 90] : [45, 135, -45, 225]);
export const SOL_CANVAS: Canvas = { w: 420, h: 330, ax: 210, ay: 200 };
export const KN_CANVAS: Canvas = { w: 640, h: 520, ax: 320, ay: 300 };
export const canvasOfSoldier = (w: Soldier): Canvas => (isKnight(w) ? KN_CANVAS : SOL_CANVAS);

/** THE STUFFS: seven tones, dark to light, muted, the dark going to violet and indigo. */
export const GT = {
  wine: ['#180826', '#2e0e30', '#4a163a', '#702642', '#93394e', '#b45f6c', '#d8a0a4'],
  plumc: ['#120a28', '#261440', '#422358', '#64406e', '#8a6488', '#b290a4', '#dcc4c8'],
  slate: ['#0c0e26', '#1a2040', '#2e3858', '#4c5870', '#74808c', '#a4acac', '#d8dace'],
  feather: ['#1c1a3a', '#38365a', '#5e5c7c', '#8c8a9e', '#b8b4ba', '#dcd6cc', '#f8f2e2'],
  steel: ['#0e0e28', '#1e213e', '#383e5e', '#606884', '#929ab0', '#c4cad4', '#f2f4f0'],
  old: ['#0d0c24', '#1a1c3a', '#30344e', '#50566e', '#787e90', '#a8acb2', '#dedcd2'],
  gold: ['#1e1028', '#40243a', '#6c4438', '#9e7240', '#c49a54', '#e0c27c', '#f8eab4'],
  royal: ['#0a0a28', '#141a42', '#222e60', '#364a80', '#566ea0', '#8a9ebe', '#c4cede'],
  coat: ['#0b0819', '#171329', '#272142', '#3d355a', '#5b5176', '#857b9a', '#b9b1c2'],
  bottle: ['#080c20', '#101c34', '#1a3040', '#2c4a4c', '#4c6c5c', '#7e967a', '#b8c4a0'],
  hose: ['#1a1636', '#363056', '#5a5478', '#88829c', '#b6b0bc', '#dcd6d4', '#f6f2ea'],
  mirror: ['#15143c', '#2b2c5e', '#50538a', '#8386b2', '#b7b9d6', '#e3e4f0', '#fffffe'],
  violet: ['#140a28', '#26123e', '#402256', '#5e3a74', '#805c92', '#a88ab4', '#dccce0'],
  glass: ['#1f1c46', '#3a3a72', '#64679e', '#9a9dc6', '#c8cae4', '#edeefc', '#fffeff'],
  jack: ['#1d1337', '#39294a', '#5e475a', '#8a6d62', '#b4977a', '#d6c09c', '#f2e6ca'],
  wood: PT.brown,
  leather: PT.leather,
  boot: ['#0c0a22', '#151230', '#231f46', '#393460', '#5a5480', '#928cae', '#d8d4e4'],
  face: PT.face,
  black: PT.black,
  /** (THE MASK of the Prince's people, and his gloves: porcelain of a pale grey violet, never white, its shade never dark) */
  porcelain: ['#8a83a4', '#968fae', '#a39cb8', '#b0aac2', '#bdb8cb', '#cac6d4', '#d8d5de'],
  /** (the Footman's powdered wig) */
  wig: ['#4c4668', '#706a88', '#9a95a9', '#bfbac4', '#dad6d8', '#edeae6', '#f8f6f1'],
  /** (his hair: violet black) */
  night: ['#0e0a1e', '#17112c', '#221a3c', '#30264e', '#433764', '#5c4e80', '#7e70a0'],
  /** (the bow that ties it) */
  bowgrey: ['#343248', '#434158', '#54526a', '#66647a', '#78768a', '#8a8898', '#9a98a6'],
  /** (the Crossbowman's face, bound in linen to the eyes) */
  bound: ['#7d7694', '#948da6', '#aaa3b4', '#bfb9c0', '#d3cdca', '#e5dfd4', '#f6f1e4'],
  wax: ['#2e2248', '#5a4a66', '#8e7a84', '#c0ac9c', '#e4d4b8', '#f8eed4', '#fffff8'],
  fire: ['#a83018', '#d85a1c', '#f08a2c', '#fab448', '#ffd878', '#fff2b8', '#fffff0'],
} as const;
export type GTone = keyof typeof GT;
/** Their clothes in other colours (their list of colours only is another): three of each. */
export const SOL_COLOURS: Record<Soldier, readonly Partial<Record<GTone, GTone>>[]> = (() => {
  const g = [{}, { wine: 'plumc', leather: 'wood' }, { wine: 'slate' }] as const;
  const k = [{}, { royal: 'slate' }, { royal: 'plumc', gold: 'jack' }] as const;
  return { partisan: g, sworder: g, drawn: g, bare: g, footman: [{}, { coat: 'bottle' }, { coat: 'plumc', wine: 'slate' }], mirror: [{}, { violet: 'coat' }, { violet: 'royal' }], bowman: [{}, { royal: 'slate', jack: 'hose' }, { royal: 'plumc', leather: 'wood' }], knight: k, knightless: k };
})();

/** What a pose of theirs has more than the city's. */
export interface SolPose extends CityPose {
  /** The left hand's own tool (the Queen's Guard's second blade; the knight's banner staff): the way it goes up out of the fist. */
  left: V3;
  lflat: V3;
  /** Both hands on it (0 to 1), the left `apart` behind the right (before it, if less than nothing). */
  both: number;
  apart: number;
  /** What he holds let go of: 1, lying or falling at `at`, its way `aw`, its flat `af`. */
  loose: number;
  at: V3;
  aw: V3;
  af: V3;
  /** The second thing let go of, the same way (the shield, the second blade). */
  loose2: number;
  at2: V3;
  aw2: V3;
  af2: V3;
  /** Nothing in the right hand (1). */
  none: number;
  /** THE SHIELD's face looks this way, off his left arm. */
  shield: V3;
  /** THE TRAY: 0 not here, 1 its middle `trayC` off his left fist, 2 its middle there on the floor's own lengths; its face looks `trayN`. */
  tray: number;
  trayC: V3;
  trayN: V3;
  /** The candles: 0 out, 1 burning. */
  burn: number;
  /** THE GLASS he steps through, at his left: 0 none, 1 open; how far he is into it. Cracked (0 to 1); burst (0 to 1). */
  gate: number;
  into: number;
  crack: number;
  burst: number;
  /** THE WALL HE STANDS BEHIND: 1 its foot at `pav`, leaning back `pavLean` degrees; 2 on his back. */
  wall: number;
  pav: V3;
  pavLean: number;
  /** THE CROSSBOW: drawn (0 to 1), a bolt on it, held by its fore end in the left hand (1). */
  span: number;
  bolt: number;
  fore: number;
  crank: number;
  /** THE BANNER: 1 furled on his back, 2 in his left hand; how far unfurled. */
  ban: number;
  furl: number;
}
const MORE: Omit<SolPose, keyof CityPose> = {
  left: [0, 0, 1], lflat: [0, 1, 0], both: 0, apart: 9, loose: 0, at: [0, 0, 1], aw: [1, 0, 0], af: [0, 1, 0], loose2: 0, at2: [0, 0, 1], aw2: [1, 0, 0], af2: [0, 0, 1], none: 0,
  shield: [0.8, 0.6, 0], tray: 0, trayC: [0, 0, 7.6], trayN: [0, 0, 1], burn: 1, gate: 0, into: 0, crack: 0, burst: 0, wall: 0, pav: [23, 1, 0], pavLean: 7, span: 0, bolt: 0, fore: 0, crank: 0, ban: 0, furl: 0,
};

interface Body { size: number; wide: number; deep: number; limb: number; head: number; hand: number }
export const BODY: Record<Soldier, Body> = (() => {
  const g: Body = { size: 1.12, wide: 1.2, deep: 1.05, limb: 1.05, head: 0.92, hand: 1.05 };
  const k: Body = { size: 1.97, wide: 1.7, deep: 1.4, limb: 1.34, head: 0.8, hand: 1.24 };
  return { partisan: g, sworder: g, drawn: g, bare: g, footman: { size: 1.06, wide: 0.84, deep: 0.84, limb: 0.82, head: 0.92, hand: 0.95 }, mirror: { size: 1.13, wide: 0.92, deep: 0.8, limb: 0.74, head: 0.9, hand: 0.9 }, bowman: { size: 1.0, wide: 1.34, deep: 1.25, limb: 1.2, head: 0.96, hand: 1.1 }, knight: k, knightless: k };
})();
const FRAMES: Record<Soldier, Frame> = (() => {
  const g: Frame = { hipU: 30, hipOut: 3.7, thigh: 15.4, shin: 14.6, waist: [0, 0, 33], shoulder: [0, 8.6, 46], neck: [0.8, 0, 48.6], armUp: 12, armFore: 11.6 };
  const k: Frame = { hipU: 26.5, hipOut: 5.4, thigh: 13.6, shin: 12.9, waist: [0, 0, 29.5], shoulder: [0, 13.2, 44.6], neck: [2.4, 0, 45.6], armUp: 13.2, armFore: 12.6 };
  return {
    partisan: g, sworder: g, drawn: g, bare: g,
    footman: { hipU: 30, hipOut: 2.7, thigh: 15.4, shin: 14.6, waist: [0, 0, 33], shoulder: [0, 6, 46], neck: [0.5, 0, 48.4], armUp: 12, armFore: 11.6 },
    mirror: { hipU: 35, hipOut: 3, thigh: 18, shin: 17, waist: [0, 0, 37.6], shoulder: [0, 6.8, 51], neck: [0.6, 0, 53.6], armUp: 14, armFore: 13.6 },
    bowman: { hipU: 26, hipOut: 4, thigh: 13.4, shin: 12.6, waist: [0, 0, 29], shoulder: [0, 9, 42.4], neck: [1.6, 0, 44.4], armUp: 11.4, armFore: 11 },
    knight: k, knightless: k,
  };
})();
export const frameOfSoldier = (w: Soldier): Frame => FRAMES[w];
/** Their arms' lengths, from the fist: the partisan's butt, neck and point; the guard's sword; the glass blade; the great sword; the staff. */
export const PIKE = { butt: 34, neck: 30, tip: 47 } as const;
export const SWORD = { butt: 4, tip: 37 } as const;
export const SHARD = { butt: 5, tip: 41 } as const;
export const PLANK = { butt: 15, tip: 47 } as const;
export const STAFF = { butt: 26, tip: 44 } as const;

const SREST: Record<Soldier, SolPose> = (() => {
  const base: SolPose = { ...REST.porter, ...MORE, hip: [0, 0, -0.8], hips: [0, 0, 0], chest: [2, 0, 0], head: [-2, 0, 0], openR: 0, openL: 0, gag: 1, trail: [-1, 0, 0] };
  const drawn: SolPose = { ...base, hips: [2, 0, -16], chest: [4, 0, -10], head: [-4, 0, 24], footR: [-6, -5, 2.2], footL: [7, 5, 2.2], handR: [13, -14, 33], handL: [8, 15, 34], elbowR: [-0.7, -0.8, -0.3], elbowL: [-0.6, 0.9, -0.4], openL: 0.4, tool: norm([0.55, -0.1, 1]), flat: [0.2, 1, 0] };
  const knight: SolPose = { ...base, hip: [0, 0, -1.6], hips: [4, 0, 0], chest: [10, 0, 0], head: [-8, 0, 0], footR: [-2, -8.4, 2.4], footL: [3, 8.4, 2.4], handR: [17, -13, 27], handL: [13, 16, 24], elbowR: [-0.5, -1, -0.2], elbowL: [-0.6, 1, 0.1], tool: norm([-0.42, -0.2, 1]), flat: [0.25, 1, 0], apart: 8 };
  return {
    // (at his post: the partisan stood at his side, its whole length up)
    partisan: { ...base, footR: [-3, -5, 2.2], footL: [4, 5, 2.2], handR: [9, -16, 35], handL: [8, 14, 31], elbowR: [-0.8, -0.8, -0.2], elbowL: [-0.8, 0.8, 0.1], tool: norm([0, -0.06, 1]), flat: [0.5, 1, 0], openL: 0.2 },
    sworder: { ...drawn, handL: [14, 12, 33], shield: norm([0.9, 0.42, 0]) },
    bare: { ...drawn, handL: [14, 12, 33], shield: norm([0.9, 0.42, 0]) },
    drawn,
    // (a line: heels together, the tray on the flat of a hand as high as it goes, the lights before him)
    footman: { ...base, hip: [0, 0, 0], hips: [0, 0, 0], chest: [-3, 0, 0], head: [2, 0, 0], footR: [-1, -3, 2.2], footL: [1.4, 3, 2.2], handR: [7, -21, 34], handL: [1, 14, 66], elbowR: [-0.7, -0.6, -0.5], elbowL: [0.2, 1, 0], openL: 1, tool: norm([0, -0.3, 1]), flat: [0.2, 1, 0], tray: 1 },
    // (on her guard: knees out, the blades low and wide, one to each side)
    mirror: { ...base, hip: [0, 0, -2.6], hips: [2, 0, -8], chest: [6, 0, -4], head: [-6, 0, 10], footR: [-6, -7, 2.2], footL: [7, 7, 2.2], handR: [9, -18, 37], handL: [12, 17, 38], elbowR: [-0.4, -1, 0.2], elbowL: [-0.4, 1, 0.2], tool: norm([0.55, -0.72, -0.44]), flat: [0, 0.4, 1], left: norm([0.55, 0.72, -0.44]), lflat: [0, -0.4, 1] },
    // (behind his wall, the bow held up beside his head, its arms spread over the wall like a stag's; a thumb in his belt)
    bowman: { ...base, hip: [0, 0, -2], hips: [4, 0, 0], chest: [8, 0, 0], head: [-10, 0, 0], footR: [-5, -6, 2.2], footL: [4, 6, 2.2], handR: [3, -17, 47], handL: [9, 12, 28], elbowR: [-0.5, -0.9, -0.5], elbowL: [-0.6, 1, 0], tool: norm([-0.04, -0.1, 1]), flat: [1, 0, 0.04], wall: 1 },
    knight: { ...knight, ban: 1 }, knightless: knight,
  };
})();
for (const w of SOLDIERS) enlist(w, FRAMES[w], SREST[w]);
export const restOfSoldier = (w: Soldier): SolPose => SREST[w];
{
  const nod = { eyes: 0, hush: 0 };
  const Z = DOZES as Record<string, Partial<SolPose>>;
  Z.partisan = { ...nod, hip: [2, 0, -2.4], hips: [6, 0, 0], chest: [22, -3, -6], head: [26, -4, -4], handR: [17, -6, 34], handL: [16, -1, 41], tool: norm([-0.06, 0.04, 1]) };
  Z.sworder = Z.bare = { ...nod, hip: [1, 0, -2.4], hips: [6, 0, 0], chest: [22, 0, 0], head: [28, 0, 0], handR: [15, -8, 32], handL: [15, 7, 30], tool: norm([0.1, -0.1, -1]), shield: [1, 0.1, 0] };
  Z.drawn = { ...nod, hip: [1, 0, -2.4], hips: [6, 0, 0], chest: [22, 0, 0], head: [28, 0, 0], handR: [15, -3, 33], handL: [14, 3, 32], tool: norm([0.1, 0, -1]) };
  Z.footman = { ...nod, chest: [4, 0, 0], head: [30, 0, 8], handR: [8, -20, 30], handL: [6, 12, 60] };
  Z.mirror = { ...nod, hip: [0, 0, -0.6], hips: [2, 0, 0], chest: [10, 0, 0], head: [24, 0, 0], footR: [-1, -4, 2.2], footL: [2, 4, 2.2], handR: [13, -8, 40], handL: [13.6, 8, 41], tool: norm([0.12, 0.16, -1]), flat: [1, 0, 0], left: norm([0.12, -0.16, -1]), lflat: [1, 0, 0] };
  Z.bowman = { ...nod, hip: [2, 0, -2.4], hips: [6, 0, 0], chest: [10, 0, 0], head: [16, 0, 10], handR: [8, -15, 38], handL: [13, 9, 32] };
  Z.knight = Z.knightless = { ...nod, hip: [1, 0, -3], hips: [8, 0, 0], chest: [20, 0, 0], head: [22, 0, 0], handR: [21, -1.4, 30], handL: [17, 1.6, 36], tool: norm([0.62, 0, -0.62]), flat: [0, 1, 0], both: 1 };
}

type G = ReturnType<typeof begin>['fig'];
/** THE PALACE'S MARK: a wing of three broad feathers from one root. `at(across, up)` a point of what it is painted on. */
function mark(g: G, m: number, piece: string, at: (o: number, u: number) => V3, k: number): void {
  for (const [deg, L] of [[82, 1], [48, 1.08], [14, 0.96]] as const) {
    const c = Math.cos(deg * D), s = Math.sin(deg * D), p = (a: number, b: number): V3 => at(k * (-4.4 + a * c - b * s), k * (-4 + a * s + b * c));
    g.tri(m, piece + deg, p(0, 0), p(6.4 * L, 1.7), p(6.4 * L, -1.7), 0.42, 0.1); g.tri(m, piece + deg, p(6.4 * L, 1.7), p(6.4 * L, -1.7), p(9.6 * L, 0), 0.42, 0.1);
  }
}
interface Way3 { d: V3; s: V3; n: V3; at: (a: number, b?: number, c?: number) => V3 }
/** A thing's own three ways: along it, across its flat, out of its flat; nothing of it under the floor. */
const waysOf = (f: V3, way: V3, flat: V3): Way3 => {
  const d = norm(way);
  let s = norm(sub(flat, mul(d, dot3(flat, d))), [0, 0, 0]);
  if (Math.hypot(...s) < 0.5) s = norm(cross(d, [0.3, 0.2, 1]), [0, 1, 0]);
  const n = cross(d, s);
  return { d, s, n, at: (a, b = 0, c = 0) => { const q = add(add(add(f, mul(d, a)), mul(s, b)), mul(n, c)); return [q[0], q[1], Math.max(0.7, q[2])]; } };
};
const quad = (g: G, m: number, piece: string, a: V3, b: V3, c: V3, d: V3, t: number): void => { g.tri(m, piece, a, b, c, t, 0.2); g.tri(m, piece, a, c, d, t, 0.2); };
/** A flat blade of two planes, along points [along, half width]; a ground edge down either side. */
const blade = (g: G, W: Way3, m: number, edge: number, piece: string, P: readonly (readonly [number, number])[], t = 0.55): void => {
  for (let i = 0; i + 1 < P.length; i++) {
    const [a, w] = P[i], [b, v] = P[i + 1];
    for (const s of [1, -1]) {
      if (v > 0.05) quad(g, s > 0 ? m : m, piece, W.at(a, 0, 0.5), W.at(a, w * s), W.at(b, v * s), W.at(b, 0, 0.5), t); else g.tri(m, piece, W.at(a, 0, 0.5), W.at(a, w * s), W.at(b, 0), t, 0.2);
      if (edge >= 0) g.cone(edge, piece + 'e', W.at(a, w * s), W.at(b, v * s), 0.5, 0.42, 0);
    }
  }
};
interface Mats { wood: number; steel: number; edge: number; gold: number; leather: number; cloth: number }
export function pike(g: G, m: Mats, f: V3, way: V3, flat: V3, trail: V3 = [0, 0, 0]): void {
  const W = waysOf(f, way, flat);
  g.cone(m.wood, 'haft', W.at(-PIKE.butt), W.at(PIKE.neck - 8), 1.15, 1.05, 0.2);
  g.cone(m.steel, 'haft2', W.at(PIKE.neck - 9), W.at(PIKE.neck), 1.35, 1.5, 0.2);
  g.cone(m.steel, 'butt', W.at(-PIKE.butt - 1.6), W.at(-PIKE.butt + 3), 0.7, 1.3, 0.2);
  // (the blade a swan's wing's breadth: a broad leaf, two flukes curled down at its foot like feathers)
  blade(g, W, m.steel, m.edge, 'head', [[PIKE.neck - 1, 1.6], [PIKE.neck + 3, 4.6], [PIKE.neck + 8, 4.2], [PIKE.tip, 0]]);
  for (const s of [1, -1]) { g.tri(m.steel, 'fluke', W.at(PIKE.neck - 1, s * 0.8), W.at(PIKE.neck + 3, s * 1), W.at(PIKE.neck + 3.4, s * 7.8), 0.6, 0.2); g.tri(m.steel, 'fluke', W.at(PIKE.neck + 1, s * 5.4), W.at(PIKE.neck + 3.4, s * 7.8), W.at(PIKE.neck - 3.4, s * 8), 0.6, 0.2); }
  const k = W.at(PIKE.neck - 3);
  for (const a of [0.4, 2.6, 4.6]) g.tri(m.cloth, 'tassel', add(k, [Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0.8]), add(k, [Math.cos(a + 1) * 1.6, Math.sin(a + 1) * 1.6, 0.4]), [k[0] + Math.cos(a) * 2.6 + trail[0] * 0.5, k[1] + Math.sin(a) * 2.6 + trail[1] * 0.5, Math.max(0.8, k[2] - 8)], 0.6, 0.3);
}
export function javelin(g: G, m: Mats, f: V3, way: V3, flat: V3): void {
  const W = waysOf(f, way, flat);
  g.cone(m.wood, 'jhaft', W.at(-26), W.at(24), 0.95, 0.95, 0.2);
  blade(g, W, m.steel, m.edge, 'jhead', [[23, 1.2], [27, 2.7], [36, 0]], 0.5);
  for (const s of [1, -1]) g.tri(m.cloth, 'jfin', W.at(-26, s * 0.4), W.at(-15, s * 0.6), W.at(-26, s * 4), 0.5, 0.2);
}
function sword(g: G, m: Mats, f: V3, way: V3, flat: V3): void {
  const W = waysOf(f, way, flat);
  g.cone(m.leather, 'grip', W.at(-SWORD.butt), W.at(3.4), 1.0, 1.0, 0.2);
  g.ellOn(m.gold, 'pommel', W.at(-SWORD.butt - 1), mul(W.d, 1.6), mul(W.s, 1.7), mul(W.n, 1.5), 0.2);
  // (its cross two short wings)
  for (const s of [1, -1]) g.tri(m.gold, 'cross', W.at(2.6), W.at(5.2), W.at(6.4, s * 6.6), 0.8, 0.3);
  blade(g, W, m.steel, m.edge, 'blade', [[4.6, 2.5], [24, 2.8], [31, 2.5], [SWORD.tip, 0]]);
}
/** THE GUARD'S SHIELD: a wing of steel feathers, folded; its bend his shoulder's height, its longest feather his shin's. */
function wingShield(g: G, m: { feather: number; steel: number; gold: number; wood: number }, c: V3, face: V3, up0: V3): void {
  const n = norm(face), up = norm(sub(up0, mul(n, dot3(up0, n)))), s = cross(up, n);
  const P = (u: number, o: number, d = 0): V3 => { const q = add(add(add(c, mul(up, u)), mul(s, o)), mul(n, d)); return [q[0], q[1], Math.max(0.8, q[2])]; };
  // (boards behind; three rows of feathers; the wing's bend, a thick curved rim of gold)
  quad(g, m.wood, 'boards', P(14, -7, -0.8), P(14, 7, -0.8), P(-8, 7.4, -0.8), P(-16, -5, -0.8), 0.8);
  const row = (u0: number, L: number, k: number, d: number, mm: number): void => { for (let i = 0; i < k; i++) { const q = i / (k - 1), o = lerp(-7.6, 7.4, q), l = L * lerp(1.0, 0.56, q * q); const a = 0.16 - 0.1 * q; const w = 15.6 / k; quad(g, mm, `fe${u0}${i % 2}`, P(u0, o - w * 0.55, d), P(u0, o + w * 0.55, d), P(u0 - l * 0.7, o + w * 0.5 - l * a * 0.7, d + 0.3), P(u0 - l, o - l * a - w * 0.1, d), 0.55); } };
  row(4, 26, 5, 0.3, m.steel); row(10, 16, 5, 1.0, m.feather); row(15.4, 10, 6, 1.6, m.steel);
  const rim: [number, number][] = [[2, -9.2], [11, -8.8], [17, -5], [18.6, 1], [15.4, 6.8], [8, 8.8]];
  g.rod(m.gold, 'bend', rim.map(([u, o]) => P(u, o, 1.2)), [0.9, 1.4, 1.8, 1.8, 1.4, 0.9], 0.5);
}
function tray(g: G, m: { steel: number; edge: number }, c: V3, nn: V3): void {
  const n = norm(nn), x = norm(cross(n, [0.31, 0.9, 0.2]), [1, 0, 0]), y = cross(n, x);
  const c1: V3 = [c[0], c[1], Math.max(0.9, c[2])];
  g.ellOn(m.steel, 'tray', c1, mul(x, 10.4), mul(y, 10.4), mul(n, 0.7), 0);
  const N = 12, P = (i: number, r: number, u: number): V3 => { const a = (i / N) * TAU; const q = add(add(c1, add(mul(x, Math.cos(a) * r), mul(y, Math.sin(a) * r))), mul(n, u)); return [q[0], q[1], Math.max(0.6, q[2])]; };
  for (let i = 0; i < N; i++) g.cone(m.edge, 'rim', P(i, 10.8, 1.0), P(i + 1, 10.8, 1.0), i % 2 ? 0.95 : 0.7, i % 2 ? 0.7 : 0.95, 0);
}
/** THE LIGHTS: a branched candlestick, three candles; its flames stand up whatever way it is held (`burn`), blown by the way it goes. */
function lights(g: G, m: { gold: number; wax: number; fire: number }, f: V3, way: V3, flat: V3, burn: number, blow: V3, flick: number): V3[] {
  const W = waysOf(f, way, flat);
  g.cone(m.gold, 'stem', W.at(-6), W.at(13), 1.2, 1.0, 0.2);
  g.ellOn(m.gold, 'foot', W.at(-7), mul(W.d, 1.2), mul(W.s, 4), mul(W.n, 4), 0.3);
  g.ellOn(m.gold, 'knop', W.at(5), mul(W.d, 1.6), mul(W.s, 2.1), mul(W.n, 2.1), 0.3);
  const out: V3[] = [];
  for (const o of [-9.6, 0, 9.6]) {
    const z = o ? 12 : 15;
    if (o) g.rod(m.gold, 'arm' + o, [W.at(5, 0), W.at(4, o * 0.55), W.at(6.5, o * 0.95), W.at(z - 1, o)], [1.0, 0.9, 0.9, 1.0], 0.2);
    g.ellOn(m.gold, 'pan' + o, W.at(z, o), mul(W.d, 0.8), mul(W.s, 2.5), mul(W.n, 2.5), 0.1);
    g.cone(m.wax, 'wax' + o, W.at(z, o), W.at(z + 7, o), 1.3, 1.2, 0);
    const t = W.at(z + 8, o);
    out.push(t);
    if (burn > 0.1) {
      const l = (5.4 + 1.6 * Math.sin((flick * 2 + o * 0.13) * TAU)) * burn, b: V3 = [blow[0] * 0.55, blow[1] * 0.55, 0];
      const sd = 1.7 * Math.sqrt(burn);
      const top = add(t, add(b, [Math.sin((flick * 3 + o) * TAU) * 0.6, 0, l]));
      g.tri(m.fire, 'flame' + o, add(t, [0, -sd, 0.6]), add(t, [0, sd, 0.6]), top, 0.7, 0.2); g.tri(m.fire, 'flame' + o, add(t, [-sd, 0, 0.6]), add(t, [sd, 0, 0.6]), top, 0.7, 0.2);
    }
  }
  return out;
}
export function shardBlade(g: G, m: { glass: number; edge: number; steel: number }, f: V3, way: V3, flat: V3): void {
  const W = waysOf(f, way, flat);
  g.cone(m.steel, 'hilt', W.at(-SHARD.butt), W.at(3), 0.85, 0.95, 0.2);
  g.cone(m.steel, 'guard', W.at(3.4, -3.4), W.at(4.6, 3.4), 0.8, 0.8, 0.2);
  // (a splinter of a great mirror: no two sides of it alike)
  const P: readonly (readonly [number, number, number])[] = [[4, -1.6, 2.2], [11, -2.4, 3.4], [22, -1.6, 2.9], [30, -2.0, 1.3], [SHARD.tip, -0.2, -0.1]];
  for (let i = 0; i + 1 < P.length; i++) {
    const [a, b, c] = P[i], [a2, b2, c2] = P[i + 1];
    g.tri(m.glass, 'glass' + (i % 2), W.at(a, b), W.at(a, c), W.at(a2, c2), 0.5, 0.1); g.tri(m.glass, 'glass' + (i % 2), W.at(a, b), W.at(a2, c2), W.at(a2, b2), 0.5, 0.1);
    g.cone(m.edge, 'edge', W.at(a, c), W.at(a2, c2), 0.48, 0.42, 0);
  }
}
/** THE HEAVY CROSSBOW: from its trigger's grip; its nose the way it looks, `up` the side the string runs on. */
export const BOW = { nose: 18, butt: -11, arm: 17, fore: 10 } as const;
function crossbow(g: G, m: Mats, f: V3, way: V3, up: V3, span: number, bolt: number, crank: number): void {
  const W0 = waysOf(f, way, up);
  const at = (a: number, u = 0, o = 0): V3 => W0.at(a, u, o);
  g.cone(m.wood, 'stock', at(BOW.butt, -1), at(-2, 0.6), 2.4, 1.7, 0.3);
  g.cone(m.wood, 'stock', at(-2, 0.6), at(BOW.nose - 2, 1), 1.7, 1.5, 0.3);
  g.cone(m.steel, 'lever', at(1, -1), at(-6, -4.4), 0.7, 0.6, 0.2);
  const nut = lerp(9, -0.5, span), back = lerp(2.4, 7.4, span);
  for (const s of [1, -1]) {
    g.rod(m.steel, 'prod', [at(BOW.nose - 3, 1.6, 0), at(BOW.nose - 2.2, 1.6, s * 7), at(BOW.nose - 3 - back * 0.5, 1.6, s * 13), at(BOW.nose - 3 - back, 1.6, s * (BOW.arm - span * 1.4))], [1.7, 1.6, 1.3, 0.8], 0.3);
    g.cone(m.edge, 'string', at(BOW.nose - 3 - back, 1.8, s * (BOW.arm - span * 1.4)), at(Math.min(nut, BOW.nose - 3 - back + 0.4 + span * 0), 2.6, 0), 0.42, 0.42, 0);
  }
  g.rod(m.steel, 'stirrup', [at(BOW.nose - 2, 1, -2), at(BOW.nose + 3, 1, -2.2), at(BOW.nose + 3, 1, 2.2), at(BOW.nose - 2, 1, 2)], [0.7, 0.8, 0.8, 0.7], 0.2);
  g.ellOn(m.steel, 'drum', at(-3, 2.2, -2.2), mul(W0.d, 2.7), mul(W0.s, 2.7), mul(W0.n, 1.1), 0.1);
  const a = crank * TAU;
  g.cone(m.steel, 'crank', at(-3, 2.2, -3.4), at(-3 + Math.cos(a) * 5, 2.2 + Math.sin(a) * 5, -3.6), 0.7, 0.7, 0.2);
  g.cone(m.wood, 'knob', at(-3 + Math.cos(a) * 5, 2.2 + Math.sin(a) * 5, -3.6), at(-3 + Math.cos(a) * 5, 2.2 + Math.sin(a) * 5, -6.2), 1.1, 1.1, 0.2);
  if (bolt > 0.5) { g.cone(m.leather, 'bolt', at(nut + 0.4, 2.9), at(BOW.nose + 4, 2.9), 0.6, 0.6, 0); g.cone(m.edge, 'bhead', at(BOW.nose + 3, 2.9), at(BOW.nose + 8, 2.9), 1.3, 0.2, 0); }
}
export const crankAt = (f: V3, way: V3, up: V3, crank: number): V3 => { const W = waysOf(f, way, up), a = crank * TAU; return W.at(-3 + Math.cos(a) * 5, 2.2 + Math.sin(a) * 5, -5); };
/** THE WALL HE STANDS BEHIND: planks a hand thick, its head cut like a battlement's, iron teeth for feet, one white wing painted across it. */
function pavise(g: G, m: { paint: number; gold: number; wood: number; steel: number; wing: number }, foot: V3, n: V3, up: V3): void {
  const s = cross(up, n);
  const P = (u: number, o: number, d = 0): V3 => { const q = add(add(add(foot, mul(up, u)), mul(s, o)), mul(n, d)); return [q[0], q[1], Math.max(0.7, q[2])]; };
  const bx = (mm: number, pc: string, u0: number, u1: number, o0: number, o1: number, d: number, t: number): void => g.boxOn(mm, pc, P((u0 + u1) / 2, (o0 + o1) / 2, d), mul(n, t), mul(s, Math.abs(o1 - o0) / 2), mul(up, Math.abs(u1 - u0) / 2), 0.2, 0);
  for (let i = 0; i < 4; i++) bx(m.wood, 'plank' + (i % 2), 3, 32, -13 + i * 6.5 + 0.2, -6.5 + i * 6.5 - 0.2, -1.1, 0.8);
  bx(m.paint, 'paintA', 3, 32, -13, 0, 0.5, 0.8); bx(m.paint, 'paintB', 3, 32, 0, 13, 0.5, 0.8);
  // (three teeth, and the gaps he looks through)
  for (const [a, b] of [[-13, -7], [-3, 3], [7, 13]] as const) { bx(m.paint, 'tooth' + a, 31, 42, a, b, 0.2, 1.4); bx(m.gold, 'cap' + a, 41.4, 43, a - 0.5, b + 0.5, 0.2, 2.0); }
  bx(m.gold, 'band', 30, 31.8, -13.4, 13.4, 1.6, 0.5); bx(m.gold, 'band2', 4.4, 6.2, -13.4, 13.4, 1.6, 0.5);
  for (const o of [-13, 13]) bx(m.gold, 'side' + o, 3, 32, o - 0.7, o + 0.7, 0.8, 1.2);
  for (const o of [-9, 9]) g.cone(m.steel, 'spike' + o, P(6, o, 0), P(-1, o, 0), 1.7, 0.7, 0.1);
  // (the wing)
  for (const [u0, o0, u1, o1, w] of [[27, -8, 21, 9, 2.6], [23, -8, 14, 7, 2.5], [19, -8, 8, 3, 2.4]] as const) quad(g, m.wing, 'wing' + u0, P(u0 + w * 0.5, o0, 1.7), P(u0 - w, o0 - 0.6, 1.7), P(u1 - w * 0.4, o1 - 2, 1.7), P(u1 + w * 0.5, o1, 1.7), 0.45);
  g.cone(m.wood, 'prop', P(26, 0, -1.6), P(1, 0, -11), 1.1, 1.0, 0.1);
}
/** THE GREAT SWORD: a plank of old steel, its end cut slantwise; nicked. */
function plank(g: G, m: Mats, f: V3, way: V3, flat: V3): void {
  const W = waysOf(f, way, flat);
  g.cone(m.leather, 'grip', W.at(-PLANK.butt + 1), W.at(5), 1.15, 1.2, 0.2);
  g.ellOn(m.gold, 'pommel', W.at(-PLANK.butt), mul(W.d, 1.9), mul(W.s, 2.1), mul(W.n, 1.8), 0.2);
  for (const s of [1, -1]) g.rod(m.gold, 'cross', [W.at(5.6), W.at(5.8, s * 5), W.at(8, s * 8.4)], [1.5, 1.3, 1.1], 0.3);
  const T = PLANK.tip;
  const L: readonly (readonly [number, number, number])[] = [[6.4, -3.8, 3.8], [16, -4.4, 4.2], [27, -4.2, 4.6], [T - 9, -4.6, 4.6], [T, -4.4, -3.4]];
  for (let i = 0; i + 1 < L.length; i++) {
    const [a, b, c] = L[i], [a2, b2, c2] = L[i + 1];
    quad(g, m.steel, 'blade', W.at(a, b), W.at(a, 0, 0.7), W.at(a2, (b2 + c2) / 2 * (i === 3 ? 1 : 0), i === 3 ? 0 : 0.7), W.at(a2, b2), 0.6);
    quad(g, m.steel, 'blade', W.at(a, 0, 0.7), W.at(a, c), W.at(a2, c2), W.at(a2, (b2 + c2) / 2 * (i === 3 ? 1 : 0), i === 3 ? 0 : 0.7), 0.6);
    g.cone(m.edge, 'bedge', W.at(a, c), W.at(a2, c2), 0.6, 0.55, 0); g.cone(m.edge, 'bedge', W.at(a, b), W.at(a2, b2), 0.6, 0.55, 0);
  }
}
/** THE BANNER: a dark staff, a crown of three points on it; its cloth furled round it, or let down from its yard, torn, a white wing on it. */
export function banner(g: G, m: { wood: number; gold: number; cloth: number; wing: number; steel: number }, f: V3, way: V3, flat: V3, furl: number, blow: V3, flick: number, cut = 0): void {
  const W = waysOf(f, way, flat);
  const top = cut > 0 ? 4 : STAFF.tip;
  g.cone(m.wood, 'staff', W.at(-STAFF.butt), W.at(top), 1.15, 1.1, 0.2);
  g.cone(m.steel, 'spike', W.at(-STAFF.butt - 5), W.at(-STAFF.butt + 2), 0.4, 1.5, 0.2);
  if (cut > 0) { for (const s of [1, -1]) g.cone(m.wood, 'splint', W.at(3, s * 0.5), W.at(7 + s, s * 1.6), 0.8, 0.2, 0.2); return; }
  for (const s of [-1, 0, 1]) g.cone(m.gold, 'crown', W.at(STAFF.tip - 1, s * 0.6), W.at(STAFF.tip + (s ? 4.4 : 6.4), s * 3.2), 1.2, 0.3, 0.2);
  if (furl < 0.12) { g.cone(m.cloth, 'furled', W.at(9), W.at(STAFF.tip - 3), 2.2, 3.0, 0.4); for (const a of [14, 22, 30, 38]) g.ellOn(m.gold, 'tie', W.at(a), mul(W.d, 0.8), mul(W.s, 3.0), mul(W.n, 3.0), 0); return; }
  const half = 12 * Math.min(1, furl * 1.4), long = 31 * furl;
  g.cone(m.gold, 'yard', W.at(STAFF.tip - 3, -half - 1.6), W.at(STAFF.tip - 3, half + 1.6), 1.0, 1.0, 0.2);
  // (it hangs from the yard, and one long wave goes down it)
  const N = 6, K = 4;
  const P = (i: number, j: number): V3 => {
    const u = i / N, o = (j / K) * 2 - 1;
    const h = W.at(STAFF.tip - 3, o * half * (1 - 0.06 * u));
    const wv = Math.sin(u * 4.4 - flick * TAU + o * 0.7) * 3.2 * u;
    const tail = i === N ? (j % 2 ? 0.86 : 1.12 - 0.1 * (j === 2 ? 1 : 0)) : 1;
    const dn: V3 = [mul(W.n, wv)[0] + blow[0] * u * u * 1.6, mul(W.n, wv)[1] + blow[1] * u * u * 1.6, -long * u * tail];
    return [h[0] + dn[0], h[1] + dn[1], Math.max(0.9, h[2] + dn[2])];
  };
  for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) quad(g, i === 0 || i === N - 1 ? m.gold : m.cloth, i === 0 || i === N - 1 ? 'hem' : 'cloth', P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), 0.6);
  // (the palace's mark on either face)
  const on = (u0: number, v0: number, e: number): V3 => { const u = Math.max(0, Math.min(N - 0.001, u0)), v = Math.max(0, Math.min(K - 0.001, v0)); const i = Math.floor(u), j = Math.floor(v); return add(lerp3(lerp3(P(i, j), P(i, j + 1), v - j), lerp3(P(i + 1, j), P(i + 1, j + 1), v - j), u - i), mul(W.n, 0.95 * e)); };
  for (const e of [1, -1]) mark(g, m.wing, 'wing' + e, (o, u) => on(2.9 - u * 0.2, 2 + (e * o) / 6, e), 1.25);
}

export interface SolDrawn { px: Px; lit: Lit; J: Joints; eyes: readonly (readonly [number, number])[]; fires: readonly (readonly [number, number])[] }
/** (the second hand put on what the first holds, wherever that is) */
export function heldRight(who: Soldier, Q: SolPose): SolPose {
  if (who === 'bowman' && Q.crank > 0 && Q.tool) { const l = jointsOf(FRAMES[who], Q).arm.L.fist; return { ...Q, handR: crankAt(add(l, mul(norm(Q.tool), -BOW.fore)), Q.tool, Q.flat, Q.crank) }; }
  if (Q.both <= 0 || !Q.tool) return Q;
  if (who === 'bowman' && Q.crank > 0) return Q;
  const f = jointsOf(FRAMES[who], Q).arm.R.fist;
  return { ...Q, handL: lerp3(Q.handL, add(f, mul(norm(Q.tool), -Q.apart)), Q.both) };
}
const E: V3 = [Math.SQRT1_2 * 0.866, -Math.SQRT1_2 * 0.866, 0.5];
/** POLISHED PLATE shows the hall: a dark floor, a bright line of far windows, a dim vault, by the way it is turned. */
const shown = (n: V3): number => { const k = 2 * dot3(n, E), z = k * n[2] - E[2]; return z < -0.62 ? 0.2 : z < -0.2 ? -1.5 : z < 0.02 ? 1.7 : z < 0.5 ? -0.5 : 0.7; };

export function paintSoldier(who: Soldier, yaw: number, Q0: SolPose, C: Canvas = canvasOfSoldier(who), sweep: readonly (readonly [V3, V3])[] | null = null, mown = false): SolDrawn {
  const Q = heldRight(who, Q0);
  const { fig: g, stuff, of } = begin(yaw);
  const B = FRAMES[who], K = BODY[who];
  const guard = isGuard(who), knight = isKnight(who), foot = who === 'footman', mir = who === 'mirror', bow = who === 'bowman';
  const { wide: Wd, deep: De, limb: Li } = K;
  const seed = SOLDIERS.indexOf(who) * 7 + 5;
  if (Q.over || Q.by[0] || Q.by[1] || Q.by[2]) g.whole = seg([0, 0, 28], Q.over, 0, 0, Q.by);
  const own: V3 = norm([1, -1, Math.SQRT2 * Math.tan(30 * D)]);
  let P: SolPose = Q;
  // (the face a little to the eye when he is turned from it: it is read first)
  if (Q.dead < 0.5 && dot3(g.F, own) > 0 && Q.eyes > 0) P = { ...P, head: [P.head[0], P.head[1], P.head[2] + (dot3(g.L, own) > 0 ? 10 : -10)] };
  const J = jointsOf(B, P);
  const st = (t: GTone, more: Partial<Stuff> = {}): number => of({ tones: GT[t], hollow: 0.18, ...more });
  const steel = mir ? st('mirror', { shine: 0.6, at: (_p, n) => ({ d: shown(n) }) }) : knight ? st('old', { shine: 0.3, least: 0.17, hollow: 0.22 }) : st('steel', { shine: 0.45, least: 0.14 });
  const M: Mats = { wood: st('wood', { least: 0.3 }), steel: st('steel', { shine: 0.5, least: 0.46 }), edge: st('steel', { least: 0.86 }), gold: st('gold', { shine: 0.5, least: 0.36 }), leather: st('leather', { least: 0.2 }), cloth: st(guard ? 'wine' : 'royal', { hollow: 0.22 }) };
  const main = M.cloth;
  const boot = st('boot', { shine: 0.5 });
  const face = st('face', { least: 0.6, hollow: 0.08 });
  const H = B.hipU, S = B.shoulder[2], Wz = B.waist[2];
  const hx = J.hips.way([1, 0, 0]), hy = J.hips.way([0, 1, 0]);
  const feet = lerp3(J.leg.R.ankle, J.leg.L.ankle, 0.5), knees = lerp3(J.leg.R.knee, J.leg.L.knee, 0.5);
  const b0 = J.hips.to([0, 0, H + 2]);
  const belt: V3 = [b0[0], b0[1], Math.max(3.4, b0[2])];
  // ------------------------------------------------------------------ LEGS
  const thigh = guard ? main : foot ? st('wine') : mir ? steel : bow ? st('coat') : steel;
  const shin = guard ? boot : foot ? st('hose') : mir ? steel : bow ? boot : steel;
  for (const s of ['R', 'L'] as const) {
    const l = J.leg[s];
    const o = l.out * D, up = l.toe * D;
    const toe: V3 = [Math.cos(o), Math.sin(o), 0];
    const lie = clamp01((9 - Math.abs(l.knee[2] - l.ankle[2])) / 7) * (Q.dead > 0.5 ? 1 : 0);
    const upw: V3 = lie > 0.4 ? norm(add([0, 0, l.toe > 90 ? -1 : 1], mul(norm(sub(l.ankle, l.knee)), 0.35))) : [0, 0, 0];
    const heel = lie > 0.4 ? add(l.ankle, mul(upw, -1.4)) : add(l.ankle, [-toe[0] * 1.6 * Math.cos(up), -toe[1] * 1.6 * Math.cos(up), -1.0 + Math.sin(up) * 0.6]);
    const ball = lie > 0.4 ? add(l.ankle, mul(upw, 4)) : add(l.ankle, [toe[0] * 4.2 * Math.cos(up), toe[1] * 4.2 * Math.cos(up), -1.1 - Math.sin(up) * 3.4]);
    const tip = lie > 0.4 ? add(l.ankle, mul(upw, 5.6)) : add(ball, [toe[0] * (mir ? 4.6 : 2), toe[1] * (mir ? 4.6 : 2), mir ? 0.3 : -0.1]);
    g.cone(thigh, 'thigh' + s, l.hip, l.knee, (guard ? 4.5 : 3.9) * Li, 3.0 * Li, 1);
    const mid = lerp3(l.knee, l.ankle, 0.36);
    g.cone(shin, 'shin' + s, l.knee, mid, 2.6 * Li, 2.9 * Li, 0.8); g.cone(shin, 'shin' + s, mid, l.ankle, 2.9 * Li, 1.8 * Li, 0.8);
    if (guard) g.cone(boot, 'top' + s, lerp3(l.knee, l.ankle, 0.02), lerp3(l.knee, l.ankle, 0.24), 4.1, 3.6, 0);
    if (knight || mir) {
      const k: V3 = add(l.knee, mul(norm(sub(l.knee, lerp3(l.hip, l.ankle, 0.5)), [1, 0, 0]), 1.4 * Li));
      g.ellOn(steel, 'poleyn' + s, k, [2.9 * Li, 0, 0], [0, 2.9 * Li, 0], [0, 0, 3.2 * Li], 0.2);
      if (mir) g.tri(steel, 'thorn' + s, add(k, [0, -1.4, 0]), add(k, [0, 1.4, 0]), add(k, [2.4, 0, 6]), 0.6, 0.2);
      if (knight) { const a = norm(sub(l.ankle, l.knee)); g.cone(steel, 'greave' + s, add(l.knee, mul(a, 3.4)), add(l.ankle, mul(a, -1.6)), 3.9 * Li, 3.2 * Li, 0); }
    }
    const fat = knight ? 1.7 : bow || guard ? 1.3 : 0.95;
    const fm = foot || bow || guard ? boot : steel;
    g.cone(fm, 'foot' + s, l.ankle, heel, 1.6 * fat, 1.4 * fat, 0.8); g.cone(fm, 'foot' + s, heel, ball, 1.4 * fat, 1.8 * fat, 0.8); g.cone(fm, 'foot' + s, ball, tip, 1.7 * fat, (mir ? 0.3 : 1.15) * fat, 0.5);
    if (foot) g.ellOn(M.gold, 'buckle' + s, add(lerp3(l.ankle, ball, 0.55), [0, 0, 1.6]), mul(toe, 0.9), [-toe[1] * 1.3, toe[0] * 1.3, 0], [0, 0, 0.8], 0);
  }
  const push = [{ p: J.leg.R.knee, r: 4.4 * Li }, { p: J.leg.L.knee, r: 4.4 * Li }, { p: lerp3(J.leg.R.hip, J.leg.R.knee, 0.5), r: 4.6 * Li }, { p: lerp3(J.leg.L.hip, J.leg.L.knee, 0.5), r: 4.6 * Li }];
  // ------------------------------------------------------------------ WHAT HANGS FROM THE BELT
  const hem = (long: number, mm: number, piece: string, rx: number, ry: number, more: Partial<Parameters<typeof skirt>[3]> = {}): void => {
    const lo: V3 = [lerp(belt[0], knees[0], 0.85) + Q.trail[0] * 0.8, lerp(belt[1], knees[1], 0.85) + Q.trail[1] * 0.8, Math.max(0.8, belt[2] - long + Q.lift * 0.8)];
    skirt(g, mm, piece, { top: belt, tx: mul(hx, 5.2 * De), ty: mul(hy, 5.8 * Wd), foot: lo, rx, ry, long, n: 7, push, fwd: hx, whip: Q.whip, seed, ragged: 1, thick: 0.7, back: 0.6, ...more });
  };
  if (guard) hem(17, main, 'skirt', 9.4, 10.8, { ragged: 0.8 });
  if (bow) hem(16, st('jack', { hollow: 0.24, at: (p) => ({ d: Math.abs(((p[0] - p[1]) * 0.42) % 1) < 0.22 ? -1.3 : 0 }) }), 'skirt', 9.6, 11.4, { ragged: 0.8 });
  if (knight) {
    hem(18, main, 'surcoat', 11.6, 14, { ragged: 5, skip: (a) => Math.abs(Math.cos(a)) > 0.93 });
    hem(10, st('old', { least: 0.05, at: (p) => ({ d: (Math.floor(p[2] * 0.5) + Math.floor((p[0] - p[1]) * 0.4)) % 2 ? -1.2 : 0.2 }) }), 'mail', 9.6, 11.6, { ragged: 0.4 });
  }
  if (foot) {
    // THE COAT'S SKIRTS, stiff with whalebone, cut away before: two hard tails standing off behind him, lined with wine, edged with gold
    const lining = st('wine', { hollow: 0.2 }), coat = st('coat', { hollow: 0.2, least: 0.1 });
    for (const s of [1, -1]) {
      const bk = J.hips.way([-1, 0, 0]), dn = norm(add(J.hips.way([0, 0, -1]), [0, 0, -0.6]));
      const r0 = add(belt, add(mul(hy, s * 5), mul(hx, 2.6))), r1 = add(belt, add(mul(hy, s * 1.0), mul(bk, 4.6)));
      const tr: V3 = [Q.trail[0] * 0.7, Q.trail[1] * 0.7, Q.lift * 0.7];
      const fl = (v: V3): V3 => [v[0], v[1], Math.max(1, v[2])];
      const e0 = fl(add(add(belt, tr), add(mul(hy, s * 12.6), add(mul(bk, 2), mul(dn, 14)))));
      const e1 = fl(add(add(belt, tr), add(mul(hy, s * 8.4), add(mul(bk, 11), mul(dn, 23)))));
      const e2 = fl(add(add(belt, tr), add(mul(hy, s * 1.4), add(mul(bk, 9.4), mul(dn, 21)))));
      g.tri(coat, 'tail' + s, r0, r1, e1, 0.9, 0.3); g.tri(coat, 'tail' + s, r0, e1, e0, 0.9, 0.3); g.tri(coat, 'tail' + s, r1, e2, e1, 0.9, 0.3);
      const inn = (v: V3): V3 => add(v, add(mul(hx, 0.9), mul(hy, -s * 0.9)));
      g.tri(lining, 'line' + s, inn(r0), inn(r1), inn(e1), 0.5, 0.2); g.tri(lining, 'line' + s, inn(r0), inn(e1), inn(e0), 0.5, 0.2);
      g.rod(M.gold, 'braid' + s, [r0, e0, e1, e2], [0.7, 0.95, 0.95, 0.8], 0.2);
    }
  }
  // ------------------------------------------------------------------ THE TRUNK
  const coat = guard ? main : foot ? st('coat', { least: 0.1 }) : mir ? steel : bow ? st('jack', { hollow: 0.24, at: (p) => ({ d: Math.abs(((p[0] - p[1]) * 0.42) % 1) < 0.2 ? -1.2 : 0 }) }) : steel;
  const slim = mir ? 0.72 : foot ? 0.9 : 1;
  g.ell(coat, 'body', [0, 0, H + 1.6], [5.2 * De, 5.8 * Wd, 3.6], 1.4, 'trunk', J.hips);
  g.cone(coat, 'body', [-0.4, 0, Wz], [-0.4, 0, S - 6], 4.9 * De * slim, 5.4 * De, 1.6, 'trunk', J.waist);
  g.ell(coat, 'body', [-0.8, 0, S - 3.4], [5.6 * De, 7.2 * Wd, 5.8], 2, 'trunk', J.chest);
  for (const s of [1, -1]) g.cone(coat, 'body', [-0.4, s * 2, S + 1], [0, s * B.shoulder[1] * 0.96, S], 2.6 * De, 2.9 * De, 1.6, 'trunk', J.chest);
  if (!mir) g.ell(M.leather, 'belt', [0, 0, H + 2.4], [5.7 * De, 6.4 * Wd, 1.3], 0.3, undefined, J.hips);
  const ch = (f: number, l: number, u: number): V3 => J.chest.to([f, l, S + u]);
  if (guard) {
    // (a breastplate of two flat planes, a keel between)
    for (const s of [1, -1]) { quad(g, steel, 'breast' + s, ch(7.6, 0, 1), ch(5.4, s * 7.4, -0.6), ch(5.4, s * 6.2, -9), ch(8.2, 0, -12.6), 0.8); }
    // THE CAPE OF FEATHERS: three rows, each long feather its own, broad over the shoulders, open before the breast
    const fe = st('feather', { hollow: 0.24 }), fd = st('feather', { hollow: 0.3, at: () => ({ d: -0.7 }) });
    const rows = [[2, 24, 13, 6.4, 0.32], [1, 17, 12, 7.0, 0.5], [0, 9.6, 11, 7.4, 0.8]] as const;
    const cu = J.chest.way([0, 0, 1]), liesK = clamp01((0.75 - cu[2]) * 1.7);
    const down3 = norm(lerp3([0, 0, -1], J.chest.way([-0.12, 0, -1]), liesK), [0, 0, -1]);
    for (const [r, L, n, w0, fl] of rows) for (let i = 0; i < n; i++) {
      const q = i / (n - 1), a = lerp(-134, 134, q) * D + Math.PI;
      const front = Math.max(0, Math.cos(a));
      const dir = J.chest.way([Math.cos(a), Math.sin(a), 0]);
      const root = J.chest.to([-0.6 + Math.cos(a) * 4.2, Math.sin(a) * (5.4 + 5.6 * (2 - r) * 0.12 * 2 + (r === 0 ? 0 : 3.6)), S + 3.4 - r * 1.9]);
      const len = L * (0.86 + 0.24 * hash(i, r, 41)) * (1 - 0.5 * front) * (r === 2 ? 1 - 0.26 * Math.abs(Math.sin(a)) : 1);
      const out = norm(add(mul(dir, (fl + 0.34 * Math.abs(Math.sin(a)) + 0.05 * Q.lift) * (1 - 0.4 * liesK)), add([Q.trail[0] * 0.05, Q.trail[1] * 0.05, 0], down3)));
      const tip = add(root, mul(out, len));
      const t2: V3 = [tip[0] + Q.trail[0] * 0.4, tip[1] + Q.trail[1] * 0.4, Math.max(0.9, tip[2])];
      const sd = norm(cross(out, dir), [0, 1, 0]);
      const hw = (w0 * (r === 2 ? 0.5 : 0.52)) * (0.6 + 0.4 * L / 24);
      const m1 = lerp3(root, t2, 0.62);
      const mm = i % 2 ? fe : fd;
      g.tri(mm, `f${r}${i}`, root, add(m1, mul(sd, hw)), add(m1, mul(sd, -hw)), 0.6, 0.2);
      g.tri(mm, `f${r}${i}`, add(m1, mul(sd, hw)), add(m1, mul(sd, -hw)), t2, 0.55, 0.2);
    }
    g.cone(steel, 'gorget', [-0.2, 0, S + 0.8], [0.6, 0, S + 4.6], 5.0, 3.6, 0.3, undefined, J.chest);
    if (who === 'partisan') { const h0 = J.hips.to([1, 7.4, H + 1]); g.cone(M.leather, 'sheath', h0, [h0[0] - 13, h0[1] + 3, Math.max(1.4, h0[2] - 15)], 1.5, 0.9, 0.2); g.ellOn(M.gold, 'hilt', add(h0, [2.4, -0.4, 2.8]), [2.2, 0, 0], [0, 1, 0], [0, 0, 2.2], 0.2); }
    if (who === 'sworder' && Q.bolt < 0.5) javelin(g, M, J.chest.to([-7.4, -1, S - 2]), J.chest.way([0.06, -0.5, 1]), [1, 0, 0]);
  }
  if (foot) {
    const vest = st('wine', { least: 0.28 }), lace = st('hose', { least: 0.5 });
    quad(g, vest, 'vest', ch(6.0 * De, -2.8, 1), ch(6.0 * De, 2.8, 1), J.waist.to([6.4 * De, 2.4, H + 1]), J.waist.to([6.4 * De, -2.4, H + 1]), 0.7);
    for (const s of [1, -1]) g.rod(M.gold, 'front' + s, [ch(5.6 * De, s * 3.4, 1.4), ch(6.4 * De, s * 3.2, -6), J.waist.to([5.6 * De, s * 3.6, H + 1.6])], [0.8, 0.8, 0.8], 0.2);
    for (let i = 0; i < 3; i++) g.ellOn(M.gold, 'btn' + i, ch(6.9 * De, 0, -2 - i * 3.4), [0.7, 0, 0], [0, 0.8, 0], [0, 0, 0.8], 0);
    for (let i = 0; i < 2; i++) g.ell(lace, 'jabot' + i, [5.9 * De + 0.4 * i, 0, S + 1.4 - i * 2.8], [1.4, 2.6 - 0.5 * i, 1.9], 0.3, undefined, J.chest);
    // (a collar like a wall, up to his ears)
    for (const s of [1, -1]) { quad(g, coat, 'collar' + s, ch(2.4, s * 3.8, 1.4), ch(-3.6, s * 3.0, 1.6), ch(-4.6, s * 3.8, 8), ch(2.4, s * 5.4, 6.4), 0.7); g.rod(M.gold, 'cedge' + s, [ch(2.4, s * 3.8, 1.4), ch(2.4, s * 5.4, 6.4), ch(-4.6, s * 3.8, 8)], [0.6, 0.6, 0.6], 0.1); }
    quad(g, coat, 'collar0', ch(-3.6, -3, 1.6), ch(-3.6, 3, 1.6), ch(-4.6, 3.8, 8), ch(-4.6, -3.8, 8), 0.7);
    g.cone(M.gold, 'aig', ch(1.5, -5.6, 0.4), ch(4.6, -4.2, -7), 0.8, 0.6, 0.2);
  }
  if (mir) {
    // SPLINTERS stand from the shoulders, long ones behind; two narrow tails of violet cloth from under them to the heels
    for (const s of [1, -1]) {
      for (const [f, l, u, tf, tl, tu, w] of [[0, 6.4, 1.6, -3, 13.6, 11, 2.2], [-1.6, 5.2, 2.2, -6.6, 9.4, 16.4, 2.0], [1.2, 7.2, -0.4, 1.8, 15, 3.6, 1.8]] as const) g.tri(steel, `sp${s}${u}`, ch(f - w, s * l, u), ch(f + w, s * l, u - 1), ch(tf, s * tl, tu), 0.7, 0.1);
      const v = st('violet', { hollow: 0.24 });
      const r = ch(-4, s * 5.4, 0);
      const cs: V3[] = [0, 0.32, 0.66, 1].map((k) => { const z = r[2] - k * (r[2] - 2.6 - Q.lift); return [r[0] - 4 * k - 3.5 * k * (1 - k) + Q.trail[0] * k * k * 1.9, r[1] + s * 3.6 * k + Q.trail[1] * k * k * 1.6, Math.max(1.2, Math.min(z, r[2] + 4))]; });
      g.strip(v, 'tail' + s, cs, [5, 8, 8.4, 5.6], J.chest.way([0.25 * s, 1, 0]), 0.7, 6);
    }
    for (const s of [1, -1]) quad(g, steel, 'plate' + s, ch(6.6 * De, 0, 1), ch(4.6 * De, s * 6.4, 0), ch(4.4 * De, s * 3.8, -9), ch(6.8 * De, 0, -11.4), 0.6);
    for (const s of [1, -1]) g.tri(steel, 'tasset' + s, J.hips.to([3.4, s * 1, H + 2.6]), J.hips.to([1, s * 5.6, H + 2.6]), J.hips.to([4.4, s * 5.6, H - 8]), 0.7, 0.2);
  }
  if (bow) {
    // (the tabard, before and behind, one white wing on it)
    for (const e of [1, -1]) {
      const a = ch(e * 6.6 * De, -4.4, 0.6), b = ch(e * 6.6 * De, 4.4, 0.6), z = belt[2] - 13;
      const lx = (l: number): V3 => { const q = add(belt, add(mul(hx, e * 9.6), mul(hy, l))); return [q[0] + Q.trail[0] * 0.5, q[1] + Q.trail[1] * 0.5, Math.max(1.2, z + Q.lift * 0.6)]; };
      const c1 = J.waist.to([e * 7.0 * De, 5, H + 3]), c0 = J.waist.to([e * 7.0 * De, -5, H + 3]);
      quad(g, main, 'tab' + e, a, b, c1, c0, 0.7); quad(g, main, 'tab' + e, c0, c1, lx(6.2), lx(-6.2), 0.7);
      g.rod(M.gold, 'them' + e, [lx(-6.2), lx(6.2)], [0.8, 0.8], 0.1);
      mark(g, st('feather', { least: 0.3 }), 'tw' + e, (o, u) => ch(e * 7.5 * De, o * e, u - 5), 0.62);
    }
    const q0 = J.hips.to([-1, -8.4 * 1.1, H - 1]);
    g.cone(M.leather, 'case', q0, add(q0, [2.4, 0, 9]), 2.3, 2.6, 0.2); for (const o of [-1, 0.6]) g.cone(st('feather', { least: 0.4 }), 'fl' + o, add(q0, [2.2 + o, o, 9]), add(q0, [3.4 + o, o, 13]), 0.8, 0.9, 0.1);
    g.ell(coat, 'ruff', [-0.2, 0, S + 2.2], [5.6, 6.2, 2.4], 1, undefined, J.chest);
  }
  if (knight) {
    // THE SURCOAT over the breast; THE SHOULDERS, four great plates a side, lapped like tiles, standing out over his arms like eaves
    for (const e of [1, -1]) {
      quad(g, main, 'breast' + e, ch(e * 7.6, -5.6, 2), ch(e * 7.6, 5.6, 2), J.waist.to([e * 7.8, 8.2, H + 2]), J.waist.to([e * 7.8, -8.2, H + 2]), 0.8);
      mark(g, st('feather', { least: 0.24 }), 'crest' + e, (o, u) => ch(e * 9.3, o * e, u - 5.6), 1.05);
    }
    for (const s of ['R', 'L'] as const) {
      const y = s === 'L' ? 1 : -1, arm = J.arm[s];
      const aw = norm(sub(arm.elbow, arm.top));
      const lift = clamp01((arm.elbow[2] - arm.top[2] + 6) / 14);
      const out = norm(add(J.chest.way([0, y, 0]), add(mul(aw, 0.4), [0, 0, 0.5 * lift])));
      const fw = J.chest.way([1, 0, 0]);
      // (each plate a piece of a cone round the arm's root, five flat facets of it)
      const upw = norm(sub([0, 0, 1], mul(out, out[2])), [0, 0, 1]);
      for (let i = 0; i < 4; i++) {
        const c = add(J.chest.to([-0.4, y * (6.4 + i * 1.5), S + 2.6 - i * 1.0]), mul(aw, i * 2.2));
        const r0 = 6.4 - i * 0.2, r1 = 9.8 - i * 0.7, L = 7.4 - i * 0.3;
        const ax = norm(add(mul(out, 1 - 0.18 * i), mul(aw, 0.18 + 0.24 * i)));
        const pt = (a: number, r: number, k: number): V3 => add(add(c, mul(ax, k)), add(mul(fw, Math.sin(a) * r * 1.06), mul(upw, Math.cos(a) * r)));
        const F5 = [-104, -62, -21, 21, 62, 104];
        for (let j = 0; j < 5; j++) { const a0 = F5[j] * D, a1 = F5[j + 1] * D; quad(g, steel, `eave${s}${i}`, pt(a0, r0, 0), pt(a1, r0, 0), pt(a1, r1, L), pt(a0, r1, L), 0.75); if (i === 0 || i === 3) g.cone(M.gold, `trim${s}${i}`, pt(a0, r1, L), pt(a1, r1, L), 0.8, 0.8, 0.1); }
        if (i === 0) g.ellOn(steel, 'cap' + s, c, mul(fw, 6.4), mul(ax, 3), mul(upw, 6.2), 0.4);
      }
    }
    g.cone(steel, 'gorget', [0.4, 0, S - 0.4], [2, 0, S + 3.4], 6.4, 5.2, 0.4, undefined, J.chest);
  }
  // ------------------------------------------------------------------ THE ARMS
  const sleeve = guard ? steel : foot ? coat : bow ? coat : steel;
  for (const s of ['R', 'L'] as const) {
    const { top, elbow, fist } = J.arm[s];
    const fa = norm(sub(fist, elbow));
    const wrist = add(fist, mul(fa, -2.4 * K.hand));
    g.cone(sleeve, 'arm' + s, top, elbow, 3.4 * Li, 2.7 * Li, 1.2);
    g.cone(sleeve, 'arm' + s, elbow, lerp3(elbow, wrist, 0.9), 2.7 * Li, 2.2 * Li, 1);
    if (knight || mir || guard) { const cr = knight ? 3.0 : 3.4; g.ellOn(steel, 'couter' + s, elbow, [cr * Li, 0, 0], [0, cr * Li, 0], [0, 0, cr * Li], 0.2); }
    if (mir) { const o = norm(sub(elbow, lerp3(top, fist, 0.5)), [0, 0, 1]); g.tri(steel, 'espike' + s, add(elbow, mul(fa, 1.2)), add(elbow, mul(fa, -1.2)), add(elbow, add(mul(o, 4.6), mul(fa, -1.6))), 0.8, 0.1); }
    if (guard) { g.cone(steel, 'vamb' + s, lerp3(elbow, wrist, 0.3), wrist, 3.0, 2.5, 0.2); }
    if (foot) { g.cone(coat, 'cuff' + s, lerp3(elbow, wrist, 0.36), lerp3(elbow, wrist, 0.72), 2.6, 3.4, 0); g.ellOn(M.gold, 'cufft' + s, lerp3(elbow, wrist, 0.72), mul(fa, 0.8), mul(norm(cross(fa, [0.1, 0.3, 1])), 3.6), mul(norm(cross(fa, cross(fa, [0.1, 0.3, 1]))), 3.6), 0); }
    if (bow) for (const k of [0.3, 0.66]) g.ellOn(coat, 'roll' + s + k, lerp3(top, elbow, k), mul(norm(sub(elbow, top)), 1.9), mul(norm(cross(sub(elbow, top), [0.2, 0.3, 1])), 4.3), mul(norm(cross(sub(elbow, top), cross(sub(elbow, top), [0.2, 0.3, 1]))), 4.3), 0.3);
    if (knight) g.cone(steel, 'gaunt' + s, lerp3(elbow, wrist, 0.36), wrist, 4.0, 3.4, 0.1);
    const hm = foot ? st('porcelain', { least: 0.3 }) : bow ? M.leather : guard ? M.leather : steel;
    const hk = K.hand;
    const hold: V3 | null = s === 'R'
      ? ((Q.none > 0.5 && !(who === 'drawn' && Q.fore > 0.5)) || Q.loose > 0.5 || (who === 'sworder' && Q.fore > 0.5 && Math.round(Q.bolt) !== 1) || (bow && Q.fore > 0.5 && Q.crank <= 0) ? null : Q.tool)
      : mir ? (Q.loose2 > 0.5 ? null : Q.left) : knight && Q.ban === 2 ? Q.left : Q.both > 0.6 && Q.loose < 0.5 ? Q.tool : bow && Q.fore > 0.5 && Q.loose < 0.5 ? Q.tool : (who === 'sworder' || who === 'bare') && Q.loose2 < 0.5 ? (Q.fore > 0.5 ? Q.left : [0, 0, 1]) : foot && Q.tray === 1 && Q.openL < 0.5 ? norm(cross(Q.trayN, Q.trayC), [0, 0, 1]) : null;
    if (hold) { g.cone(hm, 'hand' + s, lerp3(elbow, wrist, 0.86), wrist, 1.7 * hk, 1.6 * hk, 0.4); g.hand(hm, 'hand' + s, wrist, fist, bow && s === 'R' && Q.crank > 0 ? [0, 1, 0] : hold, hk * 0.95, 1.0); } else {
      const open = s === 'L' ? Q.openL : Q.openR, side = s === 'L' ? 1 : -1;
      const flat = foot && s === 'L' && Q.tray === 1;
      const fwd: V3 = flat ? [0, 0, 1] : fa;
      const pal: V3 = flat ? J.chest.way([1, 0, 0]) : norm(sub([0.2, 0, -1], mul(fa, dot3([0.2, 0, -1], fa))), [0, 0, -1]);
      const sd = norm(cross(pal, fwd));
      g.cone(hm, 'hand' + s, foot ? lerp3(elbow, wrist, 0.7) : wrist, fist, 1.5 * hk, 1.6 * hk, 0.6);
      g.ellOn(hm, 'hand' + s, add(fist, mul(fwd, 0.6)), mul(fwd, 2.4 * hk), mul(sd, 2.2 * hk), mul(pal, 1.1 * hk), 0.5);
      for (let i = 0; i < 4; i++) {
        const o = i - 1.5, a = add(fist, add(mul(fwd, 2.2 * hk), mul(sd, o * 1.2 * hk)));
        const b = add(a, add(mul(fwd, lerp(1.0, 3.0, open) * hk), add(mul(sd, o * 0.75 * hk * open), mul(pal, lerp(1.6, -0.5, open)))));
        g.cone(hm, 'hand' + s, a, b, 0.82 * hk, 0.6 * hk, 0.25);
      }
      g.cone(hm, 'hand' + s, add(fist, mul(sd, -side * 1.4 * hk)), add(fist, add(mul(fwd, 2.0 * hk), mul(sd, -side * (1.4 + 2.2 * open) * hk))), 0.85 * hk, 0.6 * hk, 0.3);
    }
  }
  // ------------------------------------------------------------------ THE HEAD
  const HD = J.head, Z = K.head;
  const h = (f: number, l: number, u: number): V3 => [B.neck[0] + f * Z, l * Z, B.neck[2] + u * Z];
  const El = (m: number, piece: string, c: V3, r: V3, b = 1, carve = false): void => g.ell(m, piece, h(...c), [r[0] * Z, r[1] * Z, r[2] * Z], b, undefined, HD, carve);
  const Co = (m: number, piece: string, a: V3, b: V3, ra: number, rb: number, bl = 1): void => g.cone(m, piece, h(...a), h(...b), ra * Z, rb * Z, bl, undefined, HD);
  const X3 = (f: number, l: number, u: number): V3 => HD.to(h(f, l, u));
  const dark = st('black');
  /** (a point of the head as the city's painters count it: art/city_folk.ts) */
  const city = (c: V3): V3 => [c[0] - 0.8, c[1], c[2] - 47.4];
  let eyesAt: readonly V3[] = [];
  g.cone(guard || knight ? steel : mir ? steel : foot ? face : st('bound', { least: 0.3 }), 'neck', J.chest.to([0, 0, S]), HD.to(h(0, 0, 3)), 2.3 * (knight ? 2 : 1), 2.1 * (knight ? 2 : 1), 0.6);
  if (foot || bow) {
    if (foot) {
      // HIS FACE, drained and bare (October's; art/hushed_head.ts)
      headSolid((m, n, c, r, bl, cv) => El(m, n, city(c), r, bl, cv), (m, n, a, c, ra, rb, bl) => Co(m, n, city(a), city(c), ra, rb, bl), st('face', { least: 0.62, hollow: 0.1, at: () => ({ d: -1.25 }) }), { jaw: Q.jaw, broad: 0.94 });
    } else {
      // (his face bound in linen from the chin to the eyes, turn on turn)
      const bd = st('bound', { least: 0.45, hollow: 0.08, at: (p) => { const k = (p[2] * 0.62 + (p[0] + p[1]) * 0.12) % 1.5; return { d: (k < 0 ? k + 1.5 : k) < 0.36 ? -1 : 0 }; } });
      El(bd, 'bound', [0, 0, 6.8], [4.5, 4.1, 4.7], 1); El(bd, 'bound', [1.5, 0, 3.6], [3.6, 3.4, 3.4], 1.4); g.ell(bd, 'boundn', [0.4, 0, S + 2.8], [4.4, 4.2, 1.8], 0.4, undefined, J.chest);
    }
    eyesAt = foot ? [X3(3.15, 1.85, 5.6), X3(3.15, -1.85, 5.6)] : [X3(4.4, 1.85, 7.2), X3(4.4, -1.85, 7.2)];
  }
  if (foot) {
    // THE POWDERED WIG (his pick of October): white, low and round on the crown (nothing of it stands up, from any side), rolled TWICE over each
    // ear, drawn back into a queue that a black bow ties at the nape
    // (it is told by its form and not by the light alone: turned from the light too, each roll has a lit back and a dark belly)
    const curl = (n: V3): { d: number } => ({ d: n[2] > 0.45 ? 0.5 : n[2] < -0.1 ? -2.2 : -0.5 });
    const w = st('wig', { hollow: 0.26, least: 0.62, at: (_p, n) => curl(n) }), w2 = st('wig', { hollow: 0.3, least: 0.52, at: (p) => ({ d: ((p[2] * 0.42) % 1 + 1) % 1 < 0.3 ? -1.9 : -0.6 }) }), bw = st('coat', { least: 0.26, at: () => ({ d: -0.6 }) });
    El(w, 'wig', [-1.5, 0, 8.8], [4.7, 4.5, 3.3], 0.8); El(w2, 'nape', [-2.8, 0, 4.9], [3.5, 3.9, 3.9], 0.8); Co(w, 'crest', [1.9, -2.6, 10.3], [1.9, 2.6, 10.3], 1.5, 1.5, 0.4);
    for (const s of [1, -1]) for (const [i, u] of [[0, 7.0], [1, 4.4]] as const) { Co(w, 'roll' + s + i, [0.5 - i * 0.3, s * 4.7, u], [-3.4, s * 4.7, u], 1.35, 1.35, 0); }
    const k = J.chest.to([-4.2, 0, S + 1.6]);
    g.ellOn(bw, 'bow', add(k, [-1.4, 0, 0]), [1.7, 0, 0], [0, 1.6, 0], [0, 0, 1.6], 0);
    for (const s of [1, -1]) g.tri(bw, 'bow' + s, add(k, [-1.6, 0, 0]), add(k, [-2.4, s * 4.8, 1.8]), add(k, [-2.4, s * 4.4, -2.8]), 0.9, 0.2);
    const t1 = add(k, [-1.2 + Q.trail[0] * 0.3, Q.trail[1] * 0.3, -5]), t2 = add(k, [-1.6 + Q.trail[0] * 0.8, Q.trail[1] * 0.8, -11]);
    g.rod(w, 'tail', [X3(-4.6, 0, 3.4), k, [t1[0], t1[1], Math.max(1.4, t1[2])], [t2[0], t2[1], Math.max(1, t2[2])]], [2.3, 2.2, 2.1, 0.8], 0.4);
  }
  if (bow) {
    El(st('leather'), 'coif', [-1.4, 0, 7.4], [4.4, 4.5, 4.4], 0.4);
    if (Q.hatOff < 1) {
      // THE IRON HAT: a deep pot with a comb over it like a cock's, and a brim beaten down all round in six flat plates, riveted, dented
      const n = 12, irn = st('old', { shine: 0.4, least: 0.16 });
      const rim = (i: number): V3 => { const a = ((i + 0.5) / n) * TAU, c = Math.cos(a), r = (i >> 1) % 2 ? 10.2 : 9.6; return X3(-0.8 + c * (r - 1.6 * Math.max(0, c)), Math.sin(a) * r, 6.6 + 3.2 * Math.max(0, c) - 1.4 * Math.max(0, -c)); };
      const cc = (i: number): V3 => { const a = ((i + 0.5) / n) * TAU; return X3(-0.8 + Math.cos(a) * 5.2, Math.sin(a) * 5, 9.6 + 0.8 * Math.cos(a)); };
      for (let i = 0; i < n; i++) { const pc = 'brim' + ((i >> 1) % 6); g.tri(irn, pc, cc(i), cc(i + 1), rim(i + 1), 0.7, 0.1); g.tri(irn, pc, cc(i), rim(i + 1), rim(i), 0.7, 0.1); if (i % 2 === 0) g.ellOn(M.edge, 'rivet' + i, lerp3(cc(i), rim(i), 0.45), [0.7, 0, 0], [0, 0.7, 0], [0, 0, 1.2], 0); }
      El(irn, 'crown', [-0.8, 0, 10.4], [5.2, 5.0, 6.2], 0.4);
      for (const [f0, u0, f1, u1] of [[-5.4, 13, -2, 18.4], [-2, 18.4, 3.4, 15.6]] as const) g.tri(irn, 'comb', X3(f0, 0, u0), X3(f1, 0, u1), X3(-1, 0, 11), 0.8, 0.2);
    }
  }
  if (guard && Q.hatOff < 1) {
    // THE HELM: a pot of steel with a keel before it like a swan's breast, one black slit; from its crown THE SWAN'S NECK, bent, its bill gold
    El(steel, 'helm', [-0.6, 0, 7], [5.4, 4.9, 6.4], 0.6);
    for (const s of [1, -1]) quad(g, steel, 'visor' + s, X3(7.8, 0, 5.6), X3(2.0, s * 5.2, 6.4), X3(1.4, s * 4.6, 0.6), X3(5.4, 0, -0.6), 0.7);
    for (const s of [1, -1]) quad(g, steel, 'brow' + s, X3(6.2, 0, 11.4), X3(1.4, s * 4.9, 11), X3(2.0, s * 5.4, 9), X3(7.4, 0, 9.2), 0.7);
    El(dark, 'slit', [1.4, 0, 7.7], [5.2, 4.9, 1.3], 0);
    const nk = st('feather', { least: 0.3, hollow: 0.2 });
    const t = Q.trail;
    const N3: V3[] = [X3(-2.4, 0, 11.6), X3(-5.8, 0, 16), X3(-5.2, 0, 21), X3(-1, 0, 24.6), X3(3.6, 0, 24)].map((v, i) => add(v, [t[0] * 0.05 * i * i * 0.3, t[1] * 0.05 * i * i * 0.4, 0]));
    g.rod(nk, 'crest', N3, [2.9, 2.4, 2.0, 1.8, 2.2], 0.9); g.ellOn(nk, 'crest', X3(4.4, 0, 23.4), [3.0, 0, 0], [0, 2.5, 0], [0, 0, 2.6], 0.8);
    const bw = norm(sub(X3(9, 0, 21), X3(3.6, 0, 24)));
    g.cone(M.gold, 'bill', add(N3[4], mul(bw, 2.4)), add(N3[4], mul(bw, 8.4)), 1.9, 0.8, 0.2);
    for (const s of [1, -1]) for (const [u, l] of [[12, 7.4], [9.4, 6.4]] as const) g.tri(nk, 'hackle' + s + u, X3(-1, s * 3.6, u), X3(-3.4, s * 3.4, u - 1.6), X3(-6 - l * 0.6, s * (5.4 + l * 0.2), u + l * 0.5), 0.6, 0.2);
    eyesAt = [X3(5.8, 1.9, 7.7), X3(5.8, -1.9, 7.7)];
  } else if (guard) { El(face, 'face', [0, 0, 6.4], [4.3, 3.7, 5.2], 0.6); El(st('wood'), 'hairg', [-1.2, 0, 8.4], [4.5, 4.2, 3.8], 0.6); eyesAt = [X3(3.95, 1.85, 6.6), X3(3.95, -1.85, 6.6)]; }
  if (mir) {
    // THE LOOKING GLASS: an oval of it, taller than a face, in a frame of silver thorns; behind it only the plain back of a mirror
    const gl = st('glass', { least: 0.4, shine: 0.6, at: (p) => { const k = (p[2] * 0.6 + (p[0] + p[1]) * 0.5) % 5; return { d: (k < 0 ? k + 5 : k) < 1.1 ? 1.8 : 0 }; } });
    const bk = st('violet', { hollow: 0.2 });
    El(steel, 'frame', [0, 0, 9.4], [1.5, 6.6, 9.4], 0.2); El(gl, 'mir', [1.0, 0, 9.4], [1.2, 5.1, 7.8], 0); El(bk, 'mback', [-1.0, 0, 9.4], [1.2, 5.0, 7.7], 0);
    for (const [a, l] of [[90, 7.6], [64, 5], [116, 5], [36, 4], [144, 4], [8, 3], [172, 3]] as const) { const c = Math.cos(a * D), s = Math.sin(a * D); g.tri(steel, 'th' + a, X3(0, c * 6.2 - s * 1.5, 9.4 + s * 9 + c * 1.5), X3(0, c * 6.2 + s * 1.5, 9.4 + s * 9 - c * 1.5), X3(-0.6, c * (6.6 + l), 9.4 + s * (9.2 + l)), 0.6, 0.1); }
    eyesAt = [X3(2.4, 2.0, 10.2), X3(2.4, -2.0, 10.2)];
  }
  if (knight) {
    // THE HELM: a low iron keg, flat on top, sunk between the shoulders; one long slit; on it the king's crown, its points broken
    const P0 = (a: number, r: number, u: number): V3 => X3(0.6 + Math.cos(a) * r * 1.06, Math.sin(a) * r, u);
    const n = 8;
    for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * TAU, b = ((i + 1.5) / n) * TAU; quad(g, steel, 'keg' + (i % 2), P0(a, 6.6, 1), P0(b, 6.6, 1), P0(b, 6.2, 13.6), P0(a, 6.2, 13.6), 0.8); g.tri(steel, 'lid', P0(a, 6.2, 13.6), P0(b, 6.2, 13.6), X3(0.6, 0, 14.8), 0.7, 0.1); }
    El(steel, 'fill', [0.6, 0, 7.4], [6.0, 5.6, 7.4], 0);
    El(dark, 'slit', [2.2, 0, 8.9], [5.9, 5.5, 1.25], 0);
    quad(g, M.gold, 'nose', X3(8.2, -0.8, 13.4), X3(8.2, 0.8, 13.4), X3(8.6, 0.8, 1.4), X3(8.6, -0.8, 1.4), 0.5);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, b = ((i + 1) / 10) * TAU; g.cone(M.gold, 'circ', P0(a, 6.9, 13), P0(b, 6.9, 13), 1.1, 1.1, 0.1); const l = [7, 4.6, 6.4, 2, 6, 7.4, 3, 6.2, 5, 1.6][i]; g.tri(M.gold, 'pt' + i, P0(a - 0.24, 7, 13.6), P0(a + 0.24, 7, 13.6), P0(a, 7.6, 14 + l), 0.7, 0.1); }
    eyesAt = [X3(8.4, 2.6, 8.9), X3(8.4, -2.6, 8.9)];
  }
  // ------------------------------------------------------------------ WHAT THEY HOLD
  const R0 = J.arm.R.fist, L0 = J.arm.L.fist;
  const turned = g.whole;
  if (Q.loose > 0.5) g.whole = STILL;
  const lse = Q.loose > 0.5;
  const f0 = lse ? Q.at : R0, w0 = lse ? Q.aw : (Q.tool ?? [0, 0, 1]), fl0 = lse ? Q.af : Q.flat;
  const has = Q.none < 0.5;
  const fires: (readonly [number, number])[] = [];
  let lamps: Lamp[] | null = null;
  if (who === 'partisan' && has) pike(g, M, f0, w0, fl0, Q.trail);
  // (the javelin: his sword goes into the shield's hand while he throws it)
  if (who === 'sworder' && Q.fore > 0.5) { sword(g, M, L0, Q.left, Q.lflat); if (Q.bolt > 0.5 && Q.bolt < 1.5) javelin(g, M, R0, w0, fl0); }
  else if (who === 'sworder' || who === 'bare' || (who === 'drawn' && has)) sword(g, M, f0, w0, fl0);
  // (his partisan, stuck before him, and then in his hands again)
  if (who === 'drawn' && Q.fore > 0.5) pike(g, M, Q.loose2 > 0.5 ? Q.at2 : R0, Q.loose2 > 0.5 ? Q.aw2 : w0, Q.loose2 > 0.5 ? [0, 1, 0] : fl0, Q.trail);
  if (who === 'sworder' || who === 'bare') { const ls2 = Q.loose2 > 0.5; wingShield(g, { feather: st('feather', { least: 0.12 }), steel: st('steel', { shine: 0.4, least: 0.2 }), gold: M.gold, wood: M.wood }, ls2 ? Q.at2 : add(L0, add(mul(norm(Q.shield), 3), [0, 0, -1])), ls2 ? Q.aw2 : Q.shield, ls2 ? Q.af2 : norm(add([0, 0, 1], J.chest.way([0.0, 0, 0.3])))); }
  let flames: V3[] = [];
  if (foot) {
    if (Q.tray > 1.5) g.whole = STILL;
    if (Q.tray > 0.5) tray(g, { steel: st('steel', { shine: 0.6, least: 0.3 }), edge: M.edge }, Q.tray > 1.5 ? Q.trayC : add(L0, Q.trayC), Q.trayN);
    const fi = of({ tones: GT.fire, own: true, at: (p, n) => ({ d: Math.max(-2, 1.6 - Math.abs(n[2]) * 3) }) });
    flames = lights(g, { gold: M.gold, wax: st('wax', { least: 0.6 }), fire: fi }, f0, w0, fl0, Q.burn, Q.trail, Q.flick);
    if (Q.burn > 0.2) { const c = flames[1]; lamps = [{ p: g.W([c[0], c[1], c[2] + 3]), k: 0.46 * Q.burn, r: 13, soft: true }]; }
  }
  if (mir) {
    const m = { glass: st('glass', { least: 0.34, shine: 0.5 }), edge: st('glass', { least: 0.9 }), steel };
    if (has) shardBlade(g, m, f0, w0, fl0);
    const l2 = Q.loose2 > 0.5; shardBlade(g, m, l2 ? Q.at2 : L0, l2 ? Q.aw2 : Q.left, l2 ? Q.af2 : Q.lflat);
  }
  if (bow) {
    let at = f0; if (Q.fore > 0.5 && !lse) at = add(L0, mul(norm(w0), -BOW.fore));
    crossbow(g, M, at, w0, fl0, Q.span, Q.bolt, Q.crank > 0 ? Q.crank : 0.12);
    if (Q.wall > 0.5) {
      const m = { paint: st('royal', { hollow: 0.2, at: (p) => (hash(Math.floor(p[2] * 0.8), Math.floor((p[0] - p[1]) * 0.7), 77) < 0.05 ? { as: M.wood } : null) }), gold: M.gold, wood: M.wood, steel: M.steel, wing: st('feather', { least: 0.3 }) };
      if (Q.wall < 1.5) { const a = Q.pavLean * D; pavise(g, m, Q.pav, [Math.cos(a), 0, Math.sin(a)], [-Math.sin(a), 0, Math.cos(a)]); } else pavise(g, m, J.chest.to([-9.6, 0, S - 35]), J.chest.way([-1, 0, 0]), J.chest.way([0, 0, 1]));
    }
  }
  if (knight) {
    if (has) plank(g, M, f0, w0, fl0);
    const bm = { wood: M.wood, gold: M.gold, cloth: main, wing: st('feather', { least: 0.3 }), steel: M.steel };
    if (Q.ban === 1) banner(g, bm, J.chest.to([-9.4, -1, S - 6]), J.chest.way([-0.12, 0.34, 1]), J.chest.way([1, 0, 0]), 0, [0, 0, 0], 0);
    else if (Q.ban === 2) banner(g, bm, L0, Q.left, Q.lflat, Q.furl, Q.trail, Q.flick);
  }
  g.whole = turned;
  if (sweep && mown) {
    // THE LOW SWEEP'S: one body of light, as broad as the blade where the blade is, drawn out thin behind it along the way its point
    // went; the light in it runs out in long threads of unlike length. One stuff, three steps of its own shade: no bands.
    const sh = of({ tones: GT.steel, own: true, at: (_p, _n, tag) => ({ d: Number(tag ?? 0) }) });
    const n = sweep.length - 1, M2 = 14;
    const q = (k: number, u: number): V3 => { const x = Math.max(0, Math.min(n, k * n)), i = Math.min(n - 1, Math.floor(x)); const v = lerp3(lerp3(sweep[i][0], sweep[i][1], u), lerp3(sweep[i + 1][0], sweep[i + 1][1], u), x - i); return [v[0], v[1], Math.max(0.8, v[2])]; };
    // (how far in from the point's own way it reaches, `k` of the way from its tail to the blade: along the whole edge of the blade at the last)
    const inner = (k: number): number => 1 - 0.76 * k ** 1.5;
    for (let j = 0; j < M2; j++) {
      // (how far back from the blade the light lies on this thread of it: long and short by turns, longest where the point goes; a thread's end is a point)
      const e = j / (M2 - 1), far = clamp01(0.8 - 0.6 * e + 0.4 * (hash(j, seed, 61) - 0.5)), near = clamp01(1.02 - 0.3 * e ** 2 + 0.26 * (hash(j, seed, 67) - 0.5));
      for (let i = 0; i < n; i++) {
        const k0 = i / n, k1 = (i + 1) / n, u0 = j / M2, u1 = (j + 1) / M2;
        const U = (k: number, u: number): number => lerp(inner(k), 1 - 0.07 * k ** 6, u);
        const A = q(k0, U(k0, u0)), B = q(k0, U(k0, u1)), C2 = q(k1, U(k1, u1)), D2 = q(k1, U(k1, u0));
        const put = (x: V3, y: V3, z: V3, d: number): void => { if (Math.hypot(...cross(sub(y, x), sub(z, x))) > 0.02) g.tri(sh, 'sweep', x, y, z, 0.3, 0, String(d)); };
        const tone = (k: number): number => (k >= near ? 2 : k >= far ? 1 : 0);
        const t0 = tone(k0), t1 = tone(k1);
        if (t0 !== t1) { const m = lerp3(A, B, 0.5); put(A, m, D2, t0); put(m, B, C2, t0); put(m, C2, D2, t1); } else { put(A, B, C2, t0); put(A, C2, D2, t0); }
      }
    }
  } else if (sweep && sweep.length > 1) {
    // THE SHEET HIS BLADE ITSELF SWEEPS, from where it was a moment ago to where it is: ONE sheet, whole and broad at the blade, its tail tattered
    const sh = of({ tones: foot ? GT.fire : mir ? GT.glass : GT.feather, own: true, at: (_p, _n, tag) => ({ d: Number(tag ?? 0) }) });
    const n = sweep.length - 1, M2 = 9;
    const q = (k: number, u: number): V3 => { const x = Math.max(0, Math.min(n, k * n)), i = Math.min(n - 1, Math.floor(x)); const v = lerp3(lerp3(sweep[i][0], sweep[i][1], u), lerp3(sweep[i + 1][0], sweep[i + 1][1], u), x - i); return [v[0], v[1], Math.max(0.8, v[2])]; };
    // (where its tail begins across its breadth: far back at the blade's end, late by the hand, in teeth of unlike length)
    const tail = (j: number): number => clamp01(0.1 + 0.6 * (1 - j / M2) ** 1.4 + (j % 2 ? 0.2 : -0.04) * (0.5 + hash(j, seed, 61)));
    const U = (j: number): number => 0.26 + (0.74 * j) / M2;
    for (let j = 0; j < M2; j++) for (let i = 0; i < n; i++) {
      const k0 = i / n, k1 = (i + 1) / n, a = tail(j), c = tail(j + 1);
      if (k1 <= Math.min(a, c)) continue;
      const A = q(Math.max(k0, a), U(j)), B = q(Math.max(k0, c), U(j + 1)), C2 = q(Math.max(k1, c), U(j + 1)), D2 = q(Math.max(k1, a), U(j));
      const tag = String(Math.round((k1 - 0.78) * 4.4 + (j >= M2 - 2 ? 0.9 : 0) - (j < 3 ? 0.7 : 0)));
      for (const [x, y, z] of [[A, B, C2], [A, C2, D2]] as const) if (Math.hypot(...cross(sub(y, x), sub(z, x))) > 0.05) g.tri(sh, 'sweep', x, y, z, 0.32, 0, tag);
    }
  }
  const lit = light(g.sc, stuff, C.ax, C.ay, C.w, C.h, lamps, { rim: Q.dead < 0.5, size: K.size });
  // ------------------------------------------------------------------ THE EYES, laid on
  const eyes: [number, number][] = [];
  const fw = HD.way([1, 0, 0]);
  const see = dot3(own, add(mul(g.F, fw[0]), add(mul(g.L, fw[1]), [0, 0, fw[2]])));
  const lone = Q.dead > 0.5;
  if (see > 0.06 && eyesAt.length) {
    const right = lit.at(g.W(X3(5, 0, 6)))[0] >= lit.at(g.W(X3(0, 0, 6)))[0];
    if (foot || (guard && Q.hatOff >= 1)) eyes.push(...drawFace(lit, (f, l, u) => g.W(X3(...city([f, l, u]))), { right, jaw: Q.jaw, eyes: Q.eyes, dead: lone }));
    else for (const p0 of eyesAt) {
      const p = g.W(p0), q = lit.at(p);
      // (slits, no whites: in each the pink of the Hush while he lives)
      if (bow) lay(lit, p, Q.eyes < 0.3 || lone ? ['kkk'] : ['kkk', 'kpk'], { k: lone ? '#6a6088' : '#2a2048', p: Q.eyes > 1.4 ? '#ff7aa4' : '#e8306c' }, 3);
      else if (!lone && Q.eyes > 0.3 && Q.burst <= 0) lay(lit, p, knight ? ['ppp.', 'phhp', '.pp.'] : mir ? ['pp', 'hp', 'pp'] : ['pp'], { p: guard ? MARKS.pink : '#d83c78', h: Q.eyes > 1.4 ? '#ffd0dc' : '#ff80a4' }, knight ? 4 : 3.2);
      if (Q.eyes > 0.3 && !lone && lit.px.d[(Math.round(q[1]) * C.w + Math.round(q[0])) * 4 + 3]) eyes.push([q[0], q[1]]);
    }
  }
  for (const f of flames) if (Q.burn > 0.2) { const q = lit.at(g.W(f)); fires.push([q[0], q[1] - 3]); }
  if (Q.hush > 0.05) {
    const sd = lit.at(g.W(X3(5, 0, 6)))[0] >= lit.at(g.W(X3(0, 0, 6)))[0] ? 1 : -1, z = see > 0 ? 6 : -4;
    // (THE BREATH: out of the Footman's open mouth; out of the Guard's closed helm, through the slit and under the visor's edge)
    if (foot) { const m = lit.at(g.W(X3(3.8, 0, 2.0))); breathOut(lit, m[0] + sd, m[1], m[2] + z, Q.hush, sd, Q.flick, seed, Q.way[0] * sd > 0.5 ? Q.way : null); }
    else if (guard) { const m = lit.at(g.W(X3(6.6, 0, 6.0))); breathOut(lit, m[0] + sd, m[1], m[2] + z, Q.hush, sd, Q.flick, seed, Q.way[0] * sd > 0.5 ? Q.way : null); }
    else { const m = lit.at(g.W(X3(5, 0, 3))); hushOut(lit, m[0] + sd * 2, m[1], m[2] + z, Q.hush, Q.way, Q.flick, seed); }
  }
  let px = lit.px;
  if (mir && Q.crack > 0) cracks(px, Q.crack);
  if (mir && (Q.gate > 0 || Q.into > 0)) px = through(px, C, g, K.size, Q);
  if (mir && Q.burst > 0) px = bursts(px, C, Q.burst);
  return { px, lit, J, eyes: Q.into > 0.4 || Q.burst > 0 ? [] : eyes, fires };
}

// ------------------------------------------------------------------------------------------------ THE QUEEN'S GUARD IS GLASS
const CELL = 9;
/** Whose splinter a dot is: the nearest of a crooked grid's points; and how near it is to the next one's. */
function splinter(x: number, y: number): { i: number; j: number; cx: number; cy: number; gap: number } {
  let a = 1e9, b = 1e9, o = { i: 0, j: 0, cx: 0, cy: 0 };
  const I = Math.floor(x / CELL), Jj = Math.floor(y / (CELL * 1.5));
  for (let i = I - 1; i <= I + 1; i++) for (let j = Jj - 1; j <= Jj + 1; j++) {
    const cx = (i + hash(i, j, 301)) * CELL, cy = (j + hash(i, j, 302)) * CELL * 1.5, d = Math.hypot(x - cx, (y - cy) * 0.62);
    if (d < a) { b = a; a = d; o = { i, j, cx, cy }; } else if (d < b) b = d;
  }
  return { ...o, gap: b - a };
}
/** CRACKS run over her from her breast outward. */
function cracks(p: Px, k: number): void {
  const b = p.bounds(200);
  if (!b) return;
  const mx = b.x + b.w * 0.5, my = b.y + b.h * 0.34;
  for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) {
    const q = (y * p.w + x) * 4;
    if (p.d[q + 3] !== 255 || Math.hypot(x - mx, y - my) > k * b.h * 0.9) continue;
    const s = splinter(x, y);
    if (s.gap < 1.0) p.d.set(hash(s.i, s.j, 7) < 0.5 ? [21, 20, 60, 255] : [255, 255, 254, 255], q);
  }
}
/** SHE SHATTERS: every splinter of her by itself, out and down, over once, and lies; the smaller are gone first. */
function bursts(p: Px, C: Canvas, k: number): Px {
  const out = new Px(p.w, p.h), b = p.bounds(200);
  if (!b) return out;
  const mx = b.x + b.w * 0.5, foot = C.ay;
  const t = k * 1.15;
  for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) {
    const q = (y * p.w + x) * 4;
    if (p.d[q + 3] !== 255) continue;
    const s = splinter(x, y);
    const h1 = hash(s.i, s.j, 11), h2 = hash(s.i, s.j, 12), h3 = hash(s.i, s.j, 13);
    if (h3 < 0.55 * clamp01((k - 0.4) / 0.5)) continue;
    const vx = ((s.cx - mx) * 1.5 + (h1 - 0.5) * 70), vy = -40 * h2 + (s.cy - (b.y + b.h * 0.4)) * 0.3;
    const land = foot + (h2 - 0.5) * 26;
    // (when it is down: solved for its fall)
    const g = 420, fall = Math.max(0, land - s.cy), td = (-vy + Math.sqrt(vy * vy + 2 * g * fall)) / g;
    const tt = Math.min(t, td), down = t >= td;
    const cx = s.cx + vx * tt * (down ? 1 : 1), cy = Math.min(land, s.cy + vy * tt + 0.5 * g * tt * tt);
    const turn = down ? (h1 > 0.5 ? 1 : -1) * 1.3 : (h1 - 0.5) * 9 * tt;
    const dx = x - s.cx, dy = y - s.cy, c = Math.cos(turn), sn = Math.sin(turn);
    const X = Math.round(cx + dx * c - dy * sn), Y = Math.round(cy + (dx * sn + dy * c) * (down ? 0.42 : 1));
    if (X < 1 || Y < 1 || X >= p.w - 1 || Y >= p.h - 1) continue;
    const o = (Y * p.w + X) * 4;
    out.d.set(p.d.subarray(q, q + 4), o);
    if (!down && out.d[o + 7] === 0) out.d.set(p.d.subarray(q, q + 4), o + 4);
  }
  return out;
}
/** THROUGH THE GLASS: a splinter of a mirror as tall as she is stands at her left; she is drawn into it, edge first. */
function through(p: Px, C: Canvas, g: G, size: number, Q: SolPose): Px {
  const out = new Px(p.w, p.h);
  const l = add(mul(g.L, 15), mul(g.F, 2));
  const mx = C.ax + (l[0] + l[1]) * Math.SQRT1_2 * size / 0.866, my = C.ay - (-l[0] + l[1]) * Math.SQRT1_2 * 0.5 * size / 0.866;
  const H2 = 92 * size * Math.min(1, Q.gate * 1.2), Wd = 15 * size * Q.gate;
  const inside = (x: number, y: number): number => { const v = (my + 3 - y) / Math.max(1, H2); if (v < 0 || v > 1) return -1; const e = Wd * (v < 0.16 ? v / 0.16 * 0.8 + 0.1 : v < 0.7 ? 0.9 + 0.1 * Math.sin(v * 9) : (1 - v) / 0.3) * (x > mx ? 1 : 0.82); return e - Math.abs(x - mx - (v - 0.5) * 5); };
  const T = GT.glass.map((c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]);
  if (Q.gate > 0) for (let y = Math.max(0, Math.floor(my - H2 - 4)); y < Math.min(p.h, my + 6); y++) for (let x = Math.max(0, Math.floor(mx - Wd - 3)); x < Math.min(p.w, mx + Wd + 4); x++) {
    const e = inside(x, y);
    if (e < 0) continue;
    const s = ((x + y * 0.55 + Q.flick * 40) % 19 + 19) % 19;
    const t = e < 1.6 ? 6 : e < 3 ? 4 : s < 3 ? 4 : s < 5 ? 3 : y % 23 < 2 ? 2 : 1;
    out.d.set([T[t][0], T[t][1], T[t][2], 255], (y * p.w + x) * 4);
  }
  if (Q.into < 0.999) {
    const k = Q.into, sx = 1 - 0.9 * k;
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
      // (each dot of the picture asks where of her it is from: she is pressed thin toward the glass and drawn to it)
      const x0 = mx + (x - mx) / sx + (C.ax - mx) * 0 - 0;
      const X = Math.round(x0), q = (y * p.w + X) * 4;
      if (X < 0 || X >= p.w || !p.d[q + 3]) continue;
      if (k > 0.45 && inside(x, y) < 1.5) continue;
      out.d.set(p.d.subarray(q, q + 4), (y * p.w + x) * 4);
    }
  }
  return out;
}
/** The end of what he strikes with (`l` lengths out of the right fist, or the left's): for the force card. */
export const tipOf = (who: Soldier, P: SolPose, l: number, left = false): V3 => { const J = jointsOf(FRAMES[who], heldRight(who, P)); return left ? add(J.arm.L.fist, mul(norm(P.left), l)) : add(J.arm.R.fist, mul(norm(P.tool ?? [0, 0, 1]), l)); };
void ({} as Folk);

// ------------------------------------------------------------------------------------------------ WHAT FLIES LOOSE OF THEM, AND WHAT THEY LEAVE
/** Each its own picture: the ways it is seen, its frames, and how high over its own floor point it is painted. */
export const THINGS = {
  pike_fly: { sides: 4, frames: 7, up: 70 }, jav_fly: { sides: 4, frames: 7, up: 70 }, pike_stuck: { sides: 4, frames: 3, up: 0 }, jav_stuck: { sides: 4, frames: 3, up: 0 },
  tray_fly: { sides: 1, frames: 4, up: 70 }, banner: { sides: 1, frames: 12, up: 0 }, banner_struck: { sides: 1, frames: 4, up: 0 }, banner_cut: { sides: 1, frames: 9, up: 0 },
  splinter: { sides: 8, frames: 2, up: 70 }, fire: { sides: 4, frames: 14, up: 0 }, turf: { sides: 1, frames: 8, up: 0 }, slab: { sides: 1, frames: 18, up: 0 },
} as const;
export type Thing = keyof typeof THINGS;
/** (how steeply a thrown shaft goes at each of its seven pictures, degrees up) */
export const PITCH = [24, 14, 4, -8, -20, -34, -50] as const;
export const THING_CANVAS: Canvas = { w: 760, h: 620, ax: 380, ay: 400 };
export function paintThing(t: Thing, side: number, f: number): Px {
  const yaw = THINGS[t].sides === 8 ? side * 45 : [45, 135, -45, 225][side];
  const { fig: g, stuff, of } = begin(yaw);
  const st = (n: GTone, more: Partial<Stuff> = {}): number => of({ tones: GT[n], hollow: 0.18, ...more });
  const M: Mats = { wood: st('wood', { least: 0.3 }), steel: st('steel', { shine: 0.5, least: 0.46 }), edge: st('steel', { least: 0.86 }), gold: st('gold', { shine: 0.5, least: 0.36 }), leather: st('leather', { least: 0.2 }), cloth: st('wine', { hollow: 0.22 }) };
  const up = THINGS[t].up, C = THING_CANVAS;
  let size = 1.12;
  let rim = true;
  let after: ((l: Lit) => void) | null = null;
  if (t === 'pike_fly' || t === 'jav_fly') { const a = PITCH[f] * D, w: V3 = [Math.cos(a), 0, Math.sin(a)]; if (t === 'pike_fly') pike(g, M, add([0, 0, up], mul(w, -10)), w, [0, 1, 0.3], [-8, 0, 0]); else javelin(g, M, add([0, 0, up], mul(w, -5)), w, [0, 1, 0.3]); }
  if (t === 'pike_stuck' || t === 'jav_stuck') {
    const q = [0, 1, -1][f] * 0.05, w = norm([0.5 + q, q * 0.6, -0.86] as V3), L = t === 'pike_stuck' ? 47 : 36;
    const at = add([0, 0, -3], mul(w, -L));
    if (t === 'pike_stuck') pike(g, M, at, w, [0, 1, 0]); else javelin(g, M, at, w, [0, 1, 0]);
  }
  if (t === 'tray_fly') { size = 1.06; const a = (f / 4) * TAU; tray(g, { steel: st('steel', { shine: 0.6, least: 0.3 }), edge: M.edge }, [0, 0, up], [0.22 * Math.cos(a), 0.22 * Math.sin(a), 1]); }
  if (t === 'banner' || t === 'banner_struck' || t === 'banner_cut') {
    size = 1.97;
    const m = { wood: M.wood, gold: M.gold, cloth: st('royal', { hollow: 0.2, least: 0.3 }), wing: st('feather', { least: 0.6 }), steel: M.steel };
    const b = 22;
    // (its cloth broad to the eye: across the picture, a little turned)
    const flat: V3 = [1, 0.3, 0];
    if (t === 'banner') banner(g, m, [0, 0, b], [0, 0, 1], flat, 1, [0, 1.4 * Math.sin((f / 12) * TAU), 0], f / 12);
    else if (t === 'banner_struck') { const k = [0.2, -0.13, 0.07, -0.03][f]; banner(g, m, [k * b, k * b, b], [k, k, 1], flat, 1, [-9 * k, -12 * k, 0], f / 4); } else {
      banner(g, m, [0, 0, b], [0, 0, 1], flat, 1, [0, 0, 0], 0, 1);
      // (the top of it goes over to his left, and lies)
      const k = clamp01(f / 7), a = k * k * 86 * D;
      const w: V3 = [0.25 * Math.sin(a), Math.sin(a), Math.cos(a)];
      const base: V3 = [2 * k, 6 * k, lerp(26, 3, k * k)];
      const m2 = { ...m };
      const F2 = add(base, mul(w, 4));
      const Wy = waysOf(F2, w, [w[0], -w[2] * 0.2, 1]);
      void Wy;
      g.cone(M.wood, 'st2', base, add(base, mul(w, 42)), 1.15, 1.1, 0.2);
      for (const s of [-1, 0, 1]) g.cone(M.gold, 'crown', add(base, mul(w, 41)), add(add(base, mul(w, 46 + (s ? 0 : 2))), mul(norm(cross(w, [1, 0, 0.1])), s * 3.2)), 1.2, 0.3, 0.2);
      // (its cloth lies down in folds beside it)
      const across = norm(cross(w, [0.96, -0.25, 0.1]), [0, 0, 1]);
      const P = (u: number, v: number): V3 => { const q = add(add(base, mul(w, 40 - 24 * v)), mul(across, -(u * 31))); const s = Math.sin(u * 7 + v * 2) * 2.4; return [q[0] + s, q[1], Math.max(1 + Math.abs(s) * 0.7, q[2] - u * 10 * (1 - k))]; };
      for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) quad(g, i === 4 ? M.gold : m2.cloth, 'cl', P(i / 5, j / 3), P(i / 5, (j + 1) / 3), P((i + 1) / 5, (j + 1) / 3), P((i + 1) / 5, j / 3), 0.6);
    }
  }
  if (t === 'splinter') { const m = { glass: st('glass', { least: 0.34, shine: 0.5 }), edge: st('glass', { least: 0.9 }) }; const s: V3 = f ? [0, 0.5, 1] : [0, 1, 0.3]; const W = waysOf([0, 0, up], [1, 0, 0], s); for (const [a, b, c, d] of [[-17, 0, -5, -4.8], [-5, -4.8, 18, -0.6], [-17, 0, -2, 4.4], [-2, 4.4, 18, -0.6]] as const) { g.tri(m.glass, 'g', W.at(a, b), W.at(c, d), W.at(0, 0), 0.6, 0.1); g.cone(m.edge, 'e', W.at(a, b), W.at(c, d), 0.6, 0.5, 0); } }
  if (t === 'turf' || t === 'slab') {
    if (t === 'turf') {
      const q = (f + 0.6) / 8, e = [st('coat', { least: 0.2 }), st('bottle', { least: 0.16 })];
      for (let i = 0; i < 13; i++) { const a = hash(i, 1, 71) * TAU, v = 14 + 30 * hash(i, 2, 71), vz = 70 + 60 * hash(i, 3, 71); const T = q * 0.9; const z = 2 + vz * T - 150 * T * T; if (z < 0.4) continue; const c: V3 = [Math.cos(a) * v * T * 1.6, Math.sin(a) * v * T * 1.6, z], r = (3.4 - 1.6 * q) * (0.6 + hash(i, 4, 71)); const p = (k: number): V3 => add(c, [r * Math.sin(i + k * 2.1 + f), r * Math.cos(i * 2 + k * 2.4 + f * 0.8), r * Math.sin(k * 1.9 + i)]); g.tri(e[i % 2], 'c' + i, p(0), p(1), p(2), 0.7, 0.2); }
    } else {
      // (six broken edges of the floor, each thrown up in three pictures: up, over, lying askew)
      const v = f % 6, k = Math.floor(f / 6), s0 = st('old', { hollow: 0.24, at: (p) => ({ d: -0.9 - (hash(Math.floor(p[0] * 0.5), Math.floor(p[2] * 0.6), 79) < 0.14 ? 1 : 0) }) }), s1 = st('old', { hollow: 0.3, at: () => ({ d: -1.6 }) });
      const lean = -[20, 52, 70][k] * (0.8 + 0.4 * hash(v, 1, 81)) * D, a = (v % 2 ? 1 : -1) * 0.5 + hash(v, 2, 81) * 0.6;
      const L = 11 + 15 * hash(v, 3, 81), w = 7 + 9 * hash(v, 4, 81), hi = [0.7, 1, 0.92][k];
      const out: V3 = [Math.cos(a), Math.sin(a), 0], ac: V3 = [-Math.sin(a), Math.cos(a), 0], u = add(mul(out, Math.sin(lean)), [0, 0, Math.cos(lean)]);
      const P = (x: number, y: number, d: number): V3 => { const q = add(add(mul(ac, x * w), mul(u, y * L * hi)), mul(out, -d * Math.cos(lean))); return [q[0], q[1], Math.max(0.2, q[2] + d * Math.sin(lean) * 0.4)]; };
      const top: readonly (readonly [number, number])[] = [[-1, 0.1], [-0.9, 0.7], [-0.3, 1], [0.4, 0.8], [1, 0.95], [1, 0]]; const T = (i: number, d: number): V3 => P(top[i][0], top[i][1], d);
      for (let i = 0; i + 1 < top.length; i++) { g.tri(s0, 'face', P(0, 0, 0), T(i, 0), T(i + 1, 0), 1.6, 0.2); g.tri(s1, 'under', P(0, 0, -3), T(i, -3), T(i + 1, -3), 0.8, 0.2); }
      rim = false; size = 1;
    }
    rim = false;
  }
  if (t === 'fire') {
    rim = false; size = 1;
    // (thrown off the candles where they strike: a low front of torn fire running out over the floor, high at its edge, gone from behind)
    after = (l) => {
      const q = (f + 1) / 14, out = 24 + 104 * (1 - (1 - Math.min(1, q * 1.7)) ** 2);
      const T: { x: number; y: number; s: number; z: number }[] = [];
      for (let i = 0; i < 21; i++) {
        const a = (-56 + 112 * ((i % 7) + 0.5 * (Math.floor(i / 7) % 2)) / 6.5 + 9 * (hash(i, 5, 91) - 0.5)) * D, ring = Math.floor(i / 7);
        const r = out - ring * 30 * (0.6 + 0.4 * q) - 7 * hash(i, 1, 91);
        const life = clamp01((1 - q) * 1.9 - ring * 0.32 * q - 0.3 * hash(i, 2, 91) * q);
        if (r < 22 || life < 0.1) continue;
        const p = l.at(g.W([Math.cos(a) * r, Math.sin(a) * r, 1]));
        T.push({ x: p[0], y: p[1], z: p[2], s: life * (ring ? 1.5 : 2.7) * (0.6 + 0.7 * hash(i, 3, 91)) });
      }
      T.sort((a, b) => a.y - b.y).forEach((e, i) => blaze(l, e.x, e.y, 999, e.s, [0.5 * Math.sign(e.x - C.ax), -0.86], f / 14 + i * 0.13, i));
    };
    g.cone(M.wood, 'none', [0, 0, -40], [0, 0, -41], 0.1, 0.1);
  }
  const l = light(g.sc, stuff, C.ax, C.ay, C.w, C.h, null, { rim, size });
  after?.(l);
  return l.px;
}
export const thingAnchor = (t: Thing): number => THING_CANVAS.ay - THINGS[t].up * (t === 'tray_fly' ? 1.06 : 1.12);
