// THE FOUR BEASTS OF THE BROKEN TUSK BAKED FOR THE GAME (godot/scripts/baked_figure.gd; how they move: src/art/troll_way_clips.ts): godot/assets/junglefolk/jungle_<beast>.json, its sheets,
// one byte a dot, its colours jungle-pal.png (all of them the same), and lists.json beside them, with what the game asks besides: `hand`, where the thief's open hand is; `top`, how far
// the turtle's back is moved and which of its pictures; `things`, what is thrown (jungle_things.json). On four hands.
//   npx esbuild tools/troll_way_beasts_bake.ts --bundle --platform=node --format=esm --outfile=<tmp>/jb.mjs && WS_TMP=<tmp> node <tmp>/jb.mjs <beast>[,<beast>...]     (LISTS=walk,die only those painted anew; SIDES=0,2; PACK=0 only
//   painted, PACK=1 only packed)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import zlib from 'node:zlib';
import * as A from '../src/art/solid/world';
import { RIM, TOP, beast, ready } from '../src/art/troll_way_beasts';
import { ENEMY_RIM } from '../src/art/mkit';
import { CLIPS, SAT_ON, YAWS, dots, sidesOf } from '../src/art/troll_way_clips';
import type { Clip } from '../src/art/troll_way_clips';
import { encodePng } from './png.mjs';

