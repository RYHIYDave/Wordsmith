// THE CRIER'S ENTRANCE: THE SHOUT YOU CANNOT HEAR (docs/audit/2026-12-20/boss-intros/HOW_TO_DRAW.md). Nothing of the game imports this
// file: his entrance's pictures are painted from it alone (tools/bake_crier_entrance.ts), and his fight's Mob (art/crier_action.ts) is as
// it was, his handbell at his belt.
//
// THE SCENE: he marches out into his square and halts, heels together; lifts his great trumpet to his lips in both hands and breathes in,
// and in, his chest, his coat and he himself growing, up onto his toes; and shouts, his whole body thrown behind it, purple in the face, and there is no sound.
//
// ONE FRAME FOR ALL OF IT: x toward the hero, y to his left, z up. He is painted from one side alone, SCENE_VIEW: facing left on the screen
// and a little toward the eye, so that the trumpet, the breath and the throw of his body are all seen broad.
//
// HIS PLACE IS WHERE HE HALTS: the game carries him to it on his march (MARCHED tiles, PACE), and there he stays to the end, which is his
// fight's own stand as the game has it seen from there.

import { along1 } from './along_keys';
import { between, footOn, footwork, leaning, plantOf } from './bosses3';
import type { Plant } from './bosses3';
import { CR_BASE, CR_BODY, CR_K, D, TRUMPET_HOLD, waistOf } from './crier';
import type { P } from './crier';
import { crierActionMob } from './crier_action';
import { CR_HALT, CR_PACE, CR_SET_OFF, CR_WALK_FPS, CR_WALK_FRAMES } from './crier_moves';
import { momentOf, sphere } from './new_mobs3';
import type { Bit, Mob, MobCanvas, MobMove, Moment } from './new_mobs3';
import { add, cross, dot, elbowFor, heading, lerp3, mul, norm, solve, sub } from './skeleton';
import type { Bones, Key3, Posed, Skeleton, V3 } from './skeleton';
import { stage } from './skin';
import type { Ring, Skin, Stage } from './skin';
import { turnedStage } from './warrior_up';

const B = CR_BODY;
const K = CR_K;
const R = CR_BASE;
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** How far round he is painted from the game's `front` (degrees to his left: -90 is `frontL`, -135 side-on to the left). */
export const SCENE_TURN = -118;
/** The way that is on the game's floor (tiles). */
export const SCENE_WAY: readonly [number, number] = [Math.cos(-SCENE_TURN * D), Math.sin(-SCENE_TURN * D)];
export const SCENE_CANVAS: MobCanvas = { w: 520, h: 430, ax: 300, ay: 320 };
export const sceneStage = (can: MobCanvas = SCENE_CANVAS): Stage => turnedStage(stage('front', can.ax, can.ay, can), SCENE_TURN);

// ---------------------------------------------------------------------------------------------
// THE POSES

const FEET = (l: Plant, r: Plant): P => ({ ...footOn(B, 'L', l), ...footOn(B, 'R', r) });
function mouthOf(pose: P): V3 {
  const s = solve(B, { ...R, ...pose } as Posed);
  return add(s.head, add(mul(s.face[0], B.headR[0]), mul(s.face[2], -B.headR[2] * 0.42)));
}
/** The trumpet to his lips in both hands, running (az, el): his right hand near the mouthpiece, his left `two` further up it, under it. */
function toLips(body: P, az: number, el: number, draw: number, two: number, le: V3, re: V3, off = 1.2): P {
  const w = heading(az, el);
  const hand = add(mouthOf(body), mul(w, TRUMPET_HOLD(draw) + off));
  // (his left hand put on the brass as a point of its own, not `lhIn` 3: with both hands on one thing the skeleton draws the THING in to where
  // both arms clear his chest (skeleton.ts BOTH HANDS ON ONE HILT), and on him that is 14 under his lips)
  const lh = add(hand, mul(w, two));
  const q: P = { ...body, rhIn: 2, rhx: hand[0], rhy: hand[1], rhz: hand[2], wAz: az, wEl: el, draw, lhIn: 2, lhx: lh[0], lhy: lh[1], lhz: lh[2] };
  const a = elbowFor(B, { ...R, ...q } as Posed, true, norm(le));
  return { ...q, le: a, re: elbowFor(B, { ...R, ...q, le: a } as Posed, false, norm(re)) };
}

