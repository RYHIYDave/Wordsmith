// THE RAT KING'S ENTRANCE, BAKED FOR GODOT (src/art/ratking_scene.ts; played by godot/scripts/boss_cines/ratking.gd). A figure of its
// own: nothing of his fight's files is opened.      npx tsx tools/bake_ratking_entrance.ts      (some seconds; run again, the same bytes)
// Makes godot/assets/monsters/ratking_entrance.json: his list `scene` at 30 a second (`idle`: nothing there yet), `over`: for each of its
// frames the pictures laid over him (his tail to the iron, in strips; the small one on the King); `gate`: [from when, picture] of the grating;
// `pics`: what flies and what runs; and its sheets, and godot/scripts/ratking_entrance_times.gd. Then: godot --headless --path godot --import
import { existsSync, unlinkSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { ENEMY_RIM } from '../src/art/mkit';
import { Comp, add, mul, placedBits } from '../src/art/ratking_parts';
import * as G from '../src/art/ratking_grate';
import * as B from '../src/art/ratking_giant';
import * as H from '../src/art/ratking_herald';
import * as K from '../src/art/ratking_knot';
import * as Q from '../src/art/ratking_scene';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';

const DIR = 'godot/assets/monsters';
const NAME = 'ratking_entrance';
const SHEET = 2048;
const T = Q.T;
const pics: { px: Px; part: Record<string, unknown> }[] = [];
const seen = new Map<string, number>();
/** A picture trimmed to what is on it and kept, once; `ax`, `ay` its floor point in dots, `D` dots to a world length. */
function keep(px: Px, ax: number, ay: number, D: number): number {
  let x0 = px.w, y0 = px.h, x1 = -1, y1 = -1;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) { x0 = y0 = 0; x1 = y1 = 1; }
  if (x0 === 0 || y0 === 0 || x1 === px.w - 1 || y1 === px.h - 1) if (px.w > 4 && px.w > 350) console.log(`  cut by its own edge: ${px.w}x${px.h} at ${x0},${y0},${x1},${y1}`);
  const o = new Px(x1 - x0 + 1, y1 - y0 + 1);
  for (let y = 0; y < o.h; y++) o.d.set(px.d.subarray(((y + y0) * px.w + x0) * 4, ((y + y0) * px.w + x1 + 1) * 4), y * o.w * 4);
  const d = D * 2;
  const part = { w: o.w / d, h: o.h / d, ax: (ax - x0) / d, ay: (ay - y0) / d, density: d, lights: [] };
  const key = JSON.stringify(part) + Buffer.from(o.d.buffer, o.d.byteOffset, o.d.length).toString('base64');
  const was = seen.get(key);
  if (was !== undefined) return was;
  pics.push({ px: o, part });
  seen.set(key, pics.length - 1);
  return pics.length - 1;
}
const copy = (p: Px, f: (x: number, y: number) => boolean): Px => {
  const o = new Px(p.w, p.h);
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (f(x, y)) { const i = (y * p.w + x) * 4; o.d.set(p.d.subarray(i, i + 4), i); }
  return o;
};
/** The rest of his tail, in upright strips: a thing that lies aslant takes a quarter of the room so. */
const cuts = (p: Px, mine: (x: number, y: number) => boolean, ax: number, ay: number, D: number): number[] => {
  const W = Math.round(22 * D);
  const out: number[] = [];
  for (let x0 = 0; x0 < p.w; x0 += W) {
    let any = false;
    const o = copy(p, (x, y) => { const on = x >= x0 && x < x0 + W && !mine(x, y) && p.d[(y * p.w + x) * 4 + 3] > 0; any = any || on; return on; });
    if (any) out.push(keep(o, ax, ay, D));
  }
  return out;
};
/** The moment painted for a moment: how many pictures a second each stretch is worth. */
const RATES: [number, number, number][] = [[0, T.STOP + 0.1, 15], [T.STOP + 0.1, T.STEP, 10], [T.STEP, T.SQUEAK - 0.12, 15], [T.SQUEAK - 0.12, T.FACE + 0.1, 30], [T.FACE + 0.1, T.BURST, 15], [T.BURST, T.REAR, 24], [T.REAR, T.DROP - 0.1, 12], [T.DROP - 0.1, T.SLAM + 0.05, 30], [T.SLAM + 0.05, T.GONE, 12]];
const at = (t: number): number => { for (const [a, b, r] of RATES) if (t < b - 1e-6) return a + Math.floor((t - a) * r + 1e-6) / r; return T.GONE; };
const DK = 1.25;

