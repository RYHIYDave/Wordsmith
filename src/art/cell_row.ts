// FLOOR 2'S CELL ROW, THE PLACE (docs/gameplay/cell_row_and_diggers_breach.md, 1h 1 to 7): the condemned's block inside, its halls,
// its cells and their doors, the guard room, the turnkey's room and his gate. Behind the Godot switch CELL_ROW_LOOK (scripts/
// cell_row.gd), off; nothing of the game imports this but the bake (tools/godot_bake_cell_row.ts).
//
// ALL IN FLOOR 2'S NIGHT, OF THE GROUNDS' OWN STONE (art/grounds.ts GROUNDS_KIT): the gaoler's room's walls inside (80 high,
// fading in four steps as the game's), its square worn flags; light from the upper left (a face along x turned to screen-left and
// lit, one along y to screen-right and in shade); seams a deep indigo, never black; nothing cyan; the pink burning to gold only
// on the enemy (the eyes in the grilles, drawn by the game over the leaf: `GRILLE`); the torches and braziers an honest orange.
// Picture pixels, two to a game pixel; a tile a diamond 64 x 32; a wall tile's face 32 across.
//
//   wall(kind, alongX, f)   THE HALLS' AND ROOMS' WALLS a tile at a time, anchored as the game's (the tile's top vertex): bare
//                           stone; a torch in its bracket with the soot over it (four frames of its fire); empty irons hung on a
//                           ring; a small barred hatch on the night, the moon grey on its sill; strokes scratched in fives; in a
//                           cell, a chain and empty shackles; in the guard room, its rack of cudgels and irons; in the turnkey's
//                           room, his board of pegs, every peg empty; and THE DOORWAY of a cell, its dressed jambs and its big
//                           lintel block, the way through left open (what is behind it is drawn behind it)
//   leaf(alongX, state)     THE CELL DOOR'S LEAF, low, heavy oak, three iron straps from big hinges, studded, a lock plate with a
//                           hasp and ring, a grille of four bars at head height: shut; the rattle's four frames (the leaf jolting
//                           in its frame, the ring swinging); banging open (flung out, slammed flat against the wall, a rebound, the
//                           settle); open, flat against the wall beside the doorway. Anchored at the door tile's top vertex.
//   dust(kind, f)           the dust shaken from the door's head as it rattles, and its burst as it bangs open
//   floor(kind, tx, ty)     the flags; straw on them (a cell's, a drift); the gutter along a back wall's foot, straw in it
//   pieces                  the guard room's long table (its black candles) and benches (one kicked over), a stool, the
//                           turnkey's high desk with the great ledger open (grey rules, no letters) and his stool, a pallet of
//                           boards; and the grounds' own brazier, pail, urn and barrel in the night's colours
//   gate(alongX, raise)     HIS GATE: the grounds' gatehouse round its arch (art/grounds.ts gatehouse) and its portcullis at a
//                           height; GATE_RISE its rise in 1.1 s, the Headsman's yard gate's fall run the other way (art/yard_gate.ts
//                           YARD_GATE_DROP): the winch takes the weight with a jolt, hauls it up in surges, each caught on the
//                           pawl, slowing as it goes, and it clanks home into its slot

import { Px } from '../engine/px';
import type { Light, Sprite } from '../engine/px';
import { Iso } from './isokit';
import { GRAIN, hash } from './kit';
import { EMBER } from './props';
import { FLAME } from './mkit';
import { Flat, STRIP } from './gates';
import type { Strip } from './gates';
import { GROUNDS_KIT, inRound } from './grounds';

const K = GROUNDS_KIT;
type R5 = readonly [string, string, string, string, string];
const STONE = K.STONE as R5;
const TIMBER = K.TIMBER as R5;
const IRON = K.IRON as R5;
const STRAW = K.STRAW as R5;
const SEAM = K.SEAM;
const VOID = K.VOID;
const TW = K.TW;
const TH = K.TH;
const HALF = K.HALF;
const clampK = K.clampK;
const mixC = K.mixC;
const mod = K.mod;
/** The cell doors' oak: the darkest of the three looks shown him (docs/mockups/floor2_look look B), under the moon. */
const OAK: R5 = ['#120c16', '#1e1524', '#2b1f30', '#3a2a3c', '#4e3a4c'];
/** The black candles' wax, and a page of the ledger (grey, its rules a step darker). */
const WAX: R5 = ['#08060c', '#0f0c16', '#18131f', '#241d2c', '#3a3044'];
const PAGE: R5 = ['#3c3846', '#56505e', '#6e6878', '#8a8494', '#a29cac'];
const SACKC: R5 = ['#1a141e', '#241c28', '#332834', '#463846', '#5a4a56'];
/** Dust in the dark: grey-lilac, as the figures' dust (art/cell_row_figs.ts). */
const DUST = ['#2e2a3a', '#4a4256', '#6a6070', '#8a8090'] as const;
const FIRE = EMBER;

/** How high a wall stands, and its top that fades (the gaoler's room's: art/grounds.ts GAOL_WALL, GAOL_FADE). */
export const ROW_WALL = 80;
const FADE = 24;
const FADE_STEPS = K.FADE_STEPS;
/** A cell's doorway: across the face from `DOOR_U0` to `DOOR_U1` (its jambs the rest of the tile), `DOOR_UP` high, its lintel over it. */
export const DOOR_U0 = 3;
export const DOOR_U1 = 29;
export const DOOR_UP = 52;
const LINTEL = 12;
/** The leaf's grille, on the leaf (s across it from the hinge, up from its foot), for the eyes the game lights in it. */
export const GRILLE = { s0: 8, s1: 18, up0: 33, up1: 42 };

// =================================================================================================
// THE WALLS

export type RowWallKind = 'bare' | 'torch' | 'irons' | 'hatch' | 'tallies' | 'shackles' | 'rack' | 'pegs' | 'door';
export const ROW_WALL_KINDS: readonly RowWallKind[] = ['bare', 'torch', 'irons', 'hatch', 'tallies', 'shackles', 'rack', 'pegs', 'door'];
/** How many frames a kind has (the torch's fire). */
export const WALL_FRAMES: Readonly<Record<RowWallKind, number>> = { bare: 1, torch: 4, irons: 1, hatch: 1, tallies: 1, shackles: 1, rack: 1, pegs: 1, door: 1 };

