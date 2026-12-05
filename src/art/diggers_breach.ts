// FLOOR 4'S DIGGERS' BREACH, THE PLACE (docs/gameplay/cell_row_and_diggers_breach.md, 2c, 2d, 2f 1 to 14): where the miners broke
// through the buried chapel's wall into its charnel, and the bones poured out. Behind the Godot switch BREACH_LOOK (scripts/
// diggers_breach.gd), off; nothing of the game imports this but the bake (tools/godot_bake_breach.ts).
//
// IN LOOK A'S COLOURS WHERE IT IS THE CHAPEL (art/chapel.ts CHAPEL_KIT: the cool grey stone, the pale ivory bone, the candles'
// gold), AND IN THE MINE'S ROCK WHERE IT IS THE MINERS' (look B's break-in: the brown faceted rock, the timber, the earth), a step
// darker and browner the further in. Light from the upper left (a face along x turned to screen-left and lit, one along y to
// screen-right and in shade); three tones a material and its seam; nothing cyan; the enemy's pink burning to gold only where
// something of his warns (the breach's pulse, the heap's cracks, his fire on it); the bones, the scree, the dust plain; the
// miners' lanterns an honest orange. Picture pixels, two to a game pixel; a tile a diamond 64 x 32; a wall 80 high, its top 24
// fading into the dark in the game's four steps.
//
//   breach(alongX, f, lit)  THE BREACH: three tiles of the chapel's wall broken open in a jagged arch, the dressed stone cracked
//                           back from it a tile either side, the mine's brown rock showing in the break round the way through;
//                           two timber props and a cap beam over the gap, wedges; a miner's lantern hung on the near prop (four
//                           frames). `lit`: the same at the pulse's height, the rock inside, the timbers' and the rubble's edges
//                           toward the hole lit the enemy's pink burning to gold (the game lays it over the dark one by the
//                           pulse). The way through is left open (what is behind is drawn behind it). Cut into its three tiles'
//                           strips, each sorted as its tile.
//   puff(alongX, f)         the one puff of bone dust rolling out of the breach as it goes dark (18 frames, 0.6 s)
//   rockWall(kind, alongX)  THE DRIFT'S WALLS: raw rock, faceted, three kinds; drill-holes in rows; a lantern on its hook with
//                           the soot it has laid (four frames), an empty hook and its soot; the miners' tally (strokes in fives,
//                           never letters); the pass-by's rack of picks, shovels and a sledge; a timber set's post against the
//                           rock, and the same split and sagging
//   setCap(alongX, split, f), setPost(alongX)  THE TIMBER SET across the drift: its cap (grit running from it and the prop creaking,
//                           frames 1 to 4) and its far post; `fallenSet` one down across a corner
//   floor(kind, tx, ty)     the chapel's flags; the drift's trodden earth; the gallery's raked earth, its spilled ore, bone dust in
//                           three thicknesses thickening to white at the heap's foot; and THE RAILS laid over them (straight
//                           along x and along y, the bend at the pass-by, the end-stop)
//   cut(alongX)             THE CUT: five tiles of the gallery's far wall where the miners cut into the charnel: its niches
//                           broken open in section, the stacked dead's long bones end-on and their skulls in rows, bones
//                           pouring out of the break
//   heap(alongX, size, f)   THE HEAP, 3 by 2 against the cut: long bones, skulls, ribs, a pick's haft sticking out; three sizes as
//                           it is spent; its shake (six frames, the bones jostling, a few sliding off); `heapCracks` its face
//                           cracking pink to gold (six frames); `heapFire` his fire running over it (six frames)
//   slide(alongX)           THE SLIDE: the wave of bones over the fan in three frames, the skulls rolling on past its edge and
//                           stopping and the dust (twelve), THE SCREE left over the fan's tiles
//   pieces                  the shaft and its windlass (the rope swaying, the drum creaking a quarter turn; a stone rattling down),
//                           the cart on the rails' end heaped with bones, the miners' strongbox (shut, opening, open), the
//                           pass-by's sacks, water barrel and dropped helmet, the rubble spilled either side of the way

import { Px } from '../engine/px';
import type { Light, Sprite } from '../engine/px';
import { Iso } from './isokit';
import { GRAIN, hash } from './kit';
import { EMBER } from './props';
import { FLAME } from './mkit';
import { CHAPEL_KIT, Deep } from './chapel';
import type { Solid } from './chapel';

const K = CHAPEL_KIT;
type R5 = readonly [string, string, string, string, string];
const STONE = K.STONE as R5;
const BONE = K.BONE as R5;
const IRON = K.IRON as R5;
const WOOD = K.WOOD as R5;
const EARTH = K.EARTH as R5;
const SEAM = K.SEAM;
const BEYOND = K.BEYOND;
const TW = K.TW;
const TH = K.TH;
const HALF = K.HALF;
const clampK = K.clampK;
const mixC = K.mixC;
const noise = K.noise;
const noiseP = K.noiseP;
const fbm = K.fbm;
const fbm4 = K.fbm4;
/**
 * Smooth noise of `f` cells a tile (f whole) that repeats every four tiles, as a floor's run of tiles does: fbm4's three octaves at
 * a frequency of its own. (fbm4 itself scaled, fbm4(x * 2.4), repeats every 4 / 2.4 tiles: a seam at every run's end, and at the
 * finer scales the same few cells over and over, a lattice the eye picks out.)
 */
const fbmT = (x: number, y: number, k: number, f: number): number =>
  0.55 * noiseP(x * f, y * f, k, 4 * f) + 0.3 * noiseP(x * 2 * f, y * 2 * f, k + 11, 8 * f) + 0.15 * noiseP(x * 4 * f, y * 4 * f, k + 23, 16 * f);
const FIRE = EMBER;
/** THE DRIFT'S ROCK: the chapel kit's mine rock taken a step darker and browner (2f 2: "darker and browner than the chapel's grey"). */
export const DRIFT_ROCK: R5 = ['#0d0a09', '#1a1412', '#281e1a', '#382a23', '#4c3a2f'];
/** The gallery's rock, where the heap's fire lights it: the same. */
const ROCK = DRIFT_ROCK;
/** Trodden earth of the drift, and the gallery's raked earth. */
const DIRT: R5 = ['#0c0908', '#171211', '#221a17', '#2e231e', '#3b2e27'];
/** Ore spilled from the miners' baskets: a dull rust, never a glow. */
const ORE: R5 = ['#170d0a', '#26140f', '#371b13', '#4a2418', '#5e2f1f'];
/** Bone dust, thickening to white at the heap's foot: the dead's ivory ground fine, plain. */
export const DUSTW: R5 = ['#2a2622', '#3f3933', '#5a524a', '#787064', '#968c7d'];
/** Sacking, and the miners' leather. */
const SACK: R5 = ['#16110d', '#241c16', '#352920', '#47382b', '#5b4936'];
const LEATHER: R5 = ['#140d0b', '#21140f', '#331f16', '#47301f', '#5c412a'];
/** The enemy's fire: pink burning to gold (mkit FLAME). */
const PINK = FLAME;

/** How high a wall stands and how much of its top fades (floor 4's: art/chapel.ts CHAPEL_WALL, CHAPEL_FADE). */
export const WALL = 80;
const FADE = 24;
const FADE_STEPS = [0.14, 0.38, 0.62, 0.84] as const;
const dn = (lit: boolean): number => (lit ? 0 : 1);
const shaded = (c: string): string => mixC(c, '#06051a', 0.32);

// =================================================================================================
// RAW ROCK ON A FACE: facets (cells of a lattice of jittered points, each a plane tipped its own way), lit from the upper left;
// their meeting lines dark; drill-holes in rows where the miners drove their steel

/** The facet of the rock at (U, up) on a face: its id, how near its edge (0 on it), whether the point is in its upper part. Repeats every 128 along (four tiles), so that tiles side by side join. */
function facetOf(U: number, up: number, seed: number): { id: number; edge: number; upper: boolean } {
  const P = 8;
  const wu = U + (noiseP(U / 16, up / 16, seed + 3, P) - 0.5) * 12;
  const wv = up + (noiseP(U / 16 + 3.7, up / 16, seed + 5, P) - 0.5) * 10;
  // (the strata slant: the facets lie along it)
  const gx = (wu + wv * 0.45) / 16;
  const gy = wv / 12;
  const ix = Math.floor(gx);
  const iy = Math.floor(gy);
  let best = 1e9;
  let next = 1e9;
  let id = 0;
  let cy = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const a = ix + i;
    const b = iy + j;
    const aw = ((a % P) + P) % P;
    const px = a + 0.1 + 0.8 * hash(aw, b, seed);
    const py = b + 0.1 + 0.8 * hash(aw, b, seed + 1);
    const d = Math.hypot(gx - px, (gy - py) * 1.25);
    if (d < best) {
      next = best;
      best = d;
      id = (aw * 7919 + b * 104729) | 0;
      cy = py;
    } else if (d < next) next = d;
  }
  return { id, edge: next - best, upper: gy > cy };
}
/** A colour of raw rock on a face at (U, up) (U along it from its left on the screen, up from the floor); `lit` along x. Faceted: each facet a plane tipped its own way, its upper edge catching the light, the meeting lines dark. */
export function rockAt(U: number, up: number, seed: number, lit: boolean, ramp: R5 = ROCK): string {
  const f = facetOf(U, up, seed);
  if (f.edge < 0.05 && hash(f.id, 9, seed) > 0.25) return ramp[0];
  const tip = hash(f.id, 3, seed);
  let k = tip > 0.72 ? 3 : tip < 0.3 ? 1 : 2;
  k -= dn(lit);
  if (f.edge < 0.16) k += f.upper ? 1 : -1;
  // (broad shadows in the rock, where it is hollowed)
  if (noiseP(U / 32, up / 30, seed + 7, 4) < 0.32) k -= 1;
  return ramp[clampK(k)];
}
/** A drill-hole in rows (where the steel went in): a dark pit, its lower lip lit. Null where none. */
function drillAt(U: number, up: number, seed: number, lit: boolean): string | null {
  for (const row of [18, 34, 52]) {
    const dy = up - row;
    if (dy < -2 || dy > 2) continue;
    const n = Math.floor((U + (row === 34 ? 8 : 0)) / 16);
    if (hash(((n % 8) + 8) % 8, row, seed + 31) > 0.6) continue;
    const cx = n * 16 + 7 - (row === 34 ? 8 : 0);
    const dx = U - cx;
    if (Math.abs(dx) > 1.2) continue;
    if (dy === -2) return ROCK[clampK(4 - dn(lit))];
    if (dy === 2) return ROCK[0];
    return Math.abs(dx) < 0.7 ? BEYOND : SEAM;
  }
  return null;
}

// =================================================================================================
// THE DRIFT'S WALLS, a tile at a time (as the game's: anchored at the tile's top vertex, along x turned to screen-left and lit,
// along y to screen-right in shade), and what is set on them (BAYS)

export type RockWallKind = 'rock0' | 'rock1' | 'rock2' | 'lantern' | 'hook' | 'tally' | 'rack' | 'post' | 'postSplit';
export const ROCK_WALL_KINDS: readonly RockWallKind[] = ['rock0', 'rock1', 'rock2', 'lantern', 'hook', 'tally', 'rack', 'post', 'postSplit'];
export const ROCK_WALL_FRAMES: Readonly<Record<RockWallKind, number>> = { rock0: 1, rock1: 1, rock2: 1, lantern: 4, hook: 1, tally: 1, rack: 1, post: 1, postSplit: 1 };
type Bay = (du: number, up: number, lit: boolean) => string | null;

