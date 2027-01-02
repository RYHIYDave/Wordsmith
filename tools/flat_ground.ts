// WHAT HOLDS A BODY BACK BUT NO SHOT AND NO EYE, for every laying that is played (godot/scripts/floor_map.gd SHOOT_OVER, `low`): of each tile nobody can walk on, whether what is
// painted there stands higher than a knee over its floor. Asked of the painted place itself (src/art/solid/world.ts topAt), not of a list: an open grave, a pit, a channel, water,
// the drop, a low rim, rubble. What can be broken (the layout's own props) and doors are never of it: they stop a shot as they always did.
//   (autumn: floor 9 in its other dress, behind `--autumnwood=1`: flat_autumn.json beside the other, till it is the only one)
//   npx tsx tools/flat_ground.ts [place ...]      writes godot/assets/<laying>/flat.json: {w, h, runs: [first, how many, first, how many, ...]}, and prints what it found
import fs from 'node:fs';
import { PLACES, read } from './solid_places';
import * as A from '../src/art/solid/world';

/** A knee: 16 dots over the floor, and two for a stone's rough head. */
export const KNEE = 18 / A.ZPX;
/** What is a hole in the ground with a rim a hand higher than that: one shoots over an open grave. */
const HOLLOW = /^open (sarcophagus|grave|coffin|crypt)/, RIM = 24 / A.ZPX;
/** WHAT THE GAME ITSELF STANDS THERE AND THE PLACE'S PAINTING KNOWS NOTHING OF (a bell that rings, a brazier that burns, the trolls' camp): where a floor's things are known by name
 *  (tools/floorN_things.json), one that holds a body back on ground painted bare holds a shot back too; so does one of these names on whatever is painted under it. */
const TALL = /bell|brazier|lantern|\bpost\b|pole|\burn\b|obelisk|palisade|barricade|standing stone|gate|stall/;
/** (floor 7's altar of the words is no longer set there: bare paving) */
const GONE = 'the altar of the words';
/** The file of a laying's map, where its painter's name for it is another; the layings nobody plays by themselves. */
const FLOORS = ['tomb', 'yard', 'iron', 'chapel', 'lair', 'quarry', 'ledge', 'canyon', 'pinewood', 'fen', 'ward', 'undercity', 'millrace', 'house', 'faces', 'garden', 'masque', 'gallery', 'keep', 'quiet'];

