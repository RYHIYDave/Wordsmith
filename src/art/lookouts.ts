// THE LEDGE ROAD'S LOOKOUTS: THEIR PIECES (the art lane's, behind LOOKOUT_ART, off until his yes to their pictures).
//
// The plan (docs/gameplay/floors_1_to_10.md, card 3): at three of the trail's turns, a wider ledge with no pack on it, the sky
// opening, a chest; the densest floor's breaths. His pick of 13 Oct 2026 for the Ledge Road: “Mostly one way, views at turns
// (Recommended)”. So each lookout is a place to stop: a rail of bleached timber along its lip over the drop (`lookoutRail`, a post
// and the rail on to the next post, in 32 ways round), a cairn at the rail's end (the trail's own, art/floor7.ts), a viewing
// stone set back from the lip, and pieces of its own, each lookout a little different: the first a wind-bent pine and flowers in
// the rock; the second a cold hearth and a coil of rope where travellers stopped; the third, nearest the Queen's peak, a
// streamer on a pole snapping in the wind (it moves) and the rail broken where something went over. The game lays them
// (game/act1_dress.ts, its LOOKOUT_ART block); the sky opening beyond each, the town far below in it, is render/outdoor.ts's.
//
// THE RULES THEY KEEP (art/floor7.ts's): crisp pixels, two to a game pixel; light from the upper left; the indigo seam where one
// thing ends before another; in daylight on the mountain, a step quieter than the figures; nothing of a place glows, nothing
// pink or cyan. Measures: 40 units to a tile, heights in picture pixels, each picture anchored at the middle of its foot.

import { Px } from '../engine/px';
import type { Sprite } from '../engine/px';
import { Scene, XYZ, facetOf, toneAt } from './floor4';
import type { V3 } from './floor4';
import { ROPE, IRON, add, beamAxes, finish, fr, mul, norm, rope, sub } from './floor6';
import { BONE, DRIFT, FEATHER, LROCK, STICK } from './floor7';
import type { Piece } from './floorkit';
import { hash } from './kit';
import type { Ramp } from './kit';

/** Lichen on the old stones: grey-green, dull. */
const LICHEN: Ramp = ['#4a5246', '#5c6656', '#6f7a66', '#848d76', '#9aa286'];
/** The mountain's pine: dark, a little blue in the shade. */
const NEEDLE: Ramp = ['#1f2c2a', '#2b3b34', '#3a4c3e', '#4d6049', '#627456'];
/** Bark. */
const BARK: Ramp = ['#2e2626', '#433630', '#5a4a3f', '#73604f', '#8a7560'];
/** Ash and the char of an old fire. */
const ASH: Ramp = ['#2a2630', '#3e3a42', '#5e5a60', '#8a8688', '#b0acac'];
/** The streamer's cloth: an old madder red, washed out by the sun and the weather; its band, an undyed cream. */
const CLOTH: Ramp = ['#4a2a26', '#6a3430', '#8a443a', '#a65a48', '#bf7a62'];
const CREAM: Ramp = ['#6e6858', '#8a836e', '#a59d84', '#bdb59a', '#d2caae'];
/** The mountain's small flowers: a pale yellow and a white (never pink). */
const FLOWER = ['#c9bf78', '#e2dcc0', '#a99f5c'];

/** How far a rail runs from one post to the next (units, 40 to a tile), and how many ways round it may run. */
export const RAIL_SPAN = 52;
export const RAIL_WAYS = 32;

/** A FLAT STONE of the mountain, faceted. */
function stone(S: Scene, c: V3, turn: number, r: V3, id: number, ramp: Ramp = LROCK): void {
  S.egg(c, beamAxes([0, 0, 0], [Math.cos(turn), Math.sin(turn), 0]), r, facetOf(ramp, 0.06), id);
}

/** A rough pole of bleached timber from a to b, `t` thick: split, its grain showing. */
function pole(S: Scene, a: V3, b: V3, t: number, id: number): void {
  const ax = beamAxes(a, b);
  const len = Math.hypot(...sub(b, a));
  S.box(mul(add(a, b), 0.5), ax, [len / 2, t, t * 0.9], (f, u, v, n) => {
    if (f < 2) return DRIFT[1];
    const along = f === 2 || f === 3 ? v : u;
    if (Math.abs(fr(along * (len / 9) + f * 0.3) - 0.5) < 0.05) return DRIFT[0]; // a split along its grain
    return toneAt(n, DRIFT, 0.05);
  }, id);
}

