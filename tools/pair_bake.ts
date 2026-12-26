// THE LOBSTER AND THE CRANE BAKED FOR GODOT (floor 13; src/art/lobster.ts, crane.ts, their moves):
//   npx tsx tools/pair_bake.ts            both; `who=lb` or `who=cr` one of them; `cache=<dir>`: pictures already painted from the same pose by the same painter are taken from there
// Makes godot/assets/monsters/lobster.json, crane.json and their sheets, figures as baked_figure.gd reads one, held a move and a side at a time (`groups`), ONE BYTE A DOT: each
// a place in its list of colours (*_ink.png, 256 by 1; godot/scripts/pair_anew.gd); pair_lists.json, their lists and paces; and godot/scripts/pair_at.gd: where their claws and
// her beak are in the pictures that hold or strike something.
import { createHash } from 'node:crypto';
import { fork } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import path from 'node:path';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { LISTS, moveOf, oneSide, pairPainted, poseOf, shownFor } from '../src/art/pair_moves';
import { TUBS } from '../src/art/pair_entrance';
import type { TubPose } from '../src/art/pair_entrance';
import type { Who } from '../src/art/pair_moves';
import { gripAt } from '../src/art/lobster_moves';
import { headOf, pointOf } from '../src/art/crane';
import { clawOf, tipsOf } from '../src/art/lobster';
import type { LbPose } from '../src/art/lobster';
import type { CrPose } from '../src/art/crane';
import { T3, at3, worldOf } from '../src/art/pair_kit';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
const NAMES = { lb: 'lobster', cr: 'crane' } as const;
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
interface Meta { i: number; w: number; h: number; ax: number; ay: number; at: number; lights: unknown[] }
interface Job { who: Who; side: string; list: string; out: string }

/** One list from one side, painted: its pictures end to end (four bytes a dot), and where each is. */
function paintJob({ who, side, list, out }: Job): string[] {
  const m = moveOf(who, list), metas: Meta[] = [], bufs: Buffer[] = [], cut: string[] = [];
  let at = 0;
  for (let i = 0; i < m.n; i++) {
    if (shownFor(m, i) !== i) continue;
    const p = pairPainted(who, list, i, EIGHT_VIEW[side as 'front']), P0 = poseOf(who, list, i, EIGHT_VIEW[side as 'front']), { w: W, h: H, d } = p.px;
    let x0 = W, x1 = -1, y0 = H, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 < 0) { x0 = p.ax; x1 = x0; y0 = p.ay; y1 = y0; }
    if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) cut.push(`CUT by its canvas: ${who} ${side} ${list} ${i} (${x0} ${y0} ${x1} ${y1})`);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
    // (what it gives off, faint: their eyes; the cutter's edge and the beak as they are about to strike)
    const L: unknown[] = [], r2 = (v: number): number => Math.round(v * 50) / 100;
    const gives = (q: V3, r: number, a: number): void => { const [gx, gy] = p.at(q); L.push({ x: r2(gx - x0), y: r2(gy - y0), r: Math.round(r), color: '#ff4f8a', a: Math.round(a * 100) / 100 }); };
    const inTub = (TUBS as readonly string[]).includes(list);
    if (!list.startsWith('f_') && !(inTub && !(P0 as TubPose).face)) {
      if (who === 'lb') {
        const P = inTub ? (P0 as TubPose).lb! : (P0 as LbPose);
        if (P.eyes > 0.3) gives(worldOf(P, [46, 0, 21]), 9, 0.12 * Math.min(1.3, P.eyes));
        if (P.glint > 0.5) { const c = clawOf(P, 0), t = tipsOf(P, 0)[0]; gives(worldOf(P, [(c.hand[0] + t[0]) / 2, (c.hand[1] + t[1]) / 2, (c.hand[2] + t[2]) / 2]), 14, 0.18 * P.glint); }
      } else {
        const P = P0 as CrPose, h2 = headOf(P);
        if (P.eye > 0.3) gives(worldOf(P, at3(h2.c, h2.f, 6)), 6, 0.11 * Math.min(1.3, P.eye));
        if (P.glint > 0.5) gives(worldOf(P, at3(h2.c, h2.f, 38)), 10, 0.16 * P.glint);
      }
    }
    metas.push({ i, w, h, ax: p.ax - x0, ay: p.ay - y0, at, lights: L });
    bufs.push(b);
    at += b.length;
  }
  writeFileSync(`${out}.bin`, Buffer.concat(bufs));
  writeFileSync(`${out}.json`, JSON.stringify(metas));
  return cut;
}

