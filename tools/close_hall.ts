// THE HALL BEHIND THE STOKER'S LEVEL, TAKEN OUT OF IT. His words, 27 Dec 2026: “Also, there's still a fire wall in the stokers level”. Floor 3's four layings had the hall of its old
// boss behind a gateway full of fire. He is met on his shore now, and nobody goes there: his hall, the gateway and the stub of passage before it are gone from the map, and the wall of
// the room before it goes on where they were. Done ONCE to each laying's layout.json(.gz): a door that was (kind `walled`: no tiles; the doors after it keep their numbers, for saves).
//   And what the place had painted elsewhere stays where it was (iron_prison.ts asks for it by the length of its walls, and one of them is longer now): its grates and the stretches of
//   its walls are written down in tools/iron_prison_things.json (`was`).
//   npx tsx tools/close_hall.ts        (one that is closed already is left alone); then npx tsx tools/godot_solid.ts iron, tools/flat_ground.ts iron
import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
import * as A from '../src/art/solid/world';
import { PLACES, read } from './solid_places';

const all = read('tools/iron_prison_things.json');
for (const name of PLACES.iron.layings) {
  const L = read(`godot/assets/${name}/layout.json`), g = L.doors.findIndex((d: any) => d.kind === 'bossgate');
  if (g < 0) { console.log(name, 'closed already'); continue; }
  const laid = PLACES.iron.lay(name) as any, w: number = L.w, d = L.doors[g], boss = L.rooms.find((r: any) => r.kind === 'boss');
  const faces: any[] = [];
  A.faces((f, p, a, b) => faces.push([f, p, a, b]));
  // what goes: his room with its walls, the gateway, and the passage from it to the room before
  const gone = new Set<number>(), inside = (r: any, x: number, y: number, by = 0): boolean => x >= r.x - by && y >= r.y - by && x < r.x + r.w + by && y < r.y + r.h + by;
  for (let y = boss.y - 1; y <= boss.y + boss.h; y++) for (let x = boss.x - 1; x <= boss.x + boss.w; x++) gone.add(y * w + x);
  const out: number[] = [...d.way];
  let before: any = null;
  while (out.length) {
    const c = out.pop()!, x = c % w, y = Math.floor(c / w), r = L.rooms.find((q: any) => q !== boss && inside(q, x, y));
    if (r) { before = r; continue; }
    if (L.tiles[c] !== 1 || (gone.has(c) && !d.way.includes(c)) || gone.has(-c)) continue;
    gone.add(c); gone.add(-c);
    out.push(c - 1, c + 1, c - w, c + w);
  }
  for (const c of [...gone]) if (c < 0) gone.delete(c);
  const kept = (c: number): boolean => !gone.has(c) && L.tiles[c] === 1;
  const by = (c: number): boolean => [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1].some((o) => kept(c + o));
  // (the walls that stood round it alone go too)
  for (const c of [...gone]) for (const o of [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1]) if (L.tiles[c + o] === 2 && !by(c + o)) gone.add(c + o);
  const like = L.tiles.findIndex((t: number, c: number) => t === 2 && !gone.has(c) && !L.cut[c] && inside(before, c % w, Math.floor(c / w), 1));
  const layers = Object.keys(L).filter((k) => Array.isArray(L[k]) && L[k].length === w * L.h);
  let walls = 0;
  for (const c of gone) { const wall = by(c); if (wall) walls++; for (const k of layers) L[k][c] = wall ? L[k][like] : 0; }
  // (and no step leads there: height.ts, 1 to +x, 2 to -x, 4 to +y, 8 to -y)
  for (const c of gone) for (const [o, bit] of [[-1, 1], [1, 2], [-w, 4], [w, 8]]) if (kept(c + o)) L.step[c + o] &= ~bit;
  L.doors[g] = { ...d, kind: 'walled', room: before.id, tiles: [], way: [], ...(d.piers ? { piers: [] } : {}), open: 1, want: 1 };
  L.rooms = L.rooms.filter((r: any) => r !== boss);
  L.boss = { ...L.boss, x: L.arena.keeper.x, y: L.arena.keeper.y };
  const T = all[name], keep = (t: any): boolean => !gone.has(Math.floor(t.y) * w + Math.floor(t.x));
  const n = T.things.length;
  T.things = T.things.filter(keep);
  // (a grate: [face, its wall's line, where on it, how long])
  T.was = { faces: faces.filter(([f, p, a, b]) => !(f === 'y' ? inside(boss, (a + b) / 2, p) : inside(boss, p, (a + b) / 2))),
    grates: laid.more.walls.map((q: number[]) => [q[0] ? 'y' : 'x', q[1], q[2] - q[3], q[3] * 2]).filter(([f, p, u, l]: any[]) => !(f === 'y' ? inside(boss, u + l / 2, p + 1) : inside(boss, p + 1, u + l / 2))) };
  const f = `godot/assets/${name}/layout.json`;
  if (fs.existsSync(f)) fs.writeFileSync(f, JSON.stringify(L)); else fs.writeFileSync(`${f}.gz`, gzipSync(JSON.stringify(L), { level: 9 }));
  console.log(name, 'tiles gone', gone.size, 'wall anew', walls, 'room before', before.id, 'things gone', n - T.things.length, 'layers', layers.join(' '), 'faces', T.was.faces.length, 'grates', T.was.grates.length, 'of', laid.more.walls.length);
}
fs.writeFileSync('tools/iron_prison_things.json', JSON.stringify(all));
