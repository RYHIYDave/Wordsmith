// THE GODOT PORT: FLOOR 4'S DIGGERS' BREACH, THE PLACE (art/diggers_breach.ts), baked for scripts/diggers_breach.gd (behind BREACH_LOOK,
// off): node node_modules/tsx/dist/cli.mjs tools/godot_bake_breach.ts
// Writes godot/assets/breach/place-<n>.png and place.json:
//   pics: { key: [sheet, x, y, w, h, ax, ay] } in picture pixels (two to a game pixel), each cropped to what is painted; (ax, ay) where
//     its anchor falls in it (a wall's and a floor tile's: the tile's top vertex; the rest as art/diggers_breach.ts says of each).
//   lights: { key: [[dx, dy, r, a, color]] }, game pixels from the picture's anchor.
//   walls: { "<kind>": { x: [[keys of its frames] for each of the four tiles of a run], y: [...] } }   (ROCK_WALL_KINDS, and "chapel")
//   floors: { "<kind>": [16 keys, (tx mod 4) * 4 + (ty mod 4)] }
//   field: { x | y: { "dx,dy": key } }: the bone dust round the heap, by tile from the heap's footprint's top vertex (the gallery's
//     floor laid by tile from there too, so that it meets the field's edge as one)
//   rails: { "<kind>": key }
//   STRIPS: what stands along a line (the breach, the cut, a set's cap) is cut into upright strips a quarter of a tile wide, each
//     [key, du]: du, in tiles, how far along the line from the picture's anchor its middle is (along x: +x; along y: -y), so that
//     the game sorts each where its part of the line is (gates.ts, Flat.strips).
//   breach: { x | y: { dark: [frames: [strips]], lit: [...], lights: [[dx, dy, r, a, color]] per frame, mouth: [dx, dy] }, puff: [keys] }
//   cut: { x | y: [strips] }
//   heap: { x | y: { still: [3 sizes: [7 keys, still and the shake's six]], cracks: [3: [6]], fire: [3: [6]] } }
//   slide: { x | y: { scree: key, wave: [3], roll: [12] } }, fan: FAN
//   sets: { x | y: { cap: [5 frames: [strips]], split: [...], post: key, postSplit: key } }
//   pieces: { name: { frames: [keys], foot, d, fps, centre } }
import fs from 'node:fs';
import path from 'node:path';
import { Px } from '../src/engine/px';
import type { Sprite } from '../src/engine/px';
import { paintWithoutCanvas } from '../tests/helpers';
import {
  BREACH_FLOOR_KINDS,
  FAN,
  HEAP_SIZES,
  PUFF_FRAMES,
  RAIL_KINDS,
  ROCK_WALL_FRAMES,
  ROCK_WALL_KINDS,
  ROLL_FRAMES,
  SET,
  breach,
  breachFloor,
  breachMouth,
  breachPieces,
  chapelWall,
  cut,
  heap,
  heapCracks,
  heapDustTiles,
  heapFire,
  puff,
  rails,
  rockWall,
  scree,
  setCap,
  setPost,
  slideRoll,
  slideWave,
} from '../src/art/diggers_breach';
import { encodePng } from './png.mjs';

paintWithoutCanvas();
const OUT = path.resolve('godot/assets/breach');
fs.mkdirSync(OUT, { recursive: true });
const SHEET = 2048;
const STRIP = 8;
const only = process.argv[2] ?? 'all';

interface Laid {
  px: Px;
  x: number;
  y: number;
}
const sheets: Laid[][] = [[]];
let x = 0;
let y = 0;
let row = 0;
const pics: Record<string, number[]> = {};
const byHash = new Map<string, string>();
const lightsOf: Record<string, number[][]> = {};

