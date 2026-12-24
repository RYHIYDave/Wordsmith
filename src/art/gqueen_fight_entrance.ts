// THE QUEEN OF GLASS COMES IN AS SHE FIGHTS (floor 18, with her new fight): the scene of art/glass_queen_entrance.ts, SHE IS BEHIND YOU, BUT ONLY IN THE
// GLASS, with her fight's own body in it from its first picture to its last (art/gqueen_fight.ts QF_LOOK: closed and dark, a pale crown), WITHOUT her
// train: that is a cloth of its own, laid by the game (godot/scripts/act3/gqueen_train.gd), and where it hangs on her goes out with each picture (`hem`).
// Baked by tools/bake_gqueen_fight_entrance.ts; played by godot/scripts/boss_cines/gqueen_anew.gd.
//   THE GLASS stands across the figure's own x = 0, facing +x, its foot's middle at 0, 0 (lengths, 39.19 to a tile): what is in it is at x < 0.
//   THE CLOCK, seconds. A spoken line of 1.0 to 1.8 s is laid in from SAY: TURN is said after it, and all the rest from TURN.
import { Px } from '../engine/px';
import { edge } from './kit';
import { ENEMY_RIM } from './mkit';
import { QA_BODY, QA_CANVAS, SCALE, coldEdge, drawQa } from './gqueen_anew';
import { REST, boned, clothOf, stand } from './gqueen_anew_moves';
import type { Pose, QaMove, Stood } from './gqueen_anew_moves';
import { QF_LOOK, hemOf } from './gqueen_fight';
import { TILE3 } from './new_mobs3';
import { dot, solve } from './skeleton';
import type { Bones, V3 } from './skeleton';

/** she comes up behind his image; her hand comes down on its shoulder; her line, and how long it may be */
export const COMES = 2.05, HAND = 2.55, SAY = 2.6, SAY_LONG = 1.8;
/** her face to us; her hand off him, round him, to the glass; the first of her through it */
export const TURN = SAY + SAY_LONG - 0.15, ROUND = TURN + 0.5, FACE = ROUND + 0.8;
/** the glass bursts; the great moment; she comes down; her fight's own stand */
export const BURST = FACE + 0.55, GREAT = BURST + 0.4, CRACK = GREAT + 1.0, LONG = CRACK + 1.3;
export const FROM = FACE - 0.25, FPS = 30;
/** Where he stands before it, tiles: out from it, and along it (up the screen). */
export const HIM = { out: 1.05, along: 1.32 } as const;
const IMAGE: V3 = [-HIM.out * TILE3, HIM.along * TILE3, 0], SPOT = TILE3;

