// HIS END in the last act of his new fight, as his drawn page has it: the beat that does not come; his own dead, ten arms of bone out of the floor, take robe,
// belt and arms; he holds on to his staff with both hands and is drawn down past it, chest, neck, hood; one hand is the last of him on the wood, and slides off.
// The staff stands alone; its skull burns a little longer, gutters, and goes out. His painter and his look: art/fleshmancer_anew.ts, untouched.
// Baked by tools/flesh_heart_bake.ts; played by godot/scripts/flesh_heart_end.gd, whose moments are here (`END`).
import { boneOf, clamp, deadArm } from './fleshmancer_anew';
import type { FaFrame, FaMore } from './fleshmancer_anew';
import { beats, dead, frameOf, held, shiver } from './fleshmancer_anew_moves';
import type { Grab } from './fleshmancer_anew_moves';
import { BIG } from './fleshmancer_fight_moves';
import type { FightMove } from './fleshmancer_fight_moves';
import { along } from './anew_solid';
import { add, lerp3, mul, norm } from './skeleton';
import type { V3 } from './skeleton';

const smooth = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
/** Its moments, seconds from the blow that kills him. */
export const END = { still: 1.15, ribs: 1.2, heart: 2.55, hands: 2.2, drawn: 3.3, under: 4.45, off: 4.95, out: 5.75, long: 6 } as const;
const PLANT = { foot: [12, -17, -9] as V3, way: norm([-0.05, 0.05, 1]) };
const TAKERS: Grab[] = [
  { a: 25, r: 15, of: 'hem', at: 2.2, got: 2.42 }, { a: 205, r: 14, of: 'hem', at: 2.28, got: 2.5 }, { a: 115, r: 15, of: 'robe', at: 2.4, got: 2.64 }, { a: -100, r: 15, of: 'robe', at: 2.5, got: 2.74 },
  { a: 80, r: 17, of: 'armL', at: 2.66, got: 2.94 }, { a: -62, r: 17, of: 'armR', at: 2.76, got: 3.02 }, { a: 158, r: 14, of: 'mantleL', at: 2.86, got: 3.12 }, { a: -150, r: 14, of: 'mantleR', at: 2.98, got: 3.24 },
  { a: 180, r: 11, of: 'hood', at: 3.3, got: 3.56, big: 1.12 }, { a: 52, r: 17, of: 'air', at: 2.6, got: 2.8, go: 3.0, h: 34 },
];
const HANG = { rw: 1, lp: 1, phi: 92, lean: -0.05, curl: 1, palm: 0, wrist: 0, turnh: 0 } as const;
export const LAST: FightMove = {
  long: END.long, fps: 15, n: 91, gone: [0, 1, 2, 3, 4, 5], plant: PLANT,
  // (what does not move is painted once)
  hold: (i) => { const t = i / 15; return t > 0.5 && t < END.still ? i - (i % 5) : t > END.off + 0.1 && t < END.out - 0.35 ? i - (i % 2) : t > END.out + 0.05 ? Math.ceil((END.out + 0.05) * 15) : i; },
  pose: beats(END.long, [
    // (struck: he folds; gets his staff in the floor before him; and lifts his face to the heart: nothing)
    [0.1, { px: -8, pz: -2, bend: 36, pitch: 4, twist: 12, faceUp: -20, heat: 0.4, jaw: 0.6, palm: 0, curl: 0.7, lhx: 9, lhy: 2, lhz: -11, phi: 78 }, 'lin'],
    [0.42, { px: 0, pz: 0, bend: 10, twist: -4, faceUp: 4, ...HANG, rg: 47, lg: 38, heat: 0.8, jaw: 0.3 }], [0.62, { bend: 4, faceUp: 22, rg: 47, lg: 38 }, 'out'], [END.still, { bend: 3, faceUp: 24 }],
    // (the hall comes down behind him: he flinches, looks to either side)
    [1.4, { bend: 14, faceUp: 0, faceTurn: 24, pz: -2, heat: 1.2, jaw: 0.5 }], [1.75, { faceTurn: -26, bend: 10, twist: -10 }], [2.15, { faceTurn: 6, twist: 0, bend: 14 }],
    // THE HANDS: he looks down at them; heaves back on the staff
    [2.38, { faceUp: -26, bend: 20, pz: -6, heat: 1.8, jaw: 1, eyes: 2 }], [2.75, { bend: -12, pitch: -8, twist: -14, faceUp: 8, pz: -8, rg: 48, lg: 39, roll: 6 }], [3.05, { bend: 10, twist: 14, pz: -14, roll: -7, faceUp: -8 }], [END.drawn, { bend: -8, twist: -8, pitch: -6, pz: -19, faceUp: 18, rg: 47, lg: 37, roll: 4 }],
    // DRAWN DOWN past it: a jerk, and a jerk, his hands sliding down the wood; chest, neck, hood
    [3.46, { pz: -30, bend: 2, faceUp: 26, rg: 45, lg: 35 }, 'in'], [3.66, { pz: -31, bend: -6, twist: 8 }, 'out'], [3.82, { pz: -46, rg: 39, lg: 28, faceUp: 32, bend: 0 }, 'in'], [4.02, { pz: -47, twist: -8, bend: -6 }, 'out'],
    [4.2, { pz: -64, rg: 33, lg: 20, faceUp: 38, rhz: 20 }, 'in'], [END.under, { pz: -92, rg: 22, lp: 0, lhz: 24, lhx: 8, faceUp: 40 }, 'in'], [4.6, { pz: -150, rl: 1 }, 'lin'],
    [5.2, { heat: 1.3, jaw: 0.5 }], [END.out - 0.3, { heat: 0.5 }, 'lin'], [END.out - 0.2, { heat: 0.95 }, 'lin'], [END.out - 0.1, { heat: 0.3 }, 'lin'], [END.out, { heat: 0, jaw: 0.35, eyes: 0 }, 'lin'],
  ], {
    twist: (t) => 9 * Math.sin(t * 16) * held(2.5, 4.0)(t), roll: (t) => 5 * Math.sin(t * 12) * held(2.5, 4.0)(t), rg: (t) => shiver(t, 0.4, 1) * held(2.4, 4.2)(t),
  }, { start: { palm: 0 }, end: { pz: -160, heat: 0, jaw: 0.35, rw: 1, rl: 1, eyes: 0, palm: 0 } }),
  pit: (t) => ({ r: 21 * smooth((t - 2.12) / 0.3) + 3 * smooth((t - 2.9) / 0.6) - 7 * smooth((t - 4.95) / 0.5), seed: 7, lit: smooth((t - 2.1) / 0.25) * (1 - smooth((t - 4.6) / 0.9)) }),
  dead: dead(TAKERS, END.under - 0.05),
};
/** A moment of it. From `under` on, the last of him is one hand: up out of the pit on the wood, sliding down it a little at a time, then off. */
export function endFrame(i: number): { fr: FaFrame; o: FaMore } {
  const t = i / LAST.fps, fr = frameOf(LAST, i), o: FaMore = { k: BIG, gone: LAST.gone, again: true };
  if (t > 0.35 && t < END.under + 0.06) fr.x = { ...fr.x, gripR: true };
  if (t > END.under - 0.12 && t < END.off + 0.3) {
    const slip = smooth((t - END.under - 0.12) / 0.12) * 4 + smooth((t - END.under - 0.32) / 0.1) * 5, off = smooth((t - END.off) / 0.22), way = PLANT.way;
    const hold = add(PLANT.foot, mul(way, 27 - slip)), hand: V3 = add(lerp3(hold, [6, -5, -14], off), [-1.5, 0.4, 0]), root: V3 = [1, 3, -26], bend: V3 = add(lerp3(root, hand, 0.5), [-6, 5, 5]);
    o.add = (b, m) => {
      boneOf(b, 'lastu', m.hand, root, bend, 1.7, 1.4);
      deadArm(b, 'last', m.hand, { root, bend, hand, about: way, shut: 0.95 - 0.8 * off, big: 1.22 });
      // (his sleeve, fallen back to the elbow: wool, its lining dark)
      b.loft('lsl', m.wool, along([{ p: root, x: 7, y: 6.5 }, { p: lerp3(root, bend, 0.75), x: 6, y: 5.4 }, { p: bend, x: 5.6, y: 5 }, { p: lerp3(bend, hand, 0.34), x: 5.8, y: 5.2 }], [1, 0, 0], 9, 0, (_q, d) => 1 + 0.12 * Math.cos((d * 4 * Math.PI) / 180)), { back: m.lining, dk: (_q, j) => (j % 2 ? -0.07 : 0.03) });
    };
  }
  return { fr, o };
}