/** THE HALT: heels together, toes out, chest and belly out, chin up, the trumpet grounded upright at his side like a herald's staff, his fist on his hip. */
export const HALT: P = {
  ...FEET({ at: [7 * K, 5.2 * K], turn: 30 }, { at: [7 * K, -5.2 * K], turn: -30 }),
  px: 0, py: 0, pz: 0.4, yaw: 22, twist: 12, ...leaning(22, -6, -9, 12), hunch: 0, shrug: 0, faceTurn: 8, faceUp: 17, faceTilt: 0, lk: 10, rk: -10,
  lhIn: 0, lhx: 3 * K, lhy: 8 * K, lhz: -19 * K, le: -88,
  rhIn: 0, rhx: 14 * K, rhy: -13 * K, rhz: -17 * K, re: 30, wAz: -20, wEl: 86, draw: 0.95, pt: 0.3, pEl: 0, gale: 0,
};

/** THE BREATH at its fullest: up on his toes, bent back over his heels round a chest like a barrel, the trumpet to his lips in both hands and up. */
const BREATH_BODY: P = {
  ...FEET({ at: [7 * K, 5.2 * K], turn: 30, pitch: 40 }, { at: [7 * K, -5.2 * K], turn: -30, pitch: 40 }),
  px: 1 * K, py: 0, pz: 7.4 * K, yaw: 24, twist: 12, ...leaning(24, -10, -13, 12), hunch: 0, shrug: 0.4, faceTurn: 6, faceUp: 26, faceTilt: 0, lk: 14, rk: -14,
  pt: 1, pEl: 0.35, gale: 0,
};
/** (the lean, the bend, the trumpet's rise and his chin: for the check that finds where it clears his chest, swollen) */
export const breathOf = (lean: number, more: number, el: number, chin: number, off = 1.2, body: P = {}): P => toLips({ ...BREATH_BODY, ...body, ...leaning(24, lean, more, 12), faceUp: chin }, 2, el, 0.08, 4.8 * K, [0.1, 0.9, -0.45], [0, -0.85, -0.3], off);
export const BREATH: P = breathOf(-10, -5, 44, 34);

/** THE SHOUT at its height: one line from his back heel to the bell, everything he has thrown down it. */
const SHOUT_BODY: P = {
  ...FEET({ at: [48 * K, 8 * K], turn: 12 }, { at: [-14 * K, -10 * K], turn: -20, pitch: 38 }),
  px: 24 * K, py: 0, pz: -6.5 * K, yaw: 26, twist: 12, ...leaning(26, 15, 4, 12), hunch: 3, shrug: 0.3, faceTurn: 6, faceUp: 8, faceTilt: 0, lk: 10, rk: -10,
  pt: 0.25, pEl: 1, gale: 1,
};
export const SHOUT: P = toLips(SHOUT_BODY, 2, 14, 0.08, 4.8 * K, [0.1, 0.9, -0.5], [-0.2, -0.85, 0.1]);

// ---------------------------------------------------------------------------------------------
// WHAT THE BREATH AND THE SHOUT DO TO HIM: `pt` how full of air he is (0 as he is), `pEl` how purple he is in the face, `gale` how the shout streams his clothes back

const BODY_PIECES = new Set(['body', 'vest', 'lapel', 'chain', 'strap']);
const RUDDY = ['#3a1c22', '#8a4e44', '#c4866a'];
const PURPLE = ['#220826', '#581244', '#8c2c54'];

