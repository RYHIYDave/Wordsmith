// FLOORS 5 TO 8'S MONSTERS AND BOSSES TRULY TURNED (art/facings_turn.ts; the art rulebook's Monsters 9): their pictures for the
// owner, and every list of every side painted once to be sure each is whole.
//   npx tsx tools/facings_f05_08.ts sheet <figure> <out.png>         every side at its size and at 3x, standing and mid-attack
//   npx tsx tools/facings_f05_08.ts moves <figure> <out.png>         every list of every side, a few frames of each (for checking)
//   npx tsx tools/facings_f05_08.ts film <figure> <dir>              a boss's turn-around, its frames as PNGs (ffmpeg makes the film)
//   npx tsx tools/facings_f05_08.ts count <figure>                   every frame of every side painted; how long it took
import fs from 'node:fs';
import path from 'node:path';
import { Px } from '../src/engine/px';
import type { Sprite } from '../src/engine/px';
import type { ActorArt, AnimSet, Clip } from '../src/art/actor_types';
import { FLESH_ACTION, makeFleshmancerActionArt } from '../src/art/fleshmancer_action';
import { makeFleshmancerArt3 } from '../src/art/fleshmancer';
import { act1Fig } from '../src/art/act1_figs/index';
import { makeBestiary } from '../src/art/bestiary';
import { turnedSides } from '../src/art/facings_turn';
import { sidesOf } from '../src/render/monster_sides';
import { withTurns } from '../src/art/facings_f05_08';
import { ALL_OF_IT, useAllOfIt } from '../src/game/all_of_it';
import { ENEMY_MOVES, useEnemyMoves } from '../src/game/enemy_moves';
import { FLOOR_LOOKS, useFloorLooks } from '../src/game/floor_looks';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};
declare const process: { argv: string[]; exit(n: number): never };

// (the switches as the bake sets them: tools/godot_monster_lists.ts)
useEnemyMoves(ENEMY_MOVES.on);
useFloorLooks(FLOOR_LOOKS.on);
useAllOfIt(ALL_OF_IT.on);
makeBestiary();

const [what, figure, out] = process.argv.slice(2);
const n0 = sidesOf(figure);
const count = n0 === 4 || n0 === 8 ? n0 : 0;
if (!count) {
  console.error(`not one of floors 5 to 8's: ${figure}`);
  process.exit(1);
}
// (made fresh for each side as the game makes it: act1Fig's, or the bestiary's own for the first five floors' bosses)
const OWN: Record<string, () => ActorArt> = { fleshmancer: withTurns('fleshmancer', () => (FLESH_ACTION.on ? makeFleshmancerActionArt() : makeFleshmancerArt3())) };
const make = act1Fig(figure as never)?.make ?? OWN[figure];
if (!make) throw new Error(`no figure ${figure}`);
// (its make function gives its turned sides itself: art/facings_f05_08.ts withTurns)
const art = make();
const sides = turnedSides(art, count);
const NAMES = count === 4 ? ['front', 'back', 'frontL', 'backL'] : ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];

const BG: [number, number, number] = [38, 34, 31];
const pic = (s: Sprite): Px => s.img as unknown as Px;
const dens = (s: Sprite): number => s.density ?? 1;

