// THE WORKING QUARRY'S PLAN (floor 6, src/art/quarry_cut.ts): for each laying, where men work in it: pools cut into the wide floors, hoists over the water, sawn walls with a ladder and blocks on rollers,
// cranes and sledges where the map has them, holes with wedges, beds. Writes tools/quarry_cut.json (layCut reads it) and the map that fits it: the strip of new floor along the walls can be walked on,
// what stands there now cannot, and whoever slept in a pool sleeps beside it.
//   npx tsx tools/quarry_plan.ts [laying ...]        always from the maps as they were (BASE), so it can be run again
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import zlib from 'node:zlib';
import * as A from '../src/art/solid/world';
import * as G from '../src/art/solid/land';
import { h2 } from '../src/art/solid/shapes';
import * as CUT from '../src/art/quarry_cut';
import { wayOf } from './solid_places';

const BASE = 'ac576246ad72bbcc62ceb46818472644b30d5eee', LAT = 4;
const ALL = ['floor6v3', 'floor6v3_n1', 'floor6v3_n2', 'floor6v3_n3'], names = process.argv.slice(2).length ? process.argv.slice(2) : ALL;
const git = (p: string): Buffer => execFileSync('git', ['show', `${BASE}:${p}`], { maxBuffer: 1 << 28 });
const packed = (p: string): boolean => fs.existsSync(p + '.gz');
const was = (p: string): any => JSON.parse((packed(p) ? zlib.gunzipSync(git(p + '.gz')) : git(p)).toString());
const keep = (p: string, v: unknown): void => { const s = JSON.stringify(v); if (packed(p)) fs.writeFileSync(p + '.gz', zlib.gzipSync(s, { level: 9 })); else fs.writeFileSync(p, s); };
const OUT = 'tools/quarry_cut.json', plans: Record<string, CUT.Show> = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
const THINGS = JSON.parse(fs.readFileSync('tools/quarry_things.json', 'utf8'));
type P2 = [number, number];
const far = (a: number, b: number, x: number, y: number): number => Math.hypot(a - x, b - y);

