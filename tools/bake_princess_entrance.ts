// THE PRINCESS'S ENTRANCE, BAKED FOR GODOT (src/art/princess_scene.ts, princess_swans.ts; played by godot/scripts/boss_cines/princess.gd). As the
// Carrion Queen's (tools/bake_queen_entrance.ts): a figure of its own; nothing of her fight's files is opened.
//   npx tsx tools/bake_princess_entrance.ts      (run again, the same bytes)
// Makes godot/assets/monsters/princess_entrance_far, _near, _swans, _by and godot/scripts/princess_entrance_times.gd. Then:
// godot --headless --path godot --import
import { existsSync, unlinkSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { toSprite } from '../src/art/kit';
import * as S from '../src/art/princess_scene';
import * as W from '../src/art/princess_swans';
import type { Bit } from '../src/art/new_mobs3';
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



/** A picture `K` dots to a length (her fight's are one), said at that fineness (baked_figure.gd density: 2 for one dot to a length). */
const fine = (all: Sheets, p: { px: Px }, can: S.Can, K: number): number => {
  const q = picOf(p.px, can.ax, can.ay, []);
  const d = (q.part.density as number) || 1;
  for (const k of ['w', 'h', 'ax', 'ay']) q.part[k] = ((q.part[k] as number) * d) / (2 * K);
  q.part.density = 2 * K;
  return all.add(q);
};
const canOf = (K: number, w: number, h: number, ax: number, ay: number): S.Can => ({ w: Math.round(w * K), h: Math.round(h * K), ax: Math.round(ax * K), ay: Math.round(ay * K) });
const run = (n: number, f: (i: number) => number): number[] => Array.from({ length: n }, (_, i) => f(i));
/** Four figures, so that each is read only for its own part of the scene: her far off and what is round her; her near; the eleven; those that go by us. */
const SET = { far: new Sheets(), near: new Sheets(), swans: new Sheets(), by: new Sheets() };
const pics: Record<string, Record<string, number[]>> = { far: {}, near: {}, swans: {}, by: {} };

// HER
const her = (set: Sheets, t: number, K: number): number => {
  const can = canOf(K, 190, 180, 105, 130);
  return fine(set, S.paintFine((st) => S.herBits(S.herAt(t), st), K, S.degAt(t), can, [0, 0, 40], undefined, S.offAt(t)), can, K);
};
type L = [string, number, number[]];
const list = (set: Sheets, K: number, name: string, from: number, to: number, fps: number): L => [name, fps, run(Math.round((to - from) * fps), (i) => her(set, from + i / fps, K))];
const FAR: L[] = [
  list(SET.far, 2, 'idle', 0, S.STITCH, 15),
  list(SET.far, 2, 'heard', S.STOP, S.NEAR_FROM, 15),
  list(SET.far, 2, 'wings', S.FAR_FROM, S.LONG, 20),
];
const NEARS: L[] = [
  list(SET.near, S.NEAR_K, 'rise', S.NEAR_FROM, S.SHAKE, 20),
  list(SET.near, S.NEAR_K, 'shake', S.SHAKE, S.HOLD, 30),
  list(SET.near, S.NEAR_K, 'fit', S.HOLD, S.LOWER, 12),
  list(SET.near, S.NEAR_K, 'lower', S.LOWER, S.HUSH, 20),
  list(SET.near, S.NEAR_K, 'hush', S.HUSH, S.FALL, 15),
  list(SET.near, S.NEAR_K, 'fall', S.FALL, S.FAR_FROM, 24),
];
// HER SEAT AND THE NETTLES, for both
for (const [k, K] of [['far', 2], ['near', S.NEAR_K]] as const) {
  const c0 = canOf(K, 80, 70, 40, 45);
  pics[k].seat = [fine(SET[k], S.paintFine(() => S.seatBits(), K, S.DEG_KNIT, c0, [0, 0, 8], null), c0, K)];
  const c1 = canOf(K, 44, 44, 22, 34);
  pics[k].nettle = run(5, (n) => fine(SET[k], S.paintFine(() => S.nettlePlant(n + 1), K, 0, c1, [0, 0, 10], null), c1, K));
}

// THE ELEVEN
const swan = (set: Sheets, P: W.SwanAt, deg: number, K: number): number => {
  const can = canOf(K, 190, 180, 95, 115);
  return fine(set, S.paintFine(() => {
    const bits: Bit[] = [];
    W.swanSolids(P, (part, piece, shape) => bits.push({ part, piece, shape }));
    return bits;
  }, K, deg, can, [0, 0, 14], P.hid ? null : undefined), can, K);
};
const Z: S.V = [0, 0, 0];
const BEATS = 6;
const ups: number[] = [];
S.ELEVEN.forEach(([x, y, off], i) => {
  // (the way to the hero from there, on the floor: world tiles, x down to the right and y down to the left)
  const wx = (x / 32 + y / 16) / 2, wy = (y / 16 - x / 32) / 2;
  const to = (Math.atan2(S.MARK[1] - wy, S.MARK[0] - wx) * 180) / Math.PI;
  const deg = -(to + off);
  const sd = i * 17 + 3;
  const put = (P: W.SwanAt, d = deg): number => swan(SET.swans, P, d, S.SWAN_K);
  const [turn, nose, roll] = S.UPWARD[i];
  ups.push(deg + turn);
  Object.assign(pics.swans, {
    [`sleep${i}`]: run(3, (k) => put(W.onGround(Z, 0, 0, off, sd, k * 0.9 - 0.9))),
    ...(i === 5 || i === 2 ? { [`stir${i}`]: run(6, (k) => put({ ...W.onGround(Z, 0, 0, off, sd), stir: Math.sin((Math.PI * (k + 0.5)) / 6) })) } : {}),
    [`neck${i}`]: run(7, (k) => put(W.onGround(Z, 0, (k + 1) / 7, off, sd))),
    [`hiss${i}`]: run(3, (k) => put(W.hissing(0, off, (k + 1) / 3, sd))),
    [`open${i}`]: run(3, (k) => put(W.goingUp(0, off, (k + 0.5) / 3, nose, roll, sd), deg + turn * ((k + 0.5) / 3))),
    ...(i === 0 || i === 1 || i === 3 ? {} : { [`fly${i}`]: run(BEATS, (k) => put(W.flying(Z, 0, nose, roll, k / BEATS, sd, i % 3 ? 0.6 : 0), deg + turn)) }),
  });
});
S.NEAR.forEach(([deg, nose, roll, K], i) => (pics.by[`by${i}`] = run(BEATS, (k) => swan(SET.by, W.flying(Z, 0, nose, roll, k / BEATS, i * 19 + 7, 0), deg, K))));
S.DOWNFALL.forEach(([K, a, b], i) => {
  const can = canOf(K, 30, 30, 15, 15);
  const r = (a * Math.PI) / 180;
  pics.by[`feather${i}`] = [fine(SET.by, S.paintFine((st) => {
    const bits: Bit[] = [];
    // (its way across the picture, its face turned from the eye by how it lies)
    const X: S.V = [Math.SQRT1_2, -Math.SQRT1_2, 0], Y: S.V = [-0.35, -0.35, 0.87];
    const mixv = (p: S.V, q: S.V, u: number, v: number): S.V => [p[0] * u + q[0] * v, p[1] * u + q[1] * v, p[2] * u + q[2] * v];
    const way = mixv(X, Y, Math.cos(r), Math.sin(r));
    const flat = mixv(mixv(X, Y, -Math.sin(r), Math.cos(r)), st.eye, b, Math.sqrt(1 - b * b));
    W.featherSolids([0, 0, 0], way, flat, (part, piece, shape) => bits.push({ part, piece, shape }));
    return bits;
  }, K, 0, can, [0, 0, 0], null), can, K)];
});

/** The floor's way a figure turned `deg` faces, on the screen (dots at zoom 1 a tile). */
const seat2 = ((): readonly [number, number] => {
  const wx = S.SEAT[0] / 39.19, wy = -S.SEAT[1] / 39.19;
  return [(wx - wy) * 32, (wx + wy) * 16];
})();
const mark2: readonly [number, number] = [(S.MARK[0] - S.MARK[1]) * 32, (S.MARK[0] + S.MARK[1]) * 16];
let whole = 0;
const save = (key: keyof typeof SET, lists: L[], more: Record<string, unknown> = {}): void => {
  const name = `princess_entrance_${key}`;
  const all = SET[key];
  const { sheets, raw } = all.write(name);
  whole += raw;
  const lens = Array.from({ length: 8 }, (_, s) => (s === 0 ? lists.map((l) => l[2].length) : []));
  const at: number[] = [];
  lists.forEach(([, , fr], li) => fr.forEach((f, i) => at.push(0, li, i, f)));
  const info = { [name]: { sides: 8, lists: lists.map(([n, fps]) => ({ name: n, fps })) } };
  writeFileSync(`${DIR}/${name}.json`, JSON.stringify({ figure: name, sheets, frames: all.frames, parts: all.parts, lens, at, info, pics: pics[key], ...more }));
  console.log(`${name}: ${all.frames.length} pictures on ${sheets.length} sheets, ${(raw / 1e6).toFixed(1)} MB raw`);
};
save('far', FAR, { mark: S.MARK, seat: seat2, lie: S.ELEVEN, up: ups, nettles: S.nettleBed(seat2, mark2) });
save('near', NEARS);
save('swans', []);
save('by', []);
console.log(`all: ${(whole / 1e6).toFixed(1)} MB raw`);
const T: [string, number, string][] = [
  ['STITCH', S.STITCH, 'one stitch, a tick'], ['STOP', S.STOP, 'the needles stop, the necks go up'], ['NEAR_FROM', S.NEAR_FROM, 'her near pictures from here'], ['BITE', S.BITE + 0.24, 'the thread bitten through'],
  ['RISE', S.RISE, 'she gets up and turns'], ['SHAKE', S.SHAKE, 'the shirt shaken out'], ['HOLD', S.HOLD, 'held up whole before her'], ['LOWER', S.LOWER, 'lowered: her face'], ['NOD', S.NOD, 'it fits'], ['HUSH', S.HUSH, 'a finger to her lips'],
  ['FALL', S.FALL, 'she lets it fall: they go up'], ['COVER', S.COVER, 'wings the whole picture'], ['FAR_FROM', S.FAR_FROM, 'her far pictures again'], ['LONG', S.LONG, "her fight's own stand"],
];
writeFileSync('godot/scripts/princess_entrance_times.gd', `## WRITTEN BY tools/bake_princess_entrance.ts, never by hand: the times of the Princess's entrance as drawn, seconds from the hero's coming (src/art/princess_scene.ts).
extends RefCounted

${T.map(([n, v, w]) => `## ${w}\nconst ${n} := ${v.toFixed(4)}`).join('\n')}
`);