/** A lashing of rope round a post's head where a rail meets it. */
function lashing(S: Scene, at: V3, id: number): void {
  S.egg(at, XYZ, [2.3, 2.3, 1.8], (n, w) => (Math.abs(fr((w[2] - at[2]) * 0.9) - 0.5) < 0.12 ? ROPE[1] : toneAt(n, ROPE, 0.1)), id);
}

/** A POST of the lookout's rail: a squared post of bleached timber, its foot wedged in stones, its top cut on a slant. */
function post(S: Scene, lean: V3 = [0, 0, 0]): V3 {
  const top: V3 = add([0, 0, 30], lean);
  pole(S, [0, 0, 0], top, 1.9, 1);
  // its slanted top, paler where the weather takes it
  S.egg(add(top, [0, 0, 0.6]), XYZ, [2, 2, 0.9], (n) => toneAt(n, DRIFT, 0.25), 1);
  for (let k = 0; k < 4; k++) stone(S, [Math.cos(k * 1.7 + 0.4) * 3.6, Math.sin(k * 1.7 + 0.4) * 3.6, 1.4], k, [3, 2.2, 1.6], 3);
  return top;
}

/**
 * THE LOOKOUT'S RAIL, way `k` of RAIL_WAYS round: a post, and the rail from it to the next post RAIL_SPAN on that way (the game
 * lays one at each post along the lip): a pole of bleached timber lashed between the posts' heads, a rope under it, sagging.
 * Way RAIL_WAYS is a post at the rail's end, its rope cut short.
 */
function lookoutRail(k: number): Sprite {
  const end = k >= RAIL_WAYS;
  const a = (k / RAIL_WAYS) * Math.PI * 2;
  const dx = end ? 0 : Math.cos(a) * RAIL_SPAN;
  const dy = end ? 0 : Math.sin(a) * RAIL_SPAN;
  const ox = Math.ceil(Math.max(0, -(dx - dy) * 0.8)) + 8;
  const w = Math.ceil(Math.abs(dx - dy) * 0.8) + 16;
  const oy = 44 + Math.ceil(Math.max(0, -(dx + dy) * 0.4));
  const h = oy + Math.ceil(Math.max(0, (dx + dy) * 0.4)) + 8;
  const S = new Scene(new Px(w, h), ox, oy);
  const top = post(S);
  if (end) {
    // the rope's cut end, hanging from its head
    lashing(S, add(top, [0, 0, -4]), 2);
    rope(S, add(top, [0.6, 0.6, -6]), add(top, [3, 4, -20]), 0, 2, 0.6);
  } else {
    const b: V3 = [dx, dy, 0];
    // the top rail, a pole lashed from this post's head to the next's, its ends lapping past them a little
    const u = norm([dx, dy, 0]);
    pole(S, add(add(top, [0, 0, -3]), mul(u, -2.5)), add(add(b, [0, 0, 27]), mul(u, 1.5)), 1.25, 4);
    lashing(S, add(top, [0, 0, -3]), 2);
    // a rope under it, from post to post, sagging
    rope(S, [0, 0, 15], [dx, dy, 15], 2.6, 5, 0.6);
  }
  return finish(S, ox, oy);
}

/** THE LOOKOUT'S RAIL BROKEN: a post leaning out over the drop, its rail snapped and hanging down past the lip, the rope trailing after it. */
function railBroken(): Sprite {
  const S = new Scene(new Px(76, 84), 30, 60);
  const out: V3 = norm([1, 1, 0]);
  const top = post(S, add(mul(out, 9), [0, 0, -5]));
  lashing(S, add(top, [0, 0, -3]), 2);
  // the rail, snapped: a stub lashed on, the rest hanging out and down over the edge
  pole(S, add(top, [0, 0, -3]), add(top, [-8, 7, -4]), 1.25, 4);
  pole(S, add(top, [1, 1, -4]), add(top, add(mul(out, 8), [3, -4, -26])), 1.25, 5);
  rope(S, [0, 0, 14], add(mul(out, 16), [-6, 6, -14]), 3, 6, 0.6);
  return finish(S, 30, 60);
}

