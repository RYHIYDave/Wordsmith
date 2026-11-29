// THE TOWN'S CAGE COMES UP THROUGH A TRAP DOOR (the Art agent's, 29 Nov 2026). NOTHING OF THE GAME IMPORTS THIS FILE: its
// pictures go to the Godot game by tools/godot_town_trap.ts, and stand there behind a switch that is off (town.gd CAGE_RISES).
//
// His words, from the queue's drop box, 29 Nov 2026, 09:30: “i want the cage in town to appear when you ride the cage up from
// the fleshmancer's lair.  have some sort of trap door slide open and the cage slides up then the character rides up and steps
// out.  until that time, i dont want a cage in the main town.”
//
// WHAT IS PAINTED HERE, on the shaft's own tile in the hall's near corner (game/ways.ts TOWN_SHAFT), anchored at its middle on
// the floor, picture pixels, 40 to a tile (art/shaft.ts's own measures):
//   BEFORE: no cage, and nothing standing or hanging there. A hatch in the hall's floor: a low kerb of the hall's dressed stone,
//     iron at its corners, round the mouth of the miners' shaft; in it two leaves of old oak bound with iron, shut, a ring on
//     each, an iron bolt shot across where they meet.
//   THE FILM (`trapFrame`, 30 a second): something knocks under the leaves, twice, and they jump, dust out of their seams; the
//     bolt shoots back, the leaves hang a breath and then whip apart under the kerb and slam into their stops (a jolt, dust out
//     both sides); out of the dark of the shaft, down which its timbers and a guide can be seen, the cage comes up, driven up
//     its guides from below, fast and slowing, rattling, its gate rattling, sparks off its shoes, grit off its roof; it
//     overshoots, the catches are thrown in under it, and it drops onto them (the great jolt: dust all round, grit jumping off
//     its roof), bounces and settles; its gate rattles back, open, and strikes its stop.
//   AFTER: the cage standing over the open hatch on its catches, its gate open toward the hall's edge row (+y: the tile he walks
//     out onto, game/ways.ts shaftTiles), a little of the mine's grit left on the flags.
// NO CABLE, before, in the film or after: his word on the first pictures, 29 Nov 2026, by 14:18, asked what should change: “No
// cable before the ride”. The first had the hoist's cable hanging down through the shut hatch and the cage hauled up on it. Now
// the cage is hoisted from under the floor, up the shaft's own guides (its shoes strike sparks off them as it comes), and
// nothing of a hoist is overhead at any time: what came up out of the floor is not hung from a rope that was not there.
// THE CAGE IS FLOOR 5'S OWN (art/shaft.ts paintCage, to the pixel: its iron, its planks, its gate on its +y side, its bridle
// chains and the shackle they meet in; its cable alone left off), so the lair's cage and the town's are plainly one. The hatch
// is the hall's (its stone, its oak, its grey iron: art/castle_hall.ts's tones), the shaft under it the mine's (its squared
// timber).
//
// IN THREE LAYERS, for the game to draw the hero among: `flat` (what lies in the floor: the kerb, the leaves, the shaft's walls,
// the catches, grit come to rest), `back` and `front` (the cage and what flies: behind a hero standing in the cage, and
// in front of him). `lift`: how far the cage's floor is over the hall's, frame by frame (he stands on it; under the floor, less
// than 0). What of the cage is under the floor is seen only down the hatch's mouth, darker the deeper.
//
// THE RULES KEPT (his art rulebook): crisp pixels, light from the upper left, seams of ink, nothing glowing (no cyan, no pink);
// real shapes (planks, straps, rings, a bolt, catches; nothing a plain box or ball); old and broken (a split plank, a crack, moss at
// the kerb's foot); weight (a wind-up before the leaves go, a lightning slide, a landing that sinks and bounces, loose things
// following: the gate, the grit, the dust); as big as it will go without covering the hero (Animations 1 and 4).

import { Px } from '../engine/px';
import { TIMBER } from './crypt';
import { DEEP, BEYOND } from './floorkit';
import { DUST, DUST_LOW, Scene, XYZ, cloud, paintClouds, toneAt } from './floor4';
import type { Cloud, V3 } from './floor4';
import { hash, mix } from './kit';
import type { Ramp } from './kit';
import { EMBER } from './props';
import { DARK_FROM, DARK_GONE, GRIT, SHAFT, SMALL_IRON, paintCage } from './shaft';
import type { CagePose } from './shaft';

/** The picture: its size and its anchor (the shaft's middle, on the floor). */
export const TRAP_W = 256;
export const TRAP_H = 240;
export const TRAP_AX = 128;
export const TRAP_AY = 164;
/** Everything is painted this far up, so that the painter (which draws nothing under its own floor) draws what is down the shaft. */
const D = 140;

/** The hatch: half its mouth (the shaft's own hole); its kerb's width and height; its leaves' thickness. */
export const HATCH = { pit: SHAFT.hole, kerb: 5, kerbH: 2.4, leaf: 3 };
/**
 * THE FILM'S BEATS, in frames at 30 a second: the knocks; the bolt drawn; the leaves begin to slide, and strike their stops; the cage's
 * roof first seen down the shaft; the catches thrown in; the cage lands, and its bounce lands; the gate from shut to open; the
 * frame he may step out on; how many frames in all.
 */
