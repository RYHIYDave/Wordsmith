// A PLACE MADE SOLID, UNDER ONE LIGHT. This file knows no place: a floor's own map (layout.json) becomes walls and ground one can walk
// round, things are stood on it (`add`), and every dot of the picture is found by following the eye's line till it meets one (`look`).
//   THE LIGHT comes from the upper left, outside. What it passes is a mask on the floor's own plane (openings.ts, `light`): a dot is lit if,
//     followed down the light's way, it lands in an open piece of the mask, and nothing solid stands between it and the light. So every bar,
//     branch, pillar and wall throws a sharp shadow, and none of them is drawn.
//   OR A PLACE LIT FROM WITHIN (`source`): great lights that hang in it, one to a room; then no mask and no parallel light: a dot is lit by the nearest
//     one it can see, in bands that weaken with distance, and every shadow runs away from it.
//   THE AIR in the light is seen: how much of it lies on the eye's line, in two flat steps.
//   THE NUMBERS: a dot is one byte: its stuff and warmth x 9 + its tone + 1; 0 is nothing (what lies beyond is seen there). tones.png holds
//     the colours, one row for the night and one for the day.
//   A PLACE gives its stuffs (`colours`), how its floor and walls are worked (`Skin`), and its things (king_tomb.ts is the model of one).
//   FIRE FROM BELOW (`under`; none in a place that lays none): a hole in the floor, barred or not, and a fire under it. A dot above is lit by it
//     if the line from the dot down to the fire goes through an open piece of the hole and nothing stands in its way: so the bars' shadows
//     climb the walls, wider as they rise. It lies in a stuff's third row, a lamp's light then in its second: the colours alone can put it out.
//   Units: a tile is 1; a height of 1 is ZPX dots. A dot (sx, sy) is what is at ((x - y) * 32, (x + y) * 16 - z * ZPX).
import { h2, noise } from './shapes';
import type { F3 } from './shapes';

export const ZPX = 39.2;
export const K = ZPX / 32; // x and y gained for each unit of height along the eye's line
/** The light's way over the floor for each unit it falls: to the lower right. */
export let AX = 1.25, AY = -0.52;
export let LX = 0, LY = 0, LZ = 1; // toward it
/** Where the eye's line begins and the foot of everything; how high walls and the light's own way are asked after. */
export let TOP = 5.3, FOOT = -5.2;
let HIGH = 4.7, CEIL = 4.9;
/** The light of a place, before anything else is said of it: its way over the floor for each unit it falls; how high the place goes, how deep
 *  (`high`: nothing of a wall stands above that). */
export function setLight(ax = 1.25, ay = -0.52, top = 5.3, foot = -5.2, high = top === 5.3 ? 4.7 : top - 0.6): void {
  AX = ax; AY = ay; HOME = [ax, ay]; TOP = top; FOOT = foot;
  HIGH = high; CEIL = top === 5.3 ? 4.9 : top - 0.4;
  const l = Math.hypot(AX, AY, 1), b = Math.hypot(K + AX, K + AY);
  LX = -AX / l; LY = -AY / l; LZ = 1 / l;
  BX = -(K + AY) / b; BY = (K + AX) / b;
}
let HOME: [number, number] = [1.25, -0.52];
/** (the light turned for one dot: its way is this part's own) */
function turnLight(px: number, py: number): void {
  const [ax, ay] = skin.aim!(px, py) ?? HOME;
  if (ax === AX && ay === AY) return;
  AX = ax; AY = ay;
  const l = Math.hypot(AX, AY, 1);
  LX = -AX / l; LY = -AY / l; LZ = 1 / l;
}
/** The common light, but a place higher than most: up to where anything of it stands; and how far down its foot goes. */
export const roof = (top: number, foot = -5.2, high?: number): void => setLight(1.25, -0.52, top, foot, high);
/** How high a level of raised ground stands (the game's own: floor_map.gd LEDGE_H, 24 dots). */
export const RAISE = 24 / ZPX;
const NN = Math.sqrt(2 * K * K + 1), EX = -K / NN, EY = -K / NN, EZ = -1 / NN;
const mx = Math.max, mn = Math.min, ab = Math.abs;
let BX = 0, BY = 0; // (across the shafts in the air)
/** The light's way where it is asked for just now: the place's own, or, in a room whose windows are in its other far wall (Skin.turned), mirrored. */
let WX = 0, WY = 0, WLX = 0, WLY = 0, TURN = false;
function turnTo(x: number, y: number): void {
  TURN = !!skin?.turned?.(x, y);
  if (TURN) (WX = AY), (WY = AX), (WLX = LY), (WLY = LX); else (WX = AX), (WY = AY), (WLX = LX), (WLY = LY);
}
setLight();

// --- the colours ---
export type RGB = [number, number, number];
/** A stuff: nine tones, dark to light; `warm`: it has two more rows for a torch's light on it; `glow`: two more for the place's second light (`vein`); `steady`: it burns: no cloud dims it. */
/** `sun`: what the great light falls on lies in that stuff's own row, not in one of its own (Skin.gold: the third): one row of light for many stuffs. */
export type Stuff = { tones: RGB[]; warm?: boolean; glow?: boolean; steady?: boolean; sun?: number };
let ROW: number[][] = [];
export let NIGHT: RGB[] = [];
export let DAY: RGB[] = [];
/** An open place: the same dots while a cloud is before the light (what was lit falls back, a torch's warmth stays), by night and by day. */
export let CLOUD: RGB[] = [], CLOUD_DAY: RGB[] = [];
/** The place's colours: its stuffs, a torch's own ramp, and what the day makes of a tone. */
/** (`cloud`: how a stuff's tones fall while a cloud is before the light, in place of the common rule, which draws the lit ones together into one.) */
/** (`below`: a fire under the place, its ramp and how much of each light is laid over a stuff's three rows; `second`: the second light's ramp) */
export function colours(stuffs: Stuff[], torch: RGB[], day: (c: RGB, tone: number, stuff: number) => RGB, more: { below?: { ramp: RGB[]; mix: number[] }; second?: RGB[]; secondMix?: number[]; cloud?: { low: number; from: number; step: number } } = {}): void {
  ROW = []; NIGHT = [[0, 0, 0]]; DAY = [[0, 0, 0]]; CLOUD = [[0, 0, 0]]; CLOUD_DAY = [[0, 0, 0]];
  const below = more.below, second = more.second ?? torch;
  stuffs.forEach((s, m) => {
    ROW[m] = [];
    for (let w = 0; w < 5; w++) {
      if (w && (!(w > 2 ? s.glow : s.warm) || (w === 2 && s.sun !== undefined))) { ROW[m][w] = ROW[m][0]; continue; }
      ROW[m][w] = NIGHT.length;
      const k = w > 2 ? (more.secondMix ?? [0.42, 0.84])[w - 3] : (below?.mix ?? [0, 0.3, 0.76])[w], T = w > 2 ? second : w === 2 && below ? below.ramp : torch, base = s.tones[4], g = (base[0] + base[1] + base[2]) / 330;
      const mix = (c: RGB, i: number): RGB => [0, 1, 2].map((q) => Math.round(mn(255, c[q] * (1 - k) + T[i][q] * (0.75 + 0.25 * g) * k))) as RGB;
      s.tones.forEach((c, i) => { NIGHT.push(mix(c, i)); DAY.push(mix(day(c, i, m), i)); });
      const keep = s.warm ? [0.26, 0.5, 0.8, 0.5, 0.8][w] : 0.26, at = ROW[m][w];
      for (const [from, to] of [[NIGHT, CLOUD], [DAY, CLOUD_DAY]]) s.tones.forEach((_, i) => {
        // (`cloud`: darker as a whole, each tone still a step from the next, so that a floor under it keeps its stones; the torch's rows as ever)
        const q = w ? undefined : more.cloud, t = s.steady ? i : q ? (i < 4 ? i * q.low : q.from + (i - 4) * q.step) : i < 4 ? i : 4 + (i - 4) * keep, a = Math.floor(t), b = mn(8, a + 1);
        to.push([0, 1, 2].map((q) => Math.round(from[at + a][q] * (1 - t + a) + from[at + b][q] * (t - a))) as RGB);
      });
    }
  });
  stuffs.forEach((s, m) => { if (s.sun !== undefined) ROW[m][2] = ROW[s.sun][0]; });
  if (NIGHT.length > 256) throw new Error(`too many colours: ${NIGHT.length}`);
}
/** Every stuff's three rows: where each begins. */
export const rowsNow = (): number[][] => ROW;
export const rowOf = (m: number, w = 0): number => ROW[m][w];

// --- the place ---
export type Layout = { w: number; h: number; tiles: number[]; cut: number[]; height: number[]; stair: number[]; walk: number[]; doors: any[]; rooms: any[]; props: any[]; stairs: any[]; ways: any };
/** What a skin says of a dot: its stuff, how much lighter or darker its own working makes it, how it shines; `water`: under water (1 its edge); `mirror`: polished, how
 *  much of what stands over it is seen in it, upside down in its own colours (0 to 1); `glow`: it burns by itself, at this tone, whatever falls on it;
 *  `fire`: so much of a fire from below falls on it whatever the lines say; `cx`, `cy`: the middle of the floor's own piece it is of: a lamp's pool
 *  then goes piece by piece, in two flat steps; `row`: what burns by itself lies in this row of its stuff (4: the second light's strong one); `through`: a lamp behind it shines through it so much (a tent's cloth). */
