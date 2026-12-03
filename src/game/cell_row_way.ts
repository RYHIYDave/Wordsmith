// FLOOR 2 LONGER, WITH THE CELL ROW (docs/gameplay/cell_row_and_diggers_breach.md, card 6; his words, 30 Nov 2026: “Level 9 is
// absolutely the best level.  It's really big”, “I just like being in the levels for a while and getting a feel for them.”; his pick,
// floors “13–15 minutes (Recommended)”; and to the plan's films of the cell row: “Yes, build it in (Recommended)”). The prison's
// grounds five courtyards across (from four), three deep, he comes in on the first row, the yard at the far corner; four branches
// (the vault off the last row, two lairs, a side room) on the west and south sides only; three rooms of elites; the budget a
// quarter more; and THE CELL ROW, the condemned's block, along the north side of the first row: in by a door in the first
// courtyard's back wall, out by the turnkey's gate in the fifth's. Its rooms (hall A, the guard room, hall B, the turnkey's room,
// eight cells), its ways, its door and his gate are laid by game/dungeon.ts planOpen (planRow); its monsters by its own table
// (`fillRow`), not by the budget's dice (game.ts rowPack). The Godot game lays the rest (godot/scripts/cell_row.gd).
// For the Godot game, which takes its floors from here (tools/godot_export.ts): written beside the floor as it is, godot/assets/
// floor2v3/, its look floor2v3, picked by the Godot game's LONGER switch for floor 2, off until his yes to its pictures. Here, off:
// floor 2 as it is; WS_CELL_ROW=1 puts it on for the export (tools/godot_switches.ts).

export const CELL_ROW = { on: false };

/** Whether floor `depth` is laid with the cell row (floor 2, the grounds, with the switch on). */
export function cellRowHere(depth: number): boolean {
  return CELL_ROW.on && Math.floor(depth) === 2;
}

/** The row's measures, tiles (the plan, 1b and 1c). */
export const ROW = {
  /** The grounds' courtyards across (OPEN_HALL's four stay for any other open floor). */
  cols: 5,
  /** Rock between the halls' front walls and the courtyards' back walls: the length of the row's door's way and of his gate's. */
  front: 4,
  hallLen: 27,
  hallDeep: 4,
  /** A cell: across, deep (the deep cell 4); rock between a cell and its hall, and between two cells. */
  cellW: 4,
  cellDeep: 3,
  deepCell: 4,
  rock: 3,
  /** The guard room: deep (its back wall 5 further back than the halls'), long. */
  guardDeep: 9,
  guardLen: [9, 16] as const,
  /** The turnkey's room. */
  tkW: 11,
  tkDeep: 9,
  /** Rooms of elites (from two); the budget's share (a quarter more). */
  elites: 3,
  budget: 1.25,
};

/** Which room of the row a room is. */
export type RowPart = 'hallA' | 'guard' | 'hallB' | 'turnkey' | 'cell';

/** What is in a cell (the row's table, 1d): `irons` dead in irons, `shades`, or none. */
export interface CellFill {
  what: 'irons' | 'shades' | 'empty';
  n: number;
}

/**
 * THE ROW'S TABLE (1d), shuffled by the floor's dice within its rules: hall A's first cell always two dead in irons; its other three
 * three in irons, three shades and an empty one, the second never the three in irons (two cells of irons never side by side);
 * hall B's four the deep cell's four in irons, three shades, two in irons and an empty one.
 */
export function fillRow(next: () => number): { a: CellFill[]; b: CellFill[] } {
  const shuffle = <T>(list: T[]): T[] => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  let rest: CellFill[];
  do rest = shuffle([{ what: 'irons', n: 3 }, { what: 'shades', n: 3 }, { what: 'empty', n: 0 }] as CellFill[]);
  while (rest[0].what === 'irons');
  const b = shuffle([{ what: 'irons', n: 4 }, { what: 'shades', n: 3 }, { what: 'irons', n: 2 }, { what: 'empty', n: 0 }] as CellFill[]);
  return { a: [{ what: 'irons', n: 2 }, ...rest], b };
}

/** The pace of the dead in irons (tiles a second: the skeleton's is 3). */
export const IRONS_PACE = 2.2;
/** THE TURNKEY'S NAME: Story's to write; this until then (the plan, 1f). */
export const TURNKEY_NAME = 'THE TURNKEY';

/**
 * THE ROW AS THE GODOT GAME TAKES IT (layout.json `cellRow`): its rooms by part, its cells (each its room, the tile of its door in
 * its hall's back wall, what is in it), the row's door (a door in the first courtyard's back wall: the floor's DoorSpot), his gate
 * (its three tiles in the fifth courtyard's back wall, `y` the wall's row, the face's line `y + 1`), the line of the courtyards'
 * back walls (`front`: the first row's top), and the whole of it (`rect`: x0, y0, x1, y1, tiles, inclusive), what stands as a
 * block from outside and is drawn from inside.
 */
export interface CellRowFloor {
  hallA: number;
  guard: number;
  hallB: number;
  turnkey: number;
  cells: { room: number; door: [number, number]; hall: 'a' | 'b'; what: CellFill['what']; n: number; deep: boolean }[];
  door: { x: number; y: number; a: number };
  gate: { x: number; y: number };
  front: number;
  rect: [number, number, number, number];
  /** The ways from the courtyards into the row (its door's and his gate's), kept as ground in the look: x0, y0, x1, y1. */
  ways: [number, number, number, number][];
}