/** Everything on his trunk pushed out from its middle line by the air in him: most at his chest, nothing at his neck. */
function swollen(b: Bit, s: Skeleton, air: number): Bit {
  if (air <= 0.001) return b;
  const foot = waistOf(s);
  // (what lies on his coat, not in it: his lapels, his chain, his strap)
  const over = b.piece === 'lapel' || b.piece === 'chain' || b.piece === 'strap';
  const way = sub(s.neck, foot);
  const n2 = dot(way, way);
  const at = (p: V3): number => {
    const h = clamp01(dot(sub(p, foot), way) / n2);
    return 1 + air * 0.8 * Math.sin(Math.PI * Math.min(1, 0.36 + h * 0.72)) ** 1.3;
  };
  const push = (p: V3): V3 => {
    const h = dot(sub(p, foot), way) / n2;
    const on = add(foot, mul(way, h));
    return add(on, mul(sub(p, on), at(p) + (over ? 0.2 * air : 0)));
  };
  const sh = b.shape;
  if (sh.k === 'ball') {
    const k = at(sh.c);
    const big = b.piece === 'vest' ? 1 + (k - 1) * 0.3 : 1;
    // (his waistcoat only in front of him, between the coat's fronts: never out through its back)
    const fwd = b.piece === 'vest' ? mul(s.belly[0], B.waistDeep * 0.75 * (k - 1)) : ([0, 0, 0] as V3);
    return { ...b, shape: { ...sh, c: add(push(sh.c), fwd), ax: sh.ax.map((a) => mul(a, big)) as unknown as [V3, V3, V3] } };
  }
  if (sh.k === 'rod') return { ...b, shape: { ...sh, a: push(sh.a), b: push(sh.b) } };
  if (sh.k === 'cloth') return { ...b, shape: { ...sh, rings: sh.rings.map((r): Ring => { const k = at(r.c); return { c: r.c, u: mul(r.u, k), v: mul(r.v, k), pts: r.pts?.map(push) }; }) } };
  return b;
}
/** His coat's skirts filled like a sail (`air`), or streaming out straight behind him (`gale`). */
function skirted(b: Bit, s: Skeleton, air: number, gale: number): Bit {
  if (b.piece !== 'coat' || b.shape.k !== 'cloth') return b;
  const rings = b.shape.rings;
  const n = rings.length - 1;
  const back: V3 = mul(norm([s.hips[0][0], s.hips[0][1], 0]), -1);
  return {
    ...b,
    shape: {
      ...b.shape,
      look: gale > 0.4 ? { folds: [30, -30, 70, -70, 110, -110, 160, -160], lift: 0.5 } : b.shape.look,
      rings: rings.map((r, i): Ring => {
        const u = i / n;
        const k = 1 + air * 0.5 * Math.sin(Math.PI * (0.1 + 0.75 * u));
        const out = (p: V3): V3 => {
          const d = sub(p, r.c);
          const rear = clamp01(0.5 + dot(norm(d), back) * 0.5);
          return add(add(r.c, mul(d, k)), add(mul(back, gale * 20 * u * u * (0.1 + rear)), [0, 0, gale * 13 * u * u * rear * rear + gale * 3 * u * Math.sin(Math.atan2(d[1], d[0]) * 5)]));
        };
        return { c: add(r.c, add(mul(back, gale * 9 * u * u), [0, 0, gale * 4 * u * u])), u: mul(r.u, k), v: mul(r.v, k), pts: r.pts?.map(out) };
      }),
    },
  };
}
/** His face, going purple. */
function flushed(b: Bit, k: number): Bit {
  if (k <= 0.05 || b.shape.k !== 'ball' || b.piece !== 'head' || typeof b.shape.skin !== 'function') return b;
  const was = b.shape.skin;
  const skin: Skin = (u, tone, ...more) => {
    const c = was(u, tone, ...more);
    const i = c === null ? -1 : RUDDY.indexOf(c);
    if (i < 0) return c;
    const hex = (h: string, j: number): number => parseInt(h.slice(1 + j * 2, 3 + j * 2), 16);
    return `#${[0, 1, 2].map((j) => Math.round(hex(RUDDY[i], j) + (hex(PURPLE[i], j) - hex(RUDDY[i], j)) * clamp01(k)).toString(16).padStart(2, '0')).join('')}`;
  };
  return { ...b, shape: { ...b.shape, skin } };
}
/** His cheeks, blown out round the mouthpiece. */
function cheeks(s: Skeleton, k: number, red: number, flap: number): Bit[] {
  const [f, l, u] = s.face;
  const skin = red > 0.6 ? [PURPLE[0], PURPLE[0], PURPLE[1], PURPLE[2], PURPLE[2]] as const : [RUDDY[0], RUDDY[0], RUDDY[1], RUDDY[2], RUDDY[2]] as const;
  return [-1, 1].map((g): Bit => ({ part: 'head', piece: 'cheeks', shape: { k: 'ball', c: add(s.head, add(mul(f, B.headR[0] * (0.5 + 0.12 * k)), add(mul(l, g * B.headR[1] * (0.62 + 0.62 * k + 0.16 * flap)), mul(u, B.headR[2] * (-0.3 + 0.16 * flap * g))))), ax: sphere(B.headR[0] * (0.66 + 0.1 * flap) * k), skin } }));
}

