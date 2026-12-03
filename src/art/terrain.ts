// THE OUTDOOR GROUND OF ACT 1 (floors 6 to 10): a level's own tiles in, its ground out, painted his way.
//
// The owner, 12 Oct 2026, to the planning chat's mock-up of a cliff with today's tiles, quartered tiles
// and today's tiles with the edge painted round: 18:33, “Yeah I really like the rounded edges”; 18:34,
// “We’ll have to work on the sky but the rock and the curves look good”. So the game walks by today's
// tiles (32 by 16, with their halves) and THE EDGE IS PAINTED ROUND AND RAGGED OVER THEM.
//
// His rules for every outdoor level, each with his yes (the project's claude/act1_descent.md):
// - NEAR WALLS CUT AWAY as the game cuts them: nothing this paints stands over the walkable floor, so
//   the hero and every warning stay in sight. (So the whole of it can lie under every figure as one
//   layer.)
// - THE NEAR CLIFF'S FACE. 12 Oct, by 21:40: “When the ridge line runs back to the right any angle past
//   straight down, you would see the sheer face of the cliff in shadow.  So it’s not just a line on the
//   ridge, it’s cliff face running vertically”; his pick by 21:41: “Yes, that's it (Recommended)”,
//   offered as the rule for near cliffs on every level; and on 13 Oct, “Yes, keep the floor in sight
//   (Recommended)”, offered as: the face sits on the cliff's side of the edge. So no line at the floor's
//   edge, and where the cliff's ridge slants back past straight down, its face shows in shadow, rising
//   from the floor's edge on the cliff's side, never over the floor.
// - Light from the upper left (his art rulebook): faces looking to the lower left lit, to the lower
//   right in shade.
//
// HOW: the walkable tiles (a cut tile its floor half) are blurred into a smooth field, and the floor is
// where the field stands over a threshold that wanders with a slow noise: that is the round, ragged
// edge. Everything else is rock standing `rise` picture pixels over the floor, its top seen above, its
// faces seen where they look toward the eye. A picture pixel is painted by asking what the eye meets
// along it (as the planning chat's mock-up, src/dev/preview_act1.ts `paintLevel`, did for one screen),
// a column at a time so that each pixel costs the same whatever the rock's height.
//
// FOR THE MAIN CHAT: `paintTerrain` paints any piece of the world's picture (picture pixels, 2 to a game
// pixel, the world's origin at (0, 0)), and two pieces side by side meet without a seam, so the ground
// can be painted in pieces near the camera, in the painter's worker or not (it touches no canvas). The
// look of each level is a `TerrainLook` (art/quarry.ts the Quarry's, art/ledge.ts the Ledge Road's).
//
// THE DROP (floor 7, the Ledge Road; planning's mock-up with his yes, 12 Oct: “the rear wall is gone and
// that where you see the sky”): a look with `drop` says which tiles past the floor fall away to nothing.
// There nothing is painted (clear pixels), so a sky laid behind the ground shows through; the floor's
// edge over it is a lip of light; and where an edge looks toward the eye over the drop, the cliff's face
// hangs below it a little way (`hang`).

import { cutAt, intoWall } from '../game/cut';
// (F8F9_FIX, his “I should be able to see the walls of the canyons when points of the plateau jut out”: game/f8f9.ts)
import { F8F9_FIX } from '../game/f8f9';
import type { Floor } from '../game/types';
import { T_FLOOR } from '../game/types';
import { hash } from './kit';

export type RGB = [number, number, number];

/** Picture pixels to a game pixel (his rulebook: two, for everything). */
export const GRAIN = 2;
/** Half a tile's diamond across and down, in picture pixels. */
export const HWP = 16 * GRAIN;
export const HHP = 8 * GRAIN;

/**
 * EVERY FLOOR'S NEAR SHADOW WITH NO TEETH (a mock-up behind this switch, OFF; docs/mockups/outdoor_shadows/README.md). His words,
 * 11 Nov 2026, to a picture of Echo Canyon, “The shadow is spikey when the wall is not”; and, told the same edge is on the Quarry,
 * the Ledge Road and the city's floors, and asked whether to queue it: “Just fix them now”. On, the near shadow of every look
 * painted here reaches the same distance in every column (as `nearShadow.even`), so its edge is the wall's own line.
 */
export const SHADOW_EVEN = { on: true };

/** What a picture pixel of the ground shows. */
export const TK = {
  /** The walkable floor. */
  Floor: 1,
  /** A far cliff's face, looking toward the eye. */
  Face: 2,
  /** The top of the rock. */
  Top: 3,
  /** The top of a near cliff cut away (it would have stood over the floor). */
  Cut: 4,
  /** A near cliff's face in shadow, rising from the floor's edge on the cliff's side (his rule). */
  Near: 5,
  /** The drop: nothing (a clear pixel), the sky behind showing through. */
  Drop: 6,
  /** The cliff's face hanging below an edge that looks toward the eye over the drop. */
  Hang: 7,
} as const;

/** Where a picture pixel's middle is in the world (tiles). */
export function worldOf(px: number, py: number): [number, number] {
  const a = (px + 0.5) / HWP;
  const b = (py + 0.5) / HHP;
  return [(a + b) / 2, (b - a) / 2];
}

/** Where a place in the world is in the picture (picture pixels, the world's origin at (0, 0)). */
export function pictureOf(x: number, y: number): [number, number] {
  return [(x - y) * HWP, (x + y) * HHP];
}

// ---------------------------------------------------------------------------------------------------
// Noise, steady from run to run

/** Smooth value noise in 0..1, one cell a unit. */
export function vnoise(x: number, y: number, k: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi, k);
  const b = hash(xi + 1, yi, k);
  const c = hash(xi, yi + 1, k);
  const d = hash(xi + 1, yi + 1, k);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Three octaves of it, in 0..1. */
export function fbm(x: number, y: number, k: number): number {
  return 0.5 * vnoise(x, y, k) + 0.3 * vnoise(x * 2.1, y * 2.1, k + 1) + 0.2 * vnoise(x * 4.3, y * 4.3, k + 2);
}

// ---------------------------------------------------------------------------------------------------
// The look of a level