/** The timber of a post against the face, `du` across, from the floor to its cap; split: cracked down its length and bowed. */
function postAt(du: number, up: number, lit: boolean, split: boolean): string | null {
  const top = split ? 64 : 70;
  const bow = split ? 1.6 * Math.sin((Math.PI * Math.min(up, top)) / top) : 0;
  const c = du - bow;
  if (up <= top && Math.abs(c) <= 3.2) {
    if (split && up > 18 && up < 58 && Math.abs(c - 0.4 - (up - 38) * 0.03) < 0.5) return SEAM;
    if (c < -2.4) return WOOD[clampK(4 - dn(lit))];
    if (c > 2.4) return WOOD[clampK(1 - dn(lit))];
    // (grain, a knot)
    if (hash(Math.round(c * 2), Math.floor(up / 5), 431) > 0.86) return WOOD[clampK(2 - dn(lit))];
    if (Math.hypot(c + 0.5, up - 27) < 1.1) return WOOD[0];
    return WOOD[clampK(3 - dn(lit))];
  }
  // (the cap's end bedded into the rock over it, its end grain: rings)
  if (up > top && up <= top + 9 && Math.abs(du) <= 5) {
    if (up === top + 9 || Math.abs(du) === 5) return SEAM;
    const r = Math.hypot(du, (up - top - 4.5) * 1.1);
    return r < 1.2 ? WOOD[2] : Math.floor(r) % 2 ? WOOD[clampK(3 - dn(lit))] : WOOD[clampK(2 - dn(lit))];
  }
  // (a wedge driven between the post and the cap)
  if (up > top - 4 && up <= top && du > 3.2 && du < 6 - (top - up) * 0.6) return WOOD[clampK(4 - dn(lit))];
  return null;
}
/** A lantern on an iron hook, its flame frame `f`; its glass's middle at (cx, cy) on the face. */
function lanternAt(du: number, up: number, f: number, lit: boolean, cx: number, cy: number): string | null {
  const x = du - cx;
  const y = up - cy;
  // (the hook: driven into the rock over it, bent out and down)
  if (Math.abs(x) <= 0 && y >= 9 && y <= 15) return IRON[clampK(3 - dn(lit))];
  if (y === 15 && x >= -2 && x <= 0) return IRON[2];
  // (its peaked cap, its cage round the glass, the flame, its foot)
  if (y >= 6 && y <= 8 && Math.abs(x) <= 8 - y) return IRON[clampK((x < 0 ? 3 : 1) - dn(lit) + 1)];
  if (y >= -4 && y <= 5 && Math.abs(x) <= 3) {
    if (Math.abs(x) === 3 || y === 5) return IRON[x < 0 ? 3 : 1];
    if (x === 0) return IRON[2];
    const flick = (f + (x < 0 ? 0 : 1)) % 4;
    if (y > 2 - (flick === 2 ? 1 : 0)) return FIRE[2];
    if (y > -2) return FIRE[x < 0 ? 4 : 3];
    return FIRE[flick === 1 ? 3 : 2];
  }
  if (y === -5 && Math.abs(x) <= 3) return IRON[x < 0 ? 3 : 1];
  return null;
}
/** The soot a flame has laid on the rock over it: how dark, 0 to 1. */
function sootOver(du: number, up: number, cx: number, from: number): number {
  if (up < from) return 0;
  const h = up - from;
  return Math.max(0, 1 - Math.abs(du - cx) / (2.5 + h * 0.4)) * Math.min(1, h / 4 + 0.3) * Math.max(0, 1 - h / 34);
}
/** Strokes in fives cut in the rock: the miners' tally of loads (never letters): four strokes and the fifth across them, scratched pale, their shadow beside. */
const TALLY: readonly [number, number][] = [[46, 3], [36, 3], [26, 2]];
function tallyAt(du: number, up: number, lit: boolean): string | null {
  const pale = mixC(ROCK[4], BONE[3], 0.55);
  for (let r = 0; r < TALLY.length; r++) {
    const [row, n] = TALLY[r];
    const v = up - row;
    if (v < 0 || v > 6) continue;
    // (the last row ends in two strokes of a five not yet done)
    const groups = n + (r === TALLY.length - 1 ? 1 : 0);
    for (let g = 0; g < groups; g++) {
      const x0 = -11 + g * 9 + (r % 2);
      const gx = du - x0;
      if (gx < -1 || gx > 8) continue;
      const strokes = g === n ? 2 : 4;
      // (the strokes: every other column, a little ragged at their ends)
      if (gx >= 0 && gx <= (strokes - 1) * 2 && gx % 2 === 0 && !(v === 6 && hash(g, gx, row) < 0.4)) return pale;
      if (gx >= 1 && gx <= (strokes - 1) * 2 + 1 && gx % 2 === 1 && v < 6) return ROCK[0];
      // (the fifth across them, from the lower left to the upper right)
      if (g < n && gx >= -1 && gx <= 7 && Math.round((gx + 1) * 0.7) === v) return pale;
    }
  }
  void lit;
  return null;
}
/** The pass-by's rack: two uprights pegged to the rock, a rail; picks, two shovels and a sledge stood in it, their heads up. */
function rackAt(du: number, up: number, lit: boolean): string | null {
  const t = (k: number): string => WOOD[clampK(k - dn(lit))];
  const i = (k: number): string => IRON[clampK(k - dn(lit))];
  if ((Math.abs(du + 12) <= 1 || Math.abs(du - 12) <= 1) && up >= 4 && up <= 44) return t(du === -13 || du === 11 ? 4 : 2);
  if (du >= -13 && du <= 13 && (up === 40 || up === 41)) return up === 41 ? t(4) : t(1);
  if (du >= -13 && du <= 13 && (up === 12 || up === 13)) return up === 13 ? t(4) : t(1);
  // (a pick: its haft leaning, its iron head across the top, one point long, one short)
  const tools: [number, number, 'pick' | 'shovel' | 'sledge'][] = [[-8, 0.1, 'pick'], [-3, -0.06, 'shovel'], [2, 0.08, 'pick'], [7, -0.04, 'shovel']];
  for (const [x0, lean, kind] of tools) {
    const top = kind === 'shovel' ? 50 : 52;
    if (up < 2 || up > top + 4) continue;
    const cx = x0 + (up - 2) * lean;
    if (kind === 'pick' && up >= top && up <= top + 2) {
      const reach = up === top + 1 ? 6 : 4;
      if (du >= cx - reach && du <= cx + reach - 2) return up === top + 2 ? i(4) : i(2);
    }
    if (kind === 'shovel' && up <= 12) {
      // (its blade at the foot, a scoop of iron)
      if (Math.abs(du - cx) <= 2.6 - (12 - up) * 0.05) return du < cx ? i(3) : i(2);
    }
    if (kind === 'shovel' && up >= top - 2 && up <= top + 1 && Math.abs(du - cx) <= 2.2) return t(up === top + 1 ? 4 : 2);
    if (up <= top && Math.abs(du - cx) <= 0.8) return du < cx ? t(4) : t(2);
  }
  // (the sledge stood on its head at the rack's right end, its haft up)
  if (du >= 9 && du <= 12 && up <= 5) return up === 5 ? i(4) : i(du < 10 ? 3 : 1);
  if (Math.abs(du - 10.5 + (up - 5) * 0.05) <= 0.7 && up > 5 && up <= 36) return t(3);
  return null;
}
const BAYS: Partial<Record<RockWallKind, (f: number) => Bay>> = {
  lantern: (f) => (du, up, lit) => lanternAt(du, up, f, lit, 2, 40),
  hook: () => (du, up, lit) => {
    // (an iron hook driven into the rock, bent out and down, its lantern gone: only its soot left)
    if ((du === 2 || du === 3) && up >= 46 && up <= 54) return IRON[clampK((du === 2 ? 4 : 2) - dn(lit))];
    if ((up === 46 || up === 45) && du >= -1 && du <= 3) return IRON[clampK((up === 46 ? 4 : 1) - dn(lit))];
    if ((du === -1 || du === 0) && up >= 47 && up <= 48) return IRON[clampK(3 - dn(lit))];
    return null;
  },
  tally: () => (du, up, lit) => tallyAt(du, up, lit),
  rack: () => (du, up, lit) => rackAt(du, up, lit),
  post: () => (du, up, lit) => postAt(du, up, lit, false),
  postSplit: () => (du, up, lit) => postAt(du, up, lit, true),
};
/** A TILE OF THE DRIFT'S WALL: raw rock, with what is set on it; frame `f` (the lantern's flame). */
export function rockWall(kind: RockWallKind, alongX: boolean, seed: number, f = 0): Sprite {
  const H = WALL;
  const p = new Px(TW, TH + H);
  const iso = new Iso(p, HALF, H);
  const tops = new Map<number, number>();
  const bay = BAYS[kind]?.(f);
  const rseed = kind === 'rock1' ? 211 : kind === 'rock2' ? 223 : 199;
  const sooty = kind === 'lantern' || kind === 'hook';
  const lights: Light[] = [];
  const shade = (u0: number, v: number, w: number, h: number, px: number, py: number): string | null => {
    if (v === 0) tops.set(px, py);
    if (px <= 0 || px >= TW - 1) return null;
    const lit = alongX;
    const u = lit ? u0 : w - 1 - u0;
    const up = h - 1 - v;
    const du = u - 16;
    const b = bay?.(du, up, lit);
    if (b) return b;
    const U = u + seed * 32;
    let c = (kind === 'rock1' ? drillAt(U, up, rseed, lit) : null) ?? rockAt(U, up, rseed, lit);
    // (the third kind: a vein of rusty ore slanting through it, and the wet that seeps from under it)
    if (kind === 'rock2') {
      const vein = 36 + 9 * Math.sin((2 * Math.PI * U) / 128) + 4 * Math.sin((2 * Math.PI * U) / 64 + 1);
      const dv = up - vein;
      if (Math.abs(dv) < 2.2) c = dv > 1.2 ? ORE[clampK(3 - dn(lit))] : dv < -1.2 ? ORE[0] : ORE[clampK(2 - dn(lit))];
      else if (dv < 0 && dv > -18 && noiseP(U / 8, 0, rseed, 16) > 0.72 - (-dv) * 0.004) c = mixC(c, '#05070a', 0.35);
    }
    // (the rock's foot: earth packed against it, darker)
    if (up < 4 + 3 * noise(u * 0.3, 1, rseed)) c = DIRT[clampK(2 - dn(lit) - (up < 2 ? 1 : 0))];
    if (sooty) {
      const k = sootOver(du, up, 2, kind === 'lantern' ? 48 : 46);
      if (k > 0.05) c = mixC(c, '#050404', Math.min(0.85, k * (0.8 + 0.4 * fbm(du * 0.4, up * 0.3, 7))));
    }
    return c;
  };
  if (alongX) iso.left(0, 1, 1, 0, H, shade);
  else iso.right(1, 0, 1, 0, H, shade);
  fadeTops(p, tops);
  if (kind === 'lantern') {
    // (its light: at the glass, an honest orange)
    const [gx, gy] = alongX ? [HALF + 2 * 1 + 0 - 16 + 16, 0] : [0, 0];
    void gx;
    void gy;
    const X = alongX ? 16 + 18 : 48 - 18;
    const Y = TH + H - 40 - (alongX ? 8 : 8);
    lights.push({ x: X / GRAIN, y: Y / GRAIN, r: 26 + (f % 2), color: FIRE[2], a: 0.42 } as Light);
  }
  const s = p.sprite(HALF, H, GRAIN);
  if (lights.length) s.lights = lights;
  return s;
}
/** Fade the top of each column as the game's walls (its four steps); what gives light does not fade. */
function fadeTops(p: Px, tops: Map<number, number>, keep?: (x: number, y: number) => boolean): void {
  for (let x = 0; x < p.w; x++) {
    const top = tops.get(x);
    if (top === undefined) continue;
    for (let k = 0; k < FADE; k++) {
      const y = top + k;
      const c = p.get(x, y);
      if (!c || (FIRE as readonly string[]).includes(c) || (keep && !keep(x, y))) continue;
      p.d[(y * p.w + x) * 4 + 3] = Math.round(255 * FADE_STEPS[Math.floor((k * 4) / FADE)]);
    }
  }
}

/** THE CHAPEL'S WALL in the host room: art/chapel.ts's own tile (`k` its place in the bay, frame `f` its candles). */
export function chapelWall(alongX: boolean, k: number, seed: number, f: number): Sprite {
  return K.wallTile(alongX, k, seed, f, 'chapel');
}

// =================================================================================================
// THE FLOORS: painted on the world, every four tiles a new run (16 pictures a kind, (tx mod 4) * 4 + (ty mod 4))

export type BreachFloorKind = 'flags' | 'drift' | 'earth' | 'ore' | 'dust1' | 'dust2' | 'dust3' | 'rubble' | 'spill';
export const BREACH_FLOOR_KINDS: readonly BreachFloorKind[] = ['flags', 'drift', 'earth', 'ore', 'dust1', 'dust2', 'dust3', 'rubble', 'spill'];

/** The drift's floor: trodden earth, grit of the rock, a stone here and there, wheel-ruts' dust. */
function driftAt(x: number, y: number): string {
  const n = fbmT(x, y, 1301, 2);
  let k = n > 0.62 ? 3 : n < 0.35 ? 1 : 2;
  const g = hash(Math.floor(x * 24), Math.floor(y * 24), 1303);
  if (g > 0.93) k += 1;
  else if (g < 0.05) k -= 1;
  // (a stone: lit on its upper-left rim)
  const st = fbmT(x, y, 1305, 6);
  if (st > 0.71) return ROCK[fbmT(x - 0.008, y + 0.008, 1305, 6) < st - 0.02 ? 4 : 2];
  return DIRT[clampK(k)];
}
/** The gallery's raked earth: the miners' rakes' grooves across it, broken; grit. */
function earthAt(x: number, y: number): string {
  const c = driftAt(x + 7, y + 3);
  // (the rake's teeth drawn along x in runs, the grooves wavering, broken where the earth was trodden)
  const g = (y * 5 + (fbmT(x, y, 1311, 1) - 0.5) * 1.2) % 1;
  if (fbmT(x, y, 1313, 1) > 0.46) {
    if (g < 0.12) return DIRT[0];
    if (g < 0.2) return DIRT[3];
  }
  return c;
}
/** Ore spilled from the baskets over the earth, in lumps: dull rust. */
function oreAt(x: number, y: number): string {
  const c = earthAt(x, y);
  const n = fbmT(x, y, 1321, 1);
  if (n < 0.6) return c;
  const l = fbmT(x, y, 1323, 7);
  if (l < 0.55) return n > 0.66 ? ORE[1] : c;
  const e = fbmT(x - 0.009, y + 0.009, 1323, 7);
  return e < l - 0.02 ? ORE[4] : l > 0.66 ? ORE[3] : ORE[2];
}
/** Bone dust over the earth, `t` thick (1 to 3): drifts of it, then the floor white with it at the heap's foot. */
function dustAt(x: number, y: number, t: number): string {
  const base = t >= 3 ? DUSTW[2] : earthAt(x, y);
  const n = fbmT(x, y, 1331 + t, 2);
  const cover = [0, 0.36, 0.62, 1.1][t];
  if (n > 1 - cover) {
    const g = fbmT(x, y, 1333, 8);
    let k = t + (g > 0.62 ? 1 : g < 0.36 ? -1 : 0);
    if (t === 3) k = 3 + (g > 0.6 ? 1 : g < 0.3 ? -1 : 0);
    // (chips of bone in it)
    if (hash(Math.floor(x * 20), Math.floor(y * 20), 1335) > 0.965) return BONE[4];
    return DUSTW[clampK(k)];
  }
  return base;
}
/**
 * THE BONE DUST ROUND THE HEAP, as one field: (a, b) in the heap's own frame (a along its wall, b out from it; the slide's fan's apex
 * at (1.5, 2)), thickening toward its foot until the floor is white there, thinning to bare raked earth some seven tiles out; never a
 * tile's edge in it.
 */
