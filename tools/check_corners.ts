// THE WALLS CLOSE, asked of the painted dots (the rule itself: src/art/solid/corners.ts): for every wall of a place made solid, each dot of its top and of the two
// faces the eye can see is looked at through the real painter. A dot is WRONG where the eye goes through: nothing there, or something further away than the wall
// that ought to stand there (the void, the yard, the inside of the wall behind). What stands before a wall is no fault. And on the tiles: no floor beside the void,
// no two walls that touch in a point only.
//   npx tsx tools/check_corners.ts <place> <laying>      ends with 1 if anything is wrong
import * as A from '../src/art/solid/world';
import { leaks } from '../src/art/solid/corners';
import { PLACES } from './solid_places';

const [name, laying] = process.argv.slice(2), place = PLACES[name], laid = place.lay(laying) as any, more = laid.more ?? {};
const keep = (i: number, j: number): boolean => ((more.outWays ?? []) as number[][]).some(([x0, y0, x1, y1]) => i >= x0 && i < x1 && j >= y0 && j < y1);
const low = more.lowWall ?? 0.2, L = { w: A.W, h: A.H, tiles: Array.from({ length: A.W * A.H }, (_, c) => { const i = c % A.W, j = Math.floor(c / A.W), k = A.kindAt(i, j); return k === 2 && A.wallHeight(i, j) <= low + 0.01 ? 1 : k; }) };
let bad = 0;
for (const [i, j, why] of leaks(L, keep)) { bad++; console.log(`CORNERS WRONG tile ${i},${j}: ${why}`); }
const wall = (i: number, j: number): boolean => L.tiles[j * A.W + i] === 2, top = (i: number, j: number): number => (wall(i, j) ? A.wallHeight(i, j) : 0);
let dots = 0; const holes: string[] = [];
const ask = (x: number, y: number, z: number, what: string, i: number, j: number): void => {
  const X = Math.floor((x - y) * 32), Y = Math.floor((x + y) * 16 - z * A.ZPX), o = A.look(X, Y, false);
  dots++;
  // (the dot's own line meets the wall at height z, give or take a dot; anything seen lower than that is behind it)
  if (!o.c || o.z < z - 0.12) holes.push(`${what} of ${i},${j} at ${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)}: sees ${o.c ? 'height ' + o.z.toFixed(2) : 'nothing'}`);
};
for (let j = 1; j < A.H - 1; j++) for (let i = 1; i < A.W - 1; i++) if (wall(i, j) && !A.cutAt(i, j)) {
  const h = A.wallHeight(i, j), N = 12, near = 0.06;
  for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) {
    // (at an outer edge a dot may lie half off it)
    const u = (a + 0.5) / N, v = (b + 0.5) / N, in0 = (q: number, n: boolean): number => (n ? q : near + q * (1 - 2 * near));
    ask(i + in0(u, wall(i - 1, j) && wall(i + 1, j)), j + in0(v, wall(i, j - 1) && wall(i, j + 1)), h, 'top', i, j);
  }
  for (const f of ['x', 'y'] as const) {
    const o = f === 'x' ? top(i + 1, j) : top(i, j + 1);
    for (let b = 0; b < 40; b++) { const z = o + 0.1 + (b / 40) * (h - o - 0.16); if (h - o < 0.3) break; for (let a = 0; a < N; a++) { const u = near + ((a + 0.5) / N) * (1 - 2 * near); ask(f === 'x' ? i + 1 : i + u, f === 'x' ? j + u : j + 1, z, `face ${f}`, i, j); } }
  }
}
// (what is cut on purpose: a window, a gate's mouth)
const cuts = ((more.cuts ?? []) as number[][]), real = holes.filter((s) => { const [x, y, z] = s.split(' at ')[1].split(':')[0].split(',').map(Number); return !cuts.some(([x0, y0, z0, x1, y1, z1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && z >= z0 && z <= z1); });
for (const s of real.slice(0, 12)) console.log(`CORNERS WRONG ${s}`);
console.log(`CORNERS ${name} ${laying}: ${dots} dots of walls asked, ${real.length} the eye goes through (${holes.length - real.length} in windows and gates), ${bad} meetings of tiles that do not close`);
process.exit(real.length || bad ? 1 : 0);
