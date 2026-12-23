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
// STEP ONE: its three great poses, still (`halt`, `breath`, `shout`). The motion comes after.

import { footOn, leaning } from './bosses3';
import type { Plant } from './bosses3';
import { CR_BASE, CR_BODY, CR_K, D, TRUMPET_HOLD, waistOf } from './crier';
import type { P } from './crier';
import { crierActionMob } from './crier_action';
import { sphere } from './new_mobs3';
import type { Bit, Mob, MobCanvas, MobMove, Moment } from './new_mobs3';
import { add, cross, dot, elbowFor, heading, lerp3, mul, norm, solve, sub } from './skeleton';
import type { Posed, Skeleton, V3 } from './skeleton';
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
function toLips(body: P, az: number, el: number, draw: number, two: number, le: V3, re: V3): P {
  const w = heading(az, el);
  const hand = add(mouthOf(body), mul(w, TRUMPET_HOLD(draw) + 1.2));
  const q: P = { ...body, rhIn: 2, rhx: hand[0], rhy: hand[1], rhz: hand[2], wAz: az, wEl: el, draw, lhIn: 3, lhx: two, lhy: 0, lhz: 0 };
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
  ...FEET({ at: [10 * K, 7 * K], turn: 16, pitch: 40 }, { at: [2 * K, -7 * K], turn: -16, pitch: 40 }),
  px: -1 * K, py: 0, pz: 7.4 * K, yaw: 24, twist: 12, ...leaning(24, -10, -13, 12), hunch: 0, shrug: 0.4, faceTurn: 6, faceUp: 26, faceTilt: 0, lk: 14, rk: -14,
  pt: 1, pEl: 0.35, gale: 0,
};
/** (the lean, the bend, the trumpet's rise and his chin: for the check that finds where it clears his chest, swollen) */
export const breathOf = (lean: number, more: number, el: number, chin: number): P => toLips({ ...BREATH_BODY, ...leaning(24, lean, more, 12), faceUp: chin }, 2, el, 0.2, 19 * K, [0.1, 0.9, -0.45], [0, -0.85, -0.3]);
export const BREATH: P = breathOf(-10, -5, 44, 34);

/** THE SHOUT at its height: one line from his back heel to the bell, everything he has thrown down it. */
const SHOUT_BODY: P = {
  ...FEET({ at: [31 * K, 8 * K], turn: 12 }, { at: [-33 * K, -10 * K], turn: -20, pitch: 38 }),
  px: 6 * K, py: 0, pz: -6.5 * K, yaw: 26, twist: 12, ...leaning(26, 15, 4, 12), hunch: 3, shrug: 0.3, faceTurn: 6, faceUp: 8, faceTilt: 0, lk: 10, rk: -10,
  pt: 0.25, pEl: 1, gale: 1,
};
export const SHOUT: P = toLips(SHOUT_BODY, 2, 14, 0.2, 19 * K, [0.1, 0.9, -0.5], [-0.2, -0.85, 0.1]);

// ---------------------------------------------------------------------------------------------
// WHAT THE BREATH AND THE SHOUT DO TO HIM: `pt` how full of air he is (0 as he is), `pEl` how purple he is in the face, `gale` how the shout streams his clothes back

const BODY_PIECES = new Set(['body', 'vest', 'lapel', 'chain', 'strap']);
const RUDDY = ['#3a1c22', '#8a4e44', '#c4866a'];
const PURPLE = ['#3a1030', '#9a2c5a', '#d8587c'];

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
function cheeks(s: Skeleton, k: number): Bit[] {
  const [f, l, u] = s.face;
  const skin = k > 0.6 ? [PURPLE[0], PURPLE[0], PURPLE[1], PURPLE[2], PURPLE[2]] as const : [RUDDY[0], RUDDY[0], RUDDY[1], RUDDY[2], RUDDY[2]] as const;
  return [-1, 1].map((g): Bit => ({ part: 'head', piece: 'cheeks', shape: { k: 'ball', c: add(s.head, add(mul(f, B.headR[0] * 0.62), add(mul(l, g * B.headR[1] * 0.74), mul(u, -B.headR[2] * 0.36)))), ax: sphere(B.headR[0] * 0.42 * k), skin } }));
}

const BELL_ROUND = -98;
/** His handbell at his belt, swung back along his hip by the blast. */
function blown(b: Bit, s: Skeleton, gale: number): Bit {
  if (b.piece !== 'handbell') return b;
  const at = add(waistOf(s), mul(s.hips[0], B.waistDeep));
  const back = mul(s.hips[0], -1);
  // (all through the scene it hangs round at his right hip, by the trumpet: before his belly, as he is turned here, it would hang in the middle of him)
  const round = (p: V3): V3 => {
    const mid = waistOf(s);
    const d = sub(p, mid);
    const [f, l, u] = [dot(d, s.belly[0]), dot(d, s.belly[1]), dot(d, s.belly[2])];
    const a = BELL_ROUND * D;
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

export function sceneBits(st: Stage, m: Moment): Bit[] {
  const air = clamp01(m.q.pt);
  const red = m.q.pEl;
  const gale = m.q.gale;
  // (his plume, his chain and his queue go the way the air goes: toward the bell as he draws it in, straight back as he shouts)
  const lag: V3 = gale > 0.05 ? [-4 * gale, 0, 0] : [4 * air, 0, 0];
  const base = crierActionMob().bits(st, { ...m, come: mul(lag, -1 / 1.6) });
  const out = base.map((b0) => blown(b0, m.s, gale)).map((b) => flushed(skirted(BODY_PIECES.has(b.piece) ? swollen(b, m.s, air) : b, m.s, air, gale), red));
  if (red > 0.3) out.push(...cheeks(m.s, red > 0.6 ? 1 : 0.75));
  return out;
}

const still = (name: string, pose: P): MobMove => ({ name, rest: { ...R, ...pose }, motion: { keys: [{ at: 0, pose: {} }] }, glint: () => (name === 'halt' ? 0.2 : 1) }) as unknown as MobMove;
/** Him with his scene's poses. */
export function crierSceneMob(): Mob {
  return { ...crierActionMob(), canvas: SCENE_CANVAS, more: { halt: still('halt', HALT), breath: still('breath', BREATH), shout: still('shout', SHOUT) }, bits: sceneBits };
}
/** Where the trumpet's bell is in a pose, and the way it points. */
export function bellAt(pose: P): { rim: V3; way: V3 } {
  const q = { ...R, ...pose } as Posed;
  const s = solve(B, q);
  return { rim: add(s.handR, mul(s.point, 56 * K - TRUMPET_HOLD(q.draw))), way: s.point };
}
void cross;
void lerp3;
