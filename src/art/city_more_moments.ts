// THE CITY TOWN'S OTHER FOUR MOMENTS (the page City Town Moments, the four left after the first four). A MOCK-UP: NOTHING OF THE
// GAME IMPORTS THIS FILE; its pictures are made for the Godot version by tools/godot_city_more.ts (godot/assets/city_more/), behind
// main.gd's CITY_MOMENTS_MORE, off until his yes.
//
// His words, 3 Dec 2026: “I'd like to get some ideas for the city town and, like the prison town, have moments that interact with
// the town to move the story and the levels around.  Like the stairs crumbling, the cage coming up, the gate opening, all that
// stuff.  We don't have it for the city town.”
//
// THREE OF THE FOUR ARE PAINTED HERE (the shutters are the camp's own windows, cut from its recorded look by
// tools/godot_city_more_shutters.py):
//   WATER IN THE CAMP (`spoutAt`, `spoutRun`): on the left-hand house front, between two of its low windows, a dressed stone
//     panel with the city's open book carved over a bronze spout, and under it on the ground a stone trough, cracked down its
//     front and dry, dust and a dead leaf in it. The Rat King beaten: the spout coughs dust, spits brown, runs brown, then runs
//     clear and fills the trough, and keeps running.
//   THE BREAD OVEN LIT (`oven`, `board`): in the back row between the tents, a clay oven, a beehive on a stone plinth against the
//     house front, its brick flue up the wall, the plinth running on as a ledge under the window beside it, a board on it. Cold:
//     its mouth black, grey ash in it, the board bare. The Palimpsest beaten: fire catches in its mouth, smoke rises from its flue
//     (the game's, over it), and loaves are set out on the board, one after another, to cool.
//   THE CARTS HAULED OPEN (`cart`): two handcarts, one of crates, one of barrels and sacks, drawn up across the mouth of the street
//     off the yard's right-hand corner, lashed to each other and to the house corners (the ropes are the game's, drawn over them).
//     The first time he walks toward the way on: the ropes are cut and the carts roll off down the street and aside against its
//     house fronts, their wheels turning (`ph`, the spokes' turn).
//
// THE RULES THEY KEEP: as art/act2_kit.ts says (built in depth in floor 4's Scene, 40 units to a tile, picture pixels up; lit from
// the upper left; a step quieter than any word; seams of ink); an honest fire burns orange; nothing cyan, nothing pink.

import type { Sprite } from '../engine/px';
import { inFaceLight, toneAt } from './floor4';
import type { Scene, V3 } from './floor4';
import { BRICK, BRONZE, CREAM, CRUST, DEAL, HOLE, IRON, OAK, ROPE, SOFT_ID, STONE, STRAW, local, scene, turned } from './act2_kit';
import { bright, quietHex } from './act2_quiet';
import { recolor } from './floorkit';
import { GRAIN, compose, hash, mix } from './kit';
import type { Ramp } from './kit';
import { EMBER } from './props';

const X: V3 = [1, 0, 0];
const Y: V3 = [0, 1, 0];
const Z: V3 = [0, 0, 1];
const AX: readonly [V3, V3, V3] = [X, Y, Z];

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const fr = (t: number): number => t - Math.floor(t);
const ease = (t: number): number => {
  const k = clamp01(t);
  return k * k * (3 - 2 * k);
};
const mixRamp = (a: Ramp, b: Ramp, k: number): Ramp => [0, 1, 2, 3, 4].map((i) => mix(a[i], b[i], clamp01(k))) as unknown as Ramp;
const lighter = (r: Ramp): Ramp => [r[1], r[2], r[3], r[4], r[4]] as unknown as Ramp;

/** Running water, clear (the dusk in it), and the brown of the first of it out of a long-dry pipe. */
const CLEAR: Ramp = ['#2e3846', '#44546a', '#62788e', '#8aa2b6', '#b4c4d2'];
const MUD: Ramp = ['#2e2016', '#4a3422', '#6a4c30', '#86653f', '#a08050'];
/** The water standing in the trough: darker, the dusk's sky in it. */
const POOL: Ramp = ['#161a24', '#222a38', '#32404e', '#4c5c6c', '#7c8c98'];
const POOL_MUD: Ramp = ['#1e160f', '#2e2218', '#423222', '#5a442e', '#7a6040'];
/** Dust, a dry pipe's cough. */
const DUST: Ramp = ['#3c363e', '#4e4850', '#645e62', '#7c7674', '#948c86'];
/** The oven's clay, and its ash; soot. */
const OVEN_CLAY: Ramp = ['#2e211e', '#4a352c', '#6a4e3c', '#8a6a50', '#a68666'];
const ASH: Ramp = ['#1a1618', '#2a2528', '#3c3638', '#58504e', '#726a66'];
const SOOT = '#141015';
/** The stone of the camp's yard and of its left-hand front (in the shade), as its look has them: the trough, the oven's plinth;
 * the spout's panel. */