const BELL_ROUND = -98;
/** His handbell at his belt, swung back along his hip by the blast. */
function blown(b: Bit, s: Skeleton, gale: number, bell: number): Bit {
  if (b.piece !== 'handbell') return b;
  const at = add(waistOf(s), mul(s.hips[0], B.waistDeep));
  const back = mul(s.hips[0], -1);
  // (all through the scene it hangs round at his right hip, by the trumpet: before his belly, as he is turned here, it would hang in the middle of him)
  const round = (p: V3): V3 => {
    const mid = waistOf(s);
    const d = sub(p, mid);
    const [f, l, u] = [dot(d, s.belly[0]), dot(d, s.belly[1]), dot(d, s.belly[2])];
    const a = BELL_ROUND * bell * D;
    const wide = B.waistHalf / B.waistDeep;
    const x = f * Math.cos(a) - (l / wide) * Math.sin(a);
    const y = (f * Math.sin(a) + (l / wide) * Math.cos(a)) * wide;
    return add(mid, add(mul(s.belly[0], x), add(mul(s.belly[1], y), mul(s.belly[2], u))));
  };
  const go = (p0: V3): V3 => { const p = round(p0); const d = Math.max(0, at[2] - p[2]); return add(p, add(mul(back, d * 1.1 * gale), [0, 0, d * 0.55 * gale])); };
  const sh = b.shape;
  if (sh.k === 'rod') return { ...b, shape: { ...sh, a: go(sh.a), b: go(sh.b) } };
  if (sh.k === 'ball') return { ...b, shape: { ...sh, c: go(sh.c) } };
  if (sh.k === 'band') return { ...b, shape: { ...sh, ring: { ...sh.ring, c: go(sh.ring.c) } } };
  return b;
}

export function sceneBits(st: Stage, m: Moment, bell = 1): Bit[] {
  const air = clamp01(m.q.pt);
  const red = m.q.pEl;
  const gale = m.q.gale;
  // (his plume, his chain and his queue go the way the air goes: toward the bell as he draws it in, straight back as he shouts)
  const lag: V3 = gale > 0.05 ? [-4 * gale, 0, 0] : [4 * air, 0, 0];
  const base = crierActionMob().bits(st, { ...m, come: mul(lag, -1 / 1.6) });
  const out = base.map((b0) => blown(b0, m.s, gale, bell)).map((b) => flushed(skirted(BODY_PIECES.has(b.piece) ? swollen(b, m.s, air) : b, m.s, air, gale), red));
  if (red > 0.4 && (air > 0.3 || gale > 0.3)) out.push(...cheeks(m.s, clamp01(0.5 + Math.max(air, gale) * 0.5), red, gale > 0.5 ? Math.sin(m.t * 52) : 0));
  return out;
}

