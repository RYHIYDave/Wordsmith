// THE CITY'S SECOND HALF ANEW, WHOEVER OF THEM GOES ON TWO FEET (floors 11 to 15): the Hushed Watch (a watchman, a sergeant), the Dredger, the
// Carter, the Orderly, and the keeper of floor 15's hall, once the Bookwarden. Behind the game's CITY_TWO_ANEW, off (godot/scripts/city_two.gd);
// nothing of the game imports this but its bake and its pictures. Built, lit and moved as the city's first half (art/city_folk.ts, city_moves.ts).
//
// WHO THEY ARE is as it was (art/hushed_watch.ts, dredgers.ts, carters.ts, orderlies.ts, bookwardens.ts; the watch's gag, height, halberd and
// lantern are his own picks of 18 Oct and 31 Oct). NEW, each from its outline up:
//  - THE WATCH: a night watchman: a wide kettle hat, a short cape over a long skirted coat, a halberd whose blade is a great half moon, a lantern
//    on a chain. The sergeant: broader, a comb on his helmet, a grey beard under the cloth, a bright breastplate.
//  - THE DREDGER: bent under a creel that stands higher than his head, full of glass; an oilskin hat, long behind; a hook as long as a boat.
//  - THE CARTER: a coachman, as wide as a door: three capes one over another, a flat hat wider than his shoulders, his whip in open coils.
//  - THE ORDERLY: arms like thighs, a small shaven head, a long hide apron, a mallet as big as his chest on his shoulder.
//  - THE KEEPER OF THE HEADS: plate, slabs of broken marble for shoulders, a white mask struck out with one black stroke; his flail is the marble
//    head of a statue on a chain. No book, no page.
import { D, TAU, clamp01, dot3, hash, jointsOf, len3, lerp, lerp3, mod, seg } from './desert_kit';
import type { Canvas, Frame, Joints, Seg } from './desert_kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { lay, light, rgb } from './cult_light';
import type { Lit, Stuff } from './cult_light';
import { begin, skirt } from './cult_anew';
import { DOZES } from './city_moves';
import { FOLK_FRAME, REST, enlist, hushOut, vnoise } from './city_folk';
import type { CityPose } from './city_folk';
import { PT } from './palace_folk';
import type { Px } from '../engine/px';

export type Two = 'watchman' | 'sergeant' | 'dredger' | 'carter' | 'orderly' | 'keeper';
export const TWOS: readonly Two[] = ['watchman', 'sergeant', 'dredger', 'carter', 'orderly', 'keeper'];
export const TWO_CANVAS: Canvas = { w: 440, h: 360, ax: 220, ay: 230 };

export const CT = {
  ...PT,
  slate: ['#0e1030', '#1a2148', '#2c3a64', '#475a84', '#6c82a4', '#9db0c4', '#dce6ea'],
  ochre: ['#22122e', '#432538', '#6e4340', '#9a6a46', '#be9254', '#dcbc7c', '#f8e6b4'],
  oil: ['#0c1028', '#18203c', '#2c3848', '#4c5a4c', '#788258', '#a8ac78', '#e2e0b4'],
  hide: ['#1a0e2a', '#321c38', '#553444', '#80564e', '#aa7e62', '#cfaa84', '#f0dab4'],
  coat: ['#100a24', '#201638', '#38284c', '#574058', '#7c6068', '#a68a84', '#d8c4b0'],
  lacquer: ['#0a0a20', '#14153a', '#242856', '#3c4478', '#606c9c', '#96a4c4', '#dfe8f4'],
  marble: ['#1e1a3c', '#3a3464', '#5e5888', '#88849f', '#aeaab6', '#cfcac6', '#ece6da'],
  plate: ['#08081a', '#101132', '#1c1e4a', '#2e3364', '#4a5282', '#7682a6', '#b4c2d8'],
  pave: ['#13111d', '#242231', '#393644', '#534f5b', '#716c75', '#959092', '#beb8b3'],
  pavel: ['#191622', '#2e2a36', '#48434d', '#655f66', '#867f82', '#aaa29f', '#d0c8c0'],
  wicker: ['#1c1030', '#382238', '#5e3c3e', '#8a6248', '#b48c5c', '#d8b884', '#f6e4b8'],
  jar: ['#2a2450', '#3e4470', '#5c6c92', '#8a9cb4', '#c08aa8', '#f0b4c4', '#ffffff'],
  fire: ['#8a3030', '#c05030', '#e88040', '#ffb050', '#ffd880', '#fff0b8', '#ffffff'],
  beard: ['#221c3c', '#403858', '#686078', '#949098', '#bebab8', '#e0dcd2', '#fcfaf0'],
} as const;
export type CTone = keyof typeof CT;
export const TWO_COLOURS: Record<Two, readonly Partial<Record<CTone, CTone>>[]> = {
  watchman: [{}, { slate: 'coat', ochre: 'slate' }, { ochre: 'hide', hair: 'grey' }],
  sergeant: [{}, { ochre: 'coat' }, { ochre: 'slate', slate: 'hide' }],
  dredger: [{}, { oil: 'hide', wicker: 'grey' }, { oil: 'slate' }],
  carter: [{}, { coat: 'slate' }, { coat: 'hide', dark: 'leather' }],
  orderly: [{}, { hide: 'linen' }, { hide: 'grey', wicker: 'hide' }],
  keeper: [{}, { ochre: 'coat' }, { ochre: 'slate' }],
};

export const LASH_N = 20;
export interface TwoPose extends CityPose {
  /** The left hand on the haft: how far up it from the right one; 1: there, 0: where `handL` says. */
  two: number;
  grip: number;
  /** The weapon let go of (over 0.5): where the place of the right fist on it is; its way is `tool` still. */
  loose: number;
  wAt: V3;
  /** The lantern: 1 on his belt, 2 in his left hand, 0 gone. The way it hangs. */
  lamp: number;
  lampWay: V3;
  /** The whip's lash, from the stock's end on. */
  lash: readonly V3[];
  /** The marble head: its middle, the way its face looks, the way its crown is; how much its chain sags. */
  ball: V3;
  ballF: V3;
  ballU: V3;
  sag: number;
  /** The jars in the creel: 1 whole, 0 burst. The net: 1 on his shoulder, 2 in his hand, 0 gone. */
  jars: number;
  net: number;
  /** The marble head hangs from the haft (1) or is where `ball` says (0). The whip is in its coils (1) or where `lash` says. */
  hang: number;
  coiled: number;
  /** The voices going up out of the creel. The creel off his back (over 0.5): pitched so far, moved so. */
  pour: number;
  creel: number;
  creelTo: V3;
  creelLean: number;
}
interface Build { wide: number; deep: number; arm: number; belly: number; size: number; long: number; rx: number; ry: number; head: number }
export const TWO_BUILD: Record<Two, Build> = {
  watchman: { wide: 1.24, deep: 1.1, arm: 1.2, belly: 0, size: 1.2, long: 17, rx: 9.4, ry: 11, head: 0.86 },
  sergeant: { wide: 1.44, deep: 1.24, arm: 1.35, belly: 0.4, size: 1.2, long: 15, rx: 9.6, ry: 12, head: 0.86 },
  dredger: { wide: 1.16, deep: 1.1, arm: 1.2, belly: 0, size: 1.14, long: 13, rx: 9.4, ry: 11, head: 0.88 },
  carter: { wide: 1.36, deep: 1.3, arm: 1.25, belly: 0.9, size: 1.16, long: 24, rx: 12.5, ry: 15, head: 0.86 },
  orderly: { wide: 1.56, deep: 1.26, arm: 1.85, belly: 0.5, size: 1.2, long: 20, rx: 8.6, ry: 10.4, head: 0.8 },
  keeper: { wide: 1.5, deep: 1.3, arm: 1.4, belly: 0, size: 1.24, long: 19, rx: 9, ry: 11.4, head: 0.96 },
};
const frameOf = (w: Two): Frame => ({ ...FOLK_FRAME, shoulder: [0, 7 * TWO_BUILD[w].wide, 44], hipOut: 4 });

/** From the right fist: the halberd's butt, its blade's middle and its point; the boathook's butt and point; the mallet's head. */
export const HALB = { butt: 27, blade: 33, top: 47 } as const;
export const HOOK = { butt: 20, tip: 68 } as const;
export const MALL = { butt: 11, head: 30, r: 7.4, half: 9.6 } as const;
export const FLAIL = { butt: 6, end: 13, chain: 19 } as const;

