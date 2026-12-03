// FLOORS 7, 8 AND 10 LONGER (docs/gameplay/floors_1_to_10.md, cards 3, 4 and 5; his words, 30 Nov 2026: “The quarry is way too small
// of a level.  You aren’t in it long enough.  I could say that about most levels besides maybe the first”; and “Level 9 is absolutely
// the best level.  It's really big”, “I just like being in the levels for a while and getting a feel for them.  XP might have to be
// adjusted if we're in levels for more time.”; his picks: floors “13–15 minutes (Recommended)”, experience “Keep levels on track
// (Recommended)”, and asked what to start next, “Longer floors 1–10”). Each floor is its remade one (game/levels2.ts) made longer:
//   7  THE LEDGE ROAD   its trail 15 legs to 31, its packs half as many again; and THE LOOKOUTS, at three of the trail's turns: a
//                       wider ledge over the drop, no monster within 12 tiles of it, a chest. Their dressing and the sky at each are
//                       the art lane's (LOOKOUT_ART below: the hook); until then they are the road's own ground and pieces.
//   8  ECHO CANYON      its way 14 areas to 23, its packs half as many again; and A SECOND HOLLOW off the way where the canyon turns
//                       across, a champion's pack in it. The side cave, the high and low way, the lairs, the stronghold as they are.
//   10 THE SUNKEN FEN   its way 16 islands to 26, their boardwalks longer, its packs half as many again; the second way and the
//                       shrine as they are; the Colossus's stone, its jetty and his fight untouched.
// More packs of today's size along more road, not bigger packs (the plan's figures: about 270, 210 and 220 monsters, 13 to 15
// minutes by its model; mended 3 Dec 2026 after the first pictures showed a wall of drowned on one island and a pack by a lookout).
// Each floor's strongholds as many as its remade floor has (7 two, 8 one, 10 two).
// For the Godot game, which takes its floors from here (tools/godot_export.ts, tools/godot_record.mjs): the longer floors are written
// beside the others (godot/assets/floor<N>v3/, its look floor<N>v3) and the Godot game's LONGER switch picks each, off until his yes
// to their pictures. Here, off: the floors as they are; WS_LONGER=7,8,10 puts them on for the export (tools/godot_switches.ts).
import { levels2 } from './levels2';

export const LONGER = {
  /** Each floor's own switch. */
  floors: { 7: false, 8: false, 10: false } as Record<number, boolean>,
  /**
   * The main way's length on each (game/act1_layout.ts CHAIN: 15, 14 and 16 as they are): each the least that brings its floor to
   * 13 minutes or more by the plan's model with its packs of today's size (the Ledge Road's lookouts keep about three legs quiet each).
   */
  chain: { ledge: 31, canyon: 23, fen: 26 } as Record<string, number>,
  /**
   * MORE PACKS OF TODAY'S SIZE ALONG MORE ROAD, NOT BIGGER PACKS (the plan's “half as many again” of packs): each area holds the
   * packs its remade floor's would (game/act1_layout.ts placePacks), and the longer way brings the rest. And no pack bigger than
   * the remade floor's biggest, once grown with the levels (types.ts PackSpot.most, Game.fillPack): 9 on the Ledge Road, 10 in
   * the canyon and the fen (floor<N>v2's monsters.json).
   */
  most: { 7: 9, 8: 10, 10: 10 } as Record<number, number>,
  /**
   * THE LOOKOUTS ARE ITS BREATHS: no monster within `quiet` tiles of a lookout's middle (game/act1_layout.ts placePacks: none of
   * the ground a pack's monsters are scattered over within `quiet` + `spread`).
   */
  quiet: 12,
  spread: 2,
  /**
   * THE FEN'S BOARDWALKS between its islands, tiles (game/act1_layout.ts planChain laneLong: 2 to 5 as they are): longer, so that
   * the longer way is more road between fights, not islands crowded closer.
   */
  fenWalk: [6, 10] as [number, number],
  /** Its strongholds, as many as its remade floor has. */
  holds: { 7: 2, 8: 1, 10: 2 } as Record<number, number>,
  /** THE LEDGE ROAD'S LOOKOUTS: how many; their size (half-widths, tiles: wider than the trail's outcrops, 3.4 to 4.6 by 2.6 to 3.4). */
  lookouts: 3,
  lookout: { rx: 5.4, ry: 4.4, wob: 0.1 },
  /** ECHO CANYON'S SECOND HOLLOW: its size, as the side cave's. */
  hollow: { rx: 4.6, ry: 4, wob: 0.14 },
};

/** Whether floor `depth` is laid longer (only a remade floor is). */
export function longer(depth: number): boolean {
  return !!LONGER.floors[depth] && levels2(depth);
}

/**
 * THE LOOKOUTS' LOOK, the art lane's to draw (his pick of 13 Oct 2026 for the Ledge Road: “Mostly one way, views at turns
 * (Recommended)”). Off: each lookout is the road's own ledge ground, its own pieces about it as any of its areas has them, and one
 * chest. On, once drawn: a lookout's dressing (a railing or cairn at its lip, a viewing stone, its own small pieces) and the sky
 * opening beyond it (the city far below in it). The hook: Land.lookouts (the lookouts' areas, by their place in Land.areas;
 * godot/assets/floor7v3/layout.json `lookouts`), and game/act1_dress.ts dressAct1, its LOOKOUT_ART block.
 */
export const LOOKOUT_ART = { on: false };
