// THE FIRST FIVE FLOORS: THE PAINTER. The pictures that are too heavy to paint where the game is being
// played are painted beside it, by a worker, and handed over as they are finished.
//
// What they are, and what they cost (docs/first5_build.md, measured 11 Oct 2026): a boss of floors 2 to 5
// is about a thousand frames and a quarter to three quarters of a minute of painting; a film (a floor's
// moments, the stairwell breaking open, the cage in the mine shaft: art/films.ts) is seconds of painting
// IN ONE CALL, and tens of megabytes. The game's own way, a frame painted the first time it is shown and a
// few more ahead each time the world is drawn (art/bestiary.ts, Bestiary.warm), is for frames of a few
// thousandths of a second: these would be felt, every one.
//
// THE WORKER IS THE GAME'S OWN SCRIPT, started again as a worker from its own text (main.ts hands it over;
// a page published on claude.ai may make a worker from a blob, and from nothing else of its own). There it
// runs `paintWorkerMain` instead of the game: it has no page, and paints on canvases that need none
// (OffscreenCanvas). A FRESH ONE IS MADE FOR EVERY FLOOR and ended when the floor is left: the art keeps
// what it has made (every maker in art/ makes its pictures the first time they are asked for, and keeps
// them), and ending the worker is what gives all of that back.
//
// WHAT IS HANDED OVER is pictures only (ImageBitmap: they move from the worker to the page without being
// copied), each with its sprite's numbers:
//   A BOSS'S FRAMES, a few at a time, in the order the game itself would paint them ahead (paintOrder): each
//     takes the place of the frame the game has not painted yet (giveFrame). One the game has painted
//     itself meanwhile, because it was shown before the painter came to it, is kept, and the painter's let go.
//   A FILM, whole, each frame cut down to what is painted in it (a film's frames are all as big as the
//     biggest: floor 4's three are 365 megabytes as they are made, 82 cut down).
//
// THE RULES NEVER WAIT ON A PICTURE. Where there is no painter (a browser without OffscreenCanvas in a
// worker: a phone some years old), or it fails, the game paints the bosses for itself as it always has, a
// little at a time (render/render.ts), and does without the films: the stairwell opens as it did before
// there was a film of it, the cage stands in its shaft, a floor's moments do not play.

import { FIRST5_FIGURES, HEAVY_FIGURES, framesOf, giveFrame, makeBestiary, paintOrder, useCensor2 } from '../art/bestiary';
import { CENSOR2 } from '../art/censor2_art';
import { MOTH2 } from '../art/moth2_switch';
import { deathOf } from './left_to_painter';
import type { Bestiary, MonsterFigure } from '../art/bestiary';
import type { ActorArt, AnimSet } from '../art/actor_types';
import { filmRoom, makeFilm } from '../art/films';
import { heroLists, makeHeroArt3 } from '../art/heroes3';
import { heroSides } from '../art/sides';
import { isSkinPlace, isTownPlace, lookOfPlace, tomeOfPlace } from '../art/heroes';
import type { HeroPlace } from '../art/heroes';
import { paintTerrain, terrainOf } from '../art/terrain';
import { nearOf, paintWithStanding, standingBits } from '../art/standing';
import type { ClassId } from '../game/types';
import { VETERAN } from '../game/veteran';
import { VET_LISTS } from '../art/veteran_art';
import type { Terrain } from '../art/terrain';
import type { Land } from '../game/act1_layout';
import type { Floor } from '../game/types';
import { PIECE, flowOfLand, gateWardLand, groundPainter, landTerrain, lowRowsOf, paintFlows, withLow } from './outdoor';
import type { FlowBits } from './outdoor';
import type { FlowLayer } from '../art/flowing';
import type { Rows } from '../art/low_stacks';
// (ACT 2, THE GATE WARD: the shells of its houses walked into, painted here: render/act2_houses.ts)
import { shellMaker } from './act2_houses';
import { flipOrigin, releaseSprite, retireSprite } from '../engine/px';
import type { BakedHeroes } from './baked';
import type { Light, Sprite } from '../engine/px';

/** The words that say a script is this one (looked for in the text the worker is to be made from). */
export const PAINTER_MARK = 'wordsmith-painter-worker-1';

/** What stands before the game's script in the worker: it says so, and gives the script the little of a page it asks for at its start (a canvas is one that needs no page). */
const PRELUDE = `self.__PAINT_WORKER__ = true;
self.window = self;
self.document = {
  currentScript: null,
  createElement: function (n) {
    if (n === 'canvas') return new OffscreenCanvas(1, 1);
    throw new Error('the painter has no ' + n);
  },
  addEventListener: function () {},
  removeEventListener: function () {},
};
`;

/** How long the worker paints a boss's frames before it hands over what it has and looks for other work, in thousandths of a second. */
const CHUNK_MS = 40;
/** A film that takes more room than this while it is made (megabytes: art/films.ts filmRoom) is not made on a small device. */
const SMALL_ROOM = 100;
/** A worker that has not said it is ready after this long never will, in thousandths of a second. */
// (a page's own `__painterReadyMs` in its place: the Godot port's recorder, tools/godot_record.mjs, on a busy machine)
const READY_MS = Number((globalThis as unknown as { __painterReadyMs?: number }).__painterReadyMs ?? 20000);

/**
 * A FIGURE TOO BIG TO HOLD WHOLE IS KEPT PACKED, AND UNPACKED A MOVE AT A TIME (the queue's keep-moths-pictures-from-filling-memory,
 * 12 Nov 2026). THE MOTH, floor 20's boss (art/act1_figs/moth.ts): 1,316 frames of up to 832 by 824, about 1.3 MB each as a
 * picture, 1,984 MB were they all held, and the painter's worker handed every one over and nothing let one go before the floor
 * was left (measured on 25.3.8, a phone's screen in Chrome on a cloud machine: 900 MB of its pictures held 200 s into the fight,
 * and climbing). A frame of it is 130 to 360 ms to paint (painted again when it is wanted, a move would come seconds late),
 * but its art is flat colour and packs as a PNG to about 50 KB (33 times smaller; all of it about 65 MB). So:
 * - THE WORKER PAINTS EVERY FRAME, as before (the first frame of every move first), AND PACKS IT (a PNG, kept in the worker);
 *   it hands over only the first frame of every move (held always: what is shown while a move is coming) and the frames of a
 *   move the page wants now.
 * - THE PAGE ASKS FOR A MOVE AS IT IS SHOWN (the first frame of it shown: Painter.shown, from render/render.ts): the worker
 *   unpacks it (a PNG made a picture again, beside the game: no painting, about 10 ms a frame), from the frame wanted on.
 *   Until a frame comes, the nearest of its move that is here is shown (art/kit.ts LEFT_TO_PAINTER), never painted where the
 *   game is played.
 * - Its moves unpacked are held up to `budgetMB` (four bytes a pixel, its first frames apart), the least lately shown let go
 *   of first (never one shown in the last `holdMs`): their frames made lazy again (their own lazy getters put back: packMoves)
 *   and their room given back by hand (engine/px.ts retireSprite).
 * - THE SAME PICTURES, EVERY PIXEL (a PNG loses nothing): nothing he sees changes but a stand-in for a frame or two as a move
 *   begins. Where the worker cannot pack (no OffscreenCanvas.convertToBlob or createImageBitmap there) it says so, and hands
 *   every frame over, as before. Off (`on` false): as before.
 */
export const PACKED: { on: boolean; figures: readonly MonsterFigure[]; budgetMB: { small: number; big: number }; holdMs: number; giveBackMs: number } = {
  on: true,
  figures: ['moth', 'wsboss'],
  budgetMB: { small: 96, big: 320 },
  holdMs: 1500,
  // (a frame of a move let go of given back this long after: nothing holds a monster's picture past the frame it is drawn in)
  giveBackMs: 250,
};
/** Which frame of a packed figure each picture handed over is: which way round, which list, which frame (paintOrder's). */
const PACKED_AT = new WeakMap<Sprite, readonly [number, number, number]>();
/** The room a picture takes (four bytes a pixel). */
const roomOf = (s: Sprite): number => ((s.img as unknown as { width: number }).width || 0) * ((s.img as unknown as { height: number }).height || 0) * 4;
const clockNow = (): number => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** A packed figure's move as the page holds it: its list (the art's own), the frames of it unpacked here, when it was last shown. */
interface PackMove {
  v: number;
  l: number;
  frames: Sprite[];
  /** Each frame's own way of being painted when asked for (its lazy getter, art/kit.ts lazyFrames), wrapped to tell which was asked for: put back as a move is let go of. */
  lazy: (PropertyDescriptor | undefined)[];
  held: Map<number, Sprite>;
  bytes: number;
  at: number;
  /** Asked of the worker, and not let go of since. */
  asked: boolean;
}
/** A packed figure as the page holds it. */
interface PackHere {
  /** Whether its worker packs it (null: not known yet; it says so with the first frames it hands over). */
  packs: boolean | null;
  moves: Map<string, PackMove>;
  /** The last of its frames asked for that was not here (shown as a stand-in, or painted): the one to unpack first. */
  asked: { mv: PackMove; i: number } | null;
  /** The room its unpacked frames take (its first frames apart, `keptBytes`). */
  bytes: number;
  kept: number;
  keptBytes: number;
  shown: number;
  standIns: number;
  unpacks: number;
  letGo: number;
  /** As the worker last told: its frames packed, and their room as PNGs. */
  packedN: number;
  packedBytes: number;
}
/** A packed figure's numbers, for the tests and for measuring (megabytes). */
export interface PackedStats {
  packs: boolean | null;
  frames: number;
  packed: number;
  packedMB: number;
  kept: number;
  keptMB: number;
  unpacked: number;
  unpackedMB: number;
  moves: number;
  shown: number;
  standIns: number;
  unpacks: number;
  letGo: number;
}

/** One frame of a figure, handed over: which way round, which list, which frame (paintOrder); its picture, or the frame it is the same picture as. */
interface Given {
  v: number;
  l: number;
  i: number;
  s?: Sprite;
  same?: [number, number, number];
}
/** What the page asks of a worker. */
/**
 * THE WARLOCK'S FRAMES, as asked of a worker (paintWorkerMain's warlock): 'soon', the first frame of every list of his; 'rest',
 * all the rest, in one worker; or, where there are cores for two (Painter.heroLane), 'soonMan' and 'man' (as a man, and blazing)
 * in one and 'demon' (the change, and the demon, the first frame of each of their lists first) in the other.
 */
export type WarlockPart = 'soon' | 'soonMan' | 'rest' | 'man' | 'demon';

type Ask =
  // (`censor2`: the Censor made again, art/censor2_art.ts CENSOR2: the worker has no switch of its own, so it is told, as the Veteran's;
  // `moth2`: the Moth made ghostly, art/moth2_switch.ts MOTH2, the same)
  | { t: 'mob'; figure: MonsterFigure; pri: number; side?: boolean; censor2?: boolean; moth2?: boolean }
  | { t: 'film'; key: string; pri: number }
  | { t: 'drop'; figure: MonsterFigure }
  // (A FIGURE KEPT PACKED, PACKED: one of its moves unpacked, from frame `from` on; a move no longer wanted)
  | { t: 'unpack'; figure: MonsterFigure; v: number; l: number; from: number }
  | { t: 'unwant'; figure: MonsterFigure; v: number; l: number }
  // (A BOSS'S DEATH PAINTED NEXT: its fall, as it nears it, before the rest of its frames still to come: Painter.dieFirst)
  | { t: 'dieFirst'; figure: MonsterFigure }
  // ACT 1: a floor's outdoor ground (render/outdoor.ts): the floor to paint it from, then its pieces as they are wanted
  | { t: 'ground'; id: number; floor: Floor; land: Land; walls: number }
  | { t: 'piece'; id: number; i: number; j: number; pri: number }
  // (ACT 2, THE GATE WARD: the shells of a floor's houses walked into, a house at a time: render/act2_houses.ts)
  | { t: 'shells'; id: number; floor: Floor; land: Land; pri: number; walls?: boolean; near?: readonly [number, number] }
  // and the hero's pictures (art/heroes3.ts), in town and in a dungeon, painted ahead of need
  | { t: 'hero'; cls: ClassId; place: HeroPlace; pri: number; warlock?: WarlockPart; soon?: boolean; vet?: boolean };
