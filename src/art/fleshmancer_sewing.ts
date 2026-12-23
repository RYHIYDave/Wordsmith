// THE FLESHMANCER'S ENTRANCE: HE IS SEWING (docs/audit/2026-12-20/boss-intros/HOW_TO_DRAW.md). Nothing of the game imports this file:
// his entrance's pictures are painted from it alone, and his fight's Mob (art/fleshmancer_action.ts) is as it was.
//
// THE SCENE: at the head of a stone slab, seen from his side, bent over a big dead man, he sews him together: the needle in, and one long
// pull of the thread, his arm drawn up and back to its whole stretch. The dead man opens his eyes, sits up like a lid on its hinge, and
// points at the hero. His staff stands by itself behind him, its skull burning: the lamp he works by.
//
// ONE FRAME FOR ALL OF IT: x along the slab, from him to the dead man's feet and on to the hero; y to his left; z up; his own place the
// origin. Seen square from the side, so that everything of it is broad: `side` (the hero to the right of the screen) or `sideL` (to the
// left). THE HAND HE SEWS WITH IS THE ONE TOWARD THE EYE, and so is the dead man's arm that points: `n`, -1 or 1, the side of y the eye
// is on. Never a mirror: each is painted.
//
// NOTHING GORY (his brief, art/fleshmancer.ts): grey skin, patches, thread; no blood, no open flesh. Never cyan.

import { Px, rgba } from '../engine/px';
import type { Light } from '../engine/px';
import { INK, hash } from './kit';
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME, SOCKET } from './mkit';
import { FM_BODY, FM_HOOD, FM_LINING, FM_MANTLE, FM_REST, FM_ROBE, PALE, add2, fleshmancerBits, linePix, rot2, screenStep, stamp, staffOf, unit2, withFmLook } from './fleshmancer';
import type { P2 } from './fleshmancer';
import { FM_ACT_LOOK, fleshmancerActionMob } from './fleshmancer_action';
import { along1 } from './headsman2_scene';
import { sideCanvas } from './mob_turned';
import { paintBits, paintMobOn, partOrder, posedOfMob, sphere } from './new_mobs3';
import type { Bit, Moment, Put } from './new_mobs3';
import { stage } from './skin';
import type { Ring, Sheet, Stage } from './skin';
import { add, cross, elbowFor, len, lerp3, mul, norm, solve, sub } from './skeleton';
import type { Posed, Skeleton, V3 } from './skeleton';
import { turnedStage } from './warrior_up';

const FR = 1 / 30;
const D = Math.PI / 180;
export type SewView = 'side' | 'sideL';
/** Which side of y the eye is on. */
export const nearOf = (v: SewView): 1 | -1 => (v === 'side' ? -1 : 1);

export const SEW_CANVAS = { w: 340, h: 236, ax: 104, ay: 186 };
export const sewStage = (v: SewView): Stage => sideOn(v, { ...SEW_CANVAS, ax: v === 'side' ? SEW_CANVAS.ax : SEW_CANVAS.w - SEW_CANVAS.ax });
/** A stage seen square from his side, on any canvas. */
function sideOn(v: SewView, c: { w: number; h: number; ax: number; ay: number }): Stage {
  const deg = v === 'side' ? 45 : -135;
  const st = turnedStage(stage('front', c.ax, c.ay, c), deg);
  // (the way back from the picture to the figure's own space, turned as the rest is: a turned stage keeps the old one)
  const co = Math.cos(deg * D);
  const si = Math.sin(deg * D);
  const [bx, by, bz] = st.back;
  const row = (a: V3, k: number, b: V3, m: number): V3 => [a[0] * k + b[0] * m, a[1] * k + b[1] * m, a[2] * k + b[2] * m];
  return { ...st, back: [row(bx, co, by, si), row(by, co, bx, -si), bz] };
}

// ---------------------------------------------------------------------------------------------
// THE SLAB: a block of the hall's stone, a lip round its top; as high as the dead man on it is at his chest

export const SLAB = { x0: 13, x1: 130, half: 20, top: 32, lip: 4 } as const;
const STONE: Ramp = ['#17131f', '#241d30', '#3d3350', '#5d5074', '#83749a'];
function slabBits(put: Put, n: number): void {
  const { x0, x1, half, top, lip } = SLAB;
  const cx = (x0 + x1) / 2;
  const hx = (x1 - x0) / 2;
  const course = (a: number, b: number, w: number, h: number): string => {
    // (three blocks, their joints; a worn arch cut in each; lighter where the light comes from)
    const bw = (w * 2) / 3;
    const u = (((a + w) % bw) + bw) % bw - bw / 2;
    const i = Math.floor((a + w) / bw);
    if (Math.abs(u) > bw / 2 - 0.7) return STONE[0];
    const arch = Math.abs(u) < bw / 2 - 6 && b < h - 5 - 4 * (u / (bw / 2 - 6)) ** 4 && b > -h + 3;
    const edge = !arch && Math.abs(u) < bw / 2 - 5 && b < h - 4 - 4 * (u / (bw / 2 - 5)) ** 4 && b > -h + 2;
    if (arch) return u < -bw / 2 + 8.5 || b > h - 7.5 - 4 * (u / (bw / 2 - 6)) ** 4 ? STONE[0] : STONE[1];
    if (edge) return u > 0 || b < 0 ? STONE[3] : STONE[1];
    return hash(Math.floor(a / 3) + i * 7, Math.floor(b / 2), 17) > 0.9 ? STONE[1] : STONE[2];
  };
  const h = (top - lip) / 2;
  put('slab', 'slab', { k: 'panel', c: [cx, n * (half - 2), h], u: [hx - 2, 0, 0], v: [0, 0, h], skin: (a, b) => course(a, b, hx - 2, h) });
  // (the lip's edge, and its top)
  put('lip', 'slab', { k: 'panel', c: [cx, n * half, top - lip / 2], u: [hx, 0, 0], v: [0, 0, lip / 2], skin: (a, b) => (b > lip / 2 - 1.2 ? STONE[4] : hash(Math.floor(a / 2), 3, 19) > 0.93 ? STONE[1] : STONE[3]) });
  put('lip', 'slab', { k: 'panel', c: [cx, 0, top], u: [hx, 0, 0], v: [0, half, 0], skin: (a, b) => (hash(Math.floor(a / 4), Math.floor(b / 4), 23) > 0.85 ? STONE[2] : STONE[3]) });
}

// ---------------------------------------------------------------------------------------------
// THE DEAD MAN: put together out of others: no two of his pieces one colour, thick thread at every seam

const SKIN: Ramp = ['#2a2c38', '#3e4450', '#74807e', '#aab6a4', '#d2dac2'];
const SKIN_B: Ramp = ['#2e2432', '#4a3a4c', '#82697e', '#b494a6', '#d6bcc6'];
const SKIN_C: Ramp = ['#332a2a', '#54463e', '#948066', '#c4ae88', '#e2d2ae'];
/** The finger that points: the palest of him, so that it is seen from tip to root. */
const SKIN_LIT: Ramp = ['#3e4450', '#74807e', '#aab6a4', '#d2dac2', '#eef2dc'];
const LINEN: Ramp = ['#262236', '#3a3450', '#645e80', '#9690ae', '#c4c0d4'];
/** The sheet is laid over him: so much nearer the eye than it lies, that nothing under it shows through. */
const SHEET_LEAD = 24;
const THREAD_DARK = '#1c1226';

