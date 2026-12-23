// THE AMALGAMATION'S ENTRANCE, BAKED FOR GODOT (src/art/amalgam_scene.ts, src/art/amalgam_rise.ts; played by
// godot/scripts/boss_cines/amalgam.gd). As the Chained One's is (tools/bake_chained_entrance.ts): figures of its own, read only while
// the scene is to be played and let go of with it; nothing of its fight's files is opened.
//   npx tsx tools/bake_amalgam_entrance.ts                 all of it (run again, the same bytes)
//   npx tsx tools/bake_amalgam_entrance.ts front|frontL|bones    one of the three (so they can be run side by side)
// Makes, in godot/assets/monsters: amalgam_entrance_front and _frontL (its body from the one front or the other, and the skull that
// comes to his feet, whose way is that front's), amalgam_entrance_bones (what is the same from both: the loose bones, the flood, the
// drifts), each a .json and its sheets; and godot/scripts/amalgam_entrance_times.gd. Then: godot --headless --path godot --import
import { writeFileSync, existsSync, unlinkSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { toSprite } from '../src/art/kit';
import { paintMobOn } from '../src/art/new_mobs3';
import { sideCanvas, sideStage } from '../src/art/mob_turned';
import { amalgamActionMob } from '../src/art/amalgam_action';
import * as S from '../src/art/amalgam_scene';
import * as R from '../src/art/amalgam_rise';
import { encodePng } from './png.mjs';

declare const process: { argv: string[] };
(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};
const DIR = 'godot/assets/monsters';
const SHEET = 2048;
type Pic = { px: Px; part: Record<string, unknown> };
/** (`keep`: of what glows in it, only what reaches so far, dots: a skull's eyes on it are painted, not lit one by one) */
const picOf = (px: Px, ax: number, ay: number, lights: unknown[] = []): Pic => {
  const s = toSprite({ px, lights } as never, null as never, ax, ay) as unknown as { img: Px; w: number; h: number; ax: number; ay: number; density?: number; lights?: unknown[] };
  return { px: s.img, part: { w: s.w, h: s.h, ax: s.ax, ay: s.ay, density: s.density ?? 1, lights: s.lights ?? [] } };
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


/** HOW OFTEN IT IS PAINTED: thirty a second where it is quick, fewer where it is slow or the bones hide it (from, to, pictures a second). */
const PACE: [number, number, number][] = [
  [0, S.REARS, 15], [S.REARS, S.SAY, 30], [S.SAY, S.US - 0.06, 15], [S.US - 0.06, S.US + 0.3, 30], [S.US + 0.3, S.BACK, 10], [S.BACK, S.HIT + 0.04, 30], [S.HIT + 0.04, S.SETTLED + 1, 15],
];
const want = process.argv[2] ? [process.argv[2]] : ['front', 'frontL', 'bones'];
for (const view of ['front', 'frontL'] as const) {
  if (!want.includes(view)) continue;
  const t0 = Date.now();
  const side = view === 'front' ? 1 : -1;
  const all = new Sheets();
  const can = sideCanvas(S.amalgamSceneMob(0, side), view);
  // (its last pictures are hung from where its fight stands: SHIFT tiles on, 40 dots to that side and 20 down)
  const on = [S.SHIFT * 32 * side, S.SHIFT * 16];
  const him = (t: number, moved: boolean): number => {
    const mob = S.amalgamSceneMob(t, side);
    const st = sideStage(mob, view);
    const p = paintMobOn(mob, 'stand', 0, st);
    const T = S.throatAt(sideStage(mob, view), t, side);
    const lights = T.lit > 0.03 ? [{ x: T.at[0], y: T.at[1], r: 100, color: '#ff3a78', a: 0.24 * T.lit }, { x: T.at[0], y: T.at[1], r: 34, color: '#ffb070', a: 0.2 * T.lit }] : [];
    return all.add(picOf(p.px, can.ax + (moved ? on[0] : 0), can.ay + (moved ? on[1] : 0), lights));
  };
  const own = amalgamActionMob();
  const up = S.amalgamHeaveMob();
  const heave = (t: number): number => {
    const p = paintMobOn(up, 'heave', t, sideStage(up, view));
    return all.add(picOf(p.px, oc.ax, oc.ay, (p.lights as { r: number }[]).filter((l) => l.r >= 14)));
  };
  const oc = sideCanvas(own, view);
  const stood = (): number => all.add(picOf(paintMobOn(own, 'stand', 0, sideStage(own, view)).px, oc.ax, oc.ay));
  const run = (a: number, b: number, moved: boolean): number[] => {
    const had = new Map<number, number>();
    return Array.from({ length: Math.round((b - a) * 30) }, (_, i) => {
      const t = a + i / 30;
      const [from, , fps] = PACE.find((p) => t >= p[0] - 1e-6 && t < p[1] - 1e-6) as [number, number, number];
      const at = from + Math.floor((t - from) * fps + 1e-6) / fps;
      const key = Math.round(at * 1000);
      if (!had.has(key)) had.set(key, him(Math.max(a, at), moved));
      return had.get(key) as number;
    });
  };
  const none = new Px(2, 2);
  const lists: [string, number, number[]][] = [
    // (waiting: nothing is there. By the name every figure has, so that the stage finds it)
    ['idle', 10, [all.add(picOf(none, 1, 1))]],
    ['rise', 30, run(0, S.HIT, false)],
    ['down', 30, [...run(S.HIT, S.SETTLED, true), stood()]],
    ['heave', 30, [...Array.from({ length: Math.round(S.HEAVE_LONG * 30) }, (_, i) => heave(i / 30)), stood()]],
  ];
  const skull = (o: number, l: number, e: number): number => { const p = R.rolledSkull(view, o, l, e); return all.add(picOf(p.px, R.SKULL_CANVAS.ax, R.SKULL_CANVAS.ay, p.lights)); };
  const seq = (n: number, f: (i: number) => number): number[] => Array.from({ length: n }, (_, i) => f(i));
  const pics = {
    roll: seq(16, (i) => skull(i * 22.5, 0, 0)),
    rock: seq(11, (i) => skull(-35 + 7 * i, 0, 0)),
    light: [0.35, 0.7, 1].map((e) => skull(0, 0, e)),
    turn: seq(9, (i) => { const u = i / 8; return skull(0, u * u * (3 - 2 * u), 1); }),
    back: seq(8, (i) => skull(-45 * i, 1, 1)),
  };
  const name = `amalgam_entrance_${view}`;
  const { sheets, raw } = all.write(name);
  const lens = Array.from({ length: 8 }, (_, s) => (s === 0 ? lists.map((l) => l[2].length) : []));
  const at: number[] = [];
  lists.forEach(([, , fr], li) => fr.forEach((f, i) => at.push(0, li, i, f)));
  const info = { [name]: { sides: 8, lists: lists.map(([n, fps]) => ({ name: n, fps })) } };
  writeFileSync(`${DIR}/${name}.json`, JSON.stringify({ figure: name, sheets, frames: all.frames, parts: all.parts, lens, at, info, pics }));
  console.log(`${name}: ${all.frames.length} pictures on ${sheets.length} sheets, ${(raw / 1e6).toFixed(1)} MB raw, ${Date.now() - t0} ms`);
}
if (want.includes('bones')) {
  const all = new Sheets();
  const add = (p: { px: Px }, C: { ax: number; ay: number }): number => all.add(picOf(p.px, C.ax, C.ay));
  const seq = (n: number, f: (i: number) => number): number[] => Array.from({ length: n }, (_, i) => f(i));
  const pics: Record<string, number[]> = {};
  for (const k of R.LOOSE_KINDS) pics[k] = seq(R.LOOSE_TURNS, (i) => add(R.loosePainted(k, i, 'front', null), R.LOOSE_CANVAS));
  pics.head = seq(R.WAVE_TURNS, (i) => add(R.wavePainted(true, i), R.WAVE_CANVAS));
  pics.body = seq(R.WAVE_TURNS, (i) => add(R.wavePainted(false, i), R.WAVE_CANVAS));
  for (const k of [0, 1] as const) pics[`drift${k}`] = R.DRIFT_STAGES.map((f) => add(R.driftPainted(k, f), R.DRIFT_CANVAS));
  const name = 'amalgam_entrance_bones';
  const { sheets, raw } = all.write(name);
  const lens = Array.from({ length: 8 }, (_, s) => (s === 0 ? [1] : []));
  writeFileSync(`${DIR}/${name}.json`, JSON.stringify({ figure: name, sheets, frames: all.frames, parts: all.parts, lens, at: [0, 0, 0, pics.long[0]], info: { [name]: { sides: 8, lists: [{ name: 'idle', fps: 10 }] } }, pics }));
  console.log(`${name}: ${all.frames.length} pictures on ${sheets.length} sheets, ${(raw / 1e6).toFixed(1)} MB raw`);
}
const T: [string, number, string][] = [
  ['HALF', S.HALF_AT, 'the heap half made, its arms hauling'], ['GATHER', S.GATHER, 'it draws itself in'], ['REARS', S.REARS, 'it rears'], ['UP', S.UP_AT, 'at its full height'],
  ['SAY', S.SAY, 'its line'], ['US', S.US, 'on its "us" its arms are flung open'], ['BACK', S.BACK, 'it draws back'], ['THROW', S.THROW, 'it throws itself down'], ['HIT', S.HIT, 'it strikes the floor'],
  ['SETTLED', S.SETTLED, "in its fight's own stand"], ['HEAVE', S.HEAVE_LONG, 'its last word, from SETTLED: its arms planted, its mouth heaved up at the hero, how long'], ['HEAVES', S.HEAVES, 'in it, it heaves up'], ['GAPES', S.GAPES, 'and is up'],
  ['LIGHTS', S.LIGHTS, 'its mouth lights, deep inside'], ['OPENS', S.OPENS, 'and opens'], ['SHIFT', S.SHIFT, 'how far on its fight stands, tiles'],
];
writeFileSync('godot/scripts/amalgam_entrance_times.gd', `## WRITTEN BY tools/bake_amalgam_entrance.ts, never by hand: the times of the Amalgamation's entrance as drawn, seconds from when its heap begins (src/art/amalgam_scene.ts).\nextends RefCounted\n\n${T.map(([n, v, w]) => `## ${w}\nconst ${n} := ${Number.isInteger(v) ? v.toFixed(1) : +v.toFixed(6)}\n`).join('')}`);