export const S = { m: 0, v: 0, gloss: 0, water: 9, lit: -1, mirror: 0, glow: -1, fire: 0, cx: NaN, cy: NaN, wet: 0, through: 0, row: 0, pane: 0 };
/** (S.wet: how much of a vein's light lies on it as a long broken gleam, 0 to 1) */
export type Skin = {
  water: number; mist: number;
  floor: (x: number, y: number, i: number, j: number) => void;
  /** A wall, the ground's foot, or anything of a stuff in `worked`: `u` along it (NaN where it is not flat). */
  stone: (x: number, y: number, z: number, u: number, nx: number, ny: number, nz: number, what: number) => void;
  worked: number[];
  other: (m: number, x: number, y: number, z: number, nz: number) => void;
  /** (no dither where two tones meet: an edge, and a smaller file) */
  crisp?: boolean;
  /** Each thing's own shape is asked from further off: no square shade round a round thing on open ground. */
  fine?: boolean;
  /** AN HOUR OF ITS OWN for a part of the place: the light's way there over the floor for each unit it falls (null: the place's). */
  aim?: (x: number, y: number) => [number, number] | null;
  /** Still, deep water: what is mirrored (`S.mirror`) is seen in it where it is darker than the water too. */
  deepMirror?: boolean;
  /** The warmth of a lamp ends in an even line; else its edge is torn. */
  fineRim?: boolean;
  /** No pale line up a wall where one of its tiles meets the next. */
  seamless?: boolean;
  /** What of a near wall is below the floor, and a near wall with no floor close enough behind it to hide anybody, lie in the ground's picture,
   *  so that what stands stays small. */
  footLies?: boolean;
  /** RAW ROCK in place of dressed stone: how far wall tile (i, j) is broken back at a place (0 to 0.6), `top` how far its head is; below 0: a wall as built. */
  rough?: (i: number, j: number, x: number, y: number, z: number, top: boolean) => number;
  /** CANALS: the map's water (its tiles of kind 3) lies this far below the floor, between quays; 0 or none: such tiles are nothing. */
  canal?: number;
  /** How high a wall is that has no floor nearer behind it than `k` tiles (1 to 7), in place of 3.1 at 5 and 3.9 at 6; 0: as ever (`begin`'s own `high` says it for every wall). */
  high?: (k: number, i: number, j: number) => number;
  /** Hardly a dot of dither between two tones: every step an edge. */
  clean?: boolean;
  /** Where the floor is so polished that whoever walks there is seen in it (godot). */
  mirrors?: (x: number, y: number) => boolean;
  /** Polished stone gives back only what is at least this bright (a tone; all of it if not told): no loose lines of dim things on the floor. */
  mirrorFrom?: number;
  /** ONE FAR LAMP: what its light falls on lies in a stuff's third row (as `below` colours it), a torch's warmth in its second alone: the colours by themselves can put it out. */
  gold?: boolean;
  /** The second light falls in one row only: its strong one is kept for what burns by itself (S.row 4). */
  oneGlow?: boolean;
  /** How a lamp's pool goes stone by stone (S.cx), if not in the common two steps: [from this much warmth on, so much], the strongest first. */
  pool?: [number, number][];
  /** A fire's light on the floor in flat rings round it, by the dot and not stone by stone (so no pool is torn along whole blocks): [from this much warmth on, so much], the
   *  strongest first; their edge hardly uneven, the last one a soft end. Only where a skin says so. */
  rings?: [number, number][];
  /** (where on the floor they do, if not everywhere) */
  ringsIn?: (x: number, y: number) => boolean;
  /** Rings on the water. */
  ripple: (x: number, y: number) => number;
  /** An open place: the light falls everywhere nothing stands in its way (no openings, no shafts in the air); the sky's tone in its water. */
  sky?: (x: number, y: number, rip: number) => number;
  /** The shape of a wall's head at tile c (p: how far outside the wall's side; h: its height); flat if not told. */
  head?: (c: number, x: number, y: number, z: number, p: number, h: number) => number;
  /** How the foot of it all is lost below (k: 0 at the ground, 1 at FOOT): a tone of the mist, -1 nothing there, 9 as it is. */
  foot?: (k: number, x: number, y: number, z: number, nx: number, lit?: boolean) => number;
  /** THE GROUND'S LIGHT TOLD BY THE PLACE: how much of the great light lies on a spot of the ground (0 to 1), whatever the walls' own shapes say; what stands on the ground still throws its
   *  shadow there. `add`: so many tones lighter in it, `shade`: so many outside it (a stuff of its own must fit), in place of the common way. */
  ground?: { at: (x: number, y: number) => number; add: number; shade: number };
  /** How far the rock under the ground's edge stands out past it, so deep down (0 to 1.1 tiles; none in a place that does not say). */
  crag?: (x: number, y: number, z: number) => number;
  /** Or a fire burns under the place: how much of it falls on that foot, `k` 0 at the floor to 1 (instead of going down into a mist). */
  footFire?: (k: number, x: number, y: number) => number;
  /** Where the air in the light is seen (a place whose light comes in by windows: only within its walls). */
  air?: (x: number, y: number) => boolean;
  /** How finely the air is asked after along the eye's line (0.09 if not told): finer where a shaft lies nearly along it. */
  airStep?: number;
  /** How high up the air is asked after (4.6 if not told), and its flat steps in place of the common two: [so much of it on the eye's line, so many tones], the thickest first. */
  airTop?: number; airSteps?: [number, number][];
  /** The shafts in one flat step, not two. */
  airOne?: boolean;
  /** Where its light may fall at all (not on what is outside such a place, nor on the heads of walls cut off for the eye). */
  within?: (x: number, y: number, z: number) => boolean;
  /** Where a near wall over the deep has come down, a level kerb is left, not stumps. */
  kerb?: boolean;
  /** A house of many rooms, each with its windows in one of its two far walls: whether the light comes in by the wall along x there (its way over the
   *  floor is then the common one with x and y changed about). */
  turned?: (x: number, y: number) => boolean;
  /** What the great light falls on lies in this row of its stuff (0 to 2; the lamps then in row 1 alone), and is lit so strongly (1 if not told): so that godot
   *  knows it from all else, and may lay something moving in it (rain on the panes). */
  litRow?: number; litBy?: number;
  /** Where its floor is cut away, whatever the tiles say (a round place on a square map): nothing of it is drawn there, what lies under it shows. */
  hole?: (x: number, y: number) => boolean;
  /** How a stairwell goes down into the dark (its tone so far, how deep, how flat); the tomb's way if not told. */
  well?: (v: number, z: number, nz: number) => number;
  /** THE GROUND'S OWN SUN (scale/CUT_WALLS.md, "Shade on the ground"): on what is walked on, and on what stands on it, a shade needs a thrower one sees. Land throws
   *  `land` as far as the light's own way would, and only what stands higher than `from` over it; things that stand on the ground `things` as far; what
   *  stands up on the cliffs or down in the pit throws none there. `within`: where it falls at all. Faces and tops of the land keep the long light. */
  low?: { land: number; things: number; from: number; within: (x: number, y: number) => boolean; /** (the way of the ground's own light over it, for each unit it falls, where that is not the place's) */ way?: (x: number, y: number) => [number, number]; /** (what is as great as a wall is lit as the walls are) */ small?: boolean; /** (how flat the land must lie to be ground: 0.7) */ steep?: number };
  /** No hollow's shade on the flat ground round whatever stands on it (else each small thing on bright sand has a square of dusk about it). */
  openGround?: boolean;
  /** A place whose light does not come from one side everywhere (a canyon: at each bend the other wall burns): its way at a spot, as `setLight`'s first two. */
  way?: (x: number, y: number) => [number, number];
  /** How much light a lit wall throws back onto a spot (0 to 2; a stuff's warm rows), whatever stands between. */
  thrown?: (x: number, y: number, z: number, nx: number, ny: number, nz: number) => number;
  /** A PLACE THAT TELLS ITS OWN LIGHT (a sea of lit cloud under it, no sun): what a dot gets, as [so much that hollows take away, so much on top of it], in place of the night's own
   *  and the one light. `free(dx, dy, dz, far, things)`: whether nothing stands in that direction for so many tiles (`things` true: only what stands on the ground is asked). */
  light?: (x: number, y: number, z: number, nx: number, ny: number, nz: number, flat: boolean, what: number, free: (dx: number, dy: number, dz: number, far: number, things?: boolean) => boolean) => [number, number];
  /** LAND in place of walls (a place out of doors: solid/land.ts): how far it is from a point, above the floor or below it; its dots are
   *  worked by `stone` (what 4: it sets its own stuff), are all of the ground's picture, and so must hide nobody. */
  land?: F3;
  /** Whether there is any land on tile (i, j): the blocks of the picture that are baked. */
  landAt?: (i: number, j: number) => boolean;
  /** A PLACE WITHOUT WALLS (the fen): how high its ground is anywhere, in place of the map's tiles: ragged, sloping, going down under the water. */
  terrain?: (x: number, y: number) => number;
  /** (`terrain`) what lies lower than this is nothing at all (-4 if not told); `whole`: it goes down to where its ground lies and is lit there as anywhere, no mist takes its foot; and how a place of the
   *  game really lies, where its ground is built higher or lower than the game has it (the light under what moves: `floorAt`). */
  nothing?: number; whole?: boolean; spot?: (x: number, y: number) => [number, number, number];
  /** WATER ONE SEES INTO: how high it stands, and the number of a dot of it: what lies under it there (its stuff, its tone, how deep; null: nothing
   *  near), what stands mirrored in it (a tone, -1 nothing), whether a shadow lies on it. 0: the open water, which Godot paints itself. */
  sea?: { z: number; dot: (x: number, y: number, under: { m: number; tone: number; deep: number } | null, mirror: number, shade: boolean, sx: number, sy: number) => number };
  /** PAINTED GLASS: of a dot the great light falls on, what it came through there: the number its row of colours begins at (`rowOf`), 0 for clear light, below 0 where it is
   *  stopped after all (a lead, a mullion); how many tones lighter or darker that piece of glass is is laid in `S.pane`. */
  stain?: (x: number, y: number, z: number) => number;
  /** OPEN TO THE SKY: a court or a walk in a place whose rooms else are lit by their windows alone: there the light falls wherever nothing stands in its way. */
  court?: (x: number, y: number) => boolean;
  /** The shade of a court's great walls told by itself, their teeth straight and even (null: as everywhere): 0 in it, else how far up the light's way only what stands on the ground is asked. */
  roofless?: (x: number, y: number, z: number) => number | null;
  /** The air in the light is so warm: a dot seen through this much of it lies in its stuff's second row (nothing if not told). */
  airWarm?: number;
  /** How much a dot takes of a light that moves (0 to 2: its stuff's own row, `warm`), in place of the torches' warmth. */
  takes?: (x: number, y: number, z: number, nx: number, ny: number, nz: number, m: number) => number;
  /** A LIGHT A PLACE WORKS OUT ITSELF, in the second light's rows (0 to 3; the stronger of it and the veins counts). `free(X, Y, Z)`: whether nothing stands on the way there. */
  shine?: (x: number, y: number, z: number, nx: number, ny: number, nz: number, free: (X: number, Y: number, Z: number) => boolean) => number;
};
let skin: Skin;
/** (`tag`: a mark Godot is told of; `ghost`: not seen, only its shadow) */
export type Obj = { f: F3; m: number | F3; x0: number; y0: number; x1: number; y1: number; z0: number; z1: number; stand: boolean; d: number; id: number; lampSafe: boolean; tag: number; ghost: boolean; clear: boolean; hangs?: boolean; v?: F3; thin?: boolean; slice?: (x: number, y: number) => number; paint?: Paint };
/** How a thing is worked where its stuff alone does not say it: sets S as a skin does. */
export type Paint = (x: number, y: number, z: number, nx: number, ny: number, nz: number) => void;
type Carve = { f: F3; x0: number; y0: number; x1: number; y1: number; light: boolean };
/** What a light may be besides a torch: `fall` how slowly it grows weaker (a torch 1.1); `dark`: no flame is drawn for it; `hot`: it lies in a fire's own rows of colour (`under`); `cold`: light with no warmth in it;
 *  `fall` below 0: A POOL WITH A HARD EDGE, `r` round on the floor, flat rings of light in it and nothing past its rim; `sort`: what godot draws there (0 a flame). */
export type LampSort = { /** (a pool, `fall` below 0, whose bright middle is round, not five-cornered) */ round?: boolean; fall?: number; dark?: boolean; hot?: boolean; cold?: boolean; sort?: number; /** Where it lights at all (a room beside it that keeps its own light). */ where?: (x: number, y: number) => boolean };
export type Lamp = { x: number; y: number; z: number; r: number; k: number } & LampSort;
/** A fire under a hole in the floor: the hole, whether a place in it is open, where the fire is, how strong, how far it reaches. */
export type Under = { x0: number; y0: number; x1: number; y1: number; f: (x: number, y: number) => boolean; at: [number, number, number]; k: number; r: number; spill?: number };
/** A crack in the floor that gives light, from one place to another: `wide` at each end, `r` how far it reaches, `k` how strong;
 *  `fall`: how slowly it grows weaker (0.95; a row of lights along a wall 3 to 6). */
export type Vein = { ax: number; ay: number; bx: number; by: number; wa: number; wb: number; r: number; k: number; z: number; fall?: number };
/** A great light that hangs in the place: where, how far it reaches, how strong it is. */
export type Source = { x: number; y: number; z: number; r: number; k: number };
export type Opening = { x0: number; y0: number; x1: number; y1: number; f: (x: number, y: number) => boolean; hull: (x: number, y: number) => boolean;
  /** A window's own line on a wall (face, p): its light begins there, nothing behind that wall is asked of; the least of its patch's height is on the floor. */
  from?: ['x' | 'y', number];
  /** AN OPENING IN A WALL (openings.ts `gate`): how far along the light's way it is from a place: the light is followed no further, below 0 it does not fall there. */
  to?: (x: number, y: number, z: number) => number;
  /** The air in its light is one body as wide as the opening, not cut into blades. */
  whole?: boolean;
  /** Its air is its own where its bars stand too (else such a place is asked of the first opening of all). */
  own?: boolean;
  /** Whether the air at (x, y, z) is in its light, seen before something at (px, py): asked only where the mask says so (all of it is if not told). */
  air?: (x: number, y: number, z: number, px: number, py: number) => boolean };

