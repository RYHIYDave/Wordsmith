// THE CITY TOWN'S HILL STAIR (moment 8 of docs/gameplay/city_town_moments.md, the Design lane's, 4 Dec 2026; his pick of its
// four, 4 Dec 2026: “Our 4 picks (Recommended)”). A MOCK-UP: NOTHING OF THE GAME IMPORTS THIS FILE; its pictures are made for the
// Godot version by tools/godot_hill_stair.ts (godot/assets/hill_stair/), behind its CITY_MOMENTS_STAIR, off.
//
// His words, 3 Dec 2026: “I'd like to get some ideas for the city town and, like the prison town, have moments that interact with
// the town to move the story and the levels around.  Like the stairs crumbling, the cage coming up, the gate opening, all that
// stuff.  We don't have it for the city town.”; 4 Dec 2026: “There's no way to get to the high city from town after you've defeated
// level 15”.
//
// WHERE: in the back row of the camp's houses (the row along x at the yard's back, its fronts looking +y), its middle at x 28.4
// (the opening x 27.6 to 29.2: clear of the forge's flue, which stands before x 29), between the mystic's caravan and the armourer's forge. (The note's spot, between the tents and the caravan, is one tile
// wide between the sacks and the caravan and lies behind the caravan's roof from where the eye is; the next gap along the same
// row is two tiles wide already and in plain sight.)
//
// WHAT: an archway through the house front, of the city's dressed grey stone (the fronts' own, act2_kit STONE): two jambs, a
// round head of nine voussoirs and a keystone, an iron lantern hung from it; through it a passage, and a flight of worn steps
// climbing away up the hill (-y, up the screen) into the dark. THE ORDER'S CHAINS: two black chains crossed over the opening,
// stapled to the jambs, and where they cross the Silent Order's seal of black ink, its rune burning the enemy's pink (as floor 11's
// grate's seal, art/act2_ways.ts). THE SEAL BROKEN (`chainsAt(t)`, two seconds): the last of the words strike it, its pink flares
// and goes pale, it cracks and bursts, its shards flung off; the chains, cut free at the seal, swing and drop, and lie heaped at
// the jambs' feet from then on.
//
// THE RULES THEY KEEP: as art/act2_kit.ts says (built in depth in floor 4's Scene, 40 units to a tile, picture pixels up; lit from
// the upper left; a step quieter than any word; seams of ink). Pink only on the Order's seal (his rule: pink glows are the
// enemy's); nothing cyan here (the words' light is the game's, over it).

import { Px } from '../engine/px';
import type { Sprite } from '../engine/px';
import { toneAt } from './floor4';
import type { Scene, V3 } from './floor4';
import { IRON, STONE, scene } from './act2_kit';
import { bright, quietHex } from './act2_quiet';
import { recolor } from './floorkit';
import { GRAIN, compose, hash, mix } from './kit';
import type { Ramp } from './kit';
import { EMBER } from './props';

/** Where it is: the archway's middle on the house fronts' line (the camp's tiles), and the tiles its passage opens. */
export const HILL_STAIR = { x: 28.4, y: 14, tiles: [[27, 13], [28, 13], [29, 13]] as [number, number][] };
/** Its measures, scene units (40 to a tile; picture pixels up): the opening's half width, where its head springs, its jambs' and
 * voussoirs' size, how far they stand out of the front; the steps' tread and rise. */
export const ARCH = { half: 31, spring: 58, jamb: 9, ring: 12, proud: 4, tread: 10, rise: 9, steps: 18, wall: 8 };
/** THE SEAL BROKEN: its film's frames (FILM.frames over FILM.secs), and where in it the seal flares, goes pale, cracks, bursts;
 * when the chains are free and when the last link lies still (each a share of the film). */
export const FILM = { frames: 40, secs: 2.0, flare: 0.0, pale: 0.16, crack: 0.3, burst: 0.42, drop: 0.46, still: 0.9 } as const;

