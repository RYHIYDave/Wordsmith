// THE SHORE'S FOUR BAKED FOR THE GAME (godot/scripts/baked_figure.gd; how they move: src/art/shore_clips.ts): godot/assets/shorefolk/shore_<mob>.json, its sheets, one byte a dot, its colours
// shore_<mob>-pal.png, and lists.json beside them. On four hands.
//   npx esbuild tools/shore_mobs_bake.ts --bundle --platform=node --format=esm --outfile=<tmp>/mb.mjs && WS_TMP=<tmp> node <tmp>/mb.mjs <mob>[,<mob>...]     (LISTS=walk,die only those painted anew)
//   SIDES as baked_figure.gd has them: four (front, back, front turned left, back turned left), or its eight. What a big one does from fewer sides (`FEW`) is shown from the nearest it has.
//   THE HULKBACK AND THE FIGUREHEAD are taken in a move at a time: `groups`, the sheets each side's list lies on.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { CLIPS, SIDES } from '../src/art/shore_clips';
import { RIM_CLEAR } from '../src/art/shore_mobs';
import { O, OY, RIM, colour, pic, ready } from './shore_mob_pic';
import { encodePng } from './png.mjs';

const TMP = process.env.WS_TMP ?? 'node_modules/.cache/solid', DIR = 'godot/assets/shorefolk', HANDS = Number(process.env.HANDS ?? 4), PI = Math.PI;
fs.mkdirSync(TMP, { recursive: true }); fs.mkdirSync(DIR, { recursive: true });
const Y4 = [0, -PI / 2, PI / 2, PI]; // (front, back, front turned left, back turned left)
/** (baked_figure.gd EIGHT_ORDER: front, back, toward, frontL, sideL, backL, away, side; each the way it faces on the floor) */
const Y8 = [0, -PI / 2, PI / 4, PI / 2, (3 * PI) / 4, PI, (-3 * PI) / 4, -PI / 4];
/** Lists painted from fewer than its eight sides: which it has. */
const FEW: Record<string, number[]> = { rest: [0, 3], rise: [0, 3], die: [0, 1, 3, 5], shut: [0, 1, 3, 5], closed: [0, 1, 3, 5], jolt: [0, 1, 3, 5], open: [0, 1, 3, 5] };
const near = (v: number, has: number[]): number => { let b = has[0], e = 9; for (const q of has) { const d = Math.abs(Math.atan2(Math.sin(Y8[q] - Y8[v]), Math.cos(Y8[q] - Y8[v]))); if (d < e - 1e-6) (b = q), (e = d); } return b; };
type Shot = { m: string; l: string; v: number; f: number };
type Got = { w: number; h: number; ax: number; ay: number; c: string };
const file = (s: Shot): string => `${TMP}/mob_${s.m}_${s.l}_${s.v}_${s.f}.json`;
function shots(m: string): { all: Shot[]; at: [number, number, number, Shot][]; lists: string[] } {
  const all: Shot[] = [], at: [number, number, number, Shot][] = [], lists = Object.keys(CLIPS[m]), had = new Map<string, Shot>();
  for (let v = 0; v < SIDES[m]; v++) lists.forEach((l, n) => { const C = CLIPS[m][l], v1 = SIDES[m] === 8 && FEW[l] ? near(v, FEW[l]) : v; for (let f = 0; f < C.n; f++) { let q = f - (f % C.hold); if (C.sharp && f >= C.sharp[0] && f <= C.sharp[1]) q = f; if (!C.loop && f === C.n - 1) q = f; const k = `${l}:${v1}:${q}`; let s = had.get(k); if (!s) { s = { m, l, v: v1, f: q }; had.set(k, s); all.push(s); } at.push([v, n, f, s]); } });
  return { all, at, lists };
}
function paint(s: Shot): void {
  const y = (SIDES[s.m] === 8 ? Y8 : Y4)[s.v], p = pic(CLIPS[s.m][s.l].at(s.f, y, O), s.m === 'eel' ? 'all' : 'him'); let l = p.w, r = -1, t = p.h, b = -1;
  for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) if (p.c[j * p.w + i]) { if (i < l) l = i; if (i > r) r = i; if (j < t) t = j; b = j; }
  if (r < 0) (l = r = t = b = 0);
  const w = r - l + 1, h = b - t + 1, c = Buffer.alloc(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) c[j * w + i] = p.c[(t + j) * p.w + l + i];
  fs.writeFileSync(file(s), JSON.stringify({ w, h, ax: -(p.x0 + l), ay: OY - (p.y0 + t), c: c.toString('base64') } satisfies Got));
}
const grey = (w: number, h: number, d: Buffer): Buffer => {
  const chunk = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(zlib.crc32(o.subarray(4, 8 + b.length)), 8 + b.length); return o; };
  const raw = Buffer.alloc((w + 1) * h); for (let y = 0; y < h; y++) d.copy(raw, y * (w + 1) + 1, y * w, (y + 1) * w);
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
};
function pack(m: string): void {
  const { all, at, lists } = shots(m), lazy = m === 'hulkback' || m === 'figurehead', got = all.map((s) => { const g = JSON.parse(fs.readFileSync(file(s), 'utf8')) as Got; return { ...g, c: Buffer.from(g.c, 'base64') }; });
  const same = new Map<string, number>(), of = got.map((g, i) => { const k = `${lazy ? `${all[i].v}:${all[i].l}:` : ''}${g.w},${g.h},${g.ax},${g.ay}:${zlib.crc32(g.c)}`; if (!same.has(k)) same.set(k, i); return same.get(k)!; });
  // laid tallest first, in shelves; a big one's a sheet for each side's list
  const SHEET = 2048, sheets: { key: string; w: number; h: number; shelves: { y: number; h: number; x: number }[] }[] = [], spot = new Map<number, [number, number, number]>();
  for (const i of [...new Set(of)].sort((a, b) => got[b].h - got[a].h || got[b].w - got[a].w)) {
    const g = got[i], key = lazy ? `${all[i].v}:${all[i].l}` : ''; let done = false;
    for (let n = 0; n < sheets.length && !done; n++) { const s = sheets[n]; if (s.key !== key) continue; let q = s.shelves.find((e) => e.h >= g.h && e.x + g.w <= SHEET); if (!q && s.h + g.h <= SHEET) { q = { y: s.h, h: g.h, x: 0 }; s.shelves.push(q); s.h += g.h; } if (q) { spot.set(i, [n, q.x, q.y]); q.x += g.w; s.w = Math.max(s.w, q.x); done = true; } }
    if (!done) { sheets.push({ key, w: g.w, h: g.h, shelves: [{ y: 0, h: g.h, x: g.w }] }); spot.set(i, [sheets.length - 1, 0, 0]); }
  }
  const name = `shore_${m}`; let bytes = 0, mem = 0, most = 0;
  sheets.forEach((s, n) => { const d = Buffer.alloc(s.w * s.h); for (const [i, [k, x, y]] of spot) if (k === n) { const g = got[i]; for (let j = 0; j < g.h; j++) g.c.copy(d, (y + j) * s.w + x, j * g.w, (j + 1) * g.w); } const png = grey(s.w, s.h, d); bytes += png.length; mem += s.w * s.h; most = Math.max(most, s.w * s.h); fs.writeFileSync(`${DIR}/${name}-${n}.png`, png); });
  const pal = Buffer.alloc(1024); for (let n = 1; n < 256; n++) { const c = colour(n); if (c) pal.set([c[0], c[1], c[2], n === RIM ? RIM_CLEAR : 255], n * 4); } fs.writeFileSync(`${DIR}/${name}-pal.png`, encodePng(256, 1, pal));
  const parts: object[] = [], partOf = new Map<string, number>(), order = [...spot.keys()], num = new Map(order.map((i, k) => [i, k]));
  const frames = order.map((i) => { const g = got[i], q = { w: g.w / 2, h: g.h / 2, ax: g.ax / 2, ay: g.ay / 2, density: 2 }, k = JSON.stringify(q); if (!partOf.has(k)) { partOf.set(k, parts.length); parts.push(q); } const [n, x, y] = spot.get(i)!; return [n, x, y, g.w, g.h, partOf.get(k)]; });
  const idx = new Map(all.map((s, i) => [s, num.get(of[i])!])), groups: Record<string, number[]> = {};
  if (lazy) for (const [v, n, , s] of at) { const k = `${v}:${n}`; for (let q = 0; q < sheets.length; q++) if (sheets[q].key === `${s.v}:${s.l}` && !(groups[k] ??= []).includes(q)) groups[k].push(q); }
  fs.writeFileSync(`${DIR}/${name}.json`, JSON.stringify({ mark: 'godot', figure: name, frames, parts, lens: Array.from({ length: SIDES[m] }, () => lists.map((l) => CLIPS[m][l].n)), at: at.flatMap(([v, n, f, s]) => [v, n, f, idx.get(s)!]), sheets: sheets.map((_, n) => `${name}-${n}.png`), ...(lazy ? { groups } : {}) }));
  const L = fs.existsSync(`${DIR}/lists.json`) ? JSON.parse(fs.readFileSync(`${DIR}/lists.json`, 'utf8')) : {}; L[name] = { sides: SIDES[m], lists: lists.map((l) => ({ name: l, fps: 30 })) }; fs.writeFileSync(`${DIR}/lists.json`, JSON.stringify(L));
  console.log(`${m}: ${all.length} pictures, ${sheets.length} sheets, all of it ${(mem / 1048576).toFixed(1)} MB in memory${lazy ? `, a sheet at most ${(most / 1048576).toFixed(2)} MB` : ''}, on disk ${(bytes / 1048576).toFixed(2)} MB`);
}
const [mobs, hand] = process.argv.slice(2), only = process.env.LISTS?.split(',');
if (hand !== undefined) { ready(); const q = mobs.split(',').flatMap((m) => shots(m).all).filter((s) => !only || only.includes(s.l)); q.forEach((s, i) => { if (i % HANDS === Number(hand)) paint(s); }); }
else {
  const t0 = Date.now(); if (process.env.PACK !== '1') await Promise.all(Array.from({ length: HANDS }, (_, k) => new Promise<void>((ok, no) => { spawn(process.execPath, [process.argv[1], mobs, String(k)], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`hand ${k}: ${c}`)) : ok())); })));
  ready(); for (const m of mobs.split(',')) pack(m); console.log(`${Math.round((Date.now() - t0) / 1000)} s`);
}