function hashPx(p: Px): string {
  let a = 0x811c9dc5;
  let b = 0x9747b28c;
  const u = new Uint32Array(p.d.buffer, p.d.byteOffset, p.d.byteLength >> 2);
  for (let i = 0; i < u.length; i++) {
    a = Math.imul(a ^ u[i], 0x01000193);
    b = Math.imul(b ^ u[i], 0x5bd1e995) ^ (b >>> 13);
  }
  return `${p.w}x${p.h}:${(a >>> 0).toString(16)}:${(b >>> 0).toString(16)}`;
}
const lightList = (s: Sprite): number[][] => (s.lights ?? []).map((l) => [l.x - s.ax, l.y - s.ay, l.r, l.a ?? 0.5, l.color as unknown as number]);
/** A picture taken onto the sheets, cropped to what is painted; its key. */
function take(key: string, s: Sprite): string {
  const src = s.img as unknown as Px;
  const d = s.density ?? 1;
  let x0 = src.w, y0 = src.h, x1 = -1, y1 = -1;
  for (let j = 0; j < src.h; j++) for (let i = 0; i < src.w; i++) {
    if (!src.d[(j * src.w + i) * 4 + 3]) continue;
    x0 = Math.min(x0, i);
    y0 = Math.min(y0, j);
    x1 = Math.max(x1, i);
    y1 = Math.max(y1, j);
  }
  if (x1 < 0) {
    x0 = y0 = 0;
    x1 = y1 = 0;
  }
  const w = x1 - x0 + 1;
  const h = y1 - y0 + 1;
  const p = new Px(w, h);
  for (let j = 0; j < h; j++) p.d.set(src.d.subarray(((y0 + j) * src.w + x0) * 4, ((y0 + j) * src.w + x0 + w) * 4), j * w * 4);
  const ax = Math.round(s.ax * d - x0);
  const ay = Math.round(s.ay * d - y0);
  if (s.lights?.length) lightsOf[key] = lightList(s);
  const hk = `${hashPx(p)}:${ax}:${ay}`;
  const had = byHash.get(hk);
  if (had && !lightsOf[key]) {
    pics[key] = pics[had];
    return key;
  }
  if (x + w > SHEET) {
    y += row;
    x = 0;
    row = 0;
  }
  if (y + h > SHEET) {
    sheets.push([]);
    x = 0;
    y = 0;
    row = 0;
  }
  sheets[sheets.length - 1].push({ px: p, x, y });
  pics[key] = [sheets.length - 1, x, y, w, h, ax, ay];
  byHash.set(hk, key);
  x += w + 1;
  row = Math.max(row, h + 1);
  return key;
}
/** A picture of a thing standing along a line, cut into upright strips a quarter of a tile wide, their edges on the anchor's column plus multiples of STRIP: [key, du]. */
function strips(key: string, s: Sprite): [string, number][] {
  const src = s.img as unknown as Px;
  const d = s.density ?? 1;
  const AX = Math.round(s.ax * d);
  const AY = Math.round(s.ay * d);
  const out: [string, number][] = [];
  const first = AX - Math.ceil(AX / STRIP) * STRIP;
  for (let s0 = first, k = 0; s0 < src.w; s0 += STRIP, k++) {
    const p = new Px(STRIP, src.h);
    let any = false;
    for (let j = 0; j < src.h; j++) for (let i = 0; i < STRIP; i++) {
      const sx = s0 + i;
      if (sx < 0 || sx >= src.w) continue;
      const o = (j * src.w + sx) * 4;
      if (!src.d[o + 3]) continue;
      p.d.set(src.d.subarray(o, o + 4), (j * STRIP + i) * 4);
      any = true;
    }
    if (!any) continue;
    const du = (s0 + STRIP / 2 - AX) / 32;
    out.push([take(`${key}:s${k}`, { img: p as unknown as HTMLCanvasElement, w: STRIP / d, h: src.h / d, ax: (AX - s0) / d, ay: AY / d, density: d }), du]);
  }
  return out;
}
const XY = [true, false] as const;
const k = (ax: boolean): string => (ax ? 'x' : 'y');
const want = (what: string): boolean => only === 'all' || only.split(',').includes(what);

