// THE PRINCESS'S ENTRANCE, BAKED FOR GODOT (src/art/princess_scene.ts, princess_swans.ts; played by godot/scripts/boss_cines/princess.gd). As the
// Carrion Queen's (tools/bake_queen_entrance.ts): a figure of its own; nothing of her fight's files is opened.
//   npx tsx tools/bake_princess_entrance.ts      (run again, the same bytes)
// Makes godot/assets/monsters/princess_entrance.json and its sheets (where the eleven lie said in it). Then:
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



const all = new Sheets();
/** A picture `K` dots to a length (her fight's are one), said at that fineness (baked_figure.gd density: 2 for one dot to a length). */
const fine = (p: { px: Px; lights: unknown[] }, can: S.Can, K: number): number => {
  const q = picOf(p.px, can.ax, can.ay, []);
  const d = (q.part.density as number) || 1;
  for (const k of ['w', 'h', 'ax', 'ay']) q.part[k] = ((q.part[k] as number) * d) / (2 * K);
  q.part.density = 2 * K;
  return all.add(q);
};
const her = (H: S.HerAt, deg: number, K: number, long = 1): number => {
  const can: S.Can = { w: Math.round(150 * K * long), h: Math.round(170 * K * long), ax: Math.round(75 * K * long), ay: Math.round(125 * K * long) };
  return fine(S.paintFine((st) => S.herBits(H, st), K, deg, can, [0, 0, 40]), can, K);
};
const swan = (P: W.SwanAt, deg: number, K: number): number => {
  const can: S.Can = { w: Math.round(190 * K), h: Math.round(170 * K), ax: Math.round(95 * K), ay: Math.round(110 * K) };
  return fine(S.paintFine(() => {
    const bits: Bit[] = [];
    W.swanSolids(P, (part, piece, shape) => bits.push({ part, piece, shape }));
    return bits;
  }, K, deg, can, [0, 0, 14], P.hid ? null : undefined), can, K);
};
const pics: Record<string, number[]> = {};
const Z: readonly [number, number, number] = [0, 0, 0];
/** THE ELEVEN, where each lies: from her, on the screen (dots of the game at zoom 1), and how far it is turned from the hero. */
const LIE = S.ELEVEN;
LIE.forEach(([x, y, off], i) => {
  // (the way to the hero from there, on the floor: world tiles, x down to the right and y down to the left)
  const wx = (x / 32 + y / 16) / 2, wy = (y / 16 - x / 32) / 2;
  const to = (Math.atan2(S.MARK[1] - wy, S.MARK[0] - wx) * 180) / Math.PI;
  const deg = -(to + off);
  pics[`swan${i}`] = [0, 0.45, 1].map((k) => swan(W.onGround(Z, 0, k, off, i * 17 + 3), deg, S.SWAN_K));
});
S.STORM.forEach((q, i) => (pics[`up${i}`] = [swan(W.flying(Z, 0, q.pitch, q.roll, q.beat, i * 13 + 5, q.gape ?? 0), q.deg, S.SWAN_K)]));
S.NEAR.forEach((q, i) => (pics[`near${i}`] = [swan(W.flying(Z, 0, q.pitch, q.roll, q.beat, i * 19 + 7, 0), q.deg, q.K)]));
S.DOWNFALL.forEach(([K, a, b], i) => {
  const can: S.Can = { w: Math.round(30 * K), h: Math.round(30 * K), ax: Math.round(15 * K), ay: Math.round(15 * K) };
  const r = (a * Math.PI) / 180;
  pics[`feather${i}`] = [fine(S.paintFine((st) => {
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
const lists: [string, number, number[]][] = [
  ['idle', 10, [her(S.knitting(0, 0.2), S.DEG_KNIT, 2)]],
  ['fit', 10, [her(S.heldUp(0), S.DEG_HIM, 5)]],
  ['hush', 10, [her(S.hushing(0), S.DEG_HIM, 5)]],
  ['risen', 10, [her(S.risen(0), S.DEG_HIM, 2, 1.25)]],
];
const name = 'princess_entrance';
const { sheets, raw } = all.write(name);
const lens = Array.from({ length: 8 }, (_, s) => (s === 0 ? lists.map((l) => l[2].length) : []));
const at: number[] = [];
lists.forEach(([, , fr], li) => fr.forEach((f, i) => at.push(0, li, i, f)));
const info = { [name]: { sides: 8, lists: lists.map(([n, fps]) => ({ name: n, fps })) } };
writeFileSync(`${DIR}/${name}.json`, JSON.stringify({ figure: name, sheets, frames: all.frames, parts: all.parts, lens, at, info, pics, lie: LIE, storm: S.STORM.map((q) => [q.x, q.y, q.z]), near: S.NEAR.map((q) => [q.x, q.y]), mark: S.MARK }));
console.log(`${name}: ${all.frames.length} pictures on ${sheets.length} sheets, ${(raw / 1e6).toFixed(1)} MB raw`);
