// Dungeon level generator: one long level. A main path of rooms leads from the start to the boss
// hall; dead-end side branches hang off it, and each branch ends in a reward: a treasure vault or
// the lair of a guardian. Rooms are joined by 3-tile-wide corridors.
//
// How generateFloor builds a level:
//   1. plan     - grow the main path one room at a time: each new room is set down beside the last
//                 one (mostly carrying on the same way, sometimes turning) and joined to it by a
//                 straight or L-shaped corridor. The side branches are then grown the same way
//                 from rooms along the path. Rooms and corridors are checked against each other
//                 as rectangles BEFORE anything is drawn, so two floor areas never run side by
//                 side with only a thin wall between them, and corridors never meet. The level is
//                 therefore a tree: the only way to the boss is along the whole main path, and
//                 every branch is a dead end.
//   2. carve    - slide the plan into a square map, write rooms and corridors into the tile grid,
//                 clip a few room corners, grow walls.
//   3. roles    - start room (first on the path), boss hall (last), a treasure vault or a guardian's
//                 lair at the end of each branch, a few elite rooms along the path.
//   4. populate - monster packs sized to a per-depth budget, then props, then a check that props
//                 never wall off the boss or a pack.
// A plan that breaks a rule is thrown away and rolled again from the same seeded RNG (a few
// milliseconds in all), so the level is still decided entirely by (depth, seed).
//
// Things other code should know:
//   - Room rectangles are the floor area, but a room with clipped corners has a few wall tiles
//     inside its rectangle. Use tileAt (or the nav.ts grids) to ask whether a tile is walkable.
//   - Rooms on the main path come first in Floor.rooms, in walking order (Room.path = 0, 1, 2...);
//     branch rooms follow with Room.path = -1.
//   - The map is square, but its size depends on how the level happened to grow.
//   - Packs standing in corridors have roomId -1 (they belong to no room).
//   - Tuning lives in the "Tunables" block below and in rollSize; tests/dungeon.test.ts writes
//     the design rules out again and will fail if a change breaks one.

import { RNG } from '../engine/rng';
import { FIRST_DUNGEON, FIRST_LEVELS, MONSTER_PACKS, packKinds, packRange, sizeOf } from './defs';
import { DOORS, doorPiers, doorTiles, layDoors } from './doors';
import { TRAPS, TRAPS_FROM, layHazards, sealVault, unsealDoorless } from './traps';
import { flowField, UNREACHABLE } from './nav';
import { laySunken, layTerraces } from './relief';
import { CUT_FAR, CUT_FAR_LOW, CUT_LEFT, CUT_NEAR, CUT_NEAR_LOW, CUT_RIGHT, SOLID_PROPS, T_FLOOR, T_VOID, T_WALL } from './types';
import { WAYS } from './ways';
import { levels2 } from './levels2';
import { YARD_N, layYard, yardOn } from './yard';
import { GROUNDS_HALL, groundsHere } from './grounds_way';
import { ROW, cellRowHere, fillRow, type CellFill, type CellRowFloor, type RowPart } from './cell_row_way';
import { LONGER, OSSUARY, PRISON, longerOssuary, longerPrison } from './longer_floors';
import { breachGround } from './diggers_breach_way';
import { ARENA } from './furnace_arena';
import { OPEN_ROOMS, openRooms } from './open_rooms';
import type { Floor, MonsterKind, PackSpot, PropKind, PropSpot, Room, RoomKind } from './types';

// ---------------------------------------------------------------------------------------------
// Tunables

const PATH_MIN = 11; // rooms on the main path at depth 1 ...
const PATH_MAX = 15; // ... +1 per two depths up to this
const SPAN_MAX = 160; // the finished map is never larger than this, either way
const EDGE = 2; // floor never comes within this many tiles of the map edge
const ROOM_GAP = 4; // rooms are at least this far apart (the hard rule is 3)
const CLEAR = 3; // a corridor keeps this far from every room and corridor it does not join
const GROW_TRIES = 60; // spots tried for each new room before the whole plan is rolled again
const MAX_ATTEMPTS = 500; // plan re-rolls before giving up; a level normally needs a handful

const LONG_CORRIDOR = 0.15; // share of corridors that are a long walk (9-13 tiles instead of 4-8)
const ELBOW_SHARE = 0.2; // share of rooms set off a corner of the last one, so the corridor bends
const TWO_ROOM_BRANCH = 0.5; // share of side branches with a room to cross before the reward
// TRIANGLES (only where the map-maker lays corridors straight across the screen: RELIEF.across)
const ACROSS_SHARE = 0.15; // share of rooms set off diagonally from the last one, joined to it corner to corner (one or two corridors of the kind in a dungeon)
const ACROSS_MIN = 5; // how far apart the two corners are, in tiles along the grid each way ...
const ACROSS_MAX = 8; // ... (five leaves the rooms ROOM_GAP apart)

/**
 * THE MIX INSIDE EACH DUNGEON. The owner, 7 Oct 2026, 17:51: "I want different room and hallway
 * configurations within each dungeon. So when you're populating a dungeon, it doesn't have to go
 * room, hallway. We can mix it up with the doors and the gates to make more different and
 * interesting layouts for the whole dungeon." Three pieces, each with a switch of its own:
 *   `pairs`   TWO ROOMS NEXT DOOR: now and then a room is set down three tiles from the last one,
 *             facing it, with only a door between them and no hallway to speak of;
 *   `levers`  A GATE ACROSS THE WAY, ITS LEVER NEARBY (14:01: "They can be closed with levers or
 *             switches nearby to open them."): the way in of one room of the main path is barred
 *             by a gate, and a small room at a dead end off the room before it, the NOOK, holds
 *             the lever;
 *   `locks`   A ROOM THAT LOCKS: one of the main path's elite rooms has a gate in every doorway,
 *             and they fall while the hero is inside with its pack.
 * `on`: ON SINCE VERSION 18.9. He saw it in a real dungeon (three pictures, 8 Oct 2026, 01:06,
 * with "Put the mix in?") and said, 07:32: "Yeah looks good". ON, every dungeon from the second
 * is a new dungeon, for a room set down next door moves every room after it; the first, a new
 * player's lesson, is laid as it always was. OFF, A DUNGEON IS WHAT IT WAS IN VERSION 18.8: the
 * mix's dice are thrown only when it is on.
 */
export const MIX = { on: true, pairs: true, levers: true, locks: true };
/**
 * A LEVER'S SIDES KEPT CLEAR (on since Version 20.2): the lever is put where a side of it is open
 * floor, and nothing solid is set down on a tile beside it afterwards (`placeLever`). Off, a lever
 * is put as before: of 900 levers looked at from the second floor down (the Crypt's layout on), 55
 * were shut in on all four sides by barrels, urns and fires, and 22 of them could not be come to even
 * across a corner without breaking a way to them (the playtests' own player stood at one for good).
 * A rule of the map-maker's, not a picture: what a level looks like is unchanged but for where a
 * barrel or a fire stands near a lever.
 */
export const LEVER_CLEAR = { on: true };
const PAIR_SHARE = 1 / 6; // share of joints that are two rooms next door
const PAIR_GAP = 3; // tiles of rock between two rooms next door: the least that lets the nearer room's back wall stand (render/walls.ts)
const MIX_FROM = 2; // the first dungeon with any of the mix: a lever's gate, a room that locks, two rooms next door (Dungeon 1 is a new player's lesson, and is laid as it always was)
/** (the level being planned may have two rooms next door: set by `planLevel` for the level it plans) */
let pairsHere = false;

/**
 * THE CRYPT'S FLOORS, LAID OUT AS HE ASKED: a mock-up behind a switch that is OFF until he has
 * seen its pictures and said yes. The owner, 10 Oct 2026, 08:26: "Id like one floor design change
 * per 5 levels.  It needs to be thematic to the type of environment.  Like for the crypt prison
 * dungeon or whatever the first 5 are that we have, rows of jail cells along the wall.  Small rooms
 * each with a door.  And I’d like for the current 5, as the floors get less and less finished, I’d
 * like to open up more and not be so confined and claustrophobic." On the Crypt's five floors
 * (dungeons 1 to 5; past them a dungeon is laid as it always was):
 *   CELL BLOCKS (`blocks` of them on each floor): a room of the main path made a long hall, with
 *     A ROW OF CELLS along its back wall, the one away from the eye: small rooms `CELL_ALONG`
 *     tiles across and 3 or 4 deep, three tiles of rock between each and the hall and between two
 *     cells, each come into by a short way with ITS DOOR in it (a room next door always has one:
 *     doors.ts, `hasDoor`). Nothing fights in a cell: bones and rubble lie in it, and now and then
 *     an urn or a barrel stands at its back. The way on never leaves a cell block by its back wall,
 *     nor comes into it there.
 *   OPENING UP, from the second floor down (by floor, the tables below): its rooms bigger
 *     (`grow`), its corridors shorter (`gapMax`, `long`, `elbow`), more of its rooms next door
 *     (`pair`), and from the third floor some of those joined by A BREACH, the rock between them
 *     knocked out along all but a tile at either end of the side they share (`breach`): two rooms
 *     made one wide space. (Never a cell block, the boss's hall, a vault, a lair or the nook.)
 * OFF, EVERY DUNGEON IS WHAT IT WAS: none of its dice are thrown. ON SINCE VERSION 20.2: the owner,
 * 10 Oct 2026, 10:07, of its pictures: "I like the changes".
 */
export const CRYPT_LAYOUT = { on: true };
/** The Crypt is the first set of five floors (the owner, 10 Oct 2026, 07:21: "5 in a row, lair boss per 5."). */
const CRYPT_LAST = 5;
/** By the Crypt's floor, 1 to 5 (index 0 unused). */
const OPEN = {
  blocks: [0, 2, 2, 1, 1, 1] as readonly number[],
  grow: [0, 0, 2, 3, 4, 4] as readonly number[],
  gapMax: [8, 8, 6, 5, 5, 5] as readonly number[],
  long: [LONG_CORRIDOR, LONG_CORRIDOR, 0.08, 0, 0, 0] as readonly number[],
  elbow: [ELBOW_SHARE, ELBOW_SHARE, ELBOW_SHARE, 0.15, 0.1, 0.1] as readonly number[],
  pair: [PAIR_SHARE, PAIR_SHARE, 1 / 5, 1 / 4, 1 / 3, 1 / 3] as readonly number[],
  breach: [0, 0, 0, 0.5, 1, 1] as readonly number[],
};
/** A cell's floor along the hall, in tiles (a doorway is three: a tile of wall is left beside it). */
const CELL_ALONG = 4;
/** From one cell to the next along the hall: the cell, and three tiles of rock. */
const CELL_PITCH = CELL_ALONG + 3;
/** Which of the Crypt's floors this dungeon is, while its layout is on: 1 to 5; 0 for any other. */
export function cryptLayoutFloor(depth: number): number {
  return CRYPT_LAYOUT.on && depth >= 1 && depth <= CRYPT_LAST ? depth : 0;
}
/** (the Crypt's floor of the level being planned, 0 if none: set by `planLevel` for the level it plans) */
let cryptK = 0;

/**
 * EVERY FLOOR OPEN, LINEAR OR COMBO (behind its switch, off until his yes to pictures of each floor laid so). His words, 31 Oct
 * 2026, 10:46: “I just feel like these levels would benefit from having a lot more branches that go further off the beaten
 * path. And they can even, you know, you can have two branches that go in separate directions, but then reconnect somewhere
 * further along ... it doesn't always have to be like a straight linear path from the beginning of the level to the end of the
 * level.”; by 11:15: “Combo would be something like the library.  It has a bunch of rooms, but they’re fairly tight and you
 * find your way through them.”; and his pick for each floor by pop-up (the Crypt's: 1 combo, 2 open, 3 linear, 4 combo, 5
 * combo). Here, the Crypt's floors (this map-maker's); the floors past them have map-makers of their own.
 *   COMBO: WAYS ROUND (`loops`): now and then, off a room of the main path, a room set down as a branch's first room is, and from
 *     it a way on to a room of the path two or three further on: two ways that part and meet again, so that the way to the boss
 *     is not one line; and more branches (`branches` more), each with a room to cross before its reward (further off the way).
 *   LINEAR and OPEN: as each floor is laid today (the Crypt opening up from its second floor), for now.
 * OFF, EVERY DUNGEON IS WHAT IT WAS: none of its dice are thrown. `floors`: the floors laid so, each at his yes to its pictures;
 * the others as they were. FLOOR 1, combo, his yes, 1 Nov 2026, to its maps beside today's: “Yes, as shown”. FLOOR 2, open (the
 * great hall, planOpen), his yes to its maps the same morning: “Yes, as shown (Recommended)”.
 */
export const LEVEL_KINDS: { on: boolean; floors: number[] } = { on: true, floors: [1, 2] };
export type LevelKind = 'open' | 'linear' | 'combo';
/** The Crypt's floors' kinds, his picks (index 0 unused). */
export const CRYPT_KINDS: readonly (LevelKind | null)[] = [null, 'combo', 'open', 'linear', 'combo', 'combo'];
/** A combo floor's ways round, and how many more branches it has than another. */
export const COMBO = { loops: 2, branches: 1 };
/** The kind of floor `depth` is laid as, while LEVEL_KINDS is on (null: as it always was). */
export function levelKindOf(depth: number): LevelKind | null {
  // (the Crypt's own, as its layout is: without it, a dungeon is laid as every dungeon past it is)
  return LEVEL_KINDS.on && cryptLayoutFloor(depth) > 0 && LEVEL_KINDS.floors.includes(depth) ? CRYPT_KINDS[depth] : null;
}
/** (the kind of the level being planned: set by `planLevel`) */
let kindHere: LevelKind | null = null;
/** The Crypt opening up, by its floor (OPEN). (An open floor is laid by a map-maker of its own: planOpen.) */
function openBy(k: 'grow' | 'blocks' | 'pair' | 'long' | 'gapMax' | 'elbow' | 'breach'): number {
  return OPEN[k][cryptK];
}
/** THE WAYS (game/ways.ts, WAYS): the floor being laid is the first, with its gate to town in a back wall of its first room (set by `generateFloor`). */
let squareStart = false;
/**
 * THE HEADSMAN'S YARD (game/yard.ts, behind YARD): the floor being laid is the second, its boss's hall the yard: YARD_N tiles each
 * way, grown off the room before it toward +y and straight, so that it is come into by its far wall along x (set by `planLevel`).
 */
let yardHere = false;
/**
 * FLOOR 2 AS THE PRISON'S GROUNDS AT NIGHT (game/grounds_way.ts, behind GROUNDS): the floor being laid is the second, laid open, its
 * great rooms courtyards under the sky and the rock between them cell blocks standing whole, six deep, a way three wide through
 * each between two neighbours (set by `planLevel`). Its rooms keep their corners and its floor is level.
 */
let groundsNow = false;
/**
 * FLOOR 2 LONGER, WITH THE CELL ROW (game/cell_row_way.ts, behind CELL_ROW, off): the floor being laid is the grounds with the
 * row (set by `planLevel`); and while its branches are grown, the sides of a room they may leave by (`sidesNow`: none on the north
 * side, between the row's doors, none on the east), null for any.
 */
let rowNow = false;
let sidesNow: number[] | null = null;
/**
 * FLOORS 3 AND 5 LONGER (game/longer_floors.ts PRISON, behind LONGER.floors[3] and [5], off): the floor being planned is one of them
 * (set by `planLevel`); and the ground kept clear as it is planned (`reserved`: floor 3's arena's, at the end of the Stoker's way),
 * which no room or corridor comes near, and which the map is made big enough to hold.
 */
let prisonLonger = false;
let reserved: Rect[] = [];
/**
 * FLOOR 4 LONGER, WITH THE DIGGERS' BREACH (game/longer_floors.ts OSSUARY, behind LONGER.floors[4], off): the floor being planned is
 * it (set by `planLevel`); the breach's ground is kept clear as the Stoker's arena's is (`reserved`: growBreach).
 */
let ossuaryLonger = false;
/**
 * THE PRISON'S FLOORS OPENED UP (game/open_rooms.ts OPEN_ROOMS, off): the floor being planned is one of them (set by `planLevel`):
 * its rooms bigger and fewer, its hallways fewer and shorter. Off, not a die more is thrown.
 */
let openNow = false;
/** (OPEN_ROOMS) The places along the main way of its plain rooms (RoomPlan.plain), for the floor being planned. */
let plainAt = new Set<number>();
/** (OPEN_ROOMS) Floor 5's temple's rooms after the door, the floor laid longer: PRISON.temple.rooms, or the opened floor's. */
function templeRooms(depth: number): number {
  return openRooms(depth) ? OPEN_ROOMS.temple : PRISON.temple.rooms;
}
/** The map's largest span, either way, for the floor being planned (SPAN_MAX; PRISON.span on a longer Prison floor, OSSUARY.span on floor 4 longer). */
function spanMax(): number {
  // (THE PRISON'S FLOORS OPENED UP: room for their bigger rooms, game/open_rooms.ts)
  if (openNow) return OPEN_ROOMS.span;
  return prisonLonger ? PRISON.span : ossuaryLonger ? OSSUARY.span : SPAN_MAX;
}
/** True if `r` comes within `pad` tiles of the ground kept clear. */
function nearReserved(r: Rect, pad: number): boolean {
  return reserved.some((q) => near(r, q, pad));
}
/** The side of a cell block that its cells hang off: its back wall along its length (3, the upper right on the screen, if it runs along x; 2, the upper left, if along y). */
function blockBack(w: number, h: number): number {
  return w >= h ? 3 : 2;
}

const PACK_START_DIST = 10; // no pack centre this close to the hero's spawn point
const PACK_SPACING = 4; // packs in one room are at least this far apart where the room allows
const BOSS_CLEAR_RADIUS = 5; // solid props keep this far from the boss point inside the boss room
const CORRIDOR_PACK_MIN_LEN = 11; // corridors at least this long may hold a small pack
const CORRIDOR_PACKS_MAX = 4;

/** Rooms on the main path, start and boss hall included. */
export function pathRoomCount(depth: number): number {
  // (THE PRISON'S FLOORS OPENED UP: fewer rooms, bigger, the walk about today's: game/open_rooms.ts)
  const n = Math.min(PATH_MAX, PATH_MIN + ((Math.max(1, depth) - 1) >> 1)) + (openRooms(depth) ? (OPEN_ROOMS.path[depth] ?? 0) : 0);
  // (FLOORS 3 AND 5 LONGER: its plain rooms more, and floor 5's temple's rooms more: game/longer_floors.ts PRISON)
  // (FLOOR 4 LONGER: its plain rooms more: game/longer_floors.ts OSSUARY)
  if (longerOssuary(depth)) return n + (openRooms(depth) ? OPEN_ROOMS.ossuary : OSSUARY.path);
  return longerPrison(depth) ? n + (PRISON.path[depth] ?? 0) + (depth === 5 ? templeRooms(depth) : 0) : n;
}

/** Side branches off the main path. Each ends in a treasure vault or a guardian's lair. */
export function branchCount(depth: number): number {
  return depth <= 2 ? 3 : depth <= 5 ? 4 : 5;
}

/** Total monsters a level of this depth aims for. (THE FIRST LEVELS: the first dungeon, gentler: defs.ts, FIRST_DUNGEON.) */
export function monsterBudget(depth: number): number {
  if (FIRST_LEVELS.on && depth <= 1) return FIRST_DUNGEON.budget;
  const n = Math.min(230, 120 + 8 * (Math.max(1, depth) - 1));
  // (FLOORS 3 AND 5 LONGER: half as much again: game/longer_floors.ts PRISON)
  // (FLOOR 4 LONGER: game/longer_floors.ts OSSUARY)
  if (longerOssuary(depth)) return Math.round(n * OSSUARY.budget);
  return longerPrison(depth) ? Math.round(n * PRISON.budget) : n;
}

/** Smallest and largest size of a 'normal' pack at this depth. */
export function packSizeRange(depth: number): { min: number; max: number } {
  if (FIRST_LEVELS.on && depth <= 1) return { min: FIRST_DUNGEON.packMin, max: FIRST_DUNGEON.packMax };
  const grow = Math.floor((Math.max(1, depth) - 1) / 3);
  return { min: Math.min(7, 3 + grow), max: Math.min(9, 6 + grow) };
}

const ELITE_PACK_MIN = 3;
const ELITE_PACK_MAX = 5;
// A guardian and its followers.
const CHAMPION_PACK_MIN = 3;
const CHAMPION_PACK_MAX = 5;

/** How many elite rooms a level of this depth has. */
export function eliteRoomCount(depth: number): number {
  if (FIRST_LEVELS.on && depth <= 1) return FIRST_DUNGEON.eliteRooms;
  return depth <= 2 ? 2 : depth <= 5 ? 3 : 4;
}

// ---------------------------------------------------------------------------------------------
// Small geometry helpers. All rectangles use inclusive tile bounds.

interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** What a room is for, decided while the level is planned. */
type Role = 'start' | 'path' | 'boss' | 'side' | 'vault' | 'lair' | 'nook' | 'cell' | 'row';

