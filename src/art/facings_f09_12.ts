// FLOORS 9 TO 12'S FIGURES, FOR THE PICTURES OF THEIR SIDES (tools/facings_f09_12_sheet.ts): how to paint each from any side, and
// when it is mid-attack. Not used by the game.

import { Px as PxC } from '../engine/px';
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
import { deerPainted } from './twisted_deer';
import { GORE_HIT, brambleDeerPainted } from './action_f9_pinewood';
import { HOUND_POUNCE, houndPainted } from './hounds';
import { RAT_BITE, ratPainted } from './rats';
import { stagPainted } from './hollow_stag';
import { GORE9_HIT, stag9Painted } from './stag_action';
import { wolfMovePainted } from './f9_bosses_art';
import { sculptWolf9 } from './f9_bosses_sculpt';
import { WOLF_MOVES } from './f9_bosses_moves';
import { crierActionMob } from './crier_action';
import { ratKingPainted } from './rat_king';
import { BITE9_HIT, king9Painted } from './ratking_action';

export interface SheetFig {
  views: readonly PaintView[];
  /** Seconds into its attack it is mid-blow. */
  mid: number;
  /** The rows: [move, seconds]; absent, standing and mid-attack. */
  rows?: [string, number][];
  paint(which: string, t: number, view: PaintView): Px;
}

/** A picture with `pad` of room all round (to sit as a move's padded pictures do). */
function padded(px: Px, pad: number): Px {
  const out = new PxC(px.w + pad * 2, px.h + pad * 2);
  for (let y = 0; y < px.h; y++) out.d.set(px.d.subarray(y * px.w * 4, (y + 1) * px.w * 4), ((y + pad) * out.w + pad) * 4);
  return out;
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
  deer: { views: FOUR_VIEWS, mid: GORE_HIT, paint: (w, t, v) => (w === 'attack' ? brambleDeerPainted('attack', t, v) : deerPainted(w, t, v)).px },
  hound: { views: FOUR_VIEWS, mid: HOUND_POUNCE.hit, paint: (w, t, v) => houndPainted(w, t, v).px },
  stag: { views: EIGHT_VIEWS, mid: GORE9_HIT, paint: (w, t, v) => (w === 'attack' ? stag9Painted('attack', t, v) : stagPainted(w, t, v)).px },
  mistwolf: {
    views: EIGHT_VIEWS.map((v) => (v === 'back' ? 'rear' : v)),
    mid: WOLF_MOVES.bite.beats[0].at,
    paint: (w, t, v) => (w === 'attack' ? wolfMovePainted(v, 'bite', Math.round(t * 30)).px : padded(sculptWolf9(v, {}, 45).px, 210)),
  },
  crier: { ...mobFig(crierActionMob()), views: EIGHT_VIEWS },
  ratking: { views: EIGHT_VIEWS, mid: BITE9_HIT, paint: (w, t, v) => (w === 'attack' ? king9Painted('attack', t, v) : ratKingPainted(w, t, v)).px },
  rat: { views: FOUR_VIEWS, mid: RAT_BITE.hit, paint: (w, t, v) => ratPainted(w, t, v).px },
};
