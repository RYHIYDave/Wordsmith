// THE PLACES MADE SOLID (tools/godot_solid.ts bakes them): each its layings, how one is laid, its deep, its mist, and where its files go.
import fs from 'node:fs';
import { deflateSync, gunzipSync } from 'node:zlib';
import type { Deep } from '../src/art/solid/deep';
import type { Dot, Layout, RGB } from '../src/art/solid/world';
import { MIST, layTomb } from '../src/art/king_tomb';
import type { Laid, Thing } from '../src/art/king_tomb';
import { TOMB_DEEP } from '../src/art/king_tomb_deep';
import * as HOLD from '../src/art/cult_hold';
import { MIST as YARD_MIST, layYard } from '../src/art/yard_anew';
import { widened } from '../src/art/headsman_yard';
import { layRow } from '../src/art/row_anew';
import { rowTones, seenAt } from '../src/art/yard_anew';
import * as TC from '../src/art/torn_clouds';
import * as YB from '../src/art/yard_below';
import { DEEP, HOT, layIron } from '../src/art/iron_prison';
import { DOORS, IRON_DEEP, TURNS, WHEEL, turned } from '../src/art/iron_prison_deep';
import { MIST as CHAPEL_MIST, chandelierShade, chandelierThings, layChapel, layFilm } from '../src/art/bone_chapel';
import { CHAPEL_DEEP } from '../src/art/bone_chapel_deep';
import type { Mover as FaceMover } from '../src/art/face_floor';
import * as LAIR from '../src/art/lair_mine';
import type { Mover as LairMover } from '../src/art/lair_mine';
import * as QA from '../src/art/quarry_anew';
import { MIST as QUARRY_MIST, PINES, layQuarry } from '../src/art/quarry_anew';
import * as QD from '../src/art/quarry_deep';
import * as CUT from '../src/art/quarry_cut';
import { dot as ledgeDot, layLedge } from '../src/art/ledge_anew';
import { MIST as LEDGE_MIST } from '../src/art/ledge_kit';
import * as LD from '../src/art/ledge_deep';
import * as EYRIE from '../src/art/eyrie_snow';
import { MIST as CANYON_MIST, layCanyon } from '../src/art/canyon_anew';
import * as CD from '../src/art/canyon_deep';
import { layPinewood } from '../src/art/pinewood_things';
import { roomy } from '../src/art/room_to_fight';
import { CH as PCH, CW as PCW, coins } from '../src/art/pinewood_anew';
import { PANE_H, PANE_W, layWard, paneDot } from '../src/art/ward_anew';
import { layMillrace } from '../src/art/millrace_anew';
import * as UNDER from '../src/art/undercity_anew';
import type { Mover as UnderMover } from '../src/art/undercity_anew';
import { CISTERN_DEEP } from '../src/art/undercity_deep';
import { FACES_DEEP } from '../src/art/face_deep';
import { layFaces } from '../src/art/face_floor';
import * as FACES from '../src/art/face_hall';
import * as WORKS from '../src/art/face_works';
import { PIT_DEEP, TEMPLE_DEEP } from '../src/art/lair_mine_deep';
import { MIST as HOUSE_MIST } from '../src/art/quiet_house_kit';
import { CITY, layHouse } from '../src/art/quiet_house';
import * as MASQUE from '../src/art/masque_anew';
import { MIST as MASQUE_MIST } from '../src/art/masque_kit';
import * as LAST from '../src/art/last_hall';
import * as GALLERY from '../src/art/gallery_anew';
import { MIST as GALLERY_MIST } from '../src/art/gallery_kit';
import { layKeep } from '../src/art/keep_anew';
import { KEEP_DEEP } from '../src/art/keep_deep';
import { MIST as KEEP_MIST } from '../src/art/keep_things';
import { MIST as QUIET_MIST, layQuiet } from '../src/art/quiet_anew';
import { QUIET_DEEP } from '../src/art/quiet_deep';
import { FAR as GARDEN_MIST } from '../src/art/garden_anew';
import { layGarden } from '../src/art/garden_things';
import { CITY_DEEP } from '../src/art/garden_deep';
import { MIST as TOWN_MIST, layTown } from '../src/art/town_anew';
import { TOWN_DEEP } from '../src/art/town_deep';
import { layCamp } from '../src/art/camp_anew';
import { layRim } from '../src/art/rim_anew';
import * as SHORE from '../src/art/ship_shore';
import { layMooring } from '../src/art/shore_way';
import * as CITY9 from '../src/art/troll_city';
import { cityJungle, cityLayout, citySeen, cityWay } from './troll_city_files';