const TMP = `${process.env.WS_TMP ?? 'node_modules/.cache/solid'}/jungle`, DIR = 'godot/assets/junglefolk', HANDS = Number(process.env.HANDS ?? 4);
fs.mkdirSync(TMP, { recursive: true }); fs.mkdirSync(DIR, { recursive: true });
type Shot = { m: string; l: string; v: number; f: number };
type Got = { w: number; h: number; ax: number; ay: number; c: string };
const file = (s: Shot): string => `${TMP}/${s.m}_${s.l}_${s.v}_${s.f}.json`;
/** Which frame's picture a frame shows (a picture stands `hold` frames, but where it is `sharp`). */
const shownAt = (C: Clip, f: number): number => { if (C.sharp && f >= C.sharp[0] && f <= C.sharp[1]) return f; const q = f - (f % C.hold); return C.sharp && q >= C.sharp[0] && q <= C.sharp[1] ? C.sharp[1] : q; };
function shots(m: string): { all: Shot[]; at: [number, number, number, Shot][]; lists: string[] } {
  const all: Shot[] = [], at: [number, number, number, Shot][] = [], lists = Object.keys(CLIPS[m]), had = new Map<string, Shot>();
  for (let v = 0; v < sidesOf(m); v++) lists.forEach((l, n) => { const C = CLIPS[m][l]; for (let f = 0; f < C.n; f++) { const q = shownAt(C, f), k = `${l}:${v}:${q}`; let s = had.get(k); if (!s) { s = { m, l, v, f: q }; had.set(k, s); all.push(s); } at.push([v, n, f, s]); } });
  return { all, at, lists };
}
function paint(s: Shot): void {
  const C = CLIPS[s.m][s.l], p = beast(C.at(s.f, s.v), YAWS[s.v] + (C.turn ? C.turn(s.f) : 0), !(s.m === 'things' && /over|torn/.test(s.l)), 0.012, s.m === 'turtle' ? (n) => !TOP.test(n) : undefined); let l = p.w, r = -1, t = p.h, b = -1;
  for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) if (p.c[j * p.w + i]) { if (i < l) l = i; if (i > r) r = i; if (j < t) t = j; b = j; }
  if (r < 0) (l = r = t = b = 0);
  // (what is thrown hangs by its middle: 0.4 over the ground as it is painted; the net by its own, 0.4 up)
  const mid = s.m === 'things' && s.l !== 'over' && s.l !== 'torn' ? 0.4 : 0;
  const w = r - l + 1, h = b - t + 1, c = Buffer.alloc(w * h), up = Math.round((s.m === 'monkey' ? SAT_ON[s.l] ?? 0 : mid) * A.ZPX); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) c[j * w + i] = p.c[(t + j) * p.w + l + i];
  fs.writeFileSync(file(s), JSON.stringify({ w, h, ax: p.ax - l, ay: p.ay - t - up, c: c.toString('base64') } satisfies Got));
}
const grey = (w: number, h: number, d: Buffer): Buffer => {
  const chunk = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(zlib.crc32(o.subarray(4, 8 + b.length)), 8 + b.length); return o; };
  const raw = Buffer.alloc((w + 1) * h); for (let y = 0; y < h; y++) d.copy(raw, y * (w + 1) + 1, y * w, (y + 1) * w);
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
};
function pack(m: string): void {
  const { all, at, lists } = shots(m), got = all.map((s) => { const g = JSON.parse(fs.readFileSync(file(s), 'utf8')) as Got; return { ...g, c: Buffer.from(g.c, 'base64') }; });
  const same = new Map<string, number>(), of = got.map((g, i) => { const k = `${g.w},${g.h},${g.ax},${g.ay}:${zlib.crc32(g.c)}`; if (!same.has(k)) same.set(k, i); return same.get(k)!; });
  // (laid tallest first, in shelves)
  const SHEET = 2048, sheets: { w: number; h: number; shelves: { y: number; h: number; x: number }[] }[] = [], spot = new Map<number, [number, number, number]>();
  for (const i of [...new Set(of)].sort((a, b) => got[b].h - got[a].h || got[b].w - got[a].w)) {
    const g = got[i]; let done = false;
    for (let n = 0; n < sheets.length && !done; n++) { const s = sheets[n]; let q = s.shelves.find((e) => e.h >= g.h && e.x + g.w <= SHEET); if (!q && s.h + g.h <= SHEET) { q = { y: s.h, h: g.h, x: 0 }; s.shelves.push(q); s.h += g.h; } if (q) { spot.set(i, [n, q.x, q.y]); q.x += g.w; s.w = Math.max(s.w, q.x); done = true; } }
    if (!done) { sheets.push({ w: g.w, h: g.h, shelves: [{ y: 0, h: g.h, x: g.w }] }); spot.set(i, [sheets.length - 1, 0, 0]); }
  }
  const name = `jungle_${m}`; let bytes = 0, mem = 0;
  for (const f of fs.readdirSync(DIR)) if (new RegExp(`^${name}-\\d+\\.png$`).test(f)) fs.rmSync(`${DIR}/${f}`);
  sheets.forEach((s, n) => { const d = Buffer.alloc(s.w * s.h); for (const [i, [k, x, y]] of spot) if (k === n) { const g = got[i]; for (let j = 0; j < g.h; j++) g.c.copy(d, (y + j) * s.w + x, j * g.w, (j + 1) * g.w); } const b = grey(s.w, s.h, d); fs.writeFileSync(`${DIR}/${name}-${n}.png`, b); bytes += b.length; mem += s.w * s.h; });
  const parts: object[] = [], partOf = new Map<string, number>(), order = [...spot.keys()], num = new Map(order.map((i, k) => [i, k]));
  const frames = order.map((i) => { const g = got[i], q = { w: g.w / 2, h: g.h / 2, ax: g.ax / 2, ay: g.ay / 2, density: 2 }, k = JSON.stringify(q); if (!partOf.has(k)) { partOf.set(k, parts.length); parts.push(q); } const [n, x, y] = spot.get(i)!; return [n, x, y, g.w, g.h, partOf.get(k)!]; });
  const idx = new Map(all.map((s, i) => [s, num.get(of[i])!]));
  fs.writeFileSync(`${DIR}/${name}.json`, JSON.stringify({ mark: 'godot', figure: name, sheets: sheets.map((_, n) => `${name}-${n}.png`), frames, parts, lens: YAWS.slice(0, sidesOf(m)).map(() => lists.map((l) => CLIPS[m][l].n)), at: at.flatMap(([v, n, f, s]) => [v, n, f, idx.get(s)!]) }));
  const L = fs.existsSync(`${DIR}/lists.json`) ? JSON.parse(fs.readFileSync(`${DIR}/lists.json`, 'utf8')) : {}, r1 = (q: number): number => Math.round(q); L[name] = { sides: sidesOf(m), lists: lists.map((l) => ({ name: l, fps: 30 })) };
  // (what the game asks besides: by list, by side, frame by frame)
  for (const l of lists) { const C = CLIPS[m][l], fr = Array.from({ length: C.n }, (_, f) => shownAt(C, f)); if (C.hand) (L[name].hand ??= {})[l] = YAWS.map((_, v) => fr.map((f) => { const [x, y] = dots(C.hand!(f, v), v); return [r1(x), r1(y + (m === 'monkey' ? SAT_ON[l] ?? 0 : 0) * A.ZPX)]; })); if (C.top) (L[name].top ??= {})[l] = YAWS.map((_, v) => fr.map((f) => { const [o, k] = C.top!(f), [x, y] = dots(o, v); return [r1(x), r1(y), k]; })); }
  fs.writeFileSync(`${DIR}/lists.json`, JSON.stringify(L));
  const pal = Buffer.alloc(1024); for (let n = 1; n < 256; n++) { const c = A.NIGHT[n] as [number, number, number] | undefined, e = [1, 3, 5].map((k) => parseInt(ENEMY_RIM.slice(k, k + 2), 16)); if (n === RIM) pal.set([...e, 235], n * 4); else if (c) pal.set([c[0], c[1], c[2], 255], n * 4); } fs.writeFileSync(`${DIR}/jungle-pal.png`, encodePng(256, 1, pal));
  console.log(`${m}: ${all.length} pictures, ${sheets.length} sheets, ${(mem / 1048576).toFixed(2)} MB in memory, on disk ${(bytes / 1048576).toFixed(2)} MB`);
}
const [mobs, hand] = process.argv.slice(2), only = process.env.LISTS?.split(','), sides = process.env.SIDES?.split(',').map(Number);
if (hand !== undefined) { ready(); mobs.split(',').flatMap((m) => shots(m).all).filter((s) => (!only || only.includes(s.l)) && (!sides || sides.includes(s.v))).forEach((s, i) => { if (i % HANDS === Number(hand)) paint(s); }); }
else {
  const t0 = Date.now(); if (process.env.PACK !== '1') await Promise.all(Array.from({ length: HANDS }, (_, k) => new Promise<void>((ok, no) => { spawn(process.execPath, [process.argv[1], mobs, String(k)], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`hand ${k}: ${c}`)) : ok())); })));
  ready(); if (process.env.PACK !== '0') for (const m of mobs.split(',')) pack(m); console.log(`${Math.round((Date.now() - t0) / 1000)} s`);
}
