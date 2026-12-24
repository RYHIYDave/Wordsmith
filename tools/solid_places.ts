// THE PLACES MADE SOLID (tools/godot_solid.ts bakes them): each its layings, how one is laid, its deep, its mist, and where its files go.
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { Deep } from '../src/art/solid/deep';
import type { Layout, RGB } from '../src/art/solid/world';
import { MIST, layTomb } from '../src/art/king_tomb';
import type { Laid, Thing } from '../src/art/king_tomb';
import { TOMB_DEEP } from '../src/art/king_tomb_deep';
import { MIST as YARD_MIST, layYard } from '../src/art/yard_anew';
import { layRow } from '../src/art/row_anew';
import * as YD from '../src/art/yard_deep';
import { DEEP, HOT, layIron } from '../src/art/iron_prison';
import { DOORS, IRON_DEEP, TURNS, WHEEL, turned } from '../src/art/iron_prison_deep';
import { MIST as CHAPEL_MIST, chandelierShade, chandelierThings, layChapel, layFilm } from '../src/art/bone_chapel';
import { CHAPEL_DEEP } from '../src/art/bone_chapel_deep';
import * as LAIR from '../src/art/lair_mine';
import type { Mover as LairMover } from '../src/art/lair_mine';
import * as FN from '../src/art/fen_anew';
import * as FD from '../src/art/fen_deep';
import { rowOf } from '../src/art/solid/world';
import { layPinewood } from '../src/art/pinewood_things';
import { CH as PCH, CW as PCW, coins } from '../src/art/pinewood_anew';
import { PIT_DEEP, TEMPLE_DEEP } from '../src/art/lair_mine_deep';
import * as MASQUE from '../src/art/masque_anew';
import { MIST as MASQUE_MIST } from '../src/art/masque_kit';
import { MIST as HOUSE_MIST } from '../src/art/quiet_house_kit';
import { CITY, layHouse } from '../src/art/quiet_house';
import { FAR as GARDEN_MIST } from '../src/art/garden_anew';
import { layGarden } from '../src/art/garden_things';
import { CITY_DEEP } from '../src/art/garden_deep';

/** Water one sees into (world.ts Skin.sea): the pictures Godot paints it with, and the rows of colours it chooses from (the dusk, the light far off, nearer, near). */
export type Sea = { pictures: Sky['pictures']; rows: () => RGB[][]; more: () => Record<string, unknown> };
export type Place = { out: string; layings: string[]; lay: (name: string, step?: number) => { movers: (Laid['movers'][number] | LairMover | MASQUE.Mover)[]; more: Record<string, unknown> }; deep?: Deep; mist: number; sea?: Sea;
  /** What lies beyond and below the place's other part, where it has one (shared.solid far2, near2). */
  deep2?: Deep; mist2?: number;
  /** The widest the sheet of what stands may be (4096 if not told). */
  widest?: number;
  sky?: Sky;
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
export const PLACES: Record<string, Place> = {
  fen: {
    out: 'godot/assets/fen_anew', layings: ['floor10v3', 'floor10v3_n1', 'floor10v3_n3', 'floor10v3_n4'], mist: FN.SEA,
    lay: (name) => FN.layFen({ name, layout: read(`godot/assets/${name}/layout.json`) as Layout, walks: read(`godot/assets/${name}/walkways.json`), holds: read(`godot/assets/${name}/holds.json`), gate: read('godot/assets/f10gate/gate.json') }),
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
    lay: (name, n) => name.endsWith('_row') ? layRow(read(`godot/assets/${name.slice(0, -4)}/layout.json`) as Layout) : layYard({ layout: read(`godot/assets/${name}/layout.json`) as Layout, things: once(read(`godot/assets/looks/${name}.json`).items) }, n),
    sky: {
      pictures: [['far', YD.PW, YD.PH, (x, y) => { YD.ready(); return YD.dot(x, y); }], ['clouds', YD.CW, YD.CH, (x, y) => Math.round(YD.cloud(x, y) * 255)]],
      tones: YD.tones, more: { moon: [YD.MOON.x, YD.MOON.y], skies: YD.SKY, bridge: [YD.BRIDGE.x0, YD.BRIDGE.x1, YD.BRIDGE.y] },
    },
  },
  iron: {
    out: 'godot/assets/iron_anew', layings: ['floor3v4', 'floor3v4_n1', 'floor3v4_n2', 'floor3v4_n3'], deep: IRON_DEEP, mist: DEEP, rows: { hot: HOT, deep: DEEP }, wheel: { steps: TURNS, box: WHEEL, at: turned }, deepMore: { doors: DOORS },
    // (its look has pictures without names: what stands where is written down by tools/iron_prison_things.ts)
    lay: (name) => layIron({ name, layout: read(`godot/assets/${name}/layout.json`), things: read('tools/iron_prison_things.json')[name].things }) as Laid,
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
  // (floor 17, the Masque, by its fires behind tinted panes: godot/scripts/masque_anew.gd; what stands on it by name, tools/floor17_things.ts)
  masque: {
    out: 'godot/assets/masque_anew', layings: ['floor17'], deep: MASQUE.NIGHT, mist: MASQUE_MIST,
    lay: () => MASQUE.layMasque(read('godot/assets/floor17/layout.json') as Layout, read('tools/floor17_things.json')),
  },
  // (floor 14, the House of Quiet: what stands on it by name, tools/floor14_things.ts; the beds its own patients lie in, by the game's file)
  house: {
    out: 'godot/assets/house_anew', layings: ['floor14'], deep: CITY, mist: HOUSE_MIST, heights: true, widest: 2560,
    lay: (name) => layHouse(read(`godot/assets/${name}/layout.json`) as Layout, read('tools/floor14_things.json'),
      (read(`godot/assets/${name}/monsters.json`).monsters as { a1?: { bed: number; bt: number } }[]).filter((m) => m.a1?.bed === 1).map((m) => ({ tx: m.a1!.bt % 109, ty: Math.floor(m.a1!.bt / 109) }))),
  },
  // (floor 16, the Swan Gardens: open to the morning, and below its edge the city in the mist; what stands there by name, tools/floor16_things.ts)
  garden: {
    out: 'godot/assets/garden_anew', layings: ['floor16'], deep: CITY_DEEP, mist: GARDEN_MIST, widest: 2048,
    lay: (name) => layGarden(read(`godot/assets/${name}/layout.json`) as Layout, read('tools/floor16_things.json')) as Laid,
  },
  // (floor 9, the pinewood and its two lairs: ground on every side; what stands there by name, tools/floor9_things.ts)
  pinewood: {
    out: 'godot/assets/pinewood_anew', layings: ['floor9', 'floor9_n1', 'floor9_n2', 'floor9_n3'], mist: 0, widest: 2048,
    lay: (name) => layPinewood(read(`godot/assets/${name}/layout.json`) as Layout, read('tools/floor9_things.json')[name]),
    // (no sky is ever seen: its cloud picture is the coins of light the roof of needles lets through)
    sky: { pictures: [['far', 8, 8, () => 1], ['clouds', PCW, PCH, coins]], tones: () => ({ night: [[0, 0, 0], [40, 60, 60]], day: [[0, 0, 0], [40, 60, 60]] }), more: { moon: [0, 0], skies: 0 } },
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