/** How the dead man is: how far he has sat up (0 lying, 90 upright), his far arm (0 along him on the slab, 1 pointing), his eyes lit (0 shut to 1), his mouth open (0 to 1). */
export interface Dead {
  sit: number;
  point: number;
  eyes: number;
  jaw?: number;
  /** How far his seam is sewn: 0 to 1. */
  sewn?: number;
  /** How far his face is turned toward the eye, degrees. */
  look?: number;
  /** (for what flickers) seconds. */
  t?: number;
}
/** How far his trunk comes round toward the eye as he sits up (degrees): the seam down his chest is seen. */
const SIT_YAW = 32;
const HIP: V3 = [79, 0, SLAB.top + 8.5];
type Frame = { o: V3; s: V3; f: V3; y: V3; at: (s: number, f: number, y: number) => V3 };
/** The dead man's trunk: `s` up his back from his hips, `f` out of his chest, y across. */
export function trunkOf(d: Dead, n: number): Frame {
  const a = d.sit * D;
  const s: V3 = [-Math.cos(a), 0, Math.sin(a)];
  const f0: V3 = [Math.sin(a), 0, Math.cos(a)];
  const w = SIT_YAW * D * Math.min(1, d.sit / 84);
  const f = add(mul(f0, Math.cos(w)), [0, n * Math.sin(w), 0]);
  const y = add([0, Math.cos(w), 0], mul(f0, -n * Math.sin(w)));
  return { o: HIP, s, f, y, at: (u, v, k) => add(HIP, add(add(mul(s, u), mul(f, v)), mul(y, k))) };
}
/** Up his trunk: how far, half as wide, half as deep. */
const TRUNK: ReadonlyArray<readonly [number, number, number]> = [[-3, 11.5, 8], [7, 11.5, 9.4], [16, 13.5, 10.6], [25, 16.5, 11.8], [33, 17, 11], [39, 12, 7], [43, 6.5, 5.6]];
const widthAt = (s: number): readonly [number, number] => {
  for (let i = 1; i < TRUNK.length; i++) if (s <= TRUNK[i][0]) {
    const k = (s - TRUNK[i - 1][0]) / (TRUNK[i][0] - TRUNK[i - 1][0]);
    return [TRUNK[i - 1][1] + (TRUNK[i][1] - TRUNK[i - 1][1]) * k, TRUNK[i - 1][2] + (TRUNK[i][2] - TRUNK[i - 1][2]) * k];
  }
  return [6, 5];
};
/** A point of his skin: `s` up his trunk, `deg` round it from the front of his chest toward the eye. */
export function onTrunk(d: Dead, n: number, s: number, deg: number, out = 0.3): V3 {
  const [w, dp] = widthAt(s);
  return trunkOf(d, n).at(s, Math.cos(deg * D) * (dp + out), n * Math.sin(deg * D) * (w + out));
}
/** THE SEAM he sews: down the dead man's chest from his shoulder, on the side toward the eye and up. How far along it (0 at his belly, 1 at his shoulder). */
export const seamAt = (d: Dead, n: number, k: number, off = 0): V3 => onTrunk(d, n, 6 + 28 * k, 40 - 14 * Math.sin(k * 3.1) + off, 1.2 * Math.sin(Math.max(0, k - 0.45) * 5) + 0.4);

