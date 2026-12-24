// WHERE THE FAR WALL IS SEEN on a laying of floor 6: along the way from where he comes in to the boss, every third tile, which dots of the
// phone's screen (one in 24) see past the land. tools/quarry_sight.py finds from it how the far picture must lie and slide, so that HE is seen.
//   npx tsx tools/quarry_sight.ts <laying> <out.json>
import fs from 'node:fs';
import * as A from '../src/art/solid/world';
import { PLACES, read } from './solid_places';
const [name, out] = process.argv.slice(2), L = read(`godot/assets/${name}/layout.json`);
PLACES.quarry.lay(name);
const at = (x: number, y: number): number => Math.floor(y) * L.w + Math.floor(x), a = at(L.start.x, L.start.y), b = at(L.boss.x, L.boss.y), came = new Map<number, number>([[a, a]]), q = [a];
for (let i = 0; i < q.length && !came.has(b); i++) for (const d of [1, -1, L.w, -L.w]) { const n = q[i] + d; if (L.walk[n] && !came.has(n)) { came.set(n, q[i]); q.push(n); } }
const way: number[] = [];
for (let c = b; c !== a; c = came.get(c)!) way.unshift(c);
way.unshift(a);
const views = [];
for (let i = 0; i < way.length; i += 3) {
  const x = way[i] % L.w + 0.5, y = Math.floor(way[i] / L.w) + 0.5, cx = Math.round((x - y) * 32), cy = Math.round((x + y) * 16) - 24;
  let s = '';
  for (let v = -288; v < 292; v += 24) for (let u = -624; u < 633; u += 24) s += A.look(cx + u, cy + v, false).c ? '0' : '1';
  views.push({ i, x, y, cx, cy, s });
}
fs.writeFileSync(out, JSON.stringify(views));
console.log(name, way.length, 'tiles,', views.length, 'views; the pit is seen from', views.filter((v) => v.s.split('1').length > 40).length);