export const TRAP = { fps: 30, knock1: 6, knock2: 15, unlatch: 22, slide: 26, slam: 34, seen: 36, catches: 66, lands: 69, bounce: 74, gateFrom: 80, gateTo: 96, steps: 98, frames: 120 } as const;

// (the hall's own tones, art/castle_hall.ts: its flags, its oak, its grey iron, its moss)
const STONE: Ramp = ['#1e1a16', '#35312a', '#464137', '#625c51', '#7b766d'];
const OAK: Ramp = ['#1d140c', '#322215', '#493420', '#5f452b', '#735437'];
const GREY_IRON: Ramp = ['#1c1c1e', '#27282b', '#35363a', '#62656a', '#7b7e84'];
const MOSS = ['#314118', '#40551e', '#426727'];
/** The hall's dust (its flags', pale and warm), in place of the deep floors' violet. */
const HALL_DUST: Ramp = ['#2a2620', '#3b362e', '#4f493f', '#655e52', '#7b7468'];
const HALL_DUST_LOW: Ramp = ['#3f3a32', '#48433a', '#514b41', '#5a5449', '#625c51'];

const clamp01 = (t: number): number => Math.max(0, Math.min(1, t));
const ease = (t: number): number => {
  const k = clamp01(t);
  return k * k * (3 - 2 * k);
};
const up = (p: V3): V3 => [p[0], p[1], p[2] + D];

// =================================================================================================
// HOW EACH THING IS, FRAME BY FRAME

/** How far each leaf has slid back under the kerb (0 shut, HATCH.pit gone). */
export function leafOpen(f: number): number {
  const full = HATCH.pit;
  if (f < TRAP.unlatch) return 0;
  // (the latch lets go: they part a finger's breadth and hang, shivering: the wind-up)
  if (f < TRAP.slide) return 1.4 + 0.45 * Math.sin((f - TRAP.unlatch) * 2.3);
  // (then they whip apart, faster and faster, and strike their stops)
  if (f < TRAP.slam) return 1.4 + (full - 1.4) * ((f - TRAP.slide) / (TRAP.slam - TRAP.slide)) ** 2.4;
  // (and bounce off them: a sliver of each seen again for a moment)
  const u = f - TRAP.slam;
  return full - (u === 1 ? 1.8 : u === 2 ? 1.2 : u === 3 ? 0.5 : 0);
}
/** How far the leaves jump off their seat at a knock from below. */
function leafJump(f: number): number {
  const a = f - TRAP.knock1;
  const b = f - TRAP.knock2;
  if (b >= 0) return b === 0 ? 2.6 : b === 1 ? 1.7 : b === 2 ? 0.6 : 0;
  return a === 0 ? 1.6 : a === 1 ? 0.8 : 0;
}
/** How far the cage's floor is over the hall's (under it, less than 0). */
export function cageLift(f: number): number {
  const z0 = -98;
  // (hauled up the shaft, already fast as the leaves open)
  if (f < TRAP.seen) return z0 - (TRAP.seen - f) * 7.5;
  // (out of the dark, fast, slowing as it nears the top; it overshoots the catches by a hand's breadth)
  if (f < TRAP.catches) {
    const t = (f - TRAP.seen) / (TRAP.catches - TRAP.seen);
    return z0 + (5 - z0) * (1 - (1 - t) ** 2.2);
  }
  // (the catches in, it drops onto them)
  if (f < TRAP.lands) {
    const u = (f - TRAP.catches) / (TRAP.lands - TRAP.catches);
    return 5 * (1 - u * u);
  }
  // (and bounces once)
  if (f < TRAP.bounce) return 1.8 * Math.sin((Math.PI * (f - TRAP.lands)) / (TRAP.bounce - TRAP.lands));
  return 0;
}
/** The cage as it is on frame `f` (art/shaft.ts CagePose: its rattle from side to side, its gate; its cable is not drawn). */
function cagePose(f: number): CagePose {
  const N = TRAP.frames;
  const still = clamp01((N - 14 - f) / 16);
  const since = f - TRAP.lands;
  const rising = clamp01((f - TRAP.seen) / (TRAP.catches - TRAP.seen));
  let gate = 1;
  if (f < TRAP.gateFrom) gate = 1 - (f >= TRAP.seen ? 0.022 * Math.abs(Math.sin(f * 1.9)) * (since < 0 ? 1 : Math.exp(-since / 3)) : 0);
  else if (f < TRAP.gateTo) gate = 1 - ease((f - TRAP.gateFrom) / (TRAP.gateTo - TRAP.gateFrom)) + 0.03 * Math.sin(f * 2.6) * Math.sin((Math.PI * (f - TRAP.gateFrom)) / (TRAP.gateTo - TRAP.gateFrom));
  else {
    // (it strikes its stop and jumps back a little, twice)
    const u = f - TRAP.gateTo;
    gate = u < 7 ? 0.07 * Math.exp(-u / 2.2) * Math.abs(Math.sin(u * 1.3 + 0.9)) : 0;
  }
  return {
    z: D + cageLift(f),
    sway: since < 0 ? 0.05 * Math.sin(f * 0.45) * (1 - 0.6 * rising) : 0.08 * Math.exp(-since / 7) * Math.sin(since * 0.8) * still,
    // (never tipped: the painter's crosshead is drawn true only upright)
    tilt: 0,
    gate: Math.max(0, gate),
    slack: 0,
    whip: 0,
  };
}
/** Where the catches are: null drawn back into the kerb, else how far in from the mouth's edge their noses reach. */
function catchesIn(f: number): number | null {
  if (f < TRAP.catches) return null;
  return f === TRAP.catches ? 2.2 : 5.2;
}