/** (ACT 2, behind ACT2_WALLS) A bit of the walls standing whole over a piece of the ground, as handed over (render/act2_walls.ts WallBit). */
interface WallBitMsg {
  d: number;
  x0: number;
  y0: number;
  w: number;
  h: number;
  img: ImageBitmap;
}
/** What a worker tells the page. */
type Tell =
  | { t: 'ready' }
  // (a figure kept packed, PACKED: `packs`, whether its worker packs it; how many of its frames are packed, and their room)
  | { t: 'frames'; figure: MonsterFigure; list: Given[]; left: number; packs?: boolean; packed?: number; packedBytes?: number }
  // (frames of a figure kept packed, unpacked as the page asked)
  | { t: 'unpacked'; figure: MonsterFigure; list: Given[] }
  | { t: 'film'; key: string; film: unknown; ms: number }
  | { t: 'piece'; id: number; i: number; j: number; bmp: ImageBitmap; ms: number; walls?: WallBitMsg[]; flow?: FlowBits<ImageBitmap> | null }
  // (ACT 2, THE GATE WARD: one house's shell, or `n` -1: they could not be painted)
  | { t: 'shell'; id: number; n: number; x0: number; y0: number; w: number; h: number; bmp: ImageBitmap | null; ms: number; last: boolean }
  | { t: 'heroFrames'; cls: ClassId; place: HeroPlace; list: Given[]; left: number; vet?: boolean }
  | { t: 'fail'; what: string; why: string };

const isSprite = (v: unknown): v is Sprite => !!v && typeof v === 'object' && 'img' in v && 'ax' in v && 'ay' in v;

// ---------------------------------------------------------------------------------------------------
// THE PAGE'S SIDE

interface Lane {
  /** Which of the floor's workers it is (0: the bosses' frames; the last: the films). */
  n: number;
  worker: Worker;
  ready: boolean;
  /** What it has been asked for and has not finished. */
  open: number;
  /** The figures it keeps packed for the page (PACKED): while it keeps any it is not ended, its work done. */
  holds: number;
}

/** What the painter has done, for the tests and for measuring. */
export interface PainterStats {
  /** Workers made since the page opened. */
  workers: number;
  /** Frames of figures handed over and taken; and handed over too late (the game had painted them). */
  frames: number;
  late: number;
  /** The films handed over, each with how long its making took (thousandths of a second). */
  films: Record<string, number>;
  /** What went wrong, if anything did. */
  failed: string[];
}

export class Painter {
  /** 'off': there is no painter here (or it failed): the game paints for itself and does without the films. */
  state: 'off' | 'on' = 'off';
  readonly stats: PainterStats = { workers: 0, frames: 0, late: 0, films: {}, failed: [] };
  private url: string | null = null;
  /** The floor's workers, each in its place; null: not made yet, or ended (a worker with nothing left to do is ended, and what it held given back; one is made again if there is more). */
  private lanes: (Lane | null)[] = [];
  /** How many workers a floor is given: one for the bosses' frames and one for the films where there are cores for both beside the game. */
  private readonly many: number;
  /** A device with little room (a phone): it is given less at a time. */
  readonly small: boolean;
  /** The figures and films asked for on this floor. */
  private figures = new Map<MonsterFigure, { left: number }>();
  private asked = new Set<string>();
  private films = new Map<string, unknown>();
  private watchdog: ReturnType<typeof setTimeout> | null = null;
  /**
   * ACT 1: THE GROUND'S OWN WORKER (render/outdoor.ts): a floor of the descent's ground is painted beside the game, a
   * piece at a time, by a worker of its own (it holds the floor's terrain, and is not kept waiting behind a boss's
   * frames). `ground` is the floor it paints (its number; 0: none); `toGround` is told of each piece as it comes.
   */
  private groundLane: Lane | null = null;
  private ground = 0;
  private grounds = 0;
  toGround: ((id: number, i: number, j: number, bmp: ImageBitmap, ms: number, walls?: WallBitMsg[], flow?: FlowBits<ImageBitmap> | null) => void) | null = null;
  /** (ACT 2, THE GATE WARD) Who is told of each house's shell as it comes (render/act2_houses.ts), for the floor of that number. */
  private toShells: { id: number; took: (n: number, sh: { x0: number; y0: number; w: number; h: number }, bmp: ImageBitmap | null) => void } | null = null;
  /**
   * THE HERO'S PICTURES, painted ahead by the same worker (the ground's: it is kept for the whole game). `toHero` takes in
   * each frame as it comes (render/render.ts): true if it was wanted. `heroAsked`: what has been asked of it.
   */
  toHero: ((cls: ClassId, place: HeroPlace, v: number, l: number, i: number, s: Sprite, vet?: boolean) => boolean) | null = null;
  private heroAsked = new Set<string>();
  /**
   * THE WARLOCK'S DEMON'S WORKER (his word, 31 Oct 2026, 20:08: "Show up late mostly"): where there are cores for it (`many` two
   * or more), a worker of its own paints the change and the demon while the ground's worker paints him as a man (paintWorkerMain's
   * warlock, 'demon' and 'man'). Kept from floor to floor as the ground's is; ended when it has done. If it cannot start or
   * fails, its work is the ground's worker's, as it was before there were two.
   */
  private heroLane: Lane | null = null;
  private heroWatch: ReturnType<typeof setTimeout> | null = null;
  /** The hero's frames taken in from the worker, for measuring. */
  heroFrames = 0;
  /** THE HEROES BAKED (render/baked.ts): their pictures painted when the game was built, taken in here (null: none to be had). */
  baked: BakedHeroes | null = null;
  /**
   * THE FLOOR'S OTHER MONSTERS (all but the heavy ones, which have a worker of their own): their pictures painted ahead by
   * the side worker too, once it is up, in place of the game painting them ahead a little each frame (a monster's frame
   * on the bones is a frame's whole time and more to paint on a phone). What has been asked of it this place, and how
   * many of each figure's frames are still to come (-1: not begun).
   */
  private sideFigures = new Map<MonsterFigure, { left: number }>();
  /** The monsters' frames taken in from the side worker, for measuring. */
  sideFrames = 0;

  /**
   * `source`: the game's own script (null: there is none to be had, and no painter). `bestiary`: the
   * monsters' pictures as the game holds them now. `small`: a device with little room (a phone).
   * `many`: how many workers (for the tests; otherwise by the machine's cores).
   */
  constructor(source: string | null, private readonly bestiary: () => Bestiary, opts: { small?: boolean; many?: number } = {}) {
    this.small = !!opts.small;
    const cores = typeof navigator !== 'undefined' && navigator.hardwareConcurrency ? navigator.hardwareConcurrency : 2;
    this.many = opts.many ?? (cores >= 4 ? 2 : 1);
    if (this.many < 1 || !source || !source.includes(PAINTER_MARK)) return;
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return;
    try {
      this.url = URL.createObjectURL(new Blob([PRELUDE, source], { type: 'text/javascript' }));
      this.state = 'on';
    } catch (err) {
      this.fail('start', err);
    }
  }

  /**
   * The floor has been left (or the game has): its workers are ended, its films and its bosses' pictures
   * let go of. Call it when a new place is come into, before anything of the place is asked for.
   */
  restart(): void {
    // (the ground's worker is kept: it takes seconds to start, and is sent each floor anew; the last floor's pieces not yet painted are not wanted)
    this.end(true);
    this.ground = 0;
    // (the last place's monsters still being painted by the side worker are not wanted)
    const lane = this.groundLane;
    for (const [figure, f] of this.sideFigures) {
      if (!lane || f.left === 0) continue;
      lane.worker.postMessage({ t: 'drop', figure } satisfies Ask);
      lane.open = Math.max(0, lane.open - 1);
    }
    this.sideFigures.clear();
    this.dieAsked.clear();
    // (a figure kept packed: its worker, and what it packed, ended above; what was unpacked here is let go of with its pictures, below)
    this.packedFigs.clear();
    for (const film of this.films.values()) eachSprite(film, releaseSprite);
    this.films.clear();
    this.asked.clear();
    // (the heavy figures, whoever painted them: the painter, or the game for itself where there is none)
    const b = this.bestiary();
    for (const f of HEAVY_FIGURES) b.forget(f);
    this.figures.clear();
  }

  /**
   * Have a figure's frames painted (a heavy one: a boss of floors 2 to 5). True: the painter is at it, and
   * the game need not paint it ahead for itself. (Asking again is nothing.)
   */
  mob(figure: MonsterFigure): boolean {
    if (this.state !== 'on') return false;
    if (this.figures.has(figure)) return true;
    const lane = this.lane(0);
    if (!lane) return false;
    this.figures.set(figure, { left: -1 });
    // (one too big to hold whole, PACKED: its worker packs it, and says so with the first frames it hands over)
    if (PACKED.on && PACKED.figures.includes(figure)) this.packedFigs.set(figure, { packs: null, moves: new Map(), asked: null, bytes: 0, kept: 0, keptBytes: 0, shown: 0, standIns: 0, unpacks: 0, letGo: 0, packedN: 0, packedBytes: 0 });
    this.ask(lane, { t: 'mob', figure, pri: 1, ...(figure === 'censor' ? { censor2: CENSOR2.on } : {}), ...(figure === 'moth' ? { moth2: MOTH2.on } : {}) });
    return true;
  }

  /**
   * THE FIGURES KEPT PACKED (PACKED): what of each is unpacked here, move by move. Its frames are read with LEFT_TO_PAINTER on
   * (render/render.ts), and each picture of it shown is told here (`shown`).
   */
  private packedFigs = new Map<MonsterFigure, PackHere>();

  /** Is this figure kept packed by its worker (its frames to be read as the painter's, and each shown told here)? */
  packs(figure: MonsterFigure): boolean {
    return this.state === 'on' && this.packedFigs.get(figure)?.packs === true;
  }

  /**
   * A PICTURE OF A FIGURE KEPT PACKED, SHOWN (render/render.ts, each time one is drawn): its move is wanted. Not unpacked here
   * yet, it is asked for, from the frame wanted on (`standIn`: the picture is a stand-in for one still coming, art/kit.ts
   * HEAVY.deferred: the frame asked for is the last of its asked for that was not here). And if what is unpacked here is over its
   * budget, the moves least lately shown are let go of.
   */
  shown(figure: MonsterFigure, s: Sprite, standIn: boolean): void {
    const pk = this.packedFigs.get(figure);
    if (!pk || pk.packs !== true) return;
    pk.shown++;
    let mv: PackMove | undefined;
    let from = 0;
    if (standIn) {
      pk.standIns++;
      if (pk.asked) {
        mv = pk.asked.mv;
        from = pk.asked.i;
      }
    }
    pk.asked = null;
    if (!mv) {
      const at = PACKED_AT.get(flipOrigin(s));
      if (!at) return;
      mv = pk.moves.get(`${at[0]},${at[1]}`);
      from = at[2];
    }
    if (!mv) return;
    mv.at = clockNow();
    if (!mv.asked) {
      const lane = this.lanes[0];
      if (!lane) return;
      mv.asked = true;
      pk.unpacks++;
      lane.worker.postMessage({ t: 'unpack', figure, v: mv.v, l: mv.l, from } satisfies Ask);
    }
    this.packedFits(figure, pk);
  }