function deadBits(st: Stage, put: Put, d: Dead, n: number): void {
  const T = trunkOf(d, n);
  // --- his legs under the sheet, his bare feet out of its end ---
  const zt = SLAB.top;
  const sheet: Ring[] = [
    { c: [HIP[0] - 8, 0, zt + 8], u: [0, 15, 0], v: [0, 0, 9.8] },
    { c: [HIP[0] + 1, 0, zt + 8], u: [0, 15, 0], v: [0, 0, 9.8] },
    { c: [HIP[0] + 12, 0, zt + 6.5], u: [0, 14.5, 0], v: [0, 0, 7.5] },
    { c: [HIP[0] + 24, 0, zt + 7], u: [0, 12.5, 0], v: [0, 0, 7.5] },
    { c: [HIP[0] + 34, 0, zt + 4.5], u: [0, 11.5, 0], v: [0, 0, 5.5] },
    { c: [HIP[0] + 42, 0, zt + 4.5], u: [0, 11.5, 0], v: [0, 0, 5] },
  ];
  // (laid over him: a little nearer the eye than it lies, so that nothing under it shows through)
  put('sheet', 'sheet', { k: 'cloth', rings: sheet.map((q) => ({ ...q, c: add(q.c, mul(st.eye, SHEET_LEAD)) })), ramp: LINEN, look: { folds: [], lift: 0.1 } });
  // (its hem, turned back in a roll across his lap)
  put('sheet', 'sheet', { k: 'rod', a: add([HIP[0] - 8, n * 14, zt + 3], mul(st.eye, SHEET_LEAD + 1)), b: add([HIP[0] - 7, n * 9, zt + 15], mul(st.eye, SHEET_LEAD + 1)), ra: 3, rb: 3, ramp: LINEN });
  // (hung down over the slab's edge, its end torn)
  put('drape', 'sheet', {
    k: 'panel', c: [HIP[0] + 20, n * (SLAB.half + 0.6), zt - 6], u: [21, 0, 0], v: [0, 0, 8], skin: (a, b) => {
      const low = -8 + 3.4 * Math.abs(Math.sin(a * 0.33)) + 3 * hash(Math.floor(a / 3), 1, 41);
      if (b < low) return null;
      const w = Math.sin(a * 0.62 + 0.6 * Math.sin(a * 0.21));
      return w > 0.55 ? LINEN[3] : w < -0.5 ? LINEN[1] : LINEN[2];
    },
  });
  put('sheettop', 'sheet', { k: 'panel', c: [HIP[0] + 20, n * (SLAB.half - 3), zt + 1.2], u: [21, 0, 0], v: [0, 4, 0], skin: (a) => (Math.sin(a * 0.62 + 0.6 * Math.sin(a * 0.21)) > 0 ? LINEN[3] : LINEN[2]) });
  for (const y of [-1, 1]) {
    const heel: V3 = [HIP[0] + 44, y * 6, zt + 3];
    put(`foot${y}`, `foot${y}`, { k: 'rod', a: add(heel, [-4, 0, 0.5]), b: heel, ra: 2.8, rb: 3, ramp: y === n ? SKIN_B : SKIN });
    put(`foot${y}`, `foot${y}`, { k: 'rod', a: heel, b: add(heel, [2.5, y * 1.5, 9]), ra: 3, rb: 2.4, ramp: y === n ? SKIN_B : SKIN });
  }
  // --- his trunk ---
  const lump = (u: number, w: number, y: number, ax: V3, skin: Ramp = SKIN): void => put('trunk', 'trunk', { k: 'ball', c: T.at(u, w, y), ax: [mul(T.s, ax[0]), mul(T.f, ax[1]), mul(T.y, ax[2])], skin });
  lump(7, -0.5, 0, [7, 7, 11]);
  lump(14, 0.6, 0, [12, 10, 12.6]);
  lump(26, 0.4, 0, [13, 11.4, 16.8]);
  lump(37, -1, 0, [6.5, 6.6, 12]);
  for (const y of [-1, 1]) lump(29, 5, y * 7.8, [6.5, 7.2, 7.8]);

  // --- his head: heavy brow, broken nose, a jaw like a spade; bald, a seam over it; his face a little toward the eye ---
  const hc = T.at(55, 1.2, 0);
  put('neck', 'head', { k: 'rod', a: T.at(38, -0.5, 0), b: T.at(49, 0, 0), ra: 7, rb: 6, ramp: SKIN_B });
  const turn = ((d.look ?? 20) - SIT_YAW * Math.min(1, d.sit / 84)) * D;
  const F1 = add(mul(T.f, Math.cos(turn)), mul(T.y, n * Math.sin(turn)));
  const Y1 = add(mul(T.f, -Math.sin(turn)), mul(T.y, n * Math.cos(turn)));
  /** (up his head, out of his face, to the side toward the eye) */
  const H = (u: number, f: number, y: number): V3 => add(hc, add(add(mul(T.s, u), mul(F1, f)), mul(Y1, y)));
  const gape = (d.jaw ?? 0) * 3;
  put('head', 'head', { k: 'ball', c: H(2.4, -1, 0), ax: [mul(T.s, 8.6), mul(F1, 9), mul(Y1, 7.4)], skin: SKIN });
  put('jaw', 'head', { k: 'rod', a: H(-4 - gape * 0.3, 0.5, 0), b: H(-6.6 - gape, 6.4, 0), ra: 5.4, rb: 3.9, ramp: SKIN });
  if (d.sit > 45) for (let i = 0; i <= 8; i++) put('jaw', 'head', { k: 'dot', p: H(-4.6 - gape * 0.7, 9.4 - i * 0.7, i * 0.5), c: INK, facing: st.eye });
  put('head', 'head', { k: 'rod', a: H(-1.5, 4.5, 0), b: H(-2.6, 6.4, 0), ra: 4.4, rb: 3.2, ramp: SKIN });
  put('head', 'head', { k: 'rod', a: H(3.6, 6.4, -4), b: H(3.2, 6.2, 4.6), ra: 2.2, rb: 2.2, ramp: SKIN });
  put('nose', 'head', { k: 'rod', a: H(1.8, 8, 0), b: H(-1.8, 10.8, 0), ra: 1.4, rb: 2.2, ramp: SKIN });
  put('ear', 'head', { k: 'ball', c: H(0, -2.5, 7.2), ax: [mul(T.s, 2.6), mul(F1, 1.8), mul(Y1, 1.2)], skin: SKIN_B });
  // --- his arms ---
  // (HE POINTS WITH THE ARM AWAY FROM THE EYE, so that his chest and the seam down it are seen; the near one hangs dead over the slab's edge)
  for (const y of [-n, n]) {
    const near = y === n;
    const points = !near && d.point > 0;
    const sh = T.at(points ? 33.5 - 6 * Math.min(1, d.point) : 33.5, 0, y * 17.5);
    const U = 23;
    const F = 22;
    let el: V3;
    let ha: V3;
    let way: V3;
    if (near) {
      const k = Math.min(1, d.sit / 80);
      const u = norm(lerp3(norm([16, n * 7, -7]), norm([0.12, n * 0.3, -1]), k));
      el = add(sh, mul(u, U));
      way = norm(lerp3(norm([0.3, n * 0.06, -1]), norm([0.24, n * 0.05, -1]), k));
      ha = add(el, mul(way, F));
    } else {
      const k = Math.min(1, d.sit / 80);
      const p = d.point;
      const u = norm(lerp3(norm(lerp3(norm([1, y * 0.05, -0.12]), norm([0.25, y * 0.2, -1]), k)), norm([1, -y * 0.1, -0.03]), p));
      el = add(sh, mul(u, U + 2 * p));
      way = norm(lerp3(norm(lerp3([1, 0, -0.05], norm([0.75, y * 0.1, -0.6]), k)), norm([1, -y * 0.06, 0.03]), p));
      ha = add(el, mul(way, F + 2 * p));
      ha = [ha[0], ha[1], Math.max(zt + 3, ha[2])];
    }
    const a = near ? 'armN' : 'armF';
    const R1 = near ? SKIN_B : SKIN;
    const R2 = near ? SKIN_C : SKIN_B;
    put(a, a, { k: 'ball', c: sh, ax: sphere(6.4), skin: R1 });
    put(a, a, { k: 'rod', a: sh, b: el, ra: 5.8, rb: 4.4, ramp: R1 });
    put(`${a}f`, a, { k: 'rod', a: el, b: lerp3(el, ha, 0.35), ra: 4.5, rb: 5, ramp: R2 });
    put(`${a}f`, a, { k: 'rod', a: lerp3(el, ha, 0.35), b: ha, ra: 5, rb: 3.3, ramp: R2 });
    // its hand: a big palm, long fingers
    const up: V3 = points && d.point > 0.5 ? [0, 0, 1] : norm(cross(way, [0, y, 0]), [1, 0, 0]);
    const side: V3 = [0, 1, 0];
    const palm = add(ha, mul(way, 3.4));
    const big = near ? 1 : 1 + 0.4 * d.point;
    put(`${a}h`, a, { k: 'ball', c: palm, ax: [mul(way, 5 * big), mul(up, 3.8 * big), mul(side, 2.6 * big)], skin: SKIN });
    const kn = add(ha, mul(way, 7 * big));
    for (let i = 0; i < 4; i++) {
      const base = add(kn, mul(up, (2.7 - i * 1.8) * big));
      if (points && d.point > 0.5) {
        if (i === 0) {
          // (THE FINGER: long, out straight, its tip lit)
          const J: V3[] = [base, add(base, add(mul(way, 8), [0, 0, 1.1])), add(base, add(mul(way, 14.5), [0, 0, 0.9])), add(base, add(mul(way, 20), [0, 0, -0.4]))];
          const R0 = [2.3, 1.7, 1.5, 0.9];
          for (let j = 0; j < 3; j++) {
            // (three bones and their knuckles: a finger, not a blade)
            const mid = lerp3(J[j], J[j + 1], 0.5);
            put(`${a}p`, a, { k: 'rod', a: J[j], b: mid, ra: R0[j] + 0.5, rb: R0[j] - 0.1, ramp: j ? SKIN_LIT : SKIN });
            put(`${a}p`, a, { k: 'rod', a: mid, b: J[j + 1], ra: R0[j] - 0.1, rb: j < 2 ? R0[j + 1] + 0.5 : 0.8, ramp: j ? SKIN_LIT : SKIN });
            if (j) for (const o of [-0.9, 0, 0.9]) put(`${a}p`, a, { k: 'dot', p: add(J[j], mul(up, o * 1.6)), c: SKIN[1], facing: st.eye });
          }
          // (his thumb, laid along the side of his fist)
          put(`${a}t`, a, { k: 'rod', a: add(ha, add(mul(way, 3), [0, n * 3, 1])), b: add(ha, add(mul(way, 10), [0, n * 4.2, -1.6])), ra: 1.8, rb: 1.3, ramp: SKIN });
        } else {
          const m1 = add(base, add(mul(way, 3.6), [0, 0, -0.6]));
          const tip = add(m1, add(mul(way, -3.4), [0, n * 1.6, -2]));
          put(`${a}c${i}`, a, { k: 'rod', a: base, b: m1, ra: 1.6, rb: 1.5, ramp: SKIN });
          put(`${a}c${i}`, a, { k: 'rod', a: m1, b: tip, ra: 1.5, rb: 1.1, ramp: SKIN });
        }
      } else {
        const L = [7, 8.5, 8, 6][i];
        const m1 = add(base, add(mul(way, L * 0.55), mul(up, 0.6 - i * 0.35)));
        const tip = add(m1, add(mul(way, L * 0.45), mul(up, 1.1)));
        put(`${a}g${i}`, a, { k: 'rod', a: base, b: m1, ra: 1.4, rb: 1.25, ramp: SKIN });
        put(`${a}g${i}`, a, { k: 'rod', a: m1, b: tip, ra: 1.25, rb: 0.8, ramp: SKIN });
      }
    }
    // (sewn on: dark thread round it at the shoulder, the elbow and the wrist)
    ringOfThread(st, put, `${a}`, lerp3(sh, el, 0.3), norm(sub(el, sh)), 5.6, 8);
    ringOfThread(st, put, `${a}f`, lerp3(el, ha, 0.86), way, 3.9, 6);
  }
  // --- the seams of him already sewn: over his skull, round his neck, across his belly ---
  stitches(st, put, 'head', (k) => {
    const a = -70 + 110 * k;
    return H(2.4 + 7.6 * Math.cos(a * D), -1 + 8 * Math.sin(a * D), 4.2);
  }, 5, 1.6, THREAD_DARK, THREAD_DARK);
  ringOfThread(st, put, 'head', T.at(43.5, 0, 0), T.s, 6.4, 9);
  // --- THE SEAM he is sewing: lit thread as far as he has come; past it, only the dark line ---
  const done = d.sewn ?? 1;
  const line = (a: number, b: number, c: string): void => {
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      if (k < a || k > b) continue;
      put('trunk', 'trunk', { k: 'dot', p: seamAt(d, n, k), c, facing: sub(seamAt(d, n, k), trunkOf(d, n).at(6 + 28 * k, 0, 0)) });
    }
  };
  line(0, 1, THREAD_DARK);
  const N = 8;
  // (each stitch drawn on his skin: thick, slanting across the seam, the last ones still hot)
  for (let i = 0; i < N; i++) {
    const k = (i + 0.5) / N;
    if (k > done) continue;
    const a = seamAt(d, n, k - 0.03, -24);
    const b = seamAt(d, n, k + 0.03, 20);
    const hot = 1 - Math.min(1, (done - k) * 2);
    const c = hot > 0.6 ? FLAME[3] : FLAME[2];
    const along = Math.abs(st.at(b)[0] - st.at(a)[0]) < Math.abs(st.at(b)[1] - st.at(a)[1]);
    for (let j = 0; j <= 14; j++) {
      const q = lerp3(a, b, j / 14);
      put('trunk', 'trunk', { k: 'dot', p: q, c, facing: st.eye, ...(along ? { c2: hot > 0.6 ? FLAME[2] : FLAME[1] } : {}) });
    }
    put('glow', 'glow', { k: 'glow', p: seamAt(d, n, k), c: SOCKET, r: 5, a: (0.16 + 0.16 * hot) * (d.sit > 45 ? 0.3 : 1) });
  }
  // --- his eyes: shut, a dark line; open, hot pink, burning in the dark under his brow (the one toward the eye: his face is seen from its side) ---
  {
    const e = H(0.4, 6.2, 5.2);
    const [ex, ey] = st.at(e);
    const x0 = Math.floor(ex);
    const y0 = Math.floor(ey);
    const dir = st.seen([1, 0, 0])[0] > 0 ? 1 : -1;
    const at = (dx: number, dy: number, c: string): void => put('eye', 'eye', { k: 'mote', p: spot(st, e, x0 + dx * dir - ex + 0.5, y0 + dy - ey + 0.5), c, size: 1 });
    if (d.eyes < 0.1) {
      if (d.sit < 45) for (let i = -1; i <= 1; i++) at(0, i, '#241c2e');
      else for (let i = -1; i <= 2; i++) at(i, 0, '#241c2e');
    } else {
      // (wide, white-hot in its middle, fire licking back out of its corner)
      const rows = d.eyes > 0.6 ? ['.kkkkk.', 'k2344 3k'.replace(' ', ''), 'k344443', 'k134431', '.k1221.'] : ['.......', '.kkkkk.', 'k234432', '.k1221.', '.......'];
      const col: Record<string, string> = { k: INK, 1: FLAME[1], 2: FLAME[2], 3: FLAME[3], 4: '#fffbe8' };
      rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') at(i - 3, j - 2, col[ch]); }));
      const fl = Math.sin((d.t ?? 0) * 23);
      if (d.eyes > 0.6 && d.sit > 45) for (let i = 0; i < 6 + 2 * fl; i++) at(-4 - Math.floor(i * 0.8), -1 - Math.floor(i * 0.7), i < 2 ? FLAME[3] : i < 5 ? FLAME[2] : FLAME[1]);
      put('glow', 'glow', { k: 'glow', p: e, c: SOCKET, r: (13 + fl) * d.eyes, a: 0.42 * d.eyes });
    }
  }
}
const spot = screenStep;
/** Thick dark thread round a limb: short stitches across a line round it. */
function ringOfThread(st: Stage, put: Put, part: string, c: V3, way: V3, r: number, count: number): void {
  const a = norm(cross(way, [0.31, 0.2, 0.93]), [0, 1, 0]);
  const b = norm(cross(way, a));
  for (let i = 0; i < count * 5; i++) {
    const t = (i / (count * 5)) * Math.PI * 2;
    const out = add(mul(a, Math.cos(t)), mul(b, Math.sin(t)));
    const long = i % 5 === 0 ? 2 : 0;
    for (let j = -long; j <= long; j++) put(part, part, { k: 'dot', p: add(c, add(mul(out, r), mul(way, j * 0.8))), c: THREAD_DARK, facing: out });
  }
  void st;
}
function stitches(_st: Stage, put: Put, part: string, at: (k: number) => V3, count: number, long: number, line: string, cross1: string): void {
  for (let i = 0; i <= count * 5; i++) {
    const k = i / (count * 5);
    const p = at(k);
    const w = norm(sub(at(Math.min(1, k + 0.02)), at(Math.max(0, k - 0.02))));
    put(part, part, { k: 'dot', p, c: line, facing: _st.eye });
    if (i % 5 === 2) for (const j of [-2, -1, 1, 2]) {
      const s: V3 = norm(cross(w, _st.eye));
      put(part, part, { k: 'dot', p: add(p, mul(s, j * long * 0.5)), c: cross1, facing: _st.eye });
    }
  }
}