const N = Math.round(T.GONE * 30) + 1;
const scene: number[] = [];
const over: number[][] = [];
const done = new Map<number, [number, number[]]>();
for (let i = 0; i < N; i++) {
  const t = at(i / 30);
  if (!done.has(t)) {
    if (t < T.BURST) {
      const D = t < T.TAKE ? 3.1 : 3;
      const s = Q.small(t);
      const w = Math.round(250 * D), h = Math.round(150 * D);
      const ax = Math.round(40 * D), ay = Math.round(85 * D);
      const c = new Comp(w, h, ax, ay, D);
      c.add(placedBits(H.heraldBits(s.P), s.at, s.yaw, Q.S));
      // (no more of his tail than comes out between the bars, but while he is behind them himself)
      const iron = t < T.OUT ? -999 : G.bulged(8, 28, Q.bulgeAt(t))[0] + 1.5;
      c.add(H.tailOf(s.tail, 1.15 * Q.S, 1.0 * Q.S, 80).filter((b) => b.shape.k !== 'rod' || b.shape.a[0] > iron));
      const p = c.done(ENEMY_RIM);
      // (his own picture: he and as much of his tail as is about him; the rest of the tail another)
      const m = c.st.at(mul(add(s.at, [0, 0, 24]), D));
      const mine = (x: number, y: number): boolean => Math.abs(x - m[0]) < 33 * D && Math.abs(y - m[1]) < 40 * D;
      const f = c.st.at(mul(Q.STAND, D));
      done.set(t, [keep(copy(p, mine), f[0], f[1], D), cuts(p, mine, f[0], f[1], D)]);
    } else {
      const D = t > T.REARED + 0.14 && t < T.DROP - 0.12 ? 1.8 : DK;
      const w = Math.round(470 * D), h = Math.round(380 * D), ax = Math.round(70 * D), ay = Math.round(240 * D);
      const mk = (): Comp => new Comp(w, h, ax, ay, D);
      const king = mk();
      if (t < T.REAR) G.archInto(king, { broke: 1 });
      Q.beastInto(king, t);
      Q.lit(king, t);
      const kp = king.done(ENEMY_RIM);
      const f = king.st.at(mul(Q.STAND, D));
      // (the wall's stones are the grating's picture's: here they only hide him)
      const kpic = keep(kp, f[0], f[1], D);
      const both = mk();
      Q.beastInto(both, t);
      const n0 = both.count();
      Q.riderInto(both, t);
      Q.lit(both, t, n0);
      const bp = both.done(ENEMY_RIM);
      const own = both.near(n0, 1);
      done.set(t, [kpic, [keep(copy(bp, own), f[0], f[1], D)]]);
    }
  }
  const [a, b] = done.get(t)!;
  scene.push(a);
  over.push(b);
}
// --- the grating ---
const gatePic = (D: number, f: (c: Comp) => void): number => { const c = new Comp(Math.round(230 * D), Math.round(200 * D), Math.round(90 * D), Math.round(140 * D), D); f(c); return keep(c.done(null), Math.round(90 * D), Math.round(140 * D), D); };
const arch = gatePic(3, (c) => G.archInto(c));
const bars = gatePic(3, (c) => c.add(G.barBits(0), { shade: 0.9 }));
const gate: [number, number][] = [];
for (let t = T.TAKE + 0.1; t < T.BURST - 1e-6; t += 0.1) {
  const b = Q.bulgeAt(t);
  gate.push([+t.toFixed(3), gatePic(2.4, (c) => { G.archInto(c, { crack: Math.min(0.9, b / 30) }); c.add(G.barBits(b), { shade: 0.95 }); K.behindBars(c, (y, z) => G.bulged(y, z, b)[0], Q.eyesAt(t)); })]);
}
const hole = gatePic(2, (c) => { G.archInto(c, { broke: 1, crack: 1 }); G.BARS_Y.forEach((y, i) => { if (i % 3 !== 1) c.add(G.tornBar(`t${i}`, y * 1.2, i % 2 === 0, 120, Math.sign(y || 1) * 0.6)); }); });
// --- what flies, and what runs ---
const none = keep(new Px(4, 4), 2, 2, 1);
const small = (D: number, f: (c: Comp) => void): number => { const c = new Comp(Math.round(120 * D), Math.round(120 * D), Math.round(60 * D), Math.round(60 * D), D); f(c); return keep(c.done(null), Math.round(60 * D), Math.round(60 * D), D); };
const flies = [
  ...([[46, 9], [36, -7], [28, 5], [40, 12]] as [number, number][]).map(([l, b], i) => small(2, (c) => c.add(G.flying(`f${i}`, [0, 0, 0], [0.7, i % 2 ? 0.7 : -0.5, 0.2], l, b)))),
  ...[8, 6, 4.5, 3.5].map((r, i) => small(2, (c) => c.add(G.stoneBit(`s${i}`, [0, 0, 0], r, i + 2)))),
];
const strip = [0, 1, 2, 3].map((i) => small(3.6, (c) => { const P = H.READING.strip!; const a = i * 0.8; c.add(placedBits(H.stripBits({ c: [0, 0, 0], u: mul(P.u, 1), v: [3.6 * Math.cos(a), 0.4, 3.6 * Math.sin(a) + 0.6], curl: 1.4 - 0.4 * i }), [0, 0, 0], 20 * i, Q.S)); }));
/** One rat running, four ways (toward the screen's right-down, right-up, left-up, left-down), six pictures of its round. */
const WAYS: V3[] = [[1, 0, 0], [0, 1, 0], [-1, 0, 0], [0, -1, 0]];
const runs = WAYS.map((w) => Array.from({ length: 6 }, (_, k) => small(1.5, (c) => c.add(B.runner(w, k / 6)))));