/** A room while the level is being planned. */
interface RoomPlan extends Rect {
  id: number;
  w: number;
  h: number;
  role: Role;
  /** Place along the main path (0 = start), or -1 on a side branch. */
  path: number;
  /** THE CRYPT (CRYPT_LAYOUT): a cell block, a long hall with a row of cells along its back wall. */
  block?: boolean;
  /** THE CRYPT: a cell's hall runs along x (the cell is on its -y side), else along y (the cell on its -x side). */
  cellAlongX?: boolean;
  /** THE CRYPT OPENS UP: its area before it was grown (`Size.base`): its packs go by it. */
  base?: number;
  /** FLOOR 2 AS THE PRISON'S GROUNDS: one of the grid's courtyards. */
  court?: boolean;
  /** (LEVELS2, floor 1) THE SIDE CRYPT: a vault laid as a tomb, one chest in it. */
  crypt?: boolean;
  /** (THE CELL ROW, game/cell_row_way.ts) Which room of the row it is; a cell, what is in it. */
  row?: RowPart;
  fill?: CellFill;
  /** (FLOORS 3 AND 5 LONGER) Floor 3: a room of the Stoker's way. Floor 5: a room of the cult's temple. */
  stoker?: boolean;
  /**
   * (THE PRISON'S FLOORS OPENED UP, game/open_rooms.ts) A room of the main way every way into and out of which is a hallway (none
   * next door, breached or across the screen): one the lever's gate may stand in the way into, or that may lock (`plainAt`).
   */
  plain?: boolean;
  temple?: boolean;
}

/**
 * One straight piece of corridor, 3 tiles wide. A straight corridor is one leg; an L-shaped corridor
 * is two legs that overlap in the 3x3 block at the bend.
 */
interface Leg extends Rect {
  /** True if the leg runs along x (it is 3 rows tall); false if it runs along y (3 columns wide). */
  horiz: boolean;
  /** The centre row (horizontal leg) or centre column (vertical leg). */
  lane: number;
  /** Rooms this leg opens into (-1 = none). Only these rooms may touch the leg. */
  roomA: number;
  roomB: number;
}

interface Corridor {
  a: number;
  b: number;
  legs: Leg[];
  /** TRIANGLES: set on a corridor that runs straight across the screen (its `legs` are then only the squares it is kept clear by). */
  across?: Across;
  /** THE MIX: set on the way between two rooms next door (it is three tiles long). */
  pair?: boolean;
  /** THE CRYPT (CRYPT_LAYOUT): two rooms next door joined by a breach, the rock between them knocked out along most of their shared side (its one leg is that wide). */
  breach?: boolean;
}

/**
 * TRIANGLES: A CORRIDOR STRAIGHT ACROSS THE SCREEN (the owner, 7 Oct 2026, of a still of one:
 * "Triangles look pretty good I like it"). Across the screen is along a line of x + y. The
 * corridor is the band of tiles whose x + y lies within 2 of `s`, from the right corner of one
 * room to the left corner of the other (both corners have x + y = s): `t0`..`t1` is how far along
 * it reaches, measured in x - y. Its middle three rows are whole floor; the row on its far side
 * is half floor and half wall, cut along a line across the screen (a flat wall that faces the
 * eye), and the row on its near side likewise, its wall cut down low (`cutBands`). Between the
 * two walls it is 2.8 tiles wide.
 */
interface Across {
  s: number;
  t0: number;
  t1: number;
}

/** True if rectangle a, grown by `pad` tiles on every side, overlaps b: fewer than `pad` tiles lie between them. */
function near(a: Rect, b: Rect, pad: number): boolean {
  return a.x0 - pad <= b.x1 && a.x1 + pad >= b.x0 && a.y0 - pad <= b.y1 && a.y1 + pad >= b.y0;
}

/** Number of tiles between two rectangles (0 = touching, negative = overlapping). */
function gapBetween(a: Rect, b: Rect): number {
  const gx = Math.max(b.x0 - a.x1, a.x0 - b.x1) - 1;
  const gy = Math.max(b.y0 - a.y1, a.y0 - b.y1) - 1;
  return Math.max(gx, gy);
}

function makeRoom(id: number, x: number, y: number, w: number, h: number, role: Role, path: number): RoomPlan {
  return { id, x0: x, y0: y, x1: x + w - 1, y1: y + h - 1, w, h, role, path };
}

/** Mix depth and seed into one 32-bit RNG seed so neighbouring seeds and depths give unrelated levels. */
function mixSeed(depth: number, seed: number): number {
  let h = (Math.imul(seed | 0, 0x9e3779b1) ^ Math.imul(depth | 0, 0x85ebca6b)) | 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return (h ^ (h >>> 15)) >>> 0;
}

// ---------------------------------------------------------------------------------------------
// Step 1a: room sizes

interface Size {
  w: number;
  h: number;
  /** THE CRYPT: a cell block's. */
  block?: boolean;
  /** THE CRYPT OPENS UP: its area before it was grown (the room's packs go by it: `placePacks`). */
  base?: number;
}

/** 'hall' is big enough for a boss fight (at least 13x12, either way round). 'nook' (THE MIX): the small room a lever stands in. 'block' (THE CRYPT): a cell block, a long hall. */
type SizeClass = 'small' | 'medium' | 'lair' | 'hall' | 'nook' | 'block';

function rollSize(rng: RNG, cls: SizeClass, grows = true): Size {
  let long: number;
  let short: number;
  // (THE PRISON'S FLOORS OPENED UP: every room bigger but the lever's nook; a vault a little (a small room that does not grow); a
  // cell block's hall wider. Its packs go by its own area: game/open_rooms.ts)
  if (openNow && cls !== 'nook') {
    if (cls === 'block') {
      long = rng.int(22, 27);
      short = rng.int(OPEN_ROOMS.blockShort[0], OPEN_ROOMS.blockShort[1]);
      return rng.chance(0.5) ? { w: long, h: short, block: true, base: long * short } : { w: short, h: long, block: true, base: long * short };
    }
    const [l0, l1, s0, s1] = OPEN_ROOMS.size[cls === 'small' && !grows ? 'vault' : cls];
    // (and more open the deeper, as the Crypt opens up: OPEN_ROOMS.grow by floor; not a vault)
    const g = grows ? (OPEN_ROOMS.grow[cryptK] ?? 0) : 0;
    long = rng.int(l0, l1) + g;
    short = rng.int(s0, Math.min(s1, long)) + g;
    return rng.chance(0.5) ? { w: long, h: short, base: long * short } : { w: short, h: long, base: long * short };
  }
  // (THE CRYPT: a cell block, long enough for a row of three or four cells along it)
  if (cls === 'block') {
    long = rng.int(22, 27);
    short = rng.int(6, 8);
    return rng.chance(0.5) ? { w: long, h: short, block: true } : { w: short, h: long, block: true };
  }
  if (cls === 'hall') {
    long = rng.int(13, 14);
    short = 12;
  } else if (cls === 'nook') {
    long = rng.int(6, 7);
    short = rng.int(5, 6);
  } else if (cls === 'small') {
    long = rng.int(7, 9);
    short = rng.int(7, Math.min(8, long));
  } else if (cls === 'lair') {
    long = rng.int(10, 12);
    short = rng.int(9, Math.min(11, long));
  } else {
    long = rng.int(9, 12);
    short = rng.int(8, Math.min(11, long));
  }
  // (THE CRYPT OPENS UP: from its second floor down its rooms are bigger, its boss's hall too; not
  // the lever's nook, nor a treasure vault, a small room for its guards and its hoard. Its monsters
  // are those of the room it would have been: `base`)
  const base = long * short;
  if (cryptK > 1 && cls !== 'nook' && grows) {
    const g = openBy('grow');
    long += rng.int(g - 1, g);
    short += rng.int(g - 1, g);
  }
  return rng.chance(0.5) ? { w: long, h: short, base } : { w: short, h: long, base };
}

/** Roll a size, re-rolling a few times if this exact size is already taken, so a level's rooms differ. */
function freshSize(rng: RNG, cls: SizeClass, used: Set<number>, grows = true): Size {
  let size = rollSize(rng, cls, grows);
  for (let tries = 0; tries < 4 && used.has(size.w * 100 + size.h); tries++) size = rollSize(rng, cls, grows);
  used.add(size.w * 100 + size.h);
  return size;
}

/** The size class of each room along the main path: a middling start, a mix in between, the boss hall last. */
function pathSizeClasses(rng: RNG, count: number): SizeClass[] {
  const inner = count - 2;
  const halls = count >= 13 ? 3 : 2;
  const small = Math.round(inner * 0.3);
  const mix: SizeClass[] = [];
  for (let i = 0; i < inner; i++) mix.push(i < halls ? 'hall' : i < halls + small ? 'small' : 'medium');
  // (THE CRYPT: its cell blocks take the place of middling rooms; no die is thrown for it)
  for (let b = 0, i = mix.length - 1; cryptK > 0 && b < openBy('blocks') && i >= 0; i--) {
    if (mix[i] !== 'medium') continue;
    mix[i] = 'block';
    b++;
  }
  rng.shuffle(mix);
  return ['medium', ...mix, 'hall'];
}

// ---------------------------------------------------------------------------------------------
// Step 1b: corridors

/** A leg must keep CLEAR tiles away from every room it does not open into, and from every other corridor. */
function legAllowed(leg: Leg, rooms: readonly RoomPlan[], corridors: readonly Corridor[]): boolean {
  for (const r of rooms) {
    if (r.id === leg.roomA || r.id === leg.roomB) continue;
    if (near(leg, r, CLEAR)) return false;
  }
  for (const c of corridors) {
    for (const e of c.legs) if (near(leg, e, CLEAR)) return false;
  }
  // (FLOORS 3 AND 5 LONGER: nor near the ground kept clear)
  if (reserved.length && nearReserved(leg, 2)) return false;
  return true;
}

/** Whole numbers lo..hi ordered so the ones nearest the middle tend to come first (with some randomness). */
function centredOrder(rng: RNG, lo: number, hi: number): number[] {
  const mid = (lo + hi) / 2;
  const keyed: { v: number; k: number }[] = [];
  for (let v = lo; v <= hi; v++) keyed.push({ v, k: Math.abs(v - mid) + rng.range(0, 2.5) });
  keyed.sort((p, q) => p.k - q.k);
  return keyed.map(p => p.v);
}

/** Every straight corridor between two rooms that face each other across a gap. */
function straightOptions(rng: RNG, a: RoomPlan, b: RoomPlan): Leg[][] {
  const options: Leg[][] = [];
  // Side by side: a horizontal corridor in a row both rooms share.
  if (a.x1 < b.x0 || b.x1 < a.x0) {
    const l = a.x1 < b.x0 ? a : b;
    const r = l === a ? b : a;
    const lo = Math.max(l.y0, r.y0) + 1;
    const hi = Math.min(l.y1, r.y1) - 1;
    for (const lane of centredOrder(rng, lo, hi)) {
      options.push([{ x0: l.x1 + 1, x1: r.x0 - 1, y0: lane - 1, y1: lane + 1, horiz: true, lane, roomA: l.id, roomB: r.id }]);
    }
  }
  // One above the other: a vertical corridor in a column both rooms share.
  if (a.y1 < b.y0 || b.y1 < a.y0) {
    const t = a.y1 < b.y0 ? a : b;
    const u = t === a ? b : a;
    const lo = Math.max(t.x0, u.x0) + 1;
    const hi = Math.min(t.x1, u.x1) - 1;
    for (const lane of centredOrder(rng, lo, hi)) {
      options.push([{ x0: lane - 1, x1: lane + 1, y0: t.y1 + 1, y1: u.y0 - 1, horiz: false, lane, roomA: t.id, roomB: u.id }]);
    }
  }
  return options;
}

/**
 * L-shaped corridors that leave room `hr` sideways along row `row`, bend, and enter room `vr` from
 * above or below along column `col`. Both legs include the 3x3 block at the bend. At most `limit`
 * are returned, the ones with the most central doors first.
 */
function elbowOptions(rng: RNG, hr: RoomPlan, vr: RoomPlan, limit: number): Leg[][] {
  const options: Leg[][] = [];
  // Rows the horizontal leg may use: inside hr's side, and clear of vr.
  let rowLo = hr.y0 + 1;
  let rowHi = hr.y1 - 1;
  let vrBelow: boolean;
  if (vr.y0 - CLEAR - 2 >= rowLo) {
    vrBelow = true;
    rowHi = Math.min(rowHi, vr.y0 - CLEAR - 2);
  } else if (vr.y1 + CLEAR + 2 <= rowHi) {
    vrBelow = false;
    rowLo = Math.max(rowLo, vr.y1 + CLEAR + 2);
  } else return options;
  // Columns the vertical leg may use: inside vr's top/bottom side, and clear of hr.
  let colLo = vr.x0 + 1;
  let colHi = vr.x1 - 1;
  let goEast: boolean;
  if (hr.x1 + CLEAR + 2 <= colHi) {
    goEast = true;
    colLo = Math.max(colLo, hr.x1 + CLEAR + 2);
  } else if (hr.x0 - CLEAR - 2 >= colLo) {
    goEast = false;
    colHi = Math.min(colHi, hr.x0 - CLEAR - 2);
  } else return options;

  const rows = centredOrder(rng, rowLo, rowHi);
  const cols = centredOrder(rng, colLo, colHi);
  // Try combinations starting with the most central doors on both rooms.
  for (let sum = 0; sum < rows.length + cols.length - 1 && options.length < limit; sum++) {
    for (let i = 0; i <= sum && options.length < limit; i++) {
      const j = sum - i;
      if (i >= rows.length || j >= cols.length) continue;
      const row = rows[i];
      const col = cols[j];
      const hLeg: Leg = goEast
        ? { x0: hr.x1 + 1, x1: col + 1, y0: row - 1, y1: row + 1, horiz: true, lane: row, roomA: hr.id, roomB: -1 }
        : { x0: col - 1, x1: hr.x0 - 1, y0: row - 1, y1: row + 1, horiz: true, lane: row, roomA: hr.id, roomB: -1 };
      const vLeg: Leg = vrBelow
        ? { x0: col - 1, x1: col + 1, y0: row - 1, y1: vr.y0 - 1, horiz: false, lane: col, roomA: vr.id, roomB: -1 }
        : { x0: col - 1, x1: col + 1, y0: vr.y1 + 1, y1: row + 1, horiz: false, lane: col, roomA: vr.id, roomB: -1 };
      options.push([hLeg, vLeg]);
    }
  }
  return options;
}

/** Find a corridor between two rooms: straight if they face each other, otherwise L-shaped. */
function planCorridor(rng: RNG, rooms: readonly RoomPlan[], corridors: readonly Corridor[], a: RoomPlan, b: RoomPlan): Leg[] | null {
  for (const legs of straightOptions(rng, a, b)) {
    if (legAllowed(legs[0], rooms, corridors)) return legs;
  }
  const elbows = rng.chance(0.5)
    ? elbowOptions(rng, a, b, 10).concat(elbowOptions(rng, b, a, 10))
    : elbowOptions(rng, b, a, 10).concat(elbowOptions(rng, a, b, 10));
  for (const legs of elbows) {
    if (legAllowed(legs[0], rooms, corridors) && legAllowed(legs[1], rooms, corridors)) return legs;
  }
  return null;
}

// ---------------------------------------------------------------------------------------------
// Step 1c: growing the level

/** The four ways a level can grow from a room: east, south, west, north. */
const SIDE_DX = [1, 0, -1, 0];
const SIDE_DY = [0, 1, 0, -1];

/**
 * Which side of a room the next one goes on. `heading` is the side the level last grew toward
 * (-1 = no preference): carrying straight on is likeliest, turning is common, doubling back never.
 */
function pickSide(rng: RNG, heading: number): number {
  if (heading < 0) return rng.int(0, 3);
  const roll = rng.next();
  return roll < 0.46 ? heading : roll < 0.73 ? (heading + 1) % 4 : (heading + 3) % 4;
}

/**
 * Set a new room down beside `from` and join the two with a corridor. Most rooms face the side of
 * the last one (a straight corridor); some sit off one of its corners (an L-shaped corridor).
 * Returns the side of `from` the level grew toward, or -1 if no spot was found.
 */
function grow(
  rng: RNG,
  rooms: RoomPlan[],
  corridors: Corridor[],
  from: RoomPlan,
  size: Size,
  role: Role,
  path: number,
  heading: number,
): number {
  // The level so far, so the new room can be refused if it would make the map too large.
  let bx0 = Infinity;
  let by0 = Infinity;
  let bx1 = -Infinity;
  let by1 = -Infinity;
  for (const r of [...rooms, ...reserved]) {
    bx0 = Math.min(bx0, r.x0);
    by0 = Math.min(by0, r.y0);
    bx1 = Math.max(bx1, r.x1);
    by1 = Math.max(by1, r.y1);
  }
  const span = spanMax() - 2 * EDGE;
  // (THE HEADSMAN'S YARD: the boss's hall the yard's size, grown toward +y, straight: come into by its far wall along x)
  const yardHall = yardHere && role === 'boss';
  if (yardHall) size = { ...size, w: YARD_N, h: YARD_N };

  for (let tries = 0; tries < GROW_TRIES; tries++) {
    // TRIANGLES: now and then the new room is set off DIAGONALLY from the last one, to the right of
    // it on the screen (+x, -y) or to the left (-x, +y), its left corner on the line of x + y of the
    // other's right corner, and the two are joined corner to corner by a corridor straight across
    // the screen. (The dice for it are thrown only where the map-maker lays such corridors: a
    // dungeon without them is rolled exactly as it always was.)
    // (DOORS AND GATES, where the map-maker lays them: THE BOSS'S HALL IS NEVER COME INTO AT A CORNER.
    // The boss "always has a big gate that locks you in with him", and a gate stands in a doorway:
    // a corridor straight across the screen has none. Such a try is thrown and weighed as ever, and
    // refused only where it would have been taken: so every dungeon whose boss hall was not come
    // into at a corner is the dungeon it was, and one whose hall was is tried again from there.)
    // (FLOOR 2 AS THE PRISON'S GROUNDS: none: its ways are square to the blocks)
    // (THE PRISON'S FLOORS OPENED UP: never into nor out of a plain room)
    const plainHere = openNow && (plainAt.has(path) || from.plain === true);
    if (!yardHall && !groundsNow && RELIEF.cuts && RELIEF.across && rng.chance(openNow ? OPEN_ROOMS.across : ACROSS_SHARE) && !plainHere) {
      const right = rng.chance(0.5);
      const g = rng.int(ACROSS_MIN, ACROSS_MAX);
      const dir = right ? 1 : -1;
      const ax = right ? from.x1 : from.x0;
      const ay = right ? from.y0 : from.y1;
      const cand = makeRoom(rooms.length, right ? from.x1 + g : from.x0 - g - size.w + 1, right ? from.y0 - g - size.h + 1 : from.y1 + g, size.w, size.h, role, path);
      if (Math.max(bx1, cand.x1) - Math.min(bx0, cand.x0) + 1 > span) continue;
      if (Math.max(by1, cand.y1) - Math.min(by0, cand.y0) + 1 > span) continue;
      if (rooms.some(r => gapBetween(cand, r) < ROOM_GAP)) continue;
      if (corridors.some(c => c.legs.some(leg => near(leg, cand, CLEAR)))) continue;
      if (reserved.length && nearReserved(cand, 2)) continue;
      // (kept clear of every other room and corridor as a chain of squares, five tiles a side, along its middle line)
      const legs: Leg[] = [];
      for (let k = 0; k <= g; k++) {
        const cx = ax + k * dir;
        const cy = ay - k * dir;
        legs.push({ x0: cx - 2, x1: cx + 2, y0: cy - 2, y1: cy + 2, horiz: true, lane: cy, roomA: from.id, roomB: cand.id });
      }
      rooms.push(cand);
      if (!legs.every(leg => legAllowed(leg, rooms, corridors)) || (DOORS.on && role === 'boss')) {
        rooms.pop();
        continue;
      }
      const ta = ax - ay;
      const tb = ta + 2 * g * dir;
      corridors.push({ a: from.id, b: cand.id, legs, across: { s: ax + ay, t0: Math.min(ta, tb), t1: Math.max(ta, tb) } });
      // (the level has grown two ways at once, east and north or west and south: it carries on along one of them)
      return right ? (rng.chance(0.5) ? 0 : 3) : rng.chance(0.5) ? 2 : 1;
    }
    let side = pickSide(rng, heading);
    // (THE CRYPT: a cell block keeps its back wall for its row of cells: the way on never leaves
    // by it, nor does the way in come into it. Turned left or right instead.)
    if (cryptK > 0 && from.block && side === blockBack(from.w, from.h)) side = (side + (rng.chance(0.5) ? 1 : 3)) % 4;
    if (cryptK > 0 && size.block && (side + 2) % 4 === blockBack(size.w, size.h)) side = (side + (rng.chance(0.5) ? 1 : 3)) % 4;
    if (yardHall) side = 1;
    // (THE CELL ROW: its branches leave by the sides allowed them, the west and the south)
    if (sidesNow && !sidesNow.includes(side)) side = sidesNow[rng.int(0, sidesNow.length - 1)];
    const blockHere = cryptK > 0 && (from.block === true || size.block === true);
    // THE MIX: now and then the new room is set down NEXT DOOR to the last one: three tiles of
    // rock between them, facing each other along most of the shorter one's side, a door and no
    // hallway to speak of. Never the boss's hall, and not in the first dungeon. (The dice for it
    // are thrown only where the map-maker mixes: a dungeon without the mix, and the first dungeon
    // with it, is rolled exactly as it always was.)
    // (THE CRYPT OPENS UP: by its floor, more rooms next door, shorter corridors, fewer that bend;
    // a cell block's corridors never bend, so that none comes into its back wall)
    // (THE PRISON'S FLOORS OPENED UP: most rooms next door, the rest a short hallway away, never a long one: game/open_rooms.ts)
    const pair = pairsHere && role !== 'boss' && rng.chance(openNow ? OPEN_ROOMS.pair : cryptK > 0 ? openBy('pair') : PAIR_SHARE) && !plainHere;
    const gap = pair
      ? PAIR_GAP
      : openNow
        ? rng.int(ROOM_GAP, OPEN_ROOMS.gapMax)
        : cryptK > 0
        ? rng.chance(openBy('long'))
          ? rng.int(9, 13)
          : rng.int(ROOM_GAP, openBy('gapMax'))
        : rng.chance(LONG_CORRIDOR)
          ? rng.int(9, 13)
          : rng.int(ROOM_GAP, 8);
    const elbow = !yardHall && !pair && !blockHere && rng.chance(openNow ? OPEN_ROOMS.elbow : cryptK > 0 ? openBy('elbow') : ELBOW_SHARE);
    let x: number;
    let y: number;
    if (SIDE_DX[side] !== 0) {
      x = side === 0 ? from.x1 + 1 + gap : from.x0 - gap - size.w;
      // (rows shared: three, room for a door; next door, all but two of the shorter side)
      const need = pair ? Math.max(3, Math.min(from.h, size.h) - 2) : 3;
      if (elbow) {
        const past = rng.int(-2, 5); // how far beyond the end of the wall (negative = a slight overlap)
        y = rng.chance(0.5) ? from.y1 + 1 + past : from.y0 - past - size.h;
      } else y = rng.int(from.y0 - size.h + need, from.y1 - need + 1);
    } else {
      y = side === 1 ? from.y1 + 1 + gap : from.y0 - gap - size.h;
      const need = pair ? Math.max(3, Math.min(from.w, size.w) - 2) : 3;
      if (elbow) {
        const past = rng.int(-2, 5);
        x = rng.chance(0.5) ? from.x1 + 1 + past : from.x0 - past - size.w;
      } else x = rng.int(from.x0 - size.w + need, from.x1 - need + 1);
    }
    const cand = makeRoom(rooms.length, x, y, size.w, size.h, role, path);
    if (Math.max(bx1, cand.x1) - Math.min(bx0, cand.x0) + 1 > span) continue;
    if (Math.max(by1, cand.y1) - Math.min(by0, cand.y0) + 1 > span) continue;
    if (rooms.some(r => gapBetween(cand, r) < (pair && r === from ? PAIR_GAP : ROOM_GAP))) continue;
    if (corridors.some(c => c.legs.some(leg => near(leg, cand, CLEAR)))) continue;
    if (reserved.length && nearReserved(cand, 2)) continue;
    rooms.push(cand);
    const legs = planCorridor(rng, rooms, corridors, from, cand);
    // (next door there is one way to join them, straight across the three tiles: no other will do)
    // (THE HEADSMAN'S YARD: its hall come into straight, by its far wall along x, and by no other)
    if (!legs || (pair && legs.length !== 1) || (yardHall && legs.length !== 1)) {
      rooms.pop();
      continue;
    }
    // (THE CRYPT OPENS UP: from its third floor, some of the rooms set down next door are joined by
    // a breach, the rock between them knocked out along all but a tile at either end of the side
    // they share; where that would come too near anything else, by the door's way after all)
    // (THE PRISON'S FLOORS OPENED UP: most of them, on every one of its floors: game/open_rooms.ts)
    const breachShare = openNow ? OPEN_ROOMS.breach : cryptK > 0 ? openBy('breach') : 0;
    if (pair && cryptK > 0 && breachShare > 0 && !blockHere && (role === 'path' || role === 'side') && rng.chance(breachShare)) {
      const leg = legs[0];
      const wide: Leg = leg.horiz
        ? { ...leg, y0: Math.max(from.y0, cand.y0) + 1, y1: Math.min(from.y1, cand.y1) - 1 }
        : { ...leg, x0: Math.max(from.x0, cand.x0) + 1, x1: Math.min(from.x1, cand.x1) - 1 };
      wide.lane = leg.horiz ? (wide.y0 + wide.y1) >> 1 : (wide.x0 + wide.x1) >> 1;
      const across = leg.horiz ? wide.y1 - wide.y0 + 1 : wide.x1 - wide.x0 + 1;
      if (across >= 5 && legAllowed(wide, rooms, corridors)) {
        corridors.push({ a: from.id, b: cand.id, legs: [wide], breach: true });
        return side;
      }
    }
    corridors.push(pair ? { a: from.id, b: cand.id, legs, pair: true } : { a: from.id, b: cand.id, legs });
    return side;
  }
  return -1;
}

