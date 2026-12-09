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
import type { MonsterKind } from './types';

export const LONGER = {
  /** Each floor's own switch. */
  floors: { 3: false, 4: false, 5: false, 6: false, 7: false, 8: false, 10: false } as Record<number, boolean>,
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
  most: { 3: 11, 5: 12, 7: 9, 8: 10, 10: 10 } as Record<number, number>,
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

/**
 * FLOORS 3 AND 5 LONGER (docs/gameplay/floors_1_to_10.md, card 7: the Chained One's Pit and the Fleshmancer's Lair; his words, 4 Dec
 * 2026, of it: “3 and 5 are easy.  Extend the stoker area, and the cultist area in floor 5”). Each laid by the Crypt's map-maker
 * (game/dungeon.ts), behind LONGER.floors[3] and [5], off; off, each floor is exactly as today. Its length comes mainly from the
 * place he named, and from plain rooms of the main way only where that is not enough for 13 minutes by the plan's model:
 *   3  THE STOKER'S WAY: the Stoker's arena (game/furnace_arena.ts, its 11 tiles a side, its hallway, its furnace and crank, his
 *      fight, as they are) is come to along a way of its own: `stoker.rooms` rooms of floor 3's own, one after another off the
 *      main way, its own packs in each, the arena's hallway out of the last of them; the ground the arena needs kept clear for it
 *      as the floor is planned. The way and the arena are walked to, cleared and walked back from, for the furnace's gear.
 *   5  THE CULT'S TEMPLE: the temple (game/lair_way.ts: today the room the temple door opens into and his hall) is `temple.rooms`
 *      rooms more of the main way before his hall, behind the chained door; the side ways off them the temple's too (`temple.sides`
 *      of them, more than the floor's own, each to a vault); every pack in the temple the cult's own (the dagger cultists and the
 *      cultists, drawn as floor 5 draws them: defs.ts CULT; a guardian's lair and an elite room's leader as ever). The door, its
 *      two keybearers before it (main.gd KEY_HOLDERS_AT_GATE), the mine before them and his hall as they are: the door facing as
 *      today's, its ground before it as Design's (temple_door.ts keyGateGround), and no way round it (templeSealed), else the
 *      floor is laid again (level.ts).
 * Both: the monster budget (dungeon.ts monsterBudget) half as much again; no pack bigger than today's biggest (`most`); the map's
 * largest span (`span`) raised to fit (floor 5 is 159 of 160 today).
 */
export const PRISON = {
  /** Plain rooms more on the main way (dungeon.ts pathRoomCount: 12 on floor 3, 13 on floor 5, as they are). */
  path: { 3: 0, 5: 0 } as Record<number, number>,
  /** The monster budget, times this. */
  budget: 1.5,
  /** The map's largest span, either way (dungeon.ts SPAN_MAX, 160). */
  span: 220,
  /** Floor 3: the Stoker's way's rooms before his arena. */
  stoker: { rooms: 9 },
  /** Floor 5: the temple's rooms more on the main way after its door, before his hall; its side ways more than the floor's own; its elite rooms. */
  temple: { rooms: 5, sides: 3, elite: 1 },
};

/** Whether floor `depth` is the Prison's floor 3 or 5 laid longer (its own switch). */
export function longerPrison(depth: number): boolean {
  return (depth === 3 || depth === 5) && !!LONGER.floors[depth];
}

/**
 * FLOOR 4 LONGER, WITH THE DIGGERS' BREACH (docs/gameplay/floors_1_to_10.md, card 8: “Bigger as card 7 (rooms, budget, span)”, and THE
 * DIGGERS' BREACH, its place of its own; docs/gameplay/cell_row_and_diggers_breach.md, part 2). Behind LONGER.floors[4], off; off, the
 * floor is exactly as today. Laid by the Crypt's map-maker (game/dungeon.ts) as today's floor 4 is, and:
 *   - THE MAIN WAY `path` rooms more, the monster budget `budget` times, the map's largest span `span` (as card 7);
 *   - THE BREACH (game/diggers_breach_way.ts): in the north wall (the upper right on the screen) of a room of the main way between
 *     `breach.from` and `breach.to` of the way along it (never the gated room, the room that locks, the boss's hall or the room
 *     before it), the chapel's wall broken through into the miners' drift, its pass-by, the drift turned, and their gallery with the
 *     cut, the heap and the shaft; its ground kept clear as the floor is planned (as floor 3's arena's is). Its watch (four dagger
 *     cultists, a pack as the floor lays one) at the pass-by; the lesser fleshmancer and his four daggers (a yellow pack) at the heap;
 *     the miners' strongbox, which opens as he falls. Its look and his fight are the Godot game's (godot/scripts/diggers_breach.gd,
 *     BREACH_LOOK; the art lane's pieces): what he raises out of the heap (one Ossuary Golem; his words of 4 Dec 2026: “Isn't there a
 *     bigger ossuary golem type guy we can put there?  Two skeletons isn't really substantial”), and the tide of the dead out of the
 *     breach onto the main way until he falls.
 */
export const OSSUARY = {
  /** Plain rooms more on the main way (dungeon.ts pathRoomCount: 12 on floor 4, as it is). */
  path: 6,
  /** The monster budget, times this. */
  budget: 1.6,
  /** The map's largest span, either way (dungeon.ts SPAN_MAX, 160). */
  span: 220,
  /** Side ways more than the floor's own (dungeon.ts branchCount), each to a chest or a vault as the floor's are. */
  branches: 1,
  /** No pack bigger, once grown with the levels, than floor 4's biggest today (assets/floor4/monsters.json: 12). */
  most: 12,
  /** Where along the main way the breach's room may be (a share of the way: its first room 0, his hall 1). */
  breach: { from: 0.55, to: 0.85 },
};

/** Whether floor `depth` is floor 4 laid longer, with the diggers' breach (its own switch). */
export function longerOssuary(depth: number): boolean {
  return depth === 4 && !!LONGER.floors[4];
}

/**
 * FLOOR 6 LONGER: THE BIGGER QUARRY, AND THE CARVERS' FLOOR (docs/gameplay/quarry_bigger.md, card 2 of floors_1_to_10.md). The
 * design names its switch LEVELS3 / floor6v3: it is LONGER.floors[6] here and main.gd LONGER[6] in the Godot game (the longer
 * floors' own switch, made after the design was written), its files godot/assets/floor6v3/. His words, 30 Nov 2026: “The quarry
 * is way too small of a level.  You aren’t in it long enough.”; his picks: floors “13–15 minutes (Recommended)”, experience “Keep
 * levels on track (Recommended)”, and, 7 Dec 2026, “Quarry back on (Recommended)”; of the foreman's mallet, “Just loot” (a plain
 * drop on his first fall, no quest). Behind LONGER.floors[6], off; off, the quarry is exactly as today (planMassive).
 * Laid by game/act1_layout.ts planWinding: still ONE MASSIVE GROUND (his word of 1 Nov 2026: “one massive area with a waypoint on
 * one side, and the boss somewhere on the other”), now three REACHES turned back on each other round two SPURS of uncut rock (an
 * S): the Upper Reach, the First Bend, the Great Pit, the Second Bend, the Deep Reach; then the floor's one narrow cut into the
 * boss's terrace. Off it: the stronghold's yard (one), the spoil pit (its chests), the lookout (quiet, one chest) and THE CARVERS'
 * FLOOR (straight on where the second bend turns: the half-cut golems in its walls, THE FOREMAN at its cutting bed, a champion).
 */
export const QUARRY = {
  /** The three reaches, [along, across] (tiles), each laid as planMassive lays its ground, and their shapes. */
  reaches: [
    [36, 12],
    [44, 14],
    [34, 12],
  ] as [number, number][],
  cell: [5.5, 7] as [number, number],
  step: 6,
  wob: 0.2,
  /** Each bend: its shapes laid across the gap at the reach's far end, `bend` tiles along it. */
  bend: 10,
  /** From one reach's oblong to the next's, across (tiles): the shapes' reach either side, and the spur of uncut rock between. */
  apart: 24,
  /** THE BOSS'S TERRACE (fit for a big slow giant: rx 11 by ry 10, from 9.5 by 8.5) and THE UNFINISHED CUT into it (3.4 wide, 8 to 10 long). */
  boss: { rx: 11, ry: 10, wob: 0.1 },
  cutW: 3.4,
  cutLong: [8, 10] as [number, number],
  /** No pack within this of the terrace's middle (nor in its cut). */
  bossQuiet: 14,
  /** THE CARVERS' FLOOR (quarry_foreman.md part 5: rx 9 by ry 8), its cut 3 wide (offEdge's `gap` sets it 6 to 9 long). */
  carvers: { rx: 9, ry: 8, wob: 0.12 },
  carversW: 3,
  carversGap: 6,
  /** THE LOOKOUT, off the Deep Reach's outer side: no pack within `lookoutQuiet` of its middle, one chest. */
  lookout: { rx: 5.5, ry: 4.5, wob: 0.1 },
  lookoutQuiet: 12,
  /** The drill-hole traps (three today); each scene's most, times today's (game/act1_dress.ts ACT1_SCENE_SETS[6]). */
  traps: 6,
  scenes: 2,
  /** Packs no nearer each other than `apartPacks`, nor nearer where he comes in than `fromStart`. */
  apartPacks: 7,
  fromStart: 10,
  /**
   * THE PACKS (quarry_bigger.md part 3), by stretch (0 the Upper Reach, 1 the First Bend, 2 the Great Pit, 3 the Second Bend, 4 the
   * Deep Reach; 'spoil' the spoil pit, before its chests): [kind, how many as laid, yellow]. A yellow pack is a leader and six (an
   * elite's: Game.fillPack); any other never yellow by the dice (PackSpot.unled), blue by the game's own. The stronghold's two
   * guards are the stronghold's (game/act1_holds.ts); the carvers' floor's its own (below).
   */
  packs: [
    [0, 'cultist', 6], [0, 'qgolem', 5], [0, 'rubbling', 9], [0, 'dagger', 7], [0, 'qgolem', 5], [0, 'firepot', 6], [0, 'qgolem', 7, true], [0, 'dagger', 6],
    ['spoil', 'qgolem', 5],
    [1, 'qgolem', 6], [1, 'dagger', 7], [1, 'chanter', 7], [1, 'dagger', 7, true], [1, 'cultist', 6], [1, 'rubbling', 10],
    [2, 'qgolem', 6], [2, 'qgolem', 5], [2, 'qgolem', 7, true], [2, 'firepot', 6], [2, 'qgolem', 6], [2, 'dagger', 6], [2, 'qgolem', 7, true], [2, 'chanter', 6],
    [3, 'qgolem', 5], [3, 'dagger', 7, true], [3, 'rubbling', 8], [3, 'qgolem', 6], [3, 'dagger', 7, true], [3, 'firepot', 6], [3, 'cultist', 6],
    [4, 'qgolem', 7, true], [4, 'qgolem', 5], [4, 'dagger', 7, true], [4, 'qgolem', 6], [4, 'qgolem', 7, true],
  ] as [number | 'spoil', MonsterKind, number, boolean?][],
  /**
   * THE CARVERS' FLOOR'S OWN (part 4; quarry_foreman.md parts 3 and 5): four half-cut golems cut loose, four held in the pit's walls,
   * and at the cutting bed THE FOREMAN and the rubblings at its foot. A half-cut golem is a quarry golem at `life` and `xp` of its
   * life and pay (the loose at `pace` of its pace; the held never walk until torn free: Monster.carvers 'held', the Godot game's
   * act1/quarry_carvers.gd). Their own pictures are the art lane's: the quarry golem's stand in.
   */
  halfcut: { loose: 4, held: 4, life: 0.6, xp: 0.6, pace: 0.8 },
  bed: { kind: 'rubbling' as MonsterKind, n: 8 },
  /**
   * THE FOREMAN, THE ART LANE'S HOOK (branch art/quarry-foreman draws his look and his own fight, a file of its own). Until his kind
   * is in, he is laid as a champion of `kind` (the quarry golem: its pictures stand in), named `name`, his life and pay `life` and
   * `xp` times that champion's (his own kind's numbers, quarry_foreman.md part 3: twice the golem's, so 1,265 life and 432 pay at
   * floor 6), no words on him and one carried, always. Once his kind is in defs.ts MONSTERS: `kind` his, `life` and `xp` 1. Every
   * record laid for him carries `carvers: 'foreman'` (monsters.json), which the Godot game's act1/quarry_carvers.gd FOREMAN goes by;
   * the first time he falls for a hero, THE MASTER MASON'S MALLET drops (his word, 7 Dec 2026: “Just loot”).
   */
  foreman: { kind: 'qgolem' as MonsterKind, name: 'The Foreman', life: 2, xp: 2 },
};

/** Whether floor `depth` is THE BIGGER QUARRY (its own switch, LONGER.floors[6]). */
export function longerQuarry(depth: number): boolean {
  return depth === 6 && !!LONGER.floors[6];
}