export type Place = { out: string; layings: string[]; lay: (name: string, step?: number) => { movers: (Laid['movers'][number] | LairMover | UnderMover | FaceMover | GALLERY.Mover | MASQUE.Mover)[]; more: Record<string, unknown> }; deep?: Deep; mist: number; /** (every colour as it is where a light of its own shape falls on what is baked in the shade: solid_place.gd `beam`) */ beam?: () => RGB[]; sea?: Sea;
  /** What lies beyond and below the place's other part, where it has one (shared.solid far2, near2). */
  deep2?: Deep; mist2?: number;
  /** What a dot of it is, where that is not only what is built there (world.ts `look`): a place with a painted wall round it. */
  dot?: (x: number, y: number, ground: boolean) => Dot;
  /** Whether a dot can ever come into the picture, wherever he stands; what cannot is not baked (all of it is if not told). */
  seen?: (x: number, y: number) => boolean;
  /** The widest the sheet of what stands may be (4096 if not told). */
  widest?: number;
  sky?: Sky;
  /** Every colour as it is where a light of its own shape falls on what is baked in the shade (solid_place.gd `beam`). */
  beam?: () => RGB[];
  /** Rows of colours Godot must know by name. */
  rows?: Record<string, number>;
  /** What turns in its near deep: so many steps of it, each drawn whole within a box of that picture; -1: the picture without it. */
  wheel?: { steps: number; box: number[]; at: (n: number) => void };
  /** More that Godot must know of the deep. */
  deepMore?: unknown;
  /** (how high each fourth dot of its ground is, kept too: for a light that turns, solid_place.gd) */
  heights?: boolean;
  /** (a thing that turns, a film of its own: how many pictures, where it hangs while they are made, the dark it is laid in, the things it is at
   *  each; and its shadow on its own plane, a picture so many tiles wide) */
  film?: { name: string; n: number; at: [number, number, number]; lay: () => void; things: (n: number) => ReturnType<typeof chandelierThings>; shade: (u: number, v: number) => number; wide: number } };