// ---------------------------------------------------------------------------------------------
// ITS TIMES (seconds from when the scene takes over from his waiting, at the pull's widest)

/** His waiting: once round, from the thread tight to the thread tight. */
export const WAIT_LONG = 2.2;
/** One more stitch, slower: the needle at the flesh, through; the pull; tight; cut. */
export const PRICK = 0.7;
export const PULL = 0.8;
export const TIGHT = 1.7;
export const CUT = 1.85;
/** The dead man: his eyes; he sits up; his arm; it points, held; he falls back. */
export const EYES = 2.4;
export const SIT = 2.62;
export const SAT = 3.04;
export const ARM = 3.0;
export const POINTS = 3.22;
export const HOOD = 3.5;
export const FALL = 4.15;
export const FELL = 4.4;
/** The slab goes down; he goes up; his line; the staff called and caught; he comes into his fight's stand. */
export const SINK = 4.4;
export const SUNK = 5.75;
export const RISE = 4.3;
export const RISEN = 5.55;
export const SAY = 4.8;
export const VOICE = 2.3;
export const CALL = 5.3;
export const CAUGHT = 5.65;
export const SETTLE = 6.15;
export const SCENE_LONG = 7.0;

// ---------------------------------------------------------------------------------------------
// HIM

/** Where he goes to as the dead man sits up: round the slab's end to its far side, behind its shoulder; and where his fight takes him up: along the slab, and to the side away from the eye: a whole number of the picture's dots from where he sews. */
export const DOTS: readonly [number, number] = [50, 18];
export const BEHIND: readonly [number, number] = [DOTS[0] / 1.1547005383792515, DOTS[1] / 0.5773502691896257];
export const NEEDLE = 27;
const NEEDLE_RAMP: Ramp = ['#a08a98', '#d2c0c4', '#fff4e0', '#fffbe8', '#fffbe8'];
const FM_AT = 0.33;