/**
 * Grow one side branch from the first of `hosts` (rooms on the main path) that has space for it:
 * sometimes one room to cross first, then the reward room. Returns false if no host has space.
 */
function growBranch(rng: RNG, rooms: RoomPlan[], corridors: Corridor[], hosts: readonly number[], reward: Role, used: Set<number>): boolean {
  // (COMBO: every branch has a room to cross before its reward, further off the way; not a die thrown for it)
  const twoRooms = kindHere === 'combo' ? true : rng.chance(TWO_ROOM_BRANCH);
  const crossSize = freshSize(rng, rng.chance(0.5) ? 'small' : 'medium', used);
  // A guardian needs room to fight in; a vault is a small room.
  const rewardSize = freshSize(rng, reward === 'lair' ? 'lair' : 'small', used, reward !== 'vault');
  for (const host of hosts) {
    const roomMark = rooms.length;
    const corridorMark = corridors.length;
    let from = rooms[host];
    let heading = -1;
    if (twoRooms) {
      heading = grow(rng, rooms, corridors, from, crossSize, 'side', -1, -1);
      if (heading < 0) continue;
      from = rooms[rooms.length - 1];
      from.base = crossSize.base;
    }
    if (grow(rng, rooms, corridors, from, rewardSize, reward, -1, heading) >= 0) {
      rooms[rooms.length - 1].base = rewardSize.base;
      return true;
    }
    // No space for the reward room: take the first room back out and try the next host.
    rooms.length = roomMark;
    corridors.length = corridorMark;
  }
  return false;
}

interface Plan {
  rooms: RoomPlan[];
  corridors: Corridor[];
  /** Rooms 0..pathLen-1 are the main path, in walking order. */
  pathLen: number;
  /** THE MIX: the room of the main path whose way in a gate bars, and the nook its lever stands in (-1: the level has none). */
  gated: number;
  nook: number;
  /** COMBO: how many ways round it has (each a loop the hero can walk round). */
  loops: number;
  /** (THE CELL ROW) Its rooms and the two ways in and out of it: planRow. */
  row?: RowPlan;
  /** (FLOORS 3 AND 5 LONGER, floor 3) THE STOKER'S WAY: its last room (the arena's hallway comes out of it) and the way out of it. */
  stoker?: StokerWay;
  /** (FLOOR 4 LONGER) THE DIGGERS' BREACH: its host room, and the ground of its drift's first leg (kept clear: it moves as the plan settles). */
  breach?: BreachPlan;
}

/** (FLOOR 4 LONGER) THE DIGGERS' BREACH as planned: the host room (a room of the main way), and its drift's ground among `reserved`. */
interface BreachPlan {
  host: number;
  drift: Rect;
}

/** THE CELL ROW as planned: its rooms by id, its cells (hall A's four, then hall B's), the ways from courtyard 1 and to courtyard 5 (by their place among the corridors). */
interface RowPlan {
  hallA: number;
  guard: number;
  hallB: number;
  turnkey: number;
  cells: number[];
  doorWay: number;
  gateWay: number;
  court1: number;
  court5: number;
}

/**
 * THE CELL ROW (game/cell_row_way.ts; the plan's 1c): along the north side of the first row of courtyards, `front` tiles of rock
 * back from their back walls (the line `Y0`): hall A, the guard room, hall B and the turnkey's room in one line along x, three tiles
 * of rock between each two, joined by ways three wide at the halls' back three rows; four cells off each hall's back wall, 4 across
 * and 3 deep (the deep cell 4), three tiles of rock between cell and hall and between two cells, each come into by a way a tile
 * wide whose door stands at the hall's end; the row's door, a way 3 wide and 4 long from courtyard 1's back wall into hall A near
 * its west end; his gate, a way 3 wide and 4 long from his room's front wall down into courtyard 5's back wall, over its middle.
 * The guard room takes the length (9 to 16) that brings his gate over the fifth's middle and the row's door into the first; his
 * gate may stand two tiles off that middle and anywhere along his room's front wall. Null where nothing fits (the floor is laid again).
 */
function planRow(rng: RNG, rooms: RoomPlan[], corridors: Corridor[], court1: RoomPlan, court5: RoomPlan, Y0: number): RowPlan | null {
  const fill = fillRow(() => rng.next());
  const hallY0 = Y0 - ROW.front - ROW.hallDeep;
  const bigY0 = Y0 - ROW.front - ROW.guardDeep;
  const mid5 = court5.x0 + (court5.w >> 1);
  let best: { g: number; tkx0: number; L: number; d: number } | null = null;
  let bestScore = Infinity;
  for (let go = -2; go <= 2; go++) {
    const g = mid5 - 1 + go;
    if (g < court5.x0 + 2 || g + 2 > court5.x1 - 2) continue;
    for (let tko = 1; tko <= ROW.tkW - 4; tko++) {
      const tkx0 = g - tko;
      const hBx0 = tkx0 - ROW.rock - ROW.hallLen;
      for (let L = ROW.guardLen[0]; L <= ROW.guardLen[1]; L++) {
        const hAx0 = hBx0 - ROW.rock - L - ROW.rock - ROW.hallLen;
        // (the row's door: in hall A's first stretch, before its second cell; two tiles of wall at least either side in courtyard 1's)
        const lo = Math.max(hAx0 + 1, court1.x0 + 2);
        const hi = Math.min(hAx0 + 6, court1.x1 - 4);
        if (lo > hi) continue;
        const score = Math.abs(go) * 2 + Math.abs(tko - 4) + Math.abs(L - 12) * 0.5 + (lo - hAx0 - 1) * 0.4;
        if (score < bestScore) {
          bestScore = score;
          best = { g, tkx0, L, d: lo };
        }
      }
    }
  }
  if (!best) return null;
  const { g, tkx0, L, d } = best;
  const hBx0 = tkx0 - ROW.rock - ROW.hallLen;
  const gx0 = hBx0 - ROW.rock - L;
  const hAx0 = gx0 - ROW.rock - ROW.hallLen;
  const add = (x: number, y: number, w: number, h: number, part: RowPart): RoomPlan => {
    const r = makeRoom(rooms.length, x, y, w, h, 'row', -1);
    r.row = part;
    rooms.push(r);
    return r;
  };
  const hallA = add(hAx0, hallY0, ROW.hallLen, ROW.hallDeep, 'hallA');
  const guard = add(gx0, bigY0, L, ROW.guardDeep, 'guard');
  const hallB = add(hBx0, hallY0, ROW.hallLen, ROW.hallDeep, 'hallB');
  const tk = add(tkx0, bigY0, ROW.tkW, ROW.tkDeep, 'turnkey');
  const leg = (x0: number, y0: number, x1: number, y1: number, horiz: boolean, a: number, b: number): Leg => ({ x0, y0, x1, y1, horiz, lane: horiz ? (y0 + y1) >> 1 : (x0 + x1) >> 1, roomA: a, roomB: b });
  const join = (a: RoomPlan, b: RoomPlan): void => {
    corridors.push({ a: a.id, b: b.id, legs: [leg(a.x1 + 1, hallY0, b.x0 - 1, hallY0 + 2, true, a.id, b.id)] });
  };
  join(hallA, guard);
  join(guard, hallB);
  join(hallB, tk);
  const cells: number[] = [];
  [hallA, hallB].forEach((H, h) => {
    (h === 0 ? fill.a : fill.b).forEach((f, k) => {
      const deep = f.what === 'irons' && f.n === 4 ? ROW.deepCell : ROW.cellDeep;
      const x = H.x0 + 1 + k * (ROW.cellW + ROW.rock);
      const c = add(x, hallY0 - ROW.rock - deep, ROW.cellW, deep, 'cell');
      c.fill = f;
      cells.push(c.id);
      corridors.push({ a: H.id, b: c.id, legs: [leg(x + 1, c.y1 + 1, x + 1, hallY0 - 1, false, H.id, c.id)] });
    });
  });
  const doorWay = corridors.length;
  corridors.push({ a: court1.id, b: hallA.id, legs: [leg(d, Y0 - ROW.front, d + 2, Y0 - 1, false, court1.id, hallA.id)] });
  const gateWay = corridors.length;
  corridors.push({ a: tk.id, b: court5.id, legs: [leg(g, Y0 - ROW.front, g + 2, Y0 - 1, false, tk.id, court5.id)] });
  return { hallA: hallA.id, guard: guard.id, hallB: hallB.id, turnkey: tk.id, cells, doorWay, gateWay, court1: court1.id, court5: court5.id };
}

/** (FLOORS 3 AND 5 LONGER, floor 3) THE STOKER'S WAY: its last room, and the way (a step along x or y) its arena lies from it. */
export interface StokerWay {
  end: number;
  dx: number;
  dy: number;
}

/**
 * (FLOORS 3 AND 5 LONGER, floor 3) THE GROUND THE STOKER'S ARENA NEEDS (game/furnace_arena.ts tryArena), out of room `r` through its
 * wall on side `side` (0 +x, 1 +y, 2 -x, 3 -y): its hallway, the arena, their walls and a tile of nothing round them, wherever along
 * that wall its way out is cut.
 */
function arenaGround(r: RoomPlan, side: number): Rect {
  const deep = ARENA.hall + ARENA.side + 3;
  const wide = (ARENA.side >> 1) + 2;
  if (side === 0) return { x0: r.x1 + 2, x1: r.x1 + 1 + deep, y0: r.y0 - wide, y1: r.y1 + wide };
  if (side === 2) return { x0: r.x0 - 1 - deep, x1: r.x0 - 2, y0: r.y0 - wide, y1: r.y1 + wide };
  if (side === 1) return { x0: r.x0 - wide, x1: r.x1 + wide, y0: r.y1 + 2, y1: r.y1 + 1 + deep };
  return { x0: r.x0 - wide, x1: r.x1 + wide, y0: r.y0 - 1 - deep, y1: r.y0 - 2 };
}

/**
 * (FLOORS 3 AND 5 LONGER, floor 3) THE STOKER'S WAY: off a room of the main way's middle, PRISON.stoker.rooms rooms one after another,
 * and beyond the last the ground its arena needs, kept clear (`reserved`) out through a wall the way into that room does not come by
 * (a back wall first, where the arena's furnace is seen). Null if no room of the main way has space for it.
 */
function growStokerWay(rng: RNG, rooms: RoomPlan[], corridors: Corridor[], pathLen: number, used: Set<number>): StokerWay | null {
  const hosts: number[] = [];
  for (let i = 2; i <= pathLen - 3; i++) hosts.push(i);
  const span = spanMax() - 2 * EDGE;
  for (const host of rng.shuffle(hosts)) {
    const roomMark = rooms.length;
    const corridorMark = corridors.length;
    let from = rooms[host];
    let heading = -1;
    let ok = true;
    for (let k = 0; k < (openNow ? OPEN_ROOMS.stoker : PRISON.stoker.rooms) && ok; k++) {
      const size = freshSize(rng, rng.chance(0.5) ? 'small' : 'medium', used);
      heading = grow(rng, rooms, corridors, from, size, 'side', -1, heading);
      if (heading < 0) ok = false;
      else {
        from = rooms[rooms.length - 1];
        from.base = size.base;
        from.stoker = true;
      }
    }
    if (ok) {
      const last = from;
      const wayIn = corridors[corridors.length - 1];
      for (const side of [2, 3, heading, 0, 1]) {
        const g = arenaGround(last, side);
        if (wayIn.legs.some((leg) => near(leg, g, 2))) continue;
        if (rooms.some((r) => r !== last && gapBetween(g, r) < 2) || corridors.some((c) => c.legs.some((leg) => near(leg, g, 2)))) continue;
        let bx0 = g.x0;
        let by0 = g.y0;
        let bx1 = g.x1;
        let by1 = g.y1;
        for (const r of rooms) {
          bx0 = Math.min(bx0, r.x0);
          by0 = Math.min(by0, r.y0);
          bx1 = Math.max(bx1, r.x1);
          by1 = Math.max(by1, r.y1);
        }
        if (bx1 - bx0 + 1 > span || by1 - by0 + 1 > span) continue;
        reserved.push(g);
        return { end: last.id, dx: SIDE_DX[side], dy: SIDE_DY[side] };
      }
    }
    rooms.length = roomMark;
    corridors.length = corridorMark;
  }
  return null;
}

/**
 * COMBO: A WAY ROUND. Off room i of the main path (never the start nor the boss's hall), a room set down as a branch's first is,
 * and from it a way to room i + 2, i + 3 or i + 4 of the path (never the boss's hall), laid as any corridor is, clear of every other
 * room and corridor; where none can be, a second room on from the first and a way from that. `skip(i, j)`: a span not to be
 * gone round (the gate's). True if one was laid. (Tried again, with rooms of other sizes, where one is not laid at first.)
 */
/**
 * (FLOOR 4 LONGER) THE DIGGERS' BREACH'S GROUND (game/diggers_breach_way.ts breachGround), kept clear: in the north wall of a room of the
 * main way between OSSUARY.breach.from and .to of the way along it (never the boss's hall or the room before it), its middle three
 * tiles or more from the wall's ends, nearest the wall's middle first, where its drift, pass-by and gallery find nothing near them, and
 * the map stays within its span. Null if no room of the main way has room for it.
 */
function growBreach(rng: RNG, rooms: RoomPlan[], corridors: Corridor[], pathLen: number): BreachPlan | null {
  const hosts: number[] = [];
  const last = pathLen - 1;
  for (let i = Math.max(2, Math.ceil(OSSUARY.breach.from * last)); i <= Math.min(pathLen - 3, Math.floor(OSSUARY.breach.to * last)); i++) hosts.push(i);
  const span = spanMax() - 2 * EDGE;
  for (const host of rng.shuffle(hosts)) {
    const r = rooms[host];
    if (r.w < 9) continue;
    const xs: number[] = [];
    for (let x = r.x0 + 2; x <= r.x1 - 4; x++) xs.push(x);
    const mid = r.x0 + ((r.w - 3) >> 1);
    xs.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid));
    for (const bx of xs) {
      const ground = breachGround(bx, r.y0);
      let ok = true;
      for (const g of ground) {
        if (rooms.some((o) => (o === r ? g !== ground[0] && gapBetween(g, o) < 2 : gapBetween(g, o) < 3))) ok = false;
        else if (corridors.some((c) => c.legs.some((leg) => near(leg, g, 3)))) ok = false;
        if (!ok) break;
      }
      if (!ok) continue;
      let bx0 = Infinity;
      let by0 = Infinity;
      let bx1 = -Infinity;
      let by1 = -Infinity;
      for (const q of [...rooms, ...reserved, ...ground]) {
        bx0 = Math.min(bx0, q.x0);
        by0 = Math.min(by0, q.y0);
        bx1 = Math.max(bx1, q.x1);
        by1 = Math.max(by1, q.y1);
      }
      if (bx1 - bx0 + 1 > span || by1 - by0 + 1 > span) continue;
      reserved.push(...ground);
      return { host: r.id, drift: ground[0] };
    }
  }
  return null;
}

function growLoop(rng: RNG, rooms: RoomPlan[], corridors: Corridor[], pathLen: number, used: Set<number>, skip: (i: number, j: number) => boolean, maxLen = Infinity): boolean {
  const starts: number[] = [];
  for (let i = 1; i <= pathLen - 4; i++) starts.push(i);
  for (const i of rng.shuffle(starts)) {
    const roomMark = rooms.length;
    const corridorMark = corridors.length;
    let from = rooms[i];
    let heading = -1;
    for (let n = 0; n < 2; n++) {
      const size = freshSize(rng, rng.chance(0.5) ? 'small' : 'medium', used);
      heading = grow(rng, rooms, corridors, from, size, 'side', -1, heading);
      if (heading < 0) break;
      from = rooms[rooms.length - 1];
      from.base = size.base;
      for (const j of [i + 2, i + 3, i + 4]) {
        if (j >= pathLen - 1 || skip(i, j)) continue;
        const legs = planCorridor(rng, rooms, corridors, from, rooms[j]);
        if (!legs) continue;
        // (THE PRISON'S FLOORS OPENED UP: a short way round first: `maxLen` tiles of hallway at the most)
        if (hallLength({ a: from.id, b: rooms[j].id, legs }) > maxLen) continue;
        corridors.push({ a: from.id, b: rooms[j].id, legs });
        return true;
      }
    }
    rooms.length = roomMark;
    corridors.length = corridorMark;
  }
  return false;
}

