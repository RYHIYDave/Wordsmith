// WHAT HE WALKS AGAINST IS SEEN, AND WHAT IS SEEN HE WALKS AGAINST (the later towns painted anew): the map's own walk grid against the painted solids. A tile of the floor that is shut
// must have something standing on it (or one of its people); a tile that is open must have nothing knee-high over its middle.
//   npx tsx tools/check_stands.ts <camp|rim>      ends with 1 if anything is wrong
import fs from 'node:fs';
import * as A from '../src/art/solid/world';
import type { Layout } from '../src/art/solid/world';
import { MAIN } from './town_mains';
const who = process.argv[2], M = MAIN[who], L = JSON.parse(fs.readFileSync(M.layout, 'utf8')) as Layout, laid = M.lay(L) as { movers: { kind: string; i: number; steps: (Parameters<typeof A.stood>[0] | null)[] }[] };
const O = A.objsNow().filter((o: any) => !o.ghost && !o.lies && o.z1 > 0.3) as any[];
const walk = (i: number, j: number): boolean => !!L.walk[j * L.w + i], floor = (i: number, j: number): boolean => L.tiles[j * L.w + i] === 1;
// (a thing the map holds a body off by its own round, `rounds`, stands on an open tile)
// (the walls themselves are no objects: only what stands on the floor is asked)
const near = (i: number, j: number, grow: number): number => { let n = 0; for (const o of O) if (o.x1 > i - grow && o.x0 < i + 1 + grow && o.y1 > j - grow && o.y0 < j + 1 + grow) for (let v = 0; v < 6; v++) for (let u = 0; u < 6; u++) for (const z of [0.2, 0.4, 0.55, 0.7, 0.85, 1, 1.15, 1.3]) if (o.f(i + (u + 0.5) / 6, j + (v + 0.5) / 6, z) < 0.02) { n++; } return n; };
let bad = 0, shut = 0, open = 0;
for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) {
  if (!floor(i, j) || M.story?.some(([a, b]) => a === i && b === j)) continue;
  if (!walk(i, j)) { shut++; if (!near(i, j, 0) && !M.folk.some(([, x, y]) => Math.floor(x) === i && Math.floor(y) === j)) { bad++; console.log(`STANDS WRONG: he is stopped at ${i},${j} and nothing stands there`); } }
  else { open++; if ((L as { rounds?: { x: number; y: number; pit?: boolean }[] }).rounds?.some((q) => !q.pit && Math.floor(q.x) === i && Math.floor(q.y) === j)) continue; const c = O.filter((o) => o.f(i + 0.5, j + 0.5, 0.3) < 0 || o.f(i + 0.5, j + 0.5, 0.55) < 0); if (c.length) { bad++; console.log(`STANDS WRONG: something stands on the middle of ${i},${j}, and he walks through it`); } }
}
void laid; console.log(`STANDS ${who}: ${shut} shut tiles and ${open} open ones asked, ${bad} wrong`);
process.exit(bad ? 1 : 0);
