// THE SMALL ONES OF THE WALKING HERD: the lice, flat and pale, a shell like a wet fingernail and too many legs; and the hornets, as long as a
// forearm, striped in the jungle's own colours. (herd_folk_kit.ts says how all of them are made.)
import { Solid7, along, ramp7, ring } from './anew_solid';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { chance, posed, shot } from './herd_folk_kit';
import type { Folk, Key } from './herd_folk_kit';

const D = Math.PI / 180;
/** A thin limb of flat pieces along a bent line. */
export function limb(b: Solid7, name: string, m: number, ps: readonly V3[], r: readonly number[], n = 4, ref: V3 = [0, 0, 1]): void {
  b.loft(name, m, along(ps.map((p, i) => ({ p, x: r[i], y: r[i] })), ref, n, 45), { cap: [true, true] });
}

// ---- THE LOUSE --------------------------------------------------------------------------------------------------------------------------
/** The nail of its shell: rose where it is thin, cream where it is thick, a wet light along it. */
export const NAIL = ramp7('#2a1a44', '#5a3a68', '#96688a', '#cc9c9c', '#eccab0', '#fbe9ca', '#fffdf2');
const LLEG = ramp7('#24163c', '#46284e', '#744258', '#a86a68', '#d0987e', '#ecc4a0', '#fdeccb');
interface LousePose { step: number; rear: number; roll: number; curl: number; flat: number; up: number }
function louse(q: LousePose): Solid7 {
  const b = new Solid7();
  const nail = b.stuff({ ramp: NAIL, gloss: 0.955, shine: 2, edge: true, lift: 0.13, paint: (u, v, t) => (u > 0.86 || v < 0.06 || v > 0.94 ? (t > 3 ? -2 : -1) : 0) });
  const leg = b.stuff({ ramp: LLEG, bold: 2.4 }), head = b.stuff({ ramp: LLEG, lift: 0.05 }), eye = b.stuff({ ramp: ramp7('#7a1058', '#7a1058', '#c0206a', '#ff4f8a', '#ff4f8a', '#ffb070', '#fff0a0') });
  // (its frame: rolled over, reared at the front)
  const cr = Math.cos(q.roll * D), sr = Math.sin(q.roll * D), ce = Math.cos(q.rear * D), se = Math.sin(q.rear * D);
  const at = (p: V3): V3 => { const x = p[0] + 9, z = p[2] - 3, X = x * ce - z * se, Z = x * se + z * ce, y = p[1]; return [X - 9, y * cr - Z * sr, y * sr + Z * cr + 3 + q.up]; };
  const wide = (x: number): number => 10.4 * Math.sqrt(Math.max(0.02, 1 - (x / 18.5) ** 2)) * (x > 0 ? 0.92 : 1), high = (x: number): number => (3.4 + 4.4 * Math.sqrt(Math.max(0, 1 - (x / 19) ** 2))) * q.flat;
  // FOUR NAILS, broad and wet, each lying over the one behind it like a slate
  for (let i = 3; i >= 0; i--) {
    const x0 = 14.5 - i * 7.4, x1 = x0 - 10.2, rows: V3[][] = [];
    for (let j = 0; j <= 2; j++) {
      const x = x0 + (x1 - x0) * (j / 2), w = Math.max(3.2, wide((x0 + x1) / 2)) + (j === 2 ? 0.9 : 0), h = high((x0 + x1) / 2) + (j === 2 ? 1.0 : j === 1 ? 0.7 : 0);
      rows.push([-1, -0.72, -0.28, 0.28, 0.72, 1].map((v) => at([x - Math.abs(v) ** 3 * 2.6, v * w, 2.0 + h * (1 - Math.abs(v) ** 2.4)])));
    }
    b.loft(`p${i}`, nail, rows, { open: true, dk: (_i, j) => (j === 0 || j === 4 ? -0.06 : 0) + 0 });
  }
  // (its belly, seen when it lies on its back)
  b.loft('belly', head, [-15, -8, 2, 12].map((x) => ring(at([x, 0, 2.4]), sub(at([x, wide(x) * 0.9, 2.4]), at([x, 0, 2.4])), sub(at([x, 0, 0.6]), at([x, 0, 2.4])), 8)), { cap: [true, true] });
  b.ball('head', head, at([16.2, 0, 3.6]), sub(at([19.4, 0, 3.4]), at([16.2, 0, 3.6])), sub(at([16.2, 4.4, 3.4]), at([16.2, 0, 3.6])), sub(at([16.2, 0, 6.2]), at([16.2, 0, 3.6])), 4, 7);
  for (const e of [-1, 1]) {
    b.ball(`eye${e}`, eye, at([17.6, e * 3.2, 5.2]), [1.3, 0, 0], [0, 1.3, 0], [0, 0, 1.2], 3, 5, 0.3);
    limb(b, `feel${e}`, leg, [at([18.4, e * 2, 4]), at([23, e * 5, 6.4 + 1.5 * Math.sin(q.step * 6.28 + e)]), at([26, e * 8.6, 3.6])], [0.9, 0.7, 0.4], 3);
    // SIX LEGS A SIDE, in a wave that runs along it
    for (let i = 0; i < 6; i++) {
      const x = 11 - i * 4.6, ph = (q.step + i * 0.24 + (e > 0 ? 0.5 : 0)) % 1, on = ph < 0.6, sw = on ? 3.4 - 6.8 * (ph / 0.6) : -3.4 + 6.8 * ((ph - 0.6) / 0.4), up = on ? 0 : 3.2 * Math.sin(((ph - 0.6) / 0.4) * Math.PI), w = wide(x), c = q.curl;
      const out = w + 6.2 - 0.6 * Math.abs(i - 2.5), root = at([x, e * w * 0.8, 2.6]);
      const knee = at([x + sw * 0.4 + (2.5 - i) * 0.5, e * (w + 3.0) * (1 - c * 0.45), 6.0 - c * 8 + up * 0.7]), foot = at([x + sw + (2.5 - i) * 1.3, e * out * (1 - c * 0.9), 0.2 - c * 9 + up]);
      limb(b, `l${i}${e}`, leg, [root, knee, foot], [1.4, 1.15, 0.6], 3);
    }
  }
  return b;
}
const L0: LousePose = { step: 0, rear: 0, roll: 0, curl: 0, flat: 1, up: 0 };
export const LOUSE: Folk = {
  shade: [17, 11],
  clips: { run: { frames: 6, fps: 20, loop: true, rim: true }, bite: { frames: 5, fps: 15, rim: true }, die: { frames: 5, fps: 15 } },
  paint: (clip, f, side, rim) => {
    const K: Record<string, readonly Key<LousePose>[]> = {
      run: [[0, L0], [6, { ...L0, step: 1 }, 'line']],
      bite: [[0, { ...L0, rear: 12 }], [2, { ...L0, rear: 38, step: 0.3 }, 'out'], [3, { ...L0, rear: -7, step: 0.4 }, 'in'], [4, { ...L0, rear: 0, step: 0.5 }]],
      // (knocked up, over on its back, its legs folding shut)
      die: [[0, { ...L0, roll: 40, up: 9 }], [1, { ...L0, roll: 120, up: 15, curl: 0.2 }, 'line'], [2, { ...L0, roll: 180, up: 3.5, curl: 0.3, flat: 0.95 }, 'in'], [4, { ...L0, roll: 180, up: 3, curl: 1, flat: 0.8 }]],
    };
    return shot(() => louse(posed(K[clip], f)), side, 76, 70, 38, 44, rim);
  },
};

