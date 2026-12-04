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

import type { PackSpot, Room } from './types';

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

/**
 * THE GROUNDS' PACKS KEPT TO TODAY'S SIZE AND SPREAD (the floors plan, docs/gameplay/floors_1_to_10.md: “More ground before more
 * monsters”, and no pack bigger than today's biggest, as floors 3 and 5 have it): on floor 2 laid with the row, once its monsters are
 * spawned (Game.spawnMonsters, after every draw of the floor's dice, so that the rest of the floor is as it was):
 *   `most`: no pack of the grounds bigger than floor 2's biggest today (10); a bigger one's last ones taken off.
 *   `crowd`: no more monsters within `near` tiles of one than today's most (15) and a seventh more; while there are, one pack of the
 *   room the crowd is in (the one whose going leaves the least crowd, the first of those) goes, as it stands, to a plain room of the
 *   grounds (not the row's), at the spot where it makes the least crowd and stands furthest from any other (then nearest where it
 *   was). With seed 3 (godot/assets/floor2v3): pack 6's eleventh bat taken off; pack 29, eight bats, from room 29 to room 15.
 */
export const ROW_SPREAD = { most: 10, crowd: 17, near: 8 };

interface SpreadBody {
  packId: number;
  x: number;
  y: number;
  boss: boolean;
}

/** The most monsters within ROW_SPREAD.near of one of `list`, and that one (the first of the most). */
function crowdOf<M extends SpreadBody>(list: readonly M[]): { n: number; at: M | null } {
  let best = { n: 0, at: null as M | null };
  for (const m of list) {
    let c = 0;
    for (const o of list) if (Math.hypot(m.x - o.x, m.y - o.y) < ROW_SPREAD.near) c++;
    if (c > best.n) best = { n: c, at: m };
  }
  return best;
}

/** Whether `a` comes before `b`, the first number that differs deciding. */
function before(a: readonly number[], b: readonly number[]): boolean {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i];
  return false;
}

/** Floor 2 with the row: its grounds' packs kept to today's size and spread (ROW_SPREAD). `monsters` and `packs` are changed in place. */
export function spreadRow<M extends SpreadBody>(monsters: M[], rooms: readonly Room[], packs: PackSpot[], walk: Uint8Array, w: number): void {
  const grounds = (pid: number): boolean => pid >= 0 && pid < packs.length && !packs[pid].row && packs[pid].tier !== 'champion';
  // NO PACK BIGGER THAN TODAY'S BIGGEST
  const seen = new Map<number, number>();
  for (let i = 0; i < monsters.length; i++) {
    const m = monsters[i];
    if (m.boss || !grounds(m.packId)) continue;
    const k = (seen.get(m.packId) ?? 0) + 1;
    seen.set(m.packId, k);
    if (k > ROW_SPREAD.most) monsters.splice(i--, 1);
  }
  // NO CROWD PAST TODAY'S
  for (let guard = 0; guard < 4; guard++) {
    const all = monsters.filter((m) => !m.boss);
    const top = crowdOf(all);
    if (top.n <= ROW_SPREAD.crowd || !top.at || !grounds(top.at.packId)) return;
    const from = packs[top.at.packId].roomId;
    const room = rooms.find((r) => r.id === from);
    if (!room) return;
    let pick = -1;
    let least = Infinity;
    for (let pid = 0; pid < packs.length; pid++) {
      if (!grounds(pid) || packs[pid].roomId !== from) continue;
      const n = crowdOf(all.filter((m) => m.packId !== pid)).n;
      if (n < least) {
        least = n;
        pick = pid;
      }
    }
    if (pick < 0) return;
    const moving = all.filter((m) => m.packId === pick);
    const rest = all.filter((m) => m.packId !== pick);
    const x0 = moving[0].x;
    const y0 = moving[0].y;
    const cx = room.x + room.w / 2;
    const cy = room.y + room.h / 2;
    let best: { key: number[]; room: number; x: number; y: number } | null = null;
    for (const r of rooms) {
      if (r.kind !== 'normal' || r.row || r.id === from) continue;
      for (let ty = r.y + 1; ty < r.y + r.h - 1; ty++) {
        for (let tx = r.x + 1; tx < r.x + r.w - 1; tx++) {
          const pts: [number, number][] = [];
          for (const m of moving) {
            const x = tx + 0.5 + (m.x - x0);
            const y = ty + 0.5 + (m.y - y0);
            if (!(x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) || walk[Math.floor(y) * w + Math.floor(x)] !== 1) break;
            pts.push([x, y]);
          }
          if (pts.length < moving.length) continue;
          let near = Infinity;
          let local = 0;
          for (const [px, py] of pts) {
            let c = 0;
            for (const o of rest) {
              const d = Math.hypot(px - o.x, py - o.y);
              near = Math.min(near, d);
              if (d < ROW_SPREAD.near) c++;
            }
            local = Math.max(local, c);
          }
          const key = [local + pts.length, -near, Math.hypot(tx - cx, ty - cy), r.id, tx, ty];
          if (!best || before(key, best.key)) best = { key, room: r.id, x: tx + 0.5, y: ty + 0.5 };
        }
      }
    }
    if (!best) return;
    for (const m of moving) {
      m.x = best.x + (m.x - x0);
      m.y = best.y + (m.y - y0);
    }
    packs[pick].roomId = best.room;
    packs[pick].x = best.x;
    packs[pick].y = best.y;
  }
}