/** Frames laid out in a grid of cells, each on its floor point; `k` times as big. */
function grid(rows: (Sprite | null)[][], k: number, pad = 8): { w: number; h: number; d: Uint8ClampedArray } {
  let left = 0;
  let right = 0;
  let up = 0;
  let down = 0;
  for (const r of rows)
    for (const s of r) {
      if (!s) continue;
      const D = dens(s);
      left = Math.max(left, s.ax * D);
      right = Math.max(right, pic(s).w - s.ax * D);
      up = Math.max(up, s.ay * D);
      down = Math.max(down, pic(s).h - s.ay * D);
    }
  const cw = Math.ceil(left + right) + pad;
  const ch = Math.ceil(up + down) + pad;
  const cols = Math.max(...rows.map((r) => r.length));
  const W = cols * cw * k;
  const H = rows.length * ch * k;
  const d = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const shade = 0;
    d[i * 4] = BG[0] + shade;
    d[i * 4 + 1] = BG[1] + shade;
    d[i * 4 + 2] = BG[2] + shade;
    d[i * 4 + 3] = 255;
  }
  rows.forEach((r, ri) =>
    r.forEach((s, ci) => {
      // (a faint floor mark under each cell's floor point)
      const fx = ci * cw + Math.round(pad / 2 + left);
      const fy = ri * ch + Math.round(pad / 2 + up);
      for (let dx = -6; dx <= 6; dx++) {
        const X = fx + dx;
        for (let yy = 0; yy < k; yy++)
          for (let xx = 0; xx < k; xx++) {
            const o = ((fy * k + yy) * W + X * k + xx) * 4;
            d[o] = 70;
            d[o + 1] = 64;
            d[o + 2] = 58;
          }
      }
      if (!s) return;
      const p = pic(s);
      const D = dens(s);
      const x0 = fx - Math.round(s.ax * D);
      const y0 = fy - Math.round(s.ay * D);
      for (let y = 0; y < p.h; y++)
        for (let x = 0; x < p.w; x++) {
          const i = (y * p.w + x) * 4;
          const a = p.d[i + 3];
          if (!a) continue;
          for (let yy = 0; yy < k; yy++)
            for (let xx = 0; xx < k; xx++) {
              const o = (((y0 + y) * k + yy) * W + (x0 + x) * k + xx) * 4;
              const A = a / 255;
              d[o] = Math.round(p.d[i] * A + d[o] * (1 - A));
              d[o + 1] = Math.round(p.d[i + 1] * A + d[o + 1] * (1 - A));
              d[o + 2] = Math.round(p.d[i + 2] * A + d[o + 2] * (1 - A));
            }
        }
    }),
  );
  return { w: W, h: H, d };
}

function save(file: string, g: { w: number; h: number; d: Uint8ClampedArray }): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, encodePng(g.w, g.h, Buffer.from(g.d.buffer)));
}

/** Two pictures side by side (the first above the second if `below`). */
function join(a: { w: number; h: number; d: Uint8ClampedArray }, b: { w: number; h: number; d: Uint8ClampedArray }): { w: number; h: number; d: Uint8ClampedArray } {
  const W = Math.max(a.w, b.w);
  const H = a.h + b.h + 12;
  const d = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    d[i * 4] = 20;
    d[i * 4 + 1] = 18;
    d[i * 4 + 2] = 16;
    d[i * 4 + 3] = 255;
  }
  for (const [g, oy] of [[a, 0], [b, a.h + 12]] as const)
    for (let y = 0; y < g.h; y++) d.set(g.d.subarray(y * g.w * 4, (y + 1) * g.w * 4), ((oy + y) * W) * 4);
  return { w: W, h: H, d };
}

/** Its attack (its own clip, else its three frames), and the frame where the blow lands. */
function attackOf(set: AnimSet): { c: Clip; at: number } {
  const c = set.clips?.attack ?? { frames: set.attack, fps: 6 };
  const at = c.hit !== undefined ? Math.min(c.frames.length - 1, Math.round(c.hit * c.fps)) : Math.floor(c.frames.length / 2);
  return { c, at };
}

/** Every list of a set by name, in the order the game lists them (tools/godot_monster_lists.ts). */
function listsOf(set: AnimSet): [string, Sprite[]][] {
  const out: [string, Sprite[]][] = [['idle', set.idle], ['walk', set.walk]];
  const c = set.clips;
  if (c) {
    for (const k of ['attack', 'heavy', 'die', 'reel'] as const) if (c[k]) out.push([k, c[k]!.frames]);
    for (const [k, clip] of Object.entries(c.moves ?? {})) out.push([k, clip.frames]);
  }
  return out;
}

