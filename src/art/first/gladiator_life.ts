// THE GLADIATOR BETWEEN HIS BLOWS: his roll, struck, his fall, his two habits as he stands, walking in town, running without his shield; each with sword and shield and with two swords.
// How he stands, runs and stands in town: gladiator_gait.ts.
import { k, mv } from './gladiator_keys';
import type { Key, Move, P } from './gladiator_keys';
import { GF_RUN, GF_STRIDE, GF_TOWN } from './gladiator_gait';
import type { GfLoop } from './gladiator_gait';

// --- THE ROLL: down over the shield's back, over and up, both arms thrown wide for a blink
const BALL: P = { pz: -19, pitch: 40, yaw: 0, roll: 0, twist: 0, side: 0, bend: 46, hunch: 34, shrug: 0.5, faceTurn: 0, faceUp: -78, oz: 6, lhx: 9, lhy: -2, lhz: -5, le: -10, sAz: 0, sEl: 0, lAz: 84, lEl: 8, rhx: 8, rhy: 0, rhz: -7, re: 0, wAz: -88, wEl: 2, lfx: 6, lfy: 1, lfz: 7, lfp: 20, rfx: 3, rfy: -1, rfz: 6, rfp: 24, rft: -8, lft: 8, lk: 4, rk: -4, lkUp: 20, rkUp: 20, tz: 13 };
const ROLL: Key[] = [
  k(0, { hunch: 0, shrug: 0, tz: 13 }),
  k(2, { ...BALL, tumble: 50, px: 4, pz: -13, pitch: 34, bend: 40, lfz: 4, rfz: 5, rfx: -6, rfp: 50, faceUp: -70, oz: 3, lhx: 7, lhz: 3, rhx: 5, rhz: 2, lEl: 2, wEl: 0, tumble: 42 }, true),
  k(5, { ...BALL, tumble: 195 }, true),
  k(8, { ...BALL, tumble: 318, bend: 40, pitch: 26, hunch: 20, lfz: 3, rfz: 2, faceUp: -60 }, true),
  k(10, { tumble: 360, tz: 13, px: 1, pz: -14, yaw: 0, pitch: 14, roll: 0, twist: 0, bend: 12, side: 0, hunch: 0, shrug: 0, faceUp: 4, lhx: 4, lhy: 15, lhz: -3, le: 10, sAz: 62, lAz: 70, lEl: 10, rhx: 6, rhy: -15, rhz: -3, wAz: -50, wEl: 24, rfx: 9, rfy: -7, rft: -10, lfx: -10, lfy: 7, lfp: 40, lfz: 4, lft: 40, lk: 26, rk: -8 }, true),
  k(11, { tumble: 360, tz: 13, hunch: 0, shrug: 0, px: -0.5, pz: -4, bend: -10, faceUp: 12, lhx: 2, lhy: 17, lhz: 1, le: 10, sAz: 70, lAz: 84, lEl: 20, rhx: 3, rhy: -17, rhz: 0, wAz: -70, wEl: 30, lfp: 10, lfz: 1 }, true),
  k(13, { tumble: 360, tz: 13, hunch: 0, shrug: 0 }),
];
// --- STRUCK: from in front it rings on him and throws his shoulders back; from behind it throws his chest out and his arms up
const STRUCK_F: Key[] = [
  k(0, {}),
  k(2, { px: -7, pz: -7, yaw: -10, pitch: -14, roll: 0, twist: -20, bend: 16, side: -6, faceTurn: -14, faceUp: -10, lhx: 9, lhy: 7, lhz: -2, le: 20, sAz: 20, sEl: 12, lAz: 60, lEl: 50, rhx: -4, rhy: -15, rhz: -5, re: 10, wAz: -100, wEl: 20, rfx: 9, rfp: -24, rfz: 1.4, lfx: -10 }, true),
  k(4, { px: -6, pz: -7, yaw: -6, pitch: -8, roll: 0, twist: -18, bend: 12, side: -4, faceTurn: -8, faceUp: -4, lhx: 9, lhy: 9, lhz: -4, le: 20, sAz: 26, sEl: 10, lAz: 64, lEl: 34, rhx: 0, rhy: -15, rhz: -6, re: 10, wAz: -80, wEl: 16, rfx: 8, lfx: -9 }),
  k(9, {}),
];
const STRUCK_B: Key[] = [
  k(0, {}),
  k(2, { px: 8, pz: -5, yaw: 4, pitch: 12, roll: 0, twist: -6, bend: -26, side: 0, faceTurn: 0, faceUp: 30, lhx: 0, lhy: 17, lhz: 4, le: 20, sAz: 84, sEl: 20, lAz: 110, lEl: 40, rhx: -2, rhy: -17, rhz: 4, re: 20, wAz: -100, wEl: 40, rfx: 10, rfz: 0.8, lfx: -7, lfp: 30, lfz: 3 }, true),
  k(4, { px: 8, pz: -8, yaw: 8, pitch: 14, roll: 0, twist: -8, bend: -6, side: 0, faceTurn: 0, faceUp: 12, lhx: 6, lhy: 14, lhz: -4, le: 20, sAz: 60, lAz: 70, lEl: 10, rhx: 6, rhy: -14, rhz: -5, re: 20, wAz: -50, wEl: 10, rfx: 15, lfx: -6, lfp: 20, lfz: 2 }),
  k(9, {}),
];
// --- HIS FALL: down on one knee; he lifts his sword to them once more; then the arm sinks, and he goes over on his back and lies flat, arms wide
const KNEE: P = { px: 0, py: 0, pz: -20, yaw: 0, pitch: 6, roll: 0, twist: -6, bend: 12, side: 0, faceTurn: 0, faceUp: -12, rfx: 12, rfy: -7, rft: -10, rk: -8, lfx: -13, lfy: 5, lfp: 62, lfz: 5, lft: 14, lk: 16, lkUp: -40, lhx: 8, lhy: 10, lhz: -12, le: 10, sAz: 50, sEl: 10, lAz: 50, lEl: -30, rhx: 9, rhy: -8, rhz: -14, re: 10, wAz: -20, wEl: -10 };
const FLAT: P = { px: -4, py: 0, pz: -24.4, yaw: 0, pitch: -84, roll: 0, twist: 0, bend: 0, side: 0, faceUp: 50, faceTurn: 20, rfx: 21, rfy: -7, rfp: -52, rfz: 1.5, rft: -26, rk: -14, rkUp: 40, lfx: 24, lfy: 6, lfp: -60, lfz: 1.5, lft: 30, lk: 12, lkUp: 50, lhx: -6, lhy: 19, lhz: -3, le: 0, sAz: 10, sEl: 84, lAz: 110, lEl: 0, rhx: -7, rhy: -18.5, rhz: -3, re: 0, wAz: -130, wEl: 0 };
const FALL: Key[] = [
  k(0, {}),
  k(4, { px: -5, pz: -8, yaw: 0, pitch: -10, roll: 0, twist: -14, bend: 18, side: 0, faceUp: -16, lhx: 4, lhy: 13, lhz: -9, sAz: 60, lAz: 70, lEl: -10, rhx: -2, rhy: -14, rhz: -9, wAz: -90, wEl: 0, lfx: -9 }),
  k(12, KNEE), k(18, { ...KNEE, pz: -20.4, bend: 18, faceUp: -26 }),
  k(28, { ...KNEE, pz: -19.6, bend: -12, faceUp: 26, faceTurn: -16, rhx: 4, rhy: -9, rhz: 18, re: 10, wAz: -80, wEl: 64 }),
  k(38, { ...KNEE, pz: -19.8, bend: -11, faceUp: 24, faceTurn: 10, rhx: 4, rhy: -9, rhz: 17.4, re: 10, wAz: -84, wEl: 60 }),
  k(45, { ...KNEE, px: -2, pz: -20.6, pitch: -6, bend: 6, faceUp: -14, faceTurn: 0, rhx: 6, rhy: -13, rhz: -10, wAz: -60, wEl: -10 }, true),
  k(50, { ...KNEE, px: -4, pz: -22.6, pitch: -34, bend: 8, faceUp: -8, lhx: -4, lhy: 15, lhz: -8, sAz: 90, sEl: 40, lAz: 100, lEl: -10, rhx: -4, rhy: -15, rhz: -8, wAz: -100, wEl: -6, lfx: 6, lfy: 6, lfp: -10, lfz: 3, lkUp: 10, rfx: 16 }, true),
  k(56, { ...FLAT, pz: -24, pitch: -80, lfz: 5, rfz: 4, lkUp: 60, rkUp: 50 }, true),
  k(60, { ...FLAT, pz: -24.2, pitch: -82, lfz: 2.5 }), k(72, FLAT),
];
// --- HIS HABITS
const TO_THEM: Key[] = [
  k(0, {}),
  k(8, { pz: -6, yaw: 0, twist: -30, bend: 2, rhx: 4, rhy: -12, rhz: -14, wAz: -60, wEl: -30, lhx: 4, lhy: 13, lhz: -13 }),
  k(15, { px: 1, pz: -2, yaw: 12, twist: -12, bend: -18, faceUp: 24, faceTurn: -26, rhx: 2, rhy: -11, rhz: 17, re: 10, wAz: -80, wEl: 66, lhx: 2, lhy: 17, lhz: -6, le: 10, sAz: 76, sEl: 10, lAz: 100, lEl: 20 }, true),
  k(20, { px: 1, pz: -2.4, yaw: 12, twist: -12, bend: -20, faceUp: 24, faceTurn: -36, rhx: 2, rhy: -11, rhz: 17.4, re: 10, wAz: -80, wEl: 72, lhx: 2, lhy: 17.5, lhz: -5, le: 10, sAz: 80, sEl: 14, lAz: 100, lEl: 26 }),
  k(38, { px: 1, pz: -2.4, yaw: 10, twist: -18, bend: -20, faceUp: 20, faceTurn: 46, rhx: 2, rhy: -12, rhz: 16.6, re: 10, wAz: -76, wEl: 66, lhx: 2, lhy: 18, lhz: -4, le: 10, sAz: 80, sEl: 16, lAz: 100, lEl: 30 }),
  k(54, {}),
];
const RING: P = { yaw: 10, twist: 10, bend: -2, side: 0, faceUp: 8, lhx: 12, lhy: 3, lhz: 3, le: 0, sAz: 26, sEl: 0 };
const BEAT = mv(36, [
  k(0, {}),
  k(7, { ...RING, twist: -10, rhx: 9, rhy: -12, rhz: 2, re: 20, wAz: -20, wEl: 70 }), k(9, { ...RING, pz: -6, rhx: 15, rhy: -5, rhz: -1, re: 20, wAz: 30, wEl: 46 }, true),
  k(14, { ...RING, twist: -10, rhx: 9, rhy: -12, rhz: 3, re: 20, wAz: -20, wEl: 74 }), k(16, { ...RING, pz: -6.4, faceUp: 2, rhx: 15, rhy: -5, rhz: -1, re: 20, wAz: 30, wEl: 46 }, true),
  k(23, { yaw: 6, bend: -14, faceUp: 16, rhx: 6, rhy: -15, rhz: 2, wAz: -60, wEl: 40, lhx: 4, lhy: 16, lhz: -8, sAz: 60 }), k(36, {}),
]);
/** Both blades let go round in his fingers, once and once again, and caught. */
const TWIRL = mv(40, [
  k(0, {}), k(6, { bend: -2, lhx: 11, lhy: 14, lhz: -7, lAz: 20, lEl: 10, rhx: 11, rhy: -14, rhz: -7, wAz: -20, wEl: 10 }),
  k(14, { bend: -8, faceUp: 10, lhx: 10, lhy: 16, lhz: -5, lAz: 20, lEl: -350, rhx: 10, rhy: -16, rhz: -5, wAz: -20, wEl: -350 }, true),
  k(22, { bend: -14, faceUp: 18, lhx: 6, lhy: 16, lhz: -1, lAz: 40, lEl: -690, rhx: 6, rhy: -16, rhz: -1, wAz: -40, wEl: -690 }),
  k(29, { bend: -16, faceUp: 20, faceTurn: -24, lhx: 4, lhy: 17, lhz: 0, lAz: 60, lEl: -684, rhx: 4, rhy: -17, rhz: 0, wAz: -60, wEl: -684 }), k(40, { lEl: -736, wEl: -740 }),
], { arms: 'two' });