function heapDustAt(a: number, b: number): string {
  const r = Math.hypot(a - FAN.apexA, (b - FAN.apexB) * 0.85);
  const cover = Math.max(0, Math.min(1.08, 1.25 - r / 4.3));
  const n = fbmT(a, b, 1351, 2);
  if (n <= 1.02 - cover) return cover > 0.8 ? DUSTW[2] : oreAt(a, b);
  if (hash(Math.floor(a * 20), Math.floor(b * 20), 1335) > 0.968) return BONE[4];
  const g = fbmT(a, b, 1353, 8);
  const t = 1 + 2 * Math.min(1, cover + (n - (1.02 - cover)) * 0.8);
  return DUSTW[clampK(Math.round(t) + (g > 0.62 ? 1 : g < 0.36 ? -1 : 0))];
}
/** The heap's dust field's tiles: { "dx,dy": tile } from the heap's footprint's top vertex, laid along x or along y. */
export function heapDustTiles(alongX: boolean): Record<string, Sprite> {
  const out: Record<string, Sprite> = {};
  for (let da = -8; da <= 10; da++) for (let db = -1; db <= 10; db++) {
    // (a tile only where some of it is within the dust's reach)
    const ca = Math.max(da, Math.min(da + 1, FAN.apexA));
    const cb = Math.max(db, Math.min(db + 1, FAN.apexB));
    if (Math.hypot(ca - FAN.apexA, (cb - FAN.apexB) * 0.85) > 6.0) continue;
    const [dx, dy] = alongX ? [da, db] : [db, da];
    out[`${dx},${dy}`] = K.tileOf((x, y) => (alongX ? heapDustAt(x, y) : heapDustAt(y, x)), dx, dy);
  }
  return out;
}
/** The breach's own foot: the rock and earth it spilled over the flags (either side of the way: the chapel kit's rubble). */
export function breachFloor(kind: BreachFloorKind, tx: number, ty: number): Sprite {
  const at = (paint: (x: number, y: number) => string) => K.tileOf((x, y) => paint(x + tx, y + ty));
  switch (kind) {
    case 'flags':
      return at(K.floorAt);
    case 'drift':
      return at(driftAt);
    case 'earth':
      return at(earthAt);
    case 'ore':
      return at(oreAt);
    case 'dust1':
      return at((x, y) => dustAt(x, y, 1));
    case 'dust2':
      return at((x, y) => dustAt(x, y, 2));
    case 'dust3':
      return at((x, y) => dustAt(x, y, 3));
    case 'rubble':
      return K.rubbleTile(tx % 2 === 0 ? 'x' : 'y');
    case 'spill':
      // (the threshold of the breach: rock grit and earth trodden over the broken flags)
      return at((x, y) => (fbmT(x, y, 1341, 3) > 0.45 ? driftAt(x, y) : K.floorAt(x, y)));
  }
}

// THE RAILS, laid over the floor: two bars of iron on sleepers of timber, a tile at a time

export type RailKind = 'x' | 'y' | 'bend' | 'endX' | 'endY';
export const RAIL_KINDS: readonly RailKind[] = ['x', 'y', 'bend', 'endX', 'endY'];
const GAUGE = 0.19;
/** A rail tile: its two bars (their tops lit) on sleepers across them every third of a tile. `bend`: in from +y, out to -x (the pass-by's). */
export function rails(kind: RailKind): Sprite {
  const p = new Px(TW, TH + 8);
  const ox = HALF;
  const oy = 4;
  const iso = new Iso(p, ox, oy);
  // (the line it follows: s along it, n across it)
  const along = (x: number, y: number): [number, number] => {
    if (kind === 'x' || kind === 'endX') return [x, y - 0.5];
    if (kind === 'y' || kind === 'endY') return [y, x - 0.5];
    // the bend: round the corner (0, 1), radius 0.5: in from +y at (0.5, 1), out to -x at (0, 0.5)
    const r = Math.hypot(x, y - 1);
    const a = Math.atan2(1 - y, x);
    return [a * 0.5, r - 0.5];
  };
  const SLEEPER = 0.25;
  for (let py = 0; py < p.h; py++) for (let px = 0; px < p.w; px++) {
    const dx = px + 0.5 - ox;
    const dy = py + 0.5 - oy;
    const x = (dx / 32 + dy / 16) / 2;
    const y = (dy / 16 - dx / 32) / 2;
    if (x < 0 || y < 0 || x >= 1 || y >= 1) continue;
    const [s, n] = along(x, y);
    // the end-stop: a baulk of timber across the rails' end, at s 0.32 (toward -x / -y)
    if ((kind === 'endX' || kind === 'endY') && s < 0.3) continue;
    // sleepers
    const sl = ((s / SLEEPER) % 1 + 1) % 1;
    const onSleeper = Math.abs(n) < 0.3 && sl < 0.38;
    // bars
    const bar = Math.abs(Math.abs(n) - GAUGE);
    if (bar < 0.035) {
      p.set(px, py, n < 0 ? IRON[4] : IRON[3]);
      continue;
    }
    if (bar < 0.06) {
      p.set(px, py, IRON[1]);
      continue;
    }
    if (onSleeper) p.set(px, py, sl < 0.08 ? WOOD[4] : sl > 0.32 ? WOOD[1] : WOOD[hash(Math.floor(s * 12), Math.floor(n * 8), 1351) > 0.8 ? 2 : 3]);
  }
  if (kind === 'endX' || kind === 'endY') {
    // the end-stop's baulk, and a stake driven in behind it
    const ax = kind === 'endX';
    const box = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number) =>
      iso.box(x0, y0, x1, y1, z0, z1, { top: () => WOOD[4], left: (_u, v, _w, h) => WOOD[v === h - 1 ? 1 : 3], right: (_u, v, _w, h) => WOOD[v === h - 1 ? 0 : 2] });
    if (ax) box(0.22, 0.2, 0.36, 0.8, 0, 7);
    else box(0.2, 0.22, 0.8, 0.36, 0, 7);
  }
  return p.sprite(ox, oy, GRAIN);
}

// =================================================================================================
// PAINTED IN DEPTH: a Deep (art/chapel.ts) on a canvas of its own, (0, 0, 0) of the world at its anchor

/** A canvas painted in depth: `w` x `h`, the world's (0, 0, 0) at (ax, ay). */
function deepCanvas(w: number, h: number, ax: number, ay: number): { p: Px; D: Deep; done: (lights?: Light[]) => Sprite } {
  const p = new Px(w, h);
  const D = new Deep(p, ax, ay);
  return {
    p,
    D,
    done: (lights) => {
      K.noLone(p);
      const s = p.sprite(ax, ay, GRAIN);
      if (lights?.length) s.lights = lights;
      return s;
    },
  };
}
type V3 = [number, number, number];
/** A LONG BONE from a to b (x, y in tiles, z in picture pixels), `r` thick (tiles): a shaft swelling to a knob at each end. */
export function boneSolid(a: V3, b: V3, r: number, ramp: R5 = BONE): Solid {
  const A: V3 = [a[0], a[1], a[2] / 32];
  const B: V3 = [b[0], b[1], b[2] / 32];
  const ab: V3 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
  const L2 = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2 || 1e-6;
  const R = r * 1.55;
  const near = (x: number, y: number, z: number): { d: number; t: number; n: V3 } => {
    const q: V3 = [x - A[0], y - A[1], z / 32 - A[2]];
    const t = Math.max(0, Math.min(1, (q[0] * ab[0] + q[1] * ab[1] + q[2] * ab[2]) / L2));
    const n: V3 = [q[0] - ab[0] * t, q[1] - ab[1] * t, q[2] - ab[2] * t];
    return { d: Math.hypot(n[0], n[1], n[2]), t, n };
  };
  // (its radius along it: a knob at each end, the shaft narrowing between)
  const rad = (t: number): number => r * (0.8 + 0.75 * Math.max(0, 1 - Math.min(t, 1 - t) * 7));
  return {
    box: { x0: Math.min(A[0], B[0]) - R, y0: Math.min(A[1], B[1]) - R, z0: Math.max(0, Math.min(a[2], b[2]) - R * 32), x1: Math.max(A[0], B[0]) + R, y1: Math.max(A[1], B[1]) + R, z1: Math.max(a[2], b[2]) + R * 32 },
    inside: (x, y, z) => {
      const q = near(x, y, z);
      return q.d < rad(q.t) && z >= 0;
    },
    shade: (x, y, z) => {
      const q = near(x, y, z);
      const k = K.litTone(q.n[0], q.n[1], q.n[2]);
      return ramp[clampK(k)];
    },
  };
}
/** A rib: a curve of bone from `a` bowing out by `bow` to `b`, as a few short bones. */
function ribSolids(a: V3, b: V3, bow: V3, r: number): Solid[] {
  const out: Solid[] = [];
  const at = (t: number): V3 => [a[0] + (b[0] - a[0]) * t + bow[0] * Math.sin(Math.PI * t), a[1] + (b[1] - a[1]) * t + bow[1] * Math.sin(Math.PI * t), a[2] + (b[2] - a[2]) * t + bow[2] * Math.sin(Math.PI * t)];
  for (let i = 0; i < 4; i++) out.push(boneSolid(at(i / 4), at((i + 1) / 4), r * (i === 0 ? 1.1 : 0.8)));
  return out;
}
/** A skull laid in the depth picture: face on (8 x 8, the chapel kit's), or turned away (its dome), at the world point `c`. */
function skullAt(D: Deep, c: V3, face: boolean, seed: number, down = 0): void {
  const [X, Y] = D.at(c[0], c[1], c[2]);
  const x0 = Math.round(X) - 4;
  const y0 = Math.round(Y) - 6;
  const d = c[0] + c[1] + 0.06;
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
    let col: string | null;
    if (face) col = K.skullPx(seed % 3 === 0 ? 7 - i : i, j, down, BONE);
    else {
      const r = Math.hypot(i - 3.5, (j - 3.5) * 1.1);
      col = r > 4 ? null : BONE[clampK((i + j < 6 ? 4 : i + j > 9 ? 1 : 3) - down)];
      if (col && j === 7) col = null;
    }
    if (col) D.put(x0 + i, y0 + j, d, col);
  }
}

// =================================================================================================
// THE HEAP, against the cut: 3 tiles along the wall, 2 out from it. Laid along x: the wall at y = 0, the heap over x 0 to 3, y 0
// to 2, its foot (where the slide's fan starts) at (1.5, 2). Along y the same turned: the wall at x = 0.

