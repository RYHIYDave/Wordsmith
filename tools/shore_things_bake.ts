// WHAT THE CHAINED ONE'S FIGHT USES ON HIS SHORE, BAKED (src/art/shore_things.ts): godot/assets/shore_anew/things.solid, a sheet of the place's own numbers and what is where on it.
//   npx esbuild tools/shore_things_bake.ts --bundle --platform=node --format=esm --outfile=<tmp>/st.mjs && node <tmp>/st.mjs            bakes it, on four hands
//   ... SET=entrance node <tmp>/st.mjs                                                                                                  what stands about him as he is found (src/art/shore_entrance.ts): entrance.solid
//   ... node <tmp>/st.mjs look <out.png> [names]                                                                                        a sheet to look at, nothing written
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import * as A from '../src/art/solid/world';
import type { Layout } from '../src/art/solid/world';
import { DUSK, SAND, WET, bareShore } from '../src/art/ship_shore';
import * as E from '../src/art/shore_entrance';
import * as T from '../src/art/shore_things';
import { encodePng } from './png.mjs';

const TMP = process.env.WS_TMP ?? 'node_modules/.cache/solid', HANDS = 4, args = process.argv.slice(2);
fs.mkdirSync(TMP, { recursive: true });
type Pic = { w: number; h: number; ax: number; ay: number; c: Uint8Array };
const O: T.V = [24.5, 24.5, 0], OX = 0, OY = 49 * 16;
/** A thing by itself, as the eye sees it; its point is `O` (`up`: so much over the floor). */
function pic(things: Parameters<typeof A.withThings>[0], up = 0): Pic {
  // (what stands in the sand ends where the sand is level)
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const t of things) { const b = t.box; x0 = Math.min(x0, (b[0] - b[4]) * 32); x1 = Math.max(x1, (b[3] - b[1]) * 32); y0 = Math.min(y0, (b[0] + b[1]) * 16 - b[5] * A.ZPX); y1 = Math.max(y1, (b[3] + b[4]) * 16 - b[2] * A.ZPX); }
  x0 = Math.floor(x0); y0 = Math.floor(y0); const w = Math.ceil(x1) - x0 + 1, h = Math.ceil(y1) - y0 + 1, c = new Uint8Array(w * h);
  A.withThings(things, () => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = A.look(x0 + i, y0 + j, false); c[j * w + i] = up || o.z > 0.014 ? o.c : 0; } }, true);
  return { w, h, ax: OX - x0, ay: OY - Math.round(up * A.ZPX) - y0, c };
}
/** (wet sand has no hard lights and no black in it: else a clod is a stone) */
const wetSand = (p: Pic): Pic => { const lit = A.rowOf(SAND, 2), dim = A.rowOf(SAND, 0), wet = A.rowOf(WET, 2); for (let i = 0; i < p.c.length; i++) { const n = p.c[i]; if (n > lit + 6 && n <= lit + 8) p.c[i] = lit + 6; else if (n >= dim && n < dim + 5) p.c[i] = dim + (n < dim + 3 ? 4 : 5); else if (n > wet + 5 && n <= wet + 8) p.c[i] = wet + 5; } return p; };
const M: T.V = [O[0], O[1], 3];
/** Every picture: its film, which of it, how it is made. */
const ALL: [string, () => Pic][] = [];
const film = (name: string, n: number, f: (i: number) => Pic): void => { for (let i = 0; i < n; i++) ALL.push([name, () => f(i)]); };
export const LEANS = 5, AZ = 16, EL = [-48, 6, 42, 78];
const SET = process.env.SET ?? 'things';
/** (how his arrival is cut: so many pictures as he hauls from HAUL, so many from GO, a second) */
export const HAULS = { from: 0.9, n: 15, fps: 15 }, GOES = { from: 1.9, n: 17, fps: 24 };
if (SET === 'entrance') {
  const Q = (t: T.V): T.V => [O[0] + t[0], O[1] + t[1], 0];
  for (const [name, f] of [['mastL', (t: number) => pic(E.mast(O, 'L', t))], ['mastR', (t: number) => pic(E.mast(O, 'R', t))], ['hull', (t: number) => pic(E.hull(Q([0, 0, 0]), t))]] as [string, (t: number) => Pic][]) {
    film(name, HAULS.n + GOES.n, (i) => f(i < HAULS.n ? HAULS.from + i / HAULS.fps : GOES.from + (i - HAULS.n + 0.5) / GOES.fps));
  }
} else {
film('anchor', 1, () => pic(T.planted(O, 0, 0)));
film('leans', LEANS * 8, (i) => pic(T.planted(O, 0.13 * (1 + Math.floor(i / 8)), ((i % 8) / 8) * Math.PI * 2)));
for (const s of [4, 3, 2, 1]) film(`flail${s}`, AZ * EL.length, (i) => { const a = ((i % AZ) / AZ) * Math.PI * 2, e = (EL[Math.floor(i / AZ)] * Math.PI) / 180; return wetSand(pic(T.anchor(M, [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)], s), 3)); });
for (const s of [4, 3, 2, 1]) film(`lies${s}`, AZ, (i) => wetSand(pic(T.lying(O, (i / AZ) * Math.PI * 2, s))));
film('flame', T.FLAMES, (i) => T.flame(i, 0)); film('flameL', 3, (i) => T.flame(i * 3, -1)); film('flameR', 3, (i) => T.flame(i * 3, 1));
film('splash', T.SPLASHES, T.splash);
film('flail0', AZ, (i) => { const a = (i / AZ) * Math.PI * 2; return pic(T.anchor(M, [Math.cos(a), Math.sin(a), 0.12], 0), 3); });
for (const k of [0, 1, 2, 3]) film(`stake${k}`, 3, (i) => pic(T.stake(O, k, i)));
film('basket', 2, (i) => pic(T.basket(O, i)));
for (const k of [0, 1, 2, 3, 4, 5, 6]) film(`bit${k}`, 8, (i) => wetSand(pic(T.bit(M, k, i), 3)));
film('hole', T.HOLES, T.hole); film('crater', 3, (i) => T.crater(true, i)); film('scar', 3, (i) => T.crater(false, i + 5));
for (const [k, name] of ['lit', 'dark', 'bed', 'pool'].entries()) film(name, 12, (i) => T.dab(k, Math.floor(i / 3), i % 3));
film('mound', 15, (i) => T.mound(Math.floor(i / 5), i)); film('splat', 4, T.splat);
film('bootL', 16, (i) => T.boot(i, -1)); film('bootR', 16, (i) => T.boot(i, 1)); film('clawL', 16, (i) => T.print(i, -1, 1)); film('clawR', 16, (i) => T.print(i, 1, 1));

}