// =================================================================================================
// THE HATCH

/** How far the bolt is drawn back (0 shot across the leaves' meeting, 1 back on its own leaf): it shoots back as the latch lets go. */
function boltBack(f: number): number {
  return f < TRAP.unlatch ? 0 : f === TRAP.unlatch ? 0.55 : 1;
}
/**
 * A leaf's top, at (lx, ly) on it: lx from its outer edge (0) to its meeting edge (23), ly along it (0 to 46). `which`: 0 the
 * far leaf, 1 the near. `bolt`: how far the bolt is drawn back.
 */
function leafTop(lx: number, ly: number, which: number, bolt: number): string {
  const W = HATCH.pit;
  const L = 2 * HATCH.pit;
  // THE BOLT across where they meet: a flat iron bar on the far leaf, through two keepers there and one on the near leaf, its
  // nose shot three pixels over the meeting; a peg on it to draw it by. Drawn back, it lies on its own leaf.
  const across = ly - L / 2;
  if (which === 0) {
    const from = 13.5 - 6 * bolt;
    const to = from + 12.5;
    for (const k of [12, 19.5]) if (lx >= k && lx < k + 1.7 && Math.abs(across) < 2.6) return Math.abs(across) > 1.7 ? GREY_IRON[1] : GREY_IRON[4];
    if (lx >= from && lx < to && Math.abs(across) < 1.45) {
      if (Math.abs(lx - from - 4) < 0.9 && Math.abs(across) < 0.9) return GREY_IRON[4];
      return across < -0.6 ? GREY_IRON[4] : across > 0.6 ? GREY_IRON[1] : GREY_IRON[3];
    }
    if (lx >= from && lx < to && across >= 1.45 && across < 2.3) return OAK[0];
  } else {
    if (lx >= 18 && lx < 19.7 && Math.abs(across) < 2.6) return Math.abs(across) > 1.7 ? GREY_IRON[1] : GREY_IRON[4];
    const nose = 3 - 6 * bolt;
    if (lx > W - nose && Math.abs(across) < 1.45) return across < -0.6 ? GREY_IRON[4] : across > 0.6 ? GREY_IRON[1] : GREY_IRON[3];
  }
  // old and broken: a corner split off the near leaf's outer plank, and the dark of the shaft through it
  if (which === 1 && lx < 5.2 && ly < 7.5 && ly < 7.5 - lx * 1.3 + (hash(Math.floor(lx), Math.floor(ly), 71) - 0.5) * 1.6) return DEEP;
  // the iron along its meeting edge
  if (lx > W - 2.2) return lx > W - 0.9 ? GREY_IRON[1] : GREY_IRON[2];
  // its two straps across the planks, a rivet in each plank
  for (const s of [10, 36]) {
    const d = ly - s;
    if (d >= -1.6 && d < 1.6) {
      const plank = (lx % 5.75) - 2.9;
      if (Math.abs(plank) < 0.75 && Math.abs(d) < 0.75) return GREY_IRON[4];
      return d < -0.9 ? GREY_IRON[3] : d > 0.8 ? GREY_IRON[0] : GREY_IRON[2];
    }
    // (the strap's shadow on the wood)
    if (d >= 1.6 && d < 2.4) return OAK[0];
  }
  // its ring, lying flat in its staple
  // (off the bolt's line: the far leaf's toward one end of it, the near leaf's toward the other)
  const ry = which === 0 ? 29.5 : 16.5;
  const rd = Math.hypot(lx - 11.5, ly - ry);
  if (Math.abs(rd - 3.3) < 0.75) return lx - 11.5 + (ly - ry) < -1 ? GREY_IRON[4] : lx - 11.5 + (ly - ry) > 2.4 ? GREY_IRON[1] : GREY_IRON[3];
  if (Math.abs(ly - ry) < 1 && lx > 13.9 && lx < 16.7) return GREY_IRON[2];
  // its planks, four of them, each its own tone, a dark gap between; their grain, a knot, a crack
  const k = Math.floor(lx / 5.75);
  const within = lx - k * 5.75;
  if (within < 1.1 && k > 0) return OAK[0];
  if (which === 0 && k === 1 && ly > 15 && ly < 31 && Math.abs(within - 3 - 0.9 * Math.sin(ly * 0.5)) < 0.5) return OAK[0];
  const tone = hash(k, which, 72);
  const base = tone < 0.34 ? OAK[2] : tone < 0.7 ? mix(OAK[2], OAK[3], 0.5) : OAK[3];
  // (its grain: long streaks down the plank, a few; its ends worn pale)
  const g = hash(Math.floor(within * 0.9), Math.floor(ly / 11 + k * 3 + which * 5), 73);
  if (g < 0.13) return mix(base, OAK[1], 0.55);
  if (g > 0.9) return mix(base, OAK[4], 0.4);
  return base;
}

