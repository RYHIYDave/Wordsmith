// THE CANNONEER, PAINTED: a dockhand the size of a door behind a ship's gun sawn short. A true solid of flat pieces under one hard light, with the tool
// all the heroes painted anew share (art/anew_solid.ts), as art/warrior_anew.ts is. Nothing of the game reaches this file but through his bake.
//   HIS BODY (CN_BUILD): a strong man, not a giant: thick neck, sloping shoulders, a deep chest over a big hard belly, forearms like hams, legs like bollards.
//   HIS GUN hangs on nothing: it lies where its own numbers say (art/heroes6/cannoneer_moves.ts), and his hands are put on it: the right fist on the
//   rope-bound tiller behind the breech, the left on the rope-bound trunnion at its side.
//   WHAT HE WEARS THAT COUNTS: three powder kegs upright on his back; one he has put down is gone from there.
import type { Px } from '../../engine/px';
import { Solid7, paint7, ramp7, ring } from '../anew_solid';
import type { Drawn7, RGB } from '../anew_solid';
import { stage } from '../skin';
import type { Stage } from '../skin';
import { add, cross, dot, len, lerp3, mul, norm, sub, trunkOf } from '../skeleton';
import type { Build, Skeleton, V3 } from '../skeleton';
import { WU_RIM, turnedStage } from '../warrior_up';

/**
 * HIS GUN'S FOUR LOOKS, told as colours only: the pictures say of each dot which STUFF of the gun it is, three kinds of markings among them that lie hidden in the plain one's
 * black iron (teeth round the mouth, a crack down the barrel, scabs on its skin). So the four share every picture. `[iron, teeth, crack, scabs, brass, rope, light]`.
 */
export const GUN_ROLES = ['iron', 'teeth', 'crack', 'scabs', 'brass', 'grope', 'glow'] as const;
export type GunLook = Record<(typeof GUN_ROLES)[number], readonly string[]>;
const near1 = (r: readonly string[], d: number): string[] => r.map((c) => '#' + (parseInt(c.slice(1), 16) + (d > 0 ? (parseInt(c.slice(5), 16) > 250 ? -d : d) : 0)).toString(16).padStart(6, '0'));
const I0 = ['#0c0a20', '#16152e', '#26284a', '#3a4062', '#58607e', '#8e98ac', '#e2ecec'], G0 = ['#0a3450', '#0f5f7c', '#1c86a4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff'];
export const GUN_LOOKS: Record<string, GunLook> = {
  dockside: { iron: I0, teeth: near1(I0, 3), crack: near1(I0, 5), scabs: near1(I0, 7), brass: ['#22102a', '#462230', '#74402e', '#a86c34', '#d49c44', '#f4cc6c', '#fff4c0'], grope: ['#1f1129', '#3d2535', '#65453f', '#8f6b4d', '#b99363', '#ddbd87', '#f9e7bd'], glow: G0 },
  // sunk with its ship and hauled up again: green bronze, white scabs of the sea on it
  drowned: { iron: ['#08161e', '#10282e', '#1c4442', '#2e6458', '#4e8a72', '#86b494', '#dcf0d0'], teeth: ['#08161e', '#10282e', '#1c4442', '#2e6458', '#4e8a72', '#86b494', '#dcf0d0'], crack: ['#061018', '#0a1c22', '#12302e', '#1e463e', '#2e6252', '#4e8a72', '#86b494'], scabs: ['#2a2438', '#54505c', '#807c7c', '#aea898', '#d2ccb4', '#efe8d0', '#ffffff'], brass: ['#120e1e', '#241e26', '#403630', '#62543c', '#8a7a50', '#b8a870', '#e8dca8'], grope: ['#141828', '#28303c', '#445050', '#667464', '#8e9a7c', '#bcc49c', '#e6ead0'], glow: G0 },
  // red lacquer, a beast's teeth round the mouth, bright gold
  redmaw: { iron: ['#1c0420', '#3a0a2a', '#661426', '#94221f', '#bc3a26', '#e46a40', '#ffc49a'], teeth: ['#3a2c40', '#6e5a5e', '#a08c7c', '#ccb89a', '#ecdcb8', '#fcf2d8', '#ffffff'], crack: ['#16031a', '#2a0722', '#480e22', '#6a1820', '#8c2820', '#b03c28', '#e06a40'], scabs: ['#1c0420', '#3a0a2a', '#661426', '#9c2620', '#c84228', '#ee7646', '#ffc49a'], brass: ['#2c1428', '#5c2e2a', '#98602a', '#d09a30', '#f2c848', '#ffe88a', '#fffce0'], grope: ['#120c1c', '#1e1626', '#322630', '#4a3a3e', '#66544e', '#8a7668', '#c0ac94'], glow: G0 },
  // pale steel, split down its side, and his own light looks out of the crack
  stormbell: { iron: ['#1c2040', '#343c62', '#566488', '#8094ae', '#aec2d2', '#dceaf0', '#ffffff'], teeth: ['#1c2040', '#343c62', '#566488', '#8094ae', '#aec2d2', '#dceaf0', '#ffffff'], crack: ['#0f7f9c', '#1ca6c4', '#3cdce8', '#5ce8ee', '#8af4f4', '#d8fffa', '#ffffff'], scabs: ['#1a1e3e', '#30385e', '#506084', '#788caa', '#a6bace', '#d4e4ec', '#fafeff'], brass: ['#0e1232', '#18225a', '#283c86', '#3f5cb0', '#6484d4', '#98b4f0', '#e0ecff'], grope: ['#1c1830', '#3a3450', '#625c74', '#8e8a9a', '#b8b6be', '#dedce0', '#ffffff'], glow: G0 },
};
export const CN_CANVAS = { w: 232, h: 200, ax: 116, ay: 148 };
/** The eight sides, as the Warrior's (art/warrior_up.ts WU_SPIN): how far he is turned before the one camera. */
export const CN_SPIN = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 } as const;
export type CnSide = keyof typeof CN_SPIN;
export const CN_SIDES = Object.keys(CN_SPIN) as CnSide[];

export const CN_BUILD: Build = {
  tall: 62, ankle: 2.8, shank: 12.4, thigh: 12.0, hipHalf: 6, stance: 8.4, waist: 5.4, ribs: 6.8, chest: 10.2, shoulderHalf: 13.2, shoulderDrop: 3.8,
  neck: 4.6, headUp: 3.6, headFwd: 1.9, headR: [4.9, 4.4, 5.1], upperArm: 12.8, foreArm: 13.2, heel: 3, ball: 7.4,
  ribHalf: 11.6, ribDeep: 8, waistHalf: 12, waistDeep: 9.8, pelvisHalf: 10, pelvisDeep: 7.2,
  armR: [4.8, 3.9, 3.0], legR: [6.3, 5.2, 4.2], pad: 1.2,
};