const n0 = 60, L = { w: n0, h: n0, tiles: new Array(n0 * n0).fill(1), cut: [], height: [], stair: [], walk: [], doors: [], rooms: [], props: [], stairs: [], ways: {} } as unknown as Layout;
const cut = (p: Pic): Pic & { x: number; y: number } => {
  let x0 = p.w, x1 = -1, y0 = p.h, y1 = -1;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.c[y * p.w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) x0 = x1 = y0 = y1 = 0;
  const w = x1 - x0 + 1, h = y1 - y0 + 1, c = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) c.set(p.c.subarray((y + y0) * p.w + x0, (y + y0) * p.w + x0 + w), y * w);
  return { w, h, ax: p.ax, ay: p.ay, c, x: x0 - p.ax, y: y0 - p.ay };
};
const which = args[0] === 'look' ? (args[2] ?? '').split(',').filter(Boolean) : args[0] === 'hand' ? (args[2] ?? '').split(',').filter(Boolean) : [];
const wanted = ALL.map((q, i) => ({ q, i })).filter(({ q, i }) => { if (!which.length) return true; const [f, step] = (which.find((w) => w.split(':')[0] === q[0]) ?? '').split(':'); return !!f && (!step || (i - ALL.findIndex((a) => a[0] === f)) % Number(step) === 0); });
if (args[0] === 'hand') {
  const k = Number(args[1]);
  bareShore(L);
  const out = wanted.filter((_, n) => n % HANDS === k).map(({ q, i }) => { const p = cut(q[1]()); return { i, w: p.w, h: p.h, x: p.x, y: p.y, c: Buffer.from(p.c).toString('base64') }; });
  fs.writeFileSync(`${TMP}/${SET}_${k}.json`, JSON.stringify(out));
  process.exit(0);
}
await Promise.all(Array.from({ length: HANDS }, (_, k) => new Promise<void>((ok, no) => { spawn(process.execPath, [process.argv[1], 'hand', String(k), which.join(',')], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`hand ${k}`)) : ok())); })));
bareShore(L);
const P = Array.from({ length: HANDS }, (_, k) => JSON.parse(fs.readFileSync(`${TMP}/${SET}_${k}.json`, 'utf8'))).flat().sort((a, b) => a.i - b.i) as { i: number; w: number; h: number; x: number; y: number; c: string }[];
const W = args[0] === 'look' ? 1500 : 3072, order = P.map((_, i) => i).sort((a, b) => P[b].h - P[a].h), at: number[][] = [];
let X = 0, Y = 0, row = 0;
for (const i of order) { const p = P[i]; if (X + p.w > W) { X = 0; Y += row + 1; row = 0; } at[i] = [X, Y]; X += p.w + 1; row = Math.max(row, p.h); }
const H = Y + row, sheet = new Uint8Array(W * H);
P.forEach((p, i) => { const c = Buffer.from(p.c, 'base64'); for (let y = 0; y < p.h; y++) sheet.set(c.subarray(y * p.w, y * p.w + p.w), (at[i][1] + y) * W + at[i][0]); });
if (args[0] === 'look') {
  const d = Buffer.alloc(W * H * 4), T0 = process.env.DUSK ? DUSK : A.NIGHT, bg = T0[A.rowOf(0, 2) + 5];
  for (let i = 0; i < W * H; i++) { const c = sheet[i] ? T0[sheet[i]] : bg; d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; }
  fs.writeFileSync(args[1], encodePng(W, H, d)); console.log(`${P.length} pictures, ${W} by ${H}`);
} else {
  const films: Record<string, [number, number]> = {};
  ALL.forEach(([n], i) => { if (!films[n]) films[n] = [i, 1]; else films[n][1]++; });
  fs.writeFileSync(`${TMP}/${SET}.json`, JSON.stringify({ w: W, h: H, c: Buffer.from(sheet).toString('base64'), head: { films, pics: P.map((p, i) => [...at[i], p.w, p.h, p.x, p.y]), ...(SET === 'entrance' ? { hauls: HAULS, goes: GOES, at: E.AT } : {}), leans: LEANS, az: AZ, el: EL, rings: Array.from({ length: 1 + LEANS * 8 }, (_, i) => T.pose(i ? 0.13 * (1 + Math.floor((i - 1) / 8)) : 0, (((i - 1) % 8) / 8) * Math.PI * 2).bow.map((q) => Math.round(q * 1000) / 1000)) } }));
  // (as godot_solid_pack.py packs a place: SOLD, the head, one lossless picture)
  console.log(execFileSync('python3', ['-c', `
import base64, gzip, io, json, struct
import numpy as np
from PIL import Image
q = json.load(open('${TMP}/${SET}.json'))
a = np.frombuffer(base64.b64decode(q['c']), dtype=np.uint8).reshape(q['h'], q['w'])
b = io.BytesIO(); Image.fromarray(np.dstack([a, a, a])).save(b, 'WEBP', lossless=True, quality=100, method=6); b = b.getvalue()
q['head']['sheet'] = {'at': [0, len(b)]}
h = json.dumps(q['head'], separators=(',', ':')).encode(); z = gzip.compress(h, 9)
open('godot/assets/shore_anew/${SET}.solid', 'wb').write(b'SOLD' + struct.pack('<II', len(z), len(h)) + z + b)
print(f"${P.length} pictures, {q['w']} by {q['h']}: {q['w'] * q['h'] / 1e6:.1f} MB in memory, {len(b) / 1e6:.2f} MB on disk")
`]).toString().trim());
}
