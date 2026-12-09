// FLOOR 2'S WALL CLIMBER: A CULTIST THAT SCALES THE CASTLE'S WALLS AND DROPS INTO THE COURTYARD (the Art lane, card
// draw-a-wall-climbing-cultist-for-floor-2). His words, 8 Dec 2026 (his clock): 20:26 “Can you write me a prompt to describe a new
// cultist mob that scales the walls of a castle and jumps down into the courtyard to fight you for wordsmith?”; then, given the
// look and its play, 20:28 “K make it and put it in the game” and “Put it in level 2”. Drawn here and baked for Godot by
// tools/godot_bake_wall_cultist.ts; nothing of the game shows it until Build puts it on floor 2, at his yes to its films.
//
// THE LOOK HE WAS GIVEN: a lean, wiry cultist in a tattered deep-crimson hooded robe, its hem hitched up to the knee and bound with
// cords so that it can climb; forearms and shins wrapped in dirty cloth; iron climbing hooks strapped over both fists; a short
// hooked blade in a sheath at its right hip; its face hidden in the cowl but for two eyes of the enemy's pink burning to gold, and
// the cult's rune burning on its chest. The cult's flock (art/act1_cultists.ts): the deep cowl with its point drooping behind, the
// eyes two slashes of pink in its dark; what glows on it is the enemy's; the pink edge while it lives. No letters: the rune is the
// cult's mark.
//
// ITS PLAY, as he was told it: it clings to the castle walls round the courtyard and skitters along their tops when the hero comes
// in; a pink mark shows where it will land; it drops down with a hard landing and a burst of dust; on the ground a quick, low
// fighter that lunges with its hooks; struck, it throws scraps of robe; killed, its robe crumples empty, as the other cultists'.
//
// ITS MOVES (all from eight sides, each truly turned: art/cell_row_figs.ts paintSide):
//   stand    crouched low on the ground, hooks held low before it, swaying, its head twitching from side to side
//   walk     its run: quick and low, hunched over its hooks, its tails streaming (painted for CLIMB_PACE tiles a second)
//   attack   the hook lunge: drawn back and down, both hooks up behind its head (THE WARNING, held a moment, their points
//            glinting), then a long low lunge, both hooks raked down through what is before it, and back
//   reel     struck: jolted back and up, its robe flaring, a scrap torn off it
//   dying    its robe crumples empty: the body gives way inside it, the hands and feet are gone, the cowl drops onto the heap
//   more:
//     climb    on a wall's face, facing it, going up hand over hand, its hooks biting in (a loop; the game slides it up the face)
//     perch    crouched on a wall's top on all fours, looking down into the courtyard, its tails hanging over the edge (a loop)
//     skitter  along a wall's top on all fours, quick, low (a loop; painted for SKITTER_PACE tiles a second)
//     leap     from the perch: coiled down, then sprung up and out, its arms flung wide (it leaves the wall at LEAP_LEAVE)
//     fall     in the air, coming down: hooks out, knees up, its robe and tails streaming up (a loop, as long as the drop)
//     land     the hard landing: down onto its feet and one fist, the dust bursting out (at LAND_HIT), up into its stand
import type { Light } from '../engine/px';
import { INK, hash } from './kit';
import type { Ramp } from './kit';
import { FLAME, IRON, SOCKET } from './mkit';
import { TILE3, paintBits, sphere } from './new_mobs3';
import type { Bit, Mob, MobCanvas, MobMove, Moment, Put } from './new_mobs3';
import { stage, wornOn } from './skin';
import type { Ring, Skin, Stage } from './skin';
import { add, buildOf, cross, dot, len, lerp3, mul, norm, standing, sub } from './skeleton';
import type { Bones, Build, Key3, Motion, Skeleton, V3 } from './skeleton';

const D = Math.PI / 180;
const fr = (t: number): number => t - Math.floor(t);
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (k: number): number => {
  const v = clamp01(k);
  return v * v * (3 - 2 * v);
};
/** 0 before `t0`, 1 after `t1`, smoothly between. */
const rampAt = (t: number, t0: number, t1: number): number => smooth((t - t0) / (t1 - t0));

// =============================================================================================
// ITS COLOURS

/** The robe: a deep crimson, faded and stained (not the flock's violet: this one is of the walls). */
const ROBE: Ramp = ['#22070f', '#22070f', '#4e1222', '#7e2434', '#7e2434'];
/** The cowl, a step darker. */
const COWL: Ramp = ['#18050b', '#18050b', '#3a0c18', '#5e1826', '#5e1826'];
/** Dirty cloth wrapped round its forearms and shins. */
const WRAP: Ramp = ['#241c1c', '#241c1c', '#55473e', '#857463', '#857463'];
/** Its breeches and the soles of its foot-wraps: dark rags. */
const RAGS: Ramp = ['#120e1c', '#120e1c', '#262036', '#3e3652', '#3e3652'];
/** The cords that bind its robe up, its belt. */
const CORD: Ramp = ['#2a1c14', '#2a1c14', '#5c4430', '#8a6a48', '#8a6a48'];
/** Its sheath's leather. */
const LEATHER: Ramp = ['#1a0c14', '#1a0c14', '#3e1c2c', '#5e2c40', '#5e2c40'];
/** Its skin, what little shows: pale and bony, the flock's. */
const SKIN: Ramp = ['#4a3a44', '#4a3a44', '#a48e8c', '#d4c2b6', '#d4c2b6'];
/** The torn hem of its robe (how far up each piece of it is gone, round it). */
const TORN: readonly number[] = [2, 4, 1, 3, 5, 1, 0, 4, 2, 0, 3, 5, 2, 1, 4, 0];
/** The torn ends of its sleeves. */
const SLEEVE_TORN: readonly number[] = [1, 0, 2, 0, 1, 3, 0, 1, 2, 0, 1, 0];

// =============================================================================================
// ITS BODY

/** Lean and wiry, small, a little shorter than the knight (58): long in the arm, thin in the limb. */
export const CLIMB_BODY: Build = buildOf(52, 1.0, { shoulders: 0.96, chest: 0.86, depth: 0.9, waist: 0.8, hips: 0.92, arms: 1.12, trunk: 1.0, limbs: 0.86 });
const CB = CLIMB_BODY;
export const CLIMB_CANVAS: MobCanvas = { w: 220, h: 200, ax: 110, ay: 150 };

/** ITS STANCE ON THE GROUND: crouched low, tipped forward over bent knees spread wide, its hooks held low before it, looking up from under its cowl. */
export const CLIMB_REST: Bones = {
  ...standing(CB),
  pz: -7.5, pitch: 24, bend: 12, hunch: 16, faceUp: 22,
  lfx: 3.2, lfy: 4.4, lft: 18, rfx: -2.6, rfy: -4.4, rft: -18, lk: 26, rk: -26,
  lhIn: 1, lhx: 8.5, lhy: 4.2, lhz: -11, le: -34,
  rhIn: 1, rhx: 10, rhy: -3.6, rhz: -8, re: 30,
};

// =============================================================================================
// THINGS ITS BITS SHARE

/** How the figure's going drags what hangs off it (its last moment's going, held to `most`). */
function lagOf(m: Moment, k: number, most: number): V3 {
  const raw = mul(m.come, -k);
  const l = len(raw);
  return l > most ? mul(raw, most / l) : raw;
}