/** A hallway's length: the tiles along its legs. */
function hallLength(c: Corridor): number {
  return c.legs.reduce((n, leg) => n + (leg.horiz ? leg.x1 - leg.x0 + 1 : leg.y1 - leg.y0 + 1), 0);
}

/**
 * (THE PRISON'S FLOORS OPENED UP, OPEN_ROOMS.wing) A WING'S REWARD: the way round just grown lost its long closing hallway, and its
 * rooms are a wing off the main way, a dead end: a treasure room (a vault, as a branch's is) set beside the wing's last room, else
 * beside its first; where neither has room for it, the wing's last room is the treasure room itself. Its dice its own (from where the
 * wing lies), so that no die of the floor's plan falls otherwise for it.
 */
function wingReward(wing: RoomPlan[], rooms: RoomPlan[], corridors: Corridor[], used: ReadonlySet<number>, depth: number): void {
  const last = wing[wing.length - 1];
  const rng = new RNG(((last.x0 * 73856093) ^ (last.y0 * 19349663) ^ (depth * 83492791) ^ 0x5bd1e995) >>> 0);
  // (its size kept out of the floor's list of sizes taken, `used`, so that no later room's size is thrown again for it)
  const size = freshSize(rng, 'small', new Set(used), false);
  for (const from of [...wing].reverse()) {
    if (grow(rng, rooms, corridors, from, size, 'vault', -1, -1) >= 0) {
      rooms[rooms.length - 1].base = size.base;
      return;
    }
  }
  last.role = 'vault';
}

/**
 * OPEN: THE GREAT HALL. His words of 31 Oct, of the forest, “just a big rectangle. And, you know, somewhere is the start and
 * somewhere is the end. And you just explore this giant area ... for the most part, it's almost completely open”: on an open
 * floor of the Crypt, the middle of the floor is rooms laid in a grid (`OPEN_HALL.cols` by `rows`, each a great room), the rock
 * between two neighbours knocked out along all but a tile at either end of the side they share (a breach), so that the grid is
 * one great space, the stubs of rock left at the corners where four meet standing in it as piers; now and then (`wall`) the rock
 * between two is left standing, a wall to go round. He comes in from an antechamber off one end of it (the start, one way out),
 * and the boss's hall is off the other (one way in, its gate). The rooms of the grid are the main path in the order a walk
 * snakes through them; its branches, vaults and lairs, hang off its outside.
 */
export const OPEN_HALL = { cols: 4, rows: 3, gap: 3, wall: 0.18, room: [12, 15] as const, row: [10, 13] as const, base: 90 };

function planOpen(rng: RNG, depth: number, used: Set<number>): Plan | null {
  // (FLOOR 2 AS THE PRISON'S GROUNDS: bigger rooms, courtyards; six tiles of cell block between two; the gaoler's room small)
  const GR = groundsNow;
  // (THE CELL ROW: five courtyards across)
  const C = rowNow ? ROW.cols : OPEN_HALL.cols;
  const R = OPEN_HALL.rows;
  const G = GR ? GROUNDS_HALL.gap : OPEN_HALL.gap;
  const cw = Array.from({ length: C }, () => (GR ? rng.int(GROUNDS_HALL.room[0], GROUNDS_HALL.room[1]) : rng.int(OPEN_HALL.room[0], OPEN_HALL.room[1])));
  const rh = Array.from({ length: R }, () => (GR ? rng.int(GROUNDS_HALL.row[0], GROUNDS_HALL.row[1]) : rng.int(OPEN_HALL.row[0], OPEN_HALL.row[1])));
  const rooms: RoomPlan[] = [];
  const corridors: Corridor[] = [];
  // (the antechamber he comes in by, west of the grid, its middle row on one of the grid's rows)
  const first = freshSize(rng, 'medium', used, false);
  if (GR) {
    first.w = GROUNDS_HALL.gaol;
    first.h = GROUNDS_HALL.gaol;
  }
  rooms.push(makeRoom(0, 0, 0, first.w, first.h, 'start', 0));
  rooms[0].base = first.base;
  const enterRoll = rng.int(0, R - 1);
  // (THE CELL ROW: he comes in on the first row, always, so that the walk ends at the far corner, where the yard grows off)
  const enter = rowNow ? 0 : enterRoll;
  // (THE GROUNDS: the gaoler's house between his room and the grid, a block like the others)
  const gx0 = GR ? first.w + GROUNDS_HALL.gap : first.w + rng.int(ROOM_GAP + 1, 7);
  let rowY = 0;
  const rowAt: number[] = [];
  for (let r = 0; r < R; r++) {
    rowAt.push(rowY);
    rowY += rh[r] + G;
  }
  // (the grid set so that the antechamber's rows overlap its row `enter`)
  const gy0 = -rowAt[enter] + Math.floor((first.h - rh[enter]) / 2);
  const colAt: number[] = [];
  let colX = gx0;
  for (let c = 0; c < C; c++) {
    colAt.push(colX);
    colX += cw[c] + G;
  }
  // (the walk through it: along the row he comes in on and snaking through the others, so that the main path takes in every room)
  const order: [number, number][] = [];
  const rowsInOrder = [enter, ...Array.from({ length: R }, (_, r) => r).filter((r) => r !== enter)];
  rowsInOrder.forEach((r, k) => {
    for (let c = 0; c < C; c++) order.push([k % 2 === 0 ? c : C - 1 - c, r]);
  });
  const idOf = new Map<string, number>();
  for (const [c, r] of order) {
    const id = rooms.length;
    const room = makeRoom(id, colAt[c], gy0 + rowAt[r], cw[c], rh[r], 'path', id);
    // (its packs those of a middling room, as the Crypt's grown rooms keep theirs: so the floor holds about as many as it did)
    room.base = OPEN_HALL.base;
    if (GR) room.court = true;
    rooms.push(room);
    idOf.set(`${c},${r}`, id);
  }
  // (the way in, from the antechamber to the grid's first room)
  // (THE GROUNDS: straight through the gaoler's house, three wide, from his room's middle row out into the first courtyard)
  const lane0 = Math.floor(first.h / 2);
  const into = GR ? [{ x0: first.w, x1: gx0 - 1, y0: lane0 - 1, y1: lane0 + 1, horiz: true, lane: lane0, roomA: 0, roomB: 1 }] : planCorridor(rng, rooms, corridors, rooms[0], rooms[1]);
  if (!into) return null;
  corridors.push({ a: 0, b: 1, legs: into });
  // (the breaches: every pair of neighbours, but now and then a wall left standing, so long as the grid stays one)
  const joins: [number, number, boolean][] = [];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (c + 1 < C) joins.push([idOf.get(`${c},${r}`)!, idOf.get(`${c + 1},${r}`)!, true]);
    if (r + 1 < R) joins.push([idOf.get(`${c},${r}`)!, idOf.get(`${c},${r + 1}`)!, false]);
  }
  const parent = new Map<number, number>();
  const root = (a: number): number => {
    while (parent.has(a)) a = parent.get(a)!;
    return a;
  };
  const walls: [number, number, boolean][] = [];
  // (THE GROUNDS: a way three wide through the block between two neighbours, near the middle of the side they share: between every
  // two that follow one another on the walk, and most of the rest; now and then (`wall`) a block to go round, so long as the grid stays one)
  if (GR) {
    const onWalk = new Set<string>();
    for (let k = 0; k + 1 < order.length; k++) {
      const a = idOf.get(`${order[k][0]},${order[k][1]}`)!;
      const b = idOf.get(`${order[k + 1][0]},${order[k + 1][1]}`)!;
      onWalk.add(`${Math.min(a, b)},${Math.max(a, b)}`);
    }
    const walked = (j: [number, number, boolean]): boolean => onWalk.has(`${Math.min(j[0], j[1])},${Math.max(j[0], j[1])}`);
    const list = rng.shuffle(joins);
    for (const j of [...list.filter(walked), ...list.filter((q) => !walked(q))]) {
      const [a, b, alongX] = j;
      const ra = root(a);
      const rb = root(b);
      if (ra === rb && !walked(j) && rng.chance(GROUNDS_HALL.wall)) continue;
      if (ra !== rb) parent.set(ra, rb);
      const A = rooms[a];
      const B = rooms[b];
      const lo = alongX ? Math.max(A.y0, B.y0) : Math.max(A.x0, B.x0);
      const hi = alongX ? Math.min(A.y1, B.y1) : Math.min(A.x1, B.x1);
      const mid = Math.max(lo + 2, Math.min(hi - 2, ((lo + hi) >> 1) + rng.int(-2, 2)));
      const leg: Leg = alongX
        ? { x0: Math.min(A.x1, B.x1) + 1, x1: Math.max(A.x0, B.x0) - 1, y0: mid - 1, y1: mid + 1, horiz: true, lane: mid, roomA: a, roomB: b }
        : { x0: mid - 1, x1: mid + 1, y0: Math.min(A.y1, B.y1) + 1, y1: Math.max(A.y0, B.y0) - 1, horiz: false, lane: mid, roomA: a, roomB: b };
      corridors.push({ a, b, legs: [leg] });
    }
  }
  for (const j of GR ? [] : rng.shuffle(joins)) {
    const [a, b] = j;
    const ra = root(a);
    const rb = root(b);
    if (ra === rb && rng.chance(OPEN_HALL.wall)) {
      walls.push(j);
      continue;
    }
    if (ra !== rb) parent.set(ra, rb);
    const A = rooms[a];
    const B = rooms[b];
    const alongX = j[2];
    const leg: Leg = alongX
      ? { x0: Math.min(A.x1, B.x1) + 1, x1: Math.max(A.x0, B.x0) - 1, y0: Math.max(A.y0, B.y0) + 1, y1: Math.min(A.y1, B.y1) - 1, horiz: true, lane: 0, roomA: a, roomB: b }
      : { x0: Math.max(A.x0, B.x0) + 1, x1: Math.min(A.x1, B.x1) - 1, y0: Math.min(A.y1, B.y1) + 1, y1: Math.max(A.y0, B.y0) - 1, horiz: false, lane: 0, roomA: a, roomB: b };
    leg.lane = leg.horiz ? (leg.y0 + leg.y1) >> 1 : (leg.x0 + leg.x1) >> 1;
    corridors.push({ a, b, legs: [leg], pair: true, breach: true });
  }
  void walls;
  // (the boss's hall off the far end: grown off the last room of the walk, away from the grid)
  const last = rooms[rooms.length - 1];
  const hall = freshSize(rng, 'hall', used);
  const pathLen = rooms.length + 1;
  if (grow(rng, rooms, corridors, last, hall, 'boss', pathLen - 1, -1) < 0) return null;
  rooms[rooms.length - 1].base = hall.base;
  // (THE CELL ROW: grown after the grid and the yard, before the branches; its branches four, on the west and south sides only)
  if (rowNow) {
    const row = planRow(rng, rooms, corridors, rooms[idOf.get('0,0')!], rooms[idOf.get(`${C - 1},0`)!], gy0 + rowAt[0]);
    if (!row) return null;
    const span = SPAN_MAX - 2 * EDGE;
    const xs = rooms.map((r) => [r.x0, r.x1]).flat();
    const ys = rooms.map((r) => [r.y0, r.y1]).flat();
    if (Math.max(...xs) - Math.min(...xs) + 1 > span || Math.max(...ys) - Math.min(...ys) + 1 > span) return null;
    try {
      // (the vault off the south side of the last row, off the third courtyard from the walk's end: met in the floor's last third)
      sidesNow = [1];
      if (!growBranch(rng, rooms, corridors, [idOf.get(`${C - 3},${R - 1}`)!], 'vault', used)) return null;
      sidesNow = [1, 2];
      const hosts: number[] = [];
      for (let r = 1; r < R; r++) hosts.push(idOf.get(`0,${r}`)!);
      for (let c = 1; c < C - 1; c++) hosts.push(idOf.get(`${c},${R - 1}`)!);
      for (const reward of ['lair', 'lair', 'side'] as Role[]) if (!growBranch(rng, rooms, corridors, rng.shuffle(hosts.slice()), reward, used)) return null;
    } finally {
      sidesNow = null;
    }
    return { rooms, corridors, pathLen, gated: -1, nook: -1, loops: -1, row };
  }
  // (its branches off the grid's outside rooms)
  const want = branchCount(depth);
  const later: Role[] = ['lair'];
  while (later.length < want - 1) later.push(rng.chance(0.5) ? 'vault' : 'lair');
  const rewards: Role[] = ['vault', ...rng.shuffle(later)];
  const hosts: number[] = [];
  for (let id = 1; id < pathLen - 1; id++) hosts.push(id);
  for (const reward of rewards) if (!growBranch(rng, rooms, corridors, rng.shuffle(hosts), reward, used)) return null;
  return { rooms, corridors, pathLen, gated: -1, nook: -1, loops: -1 };
}

/** Steps 1a-1c: the whole level as rectangles, on a grid with no edges (coordinates may be negative). */
function planLevel(rng: RNG, depth: number): Plan | null {
  // (THE PRISON'S FLOORS OPENED UP: game/open_rooms.ts; off, not a die more is thrown)
  openNow = openRooms(depth) && cryptLayoutFloor(depth) > 0;
  // (THE MIX: two rooms next door from the second dungeon on; in the first, not a die is thrown for it; THE PRISON'S FLOORS OPENED
  // UP: on the first too, its rooms next door and breached)
  pairsHere = (MIX.on && MIX.pairs && depth >= MIX_FROM) || openNow;
  // (THE CRYPT: its floor, while its layout is on; 0 otherwise, and not a die is thrown for it)
  cryptK = cryptLayoutFloor(depth);
  kindHere = levelKindOf(depth);
  squareStart = WAYS.on && depth === 1;
  yardHere = yardOn(depth);
  groundsNow = kindHere === 'open' && groundsHere(depth);
  rowNow = groundsNow && cellRowHere(depth);
  // (FLOORS 3 AND 5 LONGER: game/longer_floors.ts PRISON; off, not a die more is thrown)
  prisonLonger = longerPrison(depth) && kindHere !== 'open';
  // (FLOOR 4 LONGER, WITH THE DIGGERS' BREACH: game/longer_floors.ts OSSUARY; off, not a die more is thrown)
  ossuaryLonger = longerOssuary(depth) && kindHere !== 'open';
  reserved = [];
  const pathLen = pathRoomCount(depth);
  // (FLOORS 3 AND 5 LONGER, floor 5: the main way's rooms as they are today, the temple's rooms more coming after the door; the
  // floor's own branches, its gate and lever, its elite rooms laid along today's stretch of it, up to the room the door opens into)
  const templeMore = prisonLonger && depth === 5 ? templeRooms(depth) : 0;
  const pathToday = pathLen - templeMore;
  const used = new Set<number>();
  // (THE PRISON'S FLOORS OPENED UP: its plain rooms, OPEN_ROOMS.plain of them, spread along today's stretch of the main way: so that
  // the lever's gate and the room that locks have rooms to be in, most of the others being next door or breached)
  plainAt = new Set<number>();
  if (openNow && MIX.on && MIX.levers && DOORS.on && depth >= MIX_FROM) {
    const span = pathToday - 4;
    for (let k = 0; k < OPEN_ROOMS.plain && span > 0; k++) plainAt.add(2 + Math.floor(((k + 0.5) * span) / OPEN_ROOMS.plain));
  }
  // (OPEN: the great hall, a map-maker of its own)
  if (kindHere === 'open') return planOpen(rng, depth, used);
  const rooms: RoomPlan[] = [];
  const corridors: Corridor[] = [];

  // The main path.
  const classes = pathSizeClasses(rng, pathLen);
  const first = freshSize(rng, classes[0], used);
  rooms.push(makeRoom(0, 0, 0, first.w, first.h, 'start', 0));
  rooms[0].base = first.base;
  let heading = -1;
  for (let i = 1; i < pathLen; i++) {
    const size = freshSize(rng, classes[i], used);
    heading = grow(rng, rooms, corridors, rooms[i - 1], size, i === pathLen - 1 ? 'boss' : 'path', i, heading);
    if (heading < 0) return null;
    if (size.block) rooms[i].block = true;
    rooms[i].base = size.base;
    if (plainAt.has(i)) rooms[i].plain = true;
  }
  // (FLOORS 3 AND 5 LONGER, floor 5: THE CULT'S TEMPLE, after the door: the room the door opens into, PRISON.temple.rooms rooms more
  // of the main way, and his hall)
  if (templeMore > 0) for (let i = pathToday - 2; i < pathLen; i++) rooms[i].temple = true;
  // (FLOORS 3 AND 5 LONGER, floor 3: THE STOKER'S WAY, before the side branches, so that it has its room)
  let stoker: StokerWay | undefined;
  if (prisonLonger && depth === 3) {
    const way = growStokerWay(rng, rooms, corridors, pathLen, used);
    if (!way) return null;
    stoker = way;
  }
  // (FLOOR 4 LONGER: THE DIGGERS' BREACH'S GROUND, before the side branches, so that it has its room)
  let breach: BreachPlan | undefined;
  if (ossuaryLonger) {
    const b = growBreach(rng, rooms, corridors, pathLen);
    if (!b) return null;
    breach = b;
  }

  // The side branches: one in each stretch of the path, never from the start room or the boss hall.
  // The first branch always ends in a vault, so the first side path a player tries pays off and a
  // guardian is never met in the opening rooms; of the rest, at least one ends in a guardian's lair.
  // (FLOOR 4 LONGER: its side branches more, so that more of it is off the way: game/longer_floors.ts OSSUARY)
  const want = branchCount(depth) + (kindHere === 'combo' ? COMBO.branches : 0) + (ossuaryLonger ? OSSUARY.branches : 0);
  const later: Role[] = ['lair'];
  while (later.length < want - 1) later.push(rng.chance(0.5) ? 'vault' : 'lair');
  const rewards: Role[] = ['vault', ...rng.shuffle(later)];
  const inner = pathToday - 2;
  for (let b = 0; b < want; b++) {
    const lo = 1 + Math.floor((b * inner) / want);
    const hi = Math.floor(((b + 1) * inner) / want);
    const hosts: number[] = [];
    for (let i = lo; i <= hi; i++) hosts.push(i);
    if (!growBranch(rng, rooms, corridors, rng.shuffle(hosts), rewards[b], used)) return null;
  }
  // (FLOORS 3 AND 5 LONGER, floor 5: THE TEMPLE'S SIDE WAYS, more than the floor's own, each off a room of the temple after the door
  // and before his hall, each to a vault)
  if (templeMore > 0) {
    for (let b = 0; b < PRISON.temple.sides; b++) {
      const hosts: number[] = [];
      for (let i = pathToday - 2; i < pathLen - 1; i++) hosts.push(i);
      if (!growBranch(rng, rooms, corridors, rng.shuffle(hosts), 'vault', used)) return null;
    }
  }
  // (LEVELS2, floor 1: THE SIDE CRYPT, one more way off the main path, to a tomb with a chest in it, off its second half: game/levels2.ts)
  if (levels2(depth) && depth === 1) {
    const hosts: number[] = [];
    for (let i = Math.ceil(pathLen / 2); i < pathLen - 1; i++) hosts.push(i);
    if (!growBranch(rng, rooms, corridors, rng.shuffle(hosts), 'vault', used)) return null;
    rooms[rooms.length - 1].crypt = true;
  }

  // THE MIX: A GATE ACROSS THE WAY, ITS LEVER NEARBY. One room k of the main path (never the first
  // after the start, never the boss's hall) has a gate in its way in; one more dead end is grown
  // from room k - 1, a short way to the NOOK, where the lever stands: so the lever is always
  // reached before the gate. The way from k - 1 to k must come into k by a doorway, for a gate
  // stands in one (a corridor straight across the screen has none), and not next door (the gate
  // would stand at the lever's elbow). Where no room has space for a nook, the dungeon has no
  // gate. (No dice for it in the first dungeons, nor where the map-maker does not mix.)
  let gated = -1;
  let nook = -1;
  if (MIX.on && MIX.levers && DOORS.on && depth >= MIX_FROM) {
    const ks: number[] = [];
    for (let k = 2; k <= pathToday - 2; k++) ks.push(k);
    const size = freshSize(rng, 'nook', used);
    for (const k of rng.shuffle(ks)) {
      const joint = corridors.find(c => (c.a === k - 1 && c.b === k) || (c.a === k && c.b === k - 1));
      if (!joint || joint.across || joint.pair || joint.breach) continue;
      // (FLOOR 4 LONGER: never the breach's room)
      if (breach && k === breach.host) continue;
      if (grow(rng, rooms, corridors, rooms[k - 1], size, 'nook', -1, -1) < 0) continue;
      gated = k;
      nook = rooms.length - 1;
      break;
    }
  }
  // COMBO: ITS WAYS ROUND, never round the gate (so that its lever is still wanted). Where one finds no room, the floor has one
  // fewer.
  let loops = 0;
  const wings: { close: Corridor; rooms: RoomPlan[] }[] = [];
  if (kindHere === 'combo') {
    const want = COMBO.loops;
    const skip = (i: number, j: number): boolean => gated > i && gated <= j;
    // (THE PRISON'S FLOORS OPENED UP: a way round by a short hallway where one can be laid, else as ever: OPEN_ROOMS.loopMax. And
    // NO LONG WAY ROUND (OPEN_ROOMS.wing): where the way round laid as ever closes by a hallway longer than loopMax, that hallway is
    // taken out once the plan's dice are all thrown (below); its rooms stay, a wing off the main way)
    let made = 0;
    for (let n = 0; n < want * 3 && made < want; n++) {
      if (openNow && growLoop(rng, rooms, corridors, pathLen, used, skip, OPEN_ROOMS.loopMax)) {
        made++;
        loops++;
      } else {
        const mark = rooms.length;
        if (!growLoop(rng, rooms, corridors, pathLen, used, skip)) continue;
        made++;
        const close = corridors[corridors.length - 1];
        if (openNow && OPEN_ROOMS.wing && hallLength(close) > OPEN_ROOMS.loopMax) wings.push({ close, rooms: rooms.slice(mark) });
        else loops++;
      }
    }
  }
  // THE CRYPT: A ROW OF CELLS along the back wall of each cell block, where they fit.
  for (const host of rooms.slice(0, pathLen)) if (cryptK > 0 && host.block) addCells(rng, rooms, corridors, host);
  // (FLOORS 3 AND 5 LONGER, floor 5: what hangs off the temple is the temple's, as game/lair_way.ts partsOf has it: in the order
  // they were grown, each branch's room from the room it was grown off)
  if (templeMore > 0) for (const c of corridors) if (rooms[c.a].temple && rooms[c.b].path < 0) rooms[c.b].temple = true;
  // (THE PRISON'S FLOORS OPENED UP, NO LONG WAY ROUND: each long way round's closing hallway taken out, its rooms a wing off the main
  // way, a dead end, and a treasure room set at the wing's end, so that going there pays off: wingReward. Here, after every die of
  // the plan is thrown, so that the rest of the floor is planned as it was)
  for (const wg of wings) {
    corridors.splice(corridors.indexOf(wg.close), 1);
    wingReward(wg.rooms, rooms, corridors, used, depth);
  }
  return { rooms, corridors, pathLen, gated, nook, loops, ...(stoker ? { stoker } : {}), ...(breach ? { breach } : {}) };
}