const YARD: Ramp = ['#221e29', '#322d3a', '#423c4a', '#544d5b', '#686070'];
const SHADED: Ramp = ['#231f2e', '#332e41', '#40394d', '#4d4659', '#5d566a'];
bright(EMBER);

/** A picture of a scene: its seams inked, a step quieter, two to a game pixel, anchored on (ox, oy). */
function finish(S: Scene, ox: number, oy: number): Sprite {
  S.seams();
  return compose(null, [recolor(S.p, quietHex)], null).sprite(ox, oy, GRAIN);
}

/** A BOX (its axes `A`, half-sizes `r`), each face's colour handed the point on it in the piece's own frame (`p`), the face's
 * number (0..5: +A0, -A0, +A1, -A1, +A2, -A2) and how it is turned in the world (`n`). */
function bx(S: Scene, c: V3, r: V3, shade: (f: number, p: V3, n: V3) => string | null, id: number, A: readonly [V3, V3, V3] = AX): void {
  S.box(c, A, r, (f, u, v, n) => {
    const ax = f >> 1;
    const s = f % 2 ? -1 : 1;
    const e1 = (ax + 1) % 3;
    const e2 = (ax + 2) % 3;
    const p: V3 = [c[0], c[1], c[2]];
    for (let i = 0; i < 3; i++) p[i] += A[ax][i] * s * r[ax] + A[e1][i] * (2 * u - 1) * r[e1] + A[e2][i] * (2 * v - 1) * r[e2];
    return shade(f, p, n);
  }, id);
}

/** Dressed stone in courses `ch` high, its blocks `cw` long, its joints in ink-dark stone; `seed` its own grain. */
function ashlar(along: number, z: number, n: V3, cw: number, ch: number, seed: number, bias = 0, r: Ramp = STONE): string {
  const course = Math.floor(z / ch);
  const a = along / cw + (course % 2) * 0.5;
  if (fr(z / ch) < 0.12 || fr(a) < 0.06) return r[0];
  return toneAt(n, r, bias + (hash(Math.floor(a), course, seed) - 0.5) * 0.2);
}

// =================================================================================================
// WATER IN THE CAMP: THE SPOUT AND ITS TROUGH (built facing +y, turned to face +x: the left-hand front)

/** Where it is: its middle on the left-hand front's line (the camp's tiles), the tiles its trough stands on. */
export const SPOUT = { x: 16, y: 17.5, tiles: [[16, 17]] as [number, number][] };
/** The trough: its half length along the wall, from and to how far it stands out (y), how high; its walls' thickness. */
const TR = { half: 15, y0: 1, y1: 20, h: 12, wall: 2.5 };
/** The spout's lip (scene units, before it is turned). */
const LIP: V3 = [0, 10, 28];
/** THE FILM (seconds): the coughs of dust; the brown spat; the brown running in; clearing; the water's height (dry, as it runs
 * in, full). `fps` its pictures a second. */
export const WATER = { secs: 3.6, fps: 12, cough: [0.1, 0.45], spit: [0.8, 0.98, 1.14], run: 1.3, clear: [2.2, 3.1], level: [3, 7, 10] } as const;
const SW = 90;
const SH = 90;
const SOX = 40;
const SOY = 66;

/** Where the falling water is, `s` (0 at the lip, 1 where it meets the trough's water at height `lv`). */
function fall(s: number, lv: number): V3 {
  return [0, LIP[1] + 4 * s, LIP[2] - (LIP[2] - lv) * s * s];
}

/**
 * THE SPOUT AND ITS TROUGH at a moment of its film: `run` how much of the stream there is (0 none, 1 full), `clear` how clear its
 * water is (0 brown, 1 clear), `lv` the trough's water's height (3: none, dry), `phase` the stream's flow (0..1, its ripples and
 * splash), `puff` a cough of dust out of the lip (0 none, up to 1 at its biggest), `blobs` the brown spat out (each 0..1 of its
 * flight).
 */
