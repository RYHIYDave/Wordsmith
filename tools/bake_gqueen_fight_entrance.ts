// THE QUEEN OF GLASS COMES IN AS SHE FIGHTS, BAKED FOR GODOT (src/art/gqueen_fight_entrance.ts; played by godot/scripts/boss_cines/gqueen_anew.gd), as
// tools/bake_gqueen_entrance.ts bakes today's: a figure of its own, let go of as her fight begins; nothing of her fight's files is opened.
//   npx tsx tools/bake_gqueen_fight_entrance.ts     (run again, the same bytes). Then: godot --headless --path godot --import
// Makes godot/assets/monsters/gqueen_fight_entrance.json and its sheets, and godot/scripts/gqueen_fight_entrance_times.gd. HER GLASSES are the fight's own
// (tools/gqueen_things.py: `g` the great one, `p` those along the wall): here only what is seen in them, and how they break: in SLABS, large, uneven,
// each tipped its own way and each with its own piece of the hall in it. No rays, no rings.
//   tools/gqueen_hall_floor.png: her hall's own floor, before her glass, laid out flat (out from it, along it; 32 dots to a tile), as the game shows it.
import { existsSync, unlinkSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { Px } from '../src/engine/px';
import { hash } from '../src/art/kit';
import * as E from '../src/art/gqueen_fight_entrance';
import { QA_CANVAS } from '../src/art/gqueen_anew';
import { paintFight } from '../src/art/gqueen_fight';
import { GRID } from '../src/art/skeleton';
import { encodePng } from './png.mjs';

const DIR = 'godot/assets/monsters', NAME = 'gqueen_fight_entrance', SHEET = 2048;
type RGB = [number, number, number];
// --- pictures on sheets -------------------------------------------------------------------------------------------------------------------------------
const pics: { px: Px; ax: number; ay: number }[] = [], seen = new Map<string, number>();
/** A picture cut to what is in it, its foot at (ax, ay); -1 where there is nothing. */
const put = (px: Px, ax: number, ay: number): number => {
  let [x0, y0, x1, y1] = [px.w, px.h, -1, -1];
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3] > 0) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  if (x1 < 0) return -1;
  const c = new Px(x1 - x0 + 1, y1 - y0 + 1);
  for (let y = y0; y <= y1; y++) c.d.set(px.d.subarray((y * px.w + x0) * 4, (y * px.w + x1 + 1) * 4), (y - y0) * c.w * 4);
  const key = `${c.w},${ax - x0},${ay - y0}:${Buffer.from(c.d.buffer, c.d.byteOffset, c.d.length).toString('base64')}`, was = seen.get(key);
  if (was !== undefined) return was;
  pics.push({ px: c, ax: ax - x0, ay: ay - y0 }); seen.set(key, pics.length - 1);
  return pics.length - 1;
};
function write(): { frames: number[][]; sheets: string[]; raw: number } {
  const order = pics.map((_, i) => i).sort((a, b) => pics[b].px.h - pics[a].px.h || a - b), frames: number[][] = [], sh: { rows: { y: number; h: number; x: number }[]; at: number[][]; high: number }[] = [];
  for (const i of order) {
    const { w, h } = pics[i].px;
    for (let k = 0; ; k++) {
      if (k === sh.length) sh.push({ rows: [], at: [], high: 0 });
      let row = sh[k].rows.find((r) => r.h >= h && r.x + w <= SHEET);
      if (!row && sh[k].high + h <= SHEET) { row = { y: sh[k].high, h, x: 0 }; sh[k].rows.push(row); sh[k].high += h; }
      if (!row) continue;
      frames[i] = [k, row.x, row.y, w, h, i]; sh[k].at.push([i, row.x, row.y]); row.x += w;
      break;
    }
  }
  let raw = 0;
  const sheets = sh.map((s, k) => {
    const wide = Math.max(...s.at.map(([i, x]) => x + pics[i].px.w)), px = new Px(wide, s.high);
    for (const [i, x, y] of s.at) { const p = pics[i].px; for (let r = 0; r < p.h; r++) px.d.set(p.d.subarray(r * p.w * 4, (r + 1) * p.w * 4), ((y + r) * wide + x) * 4); }
    raw += px.d.length;
    writeFileSync(`${DIR}/${NAME}-${k}.png`, Buffer.from(encodePng(px.w, px.h, px.d)));
    return `${NAME}-${k}.png`;
  });
  for (let k = sheets.length; existsSync(`${DIR}/${NAME}-${k}.png`); k++) unlinkSync(`${DIR}/${NAME}-${k}.png`);
  return { frames, sheets, raw };
}

