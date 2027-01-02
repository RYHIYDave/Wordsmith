// THE MAPS OF THE GREAT FURNACE (floor 3), drawn by hand and written here: four layings, each six to eight rooms, all of it on one level: no steps, no platforms, no lever, no word door.
//   HOW A ROOM IS COME INTO: always by one of its two near walls, never through a far one. A way from behind runs past the room's outer corner and turns in at its near wall's upper end.
//     So both far walls of every room stand whole, of one height, from corner to corner (`WALL`; his hall's, the furnace, higher), and nobody ever walks behind one.
//   Each step of a laying: from which room, which way ('-y' up to the right, '-x' up to the left, 'x' down to the right, 'y' down to the left), how far along that room's wall, how long the way.
//   npx tsx tools/great_furnace_maps.ts [--show]     writes layout.json(.gz) and monsters.json(.gz) of the four, what stands in the rooms (src/art/great_furnace.ts) shut to the feet, and
//     proves that everything can be come to; then tools/godot_solid.ts furnace, tools/flat_ground.ts furnace
// WHO IS THERE: packs of the floor's old files (docs in git: 9f51fe8c5), each whole with its words and its leader, set down anew; the floor's sum of experience stays what it was.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { layFurnace } from '../src/art/great_furnace';
import { h2 } from '../src/art/solid/shapes';

type Step = { name: string; w: number; h: number; from?: number; dir?: 'x' | 'y' | '-x' | '-y'; at?: number; gap?: number; side?: boolean };
/** The four layings: their rooms in turn (`side`: a room off the way, `from` the one it hangs on), the furnace's wall ('-y': the right far one, '-x': the left). */
const LAYINGS: Record<string, { seed: number; hall: '-x' | '-y'; rooms: [string, number, number][]; side: [string, number, number, number] }> = {
  floor3v4: { seed: 3011, hall: '-y', rooms: [['ash', 22, 20], ['store', 20, 19], ['tubs', 23, 21], ['mouths', 22, 20], ['bellows', 22, 21], ['hall', 27, 24]], side: ['tools', 14, 13] },
  floor3v4_n1: { seed: 3012, hall: '-x', rooms: [['ash', 20, 22], ['mending', 20, 20], ['cages', 21, 22], ['chutes', 22, 20], ['mouths', 20, 23], ['hall', 24, 27]], side: ['den', 14, 14] },
  floor3v4_n2: { seed: 3013, hall: '-x', rooms: [['ash', 22, 21], ['tank', 20, 20], ['tubs', 22, 22], ['chutes', 21, 20], ['bellows', 23, 20], ['hall', 24, 27]], side: ['sleepers', 15, 14] },
  floor3v4_n3: { seed: 3014, hall: '-y', rooms: [['ash', 21, 21], ['clinker', 20, 19], ['store', 21, 20], ['cages', 22, 21], ['mouths', 22, 20], ['bellows', 21, 22], ['hall', 27, 24]], side: ['den', 14, 13] },
};
/** How high the far walls stand (great_furnace.ts has it too), and how far behind one the next floor must lie so that it hides none of it. */
const TALL = 5.0, FURNACE = 8.6, clear = (h: number): number => Math.ceil((h * 39.2) / 32);
/** How long a way is from a room to the next (tiles between their walls): so far that no wall of this height hides the floor behind it. */
const GAP = 8, EDGE = 15, WIDE = 3;
type Room = { x: number; y: number; w: number; h: number; name: string };
type Way = { x0: number; y0: number; x1: number; y1: number; open: [number, number][]; from: number; to: number; gate: [number, number][]; alongX: boolean };