/** THE FACE IN A COWL, pixel by pixel (the flock's: art/act1_cultists.ts): the opening black (k), its edge lit a little pink from inside (r), the eyes two slanting slashes of the enemy's pink (h). */
const FACE: ReadonlyArray<string> = [
  '..rrrrr..',
  '.rkkkkkr.',
  'rkhkkkhkr',
  'rkkhkhkkr',
  'rkkkkkkkr',
  '.kkkkkkk.',
  '..kkkkk..',
];
const FACE_MID: readonly [number, number] = [4, 3];
const COWL_R: V3 = [5.3, 4.7, 5.5];

/**
 * ITS COWL: deep, its point drooping behind and swinging; the opening dark, the eyes two slashes of pink in it (`glare`: how they
 * burn, 0 out); `lag`: what of the figure's going drags the point back; `ph`: its round. (The flock's cowl, art/act1_cultists.ts,
 * with this one's colour and a shorter point.) `drop`: dying, how far it has fallen onto the heap, and where to (it lies tipped).
 */
function cowl(st: Stage, s: Skeleton, put: Put, glare: number, lag: V3, ph: number, drop?: { at: V3; k: number }): void {
  const face = wornOn(st, s, 12);
  let [ff, fl, fu] = face;
  let hc = add(s.head, add(ff, fu));
  if (drop && drop.k > 0) {
    // (fallen: down onto the heap, tipped over backwards, empty)
    const k = drop.k;
    hc = lerp3(hc, drop.at, k);
    const tip = 70 * D * k;
    const fu2 = norm(add(mul(fu, Math.cos(tip)), mul(ff, -Math.sin(tip))));
    const ff2 = norm(add(mul(ff, Math.cos(tip)), mul(fu, Math.sin(tip))));
    fu = fu2;
    ff = ff2;
    fl = norm(cross(fu, ff));
  }
  const hr = COWL_R;
  const cam = Math.atan2(dot(st.eye, fl), dot(st.eye, ff)) / D;
  const toward = clamp01((110 - Math.abs(cam)) / 40);
  const midA = Math.max(-40, Math.min(40, cam * 0.8)) * toward * D;
  const od: V3 = norm(add(mul(ff, Math.cos(midA)), mul(fl, Math.sin(midA))));
  const odLevel = norm([od[0], od[1], od[2] * 0.4]);
  const [ox, oy] = st.at(add(add(hc, mul(odLevel, hr[0] * 0.9)), [0, 0, -0.6]));
  const oxi = Math.floor(ox);
  const oyi = Math.floor(oy);
  const hot = glare > 1.4;
  const faceColour = (ch: string): string | null => {
    switch (ch) {
      case 'r':
        return glare < 0.05 ? INK : hot ? FLAME[1] : '#4a0c38';
      case 'k':
        return INK;
      case 'h':
        return glare < 0.05 ? INK : hot ? FLAME[4] : glare > 0.5 ? SOCKET : FLAME[1];
      default:
        return null;
    }
  };
  const seenFace = dot(od, st.eye) > 0.15;
  const cowlSkin: Skin = (u, tone) => {
    const toOpen = u[0] * Math.cos(midA) + u[1] * Math.sin(midA);
    if (seenFace && toOpen > 0.15) {
      const p = add(hc, add(add(mul(ff, u[0] * hr[0]), mul(fl, u[1] * hr[1])), mul(fu, u[2] * hr[2])));
      const [x, y] = st.at(p);
      const line = FACE[Math.floor(y) - oyi + FACE_MID[1]];
      const col = Math.floor(x) - oxi + FACE_MID[0];
      if (line && col >= 0 && col < line.length) {
        const c = faceColour(line[col]);
        if (c) return c;
      }
    }
    return COWL[tone];
  };
  put('cowl', 'cowl', { k: 'ball', c: hc, ax: [mul(ff, hr[0]), mul(fl, hr[1]), mul(fu, hr[2])], skin: cowlSkin });
  put('cowl', 'cowl', { k: 'ball', c: add(add(hc, mul(ff, -2.4)), mul(fu, -3.0)), ax: [mul(ff, 3.5), mul(fl, 4.3), mul(fu, 3.3)], skin: COWL });
  // (its point: from the top of the back of the cowl, drooping back and down, tapering, swinging)
  let at = add(hc, add(mul(fu, hr[2] * 0.72), mul(ff, -hr[0] * 0.4)));
  const R0 = [2.3, 1.7, 1.1, 0.6, 0.3];
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) / 4;
    const sway = Math.sin(ph * 2 + i * 0.9) * 0.4 * k;
    const next = add(at, add(add(mul(ff, -1.9), mul(fu, 0.9 - 2.0 * k)), add(mul(fl, sway), mul(lag, 0.4 * k))));
    put('cowl', 'cowl', { k: 'rod', a: at, b: next, ra: R0[i], rb: R0[i + 1], ramp: COWL });
    at = next;
  }
  if (glare > 0.05 && dot(od, st.eye) > 0.05) put('glow', 'glow', { k: 'glow', p: add(hc, mul(od, hr[0] * 0.9)), c: SOCKET, r: 3 + 2 * clamp01(glare - 1), a: Math.min(0.6, 0.28 * glare) });
}