function spoutScene(run: number, clear: number, lv: number, phase: number, puff: number, blobs: readonly number[]): Sprite {
  const base = scene(SW, SH, SOX, SOY);
  const S = turned(base, 1);
  // IN THE HOUSE FRONT: the panel, its cornice, the book carved on it, the boss and the spout
  inFaceLight(false, 1, () => {
    bx(S, [0, 2, 33], [11, 2, 15], (f, p, n) => (f === 2 ? ashlar(p[0] + 11, p[2] - 18, n, 11, 15, 4101, 0.05, SHADED) : toneAt(n, SHADED, 0.05)), 1);
    bx(S, [0, 3.5, 49.5], [13, 3.5, 1.8], (f, _p, n) => toneAt(n, SHADED, f === 4 ? 0.3 : 0.12), 2);
    for (const s of [-1, 1]) {
      const c = Math.cos(0.32);
      const sn = Math.sin(0.32) * s;
      // (the open book's two pages, lines of letters cut in them)
      bx(S, [s * 3.4, 4.6, 41], [3.1, 0.7, 4.4], (f, p, n) => {
        if (f === 2 && Math.abs(fr((p[2] - 36.6) / 2.2) - 0.5) < 0.16 && p[2] > 37.5 && p[2] < 44.5 && Math.abs(p[0] - s * 3.4) < 2.2) return SHADED[0];
        return toneAt(n, SHADED, 0.4);
      }, 3, [[c, -sn, 0], [sn, c, 0], Z]);
    }
    S.egg([0, 4.4, 28.5], AX, [4.6, 2.4, 4.4], (n) => toneAt(n, SHADED, 0.15), 4);
    S.rod([0, 5, 28.5], [LIP[0], LIP[1] - 0.8, LIP[2] + 0.4], 1.9, 1.6, BRONZE, 5);
    S.egg([LIP[0], LIP[1] - 0.4, LIP[2] + 0.4], [Y, X, Z], [0.9, 2.1, 2.0], (n, w) => {
      const q = local(S, w);
      return Math.hypot(q[0] - LIP[0], q[2] - LIP[2] - 0.4) < 0.95 && run < 0.5 ? HOLE : toneAt(n, BRONZE, 0.2);
    }, 6);
  });
  // OUT IN THE STREET: the trough, its floor and its four walls, cracked down its front
  const W = TR.wall;
  const yc = (TR.y0 + TR.y1) / 2;
  // (the crack: a jagged line down the front from its lip, a short branch off it)
  const JAG = [0, 1.6, -0.4, 1.1, -1.2, 0.5, 1.4];
  const crackX = (z: number): number => {
    const k = (TR.h - z) / 2;
    const i = Math.max(0, Math.min(JAG.length - 2, Math.floor(k)));
    return 4 + JAG[i] + (JAG[i + 1] - JAG[i]) * clamp01(k - i);
  };
  const branch = (x: number, z: number): boolean => z > 5 && z < 8.5 && Math.abs(x - (crackX(8.5) - (8.5 - z) * 1.3)) < 0.55;
  const troughFace = (f: number, p: V3, n: V3, which: string): string => {
    if (which === 'front' && f === 2) {
      const d = Math.abs(p[0] - crackX(p[2]));
      if ((d < 0.7 && p[2] > 2) || branch(p[0], p[2])) return lv > 4 ? mix(SOOT, POOL[1], 0.5) : SOOT;
      // (once water stands in it, the crack weeps: wet stone below it)
      if (lv > 4 && d < 2.6 && p[2] < lv - 1) return mix(toneAt(n, YARD, -0.1), POOL[1], 0.45);
    }
    if (f === 4) return toneAt(n, YARD, 0.25 + (hash(Math.floor(p[0] / 5), Math.floor(p[1] / 5), 4102) - 0.5) * 0.12);
    return toneAt(n, YARD, -0.02 + (hash(Math.floor((p[0] + p[1]) / 6), Math.floor(p[2] / 6), 4103) - 0.5) * 0.14);
  };
  bx(S, [0, yc, 1.5], [TR.half, (TR.y1 - TR.y0) / 2, 1.5], (f, p, n) => troughFace(f, p, n, 'floor'), 10);
  bx(S, [0, TR.y1 - W / 2, TR.h / 2], [TR.half, W / 2, TR.h / 2], (f, p, n) => troughFace(f, p, n, 'front'), 11);
  bx(S, [0, TR.y0 + W / 2, TR.h / 2], [TR.half, W / 2, TR.h / 2], (f, p, n) => troughFace(f, p, n, 'back'), 12);
  for (const s of [-1, 1]) bx(S, [s * (TR.half - W / 2), yc, TR.h / 2], [W / 2, (TR.y1 - TR.y0) / 2 - W, TR.h / 2], (f, p, n) => troughFace(f, p, n, 'end'), s > 0 ? 14 : 13);
  // ITS INSIDE: dry, dust and grit and a dead leaf; or water standing, rippled where the stream falls in
  const inX = TR.half - W;
  const in0 = TR.y0 + W;
  const in1 = TR.y1 - W;
  const at = fall(1, lv);
  if (lv <= 3.05) {
    S.quad([[-inX, in0, 3.02], [inX, in0, 3.02], [inX, in1, 3.02], [-inX, in1, 3.02]], (u, v) => {
      const g = hash(Math.floor(u * 22), Math.floor(v * 12), 4104);
      if (Math.abs(u * 1.4 - v - 0.15) < 0.03) return YARD[0];
      return g < 0.12 ? DUST[3] : g < 0.5 ? DUST[1] : DUST[2];
    }, 15);
    S.egg([-5, 8, 3.4], [[0.8, 0.6, 0], [-0.6, 0.8, 0], Z], [2.6, 1.3, 0.5], (n) => toneAt(n, STRAW, -0.2), 16);
  } else {
    const pool = mixRamp(POOL_MUD, POOL, clear);
    S.quad([[-inX, in0, lv], [inX, in0, lv], [inX, in1, lv], [-inX, in1, lv]], (u, v, w) => {
      const q = local(S, w);
      const d = Math.hypot(q[0] - at[0], (q[1] - at[1]) * 1.3);
      if (run > 0.2 && d < 10 && Math.abs(fr(d / 4.5 - phase) - 0.5) < 0.1) return pool[4];
      if (run > 0.2 && d < 2) return pool[3];
      const k = hash(Math.floor(u * 9 + phase * 3), Math.floor(v * 5), 4105);
      return k < 0.07 ? pool[3] : v < 0.3 ? pool[1] : pool[2];
    }, 17);
  }
  // THE STREAM: from the lip, falling, a rope of water with its ripples running down it
  if (run > 0) {
    const ramp = mixRamp(MUD, CLEAR, clear);
    const N = 8;
    for (let i = 0; i < N; i++) {
      const s0 = (i / N) * run;
      const s1 = ((i + 1) / N) * run;
      const r = 1.5 - s0 * 0.4;
      const band = Math.abs(fr(s0 * 2.2 - phase) - 0.5) < 0.18;
      S.rod(fall(s0, lv), fall(s1, lv), r, r - 0.05, band ? lighter(ramp) : ramp, 20 + (i % 2));
    }
    // (the splash where it lands)
    if (run >= 0.98 && lv > 3.05) {
      const ph = Math.floor(phase * 8);
      for (let k = 0; k < 5; k++) {
        const a = hash(k, ph, 4106) * Math.PI * 2;
        const rr = 2 + hash(k, ph + 3, 4107) * 2.5;
        const up = 0.6 + hash(k, ph + 7, 4108) * 2.4;
        S.egg([at[0] + Math.cos(a) * rr, at[1] + Math.sin(a) * rr * 0.6, lv + up], AX, [0.75, 0.75, 0.75], (n) => toneAt(n, ramp, 0.4), 22);
      }
    }
  }
  // A COUGH OF DUST out of the dry lip
  if (puff > 0) {
    for (let k = 0; k < 4; k++) {
      const r = 1.2 + puff * (2 + k * 0.5);
      const c: V3 = [Math.sin(k * 2.1) * puff * 3, LIP[1] + puff * (2.5 + k * 2.2), LIP[2] + puff * (1 + k * 1.4)];
      S.egg(c, AX, [r, r, r * 0.85], (n, w) => (hash(Math.floor(w[0] * 1.5), Math.floor(w[2] * 1.5), 4109 + k) < 0.15 + puff * 0.35 ? null : toneAt(n, DUST, 0.2)), SOFT_ID + 1 + k);
    }
  }
  // THE BROWN SPAT OUT: gobbets flung from the lip into the trough
  blobs.forEach((u, k) => {
    if (u <= 0 || u >= 1) return;
    const c: V3 = [(k - 1) * 4 * u, LIP[1] + (5 + k * 1.5) * u, LIP[2] + 4 * u - (LIP[2] + 4 - 4) * u * u];
    S.egg(c, AX, [1.7, 1.5, 1.4], (n) => toneAt(n, MUD, 0.1), 23 + k);
  });
  return finish(base, SOX, SOY);
}

