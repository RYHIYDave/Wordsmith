// THE PRINCE'S ENTRANCE (floor 17): HE OFFERS YOU HIS MASK. His poses, on his own body (art/prince.ts, his fight's: not touched), his coat
// flung out by his turning, and what he holds. The mask itself, great and from the inside, is art/prince_mask.ts. Nothing of the game
// imports this file.
import { footOn } from './bosses3';
import { ENEMY_RIM } from './mkit';
import type { Bit, MobCanvas, Moment } from './new_mobs3';
import { paintBits } from './new_mobs3';
import { GILT, PRINCE_BODY, PRINCE_REST, SCARLET, VELVET, maskFace, princePainter } from './prince';
import type { Ramp } from './kit';
import { stage, toneOf } from './skin';
import type { PaintView, Sheet, Stage } from './skin';
import { add, chestOf, dot, mul, norm, solve } from './skeleton';
import type { Bones, Posed, Skeleton, V3 } from './skeleton';
import type { Px } from '../engine/px';

type P = Partial<Bones>;
const B = PRINCE_BODY;
const R = PRINCE_REST;
const D = Math.PI / 180;

/** What a picture of him says over and above his bones. */
export interface Say {
  /** His coat flung out by his turning: how far (0 hanging, 1 as far as it goes). */
  fling: number;
  /** How far its hems are behind his turn (1 as they trail in the waltz; under 0, run on past him as he stops), where the ripple in it has got to, and the way to the eye in his own turning (radians round to his left): the coat rides up there, so that his legs are seen. */
  trail?: number;
  ripple?: number;
  eye?: number;
  /** How far his left hand is in his coat's breast: the mask not yet on it. */
  giftBig?: number;
  /** The rapier in his hand. */
  armed?: boolean;
  /** His hands open, each with the way its palm looks and how far its fingers are bent; not said, as his fight has them. */
  left?: readonly [V3, number];
  right?: readonly [V3, number];
  /** The second mask, lying on his open left palm: the way it looks (his own forward, left, up). */
  gift?: V3;
}

/** His hands, each from its own shoulder along his own forward, left and up (not his chest's). */
export function arms(body: P, l: V3, r: V3, le: number, re: number): P {
  const c = chestOf({ ...R, ...body } as Bones);
  const into = (d: V3): V3 => [dot(d, c[0]), dot(d, c[1]), dot(d, c[2])];
  const a = into(l);
  const b = into(r);
  return { ...body, lhIn: 0, lhx: a[0], lhy: a[1], lhz: a[2], le, rhIn: 0, rhx: b[0], rhy: b[1], rhz: b[2], re };
}
export const foot = (side: 'L' | 'R', at: readonly [number, number], turn: number, pitch: number, lift = 0): P => footOn(B, side, { at, turn, pitch, on: 'toe' }, lift);

/** HE WALTZES, his right arm round the back of a partner who is not there, his left holding out a hand that is not there; his head bent to a face. `rise`: up on his toes (1) or down in the step (0). */
export const waltz = (rise: number, sway: number, turnHead: number): P => ({
  ...arms({ px: 0, py: 0, pz: -1.5 + 3.4 * rise, yaw: 0, pitch: -3, bend: -9, roll: 0, side: 7 * sway, twist: 4, faceTurn: turnHead, faceUp: 2 + 2 * rise, faceTilt: 10 * sway, lk: 6, rk: -4 }, [12.5, 15.5, 11], [21, 9, 2], 4, 74),
  ...foot('R', [13 - 6 * rise, -3], -4, 20 + 16 * rise),
  ...foot('L', [-12 + 6 * rise, 4.5], 12, 40),
});
/** THE BOW, a courtier's: his left leg out straight before him; his right drawn back, turned out and bent, all his weight sunk on it; folded forward from the hips; his right arm swept out wide behind him; his left held out, a mask on its open palm. */
export const bow = (deep = 1): P => ({
  ...arms({ px: -11 * deep, py: -1, pz: -9 * deep, yaw: 0, pitch: 30 * deep, bend: 46 * deep, roll: 0, side: 0, twist: -18, faceTurn: 24, faceUp: -14, faceTilt: 4, lk: 4, rk: -34 }, [24, 7, 2.5], [-20, -13, 7], -14, 20),
  ...foot('L', [16, 4], 8, 0),
  ...foot('R', [-10, -7], -62, 0),
});
/** THE TOSS: come up out of the bow, his weight gone forward onto his front foot, his left arm thrown up and out after the mask he has let go. */
export const tossed = (): P => ({
  ...arms({ px: 5, py: 0, pz: -1.5, yaw: 0, pitch: 10, bend: 4, roll: 0, side: 3, twist: -16, faceTurn: 14, faceUp: 10, faceTilt: 4, lk: 6, rk: -24 }, [18.5, 7, 15], [-15, -17, -2], -14, 20),
  ...foot('L', [14, 4], 6, 6),
  ...foot('R', [-10, -6], -40, 40),
});
/** THE SALUTE: upright, his rapier raised before his mask, its point at the ceiling. */
export const salute = (): P => ({
  ...arms({ px: 0, py: 0, pz: 0, yaw: 0, pitch: 0, bend: -3, roll: 0, side: 0, twist: 14, faceTurn: 0, faceUp: 2, faceTilt: 0 }, [-6, 12, -16], [15, 5.5, 6], -40, 30),
  wAz: 0, wEl: 88, wRoll: 0,
});