/** A ring of points round `c`, across `u` and `v`. */
function ringPts(c: V3, u: V3, v: V3, n: number, bend?: (a: number) => V3): V3[] {
  const out: V3[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const p = add(c, add(mul(u, Math.cos(a)), mul(v, Math.sin(a))));
    out.push(bend ? add(p, bend(a)) : p);
  }
  return out;
}
/** A cord or a rope round a ring of points, closed. */
function cordRound(put: Put, part: string, pts: ReadonlyArray<V3>, r: number, ramp: Ramp = CORD): void {
  for (let i = 0; i < pts.length; i++) put(part, part, { k: 'rod', a: pts[i], b: pts[(i + 1) % pts.length], ra: r, rb: r, ramp });
}
/** Wraps of cloth round a limb from `a` to `b`: the limb wrapped, and the edges of the turns as dark lines slanting round it. */
function wrapped(put: Put, part: string, a: V3, b: V3, ra: number, rb: number, turns: number, seed: number): void {
  put(part, part, { k: 'rod', a, b, ra, rb, ramp: WRAP, far: true });
  const ax = norm(sub(b, a), [0, 0, 1]);
  const e1 = norm(cross(ax, Math.abs(ax[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]));
  const e2 = norm(cross(ax, e1));
  for (let i = 0; i < turns; i++) {
    const k = (i + 0.5) / turns;
    const c = lerp3(a, b, k);
    const r = (ra + (rb - ra) * k) * 1.02;
    const ang = hash(i, seed, 41) * Math.PI;
    const p = add(c, mul(add(mul(e1, Math.cos(ang)), mul(e2, Math.sin(ang))), r));
    const q = add(add(c, mul(add(mul(e1, -Math.cos(ang)), mul(e2, -Math.sin(ang))), r)), mul(ax, 0.9));
    put(part, part, { k: 'thread', a: p, b: q, c: WRAP[1], lift: 0.4 });
  }
}

/**
 * A CLIMBING HOOK strapped over a fist: a strap round the palm, an iron shank out past the knuckles, curving down into a point (a
 * climber's pick). `fore` along the forearm to the hand; `up` off the back of the hand. Returns its point. `glint` lights its edge
 * and point with the enemy's fire (the warning).
 */
function hook(put: Put, part: string, hand: V3, fore: V3, up: V3, glint: number): V3 {
  const across = norm(cross(fore, up));
  const knuck = add(hand, mul(fore, 0.9));
  // (its strap: a band of leather round the palm, iron rivets showing on the back of the hand)
  put(part, `${part}Strap`, { k: 'ball', c: add(hand, mul(up, 0.2)), ax: [mul(fore, 1.25), mul(across, 1.2), mul(up, 0.95)], skin: (_u, tone) => LEATHER[Math.min(4, tone)] });
  // (the shank, along the back of the fist and out past the knuckles, then curving down into the point)
  const a = add(add(hand, mul(up, 1.0)), mul(fore, -0.6));
  const b = add(add(knuck, mul(up, 1.1)), mul(fore, 1.4));
  const c = add(add(b, mul(fore, 1.9)), mul(up, -0.5));
  const d = add(add(c, mul(fore, 0.9)), mul(up, -2.0));
  const tip = add(add(d, mul(fore, -0.3)), mul(up, -1.6));
  const edge = glint > 0.05 ? (glint > 0.6 ? FLAME : (['#1c1a3a', '#1c1a3a', '#5a3a78', '#c06aa0', '#ffb070'] as Ramp)) : IRON;
  put(part, part, { k: 'rod', a, b, ra: 0.75, rb: 0.7, ramp: IRON });
  put(part, part, { k: 'rod', a: b, b: c, ra: 0.7, rb: 0.6, ramp: IRON });
  put(part, part, { k: 'rod', a: c, b: d, ra: 0.6, rb: 0.42, ramp: edge });
  put(part, part, { k: 'rod', a: d, b: tip, ra: 0.42, rb: 0.12, ramp: edge });
  if (glint > 0.2) {
    put('glow', 'glow', { k: 'glow', p: d, c: FLAME[2], r: 4 + 4 * glint, a: 0.35 * glint });
    put('spark', 'spark', { k: 'mote', p: tip, c: glint > 0.7 ? FLAME[4] : FLAME[3], size: 1 });
  }
  return tip;
}

/** THE CULT'S RUNE, burning on its chest (`a` across, `b` up, in the figure's lengths from the rune's middle): a ring with a stroke down through it and two hooks, the cult's mark, not a letter. */
function runeAt(a: number, b: number): number {
  const r = Math.hypot(a, b * 1.1);
  if (Math.abs(r - 1.5) < 0.38) return 1;
  if (Math.abs(a) < 0.3 && b > -2.4 && b < 2.0) return 1;
  if (b > 0.4 && b < 0.9 && Math.abs(Math.abs(a) - 1.9) < 0.5) return 0.7;
  return 0;
}

// =============================================================================================
// THE CLIMBER AS SOLIDS

/**
 * What a move's name says of how it is held (its moves name their own: see the Mob below). `wall`: on a wall's face (its tails hang
 * down the wall, its feet against it); `four`: on all fours on a wall's top; `air`: in the air (its cloth streams up).
 */
type Hold = 'ground' | 'wall' | 'four' | 'air';
const HOLD_OF: Readonly<Record<string, Hold>> = {};

/** THE CLIMBER: its foot-wraps and wrapped shins, its breeches, its robe hitched up and bound, its tails, its sleeves, its wrapped forearms and its hooks, the blade at its hip, the cult's rune on its chest, its cowl. */
function climberBits(st: Stage, m: Moment): Bit[] {
  const { s, q } = m;
  const B = CB;
  const bits: Bit[] = [];
  const put: Put = (part, piece, shape) => {
    bits.push({ part, piece, shape });
  };
  const hold: Hold = (m.move && HOLD_OF[m.move]) || 'ground';
  const [cf, cl, cu] = s.chest;
  const lit = 1 - clamp01(q.out);
  const glare = lit * (1 + 0.9 * clamp01(m.glint));
  const ph = m.wind * Math.PI * 2;
  let lag = lagOf(m, 1.8, 3.4);
  // (in the air coming down, what hangs off it streams up; on a wall, its tails hang down the wall's face, away from it)
  if (hold === 'air') lag = add(lag, [0, 0, 3.2]);
  const f = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]);
  const l: V3 = [-f[1], f[0], 0];
  // (dying: `empty` 0 alive to 1 an empty robe: its hands and feet gone out of it, the robe fallen in on nothing)
  const empty = m.dying ? rampAt(m.t, DIES.empty0, DIES.empty1) : 0;
  const heap = m.dying ? rampAt(m.t, DIES.sink0, DIES.sink1) : 0;

  // --- ITS FEET, wrapped in rags, and its wrapped shins; its breeches to the knee ---
  if (empty < 0.98) {
    for (const side of ['L', 'R'] as const) {
      const heel = side === 'L' ? s.heelL : s.heelR;
      const toe = side === 'L' ? s.toeL : s.toeR;
      const ankle = side === 'L' ? s.ankleL : s.ankleR;
      const knee = side === 'L' ? s.kneeL : s.kneeR;
      const hip = side === 'L' ? s.hipL : s.hipR;
      put(`foot${side}`, `foot${side}`, { k: 'rod', a: add(heel, [0, 0, 0.9]), b: add(toe, [0, 0, 0.6]), ra: 1.15, rb: 0.8, ramp: RAGS, far: true });
      wrapped(put, `shin${side}`, add(ankle, [0, 0, 0.2]), knee, 0.95, 1.25, 4, side === 'L' ? 3 : 7);
      put(`thigh${side}`, `thigh${side}`, { k: 'rod', a: hip, b: knee, ra: 1.75, rb: 1.4, ramp: RAGS, far: true });
    }
  }

  // --- ITS ROBE, hitched up to the knee and bound with cords: from the neck over the chest, to a torn hem about the knees, higher in front ---
  const waistC = add(s.pelvis, mul(s.hips[2], B.waist * 0.6));
  const be = s.belly;
  const kneeMid = lerp3(s.kneeL, s.kneeR, 0.5);
  const spanF = Math.abs(dot(sub(s.kneeL, s.kneeR), f));
  const spanL = Math.abs(dot(sub(s.kneeL, s.kneeR), l));
  const down = norm(sub(kneeMid, s.pelvis), [0, 0, -1]);
  // (its hem: round the thighs above the knees, two thirds of the way down from the hips; dying, fallen to the floor round the heap)
  const hemDrop = Math.min(len(sub(kneeMid, s.pelvis)) * 0.72, 11);
  let hemC = add(add(s.pelvis, mul(down, hemDrop)), mul(lag, 0.9));
  const hemDeep0 = Math.max(B.pelvisDeep + 2.6, spanF / 2 + 2.2);
  const hemWide0 = Math.max(B.pelvisHalf + 3.0, spanL / 2 + 2.0);
  const heapC: V3 = [s.pelvis[0], s.pelvis[1], 0.8];
  if (heap > 0) hemC = lerp3(hemC, [heapC[0], heapC[1], 0.9], heap);
  const hemDeep = hemDeep0 + heap * 3.2;
  const hemWide = hemWide0 + heap * 3.6;
  const hemPts: V3[] = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const rear = Math.max(0, -Math.cos(a));
    const front = Math.max(0, Math.cos(a));
    const p = add(hemC, add(mul(f, Math.cos(a) * hemDeep), mul(l, Math.sin(a) * hemWide)));
    // (hitched higher in front, hanging lower behind; fluttering; dragged back by its going)
    const lift = (front * 1.6 - rear * 1.4) * (1 - heap) + Math.sin(ph * 2 + a * 3) * 0.35;
    hemPts.push(add(p, add([0, 0, lift], mul(lag, rear * 0.8))));
  }
  // (fallen in on nothing: each ring sunk toward the heap, the upper ones most, so that the robe lies in folds on the floor)
  const sink = (c: V3, k: number): V3 => (heap > 0 ? lerp3(c, [heapC[0] + (c[0] - s.pelvis[0]) * 0.5, heapC[1] + (c[1] - s.pelvis[1]) * 0.5, 0.9 + k * 3.2 * (1 - heap) + k * 2.2], heap) : c);
  const shrinkTop = 1 - 0.35 * heap;
  const rings: Ring[] = [
    { c: sink(add(s.neck, mul(cu, 0.8)), 1), u: mul(cf, 3.2 * shrinkTop), v: mul(cl, 3.9 * shrinkTop) },
    { c: sink(lerp3(s.ribs, s.neck, 0.7), 0.9), u: mul(cf, (B.ribDeep + 1.6) * shrinkTop), v: mul(cl, (B.shoulderHalf + 0.6) * shrinkTop) },
    { c: sink(s.ribs, 0.8), u: mul(cf, B.ribDeep + 1.5), v: mul(cl, B.ribHalf + 1.6) },
    { c: sink(waistC, 0.6), u: mul(be[0], B.waistDeep + 1.2), v: mul(be[1], B.waistHalf + 1.2) },
    { c: sink([s.pelvis[0], s.pelvis[1], s.pelvis[2] - 1.0], 0.4), u: mul(f, B.pelvisDeep + 2.0 + heap * 1.5), v: mul(l, B.pelvisHalf + 2.2 + heap * 1.8) },
    { c: hemC, u: mul(f, hemDeep), v: mul(l, hemWide), pts: hemPts },
  ];
  put('robe', 'robe', { k: 'cloth', rings, ramp: ROBE, look: { folds: [30, -30, 80, -80, 140, -140], lift: 0.05 }, torn: TORN });

  // --- its TAILS: two long tatters off the back of the robe, from the hips, hanging and streaming ---
  for (const sd of [1, -1]) {
    let at = add(add(add(s.pelvis, mul(f, -(B.pelvisDeep + 1.4))), mul(l, sd * 2.2)), [0, 0, -1.5]);
    if (heap > 0) at = lerp3(at, add(heapC, add(mul(f, -4), mul(l, sd * 2.5))), heap);
    const R0 = [1.3, 1.05, 0.8, 0.55, 0.28];
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) / 4;
      const sway = Math.sin(ph * 2 + i * 1.1 + sd) * 0.6 * k;
      let step: V3 = add(add(mul(f, -0.8), [0, 0, -2.5 + i * 0.15]), add(mul(l, sway + sd * 0.25), mul(lag, 0.45)));
      if (heap > 0) step = lerp3(step, add(mul(f, -2.4), mul(l, sd * 0.8)), heap);
      if (hold === 'wall') step = add(mul(f, -1.0), [0, 0, -2.6]);
      const next = add(at, step);
      put('tails', 'tails', { k: 'rod', a: at, b: next, ra: R0[i], rb: R0[i + 1], ramp: ROBE });
      at = next;
    }
  }

  // --- the CORDS: a rope belt round its waist, its ends hanging; cords from the belt round its thighs that hold the hem up ---
  if (heap < 0.98) {
    const beltPts = ringPts(waistC, mul(be[0], B.waistDeep + 1.45), mul(be[1], B.waistHalf + 1.45), 12);
    cordRound(put, 'belt', beltPts, 0.55);
    const knot = add(waistC, add(mul(be[0], B.waistDeep + 1.6), mul(be[1], -1.2)));
    put('belt', 'belt', { k: 'rod', a: knot, b: add(add(knot, [0, 0, -4.2]), mul(lag, 0.5)), ra: 0.45, rb: 0.4, ramp: CORD });
    put('belt', 'belt', { k: 'rod', a: knot, b: add(add(add(knot, mul(be[1], -1.0)), [0, 0, -3.2]), mul(lag, 0.6)), ra: 0.45, rb: 0.4, ramp: CORD });
    // (the hitching cords: from the belt at each side down to the hem's front, where they gather it up)
    for (const sd of [1, -1]) {
      const from = add(waistC, mul(be[1], sd * (B.waistHalf + 1.4)));
      const to = add(hemC, add(mul(f, hemDeep * 0.55), mul(l, sd * hemWide * 0.7)));
      put('belt', 'belt', { k: 'rod', a: from, b: add(to, [0, 0, 1.7]), ra: 0.4, rb: 0.4, ramp: CORD });
    }
  }

  // --- THE CULT'S RUNE on its chest, burning ---
  if (heap < 0.6) {
    const rc = add(add(lerp3(s.ribs, s.neck, 0.35), mul(cf, B.ribDeep + 1.55)), mul(cu, -0.4));
    const burn = lit * (1 - heap) * (0.75 + 0.25 * Math.sin(ph * 4)) * (1 + 0.4 * clamp01(m.glint));
    put('rune', 'rune', {
      k: 'panel',
      c: rc,
      u: mul(cl, 2.6),
      v: mul(cu, 2.6),
      skin: (a, b, front, tone) => {
        if (!front) return null;
        const v = runeAt(a * 1.0, b * 1.0);
        if (v <= 0) return null;
        if (burn < 0.05) return ROBE[Math.max(0, tone - 1)];
        return v > 0.8 && burn > 0.6 ? FLAME[3] : burn > 0.3 ? FLAME[2] : FLAME[1];
      },
    });
    if (burn > 0.1) put('glow', 'glow', { k: 'glow', p: add(rc, mul(cf, 1)), c: SOCKET, r: 5, a: 0.3 * burn });
  }

  // --- the HOOKED BLADE in its sheath at its right hip ---
  if (heap < 0.9) {
    const top = add(add(s.pelvis, mul(l, -(B.pelvisHalf + 1.6))), add(mul(f, 0.6), [0, 0, 1.2]));
    const bot = add(add(top, mul(f, -3.8)), [0, 0, -4.4]);
    put('blade', 'blade', { k: 'rod', a: top, b: bot, ra: 0.85, rb: 0.6, ramp: LEATHER });
    put('blade', 'blade', { k: 'rod', a: top, b: add(add(top, mul(f, 1.2)), [0, 0, 2.4]), ra: 0.55, rb: 0.55, ramp: CORD });
    put('blade', 'blade', { k: 'rod', a: bot, b: add(add(bot, mul(f, 1.5)), [0, 0, -0.6]), ra: 0.55, rb: 0.2, ramp: IRON });
  }

  // --- ITS SLEEVES, torn at the elbow; its forearms wrapped; its fists and their hooks ---
  for (const side of ['L', 'R'] as const) {
    const sh = side === 'L' ? s.shoulderL : s.shoulderR;
    const el = side === 'L' ? s.elbowL : s.elbowR;
    const hand = side === 'L' ? s.handL : s.handR;
    const fore = norm(sub(hand, el), [0, 0, -1]);
    const upper = norm(sub(el, sh), [0, 0, -1]);
    if (heap < 0.98) {
      // (the sleeve: from the shoulder, wide and torn past the elbow, hanging under the arm)
      const e1 = norm(sub([0, 0, 1], mul(upper, dot([0, 0, 1], upper))), cu);
      const e2 = norm(cross(upper, e1));
      const mouth = add(el, mul(fore, 1.2));
      const fe1 = norm(sub([0, 0, 1], mul(fore, dot([0, 0, 1], fore))), cu);
      const fe2 = norm(cross(fore, fe1));
      const mouthPts: V3[] = [];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const under = Math.max(0, -Math.cos(a));
        const torn = SLEEVE_TORN[i] * 0.45;
        mouthPts.push(add(add(mouth, add(mul(fe1, Math.cos(a) * 2.4), mul(fe2, Math.sin(a) * 2.4))), add([0, 0, -under * 1.6 + torn * 0.3], mul(lag, under * 0.4))));
      }
      const top = heap > 0 ? lerp3(sh, heapC, heap) : sh;
      put(`sleeve${side}`, `sleeve${side}`, { k: 'cloth', rings: [{ c: top, u: mul(e1, 2.3), v: mul(e2, 2.3) }, { c: el, u: mul(e1, 2.2), v: mul(e2, 2.2) }, { c: mouth, u: mul(fe1, 2.4), v: mul(fe2, 2.4), pts: mouthPts }], ramp: ROBE, look: { folds: [90, -90], lift: 0.08 }, torn: SLEEVE_TORN });
    }
    if (empty < 0.98) {
      const wrist = add(hand, mul(fore, -0.8));
      wrapped(put, `arm${side}`, add(el, mul(fore, 0.6)), wrist, 1.05, 0.85, 4, side === 'L' ? 11 : 13);
      // (the back of the hand: up off the forearm, toward the sky when the arm hangs; its knuckles to the front)
      const e1 = norm(sub(cu, mul(fore, dot(cu, fore))), [0, 0, 1]);
      const backOf = side === 'L' ? norm(add(e1, mul(cross(fore, e1), -0.35))) : norm(add(e1, mul(cross(fore, e1), 0.35)));
      put(`hand${side}`, `hand${side}`, { k: 'ball', c: hand, ax: [mul(fore, 1.25), mul(norm(cross(fore, backOf)), 1.05), mul(backOf, 0.85)], skin: SKIN, far: true });
      hook(put, `hook${side}`, hand, fore, backOf, lit * m.glint);
    }
  }

  // (what its landing throws up is its own film, with no edge: landingDust, below)

  // --- its cowl ---
  // (dying, the cowl rides down with the robe's neck as it sinks, and topples onto the heap at the last)
  const drop = heap > 0 ? { at: add(rings[0].c, [0, 0, 1.2 + 1.4 * (1 - heap)]), k: Math.max(heap, rampAt(m.t, DIES.cowl0, DIES.cowl1)) } : undefined;
  cowl(st, s, put, glare * (1 - empty), lag, ph, drop);
  return bits;
}