export let W = 0, H = 0;
let CANAL = 0, rowsToo = false;
let kind: Uint8Array, cut: Uint8Array, raised: Int8Array, uneven: Uint8Array, stair: Uint8Array;
/** Whether some of its ground is sunk below 0 (then each tile is asked for its own height; a stair stands on the height it is told). */
let levels = false;
let sources: Source[] = [], nearest: Int16Array = new Int16Array(0);
let wh: Float32Array, tall: Uint8Array, alone: Uint8Array;
let well: { x0: number; y0: number; x1: number; y1: number; down: 'x' | 'y'; deep: number } | null = null;
let objs: Obj[] = [], carves: Carve[] = [], lamps: Lamp[] = [], openings: Opening[] = [], unders: Under[] = [];
let veins: Vein[] = [], vcells: Vein[][] = [];
let cells: Obj[][] = [], ccells: Carve[][] = [], lcells: Lamp[][] = [], ucells: Under[][] = [];
const NONE: Obj[] = [], NOC: Carve[] = [], NOL: Lamp[] = [], NOU: Under[] = [], NOV: Vein[] = [];

export const kindAt = (i: number, j: number): number => (i < 0 || j < 0 || i >= W || j >= H ? 0 : kind[j * W + i]);
export const isFloor = (i: number, j: number): boolean => kindAt(i, j) === 1;
/** Floor, or the water of a canal. */
export const isOpen = (i: number, j: number): boolean => { const k = kindAt(i, j); return k === 1 || k === 4; };
export const cutAt = (i: number, j: number): number => (i < 0 || j < 0 || i >= W || j >= H ? 0 : cut[j * W + i]);
export const raisedAt = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < W && j < H && raised[j * W + i] > 0;
/** Whether the floor is one height round a tile. */
export const isEven = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < W && j < H && !uneven[j * W + i];
export const wallHeight = (i: number, j: number): number => wh[j * W + i];
/** A wall tile made so high (0: none there), whatever it was laid as; `high`: it hides nobody, and lies in the ground's picture. */
export const setWall = (i: number, j: number, h: number, high = true): void => { const c = j * W + i; wh[c] = h; tall[c] = h && high ? 1 : 0; };
export const isTall = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < W && j < H && tall[j * W + i] === 1;

/** The map laid out: `low` as high as a wall stands that he may be behind, `fallen(i, j, along, line)` how high it is where it has nothing but the deep before it;
 *  `high(k, i, j)`: a place that says itself how high each wall is (k: how many tiles behind it the next floor is, 1 to 12), and, as a second value, whether nobody can stand behind it. */
export function begin(L: Layout, sk: Skin, low = 2, fallen: (i: number, j: number, along: number, line: number) => number = () => low, high?: (k: number, i: number, j: number) => number | [number, boolean]): void {
  skin = sk;
  // (twelve tiles more past its far edges, so that what stands there has room for its foot)
  W = L.w + 12; H = L.h + 12;
  const wide = (a: number[] | null): Uint8Array => { const o = new Uint8Array(W * H); if (a) for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) o[j * W + i] = a[j * L.w + i]; return o; };
  kind = wide(L.tiles); CANAL = sk.canal ?? 0;
  if (CANAL) for (let c = 0; c < kind.length; c++) if (kind[c] === 3) kind[c] = 4;
  cut = wide(L.cut); stair = wide(L.stair);
  raised = new Int8Array(wide(L.height)); // (levels: above 0 raised, below 0 sunk)
  levels = raised.some((h) => h < 0);
  uneven = new Uint8Array(W * H);
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (raised[(j + b) * W + i + a] || stair[(j + b) * W + i + a]) uneven[j * W + i] = 1;
  wh = new Float32Array(W * H); tall = new Uint8Array(W * H); alone = new Uint8Array(W * H);
  objs = []; thins = false; carves = []; lamps = []; openings = []; unders = []; sources = []; veins = []; rowsToo = false;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const c = j * W + i;
    if (kind[c] !== 2 && !cut[c]) continue;
    let k = 1;
    for (; k <= (high ? 12 : 6); k++) if (isFloor(i - k, j - k) || isFloor(i - k, j - k + 1) || isFloor(i - k + 1, j - k)) break;
    const own = high?.(k, i, j);
    if (Array.isArray(own)) { wh[c] = own[0]; tall[c] = own[1] ? 1 : 0; continue; }
    const h = own ?? ((sk.high && sk.high(k, i, j)) || (k >= 6 ? 3.9 : k >= 5 ? 3.1 : low));
    tall[c] = h > low ? 1 : 0;
    alone[c] = sk.footLies && k >= 4 ? 1 : 0;
    wh[c] = h > low && !high ? h + (Math.floor(noise(i * 0.55, j * 0.55, 5) * 3) - 1) * 0.42 : h;
    if (h <= low && (isFloor(i - 1, j) || isFloor(i, j - 1))) {
      let open = true;
      for (let q = 1; q <= 7 && open; q++) for (let s = -2; s <= 2; s++) if (kindAt(i + q + (s > 0 ? s : 0), j + q + (s < 0 ? -s : 0)) || (isFloor(i - 1, j) && kindAt(i + q, j)) || (isFloor(i, j - 1) && kindAt(i, j + q))) { open = false; break; }
      if (open) wh[c] = fallen(i, j, isFloor(i - 1, j) ? j : i, isFloor(i - 1, j) ? i : j + 1000);
    }
  }
}
/** Every straight run of tall wall, seen from its room: face 'y' looks to the lower left (its line y = p, along x), 'x' to the lower right. */
export function faces(f: (face: 'x' | 'y', p: number, a: number, b: number) => void): void {
  const run = (i: number, j: number, face: 'x' | 'y'): boolean => i >= 0 && j >= 0 && i < W && j < H && tall[j * W + i] === 1 && kind[j * W + i] === 2 && !cut[j * W + i] && (face === 'y' ? isOpen(i, j + 1) : isOpen(i + 1, j));
  for (const face of ['x', 'y'] as const) for (let o = 0; o < (face === 'y' ? H : W); o++) for (let q = 0; q < (face === 'y' ? W : H); q++) {
    const is = (n: number): boolean => (face === 'y' ? run(n, o, 'y') : run(o, n, 'x'));
    if (!is(q)) continue;
    let e = q;
    while (is(e)) e++;
    f(face, o + 1, q, e);
    q = e;
  }
}
/** A shape told (u along a wall, w out of it, z up) put on the face at `p`; and its box. */
export const onFace = (face: 'x' | 'y', p: number) => (f: F3): F3 => (face === 'y' ? (x, y, z) => f(x, y - p, z) : (x, y, z) => f(y, x - p, z));
export const faceBox = (face: 'x' | 'y', p: number, u0: number, w0: number, z0: number, u1: number, w1: number, z1: number): number[] =>
  face === 'y' ? [u0, p + w0, z0, u1, p + w1, z1] : [p + w0, u0, z0, p + w1, u1, z1];

/** A thing stood in the place (`tag`: a mark Godot is told of its piece; `id`: a wall's tile + 1, whose piece it then is part of): its shape, its stuff, the box it is in. `stand`: he can be behind it (it is a piece of its own, sorted by d);
 *  otherwise it is of the ground's picture. `lampSafe`: a torch's light goes past it (what holds the torch). `ghost`: not seen, but it throws its
 *  shadow (the eye sees the one that moves, drawn over it). `clear`: glass, the light goes through it. `v`: how much lighter or darker it is at a place, by its own working.
 *  `slice`: a thing longer than a tile that he can walk behind: which slice a place is of (0, 1, ...): each is a piece of its own, sorted one deeper than the last.
 *  `thin`: CLOTH THE LIGHT COMES THROUGH: lit from behind it glows, what stands behind it is a sharp shadow on it, and under it on the ground lies half the light. */
export function add(o: { f: F3; m: Obj['m']; box: number[]; stand?: boolean; d?: number; lampSafe?: boolean; tag?: number; id?: number; ghost?: boolean; clear?: boolean; v?: F3; thin?: boolean; slice?: Obj['slice']; paint?: Paint }): Obj {
  const [x0, y0, z0, x1, y1, z1] = o.box;
  const q: Obj = { f: o.f, m: o.m, x0, y0, z0, x1, y1, z1, stand: !!o.stand, d: o.d ?? (x0 + y0 + x1 + y1) / 2, id: o.id ?? objs.length + 1 + W * H, lampSafe: !!o.lampSafe, tag: o.tag ?? 0, ghost: !!o.ghost, clear: !!o.clear, v: o.v, thin: o.thin, slice: o.slice, paint: o.paint };
  if (o.thin) thins = true;
  objs.push(q);
  return q;
}
/** A fire under a hole in the floor. */
export const under = (u: Under): void => { unders.push(u); };
export const undersNow = (): Under[] => unders;
/** A hollow cut in the walls; `light`: only the light goes through it (a window's way through a wall: what is seen of the window is a thing that is
 *  `clear`). */
export const carve = (f: F3, b: number[], light = false): void => { carves.push({ f, x0: b[0], y0: b[1], x1: b[3], y1: b[4], light }); };
export const lamp = (x: number, y: number, z: number, r = 3.4, k = 1, sort: LampSort = {}): void => { lamps.push({ x, y, z, r, k, ...sort }); };
export const source = (x: number, y: number, z: number, r: number, k = 1): void => { sources.push({ x, y, z, r, k }); };
export const sourcesNow = (): Source[] => sources;
/** The land left out of a piece of the place, x0, y0, x1, y1, as high as (tools/stronghold_gates.ts: a cliff that ran through a gate's own doorway); null: all of it there. */
let gap: number[] | null = null;
export const landless = (b: number[] | null): void => { gap = b; };
export const vein = (v: Vein): void => { veins.push(v); if (v.fall !== undefined) rowsToo = true; };
export const veinList = (): Vein[] => veins;
/** The nearest vein to a place on the floor: [how far, how wide it is there, where: x, y, whose reach, how strong, how high]; far off: 9. */
const VN = [9, 0, 0, 0, 1, 0, 0, 0.95];
export function veinNear(x: number, y: number): number[] {
  VN[0] = 9;
  for (const v of vcells[Math.floor(y) * W + Math.floor(x)] ?? NOV) {
    const ux = v.bx - v.ax, uy = v.by - v.ay, t = mn(1, mx(0, ((x - v.ax) * ux + (y - v.ay) * uy) / (ux * ux + uy * uy + 1e-9))), qx = v.ax + ux * t, qy = v.ay + uy * t, d = Math.hypot(x - qx, y - qy);
    if (d < VN[0]) (VN[0] = d), (VN[1] = v.wa + (v.wb - v.wa) * t), (VN[2] = qx), (VN[3] = qy), (VN[4] = v.r), (VN[5] = v.k), (VN[6] = v.z), (VN[7] = v.fall ?? 0.95);
  }
  return VN;
}
export const lampList = (): Lamp[] => lamps;
export const open = (o: Opening): void => { openings.push(o); };
export const objsNow = (): Obj[] => objs;
export const openingsNow = (): Opening[] => openings;
export const shut = (x0: number, y0: number, x1: number, y1: number): void => { openings = openings.filter((h) => { const x = (h.x0 + h.x1) / 2, y = (h.y0 + h.y1) / 2; return x < x0 || x > x1 || y < y0 || y > y1; }); };

