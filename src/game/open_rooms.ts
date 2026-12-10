// THE PRISON'S FLOORS OPENED UP: FEWER HALLWAYS, BIGGER ROOMS (his words, 9 Dec 2026: “I want less hallways and bigger rooms for
// these indoor levels.  The wall problem is still bothering me.  Give the player more room and less constriction.  Less time spent
// close to the front wall, more time in the "open".”). The walled floors laid by the Crypt's map-maker (game/dungeon.ts): floor 1
// (its remade floor, game/levels2.ts) and floors 3, 4 and 5 (each laid longer, game/longer_floors.ts). Behind its switch, off; off,
// every floor is laid exactly as today (not a die more is thrown).
// On, on each of those floors:
//   ROOMS BIGGER: a plain room 12 to 18 tiles a side, a great one up to 21 (from 7 to 14); a guardian's lair and the boss's hall
//     bigger too, a vault a little; the lever's nook as it is. A cell block's hall wider (9 or 10 across, from 6 to 8), its cells
//     as they are.
//   FEWER ROOMS on the main way, so that the walk to the stairs is about today's: what was walked along hallways is walked across
//     rooms now (`path`, `stoker`, `temple`, `ossuary`).
//   FEWER, SHORTER HALLWAYS: most rooms set down next door to the last (`pair`), most of those joined by a BREACH, the rock between
//     them knocked out along all but a tile at either end of the side they share (`breach`): two rooms made one wide space, each
//     still a room; the rest joined by a hallway 4 or 5 tiles long (`gapMax`), never a long one, seldom one that bends (`elbow`)
//     or runs across the screen (`across`). A hallway is three tiles wide, as every hallway is.
//   THE SAME FIGHTS: the floor's monster budget as it is; a room holds the packs its size calls for (up to `packs`), so the same
//     packs stand in fewer, bigger rooms; THE GREAT ROOMS GIVEN SHAPE: pillars in rows down a big room's length (`colonnade`), so
//     that it reads as a hall and not as an empty floor; terraces, cut corners and eight-sided halls as every room may have them.
// Every special piece is laid as it is: the Stoker's arena and its hallway, the temple's door and its keybearers' ground, the
// diggers' breach, the boss's halls, the side crypt, the lever and its gate, the room that locks.
// For the Godot game, which takes its floors from here (tools/godot_export.ts, tools/godot_record.mjs, tools/godot_looks.ts): the
// opened floors are written beside the others (godot/assets/floor<N>v4/, their looks floor<N>v4*), and the Godot game's OPEN_ROOMS
// switch picks them (main.gd), off until his yes to their pictures. WS_OPEN_ROOMS=1 puts it on for the export
// (tools/godot_switches.ts).
export const OPEN_ROOMS = {
  on: false,
  floors: [1, 3, 4, 5] as number[],
  /** Room sizes by class, [long lo, long hi, short lo, short hi] (tiles). */
  size: {
    small: [17, 20, 16, 18],
    medium: [20, 24, 18, 22],
    hall: [23, 27, 21, 24],
    lair: [18, 21, 16, 19],
    vault: [12, 13, 11, 12],
  } as Record<string, [number, number, number, number]>,
  /** Tiles more each way by floor (1 to 5), as the Crypt opens up the deeper it goes (index 0 unused). */
  grow: [0, 0, 0, 1, 3, 3] as number[],
  /** A cell block's hall: its length as it is, its width this. */
  blockShort: [9, 10] as [number, number],
  /** Rooms on the main way, more (+) or fewer (-) than the floor lays today. */
  path: { 1: -2, 3: -2, 4: -3, 5: -4 } as Record<number, number>,
  /** Floor 3: the Stoker's way's rooms (9 today). Floor 5: the temple's rooms after the door (5 today). Floor 4: its main way's rooms more (6 today). */
  stoker: 5,
  temple: 3,
  ossuary: 4,
  /** Of the rooms set down: next door to the last; of those, joined by a breach. */
  pair: 0.8,
  breach: 1,
  /** A hallway's length (tiles of rock between the rooms), and the share that bend or run across the screen. */
  gapMax: 5,
  elbow: 0.08,
  across: 0.04,
  /** (a combo floor's ways round, floors 1, 4 and 5) A way round by a hallway of this many tiles at the most where one can be laid. */
  loopMax: 12,
  /**
   * NO LONG WAY ROUND (his pick, 10 Dec 2026, of floor 1's long hallway down its west side, which went round from a side room to the
   * main way with nothing in it: “Cut it, add a reward (Recommended)”): where a way round can only be closed by a hallway longer than
   * `loopMax`, that hallway is not laid; its rooms stay, a wing off the main way, and a treasure room is set at the wing's end
   * (dungeon.ts wingReward), so that every dead-end wing ends in a reward.
   */
  wing: true,
  /** The most packs a room holds (three today): it begins with two, and the floor's budget brings the rest, as today. */
  packs: 6,
  /**
   * PLAIN ROOMS: so many rooms of the main way joined by hallways only (none next door to them, none breached): the lever's gate may
   * stand in the way into one, and one of the elite rooms, which may lock, is one.
   */
  plain: 2,
  /**
   * Floor 1: its monster budget times this, for the fights its long hallways had (a small one in every leg of 8 tiles or more). (1.35
   * till 10 Dec 2026; 1.55 with the long way round cut, `wing`, whose hallway's fights are in its rooms now: about 100 monsters, as before)
   */
  first: 1.55,
  /** A room this big each way or more has pillars in rows down its length (the colonnade); `apart` tiles between two in a row. */
  colonnade: { min: 15, apart: 5, inset: 4 },
  /** The map's largest span either way (dungeon.ts SPAN_MAX 160; 220 on the longer floors). */
  span: 240,
};

/** Whether floor `depth` is laid opened up (its own switch, and one of its floors). */
export function openRooms(depth: number): boolean {
  return OPEN_ROOMS.on && OPEN_ROOMS.floors.includes(depth);
}
