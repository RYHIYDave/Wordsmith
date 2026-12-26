// THE TROLLS' CITY, WHAT THE GAME AND THE BAKE NEED OF IT BESIDES ITS PICTURES (src/art/troll_city.ts):
//   its map as the game reads one (godot/assets/trollcity/: layout.json, monsters.json; its look, looks/trollcity.json, is an empty one: the place draws itself), and
//   the jungle round it, painted once (a minute) and kept by what it was painted from: $WS_TMP/troll_city_<sum>.jungle.
//   npx tsx tools/troll_city_files.ts     writes the map's files (the Chieftain as floor 9 has him: his life, his blows, his name)
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { deflateSync, inflateSync } from 'node:zlib';
import type { Layout } from '../src/art/solid/world';
import * as C from '../src/art/troll_city';
import type { Jungle } from '../src/art/troll_city';
import * as J from '../src/art/troll_city_jungle';
import { JH, JW, paintWayJungle } from '../src/art/troll_way_jungle';
import { GH, GW, paintWay } from '../src/art/troll_way_ground';
import type { Floor } from '../src/art/troll_way_ground';
import { ROOMS } from '../src/art/troll_way_plan';
import { PROPS } from '../src/art/troll_way';

const TMP = process.env.WS_TMP ?? 'node_modules/.cache/solid';
/** (the forest round the hall alone, kept by itself: it changes seldom) */
function hallJungle(): J.Painted {
  const sum = createHash('sha1');
  for (const f of ['troll_city_jungle.ts', 'jungle_camp.ts', 'jungle_kit.ts']) sum.update(fs.readFileSync(`src/art/${f}`));
  const at = `${process.env.WS_JUNGLE ?? TMP}/troll_hall_${sum.digest('hex').slice(0, 12)}.rgb`, n = J.PW * J.PH;
  if (!fs.existsSync(at)) { const p = J.paintJungle(); fs.mkdirSync(TMP, { recursive: true }); fs.writeFileSync(at, deflateSync(Buffer.concat([Buffer.from(p.rgb.buffer), Buffer.from(p.near.buffer)]), { level: 1 })); return p; }
  const b = inflateSync(fs.readFileSync(at));
  return { rgb: new Uint8ClampedArray(b.subarray(0, n * 4)), near: new Float32Array(new Uint8Array(b.subarray(n * 4, n * 8)).buffer) };
}
export function cityJungle(): Jungle {
  const sum = createHash('sha1');
  for (const f of ['troll_city_jungle.ts', 'jungle_camp.ts', 'jungle_kit.ts', 'troll_way_jungle.ts', 'troll_way_plan.ts']) sum.update(fs.readFileSync(`src/art/${f}`));
  sum.update(JSON.stringify(C.leafColours()) + C.OWN_ROWS + C.JUNGLE_ROWS);
  const at = `${process.env.WS_JUNGLE ?? TMP}/troll_city_${sum.digest('hex').slice(0, 12)}.jungle`, n = JW * JH;
  if (fs.existsSync(at)) {
    const b = inflateSync(fs.readFileSync(at)), k = b.readUInt32LE(0);
    return { ...JSON.parse(b.toString('utf8', 4, 4 + k)), c: new Uint8Array(b.subarray(4 + k, 4 + k + n)), near: new Float32Array(new Uint8Array(b.subarray(4 + k + n, 4 + k + n * 5)).buffer) };
  }
  const p = hallJungle(), all = paintWayJungle(p), q = C.numberedAll(all.rgb, all.near, C.numbered(p.rgb, p.near).rows), rows = Buffer.from(JSON.stringify({ rows: q.rows, trunks: all.trunks })), len = Buffer.alloc(4);
  len.writeUInt32LE(rows.length, 0);
  fs.mkdirSync(TMP, { recursive: true });
  fs.writeFileSync(`${at}.${process.pid}`, deflateSync(Buffer.concat([len, rows, Buffer.from(q.c), Buffer.from(q.near.buffer)]), { level: 1 }));
  fs.renameSync(`${at}.${process.pid}`, at);
  return { ...q, trunks: all.trunks };
}
/** The floor of the way to it, painted once and kept by what it was painted from. */
export function cityWay(): Floor {
  const sum = createHash('sha1');
  for (const f of ['troll_way_ground.ts', 'troll_way_plan.ts', 'troll_city_ground.ts']) sum.update(fs.readFileSync(`src/art/${f}`));
  const at = `${process.env.WS_JUNGLE ?? TMP}/troll_way_${sum.digest('hex').slice(0, 12)}.floor`, n = GW * GH;
  if (!fs.existsSync(at)) {
    const f = paintWay();
    fs.mkdirSync(TMP, { recursive: true });
    fs.writeFileSync(`${at}.${process.pid}`, deflateSync(Buffer.concat([Buffer.from(f.m.buffer), Buffer.from(f.wet.buffer), Buffer.from(f.v.buffer)]), { level: 1 }));
    fs.renameSync(`${at}.${process.pid}`, at);
  }
  const b = inflateSync(fs.readFileSync(at));
  return { m: new Uint8Array(b.subarray(0, n)), wet: new Uint8Array(b.subarray(n, 2 * n)), v: new Float32Array(new Uint8Array(b.subarray(2 * n, 6 * n)).buffer) };
}
export function cityLayout(): Layout {
  const m = C.cityMap(), none = m.tiles.map(() => 0);
  const r = Math.floor(C.MID - 10);
  return { depth: 9, seed: 1, w: m.w, h: m.h, title: { name: C.NAME, level: 'The Jungle' }, ways: null, body: null, tiles: m.tiles, variant: none, cut: none, height: null, walk: m.walk, low: none, stair: null, step: null, open: none, start: m.start, boss: { x: m.lies[0], y: m.lies[1] },
    // (his hall is the last of them; the stair's three landings are one. `crowd`: every one of them is full already, no rift tears open there: rift_play.gd _spot asks for "normal")
    rooms: [...(['ford', 'grass', 'camp'] as const).map((k, i) => { const q = ROOMS[k]; return { id: i + 1, x: Math.floor(q.x - q.a), y: Math.floor(q.y - q.b), w: Math.ceil(q.a * 2), h: Math.ceil(q.b * 2), kind: i ? 'crowd' : 'start', path: i }; }), { id: 4, x: 38, y: 69, w: 26, h: 39, kind: 'crowd', path: 3 }, { id: 0, x: r, y: r, w: 20, h: 20, kind: 'boss', path: 4 }],
    props: PROPS.map((p, i) => ({ i, kind: p.kind, x: p.x, y: p.y, tx: Math.floor(p.x), ty: Math.floor(p.y), state: p.state, solid: true })), levers: [], packs: [], furnace: null, arena: null, channels: null, temple: null, heaps: null, doors: [], stairs: [], waypoint: null, hazards: [] } as unknown as Layout;
}
/** WHAT CAN EVER BE SEEN of it: the picture round every place one can stand on, on the widest phone and the highest, and a little more; in his hall, where it draws back and looks up at him, much more.
 *  (Four dots in ten of all that is painted lie in no picture at all: nothing to be carried to a phone.) */
