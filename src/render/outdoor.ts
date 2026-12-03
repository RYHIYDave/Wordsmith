// ACT 1, THE DESCENT, DRAWN: THE OUTDOOR GROUND. A floor of the descent has no floor tiles and walls to draw:
// its ground is painted from its own tiles by the art chat's painter (art/terrain.ts), each floor in its own
// look (art/quarry.ts, ledge.ts, canyon.ts, pinewood.ts, fen.ts), and laid under every figure and every piece as
// one layer (nothing it paints stands over the walkable floor: the art's own rule, tested). His rules it keeps:
// near cliffs cut away, the near cliff's face in shadow where its ridge slants back past straight down, light
// from the upper left (the project's claude/act1_descent.md).
//
// HOW: the world's picture is cut into PIECES of PIECE picture pixels square (two to a game pixel), painted the
// first time they are near the screen and kept while they stay near it. Painting is dear (a piece is about 10 to
// 30 thousandths of a second here, a phone slower), so a frame paints only what time it has (BUDGET), nearest
// the screen first, and the pieces round the screen are painted ahead; the first frame of a floor paints what
// the screen shows, at once. What is not painted yet is drawn as the floor's own deep colour.
//
// THE SKY (the Ledge Road's, art/ledge.ts paintSky): a picture of its own that comes round every SKY_WRAP across,
// laid behind the ground where the drop shows nothing, its horizon fixed on the screen, sliding across at half
// the ground's speed (the art chat's note: "lay the sky behind the ground and slide it slower").

import { onStone, onStoneOrJetty, worldToStone } from '../game/colossus_fight';
import { CANYON_LOOK } from '../art/canyon';
// (FLOORS 8 AND 9 FROM HIS PHONE, behind F8F9_FIX, off: game/f8f9.ts)
import { F8F9_FIX } from '../game/f8f9';
import { LOOKOUT_ART } from '../game/longer_floors';
import { fenLook } from '../art/fen';
import { SKY_WRAP, cloudBelow, ledgeLook, paintSky } from '../art/ledge';
import { paintTown } from '../art/ledge_town';
import { MIST_PIC, VIEW_PIC, lookoutMistAt, lookoutTownAt, paintLookoutMist, paintLookoutView } from '../art/lookout_view';
import { pinewoodLook } from '../art/pinewood';
import { QUARRY_LOOK } from '../art/quarry';
import { GRAIN, TK, paintTerrain, pictureOf, terrainOf, worldOf } from '../art/terrain';
import type { Terrain, TerrainLook, TerrainPiece } from '../art/terrain';
// ACT 2, THE HUSH: the art chat's five grounds (each its own look, painted by the same painter)
import { GW_DEEP, gateWardLook, gateWardPaintFloor } from '../art/gateward';
import type { GateWardLand } from '../art/gateward';
import { UC_DEEP, undercityLook } from '../art/undercity';
import { millraceLook } from '../art/millrace';
import { HQ_DEEP, houseOfQuietLook } from '../art/housequiet';
import { MQ_DEEP, masqueLook } from '../art/masque';
import { GG_DEEP, glassGalleryLook, paintGlassGallery } from '../art/glassgallery';
import { KP_DEEP, keepLook } from '../art/keep';
import { QT_DEEP, paintQuietTower, quietTowerLook, towerTopTerrain } from '../art/quiettower';
import { TOP } from '../game/act2/quiettower';
import type { TowerPlan } from '../game/act2/quiettower';
import { LB_DEEP, greatLibraryLook } from '../art/library';
import { SG_WATER, paintSwanGardens, swanGardensLook, swanGardensTerrain } from '../art/swangardens';
import type { SwanLand } from '../art/swangardens';
// (ACT 2: the walls toward the eye standing whole, behind ACT2_WALLS: art/standing.ts, render/act2_walls.ts)
import { nearOf, paintWithStanding, standingBits } from '../art/standing';
// (FLOOR 15'S STACKS A BLOCK HIGH, the art chat's, behind LOW_STACKS: art/low_stacks.ts)
import { LOW_STACKS, lowStacksFloor, paintLowStacks, rowsOf, withLowStacks } from '../art/low_stacks';
import type { Rows } from '../art/low_stacks';
import type { StandingPiece } from '../art/standing';
// (THE RIVERS FLOWING, the art chat's, behind FLOW: art/flowing.ts; floor 13's and floor 9's water laid over the ground, moving)
import { FLOW, FLOW_FPS, FLOW_FRAMES, lineAlong, lineSide, paintFlow } from '../art/flowing';
import type { FlowLayer } from '../art/flowing';
import { millraceFlow } from '../art/millrace';
import { pinewoodFlow } from '../art/pinewood';
import { wallsThick } from './act2_walls';
import type { WallBit } from './act2_walls';
import { blobDist, laneDist, segDist } from '../game/act1_layout';
import type { Blob as LandBlob } from '../game/act1_layout';
import type { Land } from '../game/act1_layout';
import type { Floor } from '../game/types';
import { T_FLOOR, T_WALL } from '../game/types';
import type { Cam } from './fx';
import type { Painter } from './painter';
import { stagesStep } from '../engine/steps';
import type { LoadStep, Stages } from '../engine/steps';

/** A piece's side, in picture pixels. */
export const PIECE = 128;
/** Thousandths of a second a frame may spend painting the ground ahead. */
const BUDGET = 5;
/** A piece on the screen not come from the ground's worker this long after it was wanted there (thousandths of a second) is painted by the game itself. */
const LATE = 150;
/** How many pieces past the screen's edge are painted ahead, and kept. */
const AHEAD = 2;
// (3, was 5: the pieces held round the screen were a third of floor 10's pictures; his “Crashing pretty often in level 10.”)
const KEEP = 3;
/** The sky's height, in picture pixels, and where its horizon sits down the screen (picture pixels: the art chat's page had it at 232). */
const SKY_H = 468;
const HORIZON = 232;

// ---------------------------------------------------------------------------------------------------
// THE LOOK OF A FLOOR OF THE DESCENT, from what only it knows

/**
 * (main.ts LOAD_SLICE; the queue's make-floors-look-builders-in-parts) THE GRIDS OF A TERRAIN WORKED OUT AHEAD, A FEW ROWS A STEP:
 * while `on` (Outdoor.aheadSteps), a grid made is not filled at once; its rows are put here as jobs, done a few a stage under the
 * loading screen, and whatever is left is done the first time the grid is asked of. The same values, cell by cell. (The millrace's
 * seven grids took 1.3 s on the game's own thread as floor 13 was first drawn.)
 */
const GRID_AHEAD = { on: false, jobs: [] as (() => boolean)[] };
/** A field of the world held as a grid (`k` cells to a tile), cheap to ask of at every pixel (the art chat's note: "GIVE THEM CHEAP"). */
function gridField(w: number, h: number, k: number, fn: (x: number, y: number) => number): (x: number, y: number) => number {
  const W = w * k;
  const H = h * k;
  const v = new Float32Array(W * H);
  let row = 0;
  const upTo = (end: number): void => {
    for (; row < end; row++) for (let i = 0; i < W; i++) v[row * W + i] = fn((i + 0.5) / k, (row + 0.5) / k);
  };
  if (GRID_AHEAD.on) GRID_AHEAD.jobs.push(() => (upTo(Math.min(H, row + 2)), row >= H));
  else upTo(H);
  return (x, y) => {
    if (row < H) upTo(H);
    const gx = x * k - 0.5;
    const gy = y * k - 0.5;
    const i = Math.max(0, Math.min(W - 2, Math.floor(gx)));
    const j = Math.max(0, Math.min(H - 2, Math.floor(gy)));
    const u = Math.max(0, Math.min(1, gx - i));
    const t = Math.max(0, Math.min(1, gy - j));
    const a = v[j * W + i];
    const b = v[j * W + i + 1];
    const c = v[(j + 1) * W + i];
    const d = v[(j + 1) * W + i + 1];
    return a + (b - a) * u + (c - a) * t + (a - b - c + d) * u * t;
  };
}

/**
 * THE RIVERS FLOWING (the art chat's, art/flowing.ts, behind FLOW; his yes there by 15:23, 23 Oct 2026, “Yes, send to main
 * (Recommended)”): each floor's moving water, as its look was made (landLook), here and in the painter's worker alike.
 */
