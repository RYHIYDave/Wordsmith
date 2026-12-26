// THE WARPED WORDSMITH PAINTED ANEW, BAKED FOR GODOT (src/art/wsboss_anew.ts, _boar.ts, _moves.ts):
//   npx tsx tools/wsboss_anew_bake.ts                       all of him and his shade: about two minutes and a half
//   npx tsx tools/wsboss_anew_bake.ts lists=idle,charge     only those lists painted afresh, the others as they lie in the cache of the last run (/tmp/wn-cache)
// Makes godot/assets/monsters/wsboss_anew.json and its sheets, wsboss_anew_shade.json and its sheets, held a move and a side at a time (`groups`), ONE BYTE A DOT:
// each a place in his list of colours (wsboss_anew_ink.png, 256 by 1; godot/scripts/act3/wsboss_anew.gd). The lists are today's, in today's order, as long as today's;
// WHERE LITTLE MOVES A PICTURE IS SHOWN TWICE (`keep`), and once a word is spoken its list shows his stand's own pictures.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { HOT7, paintWn } from '../src/art/wsboss_anew';
import { LIGHT7, paintShade2 } from '../src/art/wsboss_shade';
import { END, MELD_N, SPOKEN, WN_MOVES, frameOf, wordIn } from '../src/art/wsboss_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { stage } from '../src/art/skin';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
const LISTS = ['idle', 'walk', 'attack', 'reel', 'charge', 'wheel', 'gore', 'stomp', 'winded', 'power', 'flame', 'frost', 'lightning', 'poison', 'fall', 'foot', 'hailstorm', 'spent', 'death', 'meldhigh'];
const FPS: Record<string, number> = { walk: 1, attack: 30, reel: 30 };
const LEN: Record<string, number> = { walk: 1, attack: 2, reel: 13 };
/** His shade's lists, their pictures a second, and how many. */
// (how it stands, whatever else he does; and the meld: godot/scripts/act3/ws_anew_shade.gd)
const SH: Record<string, { fps: number; n: number }> = { foot: { fps: 5, n: 24 }, hailstorm: { fps: 30, n: 98 }, death: { fps: 15, n: 20 }, meldhigh: { fps: 30, n: 98 } };
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
const want = arg('lists')?.split(',') ?? LISTS, sides = [...ORDER], CACHE = '/tmp/wn-cache';
/** Which picture stands for picture `i` of `list`: [the list it lies in, its place there]. */
function keep(list: string, i: number): [string, number] {
  if (list === 'walk' || list === 'attack') return ['idle', 0];
  if (list === 'reel') return ['idle', Math.min(6, i >> 1)];
  const m = WN_MOVES[list], t = i / m.fps, two = i - (i % 2), sp = SPOKEN[list];
  if (sp !== undefined && t >= sp) return ['idle', Math.floor(t * 15) % 72];
  if (list === 'charge') return [list, i <= 30 || i > 70 ? two : i];
  if (list === 'gore') return [list, i <= 18 || i > 30 ? two : i];
  if (list === 'stomp') return [list, i <= 26 || i > 42 ? two : i];
  if (list === 'winded' || list === 'spent') return [list, two];
  if (list === 'power' || list === 'frost') return [list, (m.strike ?? []).some(([a, h]) => t > a - 0.05 && t < h + 0.2) ? i : two];
  if (list === 'flame' || list === 'lightning' || list === 'poison') return [list, two];
  if (list === 'fall') return [list, i <= 30 || (i > 72 && i < 104) ? i : two];
  // (the forge: every picture of a blow and of what it does to him, and of his own swing; else every second)
  if (list === 'meldhigh') return t < 0.39 || t > MELD_N.same + 0.01 ? keep('hailstorm', i) : [list, blown(i) ? i : two];
  if (list === 'hailstorm') return [list, blown(i) || i < 8 || (i >= 58 && i <= 69) ? i : i > 73 ? i - (i % 3) : two];
  if (list === 'death') {
    // (he shakes at fifteen pictures a second; crushed, every one; then his staff alone: its fire going down, standing, falling)
    const n = (u: number): number => Math.round(u * 30), end = n(END.burst + 1.2), a = n(END.staff[0]), z = n(END.staff[1] + 0.32);
    return [list, i < n(END.implode[0]) ? two : i <= n(END.implode[1]) + 1 ? i : i < end ? i - (i % 6) : i < a ? end - (end % 6) : i < z ? two : z - (z % 2)];
  }
  return [list, i];
}
/** Whether a blow of the forge falls about picture `i`. */
function blown(i: number): boolean { return MELD_N.hits.some((h) => i >= Math.round(h * 30) - 1 && i <= Math.round(h * 30) + 3); }
/** The same of his shade's lists: its blows whole; its fist going up, and down again at the end, every second or third. */
function keepS(list: string, i: number): [string, number] {
  if (list === 'meldhigh' && (i < 19 || i > 53)) return keepS('hailstorm', i);
  if (list !== 'hailstorm' && list !== 'meldhigh') return [list, i];
  return [list, i < 19 ? i - (i % 2) : i <= 51 ? i : i < 63 ? i - (i % 3) : i <= 69 ? i : i - (i % 4)];
}
const ownS = (list: string): number[] => [...new Set(Array.from({ length: SH[list].n }, (_, i) => keepS(list, i)).filter(([l]) => l === list).map(([, i]) => i))];
const own = (list: string): number[] => { const n = LEN[list] ?? WN_MOVES[list].n; return [...new Set(Array.from({ length: n }, (_, i) => keep(list, i)).filter(([l]) => l === list).map(([, i]) => i))]; };
const RUNES = (_list: string, _i: number): boolean => false;
interface Meta { fig: string; list: string; i: number; w: number; h: number; ax: number; ay: number; at: number; lights: unknown[] }
const WORDC: Record<string, string> = { power: '#f43c44', flame: '#ff7c10', frost: '#aed6f6', lightning: '#ffe232', poison: '#8ec422' };
if (arg('worker')) {
  // --- some lists, of every side one after another, each into files of its own (what hangs on him is stepped once a list)
  for (const list of want) for (const side of sides) {
  const out = path.join(CACHE, `${side}-${list}`), view = EIGHT_VIEW[side as 'front'], metas: Meta[] = [], bufs: Buffer[] = [];
  let at = 0;
  const put = (fig: string, list: string, i: number, p: { px: { w: number; h: number; d: Uint8ClampedArray | Uint8Array }; ax: number; ay: number }, lights: { x: number; y: number; r: number; color: string; a: number }[]): void => {
    const { w: W, h: H, d } = p.px;
    let x0 = W, x1 = -1, y0 = H, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 < 0) { x0 = Math.min(W - 1, p.ax); x1 = x0; y0 = Math.min(H - 1, p.ay); y1 = y0; }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
    metas.push({ fig, list, i, w, h, ax: p.ax - x0, ay: p.ay - y0, at, lights: lights.map((l) => ({ ...l, x: Math.round((l.x - x0) / 2), y: Math.round((l.y - y0) / 2) })) });
    bufs.push(b); at += b.length;
  };
  {
    const m = WN_MOVES[list];
    for (const i of own(list)) {
      if (RUNES(list, i) && side !== 'front') continue;
      const f = frameOf(m, i), p = paintWn(f, view), st = stage(view, p.ax, p.ay, { w: 8, h: 8 }), [x, y] = st.at(f.M.held.head), k = wordIn(m, f.t);
      put('him', list, i, p, RUNES(list, i) ? [] : [{ x, y, r: 9, color: k > 0.3 && m.word ? WORDC[m.word] : '#ff5a8e', a: 0.2 }]);
    }
    const s = SH[list];
    if (s) for (const i of ownS(list)) {
      const t = i / s.fps; put('shade', list, i, paintShade2(list === 'foot' ? 'foot' : list === 'death' ? 'end' : list === 'meldhigh' ? 'meldhigh' : 'meld', t, view), []);
    }
  }
  writeFileSync(`${out}.bin`, Buffer.concat(bufs)); writeFileSync(`${out}.json`, JSON.stringify(metas));
  }
  process.exit(0);
}
const t0 = performance.now(), PAINTED = LISTS.filter((l) => WN_MOVES[l]);
mkdirSync(CACHE, { recursive: true });
// (the longest first, on four processes)
const weigh = (l: string): number => own(l).length * (WN_MOVES[l].foot ? 0.5 : 1) + (SH[l] ? ownS(l).length : 0) * 0.8, queue = PAINTED.filter((l) => want.includes(l) || !existsSync(path.join(CACHE, `side-${l}.json`))).sort((a, b) => weigh(b) - weigh(a));
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let l = queue.shift(); l; l = queue.shift()) {
    const list = l;
    await new Promise<void>((ok, no) => { const c = spawn(process.execPath, ['--import', 'tsx', process.argv[1], 'worker=1', `lists=${list}`], { stdio: 'inherit' }); c.on('exit', (code) => (code ? no(new Error(`${list}: ${code}`)) : ok())); });
  }
}));
console.log(`painted, ${Math.round((performance.now() - t0) / 1000)} s`);
const got = sides.map((s) => {
  const m: Meta[] = [], bs: Buffer[] = [];
  let at = 0;
  for (const l of PAINTED) { const b = readFileSync(path.join(CACHE, `${s}-${l}.bin`)); for (const q of JSON.parse(readFileSync(path.join(CACHE, `${s}-${l}.json`), 'utf8')) as Meta[]) m.push({ ...q, at: q.at + at }); bs.push(b); at += b.length; }
  const b = Buffer.concat(bs);
  return { s, m, v: new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)) };
});
const clear = (c: number): boolean => c >>> 24 === 0;
const dist = (a: number, b: number): number => ((a & 255) - (b & 255)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 * 1.4 + (((a >> 16) & 255) - ((b >> 16) & 255)) ** 2 + ((a >>> 24) - (b >>> 24)) ** 2 * 4;
const dir = 'godot/assets/monsters';
for (const [fig, NAME, lists] of [['him', 'wsboss_anew', LISTS], ['shade', 'wsboss_anew_shade', Object.keys(SH)]] as const) {
  const count = new Map<number, number>();
  for (const g of got) for (const m of g.m) if (m.fig === fig) for (let k = m.at / 4, e = k + m.w * m.h; k < e; k++) if (!clear(g.v[k])) count.set(g.v[k], (count.get(g.v[k]) ?? 0) + 1);
  const cols = [...count].sort((a, b) => b[1] - a[1]).map(([c]) => c);
  // (his commonest colours, and of the rest those furthest from any that is in)
  // (his fire and his signs first: few dots, and they must not be dulled to a neighbour)
  const first = [...HOT7, ...(fig === 'shade' ? [...LIGHT7, [255, 250, 232] as const] : [])].flatMap((c) => cols.filter((q) => (q & 255) === c[0] && ((q >> 8) & 255) === c[1] && ((q >> 16) & 255) === c[2]).slice(0, 1)), INK = [...new Set([...first, ...cols])].slice(0, 200), near = new Map<number, number>();
  for (const c of cols) { if (INK.includes(c)) continue; if (INK.length >= 255) break; if (Math.min(...INK.map((q) => dist(c, q))) > 420) INK.push(c); }
  INK.forEach((c, i) => near.set(c, i + 1));
  for (const c of cols) if (!near.has(c)) near.set(c, INK.reduce((p, q, i) => (dist(c, q) < dist(c, INK[p]) ? i : p), 0) + 1);
  for (const f of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png$`).test(f)) rmSync(path.join(dir, f));
  const frames: number[][] = [], parts: unknown[] = [], at: number[] = [], sheets: string[] = [], groups: Record<string, number[]> = {}, where = new Map<string, [number, number]>(), partOf = new Map<string, number>();
  const lens = ORDER.map(() => (lists as readonly string[]).map(() => 0));
  let mem = 0, disk = 0;
  const heavy: Record<string, number> = {};
  for (const g of got) {
    const si = ORDER.indexOf(g.s as 'front');
    for (const l of lists) {
      const ms = g.m.filter((m) => m.fig === fig && m.list === l).sort((a, b) => b.h - a.h || a.at - b.at);
      if (!ms.length) continue;
      // (no sheet over 2,048 dots a side: a long list lies on two)
      const heaps: Meta[][] = []; { let h: Meta[] = [], a = 0; for (const m of [...ms].sort((p, q) => p.i - q.i)) { if (a > 3.3e6) { heaps.push(h); h = []; a = 0; } h.push(m); a += (m.w + 1) * (m.h + 1); } heaps.push(h); }
      for (const heap of heaps) {
        heap.sort((a, b) => b.h - a.h || a.at - b.at);
        const area = heap.reduce((q, m) => q + (m.w + 1) * (m.h + 1), 0), widest = Math.max(...heap.map((m) => m.w));
        let best: { w: number; h: number; pos: number[][] } | null = null;
        for (let w = Math.max(widest, Math.ceil(Math.sqrt(area) * 0.7)); w <= 2048; w += 16) {
          let x = 0, y = 0, row = 0;
          const pos = heap.map((m) => { if (x + m.w > w) { x = 0; y += row + 1; row = 0; } const q = [x, y]; x += m.w + 1; row = Math.max(row, m.h); return q; }), h = y + row;
          if (h <= 2048 && (!best || w * h < best.w * best.h)) best = { w, h, pos };
        }
        if (!best) throw new Error(`no room: ${g.s} ${l}`);
        const d = new Uint8Array(best.w * best.h), n = sheets.length;
        heap.forEach((m, k) => {
          const [X, Y] = best!.pos[k];
          for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const c = g.v[m.at / 4 + y * m.w + x]; if (!clear(c)) d[(Y + y) * best!.w + X + x] = near.get(c)!; }
          const part = { w: m.w / 2, h: m.h / 2, ax: m.ax / 2, ay: m.ay / 2, density: 2, lights: m.lights }, key = JSON.stringify(part);
          if (!partOf.has(key)) { partOf.set(key, parts.length); parts.push(part); }
          where.set(`${si}:${l}:${m.i}`, [frames.length, n]);
          frames.push([n, X, Y, m.w, m.h, partOf.get(key)!]);
        });
        const png = encodeGrey(best.w, best.h, d);
        sheets.push(`${NAME}-${n}.png`); writeFileSync(path.join(dir, `${NAME}-${n}.png`), png);
        mem += best.w * best.h; disk += png.length; heavy[l] = (heavy[l] ?? 0) + best.w * best.h / sides.length;
      }
    }
  }
  for (const s of sides) {
    const si = ORDER.indexOf(s as 'front');
    lists.forEach((l, li) => {
      const n = fig === 'shade' ? SH[l].n : (LEN[l] ?? WN_MOVES[l].n), use = new Set<number>();
      for (let i = 0; i < n; i++) {
        const [L, q] = fig === 'shade' ? keepS(l, i) : keep(l, i), w = where.get(`${fig === 'him' && RUNES(L, q) ? 0 : si}:${L}:${q}`);
        if (!w) continue;
        at.push(si, li, i, w[0]); use.add(w[1]); lens[si][li] = i + 1;
      }
      if (use.size) groups[`${si}:${li}`] = [...use];
    });
  }
  writeFileSync(path.join(dir, `${NAME}.json`), JSON.stringify({ mark: 'anew', figure: NAME, sheets, frames, parts, lens, at, groups }));
  const ink = new Uint8Array(256 * 4);
  INK.forEach((c, i) => { ink[(i + 1) * 4] = c & 255; ink[(i + 1) * 4 + 1] = (c >> 8) & 255; ink[(i + 1) * 4 + 2] = (c >> 16) & 255; ink[(i + 1) * 4 + 3] = c >>> 24; });
  writeFileSync(path.join(dir, `${NAME}_ink.png`), encodePng(256, 1, Buffer.from(ink)));
  console.log(`${NAME}: ${frames.length} pictures, ${sheets.length} sheets, ${cols.length} colours; ${(mem / 1e6).toFixed(1)} MB in memory if all were held, ${(disk / 1e6).toFixed(1)} MB on disk; a side, MB: ${Object.entries(heavy).map(([k, v]) => `${k} ${(v / 1e6).toFixed(1)}`).join(', ')}`);
}
writeFileSync(path.join(dir, 'wsboss_anew_lists.json'), JSON.stringify({ wsboss_anew: { sides: 8, lists: LISTS.map((l) => ({ name: l, fps: FPS[l] ?? WN_MOVES[l].fps })) }, wsboss_anew_shade: { sides: 8, lists: Object.entries(SH).map(([l, s]) => ({ name: l, fps: s.fps })) } }));
console.log(`${Math.round((performance.now() - t0) / 1000)} s`);