/** What is set into the face at (du from the tile's middle, up): a colour, or null for the stone. `lit` the face in the light. */
type Bay = (du: number, up: number, lit: boolean) => string | null;
const dn = (lit: boolean): number => (lit ? 0 : 1);
/** A ring of iron as a rod is: on its rim at (cx, cy), r across. */
function onRing(du: number, up: number, cx: number, cy: number, r: number, squash = 1): number {
  return Math.abs(Math.hypot(du - cx, (up - cy) / squash) - r);
}
/** A chain hanging from (x0, y0) to (x1, y1) with a sag: whether (du, up) is on it, and which link (for its tone). */
function chainAt(du: number, up: number, x0: number, y0: number, x1: number, y1: number, sag: number): number | null {
  const lo = Math.min(x0, x1);
  const hi = Math.max(x0, x1);
  if (Math.abs(x1 - x0) < 0.5) {
    if (Math.abs(du - x0) > 1 || up > Math.max(y0, y1) || up < Math.min(y0, y1)) return null;
    const link = Math.floor((Math.max(y0, y1) - up) / 2);
    return link % 2 === 0 ? (du === x0 ? 0 : -1) : du === x0 ? 1 : null;
  }
  if (du < lo || du > hi) return null;
  const f = (du - x0) / (x1 - x0);
  const y = y0 + (y1 - y0) * f - sag * Math.sin(Math.PI * f);
  const link = Math.floor(Math.abs(du - x0) / 2);
  if (Math.abs(up - y) < 0.7) return link % 2;
  if (link % 2 === 0 && Math.abs(up - y) < 1.4) return -1;
  return null;
}
/** An open shackle: a horseshoe of iron, its mouth down, at (cx, cy). */
function shackleAt(du: number, up: number, cx: number, cy: number, lit: boolean): string | null {
  const d = onRing(du, up, cx, cy, 2.6, 1.15);
  if (d < 0.75 && up >= cy - 1.2) return IRON[clampK((du < cx ? 4 : 3) - dn(lit) - (up < cy ? 1 : 0))];
  if (d < 0.75) return IRON[clampK(2 - dn(lit))];
  return null;
}
const BAYS: Partial<Record<RowWallKind, (f: number) => Bay>> = {
  // A TORCH IN ITS BRACKET: a plate on the stone, an arm, a cup, the torch leaning out; its fire; the soot it has laid over the stone
  torch: (f) => (du, up, lit) => {
    if (Math.abs(du) <= 2 && up >= 34 && up <= 41) return Math.abs(du) === 2 || up === 34 || up === 41 ? IRON[1] : IRON[clampK(3 - dn(lit))];
    if (du === 0 && (up === 36 || up === 39)) return IRON[4];
    if (up >= 37 && up <= 38 && du >= 2 && du <= 5) return IRON[up === 38 ? 3 : 1];
    if (up >= 39 && up <= 42 && du >= 4 && du <= 8 && Math.abs(du - 6) <= (up - 37) / 2) return up === 42 ? IRON[4] : IRON[clampK(2 - dn(lit) + (du < 6 ? 1 : 0))];
    // (the torch: a stick of timber leaning out, its head bound in pitch-soaked rag)
    if (up >= 40 && up <= 52) {
      const cx = 6 + (up - 40) * 0.2;
      if (Math.abs(du - cx) <= 1) return up >= 48 ? (du < cx ? '#2a1a1a' : '#1c1014') : TIMBER[du < cx ? 4 : 2];
    }
    // (its fire: tongues licking up, four frames, never two the same)
    const fx = 8.6 + Math.sin(f * 1.7) * 0.6;
    const base = 51;
    if (up >= base && up <= base + 14) {
      const h = (up - base) / 14;
      const sway = Math.sin(h * 3 + f * 1.9) * (1 + h * 1.6) + (hash(f, Math.floor(up / 2), 811) - 0.5) * 1.4 * h;
      const w = (1 - h) * 3.4 + 0.4 - (hash(f, up, 812) > 0.8 ? 0.8 : 0);
      const d = Math.abs(du - fx - sway);
      if (d <= w) {
        if (d < w * 0.35 && h < 0.5) return FIRE[4];
        if (d < w * 0.6 && h < 0.7) return FIRE[3];
        if (h < 0.85) return FIRE[2];
        return FIRE[1];
      }
    }
    // (sparks, one or two a frame, over the fire)
    if (up > base + 14 && up < base + 22 && Math.round(fx + (hash(f, 1, 813) - 0.5) * 8) === du && Math.round(base + 15 + hash(f, 2, 813) * 6) === up) return FIRE[3];
    return null;
  },
  // EMPTY IRONS HUNG ON A RING: a staple in the stone, a big ring through it, a pair of cuffs on their chain hung over it
  irons: () => (du, up, lit) => {
    if (Math.abs(du) <= 1 && up >= 56 && up <= 58) return IRON[up === 58 ? 4 : 2];
    const r = onRing(du, up, 0, 53, 3.2);
    if (r < 0.7) return IRON[clampK((du < 0 ? 4 : up < 53 ? 2 : 3) - dn(lit))];
    for (const [x1, y1] of [[-5, 38], [5, 36]] as const) {
      const c = chainAt(du, up, du < 0 ? -2 : 2, 50, x1, y1 + 4, 0);
      if (c !== null && ((du < 0 && x1 < 0) || (du > 0 && x1 > 0))) return c === -1 ? SEAM : IRON[clampK(3 - c - dn(lit))];
    }
    const s = shackleAt(du, up, -5, 37, lit) ?? shackleAt(du, up, 5, 35, lit);
    if (s) return s;
    // (the rust run down the stone from the ring)
    if (Math.abs(du + 1) <= 0 && up < 50 && up > 44 && hash(du, up, 821) > 0.4) return '#2a1a2e';
    return null;
  },
  // IN A CELL: a staple low in the back wall, a chain from it slumped to the floor, its shackles lying open at the wall's foot
  shackles: () => (du, up, lit) => {
    if (Math.abs(du + 6) <= 1 && up >= 28 && up <= 30) return IRON[up === 30 ? 4 : 2];
    const r = onRing(du, up, -6, 26, 2.2);
    if (r < 0.65) return IRON[clampK((du < -6 ? 4 : 2) - dn(lit))];
    const c = chainAt(du, up, -5, 24, 7, 6, 9) ?? chainAt(du, up, -7, 24, -11, 5, 2);
    if (c !== null) return c === -1 ? SEAM : IRON[clampK(3 - c - dn(lit))];
    const s = shackleAt(du, up, 9, 4, lit) ?? shackleAt(du, up, -12, 3.5, lit);
    if (s) return s;
    return null;
  },
  // THE GUARD ROOM'S RACK: two uprights and their rails; three cudgels stood in it, iron-banded; a set of irons on its peg
  rack: () => (du, up, lit) => {
    const t = (k: number): string => TIMBER[clampK(k - dn(lit))];
    if ((Math.abs(du + 11) <= 1 || Math.abs(du - 11) <= 1) && up >= 6 && up <= 48) return t(du === -12 || du === 10 ? 4 : 2);
    if (du >= -12 && du <= 12 && (up === 44 || up === 45 || up === 16 || up === 17)) return up % 2 ? t(4) : t(1);
    // (the cudgels, leaning, their heads up, banded)
    for (const [x0, lean] of [[-7, 0.12], [-2, -0.05], [3, 0.08]] as const) {
      if (up < 8 || up > 50) continue;
      const cx = x0 + (up - 8) * lean;
      const head = up > 38;
      const w = head ? 1.6 : 0.9;
      if (Math.abs(du - cx) <= w) {
        if (head && (up === 41 || up === 46)) return IRON[clampK(3 - dn(lit))];
        if (head && up === 50) return t(4);
        return du < cx ? t(4) : t(2);
      }
    }
    // (a set of irons hung on the rack's peg at its right end)
    if (du >= 7 && du <= 9 && up === 40) return IRON[3];
    const c = chainAt(du, up, 8, 39, 8, 28, 0);
    if (c !== null) return c === -1 ? SEAM : IRON[clampK(3 - c - dn(lit))];
    const s = shackleAt(du, up, 8, 26, lit);
    if (s) return s;
    return null;
  },
  // THE TURNKEY'S BOARD OF PEGS: every peg empty (the keys are on his ring); the wood under each a shade paler, where one hung
  pegs: () => (du, up, lit) => {
    if (Math.abs(du) > 12 || up < 30 || up > 50) return null;
    const t = (k: number): string => TIMBER[clampK(k - dn(lit))];
    if (up === 50 || up === 30 || Math.abs(du) === 12) return up === 50 ? t(4) : t(0);
    // (two rows of pegs)
    for (const py of [44, 36]) {
      for (let i = 0; i < 5; i++) {
        const px = -9 + i * 4.5 + (py === 36 ? 2 : 0);
        if (Math.abs(du - px) < 0.6 && up === py) return IRON[clampK(4 - dn(lit))];
        if (Math.abs(du - px) < 0.6 && up === py - 1) return IRON[1];
        // (where a ring of keys hung: an outline paler than the sooted board)
        const d = onRing(du, up, px, py - 4, 2.2);
        if (d < 0.5 && py - 4 < up) return t(3);
      }
    }
    if ((up - 30) % 5 === 0) return t(1);
    return t(2);
  },
};
/** The doorway's stone: dressed jambs, a big lintel block, the way through clear. */
function doorBay(du: number, up: number, lit: boolean): string | null | 'clear' {
  const u = du + 16;
  if (u >= DOOR_U0 && u < DOOR_U1 && up < DOOR_UP) return 'clear';
  // (the lintel: one great block over the way, its face dressed, its ends bedded into the jambs)
  if (up >= DOOR_UP && up < DOOR_UP + LINTEL) {
    if (up === DOOR_UP + LINTEL - 1) return SEAM;
    if (up === DOOR_UP) return STONE[clampK(1 - dn(lit))];
    if (u === 0 || u === 31) return SEAM;
    if (up === DOOR_UP + LINTEL - 2) return STONE[clampK(4 - dn(lit))];
    if (hash(u >> 1, up >> 1, 831) < 0.06) return STONE[clampK(1 - dn(lit))];
    return STONE[clampK(3 - dn(lit))];
  }
  // (the jambs: tall dressed stones, quoined)
  if (u < DOOR_U0 || u >= DOOR_U1) {
    const course = Math.floor(up / 13);
    const lv = up % 13;
    if (lv === 12) return SEAM;
    const inner = u === DOOR_U0 - 1 || u === DOOR_U1;
    if (inner) return lit ? (u === DOOR_U1 ? STONE[2] : STONE[4]) : u === DOOR_U1 ? STONE[1] : STONE[3];
    return STONE[clampK((course % 2 ? 3 : 2) - dn(lit) - (lv === 0 ? 1 : 0))];
  }
  return null;
}
/** The hatch on the night (art/grounds.ts gaolTile's), and the tallies. */
function grounds(kind: RowWallKind, du: number, up: number, u: number, lit: boolean): string | null {
  if (kind === 'hatch' && Math.abs(du) <= 6 && up >= 50 && up <= 66) {
    if (Math.abs(du) === 6 || up === 50 || up === 66) return up === 50 ? K.PUDDLE[2] : SEAM;
    if (du === -3 || du === 0 || du === 3) return IRON[lit ? 3 : 2];
    if (up === 58) return IRON[2];
    return up < 54 ? K.PUDDLE[1] : '#0a0c1e';
  }
  if (kind === 'tallies' && K.tallyAt(u, up - 8)) return STONE[clampK(3 - dn(lit))];
  return null;
}
/** A wall tile of the row: `kind`, along x (lit) or along y, frame `f`. Its picture is the game's wall tile's (art/grounds.ts gaolTile). */
export function rowWall(kind: RowWallKind, alongX: boolean, seed: number, f = 0): Sprite {
  const H = ROW_WALL;
  const p = new Px(TW, TH + H);
  const iso = new Iso(p, HALF, H);
  const tops = new Map<number, number>();
  const bay = BAYS[kind]?.(f);
  const clear: [number, number][] = [];
  const soot = kind === 'torch';
  const shade = (u0: number, v: number, w: number, h: number, px: number, py: number): string | null => {
    if (v === 0) tops.set(px, py);
    const lit = alongX;
    const u = lit ? u0 : w - 1 - u0;
    const up = h - 1 - v;
    const du = u - 16;
    if (kind === 'door') {
      const d = doorBay(du, up, lit);
      if (d === 'clear') {
        clear.push([px, py]);
        return SEAM;
      }
      if (d) return d;
    }
    const b = bay?.(du, up, lit);
    if (b) return b;
    const g = grounds(kind, du, up, u, lit);
    if (g) return g;
    let c: string;
    if (up < 8) c = up === 7 ? STONE[clampK(3 - dn(lit))] : STONE[clampK(1 - dn(lit))];
    else c = K.stoneAt(STONE, u + seed, up, lit, seed, 10);
    // (the soot a torch has laid over the stone above it: a dark fan, thickest over the fire)
    if (soot && up > 50) {
      const k = Math.max(0, 1 - Math.abs(du - 9) / (3 + (up - 50) * 0.45)) * Math.min(1, (up - 50) / 6) * (1 - (up - 50) / 40);
      if (k > 0.05) c = mixC(c, '#07060e', Math.min(0.85, k * (0.9 + 0.3 * K.fbm(du * 0.4, up * 0.3, 7))));
    }
    return c;
  };
  if (alongX) iso.left(0, 1, 1, 0, H, shade);
  else iso.right(1, 0, 1, 0, H, shade);
  for (const [x, y] of clear) p.erase(x, y);
  for (let x = 0; x < p.w; x++) {
    const top = tops.get(x);
    if (top === undefined) continue;
    for (let k = 0; k < FADE; k++) {
      const y = top + k;
      if (!p.get(x, y)) continue;
      // (what gives off light does not fade: the fire)
      if ((FIRE as readonly string[]).includes(p.get(x, y) as string)) continue;
      p.d[(y * p.w + x) * 4 + 3] = Math.round(255 * FADE_STEPS[Math.floor((k * 4) / FADE)]);
    }
  }
  const joint = alongX ? 0 : TW - 1;
  for (let y = 0; y < p.h; y++) p.erase(joint, y);
  const s = p.sprite(HALF, H, GRAIN);
  if (kind === 'torch') {
    // (the fire's light, from the tile's top vertex: game pixels; along y the face is mirrored)
    const [lx, ly] = iso.at(alongX ? 0.27 + 8.6 / 32 : 1, alongX ? 1 : 1 - (16 + 8.6) / 32, 58);
    s.lights = [{ x: lx / GRAIN, y: ly / GRAIN, r: 30 + (f % 2) * 2, color: FIRE[2], a: alongX ? 0.55 : 0.46 } as Light];
  }
  return s;
}