/** Its sizes as it is spent: how high (picture pixels) and how far out (tiles) its slope reaches. */
export const HEAP_SIZES = [{ tall: 66, out: 2.0 }, { tall: 50, out: 1.7 }, { tall: 36, out: 1.4 }] as const;
export const HEAP_CANVAS = { w: 240, h: 200, ax: 120, ay: 96 };
/** The heap's height at (a along the wall from its start, b out from it), size `sz`. */
function heapTop(a: number, b: number, sz: number): number {
  const S = HEAP_SIZES[sz];
  const ua = (a - 1.5) / (1.55 - sz * 0.12);
  const ub = b / S.out;
  if (ub < 0) return -1;
  // (a half dome against the wall under the cut, highest there, sloping out to the floor; lumpy)
  const r = Math.hypot(ua, ub);
  if (r > 1.12) return -1;
  return S.tall * Math.max(0, 1 - r * r) ** 0.85 + (noise(a * 3.1, b * 3.1, 1401 + sz) - 0.5) * 8 - (r > 0.95 ? (r - 0.95) * 30 : 0);
}
/** Where a point of the heap's own frame (a along, b out, z up) is in the world, laid along x or y. */
const hw = (alongX: boolean, a: number, b: number): [number, number] => (alongX ? [a, b] : [b, a]);
/** The bones laid over the heap, size `sz`: [kind, a, b, z, yaw, pitch, long, seed]. Seeded so the same heap is the same heap. */
interface HeapBone { kind: 'long' | 'skull' | 'skullBack' | 'rib' | 'haft'; a: number; b: number; z: number; yaw: number; pitch: number; long: number; seed: number }
function heapBones(sz: number): HeapBone[] {
  const out: HeapBone[] = [];
  const n = [190, 140, 100][sz];
  for (let i = 0; i < n; i++) {
    const a = 0.1 + hash(i, 1, 1411) * 2.8;
    const b = 0.04 + hash(i, 2, 1411) * HEAP_SIZES[sz].out * 0.98;
    const top = heapTop(a, b, sz);
    if (top < 1) continue;
    const r = hash(i, 3, 1411);
    const kind: HeapBone['kind'] = r < 0.2 ? 'skull' : r < 0.27 ? 'skullBack' : r < 0.4 ? 'rib' : 'long';
    out.push({ kind, a, b, z: top - 1 - hash(i, 4, 1411) * 3, yaw: hash(i, 5, 1411) * Math.PI, pitch: (hash(i, 6, 1411) - 0.5) * 0.7, long: 0.26 + hash(i, 7, 1411) * 0.24, seed: i });
  }
  // (the pick's haft, sticking out of it, its iron head buried)
  out.push({ kind: 'haft', a: 2.1, b: 0.7, z: heapTop(2.1, 0.7, sz) * 0.6, yaw: 0.6, pitch: 0.9, long: 0.6, seed: 999 });
  return out;
}
/** A bone jostled in the shake's frame `f` (0: still), or slid down the heap's flank (`slid` 0 to 1 for the few that go). */
function shaken(bn: HeapBone, f: number, sz: number): HeapBone {
  if (f <= 0) return bn;
  const j = (k: number): number => (hash(bn.seed, f, 1421 + k) - 0.5);
  const slides = bn.kind !== 'haft' && hash(bn.seed, 7, 1431) < 0.07 && bn.b > HEAP_SIZES[sz].out * 0.4;
  if (slides) {
    // (slid off down the flank toward the floor and out, over the six frames)
    const k = Math.min(1, f / 5);
    const b = bn.b + k * 0.55;
    const top = Math.max(0, heapTop(bn.a, b, sz));
    return { ...bn, b, z: Math.max(1.5, top * (1 - k) + 1.5 * k), yaw: bn.yaw + k * 1.4 };
  }
  return { ...bn, a: bn.a + j(1) * 0.05, b: bn.b + j(2) * 0.04, z: bn.z + j(3) * 3 + (f % 2 ? 1.5 : -0.5), yaw: bn.yaw + j(4) * 0.4 };
}
/** THE HEAP, size `sz` (0 the whole, 2 the last), its shake's frame `f` (0 still; 1 to 6 the shake). Anchored at its footprint's top vertex (a 0, b 0). */
export function heap(alongX: boolean, sz: number, f = 0): Sprite {
  const C = HEAP_CANVAS;
  const { D, done } = deepCanvas(C.w, C.h, C.ax, C.ay);
  // THE MASS UNDER THE BONES: packed bone, broken bits and dust, so that nothing shows through
  const field = (x: number, y: number, z: number): number => {
    const [a, b] = alongX ? [x, y] : [y, x];
    const t = heapTop(a, b, sz) + (f > 0 ? (hash(Math.floor(a * 6), Math.floor(b * 6), f) - 0.5) * 2 : 0);
    return t < 0 ? 1 : z - (t - 3);
  };
  const [x1, y1] = hw(alongX, 3.2, 2.6);
  D.march({
    box: { x0: -0.2, y0: -0.2, z0: 0, x1, y1, z1: 60 },
    inside: (x, y, z) => field(x, y, z) < 0,
    shade: (x, y, z) => {
      const e = 0.04;
      const gx = (field(x + e, y, z) - field(x - e, y, z)) / (2 * e);
      const gy = (field(x, y + e, z) - field(x, y - e, z)) / (2 * e);
      const k = K.litTone(gx / 32, gy / 32, 1);
      // (a mess of small bones and dust: a speckle in the bone's tones, gaps dark)
      const g = hash(Math.floor(x * 16), Math.floor(y * 16) + Math.floor(z / 4) * 7, 1441);
      // (packed small bones and dust, a step under the bones laid over it)
      if (g < 0.04) return SEAM;
      if (g < 0.32) return BONE[clampK(k - 2)];
      return BONE[clampK(k - 1)];
    },
  }, 0.02);
  // THE BONES ON IT
  const skulls: [V3, boolean, number][] = [];
  for (const b0 of heapBones(sz)) {
    const bn = shaken(b0, f, sz);
    const [cx, cy] = hw(alongX, bn.a, bn.b);
    const c: V3 = [cx, cy, Math.max(2, bn.z)];
    if (bn.kind === 'skull' || bn.kind === 'skullBack') {
      skulls.push([[c[0], c[1], c[2] + 2], bn.kind === 'skull', bn.seed]);
      continue;
    }
    const half = bn.long / 2;
    const dir: V3 = [Math.cos(bn.yaw) * Math.cos(bn.pitch), Math.sin(bn.yaw) * Math.cos(bn.pitch), Math.sin(bn.pitch) * 32];
    const a: V3 = [c[0] - dir[0] * half, c[1] - dir[1] * half, Math.max(1, c[2] - dir[2] * half)];
    const b: V3 = [c[0] + dir[0] * half, c[1] + dir[1] * half, Math.max(1, c[2] + dir[2] * half)];
    if (bn.kind === 'long') D.march(boneSolid(a, b, 0.04 + (bn.seed % 3) * 0.006), 0.012);
    else if (bn.kind === 'rib') for (const s of ribSolids(a, b, [dir[1] * 0.08, -dir[0] * 0.08, 6], 0.022)) D.march(s, 0.012);
    else {
      // (the pick's haft: old timber, up out of the heap, its butt split)
      const top: V3 = [c[0] + 0.05, c[1] + 0.25, c[2] + 26];
      D.march(K.boxSolid([(c[0] + top[0]) / 2, (c[1] + top[1]) / 2, (c[2] + top[2]) / 2], [0.035, 0.035, Math.hypot(top[0] - c[0], top[1] - c[1], (top[2] - c[2]) / 32) / 2], alongX ? 0.3 : 1.2, 0, WOOD, true, alongX ? -0.55 : 0.55), 0.01);
      // (its iron head, one point showing out of the bones)
      D.march(K.boxSolid([c[0] - 0.04, c[1] - 0.06, c[2] + 2], [0.16, 0.03, 2 / 32], alongX ? 0.2 : 1.37, 0, IRON, false, 0.3), 0.01);
    }
  }
  for (const [c, face, seed] of skulls) skullAt(D, c, face, seed, 0);
  return done();
}
/** A point of the heap's crest and face, as the eye sees it (for the cracks and his fire), size `sz`. */
function heapFace(alongX: boolean, sz: number): { pts: [number, number][]; D: Deep } {
  const C = HEAP_CANVAS;
  const p = new Px(C.w, C.h);
  const D = new Deep(p, C.ax, C.ay);
  const pts: [number, number][] = [];
  for (let i = 0; i < 26; i++) {
    const a = 0.25 + (i / 25) * 2.5;
    for (const bk of [0.15, 0.4, 0.62]) {
      const b = HEAP_SIZES[sz].out * bk;
      const z = heapTop(a, b, sz);
      if (z < 4) continue;
      const [x, y] = hw(alongX, a, b);
      const [X, Y] = D.at(x, y, z);
      pts.push([Math.round(X), Math.round(Y)]);
    }
  }
  return { pts, D };
}
/** THE HEAP'S FACE CRACKING, the slide's warning (frame `f`, 0 to 5, over its 0.9 s): lines of the enemy's pink burning to gold, spreading down its face toward the fan. Laid over the heap's picture. */
export function heapCracks(alongX: boolean, sz: number, f: number): Sprite {
  const C = HEAP_CANVAS;
  const p = new Px(C.w, C.h);
  const D = new Deep(p, C.ax, C.ay);
  const k = (f + 1) / 6;
  const lights: Light[] = [];
  for (let n = 0; n < 7; n++) {
    // (each from the crest, wandering down the face toward the fan's way, growing with k)
    const a = 0.45 + (n / 6) * 2.1 + (hash(n, 1, 1451) - 0.5) * 0.25;
    let b = HEAP_SIZES[sz].out * 0.12;
    let along = a;
    const steps = Math.floor(5 + 22 * k * (0.7 + 0.3 * hash(n, 2, 1451)));
    let [x, y] = hw(alongX, along, b);
    let [X, Y] = D.at(x, y, heapTop(along, b, sz));
    for (let s = 0; s < steps; s++) {
      b += 0.045;
      along += (hash(n, s, 1453) - 0.5) * 0.09;
      const z = heapTop(along, b, sz);
      if (z < 2) break;
      [x, y] = hw(alongX, along, b);
      const [X2, Y2] = D.at(x, y, z);
      // (the older part of the crack has burned to gold, its new end still pink)
      const age = (steps - s) / steps;
      const col = k > 0.8 && age > 0.3 ? PINK[4] : age > 0.45 ? PINK[3] : PINK[2];
      p.line(Math.round(X), Math.round(Y), Math.round(X2), Math.round(Y2), col);
      if (k > 0.5 && s % 3 === 0) p.set(Math.round(X2) + 1, Math.round(Y2), PINK[1]);
      X = X2;
      Y = Y2;
    }
    if (n % 2 === 0) lights.push({ x: X / GRAIN, y: Y / GRAIN, r: 8 + 10 * k, color: PINK[2], a: 0.25 + 0.3 * k } as Light);
  }
  const s = p.sprite(C.ax, C.ay, GRAIN);
  s.lights = lights;
  return s;
}
/** HIS FIRE ON THE HEAP: tongues of the enemy's fire licking over its crest and running down its face (frame `f` of six), when he raises from it. */
export function heapFire(alongX: boolean, sz: number, f: number): Sprite {
  const C = HEAP_CANVAS;
  const p = new Px(C.w, C.h);
  const { pts } = heapFace(alongX, sz);
  const lights: Light[] = [];
  pts.forEach(([X, Y], i) => {
    if (hash(i, 1, 1461) > 0.42) return;
    const tall = 6 + Math.floor(hash(i, 2, 1461) * 9) + ((f + i) % 3) * 2;
    const sway = Math.round(Math.sin(f * 1.3 + i) * 1.5);
    for (let j = 0; j < tall; j++) {
      const h = j / tall;
      const w = Math.max(0, Math.round((1 - h) * 2.6 + (hash(i, j + f, 1463) > 0.7 ? 1 : 0)));
      const sx = Math.round(sway * h);
      for (let q = -w; q <= w; q++) {
        const core = Math.abs(q) < w * 0.5 && h < 0.55;
        p.set(X + q + sx, Y - j, core ? PINK[4] : h < 0.4 ? PINK[3] : h < 0.75 ? PINK[2] : PINK[1]);
      }
    }
    // (an ember flying up off it)
    if ((i + f) % 4 === 0) p.set(X + sway * 2, Y - tall - 3 - (f % 3) * 2, PINK[3]);
    if (i % 4 === 0) lights.push({ x: X / GRAIN, y: (Y - 6) / GRAIN, r: 26, color: PINK[2], a: 0.3 } as Light);
  });
  const s = p.sprite(C.ax, C.ay, GRAIN);
  s.lights = lights;
  return s;
}

// =================================================================================================
// THE SLIDE: its fan, 100 degrees and 5 tiles, from the heap's foot (1.5, 2) along x (out toward +y); along y turned

