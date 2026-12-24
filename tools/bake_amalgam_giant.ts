// THE GIANT AMALGAMATION OF THE FIGHT, BAKED FOR GODOT AT ONE BYTE A DOT (src/art/amalgam_giant*.ts; read by godot/scripts/amalgam_ink.gd, behind
// AMALGAM_GIANT).      npx tsx tools/bake_amalgam_giant.ts [--quick]      (made as tools/bake_ratking_fight.ts makes the giant Rat King)
// Makes godot/assets/amalgam_giant/: `side0.bin` to `side7.bin` (each a sheet of its moves from one side), `shared.bin` (loose bones and stones, its
// hand out of the floor, the floor heaved, the broken floor), each its width and height and then its dots, places in a list of 255 colours, packed (brotli); `fight.json`
// the colours and where each picture is. Painted by a process to a side. The same bytes every time.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { brotliCompress, constants } from 'node:zlib';
import { AG_CANVAS, SIZE, paintAg } from '../src/art/amalgam_giant';
import type { AgPose } from '../src/art/amalgam_giant';
import { RISE, WALK_FOR, agAt, entersAt } from '../src/art/amalgam_giant_moves';
import { ARMS_AT, HEAVED, KINDS, TURNS, floorArms, heaved, looseBone, slamCracks } from '../src/art/amalgam_giant_bits';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import type { Px } from '../src/engine/px';
declare const process: { argv: string[]; execPath: string; env: Record<string, string | undefined> };

const DIR = 'godot/assets/amalgam_giant';
/** The way it is seen for each eighth round (0 down and to the right on the screen, and so round, up first: amalgam_ink.gd eighth). */
const ROUND = ['front', 'side', 'back', 'away', 'backL', 'sideL', 'frontL', 'toward'] as const;
/** Each move: pictures a second of its list, how many, and the frames that are painted (each shown till the next). */
const IDLE = 14, WALK = 16;
const L: Record<string, { fps: number; n: number; at: number[] }> = {
  idle: { fps: 5.6, n: IDLE, at: Array.from({ length: IDLE }, (_, i) => i) },
  walk: { fps: WALK / WALK_FOR, n: WALK, at: Array.from({ length: WALK }, (_, i) => i) },
  attack: { fps: 30, n: 78, at: [0, 3, 6, 9, 13, 20, 27, 29, 30, 31, 32, 36, 47, 50, 53, 55, 59, 62, 65, 69, 74] },
  rain: { fps: 30, n: 90, at: [0, 3, 6, 12, 15, 18, 22, 26, 28, 29, 30, 32, 36, 40, 42, 43, 44, 46, 48, 54, 61, 65, 69, 73, 77, 81, 85] },
  floorArms: { fps: 30, n: 84, at: [0, 3, 6, 10, 16, 19, 23, 30, 37, 38, 39, 40, 42, 47, 51, 55, 58, 61, 63, 66, 69, 72, 75, 79] },
  devour: { fps: 30, n: 96, at: [0, 4, 12, 15, 18, 21, 25, 30, 35, 36, 37, 38, 41, 44, 47, 50, 54, 57, 59, 62, 64, 65, 66, 71, 74, 77, 81, 85, 89, 93] },
  burst: { fps: 30, n: 45, at: [0, 2, 4, 6, 9, 11, 13, 16, 17, 18, 24, 31, 34, 37, 42] },
  die: { fps: 30, n: 96, at: [0, 4, 7, 10, 14, 22, 32, 35, 38, 42, 47, 52, 57, 62, 68, 76] },
};
/** ITS ENTRANCE (godot/scripts/boss_cines/amalgam.gd), seen from its two sides alone, on sheets of their own, held only while it plays: frames of 30 a second. */
const E: Record<string, { n: number; at: number[] }> = {
  rise: { n: Math.round(RISE.hit * 30), at: [0, 4, 8, 12, 15, 18, 21, 23, 25, 27, 29, 31, 33, 35, 37, 39, 41, 44, 48, 53, 55, 57, 59, 61, 63, 65, 68, 73, 79, 81, 83, 85, 88, 93, 98, 103, 109, 113, 116, 119, 121, 122, 123, 124, 125] },
  down: { n: Math.ceil((RISE.settled - RISE.hit) * 30), at: [0, 1, 2, 4, 8, 12, 14, 16, 18] },
  heave: { n: Math.round(RISE.heave * 30), at: [0, 5, 10, 13, 14, 15, 16, 18, 21, 24, 27, 29, 31, 33, 35] },
};
const ENTERS: Record<string, number> = { enter0: 0, enter6: 6 };
type Pic = { px: { w: number; h: number; d: Uint8ClampedArray }; ax: number; ay: number; key: string; maw?: number[] };
const trim = (px: Px, ax: number, ay: number, key: string): Pic => {
  let x0 = px.w, y0 = px.h, x1 = -1, y1 = -1;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x0 === 0 || y0 === 0 || x1 === px.w - 1 || y1 === px.h - 1) console.log(`  ${key}: cut by its own edge`);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) d.set(px.d.subarray(((y + y0) * px.w + x0) * 4, ((y + y0) * px.w + x1 + 1) * 4), y * w * 4);
  return { px: { w, h, d }, ax: ax - x0, ay: ay - y0, key };
};
/** Where its mouth is (tiles ahead of it, to its left, dots up), how wide open, how hot: the game's light goes by it. */
const maw = (P: AgPose): number[] => (P.apart ? [0, 0, 0, 0, 0] : [(P.mouth.p[0] * SIZE) / 39.19, (P.mouth.p[1] * SIZE) / 39.19, P.mouth.p[2] * SIZE, P.mouth.open, P.heat].map((v) => +v.toFixed(2)));
function painted(what: string): Pic[] {
  const out: Pic[] = [], C = AG_CANVAS;
  if (what === 'shared') {
    for (let k = 0; k < KINDS; k++) for (let i = 0; i < TURNS; i++) { const q = looseBone(k, i); out.push(trim(q.px, q.ax, q.ay, `bone${k}:${i}`)); }
    for (let k = 0; k < 3; k++) for (let i = 0; i < HEAVED; i++) { const q = heaved(k, i); out.push(trim(q.px, q.ax, q.ay, `heave${k}:${i}`)); }
    for (let k = 0; k < 2; k++) ARMS_AT.forEach((t, i) => { const q = floorArms(k, t); out.push(trim(q.px, q.ax, q.ay, `arms${k}:${i}`)); });
    for (let s = 0; s < 8; s++) { const q = slamCracks(s); out.push(trim(q.px, q.ax, q.ay, `crack:${s}`)); }
    return out;
  }
  if (what in ENTERS) {
    for (const [n, l] of Object.entries(E)) for (const f of l.at) { const P = entersAt(n, f / 30); out.push({ ...trim(paintAg(P, EIGHT_VIEW[ROUND[ENTERS[what]]]).px, C.ax, C.ay, `${n}:${f}`), maw: maw(P) }); }
    return out;
  }
  const v = EIGHT_VIEW[ROUND[Number(what)]];
  for (const [n, l] of Object.entries(L)) for (const f of l.at) {
    const P = agAt(n, n === 'idle' ? f / IDLE : n === 'walk' ? f / WALK : f);
    out.push({ ...trim(paintAg(P, v).px, C.ax, C.ay, `${n}:${f}`), maw: maw(P) });
  }
  return out;
}