const FLOWS = new WeakMap<Land, FlowLayer>();
/** The floor's flowing water, or null (none, or FLOW off). */
export function flowOfLand(land: Land): FlowLayer | null {
  return FLOW.on ? FLOWS.get(land) ?? null : null;
}
/** A piece of the ground's water, frame by frame round its FLOW_FRAMES: each frame cut to `box` (the part of the piece with water: picture pixels from its corner); null where it has none. */
export interface FlowBits<T> {
  box: { x: number; y: number; w: number; h: number };
  frames: T[];
}
/** Paint a piece's water, every frame of it, each cut to the part with water (`cut` makes a picture of a frame's rgba within the box). */
export function paintFlows<T>(layer: FlowLayer, x0: number, y0: number, cut: (rgba: Uint8ClampedArray<ArrayBuffer>, box: { x: number; y: number; w: number; h: number }) => T): FlowBits<T> | null {
  const frames: T[] = [];
  let box: FlowBits<T>['box'] | null = null;
  for (let f = 0; f < FLOW_FRAMES; f++) {
    const fp = paintFlow(layer, x0, y0, PIECE, PIECE, f);
    if (!fp.box) return null;
    // (every frame cut to the first one's box, grown to hold each: the water lies in the same place, only its look moves)
    if (!box) box = { ...fp.box };
    frames.push(cut(fp.rgba as Uint8ClampedArray<ArrayBuffer>, box));
  }
  return box ? { box, frames } : null;
}
/** Which of the water's frames shows at the game's time `t`. */
export function flowFrame(t: number): number {
  return ((Math.floor(t * FLOW_FPS) % FLOW_FRAMES) + FLOW_FRAMES) % FLOW_FRAMES;
}

/** How far along the main way (0 at the start, 1 at the boss) the nearest point of it to world (x, y) is. */
function progressOf(way: readonly [number, number][]): (x: number, y: number) => number {
  const lens: number[] = [0];
  for (let i = 1; i < way.length; i++) lens.push(lens[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]));
  const total = lens[lens.length - 1] || 1;
  return (x, y) => {
    let best = Infinity;
    let at = 0;
    for (let i = 0; i + 1 < way.length; i++) {
      const [ax, ay] = way[i];
      const [bx, by] = way[i + 1];
      const dx = bx - ax;
      const dy = by - ay;
      const l2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2));
      const d = Math.hypot(x - ax - t * dx, y - ay - t * dy);
      if (d < best) {
        best = d;
        at = (lens[i] + t * (lens[i + 1] - lens[i])) / total;
      }
    }
    return at;
  };
}