const t0 = Date.now();
const log = (what: string): void => console.log(`${what}: ${Object.keys(pics).length} pictures (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
const json: Record<string, unknown> = { mark: 'diggers breach', strip: STRIP, fan: FAN, set: SET, heap_sizes: HEAP_SIZES };

// THE WALLS: the drift's and the gallery's rock (each kind on four tiles of a run, so a run does not repeat), and the host room's chapel
if (want('walls')) {
  const walls: Record<string, Record<string, string[][]>> = {};
  for (const kind of ROCK_WALL_KINDS) {
    walls[kind] = {};
    for (const ax of XY) {
      walls[kind][k(ax)] = [0, 1, 2, 3].map((seed) =>
        Array.from({ length: ROCK_WALL_FRAMES[kind] }, (_, f) => take(`wall:${kind}:${k(ax)}:${seed}:${f}`, rockWall(kind, ax, seed, f))));
    }
  }
  walls.chapel = {};
  for (const ax of XY) walls.chapel[k(ax)] = [0, 1, 2, 3].map((t) => [0, 1, 2, 3].map((f) => take(`wall:chapel:${k(ax)}:${t}:${f}`, chapelWall(ax, t % 2, (ax ? 300 : 307) + t * 17, f))));
  json.walls = walls;
  log('the walls');
}
// THE FLOORS AND THE RAILS
if (want('floors')) {
  const floors: Record<string, string[]> = {};
  for (const kind of BREACH_FLOOR_KINDS) {
    floors[kind] = [];
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) floors[kind].push(take(`floor:${kind}:${a}:${b}`, breachFloor(kind, a, b)));
  }
  json.floors = floors;
  // (the bone dust round the heap, one field: its tiles by where they are from the heap's footprint's top vertex)
  const field: Record<string, Record<string, string>> = {};
  for (const ax of XY) {
    field[k(ax)] = {};
    for (const [at, s] of Object.entries(heapDustTiles(ax))) field[k(ax)][at] = take(`field:${k(ax)}:${at}`, s);
  }
  json.field = field;
  const rl: Record<string, string> = {};
  for (const kind of RAIL_KINDS) rl[kind] = take(`rail:${kind}`, rails(kind));
  json.rails = rl;
  log('the floors and the rails');
}
// THE BREACH: dark and at the pulse's height, four frames of its lantern; its puff as it goes dark
if (want('breach')) {
  const br: Record<string, unknown> = {};
  for (const ax of XY) {
    const dark: [string, number][][] = [];
    const lit: [string, number][][] = [];
    const lights: number[][][] = [];
    for (let f = 0; f < 4; f++) {
      const sd = breach(ax, f, false);
      dark.push(strips(`breach:${k(ax)}:dark${f}`, sd));
      lit.push(strips(`breach:${k(ax)}:lit${f}`, breach(ax, f, true)));
      lights.push(lightList(sd));
    }
    const m = breachMouth(ax);
    br[k(ax)] = {
      dark,
      lit,
      lights,
      mouth: m,
      puff: Array.from({ length: PUFF_FRAMES }, (_, f) => take(`puff:${k(ax)}:${f}`, puff(ax, f))),
    };
    log(`the breach along ${k(ax)}`);
  }
  json.breach = br;
}
// THE CUT
if (want('cut')) {
  const ct: Record<string, unknown> = {};
  for (const ax of XY) ct[k(ax)] = strips(`cut:${k(ax)}`, cut(ax));
  json.cut = ct;
  log('the cut');
}
// THE HEAP: its three sizes, still and shaking; its face cracking; his fire on it
if (want('heap')) {
  const hp: Record<string, unknown> = {};
  for (const ax of XY) {
    const still: string[][] = [];
    const cracks: string[][] = [];
    const fire: string[][] = [];
    for (let sz = 0; sz < HEAP_SIZES.length; sz++) {
      still.push(Array.from({ length: 7 }, (_, f) => take(`heap:${k(ax)}:${sz}:${f}`, heap(ax, sz, f))));
      cracks.push(Array.from({ length: 6 }, (_, f) => take(`cracks:${k(ax)}:${sz}:${f}`, heapCracks(ax, sz, f))));
      fire.push(Array.from({ length: 6 }, (_, f) => take(`fire:${k(ax)}:${sz}:${f}`, heapFire(ax, sz, f))));
      log(`the heap along ${k(ax)}, size ${sz}`);
    }
    hp[k(ax)] = { still, cracks, fire };
  }
  json.heap = hp;
}
// THE SLIDE: its wave, its rolling skulls, the scree it leaves
if (want('slide')) {
  const sl: Record<string, unknown> = {};
  for (const ax of XY) {
    sl[k(ax)] = {
      scree: take(`scree:${k(ax)}`, scree(ax)),
      wave: [0, 1, 2].map((f) => take(`wave:${k(ax)}:${f}`, slideWave(ax, f))),
      roll: Array.from({ length: ROLL_FRAMES }, (_, f) => take(`roll:${k(ax)}:${f}`, slideRoll(ax, f))),
    };
    log(`the slide along ${k(ax)}`);
  }
  json.slide = sl;
}
// THE TIMBER SETS: the cap (and the grit's four frames as he passes), whole and split; the far post
if (want('sets')) {
  const st: Record<string, unknown> = {};
  for (const ax of XY) {
    st[k(ax)] = {
      cap: [0, 1, 2, 3, 4].map((f) => strips(`cap:${k(ax)}:${f}`, setCap(ax, false, f))),
      split: [0, 1, 2, 3, 4].map((f) => strips(`capSplit:${k(ax)}:${f}`, setCap(ax, true, f))),
      post: take(`post:${k(ax)}`, setPost(ax, false)),
      postSplit: take(`postSplit:${k(ax)}`, setPost(ax, true)),
    };
  }
  json.sets = st;
  log('the sets');
}
// THE PIECES
if (want('pieces')) {
  const pieces: Record<string, unknown> = {};
  const centred = new Set(['cart x', 'cart y', 'strongbox x', 'strongbox y', 'sacks', 'water barrel', 'helmet', 'candles', 'pick']);
  for (const pc of breachPieces()) {
    pieces[pc.name] = { frames: pc.frames.map((s, i) => take(`piece:${pc.name}:${i}`, s)), foot: pc.foot, d: pc.d, fps: pc.fps ?? 0, centre: centred.has(pc.name) };
  }
  json.pieces = pieces;
  log('the pieces');
}
// THE SHEETS (a part baked alone, `godot_bake_breach.ts heap`, is for looking at; the game's place.json is made whole)
const files: string[] = [];
sheets.forEach((laid, i) => {
  let W = 0;
  let H = 0;
  for (const l of laid) {
    W = Math.max(W, l.x + l.px.w);
    H = Math.max(H, l.y + l.px.h);
  }
  const d = new Uint8ClampedArray(W * H * 4);
  for (const l of laid) for (let j = 0; j < l.px.h; j++) d.set(l.px.d.subarray(j * l.px.w * 4, (j + 1) * l.px.w * 4), ((l.y + j) * W + l.x) * 4);
  const file = only === 'all' ? `place-${i}.png` : `part-${i}.png`;
  fs.writeFileSync(path.join(OUT, file), encodePng(W, H, Buffer.from(d.buffer)));
  files.push(file);
});
json.sheets = files;
json.pics = pics;
json.lights = lightsOf;
fs.writeFileSync(path.join(OUT, only === 'all' ? 'place.json' : 'part.json'), JSON.stringify(json));
console.log(`baked the diggers' breach: ${Object.keys(pics).length} pictures on ${files.length} sheets (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