if (process.send && process.argv.includes('worker')) {
  process.on('message', (j: Job) => { process.send!({ cut: paintJob(j) }); });
} else await main();

async function main(): Promise<void> {
  const t0 = performance.now(), whos = (arg('who')?.split(',') ?? ['lb', 'cr']) as Who[], cache = arg('cache') ?? path.join(tmpdir(), 'pair-cache');
  mkdirSync(cache, { recursive: true });
  const src = (f: string): string => readFileSync(f, 'utf8');
  const entrance = createHash('sha1').update(src('src/art/pair_entrance.ts')).digest('hex');
  const painter = { lb: createHash('sha1').update(src('src/art/lobster.ts') + src('src/art/pair_kit.ts').split('// --- KEYS')[0] + src('src/art/anew_solid.ts')).digest('hex'), cr: createHash('sha1').update(src('src/art/crane.ts') + src('src/art/pair_kit.ts').split('// --- KEYS')[0] + src('src/art/anew_solid.ts')).digest('hex') };
  const at = (who: Who, side: string, list: string): string => {
    const m = moveOf(who, list), poses = Array.from({ length: m.n }, (_, i) => (shownFor(m, i) === i ? poseOf(who, list, i, EIGHT_VIEW[side as 'front']) : 0));
    return path.join(cache, `${who}_${list}_${side}_${createHash('sha1').update(painter[who] + JSON.stringify(poses, (_k, v) => (typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : v)) + (list.startsWith('f_') ? 'f' : '') + (oneSide(who, list) ? entrance : '')).digest('hex').slice(0, 16)}`);
  };
  // (their entrance's lists are painted from one side, and stand under the first in the figure: baked_figure.gd shows them from whichever it is asked for)
  const jobs: Job[] = whos.flatMap((who) => LISTS[who].flatMap((list) => ORDER.filter((_, si) => !si || !oneSide(who, list)).map((side) => ({ who, side, list, out: at(who, side, list) })))), todo = jobs.filter((j) => !existsSync(`${j.out}.json`));
  console.log(`${jobs.length} lists and sides, ${todo.length} to paint`);
  let done = 0;
  await Promise.all(Array.from({ length: Math.min(4, cpus().length, todo.length) }, () => new Promise<void>((ok, no) => {
    const c = fork(process.argv[1], ['worker'], { execArgv: ['--import', 'tsx'] });
    const next = (): void => { const j = todo.shift(); if (j) c.send(j); else { c.disconnect(); ok(); } };
    c.on('message', (m: { cut: string[] }) => { for (const l of m.cut) console.log(l); if (++done % 40 === 0) console.log(`${done} painted, ${Math.round((performance.now() - t0) / 1000)} s`); next(); });
    c.on('error', no);
    c.on('exit', (code) => { if (code) no(new Error(`a painter stopped: ${code}`)); });
    next();
  })));
  const dir = 'godot/assets/monsters', listsFile = path.join(dir, 'pair_lists.json'), all: Record<string, unknown> = existsSync(listsFile) ? JSON.parse(src(listsFile)) : {};
  for (const who of whos) {
    const NAME = NAMES[who], LS = LISTS[who];
    const got = ORDER.flatMap((side, si) => LS.flatMap((list, li) => { if (si && oneSide(who, list)) return []; const f = at(who, side, list); return [{ si, li, list, m: JSON.parse(src(`${f}.json`)) as Meta[], b: readFileSync(`${f}.bin`) }]; }));
    // --- its list of colours: the 255 most seen, every other the nearest of them
    // (what only their entrance has comes after all the rest, that a sheet of the fight keeps its colours' places whatever is painted for the entrance)
    let count = new Map<number, number>();
    const dots = (b: Buffer): Uint32Array => new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
    const clear = (c: number): boolean => c >>> 24 === 0, cols: number[] = [];
    for (const late of [false, true]) {
      count = new Map();
      for (const g of got.filter((q) => !!oneSide(who, q.list) === late)) {
        const v = dots(g.b);
        let last = -1, n = 0;
        for (let i = 0; i < v.length; i++) { if (v[i] === last) { n++; continue; } if (n) count.set(last, (count.get(last) ?? 0) + n); last = v[i]; n = 1; }
        if (n) count.set(last, (count.get(last) ?? 0) + n);
      }
      const had = new Set(cols);
      cols.push(...[...count].filter(([c]) => !clear(c) && !had.has(c)).sort((a, b) => b[1] - a[1]).map(([c]) => c));
    }
    const INK = cols.slice(0, 255), near = new Map<number, number>();
    const dist = (a: number, b: number): number => ((a & 255) - (b & 255)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 * 1.4 + (((a >> 16) & 255) - ((b >> 16) & 255)) ** 2 + ((a >>> 24) - (b >>> 24)) ** 2 * 4;
    INK.forEach((c, i) => near.set(c, i + 1));
    for (const c of cols.slice(255)) near.set(c, INK.reduce((p, q, i) => (dist(c, q) < dist(c, INK[p]) ? i : p), 0) + 1);
    // --- the sheets: each list by itself, but for those that always follow one another
    for (const f of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png$`).test(f)) rmSync(path.join(dir, f));
    const QUIET = ['idle', 'walk'], TOGETHER = [['fly', 'crash'], ['grab', 'lift', 'f_lift'], ['hold', 'f_hold'], ['fall', 'crater'], ['stuck', 'pop'], ['rise', 'climb', 'glide'], ['dive', 'strike'], ['aim', 'run']].map((q) => q.filter((l) => LS.includes(l))).filter((q) => q.length);
    const heaps = [...QUIET.map((l) => [l]), ...TOGETHER, ...LS.filter((l) => !oneSide(who, l) && !QUIET.includes(l) && !TOGETHER.flat().includes(l)).map((l) => [l])];
    const late = [['soak', 'hops', 'comes'], ['rises', 'offers'], ['veil', 'shifts', 'peeks', 'unfolds'], ['lands', 'claps', 'tock']].filter((q) => LS.includes(q[0]));
    const frames: number[][] = [], parts: unknown[] = [], atL: number[] = [], sheets: string[] = [], groups: Record<string, number[]> = {}, lens = ORDER.map((_, si) => LS.map((l) => (si && oneSide(who, l) ? 0 : moveOf(who, l).n))), partOf = new Map<string, number>(), biggest: Record<string, number> = {};
    let mem = 0, disk = 0;
    // (the entrance's sheets last: the others keep their numbers)
    [...ORDER.keys(), -1].forEach((q) => {
      const si = Math.max(0, q);
      for (const heap of q < 0 ? late : heaps) {
        const ms = got.filter((g) => g.si === si && heap.includes(g.list)).flatMap((g) => { const v = dots(g.b); return g.m.map((m) => ({ ...m, v, li: g.li, list: g.list })); }).sort((a, b) => b.h - a.h || a.li - b.li || a.i - b.i), area = ms.reduce((q, m) => q + (m.w + 1) * (m.h + 1), 0);
        let best: { w: number; h: number; pos: number[][] } | null = null;
        for (let w = Math.max(Math.ceil(Math.sqrt(area) * 0.7), ...ms.map((m) => m.w)); w <= Math.min(4096, Math.sqrt(area) * 1.8 + 400); w += 16) {
          let x = 0, y = 0, row = 0;
          const pos = ms.map((m) => { if (x + m.w > w) { x = 0; y += row + 1; row = 0; } const q = [x, y]; x += m.w + 1; row = Math.max(row, m.h); return q; }), h = y + row;
          if (h <= 4096 && (!best || w * h < best.w * best.h)) best = { w, h, pos };
        }
        if (!best) throw new Error(`no room: ${who} ${ORDER[si]} ${heap}`);
        const d = new Uint8Array(best.w * best.h), n = sheets.length;
        ms.forEach((m, k) => {
          const [X, Y] = best!.pos[k];
          for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const c = m.v[m.at / 4 + y * m.w + x]; if (!clear(c)) d[(Y + y) * best!.w + X + x] = near.get(c)!; }
          const part = { w: m.w / 2, h: m.h / 2, ax: m.ax / 2, ay: m.ay / 2, density: 2, lights: m.lights }, key = JSON.stringify(part), M = moveOf(who, m.list);
          if (!partOf.has(key)) { partOf.set(key, parts.length); parts.push(part); }
          for (let i = m.i; i < M.n && shownFor(M, i) === m.i; i++) atL.push(si, m.li, i, frames.length);
          frames.push([n, X, Y, m.w, m.h, partOf.get(key)!]);
        });
        const png = encodeGrey(best.w, best.h, d);
        sheets.push(`${NAME}-${n}.png`);
        writeFileSync(path.join(dir, `${NAME}-${n}.png`), png);
        for (const l of heap) for (const s of q < 0 ? ORDER.keys() : [si]) (groups[`${s}:${LS.indexOf(l)}`] ??= []).push(n);
        mem += best.w * best.h; disk += png.length; biggest[heap[0]] = Math.max(biggest[heap[0]] ?? 0, best.w * best.h);
      }
    });
    writeFileSync(path.join(dir, `${NAME}.json`), JSON.stringify({ mark: 'pair', figure: NAME, sheets, frames, parts, lens, at: atL, groups }));
    const ink = new Uint8Array(256 * 4);
    INK.forEach((c, i) => { ink[(i + 1) * 4] = c & 255; ink[(i + 1) * 4 + 1] = (c >> 8) & 255; ink[(i + 1) * 4 + 2] = (c >> 16) & 255; ink[(i + 1) * 4 + 3] = c >>> 24; });
    writeFileSync(path.join(dir, `${NAME}_ink.png`), encodePng(256, 1, Buffer.from(ink)));
    all[NAME] = { sides: 8, lists: LS.map((l) => ({ name: l, fps: moveOf(who, l).fps })) };
    console.log(`${NAME}: ${frames.length} pictures, ${sheets.length} sheets, ${cols.length} colours; ${(mem / 1e6).toFixed(1)} MB if all were held (a side ${(mem / 8e6).toFixed(1)}), ${(disk / 1e6).toFixed(1)} MB on disk`);
    console.log('  the largest sheet of each, MB:', Object.entries(biggest).map(([k, v]) => `${k} ${(v / 1e6).toFixed(1)}`).join(', '));
  }
  writeFileSync(listsFile, JSON.stringify(all));
  writeAt();
  console.log(`BAKED in ${Math.round((performance.now() - t0) / 1000)} s`);
}

/** Where his claw's grip and her beak's point are, picture by picture: tiles before it, tiles to its left, picture dots up. */
function writeAt(): void {
  const v3 = (c: V3): string => `Vector3(${[c[0] / T3, c[1] / T3, c[2]].map((q) => q.toFixed(3)).join(', ')})`;
  let gd = `## WRITTEN BY tools/pair_bake.ts, never by hand (floor 13's lobster and crane): where the crusher's grip is, and the point of her beak, in each picture of a list (its own count a\n## second: pair_lists.json): tiles before the figure, tiles to its left, picture dots up.\nextends RefCounted\n\n`;
  const table = (name: string, who: Who, lists: string[], f: (P: never) => V3): void => {
    gd += `const ${name} := {\n${lists.map((l) => { const m = moveOf(who, l); return `\t"${l}": [${Array.from({ length: m.n }, (_, i) => v3(f(m.pose(i / m.fps) as never))).join(', ')}],`; }).join('\n')}\n}\n`;
  };
  table('GRIP', 'lb', ['grab', 'lift', 'hold', 'tug', 'hurl'], gripAt as never);
  table('BEAK', 'cr', ['stabs', 'stuck', 'strike', 'aim', 'run', 'tugged'], pointOf as never);
  writeFileSync('godot/scripts/pair_at.gd', gd);
}