const over = (b: { x0: number; y0: number; x1: number; y1: number }, g: number, f: (c: number) => void): void => {
  for (let j = mx(0, Math.floor(b.y0 - g)); j <= mn(H - 1, Math.floor(b.y1 + g)); j++) for (let i = mx(0, Math.floor(b.x0 - g)); i <= mn(W - 1, Math.floor(b.x1 + g)); i++) f(j * W + i);
};
const MG = 32;
let mask: Uint8Array, owner: Uint16Array | null = null, mw = 0, mh = 0; // (1 open; 2 the air's shafts: within an opening's own edge, cut into blades)
let airs = false;
let way = 1e9; // (how far off the opening is that the last place asked after gets its light by, where one says so)
/** All stood and all openings known: the lists by tile, and the light's mask (32 to a tile). */
export function seal(): void {
  cells = Array.from({ length: W * H }, () => NONE); ccells = Array.from({ length: W * H }, () => NOC); lcells = Array.from({ length: W * H }, () => NOL); ucells = Array.from({ length: W * H }, () => NOU);
  for (const o of objs) over(o, 0.9, (c) => { if (cells[c] === NONE) cells[c] = []; cells[c].push(o); });
  for (const o of carves) over(o, 0.1, (c) => { if (ccells[c] === NOC) ccells[c] = []; ccells[c].push(o); });
  for (const l of lamps) over({ x0: l.x - l.r, y0: l.y - l.r, x1: l.x + l.r, y1: l.y + l.r }, 0, (c) => { if (lcells[c] === NOL) lcells[c] = []; lcells[c].push(l); });
  if (sources.length) {
    nearest = new Int16Array(W * H).fill(-1);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let b = 1; sources.forEach((q, n) => { const e = Math.hypot(i + 0.5 - q.x, j + 0.5 - q.y) / (q.r + 1.5); if (e < b) (b = e), (nearest[j * W + i] = n); }); }
  }
  for (const l of unders) over(l, l.r, (c) => { if (ucells[c] === NOU) ucells[c] = []; ucells[c].push(l); });
  vcells = Array.from({ length: W * H }, () => NOV);
  for (const v of veins) over({ x0: mn(v.ax, v.bx) - v.r, y0: mn(v.ay, v.by) - v.r, x1: mx(v.ax, v.bx) + v.r, y1: mx(v.ay, v.by) + v.r }, 0, (c) => { if (vcells[c] === NOV) vcells[c] = []; vcells[c].push(v); });
  idle = null;
  if (skin.terrain) {
    // (a wide place, most of it nothing: how many tiles off the nearest is that holds anything, so that a line goes over it in few steps)
    const q = new Uint8Array(W * H).fill(200);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let any = cells[j * W + i] !== NONE; for (let b = 0; b <= 1 && !any; b++) for (let a = 0; a <= 1; a++) if (skin.terrain(i + a, j + b) > (skin.nothing ?? -4)) any = true; if (any) q[j * W + i] = 0; }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) for (const [a, b] of [[-1, 0], [-1, -1], [0, -1], [1, -1]]) if (i + a >= 0 && i + a < W && j + b >= 0) q[j * W + i] = mn(q[j * W + i], q[(j + b) * W + i + a] + 1);
    for (let j = H - 1; j >= 0; j--) for (let i = W - 1; i >= 0; i--) for (const [a, b] of [[1, 0], [1, 1], [0, 1], [-1, 1]]) if (i + a >= 0 && i + a < W && j + b < H) q[j * W + i] = mn(q[j * W + i], q[(j + b) * W + i + a] + 1);
    idle = q;
  }
  if (skin.sky) return;
  airs = openings.some((h) => h.air);
  mw = W * MG; mh = H * MG; mask = new Uint8Array(mw * mh); owner = openings.some((h) => h.from || h.to) ? new Uint16Array(mw * mh) : null;
  for (const [n, h] of openings.entries()) for (let j = mx(0, Math.floor(h.y0 * MG)); j < mn(mh, h.y1 * MG); j++) for (let i = mx(0, Math.floor(h.x0 * MG)); i < mn(mw, h.x1 * MG); i++)
  {
    const x = (i + 0.5) / MG, y = (j + 0.5) / MG;
    if (!(mask[j * mw + i] & 1) && h.f(x, y)) { mask[j * mw + i] |= 1; if (owner) owner[j * mw + i] = n; }
    if (!(mask[j * mw + i] & 2) && h.hull(x, y) && (h.whole || blade(x, y, h))) { mask[j * mw + i] |= 2; if (h.own && owner && !(mask[j * mw + i] & 1)) owner[j * mw + i] = n; }
  }
}
/** The shaft in the air is cut into broad blades that run the way it falls on the screen, dark between them: straight edges, whatever stands there. */
function blade(x: number, y: number, o: Opening): boolean {
  turnTo((o.x0 + o.x1) / 2, (o.y0 + o.y1) / 2);
  const ax = TURN ? BY : BX, ay = TURN ? BX : BY, mid = (o.x0 + o.x1) / 2 * ax + (o.y0 + o.y1) / 2 * ay, r = (o.x1 - o.x0) / 3, c = (x * ax + y * ay - mid) / r; // (-1 to 1 across it)
  const s = h2(Math.round(o.x0 * 7), Math.round(o.y0 * 7), 77) * 0.12;
  return (c > -0.74 && c < -0.42 + s) || (c > -0.24 + s && c < 0.3) || (c > 0.44 && c < 0.62 + s);
}
const passes = (x: number, y: number, z: number): number => {
  if (skin.sky) return 1;
  const i = Math.floor((x + WX * z) * MG), j = Math.floor((y + WY * z) * MG), c = j * mw + i;
  if (i < 0 || j < 0 || i >= mw || j >= mh || !(mask[c] & 1)) return 0;
  way = 1e9;
  const to = owner && openings[owner[c]].to;
  if (to) { way = to(x, y, z); if (way < 0) return 0; }
  return 1;
};
const within = (x: number, y: number): number => { const i = Math.floor(x * MG), j = Math.floor(y * MG); return i < 0 || j < 0 || i >= mw || j >= mh ? 0 : mask[j * mw + i] >> 1; };
/** Things stood in the place for good after it has been sealed (one screen looked at: its doors, its chests). */
export function stood(L: Parameters<typeof add>[0][]): void { for (const q of L) { const o = add(q); over(o, 0.9, (c) => { if (cells[c] === NONE) cells[c] = []; cells[c].push(o); }); } }
/** The things `L` stood in the place only while `f` runs (a door's leaf at one of its steps); `only`: a dot that is none of theirs is nothing.
 *  `own`: nothing else of the place is asked, neither to hide them nor to shade them: two alike are then one picture, wherever they are. */
export function withThings<T>(L: Parameters<typeof add>[0][], f: () => T, own = false): T {
  const n = objs.length, put: number[] = [];
  only = new Set();
  for (const q of L) { const o = add(q); only.add(o.id); over(o, 0.9, (c) => { if (cells[c] === NONE) cells[c] = []; cells[c].push(o); put.push(c); }); }
  alone1 = own; comesGoes = true;
  const r = f();
  alone1 = false; comesGoes = false;
  for (const c of put.reverse()) cells[c].pop();
  objs.length = n; only = null;
  return r;
}
let only: Set<number> | null = null;
/** A stairwell open in the floor while `f` runs: steps of `deep` going down along x or y; a dot outside it is nothing. */
export function withWell<T>(q: NonNullable<typeof well>, f: () => T): T { well = q; const r = f(); well = null; return r; }

// --- the ground ---
/** How high the ground is at a place on tile c (steps where there is a stair: 1 rises toward -y, 2 toward -x). */
function groundOf(c: number, fx: number, fy: number): number {
  if (well) {
    const x = (c % W) + fx, y = Math.floor(c / W) + fy;
    if (x > well.x0 && x < well.x1 && y > well.y0 && y < well.y1) return -well.deep * (Math.floor(((well.down === 'x' ? x - well.x0 : y - well.y0) - 0.06) / 0.36) + 1);
  }
  const st = stair[c];
  if (st) return (levels ? RAISE * raised[c] : 0) + (RAISE * mn(4, Math.floor((1 - (st === 1 ? fy : fx)) * 4) + 1)) / 4 - RAISE / 8;
  return kind[c] === 4 ? -CANAL : raised[c] * RAISE;
}
export const groundAt = (x: number, y: number): number => { const i = Math.floor(x), j = Math.floor(y); return isFloor(i, j) ? groundOf(j * W + i, x - i, y - j) : 0; };

