// THE ASSASSIN BAKED FOR THE GAME, ONE BYTE A DOT: every list of src/art/heroes6/assassin_moves.ts from his eight true sides, what he throws, what he leaves
// on them, and his pair for the bag.
//   godot/assets/heroes/assassin_anew-<n>.png    grey, 8 bits: each dot the NUMBER of its colour (0: nothing there)
//   godot/assets/heroes/assassin_anew-colours.png   256 across: the colours; one ROW for each pair of daggers and each count of marks: row = arms * 9 + marks
//   godot/assets/heroes/assassin_anew.json       `lists`: each with its pictures (by side, then by picture: the number of a frame), how many a second, where a
//                                                loop begins, when the blow lands; `frames`: [sheet, x, y, w, h, ax, ay] (ax, ay: the floor point under him)
//   npx tsx tools/heroes6_assassin_bake.ts paint <side 0-7> <dir>     one side (half a minute; four at once)
//   npx tsx tools/heroes6_assassin_bake.ts join <dir>                 laid together, read back, and held to what was painted
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync, inflateSync } from 'node:zlib';
import { Px } from '../src/engine/px';
import { ARMS, AS_CANVAS, AS_SIDES, AS_SPIN, LONE, PAIR, TOLD, paintAssassin, paintDagger, paintPair, smiled, toldOf } from '../src/art/heroes6/assassin';
import type { RGB } from '../src/art/anew_solid';
import { MARK, PAID, paintMarks, paintPaid } from '../src/art/heroes6/assassin_fx';
import { MOVES, frameOf } from '../src/art/heroes6/assassin_moves';
import { heading } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { stage } from '../src/art/skin';
import { turnedStage } from '../src/art/warrior_up';