/** A moment of him: angles positive toward the eye; places [along the slab, away from the eye, up]. `F` his hand away from the eye (he sews with it), `N` the one toward it. */
interface Key {
  t: number;
  x?: number; f?: number; z?: number;
  yaw?: number; pitch?: number; tip?: number; bend?: number; twist?: number; hunch?: number;
  turn?: number; up?: number;
  F?: V3; N?: V3; eF?: V3; eN?: V3;
  /** The way the needle points. */
  nd?: V3;
  gale?: number; pt?: number; draw?: number; wing?: number;
}
type Full = Required<Omit<Key, 't'>>;
const NUM = ['x', 'f', 'z', 'yaw', 'pitch', 'tip', 'bend', 'twist', 'hunch', 'turn', 'up', 'gale', 'pt', 'draw', 'wing'] as const;
const VEC = ['F', 'N', 'eF', 'eN', 'nd'] as const;
const BASE_KEY: Full = { x: 0, f: 0, z: 8, yaw: 10, pitch: 10, tip: 0, bend: 10, twist: 0, hunch: 20, turn: 30, up: -30, F: [10, 6, 70], N: [30, -4, 57], eF: [-0.6, 0.8, 0], eN: [-0.3, -0.8, -0.5], nd: [1, 0, -1], gale: 0.1, pt: 0.75, draw: 0.3, wing: 0 };
const filled = (keys: readonly Key[], from: Full = BASE_KEY): (Full & { t: number })[] => {
  let was: Full = from;
  return keys.map((k) => { const { t, ...rest } = k; was = { ...was, ...rest }; return { ...was, t }; });
};
const atKeys = (keys: readonly (Full & { t: number })[], t: number): Full => {
  const ts = keys.map((k) => k.t);
  const o: Record<string, unknown> = {};
  for (const k of NUM) o[k] = along1(ts, keys.map((q) => q[k]), t);
  for (const k of VEC) o[k] = [0, 1, 2].map((i) => along1(ts, keys.map((q) => q[k][i]), t));
  return o as unknown as Full;
};
/** THE PULL AT ITS WIDEST: drawn up, his far shoulder thrown back after the hand, his hood still down over the work, below the thread. */
const WIDE: Omit<Key, 't'> = { x: -5, z: 15, yaw: 14, pitch: 0, tip: 12, bend: 3, twist: -26, hunch: 22, turn: 34, up: -34, F: [-27, 13, 101], N: [28, -9, 58], eF: [-0.7, 0.3, -0.5], nd: [-0.84, 0.1, 0.55], gale: 0.25 };
/** THE NEEDLE AT THE FLESH: bent right down over it. */
const DOWN: Omit<Key, 't'> = { x: 6, z: 6, yaw: 16, pitch: 15, tip: 0, bend: 17, twist: 4, hunch: 32, turn: 34, up: -40, F: [27, 5, 72], N: [32, -9, 58], eF: [-0.6, 0.7, 0.35], nd: [0.62, -0.2, -0.76], gale: 0.05 };
const PRICKED: Omit<Key, 't'> = { ...DOWN, z: 4.5, bend: 20, F: [31, -3.5, 61] };
const WAIT = filled([
  { t: 0, ...WIDE },
  { t: 0.16, ...WIDE, F: [-26, 13, 101.5] },
  // (his back comes down first, the hand after it)
  { t: 0.55, x: 1, z: 9, pitch: 9, bend: 12, twist: -8, hunch: 28, tip: 5, F: [4, 14, 92], nd: [0.3, 0.1, -0.2] },
  { t: 0.88, ...DOWN },
  { t: 1.02, ...PRICKED },
  { t: 1.14, ...PRICKED, F: [31, 2, 67], nd: [0.2, 0, 0.1] },
  // (and the pull: hips and back begin it, the arm goes last and furthest)
  { t: 1.45, x: 0, z: 10, pitch: 7, bend: 10, twist: -10, hunch: 26, tip: 5, F: [12, 8, 82], nd: [-0.6, 0.1, 0.5] },
  { t: 1.85, x: -5.5, z: 15.5, pitch: -1, bend: 2, twist: -25, hunch: 22, tip: 12, F: [-20, 13, 98], nd: [-0.82, 0.1, 0.55] },
  { t: WAIT_LONG, ...WIDE },
]);
const [bx, bf] = BEHIND;
const SCENE = filled([
  { t: 0, ...WIDE },
  { t: 0.1, ...WIDE },
  { t: 0.38, x: 1, z: 9, pitch: 9, bend: 12, twist: -8, hunch: 28, tip: 5, F: [4, 14, 92], nd: [0.3, 0.1, -0.2] },
  { t: 0.58, ...DOWN },
  { t: PRICK, ...PRICKED },
  { t: PULL, ...PRICKED, F: [31, 2, 67], nd: [0.2, 0, 0.1] },
  { t: 1.15, x: 0, z: 10, pitch: 7, bend: 10, twist: -10, hunch: 26, tip: 5, F: [12, 8, 82], nd: [-0.6, 0.1, 0.5] },
  { t: 1.5, x: -5.5, z: 15.5, pitch: -1, bend: 2, twist: -25, hunch: 22, tip: 12, F: [-20, 13, 98], nd: [-0.82, 0.1, 0.55] },
  { t: TIGHT, ...WIDE, F: [-28, 13, 102] },
  // (his other hand up to the thread, and through it)
  { t: CUT - 0.05, ...WIDE, F: [-28, 13, 102], N: [18, -4, 74], draw: 0 },
  { t: CUT + 0.03, ...WIDE, F: [-29, 14, 103], N: [22, -7, 80], draw: 0.9 },
  // (silence: he stays so, only the hand sinking)
  { t: CUT + 0.32, x: -3, z: 12, twist: -12, tip: 6, F: [-16, 14, 90], N: [24, -8, 66], nd: [-0.9, 0.1, -0.1], draw: 0.4, gale: 0.05 },
  { t: EYES + 0.05, x: -2, z: 11, twist: -6, tip: 3, bend: 6, F: [-9, 14, 68], nd: [-0.6, 0.1, -0.8], N: [22, -8, 62], up: -30 },
  // (round the end of it, upright, gliding, as the dead man rises: raising him with his hands)
  { t: SIT + 0.14, x: -4, f: 13, z: 12, yaw: 4, pitch: 4, bend: 6, twist: 0, tip: 0, hunch: 12, turn: 14, up: -12, F: [10, 26, 78], N: [16, 2, 64], nd: [-0.4, 0, -0.9], gale: 0.5, eF: [-0.4, 0.8, -0.4] },
  { t: SIT + 0.44, x: 14, f: bf - 1, z: 13, yaw: 12, pitch: 7, bend: 8, turn: 6, up: -4, F: [31, bf + 12, 72], N: [32, bf - 14, 62], gale: 0.7 },
  { t: SIT + 0.8, x: bx - 1, f: bf, z: 12, yaw: 22, pitch: 9, bend: 12, hunch: 10, turn: -8, up: -18, F: [bx + 15, bf + 12, 62], N: [bx + 13, 15, 60], gale: 0.2, draw: 0.5 },
  { t: HOOD - 0.02, x: bx, turn: -8, up: -18, gale: 0.05 },
  // (only his hood: along the finger, to you)
  { t: HOOD + 0.28, turn: 36, up: 4, pt: 1 },
  { t: FALL - 0.02, turn: 37, up: 4 },
  // (he lets go of it; his hands fall wide and low, and he begins to go up)
  { t: FALL + 0.26, x: bx, z: 9, yaw: 38, pitch: 5, bend: 9, hunch: 8, turn: 42, up: -8, F: [bx + 15, bf - 2, 44], N: [bx - 15, bf - 14, 40], eF: [0.7, 0, -0.5], eN: [-0.7, -0.2, -0.5], draw: 0.35, wing: 0.55, gale: 0.1 },
  { t: 4.95, x: bx, z: 17, yaw: 50, pitch: -1, bend: 0, hunch: 0, turn: 50, up: -2, F: [bx + 23, bf - 8, 63], N: [bx - 23, bf - 14, 58], wing: 1, gale: 0.35 },
  { t: RISEN, x: bx, z: 25, yaw: 50, pitch: -6, bend: -7, turn: 50, up: 3, F: [bx + 25, bf - 7, 84], N: [bx - 25, bf - 12, 80], eF: [0.5, -0.2, -0.9], eN: [-0.5, -0.2, -0.9], draw: 0.1, wing: 1, gale: 0.6 },
  { t: SETTLE, z: 23, F: [bx + 24, bf - 7, 81], N: [bx - 24, bf - 12, 78], gale: 0.3 },
]);