export const FAN = { reach: 5, half: 50, apexA: 1.5, apexB: 2.0 };
export const SLIDE_CANVAS = { w: 720, h: 420, ax: 360, ay: 80 };
/** Where (along the fan's way `r`, across it at angle `t` degrees from its middle) is in the heap's frame (a, b). */
function fanPt(r: number, t: number): [number, number] {
  const q = (t * Math.PI) / 180;
  return [FAN.apexA + Math.sin(q) * r, FAN.apexB + Math.cos(q) * r];
}
/** A bone lying in the scree or the wave: [a, b, z, yaw, pitch, long, kind]. */
function screeBones(n: number, rMax: number, seed: number, front = 0): [number, number, number, number, number, number, number][] {
  const out: [number, number, number, number, number, number, number][] = [];
  for (let i = 0; i < n; i++) {
    // (more of them near the heap, thinning out; `front`: crowding at the wave's front)
    let r = Math.sqrt(hash(i, 1, seed)) * rMax;
    if (front > 0 && hash(i, 7, seed) < front) r = rMax * (0.75 + 0.25 * hash(i, 8, seed));
    const t = (hash(i, 2, seed) - 0.5) * 2 * FAN.half * 0.97;
    const [a, b] = fanPt(r, t);
    out.push([a, b, 1.5, hash(i, 3, seed) * Math.PI, 0, 0.18 + hash(i, 4, seed) * 0.2, hash(i, 5, seed)]);
  }
  return out;
}
function layBones(D: Deep, alongX: boolean, list: [number, number, number, number, number, number, number][], lift: (i: number) => number = () => 0): void {
  list.forEach(([a, b, z, yaw, pitch, long, kind], i) => {
    const [x, y] = hw(alongX, a, b);
    const zz = z + lift(i);
    if (kind < 0.16) {
      skullAt(D, [x, y, zz + 3], kind < 0.1, i, 1);
      return;
    }
    const dir: V3 = [Math.cos(yaw), Math.sin(yaw), Math.sin(pitch) * 32];
    const h = long / 2;
    D.march(boneSolid([x - dir[0] * h, y - dir[1] * h, Math.max(1, zz - dir[2] * h)], [x + dir[0] * h, y + dir[1] * h, Math.max(1, zz + dir[2] * h)], 0.032), 0.014);
  });
}
/** THE SCREE: loose bones left lying over the fan's tiles, plain (the game fades it in its last second). */
export function scree(alongX: boolean): Sprite {
  const C = SLIDE_CANVAS;
  const { p, D, done } = deepCanvas(C.w, C.h, C.ax, C.ay);
  // (the bone dust under them, in drifts, thickest by the heap)
  for (let py = 0; py < C.h; py++) for (let px = 0; px < C.w; px++) {
    const dx = px + 0.5 - C.ax;
    const dy = py + 0.5 - C.ay;
    const x = (dx / 32 + dy / 16) / 2;
    const y = (dy / 16 - dx / 32) / 2;
    const [a, b] = alongX ? [x, y] : [y, x];
    const ra = a - FAN.apexA;
    const rb = b - FAN.apexB;
    const r = Math.hypot(ra, rb);
    const t = (Math.atan2(ra, rb) * 180) / Math.PI;
    if (r > FAN.reach || Math.abs(t) > FAN.half || rb < -0.1) continue;
    const thick = 0.75 - (r / FAN.reach) * 0.55;
    const n = fbm(x * 2.6, y * 2.6, 1471);
    if (n < 1 - thick) continue;
    p.set(px, py, DUSTW[clampK(n > 1.05 - thick * 0.5 ? 3 : 2)]);
  }
  layBones(D, alongX, screeBones(170, FAN.reach * 0.98, 1473));
  return done();
}
/** THE WAVE OF BONES over the fan, frame `f` (0 to 2: a third, two thirds, all of it): the heap's face let go, bones pouring out, the front of it tumbling and in the air, smears of speed behind. */
export function slideWave(alongX: boolean, f: number): Sprite {
  const C = SLIDE_CANVAS;
  const { p, D, done } = deepCanvas(C.w, C.h, C.ax, C.ay);
  const reach = FAN.reach * [0.6, 0.86, 1.04][f];
  // (the smears behind the front: lines of dust along the fan's rays, the after-images of the flash)
  for (let i = 0; i < 26; i++) {
    const t = (hash(i, 1, 1481) - 0.5) * 2 * FAN.half;
    const r0 = reach * (0.25 + 0.3 * hash(i, 2, 1481));
    const r1 = reach * 0.92;
    const [a0, b0] = fanPt(r0, t);
    const [a1, b1] = fanPt(r1, t);
    const [x0, y0] = hw(alongX, a0, b0);
    const [x1, y1] = hw(alongX, a1, b1);
    const [X0, Y0] = D.at(x0, y0, 4);
    const [X1, Y1] = D.at(x1, y1, 4);
    p.line(Math.round(X0), Math.round(Y0), Math.round(X1), Math.round(Y1), i % 3 === 0 ? DUSTW[4] : DUSTW[3]);
  }
  // (the mass of it: dust under, bones over; its front ragged, a lip of bones and dust breaking unevenly along the arc, never a
  // drawn edge; behind it the dust in drifts with the floor showing through)
  const edge = (t: number): number => reach * (0.84 + 0.2 * fbm(t * 0.07 + 3.1, f * 2.3 + 0.7, 1489));
  for (let py = 0; py < C.h; py++) for (let px = 0; px < C.w; px++) {
    const dx = px + 0.5 - C.ax;
    const dy = py + 0.5 - C.ay;
    const x = (dx / 32 + dy / 16) / 2;
    const y = (dy / 16 - dx / 32) / 2;
    const [a, b] = alongX ? [x, y] : [y, x];
    const ra = a - FAN.apexA;
    const rb = b - FAN.apexB;
    const r = Math.hypot(ra, rb);
    const t = (Math.atan2(ra, rb) * 180) / Math.PI;
    const e = edge(t);
    if (r > e || Math.abs(t) > FAN.half + 4 || rb < -0.2) continue;
    const n = fbm(x * 3, y * 3, 1483 + f);
    const into = (e - r) / 0.9; // 0 at the front, 1 a tile behind it
    if (into < 1) {
      // the lip: clumps, thinning to nothing at the very front
      if (n < 0.62 - into * 0.3 || hash(px, py, 1497 + f) < 0.22 * (1 - into)) continue;
      p.set(px, py, DUSTW[clampK(n > 0.72 ? 4 : n > 0.55 ? 3 : 2)]);
      continue;
    }
    if (n < 0.5) continue;
    p.set(px, py, DUSTW[clampK(n > 0.68 ? 3 : n > 0.57 ? 2 : 1)]);
  }
  // (the dust thrown up off the front: billows over the lip, lit on their upper left, ragged at their rims)
  for (let i = 0; i < 34; i++) {
    const t = (hash(i, 1, 1499 + f) - 0.5) * 2 * FAN.half;
    const r = edge(t) - 0.15 - hash(i, 2, 1499) * 0.5;
    const [a, b] = fanPt(r, t);
    const [x, y] = hw(alongX, a, b);
    const [X, Y] = D.at(x, y, 6 + hash(i, 3, 1499) * 12);
    const rad = 4 + hash(i, 4, 1499 + f) * 6 + f * 2;
    for (let q = -rad; q <= rad; q++) for (let w = -rad * 0.7; w <= rad * 0.7; w++) {
      const d = Math.hypot(q / rad, w / (rad * 0.7));
      if (d > 1 || hash(Math.round(X + q), Math.round(Y + w), 1501 + f) < 0.15 + d * 0.45) continue;
      const lit = (q + w) / rad < -0.35;
      p.set(Math.round(X + q), Math.round(Y + w), lit ? DUSTW[4] : d > 0.75 ? DUSTW[2] : DUSTW[3]);
    }
  }
  const list = screeBones(130 + f * 40, reach, 1485 + f, 0.45);
  layBones(D, alongX, list, (i) => {
    const r = Math.hypot(list[i][0] - FAN.apexA, list[i][1] - FAN.apexB);
    // (those at the front thrown up, the rest low and rolling)
    return r > reach * 0.72 ? 6 + hash(i, 9, 1487) * 22 : hash(i, 9, 1487) * 4;
  });
  return done();
}
export const ROLL_FRAMES = 12;
/** THE SKULLS ROLLING ON past the fan's edge and stopping, and the dust rolling out and settling (frame `f` of twelve, 0.4 s). Laid over the scree. */
export function slideRoll(alongX: boolean, f: number): Sprite {
  const C = SLIDE_CANVAS;
  const { p, D, done } = deepCanvas(C.w, C.h, C.ax, C.ay);
  const k = f / (ROLL_FRAMES - 1);
  // THE DUST: a long low bank rolling out over the fan's edge, thinning (crisp clumps, dithered as it goes)
  for (let i = 0; i < 70; i++) {
    const t = (hash(i, 1, 1491) - 0.5) * 2 * (FAN.half + 6);
    const r = FAN.reach * (0.55 + 0.5 * hash(i, 2, 1491)) + k * 0.6;
    const [a, b] = fanPt(r, t);
    const [x, y] = hw(alongX, a, b);
    const [X, Y] = D.at(x, y, 4 + k * 10 * hash(i, 3, 1491));
    const rad = 5 + hash(i, 4, 1491) * 7 + k * 6;
    const thin = 0.25 + k * 0.7;
    for (let q = -rad; q <= rad; q++) for (let w = -rad * 0.55; w <= rad * 0.55; w++) {
      const d = Math.hypot(q / rad, w / (rad * 0.55));
      if (d > 1) continue;
      const px = Math.round(X + q);
      const py = Math.round(Y + w);
      if (hash(px, py, 1493 + f) < thin + d * 0.3) continue;
      p.set(px, py, w < -rad * 0.2 ? DUSTW[4] : d > 0.7 ? DUSTW[2] : DUSTW[3]);
    }
  }
  // THE SKULLS: bounced out past the edge, rolling, and stopping, each its own way
  for (let i = 0; i < 9; i++) {
    const t = (hash(i, 1, 1495) - 0.5) * 2 * FAN.half * 0.9;
    const stop = FAN.reach + 0.3 + hash(i, 2, 1495) * 1.2;
    const go = Math.min(1, k * (1.2 + hash(i, 3, 1495) * 0.6));
    const ease = 1 - (1 - go) ** 2;
    const r = FAN.reach * 0.8 + (stop - FAN.reach * 0.8) * ease;
    const hop = Math.abs(Math.sin(ease * Math.PI * 2.5)) * 12 * (1 - ease);
    const [a, b] = fanPt(r, t);
    const [x, y] = hw(alongX, a, b);
    skullAt(D, [x, y, 3 + hop], Math.floor(ease * 6 + i) % 2 === 0, i, 0);
  }
  return done();
}

// =================================================================================================
// THE BREACH: three tiles of the chapel's wall broken open into the mine. Laid as the chapel kit's stretches are: along x its face
// on y = 1 from a 0 to 3; along y on x = 1. Anchored at the foot of the face under its middle tile's middle.

