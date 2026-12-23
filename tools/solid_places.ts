// THE PLACES MADE SOLID (tools/godot_solid.ts bakes them): each its layings, how one is laid, its deep, its mist, and where its files go.
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { Deep } from '../src/art/solid/deep';
import type { Layout, RGB } from '../src/art/solid/world';
import { MIST, layTomb } from '../src/art/king_tomb';
import type { Laid, Thing } from '../src/art/king_tomb';
import { TOMB_DEEP } from '../src/art/king_tomb_deep';

export type Place = { out: string; layings: string[]; lay: (name: string) => Laid; deep?: Deep; mist: number; sky?: Sky };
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
  // (a room's own ground lifts what is recorded on it: put back where it stands)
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
};
