// THE CRIER AS HE FIGHTS NOW, BAKED FOR GODOT (src/art/crier_fight.ts):
//   node --import tsx tools/crier_fight_bake.ts                       all of him and of his things, some minutes
//   node --import tsx tools/crier_fight_bake.ts look=<out.png> lists=toll,shout sides=side every=2 bend=1 hole=1     a sheet to look at; nothing of the game is written
// Makes godot/assets/monsters/crier_fight.json and its sheets, ONE BYTE A DOT, held a move and a side at a time (baked_figure.gd `groups`). HIS LISTS ARE HIS BODY, the great bell
// on it, without his trumpet; beside each, as thin LAYERS cut to what they change: `<list>.t0` to `.t3` his trumpet, straight and bent, and `<list>.h` the hole in his bell.
// What he lets out of his hands lies in lists of its own (`p.<thing>`). And godot/scripts/act2/crier_fight_at.gd: where his brass, his handbell and his great bell are.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { mouthAt, rimOf, solidOf } from '../src/art/crier_anew';
import type { CnFrame } from '../src/art/crier_anew';
import { REST, frameOf } from '../src/art/crier_anew_moves';
import { BENDS, BIG, CF_LISTS, CF_MOVES, GREAT, HB, HOLE, SHOUT, at3, bend, great, parts, slung } from '../src/art/crier_fight';
import type { T7 } from '../src/art/crier_fight';
import { Solid7, along, paint7, ramp7 } from '../src/art/anew_solid';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { edge } from '../src/art/kit';
import { ENEMY_RIM } from '../src/art/mkit';
import { TILE3 } from '../src/art/new_mobs3';
import { stage } from '../src/art/skin';
import { heading, lerp3, mul, norm, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';
import { quietInk } from './crier_quiet';

const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
type Side = (typeof ORDER)[number];
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
const lists = arg('lists')?.split(',') ?? [...CF_LISTS];
const sides = (arg('sides')?.split(',') ?? [...ORDER]) as Side[];
const CAN = { w: 720, h: 640, ax: 360, ay: 430 }, D = Math.PI / 180;
const BRASSY = /^(tube|flare|rim|hoop|cup|well)/;
interface Pic { d: Uint32Array; rgba: Uint8Array | Uint8ClampedArray }

/** All of him at picture `i` of a list: with or without his trumpet, bent so, the bell whole or not. */
function made(list: string, i: number, bent: number, hole: boolean, brass: boolean): { b: Solid7; fr: CnFrame; keys: Record<string, V3> } {
  const m = CF_MOVES[list], t = i / m.fps, fr = frameOf(m, i), keys: Record<string, V3> = {}, b = solidOf(fr).b;
  if (fr.x.bell) { const top = fr.x.bell.top, hung = Math.hypot(...sub(top, fr.s.handL)) > 9; parts(b, /^(bell|clapper)/, HB, hung ? [top[0], top[1], top[2] - 14] : top); keys.hand = at3(top, fr.x.bell.way, 24 * HB); }
  const own = m.bent?.(t), B = own !== undefined ? own : BENDS[bent];
  keys.rim = rimOf(fr.x); keys.way = at3(keys.rim, fr.x.way, TILE3);
  if (brass && B) { const go = bend(b, fr.x, B[0], m.roll ? norm(lerp3(B[1], [0, 0, -1], m.roll(t))) : B[1], B[2]); if (list === 'pour') { keys.rim = go(keys.rim); keys.way = go(keys.way); } }
  if (!brass) { parts(b, BRASSY, 0, [0, 0, 0]); b.glows.length = 0; }
  if (m.back?.(t) ?? true) Object.assign(keys, slung(b, fr, { hole: hole ? HOLE : undefined, swing: m.swing?.(t), slide: m.slide?.(t), breaks: m.breaks?.(t) }));
  const h = m.held?.(t, fr);
  if (h) { const g = great(b, h.top, h.dn, [-0.3, 1, 0], { hole: hole ? HOLE : undefined }); keys.gbell = g.mid; }
  keys.mouth = mouthAt(fr.head);
  const tilt = m.tilt?.(t) ?? 0;
  if (tilt) {
    const c = Math.cos(tilt * D), q = Math.sin(tilt * D), go = (p: V3): V3 => [p[0] * c + p[2] * q, p[1], -p[0] * q + p[2] * c];
    let lo = 999;
    for (const r of b.tris as unknown as T7[]) { r.p = r.p.map(go); for (const p of r.p) lo = Math.min(lo, p[2]); }
    for (const r of b.tris as unknown as T7[]) r.p = r.p.map((p) => [p[0], p[1], p[2] - lo] as V3);
    for (const k of Object.keys(keys)) { const p = go(keys[k]); keys[k] = [p[0], p[1], p[2] - lo]; }
  }
  for (const k of Object.keys(keys)) keys[k] = mul(keys[k], BIG);
  return { b, fr, keys };
}
function painted(b: Solid7, side: Side): Pic {
  for (const q of b.tris as unknown as T7[]) q.p = q.p.map((p) => mul(p, BIG));
  for (const s of b.stuffs) if (s.whole) s.whole *= BIG;
  for (const g of b.glows as { a: V3; b: V3; r: number }[]) { g.a = mul(g.a, BIG); g.b = mul(g.b, BIG); g.r *= BIG; }
  const px = paint7(b, stage(EIGHT_VIEW[side], CAN.ax, CAN.ay, CAN), [], CAN.w, CAN.h, null).px;
  edge(px, ENEMY_RIM);
  return { d: new Uint32Array(px.d.buffer, px.d.byteOffset, px.d.length / 4), rgba: px.d };
}
/** What `b` has that `a` has not. */
const over = (a: Pic, b: Pic): Uint32Array => { const o = new Uint32Array(a.d.length); for (let i = 0; i < o.length; i++) if (b.d[i] !== a.d[i] && b.d[i] >>> 24) o[i] = b.d[i]; return o; };
/** HIS THINGS, let out of his hands: each a list of its own, painted from the eight sides as it lies. */
const alone = (f: (b: Solid7) => void) => (): Solid7 => { const b = new Solid7(); f(b); return b; };
const lying = (bent: number, lift: number, roll: number) => (): Solid7 => {
  const m = { ...CF_MOVES.bare, n: 1, loop: false, bell: undefined, say: () => ({ mp: at3([-48, 0, 5 + lift], [0, 0, 1], roll), way: norm(heading(0, 8)), onR: false, onL: false, burn: 0.06 }) }, fr = frameOf({ ...m, pose: () => ({ ...REST }) }, 0), b = solidOf(fr).b, B = BENDS[bent];
  if (B) bend(b, fr.x, B[0], [0, 1, 0], Math.min(B[2], 150));
  const nm = b.partNames(); (b as unknown as { tris: T7[] }).tris = (b.tris as unknown as T7[]).filter((q) => BRASSY.test(nm[q.g]));
  return b;
};
const flying = (k: number) => (): Solid7 => { const b = lying(1, 0, 0)(), a = -k * 45 * D, c = Math.cos(a), q = Math.sin(a); for (const r of b.tris as unknown as T7[]) r.p = r.p.map((p) => [p[0] * c + (p[2] - 6) * q, p[1], -p[0] * q + (p[2] - 6) * c] as V3); b.glows.length = 0; return b; };
const turning = (k: number, hole: boolean) => alone((b) => { const a = (-150 + k * 25) * D, dn: V3 = [Math.sin(-a), 0, -Math.cos(a)]; great(b, mul(dn, -GREAT.high / 2), dn, [0, 1, 0], { hole: hole ? HOLE : undefined }); });
const rocked = (k: number, hole: boolean) => alone((b) => { const a = 13 * Math.sin((k / 8) * Math.PI * 2) * D, dn = norm([Math.sin(a), 0, -Math.cos(a)] as V3); great(b, [-dn[0] * GREAT.high, 0, GREAT.high * Math.cos(a) + Math.abs(Math.sin(a)) * GREAT.r], dn, [1, 0, 0], { hole: hole ? HOLE : undefined }); });
/** THE GREAT BELL TIPPED OFF HIS BACK at his end: it comes down on the one side of its lip, rolls over it and back, and stays askew on what is left of the yoke. */
const TIPS = [58, 34, 14, 30, 23, 26, 24.5];
const tipped = (k: number, hole: boolean) => alone((b) => {
  const a = TIPS[k] * D, dn = norm([0, Math.sin(a), -Math.cos(a)] as V3), z = GREAT.high * Math.cos(a) + Math.sin(a) * GREAT.r + (k ? 0 : 15);
  great(b, [0, -dn[1] * GREAT.high * 0.5, z], dn, [1, 0, 0], { hole: hole ? HOLE : undefined });
  if (k < 2) return;
  const wood = b.stuff({ ramp: ramp7('#180c1e', '#2e1826', '#4c2a30', '#70443c', '#986850', '#c89a74', '#f2d8ac'), gain: 1.5, lift: 0.04 });
  b.loft('yoke', wood, along([{ p: [-20, 21, 3.4], x: 3.6, y: 3.2 }, { p: [4, 24, 3.6], x: 4.2, y: 3.8 }, { p: [22, 27, 3.6], x: 3.4, y: 3 }, { p: [27, 28, 5], x: 1.2, y: 2.6 }], [0, 0, 1], 8), { cap: [true, true] });
});
const eight = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const THINGS: Record<string, (() => Solid7)[]> = {
  'p.bell': eight(8).map((k) => rocked(k, false)), 'p.bellh': eight(8).map((k) => rocked(k, true)), 'p.cut': [alone((b) => { great(b, [0, 0, GREAT.high], [0, 0, -1], [0, -1, 0], { cut: true }); })],
  'p.tip': eight(7).map((k) => tipped(k, false)), 'p.tiph': eight(7).map((k) => tipped(k, true)),
  'p.fall': eight(7).map((k) => turning(k, false)), 'p.lie0': [lying(0, 0, 0)], 'p.lie1': [lying(1, 0, 0)], 'p.lie2': [lying(2, 0, 0)], 'p.fly': eight(8).map((k) => flying(k)),
};
/** (what looks the same from every side is painted from one) */
const ONE_SIDE = new Set(['p.bell', 'p.cut']);

if (arg('look')) {
  const every = Number(arg('every') ?? 1), bent = Number(arg('bend') ?? 0), hole = arg('hole') === '1', cells: { p: Uint8Array | Uint8ClampedArray; n: string }[] = [], S = sides;
  for (const l of lists) for (const s of S) { const T = THINGS[l]; const n = T ? T.length : CF_MOVES[l].n; for (let i = 0; i < n; i += every) { const t = T ? 0 : i / CF_MOVES[l].fps; cells.push({ p: painted(T ? T[i]() : made(l, i, bent, hole, CF_MOVES[l].brass?.(t) ?? true).b, s).rgba, n: `${l}${i}` }); } }
  const cw = 380, ch = 350, cols = Number(arg('cols') ?? 7), W = cw * cols, H = ch * Math.ceil(cells.length / cols), o = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) { o[i * 4] = 96; o[i * 4 + 1] = 92; o[i * 4 + 2] = 104; o[i * 4 + 3] = 255; }
  cells.forEach((c, k) => { const X = (k % cols) * cw, Y = Math.floor(k / cols) * ch; for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const j = ((y + CAN.ay - 290) * CAN.w + x + CAN.ax - cw / 2) * 4; if (c.p[j + 3]) { const q = ((Y + y) * W + X + x) * 4; for (let z = 0; z < 3; z++) o[q + z] = c.p[j + z]; } else if (y === 290 && x % 8 < 2) o[((Y + y) * W + X + x) * 4] = 160; } });
  writeFileSync(arg('look')!, encodePng(W, H, o)); console.log(W, H, cells.length); process.exit(0);
}

