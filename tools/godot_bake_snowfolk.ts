// THE SNOW'S FIVE OTHER MONSTERS baked for Godot, one byte a dot, from eight sides (the catapult from four): godot/assets/snowfolk/
// snow_<half|xbow|wall|high|engine>.json and their sheets; snow_bits: what they throw and leave (bolts, the ball, ice). folk.json: their lists.
//   node --import tsx tools/godot_bake_snowfolk.ts [kind,kind]           (four at once; pictures already made are kept in .bake_snow/)
//   node --import tsx tools/godot_bake_snowfolk.ts --sheet <kind> <list> <side> <out.png> [times] [every]      a list to look at
// Dots as tools/godot_bake_snow.ts has them, with one slot more (`clear`: the ice they stand in, which the game can crack).
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { fork } from 'node:child_process';
import { BRASS, BURN, COAT, DARK, FELT, FURRY, HAIR, HIDE, ICE, IRON, LYING, MARK, SKINS, SLATE_HORSE, STEEL, WOOD } from '../src/art/snow_army';
import type { Shot } from '../src/art/snow_army';
import { INK } from '../src/art/kit';
import { seven } from '../src/art/snow_kit';
import { FOLK } from '../src/art/snowfolk_moves';
import { CLEAR, flying, stuck } from '../src/art/snowfolk_kit';
import { flown } from '../src/art/snowfolk_engine';
import { shard } from '../src/art/snowfolk_kit';
import { encodePng } from './png.mjs';