export interface TerrainLook {
  /** How tall the rock stands over the floor, in picture pixels. */
  rise: number;
  /** How tall a near cliff's face shows at most where it does (his rule), in picture pixels. */
  near: number;
  /** How far the walkable tiles are blurred to round their edge, in tiles. */
  round: number;
  /** How far the edge wanders: the slow noise and the fine one (in the field's own measure). */
  rag: number;
  fine: number;
  /** The level's own noise. */
  seed: number;
  /** The floor at world (x, y), picture pixel (px, py); `inside` 0 at its edge, 1 well in. */
  floor(x: number, y: number, px: number, py: number, inside: number): RGB;
  /** A far cliff's face, `v` picture pixels over its foot, turned to the light by `shade` (1 to the lower left, lit; -1 to the lower right, dark); (x, y) its foot. */
  face(shade: number, v: number, px: number, py: number, x: number, y: number): RGB;
  /** The top of the rock at world (x, y); `back` 0 at the cliff's edge, 1 well back from it. */
  top(x: number, y: number, px: number, py: number, back: number, climb: number): RGB;
  /** How far round a face's foot its turn to the light is judged, in tiles (0.12 if not given): further, and a ragged edge does not stripe the face. */
  turnOver?: number;
  /** How far back from the floor's edge the top climbs (a mountain's slopes, rising away from the floor), in tiles: `climb` given to `top` goes from 0 at the edge to 1 this far back. */
  climb?: number;
  /** A near cliff's face in shadow, `v` picture pixels over the floor's edge, (x, y) the edge. */
  nearFace(v: number, px: number, py: number, x: number, y: number): RGB;
  /** The light along a far face's top edge (its caprock catching the sun), as the top's own colour lifted. */
  brow(c: RGB, px: number, py: number): RGB;
  /** The shade at the foot of a far face, over the floor: how dark within 3 picture pixels, and within 7. */
  foot: readonly [number, number];
  /**
   * THE NEAR CLIFF'S SHADOW across the floor, so that a cliff is felt on that side though none is drawn
   * (the planning chat's mock-ups, with his yes): how deep it reaches at most, in tiles (it wanders from
   * three quarters of this to all of it), and how dark, inside it and along its last quarter tile. `even`: its reach does not
   * wander (the wander, a column at a time, gave the shadow's edge teeth where the cliff's own edge is smooth: his words, 11 Nov
   * 2026, to a picture of the canyon, “The shadow is spikey when the wall is not”): the shadow's edge is the cliff's own line.
   */
  nearShadow?: { reach: number; dark: readonly [number, number]; even?: boolean };
  /**
   * THE DROP: is the tile (tx, ty) one that falls away to nothing (asked of tiles that are not floor, and
   * of tiles outside the floor)? Not floor and nearer a drop tile than a rock tile, the ground is the drop.
   */
  drop?: (tx: number, ty: number) => boolean;
  /** The floor's lip along its edge over the drop, catching the light: the floor's own colour lifted. */
  lip?: (c: RGB) => RGB;
  /** The cliff's face hanging below an edge that looks toward the eye over the drop: how far down it shows at most (picture pixels; its foot wanders), and its colour `v` picture pixels down. */
  hang?: { tall: number; at(v: number, px: number, py: number, shade: number): RGB };
  /**
   * (THE LEDGE ROAD'S LOOKOUTS, game/longer_floors.ts LOOKOUT_ART, off) WHERE THE FACE FALLS INTO CLOUD: under an edge at world
   * (ex, ey), how far (0 to 1) the face hanging below it is cut short (`at`), so that the sky opens past the lip; `short` how far
   * down it then shows (picture pixels), and `cloud(t, lit, px, py)` the bank of cloud it falls into, `t` 0 at the bank's top to
   * 1 at its foot, `lit` how far the pixel's own puff of it is turned to the light (or null: nothing there, the sky shows).
   */
  hangCut?: { at(ex: number, ey: number): number; short: number; cloud(t: number, lit: number, px: number, py: number): RGB | null };
  /**
   * THE CANYON'S WALLS SEEN (with F8F9_FIX on; his words, 4 Nov 2026, 08:20: “The perspective of the side walls is still off.  I
   * should be able to see the walls of the canyons when points of the plateau jut out”). Without it, where a cliff stands in front
   * of the floor within `rise` (a point of the plateau jutting toward the eye), that near cliff's top, cut away over the floor,
   * still stood over the FAR cliff's face behind the floor, so the face was lost and the canyon read flat. With it the near cliff
   * is cut away over that face too: every edge of a top that looks down the screen has its face drawn down to the floor below it.
   */
  downFaces?: boolean;
  /**
   * THE RIM WHERE A NEAR CLIFF IS CUT AWAY (art/canyon.ts CANYON_RIM, a mock-up behind a switch that is off). A near cliff's top is
   * cut away over the floor (his rule), so what shows beside the floor's near edge is the top from `rise` further back, where it has
   * no rim: the top began with no edge at all and read as ground level with the floor. With this the top is given its rim where it
   * is cut: `back` given to `top` is also 0 along the floor's edge on the picture (measured on the ground under the pixel), so the
   * look's own rim (the canyon's pale caprock) runs along every near edge as it does along the far ones. The number is how wide
   * that rim is beside a far one's (1 the same; a near edge has no face under it to set it off, so a little wider).
   */
  cutRim?: number;
  /**
   * THE WALLS' SHADE ON THE FLOOR, AS A 3D MODEL LIGHTS IT (art/canyon.ts CANYON_RIM, a mock-up behind a switch that is off): with
   * it, in place of `nearShadow`. Worked out once from the ground itself (terrainOf), two things a model of the rock standing over
   * the floor shows: (1) THE SKY SHUT OUT: the floor is darker the more of the rock stands round it, on every side alike (at the
   * foot of a wall, in a corner, in a narrow gap), `dark` at most, fading out over `wide` tiles from a wall; (2) THE WALLS' CAST
   * SHADOW: the light the walls are painted by comes across the screen from the left (a face looking to the lower left lit, one
   * looking to the lower right in shade), so the walls whose faces are in shade, and a near cliff on the floor's left, throw their
   * shadow straight across the screen to the right, `sun` tiles long (the same all along: its edge is the wall's own line),
   * `sunDark` deep, lighter along its last quarter tile. A wall painted lit throws none before it.
   * Never darker than `most` together.
   */
  shade?: { wide: number; dark: number; at: readonly [number, number]; sun: number; sunDark: number; most: number };
  /**
   * (F8F9_FIX, floor 8's strongholds: his “it’s like it’s floating.  Overlapping the top plateau section.”) WALLS CUT STRAIGHT for
   * a door carved into them: the floor's edge exactly along x at `y` from `x0` to `x1` (the floor on its greater-y side), so the
   * cliff's face over it is one flat plane for the door; and its apron, the rectangle `apron` [x0, y0, x1, y1], floor whole.
   */
  cutIn?: readonly { x0: number; x1: number; y: number; apron: readonly [number, number, number, number] }[];
}