// ---------------------------------------------------------------------------------------------
// ITS TIMES (seconds): the march, then all the rest of it on one clock (`ACT` is where that begins)

/** He marches a little quicker than in his fight: so much. */
export const BRISK = 1.24;
export const PACE = CR_PACE * BRISK;
const WALKS = 2;
const SET_OFF = CR_SET_OFF / BRISK;
const ROUND = CR_WALK_FRAMES / CR_WALK_FPS / BRISK;
const FR = 1 / 30;
const onFrame = (v: number): number => Math.round(v / FR) * FR;
export const ACT = onFrame(SET_OFF + WALKS * ROUND + CR_HALT / BRISK);
/** How far he marches (tiles). */
export const MARCHED = ACT * PACE;
/** Each boot down on the stones, on the march. */
export const HEELS = [0.5, 1, 1.5, 2].map((k) => SET_OFF + ROUND * k);
const at = (n: number): number => ACT + n * FR;
export const CRACK = at(7);
export const LOOK_DOWN = at(13);
export const COUGH = at(28);
export const LIFTS = at(36);
export const LIPS = at(50);
export const FULL = at(80);
/** One button of his waistcoat goes; it is on the stones. */
export const POP = at(82);
export const TINK = at(97);
export const HUSH_AT = at(103);
export const SHOUT_AT = at(106);
export const SHOUT_END = at(158);
export const CLINK = at(164);
export const PROUD = at(178);
export const LONG = at(204);

const CR_STILL: P = { lhIn: R.lhIn, lhx: R.lhx, lhy: R.lhy, lhz: R.lhz, le: R.le, rhIn: R.rhIn, rhx: R.rhx, rhy: R.rhy, rhz: R.rhz, re: R.re };
/** From the hero's way to the way his fight has him seen, facing that hero (`sideL`, -135): his last step turns him so far. */
const TO_FIGHT = -135 - SCENE_TURN;
const turned = (p: readonly number[], deg: number): [number, number] => [p[0] * Math.cos(deg * D) - p[1] * Math.sin(deg * D), p[0] * Math.sin(deg * D) + p[1] * Math.cos(deg * D)];
const STAND_END: P = { ...CR_STILL, yaw: R.yaw + TO_FIGHT, faceTurn: R.faceTurn + TO_FIGHT, lk: R.lk + TO_FIGHT, rk: R.rk + TO_FIGHT, wAz: R.wAz + TO_FIGHT, wEl: R.wEl, draw: R.draw };

