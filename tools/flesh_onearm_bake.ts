// THE FLESHMANCER WITH ONE GREAT ARM, BAKED FOR GODOT (src/art/fleshmancer_onearm_moves.ts; godot/scripts/flesh_onearm.gd ONE_ARM, off):
//   npx tsx tools/flesh_onearm_bake.ts [cache=<dir>]     all of it, some twenty minutes; `cache`: a folder in which what is painted is kept (a gigabyte and a half)
//   npx tsx tools/flesh_onearm_bake.ts cache=<dir> lists=walk,swing     only these painted anew, the rest from there
// Makes in godot/assets/monsters: flesh_onearm.json and its sheets, one byte a dot: a move and a side at a time, HE and HIS GREAT ARM apart (`walk`, `walk+`: each its own list of colours,
// flesh_onearm_ink.png and flesh_onearm_arm.png), so that who stands between them is before the one and behind the other; HIS SHADE on the floor as it truly falls, eight pictures to a byte;
// flesh_onearm_moves.json: when each picture is, how far his place has gone, where the great hand is, where the fire.
import { inflateSync } from 'node:zlib';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { Solid7 } from '../src/art/anew_solid';
import { paintFa, staffOfAnew } from '../src/art/fleshmancer_anew';
import { BIG } from '../src/art/fleshmancer_fight_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { BURST, CALL, CUT, DROPS, ENDS, FALLS1, FIRES, FLAME, HALTS, HOPS, KNOCK, LEAP, LEVER, ONBACK, OUT, PUTS, REEL, RIB, SETS_OFF, SINK, SLAM, SWING, TAKES, THROW, TILE, TURNS, TURNS1, WALKS, letGo } from '../src/art/fleshmancer_onearm_moves';
import { LISTED } from '../src/art/fleshmancer_onearm_lists';
import { stage } from '../src/art/skin';
import type { V3 } from '../src/art/skeleton';
import { shade } from './flesh_shade';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const, NAME = 'flesh_onearm', C = { w: 1360, h: 860, ax: 680, ay: 520 };
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
const cache = arg('cache'), painted = arg('lists')?.split(',') ?? Object.keys(LISTED), sides = arg('sides')?.split(',') ?? [...ORDER], lists = arg('worker') || !cache ? painted : Object.keys(LISTED);
interface Meta { list: string; i: number; what: 0 | 1 | 2; w: number; h: number; ax: number; ay: number; at: number; lights: unknown[]; skull?: number[] }
if (arg('worker')) {
  // --- one side's lists painted, their pictures cut to size, into one file: `what` 0 he, 1 his great arm, 2 his shade (a byte a dot here)
  const [side, out] = (arg('worker') as string).split('|'), metas: Meta[] = [], bufs: Buffer[] = [];
  let at = 0;
  const keep = (at3: (p: V3) => readonly number[], list: string, i: number, what: 0 | 1 | 2, has: (k: number) => boolean, px: Uint8Array | Uint8ClampedArray, root: readonly number[], lights: (x0: number, y0: number) => unknown[], skull?: number[]): void => {
    let x0 = C.w, x1 = -1, y0 = C.h, y1 = -1;
    for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) if (has(y * C.w + x)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 < 0) { x0 = x1 = C.ax; y0 = y1 = C.ay; }
    if (x0 === 0 || y0 === 0 || x1 === C.w - 1 || y1 === C.h - 1) console.log(`CUT by its canvas: ${side} ${list} ${i}`);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = (y0 + y) * C.w + x0 + x; if (has(k)) for (let c = 0; c < 4; c++) b[(y * w + x) * 4 + c] = what < 2 ? px[k * 4 + c] : 255; }
    // (its floor point goes with his place, to the last fraction, so that what stands stands still on the screen: flesh_onearm_rules.gd)
    const [rx, ry] = at3([root[0] * BIG, root[1] * BIG, 0]);
    metas.push({ list, i, what, w, h, ax: C.ax - x0 + rx, ay: C.ay - y0 + ry, at, lights: lights(x0, y0), skull }); bufs.push(b); at += b.length;
  };
  for (const list of lists) {
    // (a list seen from in front only is laid as the front's, whichever way he faces: baked_figure.gd)
    const m = LISTED[list]; if (m.only && side !== 'front') continue;
    const view = EIGHT_VIEW[(m.only ?? side) as 'front'], at3 = stage(view, 0, 0).at;
    for (let i = 0; i < m.times.length; i++) {
      const { fr, o } = m.frame(i, m.only ?? side); let b: Solid7 | null = null, mine: Uint8Array | null = null; const add = o.add; /* (his staff by itself at his end: no dark line down it, art/anew_solid.ts) */ const alone = (list === 'ends' && m.times[i] >= ENDS.gone) || /^staff[LBFR]$/.test(list);
      const p = paintFa(fr, view, { ...o, canvas: C, add: (q, k, s) => { b = q; q.parted = alone; if (list.startsWith('staff')) letGo(q); add?.(q, k, s); }, tell: (names, piece, stuff) => {
        mine = new Uint8Array(C.w * C.h); const arm = names.map((n) => !!m.arm?.test(n));
        for (let k = 0; k < mine.length; k++) mine[k] = stuff[k] >= 0 && stuff[k] < 1000 && piece[k] >= 0 ? (arm[piece[k]] ? 2 : 1) : 0;
      } }), d = p.px.d, M = mine as unknown as Uint8Array, W = C.w;
      // (the line round them belongs to whom it runs along)
      for (let r = 0; r < 3; r++) { const was = M.slice(); for (let k = W; k < M.length - W; k++) if (!was[k] && d[k * 4 + 3]) M[k] = Math.max(was[k - 1], was[k + 1], was[k - W], was[k + W]); }
      const root = m.root(m.times[i]), t = staffOfAnew(fr.s, fr.x), heat = p.heat;
      keep(at3, list, i, 0, (k) => d[k * 4 + 3] > 0 && M[k] !== 2, d, root, () => [], [...t.skull.map((v) => +(v / TILE).toFixed(3)), +heat.toFixed(2)]);
      if (m.arm) keep(at3, list, i, 1, (k) => d[k * 4 + 3] > 0 && M[k] === 2, d, root, () => []);
      const sh = shade(b!, stage(view, C.ax, C.ay, C).at as never, C, BIG); keep(at3, list, i, 2, (k) => sh[k * 4 + 3] > 0, sh, root, () => []);
    }
  }
  writeFileSync(`${out}.bin`, Buffer.concat(bufs)); writeFileSync(`${out}.json`, JSON.stringify(metas)); process.exit(0);
}