// =================================================================================================
// THE CELL DOOR'S LEAF

/** The leaf's size on the face: as wide as the way through, a pixel short of its head. */
const LEAF_W = DOOR_U1 - DOOR_U0;
const LEAF_H = DOOR_UP - 1;
/** What the leaf shows at (s across from the hinge, up), seen from the hall (`outer`) or from the cell; the ring swung `ring` px. */
function leafAt(s: number, up: number, outer: boolean, lit: number, ring: number): string | null {
  const k = (n: number): number => clampK(n + lit);
  // (the grille: its dark, its four bars, its frame; seen from either side)
  const g = GRILLE;
  if (s >= g.s0 && s <= g.s1 && up >= g.up0 && up <= g.up1) {
    if (s === g.s0 || s === g.s1 || up === g.up0 || up === g.up1) return IRON[k(up === g.up1 ? 2 : 1)];
    if ((s - g.s0) % 2 === 0 && s > g.s0 + 1 && s < g.s1 - 1) return IRON[k(s < 13 ? 2 : 1)];
    return null;
  }
  if (outer) {
    // (three straps from big hinges, studded, the strap ends split)
    for (const sy of [8, 24, 41]) {
      const reach = 21 + (sy === 24 ? -3 : 0);
      if (up >= sy - 1 && up <= sy + 1 && s <= reach) {
        if (s === reach && up !== sy) return null;
        if ((s - 2) % 4 === 0 && up === sy && s > 1) return IRON[k(4)];
        return up === sy + 1 ? IRON[k(3)] : up === sy - 1 ? IRON[k(1)] : IRON[k(2)];
      }
      // (the hinge's knuckle, proud of the edge)
      if (s <= 1 && up >= sy - 2 && up <= sy + 2) return IRON[k(s === 0 ? 2 : 1)];
    }
    // (the lock plate with its keyhole, the hasp over it, the ring hanging from it)
    if (s >= 20 && s <= 24 && up >= 19 && up <= 28) {
      if (s === 22 && (up === 23 || up === 24)) return VOID;
      if (s === 22 && up === 22) return '#06050c';
      return s === 20 || up === 28 ? IRON[k(3)] : s === 24 || up === 19 ? IRON[k(1)] : IRON[k(2)];
    }
    if (up >= 29 && up <= 31 && s >= 19 && s <= 23) return up === 31 ? IRON[k(2)] : IRON[k(1)];
    const rd = Math.hypot(s - (22 + ring * 0.5), (up - (16.5 - Math.abs(ring) * 0.3)) * 1.1);
    if (Math.abs(rd - 2.6) < 0.65) return IRON[k(s < 22 + ring * 0.5 ? 3 : 1)];
    if (s === 22 && up === 18) return IRON[k(2)];
    // (studs between the straps, in rows)
    if ((up === 16 || up === 32) && s % 5 === 3 && s < 19) return IRON[k(3)];
  } else {
    // (the leaf from the cell: its boards held by two ledges and a brace, the straps' nails clenched over)
    if ((up >= 6 && up <= 10) || (up >= 39 && up <= 43)) return up === 10 || up === 43 ? OAK[k(1)] : up === 6 || up === 39 ? OAK[k(3)] : OAK[k(2)];
    const br = up - 10 - (s / LEAF_W) * 29;
    if (Math.abs(br) <= 2) return br > 1 ? OAK[k(1)] : br < -1 ? OAK[k(3)] : OAK[k(2)];
    if ((s - 2) % 4 === 0 && (up === 8 || up === 24 || up === 41)) return IRON[k(2)];
  }
  // (the boards: five, edge to edge, each its own grain, worn at the foot)
  const b = Math.floor(s / 6.5);
  const bs = s - b * 6.5;
  if (bs < 0.9) return OAK[1];
  let t = 2;
  if (bs < 1.9 && hash(b, Math.floor(up / 7), 843) > 0.4) t += 1;
  if (hash(b, Math.floor(up / 3), outer ? 841 : 842) > 0.86) t -= 1;
  if (up < 3) t -= 1;
  if (up === LEAF_H - 1) t += 1;
  return OAK[k(t)];
}
/** The leaf's states, as the game plays them. */
export interface LeafPose {
  /** Turned out from the doorway into the hall: 0 shut, 180 flat against the wall beside it. */
  angle: number;
  /** Jolted in its frame (picture pixels): along the face, and up. */
  jolt?: [number, number];
  /** Its ring swung (picture pixels at its foot). */
  ring?: number;
}
/** The rattle: four frames, each its own jolt and its ring's swing, played unevenly by the game, about 8 a second. */
export const RATTLE: readonly LeafPose[] = [
  { angle: 1.5, jolt: [1, 0], ring: 2 },
  { angle: 0, jolt: [-1, 1], ring: -1 },
  { angle: 3, jolt: [1, 1], ring: -2.5 },
  { angle: 0.5, jolt: [0, 0], ring: 1.5 },
];
/** Banging open: flung out in two frames (half way, slammed flat), the rebound off the wall, the settle; 0.3 s in all from the slam. */
export const BANG: readonly LeafPose[] = [{ angle: 82, ring: 3 }, { angle: 180, ring: -3 }, { angle: 156, ring: 2 }, { angle: 170, ring: -1 }, { angle: 177, ring: 0.5 }, { angle: 180, ring: 0 }];
/** When each of BANG's frames is shown, seconds from the moment the leaf leaves the shut (the plan: two frames, a rebound and a settle over 0.3 s). */
export const BANG_AT = [0, 1 / 30, 3 / 30, 6 / 30, 8 / 30, 10 / 30];
/** The door tile's picture's canvas: room for its leaf swung anywhere, and its anchor (the door tile's top vertex). */
export const LEAF_CANVAS = { w: 128, h: 128, ox: 80, oy: 72 };
/** The leaf in a pose; `alongX` its wall's face. Anchored at the door tile's top vertex; `d` how far toward the eye it stands (tiles). */
export function leaf(alongX: boolean, pose: LeafPose): { s: Sprite; d: number } {
  const C = LEAF_CANVAS;
  const p = new Px(C.w, C.h);
  const iso = new Iso(p, C.ox, C.oy);
  const [ju, jz] = pose.jolt ?? [0, 0];
  // (the hinge and the face's way: along x the hinge at the way's left end, the leaf going out to +y; along y the same, mirrored)
  const hinge: [number, number] = alongX ? [(DOOR_U0 + ju) / 32, 1] : [1, 1 - (DOOR_U0 + ju) / 32];
  const along: [number, number] = alongX ? [1, 0] : [0, -1];
  const out: [number, number] = alongX ? [0, 1] : [1, 0];
  const a = (pose.angle * Math.PI) / 180;
  const dir: [number, number] = [along[0] * Math.cos(a) + out[0] * Math.sin(a), along[1] * Math.cos(a) + out[1] * Math.sin(a)];
  const L = LEAF_W / 32;
  const far: [number, number] = [hinge[0] + dir[0] * L, hinge[1] + dir[1] * L];
  // (which face is seen, and how it is lit: the light from the upper left falls on a face looking to +y; the eye looks down +x +y)
  const nOut: [number, number] = [out[0] * Math.cos(a) - along[0] * Math.sin(a), out[1] * Math.cos(a) - along[1] * Math.sin(a)];
  const seenOuter = nOut[0] + nOut[1] > 0;
  const n = seenOuter ? nOut : [-nOut[0], -nOut[1]];
  const light = n[1] - 0.35 * n[0];
  const lit = light > 0.55 ? 0 : light > -0.2 ? -1 : -2;
  const z0 = jz;
  const z1 = jz + LEAF_H;
  iso.quad(iso.at(hinge[0], hinge[1], z0), iso.at(far[0], far[1], z0), iso.at(far[0], far[1], z1), iso.at(hinge[0], hinge[1], z1), (t, s) => {
    const up = Math.min(LEAF_H - 1, Math.floor(t * LEAF_H));
    const ss = Math.min(LEAF_W - 1, Math.floor(s * LEAF_W));
    return leafAt(ss, up, seenOuter, lit, pose.ring ?? 0);
  });
  // (its edge, when it stands across the eye: the oak's thickness)
  if (Math.abs(pose.angle - 90) < 60) {
    const [x0, y0] = iso.at(far[0], far[1], z0);
    const [, y1] = iso.at(far[0], far[1], z1);
    for (let y = Math.round(y1); y <= Math.round(y0); y++) p.set(Math.round(x0) + (pose.angle < 90 ? 1 : -1), y, OAK[1]);
  }
  const mid = [(hinge[0] + far[0]) / 2, (hinge[1] + far[1]) / 2];
  return { s: p.sprite(C.ox, C.oy, GRAIN), d: mid[0] + mid[1] + 0.02 };
}
/** Where the grille's middle is on the shut leaf, from the door tile's top vertex (picture pixels), and its size. */
export function grilleOf(alongX: boolean): { x: number; y: number; w: number; h: number } {
  const p = new Px(4, 4);
  const iso = new Iso(p, 0, 0);
  const s = (GRILLE.s0 + GRILLE.s1) / 2 + DOOR_U0;
  const up = (GRILLE.up0 + GRILLE.up1) / 2;
  const [x, y] = alongX ? iso.at(s / 32, 1, up) : iso.at(1, 1 - s / 32, up);
  return { x, y, w: GRILLE.s1 - GRILLE.s0 - 2, h: GRILLE.up1 - GRILLE.up0 - 2 };
}