  /** A packed figure's numbers (null: it is not one, or not on this floor). For the tests and for measuring. */
  packedStats(figure: MonsterFigure): PackedStats | null {
    const pk = this.packedFigs.get(figure);
    if (!pk) return null;
    let unpacked = 0;
    let moves = 0;
    for (const mv of pk.moves.values()) {
      unpacked += mv.held.size;
      if (mv.held.size) moves++;
    }
    const mb = (b: number): number => +(b / 1048576).toFixed(1);
    return { packs: pk.packs, frames: this.figures.get(figure) ? pk.packedN : 0, packed: pk.packedN, packedMB: mb(pk.packedBytes), kept: pk.kept, keptMB: mb(pk.keptBytes), unpacked, unpackedMB: mb(pk.bytes), moves, shown: pk.shown, standIns: pk.standIns, unpacks: pk.unpacks, letGo: pk.letGo };
  }

  /**
   * The moves of a packed figure, its art's own lists, known once its worker has said it packs it. Each frame not here yet keeps
   * its own lazy getter (art/kit.ts lazyFrames: shown a stand-in while the painter has it, LEFT_TO_PAINTER), wrapped so that the
   * one asked for is known (`asked`), and put back as its move is let go of (`letGo`). (Done here, not in art/kit.ts: the art's
   * code is the bakes' marks, tools/bake_heroes.mjs and the others, and a change to it is a new bake of every hero and monster.)
   */
  private packMoves(pk: PackHere, art: ActorArt): void {
    heroSides(art).forEach((set, v) =>
      framesOf(set).forEach((frames, l) => {
        const mv: PackMove = { v, l, frames, lazy: [], held: new Map(), bytes: 0, at: 0, asked: false };
        pk.moves.set(`${v},${l}`, mv);
        for (let i = 0; i < frames.length; i++) {
          const d = Object.getOwnPropertyDescriptor(frames, i);
          const own = d && typeof d.get === 'function' ? d.get : null;
          if (!own) continue;
          const lazy: PropertyDescriptor = {
            configurable: true,
            enumerable: true,
            get(): Sprite {
              pk.asked = { mv, i };
              return own.call(frames) as Sprite;
            },
          };
          Object.defineProperty(frames, i, lazy);
          mv.lazy[i] = lazy;
        }
      }),
    );
  }

  /**
   * A frame of a figure handed over, taken (true) or not wanted (false: its picture is the caller's to close). One kept packed:
   * the first frame of a move is held always; another only if its move is asked for now (one let go of may still have had
   * frames on their way).
   */
  private takeFrame(art: ActorArt, pk: PackHere | undefined, g: Given & { s: Sprite }): boolean {
    let mv: PackMove | undefined;
    if (pk?.packs) {
      mv = pk.moves.get(`${g.v},${g.l}`);
      if (g.i !== 0 && (!mv || !mv.asked)) return false;
    }
    if (!giveFrame(art, g.v, g.l, g.i, g.s)) return false;
    if (pk?.packs) {
      PACKED_AT.set(g.s, [g.v, g.l, g.i]);
      const room = roomOf(g.s);
      if (g.i === 0) {
        pk.kept++;
        pk.keptBytes += room;
      } else if (mv) {
        mv.held.set(g.i, g.s);
        mv.bytes += room;
        pk.bytes += room;
      }
    }
    return true;
  }

  /** What of a packed figure is unpacked here kept within its budget: the moves least lately shown let go of, never one shown just now. */
  private packedFits(figure: MonsterFigure, pk: PackHere): void {
    const most = (this.small ? PACKED.budgetMB.small : PACKED.budgetMB.big) * 1048576;
    if (pk.bytes <= most) return;
    const t = clockNow();
    const old: PackMove[] = [];
    for (const mv of pk.moves.values()) if (mv.asked && t - mv.at > PACKED.holdMs) old.push(mv);
    old.sort((a, b) => a.at - b.at);
    for (const mv of old) {
      if (pk.bytes <= most) break;
      this.letGo(figure, pk, mv);
    }
  }

  /** A packed figure's move let go of: its frames made lazy again (shown as stand-ins, asked for again when shown), their room given back. */
  private letGo(figure: MonsterFigure, pk: PackHere, mv: PackMove): void {
    for (const i of mv.held.keys()) {
      const d = Object.getOwnPropertyDescriptor(mv.frames, i);
      const was = d && 'value' in d ? (d.value as Sprite | undefined) : undefined;
      const lazy = mv.lazy[i];
      if (!was || !lazy) continue;
      // (lazy again: a stand-in shown for it, and it asked for again, when it is shown)
      Object.defineProperty(mv.frames, i, lazy);
      // (given back a moment on: whoever holds it this moment, a picture drawn this frame, has done with it by then)
      retireSprite(was, PACKED.giveBackMs);
    }
    pk.bytes -= mv.bytes;
    mv.bytes = 0;
    mv.held.clear();
    mv.asked = false;
    pk.letGo++;
    this.lanes[0]?.worker.postMessage({ t: 'unwant', figure, v: mv.v, l: mv.l } satisfies Ask);
  }

  /** A figure of this floor will not be shown again (the Chained One as he was before a chain broke): its pictures are let go of, and the painter stops painting them. */
  done(figure: MonsterFigure): void {
    const was = this.figures.get(figure);
    if (!was) return;
    this.figures.delete(figure);
    const drop: Ask = { t: 'drop', figure };
    // (its frames were the first worker's to paint: if it had not finished them, it never will)
    const lane = this.lanes[0];
    // (one kept packed: its worker keeps it no longer)
    const pk = this.packedFigs.get(figure);
    this.packedFigs.delete(figure);
    if (lane) {
      lane.worker.postMessage(drop);
      if (pk?.packs) {
        lane.holds = Math.max(0, lane.holds - 1);
        if (was.left === 0) {
          lane.open++;
          this.finished(lane);
        }
      }
      if (was.left !== 0) this.finished(lane);
    }
    this.bestiary().forget(figure);
  }

  /**
   * A FIGURE'S DEATH PAINTED NEXT (a boss nearing its end: render/render.ts). Its frames are painted in the order the game
   * would paint them ahead, its death last (bestiary paintOrder): a boss with many moves had not had its death painted by the
   * time it died, and every frame of its fall was painted where the game is played as it was shown, seconds of the game
   * crawling (measured 3 Nov 2026: two to ten seconds of painting in the eight after a boss of floors 2 to 20 died, on this
   * machine; 24.3's the same). So, asked once a figure: whatever worker paints it paints its death before the rest of it.
   */
  dieFirst(figure: MonsterFigure): void {
    if (this.state !== 'on' || this.dieAsked.has(figure)) return;
    if (!this.figures.has(figure) && !this.sideFigures.has(figure)) return;
    this.dieAsked.add(figure);
    for (const lane of [...this.lanes, this.groundLane]) lane?.worker.postMessage({ t: 'dieFirst', figure } satisfies Ask);
  }
  private dieAsked = new Set<MonsterFigure>();

  /** Is this figure's painting the painter's (a boss's, or another monster's by the side worker)? Its frames not painted yet may be left to it. */
  paints(figure: MonsterFigure): boolean {
    return this.state === 'on' && (this.figures.has(figure) || this.sideFigures.has(figure));
  }

  /** How many of a figure's frames the painter has still to hand over (0: all are here, or it was never asked for; -1: not begun). */
  left(figure: MonsterFigure): number {
    return this.figures.get(figure)?.left ?? 0;
  }

  /**
   * Have a film made (art/films.ts: its key). `soon`: before the floor's other films (the stairwell's
   * opening and the cage, which a boss's death needs, before the floor's moments); `now`, before the monsters' pictures
   * too. False: it will not be
   * (there is no painter, or the device has not the room for it).
   */
  film(key: string, soon = false, now = false): boolean {
    if (this.state !== 'on') return false;
    if (this.asked.has(key)) return true;
    if (this.small && filmRoom(key) > SMALL_ROOM) return false;
    const lane = this.lane(this.many - 1);
    if (!lane) return false;
    this.asked.add(key);
    // (`now`: before even the monsters' pictures: a small film the place shows as it is come into, EXITS' ways)
    this.ask(lane, { t: 'film', key, pri: now ? 0.5 : soon ? 2 : 3 });
    return true;
  }

  /** A film that has been made, or null: not yet (or never). */
  filmOf<T>(key: string): T | null {
    return (this.films.get(key) as T | undefined) ?? null;
  }

  /**
   * ACT 1: the ground of this floor is to be painted by the ground's worker: it is sent the floor (and keeps it until
   * the place is left). The floor's number, for its pieces; 0: there is no painter (the game paints the ground itself).
   */
  groundBegin(floor: Floor, land: Land, walls = 0): number {
    if (!this.warmGround()) return 0;
    this.ground = ++this.grounds;
    try {
      this.groundLane!.worker.postMessage({ t: 'ground', id: this.ground, floor, land, walls } satisfies Ask);
    } catch (err) {
      this.fail('ground', err);
      return 0;
    }
    return this.ground;
  }

  /** ACT 1: the ground's worker started ahead of need (it takes seconds), for a hero who has come as far as the descent. True: it is there. */
  warmGround(): boolean {
    if (this.state !== 'on' || !this.url) return false;
    if (!this.groundLane) {
      let worker: Worker;
      try {
        worker = new Worker(this.url);
      } catch (err) {
        this.fail('ground', err);
        return false;
      }
      const lane: Lane = { n: -1, worker, ready: false, open: 0, holds: 0 };
      worker.onmessage = (e: MessageEvent<Tell>) => this.toldGround(lane, e.data);
      worker.onerror = (e: ErrorEvent) => {
        e.preventDefault?.();
        if (this.groundLane === lane) this.fail('ground', e.message || 'error');
      };
      this.groundLane = lane;
      this.stats.workers++;
    }
    return true;
  }

