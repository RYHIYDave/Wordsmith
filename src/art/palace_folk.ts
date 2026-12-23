// THE PALACE'S SMALL ONES ANEW, WHOEVER OF THEM GOES ON TWO FEET (floors 16 to 20): the Hushed Groom and the Hushed Gardener, the
// Lady-in-Waiting, the Silent Order in its three dresses, and the bodies the four Royal Shadows are cast from (art/palace_shadow.ts makes them
// shadows). Behind the game's PALACE_SMALL_ANEW, off (godot/scripts/palace_small.gd); nothing of the game imports this but its bake and its
// pictures. Built, lit and moved as the city's are (art/city_folk.ts, city_moves.ts), on the same bones.
//
// WHO THEY ARE is as it was (art/palace_hands.ts, gallery_ladies.ts, silent_order.ts, royal_shadows.ts: his picks of October): the Gardener's
// tool is his great shears and the Groom's his pitchfork, as he chose them. NEW: the Groom broad, in a short livery jacket, a horse's collar
// over his shoulder; the Gardener bent, a wide hat, an apron with deep pockets, shears as long as he is; the red cloth of all the Hushed over
// the mouth; the Lady wide in her hoops; the Order's cloak a great wide one that opens on white and silver.
import { D, TAU, bend, clamp01, dot3, hash, jointsOf, lerp, lerp3, mod, seg } from './desert_kit';
import type { Canvas, Frame, Joints } from './desert_kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { lay, light } from './cult_light';
import type { Lit, Stuff } from './cult_light';
import { begin, skirt } from './cult_anew';
import { DOZES } from './city_moves';
import { FOLK_FRAME, REST, T, enlist, hushOut } from './city_folk';
import type { CityPose, Folk } from './city_folk';
import type { Px } from '../engine/px';

export type Palace = 'groom' | 'gardener' | 'lady' | 'guest' | 'armed' | 'mask' | 'princess' | 'prince' | 'queen' | 'king';
export const HANDS = ['groom', 'gardener', 'lady', 'guest', 'armed', 'mask'] as const;
export const ROYALS = ['princess', 'prince', 'queen', 'king'] as const;
export const isRoyal = (w: string): boolean => (ROYALS as readonly string[]).includes(w);
export const PAL_CANVAS: Canvas = { w: 380, h: 250, ax: 150, ay: 165 };
/** (the Gardener's lunge goes 3.36 tiles over his own picture) */
export const LUNGE_CANVAS: Canvas = { w: 520, h: 360, ax: 260, ay: 200 };
export const canvasOf = (w: Palace): Canvas => (w === 'gardener' ? LUNGE_CANVAS : isRoyal(w) ? ROYAL_CANVAS : PAL_CANVAS);
export const ROYAL_CANVAS: Canvas = { w: 640, h: 460, ax: 320, ay: 250 };

/** THE STUFFS: the city's, and the palace's own. */
export const PT = {
  ...T,
  felt: ['#1c1634', '#3c3450', '#665c6c', '#938a88', '#c0b8a8', '#e4dcc6', '#fcf8e8'],
  livery: ['#26082c', '#4c0e3a', '#7e1c40', '#b43440', '#dc5a46', '#f48e68', '#ffc8a0'],
  boot: ['#0c0a24', '#161238', '#262050', '#3e3870', '#625e98', '#a09cc8', '#eceaff'],
  satin: ['#14123a', '#252a66', '#43549a', '#7488c4', '#a8bce0', '#dbe6f4', '#ffffff'],
  violet: ['#120828', '#260f44', '#421a62', '#642a80', '#8c48a0', '#b87cc0', '#e6bcdc'],
  lace: ['#2c2658', '#544e88', '#8a86b4', '#bebad6', '#e2e0ee', '#f8f6fb', '#ffffff'],
  glass: ['#1c2452', '#38508c', '#6c8cc0', '#a8c4e4', '#dceaf8', '#ffffff', '#ffffff'],
  velvet: ['#06040f', '#0c0820', '#150f32', '#221a4a', '#372c68', '#5a4e94', '#9c92d0'],
  silk: ['#181438', '#2e2a58', '#504c7e', '#7c7aa6', '#aaaac8', '#d4d4e6', '#f6f6fc'],
  bone: ['#2e2246', '#584868', '#8e7c8a', '#c2b2ac', '#e6dac6', '#fbf4e2', '#ffffff'],
  mail: ['#0c0c26', '#1a1c44', '#30366a', '#525c94', '#8490be', '#bcc8e2', '#f2f8ff'],
  ash: ['#08080c', '#101016', '#1c1c24', '#2c2c36', '#444450', '#6c6c78', '#acacb6'],
  leaf: ['#0a1030', '#12284a', '#1e4c56', '#347254', '#62a04c', '#a2cc58', '#e4f094'],
} as const;
export type PTone = keyof typeof PT;
/** Their clothes in other colours (their list of colours only is another). */
export const PAL_COLOURS: Partial<Record<Palace, readonly Partial<Record<PTone, PTone>>[]>> = {
  groom: [{}, { hair: 'grey' }, { hair: 'mustard', sack: 'linen' }],
  gardener: [{}, { green: 'plum', felt: 'straw' }, { green: 'rust', felt: 'grey' }],
  mask: [{ velvet: 'ash', boot: 'ash' }],
  lady: [{}, { hair: 'grey', violet: 'plum' }, { hair: 'rust', violet: 'blue' }],
};

/** What a pose of theirs has more than the city's. */
export interface PalPose extends CityPose {
  /** The left hand's own tool (the Prince's mask, the Queen's mirror): the way it goes up out of the fist. */
  left: V3 | null;
  /** The glass flares: 0 to 1. The crown is on his head (1) or gone (0). */
  flare: number;
  crown: number;
  /** The tool let go of: 0 held, up to 1 lying; where it was let go (its fist and its way), and where it lies. */
  drop: number;
  /** The vine: how long it is out (lengths; 0: coiled in her hand), the way it goes (degrees to her left), how it swings, how high its end. */
  vine: number;
  vineAz: number;
  vineUp: number;
  /** Her wings: 0 folded behind her, 1 thrown up. */
  wings: number;
  /** A shadow: 0 lying on the floor, 1 upright; seen on its edge (1 broad, 0 a line); torn to smoke (0 whole, 1 gone); how much it smokes; its moment. */
  rise: number;
  broad: number;
  torn: number;
  smoke: number;
  /** Drawn into its glass (1: all of it). Its sign left standing, 0 none, 1 whole. */
  into: number;
  sign: number;
  /** The mask of the last: how far its halves have parted. */
  split: number;
}
const MORE = { left: null, flare: 0, crown: 1, drop: 0, vine: 0, vineAz: 0, vineUp: 0, wings: 0.35, rise: 1, broad: 1, torn: 0, smoke: 0.4, into: 0, sign: 0, split: 0 } as const;

interface Build { wide: number; deep: number; arm: number; belly: number; size: number; long: number; rx: number; ry: number }
export const BUILDS: Record<Palace, Build> = {
  groom: { wide: 1.32, deep: 1.16, arm: 1.3, belly: 0.25, size: 1.03, long: 7, rx: 7.4, ry: 8.4 },
  gardener: { wide: 1.02, deep: 1.0, arm: 1.12, belly: 0.1, size: 1.03, long: 9, rx: 7.2, ry: 7.6 },
  lady: { wide: 0.86, deep: 0.86, arm: 0.82, belly: 0, size: 1.03, long: 30.6, rx: 13, ry: 18 },
  guest: { wide: 1.06, deep: 1.0, arm: 0.95, belly: 0, size: 1.08, long: 9, rx: 6.6, ry: 7.4 },
  armed: { wide: 1.24, deep: 1.12, arm: 1.2, belly: 0, size: 1.08, long: 13, rx: 7.6, ry: 8.8 },
  mask: { wide: 1.06, deep: 1.0, arm: 0.95, belly: 0, size: 1.08, long: 9, rx: 6.6, ry: 7.4 },
  princess: { wide: 0.86, deep: 0.86, arm: 0.84, belly: 0, size: 1.1, long: 30.6, rx: 13.5, ry: 15 },
  prince: { wide: 1.0, deep: 0.95, arm: 0.95, belly: 0, size: 1.1, long: 15, rx: 8.6, ry: 9.6 },
  queen: { wide: 0.86, deep: 0.86, arm: 0.84, belly: 0, size: 1.12, long: 30.6, rx: 11, ry: 12 },
  king: { wide: 1.5, deep: 1.4, arm: 1.5, belly: 0.5, size: 1.24, long: 12, rx: 9.4, ry: 10.4 },
};
const frameOf = (w: Palace): Frame => ({ ...FOLK_FRAME, shoulder: [0, 7 * BUILDS[w].wide, 44], hipOut: BUILDS[w].wide > 1.1 ? 3.9 : 3 });
/** Where the great shears turn, from between the hands that hold them. */
export const SHEAR = { grip: 15, blade: 25, butt: 5.5 } as const;
/** The pitchfork: its butt, its three tines, from the fist. */
export const FORK = { butt: 27, neck: 17, tine: 13 } as const;

