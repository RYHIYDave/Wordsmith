// THE ASSASSIN BAKED FOR THE GAME, ONE BYTE A DOT, laid out as every new hero's (godot/scripts/baked_hero.gd and heroes/six_art.gd read it; docs LOADER.md of
// the heroes' seats): every list of src/art/heroes6/assassin_moves.ts from his eight true sides, and what he throws and leaves on them.
//   godot/assets/heroes/assassin_anew.json            sheets, frames, parts, names, keys, packs, inks, lists (by name), worn, looks, things
//   ..._anew-<n>.png                                  what he always holds;  ..._anew-<list>-<side>.png   what is seldom seen, taken in when it is wanted
//   ..._anew-things.png                               the daggers in flight and stuck, the marks, the eight slashes, his pairs for the bag, he for the bag
//   `worn.inks[0 to 8]` and `looks.<daggers>.inks`    his count and his daggers are COLOURS at places of the list, no pictures
//   npx tsx tools/heroes6_assassin_bake.ts paint <side 0-7> <dir>     one side (45 seconds; four at once)
//   npx tsx tools/heroes6_assassin_bake.ts join <dir>                 laid together, read back, and held to what was painted
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync, inflateSync } from 'node:zlib';
import type { RGB } from '../src/art/anew_solid';
import { ARMS, AS_CANVAS, AS_SPIN, LONE, PAIR, TOLD, armOf, paintAssassin, paintDagger, paintPair, smiled, toldOf } from '../src/art/heroes6/assassin';
import type { AsSide } from '../src/art/heroes6/assassin';
import { MARK, PAID, paintMarks, paintPaid } from '../src/art/heroes6/assassin_fx';
import { MOVES, frameOf, posed } from '../src/art/heroes6/assassin_moves';
import type { AsMove } from '../src/art/heroes6/assassin_moves';
import { heading } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { stage } from '../src/art/skin';
import { turnedStage } from '../src/art/warrior_up';
import { Px } from '../src/engine/px';

const DIR = 'godot/assets/heroes/', G = 'assassin_anew';
/** The bake's own order of the eight sides (art/sides.ts EIGHT_ORDER), every hero's. */
const SIDES: AsSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
/** A list by the game's name for it: which move, where a held one goes round (pictures), which hand strikes, whether it lies in packs of its own; `path`: from which
 * picture to which the blade's way is told. */
