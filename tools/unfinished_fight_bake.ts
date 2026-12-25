// THE UNFINISHED'S FIGHT, BAKED FOR GODOT (src/art/unfinished_anew.ts, unfinished_anew_moves.ts):
//   npx tsx tools/unfinished_fight_bake.ts [lists=back,hurl] [--pack] [--things]      (a part painted again, the rest out of the last bake's cache)
// Makes godot/assets/monsters/unfinished_fight.json and its sheets, ONE BYTE A DOT, their colours in unfinished_fight_ink.png (256 by 3: the wall's, the sun's, the shade's); the lists'
// names and WHEN each picture is shown (unfinished_fight_lists.json, unfinished_fight_when.json); and what he throws, breaks and raises
// (fx/unfinished_things.png, .json). A list is its move's name and its body's letter: idle, idleP, idleH, idleD.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import * as U from '../src/art/unfinished_anew';
import { Mat, Solid, TALL, add, app, hash, mm, paint, rotX, rotY, rotZ, fbm } from '../src/art/unfinished_anew';
import type { M3, V } from '../src/art/unfinished_anew';
import { HAS, HALF_BLOCK, MOVES, TEAR, bed, figure } from '../src/art/unfinished_anew_moves';
import type { Body } from '../src/art/unfinished_anew_moves';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'], YAW = [45, 135, 0, -45, -90, -135, 180, 90].map((a) => (a * Math.PI) / 180), CACHE = 'node_modules/.cache/uf', NAME = 'unfinished_fight', dir = 'godot/assets/monsters';
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
mkdirSync(CACHE, { recursive: true });
const LISTS = (['r', 'p', 'h', 'd'] as Body[]).flatMap((b) => HAS[b].map((m) => ({ m, b, name: m + { r: '', p: 'P', h: 'H', d: 'D' }[b] })));
const CW = 620, CH = 560, MID: V = [0, 150, 0], AX = CW / 2, AY = Math.round(CH / 2 + MID[1] * U.C30);
interface Meta { i: number; w: number; h: number; ax: number; ay: number; at: number; lights: unknown[] }
function cut(d: Uint8Array, W: number, H: number): { x0: number; y0: number; w: number; h: number; b: Buffer } {
  let x0 = W, x1 = -1, y0 = H, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) x0 = x1 = y0 = y1 = 0;
  if ((x0 === 0 && x1 > 0) || (y0 === 0 && y1 > 0) || x1 === W - 1 || y1 === H - 1) console.log('CUT by its canvas', x0, y0, x1, y1);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
  return { x0, y0, w, h, b };
}
const CLEAR = [1, 2, 3];
function picture(m: string, b: Body, i: number, side: number): { d: Uint8Array; eye: [number, number] | null } {
  const s = new Solid(), yaw = YAW[side], M = MOVES[m], walled = m === 'sleep' || (m === 'tear' && M.when[i] < TEAR.burst), { pose, bones } = figure(s, m, b, i, yaw);
  if (walled) bed(s, yaw);
  s.scale(TALL);
  // (asleep in the shade, but for the sun on his face and his hand)
  const d = paint(s, { w: CW, h: CH, mid: MID, map: 860, clear: true, vein: { o: U.mul(app(rotY(yaw), pose.pos), TALL), m: rotY(yaw) }, wall: walled ? () => [CLEAR[0], CLEAR[1], CLEAR[2]] : undefined });
  if (walled) for (let k = 0; k < d.length; k += 4) if (d[k] < 4 && d[k + 1] < 5 && d[k + 2] < 6) d[k + 3] = 0;
  const h = bones.head, e = U.mul(add(h.o, app(h.m, [0, 14, 18])), TALL), seen = h.m[2][2] * U.C30 + h.m[2][1] * 0.5 > 0.12 && pose.eyes !== false;
  return { d, eye: seen ? [AX + e[0], Math.round(CH / 2 + (MID[1] - e[1]) * U.C30 + e[2] * 0.5)] : null };
}
if (arg('worker')) {
  for (const job of (arg('worker') as string).split('|')) {
    const [side, li] = job.split(':').map(Number), L = LISTS[li], metas: Meta[] = [], bufs: Buffer[] = []; let at = 0;
    for (let i = 0; i < MOVES[L.m].when.length; i++) {
      const p = picture(L.m, L.b, i, side), c = cut(p.d, CW, CH);
      metas.push({ i, w: c.w, h: c.h, ax: AX - c.x0, ay: AY - c.y0, at, lights: p.eye ? [{ x: (p.eye[0] - c.x0) / 2, y: (p.eye[1] - c.y0) / 2, r: 15, color: '#f0467a', a: 0.13 }] : [] });
      bufs.push(c.b); at += c.b.length;
    }
    writeFileSync(`${CACHE}/${side}_${L.name}.bin`, Buffer.concat(bufs)); writeFileSync(`${CACHE}/${side}_${L.name}.json`, JSON.stringify(metas));
  }
  process.exit(0);
}
const t0 = performance.now(), want = arg('lists')?.split(','), sidesOf = (m: string): number[] => (MOVES[m].sides === 1 ? [3] : ORDER.map((_, i) => i));
if (!process.argv.includes('--pack') && !process.argv.includes('--things')) {
  const jobs = LISTS.flatMap((L, li) => sidesOf(L.m).filter((s) => !want || want.includes(L.m) || want.includes(L.name) || !existsSync(`${CACHE}/${s}_${L.name}.json`)).map((s) => ({ j: `${s}:${li}`, n: MOVES[L.m].when.length }))).sort((a, b) => b.n - a.n);
  const hands = Array.from({ length: 4 }, () => ({ n: 0, j: [] as string[] }));
  for (const q of jobs) { const h = hands.reduce((a, b) => (b.n < a.n ? b : a)); h.n += q.n; h.j.push(q.j); }
  await Promise.all(hands.filter((h) => h.j.length).map((h) => new Promise<void>((ok, no) => { spawn(process.execPath, ['--import', 'tsx', process.argv[1], `worker=${h.j.join('|')}`], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error('worker')) : ok())); })));
  console.log(`painted, ${Math.round((performance.now() - t0) / 1000)} s`);
}
const words = (b: Buffer): Uint32Array => new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), clear = (c: number): boolean => c >>> 24 === 0;
const packing = (ms: { w: number; h: number }[]): { w: number; h: number; pos: number[][] } => {
  const area = ms.reduce((q, m) => q + (m.w + 1) * (m.h + 1), 0), wide = Math.max(...ms.map((m) => m.w)); let best: { w: number; h: number; pos: number[][] } | null = null;
  for (let w = Math.max(wide, Math.ceil(Math.sqrt(area) * 0.8)); w <= Math.min(4096, Math.max(wide + 20, Math.sqrt(area) * 1.6 + 300)); w += 16) { let x = 0, y = 0, row = 0; const pos = ms.map((m) => { if (x + m.w > w) { x = 0; y += row + 1; row = 0; } const p = [x, y]; x += m.w + 1; row = Math.max(row, m.h); return p; }); const h = y + row; if (h <= 4096 && (!best || w * h < best.w * best.h)) best = { w, h, pos }; }
  if (!best) throw new Error('too big for a sheet'); return best;
};
if (!process.argv.includes('--things')) {
  const got = LISTS.map((L) => ({ L, s: sidesOf(L.m).map((s) => ({ s, m: JSON.parse(readFileSync(`${CACHE}/${s}_${L.name}.json`, 'utf8')) as Meta[], v: words(readFileSync(`${CACHE}/${s}_${L.name}.bin`)) })) }));
  const count = new Map<number, number>();
  for (const g of got) for (const q of g.s) { let last = -1, n = 0; for (let i = 0; i < q.v.length; i++) { if (q.v[i] === last) { n++; continue; } if (n) count.set(last, (count.get(last) ?? 0) + n); last = q.v[i]; n = 1; } count.set(last, (count.get(last) ?? 0) + n); }
  const cols = [...count].filter(([c]) => !clear(c)).sort((a, b) => b[1] - a[1]).map(([c]) => c), INK = cols.slice(0, 255), near = new Map<number, number>();
  const dist = (a: number, b: number): number => ((a & 255) - (b & 255)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 * 1.4 + (((a >> 16) & 255) - ((b >> 16) & 255)) ** 2;
  INK.forEach((c, i) => near.set(c, i + 1)); for (const c of cols.slice(255)) near.set(c, INK.reduce((p, q, i) => (dist(c, q) < dist(c, INK[p]) ? i : p), 0) + 1);
  for (const f of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png$`).test(f)) rmSync(path.join(dir, f));
  const frames: number[][] = [], parts: unknown[] = [], at: number[] = [], sheets: string[] = [], groups: Record<string, number[]> = {}, lens = ORDER.map(() => LISTS.map(() => 0)), partOf = new Map<string, number>(), weigh: Record<string, number> = {}; let mem = 0, disk = 0;
  got.forEach((g, li) => { for (const q of g.s) {
    const ms = [...q.m].sort((a, b) => b.h - a.h), best = packing(ms), d = new Uint8Array(best.w * best.h), n = sheets.length;
    ms.forEach((m, k) => {
      const [X, Y] = best.pos[k]; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const c = q.v[m.at / 4 + y * m.w + x]; if (!clear(c)) d[(Y + y) * best.w + X + x] = near.get(c)!; }
      const part = { w: m.w / 2, h: m.h / 2, ax: m.ax / 2, ay: m.ay / 2, density: 2, lights: m.lights }, key = JSON.stringify(part); if (!partOf.has(key)) { partOf.set(key, parts.length); parts.push(part); }
      at.push(q.s, li, m.i, frames.length); frames.push([n, X, Y, m.w, m.h, partOf.get(key)!]);
    });
    lens[q.s][li] = q.m.length; const png = encodeGrey(best.w, best.h, d); sheets.push(`${NAME}-${n}.png`); writeFileSync(path.join(dir, `${NAME}-${n}.png`), png);
    // (a move drawn from one side only is that side's from everywhere)
    if (g.s.length === 1) for (let o = 0; o < 8; o++) if (o !== q.s) { const first = frames.length - q.m.length; ms.forEach((m, k) => at.push(o, li, m.i, first + k)); lens[o][li] = q.m.length; groups[`${o}:${li}`] = [n]; }
    groups[`${q.s}:${li}`] = [n]; mem += best.w * best.h; disk += png.length; if (q.s === 3) weigh[g.L.name] = Math.round((best.w * best.h) / 1e4) / 100;
  } });
  writeFileSync(path.join(dir, `${NAME}.json`), JSON.stringify({ mark: 'fight', figure: NAME, sheets, frames, parts, lens, at, groups }));
  writeFileSync(path.join(dir, `${NAME}_lists.json`), JSON.stringify({ [NAME]: { sides: 8, lists: LISTS.map((L) => ({ name: L.name, fps: Math.round((MOVES[L.m].when.length / MOVES[L.m].long) * 100) / 100 })) } }));
  writeFileSync(path.join(dir, `${NAME}_when.json`), JSON.stringify(Object.fromEntries(LISTS.map((L) => [L.name, [...MOVES[L.m].when.map((t) => Math.round(t * 1000) / 1000), Math.round(MOVES[L.m].long * 1000) / 1000]]))));
  // (three rows: as the wall he sleeps in, in the hall's sun, in its shade: unfinished_anew.ts `dress`)
  const ink = new Uint8Array(3072), D = U.dress(), known = [...D.keys()], burns = (c: number): boolean => (c & 255) > 180 && ((c & 255) - ((c >> 8) & 255) > 90 || ((c >> 8) & 255) - ((c >> 16) & 255) > 20), edge = (c: number): boolean => (c & 0xffffff) === (70 | (26 << 8) | (62 << 16)); let strange = 0;
  INK.forEach((c, i) => { const own = c & 0xffffff; let d = D.get(own); if (!d && !burns(c) && !edge(c)) { strange += count.get(c) ?? 0; d = D.get(known.reduce((p, q) => (dist(own, q) < dist(own, p) ? q : p))); } const rgb: U.RGB = [c & 255, (c >> 8) & 255, (c >> 16) & 255]; [rgb, d?.[0] ?? rgb, d?.[1] ?? rgb].forEach((q, k) => ink.set([...q, c >>> 24], (k * 256 + i + 1) * 4)); });
  console.log(`dots of no known tone: ${strange}`); writeFileSync(path.join(dir, `${NAME}_ink.png`), encodePng(256, 3, Buffer.from(ink)));
  console.log(weigh); console.log(`${frames.length} pictures, ${sheets.length} sheets, ${cols.length} colours; ${(mem / 1e6).toFixed(1)} MB if all were held, ${(disk / 1e6).toFixed(1)} MB on disk; ${Math.round((performance.now() - t0) / 1000)} s`);
}
// --- WHAT HE THROWS, BREAKS AND RAISES: each alone, its anchor where it stands on the floor (what turns in the air: its middle)
{
  const T: [string, (s: Solid) => void, V?][] = [], ISO = rotY(Math.PI / 4), turn = (a: number, b: number, c: number): M3 => mm(rotY(a), mm(rotX(b), rotZ(c)));
  const block = (r: M3, seed: number, c: V, k = 1): ((s: Solid) => void) => (s) => s.block(c, U.mul(HALF_BLOCK, k), Mat.Break, 0, seed, { r, chip: 0.45, jit: 0.05 });
  T.push(['block0', block(ISO, 11, [0, 30, 0])], ['block1', block(mm(rotY(0.3), rotZ(0.05)), 14, [0, 30, 0])], ['block2', block(mm(rotY(1.2), rotX(0.06)), 11, [0, 30, 0])]);
  // (its corners gone, one after another: struck by what rolled down)
  for (let k = 0; k < 2; k++) T.push([`worn${k}`, (s) => { const g = (x: number, y: number, z: number): V => add([0, 30, 0], app(ISO, [x * 36, y * 31, z * 36])); s.hull(k === 0 ? [g(-1, -1, -1), g(1, -1, -1), g(-1, -1, 1), g(1, -1, 1), g(-1, 0.94, 1), g(0.92, 1, 1), g(-0.8, 1, -0.94), g(1, 0.96, -0.1), g(0.96, 0.1, -1), g(0.1, 1, -0.9), g(-1, 0.7, -1)] : [g(-1, -1, -1), g(1, -1, -1), g(-1, -1, 1), g(1, -1, 1), g(-1, 0.4, 1), g(0.3, 0.8, 1), g(1, 0.5, 0.6), g(-0.7, 0.8, -0.2), g(0.9, 0.3, -0.5), g(0.7, -0.2, -1), g(-0.6, 0.6, -0.8), g(-1, 0.3, -0.7)], Mat.Break, 0, 11 + k); }]);
  for (let i = 0; i < 8; i++) T.push([`fly${i}`, block(turn(0.5 + i * 0.35, i * 0.785, i * 0.4), 11, [0, 0, 0], 0.97), [0, 0, 0]]);
  // (quarry rock, three sizes, two of each, rolling: eight pictures a round)
  [8, 18, 33].forEach((r, z) => { for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) T.push([`rock${z}${k}_${i}`, (s) => { s.rock([0, 0, 0], r, 60 + z * 7 + k * 3); const f = s.frames[s.frames.length - 1], a = rotX((i / 8) * 2 * Math.PI), old = f.m, nm = mm(a, old); s.faces = s.faces.map((q) => ({ ...q, p: q.p.map((e) => app(a, e)), n: app(a, q.n) })); f.m = nm; }, [0, 0, 0]]); });
  // (pieces of the cliff that break off him, the line still on their edge)
  for (let k = 0; k < 4; k++) for (let i = 0; i < 6; i++) T.push([`piece${k}_${i}`, (s) => { const f = s.frame({ o: [0, 0, 0], m: turn(k + i * 0.5, i * 1.047, i * 0.7 + k) }), z = [23, 18, 27, 14][k]; s.block([0, 0, 0], [z * 1.15, z * 0.72, z], Mat.Raw, f, 330 + k, { chip: 0.35 }); s.cuts.push({ frame: f, n: [1, 0, 0], d: -z * 1.0 }); }, [0, 0, 0]]);
  for (let i = 0; i < 8; i++) T.push([`skim${i}`, (s) => s.block([0, 0, 0], [36, 7, 29], Mat.Break, 0, 9, { r: mm(rotY(i * 0.785), mm(rotZ(-0.24), rotX(0.14))), chip: 0.6 }), [0, 0, 0]]);
  // (slabs of the paving heaved up at a blow's edge; chips; what crumbles)
  for (let i = 0; i < 10; i++) T.push([`heave${i}`, (s) => s.block([0, 4, 0], [10 + 7 * hash(i, 1), 3.4, 8 + 6 * hash(i, 2)], Mat.Break, 0, 50 + i, { r: mm(rotY(i * 0.7), mm(rotX((hash(i, 4) - 0.25) * 1.3), rotZ((hash(i, 5) - 0.5) * 1.3))), chip: 0.5 })]);
  // (what is left of a row: pieces lying flat, no higher than a joint of the paving)
  for (let i = 0; i < 6; i++) T.push([`flat${i}`, (s) => s.block([0, 0.6, 0], [11 + 7 * hash(i, 6), 1.3, 8 + 6 * hash(i, 7)], Mat.Break, 0, 70 + i, { r: rotY(i * 1.1), chip: 0.5 })]);
  for (let i = 0; i < 12; i++) T.push([`chip${i}`, (s) => s.block([0, 0, 0], [3 + 6 * hash(i, 1), 2.4 + 4 * hash(i, 2), 3 + 5 * hash(i, 3)], Mat.Break, 0, 80 + i, { r: turn(i, i * 1.7, i * 0.9), chip: 0.5 }), [0, 0, 0]]);
  // (the pile at his bed's foot: cut blocks, then crumbs)
  T.push(['pile', (s) => { const m = rotY(-Math.PI / 4), f = s.frame({ o: [0, 0, 0], m }); for (const [u, o, a, i] of [[-34, 18, 12, 1], [-4, 26, 15, 2], [26, 18, 13, 3], [-58, 15, 9, 4], [46, 24, 9, 5], [12, 44, 8, 6], [-24, 42, 7, 7], [-46, 34, 6, 8], [32, 42, 6, 9]]) s.block([u, a * 0.7, o], [a * 1.3, a * 0.72, a], Mat.Raw, f, 40 + i, { r: rotY((hash(i, 3) - 0.5) * 0.9), chip: 0.4 }); for (let i = 0; i < 46; i++) { const a = hash(i, 1, 6), z = 2 + 4 * hash(i, 2, 6) ** 2; s.rock(app(m, [-76 + 142 * a, z * 0.5, 8 + 74 * hash(i, 3, 6) * (0.5 + 0.5 * Math.sin(a * 3.1))]), z, 500 + i, Mat.Rock); } }]);
  const S = 420, pics = T.map(([name, f, mid]) => { const s = new Solid(); f(s); s.faces.forEach((q, i) => (q.id = i + 1)); s.scale(TALL); const d = paint(s, { w: S, h: S, mid: mid ?? [0, 0, 0], map: 700, clear: true, lit: name === 'pile' ? () => false : undefined, amb: name === 'pile' ? 0.6 : 0 }), c = cut(d, S, S); return { name, w: c.w, h: c.h, ax: S / 2 - c.x0, ay: S / 2 - c.y0, b: c.b }; });
  // (dust, torn, in the hall's own shade and in the sun: ten pictures from burst to rags, three of each)
  const DUST = [[[52, 60, 96], [70, 82, 116], [96, 106, 136], [130, 134, 152]], [[92, 92, 122], [138, 128, 138], [184, 168, 156], [222, 206, 180]]];
  for (let lit = 0; lit < 2; lit++) for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) {
    const W = 96, H = 76, d = new Uint8Array(W * H * 4), u = (i + 1) / 9, r = 13 + 27 * (1 - (1 - u) ** 2.4), up = 15 * u;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = (x - 48) / r, dy = (y - 56 + up) / (r * 0.7), n = fbm(x / (9 + 5 * u), (y + 20 * u) / 7, 3 + k * 5), e = 1.1 - Math.hypot(dx, dy * (dy > 0 ? 1.6 : 1)) + (n - 0.5) * (1.5 + 1.5 * u) - 0.95 * Math.max(0, u - 0.25); if (e < 0.42) continue; const l = -dx * 0.5 - dy * 0.6 + (n - 0.5) * 2.2, q = l > 0.55 ? 3 : l > 0.05 ? 2 : l > -0.5 ? 1 : 0; d.set([...DUST[lit][q], 255], (y * W + x) * 4); }
    const c = cut(d, W, H); pics.push({ name: `dust${lit}${k}_${i}`, w: c.w, h: c.h, ax: 48 - c.x0, ay: 58 - c.y0, b: c.b });
  }
  pics.sort((a, b) => b.h - a.h); const best = packing(pics), d = Buffer.alloc(best.w * best.h * 4), J: Record<string, number[]> = {};
  pics.forEach((m, k) => { const [X, Y] = best.pos[k]; for (let y = 0; y < m.h; y++) m.b.copy(d, ((Y + y) * best.w + X) * 4, y * m.w * 4, (y + 1) * m.w * 4); J[m.name] = [X, Y, m.w, m.h, m.ax, m.ay]; });
  // (twice: in the hall's sun, in its shade; what is not his stone, dust and wood, as it is in both)
  const own = U.dress(), as = (k: 0 | 1): Buffer => { const o = Buffer.from(d); for (let i = 0; i < o.length; i += 4) { const q = o[i + 3] ? own.get(o[i] | (o[i + 1] << 8) | (o[i + 2] << 16)) : undefined; if (q) o.set(q[k], i); } return o; };
  writeFileSync('godot/assets/fx/unfinished_things.png', encodePng(best.w, best.h, as(0))); writeFileSync('godot/assets/fx/unfinished_things_shade.png', encodePng(best.w, best.h, as(1))); writeFileSync('godot/assets/fx/unfinished_things.json', JSON.stringify(J)); console.log(`things: ${pics.length}, ${best.w}x${best.h}`);
}
