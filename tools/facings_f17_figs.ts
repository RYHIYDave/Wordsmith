// FLOORS 17 TO 20 FROM EVERY SIDE: each figure's sides as the sheets (tools/facings_sheet_f17.ts) paint them, and the moments shown.
// 4 sides (a monster): front, back (today's), frontL, backL. 8 (a boss): art/sides.ts EIGHT_ORDER. A side other than the game's
// first two is the figure truly turned before the game's camera (art/cell_row_figs.ts paintSide: art/sides_more.ts MORE_TURN), never
// another side's picture in a mirror.
import type { Px } from '../src/engine/px';
import { canvasOf, paintMob, paintMobOn } from '../src/art/new_mobs3';
import { stage } from '../src/art/skin';
import { turnedStage } from '../src/art/warrior_up';
import { MORE_TURN } from '../src/art/sides_more';
import type { Mob } from '../src/art/new_mobs3';
import type { WuSide } from '../src/art/warrior_up';
import { EIGHT_ORDER } from '../src/art/sides';
import { FOOTMAN } from '../src/art/masque_footmen_moves';
import { DANCERS } from '../src/art/masque_dancers_moves';
import { THROW_DANCERS, DANCER_THROW } from '../src/art/action_f16_dancer';
import { ORDER_GUEST, ORDER_ARMED, ORDER_MASK } from '../src/art/silent_order_moves';
import { PRINCE } from '../src/art/prince_moves';
import { GALLERY_LADY } from '../src/art/gallery_ladies_moves';
import { QUEENS_GUARD } from '../src/art/queens_guard_moves';
import { QUEEN } from '../src/art/queen_moves';
import { CROSSBOWMAN } from '../src/art/keep_crossbowmen_moves';
import { KINGS_KNIGHT } from '../src/art/kings_knights_moves';
import { BANNER_KNIGHT, CLEAVE_KNIGHT, KNIGHT_BANNER } from '../src/art/action_f16_knight';
import { KING, KING_ALONE, HUSH } from '../src/art/king_moves';
import { HUSH_SHAPE } from '../src/art/hush_shapes_moves';
import { RIME_SHADE } from '../src/art/rime_shade_moves';
import { MOTH } from '../src/art/moth_moves';
import { ROYALS, shadowFrame } from '../src/art/royal_shadows';
import type { RoyalId } from '../src/art/royal_shadows';

export const FOUR: readonly WuSide[] = ['front', 'back', 'frontL', 'backL'];

/** The sides that face the left of the screen: their canvas has the floor point as far the other way, so that what reaches out
 * before the figure (a blade, a flash) has the room it has facing right (as art/warrior_up.ts lays a hero's). */
export const FACES_LEFT: ReadonlySet<WuSide> = new Set<WuSide>(['frontL', 'sideL', 'backL']);
const leftOf = new WeakMap<Mob, Mob>();
/** The figure with its canvas's floor point mirrored across it, for a side that faces left. */
export function leftMob(mob: Mob): Mob {
  let m = leftOf.get(mob);
  if (!m) {
    const can = canvasOf(mob);
    m = { ...mob, canvas: { ...can, ax: can.w - can.ax } };
    leftOf.set(mob, m);
  }
  return m;
}

/** A moment of a figure from one side. */
export function sidePx(mob0: Mob, which: string, t: number, side: WuSide): Px {
  const mob = FACES_LEFT.has(side) ? leftMob(mob0) : mob0;
  if (side === 'front' || side === 'back') return paintMob(mob, which, t, side).px;
  if (side === 'frontL') return paintMob(mob, which, t, 'frontL').px;
  if (side === 'backL') return paintMob(mob, which, t, 'rearL').px;
  const can = canvasOf(mob);
  return paintMobOn(mob, which, t, turnedStage(stage('front', can.ax, can.ay, can), MORE_TURN[side])).px;
}

export interface F17Fig {
  sides: readonly WuSide[];
  moments: readonly { move: string; t: number }[];
  paint(move: string, t: number, side: WuSide): Px;
}

const atk = (mob: Mob): { move: string; t: number }[] => [
  { move: 'stand', t: 0 },
  { move: 'attack', t: mob.hit * 0.6 },
  { move: 'attack', t: mob.hit },
];
const of = (mob: Mob, sides: readonly WuSide[], more: { move: string; t: number }[] = []): F17Fig => ({
  sides,
  moments: [...atk(mob), ...more],
  paint: (move, t, side) => sidePx(mob, move, t, side),
});

/** A royal's shadow (floor 20, its forms 0 to 3): its own fog over its boss's frame, from four sides. */
const shadowOf = (id: RoyalId): F17Fig => {
  const r = ROYALS[id];
  const view = { front: 'front', back: 'back', frontL: 'frontL', backL: 'rearL' } as const;
  return {
    sides: FOUR,
    moments: atk(r.mob).map((m) => (m.move === 'attack' ? { ...m, t: r.strikes.attack[1] * (m.t / r.mob.hit) } : m)),
    paint: (move, t, side) => shadowFrame(r, move, t, view[side as keyof typeof view]).px,
  };
};

export const F17_FIGS: Record<string, F17Fig> = {
  rshadow: shadowOf('princess'),
  rshadow_1: shadowOf('prince'),
  rshadow_2: shadowOf('queen'),
  rshadow_3: shadowOf('king'),
  footman: of(FOOTMAN, FOUR),
  dancer: of(DANCER_THROW.on ? THROW_DANCERS.lady.violet : DANCERS.lady.violet, FOUR),
  dancer_gent: of(DANCER_THROW.on ? THROW_DANCERS.gent.blue : DANCERS.gent.blue, FOUR),
  order: of(ORDER_GUEST, FOUR),
  order_1: of(ORDER_ARMED, FOUR),
  order_2: of(ORDER_MASK, FOUR),
  prince: of(PRINCE, EIGHT_ORDER),
  lady: of(GALLERY_LADY, FOUR),
  qguard: of(QUEENS_GUARD, FOUR),
  gqueen: of(QUEEN, EIGHT_ORDER),
  xbow: of(CROSSBOWMAN, FOUR),
  kknight: of(KNIGHT_BANNER.on ? BANNER_KNIGHT : KINGS_KNIGHT, FOUR),
  kknight_1: of(CLEAVE_KNIGHT, FOUR),
  gking: of(KING, EIGHT_ORDER),
  gking_1: of(KING_ALONE, EIGHT_ORDER),
  gking_2: { sides: EIGHT_ORDER, moments: [{ move: 'stand', t: 0 }, { move: 'stand', t: 1 }], paint: (m, t, s) => sidePx(HUSH, m, t, s) },
  hshape: of(HUSH_SHAPE, FOUR),
  rshade: of(RIME_SHADE, FOUR),
  moth: of(MOTH, EIGHT_ORDER),
};