const noFeet = (p: P): P => {
  const q: Record<string, unknown> = { ...p };
  for (const k of ['lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft']) delete q[k];
  return q as P;
};
/** The trumpet lifted clear of him, upright, out before him, on its way to his lips and from them. */
const LIFT: P = { ...noFeet(HALT), faceUp: 6, bend: 0, rhIn: 2, rhx: 34 * K, rhy: -14 * K, rhz: 58 * K, wAz: -10, wEl: 78, draw: 0.6, re: 10, lhIn: 0, lhx: 14 * K, lhy: 3 * K, lhz: -12 * K, le: -30 };
const HALTED = noFeet(HALT);
const BR = noFeet(BREATH);
const SH = noFeet(SHOUT);
/** The breath, `k` of the way in (0 at his lips, empty; 1 the fullest), up on his toes by as much. */
const drawn = (k: number, more: P = {}): P => {
  return noFeet(breathOf(-2 - 8 * k, 4 - 3 * k, 24 + 20 * k, 17 + 13 * k, 1.2, { pt: k, pEl: 0.05 + 0.55 * k * k, pz: (0.6 + 6.8 * k) * K, shrug: 0.4 * k, ...more }));
};
const heaving = (n: number, amt = 1): P => {
  const j = n % 2 ? 1 : -1;
  return { ...SH, px: (SH.px as number) + j * 0.9 * amt, rhx: (SH.rhx as number) + j * 0.9 * amt, lhx: (SH.lhx as number) + j * 0.9 * amt, lhz: (SH.lhz as number) + j * 0.7 * amt, rhz: (SH.rhz as number) + j * 0.7 * amt, pz: (SH.pz as number) - (n % 3) * 0.3 * amt, faceTilt: j * 2 * amt };
};
const KEYS: Key3[] = [
  { at: 0, pose: {} },
  { at: 4 * FR, pose: { ...between(R, { ...R, ...HALTED } as Bones, 0.6, R), pz: 1.8 * K }, ease: 'io' },
  { at: 7 * FR, pose: { ...HALTED, pz: -1.4 * K, faceUp: 10 }, ease: 'in' },
  { at: 10 * FR, pose: { ...HALTED, pz: 1.2 * K, faceUp: 19 }, ease: 'out' },
  { at: 13 * FR, pose: HALTED, ease: 'io' },
  // (he looks you down, and up)
  { at: 19 * FR, pose: { ...HALTED, faceUp: -16, faceTurn: 12 }, ease: 'io' },
  { at: 26 * FR, pose: { ...HALTED, faceUp: 21, pt: 0.34 }, ease: 'io' },
  // (and clears his throat: his chin in, his belly jolted, twice)
  { at: 28 * FR, pose: { ...HALTED, faceUp: 4, pz: -0.6 * K, pt: 0.12, pEl: 0.3 }, ease: 'in' },
  { at: 30 * FR, pose: { ...HALTED, faceUp: 13, pt: 0.28, pEl: 0.3 }, ease: 'out' },
  { at: 32 * FR, pose: { ...HALTED, faceUp: 3, pz: -0.6 * K, pt: 0.1, pEl: 0.36 }, ease: 'in' },
  { at: 36 * FR, pose: { ...HALTED, pEl: 0.1 }, ease: 'io' },
  { at: 44 * FR, pose: LIFT, ease: 'io' },
  { at: 50 * FR, pose: drawn(0), ease: 'io' },
  // (in, and in: three great draughts, each a held moment after it, and still more)
  // (said anew at every frame, so that the trumpet is at his lips in all of them)
  ...Array.from({ length: 30 }, (_, i): Key3 => ({ at: (51 + i) * FR, ease: 'lin', pose: drawn(along1([50, 58, 61, 69, 72, 80], [0, 0.42, 0.38, 0.76, 0.72, 1], 51 + i)) })),
  ...Array.from({ length: 24 }, (_, i): Key3 => ({ at: (81 + i) * FR, ease: 'lin', pose: drawn(1, { pEl: 0.6 + 0.01 * i, faceTilt: i % 2 ? 0.8 : -0.8, pz: (7.4 + (i % 2 ? 0.25 : 0)) * K }) })),
  // THE SHOUT, thrown in two frames
  { at: 106 * FR, pose: heaving(0, 0), ease: 'in' },
  ...Array.from({ length: 17 }, (_, i): Key3 => ({ at: (109 + i * 3) * FR, ease: 'io', pose: heaving(i + 1, 1 - i / 22) })),
  // (empty: the trumpet down off his lips, his chest going down with it)
  { at: 164 * FR, pose: { ...SH, gale: 0.1, pt: 0, pEl: 0.6, pitch: (SH.pitch as number) - 5, px: 19 * K, pz: -4 * K, ...{ } }, ease: 'io' },
  { at: 171 * FR, pose: { ...LIFT, px: 6 * K, pEl: 0.35 }, ease: 'io' },
  // (very satisfied)
  { at: 178 * FR, pose: { ...HALTED, px: 0, pt: 0.3, pEl: 0.12, faceUp: 22 }, ease: 'io' },
  { at: 188 * FR, pose: { ...HALTED, pz: 1.4 * K, pt: 0.34, faceUp: 24 }, ease: 'io' },
  { at: 192 * FR, pose: HALTED, ease: 'io' },
  { at: 204 * FR, pose: STAND_END, ease: 'io' },
];
const SPOT = { L: { at: [7 * K, 5.2 * K] as const, turn: 30 }, R: { at: [7 * K, -5.2 * K] as const, turn: -30 } };
const endPlant = (side: 'L' | 'R'): Plant => {
  const p = plantOf(B, side, {}, R);
  return { ...p, at: turned(p.at, TO_FIGHT), turn: p.turn + TO_FIGHT };
};
const actFeet = footwork(B, {
  L: { start: plantOf(B, 'L', {}, R), moves: [
    { t0: 0, t1: 3 * FR, to: SPOT.L, lift: 3 * K },
    { t0: 50 * FR, t1: 80 * FR, to: { ...SPOT.L, pitch: 40 } },
    { t0: 103.5 * FR, t1: 106 * FR, to: { at: [48 * K, 8 * K], turn: 12 }, lift: 7 * K },
    { t0: 164 * FR, t1: 173 * FR, to: SPOT.L, lift: 8 * K },
    { t0: 197 * FR, t1: 203 * FR, to: endPlant('L'), lift: 5 * K },
  ] },
  R: { start: plantOf(B, 'R', {}, R), moves: [
    { t0: 1 * FR, t1: 7 * FR, to: SPOT.R, lift: 11 * K },
    { t0: 50 * FR, t1: 80 * FR, to: { ...SPOT.R, pitch: 40 } },
    { t0: 104 * FR, t1: 107 * FR, to: { at: [-14 * K, -10 * K], turn: -20, pitch: 38 }, lift: 2 * K },
    { t0: 171 * FR, t1: 178 * FR, to: SPOT.R, lift: 5 * K },
    { t0: 191 * FR, t1: 197 * FR, to: endPlant('R'), lift: 5 * K },
  ] },
});
/** How his trumpet's throat burns: up with the breath, blazing through the shout. */
const burning = (t: number): number => (t < 50 * FR ? 0.2 : t < 106 * FR ? 0.2 + (0.8 * (t - 50 * FR)) / (56 * FR) : t < 158 * FR ? 1 : Math.max(0.2, 1 - (t - 158 * FR) * 1.6));
const act: MobMove = { name: "The Crier's entrance: the shout you cannot hear", rest: R, motion: { keys: KEYS }, feet: actFeet, glint: burning } as unknown as MobMove;

