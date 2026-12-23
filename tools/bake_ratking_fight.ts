// THE GIANT RAT KING OF THE FIGHT, BAKED FOR GODOT AT ONE BYTE A DOT (src/art/ratking_fight*.ts; read by godot/scripts/act2/ratking_ink.gd,
// behind RATKING_GIANT).      npx tsx tools/bake_ratking_fight.ts      (under two minutes; run again, the same bytes)
// Makes godot/assets/ratking/: `side0.bin` to `side7.bin` (the eight sides, each a sheet of his moves from that side), `shared.bin` (his
// burst, the small one left alone, the rats one by one), each its width and height and then its dots, places in a list of 256 colours,
// packed (brotli); `fight.json` the colours, and where each picture is (the colours beside the places they were counted for, so that the two never part). Painted by a process to a side, as many at a time as there are cores.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { brotliCompress, constants } from 'node:zlib';
import type { Px } from '../src/engine/px';
import { LAST, WALK_FOR, paintAt, runnerAt } from '../src/art/ratking_fight_paint';
import * as M from '../src/art/ratking_fight_moves';
import { LOOP, RIDERS, bareAt, refsOf, riderAt, seatsIn } from '../src/art/ratking_riders';
declare const process: { argv: string[]; execArgv: string[]; execPath: string };