/** Water one sees into (world.ts Skin.sea): the pictures Godot paints it with, and the rows of colours it chooses from (the dusk, the light far off, nearer, near). */
export type Sea = { pictures: Sky['pictures']; rows: () => RGB[][]; more: () => Record<string, unknown> };
/** An open place's own pictures, in place of a deep: each its name, how wide and high, and a dot of it; their colours by night and by day. */
export type Sky = { pictures: [string, number, number, (x: number, y: number) => number][]; tones: () => { night: RGB[]; day: RGB[] }; more: Record<string, unknown> };
export const read = (f: string): any => JSON.parse(fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : gunzipSync(fs.readFileSync(f + '.gz')).toString());
/** What a floor of today has in it, by its own files: its map, and what stands where (its look's items). */
export function today(name: string): { layout: Layout; things: Thing[]; arches: { alongX: boolean; a: number; p: number }[]; gate: any } {
  const layout = read(`godot/assets/${name}/layout.json`) as Layout, things: Thing[] = [], arches: { alongX: boolean; a: number; p: number }[] = [];
  let run: [number, number][] = [];
  const end = (): void => {
    if (run.length) { const alongX = Math.abs(run[0][1] - run[run.length - 1][1]) < 0.1; arches.push({ alongX, a: Math.round(run[0][alongX ? 0 : 1]), p: Math.round(run[0][alongX ? 1 : 0]) }); }
    run = [];
  };
  for (const i of read(`godot/assets/looks/${name}.json`).items as { kind: string; what?: string; x: number; y: number }[]) {
    const a = i.x / 16, b = i.y / 8, x = (a + b) / 2, y = (b - a) / 2;
    if (i.kind === 'strip' && i.what === 'archway') { if (run.length === 20) end(); run.push([x, y]); continue; }
    if (['prop', 'wallpiece', 'other'].includes(i.kind) && i.what && !(i.kind === 'other' && i.what === 'fallen banner')) things.push({ what: i.what, x, y });
  }
  end();
  // (raised ground lifts what is recorded on it, 24 dots, three quarters of a tile each way: put back where it stands)
  for (const t of things) {
    const x = t.x + 0.75, y = t.y + 0.75;
    if (layout.height[Math.floor(y) * layout.w + Math.floor(x)] && Math.abs((((x * 2) % 1) + 1.02) % 1 - 0.02) < 0.05 && Math.abs((((t.x * 2) % 1) + 1.02) % 1 - 0.02) > 0.05) (t.x = x), (t.y = y);
  }
  return { layout, things, arches, gate: read(`godot/assets/${name}/gate.json`) };
}
import { MIST as YARD_MIST, layYard } from '../src/art/yard_anew';
import { layRow } from '../src/art/row_anew';
import * as FN from '../src/art/fen_anew';
import * as FD from '../src/art/fen_deep';
import { NIGHT, rowOf } from '../src/art/solid/world';
export const PLACES: Record<string, Place> = {
  fen: {
    out: 'godot/assets/fen_anew', layings: ['floor10v3', 'floor10v3_n1', 'floor10v3_n3', 'floor10v3_n4'], mist: FN.SEA,
    lay: (name) => FN.layFen({ name, layout: read(`godot/assets/${name}/layout.json`) as Layout, walks: read(`godot/assets/${name}/walkways.json`), holds: read(`godot/assets/${name}/holds.json`), gate: read('godot/assets/f10gate/gate.json'), worn: read('godot/assets/eye_feast/feast.json').worn }),
    sea: { pictures: [['bed', FD.DW, FD.DH, FD.dot], ['net', 512, 512, FD.net]], rows: FN.palettes, more: () => ({ z: FN.WET, water: rowOf(FN.SUNK), sunk: rowOf(FN.SUNK), mirror: rowOf(FN.MIRROR), sea: rowOf(FN.SEA), bed: rowOf(FN.BED) }) },
  },
  tomb: {
    out: 'godot/assets/prison_anew', layings: ['floor1v4', 'floor1v4_n1', 'floor1v4_n2', 'floor1v4_n3'], deep: TOMB_DEEP, mist: MIST,
    lay: (name) => {
      const t = today(name), ys = t.gate.tiles.map((q: number[]) => q[1]);
      return layTomb({ name, layout: t.layout, things: t.things, arches: t.arches, up: { x: t.gate.up.x, y0: Math.min(...ys), y1: Math.max(...ys) + 1 } });
    },
  },
  yard: {
    // (`<laying>_row`: the inside of its cell row, a file of its own)
    out: 'godot/assets/yard_anew', layings: ['', '_n1', '_n2', '_n3'].flatMap((n) => [`floor2v3${n}`, `floor2v3${n}_row`]), mist: YARD_MIST,
    // (the moon through a rent in the clouds, on the two of them: every tone a step brighter)
    beam: () => NIGHT.map((c, i) => { const m = (i - 1) % 9, k = m < 8 ? 0.85 : 0, d = NIGHT[Math.min(NIGHT.length - 1, i + 1)]; return i === 0 ? c : (c.map((v, q) => Math.round(v + (d[q] - v) * k)) as typeof c); }),
    lay: (name, n) => name.endsWith('_row') ? layRow(read(`godot/assets/${name.slice(0, -4)}/layout.json`) as Layout) : layYard({ layout: widened(read(`godot/assets/${name}/layout.json`) as Layout, name), things: once(read(`godot/assets/looks/${name}.json`).items) }, n),
    get deepMore() { return { row: rowTones() }; }, seen: seenAt,
    sky: {
      pictures: [['far', YB.PW, YB.PH, (x, y) => { YB.ready(); return YB.dot(x, y); }], ['clouds', 8, 8, () => 0]], // (no sky, no clouds in it; those over the stones: yard_anew.gd _banks)
      tones: YB.tones, more: YB.more(),
    },
  },
  iron: {
    out: 'godot/assets/iron_anew', layings: ['floor3v4', 'floor3v4_n1', 'floor3v4_n2', 'floor3v4_n3'], deep: IRON_DEEP, mist: DEEP, rows: { hot: HOT, deep: DEEP }, wheel: { steps: TURNS, box: WHEEL, at: turned }, deepMore: { doors: DOORS },
    // (its look has pictures without names: what stands where is written down by tools/iron_prison_things.ts)
    lay: (name) => layIron({ name, layout: read(`godot/assets/${name}/layout.json`), things: read('tools/iron_prison_things.json')[name].things, was: read('tools/iron_prison_things.json')[name].was }) as Laid,
  },
  chapel: {
    out: 'godot/assets/chapel_anew', layings: ['floor4v4', 'floor4v4_n1', 'floor4v4_n2', 'floor4v4_n3'], deep: CHAPEL_DEEP, mist: CHAPEL_MIST, heights: true,
    film: { name: 'chandelier', n: 32, at: [20.5, 20.5, 2.5], lay: () => layFilm(20.5, 20.5, 2.5), things: (n) => chandelierThings(20.5, 20.5, 2.5, n, 32), shade: chandelierShade, wide: 6 },
    lay: (name, step = 0) => {
      const t = read('tools/floor4_things.json')[name];
      return layChapel({ name, layout: read(`godot/assets/${name}/layout.json`), things: t.things, tiles: t.tiles, wayIn: t.wayIn, breaks: t.breaks }, step);
    },
  },
  // (floor 5, the mine that becomes his temple: what stands on it by name, tools/floor5_things.ts)
  lair: {
    out: 'godot/assets/lair_anew', layings: ['floor5v4', 'floor5v4_n1', 'floor5v4_n2', 'floor5v4_n3'], deep: PIT_DEEP, mist: LAIR.MIST, deep2: TEMPLE_DEEP, mist2: LAIR.MIST2, widest: 2048,
    lay: (name) => LAIR.layLair(read(`godot/assets/${name}/layout.json`) as Layout, read(`tools/floor5_things/${name}.json`)),
  },
  // (floor 9, the pinewood and its two lairs: ground on every side; what stands there by name, tools/floor9_things.ts)
  pinewood: {
    out: 'godot/assets/pinewood_anew', layings: ['floor9', 'floor9_n1', 'floor9_n2', 'floor9_n3'], mist: 0, widest: 2048,
    lay: (name) => layPinewood(...roomy(read(`godot/assets/${name}/layout.json`) as Layout, read('tools/floor9_things.json')[name], name)),
    // (no sky is ever seen: its cloud picture is the coins of light the roof of needles lets through)
    sky: { pictures: [['far', 8, 8, () => 1], ['clouds', PCW, PCH, coins]], tones: () => ({ night: [[0, 0, 0], [40, 60, 60]], day: [[0, 0, 0], [40, 60, 60]] }), more: { moon: [0, 0], skies: 0 } },
  },
  // (floor 11, the Gate Ward: houses on every side, so nothing lies under it; what stands there by name, tools/floor11_things.ts)
  ward: {
    out: 'godot/assets/ward_anew', layings: ['floor11'], mist: 0, widest: 2048, heights: true,
    lay: (name) => layWard(read(`godot/assets/${name}/layout.json`) as Layout, read('tools/floor11_things.json')),
    // (no sky is ever seen, and no cloud: which dot lies in the light is ward_anew.gd's)
    sky: { pictures: [['far', 8, 8, () => 1], ['clouds', 8, 8, () => 0], ['panes', PANE_W * 4, PANE_H, paneDot]], tones: () => ({ night: [[0, 0, 0], [26, 32, 58]], day: [[0, 0, 0], [26, 32, 58]] }), more: { moon: [0, 0], skies: 0 } },
  },
  // (floor 14, the House of Quiet: what stands on it by name, tools/floor14_things.ts; the beds its own patients lie in, by the game's file)
  house: {
    out: 'godot/assets/house_anew', layings: ['floor14'], deep: CITY, mist: HOUSE_MIST, heights: true, widest: 2560,
    lay: (name) => layHouse(read(`godot/assets/${name}/layout.json`) as Layout, read('tools/floor14_things.json'),
      (read(`godot/assets/${name}/monsters.json`).monsters as { a1?: { bed: number; bt: number } }[]).filter((m) => m.a1?.bed === 1).map((m) => ({ tx: m.a1!.bt % 109, ty: Math.floor(m.a1!.bt / 109) }))),
  },
  // (floor 15, the Hall of Faces: godot/scripts/faces_anew.gd; and the same with no bust on the floor of the Censor's hall, where they are things of their own: act2/censor_busts.gd)
  faces: { out: 'godot/assets/faces_anew', layings: ['floor15', 'floor15_busts'], deep: FACES_DEEP, mist: FACES.MIST, lay: (name) => layFaces(read('godot/assets/floor15/layout.json') as Layout, name === 'floor15_busts') },
  works: { out: 'godot/assets/works_look', layings: ['floor15'], deep: FACES_DEEP, mist: WORKS.MIST, lay: () => WORKS.layWorks(read('godot/assets/floor15/layout.json') as Layout) },
  // (floor 17, the Masque, by its fires behind tinted panes: godot/scripts/masque_anew.gd; what stands on it by name, tools/floor17_things.ts)
  masque: {
    out: 'godot/assets/masque_anew', layings: ['floor17'], deep: MASQUE.NIGHT, mist: MASQUE_MIST,
    lay: () => MASQUE.layMasque(read('godot/assets/floor17/layout.json') as Layout, read('tools/floor17_things.json')),
  },
  // (the bottom of the Shaft, the last boss's arena: no laying, only pictures: `npx tsx tools/godot_solid.ts last deep`)
  last: {
    out: 'godot/assets/last_anew', layings: [], mist: 0, lay: () => { LAST.lay(); return { movers: [], more: {} }; },
    sky: { pictures: LAST.PICTURES, tones: () => ({ night: [], day: [] }), more: { get rows() { return LAST.rowsOf(); }, wall: LAST.WALL_AT, floor: LAST.FLOOR_AT, hang: LAST.HANG, winches: LAST.WINCHES, r: LAST.R, rh: LAST.RH } },
  },
  // (THE CULT'S HALL behind every stronghold's gate, one for all floors: godot/scripts/cult_hall.gd lays it, in the tone of the floor one came from)
  hold: { out: 'godot/assets/things/hall', layings: ['hall'], mist: HOLD.DARK, lay: () => HOLD.layHall() },
  // (floor 12, the Undercity: one laying; what stands on it by name, tools/floor12_things.ts)
  undercity: {
    out: 'godot/assets/undercity_anew', layings: ['floor12'], deep: CISTERN_DEEP, mist: UNDER.MIST,
    lay: (name) => {
      const laid = UNDER.layUndercity(read(`godot/assets/${name}/layout.json`) as Layout, read(`tools/floor12_things/${name}.json`));
      if (process.env.WS_TELL) console.log(...UNDER.told);
      return laid;
    },
  },
  // (floor 13, the bleaching fields: ground on every side, so nothing lies under it; what stands there by name, tools/floor13_things.ts)
  millrace: {
    out: 'godot/assets/millrace_anew', layings: ['floor13'], mist: 0, widest: 2048,
    lay: (name) => layMillrace(...roomy(read(`godot/assets/${name}/layout.json`) as Layout, read('tools/floor13_things.json'), name), read('godot/assets/floor13/monsters.json').monsters.map((m: any) => [m.x, m.y])),
    // (no sky is ever seen; only the clouds, whose shade runs over the fields)
    sky: { pictures: [['far', 8, 8, () => 1], ['clouds', TC.CW, TC.CH, (x, y) => Math.round(TC.cloud(x, y) * 255)]], tones: () => ({ night: [[0, 0, 0], [60, 56, 90]], day: [[0, 0, 0], [60, 56, 90]] }), more: { moon: [0, 0], skies: 0 } },
  },
  // (floor 18, the Glass Gallery, by the light of her mirrors: godot/scripts/gallery_anew.gd; what stands on it by name, tools/floor18_things.ts)
  gallery: {
    out: 'godot/assets/gallery_anew', layings: ['floor18'], deep: GALLERY.ROOFS, mist: GALLERY_MIST,
    lay: () => GALLERY.layGallery(read('godot/assets/floor18/layout.json') as Layout, read('tools/floor18_things.json'), read('godot/assets/floor18/land.json').gallery),
  },
  // (floor 19, the Keep under one far lamp: what stands on it by name, tools/floor19_things.ts)
  keep: {
    out: 'godot/assets/keep_anew', layings: ['floor19v2'], deep: KEEP_DEEP, mist: KEEP_MIST, widest: 2048,
    lay: (name) => { const K = read(`godot/assets/${name}/land.json`).keep; return layKeep(read(`godot/assets/${name}/layout.json`) as Layout, read(`tools/floor19_things/${name}.json`), K.portcullises, K.bird); },
  },
  // (floor 20, the Quiet Tower: what stands on it by name, tools/floor20_things.ts)
  quiet: {
    out: 'godot/assets/quiet_anew', layings: ['floor20'], deep: QUIET_DEEP, mist: QUIET_MIST, widest: 2560,
    lay: (name) => layQuiet(read(`godot/assets/${name}/layout.json`) as Layout, read(`tools/floor20_things/${name}.json`).things),
  },
  // (floor 16, the Swan Gardens: open to the morning, and below its edge the city in the mist; what stands there by name, tools/floor16_things.ts)
  garden: {
    out: 'godot/assets/garden_anew', layings: ['floor16'], deep: CITY_DEEP, mist: GARDEN_MIST, widest: 2048,
    lay: (name) => layGarden(...roomy(read(`godot/assets/${name}/layout.json`) as Layout, read('tools/floor16_things.json'), name)) as Laid,
  },
  // (the prison town, where a new hero begins; NOT BAKED INTO THE GAME YET: one picture for the owner first, tools/town_look.ts)
  town: {
    out: 'godot/assets/town_anew', layings: ['town'], deep: TOWN_DEEP, mist: TOWN_MIST, widest: 2048,
    lay: (_name, step = 0) => layTown(read('godot/assets/town/layout.json') as Layout, step),
  },
  // (the camp in the city; its deep is hardly seen: its grounds fill the picture)
  camp: {
    out: 'godot/assets/camp_anew', layings: ['campclear'], deep: TOWN_DEEP, mist: TOWN_MIST, widest: 2048,
    lay: (_name, step = 0) => layCamp(read('godot/assets/campclear/layout.json') as Layout, step),
  },
  // (the Shaft's Rim: a round floor in a hole; what lies round it and under it is its grounds')
  rim: {
    out: 'godot/assets/rim_anew', layings: ['rim'], deep: TOWN_DEEP, mist: TOWN_MIST, widest: 2048,
    lay: (_name, step = 0) => layRim(read('godot/assets/rim/layout.json') as Layout, step),
  },
};
/** Each thing of a look once (a thing sorted slice by slice is told many times). */
function once(items: { kind: string; what?: string; x: number; y: number }[]): Thing[] {
  const seen = new Set<string>(), out: Thing[] = [];
  for (const i of items) {
    if (!['prop', 'wallpiece', 'other'].includes(i.kind) || !i.what) continue;
    const a = i.x / 16, b = i.y / 8, x = (a + b) / 2, y = (b - a) / 2, k = `${i.what} ${x.toFixed(2)} ${y.toFixed(2)}`;
    if (!seen.has(k)) (seen.add(k), out.push({ what: i.kind === 'other' ? `${i.what}, lying` : i.what, x, y }));
  }
  return out;
}

