// WHAT THE GREAT FURNACE (src/art/great_furnace.ts) DOES TO THE FOUR MAPS OF FLOOR 3: the tiles it opens (what stood there is gone) and the tiles it shuts (what stands
// there now), his hall's furnace: godot/assets/furnace_anew/ways.json, read by godot/scripts/great_furnace.gd. By each map's own seed.
//   npx tsx tools/great_furnace_ways.ts      (after any change of what stands where; and it checks that every way can be walked)
import fs from 'node:fs';
import { layFurnace } from '../src/art/great_furnace';
import { PLACES, read } from './solid_places';

const out: Record<string, unknown> = {};
let wrong = 0;
for (const name of PLACES.furnace.layings) {
  const L = read(`godot/assets/${name}/layout.json`), q = layFurnace({ name, layout: L, things: read('tools/iron_prison_things.json')[name].things }), m = q.more as any, W = m.ways as { open: number[]; shut: number[] };
  out[String(L.seed)] = { name, face: m.face, plane: m.plane, centre: m.centre, open: W.open.sort((a, b) => a - b), shut: W.shut.sort((a, b) => a - b) };
  // (every door counted open: from the start to everything one must come to)
  const walk = Uint8Array.from(L.walk as number[]);
  for (const t of W.open) walk[t] = 1;
  for (const t of W.shut) walk[t] = 0;
  for (const d of L.doors) for (const t of [...d.way, ...(d.tiles ?? [])]) walk[t] = 1;
  const far = new Int32Array(walk.length).fill(-1), s = Math.floor(L.start.y) * L.w + Math.floor(L.start.x), Q = [s];
  far[s] = 0;
  for (let i = 0; i < Q.length; i++) for (const o of [Q[i] - 1, Q[i] + 1, Q[i] - L.w, Q[i] + L.w]) if (o >= 0 && o < walk.length && walk[o] && far[o] < 0) (far[o] = far[Q[i]] + 1), Q.push(o);
  const say = (what: string, x: number, y: number, by = 1): void => { let ok = false; for (let j = -by; j <= by; j++) for (let i = -by; i <= by; i++) if (far[(Math.floor(y) + j) * L.w + Math.floor(x) + i] >= 0) ok = true; if (!ok) { wrong++; console.log(`WRONG ${name}: ${what} at ${x}, ${y} cannot be come to`); } };
  for (const p of L.props) if (p.kind !== 'gone' && p.i !== L.furnace.crank) say(p.kind, p.x, p.y);
  const M = read(`godot/assets/${name}/monsters.json`).monsters as any[], under = M.filter((k) => !k.boss && k.kind !== 'stoker' && W.shut.includes(Math.floor(k.y) * L.w + Math.floor(k.x)));
  for (const k of under) console.log(`  ${name}: ${k.kind} at ${k.x}, ${k.y} stands in something new`);
  for (const r of L.rooms) say(`room ${r.id}`, r.x + r.w / 2, r.y + r.h / 2, 3);
  let cut = 0;
  for (let c = 0; c < walk.length; c++) if (walk[c] && far[c] < 0 && L.walk[c]) cut++;
  const B = L.rooms.find((r: any) => r.kind === 'boss');
  let free = 0;
  for (let j = B.y; j < B.y + B.h; j++) for (let i = B.x; i < B.x + B.w; i++) free += walk[j * L.w + i];
  console.log(`${name}: ${W.open.length} opened, ${W.shut.length} shut, ${cut} tiles cut off, ${under.length} monsters to move, his hall ${free} of ${B.w * B.h} tiles free, ${far[Math.floor(B.y + B.h / 2) * L.w + Math.floor(B.x + B.w / 2)]} steps from the start`);
}
fs.mkdirSync('godot/assets/furnace_anew', { recursive: true });
fs.writeFileSync('godot/assets/furnace_anew/ways.json', JSON.stringify(out));
console.log(wrong ? `WAYS WRONG: ${wrong}` : 'WAYS RIGHT');