for (const name of names) {
  const f = `godot/assets/${name}/`, L0 = was(`${f}layout.json`), boss = JSON.parse(git(`${f}boss.json`).toString()), holds = JSON.parse(git(`${f}holds.json`).toString()), M = was(`${f}monsters.json`), w: number = L0.w, h: number = L0.h;
  const T: { what: string; x: number; y: number }[] = THINGS[name].map(([what, x, y]: any) => ({ what, x, y })), way: number[][] = wayOf(L0), hold = holds.holds[0], inHold = (i: number, j: number): boolean => i >= hold.inside.x - 3 && j >= hold.inside.y - 6 && i <= hold.inside.x + hold.inside.w + 3;
  const wd = (x: number, y: number): number => way.reduce((d, p) => Math.min(d, far(p[0], p[1], x, y)), 99), B = L0.boss, hall = (x: number, y: number): number => far(B.x, B.y, x, y);
  // what has its place already: [x, y, how near one may come to it]
  const occ: number[][] = [...T.filter((t) => !['crane', 'sledge'].includes(t.what)).map((t) => [t.x, t.y, /scaffold|tent|gatehouse|great face|cart|way/.test(t.what) ? 1.7 : 1]), ...L0.props.map((p: any) => [p.x, p.y, 1]), ...L0.hazards.map((t: any) => [t.x + 1, t.y + 0.5, 1.6]), [L0.start.x, L0.start.y, 5], [L0.waypoint.x, L0.waypoint.y, 3], [hold.gx, hold.gy, 5], [L0.ways.onward.x, L0.ways.onward.y, 5]];
  const free = (x: number, y: number, r: number): boolean => occ.every((o) => far(o[0], o[1], x, y) > o[2] + r);
  const S: CUT.Show = { pools: [], sawnAt: [], brokenAt: [], clean: [], rows: [], beds: [], puddles: [], drips: [], firs: [], sunk: [], hoists: [], sawn: [], sledges: [], planks: [], ladders: [], cuts: [], loose: [], gone: [], held: [] };
  const held = new Set<number>(), hold1 = (x0: number, y0: number, x1: number, y1: number): void => { for (let j = Math.floor(y0 + 0.25); j < y1 - 0.25; j++) for (let i = Math.floor(x0 + 0.25); i < x1 - 0.25; i++) held.add(j * w + i); };

  // 1. POOLS in the wide floors: six tiles of floor and more all round, off the way, nothing standing there
  CUT.survey({ layout: L0, holds, boss }, []);
  const rect = (x0: number, y0: number, x1: number, y1: number, ok: (i: number, j: number) => boolean): boolean => { for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) if (!ok(i, j)) return false; return true; };
  const C: { q: number[]; s: number }[] = [];
  for (const [a, b] of [[12, 8], [8, 12], [8, 8], [12, 4], [4, 12], [8, 4], [4, 8]]) for (let j = LAT; j < h - b; j += LAT) for (let i = LAT; i < w - a; i += LAT) {
    const cx = i + a / 2, cy = j + b / 2;
    if (hall(cx, cy) < 24 || !rect(i - 6, j - 6, i + a + 6, j + b + 6, A.isFloor)) continue;
    if (occ.some((o) => o[0] > i - o[2] && o[0] < i + a + o[2] && o[1] > j - o[2] && o[1] < j + b + o[2])) continue;
    if (way.some((p) => p[0] > i - 2.5 && p[0] < i + a + 2.5 && p[1] > j - 2.5 && p[1] < j + b + 2.5)) continue;
    C.push({ q: [i, j, i + a, j + b], s: a * b + h2(i, j, 901) * 12 });
  }
  for (const c of C.sort((p, q) => q.s - p.s)) { const x = (c.q[0] + c.q[2]) / 2, y = (c.q[1] + c.q[3]) / 2; if (S.pools.length < 4 && S.pools.every((q) => far((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, x, y) > 20)) S.pools.push(c.q); }
  S.clean.push(...S.pools);
  CUT.survey({ layout: L0, holds, boss }, S.pools);
  const K = (I: number, J: number): number => I < 0 || J < 0 || I * LAT >= w || J * LAT >= h ? 0 : CUT.kindOf(I * LAT, J * LAT, S.pools);
  // (a frame along an edge: u along it, v off it over the floor (less than 0: into the rock or out over the water))
  const spots: P2[] = [], apart = (x: number, y: number, d: number, of: P2[] = spots): boolean => of.every((p) => far(p[0], p[1], x, y) > d);

  // 2. HOISTS OVER THE WATER, a block in the sling, a plank way on the step below, blocks that went in
  const over: P2[] = [], E: { x: number; y: number; ax: 'x' | 'y'; s: number; deep: number; pool: boolean }[] = [];
  for (let J = 1; J * LAT < h - 8; J++) for (let I = 1; I * LAT < w - 8; I++) for (const ax of ['x', 'y'] as const) {
    const at = (u: number, v: number): number => (ax === 'x' ? K(I + u, J + v) : K(I + v, J + u));
    if (at(0, 0) !== 1 || at(1, 0) !== 1 || at(0, 1) !== 3 || at(1, 1) !== 3) continue;
    const x = ax === 'x' ? I * LAT + 3.6 : (I + 1) * LAT, y = ax === 'x' ? (J + 1) * LAT : J * LAT + 3.6, hx = ax === 'x' ? x : x - 1.55, hy = ax === 'x' ? y - 1.55 : y, deep = at(0, 2) === 3 && at(1, 2) === 3 ? (at(0, 3) === 3 ? 12 : 8) : 4, pool = S.pools.some((q) => x >= q[0] - 1 && x <= q[2] + 1 && y >= q[1] - 1 && y <= q[3] + 1);
    if (hall(hx, hy) < 20 || deep < 8 || !free(hx, hy, 1.1) || wd(hx, hy) < 2.6) continue;
    E.push({ x, y, ax, s: -Math.abs(wd(hx, hy) - 6) + (pool ? 5 : 0) + h2(I, J, 902) * 7 + (ax === 'x' ? 2 : 0), deep, pool });
  }
  for (const e of E.sort((p, q) => q.s - p.s)) {
    if (over.length >= 5 || !apart(e.x, e.y, 19, over)) continue;
    over.push([e.x, e.y]); spots.push([e.x, e.y]);
    const V = (u: number, v: number): P2 => (e.ax === 'x' ? [e.x + u, e.y + v] : [e.x + v, e.y + u]), [hx, hy] = V(0, -1.55), at = (u: number, v: number): boolean => { const [x, y] = V(u, v); return K(Math.floor(x / LAT), Math.floor(y / LAT)) === 3; };
    const k = over.length - 1, tall = e.deep > 8 || k % 2 === 0 ? 5.4 : 4.6, reach = tall - 0.5, d = V(-0.05, 1);
    S.hoists.push([hx, hy, 0, tall, d[0] - e.x, d[1] - e.y, reach, 0.3, true]); hold1(hx - 1.3, hy - 1.3, hx + 1.3, hy + 1.3); occ.push([hx, hy, 1.6]);
    S.drips.push([...V(-0.25, reach - 1.55)]);
    S.clean.push(e.ax === 'x' ? [e.x - 4, e.y - 1, e.x + 8, e.y + 14] : [e.x - 1, e.y - 4, e.x + 14, e.y + 8]);
    if (at(5.2, 1) && at(0.4, 1) && !at(5.2, -1)) { const [x, y] = V(3, 0.75); S.planks.push([x, y, -0.85, e.ax, 2.25, 0.85]); }
    for (const [u, v, z, a, b, c, t, l] of e.deep > 8 ? [[3.5, 4.7, -1.5, 1.0, 0.62, 0.5, 2.55, 0.62], [1.6, 7.2, -2.75, 0.9, 0.6, 0.45, 0.9, 0.08], [4.4, 9, -3.3, 0.8, 0.65, 0.5, 0.25, -0.12]] : [[2.9, 5.0, -1.6, 0.8, 0.55, 0.45, 2.2 + k, 0.5]]) if (at(u + 1, v + 1) && at(u - 1, v - 1) && at(u + 1, v - 1)) { const [x, y] = V(u, v); S.sunk.push([x, y, z, a, b, c, t, l]); }
  }
  // (and a side of the water that is broken rock, beside each second of them)
  over.forEach(([x, y], k) => { if (k % 2 === 0) S.brokenAt.push([x - 12, y, x - 4, y + 22], [x, y - 12, x + 22, y - 4]); });

  // 3. SAWN WALLS AT WORK: a ladder up to the first step, a row of wedges on it, one block half out, one on its rollers, sawn ones beside
  const walls: P2[] = [], F: { x: number; y: number; ax: 'x' | 'y'; s: number; left: boolean }[] = [];
  for (let J = 2; J * LAT < h - 4; J++) for (let I = 2; I * LAT < w - 4; I++) for (const ax of ['x', 'y'] as const) {
    const at = (u: number, v: number): number => (ax === 'x' ? K(I + u, J + v) : K(I + v, J + u));
    if (![0, 1, 2].every((u) => at(u, 0) === 1 && at(u, -1) === 2)) continue;
    const x = I * LAT, y = J * LAT, V = (u: number, v: number): P2 => (ax === 'x' ? [x + u, y + v] : [x + v, y + u]), tops = [1.5, 5, 8.5].map((u) => { const [a, b] = V(u, -3); return G.highest(G.sight(a, b, -1, 16)); });
    const [cx, cy] = V(5, 1.5);
    if (Math.min(...tops) < 3.2 || hall(cx, cy) < 23 || ![[1.9, 1.7], [3, 1.6], [6, 0.8], [8.5, 1]].every(([u, v]) => free(...V(u, v), 0.7)) || wd(cx, cy) < 3) continue;
    F.push({ x, y, ax, s: -Math.abs(wd(cx, cy) - 5) + h2(I, J, 903) * 6 + (ax === 'x' ? 1.5 : 0), left: at(-1, 0) === 1 && at(-1, -1) === 2 });
  }
  for (const e of F.sort((p, q) => q.s - p.s)) {
    const V = (u: number, v: number): P2 => (e.ax === 'x' ? [e.x + u, e.y + v] : [e.x + v, e.y + u]), [cx, cy] = V(5, 1.5), other = e.ax === 'x' ? 'y' : 'x';
    if (walls.length >= 5 || !apart(cx, cy, 20, walls) || !apart(cx, cy, 10)) continue;
    walls.push([cx, cy]); spots.push([cx, cy]);
    const box = (u0: number, v0: number, u1: number, v1: number): number[] => [...V(u0, v0), ...V(u1, v1)];
    S.sawnAt.push(box(0, -3.5, 9.6, 0));
    { const [x, y] = V(1.9, 1.7); S.sawn.push([x, y, 0, e.ax, 1.0, 0.55, 0.46, true]); occ.push([x, y, 1.6]); const q = box(0.7, 1.0, 3.1, 2.4); hold1(q[0], q[1], q[2], q[3]); }
    if (e.left && free(...V(-3.3, 1.3), 0.9) && free(...V(-1.1, 1.2), 0.7)) {
      const [x, y] = V(-3.3, 1.3), [x1, y1] = V(-3.5, 1.25), [x2, y2] = V(-1.1, 1.2);
      S.sawn.push([x, y, 0, e.ax, 0.85, 0.6, 0.45, false], [x1, y1, 0.9, e.ax, 0.7, 0.5, 0.36, false], [x2, y2, 0, other, 0.6, 0.5, 0.42, false]);
      for (const q of [box(-4.3, 0.5, -2.3, 2), box(-1.7, 0.5, -0.5, 1.9)]) hold1(q[0], q[1], q[2], q[3]);
      occ.push([x, y, 1.3], [x2, y2, 1]);
    }
    { const [x, y] = V(5.8, 0.02); S.ladders.push([x, y, 2.15, other]); }
    { const a = V(3.4, -0.85), b = V(6.4, -0.85); S.rows.push([...a, ...b, 1.75, 6]); }
    { const a = V(6.8, -1.2), b = V(8.55, 0.2), c = V(7.66, -0.34); S.cuts.push([a[0], a[1], 0.92, b[0], b[1], 1.9]); S.loose.push(e.ax === 'x' ? [c[0], c[1], 0.93, 0.8, 0.62, 0.4, 0.07] : [c[0], c[1], 0.93, 0.62, 0.8, 0.4, -0.07]); }
    { const [x, y] = V(11.1, 0.9); if (A.isFloor(Math.floor(x), Math.floor(y)) && free(x, y, 0.3)) S.puddles.push(e.ax === 'x' ? [x, y, 0.95, 0.6] : [x, y, 0.6, 0.95]); }
  }

  // 4. CRANES AND SLEDGES where the map has them; the crane's block hangs where nobody goes
  const DIRS: P2[] = [[0.9, -0.5], [-0.5, 0.9], [-0.9, 0.5], [0.5, -0.9], [0.7, 0.7], [-0.7, 0.7]];
  for (const t of T) if (t.what === 'crane') {
    if (hall(t.x, t.y) < 18) { S.sledges.push([t.x, t.y, 0, 'x', true]); continue; }
    const d = DIRS.find(([a, b]) => { const l = Math.hypot(a, b), x = t.x + (a / l) * 2.9, y = t.y + (b / l) * 2.9; return A.isFloor(Math.floor(x), Math.floor(y)) && free(x, y, 0.5) && wd(x, y) > 2; }) ?? DIRS[0], l = Math.hypot(d[0], d[1]);
    S.hoists.push([t.x, t.y, 0, 3.75, d[0], d[1], 2.9, 0.85, true]);
    hold1(t.x - 1.2, t.y - 1.2, t.x + 1.2, t.y + 1.2); const x = t.x + (d[0] / l) * 2.9, y = t.y + (d[1] / l) * 2.9; hold1(x - 0.5, y - 0.5, x + 0.5, y + 0.5); occ.push([t.x, t.y, 1.8], [x, y, 1]); spots.push([t.x, t.y]);
  } else if (t.what === 'sledge') { const ax = h2(Math.round(t.x), Math.round(t.y), 904) < 0.5 ? 'x' : 'y'; S.sledges.push([t.x, t.y, 0, ax, true]); if (hall(t.x, t.y) > 18) { const a = ax === 'x' ? 1.3 : 0.6, b = ax === 'x' ? 0.6 : 1.3; hold1(t.x - a, t.y - b, t.x + a, t.y + b); } occ.push([t.x, t.y, 1.6]); }

  // 5. WHAT LIES FLAT: beds where a block was taken, rows of holes, a puddle or two; each well away from the next
  const flat: P2[] = [...spots];
  for (let n = 0; n < 900 && flat.length < spots.length + 16; n++) {
    const x = Math.round(h2(n, 1, 905) * w * 4) / 4, y = Math.round(h2(n, 2, 905) * h * 4) / 4, kind = (flat.length - spots.length) % 4, a = kind === 1 ? 3.6 : 2, b = kind === 1 ? 0.3 : 1.5;
    if (!rect(Math.floor(x - 1), Math.floor(y - 1), Math.ceil(x + a + 1), Math.ceil(y + b + 1), A.isFloor) || inHold(x, y) || hall(x, y) < 17 || wd(x + a / 2, y + b / 2) < 2.6 || !free(x + a / 2, y + b / 2, 1.4) || !apart(x, y, 11, flat)) continue;
    flat.push([x, y]);
    if (kind === 1) S.rows.push([x, y, x + a, y, 0, 7]); else if (kind === 3) S.puddles.push([x + 0.5, y + 0.5, 0.8 + 0.3 * h2(n, 3, 905), 0.55]); else S.beds.push(h2(n, 4, 905) < 0.5 ? [x, y, x + a, y + b] : [x, y, x + b, y + a]);
  }
  S.held = [...held].map((c) => [c % w, Math.floor(c / w)]);

  // THE MAP THAT FITS IT
  CUT.survey({ layout: L0, holds, boss }, S.pools);
  const L = { ...L0, tiles: L0.tiles.slice(), cut: L0.cut.slice(), walk: L0.walk.slice() }, old = (i: number, j: number): boolean => L0.tiles[j * w + i] === 1;
  let more = 0, less = 0;
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
    if (inHold(i, j)) continue;
    const c = j * w + i, floor = A.isFloor(i, j);
    L.tiles[c] = floor ? 1 : 2; L.cut[c] = 0;
    let rim = !old(i, j);
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (!old(i + a, j + b)) rim = true;
    // (in his hall one stands where one always stood)
    let on = !!L0.walk[c];
    if (!on && rim && floor && hall(i + 0.5, j + 0.5) > CUT.HALL && !T.some((t) => !/rope|ladder|way|great face|hand/.test(t.what) && far(t.x, t.y, i + 0.5, j + 0.5) < 0.72)) on = true;
    if (!floor || held.has(c)) on = false;
    if (on && !L0.walk[c]) more++; if (!on && L0.walk[c]) less++;
    L.walk[c] = on ? 1 : 0;
  }
  // (whoever could be walked to still can)
  const reach = (W: number[]): Uint8Array => { const r = new Uint8Array(w * h), s = Math.floor(L0.start.y) * w + Math.floor(L0.start.x), q = [s]; r[s] = 1; while (q.length) { const c = q.pop()!; for (const d of [1, -1, w, -w]) if (!r[c + d] && W[c + d]) { r[c + d] = 1; q.push(c + d); } } return r; };
  const r0 = reach(L0.walk), r1 = reach(L.walk); let lost = 0; for (let c = 0; c < w * h; c++) if (r0[c] && L.walk[c] && !r1[c]) lost++;
  // (a shut-in spot is not ground)
  for (let c = 0; c < w * h; c++) if (L.walk[c] && !r1[c] && !r0[c] && !inHold(c % w, Math.floor(c / w)) && !L0.walk[c]) L.walk[c] = 0;
  let moved = 0;
  for (const m of M.monsters) { const c = Math.floor(m.y) * w + Math.floor(m.x); if (L.walk[c] || !L0.walk[c]) continue; let b = 1e9, at = c; for (let k = 0; k < w * h; k++) if (L.walk[k] && r1[k]) { const d = far(k % w + 0.5, Math.floor(k / w) + 0.5, m.x, m.y) + h2(m.id, k, 906) * 1.5; if (d < b) (b = d), (at = k); } m.x = at % w + 0.5; m.y = Math.floor(at / w) + 0.5; moved++; }
  const bad = L0.props.filter((p: any) => !A.isFloor(p.tx, p.ty) && !inHold(p.tx, p.ty)).length;
  plans[name] = S;
  keep(`${f}layout.json`, L); if (moved) keep(`${f}monsters.json`, M);
  console.log(name, `pools ${S.pools.length} (of ${C.length})`, `over the water ${over.length} of ${E.length}`, `walls at work ${walls.length} of ${F.length}`, `cranes ${S.hoists.length - over.length}`, `sledges ${S.sledges.length}`, `walk ${L0.walk.reduce((a: number, b: number) => a + (b ? 1 : 0), 0)} +${more} -${less}`, `cut off ${lost}`, `sleepers moved ${moved}`, `props off the floor ${bad}`);
}
fs.writeFileSync(OUT, `{\n${Object.entries(plans).map(([k, v]) => `"${k}":${JSON.stringify(v, (_, q) => (typeof q === 'number' ? Math.round(q * 1000) / 1000 : q))}`).join(',\n')}\n}\n`);
