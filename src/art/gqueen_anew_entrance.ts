// THE QUEEN OF GLASS PAINTED ANEW, IN HER ENTRANCE (floor 18): the scene of art/glass_queen_entrance.ts (SHE IS BEHIND YOU, BUT ONLY IN THE GLASS): the
// same beats at the same times, the same places, the same glasses; the new figure in it from its first picture to its last (art/gqueen_anew.ts).
// Baked by `npx tsx tools/bake_gqueen_entrance.ts anew`; played by godot/scripts/boss_cines/gqueen.gd with GQUEEN_ANEW on.
import { Px } from '../engine/px';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { QA_BODY, QA_CANVAS, SCALE, drawQa, layGlass, qaStage } from './gqueen_anew';
import type { Splinter } from './gqueen_anew';
import { REST, boned, clothOf, stand } from './gqueen_anew_moves';
import type { Pose, QaMove, Stood } from './gqueen_anew_moves';
import { BURST, CRACK, FACE, GREAT, IMAGE, LINE, LONG, ROUND, SPOT, WALL } from './glass_queen_entrance';
import { GRID, dot, solve } from './skeleton';
import type { Bones, V3 } from './skeleton';

const K = 1 / SCALE;
const cl01 = (v: number): number => Math.max(0, Math.min(1, v));
const sm = (a: number, b: number, t: number): number => { const k = cl01((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const BEHIND: V3 = [IMAGE[0] - 17, IMAGE[1] + 3.2, 0];
const SHOULDER_AT: V3 = [BEHIND[0] + 19, BEHIND[1] - 11, 49];
const POST_FAR: V3 = [2.2, 32.4, 98];
const POST_NEAR: V3 = [2.2, -32.4, 94];
/** A pose here: the picture's own dots for every place (hers and her hands', from the floor under the middle of her glass). */
type P = Partial<Omit<Pose, 'rhx' | 'rhy' | 'rhz' | 'lhx' | 'lhy' | 'lhz'>> & { l?: V3; r?: V3 };
const own = (x: number, y: number, yaw: number, f: number, l: number, z: number): V3 => { const a = (yaw * Math.PI) / 180; return [x + Math.cos(a) * f - Math.sin(a) * l, y + Math.sin(a) * f + Math.cos(a) * l, z]; };
const rest = stand(REST).s;
const mulK = (p: V3, x = 0): V3 => [p[0] * SCALE + x, p[1] * SCALE, p[2] * SCALE];
const KEYS: [number, P][] = (() => {
  const [bx, by] = BEHIND;
  const at: P = { px: bx, py: by, pz: 4, yaw: -14, twist: 6, pitch: 5, bend: 5, le: -8, re: 34, l: [bx + 9, by + 8, 56], r: SHOULDER_AT, curl: 0.2, eyes: 1 };
  const him: P = { ...at, faceTurn: 4, faceUp: -26, faceTilt: 10 };
  const us: P = { ...at, faceTurn: -46, faceUp: -2, faceTilt: 7, eyes: 2 };
  const low = (x: number, y: number, yaw: number): P => ({ l: own(x, y, yaw, 13, 13, 56), r: own(x, y, yaw, 11, -14, 54), le: -10, re: 10 });
  const great: P = { px: 11, py: 1.5, pz: 25, yaw: 6, twist: -10, pitch: -5, bend: -12, faceTurn: -36, faceUp: 14, faceTilt: 4, l: [2.4, 33, 112], r: [7, -29, 124], le: 30, re: 60, curl: 0, eyes: 2 };
  const last: P = { ...REST, px: SPOT, l: mulK(rest.handL, SPOT), r: mulK(rest.handR, SPOT) };
  return [
    [LINE, him], [WALL - 0.03, { ...him, pz: 4.6 }], [WALL + 0.36, us], [ROUND - 0.05, { ...us, pz: 4.4 }],
    [ROUND + 0.4, { px: bx + 14, py: 25, pz: 4, yaw: -46, pitch: 4, bend: 2, faceTurn: -40, faceUp: 0, faceTilt: 2, ...low(bx + 14, 25, -46) }],
    [FACE - 0.18, { px: -24, py: 2, pz: 4, yaw: -6, pitch: 9, bend: 8, faceTurn: -34, faceUp: 0, faceTilt: 3, l: [-5, 25, 86], r: [-5, -25, 80], le: 20, re: 20, eyes: 2 }],
    [FACE + 0.16, { px: -14, py: 0, pz: 7, yaw: -8, pitch: 15, bend: 16, faceTurn: -34, faceUp: 2, faceTilt: 5, l: [2.2, 32.4, 92], r: [2.2, -32.4, 90], le: 40, re: 50, eyes: 2 }],
    [FACE + 0.6, { px: -4, py: 1, pz: 14, yaw: -8, pitch: 14, bend: 15, faceTurn: -30, faceUp: 2, faceTilt: 5, l: POST_FAR, r: POST_NEAR, le: 46, re: 56, eyes: 2 }],
    [GREAT - 0.36, { px: 5, py: 2, pz: 19, yaw: 2, twist: -4, pitch: 5, bend: 4, faceTurn: -8, faceUp: -6, faceTilt: 4, l: [2.4, 33, 106], r: [18, -26, 96], le: 34, re: 40 }],
    [GREAT + 0.1, great],
    [CRACK - 0.2, { ...great, px: 11.5, pz: 27, faceUp: 12, l: [2.4, 33, 113], r: [8, -27, 131] }],
    [CRACK - 0.07, { ...great, px: 23, pz: 20, pitch: 2, bend: 0, l: [10, 32, 108], r: [28, -26, 116], az: 0, el: 10, cr: 80, hot: 1 }],
    [CRACK, { px: 31, py: 0, pz: -11, yaw: 12, twist: 14, pitch: 14, bend: 18, faceTurn: 10, faceUp: -4, faceTilt: 2, l: [10, 36, 62], r: [64, -14, 46], le: -30, re: 10, az: -4, el: -28, cr: 80, hot: 1, curl: 0, eyes: 2 }],
    [CRACK + 0.14, { px: 32, py: 0, pz: -14, yaw: 12, twist: 16, pitch: 15, bend: 21, faceTurn: 10, faceUp: -2, faceTilt: 2, l: [8, 36, 56], r: [63, -16, 40], le: -30, re: 10, az: -4, el: -34, cr: 80, hot: 0.6, eyes: 2 }],
    [CRACK + 0.6, { ...last, pz: 1, pitch: 2, bend: 2, faceTurn: 2, hot: 0 }], [LONG, last],
  ];
})();
/** A smooth curve through keyed values, never past a key; the blow (CRACK) straight. */
function track(keys: ReadonlyArray<readonly [number, number]>): (t: number) => number {
  const n = keys.length;
  const d = keys.slice(1).map((k, i) => (k[1] - keys[i][1]) / (k[0] - keys[i][0]));
  const m = keys.map((_, i) => {
    if (i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0) return 0;
    const w1 = 2 * (keys[i + 1][0] - keys[i][0]) + (keys[i][0] - keys[i - 1][0]);
    const w2 = keys[i + 1][0] - keys[i][0] + 2 * (keys[i][0] - keys[i - 1][0]);
    return (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
  });
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    if (t >= keys[n - 1][0]) return keys[n - 1][1];
    let i = 0;
    while (t > keys[i + 1][0]) i++;
    const h = keys[i + 1][0] - keys[i][0];
    const u = (t - keys[i][0]) / h;
    return (2 * u ** 3 - 3 * u ** 2 + 1) * keys[i][1] + (u ** 3 - 2 * u ** 2 + u) * h * m[i] + (-2 * u ** 3 + 3 * u ** 2) * keys[i + 1][1] + (u ** 3 - u ** 2) * h * m[i + 1];
  };
}
/** Every place in her own lengths, her hands from the floor. */
const flatOf = (p: P): Record<string, number> => {
  const { l, r, ...q } = p, o: Record<string, number> = { ...(REST as unknown as Record<string, number>), ...(q as Record<string, number>) };
  o.px *= K; o.py *= K;
  [o.lhx, o.lhy, o.lhz] = (l as V3).map((v) => v * K);
  [o.rhx, o.rhy, o.rhz] = (r as V3).map((v) => v * K);
  return o;
};
const FULL = KEYS.map(([t, p]) => [t, flatOf(p)] as const);
const TRACKS = Object.keys(FULL[0][1]).map((k) => [k, track(FULL.map(([t, p]) => [t, p[k]]))] as const);
const stoodHere = (t: number): Stood => {
  const o: Record<string, number> = {};
  for (const [k, f] of TRACKS) o[k] = f(t);
  o.flash = t < WALL ? -1 : t < ROUND ? -0.1 + (t - WALL) * 1.3 : t < GREAT - 0.2 ? -0.1 + ((t - ROUND) % 0.9) * 1.35 : t < CRACK ? -0.1 + ((t - GREAT + 0.2) % 0.55) * 2.2 : -0.1 + (t - CRACK) * 2.4;
  const p = o as unknown as Pose, g = stand(p);
  const s = solve(QA_BODY, { ...(boned(p) as Bones), lhIn: 2, rhIn: 2 } as never);
  return { ...g, s };
};
const MOVE: QaMove = { long: LONG - LINE, fps: 30, n: Math.round((LONG - LINE) * 30) + 1, pose: () => REST, stood: (t) => stoodHere(t + LINE) };

type Layer = 'under' | 'over' | 'out';
export interface Frame { under: Px; over: Px; out: Px; line: [number, number][] }
/** ONE MOMENT OF HER, in its three layers: in the glass behind his image; in the glass before it; out of the glass. */
export function framePainted(t: number): Frame {
  const { w: W, h: H, ax, ay } = QA_CANVAS, i = Math.max(0, Math.min(MOVE.n - 1, Math.round((t - LINE) * 30)));
  const g = stoodHere(t), d = drawQa({ s: g.s, x: g.x, cloth: clothOf(MOVE)[i], t }, 'front', { noComb: t < CRACK - 0.1 });
  const [r0, r1, r2] = d.st.back, line: [number, number][] = [], out: Record<Layer, Px> = { under: new Px(W, H), over: new Px(W, H), out: new Px(W, H) };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x, j = k * 4;
    if (!d.px.d[j + 3]) continue;
    // (the dark line outside her is as near as the dot it lies along)
    const z = Math.max(d.z[k], ...(d.z[k] < -1e8 ? [d.z[k + 1], d.z[k + W], d.z[k - 1], d.z[k - W]] : [])), v: V3 = [x + 0.5 - ax, y + 0.5 - ay, z < -1e8 ? d.st.near(g.s.head) : z], p: V3 = [dot(r0, v), dot(r1, v), dot(r2, v)];
    if (Math.abs(p[0]) < 1.6) line.push([p[1], p[2]]);
    const q = out[p[0] > 0 ? 'out' : p[0] - p[1] > IMAGE[0] - IMAGE[1] + 2 ? 'over' : 'under'].d;
    for (let n = 0; n < 4; n++) q[j + n] = d.px.d[j + n];
    // (still wet with the glass's light where she has only just come out of it)
    if (p[0] > 0 && t < GREAT && p[0] < 9) { const w = 0.8 * (1 - p[0] / 9) * (1 - sm(GREAT - 0.4, GREAT, t)); for (let n = 0; n < 3; n++) q[j + n] = Math.round(q[j + n] + ([214, 210, 255][n] - q[j + n]) * w); }
  }
  // (the enemy's edge round the whole of her, each dot of it in the layer it touches: none along the cut between two layers)
  const all = new Px(W, H), had = new Uint8Array(W * H);
  all.d.set(d.px.d);
  for (let k = 0; k < W * H; k++) had[k] = all.d[k * 4 + 3] ? 1 : 0;
  edge(all, ENEMY_RIM);
  for (let k = W; k < W * (H - 1); k++) if (!had[k] && all.d[k * 4 + 3]) {
    const n = [k - 1, k + 1, k - W, k + W].find((q) => had[q]);
    const q = n === undefined ? undefined : (['out', 'over', 'under'] as const).find((l) => out[l].d[n * 4 + 3] > 0);
    if (q) out[q].d.set(all.d.subarray(k * 4, k * 4 + 4), k * 4);
  }
  return { ...out, line };
}

/** HER GLASS COME OUT WITH HER: splinters of it past its frame, in its own plane, as she steps from it; broken as she lands. */
export function burstPainted(t: number): Px {
  const { w: W, h: H } = QA_CANVAS, st = qaStage('front'), px = new Px(W, H), list: Splinter[] = [];
  const grow = 1 - (1 - cl01((t - BURST) / 0.24)) ** 3, fall = Math.max(0, t - CRACK);
  const S: [number, number, number][] = [[-128, 52, 5], [-116, 34, 4], [-104, 80, 6.6], [-88, 50, 5], [-72, 94, 7], [-55, 60, 5.6], [-38, 38, 4.6], [50, 40, 4.4], [60, 66, 5.6], [76, 88, 7], [92, 52, 4.8], [106, 82, 6.6], [126, 46, 4.8]];
  S.forEach(([deg, long, w], i) => {
    const a = (deg * Math.PI) / 180, way: V3 = [0, Math.sin(a), Math.cos(a)], side: V3 = [0, way[2], -way[1]];
    const root = ((): number => { if (way[2] <= 0.02) return 33; for (let r = 20; r < 90; r++) { const y = way[1] * r, z = 84 + way[2] * r; if (Math.abs(y) > 32 || (z > 115 && y * y + (z - 115) ** 2 > 33 * 33)) return r; } return 60; })();
    const rise = way[2] + GRID * 0.5 * way[1], room = (170 - 84 - rise * root) / Math.max(1e-3, rise), L = (rise > 0 ? Math.max(0, Math.min(long, room)) : long) * grow;
    const P = (r: number, o: number, drop: V3): V3 => [(1 + drop[0]) * K, (way[1] * r + side[1] * o + drop[1]) * K, (84 + way[2] * r + side[2] * o + drop[2]) * K];
    if (fall <= 0) { list.push({ a: P(root - 5, -w, [0, 0, 0]), b: P(root - 5, w, [0, 0, 0]), tip: P(root + L, 0, [0, 0, 0]), k: 0.9 }); return; }
    for (let j = 0; j < 3; j++) {
      const v = 26 + 40 * hash(i, j, 7951), z = v * 0.5 * fall - 330 * fall * fall, mid = 84 + way[2] * (root + (L * (j + 0.5)) / 3);
      if (mid + z < 4 + Math.abs(way[2]) * L * 0.17 || fall > 0.62) continue;
      const dr: V3 = [v * fall * 1.4, way[1] * v * fall, z], ww = w * (1 - j / 3.4);
      list.push({ a: P(root + (L * j) / 3 + 1, -ww, dr), b: P(root + (L * (j + 0.4)) / 3, ww, dr), tip: P(root + (L * (j + 1)) / 3 - 1, ww * (hash(i, j, 5) - 0.5), dr), k: 0.8 });
    }
  });
  layGlass(px, null, st, list);
  return px;
}