/**
 * THE CRYPT (CRYPT_LAYOUT): the row of cells along a cell block's back wall. Each cell is a small
 * room `CELL_ALONG` tiles across and 3 or 4 deep, three tiles of rock from the hall (as a room next
 * door is: its back wall needs them, render/walls.ts) and three from the next cell, come into by
 * a straight way three tiles wide across that rock, in which its door stands. The row is centred
 * along the wall, a tile at least from either end; a cell that would come too near any other room
 * or corridor is left out (the others stand), as is one that would make the map too big.
 */
function addCells(rng: RNG, rooms: RoomPlan[], corridors: Corridor[], host: RoomPlan): void {
  let bx0 = Infinity;
  let by0 = Infinity;
  let bx1 = -Infinity;
  let by1 = -Infinity;
  for (const r of rooms) {
    bx0 = Math.min(bx0, r.x0);
    by0 = Math.min(by0, r.y0);
    bx1 = Math.max(bx1, r.x1);
    by1 = Math.max(by1, r.y1);
  }
  for (const r of reserved) {
    bx0 = Math.min(bx0, r.x0);
    by0 = Math.min(by0, r.y0);
    bx1 = Math.max(bx1, r.x1);
    by1 = Math.max(by1, r.y1);
  }
  const span = spanMax() - 2 * EDGE;
  const alongX = blockBack(host.w, host.h) === 3;
  const len = alongX ? host.w : host.h;
  const count = Math.floor((len - 2 + 3) / CELL_PITCH);
  const first = (alongX ? host.x0 : host.y0) + ((len - (count * CELL_PITCH - 3)) >> 1);
  const deep = rng.int(3, 4);
  for (let k = 0; k < count; k++) {
    const a0 = first + k * CELL_PITCH;
    const cand = alongX
      ? makeRoom(rooms.length, a0, host.y0 - PAIR_GAP - deep, CELL_ALONG, deep, 'cell', -1)
      : makeRoom(rooms.length, host.x0 - PAIR_GAP - deep, a0, deep, CELL_ALONG, 'cell', -1);
    if (Math.max(bx1, cand.x1) - Math.min(bx0, cand.x0) + 1 > span) continue;
    if (Math.max(by1, cand.y1) - Math.min(by0, cand.y0) + 1 > span) continue;
    if (rooms.some(r => r !== host && gapBetween(cand, r) < (r.role === 'cell' ? PAIR_GAP : ROOM_GAP))) continue;
    if (corridors.some(c => c.legs.some(leg => near(leg, cand, CLEAR)))) continue;
    if (reserved.length && nearReserved(cand, 2)) continue;
    const lane = a0 + 1 + rng.int(0, 1);
    const leg: Leg = alongX
      ? { x0: lane - 1, x1: lane + 1, y0: cand.y1 + 1, y1: host.y0 - 1, horiz: false, lane, roomA: host.id, roomB: cand.id }
      : { x0: cand.x1 + 1, x1: host.x0 - 1, y0: lane - 1, y1: lane + 1, horiz: true, lane, roomA: host.id, roomB: cand.id };
    cand.cellAlongX = alongX;
    rooms.push(cand);
    if (!legAllowed(leg, rooms, corridors)) {
      rooms.pop();
      continue;
    }
    corridors.push({ a: host.id, b: cand.id, legs: [leg], pair: true });
  }
}

// ---------------------------------------------------------------------------------------------
// Step 2: carve tiles

/** Write rooms and corridors as floor. `corr` is set to 1 on corridor floor tiles. */
function carve(size: number, rooms: readonly RoomPlan[], corridors: readonly Corridor[], tiles: Uint8Array, corr: Uint8Array): void {
  tiles.fill(T_VOID);
  corr.fill(0);
  for (const c of corridors) {
    if (c.across) {
      // (a corridor straight across the screen: the tiles of its band, which its squares cover)
      const { s, t0, t1 } = c.across;
      for (const leg of c.legs) {
        for (let y = leg.y0; y <= leg.y1; y++) {
          for (let x = leg.x0; x <= leg.x1; x++) {
            if (Math.abs(x + y - s) > 2 || x - y < t0 || x - y > t1) continue;
            tiles[y * size + x] = T_FLOOR;
            corr[y * size + x] = 1;
          }
        }
      }
      continue;
    }
    for (const leg of c.legs) {
      for (let y = leg.y0; y <= leg.y1; y++) {
        for (let x = leg.x0; x <= leg.x1; x++) {
          tiles[y * size + x] = T_FLOOR;
          corr[y * size + x] = 1;
        }
      }
    }
  }
  for (const r of rooms) {
    for (let y = r.y0; y <= r.y1; y++) {
      for (let x = r.x0; x <= r.x1; x++) {
        tiles[y * size + x] = T_FLOOR;
        corr[y * size + x] = 0;
      }
    }
  }
}

/**
 * Variety: cut the corners off some rooms (a diagonal step of 1-3 tiles). A corner with a doorway
 * close by is left square so the door stays a full 3 tiles wide.
 */
function clipCorners(rng: RNG, size: number, rooms: readonly RoomPlan[], tiles: Uint8Array, corr: Uint8Array): Clip[] {
  const clips: Clip[] = [];
  for (const r of rooms) {
    const shortSide = Math.min(r.w, r.h);
    if (shortSide < 8 || !rng.chance(0.4)) continue;
    const clip = rng.int(1, shortSide >= 10 ? 3 : 2);
    // (THE WAYS, game/ways.ts, behind WAYS: the first floor's first room keeps its corners, for the
    // straight back wall its gate to town stands in; its dice are thrown all the same, and the rest
    // of the floor is laid as it would be)
    if (squareStart && r.id === 0) continue;
    // (FLOOR 2 AS THE PRISON'S GROUNDS: its courtyards, its cell blocks' passages and the gaoler's room keep theirs)
    if (groundsNow) continue;
    const corners = [
      { x: r.x0, y: r.y0, sx: 1, sy: 1 },
      { x: r.x1, y: r.y0, sx: -1, sy: 1 },
      { x: r.x0, y: r.y1, sx: 1, sy: -1 },
      { x: r.x1, y: r.y1, sx: -1, sy: -1 },
    ];
    for (const c of corners) {
      let doorNearby = false;
      const reach = clip + 1;
      for (let y = c.y - reach; y <= c.y + reach && !doorNearby; y++) {
        for (let x = c.x - reach; x <= c.x + reach; x++) {
          if (x >= 0 && y >= 0 && x < size && y < size && corr[y * size + x] === 1) {
            doorNearby = true;
            break;
          }
        }
      }
      if (doorNearby) continue;
      for (let dy = 0; dy < clip; dy++) {
        for (let dx = 0; dx + dy < clip; dx++) tiles[(c.y + dy * c.sy) * size + c.x + dx * c.sx] = T_VOID;
      }
      clips.push({ x: c.x, y: c.y, sx: c.sx, sy: c.sy, clip });
    }
  }
  return clips;
}

/** A corner of a room that `clipCorners` took off: the corner tile, the two ways into the room from it, and how many tiles. */
interface Clip {
  x: number;
  y: number;
  sx: number;
  sy: number;
  clip: number;
}

/** TRIANGLES: the share of the big rooms that become EIGHT-SIDED HALLS (every corner that no doorway is near is cut wide). */
export const EIGHT_SHARE = 0.3;
/** TRIANGLES: the share of the other big rooms that get a FLAT BACK WALL (the back corner cut wide: a wall that faces the eye). A treasure vault big enough always has one. */
export const BACK_SHARE = 0.3;
/** A room narrower or shallower than this is given neither (but a treasure vault, which is a small room, has its flat back wall from VAULT_MIN: three tiles wide). */
const SHAPE_MIN = 10;
const VAULT_MIN = 7;

/** TRIANGLES: a room's FLAT BACK WALL (its back corner cut wide): which room, and how many tiles the cut is. */
interface BackWall {
  room: number;
  clip: number;
}

/**
 * TRIANGLES (the owner, 7 Oct 2026: "Triangles look pretty good I like it", of stills of rooms
 * with their corners cut clean, an eight-sided hall, and a flat back wall that faces the eye).
 *
 * THE CORNERS THAT `clipCorners` TOOK OFF IN STEPS ARE CUT CLEAN. Along each such corner the first
 * floor tiles (the line of them that was the staircase's inner edge) become half floor and half
 * wall, cut corner to corner; the tiles behind them become the back of the same slanting wall
 * (half wall, half nothing), so that it is a whole tile thick; and what lay behind those is
 * nothing. Which half is wall goes by which corner of the room it is:
 *   the BACK corner (the top of the screen): the far half, a face seen head-on;
 *   the FRONT corner (toward the eye): the near half, cut down low;
 *   the LEFT and the RIGHT corner: the half to that side.
 *
 * AND SOME ROOMS ARE GIVEN A WIDER SHAPE, by dice of their own (`rng`: nothing else about the
 * dungeon hangs on them; never the room the hero arrives in, nor the boss's):
 *   AN EIGHT-SIDED HALL: every corner cut wide (3 to 5 tiles, by the room's size);
 *   A FLAT BACK WALL: the back corner alone cut wide (4 to 6 tiles; 3 in a treasure vault, which
 *   always has one if it is big enough and no doorway is near): a wall that faces the eye.
 * A corner with a doorway near it is left as it was (a door stays a full three tiles wide), and
 * two tiles of straight wall at the least are left between two cuts.
 *
 * Called after the walls are grown and the rooms have their kinds. Returns the cuts (types.ts,
 * Floor.cut), or undefined if no corner is cut; and adds to `backs` the rooms that were given a
 * flat back wall (`placeBackWalls` stands two fires against each).
 */
function cutClean(
  size: number,
  tiles: Uint8Array,
  corr: Uint8Array,
  rooms: readonly RoomPlan[],
  kinds: readonly RoomKind[],
  clips: readonly Clip[],
  rng: RNG,
  backs: BackWall[],
): Uint8Array | undefined {
  const inside = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < size && y < size;
  /** Is there corridor floor within `reach` tiles (each way) of this tile? */
  const doorNear = (cx: number, cy: number, reach: number): boolean => {
    for (let y = cy - reach; y <= cy + reach; y++) {
      for (let x = cx - reach; x <= cx + reach; x++) if (inside(x, y) && corr[y * size + x] === 1) return true;
    }
    return false;
  };
  // Which corners are cut, and how wide.
  const all: Clip[] = [];
  for (const r of rooms) {
    // (the room's corners: back, right, left, front; each with what `clipCorners` took off it)
    const corners: Clip[] = [
      { x: r.x0, y: r.y0, sx: 1, sy: 1, clip: 0 },
      { x: r.x1, y: r.y0, sx: -1, sy: 1, clip: 0 },
      { x: r.x0, y: r.y1, sx: 1, sy: -1, clip: 0 },
      { x: r.x1, y: r.y1, sx: -1, sy: -1, clip: 0 },
    ];
    for (const c of corners) {
      const was = clips.find((q) => q.x === c.x && q.y === c.y);
      if (was) c.clip = was.clip;
    }
    // (the dice are thrown for every room, whatever it is: a room's shape hangs on nothing but its place in the list)
    const eight = rng.chance(EIGHT_SHARE);
    const flatBack = rng.chance(BACK_SHARE);
    const short = Math.min(r.w, r.h);
    const kind = kinds[r.id];
    // (a treasure vault is a small room: it has its flat back wall whatever its size, three tiles wide)
    const vault = kind === 'treasure';
    // (FLOOR 2 AS THE PRISON'S GROUNDS: no room of it is shaped: its courtyards and the rooms off them are square to the blocks)
    if (kind !== 'start' && kind !== 'boss' && !groundsNow) {
      if (eight && short >= SHAPE_MIN) {
        // (two tiles of straight wall are left between two corners' cuts: no wider than half of what the short side has beyond those and the two walls' ends)
        const wide = Math.max(3, Math.min(5, Math.floor(short / 3), Math.floor((short - 3) / 2)));
        for (const c of corners) if (c.clip < wide && !doorNear(c.x, c.y, wide + 1)) c.clip = wide;
      } else if ((flatBack && short >= SHAPE_MIN) || (vault && short >= VAULT_MIN)) {
        const c = corners[0];
        const least = vault ? 3 : 4;
        const room = Math.min(r.w - corners[1].clip, r.h - corners[2].clip) - 3;
        const wide = Math.min(6, Math.max(vault ? 3 : 0, Math.floor(short / 2) - 1), room);
        if (wide >= least && c.clip < wide && !doorNear(c.x, c.y, wide + 1)) c.clip = wide;
      }
      // (A FLAT BACK WALL is a back corner cut wide, and wider than the corners to its left and
      // its right, however it came by it: an eight-sided hall of which the side corners could not
      // be cut is one. What the corner toward the eye is makes no difference to it.)
      const back = corners[0].clip;
      if (back >= (vault ? 3 : 4) && back > Math.max(corners[1].clip, corners[2].clip)) backs.push({ room: r.id, clip: back });
    }
    for (const c of corners) if (c.clip > 0) all.push(c);
  }
  if (all.length === 0) return undefined;
  const cut = new Uint8Array(size * size);
  for (const c of all) {
    const back = c.sx === 1 && c.sy === 1;
    const front = c.sx === -1 && c.sy === -1;
    const left = c.sx === 1 && c.sy === -1;
    const floorCut = back ? CUT_FAR : front ? CUT_NEAR_LOW : left ? CUT_LEFT : CUT_RIGHT;
    const wallCut = back ? CUT_NEAR : front ? CUT_FAR_LOW : left ? CUT_RIGHT : CUT_LEFT;
    for (let dy = 0; dy <= c.clip; dy++) {
      for (let dx = 0; dx + dy <= c.clip; dx++) {
        const i = (c.y + dy * c.sy) * size + c.x + dx * c.sx;
        const d = dx + dy;
        if (d === c.clip) cut[i] = floorCut;
        else if (d === c.clip - 1) {
          tiles[i] = T_WALL;
          cut[i] = wallCut;
        } else tiles[i] = T_VOID;
      }
    }
  }
  // The ordinary walls round a cut corner stand only where they touch a WHOLE tile of floor (the
  // slanting wall is its own: a wall grown behind it, against the half tiles, would show over it).
  for (const c of all) {
    const reach = c.clip + 2;
    for (let y = c.y - reach; y <= c.y + reach; y++) {
      for (let x = c.x - reach; x <= c.x + reach; x++) {
        if (!inside(x, y)) continue;
        const i = y * size + x;
        if (tiles[i] !== T_WALL || cut[i] !== 0) continue;
        let touches = false;
        for (let dy = -1; dy <= 1 && !touches; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const j = (y + dy) * size + x + dx;
            if (inside(x + dx, y + dy) && tiles[j] === T_FLOOR && cut[j] === 0) {
              touches = true;
              break;
            }
          }
        }
        if (!touches) tiles[i] = T_VOID;
      }
    }
  }
  return cut;
}

/**
 * TRIANGLES: the walls of the corridors that run straight across the screen (`Across`). The row
 * of a band on its far side becomes half floor, its far half a wall seen head-on; the row on its
 * near side half floor, its near half a wall cut down low; behind each, the back of that wall
 * (half wall, half nothing), so that it is a whole tile thick. A wall tile that stands beside a
 * whole tile of floor is a room's own wall and stays whole: the slanting wall runs into it. Called
 * after `cutClean`; writes into `cut` and `tiles`.
 */
function cutBands(size: number, tiles: Uint8Array, corr: Uint8Array, cut: Uint8Array, corridors: readonly Corridor[]): void {
  const inside = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < size && y < size;
  const whole = (x: number, y: number): boolean => inside(x, y) && tiles[y * size + x] === T_FLOOR && cut[y * size + x] === 0;
  const fars: number[] = [];
  const nears: number[] = [];
  for (const c of corridors) {
    if (!c.across) continue;
    const { s, t0, t1 } = c.across;
    for (const leg of c.legs) {
      for (let y = leg.y0; y <= leg.y1; y++) {
        for (let x = leg.x0; x <= leg.x1; x++) {
          if (!inside(x, y)) continue;
          const i = y * size + x;
          // (corridor floor only: where the band lies over its two rooms it is their floor)
          if (corr[i] !== 1 || cut[i] !== 0 || x - y < t0 || x - y > t1) continue;
          if (x + y === s - 2) {
            cut[i] = CUT_FAR;
            fars.push(i);
          } else if (x + y === s + 2) {
            cut[i] = CUT_NEAR_LOW;
            nears.push(i);
          }
        }
      }
    }
  }
  if (fars.length + nears.length === 0) return;
  /** The tile at (dx, dy) from tile `i` becomes the back of a slanting wall, unless it is a room's own wall. */
  const back = (i: number, dx: number, dy: number, kind: number): void => {
    const x = (i % size) + dx;
    const y = Math.floor(i / size) + dy;
    if (!inside(x, y)) return;
    const j = y * size + x;
    if (tiles[j] === T_FLOOR || cut[j] !== 0) return;
    if (whole(x + 1, y) || whole(x - 1, y) || whole(x, y + 1) || whole(x, y - 1)) return;
    tiles[j] = T_WALL;
    cut[j] = kind;
  };
  for (const i of fars) {
    back(i, -1, 0, CUT_NEAR);
    back(i, 0, -1, CUT_NEAR);
  }
  for (const i of nears) {
    back(i, 1, 0, CUT_FAR_LOW);
    back(i, 0, 1, CUT_FAR_LOW);
  }
  // The ordinary walls along a band stand only where they touch a WHOLE tile of floor (as round a cut corner).
  for (const c of corridors) {
    if (!c.across) continue;
    for (const leg of c.legs) {
      for (let y = leg.y0 - 2; y <= leg.y1 + 2; y++) {
        for (let x = leg.x0 - 2; x <= leg.x1 + 2; x++) {
          if (!inside(x, y)) continue;
          const i = y * size + x;
          if (tiles[i] !== T_WALL || cut[i] !== 0) continue;
          let touches = false;
          for (let dy = -1; dy <= 1 && !touches; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (whole(x + dx, y + dy)) {
                touches = true;
                break;
              }
            }
          }
          if (!touches) tiles[i] = T_VOID;
        }
      }
    }
  }
}

/** Every void tile that touches floor (8 neighbours) becomes wall. */
function growWalls(size: number, tiles: Uint8Array): void {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (tiles[i] !== T_VOID) continue;
      let touches = false;
      for (let dy = -1; dy <= 1 && !touches; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < size && ny < size && tiles[ny * size + nx] === T_FLOOR) {
            touches = true;
            break;
          }
        }
      }
      if (touches) tiles[i] = T_WALL;
    }
  }
}

/** True if some wall is only one tile thick with floor on both sides (a sliver between two floor areas). */
function hasThinWall(size: number, tiles: Uint8Array): boolean {
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (tiles[i] === T_FLOOR) continue;
      if (tiles[i - 1] === T_FLOOR && tiles[i + 1] === T_FLOOR) return true;
      if (tiles[i - size] === T_FLOOR && tiles[i + size] === T_FLOOR) return true;
    }
  }
  return false;
}