// =================================================================================================
// THE DUST

export const DUST_HEAD_FRAMES = 4;
export const DUST_BURST_FRAMES = 9;
/** Dust shaken from the door's head as it rattles (frame `f`), or its burst as it bangs open; anchored at the door tile's top vertex. */
export function dust(alongX: boolean, kind: 'head' | 'burst', f: number): Sprite {
  const C = LEAF_CANVAS;
  const p = new Px(C.w, C.h);
  const iso = new Iso(p, C.ox, C.oy);
  const at = (s: number, z: number, o: number): [number, number] => {
    const u = (DOOR_U0 + s) / 32;
    return alongX ? iso.at(u, 1 + o, z) : iso.at(1 + o, 1 - u, z);
  };
  if (kind === 'head') {
    // (grains sifting down from the lintel's foot, a little puff where they leave it)
    for (let i = 0; i < 16; i++) {
      const s = hash(i, f, 851) * LEAF_W;
      const fall = (hash(i, 3, 851) * 0.7 + f * 0.22) % 1;
      const z = DOOR_UP - fall * (DOOR_UP - 4);
      const [x, y] = at(s, z, 0.05 + hash(i, 4, 851) * 0.08);
      if (hash(i, f + 9, 852) < 0.75) p.set(Math.round(x), Math.round(y), DUST[fall < 0.3 ? 3 : fall < 0.7 ? 2 : 1]);
    }
    for (let i = 0; i < 10; i++) {
      const s = 2 + hash(i, f, 853) * (LEAF_W - 4);
      const r = 1 + f * 0.8;
      const [x, y] = at(s + (hash(i, 2, 853) - 0.5) * r * 2, DOOR_UP - 1 - hash(i, 5, 853) * r, 0.05 + hash(i, 6, 853) * 0.1);
      if (f < 3) p.set(Math.round(x), Math.round(y), DUST[f === 0 ? 3 : 2]);
    }
  } else {
    // (a burst at the doorway's foot rolling out over the hall, and a cloud from the head; thinning as it spreads)
    const k = f / (DUST_BURST_FRAMES - 1);
    for (let i = 0; i < 70; i++) {
      const s = hash(i, 1, 861) * LEAF_W;
      const head = i % 3 === 0;
      const out = (0.08 + hash(i, 2, 861) * 0.7) * Math.sqrt(k + 0.05);
      const z = head ? DOOR_UP - 2 - k * (10 + hash(i, 3, 861) * 30) : 1 + Math.sin(Math.PI * Math.min(1, k * 1.4)) * (2 + hash(i, 4, 861) * 9);
      const spread = (hash(i, 5, 861) - 0.5) * 12 * k;
      if (hash(i, 6, 861) < k * 0.95) continue;
      const [x, y] = at(s + spread, z, out);
      const c = DUST[k < 0.3 ? 3 : k < 0.6 ? 2 : 1];
      p.set(Math.round(x), Math.round(y), c);
      if (k < 0.5 && hash(i, 7, 861) > 0.5) p.set(Math.round(x) + 1, Math.round(y), DUST[1]);
    }
  }
  return p.sprite(C.ox, C.oy, GRAIN);
}

