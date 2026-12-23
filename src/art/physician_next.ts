// THE PHYSICIAN'S ENTRANCE (floor 14), THE NEXT BED: HIM. His own body, clothes and colours (art/physician.ts by way of art/physician_action.ts,
// his fight's); only the poses are new, and what he has in his hands: a brass watch while he counts, his cane stood against the table; then the
// cane. The syringe is in his coat till his fight. Painted from the side the scene sees him: to the left of the picture over the dead man
// (`sideL`), to its right from when he takes the lamp (`side`). Nothing of the game imports this file; baked by tools/bake_physician_next.ts.
// The tables, the dead man and the lamp: art/physician_beds.ts.
import type { Painted, Ramp } from './kit';
import { physicianActionMob } from './physician_action';
import { PH_BODY, PH_REST, caneOf } from './physician';
import { canvasOf, paintMobOn, sphere } from './new_mobs3';
import type { Bit, Mob, MobMove, Moment, Put } from './new_mobs3';
import { sideCanvas, sideStage } from './mob_turned';
import type { Stage } from './skin';
import { add, cross, elbowFor, mul, norm, solve, sub } from './skeleton';
import type { Bones, Posed, Skeleton, V3 } from './skeleton';

const BRASS: Ramp = ['#38280f', '#5a4218', '#a07a36', '#d0a656', '#ecca7c'];
const EBONY: Ramp = ['#0d0b0b', '#0d0b0b', '#2a2320', '#3e3530', '#4c423c'];
const SILVER: Ramp = ['#3a3c44', '#3a3c44', '#868a94', '#c0c4cc', '#dfe2e8'];
const B = PH_BODY;
const R = PH_REST;
const D = Math.PI / 180;
export type Way = 'sideL' | 'side';

/** WHERE HE STANDS by the dead man's table: on its far side, by the chest (the table's own measure, art/physician_beds.ts: 40 to a tile). */
export const AT_TABLE: readonly [number, number] = [6, -25];
/** A point of that table (x, y, height) in his own lengths, him facing `way`: forward, to his left, up. */
export function fromTable(way: Way, t: V3): V3 {
  const k = 39.19 / 40 / Math.SQRT2;
  const dx = t[0] - AT_TABLE[0];
  const dy = t[1] - AT_TABLE[1];
  return way === 'sideL' ? [(dy - dx) * k, (dx + dy) * k, t[2]] : [(dx - dy) * k, -(dx + dy) * k, t[2]];
}
/** The dead man's wrist as he holds it, the table's own measure. */
export const WRIST: V3 = [1, 3, 45];

export interface Said {
  readonly way: Way;
  readonly pose: Partial<Bones>;
  /** Each hand from the floor under him; where each elbow points. */
  readonly l: V3;
  readonly r: V3;
  readonly wl: V3;
  readonly wr: V3;
  readonly watch?: boolean;
  /** The cane: in his right hand, or stood against the table. */
  readonly cane: 'hand' | 'stood';
}
function posed(q: Said): Partial<Bones> {
  const p: Partial<Bones> = { ...q.pose, lhIn: 2, lhx: q.l[0], lhy: q.l[1], lhz: q.l[2], rhIn: 2, rhx: q.r[0], rhy: q.r[1], rhz: q.r[2] };
  const all = { ...R, ...p } as Posed;
  const le = elbowFor(B, all, true, norm(q.wl));
  return { ...p, le, re: elbowFor(B, { ...all, le } as Posed, false, norm(q.wr)) };
}
export const skeletonOf = (q: Said): Skeleton => solve(B, { ...R, ...posed(q) } as Posed);

/** HE COUNTS: bent over the dead man, two fingers and a thumb on the wrist, the watch up before his glasses, his head on one side. */
export const counts: Said = {
  way: 'sideL',
  pose: { px: 3, pz: R.pz - 1.5, pitch: 12, bend: 26, twist: -8, faceUp: -22, faceTurn: 4, faceTilt: 16, lfx: 4, lfy: 4, rfx: -9, rfy: -4 },
  l: fromTable('sideL', WRIST), r: [36, -3, 56],
  wl: [0, 0.75, -0.65], wr: [-0.2, -0.6, -0.8],
  watch: true, cane: 'stood',
};
/** HE DRAGS THE LAMP OVER: his whole length behind the cane, the chain in the crook of it. */
export const drags: Said = {
  way: 'side',
  pose: { px: 9, pz: R.pz - 4.5, pitch: 13, bend: 9, twist: 22, side: 0, faceUp: 10, faceTurn: -10, faceTilt: 0, lfx: -17, lfy: 3, rfx: 19, rfy: -3, wAz: 0, wEl: 61 },
  l: [-14, 14, 44], r: [45, -8, 64],
  wl: [-0.4, 0.7, -0.4], wr: [0, -0.6, -0.8],
  cane: 'hand',
};
/** THE NEXT BED: drawn up to his whole height, the cane at the empty table, his beak round to the hero. */
export const points: Said = {
  way: 'side',
  pose: { px: 1, pz: R.pz + 1, pitch: 0, bend: -3, twist: 14, faceUp: -10, faceTurn: -48, faceTilt: -8, lfx: -6, lfy: 3, rfx: 6, rfy: -3, wAz: -4, wEl: -14 },
  l: [-3, 9, 34], r: [36, -7, 61],
  wl: [-0.6, 0.7, -0.3], wr: [0, -0.5, -0.85],
  cane: 'hand',
};