interface Him { q: Posed; s: Skeleton; k: Full }
const handAt = (s: Skeleton, left: boolean): V3 => (left ? s.handL : s.handR);
const elbowAt = (s: Skeleton, left: boolean): V3 => (left ? s.elbowL : s.elbowR);
const mixN = (a: number, b: number, k: number): number => a + (b - a) * k;
/** His fight's stand, as it begins, where his fight takes him up. */
function standOf(n: number): { q: Posed; s: Skeleton } {
  const q0 = posedOfMob(fleshmancerActionMob(), 'stand', 0);
  const q = { ...q0, px: q0.px + bx, py: q0.py - n * bf } as Posed;
  return { q, s: solve(FM_BODY, q) };
}
/** How far he has come into his fight's stand. */
const settled = (t: number): number => smooth((t - SETTLE) / (SCENE_LONG - 0.06 - SETTLE));
const smooth = (u: number): number => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };
/** He, `t` seconds into his waiting or the scene; `pinch`: what `F` says is where the needle is held. */
export function himAt(move: 'idle' | 'scene', t: number, view: SewView): Him {
  const n = nearOf(view);
  const k = atKeys(move === 'idle' ? WAIT : SCENE, t);
  const w = (v: V3): V3 => [v[0], -n * v[1], v[2]];
  const farLeft = n < 0;
  const poseWith = (F: V3): Posed => {
    const N = w(k.N);
    const [L, R] = farLeft ? [F, N] : [N, F];
    const [eL, eR] = farLeft ? [w(k.eF), w(k.eN)] : [w(k.eN), w(k.eF)];
    const q = {
      ...FM_REST, prop: 0, pEl: 0, pAz: 0, px: k.x, py: -n * k.f, pz: FM_REST.pz + k.z, yaw: n * k.yaw, pitch: k.pitch, roll: -n * k.tip, bend: k.bend, twist: n * k.twist, side: 0, hunch: k.hunch, shrug: 0,
      faceTurn: n * k.turn, faceUp: k.up, faceTilt: 0, draw: k.draw, gale: k.gale, pt: k.pt,
      lhIn: 2, lhx: L[0], lhy: L[1], lhz: L[2], rhIn: 2, rhx: R[0], rhy: R[1], rhz: R[2],
    } as Posed;
    q.le = elbowFor(FM_BODY, q, true, norm(eL));
    q.re = elbowFor(FM_BODY, q, false, norm(eR));
    return q;
  };
  const c = move === 'scene' ? settled(t) : 0;
  let q = poseWith(w(k.F));
  let s = solve(FM_BODY, q);
  if (c > 0) {
    const st = standOf(n);
    const o = { ...q } as unknown as Record<string, number>;
    const a = { hunch: 0, shrug: 0, ...q } as unknown as Record<string, number>;
    const b = { hunch: 0, shrug: 0, ...st.q } as unknown as Record<string, number>;
    for (const f of Object.keys(a)) if (typeof a[f] === 'number' && typeof b[f] === 'number' && !['lhIn', 'rhIn', 'prop', 'wAz', 'wEl'].includes(f)) o[f] = mixN(a[f], b[f], c);
    const L = lerp3(s.handL, st.s.handL, c);
    const R = lerp3(s.handR, st.s.handR, c);
    const pole = (x: Skeleton, left: boolean): V3 => norm(sub(elbowAt(x, left), mul(add(left ? x.shoulderL : x.shoulderR, handAt(x, left)), 0.5)));
    const eL = norm(lerp3(pole(s, true), pole(st.s, true), c));
    const eR = norm(lerp3(pole(s, false), pole(st.s, false), c));
    Object.assign(o, { lhIn: 2, rhIn: 2, lhx: L[0], lhy: L[1], lhz: L[2], rhx: R[0], rhy: R[1], rhz: R[2] });
    q = o as unknown as Posed;
    q.le = elbowFor(FM_BODY, q, true, eL);
    q.re = elbowFor(FM_BODY, q, false, eR);
    s = solve(FM_BODY, q);
  }
  return { q, s, k };
}
/** Whether the needle is in his hand; it goes up his sleeve as he goes round behind the dead man. */
const hasNeedle = (move: string, t: number): boolean => move === 'idle' || t < SIT + 0.06;
/** Where his fingers close on the needle, past his wrist. */
export function pinchOf(h: Him, n: number): V3 {
  const left = n < 0;
  return add(handAt(h.s, left), mul(norm(sub(handAt(h.s, left), elbowAt(h.s, left))), 6.2));
}
export function needleAt(h: Him, n: number): { eye: V3; tip: V3; way: V3 } {
  const way = norm([h.k.nd[0], -n * h.k.nd[1], h.k.nd[2]], [1, 0, 0]);
  const at = pinchOf(h, n);
  return { eye: add(at, mul(way, -NEEDLE * FM_AT)), tip: add(at, mul(way, NEEDLE * (1 - FM_AT))), way };
}
const hexMix = (a: string, b: string, k: number): string => {
  const A = rgba(a);
  const B = rgba(b);
  return `#${[0, 1, 2].map((i) => Math.round(A[i] + (B[i] - A[i]) * k).toString(16).padStart(2, '0')).join('')}`;
};
const rampMix = (a: Ramp, b: Ramp, k: number): Ramp => a.map((c, i) => hexMix(c, b[i], k)) as unknown as Ramp;
/** His cloth in the light of his work: the same hues, lit. */
const LIT: { robe: Ramp; hood: Ramp; mantle: Ramp; lining: Ramp } = {
  robe: ['#2a1030', '#331238', '#5a1e60', '#a03c8c', '#c25aa6'], hood: ['#241030', '#2e123a', '#4c1a56', '#8a3680', '#b4559c'],
  mantle: ['#34123a', '#451650', '#7c2870', '#c44a9e', '#e67abc'], lining: ['#4a1040', '#4a1040', '#a02a70', '#d84a90', '#f07ab0'],
};
/** His hand with the needle in it: the thumb and first finger closed on it, the other three lifted and fanned off it. */
function needleHand(st: Stage, put: Put, h: Him, n: number, part: string): void {
  const left = n < 0;
  const w: P2 = [...st.at(handAt(h.s, left))] as P2;
  const e: P2 = [...st.at(elbowAt(h.s, left))] as P2;
  const g: P2 = [...st.at(pinchOf(h, n))] as P2;
  const way = unit2([w[0] - e[0], w[1] - e[1]]);
  const pix = new Map<number, string>();
  const across: P2 = [-way[1], way[0]];
  const up = across[1] < 0 ? 1 : -1;
  for (let a = -0.5; a <= 3; a += 0.5) for (let b = -1.6; b <= 1.6; b += 0.5) {
    const p = add2(add2(w, way, a), across, b);
    pix.set((Math.floor(p[1]) + 2048) * 4096 + Math.floor(p[0]) + 2048, b * up > 0.4 ? PALE.H : PALE.L);
  }
  const kn = add2(w, way, 3);
  for (const [i, deg, long] of [[0, 34, 8], [1, 58, 8.5], [2, 84, 7]] as const) {
    const base = add2(kn, across, up * (0.6 + i * 0.7));
    const d0 = rot2(way, up * deg);
    const mid = add2(base, d0, long * 0.55);
    const tip = add2(mid, rot2(d0, -up * 34), long * 0.45);
    linePix(pix, base, mid, () => PALE.H);
    linePix(pix, mid, tip, (k) => (k > 0.5 ? FLAME[3] : PALE.H));
  }
  linePix(pix, add2(kn, across, up * 0.8), g, () => PALE.H);
  linePix(pix, add2(kn, across, -up * 1.2), g, () => PALE.L);
  stamp(st, put, part, part, pix, add(handAt(h.s, left), mul(st.eye, 2.5)));
}
/** HIS SLEEVES HANGING LIKE WINGS as his arms open: cloth let down from the whole of each arm to a ragged edge, pleated, its lining between. */
function wings(put: Put, s: Skeleton, k: number, t: number, robe: Ramp, lining: Ramp): void {
  if (k < 0.04) return;
  for (const left of [true, false]) {
    const sh = left ? s.shoulderL : s.shoulderR;
    const el = elbowAt(s, left);
    const ha = lerp3(el, handAt(s, left), 0.78);
    const part = `sleeve${left ? 'L' : 'R'}`;
    const N = 13;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const p = u < 0.5 ? lerp3(sh, el, u * 2) : lerp3(el, ha, u * 2 - 1);
      const long = (9 + 22 * Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.62) + (i % 3) * 2.6) * k;
      const in1 = norm(sub([s.pelvis[0], s.pelvis[1], 0], [p[0], p[1], 0]));
      const sw = Math.sin(t * 5 + i * 0.9) * 1.1;
      const end = add(p, [in1[0] * long * 0.16 + sw * u, in1[1] * long * 0.16, -long]);
      put(part, part, { k: 'rod', a: p, b: end, ra: 1.7, rb: 1.0, ramp: i % 3 === 1 ? lining : robe });
    }
  }
}
/** HIS STAFF by itself, its grip at `grip`, leaning `lean` degrees along the slab: painted as his fight's is, and only it kept. */
export const STAFF_GRIP: V3 = [-40, 12, 29.6];
function staffBits(st: Stage, grip: V3, lean: number, t: number, flare: number): Bit[] {
  const q0 = { ...FM_REST, pAz: 0, prop: 0, pt: flare, wEl: 90 - Math.abs(lean), wAz: lean < 0 ? 180 : 0 } as Posed;
  const s0 = solve(FM_BODY, q0);
  const q = { ...q0, px: q0.px + grip[0] - s0.handR[0], py: q0.py + grip[1] - s0.handR[1], pz: q0.pz + grip[2] - s0.handR[2] } as Posed;
  const s = solve(FM_BODY, q);
  const sk = staffOf(s).skull;
  return withFmLook(FM_ACT_LOOK, () => fleshmancerBits(st, momentAt(s, q, t)))
    .filter((b) => ['staff', 'skull', 'fire'].includes(b.part) || (b.shape.k === 'glow' && len(sub(b.shape.p, sk)) < 22))
    .map((b) => (['staff', 'skull'].includes(b.part) ? { ...b, part: `own-${b.part}`, piece: 'own' } : b));
}
const momentAt = (s: Skeleton, q: Posed, t: number, come: V3 = [0, 0, 0]): Moment => ({ s, q, t, come, wind: 0, blur: false, glint: 0, bare: false, skull: false }) as unknown as Moment;

// ---------------------------------------------------------------------------------------------
// THE DEAD MAN AND THE SLAB, MOMENT BY MOMENT

const LAST = 0.86;
const NEXT = 0.97;
const lin = (t: number, a: number, b: number): number => Math.max(0, Math.min(1, (t - a) / (b - a)));
export function deadAt(move: 'idle' | 'scene', t: number): { d: Dead; sink: number } {
  if (move === 'idle') return { d: { sit: 0, point: 0, eyes: 0, sewn: LAST, t }, sink: 0 };
  // (up like a lid on its hinge: one even turn, stopped dead; only at its very start a hair of ease)
  const up = lin(t, SIT, SAT);
  const down = lin(t, FALL, FELL) ** 2;
  const arm = lin(t, ARM, POINTS) ** 1.6;
  const sit = 86 * (up < 0.12 ? (up * up) / 0.24 + up * 0.5 : up) * (1 - down);
  // (a jar as he stops, one frame over and back)
  const jar = t >= POINTS && t < POINTS + 0.09 ? Math.sin(((t - POINTS) / 0.09) * Math.PI) * 0.03 : 0;
  return {
    d: { sit, point: Math.max(0, arm + jar) * (1 - Math.min(1, down * 1.3)), eyes: t < EYES ? 0 : t < EYES + 0.07 ? 0.5 : t < FALL + 0.12 ? 1 : 0, jaw: 0.7 * lin(t, SAT - 0.1, SAT + 0.1) * (1 - down), sewn: t < PULL ? LAST : 1, look: 20 + 26 * lin(t, SIT, SAT), t: Math.floor(t * 10) / 10 },
    sink: 74 * lin(t, SINK, SUNK) ** 1.5,
  };
}