/**
 * A VIEWING STONE: a place to stop, set back from the lip and facing out: a great flat stone of the mountain, its top worn smooth
 * where travellers have sat, lichen in its shade. Each lookout's its own: 0 a long slab on its bed of rubble; 1 a slab with an
 * upright stone behind it to lean on; 2 two slabs stepped, the higher one for standing on to see further.
 */
function viewingStone(v: number): Sprite {
  const S = new Scene(new Px(110, 92), 55, 60);
  const slab = (c: V3, turn: number, r: V3, id: number): void => {
    const A = beamAxes([0, 0, 0], [Math.cos(turn), Math.sin(turn), 0]);
    S.box(c, A, r, (f, u, vv, n) => {
      if (f === 4) {
        // its top, worn smooth in the middle, a crack or two at its edges, lichen where the sun does not reach
        const e = Math.min(u, 1 - u, vv, 1 - vv);
        if (e < 0.08) return LROCK[2];
        if (hash(Math.floor(u * 10), Math.floor(vv * 6), 990 + id) > 0.92) return LROCK[1];
        return e > 0.22 ? LROCK[4] : LROCK[3];
      }
      if (f === 2 || f === 1) {
        // the faces in shade: lichen on them, and the layering of the rock
        if (hash(Math.floor(u * 9), Math.floor(vv * 5), 993 + id) > 0.62) return toneAt(n, LICHEN, -0.1);
      }
      if (Math.abs(fr(vv * 2.4 + u * 0.3) - 0.5) < 0.06) return LROCK[1];
      return toneAt(n, LROCK, -0.04);
    }, id);
  };
  // (the stones laid along the lip, which on the screen runs across: their long sides along x - y)
  const along = -Math.PI / 4;
  if (v === 0) {
    for (let k = 0; k < 5; k++) stone(S, [-18 + k * 9, 8 + (k % 2) * 3, 1.6], k, [4, 3, 2], 10 + k);
    slab([0, 0, 8], along, [26, 11, 4.6], 1);
    stone(S, [-24, -14, 1.8], 1.2, [5, 4, 2.4], 20);
  } else if (v === 1) {
    slab([0, 3, 6.5], along, [22, 10, 3.8], 1);
    // the upright stone behind it, leaning a little, to set a back against
    const A = beamAxes([0, 0, 0], [Math.cos(along), Math.sin(along), 0]);
    S.box([-9, -9, 15], [A[0], A[1], norm([0.12, 0.12, 1])], [16, 3.4, 15], (f, u, vv, n) => {
      if (f === 4) return LROCK[3];
      if (hash(Math.floor(u * 7), Math.floor(vv * 7), 995) > 0.58) return toneAt(n, LICHEN, -0.05);
      if (Math.abs(fr(vv * 3) - 0.5) < 0.05) return LROCK[1];
      return toneAt(n, LROCK, -0.06);
    }, 2);
    for (let k = 0; k < 3; k++) stone(S, [12 + k * 5, 14 - k * 3, 1.4], k + 2, [3, 2.4, 1.6], 30 + k);
  } else {
    slab([-4, -6, 9], along, [20, 11, 5.4], 1);
    slab([8, 9, 4], along + 0.25, [17, 9, 3.4], 3);
    stone(S, [-22, 8, 1.6], 0.4, [4, 3, 1.8], 40);
    stone(S, [20, -10, 1.4], 2, [3.6, 2.6, 1.5], 41);
  }
  return finish(S, 55, 60);
}