/** ACT 2: a tile's zone (Land.zones), 0 where not said or off the floor. */
function zoneOf(land: Land, W: number, H: number): (tx: number, ty: number) => number {
  const z = land.zones;
  return (tx, ty) => {
    if (!z) return 0;
    const x = Math.floor(tx);
    const y = Math.floor(ty);
    return x >= 0 && y >= 0 && x < W && y < H ? z[y * W + x] : 0;
  };
}
/** ACT 2, THE GATE WARD: the land as its look asks it (and its houses' shells: render/act2_houses.ts, made from the very same). */
export function gateWardLand(land: Land, floor: Floor, fresh = false): GateWardLand {
  // (THE CAMP, game/camp.ts: the ground swept, as the art chat painted it)
  return { floor, zone: zoneOf(land, floor.w, floor.h), squares: land.squares, houses: land.houses, fresh, ...(land.swept ? { swept: true } : {}) };
}
/** ACT 2, THE MILLRACE: which way a line runs at the point of it nearest (x, y), from its first point toward its last (a unit vector, world). */
function flowOf(pts: readonly [number, number][]): (x: number, y: number) => [number, number] {
  return (x, y) => {
    let best = Infinity;
    let dir: [number, number] = [1, 0];
    for (let i = 0; i + 1 < pts.length; i++) {
      const d = segDist(x, y, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
      if (d < best) {
        best = d;
        const dx = pts[i + 1][0] - pts[i][0];
        const dy = pts[i + 1][1] - pts[i][1];
        const l = Math.hypot(dx, dy) || 1;
        dir = [dx / l, dy / l];
      }
    }
    return dir;
  };
}

/**
 * The ground's terrain for a floor: its look over its tiles. (ACT 2, THE GATE WARD: the painter is given the floor with its
 * houses as they are seen inside, their fronts cut down: art/gateward.ts gateWardPaintFloor, 'open'; the shells laid over
 * them, faded as he goes in, are render's.)
 */
/**
 * (LOAD_SLICE) A floor's terrain (landTerrain) with its grids left to fill, and the step that fills them, a few rows a stage (it
 * gives itself back until they are filled). Asked of before that, a grid fills itself at once. The same terrain either way.
 */
export function terrainAhead(land: Land, floor: Floor, fresh: boolean): { T: Terrain; fill: LoadStep } {
  GRID_AHEAD.on = true;
  GRID_AHEAD.jobs = [];
  let T: Terrain;
  let jobs: (() => boolean)[];
  try {
    T = landTerrain(land, floor, fresh);
  } finally {
    GRID_AHEAD.on = false;
    jobs = GRID_AHEAD.jobs;
    GRID_AHEAD.jobs = [];
  }
  return { T, fill: stagesStep(() => (jobs.length ? gridStages(jobs) : null)) };
}
/** (LOAD_SLICE) The grids' jobs as stages: a few rows of one a stage, until all are filled. */
function* gridStages(jobs: readonly (() => boolean)[]): Stages<void> {
  for (const job of jobs) while (!job()) yield;
}

export function landTerrain(land: Land, floor: Floor, fresh = false): Terrain {
  // (THE HIGH CITY, FLOOR 16: the Swan Gardens' ground, the yew throwing its shadows across it: art/swangardens.ts)
  if (land.kind === 'swangardens') return swanGardensTerrain(floor, swanLandOf(land, floor));
  if (land.kind === 'gateward') {
    const gl = gateWardLand(land, floor, fresh);
    return terrainOf(gateWardPaintFloor(gl, 'open'), gateWardLook(gl, 'open'));
  }
  // (LOW_STACKS: the ground painted with the stacks' rows as floor, their boards; the low rows are stood over it, withLow)
  const rows = lowRowsOf(land, floor);
  if (rows) return terrainOf(lowStacksFloor(floor, rows), landLook(land, floor, fresh));
  return terrainOf(floor, landLook(land, floor, fresh));
}

/**
 * FLOOR 15'S STACKS A BLOCK HIGH (the art chat's, art/low_stacks.ts, behind LOW_STACKS; his yes there by 13:06, 23 Oct 2026,
 * “Yes, send to main (Recommended)”): the library's rows of shelves (game/act2/library.ts, Land.shelves), or null. The rows stay
 * walls in the rules; only their picture changes: low bookcases stood with the walls standing whole, seen through round him as
 * they are.
 */
export function lowRowsOf(land: Land, floor: Floor): Rows | null {
  return LOW_STACKS.on && land.kind === 'library' && land.shelves ? rowsOf(land.shelves, floor.w, floor.h) : null;
}
/** The walls standing whole over a piece of the ground, with the low rows laid in (the nearer at each pixel). */
export function withLow(rows: Rows | null, standing: StandingPiece, x0: number, y0: number, w: number, h: number): StandingPiece {
  return rows ? withLowStacks(standing, paintLowStacks(rows, x0, y0, w, h)) : standing;
}

/** A floor's look. (`fresh`: ACT 2's look of 20 Oct, behind render/act2_walls.ts ACT2_WALLS: so far, floor 11's.) */
export function landLook(land: Land, floor: Floor, fresh = false): TerrainLook {
  const W = floor.w;
  const H = floor.h;
  switch (land.kind) {
    // ACT 2, THE HUSH (game/act1.ts ACT2): the art chat's looks, each given what its floor's map-maker laid (game/act2_types.ts)
    case 'gateward':
      return gateWardLook(gateWardLand(land, floor, fresh), 'open');
    case 'undercity': {
      const water = land.water;
      return undercityLook({
        floor,
        zone: zoneOf(land, W, H),
        water: (tx, ty) => {
          const x = Math.floor(tx);
          const y = Math.floor(ty);
          return !!water && x >= 0 && y >= 0 && x < W && y < H && water[y * W + x] === 1;
        },
      });
    }
    case 'millrace': {
      const river = land.river;
      const race = land.race;
      const tracks = land.tracks ?? [];
      const yards = land.yards ?? [];
      const ml = {
        river: river ? gridField(W, H, 4, (x, y) => laneDist({ pts: river, w: 0 }, x, y)) : undefined,
        race: race ? gridField(W, H, 4, (x, y) => laneDist({ pts: race, w: 0 }, x, y)) : undefined,
        raceFlow: race ? flowOf(race) : undefined,
        track: tracks.length ? gridField(W, H, 4, (x, y) => tracks.reduce((d, t) => Math.min(d, laneDist({ pts: t, w: 0 }, x, y)), Infinity)) : undefined,
        yard: yards.length ? (x: number, y: number) => yards.some(([x0, y0, x1, y1]) => x >= x0 && y >= y0 && x < x1 && y < y1) : undefined,
        // (FLOW: how far along the river and the race, and which side of them, for the water carried along them)
        riverAlong: river && FLOW.on ? gridField(W, H, 4, lineAlong(river)) : undefined,
        raceAlong: race && FLOW.on ? gridField(W, H, 4, lineAlong(race)) : undefined,
        riverSide: river && FLOW.on ? gridField(W, H, 4, lineSide(river)) : undefined,
        raceSide: race && FLOW.on ? gridField(W, H, 4, lineSide(race)) : undefined,
      };
      if (FLOW.on) FLOWS.set(land, millraceFlow(ml));
      return millraceLook(ml);
    }
    case 'housequiet':
      return houseOfQuietLook({ floor, zone: zoneOf(land, W, H) });
    case 'library':
      return greatLibraryLook({ floor, zone: zoneOf(land, W, H), rows: lowRowsOf(land, floor) ?? undefined });
    // (ACT 2, PART TWO, THE HIGH CITY: the Swan Gardens, the art chat's look, given what its map-maker laid: swanLandOf)
    case 'swangardens':
      return swanGardensLook(swanLandOf(land, floor));
    // (floor 17, the Masque: the art chat's seven rooms, galleries, card rooms and passages, given what its map-maker laid, as floor 14's)
    case 'masque':
      return masqueLook({ floor, zone: zoneOf(land, W, H) });
    // (floor 18, the Glass Gallery: the art chat's galleries, Mirror Hall, dressing rooms, chapel and glasshouse, the runners and
    // the skylights broken through, given what its map-maker laid)
    case 'glassgallery':
      return glassGalleryLook({ floor, zone: zoneOf(land, W, H), runner: runnerOf(land), skylight: holeOf(land, W, H) });
    // (floor 19, the Keep: the art chat's bailey, wall walk, gate passage, halls, throne hall, barracks, armoury and bedchamber)
    case 'keep':
      return keepLook({ floor, zone: zoneOf(land, W, H) });
    // (floor 20, the Quiet Tower: the art chat's inside, room by room (its top is a place of its own, painted by its own look:
    // groundPainter))
    case 'quiettower':
      return quietTowerLook({ floor, zone: zoneOf(land, W, H) });
    case 'quarry':
      return QUARRY_LOOK;
    case 'canyon':
      // (F8F9_FIX: each stronghold's door carved into a wall cut straight along its yard's back line, its apron of flags on the floor
      // before it: art/terrain.ts cutIn, art/f8f9.ts carvedDoor; game/act1_dress.ts lays the court 6 by 3 from (gx - 3, gy))
      if (F8F9_FIX.on && land.holds.length) return { ...CANYON_LOOK, cutIn: land.holds.map((q) => ({ x0: q.gx - 3.3, x1: q.gx + 3.3, y: q.gy, apron: [q.gx - 3, q.gy, q.gx + 3, q.gy + 3] as const })) };
      return CANYON_LOOK;
    case 'ledge': {
      const drop = land.drop;
      // (LOOKOUT_ART, off: under each lookout's lip the face sinks into haze and mist and the sky opens: art/ledge.ts LOOKOUT_DROP)
      // (how far an edge is a lookout's lip, 0 to 1: by how far across the screen it is from the lip's middle, whole within
      // LOOKOUT_OPEN[0] picture pixels of it and nothing past LOOKOUT_OPEN[1], so that the opening's sides slope away evenly however
      // the lip turns; and only along the lookout's own stretch of the road, by how far it is from the lookout, not a cliff further off)
      const looks = LOOKOUT_ART.on && land.lookouts ? land.lookouts.map((k) => ({ b: land.areas[k].blob, x: lookoutLip(land.areas[k].blob)[2] })) : [];
      const [o0, o1] = LOOKOUT_OPEN;
      const opening = looks.length
        ? (ex: number, ey: number): number =>
            Math.max(
              ...looks.map(({ b, x }) => {
                const across = Math.max(0, Math.min(1, (o1 - Math.abs((ex - ey) * 32 - x)) / (o1 - o0)));
                const near = Math.max(0, Math.min(1, (3.2 - blobDist(b, ex, ey)) / 0.8));
                return across * near;
              }),
            )
        : undefined;
      return ledgeLook((tx, ty) => {
        if (!drop) return false;
        const x = Math.max(0, Math.min(W - 1, tx));
        const y = Math.max(0, Math.min(H - 1, ty));
        return drop[y * W + x] === 1;
      }, opening);
    }
    case 'pine': {
      const river = land.river;
      const riverD = river ? gridField(W, H, 4, (x, y) => laneDist({ pts: river, w: 0 }, x, y)) : undefined;
      const trails = land.trails ?? [];
      const trailD = gridField(W, H, 4, (x, y) => {
        let d = Infinity;
        for (const t of trails) d = Math.min(d, laneDist({ pts: t, w: 0 }, x, y));
        for (const l of land.lanes) d = Math.min(d, laneDist(l, x, y));
        return d;
      });
      const prog = progressOf(land.way);
      const from = land.sickFrom ?? 0.62;
      const sick = gridField(W, H, 2, (x, y) => Math.max(0, Math.min(1, (prog(x, y) - from) / (1 - from))));
      const pl = {
        river: riverD,
        trail: trailD,
        sick,
        riverAlong: river && FLOW.on ? gridField(W, H, 4, lineAlong(river)) : undefined,
        riverSide: river && FLOW.on ? gridField(W, H, 4, lineSide(river)) : undefined,
      };
      if (FLOW.on && riverD) FLOWS.set(land, pinewoodFlow(pl));
      return pinewoodLook(pl);
    }
    case 'fen': {
      const boards = new Uint8Array(W * H);
      for (const i of land.boards ?? []) boards[i] = 1;
      const ring = land.ring;
      const pool = land.pool;
      const ell = (e: { x: number; y: number; rx: number; ry: number }) => (x: number, y: number): number => {
        const u = (x - e.x - (y - e.y)) / Math.SQRT2;
        const v = (x - e.x + (y - e.y)) / Math.SQRT2;
        return Math.hypot(u / e.rx, v / e.ry);
      };
      const ringD = ring ? ell(ring) : null;
      const prog = progressOf(land.way);
      // (THE SWAMP COLOSSUS'S STONE, COLOSSUS on: its paving, and its jetty's planks)
      const stone = land.stone;
      const onIt = stone ? (x: number, y: number) => onStone(worldToStone(stone, x, y)) : null;
      const jetty = stone ? (x: number, y: number) => { const p = worldToStone(stone, x, y); return !onStone(p) && onStoneOrJetty(p); } : null;
      return fenLook({
        boards: (x, y) => {
          if (jetty && jetty(x, y)) return true;
          const tx = Math.floor(x);
          const ty = Math.floor(y);
          return tx >= 0 && ty >= 0 && tx < W && ty < H && boards[ty * W + tx] === 1;
        },
        paved: onIt ?? (ringD ? (x, y) => ringD(x, y) < 1 : undefined),
        pool: pool ? ell(pool) : undefined,
        sick: (x, y) => 0.3 + 0.6 * prog(x, y),
      });
    }
  }
}

// keep the imports the shapes need, for the fields above
void blobDist;
void segDist;

/**
 * (THE HIGH CITY, FLOOR 16: THE SWAN GARDENS) WHAT ONLY THE LEVEL KNOWS, as the art chat's ground asks it (art/swangardens.ts
 * SwanLand), from what its map-maker laid (game/act2/swangardens.ts: Land.lake and Land.garden): the lake's tiles; its gravel
 * walks, its flags (the walls' rows, the fountains' paving), its beds of bare earth, each a field held as a grid four to a tile;
 * how far into a bed of nettles a place is (the painter rags its edge), the same.
 */
export function swanLandOf(land: Land, floor: Floor): SwanLand {
  const W = floor.w;
  const H = floor.h;
  const lake = land.lake;
  const G = land.garden;
  if (!G) return { lake: lake ? (tx, ty) => tx >= 0 && ty >= 0 && tx < W && ty < H && lake[ty * W + tx] === 1 : undefined };
  const K = 4;
  const GW = W * K;
  const code = new Uint8Array(GW * H * K);
  const lay = (r: readonly number[], c: number): void => {
    for (let j = Math.max(0, r[1] * K); j < Math.min(H * K, r[3] * K); j++) for (let i = Math.max(0, r[0] * K); i < Math.min(GW, r[2] * K); i++) if (code[j * GW + i] < c) code[j * GW + i] = c;
  };
  // (the stronger over the weaker: flags over earth over gravel)
  for (const r of G.walks) lay(r, 1);
  for (const r of G.beds) lay(r, 2);
  for (const r of G.paved) lay(r, 3);
  for (const [x, y, rr] of G.rounds) {
    for (let j = Math.max(0, Math.floor((y - rr) * K)); j < Math.min(H * K, Math.ceil((y + rr) * K)); j++) {
      for (let i = Math.max(0, Math.floor((x - rr) * K)); i < Math.min(GW, Math.ceil((x + rr) * K)); i++) if (Math.hypot((i + 0.5) / K - x, (j + 0.5) / K - y) < rr) code[j * GW + i] = 3;
    }
  }
  const at = (x: number, y: number): number => {
    const i = Math.floor(x * K);
    const j = Math.floor(y * K);
    return i >= 0 && j >= 0 && i < GW && j < H * K ? code[j * GW + i] : 0;
  };
  const beds = G.nettles;
  const nettle = gridField(W, H, K, (x, y) => {
    let best = -9;
    for (const r of beds) {
      const inside = Math.min(x - r[0], r[2] - x, y - r[1], r[3] - y);
      if (inside > best) best = inside;
    }
    return best;
  });
  return {
    lake: lake ? (tx, ty) => tx >= 0 && ty >= 0 && tx < W && ty < H && lake[ty * W + tx] === 1 : undefined,
    walk: (x, y) => at(x, y) === 1,
    bed: (x, y) => at(x, y) === 2,
    paved: (x, y) => at(x, y) === 3,
    nettles: beds.length ? (x, y) => nettle(x, y) : undefined,
  };
}

/**
 * (THE HIGH CITY, FLOOR 16) How a piece of a floor's ground is painted: the Swan Gardens' lake painted into its drop
 * (art/swangardens.ts paintSwanGardens, in place of paintTerrain: here and in the painter's worker, render/painter.ts).
 */
export function groundPainter(land: Land | null): (T: Terrain, x0: number, y0: number, w: number, h: number) => TerrainPiece {
  // (floor 20, the Quiet Tower: its inside and its top, each painted by its own ground where it lies: towerPainter)
  if (land?.kind === 'quiettower' && land.tower) return towerPainter(land.tower);
  // (floor 18, the Glass Gallery: the hall below painted into its skylights' holes, art/glassgallery.ts paintGlassGallery)
  if (land?.kind === 'glassgallery' && land.gallery) {
    const W = land.gallery.w;
    const sky = holeOf(land, W, Math.floor(land.gallery.holes.length / W));
    return (T, x0, y0, w, h) => paintGlassGallery(T, x0, y0, w, h, sky);
  }
  return land?.kind === 'swangardens' ? paintSwanGardens : paintTerrain;
}

/** (floor 18) How far in from a runner's nearer edge a place is (tiles; above 0 on one): the art's GlassLand.runner. */
function runnerOf(land: Land): ((x: number, y: number) => number) | undefined {
  const rs = land.gallery?.runners;
  if (!rs || !rs.length) return undefined;
  return (x, y) => {
    let best = -1;
    for (const r of rs) best = Math.max(best, Math.min(x - r.x, r.x + r.w - x, y - r.y, r.y + r.h - y));
    return best;
  };
}
/** (floor 18) Whether a tile is a skylight broken through: the art's GlassLand.skylight. */
function holeOf(land: Land, W: number, H: number): ((tx: number, ty: number) => boolean) | undefined {
  const holes = land.gallery?.holes;
  if (!holes) return undefined;
  return (tx, ty) => tx >= 0 && ty >= 0 && tx < W && ty < H && holes[ty * W + tx] === 1;
}

// ---------------------------------------------------------------------------------------------------
// THE GROUND, IN PIECES

interface Piece {
  /** Its picture: painted here, or by the ground's worker (render/painter.ts). */
  cvs: HTMLCanvasElement | ImageBitmap;
  /** (ACT 2, behind ACT2_WALLS) What of the walls toward the eye stands whole over it, in bits (render/act2_walls.ts). */
  walls?: WallBit[];
  /** (FLOW) Its water, moving: each frame round, cut to where the water is (null or missing: none). */
  flow?: FlowBits<HTMLCanvasElement | ImageBitmap> | null;
  /** The frame it was last near the screen. */
  seen: number;
}

/**
 * (ACT 1: what the ground being drawn is, for what of the descent's own kinds must be drawn as the ground has it: the
 * Carrion Queen going over her eyrie's edge, the rock laid over what of her has gone below it, render/act1_fx/queen.ts.
 * The terrain of the floor drawn last; null when none.)
 */
export const SHOWN: { terrain: Terrain | null } = { terrain: null };

export class OutdoorGround {
  private land: Land | null = null;
  private T: Terrain | null = null;
  /** (ACT 2, behind ACT2_WALLS) How far from the floor the rock stands whole (0: none), and which rock does. */
  private thick = 0;
  private stands: ((x: number, y: number) => boolean) | null = null;
  private near: ((x: number, y: number) => boolean) | null = null;
  private pieces = new Map<number, Piece>();
  private frame = 0;
  private sky: HTMLCanvasElement | null = null;
  private skyDone = 0;
  /** THE LEDGE ROAD: the town far below under the cult's dome (art/ledge_town.ts), in the sky's land once, not round and round as the sky is: its picture, where its left edge is in the sky (picture pixels, not wrapped), and its top. */
  private town: { cvs: HTMLCanvasElement; x: number; y: number } | null = null;
  /**
   * (LOOKOUT_ART, off) THE LAND AND THE TOWN FAR BELOW AS EACH LOOKOUT SEES IT: its picture, painted once for the floor
   * (paintLookoutViews); `at` the lip's middle's x on the world's picture, `lx`, `ly` it (picture pixels); `dx` where the
   * picture's left edge stands from the screen's middle with the camera on the lip (it slides at half the ground's pace, as the
   * sky); `y` its top in the sky's own measure (from the horizon); `mist` its drifting mist (art/lookout_view.ts MIST_PIC), laid
   * `my` below its top, and `tx`, `ty` where its town is on it (for the birds).
   */
  views: { cvs: HTMLCanvasElement; mist: HTMLCanvasElement; my: [number, number]; at: number; lx: number; ly: number; dx: number; y: number; tx: number; ty: number }[] | null = null;
  /** Where the camera was last frame. */
  private camWas: { ox: number; oy: number } | null = null;
  /** For the tests and measuring: pieces painted, and the time it took. */
  readonly stats = { pieces: 0, ms: 0, worker: 0, late: 0 };
  /** The floor's deep colour, for what is not painted yet. */
  private deep = '#16101f';
  /**
   * THE GROUND'S WORKER (render/painter.ts): where there is a painter, a piece not painted yet is asked of it and
   * painted beside the game, and the game goes on without waiting (a piece is ten to thirty thousandths of a second
   * here, a frame's whole time and more). Only the floor's first frame (or a jump of the camera) paints the screen
   * here, at once. `painterOf` is the renderer's; `gid` the floor's number with the worker (0: no worker: the game
   * paints the ground itself, a little each frame, as before); `asked` the pieces asked of it and not yet come, each with
   * how soon it was wanted (the lower the sooner: render/painter.ts).
   *
   * THE GROUND BEFORE ANYTHING ELSE THE WORKER PAINTS (the owner, 20 Oct 2026, 07:41 Pacific: "Floor textures weren’t loaded
   * at the beginning of levels"). The worker paints the floor's monsters' pictures and the Gate Ward's houses' shells too
   * (each wanted at 2), the most wanted first. The pieces round the screen were wanted at 1 and more by how far out (4 to 9),
   * so after every monster's pictures, tens of seconds at a floor's start; and a piece asked for ahead was never asked for
   * again as it came on the screen, so it stayed behind them there, and the screen showed the floor's deep colour where it
   * was. Now a piece round the screen is wanted at 1 and a little, nearest first, before the monsters and shells; and one
   * on the screen not yet come is wanted again at 0, which the worker takes as the same piece wanted sooner.
   */
  painterOf: (() => Painter | null) | null = null;
  private gid = 0;
  private asked = new Map<number, number>();
  /** The pieces on the screen not yet come from the worker: since when (performance.now()), and the frame they were last wanted on it. Painted here once LATE. */
  private waiting = new Map<number, { since: number; frame: number }>();
  /** The floor being drawn (for the ground's worker). */
  private floor: Floor | null = null;
  /** (LOW_STACKS) The library's rows of shelves, stood low with the walls; null elsewhere. */
  private rows: Rows | null = null;
  /** (FLOW) The game's time, for which of the water's frames shows (render.ts sets it each frame). */
  flowT = 0;
  /** Let go of a piece's picture, whoever painted it. */
  private drop(p: Piece): void {
    if ('close' in p.cvs) p.cvs.close();
    else p.cvs.width = 0;
    for (const f of p.flow?.frames ?? []) {
      if ('close' in f) f.close();
      else f.width = 0;
    }
    for (const b of p.walls ?? []) {
      if ('close' in b.img) b.img.close();
      else b.img.width = 0;
    }
  }
  /** The painter, if it is there and on. */
  private worker(): Painter | null {
    const p = this.painterOf ? this.painterOf() : null;
    return p && p.state === 'on' ? p : null;
  }
  /** The ground's terrain (for what is laid on it: render/act1_tops.ts). */
  terrain(): Terrain | null {
    return this.T;
  }

  /** This frame's floor: worked out anew when it is another floor than last time's. Returns true on a new one. */
  begin(land: Land, floor: Floor): boolean {
    if (land === this.land) return false;
    this.land = land;
    this.rows = lowRowsOf(land, floor);
    this.thick = wallsThick(land);
    // (worked out ahead under the loading screen where it was: aheadSteps)
    const ahead = this.ahead && this.ahead.land === land && this.ahead.floor === floor ? this.ahead.T : null;
    this.ahead = null;
    this.T = ahead ?? landTerrain(land, floor, this.thick > 0);
    this.near = this.thick > 0 ? nearOf(this.T, this.thick) : null;
    const near = this.near;
    const T = this.T;
    this.stands = near ? (x, y) => !T.ground(x, y) && !T.drop(x, y) && near(x, y) : null;
    SHOWN.terrain = this.T;
    for (const p of this.pieces.values()) this.drop(p);
    this.pieces.clear();
    this.asked.clear();
    this.waiting.clear();
    this.floor = floor;
    this.startWorker();
    this.sky = null;
    this.skyDone = 0;
    this.town = null;
    this.views = null;
    const hex = (c: readonly number[]): string => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
    // (ACT 2: each ground's own deep colour, the art chat's)
    this.deep = land.kind === 'swangardens' ? hex(SG_WATER[0]) : land.kind === 'masque' ? hex(MQ_DEEP) : land.kind === 'glassgallery' ? hex(GG_DEEP) : land.kind === 'keep' ? hex(KP_DEEP) : land.kind === 'quiettower' ? hex(QT_DEEP) : land.kind === 'gateward' ? hex(GW_DEEP) : land.kind === 'undercity' ? hex(UC_DEEP) : land.kind === 'housequiet' ? hex(HQ_DEEP) : land.kind === 'library' ? hex(LB_DEEP) : land.kind === 'millrace' ? '#2c2a1c' : land.kind === 'pine' ? '#1d2716' : land.kind === 'fen' ? '#141c17' : land.kind === 'canyon' ? '#5e3a2c' : land.kind === 'ledge' ? '#5a6a90' : '#5f7c48';
    return true;
  }

  /** (the ground's worker is sent the floor, and from here on paints its pieces; asked again if the painter was started anew meanwhile) */
  private startWorker(): void {
    this.asked.clear();
    this.waiting.clear();
    const w = this.worker();
    const floor = this.floor;
    const land = this.land;
    this.gid = w && floor && land ? w.groundBegin(floor, land, this.thick) : 0;
    if (w && this.gid) {
      w.toGround = (id, i, j, bmp, ms, walls, flow) => {
        const key = this.key(i, j);
        this.asked.delete(key);
        this.waiting.delete(key);
        if (id !== this.gid || this.pieces.has(key)) {
          bmp.close();
          for (const b of walls ?? []) b.img.close();
          for (const f of flow?.frames ?? []) f.close();
          return;
        }
        this.stats.pieces++;
        this.stats.ms += ms;
        this.stats.worker++;
        this.pieces.set(key, { cvs: bmp, seen: this.frame, walls: walls?.length ? walls : undefined, flow: flow ?? null });
      };
    }
  }

  /**
   * UNDER THE LOADING SCREEN (main.ts LOAD_SLICE, the loading screen's work in slices): while on, the screen's pieces are never
   * painted all at once as a floor is first drawn; they are asked of the ground's worker (or, with none, painted a few a frame),
   * and the loading screen stays up until they have come (`missing`).
   */
  asking = false;
  /** How many of the screen's pieces the last drawing had not got (drawn in the floor's deep colour). */
  missing = 0;

  /** (LOAD_SLICE) The terrain `begin` will want, worked out ahead (aheadSteps). */
  private ahead: { land: Land; floor: Floor; T: Terrain } | null = null;
  /**
   * (main.ts LOAD_SLICE; render.ts prepareSteps) THE GROUND'S TERRAIN AHEAD of the floor's first drawing: its look made with its
   * grids left to fill (GRID_AHEAD), then the grids a few rows a stage. `begin` takes it. None where it is the ground in hand.
   */
  aheadSteps(land: Land, floor: Floor): LoadStep[] {
    if (land === this.land || (this.ahead && this.ahead.land === land)) return [];
    let fill: LoadStep | null = null;
    return [
      () => {
        const a = terrainAhead(land, floor, wallsThick(land) > 0);
        this.ahead = { land, floor, T: a.T };
        fill = a.fill;
      },
      () => (fill ? [fill] : undefined),
    ];
  }

  /** Let go of everything (the floor has been left). */
  clear(): void {
    for (const p of this.pieces.values()) this.drop(p);
    this.pieces.clear();
    this.asked.clear();
    this.waiting.clear();
    this.gid = 0;
    this.floor = null;
    this.land = null;
    this.rows = null;
    this.T = null;
    this.thick = 0;
    this.stands = null;
    this.sky = null;
    this.town = null;
    this.views = null;
    SHOWN.terrain = null;
  }

  private key(i: number, j: number): number {
    return (i + 4096) * 8192 + (j + 4096);
  }

  private paint(i: number, j: number): Piece {
    const T = this.T!;
    const t0 = performance.now();
    // (ACT 2, behind ACT2_WALLS: the walls toward the eye standing whole over it, painted with it)
    const both = this.stands && this.near ? paintWithStanding(T, this.stands, this.near, i * PIECE, j * PIECE, PIECE, PIECE) : null;
    // (THE HIGH CITY, FLOOR 16: the Swan Gardens' lake painted into its drop: groundPainter)
    const p = both ? both.ground : groundPainter(this.land)(T, i * PIECE, j * PIECE, PIECE, PIECE);
    this.stats.pieces++;
    this.stats.ms += performance.now() - t0;
    const cvs = document.createElement('canvas');
    cvs.width = PIECE;
    cvs.height = PIECE;
    const c = cvs.getContext('2d') as CanvasRenderingContext2D;
    c.putImageData(new ImageData(p.rgba, PIECE, PIECE), 0, 0);
    const piece: Piece = { cvs, seen: this.frame };
    // (FLOW: its water, moving, every frame of it, cut to where the water is)
    const layer = this.land ? flowOfLand(this.land) : null;
    if (layer) {
      piece.flow = paintFlows(layer, i * PIECE, j * PIECE, (rgba, box) => {
        const fc = document.createElement('canvas');
        fc.width = box.w;
        fc.height = box.h;
        (fc.getContext('2d') as CanvasRenderingContext2D).putImageData(new ImageData(rgba, PIECE, PIECE), -box.x, -box.y, box.x, box.y, box.w, box.h);
        return fc;
      });
    }
    // (ACT 2, behind ACT2_WALLS: the walls toward the eye standing whole over it, in bits)
    if (both) {
      const bits = standingBits(withLow(this.rows, both.standing, i * PIECE, j * PIECE, PIECE, PIECE));
      if (bits.length) {
        piece.walls = bits.map((b) => {
          const bc = document.createElement('canvas');
          bc.width = b.w;
          bc.height = b.h;
          (bc.getContext('2d') as CanvasRenderingContext2D).putImageData(new ImageData(b.rgba, b.w, b.h), 0, 0);
          return { d: b.d, x0: b.x0, y0: b.y0, w: b.w, h: b.h, img: bc };
        });
      }
    }
    this.pieces.set(this.key(i, j), piece);
    this.waiting.delete(this.key(i, j));
    return piece;
  }

  /** A piece asked of the ground's worker (once, until it comes; again only to want it sooner than it was). */
  private ask(w: Painter, i: number, j: number, pri: number): void {
    const key = this.key(i, j);
    const was = this.asked.get(key);
    if (was !== undefined && was <= pri) return;
    if (w.groundPiece(this.gid, i, j, pri)) {
      this.asked.set(key, pri);
      return;
    }
    // (the painter was started anew since (a new place: render/painter.ts restart): the floor is sent again; failing
    // that, the game paints the ground itself from here on)
    this.startWorker();
    if (this.gid && w.groundPiece(this.gid, i, j, pri)) this.asked.set(key, pri);
  }

  /** The pieces the screen shows (game pixels W by H, by the camera), and those `ring` pieces round it. */
  private span(cam: Cam, W: number, H: number, ring: number): [number, number, number, number] {
    const x0 = -cam.ox * GRAIN;
    const y0 = -cam.oy * GRAIN;
    return [Math.floor(x0 / PIECE) - ring, Math.floor(y0 / PIECE) - ring, Math.floor((x0 + W * GRAIN) / PIECE) + ring, Math.floor((y0 + H * GRAIN) / PIECE) + ring];
  }

  /**
   * DRAW THE GROUND under everything (and the sky behind it): the screen's pieces, painted at once where
   * they are not yet (`now`: the floor's first frame) or else left as the floor's deep colour this frame;
   * then, with the time left, the pieces round the screen.
   */
  draw(g: CanvasRenderingContext2D, cam: Cam, W: number, H: number, fresh: boolean): void {
    this.missing = 0;
    if (!this.T || !this.land) return;
    this.frame++;
    // (the floor's first frame, or a jump of the camera half a screen or more, as by a waypoint: the screen painted at once)
    // (UNDER THE LOADING SCREEN, `asking`: never at once; the screen's pieces asked of the ground's worker, or, with none, painted
    // here a few at a time, BUDGET * 3 a frame: main.ts LOAD_SLICE)
    const was = this.camWas;
    const first = !this.asking && (fresh || !was || Math.abs(cam.ox - was.ox) > W / 2 || Math.abs(cam.oy - was.oy) > H / 2);
    this.camWas = { ox: cam.ox, oy: cam.oy };
    const t0 = performance.now();
    // THE SKY, behind (the Ledge Road)
    if (this.land.sky) this.drawSky(g, cam, W, H, first);
    const [i0, j0, i1, j1] = this.span(cam, W, H, 0);
    // (with the ground's worker: what the screen wants and has not got is asked of it, and drawn in the deep colour meanwhile)
    const up = this.gid ? this.worker() : null;
    if (this.gid && !up) this.gid = 0;
    // (until the worker is up, the game paints as before)
    const w = up && up.groundReady() ? up : null;
    // (a piece on the screen that the worker has not sent within LATE thousandths of a second of being wanted there is
    // painted here, one a frame or more while there is time: so that the floor's deep colour is never seen for long,
    // whatever the worker is at)
    let lateDone = false;
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const key = this.key(i, j);
        let p = this.pieces.get(key);
        if (!p && (first || (!w && performance.now() - t0 < BUDGET * 3))) p = this.paint(i, j);
        else if (!p && w) {
          this.ask(w, i, j, 0);
          // (wanted since it came on the screen this time: one that went off it and came back is wanted anew)
          const was = this.waiting.get(key);
          const since = was && was.frame >= this.frame - 1 ? was.since : t0;
          this.waiting.set(key, { since, frame: this.frame });
          if (t0 - since > LATE && (!lateDone || performance.now() - t0 < BUDGET * 3)) {
            lateDone = true;
            p = this.paint(i, j);
            this.stats.late++;
          }
        }
        const sx = cam.ox + (i * PIECE) / GRAIN;
        const sy = cam.oy + (j * PIECE) / GRAIN;
        if (!p) this.missing++;
        if (p) {
          p.seen = this.frame;
          g.drawImage(p.cvs, sx, sy, PIECE / GRAIN, PIECE / GRAIN);
          // (FLOW: its water, moving, over it and under all that stands on it)
          const fl = p.flow;
          if (fl) g.drawImage(fl.frames[flowFrame(this.flowT)], sx + fl.box.x / GRAIN, sy + fl.box.y / GRAIN, fl.box.w / GRAIN, fl.box.h / GRAIN);
        } else if (!this.land.sky) {
          g.fillStyle = this.deep;
          g.fillRect(sx, sy, PIECE / GRAIN, PIECE / GRAIN);
        }
      }
    }
    // AHEAD: the pieces round the screen, nearest first, while there is time
    const [a0, b0, a1, b1] = this.span(cam, W, H, AHEAD);
    const ci = (i0 + i1) / 2;
    const cj = (j0 + j1) / 2;
    const want: [number, number, number][] = [];
    for (let j = b0; j <= b1; j++) for (let i = a0; i <= a1; i++) if (!this.pieces.has(this.key(i, j))) want.push([i, j, Math.hypot(i - ci, j - cj)]);
    want.sort((a, b) => a[2] - b[2]);
    // (wanted at 1 and a little, nearest first: before the monsters' pictures and the houses' shells, wanted at 2)
    if (w) for (const [i, j, d] of want) this.ask(w, i, j, 1 + Math.min(0.99, d / 64));
    else {
      for (const [i, j] of want) {
        if (performance.now() - t0 > BUDGET) break;
        this.paint(i, j);
      }
    }
    // KEEP only what is near: the rest is let go of
    if (this.frame % 30 === 0) {
      const [k0, l0, k1, l1] = this.span(cam, W, H, KEEP);
      for (const [key, p] of this.pieces) {
        const i = Math.floor(key / 8192) - 4096;
        const j = (key % 8192) - 4096;
        if (i < k0 || i > k1 || j < l0 || j > l1) {
          this.drop(p);
          this.pieces.delete(key);
        }
      }
    }
  }

  /**
   * (ACT 2, behind ACT2_WALLS) THE WALLS STANDING WHOLE over the screen's pieces: each bit, with where it lies on the screen
   * (its top left, game pixels) and a name of its own, for the renderer to stand among the figures (render/act2_walls.ts).
   */
  wallBits(cam: Cam, W: number, H: number, each: (b: WallBit, x: number, y: number, key: string) => void): void {
    if (!this.stands) return;
    const [i0, j0, i1, j1] = this.span(cam, W, H, 0);
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const p = this.pieces.get(this.key(i, j));
        if (!p || !p.walls) continue;
        for (const b of p.walls) each(b, cam.ox + b.x0 / GRAIN, cam.oy + b.y0 / GRAIN, `${i},${j},${b.d}`);
      }
    }
  }

  /**
   * THE TOWN FAR BELOW (art/ledge_town.ts, the eyrie mock-up's, with his yes): painted once for the floor into the
   * land of the sky, where it shows past the Queen's eyrie: with the camera on the eyrie, it lies out over the
   * drop on the eyrie's open side, as far below the horizon as the mock-up has it. Only what of it differs from the
   * sky behind is kept (the haze it is mixed with is the sky's own), so it lies over the sky's picture.
   */
  private paintTownLayer(W: number): { cvs: HTMLCanvasElement; x: number; y: number } | null {
    const land = this.land;
    if (!land || !land.drop) return null;
    const area = land.areas.find((a) => a.role === 'boss');
    if (!area) return null;
    const bx = area.blob.x;
    const by = area.blob.y;
    // (the eyrie's edge nearest its middle, and which way the drop lies past it on the screen: the camera on that
    // edge, as the hero stands looking out from it, the town lies a little way out over the drop)
    const fw = this.T?.floor.w ?? 0;
    const fh = this.T?.floor.h ?? 0;
    let ex = bx;
    let ey = by;
    let best = Infinity;
    for (let ty = Math.floor(by - 14); ty <= by + 14; ty++) {
      for (let tx = Math.floor(bx - 14); tx <= bx + 14; tx++) {
        if (tx < 0 || ty < 0 || tx >= fw || ty >= fh || land.drop[ty * fw + tx] !== 1) continue;
        const d = Math.hypot(tx + 0.5 - bx, ty + 0.5 - by);
        if (d < best) {
          best = d;
          ex = tx + 0.5;
          ey = ty + 0.5;
        }
      }
    }
    const side = Math.sign(ex - ey - (bx - by)) || 1;
    const off = side * Math.min(W * GRAIN * 0.22, 420);
    const camOx = W / 2 - (ex - ey) * 16;
    const unwrapped = (-camOx * GRAIN) / 2;
    // (the picture: 600 by 280 of the sky's land; the town's middle at game pixel (190, 100) of it, the swamp off to its left as the mock-up has it)
    const PW = 600;
    const PH = 280;
    const TOWN: [number, number] = [190, 100];
    const SWAMP: [number, number] = [68, 92];
    const x0 = Math.round(unwrapped + W * GRAIN * 0.5 + off - TOWN[0] * 2);
    // (as far below the horizon as in the mock-up: its middle 100 picture pixels down)
    const y0 = 100 - TOWN[1] * 2;
    const sky = paintSky(x0, y0, PW, PH);
    const buf = sky.slice();
    paintTown(buf, PW, PH, (px, py) => cloudBelow(x0 + px, y0 + py), TOWN, SWAMP);
    const out = new Uint8ClampedArray(PW * PH * 4);
    for (let i = 0; i < PW * PH * 4; i += 4) {
      if (buf[i] === sky[i] && buf[i + 1] === sky[i + 1] && buf[i + 2] === sky[i + 2]) continue;
      out[i] = buf[i];
      out[i + 1] = buf[i + 1];
      out[i + 2] = buf[i + 2];
      out[i + 3] = 255;
    }
    const cvs = document.createElement('canvas');
    cvs.width = PW;
    cvs.height = PH;
    (cvs.getContext('2d') as CanvasRenderingContext2D).putImageData(new ImageData(out, PW, PH), 0, 0);
    return { cvs, x: x0, y: y0 };
  }

  /**
   * (LOOKOUT_ART, off) THE LAND AND THE TOWN FAR BELOW FROM EACH LOOKOUT (art/lookout_view.ts): from the lookout's lip, the land a
   * long way down under the haze and the mist, the town in it as that lookout sees it, at its own time of light; its middle across
   * under the lip's middle, sliding with the sky. With it its mist, drifting.
   */
  paintLookoutViews(): typeof this.views {
    const land = this.land;
    if (!land || !land.lookouts || land.kind !== 'ledge') return [];
    const canvasOf = (rgba: Uint8ClampedArray, w: number, h: number): HTMLCanvasElement => {
      const cvs = document.createElement('canvas');
      cvs.width = w;
      cvs.height = h;
      (cvs.getContext('2d') as CanvasRenderingContext2D).putImageData(new ImageData(new Uint8ClampedArray(rgba), w, h), 0, 0);
      return cvs;
    };
    return land.lookouts.map((k, i) => {
      const [lx, ly] = lookoutLip(land.areas[k].blob);
      const [tx, ty] = lookoutTownAt(i);
      return {
        cvs: canvasOf(paintLookoutView(i), VIEW_PIC.w, VIEW_PIC.h),
        mist: canvasOf(paintLookoutMist(i), MIST_PIC.w, MIST_PIC.h),
        my: lookoutMistAt(i),
        at: (lx - ly) * 32,
        lx: (lx - ly) * 32,
        ly: (lx + ly) * 16,
        dx: -VIEW_PIC.w / 2,
        y: VIEW_PIC.top,
        tx,
        ty,
      };
    });
  }

  /** (LOOKOUT_ART) How much of a lookout's view shows with the camera's middle at (cx, cy) on the world's picture (picture pixels): all of it near the lip, none from VIEW_FADE[1] off. */
  static viewShown(v: { lx: number; ly: number }, cx: number, cy: number): number {
    const d = Math.hypot(cx - v.lx, (cy - v.ly) * 1.6);
    return Math.max(0, Math.min(1, (VIEW_FADE[1] - d) / (VIEW_FADE[1] - VIEW_FADE[0])));
  }

  /** The sky: painted once for the floor, a strip at a time; laid across the screen at half the ground's slide. */
  private drawSky(g: CanvasRenderingContext2D, cam: Cam, W: number, H: number, first: boolean): void {
    if (!this.sky) {
      this.sky = document.createElement('canvas');
      this.sky.width = SKY_WRAP;
      this.sky.height = SKY_H;
      this.skyDone = 0;
    }
    const c = this.sky.getContext('2d') as CanvasRenderingContext2D;
    const t0 = performance.now();
    const STRIP = 128;
    while (this.skyDone < SKY_WRAP && (first || performance.now() - t0 < BUDGET)) {
      const rgba = paintSky(this.skyDone, -HORIZON, STRIP, SKY_H);
      c.putImageData(new ImageData(rgba, STRIP, SKY_H), this.skyDone, 0);
      this.skyDone += STRIP;
    }
    g.fillStyle = '#7a90bc';
    g.fillRect(0, 0, W, H);
    // (the sky's picture is in picture pixels: half the ground's slide across, its horizon fixed)
    const slide = (((-cam.ox * GRAIN) / 2) % SKY_WRAP + SKY_WRAP) % SKY_WRAP;
    const top = Math.round(H / 2 - (HORIZON / GRAIN) * 1);
    for (let x = -slide; x < W * GRAIN; x += SKY_WRAP) g.drawImage(this.sky, 0, 0, SKY_WRAP, SKY_H, x / GRAIN, top, SKY_WRAP / GRAIN, SKY_H / GRAIN);
    // (below the sky's picture, its haze goes on; before the lookouts' views, which reach further down than the sky's picture)
    if (top + SKY_H / GRAIN < H) {
      g.fillStyle = '#8a98b4';
      g.fillRect(0, top + SKY_H / GRAIN, W, H - top - SKY_H / GRAIN);
    }
    // THE LEDGE ROAD: the town far below under the cult's dome, where it shows past the eyrie's edge
    if (this.land?.kind === 'ledge') {
      // (LOOKOUT_ART: the town as each lookout sees it, near its lip; the eyrie's not with it)
      let seen = 0;
      if (LOOKOUT_ART.on && this.land.lookouts) {
        if (!this.views) this.views = this.paintLookoutViews();
        const cx = (W / 2 - cam.ox) * GRAIN;
        const cy = (H / 2 - cam.oy) * GRAIN;
        for (const v of this.views ?? []) {
          const a = OutdoorGround.viewShown(v, cx, cy);
          if (a <= 0) continue;
          seen = Math.max(seen, a);
          g.globalAlpha = a;
          const vx = W / 2 + (v.dx + (v.at - cx) / 2) / GRAIN;
          const vy = top + (v.y + HORIZON) / GRAIN;
          g.drawImage(v.cvs, vx, vy, v.cvs.width / GRAIN, v.cvs.height / GRAIN);
          // (its mist drifting slowly across it, a band of it and another lower and a little quicker, whole game pixels at a time)
          g.save();
          g.beginPath();
          g.rect(vx, vy, v.cvs.width / GRAIN, v.cvs.height / GRAIN);
          g.clip();
          const now = performance.now() / 1000;
          for (let L = 0; L < MIST_LAYERS.length; L++) {
            const [pace, from] = MIST_LAYERS[L];
            const my = v.my[L];
            const off = Math.round(((now * pace + from) % MIST_PIC.w) / 2) * 2;
            for (let mx = off - MIST_PIC.w; mx < v.cvs.width; mx += MIST_PIC.w) g.drawImage(v.mist, vx + mx / GRAIN, vy + my / GRAIN, MIST_PIC.w / GRAIN, MIST_PIC.h / GRAIN);
          }
          g.restore();
          g.globalAlpha = 1;
        }
      }
      if (!this.town) this.town = this.paintTownLayer(W);
      if (this.town && seen < 1) {
        const unwrapped = (-cam.ox * GRAIN) / 2;
        g.globalAlpha = 1 - seen;
        g.drawImage(this.town.cvs, (this.town.x - unwrapped) / GRAIN, top + (this.town.y + HORIZON) / GRAIN, this.town.cvs.width / GRAIN, this.town.cvs.height / GRAIN);
        g.globalAlpha = 1;
      }
    }
  }
}