// ---------------------------------------------------------------------------------------------
// PAINTING

export interface SewPainted {
  px: Px;
  lights: Light[];
  ax: number;
  ay: number;
}
/** A stage whose floor swallows what is under it (the slab going down): call `cut` once all is painted on it, before `whole`. */
function sunkStage(view: SewView, on: boolean): { st: Stage; cut: (names: string[]) => void } {
  const st0 = sewStage(view);
  if (!on) return { st: st0, cut: () => undefined };
  const sheets: Sheet[] = [];
  const st: Stage = { ...st0, part: (w) => { const p = st0.part(w); sheets.push(p); return p; } };
  const [ox, oy] = st0.at([0, 0, 0]);
  const bz = st0.back[2];
  return {
    st,
    cut: (names) => {
      sheets.forEach((p, i) => { const lead = names[i] === 'sheet' || names[i] === 'x-sheet' ? SHEET_LEAD : 0; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
        if (!p.has(x, y)) continue;
        if (bz[0] * (x + 0.5 - ox) + bz[1] * (y + 0.5 - oy) + bz[2] * (p.nearAt(x, y) - lead) < 0) p.erase(x, y);
      } });
    },
  };
}
const lowered = (b: Bit, by: number): Bit => {
  if (!by) return b;
  const v = (p: V3): V3 => [p[0], p[1], p[2] - by];
  const h = b.shape as unknown as Record<string, unknown>;
  const o: Record<string, unknown> = { ...h };
  for (const k of ['a', 'b', 'c', 'p']) { const q = h[k] as V3 | undefined; if (Array.isArray(q) && typeof q[0] === 'number') o[k] = v(q); }
  if (Array.isArray(h.rings)) o.rings = (h.rings as Ring[]).map((r) => ({ ...r, c: v(r.c), ...(r.pts ? { pts: r.pts.map(v) } : {}) }));
  return { ...b, shape: o as unknown as Bit['shape'] };
};
const over = (under: Px, top: Px): Px => {
  const out = new Px(under.w, under.h);
  out.d.set(under.d);
  for (let i = 0; i < out.d.length; i += 4) {
    const a = top.d[i + 3] / 255;
    if (a <= 0) continue;
    const b = out.d[i + 3] / 255;
    const all = a + b * (1 - a);
    for (let j = 0; j < 3; j++) out.d[i + j] = Math.round((top.d[i + j] * a + out.d[i + j] * b * (1 - a)) / all);
    out.d[i + 3] = Math.round(all * 255);
  }
  return out;
};
const slabOnly = (view: SewView, sink: number): Px => {
  const { st, cut } = sunkStage(view, sink > 0);
  const bits: Bit[] = [];
  slabBits((part, piece, shape) => bits.push({ part, piece, shape }), nearOf(view));
  paintBits(st, bits.map((b) => lowered(b, sink)), [SLAB.x0, 0, 10]);
  cut(partOrder(bits));
  return st.whole(null);
};
/** What is stone, or the dead man's, taken out of `px`: every pixel one of `hide`'s parts won, and the edge of light round them alone. */
function without(px: Px, won: Int16Array, hidden: (k: number) => boolean, keepOver: Px): void {
  const W = px.w;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x;
    if (keepOver.d[k * 4 + 3] > 0) continue;
    let out = false;
    if (won[k] >= 0) out = hidden(k);
    else {
      let any = false;
      let near = false;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const q = (y + dy) * W + x + dx;
        if (x + dx < 0 || x + dx >= W || y + dy < 0 || y + dy >= px.h || won[q] < 0) continue;
        any = true;
        if (!hidden(q)) near = true;
      }
      out = any && !near;
    }
    if (out) px.d[k * 4 + 3] = 0;
  }
}
/** THE SLAB AND THE DEAD MAN ON IT, a picture of their own; null once they are under the floor. The slab has no edge of light: it is stone. */
export function paintDead(move: 'idle' | 'scene', t: number, view: SewView): SewPainted | null {
  const n = nearOf(view);
  const { d, sink } = deadAt(move, t);
  if (move === 'scene' && t >= SUNK) return null;
  const { st, cut } = sunkStage(view, sink > 0);
  const bits: Bit[] = [];
  slabBits((part, piece, shape) => bits.push({ part, piece, shape }), n);
  deadBits(st, (part, piece, shape) => bits.push({ part, piece, shape }), d, n);
  const low = bits.map((b) => lowered(b, sink)).filter((b) => !(b.shape.k === 'glow' && b.shape.p[2] < 0) && !(b.shape.k === 'mote' && b.shape.p[2] < 0));
  const lights = paintBits(st, low, [HIP[0], 0, 40]);
  cut(partOrder(low));
  let ids: Int16Array = new Int16Array(0);
  const px = st.whole(ENEMY_RIM, (x) => (ids = x.slice()));
  const names = partOrder(low);
  without(px, ids, (k) => ['slab', 'lip'].includes(names[ids[k]]), st.over);
  const can = SEW_CANVAS;
  return { px: over(slabOnly(view, sink), px), lights, ax: view === 'side' ? can.ax : can.w - can.ax, ay: can.ay };
}
/** The thread from `a` to `b`, `slack` of it hanging: its points on the screen. */
function threadLine(st: Stage, a: V3, b: V3, slack: number): [number, number][] {
  const out: [number, number][] = [];
  const [ax, ay] = st.at(a);
  const [bx0, by0] = st.at(b);
  const L = Math.max(2, Math.ceil(Math.hypot(bx0 - ax, by0 - ay) + slack));
  for (let i = 0; i <= L * 2; i++) {
    const k = i / (L * 2);
    const x = Math.floor(ax + (bx0 - ax) * k);
    const y = Math.floor(ay + (by0 - ay) * k + 4 * slack * k * (1 - k));
    const was = out[out.length - 1];
    if (!was || was[0] !== x || was[1] !== y) out.push([x, y]);
  }
  return out;
}
const HIS = new Set(['robe', 'hood', 'mantle', 'trim', 'collar', 'opening', 'tail0', 'tail1', 'tail2', 'sleeveL', 'sleeveR', 'armL', 'armR', 'handL', 'handR', 'needle']);
/** HIM, his needle, the thread and his staff, as they are seen past the slab and the dead man: what these hide of him taken out. */
export function paintHim(move: 'idle' | 'scene', t: number, view: SewView, bare = false): SewPainted {
  const n = nearOf(view);
  const h = himAt(move, t, view);
  const was = himAt(move, Math.max(0, t - FR), view);
  const { d, sink } = deadAt(move, t);
  const gone = move === 'scene' && t >= SUNK;
  const { st, cut } = sunkStage(view, sink > 0 && !gone);
  const set = move === 'scene' ? settled(t) : 0;
  const lit = 1 - set;
  const cloth = 0.6 * lit;
  // (his fires' own time: round once in his waiting, so that it goes round without a seam)
  const ft = (t / WAIT_LONG) * 3.6;
  const held = move === 'scene' && t >= CAUGHT - 1e-6;
  const farLeft = n < 0;
  const mine = farLeft ? 'handL' : 'handR';
  const needle = hasNeedle(move, t);
  const ramps = { robe: rampMix(FM_ROBE, LIT.robe, cloth), hood: rampMix(FM_HOOD, LIT.hood, cloth), mantle: rampMix(FM_MANTLE, LIT.mantle, cloth), lining: rampMix(FM_LINING, LIT.lining, cloth) };
  const flare = move === 'idle' ? 0.15 : t < CALL ? 0.15 + 0.35 * lin(t, EYES, SAT) : 1 - 0.0 * t;
  const q = { ...h.q } as Posed;
  const R0 = standOf(n).q;
  if (held) {
    // (caught: his staff in his hand as his fight has it, its skull roaring and dying back)
    q.wAz = R0.wAz;
    q.wEl = R0.wEl;
    q.pt = mixN(1, R0.pt, set);
    q.pAz = mixN(0, R0.pAz, smooth(lin(t, SETTLE - 0.1, SCENE_LONG - 0.25)));
    q.gale = Math.max(q.gale, 0.9 * (1 - lin(t, CAUGHT, CAUGHT + 0.35)));
  }
  const s = solve(FM_BODY, q);
  const look = held ? { ...FM_ACT_LOOK, ramps } : { ...FM_ACT_LOOK, bare: true, ramps };
  const come = t >= FR ? sub(h.s.pelvis, was.s.pelvis) : ([0, 0, 0] as V3);
  const bits: Bit[] = [];
  const occl: Bit[] = [];
  if (!gone) {
    slabBits((part, piece, shape) => occl.push({ part: `x-${part}`, piece, shape }), n);
    deadBits(st, (part, piece, shape) => { if (!['glow', 'mote'].includes(shape.k)) occl.push({ part: `x-${part}`, piece, shape }); }, d, n);
    bits.push(...occl.map((b) => lowered(b, sink)));
  }
  let him = withFmLook(look, () => fleshmancerBits(st, momentAt(s, q, ft, come))).filter((b) => !(needle && b.part === mine));
  if (!gone && n * s.pelvis[1] < -20) him = him.filter((b) => !(b.shape.k === 'glow' && b.shape.p[2] < 5));
  bits.push(...him);
  const put: Put = (part, piece, shape) => bits.push({ part, piece, shape });
  wings(put, s, h.k.wing * (1 - set), t, ramps.robe, ramps.lining);
  // --- his staff: standing by itself; called, it comes to his hand in one sweep, tipped into its flight ---
  if (!held) {
    const from: V3 = [STAFF_GRIP[0], -n * STAFF_GRIP[1], STAFF_GRIP[2]];
    if (move === 'scene' && t > CALL) {
      const u = lin(t, CALL, CAUGHT) ** 1.7;
      const to = himAt('scene', CAUGHT, view).s.handR;
      const p = add(lerp3(from, to, u), [0, -n * 16 * Math.sin(Math.PI * u), (n < 0 ? 16 : 12) * Math.sin(Math.PI * u)]);
      bits.push(...staffBits(st, p, 38 * Math.sin(Math.PI * u ** 0.8), ft, 1));
    } else bits.push(...staffBits(st, add(from, [0, 0, move === 'scene' ? 5 * smooth(lin(t, RISE, CALL)) : 0]), 0, ft, flare));
  }
  const nd = needleAt(h, n);
  if (needle) {
    put('needle', 'needle', { k: 'rod', a: nd.eye, b: nd.tip, ra: 1.35, rb: 0.3, ramp: NEEDLE_RAMP });
    needleHand(st, put, h, n, mine);
  }
  const lights = paintBits(st, bits, s.pelvis);
  cut(partOrder(bits));
  let ids: Int16Array = new Int16Array(0);
  const px = st.whole(ENEMY_RIM, (x) => (ids = x.slice()));
  const names = partOrder(bits);
  without(px, ids, (k) => names[ids[k]].startsWith('x-'), st.over);
  const W = px.w;
  // --- THE THREAD, clear of his hood: behind him wherever it meets him ---
  const seg: [number, number][] = [];
  let heat = 0;
  if (needle && !bare) {
    const cutAt = move === 'scene' ? t - CUT : -1;
    const root = seamAt(d, n, move === 'scene' && t >= PULL ? NEXT : LAST);
    const span = len(sub(nd.eye, root));
    const wide = len(sub(needleAt(himAt('idle', 0, view), n).eye, seamAt({ ...d, sit: 0 }, n, LAST)));
    let pts: [number, number][];
    if (cutAt < 0) {
      const slack = Math.min(17, Math.max(0, wide - span - 1.5) * 0.42);
      pts = threadLine(st, root, nd.eye, slack);
      heat = 0.55 + 0.45 * Math.max(0, 1 - slack / 6);
    } else {
      // (cut: what is left hangs from the needle's eye, curling, and burns away)
      const left = 1 - lin(cutAt, 0.05, 0.5);
      pts = left > 0 ? threadLine(st, add(nd.eye, [6 * Math.sin(cutAt * 14) * left, 0, -30 * left]), nd.eye, 3) : [];
      heat = left;
    }
    const L = pts.length;
    pts.forEach(([x, y], i) => {
      const k = i / Math.max(1, L - 1);
      const steep = i > 0 && Math.abs(y - pts[Math.max(0, i - 2)][1]) > Math.abs(x - pts[Math.max(0, i - 2)][0]);
      const run = Math.cos((k - ((t * 1.1) % 1)) * 9);
      const set1 = (X: number, Y: number, c: string): void => {
        if (X < 0 || Y < 0 || X >= W || Y >= px.h) return;
        const id = ids[Y * W + X];
        if (id >= 0 && HIS.has(names[id])) return;
        px.set(X, Y, c);
      };
      set1(x + (steep ? 1 : 0), y + (steep ? 0 : 1), FLAME[2]);
      set1(x, y, run > 0.2 ? '#fffbe8' : FLAME[3]);
      seg.push([x, y]);
    });
    if (L > 4) for (const k of [0.2, 0.5, 0.8]) { const [x, y] = pts[Math.floor(k * (L - 1))]; lights.push({ x, y, r: 12, color: SOCKET, a: 0.26 * heat }); }
    const [nx, ny] = st.at(lerp3(nd.eye, nd.tip, 0.6));
    lights.push({ x: nx, y: ny, r: 10, color: FLAME[3], a: 0.3 });
  }
  // --- HIS WORK'S LIGHT ON HIM: on his face, his hands and the front of his robe, from below; and a stronger edge of light round him ---
  if (lit > 0.01 && !bare) {
    const src: [number, number, number][] = seg.filter((_, i) => i % 6 === 0).map(([x, y]) => [x, y, heat]);
    if (!gone) for (let i = 0; i < 6; i++) { const [x, y] = st.at(add(seamAt(d, n, i / 6), [0, 0, -sink])); src.push([x, y, 0.9 * (1 - lin(t, SINK, SUNK) * (move === 'scene' ? 1 : 0))]); }
    if (!held) { const [x, y] = st.at([STAFF_GRIP[0], -n * STAFF_GRIP[1], 72]); src.push([x, y, 0.5]); }
    const [hx, hy] = st.at(s.head);
    // (once the slab has gone down, the light of his own hands, risen with him)
    if (move === 'scene' && t > RISE) for (const p of [s.handL, s.handR]) { const [x, y] = st.at(p); src.push([x, y, 0.9 * lin(t, RISE, RISE + 0.5)]); }
    const ink = rgba(INK);
    for (let y = 0; y < px.h; y++) for (let x = 0; x < W; x++) {
      const k = y * W + x;
      const i = k * 4;
      if (!px.d[i + 3]) continue;
      if (ids[k] < 0) {
        if (px.d[i + 3] < 255 && Math.abs(x - hx) < 34 && y < hy + 34) {
          // (round his hood, his shoulders and his arms)
          const top = [1, 2].some((q) => (y + q) * W + x < ids.length && ids[(y + q) * W + x] >= 0);
          px.d[i + 3] = Math.round(mixN(px.d[i + 3], top ? 255 : 190, lit));
        }
        continue;
      }
      if (!HIS.has(names[ids[k]]) || (px.d[i] === ink[0] && px.d[i + 1] === ink[1] && px.d[i + 2] === ink[2])) continue;
      let f = 0;
      for (const [sx, sy, a] of src) {
        // (from below: what is over the light takes more of it than what is under it)
        const dy = (y - sy) * (y < sy ? 0.8 : 1.5);
        const g = a * (1 - Math.hypot(x - sx, dy) / 30);
        if (g > f) f = g;
      }
      // (in three steps, as the rest is shaded)
      const step = (f > 0.62 ? 1 : f > 0.38 ? 0.62 : f > 0.14 ? 0.3 : 0) * lit;
      if (!step) continue;
      const add1 = [54, 20, 24];
      for (let j = 0; j < 3; j++) px.d[i + j] = Math.min(255, Math.round(px.d[i + j] * (1 + 0.2 * step) + add1[j] * step));
    }
  }
  const can = SEW_CANVAS;
  return { px, lights, ax: view === 'side' ? can.ax : can.w - can.ax, ay: can.ay };
}
/** The last of the scene: his fight's stand's own first picture, where his fight takes him up (its own canvas and anchor). */
export function paintStood(view: SewView): SewPainted {
  const mob = fleshmancerActionMob();
  const can = sideCanvas(mob, view);
  const p = paintMobOn(mob, 'stand', 0, sideOn(view, can));
  return { px: p.px, lights: p.lights, ax: can.ax, ay: can.ay };
}