const DIR = 'godot/assets/ratking';
/** Each move: how many pictures a second its list has, how many of them, and the moments that are painted (each shown till the next). */
const SPINS = 12;
const L: Record<string, { fps: number; n: number; at: number[] }> = {
  idle: { fps: 6.4, n: 8, at: Array.from({ length: 8 }, (_, i) => i / 6.4) },
  walk: { fps: 12 / WALK_FOR, n: 12, at: Array.from({ length: 12 }, (_, i) => (i / 12) * WALK_FOR) },
  attack: { fps: 30, n: 67, at: [0.04, 0.11, 0.18, 0.27, 0.34, 0.42, 0.58, 0.7, 0.79, 0.85, 0.89, 28 / 30, 29 / 30, 1, 1.07, 1.24, 1.42, 1.6, 1.78, 1.95, 2.1] },
  words: { fps: 30, n: 79, at: [0.06, 0.15, 0.24, 0.33, 0.44, 0.56, 0.68, 0.82, 0.94, 1.08, 1.22, 1.29, 40 / 30, 41 / 30, 1.44, 1.62, 1.86, 2.12, 2.4] },
  roll: { fps: 30, n: 97, at: [0.06, 0.15, 0.24, 0.35, M.OPENS, 2.15, 2.2, 2.3, 2.48, 2.64, 2.8, 2.96, 3.1] },
  unknot: { fps: 30, n: 40, at: [0.06, 0.15, 0.25, 0.35, 0.48, 0.6, 0.72, 0.84, 0.96] },
  knot: { fps: 30, n: 30, at: [0, 0.09, 0.18, 0.27, 0.38, 0.48, 0.57, 0.66, 0.73, 0.79, 0.85, 0.92] },
  reel: { fps: 30, n: 13, at: [0, 0.1, 0.2, 0.31] },
  die: { fps: 30, n: 135, at: [0.05, 0.13, 0.24, 0.4, 0.54, 0.68, 0.8, 0.92, 1.04, 1.16, 1.3, 1.44, 1.58] },
};
/** (seen from one side alone, as his entrance has him: down and to the right) */
const ENTERS = 1;
const E_AT = [0, 0.09, 0.18, 0.28, 0.38, 0.48, 0.58, 0.68, 0.8, 0.92, 1.04, 1.18, 1.32, 1.44, 1.55, 1.62, 1.67, 1.72, 1.86, 1.94, 2.02];
L.enter = { fps: 30, n: 63, at: E_AT };
// (the quarter second before it: out of the hole in the wall)
L.spill = { fps: 30, n: 8, at: Array.from({ length: 8 }, (_, i) => i / 30) };
const ALONE = [0, 0.08, 0.16, 0.42, 0.54, 0.72, 0.84, 0.96].map((u) => M.ALONE + u);
type Pic = { px: Px; ax: number; ay: number; key: string; on?: number[][] };
const trim = (px: Px, ax: number, ay: number, key: string): Pic => {
  let x0 = px.w, y0 = px.h, x1 = -1, y1 = -1;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x0 === 0 || y0 === 0 || x1 === px.w - 1 || y1 === px.h - 1) console.log(`  ${key}: cut by its own edge`);
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  const d = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) d.set(px.d.subarray(((y + y0) * px.w + x0) * 4, ((y + y0) * px.w + x1 + 1) * 4), y * w * 4);
  return { px: { w, h, d } as unknown as Px, ax: ax - x0, ay: ay - y0, key };
};
const REFS = refsOf(M.idle(0), M.bite(0.8));
function painted(what: string): Pic[] {
  const B = { w: 620, h: 560, ax: 310, ay: 380 };
  const out: Pic[] = [];
  if (what === 'shared') {
    M.BURST.forEach((b, i) => out.push(trim(paintAt('unknot', b.t, 45, 1, { w: 760, h: 640, ax: 380, ay: 430 }), 380, 430, `burst:${i}`)));
    ALONE.forEach((t, i) => out.push(trim(paintAt('die', t + 1e-4, 0, 1, { w: 200, h: 200, ax: 100, ay: 130 }), 100, 130, `alone:${i}`)));
    // (a rat in each of three coats: black, chestnut, dun; the odd cream one shown for a dun)
    for (const [k, name, coat] of [['rat', 'rata', 0], ['rat', 'ratb', 1], ['rat', 'ratc', 2], ['rat', 'ratd', 3], ['king', 'king', 0], ['thief', 'thief', 1], ['big', 'biga', 0], ['big', 'bigb', 1], ['big', 'bigc', 2], ['big', 'bigd', 3]] as const) for (let w = 0; w < 8; w++) for (let u = 0; u < 6; u++) out.push(trim(runnerAt(k, w, u / 6, coat), 100, 135, `${name}${w}:${u}`));
    return out;
  }
  const yaw = Number(what) * 45;
  for (const [n, l] of Object.entries(L)) if ((n !== 'enter' && n !== 'spill') || Number(what) === ENTERS) l.at.forEach((t, i) => {
    const p = trim(paintAt(n, t, yaw, 1, B), B.ax, B.ay, `${n}:${i}`);
    // (where the big ones sit on him in it)
    if (LAST.P) p.on = seatsIn(LAST.c!, LAST.P, LAST.at, yaw, REFS);
    out.push(p);
  });
  // (the fifteen big ones, each held two ways, four pictures to its loop; and what is under it)
  RIDERS.forEach((R, i) => REFS.forEach((ref, h) => {
    for (let k = 0; k < LOOP; k++) { const q = riderAt(i, ref[i], yaw, k); out.push(trim(q.px, q.ax, q.ay, `big${i}:${h}:${k}`)); }
    if (R.bare) { const q = bareAt(i, ref[i], yaw); out.push(trim(q.px, q.ax, q.ay, `bare${i}:${h}`)); }
  }));
  // (his ball, by how far round it is, not by when)
  for (let i = 0; i < SPINS; i++) out.push(trim(paintBall(yaw, i, B), B.ax, B.ay, `spin:${i}`));
  return out;
}
/** (a moment of his roll at which he is `i` twelfths round) */
function paintBall(yaw: number, i: number, B: { w: number; h: number; ax: number; ay: number }): Px {
  let best = M.ROLLED, off = 1e9;
  for (let t = M.ROLLED; t < M.OPENS; t += 0.0005) { const d = Math.abs(((((M.spinAt(t) - i * (360 / SPINS)) % 360) + 540) % 360) - 180); if (d < off) { off = d; best = t; } }
  return paintAt('roll', best, yaw, 1, B);
}

