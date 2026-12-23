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

import { Px } from '../engine/px';
import type { Light } from '../engine/px';
import { INK, hash } from './kit';
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME, SOCKET } from './mkit';
import { FM_BODY, FM_REST, PALE, fleshmancerBits, linePix, screenStep, stamp, staffOf, unit2, add2, rot2, withFmLook } from './fleshmancer';
import type { P2 } from './fleshmancer';
import { FM_ACT_LOOK } from './fleshmancer_action';
import { paintBits, partOrder, sphere } from './new_mobs3';
import type { Bit, Moment, Put } from './new_mobs3';
import { stage } from './skin';
import type { Ring, Stage } from './skin';
import { add, cross, dot, elbowFor, len, lerp3, mul, norm, solve, sub } from './skeleton';
import type { Bones, Posed, Skeleton, V3 } from './skeleton';
import { turnedStage } from './warrior_up';

type P = Partial<Bones>;
const D = Math.PI / 180;
export type SewView = 'side' | 'sideL';
/** Which side of y the eye is on. */
export const nearOf = (v: SewView): 1 | -1 => (v === 'side' ? -1 : 1);

export const SEW_CANVAS = { w: 340, h: 230, ax: 104, ay: 178 };
export function sewStage(v: SewView): Stage {
  const c = SEW_CANVAS;
  const deg = v === 'side' ? 45 : -135;
  const st = turnedStage(stage('front', v === 'side' ? c.ax : c.w - c.ax, c.ay, c), deg);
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
const THREAD_DARK = '#1c1226';

/** How the dead man is: how far he has sat up (0 lying, 90 upright), his arm toward the eye (0 hung over the slab's edge, 1 pointing), his eyes lit (0 shut to 1), his mouth open (0 to 1). */
export interface Dead {
  sit: number;
  point: number;
  eyes: number;
  jaw?: number;
  /** How far his seam is sewn: 0 to 1. */
  sewn?: number;
}
const HIP: V3 = [79, 0, SLAB.top + 8.5];
type Frame = { o: V3; s: V3; f: V3; at: (s: number, f: number, y: number) => V3 };
/** The dead man's trunk: `s` up his back from his hips, `f` out of his chest, y across. */
export function trunkOf(d: Dead): Frame {
  const a = d.sit * D;
  const s: V3 = [-Math.cos(a), 0, Math.sin(a)];
  const f: V3 = [Math.sin(a), 0, Math.cos(a)];
  return { o: HIP, s, f, at: (u, w, y) => add(HIP, add(add(mul(s, u), mul(f, w)), [0, y, 0])) };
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
  return trunkOf(d).at(s, Math.cos(deg * D) * (dp + out), n * Math.sin(deg * D) * (w + out));
}
/** THE SEAM he sews: down the dead man's chest from his shoulder, on the side toward the eye and up. How far along it (0 at his belly, 1 at his shoulder). */
export const seamAt = (d: Dead, n: number, k: number, off = 0): V3 => onTrunk(d, n, 6 + 28 * k, 40 - 14 * Math.sin(k * 3.1) + off, 1.2 * Math.sin(Math.max(0, k - 0.45) * 5) + 0.4);

function deadBits(st: Stage, put: Put, d: Dead, n: number): void {
  const T = trunkOf(d);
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
  put('sheet', 'sheet', { k: 'cloth', rings: sheet.map((q) => ({ ...q, c: add(q.c, mul(st.eye, 17)) })), ramp: LINEN, look: { folds: [], lift: 0.1 } });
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
  const lump = (u: number, w: number, y: number, ax: V3, skin: Ramp = SKIN): void => put('trunk', 'trunk', { k: 'ball', c: T.at(u, w, y), ax: [mul(T.s, ax[0]), mul(T.f, ax[1]), [0, ax[2], 0]], skin });
  lump(7, -0.5, 0, [7, 7, 11]);
  lump(14, 0.6, 0, [12, 10, 12.6]);
  lump(26, 0.4, 0, [13, 11.4, 16.8]);
  lump(37, -1, 0, [6.5, 6.6, 12]);
  for (const y of [-1, 1]) lump(29, 5, y * 7.8, [6.5, 7.2, 7.8]);

  // --- his head: heavy brow, broken nose, a jaw like a spade; bald, a seam over it; his face a little toward the eye ---
  const hc = T.at(55, 1.2, 0);
  put('neck', 'head', { k: 'rod', a: T.at(38, -0.5, 0), b: T.at(49, 0, 0), ra: 7, rb: 6, ramp: SKIN_B });
  const turn = 20 * D;
  const F1 = add(mul(T.f, Math.cos(turn)), [0, n * Math.sin(turn), 0]);
  const Y1 = add(mul(T.f, -Math.sin(turn)), [0, n * Math.cos(turn), 0]);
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
  for (const y of [-n, n]) {
    const near = y === n;
    const sh = T.at(33.5, 0, y * 17.5);
    const U = 23;
    const F = 22;
    let el: V3;
    let ha: V3;
    let way: V3;
    if (near) {
      const k = d.point;
      // (hung over the edge; brought up straight before him, the finger out)
      const elHang: V3 = add(sh, [16, n * 7, -7]);
      const uH = norm(sub(elHang, sh));
      const uP = norm([1, n * 0.06, 0.02]);
      const u = norm(lerp3(uH, uP, k));
      el = add(sh, mul(u, U));
      const v = norm(lerp3(norm([0.3, n * 0.06, -1]), norm([1, -n * 0.02, 0.05]), k));
      ha = add(el, mul(v, F));
      way = v;
    } else {
      // (the other along him on the slab; dropped at his side, propping him, once he sits)
      const k = Math.min(1, d.sit / 80);
      const u = norm(lerp3(norm([1, y * 0.05, -0.12]), norm([-0.35, y * 0.2, -1]), k));
      el = add(sh, mul(u, U));
      way = norm(lerp3([1, 0, -0.05], norm([0.4, y * 0.1, -0.9]), k));
      ha = add(el, mul(way, F));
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
    const up: V3 = near && d.point > 0.5 ? [0, 0, 1] : norm(cross(way, [0, y, 0]), [1, 0, 0]);
    const side: V3 = near && d.point > 0.5 ? [0, 1, 0] : [0, 1, 0];
    const palm = add(ha, mul(way, 3.4));
    const big = near ? 1 + 0.3 * d.point : 1;
    put(`${a}h`, a, { k: 'ball', c: palm, ax: [mul(way, 5 * big), mul(up, 3.8 * big), mul(side, 2.6 * big)], skin: SKIN });
    const kn = add(ha, mul(way, 7 * big));
    for (let i = 0; i < 4; i++) {
      const base = add(kn, mul(up, (2.7 - i * 1.8) * big));
      if (near && d.point > 0.5) {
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
      put('trunk', 'trunk', { k: 'dot', p: seamAt(d, n, k), c, facing: sub(seamAt(d, n, k), trunkOf(d).at(6 + 28 * k, 0, 0)) });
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
      for (const [dx, dy, c] of [[-2, -1, INK], [-1, -1, INK], [0, -1, INK], [1, -1, INK], [2, -1, INK], [-2, 0, INK], [-1, 0, FLAME[2]], [0, 0, FLAME[4]], [1, 0, FLAME[4]], [2, 0, FLAME[2]], [-1, 1, FLAME[1]], [0, 1, FLAME[3]], [1, 1, FLAME[2]], [0, 2, FLAME[1]]] as const) at(dx, dy, c);
      put('glow', 'glow', { k: 'glow', p: e, c: SOCKET, r: 7 * d.eyes, a: 0.5 * d.eyes });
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
// HIM

const BARE = { ...FM_ACT_LOOK, bare: true };
export interface Him {
  /** His bones, over his rest; his hands on the floor's axes. */
  pose: P;
  /** The way each elbow points. */
  elbowN: V3;
  elbowF: V3;
  handN: V3;
  handF: V3;
  /** The needle in his near hand: which way its point is; null without. */
  needle: V3 | null;
  /** How far each claw is closed, 0 to 1. */
  curl?: number;
}
export function himPosed(h: Him, n: number): { q: Posed; s: Skeleton } {
  const [L, R] = n > 0 ? [h.handN, h.handF] : [h.handF, h.handN];
  const [eL, eR] = n > 0 ? [h.elbowN, h.elbowF] : [h.elbowF, h.elbowN];
  const q = { ...FM_REST, pAz: 0, pEl: 0, prop: 0, ...h.pose, lhIn: 2, lhx: L[0], lhy: L[1], lhz: L[2], rhIn: 2, rhx: R[0], rhy: R[1], rhz: R[2] } as Posed;
  q.le = elbowFor(FM_BODY, q, true, norm(eL));
  q.re = elbowFor(FM_BODY, q, false, norm(eR));
  return { q, s: solve(FM_BODY, q) };
}
export const NEEDLE = 21;
/** The needle, by where his fingers have it: its eye (the thread's end) and its point. */
export const needleOf = (at: V3, way: V3): { eye: V3; tip: V3 } => ({ eye: add(at, mul(norm(way), -NEEDLE * 0.36)), tip: add(at, mul(norm(way), NEEDLE * 0.64)) });
/** Where the needle is held: at the end of his fingers, past his wrist. */
export function pinchOf(s: Skeleton, n: number): V3 {
  const [ha, el] = n > 0 ? [s.handL, s.elbowL] : [s.handR, s.elbowR];
  return add(ha, mul(norm(sub(ha, el)), 6.2));
}
const NEEDLE_RAMP: Ramp = ['#8a7a8c', '#b8a8b4', '#e8dcd8', '#fffbe8', '#fffbe8'];

function himBits(st: Stage, h: Him, n: number, t: number): { bits: Bit[]; s: Skeleton } {
  const { q, s } = himPosed(h, n);
  const m = { s, q, t, come: [0, 0, 0], wind: 0, blur: false, glint: 0, bare: false, skull: false } as unknown as Moment;
  const mine = n > 0 ? 'handL' : 'handR';
  const bits = withFmLook(BARE, () => fleshmancerBits(st, m)).filter((b) => !(h.needle && b.part === mine));
  // (his light on the floor under him: none once the slab stands between it and the eye)
  if (n * s.pelvis[1] < -20) for (let i = bits.length - 1; i >= 0; i--) { const g = bits[i].shape; if (g.k === 'glow' && g.p[2] < 5) bits.splice(i, 1); }
  if (h.needle) {
    const put: Put = (part, piece, shape) => bits.push({ part, piece, shape });
    const at = pinchOf(s, n);
    const nd = needleOf(at, h.needle);
    put('needle', 'needle', { k: 'rod', a: nd.eye, b: nd.tip, ra: 1.05, rb: 0.45, ramp: NEEDLE_RAMP });
    // HIS FINGERS: the thumb and the first closed on the needle, the other three lifted and fanned off it
    const [ha, el] = n > 0 ? [s.handL, s.elbowL] : [s.handR, s.elbowR];
    const w: P2 = [...st.at(ha)] as P2;
    const e: P2 = [...st.at(el)] as P2;
    const g: P2 = [...st.at(at)] as P2;
    const way = unit2([w[0] - e[0], w[1] - e[1]]);
    const pix = new Map<number, string>();
    const across: P2 = [-way[1], way[0]];
    const up = across[1] < 0 ? 1 : -1;
    for (let a = -0.5; a <= 3; a += 0.5) for (let b = -1.6; b <= 1.6; b += 0.5) {
      const p = add2(add2(w, way, a), across, b);
      pix.set((Math.floor(p[1]) + 2048) * 4096 + Math.floor(p[0]) + 2048, b * up > 0.4 ? PALE.L : PALE.M);
    }
    const kn = add2(w, way, 3);
    for (const [i, deg, long] of [[0, 34, 8], [1, 58, 8.5], [2, 84, 7]] as const) {
      const base = add2(kn, across, up * (0.6 + i * 0.7));
      const d0 = rot2(way, (up > 0 ? 1 : -1) * deg);
      const mid = add2(base, d0, long * 0.55);
      const tip = add2(mid, rot2(d0, (up > 0 ? -1 : 1) * 34), long * 0.45);
      linePix(pix, base, mid, () => PALE.H);
      linePix(pix, mid, tip, (k) => (k > 0.5 ? FLAME[3] : PALE.L));
    }
    linePix(pix, add2(kn, across, up * 0.8), g, () => PALE.H);
    linePix(pix, add2(kn, across, -up * 1.2), g, () => PALE.L);
    stamp(st, put, mine, mine, pix, add(ha, mul(st.eye, 2.5)));
  }
  return { bits, s };
}
/** HIS STAFF, stood by itself on its foot at `at` on the floor, its skull burning: painted as his fight's is, in his hand, and only it kept. */
function staffBits(st: Stage, at: V3, t: number, flare: number): Bit[] {
  const q0 = { ...FM_REST, pAz: 0, prop: 0, pt: flare, wEl: 90, wAz: 0 } as Posed;
  const s0 = solve(FM_BODY, q0);
  const f0 = staffOf(s0).foot;
  const q = { ...q0, px: at[0] - f0[0], py: at[1] - f0[1], pz: q0.pz + at[2] + 1.6 - f0[2] } as Posed;
  const s = solve(FM_BODY, q);
  const m = { s, q, t, come: [0, 0, 0], wind: 0, blur: false, glint: 0, bare: false, skull: false } as unknown as Moment;
  const sk = staffOf(s).skull;
  return withFmLook(FM_ACT_LOOK, () => fleshmancerBits(st, m))
    .filter((b) => ['staff', 'skull', 'fire'].includes(b.part) || (b.shape.k === 'glow' && len(sub(b.shape.p, sk)) < 22))
    .map((b) => (['staff', 'skull'].includes(b.part) ? { ...b, part: `own-${b.part}`, piece: 'own' } : b));
}

// ---------------------------------------------------------------------------------------------
// THE WHOLE OF A MOMENT

export interface Shot {
  him: Him;
  dead: Dead | null;
  staff: V3;
  flare: number;
  /** The thread: from which stitch to his needle's eye. */
  thread?: number;
  t: number;
  /** Painted nearer the eye than the dead man (he before the slab), or by the z of each (as it is). */
}
/** THE THREAD, taut, shining: white-gold where the light runs on it, pink under. */
function threadOn(st: Stage, a: V3, b: V3, t: number): Light[] {
  const [ax, ay] = st.at(a);
  const [bx, by] = st.at(b);
  const L = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
  const steep = Math.abs(by - ay) > Math.abs(bx - ax);
  for (let i = 0; i <= L; i++) {
    const k = i / L;
    const x = Math.floor(ax + (bx - ax) * k);
    const y = Math.floor(ay + (by - ay) * k);
    const run = Math.cos((k - 0.55 - 0.2 * Math.sin(t)) * 7);
    st.over.set(x + (steep ? 1 : 0), y + (steep ? 0 : 1), FLAME[1]);
    st.over.set(x, y, run > 0.35 ? '#fffbe8' : FLAME[3]);
  }
  return [0.25, 0.55, 0.85].map((k) => ({ x: ax + (bx - ax) * k, y: ay + (by - ay) * k, r: 13, color: SOCKET, a: 0.3 }));
}
export interface SewPainted {
  px: Px;
  lights: Light[];
  ax: number;
  ay: number;
}
/** The slab's own picture (no edge of light round it: it is stone), and over it the two of them. */
export function paintShot(sh: Shot, view: SewView): { slab: SewPainted | null; figures: SewPainted } {
  const n = nearOf(view);
  const can = SEW_CANVAS;
  const ax = view === 'side' ? can.ax : can.w - can.ax;
  let slab: SewPainted | null = null;
  if (sh.dead) {
    const st0 = sewStage(view);
    const b0: Bit[] = [];
    slabBits((part, piece, shape) => b0.push({ part, piece, shape }), n);
    paintBits(st0, b0, [SLAB.x0, 0, 10]);
    slab = { px: st0.whole(null), lights: [], ax, ay: can.ay };
  }
  const st = sewStage(view);
  const him = himBits(st, sh.him, n, sh.t);
  const bits: Bit[] = [];
  // (the slab in it too, for what of them it hides: taken out again below)
  if (sh.dead) slabBits((part, piece, shape) => bits.push({ part, piece, shape }), n);
  bits.push(...staffBits(st, sh.staff, sh.t, sh.flare), ...him.bits);
  if (sh.dead) deadBits(st, (part, piece, shape) => bits.push({ part, piece, shape }), sh.dead, n);
  const lights = paintBits(st, bits, him.s.pelvis);
  if (sh.dead && sh.thread !== undefined && sh.him.needle) lights.push(...threadOn(st, seamAt(sh.dead, n, sh.thread), needleOf(pinchOf(him.s, n), sh.him.needle).eye, sh.t));
  let ids: Int16Array | null = null;
  const px = st.whole(ENEMY_RIM, (x) => (ids = x.slice()));
  if (slab && ids) {
    const won = ids as Int16Array;
    const names = partOrder(bits);
    const W = px.w;
    const stone = (k: number): boolean => won[k] >= 0 && ['slab', 'lip'].includes(names[won[k]]);
    for (let y = 0; y < px.h; y++) for (let x = 0; x < W; x++) {
      const k = y * W + x;
      const i = k * 4;
      if (st.over.d[i + 3] > 0) continue;
      let out = false;
      // (stone: only the seam round them on it kept)
      if (stone(k)) out = [0, 1, 2].every((j) => px.d[i + j] === slab.px.d[i + j]);
      else if (won[k] < 0) {
        // (the edge of light round what is stone alone)
        let near = false;
        let any = false;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          const q = (y + dy) * W + x + dx;
          if (x + dx < 0 || x + dx >= W || y + dy < 0 || y + dy >= px.h || won[q] < 0) continue;
          any = true;
          if (!stone(q)) near = true;
        }
        out = any && !near;
      }
      if (out) px.d[i + 3] = 0;
    }
  }
  return { slab, figures: { px, lights, ax, ay: can.ay } };
}

// ---------------------------------------------------------------------------------------------
// THE MOMENTS OF IT

export const STAFF_AT: V3 = [-40, 12, 0];
/** Where he has gone to as the dead man sits up: round the slab's end to its far side, close by its shoulder (from where he sews; to the side away from the eye). */
export const BEHIND: readonly [number, number] = [43, 33];
/** SEWING, the pull at its widest: up and back, his arm its whole length, his near shoulder thrown up after it, his hood still down over the work. */
export function sewingShot(view: SewView, t = 0): Shot {
  const n = nearOf(view);
  const dead: Dead = { sit: 0, point: 0, eyes: 0, sewn: 0.86 };
  const from = seamAt(dead, n, 0.86);
  const handN: V3 = [-8, n * 2, 95];
  return {
    dead, staff: [STAFF_AT[0], STAFF_AT[1] * -n, 0], flare: 0.15, t, thread: 0.86,
    him: {
      pose: { px: 0, py: 0, pz: FM_REST.pz + 11, yaw: n * 18, pitch: 13, roll: n * 17, bend: 14, twist: n * 14, side: n * 17, hunch: 34, faceTurn: n * 26, faceUp: -42, faceTilt: 0, draw: 0.3, gale: 0.2, pt: 0 },
      handN, elbowN: [-0.8, n * 0.6, 0.1],
      handF: [31, -n * 4, 53], elbowF: [-0.2, -n * 0.8, -0.5],
      needle: norm(sub(handN, from)),
    },
  };
}
/** IT POINTS AT YOU: sat up; he, close behind its shoulder, a hand on it, looks along the finger. */
export function pointShot(view: SewView, t = 0): Shot {
  const n = nearOf(view);
  const [x, y] = BEHIND;
  return {
    dead: { sit: 84, point: 1, eyes: 1, jaw: 0.6, sewn: 1 }, staff: [STAFF_AT[0], STAFF_AT[1] * -n, 0], flare: 0.4, t,
    him: {
      pose: { px: x, py: -n * y, pz: FM_REST.pz + 12, yaw: n * 26, pitch: 8, roll: 0, bend: 12, twist: 0, side: 0, faceTurn: n * 22, faceUp: -2, faceTilt: 0, draw: 0.3, gale: 0.1, pt: 0.5 },
      handN: [x + 15, -n * 14, 58], elbowN: [-0.5, n * 0.5, -0.8],
      handF: [x + 14, -n * (y + 14), 56], elbowF: [-0.3, -n * 0.6, -0.6],
      needle: null,
    },
  };
}
/** HE TURNS: risen, taller than you thought, over the dead man fallen back, to the hero, his hands spreading. */
export function turnShot(view: SewView, t = 0): Shot {
  const n = nearOf(view);
  const [x, y] = BEHIND;
  return {
    dead: { sit: 0, point: 0, eyes: 0, sewn: 1 }, staff: [STAFF_AT[0], STAFF_AT[1] * -n, 0], flare: 0.8, t,
    him: {
      pose: { px: x, py: -n * y, pz: FM_REST.pz + 18, yaw: n * 50, pitch: -4, roll: 0, bend: -5, twist: 0, side: 0, faceTurn: n * 46, faceUp: -6, faceTilt: 0, draw: 0.15, gale: 0.5, pt: 0.9 },
      handN: [x - 19, -n * (y - 13), 65], elbowN: [-0.6, -n * 0.1, -0.9],
      handF: [x + 20, -n * (y - 6), 76], elbowF: [0.6, -n * 0.3, -0.9],
      needle: null,
    },
  };
}
export const SHOTS = { sewing: sewingShot, points: pointShot, turns: turnShot } as const;
void dot;