// ---------------------------------------------------------------------------------------------------
// The ground of a floor

/** Cells of the field to a tile. */
const G = 8;
/** Tiles of rock round the floor in the field. */
const MARGIN = 3;

export interface Terrain {
  readonly floor: Floor;
  readonly look: TerrainLook;
  /** The smooth field at world (x, y): 1 deep in the walkable floor, 0 far from it. */
  field(x: number, y: number): number;
  /** The threshold the field must stand over at world (x, y) to be floor: wanders, for the ragged edge. */
  edge(x: number, y: number): number;
  /** Is world (x, y) painted as floor? */
  ground(x: number, y: number): boolean;
  /** Is world (x, y) the drop (a look with one): not floor, and nearer a drop tile than a rock tile? */
  drop(x: number, y: number): boolean;
  /** How near the drop world (x, y) is (a look with one): 1 well into it, -1 well into the rock, about 0 at its edge and on the floor. */
  dropField?(x: number, y: number): number;
  /** How far up the top has climbed at world (x, y) (a look with `climb`): 0 at the floor's edge, 1 `climb` tiles back. */
  climbAt?(x: number, y: number): number;
  /** How dark the walls' shade lies on the floor at world (x, y) (a look with `shade`): 0 in the open, to its `most`. */
  floorShade?(x: number, y: number): number;
}

/** A box blur of a field of `nw` by `nh` cells, `r` cells either way, across then down (outside it, 0). */
function boxBlur(src: Float32Array, nw: number, nh: number, r: number): Float32Array {
  const n = 2 * r + 1;
  const tmp = new Float32Array(nw * nh);
  const out = new Float32Array(nw * nh);
  for (let j = 0; j < nh; j++) {
    let acc = 0;
    const row = j * nw;
    for (let i = -r; i < nw + r; i++) {
      if (i + r < nw) acc += src[row + i + r];
      if (i - r - 1 >= 0) acc -= src[row + i - r - 1];
      if (i >= 0 && i < nw) tmp[row + i] = acc / n;
    }
  }
  for (let i = 0; i < nw; i++) {
    let acc = 0;
    for (let j = -r; j < nh + r; j++) {
      if (j + r < nh) acc += tmp[(j + r) * nw + i];
      if (j - r - 1 >= 0) acc -= tmp[(j - r - 1) * nw + i];
      if (j >= 0 && j < nh) out[j * nw + i] = acc / n;
    }
  }
  return out;
}

/** Is this place in the world walkable floor by the tiles (a cut tile's floor half)? */
function onTile(f: Floor, x: number, y: number): boolean {
  const tx = Math.floor(x);
  const ty = Math.floor(y);
  if (tx < 0 || ty < 0 || tx >= f.w || ty >= f.h) return false;
  if (f.tiles[ty * f.w + tx] !== T_FLOOR) return false;
  const c = cutAt(f, tx, ty);
  return c === 0 || intoWall(c, x - tx, y - ty) <= 0;
}