// --- the hall, as her glass has it ----------------------------------------------------------------------------------------------------------------------
const PATCH = 'tools/gqueen_hall_floor.png';
const patch = existsSync(PATCH) ? (() => { const o = execFileSync('python3', ['-c', `import sys;from PIL import Image;i=Image.open('${PATCH}').convert('RGB');sys.stdout.buffer.write(i.width.to_bytes(4,'little')+i.height.to_bytes(4,'little')+i.tobytes())`], { maxBuffer: 1 << 26 }); return { w: o.readUInt32LE(0), h: o.readUInt32LE(4), d: o.subarray(8) }; })() : null;
/** The hall's floor `r` tiles out from her glass, `s` along it. */
function floor(r: number, s: number): RGB {
  if (patch) { const x = Math.floor(r * 32), y = Math.floor(s * 32 + patch.h / 2); if (x >= 0 && y >= 0 && x < patch.w && y < patch.h) { const i = (y * patch.w + x) * 3; return [patch.d[i], patch.d[i + 1], patch.d[i + 2]]; } }
  const dark = (Math.floor(r) + Math.floor(s + 20)) % 2 === 0;
  return Math.abs(s) < 1.6 ? [62, 38, 108] : dark ? [78, 78, 112] : [104, 104, 142];
}
/** What is in a glass that stands along its wall, `u` dots across from its middle, `v` up from its foot: the hall's floor, turned over, sinking into dark. */
function hall(u: number, v: number): RGB {
  const X = u, Y = -v - 0.5 * u, r = -(X / 32 + Y / 16) / 2, s = (Y / 16 - X / 32) / 2, c = floor(Math.max(0, r), s), k = Math.max(0, Math.min(1, (r - 0.4) / 5.4)), q = Math.floor(k * 6) / 6;
  const deep: RGB = [10, 12, 36], tint: RGB = [0.62, 0.68, 0.92];
  return c.map((n, i) => Math.round(n * tint[i] * (1 - q) + deep[i] * q)) as RGB;
}
// --- slabs ----------------------------------------------------------------------------------------------------------------------------------------------
type Pt = [number, number];
interface Slab { p: Pt[]; c: Pt; area: number; i: number }
/** the glass of a pane: `W` wide, `H` high under its arch (tools/gqueen_things.py glass) */
const outline = (W: number, H: number): Pt[] => [[-W / 2, 0], [W / 2, 0], ...Array.from({ length: 11 }, (_, i): Pt => { const t = (Math.PI * i) / 10; return [(W / 2) * Math.cos(t), H - W * 0.4 + W * 0.4 * Math.sin(t)]; })];
const areaOf = (p: Pt[]): number => Math.abs(p.reduce((q, a, i) => { const b = p[(i + 1) % p.length]; return q + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
const middle = (p: Pt[]): Pt => [p.reduce((q, a) => q + a[0], 0) / p.length, p.reduce((q, a) => q + a[1], 0) / p.length];
/** Broken `n` times: each time a great piece goes across, never through one point, so that no two breaks make a star. */
function slabs(W: number, H: number, n: number, seed: number): Slab[] {
  let all: Pt[][] = [outline(W, H)];
  for (let k = 0; k < n; k++) {
    all.sort((a, b) => areaOf(b) - areaOf(a));
    // (now and then the second: so one stays great)
    const at = k > 2 && hash(k, 1, seed) > 0.55 ? 1 : 0, p = all.splice(at, 1)[0], [cx, cy] = middle(p);
    const w = Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0])), h = Math.max(...p.map((q) => q[1])) - Math.min(...p.map((q) => q[1]));
    const a = (h > w * 1.1 ? 0 : Math.PI / 2) + (hash(k, 2, seed) - 0.5) * 1.7, o = (hash(k, 3, seed) - 0.5) * 0.42 * Math.min(w, h), N: Pt = [-Math.sin(a), Math.cos(a)], d = N[0] * cx + N[1] * cy + o;
    const side = (s: number): Pt[] => { const out: Pt[] = []; p.forEach((q, i) => { const z = p[(i + 1) % p.length], e = s * (N[0] * q[0] + N[1] * q[1] - d), f = s * (N[0] * z[0] + N[1] * z[1] - d); if (e >= 0) out.push(q); if (e * f < 0) { const g = e / (e - f); out.push([q[0] + (z[0] - q[0]) * g, q[1] + (z[1] - q[1]) * g]); } }); return out; };
    all.push(side(1), side(-1));
  }
  return all.filter((p) => p.length > 2).map((p, i) => ({ p, c: middle(p), area: areaOf(p), i }));
}
/** How far inside a slab a point is (dots), and which of its edges is nearest: the way that edge looks. */
function inside(p: Pt[], x: number, y: number): [number, Pt] {
  let best = 1e9, n: Pt = [0, 0]; const turn = Math.sign(p.reduce((q, a, i) => { const b = p[(i + 1) % p.length]; return q + a[0] * b[1] - b[0] * a[1]; }, 0));
  p.forEach((a, i) => { const b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 0.01) return; const d = (turn * (dx * (y - a[1]) - dy * (x - a[0]))) / l; if (d < best) { best = d; n = [(turn * dy) / l, (-turn * dx) / l]; } });
  return [best, n];
}
const clip = (v: number): number => Math.max(0, Math.min(255, Math.round(v)));
/** A pane, a dot at a time: `W`, `H` its glass; `slope` how its foot runs on the screen; its anchor as tools/gqueen_things.py has it. */
function pane(W: number, H: number, slope: number, fn: (u: number, v: number) => RGB | null): Px {
  const o = outline(W, H), w = W + 22, h = H + 45 + Math.ceil(0.5 * w) + 2, ax = w >> 1, ay = Math.round(h - 2 - 0.25 * w), px = new Px(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x + 0.5 - ax, v = slope * u - (y + 0.5 - ay) - 5; if (inside(o, u, v)[0] < -0.6) continue; const c = fn(u, v); if (c) { px.d.set([...c, 255], (y * w + x) * 4); } }
  return px;
}
const anchor = (px: Px): [number, number] => [px.w >> 1, Math.round(px.h - 2 - 0.25 * px.w)];
const BLACK: RGB = [5, 6, 20], EDGE: RGB = [206, 218, 248];
/** Broken, its slabs still in it: each has slid a little and leans its own way, so that what is in it does not meet its neighbour's. */
function broken(W: number, H: number, n: number, seed: number, slope: number, see: (u: number, v: number) => RGB, dim = 1, lost = 0): Px {
  const S = slabs(W, H, n, seed);
  return pane(W, H, slope, (u, v) => {
    for (const s of S) {
      const r = (k: number): number => hash(s.i, k, seed), a = (r(1) - 0.5) * 0.16, x = u - s.c[0] - (r(2) - 0.5) * 4, y = v - s.c[1] - (r(3) - 0.6) * 5, X = s.c[0] + x * Math.cos(a) - y * Math.sin(a), Y = s.c[1] + x * Math.sin(a) + y * Math.cos(a), [d, e] = inside(s.p, X, Y);
      if (d < 0.9) continue;
      if (r(4) < lost) return BLACK;
      const lit = -e[0] * 0.6 + e[1] * 0.8;
      if (d < 2 && lit > 0.35) return EDGE.map((q) => q * (0.55 + 0.45 * dim)) as RGB;
      if (d < 2.4 && lit < -0.3) return [20, 24, 58];
      // (leaned back it has the far floor in it, leaned over the near one; toward the windows it is pale)
      const lean = (r(5) - 0.5) * 78, tone = (r(6) > 0.78 ? 1.75 : 0.62 + 0.7 * r(7)) * dim, c = see(X + (r(8) - 0.5) * 60, Math.max(2, Y + lean)), up = r(6) > 0.78 ? 26 * dim : 0;
      return c.map((q, i) => clip(q * tone + up * [0.8, 0.95, 1.3][i])) as RGB;
    }
    return BLACK;
  });
}
// --- the great glass out with her: its slabs, turning as they go, and lying ------------------------------------------------------------------------------
const GW = 98, GH = 146, FLY = 27;
const GREAT = slabs(GW, GH, 11, 7213), BC = { w: 520, h: 420, ax: 230, ay: 270 };
type M3 = [number, number, number][];
const mul = (a: M3, b: M3): M3 => a.map((r) => [0, 1, 2].map((j) => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j]) as [number, number, number]);
const rot = (ax: number, a: number): M3 => { const c = Math.cos(a), s = Math.sin(a); return ax === 0 ? [[1, 0, 0], [0, c, -s], [0, s, c]] : ax === 1 ? [[c, 0, s], [0, 1, 0], [-s, 0, c]] : [[c, -s, 0], [s, c, 0], [0, 0, 1]]; };
function burst(t: number): Px {
  const px = new Px(BC.w, BC.h);
  const list = GREAT.map((s) => {
    const r = (k: number): number => hash(s.i, k, 611), cy = s.c[0] / GRID, cz = s.c[1], g = 420, vx = 46 + 90 * r(1), vy = cy * (1.5 + 1.6 * r(2)) + (cy < 0 ? -34 : 34), vz = 70 + 130 * r(3) + cz * 0.35;
    const land = (vz + Math.sqrt(vz * vz + 2 * g * Math.max(1, cz - 1.5))) / g, q = Math.min(t, land), z = Math.max(1.5, cz + vz * q - (g * q * q) / 2), k = Math.min(1, t / land), over = Math.PI / 2 * (r(4) > 0.5 ? 1 : 3) * k ** 1.15;
    // (flat on the floor as it comes down)
    const R = mul(rot(2, (r(5) - 0.5) * 2.4 * k), mul(rot(1, over), rot(0, (r(6) - 0.5) * 2.2 * Math.sin(Math.PI * k) + (r(7) - 0.5) * 0.5 * k)));
    return { s, R, at: [vx * q, cy + vy * q * 0.62, z] as RGB, lies: t >= land };
  }).sort((a, b) => (a.lies === b.lies ? a.at[0] - a.at[1] - (b.at[0] - b.at[1]) : a.lies ? -1 : 1));
  for (const { s, R, at, lies } of list) {
    // (its own plane: across is y, up is z)
    const U = [R[0][1], R[1][1], R[2][1]].map((v) => v / GRID), V = [R[0][2], R[1][2], R[2][2]], n = [R[0][0], R[1][0], R[2][0]];
    const sx = (p: number[]): number => GRID * (p[0] + p[1]), sy = (p: number[]): number => GRID * 0.5 * (p[0] - p[1]) - p[2];
    const a = sx(U), b = sx(V), c = sy(U), d = sy(V), det = a * d - b * c, ox = BC.ax + sx(at), oy = BC.ay + sy(at);
    if (Math.abs(det) < 0.06) continue;
    const pts = s.p.map(([u, v]) => { const x = u - s.c[0], y = v - s.c[1]; return [ox + a * x + b * y, oy + c * x + d * y]; });
    const shine = Math.abs(n[0] * 0.52 - n[1] * 0.3 + n[2] * 0.8), tone = 0.5 + 0.95 * shine, white = !lies && shine > 0.93;
    for (let y = Math.floor(Math.min(...pts.map((p) => p[1]))); y <= Math.max(...pts.map((p) => p[1])) + 2; y++) for (let x = Math.floor(Math.min(...pts.map((p) => p[0]))); x <= Math.max(...pts.map((p) => p[0])) + 1; x++) {
      if (x < 0 || y < 0 || x >= BC.w || y >= BC.h) continue;
      const see = (Y: number): [number, Pt, number, number] => { const e = x + 0.5 - ox, f = Y + 0.5 - oy, u = (e * d - b * f) / det + s.c[0], v = (a * f - e * c) / det + s.c[1]; return [...inside(s.p, u, v), u, v]; };
      const [q, e, u, v] = see(y), i = (y * BC.w + x) * 4;
      if (q >= 0) {
        const lit = -e[0] * 0.6 + e[1] * 0.8, h = hall(u, Math.max(2, v + 30 * (hash(s.i, 9, 611) - 0.5)));
        px.d.set(q < 1.3 && lit > 0 ? [240, 246, 255, 255] : white ? [214, 226, 255, 255] : [...(h.map((k, j) => clip(k * tone + [18, 24, 44][j] * shine)) as RGB), 255], i);
      } else if (see(y - 2)[0] >= 0) px.d.set([24, 28, 70, 255], i);
    }
  }
  return px;
}