const PREST: Record<Palace, PalPose> = (() => {
  const base: PalPose = { ...REST.porter, ...MORE };
  const lady: Partial<PalPose> = { hip: [0, 0, 0], hips: [2, 0, 0], chest: [2, 0, -10], head: [-4, 0, 6] };
  return {
    // (planted, broad, the fork upright beside him, the free hand forward)
    groom: { ...base, hip: [0, 0, -1.6], hips: [2, 0, 6], chest: [6, 0, 10], head: [-6, 0, -10], footR: [-5, -6, 2.2], footL: [5, 5.6, 2.2], handR: [6, -18, 30], handL: [15, 10, 32], elbowR: [-0.7, -0.8, -0.2], elbowL: [-0.5, 0.9, -0.4], openR: 0, openL: 0.9, tool: norm([-0.04, -0.14, 1]), flat: [0.4, 1, 0] },
    // (bent, his hands apart on the two hafts, the blades open up and before him)
    gardener: { ...base, hip: [-1.4, 0, -3], hips: [12, 0, 0], chest: [24, 0, 0], head: [-26, 0, 0], footR: [-5, -5, 2.2], footL: [5, 4.8, 2.2], handR: [21, -4.6, 23], handL: [22, 7, 25], elbowR: [-0.6, -1, -0.2], elbowL: [-0.6, 1, -0.2], openR: 0, openL: 0, tool: norm([0.42, 0.1, 1]) },
    // (upright, narrow over the wide hoops; the glass up beside her face, the other hand on her skirt)
    lady: { ...base, ...lady, handR: [9.5, -15, 46], handL: [9, 14, 31], elbowR: [-0.2, -1, -0.5], elbowL: [-0.7, 0.8, 0], openR: 0, openL: 0.3, tool: norm([0.1, -0.2, 1]), flat: [1, -0.1, 0.1] },
    // (utterly still: straight, the head a little down, a white hand on the knife's hilt)
    guest: { ...base, hip: [0, 0, -0.4], hips: [0, 0, 0], chest: [3, 0, -6], head: [2, 0, 4], footR: [-2, -4, 2.2], footL: [3, 4, 2.2], handR: [11.5, -1, 33], handL: [10, 6.5, 29], elbowR: [-0.3, -1, 0.1], elbowL: [-0.3, 1, 0.1], openR: 0.2, openL: 0.2, gag: 1, tool: null },
    armed: { ...base, hip: [0, 0, -0.8], hips: [0, 0, 0], chest: [4, 0, -6], head: [2, 0, 4], footR: [-3, -5.6, 2.2], footL: [4, 5.4, 2.2], handR: [13, -2, 32], handL: [11, 10, 29], elbowR: [-0.3, -1, 0.1], elbowL: [-0.3, 1, 0.1], openR: 0.2, openL: 0.2, tool: null },
    mask: { ...base, hip: [0, 0, 0], hips: [0, 0, 0], chest: [3, 0, -6], head: [2, 0, 4], footR: [-2, -4, 2.2], footL: [3, 4, 2.2], handR: [11.5, -4, 31], handL: [10, 7, 30], elbowR: [-0.3, -1, 0.1], elbowL: [-0.3, 1, 0.1], openR: 0.7, openL: 0.7, tool: null, smoke: 0.6 },
    // (THE SHADOWS stand so that their outline tells them)
    princess: { ...base, ...lady, chest: [0, 0, -14], handR: [12, -15, 30], handL: [15, 9, 34], openR: 0, openL: 0.8, elbowR: [-0.4, -1, 0], elbowL: [-0.4, 1, -0.2], wings: 0.55 },
    prince: { ...base, hip: [-0.6, 0, -0.6], hips: [-2, 0, -24], chest: [-4, 0, -14], head: [0, 0, 26], footR: [-6, -4, 2.2], footL: [8, 3, 2.2], handR: [8, -21, 30], handL: [-6, 14, 31], elbowR: [-0.4, -0.9, 0.2], elbowL: [-0.6, 1, 0.1], openR: 0, openL: 0.3, tool: norm([-0.16, 0.05, 1]) },
    queen: { ...base, ...lady, hips: [-2, 0, 0], chest: [-3, 0, -10], head: [-6, 0, 0], handR: [12, -16, 37], handL: [10, 12, 33], openR: 0, openL: 0.5, elbowR: [-0.4, -1, 0.1], elbowL: [-0.4, 1, 0.1], tool: norm([0.35, -0.2, 1]) },
    king: { ...base, hip: [0, 0, -1.4], hips: [2, 0, 8], chest: [8, 0, 8], head: [-8, 0, -8], footR: [-6, -7, 2.2], footL: [6, 6.4, 2.2], handR: [11, -20, 33], handL: [13, 14, 27], elbowR: [-0.4, -1, 0], elbowL: [-0.5, 1, 0.1], openR: 0, openL: 0.1, tool: norm([-0.06, -0.5, 1]), flat: [0.7, 0.7, 0.2] },
  };
})();
for (const w of Object.keys(PREST) as Palace[]) enlist(w, frameOf(w), PREST[w]);
export const restOf = (w: Palace): PalPose => PREST[w];
{
  const nod = { hip: [0, 0, -1.4] as V3, chest: [25, 3, 0] as V3, head: [30, 6, 6] as V3, eyes: 0, hush: 0 };
  const Z = DOZES as Record<string, Partial<PalPose>>;
  // (each asleep on his feet, leaning on what he has)
  Z.groom = { ...nod, hip: [2, 0, -2.4], hips: [8, 0, 0], chest: [26, -4, -6], handR: [16, -9, 36], handL: [16, 1, 41], openL: 0, tool: norm([-0.05, 0.02, 1]) };
  Z.gardener = { ...nod, hip: [-1, 0, -3], hips: [12, 0, 0], chest: [36, 0, 0], head: [22, 0, 0], handR: [15, -4.4, 26], handL: [15, 4.4, 26.6], tool: norm([0.5, 0, -0.42]) };
  Z.lady = { ...nod, hip: [0, 0, 0], chest: [14, 2, -4], head: [26, 6, 4], handR: [17, -10, 32], handL: [15, 9, 32], tool: norm([0.7, -0.2, 0.5]) };
  for (const w of ['guest', 'armed', 'mask']) Z[w] = { ...nod, hip: [0, 0, -0.6], chest: [9, 0, 0], head: [16, 0, 0], handR: [10, -1.6, 32], handL: [10, 2.4, 30.6], openR: 0.1, openL: 0.1, tool: null };
  for (const w of ROYALS) Z[w] = { eyes: 0, rise: 0, smoke: 0.15, hush: 0 };
}
void ({} as Folk);

/** THE GREAT SHEARS: as long as he is; one half in each hand, and so the hands open and shut them. `r`, `l` the fists. */
function shears(g: ReturnType<typeof begin>['fig'], m: { wood: number; iron: number; edge: number }, r: V3, l: V3, way: V3): { tip: V3 } {
  const across = sub(l, r);
  const gap = Math.hypot(...across) || 1;
  const x = mul(across, 1 / gap);
  const d = norm(sub(way, mul(x, dot3(way, x))), [1, 0, 0]);
  const h = Math.min(gap / 2, SHEAR.grip * 0.92);
  const piv = add(lerp3(r, l, 0.5), mul(d, Math.sqrt(SHEAR.grip ** 2 - h * h)));
  const nn = cross(d, x);
  for (const [f, s] of [[r, 1], [l, -1]] as const) {
    const go = norm(sub(piv, f));
    const off = mul(nn, 0.55 * s);
    const at = (k: number): V3 => add(add(f, mul(go, k)), off);
    g.cone(m.wood, 'haft' + s, at(-SHEAR.butt), at(SHEAR.grip - 3), 1.35, 1.2, 0.2);
    g.cone(m.iron, 'neck' + s, at(SHEAR.grip - 4), at(SHEAR.grip + 1), 1.3, 1.6, 0.4);
    // (the blade: broad at its root, one straight ground edge inward, its back a long curve to the point)
    const inw = norm(sub(mul(x, s), mul(go, dot3(mul(x, s), go))));
    const B0 = SHEAR.grip, L = SHEAR.blade;
    const back: readonly (readonly [number, number])[] = [[0, 2.0], [0.2, 4.6], [0.5, 4.4], [0.8, 2.6], [1, 0]];
    for (let i = 0; i + 1 < back.length; i++) {
      const p = (k: number, o: number): V3 => add(at(B0 + L * k), mul(inw, o));
      const [k0, w0] = back[i], [k1, w1] = back[i + 1];
      if (w1 > 0) g.tri(m.iron, 'blade' + s, p(k0, -0.8), p(k1, -0.8 * (1 - k1)), p(k1, w1), 0.6, 0.2);
      g.tri(m.iron, 'blade' + s, p(k0, -0.8), p(k1, w1), p(k0, w0), 0.6, 0.2);
      g.cone(m.edge, 'edge' + s, p(k0, -0.8), p(k1, -0.8 * (1 - k1)), 0.6, 0.5, 0);
    }
  }
  g.ellOn(m.edge, 'pin', piv, mul(nn, 1.9), mul(d, 1.7), mul(x, 1.7), 0);
  return { tip: add(piv, mul(d, SHEAR.blade)) };
}
export const shearTip = (P: CityPose, w: Folk): V3 => { const J = jointsOf(frameOf(w as unknown as Palace), P); const r = J.arm.R.fist, l = J.arm.L.fist; const a = sub(l, r), gap = Math.hypot(...a) || 1, x = mul(a, 1 / gap); const way = P.tool ?? [1, 0, 0]; const d = norm(sub(way, mul(x, dot3(way, x))), [1, 0, 0]); const h = Math.min(gap / 2, SHEAR.grip * 0.92); return add(lerp3(r, l, 0.5), mul(d, Math.sqrt(SHEAR.grip ** 2 - h * h) + SHEAR.blade)); };