// --- how far the nearest thing is ---
let idle: Uint8Array | null = null;
let hit: Obj | null = null, hitTile = -1, hitWhat = 0; // 1 the ground and its foot, 2 a wall, 3 a thing, 4 land
let lampsAway = false, toLight = false, forLight = false;
/** Pieces that come and go (`tag` above 1) are not seen, though their shadows and their light stay: what stands behind them is asked for by itself. */
let comesGoes = false;
export function lookBehind(sx: number, sy: number): Dot { comesGoes = true; const o = look(sx, sy, false); comesGoes = false; return o; }
let part1 = 0; // (the ground's own sun asks after: 1 only the land and what is as great as it, 2 only the things that stand on the ground)
/** Whether a thing stands on the ground, and whether it is as great as a wall. */
const onGround = (o: Obj): boolean => o.z0 > -0.1 && o.z0 < 1.25, great = (o: Obj): boolean => o.z1 - o.z0 > 2.8 && (o.x1 - o.x0) * (o.y1 - o.y0) > 5;
/** Cloth the light comes through: whether the place has any; `past`: a line goes past it; how much of the light is left after it. */
let thins = false, past = false, left = 1;
/** (while the shade of touch is asked after, where a thing meets the ground: what `hangs` over it, a coat's flat hem, has none) */
let touching = false;
function part(i: number, j: number, x: number, y: number, wall: boolean): number {
  const c = cut[j * W + i], fx = x - i, fy = y - j;
  let d = mx(ab(fx - 0.5), ab(fy - 0.5)) - 0.5;
  if (c && (wall || kind[j * W + i] !== 1)) {
    const s = c === 1 || c === 5 ? fx + fy - 1 : c === 2 || c === 6 ? 1 - fx - fy : c === 4 || c === 8 ? fy - fx : fx - fy;
    d = mx(d, s * 0.7071);
  }
  return d;
}
function near(x: number, y: number, z: number, ground: boolean): number {
  const i = Math.floor(x), j = Math.floor(y);
  hit = null; hitWhat = 0;
  if (part1) return nearPart(i, j, x, y, z);
  if (skin.crag && z < 0 && (i < 2 || j < 2 || i >= W - 2 || j >= H - 2)) return cragAt(i, j, x, y, z, 0.9);
  if (i < 1 || j < 1 || i >= W - 1 || j >= H - 1) return 0.9;
  const here = j * W + i;
  if (alone1) {
    let e = 0.9;
    for (const o of cells[here]) {
      if (!only!.has(o.id) || (past && o.thin)) continue;
      const e0 = mx(o.x0 - x, x - o.x1, o.y0 - y, y - o.y1, o.z0 - z, z - o.z1);
      const e1 = e0 > 0.25 ? e0 : o.f(x, y, z);
      if (e1 < e) (e = e1), (hit = o), (hitWhat = 3);
    }
    return e;
  }
  if (idle && idle[here] > 2) return idle[here] - 1;
  let d = 0.9;
  const kh = skin.terrain ? 1 : kind[here] || cut[here] ? part(i, j, x, y, kind[here] !== 1) : 1;
  if (skin.terrain) {
    const e = z - skin.terrain(x, y);
    if (e < 1.6) { d = mn(d, e * 0.62); hitWhat = 1; hitTile = here; }
  } else if (kh <= 0) {
    d = mn(d, z - groundOf(here, x - i, y - j)); hitWhat = 1; hitTile = here;
    if (well && z < 0.4 && x > well.x0 - 1 && x < well.x1 + 1 && y > well.y0 - 1 && y < well.y1 + 1) {
      // (the well's own sides, and its next step up)
      const side = mx(z, -mx(well.x0 - x, x - well.x1, well.y0 - y, y - well.y1));
      if (x > well.x0 && x < well.x1 && y > well.y0 && y < well.y1) {
        const s = well.down === 'x' ? x - well.x0 : y - well.y0, n = Math.floor((s - 0.06) / 0.36), up = mx(z + well.deep * n, s - 0.06 - n * 0.36);
        d = mn(d, side, up);
      }
    }
    if (CANAL && kind[here] === 4 && z < 0.9) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      // (the quay beside it)
      const c = here + b * W + a;
      if (kind[c] === 4 || (!kind[c] && !cut[c])) continue;
      const e = mx(part(i + a, j + b, x, y, false), z);
      if (e < d) { d = e; hitTile = c; }
    }
    const L = levels;
    if (uneven[here] && z < RAISE + 0.9) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const c = here + b * W + a;
      if (L ? kind[c] !== 1 : !raised[c] && !stair[c]) continue;
      if (stair[c]) {
        const z0 = L ? raised[c] * RAISE : 0;
        // (its steps, each a box)
        for (let q = 0; q < 4; q++) {
          const u = stair[c] === 1 ? y - j - b : x - i - a, v = stair[c] === 1 ? x - i - a : y - j - b;
          const e = mx(ab(v - 0.5) - 0.5, ab(u - (3.5 - q) / 4) - 0.125, z - z0 - (RAISE * (q + 1)) / 4 + RAISE / 8);
          if (e < d) { d = e; hitTile = c; }
        }
        continue;
      }
      if (L && !a && !b) continue;
      const e = mx(part(i + a, j + b, x, y, false), z - raised[c] * RAISE);
      if (e < d) { d = e; hitTile = c; }
    }
  } else if (skin.crag && z < 0) d = cragAt(i, j, x, y, z, d);
  else for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
    const c = here + b * W + a;
    if (!kind[c] && !cut[c]) continue;
    const e = mx(part(i + a, j + b, x, y, kind[c] !== 1), z - (kind[c] === 4 ? -CANAL : raised[c] * RAISE), FOOT - z);
    if (e < d) { d = e; hitWhat = 1; hitTile = c; }
  }
  if (z < HIGH && !skin.terrain) {
    let dw = 9, tw = -1;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const c = here + b * W + a, h = wh[c];
      if (h === 0 || (ground && !tall[c] && !alone[c])) continue;
      const p = part(i + a, j + b, x, y, true);
      let e = mx(p, z - h);
      if (skin.head) e = skin.head(c, x, y, z, p, h);
      else if (h < 1.9 && !skin.kerb) e = skin.rough && skin.rough(i + a, j + b, x, y, z, false) >= 0 ? mx(p, z - h - 0.3) : brokenWall(i + a, j + b, x, y, z, p, h);
      else if (!tall[c]) e = mn(e, mx(p - 0.05, ab(z - h + 0.07) - 0.07));
      if (e < dw) { dw = e; tw = c; }
    }
    if (skin.rough && dw < 0.95) dw = roughWall(tw, x, y, z, dw);
    if (dw < 0.7) for (const c of ccells[here]) { if (c.light && !forLight) continue; const e = -c.f(x, y, z); if (e > dw) dw = e; }
    if (dw < d) { d = dw; hitWhat = 2; hitTile = tw; }
  }
  if (skin.land && z < HIGH && !(gap && x > gap[0] && y > gap[1] && x < gap[2] && y < gap[3] && z < gap[4])) { const e = skin.land(x, y, z); if (e < d) { d = e; hitWhat = 4; hitTile = here; } }
  const L = cells[here];
  for (let q = 0; q < L.length; q++) {
    const o = L[q];
    if ((ground && o.stand) || (lampsAway && o.lampSafe) || (o.ghost && !toLight) || (comesGoes && o.tag > 1 && !toLight && !forLight) || (past && o.thin) || (forLight && o.clear) || (touching && o.hangs)) continue;
    const e0 = mx(o.x0 - x, x - o.x1, o.y0 - y, y - o.y1, o.z0 - z, z - o.z1);
    if (e0 > (skin.fine ? 0.7 : 0.25)) { if (e0 < d) { d = e0; hitWhat = 3; hit = o; } continue; }
    const e = o.f(x, y, z);
    if (e < d) { d = e; hitWhat = 3; hit = o; }
  }
  return d;
}
/** THE ROCK UNDER AN EDGE that stands out past it (`Skin.crag`), at the map's own rim too. */
function cragAt(i: number, j: number, x: number, y: number, z: number, d: number): number {
  const o = skin.crag!(x, y, z);
  for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) {
    if (i + a < 0 || j + b < 0 || i + a >= W || j + b >= H) continue;
    const c = (j + b) * W + i + a;
    if (!kind[c] && !cut[c]) continue;
    const e = mx((part(i + a, j + b, x, y, kind[c] !== 1) - o) * 0.8, z, FOOT - z);
    if (e < d) { d = e; hitWhat = 1; hitTile = c; }
  }
  return d;
}
/** RAW ROCK: how deep a place is in the walls taken together, less what is broken off there (Skin.rough). */
function roughWall(tw: number, x: number, y: number, z: number, dw: number): number {
  const ti = tw % W, tj = Math.floor(tw / W), back = skin.rough!(ti, tj, x, y, z, false);
  if (back < 0) return dw;
  // (a tall wall is whole on the side of the void, so that nothing is ever seen through it)
  const i = Math.floor(x), j = Math.floor(y), whole = tall[tw] === 1;
  let q = part(ti, tj, x, y, true);
  if (q > 0) q += back * (whole && !kindAt(i, j) ? 0.15 : 1);
  else {
    q = -1.5;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const c = (j + b) * W + i + a;
      let e = mx(ab(x - i - a - 0.5), ab(y - j - b - 0.5)) - 0.5;
      if (wh[c] > z && !cut[c]) continue;
      if (wh[c] > z) { const o = part(i + a, j + b, x, y, true); e = o > 0 ? e : mx(e, -o); }
      q = mx(q, -e + back * (whole && !kind[c] && !cut[c] ? 0.15 : 1));
    }
  }
  return mx(q, z - (wh[tw] < 1.9 ? wh[tw] + 0.45 : wh[tw]) + skin.rough!(ti, tj, x, y, z, true)) * 0.72;
}
function nearPart(i: number, j: number, x: number, y: number, z: number): number {
  if (i < 1 || j < 1 || i >= W - 1 || j >= H - 1) return 0.9;
  let d = part1 === 1 && skin.land && z < HIGH ? mn(0.9, skin.land(x, y, z)) : 0.9;
  for (const o of cells[j * W + i]) {
    if (part1 === 3 ? !overFloor(o) : !onGround(o) || great(o) !== (part1 === 1)) continue;
    const e0 = mx(o.x0 - x, x - o.x1, o.y0 - y, y - o.y1, o.z0 - z, z - o.z1), e = e0 > 0.25 ? e0 : o.f(x, y, z);
    if (e < d) d = e;
  }
  return d;
}
/** Whether the ground's own sun falls on a spot of it, or of what stands on it. */
function seesLow(x: number, y: number, z: number, nx: number, ny: number, nz: number): boolean {
  const q = skin.low!;
  if (!q.within(x, y)) return false;
  let r = false;
  for (const [k, p] of [[q.land, 1], [q.things, 2]]) {
    const W0 = q.way ? q.way(x, y) : [AX, AY], l = Math.hypot(W0[0] * k, W0[1] * k, 1), dx = (-W0[0] * k) / l, dy = (-W0[1] * k) / l, dz = 1 / l, up = p === 1 ? mx(0, q.from - mx(0, z)) : 0;
    part1 = p;
    r = march(x + nx * 0.02 + dx * 0.012, y + ny * 0.02 + dy * 0.012, z + nz * 0.02 + dz * 0.012 + up, dx, dy, dz, mx(0.1, ((p === 1 ? CEIL : 5) - z) / dz), false);
    part1 = 0;
    if (r) return false;
  }
  return true;
}
/** What hangs or lies across up in the air over the floor (a gallows' beam, a well's roof), and not on a wall. */
const overFloor = (o: Obj): boolean => o.z0 >= 1.25 && isFloor(Math.floor((o.x0 + o.x1) / 2), Math.floor((o.y0 + o.y1) / 2));
/** Whether nothing that stands on the ground, or hangs over it, throws its shadow on a spot of it (walls, and what is up on them, are not asked). */
function openTo(x: number, y: number, z: number): boolean {
  const l = Math.hypot(AX, AY, 1), dx = -AX / l, dy = -AY / l, dz = 1 / l;
  let met = false;
  for (const p of [1, 2, 3]) { part1 = p; met = met || march(x + dx * 0.012, y + dy * 0.012, z + 0.02 + dz * 0.012, dx, dy, dz, mx(0.1, (6 - z) / dz), false); part1 = 0; }
  return !met;
}
/** A wall that has fallen: what is left of its courses, block by block. */
function brokenWall(i: number, j: number, x: number, y: number, z: number, p: number, h: number): number {
  let d = 9;
  for (let q = 0; q < 4; q++) {
    const u = i + 0.25 + 0.5 * (q & 1), v = j + 0.25 + 0.5 * (q >> 1), r = h2(i * 2 + (q & 1), j * 2 + (q >> 1), 41);
    const top = h < 0.1 ? (r < 0.5 ? 0 : r < 0.75 ? 0.24 : 0.5) : 0.5 * Math.round(1 + r * 2);
    if (top) d = mn(d, mx(ab(x - u) - 0.24, ab(y - v) - 0.24, z - top + (x - u) * (r - 0.5) * 0.3));
  }
  return mx(d, p);
}
/** (what moves is asked for by itself first: a dot whose line it does not cross is none of it, and need not be followed through the whole place) */
let alone1 = false, close = 0.0035;
let mt = 0;
function march(x: number, y: number, z: number, dx: number, dy: number, dz: number, far: number, ground: boolean): boolean {
  let t = 0;
  for (let n = 0; n < 260 && t < far; n++) {
    const d = near(x + dx * t, y + dy * t, z + dz * t, ground);
    if (d < close) { mt = t; return true; }
    t += mx(d * 0.92, 0.0035);
  }
  return false;
}
/** How high the topmost thing over a place is (-9: nothing). */
export const topAt = (x: number, y: number): number => (march(x, y, TOP, 0, 0, -1, TOP + 1, false) ? TOP - mt : -9);
/** The way to the light from a place, how far it is, how strong it is there (in three bands, their edge a little uneven). */
let lx = LX, ly = LY, lz = LZ, ld = 0, lk = 1;
function aim(x: number, y: number, z: number): Source | null {
  const i = Math.floor(x), j = Math.floor(y), n = i < 0 || j < 0 || i >= W || j >= H ? -1 : nearest[j * W + i];
  if (n < 0) return null;
  const q = sources[n], ax = q.x - x, ay = q.y - y, az = q.z - z;
  ld = Math.hypot(ax, ay, az); lx = ax / ld; ly = ay / ld; lz = az / ld;
  const e = Math.hypot(ax, ay) / q.r + (noise(x * 0.8, y * 0.8, 61) - 0.5) * 0.05;
  lk = q.k * (e < 0.5 ? 1 : e < 0.76 ? 0.7 : e < 1 ? 0.4 : 0);
  return lk > 0 ? q : null;
}
/** Whether the light falls on this place. */
export function sees(x: number, y: number, z: number, nx: number, ny: number, nz: number): boolean {
  if (sources.length) {
    const q = aim(x, y, z);
    if (!q || lx * nx + ly * ny + lz * nz < 0.02) return false;
    return !march(x + nx * 0.02 + lx * 0.012, y + ny * 0.02 + ly * 0.012, z + nz * 0.02 + lz * 0.012, lx, ly, lz, mx(0.1, mn(ld - 0.4, (CEIL - z) / lz)), false);
  }
  turnTo(x + nx * 0.03, y + ny * 0.03);
  const sky = !!skin.court?.(x + nx * 0.03, y + ny * 0.03);
  if (sky) way = 1e9;
  const told = sky && skin.roofless ? skin.roofless(x, y, z) : null;
  if (told !== null) {
    if (!told) return false;
    part1 = 2;
    const met = march(x + nx * 0.02 + WLX * 0.012, y + ny * 0.02 + WLY * 0.012, z + nz * 0.02 + LZ * 0.012, WLX, WLY, LZ, told, false);
    part1 = 0;
    return !met;
  }
  if ((!sky && !passes(x, y, z)) || (skin.within && !skin.within(x, y, z))) return false;
  const px = x + nx * 0.02 + WLX * 0.012, py = y + ny * 0.02 + WLY * 0.012, pz = z + nz * 0.02 + LZ * 0.012;
  left = 1;
  let far = mx(0.1, mn(way, (CEIL - pz) / LZ));
  const w = !sky && owner && openings[owner[Math.floor((y + WY * z) * MG) * mw + Math.floor((x + WX * z) * MG)]].from;
  if (w) {
    const t = w[0] === 'y' ? (py - w[1]) / -WLY : (px - w[1]) / -WLX;
    if (t < -0.02) return false;
    far = mn(far, mx(0.02, t - 0.04));
  }
  const was = past;
  forLight = true;
  if (thins) past = true;
  const free = !march(px, py, pz, WLX, WLY, LZ, far, false);
  if (thins) {
    past = false;
    if (free && march(px + WLX * 0.14, py + WLY * 0.14, pz + LZ * 0.14, WLX, WLY, LZ, far, false)) left = 0.3;
    past = was;
  }
  forLight = false;
  return free;
}