/** The way through: a jagged arch, a along the stretch from its middle, how high. */
export const ARCH = { a: 1.5, half: 0.98, spring: 30, rise: 24 };
/** How far out of the way a point of the wall is (less than 1: in it), ragged. */
function archE(a: number, up: number): number {
  const da = (a - ARCH.a) / ARCH.half;
  const top = ARCH.spring + ARCH.rise * Math.sqrt(Math.max(0, 1 - da * da));
  const rag = (fbm(a * 3.3, up / 8, 1501) - 0.5) * 0.34;
  if (up < ARCH.spring) return Math.abs(da) + rag * 0.6;
  return Math.max(Math.abs(da), up / top) + rag;
}
const breachBases = new Map<boolean, { S: ReturnType<typeof K.stretchOf>; rockPx: Set<number>; rimPx: Map<number, number> }>();
/** The broken face: the chapel's stone, cracked back from the way through a tile either side, the mine's rock in the break. */
function breachFace(alongX: boolean, f: number) {
  return (U: number, up: number): string | null => {
    const a = alongX ? (U + 0.5) / 32 : 3 - (U + 0.5) / 32;
    const e = archE(a, up);
    if (e < 1) return null;
    const J = alongX ? U % 64 : (95 - U) % 64;
    let c = K.chapelAt(J, up, alongX ? 1 : -1, 37, f, 'chapel') ?? SEAM;
    // (round the way through, a band of the mine's rock showing where the dressed stone has fallen away)
    if (e < 1.18) c = rockAt(U, up, 1503, true, K.ROCK as R5);
    if (e >= 1.18 && e < 1.22) c = up > ARCH.spring ? SEAM : STONE[4];
    // (cracks running out through the stone a tile either side)
    const cr = Math.abs(fbm(a * 4.6, up / 11, 1505) - 0.5);
    if (e < 2.2 && cr < 0.012 + 0.012 * (2.2 - e)) c = SEAM;
    // (dust and earth down the stone under the break, either side)
    if (up < 14 && e < 1.6 && fbm(a * 2.4, up / 12, 1507) > 0.48 + up / 60) c = mixC(c, EARTH[2], 0.55);
    return c;
  };
}
function breachBase(alongX: boolean) {
  const had = breachBases.get(alongX);
  if (had) return had;
  const S = K.stretchOf(alongX, breachFace(alongX, 0));
  const { D } = S;
  const W = (a: number, b: number, z: number): V3 => [...K.worldOf(alongX, a, b), z] as V3;
  // THE WAY THROUGH'S SIDES: the wall's thickness (a tile of it, the chapel's stone bedded in the mine's rock), broken through: its
  // left jamb's inner face seen, raw rock and broken stone; a few lumps fallen at its foot
  const rockPx = new Set<number>();
  const keep = new Set<number>();
  const marked = (sol: Solid, step: number) => {
    const before = new Float32Array(D.dep);
    // (only where the face is open: the wall's top and its ends are never drawn, as the game's walls)
    D.march(sol, step, (px, py) => S.open.has(py * S.p.w + px));
    for (let i = 0; i < D.dep.length; i++) if (D.dep[i] !== before[i]) {
      rockPx.add(i);
      keep.add(i);
    }
  };
  const [bx0, by0] = K.worldOf(alongX, 0, -1);
  const [bx1, by1] = K.worldOf(alongX, 3, 0);
  marked({
    box: { x0: Math.min(bx0, bx1), y0: Math.min(by0, by1), z0: 0, x1: Math.max(bx0, bx1), y1: Math.max(by0, by1), z1: 72 },
    inside: (x, y, z) => archE(K.wallOf(alongX, x, y)[0], z) >= 1,
    shade: (x, y, z, face) => {
      const b = K.wallOf(alongX, x, y)[1];
      // (the jamb's face: the dressed stone cut through near the room, raw rock behind it, darker the deeper in)
      const deep = -b;
      let c = deep < 0.2 ? (Math.floor(z / 16) % 2 ? STONE[2] : STONE[3]) : rockAt(Math.round(deep * 32) + 40, z, 1519, false, K.ROCK as R5);
      if (deep < 0.2 && (z % 16 === 15 || deep < 0.03)) c = SEAM;
      if (face === 'z') c = K.ROCK[2];
      return mixC(c, BEYOND, Math.min(0.6, deep * 0.55));
    },
  }, 0.01);
  for (let i = 0; i < 5; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const a = ARCH.a + side * ARCH.half * (0.6 + 0.3 * hash(i, 2, 1511));
    const [x, y] = K.worldOf(alongX, a, -0.15 - hash(i, 3, 1511) * 0.6);
    marked(K.rockSolid([x, y, 3], [0.12 + hash(i, 4, 1511) * 0.08, 0.12, 4 + hash(i, 5, 1511) * 3], 1513 + i, K.ROCK as R5), 0.02);
  }
  // THE PROPS: two posts, a cap across them, a wedge over each post (as the chapel's break-in's, but over a way through)
  const yaw = alongX ? 0 : Math.PI / 2;
  const timber: Solid[] = [];
  for (const pa of [0.42, 2.58]) {
    timber.push(K.boxSolid(W(pa, 0.16, 28), [0.09, 0.09, 28 / 32], yaw + 0.03, 0, WOOD));
    timber.push(K.boxSolid(W(pa, 0.16, 55), [0.13, 0.12, 2.5 / 32], yaw, 0, WOOD, false));
  }
  timber.push(K.boxSolid(W(1.5, 0.16, 61), [1.3, 0.12, 4.5 / 32], yaw, 0, WOOD));
  const rimPx = new Map<number, number>();
  for (const t of timber) {
    const before = new Float32Array(D.dep);
    D.march(t, 0.01);
    for (let i = 0; i < D.dep.length; i++) if (D.dep[i] !== before[i]) keep.add(i);
  }
  // (what of the stone and rock and timber faces the way through: lit by its glow at the pulse's height, `rimPx` how near)
  const w = S.p.w;
  const hole = S.open;
  for (let i = 0; i < S.p.d.length / 4; i++) {
    if (!S.p.d[i * 4 + 3] || hole.has(i)) continue;
    const x = i % w;
    const y = Math.floor(i / w);
    let best = 99;
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const j = (y + dy) * w + (x + dx);
      if (hole.has(j)) best = Math.min(best, Math.hypot(dx, dy));
    }
    if (best < 99) rimPx.set(i, best);
  }
  for (const i of keep) S.wall.delete(i);
  const out = { S, rockPx, rimPx };
  breachBases.set(alongX, out);
  return out;
}
/** THE LANTERN on a nail in the near prop (its flame frame `f`), an honest orange. */
const BREACH_LANTERN = { a: 0.62, up: 44 };
/** THE BREACH, frame `f` (the lantern's flame), `lit` at the pulse's height. */
export function breach(alongX: boolean, f: number, lit: boolean): Sprite {
  const B = breachBase(alongX);
  const S = K.restretch(B.S, breachFace(alongX, f));
  const { D, p } = S;
  // (the way through: clear, so that the drift behind it is seen)
  for (const i of S.open) if (D.dep[i] <= -1e8) p.d[i * 4 + 3] = 0;
  // THE LANTERN
  const [lx, ly] = D.at(...K.worldOf(alongX, BREACH_LANTERN.a, 0.34), BREACH_LANTERN.up);
  const X = Math.round(lx);
  const Y = Math.round(ly);
  const d = 100;
  for (let j = -9; j < -6; j++) D.put(X, Y + j, d, IRON[3]);
  for (let i = -3; i <= 3; i++) D.put(X + i, Y - 6 + Math.floor(Math.abs(i) / 2), d, i < 0 ? IRON[3] : IRON[1]);
  for (let j = -5; j < 4; j++) for (let i = -3; i <= 3; i++) {
    const edge = Math.abs(i) === 3 || j === -5;
    let c: string = edge ? (i < 0 ? IRON[3] : IRON[1]) : FIRE[2];
    if (!edge && i === 0) c = IRON[2];
    else if (!edge && j > -4 && j < 2) c = j < -1 + (f % 2) ? FIRE[4] : FIRE[3];
    D.put(X + i, Y + j, d, c);
  }
  for (let i = -3; i <= 3; i++) D.put(X + i, Y + 4, d, i < 0 ? IRON[3] : IRON[1]);
  if (lit) {
    // AT THE PULSE'S HEIGHT: the rock inside lit pink, the edges toward the way through rim-lit pink burning to gold
    for (const [i, dist] of B.rimPx) {
      if (!p.d[i * 4 + 3]) continue;
      const c = `#${((p.d[i * 4] << 16) | (p.d[i * 4 + 1] << 8) | p.d[i * 4 + 2]).toString(16).padStart(6, '0')}`;
      if ((FIRE as readonly string[]).includes(c)) continue;
      if (B.rockPx.has(i) || dist >= 2.5) continue;
      // (a thin rim round the way through, burning gold at its very edge, pink a step out)
      p.set(i % p.w, Math.floor(i / p.w), dist < 1.5 ? mixC(c, PINK[3], 0.55) : mixC(c, PINK[2], 0.3));
    }
    for (const i of B.rockPx) {
      if (!p.d[i * 4 + 3]) continue;
      const c = `#${((p.d[i * 4] << 16) | (p.d[i * 4 + 1] << 8) | p.d[i * 4 + 2]).toString(16).padStart(6, '0')}`;
      // (the way through's own rock: lit from within)
      p.set(i % p.w, Math.floor(i / p.w), mixC(c, PINK[1], 0.34));
    }
  }
  const s = K.finishStretch(S);
  const lights: Light[] = [{ x: X / GRAIN, y: (Y - 1) / GRAIN, r: 28 + (f % 2), color: FIRE[2], a: 0.42 } as Light];
  s.lights = lights;
  return s;
}
/** Where, on the breach's picture (picture pixels from its anchor), the way through's middle is: the pulse's light, the puff's mouth. */
export function breachMouth(alongX: boolean): [number, number] {
  const B = breachBase(alongX);
  const [x, y] = B.S.D.at(...K.worldOf(alongX, ARCH.a, 0), 30);
  return [x - (alongX ? K.STRETCH.axX : K.STRETCH.axY), y - K.STRETCH.ay];
}
export const PUFF_FRAMES = 18;
/** THE PUFF as it goes dark: one roll of bone dust out of the way through over the chapel's floor (0.6 s), settling and thinning. Anchored at the foot of the way through's middle. */
export function puff(alongX: boolean, f: number): Sprite {
  const W = 360;
  const H = 240;
  const ax = 180;
  const ay = 150;
  const p = new Px(W, H);
  const D = new Deep(p, ax, ay);
  const k = f / (PUFF_FRAMES - 1);
  // (it bursts out in the first third, then hangs, spreads and sinks, thinning to nothing)
  const go = 1 - (1 - Math.min(1, k * 2.2)) ** 3;
  const thin = Math.max(0, (k - 0.3) / 0.7);
  const clumps: [number, number, number, number, number][] = [];
  for (let i = 0; i < 34; i++) {
    const out = -0.2 + (0.3 + 1.7 * hash(i, 1, 1521)) * go;
    const across = (hash(i, 2, 1521) - 0.5) * (1.4 + out * 1.1);
    const rise = 10 + 28 * hash(i, 3, 1521) * go - 10 * thin * thin + 4 * Math.sin(k * 5 + i);
    const r = (6 + hash(i, 4, 1521) * 7) * (0.55 + go * 0.7 + thin * 0.5);
    const [x, y] = alongX ? [across, out] : [out, across];
    clumps.push([x, y, Math.max(r * 0.6, rise), r, i]);
  }
  clumps.sort((u, v) => u[0] + u[1] - (v[0] + v[1]));
  for (const [x, y, z, r, i] of clumps) {
    const [X, Y] = D.at(x, y, z);
    for (let w = -r; w <= r; w++) for (let q = -r; q <= r; q++) {
      const dd = Math.hypot(q / r, w / (r * 0.85));
      if (dd > 1) continue;
      const px = Math.round(X + q);
      const py = Math.round(Y + w);
      // (thinning: a dither eating it from its rim in)
      if (hash(px, py, 1523 + i) < thin * 1.15 - (1 - dd) * 0.3) continue;
      // (lit on its upper left, shadowed lower right)
      const l = (-q - w * 1.2) / r;
      const c = dd > 0.82 && l < 0 ? DUSTW[1] : l > 0.55 ? DUSTW[4] : l > -0.3 ? DUSTW[3] : DUSTW[2];
      p.set(px, py, c);
    }
  }
  return p.sprite(ax, ay, GRAIN);
}

// =================================================================================================
// THE CUT: five tiles of the gallery's far wall where the miners cut into the charnel. Along x its face on y = 1 from a 0 to 5;
// along y on x = 1. Anchored at the foot of its face under its middle (a 2.5).

export const CUT = { tiles: 5, w: 400, h: 260, ay: 170 };
/** The break in the rock: the charnel laid open (a along the cut, up). Less than 1: in it. */
function cutE(a: number, up: number): number {
  const da = (a - 2.5) / 2.05;
  const du = (up - 40) / 30;
  return Math.hypot(da, du * 1.05) + (fbm(a * 2.6, up / 9, 1531) - 0.5) * 0.3;
}
/** What is seen in the charnel laid open, at (a, up): its dressed stone shelves, the long bones' ends in rows, the skulls in rows; a fall of bones out of its foot. */
function charnelAt(a: number, up: number, lit: boolean): string {
  const U = Math.floor(a * 32);
  // (the shelves: slabs of the chapel's stone, a course every 16)
  const shelf = up % 16;
  if (shelf === 15) return STONE[clampK(4 - dn(lit))];
  if (shelf === 14) return STONE[clampK(2 - dn(lit))];
  if (shelf === 13) return SEAM;
  // (an upright between the bays every 40, broken)
  const bay = ((U % 40) + 40) % 40;
  if (bay < 4 && hash(Math.floor(U / 40), Math.floor(up / 16), 1533) > 0.3) return STONE[clampK((bay === 0 ? 4 : bay === 3 ? 1 : 2) - dn(lit))];
  // (in each shelf: two rows of long bones' ends, a row of skulls over them, as the chapel's niches)
  const row = Math.floor(up / 16);
  const j = shelf;
  const id = row * 31 + Math.floor(U / 40);
  if (j < 6) return K.knucklePx(((U + (j > 2 ? 2 : 0) + id) % 5 + 5) % 5, 2 - (j % 3), 0, BONE as R5) ?? mixC(BONE[0], BEYOND, 0.4);
  if (j < 13) {
    const sx = ((U + id * 3) % 9 + 9) % 9;
    return K.skullPx(sx, 12 - j, hash(Math.floor((U + id * 3) / 9), row, 1535) > 0.7 ? 1 : 0, BONE as R5) ?? mixC(BONE[0], BEYOND, 0.5);
  }
  return BEYOND;
}
/** THE CUT, as one picture. */
export function cut(alongX: boolean): Sprite {
  const C = CUT;
  const p = new Px(C.w, C.h);
  const AX = alongX ? 212 : 188;
  // (the world's (0, 0) where the anchor (2.5, 1) along x, or (1, 2.5) along y, falls on AX, ay)
  const OX = alongX ? AX - 2.5 * 32 + 32 : AX + 2.5 * 32 - 32;
  const OY = C.ay - 3.5 * 16;
  const D = new Deep(p, OX, OY);
  const iso = new Iso(p, OX, OY);
  const tops = new Map<number, number>();
  const wall = new Set<number>();
  const shade = (u: number, v: number, w: number, h: number, px: number, py: number): string | null => {
    if (v === 0) tops.set(px, py);
    const up = h - 1 - v;
    const a = alongX ? (u + 0.5) / 32 : 5 - (u + 0.5) / 32;
    const q = (px + 0.5 - OX) / 32;
    D.dep[py * p.w + px] = Math.fround(alongX ? 2 + q : 2 - q);
    const e = cutE(a, up);
    let c: string;
    if (e < 0.93) c = charnelAt(a, up, true);
    else if (e < 1.0) c = up < 40 ? STONE[3] : SEAM;
    else {
      c = drillAt(u, up, 1537, true) ?? rockAt(u, up, 1539, true);
      wall.add(py * p.w + px);
    }
    return alongX ? c : shaded(c);
  };
  if (alongX) iso.left(0, 5, 1, 0, WALL, shade);
  else iso.right(1, 0, 5, 0, WALL, shade);
  // THE BONES POURING OUT of the break's foot onto the heap: a fall of them down the face, out toward the room
  for (let i = 0; i < 60; i++) {
    const a = 1.0 + hash(i, 1, 1541) * 3.0;
    const up = 4 + hash(i, 2, 1541) * 26;
    if (cutE(a, up) > 1.05) continue;
    const b = 0.05 + (30 - up) * 0.012 + hash(i, 3, 1541) * 0.15;
    const [x, y] = K.worldOf(alongX, a, b);
    const yaw = hash(i, 4, 1541) * Math.PI;
    const l = 0.12 + hash(i, 5, 1541) * 0.16;
    const dir: V3 = [Math.cos(yaw) * l, Math.sin(yaw) * l, (hash(i, 6, 1541) - 0.5) * 10];
    if (hash(i, 7, 1541) < 0.2) skullAt(D, [x, y, up], true, i, 0);
    else D.march(boneSolid([x - dir[0], y - dir[1], up - dir[2]], [x + dir[0], y + dir[1], up + dir[2]], 0.03), 0.014);
  }
  fadeTops(p, tops, (x, y) => wall.has(y * p.w + x));
  K.noLone(p);
  return p.sprite(AX, C.ay, GRAIN);
}

