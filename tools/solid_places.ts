// THE PLACES MADE SOLID (tools/godot_solid.ts bakes them): each its layings, how one is laid, its deep, its mist, and where its files go.
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { Deep } from '../src/art/solid/deep';
import type { Layout } from '../src/art/solid/world';
import { MIST, layTomb } from '../src/art/king_tomb';
import type { Laid, Thing } from '../src/art/king_tomb';
import { TOMB_DEEP } from '../src/art/king_tomb_deep';
import type { Mover as FaceMover } from '../src/art/face_floor';
import * as LAIR from '../src/art/lair_mine';
import type { Mover as LairMover } from '../src/art/lair_mine';
import { FACES_DEEP } from '../src/art/face_deep';
import { layFaces } from '../src/art/face_floor';
import * as FACES from '../src/art/face_hall';
import * as WORKS from '../src/art/face_works';
import { PIT_DEEP, TEMPLE_DEEP } from '../src/art/lair_mine_deep';

/** `deep2`, `mist2`: what lies beyond and below the place's other part, where it has one (shared.solid far2, near2). */
export type Place = { out: string; layings: string[]; lay: (name: string) => { movers: (Laid['movers'][number] | LairMover | FaceMover)[]; more: Record<string, unknown> }; deep: Deep; mist: number; deep2?: Deep; mist2?: number };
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
  // (floor 5, the mine that becomes his temple: what stands on it by name, tools/floor5_things.ts)
  lair: {
    out: 'godot/assets/lair_anew', layings: ['floor5v4', 'floor5v4_n1', 'floor5v4_n2', 'floor5v4_n3'], deep: PIT_DEEP, mist: LAIR.MIST, deep2: TEMPLE_DEEP, mist2: LAIR.MIST2,
    lay: (name) => LAIR.layLair(read(`godot/assets/${name}/layout.json`) as Layout, read(`tools/floor5_things/${name}.json`)),
  },
  // (floor 15, the Hall of Faces: godot/scripts/faces_anew.gd; its one laying)
  faces: { out: 'godot/assets/faces_anew', layings: ['floor15'], deep: FACES_DEEP, mist: FACES.MIST, lay: () => layFaces(read('godot/assets/floor15/layout.json') as Layout) },
  works: { out: 'godot/assets/works_look', layings: ['floor15'], deep: FACES_DEEP, mist: WORKS.MIST, lay: () => WORKS.layWorks(read('godot/assets/floor15/layout.json') as Layout) },
};