/** Where things are on the gun, along it from the middle of the tiller: breech, trunnions, the front band, the mouth; how thick it is. */
export const GUN = { breech: 4.5, trunnion: 16.5, pin: 8.6, front: 24, mouth: 34, r: 5.6 };
export interface Gun { p: V3; u: V3; up: V3 }
export const gunAt = (g: Gun, x: number, y = 0, z = 0): V3 => add(g.p, add(mul(g.u, x), add(mul(cross(g.up, g.u), y), mul(g.up, z))));

/** A keg: its middle, its way up. `lit`: how far its fuse is burnt (0 to 1), none if it has no burning fuse. */
export interface Keg { p: V3; u: V3; f?: V3; lit?: number }
export interface CnState {
  s: Skeleton;
  gun: Gun;
  /** Kegs on his back, 0 to 3. */
  worn: number;
  /** What each fist is closed round (its way), or null: an open hand laid flat, its palm this way; or a hand laid OVER a barrel,
   * its fingers bent round it: from the barrel's middle line out to the palm, the line's own way, how thick it is there. */
  gripL: V3 | { palm: V3 } | { over: V3; u: V3; r: number };
  gripR: V3 | { palm: V3 } | { over: V3; u: V3; r: number };
  /** A keg in his hands, or one just put down. */
  keg?: Keg | null;
  /** The rammer: its foot and its head. And a ball going into the mouth. */
  rod?: { a: V3; b: V3 } | null;
  /** The gun stands on its broad foot (only as he sets it down beside him). */
  foot?: boolean;
  /** Which look of the gun (the plain one). */
  look?: GunLook;
  ball?: V3 | null;
  /** How bright the match burns in the gun, 0 to 1 (a charge brings it up). */
  ember?: number;
  /** His eyes shut. */
  shut?: boolean;
  /** Which way his neckcloth's ends are blown. */
  lag?: V3;
  /** How far his kegs and his shirt over the belly are behind his own going, dots (only where a move says it: his walk as he loads). */
  swing?: V3;
}

// --- HIS COLOURS, seven tones each: warm and pale in the light, wine, violet and indigo in the dark
const SKIN = ramp7('#2c1032', '#5a1f3e', '#93404a', '#c26c4c', '#e29a66', '#f8c892', '#fff0d2');
const FACE = ramp7('#4a1c38', '#84403e', '#ae5c46', '#cf8054', '#e8a26e', '#f8c892', '#fff0d2');
const HAIR = ramp7('#140a1e', '#22101f', '#38191f', '#552a24', '#7a402c', '#a4603c', '#d09058');
const CLOTH = ramp7('#2a0628', '#580c30', '#92182e', '#c8262a', '#e84632', '#ff7048', '#ffae80');
const CREAM = ramp7('#2a2048', '#4c4068', '#7c6c86', '#b0a09c', '#dccdb4', '#f6ead0', '#fffbec');
const NAVY = ramp7('#0e0c2a', '#151540', '#1e2358', '#2b3676', '#3e5096', '#5c74b8', '#8ca4da');
const TROUSER = ramp7('#120e2a', '#1c1c40', '#2a3052', '#3a4864', '#506478', '#728a92', '#a4b8b4');
const LEATHER = ramp7('#140a1e', '#261322', '#402028', '#60342c', '#865034', '#b07848', '#dcaa74');
const BOOT = ramp7('#0e0a1c', '#18122a', '#282036', '#3c3042', '#564650', '#7c6a68', '#b0a090');
const IRON = ramp7('#0c0a20', '#16152e', '#26284a', '#3a4062', '#58607e', '#8e98ac', '#e2ecec');
const HOOP = ramp7('#0d0b21', '#17162f', '#27294b', '#3b4163', '#59617f', '#8f99ad', '#e3eded');
const BRASS = ramp7('#22102a', '#462230', '#74402e', '#a86c34', '#d49c44', '#f4cc6c', '#fff4c0');
const ROPE = ramp7('#1e1028', '#3c2434', '#64443e', '#8e6a4c', '#b89262', '#dcbc86', '#f8e6bc');
const OAK = ramp7('#1e0e26', '#42202e', '#6c3a32', '#9a5e3a', '#c48848', '#e6b468', '#ffe2a4');
const LIGHT = ramp7('#0a4a66', '#0f7f9c', '#1ca6c4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff');
const INK = ramp7(...Array.from({ length: 7 }, () => '#0c0a1e'));

const D = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const sq = (v: V3, w: V3, or: V3 = [1, 0, 0]): V3 => norm(sub(v, mul(w, dot(v, w))), or);
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, e = 0): V3 => {
  const p = y ? add(c, add(mul(x, a), mul(y, b))) : add(c, mul(x, a));
  return z ? add(p, mul(z, e)) : p;
};
const floor = (p: V3, least = 0): V3 => (p[2] < least ? [p[0], p[1], least] : p);