/** The spout's film at `t` seconds (0..WATER.secs): dry, the coughs, the spitting, brown running in, running clear. */
export function spoutAt(t: number): Sprite {
  const F = WATER;
  let puff = 0;
  F.cough.forEach((c, i) => {
    if (t >= c && t < c + 0.32) puff = Math.max(puff, Math.sin(((t - c) / 0.32) * Math.PI) * (i === 1 ? 1 : 0.65));
  });
  const blobs = F.spit.map((s) => (t - s) / 0.34);
  const run = clamp01((t - F.run) / 0.22);
  const clear = clamp01((t - F.clear[0]) / (F.clear[1] - F.clear[0]));
  const lv = t < F.run + 0.2 ? 3 : F.level[1] + (F.level[2] - F.level[1]) * ease((t - F.run - 0.2) / (F.secs - F.run - 0.2));
  return spoutScene(run, clear, lv, fr(t * 1.6), puff, blobs);
}

/** How many pictures the film has (WATER.fps a second). */
export const SPOUT_FRAMES = Math.round(WATER.secs * WATER.fps) + 1;
/** Running clear and full, from then on: its loop's `k`th picture (of SPOUT_LOOP). */
export const SPOUT_LOOP = 4;
export function spoutRun(k: number): Sprite {
  return spoutScene(1, 1, WATER.level[2], k / SPOUT_LOOP, 0, []);
}
/** Where the lip is and where the stream meets the full trough (the world's frame: turned, the piece's x along the world's -y). */
export const SPOUT_LIP: V3 = [LIP[1], -LIP[0], LIP[2]];
export const SPOUT_POOL: V3 = [LIP[1] + 4, 0, WATER.level[2]];