/** A WIND-BENT PINE growing out of a crack at the lip: a little gnarled pine, its trunk twisted and leaning back from the drop, its boughs flagged all to the lee side by the wind. */
function bentPine(): Sprite {
  const S = new Scene(new Px(96, 110), 48, 98);
  // (the wind off the drop, from +x +y: the tree leans away, toward -x -y)
  const lee: V3 = norm([-1, -0.7, 0]);
  const trunk = (t: number): V3 => add(mul(lee, t * t * 26 + Math.sin(t * 5) * 2), [Math.sin(t * 7) * 1.5, Math.cos(t * 6) * 1.5, t * 58]);
  for (let k = 0; k < 12; k++) S.rod(trunk(k / 12), trunk((k + 1) / 12), 3.4 - k * 0.2, 3.2 - (k + 1) * 0.2, BARK, 1);
  // its roots, gripping the crack
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 + 0.3;
    S.rod([0, 0, 2], [Math.cos(a) * 9, Math.sin(a) * 7, 0.3], 2.2, 0.9, BARK, 2);
  }
  // boughs: flat shelves of needles, each streaming to the lee, more of them high up
  const boughs: [number, number, number][] = [[0.42, 16, 7], [0.55, 20, 8], [0.68, 18, 8], [0.8, 15, 7], [0.92, 10, 6]];
  boughs.forEach(([t, len, wide], i) => {
    const s = trunk(t);
    const tip = add(s, add(mul(lee, len), [0, 0, 2 - i * 0.3]));
    S.rod(s, tip, 1.2, 0.6, BARK, 3 + i);
    const mid = mul(add(s, tip), 0.5);
    const A = beamAxes([0, 0, 0], lee);
    S.egg(add(mid, [0, 0, 2.2]), A, [len * 0.62, wide, 3.6], (n, w) => {
      if (hash(Math.floor(w[0] / 2), Math.floor(w[1] / 2) + Math.floor(w[2] / 2) * 7, 997 + i) > 0.86) return null; // ragged
      return toneAt(n, NEEDLE, 0.12);
    }, 10 + i);
  });
  // a few needles and cones fallen at its foot
  for (let k = 0; k < 3; k++) S.egg([6 + k * 4, 5 - k * 3, 1.2], XYZ, [1.6, 1.1, 1.1], (n) => toneAt(n, STICK, 0), 20);
  return finish(S, 48, 98);
}

/** FLOWERS IN THE ROCK: tufts of mountain grass in the cracks, small pale-yellow and white flowers in them, a stone or two. Lies on the floor. */
function rockFlowers(): Sprite {
  const S = new Scene(new Px(76, 40), 38, 24);
  const tufts: [number, number][] = [[0, 0], [10, -6], [-9, 7], [16, 6], [-16, -4]];
  tufts.forEach(([x, y], i) => {
    for (let b = 0; b < 9; b++) {
      const a = hash(i, b, 1001) * Math.PI * 2;
      const l = 3 + hash(i, b, 1002) * 3;
      S.rod([x, y, 0.4], [x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5, 2.6 + l * 0.6], 0.5, 0.35, LICHEN, 1 + i);
    }
    for (let f = 0; f < 3; f++) {
      const c = FLOWER[(i + f) % 3];
      S.egg([x + (hash(i, f, 1003) - 0.5) * 6, y + (hash(i, f, 1004) - 0.5) * 6, 4.5 + hash(i, f, 1005) * 2.5], XYZ, [1, 1, 0.7], () => c, 10 + i);
    }
  });
  stone(S, [6, 8, 1.1], 0.6, [3, 2.2, 1.3], 30);
  return finish(S, 38, 24);
}

/** A COLD HEARTH where travellers stopped to look out: a ring of the mountain's stones blackened on their inner faces, ash in it, the ends of burnt sticks, a dented kettle left on its side. Lies on the floor. */
function coldHearth(): Sprite {
  const S = new Scene(new Px(80, 52), 40, 30);
  S.egg([0, 0, 0.6], XYZ, [11, 10, 1], (n, w) => (hash(Math.floor(w[0]), Math.floor(w[1]), 1011) > 0.7 ? ASH[1] : toneAt(n, ASH, 0.1)), 1);
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * Math.PI * 2;
    S.egg([Math.cos(a) * 12, Math.sin(a) * 11, 2], beamAxes([0, 0, 0], [Math.cos(a + 1.4), Math.sin(a + 1.4), 0]), [3.6, 2.8, 2.4], (n, w) => {
      // blackened on the face toward the fire
      const inward = -(n[0] * Math.cos(a) + n[1] * Math.sin(a));
      return inward > 0.3 ? ASH[1] : facetOf(LROCK, 0.04)(n);
    }, 2 + (k % 2));
  }
  // the burnt sticks' ends
  for (let k = 0; k < 4; k++) {
    const a = hash(k, 1, 1012) * Math.PI * 2;
    S.rod([Math.cos(a) * 2, Math.sin(a) * 2, 1.6], [Math.cos(a) * 8, Math.sin(a) * 8, 1.2], 1, 0.9, ASH, 5);
  }
  // a dented iron kettle on its side by the ring
  S.egg([17, 9, 3.4], beamAxes([0, 0, 0], [0.4, 1, 0]), [4.2, 3.6, 3.4], (n) => toneAt(n, IRON, 0.05), 6);
  S.rod([17, 13, 3.4], [16, 16.5, 3.6], 0.9, 0.7, IRON, 6);
  return finish(S, 40, 30);
}

