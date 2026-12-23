// THE CENSOR'S ENTRANCE, BAKED FOR GODOT (src/art/censor_scene.ts, censor_page.ts; played by godot/scripts/boss_cines/censor.gd): figures of
// their own, as the Queen's are (tools/bake_queen_entrance.ts): nothing of his fight's files is opened.
//   npx tsx tools/bake_censor_entrance.ts [props]        (run again, the same bytes; `props`: only what is not him, a second)
// Makes godot/assets/monsters/censor_entrance (him), censor_entrance_props (the
// page, its writing, his bars, the stroke over his name) and godot/scripts/censor_entrance_times.gd.
// Then: godot --headless --path godot --import
import { existsSync, unlinkSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { toSprite } from '../src/art/kit';
import { brushOf, censorAt, sculptCensor2 } from '../src/art/censor2_sculpt';
import { INKS, PAGE, RUNS, bar, lit, page, stroke } from '../src/art/censor_page';
import type { Piece } from '../src/art/censor_page';
import * as M from '../src/art/censor_scene';
import { frontOf, touchAt } from './censor_stroke_parts';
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
    const d = sculptCensor2('front', m.pose, 0, C);
    const at = (q: readonly number[]): number[] => [q[0] - C.ax + m.feet, q[1] - C.ay].map((v) => Math.round(v * 10) / 10);
    const B = brushOf(m.pose);
    const yaw = m.pose.turn;
    const tip = censorAt(d, yaw, B.tip);
    tips[name].push([...at(tip), Math.round(m.feet * 10) / 10]);
if (name === 'strike') {
      him.push(picOf({ px: frontOf(d), ax: C.ax - m.feet, ay: C.ay }));
      before.push(him.length - 1);
      const t = touchAt(s - M.STRIKE);
      ink.push(Math.round(Math.max(t ? t[0] : -9999, ink[i - 1] ?? -9999)));
    }
    if (name === 'turn') ropes(d.px, censorAt(d, yaw, B.base), tip, C.ay, M.runAt(s));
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
save('censor_entrance', him, { tips, before, ink }, lists);
}
const props = [page(), ...[4, 5, 6].map(lit), ...[4, 5, 6].map(bar), stroke()];
save('censor_entrance_props', props.map(picOf), { pics: { page: [0], lit: [1, 2, 3], bar: [4, 5, 6], stroke: [7] }, runs: RUNS, page: PAGE }, []);
const T: [keyof typeof M, string][] = [
  ['WORK', 'a round of his work before it'], ['A', 'the first line struck out'], ['B0', 'the brush on the second'], ['B', 'the second struck out'], ['C0', 'the brush on the third'], ['C', 'the third left half way'],
  ['TURN', 'his head comes round'], ['TURNED', 'and all of him'], ['NAME', 'his name'], ['HAUL', 'the brush hauled out'], ['STRIKE', 'the stroke: the brush comes round from behind him'], ['OUT', 'how long till it is on the first letter'],
  ['ACROSS', 'how long from the first to the last'], ['BACK', 'how long it runs on'], ['HELD', 'it is spent: he comes up'], ['MELT', 'the ink begins to run off the screen'], ['LONG', "his fight's own stand"],
];
writeFileSync('godot/scripts/censor_entrance_times.gd', `## WRITTEN BY tools/bake_censor_entrance.ts, never by hand: the times of the Censor's entrance as drawn, seconds from its start (src/art/censor_scene.ts).
extends RefCounted

${T.map(([n, w]) => `## ${w}\nconst ${n} := ${(M[n] as number).toFixed(4)}`).join('\n')}
`);