// =================================================================================================
// THE FLOORS

/** The flags with straw on them: a cell's floor (`drift` how deep), a hall's along its back wall. */
function strawOn(seed: number, drift: number, tx: number, ty: number, edge: 'x' | 'y' | null): Sprite {
  const straws: [number, number, number, number][] = [];
  for (let i = 0; i < 80; i++) {
    let cx = hash(i, 1, seed);
    let cy = hash(i, 2, seed);
    if (edge === 'x') cy *= 0.42;
    if (edge === 'y') cx *= 0.42;
    const far = Math.hypot(cx - 0.5, cy - 0.5);
    if (!edge && far > 0.22 + drift * 0.35 && hash(i, 5, seed) > 0.3) continue;
    const a = hash(i, 3, seed) * Math.PI;
    const l = 0.07 + 0.1 * hash(i, 4, seed);
    straws.push([cx, cy, Math.cos(a) * l, Math.sin(a) * l]);
  }
  return K.tileOf((x, y) => {
    const u = x - tx;
    const v = y - ty;
    // (the gutter along the back wall's foot: a channel cut in the flags, wet at its bottom)
    if (edge) {
      const across = edge === 'x' ? v : u;
      if (across < 0.07) return SEAM;
      if (across < 0.2) return across < 0.1 || across > 0.17 ? STONE[1] : hash(Math.floor(x * 40), Math.floor(y * 40), seed) > 0.85 ? K.PUDDLE[1] : '#0b0a1a';
      if (across < 0.24) return STONE[3];
    }
    if (drift > 0.5) {
      const dd = Math.hypot((u - 0.5) / 0.4, (v - 0.5) / 0.36) + (K.fbm(x * 5, y * 5, seed) - 0.5) * 0.5;
      if (dd < 0.75) {
        const f = hash(Math.floor(x * 30), Math.floor(y * 30), seed + 3);
        return STRAW[f > 0.6 ? 3 : f > 0.25 ? 2 : 1];
      }
    }
    for (const [cx, cy, dx, dy] of straws) {
      const t = Math.max(0, Math.min(1, ((u - cx) * dx + (v - cy) * dy) / (dx * dx + dy * dy)));
      const d = Math.hypot(u - cx - dx * t, v - cy - dy * t);
      if (d < 0.018) return STRAW[t < 0.5 ? 3 : 2];
      if (d < 0.03) return STRAW[1];
    }
    return K.gaolFlagAt(x, y);
  }, tx, ty);
}
export type RowFloorKind = 'flag' | 'straw' | 'drift' | 'gutterX' | 'gutterY';
/** A floor tile of the row at (tx, ty) (the flags are laid on the world: four by four, then again). */
export function rowFloor(kind: RowFloorKind, tx: number, ty: number): Sprite {
  const a = mod(tx, 4);
  const b = mod(ty, 4);
  if (kind === 'flag') return K.tileOf(K.gaolFlagAt, a, b);
  if (kind === 'straw') return strawOn(871 + a * 4 + b, 0.2, a, b, null);
  if (kind === 'drift') return strawOn(881 + a * 4 + b, 1, a, b, null);
  return strawOn(891 + a * 4 + b, 0, a, b, kind === 'gutterX' ? 'x' : 'y');
}

