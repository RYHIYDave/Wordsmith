// THE CANTOR'S ENTRANCE, BAKED FOR GODOT (src/art/cantor_scene.ts; played by godot/scripts/boss_cines/cantor.gd). A FIGURE OF ITS OWN, as
// the Chained One's is (tools/bake_chained_entrance.ts): taken in as his floor is laid and let go of as his fight begins; nothing of his
// fight's files is opened.
//   npx tsx tools/bake_cantor_entrance.ts      (run again, the same bytes)
// Makes godot/assets/monsters/cantor_entrance.json (a figure as baked_figure.gd reads one; `info` his lists; `pics` the echoes' moves from
// their two sides, the stone on the floor, the haze) and its sheets, and godot/scripts/cantor_entrance_times.gd. Then: godot --headless
// --path godot --import
import { writeFileSync, existsSync, unlinkSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { toSprite } from '../src/art/kit';
import { TILE3, paintMobOn } from '../src/art/new_mobs3';
import { CANTOR } from '../src/art/cantor';
import * as S from '../src/art/cantor_scene';
import type { Emerge } from '../src/art/cantor_scene';
import { sideCanvas, sideStage } from '../src/art/mob_turned';
import { turnedStage } from '../src/art/warrior_up';
import type { WuSide } from '../src/art/warrior_up';
import { stage } from '../src/art/skin';
import { ANEW_CANVAS, anewStage } from '../src/art/cantor_anew';
import { fightPic } from '../src/art/cantor_fight';
import { anewAt } from '../src/art/cantor_anew_moves';
import { FIGHT, paintScene, sceneEcho } from '../src/art/cantor_anew_scene';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};
const DIR = 'godot/assets/monsters';
/** (`--anew`: the same scene, the same times, with him as he is painted again: src/art/cantor_anew_scene.ts; its times are not written again) */
/** (`--fight`: and with the great bell of his new fight on his staff: cantor_fight_entrance. Not in the game any more: his new fight has an entrance of its own, godot/scripts/act1/cantor_comes.gd) */
FIGHT.on = process.argv.includes('--fight');
const ANEW = process.argv.includes('--anew') || FIGHT.on;
const NAME = FIGHT.on ? 'cantor_fight_entrance' : ANEW ? 'cantor_entrance_anew' : 'cantor_entrance';
const SHEET = 2048;
type Pic = { px: Px; part: Record<string, unknown> };
const picOf = (px: Px, ax: number, ay: number, lights: unknown[] = [], aura: unknown = null): Pic => {
  const s = toSprite({ px, lights } as never, aura as never, ax, ay) as unknown as { img: Px; w: number; h: number; ax: number; ay: number; density?: number; lights?: unknown[]; aura?: unknown };
  return { px: s.img, part: { w: s.w, h: s.h, ax: s.ax, ay: s.ay, density: s.density ?? 1, lights: s.lights ?? [], ...(s.aura ? { aura: s.aura } : {}) } };
};
const pics: Pic[] = [];
const seen = new Map<string, number>();
/** A picture laid once, however many moves show it. */
const add = (p: Pic): number => {
  const key = `${JSON.stringify(p.part)}:${Buffer.from(p.px.d.buffer, p.px.d.byteOffset, p.px.d.length).toString('base64')}`;
  const was = seen.get(key);
  if (was !== undefined) return was;
  pics.push(p);
  seen.set(key, pics.length - 1);
  return pics.length - 1;
};
const run = <T,>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(i));
const smooth = (u: number): number => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };
const { CS } = S;
const can = sideCanvas(CANTOR, 'toward');
/** Him, `deg` round from his front (toward the eye: -45). */
const him = (move: string, t: number, deg = -45): number => {
  if (ANEW) { const p = paintScene(move, t, deg); return add(picOf(p.px, ANEW_CANVAS.ax, ANEW_CANVAS.ay, p.lights)); }
  const p = paintMobOn(S.CANTOR_ENTRANCE, move, t, turnedStage(stage('front', can.ax, can.ay, can), deg));
  return add(picOf(p.px, can.ax, can.ay, p.lights, CANTOR.aura));
};
/** The last stroke: he turns with it to the way his fight has him, and its last picture IS his fight's stand's first from there. */
const last = (side: WuSide, deg: number): number[] => {
  const n = Math.round(CS.last * 30);
  return run(n + 1, (i) => {
    if (i < n) return him('last', i / 30, -45 + (deg + 45) * smooth((i / 30 - 0.04) / 0.3));
    if (ANEW) { if (FIGHT.on) { const f = fightPic('idle', 0, side); return add(picOf(f.px, f.ax, f.ay, anewAt('stand', 0, anewStage(side)).lights)); } const q = anewAt('stand', 0, anewStage(side)); return add(picOf(q.px, ANEW_CANVAS.ax, ANEW_CANVAS.ay, q.lights)); }
    const c = sideCanvas(CANTOR, side);
    const p = paintMobOn(CANTOR, 'stand', 0, sideStage(CANTOR, side));
    return add(picOf(p.px, c.ax, c.ay, p.lights, CANTOR.aura));
  });
};
const lists: [string, number, number[]][] = [
  FIGHT.on ? ['idle', 6, run(Math.round(CS.idle * 6), (i) => him('idle', i / 6))] : ['idle', 10, run(Math.round(CS.idle * 10), (i) => him('idle', i / 10))],
  ['walk', 30, run(Math.round(CS.round * 30), (i) => him('march', i / 30))],
  ['stop', 30, run(Math.round(CS.stop * 30) + 1, (i) => him('stop', i / 30))],
  ['strike', 30, run(Math.round(CS.strike * 30) + 1, (i) => him('strike', i / 30))],
  ['lift', 30, run(Math.round(CS.lift * 30) + 1, (i) => him('lift', i / 30))],
  FIGHT.on ? ['hold', 10, run(Math.round(CS.hold * 10), (i) => him('hold', i / 10))] : ['hold', 15, run(Math.round(CS.hold * 15), (i) => him('hold', i / 15))],
  ['last_front', 30, last('front', 0)], ['last_toward', 30, last('toward', -45)], ['last_frontL', 30, last('frontL', -90)],
];
// --- the echoes: at fifteen a second, as his fight's copies are ---
const E = 15;
const out: Record<string, { fps: number; frames: number[] }> = {};
/** How far on from the wall's face an echo is, tiles, `t` seconds into walking out of it; and into only stepping out of it. */
const lateOn = (t: number): number => S.LATE_FROM + CS.pace * Math.min(t, CS.round) + (t > CS.round ? S.stopOn(t - CS.round) : 0);
const riseOn = (t: number): number => S.RISE.from + (S.RISE.to - S.RISE.from) * smooth(t / 0.7);
const coming = (on: number, t: number, a: number, b: number): Emerge => ({ stone: 150 * (1 - smooth((t - a) / (b - a))), ...(on * TILE3 < 40 ? { wall: -on * TILE3 } : {}) });
const sides: [string, WuSide, number][] = [['L', 'front', 1], ['R', 'frontL', 2]];
for (const [k, side, seed] of sides) {
  const echo = (move: string, t: number, e: Emerge = { stone: 0 }): number => {
    const p = ANEW ? sceneEcho(move, t, side, e, seed) : S.paintEcho(move, t, side, e, seed);
    return add(picOf(p.px, p.ax, p.ay));
  };
  const nLate = Math.round((CS.round + CS.stop) * E);
  out[`late${k}`] = { fps: E, frames: run(nLate + 1, (i) => {
    const t = i / E;
    const e = coming(lateOn(t), t, 0.1, 0.95);
    return t < CS.round ? echo('march', t, e) : echo('stop', Math.min(CS.stop, t - CS.round), e);
  }) };
  const nRise = Math.round(CS.strike * E);
  out[`rise${k}`] = { fps: E, frames: run(nRise + 1, (i) => echo('strike', Math.min(CS.strike, i / E), { ...coming(riseOn(i / E), i / E, 0.12, 0.8), rings: 0 })) };
  out[`strike${k}`] = { fps: E, frames: run(nRise + 1, (i) => echo('strike', Math.min(CS.strike, i / E))) };
  out[`lift${k}`] = { fps: E, frames: run(Math.round(CS.lift * E) + 1, (i) => echo('lift', Math.min(CS.lift, i / E))) };
  out[`hold${k}`] = { fps: E, frames: run(Math.round(CS.hold * E), (i) => echo('hold', i / E)) };
  out[`dust${k}`] = { fps: 20, frames: run(Math.round(CS.dust * 20), (i) => echo('hold', 0, { stone: 0, gone: (i + 0.5) / (CS.dust * 20) })) };
}
out.pool = { fps: 10, frames: run(6, (i) => { const p = S.paintPool((i + 1) / 6); return add(picOf(p.px, p.ax, p.ay)); }) };
for (const [k, w, h, seed] of [['haze', 760, 230, 5], ['wisp', 260, 64, 8]] as const) {
  const p = S.paintHaze(w, h, seed);
  out[k] = { fps: 1, frames: [add(picOf(p.px, p.ax, p.ay))] };
}