// =============================================================================================
// ITS MOVES

/** ITS DEATH: when its hands and feet go out of the robe, when the robe sinks, when the cowl drops onto the heap. */
export const DIES = { long: 1.4, empty0: 0.18, empty1: 0.46, sink0: 0.12, sink1: 0.85, cowl0: 0.35, cowl1: 0.95 } as const;

/** Its stand: crouched, swaying a little, its head twitching from side to side as it looks for you; a loop of 2.4 s. */
export const STAND_LONG = 2.4;
function climbStand(): Motion {
  const R = CLIMB_REST;
  const keys: Key3[] = [];
  const N = 24;
  // (its looks: the head jerked to a new place and held there, quick as a bird's)
  const looks = [0, 0, 22, 22, 22, -8, -8, -26, -26, -26, -26, 4, 4, 4, 18, 18, -14, -14, -14, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * STAND_LONG;
    const a = (t / STAND_LONG) * Math.PI * 2;
    keys.push({
      at: t,
      ease: 'lin',
      pose: {
        pz: R.pz + 0.7 * Math.sin(2 * a),
        py: 0.8 * Math.sin(a),
        roll: 2.2 * Math.sin(a),
        bend: R.bend + 1.4 * Math.sin(2 * a + 0.6),
        faceTurn: looks[i],
        faceTilt: 6 * Math.sin(a * 3),
        faceUp: R.faceUp + 3 * Math.sin(2 * a + 1.2),
        lhz: R.lhz + 0.9 * Math.sin(2 * a + 0.4),
        rhz: R.rhz + 0.9 * Math.sin(2 * a + 1.4),
      },
    });
  }
  return { loop: 0, keys };
}