const coil: V3[] = Array.from({ length: LASH_N }, (_, i) => { const a = (i / (LASH_N - 1)) * TAU * 1.85 + 0.2; const r = 9.6 - i * 0.14; return [15 + Math.sin(a) * r * 0.62 + i * 0.16, -21 - Math.sin(a) * r * 0.72 - i * 0.14, 24 + Math.cos(a) * r * 1.05] as V3; });
export const COIL = coil;
const BASE: TwoPose = { ...REST.porter, two: 0, grip: 0, loose: 0, wAt: [0, 0, 0], lamp: 0, lampWay: [0, 0, -1], lash: coil, ball: [20, -20, 14], ballF: [1, 0, 0], ballU: [0, 0, 1], sag: 0, jars: 1, net: 0, hang: 0, coiled: 0, pour: 0, creel: 0, creelTo: [0, 0, 0], creelLean: 0, openL: 0.4, openR: 0 };
export const TREST: Record<Two, TwoPose> = {
  // (planted, the halberd upright beside him in his right hand, the other out from his side)
  watchman: { ...BASE, hip: [0, 0, -0.8], hips: [2, 0, 6], chest: [6, 0, 6], head: [-6, 0, -6], footR: [-5, -5.4, 2.2], footL: [5, 5.4, 2.2], handR: [10, -18, 34], handL: [10, 16, 27], elbowR: [-0.5, -1, -0.2], elbowL: [-0.7, 0.9, -0.2], tool: norm([0.02, -0.1, 1]), flat: [1, 0, 0], lamp: 1 },
  sergeant: { ...BASE, hip: [0, 0, -1], hips: [0, 0, -8], chest: [4, 0, -6], head: [-4, 0, 8], footR: [-5, -6.2, 2.2], footL: [6, 6, 2.2], handR: [10, -20, 35], handL: [10, 14, 30], elbowR: [-0.5, -1, -0.2], elbowL: [-0.6, 1, 0], openL: 0, tool: norm([0.04, -0.14, 1]), flat: [1, 0, 0], lamp: 1 },
  // (bent under what he carries, the pole across him in both hands)
  dredger: { ...BASE, hip: [-2, 0, -4], hips: [14, 0, -10], chest: [24, 0, -8], head: [-34, 0, 8], footR: [-7, -5.6, 2.2], footL: [6, 5.4, 2.2], handR: [13, -13, 25], handL: [14, -10, 38], elbowR: [-0.8, -0.8, 0], elbowL: [-0.2, 0.8, -0.8], tool: norm([0.12, -0.13, 1]), flat: [1, -0.4, 0], two: 12, grip: 1, net: 1 },
  // (wide, leaning back a little on his heels, the whip in its coils held out from him)
  carter: { ...BASE, hip: [0, 0, -1], hips: [-2, 0, 8], chest: [6, 0, 8], head: [-4, 0, -8], footR: [-5, -6.4, 2.2], footL: [6, 6, 2.2], handR: [12, -18, 33], handL: [13, 13, 29], elbowR: [-0.4, -1, 0], elbowL: [-0.6, 1, 0], openL: 0.2, tool: norm([0.25, -0.35, 1]), coiled: 1 },
  // (the mallet's head on his right shoulder, the haft in his fist before his breast)
  orderly: { ...BASE, hip: [0, 0, -1.4], hips: [2, 0, 8], chest: [8, 0, 6], head: [-8, 0, -4], footR: [-6, -6.6, 2.2], footL: [6, 6.4, 2.2], handR: [15, -13, 31], handL: [11, 21, 27], elbowR: [-0.3, -1, -0.5], elbowL: [-0.6, 1, 0], openL: 0.5, tool: norm([-0.66, -0.3, 0.9]), flat: [0.86, 0, 0.7] },
  keeper: { ...BASE, hip: [0, 0, -1.2], hips: [2, 0, 8], chest: [6, 0, 8], head: [-4, 0, -8], footR: [-6, -6.4, 2.2], footL: [6, 6.2, 2.2], handR: [15, -18, 36], handL: [11, 17, 27], elbowR: [-0.4, -1, -0.3], elbowL: [-0.6, 1, 0], openL: 0, tool: norm([0.6, -0.5, 0.36]), ball: [23, -25, 18], ballF: [1, 0.1, 0.05], hang: 1 },
};
for (const w of TWOS) enlist(w, frameOf(w), TREST[w]);
{
  const Z = DOZES as Record<string, Partial<TwoPose>>;
  const nod: Partial<TwoPose> = { hip: [1, 0, -1.6], hips: [6, 0, 0], chest: [22, 3, 0], head: [30, 5, 4], eyes: 0, hush: 0 };
  // (each asleep on his feet, leaning on what he has)
  Z.watchman = { ...nod, handR: [17, -7, 38], handL: [17, -3, 44], openL: 0, tool: norm([0, 0.02, 1]), two: 6, grip: 1 };
  Z.sergeant = { ...nod, handR: [18, -7, 38], handL: [18, -3, 44], openL: 0, tool: norm([0, 0.02, 1]), two: 6, grip: 1 };
  Z.dredger = { ...nod, hip: [-1, 0, -4], hips: [16, 0, 0], chest: [32, 0, 0], head: [16, 5, 0], handR: [22, -8, 26], tool: norm([0.02, 0.0, 1]), two: 9, grip: 1 };
  Z.carter = { ...nod, handR: [12, -15, 30], handL: [13, 9, 26], chest: [20, 0, 0], coiled: 1 };
  // (the mallet stood on its head before him, both hands on the haft's end)
  Z.orderly = { ...nod, chest: [24, 0, 0], handR: [19, -4, 34.6], handL: [18, 4, 36], openL: 0.1, tool: norm([0.06, 0, -1]), flat: [1, 0.3, 0] };
  Z.keeper = { ...nod, handR: [15, -14, 32], tool: norm([0.66, -0.1, -0.2]), ballF: [1, 0, 0.2], handL: [12, 12, 25] };
}

type G = ReturnType<typeof begin>['fig'];
const acrossOf = (d: V3, flat: V3): V3 => norm(sub(flat, mul(d, dot3(flat, d))), [0, 1, 0]);