/** The Order's seal: its ink, and its rune burning the enemy's pink (as art/act2_ways.ts). */
const INK: Ramp = ['#060509', '#0c0a10', '#14111a', '#1e1a26', '#2a2434'];
const SEAL_PINK: Ramp = ['#3a0c2a', '#7a1058', '#c0206a', '#ff4f8a', '#ffc0d6'];
/** Its pink gone pale as it fails. */
const PALE: Ramp = ['#6a5a66', '#9a8894', '#c8b8c2', '#ead8e2', '#fff4f8'];
/** The steps: the city's stone, worn, a little warmer (the lantern's). */
const TREAD: Ramp = ['#2c2630', '#463c44', '#62554f', '#7f6e62', '#9c8774'];
const DARK = '#0c0a10';
/** The Order's chains: black iron, a dull light along their edges. */
const CHAIN: Ramp = ['#08070c', '#110f17', '#1c1924', '#2c2836', '#45404f'];
bright(SEAL_PINK, PALE);

const W = 150;
const H = 200;
const OX = 75;
const OY = 170;
/** (what is cut away after: the house front round the opening, there only to hide the passage where the front stands) */
const FRONT_ID = 900;

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const fr = (t: number): number => t - Math.floor(t);
const ease = (t: number): number => {
  const k = clamp01(t);
  return k * k * (3 - 2 * k);
};

/** A picture of a scene: its seams inked, the house front round the opening cut away, a step quieter, two to a game pixel. */
function finish(S: Scene): Sprite {
  S.seams();
  const p = S.p;
  for (let i = 0; i < p.w * p.h; i++) {
    if (S.id[i] === FRONT_ID) p.d[i * 4 + 3] = 0;
  }
  return compose(null, [recolor(p, quietHex)], null).sprite(OX, OY, GRAIN);
}

/** How dark it is down the passage, `deep` units in from the front (the lantern's light failing). */
const gloom = (c: string, deep: number): string => mix(c, DARK, 0.22 + clamp01(deep / 70) * 0.72);