const QUALITY = process.argv.includes('--quick') ? 5 : 11;
const SIDES = ['0', '1', '2', '3', '4', '5', '6', '7'];
if (process.argv[2] === '--part') {
  const [what, dir] = process.argv.slice(3);
  const pics = painted(what);
  writeFileSync(join(dir, `${what}.json`), JSON.stringify(pics.map((p) => ({ key: p.key, w: p.px.w, h: p.px.h, ax: p.ax, ay: p.ay, maw: p.maw }))));
  writeFileSync(join(dir, `${what}.raw`), Buffer.concat(pics.map((p) => Buffer.from(p.px.d.buffer, p.px.d.byteOffset, p.px.d.length))));
} else {
  // (AG_PARTS=<dir>: the painted parts kept there, and those that are there not painted again: take away the ones that changed)
  const kept = process.env.AG_PARTS, tmp = kept ?? mkdtempSync(join(tmpdir(), 'ag-')), jobs = [...SIDES, 'shared', ...Object.keys(ENTERS)].filter((w) => !kept || !existsSync(join(kept, `${w}.raw`)));
  mkdirSync(tmp, { recursive: true });
  await Promise.all(Array.from({ length: Math.max(1, cpus().length) }, async () => {
    for (let what = jobs.shift(); what !== undefined; what = jobs.shift()) {
      const w = what;
      await new Promise<void>((ok, no) => { spawn(process.execPath, ['--import', 'tsx', process.argv[1], '--part', w, tmp], { stdio: 'inherit' }).on('exit', (c) => (c === 0 ? ok() : no(new Error(`${w} failed`)))); });
    }
  }));
  type Head = { key: string; w: number; h: number; ax: number; ay: number; maw?: number[] };
  const parts = ['shared', ...SIDES, ...Object.keys(ENTERS)].map((what) => ({ what, head: JSON.parse(readFileSync(join(tmp, `${what}.json`), 'utf8')) as Head[], raw: readFileSync(join(tmp, `${what}.raw`)) }));
  // --- its colours: the 255 most used kept as they are; any other given to the nearest of them (what the fire makes of a plane is many tones, few dots) ---
  const count = new Map<number, number>();
  for (const p of parts) for (let i = 0; i < p.raw.length; i += 4) if (p.raw[i + 3]) { const c = (p.raw[i] << 16) | (p.raw[i + 1] << 8) | p.raw[i + 2]; count.set(c, (count.get(c) ?? 0) + 1); }
  const by = [...count].sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(([c]) => c), inks = by.slice(0, 255), inkOf = new Map(inks.map((c, i) => [c, i + 1]));
  let moved = 0, worst = 0;
  for (const c of by.slice(255)) {
    let best = 1e9, at = 0;
    inks.forEach((m, i) => { const d = 2 * ((c >> 16) - (m >> 16)) ** 2 + 4 * (((c >> 8) & 255) - ((m >> 8) & 255)) ** 2 + 3 * ((c & 255) - (m & 255)) ** 2; if (d < best) { best = d; at = i; } });
    inkOf.set(c, at + 1); moved += count.get(c) ?? 0; worst = Math.max(worst, Math.sqrt(best / 9));
  }
  mkdirSync(DIR, { recursive: true });
  const W = 4096, packing: Promise<number>[] = [], pics: Record<string, number[]>[] = [];
  let dots = 0, entering = 0;
  for (const p of parts) {
    let off = 0;
    const offs = p.head.map((h) => { const o = off; off += h.w * h.h * 4; return o; });
    const order = p.head.map((_, i) => i).sort((a, b) => p.head[b].h - p.head[a].h || a - b), at: Record<string, number[]> = {};
    const laid = (wide: number): { wide: number; high: number; put: [number, number, number][] } => {
      const rows: { y: number; h: number; x: number }[] = [], put: [number, number, number][] = [];
      let high = 0;
      for (const i of order) {
        const h = p.head[i];
        let row = rows.find((r) => r.h >= h.h + 1 && r.x + h.w + 1 <= wide);
        if (!row) { row = { y: high, h: h.h + 1, x: 0 }; rows.push(row); high += row.h; }
        put.push([i, row.x, row.y]);
        row.x += h.w + 1;
      }
      return { wide, high, put };
    };
    // (as wide as leaves the least of it empty)
    const { wide, high, put } = p.what === 'shared' ? laid(2048) : Array.from({ length: 200 }, (_, i) => laid(W - i * 4)).filter((l) => l.high <= W).reduce((a, b) => (b.wide * b.high < a.wide * a.high ? b : a));
    for (const [i, x, y] of put) { const h = p.head[i]; at[h.key] = [x, y, h.w, h.h, h.ax, h.ay, ...(h.maw ?? [])]; }
    if (high > 4096) throw new Error(`${p.what}: ${high} high`);
    const sheet = Buffer.alloc(wide * high);
    for (const [i, x0, y0] of put) { const h = p.head[i]; for (let y = 0; y < h.h; y++) for (let x = 0; x < h.w; x++) { const o = offs[i] + (y * h.w + x) * 4; if (p.raw[o + 3]) sheet[(y + y0) * wide + x + x0] = inkOf.get((p.raw[o] << 16) | (p.raw[o + 1] << 8) | p.raw[o + 2]) as number; } }
    const pre = Buffer.alloc(8);
    pre.writeUInt32LE(wide, 0); pre.writeUInt32LE(high, 4);
    const name = p.what in ENTERS || p.what === 'shared' ? p.what : `side${p.what}`;
    packing.push(promisify(brotliCompress)(sheet, { params: { [constants.BROTLI_PARAM_QUALITY]: QUALITY, [constants.BROTLI_PARAM_LGWIN]: 24, [constants.BROTLI_PARAM_SIZE_HINT]: sheet.length } }).then((z) => { writeFileSync(`${DIR}/${name}.bin`, Buffer.concat([pre, z])); return z.length + 8; }));
    if (p.what in ENTERS) entering += sheet.length; else dots += sheet.length;
    pics.push(at);
  }
  const disk = (await Promise.all(packing)).reduce((a, b) => a + b, 0);
  const lists = Object.fromEntries(Object.entries(L).map(([n, l]) => [n, { fps: l.fps, frames: Array.from({ length: l.n }, (_, f) => {
    return `${n}:${l.at.filter((a) => a <= f).pop()}`;
  }) }]));
  for (const [n, l] of Object.entries(E)) lists[n] = { fps: 30, frames: Array.from({ length: l.n }, (_, f) => `${n}:${l.at.filter((a) => a <= f).pop()}`) };
  writeFileSync(`${DIR}/fight.json`, JSON.stringify({ inks: inks.map((c) => c.toString(16).padStart(6, '0')), lists, arms: ARMS_AT, shared: pics[0], sides: pics.slice(1, 9), enter: pics.slice(9) }));
  if (!kept) rmSync(tmp, { recursive: true });
  console.log(`${pics.reduce((a, q) => a + Object.keys(q).length, 0)} pictures, ${(dots / 1e6).toFixed(1)} MB held in its fight, ${(entering / 1e6).toFixed(1)} MB more in its entrance, ${(disk / 1e6).toFixed(1)} MB on disk, ${count.size} colours; ${moved} dots given a near one (furthest ${worst.toFixed(0)} of 255)`);
}