interface Stuffs { [k: string]: number }
function stuffs(b: Solid7, ember: number): Stuffs {
  const flat = [1, 1, 2, 3, 4, 5, 5], navy = b.stuff({ ramp: NAVY, gain: 1.25, lift: 0.02, steps: flat, whole: 4, takes: 0.4 });
  return {
    navy,
    skin: b.stuff({ ramp: SKIN, gain: 1.35, lift: 0.03, steps: flat, seam: 0.8, whole: 6, takes: 0.35 }),
    face: b.stuff({ ramp: FACE, gain: 1.1, lift: 0.09, steps: [1, 2, 2, 3, 4, 5, 5], seam: 0.9, whole: 3, takes: 0.3 }),
    hair: b.stuff({ ramp: HAIR, gain: 1.3, lift: 0, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.5, whole: 4, takes: 0 }),
    cloth: b.stuff({ ramp: CLOTH, gain: 1.3, lift: 0.03, steps: flat, seam: 0.5, whole: 5, takes: 0 }),
    // (the shirt: broad bands, as wide as his thumb is long: `u` counts them down from his neck)
    shirt: b.stuff({ ramp: CREAM, gain: 1.35, lift: 0.07, steps: [1, 2, 3, 4, 5, 6, 6], seam: 0.8, whole: 4, takes: 0.4, paint: (u, _v, t) => (Math.floor(u) % 2 ? [navy, Math.max(0, t - 1)] as const : 0) }),
    trouser: b.stuff({ ramp: TROUSER, gain: 1.3, lift: 0, steps: flat, seam: 0.8, whole: 6, takes: 0.3 }),
    leather: b.stuff({ ramp: LEATHER, gain: 1.25, lift: 0.01, steps: flat, seam: 0.5, whole: 5, takes: 0.4 }),
    boot: b.stuff({ ramp: BOOT, gain: 1.3, lift: 0.0, steps: flat, seam: 0.6, whole: 6, takes: 0.2 }),
    iron: b.stuff({ ramp: IRON, gain: 1.5, lift: -0.2, steps: [1, 1, 2, 3, 4, 5, 6], seam: 0.5, whole: 6, spark: 26, takes: 0.6 }),
    brass: b.stuff({ ramp: BRASS, gain: 1.45, lift: 0.0, steps: [1, 1, 2, 3, 4, 5, 6], seam: 0.5, whole: 3, takes: 0.4 }),
    rope: b.stuff({ ramp: ROPE, gain: 1.2, lift: 0.02, seam: 0.5, takes: 0.3, paint: (u, v) => ((((u * 3 + v * 2) % 1) + 1) % 1 < 0.42 ? -2 : 0) }),
    oak: b.stuff({ ramp: OAK, gain: 1.35, lift: 0.02, steps: flat, seam: 0.6, whole: 5, takes: 0.3 }),
    hoop: b.stuff({ ramp: HOOP, gain: 1.3, lift: -0.04, steps: flat, seam: 0.5, whole: 3, takes: 0.3 }),
    bore: b.stuff({ ramp: INK, takes: 0 }),
    glow: b.stuff({ ramp: ramp7('#0a3450', '#0f5f7c', '#1c86a4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff'), takes: 0, glows: true, paint: (_u, _v, t) => (ember > 0.8 ? 5 : ember > 0.6 ? 4 : ember > 0.45 ? 3 : 1) - t }),
    spark: b.stuff({ ramp: LIGHT, takes: 0, glows: true, paint: (_u, _v, t) => 5 - t }),
    eye: b.stuff({ ramp: ramp7('#0c0614', '#160a18', '#2a1428', '#80607a', '#d0c8d0', '#f4f0ec', '#ffffff'), takes: 0 }),
  };
}

/** THE GUN, on its own numbers: a tiller bound in rope, a round breech, black iron narrowing, a flared mouth in worn brass, two rope-bound pins. */
export function layGun(b: Solid7, m0: Stuffs, g: Gun, ember = 0.35, nm = 'gun', lashed = true, look: GunLook = GUN_LOOKS.dockside, foot = false): void {
  const kind = (role: (typeof GUN_ROLES)[number]): number => b.stuff({ ...b.stuffs[role === 'brass' ? m0.brass : role === 'grope' ? m0.rope : m0.iron], ramp: ramp7(...look[role]), ...(role === 'crack' ? { spark: undefined } : {}) });
  const teeth = kind('teeth'), crack = kind('crack'), scabs = kind('scabs'), side0 = cross(g.up, g.u);
  // (where a point is on the gun: how far along, how far round)
  const mark = (_u: number, _v: number, t: number, p: V3): number | readonly [number, number] => {
    const d = sub(p, g.p), x = dot(d, g.u), a = Math.atan2(dot(d, side0), dot(d, g.up)), k = ((a / (2 * Math.PI)) * 9 + 9) % 1;
    if (x > 28.4) return Math.abs(k - 0.5) * 2 < (x - 28.4) / 3.2 ? [teeth, t] : 0;
    for (const o of [0.5, 0.5 + Math.PI]) { const way = o + 0.34 * (Math.abs(((x / 5) % 2) - 1) - 0.5) + 0.12 * Math.sin(x * 2.3); if (x > 9 && Math.abs(Math.atan2(Math.sin(a - way), Math.cos(a - way))) * 5.6 < 0.95) return [crack, t]; }
    const c = Math.sin(Math.floor(x / 2.3) * 12.99 + Math.floor((a + 3.2) * 2.4) * 78.2) * 437.58;
    return c - Math.floor(c) < 0.27 ? [scabs, t] : 0;
  };
  const m: Stuffs = { ...m0, brass: kind('brass'), rope: kind('grope') };
  m.iron = b.stuff({ ...b.stuffs[m0.iron], ramp: ramp7(...look.iron), paint: mark });
  const left = cross(g.up, g.u), N = 10;
  const R = (x: number, r: number): V3[] => ring(gunAt(g, x), mul(g.up, r), mul(left, r), N, undefined, 18);
  b.loft(`${nm}tiller`, m.rope, [R(-6, 1.5), R(-5.2, 2.1), R(3.6, 2.1), R(4.6, 1.6)], { cap: [true, true] });
  b.loft(`${nm}breech`, m.iron, [R(3.6, 2.2), R(4.8, 4.4), R(6.6, 5.9), R(8.6, 6.2)], { cap: [true, false] });
  b.loft(`${nm}ring1`, m.brass, [R(8.2, 6.0), R(8.4, 7.0), R(10.4, 7.0), R(10.6, 5.8)]);
  b.loft(`${nm}barrel`, m.iron, [R(10.2, 6.1), R(17, 5.8), R(24.5, 5.1), R(29.6, 4.9)]);
  b.loft(`${nm}ring2`, m.brass, [R(20.4, 5.3), R(20.6, 6.2), R(22.0, 6.2), R(22.2, 5.2)]);
  b.loft(`${nm}swell`, m.iron, [R(28.6, 4.9), R(30.2, 5.5), R(32.2, 7.1)]);
  b.loft(`${nm}lip`, m.brass, [R(31.8, 6.6), R(32.0, 7.6), R(34.0, 7.6), R(34.2, 6.6), R(34.1, 4.6)]);
  // (the bore: a black throat, and in it the slow match, his own light)
  b.loft(`${nm}bore`, m.bore, [R(34.1, 4.7), R(31.4, 4.3)], { cap: [false, false] });
  b.loft(`${nm}match`, m.glow, [R(31.6, 4.3), R(31.5, 0.1)]);
  // (THE FOOT it stands on when he sets it down: a broad iron shoe, flat under, brass round its edge, drawn in to the tiller above)
  if (foot && g.u[2] > 0.985) {
    b.loft(`${nm}shoe`, m.brass, [R(-6.15, 6.6), R(-6.1, 7.9), R(-4.4, 7.9), R(-4.2, 6.9)], { cap: [true, false] });
    b.loft(`${nm}shank`, m.iron, [R(-4.3, 7.1), R(-3.0, 5.6), R(0.4, 3.9), R(4.4, 4.2)], { cap: [true, false] });
  } else if (foot) {
    // (the gun tipped back in it: the foot stays flat on the floor, its cup round the tiller's end)
    const e = gunAt(g, -4.6), F = (z: number, r: number, k = 0): V3[] => ring([e[0] + g.u[0] * k, e[1] + g.u[1] * k, z], [r, 0, 0], [0, r, 0], N, undefined, 18);
    b.loft(`${nm}shoe`, m.brass, [F(0.05, 6.6), F(0.1, 7.9), F(1.8, 7.9), F(2.0, 6.9)], { cap: [true, false] });
    b.loft(`${nm}shank`, m.iron, [F(1.9, 7.1), F(3.2, 5.6, 0.6), F(5.6, 4.0, 2.6)], { cap: [true, true] });
  }
  const pin = (s: number, y: number, r: number): V3[] => ring(gunAt(g, GUN.trunnion, y * s), mul(g.u, r), mul(g.up, r), 8, undefined, 22.5);
  b.loft(`${nm}pin1`, m.rope, [pin(1, 4.6, 2.2), pin(1, 9.2, 2.2), pin(1, 9.8, 1.5)], { cap: [false, true] });
  b.loft(`${nm}pin-1`, m.iron, [pin(-1, 4.6, 2.0), pin(-1, 7.4, 2.0)], { cap: [false, true] });
  if (lashed) layRod(b, m0, gunAt(g, 1.6, -4.6, -5.6), g.u, `${nm}rod`);
  // (the touch-hole on top: a breath of the same light)
  b.block(`${nm}touch`, m.glow, gunAt(g, 13, 0, 6.1), mul(g.u, 1.1), mul(left, 1.0), mul(g.up, 0.5));
  b.glows.push({ a: gunAt(g, 34), b: gunAt(g, 37), r: 5, k: ember * 0.9 });
}