// --- laid on sheets, the tallest first ---
const frames: number[][] = pics.map(() => []);
const sheets: { rows: { y: number; h: number; x: number }[]; at: [number, number, number][]; high: number }[] = [];
for (const i of pics.map((_, k) => k).sort((a, b) => pics[b].px.h - pics[a].px.h || a - b)) {
  const { w, h } = pics[i].px;
  for (let k = 0; ; k++) {
    if (k === sheets.length) sheets.push({ rows: [], at: [], high: 0 });
    const sh = sheets[k];
    let row = sh.rows.find((r) => r.h >= h && r.x + w <= SHEET);
    if (!row && sh.high + h <= SHEET) {
      row = { y: sh.high, h, x: 0 };
      sh.rows.push(row);
      sh.high += h;
    }
    if (!row) continue;
    frames[i] = [k, row.x, row.y, w, h, i];
    sh.at.push([i, row.x, row.y]);
    row.x += w;
    break;
  }
}
let raw = 0;
const names = sheets.map((sh, k) => {
  const px = new Px(Math.max(...sh.at.map(([i, x]) => x + pics[i].px.w)), sh.high);
  for (const [i, x, y] of sh.at) {
    const p = pics[i].px;
    for (let r = 0; r < p.h; r++) px.d.set(p.d.subarray(r * p.w * 4, (r + 1) * p.w * 4), ((y + r) * px.w + x) * 4);
  }
  raw += px.d.length;
  writeFileSync(`${DIR}/${NAME}-${k}.png`, Buffer.from(encodePng(px.w, px.h, px.d)));
  return `${NAME}-${k}.png`;
});
for (let k = names.length; existsSync(`${DIR}/${NAME}-${k}.png`); k++) unlinkSync(`${DIR}/${NAME}-${k}.png`);
// (one side, and the seven others none: whichever way he faces, this painting: baked_figure.gd)
const lens = run(8, (s) => (s === 0 ? lists.map((l) => l[2].length) : []));
const at: number[] = [];
lists.forEach(([, , fr], li) => fr.forEach((f, i) => at.push(0, li, i, f)));
const info = { [NAME]: { sides: 8, lists: lists.map(([n, fps]) => ({ name: n, fps })) } };
writeFileSync(`${DIR}/${NAME}.json`, JSON.stringify({ figure: NAME, sheets: names, frames, parts: pics.map((p) => p.part), lens, at, info, pics: out }));
const T: [string, number, string][] = [
  ['ROUND', CS.round, 'a round of the walk: two steps, one stroke'], ['STROKE', CS.stroke, 'its stroke'], ['STOP', CS.stop, 'how he stops'], ['STRIKE', CS.strike, 'the bell struck where he stands'], ['STRIKE_AT', CS.strikeAt, 'its stroke'],
  ['LIFT', CS.lift, 'the staff thrust up'], ['LAST', CS.last, 'its foot brought down on the rock, and into his stand'], ['LAST_AT', CS.lastAt, 'its stroke'], ['DUST', CS.dust, 'an echo gone to dust'],
  ['PACE', CS.pace, 'tiles a second'], ['STOP_ON', S.STOP_ON, 'how far a stop still carries him, tiles'], ['STOP_POW', S.STOP_POW, 'and how it slows'], ['LATE_FROM', S.LATE_FROM, "from the wall's face, tiles: where the first two begin"], ['RISE_FROM', S.RISE.from, "and the choir's"], ['RISE_TO', S.RISE.to, 'and where they end'], ['RISE_IN', 0.7, 'in so many seconds'],
];
if (!ANEW) writeFileSync('godot/scripts/cantor_entrance_times.gd', `## WRITTEN BY tools/bake_cantor_entrance.ts, never by hand: the times of the Cantor's entrance as drawn, seconds (src/art/cantor_scene.ts).\nextends RefCounted\n\n${T.map(([n, v, w]) => `## ${w}\nconst ${n} := ${Number(v.toFixed(4))}${Number.isInteger(Number(v.toFixed(4))) ? '.0' : ''}`).join('\n')}\n`);
console.log(`${NAME}: ${pics.length} pictures on ${names.length} sheets, ${(raw / 1e6).toFixed(1)} MB raw`);