/**
 * How many separate loops a player can walk round: the number of wall/void islands completely
 * surrounded by floor. A level grown as a tree has none.
 */
function countLoops(size: number, tiles: Uint8Array): number {
  const seen = new Uint8Array(size * size);
  const stack: number[] = [];
  let regions = 0;
  for (let s = 0; s < seen.length; s++) {
    if (seen[s] === 1 || tiles[s] === T_FLOOR) continue;
    regions++;
    seen[s] = 1;
    stack.push(s);
    while (stack.length > 0) {
      const i = stack.pop() as number;
      const x = i % size;
      const y = (i - x) / size;
      // Non-floor tiles join up diagonally too: a walker cannot slip between two walls that touch at a corner.
      for (let ny = Math.max(0, y - 1); ny <= Math.min(size - 1, y + 1); ny++) {
        for (let nx = Math.max(0, x - 1); nx <= Math.min(size - 1, x + 1); nx++) {
          const j = ny * size + nx;
          if (seen[j] === 0 && tiles[j] !== T_FLOOR) {
            seen[j] = 1;
            stack.push(j);
          }
        }
      }
    }
  }
  return regions - 1; // every region except the outside is an island
}

function centreX(r: RoomPlan): number {
  return r.x0 + (r.w >> 1);
}

function centreY(r: RoomPlan): number {
  return r.y0 + (r.h >> 1);
}

// ---------------------------------------------------------------------------------------------
// One layout attempt = steps 1-2

interface Layout {
  size: number;
  rooms: RoomPlan[];
  corridors: Corridor[];
  pathLen: number;
  tiles: Uint8Array;
  /** 1 on corridor floor tiles (floor that is not part of a room). */
  corr: Uint8Array;
  /** The corners of rooms that were taken off (in steps; cut clean where the map-maker lays triangles). */
  clips: Clip[];
  /** THE MIX: the gated room and the lever's nook (the plan's), and the room that locks (`assignKinds` picks it); -1: none. */
  gated: number;
  nook: number;
  locks: number;
  /** (THE CELL ROW) the plan's: planRow. */
  row?: RowPlan;
  /** (FLOORS 3 AND 5 LONGER, floor 3) The Stoker's way (the plan's). */
  stoker?: StokerWay;
  /** (FLOOR 4 LONGER) The diggers' breach (the plan's). */
  breach?: BreachPlan;
}

/** Slide the plan so it sits in the middle of the smallest square map that holds it. Returns the map's side. */
function settle(plan: Plan): number {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  // Corridors never reach outside the box around the rooms they join, so the rooms are enough.
  // (FLOORS 3 AND 5 LONGER: and the ground kept clear, so that the map holds it)
  for (const r of [...plan.rooms, ...reserved]) {
    x0 = Math.min(x0, r.x0);
    y0 = Math.min(y0, r.y0);
    x1 = Math.max(x1, r.x1);
    y1 = Math.max(y1, r.y1);
  }
  const w = x1 - x0 + 1;
  const h = y1 - y0 + 1;
  const size = Math.max(w, h) + 2 * EDGE;
  const dx = ((size - w) >> 1) - x0;
  const dy = ((size - h) >> 1) - y0;
  const move = (r: Rect): void => {
    r.x0 += dx;
    r.x1 += dx;
    r.y0 += dy;
    r.y1 += dy;
  };
  plan.rooms.forEach(move);
  reserved.forEach(move);
  for (const c of plan.corridors) {
    for (const leg of c.legs) {
      move(leg);
      leg.lane += leg.horiz ? dy : dx;
    }
    if (c.across) {
      c.across.s += dx + dy;
      c.across.t0 += dx - dy;
      c.across.t1 += dx - dy;
    }
  }
  return size;
}

function tryLayout(rng: RNG, depth: number): Layout | null {
  const plan = planLevel(rng, depth);
  if (!plan) return null;
  const size = settle(plan);
  const { rooms, corridors, pathLen, gated, nook } = plan;
  const tiles = new Uint8Array(size * size);
  const corr = new Uint8Array(size * size);
  carve(size, rooms, corridors, tiles, corr);
  const clips = clipCorners(rng, size, rooms, tiles, corr);
  growWalls(size, tiles);
  // The plan's own checks should make these impossible; they are here as a net. (COMBO: as many loops as ways round were laid.)
  if (hasThinWall(size, tiles) || (plan.loops >= 0 && countLoops(size, tiles) !== plan.loops)) return null;
  const open = new Uint8Array(size * size);
  for (let i = 0; i < open.length; i++) open[i] = tiles[i] === T_FLOOR ? 1 : 0;
  const field = flowField(open, size, size, centreX(rooms[0]), centreY(rooms[0]));
  for (const r of rooms) if (field[centreY(r) * size + centreX(r)] === UNREACHABLE) return null;
  return { size, rooms, corridors, pathLen, tiles, corr, clips, gated, nook, locks: -1, row: plan.row, ...(plan.stoker ? { stoker: plan.stoker } : {}), ...(plan.breach ? { breach: plan.breach } : {}) };
}

// ---------------------------------------------------------------------------------------------
// Step 3: room kinds

function assignKinds(rng: RNG, depth: number, lay: Layout): RoomKind[] {
  const kinds: RoomKind[] = lay.rooms.map(r =>
    r.role === 'start' ? 'start' : r.role === 'boss' ? 'boss' : r.role === 'vault' ? 'treasure' : r.role === 'lair' ? 'guardian' : 'normal',
  );
  // Elite rooms: on the main path so nobody misses them, never the room right after the start,
  // roomy ones first so the elite pack has space to fight in, and not next door to each other
  // if that can be helped.
  // (FLOORS 3 AND 5 LONGER, floor 5: the elite rooms among today's stretch of the main way, up to the door, as many as today: the
  // temple after it has its own, `PRISON.temple.elite`)
  const free = lay.rooms.filter(r => r.role === 'path' && r.path >= 2 && !r.temple);
  rng.shuffle(free);
  free.sort((p, q) => (p.w * p.h >= 72 ? 0 : 1) - (q.w * q.h >= 72 ? 0 : 1));
  // (THE PRISON'S FLOORS OPENED UP: a plain room first, so that one of the elite rooms may lock)
  if (openNow) free.sort((p, q) => (p.plain ? 0 : 1) - (q.plain ? 0 : 1));
  // (THE CELL ROW: three rooms of elites, from two)
  const want = Math.min(rowNow ? ROW.elites : eliteRoomCount(depth), Math.max(0, free.length - 1));
  const chosen: RoomPlan[] = [];
  for (const apart of [2, 1]) {
    for (const r of free) {
      if (chosen.length >= want) break;
      if (chosen.includes(r) || chosen.some(c => Math.abs(c.path - r.path) < apart)) continue;
      chosen.push(r);
    }
  }
  if (lay.rooms.some(r => r.temple)) {
    const inTemple = rng.shuffle(lay.rooms.filter(r => r.role === 'path' && r.temple));
    let n = 0;
    for (const r of inTemple) {
      if (n >= PRISON.temple.elite) break;
      if (chosen.some(c => Math.abs(c.path - r.path) < 2)) continue;
      chosen.push(r);
      n++;
    }
  }
  for (const r of chosen) kinds[r.id] = 'elite';
  // THE MIX: ONE OF THE ELITE ROOMS LOCKS. Not the gated room nor the room before it (a gate that
  // falls and a gate with a lever would stand at the two ends of one hallway); not a room that is
  // come into or left at a corner (a gate stands in a doorway, and that way has none: the room
  // would not hold), nor one with a room next door. Where no elite room will do, none locks.
  // (No dice for it in the first dungeons, nor where the map-maker does not mix.)
  if (MIX.on && MIX.locks && DOORS.on && depth >= MIX_FROM) {
    const before = lay.gated >= 0 ? lay.rooms[lay.gated].path - 1 : -9;
    // (FLOOR 2 AS THE PRISON'S GROUNDS: nor a courtyard: its ways are gatehouses, game/grounds_way.ts)
    // (FLOOR 4 LONGER: nor the diggers' breach's room)
    const fit = chosen.filter(r => r.id !== lay.gated && r.id !== lay.breach?.host && r.path !== before && !r.court && !lay.corridors.some(c => (c.a === r.id || c.b === r.id) && (c.across !== undefined || c.pair === true || c.breach === true)));
    if (fit.length > 0) lay.locks = rng.pick(fit).id;
  }
  return kinds;
}

// ---------------------------------------------------------------------------------------------
// Step 4: packs and props

/** For every floor tile, how many steps (8-way) to the nearest non-floor tile; 0 on non-floor. */
function wallClearance(size: number, tiles: Uint8Array): Uint8Array {
  const c = new Uint8Array(size * size);
  const at = (x: number, y: number): number => (x < 0 || y < 0 || x >= size || y >= size ? 0 : c[y * size + x]);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (tiles[y * size + x] !== T_FLOOR) continue;
      c[y * size + x] = Math.min(250, 1 + Math.min(at(x - 1, y), at(x - 1, y - 1), at(x, y - 1), at(x + 1, y - 1)));
    }
  }
  for (let y = size - 1; y >= 0; y--) {
    for (let x = size - 1; x >= 0; x--) {
      const i = y * size + x;
      if (c[i] === 0) continue;
      c[i] = Math.min(c[i], 1 + Math.min(at(x + 1, y), at(x + 1, y + 1), at(x, y + 1), at(x - 1, y + 1)));
    }
  }
  return c;
}

/** Mark every tile within `radius` steps (8-way) of a tile where `src` is 1. */
function spread(size: number, src: Uint8Array, radius: number): Uint8Array {
  const out = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (src[y * size + x] !== 1) continue;
      for (let ny = Math.max(0, y - radius); ny <= Math.min(size - 1, y + radius); ny++) {
        for (let nx = Math.max(0, x - radius); nx <= Math.min(size - 1, x + radius); nx++) out[ny * size + nx] = 1;
      }
    }
  }
  return out;
}

interface PackDraft {
  tile: number;
  roomId: number;
  tier: PackSpot['tier'];
  min: number;
  max: number;
  size: number;
  kind?: MonsterKind;
}

/** Everything the populate step shares between its helpers. */
interface Stage {
  rng: RNG;
  /** MONSTER PACKS: the lot each pack's kind and size are drawn from, apart from `rng`, so where packs stand and everything else is as it was. */
  kindRng: RNG;
  depth: number;
  size: number;
  tiles: Uint8Array;
  rooms: RoomPlan[];
  kinds: RoomKind[];
  startTile: number;
  bossTile: number;
  clear: Uint8Array;
  /** 1 where any prop already stands. */
  taken: Uint8Array;
  /** 1 where a solid prop may never stand: corridors and the tiles touching them, and around start, boss and packs. */
  noSolid: Uint8Array;
  /** 1 on tiles within 2 steps of a corridor: bulky props stay off the doorstep. */
  doorstep: Uint8Array;
  /** 1 on tiles within 2 steps of the start or boss tile: no props at all. */
  keepOut: Uint8Array;
  props: PropSpot[];
  /** TRIANGLES: the rooms with a flat back wall (none where the map-maker cuts no corner). */
  backs: BackWall[];
  /** TRIANGLES: true where the map-maker has cut corners clean (some things are then put down by other rules). */
  cuts: boolean;
}

function solidAllowed(st: Stage, i: number, bulky: boolean): boolean {
  if (st.tiles[i] !== T_FLOOR || st.taken[i] === 1 || st.noSolid[i] === 1 || st.keepOut[i] === 1) return false;
  return !(bulky && st.doorstep[i] === 1);
}

function addProp(st: Stage, kind: PropKind, i: number): void {
  st.taken[i] = 1;
  st.props.push({ kind, x: i % st.size, y: Math.floor(i / st.size) });
}

/** Squared straight-line distance between two tiles. */
function tileDist2(size: number, a: number, b: number): number {
  const dx = (a % size) - (b % size);
  const dy = Math.floor(a / size) - Math.floor(b / size);
  return dx * dx + dy * dy;
}

/** Pillars: big rooms get a symmetric set of 2 or 4, standing 2-3 tiles in from the walls. */
function placePillars(st: Stage): void {
  const { rng, size } = st;
  for (const r of st.rooms) {
    // (THE PRISON'S FLOORS OPENED UP: a great room given shape, its pillars in two rows down its length: colonnade)
    if (openNow && colonnade(st, r)) continue;
    if (!((r.w >= 11 && r.h >= 10) || (r.w >= 10 && r.h >= 11))) continue;
    const boss = st.kinds[r.id] === 'boss';
    const insetsX = boss ? [2] : rng.shuffle(r.w >= 12 ? [3, 3, 2] : [2, 3]);
    const insetsY = boss ? [2] : rng.shuffle(r.h >= 12 ? [3, 3, 2] : [2, 3]);
    const pair = !boss && rng.chance(0.4);
    // (FLOOR 2 AS THE PRISON'S GROUNDS: no pillars stand in a courtyard under the sky)
    if (r.court) continue;
    // Try each inset in turn until a whole set fits (a set is never placed with a pillar missing).
    const insets: [number, number][] = [];
    for (const qx of insetsX) for (const qy of insetsY) insets.push([qx, qy]);
    // (TRIANGLES: where a corner is cut wide the pillars stand further in, clear of the slanting walls: see `fits`)
    if (st.cuts && !boss && r.w >= 12 && r.h >= 12) insets.push([4, 4]);
    for (const [qx, qy] of insets) {
      let spots: number[];
      if (pair && r.w >= r.h && r.h % 2 === 1) {
        // A pair stands on the room's long centre line, which only exists when the short side is odd.
        spots = [centreY(r) * size + r.x0 + qx, centreY(r) * size + r.x1 - qx];
      } else if (pair && r.h > r.w && r.w % 2 === 1) {
        spots = [(r.y0 + qy) * size + centreX(r), (r.y1 - qy) * size + centreX(r)];
      } else {
        spots = [
          (r.y0 + qy) * size + r.x0 + qx,
          (r.y0 + qy) * size + r.x1 - qx,
          (r.y1 - qy) * size + r.x0 + qx,
          (r.y1 - qy) * size + r.x1 - qx,
        ];
      }
      // (TRIANGLES: a pillar keeps a tile clear between itself and a slanting wall, as the
      // rooms the owner was shown had them; without cut corners nothing changes)
      const fits = spots.every(
        i =>
          solidAllowed(st, i, true) &&
          (!st.cuts || st.clear[i] >= 2) &&
          (!boss || tileDist2(size, i, st.bossTile) >= BOSS_CLEAR_RADIUS * BOSS_CLEAR_RADIUS),
      );
      if (!fits) continue;
      for (const i of spots) addProp(st, 'pillar', i);
      break;
    }
  }
}

/**
 * (THE PRISON'S FLOORS OPENED UP, game/open_rooms.ts) A COLONNADE: in a room OPEN_ROOMS.colonnade.min tiles or more each way (not the
 * boss's hall, nor a courtyard), two rows of pillars down its length, `inset` tiles in from its long sides, `apart` tiles between two
 * in a row, the rows' ends as far from its short sides as the room allows: so that a great room reads as a hall, an aisle either side
 * of its middle. Each pillar where a solid thing may stand (clear of doorways and of every slanting wall by a tile); a row that cannot
 * stand whole is not stood. True if it stood.
 */
function colonnade(st: Stage, r: RoomPlan): boolean {
  const { size } = st;
  const C = OPEN_ROOMS.colonnade;
  if (Math.min(r.w, r.h) < C.min || st.kinds[r.id] === 'boss' || r.court) return false;
  const alongX = r.w >= r.h;
  const len = alongX ? r.w : r.h;
  const n = Math.max(2, Math.floor((len - 2 * C.inset) / C.apart) + 1);
  const run = (n - 1) * C.apart;
  const a0 = (alongX ? r.x0 : r.y0) + ((len - 1 - run) >> 1);
  const rows = alongX ? [r.y0 + C.inset, r.y1 - C.inset] : [r.x0 + C.inset, r.x1 - C.inset];
  const spots: number[] = [];
  for (const b of rows) for (let k = 0; k < n; k++) spots.push(alongX ? b * size + a0 + k * C.apart : (a0 + k * C.apart) * size + b);
  const fits = spots.every((i) => solidAllowed(st, i, true) && (!st.cuts || st.clear[i] >= 2) && tileDist2(size, i, st.startTile) >= 9);
  if (!fits) return false;
  for (const i of spots) addProp(st, 'pillar', i);
  return true;
}

/**
 * TRIANGLES: what stands against a room's FLAT BACK WALL: a fire toward each end of it, and in a
 * treasure vault the two chests between them (the still the owner saw, 7 Oct 2026: "A flat back
 * wall that faces you. A chest between two fires."). They stand on the first whole tiles in
 * front of the wall, which lie in a line across the screen. Never one of a pair alone.
 */
function placeBackWalls(st: Stage): void {
  const { size } = st;
  for (const b of st.backs) {
    const r = st.rooms.find(q => q.id === b.room);
    if (!r) continue;
    const c = b.clip;
    // (the tiles of that line, counted from its left end on the screen: dx + dy = clip + 1 from the room's back corner)
    const at = (k: number): number => (r.y0 + c + 1 - k) * size + r.x0 + k;
    // (at the wall's two ends; one tile in from them where the wall is long, or where an end is
    // taken or too near a doorway)
    for (const inset of c >= 6 ? [1, 0] : [0, 1]) {
      const fires = [at(inset), at(c + 1 - inset)];
      if (!fires.every(i => solidAllowed(st, i, false))) continue;
      for (const i of fires) addProp(st, 'brazier', i);
      break;
    }
    if (st.kinds[r.id] !== 'treasure') continue;
    // (LEVELS2, floor 1: the side crypt's one chest, the middle of the wall, between the fires)
    if (r.crypt) {
      const one = at(Math.round((c + 1) / 2));
      if (solidAllowed(st, one, true)) addProp(st, 'chest', one);
      continue;
    }
    const chests = c % 2 === 0 ? [at(c / 2), at(c / 2 + 1)] : [at((c + 1) / 2 - 1), at((c + 1) / 2 + 1)];
    if (chests.every(i => solidAllowed(st, i, true))) for (const i of chests) addProp(st, 'chest', i);
  }
}

/** Chests in every treasure vault: two, either side of the centre tile (or against its flat back wall, where it has one: `placeBackWalls`). */
function placeTreasureChests(st: Stage): void {
  for (const r of st.rooms) {
    if (st.kinds[r.id] !== 'treasure') continue;
    if (st.props.some(p => p.kind === 'chest' && p.x >= r.x0 && p.x <= r.x1 && p.y >= r.y0 && p.y <= r.y1)) continue;
    const c = centreY(r) * st.size + centreX(r);
    const along = r.w >= r.h ? 1 : st.size;
    let placed = 0;
    // (LEVELS2, floor 1: the side crypt's one chest, in its middle)
    if (r.crypt && solidAllowed(st, c, true)) {
      addProp(st, 'chest', c);
      continue;
    }
    for (const i of [c - along, c + along]) {
      if (!solidAllowed(st, i, true)) continue;
      addProp(st, 'chest', i);
      placed++;
    }
    if (placed === 0 && solidAllowed(st, c, false)) addProp(st, 'chest', c);
  }
}

/**
 * THE MIX: THE LEVER, in its nook: on the floor tile of the nook, against a wall, that is furthest
 * from where the nook's way comes in (the first such, in the order the tiles are gone through).
 * No dice. Returns its tile, or -1 if the nook has no tile for it.
 * (LEVER_CLEAR, on since Version 20.2: it is walked up to, so a side of it is open floor with nothing
 * on it, and nothing solid is set down beside it afterwards.)
 */
function placeLever(st: Stage, lay: Layout): number {
  const r = st.rooms[lay.nook];
  const { size } = st;
  let best = -1;
  let far = -1;
  for (let y = r.y0; y <= r.y1; y++) {
    for (let x = r.x0; x <= r.x1; x++) {
      const i = y * size + x;
      if (!solidAllowed(st, i, false) || !againstWall(size, st.tiles, i)) continue;
      if (LEVER_CLEAR.on && ![i - 1, i + 1, i - size, i + size].some((j) => st.tiles[j] === T_FLOOR && st.taken[j] !== 1)) continue;
      let d = Infinity;
      for (let cy = Math.max(0, r.y0 - 2); cy <= Math.min(st.size - 1, r.y1 + 2); cy++) {
        for (let cx = Math.max(0, r.x0 - 2); cx <= Math.min(st.size - 1, r.x1 + 2); cx++) {
          if (lay.corr[cy * st.size + cx] === 1) d = Math.min(d, (cx - x) * (cx - x) + (cy - y) * (cy - y));
        }
      }
      if (d !== Infinity && d > far) {
        far = d;
        best = i;
      }
    }
  }
  if (best >= 0) {
    addProp(st, 'lever', best);
    if (LEVER_CLEAR.on) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) st.noSolid[best + dy * size + dx] = 1;
  }
  return best;
}

/**
 * Pick up to `count` of the candidate tiles greedily: start at the first, then always the one
 * farthest from those already picked. Stops early if the next pick would be closer than minSep.
 */