const OUT = 'godot/assets/heroes', NAME = 'assassin_anew', SHEET = 2048;
interface Pic { list: string; row: number; i: number; w: number; h: number; ax: number; ay: number; at: number; point?: number[] }
const dirs = 32;
/** A picture cut to what is on it, its dots as whole numbers. */
function cut(px: Px, ax: number, ay: number): { w: number; h: number; ax: number; ay: number; d: Uint32Array } {
  const u = new Uint32Array(px.d.buffer, px.d.byteOffset, px.w * px.h);
  let x0 = px.w, y0 = px.h, x1 = -1, y1 = -1;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) return { w: 1, h: 1, ax: 0, ay: 0, d: new Uint32Array(1) };
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = (y + y0) * px.w + x + x0; d[y * w + x] = px.d[k * 4 + 3] ? u[k] : 0; }
  return { w, h, ax: ax - x0, ay: ay - y0, d };
}
const [what, a, b] = process.argv.slice(2);
if (what === 'paint') {
  const v = Number(a), side = AS_SIDES[v], pics: Pic[] = [], raw: Uint32Array[] = [], t0 = Date.now();
  let at = 0;
  const put = (list: string, row: number, i: number, px: Px, ax: number, ay: number, point?: number[]): void => {
    const c = cut(px, ax, ay);
    pics.push({ list, row, i, w: c.w, h: c.h, ax: c.ax, ay: c.ay, at, ...(point ? { point } : {}) });
    raw.push(c.d);
    at += c.d.length;
  };
  const st = turnedStage(stage('front', AS_CANVAS.ax, AS_CANVAS.ay, AS_CANVAS), AS_SPIN[side]);
  for (const [name, m] of Object.entries(MOVES)) for (let i = 0; i < m.frames; i++) {
    const { s, q, around } = frameOf(m, i), f = paintAssassin(s, q, side, around);
    const root = (h: V3, az: number, el: number): V3 => { const g = heading(az, el); return [h[0] + g[0] * 3, h[1] + g[1] * 3, h[2] + g[2] * 3]; };
    const pt = [f.point.r, f.point.l, root(s.handR, q.wAz, q.wEl), root(s.handL, q.pAz, q.pEl)].flatMap((p) => { const [x, y] = st.at(p); return [Math.round(x - AS_CANVAS.ax), Math.round(y - AS_CANVAS.ay)]; });
    put(name, v, i, f.px, AS_CANVAS.ax, AS_CANVAS.ay, pt);
  }
  if (v === 0) {
    // (what he throws: the way it flies over the floor, a thirty-second of a round each, the first along the floor's x, on toward its y)
    for (let i = 0; i < dirs; i++) {
      const w = (i / dirs) * Math.PI * 2;
      put('dagger', 0, i, paintDagger([Math.cos(w), Math.sin(w), 0]), LONE.ax, LONE.ay);
      put('dagger_stuck', 0, i, paintDagger([Math.cos(w), Math.sin(w), -0.14], 0.45), LONE.ax, LONE.ay);
    }
    for (let i = 0; i < 8; i++) put('marks', 0, i, paintMarks(i + 1), MARK.ax, MARK.ay);
    for (let i = 0; i < PAID.frames; i++) { put('paid_behind', 0, i, paintPaid(i, false), PAID.ax, PAID.ay); put('paid_before', 0, i, paintPaid(i, true), PAID.ax, PAID.ay); }
    put('pair', 0, 0, paintPair(), PAIR.ax, PAIR.h / 2);
  }
  mkdirSync(b, { recursive: true });
  const all = new Uint32Array(at);
  pics.forEach((p, k) => all.set(raw[k], p.at));
  writeFileSync(`${b}/${v}.json`, JSON.stringify(pics));
  writeFileSync(`${b}/${v}.raw`, new Uint8Array(all.buffer));
  console.log(`${side}: ${pics.length} pictures, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
} else if (what === 'join') {
  const png = (w: number, h: number, type: 0 | 6, d: Uint8Array): Buffer => {
    const n = type === 6 ? 4 : 1, raw = Buffer.alloc((w * n + 1) * h);
    for (let y = 0; y < h; y++) raw.set(d.subarray(y * w * n, (y + 1) * w * n), y * (w * n + 1) + 1);
    const part = (t: string, data: Buffer): Buffer => { const o = Buffer.alloc(data.length + 12); o.writeUInt32BE(data.length, 0); o.write(t, 4, 'latin1'); data.copy(o, 8); o.writeUInt32BE(crc32(o.subarray(4, 8 + data.length)), 8 + data.length); return o; };
    const hd = Buffer.alloc(13);
    hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = type;
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', hd), part('IDAT', deflateSync(raw, { level: 9 })), part('IEND', Buffer.alloc(0))]);
  };
  const back = (f: string, w: number, h: number): Uint8Array => {
    const p = readFileSync(f), data: Buffer[] = [];
    for (let i = 8; i < p.length; ) { const n = p.readUInt32BE(i); if (p.toString('latin1', i + 4, i + 8) === 'IDAT') data.push(p.subarray(i + 8, i + 8 + n)); i += n + 12; }
    const r = inflateSync(Buffer.concat(data)), o = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) o.set(r.subarray(y * (w + 1) + 1, (y + 1) * (w + 1)), y * w);
    return o;
  };
  const got: (Pic & { d: Uint32Array })[] = [], count = new Map<number, number>();
  for (let v = 0; v < 8; v++) {
    const buf = readFileSync(`${a}/${v}.raw`), u = new Uint32Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length));
    for (const p of JSON.parse(readFileSync(`${a}/${v}.json`, 'utf8')) as Pic[]) got.push({ ...p, d: u.subarray(p.at, p.at + p.w * p.h) });
  }
  for (const p of got) for (const c of p.d) if (c) count.set(c, (count.get(c) ?? 0) + 1);
  // (every colour of his own and of his blades is kept. The dots that change with the count come in hundreds of ways, most of them a handful of dots: the ways
  // most seen are kept, and each of the others takes the one that looks most like it at all nine counts; how far that is off is measured)
  const bytes = (c: number): [number, number, number, number] => [c & 255, (c >>> 8) & 255, (c >>> 16) & 255, c >>> 24], tells = (c: number): boolean => c >>> 24 === TOLD;
  const by = [...count].sort((p, q) => Number(tells(p[0])) - Number(tells(q[0])) || q[1] - p[1]), keep = by.slice(0, 255).map((p) => p[0]), no = new Map(keep.map((c, i) => [c, i + 1]));
  if (tells(by[0][0]) || by.slice(255).some(([c]) => !tells(c))) throw new Error('more colours than there is room for');
  const nine = (c: number): RGB[] => { const [r, g, bl] = bytes(c); return Array.from({ length: 9 }, (_, k) => toldOf(r, g, bl, k)); }, ways = keep.filter(tells).map((c) => ({ c, n: nine(c) }));
  let lost = 0, off = 0, all = 0;
  for (const [c, n] of by) if (tells(c)) all += n * 9;
  for (const [c, n] of by.slice(255)) {
    const mine = nine(c);
    let best = ways[0], most = Infinity;
    for (const w of ways) { const e = w.n.reduce((t, q, k) => t + Math.sqrt((q[0] - mine[k][0]) ** 2 + (q[1] - mine[k][1]) ** 2 + (q[2] - mine[k][2]) ** 2), 0); if (e < most) { most = e; best = w; } }
    no.set(c, no.get(best.c) as number);
    lost += n;
    off += n * best.n.filter((q, k) => q.some((v, i) => v !== mine[k][i])).length;
  }
  // --- laid on sheets, the tallest first, the same picture once
  const frames: number[][] = [], known = new Map<string, number>(), order = got.map((_, i) => i).sort((p, q) => got[q].h - got[p].h || got[q].w - got[p].w), of = new Array<number>(got.length);
  const sheets: Uint8Array[] = [new Uint8Array(SHEET * SHEET)], tall: number[] = [];
  let x = 0, y = 0, row = 0;
  for (const i of order) {
    const p = got[i], d = Uint8Array.from(p.d, (c) => (c ? (no.get(c) as number) : 0)), key = `${p.w}x${p.h}:${p.ax},${p.ay}:${Buffer.from(d).toString('latin1')}`, same = known.get(key);
    if (same !== undefined) { of[i] = same; continue; }
    if (x + p.w > SHEET) { x = 0; y += row; row = 0; }
    if (y + p.h > SHEET) { tall.push(y + row); sheets.push(new Uint8Array(SHEET * SHEET)); x = y = row = 0; }
    const s = sheets[sheets.length - 1];
    for (let r = 0; r < p.h; r++) s.set(d.subarray(r * p.w, (r + 1) * p.w), (y + r) * SHEET + x);
    known.set(key, (of[i] = frames.length));
    frames.push([sheets.length - 1, x, y, p.w, p.h, p.ax, p.ay]);
    x += p.w;
    row = Math.max(row, p.h);
  }
  tall.push(y + row);
  for (const f of readdirSync(OUT)) if (f.startsWith(`${NAME}-`) && f.endsWith('.png')) unlinkSync(`${OUT}/${f}`);
  let disk = 0, held = 0;
  const files = sheets.map((s, n) => {
    const f = `${NAME}-${n}.png`, p = png(SHEET, tall[n], 0, s);
    writeFileSync(`${OUT}/${f}`, p);
    disk += p.length;
    held += SHEET * tall[n];
    return f;
  });
  // --- the colours, a row for each pair of daggers and count of marks
  const rows = ARMS.length * 9, pal = new Uint8Array(256 * rows * 4);
  for (let r = 0; r < rows; r++) keep.forEach((c, i) => {
    const one = new Px(1, 1);
    one.d.set(bytes(c));
    pal.set(smiled(one, r % 9, Math.floor(r / 9)).d, (r * 256 + i + 1) * 4);
  });
  const cp = png(256, rows, 6, pal);
  writeFileSync(`${OUT}/${NAME}-colours.png`, cp);
  disk += cp.length;
  held += pal.length;
  // --- the lists
  const lists: Record<string, Record<string, unknown>> = {};
  got.forEach((p, i) => {
    const m = MOVES[p.list];
    const l = (lists[p.list] ??= m ? { n: m.frames, fps: m.fps, seconds: Math.round((m.frames / m.fps) * 1000) / 1000, sides: 8, loop: p.list === 'big_3' ? 12 : m.loop ? 0 : -1, ...(m.hit !== undefined ? { hit: m.hit, hit_seconds: Math.round((m.hit / m.fps) * 1000) / 1000 } : {}), frames: [], points: [], roots: [] } : { n: 0, sides: 1, frames: [] });
    const fr = l.frames as number[][];
    (fr[p.row] ??= [])[p.i] = of[i];
    if (p.point) ((l.points as number[][][])[p.row] ??= [])[p.i] = p.point.slice(0, 4);
    if (p.point) ((l.roots as number[][][])[p.row] ??= [])[p.i] = p.point.slice(4);
    if (!m) l.n = Math.max(l.n as number, p.i + 1);
  });
  Object.assign(lists.dagger, { note: 'picture i: flying i/32 of a round from the floor\'s x toward its y' });
  for (const l of [lists.paid_behind, lists.paid_before]) Object.assign(l, { fps: 30 });
  const file = { what: 'the Assassin, one byte a dot: tools/heroes6_assassin_bake.ts', density: 2, sides: AS_SIDES, arms: ARMS.map((k) => k.name), marks: 8, colours: `${NAME}-colours.png`, sheets: files, card: { list: 'big_1', side: 1 }, bag: { list: 'stand', side: 0 }, lists, frames };
  writeFileSync(`${OUT}/${NAME}.json`, JSON.stringify(file));
  disk += JSON.stringify(file).length;
  // --- READ BACK: every place's picture as it was painted
  let wrong = 0;
  const read = files.map((f, n) => back(`${OUT}/${f}`, SHEET, tall[n]));
  got.forEach((p, i) => { const [s, X, Y] = frames[of[i]]; for (let r = 0; r < p.h; r++) for (let c = 0; c < p.w; c++) { const v = p.d[r * p.w + c]; if (read[s][(Y + r) * SHEET + X + c] !== (v ? no.get(v) : 0)) wrong++; } });
  if (wrong || !existsSync(`${OUT}/${NAME}.json`)) throw new Error(`${wrong} dots are not as painted`);
  console.log(`ASSASSIN BAKED: ${got.length} places, ${frames.length} pictures, ${files.length} sheets, ${count.size - by.slice(255).length} colours of ${count.size} (of the dots that change with the count ${((100 * off) / all).toFixed(1)} in a hundred show a tone beside their own), ${(disk / 1e6).toFixed(2)} MB on disk, ${(held / 1048576).toFixed(1)} MB held; read back, 0 dots wrong`);
  for (const [n, l] of Object.entries(lists)) console.log([n, l.n, l.fps ?? '', l.seconds ?? '', l.loop ?? '', l.hit ?? '', l.hit_seconds ?? ''].join(' | '));
}