  /**
   * The hero's pictures in that place to be painted ahead by the worker. True: the worker is up and has them in hand (the
   * game need not paint them ahead itself); false: the game goes on painting them ahead as before.
   */
  hero(cls: ClassId, place: HeroPlace): boolean {
    // (THE HEROES BAKED, render/baked.ts: where this hero in this place is baked, his pictures are taken from the bake, and
    // the worker is not asked to paint them; where they cannot be had, they are painted, as before)
    // (THE MAGE'S STAFF, art/staff_skins.ts: only the set of the staff she holds is kept, the others let go of first)
    // (and the Brawler's wraps, art/wrap_skins.ts: his groups are the Veteran's, as he is taken)
    this.baked?.holdOnly(cls, place, cls === 'brawler' && VETERAN.on);
    if (this.baked && this.baked.take(cls, place, cls === 'brawler' && VETERAN.on)) return true;
    if (!this.warmGround() || !this.groundLane || !this.groundLane.ready) return false;
    // (THE WARLOCK, as a man in a dungeon, his arm blazing, or the demon: all three in one order, the order he needs them in
    // (his lag, 30 Oct 2026): the first frame of each of his lists soon, before the floor's monsters (a frame of theirs is a
    // few thousandths of a second to paint, of his a tenth to half a second), so that none is painted where the game is
    // played; then the rest. The worker: warlock().)
    // (a unique tome's places, art/heroes.ts TOME_PLACES, as any hero's other places: below)
    if (cls === 'warlock' && place !== 'card' && place !== 'town' && tomeOfPlace(place) === null) {
      if (!this.heroAsked.has('warlock:all')) {
        this.heroAsked.add('warlock:all');
        const two = this.many >= 2 && this.startHeroLane();
        this.groundLane.open += 2;
        this.groundLane.worker.postMessage({ t: 'hero', cls, place: 'dungeon', pri: 1.8, warlock: two ? 'soonMan' : 'soon' } satisfies Ask);
        this.groundLane.worker.postMessage({ t: 'hero', cls, place: 'dungeon', pri: 30.5, warlock: two ? 'man' : 'rest' } satisfies Ask);
        if (two && this.heroLane) {
          this.heroLane.open++;
          this.heroLane.worker.postMessage({ t: 'hero', cls, place: 'demon', pri: 1, warlock: 'demon' } satisfies Ask);
        }
      }
      return true;
    }
    // (THE BRAWLER: the first frame of each of his combos soon, before the floor's monsters, a jab and a cross first: each is seconds
    // to make, and where none of one is painted his jab or cross stands in for it: art/brawler_art.ts. His word, 1 Nov 2026, 10:19:
    // “I had some stutter issues with the brawler loading his hold ability”)
    // (THE VETERAN, the Brawler made again while game/veteran.ts VETERAN is on: the worker has no switch of its own, so it is told
    // (`vet`). His stance's, his run's and every move's first frame soon, before the floor's monsters: art/veteran_art.ts)
    const vet = cls === 'brawler' && VETERAN.on;
    if (cls === 'brawler' && !vet && place !== 'card' && !this.heroAsked.has('brawler:soon')) {
      this.heroAsked.add('brawler:soon');
      this.groundLane.open++;
      this.groundLane.worker.postMessage({ t: 'hero', cls, place: 'dungeon', pri: 1.8, soon: true } satisfies Ask);
    }
    if (vet && place !== 'card' && !this.heroAsked.has('veteran:soon')) {
      this.heroAsked.add('veteran:soon');
      this.groundLane.open++;
      this.groundLane.worker.postMessage({ t: 'hero', cls, place: 'dungeon', pri: 1.8, soon: true, vet: true } satisfies Ask);
    }
    const key = `${cls}:${place}${vet ? ':vet' : ''}`;
    if (!this.heroAsked.has(key)) {
      this.heroAsked.add(key);
      this.groundLane.open++;
      // (the Warlock's demon before his arm blazing: it is the heavier by far, and its frames are not painted in the game: art/kit.ts HEAVY)
      // (a staff's or a bow's places, art/heroes.ts STAFF_PLACES, BOW_PLACES, as the town's and the dungeon's)
      const town = isTownPlace(place);
      const dungeon = !town && (place === 'dungeon' || place === 'axe' || place === 'hammer' || isSkinPlace(place));
      this.groundLane.worker.postMessage({ t: 'hero', cls, place, pri: place === 'card' ? 29 : town ? 30 : dungeon ? 31 : place === 'demon' ? 31.5 : 32, ...(vet ? { vet: true } : {}) } satisfies Ask);
    }
    return true;
  }

  /** The demon's worker started (Painter.heroLane). False: it could not be. */
  private startHeroLane(): boolean {
    if (this.heroLane) return true;
    if (this.state !== 'on' || !this.url) return false;
    let worker: Worker;
    try {
      worker = new Worker(this.url);
    } catch {
      return false;
    }
    const lane: Lane = { n: -2, worker, ready: false, open: 0, holds: 0 };
    worker.onmessage = (e: MessageEvent<Tell>) => this.toldHero(lane, e.data);
    worker.onerror = (e: ErrorEvent) => {
      e.preventDefault?.();
      this.stats.failed.push(`demon's worker: ${e.message || 'error'}`);
      this.heroLaneFailed(lane);
    };
    this.heroLane = lane;
    this.stats.workers++;
    this.heroWatch = setTimeout(() => {
      this.heroWatch = null;
      if (this.heroLane === lane && !lane.ready) {
        this.stats.failed.push("demon's worker: never ready");
        this.heroLaneFailed(lane);
      }
    }, READY_MS);
    return true;
  }

  private toldHero(lane: Lane, m: Tell): void {
    const mine = this.heroLane === lane;
    if (m.t === 'ready') {
      lane.ready = true;
      return;
    }
    if (m.t === 'heroFrames') {
      for (const g of m.list) {
        if (g.s) {
          if (mine && this.toHero && this.toHero(m.cls, m.place, g.v, g.l, g.i, g.s, m.vet)) this.heroFrames++;
          else (g.s.img as unknown as ImageBitmap).close();
        }
      }
      if (m.left === 0 && mine) this.endHeroLane();
      return;
    }
    if (m.t === 'fail') {
      this.stats.failed.push(`demon's worker, ${m.what}: ${m.why}`);
      if (mine) this.heroLaneFailed(lane);
    }
  }

  /** The demon's worker failed: ended, and its work given to the ground's worker. */
  private heroLaneFailed(lane: Lane): void {
    if (this.heroLane !== lane) return;
    this.endHeroLane();
    const g = this.groundLane;
    if (!g) return;
    g.open++;
    g.worker.postMessage({ t: 'hero', cls: 'warlock', place: 'demon', pri: 30.6, warlock: 'demon' } satisfies Ask);
  }

  private endHeroLane(): void {
    const lane = this.heroLane;
    if (this.heroWatch !== null) clearTimeout(this.heroWatch);
    this.heroWatch = null;
    if (!lane) return;
    lane.worker.onmessage = null;
    lane.worker.onerror = null;
    lane.worker.terminate();
    this.heroLane = null;
  }

  /**
   * A monster's pictures (one not heavy) to be painted ahead by the side worker. True: the worker is up and has them in
   * hand, or they are all here already (the game need not paint them ahead itself); false: the game goes on painting them
   * ahead as before. (Asking again is nothing.)
   */
  side(figure: MonsterFigure): boolean {
    const lane = this.groundLane;
    if (this.state !== 'on' || !lane || !lane.ready) return false;
    if (this.sideFigures.has(figure)) return true;
    // (a figure the game holds whole already, from the place before, is not painted again)
    if (allPainted(this.bestiary().of(figure))) {
      this.sideFigures.set(figure, { left: 0 });
      return true;
    }
    this.sideFigures.set(figure, { left: -1 });
    lane.open++;
    lane.worker.postMessage({ t: 'mob', figure, pri: 2, side: true, ...(figure === 'censor' ? { censor2: CENSOR2.on } : {}), ...(figure === 'moth' ? { moth2: MOTH2.on } : {}) } satisfies Ask);
    return true;
  }

  /** How many of a monster's frames the side worker has still to hand over (0: all are here, or it was never asked; -1: not begun). For the tests. */
  sideLeft(figure: MonsterFigure): number {
    return this.sideFigures.get(figure)?.left ?? 0;
  }

  /**
   * ACT 2, THE GATE WARD: the shells of a floor's houses walked into (render/act2_houses.ts) painted by the ground's worker, a
   * house at a time between the ground's pieces, each handed to `took` as it comes (`n` -1: they cannot be). False: there is no
   * ground's worker (the page paints them itself).
   */
  shells(id: number, land: Land, floor: Floor, took: (n: number, sh: { x0: number; y0: number; w: number; h: number }, bmp: ImageBitmap | null) => void, walls = false, near?: readonly [number, number]): boolean {
    if (!this.warmGround() || !this.groundLane) return false;
    try {
      // (wanted at 1.5: after the ground round the screen, before the monsters' pictures; the houses nearest `near` first)
      this.groundLane.worker.postMessage({ t: 'shells', id, floor, land, pri: 1.5, walls, near } satisfies Ask);
    } catch (err) {
      this.fail('ground', err);
      return false;
    }
    this.groundLane.open++;
    this.toShells = { id, took };
    return true;
  }

  /** ACT 1: the ground's worker is up and painting (until it is, a floor's ground is painted by the game, a little each frame, as before). */
  groundReady(): boolean {
    return this.state === 'on' && !!this.groundLane && this.groundLane.ready;
  }

  /** ACT 1: a piece of this floor's ground, wanted (`pri`: the lower the sooner; asked again, sooner than it was: the worker paints it once). False: there is no ground's worker. */
  groundPiece(id: number, i: number, j: number, pri: number): boolean {
    const lane = this.groundLane;
    if (this.state !== 'on' || !lane || id !== this.ground) return false;
    lane.open++;
    lane.worker.postMessage({ t: 'piece', id, i, j, pri } satisfies Ask);
    return true;
  }

  private toldGround(lane: Lane, m: Tell): void {
    if (m.t === 'ready') {
      lane.ready = true;
      return;
    }
    if (m.t === 'piece') {
      lane.open = Math.max(0, lane.open - 1);
      if (this.groundLane === lane && m.id === this.ground && this.toGround) this.toGround(m.id, m.i, m.j, m.bmp, m.ms, m.walls, m.flow);
      else {
        m.bmp.close();
        for (const b of m.walls ?? []) b.img.close();
        for (const f of m.flow?.frames ?? []) f.close();
      }
      return;
    }
    if (m.t === 'shell') {
      if (m.last || m.n < 0) lane.open = Math.max(0, lane.open - 1);
      const to = this.groundLane === lane && this.toShells && this.toShells.id === m.id ? this.toShells : null;
      if (to) to.took(m.n, m, m.bmp);
      else m.bmp?.close();
      return;
    }
    if (m.t === 'frames') {
      const want = this.groundLane === lane ? this.sideFigures.get(m.figure) : undefined;
      const art = want ? this.bestiary().of(m.figure) : null;
      for (const g of m.list) {
        if (g.s) {
          if (art && giveFrame(art, g.v, g.l, g.i, g.s)) this.sideFrames++;
          else (g.s.img as unknown as ImageBitmap).close();
        } else if (g.same && art) {
          const from = heroSides(art)[g.same[0]] ? framesOf(heroSides(art)[g.same[0]])[g.same[1]] : undefined;
          const d = from ? Object.getOwnPropertyDescriptor(from, g.same[2]) : undefined;
          if (d && 'value' in d && d.value) giveFrame(art, g.v, g.l, g.i, d.value as Sprite);
        }
      }
      if (want) {
        if (want.left !== 0 && m.left === 0) lane.open = Math.max(0, lane.open - 1);
        want.left = m.left;
      }
      return;
    }
    if (m.t === 'heroFrames') {
      const mine = this.groundLane === lane;
      for (const g of m.list) {
        if (g.s) {
          if (mine && this.toHero && this.toHero(m.cls, m.place, g.v, g.l, g.i, g.s, m.vet)) this.heroFrames++;
          else (g.s.img as unknown as ImageBitmap).close();
        }
      }
      if (m.left === 0) lane.open = Math.max(0, lane.open - 1);
      return;
    }
    if (m.t === 'fail') {
      this.stats.failed.push(`${m.what}: ${m.why}`);
      if (this.groundLane === lane) this.fail(m.what, m.why);
    }
  }

  /** Is anything asked for still to come? (For the tests.) */
  busy(): boolean {
    return this.lanes.some((l) => !!l && l.open > 0);
  }

  private ask(lane: Lane, ask: Ask): void {
    lane.open++;
    lane.worker.postMessage(ask);
  }