/** The shortest way from where he comes in to the boss, tile by tile. */
function wayOf(L: any): number[][] {
  const at = (x: number, y: number): number => Math.floor(y) * L.w + Math.floor(x), a = at(L.start.x, L.start.y), b = at(L.boss.x, L.boss.y), came = new Map<number, number>([[a, a]]), q = [a], out: number[][] = [];
  for (let i = 0; i < q.length && !came.has(b); i++) for (const d of [1, -1, L.w, -L.w]) { const n = q[i] + d; if (L.walk[n] && !came.has(n)) { came.set(n, q[i]); q.push(n); } }
  for (let c = b; came.has(c) && c !== a; c = came.get(c)!) out.push([(c % L.w) + 0.5, Math.floor(c / L.w) + 0.5]);
  return out;
}
/** How far down a place is ever seen, dot column by dot column: the lower edge of the tallest picture (900 dots of a small window; a phone's is 590 to 648) from the lowest tile one can stand on
 *  with that column in the picture. */
let lows = new Map<number, number>();
function lowsOf(L: Layout): Map<number, number> {
  const o = new Map<number, number>(), at = (X: number): number => Math.floor(X / 32);
  for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) if ((L as any).walk[j * L.w + i]) for (let c = at((i - j) * 32 - 820); c <= at((i - j) * 32 + 820); c++) o.set(c, Math.max(o.get(c) ?? -1e9, (i + j + 1) * 16 + 430));
  return o;
}
const notTooLow = (X: number, Y: number): boolean => Y < (lows.get(Math.floor(X / 32)) ?? -1e9);
// (floor 7, the Ledge Road over the clouds: what stands on it by name, tools/floor7_things.ts)
PLACES.ledge = {
  out: 'godot/assets/ledge_anew', layings: ['', '_n1', '_n2', '_n3'].map((n) => `floor7v3${n}`), mist: LEDGE_MIST, heights: true, dot: ledgeDot, seen: notTooLow,
  lay: (name) => {
    const f = `godot/assets/${name}/`, layout = read(`${f}layout.json`), T = read('tools/floor7_things.json')[name] as [string, number, number, number][];
    lows = lowsOf(layout);
    return layLedge({ name, layout, things: T.map(([what, x, y]) => ({ what, x, y })), boss: read(`${f}boss.json`), holds: read(`${f}holds.json`), way: wayOf(layout) });
  },
  // (`clouds`: what throws a shade on this floor is no cloud but her: six beats of her wings, seen from above)
  sky: {
    pictures: [['far', LD.PW, LD.PH, (x, y) => LD.dot(x, y)], ['clouds', LD.BIRD * 6, LD.BIRD / 2, (x, y) => (LD.bird(((x % LD.BIRD) + 0.5) / (LD.BIRD / 2) - 1, (y + 0.5) / (LD.BIRD / 2) - 0.5, Math.floor(x / LD.BIRD)) ? 255 : 0)],
      ['bank', LD.BW, LD.BH, (x, y) => LD.bank(x, y)], ['tear', LD.TW, LD.TH, (x, y) => LD.tear(x, y)]],
    tones: LD.tones, more: { moon: [0, -4000], skies: 0 },
  },
};
// (the same road in snow, early, `--eyriesnow=1`: src/art/eyrie_snow.ts; one laying till he has said yes)
PLACES.eyriesnow = {
  ...PLACES.ledge, out: 'godot/assets/eyrie_snow', layings: ['floor7v3'],
  lay: (name) => {
    const f = `godot/assets/${name}/`, layout = read(`${f}layout.json`), T = read('tools/floor7_things.json')[name] as [string, number, number, number][];
    lows = lowsOf(layout);
    return layLedge({ name, layout, things: T.map(([what, x, y]) => ({ what, x, y })), boss: read(`${f}boss.json`), holds: read(`${f}holds.json`), way: wayOf(layout) }, EYRIE.LOOK);
  },
  sky: { ...PLACES.ledge.sky!, tones: EYRIE.tones },
};
// (floor 8, Echo Canyon at sunset)
PLACES.canyon = {
  out: 'godot/assets/canyon_anew', layings: ['', '_n1', '_n2', '_n3'].map((n) => `floor8v3${n}`), mist: CANYON_MIST,
  lay: (name) => {
    const f = `godot/assets/${name}/`, T = JSON.parse(fs.readFileSync(`tools/floor8_things/${name}.json`, 'utf8')).things as [string, number, number][], layout = read(`${f}layout.json`);
    const laid = layCanyon({ name, layout, things: T.map(([what, x, y]) => ({ what, x, y })), land: read(`${f}land.json`), holds: read(`${f}holds.json`), way: wayOf(layout) }), { raw, ...heard } = laid.more.heard as { raw: Uint8Array };
    laid.more.heard = { ...heard, z: deflateSync(raw, { level: 9 }).toString('base64') };
    return laid;
  },
  sky: {
    pictures: [['far', CD.PW, CD.PH, CD.dot], ['clouds', TC.CW, TC.CH, (x, y) => Math.round(TC.cloud(x, y) * 255)]],
    tones: CD.tones, more: { moon: [0, -4000], skies: 0 },
  },
};
// (floor 6, the Quarry in the late morning)
PLACES.quarry = {
  out: 'godot/assets/quarry_anew', layings: ['', '_n1', '_n2', '_n3'].map((n) => `floor6v3${n}`), mist: QUARRY_MIST, beam: () => (QA.paint(), QA.BEAM),
  lay: (name) => {
    const f = `godot/assets/${name}/`, T = JSON.parse(fs.readFileSync('tools/quarry_things.json', 'utf8'))[name] as [string, number, number][];
    return layQuarry({ name, layout: read(`${f}layout.json`) as Layout, things: T.map(([what, x, y]) => ({ what, x, y })), land: read(`${f}land.json`), boss: read(`${f}boss.json`), holds: read(`${f}holds.json`), sight: fs.existsSync('tools/quarry_sight.json') ? JSON.parse(fs.readFileSync('tools/quarry_sight.json', 'utf8'))[name] : { at: [0, 330, 0, 0], seen: [] }, way: wayOf(read(`${f}layout.json`)), round: process.env.WS_ROUND === '1' });
  },
  sky: {
    // (`him0` to `him3`: the piece of the far wall he is in, each time more of him; `scaff`: the scaffold on his chest)
    pictures: [['far', QD.PW, QD.PH, (x, y) => QD.dot(x, y)], ['clouds', TC.CW, TC.CH, (x, y) => Math.round(TC.cloud(x, y) * 255)],
      ...[0, 1, 2, 3].map((k): [string, number, number, (x: number, y: number) => number] => [`him${k}`, QD.HIM.w, QD.HIM.h, (x, y) => QD.dot(x + QD.HIM.x0, y + QD.HIM.y0, k)]),
      ['light', 448, 448, (x, y) => QD.shadowOf((x + 0.5) / 448, (y + 0.5) / 448)],
      ['scaff', QD.SCAFF.w, QD.SCAFF.h, QD.scaff]],
    tones: QD.tones, more: { moon: [0, -4000], skies: 0, sways: PINES, him: [QD.HIM.x0, QD.HIM.y0], scaff: [QD.SCAFF.x, QD.SCAFF.y] },
  },
};
// (the same quarry as a working one, `--quarrycut=1`: src/art/quarry_cut.ts; one laying till he has said yes)
PLACES.quarrycut = {
  ...PLACES.quarry, out: 'godot/assets/quarry_cut', layings: ['floor6v3_n1'], beam: () => (CUT.paint(), CUT.BEAM),
  lay: (name) => {
    const f = `godot/assets/${name}/`, T = JSON.parse(fs.readFileSync('tools/quarry_things.json', 'utf8'))[name] as [string, number, number][];
    return CUT.layCut({ name, layout: read(`${f}layout.json`) as Layout, things: T.map(([what, x, y]) => ({ what, x, y })), land: read(`${f}land.json`), boss: read(`${f}boss.json`), holds: read(`${f}holds.json`), sight: JSON.parse(fs.readFileSync('tools/quarry_sight.json', 'utf8'))[name], way: wayOf(read(`${f}layout.json`)) });
  },
};
// (the Chained One's shore, a graveyard of ships at low tide: godot/scripts/shore/ship_shore.gd; its map: tools/shore_map.ts. The sea is godot's own to paint)
PLACES.shore = {
  out: 'godot/assets/shore_anew', layings: ['shore', 'mooring'], mist: SHORE.ROCK, widest: 2048,
  // (`mooring`: the whole way to him with his hall at its end)
  lay: (name) => name === 'mooring' ? layMooring(read('godot/assets/mooring/layout.json') as Layout) : SHORE.layShore(name, read('godot/assets/shore/layout.json') as Layout),
  sky: { pictures: [['far', 8, 8, () => 1], ['clouds', TC.CW, TC.CH, (x, y) => Math.round(TC.cloud(x, y) * 255)]], tones: () => ({ night: [[0, 0, 0], [30, 34, 58]], day: [[0, 0, 0], [30, 34, 58]] }), more: { moon: [0, -4000], skies: 0 } },
};
// (THE TROLLS' CITY, the Troll Chieftain's hall in the jungle: its map and its jungle by tools/troll_city_files.ts; godot/scripts/jungle/troll_city.gd)
PLACES.trollcity = {
  out: 'godot/assets/troll_city', layings: ['trollcity'], mist: 0, widest: 2048,
  lay: () => CITY9.layCity(cityLayout(), cityJungle(), cityWay()), dot: CITY9.dot, seen: citySeen(),
  // (no sky is ever seen, and no cloud)
  sky: { pictures: [['far', 8, 8, () => 1], ['clouds', 8, 8, () => 0], ['smoke', 320, 320, CITY9.smoke]], tones: () => ({ night: [[0, 0, 0], [10, 20, 40]], day: [[0, 0, 0], [10, 20, 40]] }), more: { moon: [0, -4000], skies: 0 } },
};