const old = (name: string, file: string): any => {
  for (const e of ['', '.gz']) try { const b = execFileSync('git', ['show', `9f51fe8c5:godot/assets/${name}/${file}${e}`], { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); return JSON.parse((e ? gunzipSync(b) : b).toString()); } catch { /* (the other) */ }
  throw new Error(`${name}/${file} is not in git`);
};
const write = (name: string, file: string, v: unknown): void => { const f = `godot/assets/${name}/${file}`; if (name === 'floor3v4') fs.writeFileSync(f, JSON.stringify(v)); else fs.writeFileSync(`${f}.gz`, gzipSync(JSON.stringify(v), { level: 9 })); };

/** The rooms and the ways between them, one after the other as the steps say. */
function plan(steps: Step[]): { R: Room[]; ways: Way[] } {
  const R: Room[] = [], ways: Way[] = [];
  steps.forEach((s, k) => {
    if (s.from === undefined) { R.push({ x: 0, y: 0, w: s.w, h: s.h, name: s.name }); return; }
    const A = R[s.from], g = s.gap ?? GAP, at = s.at!, r: Room = { x: 0, y: 0, w: s.w, h: s.h, name: s.name };
    const three = (f: (i: number) => [number, number]): [number, number][] => [0, 1, 2].map(f);
    let q: Omit<Way, 'from' | 'to'>;
    if (s.dir === '-y') { const x0 = A.x + A.w + 1; r.x = x0 - at; r.y = A.y - g - s.h; q = { x0, x1: x0 + WIDE, y0: r.y + s.h, y1: A.y + 4, open: three((i) => [x0 - 1, A.y + 1 + i]), gate: three((i) => [x0 + i, r.y + s.h]), alongX: true }; }
    else if (s.dir === '-x') { const y0 = A.y + A.h + 1; r.y = y0 - at; r.x = A.x - g - s.w; q = { y0, y1: y0 + WIDE, x0: r.x + s.w, x1: A.x + 4, open: three((i) => [A.x + 1 + i, y0 - 1]), gate: three((i) => [r.x + s.w, y0 + i]), alongX: false }; }
    else if (s.dir === 'y') { const x0 = A.x + at; r.x = x0 - 1 - s.w; r.y = A.y + A.h + g; q = { x0, x1: x0 + WIDE, y0: A.y + A.h, y1: r.y + 4, open: three((i) => [x0 - 1, r.y + 1 + i]), gate: [], alongX: true }; }
    else { const y0 = A.y + at; r.y = y0 - 1 - s.h; r.x = A.x + A.w + g; q = { y0, y1: y0 + WIDE, x0: A.x + A.w, x1: r.x + 4, open: three((i) => [r.x + 1 + i, y0 - 1]), gate: [], alongX: false }; }
    R.push(r); ways.push({ ...q, from: s.from, to: k });
  });
  return { R, ways };
}
/** Whether nothing of a plan lies on or against anything it is not joined to, and no floor lies hidden behind a far wall. */
function sound(R: Room[], ways: Way[]): boolean {
  const B = [...R.map((r, k) => ({ x0: r.x, y0: r.y, x1: r.x + r.w, y1: r.y + r.h, id: k, mate: [] as number[] })), ...ways.map((q, k) => ({ x0: q.x0, y0: q.y0, x1: q.x1, y1: q.y1, id: 100 + k, mate: [q.from, q.to] }))];
  for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j], m = b.mate.includes(a.id) || a.mate.includes(b.id) ? 0 : 3; if (a.x0 < b.x1 + m && b.x0 < a.x1 + m && a.y0 < b.y1 + m && b.y0 < a.y1 + m) return false; }
  const on = (x: number, y: number): boolean => B.some((b) => x >= b.x0 && y >= b.y0 && x < b.x1 && y < b.y1);
  return R.every((r) => { const K = clear(r.name === 'hall' ? FURNACE : TALL); for (let k = 1; k <= K; k++) { for (let i = -1; i < r.w; i++) if (on(r.x + i - k, r.y - 1 - k)) return false; for (let j = -1; j < r.h; j++) if (on(r.x - 1 - k, r.y + j - k)) return false; } return true; });
}
/** A laying drawn: of many tries the one that lies closest together and turns most. */
function drawn(l: (typeof LAYINGS)[string]): Step[] {
  const last = l.rooms.length - 1, D = ['-y', '-x', 'x', 'y'] as const;
  let best: Step[] = [], bs = 1e9;
  for (let t = 0; t < 24000; t++) {
    const u = (k: number, s: number): number => h2(l.seed + t, k, s);
    const steps: Step[] = l.rooms.map(([name, w, h], k) => { const dir = k === last ? l.hall : D[Math.floor(u(k, 1) * (k === 1 ? 2 : 4))], L = k === 0 ? 0 : dir === '-y' ? w : dir === '-x' ? h : dir === 'x' ? l.rooms[k - 1][2] : l.rooms[k - 1][1]; return k ? { name, w, h, from: k - 1, dir, at: k === last ? Math.floor(L / 2) - 1 : 6 + Math.floor(u(k, 2) * (L - 11)), gap: GAP + Math.floor(u(k, 3) * 4) } : { name, w, h }; });
    const M = plan(steps);
    if (!sound(M.R, M.ways)) continue;
    // (the side room: off any room between the first and his hall, whichever way there is room for it)
    for (let v = 0; v < 40; v++) {
      const q = 1 + Math.floor(u(80 + v, 1) * (last - 1)), sd = D[Math.floor(u(80 + v, 2) * 4)], P = l.rooms[q], LP = sd === 'x' ? P[2] : sd === 'y' ? P[1] : sd === '-y' ? l.side[1] : l.side[2];
      const one: Step[] = [...steps, { name: l.side[0], w: l.side[1], h: l.side[2], from: q, dir: sd, at: (sd[0] === '-' ? 4 : 6) + Math.floor(u(80 + v, 3) * (LP - (sd[0] === '-' ? 8 : 11))), side: true, gap: GAP + Math.floor(u(80 + v, 4) * 7) }], { R, ways } = plan(one);
      // (one way in and one way out never by the same corner)
      if (!sound(R, ways) || ways.some((a, i) => ways.some((b, j) => j > i && a.open.some(([x, y]) => b.open.concat(b.gate).some(([p, q]) => Math.abs(x - p) + Math.abs(y - q) < 7))))) continue;
      const w = Math.max(...R.map((r) => r.x + r.w)) - Math.min(...R.map((r) => r.x)), h = Math.max(...R.map((r) => r.y + r.h)) - Math.min(...R.map((r) => r.y)), kinds = new Set(steps.map((s) => s.dir)).size, same = steps.filter((s, k) => k && !s.side && s.dir === steps[k - 1].dir).length, s = Math.max(w, h) + (w + h) * 0.3 - kinds * 8 + same * 7;
      if (s < bs) { bs = s; best = one; }
    }
  }
  if (!best.length) throw new Error('no plan for it');
  return best;
}