/** (LOOKOUT_ART) A lookout's lip's middle: the edge of its ground furthest toward the eye (world x, y), and its x on the world's picture (picture pixels). */
function lookoutLip(b: LandBlob): [number, number, number] {
  let best = -Infinity;
  let lx = b.x;
  let ly = b.y;
  for (let s = 0; s < 72; s++) {
    const a = (s / 72) * Math.PI * 2;
    let r = 0;
    while (r < 12 && blobDist(b, b.x + Math.cos(a) * r, b.y + Math.sin(a) * r) < 1) r += 0.1;
    const x = b.x + Math.cos(a) * r;
    const y = b.y + Math.sin(a) * r;
    if (x + y > best) {
      best = x + y;
      lx = x;
      ly = y;
    }
  }
  return [lx, ly, (lx - ly) * 32];
}
/** (LOOKOUT_ART) Under a lookout the face sinks into haze within LOOKOUT_OPEN[0] picture pixels across the screen of its lip's middle, and less and less out to LOOKOUT_OPEN[1] (art/ledge.ts LOOKOUT_DROP). */
export const LOOKOUT_OPEN = [250, 720] as const;

/** (LOOKOUT_ART) A lookout's view of the town shows whole with the camera within VIEW_FADE[0] picture pixels of its lip's middle, and none past VIEW_FADE[1] (up and down the screen counting 1.6 times). */
export const VIEW_FADE = [640, 1000] as const;
/** (LOOKOUT_ART) A lookout's mist laid over its view, twice (where: its `my`): how fast it drifts (picture pixels a second), where it starts across (look.gd _Sky MIST). */
const MIST_LAYERS: readonly (readonly [number, number])[] = [
  [4, 0],
  [7, 517],
];

