// THE HOLLOW STAG'S ENTRANCE, BAKED FOR GODOT (src/art/stag_scene_move.ts; played by godot/scripts/boss_cines/stag.gd). As the Chained One's
// (tools/bake_chained_entrance.ts): a figure of its own for each side of the clearing the hero comes from, read only where a laying needs it and let go of
// as his fight begins; nothing of his fight's files is opened.
//   npx tsx tools/bake_stag_entrance.ts          both sides and the scene's times (run again, the same bytes)
// Makes godot/assets/monsters/stag_entrance_<r|l>.json and sheets, godot/scripts/stag_entrance_times.gd. Then: godot --headless --path godot --import
import { writeFileSync, existsSync, unlinkSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { toSprite } from '../src/art/kit';
import { STAG_CANVAS, stagPainted } from '../src/art/hollow_stag';
import * as M from '../src/art/stag_scene_move';
import { bankPainted, wispPainted } from '../src/art/stag_scene';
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


const T = M.T;
const C = M.CANVAS;
for (const side of (process.argv[2] ? [process.argv[2]] : ['r', 'l']) as M.Side[]) {
  const t0 = Date.now();
  const all = new Sheets();
  const memo = new Map<string, number>();
  const him = (t: number, on: boolean): number => {
    // (dead still, and then slow: fifteen a second till the tree gives)
    const q = t < T.open ? (t < T.eyes ? 0 : t > T.eyes + 0.25 && t < T.blink - 0.15 ? T.eyes + 0.3 : Math.floor(t * 15 + 1e-6) / 15) : t;
    const key = `${q}:${on}`;
    const was = memo.get(key);
    if (was !== undefined) return was;
    const p = M.himPainted(q, side, on);
    const n = all.add(picOf(p.px, C.ax, C.ay, p.lights));
    memo.set(key, n);
    return n;
  };
  const run = (n: number, f: (i: number) => number): number[] => Array.from({ length: n }, (_, i) => f(i));
  // (the last of all is his fight's stand's own first picture)
  const stood = (): number => { const p = stagPainted('stand', 0, side === 'r' ? 'sideR' : 'sideL'); return all.add(picOf(p.px, STAG_CANVAS.ax, STAG_CANVAS.ay, p.lights)); };
  const last = Math.round((T.end - T.out) * 30);
  const lists: [string, number, number[]][] = [
    ['idle', 10, [him(0, false)]],
    ['scene', 30, run(Math.round(T.out * 30), (i) => him(i / 30, false))],
    ['rear', 30, run(last + 1, (i) => (i === last ? stood() : him(T.out + i / 30, true)))],
  ];
  const pic = (px: Px, ax: number, ay: number): number => all.add(picOf(px, ax, ay));
  const f0 = Math.floor(T.open * 15);
  const f1 = Math.ceil(T.opened * 15);
  const pics = {
    tree: { from: f0 / 15, fps: 15, at: M.PROJ(M.treeRoot(side).x, M.treeRoot(side).y), frames: run(f1 - f0 + 1, (i) => pic(M.treePainted((f0 + i) / 15, side), C.ax, C.ay)) },
    // (his light and his breath: thirty a second, each held for two till he comes down; one dot to two of his)
    shine: { from: M.SHINE.from, fps: 30, at: [0, 0], frames: run(Math.round((M.SHINE.to - M.SHINE.from) * 30), (i) => { const j = M.SHINE.from + i / 30 < T.down - 0.05 ? i - (i % 2) : i; const key = `shine:${j}`; const was = memo.get(key); if (was !== undefined) return was; const p = M.shinePainted(M.SHINE.from + j / 30, side); const part = { w: C.w / 2, h: C.h / 2, ax: C.ax / 2, ay: C.ay / 2, density: 1, lights: [] }; const n = all.add({ px: p, part }); memo.set(key, n); return n; }) },
    bank: { from: 0, fps: 1, at: [0, 0], frames: [pic(bankPainted(960, 340, 3), 480, 314)] },
    wisp: { from: 0, fps: 1, at: [0, 0], frames: [pic(wispPainted(420, 64, 8), 210, 40), pic(wispPainted(300, 40, 5), 150, 8)] },
  };
  const name = `stag_entrance_${side}`;
  const { sheets, raw } = all.write(name);
  const lens = Array.from({ length: 8 }, (_, s) => (s === 0 ? lists.map((l) => l[2].length) : []));
  const at: number[] = [];
  lists.forEach(([, , fr], li) => fr.forEach((f, i) => at.push(0, li, i, f)));
  const info = { [name]: { sides: 8, lists: lists.map(([n, fps]) => ({ name: n, fps })) } };
  const E = M.rootOf(99, side);
  writeFileSync(`${DIR}/${name}.json`, JSON.stringify({ figure: name, sheets, frames: all.frames, parts: all.parts, lens, at, info, pics, shift: { x: E.x / 39.191835884530846, y: -E.y / 39.191835884530846 } }));
  console.log(`${name}: ${all.frames.length} pictures on ${sheets.length} sheets, ${(raw / 1e6).toFixed(1)} MB raw, ${Date.now() - t0} ms`);
}
const L: [string, number][] = Object.entries(T).flatMap(([k, v]): [string, number][] => (Array.isArray(v) ? v.map((q, i): [string, number] => [`${k.toUpperCase()}_${i + 1}`, q as number]) : [[k.toUpperCase(), v as number]]));
writeFileSync('godot/scripts/stag_entrance_times.gd', `## WRITTEN BY tools/bake_stag_entrance.ts, never by hand: the times of the Hollow Stag's entrance as drawn, seconds (src/art/stag_scene_move.ts T).\nextends RefCounted\n\n${L.map(([n, v]) => `const ${n} := ${v}`).join('\n')}\n`);