/** The kerb's stone, on the face `f` of one of its four runs (`alongX`: the run lies along x), its stones' joints across it. */
function kerbFace(seed: number, alongX: boolean) {
  return (f: number, u: number, v: number): string => {
    // (where along the run this is: the painter's own (u, v) of each face)
    const along = f === 4 ? (alongX ? u : v) : f === 2 || f === 3 ? v : u;
    const joint = Math.abs(((along * 3 + seed * 0.37) % 1) - 0.5) < 0.03;
    if (joint && (f === 4 || (f === 2) === alongX)) return STONE[0];
    if (f === 4) {
      const h = hash(Math.floor(u * 41), Math.floor(v * 41) + seed * 7, 75);
      return h < 0.14 ? STONE[2] : h > 0.9 ? STONE[4] : STONE[3];
    }
    // (the light from the upper left: its +y face in between, its +x face darkest)
    return f === 2 ? STONE[2] : STONE[1];
  };
}

/**
 * THE HATCH, into `S`: the shaft's far walls down into the dark (its squared timber, a guide down one), the kerb, the leaves as
 * far open as `open` and jumped `jump`, their bolt drawn back `bolt`, the catches (`keps`).
 */
function paintHatch(S: Scene, open: number, jump: number, keps: number | null, bolt: number): void {
  const P = HATCH.pit;
  const K = HATCH.kerb;
  const H = HATCH.kerbH;
  // the shaft's two far walls: the mine's squared timber, set on set, darker the deeper; a guide down the left one
  const deep = (c: string, d: number): string => mix(c, DEEP, d < 4 ? 0 : d < 10 ? 0.3 : d < 18 ? 0.55 : d < 28 ? 0.78 : 0.93);
  const wall = (lit: number) => (u: number, v: number): string => {
    const d = v * 42;
    const set = (d + 1.5) % 7;
    const guide = lit === 0 && Math.abs(u - 0.5) < 0.05;
    if (guide) return deep(Math.abs(u - 0.5) > 0.036 ? TIMBER[0] : TIMBER[3], d * 0.8);
    if (set < 0.9) return deep(TIMBER[0], d);
    return deep(hash(Math.floor(u * 46), Math.floor(d / 7), 76) < 0.16 ? TIMBER[1] : TIMBER[lit ? 3 : 2], d);
  };
  S.quad([up([-P, -P, 0]), up([-P, P, 0]), up([-P, P, -42]), up([-P, -P, -42])], wall(0), 1);
  S.quad([up([-P, -P, 0]), up([P, -P, 0]), up([P, -P, -42]), up([-P, -P, -42])], wall(1), 2);
  // the kerb: four runs of the hall's dressed stone, the far two first
  const runs: [V3, V3, number][] = [
    [[0, -P - K / 2, H / 2], [P + K, K / 2, H / 2], 1],
    [[-P - K / 2, 0, H / 2], [K / 2, P, H / 2], 2],
    [[0, P + K / 2, H / 2], [P + K, K / 2, H / 2], 3],
    [[P + K / 2, 0, H / 2], [K / 2, P, H / 2], 4],
  ];
  for (const [c, r, seed] of runs) S.box(up(c), XYZ, r, kerbFace(seed, seed % 2 === 1), 10 + seed);
  // iron at its four corners, a rivet in each
  for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
    const c: V3 = [x * (P + K / 2), y * (P + K / 2), H + 0.3];
    S.box(up(c), XYZ, [K / 2 + 0.6, K / 2 + 0.6, 0.35], (f, u, v) => (f !== 4 ? GREY_IRON[1] : Math.hypot(u - 0.5, v - 0.5) < 0.16 ? GREY_IRON[4] : u < 0.14 || v < 0.14 ? GREY_IRON[3] : GREY_IRON[2]), 20);
  }
  // the leaves: what of each is not yet under the kerb; the far leaf's meeting edge seen as it goes
  const top = 0.9 + jump;
  if (open < P - 0.05) {
    const far = (x: number): number => x + open + P;
    const near = (x: number): number => P - (x - open);
    S.quad([up([-P, -P + 0.3, top]), up([-open, -P + 0.3, top]), up([-open, P - 0.3, top]), up([-P, P - 0.3, top])], (_u, _v, w) => leafTop(far(w[0]), w[1] + P, 0, bolt), 30);
    S.quad([up([open, -P + 0.3, top]), up([P, -P + 0.3, top]), up([P, P - 0.3, top]), up([open, P - 0.3, top])], (_u, _v, w) => leafTop(near(w[0]), w[1] + P, 1, bolt), 31);
    if (open > 0.3 || jump > 0) {
      // (its edge: the plank's side under the iron)
      S.quad([up([-open, -P + 0.3, top]), up([-open, P - 0.3, top]), up([-open, P - 0.3, top - HATCH.leaf]), up([-open, -P + 0.3, top - HATCH.leaf])], (_u, v) => (v < 0.3 ? GREY_IRON[1] : OAK[1]), 32);
    }
    if (jump > 0) {
      // (jumped: the leaves' near ends seen over the kerb's seat)
      S.quad([up([-P, P - 0.3, top]), up([P, P - 0.3, top]), up([P, P - 0.3, top - HATCH.leaf]), up([-P, P - 0.3, top - HATCH.leaf])], (u) => (Math.abs(u - 0.5) * 2 * P < open ? null : OAK[1]), 33);
    }
  }
  // the catches: iron dogs thrown in from the kerb on the shaft's two guide sides, a pair to a side
  if (keps !== null) {
    for (const sx of [-1, 1]) for (const y of [-10, 10]) {
      const x = sx * (P - keps / 2 + 0.2);
      S.box(up([x, y, 1.5]), XYZ, [keps / 2, 2.3, 0.9], (f, u, _v, n) => (f === 4 ? (u < 0.3 === sx > 0 ? SMALL_IRON[4] : SMALL_IRON[3]) : toneAt(n, SMALL_IRON, 0)), 40);
    }
  }
}