for (const [name, l] of Object.entries(LAYINGS)) {
  const seed = l.seed, steps = drawn(l), { R, ways } = plan(steps);
  // (all of it moved to where the map begins)
  const mx0 = Math.min(...R.map((r) => r.x)) - EDGE, my0 = Math.min(...R.map((r) => r.y)) - EDGE;
  for (const r of R) { r.x -= mx0; r.y -= my0; }
  for (const q of ways) { q.x0 -= mx0; q.x1 -= mx0; q.y0 -= my0; q.y1 -= my0; for (const o of [...q.open, ...q.gate]) { o[0] -= mx0; o[1] -= my0; } }
  const W = Math.max(...R.map((r) => r.x + r.w)) + EDGE, H = Math.max(...R.map((r) => r.y + r.h)) + EDGE, n = W * H, flat = (v: number): number[] => new Array(n).fill(v);
  const owner = new Int16Array(n).fill(-1), tiles = flat(0);
  let wrong = 0;
  const lay = (x0: number, y0: number, x1: number, y1: number, id: number): void => { for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const c = j * W + i; if (owner[c] >= 0) { wrong++; console.log(`WRONG ${name}: ${i}, ${j} is of ${owner[c]} and ${id}`); } owner[c] = id; tiles[c] = 1; } };
  R.forEach((r, k) => lay(r.x, r.y, r.x + r.w, r.y + r.h, k));
  ways.forEach((q, k) => { lay(q.x0, q.y0, q.x1, q.y1, 100 + k); for (const [i, j] of q.open) lay(i, j, i + 1, j + 1, 100 + k); });
  // (floors touch nowhere but at their own openings: between two that are not joined there is a wall at the least)
  const joined = new Set(ways.flatMap((q, k) => [`${q.from},${100 + k}`, `${q.to},${100 + k}`]));
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const a = owner[j * W + i]; if (a < 0) continue; for (const o of [1, W]) { const b = owner[j * W + i + o]; if (b >= 0 && b !== a && !joined.has(`${Math.min(a, b)},${Math.max(a, b)}`)) { wrong++; console.log(`WRONG ${name}: ${a} touches ${b} at ${i}, ${j}`); } } }
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) if (!tiles[j * W + i]) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (tiles[(j + b) * W + i + a] === 1) tiles[j * W + i] = 2;
  const open = tiles.map((t) => (t === 1 ? 1 : 0)), walk = [...open];
  const main = steps.map((s, k) => (s.side ? -1 : k)).filter((k) => k >= 0); console.log(steps.map((q) => `${q.name} ${q.dir ?? ''}${q.at ?? ''}`).join(', '));
  const hall = R[main[main.length - 1]], gate = ways.find((q) => R[q.to] === hall)!, face: 'x' | 'y' = gate.alongX ? 'y' : 'x';
  const centre = face === 'y' ? hall.x + hall.w / 2 : hall.y + hall.h / 2, plane = face === 'y' ? hall.y : hall.x;
  const rooms = R.map((r, k) => ({ id: k, x: r.x, y: r.y, w: r.w, h: r.h, kind: k === 0 ? 'start' : r === hall ? 'boss' : steps[k].side ? 'treasure' : 'normal', path: steps[k].side ? -1 : main.indexOf(k), name: r.name }));
  // WHERE HE COMES OUT: in the yard's middle, his face to the way on
  const first = ways.find((q) => q.from === 0)!, S0 = { x: R[0].x + Math.round(R[0].w * 0.42) + 0.5, y: R[0].y + Math.round(R[0].h * 0.55) + 0.5 }, d = first.alongX ? { fx: 0, fy: -1 } : { fx: -1, fy: 0 };
  // WHAT CAN BE BROKEN AND OPENED: casks and urns in twos and threes at the far walls' ends, a chest in each second room, two in the side room
  const props: any[] = [], taken = new Set<number>(), doorway = (x: number, y: number): boolean => ways.some((q) => [...q.open, ...q.gate].some(([a, b]) => Math.hypot(a - x, b - y) < 4.2));
  const put = (kind: string, x: number, y: number): void => { const c = y * W + x; if (taken.has(c) || tiles[c] !== 1 || doorway(x, y)) return; taken.add(c); walk[c] = 0; props.push({ i: props.length, kind, x: x + 0.5, y: y + 0.5, tx: x, ty: y, state: 0, solid: true }); };
  R.forEach((r, k) => {
    if (r === hall) return;
    const side = steps[k].side, a = h2(seed, k, 1) < 0.5;
    if (side) { put('chest', r.x + Math.floor(r.w / 2) - 1, r.y + 1); put('chest', r.x + Math.floor(r.w / 2) + 1, r.y + 1); }
    else if (k % 2 === 0 && k) put('chest', a ? r.x + 1 : r.x + r.w - 7, a ? r.y + r.h - 7 : r.y + 1);
    // (the left far wall's near end, the right far wall's; not where one comes in)
    for (const [x, y, u, v] of [[r.x, r.y + r.h - 1, 0, -1], [r.x + r.w - 1, r.y, -1, 0], [r.x + r.w - 2, r.y + r.h - 2, -1, 0]]) { const m = 2 + Math.floor(h2(seed, k * 7 + x, 3) * 2); for (let i = 0; i < m; i++) put(h2(seed, x + i, y) < 0.55 ? 'barrel' : 'urn', x + u * i, y + v * i); if (m > 2) put('urn', x + (u ? -1 : 1), y + (v ? -1 : 1)); }
  });
  const M0 = old(name, 'monsters.json'), L0 = old(name, 'layout.json'), all = M0.monsters as any[], stand = face === 'y' ? { x: centre, y: plane + 5.6 } : { x: plane + 5.6, y: centre };
  const gt = gate.gate.map(([i, j]) => j * W + i), G0 = gate.gate[1], step = open.map((v, c) => (v ? (open[c + 1] ? 1 : 0) | (open[c - 1] ? 2 : 0) | (open[c + W] ? 4 : 0) | (open[c - W] ? 8 : 0) : 0));
  const door = { kind: 'bossgate', room: rooms.find((r) => r.kind === 'boss')!.id, alongX: gate.alongX, near: true, a: gate.alongX ? G0[0] - 1 : G0[1] - 1, plane: gate.alongX ? hall.y + hall.h : hall.x + hall.w, out: 1, tiles: gt, way: gt, piers: [], middle: { x: G0[0] + 0.5, y: G0[1] + 0.5 }, open: 1, want: 1 };
  const cc = Math.floor(centre), line = plane - 1, E = { alongX: face === 'y', a: cc - 1, line, state: 'shut', t: 0, tiles: [cc - 1, cc].map((q) => (face === 'y' ? line * W + q : q * W + line)), secs: 3 };
  const way = { x: S0.x - 1.5, y: S0.y - 1.5 };
  const L = { ...L0, seed, w: W, h: H, tiles, variant: tiles.map((t, c) => (t === 1 ? 255 : t ? Math.floor(h2(c, 3, 5) * 250) : 0)), cut: flat(0), height: flat(0), walk, low: flat(0), stair: flat(0), step, open,
    title: { name: 'The Great Furnace', level: L0.title.level }, ways: { ...L0.ways, way: { ...L0.ways.way, ...way }, exit: E }, body: null, start: { ...S0, ...d }, boss: { x: hall.x + hall.w / 2, y: hall.y + hall.h / 2 },
    rooms, props, levers: [], packs: [] as number[], furnace: null, channels: [], doors: [door], stairs: [], waypoint: way, hazards: [],
    arena: { room: { x: hall.x, y: hall.y, w: hall.w, h: hall.h }, keeper: stand, furnace: { alongX: face === 'y', a: centre - 2, plane, x: face === 'y' ? centre - 2 : plane, y: face === 'y' ? plane : centre - 2, w: face === 'y' ? 4 : 1, h: face === 'y' ? 1 : 4 } } };
  // WHAT STANDS IN THE ROOMS shuts its tiles; and everything there is to come to can be come to, his door counted open
  for (const c of (layFurnace({ name, layout: L as any }).more as any).shut as number[]) walk[c] = 0;
  // (a cask behind a cask is come to once that is broken)
  const soft = new Set(props.map((q) => q.ty * W + q.tx)), far = new Int32Array(n).fill(-1), Q = [Math.floor(S0.y) * W + Math.floor(S0.x)];
  far[Q[0]] = 0;
  for (let i = 0; i < Q.length; i++) for (const o of [Q[i] - 1, Q[i] + 1, Q[i] - W, Q[i] + W]) if ((walk[o] || soft.has(o)) && far[o] < 0) (far[o] = far[Q[i]] + 1), Q.push(o);
  for (const q of props) if (![1, -1, W, -W].some((o) => far[q.ty * W + q.tx + o] >= 0)) { wrong++; console.log(`WRONG ${name}: the ${q.kind} at ${q.x}, ${q.y} cannot be come to`); }
  walk.forEach((v, c) => { if (v && far[c] < 0) walk[c] = 0; });
  const steps0 = far[Math.floor(stand.y + (face === 'y' ? 4 : 0)) * W + Math.floor(stand.x + (face === 'y' ? 0 : 4))];
  if (steps0 < 0) { wrong++; console.log(`WRONG ${name}: no way to him`); }
  // --- who is there ---
  const packs = new Map<number, any[]>();
  for (const m of all) if (m.packId >= 0) { if (!packs.has(m.packId)) packs.set(m.packId, []); packs.get(m.packId)!.push(m); }
  const pathOf = (id: number): number => L0.rooms.find((r: any) => r.id === L0.packs[id])?.path ?? -1, on = [...packs].sort((a, b) => pathOf(a[0]) - pathOf(b[0]));
  const led = (p: any[]): boolean => p.some((m) => m.elite || m.champion || m.words.length || m.carries.length), strong = on.filter(([, p]) => led(p)), plain = on.filter(([, p]) => !led(p));
  const monsters: any[] = [], packRooms: number[] = [];
  const spots: [number, number][] = [[0.3, 0.3], [0.68, 0.36], [0.42, 0.7]];
  const set = (p: any[], k: number, u: number, v: number): void => {
    const r = R[k], cx = r.x + r.w * u, cy = r.y + r.h * v, id = packRooms.length, mine = new Set<number>();
    packRooms.push(k);
    p.forEach((m, i) => {
      let best = -1, bd = 1e9;
      for (let y = r.y + 2; y < r.y + r.h - 2; y++) for (let x = r.x + 2; x < r.x + r.w - 2; x++) { const c = y * W + x, e = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) + h2(x, y, i) * 0.8; if (walk[c] && !mine.has(c) && ![1, -1, W, -W].some((o) => mine.has(c + o)) && e < bd) { bd = e; best = c; } }
      mine.add(best);
      monsters.push({ ...m, id: monsters.length + 1, packId: id, x: (best % W) + 0.5, y: Math.floor(best / W) + 0.5 });
    });
  };
  const rest = main.slice(1, -1), pick = (l: [number, any[]][], t: number): any[] => l.splice(Math.min(l.length - 1, Math.floor(t * l.length)), 1)[0][1];
  rest.forEach((k, i) => { const t = i / rest.length; set(pick(plain, t), k, ...spots[0]); set(pick(plain, t), k, ...spots[1]); set(i % 2 && strong.length ? pick(strong, t) : pick(plain, t), k, ...spots[2]); });
  steps.forEach((s, k) => { if (s.side) set(strong.length ? pick(strong, 0.9) : pick(plain, 0.9), k, 0.5, 0.55); });
  // (as much experience in all as before, each a little more)
  const sum = (l: any[]): number => l.reduce((a, m) => a + (m.boss || m.kind === 'stoker' ? 0 : m.xp), 0), more = sum(all) / sum(monsters);
  for (const m of monsters) m.xp = Math.round(m.xp * more);
  for (const m of all) if (m.boss || m.kind === 'stoker') monsters.push({ ...m, id: monsters.length + 1, x: stand.x + (m.boss ? 2 : 0), y: stand.y + (m.boss ? 2 : 0), fx: face === 'y' ? 0 : -1, fy: face === 'y' ? -1 : 0 });
  L.packs = packRooms;
  // (its recorded look: none, the painter's place stands in for it)
  fs.writeFileSync(`godot/assets/looks/${name}.json`, JSON.stringify({ ...JSON.parse(fs.readFileSync('godot/assets/looks/shore.json', 'utf8')), place: name, seed, w: W, h: H, clear: '#07050a' }));
  write(name, 'layout.json', L); write(name, 'monsters.json', { ...M0, hero: { ...M0.hero, x: S0.x, y: S0.y, ...d }, monsters });
  console.log(`${name}: ${W} by ${H}, ${R.length} rooms, ${open.reduce((a, b) => a + b, 0)} tiles of floor, ${monsters.length} who live there in ${packRooms.length} packs (experience each times ${more.toFixed(2)}), ${props.length} things to break or open, ${steps0} steps to him, his hall ${walk.reduce((a, v, c) => a + (v && owner[c] === R.indexOf(hall) ? 1 : 0), 0)} of ${hall.w * hall.h} tiles free${wrong ? `, WRONG ${wrong}` : ''}`);
  if (process.argv.includes('--show')) for (let j = 0; j < H; j += 4) console.log(Array.from({ length: Math.floor(W / 2) }, (_, i2) => i2 * 2).map((i) => (owner[j * W + i] >= 100 ? '+' : owner[j * W + i] >= 0 ? R[owner[j * W + i]].name[0] : tiles[j * W + i] ? '#' : ' ')).join(''));
}