/** The rammer: a pole, its head bound in rope. */
export const ROD = 33;
export function layRod(b: Solid7, m: Stuffs, a: V3, u: V3, nm: string): void {
  const x = sq([1, 0, 0], u, [0, 1, 0]), y = cross(u, x), Q = (k: number, r: number): V3[] => ring(at3(a, u, k), mul(x, r), mul(y, r), 6);
  b.loft(nm, m.oak, [Q(0, 1.1), Q(ROD, 1.1)], { cap: [true, true] });
  b.loft(`${nm}head`, m.rope, [Q(-0.2, 1.8), Q(0.6, 2.7), Q(3.8, 2.7), Q(4.4, 1.6)], { cap: [true, true] });
}

/** A POWDER KEG: pale oak, two dark hoops, a lid, a short fuse in it. */
export function layKeg(b: Solid7, m: Stuffs, k: Keg, nm: string): void {
  const u = k.u, x = sq(k.f ?? [1, 0, 0], u, [0, 1, 0]), y = cross(u, x), N = 10;
  const R = (z: number, r: number): V3[] => ring(at3(k.p, u, z), mul(x, r), mul(y, r), N, undefined, 18);
  b.loft(`${nm}`, m.oak, [R(-6, 3.4), R(-3, 4.4), R(3, 4.4), R(6, 3.4)], { cap: [true, false] });
  b.loft(`${nm}h1`, m.hoop, [R(-4.9, 3.7), R(-4.7, 4.5), R(-3.1, 4.95), R(-2.9, 4.2)]);
  b.loft(`${nm}h2`, m.hoop, [R(2.9, 4.2), R(3.1, 4.95), R(4.7, 4.5), R(4.9, 3.7)]);
  b.loft(`${nm}lid`, m.oak, [R(6, 3.4), R(5.4, 2.9)], { cap: [false, true], dk: () => 0.16 });
  if (k.lit === undefined) return;
  const burnt = k.lit, tip = at3(k.p, u, 9.6 - burnt * 3, x, 1.2);
  b.loft(`${nm}fuse`, m.rope, [0.75, 0.6].map((r, i) => ring(i ? tip : at3(k.p, u, 5.2), mul(x, r), mul(y, r), 4)), { cap: [false, true] });
  b.ball(`${nm}spark`, m.spark, tip, [1.6, 0, 0], [0, 1.6, 0], [0, 0, 1.6], 3, 5);
  b.glows.push({ a: tip, b: tip, r: 6, k: 1 });
}

/** THE BARREL he sets down (his hold): as high as his belt, two thirds as wide, its oak staves swelling, three iron hoops, a sunk lid with the fuse in it, as long as a finger. `k.p` its middle. */
export const BARREL = { half: 14, end: 7.3, belly: 9.5 };
export const barrelR = (z: number): number => BARREL.end + (BARREL.belly - BARREL.end) * Math.cos((Math.min(1, Math.abs(z) / BARREL.half) * Math.PI) / 2);
export function layBarrel(b: Solid7, m: Stuffs, k: Keg, nm: string): void {
  const u = k.u, x = sq(k.f ?? [1, 0, 0], u, [0, 1, 0]), y = cross(u, x), N = 16, H = BARREL.half;
  const R = (z: number, r: number): V3[] => ring(at3(k.p, u, z), mul(x, r), mul(y, r), N, undefined, 11);
  const Z = [-H, -10.4, -5.4, 0, 5.4, 10.4, H];
  // (no two staves beside one another of one tone)
  const TONE = [0, 0.13, -0.03, 0.1, 0.02, 0.16, -0.04, 0.09];
  b.loft(nm, m.oak, Z.map((z) => R(z, barrelR(z))), { cap: [true, false], dk: (_i, j) => TONE[(j * 5) % 8] });
  for (const [i, z] of [-10.6, 0, 10.6].entries()) b.loft(`${nm}h${i}`, m.hoop, [R(z - 1.5, barrelR(z - 1.5) - 0.2), R(z - 1.3, barrelR(z - 1.3) + 0.75), R(z + 1.3, barrelR(z + 1.3) + 0.75), R(z + 1.5, barrelR(z + 1.5) - 0.2)]);
  b.loft(`${nm}rim`, m.oak, [R(H, BARREL.end), R(H, BARREL.end - 1.3), R(H - 1.5, BARREL.end - 1.5)], { dk: () => -0.1 });
  b.loft(`${nm}lid`, m.oak, [R(H - 1.5, BARREL.end - 1.4), R(H - 1.55, 0.1)], { dk: (_i, j) => (Math.floor(j / 2) % 2 ? 0.26 : 0.16) });
  if (k.lit === undefined) return;
  // (it stands up out of the lid and leans over; it burns down from its tip)
  const left = 1 - k.lit, pts = [0, 0.34, 0.67, 1].map((q) => at3(k.p, u, H - 1.5 + 6.6 * q * (0.25 + 0.75 * left), x, 2.6 * q * q * left)), tip = pts[3];
  b.loft(`${nm}fuse`, m.rope, pts.map((p) => ring(p, mul(x, 0.8), mul(y, 0.8), 5)), { cap: [false, true] });
  b.ball(`${nm}spark`, m.spark, tip, [1.8, 0, 0], [0, 1.8, 0], [0, 0, 1.8], 3, 5);
  b.glows.push({ a: tip, b: tip, r: 7, k: 1 });
}