/** A SHEET OF CLOTH through a grid of points (`g[row][column]`), its two faces in ramps of their own, lit by the way it lies; `line`: a colour along its last row and its two sides. */
export function weave(p: Sheet, st: Stage, g: V3[][], outer: Ramp, inner: Ramp, line: Ramp | null, crease: (row: number, col: number) => number = () => 0): void {
  const see = g.map((r) => r.map((q) => { const [x, y] = st.at(q); return [x, y, st.near(q)] as V3; }));
  const rows = g.length - 1;
  const cols = g[0].length - 1;
  const paint = (a: V3, b: V3, c: V3, tone: (nl: number, front: boolean) => string): void => {
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const area = n[2];
    if (Math.abs(area) < 1e-6) return;
    const front = area > 0;
    const m = (front ? 1 : -1) / Math.hypot(n[0], n[1], n[2]);
    n = n.map((v) => v * m);
    const col = tone(n[0] * -0.52 + n[1] * -0.62 + n[2] * 0.59, front);
    for (let y = Math.floor(Math.min(a[1], b[1], c[1])); y <= Math.max(a[1], b[1], c[1]); y++)
      for (let x = Math.floor(Math.min(a[0], b[0], c[0])); x <= Math.max(a[0], b[0], c[0]); x++) {
        const px = x + 0.5 - a[0];
        const py = y + 0.5 - a[1];
        const u = (px * e2[1] - py * e2[0]) / area;
        const v = (py * e1[0] - px * e1[1]) / area;
        if (u < -0.02 || v < -0.02 || u + v > 1.02) continue;
        p.put(x, y, col, a[2] + u * e1[2] + v * e2[2]);
      }
  };
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const k = crease(i / rows, j / cols);
      const tone = (nl: number, front: boolean): string => (front ? outer : inner)[Math.max(0, Math.min(4, toneOf(nl) + k))];
      paint(see[i][j], see[i][j + 1], see[i + 1][j], tone);
      paint(see[i + 1][j + 1], see[i + 1][j], see[i][j + 1], tone);
    }
  if (!line) return;
  const edge: V3[] = [...see.map((r) => r[0]), ...see[rows].slice(1), ...see.map((r) => r[cols]).reverse()];
  for (let i = 1; i < edge.length; i++) {
    const [a, b] = [edge[i - 1], edge[i]];
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.5));
    for (let e = 0; e <= n; e++) p.put(Math.round(a[0] + ((b[0] - a[0]) * e) / n - 0.5), Math.round(a[1] + ((b[1] - a[1]) * e) / n - 0.5), line[3], a[2] + ((b[2] - a[2]) * e) / n + 0.7);
  }
}

