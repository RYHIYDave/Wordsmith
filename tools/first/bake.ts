// THE HEROES FIRST: A HERO'S NEW PICTURES INTO THE GAME, the same way for every one of them (godot/scripts/first/first.gd shows them behind `--heroesfirst=1`).
//      npx tsx tools/first/bake.ts <hero>                 all his lists
//      npx tsx tools/first/bake.ts <hero> tap1 tap2       only these again, the others as they were baked last (.bake/first/<hero>/)
// HOW A HERO IS ENTERED: write tools/first/<hero>_lists.ts, `export const HERO: FirstHero = {...}` (below), and run this. It writes godot/assets/first/<hero>/<hero>.json and its
// sheets, one byte a dot; the game finds him by that file. No other file is touched, no list of names is kept anywhere. Off, and for a hero without the file, all is as it was.
//
// WHAT A LIST IS: a move seen from eight sides, `n` pictures, thirty a second unless `fps` says otherwise. The game goes on choosing what he does as it does today and asks for the
// list of the same NAME, at the same moment of it; a list that is not here is shown in his old pictures. THE NAMES (first.gd `name_of`):
//   stand run town_stand town_run   tap1 tap2 tap3   hold hold_on hold_end   roll   struck_f struck_b   fall   big_in big_1 big_2 big_3 big_on big_go big_end big_walk
//   tap1_walk0 .. tap3_walk3 and hold_walk0 .. 3 where he strikes as he walks (0 the way he faces, then round to his right); without them tap1 .. is shown
//   leap leap_land and rest1 rest2 rest3 for the Warrior.   Names of a hero's own are his file's own names of today.
//   `hit`: the picture the blow lands on (the first is 0): the game lands it there whatever his pace. The pictures before it take as long as his wind-up takes today.
//   `stride`: how many TILES he goes in one round of a walk, so that his feet grip the floor; without it the round takes as long as it does today.
//   A move may have more pictures than today's: his way home is played on while he stands (any step or move cuts it).
//   `blow`: what the world answers when it meets somebody (godot/scripts/first/answers.gd says what may stand in it): `way` [ahead, to his left] the way it goes as it lands ...
//   `over(side, i)`: what flies over him in a blow, his stroke of steel or the fire of his gun, painted alone (what of him stands before it cut out of it): a layer of its own in the game, so that the
//   edge drawn round him in a crowd is his and not the stroke's. null where there is none.
//   `path`: the way of what he strikes with, asked eight times a picture round the blow: a word made of something (fire, ice, venom) lays its own sheet along it in the game, in place of `over`; a word
//   that only colours a blow (power, wind) colours `over` itself. Without it a word's sheet is not seen on him.
//   `steady`: a loop that hardly moves (standing): a tone that lies just at the edge of two does not blink as he breathes: each dot of one part takes the middle one of so many pictures before and
//   after it (3). It wants `part` in its shots.
//   `room(i)`: places in his own room (x the way he faces, y to his left, z up, in dots) the game needs at picture i: `feet` the middle of each foot, for his shade; `knot` where his
//   loose cloth is fixed, `trunk` [hips, neck] and `head`, which it may not go through; `tip` and `root` of what he strikes with.
//   `eye` of a painted picture (a Shot): the dot where a light on his head is SEEN in it, his burning slit, an eye; it leaves a short streak there when he moves fast (its tones:
//   `more: { streak: [three colours] }`, else a friend's cyan). null where the picture does not show it, from behind or with an arm before it: there it leaves none.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import zlib from 'node:zlib';
import type { WuSide } from '../../src/art/warrior_up';
import type { V3 } from '../../src/art/skeleton';
// @ts-expect-error (plain JavaScript)
import { crc32 } from '../png.mjs';