// --- a dot ---
/** What a dot is: its number (0 nothing), whether it stands, whose it is and how deep it sorts. */
export type Dot = { c: number; stand: boolean; id: number; d: number; tag: number; z: number };
const out: Dot = { c: 0, stand: false, id: 0, d: 0, tag: 0, z: 0 }; // (z: how high the place is that is seen)
/** The last dot's own place, which way its skin looks there, the middle of the flag it is of (NaN: none), whether it lies flat: for a light laid over the place
 *  afterwards (portal_anew.ts). */
export const AT = { x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0, cx: NaN, cy: NaN, flat: false, what: 0 };
/** Whether nothing stands on the straight way from a place to another, `short` of it. */
export function clearTo(x: number, y: number, z: number, tx: number, ty: number, tz: number, short = 0.1): boolean {
  const ax = tx - x, ay = ty - y, az = tz - z, q = Math.hypot(ax, ay, az);
  toLight = true; lampsAway = true;
  const met = march(x, y, z, ax / q, ay / q, az / q, q - short, false);
  toLight = false; lampsAway = false;
  return !met;
}
/** The mark of a wall's tile (0 none), for a place that hides some of its walls. */
export let tagOf: (c: number) => number = () => 0;
export const setTags = (f: (c: number) => number): void => { tagOf = f; };
const par = (sx: number, sy: number): number => (sx + sy) & 1;
const tone = (v: number, sx: number, sy: number): number => { const i = Math.floor(v); return mx(0, mn(8, v - i > (skin.crisp ? 0.5 : skin.clean ? 0.49 + 0.02 * par(sx, sy) : 0.45 + 0.1 * par(sx, sy)) ? i + 1 : i)); };
const pack = (m: number, w: number, v: number, sx: number, sy: number): number => ROW[m][w] + tone(v, sx, sy);

/** The eye's line of the dot (sx, sy), from high up down to the foot of everything. `ground`: only what lies or can never hide him. */
export function look(sx: number, sy: number, ground: boolean): Dot {
  const s = (sy + 0.5 + ZPX * TOP) / 16, d = (sx + 0.5) / 32, x = (s + d) / 2, y = (s - d) / 2;
  out.c = 0; out.stand = false; out.id = 0;
  if (only && !alone1) {
    // (one that only grazes it is followed too)
    alone1 = true; close = 0.03;
    const met = march(x, y, TOP, EX, EY, EZ, (TOP - FOOT) * NN, ground);
    alone1 = false; close = 0.0035;
    if (!met) return out;
  }
  if (!march(x, y, TOP, EX, EY, EZ, (TOP - FOOT) * NN, ground)) {
    if (skin.sea && !only) out.c = sea(x, y, false, ground, sx, sy);
    return out;
  }
  const t = mt, px = x + EX * t, py = y + EY * t, pz = TOP + EZ * t;
  out.z = pz;
  near(px, py, pz, ground);
  if (skin.sea && pz < skin.sea.z) { if (!only) out.c = sea(x, y, true, ground, sx, sy); return out; }
  const what = hitWhat, o = hit, tile = hitTile;
  if (only && !(what === 3 && only.has(o!.id))) return out;
  if (skin.hole && what < 3 && skin.hole(px, py)) return out;
  if (well && !(what === 1 && px > well.x0 - 0.02 && px < well.x1 + 0.02 && py > well.y0 - 0.02 && py < well.y1 + 0.02 && pz < -0.01)) return out;
  out.stand = what === 3 ? o!.stand : what === 2 ? !tall[tile] && !alone[tile] && !(skin.footLies && pz < 0) : false;
  out.id = what === 3 ? o!.id : tile + 1;
  out.d = what === 3 ? o!.d : (tile % W) + Math.floor(tile / W) + 1;
  out.tag = what === 3 ? o!.tag : what === 2 ? tagOf(tile) : 0;
  if (what === 3 && o!.slice) { const n = o!.slice(px, py); out.id += (n + 1) * 1e6; out.d += n; }
  out.c = shade(px, py, pz, what, o, ground, sx, sy, false);
  return out;
}