/** HIS COAT AS HIS TURNING THROWS IT OUT: its two great tails, split wide before and behind, torn out flat from his waist and trailing round after him, scarlet within; his legs between them. */
export function tails(s: Skeleton, say: Say): V3[][][] {
  const k = say.fling;
  const trail = say.trail ?? 1;
  const ripple = say.ripple ?? 0;
  const top = add(s.pelvis, mul(s.hips[2], B.waist * 0.5));
  const f = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]);
  const l: V3 = [-f[1], f[0], 0];
  const LONG = 35 + 7 * Math.min(1, 2 * k);
  const rows = 14;
  const cols = 20;
  // (hanging, they close round him; flung, each is drawn in to a wing of its own)
  const open = 38 + 14 * k;
  const back = 8 + 26 * k;
  return [[open, 180 - back], [180 + back, 360 - open]].map(([a0, a1], side) =>
    Array.from({ length: rows + 1 }, (_, i) =>
      Array.from({ length: cols + 1 }, (_, j) => {
        const h = i / rows;
        const c = j / cols;
        const a = a0 + (a1 - a0) * c;
        // (the edge that leads is torn up highest, the one that trails hangs; and a ripple runs down each)
        const lead = 1 - c;
        const wave = Math.sin(c * 7 + h * 2.2 - ripple + side * 1.7) * h;
        const az = (a - trail * 56 * h * h) * D;
        const near = say.eye === undefined ? 0 : Math.max(0, Math.cos(az - say.eye)) ** 2;
        const el = (80 - (50 + 12 * lead + 44 * near) * k * Math.min(1, h * 2.1) ** 0.8 + 11 * wave * k) * D;
        // (its length laid along that slope, steep where it leaves him)
        const r = LONG * h * Math.cos(el);
        const z = -LONG * h * Math.sin(el);
        return add(top, add(add(mul(f, Math.cos(az) * (B.waistDeep + 2.4 + r)), mul(l, Math.sin(az) * (B.waistHalf + 2.2 + r))), [0, 0, z]));
      }),
    ),
  );
}

/** A mask lying on an open hand, tipped to be seen; `looks`: the way its face is turned. */
export function giftBits(hand: V3, looks: V3, big = 1): Bit[] {
  const f = norm(looks);
  const l = norm([-f[1], f[0], 0], [0, 1, 0]);
  const u: V3 = [f[1] * l[2] - f[2] * l[1], f[2] * l[0] - f[0] * l[2], f[0] * l[1] - f[1] * l[0]];
  const c = add(hand, add([0, 0, 1.4], mul(u, 5.4 * big)));
  const own = maskFace();
  // (a shade brighter than the one he wears: the brightest thing in the picture)
  const face: typeof own = (q, tone, x, y) => own(q, Math.min(4, tone + 1), x, y);
  return [{ part: 'gift', piece: 'gift', shape: { k: 'ball', c, ax: [mul(f, 3.0 * big), mul(l, 5.4 * big), mul(u, 6.8 * big)], skin: (q, tone, x, y) => (q[0] >= 0.2 ? face(q, tone, x, y) : q[0] > -0.5 && (q[1] / 0.9) ** 2 + (q[2] / 0.98) ** 2 <= 1 ? GILT[1] : null) } }];
}

/** Kid gloves, a shade paler than his fight has them: a hand that is empty has to be seen. */
const KID: Ramp = ['#4a4652', '#77717f', '#a8a2b0', '#d0cad6', '#efecf2'];
/** AN OPEN HAND, seen as one: a palm, four fingers a little spread and bent, a thumb. `palm`: the way the palm looks. */
function openHand(s: Skeleton, side: 'L' | 'R', palm: V3, bent: number): Bit[] {
  const hand = side === 'L' ? s.handL : s.handR;
  const el = side === 'L' ? s.elbowL : s.elbowR;
  const fore = norm(add(hand, mul(el, -1)));
  const n = norm(add(palm, mul(fore, -dot(palm, fore))));
  const across: V3 = [n[1] * fore[2] - n[2] * fore[1], n[2] * fore[0] - n[0] * fore[2], n[0] * fore[1] - n[1] * fore[0]];
  const thumb = side === 'L' ? 1 : -1;
  const bits: Bit[] = [];
  const put = (shape: Bit['shape']): void => void bits.push({ part: `hand${side}`, piece: `hand${side}`, shape });
  put({ k: 'ball', c: add(hand, mul(fore, 1.2)), ax: [mul(fore, 2.6), mul(across, 2.1), mul(n, 1.2)], skin: KID });
  for (let i = 0; i < 4; i++) {
    const w = (i - 1.5) * 1.05;
    const base = add(hand, add(mul(fore, 3), mul(across, w)));
    const way = norm(add(fore, add(mul(across, w * 0.2), mul(n, 0.15 + 0.35 * bent))));
    const mid = add(base, mul(way, 1.9));
    put({ k: 'rod', a: base, b: mid, ra: 0.72, rb: 0.66, ramp: KID });
    put({ k: 'rod', a: mid, b: add(mid, mul(norm(add(way, mul(n, 0.9 * bent))), 1.7)), ra: 0.66, rb: 0.5, ramp: KID });
  }
  const tb = add(hand, add(mul(fore, 0.8), mul(across, thumb * 1.8)));
  put({ k: 'rod', a: tb, b: add(tb, add(mul(across, thumb * 1.9), add(mul(fore, 1.5), mul(n, 0.6)))), ra: 0.8, rb: 0.55, ramp: KID });
  return bits;
}

