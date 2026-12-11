// FLOORS 9 TO 12'S FIGURES, FOR THE PICTURES OF THEIR SIDES (tools/facings_f09_12_sheet.ts): how to paint each from any side, and
// when it is mid-attack. Not used by the game.

import type { Px } from '../engine/px';
import { paintMob } from './new_mobs3';
import type { Mob, MobView } from './new_mobs3';
import { EIGHT_VIEWS, FOUR_VIEWS } from './facings_f0912_kit';
import type { PaintView } from './skin';
import { HUSHED_BAKER, HUSHED_GOODWIFE, HUSHED_PORTER } from './hushed_moves';
import { LANTERN_SERGEANT, LANTERN_WATCHMAN } from './action_f11_watch';
import { SCRIBE8 } from './scribes_moves';
import { DREDGER } from './dredgers_moves';
import { DROWNED } from './drowned';
import { FROST_DROWNED } from './action_f9_fen';

export interface SheetFig {
  views: readonly PaintView[];
  /** Seconds into its attack it is mid-blow. */
  mid: number;
  /** The rows: [move, seconds]; absent, standing and mid-attack. */
  rows?: [string, number][];
  paint(which: string, t: number, view: PaintView): Px;
}

const mobFig = (mob: Mob, attack: Mob = mob): SheetFig => ({
  views: FOUR_VIEWS,
  mid: attack.hit,
  paint: (which, t, view) => paintMob(which === 'attack' ? attack : mob, which, t, view as MobView).px,
});

export const F0912: Record<string, SheetFig> = {
  hushed: mobFig(HUSHED_PORTER),
  hushed_1: mobFig(HUSHED_GOODWIFE),
  hushed_2: mobFig(HUSHED_BAKER),
  watch: mobFig(LANTERN_WATCHMAN),
  watch_1: mobFig(LANTERN_SERGEANT),
  scribe: mobFig(SCRIBE8),
  dredger: mobFig(DREDGER),
  drowned: mobFig(DROWNED, FROST_DROWNED),
};
void EIGHT_VIEWS;
