// THE CHAINED ONE'S ENTRANCE, BAKED FOR GODOT (src/art/chained_scene.ts, src/art/chained_pillars.ts; played by
// godot/scripts/boss_cines/chained.gd). Not laid beside his fight's pictures as the Headsman's is (tools/godot_bake_entrance_move.ts): he
// is one of the heaviest bosses, and his hall shows the scene from one of two fronts. So each front is A FIGURE OF ITS OWN, read only
// where a laying needs it and let go of as his fight begins; nothing of his fight's files is opened.
//   npx tsx tools/bake_chained_entrance.ts            both fronts, and the scene's times (about a minute; run again, the same bytes)
//   npx tsx tools/bake_chained_entrance.ts front      one of them
// Makes godot/assets/monsters/chained_entrance_<front>.json (a figure as baked_figure.gd reads one; `info` its lists; `pics` the pillars,
// the dust and what is left, each a run of pictures round its own point on the floor) and its sheets, and
// godot/scripts/chained_entrance_times.gd. Then: godot --headless --path godot --import
import { writeFileSync, existsSync, unlinkSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { toSprite } from '../src/art/kit';
import { paintMobOn } from '../src/art/new_mobs3';
import { chainedLookMob } from '../src/art/chained_look';
import { sideCanvas, sideStage } from '../src/art/mob_turned';
import * as S from '../src/art/chained_scene';
import * as P from '../src/art/chained_pillars';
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

const IDLE_FPS = 10;
for (const view of (process.argv[2] ? [process.argv[2]] : ['front', 'frontL']) as P.SceneView[]) {
  const t0 = Date.now();
  const { mob, shift, dots } = S.chainedEntrance(view);
  const can = sideCanvas(mob, view);
  const aura = mob.aura ? { ...mob.aura, x: view === 'front' ? mob.aura.x : can.w - mob.aura.x } : null;
  const all = new Sheets();
  /** One of him: hung from where he hangs, or, his stride done (`on`), from where he has come to stand. */
  const him = (move: string, t: number, on = false): number => {
    const p = paintMobOn(mob, move, t, P.sceneStage(view, can));
    return all.add(picOf(p.px, can.ax + (on ? dots[0] : 0), can.ay + (on ? dots[1] : 0), p.lights, aura));
  };
  const run = (n: number, f: (i: number) => number): number[] => Array.from({ length: n }, (_, i) => f(i));
  // (the last of all is his fight's stand's own first picture: there is nothing for the eye to see change as his fight takes him up)
  const stood = (): number => {
    const p = paintMobOn(chainedLookMob(0), 'stand', 0, sideStage(mob, view));
    return all.add(picOf(p.px, can.ax, can.ay, p.lights, aura));
  };
  // (his waiting goes by the name every figure has, `idle`, so that the stage finds it: boss_cine.gd wait)
  const lists: [string, number, number[]][] = [
    ['idle', IDLE_FPS, run(Math.round(S.WAIT_LONG * IDLE_FPS), (i) => him('idle', i / IDLE_FPS))],
    ['scene', 30, run(Math.round(S.STRODE * 30), (i) => him('scene', i / 30))],
    ['rise', 30, run(Math.round((S.SCENE_LONG - S.STRODE) * 30) + 1, (i) => him('scene', S.STRODE + i / 30, true))],
    ['settle', 30, run(Math.round(S.SETTLE_LONG * 30) + 1, (i) => (i === Math.round(S.SETTLE_LONG * 30) ? stood() : him('settle', i / 30, true)))],
  ];
  // --- the pillars, the dust, what is left: each from `from` seconds of the scene, `fps` a second ---
  const C = { ...P.PILLAR_CANVAS, ax: view === 'front' ? P.PILLAR_CANVAS.ax : P.PILLAR_CANVAS.w - P.PILLAR_CANVAS.ax };
  const D = P.DUST_CANVAS;
  const pics: Record<string, { from: number; fps: number; at: number[]; frames: number[] }> = {};
  for (const side of ['L', 'R'] as const) {
    const at = [...P.PILLAR_AT[side]];
    const pic = (px: Px): number => all.add(picOf(px, C.ax, C.ay));
    pics[`stand${side}`] = { from: 0, fps: 1, at, frames: [pic(P.paintPillar(side, S.STANDING, view, C))] };
    pics[`haul${side}`] = { from: S.HAUL_AT, fps: 30, at, frames: run(Math.round((S.GO - S.HAUL_AT) * 30), (i) => pic(P.paintPillar(side, S.leanAt(side, S.HAUL_AT + i / 30), view, C))) };
    pics[`fall${side}`] = { from: S.GO, fps: 30, at, frames: run(Math.round(P.BROKEN * 30), (i) => pic(P.paintFall(side, i / 30, S.hauled(side), view, C))) };
    pics[`left${side}`] = { from: S.GO + P.BROKEN, fps: 1, at, frames: [pic(P.paintRubble(side, view, C))] };
  }
  for (const near of [false, true]) {
    const fps = 12;
    pics[near ? 'dustNear' : 'dust'] = { from: S.GO + 0.2, fps, at: [0, 0], frames: run(Math.round((P.DUST_LONG - 0.2) * fps), (i) => all.add(picOf(P.paintDust(0.2 + (i + 0.5) / fps, view, near, D), D.ax, D.ay))) };
  }
  const name = `chained_entrance_${view}`;
  const { sheets, raw } = all.write(name);
  // (one side, and the seven others none: whichever way he faces, this painting, never mirrored: baked_figure.gd)
  const lens = Array.from({ length: 8 }, (_, s) => (s === 0 ? lists.map((l) => l[2].length) : []));
  const at: number[] = [];
  lists.forEach(([, , fr], li) => fr.forEach((f, i) => at.push(0, li, i, f)));
  const info = { [name]: { sides: 8, lists: lists.map(([n, fps]) => ({ name: n, fps })) } };
  writeFileSync(`${DIR}/${name}.json`, JSON.stringify({ figure: name, sheets, frames: all.frames, parts: all.parts, lens, at, info, pics, shift }));
  console.log(`${name}: ${all.frames.length} pictures on ${sheets.length} sheets, ${(raw / 1e6).toFixed(1)} MB raw, ${Date.now() - t0} ms; he ends ${shift.fwd.toFixed(3)}, ${shift.left.toFixed(3)} tiles on`);
}
const T: [string, number, string][] = [
  ['FEET', S.FEET, 'his feet dragged under him'], ['HAUL', S.HAUL_AT, 'the haul begins'], ['JERK_1', S.JERKS[0], 'the chains run out through the rings'], ['JERK_2', S.JERKS[1], 'and again'], ['JERK_3', S.JERKS[2], 'and again'], ['CAUGHT', S.CAUGHT, 'and catch: the stone begins to go'], ['GO', S.GO, 'the pillars go'], ['CRASH', S.CRASH_AT, 'they strike'],
  ['ROAR', S.ROAR, 'both fists flung up and wide, held'], ['ROAR_END', S.ROAR_END, 'and let down'], ['STRODE', S.STRODE, 'his stride done: his place gone on to where he stands'], ['RISEN', S.RISEN, 'at his full height'], ['SCENE', S.SCENE_LONG, 'his line begun; still through it'], ['VOICE', S.VOICE, 'how long his line is, voiced'], ['SETTLE', S.SETTLE_LONG, "into his fight's own stand"],
];
writeFileSync('godot/scripts/chained_entrance_times.gd', `## WRITTEN BY tools/bake_chained_entrance.ts, never by hand: the times of the Chained One's entrance as drawn, seconds (src/art/chained_scene.ts).\nextends RefCounted\n\n${T.map(([n, v, w]) => `## ${w}\nconst ${n} := ${Number.isInteger(v) ? v.toFixed(1) : +v.toFixed(6)}\n`).join('')}`);