/** A section of his trunk: its middle, forward and left, how far it goes forward, back and to each side. */
interface Sec { c: V3; f: V3; l: V3; fr: number; bk: number; w: number }
const NT = 14;
const secRing = (o: Sec, out = 0): V3[] => Array.from({ length: NT }, (_, j) => {
  const a = ((j + 0.5) / NT) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
  // (squarer than a circle: a chest and a belly, not a pipe)
  const k = 1 / Math.pow(Math.pow(Math.abs(c), 2.5) + Math.pow(Math.abs(s), 2.5), 1 / 2.5);
  return at3(o.c, o.f, c * k * ((c > 0 ? o.fr : o.bk) + out), o.l, s * k * (o.w + out));
});
const secAt = (o: Sec, deg: number, out: number): V3 => {
  const c = Math.cos(deg * D), s = Math.sin(deg * D), k = 1 / Math.pow(Math.pow(Math.abs(c), 2.5) + Math.pow(Math.abs(s), 2.5), 1 / 2.5);
  return at3(o.c, o.f, c * k * ((c > 0 ? o.fr : o.bk) + out), o.l, s * k * (o.w + out));
};
const secMix = (a: Sec, b: Sec, k: number): Sec => ({ c: lerp3(a.c, b.c, k), f: norm(lerp3(a.f, b.f, k)), l: norm(lerp3(a.l, b.l, k)), fr: a.fr + (b.fr - a.fr) * k, bk: a.bk + (b.bk - a.bk) * k, w: a.w + (b.w - a.w) * k });