/** A foot (or a hand on all fours) of a run of `n` frames, `k` frames into its round: down for `duty` of the round, carried back under the figure as it goes on; then lifted and swung through. Forward, lift, how its sole is tipped. */
function runFoot(k: number, n: number, travel: number, lift: number, duty = 0.38): [number, number, number] {
  const u = fr(k / n);
  if (u < duty) {
    const v = u / duty;
    return [travel * (0.5 - v), 0, 0];
  }
  const v = (u - duty) / (1 - duty);
  const g = v * v * (3 - 2 * v);
  return [-travel * 0.5 + travel * g, lift * Math.sin(Math.PI * v), 30 * Math.sin(Math.PI * v) * (1 - v) - 10 * Math.sin(Math.PI * v) * v];
}

// --- ITS RUN ---
/** Its run: quick and low, hunched over its hooks, eight frames at fourteen a second, painted for CLIMB_PACE tiles a second; each foot down where it came down until it lifts. */
export const CLIMB_PACE = 2.8;
const RUN = { frames: 8, fps: 14 } as const;
function climbRun(): Motion {
  const R = CLIMB_REST;
  const n = RUN.frames;
  const travel = ((CLIMB_PACE * TILE3) / RUN.fps) * n * 0.38;
  const keys: Key3[] = [];
  for (let i = 0; i <= n; i++) {
    const j = i % n;
    const a = (j / n) * Math.PI * 2;
    const [rx, rz, rp] = runFoot(j, n, travel, 5.5);
    const [lx, lz, lp] = runFoot((j + n / 2) % n, n, travel, 5.5);
    keys.push({
      at: i / RUN.fps,
      ease: 'lin',
      pose: {
        pz: -6.5 + 1.4 * Math.abs(Math.sin(a)), py: 0.6 * Math.sin(a), roll: 3 * Math.sin(a), yaw: 6 * Math.cos(a),
        pitch: 34, bend: 14, hunch: 18, faceUp: 30, faceTilt: 3 * Math.sin(a),
        rfx: rx, rfz: rz, rfp: rp, rfy: -2.6, rft: -6,
        lfx: lx, lfz: lz, lfp: lp, lfy: 2.6, lft: 6,
        lk: 10, rk: -10,
        // (its hooks pumping low before it, against its legs)
        lhIn: 1, lhx: 7 - 4 * Math.cos(a), lhy: 4.0, lhz: -12 + 2 * Math.sin(a), le: -30,
        rhIn: 1, rhx: 7 + 4 * Math.cos(a), rhy: -4.0, rhz: -12 - 2 * Math.sin(a), re: 30,
      },
    });
  }
  return { keys, loop: 0 };
}

// --- THE HOOK LUNGE ---
/** THE HOOK LUNGE: how long, when the hooks land, when it warns. */
export const LUNGE = { long: 1.2, hit: 0.66, warn: 0.36 } as const;
/**
 * It draws back and down on its haunches, both hooks up behind its head, their points glinting (THE WARNING, held trembling a
 * moment); then springs into a long low lunge, its front foot thrown far forward, both hooks raked down through what is before it
 * (at LUNGE.hit), follows through low, and comes back to its crouch.
 */