/** (11, the best and slowest; `--quick`: 5, to look at) */
const QUALITY = process.argv.includes('--quick') ? 5 : 11;
const SIDES = ['0', '1', '2', '3', '4', '5', '6', '7'];
if (process.argv[2] === '--part') {
  const [what, dir] = process.argv.slice(3);
  const pics = painted(what);
  const head = JSON.stringify(pics.map((p) => ({ key: p.key, w: p.px.w, h: p.px.h, ax: p.ax, ay: p.ay, on: p.on })));
  writeFileSync(join(dir, `${what}.json`), head);
  writeFileSync(join(dir, `${what}.raw`), Buffer.concat(pics.map((p) => Buffer.from(p.px.d.buffer, p.px.d.byteOffset, p.px.d.length))));
} else {
  const tmp = mkdtempSync(join(tmpdir(), 'rk-'));
  const jobs = ['shared', ...SIDES];
  await Promise.all(Array.from({ length: Math.max(1, cpus().length) }, async () => {
    for (let j = jobs.shift(); j !== undefined; j = jobs.shift()) {
      const what = j;
      await new Promise<void>((ok, no) => spawn(process.execPath, ['--import', 'tsx', process.argv[1], '--part', what, tmp], { stdio: 'inherit' }).on('exit', (c) => (c === 0 ? ok() : no(new Error(`${what} failed`)))));
    }
  }));
  // --- his colours: 255 of them, cut out of all he is painted in; the burning ones kept as they are ---
  const parts = ['shared', ...SIDES].map((what) => ({ what, head: JSON.parse(readFileSync(join(tmp, `${what}.json`), 'utf8')) as { key: string; w: number; h: number; ax: number; ay: number; on?: number[][] }[], raw: readFileSync(join(tmp, `${what}.raw`)) }));
  const count = new Map<number, number>();
  for (const p of parts) for (let i = 0; i < p.raw.length; i += 4) if (p.raw[i + 3]) { const c = (p.raw[i] << 16) | (p.raw[i + 1] << 8) | p.raw[i + 2]; count.set(c, (count.get(c) ?? 0) + 1); }
  type Box = { l: [number, number][] };
  const chan = (c: number, k: number): number => (c >> (16 - 8 * k)) & 255;
  const score = (b: Box): [number, number] => { let best = 0, at = 0; for (let k = 0; k < 3; k++) { let lo = 255, hi = 0, m = 0, n = 0, v = 0; for (const [c, w] of b.l) { const x = chan(c, k); lo = Math.min(lo, x); hi = Math.max(hi, x); m += x * w; n += w; } m /= n; for (const [c, w] of b.l) v += w * (chan(c, k) - m) ** 2; const s = b.l.length < 2 ? 0 : v ** 0.6 * (hi - lo); if (s > best) { best = s; at = k; } } return [best, at]; };
  let boxes: (Box & { s: [number, number] })[] = [{ l: [...count], s: [1, 0] }];
  boxes[0].s = score(boxes[0]);
  while (boxes.length < 255) {
    boxes.sort((a, b) => b.s[0] - a.s[0]);
    const b = boxes.shift()!;
    if (b.s[0] === 0) { boxes.push(b); break; }
    const k = b.s[1];
    b.l.sort((x, y) => chan(x[0], k) - chan(y[0], k));
    let n = 0, m = 0;
    for (const [c, w] of b.l) { n += w; m += w * chan(c, k); }
    m /= n;
    let cut = b.l.findIndex(([c]) => chan(c, k) > m);
    if (cut <= 0) cut = b.l.length >> 1;
    for (const l of [b.l.slice(0, cut), b.l.slice(cut)]) { const q = { l, s: [0, 0] as [number, number] }; q.s = score(q); boxes.push(q); }
  }
  const mean = (b: Box): number[] => { let n = 0; const s = [0, 0, 0]; for (const [c, w] of b.l) { n += w; for (let k = 0; k < 3; k++) s[k] += w * chan(c, k); } return s.map((v) => Math.round(v / n)); };
  // (then each colour given to the nearest of them, and each of them moved to the middle of its own, a few times over: a rare colour is
  // not swallowed by a crowd of another hue)
  const all = [...count].map(([c, w]) => ({ c, r: chan(c, 0), g: chan(c, 1), b: chan(c, 2), at: 0,
    // (what burns, though there is little of it, counts for more: his eyes, the word, what his claws tear, the crown)
    w: Math.sqrt(w) * (Math.max(chan(c, 0), chan(c, 1), chan(c, 2)) - Math.min(chan(c, 0), chan(c, 1), chan(c, 2)) > 72 ? 4 : 1) }));
  let mids = boxes.map(mean);
  for (let turn = 0; turn < 9; turn++) {
    for (const q of all) { let best = 1e9; for (let i = 0; i < mids.length; i++) { const m = mids[i]; const d = 2 * (q.r - m[0]) ** 2 + 4 * (q.g - m[1]) ** 2 + 3 * (q.b - m[2]) ** 2; if (d < best) { best = d; q.at = i; } } }
    if (turn === 8) break;
    const sum = mids.map(() => [0, 0, 0, 0]);
    for (const q of all) { const s = sum[q.at]; s[0] += q.r * q.w; s[1] += q.g * q.w; s[2] += q.b * q.w; s[3] += q.w; }
    mids = mids.map((m, i) => (sum[i][3] ? [sum[i][0] / sum[i][3], sum[i][1] / sum[i][3], sum[i][2] / sum[i][3]] : m));
  }
  const inks = mids.map((m, i) => ({ rgb: m.map(Math.round), l: all.filter((q) => q.at === i).map((q) => [q.c, 1] as [number, number]) })).sort((a, b) => a.rgb[0] + a.rgb[1] * 2 + a.rgb[2] - b.rgb[0] - b.rgb[1] * 2 - b.rgb[2]);
  const inkOf = new Map<number, number>();
  inks.forEach((q, i) => q.l.forEach(([c]) => inkOf.set(c, i + 1)));
  mkdirSync(DIR, { recursive: true });
  // --- the sheets ---
  const W = 2816;
  let dots = 0;
  const packing: Promise<number>[] = [];
  const pics: Record<string, number[]>[] = [];
  for (const p of parts) {
    let off = 0;
    const offs = p.head.map((h) => { const o = off; off += h.w * h.h * 4; return o; });
    const order = p.head.map((_, i) => i).sort((a, b) => p.head[b].h - p.head[a].h || a - b);
    const rows: { y: number; h: number; x: number }[] = [];
    let high = 0;
    const at: Record<string, number[]> = {};
    const put: [number, number, number][] = [];
    for (const i of order) {
      const h = p.head[i];
      let row = rows.find((r) => r.h >= h.h + 1 && r.x + h.w + 1 <= W);
      if (!row) { row = { y: high, h: h.h + 1, x: 0 }; rows.push(row); high += row.h; }
      at[h.key] = [row.x, row.y, h.w, h.h, h.ax, h.ay];
      put.push([i, row.x, row.y]);
      row.x += h.w + 1;
    }
    if (high > 4096) throw new Error(`${p.what}: ${high} high`);
    const sheet = Buffer.alloc(W * high);
    for (const [i, x0, y0] of put) { const h = p.head[i]; for (let y = 0; y < h.h; y++) for (let x = 0; x < h.w; x++) { const o = offs[i] + (y * h.w + x) * 4; if (p.raw[o + 3]) sheet[(y + y0) * W + x + x0] = inkOf.get((p.raw[o] << 16) | (p.raw[o + 1] << 8) | p.raw[o + 2])!; } }
    const pre = Buffer.alloc(8);
    pre.writeUInt32LE(W, 0); pre.writeUInt32LE(high, 4);
    packing.push(promisify(brotliCompress)(sheet, { params: { [constants.BROTLI_PARAM_QUALITY]: QUALITY, [constants.BROTLI_PARAM_LGWIN]: 24, [constants.BROTLI_PARAM_SIZE_HINT]: sheet.length } }).then((z) => { writeFileSync(`${DIR}/${p.what === 'shared' ? 'shared' : `side${p.what}`}.bin`, Buffer.concat([pre, z])); return z.length; }));
    dots += sheet.length;
    pics.push(at);
  }
  const disk = (await Promise.all(packing)).reduce((a, b) => a + b, 0);
  const lists = Object.fromEntries(Object.entries(L).map(([n, l]) => [n, { fps: l.fps, frames: Array.from({ length: l.n }, (_, i) => { const t = i / l.fps + 1e-4; let k = 0; l.at.forEach((a, j) => { if (a <= t + (n === 'idle' || n === 'walk' ? 0 : 0.5 / 30)) k = j; }); return k; }) }]));
  writeFileSync(`${DIR}/fight.json`, JSON.stringify({ inks: inks.map((q) => q.rgb.map((v) => v.toString(16).padStart(2, '0')).join('')), lists, spins: SPINS, spin: Array.from({ length: 98 }, (_, i) => +M.spinAt(i / 30).toFixed(1)), rolled: M.ROLLED, opens: M.OPENS, burst: M.BURST.map((b) => b.t), alone: ALONE, coats: RIDERS.map((R) => R.coat), bare: RIDERS.map((R) => (R.bare ? 1 : 0)), on: parts.slice(1).map((p) => Object.fromEntries(p.head.filter((h) => h.on).map((h) => [h.key, h.on!.flat()]))), shared: pics[0], sides: pics.slice(1) }));
  rmSync(tmp, { recursive: true });
  console.log(`${pics.reduce((a, q) => a + Object.keys(q).length, 0)} pictures, ${(dots / 1e6).toFixed(1)} MB held, ${(disk / 1e6).toFixed(1)} MB on disk, ${count.size} colours to ${inks.length}`);
}