/** A COIL OF ROPE and the iron pitons it was hung from, left by the rail: a climber's, the rope's end trailing. Lies on the floor. */
function ropeCoil(): Sprite {
  const S = new Scene(new Px(60, 36), 30, 22);
  for (let r = 0; r < 4; r++) {
    const R = 7.5 - r * 1.1;
    let prev: V3 | null = null;
    for (let k = 0; k <= 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      const p: V3 = [Math.cos(a) * R + r * 0.4, Math.sin(a) * R * 0.92, 1 + r * 0.9];
      if (prev) S.rod(prev, p, 1, 1, ROPE, 1 + (r % 2));
      prev = p;
    }
  }
  rope(S, [6, 3, 1.5], [17, 9, 0.8], 0, 3, 1);
  for (let k = 0; k < 3; k++) S.rod([-12 - k * 3, 6 + k * 2, 0.9], [-7 - k * 3, 3 + k * 2, 1.1], 0.7, 0.5, IRON, 4);
  return finish(S, 30, 22);
}

/**
 * A STREAMER ON A POLE, `f` of its 8 frames: a tall pole wedged in a heap of stones at the lip, a long strip of old cloth tied at
 * its head streaming out on the wind off the drop, rippling. Its frames played over and over (render/act1_pieces.ts MOVING).
 */
function streamer(f: number): Sprite {
  const S = new Scene(new Px(150, 190), 75, 168);
  for (let k = 0; k < 7; k++) stone(S, [Math.cos(k * 0.9) * 5, Math.sin(k * 0.9) * 5, 1.8 + (k % 3) * 1.4], k, [3.6, 2.8, 2], 1);
  stone(S, [0, 0, 6], 0.2, [3.4, 3, 2.4], 1);
  const head: V3 = [0, 0, 86];
  pole(S, [0, 0, 0], head, 1.5, 2);
  S.egg(add(head, [0, 0, 1]), XYZ, [1.8, 1.8, 1.2], (n) => toneAt(n, DRIFT, 0.2), 2);
  lashing(S, add(head, [0, 0, -4]), 3);
  // the cloth: a strip streaming away from the drop (toward -x -y, the lee), its wave travelling along it frame by frame
  const lee: V3 = norm([-1, -0.55, 0]);
  const side: V3 = norm([0.55, -1, 0]);
  const LEN = 62;
  const WIDE = 8;
  const ph = (f / 8) * Math.PI * 2;
  const at = (s: number, c: number): V3 => {
    const t = s / LEN;
    const wav = Math.sin(t * 7 - ph) * (2 + t * 6);
    const lift = Math.sin(t * 4.2 - ph + 1) * (1 + t * 3) - t * 10;
    return add(add(add(head, [0, 0, -4 - c]), mul(lee, s)), add(mul(side, wav), [0, 0, lift]));
  };
  for (let s = 0; s < LEN; s += 1) {
    for (let c = 0; c < WIDE; c += 1) {
      const p = at(s, c);
      const q = at(s + 1, c);
      const t = s / LEN;
      // the strip tapers to a ragged tail; a cream band across it near its head
      if (c > WIDE * (1 - t * 0.6) || (t > 0.85 && hash(s, c, 1021) > 0.6)) continue;
      const slope = q[2] - p[2] + (Math.sin(t * 7 - ph) > 0 ? 0.6 : -0.6);
      const ramp = s > 7 && s < 12 ? CREAM : CLOTH;
      const col = slope > 0.4 ? ramp[3] : slope > -0.4 ? ramp[2] : ramp[1];
      S.egg(p, XYZ, [0.8, 0.8, 0.8], () => col, 5);
    }
  }
  return finish(S, 75, 168);
}