// =================================================================================================
// THE BREAD OVEN (built facing +y: the back row)

/** Where it is: the dome's middle on the back row's front line, and the tiles it stands on. */
export const OVEN = { x: 19.55, y: 14, tiles: [[19, 14], [20, 14]] as [number, number][] };
/** Its parts (scene units): the plinth from x0 to x1, out to y1, z high; the dome's middle and radii; its mouth; the board. */
const OV = { x0: -18, x1: 40, y1: 24, z: 10, dome: [0, 11, 10] as V3, r: [16, 13, 16] as V3, mouth: { half: 5.5, top: 10 }, board: { x: 28, y: 12 } };
/** THE LIGHTING (seconds): the fire caught (its heat 0 to 1 from `spark` to `caught`); the loaves set out, one after another. */
export const OVEN_FILM = { secs: 4.2, spark: 0.2, caught: 1.4, smoke: 0.9, loaves: [2.0, 2.5, 3.0, 3.5] } as const;
const OW = 110;
const OH = 100;
const OOX = 36;
const OOY = 76;
/** The fire's flicker: how many pictures in its loop. */
export const OVEN_FLICKER = 6;

/** THE OVEN: cold (`heat` 0: its mouth black, grey ash in it), or lit (`heat` up to 1, the fire caught; `k` its flicker). */
export function oven(heat: number, k: number): Sprite {
  const S = scene(OW, OH, OOX, OOY);
  const D = OV.dome;
  const R = OV.r;
  const M = OV.mouth;
  // THE PLINTH: big dressed stones, its top a ledge
  bx(S, [(OV.x0 + OV.x1) / 2, OV.y1 / 2, OV.z / 2], [(OV.x1 - OV.x0) / 2, OV.y1 / 2, OV.z / 2], (f, p, n) => {
    if (f === 4) return toneAt(n, YARD, 0.22 + (hash(Math.floor(p[0] / 9), Math.floor(p[1] / 9), 4201) - 0.5) * 0.12);
    return ashlar(f === 2 ? p[0] - OV.x0 : p[1], p[2], n, 13, 5, 4202, -0.05, YARD);
  }, 1);
  // THE FLUE: brick, up the house front from the dome's back, a cap over it
  bx(S, [D[0], 4, 36], [4.2, 4, 12], (f, p, n) => {
    const course = Math.floor(p[2] / 3.2);
    const a = (f === 2 ? p[0] : p[1]) / 5 + (course % 2) * 0.5;
    if (f !== 4 && (fr(p[2] / 3.2) < 0.2 || fr(a) < 0.1)) return BRICK[0];
    return toneAt(n, BRICK, 0.05);
  }, 2);
  bx(S, [D[0], 4, 49], [5.4, 5.2, 1.3], (_f, _p, n) => toneAt(n, BRICK, 0.2), 3);
  // THE DOME: the oven's clay, its mouth on its front, a ring of brick round the mouth
  const inMouth = (w: V3): number => {
    // (how far inside the mouth's arch a point on the dome's front is: > 0 inside; a round head over straight sides)
    if (w[1] < D[1] + 4) return -9;
    const dx = Math.abs(w[0] - D[0]);
    const zz = w[2] - D[2];
    if (zz < 0) return -9;
    const side = M.half - dx;
    const head = zz <= M.top - M.half ? 9 : M.half - Math.hypot(dx, zz - (M.top - M.half));
    return Math.min(side, head);
  };
  S.egg(D, AX, R, (n, w) => {
    if (w[2] < D[2] - 0.2) return null;
    const m = inMouth(w);
    const zz = w[2] - D[2];
    if (m > 0) {
      // THE MOUTH: black and cold, its ash; or the fire in it, hottest low and in the middle
      if (heat <= 0) return zz < 2.2 ? (hash(Math.floor(w[0]), 0, 4203) < 0.5 ? ASH[3] : ASH[2]) : HOLE;
      const flick = hash(Math.floor(w[0] / 1.6), Math.floor((zz + k * 2.3) / 1.8), 4204 + k);
      const hot = heat * (1.2 - zz / (M.top + 1)) + (flick - 0.5) * 0.6 - (Math.abs(w[0] - D[0]) / M.half) * 0.3;
      if (hot < 0.08) return HOLE;
      return EMBER[Math.max(0, Math.min(4, Math.floor(hot * 4.2)))];
    }
    if (m > -1.8 && w[1] > D[1] + 4) return toneAt(n, BRICK, m > -0.9 ? 0.3 : -0.1);
    // (soot up the clay over the mouth)
    if (w[1] > D[1] + 5 && Math.abs(w[0] - D[0]) < M.half + 1 && zz > M.top && zz < M.top + 4.5) return mix(toneAt(n, OVEN_CLAY, 0), SOOT, 0.55);
    return toneAt(n, OVEN_CLAY, (hash(Math.floor(w[0] / 3), Math.floor(w[2] / 3), 4205) - 0.5) * 0.2);
  }, 4);
  // THE MOUTH'S DOOR, an iron plate leant against the plinth beside the mouth
  bx(S, [D[0] - M.half - 6, OV.y1 + 1.2, 5.5], [4, 0.6, 5.5], (f, p, n) => (f === 2 && Math.abs(p[2] - 6) < 0.6 ? IRON[3] : toneAt(n, IRON, 0)), 5, [X, [0, 0.96, 0.28], [0, -0.28, 0.96]]);
  return finish(S, OOX, OOY);
}