/** THE HALBERD: its blade one great half moon, its edge ground white; a hook behind it, a point over it. */
function halberd(g: G, m: { wood: number; iron: number; edge: number; cloth: number }, f: V3, way: V3, flat: V3): void {
  const d = norm(way), s = acrossOf(d, flat);
  const at = (a: number, b = 0): V3 => add(add(f, mul(d, a)), mul(s, b));
  g.cone(m.wood, 'haft', at(-HALB.butt), at(HALB.top - 12), 1.15, 1.15, 0.2);
  g.cone(m.iron, 'shoe', at(-HALB.butt - 1), at(-HALB.butt + 4), 1.0, 1.45, 0);
  g.cone(m.iron, 'socket', at(HALB.blade - 9), at(HALB.blade + 7), 1.5, 1.5, 0);
  g.cone(m.iron, 'point', at(HALB.blade + 6), at(HALB.top), 1.5, 0.25, 0.2);
  const N = 8, P: V3[] = [], I: V3[] = [];
  for (let i = 0; i <= N; i++) {
    const k = i / N * 2 - 1;
    P.push(at(HALB.blade - 0.5 + k * 11.5, 11.4 - 8.4 * k * k));
    I.push(at(HALB.blade - 0.5 + k * 7.4, 1.2 + 3.4 * Math.abs(k) ** 1.5));
  }
  for (let i = 0; i < N; i++) {
    g.tri(m.iron, 'blade', I[i], P[i], P[i + 1], 0.62, 0.2); g.tri(m.iron, 'blade', I[i], P[i + 1], I[i + 1], 0.62, 0.2);
    g.cone(m.edge, 'edge', P[i], P[i + 1], 0.75, 0.75, 0);
  }
  g.tri(m.iron, 'spur', at(HALB.blade + 3, -1), at(HALB.blade - 3, -1), at(HALB.blade - 4, -8.6), 0.6, 0.2);
  g.ellOn(m.cloth, 'bind', at(HALB.blade - 10.4), mul(d, 2.2), mul(s, 1.9), mul(cross(d, s), 1.9), 0);
}
/** THE BOATHOOK: a leaf of iron and a great barbed hook that comes back beside it. */
function boathook(g: G, m: { wood: number; iron: number; edge: number }, f: V3, way: V3, flat: V3): void {
  const d = norm(way), s = acrossOf(d, flat);
  const at = (a: number, b = 0): V3 => add(add(f, mul(d, a)), mul(s, b));
  const T = HOOK.tip;
  g.cone(m.wood, 'haft', at(-HOOK.butt), at(T - 11), 1.15, 1.15, 0.2);
  for (const k of [T - 26, T - 24.4, 4]) g.cone(m.iron, 'ring' + k, at(k), at(k + 1), 1.5, 1.5, 0);
  g.cone(m.iron, 'socket', at(T - 14), at(T - 7), 1.55, 1.4, 0);
  g.tri(m.iron, 'leaf', at(T - 8, -2), at(T - 8, 2), at(T, 0), 0.6, 0.2);
  g.cone(m.edge, 'leafe', at(T - 7, 1.8), at(T, 0), 0.5, 0.4, 0);
  const H: readonly (readonly [number, number])[] = [[T - 10, 0], [T - 5.4, 4.2], [T - 6.4, 9.6], [T - 12, 11.8], [T - 18.6, 9.4]];
  g.rod(m.iron, 'hook', H.map(([a, b]) => at(a, b)), [1.5, 1.6, 1.5, 1.2, 0.3], 0.3);
  g.cone(m.edge, 'barb', at(T - 13, 11.4), at(T - 18.6, 9.4), 0.7, 0.35, 0);
}
/** THE MALLET: a block of ash bound with two broad hoops; `flat` is the way its head lies. */
function mallet(g: G, m: { wood: number; head: number; iron: number }, f: V3, way: V3, flat: V3): void {
  const d = norm(way), s = acrossOf(d, flat);
  const at = (a: number, b = 0): V3 => add(add(f, mul(d, a)), mul(s, b));
  const { head: H, r, half } = MALL;
  g.cone(m.wood, 'haft', at(-MALL.butt), at(H + 4), 1.35, 1.35, 0.2);
  g.ellOn(m.iron, 'knob', at(-MALL.butt), mul(d, 1.6), mul(s, 1.9), mul(cross(d, s), 1.9), 0);
  g.boxOn(m.head, 'head', at(H), mul(s, half), mul(d, r * 0.93), mul(cross(d, s), r * 0.93), 2.6, 0.2);
  for (const o of [-0.62, 0.62]) g.boxOn(m.iron, 'hoop' + o, at(H, half * o), mul(s, 1.5), mul(d, r + 0.5), mul(cross(d, s), r + 0.5), 2.9, 0);
}
/** A MARBLE HEAD off a statue: curls, a brow, a long nose, a beard, a broken neck; struck through with one black stroke from brow to jaw. `k` its size. */
export function marbleHead(g: G, m: { stone: number; dark: number; hair?: number }, c: V3, face: V3, up: V3, k = 1, piece = 'bust'): void {
  const u = norm(up), f = acrossOf(u, face), l = cross(u, f);
  const at = (x: number, y: number, z: number): V3 => add(c, add(mul(f, x * k), add(mul(l, y * k), mul(u, z * k))));
  const e = (n: string, x: number, y: number, z: number, a: number, b: number, h: number, bl = 0.8, mm = m.stone): void => g.ellOn(mm, piece + n, at(x, y, z), mul(f, a * k), mul(l, b * k), mul(u, h * k), bl);
  // (its planes are a carver's: a high round skull, a flat brow, a straight nose, a heavy jaw; the hair a cap of broad locks. Its eyes, its mouth
  // and the stroke across it are laid on: `headFace`)
  const h = m.hair ?? m.stone;
  e('', -0.4, 0, 1.6, 5.6, 4.7, 5.6);
  g.boxOn(m.stone, piece, at(2.8, 0, -1.4), mul(f, 3.0 * k), mul(l, 3.9 * k), mul(u, 4.6 * k), 1.7 * k, 0.8);
  g.boxOn(m.stone, piece, at(3.2, 0, -6.2), mul(f, 2.8 * k), mul(l, 2.8 * k), mul(u, 1.9 * k), 1.3 * k, 0.8);
  // (the brow a ledge, the nose a wedge that stands well out, the eyes two holes under the one beside the other)
  g.boxOn(m.stone, piece + 'brow', at(5.6, 0, 2.7), mul(f, 1.5 * k), mul(l, 4.2 * k), mul(u, 0.85 * k), 0.4 * k, 0);
  g.cone(m.stone, piece + 'nose', at(6.2, 0, 2.2), at(8.8, 0, -2.4), 0.8 * k, 1.5 * k, 0);
  for (const s of [1, -1]) { e('eye' + s, 5.5, s * 2.35, 0.2, 1.0, 1.55, 1.6, 0, m.dark); e('ear' + s, -0.4, s * 4.9, -0.6, 1.5, 0.9, 2.2, 0); }
  e('mouth', 5.7, 0, -4.9, 0.7, 2.0, 0.7, 0, m.dark);
  // (a cap of hair of the same stone, dirtier, low on the nape, its edge over the brow in one row of curls)
  e('hair', -1.5, 0, 3.0, 5.8, 5.3, 5.4, 0.4, h); e('hair', -3.6, 0, -2.0, 3.4, 4.4, 4.2, 1.2, h);
  for (let i = 0; i < 5; i++) { const a = (-64 + 32 * i) * D; e('hair', Math.cos(a) * 4.7 - 0.2, Math.sin(a) * 4.7, 5.2, 1.7, 1.7, 1.5, 0.3, h); }
  g.cone(m.stone, piece + 'neck', at(-0.8, 0, -5), at(-1.2, 0, -10.6), 3.1 * k, 3.7 * k, 0.6);
}
/** Its eyes, its mouth, the black stroke: laid on the picture where they are seen. */
export function headFace(L: Lit, g: G, c: V3, face: V3, up: V3, k = 1): void {
  const u = norm(up), f = acrossOf(u, face), l = cross(u, f);
  const own: V3 = norm([1, -1, Math.SQRT2 * Math.tan(30 * D)]);
  const w = g.whole.way(f);
  if (dot3(own, add(mul(g.F, w[0]), add(mul(g.L, w[1]), [0, 0, w[2]]))) < 0.12) return;
  const at = (x: number, y: number, z: number): V3 => g.W(add(c, add(mul(f, x * k), add(mul(l, y * k), mul(u, z * k)))));
  for (const s of [1, -1]) lay(L, at(6.3, s * 2.3, 0.4), ['kk', 'kk'], { k: '#140c2c' }, 3);
  // (one stroke of the brush, from over the one eye to under the jaw)
  for (let i = 0; i <= 12; i++) { const q = i / 12; lay(L, at(7.4 - 2.6 * Math.abs(q - 0.5), 4.4 - 8 * q, 5 - 12.6 * q), i < 2 || i > 10 ? ['k'] : ['kk'], { k: '#08050f' }, 5); }
}
/** A CHAIN: links by turns broadside and on edge, from one end to the other, sagging. */
export function chain(g: G, m: number, a: V3, b: V3, sag: number, r = 1): void {
  const L = len3(sub(b, a)) + sag * 0.7, n = Math.max(2, Math.round(L / (3.1 * r)));
  const p = (k: number): V3 => { const q = lerp3(a, b, k); return [q[0], q[1], Math.max(1, q[2] - sag * 4 * k * (1 - k))]; };
  for (let i = 0; i < n; i++) {
    const u = p(i / n), v = p((i + 1) / n), d = norm(sub(v, u)), x = norm(cross(d, [0.3, 0.2, 1]), [0, 1, 0]), y = cross(d, x);
    const w = i % 2 ? x : y, h = i % 2 ? y : x, c = lerp3(u, v, 0.5), hl = (len3(sub(v, u)) / 2 + 0.5);
    g.boxOn(m, 'link' + i, c, mul(d, hl), mul(w, 1.5 * r), mul(h, 0.62 * r), 0.5, 0);
  }
}
/** THE LANTERN of the watch, hung from `p`: a cage of black iron, a roof, a warm flame. */
export function lantern(g: G, m: { iron: number; glow: number }, p: V3, way: V3, k = 1): V3 {
  const d = norm(way), s = norm(cross(d, [1, 0.2, 0.1])), n = cross(d, s);
  const at = (a: number, x = 0, y = 0): V3 => add(p, add(mul(d, a * k), add(mul(s, x * k), mul(n, y * k))));
  g.cone(m.iron, 'bail', p, at(3), 0.6 * k, 0.6 * k, 0);
  g.cone(m.iron, 'roof', at(3), at(5.4), 0.9 * k, 3.4 * k, 0);
  g.cone(m.glow, 'flame', at(6.2), at(11.4), 2.9 * k, 3.1 * k, 0.4);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.6; g.cone(m.iron, 'bar' + i, at(5.4, Math.cos(a) * 3.4, Math.sin(a) * 3.4), at(12.4, Math.cos(a) * 3.5, Math.sin(a) * 3.5), 0.42 * k, 0.42 * k, 0); }
  g.cone(m.iron, 'foot', at(12.2), at(13), 3.3 * k, 3.3 * k, 0);
  return at(9);
}

export const CHAIN = 14.4 + 9.2;
/** His pose with the left hand where it takes the haft, and what hangs from his weapon hanging there. */
export function settle(who: Two, Q0: TwoPose): TwoPose {
  let Q = Q0;
  if (Q.tool && (who === 'keeper' || who === 'carter')) {
    const f = Q.loose > 0.5 ? Q.wAt : jointsOf(frameOf(who), Q).arm.R.fist, d = norm(Q.tool);
    if (who === 'carter' && Q.coiled > 0) { const o = sub(f, TREST.carter.handR); const swing = (p: V3): V3 => [Q.trail[0] * 0.02 * Math.max(0, 34 - p[2]), Q.trail[1] * 0.02 * Math.max(0, 34 - p[2]), 0]; Q = { ...Q, lash: Q.lash.map((p, i) => lerp3(p, add(add(coil[i], o), swing(coil[i])), clamp01(Q.coiled))) }; }
    if (who === 'keeper') {
      const e = add(f, mul(d, FLAIL.end));
      const low: V3 = [e[0] + Q.trail[0] * 0.5, e[1] + Q.trail[1] * 0.5, Math.max(14.6, e[2] - CHAIN)];
      const ball = lerp3(Q.ball, low, clamp01(Q.hang)), v = sub(e, ball), far = len3(v);
      Q = { ...Q, ball, ballU: Q.jars < 0.5 ? Q.ballU : ball[2] < 13 && far < CHAIN + 6 ? norm(add(Q.ballU, [0, 0, 0.2])) : norm(v), sag: Math.max(0, (CHAIN - far) * 0.35) };
    }
  }
  if (Q.grip < 0.01 || !Q.tool || Q.loose > 0.5) return Q;
  const J = jointsOf(frameOf(who), Q);
  // (where his left arm does not reach, the hand slides along the haft to the nearest place it does)
  const B = frameOf(who), top = J.arm.L.top, d = norm(Q.tool), far = B.armUp + B.armFore - 0.5;
  let two = Q.two;
  const off = (k: number): number => len3(sub(add(J.arm.R.fist, mul(d, k)), top)) - far;
  if (off(two) > 0) { let b = two, bd = off(two); for (let o = 0.5; o <= 12; o += 0.5) for (const k of [Q.two - o, Q.two + o]) if (Math.abs(k) >= 3.4 && Math.sign(k) === Math.sign(Q.two) && bd > 0 && off(k) < bd - 0.02) { b = k; bd = off(k); } two = b; }
  return { ...Q, two, handL: lerp3(Q.handL, add(J.arm.R.fist, mul(d, two)), clamp01(Q.grip)) };
}
export interface TwoDrawn { px: Px; lit: Lit; J: Joints; eyes: readonly (readonly [number, number])[]; lamp: readonly [number, number] | null; mouth: readonly [number, number] }