const K = 1 / SCALE;
const cl01 = (v: number): number => Math.max(0, Math.min(1, v));
const sm = (a: number, b: number, t: number): number => { const k = cl01((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const BEHIND: V3 = [IMAGE[0] - 17, IMAGE[1] + 3.2, 0];
const SHOULDER: V3 = [BEHIND[0] + 19, BEHIND[1] - 11, 49];
type P = Partial<Omit<Pose, 'rhx' | 'rhy' | 'rhz' | 'lhx' | 'lhy' | 'lhz'>> & { l?: V3; r?: V3 };
const own = (x: number, y: number, yaw: number, f: number, l: number, z: number): V3 => { const a = (yaw * Math.PI) / 180; return [x + Math.cos(a) * f - Math.sin(a) * l, y + Math.sin(a) * f + Math.cos(a) * l, z]; };
const rest = stand(REST).s;
const mulK = (p: V3, x = 0): V3 => [p[0] * SCALE + x, p[1] * SCALE, p[2] * SCALE];
const KEYS: [number, P][] = (() => {
  const [bx, by] = BEHIND, [sx, sy, sz] = SHOULDER;
  const at: P = { px: bx, py: by, pz: 0, yaw: -14, twist: 6, pitch: 5, bend: 5, wide: 4, le: -8, re: 34, l: [bx + 1, by + 12, 35], r: SHOULDER, curl: 0.2, eyes: 1 };
  const him: P = { ...at, faceTurn: 4, faceUp: -26, faceTilt: 10 };
  const us: P = { ...at, faceTurn: -46, faceUp: -2, faceTilt: 7, eyes: 2 };
  const low = (x: number, y: number, yaw: number): P => ({ l: own(x, y, yaw, 13, 13, 56), r: own(x, y, yaw, 11, -14, 54), le: -10, re: 10 });
  const great: P = { px: 15, py: 0, pz: 27, yaw: 4, twist: -14, pitch: -6, bend: -16, faceTurn: -26, faceUp: 8, faceTilt: 4, l: [22, 35, 112], r: [12, -33, 128], le: 20, re: 55, curl: 0, eyes: 2 };
  const last: P = { ...REST, px: SPOT, l: mulK(rest.handL, SPOT), r: mulK(rest.handR, SPOT) };
  return [
    // (out of the dark of the glass, tall behind him, her hand already high)
    [COMES, { ...him, px: bx - 30, py: by + 12, pz: 1, faceUp: -12, l: [bx - 28, by + 24, 37], r: [sx - 34, sy + 4, sz + 20], curl: 0 }],
    [HAND - 0.16, { ...him, px: bx - 2, py: by + 1, pz: 2, bend: -2, faceUp: -20, l: [bx, by + 13, 38], r: [sx - 3, sy, sz + 24], curl: 0 }],
    [HAND, { ...him, pz: -1.5, bend: 9, r: [sx, sy, sz - 2.5], curl: 0.35 }], [HAND + 0.16, him],
    [TURN - 0.03, { ...him, pz: 0.4 }], [TURN + 0.3, us], [ROUND - 0.05, { ...us, pz: 0.4 }],
    [ROUND + 0.38, { px: bx + 14, py: 25, pz: 1, yaw: -46, pitch: 4, bend: 2, faceTurn: -40, faceUp: 0, faceTilt: 2, ...low(bx + 14, 25, -46) }],
    // (her two hands flat on the inside of the glass, her face between them; then through)
    [FACE - 0.14, { px: -24, py: 2, pz: 2, yaw: -6, pitch: 5, bend: 4, faceTurn: -30, faceUp: 0, faceTilt: 3, l: [-2, 22, 88], r: [-2, -22, 82], le: 20, re: 20, curl: 0, eyes: 2 }],
    [FACE + 0.16, { px: -14, py: 1, pz: 6, yaw: -8, pitch: 9, bend: 9, faceTurn: -30, faceUp: 0, faceTilt: 5, l: [17, 26, 90], r: [17, -26, 84], le: 34, re: 40, curl: 0, eyes: 2 }],
    [BURST - 0.02, { px: -5, py: 1, pz: 10, yaw: -8, pitch: 9, bend: 10, faceTurn: -28, faceUp: 0, faceTilt: 5, l: [20, 34, 86], r: [21, -33, 80], le: 34, re: 40, curl: 0.4, eyes: 2 }],
    [GREAT - 0.12, { ...great, px: 12, pz: 24, bend: -10, l: [22, 38, 104], r: [16, -36, 114] }], [GREAT + 0.1, great],
    [CRACK - 0.2, { ...great, px: 15.5, pz: 30, bend: -20, faceUp: 6, r: [6, -32, 133], az: 150, el: 50, cr: 80, hot: 1 }],
    [CRACK - 0.07, { ...great, px: 25, pz: 20, pitch: 2, bend: 0, l: [14, 32, 108], r: [32, -26, 116], az: 0, el: 10, cr: 80, hot: 1 }],
    [CRACK, { px: 31, py: 0, pz: -11, yaw: 12, twist: 14, pitch: 14, bend: 18, faceTurn: 10, faceUp: -4, faceTilt: 2, l: [10, 36, 62], r: [64, -14, 46], le: -30, re: 10, az: -4, el: -28, cr: 80, hot: 1, curl: 0, eyes: 2 }],
    [CRACK + 0.14, { px: 32, py: 0, pz: -14, yaw: 12, twist: 16, pitch: 15, bend: 21, faceTurn: 10, faceUp: -2, faceTilt: 2, l: [8, 36, 56], r: [63, -16, 40], le: -30, re: 10, az: -4, el: -34, cr: 80, hot: 0.6, eyes: 2 }],
    [CRACK + 0.45, { px: 34, py: 0, pz: -11, yaw: 10, twist: 14, pitch: 12, bend: 17, faceTurn: 4, faceUp: 6, faceTilt: 2, l: [12, 34, 58], r: [62, -18, 42], le: -20, re: 8, az: -10, el: -40, cr: 78, hot: 0, eyes: 2 }],
    [CRACK + 1.0, { ...last, pz: 3.6, pitch: -2, bend: -4, faceTurn: 2 }], [LONG, last],
  ];
})();
/** A smooth curve through keyed values, never past a key; the blow (CRACK) straight. */
function track(keys: ReadonlyArray<readonly [number, number]>): (t: number) => number {
  const n = keys.length, d = keys.slice(1).map((k, i) => (k[1] - keys[i][1]) / (k[0] - keys[i][0]));
  const m = keys.map((_, i) => {
    if (i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0) return 0;
    const w1 = 2 * (keys[i + 1][0] - keys[i][0]) + (keys[i][0] - keys[i - 1][0]), w2 = keys[i + 1][0] - keys[i][0] + 2 * (keys[i][0] - keys[i - 1][0]);
    return (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
  });
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    if (t >= keys[n - 1][0]) return keys[n - 1][1];
    let i = 0;
    while (t > keys[i + 1][0]) i++;
    const h = keys[i + 1][0] - keys[i][0], u = (t - keys[i][0]) / h;
    return (2 * u ** 3 - 3 * u ** 2 + 1) * keys[i][1] + (u ** 3 - 2 * u ** 2 + u) * h * m[i] + (-2 * u ** 3 + 3 * u ** 2) * keys[i + 1][1] + (u ** 3 - u ** 2) * h * m[i + 1];
  };
}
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
  o.flash = -1;
  const p = o as unknown as Pose, g = stand(p);
  return { ...g, s: solve(QA_BODY, { ...(boned(p) as Bones), lhIn: 2, rhIn: 2 } as never) };
};
const MOVE: QaMove = { long: LONG - COMES, fps: FPS, n: Math.round((LONG - COMES) * FPS) + 1, pose: () => REST, stood: (t) => stoodHere(t + COMES) };

type Layer = 'under' | 'over' | 'out';
export interface Frame { under: Px; over: Px; out: Px; /** where her train hangs: gqueen_fight.ts hemOf, from the floor under the middle of the glass */ hem: number[]; line: [number, number][] }
/** ONE MOMENT OF HER, in its three layers: in the glass behind his image; in the glass before it; out of the glass. */
export function framePainted(t: number): Frame {
  const { w: W, h: H, ax, ay } = QA_CANVAS, i = Math.max(0, Math.min(MOVE.n - 1, Math.round((t - COMES) * FPS)));
  const g = stoodHere(t), fr = { s: g.s, x: g.x, cloth: clothOf(MOVE)[i], t }, d = drawQa(fr, 'front', { ...QF_LOOK, noComb: t < CRACK - 0.24 });
  coldEdge(d.px);
  const [r0, r1, r2] = d.st.back, line: [number, number][] = [], out: Record<Layer, Px> = { under: new Px(W, H), over: new Px(W, H), out: new Px(W, H) };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x, j = k * 4;
    if (!d.px.d[j + 3]) continue;
    const z = Math.max(d.z[k], ...(d.z[k] < -1e8 ? [d.z[k + 1], d.z[k + W], d.z[k - 1], d.z[k - W]] : [])), v: V3 = [x + 0.5 - ax, y + 0.5 - ay, z < -1e8 ? d.st.near(g.s.head) : z], p: V3 = [dot(r0, v), dot(r1, v), dot(r2, v)];
    if (Math.abs(p[0]) < 1.6) line.push([p[1], p[2]]);
    const q = out[p[0] > 0 ? 'out' : p[0] - p[1] > IMAGE[0] - IMAGE[1] + 2 ? 'over' : 'under'].d;
    for (let n = 0; n < 4; n++) q[j + n] = d.px.d[j + n];
  }
  const all = new Px(W, H), had = new Uint8Array(W * H);
  all.d.set(d.px.d);
  for (let k = 0; k < W * H; k++) had[k] = all.d[k * 4 + 3] ? 1 : 0;
  edge(all, ENEMY_RIM);
  for (let k = W; k < W * (H - 1); k++) if (!had[k] && all.d[k * 4 + 3]) {
    const n = [k - 1, k + 1, k - W, k + W].find((q) => had[q]);
    const q = n === undefined ? undefined : (['out', 'over', 'under'] as const).find((l) => out[l].d[n * 4 + 3] > 0);
    if (q) out[q].d.set(all.d.subarray(k * 4, k * 4 + 4), k * 4);
  }
  return { ...out, line, hem: hemOf(fr as never).map((v) => Math.round(v * 100) / 100) };
}
/** (how far her glass has given where she leans on it: for the picture's rings) */
export const gives = (t: number): number => sm(FACE - 0.16, FACE + 0.1, t);
/** Her bones at a moment (for the measure of her crown against her fight's). */
export const bonesAt = (t: number): Stood['s'] => stoodHere(t).s;