/** Moss and grass at the kerb's outer foot, in the hall's joints: over the flat picture, a few pixels (never on the kerb's top). */
function moss(p: Px): void {
  const P = HATCH.pit + HATCH.kerb;
  const at = (x: number, y: number): [number, number] => [Math.round(TRAP_AX + (x - y) * 0.8), Math.round(TRAP_AY + (x + y) * 0.4)];
  for (let i = 0; i < 46; i++) {
    // (along the two near sides' feet, thick at the corners, and a tuft or two at the far ones)
    const side = hash(i, 1, 77);
    const t = (hash(i, 2, 77) - 0.5) * 2;
    const out = 0.6 + hash(i, 3, 77) * 2.2;
    const far = i % 9 === 0;
    const [x, y] = side < 0.5 ? at(t * P * (0.4 + 0.6 * hash(i, 5, 77)), (far ? -1 : 1) * (P + out)) : at((far ? -1 : 1) * (P + out), t * P * (0.4 + 0.6 * hash(i, 5, 77)));
    if (p.has(x, y)) continue;
    p.set(x, y, MOSS[i % 3]);
    if (hash(i, 4, 77) < 0.4 && !p.has(x + 1, y)) p.set(x + 1, y, MOSS[(i + 1) % 3]);
    if (hash(i, 6, 77) < 0.22 && !p.has(x, y - 1)) p.set(x, y - 1, MOSS[2]);
  }
}

// =================================================================================================
// WHAT THE DARK TAKES, ABOVE AND BELOW

/** The floor's point seen through the middle of pixel (x, y). */
function floorAt(x: number, y: number): [number, number] {
  const sx = (x + 0.5 - TRAP_AX) / 0.8;
  const sy = (y + 0.5 - TRAP_AY) / 0.4;
  return [(sx + sy) / 2, (sy - sx) / 2];
}
/**
 * WHAT IS UNDER THE HALL'S FLOOR is seen only down the hatch's mouth, between its leaves (`open`), darker the deeper and gone
 * into the shaft's dark; and what is high over it the dark takes as it takes the walls (art/shaft.ts intoTheDark, its own steps).
 */