// =================================================================================================
// THE PIECES: painted on the floor's own grid with the iso kit; each anchored at its footprint's top vertex (tile (0, 0)), `d` the
// depth the game sorts it at, from there (tiles)

export interface RowPiece {
  name: string;
  frames: Sprite[];
  /** Its footprint in tiles (along x, along y), and the depth it sorts at from its anchor. */
  foot: [number, number];
  d: number;
  fps?: number;
}
function canvas(w: number, h: number, ox: number, oy: number): { p: Px; iso: Iso; done: (lights?: Light[]) => Sprite } {
  const p = new Px(w, h);
  return {
    p,
    iso: new Iso(p, ox, oy),
    done: (lights) => {
      const s = p.sprite(ox, oy, GRAIN);
      if (lights) s.lights = lights;
      return s;
    },
  };
}
/** Boards along `alongX`: a top of planks, lit on its upper-left edges. */
function boards(r: R5, alongX: boolean, n: number, seed: number) {
  return (u: number, v: number): string => {
    const q = alongX ? v : u;
    const along = alongX ? u : v;
    const b = Math.floor(q * n);
    const bq = q * n - b;
    if (bq < 0.12) return r[0];
    let k = 2;
    if (bq < 0.3) k = 3;
    if (hash(b, Math.floor(along * 9), seed) > 0.85) k -= 1;
    return r[k];
  };
}
const side = (r: R5, k: number) => (_u: number, v: number, _w: number, h: number): string => (v === 0 ? r[clampK(k + 1)] : v === h - 1 ? r[clampK(k - 1)] : r[clampK(k)]);
/** THE KEEPERS' LONG TABLE (two tiles by one), on trestles; the cult's black candles on it, burning; a pewter mug, a crust. */
function table(f: number): Sprite {
  const { p, iso, done } = canvas(176, 128, 72, 64);
  const T = 24;
  // (the trestles: an A at each end, a stretcher between)
  for (const x of [0.25, 1.75]) {
    iso.box(x - 0.05, 0.18, x + 0.05, 0.82, 0, T - 3, { top: () => TIMBER[3], left: side(TIMBER, 2), right: side(TIMBER, 1) });
    iso.box(x - 0.06, 0.4, x + 0.06, 0.6, 2, 6, { top: () => TIMBER[3], left: side(TIMBER, 2), right: side(TIMBER, 1) });
  }
  iso.box(0.25, 0.46, 1.75, 0.54, 7, 10, { top: () => TIMBER[3], left: side(TIMBER, 2), right: side(TIMBER, 1) });
  iso.box(0.05, 0.08, 1.95, 0.92, T - 3, T, { top: boards(TIMBER, true, 4, 901), left: side(TIMBER, 2), right: side(TIMBER, 1) });
  const lights: Light[] = [];
  // (the black candles: three, of different heights, their wax run down; a small flame on each, never still)
  for (const [i, x, y, h] of [[0, 0.62, 0.38, 13], [1, 0.78, 0.6, 9], [2, 0.92, 0.34, 16]] as const) {
    const [cx, cy] = iso.at(x, y, T);
    for (let z = 0; z < h; z++) {
      p.set(Math.round(cx) - 1, Math.round(cy) - z, WAX[z === h - 1 ? 3 : 2]).set(Math.round(cx), Math.round(cy) - z, WAX[z === h - 1 ? 2 : 1]);
      if (hash(i, z, 903) > 0.8) p.set(Math.round(cx) - 2, Math.round(cy) - z, WAX[1]);
    }
    for (let k = 0; k < 3; k++) p.set(Math.round(cx) - 2 + k, Math.round(cy), WAX[0]);
    const fl = 4 + ((f + i) % 2);
    const sway = (f + i) % 3 === 0 ? 1 : 0;
    for (let z = 0; z < fl; z++) {
      const c = z < 2 ? FIRE[4] : z < fl - 1 ? FIRE[3] : FIRE[2];
      p.set(Math.round(cx) - 1 + (z > 2 ? sway : 0), Math.round(cy) - h - 1 - z, c);
      if (z === 1) p.set(Math.round(cx), Math.round(cy) - h - 1 - z, FIRE[2]);
    }
    lights.push({ x: cx / GRAIN, y: (cy - h - 3) / GRAIN, r: 11 + ((f + i) % 2), color: FIRE[2], a: 0.32 } as Light);
  }
  // (a pewter mug, a crust of bread)
  const [mx, my] = iso.at(1.32, 0.52, T);
  for (let z = 0; z < 6; z++) for (let x = -2; x <= 2; x++) p.set(Math.round(mx) + x, Math.round(my) - z, IRON[x < 0 ? 3 : x > 1 ? 1 : 2]);
  for (let x = -2; x <= 2; x++) p.set(Math.round(mx) + x, Math.round(my) - 6, IRON[4]);
  p.set(Math.round(mx) + 3, Math.round(my) - 4, IRON[2]).set(Math.round(mx) + 3, Math.round(my) - 2, IRON[2]).set(Math.round(mx) + 4, Math.round(my) - 3, IRON[2]);
  const [bx, by] = iso.at(1.55, 0.3, T);
  for (let x = -3; x <= 3; x++) for (let z = 0; z < 3 - Math.abs(x) / 2; z++) p.set(Math.round(bx) + x, Math.round(by) - z, ['#3a2a26', '#4e3a30', '#664c38'][z === 0 ? 0 : x < 0 ? 2 : 1]);
  return done(lights);
}
/** A BENCH (two tiles along x), or KICKED OVER, lying on its side, its legs out. */
function bench(over: boolean): Sprite {
  const { iso, done } = canvas(176, 96, 72, 48);
  const S = 13;
  const paint = { top: boards(TIMBER, true, 2, 911), left: side(TIMBER, 2), right: side(TIMBER, 1) };
  if (!over) {
    for (const x of [0.2, 1.65]) for (const y of [0.32, 0.6]) iso.box(x, y, x + 0.1, y + 0.08, 0, S - 2, { top: () => TIMBER[3], left: side(TIMBER, 2), right: side(TIMBER, 1) });
    iso.box(0.1, 0.3, 1.9, 0.7, S - 2, S, paint);
  } else {
    // (on its side: the seat stood on its edge, its legs sticking out toward the eye)
    iso.box(0.1, 0.62, 1.9, 0.7, 0, 9, { top: () => TIMBER[3], left: (u, v, w, h) => (u === 0 || v === h - 1 ? TIMBER[0] : TIMBER[hash(u >> 2, v, 913) > 0.85 ? 1 : 2]), right: side(TIMBER, 1) });
    for (const x of [0.22, 1.66]) for (const z of [1.5, 6]) iso.box(x, 0.7, x + 0.1, 1.12, z, z + 2.5, { top: () => TIMBER[3], left: side(TIMBER, 2), right: side(TIMBER, 1) });
  }
  return done();
}
/** A STOOL: three legs splayed, a round worn seat. `tall` the turnkey's at his desk. */
function stool(tall: boolean): Sprite {
  const { p, iso, done } = canvas(64, 96, 32, 64);
  const S = tall ? 24 : 13;
  const [cx, cy] = iso.at(0.5, 0.5, 0);
  for (const [dx, dy] of [[-6, 2], [5, 3], [0, -3]] as const) {
    for (let z = 0; z < S; z++) {
      const k = z / S;
      p.set(Math.round(cx + dx * (1 - k * 0.6)), Math.round(cy + dy * (1 - k * 0.6) - z), TIMBER[dx < 0 ? 3 : 1]);
    }
  }
  for (let y = -3; y <= 3; y++) for (let x = -7; x <= 7; x++) {
    if ((x / 7.5) ** 2 + (y / 3.6) ** 2 > 1) continue;
    p.set(Math.round(cx) + x, Math.round(cy) - S + y, y === -3 || x < -5 ? TIMBER[4] : TIMBER[hash(x >> 1, y, 921) > 0.85 ? 2 : 3]);
  }
  for (let x = -6; x <= 6; x++) p.set(Math.round(cx) + x, Math.round(cy) - S + 4, TIMBER[1]);
  return done();
}
/** THE TURNKEY'S HIGH DESK: tall legs, a sloped top, the great ledger open on it (its lines grey rules, no letters), an inkpot and quill. */
function desk(): Sprite {
  const { p, iso, done } = canvas(128, 128, 48, 72);
  const H = 32;
  const leg = { top: () => TIMBER[3], left: side(TIMBER, 2), right: side(TIMBER, 1) };
  for (const [x, y] of [[0.05, 0.1], [1.05, 0.1], [0.05, 0.6], [1.05, 0.6]] as const) iso.box(x, y, x + 0.09, y + 0.09, 0, H, leg);
  iso.box(0.05, 0.14, 1.14, 0.2, 6, 9, leg);
  iso.box(0.05, 0.64, 1.14, 0.7, 6, 9, leg);
  // (a shelf under the slope, its front)
  iso.box(0.02, 0.05, 1.17, 0.75, H - 6, H, { top: boards(TIMBER, true, 3, 931), left: side(TIMBER, 2), right: side(TIMBER, 1) });
  // (the slope: rising from the front edge to the back)
  iso.slopeLeft(0.0, 1.19, 0.78, H, 0.0, 1.19, 0.05, H + 9, (t, s) => (t > 0.95 ? TIMBER[4] : hash(Math.floor(s * 14), Math.floor(t * 4), 932) > 0.85 ? TIMBER[2] : TIMBER[3]));
  // (the ledger: two pages open, a dark spine, its ruled lines)
  iso.slopeLeft(0.18, 1.02, 0.7, H + 1, 0.18, 1.02, 0.14, H + 9, (t, s) => {
    if (Math.abs(s - 0.5) < 0.04) return '#1a1220';
    if (s < 0.03 || s > 0.97 || t < 0.04 || t > 0.96) return '#2a1a24';
    const row = t * 11;
    if (row - Math.floor(row) < 0.22 && t > 0.12 && t < 0.9 && Math.abs(s - 0.5) > 0.08) {
      // (the rules, some filled with a column of strokes: tallies of the names, never letters)
      return hash(Math.floor(row), Math.floor(s * 6), 933) > 0.45 ? PAGE[1] : PAGE[2];
    }
    return s < 0.5 ? PAGE[4] : PAGE[3];
  });
  // (the inkpot and its quill)
  const [ix, iy] = iso.at(1.07, 0.38, H);
  for (let z = 0; z < 4; z++) for (let x = -2; x <= 1; x++) p.set(Math.round(ix) + x, Math.round(iy) - z, z === 3 ? '#0a0810' : IRON[x < 0 ? 2 : 1]);
  for (let k = 0; k < 9; k++) p.set(Math.round(ix) + k * 0.5, Math.round(iy) - 4 - k, k > 5 ? PAGE[4] : PAGE[2]);
  return done();
}
/** A PALLET OF BOARDS on the cell's floor, a ragged sack over it. */
function pallet(): Sprite {
  const { p, iso, done } = canvas(144, 80, 56, 40);
  iso.box(0.05, 0.1, 1.6, 0.85, 0, 5, { top: boards(TIMBER, true, 5, 941), left: side(TIMBER, 2), right: side(TIMBER, 1) });
  iso.top(0.5, 0.15, 1.45, 0.8, 6, (u, v) => {
    const e = Math.min(u, v, 1 - u, 1 - v);
    if (e < 0.05 && hash(Math.floor(u * 20), Math.floor(v * 20), 942) > 0.5) return null;
    const fold = Math.sin(u * 9 + v * 3);
    return SACKC[fold > 0.6 ? 3 : fold < -0.6 ? 1 : 2];
  });
  void p;
  return done();
}

