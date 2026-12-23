// THE FOUR STILLS of the king's tomb anew: where each stands on floor 1's own map, and the light its room is given by hand.
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as T from '../src/art/king_tomb';
import * as Y from '../src/art/yard_anew';

export const VIEWS: Record<string, { x: number; y: number }> = {
  first: { x: 108.2, y: 54.5 },
  fight: { x: 90.3, y: 74.8 },
  edge: { x: 125.6, y: 63.2 },
  warden: { x: 68.5, y: 163.5 },
  // (floor 2, the Headsman's yard)
  yard_first: { x: 10.9, y: 34.9 },
  yard_fight: { x: 112.6, y: 36.2 },
  yard_edge: { x: 31.2, y: 80.8 },
  yard_headsman: { x: 120.4, y: 99.4 },
};
export function layTomb(name: string): void {
  if (name.startsWith('yard')) return layYard(name);
  const v = VIEWS[name], L = JSON.parse(fs.readFileSync('godot/assets/floor1v4/layout.json', 'utf8')) as T.Layout;
  const items = JSON.parse(fs.readFileSync('godot/assets/looks/floor1v4.json', 'utf8')).items as { layer: string; kind: string; what?: string; x: number; y: number; d: number | null }[];
  const things: T.Thing[] = [];
  for (const i of items) {
    if (!['prop', 'wallpiece', 'other'].includes(i.kind) || !i.what) continue;
    const a = i.x / 16, b = i.y / 8;
    things.push({ what: i.what, x: (a + b) / 2, y: (b - a) / 2 });
  }
  T.clearHoles();
  T.lay(L, things.filter((t) => Math.abs(t.x - v.x) < 32 && Math.abs(t.y - v.y) < 32), { up: { x: 107, y0: 53, y1: 56 }, boss: { x: 75, y0: 161, y1: 164 } });
  LIGHT[name]?.();
  T.light(Math.floor(v.x) - 34, Math.floor(v.y) - 34, Math.floor(v.x) + 34, Math.floor(v.y) + 34);
}
const LIGHT: Record<string, () => void> = {
  // (he comes in from the town: a king of brass in the floor before him, the grate's bars across him)
  first: () => {
    T.dropHoles(108, 45, 124, 62);
    T.addHole(115.2, 55, 4.4, 1, 3);
    T.addHole(120.5, 44.2, 3.6, 0, 11);
    T.addBrass(115.6, 54.9, false);
  },
};

/** A file, or the same packed (the layings made after the first are). */
const read = (f: string): string => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : gunzipSync(fs.readFileSync(`${f}.gz`)).toString('utf8'));
/** What stands on a floor today and where, from its look: each once. */
function thingsOf(look: string): T.Thing[] {
  const seen = new Set<string>(), out: T.Thing[] = [];
  for (const i of JSON.parse(read(look)).items as { kind: string; what?: string; x: number; y: number }[]) {
    if (!['prop', 'wallpiece', 'other'].includes(i.kind) || !i.what) continue;
    const a = i.x / 16, b = i.y / 8, x = (a + b) / 2, y = (b - a) / 2, k = `${i.what} ${x.toFixed(2)} ${y.toFixed(2)}`;
    if (!seen.has(k)) (seen.add(k), out.push({ what: i.what, x, y }));
  }
  return out;
}
/** One of floor 2's layings, whole (floor2v3, floor2v3_n1, ...). */
export function layFloor2(laying: string): T.Layout {
  const L = JSON.parse(read(`godot/assets/${laying}/layout.json`)) as T.Layout;
  Y.begin();
  T.clearHoles();
  T.lay(L, thingsOf(`godot/assets/looks/${laying}.json`), {});
  return L;
}
function layYard(_name: string): void { layFloor2('floor2v3'); }