// --- all of it ------------------------------------------------------------------------------------------------------------------------------------------
const blank = new Px(1, 1); blank.d[3] = 1;
const NONE = put(blank, 0, 0), HX = 32, HY = 16, { ax, ay } = QA_CANVAS;
const lay = (p: Px): number => put(p, ...anchor(p));
const out: Record<string, number[]> = { clear: [lay(pane(GW, GH, -0.5, hall))], cracked: [lay(broken(GW, GH, 9, 7213, -0.5, hall, 0.9, 0.2))], hall: [], under: [], over: [], edge: [], burst: [] };
// (those along the wall look the other way over the floor)
for (let k = 0; k < 4; k++) out.hall.push(lay(broken(62, 106, 5, 90 + k * 7, 0.5, (u, v) => hall(-u, v), 0.62, 0.26)));
const times: number[] = [], hems: number[][] = [];
for (let t = E.COMES; t < E.CRACK + 0.5; ) { times.push(t); t += t < E.HAND + 0.2 || t > E.TURN - 0.05 ? 1 / E.FPS : 0.15; }
for (const t of times) {
  const f = E.framePainted(t);
  out.under.push(put(f.under, ax, ay)); out.over.push(put(f.over, ax, ay)); hems.push(f.hem);
  // (where she is in the glass: its silver drawn up to her, one torn edge of light; no rings)
  out.edge.push(f.line.length > 3 && t < E.BURST ? lay(pane(GW, GH, -0.5, (u, v) => { let d = 1e9; for (const [y, z] of f.line) d = Math.min(d, Math.hypot(u / GRID - y, v - z)); const w = d + 1.6 * hash(Math.floor(u / 3), Math.floor(v / 4), 3); return w < 2.4 ? [255, 255, 255] : w < 4.6 ? [168, 186, 240] : w < 8 && hash(Math.floor(u / 4), Math.floor(v / 3), 5) > 0.72 ? [96, 118, 190] : null; })) : -1);
}
const scene: number[] = [], shems: number[][] = [], N = Math.round((E.LONG - E.FROM) * E.FPS);
for (let i = 0; i < N; i++) { const f = E.framePainted(E.FROM + i / E.FPS), k = put(f.out, ax + HX, ay + HY); scene.push(k < 0 ? NONE : k); shems.push(f.hem); }
{ const p = paintFight('idle', 0, 'front') as unknown as { px: Px; ax: number; ay: number }; scene.push(put(p.px, p.ax, p.ay)); shems.push(shems[shems.length - 1]); }
for (let i = 0; i < FLY; i++) out.burst.push(put(burst(0.03 + i / E.FPS), BC.ax, BC.ay));
const { frames, sheets, raw } = write();
const parts = pics.map((p) => ({ w: p.px.w / 2, h: p.px.h / 2, ax: p.ax / 2, ay: p.ay / 2, density: 2, lights: [] }));
const lists: [string, number, number[]][] = [['idle', 10, [NONE]], ['scene', E.FPS, scene]], at: number[] = [];
lists.forEach(([, , fr], li) => fr.forEach((v, i) => at.push(0, li, i, v)));
writeFileSync(`${DIR}/${NAME}.json`, JSON.stringify({ figure: NAME, sheets, frames, parts, lens: Array.from({ length: 8 }, (_, s) => (s === 0 ? lists.map((l) => l[2].length) : [])), at, info: { [NAME]: { sides: 8, lists: lists.map(([name, fps]) => ({ name, fps })) } }, pics: out, times: times.map((t) => Math.round(t * 1e4) / 1e4), hems, shems }));
console.log(`${NAME}: ${frames.length} pictures on ${sheets.length} sheets, ${(raw / 1e6).toFixed(1)} MB raw`);
const T: [string, number, string][] = [['COMES', E.COMES, 'she comes up behind his image'], ['HAND', E.HAND, 'her hand comes down on its shoulder'], ['SAY', E.SAY, 'her line'], ['SAY_LONG', E.SAY_LONG, 'and how long a take of it may be'],
  ['TURN', E.TURN, 'her face to us'], ['ROUND', E.ROUND, 'round him, to the glass'], ['FROM', E.FROM, 'the first of her out of it'], ['FACE', E.FACE, 'her face through it'], ['BURST', E.BURST, 'the glass out with her'], ['GREAT', E.GREAT, 'the great moment'],
  ['CRACK', E.CRACK, 'she comes down: every glass in the hall'], ['LONG', E.LONG, "her fight's own stand"], ['OUT', E.HIM.out, 'where he stands before her glass, tiles: out from it'], ['ALONG', E.HIM.along, 'and along it']];
writeFileSync('godot/scripts/gqueen_fight_entrance_times.gd', `## WRITTEN BY tools/bake_gqueen_fight_entrance.ts, never by hand: the times of the Queen of Glass's entrance with her new fight, seconds from its start
## (src/art/gqueen_fight_entrance.ts).
extends RefCounted

${T.map(([n, v, w]) => `## ${w}\nconst ${n} := ${v.toFixed(4)}`).join('\n')}
`);