function fork(g: ReturnType<typeof begin>['fig'], m: { wood: number; iron: number }, f: V3, way: V3, flat: V3): void {
  const d = norm(way);
  const s = norm(sub(flat, mul(d, dot3(flat, d))), [0, 1, 0]);
  const n = cross(d, s);
  const at = (a: number, b = 0, c = 0): V3 => add(add(add(f, mul(d, a)), mul(s, b)), mul(n, c));
  g.cone(m.wood, 'haft', at(-FORK.butt), at(FORK.neck), 1.15, 1.05, 0.2);
  g.cone(m.iron, 'socket', at(FORK.neck - 3), at(FORK.neck + 1), 1.5, 1.3, 0.2);
  g.rod(m.iron, 'fork', [at(FORK.neck + 3.4, -5), at(FORK.neck + 0.8, -3.2), at(FORK.neck + 0.4, 0), at(FORK.neck + 0.8, 3.2), at(FORK.neck + 3.4, 5)], [0.95, 1.1, 1.2, 1.1, 0.95], 0.3);
  for (const o of [-5, 0, 5]) g.rod(m.iron, 'fork', [at(FORK.neck + (o ? 3 : 0.6), o), at(FORK.neck + 8, o * 0.98, 0.5), at(FORK.neck + FORK.tine + (o ? 0 : 1.4), o * 0.92, 1.6)], [0.95, 0.85, 0.3], 0.2);
}
/** THE HAND MIRROR: a great oval of cold glass in a silver frame. Its middle comes back. */
function mirror(g: ReturnType<typeof begin>['fig'], m: { frame: number; glass: number }, f: V3, way: V3, flat: V3, k = 1): V3 {
  const d = norm(way);
  const n = norm(sub(flat, mul(d, dot3(flat, d))), [1, 0, 0]);
  const s = cross(d, n);
  const c = add(f, mul(d, 11 * k));
  g.cone(m.frame, 'handle', add(f, mul(d, -3.4)), add(f, mul(d, 4.6 * k)), 0.95, 0.8, 0.2);
  g.ellOn(m.frame, 'frame', c, mul(d, 7 * k), mul(s, 5.7 * k), mul(n, 0.9), 0.2);
  for (const a of [0, 60, 120, 180, 240, 300]) g.ellOn(m.frame, 'frame', add(c, add(mul(d, Math.cos(a * D) * 6.8 * k), mul(s, Math.sin(a * D) * 5.5 * k))), mul(d, 1.2), mul(s, 1.2), mul(n, 1), 0.3);
  for (const e of [1, -1]) g.ellOn(m.glass, 'glass' + e, add(c, mul(n, 0.65 * e)), mul(d, 5.4 * k), mul(s, 4.2 * k), mul(n, 0.5), 0);
  return c;
}
/** THE CURVED KNIFE: a bone hilt, one broad hooked blade. */
export function knife(g: ReturnType<typeof begin>['fig'], m: { hilt: number; iron: number; edge: number }, f: V3, way: V3, flat: V3, k = 1): V3 {
  const d = norm(way);
  const s = norm(sub(flat, mul(d, dot3(flat, d))), [0, 1, 0]);
  const at = (a: number, b: number): V3 => add(add(f, mul(d, a * k)), mul(s, b * k));
  g.cone(m.hilt, 'hilt', at(-3.6, 0), at(3, 0), 1.15, 1.0, 0.2);
  g.cone(m.iron, 'guard', at(3.2, -2.4), at(3.2, 2.4), 0.8, 0.8, 0.2);
  const P: readonly (readonly [number, number, number])[] = [[3.4, -1.2, 1.4], [8, -1.6, 2.2], [13, -0.4, 3.4], [17.5, 2.4, 5.0], [21, 7, 7]];
  for (let i = 0; i + 1 < P.length; i++) {
    const [a, b, c] = P[i], [a2, b2, c2] = P[i + 1];
    if (b2 !== c2) g.tri(m.iron, 'blade', at(a, b), at(a2, b2), at(a2, c2), 0.5, 0.2); g.tri(m.iron, 'blade', at(a, b), at(a2, c2), at(a, c), 0.5, 0.2);
    g.cone(m.edge, 'edge', at(a, b), at(a2, b2), 0.55, 0.5, 0);
  }
  return at(21, 7);
}

export interface PalDrawn { px: Px; lit: Lit; J: Joints; eyes: readonly (readonly [number, number])[]; mask: readonly [number, number] | null; glass: readonly [number, number] | null }