interface Meta { list: string; i: number; w: number; h: number; ax: number; ay: number; at: number; lights: unknown[] }
if (arg('worker')) {
  const [side, out] = (arg('worker') as string).split('|') as [Side, string];
  const metas: Meta[] = [], bufs: Buffer[] = [];
  let at = 0;
  const keep = (list: string, i: number, d: Uint32Array, lights: unknown[] = []): void => {
    const W = CAN.w, H = CAN.h;
    let x0 = W, x1 = -1, y0 = H, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[y * W + x] >>> 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) { x0 = CAN.ax; x1 = x0; y0 = CAN.ay; y1 = y0; }
    if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) console.log(`CUT by its canvas: ${side} ${list} ${i}`);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
    metas.push({ list, i, w, h, ax: CAN.ax - x0, ay: CAN.ay - y0, at, lights: lights.map((l) => ({ ...(l as object), x: (l as { x: number }).x - x0 / 2, y: (l as { y: number }).y - y0 / 2 })) });
    bufs.push(b); at += b.length;
  };
  const st = stage(EIGHT_VIEW[side], CAN.ax, CAN.ay, CAN);
  for (const list of lists) {
    const T = THINGS[list];
    if (T) { if (!ONE_SIDE.has(list) || side === 'front') T.forEach((f, i) => keep(list, i, painted(f(), side).d)); continue; }
    const m = CF_MOVES[list];
    for (let i = 0; i < m.n; i++) {
      const t = i / m.fps, brass = m.brass?.(t) ?? true, layers = m.layers ?? [], full = made(list, i, 0, false, brass && !layers.length), L: unknown[] = [], burn = full.fr.x.burn;
      const body = painted(full.b, side);
      if (brass && burn > 0.04) { const [x, y] = st.at(mul(full.keys.rim, 1)); L.push({ x: Math.round(x * 50) / 100, y: Math.round(y * 50) / 100, r: Math.round((7 + 6 * burn) * 10) / 10, color: '#ff5a86', a: Math.round((0.07 + 0.07 * Math.min(1, burn)) * 1000) / 1000 }); }
      keep(list, i, body.d, L);
      // (its layers: his trumpet as it is bent; right round only while he breathes in and is caught in it)
      if (brass) for (const k of layers) { if (k === 3 && (t < 0.2 || t > SHOUT.loop[0])) { keep(`${list}.t3`, i, new Uint32Array(body.d.length)); continue; } keep(`${list}.t${k}`, i, over(body, painted(made(list, i, k, false, true).b, side))); }
      else for (const k of layers) keep(`${list}.t${k}`, i, new Uint32Array(body.d.length));
      if ((m.back?.(t) ?? true) || m.held?.(t, full.fr)) keep(`${list}.h`, i, over(body, painted(made(list, i, 0, true, brass && !layers.length).b, side)));
      else if (m.back !== undefined && !lists.length) void 0;
      else keep(`${list}.h`, i, new Uint32Array(body.d.length));
    }
  }
  writeFileSync(`${out}.bin`, Buffer.concat(bufs));
  writeFileSync(`${out}.json`, JSON.stringify(metas));
  process.exit(0);
}