export function paintTwo(who: Two, yaw: number, Q0: TwoPose, C: Canvas = TWO_CANVAS, trail: Path = []): TwoDrawn {
  const { fig: g, stuff, of } = begin(yaw);
  const B = frameOf(who), K = TWO_BUILD[who];
  const W = K.wide, De = K.deep, watch = who === 'watchman' || who === 'sergeant', sarge = who === 'sergeant';
  const masked = who === 'dredger' || who === 'carter' || who === 'keeper';
  const seed = TWOS.indexOf(who) * 6 + 4;
  let Q = settle(who, Q0);
  if (Q.over || Q.by[0] || Q.by[1] || Q.by[2]) g.whole = seg([0, 0, 28], Q.over, 0, 0, Q.by);
  const own: V3 = norm([1, -1, Math.SQRT2 * Math.tan(30 * D)]);
  if (Q.dead < 0.5 && dot3(g.F, own) > 0) Q = { ...Q, head: [Q.head[0], Q.head[1], Q.head[2] + (dot3(g.L, own) > 0 ? 14 : -14)] };
  if (who === 'keeper' && Q.dead < 0.5) {
    // (the head turns on its chain, and shows its face: three quarters to the eye, into the light, whichever way he goes)
    const eye: V3 = [dot3(own, g.F), dot3(own, g.L), own[2]], u = norm(Q.ballU), f = acrossOf(u, eye), sd = cross(u, f), w = add(mul(g.F, sd[0]), mul(g.L, sd[1])), t = w[0] + w[1] > 0 ? -0.5 : 0.5;
    Q = { ...Q, ballF: add(mul(f, Math.cos(t)), mul(sd, Math.sin(t))) };
  }
  const J = jointsOf(B, Q);
  const memo = new Map<string, number>();
  const st = (t: CTone, more: Partial<Stuff> = {}, key = ''): number => { const k = t + key; let m = memo.get(k); if (m === undefined || (Object.keys(more).length && !key)) { m = of({ tones: CT[t], hollow: 0.18, ...more }); memo.set(k, m); } return m; };
  const face = st('face', { least: 0.6, hollow: 0.08 }, 'f');
  const skin = st(who === 'orderly' ? 'tan' : 'face', { hollow: 0.2, least: 0.24 }, 's');
  const gag = st(who === 'orderly' ? 'band' : 'gag', { least: 0.5, hollow: 0.1, at: (p) => ({ d: mod(p[2] * 1.1 + p[1] * 0.25, 2.3) < 0.5 ? -0.8 : 0 }) }, 'g');
  const iron = st('iron', { shine: 0.5, least: 0.36 }, 'i');
  const edge = st('iron', { least: 0.86 }, 'e');
  const black = st('dark', { shine: 0.3 }, 'b');
  const wood = st('leather', { least: 0.34 }, 'w');
  const leather = st('leather', { shine: 0.14 }, 'l');
  const boot = st('dark', { shine: 0.25 }, 'bt');
  const brass = st('mustard', { shine: 0.5, least: 0.5 }, 'br');
  const inside = st('black', {}, 'in');
  const worn = (n: number, by: number) => (p: V3): { d: number } => ({ d: hash(Math.floor(p[0] * 0.5), Math.floor(p[2] * 0.5 + p[1] * 0.4), n) < 0.13 ? by : 0 });
  const main = watch ? st('slate', { hollow: 0.24 }, 'm') : who === 'dredger' ? st('oil', { shine: 0.42, hollow: 0.24, at: worn(5, -1) }, 'm') : who === 'carter' ? st('coat', { hollow: 0.26, at: worn(8, -0.8) }, 'm')
    : who === 'orderly' ? st('linen', { hollow: 0.2 }, 'm') : st('plate', { shine: 0.5, least: 0.12 }, 'm');
  const second = watch ? st('ochre', { hollow: 0.22 }, '2') : who === 'keeper' ? st('ochre', { hollow: 0.24 }, '2') : who === 'orderly' ? st('hide', { shine: 0.12, hollow: 0.22, at: (p) => ({ d: hash(Math.floor(p[1] / 3 + p[0] / 3), Math.floor(p[2] / 4), 3) < 0.16 ? -1.3 : 0 }) }, '2') : main;
  const hx = J.hips.way([1, 0, 0]), hy = J.hips.way([0, 1, 0]);
  const cx = J.chest.way([1, 0, 0]), cy = J.chest.way([0, 1, 0]);
  const belt0 = J.hips.to([0, 0, 31.5]);
  const belt: V3 = [belt0[0], belt0[1], Math.max(3.6, belt0[2])];
  const feet = lerp3(J.leg.R.ankle, J.leg.L.ankle, 0.5), knees = lerp3(J.leg.R.knee, J.leg.L.knee, 0.5);
  // ------------------------------------------------------------------ LEGS AND FEET
  const thick = who === 'orderly' || who === 'keeper' ? 1.22 : 1.1;
  const breech = who === 'keeper' ? main : who === 'orderly' ? st('grey', {}, 'bh') : who === 'dredger' ? st('leather', { shine: 0.4 }, 'wd') : st('brown', {}, 'bh');
  for (const s of ['R', 'L'] as const) {
    const l = J.leg[s], o = l.out * D, toe: V3 = [Math.cos(o), Math.sin(o), 0], up = l.toe * D;
    const lie = clamp01((9 - Math.abs(l.knee[2] - l.ankle[2])) / 7) * (Q.dead > 0.5 ? 1 : 0);
    const upw: V3 = lie > 0.4 ? norm(add([0, 0, l.toe > 90 ? -1 : 1], mul(norm(sub(l.ankle, l.knee)), 0.35))) : [0, 0, 0];
    const heel = lie > 0.4 ? add(l.ankle, mul(upw, -1.4)) : add(l.ankle, [-toe[0] * 1.6 * Math.cos(up), -toe[1] * 1.6 * Math.cos(up), -1.0 + Math.sin(up) * 0.6]);
    const ball = lie > 0.4 ? add(l.ankle, mul(upw, 4)) : add(l.ankle, [toe[0] * 4.2 * Math.cos(up), toe[1] * 4.2 * Math.cos(up), -1.1 - Math.sin(up) * 3.4]);
    const tip = lie > 0.4 ? add(l.ankle, mul(upw, 5.6)) : add(ball, [toe[0] * 1.9, toe[1] * 1.9, -0.1]);
    g.cone(breech, 'breech' + s, l.hip, l.knee, 4.0 * De, 3.1 * thick, 1);
    g.ellOn(breech, 'breech' + s, l.knee, [2.9 * thick, 0, 0], [0, 2.9 * thick, 0], [0, 0, 2.6 * thick], 0.8);
    const lm = who === 'dredger' || who === 'keeper' ? breech : boot;
    const calf = lerp3(l.knee, l.ankle, 0.4);
    g.cone(lm, 'leg' + s, lerp3(l.knee, l.ankle, 0.12), calf, 2.9 * thick, 3.0 * thick, 0.8);
    g.cone(lm, 'leg' + s, calf, l.ankle, 3.0 * thick, 1.9 * thick, 0.8);
    if (who === 'keeper') g.ellOn(st('marble', { least: 0.3 }, 'k'), 'knee' + s, add(l.knee, mul(norm(sub(l.knee, lerp3(l.hip, l.ankle, 0.5))), 1.6)), [2.6, 0, 0], [0, 3, 0], [0, 0, 3.2], 0);
    else if (who !== 'orderly') g.cone(who === 'dredger' ? main : leather, 'top' + s, lerp3(l.knee, l.ankle, 0.04), lerp3(l.knee, l.ankle, 0.22), 3.7 * thick, 3.5 * thick, 0);
    const fat = 1.42 * (who === 'keeper' ? 1.1 : 1);
    g.cone(who === 'keeper' ? main : boot, 'foot' + s, l.ankle, heel, 1.6 * fat, 1.4 * fat, 0.8);
    g.cone(who === 'keeper' ? main : boot, 'foot' + s, heel, ball, 1.4 * fat, 1.8 * fat, 0.8);
    g.cone(who === 'keeper' ? main : boot, 'foot' + s, ball, tip, 1.7 * fat, 1.15 * fat, 0.5);
  }
  // ------------------------------------------------------------------ WHAT HANGS FROM THE BELT
  const hangs = (piece: string, m: number, top: V3, long: number, rx: number, ry: number, more: Partial<Parameters<typeof skirt>[3]> = {}, tw = 1): V3[][] => {
    const drop = Math.max(1, top[2]);
    const spare = Math.sqrt(Math.max(0, long * long - Math.min(long, drop) ** 2));
    const full = long > 20;
    const ld = sub(feet, top);
    const lying = clamp01((Math.hypot(ld[0], ld[1]) - 11) / 12) * clamp01((19 - drop) / 8);
    const legs = [{ p: J.leg.R.knee, r: 4.4 * De }, { p: J.leg.L.knee, r: 4.4 * De }, ...(full ? [{ p: lerp3(J.leg.R.knee, J.leg.R.ankle, 0.7), r: 4 }, { p: lerp3(J.leg.L.knee, J.leg.L.ankle, 0.7), r: 4 }] : [])];
    if (lying > 0.3) for (const s of ['R', 'L'] as const) { const l = J.leg[s]; for (const k of [0.4, 0.7, 1]) legs.push({ p: lerp3(l.hip, l.knee, k), r: 5.4 }); }
    const hang: V3 = full ? add(lerp3(feet, top, 0.32 * (1 - lying)), [Q.trail[0], Q.trail[1], 0]) : add(lerp3(top, knees, 0.85), [Q.trail[0] * 0.7, Q.trail[1] * 0.7, 0]);
    const foot: V3 = [hang[0], hang[1], full ? Math.max(0.6, lerp(top[2] - long, feet[2] - 1.6, lying) + Q.lift) : Math.max(0.6, top[2] - long + Q.lift + spare * 0.2)];
    return skirt(g, m, piece, { top, tx: mul(hx, 5.0 * De * tw), ty: mul(hy, 5.7 * W * tw), foot, rx: rx + spare * 0.3 + Q.lift * 0.35 * (1 - lying), ry: ry + spare * 0.3 + Q.lift * 0.35 * (1 - lying), long, n: full ? 8 : 7, push: legs, fwd: hx, whip: Q.whip, seed,
      ragged: 1.2, flat: clamp01((spare - 14) / 10), back: 0.8, thick: 0.75, ...more });
  };
  const bib = (m: number, top: number, long: number, half: number): void => {
    // (a long apron, or a tabard's front: from the breast over the belt, down before the legs)
    const a = J.chest.to([5.9 * De + 0.8, 0, top]), b = J.waist.to([6.4 * De + K.belly * 3.6 + 0.8, 0, 36]), c = J.hips.to([6 * De + K.belly * 2 + 1, 0, 30]);
    const kn = Math.max(dot3(sub(J.leg.R.knee, c), hx), dot3(sub(J.leg.L.knee, c), hx), 0) + 4.6;
    const e: V3 = [lerp(c[0], knees[0], 0.7) + hx[0] * kn * 0.6 + Q.trail[0] * 0.5, lerp(c[1], knees[1], 0.7) + hx[1] * kn * 0.6 + Q.trail[1] * 0.5, Math.max(1, c[2] - long)];
    const mid = lerp3(c, e, 0.5);
    g.strip(m, 'bib', [a, b, c, add(mid, mul(hx, 1.6)), e], [half * 1.3, half * 1.9, half * 2.1, half * 2.2, half * 2.3], [cy, cy, hy, hy, hy], 0.7, 1.6);
  };
  hangs('skirt', main, belt, K.long, K.rx, K.ry);
  // ------------------------------------------------------------------ THE TRUNK
  g.ell(main, 'body', [0, 0, 31], [5.4 * De, 6.0 * W, 3.6], 1.4, 'trunk', J.hips);
  g.cone(main, 'body', [-0.4, 0, 32], [-0.4, 0, 39], 5.4 * De, 5.8 * De, 1.6, 'trunk', J.waist);
  g.ell(main, 'body', [-1.0, 0, 41], [5.8 * De, 7.6 * W, 6], 2, 'trunk', J.chest);
  if (K.belly) g.ell(main, 'body', [2.8 * K.belly, 0, 34], [5.8 * De, 7 * W * 0.92, 5.6], 2, 'trunk', J.waist);
  for (const s of [1, -1]) g.cone(main, 'body', [-0.4, s * 2, 45.6], [-0.2, s * 7 * W, 44], 2.6, 3.2, 1.6, 'trunk', J.chest);
  g.ell(leather, 'belt', [0, 0, 31.8], [5.8 * De + K.belly * 1.9, 6.6 * W, 1.5], 0.3, undefined, J.hips);
  g.ell(brass, 'buckle', [6.0 * De + K.belly * 1.9, 0, 31.8], [0.9, 1.9, 1.7], 0, undefined, J.hips);
  const cape = (piece: string, m: number, long: number, rx: number, ry: number, top = 47, o: Partial<Parameters<typeof skirt>[3]> = {}): void => {
    const T = J.chest.to([-0.6, 0, top]);
    const F0 = add(J.chest.to([-0.8, 0, top - long]), [Q.trail[0] * 0.35, Q.trail[1] * 0.35, Q.lift * 0.4]);
    const sh = (['R', 'L'] as const).flatMap((s) => [{ p: J.arm[s].top, r: 4.4 }, { p: lerp3(J.arm[s].top, J.arm[s].elbow, 0.55), r: 4.2 }]);
    skirt(g, m, piece, { top: T, tx: J.chest.way([3.8, 0, 0]), ty: J.chest.way([0, 4.6, 0]), foot: [F0[0], F0[1], Math.max(1, F0[2])], rx, ry, long, n: 8, push: long > 9 ? sh : [], fwd: cx, whip: Q.whip * 0.4, seed: seed + long, ragged: 0.7, thick: 0.75, bulge: 0.6, ...o });
  };
  if (watch) {
    // THE COAT IS SLATE, THE CAPE OCHRE: the city's two colours; a breastplate on the sergeant
    if (sarge) {
      g.ell(iron, 'plate', [1.4, 0, 40], [6.2 * De, 7.2 * W, 6.6], 0.4, undefined, J.chest);
      g.cone(iron, 'plate', [6.6 * De, 0, 45], [8.4 * De, 0, 36], 1.6, 1.6, 2.4, undefined, J.chest);
    } else {
      for (let i = 0; i < 4; i++) for (const y of [1.9, -1.9]) g.ell(brass, 'btn' + i + y, [6.9 * De - i * 0.1, y, 38.5 - i * 2.8], [0.6, 0.8, 0.8], 0, undefined, i < 2 ? J.chest : J.waist);
    }
    cape('cape', second, sarge ? 11 : 14, 9.4, 12.6 * (W / 1.24), 47.4, { ragged: 1 });
    g.rod(sarge ? brass : second, 'collar', [[4, 4.4, 46.6], [5.2, 0, 45], [4, -4.4, 46.6]].map((p) => J.chest.to(p as unknown as V3)), [1.5, 1.6, 1.5], 0.4);
  }
  if (who === 'dredger') {
    cape('cape', main, 11, 9, 11.4, 47.4, { ragged: 0.4 });
    // THE CREEL: on a yoke over both shoulders, higher than his head, its mouth full of the jars he has fished out
    const wk = st('wicker', { hollow: 0.24, least: 0.12, at: (p) => { const q = J.chest.back([dot3(p, g.F), dot3(p, g.L), p[2]]); return { d: (mod(q[2] * 0.5 + Math.floor(Math.atan2(q[1], q[0] + 13) * 4) * 0.5, 1) < 0.36 ? -1.5 : 0) + (mod(q[2], 9) < 1.4 ? 0.8 : 0) }; } }, 'wk');
    const up = J.chest.way([0, 0, 1]), lean = Math.atan2(dot3(up, hx), up[2]) / D;
    const S: Seg = Q.creel > 0.5 ? seg([-15, 0, 44], Q.creelLean, 0, 0, Q.creelTo) : Q.dead > 0.5 || lean > 60 ? J.chest : seg([-8, 0, 40], -lean * 0.62, 0, 0, [0, 0, 0], J.chest);
    g.cone(wk, 'creel', [-14, 0, 32], [-16.4, 0, 53], 6.0, 8.4, 0.4, undefined, S);
    g.ell(inside, 'creelin', [-17.2, 0, 60], [7.2, 7.2, 2.4], 0, undefined, S);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, b = ((i + 1) / 12) * TAU; g.cone(wk, 'rim', [-17 + Math.cos(a) * 8.4, Math.sin(a) * 8.4, 59.6], [-17 + Math.cos(b) * 8.4, Math.sin(b) * 8.4, 59.6], 1.2, 1.2, 0.3, undefined, S); }
    if (Q.jars > 0.5) {
      const jar = st('jar', { own: false, least: 0.42, shine: 0.7 }, 'j'), cork = st('sack', {}, 'c');
      for (const [x, y, z, l, t] of [[-20.6, 1.6, 59, 9, 0.1], [-14.4, 4, 59, 7, 0.24], [-15, -2.6, 59, 10, -0.16], [-20.4, -4.4, 59, 6.4, -0.3]] as const) { const at = (k: number): V3 => [x, y + t * k, z + k]; g.cone(jar, 'jar' + y, at(0), at(l * 0.55), 2.5, 2.5, 0.2, undefined, S); g.cone(jar, 'jar' + y, at(l * 0.6), at(l), 2.2, 1.0, 0.6, undefined, S); g.cone(cork, 'cork' + y, at(l + 0.6), at(l + 2.4), 1.25, 1.35, 0, undefined, S); }
    }
    if (Q.creel < 0.5) for (const s of [1, -1]) g.rod(leather, 'yoke' + s, [[-8, s * 5, 48], [0, s * 5.4, 49], [5.4 * De, s * 5, 43], [4, s * 7, 34]].map((p) => S.to(p as unknown as V3)), [1.2, 1.3, 1.2, 1.0], 0.2);
    if (Q.net > 0.5 && Q.net < 1.5) {
      const cord = st('sack', { at: (p) => ({ d: mod(p[2] * 0.9 + p[0] * 0.8, 2) < 0.8 ? -2 : 0 }) }, 'n');
      const a = J.hips.to([1, 7.4 * W, 31]);
      g.rod(cord, 'net', [a, add(a, [0.8 + Q.trail[0] * 0.3, 1.6, -5]), add(a, [0.6 + Q.trail[0] * 0.6, 1.4, -13])].map((p) => [p[0], p[1], Math.max(1.4, p[2])] as V3), [1.6, 3.0, 2.2], 0.6);
      for (const o of [-2, 0.4, 2.6]) { const b = add(a, [o + Q.trail[0] * 0.7, 1.6 + 0.4 * o, -15.4]); g.ellOn(iron, 'lead' + o, [b[0], b[1], Math.max(1, b[2])], [1.1, 0, 0], [0, 1.1, 0], [0, 0, 1.4], 0); }
    }
  }
  if (who === 'carter') {
    // THREE CAPES, one over another, each edged pale
    cape('cape3', main, 21, 11.6, 15.6, 46.4);
    cape('cape2', main, 14.6, 10.4, 14.6, 47);
    cape('cape1', main, 8.6, 8.8, 12.4, 47.8);
    g.rod(st('dark', {}, 'sc'), 'scarf', [[4, 4.2, 48], [5.4, 0, 47], [4, -4.2, 48], [-3.4, -3.6, 49], [-3.4, 3.6, 49], [4, 4.2, 48]].map((p) => J.chest.to(p as unknown as V3)), [2, 2.1, 2, 2, 2, 2], 0.6);
  }
  if (who === 'orderly') {
    bib(second, 46, 21, 5.6);
    for (const s of [1, -1]) g.rod(leather, 'str' + s, [[5.4 * De, s * 5.6, 46], [0, s * 5.4, 49.4], [-6 * De, -s * 1, 40], [-5.6 * De, -s * 5.4, 33]].map((p) => J.chest.to(p as unknown as V3)), [1.1, 1.2, 1.1, 1], 0.2);
    // (his ring of straps and buckles on the belt)
    const a = J.hips.to([3, 8.4 * W * 0.9, 30]);
    for (const o of [0, 1]) g.strip(leather, 'loop' + o, [a, add(a, [1.4 - o * 3 + Q.trail[0] * 0.3, 0.8, -5]), add(a, [1 - o * 3.4 + Q.trail[0] * 0.6, 0.8, -10 - o * 2])].map((p) => [p[0], p[1], Math.max(1, p[2])] as V3), [1.9, 1.9, 1.9], hx, 0.5, 0.8);
  }
  if (who === 'keeper') {
    const mar = st('marble', { least: 0.26, hollow: 0.2, at: (p) => ({ d: Math.abs(mod(p[0] * 0.33 + p[2] * 0.21 + Math.sin(p[1] * 0.5) * 0.6, 3) - 1.5) < 0.16 ? -1.6 : 0 }) }, 'k');
    bib(second, 40, 19, 4.4);
    g.ell(main, 'plate', [1, 0, 41], [6.6 * De, 7.4 * W, 6.4], 0.4, undefined, J.chest);
    for (const z of [36.6, 34]) g.ell(main, 'lame' + z, [0.6, 0, z], [6.2 * De, 6.6 * W, 1.7], 0, undefined, J.waist);
    // (HIS SHOULDERS: slabs broken off a statue's own, square, tilted, one higher than the other)
    for (const s of [1, -1]) {
      const top = J.arm[s === 1 ? 'L' : 'R'].top, out = norm(add(mul(cy, s), mul(J.chest.way([0, 0, 1]), s === 1 ? 0.06 : 0.2)));
      const u = norm(cross(cx, out)), v = mul(u, u[2] < 0 ? -1 : 1);
      g.boxOn(mar, 'slab' + s, add(top, add(mul(out, 2.4), mul(v, 1.8))), mul(cx, 6.2), mul(out, s === 1 ? 7.4 : 6.0), mul(v, s === 1 ? 3.0 : 2.4), 0.6, 0);
      g.boxOn(mar, 'slabb' + s, add(top, add(mul(out, 4.4), mul(v, -1.9))), mul(cx, 5.2), mul(out, 3.8), mul(v, 1.9), 0.7, 0);
    }
  }
  // ------------------------------------------------------------------ THE ARMS
  const kA = K.arm;
  const glove = who === 'keeper' ? main : st('leather', { shine: 0.2, least: 0.24 }, 'gl');
  for (const s of ['R', 'L'] as const) {
    const { top, elbow, fist } = J.arm[s];
    const fa = norm(sub(fist, elbow)), wrist = add(fist, mul(fa, -2.4));
    const sl = main;
    if (who === 'orderly') {
      // (the sleeves rolled over his elbows, and out of them two forearms like hams)
      g.cone(sl, 'arm' + s, top, elbow, 4.6, 4.1, 1.2);
      g.ellOn(sl, 'roll' + s, lerp3(elbow, wrist, 0.05), mul(fa, 1.6), mul(norm(cross(fa, [0.1, 0.2, 1])), 4.6), mul(norm(cross(fa, cross(fa, [0.1, 0.2, 1]))), 4.6), 0.4);
      g.cone(skin, 'fore' + s, elbow, lerp3(elbow, wrist, 0.42), 3.4, 4.1, 0.8);
      g.cone(skin, 'fore' + s, lerp3(elbow, wrist, 0.42), wrist, 4.1, 2.4, 0.8);
      g.cone(leather, 'cuff' + s, lerp3(elbow, wrist, 0.86), wrist, 2.9, 2.8, 0);
    } else {
      g.cone(sl, 'arm' + s, top, elbow, 3.7 * (kA / 1.2), 3.1 * (kA / 1.2), 1.2);
      g.cone(sl, 'arm' + s, elbow, lerp3(elbow, wrist, 0.6), 3.0 * (kA / 1.2), 2.7 * (kA / 1.2), 1);
      g.cone(glove, 'cuff' + s, lerp3(elbow, wrist, 0.42), wrist, 3.7 * (kA / 1.2), 2.4, 0.3);
      if (who === 'keeper') g.ellOn(iron, 'couter' + s, elbow, [3, 0, 0], [0, 3, 0], [0, 0, 3], 0);
    }
    const hm = who === 'orderly' ? skin : glove;
    const hk = who === 'orderly' ? 1.34 : 1.14;
    const hold = Q.tool && Q.loose < 0.5 && (s === 'R' || (Q.grip > 0.6 && len3(sub(fist, add(J.arm.R.fist, mul(norm(Q.tool), Q.two)))) < 3)) ? Q.tool : s === 'L' && (Q.lamp > 1.5) ? ([0, 1, 0.2] as V3) : null;
    if (hold) g.hand(hm, 'hand' + s, wrist, fist, hold, hk * 0.92, 1.0);
    else {
      const open = s === 'L' ? Q.openL : Q.openR, side = s === 'L' ? 1 : -1;
      const pal = norm(sub([0.2, 0, -1], mul(fa, dot3([0.2, 0, -1], fa))), [0, 0, -1]);
      const sd = norm(cross(pal, fa));
      g.cone(hm, 'hand' + s, wrist, fist, 1.4 * hk, 1.6 * hk, 0.6);
      g.ellOn(hm, 'hand' + s, add(fist, mul(fa, 0.6)), mul(fa, 2.4 * hk), mul(sd, 2.2 * hk), mul(pal, 1.1 * hk), 0.5);
      for (let i = 0; i < 4; i++) {
        const o = i - 1.5;
        const a = add(fist, add(mul(fa, 2.2 * hk), mul(sd, o * 1.2 * hk)));
        const b = add(a, add(mul(fa, lerp(1.0, 3.0, open) * hk), add(mul(sd, o * 0.75 * hk * open), mul(pal, lerp(1.6, -0.5, open)))));
        const c = add(b, add(mul(fa, lerp(-1.4, 1.5, open) * hk), add(mul(sd, o * 0.3 * open), mul(pal, lerp(0.8, 2.0, open)))));
        g.cone(hm, 'hand' + s, a, b, 0.85 * hk, 0.72 * hk, 0.25); g.cone(hm, 'hand' + s, b, c, 0.72 * hk, 0.5 * hk, 0.15);
      }
      g.cone(hm, 'hand' + s, add(fist, mul(sd, -side * 1.4 * hk)), add(fist, add(mul(fa, 2.0 * hk), add(mul(sd, -side * (1.4 + 2.2 * open) * hk), mul(pal, 1.2)))), 0.85 * hk, 0.6 * hk, 0.3);
    }
    if (s === 'L' && Q.net > 1.5) {
      const cord = st('sack', { at: (p) => ({ d: mod(p[2] * 0.9 + p[0] * 0.8, 2) < 0.8 ? -2 : 0 }) }, 'n');
      const tw = norm(add([Q.trail[0] * 0.12, Q.trail[1] * 0.12, -1], mul(Q.lampWay, 0.8)));
      g.rod(cord, 'net', [fist, add(fist, mul(tw, 5)), add(fist, mul(tw, 13))].map((p) => [p[0], p[1], Math.max(1.6, p[2])] as V3), [1.8, 3.6, 5], 0.8);
      const sx = norm(cross(tw, [0.2, 1, 0.1])), sy = cross(tw, sx);
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, b = add(fist, add(mul(tw, 16.5 + (i % 2) * 1.4), add(mul(sx, Math.cos(a) * 4.8), mul(sy, Math.sin(a) * 4.8)))); g.ellOn(iron, 'lead' + i, [b[0], b[1], Math.max(1, b[2])], [1.2, 0, 0], [0, 1.2, 0], [0, 0, 1.4], 0); }
    }
  }
  // ------------------------------------------------------------------ THE HEAD
  const H = J.head, SZ = K.head;
  const h = (f: number, l: number, u: number): V3 => [0.8 + (f - 0.8) * SZ, l * SZ, 47.4 + (u - 47.4) * SZ];
  const E = (m: number, piece: string, c: V3, r: V3, b = 1, carve = false): void => g.ell(m, piece, h(...c), [r[0] * SZ, r[1] * SZ, r[2] * SZ], b, undefined, H, carve);
  const Co = (m: number, piece: string, a: V3, b: V3, ra: number, rb: number, bl = 1): void => g.cone(m, piece, h(...a), h(...b), ra * SZ, rb * SZ, bl, undefined, H);
  const maskOff = masked && Q.mask >= 2;
  g.cone(masked ? st('dark', {}, 'sc') : face, 'neck', J.chest.to([0, 0, 44]), H.to([0.4, 0, 49.4]), who === 'orderly' || who === 'keeper' ? 3.8 : 2.9, 2.6, 0.6);
  if (!masked || maskOff) {
    E(face, 'face', [-0.4, 0, 53.4], [4.4, 3.8, 4.4], 1);
    E(face, 'face', [1.6, 0, 50.2], [3.1, 3.1, 3.3 + Q.jaw * 0.7], 1.4);
    Co(face, 'face', [4.0, 0, 53.4], [5.7, 0, 51.3], 0.8, 1.15, 0.5);
    for (const s of [1, -1]) {
      Co(face, 'face', [3.9, s * 0.9, 54.8], [3.0, s * 3.1, 54.8], 0.95, 0.85, 0.4);
      E(face, 'face', [2.9, s * 2.5, 51.4], [1.2, 1.1, 1.0], 0.7);
      E(face, 'ear' + s, [-0.4, s * 3.9, 52.2], [1.3, 0.8, 1.9], 0.2);
    }
  }
  if (!masked) {
    if (Q.gag > 0.5) { E(gag, 'gag', [1.3, 0, 49.7], [4.2, 3.95, 2.5], 0.4); E(gag, 'gag', [-1.6, 0, 50.4], [3.7, 4.1, 1.6], 0.8); }
    else g.rod(gag, 'gag', [H.to(h(3.4, 0, 46)), J.chest.to([2.6, 4.2, 47.6]), J.chest.to([-2.6, 3.4, 48.6]), J.chest.to([-2.6, -3.4, 48.6]), J.chest.to([2.6, -4.2, 47.6]), H.to(h(3.4, 0, 46))], [1.8, 1.6, 1.4, 1.4, 1.6, 1.8], 0.6);
    const kn = Q.gag > 0.5 ? H.to(h(-4.9, 0.4, 50.6)) : J.chest.to([-4.2, 0.4, 48]);
    g.ellOn(gag, 'knot', kn, [1.6, 0, 0], [0, 1.8, 0], [0, 0, 1.5], 0.4);
    for (const s of [1, -1]) {
      const a = add(kn, [-1.8 + Q.trail[0] * 0.25, s * 1.4 + Q.trail[1] * 0.3, -3.4]), b = add(kn, [-2.6 + Q.trail[0] * 0.8, s * 2.4 + Q.trail[1] * 0.8, s > 0 ? -8.5 : -6.5]);
      g.strip(gag, 'tail' + s, [kn, a, [b[0], b[1], Math.max(0.8, b[2])]], [1.9, 2.4, 2.4], [0.35, 0.94, 0], 0.4, 1.2);
    }
  }
  const brim = (m: number, r: number, z: number, crown: number, dip: (a: number) => number, piece = 'brim'): void => {
    const n = 16;
    const rim = (i: number): V3 => { const a = (i / n) * TAU; const k = dip(a); return H.to(h(-0.6 + Math.cos(a) * r, Math.sin(a) * r, z + k)); };
    const cc = (i: number): V3 => { const a = (i / n) * TAU; return H.to(h(-0.6 + Math.cos(a) * crown, Math.sin(a) * crown, z + 1.2)); };
    for (let i = 0; i < n; i++) { g.tri(m, piece, cc(i), cc(i + 1), rim(i + 1), 0.6, 0.2); g.tri(m, piece, cc(i), rim(i + 1), rim(i), 0.6, 0.2); g.cone(m, piece, rim(i), rim(i + 1), 0.8, 0.8, 0.2); }
  };
  if (watch) {
    const hair = st('hair', {}, 'h');
    E(sarge ? st('beard', {}, 'bd') : hair, 'hair', [-1.4, 0, 52.6], [3.9, 4.3, 3], 0.6);
    if (sarge) {
      const bd = st('beard', { least: 0.4 }, 'bd');
      for (const [y, l] of [[-2.6, 5], [-1, 8], [0.8, 8.6], [2.6, 5.4]] as const) Co(bd, 'beard', [2.6, y, 47.4], [4.4, y * 1.15, 47 - l], 2.1, 0.6, 1);
    }
    if (Q.hatOff < 0.5) {
      // THE KETTLE HAT: a deep bowl of iron, its brim as wide as his shoulders, sloping
      const hel = st('lacquer', { shine: 0.55, least: 0.2 }, 'hel');
      brim(hel, sarge ? 7.6 : 8.4, 57.2, 4.8, (a) => (Math.cos(a) > 0 ? 0.5 * Math.cos(a) : 1.2 * Math.cos(a)) - 0.7 * Math.sin(a) ** 2);
      E(hel, 'bowl', [-0.7, 0, 58.6], [5.0, 4.9, 5.4], 0.4);
      E(hel, 'rivet', [-0.7, 0, 58.4], [5.3, 5.2, 0.8], 0);
      // (the sergeant's comb: one tall blade of brass from his brow to his nape)
      if (sarge) { const N = 7; const q = (i: number, r: number): V3 => { const a = (-70 + (i / N) * 150) * D; return H.to(h(-0.7 - Math.sin(a) * (4.4 + r), 0, 58.6 + Math.cos(a) * (4.6 + r * 1.15))); }; const tall = (i: number): number => 4.6 * Math.sin((i / N) * Math.PI * 0.86 + 0.24) ** 0.7; for (let i = 0; i < N; i++) { g.tri(brass, 'comb', q(i, 0), q(i + 1, 0), q(i + 1, tall(i + 1)), 0.95, 0.2); g.tri(brass, 'comb', q(i, 0), q(i + 1, tall(i + 1)), q(i, tall(i)), 0.95, 0.2); } }
      else Co(hel, 'bowl', [3.4, 0, 61], [-4.6, 0, 61], 0.9, 0.9, 0.6);
    }
  } else if (who === 'orderly') {
    // (shaven; a strap of hide across the skull)
    E(st('linen', { hollow: 0.1 }, 'cp'), 'cap', [-1.2, 0, 55.6], [4.4, 4.2, 3], 0.4);
  } else {
    if (who === 'dredger') {
      E(main, 'cowl', [-1.6, 0, 52.6], [5.4, 5.3, 5.4], 1.4); Co(main, 'cowl', [-2, 0, 47.4], [-1.4, 0, 51], 5.2, 5.0, 1.6);
    } else if (who === 'carter') {
      E(st('dark', {}, 'sc'), 'cowl', [-1.6, 0, 52.4], [5, 4.9, 5.2], 1.4); Co(st('dark', {}, 'sc'), 'cowl', [-2, 0, 47.4], [-1.4, 0, 51], 5.4, 4.8, 1.6);
    } else {
      E(main, 'cowl', [-1.4, 0, 53.6], [5.8, 5.5, 6], 0.8); Co(main, 'cowl', [-1.6, 0, 47.4], [-1.4, 0, 51], 5.4, 5.4, 1);
      if (Q.hatOff < 0.5) { E(iron, 'browband', [-1.2, 0, 56.4], [6.3, 5.9, 1.3], 0); Co(iron, 'ridge', [4.6, 0, 57.4], [-6, 0, 57.6], 1.1, 1.1, 0.2); }
    }
    const cm = who === 'carter' ? st('dark', {}, 'sc') : main;
    E(cm, 'cowl', [5.8, 0, 52.4], [6.2, 5.0, 6.0], 0, true);
    if (!maskOff) {
      E(inside, 'dark', [-0.8, 0, 52], [3.2, 4.3, 5.0], 0);
      const mk = st('mask', { least: 0.72, hollow: 0.06, at: who === 'dredger' ? (p) => { const q = H.back([dot3(p, g.F), dot3(p, g.L), p[2]]); return { d: q[2] < 50.4 + 1.2 * Math.sin(q[1] * 2.2) ? -2.4 : 0 }; } : undefined }, 'mk');
      E(mk, 'mask', [1.7, 0, 53], [3.4, 4.0, 4.2], 0.6); E(mk, 'mask', [1.9, 0, 49.8], [3.1, 3.2, 3.0], 1.6);
      Co(mk, 'mask', [4.7, 0, 54.2], [5.4, 0, 50.8], 0.7, 1.0, 0.5);
      for (const s of [1, -1]) Co(mk, 'mask', [4.5, s * 0.8, 55.2], [3.4, s * 3.4, 55.6], 0.8, 0.8, 0.3);
    }
    if (who === 'dredger' && Q.hatOff < 0.5) {
      // (an oilskin hat, turned up before, long and broad behind)
      brim(main, 7.2, 57.6, 4.6, (a) => (Math.cos(a) > 0 ? 1.8 * Math.cos(a) : 4.8 * Math.cos(a)));
      E(main, 'crown', [-0.8, 0, 57.6], [5, 4.8, 3.4], 0.5);
      for (const s of [1, -1]) g.tri(main, 'brim', H.to(h(-4, s * 5.6, 54.8)), H.to(h(-6.6, s * 2, 53.4)), H.to(h(-10.4, s * 2.4, 49.4)), 0.7, 0.4);
    }
    if (who === 'carter' && Q.hatOff < 0.5) {
      const hat = st('dark', { shine: 0.2, least: 0.14 }, 'hat');
      brim(hat, 10.6, 58.2, 4.8, (a) => 1.6 * Math.cos(a) + 1.1 * Math.sin(a) ** 2 - 0.4);
      const cr = (z: number): V3 => H.to(h(-0.8, 0, z));
      for (let i = 0; i < 3; i++) g.ellOn(hat, 'crown', cr(59.4 + i * 1.9), mul(H.way([1, 0, 0]), 4.9), mul(H.way([0, 1, 0]), 4.7), mul(H.way([0, 0, 1]), 1.6), 0.3);
      E(brass, 'band', [-0.8, 0, 59.6], [5.2, 5.0, 0.8], 0);
    }
  }
  // ------------------------------------------------------------------ WHAT HE HOLDS
  let lampAt: V3 | null = null;
  if (Q.tool) {
    const f = Q.loose > 0.5 ? Q.wAt : J.arm.R.fist;
    if (watch) halberd(g, { wood, iron: st('iron', { shine: 0.4, least: 0.5 }, 'hb'), edge, cloth: gag }, f, Q.tool, Q.flat);
    if (who === 'dredger') boathook(g, { wood, iron, edge }, f, Q.tool, Q.flat);
    if (who === 'orderly') mallet(g, { wood, head: st('wicker', { least: 0.26, at: (p) => ({ d: mod(p[0] * 0.5 + p[2] * 0.9 + p[1] * 0.4, 2.7) < 0.5 ? -1 : 0 }) }, 'mh'), iron: st('iron', { shine: 0.4, least: 0.28 }, 'hp') }, f, Q.tool, Q.flat);
    if (who === 'carter') {
      const d = norm(Q.tool), e = add(f, mul(d, 11));
      g.cone(leather, 'stock', add(f, mul(d, -7)), e, 1.6, 1.0, 0.2);
      g.ellOn(brass, 'pommel', add(f, mul(d, -7.4)), [1.9, 0, 0], [0, 1.9, 0], [0, 0, 1.9], 0);
      const la = st('leather', { least: 0.34, shine: 0.3, at: (p) => ({ d: mod((p[0] + p[1] * 1.3 + p[2]) * 0.8, 2) < 0.8 ? -1.2 : 0 }) }, 'la');
      const L = [e, ...Q.lash].map((p) => [p[0], p[1], Math.max(0.9, p[2])] as V3);
      g.rod(la, 'lash', L, L.map((_, i) => lerp(1.25, 0.62, i / L.length)), 0.6);
      const a = L[L.length - 1], w = norm(sub(a, L[L.length - 2]));
      g.cone(st('gag', { least: 0.6 }, 'ck'), 'cracker', a, add(a, mul(w, 3.4)), 1.0, 0.5, 0);
    }
    if (who === 'keeper') {
      const d = norm(Q.tool), e = add(f, mul(d, FLAIL.end));
      g.cone(wood, 'stock', add(f, mul(d, -FLAIL.butt)), e, 1.4, 1.5, 0.2);
      g.ellOn(iron, 'cap', e, mul(d, 2), mul(acrossOf(d, [0, 1, 0]), 2), mul(cross(d, acrossOf(d, [0, 1, 0])), 2), 0);
      const st0 = st('marble', { least: 0.52, hollow: 0.28 }, 'bs'), u = norm(Q.ballU);
      const ring = add(Q.ball, mul(u, 9.2));
      if (Q.jars > 0.5) { chain(g, st('iron', { shine: 0.4, least: 0.26 }, 'ch'), e, ring, Q.sag, 1.08); }
      g.ellOn(iron, 'staple', ring, [1.5, 0, 0], [0, 1.5, 0], mul(u, 1.6), 0);
      marbleHead(g, { stone: st0, hair: st('marble', { least: 0.12, hollow: 0.3, at: () => ({ d: -1.5 }) }, 'bh'), dark: st('ink', { least: 0 }, 'st') }, Q.ball, Q.ballF, u, 1.12);
    }
  }
  if (watch && Q.lamp > 0.5) {
    const m = { iron: st('lacquer', { least: 0.2 }, 'li'), glow: st('fire', { least: 0.66 }, 'fi') };
    const p = Q.lamp > 1.5 ? J.arm.L.fist : J.hips.to([1.5, 7.6 * W, 30.4]);
    const w: V3 = Q.lamp > 1.5 ? Q.lampWay : [Q.trail[0] * 0.05, 0.16 + Q.trail[1] * 0.05, -1];
    const n = norm(w), lp: V3 = Q.lamp > 1.5 ? p : [p[0], p[1], Math.max(p[2], 15)];
    lampAt = lantern(g, m, lp, n, 1.0);
  }

  const lit = light(g.sc, stuff, C.ax, C.ay, C.w, C.h, lampAt ? { p: g.W(lampAt), k: 0.55, r: 9, soft: true } : null, { rim: Q.dead < 0.5, size: K.size });
  if (trail.length) sweep(lit, g, trail, seed);
  // ------------------------------------------------------------------ THE FACE, laid on
  const eyes: [number, number][] = [];
  const fw = H.way([1, 0, 0]);
  const see = dot3(own, add(mul(g.F, g.whole.way(fw)[0]), add(mul(g.L, g.whole.way(fw)[1]), [0, 0, g.whole.way(fw)[2]])));
  if (who === 'keeper' && Q.tool) headFace(lit, g, Q.ball, Q.ballF, Q.ballU, 1.12);
  const X = (p: V3): readonly [number, number, number] => lit.at(g.W(H.to(h(...p))));
  const mth = X([4.6, 0, 49.4]);
  if (see > 0.08) {
    const right = X([5, 0, 52])[0] >= X([0, 0, 52])[0];
    for (const s of [1, -1]) {
      const p = g.W(H.to(masked && !maskOff ? h(4.9, s * 1.95, 53.2) : h(3.95, s * 1.85, 53)));
      const q = lit.at(p);
      if (masked && !maskOff) lay(lit, p, ['kkk', 'pek'], { k: '#120a24', p: Q.dead > 0.5 ? '#120a24' : '#ff4f8a', e: Q.dead > 0.5 ? '#4e4470' : '#ffc8d4' }, 2.6);
      else if (Q.eyes < 0.3) lay(lit, p, ['...', 'kkk'], { k: '#3a2348' }, 2.2);
      else lay(lit, p, right ? ['kkk', 'kwp', 'kww'] : ['kkk', 'pwk', 'wwk'], { k: Q.dead > 0.5 ? '#4a3050' : '#1c1030', w: Q.dead > 0.5 ? '#cbb8b4' : '#ffffff', p: Q.dead > 0.5 ? '#5a4460' : '#e8306c' }, 2.2);
      if (Q.eyes > 0.3 && Q.dead < 0.5) eyes.push([q[0], q[1]]);
    }
    if ((!masked && Q.gag < 0.5) || maskOff) lay(lit, g.W(H.to(h(4.7, 0, 48.9 - Q.jaw * 0.6))), Q.jaw > 0.6 ? ['.kk.', 'kddk', 'kddk', '.kk.'] : Q.jaw > 0.25 ? ['kkk', 'kdk'] : ['kkk'], { k: '#3a1838', d: '#160818' }, 2.6);
    // (HIS FACE STRUCK OUT: one black stroke of the brush across the mask)
    if (who === 'keeper' && !maskOff) for (let i = 0; i <= 14; i++) { const k = i / 14; const p = g.W(H.to(h(4.9 - 1.6 * Math.abs(k - 0.5), lerp(3.2, -3.0, k), lerp(56.4, 47.8, k)))); lay(lit, p, i < 2 || i > 12 ? ['k'] : ['kk', 'kk'], { k: '#0c0818' }, 3); }
    if (masked && Q.mask > 0 && Q.mask < 2) lay(lit, g.W(H.to(h(4.6, 0, 53.2))), ['k....', '.k...', '.kk..', '..k..', '.k.k.', '.k..k', 'k....', 'k....'].slice(0, 2 + Math.round(6 * Math.min(1, Q.mask))), { k: '#100a20' }, 3);
  }
  if (Q.hush > 0.05) {
    const sd = X([5, 0, 52])[0] >= X([0, 0, 52])[0] ? 1 : -1;
    const bound = Q.gag > 0.5 && !masked;
    hushOut(lit, mth[0] + sd * (bound ? 4 : 1.5), mth[1] + (bound ? 1 : 0), mth[2] + (see > 0 ? 6 : -4), Q.hush, bound && Q.way[1] < -0.8 ? [sd * 0.55, -0.85] : Q.way, Q.flick, seed);
  }
  if (Q.pour > 0.05) { const m = lit.at(g.W(add(J.chest.to([-14, 0, 58]), [0, 0, 2]))); for (const [o, k] of [[-5, 0.8], [4, 1], [0, 0.6]] as const) hushOut(lit, m[0] + o, m[1], m[2] + 8, Q.pour * k, [o * 0.03, -1], mod(Q.flick + o * 0.1, 1), seed + o); }
  const la = lampAt ? lit.at(g.W(lampAt)) : null;
  return { px: lit.px, lit, J, eyes, lamp: la ? [la[0], la[1]] : null, mouth: [mth[0], mth[1]] };
}
/** THE SHEET A WEAPON SWEEPS: from its own root and tip a moment ago to where they are now: one piece, broad and white at the weapon, darker and torn
 *  behind it, behind the body where the weapon went behind it. `path`: [root, tip, how long ago (0 now, 1 gone)], oldest first; his own lengths. */
