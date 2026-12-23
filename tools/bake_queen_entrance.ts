// THE CARRION QUEEN'S ENTRANCE, BAKED FOR GODOT (src/art/queen_scene.ts, queen_perch.ts; played by godot/scripts/boss_cines/queen.gd). As the
// Chained One's (tools/bake_chained_entrance.ts): figures of their own, read only where a laying needs them and let go of as her fight
// begins; nothing of her fight's files is opened.
//   npx tsx tools/bake_queen_entrance.ts [front|frontL|props]     (all three without a name; run again, the same bytes)
// Makes godot/assets/monsters/queen_entrance_front, _frontL (her, by which way her perch faces), _props (what she breaks, the dust, the
// feathers, her shadow) and godot/scripts/queen_entrance_times.gd. Then: godot --headless --path godot --import
import { existsSync, unlinkSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { toSprite } from '../src/art/kit';
import { Q2_CANVAS } from '../src/art/carrion_queen2';
import * as Q from '../src/art/carrion_queen2_entrance';
import * as N from '../src/art/queen_perch';
import * as S from '../src/art/queen_scene';
import { encodePng } from './png.mjs';

declare const process: { argv: string[] };
(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};
const DIR = 'godot/assets/monsters';
const SHEET = 2048;
type Pic = { px: Px; part: Record<string, unknown> };
const picOf = (px: Px, ax: number, ay: number, lights: unknown[] = [], aura: unknown = null): Pic => {
  const s = toSprite({ px, lights } as never, aura as never, ax, ay) as unknown as { img: Px; w: number; h: number; ax: number; ay: number; density?: number; lights?: unknown[]; aura?: unknown };
  return { px: s.img, part: { w: s.w, h: s.h, ax: s.ax, ay: s.ay, density: s.density ?? 1, lights: s.lights ?? [], ...(s.aura ? { aura: s.aura } : {}) } };
};
/** Pictures laid in rows on sheets, the tallest first; one the same as one before is laid once. */
class Sheets {
  frames: number[][] = [];
  parts: Record<string, unknown>[] = [];
  private pics: Pic[] = [];
  private seen = new Map<string, number>();
  add(p: Pic): number {
    const key = `${JSON.stringify(p.part)}:${Buffer.from(p.px.d.buffer, p.px.d.byteOffset, p.px.d.length).toString('base64')}`;
    const was = this.seen.get(key);
    if (was !== undefined) return was;
    this.pics.push(p);
    this.seen.set(key, this.pics.length - 1);
    return this.pics.length - 1;
  }
  write(name: string): { sheets: string[]; raw: number } {
    const order = this.pics.map((_, i) => i).sort((a, b) => this.pics[b].px.h - this.pics[a].px.h || a - b);
    const sheets: { rows: { y: number; h: number; x: number }[]; at: [number, number, number][]; high: number }[] = [];
    this.frames = this.pics.map(() => []);
    this.parts = this.pics.map((p) => p.part);
    for (const i of order) {
      const { w, h } = this.pics[i].px;
      let done = false;
      for (let k = 0; k <= sheets.length && !done; k++) {
        if (k === sheets.length) sheets.push({ rows: [], at: [], high: 0 });
        const sh = sheets[k];
        let row = sh.rows.find((r) => r.h >= h && r.x + w <= SHEET);
        if (!row && sh.high + h <= SHEET) {
          row = { y: sh.high, h, x: 0 };
          sh.rows.push(row);
          sh.high += h;
        }
        if (!row) continue;
        this.frames[i] = [k, row.x, row.y, w, h, i];
        sh.at.push([i, row.x, row.y]);
        row.x += w;
        done = true;
      }
    }
    let raw = 0;
    const names = sheets.map((sh, k) => {
      const wide = Math.max(...sh.at.map(([i, x]) => x + this.pics[i].px.w));
      const px = new Px(wide, sh.high);
      for (const [i, x, y] of sh.at) {
        const p = this.pics[i].px;
        for (let r = 0; r < p.h; r++) px.d.set(p.d.subarray(r * p.w * 4, (r + 1) * p.w * 4), ((y + r) * wide + x) * 4);
      }
      raw += px.d.length;
      const file = `${name}-${k}.png`;
      writeFileSync(`${DIR}/${file}`, Buffer.from(encodePng(px.w, px.h, px.d)));
      return file;
    });
    for (let k = names.length; existsSync(`${DIR}/${name}-${k}.png`); k++) unlinkSync(`${DIR}/${name}-${k}.png`);
    return { sheets: names, raw };
  }
}


const only = process.argv[2];
const run = (n: number, f: (i: number) => number): number[] => Array.from({ length: n }, (_, i) => f(i));
const save = (name: string, all: Sheets, lists: [string, number, number[]][], pics: Record<string, number[]>): void => {
  const { sheets, raw } = all.write(name);
  const lens = Array.from({ length: 8 }, (_, s) => (s === 0 ? lists.map((l) => l[2].length) : []));
  const at: number[] = [];
  lists.forEach(([, , fr], li) => fr.forEach((f, i) => at.push(0, li, i, f)));
  const info = { [name]: { sides: 8, lists: lists.map(([n, fps]) => ({ name: n, fps })) } };
  writeFileSync(`${DIR}/${name}.json`, JSON.stringify({ figure: name, sheets, frames: all.frames, parts: all.parts, lens, at, info, pics }));
  console.log(`${name}: ${all.frames.length} pictures on ${sheets.length} sheets, ${(raw / 1e6).toFixed(1)} MB raw`);
};
// (her crown's and her mark's glow held low, so that her head is seen in it, and up to her fight's own as she settles)
const dimmed = (lights: unknown[], s: number): unknown[] => {
  const k = 0.28 + 0.72 * Math.max(0, Math.min(1, (s - S.SETTLE) / (S.LONG - S.SETTLE)));
  return (lights as { a: number }[]).map((l) => ({ ...l, a: l.a * k }));
};
const blank = (): Px => {
  const p = new Px(2, 2);
  p.d[3] = 1;
  return p;
};

for (const view of ['front', 'frontL'] as const) {
  if (only && only !== view) continue;
  const all = new Sheets();
  const C = Q.QE_CANVAS;
  // (her other front is the same scene turned the other way from square to the eye)
  const deg = (s: number): number => (view === 'front' ? S.turnAt(s) : -90 - S.turnAt(s));
  const her = (s: number): number => {
    // (the last on her fight's own canvas, at her stand's own moment: her fight's first picture, dot for dot; the mottling of her skin goes by both)
    const last = s >= S.LONG - 1e-6;
    const can = last ? Q2_CANVAS : C;
    const p = Q.paintEntrance(view === 'front' ? S.sceneBody(s) : S.sceneBodyL(s), last ? 0 : s, deg(s), S.litAt(s), can);
    return all.add(picOf(p.px, can.ax, can.ay, dimmed(p.lights, s)));
  };
  const list = (name: string, from: number, to: number, fps: number): [string, number, number[]] => [name, fps, run(Math.max(1, Math.round((to - from) * fps)), (i) => her(from + i / fps))];
  const settle = list('settle', S.SETTLE, S.LONG, 30);
  settle[2].push(her(S.LONG));
  save(`queen_entrance_${view}`, all, [
    // (not there yet: a picture of nothing, by the name every figure's stand has, so that the stage finds it: boss_cine.gd wait)
    ['idle', 10, [all.add(picOf(blank(), 1, 1))]],
    list('fall', 0, S.SPREAD_AT, 30),
    list('hold', S.SPREAD_AT, S.BEATS, 8),
    list('beats', S.BEATS, S.FOLD, 20),
    list('fold', S.FOLD, S.SCREAM, 20),
    list('scream', S.SCREAM, S.SETTLE, 15),
    settle,
  ], {});
}

/** A picture at one dot to a game pixel (its every second dot): a quarter of the room, shown twice as big. */
const half = (h: N.Held): N.Held => {
  const px = new Px(h.px.w >> 1, h.px.h >> 1);
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) px.d.set(h.px.d.subarray((2 * y * h.px.w + 2 * x) * 4, (2 * y * h.px.w + 2 * x) * 4 + 4), (y * px.w + x) * 4);
  return { px, ax: h.ax / 2, ay: h.ay / 2 };
};
if (!only || only === 'props') {
  const all = new Sheets();
  const put = (h: N.Held): number => all.add(picOf(h.px, h.ax, h.ay));
  const pics: Record<string, number[]> = {
    cracks: [put(N.cracks())],
    chunk: [46, 34, 28, 22, 16, 12, 9, 6].map((r, k) => put(N.chunk(k, r))),
    // (torn off her and blown past us: silver, as her wings are from below)
    blown: [190, 120, 84, 60, 46].map((len, k) => put(N.feather(len, 0, [0.14, -0.12, 0.1, 0.16, -0.1][k], [1, 0.8, 1, 0.7, 1][k], true))),
    // (the one that falls before him, turning: broad, on its edge, broad the other way)
    feather: [1, 0.8, 0.55, 0.4, -0.55, -0.8, -1, -0.8, -0.55, 0.4, 0.55, 0.8].map((f, i) => put(N.feather(108, 0, 0.1 * Math.sign(f), Math.abs(f), i > 3 && i < 9))),
  };
  const DUST = 14;
  for (const near of [false, true]) pics[near ? 'dustNear' : 'dustFar'] = run(DUST, (i) => put(half(N.dust(near, 0.03 + (0.97 * i) / (DUST - 1)))));
  save('queen_entrance_props', all, [], pics);
  // HER SHADOW, one beat of her wings through its passing: 12 pictures, 4 across, a dot to two of her lengths
  const W = 380;
  const H = 230;
  const sh = new Px(W * 4, H * 3);
  for (let k = 0; k < 12; k++) {
    const plan = Q.shadowPlan(S.shadowPose(k / 11));
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const q = (plan[(2 * y * 760 + 2 * x)] + plan[2 * y * 760 + 2 * x + 1] + plan[(2 * y + 1) * 760 + 2 * x] + plan[(2 * y + 1) * 760 + 2 * x + 1]) >> 2;
        sh.d.set([255, 255, 255, q], ((Math.floor(k / 4) * H + y) * W * 4 + (k % 4) * W + x) * 4);
      }
  }
  writeFileSync(`${DIR}/queen_entrance_shadow.png`, Buffer.from(encodePng(sh.w, sh.h, sh.d)));
}
const T: [string, number, string][] = [
  ['LAND', S.LAND, 'her talons on the rock'], ['SPREAD_AT', S.SPREAD_AT, 'the great pose'], ['BEATS', S.BEATS, 'her two great beats begin'], ['BEAT', S.BEAT, 'how long one is'],
  ['FOLD', S.FOLD, 'she folds forward'], ['SCREAM', S.SCREAM, 'she screams'], ['SETTLE', S.SETTLE, 'drawn back up'], ['LONG', S.LONG, "her fight's own stand"],
];
writeFileSync('godot/scripts/queen_entrance_times.gd', `## WRITTEN BY tools/bake_queen_entrance.ts, never by hand: the times of the Carrion Queen's entrance as drawn, seconds from when she comes in at the
## top of the frame (src/art/queen_scene.ts).
extends RefCounted

${T.map(([n, v, w]) => `## ${w}\nconst ${n} := ${v.toFixed(4)}`).join('\n')}
`);
