// THE GODOT PORT: THE WARDEN DRAWN ANEW (art/warden2_sculpt.ts, art/warden2_moves.ts), his pictures baked into
// godot/assets/monsters/warden2.json, warden2-<n>.png and warden2_lists.json, from ALL EIGHT SIDES, each truly turned
// (godot/scripts/baked_figure.gd EIGHT_ORDER):
//   npx tsx tools/godot_bake_warden2.ts [folder]        (paints on four cores; about nine minutes for all of him; WD2_ONLY=walk,swing paints those lists again and keeps the rest)
// Each list of each side lies on sheets of its own (`groups`), so that the game takes in only what he is playing (baked_figure.gd).
// Drawn in the game only behind his switch (act1/warden2.gd WARDEN_REDRAW, off) and only once he has every list his fight plays.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Px } from '../src/engine/px';
import { SOCKET } from '../src/art/mkit';
import { WD_CANVAS, WD_TURN, sculptWarden } from '../src/art/warden2_sculpt';
import { grindAt } from '../src/art/warden2_moves';
import { ALL_MOVES as WD_MOVES, TAKE_DOWN, headOf } from '../src/art/warden2_holds';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
const { ax, ay } = WD_CANVAS;
interface Pic { w: number; h: number; part: unknown }

const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** One picture, cut to what is painted of it, and what the game must know of it. */
function paint(l: number, f: number, v: number): { d: Uint8ClampedArray } & Pic {
  const M = WD_MOVES[l];
  const pose = M.at(f);
  const d = sculptWarden(pose, WD_TURN[ORDER[v]]);
  const P = d.px;
  let [x0, y0, x1, y1] = [P.w, P.h, 0, 0];
  for (let j = 0; j < P.h; j++) for (let i = 0; i < P.w; i++) if (P.d[(j * P.w + i) * 4 + 3]) { x0 = Math.min(x0, i); x1 = Math.max(x1, i + 1); y0 = Math.min(y0, j); y1 = Math.max(y1, j + 1); }
  // (himself never cut off by his canvas; a spark may be)
  for (let j = 0; j < P.h; j++) for (const i of [0, P.w - 1]) if (d.stuff[j * P.w + i] >= 0) throw new Error(`${M.name} ${f} ${ORDER[v]}: cut off by his canvas`);
  for (let i = 0; i < P.w; i++) for (const j of [0, P.h - 1]) if (d.stuff[j * P.w + i] >= 0) throw new Error(`${M.name} ${f} ${ORDER[v]}: cut off by his canvas`);
  // (two picture pixels to one of the game's: his floor point on a whole game pixel of his picture)
  x0 = Math.max(0, x0 - ((((x0 - ax) % 2) + 2) % 2)); y0 = Math.max(0, y0 - ((((y0 - ay) % 2) + 2) % 2)); x1 += (x1 - x0) % 2; y1 += (y1 - y0) % 2;
  const [w, h] = [x1 - x0, y1 - y0];
  const cut = new Uint8ClampedArray(w * h * 4);
  for (let j = 0; j < h && y0 + j < P.h; j++) cut.set(P.d.subarray(((y0 + j) * P.w + x0) * 4, ((y0 + j) * P.w + Math.min(x1, P.w)) * 4), j * w * 4);
  const r1 = (n: number): number => Math.round(n * 10) / 10;
  const lights: unknown[] = [];
  const put = (p: V3, r: number, color: string, a: number, through: number): void => {
    const [sx, sy] = d.at(p);
    const k = Math.floor(sy) * P.w + Math.floor(sx);
    if (through < 900 && (!(k >= 0 && k < d.z.length) || d.z[k] > d.near(p) + through)) return;
    lights.push({ x: r1((sx - x0) / 2), y: r1((sy - y0) / 2), r: r1(r), color, a: Math.round(a * 100) / 100 });
  };
  const heat = pose.heat ?? 0.25;
  const lit = heat > 0.02;
  // his lights: each eye, the rune, the keys, each only where the eye sees it
  for (const e of d.eyes) put(e, 2.5 + heat, SOCKET, 0.5, 3);
  if (lit) put(d.rune, 4 + 1.6 * heat, SOCKET, 0.13 + 0.12 * heat, 34);
  // (where the maul grinds on the flags as he drags it: the sparks light the stone)
  if (M.name === 'walk' || (M.name === 'take' && f > TAKE_DOWN + 2)) put(grindAt(M.raw(f)), 9 + 2 * ((f * 7) % 3), '#ff8a3a', 0.34 + 0.08 * ((f * 5) % 3), 999);
  if (!pose.apart) put(d.keys, 6.8, '#ff9a10', 0.42, 12);
  if ((pose.great ?? 0) > 0.5) put(d.great, 7 + 9 * (pose.greatHot ?? 0), '#ffa030', 0.3 + 0.35 * (pose.greatHot ?? 0), 20);
  // (THE DARK KEPT OFF HIM: he is twice the hero's height, and the hero's light ends at his belt. A light of 7 or more cuts the dark
  // round it, monster.gd cut_lights: at his breast, his head and the maul's; a low red, against the blue his hall's moon lays on him)
  const pool = (p: V3, r: number, a: number, c = '#1c0a10'): void => put(p, r, c, a, 999);
  pool(d.joints.chest.at([4, 0, 72]), 30, 0.86);
  pool(d.joints.head.at([14, 0, 106]), 24, 0.88, '#120c0a');
  pool(d.rune, 16, 0.55 + 0.25 * heat);
  // (WHAT IS HIS LIGHTS HIM, anywhere in the hall: a low pink-violet from his eyes on his breast and his pauldrons, and from the runes on
  // the floor round the maul: his outline is there before he comes into the hero's light)
  if (lit && d.eyes.length) {
    const g = 0.75 + 0.35 * heat;
    put(d.joints.head.at([20, 0, 96]), 21 * g, '#8a2a74', 0.2 * g, 999);
    for (const e of [1, -1] as const) put(d.joints.arm[e].top, 13 * g, '#7a2a80', 0.15 * g, 999);
    put([d.rune[0], d.rune[1], 2], 19 * g, '#a02a70', 0.2 * g, 999);
  }
  // (held over him, the maul's runes light him from above: his helm and horns, each shoulder; the dark kept off them more, the longer)
  const over = pose.overLight ?? 0;
  if (over > 0) {
    put(d.joints.head.at([10, 0, 112]), 15 + 7 * over, '#b0407c', 0.3 * over, 999);
    for (const e of [1, -1] as const) put(add3(d.joints.arm[e].top, [0, 0, 12]), 13 + 5 * over, '#a03a86', 0.24 * over, 999);
    pool(d.joints.head.at([10, 0, 112]), 30, 0.7 * over, '#180810');
  }
  // (his blow lights the hall)
  const s = M.hit === undefined ? -1 : f - M.hit;
  if (s >= 0 && s < 8) put(M.name.startsWith('attack') ? [80, 14, 60] : M.name.startsWith('summon') ? [94, 40, 80] : [d.rune[0], d.rune[1], 4], (M.name.startsWith('attack') ? 30 : 44) - 3 * s, '#ff7a4a', 0.75 * (1 - s / 8), 999);
  return { d: cut, w, h, part: { w: w / 2, h: h / 2, ax: (ax - x0) / 2, ay: (ay - y0) / 2, density: 2, lights } };
}

