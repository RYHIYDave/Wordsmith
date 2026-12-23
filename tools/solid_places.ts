// THE PLACES MADE SOLID (tools/godot_solid.ts bakes them): each its layings, how one is laid, its deep, its mist, and where its files go.
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { Deep } from '../src/art/solid/deep';
import type { Layout } from '../src/art/solid/world';
import { MIST, layTomb } from '../src/art/king_tomb';
import type { Laid, Thing } from '../src/art/king_tomb';
import { TOMB_DEEP } from '../src/art/king_tomb_deep';
import { MIST as CHAPEL_MIST, bits, chandelierShade, chandelierThings, layChapel, layFilm } from '../src/art/bone_chapel';
import { CHAPEL_DEEP } from '../src/art/bone_chapel_deep';

export type Place = { out: string; layings: string[]; lay: (name: string, step?: number) => Laid;
  /** (small things the game stands on the floor itself, each its own picture in colours: <out>/bits.solid (a PNG) and bits_names.solid (JSON): so named that the export takes them) */
  bits?: { at: [number, number]; lay: () => void; things: () => { name: string; things: ReturnType<typeof chandelierThings> }[] }; deep: Deep; mist: number;
  /** (how high each fourth dot of its ground is, kept too: for a light that turns, solid_place.gd) */
  heights?: boolean;
  /** (a thing that turns, a film of its own: how many pictures, where it hangs while they are made, the dark it is laid in, the things it is at
   *  each; and its shadow on its own plane, a picture so many tiles wide) */
  film?: { name: string; n: number; at: [number, number, number]; lay: () => void; things: (n: number) => ReturnType<typeof chandelierThings>; shade: (u: number, v: number) => boolean; wide: number } };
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
  tomb: {
    out: 'godot/assets/prison_anew', layings: ['floor1v4', 'floor1v4_n1', 'floor1v4_n2', 'floor1v4_n3'], deep: TOMB_DEEP, mist: MIST,
    lay: (name) => {
      const t = today(name), ys = t.gate.tiles.map((q: number[]) => q[1]);
      return layTomb({ name, layout: t.layout, things: t.things, arches: t.arches, up: { x: t.gate.up.x, y0: Math.min(...ys), y1: Math.max(...ys) + 1 } });
    },
  },
  chapel: {
    out: 'godot/assets/chapel_anew', layings: ['floor4v4', 'floor4v4_n1', 'floor4v4_n2', 'floor4v4_n3'], deep: CHAPEL_DEEP, mist: CHAPEL_MIST, heights: true,
    film: { name: 'chandelier', n: 32, at: [20.5, 20.5, 2.5], lay: () => layFilm(20.5, 20.5, 2.5), things: (n) => chandelierThings(20.5, 20.5, 2.5, n, 32), shade: chandelierShade, wide: 6 },
    bits: { at: [20.5, 20.5], lay: () => layFilm(20.5, 20.5, 2.5), things: () => bits(20.5, 20.5) },
    lay: (name, step = 0) => {
      const t = read('tools/floor4_things.json')[name];
      return layChapel({ name, layout: read(`godot/assets/${name}/layout.json`), things: t.things, tiles: t.tiles, wayIn: t.wayIn, breaks: t.breaks }, step);
    },
  },
};