const t0 = performance.now(), tmp = mkdtempSync(path.join(tmpdir(), 'cf-'));
if (!arg('lists')) lists.push(...Object.keys(THINGS));
// (a side is painted in three parts, so that none keeps the others waiting)
const jobs = sides.flatMap((s) => { const by: string[][] = [[], [], []], load = [0, 0, 0]; for (const l of [...lists].sort((a, b) => (CF_MOVES[b]?.n ?? 9) - (CF_MOVES[a]?.n ?? 9))) { const k = load.indexOf(Math.min(...load)); by[k].push(l); load[k] += (CF_MOVES[l]?.n ?? 3) * (2 + (CF_MOVES[l]?.layers?.length ?? 0)); } return by.filter((q) => q.length).map((ls, k) => ({ s, ls, out: path.join(tmp, `${s}${k}`) })); });
const queue = [...jobs];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let j = queue.shift(); j; j = queue.shift()) { const q = j; await new Promise<void>((ok, no) => { const c = spawn(process.execPath, ['--import', 'tsx', process.argv[1], `worker=${q.s}|${q.out}`, `lists=${q.ls.join(',')}`], { stdio: 'inherit' }); c.on('exit', (code) => (code ? no(new Error(`${q.s}: ${code}`)) : ok())); }); console.log(`${q.s}: ${q.ls.join(' ')} (${Math.round((performance.now() - t0) / 1000)} s)`); }
}));
// --- his list of colours
const got = jobs.map((j) => ({ s: j.s, m: JSON.parse(readFileSync(`${j.out}.json`, 'utf8')) as Meta[], b: readFileSync(`${j.out}.bin`) }));
const words = (b: Buffer): Uint32Array => new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
const count = new Map<number, number>();
for (const g of got) { const v = words(g.b); let last = -1, n = 0; for (let i = 0; i < v.length; i++) { if (v[i] === last) { n++; continue; } if (n) count.set(last, (count.get(last) ?? 0) + n); last = v[i]; n = 1; } if (n) count.set(last, (count.get(last) ?? 0) + n); }
const clear = (c: number): boolean => c >>> 24 === 0;
const cols = [...count].filter(([c]) => !clear(c)).sort((a, b) => b[1] - a[1]).map(([c]) => c), INK = cols.slice(0, 255), near = new Map<number, number>();
const dist = (a: number, b: number): number => ((a & 255) - (b & 255)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 * 1.4 + (((a >> 16) & 255) - ((b >> 16) & 255)) ** 2 + ((a >>> 24) - (b >>> 24)) ** 2 * 4;
INK.forEach((c, i) => near.set(c, i + 1));
for (const c of cols.slice(255)) near.set(c, INK.reduce((p, _q, i) => (dist(c, INK[i]) < dist(c, INK[p]) ? i : p), 0) + 1);
// --- the sheets: a side's quiet lists together, each of its moves by itself, each kind of layer by itself
const dir = 'godot/assets/monsters', NAME = 'crier_fight', QUIET = ['idle', 'walk', 'reel', 'setOff', 'halt'];
for (const f of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png`).test(f)) rmSync(path.join(dir, f));
const ALL = [...CF_LISTS.flatMap((l) => [l, ...(CF_MOVES[l].layers ?? []).map((k) => `${l}.t${k}`), `${l}.h`]), ...Object.keys(THINGS)];
const frames: number[][] = [], partsOut: unknown[] = [], at: number[] = [], sheets: string[] = [], groups: Record<string, number[]> = {}, lens = ORDER.map(() => ALL.map(() => 0)), partOf = new Map<string, number>();
let mem = 0, disk = 0; const by: Record<string, number> = {};
const heapOf = (l: string): string => { const [b, k = ''] = l.startsWith('p.') ? ['things', ''] : l.split('.'); return `${QUIET.includes(b) ? 'quiet' : b}.${k}`; };
for (const s of sides) {
  const si = ORDER.indexOf(s), ms0 = got.filter((g) => g.s === s).flatMap((g) => { const v = words(g.b); return g.m.map((m) => ({ ...m, v })); });
  for (const heap of new Set(ms0.map((m) => heapOf(m.list)))) {
    const ms = ms0.filter((m) => heapOf(m.list) === heap).sort((a, b) => b.h - a.h || a.at - b.at), area = ms.reduce((q, m) => q + (m.w + 1) * (m.h + 1), 0);
    // (the same picture twice, a clear one above all, is laid once)
    const seen = new Map<string, number[]>(), first: boolean[] = [], idx = ms.map((m) => { const k = `${m.w}x${m.h}:` + Buffer.from(m.v.buffer, m.at, m.w * m.h * 4).toString('latin1'); const q = seen.get(k); if (q) { first.push(false); return q; } const n: number[] = []; seen.set(k, n); first.push(true); return n; });
    const uniq = ms.filter((_, i) => first[i]);
    let best: { w: number; h: number; pos: number[][] } | null = null;
    for (let w = Math.max(...uniq.map((m) => m.w), Math.ceil(Math.sqrt(area) * 0.8)); w <= Math.min(2048, Math.sqrt(area) * 1.6 + 600); w += 16) { let x = 0, y = 0, row = 0; const pos = uniq.map((m) => { if (x + m.w > w) { x = 0; y += row + 1; row = 0; } const q = [x, y]; x += m.w + 1; row = Math.max(row, m.h); return q; }); const h = y + row; if (h <= 2048 && (!best || w * h < best.w * best.h)) best = { w, h, pos }; }
    if (!best) throw new Error(`no room: ${s} ${heap}`);
    const d = new Uint8Array(best.w * best.h), n = sheets.length;
    uniq.forEach((m, k) => { const [X, Y] = best!.pos[k]; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const c = m.v[m.at / 4 + y * m.w + x]; if (!clear(c)) d[(Y + y) * best!.w + X + x] = near.get(c)!; } });
    let u = 0;
    ms.forEach((m, k) => {
      if (first[k]) idx[k].push(...best!.pos[u++]);
      const part = { w: m.w / 2, h: m.h / 2, ax: m.ax / 2, ay: m.ay / 2, density: 2, lights: m.lights }, key = JSON.stringify(part);
      if (!partOf.has(key)) { partOf.set(key, partsOut.length); partsOut.push(part); }
      const li = ALL.indexOf(m.list);
      at.push(si, li, m.i, frames.length); frames.push([n, idx[k][0], idx[k][1], m.w, m.h, partOf.get(key)!]); lens[si][li] = Math.max(lens[si][li], m.i + 1);
      const G = (groups[`${si}:${li}`] ??= []); if (!G.includes(n)) G.push(n);
    });
    const png = encodeGrey(best.w, best.h, d);
    sheets.push(`${NAME}-${n}.png`); writeFileSync(path.join(dir, `${NAME}-${n}.png`), png);
    mem += best.w * best.h; disk += png.length; by[heap] = (by[heap] ?? 0) + png.length;
  }
}
writeFileSync(path.join(dir, `${NAME}.json`), JSON.stringify({ mark: 'fight', figure: NAME, sheets, frames, parts: partsOut, lens, at, groups }));
const ink = new Uint8Array(256 * 4);
INK.map(quietInk).forEach((c, i) => { ink[(i + 1) * 4] = c & 255; ink[(i + 1) * 4 + 1] = (c >> 8) & 255; ink[(i + 1) * 4 + 2] = (c >> 16) & 255; ink[(i + 1) * 4 + 3] = c >>> 24; });
writeFileSync(path.join(dir, `${NAME}_ink.png`), encodePng(256, 1, Buffer.from(ink)));
writeFileSync(path.join(dir, `${NAME}_lists.json`), JSON.stringify({ [NAME]: { sides: 8, lists: ALL.map((l) => ({ name: l, fps: CF_MOVES[l.split('.')[0]]?.fps ?? 12 })) } }));
// --- where his things are in every picture: tiles before him, tiles to his left, picture dots up
const v3 = (c: V3): string => `Vector3(${[c[0] / TILE3, c[1] / TILE3, c[2]].map((q) => q.toFixed(3)).join(', ')})`;
const each = (l: string, f: (k: Record<string, V3>) => V3 | undefined, bent = 0): string => Array.from({ length: CF_MOVES[l].n }, (_, i) => { const k = f(made(l, i, bent, false, true).keys); return k ? v3(k) : 'Vector3.INF'; }).join(', ');
const tab = (name: string, ls: string[], f: (k: Record<string, V3>) => V3 | undefined): string => `const ${name} := {\n${ls.map((l) => `\t"${l}": [${each(l, f)}],`).join('\n')}\n}\n`;
writeFileSync('godot/scripts/act2/crier_fight_at.gd', `## WRITTEN BY tools/crier_fight_bake.ts, never by hand: for each picture of a move, tiles before him, tiles to his left, picture dots up: the middle of his trumpet's rim
## (RIM, straight), and as he empties it (POUR, by how it is bent; POUR_WAY: a tile further out of it), his handbell's mouth (HAND), the middle of the great bell (BELL), his mouth (MOUTH). FPS, LONG: how fast each list plays and how long it is.
extends RefCounted
${tab('RIM', ['shout'], (k) => k.rim)}const POUR := [${[0, 1, 2].map((q) => `[${each('pour', (k) => k.rim, q)}]`).join(',\n\t')}]\nconst POUR_WAY := [${[0, 1, 2].map((q) => `[${each('pour', (k) => k.way, q)}]`).join(',\n\t')}]\n${tab('HAND', ['toll'], (k) => k.hand)}${tab('BELL', ['heave', 'shout', 'idle', 'walk'], (k) => k.gbell)}${tab('MOUTH', ['die', 'shout'], (k) => k.mouth)}const FPS := {${CF_LISTS.map((l) => `"${l}": ${CF_MOVES[l].fps}.0`).join(', ')}}
const LONG := {${CF_LISTS.map((l) => `"${l}": ${CF_MOVES[l].long}`).join(', ')}}
`);
rmSync(tmp, { recursive: true });
console.log(`${frames.length} pictures, ${sheets.length} sheets, ${cols.length} colours; ${(mem / 1e6).toFixed(1)} MB in memory if all were held, ${(disk / 1e6).toFixed(1)} MB on disk; ${Math.round((performance.now() - t0) / 1000)} s`);
console.log(Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(v / 1e6).toFixed(2)}`).join('  '));