/** The ground of a floor in a look: the field is worked out once (about 1.5 MB for a floor 80 tiles square). */
export function terrainOf(floor: Floor, look: TerrainLook): Terrain {
  const NW = (floor.w + 2 * MARGIN) * G;
  const NH = (floor.h + 2 * MARGIN) * G;
  const raw = new Float32Array(NW * NH);
  for (let j = 0; j < NH; j++) {
    const y = (j + 0.5) / G - MARGIN;
    for (let i = 0; i < NW; i++) raw[j * NW + i] = onTile(floor, (i + 0.5) / G - MARGIN, y) ? 1 : 0;
  }
  // a box blur, across then down: the edge falls from 1 to 0 over `round` either side of the tiles' edge
  const r = Math.max(1, Math.round(look.round * G));
  const n = 2 * r + 1;
  const tmp = new Float32Array(NW * NH);
  const out = new Float32Array(NW * NH);
  for (let j = 0; j < NH; j++) {
    let acc = 0;
    const row = j * NW;
    for (let i = -r; i < NW + r; i++) {
      if (i + r < NW) acc += raw[row + i + r];
      if (i - r - 1 >= 0) acc -= raw[row + i - r - 1];
      if (i >= 0 && i < NW) tmp[row + i] = acc / n;
    }
  }
  for (let i = 0; i < NW; i++) {
    let acc = 0;
    for (let j = -r; j < NH + r; j++) {
      if (j + r < NH) acc += tmp[(j + r) * NW + i];
      if (j - r - 1 >= 0) acc -= tmp[(j - r - 1) * NW + i];
      if (j >= 0 && j < NH) out[j * NW + i] = acc / n;
    }
  }
  const cell = (i: number, j: number): number => (i < 0 || j < 0 || i >= NW || j >= NH ? 0 : out[j * NW + i]);
  const field = (x: number, y: number): number => {
    const gx = (x + MARGIN) * G - 0.5;
    const gy = (y + MARGIN) * G - 0.5;
    const i = Math.floor(gx);
    const j = Math.floor(gy);
    const u = gx - i;
    const v = gy - j;
    const a = cell(i, j);
    const b = cell(i + 1, j);
    const c = cell(i, j + 1);
    const d = cell(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const k = look.seed;
  const edge = (x: number, y: number): number => {
    const e = 0.5 + look.rag * (vnoise(x * 1.05, y * 1.05, k) - 0.5) + look.fine * (vnoise(x * 6, y * 6, k + 2) - 0.5);
    // never so far as to lose a tile's middle, or to grow one where there is none
    return Math.max(0.34, Math.min(0.66, e));
  };
  const cutIn = look.cutIn;
  const ground = !cutIn?.length
    ? (x: number, y: number): boolean => field(x, y) > edge(x, y)
    : (x: number, y: number): boolean => {
        for (const c of cutIn) {
          const a = c.apron;
          if (x >= a[0] && x <= a[2] && y >= a[1] && y <= a[3]) return true;
          if (x >= c.x0 && x <= c.x1 && y > c.y - 1.6 && y < c.y + 0.6) return y >= c.y;
        }
        return field(x, y) > edge(x, y);
      };
  // THE WALLS' SHADE ON THE FLOOR (a look with `shade`): how open the floor is to the sky (the walkable tiles blurred wide, twice:
  // 0.5 at the foot of a straight wall, 1 in the open) and how far up the light's way the nearest rock stands (the light goes along
  // the world's x, down the screen to the right)
  let floorShade: ((x: number, y: number) => number) | undefined;
  // (a look with a drop: set below, once the drop is known; the drop is air and throws no shadow)
  let dropOf: ((x: number, y: number) => boolean) | undefined;
  const sh = look.shade;
  if (sh) {
    const rw = Math.max(1, Math.round((sh.wide * G) / 2));
    const open = sh.dark > 0 ? boxBlur(boxBlur(raw, NW, NH, rw), NW, NH, rw) : undefined;
    // (thrown by the floor's edge as it is painted, its slow wander with it, and to a part of a cell: the shadow's edge is the
    // wall's own line, moved along the light; worked out when first asked for)
    let sunD: Float32Array | undefined;
    const lo = 0.5 - look.rag / 2 - 0.01;
    const hi = 0.5 + look.rag / 2 + 0.01;
    const over = (c: number, i: number, j: number): number => {
      const v = out[c];
      if (v <= lo || v >= hi) return v - 0.5;
      const x = (i + 0.5) / G - MARGIN;
      const y = (j + 0.5) / G - MARGIN;
      return v - (0.5 + look.rag * (vnoise(x * 1.05, y * 1.05, look.seed) - 0.5));
    };
    const FAR = 99;
    // THE LIGHT'S WAY ON THE GROUND: ACROSS THE SCREEN FROM THE LEFT (along the world's x and against its y). It is the light the
    // walls are painted by (shadeAt: a face looking to the lower left lit, one looking down the screen in between, one looking to the
    // lower right in shade), so a face that is painted lit throws no shadow before it and a face painted in shade throws one from
    // its foot (his words, 11 Nov 2026, to the first of these shadows, thrown along the world's x alone: “As long as the light
    // source is consistent”). Each cell's distance from the rock is the one before it on the light's way (one cell less in x, one
    // more in y) and a cell's diagonal more.
    const sunOf = (): Float32Array => {
      const f = new Float32Array(NW * NH);
      const sv = new Float32Array(NW * NH);
      const STEP = Math.SQRT2 / G;
      for (let i = 0; i < NW; i++) {
        for (let j = 0; j < NH; j++) {
          const c = j * NW + i;
          const s = over(c, i, j);
          sv[c] = s;
          if (s <= 0) {
            // rock (0), or the drop, which is air (FAR)
            f[c] = dropOf && dropOf((i + 0.5) / G - MARGIN, (j + 0.5) / G - MARGIN) ? FAR : 0;
            continue;
          }
          // the cell before this one on the light's way (past the field's edge: rock)
          const p = i > 0 && j + 1 < NH ? (j + 1) * NW + i - 1 : -1;
          const ps = p < 0 ? -1 : sv[p];
          if (ps > 0) f[c] = Math.min(FAR, f[p] + STEP);
          else if (p >= 0 && f[p] === FAR) f[c] = FAR;
          else f[c] = Math.max(1e-4, (s / (s - ps)) * STEP);
        }
      }
      return f;
    };
    const openAt = (x: number, y: number): number => {
      if (!open) return 1;
      const gx = Math.max(0, Math.min(NW - 1.001, (x + MARGIN) * G - 0.5));
      const gy = Math.max(0, Math.min(NH - 1.001, (y + MARGIN) * G - 0.5));
      const i = Math.floor(gx);
      const j = Math.floor(gy);
      const u = gx - i;
      const v = gy - j;
      const a = open[j * NW + i];
      const b = open[j * NW + i + 1];
      const c = open[(j + 1) * NW + i];
      const d = open[(j + 1) * NW + i + 1];
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
    // (of the cells that are not rock only, so that the rock beside the floor is not mixed in: no line of shade along a near edge)
    const sunAt = (x: number, y: number): number => {
      const sun = (sunD ??= sunOf());
      const gx = Math.max(0, Math.min(NW - 1.001, (x + MARGIN) * G - 0.5));
      const gy = Math.max(0, Math.min(NH - 1.001, (y + MARGIN) * G - 0.5));
      const i = Math.floor(gx);
      const j = Math.floor(gy);
      const u = gx - i;
      const v = gy - j;
      let acc = 0;
      let sum = 0;
      for (let q = 0; q < 4; q++) {
        const c = (j + (q >> 1)) * NW + i + (q & 1);
        if (sun[c] <= 0) continue;
        const w = (q & 1 ? u : 1 - u) * (q >> 1 ? v : 1 - v);
        acc += w * sun[c];
        sum += w;
      }
      return sum > 1e-6 ? acc / sum : FAR;
    };
    const k2 = look.seed;
    floorShade = (x: number, y: number): number => {
      // (in two crisp steps, as the near cliff's shadow is: no soft fade)
      const o = open ? openAt(x, y) + 0.05 * (vnoise(x * 1.1, y * 1.1, k2 + 42) - 0.5) : 1;
      const foot = o < sh.at[0];
      const reach = sh.sun;
      const d = sunAt(x, y);
      // in the open: the foot's shade, and half of it a little further out
      if (d >= reach) return foot ? sh.dark : o < sh.at[1] ? 0.5 * sh.dark : 0;
      // in a wall's cast shadow: one tone, deeper at the wall's foot, lighter along its last quarter tile (three steps, no more)
      if (foot) return Math.min(sh.most, 1 - (1 - sh.dark) * (1 - sh.sunDark));
      return d > reach - 0.25 ? 0.5 * sh.sunDark : sh.sunDark;
    };
  }
  // HOW FAR UP THE TOP HAS CLIMBED: how far from the walkable floor (a chamfer distance over the field's cells), over `climb` tiles
  let climbAt: ((x: number, y: number) => number) | undefined;
  if (look.climb) {
    const dist = new Float32Array(NW * NH);
    for (let c = 0; c < NW * NH; c++) dist[c] = raw[c] > 0 ? 0 : 1e9;
    const D2 = Math.SQRT2;
    for (let j = 0; j < NH; j++) {
      for (let i = 0; i < NW; i++) {
        const c = j * NW + i;
        let d = dist[c];
        if (i > 0) d = Math.min(d, dist[c - 1] + 1);
        if (j > 0) {
          d = Math.min(d, dist[c - NW] + 1);
          if (i > 0) d = Math.min(d, dist[c - NW - 1] + D2);
          if (i + 1 < NW) d = Math.min(d, dist[c - NW + 1] + D2);
        }
        dist[c] = d;
      }
    }
    for (let j = NH - 1; j >= 0; j--) {
      for (let i = NW - 1; i >= 0; i--) {
        const c = j * NW + i;
        let d = dist[c];
        if (i + 1 < NW) d = Math.min(d, dist[c + 1] + 1);
        if (j + 1 < NH) {
          d = Math.min(d, dist[c + NW] + 1);
          if (i + 1 < NW) d = Math.min(d, dist[c + NW + 1] + D2);
          if (i > 0) d = Math.min(d, dist[c + NW - 1] + D2);
        }
        dist[c] = d;
      }
    }
    const span = look.climb * G;
    climbAt = (x: number, y: number): number => {
      const gx = (x + MARGIN) * G - 0.5;
      const gy = (y + MARGIN) * G - 0.5;
      const i = Math.max(0, Math.min(NW - 2, Math.floor(gx)));
      const j = Math.max(0, Math.min(NH - 2, Math.floor(gy)));
      const u = Math.max(0, Math.min(1, gx - i));
      const v = Math.max(0, Math.min(1, gy - j));
      const a = dist[j * NW + i];
      const b = dist[j * NW + i + 1];
      const c = dist[(j + 1) * NW + i];
      const d = dist[(j + 1) * NW + i + 1];
      const e = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
      return Math.max(0, Math.min(1, e / span));
    };
  }
  const isDrop = look.drop;
  if (!isDrop) return { floor, look, field, edge, ground, drop: () => false, climbAt, floorShade };
  // THE DROP: drop tiles +1, rock tiles -1, floor 0, blurred as the floor was: where the ground is not floor,
  // it is the drop where that stands over nothing (a slow wander in it, so the rock's edge over it is ragged)
  const tileAt = (i: number, j: number): number => {
    const tx = Math.floor((i + 0.5) / G - MARGIN);
    const ty = Math.floor((j + 0.5) / G - MARGIN);
    if (tx >= 0 && ty >= 0 && tx < floor.w && ty < floor.h && floor.tiles[ty * floor.w + tx] === T_FLOOR) return 0;
    return isDrop(tx, ty) ? 1 : -1;
  };
  for (let j = 0; j < NH; j++) for (let i = 0; i < NW; i++) raw[j * NW + i] = tileAt(i, j);
  const blur = (rad: number): Float32Array => {
    const nn = 2 * rad + 1;
    for (let j = 0; j < NH; j++) {
      let acc = 0;
      const row = j * NW;
      for (let i = -rad; i < NW + rad; i++) {
        if (i + rad < NW) acc += raw[row + i + rad];
        if (i - rad - 1 >= 0) acc -= raw[row + i - rad - 1];
        if (i >= 0 && i < NW) tmp[row + i] = acc / nn;
      }
    }
    const o = new Float32Array(NW * NH);
    for (let i = 0; i < NW; i++) {
      let acc = 0;
      for (let j = -rad; j < NH + rad; j++) {
        if (j + rad < NH) acc += tmp[(j + rad) * NW + i];
        if (j - rad - 1 >= 0) acc -= tmp[(j - rad - 1) * NW + i];
        if (j >= 0 && j < NH) o[j * NW + i] = acc / nn;
      }
    }
    return o;
  };
  // in a tile that is not floor, the tiles near it (as narrow as the floor's blur, so a tile's middle is what
  // the tile is); in a floor tile not painted floor (the wall half of a cut, the rounding), wider, so that it
  // still knows which it is nearer a tile away
  const near = blur(r);
  const wide = blur(Math.max(r, Math.round(1.5 * G)));
  // outside the field, the tiles themselves (so the drop goes on past the floor's edge as far as the look says)
  const sampled = (arr: Float32Array) => (x: number, y: number): number => {
    const cellOf = (i: number, j: number): number => (i < 0 || j < 0 || i >= NW || j >= NH ? tileAt(i, j) : arr[j * NW + i]);
    const gx = (x + MARGIN) * G - 0.5;
    const gy = (y + MARGIN) * G - 0.5;
    const i = Math.floor(gx);
    const j = Math.floor(gy);
    const u = gx - i;
    const v = gy - j;
    const a = cellOf(i, j);
    const b = cellOf(i + 1, j);
    const c = cellOf(i, j + 1);
    const d = cellOf(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const nearField = sampled(near);
  const dropField = sampled(wide);
  const inFloorTile = (x: number, y: number): boolean => {
    const tx = Math.floor(x);
    const ty = Math.floor(y);
    return tx >= 0 && ty >= 0 && tx < floor.w && ty < floor.h && floor.tiles[ty * floor.w + tx] === T_FLOOR;
  };
  const drop = (x: number, y: number): boolean => {
    if (ground(x, y)) return false;
    const n = vnoise(x * 1.3, y * 1.3, k + 5) - 0.5;
    return inFloorTile(x, y) ? dropField(x, y) + 0.2 * n > 0 : nearField(x, y) + 0.6 * n > 0;
  };
  dropOf = drop;
  return { floor, look, field, edge, ground, drop, dropField, climbAt, floorShade };
}

/** Which way the floor's edge at world (x, y) looks, out of the floor, in degrees on the picture from the right, round through down (so 180 is straight left, -90 straight up). */
export function edgeAngle(T: Terrain, x: number, y: number): number {
  // over about a third of a tile, and the edge's slow wander only (its fine one would turn it pixel by pixel)
  const e = 0.16;
  const L = T.look;
  const s = (xx: number, yy: number): number => T.field(xx, yy) - (0.5 + L.rag * (vnoise(xx * 1.05, yy * 1.05, L.seed) - 0.5));
  const gx = (s(x + e, y) - s(x - e, y)) / (2 * e);
  const gy = (s(x, y + e) - s(x, y - e)) / (2 * e);
  // the same on the picture (a picture pixel right moves the world +1/(2 HWP) in x, -1/(2 HWP) in y; one down +1/(2 HHP) in each)
  const ox = -(gx - gy) / (2 * HWP);
  const oy = -(gx + gy) / (2 * HHP);
  if (Math.abs(ox) < 1e-9 && Math.abs(oy) < 1e-9) return NaN;
  return (Math.atan2(oy, ox) * 180) / Math.PI;
}

/** Does a near cliff's face show where the floor's edge looks this way out of the floor (his rule: its ridge slanting back past straight down)? */
export function nearShows(angle: number): boolean {
  return angle < -90 || angle > 172;
}

/** How a far face at world (x, y) is turned to the light: 1 looking to the lower left (lit), -1 to the lower right (in shade), 0 at the eye. */
export function shadeAt(T: Terrain, x: number, y: number): number {
  const e = T.look.turnOver ?? 0.12;
  let gx = T.field(x + e, y) - T.field(x - e, y);
  let gy = T.field(x, y + e) - T.field(x, y - e);
  // a face over the drop looks toward it
  const df = T.dropField;
  if (df) {
    gx += 0.5 * (Math.max(0, df(x + e, y)) - Math.max(0, df(x - e, y)));
    gy += 0.5 * (Math.max(0, df(x, y + e)) - Math.max(0, df(x, y - e)));
  }
  const len = Math.hypot(gx, gy);
  if (len < 1e-6) return 0;
  return Math.max(-1, Math.min(1, (gy - gx) / len / Math.SQRT2 / 0.7));
}

/** How the cliff's face hanging under an edge over the drop at world (x, y) is turned to the light (as `shadeAt`): it looks out of the floor, toward the drop. */
export function hangShade(T: Terrain, x: number, y: number): number {
  const e = T.look.turnOver ?? 0.12;
  let gx = -(T.field(x + e, y) - T.field(x - e, y));
  let gy = -(T.field(x, y + e) - T.field(x, y - e));
  const df = T.dropField;
  if (df) {
    gx += 0.5 * (Math.max(0, df(x + e, y)) - Math.max(0, df(x - e, y)));
    gy += 0.5 * (Math.max(0, df(x, y + e)) - Math.max(0, df(x, y - e)));
  }
  const len = Math.hypot(gx, gy);
  if (len < 1e-6) return 0;
  return Math.max(-1, Math.min(1, (gy - gx) / len / Math.SQRT2 / 0.7));
}

export interface TerrainPiece {
  /** Its top left corner in the world's picture, and its size, in picture pixels. */
  x0: number;
  y0: number;
  w: number;
  h: number;
  /** Its pixels, RGBA, row by row (as an ImageData's). */
  rgba: Uint8ClampedArray<ArrayBuffer>;
  /** What each pixel shows (TK). */
  kind: Uint8Array;
}

/**
 * PAINT A PIECE OF THE GROUND: the world's picture from (x0, y0), w by h picture pixels. Every pixel is
 * painted, opaque, but the drop's (a look with one), which are clear. Two pieces side by side are one picture.
 */
/** (L.hangCut) a steady number 0..1 for a puff's index. */
function puffHash(i: number, seed: number): number {
  let x = Math.imul(i ^ (seed * 374761393), 668265263) ^ 0x5bd1e995;
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

export function paintTerrain(T: Terrain, x0: number, y0: number, w: number, h: number): TerrainPiece {
  const L = T.look;
  const H = L.rise;
  const N = L.near;
  const hang = L.drop ? L.hang : undefined;
  const lip = L.drop ? L.lip : undefined;
  const HT = hang ? hang.tall : 0;
  // (F8F9_FIX: every far face drawn down to the floor below it, the near cliff cut away over it: TerrainLook.downFaces)
  const whole = F8F9_FIX.on && !!L.downFaces && !hang;
  // the kinds are worked out from 8 above (the shade at a face's foot looks 7 up) to N below (a near face looks N down)
  const kA = y0 - 8;
  const kB = y0 + h - 1 + N + 1;
  const kn = kB - kA + 1;
  // and what is floor from H over that (or as far as a hanging face looks up) to H under it
  const wA = kA - Math.max(H, HT) - 1;
  const wB = kB + H;
  const wn = wB - wA + 1;
  const W = new Uint8Array(wn);
  const D = new Uint8Array(wn);
  const lastSolid = new Int32Array(wn);
  const lastRock = new Int32Array(wn);
  const lastFloor = new Int32Array(wn);
  const nextRock = new Int32Array(wn);
  const nextFloor = new Int32Array(wn);
  const kind = new Uint8Array(kn);
  const hit = new Int32Array(kn);
  // (L.hangCut: each pixel of the cloud a hanging face falls into, where it lies in the bank (0 its top to 1 its foot) and how its
  // puff is lit; -1 for none)
  const cut = L.drop ? L.hangCut : undefined;
  const cloudT = new Float32Array(kn);
  const cloudLit = new Float32Array(kn);
  const cloudRock = new Uint8Array(kn);
  const lastFace = new Int32Array(kn);
  const nextOff = new Int32Array(kn);
  const rgba = new Uint8ClampedArray(w * h * 4);
  const outKind = new Uint8Array(w * h);
  for (let c = 0; c < w; c++) {
    const px = x0 + c;
    // what is floor down this column, and what is the drop (neither is rock)
    let lr = -1;
    let lf = -1;
    let ls = -1;
    for (let j = 0; j < wn; j++) {
      const [x, y] = worldOf(px, wA + j);
      const g = T.ground(x, y);
      const d = !g && hang !== undefined && T.drop(x, y);
      W[j] = g ? 1 : 0;
      D[j] = d ? 1 : 0;
      if (g) lf = j;
      else if (!d) lr = j;
      if (!d) ls = j;
      lastRock[j] = lr;
      lastFloor[j] = lf;
      lastSolid[j] = ls;
    }
    let nr = wn + 4 * H;
    let nf = wn + 4 * H;
    for (let j = wn - 1; j >= 0; j--) {
      if (!W[j] && !D[j]) nr = j;
      if (W[j]) nf = j;
      nextRock[j] = nr;
      nextFloor[j] = nf;
    }
    // how far down a face hangs under an edge over the drop, here (it wanders)
    const hangHere = hang ? Math.round(HT * (0.62 + 0.38 * vnoise(px / 13, 0.5, L.seed + 7))) : 0;
    let hangEdge = NaN;
    let hangTurn = 0;
    // (L.hangCut: the edge the face hangs from last asked of, and how far it is cut there)
    let cutEdge = NaN;
    let cutW = 0;
    let cutWide = 0;
    // what the eye meets at each picture pixel down it
    let lface = -1;
    for (let j = 0; j < kn; j++) {
      cloudT[j] = -1;
      const py = kA + j;
      const wi = py - wA;
      let k: number;
      let v = 0;
      if (W[wi]) k = TK.Floor;
      else if (D[wi] && lastRock[Math.min(wi + H, nextFloor[wi] - 1)] < wi) {
        // the drop, no rock in front of it this side of the floor (a near cliff across the floor is cut
        // away as the game cuts it, so that nothing stands over the drop beyond the floor either): the
        // face hanging under the edge above, or nothing
        const s0 = lastSolid[wi];
        v = wi - s0;
        k = s0 >= 0 && v <= hangHere ? TK.Hang : TK.Drop;
        if (cut && s0 >= 0) {
          if (s0 !== cutEdge) {
            cutEdge = s0;
            const [ex, ey] = worldOf(px, wA + s0);
            const raw = cut.at(ex, ey);
            const w0 = Math.max(0, Math.min(1, raw));
            cutW = w0 * w0 * (3 - 2 * w0);
            // (the bank reaches further than the cut, its top sloping gently up the rock beside: (raw 1 is the cut made whole, 0
            // where it starts; the bank starts 4 times as far out)
            const w1 = Math.max(0, Math.min(1, (raw + 4) / 5));
            cutWide = w1 * w1 * (3 - 2 * w1);
          }
          if (cutWide > 0) {
            // the face cut short, its foot lost in a bank of cloud: the bank's top in round puffs, its foot fading out
            let len = hangHere + (cut.short * (0.85 + 0.3 * vnoise(px / 17, 2.5, L.seed + 9)) - hangHere) * cutW;
            // (the bank's own line: low under the lookout, up the rock beside it, gently)
            const base = cut.short * (0.85 + 0.3 * vnoise(px / 17, 2.5, L.seed + 9)) - 4 + 120 * (1 - cutWide);
            // (round puffs along its top, a puff each 18 px or so, smaller where the bank thins out at its ends; and a second row
            // of them inside it, lower, so that the bank billows)
            const big = 0.45 + 0.55 * cutWide;
            const puff = (row: number, at: number, sz: number): [number, number, number] => {
              let t = Infinity;
              let pc = 0;
              let pr = 1;
              const i0 = Math.floor((px - row * 9) / 18);
              for (let i = i0 - 3; i <= i0 + 3; i++) {
                const r = (11 + 12 * puffHash(i, L.seed + 5 * row)) * big * sz;
                const cx = i * 18 + row * 9 + 9 + 8 * (puffHash(i, L.seed + 5 * row + 1) - 0.5);
                const dx = px - cx;
                if (Math.abs(dx) >= r) continue;
                const t0 = at - Math.sqrt(r * r - dx * dx);
                if (t0 < t) {
                  t = t0;
                  pc = cx;
                  pr = r;
                }
              }
              return [t === Infinity ? at : t, pc, pr];
            };
            const [top, pcx, pr] = puff(0, base, 1);
            const inner = base + 16 * big;
            const [top2, pcx2, pr2] = puff(1, inner, 0.75);
            const foot = base + 22 + 24 * cutWide + 12 * vnoise(px / 13, 8.5, L.seed + 13);
            // (in the cut, no rock left showing under the bank)
            if (cutW > 0.05) len = Math.min(len, foot - 10);
            k = v <= len ? TK.Hang : TK.Drop;
            if (v >= top && v <= foot) {
              k = TK.Hang;
              cloudT[j] = (v - top) / (foot - top);
              cloudRock[j] = v <= len ? 1 : 0;
              // (each puff lit from above and the left: near its rim, by which way the rim faces; the inner row's rims dimmer)
              const lit = (c: number, r: number, at: number, w: number): number => {
                const rim = r - Math.hypot(px - c, v - at);
                const face = Math.max(0, -(0.55 * (px - c) / r + 0.83 * (v - at) / r));
                return rim > 0 && rim < w ? face : rim >= w ? 0.3 * face : 0;
              };
              cloudLit[j] = v >= top2 ? 0.8 * lit(pcx2, pr2, inner, 5) : lit(pcx, pr, base, 8);
            }
          }
        }
      } else if (whole) {
        // the face of the rock over the next floor down, if that floor is within the rock's height; else the top (cut away
        // if there is floor over it within H, as before)
        const nf = nextFloor[wi];
        if (nf - wi <= H) {
          k = TK.Face;
          v = nf - 1 - wi;
        } else {
          const f = lastFloor[wi - 1];
          k = f >= 0 && wi - f <= H ? TK.Cut : TK.Top;
          v = H;
        }
      } else {
        const rr = D[wi] ? lastRock[Math.min(wi + H, nextFloor[wi] - 1)] : lastRock[wi + H];
        v = rr - wi;
        if (v >= H) {
          // the top of the rock: of a near cliff cut away if there is floor over it within H
          const f = lastFloor[wi - 1];
          k = f >= 0 && wi - f <= H ? TK.Cut : TK.Top;
          v = H;
        } else k = TK.Face;
      }
      kind[j] = k;
      hit[j] = v;
      if (k === TK.Face) lface = j;
      lastFace[j] = lface;
    }
    // how far down to the first pixel that is not a top (for the near faces)
    let off = kn;
    for (let j = kn - 1; j >= 0; j--) {
      if (kind[j] !== TK.Top && kind[j] !== TK.Cut) off = j;
      nextOff[j] = off;
    }
    // the colours
    for (let r = 0; r < h; r++) {
      const py = y0 + r;
      const j = py - kA;
      const k = kind[j];
      let col: RGB;
      let ok = k;
      let cloudCol: RGB | null = null;
      if (k === TK.Floor) {
        const [x, y] = worldOf(px, py);
        const inside = Math.max(0, Math.min(1, (T.field(x, y) - T.edge(x, y)) * 2.5));
        col = L.floor(x, y, px, py, inside);
        let t = 0;
        const lf2 = lastFace[j - 1] ?? -1;
        if (lf2 >= 0 && j - lf2 <= 7) t = j - lf2 < 4 ? L.foot[0] : L.foot[1];
        const ns = L.nearShadow;
        if (T.floorShade) t = Math.max(t, T.floorShade(x, y));
        if (ns) {
          // the near cliff, straight down the picture (along the world's x + y): within its shadow's reach?
          const reach = ns.reach * (ns.even || SHADOW_EVEN.on ? 1 : 0.75 + 0.5 * vnoise(x * 0.9 - y * 0.9, 0, L.seed + 40)) * 2 * HHP;
          const d = nextRock[py - wA] - (py - wA);
          if (d <= reach) t = Math.max(t, d > reach - 0.25 * 2 * HHP ? ns.dark[1] : ns.dark[0]);
        }
        if (t > 0) col = [col[0] * (1 - t), col[1] * (1 - t), col[2] * (1 - t)];
        // its lip over the drop, beyond it or toward the eye
        const wi = py - wA;
        if (lip && (D[wi - 1] || D[wi + 1])) col = lip(col);
        else if (lip && D[wi - 2]) {
          const l = lip(col);
          col = [(col[0] + l[0]) / 2, (col[1] + l[1]) / 2, (col[2] + l[2]) / 2];
        }
      } else if (k === TK.Drop) {
        col = [0, 0, 0];
      } else if (k === TK.Hang && cloudT[j] >= 0 && (cloudCol = cut!.cloud(cloudT[j], cloudLit[j], px, py)) !== null) {
        // (L.hangCut) the bank of cloud the face falls into
        col = cloudCol;
      } else if (k === TK.Hang && cloudT[j] >= 0 && !cloudRock[j]) {
        // (L.hangCut) where the bank thins to nothing with no rock behind it, the sky
        col = [0, 0, 0];
        ok = TK.Drop;
      } else if (k === TK.Hang) {
        // turned as the edge it hangs from: looking out of the floor, over the drop
        const s0 = py - hit[j];
        if (s0 !== hangEdge) {
          hangEdge = s0;
          const [ex, ey] = worldOf(px, s0);
          hangTurn = hangShade(T, ex, ey);
        }
        col = hang!.at(hit[j], px, py, hangTurn);
      } else if (k === TK.Face) {
        const [x, y] = worldOf(px, py + hit[j]);
        col = L.face(shadeAt(T, x, y), hit[j], px, py, x, y);
      } else {
        const [x, y] = worldOf(px, py + H);
        let back = Math.max(0, Math.min(1, (T.edge(x, y) - T.field(x, y)) / 0.5));
        // (TerrainLook.cutRim: a near cliff's top, cut away, has its rim where it is cut: along the floor's own edge on the picture)
        if (L.cutRim) {
          const [gx, gy] = worldOf(px, py);
          const b0 = (T.edge(gx, gy) - T.field(gx, gy)) / 0.5 / L.cutRim;
          if (b0 < back) back = Math.max(0, b0);
        }
        col = L.top(x, y, px, py, back, T.climbAt ? T.climbAt(x, y) : 0);
        if (j + 1 < kn && kind[j + 1] === TK.Face) col = L.brow(col, px, py);
        else {
          // his near cliff's face: floor below, through tops only, within N
          const d = nextOff[j] - j;
          if (d <= N && nextOff[j] < kn && kind[nextOff[j]] === TK.Floor) {
            const [ex, ey] = worldOf(px, py + d);
            if (nearShows(edgeAngle(T, ex, ey))) {
              col = L.nearFace(d, px, py, ex, ey);
              ok = TK.Near;
            }
          }
        }
      }
      const o = (r * w + c) * 4;
      rgba[o] = col[0];
      rgba[o + 1] = col[1];
      rgba[o + 2] = col[2];
      rgba[o + 3] = k === TK.Drop || ok === TK.Drop ? 0 : 255;
      outKind[r * w + c] = ok;
    }
  }
  return { x0, y0, w, h, rgba, kind: outKind };
}

/**
 * Is a thing `hw` picture pixels either side of its foot and `tall` high, standing on a top at picture
 * (px, py) (its foot drawn there, raised `rise`), clear of the walkable floor? (His rule: nothing on a
 * top stands over the floor.) And clear of the drop (where a near cliff is cut away over it, there is no
 * top to stand on). Asks the ground, not a painted piece.
 */
export function clearOfFloor(T: Terrain, px: number, py: number, hw: number, tall: number): boolean {
  for (let yy = py + 4; yy >= py - tall; yy -= 3) {
    for (let xx = px - hw; xx <= px + hw; xx += 3) {
      const [x, y] = worldOf(xx, yy);
      if (T.ground(x, y) || T.drop(x, y)) return false;
    }
  }
  // and its foot on a top: the rock at its own height there
  const [fx, fy] = worldOf(px, py + T.look.rise);
  if (T.ground(fx, fy)) return false;
  // (F8F9_FIX, TerrainLook.downFaces: and on a top as it is painted, not on a face: no floor within the rock's height under its foot,
  // across its width; else it would stand in the air over the far face, a point of the plateau's tree drawn up in front of it)
  if (F8F9_FIX.on && T.look.downFaces && !T.look.drop) {
    for (let xx = px - hw; xx <= px + hw; xx += 3) {
      for (let yy = py + 1; yy <= py + T.look.rise + 1; yy += 3) {
        const [x, y] = worldOf(xx, yy);
        if (T.ground(x, y)) return false;
      }
    }
  }
  return true;
}