/** His trunk from the root of his neck to his belt. */
export function trunkSecs(s: Skeleton): Sec[] {
  const B = CN_BUILD, [ribs, belly, pel] = trunkOf(B, s), [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips, [bf, bl, bu] = s.belly;
  return [
    { c: at3(s.neck, cu, 0.9, cf, -0.4), f: cf, l: cl, fr: 4.0, bk: 4.0, w: 5.8 },
    { c: at3(s.neck, cu, -2.1), f: cf, l: cl, fr: 6.0, bk: 5.8, w: 11.0 },
    { c: at3(ribs.c, cu, 0.6), f: cf, l: cl, fr: 9.8, bk: 7.2, w: 12.6 },
    { c: at3(ribs.c, cu, -4.2), f: cf, l: cl, fr: 10.8, bk: 7.0, w: 12.6 },
    { c: at3(belly.c, bu, -1.0), f: bf, l: bl, fr: 13.6, bk: 7.0, w: 13.2 },
    { c: at3(pel.c, hu, 1.4), f: hf, l: hl, fr: 11.4, bk: 6.6, w: 11.8 },
  ];
}

export interface CnFrame { px: Px; drawn: Drawn7; ax: number; ay: number; muzzle: { x: number; y: number }; breech: { x: number; y: number }; over: boolean; solid: Solid7 }

/** ALL OF HIM as flat pieces. */
export function buildCannoneer(st0: CnState): Solid7 {
  const { s, gun } = st0, B = CN_BUILD, b = new Solid7(), ember = st0.ember ?? 0.35, m = stuffs(b, ember);
  b.sun = 0.53;
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips, [ff, fl, fu] = s.face;

  // --- THE LEGS: canvas trousers full to the knee, bagged over sea boots with a turned-down top
  const [lH, lK, lA] = B.legR;
  for (const S of ['L', 'R'] as const) {
    const L = S === 'L', hip = L ? s.hipL : s.hipR, knee = L ? s.kneeL : s.kneeR, ankle = L ? s.ankleL : s.ankleR, heel = L ? s.heelL : s.heelR, toe = L ? s.toeL : s.toeR;
    const foot = norm(sub(toe, heel)), td = norm(sub(knee, hip)), sd = norm(sub(ankle, knee));
    const tf = sq(foot, td), ts = norm(cross(td, tf)), sf = sq(foot, sd), ss = norm(cross(sd, sf));
    const T = (t: number, f: number, k: number, w: number): V3[] => Array.from({ length: 8 }, (_, j) => { const a = (j / 8) * 2 * Math.PI, c = Math.cos(a); return at3(lerp3(hip, knee, t), tf, c * (c > 0 ? f : k), ts, Math.sin(a) * w); });
    b.loft(`thigh${S}`, m.trouser, [T(-0.02, lH + 1.0, lH + 0.2, lH + 1.0), T(0.4, lH + 1.6, lH + 0.4, lH + 1.0), T(0.95, lK + 1.9, lK + 1.0, lK + 1.4), T(1.08, lK + 0.9, lK + 0.8, lK + 1.1)], { cap: [true, true] });
    const C = (t: number, f: number, k: number, w: number): V3[] => Array.from({ length: 8 }, (_, j) => { const a = (j / 8) * 2 * Math.PI, c = Math.cos(a); return at3(lerp3(knee, ankle, t), sf, c * (c > 0 ? f : k), ss, Math.sin(a) * w); });
    b.loft(`calf${S}`, m.trouser, [C(-0.08, lK + 0.9, lK + 0.8, lK + 1.1), C(0.16, lK + 1.4, lK + 1.6, lK + 1.6), C(0.42, lK + 0.8, lK + 1.2, lK + 1.0)], { cap: [true, true] });
    b.loft(`boot${S}`, m.boot, [C(0.4, lK + 0.4, lK + 0.8, lK + 0.6), C(0.72, lA + 1.0, lA + 1.3, lA + 1.1), C(1.0, lA + 1.0, lA + 0.9, lA + 0.9)].map((r) => r.map((p) => floor(p, 0.02))), { cap: [true, true] });
    b.loft(`top${S}`, m.leather, [C(0.3, lK + 0.6, lK + 1.0, lK + 0.8), C(0.33, lK + 1.9, lK + 2.3, lK + 2.1), C(0.56, lK + 1.6, lK + 2.0, lK + 1.8), C(0.58, lK + 0.2, lK + 0.6, lK + 0.4)].map((r) => r.map((p) => floor(p, 0.02))));
    const fu0 = norm(sub([0, 0, 1], mul(foot, foot[2])), [0, 0, 1]), fs = norm(cross(fu0, foot)), len0 = len(sub(toe, heel));
    const sole = add(heel, mul(fu0, -Math.min(1, Math.max(0, heel[2]))));
    const row = (x: number, w: number, hi: number): V3[] => [[-1, 0], [-0.92, 0.7], [-0.4, 1], [0.4, 1], [0.92, 0.7], [1, 0]].map(([l, z]) => floor(at3(at3(sole, foot, x), fs, l * w, fu0, z * hi), 0.02));
    b.loft(`foot${S}`, m.boot, [row(-1.6, 2.9, 4.4), row(len0 * 0.3, 3.4, 6.2), row(len0 * 0.72, 4.1, 5.0), row(len0 + 1.4, 3.8, 4.0), row(len0 + 2.8, 2.6, 2.2)], { cap: [true, true] });
  }

  // --- THE TRUNK: the striped shirt, one skin from neck to belt; the lifting belt; the seat of the trousers
  const secs = trunkSecs(s);
  // (the shirt over his belly comes after him: most at the belly, nothing at neck and belt)
  if (st0.swing) [3, 2].forEach((i) => { if (i < secs.length - 1) secs[i] = { ...secs[i], c: add(secs[i].c, mul(st0.swing as V3, 0.6)) }; });
  {
    // (rings at equal steps down him, so that the bands of the shirt are equal; `u` is the band)
    const downs = [0];
    for (let i = 1; i < secs.length; i++) downs.push(downs[i - 1] + len(sub(secAt(secs[i], 90, 0), secAt(secs[i - 1], 90, 0))) * 0.5 + len(sub(secs[i].c, secs[i - 1].c)) * 0.5);
    const BAND = 3.1;
    for (let i = 0; i + 1 < secs.length; i++) {
      const A = secRing(secs[i]), C = secRing(secs[i + 1]), u0 = downs[i] / BAND, u1 = downs[i + 1] / BAND;
      for (let j = 0; j < NT; j++) { const k = (j + 1) % NT; b.quad('shirt', m.shirt, A[j], C[j], C[k], A[k], 0, -1, [u0, 0, u1, 1]); }
    }
  }
  const low = secs[secs.length - 1], [, , pel] = trunkOf(B, s);
  const beltAt = (z: number, o: number): V3[] => secRing({ ...low, c: at3(low.c, hu, z) }, o);
  b.loft('belt', m.leather, [beltAt(2.4, 0.2), beltAt(2.2, 1.3), beltAt(-2.6, 1.0), beltAt(-2.8, 0)]);
  b.block('buckle', m.brass, secAt({ ...low, c: at3(low.c, hu, -0.2) }, 0, 1.6), mul(hl, 2.4), mul(hu, 1.9), mul(hf, 0.6));
  const hipMid = lerp3(s.hipL, s.hipR, 0.5);
  const seat = (c: V3, fr: number, bk: number, w: number): V3[] => secRing({ c, f: hf, l: hl, fr, bk, w });
  b.loft('seat', m.trouser, [seat(at3(low.c, hu, -1.6), 11.0, 6.6, 11.7), seat(at3(pel.c, hu, -2.4), 9.4, 7.0, 12.2), seat(at3(hipMid, hu, -3.6), 6.4, 6.2, 10.4)], { cap: [false, true] });
  // THE HARNESS: two broad straps over his shoulders and down to the belt, front and back
  for (const sd of [1, -1]) {
    const pts: V3[] = [], outs: V3[] = [];
    const put = (o: Sec, deg: number, k: number): void => { const p = secAt(o, deg, k); pts.push(p); outs.push(norm(sub(p, o.c))); };
    put(low, 50 * sd, 1.1);
    for (const i of [4, 3, 2]) put(secs[i], (50 + (4 - i) * 2) * sd, 0.9);
    put(secs[1], 66 * sd, 0.9);
    put({ ...secs[1], c: at3(secs[1].c, cu, 1.6) }, 92 * sd, -1.2);
    put(secs[1], 122 * sd, 0.9);
    for (const i of [2, 3, 4]) put(secs[i], (140 + (i - 2) * 4) * sd, 0.9);
    put(low, 148 * sd, 1.1);
    const rows = pts.map((p, i) => { const t = norm(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])), a = norm(cross(t, outs[i])); return [at3(p, a, 1.7), at3(p, a, -1.7)]; });
    b.loft(`strap${sd}`, m.leather, rows, { open: true });
  }

  // --- THE KEGS on his back, upright side by side like casks on a cart: the middle one a hand higher
  {
    const pl = at3(s.neck, cu, -1.8, cf, -(secs[2].bk + 5.3)), up = norm(at3(cu, cf, -0.06));
    // (each swings after him on its own rope, the high one most)
    const sw = st0.swing;
    [[-9.4, 0], [9.4, 0], [0, 3.4]].slice(0, st0.worn).forEach(([y, z], i) => layKeg(b, m, { p: add(at3(pl, cl, y, up, z), sw ? mul(sw, [0.8, 0.8, 1.1][i]) : [0, 0, 0]), u: sw ? norm(add(up, mul([sw[0], sw[1], 0], 0.07))) : up, f: cf }, `keg${i}`));
    // (the plank they stand on)
    b.block('plank', m.leather, at3(pl, up, -7.2, cf, 0.6), mul(cl, 13.4), mul(cf, 4.2), mul(up, 1.0));
  }

  // --- THE ARMS: bare, thick; a great round shoulder that covers the shirt's edge from every side
  const [aS, aE, aW] = B.armR;
  for (const S of ['L', 'R'] as const) {
    const L = S === 'L', sh = L ? s.shoulderL : s.shoulderR, el = L ? s.elbowL : s.elbowR, hand = L ? s.handL : s.handR, outS = mul(cl, L ? 1 : -1);
    const ud = norm(sub(el, sh), [0, 0, -1]), fd = norm(sub(hand, el), cf);
    let bend = sub(ud, fd);
    bend = len(bend) > 0.15 ? norm(bend) : mul(cf, -1);
    const uf = sq(bend, ud), us = norm(cross(ud, uf));
    const flex = clamp(1 - (dot(ud, fd) + 1) / 2);
    const up = (t: number, back: number, front: number, w: number): V3[] => Array.from({ length: 8 }, (_, j) => { const a = ((j + 0.5) / 8) * 2 * Math.PI, c = Math.cos(a); return at3(lerp3(sh, el, t), uf, c * (c > 0 ? back : front), us, Math.sin(a) * w); });
    // (upper arm: the shoulder's cap, the biceps swelling as the elbow bends)
    b.loft(`upper${S}`, m.skin, [up(-0.2, 2.2, 2.2, 2.4), up(-0.06, aS + 0.2, aS + 0.2, aS + 0.2), up(0.2, aS + 1.1, aS + 1.0, aS + 1.0), up(0.52, aS + 0.2, aS + 0.4 + flex * 1.4, aS), up(0.98, aE + 0.3, aE + 0.2, aE + 0.3), up(1.12, aE - 1.4, aE - 1.2, aE - 1.4)], { cap: [true, true] });
    // (forearm: like a ham, thickest below the elbow; a broad band of leather at the wrist)
    const vf = norm(add(mul(sq(bend, fd), 0.6), mul(sq(outS, fd), 0.8)), uf), vv = sq(vf, fd), vs = norm(cross(fd, vv));
    const fore = (t: number, r: number, o = 1): V3[] => Array.from({ length: 8 }, (_, j) => { const a = ((j + 0.5) / 8) * 2 * Math.PI, c = Math.cos(a); return at3(lerp3(el, hand, t), vv, c * r * (c > 0 ? 1.08 * o : 0.94), vs, Math.sin(a) * r); });
    b.loft(`fore${S}`, m.skin, [fore(-0.14, aE - 1.0), fore(0.02, aE + 0.7), fore(0.28, aE + 1.35, 1.06), fore(0.66, aW + 1.2), fore(0.8, aW + 0.8)], { cap: [true, true] });
    b.loft(`cuff${S}`, m.leather, [fore(0.56, aW + 1.2), fore(0.58, aW + 2.2), fore(0.8, aW + 1.7), fore(0.82, aW + 0.7)], { cap: [true, true] });
    // THE HAND
    const grip = L ? st0.gripL : st0.gripR;
    if (!Array.isArray(grip) && 'over' in grip) {
      // (over a barrel: the palm on it where it is met, four fingers bent on round it as one hand, the knuckles a ridge across them, the thumb apart along it)
      const o = sq(grip.over, grip.u), side = L ? 1 : -1, t0 = cross(grip.u, o), way = mul(t0, dot(t0, fd) >= 0 ? 1 : -1), mid = at3(hand, o, -grip.r);
      const slab = (deg: number, w: number, h: number, shift = 0): V3[] => { const a = deg * D, n = add(mul(o, Math.cos(a)), mul(way, Math.sin(a))); return ([[-1, 0], [1, 0], [1, 1], [-1, 1]] as const).map(([i, j]) => at3(at3(mid, grip.u, i * w + shift), n, grip.r - 1.4 + j * h)); };
      b.loft(`fist${S}`, m.skin, [slab(-30, 2.4, 3.0), slab(-6, 3.4, 3.7), slab(22, 3.5, 3.5)], { cap: [true, true], dk: (_i, j) => (j === 2 ? 0.12 : 0) });
      for (const [i, end] of [[-1.5, 84], [-0.5, 94], [0.5, 90], [1.5, 78]] as const) b.loft(`finger${S}${i > 0 ? Math.ceil(i) : Math.floor(i)}`, m.skin, [slab(18, 0.86, 3.1, i * 1.75), slab(50, 0.86, 3.2, i * 1.75), slab(end, 0.72, 2.5, i * 1.7)], { cap: [true, true], dk: () => (i === -0.5 || i === 1.5 ? -0.07 : 0.05) });
      b.loft(`thumb${S}`, m.skin, [slab(-16, 1.0, 3.0, -3.0 * side), slab(8, 1.0, 2.9, -4.7 * side), slab(26, 0.8, 2.4, -5.2 * side)], { cap: [true, true], dk: () => 0.04 });
    } else if (Array.isArray(grip) || !('palm' in grip)) {
      const g = norm(grip as V3), reach = sq(fd, g, sq(cu, g)), over = norm(cross(g, reach)), mid = lerp3(s.shoulderL, s.shoulderR, 0.5);
      const bh = dot(over, sub(hand, mid)) >= 0 ? over : mul(over, -1);
      const F = [[-3.4, 1.5, 2.7], [-0.5, 3.2, 3.3], [1.9, 3.2, 3.4], [3.6, 1.1, 3.4], [3.2, -2.2, 3.3], [0.2, -3.0, 3.1]] as const;
      const edge = ([x, o, w]: readonly [number, number, number], t: number): V3 => at3(hand, reach, x, bh, o, g, t * w);
      for (let i = 0; i < F.length; i++) b.quad(`fist${S}`, m.skin, edge(F[i], -1), edge(F[(i + 1) % 6], -1), edge(F[(i + 1) % 6], 1), edge(F[i], 1), i === 1 ? 0.16 : i === 2 ? 0 : -0.1);
      for (const t of [-1, 1]) for (let i = 1; i < 5; i++) b.tri(`fist${S}`, m.skin, edge(F[0], t), edge(F[i], t), edge(F[i + 1], t), -0.04);
      const tb = ([x, y, o, r]: readonly [number, number, number, number]): V3[] => [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([i, j]) => at3(at3(hand, reach, x, g, y, bh, o), g, i * r, bh, j * r));
      b.loft(`thumb${S}`, m.skin, [tb([-2.2, 1.2, -1.6, 1.5]), tb([0.7, 3.0, -3.4, 1.5]), tb([3.1, 2.4, -3.4, 1.0])], { cap: [true, true], dk: () => 0.05 });
    } else {
      // (open: a broad palm, four fingers in one slab and the thumb apart)
      const n = norm(grip.palm), way = sq(fd, n, sq(cf, n)), ac = cross(n, way), c0 = at3(hand, way, 1.4);
      const slab = (x: number, w: number, h: number): V3[] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => at3(at3(c0, way, x), ac, i * w, n, j * h));
      b.loft(`fist${S}`, m.skin, [slab(-3.2, 2.2, 1.5), slab(-0.6, 3.5, 1.7), slab(2.6, 3.4, 1.2), slab(6.0, 2.6, 0.8)], { cap: [true, true] });
      const side = L ? 1 : -1;
      b.loft(`thumb${S}`, m.skin, [slab(-1.6, 1, 1).map((p) => at3(p, ac, -3.0 * side)), slab(1.8, 0.8, 0.8).map((p) => at3(p, ac, -4.8 * side))], { cap: [true, true] });
    }
  }

  // --- THE HEAD: a square skull on a bull's neck, a red cloth tied tight over it, brows like a shelf, a great brown beard
  const R = B.headR, H = (x: number, y: number, z: number): V3 => at3(s.head, ff, x * R[0], fl, y * R[1], fu, z * R[2]);
  const headRing = (z: number, f: number, k: number, w: number, tip = 0, n = 10): V3[] => Array.from({ length: n }, (_, j) => { const a = ((j + 0.5) / n) * 2 * Math.PI, c = Math.cos(a); return H(c * (c > 0 ? f : k), Math.sin(a) * w, z + tip * c); });
  b.loft('neck', m.skin, [0, 1].map((t) => { const c = lerp3(at3(s.neck, cu, -0.8), at3(s.head, fu, -1.6, ff, -0.8), t), r = 5.0 - t * 0.7; return ring(c, mul(cf, r), mul(cl, r * 1.12), 8, undefined, 22.5); }));
  b.loft('face', m.face, [headRing(-1.0, 0.72, 0.6, 0.74), headRing(-0.55, 1.0, 0.9, 1.0), headRing(0.1, 1.0, 1.0, 1.02), headRing(0.42, 0.98, 1.0, 1.0)], { cap: [true, true] });
  for (const sd of [1, -1]) {
    b.block('ear', m.face, H(-0.12, 1.1 * sd, -0.12), mul(ff, 1.0), mul(fl, 0.6), mul(fu, 1.3));
    b.block('cheek', m.face, H(0.84, 0.5 * sd, -0.2), mul(ff, 0.9), mul(fl, 1.2), mul(fu, 0.55), 0.08);
  }
  b.loft('cloth', m.cloth, [headRing(0.4, 1.04, 1.1, 1.08, 0.2), headRing(0.48, 1.12, 1.18, 1.18, 0.2), headRing(0.76, 1.1, 1.14, 1.13, 0.12), headRing(1.06, 0.72, 0.8, 0.78, 0.04)], { cap: [false, true] });
  {
    // (the knot behind his right ear, its two ends hanging, blown back by his own going)
    const kn = H(-1.12, -0.52, 0.22), lag = st0.lag ?? [0, 0, 0];
    b.ball('knot', m.cloth, kn, mul(ff, 1.5), mul(fl, 1.7), mul(fu, 1.5), 3, 6);
    for (const [y, l, o] of [[-0.9, 9.5, 0.3], [1.0, 7.5, -0.2]] as const) {
      const dn = norm(add(add(mul(ff, -0.55), mul(fl, -0.12 + o * 0.5)), add([0, 0, -1], mul(lag, 0.16)))), ac = norm(cross(dn, ff), fl);
      const p0 = at3(kn, fl, y), p1 = at3(p0, dn, l * 0.5, ff, -1.2), p2 = at3(p0, dn, l);
      b.quad('knot', m.cloth, at3(p0, ac, 0.9), at3(p1, ac, 2.0), at3(p1, ac, -2.0), at3(p0, ac, -0.9));
      b.quad('knot', m.cloth, at3(p1, ac, 2.0), at3(p2, ac, 1.5), at3(p2, ac, -1.7), at3(p1, ac, -2.0));
    }
  }
  // (the beard: from ear to ear, square, down onto his chest; the moustache over it, lit)
  b.loft('beard', m.hair, [headRing(-0.12, 0.7, 0.05, 1.1), headRing(-0.42, 1.06, 0.1, 1.16), headRing(-0.9, 1.34, 0.12, 1.08, -0.05), headRing(-1.42, 1.3, -0.1, 0.8, -0.12), headRing(-1.82, 0.98, -0.3, 0.42, -0.2)], { cap: [true, true] });
  for (const sd of [1, -1]) {
    const T = (x: number, y: number, z: number, r: number): V3[] => [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([i, j]) => at3(H(x, y * sd, z), ff, i * r, fu, j * r));
    b.loft('tache', m.hair, [T(1.16, 0.0, -0.32, 0.9), T(1.12, 0.45, -0.42, 1.15), T(0.9, 1.0, -0.72, 0.5)], { cap: [true, true], dk: () => 0.14 });
    b.loft('brow', m.hair, [T(1.08, 0.14, 0.3, 0.45), T(0.98, 0.78, 0.36, 0.5)], { cap: [true, true] });
  }
  b.loft('nose', m.face, [[H(0.96, 0.2, 0.12), H(0.96, -0.2, 0.12), H(1.12, 0, 0.14)], [H(1.0, 0.36, -0.26), H(1.0, -0.36, -0.26), H(1.52, 0, -0.2)]], { cap: [true, true], dk: () => 0.1 });
  for (const sd of [1, -1]) for (const on of ['face', 'cheek']) if (!st0.shut) {
    // (dark eyes, a dot of white beside each, on the side away from his nose)
    b.dot(H(1.0, 0.42 * sd, 0.06), m.eye, 0, on, 0, 0, 3);
    b.dot(H(0.96, 0.68 * sd, 0.06), m.eye, 4, on, 0, 0, 3);
  }

  layGun(b, m, gun, ember, 'gun', !st0.rod, st0.look, st0.foot);
  if (st0.keg) layBarrel(b, m, st0.keg, 'kegheld');
  if (st0.rod) layRod(b, m, st0.rod.a, norm(sub(st0.rod.b, st0.rod.a)), 'rod');
  if (st0.ball) b.ball('shot', m.iron, st0.ball, [4.0, 0, 0], [0, 4.0, 0], [0, 0, 4.0], 5, 9);
  return b;
}

/** HIM, from one of his sides. `still`: the pose his light is taken from. `flat`: one colour (his outline). */
export function paintCannoneer(o: CnState, side: CnSide, rim: string | null = WU_RIM, still: CnState | null = null): CnFrame {
  const raw = stage('front', CN_CANVAS.ax, CN_CANVAS.ay, CN_CANVAS), st: Stage = turnedStage(raw, CN_SPIN[side]);
  const b = buildCannoneer(o), drawn = paint7(b, st, [], CN_CANVAS.w, CN_CANVAS.h, rim, still ? buildCannoneer(still) : null);
  const [mx, my] = st.at(gunAt(o.gun, GUN.mouth)), [bx, by] = st.at(gunAt(o.gun, 13, 0, 6));
  return { px: drawn.px, drawn, ax: CN_CANVAS.ax, ay: CN_CANVAS.ay, muzzle: { x: mx, y: my }, breech: { x: bx, y: by }, over: st.near(gunAt(o.gun, GUN.mouth)) > st.near(o.s.ribs), solid: b };
}
export type { RGB };
export { stuffs as cnStuffs };