function darkness(S: Scene, open: number): void {
  const P = HATCH.pit;
  const keep = new Set<string>([...HALL_DUST, ...HALL_DUST_LOW]);
  for (let i = 0; i < S.id.length; i++) {
    if (S.id[i] < 0) continue;
    const z = S.hz[i] - D;
    const x = i % S.p.w;
    const y = Math.floor(i / S.p.w);
    if (z < -0.3) {
      const [X, Y] = floorAt(x, y);
      const d = -z;
      if (Math.abs(X) > open - 0.2 || Math.abs(Y) > P - 0.2 || d > 40) {
        S.p.erase(x, y);
        S.id[i] = -1;
        continue;
      }
      S.p.set(x, y, mix(S.p.get(x, y)!, DEEP, d < 5 ? 0.18 : d < 12 ? 0.4 : d < 20 ? 0.6 : d < 30 ? 0.8 : 0.93));
      continue;
    }
    if (z <= DARK_FROM) continue;
    if (z > DARK_GONE) {
      S.p.erase(x, y);
      S.id[i] = -1;
      continue;
    }
    const c = S.p.get(x, y)!;
    if (keep.has(c)) continue;
    S.p.set(x, y, mix(c, BEYOND, z < 64 ? 0.2 : z < 72 ? 0.42 : z < 80 ? 0.66 : 0.9));
  }
}
/** The cage's cable is left off (the painter's own cage brings it): no hoist is overhead in the town. Before the seams. */
function noCable(S: Scene): void {
  for (let i = 0; i < S.id.length; i++) {
    if (S.id[i] !== 110) continue;
    S.p.erase(i % S.p.w, Math.floor(i / S.p.w));
    S.id[i] = -1;
    S.z[i] = -Infinity;
  }
}
/** The dust in the hall's own tones (the painter's clouds are the deep floors'). */
function hallDust(p: Px): void {
  const map = new Map<number, [number, number, number]>();
  const key = (c: string): number => parseInt(c.slice(1), 16);
  const rgb = (c: string): [number, number, number] => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  DUST.forEach((c, i) => map.set(key(c), rgb(HALL_DUST[i])));
  DUST_LOW.forEach((c, i) => map.set(key(c), rgb(HALL_DUST_LOW[i])));
  const d = p.d;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const to = map.get((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
    if (to) [d[i], d[i + 1], d[i + 2]] = to;
  }
}

// =================================================================================================
// THE FILM

/** A bit of the mine's grit: on the cage's roof until it is thrown or shaken off on frame `f0`; where it goes then. */
interface Bit { f0: number; p: V3; v: V3; r: number; seed: number }
interface BitAt { p: V3; rest: boolean }
/** Where a bit is on frame `f` (null: gone down the shaft, or not yet loose: then it rides the roof, not drawn, too small to see there). */
function bitAt(b: Bit, f: number): BitAt | null {
  if (f < b.f0) return null;
  let p: V3 = [...b.p];
  let v: V3 = [...b.v];
  let bounced = 0;
  for (let k = b.f0; k < f; k++) {
    p = [p[0] + v[0], p[1] + v[1], p[2] + v[2]];
    v = [v[0], v[1], v[2] - 0.55];
    // (what it comes down on: nothing over the mouth, the kerb round it, the flags beyond)
    const m = Math.max(Math.abs(p[0]), Math.abs(p[1]));
    if (m <= HATCH.pit) {
      if (p[2] < -44) return null;
      continue;
    }
    const ground = (m <= HATCH.pit + HATCH.kerb ? HATCH.kerbH : 0) + b.r * 0.7;
    if (p[2] < ground) {
      // (it strikes: a bounce or two, each lower, then it lies)
      p = [p[0], p[1], ground];
      bounced++;
      if (bounced > 2 || Math.abs(v[2]) < 1.2) return { p, rest: true };
      v = [v[0] * 0.5, v[1] * 0.5, -v[2] * 0.36];
    }
  }
  return { p, rest: false };
}

/** One frame of it: its three layers. */
export interface TrapFrame { flat: Px; back: Px; front: Px }

function makeBits(): Bit[] {
  const h = SHAFT.cage;
  const out: Bit[] = [];
  // shaken off its roof as it comes up, back down the shaft past it
  for (let i = 0; i < 9; i++) {
    const f0 = TRAP.seen + 5 + Math.floor(hash(i, 1, 78) * 20);
    const side = hash(i, 2, 78) < 0.5;
    const t = (hash(i, 3, 78) - 0.5) * 2 * h;
    out.push({ f0, p: [side ? h + 1 : t, side ? t : h + 1, cageLift(f0) + SHAFT.cageH + 1], v: [side ? 0.25 : 0, side ? 0 : 0.25, 1.4], r: 1 + hash(i, 4, 78) * 0.9, seed: i });
  }
  // thrown off it as it lands: up and out, onto the kerb and the flags, to lie there (and a few back down the shaft)
  for (let i = 0; i < 14; i++) {
    const far = i < 10;
    const sp = far ? 0.55 + hash(i, 6, 79) * 0.95 : 0.2 + hash(i, 6, 79) * 0.3;
    // (those that lie are thrown out toward the eye and to either side of it, where they are seen: never behind the cage)
    const dir = far ? -0.55 + (i / 9) * (Math.PI / 2 + 1.1) + (hash(i, 9, 79) - 0.5) * 0.3 : hash(i, 5, 79) * Math.PI * 2;
    out.push({ f0: TRAP.lands + (i % 3), p: [(hash(i, 7, 79) - 0.5) * 2 * (h - 2), (hash(i, 8, 79) - 0.5) * 2 * (h - 2), SHAFT.cageH + 1.5], v: [Math.cos(dir) * sp, Math.sin(dir) * sp, 2.6 + hash(i, 10, 79) * 2.4], r: 1 + hash(i, 11, 79) * 1.1, seed: 20 + i });
  }
  return out;
}

function makeClouds(): { back: Cloud[]; front: Cloud[] } {
  const P = HATCH.pit + HATCH.kerb;
  const all: Cloud[] = [
    // the knocks: wisps out of the seam
    cloud(TRAP.knock1, [0, 9, 1.5], [0.2, 0.5, 0.5], 4, 11, 13, 4, 5),
    cloud(TRAP.knock1, [0, -11, 1.5], [-0.1, -0.4, 0.5], 3.4, 12, 12, 4, 5),
    cloud(TRAP.knock2, [0, 11, 2], [0.3, 0.9, 0.7], 6.2, 13, 18, 5, 8),
    cloud(TRAP.knock2, [-1, -12, 2], [-0.3, -0.7, 0.7], 5, 14, 17, 5, 7),
    cloud(TRAP.knock2, [14, 21, 1.5], [0.5, 0.8, 0.5], 4.6, 15, 16, 5, 7),
    cloud(TRAP.knock2, [-15, 16, 1.5], [-0.7, 0.5, 0.5], 4.2, 16, 16, 5, 7),
    // the leaves strike their stops: out both sides
    cloud(TRAP.slam, [-P, 8, 3], [-2.6, 0.5, 0.5], 9.5, 17, 30, 9, 13),
    cloud(TRAP.slam, [P, -4, 3], [2.6, -0.3, 0.5], 9.5, 18, 30, 9, 13),
    cloud(TRAP.slam, [-P, -14, 3], [-1.9, -0.7, 0.4], 7, 19, 26, 8, 11),
    cloud(TRAP.slam, [P, 15, 3], [2.0, 0.8, 0.4], 7.8, 20, 28, 8, 12),
    // the cage lands: all round the kerb, the most of it toward the eye
    cloud(TRAP.lands, [P - 2, 3, 3], [3.2, 0.9, 0.6], 13.5, 21, 44, 12, 18),
    cloud(TRAP.lands, [3, P - 2, 3], [0.9, 3.2, 0.6], 13.5, 22, 44, 12, 18),
    cloud(TRAP.lands, [P - 2, P - 2, 2.5], [2.6, 2.6, 0.3], 9, 23, 40, 11, 16),
    cloud(TRAP.lands, [-P + 4, P - 8, 4], [-2.4, 1.7, 0.7], 10.5, 24, 40, 11, 16),
    cloud(TRAP.lands + 1, [P - 8, -P + 4, 4], [1.7, -2.4, 0.7], 10.5, 25, 40, 11, 16),
    cloud(TRAP.lands, [-P + 6, -P + 6, 4], [-1.7, -1.7, 0.8], 8.5, 26, 36, 10, 14),
    // and its bounce
    cloud(TRAP.bounce, [P - 6, P - 6, 2], [1.5, 1.5, 0.3], 7.5, 27, 30, 8, 12),
  ];
  // (behind a hero in the cage: what is blown out the far sides)
  const back = all.filter((c) => c.p[0] < 9 && c.p[1] < 9 && (c.p[0] < -9 || c.p[1] < -9));
  return { back, front: all.filter((c) => !back.includes(c)) };
}

/** A spark: iron on iron (the leaves' edges on their stops, the cage's shoes off the guides, its foot on the catches). An honest fire's orange. */
interface Spark { f0: number; p: V3; v: V3; life: number }
function makeSparks(): Spark[] {
  const P = HATCH.pit;
  const h = SHAFT.cage;
  const out: Spark[] = [];
  // the leaves strike their stops: a spray out each side
  for (let i = 0; i < 18; i++) {
    const sx = i % 2 ? 1 : -1;
    out.push({ f0: TRAP.slam + (i % 3 === 2 ? 1 : 0), p: [sx * P, (hash(i, 1, 81) - 0.5) * 40, 1.5], v: [sx * (1.2 + hash(i, 2, 81) * 2.6), (hash(i, 3, 81) - 0.5) * 3, 1.6 + hash(i, 4, 81) * 3], life: 4 + (i % 4) });
  }
  // the cage's shoes off the tops of the guides as it comes up: streaming up and out, either side
  for (let f0 = TRAP.seen + 5; f0 < TRAP.catches - 6; f0++) {
    for (const sx of [-1, 1]) {
      for (let j = 0; j < 2; j++) out.push({ f0, p: [sx * (h + 2.4), (hash(f0, j, 82) - 0.5) * 5, 1.5], v: [sx * (0.7 + hash(f0, j + 2, 82) * 2), (hash(f0, j + 4, 82) - 0.5) * 3.4, 2.4 + hash(f0, j + 6, 82) * 3.4], life: 4 + ((f0 + j) % 3) });
    }
  }
  // it lands on its catches: a spray off each of the four, and a little at its bounce
  for (let j = 0; j < 40; j++) {
    const sx = j % 2 ? 1 : -1;
    const sy = j % 4 < 2 ? 1 : -1;
    out.push({ f0: TRAP.lands + (j % 5 === 4 ? 1 : 0), p: [sx * (P - 3), sy * 10 + (hash(j, 1, 83) - 0.5) * 4, 2.4], v: [sx * (1.3 + hash(j, 2, 83) * 3.4), sy * hash(j, 3, 83) * 3.4, 2.6 + hash(j, 4, 83) * 4.8], life: 5 + (j % 5) });
  }
  for (let j = 0; j < 12; j++) {
    const sx = j % 2 ? 1 : -1;
    out.push({ f0: TRAP.bounce, p: [sx * (P - 3), (j % 4 < 2 ? 10 : -10) + (hash(j, 1, 84) - 0.5) * 4, 2.4], v: [sx * (0.8 + hash(j, 2, 84) * 2), (hash(j, 3, 84) - 0.5) * 3, 1.8 + hash(j, 4, 84) * 2.6], life: 4 + (j % 3) });
  }
  return out;
}
const sparkAt = (s: Spark, k: number): V3 => [s.p[0] + s.v[0] * k, s.p[1] + s.v[1] * k, Math.max(0.5, s.p[2] + s.v[2] * k - 0.3 * k * k)];
/** The sparks of frame `f`, each a streak as long as it flew this frame, bright young and dimmer old; over what is painted. */
function paintSparks(back: Px, front: Px, list: readonly Spark[], f: number): void {
  const at = (w: V3): [number, number] => [Math.round(TRAP_AX + (w[0] - w[1]) * 0.8), Math.round(TRAP_AY + (w[0] + w[1]) * 0.4 - w[2])];
  for (const s of list) {
    const k = f - s.f0;
    if (k < 0 || k >= s.life) continue;
    const a = at(sparkAt(s, Math.max(0, k - 0.8)));
    const b = at(sparkAt(s, k));
    // (behind a hero in the cage: what flies off its far side)
    (s.p[0] < 0 && s.p[1] < 9 ? back : front).line(a[0], a[1], b[0], b[1], k < 2 ? EMBER[4] : k < s.life - 2 ? EMBER[3] : EMBER[2]);
  }
}

let bits: Bit[] | null = null;
let clouds: { back: Cloud[]; front: Cloud[] } | null = null;
let sparks: Spark[] | null = null;

/** THE FRAME `f` OF THE FILM (0: the hatch shut, before; TRAP.frames - 1: the cage standing, after). */
export function trapFrame(f: number): TrapFrame {
  bits ??= makeBits();
  clouds ??= makeClouds();
  const open = leafOpen(f);
  const lift = cageLift(f);
  const mk = (): Scene => new Scene(new Px(TRAP_W, TRAP_H), TRAP_AX, TRAP_AY + D);
  const F = mk();
  const S = { back: mk(), front: mk() };
  paintHatch(F, open, leafJump(f), catchesIn(f), boltBack(f));
  // the cage, once it is near enough under the floor for any of it to be seen (its own cable not drawn)
  if (lift >= -117) {
    paintCage(S, cagePose(f), 100);
    noCable(S.back);
    noCable(S.front);
  }
  // the grit
  for (const b of bits) {
    const a = bitAt(b, f);
    if (!a) continue;
    const sc = a.rest ? F : a.p[0] > 0.5 * SHAFT.cage || a.p[1] > 0.5 * SHAFT.cage ? S.front : S.back;
    sc.egg(up(a.p), XYZ, [b.r * 1.25, b.r, b.r * 0.8], (n) => toneAt(n, GRIT, 0.1), 300 + b.seed);
  }
  const W = (a: number, b: number, z: number): V3 => [a, b, z + D];
  paintClouds(S.back, clouds.back, f, W);
  paintClouds(S.front, clouds.front, f, W);
  for (const sc of [S.back, S.front]) {
    sc.seams();
    hallDust(sc.p);
    darkness(sc, open);
  }
  sparks ??= makeSparks();
  paintSparks(S.back.p, S.front.p, sparks, f);
  F.seams();
  // (the shaft's walls are seen only down the mouth: what of them the eye would see through the floor is not there)
  for (let i = 0; i < F.id.length; i++) {
    if (F.id[i] < 0 || F.hz[i] - D >= -0.3) continue;
    const x = i % TRAP_W;
    const y = Math.floor(i / TRAP_W);
    const [X, Y] = floorAt(x, y);
    if (Math.abs(X) > HATCH.pit - 0.2 || Math.abs(Y) > HATCH.pit - 0.2) {
      F.p.erase(x, y);
      F.id[i] = -1;
    }
  }
  moss(F.p);
  return { flat: F.p, back: S.back.p, front: S.front.p };
}

/** The film: how the cage's floor is over the hall's, frame by frame; how far the leaves are open; its jolts (frame, what, how hard 0 to 1). */
export function trapTimes(): { fps: number; frames: number; lift: number[]; open: number[]; jolts: [number, string, number][] } {
  const lift: number[] = [];
  const open: number[] = [];
  for (let f = 0; f < TRAP.frames; f++) {
    lift.push(Math.round(cageLift(f) * 100) / 100);
    open.push(Math.round(leafOpen(f) * 100) / 100);
  }
  return {
    fps: TRAP.fps,
    frames: TRAP.frames,
    lift,
    open,
    jolts: [
      [TRAP.knock1, 'a knock under the leaves', 0.25],
      [TRAP.knock2, 'a harder knock', 0.4],
      [TRAP.unlatch, 'the latch lets go: the bolt shoots back', 0.2],
      [TRAP.slam, 'the leaves strike their stops', 0.7],
      [TRAP.catches, 'the catches are thrown in', 0.25],
      [TRAP.lands, 'the cage lands on its catches', 1],
      [TRAP.bounce, 'its bounce lands', 0.45],
      [TRAP.gateTo, 'the gate strikes its stop', 0.3],
    ],
  };
}
