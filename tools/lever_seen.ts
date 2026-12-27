// A GATE'S LEVER WHERE THE CAMERA SEES IT ("GATE LEVERS NOBODY CAN MISS"): a lever in a room's side corner stands behind the room's own
// front wall, and the painted place then has no picture of it at all. This finds, for one laying, how much of its lever is seen from
// each free tile of its room that has a wall behind it, and with --to=x,y moves it there: in the layout, and in the painted place
// (its two pictures painted anew where it now stands, put on the place's sheet by tools/lever_seen.py; all else stays as it is).
//   npx tsx tools/lever_seen.ts <lair|chapel|iron> <laying>               what is seen from where, the best first
//   npx tsx tools/lever_seen.ts <lair|chapel|iron> <laying> --to=x,y
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
import * as A from '../src/art/solid/world';
import { PLACES, read } from './solid_places';

const [what, name, ...more] = process.argv.slice(2), place = PLACES[what], to = more.find((q) => q.startsWith('--to='))?.slice(5).split(',').map(Number);
const file = `godot/assets/${name}/layout.json`, L = read(file), at = L.props.findIndex((p: any) => p.kind === 'lever' && p.name !== 'crank'), lever = L.props[at];
const room = L.rooms.find((r: any) => lever.tx >= r.x && lever.tx < r.x + r.w && lever.ty >= r.y && lever.ty < r.y + r.h);
// (what stands solid has no ground to walk on under it: the lever's own tile is free again once it is gone)
L.walk[lever.ty * L.w + lever.tx] = 1;
const free = (x: number, y: number): boolean => !!L.walk[y * L.w + x];
/** The place laid as if its layout were `l`. */
const laid = (l: any): any => {
  const e = fs.existsSync, r = fs.readFileSync;
  (fs as any).existsSync = (f: any) => f === file || e(f);
  (fs as any).readFileSync = (f: any, o: any) => (f === file ? JSON.stringify(l) : r(f, o));
  const q = place.lay(name);
  (fs as any).existsSync = e; (fs as any).readFileSync = r;
  return q;
};
/** What is seen of a mover at one of its steps. */
const seen = (things: any): any[] => {
  const m = new Map<number, { d: number; p: number[] }>();
  A.withThings(things, () => {
    for (const t of things) {
      const [x0, y0, z0, x1, y1, z1] = t.box;
      for (let y = Math.floor((x0 + y0) * 16 - z1 * A.ZPX) - 1; y <= (x1 + y1) * 16 - z0 * A.ZPX + 1; y++) for (let x = Math.floor((x0 - y1) * 32) - 1; x <= (x1 - y0) * 32 + 1; x++) {
        const o = A.look(x, y, false);
        if (!o.c) continue;
        if (!m.has(o.id)) m.set(o.id, { d: o.d, p: [] });
        m.get(o.id)!.p.push(x, y, o.c);
      }
    }
  });
  return [...m.values()];
};
const dots = (q: any[]): number => new Set(q.flatMap(({ p }) => p.filter((_: number, i: number) => i % 3 === 0).map((x: number, i: number) => `${x},${p[i * 3 + 1]}`))).size;
const moved = (x: number, y: number): any => ({ ...lever, x: x + 0.5, y: y + 0.5, tx: x, ty: y });

if (!to) {
  const taken = new Set(L.props.filter((p: any) => p !== lever && p.solid).map((p: any) => `${Math.floor(p.x)},${Math.floor(p.y)}`)), spots: number[][] = [];
  for (let y = room.y; y < room.y + room.h; y++) for (let x = room.x; x < room.x + room.w; x++) if (free(x, y) && !taken.has(`${x},${y}`) && (!free(x - 1, y) || !free(x, y - 1))) spots.push([x, y]);
  const foes = read(`godot/assets/${name}/monsters.json`).monsters.map((m: any) => [m.x, m.y]);
  const got = spots.map(([x, y]) => {
    const l = { ...L, props: L.props.map((p: any, i: number) => (i === at ? moved(x, y) : p)) }, m = laid(l).movers.find((q: any) => q.kind === 'prop' && q.x === x + 0.5 && q.y === y + 0.5);
    return { x, y, up: dots(seen(m.steps[0])), down: dots(seen(m.steps[1])), foe: Math.min(...foes.map(([a, b]: number[]) => Math.hypot(a - x - 0.5, b - y - 0.5))) };
  });
  console.log(`${name}: its lever at ${lever.tx},${lever.ty}`);
  for (const q of got.sort((a, b) => b.up - a.up)) console.log(`  ${q.x},${q.y}  up ${q.up} dots, down ${q.down}  (nearest foe ${q.foe.toFixed(1)} off)${q.x === lever.tx && q.y === lever.ty ? '  <- today' : ''}`);
} else {
  if (!free(to[0], to[1])) throw new Error('something stands there');
  L.props[at] = moved(to[0], to[1]);
  L.walk[to[1] * L.w + to[0]] = 0;
  for (const q of L.levers) if (q.x === lever.tx && q.y === lever.ty) (q.x = to[0]), (q.y = to[1]);
  const m = laid(L).movers.find((q: any) => q.kind === 'prop' && q.x === to[0] + 0.5 && q.y === to[1] + 0.5);
  const s = JSON.stringify(L);
  if (fs.existsSync(file)) fs.writeFileSync(file, s); else fs.writeFileSync(file + '.gz', gzipSync(s, { level: 9 }));
  execFileSync('python3', ['tools/lever_seen.py', `${place.out}/${name}.solid`], { input: JSON.stringify({ i: m.i, x: m.x, y: m.y, steps: m.steps.map(seen) }), stdio: ['pipe', 'inherit', 'inherit'] });
}