function climbLunge(): Motion {
  const R = CLIMB_REST;
  const H = LUNGE.hit;
  const up: Partial<Bones> = { lhIn: 1, lhx: -1.5, lhy: 5.5, lhz: 7.5, le: -70, rhIn: 1, rhx: -1, rhy: -5.5, rhz: 8, re: 70 };
  const coil: Partial<Bones> = { px: -3.5, pz: -10.5, pitch: 14, bend: 2, hunch: 8, faceUp: 10, lfx: 4.2, rfx: -3.6, ...up };
  return {
    hit: H,
    keys: [
      { at: 0, pose: {} },
      { at: 0.24, pose: { ...coil }, ease: 'io' },
      { at: 0.3, pose: { ...coil, pz: -11.2, lhz: 8.3, rhz: 8.8 }, ease: 'io' },
      { at: 0.36, pose: { ...coil, pz: -10.8, lhz: 7.8, rhz: 8.4, faceTilt: 4 }, ease: 'io' },
      { at: 0.43, pose: { ...coil, pz: -11.1, lhz: 8.2, rhz: 8.6, faceTilt: -3 }, ease: 'io' },
      { at: 0.5, pose: { ...coil, pz: -11.4, px: -4.2 }, ease: 'io' },
      // (the spring: out over its front foot, the hooks coming over its head)
      { at: 0.58, pose: { px: 7, pz: -6.5, pitch: 30, bend: 10, hunch: 10, faceUp: 18, lfx: 11, lfz: 1.5, rfx: -6, lhIn: 1, lhx: 9, lhy: 4.5, lhz: 2, le: -40, rhIn: 1, rhx: 10, rhy: -4.5, rhz: 3, re: 40 }, ease: 'in' },
      { at: H, pose: { px: 12, pz: -10, pitch: 44, bend: 18, hunch: 14, faceUp: 26, lfx: 15, lfz: 0, rfx: -6, rfp: 30, lhIn: 1, lhx: 15, lhy: 3.6, lhz: -12, le: -20, rhIn: 1, rhx: 16, rhy: -3.6, rhz: -11, re: 20 }, ease: 'out' },
      { at: H + 0.1, pose: { px: 13, pz: -11.5, pitch: 50, bend: 22, hunch: 14, faceUp: 30, lfx: 15, rfx: -6, rfp: 30, lhIn: 1, lhx: 9, lhy: 4, lhz: -17, le: -20, rhIn: 1, rhx: 10, rhy: -4, rhz: -16, re: 20 }, ease: 'out' },
      { at: H + 0.24, pose: { px: 10, pz: -10, pitch: 40, bend: 16, faceUp: 26, lfx: 14, rfx: -5, lhIn: 1, lhx: 10, lhy: 4.2, lhz: -14, rhIn: 1, rhx: 11, rhy: -4, rhz: -13 }, ease: 'io' },
      { at: LUNGE.long, pose: {}, ease: 'io' },
    ],
  };
}
/** Its hooks' points glinting as they go up (the warning), brightest held, gone after the blow. */
function lungeGlint(t: number): number {
  if (t < 0.12 || t > LUNGE.hit + 0.1) return 0;
  return t < 0.3 ? (t - 0.12) / 0.18 : t <= LUNGE.hit ? 1 : 1 - (t - LUNGE.hit) / 0.1;
}

// --- STRUCK ---
function climbReel(): Motion {
  const R = CLIMB_REST;
  return {
    keys: [
      { at: 0, pose: {} },
      { at: 0.06, pose: { px: -3.5, pz: R.pz + 1.5, pitch: 4, bend: -6, hunch: 4, faceUp: R.faceUp + 22, lhIn: 1, lhx: 3, lhy: 7, lhz: -4, le: -60, rhIn: 1, rhx: 4, rhy: -7, rhz: -3, re: 60 }, ease: 'out' },
      { at: 0.16, pose: { px: -1.5, pitch: 14, bend: 4, faceUp: R.faceUp + 8 }, ease: 'io' },
      { at: 0.3, pose: {}, ease: 'io' },
    ],
  };
}

// --- ITS DEATH: THE ROBE CRUMPLES EMPTY ---
function climbDying(): Motion {
  const R = CLIMB_REST;
  const sunk: Partial<Bones> = { px: 1, pz: -21, pitch: 30, bend: 20, hunch: 20, faceUp: -10, lk: 40, rk: -40, lfx: 5, rfx: -4, lfy: 5.5, rfy: -5.5, lhIn: 2, lhx: 6, lhy: 5, lhz: 1, rhIn: 2, rhx: 6, rhy: -5, rhz: 1 };
  return {
    keys: [
      { at: 0, pose: {} },
      { at: 0.07, pose: { px: -2.5, pz: R.pz + 1.6, pitch: 6, bend: -8, faceUp: R.faceUp + 24, lhIn: 1, lhx: 3, lhy: 7, lhz: -2, le: -70, rhIn: 1, rhx: 3, rhy: -7, rhz: -1, re: 70, out: 0.1 }, ease: 'out' },
      { at: 0.22, pose: { px: -1, pz: R.pz - 2, pitch: 16, bend: 4, faceUp: R.faceUp + 10, out: 0.4 }, ease: 'io' },
      { at: 0.7, pose: { ...sunk, pz: -18, out: 0.9 }, ease: 'in' },
      { at: 0.85, pose: { ...sunk, out: 1 }, ease: 'out' },
      { at: DIES.long, pose: { ...sunk, out: 1 }, ease: 'io' },
    ],
  };
}

// --- ON A WALL'S FACE: THE CLIMB ---
/**
 * ITS CLIMB: facing a wall's face, going up it hand over hand. Each hook bites in high and holds while the body rises past it, then
 * lets go and reaches up again; the foot on the other side pushes the same way. A loop of CLIMB_LOOP s; the body rises
 * CLIMB_RISE picture pixels a second up the face (the game slides it up by as much, so that a hook that holds stays put on the wall).
 */
export const CLIMB_LOOP = 0.9;
const CLIMB_REACH = 10;
export const CLIMB_RISE = (2 * CLIMB_REACH) / CLIMB_LOOP;
const WALL_AT = 6.5;
function climbUp(): Motion {
  const N = 18;
  const keys: Key3[] = [];
  // (a hand or a foot of the climb `u` of the way round: down the wall as it holds (the first half), up past where it was as it reaches)
  const limb = (u: number, top: number, bottom: number): [number, number] => {
    const v = fr(u);
    if (v < 0.5) return [top + (bottom - top) * (v / 0.5), 0];
    const w = (v - 0.5) / 0.5;
    const g = w * w * (3 - 2 * w);
    return [bottom + (top - bottom) * g, Math.sin(Math.PI * w)];
  };
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const a = u * Math.PI * 2;
    const [lz, lOut] = limb(u, 9, -1);
    const [rz, rOut] = limb(u + 0.5, 9, -1);
    const [lfz, lfOut] = limb(u + 0.5, 9, -1);
    const [rfz, rfOut] = limb(u, 9, -1);
    keys.push({
      at: u * CLIMB_LOOP,
      ease: 'lin',
      pose: {
        px: 1.2, pz: -1.5 + 0.8 * Math.sin(a * 2), py: 0.8 * Math.sin(a), roll: 4 * Math.sin(a), yaw: 3 * Math.sin(a),
        pitch: -4, bend: 4, hunch: 6, faceUp: 18, faceTurn: 8 * Math.sin(a), faceTilt: 0,
        lhIn: 1, lhx: WALL_AT - 1.8 * lOut, lhy: 4.5, lhz: lz, le: -70,
        rhIn: 1, rhx: WALL_AT - 1.8 * rOut, rhy: -4.5, rhz: rz, re: 70,
        // (its feet against the face: toes in, heels out, pushing up)
        lfx: WALL_AT - 1.0 - 2.2 * lfOut, lfy: 3.8, lfz: Math.max(0, lfz), lfp: 30, lft: 10,
        rfx: WALL_AT - 1.0 - 2.2 * rfOut, rfy: -3.8, rfz: Math.max(0, rfz), rfp: 30, rft: -10,
        lk: 30, rk: -30, lkUp: 30, rkUp: 30,
      },
    });
  }
  return { keys, loop: 0 };
}