// --- sheets ---
const order = pics.map((_, i) => i).sort((a, b) => pics[b].px.h - pics[a].px.h || a - b);
const sheets: { rows: { y: number; h: number; x: number }[]; at: [number, number, number][]; high: number }[] = [];
const frames: number[][] = pics.map(() => []);
for (const i of order) {
  const w = pics[i].px.w + 1, h = pics[i].px.h + 1;
  for (let k = 0; ; k++) {
    if (k === sheets.length) sheets.push({ rows: [], at: [], high: 0 });
    const sh = sheets[k];
    let row = sh.rows.find((r) => r.h >= h && r.x + w <= SHEET);
    if (!row && sh.high + h <= SHEET) { row = { y: sh.high, h, x: 0 }; sh.rows.push(row); sh.high += h; }
    if (!row) continue;
    frames[i] = [k, row.x, row.y, w - 1, h - 1, i];
    sh.at.push([i, row.x, row.y]);
    row.x += w;
    break;
  }
}
let raw = 0;
const names = sheets.map((sh, k) => {
  const px = new Px(Math.max(...sh.at.map(([i, x]) => x + pics[i].px.w)), sh.high);
  for (const [i, x, y] of sh.at) { const p = pics[i].px; for (let r = 0; r < p.h; r++) px.d.set(p.d.subarray(r * p.w * 4, (r + 1) * p.w * 4), ((y + r) * px.w + x) * 4); }
  raw += px.d.length;
  writeFileSync(`${DIR}/${NAME}-${k}.png`, Buffer.from(encodePng(px.w, px.h, px.d)));
  return `${NAME}-${k}.png`;
});
for (let k = names.length; existsSync(`${DIR}/${NAME}-${k}.png`); k++) unlinkSync(`${DIR}/${NAME}-${k}.png`);
const lists: [string, number, number[]][] = [['idle', 10, [none]], ['scene', 30, scene]];
const lens = Array.from({ length: 8 }, (_, s) => (s === 0 ? lists.map((l) => l[2].length) : []));
const where: number[] = [];
lists.forEach(([, , fr], li) => fr.forEach((f, i) => where.push(0, li, i, f)));
const info = { [NAME]: { sides: 8, lists: lists.map(([n, fps]) => ({ name: n, fps })) } };
writeFileSync(`${DIR}/${NAME}.json`, JSON.stringify({ figure: NAME, sheets: names, frames, parts: pics.map((p) => p.part), lens, at: where, info, over, gate, pics: { arch: [arch], bars: [bars], hole: [hole], flies, strip, ...Object.fromEntries(runs.map((r, i) => [`run${i}`, r])) }, stand: [Q.STAND[0] / 39.19, Q.STAND[1] / 39.19] }));
const sizeOf = (l: number[]): string => { const u = [...new Set(l)]; return `${u.length} pictures ${(u.reduce((a, i) => a + pics[i].px.d.length, 0) / 1e6).toFixed(1)} MB`; };
console.log(`${NAME}: ${pics.length} pictures on ${names.length} sheets, ${(raw / 1e6).toFixed(1)} MB raw; before the burst ${sizeOf(scene.slice(0, Math.round(T.BURST * 30)))}, tail ${sizeOf(over.slice(0, Math.round(T.BURST * 30)).flat())}; the King ${sizeOf(scene.slice(Math.round(T.BURST * 30)))}, on him ${sizeOf(over.slice(Math.round(T.BURST * 30)).flat())}; gate ${sizeOf(gate.map((g) => g[1]))}`);
writeFileSync('godot/scripts/ratking_entrance_times.gd', `## WRITTEN BY tools/bake_ratking_entrance.ts, never by hand: the times of the Rat King's entrance as drawn, seconds (src/art/ratking_scene.ts).\nextends RefCounted\n\n${Object.entries(T).map(([n, v]) => `const ${n} := ${(v as number).toFixed(4)}\n`).join('')}`);