const DIR = 'godot/assets/snowfolk', KEEP = '.bake_snow';
const SLOTS: Readonly<Record<string, readonly string[]>> = {
  coat: seven(COAT.red), trim: seven(COAT.gold), fur: seven(FURRY), felt: seven(FELT), hide: seven(HIDE), skin: seven(SKINS[0]), steel: seven(STEEL), wood: seven(WOOD), brass: seven(BRASS),
  ice: seven(ICE), dark: seven(DARK), lies: seven(LYING), hair: seven(HAIR), burn: seven(BURN), wine: seven(COAT.wine), iron: seven(IRON), clear: seven(CLEAR),
};
const EIGHT = [45, 135, 0, -45, -90, 225, 180, 90], FOUR = [45, 135, 45, -45, -45, 225, 225, 135];
// (five men abreast, seen along their line, are one heap: from the sides he is shown a little of their front)
const WALL = [45, 135, 0, -45, -68, 225, 180, 68];
const sides = (k: string): readonly number[] => (FOLK[k].four ? FOUR : k === 'wall' ? WALL : EIGHT);
const grey = (w: number, h: number, d: Uint8Array): Buffer => {
  const chunk = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(zlib.crc32(o.subarray(4, 8 + b.length)), 8 + b.length); return o; };
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w, w).copy(raw, y * (w + 1) + 1);
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
};
interface Pic { d: Uint8Array; x: number; y: number; w: number; h: number }
const of = new Map<number, number>();
Object.values(SLOTS).forEach((r, s) => r.forEach((c, t) => { const v = parseInt(c.slice(1), 16) & ~1; if (!of.has(v)) of.set(v, 10 + s * 14 + t * 2); }));
// (the horse's hair lies where a man's does)
seven(SLATE_HORSE).forEach((c, t) => of.set(parseInt(c.slice(1), 16) & ~1, 10 + 12 * 14 + t * 2));
const ink = parseInt(INK.slice(1), 16), strange = new Map<number, number>();
/** A picture as numbers, cut to its own edges; its place from its anchor. */
function numbers(s: Shot, what: string): Pic {
  const p = s.d.px, ax = s.d.st.at([0, 0, 0])[0], ay = s.d.st.at([0, 0, 0])[1], d = new Uint8Array(p.w * p.h);
  let x0 = 9999, y0 = 9999, x1 = -1, y1 = -1;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const o = (y * p.w + x) * 4;
    if (!p.d[o + 3]) continue;
    const c = (p.d[o] << 16) | (p.d[o + 1] << 8) | p.d[o + 2];
    let i = p.d[o + 3] < 255 ? 3 : c === ink ? 1 : of.get(c & ~1);
    if (i === undefined) { strange.set(c, (strange.get(c) ?? 0) + 1); i = 1; } else if (i >= 10 && ![5, 10, 13].includes(Math.floor((i - 10) / 14))) i += c & 1;
    d[y * p.w + x] = i;
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  if (x0 <= 0 || y0 <= 0 || x1 >= p.w - 1 || y1 >= p.h - 1) console.log(`CUT OFF ${what}`);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, e = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) e.set(d.subarray((y0 + y) * p.w + x0, (y0 + y) * p.w + x0 + w), y * w);
  return { d: e, x: Math.round(x0 - ax), y: Math.round(y0 - ay), w, h };
}
const SOURCES: Record<string, string> = { half: 'men', xbow: 'men', wall: 'wall', high: 'horse', engine: 'engine', bits: 'engine' };
const stamp = (k: string): string => createHash('md5').update(['snow_kit', 'snow_army', 'snow_light', 'snowfolk_kit', 'snowfolk_' + SOURCES[k]].map((f) => fs.readFileSync(`src/art/${f}.ts`)).join()).digest('hex').slice(0, 10);
interface Job { k: string; yaw: number; pose: unknown; key: string; name: string }
const round = (v: unknown): unknown => JSON.parse(JSON.stringify(v, (_, q) => (typeof q === 'number' ? Math.round(q * 1000) / 1000 : q)));
/** Every picture of a kind: which job each frame of each side of each list is. */
function plan(k: string): { jobs: Map<string, Job>; at: string[]; lens: number[][]; lists: string[] } {
  const F = FOLK[k], st = stamp(k), jobs = new Map<string, Job>(), at: string[] = [], lists = Object.keys(F.moves);
  sides(k).forEach((yaw) => lists.forEach((n) => {
    const m = F.moves[n];
    for (let f = 0; f < m.frames; f++) {
      const q = (m.sharp && f >= m.sharp[0] && f <= m.sharp[1]) || f === m.frames - 1 && n === 'die' ? f : f - (f % m.hold);
      const pose = round(m.pose(q)) as Record<string, unknown>;
      // (turned round: the same picture as from another side, once)
      let y = yaw;
      if (typeof pose.turn === 'number') { y = yaw + (pose.turn as number); pose.turn = 0; }
      y = ((Math.round(y * 10) / 10 % 360) + 360) % 360;
      const key = createHash('md5').update(k + st + y + JSON.stringify(pose)).digest('hex').slice(0, 20);
      if (!jobs.has(key)) jobs.set(key, { k, yaw: y, pose, key, name: `${n} ${q} yaw ${y}` });
      at.push(key);
    }
  }));
  return { jobs, at, lens: sides(k).map(() => lists.map((n) => F.moves[n].frames)), lists };
}
const read = (key: string): Pic => { const b = fs.readFileSync(`${KEEP}/${key}`), h = new Int32Array(b.buffer.slice(b.byteOffset, b.byteOffset + 16)); return { x: h[0], y: h[1], w: h[2], h: h[3], d: new Uint8Array(zlib.inflateSync(b.subarray(16))) }; };
const make = (j: Job): void => { MARK.on = true; const p = numbers((FOLK[j.k].draw as (y: number, p: unknown) => Shot)(j.yaw, j.pose), `${j.k} ${j.name}`); fs.writeFileSync(`${KEEP}/${j.key}`, Buffer.concat([Buffer.from(new Int32Array([p.x, p.y, p.w, p.h]).buffer), zlib.deflateSync(p.d, { level: 1 })])); };
async function all(jobs: Job[]): Promise<void> {
  const todo = jobs.filter((j) => !fs.existsSync(`${KEEP}/${j.key}`));
  if (!todo.length) return;
  // (heavy ones first, so that no hand is left with them at the end)
  todo.sort((a, b) => ['half', 'xbow', 'high', 'wall', 'engine'].indexOf(b.k) - ['half', 'xbow', 'high', 'wall', 'engine'].indexOf(a.k));
  todo.reverse();
  const t0 = Date.now();
  await Promise.all([0, 1, 2, 3].map(() => new Promise<void>((ok, no) => {
    const c = fork('tools/godot_bake_snowfolk.ts', ['--hand'], { execArgv: ['--import', 'tsx'] });
    const next = (): void => { const j = todo.pop() as Job | undefined; if (j) c.send(j); else { c.disconnect(); ok(); } };
    c.on('message', next); c.on('exit', (x) => (x ? no(new Error('a hand fell out')) : ok())); next();
  })));
  console.log(`${jobs.length} pictures, ${Math.round((Date.now() - t0) / 1000)} s`);
}
function pack(name: string, pics: Pic[], more: Record<string, unknown>): void {
  const SHEET = 2048, where = pics.map(() => ({ sheet: 0, sx: 0, sy: 0 })), shelves: { sheet: number; y: number; h: number; x: number }[] = [], high: number[] = [];
  for (const i of pics.map((_, n) => n).sort((a, b) => pics[b].h - pics[a].h || pics[b].w - pics[a].w)) {
    const p = pics[i];
    let s = shelves.find((q) => q.h >= p.h && q.x + p.w <= SHEET);
    if (!s) { let k = high.findIndex((h) => h + p.h <= SHEET); if (k < 0) k = high.push(0) - 1; s = { sheet: k, y: high[k], h: p.h, x: 0 }; high[k] += p.h + 1; shelves.push(s); }
    where[i] = { sheet: s.sheet, sx: s.x, sy: s.y }; s.x += p.w + 1;
  }
  let mem = 0, disk = 0;
  for (const f of fs.readdirSync(DIR)) if (new RegExp(`^snow_${name}-\\d+\\.png$`).test(f)) fs.unlinkSync(`${DIR}/${f}`);
  const sheets = high.map((H, k) => {
    const d = Buffer.alloc(SHEET * H);
    pics.forEach((p, i) => { if (where[i].sheet === k) for (let y = 0; y < p.h; y++) d.set(p.d.subarray(y * p.w, (y + 1) * p.w), (where[i].sy + y) * SHEET + where[i].sx); });
    const out = grey(SHEET, H, d); mem += d.length; disk += out.length;
    fs.writeFileSync(`${DIR}/snow_${name}-${k}.png`, out);
    return `snow_${name}-${k}.png`;
  });
  const parts: unknown[] = [], partOf = new Map<string, number>();
  const frames = pics.map((p, i) => { const q = { w: p.w / 2, h: p.h / 2, ax: -p.x / 2, ay: -p.y / 2, density: 2 }, key = JSON.stringify(q); if (!partOf.has(key)) partOf.set(key, parts.push(q) - 1); return [where[i].sheet, where[i].sx, where[i].sy, p.w, p.h, partOf.get(key)]; });
  fs.writeFileSync(`${DIR}/snow_${name}.json`, JSON.stringify({ mark: 'godot', figure: `snow_${name}`, frames, parts, ...more, sheets }));
  console.log(`snow_${name}: ${pics.length} pictures, ${sheets.length} sheets, IN MEMORY ${(mem / 1048576).toFixed(1)} MB, on disk ${(disk / 1048576).toFixed(1)} MB${strange.size ? `; STRANGE COLOURS ${[...strange].slice(0, 6).map(([c, n]) => `#${c.toString(16)} x${n}`).join(' ')}` : ''}`);
}
const args = process.argv.slice(2);
fs.mkdirSync(KEEP, { recursive: true });
if (args[0] === '--hand') {
  process.on('message', (j: Job) => { make(j); if (strange.size) { console.log(`STRANGE ${j.k} ${j.name}: ${[...strange].slice(0, 5).map(([c, n]) => `#${c.toString(16)} x${n}`).join(' ')}`); strange.clear(); } process.send!(1); });
} else if (args[0] === '--sheet') {
  const [, k, lists, sides, out, times = '1', every = '2'] = args, P = plan(k), T = Number(times), E = Number(every);
  const rows = sides.split(',').flatMap((v) => lists.split(',').map((l) => { const li = P.lists.indexOf(l); let o = 0; for (let a = 0; a < Number(v); a++) o += P.lens[a].reduce((x, y) => x + y, 0); for (let a = 0; a < li; a++) o += P.lens[0][a]; return Array.from({ length: Math.ceil(P.lens[0][li] / E) }, (_, i) => P.at[o + i * E]); }));
  await all([...new Set(rows.flat())].map((key) => P.jobs.get(key) as Job));
  const pics = rows.map((r) => r.map(read)), X0 = Math.min(...pics.flat().map((p) => p.x)), X1 = Math.max(...pics.flat().map((p) => p.x + p.w)), Y0 = Math.min(...pics.flat().map((p) => p.y)), Y1 = Math.max(...pics.flat().map((p) => p.y + p.h));
  const cw = X1 - X0 + 4, ch = Y1 - Y0 + 4, W = cw * Math.max(...rows.map((r) => r.length)), H = ch * rows.length, d = new Uint8ClampedArray(W * T * H * T * 4), cols = Object.values(k === 'high' ? { ...SLOTS, hair: seven(SLATE_HORSE) } : SLOTS);
  for (let i = 0; i < d.length; i += 4) d.set([214, 172, 172, 255], i);
  pics.forEach((r, j) => r.forEach((p, i) => { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const n = p.d[y * p.w + x]; if (!n || (n === 3 && args[7] === 'bare')) continue; const c = n === 1 ? INK : n === 3 ? '#e87098' : cols[Math.floor((n - 10) / 14)][Math.floor(((n - 10) % 14) / 2)], v = parseInt(c.slice(1), 16); for (let a = 0; a < T; a++) for (let b = 0; b < T; b++) d.set([v >> 16, (v >> 8) & 255, v & 255, 255], (((j * ch + p.y - Y0 + y) * T + a) * W * T + (i * cw + p.x - X0 + x) * T + b) * 4); } }));
  fs.writeFileSync(out, encodePng(W * T, H * T, Buffer.from(d.buffer)));
  console.log(out, W * T, 'x', H * T);
} else {
  const kinds = args[0] ? args[0].split(',') : Object.keys(FOLK), plans = kinds.filter((k) => k !== 'bits').map((k) => [k, plan(k)] as const);
  await all(plans.flatMap(([, P]) => [...P.jobs.values()]));
  for (const [k, P] of plans) {
    const keys = [...P.jobs.keys()], n = new Map(keys.map((key, i) => [key, i])), at: number[] = [];
    let i = 0;
    P.lens.forEach((L, v) => L.forEach((len, l) => { for (let f = 0; f < len; f++) at.push(v, l, f, n.get(P.at[i++]) as number); }));
    pack(k, keys.map(read), { lens: P.lens, at });
  }
  // WHAT THEY THROW AND LEAVE: `cuts`, by name, the numbers of its pictures
  if (!args[0] || kinds.includes('bits')) {
    MARK.on = true;
    const pics: Pic[] = [], cuts: Record<string, number[]> = {}, put = (n: string, s: Shot): void => { (cuts[n] ??= []).push(pics.push(numbers(s, n)) - 1); };
    for (let i = 0; i < 16; i++) put('bolt', flying(i * 22.5, 0));
    for (let i = 0; i < 16; i++) put('stuck', stuck(i * 22.5, i % 5));
    for (let i = 0; i < 12; i++) put('ball', flown(45, i * 30));
    for (const i of [0, 1, 4, 5, 8, 9, 12, 13, 16, 17, 2, 6]) put('shard', shard(i));
    for (let i = 0; i < 4; i++) put('splinter', shard(20 + i, true));
    pack('bits', pics, { cuts });
  }
  fs.writeFileSync(`${DIR}/folk.json`, JSON.stringify({ ...Object.fromEntries(Object.entries(FOLK).map(([k, F]) => [`snow_${k}`, { sides: 8, tall: F.tall, wake: F.wake, ...(k === 'high' ? { wears: { hair: seven(SLATE_HORSE) } } : {}), lists: Object.keys(F.moves).map((n) => ({ name: n, fps: 30 })) }])), slots: SLOTS }));
}