export function paintPalace(who: Palace, yaw: number, Q: PalPose, C: Canvas = PAL_CANVAS): PalDrawn {
  const { fig: g, stuff, of } = begin(yaw);
  const B = frameOf(who);
  const K = BUILDS[who];
  const W = K.wide, De = K.deep;
  const royal = isRoyal(who), order = who === 'guest' || who === 'armed' || who === 'mask';
  const gown = who === 'lady' || who === 'princess' || who === 'queen';
  const seed = ['groom', 'gardener', 'lady', 'guest', 'armed', 'mask', 'princess', 'prince', 'queen', 'king'].indexOf(who) * 7 + 3;
  if (Q.over || Q.by[0] || Q.by[1] || Q.by[2]) g.whole = seg([0, 0, 28], Q.over, 0, 0, Q.by);
  const own: V3 = norm([1, -1, Math.SQRT2 * Math.tan(30 * D)]);
  let P: PalPose = Q;
  if (Q.dead < 0.5 && !royal && dot3(g.F, own) > 0) P = { ...P, head: [P.head[0], P.head[1], P.head[2] + (dot3(g.L, own) > 0 ? 14 : -14)] };
  const J = jointsOf(B, P);
  const st = (t: PTone, more: Partial<Stuff> = {}): number => of({ tones: PT[t], hollow: 0.18, ...more });
  const E: V3 = [Math.SQRT1_2 * 0.866, -Math.SQRT1_2 * 0.866, 0.5];
  // VELVET answers the light at its edge, where it turns away from the eye, and is a hole in the middle
  const velvet = (): number => st('velvet', { hollow: 0.24, at: (_p, n) => ({ d: 3.0 * (1 - Math.max(0, n[0] * E[0] + n[1] * E[1] + n[2] * E[2])) ** 2 - 0.35 }) });
  // SATIN breaks its light in long folds
  const satin = (t: PTone): number => st(t, { hollow: 0.2, shine: 0.5, at: (_p, n) => ({ d: Math.abs(n[2]) < 0.4 && mod(Math.atan2(n[1], n[0]) * 3.2, 1.6) < 0.28 ? 1.1 : 0 }) });
  const face = st('face', { least: 0.62, hollow: 0.08 });
  const skin = order ? st('lace', { least: 0.4 }) : st(who === 'gardener' ? 'tan' : 'face', { hollow: 0.2, least: gown ? 0.4 : 0 });
  const gag = st('gag', { least: 0.5, hollow: 0.1, at: (p) => ({ d: mod(p[2] * 1.1 + p[1] * 0.25, 2.3) < 0.5 ? -0.8 : 0 }) });
  const hair = st('hair');
  const iron = st('iron', { shine: 0.5, least: 0.42 });
  const edge = st('iron', { least: 0.86 });
  const wood = st('brown', { least: 0.3 });
  const leather = st('leather', { shine: 0.14 });
  const main = who === 'groom' ? st('livery', { hollow: 0.22 }) : who === 'gardener' ? st('green', { hollow: 0.22 }) : gown ? satin('satin') : who === 'armed' ? st('mail', { shine: 0.5, at: (p) => ({ d: (Math.floor(p[2] * 0.8) + Math.floor((p[0] - p[1]) * 0.55)) % 2 ? -1.2 : 0.4 }) }) : st('boot', { hollow: 0.2 });
  const breech = who === 'groom' ? st('sack', { least: 0.2 }) : who === 'gardener' ? st('brown') : who === 'armed' ? main : st('boot');
  const boot = who === 'gardener' ? st('leather') : st('boot', { shine: 0.55 });
  const hx = J.hips.way([1, 0, 0]), hy = J.hips.way([0, 1, 0]);
  const belt0 = J.hips.to([0, 0, 31.5]);
  const belt: V3 = [belt0[0], belt0[1], Math.max(3.6, belt0[2])];
  const feet = lerp3(J.leg.R.ankle, J.leg.L.ankle, 0.5);
  const knees = lerp3(J.leg.R.knee, J.leg.L.knee, 0.5);
  const under = gown && belt[2] < 13 && Math.hypot(feet[0] - belt[0], feet[1] - belt[1]) > 15;
  // ------------------------------------------------------------------ LEGS AND FEET
  for (const s of ['R', 'L'] as const) {
    const l = J.leg[s];
    const o = l.out * D;
    const toe: V3 = [Math.cos(o), Math.sin(o), 0];
    const up = l.toe * D;
    const lie = clamp01((9 - Math.abs(l.knee[2] - l.ankle[2])) / 7) * (Q.dead > 0.5 ? 1 : 0);
    const upw: V3 = lie > 0.4 ? norm(add([0, 0, l.toe > 90 ? -1 : 1], mul(norm(sub(l.ankle, l.knee)), 0.35))) : [0, 0, 0];
    const heel = lie > 0.4 ? add(l.ankle, mul(upw, -1.4)) : add(l.ankle, [-toe[0] * 1.6 * Math.cos(up), -toe[1] * 1.6 * Math.cos(up), -1.0 + Math.sin(up) * 0.6]);
    const ball = lie > 0.4 ? add(l.ankle, mul(upw, 4)) : add(l.ankle, [toe[0] * 4.2 * Math.cos(up), toe[1] * 4.2 * Math.cos(up), -1.1 - Math.sin(up) * 3.4]);
    const tip = lie > 0.4 ? add(l.ankle, mul(upw, 5.6)) : add(ball, [toe[0] * 1.9, toe[1] * 1.9, -0.1]);
    if (!under && !gown) {
      const thick = who === 'king' ? 1.4 : who === 'groom' ? 1.15 : 1;
      g.cone(breech, 'breech' + s, l.hip, l.knee, 3.9 * De, 3.0 * thick, 1);
      g.ellOn(breech, 'breech' + s, l.knee, [2.9 * thick, 0, 0], [0, 2.9 * thick, 0], [0, 0, 2.6 * thick], 0.8);
      const cuff = lerp3(l.knee, l.ankle, 0.16);
      if (who === 'groom') {
        // (tall black boots, tight, shining, their tops turned down tan)
        g.cone(boot, 'boot' + s, cuff, lerp3(l.knee, l.ankle, 0.55), 3.2, 2.9, 0.8);
        g.cone(boot, 'boot' + s, lerp3(l.knee, l.ankle, 0.55), l.ankle, 2.9, 2.0, 0.8);
        g.cone(st('straw'), 'top' + s, lerp3(l.knee, l.ankle, 0.06), lerp3(l.knee, l.ankle, 0.27), 3.75, 3.55, 0);
      } else if (who === 'gardener') {
        g.cone(st('sack', { at: (p) => ({ d: mod(p[2], 2.6) < 0.7 ? -1.4 : 0 }) }), 'gaiter' + s, cuff, lerp3(l.knee, l.ankle, 0.95), 2.9, 2.3, 0.6);
      } else {
        const lm = who === 'guest' || who === 'mask' ? st('silk') : boot;
        g.cone(lm, 'leg' + s, l.knee, lerp3(l.knee, l.ankle, 0.36), 2.3 * thick, 2.6 * thick, 0.8); g.cone(lm, 'leg' + s, lerp3(l.knee, l.ankle, 0.36), l.ankle, 2.6 * thick, 1.6 * thick, 0.8);
      }
    }
    const fm = gown ? st('silk') : boot;
    const fat = who === 'king' ? 1.6 : gown ? 1 : 1.25;
    if (!under) { g.cone(fm, 'foot' + s, l.ankle, heel, 1.6 * fat, 1.4 * fat, 0.8); g.cone(fm, 'foot' + s, heel, ball, 1.4 * fat, 1.8 * fat, 0.8); g.cone(fm, 'foot' + s, ball, tip, 1.7 * fat, 1.15 * fat, 0.5); }
    if (order && who !== 'armed') g.ellOn(iron, 'buckle' + s, add(lerp3(l.ankle, ball, 0.55), [0, 0, 1.8]), mul(toe, 0.9), [-toe[1] * 1.3, toe[0] * 1.3, 0], [0, 0, 0.8], 0);
  }
  // ------------------------------------------------------------------ WHAT HANGS FROM THE BELT
  const { long } = K;
  const full = long > 20;
  const drop = Math.max(1, belt[2]);
  const spare = Math.sqrt(Math.max(0, long * long - Math.min(long, drop) ** 2));
  const ld = sub(feet, belt);
  const lying = clamp01((Math.hypot(ld[0], ld[1]) - 11) / 12) * clamp01((19 - drop) / 8);
  const legs = [{ p: J.leg.R.knee, r: 4.2 * De }, { p: J.leg.L.knee, r: 4.2 * De }, ...(full ? [{ p: lerp3(J.leg.R.knee, J.leg.R.ankle, 0.8), r: 3.4 }, { p: lerp3(J.leg.L.knee, J.leg.L.ankle, 0.8), r: 3.4 }] : [])];
  if (full && lying > 0.3) for (const s of ['R', 'L'] as const) { const l = J.leg[s]; for (const k of [0.4, 0.7, 1]) legs.push({ p: lerp3(l.hip, l.knee, k), r: 5.4 }); for (const k of [0.3, 0.6, 0.9]) legs.push({ p: lerp3(l.knee, l.ankle, k), r: 4.4 }); }
  const hang: V3 = full ? add(lerp3(feet, belt, 0.32 * (1 - lying) + (under ? 0.2 : 0)), [Q.trail[0], Q.trail[1], 0]) : add(lerp3(belt, knees, 0.85), [Q.trail[0] * 0.7, Q.trail[1] * 0.7, 0]);
  const foot: V3 = [hang[0], hang[1], full ? Math.max(0.6, lerp(belt[2] - long, feet[2] - 1.6, lying) + Q.lift) : Math.max(0.6, belt[2] - long + Q.lift + spare * 0.2)];
  const fl = [K.rx, K.ry].map((r) => r * (full ? 1 : 0.55 + 0.45 * De) + spare * 0.32 * (full ? 0.6 : 1) + Q.lift * 0.35 * (1 - lying));
  const train = who === 'queen' ? 15 : who === 'princess' ? 6 : 0;
  const hipX = who === 'lady' ? 8.6 : who === 'princess' ? 6.6 : 5.7 * W;
  const openAt = 0.8;
  if (who !== 'prince') skirt(g, main, 'skirt', {
    top: belt, tx: mul(hx, 5.0 * De), ty: mul(hy, hipX), foot, rx: fl[0], ry: fl[1], long, n: full ? 8 : 7, push: legs, fwd: hx, whip: Q.whip, seed,
    ragged: who === 'groom' ? 0.4 : gown ? 0.8 : 1, flat: clamp01((spare - 14) / 10), back: train + (full ? 1 : 0.4), thick: 0.7, bulge: gown ? 2.4 : 0, skip: who === 'lady' ? (a) => Math.cos(a + 0.2) > openAt : undefined,
  });
  if (who === 'lady') {
    skirt(g, satin('violet'), 'fore', { top: belt, tx: mul(hx, 4.6 * De), ty: mul(hy, hipX * 0.8), foot, rx: fl[0] - 1.4, ry: fl[1] * 0.7, long: long - 0.4, n: 7, push: legs, fwd: hx, whip: Q.whip, seed: seed + 2, ragged: 0.4, thick: 0.6, bulge: 1.6, skip: (a) => Math.cos(a) < 0.3 });
    // (over each hip her hoops stand out: the gown gathered over them in two great puffs)
    for (const s of [1, -1]) g.ell(main, 'puff' + s, [-1, s * 7.6, 28.6], [5.4, 5.0, 4.4], 1.4, undefined, J.hips);
  }
  // ------------------------------------------------------------------ THE TRUNK
  const bod = who === 'gardener' ? st('linen') : main;
  g.ell(bod, 'body', [0, 0, 31], [(gown ? 4.4 : 5.4) * De, (gown ? 4.8 : 6.0) * W, 3.6], 1.4, 'trunk', J.hips);
  g.cone(bod, 'body', [-0.4, 0, 32], [-0.4, 0, 39], (gown ? 4.2 : 5.2) * De, 5.6 * De, 1.6, 'trunk', J.waist);
  g.ell(bod, 'body', [-1.0, 0, 41], [5.6 * De, 7.4 * W, 5.8], 2, 'trunk', J.chest);
  if (K.belly) g.ell(bod, 'body', [2.8 * K.belly, 0, 34], [5.8, 6.8, 5.4], 2, 'trunk', J.waist);
  for (const s of [1, -1]) g.cone(bod, 'body', [-0.4, s * 2, 45.6], [-0.2, s * 7 * W, 44], 2.6, 3.0, 1.6, 'trunk', J.chest);
  if (gown) for (const s of [1, -1]) g.ell(bod, 'body', [3.6, s * 2.6, 40], [2.8, 2.7, 2.8], 1.4, 'trunk', J.chest);
  if (!gown) g.ell(order ? st('silk') : leather, 'belt', [0, 0, 31.6], [5.8 * De + K.belly * 1.6, 6.6 * W, 1.3], 0.3, undefined, J.hips);
  if (who === 'groom') {
    // (THE LIVERY: short, open on a buff waistcoat, its lapels and cuffs buff, two rows of brass)
    const buff = st('sack', { least: 0.3 }), brass = st('mustard', { shine: 0.5, least: 0.6 });
    g.tri(buff, 'vest', [6.2 * De, -2.6, 46], [6.2 * De, 2.6, 46], [7.4 * De, 0, 32], 0.7, 0.2, undefined, J.chest);
    for (const s of [1, -1]) {
      g.tri(buff, 'lapel' + s, [5.4 * De, s * 3, 47], [6.4 * De, s * 6.4, 43.4], [7.3 * De, s * 2.6, 38], 0.7, 0.2, undefined, J.chest);
      for (let i = 0; i < 3; i++) g.ell(brass, 'button' + s + i, [7.4 * De - i * 0.1, s * (4.2 - i * 0.7), 41.4 - i * 3.4], [0.7, 0.85, 0.85], 0, undefined, J.chest);
    }
    g.cone(buff, 'collar', [-1.8, 0, 46.6], [-0.6, 0, 49], 4.4, 4.0, 0.4, undefined, J.chest);
    // THE HORSE'S COLLAR over his left shoulder: a great padded ring of leather, straw at its seams, two brass-headed hames up its sides;
    // the bridle's reins hang from it
    const pad = st('leather', { shine: 0.24, least: 0.16 }), strw = st('straw', { least: 0.3 });
    const cc = J.chest.to([-0.6, 9.4 * W, 33.5]);
    const vz = norm(add([Q.trail[0] * 0.03, Q.trail[1] * 0.02 + 0.2, 1], [0, 0, 0])), vx = norm(sub([1, 0.18, 0], mul(vz, dot3([1, 0.18, 0], vz)))), vy = cross(vz, vx);
    const at = (a: number, r: number, o = 0): V3 => { const q = add(add(add(cc, mul(vx, Math.cos(a) * r * 8.2)), mul(vz, Math.sin(a) * r * 12.2)), mul(vy, o)); return [q[0], q[1], Math.max(2.6, q[2])]; };
    const N = 14;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU, b = ((i + 1) / N) * TAU;
      const fat = (x: number): number => 2.5 + 0.9 * Math.max(0, -Math.sin(x));
      g.cone(pad, 'hcollar', at(a, 1), at(b, 1), fat(a), fat(b), 0.5);
      if (i % 2) g.cone(strw, 'straw', at(a, 0.82, 1.2), at(b, 0.82, 1.2), 0.85, 0.85, 0.1);
      if (i !== 3 && i !== 4 && i !== 10 && i !== 11) g.cone(brass, 'hame', at(a, 1.1, 2.0), at(b, 1.1, 2.0), 0.8, 0.8, 0.2);
    }
    for (const a of [62, 118]) g.cone(brass, 'hame', at(a * D, 1.12, 1.6), at(a * D, 1.44, 1.6), 0.9, 1.3, 0.2);
    const r0 = at(-60 * D, 1.05, 2.6);
    g.rod(leather, 'rein', [r0, add(r0, [2 + Q.trail[0] * 0.3, 1.4, -4]), add(r0, [0.6 + Q.trail[0] * 0.7, 2.4 + Q.trail[1] * 0.4, -10])].map((p) => [p[0], p[1], Math.max(0.9, p[2])] as V3), [0.8, 0.8, 0.8], 0.2);
  }
  if (who === 'gardener') {
    // (a waistcoat; THE APRON of hide, its bib to the breast, two deep pockets full: a trowel, a ball of twine, cut stems)
    const ap = st('leather', { hollow: 0.2, least: 0.27 });
    g.ell(main, 'vest', [-1.2, 0, 40.4], [6.0 * De, 7.0 * W, 6.0], 1, 'trunk', J.chest);
    g.cone(main, 'vest', [-0.6, 0, 32], [-0.6, 0, 39], 5.7 * De, 5.9 * De, 1.6, 'trunk', J.waist);
    const long2 = 21;
    const lo: V3 = Q.dead > 0.5 ? lerp3(belt, add(lerp3(knees, feet, 0.4), [0, 0, 1]), 1) : [lerp(belt[0], knees[0], 0.9) + Q.trail[0] * 0.8, lerp(belt[1], knees[1], 0.9) + Q.trail[1] * 0.8, Math.max(0.8, belt[2] - long2 + Q.lift)];
    skirt(g, ap, 'apron', { top: add(belt, mul(hx, 0.9)), tx: mul(hx, 6.2 * De), ty: mul(hy, 6.6 * W), foot: add(lo, mul(hx, 1)), rx: 8.4, ry: 9.4, long: long2, n: 7, push: legs.map((q) => ({ p: q.p, r: q.r + 1 })), fwd: hx, whip: Q.whip, seed, ragged: 0.8, thick: 0.7, flat: 0.3, skip: (t) => Math.cos(t + TAU / 28) < 0.12 });
    const a = J.chest.to([6.9 * De, 0, 45.4]), b = J.waist.to([7.4 * De, 0, 36]), c = J.hips.to([7.2 * De, 0, 31]);
    g.strip(ap, 'bib', [a, b, c], [8.4, 11, 13], hy, 0.6, 0);
    for (const s of [1, -1]) {
      g.cone(ap, 'band' + s, J.chest.to([6.6 * De, s * 3.6, 45]), J.chest.to([-2, s * 4.6, 47.6]), 0.9, 0.9, 0.2);
      const pc = add(J.hips.to([7.8, s * 5.2, 24.6]), [Q.trail[0] * 0.3, 0, 0]);
      const pp: V3 = [pc[0], pc[1], Math.max(4, pc[2])];
      g.ellOn(st('sack', { least: 0.2 }), 'pocket' + s, pp, mul(hx, 2.7), mul(hy, 3.5), [0, 0, 4.4], 0.4);
      g.ellOn(leather, 'lid' + s, add(pp, [0.4, 0, 3.6]), mul(hx, 2.9), mul(hy, 3.8), [0, 0, 0.9], 0.2);
      if (s > 0) { g.cone(wood, 'trowel', add(pp, [0.4, 0.8, 4]), add(pp, [1.2, 1.4, 8.6]), 0.95, 1.1, 0.2); g.cone(st('leaf', { least: 0.4 }), 'stem', add(pp, [0, -1.4, 3]), add(pp, [-0.6, -2.6, 9.4]), 0.7, 1.5, 0.2); } else g.ellOn(st('straw', { least: 0.4 }), 'twine', add(pp, [0.4, 0, 4.8]), [2, 0, 0], [0, 2.2, 0], [0, 0, 1.8], 0.1);
    }
  }
  if (who === 'lady') {
    // (the long pointed stomacher, violet worked with silver; and standing up behind her head from the shoulders THE FAN of lace)
    g.tri(satin('violet'), 'stomach', [5.6 * De, -3.2, 45], [5.6 * De, 3.2, 45], [7.2 * De, 0, 28.5], 0.9, 0.2, undefined, J.chest);
    for (let i = 0; i < 3; i++) g.ell(iron, 'pearl' + i, [7.4 * De - 0.2 * i, 0, 43 - i * 4], [0.7, 0.9, 0.9], 0, undefined, J.chest);
  }
  if (who === 'lady' || who === 'queen' || who === 'king') {
    const lc = st('lace', { least: 0.3, at: (p) => ({ d: mod(Math.atan2(p[2] - 48, p[0] - p[1]) * 9, 2) < 0.7 ? -1 : 0 }) });
    const big = who === 'queen' ? 1.45 : who === 'king' ? 0.9 : 1;
    const N = 9;
    const rim = (i: number, k = 1): V3 => { const a = (-22 + (224 * i) / N) * D; const r = 11.4 * big * k; return J.chest.to([-3.2 - 2.4 * k, Math.cos(a) * r, 47 + Math.sin(a) * r * 1.02]); };
    const root = (i: number): V3 => { const a = (-22 + (224 * i) / N) * D; return J.chest.to([-2, Math.cos(a) * 3.6, 46.6 + Math.sin(a) * 2]); };
    for (let i = 0; i < N; i++) { g.tri(lc, 'fan', root(i), rim(i, 0.9), rim(i + 1, 0.9), 0.5, 0.2); g.tri(lc, 'fan', root(i), rim(i + 1, 0.9), root(i + 1), 0.5, 0.2); g.tri(lc, 'fan', rim(i, 0.9), rim(i + 1, 0.9), rim(i + 0.5, 1.1), 0.45, 0.2); }
  }
  if (order) {
    // THE GREAT CLOAK: velvet, from broad shoulders to the floor, open before him on white lace, silver and grey silk
    const v = velvet(), lining = st('silk', { hollow: 0.24 });
    // (its hem worked in dull silver, two rows)
    const hem = st('velvet', { hollow: 0.24, at: (p, n) => (p[2] < 5.6 && (p[2] > 3.4 || p[2] < 1.9) ? { as: lining } : { d: 3.0 * (1 - Math.max(0, n[0] * E[0] + n[1] * E[1] + n[2] * E[2])) ** 2 - 0.35 }) });
    const T0 = J.chest.to([-0.8, 0, 46.4]);
    const lift = Math.max(0, Q.lift);
    const down = Q.dead > 0.5 && T0[2] < 24;
    const F0: V3 = down ? [lerp(T0[0], feet[0], 0.92), lerp(T0[1], feet[1], 0.92), 1.4] : [lerp(T0[0], feet[0], 0.78) + Q.trail[0] * 1.5 - 1.4, lerp(T0[1], feet[1], 0.78) + Q.trail[1] * 1.4, Math.max(0.8, T0[2] - 45 + lift * 1.6)];
    const elb = (['R', 'L'] as const).flatMap((s) => { const q = J.arm[s]; return q.elbow[2] < 42 && q.elbow[0] < T0[0] + 6 ? [{ p: q.elbow, r: 4.6 }] : []; });
    const o = { top: T0, tx: J.chest.way([4.6, 0, 0]), ty: J.chest.way([0, 7.8 * W, 0]), foot: F0, rx: 12.4, ry: 15.6 * (W > 1.1 ? 1.08 : 1), long: 45, n: 9, push: [...legs.map((q) => ({ p: q.p, r: q.r + 1.2 })), ...elb], fwd: J.chest.way([1, 0, 0]), whip: Q.whip * 0.7, seed, ragged: who === 'armed' ? 2.6 : 1.2, thick: 0.8, bulge: 2.2, back: 4 + Math.min(8, Math.abs(Q.trail[0])) };
    skirt(g, who === 'guest' ? hem : v, 'cloak', { ...o, skip: (a) => Math.cos(a + 0.17) > 0.62 });
    skirt(g, lining, 'lining', { ...o, rx: o.rx - 1.6, ry: o.ry - 1.8, bulge: 0.7, long: 44, thick: 0.5, skip: (a) => Math.cos(a + 0.17) > 0.7 || Math.cos(a + 0.17) < -0.1 });
    for (const s of [1, -1]) { g.ell(v, 'mantle', [-1.0, s * 4.6 * W, 45], [5.4, 5.6 * W, 3.8], 1.8, undefined, J.chest); g.cone(iron, 'clasp' + s, [5.6 * De, s * 3.8, 46], [6.0 * De, s * 1, 45.4], 0.8, 0.8, 0.2, undefined, J.chest); }
    if (who === 'armed') {
      for (let i = 0; i < 4; i++) { const p = J.chest.to([6.9 * De, -5 + i * 3.2, 43.4 - i * 3]); g.cone(st('bone', { least: 0.5 }), 'grip' + i, p, add(p, J.chest.way([0.8, 1, 3])), 0.95, 0.8, 0.2); }
      g.rod(leather, 'baldric', [[4.4 * De, -7, 45.6], [6.7 * De, -1, 40], [6.2 * De, 6, 33]].map((p) => J.chest.to(p as unknown as V3)), [1.4, 1.5, 1.4], 0.2);
    } else {
      // (the lace at the throat, falling in three; silver buttons)
      const lc = st('lace', { least: 0.5 });
      for (let i = 0; i < 3; i++) g.ell(lc, 'jabot' + i, [6.0 * De + 0.5 * i, 0, 45 - i * 2.7], [1.5, 2.8 - 0.5 * i, 2.1], 0.4, undefined, J.chest);
      for (let i = 0; i < 2; i++) g.ell(iron, 'button' + i, [6.9 * De, 0.4, 36.4 - i * 3.2], [0.7, 0.8, 0.8], 0, undefined, J.waist);
    }
  }
  if (who === 'king') {
    // (THE MANTLE: a great weight of cloth from his shoulders to the floor behind him, a roll of fur round its neck)
    const T0 = J.chest.to([-1.4, 0, 46.6]);
    skirt(g, main, 'mantle', { top: T0, tx: J.chest.way([5, 0, 0]), ty: J.chest.way([0, 12.4, 0]), foot: [lerp(T0[0], feet[0], 0.7) - 4 + Q.trail[0] * 1.5, lerp(T0[1], feet[1], 0.7) + Q.trail[1] * 1.3, Math.max(0.7, T0[2] - 45.5 + Q.lift)], rx: 13, ry: 17.5, long: 46, n: 9, push: legs, fwd: J.chest.way([1, 0, 0]), whip: Q.whip * 0.6, seed, ragged: 2.4, thick: 0.8, bulge: 2.6, back: 9, skip: (a) => Math.cos(a) > 0.34 });
    for (let i = 0; i < 9; i++) { const a = (-116 + i * 29) * D; const c: V3 = [-1.6 - Math.cos(a) * 4.6, Math.sin(a) * 11.4, 45.8 - 0.9 * Math.abs(Math.sin(a))]; g.ell(main, 'fur', c, [3.5, 3.7, 3.3], 1.2, undefined, J.chest); }
  }
  if (who === 'prince') {
    // (a short coat, cut away before, two tails behind)
    skirt(g, main, 'tails', { top: belt, tx: mul(hx, 5 * De), ty: mul(hy, 5.8), foot: add(foot, mul(hx, -3)), rx: 9, ry: 8.4, long: 17, n: 7, push: legs, fwd: hx, whip: Q.whip, seed, ragged: 1.6, thick: 0.7, back: 5, skip: (a) => Math.cos(a) > 0.1 || Math.abs(Math.sin(a)) < 0.2 });
  }
  if (who === 'princess') {
    // HER SWAN'S WINGS, up behind her: a shoulder, a bend, and the long feathers let down from it like a hand's fingers
    const k = Q.wings;
    for (const s of [1, -1]) {
      const sh = J.chest.to([-4.4, s * 3.4, 43]);
      const wr = add(sh, J.chest.way([-3.4 - 4 * (1 - k), s * lerp(11, 21, k), lerp(4, 14, k)]));
      const tp = add(wr, J.chest.way([-3, s * lerp(7, 15, k), lerp(-4, 6, k)]));
      g.rod(main, 'wing' + s, [sh, lerp3(add(sh, [0, 0, 3]), wr, 0.6), wr, tp], [2.6, 2.5, 2.4, 1.1], 1);
      const N = 10;
      for (let i = 0; i < N; i++) {
        const q = i / (N - 1);
        const a = q < 0.55 ? lerp3(sh, wr, q / 0.55) : lerp3(wr, tp, (q - 0.55) / 0.45);
        const dn = norm(J.chest.way([-0.6, s * lerp(0.1, lerp(0.9, 2.2, k), q * q), lerp(-3.0, lerp(-2.4, -0.6, k), q)]));
        const L = lerp(14, 20, Math.sin(q * 2.4));
        const sd = norm(cross(dn, [1, 0, 0.001]));
        const e = add(a, mul(dn, L));
        g.tri(main, 'wing' + s, add(a, mul(sd, -1.9)), add(a, mul(sd, 1.9)), [e[0], e[1], Math.max(1, e[2])], 0.6, 0.2);
        g.tri(main, 'wing' + s, add(a, mul(sd, 1.9)), add(lerp3(a, e, 0.72), mul(sd, 1.7)), [e[0], e[1], Math.max(1, e[2])], 0.6, 0.2);
      }
    }
  }
  // ------------------------------------------------------------------ THE ARMS
  const kA = K.arm;
  const cuffs = who === 'groom' ? st('sack', { least: 0.3 }) : gown || who === 'guest' || who === 'mask' || who === 'prince' ? st('lace', { least: 0.3 }) : null;
  const sleeve = who === 'gardener' ? st('linen') : order && who !== 'armed' ? velvet() : main;
  for (const s of ['R', 'L'] as const) {
    const { top, elbow, fist } = J.arm[s];
    const fa = norm(sub(fist, elbow));
    const wrist = add(fist, mul(fa, -2.4));
    const w1 = W > 1.1 ? 1.14 : gown ? 0.86 : 1;
    g.cone(sleeve, 'arm' + s, top, elbow, 3.4 * w1, 2.8 * w1, 1.2);
    // (a sleeve puffed at the shoulder)
    if (gown) g.ellOn(sleeve, 'puff' + s, lerp3(top, elbow, 0.22), [4.2, 0, 0], [0, 4.2, 0], [0, 0, 4.0], 0.8);
    if (who === 'gardener') {
      g.ellOn(sleeve, 'roll' + s, lerp3(elbow, wrist, 0.08), mul(fa, 1.5), mul(norm(cross(fa, [0.1, 0.2, 1])), 3.3), mul(norm(cross(fa, cross(fa, [0.1, 0.2, 1]))), 3.3), 0.2);
      g.cone(skin, 'fore' + s, elbow, lerp3(elbow, wrist, 0.4), 2.1 * kA, 2.3 * kA, 0.6); g.cone(skin, 'fore' + s, lerp3(elbow, wrist, 0.4), wrist, 2.3 * kA, 1.5 * kA, 0.6);
    } else {
      g.cone(sleeve, 'arm' + s, elbow, lerp3(elbow, wrist, 0.9), 2.7 * w1, 2.2 * w1, 1);
      if (cuffs) g.cone(cuffs, 'cuff' + s, lerp3(elbow, wrist, gown ? 0.62 : 0.66), lerp3(elbow, wrist, gown ? 1.02 : 0.98), gown ? 2.2 : 2.5 * w1, gown ? 3.0 : 2.8 * w1, 0);
      if (who === 'armed') g.cone(iron, 'cuff' + s, lerp3(elbow, wrist, 0.5), wrist, 2.9, 2.6, 0.2);
      g.cone(skin, 'fore' + s, lerp3(elbow, wrist, 0.7), wrist, 1.7 * kA, 1.4 * kA, 0.4);
    }
    const hk = (who === 'king' ? 1.4 : W > 1.1 ? 1.12 : gown ? 0.86 : 1);
    const hm = who === 'armed' ? iron : skin;
    const d2 = who === 'gardener' && Q.tool && Q.drop <= 0 ? 1 : 0;
    const hold = d2 ? norm(sub(add(lerp3(J.arm.R.fist, J.arm.L.fist, 0.5), mul(Q.tool as V3, SHEAR.grip * 0.9)), fist)) : s === 'R' ? (Q.drop > 0 ? null : Q.tool) : Q.left;
    if (hold) g.hand(hm, 'hand' + s, wrist, fist, hold, hk * 0.95, 1.0);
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
        g.cone(hm, 'hand' + s, a, b, 0.82 * hk, 0.7 * hk, 0.25); g.cone(hm, 'hand' + s, b, c, 0.7 * hk, 0.45 * hk, 0.15);
      }
      g.cone(hm, 'hand' + s, add(fist, mul(sd, -side * 1.4 * hk)), add(fist, add(mul(fa, 2.0 * hk), add(mul(sd, -side * (1.4 + 2.2 * open) * hk), mul(pal, 1.2)))), 0.85 * hk, 0.6 * hk, 0.3);
    }
  }
  // ------------------------------------------------------------------ THE HEAD
  const H = J.head;
  const SZ = 0.92;
  const h = (f: number, l: number, u: number): V3 => [0.8 + (f - 0.8) * SZ, l * SZ, 47.4 + (u - 47.4) * SZ];
  const El = (m: number, piece: string, c: V3, r: V3, b = 1, carve = false): void => g.ell(m, piece, h(...c), [r[0] * SZ, r[1] * SZ, r[2] * SZ], b, undefined, H, carve);
  const Co = (m: number, piece: string, a: V3, b: V3, ra: number, rb: number, bl = 1): void => g.cone(m, piece, h(...a), h(...b), ra * SZ, rb * SZ, bl, undefined, H);
  g.cone(order ? st('black') : face, 'neck', J.chest.to([0, 0, 44]), H.to([0.4, 0, 49.4]), 2.3, 2.1, 0.6);
  if (!order) {
    El(face, 'face', [-0.4, 0, 53.4], [4.4, 3.8, 4.4], 1);
    El(face, 'face', [1.6, 0, 50.2], [3.0, 2.9, 3.2 + Q.jaw * 0.7], 1.4);
    Co(face, 'face', [4.0, 0, 53.4], [5.5, 0, 51.3], 0.7, 1.0, 0.5);
    for (const s of [1, -1]) {
      Co(face, 'face', [3.9, s * 0.9, 54.8], [3.0, s * 3.1, 54.8], 0.85, 0.75, 0.4);
      El(face, 'face', [2.9, s * 2.5, 51.4], [1.2, 1.1, 1.0], 0.7);
      if (!royal) El(face, 'ear' + s, [-0.4, s * 3.9, 52.2], [1.2, 0.7, 1.8], 0.2);
    }
  }
  if (!order && !royal) {
    if (Q.gag > 0.5) { El(gag, 'gag', [1.3, 0, 49.7], [4.1, 3.75, 2.5], 0.4); El(gag, 'gag', [-1.6, 0, 50.4], [3.6, 4.0, 1.5], 0.8); } else g.rod(gag, 'gag', [H.to(h(3.4, 0, 46)), J.chest.to([2.6, 4.2, 47]), J.chest.to([-2.6, 3.4, 47.6]), J.chest.to([-2.6, -3.4, 47.6]), J.chest.to([2.6, -4.2, 47]), H.to(h(3.4, 0, 46))], [1.7, 1.5, 1.3, 1.3, 1.5, 1.7], 0.6);
    const kn = Q.gag > 0.5 ? H.to(h(-4.9, 0.4, 50.6)) : J.chest.to([-4.2, 0.4, 47.4]);
    g.ellOn(gag, 'knot', kn, [1.5, 0, 0], [0, 1.6, 0], [0, 0, 1.4], 0.4);
    if (who !== 'lady') for (const s of [1, -1]) {
      const a = add(kn, [-1.8 + Q.trail[0] * 0.25, s * 1.4 + Q.trail[1] * 0.3, -3.4]), b = add(kn, [-2.6 + Q.trail[0] * 0.8, s * 2.4 + Q.trail[1] * 0.8, s > 0 ? -8.5 : -6.5]);
      g.strip(gag, 'tail' + s, [kn, a, [b[0], b[1], Math.max(0.8, b[2])]], [1.8, 2.2, 2.2], [0.35, 0.94, 0], 0.4, 1.2);
    }
  }
  if (who === 'groom') {
    // (his own hair, cut short on the crown, drawn back and tied in a queue with a buff ribbon; side whiskers)
    El(hair, 'hair', [-1.3, 0, 54.8], [4.5, 4.3, 3.9], 0.8); El(hair, 'hair', [1.6, 0, 56.8], [2.9, 3.6, 1.8], 1);
    for (const s of [1, -1]) Co(hair, 'hair', [0.6, s * 3.6, 53.8], [1.8, s * 3.5, 50.8], 1.1, 0.8, 0.6);
    const q0 = H.to(h(-5, 0, 53.2)), q1 = add(q0, [-2.6 + Q.trail[0] * 0.4, Q.trail[1] * 0.4, -4.4]), q2 = add(q1, [-0.6 + Q.trail[0] * 0.5, Q.trail[1] * 0.5, -5.4]);
    g.rod(hair, 'queue', [q0, q1, [q2[0], q2[1], Math.max(1, q2[2])]], [1.6, 1.5, 0.5], 0.4);
    g.ellOn(st('linen'), 'ribbon', add(q0, [-1.2, 0, -1.4]), [1.7, 0, 0], [0, 2.1, 0], [0, 0, 1.0], 0.1);
  } else if (who === 'gardener') {
    El(st('grey'), 'hair', [-1.2, 0, 53.2], [4.3, 4.4, 3.2], 0.6);
    for (const s of [1, -1]) Co(st('grey'), 'hair', [0.4, s * 3.8, 53], [1.8, s * 3.8, 50.2], 1.3, 0.9, 0.6);
    if (Q.hatOff < 1) {
      // THE WIDE HAT: sun-bleached felt, a brim as broad as his shoulders that has long since lost its shape, a low dented crown, a band with a
      // swan's feather in it
      const felt = st('felt', { hollow: 0.22, least: 0.16 });
      const n = 16;
      const rim = (i: number): V3 => { const a = (i / n) * TAU; const c = Math.max(0, Math.cos(a)); const r = 11.8 + 0.9 * Math.sin(a * 3 + 1) - 4.6 * c * c; return H.to(h(-1.4 + Math.cos(a) * r, Math.sin(a) * r, 55.4 + 3.6 * c - 2.4 * Math.max(0, -Math.cos(a)) - 1.6 * Math.abs(Math.sin(a)) ** 1.4)); };
      const cc = (i: number): V3 => { const a = (i / n) * TAU; return H.to(h(-0.6 + Math.cos(a) * 4.8, Math.sin(a) * 4.6, 57.2 + 1.4 * Math.cos(a))); };
      for (let i = 0; i < n; i++) { g.tri(felt, 'brim', cc(i), cc(i + 1), rim(i + 1), 0.65, 0.3); g.tri(felt, 'brim', cc(i), rim(i + 1), rim(i), 0.65, 0.3); }
      El(felt, 'crown', [-0.8, 0, 58], [4.9, 4.6, 3.3], 0.5);
      El(st('plum'), 'hatband', [-0.8, 0, 57.3], [5.1, 4.8, 1.1], 0);
      const f0 = H.to(h(-1, 4.6, 57.6)), f1 = H.to(h(-8, 7.4, 62.4));
      g.tri(st('linen', { least: 0.6 }), 'plume', f0, f1, H.to(h(-6, 4.6, 58.6)), 0.5, 0.1);
    }
  } else if (who === 'lady' || who === 'queen') {
    // (her hair drawn up high in a coil, pinned)
    El(hair, 'hair', [-1.2, 0, 55.2], [4.6, 4.3, 4.0], 0.6); El(hair, 'hair', [-1.8, 0, 60], [4.0, 3.9, 3.2], 1); El(hair, 'coil', [-2, 0, 63.4], [3.0, 3.0, 2.3], 0.4);
    if (who === 'lady') { for (const s of [1, -1]) g.rod(hair, 'lock' + s, [H.to(h(1.6, s * 3.9, 53.6)), H.to(h(2, s * 4.6, 50)), H.to(h(1.6, s * 4.4, 46.6))], [1.0, 1.0, 0.5], 0.3); El(iron, 'band', [-1.6, 0, 58], [4.3, 4.2, 0.9], 0); for (const s of [1, -1]) El(st('lace', { least: 0.8 }), 'pin' + s, [1.4, s * 2.6, 60.4], [0.9, 0.9, 0.9], 0); }
    // THE QUEEN'S CROWN: seven tall splinters, none like the next
    if (who === 'queen') for (const [y, z, f, r] of [[0, 25, 1, 1.9], [4.4, 20, 0.4, 1.6], [-4.4, 22, 0.4, 1.6], [8.6, 14, -1.6, 1.4], [-8.4, 16, -1.6, 1.4], [2.4, 15, -3, 1.2], [-2.2, 17, -3, 1.2]] as const) Co(iron, 'splinter' + y, [f, y * 0.42, 56], [f - 1.4, y * 1.35, 56 + z], r, 0.25, 0.1);
  } else if (who === 'princess') {
    El(hair, 'hair', [-1.6, 0, 54.4], [4.8, 4.6, 4.6], 0.6);
    for (const [y, f] of [[3.4, -2], [-3.4, -2], [0, -4]] as const) { const a = H.to(h(f, y, 53)); g.rod(hair, 'lock' + y, [a, add(a, [-1.6 + Q.trail[0] * 0.2, y * 0.2, -9]), add(a, [-3 + Q.trail[0] * 0.8, y * 0.4 + Q.trail[1] * 0.6, -20])].map((p): V3 => [p[0], p[1], Math.max(1, p[2])]), [2.2, 2, 0.6], 0.8); }
    // (a small crown of bare thorns)
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; Co(iron, 'thorn' + i, [-0.8 + Math.cos(a) * 3.9, Math.sin(a) * 3.8, 57], [-0.8 + Math.cos(a) * 5.4, Math.sin(a) * 5.4, 62.6 + (i % 2) * 1.6], 0.9, 0.25, 0.1); }
  } else if (who === 'prince') {
    El(hair, 'hair', [-1.4, 0, 53.4], [4.4, 4.3, 3.6], 0.6);
    // THE HAT, its brim cocked, and THE FEATHER, as long as his arm, over it and down his back
    const n = 14;
    const rim = (i: number): V3 => { const a = (i / n) * TAU; const up = 3.4 * Math.max(0, Math.sin(a * 1 + 0.4)) ** 2; return H.to(h(-0.4 + Math.cos(a) * 9.4, Math.sin(a) * (9.4 - up * 0.8), 55.8 + 1.6 * Math.cos(a) + up)); };
    for (let i = 0; i < n; i++) g.tri(main, 'brim', H.to(h(-0.4, 0, 57.4)), rim(i), rim(i + 1), 0.8, 0.3);
    El(main, 'crown', [-0.6, 0, 58.4], [4.7, 4.5, 3.4], 0.5);
    const F: V3[] = [];
    for (let i = 0; i <= 8; i++) { const q = i / 8; F.push(add(H.to(h(1.6 - 21 * q, 3.4 + 8 * q, 58.6 + 20 * Math.sin(q * 2.2))), [Q.trail[0] * q * q * 0.9, Q.trail[1] * q * q * 0.9, 0])); }
    g.rod(main, 'feather', F, F.map((_, i) => 0.8 - i * 0.05), 0.2);
    for (let i = 1; i < 8; i++) { const dd = norm(sub(F[i + 1] ?? F[i], F[i - 1])); const w = 4.6 * Math.sin((i / 8) * 2.7) + 0.8; for (const s of [1, -1]) g.tri(main, 'feather', F[i - 1], F[i], add(add(F[i], mul(dd, 2.6)), mul([dd[2] * s * 0.9, 0.34 * s, -dd[0] * s * 0.9], w)), 0.5, 0.2); }
  } else if (who === 'king') {
    El(hair, 'hair', [-1.4, 0, 53.4], [4.8, 4.9, 4.4], 0.6);
    // (a beard cut square on his breast)
    Co(hair, 'beard', [3, 0, 50], [5.4, 0, 42.6], 3.6, 2.4, 0.8);
    if (Q.crown > 0.5) {
      El(iron, 'crown', [-0.4, 0, 57.4], [5.6, 5.4, 1.9], 0);
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.26; const w = 0.42; const p = (b: number, r: number, z: number): V3 => H.to(h(-0.4 + Math.cos(b) * r, Math.sin(b) * r, z)); g.tri(iron, 'crown', p(a - w, 5.4, 57), p(a + w, 5.4, 57), p(a, 7, 67.4), 0.9, 0.3); g.ellOn(iron, 'crown', p(a, 7, 67.6), [1.4, 0, 0], [0, 1.4, 0], [0, 0, 1.4], 0.4); }
    }
  }
  let maskAt: V3 | null = null;
  if (order) {
    // THE HOOD: deep and low, round, lying in folds on the shoulders (no point to it); in it THE MASK, bone, blank, no mouth
    const v = velvet();
    El(v, 'cowl', [-1.8, 0, 53.4], [6.3, 6.0, 6.0], 1.4);
    Co(v, 'cowl', [-2.4, 0, 46.6], [-1.6, 0, 51], 6.6, 5.6, 1.8);
    El(v, 'cowl', [5.8, 0, 52.4], [6.2, 5.4, 6.2], 0, true);
    const lip = (a: number): V3 => [1.7 + 0.8 * Math.abs(Math.sin(a)), Math.cos(a) * 5.4, 52.4 + Math.sin(a) * 6];
    for (let i = 0; i < 12; i++) Co(v, 'lip', lip((i / 12) * TAU), lip(((i + 1) / 12) * TAU), 1.05, 1.05, 0.5);
    if (Q.mask < 2) {
      El(st('black'), 'dark', [-0.8, 0, 52], [3.4, 4.8, 5.6], 0);
      const mk = st('bone', { least: 0.6, hollow: 0.1 });
      for (const s of Q.split > 0 ? [1, -1] : [0]) {
        const o = s * Q.split * 5, z = -Q.split * Q.split * 5 * (s > 0 ? 1.3 : 1);
        El(mk, 'mask' + s, [2.3, o + s * 1.3, 54.6 + z], [3.6, s ? 3.2 : 4.8, 4.6], 0.6);
        El(mk, 'mask' + s, [2.4, o + s * 1.1, 50.2 + z], [3.4, s ? 2.3 : 3.3, 4.8], 1.8);
        Co(mk, 'mask' + s, [5.2, o + s * 0.6, 55], [6.2, o + s * 0.5, 51], 0.7, 1.0, 0.5);
      }
      maskAt = H.to(h(3, 0, 52.6));
    } else El(face, 'face', [0.6, 0, 52.4], [4, 3.6, 5], 0.6);
  }
  // ------------------------------------------------------------------ WHAT THEY HOLD
  let glassAt: V3 | null = null;
  const Rf = J.arm.R.fist;
  // (let go of: it falls from where the hand was and lies)
  const k = clamp01(Q.drop);
  const fell = (way: V3, flat: V3, lieAt: V3, lieWay: V3): { f: V3; way: V3; flat: V3 } => { const R0 = jointsOf(B, restOf(who)).arm.R.fist; return { f: [lerp(R0[0], lieAt[0], k), lerp(R0[1], lieAt[1], k), lerp(R0[2], lieAt[2], k * k)], way: norm(lerp3(way, lieWay, k)), flat: norm(lerp3(flat, [0.1, 1, 0], k)) }; };
  const toolWay = Q.drop > 0 ? restOf(who).tool : Q.tool;
  if (toolWay) {
    const gone = Q.drop > 0;
    if (who === 'groom') { const q = gone ? fell(toolWay, restOf(who).flat, [4, -19, 1.6], [1, -0.24, 0.02]) : { f: Rf, way: toolWay, flat: Q.flat }; fork(g, { wood, iron }, q.f, q.way, q.flat); }
    if (who === 'gardener') {
      if (gone) { const q = fell(toolWay, [0, 1, 0], [14, -4, 1.6], [0.9, -0.5, 0]); const x = norm(cross([0, 0, 1], q.way), [0, 1, 0]); shears(g, { wood, iron, edge }, add(q.f, mul(x, -4)), add(q.f, mul(x, 4)), q.way); } else shears(g, { wood, iron, edge }, Rf, J.arm.L.fist, toolWay);
    }
    if (who === 'lady') { const q = gone ? fell(toolWay, restOf(who).flat, [16, -16, 1.4], [0.8, -0.6, 0]) : { f: Rf, way: toolWay, flat: Q.flat }; glassAt = mirror(g, { frame: st('silk', { shine: 0.5, least: 0.6 }), glass: st('glass', { least: 0.5 + 0.5 * Q.flare, shine: 0.6 }) }, q.f, q.way, gone ? norm(lerp3(q.flat, [0, 0, 1], k)) : q.flat, 1.08); }
    if (order) knife(g, { hilt: st('bone', { least: 0.5 }), iron, edge }, Rf, toolWay, Q.flat, 1.1);
    if (who === 'prince') { const at = (q: number): V3 => add(Rf, mul(norm(toolWay), q)); g.cone(iron, 'cane', at(-25), at(6), 0.7, 1.25, 0.2); g.ellOn(iron, 'cane', at(7.6), [2.6, 0, 0], [0, 2.6, 0], [0, 0, 2.6], 0.4); g.cone(iron, 'cane', at(-28), at(-24), 0.3, 0.75, 0.1); }
    if (who === 'queen') { const d = norm(toolWay), s = norm(sub(Q.flat, mul(d, dot3(Q.flat, d))), [0, 1, 0]); const at = (a: number, b: number): V3 => add(add(Rf, mul(d, a)), mul(s, b)); g.cone(iron, 'comb', at(-4, 0), at(4, 0), 1.1, 1.1, 0.2); g.rod(iron, 'comb', [at(3, -6), at(5, -3), at(5.4, 0), at(5, 3), at(3, 6)], [1.2, 1.5, 1.7, 1.5, 1.2], 0.4); for (const [b, l] of [[-5.6, 14], [-1.9, 18], [1.9, 17], [5.6, 13]]) g.cone(iron, 'tooth', at(4, b), at(4 + l, b * 0.8), 1.25, 0.25, 0.1); }
    if (who === 'king') {
      // (his greatsword: broad, whole, as long as a man)
      const d = norm(toolWay), s = norm(sub(Q.flat, mul(d, dot3(Q.flat, d))), [0, 1, 0]);
      const at = (a: number, b: number): V3 => { const q = add(add(Rf, mul(d, a)), mul(s, b)); return [q[0], q[1], Math.max(0.7, q[2])]; };
      g.cone(iron, 'grip', at(-6, 0), at(6, 0), 1.2, 1.2, 0.2); g.ellOn(iron, 'grip', at(-7, 0), [2, 0, 0], [0, 2, 0], [0, 0, 2], 0.3);
      g.cone(iron, 'cross', at(6.4, -8), at(6.4, 8), 1.3, 1.3, 0.3);
      for (const [a, b, w0, w1] of [[6, 24, 2.9, 3.1], [24, 40, 3.1, 2.6]] as const) { g.tri(iron, 'blade', at(a, -w0), at(a, w0), at(b, w1), 0.8, 0.2); g.tri(iron, 'blade', at(a, -w0), at(b, w1), at(b, -w1), 0.8, 0.2); }
      g.tri(iron, 'blade', at(40, -2.6), at(40, 2.6), at(47, 0), 0.7, 0.2);
    }
  }
  if (Q.left && who === 'queen') glassAt = mirror(g, { frame: iron, glass: iron }, J.arm.L.fist, Q.left, [1, -0.6, 0], 1.25);
  if (Q.left && who === 'prince') { const f = J.arm.L.fist, d = norm(Q.left); for (const o of [-1, 0, 1]) g.ellOn(iron, 'masks' + o, add(f, add(mul(d, 5.4), [o * 4.6, o * 3, 0.6 * (1 - Math.abs(o))])), [1.8, 0, 0], [0, 3.6, 0], [0, 0, 5.2], 0.3); }
  if (who === 'princess' && (Q.vine > 0 || Q.dead < 0.5)) {
    // THE VINE in her fist: as thick as a wrist, thorned; coiled at her side, or out along the lawn as far as it goes
    const N = 16;
    const V: V3[] = [];
    for (let i = 0; i <= N; i++) {
      const q = i / N;
      if (Q.vine < 1) { const a = q * 9.5; V.push([Rf[0] + Math.cos(a) * (3 + 4 * q) - 2, Rf[1] - 2 + Math.sin(a) * (3 + 4 * q), Math.max(1.2, Rf[2] - 34 * q)]); continue; }
      const a = (Q.vineAz - Q.whip * 0 + (Q.vineAz < 0 ? 1 : 1) * 0) * D + Math.sin(q * 5) * 0.1 * (1 - q * 0.4), r = Q.vine * q;
      V.push([Rf[0] + Math.cos(a) * r, Rf[1] + Math.sin(a) * r, Math.max(1.6, lerp(Rf[2], 3 + Q.vineUp, Math.min(1, q * 1.5)) + Math.sin(q * Math.PI) * Q.vineUp * 0.7 + Math.sin(q * 11) * 2.2 * q)]);
    }
    g.rod(main, 'vine', V, V.map((_, i) => lerp(2.3, 0.7, i / N)), 0.6);
    for (let i = 1; i < N; i++) { const dd = norm(sub(V[i + 1], V[i - 1])); const s = i % 2 ? 1 : -1; const sd = norm(cross(dd, [0, 0, 1])); const big = Q.vine < 1 ? 0.6 : 1; for (const e of [s, i % 3 ? 0 : -s]) if (e) { const q = add(V[i], add(mul(sd, e * 5.4 * big), add(mul(dd, 3 * big), [0, 0, 3.4 * big]))); g.cone(main, 'vine', V[i], q, 1.4, 0.2, 0.2); } }
  }

  const lit = light(g.sc, stuff, C.ax, C.ay, C.w, C.h, null, { rim: Q.dead < 0.5 && !royal && who !== 'mask', size: K.size });
  // ------------------------------------------------------------------ THE FACE, laid on
  const eyes: [number, number][] = [];
  const fw = H.way([1, 0, 0]);
  const see = dot3(own, add(mul(g.F, fw[0]), add(mul(g.L, fw[1]), [0, 0, fw[2]])));
  const X = (p: V3): readonly [number, number, number] => lit.at(g.W(H.to(h(...p))));
  const mth = X([4.6, 0, 49.4]);
  if (!royal && see > 0.08 && !(order && Q.mask >= 2)) {
    const right = X([5, 0, 52])[0] >= X([0, 0, 52])[0];
    for (const s of [1, -1]) {
      const p = g.W(H.to(order ? h(5.3, s * (2.1 + Q.split * 5), 53.6 - Q.split * Q.split * 5) : h(3.95, s * 1.85, 53)));
      const q = lit.at(p);
      const lone = Q.dead > 0.5;
      // (the mask's two holes, almond, slanting; deep in each the pink)
      if (order) lay(lit, p, (s === 1) === right ? ['kkk.', 'kppk', '.kkk'] : ['.kkk', 'kppk', 'kkk.'], { k: '#1a0e2a', p: lone ? '#1a0e2a' : Q.eyes > 1.4 ? '#ff9ec0' : '#ff4f8a' }, 2.8);
      else if (Q.eyes < 0.3) lay(lit, p, ['...', 'kkk'], { k: '#3a2348' }, 2.2);
      else lay(lit, p, right ? ['kkk', 'kwp', 'kww'] : ['kkk', 'pwk', 'wwk'], { k: lone ? '#4a3050' : '#1c1030', w: lone ? '#cbb8b4' : '#ffffff', p: lone ? '#5a4460' : '#e8306c' }, 2.2);
      if (Q.eyes > 0.3 && !lone) eyes.push([q[0], q[1]]);
    }
    if (!order && Q.gag < 0.5) lay(lit, g.W(H.to(h(4.7, 0, 48.9 - Q.jaw * 0.6))), Q.jaw > 0.6 ? ['.kk.', 'kddk', 'kddk', '.kk.'] : Q.jaw > 0.25 ? ['kkk', 'kdk'] : ['kkk'], { k: '#3a1838', d: '#160818' }, 2.6);
    if (order && Q.mask > 0) lay(lit, g.W(H.to(h(5.6, 0, 53.4))), ['k....', '.k...', '.kk..', '..k..', '.k.k.', '.k..k', 'k....', 'k....', '.k...'].slice(0, 2 + Math.round(7 * Math.min(1, Q.mask))), { k: '#100a20' }, 3);
  }
  const ga = glassAt ? lit.at(g.W(glassAt)) : null;
  if (ga && who === 'lady' && Q.flare > 0.5 && Q.drop <= 0) {
    // (the glass has the light in it: it breaks out over the frame in torn sparks)
    const c = [255, 255, 255], d0 = [196, 214, 246] as const;
    for (let i = 0; i < 34; i++) { const a = hash(i, 1, 5) * TAU, r = 6 + 9 * hash(i, 2, 5) ** 2 * Q.flare; const x = Math.round(ga[0] + Math.cos(a) * r), y = Math.round(ga[1] + Math.sin(a) * r * 1.1); const e = r > 9 ? d0 : c; lit.px.d.set([e[0], e[1], e[2], 255], (y * C.w + x) * 4); if (r < 9) lit.px.d.set([d0[0], d0[1], d0[2], 255], (y * C.w + x + 1) * 4); }
  }
  if (Q.hush > 0.05 && !royal && who !== 'mask') {
    const sd = X([5, 0, 52])[0] >= X([0, 0, 52])[0] ? 1 : -1;
    const bound = Q.gag > 0.5 && !order;
    hushOut(lit, mth[0] + sd * (bound ? 4 : 1.5), mth[1] + (bound ? 1 : 0), mth[2] + (see > 0 ? 6 : -4), Q.hush, bound && Q.way[1] < -0.8 ? [sd * 0.55, -0.85] : Q.way, Q.flick, seed);
  }
  const ma = maskAt ? lit.at(g.W(maskAt)) : royal ? X([4.6, 0, 53]) : null;
  void bend;
  return { px: lit.px, lit, J, eyes, mask: ma ? [ma[0], ma[1]] : null, glass: ga ? [ga[0], ga[1]] : null };
}