interface L { mv: string; loop?: number; left?: boolean; pack?: boolean; hit?: number; stride?: number; path?: readonly [number, number] }
const PACE = 4.6;
const LISTS: Record<string, L> = {
  stand: { mv: 'stand', loop: 0 }, stand2: { mv: 'stand_toss', pack: true }, stand3: { mv: 'stand_look', pack: true },
  run: { mv: 'run', loop: 0, stride: (PACE * 16) / 30 }, town_stand: { mv: 'town_stand', loop: 0, pack: true }, town_walk: { mv: 'town_walk', loop: 0, pack: true, stride: (PACE * 18) / 30 },
  tap1: { mv: 'tap1', path: [2.8, 5] }, tap2: { mv: 'tap2', left: true, path: [2.8, 6] }, tap3: { mv: 'tap3', path: [4.8, 7] },
  // (his last picture is empty: he is gone, and the blow is the game's when he is behind them)
  hold: { mv: 'hold', hit: 6 }, hold_end: { mv: 'hold_end', path: [2.8, 5] },
  roll: { mv: 'roll' }, big_in: { mv: 'big_in' }, big_1: { mv: 'big_1', loop: 0 }, big_2: { mv: 'big_2' }, big_3: { mv: 'big_3', loop: 12 },
  big_go: { mv: 'big_go_3' }, big_end: { mv: 'big_end' }, struck_f: { mv: 'struck_f' }, struck_b: { mv: 'struck_b' }, fall: { mv: 'fall', pack: true },
  big_go_1: { mv: 'big_go_1' }, big_go_2: { mv: 'big_go_2' },
};
const NAMES = Object.keys(LISTS);
interface Pic { w: number; h: number; ax: number; ay: number; at: number }
interface Painted { list: string; pics: Pic[]; ends: Record<'tip' | 'tip2' | 'root' | 'root2', number[][]>; path?: number[][] }
const r1 = (v: number): number => Math.round(v * 10) / 10;
const [what, a, b] = process.argv.slice(2);
/** A picture cut to what is on it, its dots as whole numbers. */
function cut(px: Px, ax: number, ay: number): { w: number; h: number; ax: number; ay: number; d: Uint32Array } {
  const u = new Uint32Array(px.d.buffer, px.d.byteOffset, px.w * px.h);
  let x0 = px.w, y0 = px.h, x1 = -1, y1 = -1;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) return { w: 2, h: 2, ax: 0, ay: 0, d: new Uint32Array(4) };
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = (y + y0) * px.w + x + x0; d[y * w + x] = px.d[k * 4 + 3] ? u[k] : 0; }
  return { w, h, ax: ax - x0, ay: ay - y0, d };
}
if (what === 'paint') {
  const v = Number(a), side = SIDES[v], raw: Uint32Array[] = [], t0 = Date.now(), st = turnedStage(stage('front', 0, 0, AS_CANVAS), AS_SPIN[side]);
  let at = 0;
  const on = (p: V3): number[] => { const [x, y] = st.at(p); return [r1(x / 2), r1(y / 2)]; };
  /** The two blades' ends at a moment: right point, left point, right root, left root (where a hand is empty, the hand). */
  const ends = (m: AsMove, f: number): number[][] => {
    const { s, q } = posed(m, f / m.fps), e = frameOf(m, Math.min(m.frames - 1, Math.max(0, Math.round(f)))).around.empty, g = [heading(q.wAz, q.wEl), heading(q.pAz, q.pEl)], h = [s.handR, s.handL], to = (i: number, k: number): number[] => on([0, 1, 2].map((c) => h[i][c] + (e?.[1 - i] ? 0 : g[i][c] * k)) as unknown as V3);
    return [to(0, 20.5), to(1, 20.5), to(0, 3), to(1, 3)];
  };
  const all: Painted[] = NAMES.map((name) => {
    const l = LISTS[name], m = MOVES[l.mv], o: Painted = { list: name, pics: [], ends: { tip: [], tip2: [], root: [], root2: [] } }, [T, T2, R, R2] = l.left ? [1, 0, 3, 2] : [0, 1, 2, 3];
    for (let i = 0; i < m.frames; i++) {
      const { s, q, around } = frameOf(m, i), c = cut(paintAssassin(s, q, side, around).px, AS_CANVAS.ax, AS_CANVAS.ay), e = ends(m, i);
      o.pics.push({ w: c.w, h: c.h, ax: c.ax, ay: c.ay, at });
      raw.push(c.d);
      at += c.d.length;
      o.ends.tip.push(e[T]); o.ends.tip2.push(e[T2]); o.ends.root.push(e[R]); o.ends.root2.push(e[R2]);
    }
    if (l.path) { o.path = []; for (let f = l.path[0]; f <= l.path[1] + 1e-6; f += 0.125) { const e = ends(m, f); o.path.push([...e[R], ...e[T], ...(name === 'tap3' ? [...e[R2], ...e[T2]] : [])]); } }
    return o;
  });
  mkdirSync(b, { recursive: true });
  const d = new Uint32Array(at);
  let k = 0;
  for (const u of raw) { d.set(u, k); k += u.length; }
  writeFileSync(`${b}/${v}.json`, JSON.stringify(all));
  writeFileSync(`${b}/${v}.raw`, new Uint8Array(d.buffer));
  console.log(`${side}: ${raw.length} pictures, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
} else if (what === 'join') {
  type Own = Pic & { d: Uint32Array; own: string };
  const png = (w: number, h: number, type: 0 | 6, d: Uint8Array): Buffer => {
    const n = type === 6 ? 4 : 1, raw = Buffer.alloc((w * n + 1) * h);
    for (let y = 0; y < h; y++) raw.set(d.subarray(y * w * n, (y + 1) * w * n), y * (w * n + 1) + 1);
    const part = (t: string, data: Buffer): Buffer => { const o = Buffer.alloc(data.length + 12); o.writeUInt32BE(data.length, 0); o.write(t, 4, 'latin1'); data.copy(o, 8); o.writeUInt32BE(crc32(o.subarray(4, 8 + data.length)), 8 + data.length); return o; };
    const hd = Buffer.alloc(13);
    hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = type;
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', hd), part('IDAT', deflateSync(raw, { level: 9 })), part('IEND', Buffer.alloc(0))]);
  };
  const back = (f: string): { w: number; d: Uint8Array } => {
    const p = readFileSync(f), w = p.readUInt32BE(16), h = p.readUInt32BE(20), data: Buffer[] = [];
    for (let i = 8; i < p.length; ) { const n = p.readUInt32BE(i); if (p.toString('latin1', i + 4, i + 8) === 'IDAT') data.push(p.subarray(i + 8, i + 8 + n)); i += n + 12; }
    const r = inflateSync(Buffer.concat(data)), o = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) o.set(r.subarray(y * (w + 1) + 1, (y + 1) * (w + 1)), y * w);
    return { w, d: o };
  };
  const sides = SIDES.map((_, v) => {
    const f = readFileSync(`${a}/${v}.raw`), u = new Uint32Array(f.buffer.slice(f.byteOffset, f.byteOffset + f.length));
    return (JSON.parse(readFileSync(`${a}/${v}.json`, 'utf8')) as Painted[]).map((p) => ({ ...p, pics: p.pics.map((q): Own => { const d = u.subarray(q.at, q.at + q.w * q.h); return { ...q, d, own: `${q.w}x${q.h}:${q.ax},${q.ay}:${Buffer.from(d.buffer, d.byteOffset, d.byteLength).toString('latin1')}` }; }) }));
  });
  // --- THE COLOURS. Every colour of his own and of his blades is kept. The dots that change with the count come in hundreds of ways, most of them a handful of
  // dots: the ways most seen are kept, and each of the others takes the one that looks most like it at all nine counts; how far that is off is measured.
  const count = new Map<number, number>(), bytes = (c: number): [number, number, number, number] => [c & 255, (c >>> 8) & 255, (c >>> 16) & 255, c >>> 24], tells = (c: number): boolean => c >>> 24 === TOLD;
  for (const s of sides) for (const p of s) for (const q of p.pics) for (const c of q.d) if (c) count.set(c, (count.get(c) ?? 0) + 1);
  const by = [...count].sort((p, q) => Number(tells(p[0])) - Number(tells(q[0])) || q[1] - p[1]), keep = by.slice(0, 255).map((p) => p[0]), no = new Map(keep.map((c, i) => [c, i + 1]));
  if (by.slice(255).some(([c]) => !tells(c))) throw new Error('more colours than there is room for');
  const nine = (c: number): RGB[] => { const [r, g, bl] = bytes(c); return Array.from({ length: 9 }, (_, k) => toldOf(r, g, bl, k)); }, ways = keep.filter(tells).map((c) => ({ c, n: nine(c) }));
  let off = 0, all = 0;
  for (const [c, n] of by) if (tells(c)) all += n * 9;
  for (const [c, n] of by.slice(255)) {
    const mine = nine(c);
    let best = ways[0], most = Infinity;
    for (const w of ways) { const e = w.n.reduce((t, q, k) => t + Math.hypot(q[0] - mine[k][0], q[1] - mine[k][1], q[2] - mine[k][2]), 0); if (e < most) { most = e; best = w; } }
    no.set(c, no.get(best.c) as number);
    off += n * best.n.filter((q, k) => q.some((v, i) => v !== mine[k][i])).length;
  }
  const hex = (c: readonly number[], al = 255): string => '#' + [...c.slice(0, 3), ...(al < 255 ? [al] : [])].map((v) => v.toString(16).padStart(2, '0')).join('');
  const inks = ['#00000000'], worn: Record<string, string>[] = Array.from({ length: 9 }, () => ({})), looks: Record<string, { what: string; inks: Record<string, string> }> = Object.fromEntries(ARMS.map((k) => [k.name.replace(' ', '_'), { what: `${k.name} daggers`, inks: {} }]));
  keep.forEach((c, i) => {
    const [r, g, bl, al] = bytes(c), w = armOf(r, g, bl);
    if (tells(c)) { nine(c).forEach((q, k) => { worn[k][i + 1] = hex(q); }); inks.push(hex(nine(c)[0])); }
    else if (w) { ARMS.forEach((k) => { looks[k.name.replace(' ', '_')].inks[i + 1] = hex(k[w.hilt ? 'hilt' : 'blade'][w.tone]); }); inks.push(hex(ARMS[0][w.hilt ? 'hilt' : 'blade'][w.tone])); }
    else inks.push(hex([r, g, bl], al));
  });
  // --- THE SHEETS: what he always holds, and a pack for each side of what is seldom seen
  for (const f of readdirSync(DIR)) if ((f.startsWith(`${G}-`) || f === `${G}.json`) && !f.endsWith('.import')) rmSync(DIR + f);
  const parts: object[] = [], partAt = new Map<string, number>();
  let disk = 0, packed = 0, largest = 0;
  const partOf = (q: Pic): number => {
    const ax = q.ax / 2, ay = q.ay / 2, p = { w: q.w / 2, h: q.h / 2, ax, ay, density: 2, aura: { x: ax, y: ay - 15, r: 23, color: '#28dcf0', a: 0.2 } }, k = JSON.stringify(p);
    if (!partAt.has(k)) partAt.set(k, parts.push(p) - 1);
    return partAt.get(k) as number;
  };
  const lay = (pics: Own[], wide: number, name: (n: number) => string): { at: number[][]; sheets: string[]; bytes: number } => {
    const order = pics.map((_, i) => i).sort((p, q) => pics[q].h - pics[p].h || pics[q].w - pics[p].w || p - q), at: number[][] = [], sheets: string[] = [];
    let d = new Uint8Array(wide * 2048), x = 0, y = 0, row = 0, held = 0;
    const close = (): void => { const f = name(sheets.length), o = png(wide, y + row, 0, d.subarray(0, wide * (y + row))); writeFileSync(DIR + f, o); disk += o.length; held += wide * (y + row); sheets.push(f); d = new Uint8Array(wide * 2048); x = y = row = 0; };
    for (const i of order) {
      const q = pics[i];
      if (x + q.w > wide) { x = 0; y += row; row = 0; }
      if (y + q.h > 2048) close();
      for (let j = 0; j < q.h; j++) for (let k = 0; k < q.w; k++) { const c = q.d[j * q.w + k]; if (c) d[(y + j) * wide + x + k] = no.get(c) as number; }
      at[i] = [sheets.length, x, y, q.w, q.h, partOf(q)];
      x += q.w; row = Math.max(row, q.h);
    }
    close();
    return { at, sheets, bytes: held };
  };
  const once = (pics: Own[]): { list: Own[]; of: number[] } => { const seen = new Map<string, number>(), list: Own[] = [], of = pics.map((q) => { let i = seen.get(q.own); if (i === undefined) seen.set(q.own, (i = list.push(q) - 1)); return i; }); return { list, of }; };
  const CARD = NAMES.length, mine: Own[] = [], where: [number, number, number][] = [], at: number[] = [], packs: Record<string, unknown>[] = [], lists: Record<string, Record<string, unknown>> = {};
  sides.forEach((s, v) => s.forEach((p, l) => {
    const li = LISTS[p.list], m = MOVES[li.mv], hit = li.hit ?? m.hit, sec = (n: number): number => Math.round((n / m.fps) * 1e4) / 1e4;
    const o = (lists[p.list] ??= { at: l, n: m.frames, fps: m.fps, secs: sec(m.frames), hit: hit === undefined ? null : sec(hit), loop: li.loop === undefined ? null : sec(li.loop), ...(li.stride ? { stride: Math.round(li.stride * 1000) / 1000 } : {}), tip: [], tip2: [], root: [], root2: [], ...(li.path ? { path: { from: Math.round((li.path[0] / 30) * 1e5) / 1e5, step: 1 / 240, at: [] } } : {}) });
    for (const k of ['tip', 'tip2', 'root', 'root2'] as const) (o[k] as unknown[]).push(p.ends[k]);
    if (p.path) (o.path as { at: unknown[] }).at.push(p.path);
    if (!li.pack) { p.pics.forEach((q, i) => { where.push([v, l, i]); mine.push(q); }); return; }
    const { list, of } = once(p.pics), g = lay(list, 1024, () => `${G}-${p.list}-${v}.png`);
    if (g.sheets.length > 1) throw new Error(`${p.list}: a pack of more than one sheet`);
    packed += g.bytes; largest = Math.max(largest, g.bytes);
    packs.push({ name: `${p.list}:${v}`, sheet: g.sheets[0], frames: g.at.map((q) => q.slice(1)), at: of.flatMap((i, f) => [0, v, l, f, i]) });
  }));
  const held = once(mine), h = lay(held.list, 2048, (n) => `${G}-${n}.png`);
  where.forEach((w, i) => at.push(...w, held.of[i]));
  // --- HIS CARD: three in the air, seen from straight before him, over his stance and his run
  const lens = SIDES.map(() => [...NAMES.map((n) => MOVES[LISTS[n].mv].frames), 0]), cardLens = SIDES.map(() => NAMES.map((n) => (n === 'stand' || n === 'run' ? MOVES[LISTS[n].mv].frames : 0)).concat(0)), cardAt: number[] = [], one = NAMES.indexOf('big_1'), n1 = MOVES.big_1.frames;
  cardLens[0][CARD] = n1;
  where.forEach(([v, l, i], k) => {
    if (NAMES[l] === 'stand' || NAMES[l] === 'run') cardAt.push(v, l, i, held.of[k]);
    if (l === one && SIDES[v] === 'toward') cardAt.push(0, CARD, i, held.of[k]);
  });
  lists.card = { at: CARD, n: n1, fps: 15, secs: n1 / 15, hit: null, loop: 0 };
  // --- HIS THINGS, in their own colours
  const T = new Px(1024, 1024), things: Record<string, unknown> = {};
  let tx = 0, ty = 0, tr = 0;
  /** Its place on the sheet, and its middle in it: [x, y, w, h, middle x, middle y]. */
  const put = (px: Px, ax: number, ay: number): number[] => {
    const c = cut(px, ax, ay), u = new Uint8Array(c.d.buffer);
    if (tx + c.w > T.w) { tx = 0; ty += tr; tr = 0; }
    for (let y = 0; y < c.h; y++) T.d.set(u.subarray(y * c.w * 4, (y + 1) * c.w * 4), ((ty + y) * T.w + tx) * 4);
    const o = [tx, ty, c.w, c.h, c.ax, c.ay];
    tx += c.w; tr = Math.max(tr, c.h);
    return o;
  };
  const each = <X>(f: (arm: number) => X): Record<string, X> => Object.fromEntries(ARMS.map((k, i) => [k.name.replace(' ', '_'), f(i)])), round = (f: (w: V3) => Px, z: number): Record<string, number[][]> => each((arm) => Array.from({ length: 32 }, (_, i) => { const w = (i / 32) * Math.PI * 2; return put(smiled(f([Math.cos(w), Math.sin(w), z]), 0, arm), LONE.ax, LONE.ay); }));
  things.paid_behind = { what: 'the eight cuts paid, those behind both of them; its middle on the middle of the struck', fps: 30, at: Array.from({ length: PAID.frames }, (_, i) => put(paintPaid(i, false), PAID.ax, PAID.ay)) };
  things.paid_before = { what: 'those before both of them', fps: 30, at: Array.from({ length: PAID.frames }, (_, i) => put(paintPaid(i, true), PAID.ax, PAID.ay)) };
  things.weapons = each((arm) => put(smiled(paintPair(), 0, arm), PAIR.ax, PAIR.h / 2));
  { const q = sides[0][0].pics[0], F = new Px(q.w, q.h); new Uint32Array(F.d.buffer).set(q.d); things.figure = { what: 'he stands, for the bag', at: put(smiled(F, 0, 0), q.ax, q.ay) }; }
  things.dagger = { what: 'in flight: picture i flies i/32 of a round over the floor, from its x toward its y', at: round((w) => paintDagger(w), 0) };
  things.stuck = { what: 'in somebody: the same way, half of the blade gone into him', at: round((w) => paintDagger(w, 0.45), -0.14) };
  things.marks = { what: 'one to eight cuts on somebody; its middle on his breast', at: Array.from({ length: 8 }, (_, i) => put(paintMarks(i + 1), MARK.ax, MARK.ay)) };
  const tp = png(T.w, ty + tr, 6, new Uint8Array(T.d.buffer, 0, T.w * (ty + tr) * 4));
  writeFileSync(`${DIR}${G}-things.png`, tp); disk += tp.length;
  const key = { cls: 'assassin', vet: false };
  const doc = { mark: 'anew', group: G, sheets: h.sheets, frames: h.at, parts, inks, names: Object.fromEntries([...NAMES, 'card'].map((n, i) => [n, i])), keys: [{ ...key, place: 'dungeon', lens, at }, { ...key, place: 'card', lens: cardLens, at: cardAt }], packs, lists, worn: { steps: 8, inks: worn }, looks, things: { sheet: `${G}-things.png`, ...things } };
  const js = JSON.stringify(doc);
  writeFileSync(`${DIR}${G}.json`, js); disk += js.length;
  // --- READ BACK AS THE GAME READS IT: every place's picture, dot by dot
  const D = JSON.parse(readFileSync(`${DIR}${G}.json`, 'utf8')) as typeof doc, sheet = new Map<string, { w: number; d: Uint8Array }>(), got = new Map<string, number[]>();
  const open = (f: string): { w: number; d: Uint8Array } => { let s = sheet.get(f); if (!s) sheet.set(f, (s = back(DIR + f))); return s; };
  const files: string[] = [];
  for (let i = 0; i < D.keys[0].at.length; i += 4) { const [v, l, i0, f] = D.keys[0].at.slice(i, i + 4), q = D.frames[f]; got.set(`${v},${l},${i0}`, [files.push(D.sheets[q[0]]) - 1, ...q.slice(1)]); }
  for (const p of D.packs as { sheet: string; frames: number[][]; at: number[] }[]) for (let i = 0; i < p.at.length; i += 5) { const [, v, l, i0, f] = p.at.slice(i, i + 5); got.set(`${v},${l},${i0}`, [files.push(p.sheet) - 1, ...p.frames[f]]); }
  let wrong = 0, places = 0;
  sides.forEach((s, v) => s.forEach((p, l) => p.pics.forEach((q, i) => {
    const g = got.get(`${v},${l},${i}`);
    places++;
    if (!g) { wrong++; return; }
    const [f, X, Y, w, hh, part] = g, S = open(files[f]), P = D.parts[part] as { ax: number; ay: number };
    if (w !== q.w || hh !== q.h || P.ax * 2 !== q.ax || P.ay * 2 !== q.ay) { wrong++; return; }
    for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const c = q.d[y * w + x]; if (S.d[(Y + y) * S.w + X + x] !== (c ? no.get(c) : 0)) wrong++; }
  })));
  if (wrong) throw new Error(`${wrong} dots or places are not as painted`);
  console.log(`ASSASSIN BAKED: ${places} places, ${held.list.length} pictures held on ${h.sheets.length} sheets, ${(h.bytes / 1048576).toFixed(1)} MB; ${packs.length} packs, ${(packed / 1048576).toFixed(1)} MB in all, the largest ${(largest / 1048576).toFixed(2)}; ${inks.length - 1} colours of ${count.size} (of the dots that change with the count ${((100 * off) / Math.max(1, all)).toFixed(1)} in a hundred show a tone beside their own); ${(disk / 1e6).toFixed(2)} MB on disk (json ${(js.length / 1e6).toFixed(2)}); read back, 0 wrong`);
}
