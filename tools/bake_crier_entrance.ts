// THE CRIER'S ENTRANCE, BAKED FOR GODOT (src/art/crier_scene.ts, src/art/crier_square.ts; played by godot/scripts/boss_cines/crier.gd). A
// figure of his own and a sheet of his square's things, as the Chained One's are (tools/bake_chained_entrance.ts): his fight's files are not
// opened. Run again, the same bytes.
//   npx tsx tools/bake_crier_entrance.ts        then: godot --headless --path godot --import
// Makes godot/assets/monsters/crier_entrance.json (a figure as baked_figure.gd reads one: `idle` he waits, `march`, `act`),
// crier_entrance_props.json (`pics`: each a run of pictures round its own point) and their sheets, and godot/scripts/crier_entrance_times.gd.
import { existsSync, unlinkSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { crierActionMob } from '../src/art/crier_action';
import * as S from '../src/art/crier_scene';
import * as Q from '../src/art/crier_square';
import { stall } from '../src/art/floor11';
import { toSprite } from '../src/art/kit';
import { sideCanvas, sideStage } from '../src/art/mob_turned';
import { paintMobOn } from '../src/art/new_mobs3';
import { encodePng } from './png.mjs';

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


const run = (n: number, f: (i: number) => number): number[] => Array.from({ length: n }, (_, i) => f(i));
// --- himself ---
{
  const mob = S.crierSceneMob();
  const fight = crierActionMob();
  const C = S.SCENE_CANVAS;
  const all = new Sheets();
  const him = (move: string, t: number): number => {
    const p = paintMobOn(mob, move, t, S.sceneStage());
    return all.add(picOf(p.px, C.ax, C.ay, p.lights, { ...mob.aura, x: C.ax - 2, y: C.ay - 54 }));
  };
  // (the last of all is his fight's stand's own first picture, from the side his fight shows him: nothing changes as it takes him up)
  const stood = (): number => {
    const c = sideCanvas(fight, 'sideL');
    const p = paintMobOn(fight, 'stand', 0, sideStage(fight, 'sideL'));
    return all.add(picOf(p.px, c.ax, c.ay, p.lights, { ...fight.aura, x: c.w - fight.aura.x }));
  };
  const nAct = Math.round((S.LONG - S.ACT) * 30);
  const lists: [string, number, number[]][] = [
    ['idle', fight.idleFps, run(fight.idleFrames, (i) => him('stand', i / fight.idleFps))],
    ['march', 30, run(Math.round(S.ACT * 30), (i) => him(...S.marchAt(i / 30)))],
    ['act', 30, run(nAct + 1, (i) => (i === nAct ? stood() : him('act', i / 30)))],
  ];
  const name = 'crier_entrance';
  const { sheets, raw } = all.write(name);
  const lens = Array.from({ length: 8 }, (_, s) => (s === 0 ? lists.map((l) => l[2].length) : []));
  const at: number[] = [];
  lists.forEach(([, , fr], li) => fr.forEach((f, i) => at.push(0, li, i, f)));
  const info = { [name]: { sides: 8, lists: lists.map(([n, fps]) => ({ name: n, fps })) } };
  writeFileSync(`${DIR}/${name}.json`, JSON.stringify({ figure: name, sheets, frames: all.frames, parts: all.parts, lens, at, info }));
  console.log(`${name}: ${all.frames.length} pictures on ${sheets.length} sheets, ${(raw / 1e6).toFixed(1)} MB raw`);
}
// --- his square's things ---
{
  const all = new Sheets();
  const pic = (px: Px, c: Q.Can): number => all.add(picOf(px, c.ax, c.ay));
  const W = Q.floorWay(1, 0);
  const along = Q.floorWay(0, 1);
  const TO = Q.floorWay(0.25, 1);
  const FROM = Q.floorWay(0.7, -0.7);
  const TINT = ['#1a1418', '#5e3634', '#7c4a44', '#9a6256'];
  const ban = (blow: typeof TO, k: number, part: 'all' | 'arm' | 'cloth' = 'all'): number[] => run(4, (i) => pic(Q.paintBanner(W, blow, k, (i / 4) * Math.PI * 2, part), Q.BANNER_CANVAS));
  const shut = (up: number, open: readonly [number, number]): number => pic(Q.paintShutters(along, W, up, open, TINT), Q.SHUTTER_CANVAS);
  const lamp = (blow: typeof TO, a: number, lit: boolean): number => pic(Q.paintLamp(W, blow, a, lit).px, Q.LAMP_CANVAS);
  const scrap = (w: Parameters<typeof Q.paintScrap>[0], n = 8): number[] => run(n, (i) => pic(Q.paintScrap(w, i / n), Q.SCRAP_CANVAS));
  const pics: Record<string, number[]> = {
    hang: ban(TO, 0.07), lean: ban(FROM, 0.45), flat: ban(TO, 1), cloth: ban(TO, 1, 'cloth'), arm: [pic(Q.paintBanner(W, TO, 0, 0, 'arm'), Q.BANNER_CANVAS)],
    lit: [lamp(TO, 4, true)], drawn: [lamp(FROM, 30, true)], out: [lamp(TO, 72, false), lamp(TO, 60, false)], dead: [lamp(TO, 0, false)],
    shutHi: [shut(88, [70, 60]), shut(88, [0, 0]), shut(88, [0, 200])], shutLo: [shut(34, [60, 70]), shut(34, [0, 0]), shut(34, [200, 0])],
    awning: [0.2, 0.45, 0.72, 0.92, 1].map((b) => { const s = stall(0, false, 1, b) as unknown as { img: Px; ax: number; ay: number }; return pic(s.img, { w: s.img.w, h: s.img.h, ax: 100, ay: 182 }); }),
    puff: [9, 9, 14, 14, 20, 20, 27, 27].map((r, i) => pic(Q.paintPuff(r, 31 + i), Q.PUFF_CANVAS)),
    slate: scrap('slate'), paper: scrap('paper'), leaf: scrap('leaf'), button: scrap('button'), linen: scrap('cloth'), dead: scrap('dead'), hat: scrap('hat'), apple: scrap('apple'),
  };
  const name = 'crier_entrance_props';
  const { sheets, raw } = all.write(name);
  const info = { [name]: { sides: 8, lists: [] } };
  writeFileSync(`${DIR}/${name}.json`, JSON.stringify({ figure: name, sheets, frames: all.frames, parts: all.parts, lens: Array.from({ length: 8 }, () => []), at: [], info, pics }));
  console.log(`${name}: ${all.frames.length} pictures on ${sheets.length} sheets, ${(raw / 1e6).toFixed(1)} MB raw`);
}
const [bx, by] = [S.bellNow(S.FULL), S.bellNow(S.SHOUT_AT + 0.1)].map((b) => b.rim);
const T: [string, number, string][] = [
  ['ACT', S.ACT, 'his march done: `act` from here'], ['MARCHED', S.MARCHED, 'how far he marches, tiles'], ['PACE', S.PACE, 'tiles a second'], ['CRACK', S.CRACK, 'heels together'],
  ['LOOK_DOWN', S.LOOK_DOWN, 'he looks you down, and up'], ['COUGH', S.COUGH, 'he clears his throat'], ['LIFTS', S.LIFTS, 'the trumpet lifted'], ['LIPS', S.LIPS, 'to his lips: he breathes in'],
  ['FULL', S.FULL, 'and can hold no more'], ['POP', S.POP, 'a button goes'], ['TINK', S.TINK, 'and is on the stones'], ['HUSH', S.HUSH_AT, 'every sound cut'], ['SHOUT', S.SHOUT_AT, 'THE SHOUT'],
  ['SHOUT_END', S.SHOUT_END, 'his breath is out'], ['CLINK', S.CLINK, 'the last slate falls, and is heard'], ['PROUD', S.PROUD, 'very satisfied'], ['LONG', S.LONG, "his fight's own stand"],
];
const v3 = (n: string, v: readonly number[], w: string): string => `## ${w} (his lengths: toward the hero, to his left, up)\nconst ${n} := Vector3(${v.map((q) => q.toFixed(2)).join(', ')})\n`;
writeFileSync('godot/scripts/crier_entrance_times.gd', `## WRITTEN BY tools/bake_crier_entrance.ts, never by hand: the times of the Crier's entrance as drawn, seconds (src/art/crier_scene.ts).\nextends RefCounted\n\n${T.map(([n, v, w]) => `## ${w}\nconst ${n} := ${Number.isInteger(v) ? v.toFixed(1) : +v.toFixed(6)}\n`).join('')}## each boot down on the march\nconst HEELS := [${S.HEELS.map((h) => h.toFixed(4)).join(', ')}]\n${v3('BELL_FULL', bx, "his trumpet's mouth as his breath is fullest")}${v3('BELL', by, 'and as he shouts')}${v3('BUTTON', S.buttonAt(), 'where the button goes from')}`);