/** A LOAF of bread: round, its top scored, its crust baked. */
function loaf(S: Scene, c: V3, r: number, id: number, turn: number): void {
  const a0: V3 = [Math.cos(turn), Math.sin(turn), 0];
  S.egg(c, [a0, [-Math.sin(turn), Math.cos(turn), 0], Z], [r * 1.25, r, r * 0.7], (n, w) => {
    const a = (w[0] - c[0]) * a0[0] + (w[1] - c[1]) * a0[1];
    if (n[2] > 0.6 && Math.abs(fr(a / (r * 0.55) + 0.5) - 0.5) < 0.1) return CRUST[1];
    return toneAt(n, CRUST, 0.15);
  }, id);
}

const LOAVES: readonly [number, number, number][] = [[-3.5, -4.5, 0.3], [3.5, -4, -0.4], [-3.5, 4, 0.9], [3.8, 4.5, 0.1]];

/** THE BOARD on the ledge, with `n` loaves set out on it (0: bare). */
export function board(n: number): Sprite {
  const S = scene(OW, OH, OOX, OOY);
  const B = OV.board;
  const z = OV.z;
  bx(S, [B.x, B.y, z + 0.9], [8, 9, 0.9], (f, p, nn) => (f === 4 && fr((p[0] - B.x) / 4) < 0.08 ? DEAL[1] : toneAt(nn, DEAL, f === 4 ? 0.25 : -0.1)), 30);
  for (let i = 0; i < Math.min(n, LOAVES.length); i++) {
    const [x, y, t] = LOAVES[i];
    loaf(S, [B.x + x, B.y + y, z + 1.8 + 2.4], 3.6, 31 + i, t);
  }
  return finish(S, OOX, OOY);
}