/** STONES STACKED SMALL: little towers of flat stones, three of them, as travellers leave at a place they stopped. Lies on the floor (walked through). */
function littleStacks(): Sprite {
  const S = new Scene(new Px(64, 52), 32, 38);
  const towers: [number, number, number][] = [[0, 0, 5], [10, -7, 4], [-9, 6, 3]];
  towers.forEach(([x, y, n], t) => {
    let z = 0;
    for (let i = 0; i < n; i++) {
      const r = 4.2 - i * 0.6 + hash(t, i, 1031) * 0.8;
      const hh = 1.3 + hash(t, i, 1032) * 0.6;
      stone(S, [x + (hash(t, i, 1033) - 0.5), y + (hash(t, i, 1034) - 0.5), z + hh], hash(t, i, 1035) * Math.PI, [r * 1.1, r * 0.9, hh], 1 + t * 5 + i);
      z += hh * 1.8;
    }
  });
  return finish(S, 32, 38);
}

/** A FEATHER CAUGHT on the rock: one of the flock's dark primaries, lying where the wind left it, and a small bone. Lies on the floor. */
function featherCaught(): Sprite {
  const S = new Scene(new Px(48, 28), 24, 16);
  const A: V3 = norm([1, -0.4, 0.06]);
  const B: V3 = norm([0.4, 1, 0]);
  S.egg([0, 0, 0.6], [A, B, [0, 0, 1]], [11, 2.6, 0.5], (n, w) => {
    const along = (w[0] * A[0] + w[1] * A[1]) / 11;
    const across = (w[0] * B[0] + w[1] * B[1]) / 2.6;
    if (Math.abs(across) < 0.14 && along > -0.9) return BONE[3];
    if (Math.abs(fr(along * 5 + across) - 0.5) < 0.08) return FEATHER[0];
    return toneAt(n, FEATHER, 0);
  }, 1);
  S.rod([5, 6, 0.8], [10, 4, 0.8], 0.8, 0.7, BONE, 2);
  return finish(S, 24, 16);
}

/** The pieces' names, as the game lays them. */
export const LOOKOUT_PIECES = {
  rail: "the lookout's rail",
  broken: "the lookout's rail, broken",
  stone: 'a viewing stone',
  pine: 'a wind-bent pine',
  flowers: 'flowers in the rock',
  hearth: 'a cold hearth',
  coil: 'a coil of rope',
  streamer: 'a streamer on a pole',
  stacks: 'stones stacked small',
  feather: 'a feather caught on the rock',
};

/** THE LOOKOUTS' PIECES (with LOOKOUT_ART on, among the Ledge Road's own: art/floor7.ts ledgePieces). */
export function lookoutPieces(): Piece[] {
  const P = LOOKOUT_PIECES;
  return [
    { name: P.rail, kind: 'obstacle', frames: Array.from({ length: RAIL_WAYS + 1 }, (_, k) => lookoutRail(k)), shadow: 0.1 },
    { name: P.broken, kind: 'obstacle', frames: [railBroken()], shadow: 0.1 },
    { name: P.stone, kind: 'obstacle', frames: [viewingStone(0), viewingStone(1), viewingStone(2)], shadow: 0.5 },
    { name: P.pine, kind: 'obstacle', frames: [bentPine()], shadow: 0.4 },
    { name: P.flowers, kind: 'on the floor', frames: [rockFlowers()] },
    { name: P.hearth, kind: 'on the floor', frames: [coldHearth()] },
    { name: P.coil, kind: 'on the floor', frames: [ropeCoil()] },
    { name: P.streamer, kind: 'obstacle', frames: Array.from({ length: 8 }, (_, f) => streamer(f)), shadow: 0.2 },
    { name: P.stacks, kind: 'obstacle', frames: [littleStacks()], shadow: 0.2 },
    { name: P.feather, kind: 'on the floor', frames: [featherCaught()] },
  ];
}