// ---- THE HORNET -------------------------------------------------------------------------------------------------------------------------
const TEAL = ramp7('#0c1032', '#10274a', '#124a5c', '#1a7470', '#46a284', '#94cc9a', '#e4f2c0');
const RUST = ramp7('#1c0c2c', '#4a1634', '#8a2c34', '#c85430', '#ec8840', '#fbc06a', '#fff0be');
const GLASS = ramp7('#4c5a7a', '#6c86a0', '#8cb0b4', '#b0d0c4', '#cfe6d2', '#e6f6dc', '#fffff0');
const JET = ramp7('#0a0820', '#141236', '#241e48', '#3c3058', '#64506c', '#a08a92', '#f0dcc8');
interface HornetPose { pitch: number; curl: number; beat: number; spread: number; legs: number; z: number; roll: number; sting: number; /** its warning: wings broad and full of light, legs drawn aside from its belly */ warn: number }
function hornet(q: HornetPose, wings: boolean): Solid7 {
  const b = new Solid7();
  const glass = b.stuff({ ramp: GLASS, glows: true, bold: 1.2, lift: 0.1 + 0.16 * q.warn, paint: (u, v, t) => (v < 0.13 || (Math.abs(v - 0.5) < 0.06 && u < 0.7) || Math.abs(u - 0.66) < 0.05 ? 6 - t : Math.min(0, (q.warn ? 5 : 4) - t)) });
  const teal = b.stuff({ ramp: TEAL, gloss: 0.93, shine: 2, lift: 0.06 + 0.13 * q.warn }), rust = b.stuff({ ramp: RUST, gloss: 0.93, shine: 2, lift: 0.06 + 0.13 * q.warn }), jet = b.stuff({ ramp: JET, gloss: 0.9, shine: 2, bold: 1.6 });
  const eye = b.stuff({ ramp: ramp7('#5a0c44', '#7a1058', '#c0206a', '#ff4f8a', '#ff7a80', '#ffb070', '#fff0a0'), lift: 0.12, gloss: 0.9, shine: 2 });
  const cp = Math.cos(q.pitch * D), sp = Math.sin(q.pitch * D), cr = Math.cos(q.roll * D), sr = Math.sin(q.roll * D);
  const at = (p: V3): V3 => { const y = p[1] * cr - p[2] * sr, z = p[1] * sr + p[2] * cr; return [p[0] * cp - z * sp, y, p[0] * sp + z * cp + q.z]; };
  const oval = (name: string, m: number, c: V3, x: number, y: number, z: number, nu = 5, nv = 8): void => b.ball(name, m, at(c), sub(at(add(c, [x, 0, 0])), at(c)), sub(at(add(c, [0, y, 0])), at(c)), sub(at(add(c, [0, 0, z])), at(c)), nu, nv);
  // thorax: a high shield over the wings' roots
  oval('thorax', teal, [2, 0, 1], 8, 6.4, 6.4); oval('shield', rust, [1, 0, 4.4], 5.6, 4.4, 3.6, 4, 7);
  // head: broad, its eyes the most of it, jaws under them
  oval('head', rust, [12.6, 0, 0.6], 4.4, 5.6, 4.8);
  for (const e of [-1, 1]) {
    oval(`eye${e}`, eye, [13.8, e * 4.2, 1.6], 3.2, 2.2, 3.9, 4, 7);
    limb(b, `jaw${e}`, jet, [at([15.6, e * 2.6, -2.6]), at([18.6, e * 2.8, -5]), at([18.8, e * 0.7, -6.8])], [1.5, 1.2, 0.5], 4);
    limb(b, `feel${e}`, jet, [at([15.4, e * 1.6, 4.4]), at([20, e * 4.4, 9]), at([25.4, e * 6, 7])], [0.9, 0.8, 0.6], 3);
    for (let i = 0; i < 3; i++) {
      const x = 5 - i * 4, l = q.legs, r = at([x, e * 4, -4]);
      limb(b, `leg${i}${e}`, jet, [r, at([x + 1.5 - i * 2.4, e * (9 + l * 4 + q.warn * 3), -5 - 3 * (1 - l) + q.warn * 5]), at([x - 1 - i * 3.6 + l * 3, e * (9.6 + l * 7 + q.warn * 4), -13 + l * 1.5 + q.warn * 8])], [1.4, 1.2, 0.6], 3);
    }
  }
  // ITS TAIL: seven rings that taper, each a colour of its own, bent under it by `curl`; the sting
  const ps: { p: V3; r: number }[] = []; let p: V3 = [-6.4, 0, 0.4], a = 184;
  const R = [2.2, 5.8, 7.0, 6.9, 6.0, 4.6, 3.0, 1.3];
  for (let i = 0; i < 8; i++) { ps.push({ p, r: R[i] }); a += q.curl / 7; const s = i === 0 ? 3.4 : 4.3; p = add(p, [Math.cos(a * D) * s, 0, Math.sin(a * D) * s]); }
  for (let i = 0; i + 1 < ps.length; i++) {
    const t = norm(sub(ps[i + 1].p, ps[i].p)), up = cross([0, -1, 0], t), m = i % 2 ? rust : teal;
    const rg = (k: number, r: number): V3[] => ring(ps[k].p, mul(up, r), [0, r * 0.94, 0], 9).map(at);
    b.loft(`t${i}`, i === 6 ? jet : m, [rg(i, ps[i].r * 1.02), rg(i + 1, ps[i + 1].r * 1.12)], { cap: [i === 0, true] });
  }
  const e0 = ps[7].p, tip = norm(sub(ps[7].p, ps[6].p));
  limb(b, 'sting', jet, [at(e0), at(add(e0, mul(tip, 5 * q.sting))), at(add(e0, mul(tip, 12 * q.sting)))], [1.5, 1.1, 0.35], 4);
  // FOUR WINGS, long panes with a strong front edge, beaten up and down
  if (wings) for (const e of [-1, 1]) for (const back of [0, 1]) {
    const root: V3 = [3 - back * 4, e * 3.4, 6.4], up = (back ? q.beat * 0.82 + 5 : q.beat) * D, sw = (q.spread + back * 24) * D, L = (back ? 19 : 28) * (1 + 0.22 * q.warn), W = (back ? 7.5 : 9) * (1 + 0.5 * q.warn);
    const o: V3 = [-Math.sin(sw), e * Math.cos(sw) * Math.cos(up), Math.sin(up)], f: V3 = [Math.cos(sw), e * Math.sin(sw) * Math.cos(up), 0.12];
    const row = (u: number, a0: number, w: number): V3[] => [0, 0.5, 1].map((v) => at(add(add(root, mul(o, L * u)), mul(f, a0 - v * w))));
    b.loft(`w${back}${e}`, glass, [row(0, 1, 2.4), row(0.35, 2.4, W * 0.8), row(0.75, 2.6, W), row(1, -1.0, W * 0.45)], { open: true });
  }
  return b;
}
const H0: HornetPose = { pitch: 12, curl: 40, beat: 50, spread: 14, legs: 0, z: 0, roll: 0, sting: 1, warn: 0 };
const beat = (f: number): number => [58, 12, -26, 14][f % 4];
export const HORNET: Folk = {
  shade: [20, 11],
  clips: { fly: { frames: 4, fps: 30, loop: true, rim: true }, wind: { frames: 6, fps: 12, rim: true }, sting: { frames: 2, fps: 24, loop: true, rim: true }, stuck: { frames: 4, fps: 15, loop: true, rim: true }, die: { frames: 5, fps: 14 } },
  paint: (clip, f, side, rim) => {
    const K: Record<string, readonly Key<HornetPose>[]> = {
      fly: [[0, H0]],
      // (it rears up in the air till it stands on its tail, the tail drawn under it, wings wide)
      wind: [[0, { ...H0, pitch: 34, curl: 60, warn: 0.85, spread: 4 }], [2, { ...H0, pitch: 62, curl: 105, legs: 0.8, spread: 2, warn: 1 }, 'out'], [5, { ...H0, pitch: 74, curl: 128, legs: 1, spread: -6, sting: 1.6, warn: 1 }]],
      // (one straight line, sting foremost)
      sting: [[0, { ...H0, pitch: 128, curl: 30, legs: 1.2, spread: 62, sting: 1.8, z: 4 }]],
      // (the sting in the hide to its root, head up, all legs pushing)
      stuck: [[0, { ...H0, pitch: 58, curl: 26, legs: 1, z: 25, sting: 0.7 }], [2, { ...H0, pitch: 68, curl: 14, legs: 0.6, z: 27, sting: 0.7 }], [4, { ...H0, pitch: 58, curl: 26, legs: 1, z: 25, sting: 0.7 }]],
      // (a wing gone, it spins down and lies curled round its sting)
      die: [[0, { ...H0, pitch: -30, roll: 60, z: 26, spread: 40 }], [2, { ...H0, pitch: -10, roll: 150, z: 9, curl: 90, spread: 66, legs: 0.4 }, 'in'], [4, { ...H0, pitch: 0, roll: 172, z: 7.5, curl: 190, spread: 80, beat: 4, legs: -0.3 }]],
    };
    const q = { ...posed(K[clip], f) };
    if (clip === 'fly' || clip === 'stuck') q.beat = beat(f); else if (clip === 'wind') q.beat = f % 2 ? 36 : 14; else if (clip === 'sting') q.beat = f ? 8 : 30;
    void chance;
    return shot((w) => hornet(q, w), side, 230, 230, 115, 146, rim, [0], 1.34);
  },
};