/** The eight sides in the game's order (baked_hero.gd SIDES), each painted; how far each turns him to his left is art/warrior_up.ts WU_SPIN. */
export const SIDES: readonly WuSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
/** A painted picture: `d` red, green, blue, alpha; the floor point under him is dot (ax, ay) of it. */
export interface Shot { w: number; h: number; d: Uint8ClampedArray | Uint8Array; ax: number; ay: number; /** which part of him each dot is of (-1 none), for `steady` */ part?: ArrayLike<number>; /** the dot where a light on his head is seen, null where it is not */ eye?: readonly [number, number] | null }
export type Room = Record<string, V3 | readonly V3[]>;
export interface FirstList {
  n: number; fps?: number; hit?: number; stride?: number; blow?: Record<string, unknown>;
  shot: (side: WuSide, i: number) => Shot;
  over?: (side: WuSide, i: number) => Shot | null;
  /** The way of what he strikes with, from the picture `at[0] - 1` to `at[1]`, in his room: its root, its tip, the middle of his chest. A word laid on the blow (fire, ice) goes along it. */
  path?: { at: readonly [number, number]; of: (f: number) => { root: V3; tip: V3; mid: V3 } };
  steady?: number;
  /** Pieces of him the game lays together itself before it shows him: on sheets of their own, held as plain numbers and never as a picture (first.gd File `image`). */
  apart?: boolean;
  /** Seen from one side only, the same wherever he faces (on his card, in the bag; a thing in the air): painted once. */
  one?: WuSide;
  room?: (i: number) => Room;
}
export interface FirstHero {
  hero: string;
  /** Dots from sole to crown (58 before). */
  tall: number;
  lists: Record<string, FirstList>;
  /** How far his plain blow reaches now, tiles from the middle of him, where what he strikes with is drawn longer than the rules had it: what one sees is what hits. Left out: as it was. (Only the
   * Warrior's so far: hero.gd _strike.) */
  reach?: number;
  /** Which of his lists are held in the memory as long as he is worn on a floor (`shelf`), where his row of blows has names of its own. */
  hot?: RegExp;
  /** Another name for the shelf of a list that is not held always (without it, its own up to the first figure or `_`), where one move of his has many lists, or what is seldom shown together would be taken in together; none for a list: its own. */
  cold?: (n: string) => string | undefined;
  /** His loose cloth, hung by the game (godot/scripts/first/cloth.gd says what one is). */
  cloth?: readonly unknown[];
  /** Anything else of his own that his own script (godot/scripts/first/<hero>.gd) reads. */
  more?: Record<string, unknown>;
}

interface Cut { w: number; h: number; ax: number; ay: number; d: Uint8Array; key: string; /** clear dots to the nearest edge of what he was painted on */ free?: number; /** none are left: something of him is cut off */ off?: boolean; /** the light on his head, from the floor point under him */ eye?: readonly [number, number] }
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
/** `<hero>`, or `<hero>-<look>`: him with another weapon (his lists' file has `heroOf(look)`), a file of its own beside his, godot/assets/first/<hero>/<hero>-<look>.json. */
const listsOf = async (hero: string): Promise<FirstHero> => { const [who, look] = hero.split('-'), m = (await import(pathToFileURL(path.join(HERE, `${who}_lists.ts`)).href)) as { HERO: FirstHero; heroOf?: (look: string) => FirstHero }; return look ? m.heroOf!(look) : m.HERO; };

/** Cut to the box round him. */
function cut(s: Shot): Cut {
  let x0 = s.w, y0 = s.h, x1 = -1, y1 = -1;
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.d[(y * s.w + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) { x0 = y0 = 0; x1 = y1 = 0; }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) d.set(s.d.subarray(((y0 + y) * s.w + x0) * 4, ((y0 + y) * s.w + x0 + w) * 4), y * w * 4);
  for (let i = 3; i < d.length; i += 4) if (!d[i]) d[i - 1] = d[i - 2] = d[i - 3] = 0;
  const ax = s.ax - x0, ay = s.ay - y0;
  // (how many clear dots are left to the nearest edge of what he was painted on; the painters leave its very last row clear, so fewer than two is: cut off)
  const free = Math.min(x0, y0, s.w - 1 - x1, s.h - 1 - y1);
  const eye = s.eye ? { eye: [s.eye[0] - s.ax, s.eye[1] - s.ay] as const } : {};
  return { w, h, ax, ay, d, ...eye, key: createHash('md5').update(`${w} ${h} ${ax} ${ay} `).update(d).digest('hex'), ...(w > 1 ? { free, ...(free < 2 ? { off: true } : {}) } : {}) };
}