/** THE ARCHWAY AND THE STAIR: its jambs, its head, the passage through and the flight climbing away; the lantern. */
export function hillArch(): Sprite {
  const A = ARCH;
  const S = scene(W, H, OX, OY);
  const X: V3 = [1, 0, 0];
  const Y: V3 = [0, 1, 0];
  const Z: V3 = [0, 0, 1];
  // THE HOUSE FRONT round the opening (cut away after): the front's own plane, from far on either side and high, and over the head
  const front = (x0: number, x1: number, z0: number, z1: number): void =>
    S.box([(x0 + x1) / 2, -A.wall / 2, (z0 + z1) / 2], [X, Y, Z], [(x1 - x0) / 2, A.wall / 2, (z1 - z0) / 2], () => '#ff00ff', FRONT_ID);
  front(-400, -A.half, 0, 400);
  front(A.half, 400, 0, 400);
  for (let x = -A.half; x < A.half; x += 1) {
    const xm = x + 0.5;
    front(x, x + 1, A.spring + Math.sqrt(Math.max(0, A.half * A.half - xm * xm)) - 0.5, 400);
  }
  // THE PASSAGE: its two walls of rough stone, the flight between them climbing away, the dark beyond
  for (const s of [-1, 1]) {
    const x = s * (A.half + 4);
    S.box([x, -150.5, 150], [X, Y, Z], [4, 149.5, 150], (f, u, v) => {
      // (the face toward the middle: courses of stone, darker as it goes in)
      const deep = (f === 0 || f === 1 ? 1 - u : 0) * 300;
      const zz = v * 300;
      const course = Math.floor(zz / 9);
      const joint = fr(zz / 9) < 0.12 || fr(deep / 16 + (course % 2) * 0.5) < 0.07;
      const c = joint ? STONE[0] : hash(course, Math.floor(deep / 16), 3301) < 0.3 ? STONE[1] : STONE[2];
      return gloom(c, deep);
    }, 10 + (s > 0 ? 1 : 0));
  }
  for (let k = 0; k < A.steps; k++) {
    const y1 = 7 - k * A.tread;
    const y0 = y1 - A.tread;
    const top = (k + 1) * A.rise;
    S.box([0, (y0 + y1) / 2, top / 2], [X, Y, Z], [A.half, A.tread / 2, top / 2], (f, u, v, n) => {
      const deep = Math.max(0, -y1);
      if (f === 4) {
        // the tread: its nose (its +y edge) worn and lit; a joint where two slabs meet; worn hollow in the middle
        if (v > 0.82) return gloom(TREAD[4], deep);
        if (Math.abs(u - 0.47) < 0.012) return gloom(TREAD[0], deep);
        const worn = Math.abs(u - 0.5) < 0.22 ? 0.12 : 0;
        return gloom(toneAt(n, TREAD, -0.05 + worn + (hash(Math.floor(u * 11), k, 3302) - 0.5) * 0.22), deep);
      }
      if (f === 2) return gloom(toneAt(n, TREAD, -0.35 + (u > 0.86 ? 0.35 : 0)), deep);
      return gloom(toneAt(n, TREAD, -0.2), deep);
    }, 20 + (k % 2));
  }
  // THE JAMBS: dressed stone, standing out of the front, in courses
  for (const s of [-1, 1]) {
    const x = s * (A.half + A.jamb / 2);
    S.box([x, A.proud / 2 - 1, A.spring / 2], [X, Y, Z], [A.jamb / 2, (A.proud + 2) / 2, A.spring / 2], (f, u, v, n) => {
      const zz = f === 4 ? A.spring : (f === 0 || f === 1 ? v : f === 2 ? u : 0) * A.spring;
      const course = Math.floor(zz / 14.5);
      const joint = fr(zz / 14.5) < 0.07;
      if (joint && f !== 4) return STONE[0];
      return toneAt(n, STONE, -0.12 + (hash(course, s, 3303) - 0.5) * 0.25 + (f === 4 ? 0.1 : 0));
    }, 30 + (s > 0 ? 1 : 0));
    // (a plinth at its foot)
    S.box([x, A.proud / 2, 4], [X, Y, Z], [A.jamb / 2 + 1.5, (A.proud + 4) / 2, 4], (f, _u, _v, n) => toneAt(n, STONE, f === 4 ? 0.25 : -0.05), 32);
  }
  // THE HEAD: nine voussoirs round the opening, and the keystone standing proud
  const N = 9;
  for (let i = 0; i < N; i++) {
    const a = Math.PI * (1 - (i + 0.5) / N);
    const key = i === (N - 1) / 2;
    const rm = A.half + A.ring / 2;
    const c: V3 = [Math.cos(a) * rm, A.proud / 2 - 1 + (key ? 1.5 : 0), A.spring + Math.sin(a) * rm];
    const rad: V3 = [Math.cos(a), 0, Math.sin(a)];
    const tan: V3 = [-Math.sin(a), 0, Math.cos(a)];
    const half = (Math.PI * rm) / N / 2 + 0.6;
    S.box(c, [rad, Y, tan], [A.ring / 2 + (key ? 3 : 0), (A.proud + 2) / 2 + (key ? 1.5 : 0), half + (key ? 0.8 : 0)], (f, _u, _v, n) =>
      toneAt(n, STONE, -0.12 + (hash(i, 7, 3304) - 0.5) * 0.25 + (key ? 0.12 : 0)), 40 + (i % 2));
  }
  // THE LANTERN, hung from the keystone on a short iron hook: its glass lit an honest orange
  const kz = A.spring + A.half;
  S.rod([0, 6, kz - 1], [0, 6, kz - 9], 0.8, 0.8, IRON, 50);
  S.box([0, 6, kz - 15], [X, Y, Z], [3.2, 3.2, 5.5], (f, _u, v, n) => {
    if (f === 4 || v < 0.1 || v > 0.9) return toneAt(n, IRON, 0);
    return f === 2 ? EMBER[3] : EMBER[2];
  }, 51);
  S.box([0, 6, kz - 9], [X, Y, Z], [4, 4, 0.9], (_f, _u, _v, n) => toneAt(n, IRON, 0.1), 52);
  return finish(S);
}

/** Where the lantern's glass is (scene units), for the game's glow over the dark. */
export const LANTERN_AT: V3 = [0, 6, ARCH.spring + ARCH.half - 15];

// =================================================================================================
// THE ORDER'S CHAINS AND ITS SEAL, AND THEIR BREAKING

