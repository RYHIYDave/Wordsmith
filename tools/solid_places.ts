// THE PLACES MADE SOLID (tools/godot_solid.ts bakes them): each its layings, how one is laid, its deep, its mist, and where its files go.
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { Deep } from '../src/art/solid/deep';
import type { Layout, RGB } from '../src/art/solid/world';
import { MIST, layTomb } from '../src/art/king_tomb';
import type { Laid, Thing } from '../src/art/king_tomb';
import { TOMB_DEEP } from '../src/art/king_tomb_deep';

export type Place = { out: string; layings: string[]; lay: (name: string) => Laid; deep?: Deep; mist: number; sky?: Sky; beam?: () => RGB[] };
// (`beam`: every colour as it is where a light of its own shape falls on what is baked in the shade: solid_place.gd `beam`)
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
import * as YD from '../src/art/yard_deep';
export const PLACES: Record<string, Place> = {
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
    lay: (name) => name.endsWith('_row') ? layRow(read(`godot/assets/${name.slice(0, -4)}/layout.json`) as Layout) : layYard({ layout: read(`godot/assets/${name}/layout.json`) as Layout, things: once(read(`godot/assets/looks/${name}.json`).items) }),
    sky: {
      pictures: [['far', YD.PW, YD.PH, (x, y) => { YD.ready(); return YD.dot(x, y); }], ['clouds', YD.CW, YD.CH, (x, y) => Math.round(YD.cloud(x, y) * 255)]],
      tones: YD.tones, more: { moon: [YD.MOON.x, YD.MOON.y], skies: YD.SKY, bridge: [YD.BRIDGE.x0, YD.BRIDGE.x1, YD.BRIDGE.y] },
    },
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
import * as QA from '../src/art/quarry_anew';
import { MIST as QUARRY_MIST, PINES, layQuarry } from '../src/art/quarry_anew';
import * as QD from '../src/art/quarry_deep';
/** The shortest way from where he comes in to the boss, tile by tile. */
function wayOf(L: any): number[][] {
  const at = (x: number, y: number): number => Math.floor(y) * L.w + Math.floor(x), a = at(L.start.x, L.start.y), b = at(L.boss.x, L.boss.y), came = new Map<number, number>([[a, a]]), q = [a], out: number[][] = [];
  for (let i = 0; i < q.length && !came.has(b); i++) for (const d of [1, -1, L.w, -L.w]) { const n = q[i] + d; if (L.walk[n] && !came.has(n)) { came.set(n, q[i]); q.push(n); } }
  for (let c = b; came.has(c) && c !== a; c = came.get(c)!) out.push([(c % L.w) + 0.5, Math.floor(c / L.w) + 0.5]);
  return out;
}
PLACES.quarry = {
  out: 'godot/assets/quarry_anew', layings: ['', '_n1', '_n2', '_n3'].map((n) => `floor6v3${n}`), mist: QUARRY_MIST, beam: () => (QA.paint(), QA.BEAM),
  lay: (name) => {
    const f = `godot/assets/${name}/`, T = JSON.parse(fs.readFileSync('tools/quarry_things.json', 'utf8'))[name] as [string, number, number][];
    return layQuarry({ name, layout: read(`${f}layout.json`) as Layout, things: T.map(([what, x, y]) => ({ what, x, y })), land: read(`${f}land.json`), boss: read(`${f}boss.json`), holds: read(`${f}holds.json`), sight: fs.existsSync('tools/quarry_sight.json') ? JSON.parse(fs.readFileSync('tools/quarry_sight.json', 'utf8'))[name] : { at: [0, 330, 0, 0], seen: [] }, way: wayOf(read(`${f}layout.json`)), round: process.env.WS_ROUND === '1' });
  },
  sky: {
    // (`him0` to `him3`: the piece of the far wall he is in, each time more of him; `scaff`: the scaffold on his chest)
    pictures: [['far', QD.PW, QD.PH, (x, y) => QD.dot(x, y)], ['clouds', YD.CW, YD.CH, (x, y) => Math.round(YD.cloud(x, y) * 255)],
      ...[0, 1, 2, 3].map((k): [string, number, number, (x: number, y: number) => number] => [`him${k}`, QD.HIM.w, QD.HIM.h, (x, y) => QD.dot(x + QD.HIM.x0, y + QD.HIM.y0, k)]),
      ['light', 448, 448, (x, y) => QD.shadowOf((x + 0.5) / 448, (y + 0.5) / 448)],
      ['scaff', QD.SCAFF.w, QD.SCAFF.h, QD.scaff]],
    tones: QD.tones, more: { moon: [0, -4000], skies: 0, sways: PINES, him: [QD.HIM.x0, QD.HIM.y0], scaff: [QD.SCAFF.x, QD.SCAFF.y] },
  },
};