function spreadPick(size: number, cands: readonly number[], count: number, minSep: number): number[] {
  if (cands.length === 0 || count <= 0) return [];
  const picked = [cands[0]];
  while (picked.length < count) {
    let best = -1;
    let bestD = -1;
    for (const c of cands) {
      let d = Infinity;
      for (const p of picked) d = Math.min(d, tileDist2(size, c, p));
      if (d > bestD) {
        bestD = d;
        best = c;
      }
    }
    if (best < 0 || bestD < minSep * minSep) break;
    picked.push(best);
  }
  return picked;
}

/** Choose `count` pack tiles in a room at random, keeping them PACK_SPACING apart whenever that can be done. */
function pickPackTiles(st: Stage, cands: readonly number[], count: number, cornerFirst: readonly number[]): number[] {
  const { rng, size } = st;
  if (count <= 1) return [rng.pick(cands)];
  for (let tries = 0; tries < 24; tries++) {
    const picked = [rng.pick(cands)];
    let ok = true;
    while (picked.length < count && ok) {
      // Prefer a roomy spread (5+ tiles apart), fall back to the minimum spacing.
      let pool: number[] = [];
      for (const sep of [PACK_SPACING + 1, PACK_SPACING]) {
        pool = cands.filter(c => picked.every(p => tileDist2(size, c, p) >= sep * sep));
        if (pool.length > 0) break;
      }
      if (pool.length === 0) ok = false;
      else picked.push(rng.pick(pool));
    }
    if (ok) return picked;
  }
  // Random tries failed: use the greedy spread, which is known to fit (that is how `count` was capped).
  return spreadPick(size, cornerFirst, count, 0);
}

function placePacks(st: Stage, lay: Layout): PackSpot[] {
  const { rng, size, rooms, kinds, depth } = st;
  const startTile = st.startTile;
  const farFromStart = (i: number): boolean => tileDist2(size, i, startTile) >= PACK_START_DIST * PACK_START_DIST;

  // Tiles touching a pillar or chest: a pack centre avoids them when it can.
  const nearSolid = spread(size, st.taken, 1);

  // Candidate tiles per room: floor, far from the start, with 2 clear tiles to every wall where the room allows.
  const cands: number[][] = [];
  const cornerFirst: number[][] = []; // the same tiles, the one farthest from the room centre first
  const capacity: number[] = []; // how many packs fit PACK_SPACING apart (at most 3)
  const tilesWith = (r: RoomPlan, clearance: number, blocked: Uint8Array): number[] => {
    const list: number[] = [];
    for (let y = r.y0; y <= r.y1; y++) {
      for (let x = r.x0; x <= r.x1; x++) {
        const i = y * size + x;
        if (st.clear[i] >= clearance && blocked[i] === 0 && farFromStart(i)) list.push(i);
      }
    }
    return list;
  };
  for (const r of rooms) {
    // Wall clearance matters most; standing next to a pillar or chest is the first thing given up.
    let list: number[] = [];
    for (const clearance of [3, 2, 1]) {
      list = tilesWith(r, clearance, nearSolid);
      if (list.length === 0) list = tilesWith(r, clearance, st.taken);
      if (list.length > 0) break;
    }
    const centre = centreY(r) * size + centreX(r);
    const sorted = list.slice().sort((p, q) => tileDist2(size, q, centre) - tileDist2(size, p, centre) || p - q);
    cands.push(list);
    cornerFirst.push(sorted);
    // (THE PRISON'S FLOORS OPENED UP: a big room holds more: game/open_rooms.ts)
    capacity.push(spreadPick(size, sorted, openNow ? OPEN_ROOMS.packs : 3, PACK_SPACING).length);
  }

  // Spots for small corridor packs: the middle stretch of long corridor legs.
  // (LEVELS2, floor 1: a small fight in every corridor leg of 8 tiles or more, two in one of 16 or more, still the fewest of their
  // kind and one more: its long empty corridors fought along, still a first floor's: game/levels2.ts)
  const alongWay = levels2(depth) && depth === 1;
  const corridorSpots: number[] = [];
  // (FLOORS 3 AND 5 LONGER, floor 5: a corridor's packs in the temple, where both its ends are the temple's)
  const templeSpot = new Set<number>();
  for (const c of lay.corridors) {
    // (no pack stands in a corridor across the screen: it is short, and its legs are only the squares it is kept clear by)
    if (c.across) continue;
    for (const leg of c.legs) {
      const len = leg.horiz ? leg.x1 - leg.x0 + 1 : leg.y1 - leg.y0 + 1;
      if (len < (alongWay ? 8 : CORRIDOR_PACK_MIN_LEN)) continue;
      const offs = alongWay ? (len >= 16 ? [Math.round(len / 3), Math.round((2 * len) / 3)] : [Math.floor(len / 2)]) : [rng.int(5, len - 6)];
      for (const off of offs) {
        const i = leg.horiz ? leg.lane * size + leg.x0 + off : (leg.y0 + off) * size + leg.lane;
        if (st.clear[i] >= 2 && farFromStart(i)) {
          corridorSpots.push(i);
          if (rooms[c.a].temple && rooms[c.b].temple) templeSpot.add(i);
        }
      }
    }
  }
  rng.shuffle(corridorSpots);

  // --- how many packs go where ---
  const range = packSizeRange(depth);
  // (THE CELL ROW: the grounds' budget a quarter more, the same dice; the row's own monsters by its table, on top: game.ts rowPack)
  // (THE PRISON'S FLOORS OPENED UP, floor 1: the fights its long hallways had are in its rooms now: OPEN_ROOMS.first)
  const goal = Math.round(monsterBudget(depth) * (rowNow ? ROW.budget : 1) * (openNow && alongWay ? OPEN_ROOMS.first : 1) * rng.range(0.93, 1.07));
  const normalIn = rooms.map(() => 0); // 'normal' packs per room
  let eliteRooms = 0;
  let lairs = 0;
  for (const r of rooms) {
    if (capacity[r.id] === 0) continue; // no legal tile at all (cannot happen with real room sizes)
    const kind = kinds[r.id];
    // (THE CRYPT: nothing fights in a cell; THE CELL ROW: its rooms hold what its table puts there)
    if (r.role === 'cell' || r.role === 'row') continue;
    if (kind === 'normal') {
      // (THE CRYPT OPENS UP: a room grown bigger holds the packs it would have held: more room, not more monsters)
      const area = r.base ?? r.w * r.h;
      // (THE PRISON'S FLOORS OPENED UP: its fewer, bigger rooms begin as today's biggest, and the budget brings the rest, up to what
      // the room holds, OPEN_ROOMS.packs: so the floor has about the packs it has today)
      normalIn[r.id] = Math.min(capacity[r.id], area < 72 ? 1 : area < 121 ? 2 : 3);
    } else if (kind === 'treasure') normalIn[r.id] = 1; // the vault's guards
    else if (kind === 'elite') {
      eliteRooms++;
      if (capacity[r.id] >= 2 && rng.chance(0.5)) normalIn[r.id] = 1;
    } else if (kind === 'guardian') lairs++; // the guardian and its followers, nothing else
  }
  const maxCorridorPacks = Math.min(alongWay ? 12 : CORRIDOR_PACKS_MAX, corridorSpots.length);
  let corridorPacks = rng.int(0, maxCorridorPacks);

  // Nudge the pack count until the budget can be met with pack sizes away from their limits.
  const fixedShare = eliteRooms * ((ELITE_PACK_MIN + ELITE_PACK_MAX) / 2) + lairs * ((CHAMPION_PACK_MIN + CHAMPION_PACK_MAX) / 2);
  const normalPacks = (): number => normalIn.reduce((a, b) => a + b, 0) + corridorPacks;
  const averageSize = (): number => (goal - fixedShare) / Math.max(1, normalPacks());
  for (let guard = 0; guard < 60 && averageSize() > range.max - 0.75; guard++) {
    // Too few packs: add one where the rules still allow it.
    const options: number[] = []; // room id, or -1 for a corridor pack
    for (const r of rooms) {
      const kind = kinds[r.id];
      if (kind === 'normal' && r.role !== 'cell' && r.role !== 'row' && normalIn[r.id] < capacity[r.id]) options.push(r.id);
      if (kind === 'elite' && normalIn[r.id] === 0 && capacity[r.id] >= 2) options.push(r.id);
    }
    if (corridorPacks < maxCorridorPacks) options.push(-1);
    if (options.length === 0) break;
    const pick = rng.pick(options);
    if (pick < 0) corridorPacks++;
    else normalIn[pick]++;
  }
  for (let guard = 0; guard < 60 && averageSize() < range.min + 0.75; guard++) {
    // Too many packs: drop an optional one.
    const options: number[] = [];
    for (const r of rooms) {
      const kind = kinds[r.id];
      if (kind === 'normal' && normalIn[r.id] > 1) options.push(r.id);
      if (kind === 'elite' && normalIn[r.id] > 0) options.push(r.id);
    }
    if (corridorPacks > 0) options.push(-1);
    if (options.length === 0) break;
    const pick = rng.pick(options);
    if (pick < 0) corridorPacks--;
    else normalIn[pick]--;
  }

  // (LEVELS2, floor 1: every corridor spot fought over, whatever the rooms' packs came to)
  if (alongWay) corridorPacks = maxCorridorPacks;
  // --- where each pack stands ---
  const drafts: PackDraft[] = [];
  for (const r of rooms) {
    const kind = kinds[r.id];
    const list = cands[r.id];
    if (list.length === 0) continue;
    if (kind === 'elite' || kind === 'guardian') {
      // The elite pack (or the guardian) takes the spot nearest the middle of the room; an extra normal pack keeps its distance.
      const centre = centreY(r) * size + centreX(r);
      const nearestCentreFirst = (p: number, q: number): number => tileDist2(size, p, centre) - tileDist2(size, q, centre) || p - q;
      const spots = normalIn[r.id] > 0 ? pickPackTiles(st, list, 2, cornerFirst[r.id]) : list.slice();
      spots.sort(nearestCentreFirst);
      if (kind === 'elite') drafts.push({ tile: spots[0], roomId: r.id, tier: 'elite', min: ELITE_PACK_MIN, max: ELITE_PACK_MAX, size: ELITE_PACK_MIN });
      else drafts.push({ tile: spots[0], roomId: r.id, tier: 'champion', min: CHAMPION_PACK_MIN, max: CHAMPION_PACK_MAX, size: CHAMPION_PACK_MIN });
      if (normalIn[r.id] > 0 && spots.length > 1) {
        drafts.push({ tile: spots[1], roomId: r.id, tier: 'normal', min: range.min, max: range.max, size: range.min });
      }
    } else if (normalIn[r.id] > 0) {
      for (const tile of pickPackTiles(st, list, normalIn[r.id], cornerFirst[r.id])) {
        drafts.push({ tile, roomId: r.id, tier: 'normal', min: range.min, max: range.max, size: range.min });
      }
    }
  }
  for (const tile of corridorSpots) {
    if (corridorPacks <= 0) break;
    // Keep corridor packs well apart from every other pack.
    if (drafts.some(d => tileDist2(size, d.tile, tile) < 36)) continue;
    drafts.push({ tile, roomId: -1, tier: 'normal', min: range.min, max: range.min + 1, size: range.min });
    corridorPacks--;
  }

  // --- pack sizes: everyone starts at the minimum, then the rest of the budget is dealt out one monster at a time ---
  let left = goal - drafts.reduce((a, d) => a + d.size, 0);
  while (left > 0) {
    const open = drafts.filter(d => d.size < d.max);
    if (open.length === 0) break;
    rng.pick(open).size++;
    left--;
  }
  // MONSTER PACKS (defs.ts; his rule of 9 Oct 2026, 07:49): a pack is of one kind, as many as the
  // kind's size says; a guardian's lair holds guardians alone; a pack in a corridor is of the fewest
  // and one more. Drawn from a lot of its own (kindRng): where the packs stand is as it was.
  // (THE NEW MONSTERS among them while their switch is on; an elite room's pack is never of bats, whose
  // packs are never yellow: defs.ts packKinds, packRarity)
  if (MONSTER_PACKS.on) {
    const pool = packKinds(depth);
    const elites = packKinds(depth, true);
    // (FLOORS 3 AND 5 LONGER, floor 5: THE CULT'S TEMPLE: its packs the cult's own, the dagger cultists and the cultists, each as
    // floor 5 draws it (defs.ts CULT); a guardian's lair's as ever)
    const cult = (list: typeof pool): typeof pool => list.filter((k) => k.kind === 'dagger' || k.kind === 'cultist');
    const inTemple = (d: PackDraft): boolean => (d.roomId >= 0 ? rooms[d.roomId].temple === true : templeSpot.has(d.tile));
    for (const d of drafts) {
      const champion = d.tier === 'champion';
      const from = d.tier === 'elite' ? elites : pool;
      const kind: MonsterKind = champion ? 'brute' : st.kindRng.weighted(inTemple(d) && cult(from).length ? cult(from) : from, k => k.weight).kind;
      const [lo, hi] = packRange(sizeOf(kind, champion), depth);
      d.kind = kind;
      d.size = st.kindRng.int(lo, d.roomId < 0 ? Math.min(hi, lo + 1) : hi);
    }
  }

  // (FLOORS 3 AND 5 LONGER: no pack bigger, once grown with the levels, than the floor's biggest today: game/longer_floors.ts LONGER.most)
  // (FLOOR 4 LONGER: as floor 4's biggest today: game/longer_floors.ts OSSUARY.most)
  const most = longerPrison(depth) ? LONGER.most[depth] : longerOssuary(depth) ? OSSUARY.most : undefined;
  return drafts.map(d => ({
    x: (d.tile % size) + 0.5,
    y: Math.floor(d.tile / size) + 0.5,
    roomId: d.roomId,
    size: d.size,
    tier: d.tier,
    ...(d.kind ? { kind: d.kind } : {}),
    ...(most !== undefined ? { most } : {}),
  }));
}

/** Number of non-floor tiles among the 8 neighbours (5 in a square corner, 3 along a straight wall). */
function wallsAround(size: number, tiles: Uint8Array, i: number): number {
  const x = i % size;
  const y = Math.floor(i / size);
  let n = 0;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= size || ny >= size || tiles[ny * size + nx] !== T_FLOOR) n++;
    }
  }
  return n;
}

/** True if a wall is directly beside the tile (left, right, up or down). */
function againstWall(size: number, tiles: Uint8Array, i: number): boolean {
  return tiles[i - 1] !== T_FLOOR || tiles[i + 1] !== T_FLOOR || tiles[i - size] !== T_FLOOR || tiles[i + size] !== T_FLOOR;
}

/** Floor tiles of a room that stand against a wall. */
function wallTiles(st: Stage, r: RoomPlan): number[] {
  const list: number[] = [];
  for (let y = r.y0; y <= r.y1; y++) {
    for (let x = r.x0; x <= r.x1; x++) {
      const i = y * st.size + x;
      if (st.tiles[i] === T_FLOOR && againstWall(st.size, st.tiles, i)) list.push(i);
    }
  }
  return list;
}

/** Braziers: 2-4 per room against the walls, corners first; the boss room gets 4-6. */
function placeBraziers(st: Stage): void {
  const { rng, size } = st;
  for (const r of st.rooms) {
    // (THE CRYPT: a cell has none: `placeCellProps`)
    if (r.role === 'cell') continue;
    const boss = st.kinds[r.id] === 'boss';
    const want = boss ? rng.int(4, 6) : rng.int(2, 4);
    // (the fires that already stand against a flat back wall count, and the others keep their distance from them)
    const placed: number[] = [];
    for (const p of st.props) if (p.kind === 'brazier' && p.x >= r.x0 && p.x <= r.x1 && p.y >= r.y0 && p.y <= r.y1) placed.push(p.y * size + p.x);
    const midX = centreX(r);
    const midY = centreY(r);
    const scored = wallTiles(st, r)
      .filter(i => solidAllowed(st, i, false) && (!boss || tileDist2(size, i, st.bossTile) >= BOSS_CLEAR_RADIUS * BOSS_CLEAR_RADIUS))
      .map(i => {
        // Corners score highest, then the middle of a wall, then anywhere along a wall.
        const mid = i % size === midX || Math.floor(i / size) === midY ? 0.5 : 0;
        return { i, score: wallsAround(size, st.tiles, i) + mid + rng.next() * 0.4 };
      })
      .sort((p, q) => q.score - p.score || p.i - q.i);
    for (const sep of [4, 2]) {
      for (const c of scored) {
        if (placed.length >= want) break;
        if (st.taken[c.i] === 1) continue;
        if (placed.some(p => tileDist2(size, p, c.i) < sep * sep)) continue;
        placed.push(c.i);
        addProp(st, 'brazier', c.i);
      }
    }
  }
}

/** Barrels and urns: a cluster of 2-4 against a wall in about half the rooms. */
function placeClusters(st: Stage): void {
  const { rng, size } = st;
  for (const r of st.rooms) {
    if (r.role === 'cell') continue;
    if (!rng.chance(0.5)) continue;
    const clusters = r.w * r.h >= 120 && rng.chance(0.4) ? 2 : 1;
    const boss = st.kinds[r.id] === 'boss';
    const allowed = (i: number): boolean =>
      solidAllowed(st, i, true) && (!boss || tileDist2(size, i, st.bossTile) >= BOSS_CLEAR_RADIUS * BOSS_CLEAR_RADIUS);
    for (let k = 0; k < clusters; k++) {
      const anchors = wallTiles(st, r).filter(allowed);
      if (anchors.length === 0) break;
      const want = rng.int(2, 4);
      const cluster = [rng.pick(anchors)];
      while (cluster.length < want) {
        // Grow along the wall, now and then one tile out from it.
        const options: number[] = [];
        for (const c of cluster) {
          for (const n of [c - 1, c + 1, c - size, c + size]) {
            if (cluster.includes(n) || !allowed(n)) continue;
            const x = n % size;
            const y = Math.floor(n / size);
            if (x < r.x0 || x > r.x1 || y < r.y0 || y > r.y1 || st.clear[n] > 2) continue;
            options.push(n);
            if (st.clear[n] === 1) options.push(n, n); // three times as likely to hug the wall
          }
        }
        if (options.length === 0) break;
        cluster.push(rng.pick(options));
      }
      if (cluster.length < 2) continue; // a lone barrel is not a cluster
      const mostly: PropKind = rng.chance(0.5) ? 'barrel' : 'urn';
      const other: PropKind = mostly === 'barrel' ? 'urn' : 'barrel';
      for (const i of cluster) addProp(st, rng.chance(0.75) ? mostly : other, i);
    }
  }
}

/** A 30% chance of one extra chest against the wall of a random normal room (on the path or off it). */
function placeBonusChest(st: Stage): void {
  const { rng, size } = st;
  if (!rng.chance(0.3)) return;
  const normals = st.rooms.filter(r => st.kinds[r.id] === 'normal' && r.role !== 'cell');
  if (normals.length === 0) return;
  const r = rng.pick(normals);
  const spots = wallTiles(st, r).filter(i => solidAllowed(st, i, true));
  if (spots.length === 0) return;
  // Prefer a flat stretch of wall over a corner.
  const flat = spots.filter(i => wallsAround(size, st.tiles, i) === 3);
  addProp(st, 'chest', rng.pick(flat.length > 0 ? flat : spots));
}

/**
 * THE CRYPT LESS FINISHED THE DEEPER IT GOES (art/crypt.ts; a mock-up, off). The owner, 9 Oct
 * 2026, 22:47: "By floor 4 it’s about half dirt and rocks with discarded and rusted mining
 * equipment around." On, more lies on the floor of the deeper dungeons: for each of the usual
 * litter, `more` again of what the art draws as rubble (on those floors, rocks and the miners'
 * gear among it), dungeon 1 first. Laid LAST of everything (`moreLitter`), by dice of its own, on
 * plain floor that nothing else has (no stair, no trap, no doorway, nothing standing or lying, not
 * near the start or the boss), so that nothing else in a dungeon changes. ON SINCE VERSION 20.2, with
 * the Crypt's pictures (art/crypt.ts, CRYPT).
 */
export const CRYPT_LITTER = { on: true, more: [0, 0.3, 0.7, 1.2] as readonly number[] };

/**
 * THE CRYPT (CRYPT_LAYOUT): what is in a cell. Bones on a tile or two of its floor, rubble now and
 * then, and in about one cell in three an urn or a barrel against its back, the wall furthest from
 * its door. (No cell, no dice.)
 */
function placeCellProps(st: Stage): void {
  const { rng, size } = st;
  for (const r of st.rooms) {
    if (r.role !== 'cell') continue;
    const tiles: number[] = [];
    for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) if (st.tiles[y * size + x] === T_FLOOR) tiles.push(y * size + x);
    // (its back: the row or column furthest from the hall, which lies on its +y side or its +x side)
    const back = r.cellAlongX ? tiles.filter(i => Math.floor(i / size) === r.y0) : tiles.filter(i => i % size === r.x0);
    if (rng.chance(1 / 3)) {
      const spots = back.filter(i => solidAllowed(st, i, true));
      if (spots.length > 0) addProp(st, rng.chance(0.5) ? 'urn' : 'barrel', rng.pick(spots));
    }
    const flat = rng.int(1, 2) + (rng.chance(0.3) ? 1 : 0);
    for (let k = 0; k < flat; k++) {
      const spots = tiles.filter(i => st.taken[i] === 0 && st.keepOut[i] === 0);
      if (spots.length === 0) break;
      addProp(st, k === 0 || rng.chance(0.6) ? 'bones' : 'rubble', rng.pick(spots));
    }
  }
}