/** Each dot of one part takes the middle tone of the pictures round it, as far as they show the same part there. */
function steadied(all: readonly Shot[], wide: number): Shot[] {
  const n = all.length, lum = (d: ArrayLike<number>, i: number): number => d[i] * 3 + d[i + 1] * 6 + d[i + 2];
  return all.map((me, f) => {
    if (!me.part) return me;
    const near = Array.from({ length: 2 * wide + 1 }, (_, i) => all[(((f + i - wide) % n) + n) % n]), d = new Uint8ClampedArray(me.d);
    for (let i = 0; i < me.part.length; i++) {
      const p = me.part[i];
      if (p < 0) continue;
      for (let w = wide; w > 0; w--) {
        const q = near.slice(wide - w, wide + w + 1);
        if (!q.every((a) => a.part![i] === p)) continue;
        const mid = q.map((a) => [lum(a.d, i * 4), a] as const).sort((a, b) => a[0] - b[0])[w][1];
        for (let c = 0; c < 3; c++) d[i * 4 + c] = mid.d[i * 4 + c];
        break;
      }
    }
    return { ...me, d };
  });
}
/** ON WHICH SHELF A MOVE'S PICTURES LIE: every shelf is a sheet of its own (godot/scripts/first/first.gd File). What he needs at any moment of a fight (standing, running, his taps, the roll, being struck) is
 *  held as long as he is worn; everything else lies by itself, each side apart, taken in when it is first shown and let go again; and what only his card, the bag and the start screen show, by itself as well. */
const HOT = /^(stand\d?|run\d?|run_\w+|struck_[fb]|roll|tap\d|fly\w*)$/, MENU = /^(card_\w+|doll|title\w*)$/;
export function shelf(n: string, side: number, hot: RegExp = HOT, cold?: (n: string) => string | undefined): string {
  if (MENU.test(n)) return 'menu';
  const its = hot.test(n) ? undefined : cold?.(n);
  if (its) return `${its} ${side}`;
  if (hot !== HOT && hot.test(n)) return `hot ${n.replace(/\+\d$/, '').replace(/_(?!f$|b$).*$/, '')}`;
  if (hot === HOT && HOT.test(n)) return `hot ${/^tap/.test(n) ? n : /^stand/.test(n) ? 'stand' : 'run'}`;
  const walk = /^(tap\d|hold)_walk/.exec(n);
  return `${walk ? `${walk[1]} walking` : n.replace(/[_\d].*$/, '')} ${side}`;
}
const NONE: Cut = { w: 0, h: 0, ax: 0, ay: 0, d: new Uint8Array(0), key: '' };

// --- one of the painters, side by side
if (!isMainThread && workerData?.first) {
  const H = await listsOf(workerData.first as string);
  parentPort!.on('message', ([name, side]: [string, WuSide]) => {
    const L = H.lists[name], out: Cut[] = [];
    // (his pictures, then what lies over them)
    try {
      const shots = Array.from({ length: L.n }, (_, i) => L.shot(side, i));
      for (const s of L.steady ? steadied(shots, L.steady) : shots) out.push(cut(s));
      if (L.over) for (let i = 0; i < L.n; i++) { const o = L.over(side, i); out.push(o ? cut(o) : { ...NONE, d: new Uint8Array(0) }); }
    } catch (e) { parentPort!.postMessage({ name, side, error: `${(e as Error).stack}` }); return; }
    parentPort!.postMessage({ name, side, out }, out.map((c) => c.d.buffer as ArrayBuffer));
  });
  parentPort!.postMessage('ready');
}