/** (the bell at his belt goes round to where his fight has it with his last step) */
const bellRound = (t: number): number => (t < 192 * FR ? 1 : Math.max(0, 1 - (t - 192 * FR) / (9 * FR)));
/** Him with his scene: `act` beside his fight's moves (his march is theirs). */
export function crierSceneMob(): Mob {
  const M = crierActionMob();
  return {
    ...M, canvas: SCENE_CANVAS, more: { ...M.more, act },
    bits: (st, m) => sceneBits(st, m, m.move === act.name ? bellRound(m.t) : 1),
  };
}
/** What to paint `t` seconds into his march: [the move, how far into it]. */
export function marchAt(t: number): readonly [string, number] {
  if (t < SET_OFF) return ['setOff', t * BRISK];
  if (t < SET_OFF + WALKS * ROUND) return ['walk', ((t - SET_OFF) % ROUND) * BRISK];
  return ['halt', Math.min(CR_HALT, (t - SET_OFF - WALKS * ROUND) * BRISK)];
}
/** Where the trumpet's bell is at `t` of the scene, and the way it points (his own axes). */
export function bellNow(t: number): { rim: V3; way: V3 } {
  const m = momentOf(crierSceneMob(), act, t - ACT);
  return { rim: add(m.s.handR, mul(m.s.point, 56 * K - TRUMPET_HOLD(m.q.draw))), way: m.s.point };
}
/** Where his waistcoat's button is as it goes. */
export function buttonAt(): V3 {
  const m = momentOf(crierSceneMob(), act, POP - ACT);
  return add(lerp3(waistOf(m.s), m.s.neck, 0.4), mul(m.s.chest[0], B.waistDeep * 2));
}
void BR;
void cross;