/** A 4 by 4 ordered dither's threshold at a picture pixel, 0 to 1. */
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (px: number, py: number): number => (BAYER4[(((py % 4) + 4) % 4) * 4 + (((px % 4) + 4) % 4)] + 0.5) / 16;

/**
 * (THE HIGH CITY, FLOOR 20) THE QUIET TOWER'S GROUND, its two grounds each where it lies (the art chat's, art/quiettower.ts: one
 * look has one height of wall, and the inside's stand 120 picture pixels, the top's parapet 44): west of the plan's split the
 * inside's (the floor's own terrain, `T`), east of it the top's, made once over the top's own square of the map and painted at
 * its place in the world's picture; the fog sea in its drop fading in a dither into the dark from TOP.dark[0] tiles out of its
 * middle to TOP.dark[1], so that where the two meet (TOP.own tiles out) both are the dark, and never seen together.
 */
export function towerPainter(P: TowerPlan): (T: Terrain, x0: number, y0: number, w: number, h: number) => TerrainPiece {
  let top: { T: Terrain; dx: number; dy: number } | null = null;
  const topOf = (T: Terrain): { T: Terrain; dx: number; dy: number } => {
    if (top) return top;
    const R = TOP.own;
    const ox = Math.floor(P.top.cx) - R;
    const oy = Math.floor(P.top.cy) - R;
    const n = 2 * R + 1;
    const tiles = new Uint8Array(n * n).fill(T_WALL);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (Math.hypot(x + ox + 0.5 - P.top.cx, y + oy + 0.5 - P.top.cy) < P.top.r) tiles[y * n + x] = T_FLOOR;
    const f = T.floor;
    const sub: Floor = { ...f, w: n, h: n, tiles, cut: new Uint8Array(n * n), variant: new Uint8Array(n * n), rooms: [], start: { x: P.top.arrive.x - ox, y: P.top.arrive.y - oy }, packs: [], props: [] };
    const [dx, dy] = pictureOf(ox, oy);
    top = { T: towerTopTerrain(sub, { centre: [P.top.cx - ox, P.top.cy - oy] }), dx, dy };
    return top;
  };
  const deep = QT_DEEP;
  return (T, x0, y0, w, h) => {
    const sideOf = (px: number, py: number): boolean => worldOf(px, py)[0] >= P.split;
    const corners = [sideOf(x0, y0), sideOf(x0 + w - 1, y0), sideOf(x0, y0 + h - 1), sideOf(x0 + w - 1, y0 + h - 1)];
    if (corners.every((c) => !c)) return paintQuietTower(T, x0, y0, w, h);
    const t = topOf(T);
    const p = paintQuietTower(t.T, x0 - t.dx, y0 - t.dy, w, h);
    p.x0 = x0;
    p.y0 = y0;
    // (the fog sea fading into the dark far from the top's middle)
    const [d0, d1] = TOP.dark;
    for (let r = 0; r < h; r++) {
      for (let c = 0; c < w; c++) {
        const i = r * w + c;
        if (p.kind[i] !== TK.Drop) continue;
        const [wx, wy] = worldOf(x0 + c, y0 + r);
        const k = Math.max(0, Math.min(1, (Math.hypot(wx - P.top.cx, wy - P.top.cy) - d0) / (d1 - d0)));
        if (k <= 0) continue;
        const b = bayer(x0 + c, y0 + r);
        const half = b >= k && b < Math.min(1, k * 2);
        if (b >= k && !half) continue;
        const m = half ? 0.5 : 1;
        p.rgba[i * 4] = Math.round(p.rgba[i * 4] + (deep[0] - p.rgba[i * 4]) * m);
        p.rgba[i * 4 + 1] = Math.round(p.rgba[i * 4 + 1] + (deep[1] - p.rgba[i * 4 + 1]) * m);
        p.rgba[i * 4 + 2] = Math.round(p.rgba[i * 4 + 2] + (deep[2] - p.rgba[i * 4 + 2]) * m);
      }
    }
    if (corners.every((c) => c)) return p;
    const q = paintQuietTower(T, x0, y0, w, h);
    for (let r = 0; r < h; r++) {
      for (let c = 0; c < w; c++) {
        if (!sideOf(x0 + c, y0 + r)) continue;
        const i = r * w + c;
        q.kind[i] = p.kind[i];
        for (let k = 0; k < 4; k++) q.rgba[i * 4 + k] = p.rgba[i * 4 + k];
      }
    }
    return q;
  };
}
