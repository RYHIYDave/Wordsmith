// THE CENSOR PAINTED ANEW IN HIS ENTRANCE, BAKED FOR GODOT (src/art/censor_anew.ts posed by censor_scene.ts, the passed scene, beat for beat;
// censor_anew_page.ts; played by godot/scripts/boss_cines/censor.gd with CENSOR_ANEW on): figures of
// their own, as the Queen's are (tools/bake_queen_entrance.ts): nothing of his fight's files is opened.
//   npx tsx tools/censor_anew_entrance_bake.ts [props]        (run again, the same bytes; `props`: only what is not him, a second)
// Makes godot/assets/monsters/censor_anew_entrance (him), censor_anew_entrance_props (the
// page, its writing, his bars, the stroke over his name); the scene's times are bake_censor_entrance.ts's.
// Then: godot --headless --path godot --import
import { existsSync, unlinkSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { toSprite } from '../src/art/kit';
import { brushOf } from '../src/art/censor2_sculpt';
import type { CensorPose } from '../src/art/censor2_sculpt';
import { STILL, brushAt, paintCa } from '../src/art/censor_anew';
import type { Ext } from '../src/art/censor_anew';
import { alive, slab, struck } from '../src/art/censor_anew_page';
import { add, dot, len, mul, norm, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { INKS, PAGE, RUNS, stroke } from '../src/art/censor_page';
import type { Piece } from '../src/art/censor_page';
import * as M from '../src/art/censor_scene';
import { touchAt } from './censor_stroke_parts';
import { encodePng } from './png.mjs';

declare const process: { argv: string[] };
(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};
const DIR = 'godot/assets/monsters';
type Pic = { px: Px; part: Record<string, unknown> };
const picOf = (p: Piece): Pic => {
  const s = toSprite({ px: p.px, lights: [] } as never, null as never, p.ax, p.ay) as unknown as { img: Px; w: number; h: number; ax: number; ay: number; density?: number };
  return { px: s.img, part: { w: s.w, h: s.h, ax: s.ax, ay: s.ay, density: s.density ?? 1, lights: [] } };
};
const SHEET = 2048;
/** Pictures laid in rows on sheets, the tallest first. */
function save(name: string, pics: Pic[], more: Record<string, unknown>, lists: [string, number, number[]][]): void {
  const order = pics.map((_, i) => i).sort((a, b) => pics[b].px.h - pics[a].px.h || a - b);
  const frames: number[][] = [];
  const sheets: { x: number; y: number; row: number; at: [number, number, number][] }[] = [];
  for (const i of order) {
    const { w, h } = pics[i].px;
    let sh = sheets[sheets.length - 1];
    if (sh && sh.x + w > SHEET) { sh.y += sh.row; sh.x = 0; sh.row = 0; }
    if (!sh || sh.y + h > SHEET) sheets.push((sh = { x: 0, y: 0, row: 0, at: [] }));
    frames[i] = [sheets.length - 1, sh.x, sh.y, w, h, i];
    sh.at.push([i, sh.x, sh.y]);
    sh.x += w;
    sh.row = Math.max(sh.row, h);
  }
  let raw = 0;
  const names = sheets.map((sh, k) => {
    const w = Math.max(...sh.at.map(([i, x]) => x + pics[i].px.w));
    const h = sh.y + sh.row;
    const px = new Px(w, h);
    for (const [i, x, y] of sh.at) for (let r = 0; r < pics[i].px.h; r++) px.d.set(pics[i].px.d.subarray(r * pics[i].px.w * 4, (r + 1) * pics[i].px.w * 4), ((y + r) * w + x) * 4);
    raw += px.d.length;
    writeFileSync(`${DIR}/${name}-${k}.png`, Buffer.from(encodePng(w, h, px.d)));
    return `${name}-${k}.png`;
  });
  for (let k = names.length; existsSync(`${DIR}/${name}-${k}.png`); k++) unlinkSync(`${DIR}/${name}-${k}.png`);
  const info = { [name]: { sides: 8, lists: lists.map(([n, fps]) => ({ name: n, fps })) } };
  const lens = Array.from({ length: 8 }, (_, s) => (s === 0 ? lists.map((l) => l[2].length) : []));
  writeFileSync(`${DIR}/${name}.json`, JSON.stringify({ figure: name, sheets: names, frames, parts: pics.map((p) => p.part), lens, at: lists.flatMap(([, , fr], li) => fr.flatMap((f, i) => [0, li, i, f])), info, ...more }));
  console.log(`${name}: ${pics.length} pictures on ${names.length} sheets, ${(raw / 1e6).toFixed(1)} MB raw`);
}

/** THE INK RUNNING OFF THE BRUSH IN ROPES: from along its bristles, each drawn out thin and swelling to its drop, some still joined to the floor. */
function ropes(px: Px, from: readonly number[], to: readonly number[], floor: number, run: number): void {
  const N = 6;
  for (let k = 0; k < N; k++) {
    const u = 0.1 + (0.8 * k) / (N - 1);
    const x0 = from[0] + (to[0] - from[0]) * u;
    const y0 = from[1] + (to[1] - from[1]) * u + 3;
    const long = [70, 112, 200, 52, 150, 84][k];
    const wide = [2, 3, 4, 2, 3, 2][k];
    const end = Math.min(floor + 6 - k, y0 + long * run * (0.7 + 0.3 * run));
    if (end - y0 < 3) continue;
    for (let y = Math.round(y0); y <= end; y++) {
      const s = (y - y0) / Math.max(1, end - y0);
      const x = x0 + Math.sin(s * 5 + k * 1.7) * 1.8 * s;
      const half = (wide * (s < 0.1 ? 1.5 : 1 - 0.45 * Math.sin(Math.PI * s)) + (s > 0.94 ? 1.5 : 0)) / 2;
      for (let a = Math.floor(-half - 1); a <= Math.ceil(half + 1); a++) {
        const X = Math.round(x + a);
        const d = Math.abs(a) - half;
        if (d > 0.6 || X < 0 || y < 0 || X >= px.w || y >= px.h) continue;
        px.set(X, y, INKS[a <= -half + 0.8 ? 4 : a <= -half + 1.6 && k % 2 ? 5 : 0]);
      }
    }
  }
}
/** What hangs on him at a moment: his hem and his sleeves as the scene drags them, his brush's hair after its point. */
function extAt(s: number): Ext {
  const m = M.momentAt(s), b = M.momentAt(s - 0.05), p = m.pose as CensorPose, sw = p.swing;
  const of = (q: typeof m): V3 => { const t = M.seen(brushOf(q.pose).tip, q.pose.turn); return [t[0] + q.feet, t[1], 0]; };
  const [a, c] = [of(m), of(b)], v = Math.min(12, len(sub(a, c)) * 0.45), ax = brushAt(p).axis;
  // (along the letters the scene says how it is pressed; else it lags the way it came, along his front)
  const back: V3 = p.turn !== undefined && Math.abs(p.turn) > 45 ? [0, 0, 0] : [0, -Math.sign(a[0] - c[0]), 0], lag = (p.fan ?? 0) > 0 || v < 0.5 ? [0, 0, 0] as V3 : mul(norm(sub(back, mul(ax, dot(back, ax))), [0, 0, 1]), v * (len(back) ? 1 : 0));
  return { ...STILL, knee: mul(sw, 0.5), hem: mul(sw, 1.1), kneeTurn: p.twist * 0.3 + (p.ruffLag ?? 0) * 0.3, hemTurn: (p.ruffLag ?? 0) * 0.5, slR: mul(sw, 0.5), slL: mul(sw, 0.5), hair: lag };
}
/** A dot of the brush or of a hand's: what goes before his name while he strikes. */
const FRONT = /^(hair|lock|band|cane|knob|ferrule|hand[LR]|wrist[LR])/;
function frontOf(d: { px: Px; piece: Int32Array; names: readonly string[] }): Px {
  const { w, h } = d.px, out = new Px(w, h), mine = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < w && y < h && d.piece[y * w + x] >= 0 && FRONT.test(d.names[d.piece[y * w + x]]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (!d.px.d[i + 3]) continue;
    let on = mine(x, y);
    if (!on && d.piece[y * w + x] < 0) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) on ||= mine(x + a, y + b);
    if (on) out.d.set(d.px.d.subarray(i, i + 4), i);
  }
  return out;
}
const him: Pic[] = [];
const lists: [string, number, number[]][] = [];
const tips: Record<string, number[][]> = {};
/** His stroke, a picture at a time: his brush and hands alone, to lie before his name; and how far along it the hair has laid its ink. */
const before: number[] = [];
const ink: number[] = [];
function list(name: string, from: number, to: number, fps: number): void {
  const n = Math.max(1, Math.round((to - from) * fps));
  const own: number[] = [];
  const C = name === 'strike' ? M.STROKE_CANVAS : M.SCENE_CANVAS;
  tips[name] = [];
  for (let i = 0; i < n; i++) {
    const s = from + i / fps;
    const m = M.momentAt(s);
    const d = paintCa({ p: m.pose, x: extAt(s) }, 'front', -45, C);
    const at = (q: readonly number[]): number[] => [q[0] + m.feet, q[1]].map((v) => Math.round(v * 10) / 10);
    const B = brushOf(m.pose);
    const tip = M.seen(B.tip, m.pose.turn);
    tips[name].push([...at(tip), Math.round(m.feet * 10) / 10]);
if (name === 'strike') {
      him.push(picOf({ px: frontOf(d), ax: C.ax - m.feet, ay: C.ay }));
      before.push(him.length - 1);
      const t = touchAt(s - M.STRIKE);
      ink.push(Math.round(Math.max(t ? t[0] : -9999, ink[i - 1] ?? -9999)));
    }
    const on = (q: V3): number[] => { const t = M.seen(q, m.pose.turn); return [t[0] + C.ax, t[1] + C.ay]; };
    if (name === 'turn') ropes(d.px, on(brushAt(m.pose).base), on(B.tip), C.ay, M.runAt(s));
    him.push(picOf({ px: d.px, ax: C.ax - m.feet, ay: C.ay }));
    own.push(him.length - 1);
  }
  lists.push([name, fps, own]);
}
const only = process.argv[2];
if (only !== 'props') {
list('idle', -M.WORK, 0, 24);
list('work', 0, M.TURN, 30);
list('turn', M.TURN, M.NAME, 30);
list('read', M.NAME, M.HAUL, 20);
list('haul', M.HAUL, M.STRIKE, 30);
list('strike', M.STRIKE, M.HELD, 60);
list('held', M.HELD, M.RISEN + 0.04, 30);
save('censor_anew_entrance', him, { tips, before, ink }, lists);
}
const props = [slab(), ...[4, 5, 6].map(alive), ...[4, 5, 6].map(struck), stroke()];
save('censor_anew_entrance_props', props.map(picOf), { pics: { page: [0], lit: [1, 2, 3], bar: [4, 5, 6], stroke: [7] }, runs: RUNS, page: PAGE }, []);
void add;