// =================================================================================================
// THE TIMBER SET ACROSS THE DRIFT: its cap from the wall it is seen on to the far side, and its far post. Along x the cap runs along
// x from the wall at x 0 (a drift running along y, its wall on the -x side); along y it runs along y (a drift along x). Anchored
// at the floor point where the cap meets the wall's face, under it.

export const SET = { span: 3, cap: 66, capH: 8 };
/** THE CAP, `split` cracked and sagging; frame `f` (0 still; 1 to 4 the grit running from it as he passes, the prop creaking). */
export function setCap(alongX: boolean, split: boolean, f = 0): Sprite {
  const { p, D, done } = deepCanvas(256, 200, 128, 140);
  const along = (s: number, n: number, z: number): V3 => (alongX ? [s, n, z] : [n, s, z]);
  const shudder = f === 1 || f === 3 ? 1 : 0;
  const sag = split ? 12 : 0;
  // (the cap: a squared baulk, its middle sagging if split, in two halves meeting at the crack)
  const segs = split ? [[0, 1.48], [1.52, 3]] : [[0, 3]];
  for (const [s0, s1] of segs) {
    for (let k = 0; k < 6; k++) {
      const a = s0 + ((s1 - s0) * k) / 6;
      const b = s0 + ((s1 - s0) * (k + 1)) / 6;
      const m = (a + b) / 2;
      // (split: each half a straight baulk broken down to the crack, not bent)
      const z = SET.cap + SET.capH / 2 - (split ? sag * (1 - Math.abs(m - 1.5) / 1.5) : 0) - shudder;
      D.march(K.boxSolid(along(m, 0, z), alongX ? [(b - a) / 2 + 0.005, 0.12, SET.capH / 64] : [0.12, (b - a) / 2 + 0.005, SET.capH / 64], 0, 0, WOOD, true, 0), 0.01);
    }
  }
  // GRIT running from its underside: thin streams from two or three cracks, falling to the floor, a little heap gathering
  if (f > 0) {
    for (let i = 0; i < 3; i++) {
      const s = 0.6 + i * 0.9 + hash(i, 1, 1551) * 0.3;
      const zTop = SET.cap - (split ? sag * (1 - Math.abs(s - 1.5) / 1.5) : 0) - shudder;
      const [X, Y0] = D.at(...(along(s, 0.02, zTop).slice(0, 2) as [number, number]), zTop);
      const [, Yf] = D.at(...(along(s, 0.02, 0).slice(0, 2) as [number, number]), 0);
      const run = (f / 4) * (Yf - Y0);
      for (let y = Math.round(Y0); y < Math.round(Y0 + run); y++) {
        if (hash(i, y + f * 7, 1553) < 0.25) continue;
        const jx = hash(i, y, 1555) < 0.2 ? 1 : 0;
        p.set(Math.round(X) + jx, y, hash(i, y, 1557) < 0.5 ? EARTH[4] : DUSTW[3]);
        if (hash(i, y, 1559) < 0.5) p.set(Math.round(X) + jx + 1, y, EARTH[2]);
      }
      if (f >= 3) for (let q = -2; q <= 2; q++) p.set(Math.round(X) + q, Math.round(Yf) - (Math.abs(q) < 2 && f === 4 ? 1 : 0), EARTH[3]);
    }
  }
  return done();
}
/** THE FAR POST of a set, against the far side of the drift: from the floor to the cap. Anchored at its foot. */
export function setPost(alongX: boolean, split: boolean): Sprite {
  const { D, done } = deepCanvas(64, 120, 32, 100);
  const top = SET.cap;
  const bow = split ? 0.06 : 0;
  for (let k = 0; k < 4; k++) {
    const z = (top * (k + 0.5)) / 4;
    const off = bow * Math.sin((Math.PI * (k + 0.5)) / 4);
    D.march(K.boxSolid(alongX ? [off, 0, z] : [0, off, z], [0.085, 0.085, top / 8 / 32 + 0.004], alongX ? 0 : Math.PI / 2, 0, WOOD), 0.01);
  }
  // (a wedge over it)
  D.march(K.boxSolid([0, 0, top - 2], alongX ? [0.13, 0.11, 2 / 32] : [0.11, 0.13, 2 / 32], 0, 0, WOOD, false), 0.01);
  return done();
}
/** A SET FALLEN across a corner: its post down on the floor at a slant, its cap fallen with one end propped on the rock (an obstacle, not across the way). Anchored at the corner's floor point. */
export function fallenSet(): Sprite {
  const { D, done } = deepCanvas(220, 150, 110, 70);
  // (the post down on the floor along the far wall, the cap fallen across it, one end still up on the rock)
  D.march(boneLikeTimber([0.2, 1.45, 3], [1.75, 1.7, 3], 0.085), 0.01);
  D.march(boneLikeTimber([0.15, 0.35, 36], [1.8, 1.05, 4], 0.11), 0.01);
  // (rock and grit come down with it)
  for (let i = 0; i < 5; i++) D.march(K.rockSolid([0.4 + hash(i, 1, 1561) * 1.0, 0.3 + hash(i, 2, 1561) * 0.8, 4], [0.12, 0.12, 5], 1563 + i, ROCK), 0.02);
  return done();
}
/** A squared timber from a to b (a post or a cap fallen), `r` half-thick. */
function boneLikeTimber(a: V3, b: V3, r: number): Solid {
  const c: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = (b[2] - a[2]) / 32;
  const L = Math.hypot(dx, dy, dz);
  const yaw = Math.atan2(dy, dx);
  const pitch = Math.atan2(dz, Math.hypot(dx, dy));
  return K.boxSolid(c, [L / 2, r, r], yaw, 0, WOOD, true, pitch);
}

// =================================================================================================
// THE PIECES

export interface BreachPiece {
  name: string;
  frames: Sprite[];
  /** Its footprint in tiles (along x, along y), and the depth it sorts at from its anchor. */
  foot: [number, number];
  d: number;
  fps?: number;
}
const side = (r: R5, k: number) => (_u: number, v: number, _w: number, h: number): string => (v === 0 ? r[clampK(k + 1)] : v === h - 1 ? r[clampK(k - 1)] : r[clampK(k)]);