/** The light's way as it is at a spot (`Skin.way`). */
function turnWay(x: number, y: number): void {
  const w = skin.way!(x, y);
  if (w[0] === AX && w[1] === AY) return;
  AX = w[0]; AY = w[1];
  const l = Math.hypot(AX, AY, 1);
  LX = -AX / l; LY = -AY / l; LZ = 1 / l;
}
function shade(px: number, py: number, pz: number, what: number, o: Obj | null, ground: boolean, sx: number, sy: number, mirrored: boolean): number {
  if (skin.way) turnWay(px, py);
  const e = 0.011;
  if (skin.aim) turnLight(px, py);
  let nx = near(px + e, py, pz, ground) - near(px - e, py, pz, ground), ny = near(px, py + e, pz, ground) - near(px, py - e, pz, ground), nz = near(px, py, pz + e, ground) - near(px, py, pz - e, ground);
  const nl = Math.hypot(nx, ny, nz) || 1;
  nx /= nl; ny /= nl; nz /= nl;
  const up = nz > 0.75, sunk = levels && pz < -0.05 && !well && what === 1 && isFloor(Math.floor(px + nx * 0.02), Math.floor(py + ny * 0.02)), flat = up && ((what === 1 && (skin.terrain ? pz > (skin.sea?.z ?? -99) : pz > -0.05 || sunk)) || (what === 4 && pz > -0.05 && pz < 0.05));
  S.v = 0; S.gloss = 0; S.water = 9; S.lit = -1; S.mirror = 0; S.glow = -1; S.fire = 0; S.cx = NaN; S.cy = NaN; S.wet = 0; S.through = 0; S.row = 0;
  const canal = CANAL > 0 && what === 1 && pz < -0.02 && pz > -CANAL - 0.05 && kindAt(Math.floor(px + nx * 0.1), Math.floor(py + ny * 0.1)) === 4;
  if (canal && up) return water(px, py, canalEdge(px, py), sx, sy, ground, pz, mirrored);
  S.m = what === 3 ? (typeof o!.m === 'number' ? o!.m : o!.m(px, py, pz)) : skin.worked[what === 2 || what === 4 ? 0 : 1];
  if (flat) {
    skin.floor(px, py, Math.floor(px), Math.floor(py));
    if (S.water < 1 && !mirrored) return water(px, py, S.water, sx, sy, ground, 0, false);
  } else if (what === 4 || skin.worked.includes(S.m)) {
    const u = what === 3 ? NaN : ab(nx) > 0.9 ? py : ab(ny) > 0.9 ? px : ab(nx) > 0.5 && ab(ny) > 0.5 ? (nx * ny > 0 ? (px - py) * 0.7071 : (px + py) * 0.7071) : NaN;
    skin.stone(px, py, pz, u, nx, ny, nz, what);
  } else skin.other(S.m, px, py, pz, nz);
  if (what === 3 && o!.v) S.v += o!.v(px, py, pz);
  if (what === 3 && o!.paint) o!.paint(px, py, pz, nx, ny, nz);
  if (!mirrored) (AT.x = px), (AT.y = py), (AT.z = pz), (AT.nx = nx), (AT.ny = ny), (AT.nz = nz), (AT.cx = S.cx), (AT.cy = S.cy), (AT.flat = flat), (AT.what = what);
  if (S.glow >= 0) return pack(S.m, S.row, S.glow, sx, sy);
  // (polished: what is over it, upside down, found first: it asks of other places)
  let seen = 0;
  const mir = mirrored ? 0 : S.mirror;
  if (mir > 0) {
    const m0 = S.m, v0 = S.v, g0 = S.gloss, l0 = S.lit, f0 = S.fire, cx = S.cx, cy = S.cy;
    if (march(px, py, pz + 0.03, EX, EY, -EZ, 6 * NN, ground)) {
      const t = mt, qx = px + EX * t, qy = py + EY * t, qz = pz + 0.03 - EZ * t;
      near(qx, qy, qz, ground);
      if (!(hitWhat === 1 && qz < pz + 0.1)) seen = shade(qx, qy, qz, hitWhat, hit, ground, sx, sy, true);
    }
    S.m = m0; S.v = v0; S.gloss = g0; S.lit = l0; S.glow = -1; S.fire = f0; S.cx = cx; S.cy = cy;
  }
  if (what === 3 && o!.thin) {
    // (cloth: by how much light comes through it, and by its own folds)
    toLight = true;
    const s = nx * LX + ny * LY + nz * LZ > 0 ? 1 : -1, on = sees(px, py, pz, nx * s, ny * s, nz * s);
    toLight = false;
    return pack(S.m, 0, mx(0, on ? 7.4 * (0.62 + 0.38 * left) + S.v + (s > 0 ? 0.5 : 0) : 2.3 + S.v * 0.55), sx, sy);
  }
  // edges and hollows, from the shape itself: an edge catches light, a hollow holds the dark
  touching = flat;
  const r1 = 0.055, c1 = near(px + nx * r1, py + ny * r1, pz + nz * r1, ground) / r1, r2 = 0.24, c2 = near(px + nx * r2, py + ny * r2, pz + nz * r2, ground) / r2;
  touching = false;
  let ao = mn(1, 0.42 + 0.58 * mn(1, c1 * 0.45 + c2 * 0.62));
  const r3 = skin.fine ? 0.3 : 0.62;
  if (flat && skin.openGround) ao = 1; else if (flat && !skin.light) { touching = true; ao = mn(ao, 0.5 + 0.5 * mn(1, (near(px, py, pz + r3, ground) / r3) * 1.05)); touching = false; }
  let edge = flat ? 0 : mx(0, 1 + near(px - nx * 0.045, py - ny * 0.045, pz - nz * 0.045, ground) / 0.045 - 0.12);
  // (where one tile of a wall meets the next there is no edge: the wall goes on to both sides)
  if (skin.seamless && edge > 0.2 && ab(nz) < 0.3 && (what === 2 || (what === 3 && o!.tag > 1))) {
    const qx = px - nx * 0.045, qy = py - ny * 0.045, qz = pz - nz * 0.045;
    if (near(qx - ny * 0.07, qy + nx * 0.07, qz, ground) < -0.02 && near(qx + ny * 0.07, qy - nx * 0.07, qz, ground) < -0.02) edge = 0;
  }
  if (unders.length) edge = mn(1, edge); // (a sliver thinner than that is no brighter than an edge)
  // what the night itself gives: from above and from the left most
  const amb = 0.68 + 1.35 * mx(0, nz) + 0.95 * mx(0, ny) - 0.35 * mx(0, nx) + 0.25 * mx(0, -ny);
  const own = skin.light ? skin.light(px, py, pz, nx, ny, nz, flat, what, (dx, dy, dz, far, things) => {
    toLight = true; part1 = things ? 2 : 0;
    const r = march(px + nx * 0.03 + dx * 0.012, py + ny * 0.03 + dy * 0.012, pz + nz * 0.03 + dz * 0.012, dx, dy, dz, far, false);
    toLight = false; part1 = 0;
    return !r;
  }) : null;
  let v = (S.v * 0.8 + (own ? own[0] : amb) + edge * 1.1) * ao + 0.25;
  if (own) v = S.lit >= 0 ? S.lit : v + own[1];
  // THE LIGHT
  toLight = true;
  turnTo(px + nx * 0.03, py + ny * 0.03);
  const low = !!skin.low && (what === 1 || (what === 4 && nz > (skin.low.steep ?? 0.7) && pz > -0.1 && pz < 0.5) || (what === 3 && onGround(o!) && !(skin.low.small && great(o!))));
  const within0 = sources.length > 0, src = within0 ? aim(px, py, pz) : null, face = within0 ? (src ? nx * lx + ny * ly + nz * lz : 0) : nx * WLX + ny * WLY + nz * LZ, told = skin.ground && ((flat && what === 1) || (what === 3 && up && o!.z1 < 0.12 && o!.z0 > -0.05)) ? (openTo(px, py, pz) ? skin.ground.at(px, py) : 0) : -1, lit0 = told >= 0 ? told > 0.5 : face > 0.02 && !(well && pz < -0.02) && (low ? seesLow(px, py, pz, nx, ny, nz) : sees(px, py, pz, nx, ny, nz));
  S.pane = 0;
  const pane = lit0 && told < 0 && skin.stain ? skin.stain(px, py, pz) : 0, lit = lit0 && pane >= 0;
  if (own) {
    // (told already)
  } else if (within0) {
    if (lit) v = S.lit >= 0 ? S.lit * lk + v * (1 - lk) : v + lk * (1.3 + 2.4 * Math.sqrt(face) + S.gloss * 0.9);
    else if (src && !flat) v += 0.35 * lk; // (thrown back up from the floor it falls on)
  } else if (told >= 0) v += told * skin.ground!.add;
  else if (lit) v = S.lit >= 0 ? S.lit : v + ((2 + 2.85 * Math.sqrt(face)) * (skin.litBy ?? 1) + S.gloss * 0.9) * left + S.pane;
  else if (!flat && !skin.sky) {
    // (thrown back up from the floor it falls on)
    let n0 = 0;
    for (const [a, b] of BACK) n0 += passes(px + a + nx * 0.8, py + b + ny * 0.8, 0);
    v += n0 * 0.13 * (pz < 2.4 ? 1 : 0.4);
  }
  // THE TORCHES
  let warm = S.through, hot = 0, cold = 0;
  for (const l of lcells[Math.floor(py) * W + Math.floor(px)] ?? NOL) {
    if (l.where && !l.where(px, py)) continue;
    const ax = l.x - px, ay = l.y - py, az = l.z - pz, q = Math.hypot(ax, ay, az), piece = flat && !Number.isNaN(S.cx), q1 = piece ? Math.hypot(l.x - S.cx, l.y - S.cy, az) : q, fall = l.fall ?? 1.1;
    let k = 0;
    if (fall < 0) {
      // (a pool: its rim is uneven, as the glass and the smoke make it)
      const th = Math.atan2(ay, ax), u = (Math.hypot(ax, ay) / l.r) * (1 + 0.045 * Math.sin(3 * th + l.x * 7) + 0.03 * Math.sin(7 * th + l.y * 5));
      if (u > 1) continue;
      k = l.k * (0.45 + 0.55 * mx(0, (ax * nx + ay * ny + az * nz) / q)) * (u < 0.86 ? 1.02 - 0.74 * u - (l.round ? 0 : 0.09 * Math.sin(th * 5 + l.y)) * u : 0.27);
    } else {
      if (q1 > l.r) continue;
      k = ((l.k * 3.6 * mx(0, 0.18 + (0.82 * (piece ? az : ax * nx + ay * ny + az * nz)) / q1)) / (1 + (q1 * q1) / fall)) * mn(1, (l.r - q1) / 0.9);
    }
    if (k > 0.25 && q > 0.45) { lampsAway = true; if (march(px + nx * 0.02, py + ny * 0.02, pz + nz * 0.02, ax / q, ay / q, az / q, q - 0.35, ground)) k *= 0.15; lampsAway = false; }
    if (l.hot) hot += k; else if (l.cold) cold += k; else warm += k;
  }
  if (skin.thrown) warm += skin.thrown(px, py, pz, nx, ny, nz);
  if (unders.length) warm = mn(warm, 2.4);
  if (flat && !Number.isNaN(S.cx)) (warm = skin.pool ? (skin.pool.find((q) => warm > q[0])?.[1] ?? 0) : warm > 1.25 ? 1.45 : warm > 0.42 ? 0.5 : 0), (hot = hot > 1.2 ? 1.6 : hot > 0.5 ? 0.7 : 0);
  else if (flat && skin.rings && (!skin.ringsIn || skin.ringsIn(px, py))) { const u = 1 + (noise(px * 1.1, py * 1.1, 63) - 0.5) * 0.14; warm = skin.rings.find((q) => warm * u > q[0])?.[1] ?? 0; hot = skin.rings.find((q) => hot * u > q[0])?.[1] ?? 0; }
  // THE SECOND LIGHT, out of the floor's cracks
  let glow = 0;
  if (rowsToo) glow = rowLight(px, py, pz, nx, ny, nz, ground);
  else if (veins.length) {
    const V = veinNear(px, py);
    if (V[0] < V[4]) {
      const ax = V[2] - px, ay = V[3] - py, az = V[6] + 0.22 - pz, q = Math.hypot(ax, ay, az);
      if (q < V[4]) {
        glow = ((V[5] * 3.6 * mx(0, 0.24 + (0.76 * (ax * nx + ay * ny + az * nz)) / (q + 1e-6))) / (1 + (q * q) / V[7])) * mn(1, (V[4] - q) / 0.9);
        if (glow > 0.25 && q > 0.4 && march(px + nx * 0.02, py + ny * 0.02, pz + nz * 0.02, ax / q, ay / q, az / q, q - 0.12, ground)) glow *= 0.15;
      }
    }
  }
  if (told >= 0) v += skin.ground!.shade * mx(0, 1 - warm); // (where a fire lies on it, it is as bright as ever)
  if (skin.shine) glow = mx(glow, skin.shine(px, py, pz, nx, ny, nz, (X, Y, Z) => { const ax = X - px, ay = Y - py, az = Z - pz, q = Math.hypot(ax, ay, az) + 1e-6; return !march(px + nx * 0.02, py + ny * 0.02, pz + nz * 0.02, ax / q, ay / q, az / q, q - 0.05, ground); }));
  if (S.wet > 0 && !mirrored) { const g = gleam(px, py, S.wet); if (g > 0) glow += g * 2.2; }
  v += (warm + cold + glow) * (skin.sky && lit ? 0.4 : 1.1); // (in the open a torch by a moonlit wall adds little: else it burns white)
  // THE FIRE FROM BELOW
  let fire = mx(S.fire, mn(2.2, hot));
  const U = ucells[Math.floor(py) * W + Math.floor(px)] ?? NOU;
  for (const l of U) {
    if (flat || pz < 0.06) {
      const e0 = Math.hypot(mx(0, l.x0 - px, px - l.x1), mx(0, l.y0 - py, py - l.y1)), sp = l.spill ?? 1.3;
      if (e0 > 0 && e0 < sp && pz > -0.05) fire = mx(fire, 0.27 * l.k * (1 - e0 / sp));
      continue;
    }
    const ax = l.at[0] - px, ay = l.at[1] - py, az = l.at[2] - pz, q = Math.hypot(ax, ay, az), fc = (ax * nx + ay * ny + az * nz) / q;
    if (fc < 0.02) continue;
    const t = pz / (pz - l.at[2]), hx = px + ax * t, hy = py + ay * t;
    if (hx < l.x0 || hx > l.x1 || hy < l.y0 || hy > l.y1 || !l.f(hx, hy)) continue;
    const g = l.k * (0.55 + 0.45 * fc) * mn(1, mx(0, (l.r + 2.5 - q) / l.r) * 1.7) * mn(1, mx(0, 1.3 - pz * 0.18));
    if (g < 0.15 || march(px + nx * 0.02, py + ny * 0.02, pz + nz * 0.02, ax / q, ay / q, az / q, t * q - 0.04, ground)) continue;
    fire = mx(fire, g);
  }
  v += fire * 1.15;
  toLight = false;
  let hazy = false;
  // THE AIR between the eye and it, where the light goes through: a shaft in two flat steps, its top lost under the vault
  if (!mirrored && !skin.sky && pz > -0.2 && openings.length) {
    let air = 0;
    const st = skin.airStep ?? 0.09;
    const fx = px + WX * pz, fy = py + WY * pz; // (its place on the mask, and how that goes as the eye's line rises)
    for (let h = 0.15; h < (skin.airTop ?? 4.6) - pz; h += st) if (!skin.air || skin.air(px + K * h, py + K * h)) { const c = within(fx + (K + WX) * h, fy + (K + WY) * h); if (c && airs) { const q = openings[owner![Math.floor((fy + (K + WY) * h) * MG) * mw + Math.floor((fx + (K + WX) * h) * MG)]]; if (q.air && !q.air(px + K * h, py + K * h, pz + h, px, py)) continue; } air += c; }
    const thick = air * st;
    hazy = !lit && skin.airWarm !== undefined && thick > skin.airWarm;
    if (!lit && skin.airSteps) v += skin.airSteps.find((q) => thick > q[0])?.[1] ?? 0;
    else if (!lit) v += thick > 1.7 && !skin.airOne ? 1.7 : thick > 0.35 ? 1.0 : 0;
  }
  const pinker = glow > warm, wk = pinker ? glow : warm, wf = wk / (wk + (lit ? (within0 ? 0.55 + 2.2 * lk : 3) : 0.55) + cold)
    + (unders.length ? 0 : skin.fineRim ? (h2(sx, sy, 33) - 0.5) * (skin.clean ? 0.012 : 0.05) : (noise(px * 3.5 + pz * 2, py * 3.5 - pz * 2, 34) - 0.5) * 0.22 + (h2(sx >> 1, sy >> 1, 33) - 0.5) * 0.07);
  const step = skin.gold ? (lit ? 2 : wf > 0.42 || hazy ? 1 : 0) : skin.litRow !== undefined ? (lit ? skin.litRow : wf > 0.4 ? 1 : 0) : unders.length ? (fire > 0.5 ? 2 : wf > 0.42 ? 1 : 0) : wf > (skin.fineRim ? 0.63 : 0.62) ? 2 : wf > (skin.fineRim ? 0.36 : 0.39) ? 1 : 0, w = pinker && step ? (skin.oneGlow ? 3 : step + 2) : step;
  if (skin.takes) return pack(S.m, ROW[S.m][1] === ROW[S.m][0] ? 0 : skin.takes(px, py, pz, nx, ny, nz, S.m), mx(0, v), 0, 0); // (no mixed tones: broad flat pieces)
  if (well) v = skin.well ? skin.well(v, pz, nz) : v * 1.1 + 1.5 + pz * 1.5 + (nz > 0.75 ? 0.9 : 0); // (a stairwell goes down into the dark)
  // THE FOOT OF IT ALL goes down into the mist, in flat bands, paler and colder
  if (pz < -0.12 && !skin.whole && !well && !canal && !sunk && !(levels && uneven[mx(0, Math.floor(py - 0.02) * W + Math.floor(px - 0.02))] && isFloor(Math.floor(px + 0.02), Math.floor(py + 0.02)))) {
    const k = pz / FOOT;
    if (skin.footFire) {
      if (k > 0.99) return 0;
      const f = skin.footFire(k, px, py) * (nx > 0.5 ? 0.8 : 1);
      return pack(S.m, f > 0.55 + (h2(sx >> 1, sy >> 1, 34) - 0.5) * 0.1 ? 2 : w, mx(0, v * (1 - k * 0.45) + f * 1.5), sx, sy);
    }
    if (skin.foot) { const t = skin.foot(k, px, py, pz, nx, lit); if (t < 0) return 0; if (t < 9) return ROW[skin.mist][0] + t; }
    else if (k > 0.94) return 0;
    if (!skin.foot && k > 0.34) return ROW[skin.mist][0] + (k > 0.62 ? 2 : 3) - (nx > 0.5 ? 1 : 0);
    v = v * (1 - k * 0.9) + 1.5 * k;
  }
  if (seen) {
    // (what is seen in the stone keeps its colour, a little darker, where it is brighter than the stone is by itself)
    const t0 = (seen - 1) % 9, t = t0 * mir - 0.2;
    if ((skin.deepMirror || t > v - 0.6) && t0 >= (skin.mirrorFrom ?? 0)) return pack2(seen - t0, t, sx, sy);
  }
  if (pane > 0 && w === 2) return pane + tone(mx(0, v), sx, sy);
  return pack(S.m, w, mx(0, v), sx, sy);
}
const pack2 = (row: number, v: number, sx: number, sy: number): number => row + tone(mx(0, v), sx, sy);
/** ROWS OF LIGHT (veins that say their `fall`): all that reach a place, the strongest whole and the others at half, each with its own shadows. */
function rowLight(px: number, py: number, pz: number, nx: number, ny: number, nz: number, ground: boolean): number {
  let most = 0, rest = 0;
  for (const v of vcells[Math.floor(py) * W + Math.floor(px)] ?? NOV) {
    const ux = v.bx - v.ax, uy = v.by - v.ay, t = mn(1, mx(0, ((px - v.ax) * ux + (py - v.ay) * uy) / (ux * ux + uy * uy + 1e-9)));
    const ax = v.ax + ux * t - px, ay = v.ay + uy * t - py, az = v.z - pz, q = Math.hypot(ax, ay, az);
    if (q >= v.r) continue;
    let k = ((v.k * 3.6 * mx(0, 0.24 + (0.76 * (ax * nx + ay * ny + az * nz)) / (q + 1e-6))) / (1 + (q * q) / (v.fall ?? 0.95))) * mn(1, (v.r - q) / 0.9);
    if (k > 0.2 && q > 0.4 && march(px + nx * 0.02, py + ny * 0.02, pz + nz * 0.02, ax / q, ay / q, az / q, q - 0.12, ground)) k *= 0.15;
    if (k > most) (rest += most), (most = k); else rest += k;
  }
  return most + mn(rest, most) * 0.35;
}
/** WATER ONE SEES INTO (`Skin.sea`): the dot whose eye's line starts at (x, y, TOP): what is under it where the march ended (mt), what is mirrored. */
function sea(x: number, y: number, under: boolean, ground: boolean, sx: number, sy: number): number {
  const q = skin.sea!, t0 = (TOP - q.z) * NN, px = x + EX * t0, py = y + EY * t0, bx = x + EX * mt, by = y + EY * mt, bz = TOP + EZ * mt;
  let b: { m: number; tone: number; deep: number } | null = null;
  if (under) {
    near(bx, by, bz, ground);
    const n = shade(bx, by, bz, hitWhat, hit, ground, sx, sy, true) - 1, m = S.m;
    b = { m, tone: n % 9, deep: q.z - bz };
  }
  const wob = skin.ripple(px, py) * 0.05, z0 = q.z + 0.02;
  let mirror = -1;
  if (px > 1 && py > 1 && px < W - 1 && py < H - 1) {
    if (march(px, py, z0, EX + wob, EY - wob, -EZ, 7 * NN, ground)) {
      const t = mt, qx = px + (EX + wob) * t, qy = py + (EY - wob) * t, qz = z0 - EZ * t;
      near(qx, qy, qz, ground);
      mirror = (shade(qx, qy, qz, hitWhat, hit, ground, sx, sy, true) - 1) % 9;
    }
  }
  return q.dot(px, py, b, mirror, !sees(px, py, q.z, 0, 0, 1), sx, sy);
}
const BACK = [[0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9], [1.7, 1.2], [-1.5, 1.3]];