  /** The worker of that number, made if it is not there. */
  private lane(n: number): Lane | null {
    if (this.state !== 'on' || !this.url) return null;
    const have = this.lanes[n];
    if (have) return have;
    let worker: Worker;
    try {
      worker = new Worker(this.url);
    } catch (err) {
      this.fail('worker', err);
      return null;
    }
    const lane: Lane = { n, worker, ready: false, open: 0, holds: 0 };
    worker.onmessage = (e: MessageEvent<Tell>) => this.told(lane, e.data);
    worker.onerror = (e: ErrorEvent) => {
      e.preventDefault?.();
      if (this.lanes[n] === lane) this.fail('worker', e.message || 'error');
    };
    this.lanes[n] = lane;
    this.stats.workers++;
    if (this.watchdog === null) {
      this.watchdog = setTimeout(() => {
        this.watchdog = null;
        if (this.lanes.some((l) => !!l && !l.ready)) this.fail('worker', 'never ready');
      }, READY_MS);
    }
    return lane;
  }

  /** A worker has finished one of the things asked of it. With nothing left to do it is ended: what it holds (the art's own keeping of what it made, and its working room) is given back. */
  private finished(lane: Lane): void {
    lane.open--;
    // (one that keeps a figure packed for the page is kept, its work done: ended, what it packed would be gone)
    if (lane.open > 0 || lane.holds > 0 || this.lanes[lane.n] !== lane) return;
    lane.worker.onmessage = null;
    lane.worker.onerror = null;
    lane.worker.terminate();
    this.lanes[lane.n] = null;
  }

  private told(lane: Lane, m: Tell): void {
    // (a worker that has been ended may still have had something on its way: it is not wanted)
    const mine = this.lanes[lane.n] === lane;
    if (m.t === 'ready') {
      lane.ready = true;
      return;
    }
    if (m.t === 'frames') {
      const want = mine ? this.figures.get(m.figure) : undefined;
      const art = want ? this.bestiary().of(m.figure) : null;
      // (one kept packed, PACKED: whether its worker packs it, as it says with its first frames; and how far it has packed)
      const pk = want ? this.packedFigs.get(m.figure) : undefined;
      if (pk && art) {
        if (pk.packs === null && m.packs !== undefined) {
          pk.packs = m.packs;
          if (m.packs) {
            this.packMoves(pk, art);
            lane.holds++;
          }
        }
        if (m.packed !== undefined) pk.packedN = m.packed;
        if (m.packedBytes !== undefined) pk.packedBytes = m.packedBytes;
      }
      for (const g of m.list) {
        if (g.s) {
          if (art && this.takeFrame(art, pk, g as Given & { s: Sprite })) this.stats.frames++;
          else {
            (g.s.img as unknown as ImageBitmap).close();
            if (art && !pk?.packs) this.stats.late++;
          }
        } else if (g.same && art && !(pk?.packs && g.i !== 0)) {
          // (the same picture as another frame, which is here: the painter's, or the game's own)
          const from = heroSides(art)[g.same[0]] ? framesOf(heroSides(art)[g.same[0]])[g.same[1]] : undefined;
          const d = from ? Object.getOwnPropertyDescriptor(from, g.same[2]) : undefined;
          if (d && 'value' in d && d.value) giveFrame(art, g.v, g.l, g.i, d.value as Sprite);
        }
      }
      if (want) {
        if (m.left === 0 && want.left !== 0) this.finished(lane);
        want.left = m.left;
      }
      if (pk) this.packedFits(m.figure, pk);
      return;
    }
    if (m.t === 'unpacked') {
      const pk = mine && this.figures.has(m.figure) ? this.packedFigs.get(m.figure) : undefined;
      const art = pk ? this.bestiary().of(m.figure) : null;
      for (const g of m.list) if (g.s && !(art && this.takeFrame(art, pk, g as Given & { s: Sprite }))) (g.s.img as unknown as ImageBitmap).close();
      if (pk) this.packedFits(m.figure, pk);
      return;
    }
    if (m.t === 'film') {
      if (!mine || !this.asked.has(m.key)) {
        eachSprite(m.film, (s) => (s.img as unknown as ImageBitmap).close());
        return;
      }
      this.films.set(m.key, m.film);
      this.stats.films[m.key] = Math.round(m.ms);
      this.finished(lane);
      return;
    }
    // (a piece of ground, or a hero's frames, are the ground worker's: none comes to these lanes)
    if (m.t === 'piece') {
      m.bmp.close();
      for (const b of m.walls ?? []) b.img.close();
      for (const f of m.flow?.frames ?? []) f.close();
      return;
    }
    if (m.t === 'heroFrames') {
      for (const g of m.list) if (g.s) (g.s.img as unknown as ImageBitmap).close();
      return;
    }
    if (m.t === 'shell') {
      m.bmp?.close();
      return;
    }
    // (a film that could not be made is done without; a worker that cannot paint at all is no painter)
    this.stats.failed.push(`${m.what}: ${m.why}`);
    if (!mine) return;
    if (m.what.startsWith('film ')) this.finished(lane);
    else this.fail(m.what, m.why);
  }

  private end(keepGround = false): void {
    for (const lane of this.lanes) {
      if (!lane) continue;
      lane.worker.onmessage = null;
      lane.worker.onerror = null;
      lane.worker.terminate();
    }
    this.lanes = [];
    if (this.groundLane && !keepGround) {
      this.groundLane.worker.onmessage = null;
      this.groundLane.worker.onerror = null;
      this.groundLane.worker.terminate();
      this.groundLane = null;
      this.ground = 0;
      this.heroAsked.clear();
      this.endHeroLane();
    }
    if (this.watchdog !== null) clearTimeout(this.watchdog);
    this.watchdog = null;
  }

  /** The painter cannot be had: from here on the game paints for itself. (What has been handed over is kept.) */
  private fail(what: string, err: unknown): void {
    this.stats.failed.push(`${what}: ${err instanceof Error ? err.message : String(err)}`);
    this.state = 'off';
    this.end();
    // (the figures are the game's to paint now; it is told so by `mob` and `side` saying false)
    this.figures.clear();
    this.sideFigures.clear();
    this.dieAsked.clear();
    // (a figure kept packed: its frames unpacked here stay; those not are the game's to paint, as before)
    this.packedFigs.clear();
  }
}

/** Every sprite in a film (or in anything made of lists and plain things), each once. */
export function eachSprite(v: unknown, f: (s: Sprite) => void, seen = new Set<unknown>()): void {
  if (!v || typeof v !== 'object' || seen.has(v)) return;
  seen.add(v);
  if (isSprite(v)) {
    f(v);
    return;
  }
  if (Array.isArray(v)) {
    for (const x of v) eachSprite(x, f, seen);
    return;
  }
  if (ArrayBuffer.isView(v)) return;
  for (const x of Object.values(v as Record<string, unknown>)) eachSprite(x, f, seen);
}

// ---------------------------------------------------------------------------------------------------
// THE WORKER'S SIDE

type Canvas2 = { width: number; height: number; getContext(kind: '2d'): CanvasRenderingContext2D | null; transferToImageBitmap(): ImageBitmap };

/** A sprite whose picture has been handed over already (its canvas left empty). */
function emptied(s: Sprite): boolean {
  const cv = s.img as unknown as Canvas2;
  return cv.width === 0 || cv.height === 0;
}

/** Is every frame of a figure painted (none still waiting to be painted the first time it is shown)? */
function allPainted(art: ActorArt): boolean {
  const lists = heroSides(art).map(framesOf);
  for (const [v, l, i] of paintOrder(art)) {
    const d = Object.getOwnPropertyDescriptor(lists[v][l], i);
    if (d && typeof d.get === 'function') return false;
  }
  return true;
}

/** The sprite with its picture as one that can be handed over (the canvas it was painted on is left empty). */
function shipped(s: Sprite, transfer: Transferable[]): Sprite {
  const cv = s.img as unknown as Canvas2;
  const img = cv.transferToImageBitmap();
  cv.width = 0;
  cv.height = 0;
  transfer.push(img);
  return { ...s, img: img as unknown as HTMLCanvasElement };
}

/**
 * The sprite cut down to what is painted in it, on whole game pixels (so it is laid down where it was),
 * as a picture that can be handed over. (A film's frames are all the size of the biggest.)
 */
function cut(s: Sprite, transfer: Transferable[]): Sprite {
  const cv = s.img as unknown as Canvas2;
  const d = s.density ?? 1;
  const W = cv.width;
  const H = cv.height;
  const data = W > 0 && H > 0 ? cv.getContext('2d')?.getImageData(0, 0, W, H).data : undefined;
  let x0 = 0;
  let y0 = 0;
  let x1 = d;
  let y1 = d;
  if (data) {
    const a = new Uint32Array(data.buffer, data.byteOffset, W * H);
    const rowHas = (y: number): boolean => {
      for (let i = y * W, e = i + W; i < e; i++) if (a[i] !== 0) return true;
      return false;
    };
    let top = 0;
    while (top < H && !rowHas(top)) top++;
    if (top < H) {
      let bottom = H - 1;
      while (bottom > top && !rowHas(bottom)) bottom--;
      let left = W;
      let right = -1;
      for (let y = top; y <= bottom; y++) {
        const r = y * W;
        for (let x = 0; x < left; x++) {
          if (a[r + x] !== 0) {
            left = x;
            break;
          }
        }
        for (let x = W - 1; x > right; x--) {
          if (a[r + x] !== 0) {
            right = x;
            break;
          }
        }
      }
      x0 = Math.floor(left / d) * d;
      y0 = Math.floor(top / d) * d;
      x1 = Math.min(W, Math.ceil((right + 1) / d) * d);
      y1 = Math.min(H, Math.ceil((bottom + 1) / d) * d);
    }
  }
  const w = Math.max(1, x1 - x0);
  const h = Math.max(1, y1 - y0);
  const out = new OffscreenCanvas(w, h);
  if (data) (out.getContext('2d') as unknown as CanvasRenderingContext2D).drawImage(cv as unknown as CanvasImageSource, x0, y0, w, h, 0, 0, w, h);
  const img = out.transferToImageBitmap();
  transfer.push(img);
  const dx = x0 / d;
  const dy = y0 / d;
  const moved = (l: Light): Light => ({ ...l, x: l.x - dx, y: l.y - dy });
  const t: Sprite = { ...s, img: img as unknown as HTMLCanvasElement, w: w / d, h: h / d, ax: s.ax - dx, ay: s.ay - dy };
  if (s.lights) t.lights = s.lights.map(moved);
  if (s.aura) t.aura = moved(s.aura);
  if (s.tails) t.tails = s.tails.map((r) => ({ ...r, x: r.x - dx, y: r.y - dy }));
  if (s.charge) t.charge = { ...s.charge, x: s.charge.x - dx, y: s.charge.y - dy };
  return t;
}

/** The lists of a film that are its frames (and not what is there before and after, which may be a picture of the floor's that other films show too). */
const FILM_FRAMES = ['frames', 'back', 'front'];

/**
 * A film as it is handed over: every picture in it cut down, a picture that is in it twice still one
 * picture. The canvases its frames were painted on are emptied (they are the film's own, and the room
 * they take is most of what the worker holds).
 */
function packed(film: unknown, transfer: Transferable[]): unknown {
  const made = new Map<Sprite, Sprite>();
  const own = new Set<Sprite>();
  const walk = (v: unknown, frames: boolean): unknown => {
    if (!v || typeof v !== 'object') return v;
    if (isSprite(v)) {
      if (frames) own.add(v);
      let t = made.get(v);
      if (!t) {
        t = cut(v, transfer);
        made.set(v, t);
      }
      return t;
    }
    if (Array.isArray(v)) return v.map((x) => walk(x, frames));
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v as Record<string, unknown>)) out[k] = walk(x, frames || FILM_FRAMES.includes(k));
    return out;
  };
  const out = walk(film, false);
  for (const s of own) {
    const cv = s.img as unknown as Canvas2;
    cv.width = 0;
    cv.height = 0;
  }
  return out;
}