// --- ON A WALL'S TOP: PERCHED, AND SKITTERING ---
/** ON ALL FOURS: its body low and level over its hands, planted before it, and its feet. */
const FOURS: Partial<Bones> = {
  pz: -11, px: -1, pitch: 58, bend: 18, hunch: 14, faceUp: -18,
  lhIn: 2, lhx: 10.5, lhy: 4.0, lhz: 0.6, le: -40,
  rhIn: 2, rhx: 11, rhy: -4.0, rhz: 0.6, re: 40,
  lfx: -1.5, lfy: 4.2, lft: 16, rfx: -2.5, rfy: -4.2, rft: -16, lk: 34, rk: -34,
};
/** PERCHED on a wall's top, on all fours at its edge, looking down into the courtyard for you, its head twitching; a loop of 2 s. */
export const PERCH_LONG = 2.0;
function climbPerch(): Motion {
  const keys: Key3[] = [];
  const N = 20;
  const looks = [0, 0, 24, 24, 24, 24, -6, -6, -30, -30, -30, -30, 10, 10, 10, 30, 30, -18, -18, 0, 0];
  const downs = [-18, -18, -26, -26, -26, -14, -14, -22, -22, -30, -30, -30, -20, -20, -20, -12, -12, -24, -24, -18, -18];
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * PERCH_LONG;
    const a = (t / PERCH_LONG) * Math.PI * 2;
    keys.push({
      at: t,
      ease: 'lin',
      pose: { ...FOURS, pz: FOURS.pz! + 0.6 * Math.sin(2 * a), py: 0.6 * Math.sin(a), roll: 2 * Math.sin(a), faceTurn: looks[i], faceUp: downs[i], faceTilt: 8 * Math.sin(a * 2) },
    });
  }
  return { loop: 0, keys };
}
/** SKITTERING along a wall's top on all fours, quick and low: eight frames at sixteen a second, painted for SKITTER_PACE tiles a second, its hands and feet each down where they came down. */
export const SKITTER_PACE = 2.4;
const SKIT = { frames: 8, fps: 16 } as const;
function climbSkitter(): Motion {
  const n = SKIT.frames;
  const travel = ((SKITTER_PACE * TILE3) / SKIT.fps) * n * 0.45;
  const keys: Key3[] = [];
  for (let i = 0; i <= n; i++) {
    const j = i % n;
    const a = (j / n) * Math.PI * 2;
    // (a trot: the left hand with the right foot, then the right hand with the left foot)
    const [lh, lhz] = runFoot(j, n, travel, 3.2, 0.45);
    const [rf, rfz, rfp] = runFoot(j, n, travel, 3.6, 0.45);
    const [rh, rhz] = runFoot((j + n / 2) % n, n, travel, 3.2, 0.45);
    const [lf, lfz, lfp] = runFoot((j + n / 2) % n, n, travel, 3.6, 0.45);
    keys.push({
      at: j === 0 && i > 0 ? n / SKIT.fps : i / SKIT.fps,
      ease: 'lin',
      pose: {
        ...FOURS,
        pz: FOURS.pz! + 0.9 * Math.abs(Math.sin(a)), roll: 4 * Math.sin(a), yaw: 5 * Math.cos(a), faceUp: -6, faceTurn: 0,
        lhx: FOURS.lhx! + lh, lhz: 0.6 + lhz, rhx: FOURS.rhx! + rh, rhz: 0.6 + rhz,
        lfx: FOURS.lfx! + lf, lfz, lfp, rfx: FOURS.rfx! + rf, rfz, rfp,
      },
    });
  }
  return { keys, loop: 0 };
}

// --- THE DROP: THE LEAP, THE FALL, THE LANDING ---
/** THE LEAP: how long; when its feet leave the wall (the game sends it on its way down from then). */
export const LEAP = { long: 0.62, leave: 0.4 } as const;
/** IN THE AIR, coming down: knees drawn up, hooks out before it, its cloth streaming up. */
const AIR: Partial<Bones> = {
  px: 1, pz: 1.5, pitch: 22, bend: 10, hunch: 10, faceUp: 4,
  lfx: 5.5, lfy: 3.8, lfz: 12, lfp: 20, rfx: 2, rfy: -3.8, rfz: 9.5, rfp: 35, lk: 22, rk: -22, lkUp: 45, rkUp: 40,
  lhIn: 1, lhx: 8, lhy: 7.5, lhz: -3, le: -60, rhIn: 1, rhx: 9, rhy: -7.5, rhz: -1.5, re: 60,
};
/** From its perch: it coils down low on its haunches, its head up (the warning: you see it is about to come), then springs up and out off the edge, its arms flung wide, into the air. */
function climbLeap(): Motion {
  const coil: Partial<Bones> = { ...FOURS, pz: -14.5, px: -3, pitch: 50, faceUp: -4, lhx: 9.5, rhx: 10, lk: 40, rk: -40 };
  return {
    keys: [
      { at: 0, pose: { ...FOURS } },
      { at: 0.22, pose: { ...coil }, ease: 'io' },
      { at: 0.3, pose: { ...coil, pz: -15.2, faceTilt: 4 }, ease: 'io' },
      { at: LEAP.leave - 0.03, pose: { ...coil, pz: -14, px: 0 }, ease: 'in' },
      { at: LEAP.leave + 0.04, pose: { px: 6, pz: 5, pitch: 10, bend: 0, hunch: 4, faceUp: 6, lfx: -4, lfz: 2.5, lfp: 50, rfx: -6, rfz: 2, rfp: 55, lk: 6, rk: -6, lhIn: 1, lhx: 3, lhy: 10, lhz: 3, le: -80, rhIn: 1, rhx: 4, rhy: -10, rhz: 4, re: 80 }, ease: 'out' },
      { at: LEAP.long, pose: { ...AIR }, ease: 'io' },
    ],
  };
}
/** FALLING: held in the air as the game brings it down, its robe and tails streaming up, a little flutter; a loop of 0.4 s. */
function climbFall(): Motion {
  const keys: Key3[] = [];
  const N = 8;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    keys.push({ at: (i / N) * 0.4, ease: 'lin', pose: { ...AIR, pz: AIR.pz! + 0.4 * Math.sin(a), lhz: AIR.lhz! + 0.8 * Math.sin(a), rhz: AIR.rhz! + 0.8 * Math.sin(a + 1), faceTilt: 3 * Math.sin(a) } });
  }
  return { keys, loop: 0 };
}
/** THE HARD LANDING: how long; when it strikes the ground (the dust bursts out). */
export const LANDING = { long: 0.75, hit: 0.06 } as const;
/** Down onto its feet and its left fist, slammed into the ground, its right hook flung up behind; held a beat; then up into its crouch. */
function climbLand(): Motion {
  const R = CLIMB_REST;
  const slam: Partial<Bones> = { px: 2, pz: -14.5, pitch: 46, bend: 20, hunch: 16, faceUp: 30, lfx: 4.5, rfx: -3.5, lfy: 5.5, rfy: -5.5, lk: 40, rk: -40, lhIn: 2, lhx: 11, lhy: 3.5, lhz: 0.8, le: -40, rhIn: 1, rhx: -2, rhy: -8.5, rhz: 2, re: 75 };
  return {
    hit: LANDING.hit,
    keys: [
      { at: 0, pose: { ...AIR, lfz: 2, rfz: 2, pz: 2 } },
      { at: LANDING.hit, pose: { ...slam, pz: -12 }, ease: 'in' },
      { at: LANDING.hit + 0.06, pose: { ...slam }, ease: 'out' },
      { at: 0.3, pose: { ...slam, pz: -13.8 }, ease: 'io' },
      { at: 0.52, pose: { px: 0.5, pz: R.pz - 1.5, pitch: 30, bend: 14, faceUp: R.faceUp + 4 }, ease: 'io' },
      { at: LANDING.long, pose: {}, ease: 'io' },
    ],
  };
}