function watch(put: Put, s: Skeleton, st: Stage): void {
  // (open on his fingers, its face to his glasses and a good part of it to us)
  const n = norm(add(mul(norm(sub(s.head, s.handR)), 0.7), mul(st.eye, 1)));
  const u = norm(cross([0, 0, 1], n));
  const v = norm(cross(n, u));
  const c = add(s.handR, [2.2, 0, 4.6]);
  const RR = 4.6;
  put('watch', 'back', { k: 'ball', c: add(c, mul(n, -0.8)), ax: [mul(u, RR + 1), mul(v, RR + 1), mul(n, 1)], skin: BRASS });
  put('watch', 'face', { k: 'panel', c: add(c, mul(n, 0.5)), u: mul(u, RR), v: mul(v, RR), skin: (a, b) => {
    const r = Math.hypot(a, b) / RR;
    if (r > 1) return null;
    const hand = (g: number, long: number): boolean => { const x = a * Math.cos(g) + b * Math.sin(g); return x > 0 && x < long && Math.abs(-a * Math.sin(g) + b * Math.cos(g)) < 0.5; };
    return hand(1.3, 3.1) || hand(-0.5, 2.2) ? '#2a2320' : r > 0.86 ? '#d0a656' : '#f2ecd8';
  } });
  // (its chain back to his coat)
  let a = add(c, mul(v, -RR - 0.6));
  const to = add(s.ribs, mul(s.chest[0], 7));
  for (let i = 1; i <= 6; i++) {
    const k = i / 6;
    const b: V3 = [a[0] + (to[0] - a[0]) * k, a[1] + (to[1] - a[1]) * k, a[2] + (to[2] - a[2]) * k - 5 * Math.sin(k * Math.PI) * 0.4];
    put('watch', 'chain', { k: 'rod', a, b, ra: 0.4, rb: 0.4, ramp: BRASS });
    a = b;
  }
}
/** The cane stood against the table's far edge, by him. */
function stood(put: Put): void {
  const foot = fromTable('sideL', [30, -27, 0.4]);
  const top = fromTable('sideL', [25, -13.5, 32]);
  const w = norm(sub(foot, top));
  put('cane', 'cane', { k: 'rod', a: top, b: foot, ra: 0.75, rb: 0.6, ramp: EBONY });
  put('cane', 'cane', { k: 'ball', c: top, ax: sphere(1.25), skin: SILVER });
  put('cane', 'cane', { k: 'rod', a: add(foot, mul(w, -1.6)), b: foot, ra: 0.72, rb: 0.6, ramp: SILVER });
}
const NAME = "The Physician's next bed";
const ARM = new Set(['armL', 'foreL', 'handL']);
export const canvasFor = (way: Way) => sideCanvas(physicianActionMob(), way);
/** Him in a pose. `arm`: only the arm he reaches over the table with, for laying over it (the rest of him is behind it). */
export function paintNext(q: Said, arm = false): Painted {
  const G = physicianActionMob();
  const bits = (st: Stage, m: Moment): Bit[] => {
    if (m.move !== NAME) return G.bits(st, m);
    const own = G.bits(st, m).filter((b) => b.part !== 'syringe' && (q.cane === 'hand' || b.part !== 'cane'));
    // (his cuffs are wide and round at their ends, and close over his gloves: drawn back up the arm here, and the gloves a little fuller, so that
    // each hand is seen on what it holds)
    for (let i = 0; i < own.length; i++) {
      const b = own[i];
      const sd = b.part.endsWith('L') ? 'L' : 'R';
      const [el, hand] = sd === 'L' ? [m.s.elbowL, m.s.handL] : [m.s.elbowR, m.s.handR];
      const back = mul(norm(sub(el, hand)), 1);
      if (b.part === `fore${sd}` && b.shape.k === 'rod') own[i] = { ...b, shape: { ...b.shape, b: add(b.shape.b, mul(back, b.piece.startsWith('cuff') ? 4.4 : 3)) } };
      else if (b.part === `hand${sd}` && b.shape.k === 'ball') own[i] = { ...b, shape: { ...b.shape, c: add(b.shape.c, mul(back, 1)), ax: [mul(b.shape.ax[0], 1.9), mul(b.shape.ax[1], 1.35), mul(b.shape.ax[2], 1.6)] } };
      else if (b.part === `hand${sd}` && b.shape.k === 'rod') own[i] = { ...b, shape: { ...b.shape, ra: b.shape.ra * 1.7, rb: b.shape.rb * 1.7 } };
    }
    const put: Put = (part, piece, shape) => own.push({ part, piece, shape });
    if (q.watch) watch(put, m.s, st);
    if (q.cane === 'stood') stood(put);
    return arm ? own.filter((b) => ARM.has(b.part)) : own;
  };
  const pose = posed(q);
  const move = { name: NAME, motion: { keys: [{ at: 0, pose }, { at: 1, pose }] }, rest: PH_REST } as MobMove;
  const mob: Mob = { ...G, bits, grains: undefined, more: { ...G.more, next: move } };
  void canvasOf;
  void D;
  return paintMobOn(mob, 'next', 0.5, sideStage(G, q.way));
}
/** The end of his cane, on his picture (dots from his place on the floor: right, down), for the chain. */
export function caneEnd(q: Said): [number, number] {
  const t = caneOf(skeletonOf(q)).tip;
  const k = Math.sqrt(2 / 3) * Math.SQRT2;
  const s = q.way === 'side' ? 1 : -1;
  return [t[0] * k * s, (-t[1] * k * s) / 2 - t[2]];
}