/** The game's script, running as a painter's worker (main.ts): it paints what it is asked for, the most wanted first, and hands it over. */
export function paintWorkerMain(): void {
  const scope = self as unknown as { postMessage(m: Tell, transfer?: Transferable[]): void; onmessage: ((e: MessageEvent<Ask>) => void) | null };
  const bestiary = makeBestiary();
  interface Job {
    ask: Exclude<Ask, { t: 'drop' } | { t: 'ground' } | { t: 'dieFirst' } | { t: 'unpack' } | { t: 'unwant' }>;
    seq: number;
    run?: Generator<void, void, void>;
  }
  const jobs: Job[] = [];
  let seq = 0;
  let going = false;
  /** ACT 1: the floor whose ground this worker paints, and its terrain (and which floor it is: ACT 2, for the Gate Ward's shells). */
  // (THE HIGH CITY, FLOOR 16: `paint`, how its pieces are painted: render/outdoor.ts groundPainter)
  let ground: { id: number; T: Terrain; key: string; stands: ((x: number, y: number) => boolean) | null; near: ((x: number, y: number) => boolean) | null; rows: Rows | null; flow: FlowLayer | null; paint: typeof paintTerrain } | null = null;
  const keyOf = (land: Land, floor: Floor): string => `${land.kind}:${land.depth}:${land.seed}:${floor.w}x${floor.h}`;

  /** (ACT 2, THE GATE WARD) A floor's houses' shells, a house a step, each handed over as it is painted (render/act2_houses.ts). */
  function* shells(ask: { id: number; floor: Floor; land: Land; walls?: boolean; near?: readonly [number, number] }): Generator<void, void, void> {
    const open = ground && ground.key === keyOf(ask.land, ask.floor) ? ground.T : landTerrain(ask.land, ask.floor, !!ask.walls);
    const mk = shellMaker(gateWardLand(ask.land, ask.floor, !!ask.walls), open, !!ask.walls);
    if (mk.count === 0) scope.postMessage({ t: 'shell', id: ask.id, n: -1, x0: 0, y0: 0, w: 0, h: 0, bmp: null, ms: 0, last: true });
    // (the houses nearest where the hero came in first)
    const houses = ask.land.houses ?? [];
    const order = houses.map((_, n) => n);
    const near = ask.near;
    if (near) {
      const far = (n: number): number => Math.hypot((houses[n].room[0] + houses[n].room[2]) / 2 - near[0], (houses[n].room[1] + houses[n].room[3]) / 2 - near[1]);
      order.sort((a, b) => far(a) - far(b));
    }
    for (let k = 0; k < mk.count; k++) {
      const n = order[k] ?? k;
      yield;
      const t0 = performance.now();
      const sh = mk.make(n);
      const cv = new OffscreenCanvas(sh.w, sh.h);
      (cv.getContext('2d') as unknown as CanvasRenderingContext2D).putImageData(new ImageData(sh.rgba, sh.w, sh.h), 0, 0);
      const bmp = cv.transferToImageBitmap();
      scope.postMessage({ t: 'shell', id: ask.id, n, x0: sh.x0, y0: sh.y0, w: sh.w, h: sh.h, bmp, ms: performance.now() - t0, last: k === mk.count - 1 }, [bmp]);
    }
  }
  /** The heroes' pictures, made here as the page makes them (art/heroes3.ts), the first time they are asked for. */
  let heroArt: ReturnType<typeof makeHeroArt3> | null = null;

  /** A hero's frames in a place, painted and handed over a few at a time, in the order the page paints them ahead. */
  function* hero(cls: ClassId, place: HeroPlace, soon = false, vet = false): Generator<void, void, void> {
    heroArt ??= makeHeroArt3();
    const art = heroArt.of(cls, { ...lookOfPlace(place), vet });
    // (every side he has: two, or for a hero painted from eight (art/sides.ts), eight)
    const lists = heroSides(art).map((s) => heroLists(s));
    const V = lists.length;
    const order: [number, number, number][] = [];
    if (vet && place !== 'card') {
      // THE VETERAN (art/veteran_art.ts): every frame of his a few tenths of a second to paint. SOON: the first frame of his
      // stance, his run, and every move of his, both ways (a list with none painted stands on his stance where the game is
      // played: never one painted there). Then the rest: his run whole, then his stance and every move coarse to fine (a frame
      // in eight, then in four, in two, the rest: a move not here yet is shown by the nearest frame of it that is), the most
      // thrown first, his action lines (art/veteran_fx_art.ts) whole after the first pass; then struck, his fall, and the
      // strikes' half-frames.
      const idx = (l: readonly unknown[] | undefined): number => (l ? lists[0].indexOf(l as never) : -1);
      const stand = [idx(art.front.idle), idx(art.front.walk)].filter((l) => l >= 0);
      const moves = VET_LISTS.map((id) => idx(art.front.clips?.vet?.[id]?.frames)).filter((l) => l >= 0);
      const fx = VET_LISTS.flatMap((id) => (['front', 'ground', 'behind'] as const).map((k) => idx(art.front.clips?.vetFx?.[id]?.[k]))).filter((l) => l >= 0);
      const after = [idx(art.front.clips?.reel?.frames), idx(art.front.clips?.fall?.frames), ...VET_LISTS.map((id) => idx(art.front.clips?.vetHalves?.[id]?.frames))].filter((l) => l >= 0);
      const all = [...stand, ...moves, ...after];
      if (soon) {
        for (const l of [...stand, ...moves]) for (let v = 0; v < V; v++) if (lists[v][l].length) order.push([v, l, 0]);
      } else {
        const seen = new Set<string>();
        const add = (v: number, l: number, i: number): void => {
          if (seen.has(`${v}:${l}:${i}`)) return;
          seen.add(`${v}:${l}:${i}`);
          order.push([v, l, i]);
        };
        for (const l of all) for (let v = 0; v < V; v++) if (lists[v][l].length) add(v, l, 0);
        // (his run whole: it is seen the most; then his stance and every move a frame in eight; his action lines whole, a tenth
        // of his frames' time to paint (a frame of them not here yet is not shown at all where the game is played); then the
        // stance and the moves a frame in four, in two, the rest)
        const walk = stand.length > 1 ? [stand[1]] : [];
        for (const l of walk) for (let v = 0; v < V; v++) for (let i = 0; i < lists[v][l].length; i++) add(v, l, i);
        for (const step of [8, 4, 2, 1]) {
          for (const l of [...stand, ...moves]) for (let v = 0; v < V; v++) for (let i = 0; i < lists[v][l].length; i += step) add(v, l, i);
          if (step === 8) for (const l of fx) for (let v = 0; v < V; v++) for (let i = 0; i < lists[v][l].length; i++) add(v, l, i);
        }
        for (const l of after) for (let v = 0; v < V; v++) for (let i = 0; i < lists[v][l].length; i++) add(v, l, i);
      }
    } else if (soon) {
      // (SOON: the first frame of each of his combos, both ways, by how often they are thrown: one press, two, three; a hold first)
      const punches = art.front.clips?.punches;
      const keys = Object.keys(punches ?? {}).sort((a, b) => a.length - b.length || (a < b ? -1 : a > b ? 1 : 0));
      for (const key of keys) {
        const l = lists[0].indexOf(punches![key].frames);
        if (l >= 0) for (let v = 0; v < V; v++) if (lists[v][l].length) order.push([v, l, 0]);
      }
    } else if (place === 'card') {
      // ON A CLASS CARD (ui/panels.ts; the owner, 31 Oct 2026, 18:23: "Can you animate the tinkerer and the brawler on the
      // character select screen in the test version"): only what a card shows, the front, standing and running; every eighth
      // frame first, then every fourth, and so on, so that each figure moves within a second or two and grows smooth as the
      // rest come in (a frame not here yet is shown as the nearest that is: art/kit.ts LEFT_TO_PAINTER). Before, every list of
      // a hero was painted, both ways, one hero after another: the Tinkerer's card waited on the Warlock's 610 frames.
      const shown = [lists[0].indexOf(art.front.idle), lists[0].indexOf(art.front.walk)].filter((l) => l >= 0);
      const seen = new Set<string>();
      for (const step of [8, 4, 2, 1]) {
        for (const l of shown) {
          for (let i = 0; i < lists[0][l].length; i += step) {
            if (seen.has(`${l}:${i}`)) continue;
            seen.add(`${l}:${i}`);
            order.push([0, l, i]);
          }
        }
      }
    } else {
      // (STANDING AND RUNNING, then THE FIRST FRAME OF EVERY OTHER LIST, both ways, then the rest: a list with none painted is painted where the game is played,
      // the frame asked for, and a frame of the new classes' is a tenth of a second and more, a Brawler's combo's first seconds; his
      // word, 1 Nov 2026, 10:19: “I had some stutter issues with the brawler loading his hold ability”)
      // (standing and running whole before anything: what is seen most)
      const seenMost = [lists[0].indexOf(art.front.idle), lists[0].indexOf(art.front.walk)].filter((l) => l >= 0);
      for (const l of seenMost) for (let v = 0; v < V; v++) for (let i = 0; i < lists[v][l].length; i++) order.push([v, l, i]);
      for (let l = 0; l < lists[0].length; l++) if (!seenMost.includes(l)) for (let v = 0; v < V; v++) if (lists[v][l].length) order.push([v, l, 0]);
      for (let l = 0; l < lists[0].length; l++) if (!seenMost.includes(l)) for (let v = 0; v < V; v++) for (let i = 1; i < lists[v][l].length; i++) order.push([v, l, i]);
    }
    const sent = new Set<Sprite>();
    let list: Given[] = [];
    let transfer: Transferable[] = [];
    let t0 = performance.now();
    const said = vet ? { vet: true } : {};
    if (order.length === 0) scope.postMessage({ t: 'heroFrames', cls, place, list, left: 0, ...said });
    for (let n = 0; n < order.length; n++) {
      const [v, l, i] = order[n];
      const s = lists[v][l][i];
      // (a frame that is in two lists is sent once: the page takes in the first)
      if (!sent.has(s) && !emptied(s)) {
        sent.add(s);
        list.push({ v, l, i, s: shipped(s, transfer) });
      }
      const last = n === order.length - 1;
      if (last || performance.now() - t0 >= CHUNK_MS) {
        scope.postMessage({ t: 'heroFrames', cls, place, list, left: order.length - 1 - n, ...said }, transfer);
        list = [];
        transfer = [];
        if (!last) yield;
        t0 = performance.now();
      }
    }
  }

  /**
   * THE WARLOCK'S FRAMES, his three places in one order (his lag, 30 Oct 2026: "Changing into the demon,Casting spells"; every
   * frame of his is left to this worker while the game is played, art/warlock_art.ts HEAVY_MAN). 'soon': the first frame of
   * every list of him as a man, in a dungeon and with his arm blazing, and of the demon (a list with none painted is painted
   * where the game is played, the frame asked for: the demon's, half a second each, were the stop as he changed). Then what he
   * does most, as a man (his bolt, running, his curse, standing, his smoke step), blazing (the same), the change, and the demon
   * (running, raking, Damning, standing, his step), a little of each at a time: every eighth frame, then every fourth, every
   * other, and the rest. A frame not here yet is shown as the nearest of its list that is (art/kit.ts HEAVY), so every move of
   * his is seen soon, roughly at first. 'rest', in one worker: the man every eighth and every fourth frame; blazing, the change
   * and the demon every eighth; the man whole; blazing, the change and the demon every fourth; blazing whole; the change and
   * the demon whole; then all the rest. Where there are cores for two workers (Painter.heroLane): 'man', in the ground's
   * worker, the man and blazing so; 'demon', in the other, the change and the demon so. (His word, 31 Oct 2026, 20:07:
   * "Warlock still has massive performance issues with animations loading correctly", 20:08: "Show up late mostly". Before,
   * each list was painted whole, one after another, in one worker: his standing, 132 frames, before his running or his bolt;
   * the demon minutes after.) A frame already handed over is not painted again.
   */
  function* warlock(part: WarlockPart): Generator<void, void, void> {
    heroArt ??= makeHeroArt3();
    const art = heroArt;
    const places: HeroPlace[] = ['dungeon', 'blaze', 'demon'];
    const sets = places.map((p) => {
      const a = art.of('warlock', lookOfPlace(p));
      return [a.front, a.back] as const;
    });
    const lists = sets.map(([f, b]) => [heroLists(f), heroLists(b)]);
    const order: [number, number, number, number][] = [];
    const seen = new Set<string>();
    const add = (p: number, l: number, upTo: number): void => {
      if (l < 0) return;
      for (let v = 0; v < 2; v++) {
        const L = lists[p][v][l];
        for (let i = 0; i < Math.min(upTo, L.length); i++) {
          const k = `${p}:${v}:${l}:${i}`;
          if (!seen.has(k)) {
            seen.add(k);
            order.push([p, v, l, i]);
          }
        }
      }
    };
    const firsts = (p: number): void => {
      for (let l = 0; l < lists[p][0].length; l++) add(p, l, 1);
    };
    const at = (p: number, pick: (a: AnimSet) => Sprite[] | undefined): number => {
      const L = pick(sets[p][0]);
      return L && L.length ? lists[p][0].indexOf(L) : -1;
    };
    if (part === 'soon' || part === 'soonMan') {
      firsts(0);
      firsts(1);
      if (part === 'soon') firsts(2);
    } else {
      // (what he does most: as a man, and blazing, M and B; the change, C; the demon, D)
      const most: ((a: AnimSet) => Sprite[] | undefined)[] = [(a) => a.clips?.attack?.frames, (a) => a.walk, (a) => a.clips?.heavy?.frames, (a) => a.idle, (a) => a.clips?.leap?.frames, (a) => a.clips?.land?.frames];
      const demonMost: ((a: AnimSet) => Sprite[] | undefined)[] = [(a) => a.walk, (a) => a.clips?.attack?.frames, (a) => a.clips?.attack2?.frames, (a) => a.clips?.heavy?.frames, (a) => a.idle, (a) => a.clips?.leap?.frames, (a) => a.clips?.land?.frames, (a) => a.clips?.change?.frames];
      const M = most.map((pick) => [0, at(0, pick)] as [number, number]);
      const B = most.map((pick) => [1, at(1, pick)] as [number, number]);
      // (THE CHANGE AS IT IS SEEN: his pact is full as he changes, so his arm blazes, and it is the blazing set's change that is
      // shown (render/render.ts, the hero's look). Till now the plain set's was painted early, and the one seen came last of
      // all: his word of 30 Oct, "Changing into the demon". The plain set's, never seen so far as the main chat can find, last.)
      const changeAt = at(0, (a) => a.clips?.change?.frames);
      const C: [number, number][] = [[1, at(1, (a) => a.clips?.change?.frames)]];
      const D = demonMost.map((pick) => [2, at(2, pick)] as [number, number]);
      // (every step-th frame of each of those lists, both ways)
      const every = (G: [number, number][], step: number): void => {
        for (const [p, l] of G) {
          if (l < 0) continue;
          for (let v = 0; v < 2; v++) {
            const L = lists[p][v][l];
            for (let i = 0; i < L.length; i += step) {
              const k = `${p}:${v}:${l}:${i}`;
              if (!seen.has(k)) {
                seen.add(k);
                order.push([p, v, l, i]);
              }
            }
          }
        }
      };
      const rest = (p: number, but = -1): void => {
        for (let l = 0; l < lists[p][0].length; l++) if (l !== but) add(p, l, Infinity);
      };
      if (part === 'man') {
        // (as a man: every eighth frame, then every fourth; blazing, every eighth; then the man whole, and blazing whole)
        every(M, 8);
        every(M, 4);
        every(B, 8);
        every(M, 2);
        every(M, 1);
        for (const step of [4, 2, 1]) every(B, step);
        rest(0, changeAt);
        rest(1, C[0][1]);
        add(0, changeAt, Infinity);
      } else if (part === 'demon') {
        firsts(2);
        every(C, 1 << 30);
        for (const step of [8, 4, 2, 1]) every([...C, ...D], step);
        rest(2);
      } else {
        every(M, 8);
        every(M, 4);
        every([...B, ...C, ...D], 8);
        every(M, 2);
        every(M, 1);
        every([...B, ...C, ...D], 4);
        every(B, 2);
        every(B, 1);
        every([...C, ...D], 2);
        every([...C, ...D], 1);
        rest(0, changeAt);
        rest(1);
        rest(2);
        add(0, changeAt, Infinity);
      }
    }
    const out = new Map<number, { list: Given[]; transfer: Transferable[] }>();
    let t0 = performance.now();
    for (let n = 0; n < order.length; n++) {
      const [p, v, l, i] = order[n];
      const s = lists[p][v][l][i];
      if (!emptied(s)) {
        let o = out.get(p);
        if (!o) out.set(p, (o = { list: [], transfer: [] }));
        o.list.push({ v, l, i, s: shipped(s, o.transfer) });
      }
      const last = n === order.length - 1;
      if (last || performance.now() - t0 >= CHUNK_MS) {
        for (const [q, o] of out) scope.postMessage({ t: 'heroFrames', cls: 'warlock', place: places[q], list: o.list, left: 1 }, o.transfer);
        out.clear();
        if (!last) yield;
        t0 = performance.now();
      }
    }
    // (the one word that the job is done)
    scope.postMessage({ t: 'heroFrames', cls: 'warlock', place: 'dungeon', list: [], left: 0 });
  }

  /** The figures whose death is to be painted next (Painter.dieFirst). */
  const dieSoon = new Set<MonsterFigure>();
  /**
   * THE FIGURES KEPT PACKED HERE (PACKED): each frame packed as it is painted (a PNG); the moves the page wants unpacked now
   * (`wanted`, by "v,l"); those it asked for that are not all painted yet, to be painted next (`soon`); and each move's
   * unpacking's turn (`gen`: an unpacking still going stops when its move is asked for again or let go of).
   */
  interface PackedFrame {
    blob: Blob | null;
    coming: Promise<Blob | null> | null;
    parts: Omit<Sprite, 'img'>;
    /** The same picture as this frame ("v,l,i"). */
    same?: string;
  }
  interface Packs {
    figure: MonsterFigure;
    lens: number[][];
    frames: Map<string, PackedFrame>;
    wanted: Set<string>;
    soon: string[];
    gen: Map<string, number>;
    n: number;
    bytes: number;
  }
  const packs = new Map<MonsterFigure, Packs>();
  // (a PNG made of a canvas, and a picture of a PNG, beside the game: where either cannot be had, every frame is handed over, as before)
  const canPack = typeof OffscreenCanvas !== 'undefined' && typeof (OffscreenCanvas.prototype as unknown as { convertToBlob?: unknown }).convertToBlob === 'function' && typeof createImageBitmap === 'function';
  /** A frame packed: its picture made a PNG (a copy taken now), its canvas emptied once that is done unless `keep`. */
  const pack = (pk: Packs, s: Sprite, keep: boolean): PackedFrame => {
    const cv = s.img as unknown as OffscreenCanvas;
    const { img: _img, ...parts } = s;
    void _img;
    const f: PackedFrame = { blob: null, coming: null, parts };
    f.coming = cv.convertToBlob({ type: 'image/png' }).then(
      (b) => {
        f.blob = b;
        f.coming = null;
        pk.n++;
        pk.bytes += b.size;
        if (!keep) {
          cv.width = 0;
          cv.height = 0;
        }
        return b;
      },
      () => {
        f.coming = null;
        return null;
      },
    );
    return f;
  };
  /**
   * How many moves are being unpacked now: while any is, the painting waits (a frame of the Moth is 130 to 360 ms of painting
   * in one go, and an unpacked frame waiting behind it came that late: measured, a third of its pictures shown were stand-ins
   * while it was still being painted). The unpacking itself is the browser's, beside this thread: about 10 ms a frame.
   */
  let unpacking = 0;
  /** A move of a figure kept packed, unpacked and handed over a frame at a time, from frame `from` on (its first, held always, apart). */
  const unpack = async (pk: Packs, v: number, l: number, from: number): Promise<void> => {
    unpacking++;
    try {
      await unpackMove(pk, v, l, from);
    } finally {
      unpacking--;
      // (the painting taken up again where it waited)
      if (unpacking === 0 && !going && jobs.length > 0) {
        going = true;
        again();
      }
    }
  };
  const unpackMove = async (pk: Packs, v: number, l: number, from: number): Promise<void> => {
    const k = `${v},${l}`;
    pk.wanted.add(k);
    const gen = (pk.gen.get(k) ?? 0) + 1;
    pk.gen.set(k, gen);
    const n = pk.lens[v]?.[l] ?? 0;
    let notYet = false;
    for (let j = 0; j < n; j++) {
      const i = (((from + j) % n) + n) % n;
      if (i === 0) continue;
      let f = pk.frames.get(`${k},${i}`);
      if (f?.same) f = pk.frames.get(f.same);
      // (not painted yet: painted next, and handed over as it is, its move being wanted)
      if (!f) {
        notYet = true;
        continue;
      }
      const blob = f.blob ?? (f.coming ? await f.coming : null);
      if (pk.gen.get(k) !== gen) return;
      if (!blob) continue;
      let bmp: ImageBitmap;
      try {
        bmp = await createImageBitmap(blob);
      } catch {
        continue;
      }
      if (pk.gen.get(k) !== gen) {
        bmp.close();
        return;
      }
      const s = { ...f.parts, img: bmp as unknown as HTMLCanvasElement } as Sprite;
      scope.postMessage({ t: 'unpacked', figure: pk.figure, list: [{ v, l, i, s }] }, [bmp]);
    }
    if (notYet && !pk.soon.includes(k)) pk.soon.push(k);
  };
  /** A figure's frames, painted and handed over a few at a time. */
  function* mob(figure: MonsterFigure, side = false): Generator<void, void, void> {
    const art = bestiary.of(figure);
    // (every side it is seen from: one seen from eight, floor 18's reflections, its eight, as art/bestiary.ts paintOrder numbers them)
    const lists = heroSides(art).map(framesOf);
    let order = paintOrder(art);
    // (ONE TOO BIG TO HOLD WHOLE, PACKED: packed here as it is painted; the first frame of every move painted first, and handed over)
    const packing = !side && PACKED.on && PACKED.figures.includes(figure);
    const pk: Packs | null = packing && canPack ? { figure, lens: lists.map((ls) => ls.map((f) => f.length)), frames: new Map(), wanted: new Set(), soon: [], gen: new Map(), n: 0, bytes: 0 } : null;
    if (pk) {
      packs.set(figure, pk);
      order = [...order.filter(([, , i]) => i === 0), ...order.filter(([, , i]) => i !== 0)];
    }
    const told = (): { packs?: boolean; packed?: number; packedBytes?: number } => (packing ? { packs: !!pk, packed: pk?.n ?? 0, packedBytes: pk?.bytes ?? 0 } : {});
    let soon = false;
    const sent = new Map<Sprite, [number, number, number]>();
    let list: Given[] = [];
    let transfer: Transferable[] = [];
    let t0 = performance.now();
    if (order.length === 0) scope.postMessage({ t: 'frames', figure, list, left: 0, ...told() });
    for (let n = 0; n < order.length; n++) {
      // (its death wanted next: what is left of it, its death's frames first)
      if (!soon && dieSoon.has(figure)) {
        soon = true;
        // (its death: its `die`, or the fall one of the descent's figures keeps among its moves: render/left_to_painter.ts deathOf)
        const dies = heroSides(art).map(deathOf).map((f, v) => (f ? lists[v].indexOf(f) : -1));
        const rest = order.slice(n);
        const first = rest.filter(([v, l]) => l === dies[v]);
        order = [...order.slice(0, n), ...first, ...rest.filter(([v, l]) => l !== dies[v])];
      }
      // (a move of one kept packed, wanted by the page and not all painted yet: what is left of it next)
      if (pk && pk.soon.length) {
        const want = new Set(pk.soon);
        pk.soon.length = 0;
        const rest = order.slice(n);
        order = [...order.slice(0, n), ...rest.filter(([v, l]) => want.has(`${v},${l}`)), ...rest.filter(([v, l]) => !want.has(`${v},${l}`))];
      }
      const [v, l, i] = order[n];
      // (reading it is what paints it)
      const s = lists[v][l][i];
      const was = sent.get(s);
      if (was) {
        list.push({ v, l, i, same: was });
        if (pk) pk.frames.set(`${v},${l},${i}`, { blob: null, coming: null, parts: s, same: was.join(',') });
      }
      // (a picture handed over already, with another figure's frames, is not sent: the game paints its own, if it is ever shown)
      else if (!emptied(s)) {
        sent.set(s, [v, l, i]);
        if (!pk) list.push({ v, l, i, s: shipped(s, transfer) });
        else {
          // (packed, every frame; handed over too, the first of its move, or one of a move the page wants now)
          const give = i === 0 || pk.wanted.has(`${v},${l}`);
          pk.frames.set(`${v},${l},${i}`, pack(pk, s, give));
          if (give) list.push({ v, l, i, s: shipped(s, transfer) });
        }
      }
      const last = n === order.length - 1;
      if (last || performance.now() - t0 >= CHUNK_MS) {
        scope.postMessage({ t: 'frames', figure, list, left: order.length - 1 - n, ...told() }, transfer);
        list = [];
        transfer = [];
        if (!last) yield;
        t0 = performance.now();
      }
    }
    // (the side worker is kept for the whole game: what it made of the figure is spent, and let go of)
    if (side) bestiary.forget(figure);
  }

  // (between one piece of work and the next the worker goes back to its queue, so that what has been asked of it meanwhile is heard;
  // on a machine of two cores or fewer it rests as long as it worked, so that the game, on the other, is never starved)
  const channel = new MessageChannel();
  const cores = typeof navigator !== 'undefined' && navigator.hardwareConcurrency ? navigator.hardwareConcurrency : 4;
  const again = (): void => {
    if (cores <= 2) setTimeout(() => channel.port2.postMessage(0), CHUNK_MS);
    else channel.port2.postMessage(0);
  };
  const pump = (): void => {
    // (a move of a figure kept packed being unpacked: the painting waits for it, and is taken up again when it is done)
    if (jobs.length === 0 || unpacking > 0) {
      going = false;
      return;
    }
    let job = jobs[0];
    for (const j of jobs) if (j.ask.pri < job.ask.pri || (j.ask.pri === job.ask.pri && j.seq < job.seq)) job = j;
    const done = (): void => {
      jobs.splice(jobs.indexOf(job), 1);
    };
    try {
      if (job.ask.t === 'piece') {
        done();
        const a = job.ask;
        if (ground && ground.id === a.id) {
          const t0 = performance.now();
          // (ACT 2, behind ACT2_WALLS: the walls toward the eye standing whole over it, painted with it: art/standing.ts)
          const both = ground.stands && ground.near ? paintWithStanding(ground.T, ground.stands, ground.near, a.i * PIECE, a.j * PIECE, PIECE, PIECE) : null;
          const p = both ? both.ground : ground.paint(ground.T, a.i * PIECE, a.j * PIECE, PIECE, PIECE);
          const cv = new OffscreenCanvas(PIECE, PIECE);
          (cv.getContext('2d') as unknown as CanvasRenderingContext2D).putImageData(new ImageData(p.rgba, PIECE, PIECE), 0, 0);
          const bmp = cv.transferToImageBitmap();
          const walls: WallBitMsg[] = [];
          if (both) {
            // (LOW_STACKS: the library's rows stood low with the walls, render/outdoor.ts withLow)
            for (const b of standingBits(withLow(ground.rows, both.standing, a.i * PIECE, a.j * PIECE, PIECE, PIECE))) {
              const bc = new OffscreenCanvas(b.w, b.h);
              (bc.getContext('2d') as unknown as CanvasRenderingContext2D).putImageData(new ImageData(b.rgba, b.w, b.h), 0, 0);
              walls.push({ d: b.d, x0: b.x0, y0: b.y0, w: b.w, h: b.h, img: bc.transferToImageBitmap() });
            }
          }
          // (FLOW: its water, moving, every frame of it, cut to where the water is)
          const flow = ground.flow
            ? paintFlows(ground.flow, a.i * PIECE, a.j * PIECE, (rgba, box) => {
                const fc = new OffscreenCanvas(box.w, box.h);
                (fc.getContext('2d') as unknown as CanvasRenderingContext2D).putImageData(new ImageData(rgba, PIECE, PIECE), -box.x, -box.y, box.x, box.y, box.w, box.h);
                return fc.transferToImageBitmap();
              })
            : null;
          scope.postMessage({ t: 'piece', id: a.id, i: a.i, j: a.j, bmp, ms: performance.now() - t0, walls, flow }, [bmp, ...walls.map((b) => b.img), ...(flow ? flow.frames : [])]);
        }
      } else if (job.ask.t === 'hero') {
        job.run ??= job.ask.warlock ? warlock(job.ask.warlock) : hero(job.ask.cls, job.ask.place, !!job.ask.soon, !!job.ask.vet);
        if (job.run.next().done) done();
        // (the heroes on their class cards take turns, a piece of work each, so that all of them move soon)
        else if (job.ask.place === 'card') job.seq = seq++;
      } else if (job.ask.t === 'shells') {
        job.run ??= shells(job.ask);
        if (job.run.next().done) done();
      } else if (job.ask.t === 'film') {
        done();
        const t0 = performance.now();
        const transfer: Transferable[] = [];
        const film = packed(makeFilm(job.ask.key), transfer);
        scope.postMessage({ t: 'film', key: job.ask.key, film, ms: performance.now() - t0 }, transfer);
      } else {
        if (!job.run && job.ask.figure === 'censor' && CENSOR2.on !== !!job.ask.censor2) {
          useCensor2(!!job.ask.censor2);
          bestiary.forget('censor');
        }
        if (!job.run && job.ask.figure === 'moth' && MOTH2.on !== !!job.ask.moth2) {
          MOTH2.on = !!job.ask.moth2;
          bestiary.forget('moth');
        }
        job.run ??= mob(job.ask.figure, !!job.ask.side);
        if (job.run.next().done) done();
        // (the side worker's monsters take turns, a piece of work each, so that every one of them can stand and walk before any has all of its moves)
        else if (job.ask.side) job.seq = seq++;
      }
    } catch (err) {
      if (jobs.includes(job)) done();
      // (ACT 2: the Gate Ward's shells that cannot be painted here are the page's to paint)
      if (job.ask.t === 'shells') scope.postMessage({ t: 'shell', id: job.ask.id, n: -1, x0: 0, y0: 0, w: 0, h: 0, bmp: null, ms: 0, last: true });
      else scope.postMessage({ t: 'fail', what: job.ask.t === 'film' ? `film ${job.ask.key}` : job.ask.t === 'piece' ? 'ground' : job.ask.t === 'hero' ? `hero ${job.ask.cls}` : `mob ${job.ask.figure}`, why: err instanceof Error ? `${err.message}` : String(err) });
    }
    again();
  };
  channel.port1.onmessage = pump;
  scope.onmessage = (e) => {
    const ask = e.data;
    if (ask.t === 'ground') {
      // (a new floor: its terrain made once here, as the page makes its own; the last floor's pieces still asked for are not wanted)
      try {
        const T = landTerrain(ask.land, ask.floor, ask.walls > 0);
        const near = ask.walls > 0 ? nearOf(T, ask.walls) : null;
        const stands = near ? (x: number, y: number): boolean => !T.ground(x, y) && !T.drop(x, y) && near(x, y) : null;
        ground = { id: ask.id, T, key: keyOf(ask.land, ask.floor), stands, near, rows: lowRowsOf(ask.land, ask.floor), flow: flowOfLand(ask.land), paint: groundPainter(ask.land) };
      } catch (err) {
        scope.postMessage({ t: 'fail', what: 'ground', why: err instanceof Error ? err.message : String(err) });
      }
      for (let i = jobs.length - 1; i >= 0; i--) if (jobs[i].ask.t === 'piece') jobs.splice(i, 1);
      return;
    }
    if (ask.t === 'dieFirst') {
      dieSoon.add(ask.figure);
      // (and the figure's own job, if it waits behind others, first)
      for (const j of jobs) if (j.ask.t === 'mob' && j.ask.figure === ask.figure) j.ask.pri = Math.min(j.ask.pri, 0);
      return;
    }
    if (ask.t === 'drop') {
      for (let i = jobs.length - 1; i >= 0; i--) {
        const j = jobs[i];
        if (j.ask.t === 'mob' && j.ask.figure === ask.figure) jobs.splice(i, 1);
      }
      bestiary.forget(ask.figure);
      // (one kept packed: what was packed of it, and its unpackings still going, are done with)
      const pk = packs.get(ask.figure);
      if (pk) for (const k of pk.gen.keys()) pk.gen.set(k, (pk.gen.get(k) ?? 0) + 1);
      packs.delete(ask.figure);
      return;
    }
    // (A FIGURE KEPT PACKED, PACKED: one of its moves unpacked for the page, beside the painting; or no longer wanted)
    if (ask.t === 'unpack') {
      const pk = packs.get(ask.figure);
      if (pk) void unpack(pk, ask.v, ask.l, ask.from);
      return;
    }
    if (ask.t === 'unwant') {
      const pk = packs.get(ask.figure);
      if (!pk) return;
      const k = `${ask.v},${ask.l}`;
      pk.wanted.delete(k);
      pk.gen.set(k, (pk.gen.get(k) ?? 0) + 1);
      return;
    }
    // (a piece of the ground asked for again, wanted sooner: the piece already waiting is wanted that soon, and not painted twice)
    if (ask.t === 'piece') {
      const was = jobs.find((j) => j.ask.t === 'piece' && j.ask.id === ask.id && j.ask.i === ask.i && j.ask.j === ask.j);
      if (was) {
        was.ask.pri = Math.min(was.ask.pri, ask.pri);
        return;
      }
    }
    if (ask.t === 'mob' && !ask.side && !FIRST5_FIGURES.includes(ask.figure)) {
      scope.postMessage({ t: 'fail', what: `mob ${ask.figure}`, why: 'not a figure the painter paints' });
      return;
    }
    jobs.push({ ask, seq: seq++ });
    if (!going) {
      going = true;
      again();
    }
  };
  scope.postMessage({ t: 'ready' });
}