// --- THE DUST OF ITS LANDING, a film of its own ---
/**
 * THE DUST ITS LANDING THROWS UP, a film of its own (no edge: it is the floor's, not the climber's): puffs bursting out over the
 * floor from where it came down, rising a little and thinning as they go. `frame` 0 to LAND_DUST.frames - 1, at LAND_DUST.fps a
 * second from the moment it strikes the ground (LANDING.hit); its middle on the canvas's floor point (CLIMB_CANVAS).
 */
export const LAND_DUST = { frames: 14, fps: 24 } as const;
const DUST: Ramp = ['#4a4858', '#6a6878', '#8e8c9c', '#b0aebc', '#d0cfd8'];
export function landingDust(frame: number): { px: import('../engine/px').Px } {
  const st = stage('front', CLIMB_CANVAS.ax, CLIMB_CANVAS.ay, CLIMB_CANVAS);
  const k = clamp01(frame / (LAND_DUST.frames - 1));
  const bits: Bit[] = [];
  const put: Put = (part, piece, shape) => bits.push({ part, piece, shape });
  const N = 22;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 + hash(i, 3, 51) * 0.25;
    const sp = 0.7 + 0.6 * hash(i, 4, 51);
    const r = 4 + 22 * sp * (1 - (1 - k) * (1 - k));
    const z = 0.6 + 6 * k * (1 - k) * (0.4 + hash(i, 5, 51)) + 3 * k * hash(i, 7, 51);
    // (each puff swells as it goes, and thins away toward the end)
    if (hash(i, 6, 51) < k * k * 1.1) continue;
    const sz = k < 0.25 ? 3 : k < 0.6 ? 2 : 1;
    const tone = k < 0.2 ? 4 : k < 0.45 ? 3 : k < 0.75 ? 2 : 1;
    put('dust', 'dust', { k: 'mote', p: [Math.cos(a) * r, Math.sin(a) * r * 0.95, z], c: DUST[tone - (i % 3 === 0 ? 1 : 0)], size: sz });
  }
  // (grit kicked up high and falling back)
  for (let i = 0; i < 7; i++) {
    const a = hash(i, 9, 52) * Math.PI * 2;
    const r = 3 + 12 * k * (0.5 + hash(i, 10, 52));
    const z = Math.max(0, 14 * (0.5 + hash(i, 11, 52)) * k * (1 - k) * 4 - 2);
    if (k > 0.85) continue;
    put('dust', 'grit', { k: 'mote', p: [Math.cos(a) * r, Math.sin(a) * r, z], c: DUST[2], size: 1 });
  }
  paintBits(st, bits, [0, 0, 0]);
  return { px: st.whole(null) };
}

const CLIMB_MOVE: MobMove = { name: 'The climber climbs a wall', motion: climbUp(), rest: CLIMB_REST, period: CLIMB_LOOP };
const PERCH_MOVE: MobMove = { name: 'The climber is perched', motion: climbPerch(), rest: CLIMB_REST };
const SKITTER_MOVE: MobMove = { name: 'The climber skitters', motion: climbSkitter(), rest: CLIMB_REST, period: SKIT.frames / SKIT.fps, ground: SKITTER_PACE * TILE3 };
const LEAP_MOVE: MobMove = { name: 'The climber leaps', motion: climbLeap(), rest: CLIMB_REST };
const FALL_MOVE: MobMove = { name: 'The climber falls', motion: climbFall(), rest: CLIMB_REST, period: 0.4 };
const LAND_MOVE: MobMove = { name: 'The climber lands', motion: climbLand(), rest: CLIMB_REST };
HOLD_OF[CLIMB_MOVE.name] = 'wall';
HOLD_OF[PERCH_MOVE.name] = 'four';
HOLD_OF[SKITTER_MOVE.name] = 'four';
HOLD_OF[FALL_MOVE.name] = 'air';
/** Its frames of each of its other moves: how many, at how many a second (the loops). */
export const MORE_LOOPS = { climb: { frames: 18, fps: 20 }, perch: { frames: 20, fps: 10 }, skitter: { frames: SKIT.frames, fps: SKIT.fps }, fall: { frames: 8, fps: 20 } } as const;

export const CLIMBER: Mob = {
  id: 'climber',
  name: 'The Wall Climber',
  size: 'small: a little shorter than the knight',
  build: CB,
  stand: { name: 'The climber crouches', motion: climbStand(), rest: CLIMB_REST },
  attack: { name: 'The climber lunges', motion: climbLunge(), rest: CLIMB_REST, glint: lungeGlint, trail: (sk) => [sk.handL, sk.handR], trailSpan: 2.2 },
  idleFrames: 24,
  idleFps: 10,
  walk: { name: 'The climber runs', motion: climbRun(), rest: CLIMB_REST, period: RUN.frames / RUN.fps, ground: CLIMB_PACE * TILE3 },
  walkFrames: RUN.frames,
  walkFps: RUN.fps,
  pace: CLIMB_PACE,
  reel: { name: 'The climber is struck', motion: climbReel(), rest: CLIMB_REST },
  reelTime: 0.3,
  hit: LUNGE.hit,
  warn: LUNGE.warn,
  dieTime: DIES.long,
  dying: { name: 'The climber crumples', motion: climbDying(), rest: CLIMB_REST },
  aura: { x: CLIMB_CANVAS.ax, y: CLIMB_CANVAS.ay - 22, r: 38, color: '#ff3a78', a: 0.12 } as Light,
  shadow: 11,
  canvas: CLIMB_CANVAS,
  trueBack: true,
  more: { climb: CLIMB_MOVE, perch: PERCH_MOVE, skitter: SKITTER_MOVE, leap: LEAP_MOVE, fall: FALL_MOVE, land: LAND_MOVE },
  bits: (st, m) => climberBits(st, m),
};

void TILE3;
void sphere;
void fr;
void HOLD_OF;
export type { MobMove };

/** THE MOMENTS THE GAME NEEDS of its moves (seconds, unless said), kept with its baked pictures (tools/godot_bake_wall_cultist.ts). */
export const CLIMBER_TIMES = {
  /** The hook lunge: when the hooks land, from when it warns. */
  hit: LUNGE.hit,
  warn: LUNGE.warn,
  /** The leap: when its feet leave the wall's top (the game sends it on its way down from then), and how long the leap is. */
  leave: LEAP.leave,
  leap: LEAP.long,
  /** The landing: when it strikes the ground (its dust from then: assets/climber/dust.*), and how long it is, up into its crouch. */
  land: LANDING.hit,
  land_long: LANDING.long,
  /** The climb: how fast it goes up a wall's face (picture pixels a second: the game slides it up by as much), its loop. */
  rise: CLIMB_RISE,
  climb_loop: CLIMB_LOOP,
  /** Its paces (tiles a second) its run and its skitter are painted for. */
  pace: CLIMB_PACE,
  skitter: SKITTER_PACE,
  /** How long its death is. */
  die: DIES.long,
} as const;