if (process.argv[2] === '--paint') {
  const [, , , dir, ...jobs] = process.argv;
  for (const j of jobs) {
    const [v, l] = j.split(':').map(Number);
    const all: Pic[] = [];
    const px: Buffer[] = [];
    for (let f = 0; f < WD_MOVES[l].n; f++) { const p = paint(l, f, v); all.push({ w: p.w, h: p.h, part: p.part }); px.push(Buffer.from(p.d.buffer)); }
    fs.writeFileSync(path.join(dir, `${v}_${WD_MOVES[l].name}.bin`), Buffer.concat(px));
    fs.writeFileSync(path.join(dir, `${v}_${WD_MOVES[l].name}.json`), JSON.stringify(all));
  }
} else {
  const dir = path.resolve(process.argv[2] ?? 'godot/assets/monsters');
  const t0 = Date.now();
  // (what was painted is kept beside, out of the repository, so that a list may be painted again alone)
  const tmp = path.join(os.tmpdir(), 'wd2-painted');
  fs.mkdirSync(tmp, { recursive: true });
  const only = process.env.WD2_ONLY?.split(',');
  const N = Math.min(4, os.cpus().length);
  const jobs: string[][] = Array.from({ length: N }, () => []);
  const load = new Array(N).fill(0);
  const all = ORDER.flatMap((_, v) => WD_MOVES.map((M, l) => ({ j: `${v}:${l}`, n: M.n, name: M.name }))).filter((a) => !only || only.includes(a.name)).sort((a, b) => b.n - a.n);
  for (const a of all) { const k = load.indexOf(Math.min(...load)); jobs[k].push(a.j); load[k] += a.n; }
  await Promise.all(jobs.map((js) => new Promise<void>((ok, no) => spawn('npx', ['tsx', 'tools/godot_bake_warden2.ts', '--paint', tmp, ...js], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`painting ${js.join(' ')} failed`)) : ok())))));
  for (const f of fs.readdirSync(dir)) if (/^warden2-\d+\.png$/.test(f)) fs.rmSync(path.join(dir, f));
  const [parts, frames, at, sheets]: [unknown[], number[][], number[], string[]] = [[], [], [], []];
  const groups: Record<string, number[]> = {};
  const size: Record<string, number> = {};
  let bytes = 0;
  ORDER.forEach((_, v) => WD_MOVES.forEach((M, l) => {
    const pics = JSON.parse(fs.readFileSync(path.join(tmp, `${v}_${M.name}.json`), 'utf8')) as Pic[];
    const raw = fs.readFileSync(path.join(tmp, `${v}_${M.name}.bin`));
    // (laid in rows, the tallest first, on one sheet: as wide as makes it near square, no side over 2,048)
    const area = pics.reduce((n, p) => n + p.w * p.h, 0);
    const wide = Math.min(2048, Math.max(Math.ceil(Math.sqrt(area) * 1.12), ...pics.map((p) => p.w)));
    let off = 0;
    const where = pics.map((p) => { const o = off; off += p.w * p.h * 4; return o; });
    const spot: [number, number][] = [];
    let [x, y, row, W] = [0, 0, 0, 0];
    for (const i of pics.map((_p, k) => k).sort((a, b) => pics[b].h - pics[a].h)) {
      if (x + pics[i].w > wide) { y += row; x = 0; row = 0; }
      spot[i] = [x, y];
      x += pics[i].w; row = Math.max(row, pics[i].h); W = Math.max(W, x);
    }
    const H = y + row;
    if (H > 4096) throw new Error(`${M.name}: a sheet ${H} high`);
    const sheet = Buffer.alloc(W * H * 4);
    pics.forEach((p, i) => {
      for (let j = 0; j < p.h; j++) raw.copy(sheet, ((spot[i][1] + j) * W + spot[i][0]) * 4, where[i] + j * p.w * 4, where[i] + (j + 1) * p.w * 4);
      at.push(v, l, i, frames.length);
      frames.push([sheets.length, spot[i][0], spot[i][1], p.w, p.h, parts.length]);
      parts.push(p.part);
    });
    const png = encodePng(W, H, sheet);
    bytes += png.length;
    size[`${v}:${l}`] = (W * H * 4) / 1048576;
    groups[`${v}:${l}`] = [sheets.length];
    fs.writeFileSync(path.join(dir, `warden2-${sheets.length}.png`), png);
    sheets.push(`warden2-${sheets.length}.png`);
  }));
  for (const f of fs.readdirSync(dir)) { const m = /^warden2-(\d+)\.png\.import$/.exec(f); if (m && Number(m[1]) >= sheets.length) fs.rmSync(path.join(dir, f)); }
  fs.writeFileSync(path.join(dir, 'warden2.json'), JSON.stringify({ mark: 'godot', figure: 'warden2', frames, parts, lens: ORDER.map(() => WD_MOVES.map((M) => M.n)), at, sheets, groups }));
  fs.writeFileSync(path.join(dir, 'warden2_lists.json'), JSON.stringify({ sides: 8, lists: WD_MOVES.map((L) => ({ name: L.name, fps: L.fps, at: Array.from({ length: L.n }, (_, f) => [...headOf(L.raw(f)), ...L.at(f).grip].map((v) => Math.round(v * 10) / 10)) })) }));
  const of = (l: number): string => { const m = ORDER.map((_, v) => size[`${v}:${l}`]); return `${WD_MOVES[l].name} ${(m.reduce((a, b) => a + b, 0)).toFixed(1)} MB (the most of one side ${Math.max(...m).toFixed(1)})`; };
  console.log(`baked warden2: ${frames.length} pictures, ${sheets.length} sheets, ${(bytes / 1048576).toFixed(1)} MB of PNG; in memory ${WD_MOVES.map((_, l) => of(l)).join(', ')}; ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