/** Bones and rubble: flat decoration, about one per 40 floor tiles, anywhere on the floor. */
function placeLitter(st: Stage): void {
  const { rng } = st;
  const floor: number[] = [];
  for (let i = 0; i < st.tiles.length; i++) if (st.tiles[i] === T_FLOOR) floor.push(i);
  let want = Math.round(floor.length / 40);
  for (let tries = want * 6; tries > 0 && want > 0; tries--) {
    const i = rng.pick(floor);
    if (st.taken[i] === 1 || st.keepOut[i] === 1) continue;
    addProp(st, rng.chance(0.5) ? 'bones' : 'rubble', i);
    want--;
  }
}

/** (CRYPT_LITTER) The more that lies on the floor of the Crypt's deeper floors: after everything else is laid, where nothing else is. */
function moreLitter(f: Floor, dice: RNG): void {
  const n = f.w * f.h;
  const free = new Uint8Array(n);
  for (let i = 0; i < n; i++) free[i] = f.tiles[i] === T_FLOOR && !(f.cut && f.cut[i] !== 0) && !(f.stair && f.stair[i] !== 0) ? 1 : 0;
  for (const p of f.props) free[p.y * f.w + p.x] = 0;
  for (const h of f.hazards ?? []) for (let y = Math.floor(h.y) - 1; y <= Math.ceil(h.y + h.h); y++) for (let x = Math.floor(h.x) - 1; x <= Math.ceil(h.x + h.w); x++) if (x >= 0 && y >= 0 && x < f.w && y < f.h) free[y * f.w + x] = 0;
  // (nor on a dart wall's run, between its slot and its plate, which is kept clear: game/traps.ts)
  for (const h of f.hazards ?? []) {
    const q = h.kind === 'darts' ? h.slot : undefined;
    if (!q) continue;
    if (q.dy === 1) for (let y = q.y + 1; y <= h.y; y++) free[y * f.w + h.x] = 0;
    else for (let x = q.x + 1; x <= h.x; x++) free[h.y * f.w + x] = 0;
  }
  for (const d of f.doors ?? []) for (const i of doorTiles(f, d)) free[i] = 0;
  for (const l of f.levers ?? []) free[l.y * f.w + l.x] = 0;
  // (not within two tiles of where the hero comes in, or of the boss)
  for (const c of [f.start, f.boss]) {
    for (let y = Math.floor(c.y) - 2; y <= Math.floor(c.y) + 2; y++) for (let x = Math.floor(c.x) - 2; x <= Math.floor(c.x) + 2; x++) if (x >= 0 && y >= 0 && x < f.w && y < f.h) free[y * f.w + x] = 0;
  }
  const spots: number[] = [];
  let floorTiles = 0;
  for (let i = 0; i < n; i++) {
    if (f.tiles[i] === T_FLOOR) floorTiles++;
    if (free[i]) spots.push(i);
  }
  let more = Math.round(Math.round(floorTiles / 40) * CRYPT_LITTER.more[Math.min(CRYPT_LITTER.more.length, f.depth) - 1]);
  for (let tries = more * 6; tries > 0 && more > 0 && spots.length > 0; tries--) {
    const i = dice.pick(spots);
    if (!free[i]) continue;
    free[i] = 0;
    f.props.push({ kind: 'rubble', x: i % f.w, y: Math.floor(i / f.w) });
    more--;
  }
}

/**
 * Safety net: walk the floor from the start, treating solid props as blocked. If the boss point or
 * a pack cannot be reached, remove the fewest props that stand in the way and try again.
 */
function unblockProps(st: Stage, packs: readonly PackSpot[]): void {
  const { size, tiles } = st;
  const n = size * size;
  const targets = [st.bossTile, ...packs.map(p => Math.floor(p.y) * size + Math.floor(p.x))];
  const solidAt = new Int32Array(n).fill(-1); // index into st.props, or -1
  const walk = new Uint8Array(n);
  const seen = new Uint8Array(n);
  for (let round = 0; round < 50; round++) {
    solidAt.fill(-1);
    st.props.forEach((p, k) => {
      if (SOLID_PROPS.includes(p.kind)) solidAt[p.y * size + p.x] = k;
    });
    for (let i = 0; i < n; i++) walk[i] = tiles[i] === T_FLOOR && solidAt[i] < 0 ? 1 : 0;
    // Flood from the start (side steps only: a diagonal squeeze between two props does not count).
    seen.fill(0);
    const queue = [st.startTile];
    seen[st.startTile] = 1;
    for (let head = 0; head < queue.length; head++) {
      const i = queue[head];
      for (const j of [i - 1, i + 1, i - size, i + size]) {
        if (walk[j] === 1 && seen[j] === 0) {
          seen[j] = 1;
          queue.push(j);
        }
      }
    }
    const lost = targets.find(t => seen[t] === 0);
    if (lost === undefined) return;

    // Cheapest way from the lost target back to reachable floor, where each prop in the way costs 1.
    const cost = new Int32Array(n).fill(-1);
    const from = new Int32Array(n).fill(-1);
    const deque: number[] = [lost];
    cost[lost] = solidAt[lost] >= 0 ? 1 : 0;
    let goal = -1;
    while (deque.length > 0) {
      const i = deque.shift() as number;
      if (seen[i] === 1) {
        goal = i;
        break;
      }
      for (const j of [i - 1, i + 1, i - size, i + size]) {
        if (tiles[j] !== T_FLOOR) continue;
        const step = solidAt[j] >= 0 ? 1 : 0;
        if (cost[j] >= 0 && cost[j] <= cost[i] + step) continue;
        cost[j] = cost[i] + step;
        from[j] = i;
        if (step === 0) deque.unshift(j);
        else deque.push(j);
      }
    }
    if (goal < 0) return; // not a prop problem
    const remove = new Set<number>();
    for (let i = goal; i >= 0; i = from[i]) if (solidAt[i] >= 0) remove.add(solidAt[i]);
    if (remove.size === 0) return;
    st.props = st.props.filter((_, k) => !remove.has(k));
  }
}

// ---------------------------------------------------------------------------------------------
// Public API

/** Build dungeon number `depth` (1 = first). The same (depth, seed) must always give the identical Floor. */
export function generateFloor(depth: number, seed: number): Floor {
  const d = Math.max(1, Math.floor(depth) || 1);
  const rng = new RNG(mixSeed(d, seed));

  // Steps 1-2: roll layouts until one passes every rule.
  let lay: Layout | null = null;
  for (let attempt = 0; attempt < MAX_ATTEMPTS && !lay; attempt++) lay = tryLayout(rng, d);
  if (!lay) throw new Error(`generateFloor: no layout found for depth ${depth}, seed ${seed}`);

  const size = lay.size;
  const start = lay.rooms[0];
  const boss = lay.rooms[lay.pathLen - 1];
  const startTile = centreY(start) * size + centreX(start);
  const bossTile = centreY(boss) * size + centreX(boss);

  // Steps 3-4: kinds, packs, props.
  const kinds = assignKinds(rng, d, lay);
  const special = new Uint8Array(size * size);
  special[startTile] = 1;
  special[bossTile] = 1;
  // TRIANGLES: the corners that were taken off in steps are cut clean (`RELIEF.cuts`, on). To
  // everything that is put down in a room a cut tile is wall: nothing stands or lies on half a
  // tile, no pack is centred on one, and a fire may stand against the slanting wall as against any.
  // (the shapes of rooms by dice of their own: the dungeon's own dice roll what they rolled)
  const backs: BackWall[] = [];
  let cut = RELIEF.cuts ? cutClean(size, lay.tiles, lay.corr, lay.rooms, kinds, lay.clips, new RNG((mixSeed(d, seed) ^ 0x3c0c7a11) >>> 0), backs) : undefined;
  // (and the walls of the corridors that run straight across the screen, where the layout has any)
  if (RELIEF.cuts && lay.corridors.some(c => c.across)) {
    cut ??= new Uint8Array(size * size);
    cutBands(size, lay.tiles, lay.corr, cut, lay.corridors);
  }
  const cuts = cut;
  const solidTiles = cuts ? lay.tiles.map((t, i) => (cuts[i] !== 0 ? T_WALL : t)) : lay.tiles;
  const st: Stage = {
    rng,
    kindRng: new RNG((mixSeed(d, seed) ^ 0x6a09e667) >>> 0),
    depth: d,
    size,
    tiles: solidTiles,
    rooms: lay.rooms,
    kinds,
    startTile,
    bossTile,
    clear: wallClearance(size, solidTiles),
    taken: new Uint8Array(size * size),
    noSolid: spread(size, lay.corr, 1),
    doorstep: spread(size, lay.corr, 2),
    keepOut: spread(size, special, 2),
    props: [],
    backs,
    cuts: cut !== undefined,
  };
  // Pillars and the treasure chests go in before the packs so packs can stand clear of them.
  placeBackWalls(st);
  placePillars(st);
  placeTreasureChests(st);
  // (THE MIX: the lever in its nook, before the packs, which stand clear of it. A nook with no tile for one is a dead end like any other, and nothing is gated.)
  const leverTile = lay.nook >= 0 ? placeLever(st, lay) : -1;
  if (leverTile < 0) lay.gated = -1;
  const packs = placePacks(st, lay);
  // Other solid props keep off the pack centres and the tiles around them.
  const packTiles = new Uint8Array(size * size);
  for (const p of packs) packTiles[Math.floor(p.y) * size + Math.floor(p.x)] = 1;
  const nearPack = spread(size, packTiles, 1);
  for (let i = 0; i < nearPack.length; i++) if (nearPack[i] === 1) st.noSolid[i] = 1;
  placeBraziers(st);
  placeClusters(st);
  placeBonusChest(st);
  placeCellProps(st);
  placeLitter(st);
  unblockProps(st, packs);

  const variant = new Uint8Array(size * size);
  for (let i = 0; i < variant.length; i++) variant[i] = rng.int(0, 255);

  const rooms: Room[] = lay.rooms.map(r => ({ id: r.id, x: r.x0, y: r.y0, w: r.w, h: r.h, kind: kinds[r.id], path: r.path }));
  // (THE MIX: the rooms it marks. Nothing is written on a room where the map-maker does not mix.)
  if (lay.gated >= 0) rooms[lay.gated].gated = true;
  if (lay.gated >= 0 && lay.nook >= 0) rooms[lay.nook].nook = true;
  if (lay.locks >= 0) rooms[lay.locks].locks = true;
  for (const c of lay.corridors) if (c.pair) rooms[c.b].nextDoor = true;
  // (THE CRYPT: its cell blocks and their cells. Nothing is written on a room where its layout is off.)
  for (const r of lay.rooms) {
    if (r.block) rooms[r.id].block = true;
    if (r.role === 'cell') rooms[r.id].cell = true;
    if (r.court) rooms[r.id].court = true;
    if (r.crypt) rooms[r.id].crypt = true;
    if (r.row) rooms[r.id].row = r.row;
    // (FLOORS 3 AND 5 LONGER: the Stoker's way's rooms, the temple's)
    if (r.stoker) rooms[r.id].stoker = true;
    if (r.temple) rooms[r.id].temple = true;
  }
  const floor: Floor = {
    depth: d,
    seed,
    w: size,
    h: size,
    tiles: lay.tiles,
    variant,
    rooms,
    start: { x: centreX(start) + 0.5, y: centreY(start) + 0.5 },
    boss: { x: centreX(boss) + 0.5, y: centreY(boss) + 0.5 },
    packs,
    props: st.props,
  };
  if (cut) floor.cut = cut;
  if (lay.stoker) floor.stokerWay = { ...lay.stoker };
  // (FLOOR 4 LONGER: where the diggers' breach's ground was kept clear: its host, its first tile in the host's north wall; carved by
  // game/level.ts makeDungeon: game/diggers_breach_way.ts carveBreach)
  if (lay.breach) floor.breachAt = { host: lay.breach.host, x: lay.breach.drift.x0 + 1, y: lay.breach.drift.y1 + 1 };
  if (lay.gated >= 0 && leverTile >= 0) floor.levers = [{ x: leverTile % size, y: Math.floor(leverTile / size), room: lay.gated }];
  // (THE HEADSMAN'S YARD: the boss's hall squared, what stood in it taken away and the yard's own set down: game/yard.ts)
  if (yardHere) layYard(floor, boss.id);
  // Step 5: TERRACES AND STAIRS (relief.ts), laid last and by dice of their own: the rooms, the
  // corridors, the packs and the props are what they were before there was any height.
  if (RELIEF.on && !groundsNow) layTerraces(floor, lay.corr, new RNG((mixSeed(d, seed) ^ 0x7e44ace5) >>> 0));
  // (sunken floor, with dice of its own, after the terraces: a dungeon's terraces are the ones it had before there was any)
  // (THE PRISON'S FLOORS OPENED UP, floor 1: none, as today's has none: its look, the King's Tomb (render/tomb.ts), draws no sunken
  // floor, and its bigger rooms would take some)
  if (RELIEF.on && RELIEF.sunken && !groundsNow && !(openNow && d === 1)) laySunken(floor, lay.corr, new RNG((mixSeed(d, seed) ^ 0x051d0e11) >>> 0));
  // (THE TRAPS, traps.ts: from the second dungeon, by dice of their own. A treasure vault is sealed
  // with a word before the doors are laid, so that a sealed door stands in its way in.)
  const traps = TRAPS.on && DOORS.on && d >= TRAPS_FROM ? new RNG((mixSeed(d, seed) ^ 0x51ce7a95) >>> 0) : null;
  if (traps) sealVault(floor, traps);
  // Step 6: DOORS AND GATES (doors.ts), if the map-maker lays them (`DOORS.on`: off). They take no
  // dice: a door stands in every doorway the level has, and the boss's gate in the boss hall's.
  if (DOORS.on) floor.doors = layDoors(floor);
  // Step 7: THE TRAPS (traps.ts): one or two spike floors and one or two dart walls, after the doors.
  if (traps) {
    unsealDoorless(floor);
    const hazards = layHazards(floor, traps);
    if (hazards.length > 0) floor.hazards = hazards;
  }
  // (THE CRYPT, behind CRYPT_LITTER, off: more lying about on its deeper floors, laid last, by dice of its own)
  if (CRYPT_LITTER.on && d >= 1) moreLitter(floor, new RNG((mixSeed(d, seed) ^ 0x51ed270b) >>> 0));
  // (THE HEADSMAN'S YARD: nothing of the Crypt's lying about in it)
  const Y = floor.yard;
  if (Y) floor.props = floor.props.filter((p) => !((p.kind === 'bones' || p.kind === 'rubble') && p.x >= Y.x && p.x < Y.x + Y.n && p.y >= Y.y && p.y < Y.y + Y.n));
  // (THE CELL ROW: its door, its things and its monsters, laid last)
  if (lay.row) layRow(floor, lay);
  return floor;
}

/**
 * THE CELL ROW, LAID (game/cell_row_way.ts; the plan's 1c and 1d), once the floor is: none of the map-maker's doors in it (each
 * doorway's piers floor again), but the row's door, an ordinary door in the first courtyard's back wall; nothing of the floor's own
 * lying in it, nor a trap (its pieces are its own: godot/scripts/cell_row.gd); its record, `Floor.cellRow`; and its monsters by its
 * table, eight packs (Game.rowPack): each cell's prisoners in it, the keepers at the guard room's table, the turnkey and his four
 * warders before his desk.
 */
function layRow(f: Floor, lay: Layout): void {
  const R = lay.row!;
  const room = (id: number): RoomPlan => lay.rooms[id];
  const hallA = room(R.hallA);
  const guard = room(R.guard);
  const tk = room(R.turnkey);
  const dw = lay.corridors[R.doorWay].legs[0];
  const gw = lay.corridors[R.gateWay].legs[0];
  const Y0 = room(R.court1).y0;
  const ids = new Set([R.hallA, R.guard, R.hallB, R.turnkey, ...R.cells]);
  const x0 = hallA.x0 - 1;
  const x1 = tk.x1 + 1;
  const y0 = Math.min(...R.cells.map((id) => room(id).y0), guard.y0) - 1;
  const y1 = Y0 - 1;
  const inRect = (i: number): boolean => {
    const x = i % f.w;
    const y = Math.floor(i / f.w);
    return x >= x0 && x <= x1 && y >= y0 && y <= y1;
  };
  const doors = f.doors ?? [];
  const kept = doors.filter((d) => !ids.has(d.room) && !doorTiles(f, d).some(inRect));
  for (const d of doors) if (!kept.includes(d)) for (const i of doorPiers(f, d)) f.tiles[i] = T_FLOOR;
  const door = { kind: 'door' as const, room: R.hallA, alongX: true, near: false, a: dw.x0, plane: Y0, out: -1 as const };
  for (const i of doorPiers(f, door)) f.tiles[i] = T_WALL;
  kept.push(door);
  f.doors = kept;
  // (the vault's sealed door wants POWER, as floor 2's does today: the key from the row opens it as well, the plan's 1g)
  for (const d of kept) if (d.kind === 'worddoor') d.word = 'power';
  for (const r of f.rooms) if (r.sealed) r.sealed = 'power';
  f.props = f.props.filter((p) => !inRect(p.y * f.w + p.x));
  if (f.hazards) f.hazards = f.hazards.filter((h) => {
    for (let y = h.y; y < h.y + h.h; y++) for (let x = h.x; x < h.x + h.w; x++) if (inRect(y * f.w + x)) return false;
    return !(h.slot && inRect(h.slot.y * f.w + h.slot.x));
  });
  const cells = R.cells.map((id, i) => {
    const c = room(id);
    return { room: id, door: [c.x0 + 1, hallA.y0 - 1] as [number, number], hall: (i < 4 ? 'a' : 'b') as 'a' | 'b', what: c.fill!.what, n: c.fill!.n, deep: c.h === ROW.deepCell };
  });
  const rec: CellRowFloor = {
    hallA: R.hallA, guard: R.guard, hallB: R.hallB, turnkey: R.turnkey, cells,
    door: { x: dw.x0 + 1, y: Y0 - 1, a: dw.x0 },
    gate: { x: gw.x0, y: Y0 - 1 },
    front: Y0,
    rect: [x0, y0, x1, y1],
    ways: [[dw.x0, dw.y0, dw.x1, dw.y1], [gw.x0, gw.y0, gw.x1, gw.y1]],
  };
  f.cellRow = rec;
  cells.forEach((c, i) => {
    const r = room(c.room);
    if (c.what === 'empty') return;
    f.packs.push({ x: r.x0 + r.w / 2, y: r.y0 + r.h / 2, roomId: c.room, size: c.n, tier: 'normal', kind: c.what === 'irons' ? 'skeleton' : 'shade', row: { what: c.what, cell: i } });
  });
  // (the keepers at their table, by the guard room's middle; the turnkey before his desk, his warders two and two before him)
  f.packs.push({ x: guard.x0 + guard.w / 2, y: guard.y0 + 4.5, roomId: R.guard, size: 5, tier: 'normal', kind: 'cultist', row: { what: 'keepers' } });
  f.packs.push({ x: tk.x0 + 6, y: tk.y0 + 3.5, roomId: R.turnkey, size: 5, tier: 'elite', kind: 'skeleton', row: { what: 'turnkey' } });
}

/**
 * Whether dungeons are laid with terraces and stairs (`on`: a switch for the tests and the tools
 * that ask what a dungeon was before there was any height; the game leaves it on), and whether
 * with SUNKEN FLOOR as well (`sunken`), and whether the corners of rooms are CUT CLEAN with
 * triangles where they were taken off in steps (`cuts`). SUNKEN FLOOR IS ON SINCE VERSION 18.1:
 * the owner saw its picture and said (7 Oct 2026, 09:38) "Yes sounds good". THE CUTS ARE ON SINCE
 * VERSION 18.2: he was sent three real rooms, each as it was and as it would be (11:11, with
 * "Good to put out once it passes the full playtests?"), and said (11:28) "That’s good."
 * `across` (with `cuts`): some rooms are joined by CORRIDORS STRAIGHT ACROSS THE SCREEN. It has a
 * switch of its own because he was told it comes after the room shapes, with pictures of its own;
 * and with it the rooms of a dungeon are other rooms (the planner sets them down differently),
 * which the room shapes alone never do. ON SINCE VERSION 18.3: he was sent its picture at 12:00
 * (three stills of one real dungeon, with "Want it in? It would follow 18.2 as a small update of
 * its own, then the walls.") and said (12:39) "Let’s try it out".
 */
export const RELIEF = { on: true, sunken: true, cuts: true, across: true };

/** Tile id at integer tile coordinates; T_VOID outside the map. */
export function tileAt(f: Floor, tx: number, ty: number): number {
  if (tx < 0 || ty < 0 || tx >= f.w || ty >= f.h) return T_VOID;
  return f.tiles[ty * f.w + tx];
}