/** Where the mouth's middle and the flue's top are (scene units), and each loaf, for the game's firelight, smoke and steam. */
export const OVEN_MOUTH: V3 = [OV.dome[0], OV.dome[1] + OV.r[1], OV.dome[2] + 4];
export const OVEN_FLUE: V3 = [OV.dome[0], 4, 51];
export const LOAF_AT: V3[] = LOAVES.map(([x, y]) => [OV.board.x + x, OV.board.y + y, OV.z + 6] as V3);

// =================================================================================================
// THE CARTS ACROSS THE STREET (built along x: they roll down the street, +x)

/** Where each cart stands across the street's mouth, and where it comes to rest aside against the street's house fronts (tiles;
 * its middle on the ground under its bed), and the tiles it stands on at each. */
export const CARTS = [
  { load: 0, from: [36.75, 25.6], to: [39.0, 25.58], tilesFrom: [[36, 25], [37, 25]], tilesTo: [[38, 25], [39, 25]] },
  { load: 1, from: [36.75, 27.3], to: [41.5, 27.42], tilesFrom: [[36, 26], [36, 27], [37, 26], [37, 27]], tilesTo: [[40, 27], [41, 27]] },
] as const;
/** The wheel: its radius (scene units), and its spokes (six: a sixth of a turn is the spokes as they were). */
export const WHEEL = { r: 13, spokes: 6, phases: 6 } as const;
const CW = 150;
const CH = 110;
const COX = 75;
const COY = 76;

/** A CART: its bed of planks on two spoked wheels, its shafts down on the street behind it; `load` 0 crates, 1 barrels and
 * sacks; `ph` its wheels' turn (0..1 of a sixth of a turn). */
