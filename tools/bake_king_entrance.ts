// THE KING'S ENTRANCE, BAKED FOR GODOT (src/art/king_scene.ts; played by godot/scripts/boss_cines/gking.gd). Pictures of their own, in layers
// (his bed, its curtains, him and the thing, the bird, the dust), read as his hall is come into and let go of as his fight begins; nothing of
// his fight's files is opened.
//   npx tsx tools/bake_king_entrance.ts          (about a minute; run again, the same bytes)
//   KING_ANEW=1 npx tsx tools/bake_king_entrance.ts     the same scene with him painted anew (src/art/gking_anew_scene.ts): king_entrance_anew
// Makes godot/assets/monsters/king_entrance-<n>.png and king_entrance.json, and godot/scripts/king_entrance_times.gd. Then:
//   godot --headless --path godot --import
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Px } from '../src/engine/px';
import { toSprite } from '../src/art/kit';
import { KE_CANVAS, NIGHT_CANVAS, birdPainted } from '../src/art/king_entrance';
import * as S from '../src/art/king_scene';
import { bodyPicture as anew } from '../src/art/gking_anew_scene';
import { encodePng } from './png.mjs';

declare const process: { env: Record<string, string | undefined>; argv: string[]; execPath: string; execArgv: string[]; exit: (n: number) => void };
(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};
const ANEW = !!process.env.KING_ANEW, NAME = ANEW ? 'king_entrance_anew' : 'king_entrance';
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



const all = new Sheets();
const T = S.T;
/** THE PAINTING IS SHARED OUT: each picture a job, a quarter of them to each of four of this tool run beside each other (`--part k dir`), then laid here. */
type Job = { f: () => Px; ax: number; ay: number };
const jobs: Job[] = [];
const put = (f: () => Px, ax: number = KE_CANVAS.ax, ay: number = KE_CANVAS.ay): number => jobs.push({ f, ax, ay }) - 1;
/** Times from `a` to `b`, `fps` a second (`b` left out). */
const times = (a: number, b: number, fps: number): number[] => Array.from({ length: Math.max(1, Math.round((b - a) * fps)) }, (_, i) => a + i / fps);
const track = (ts: number[], f: (t: number) => number): [number, number][] => ts.map((t) => [Math.round(t * 1e4) / 1e4, f(t)]);
const O = T.CRUSH + 0.1;
const tracks: Record<string, [number, number][]> = {
  curtains: track([0, ...times(T.CURTAINS, T.OPEN + 0.25, 24), T.OPEN + 0.3], (t) => put(() => S.curtains(t))),
  body: track([...times(T.CURTAINS, T.LOOK, 6), ...times(T.LOOK, T.BIRD, 12), ...times(T.BACK, T.HEAVE, 20), ...times(T.HEAVE, O, 30), ...times(O, T.STAND + 0.1, 30), ...times(T.STAND + 0.1, T.HANDS, 12), ...times(T.HANDS, T.STEP, 20), ...times(T.STEP, T.FIGHT, 30), T.FIGHT], (t) => put(() => (ANEW ? anew(t) : S.bodyPicture(t)))),
  bird: track([0, ...times(T.BIRD, T.BACK, 20)], (t) => {
    const lift = S.sm(T.BIRD + 0.03, T.BIRD + 0.24, t) - 0.8 * S.sm(T.SPRING + 0.08, T.SPRING + 0.3, t);
    const key = (Math.PI / 2) * (S.sm(T.TK1, T.TK1 + 0.09, t) + S.sm(T.TK2, T.TK2 + 0.09, t)) + 0.5;
    const jump = S.sm(T.SPRING, T.SPRING + 0.07, t) * (1 + 0.35 * Math.exp(-(t - T.SPRING) * 7) * Math.sin((t - T.SPRING) * 34));
    const open = 0.75 * S.sm(T.TK2 + 0.1, T.TK2 + 0.24, t) + 0.25 * S.sm(T.SPRING, T.SPRING + 0.05, t);
    return put(() => birdPainted(lift, open, t < T.SPRING ? 0 : jump, key), NIGHT_CANVAS.ax, NIGHT_CANVAS.ay);
  }),
};
const pics: Record<string, number[]> = { bed: [put(() => S.bedPicture(true)), put(() => S.bedPicture(false))], posts: [put(() => S.postsPicture())], heap: [put(() => S.heapPicture())] };
for (let s = 0; s < 3; s++) pics[`puff${s}`] = Array.from({ length: 8 }, (_, i) => put(() => S.puffPicture(i / 7, s), 42, 44));
const PARTS = 4;
const file = (dir: string, i: number): string => join(dir, `${i}.raw`);
if (process.argv[2] === '--part') {
  const k = Number(process.argv[3]);
  jobs.forEach((j, i) => {
    if (i % PARTS !== k) return;
    const p = j.f();
    writeFileSync(file(process.argv[4], i), Buffer.concat([Buffer.from(new Uint32Array([p.w, p.h]).buffer), Buffer.from(p.d.buffer, p.d.byteOffset, p.d.length)]));
  });
  process.exit(0);
}
const dir = mkdtempSync(join(tmpdir(), 'king-'));
await Promise.all(Array.from({ length: PARTS }, (_, k) => new Promise<void>((yes, no) => {
  spawn(process.execPath, [...process.execArgv, process.argv[1], '--part', String(k), dir], { stdio: 'inherit' }).on('exit', (c: number | null) => (c === 0 ? yes() : no(new Error(`part ${k}: ${c}`))));
})));
const laid = jobs.map((j, i) => {
  const b = readFileSync(file(dir, i));
  const p = new Px(b.readUInt32LE(0), b.readUInt32LE(4));
  p.d.set(b.subarray(8));
  return all.add(picOf(p, j.ax, j.ay));
});
rmSync(dir, { recursive: true });
for (const v of Object.values(tracks)) for (const q of v) q[1] = laid[q[1]];
for (const v of Object.values(pics)) v.forEach((i, n) => (v[n] = laid[i]));
const { sheets, raw } = all.write(NAME);
writeFileSync(`${DIR}/${NAME}.json`, JSON.stringify({ sheets, frames: all.frames, parts: all.parts, tracks, pics }));
for (const [k, v] of Object.entries(tracks)) {
  const seen = new Set(v.map((q) => q[1]));
  console.log(`${k}: ${v.length} moments, ${seen.size} pictures, ${([...seen].reduce((n, i) => n + all.frames[i][3] * all.frames[i][4] * 4, 0) / 1e6).toFixed(1)} MB`);
}
console.log(`${NAME}: ${all.frames.length} pictures on ${sheets.length} sheets, ${(raw / 1e6).toFixed(1)} MB raw`);
if (!ANEW) writeFileSync('godot/scripts/king_entrance_times.gd', `## WRITTEN BY tools/bake_king_entrance.ts, never by hand: the times of the King's entrance as drawn, seconds from its start (src/art/king_scene.ts T).
extends RefCounted

${Object.entries(T).map(([n, v]) => `const ${n} := ${v.toFixed(4)}`).join('\n')}
`);