const momentOf = (s: Skeleton, q: Posed, t: number, come: V3): Moment => ({ s, q, t, come, wind: 0, blur: false, glint: 0, bare: false, skull: false, rally: 0 }) as unknown as Moment;

/** Him as solids in a pose. */
export function bitsOf(st: Stage, pose: P, say: Say, t = 0): { bits: Bit[]; grains: ReadonlyArray<readonly [V3, string, number]>; s: Skeleton } {
  const q = { ...R, ...pose } as Posed;
  const s = solve(B, q);
  const m = momentOf(s, q, t, [0, 0, 0]);
  const p = princePainter({ armed: () => say.armed ?? false });
  let bits = p.bits(st, m);
  const grains = p.grains(st, m);
  if (say.fling > 0) bits = bits.filter((b) => !b.part.startsWith('coat'));
  for (const side of ['L', 'R'] as const) {
    const h = side === 'L' ? say.left : say.right;
    if (h) bits = [...bits.filter((b) => b.part !== `hand${side}`), ...openHand(s, side, h[0], h[1])];
  }
  if (say.gift) bits.push(...giftBits(add(s.handL, mul(norm(add(s.handL, mul(s.elbowL, -1))), 2.4)), say.gift, say.giftBig ?? 1.15));
  return { bits, grains, s };
}

/** (the game's own camera, him turned `deg` to his left before it) */
const seenFrom = (deg: number, can: MobCanvas): Stage => stage(`turn${deg}` as PaintView, can.ax, can.ay, can);
export const CANVAS: MobCanvas = { w: 300, h: 240, ax: 150, ay: 170 };

/** One picture of him, turned `deg` to his left from the front his fight has him on. */
export function paintHim(pose: P, say: Say, deg: number, t = 0, rim: string | null = ENEMY_RIM): Px {
  const st = seenFrom(deg, CANVAS);
  const { bits, grains, s } = bitsOf(st, pose, say, t);
  paintBits(st, bits, s.pelvis);
  if (say.fling > 0) for (const g of tails(s, say)) weave(st.part(s.pelvis), st, g, VELVET, SCARLET, GILT, (_h, c) => (Math.abs(((c * 5) % 1) - 0.5) < 0.09 ? -1 : 0));
  const px = st.whole(rim);
  for (const [p, c, n] of grains) {
    const [x, y] = st.at(p);
    for (let dy = 0; dy < n; dy++) for (let dx = 0; dx < n; dx++) px.set(Math.round(x - n / 2) + dx, Math.round(y - n / 2) + dy, c);
  }
  return px;
}

/** THE SAME, `k` TIMES AS GREAT and drawn as finely: every solid of him made greater, not his picture. For him seen close. */
export function paintGreat(pose: P, say: Say, deg: number, k: number, can: MobCanvas, t = 0, rim: string | null = ENEMY_RIM): Px {
  const st = seenFrom(deg, can);
  const { bits, s } = bitsOf(st, pose, say, t);
  const v = (p: V3): V3 => mul(p, k);
  const big: Bit[] = bits.map((b) => {
    const sh = b.shape;
    if (sh.k === 'rod') return { ...b, shape: { ...sh, a: v(sh.a), b: v(sh.b), ra: sh.ra * k, rb: sh.rb * k } };
    if (sh.k === 'ball') return { ...b, shape: { ...sh, c: v(sh.c), ax: [v(sh.ax[0]), v(sh.ax[1]), v(sh.ax[2])] } };
    if (sh.k === 'cloth') return { ...b, shape: { ...sh, rings: sh.rings.map((r) => ({ c: v(r.c), u: v(r.u), v: v(r.v), pts: r.pts?.map(v) })) } };
    if (sh.k === 'band') return { ...b, shape: { ...sh, ring: { c: v(sh.ring.c), u: v(sh.ring.u), v: v(sh.ring.v), pts: sh.ring.pts?.map(v) }, rows: Math.round(sh.rows * k) } };
    if (sh.k === 'thread') return { ...b, shape: { k: 'rod', a: v(sh.a), b: v(sh.b), ra: 0.42 * k, rb: 0.42 * k, ramp: GILT } };
    if (sh.k === 'dot') return { ...b, shape: { k: 'ball', c: v(sh.p), ax: [[0.5 * k, 0, 0], [0, 0.5 * k, 0], [0, 0, 0.5 * k]], skin: [sh.c, sh.c, sh.c, sh.c, sh.c] as never } };
    return b;
  });
  paintBits(st, big, v(s.pelvis));
  return st.whole(rim);
}