const both = (name: string, n: number, keys: Key[]): Record<string, Move> => ({ [name]: mv(n, keys), [`two_${name}`]: mv(n, keys, { arms: 'two' }) });
export const LIFE: Record<string, Move> = { ...both('roll', 13, ROLL), ...both('struck_f', 9, STRUCK_F), ...both('struck_b', 9, STRUCK_B), ...both('fall', 72, FALL), stand2: mv(54, TO_THEM), stand3: BEAT, two_stand2: TWIRL };

/** With two swords he runs with both low at his sides, both points ahead. */
export const GF_RUN_TWO: GfLoop = { n: GF_RUN.n, wind: GF_RUN.wind, at: (i) => { const q = GF_RUN.at(i), c = Math.cos((i / GF_STRIDE) * Math.PI * 2); return { ...q, lhx: 0.5 - 9 * c, lhy: 9.5, lhz: -19 + 1.2 * Math.max(0, -c) + 3.5 * Math.max(0, c), le: -14, lAz: 6 + 6 * c, lEl: -16 - 8 * c }; } };
/** While his shield flies: the left arm swings bare. */
export const GF_RUN_BARE: GfLoop = { n: GF_RUN.n, wind: GF_RUN.wind, at: (i) => { const q = GF_RUN.at(i), c = Math.cos((i / GF_STRIDE) * Math.PI * 2); return { ...q, shield: 0, lhx: 2 - 12 * c, lhy: 7, lhz: -17 + 7 * Math.max(0, -c) + 2 * Math.max(0, c), le: 0 }; } };
/** HE WALKS THROUGH TOWN as if there were flowers in the air: his own stride, upright, the arms swinging easily, all his iron on his back. */
export const GF_TOWN_WALK: GfLoop = { n: GF_RUN.n, wind: GF_RUN.wind, at: (i) => { const q = GF_RUN.at(i), t = GF_TOWN.at(0), c = Math.cos((i / GF_STRIDE) * Math.PI * 2); return { ...q, stow: t.stow, pitch: 9, bend: -4, faceUp: 8, yaw: 0.7 * q.yaw, twist: 0.7 * q.twist, lhIn: 0, rhIn: 0, lhx: 2 - 13 * c, lhy: 5.5, lhz: -22 + 5 * Math.max(0, -c), le: 0, rhx: 4 + 10 * c, rhy: -8.5, rhz: -22 + 5 * Math.max(0, c), re: 0 }; } };