/** A chain's link: an iron ring, long along `dir`, turned `roll` about it (each the next a quarter turn round). */
function link(S: Scene, c: V3, dir: V3, roll: number, id: number): void {
  const d = norm(dir);
  const up: V3 = Math.abs(d[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
  const s0 = norm(cross(d, up));
  const s1 = cross(s0, d);
  const side = add(mul(s0, Math.cos(roll)), mul(s1, Math.sin(roll)));
  const thin = cross(d, side);
  S.egg(c, [d, side, thin], [3.9, 2.6, 1.3], (n, w) => {
    // (the ring's hole: its middle seen through)
    const q = sub(w, c);
    const a = dot(q, d) / 3.9;
    const b = dot(q, side) / 2.6;
    if (a * a + b * b < 0.2) return null;
    return toneAt(n, CHAIN, 0);
  }, id);
}

/** The chain's links from `a` to `b`, hanging `sag` units at its middle; `from`..`to` the share of it drawn; each link moved by
 * `move(s, p)` (s its place along the chain, p where it hangs). */
function chain(S: Scene, a: V3, b: V3, sag: number, id: number, move: (s: number, p: V3) => V3 | null): void {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const n = Math.max(4, Math.round(L / 5.8));
  const at = (s: number): V3 => {
    const p = add(a, mul(sub(b, a), s));
    p[2] -= sag * 4 * s * (1 - s);
    return p;
  };
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    const p0 = at(Math.max(0, s - 0.5 / n));
    const p1 = at(Math.min(1, s + 0.5 / n));
    const q0 = move(Math.max(0, s - 0.5 / n), p0);
    const q1 = move(Math.min(1, s + 0.5 / n), p1);
    const q = move(s, at(s));
    if (!q || !q0 || !q1) continue;
    const dir = sub(q1, q0);
    link(S, q, Math.hypot(...dir) < 0.01 ? sub(p1, p0) : dir, (i % 2) * (Math.PI / 2), id + (i % 2));
  }
}

/** The seal's middle, and its size. */
export const SEAL = { x: 0, y: 9, z: 30, r: 12.5 };
/** The chains' ends: stapled to the jambs, high and low, on either side. */
const ENDS = { hi: 52, lo: 10, x: ARCH.half + ARCH.jamb / 2, y: 6 };

/** Where a link lies once fallen: in a heap at the foot of the jamb on its side (`side` -1 left, 1 right), by its place `k` (0..1)
 * along its half of the chain. */
function heap(side: number, k: number, which: number): V3 {
  const a = k * 9.5 + which * 1.7;
  const r = 2 + k * 8;
  return [side * (ENDS.x - 1) + Math.cos(a) * r * 0.8, ENDS.y + 8 + Math.sin(a) * r * 0.6, 1.2 + (1 - k) * 3.2];
}

/**
 * THE CHAINS AND THE SEAL at a moment `t` of their breaking (0: whole, the seal burning; 1: broken, the chains heaped), and
 * `burn` how its rune burns while whole (its flicker, 0..1). Before the film, t = 0; after it, t = 1.
 */
export function chainsAt(t: number, burn = 1): Sprite {
  const F = FILM;
  const S = scene(W, H, OX, OY);
  // the staples on the jambs, where the chains are made fast (there before and after)
  for (const s of [-1, 1]) {
    for (const z of [ENDS.hi, ENDS.lo]) {
      S.box([s * ENDS.x, ENDS.y - 2.5, z], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [2.2, 1.2, 2.2], (_f, _u, _v, n) => toneAt(n, IRON, 0), 60);
      S.rod([s * ENDS.x, ENDS.y - 1.5, z], [s * ENDS.x, ENDS.y + 1.2, z], 1.2, 1.2, IRON, 61);
    }
  }
  // THE CHAINS: the one from the left jamb high to the right low, and the other crossed over it; cut free at the seal (its burst),
  // each half swings down from its staple, its staple gives, and it drops into a heap at the jamb's foot
  const ends: [V3, V3][] = [
    [[-ENDS.x, ENDS.y, ENDS.hi], [ENDS.x, ENDS.y, ENDS.lo]],
    [[ENDS.x, ENDS.y + 1.5, ENDS.hi], [-ENDS.x, ENDS.y + 1.5, ENDS.lo]],
  ];
  const free = clamp01((t - F.drop) / (F.still - F.drop));
  ends.forEach(([a, b], ci) => {
    chain(S, a, b, 3, 70 + ci * 2, (s, p) => {
      if (t < F.drop) return p;
      // (which half: the one made fast at `a` (s < 0.5) or at `b`)
      const side = s < 0.5 ? Math.sign(a[0]) : Math.sign(b[0]);
      const k = s < 0.5 ? (0.5 - s) * 2 : (s - 0.5) * 2;
      const lag = (1 - k) * 0.25 + ci * 0.06;
      const u = clamp01((free - lag) / (1 - lag));
      if (u <= 0) return p;
      // (falling: gravity's curve, a little swing out, and into its heap)
      const to = heap(side, k, ci);
      const g = u * u;
      const swing = Math.sin(u * Math.PI) * 6 * (1 - k);
      return [p[0] + (to[0] - p[0]) * ease(u) + side * swing * 0.4, p[1] + (to[1] - p[1]) * ease(u), p[2] + (to[2] - p[2]) * Math.min(1, g * 1.15) + (u < 0.85 ? 0 : Math.sin((u - 0.85) / 0.15 * Math.PI) * 1.5)];
    });
  });
  // THE SEAL: a round of the Order's black ink over the crossing, its rune burning; struck, flaring, going pale, cracking, bursting
  if (t < F.burst) {
    const flare = t < F.pale ? ease(t / F.pale) : 1;
    const pale = clamp01((t - F.pale) / (F.crack - F.pale));
    const crack = clamp01((t - F.crack) / (F.burst - F.crack));
    const big = SEAL.r + flare * 1.5 - pale * 0.5;
    const c: V3 = [SEAL.x, SEAL.y, SEAL.z];
    S.egg(c, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [big, 2.2, big], (n, w) => {
      const q = [w[0] - c[0], w[2] - c[2]];
      const r = Math.hypot(q[0], q[1]);
      // (its edge ragged where the ink ran)
      if (r > big - 1.5 && hash(Math.floor(Math.atan2(q[1], q[0]) * 6), 1, 3311) < 0.4) return null;
      // (cracking: dark lines out from the middle, then pieces gone)
      const ang = Math.atan2(q[1], q[0]);
      const ray = Math.abs(fr(ang / (Math.PI * 2) * 7 + 0.13) - 0.5) < 0.04 + crack * 0.05;
      if (crack > 0.5 && hash(Math.floor(q[0] / 3), Math.floor(q[1] / 3), 3312) < (crack - 0.5) * 1.6) return null;
      if (crack > 0 && ray && r > 3) return INK[0];
      // the rune: a ring, and the Order's mark across it (a bar down, a short bar over)
      const ring = Math.abs(r - big * 0.78) < 1.3;
      const mark = (Math.abs(q[0]) < 1.3 && Math.abs(q[1]) < big * 0.62) || (Math.abs(q[1] - big * 0.18) < 1.2 && Math.abs(q[0]) < big * 0.36);
      if (ring || mark) {
        // (burning; struck, it flares white-hot pink; then its pink goes pale, and grey as it cracks)
        if (pale > 0.5) return PALE[crack > 0.3 ? 2 : 3];
        return SEAL_PINK[flare > 0.5 ? 4 : burn > 0.5 ? 3 : 2];
      }
      return toneAt(n, INK, 0.2 + (hash(Math.floor(q[0] / 2), Math.floor(q[1] / 2), 3313) - 0.5) * 0.3);
    }, 80);
  } else {
    // ITS SHARDS flung out as it bursts, falling
    const u = (t - F.burst) / (1 - F.burst);
    if (u < 0.55) {
      for (let i = 0; i < 16; i++) {
        const a = hash(i, 1, 3314) * Math.PI * 2;
        const sp = 18 + hash(i, 2, 3315) * 26;
        const k = u / 0.55;
        const p: V3 = [SEAL.x + Math.cos(a) * sp * k, SEAL.y + 4 + hash(i, 3, 3316) * 10 * k, SEAL.z + Math.sin(a) * sp * k - 40 * k * k];
        if (p[2] < 1) continue;
        const rr = 1.2 + hash(i, 4, 3317) * 1.4;
        S.egg(p, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [rr, 0.8, rr * 0.8], (n) => toneAt(n, INK, 0.3), 90 + (i % 3));
      }
    }
  }
  return finish(S);
}

/** The film's picture at its frame `f` (FILM.frames of them over FILM.secs). */
export function chainsFrame(f: number): Sprite {
  return chainsAt(f / (FILM.frames - 1));
}

// (the small sums of directions)
function add(a: readonly number[], b: readonly number[]): V3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}
function sub(a: readonly number[], b: readonly number[]): V3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
function mul(a: readonly number[], k: number): V3 {
  return [a[0] * k, a[1] * k, a[2] * k];
}
function dot(a: readonly number[], b: readonly number[]): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
function cross(a: readonly number[], b: readonly number[]): V3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function norm(a: readonly number[]): V3 {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}
void Px;