/** The row's pieces. The grounds' own (their brazier, pail, stools, urn and barrel) the bake takes from art/grounds.ts and props. */
export function rowPieces(): RowPiece[] {
  return [
    { name: 'table', frames: [0, 1, 2, 3].map(table), foot: [2, 1], d: 1.5, fps: 6 },
    { name: 'bench', frames: [bench(false)], foot: [2, 1], d: 1.4 },
    { name: 'bench, kicked over', frames: [bench(true)], foot: [2, 1], d: 1.6 },
    { name: 'stool', frames: [stool(false)], foot: [1, 1], d: 1 },
    { name: 'his stool', frames: [stool(true)], foot: [1, 1], d: 1 },
    { name: 'his desk', frames: [desk()], foot: [1, 1], d: 1.3 },
    { name: 'pallet', frames: [pallet()], foot: [2, 1], d: 1.2 },
  ];
}

// =================================================================================================
// HIS GATE: the grounds' gatehouse (open), and its portcullis at a height

/** The portcullis's bars (from the way's middle), its tips drawn up to (the barred gatehouse's), and its rise in 1.1 s at 30 a second. */
const TIP_UP = 92;
const RISE_KEYS: readonly [number, number][] = [
  [0, 0], [3, 0], [4, 4], [5, 2], [6, 3], [9, 13], [10, 11], [14, 32], [15, 29], [19, 54], [20, 51], [25, 78], [26, 76], [30, 93], [31, 89], [32, 92], [33, 92],
];
export const GATE_RISE: readonly number[] = Array.from({ length: 34 }, (_, f) => {
  for (let i = 1; i < RISE_KEYS.length; i++) {
    const [f0, r0] = RISE_KEYS[i - 1];
    const [f1, r1] = RISE_KEYS[i];
    if (f <= f1) return Math.round(r0 + ((r1 - r0) * (f - f0)) / (f1 - f0));
  }
  return TIP_UP;
});
/** The portcullis, its tips at `raise` over the floor, as strips (art/gates.ts Flat), inside the way's round head only. */
export function portcullis(alongX: boolean, raise: number): Strip[] {
  const A = { half: 44, spring: 64, rise: 38 };
  const f = new Flat(K.G0, K.G1, 160);
  const lit = alongX;
  for (let u = K.G0; u < K.G1; u++) {
    const du = u - 48;
    for (let up = raise - 4; up < 160; up++) {
      if (up < 0 || !inRound(du, up, A.half, A.spring, A.rise)) continue;
      const head = A.spring + A.rise * Math.sqrt(Math.max(0, 1 - (du / A.half) ** 2));
      if (up > head - 3) continue;
      const bar = mod(du + 3, 12);
      if (bar <= 2 && up >= raise) {
        f.set(u, up, IRON[bar === 0 ? (lit ? 3 : 2) : bar === 1 ? 2 : 1]);
        continue;
      }
      if (bar === 1 && up >= raise - 4) {
        f.set(u, up, up < raise - 2 ? IRON[4] : IRON[3]);
        continue;
      }
      const rel = up - raise;
      if ((rel === 8 || rel === 9 || rel === 21 || rel === 22 || rel === 34 || rel === 35 || rel === 47 || rel === 48) && up >= raise) {
        f.set(u, up, IRON[rel % 2 ? 1 : lit ? 3 : 2]);
        continue;
      }
    }
  }
  return f.strips(alongX);
}
/** The gatehouse round his gate, its way open (the portcullis drawn apart: `portcullis`). */
export function gatehouseStrips(alongX: boolean): Strip[] {
  return K.gatehouse(alongX, false).strips(alongX);
}
export { STRIP };