/** A picture of numbers, a byte a dot (PNG, grey, 8 bits). */
function greyPng(w: number, h: number, d: Uint8Array): Buffer {
  const chunk = (t: string, b: Buffer): Buffer => { const n = Buffer.alloc(4), c = Buffer.alloc(4), td = Buffer.concat([Buffer.from(t, 'ascii'), b]); n.writeUInt32BE(b.length); c.writeUInt32BE(crc32(td)); return Buffer.concat([n, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 0;
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) raw.set(d.subarray(y * w, (y + 1) * w), y * (w + 1) + 1);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
/** What was kept of a picture, in one of a few large pieces of memory (a small one each, tens of thousands of them, and node does nothing but tidy up). */
let pool = Buffer.alloc(0), used = 0;
function held(d: string, n: number): Uint8Array {
  if (used + n > pool.length) { pool = Buffer.from(new ArrayBuffer(Math.max(n, 1 << 26))); used = 0; }
  pool.write(d, used, 'base64');
  used += n;
  return new Uint8Array(pool.buffer, pool.byteOffset + used - n, n);
}
const round = (v: unknown): unknown => (typeof v === 'number' ? Math.round(v * 10) / 10 : Array.isArray(v) ? v.map(round) : v);

async function main(): Promise<void> {
  const [hero, ...only] = process.argv.slice(2);
  if (!hero) throw new Error('whose?   npx tsx tools/first/bake.ts <hero> [list ...]');
  const t0 = Date.now(), H = await listsOf(hero), kept = path.join(ROOT, '.bake/first', hero), names = Object.keys(H.lists);
  fs.mkdirSync(kept, { recursive: true });
  const fileOf = (n: string): string => path.join(kept, `${n}.json.gz`);
  const todo = names.filter((n) => !only.length || only.includes(n) || !fs.existsSync(fileOf(n)));
  // --- painted, as many at a time as this machine has hands
  const work = todo.flatMap((n) => (H.lists[n].one ? [H.lists[n].one!] : SIDES).map((s) => [n, s] as [string, WuSide])).sort((a, b) => H.lists[b[0]].n - H.lists[a[0]].n);
  const got = new Map<string, Record<string, Cut[]>>(todo.map((n) => [n, {}]));
  if (work.length) await new Promise<void>((done, fail) => {
    let left = work.length;
    const begun = new Set<string>();
    const hands = Math.min(Math.max(1, Number(process.env.HANDS ?? os.cpus().length)), work.length);
    for (let k = 0; k < hands; k++) {
      const w = new Worker(fileURLToPath(import.meta.url), { workerData: { first: hero }, execArgv: ['--import', 'tsx'] });
      // (he stays with a list as long as there is something of it to do, for what a list needs worked out first, its cloth, is worked out by each who paints of it)
      let mine = '';
      const next = (): void => {
        const rest = new Map<string, number>();
        for (const [n] of work) rest.set(n, (rest.get(n) ?? 0) + 1);
        if (!rest.size) { void w.terminate(); return; }
        if (!rest.has(mine)) { const fresh = [...rest].filter(([n]) => !begun.has(n)); mine = (fresh.length ? fresh : [...rest]).sort((a, b) => b[1] * H.lists[b[0]].n - a[1] * H.lists[a[0]].n)[0][0]; }
        begun.add(mine);
        w.postMessage(work.splice(work.findIndex(([n]) => n === mine), 1)[0]);
      };
      w.on('message', (m: 'ready' | { name: string; side: WuSide; out?: Cut[]; error?: string }) => {
        if (m !== 'ready') { if (m.error) { fail(new Error(`${m.name} from ${m.side}: ${m.error}`)); return; } for (const s of H.lists[m.name].one ? SIDES : [m.side]) got.get(m.name)![s] = m.out!; if (--left === 0) done(); }
        next();
      });
      w.on('error', fail);
    }
  });
  for (const n of todo) fs.writeFileSync(fileOf(n), zlib.gzipSync(JSON.stringify(SIDES.map((s) => got.get(n)![s].map((c) => ({ ...c, d: Buffer.from(c.d).toString('base64') })))), { level: 1 }));
  // --- each picture once, laid on sheets in the order of the lists
  const all: Cut[] = [], on: string[] = [], where = new Map<string, number>(), at: Record<string, number[][]> = {}, over: Record<string, number[][]> = {}, eyes: Record<string, (readonly [number, number] | 0)[][]> = {}, order: number[] = [];
  for (const n of names) {
    const sides = got.has(n) ? SIDES.map((s) => got.get(n)![s]) : (JSON.parse(zlib.gunzipSync(fs.readFileSync(fileOf(n))).toString()) as (Omit<Cut, 'd'> & { d: string })[][]).map((s) => s.map((c) => ({ ...c, d: held(c.d, c.w * c.h * 4) })));
    const mine: number[] = [];
    // (a picture two moves share lies on the first one's shelf; but never on the menus')
    // (pieces lie on sheets of their own, what lies over him with the others: that is shown as it is)
    const many = H.lists[n].n, told = sides.map((s, k) => s.map((c, j) => { if (!c.w) return -1; const own = shelf(n, H.lists[n].one ? 0 : k, H.hot, H.cold), bits = H.lists[n].apart && j < many, put = bits ? (own.startsWith('hot') ? own.replace('hot', 'hot apart') : `apart ${own}`) : own, key = `${put === 'menu' ? 'menu ' : bits ? 'apart ' : ''}${c.key}`; let i = where.get(key); if (i === undefined) { i = all.push(c) - 1; on.push(put); where.set(key, i); mine.push(i); } return i; }));
    sides.forEach((s, k) => { const cutOff = s.flatMap((c, i) => (c.off ? [i < many ? `${i}` : `${i - many} (over him)`] : [])); if (cutOff.length) console.log(`CUT OFF AT THE EDGE OF ITS CANVAS: ${n} from ${SIDES[k]}, pictures ${cutOff.join(', ')}`); });
    at[n] = told.map((s) => s.slice(0, many));
    if (told.some((s) => s.slice(many).some((i) => i >= 0))) over[n] = told.map((s) => s.slice(many));
    if (sides.some((s) => s.some((c) => c.eye))) eyes[n] = sides.map((s) => s.slice(0, many).map((c) => c.eye ?? 0));
    order.push(...mine);
  }
  // (the colours of what lies over him, the lightest first: what a word colours)
  const overs = new Set(Object.values(over).flatMap((s) => s.flat()).filter((i) => i >= 0)), shine = new Set<number>();
  for (const i of overs) { const c = all[i], u = new Uint32Array(c.d.buffer, c.d.byteOffset, c.w * c.h); for (const v of u) if (v >>> 24) shine.add(v); }
  const count = new Map<number, number>();
  for (const c of all) { const u = new Uint32Array(c.d.buffer, c.d.byteOffset, c.w * c.h); for (const v of u) if (v >>> 24) count.set(v, (count.get(v) ?? 0) + 1); }
  let cols = [...count].sort((a, b) => b[1] - a[1]).map(([c]) => c);
  const num = new Map<number, number>();
  if (cols.length > 255) {
    // (more colours than a byte can say: the rarest go to the nearest of the rest)
    const more = cols.slice(255); cols = cols.slice(0, 255);
    const far = (a: number, b: number): number => { let s = 0; for (const k of [0, 8, 16, 24]) s += (((a >>> k) & 255) - ((b >>> k) & 255)) ** 2 * (k === 24 ? 4 : 1); return s; };
    for (const m of more) { let b = 0; for (let i = 1; i < cols.length; i++) if (far(cols[i], m) < far(cols[b], m)) b = i; num.set(m, b + 1); }
    console.log(`(${more.length} rare colours went to their nearest)`);
  }
  const to = path.join(ROOT, 'godot/assets/first', hero.split('-')[0]);
  const hex = (c: number): string => `#${[0, 8, 16, 24].map((k) => ((c >>> k) & 255).toString(16).padStart(2, '0')).join('')}`;
  const unhex = (h: string): number => [0, 1, 2, 3].reduce((s, k) => s + parseInt(h.slice(1 + k * 2, 3 + k * 2), 16) * 2 ** (8 * k), 0);
  // (a colour keeps the number it had: baked again, only the sheets of what was painted anew are other files; a new colour takes the number of one that is gone)
  const last = path.join(to, `${hero}.json`), inked = fs.existsSync(last) ? ((JSON.parse(fs.readFileSync(last, 'utf8')) as { inks?: string[] }).inks ?? []).slice(1) : [];
  if (inked.length) { const here = new Set(cols.map(hex)), left = cols.filter((c) => !inked.includes(hex(c))); cols = [...inked.map((h) => (here.has(h) ? unhex(h) : (left.shift() ?? unhex(h)))), ...left]; }
  cols.forEach((c, i) => num.set(c, i + 1));
  // (a shelf after the other, the tallest first on each: the rows are as high as what stands in them; what is held always first, the menus' last; the same shelves in the same order for each of a hero's weapons, so
  // that tools/pack_pictures.py lays the sheets of one name together)
  const MOST = 4096, sheets: { d: Uint8Array; w: number; h: number; on: string }[] = [], frames: number[] = new Array(all.length * 7).fill(0), rank = (s: string): number => (s.startsWith('hot') ? 0 : s === 'menu' ? 2 : 1);
  const shelves = new Map<string, number[]>();
  for (const i of order) { const s = shelves.get(on[i]); if (s) s.push(i); else shelves.set(on[i], [i]); }
  for (const [name, its] of [...shelves].sort((a, b) => rank(a[0]) - rank(b[0]))) {
    const W = rank(name) === 1 ? 1024 : 2048, rows: { i: number; x: number; y: number }[][] = [[]], high: number[] = [0];
    let x = 0, y = 0, row = 0;
    for (const i of its.sort((a, b) => all[b].h - all[a].h || all[b].w - all[a].w)) {
      const c = all[i];
      if (x + c.w + 1 > W) { x = 0; y += row + 1; row = 0; }
      if (y + c.h + 1 > MOST) { rows.push([]); high.push(0); x = y = row = 0; }
      rows[rows.length - 1].push({ i, x, y });
      x += c.w + 1; row = Math.max(row, c.h); high[high.length - 1] = Math.max(high[high.length - 1], y + c.h);
    }
    rows.forEach((its2, k) => {
      const h = (high[k] + 3) & ~3, d = new Uint8Array(W * h);
      for (const { i, x: X, y: Y } of its2) {
        const c = all[i], u = new Uint32Array(c.d.buffer, c.d.byteOffset, c.w * c.h);
        for (let q = 0; q < c.h; q++) for (let p = 0; p < c.w; p++) d[(Y + q) * W + X + p] = num.get(u[q * c.w + p]) ?? 0;
        frames.splice(i * 7, 7, sheets.length, X, Y, c.w, c.h, c.ax, c.ay);
      }
      sheets.push({ d, w: W, h, on: name });
    });
  }
  fs.mkdirSync(to, { recursive: true });
  for (const f of fs.readdirSync(to)) if (/^.*-\d+\.png$/.test(f) && f.startsWith(`${hero}-`) && Number(f.slice(hero.length + 1, -4)) >= sheets.length) for (const g of [f, `${f}.import`]) fs.rmSync(path.join(to, g), { force: true });
  let bytes = 0;
  sheets.forEach((s, i) => { const png = greyPng(s.w, s.h, s.d); bytes += png.length; fs.writeFileSync(path.join(to, `${hero}-${i}.png`), png); });
  const light = (c: number): number => (c & 255) * 3 + ((c >>> 8) & 255) * 6 + ((c >>> 16) & 255);
  const lists = Object.fromEntries(names.map((n) => {
    const { n: many, fps, hit, stride, blow, room, path: way } = H.lists[n], places = way ? Array.from({ length: (way.at[1] - way.at[0] + 1) * 8 + 1 }, (_, k) => way.of(way.at[0] - 1 + k / 8)).flatMap((q) => [...q.root, ...q.tip, ...q.mid]) : [], rooms = room ? Array.from({ length: many }, (_, i) => room(i)) : [], keys = [...new Set(rooms.flatMap((r) => Object.keys(r)))];
    return [n, { n: many, fps: fps ?? 30, ...(hit === undefined ? {} : { hit }), ...(stride === undefined ? {} : { stride }), ...(blow ? { blow } : {}), at: at[n], ...(over[n] ? { over: over[n] } : {}), ...(eyes[n] ? { eyes: eyes[n] } : {}), ...(way ? { path: { sub: 8, at: way.at, p: places.map(round) } } : {}), ...(keys.length ? { room: Object.fromEntries(keys.map((k) => [k, rooms.map((r) => round(r[k]))])) } : {}) }];
  }));
  const json = JSON.stringify({ hero: H.hero, tall: H.tall, ...(H.reach ? { reach: H.reach } : {}), sheets: sheets.map((_, i) => `${hero}-${i}.png`), hot: sheets.flatMap((s, i) => (rank(s.on) === 0 ? [i] : [])), menu: sheets.flatMap((s, i) => (rank(s.on) === 2 ? [i] : [])), ...(names.some((n) => H.lists[n].apart) ? { apart: sheets.flatMap((s, i) => (/^(hot )?apart /.test(s.on) ? [i] : [])) } : {}), inks: ['#00000000', ...cols.map(hex)], ...(shine.size ? { over_inks: [...shine].sort((a, b) => light(b) - light(a)).map((c) => num.get(c) ?? 0) } : {}), frames, lists, ...(H.cloth ? { cloth: H.cloth } : {}), ...(H.more ? { more: H.more } : {}) });
  fs.writeFileSync(path.join(to, `${hero}.json`), json);
  const dots = (which: (s: { on: string; w: number; h: number }) => boolean): string => (sheets.filter(which).reduce((a, s) => a + s.w * s.h, 0) / 1048576).toFixed(1), widest = Math.max(...sheets.filter((s) => rank(s.on) === 1).map((s) => s.w * s.h)) / 1048576;
  console.log(`${hero}: ${names.map((n) => `${n} ${H.lists[n].n}`).join(', ')}; painted now ${todo.length ? todo.join(', ') : 'nothing'}`);
  const near = Math.min(...all.map((c) => c.free ?? Infinity));
  if (Number.isFinite(near)) console.log(near < 2 ? 'SOMETHING IS CUT OFF BY ITS CANVAS (told above)' : `nothing is cut off by its canvas: the nearest any picture comes to the edge of it is ${near} dots`);
  console.log(`${all.length} pictures on ${sheets.length} sheets, ${cols.length} colours, ${dots(() => true)} MB in all: ${dots((s) => rank(s.on) === 0)} held while he is worn, ${dots((s) => s.on === 'menu')} the menus', the rest a move and a side at a time, ${Number.isFinite(widest) ? widest.toFixed(2) : 0} at most; ${(bytes / 1048576).toFixed(2)} MB on the disk, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
if (isMainThread && process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