export function cart(load: number, ph: number): Sprite {
  const S = scene(CW, CH, COX, COY);
  const bedZ = WHEEL.r + 2;
  const wr = WHEEL.r;
  // THE BED: a floor of planks, low sides with iron straps, its ends
  bx(S, [0, 0, bedZ + 1.5], [26, 13, 1.5], (f, p, n) => (f === 4 && fr(p[1] / 5.2) < 0.1 ? DEAL[0] : toneAt(n, DEAL, f === 4 ? 0.1 : -0.1)), 1);
  for (const s of [-1, 1]) {
    bx(S, [0, s * 12.2, bedZ + 6.5], [26, 1, 4.5], (f, p, n) => {
      if (f === 2 || f === 3) {
        if (fr((p[2] - bedZ - 2) / 4.5) < 0.12) return OAK[0];
        if (Math.abs(fr(p[0] / 17 + 0.5) - 0.5) < 0.05) return IRON[2];
      }
      return toneAt(n, OAK, 0.05);
    }, s > 0 ? 3 : 2);
  }
  for (const s of [-1, 1]) bx(S, [s * 25, 0, bedZ + 6.5], [1, 11.2, 4.5], (_f, _p, n) => toneAt(n, OAK, 0), 4);
  // THE AXLE and THE WHEELS: one each side, spoked, iron-tyred, turned by `ph`
  S.rod([0, -17, wr], [0, 17, wr], 1.3, 1.3, IRON, 5);
  for (const s of [-1, 1]) {
    const c: V3 = [0, s * 17.5, wr];
    const N = 28;
    const P = (a: number, r: number, dy: number): V3 => [c[0] + Math.cos(a) * r, c[1] + dy, c[2] + Math.sin(a) * r];
    for (let k = 0; k < N; k++) {
      const a0 = (k / N) * Math.PI * 2;
      const a1 = ((k + 1) / N) * Math.PI * 2;
      const nn: V3 = [Math.cos((a0 + a1) / 2) * 0.35, s * 0.9, Math.sin((a0 + a1) / 2) * 0.35];
      S.quad([P(a0, wr - 2.6, 0), P(a1, wr - 2.6, 0), P(a1, wr, 0), P(a0, wr, 0)], (_u, v) => (v > 0.62 ? toneAt(nn, IRON, 0.1) : toneAt(nn, OAK, 0.05)), s > 0 ? 7 : 6);
      S.quad([P(a0, wr, -1.5), P(a1, wr, -1.5), P(a1, wr, 1.5), P(a0, wr, 1.5)], () => toneAt([Math.cos((a0 + a1) / 2), 0, Math.sin((a0 + a1) / 2)], IRON, -0.05), s > 0 ? 7 : 6);
    }
    for (let k = 0; k < WHEEL.spokes; k++) {
      const a = ((k + ph) / WHEEL.spokes) * Math.PI * 2;
      S.rod(c, [c[0] + Math.cos(a) * (wr - 2.4), c[1], c[2] + Math.sin(a) * (wr - 2.4)], 1, 0.85, OAK, s > 0 ? 9 : 8);
    }
    S.egg([c[0], c[1] + s * 0.6, c[2]], [Y, X, Z], [1.5, 2.6, 2.6], (n) => toneAt(n, IRON, 0.1), s > 0 ? 11 : 10);
  }
  // THE SHAFTS, down on the street behind it
  for (const s of [-1, 1]) S.rod([-25, s * 9, bedZ + 2], [-50, s * 11, 1.5], 1.4, 1.2, OAK, 12);
  // THE LOAD
  const top = bedZ + 3;
  if (load === 0) {
    const crate = (c: V3, r: V3, id: number): void =>
      bx(S, c, r, (f, p, n) => {
        const ax = f >> 1;
        const e1 = (ax + 1) % 3;
        const e2 = (ax + 2) % 3;
        const u = (p[e1] - c[e1]) / r[e1];
        const v = (p[e2] - c[e2]) / r[e2];
        if (Math.abs(u) > 0.84 || Math.abs(v) > 0.84) return toneAt(n, DEAL, -0.25);
        if (f !== 4 && fr((p[2] - c[2]) / 4) < 0.12) return DEAL[1];
        return toneAt(n, DEAL, 0.12);
      }, id);
    crate([-12, -3, top + 8], [9, 8, 8], 20);
    crate([7, 3, top + 7], [8, 8, 7], 21);
    crate([-11, -3, top + 16 + 5.5], [6.5, 6, 5.5], 22);
    S.egg([18.5, -4, top + 5.5], AX, [5.5, 5, 5.5], (n, w) => (Math.abs(w[2] - (top + 9)) < 0.8 ? ROPE[1] : toneAt(n, CREAM, -0.05)), 23);
  } else {
    const barrel = (c: V3, id: number): void =>
      S.egg(c, AX, [7, 7, 9], (n, w) => {
        const zz = w[2] - c[2];
        if (Math.abs(zz - 4.5) < 0.8 || Math.abs(zz + 4.5) < 0.8) return toneAt(n, IRON, 0);
        if (n[2] > 0.82) return toneAt(n, OAK, 0.3);
        return toneAt(n, OAK, (hash(Math.floor(Math.atan2(w[1] - c[1], w[0] - c[0]) * 3), 0, 4301) - 0.5) * 0.25);
      }, id);
    barrel([-13, -4, top + 7.8], 20);
    barrel([1, 4, top + 7.8], 21);
    S.egg([15.5, -3, top + 5], [[0.9, 0.44, 0], [-0.44, 0.9, 0], Z], [8, 6, 5], (n, w) => (Math.abs(w[0] - 15.5) < 0.7 ? ROPE[1] : toneAt(n, CREAM, 0)), 22);
    S.egg([16, 6.5, top + 4.5], [[0.6, -0.8, 0], [0.8, 0.6, 0], Z], [6.5, 5, 4.5], (n) => toneAt(n, STRAW, -0.1), 23);
  }
  return finish(S, COX, COY);
}

/** Where on each cart the ropes are made fast (scene units: the corners of its sides, high). */
export const CART_TIE: V3[] = [[-25, -12, WHEEL.r + 11], [-25, 12, WHEEL.r + 11], [25, -12, WHEEL.r + 11], [25, 12, WHEEL.r + 11]];