export function citySeen(): (x: number, y: number) => boolean {
  const L = cityLayout(), Q = 8, x0 = -5120, y0 = -1024, w = 1024, h = 768, o = new Uint8Array(w * h);
  for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) {
    if (!L.walk![j * L.w + i]) continue;
    const sx = (i - j) * 32, sy = (i + j + 1) * 16, [side, up, down] = j < 69 ? [1040, 700, 500] : [800, 420, 380];
    for (let y = Math.max(0, Math.floor((sy - up - y0) / Q)); y < Math.min(h, Math.ceil((sy + down - y0) / Q)); y++) o.fill(1, y * w + Math.max(0, Math.floor((sx - side - x0) / Q)), y * w + Math.min(w, Math.ceil((sx + side - x0) / Q)));
  }
  return (x, y) => { const i = Math.floor((x - x0) / Q), j = Math.floor((y - y0) / Q); return i >= 0 && j >= 0 && i < w && j < h && o[j * w + i] === 1; };
}
if (process.argv[1]?.includes('troll_city_files')) {
  const at = 'godot/assets/trollcity', L = cityLayout(), m = JSON.parse(fs.readFileSync('godot/assets/floor9/monsters.json', 'utf8')), him = m.monsters.find((q: { kind: string }) => q.kind === 'warchief');
  fs.mkdirSync(at, { recursive: true });
  fs.writeFileSync(`${at}/layout.json`, JSON.stringify(L));
  him.x = L.boss.x; him.y = L.boss.y; him.fx = 0.7071; him.fy = 0.7071;
  m.hero.x = L.start.x; m.hero.y = L.start.y;
  fs.writeFileSync(`${at}/monsters.json`, JSON.stringify({ ...m, monsters: [him] }));
  fs.writeFileSync('godot/assets/looks/trollcity.json', JSON.stringify({ format: 1, place: 'trollcity', depth: 9, seed: 1, rate: 30, samples: [], w: L.w, h: L.h, dark: { a: 0.0, rgb: [30, 22, 40] }, vignette: null, clear: '#07101c', sheets: [], blocks: { size: 512, list: [] }, ground: [], items: [], holes: [], glows: [], fog: null, variants: {} }));
  console.log(`the city: ${L.w} by ${L.h}, ${L.tiles.filter((t: number) => t === 1).length} open, ${L.walk.filter((t: number) => t).length} to walk on; he lies at ${L.boss.x.toFixed(1)}, ${L.boss.y.toFixed(1)}`);
}