/** THE SHAFT AND WINDLASS (2 by 2): a black hole in a rim of timber; the windlass over it, its drum, its crank, its rope down into the dark, a bucket on its hook; frame `f` of eight: the rope swaying, the drum creaking a quarter turn. Anchored at its footprint's top vertex. */
export const SHAFT_FRAMES = 8;
export function shaft(f: number): Sprite {
  const { p, D, done } = deepCanvas(260, 240, 130, 120);
  // THE HOLE: black, its rim of timber (four baulks round it), the rock showing just inside
  for (let py = 0; py < p.h; py++) for (let px = 0; px < p.w; px++) {
    const dx = px + 0.5 - 130;
    const dy = py + 0.5 - 120;
    const x = (dx / 32 + dy / 16) / 2;
    const y = (dy / 16 - dx / 32) / 2;
    if (x < 0.32 || x > 1.68 || y < 0.32 || y > 1.68) continue;
    // (inside: the rock face of the shaft going down, then the dark)
    const nearRim = Math.min(x - 0.32, y - 0.32);
    D.put(px, py, -50, nearRim < 0.1 && (x - 0.32 < y - 0.32) ? ROCK[1] : BEYOND);
  }
  const rim = (x0: number, y0: number, x1: number, y1: number) =>
    D.march(K.boxSolid([(x0 + x1) / 2, (y0 + y1) / 2, 3], [(x1 - x0) / 2, (y1 - y0) / 2, 3 / 32], 0, 0, WOOD, true), 0.01);
  rim(0.12, 0.12, 1.88, 0.32);
  rim(0.12, 1.68, 1.88, 1.88);
  rim(0.12, 0.32, 0.32, 1.68);
  rim(1.68, 0.32, 1.88, 1.68);
  // THE WINDLASS: two A-frames of timber either side (along x), the drum between them across the hole
  for (const y of [0.22, 1.78]) {
    D.march(boneLikeTimber([0.6, y, 6], [1.0, y, 44], 0.05), 0.01);
    D.march(boneLikeTimber([1.4, y, 6], [1.0, y, 44], 0.05), 0.01);
  }
  // (the drum: a round log, its rope wound on it; turned a quarter over frames 2 to 5)
  const turn = f < 2 ? 0 : f < 6 ? ((f - 1) / 4) * (Math.PI / 2) : Math.PI / 2;
  const drum: Solid = {
    box: { x0: 0.88, y0: 0.2, z0: 34, x1: 1.12, y1: 1.8, z1: 54 },
    inside: (x, y, z) => y > 0.24 && y < 1.76 && Math.hypot(x - 1.0, (z - 44) / 32) < 0.09,
    shade: (x, y, z) => {
      const ang = Math.atan2((z - 44) / 32, x - 1.0) + turn;
      const k = K.litTone(x - 1.0, 0, (z - 44) / 32);
      // (the rope wound round its middle; the log's grain turning with it)
      if (y > 0.7 && y < 1.3) return ((y * 30 + ang * 2) % 1 + 1) % 1 < 0.3 ? SACK[1] : SACK[clampK(k)];
      return Math.abs(Math.sin(ang * 3)) < 0.15 ? WOOD[1] : WOOD[clampK(k)];
    },
  };
  D.march(drum, 0.01);
  // (the crank on its end, turned with it)
  const cx = 1.0 + Math.cos(turn + 0.6) * 0.16;
  const cz = 44 + Math.sin(turn + 0.6) * 0.16 * 32;
  D.march(boneLikeTimber([1.0, 1.82, 44], [cx, 1.84, cz], 0.02), 0.01);
  D.march(boneLikeTimber([cx, 1.84, cz], [cx, 2.0, cz], 0.025), 0.01);
  // THE ROPE down into the dark, swaying, and the bucket on its hook just inside the rim
  const sway = Math.sin((f / SHAFT_FRAMES) * Math.PI * 2) * 0.05;
  const [rx0, ry0] = D.at(1.0, 1.0, 36);
  const [rx1, ry1] = D.at(1.0 + sway, 1.0 - sway * 0.5, 2);
  p.line(Math.round(rx0), Math.round(ry0), Math.round(rx1), Math.round(ry1), SACK[3]);
  p.line(Math.round(rx0) + 1, Math.round(ry0), Math.round(rx1) + 1, Math.round(ry1), SACK[1]);
  const [bx, by] = [Math.round(rx1), Math.round(ry1)];
  for (let j = 0; j < 9; j++) for (let i = -5; i <= 5; i++) {
    if (Math.abs(i) > 4 + j * 0.15) continue;
    p.set(bx + i, by + j, j === 0 ? WOOD[4] : j === 3 || j === 7 ? IRON[2] : WOOD[i < 0 ? 3 : 1]);
  }
  for (let i = -4; i <= 4; i++) p.set(bx + i, by - 3 + Math.round(Math.abs(i) * 0.4), IRON[3]);
  return done();
}
export const STONE_FRAMES = 6;
/** A STONE RATTLING DOWN THE SHAFT: off the rim, bouncing on the shaft's side, gone into the dark (frame `f` of six). Laid over the shaft. */
export function shaftStone(f: number): Sprite {
  const p = new Px(260, 240);
  const D = new Deep(p, 130, 120);
  const k = f / (STONE_FRAMES - 1);
  const [X, Y] = D.at(0.4 + k * 0.25, 0.9 + k * 0.1, 4 - k * k * 30);
  if (k < 0.95) {
    p.set(Math.round(X), Math.round(Y), ROCK[4]).set(Math.round(X) + 1, Math.round(Y), ROCK[2]).set(Math.round(X), Math.round(Y) + 1, ROCK[1]).set(Math.round(X) + 1, Math.round(Y) + 1, ROCK[1]);
    // (grit knocked off with it)
    if (f === 2) p.set(Math.round(X) - 3, Math.round(Y) - 2, ROCK[3]).set(Math.round(X) + 3, Math.round(Y) - 3, ROCK[3]);
  }
  return p.sprite(130, 120, GRAIN);
}
/** THE CART ON THE RAILS' END, heaped with bones instead of ore: the miners' last load. Along x (on rails along x) or along y. Anchored at its middle on the floor. */
export function cart(alongX: boolean): Sprite {
  const { D, done } = deepCanvas(200, 170, 100, 110);
  const L = 0.62;
  const Wd = 0.36;
  const [hx, hy] = alongX ? [L, Wd] : [Wd, L];
  // (the wheels: iron, on the rails)
  for (const s of [-0.38, 0.38]) for (const n of [-GAUGE, GAUGE]) {
    const [x, y] = alongX ? [s, n] : [n, s];
    D.march({
      box: { x0: x - 0.1, y0: y - 0.1, z0: 0, x1: x + 0.1, y1: y + 0.1, z1: 12 },
      inside: (px, py, pz) => (alongX ? Math.abs(py - y) < 0.03 && Math.hypot(px - x, (pz - 6) / 32) < 0.19 : Math.abs(px - x) < 0.03 && Math.hypot(py - y, (pz - 6) / 32) < 0.19),
      shade: (px, py, pz) => (Math.hypot(alongX ? px - x : py - y, (pz - 6) / 32) < 0.06 ? IRON[4] : IRON[alongX ? 3 : 1]),
    }, 0.008);
  }
  // (the tub: planks bound with iron, a little wider at the top)
  D.march(K.boxSolid([0, 0, 18], [hx * 0.85, hy * 0.85, 9 / 32], 0, 0, WOOD, true), 0.01);
  // (its iron brim: a band round the top edge, not a lid)
  for (const sgn of [-1, 1]) {
    D.march(K.boxSolid([sgn * hx * 0.86, 0, 27], [0.025, hy * 0.88, 1.5 / 32], 0, 0, IRON, false), 0.01);
    D.march(K.boxSolid([0, sgn * hy * 0.86, 27], [hx * 0.88, 0.025, 1.5 / 32], 0, 0, IRON, false), 0.01);
  }
  D.march(K.boxSolid([0, 0, 12], [hx * 0.86, hy * 0.86, 1.2 / 32], 0, 0, IRON, false), 0.01);
  // (the load: bones heaped over its brim)
  // (packed under them, bone and dust filling the tub to its brim)
  D.march({
    box: { x0: -hx, y0: -hy, z0: 20, x1: hx, y1: hy, z1: 40 },
    inside: (x, y, z) => Math.abs(x) < hx * 0.84 && Math.abs(y) < hy * 0.84 && z < 28 + (1 - Math.hypot(x / hx, y / hy)) * 9,
    shade: (x, y) => (hash(Math.floor(x * 30), Math.floor(y * 30), 1573) < 0.2 ? BONE[1] : BONE[2]),
  }, 0.01);
  for (let i = 0; i < 34; i++) {
    const s = (hash(i, 1, 1571) - 0.5) * 2 * L * 0.7;
    const n = (hash(i, 2, 1571) - 0.5) * 2 * Wd * 0.7;
    const [x, y] = alongX ? [s, n] : [n, s];
    const z = 28 + (1 - Math.hypot(s / L, n / Wd)) * 12 + hash(i, 3, 1571) * 3;
    if (hash(i, 4, 1571) < 0.22) {
      skullAt(D, [x, y, z + 2], hash(i, 5, 1571) < 0.6, i, 0);
      continue;
    }
    const yaw = hash(i, 6, 1571) * Math.PI;
    const l = 0.12 + hash(i, 7, 1571) * 0.1;
    D.march(boneSolid([x - Math.cos(yaw) * l, y - Math.sin(yaw) * l, z], [x + Math.cos(yaw) * l, y + Math.sin(yaw) * l, z + 2], 0.032), 0.012);
  }
  return done();
}
/** THE MINERS' STRONGBOX: iron-banded, a miner's hasp and padlock; `open` 0 shut to 1 open (its lid back), its front toward +y (along x) or +x. Anchored at its middle on the floor. */
export const BOX_FRAMES = [0, 0.18, 0.45, 0.78, 1] as const;
export function strongbox(alongX: boolean, open: number): Sprite {
  const { p, D, done } = deepCanvas(140, 130, 70, 86);
  const L = 0.42;
  const Wd = 0.28;
  const H = 16;
  const [hx, hy] = alongX ? [L, Wd] : [Wd, L];
  D.march(K.boxSolid([0, 0, H / 2], [hx, hy, H / 64], 0, 0, WOOD, true), 0.01);
  // (its bands: two round it, iron)
  for (const s of [-0.24, 0.24]) {
    const [x, y] = alongX ? [s, 0] : [0, s];
    D.march(K.boxSolid([x, y, H / 2], alongX ? [0.035, hy + 0.012, H / 64 + 0.01] : [hx + 0.012, 0.035, H / 64 + 0.01], 0, 0, IRON, false), 0.01);
  }
  // THE LID, hinged at the back edge, lifted by `open`
  const ang = open * 1.95;
  const back = alongX ? -hy : -hx;
  for (let i = 0; i < 4; i++) {
    const t = (i + 0.5) / 4;
    const n = back + Math.cos(ang) * (2 * (alongX ? hy : hx)) * t;
    const z = H + Math.sin(ang) * 2 * (alongX ? hy : hx) * 32 * t + 3;
    const [x, y] = alongX ? [0, n] : [n, 0];
    D.march(K.boxSolid([x, y, z], alongX ? [hx + 0.01, (2 * hy) / 8 + 0.01, 3 / 32] : [(2 * hx) / 8 + 0.01, hy + 0.01, 3 / 32], 0, 0, i % 3 === 0 ? IRON : WOOD, true, 0), 0.01);
  }
  // (inside, once open: dark, a glint of coin)
  if (open > 0.4) {
    const [X, Y] = D.at(0, 0, H);
    for (let i = -8; i <= 8; i++) for (let j = -3; j <= 3; j++) if (Math.abs(i) / 9 + Math.abs(j) / 4 < 1) D.put(Math.round(X) + i, Math.round(Y) + j, -0.5, j < 0 ? SEAM : '#1a140c');
    p.set(Math.round(X) - 2, Math.round(Y), '#a08a4a').set(Math.round(X) + 3, Math.round(Y) + 1, '#7a6838');
  }
  // THE HASP and its padlock on the front (shut only)
  if (open < 0.1) {
    const [X, Y] = D.at(...((alongX ? [0, hy + 0.02] : [hx + 0.02, 0]) as [number, number]), H - 2);
    for (let j = 0; j < 7; j++) D.put(Math.round(X), Math.round(Y) + j, 100, IRON[j < 2 ? 4 : 2]);
    for (let j = 0; j < 5; j++) for (let i = -2; i <= 2; i++) D.put(Math.round(X) + i, Math.round(Y) + 6 + j, 100, j === 0 ? IRON[4] : i < 0 ? IRON[3] : IRON[1]);
  }
  return done();
}
/** THE PASS-BY'S SACKS: three, slumped against one another, one split and spilling ore. Anchored at their middle on the floor. */
function sacks(): Sprite {
  const { p, D, done } = deepCanvas(160, 110, 80, 70);
  const lumps: [number, number, number, number][] = [[-0.25, 0.05, 0.24, 13], [0.2, -0.1, 0.22, 12], [0.05, 0.28, 0.2, 10]];
  lumps.forEach(([x, y, r, h], i) => {
    const f = (px: number, py: number, pz: number): number => {
      const dx = (px - x) / r;
      const dy = (py - y) / (r * 0.85);
      const dz = (pz - h) / h;
      return dx * dx + dy * dy + dz * dz * 1.1 - 1 + (noise(px * 8, py * 8 + pz * 0.2, 1581 + i) - 0.5) * 0.25;
    };
    D.march({
      box: { x0: x - r * 1.3, y0: y - r * 1.3, z0: 0, x1: x + r * 1.3, y1: y + r * 1.3, z1: h * 2.2 },
      inside: (a, b, c) => f(a, b, c) < 0 && c >= 0,
      shade: (a, b, c) => {
        const e = 0.02;
        const gx = f(a + e, b, c) - f(a - e, b, c);
        const gy = f(a, b + e, c) - f(a, b - e, c);
        const gz = (f(a, b, c + e * 32) - f(a, b, c - e * 32)) * 1.2;
        const k = K.litTone(gx, gy, gz);
        // (the weave, a tie at the neck)
        if (c > h * 1.7 && c < h * 1.85) return SACK[0];
        return SACK[clampK(k - (hash(Math.floor(a * 60), Math.floor(c), 1583) > 0.85 ? 1 : 0))];
      },
    }, 0.015);
  });
  // (ore spilled from the split one over the floor before it)
  for (let i = 0; i < 18; i++) {
    const [X, Y] = D.at(-0.2 + hash(i, 1, 1585) * 0.6, 0.35 + hash(i, 2, 1585) * 0.3, 1);
    p.set(Math.round(X), Math.round(Y), ORE[hash(i, 3, 1585) < 0.4 ? 4 : 2]).set(Math.round(X) + 1, Math.round(Y), ORE[1]);
  }
  return done();
}
/** THE WATER BARREL, its dipper hung on its rim. Anchored at its middle on the floor. */
function waterBarrel(): Sprite {
  const { p, D, done } = deepCanvas(80, 100, 40, 76);
  D.march({
    box: { x0: -0.3, y0: -0.3, z0: 0, x1: 0.3, y1: 0.3, z1: 26 },
    inside: (x, y, z) => Math.hypot(x, y) < 0.24 + 0.03 * Math.sin((Math.PI * z) / 26) && z <= 25,
    shade: (x, y, z) => {
      if (z > 24.2) return Math.hypot(x, y) < 0.2 ? '#0c0e14' : WOOD[4];
      if (Math.abs(z - 5) < 1.2 || Math.abs(z - 20) < 1.2) return IRON[K.litTone(x, y, 0) >= 2 ? 3 : 1];
      const k = K.litTone(x, y, 0.2);
      const stave = Math.floor(((Math.atan2(y, x) + Math.PI) / (2 * Math.PI)) * 14);
      return WOOD[clampK(k - (stave % 3 === 0 ? 1 : 0))];
    },
  }, 0.01);
  // (the dipper's handle over its rim; a gleam on the water)
  const [X, Y] = D.at(0.12, -0.08, 25);
  for (let k = 0; k < 8; k++) p.set(Math.round(X) + k, Math.round(Y) - Math.round(k * 0.4), WOOD[3]);
  const [wx, wy] = D.at(-0.05, 0.05, 25);
  p.set(Math.round(wx) - 2, Math.round(wy), '#3a4250').set(Math.round(wx) - 1, Math.round(wy), '#3a4250');
  return done();
}
/** A MINER'S HELMET dropped on the floor, on its side: a hard leather bowl, its brim, the candle-holder on its front. */
function helmet(): Sprite {
  const { p, D, done } = deepCanvas(64, 56, 32, 36);
  D.march({
    box: { x0: -0.2, y0: -0.2, z0: 0, x1: 0.2, y1: 0.2, z1: 12 },
    inside: (x, y, z) => {
      const r = Math.hypot(x / 0.15, (y + 0.02) / 0.13, (z - 4) / 9);
      return r < 1 && z > 0.5;
    },
    shade: (x, y, z) => LEATHER[clampK(K.litTone(x, y + 0.02, (z - 4) / 32 * 1.5))],
  }, 0.01);
  // (its brim, a ring at its rim, tipped)
  const [X, Y] = D.at(0.05, 0.1, 3);
  for (let i = -7; i <= 7; i++) p.set(Math.round(X) + i, Math.round(Y) + Math.round(i * 0.25), LEATHER[i < 0 ? 3 : 1]);
  // (the candle-holder: an iron cup on its front, its stub of wax cold)
  const [cx, cy] = D.at(-0.08, 0.12, 8);
  p.set(Math.round(cx), Math.round(cy), IRON[3]).set(Math.round(cx) + 1, Math.round(cy), IRON[2]).set(Math.round(cx), Math.round(cy) - 1, '#8c7c62').set(Math.round(cx), Math.round(cy) - 2, '#c8b694');
  return done();
}

/** The breach's pieces (and the chapel kit's, the rubble spilled either side of the way and its candles on the floor). */
export function breachPieces(): BreachPiece[] {
  return [
    { name: 'shaft', frames: Array.from({ length: SHAFT_FRAMES }, (_, f) => shaft(f)), foot: [2, 2], d: 2, fps: 6 },
    { name: 'shaft stone', frames: Array.from({ length: STONE_FRAMES }, (_, f) => shaftStone(f)), foot: [2, 2], d: 2.05, fps: 15 },
    { name: 'cart x', frames: [cart(true)], foot: [1, 1], d: 0.5 },
    { name: 'cart y', frames: [cart(false)], foot: [1, 1], d: 0.5 },
    { name: 'strongbox x', frames: BOX_FRAMES.map((o) => strongbox(true, o)), foot: [1, 1], d: 0.4, fps: 15 },
    { name: 'strongbox y', frames: BOX_FRAMES.map((o) => strongbox(false, o)), foot: [1, 1], d: 0.4, fps: 15 },
    { name: 'sacks', frames: [sacks()], foot: [1, 1], d: 0.5 },
    { name: 'water barrel', frames: [waterBarrel()], foot: [1, 1], d: 0.3 },
    { name: 'helmet', frames: [helmet()], foot: [1, 1], d: 0.2 },
    { name: 'fallen set', frames: [fallenSet()], foot: [2, 2], d: 1.2 },
    { name: 'rubble x', frames: [K.rockSpill(true)], foot: [1, 1], d: 0.3 },
    { name: 'rubble y', frames: [K.rockSpill(false)], foot: [1, 1], d: 0.3 },
    { name: 'candles', frames: [0, 1, 2, 3].map((f) => K.candlesOnFloor(7, 0.36, 41, f)), foot: [1, 1], d: 0.4, fps: 6 },
    { name: 'pick', frames: [K.droppedPick()], foot: [1, 1], d: 0.2 },
  ];
}
void FADE_STEPS;
