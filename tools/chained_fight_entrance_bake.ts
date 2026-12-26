// THE CHAINED ONE OF THE NEW FIGHT IN HIS ENTRANCE, BAKED (src/art/chained_fight_entrance.ts):  node --import tsx tools/chained_fight_entrance_bake.ts [front | frontL] [look <out.png>]
// Makes godot/assets/monsters/chained_fight_entrance_<front>.json as tools/bake_chained_entrance.ts makes today's (his four lists; `pics`, the pillars and the dust; `shift`), its
// sheets a byte a dot and its list of colours (`..._ink.png`). boss_cines/chained.gd takes it in place of today's with CHAINED_FIGHT on.
//   ... shore: he alone for his entrance on his shore (godot/scripts/shore/shore_entrance.gd), without the block at the end of his great chain, which is made fast to the anchor there: chained_fight_entrance_shore
import { readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { Px } from '../src/engine/px';
import { paintCo } from '../src/art/chained_anew';
import { caEntrance } from '../src/art/chained_anew_entrance';
import * as S from '../src/art/chained_scene';
import * as P from '../src/art/chained_pillars';
import * as F from '../src/art/chained_fight_entrance';
import { BIG } from '../src/art/chained_fight_moves';
import { viewOf } from '../src/art/skin';
import { clean } from './chained_anew_clean';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';
(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const shore = process.argv.includes('shore'), dir = 'godot/assets/monsters', args = shore ? ['front', ...process.argv.slice(2).filter((a) => a !== 'shore')] : process.argv.slice(2), li = args.indexOf('look'), look = li >= 0 ? args[li + 1] : null, views = (['front', 'frontL'] as P.SceneView[]).filter((v) => !args.some((a) => a.startsWith('front')) || args.includes(v));
interface Cell { d: Uint8ClampedArray; W: number; x0: number; y0: number; w: number; h: number; ax: number; ay: number; lights: unknown[] }
for (const view of views) {
  const t0 = performance.now(), DUSTS = [false, true].map((near) => Array.from({ length: Math.round((P.DUST_LONG - 0.2) * 12) }, (_, i) => P.paintDust(0.2 + (i + 0.5) / 12, view, near))), E = caEntrance(view), cells: Cell[] = [], seen = new Map<string, number>();
  // (from here on everything is seen a fifth larger, as in his fight; the dust, that is a wall of its own, was painted before)
  { const v = viewOf(view as never); for (const r of v.rows as unknown as number[][]) for (let i = 0; i < 3; i++) r[i] *= BIG; for (const r of v.back as unknown as number[][]) for (let i = 0; i < 3; i++) r[i] /= BIG; }
  const cell = (px: Px, ax: number, ay: number, lights: unknown[] = []): number => {
    let x0 = px.w, x1 = -1, y0 = px.h, y1 = -1;
    for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 < 0) { x0 = x1 = ax; y0 = y1 = ay; }
    const c: Cell = { d: px.d, W: px.w, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1, ax: ax - x0, ay: ay - y0, lights };
    // (one the same as one before is laid once)
    const key = `${c.w},${c.h},${c.ax},${c.ay},${lights.length ? cells.length : ''}:${Buffer.from(px.d.buffer, px.d.byteOffset, px.d.length).toString('base64').length}:${hashOf(px.d)}`, was = seen.get(key);
    if (was !== undefined) return was;
    cells.push(c); seen.set(key, cells.length - 1);
    return cells.length - 1;
  };
  const lists = E.lists.map((l) => ({ ...l, at: l.frames.map((f0, i) => {
    const f = shore ? { ...f0, ball: null, ropes: Object.fromEntries(Object.entries(f0.ropes).filter(([k]) => k !== 'ball')) } : f0;
    // (as he hangs, a picture for every two)
    if (l.name === 'idle' && i % 2) return -1;
    const p = paintCo(F.asFight(f), view); clean(p.px); F.shadeUnder(p.px, f, viewOf(view as never).rows as never, p.ax, p.ay); const ox = p.ax + (l.on ? Math.round(E.dots[0] * BIG) : 0), oy = p.ay + (l.on ? Math.round(E.dots[1] * BIG) : 0), L: unknown[] = [], at = (q: [number, number], r: number, color: string, a: number): void => { L.push({ q, r, color, a }); };
    if (p.eyes > 0.1) at([(p.marks.eyeL[0] + p.marks.eyeR[0]) / 2, (p.marks.eyeL[1] + p.marks.eyeR[1]) / 2], Math.round((2.6 + 1.6 * Math.min(2, p.eyes)) * 10) / 10, '#ff4f8a', Math.round((0.1 + 0.2 * Math.min(2, p.eyes)) * 100) / 100);
    for (const h of p.hot) if (h.k > 0.3) at(h.at, Math.round((4 + 7 * h.k) * 10) / 10, '#ff7a48', Math.round(0.26 * h.k * 100) / 100);
    const n = cell(p.px, ox, oy, L);
    for (const q of L as { q: [number, number]; x: number; y: number }[]) { q.x = Math.round(q.q[0] - cells[n].x0) / 2; q.y = Math.round(q.q[1] - cells[n].y0) / 2; delete (q as { q?: unknown }).q; }
    return n;
  }).map((q, i, a) => (q < 0 ? a[i - 1] : q)) }));
  const C = { w: 700, h: 540, ax: view === 'front' ? 220 : 480, ay: 320 }, D = P.DUST_CANVAS, run = (n: number, f: (i: number) => number): number[] => Array.from({ length: n }, (_, i) => f(i));
  const pics: Record<string, { from: number; fps: number; at: number[]; frames: number[] }> = {};
  if (!look && !shore) {
    for (const side of ['L', 'R'] as const) {
      const at = P.PILLAR_AT[side].map((q) => q * BIG), pic = (px: Px): number => cell(px, C.ax, C.ay);
      pics[`stand${side}`] = { from: 0, fps: 1, at, frames: [pic(F.pillar(side, S.STANDING, view, C))] };
      pics[`haul${side}`] = { from: S.HAUL_AT, fps: 15, at, frames: run(Math.round((S.GO - S.HAUL_AT) * 15), (i) => pic(F.pillar(side, S.leanAt(S.HAUL_AT + (i + 0.5) / 15), view, C))) };
      pics[`fall${side}`] = { from: S.GO, fps: 30, at, frames: run(Math.round(P.BROKEN * 30), (i) => pic(F.falling(side, i / 30, S.HAULED, view, C))) };
      pics[`left${side}`] = { from: S.GO + P.BROKEN, fps: 1, at, frames: [pic(F.rubble(side, view, C))] };
    }
    for (const near of [false, true]) pics[near ? 'dustNear' : 'dust'] = { from: S.GO + 0.2, fps: 12, at: [0, 0], frames: run(Math.round((P.DUST_LONG - 0.2) * 12), (i) => cell(DUSTS[near ? 1 : 0][i], D.ax, D.ay)) };
  }
  // --- its colours
  const keyAt = (d: Uint8ClampedArray, i: number): number => ((d[i + 3] << 24) | (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]) >>> 0, count = new Map<number, number>();
  for (const c of cells) for (let i = 0; i < c.d.length; i += 4) if (c.d[i + 3]) { const k = keyAt(c.d, i); count.set(k, (count.get(k) ?? 0) + 1); }
  const far = (a: number, b: number): number => [0, 8, 16, 24].reduce((s, q) => s + (((a >>> q) & 255) - ((b >>> q) & 255)) ** 2, 0), cols = [...count].sort((a, b) => b[1] - a[1]).map(([k]) => k), INK: number[] = [];
  for (const k of cols) if (INK.length < 255 && INK.every((q) => far(k, q) > 40)) INK.push(k);
  for (const k of cols) if (INK.length < 255 && !INK.includes(k)) INK.push(k);
  const no = new Map(INK.map((k, i) => [k, i + 1]));
  for (const k of cols) if (!no.has(k)) no.set(k, INK.reduce((p, q, i) => (far(k, q) < far(k, INK[p]) ? i : p), 0) + 1);
  // --- its sheets
  const SW = look ? 2400 : 2040, order = look ? cells.map((_, i) => i) : cells.map((_, i) => i).sort((a, b) => cells[b].h - cells[a].h), pos: number[][] = [], sizes: number[][] = [[0, 0]];
  let x = 0, y = 0, row = 0, s = 0;
  for (const i of order) { const c = cells[i]; if (x + c.w > SW) { x = 0; y += row + 1; row = 0; } if (y + c.h > (look ? 1e9 : 2040)) { s++; sizes.push([0, 0]); x = y = row = 0; } pos[i] = [s, x, y]; x += c.w + 1; row = Math.max(row, c.h); sizes[s] = [Math.max(sizes[s][0], x), Math.max(sizes[s][1], y + row)]; }
  if (look) {
    const [w, h] = sizes[0], o = Buffer.alloc(w * h * 4, 255);
    for (let i = 0; i < w * h; i++) { o[i * 4] = 40; o[i * 4 + 1] = 37; o[i * 4 + 2] = 52; }
    cells.forEach((c, n) => { for (let yy = 0; yy < c.h; yy++) for (let xx = 0; xx < c.w; xx++) { const i = ((c.y0 + yy) * c.W + c.x0 + xx) * 4, q = ((pos[n][2] + yy) * w + pos[n][1] + xx) * 4; if (c.d[i + 3]) for (let k = 0; k < 3; k++) o[q + k] = c.d[i + k]; } });
    writeFileSync(look, encodePng(w, h, o));
    continue;
  }
  const NAME = `chained_fight_entrance_${shore ? 'shore' : view}`, data = sizes.map(([w, h]) => new Uint8Array(w * h));
  cells.forEach((c, n) => { const [q, X, Y] = pos[n], w = sizes[q][0]; for (let yy = 0; yy < c.h; yy++) for (let xx = 0; xx < c.w; xx++) { const i = ((c.y0 + yy) * c.W + c.x0 + xx) * 4; if (c.d[i + 3]) data[q][(Y + yy) * w + X + xx] = no.get(keyAt(c.d, i)) as number; } });
  for (const f of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png$`).test(f)) rmSync(path.join(dir, f));
  let mem = 0, disk = 0;
  const sheets = sizes.map(([w, h], q) => { const p = encodeGrey(w, h, data[q]); writeFileSync(path.join(dir, `${NAME}-${q}.png`), p); mem += w * h; disk += p.length; return `${NAME}-${q}.png`; }), ink = Buffer.alloc(1024);
  INK.forEach((k, i) => { ink[(i + 1) * 4] = (k >>> 16) & 255; ink[(i + 1) * 4 + 1] = (k >>> 8) & 255; ink[(i + 1) * 4 + 2] = k & 255; ink[(i + 1) * 4 + 3] = k >>> 24; });
  writeFileSync(path.join(dir, `${NAME}_ink.png`), encodePng(256, 1, ink));
  writeFileSync(path.join(dir, `${NAME}.json`), JSON.stringify({
    figure: NAME, sheets, frames: cells.map((c, n) => [...pos[n], c.w, c.h, n]), parts: cells.map((c) => ({ w: c.w / 2, h: c.h / 2, ax: c.ax / 2, ay: c.ay / 2, density: 2, lights: c.lights })),
    lens: Array.from({ length: 8 }, (_, q) => (q ? [] : lists.map((l) => l.at.length))), at: lists.flatMap((l, q) => l.at.flatMap((f, i) => [0, q, i, f])), info: { [NAME]: { sides: 8, lists: lists.map((l) => ({ name: l.name, fps: l.fps })) } }, pics, shift: { fwd: E.shift.fwd * BIG, left: E.shift.left * BIG },
  }));
  console.log(`${NAME}: ${cells.length} pictures, ${sheets.length} sheets, ${cols.length} colours; ${(mem / 1e6).toFixed(1)} MB in memory, ${(disk / 1e6).toFixed(2)} MB on disk; ${Math.round((performance.now() - t0) / 1000)} s`);
}
function hashOf(d: Uint8ClampedArray): number { let h = 2166136261; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return h >>> 0; }
