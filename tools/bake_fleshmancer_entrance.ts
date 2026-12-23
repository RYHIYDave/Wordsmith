// THE FLESHMANCER'S ENTRANCE, BAKED FOR GODOT (src/art/fleshmancer_sewing.ts; played by godot/scripts/boss_cines/fleshmancer.gd), as the
// Chained One's is (tools/bake_chained_entrance.ts): each side the scene is seen from is A FIGURE OF ITS OWN, read only where a laying
// needs it and let go of as his fight begins; nothing of his fight's files is opened.
//   npx tsx tools/bake_fleshmancer_entrance.ts            both sides, and the scene's times (run again, the same bytes)
//   npx tsx tools/bake_fleshmancer_entrance.ts side       one of them
// Makes godot/assets/monsters/fleshmancer_entrance_<side>.json (a figure as baked_figure.gd reads one; `info` its lists; `dead` the slab
// and the dead man on it, picture by picture of the scene) and its sheets, and godot/scripts/fleshmancer_entrance_times.gd.
// ALL OF IT IS HUNG FROM WHERE HIS FIGHT TAKES HIM UP, behind the slab: his place never changes. Then: godot --headless --path godot --import
import { existsSync, unlinkSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { toSprite } from '../src/art/kit';
import * as S from '../src/art/fleshmancer_sewing';
import { encodePng } from './png.mjs';

declare const process: { argv: string[] };
(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};
const DIR = 'godot/assets/monsters';
const SHEET = 2048;
type Pic = { px: Px; part: Record<string, unknown> };
/** A painting trimmed to what is painted, its anchor and its lights with it. */
const picOf = (p: S.SewPainted, dx = 0, dy = 0): Pic => {
  const s = toSprite({ px: p.px, lights: p.lights } as never, null as never, p.ax + dx, p.ay + dy) as unknown as { img: Px; w: number; h: number; ax: number; ay: number; density?: number; lights?: { x: number; y: number; r: number; a?: number }[] };
  const lights = (s.lights ?? []).map((l) => ({ ...l, x: +l.x.toFixed(2), y: +l.y.toFixed(2), r: +l.r.toFixed(2), a: +(l.a ?? 0.5).toFixed(3) }));
  return { px: s.img, part: { w: s.w, h: s.h, ax: s.ax, ay: s.ay, density: s.density ?? 1, lights } };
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
  write(name: string): { sheets: string[]; raw: number; disk: number } {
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
        let row = sh.rows.find((q) => q.h >= h && q.x + w <= SHEET);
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
    let disk = 0;
    const names = sheets.map((sh, k) => {
      const wide = Math.max(...sh.at.map(([i, x]) => x + this.pics[i].px.w));
      const px = new Px(wide, sh.high);
      for (const [i, x, y] of sh.at) {
        const p = this.pics[i].px;
        for (let r = 0; r < p.h; r++) px.d.set(p.d.subarray(r * p.w * 4, (r + 1) * p.w * 4), ((y + r) * wide + x) * 4);
      }
      raw += px.d.length;
      const png = Buffer.from(encodePng(px.w, px.h, px.d));
      disk += png.length;
      writeFileSync(`${DIR}/${name}-${k}.png`, png);
      return `${name}-${k}.png`;
    });
    for (let k = names.length; existsSync(`${DIR}/${name}-${k}.png`); k++) unlinkSync(`${DIR}/${name}-${k}.png`);
    return { sheets: names, raw, disk };
  }
}

const IDLE_FPS = 15;
const run = (n: number, f: (i: number) => number): number[] => Array.from({ length: n }, (_, i) => f(i));
for (const view of (process.argv[2] ? [process.argv[2]] : ['side', 'sideL']) as S.SewView[]) {
  const t0 = Date.now();
  const all = new Sheets();
  const [dx, dy] = [view === 'side' ? S.DOTS[0] : -S.DOTS[0], -S.DOTS[1]];
  const N = Math.round(S.SCENE_LONG * 30);
  const him = (move: 'idle' | 'scene', t: number): number => all.add(picOf(S.paintHim(move, t, view), dx, dy));
  // (the last of all is his fight's stand's own first picture)
  const lists: [string, number, number[]][] = [
    ['idle', IDLE_FPS, run(Math.round(S.WAIT_LONG * IDLE_FPS), (i) => him('idle', i / IDLE_FPS))],
    ['scene', 30, run(N + 1, (i) => (i === N ? all.add(picOf(S.paintStood(view))) : him('scene', i / 30)))],
  ];
  const dead = run(Math.ceil(S.SUNK * 30), (i) => {
    const p = S.paintDead('scene', i / 30, view);
    return p ? all.add(picOf(p, dx, dy)) : -1;
  });
  const name = `fleshmancer_entrance_${view}`;
  const { sheets, raw, disk } = all.write(name);
  const lens = Array.from({ length: 8 }, (_, s) => (s === 0 ? lists.map((l) => l[2].length) : []));
  const at: number[] = [];
  lists.forEach(([, , fr], li) => fr.forEach((f, i) => at.push(0, li, i, f)));
  const info = { [name]: { sides: 8, lists: lists.map(([n, fps]) => ({ name: n, fps })) } };
  writeFileSync(`${DIR}/${name}.json`, JSON.stringify({ figure: name, sheets, frames: all.frames, parts: all.parts, lens, at, info, dead, place: { along: S.BEHIND[0], far: S.BEHIND[1] } }));
  console.log(`${name}: ${all.frames.length} pictures on ${sheets.length} sheets, ${(raw / 1e6).toFixed(1)} MB raw, ${(disk / 1e6).toFixed(2)} MB on disk, ${Date.now() - t0} ms`);
}
const T: [string, number, string][] = [
  ['WAIT', S.WAIT_LONG, 'his waiting, once round'], ['PRICK', S.PRICK, 'the needle in'], ['PULL', S.PULL, 'the last pull begins'], ['TIGHT', S.TIGHT, 'the thread tight'], ['CUT', S.CUT, 'cut: silence'],
  ['EYES', S.EYES, 'the dead man opens his eyes'], ['SIT', S.SIT, 'he sits up'], ['SAT', S.SAT, 'bolt upright'], ['ARM', S.ARM, 'his arm comes up'], ['POINTS', S.POINTS, 'and stops: it points at the hero'], ['HOOD', S.HOOD, "his hood turns along the finger"],
  ['FALL', S.FALL, 'the dead man falls back'], ['FELL', S.FELL, 'dead again'], ['SINK', S.SINK, 'the slab goes down'], ['SUNK', S.SUNK, 'nothing of it left on the floor'], ['RISE', S.RISE, 'he goes up'], ['RISEN', S.RISEN, 'at his full height'], ['SAY', S.SAY, 'his line'], ['VOICE', S.VOICE, 'how long his line is, voiced'],
  ['CALL', S.CALL, 'his staff comes to him'], ['CAUGHT', S.CAUGHT, 'caught, its skull roaring'], ['SETTLE', S.SETTLE, "he comes down into his fight's own stand"], ['SCENE', S.SCENE_LONG, 'stood in it'],
];
writeFileSync('godot/scripts/fleshmancer_entrance_times.gd', `## WRITTEN BY tools/bake_fleshmancer_entrance.ts, never by hand: the times of the Fleshmancer's entrance as drawn, seconds (src/art/fleshmancer_sewing.ts).\nextends RefCounted\n\n${T.map(([n, v, w]) => `## ${w}\nconst ${n} := ${Number.isInteger(v) ? v.toFixed(1) : +v.toFixed(6)}\n`).join('')}`);