export type Path = readonly (readonly [V3, V3, number])[];
export const SHEET = ['#fffdf4', '#e4e8f4', '#b4bcdc', '#7e86b4', '#565a8c'].map(rgb);
export function sweep(L: Lit, g: G, path: Path, seed: number): void {
  const P = path.map(([a, b, t]) => [L.at(g.W(a)), L.at(g.W(b)), t] as const);
  let run = 0;
  for (let i = 0; i + 1 < P.length; i++) {
    const [a0, b0, t0] = P[i], [a1, b1, t1] = P[i + 1];
    const go = Math.max(Math.hypot(b1[0] - b0[0], b1[1] - b0[1]), Math.hypot(a1[0] - a0[0], a1[1] - a0[1])), n = Math.ceil(go * 1.6);
    for (let j = 0; j < n; j++) {
      const q = j / n, a = lerp3(a0, a1, q), b = lerp3(b0, b1, q), age = lerp(t0, t1, q), wide = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.ceil(wide * 1.6);
      run += go / n;
      for (let k = 0; k <= m; k++) {
        const v = k / m, X = Math.round(lerp(a[0], b[0], v)), Y = Math.round(lerp(a[1], b[1], v));
        if (X < 0 || Y < 0 || X >= L.px.w || Y >= L.px.h || L.z[Y * L.px.w + X] > lerp(a[2], b[2], v) + 1) continue;
        // (it goes in tatters from its tail and from its inner side)
        const tat = vnoise(run / 9, v * wide / 4.4, seed) * 0.75 + vnoise(run / 3.4, v * wide / 2, seed + 5) * 0.25;
        const keep = 1 - age * 1.05 - (1 - v) ** 2 * (0.25 + 0.75 * age);
        if (tat > keep * 1.25) continue;
        const c = SHEET[Math.max(0, Math.min(4, Math.floor(0.45 + age * 4.2 + (1 - v) * 1.4 + (tat - 0.5) * 1.6)))], o = (Y * L.px.w + X) * 4;
        if (L.px.d[o + 3] === 255 && L.z[Y * L.px.w + X] === -Infinity && L.px.d[o] > c[0]) continue;
        L.px.d.set([c[0], c[1], c[2], 255], o);
      }
    }
  }
}
export const HAND_AT = (who: Two, P: TwoPose): Joints => jointsOf(frameOf(who), settle(who, P));