/** How near the edge of its water a place on a canal is: over 0.92 where it laps at the quay. */
function canalEdge(x: number, y: number): number {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  let d = 1;
  if (kindAt(i - 1, j) !== 4) d = mn(d, fx);
  if (kindAt(i + 1, j) !== 4) d = mn(d, 1 - fx);
  if (kindAt(i, j - 1) !== 4) d = mn(d, fy);
  if (kindAt(i, j + 1) !== 4) d = mn(d, 1 - fy);
  return d < 0.055 ? 1 : 0.5;
}
/** A LONG BROKEN GLEAM: a light low over something wet lies in it straight down the screen from where it burns (that way only: x and y grow alike),
 *  broken by what ripples; how strong, 0 to 1. */
function gleam(px: number, py: number, wet: number): number {
  const c = Math.floor((px - py) * 16), row = Math.floor((px + py) * 8);
  for (let t = 0.3; t < 5.4; t += 0.16) {
    const x = px - t, y = py - t, i = Math.floor(x), j = Math.floor(y);
    if (kindAt(i, j) === 2 || !kindAt(i, j)) {
      const V = veinNear(px - t + 0.5, py - t + 0.5);
      if (V[0] > 0.75 || V[5] < 0.3) return 0;
      // (each light its own streak, thinner and more broken the further from it)
      const k = Math.floor(c / 9), at = h2(k, 5, 151), u = ab((c / 9 - k) - 0.5) * 2, far = t / 5.4;
      if (at < 0.3) return 0;
      const w = (0.72 - 0.4 * far) * (0.5 + 0.8 * at) - ab(noise(row * 0.6, k * 7, 152) - 0.5) * 0.9;
      return u < w && noise(row * 0.9, k * 3, 153) > 0.12 + 0.75 * far ? wet * V[5] * (1.1 - 0.7 * far) : 0;
    }
  }
  return 0;
}
/** STANDING WATER: what is above it, upside down, broken by rings; the light that falls on it. A vein's light seen in it keeps its colour, where the
 *  water has rows for it, and lies on it in long broken gleams. */
function water(px: number, py: number, k: number, sx: number, sy: number, ground: boolean, z0: number, mirrored: boolean): number {
  const br = noise((px - py) * 0.9, (px + py) * 5, 51), rip = (br > 0.66 && Math.floor((px + py) * 8) % 3 === 0 ? 1 : 0) + skin.ripple(px, py);
  if (mirrored) return pack(skin.water, 0, 1.4, sx, sy);
  const wob = rip * 0.012, lit = skin.low ? seesLow(px, py, z0, 0, 0, 1) : sees(px, py, z0, 0, 0, 1), own = ROW[skin.water][3] !== ROW[skin.water][0], g = own ? gleam(px, py, 1) : 0;
  let w = g > 0.5 ? 4 : g > 0 ? 3 : 0, v = (lit ? 5.4 : 1.7) + rip * (lit ? 1.1 : 0.35);
  if (own) v += (rip > 0.5 ? 0.9 : 0) + mn(1.6, rowLight(px, py, z0, 0, 0, 1, ground) * 0.6);
  if (march(px, py, z0 + 0.03, EX + wob, EY - wob, -EZ, 6 * NN, ground)) {
    const t = mt, qx = px + (EX + wob) * t, qy = py + (EY - wob) * t, qz = z0 + 0.03 - EZ * t;
    near(qx, qy, qz, ground);
    const c = shade(qx, qy, qz, hitWhat, hit, ground, sx, sy, true) - 1, tn = c % 9, row = c - tn + 1;
    if (!own) return pack(skin.water, 0, mx(0.6, tn * 0.82 + (lit ? 2.6 : 0) + (k > 0.92 ? 0.8 : 0)), sx, sy);
    v = mx(v * 0.8, tn * 0.82 + (lit ? 2.6 : 0) + rip * 0.6);
    if (own && !w && tn > 2) w = ROW.some((r) => row === r[4] && r[4] !== r[0]) || (S.glow >= 0 && tn > 3) ? 4 : ROW.some((r) => row === r[3] && r[3] !== r[0]) ? 3 : 0;
  }
  if (skin.sky) return pack(skin.water, 0, skin.sky(px, py, rip) + (k > 0.93 ? 0.9 : 0), sx, sy);
  if (g > 0) v = mx(v, 3.6 + g * 3.6);
  return pack(skin.water, w, v + (k > 0.93 ? 0.9 : 0), sx, sy);
}
/** For what moves (godot): how the floor is lit: the light 0 or 1 (or, where a place has no openings, whether it is the second light that
 *  falls there), how warm it is (or how strong that second light is), whether it is water or polished. */
export function floorAt(x: number, y: number): [number, number, number] {
  const i = Math.floor(x), j = Math.floor(y);
  if (i < 1 || j < 1 || i >= W - 1 || j >= H - 1 || (kind[j * W + i] !== 1 && kind[j * W + i] !== 4)) return [0, 0, 0];
  const canal = kind[j * W + i] === 4;
  if (skin.aim) turnLight(x, y);
  if (skin.spot) { const [a, b, c] = skin.spot(x, y); if (skin.way) turnWay(a, b); return [sees(a, b, c + 0.08, 0, 0, 1) ? 1 : 0, 0, 0]; }
  if (skin.terrain) return [sees(x, y, 0.08, 0, 0, 1) ? 1 : 0, 0, 0];
  let warm = 0;
  for (const l of lcells[j * W + i]) { const q = Math.hypot(l.x - x, l.y - y, 1); if (q < l.r && !l.cold) warm += ((l.k * 1.6) / (1 + (q * q) / (l.fall === undefined ? 1.4 : l.fall + 0.3))) * mn(1, (l.r - q) / 0.9); }
  S.water = 9; S.mirror = 0;
  if (skin.way) turnWay(x, y);
  if (veins.length) {
    const V = veinNear(x, y), glow = rowsToo ? mn(1, rowLight(x, y, 0.01, 0, 0, 1, true) / 2.6) : V[0] < V[4] ? ((V[5] * 1.6) / (1 + (V[0] * V[0]) / V[7])) * mn(1, (V[4] - V[0]) / 0.9) : 0;
    if (!canal) skin.floor(x, y, i, j);
    return [glow > warm ? 1 : 0, mn(1, mx(glow, warm)), (CANAL ? canal : S.water < 1 || S.mirror > 0) ? 1 : 0];
  }
  if (!canal) skin.floor(x, y, i, j);
  const z = groundAt(x, y);
  if (skin.ground) return [skin.ground.at(x, y) > 0.5 && openTo(x, y, z + 0.01) ? 1 : 0, mn(1, warm), S.water < 1 || skin.mirrors?.(x, y) ? 1 : 0];
  if (skin.light) return [1, mn(1, warm), S.water < 1 ? 1 : 0]; // (a place that tells its own light: all its ground is in it)
  if (unders.length) {
    // (whether a lamp's light falls there, how much, and whether a fire is under it)
    let lamp = 0;
    for (const l of lcells[j * W + i]) {
      const ax = l.x - x, ay = l.y - y, az = l.z - z, q = Math.hypot(ax, ay, az);
      if (q > l.r) continue;
      lampsAway = true;
      if (!march(x, y, z + 0.03, ax / q, ay / q, az / q, q - 0.35, false)) lamp += ((l.k * 3.6 * (az / q)) / (1 + (q * q) / (l.fall ?? 1.1))) * mn(1, (l.r - q) / 0.9);
      lampsAway = false;
    }
    return [lamp > 0.4 ? 1 : 0, mn(1, lamp / 2.2), ucells[j * W + i].some((l) => x > l.x0 && x < l.x1 && y > l.y0 && y < l.y1) ? 1 : 0];
  }
  return [(skin.low ? seesLow(x, y, z + 0.01, 0, 0, 1) : sees(x, y, z + 0.01, 0, 0, 1) && left > 0.9) ? 1 : 0, mn(1, warm), S.water < 1 || skin.mirrors?.(x, y) ? 1 : 0];
}
/** The blocks of `B` dots that hold anything. */
export function blocks(B: number): [number, number][] {
  const s = new Set<string>();
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const c = j * W + i;
    if (!kind[c] && !cut[c] && !(skin.landAt && skin.landAt(i, j))) continue;
    const X = (i - j) * 32, Y = (i + j) * 16;
    for (let y = Y - mx(210, Math.ceil(TOP * ZPX) + 2); y <= Y + 32 + mx(205, Math.ceil(-FOOT * ZPX)) + 100; y += 100) for (const x of skin.crag ? [X - 96, X, X + 96] : [X - 32, X + 32]) s.add(`${Math.floor(x / B)},${Math.floor(y / B)}`);
  }
  // (and what stands out past the map's own ground: a pier, a gallows)
  for (const o of objs) {
    const x0 = (o.x0 - o.y1) * 32, x1 = (o.x1 - o.y0) * 32, y0 = (o.x0 + o.y0) * 16 - o.z1 * ZPX, y1 = (o.x1 + o.y1) * 16 - o.z0 * ZPX;
    for (let y = Math.floor(y0 / B); y <= Math.floor(y1 / B); y++) for (let x = Math.floor(x0 / B); x <= Math.floor(x1 / B); x++) s.add(`${x},${y}`);
  }
  return [...s].map((q) => q.split(',').map(Number) as [number, number]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}