const t0 = Date.now();
if (what === 'sheet') {
  const stand = sides.map((s) => s.idle[0]);
  const hit = sides.map((s) => {
    const { c, at } = attackOf(s);
    return c.frames[at];
  });
  const wind = sides.map((s) => {
    const { c, at } = attackOf(s);
    return c.frames[Math.max(0, Math.round(at * 0.6))];
  });
  const small = grid([stand, wind, hit], 1);
  const big = grid([stand, hit], 3);
  save(out, join(small, big));
  console.log(`${figure}: ${NAMES.join(', ')} -> ${out} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
} else if (what === 'moves') {
  // a row per list and side: up to 8 frames of it, evenly through it
  const rows: (Sprite | null)[][] = [];
  const names = listsOf(sides[0]).map(([n]) => n);
  for (const n of names)
    sides.forEach((s) => {
      const l = listsOf(s).find(([m]) => m === n)?.[1] ?? [];
      const k = Math.min(8, l.length);
      rows.push(Array.from({ length: k }, (_, i) => l[Math.round((i * (l.length - 1)) / Math.max(1, k - 1))]));
    });
  save(out, grid(rows, 1, 4));
  console.log(`${figure}: lists ${names.join(', ')} x ${NAMES.length} sides -> ${out} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
} else if (what === 'count') {
  let n = 0;
  sides.forEach((s, v) => {
    for (const [name, l] of listsOf(s)) {
      for (let i = 0; i < l.length; i++) {
        const f = l[i];
        if (!f || !pic(f).w) throw new Error(`${figure} ${NAMES[v]} ${name} ${i}: no picture`);
        n++;
      }
    }
  });
  console.log(`${figure}: ${n} frames over ${NAMES.length} sides painted (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
} else if (what === 'film') {
  // A TURN-AROUND: 1920 x 1080 at 30 a second, about 6 s: standing (its idle going round), turned through all eight, half a
  // second on each (4 s); then its attack from three sides (front, frontL, back) a second or so each. Each frame at 5x, on its floor point.
  const order = [0, 2, 3, 4, 5, 6, 1, 7]; // round the way he turns: front, toward, frontL, sideL, backL, away, back, side
  const shots: Sprite[] = [];
  let tick = 0;
  for (const v of order) {
    const s = sides[v];
    const fps = s.idleFps ?? 2;
    for (let f = 0; f < 15; f++, tick++) shots.push(s.idle[Math.floor((tick / 30) * fps) % s.idle.length]);
  }
  for (const v of [0, 3, 1]) {
    const { c } = attackOf(sides[v]);
    const n = Math.min(c.frames.length, Math.round((c.frames.length / c.fps) * 30));
    const len = Math.min(n, 36);
    for (let f = 0; f < len; f++) shots.push(c.frames[Math.min(c.frames.length - 1, Math.floor((f / 30) * c.fps * (n / len)))]);
  }
  fs.mkdirSync(out, { recursive: true });
  // the same scale and floor point for every frame
  let up = 0;
  let down = 0;
  let side = 0;
  // (sized to it standing: an attack's reach may run off the edges)
  for (const s of shots.slice(0, 120)) {
    const D = dens(s);
    up = Math.max(up, s.ay * D);
    down = Math.max(down, pic(s).h - s.ay * D);
    side = Math.max(side, s.ax * D, pic(s).w - s.ax * D);
  }
  const W = 1920;
  const H = 1080;
  const k = Math.max(1, Math.floor(Math.min((H * 0.62) / (up + down), (W * 0.5) / (2 * side))));
  const fx = Math.round(W / 2);
  const fy = Math.round((H - (up + down) * k) / 2 + up * k);
  shots.forEach((s, i) => {
    const d = new Uint8ClampedArray(W * H * 4);
    for (let j = 0; j < W * H; j++) {
      d[j * 4] = BG[0];
      d[j * 4 + 1] = BG[1];
      d[j * 4 + 2] = BG[2];
      d[j * 4 + 3] = 255;
    }
    const p = pic(s);
    const D = dens(s);
    const x0 = fx - Math.round(s.ax * D) * k;
    const y0 = fy - Math.round(s.ay * D) * k;
    for (let y = 0; y < p.h; y++)
      for (let x = 0; x < p.w; x++) {
        const q = (y * p.w + x) * 4;
        const a = p.d[q + 3];
        if (!a) continue;
        const A = a / 255;
        for (let yy = 0; yy < k; yy++) {
          const Y = y0 + y * k + yy;
          if (Y < 0 || Y >= H) continue;
          for (let xx = 0; xx < k; xx++) {
            const X = x0 + x * k + xx;
            if (X < 0 || X >= W) continue;
            const o = (Y * W + X) * 4;
            d[o] = Math.round(p.d[q] * A + d[o] * (1 - A));
            d[o + 1] = Math.round(p.d[q + 1] * A + d[o + 1] * (1 - A));
            d[o + 2] = Math.round(p.d[q + 2] * A + d[o + 2] * (1 - A));
          }
        }
      }
    fs.writeFileSync(path.join(out, `f${String(i).padStart(4, '0')}.png`), encodePng(W, H, Buffer.from(d.buffer)));
  });
  console.log(`${figure}: ${shots.length} film frames at ${k}x -> ${out} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
} else {
  console.error('sheet | moves | count | film');
  process.exit(1);
}