const t0 = performance.now(), tmp = mkdtempSync(path.join(tmpdir(), 'fo-')), queue = [...sides];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let s = queue.shift(); s; s = queue.shift()) {
    const side = s; await new Promise<void>((ok, no) => { const c = spawn(process.execPath, ['--import', 'tsx', process.argv[1], `worker=${side}|${path.join(tmp, side)}`, `lists=${painted.join(',')}`], { stdio: 'inherit' }); c.on('exit', (code) => (code ? no(new Error(`${side}: ${code}`)) : ok())); });
    console.log(`${side} painted, ${Math.round((performance.now() - t0) / 1000)} s`);
  }
}));
// (what is kept of the others is put beside what has been painted now, and kept with it)
if (cache) for (const s of sides) {
  const f = path.join(cache, s), now = JSON.parse(readFileSync(path.join(tmp, `${s}.json`), 'utf8')) as Meta[], b = readFileSync(path.join(tmp, `${s}.bin`)), had = existsSync(`${f}.json`) ? (JSON.parse(readFileSync(`${f}.json`, 'utf8')) as Meta[]).filter((m) => !painted.includes(m.list) && LISTED[m.list]) : [], o = had.length ? readFileSync(`${f}.bin`) : Buffer.alloc(0);
  let at = b.length; const more = had.map((m) => { const q = o.subarray(m.at, m.at + m.w * m.h * 4), r = { ...m, at }; at += q.length; return [r, q] as const; });
  mkdirSync(cache, { recursive: true }); rmSync(`${f}.json`, { force: true }); rmSync(`${f}.bin`, { force: true });
  writeFileSync(`${f}.bin`, Buffer.concat([b, ...more.map((q) => q[1])])); writeFileSync(`${f}.json`, JSON.stringify([...now, ...more.map((q) => q[0])]));
}
const from = cache ?? tmp, got = sides.map((s) => { const b = readFileSync(path.join(from, `${s}.bin`)), m = JSON.parse(readFileSync(path.join(from, `${s}.json`), 'utf8')) as Meta[]; m.sort((p, q) => lists.indexOf(p.list) - lists.indexOf(q.list) || p.i - q.i || p.what - q.what); return { s, m, v: new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)) }; });
// --- the two lists of colours: the 255 most seen, what is left goes to the nearest. WHAT IS APPROVED KEEPS ITS COLOURS TO THE DOT: the lists as they lie there are kept, and what a new move brings takes the
//     places that none of the moves which were there uses (`fresh=<lists>`: the new ones)
const fresh = arg('fresh')?.split(',') ?? [];
const inkOf = (f: string): number[] => {
  const b = readFileSync(f), dat: Buffer[] = []; let pal: Buffer | null = null, tr: Buffer | null = null; for (let i = 8; i < b.length; ) { const n = b.readUInt32BE(i), t = b.toString('latin1', i + 4, i + 8), d = b.subarray(i + 8, i + 8 + n); if (t === 'IDAT') dat.push(d); if (t === 'PLTE') pal = d; if (t === 'tRNS') tr = d; i += 12 + n; }
  const r = inflateSync(Buffer.concat(dat)), of = pal ? 1 : 4, ft = r[0], o = new Uint8Array(256 * of); for (let i = 0; i < o.length; i++) { const a = i >= of ? o[i - of] : 0; o[i] = (r[i + 1] + (ft === 1 || ft === 4 ? a : ft === 3 ? a >> 1 : 0)) & 255; }
  return Array.from({ length: 255 }, (_, k) => { const i = k + 1, c = pal ? [...pal.subarray(o[i] * 3, o[i] * 3 + 3), tr && o[i] < tr.length ? tr[o[i]] : 255] : [...o.subarray(i * 4, i * 4 + 4)]; return (c[0] | (c[1] << 8) | (c[2] << 16) | (c[3] << 24)) >>> 0; });
};
const dist = (a: number, b: number): number => ((a & 255) - (b & 255)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 * 1.4 + (((a >> 16) & 255) - ((b >> 16) & 255)) ** 2 + ((a >>> 24) - (b >>> 24)) ** 2 * 4;
const inks = ([0, 1] as const).map((what) => {
  const n = new Map<number, number>(); for (const g of got) for (const m of g.m) if (m.what === what) for (let k = m.at / 4, e = k + m.w * m.h; k < e; k++) { const c = g.v[k]; if (c >>> 24) n.set(c, (n.get(c) ?? 0) + 1); }
  const cols = [...n].sort((a, b) => b[1] - a[1]).map(([c]) => c); let INK = cols.slice(0, 255); const near = new Map<number, number>(), nearest = (c: number): number => INK.reduce((p, q, i) => (dist(c, q) < dist(c, INK[p]) ? i : p), 0);
  if (fresh.length) {
    INK = inkOf(`godot/assets/monsters/${NAME}_${what ? 'arm' : 'ink'}.png`); const at0 = new Map(INK.map((c, i) => [c, i])), was = new Set<number>(), used = new Set<number>(); for (const g of got) for (const m of g.m) if (m.what === what && !fresh.includes(m.list)) for (let k = m.at / 4, e = k + m.w * m.h; k < e; k++) if (g.v[k] >>> 24) was.add(g.v[k]);
    for (const c of was) { const i = at0.get(c) ?? nearest(c); near.set(c, i + 1); used.add(i); }
    const more = cols.filter((c) => !near.has(c) && !at0.has(c)); for (let i = 0; i < 255 && more.length; i++) if (!used.has(i)) INK[i] = more.shift()!;
  }
  INK.forEach((c, i) => { if (!near.has(c)) near.set(c, i + 1); }); for (const c of cols) if (!near.has(c)) near.set(c, nearest(c) + 1);
  return { cols: cols.length, INK, near };
});
// --- the sheets
const dir = 'godot/assets/monsters'; for (const f of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png$`).test(f)) rmSync(path.join(dir, f));
const LISTS = lists.flatMap((l) => (LISTED[l].arm ? [l, `${l}+`] : [l])), frames: number[][] = [], parts: unknown[] = [], at: number[] = [], sheets: string[] = [], groups: Record<string, number[]> = {}, lens = ORDER.map(() => LISTS.map(() => 0)), partOf = new Map<string, number>(), SHADE: Record<string, unknown> = {};
let mem = 0, disk = 0;
/** Boxes of these sizes laid in rows, as tight as rows go. */
const pack = (q: readonly { w: number; h: number }[]): { w: number; h: number; pos: number[][] } => {
  const order = q.map((_, i) => i).sort((a, b) => q[b].h - q[a].h), area = q.reduce((n, m) => n + (m.w + 1) * (m.h + 1), 0); let best: { w: number; h: number; pos: number[][] } | null = null;
  for (let w = Math.max(...q.map((m) => m.w)) + 1; w <= Math.min(2048, Math.sqrt(area) * 1.7 + 400); w += 16) { let x = 0, y = 0, row = 0; const pos: number[][] = []; for (const i of order) { if (x + q[i].w > w) { x = 0; y += row + 1; row = 0; } pos[i] = [x, y]; x += q[i].w + 1; row = Math.max(row, q[i].h); } const h = y + row; if (h <= 2048 && (!best || w * h < best.w * best.h)) best = { w, h, pos }; }
  if (!best) throw new Error('no room'); return best;
};
const put = (d: Uint8Array, w: number, h: number): number => { const n = sheets.length, png = encodeGrey(w, h, d); sheets.push(`${NAME}-${n}.png`); writeFileSync(path.join(dir, `${NAME}-${n}.png`), png); mem += w * h; disk += png.length; return n; };
for (const g of got) for (const list of lists) {
  if (LISTED[list].only && g.s !== 'front') continue;
  const si = ORDER.indexOf(g.s as 'front'), key = (l: string): string => `${si}:${LISTS.indexOf(l)}`, mine: number[] = [];
  for (const what of LISTED[list].arm ? ([0, 1] as const) : ([0] as const)) {
    const ms = g.m.filter((m) => m.list === list && m.what === what), box = pack(ms), d = new Uint8Array(box.w * box.h), li = LISTS.indexOf(what ? `${list}+` : list), n = sheets.length;
    lens[si][li] = ms.length;
    ms.forEach((m, j) => {
      const [X, Y] = box.pos[j]; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const c = g.v[m.at / 4 + y * m.w + x]; if (c >>> 24) d[(Y + y) * box.w + X + x] = inks[what].near.get(c)!; }
      const part = { w: m.w / 2, h: m.h / 2, ax: m.ax / 2, ay: m.ay / 2, density: 2, lights: m.lights }, k = JSON.stringify(part); if (!partOf.has(k)) { partOf.set(k, parts.length); parts.push(part); }
      at.push(si, li, m.i, frames.length); frames.push([n, X, Y, m.w, m.h, partOf.get(k)!]);
    });
    mine.push(put(d, box.w, box.h));
  }
  // (his shade: eight pictures one over the other, a bit each)
  const sh = g.m.filter((m) => m.list === list && m.what === 2), eights = Array.from({ length: Math.ceil(sh.length / 8) }, (_, k) => sh.slice(k * 8, k * 8 + 8)), box = eights.map((q) => ({ w: Math.max(...q.map((m) => m.w)), h: Math.max(...q.map((m) => m.h)) })), all = pack(box), d = new Uint8Array(all.w * all.h);
  const rows = sh.map((m, j) => { const e = Math.floor(j / 8), bit = j % 8, [X, Y] = all.pos[e]; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (g.v[m.at / 4 + y * m.w + x] >>> 24) d[(Y + y) * all.w + X + x] |= 1 << bit; return [X, Y, m.w, m.h, +m.ax.toFixed(3), +m.ay.toFixed(3), bit]; });
  mine.push(put(d, all.w, all.h)); SHADE[`${si}:${list}`] = { sheet: mine[mine.length - 1], at: rows };
  groups[key(list)] = mine; if (LISTED[list].arm) groups[key(`${list}+`)] = mine;
}
const r3 = (v: number): number => +v.toFixed(4);
writeFileSync(path.join(dir, `${NAME}.json`), JSON.stringify({ mark: 'anew', figure: NAME, sheets, frames, parts, lens, at, groups }));
inks.forEach((q, i) => { const ink = new Uint8Array(256 * 4); q.INK.forEach((c, k) => { ink.set([c & 255, (c >> 8) & 255, (c >> 16) & 255, c >>> 24], (k + 1) * 4); }); writeFileSync(path.join(dir, `${NAME}_${i ? 'arm' : 'ink'}.png`), encodePng(256, 1, Buffer.from(ink))); });
writeFileSync(path.join(dir, `${NAME}_lists.json`), JSON.stringify({ [NAME]: { sides: 8, lists: LISTS.map((l) => { const f = LISTED[l.replace('+', '')].fps; return { name: l, fps: f > 1 ? f : l.startsWith('idle') ? 10 : 1 }; }) } }));
writeFileSync(path.join(dir, `${NAME}_moves.json`), JSON.stringify({
  moments: { WALKS, SETS_OFF, HALTS, TURNS, SWING, THROW, RIB, CALL, TAKES, REEL, SINK, BURST, ONBACK, PUTS, HOPS, TURNS1, LEAP, FALLS1, DROPS, CUT, ENDS, FLAME, FIRES, OUT, KNOCK, LEVER, SLAM }, shade: SHADE,
  moves: Object.fromEntries(lists.map((l) => { const m = LISTED[l]; return [l, { long: r3(m.long), loop: m.loop, on: r3(m.on / TILE), times: m.times.map(r3), root: [...m.times, m.long].map((t) => { const [x, y, a] = m.root(t); return [r3(x / TILE), r3(y / TILE), a]; }),
    // (the great hand's knuckles over the floor, how high; and how much it stands)
    ...(m.hand ? { hand: m.times.map(m.hand) } : {}),
    skull: Object.fromEntries(got.map((g) => [ORDER.indexOf(g.s as 'front'), g.m.filter((q) => q.list === l && q.what === 0).map((q) => q.skull)])) }]; })),
}));
rmSync(tmp, { recursive: true });
console.log(`${frames.length / 2} pictures of him and his arm, ${sheets.length} sheets, colours ${inks.map((q) => q.cols).join(' and ')}; ${(mem / 1e6).toFixed(1)} MB in memory if all were held (a side: ${(mem / 1e6 / got.length).toFixed(1)}), ${(disk / 1e6).toFixed(1)} MB on disk; ${Math.round((performance.now() - t0) / 1000)} s`);
