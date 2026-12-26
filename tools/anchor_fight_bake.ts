// THE CHAINED ONE WITH THE ANCHOR, BAKED FOR GODOT (src/art/anchor_moves.ts, src/art/anchor_held.ts):
//   npx esbuild tools/anchor_fight_bake.ts --bundle --platform=node --format=esm --outfile=<tmp>/af.mjs && node <tmp>/af.mjs && python3 tools/png_small.py godot/assets/monsters/chained_fight3*.png godot/assets/monsters/anchor_air.png
// Makes godot/assets/monsters/chained_fight3.json, its sheets, its list of colours and chained_fight3_lists.json, all as tools/chained_fight_bake.ts makes the prison's three; anchor_air.png, the anchor
// by itself as it flies, in the same colours; and godot/scripts/shore/anchor_marks.gd: where in each picture his fists are and the anchor he holds, and what is where on anchor_air.png.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { buried, colour, put, shot } from '../src/art/anchor_held';
import { BIG, MOVES, SPIN, TURNED, anFrame, marksOf, nameOf } from '../src/art/anchor_moves';
import type { AnMove } from '../src/art/anchor_moves';
import { paintCo } from '../src/art/chained_anew';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import type { V3 } from '../src/art/skeleton';
import { viewOf } from '../src/art/skin';
import type { PaintView } from '../src/art/skin';
import { clean } from './chained_anew_clean';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';
const NAME = 'chained_fight3', ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const, HANDS = 4;
/** How it is seen as it flies: [how steep its shank is, crown to ring, degrees; how many ways round]. */
const AIR: readonly (readonly [number, number])[] = [[-80, 8], [-60, 16], [-40, 16], [-20, 32], [0, 32], [20, 32], [40, 16], [60, 16], [80, 8]];
/** ... and with its arms level, as it goes round. */
const FLAT: readonly (readonly [number, number])[] = [[-30, 32], [-15, 32], [0, 32], [15, 32]];
/** ... and as it is stuck in the sand, its ring toward whoever pulls: so steep, its crown so deep (tiles). */
const BITES = { el: 34, deep: 0.62, ways: 16 };
/** ... and buried to the crown, brought down from over his head: steep, one arm under the sand, the other up. */
const BURIED = { el: 62, deep: 0.62, ways: 16 };
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
interface Meta { side: string; list: string; i: number; w: number; h: number; ax: number; ay: number; at: number; lights: unknown[] }
const big = new Set<string>();
const seen = (view: string): PaintView => { if (!big.has(view)) { big.add(view); const v = viewOf(view as PaintView); for (const r of v.rows as unknown as number[][]) for (let i = 0; i < 3; i++) r[i] *= BIG; for (const r of v.back as unknown as number[][]) for (let i = 0; i < 3; i++) r[i] /= BIG; } return view as PaintView; };
const way = (az: number, el: number): V3 => [Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)], D = Math.PI / 180;
if (arg('worker')) {
  const [part, out] = (arg('worker') as string).split('|'), metas: Meta[] = [], bufs: Buffer[] = [], marks: Record<string, number[]> = {}, air: Meta[] = [];
  let at = 0;
  const keep = (d: { w: number; h: number; d: Uint8ClampedArray }, ax: number, ay: number, m: Pick<Meta, 'side' | 'list' | 'i' | 'lights'>, into: Meta[]): void => {
    let x0 = d.w, x1 = -1, y0 = d.h, y1 = -1;
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) if (d.d[(y * d.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) Buffer.from(d.d.buffer, d.d.byteOffset + ((y0 + y) * d.w + x0) * 4, w * 4).copy(b, y * w * 4);
    into.push({ ...m, w, h, ax: ax - x0, ay: ay - y0, at }); bufs.push(b); at += b.length;
  };
  [...MOVES].sort((a, b) => b.n - a.n).forEach((m) => {
    const list = nameOf(m);
    for (let i = 0; i < m.n; i++) {
      // (each hand works two of his eight sides, so that the anchor seen one way is painted once)
      const g = anFrame(m, i);
      if (part === '0') (marks[list] ??= []).push(...marksOf(g));
      if (m.as && m.as(i) !== i) continue;
      for (const [n, side] of ORDER.entries()) {
        if (n % HANDS !== Number(part)) continue;
        const view = seen(SPIN.includes(list) ? `turn${TURNED[side] + 11.25 * i}` : EIGHT_VIEW[side]), p = paintCo(g, view), v = viewOf(view);
        clean(p.px);
        const q = g.held ? put(p, v.rows, v.back, g.held) : p, L: unknown[] = [];
        const dx = p.ax, dy = p.ay;
        if (p.eyes > 0.1) L.push({ x: Math.round((p.marks.eyeL[0] + p.marks.eyeR[0]) / 4 - dx / 2), y: Math.round((p.marks.eyeL[1] + p.marks.eyeR[1]) / 4 - dy / 2), r: Math.round(4 + 2 * Math.min(2, p.eyes)), color: '#ff4f8a', a: Math.round((0.32 + 0.24 * Math.min(2, p.eyes)) * 20) / 20 });
        keep(q.px, q.ax, q.ay, { side, list, i, lights: L }, metas);
      }
    }
  });
  const alone = (u: V3, i: number, sunk = -9, flat = false, arms?: V3): void => { const s = shot(u, 3, flat, arms), d = new Uint8ClampedArray(s.w * s.h * 4); for (let k = 0; k < s.c.length; k++) if (s.c[k] && s.z[k] > sunk) { const c = colour(s.c[k], s.e[k] ? 1 : s.e[k - 1] || s.e[k - s.w] ? 0.55 : 0); d[k * 4] = c[0]; d[k * 4 + 1] = c[1]; d[k * 4 + 2] = c[2]; d[k * 4 + 3] = 255; } keep({ w: s.w, h: s.h, d }, s.ax, s.ay, { side: '', list: 'air', i, lights: [] }, air); };
  let n = 0;
  for (const [el, ways] of AIR) for (let k = 0; k < ways; k++, n++) if (n % HANDS === Number(part)) alone(way((k / ways) * Math.PI * 2, el * D), n);
  for (const [el, ways] of FLAT) for (let k = 0; k < ways; k++, n++) if (n % HANDS === Number(part)) alone(way((k / ways) * Math.PI * 2, el * D), n, -9, true);
  const mid = 1.75 * Math.sin(BITES.el * D) - BITES.deep;
  for (let k = 0; k < BITES.ways; k++, n++) if (n % HANDS === Number(part)) alone(way((k / BITES.ways) * Math.PI * 2, BITES.el * D), n, -mid);
  const low = 1.75 * Math.sin(BURIED.el * D) - BURIED.deep;
  for (let k = 0; k < BURIED.ways; k++, n++) if (n % HANDS === Number(part)) { const u = way((k / BURIED.ways) * Math.PI * 2, BURIED.el * D); alone(u, n, -low, false, buried(u)); }
  writeFileSync(`${out}.bin`, Buffer.concat(bufs)); writeFileSync(`${out}.json`, JSON.stringify({ metas, marks, air }));
  process.exit(0);
}
const shownAt = (m: AnMove, i: number): number => { let r = i; while (m.as && m.as(r) !== r) r = m.as(r); return r; };
const t0 = performance.now(), secs = (): number => Math.round((performance.now() - t0) / 1000), tmp = arg('from') ?? mkdtempSync(path.join(tmpdir(), 'af-')); // (`from=<dir>`: laid out again from what a stopped run has painted)
if (!arg('from')) await Promise.all(Array.from({ length: HANDS }, (_, k) => new Promise<void>((ok, no) => { spawn(process.execPath, [process.argv[1], `worker=${k}|${path.join(tmp, String(k))}`], { stdio: 'inherit' }).on('exit', (e) => (e ? no(new Error(`${k}: ${e}`)) : ok())); })));
console.log(`painted, ${secs()} s`);
const got = Array.from({ length: HANDS }, (_, k) => { const n = path.join(tmp, String(k)), b = readFileSync(`${n}.bin`), j = JSON.parse(readFileSync(`${n}.json`, 'utf8')) as { metas: Meta[]; marks: Record<string, number[]>; air: Meta[] }; return { ...j, v: new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)) }; });
const count = new Map<number, number>();
for (const g of got) { let last = -1, n = 0; for (const c of g.v) { if (c === last) { n++; continue; } if (n) count.set(last, (count.get(last) ?? 0) + n); last = c; n = 1; } if (n) count.set(last, (count.get(last) ?? 0) + n); }
const clear = (c: number): boolean => c >>> 24 === 0;
const dist = (a: number, b: number): number => ((a & 255) - (b & 255)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 * 1.4 + (((a >> 16) & 255) - ((b >> 16) & 255)) ** 2 + ((a >>> 24) - (b >>> 24)) ** 2 * 4;
const cols = [...count].filter(([c]) => !clear(c)).sort((a, b) => b[1] - a[1]).map(([c]) => c), INK: number[] = [];
for (const c of cols) if (INK.length < 255 && INK.every((q) => dist(c, q) > 60)) INK.push(c);
for (const c of cols) if (INK.length < 255 && !INK.includes(c)) INK.push(c);
const near = new Map(INK.map((c, i) => [c, i + 1]));
for (const c of cols) if (!near.has(c)) near.set(c, INK.reduce((p, q, i) => (dist(c, q) < dist(c, INK[p]) ? i : p), 0) + 1);
type Part = Meta & { v: Uint32Array };
/** Laid on one sheet: [how broad, how high, where each is]. */
function laid(ms: Part[]): { w: number; h: number; pos: number[][]; d: Uint8Array } {
  const area = ms.reduce((q, m) => q + (m.w + 1) * (m.h + 1), 0);
  let best: { w: number; h: number; pos: number[][] } | null = null;
  for (let w = Math.ceil(Math.sqrt(area) * 0.6); w <= Math.min(4096, Math.sqrt(area) * 1.7 + 400); w += 16) {
    let x = 0, y = 0, row = 0;
    const pos = ms.map((m) => { if (x + m.w > w) { x = 0; y += row + 1; row = 0; } const q = [x, y]; x += m.w + 1; row = Math.max(row, m.h); return q; }), h = y + row;
    if (h <= 4096 && ms.every((m) => m.w <= w) && (!best || w * h < best.w * best.h)) best = { w, h, pos };
  }
  if (!best) throw new Error(`no room: ${ms[0].side} ${ms[0].list}`);
  const d = new Uint8Array(best.w * best.h);
  ms.forEach((m, k) => { const [X, Y] = best!.pos[k]; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const c = m.v[m.at / 4 + y * m.w + x]; if (!clear(c)) d[(Y + y) * best!.w + X + x] = near.get(c) as number; } });
  return { ...best, d };
}
const dir = 'godot/assets/monsters', QUIET = ['idle', 'walk', 'setOff', 'halt', 'reel'], LISTS = MOVES.map(nameOf), tall = (a: Meta, b: Meta): number => b.h - a.h || a.i - b.i;
for (const f of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png$`).test(f)) rmSync(path.join(dir, f));
let mem = 0, disk = 0, most = 0;
const frames: number[][] = [], parts: unknown[] = [], at: number[] = [], sheets: string[] = [], groups: Record<string, number[]> = {}, partOf = new Map<string, number>();
ORDER.forEach((side, si) => {
  const where = new Map<string, number>();
  for (const heap of [QUIET, ...LISTS.filter((l) => !QUIET.includes(l)).map((l) => [l])]) {
    const ms = got.flatMap((g) => g.metas.filter((m) => m.side === side && heap.includes(m.list)).map((m) => ({ ...m, v: g.v }))).sort(tall), { w, h, pos, d } = laid(ms), n = sheets.length;
    ms.forEach((m, k) => {
      const part = { ax: m.ax / 2, ay: m.ay / 2, density: 2, lights: (m.lights as { x: number; y: number }[]).map((q) => ({ ...q, x: Math.round(q.x + m.ax / 2), y: Math.round(q.y + m.ay / 2) })) }, key = JSON.stringify(part);
      if (!partOf.has(key)) { partOf.set(key, parts.length); parts.push(part); }
      where.set(`${m.list}:${m.i}`, frames.length); frames.push([n, ...pos[k], m.w, m.h, partOf.get(key) as number]);
    });
    const png = encodeGrey(w, h, d);
    sheets.push(`${NAME}-${n}.png`); writeFileSync(path.join(dir, `${NAME}-${n}.png`), png);
    for (const l of heap) (groups[`${si}:${LISTS.indexOf(l)}`] ??= []).push(n);
    mem += w * h; disk += png.length; most = Math.max(most, w * h);
  }
  for (const m of MOVES) for (let i = 0; i < m.n; i++) at.push(si, LISTS.indexOf(nameOf(m)), i, where.get(`${nameOf(m)}:${shownAt(m, i)}`) as number);
});
const js = JSON.stringify({ mark: 'fight', figure: NAME, sheets, frames, parts, lens: ORDER.map(() => MOVES.map((m) => m.n)), at, groups });
writeFileSync(path.join(dir, `${NAME}.json`), js); disk += js.length;
const ink = Buffer.alloc(1024);
INK.forEach((c, i) => { ink[(i + 1) * 4] = c & 255; ink[(i + 1) * 4 + 1] = (c >> 8) & 255; ink[(i + 1) * 4 + 2] = (c >> 16) & 255; ink[(i + 1) * 4 + 3] = c >>> 24; });
writeFileSync(path.join(dir, `${NAME}_ink.png`), encodePng(256, 1, ink));
writeFileSync(path.join(dir, `${NAME}_lists.json`), JSON.stringify({ [NAME]: { sides: 8, lists: MOVES.map((m) => ({ name: nameOf(m), fps: m.fps })) } }));
const fly = got.flatMap((g) => g.air.map((m) => ({ ...m, v: g.v }))).sort(tall), sky = laid(fly), of = new Map(fly.map((m, k) => [m.i, [...sky.pos[k], m.w, m.h, -m.ax, -m.ay]]));
writeFileSync(path.join(dir, 'anchor_air.png'), encodeGrey(sky.w, sky.h, sky.d));
const marks = got[0].marks;
writeFileSync('godot/scripts/shore/anchor_marks.gd', `## WRITTEN BY tools/anchor_fight_bake.ts, never by hand. \`AT\`: in each picture of each of his lists (their own pictures a second) his right fist, his left, and the middle of the anchor he\n## holds and the way its shank points, crown to ring: tiles before him, tiles to his left, dots up; twelve numbers a picture, the last six 0 where he does not hold it.\n## \`AIR\`: as it flies: [how steep its shank, degrees; how many ways round], \`FLAT\` the same with its arms level; one after another in \`PICS\` ([x, y, w, h, where its corner is from its middle]); after them \`BITES\`, stuck in the sand, and \`BURIED\`, to the crown.\nextends RefCounted\n\nconst AT := {\n${LISTS.map((l) => `\t"${l}": [${marks[l].join(', ')}]`).join(',\n')},\n}\nconst AIR := ${JSON.stringify(AIR)}\nconst FLAT := ${JSON.stringify(FLAT)}\nconst BITES := ${JSON.stringify(BITES)}\nconst BURIED := ${JSON.stringify(BURIED)}\nconst PICS := [${Array.from({ length: of.size }, (_, i) => JSON.stringify(of.get(i))).join(', ')}]\n`);
rmSync(tmp, { recursive: true });
console.log(`${frames.length} pictures and ${of.size} of the anchor by itself, ${cols.length} colours; ${(mem / 1e6).toFixed(1)} MB if all were held, the biggest sheet ${(most / 1e6).toFixed(2)}, the anchor's ${((sky.w * sky.h) / 1e6).toFixed(1)}; ${(disk / 1e6).toFixed(1)} MB on disk; ${secs()} s`);