export function flatOf(place: string, name: string): { w: number; h: number; low: Uint8Array; blocked: number; why: Record<string, number>; held: Record<string, number> } {
  PLACES[place].lay(name);
  const L = read(`godot/assets/${name}/layout.json`), w: number = L.w, h: number = L.h, low = new Uint8Array(w * h), why: Record<string, number> = {};
  const kept = new Set<number>((L.props ?? []).map((p: any) => p.ty * w + p.tx));
  for (const d of L.doors ?? []) for (const t of [...(d.way ?? []), ...(d.tiles ?? []), ...(d.piers ?? [])]) kept.add(t);
  let hollow: [number, number][] = [];
  try { hollow = read(`godot/assets/looks/${name}.json`).items.filter((i: any) => i.what && HOLLOW.test(i.what)).map((i: any) => [(i.x / 16 + i.y / 8) / 2, (i.y / 8 - i.x / 16) / 2]); } catch { /* (its look has no names) */ }
  // (the things that stand, by tile: a thin one slips between the places asked after)
  const by = new Map<number, ReturnType<typeof A.objsNow>>();
  for (const o of A.objsNow()) if (!o.ghost && o.z1 > KNEE && o.z0 < 1.6) for (let j = Math.floor(o.y0); j <= o.y1; j++) for (let i = Math.floor(o.x0); i <= o.x1; i++) { const c = j * w + i; if (i < 0 || j < 0 || i >= w || j >= h) continue; if (!by.has(c)) by.set(c, []); by.get(c)!.push(o); }
  const height = L.height ?? [], things = new Map<number, string>();
  try {
    const T = read(`tools/floor${L.depth}_things.json`), all = T.things ?? T[name]?.things ?? T[name] ?? [];
    for (const t of all) if (t[3] === 1) things.set(Math.floor(t[2]) * w + Math.floor(t[1]), t[0]);
  } catch { /* (its things have no names) */ }
  // THE HIDDEN ROOM of floors 6 to 10 (its holds.json: the room and the way into it) is a painting of its own, of which this one knows nothing: its walls stand, its braziers
  // too; the ember pit in its middle is a knee high. And so for any other ground one walks on that is not painted here.
  const rooms: { x: number; y: number; w: number; h: number }[] = [], embers = new Set<number>();
  try { for (const q of read(`godot/assets/${name}/holds.json`).holds) { rooms.push(q.inside, q.way); embers.add((q.inside.y + 4) * w + q.inside.x + 6); } } catch { /* (it has none) */ }
  const bare = (c: number) => A.topAt((c % w) + 0.5, Math.floor(c / w) + 0.5) <= -8;
  const hidden = (i: number, j: number) => rooms.some((r) => i >= r.x - 2 && j >= r.y - 2 && i < r.x + r.w + 2 && j < r.y + r.h + 2);
  const elsewhere = (i: number, j: number) => { for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < w && y < h && L.walk[y * w + x] && bare(y * w + x)) return true; } return false; };
  const held: Record<string, number> = {};
  let blocked = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const c = j * w + i;
    if (L.walk[c] || kept.has(c)) continue;
    blocked++;
    // (its floor: the lowest ground beside it that one walks on)
    let floor = 9;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const k = c + b * w + a; if (L.walk[k]) floor = Math.min(floor, (height[k] ?? 0) * A.RAISE); }
    if (floor === 9) floor = 0;
    const most = (hollow.some(([x, y]) => Math.abs(x - i - 0.5) < 0.75 && Math.abs(y - j - 0.5) < 0.75) ? RIM : KNEE) + Math.max(0, floor);
    let top = -9;
    for (const b of [0.2, 0.5, 0.8]) for (const a of [0.2, 0.5, 0.8]) if (top <= most) top = Math.max(top, A.topAt(i + a, j + b));
    if (top <= most) for (const b of [0.35, 0.65]) for (const a of [0.35, 0.65]) top = Math.max(top, A.topAt(i + a, j + b));
    if (top <= most) for (const o of by.get(c) ?? []) {
      const x0 = Math.max(o.x0, i + 0.15), x1 = Math.min(o.x1, i + 0.85), y0 = Math.max(o.y0, j + 0.15), y1 = Math.min(o.y1, j + 0.85);
      if (x1 <= x0 || y1 <= y0) continue;
      const nx = Math.min(14, 2 + Math.ceil((x1 - x0) / 0.05)), ny = Math.min(14, 2 + Math.ceil((y1 - y0) / 0.05));
      for (let q = 0; q < ny && top <= most; q++) for (let p = 0; p < nx && top <= most; p++) top = Math.max(top, A.topAt(x0 + ((x1 - x0) * (p + 0.5)) / nx, y0 + ((y1 - y0) * (q + 0.5)) / ny));
    }
    if (top > most) continue;
    const it = things.get(c);
    if (!embers.has(c) && (hidden(i, j) || (top <= -8 && elsewhere(i, j)))) continue;
    if (it && !embers.has(c) && it !== GONE && (TALL.test(it) || top < Math.max(0, floor) + 0.06)) { held[it] = (held[it] ?? 0) + 1; continue; }
    low[c] = 1;
    const k = ['void', 'floor', 'wall', 'pit'][L.tiles[c]] ?? '?';
    why[k] = (why[k] ?? 0) + 1;
  }
  return { w, h, low, blocked, why, held };
}
if (process.argv[1].includes('flat_ground')) for (const place of process.argv.slice(2).length ? process.argv.slice(2) : FLOORS) for (const name of PLACES[place].layings) {
  if (/_row$|_busts$/.test(name)) continue;
  const t = Date.now(), q = flatOf(place, name), runs: number[] = [];
  for (let c = 0; c < q.low.length; c++) if (q.low[c]) { let e = c; while (q.low[e]) e++; runs.push(c, e - c); c = e; }
  fs.writeFileSync(`godot/assets/${name}/flat${place === 'autumn' ? '_autumn' : ''}.json`, JSON.stringify({ w: q.w, h: q.h, runs }));
  console.log(name, 'nobody walks on', q.blocked, 'low', JSON.stringify(q.why), 'the game stands there', JSON.stringify(q.held), `${((Date.now() - t) / 1000).toFixed(1)} s`);
}
