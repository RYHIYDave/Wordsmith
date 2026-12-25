// HER DEAD: what dies by her gets up out of the bones that lay there. Grown men's bones, lean, long in the leg, hunched, black between the ribs, 48 dots tall to
// her 60; pale and clean, a cyan spark in both holes of the skull, one forearm grown into a long whetted bone: nobody takes them for the floor's skeletons.
// And what she makes of them: THE WHEEL (the harvest thrown: the whole grown blade), the splinters, THE GIANT many bodies grow into.
// One hand with her: the same stuffs, the same pieces (necromancer.ts).
import { Solid7, along, paint7 } from '../anew_solid';
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';
import { stage } from '../skin';
import { WU_RIM, turnedStage } from '../warrior_up';
import type { WuSide } from '../warrior_up';
import { HAFT_LONG, SPIN, growth, longBone, rimmed, rnd, scytheOf, skullOf, stuffs } from './necromancer';
import type { Canvas, Painted, ScytheLook } from './necromancer';
import { queenStuffs } from './necromancer_queen';

const D = Math.PI / 180, cos = (a: number): number => Math.cos(a * D), sin = (a: number): number => Math.sin(a * D);
const sum = (...v: V3[]): V3 => v.reduce((a, b) => add(a, b));
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const sq = (v: V3, w: V3, f: V3 = [1, 0, 0]): V3 => norm(sub(v, mul(w, dot(v, w))), f);

export interface DeadPose {
  px: number; py: number; pz: number; yaw: number; twist: number; pitch: number; bend: number; hy: number; hp: number;
  /** Its feet and its hands (from the floor point); the way its whetted arm points past the hand: round, up. */
  lx: number; ly: number; lz: number; rx: number; ry: number; rz: number; hlx: number; hly: number; hlz: number; hrx: number; hry: number; hrz: number; az: number; el: number;
  /** How far it lies in pieces (1: a heap on the floor), and how far those are flung (splinters). */
  heap: number; fling: number;
}
export const DEAD_REST: DeadPose = { px: 0, py: 0, pz: 0, yaw: 0, twist: 0, pitch: 12, bend: 16, hy: 0, hp: 0, lx: 3.9, ly: 4.2, lz: 0, rx: -5.2, ry: -4.2, rz: 0, hlx: 13, hly: 6.5, hlz: 31, hrx: 13.5, hry: -7, hrz: 30, az: 0, el: 48, heap: 0, fling: 0 };
type DK = Partial<DeadPose>;
export interface DeadMove { keys: readonly (readonly [number, DK])[]; n: number; loop?: boolean; hit?: number }
const HEAP: DK = { heap: 1, pz: -7.8 };
export const DEAD_MOVES: Record<string, DeadMove> = {
  // (out of the heap: the bones slide together, the skull last, and it looks up)
  dead_rise: { n: 24, keys: [[0, HEAP], [4, { ...HEAP, heap: 0.96 }], [14, { heap: 0.06, pz: -9.1, pitch: 38, bend: 34, hp: 30, hlx: 15.6, hlz: 9.9, hrx: 12, hry: -15, hrz: 9.9, el: -10 }], [18, { heap: 0, pz: -5.2, pitch: 20, bend: 20, hp: 14, hlz: 17.4, hrz: 17.4 }], [24, {}]] },
  dead_stand: { n: 30, loop: true, keys: [[0, {}], [15, { pz: -1.2, hlz: 29.8, hrz: 28.8, hy: 6, el: 45 }], [30, {}]] },
  dead_run: { n: 14, loop: true, keys: [
    [0, { pitch: 20, bend: 14, lx: 14.3, lz: 1.2, rx: -13, rz: 3.6, pz: -1.8, hlx: 5, hlz: 29.8, hrx: 14, hrz: 31, az: -4, el: 58 }],
    [3.5, { pitch: 20, bend: 14, lx: 1.3, lz: 0, rx: -1.3, rz: 7.2, pz: 0.8, hlx: 6, hlz: 29.8, hrx: 12, hrz: 31, az: -4, el: 62 }],
    [7, { pitch: 20, bend: 14, lx: -13, lz: 3.6, rx: 14.3, rz: 1.2, pz: -1.8, hlx: 15.6, hlz: 32.2, hrx: 9, hrz: 30.5, az: -4, el: 66 }],
    [10.5, { pitch: 20, bend: 14, lx: -1.3, lz: 7.2, rx: 1.3, rz: 0, pz: 0.8, hlx: 7.2, hlz: 31, hrx: 12, hrz: 31, az: -4, el: 62 }],
    [14, { pitch: 20, bend: 14, lx: 14.3, lz: 1.2, rx: -13, rz: 3.6, pz: -1.8, hlx: 5, hlz: 29.8, hrx: 14, hrz: 31, az: -4, el: 58 }],
  ] },
  // (it strikes in the picture in which she does: hers land at 8, 9 and 9)
  dead_strike: { n: 18, hit: 8, keys: [
    [0, {}], [6, { px: -4.8, pitch: -8, bend: -10, twist: -40, hrx: -8.4, hry: -10.8, hrz: 47.1, az: -10, el: 118, hlx: 14.4, hly: 7.2, hlz: 33.5, lx: 5.2, rx: -9.1 }],
    [7, { px: 2.4, pitch: 4, bend: 2, twist: -16, hrx: 9.6, hry: -9.6, hrz: 52.1, az: -6, el: 78, hlx: 10.8, hlz: 29.8, lx: 13, lz: 3.6, rx: -10.4 }],
    [8, { px: 13.2, pz: -5.2, pitch: 30, bend: 24, twist: 26, hrx: 30, hry: -2.4, hrz: 33.5, az: 8, el: -4, hlx: 3.6, hly: 13.2, hlz: 27.3, lx: 23.4, rx: -10.4, rz: 2.4, hp: -8 }],
    [10, { px: 14.4, pz: -6.5, pitch: 31, bend: 26, twist: 34, hrx: 26.4, hry: 7.2, hrz: 29.8, az: 40, el: -10, hlx: 1.2, hly: 14.4, hlz: 27.3, lx: 23.4, rx: -10.4, rz: 2.4, hp: -8 }],
    [18, {}],
  ] },
  // (it throws itself at the spot: a crouch, and off the floor head first; where it lands it bursts)
  dead_leap: { n: 12, hit: 11, keys: [
    [0, {}], [3, { pz: -9.1, pitch: 34, bend: 26, hlx: -4.8, hlz: 17.4, hrx: -6, hrz: 17.4, el: -20, hp: -20 }],
    [5, { px: 7.2, pz: 10.4, pitch: 48, bend: 10, lx: -6.5, lz: 2.4, rx: -11.7, rz: 3.6, hlx: 27.6, hlz: 49.6, hrx: 30, hrz: 52.1, el: 36, hp: -30 }],
    [8, { px: 12, pz: 20.8, pitch: 76, bend: 6, lx: -15.6, lz: 30, rx: -20.8, rz: 32.4, hlx: 38.4, hlz: 52.1, hrx: 40.8, hrz: 54.6, el: 10, hp: -40 }],
    [11, { px: 14.4, pz: 2.6, pitch: 104, bend: 6, lx: -15.6, lz: 33.6, rx: -19.5, rz: 38.4, hlx: 40.8, hlz: 14.9, hrx: 40.8, hrz: 14.9, el: -30, hp: -30 }], [12, { px: 14.4, pz: 0, pitch: 106, bend: 6, lx: -14.3, lz: 33.6, rx: -19.5, rz: 38.4, hlx: 40.8, hlz: 12.4, hrx: 40.8, hrz: 12.4, el: -30, hp: -30 }],
  ] },
  dead_burst: { n: 12, keys: [[0, { heap: 0.3, fling: 0.25, pz: -5.2 }], [3, { heap: 1, fling: 0.75, pz: -7.8 }], [11, { heap: 1, fling: 1, pz: -7.8 }]] },
  dead_crumble: { n: 12, keys: [[0, {}], [3, { pz: -3.9, pitch: 20, bend: 22, hp: 24, heap: 0.08 }], [8, { ...HEAP, heap: 0.9 }], [12, HEAP]] },
};
/** THE GIANT'S (its lengths told as one of her dead's; it is nearly twice that, its right arm twice as long again). */
export const GIANT_REST: DeadPose = { ...DEAD_REST, lx: 9, ly: 6.5, rx: -7, ry: -6.5, pz: -2.6, pitch: 20, bend: 26, twist: -12, hlx: 15, hly: 13, hlz: 24, hrx: 13, hry: -20, hrz: 14, az: 24, el: 8, hy: 10 };
export const GIANT_MOVES: Record<string, DeadMove> = {
  giant_stand: { n: 40, loop: true, keys: [[0, {}], [20, { pz: -3.6, hrz: 12.8, hlz: 22.6, hy: -8, pitch: 22 }], [40, {}]] },
  // (it wades: long slow steps, the great arm swung forward against the far leg)
  giant_run: { n: 28, loop: true, keys: [
    [0, { lx: 16, lz: 0.6, rx: -14, rz: 2.4, pz: -4.2, hrx: 22, hrz: 18, hlx: 6, twist: 10 }], [7, { lx: 2, lz: 0, rx: 1, rz: 6, pz: -2, hrx: 12, hrz: 16, hlx: 12 }],
    [14, { lx: -14, lz: 2.4, rx: 16, rz: 0.6, pz: -4.2, hrx: 0, hrz: 18, hlx: 19, twist: -26 }], [21, { lx: 1, lz: 6, rx: 2, rz: 0, pz: -2, hrx: 10, hrz: 16, hlx: 13 }], [28, { lx: 16, lz: 0.6, rx: -14, rz: 2.4, pz: -4.2, hrx: 22, hrz: 18, hlx: 6, twist: 10 }],
  ] },
  // (the long arm thrown right back over its shoulder, then all the way across before it; it lands when she does)
  giant_strike: { n: 28, hit: 8, keys: [
    [0, {}], [5, { px: -5, pz: -1, pitch: -4, bend: 0, twist: -58, hrx: -20, hry: -22, hrz: 48, az: -150, el: 34, hlx: 17, hly: 6, hlz: 30, rx: -11 }], [6, { px: -5, pz: -1, pitch: -5, bend: -2, twist: -62, hrx: -22, hry: -20, hrz: 49, az: -152, el: 36, hlx: 17, hly: 6, hlz: 30, rx: -11 }],
    [7, { px: 3, pz: -3, pitch: 14, bend: 12, twist: -20, hrx: 10, hry: -34, hrz: 40, az: -60, el: 14, hlx: 10, hlz: 28, lx: 13, rx: -11 }],
    [8, { px: 12, pz: -6, pitch: 34, bend: 28, twist: 24, hrx: 42, hry: -6, hrz: 22, az: 14, el: -4, hlx: 2, hly: 14, hlz: 26, lx: 20, rx: -11 }],
    [10, { px: 13, pz: -7, pitch: 36, bend: 30, twist: 44, hrx: 34, hry: 24, hrz: 18, az: 66, el: 2, hlx: 0, hly: 15, hlz: 26, lx: 20, rx: -11 }], [15, { px: 11, pz: -6, pitch: 32, bend: 28, twist: 40, hrx: 28, hry: 24, hrz: 17, az: 78, el: 4, hlx: 2, hly: 14, hlz: 25, lx: 19, rx: -10 }], [28, {}],
  ] },
  // (out of many heaps, or back into them: played from its end)
  giant_rise: { n: 30, keys: [[0, { heap: 1, pz: -8 }], [4, { heap: 0.97, pz: -8 }], [18, { heap: 0.05, pz: -10, pitch: 44, bend: 34, hrx: 24, hrz: 10, hlx: 18, hlz: 9 }], [23, { heap: 0, pz: -6, pitch: 30, bend: 30, hrz: 12, hlz: 18 }], [30, {}]] },
};
const FIELDS = Object.keys(DEAD_REST) as (keyof DeadPose)[];
export function deadPose(name: string, f: number): DeadPose {
  const giant = name.startsWith('giant'), REST = giant ? GIANT_REST : DEAD_REST, m = giant ? GIANT_MOVES[name] : DEAD_MOVES[name], last = m.keys[m.keys.length - 1][0], x = m.loop ? f % m.n : Math.min(last, f), out = {} as DeadPose;
  let i = 0;
  while (i < m.keys.length - 2 && x >= m.keys[i + 1][0]) i++;
  const [ta, a] = m.keys[i], [tb, b] = m.keys[i + 1], u = (x - ta) / (tb - ta), quick = m.hit !== undefined && tb === m.hit, k = quick ? u * u : m.loop && name.endsWith('_run') ? u : u * u * (3 - 2 * u);
  for (const q of FIELDS) { const v = a[q] ?? REST[q], w = b[q] ?? REST[q]; out[q] = v + (w - v) * k; }
  return out;
}
/** ONE HAND WITH THE QUEEN: her bone in her few tones, the black of her gown for what is hollow, her light in the sockets. */
function hers(b: Solid7): ReturnType<typeof stuffs> {
  const old = stuffs(b), q = queenStuffs(b);
  b.stuffs[old.bone] = { ...b.stuffs[q.bone], whole: 3, bold: 1.3 };
  b.stuffs[old.lip] = { ramp: b.stuffs[q.gown].ramp, takes: 0, steps: [1, 1, 1, 2, 2, 2, 2] };
  return old;
}
export const DEAD_CANVAS: Canvas = { w: 190, h: 160, ax: 95, ay: 108 };
type Frame3 = [V3, V3, V3];
const fr = (yaw: number, pitch: number): Frame3 => { const f: V3 = [cos(pitch) * cos(yaw), cos(pitch) * sin(yaw), -sin(pitch)], l: V3 = [-sin(yaw), cos(yaw), 0]; return [f, l, cross(f, l)]; };
const THIGH = 12.4, SHIN = 12.6, ARM = 10.6, HIPS = 25.4;
/** What of a body is laid, and how: `thick` its bones, `arms` which, `legs` whether, `far` how long its right arm is (1: as it is), `put` where each point of it goes. */
interface Bodied { thick?: number; arms?: readonly number[]; legs?: boolean; far?: number; whet?: boolean; skull?: boolean; ribs?: number; put?: (v: V3) => V3 }
function layDead(b: Solid7, m: ReturnType<typeof stuffs>, p: DeadPose, who: number, tag = '', o: Bodied = {}): void {
  const T = o.put ?? ((v: V3): V3 => v), thick = o.thick ?? 1, heaped = p.heap > 0 || p.fling > 0;
  const hips = fr(p.yaw, p.pitch), chest = fr(p.yaw + p.twist, p.pitch + p.bend), face = fr(p.yaw + p.hy, p.hp - 24);
  const pel: V3 = [p.px, p.py, HIPS + p.pz], rib = sum(pel, mul(hips[2], 6), mul(chest[2], 6.2)), neck = add(rib, mul(chest[2], 5.4)), head = sum(neck, mul(chest[2], 2.6), mul(face[2], 3.4), mul(face[0], 2.2));
  const joint = (a: V3, z: V3, l1: number, l2: number, pole: V3): V3 => { const d = sub(z, a), r = Math.min(len(d), l1 + l2 - 0.05), x = norm(d), q = sq(pole, x), k = (l1 * l1 - l2 * l2 + r * r) / (2 * r); return sum(a, mul(x, k), mul(q, Math.sqrt(Math.max(0, l1 * l1 - k * k)))); };
  const within = (a: V3, z: V3, l: number): V3 => (len(sub(z, a)) > l ? add(a, mul(norm(sub(z, a)), l)) : z);
  // every bone is two ends: standing, and where it lies in the heap
  let n = 0;
  const laid = (a: V3, z: V3): [V3, V3] => {
    const i = n++;
    if (!heaped) return [a, z];
    const L = len(sub(z, a)), g = rnd(who + 1, i) * 360, far = (4 + 10 * Math.sqrt(rnd(who + 3, i))) * (1 + p.fling * 3.2), h = 1.2 + 2.8 * rnd(who + 5, i) * (1 - p.fling) + p.fling * 24 * rnd(who + 9, i) * (1 - p.fling) * 3;
    const w = rnd(who + 7, i) * 180, c0: V3 = [p.px * (1 - p.heap * 0.3) + cos(g) * far, p.py + sin(g) * far, h], dir: V3 = norm([cos(w), sin(w), 0.25 * rnd(i, 2) + p.fling * (1 - p.fling) * 2]);
    const late = clamp(p.heap * 1.35 - 0.35 * rnd(who, i)), k = late * late * (3 - 2 * late), mid = lerp3(lerp3(a, z, 0.5), c0, k), way = norm(lerp3(norm(sub(z, a)), dir, k), dir), up: V3 = [0, 0, Math.sin(k * Math.PI) * 4];
    return [sum(mid, mul(way, -L / 2), up), sum(mid, mul(way, L / 2), up)];
  };
  const bone = (name: string, a: V3, z: V3, r: number, ref?: V3): void => { const [x, y] = laid(a, z); longBone(b, tag + name, m.bone, T(x), T(y), r * thick, ref); };
  for (const s of [1, -1]) {
    const N = s > 0 ? 'L' : 'R';
    if (o.legs !== false) {
      const hip = add(pel, mul(hips[1], 2.7 * s)), ank = within(hip, s > 0 ? [p.lx, p.ly, p.lz + 1.4] : [p.rx, p.ry, p.rz + 1.4], THIGH + SHIN - 0.1), kn = joint(hip, ank, THIGH, SHIN, hips[0]);
      bone(`thigh${N}`, hip, kn, 0.95); bone(`shin${N}`, kn, ank, 0.82); bone(`foot${N}`, add(ank, mul(hips[0], -1)), sum(ank, mul(hips[0], 4.4), [0, 0, -0.6]), 0.75);
    }
    if (o.arms && !o.arms.includes(s)) continue;
    const far = s < 0 ? o.far ?? 1 : 1, sh = sum(neck, mul(chest[1], 5.6 * s), mul(chest[2], -1.2)), ha = within(sh, s > 0 ? [p.hlx, p.hly, p.hlz] : [p.hrx, p.hry, p.hrz], 2 * ARM * far - 0.2);
    const el = joint(sh, ha, ARM * far, ARM * far, sum(mul(chest[2], -1), mul(chest[1], 0.5 * s), mul(chest[0], -0.5)));
    bone(`upper${N}`, sh, el, 0.78); bone(`fore${N}`, el, ha, 0.74); bone(`collar${N}`, add(neck, mul(chest[2], -0.8)), sh, 0.7);
    if (s < 0 && o.whet !== false) {
      // (the whetted bone: a long flat blade to a point)
      const w: V3 = [cos(p.el) * cos(p.az), cos(p.el) * sin(p.az), sin(p.el)], [x, y] = laid(ha, add(ha, mul(w, 19))), d = norm(sub(y, x)), a = sq([0, 0, 1], d), q = cross(d, a);
      const P = (t: number, u: number, v: number): V3 => T(sum(lerp3(x, y, t), mul(a, u - 1.4 * t * t), mul(q, v)));
      for (const g of [1, -1]) { b.quad(`${tag}whet`, m.bone, P(0, 1.3, 0), P(0.7, 1.3, 0), P(0.7, 0.2, g * 0.7), P(0, 0.2, g * 0.9)); b.quad(`${tag}whet`, m.bone, P(0, 0.2, g * 0.9), P(0.7, 0.2, g * 0.7), P(0.7, -1.6, 0), P(0, -1.2, 0), 0.06); b.tri(`${tag}whet`, m.bone, P(0.7, 1.3, 0), P(1, 0, 0), P(0.7, -1.6, 0), 0.04); }
    } else for (const u of [-1, 0, 1]) bone(`finger${N}${u}`, ha, sum(ha, mul(norm(sub(ha, el)), 4), mul(chest[1], u * 1.5)), 0.5);
  }
  if (o.legs !== false) bone('pelvis', add(pel, mul(hips[1], -3.2)), add(pel, mul(hips[1], 3.2)), 1.4, hips[2]);
  bone('spine', pel, rib, 0.95); bone('spine2', rib, neck, 0.95);
  // the ribs: four hoops a side round a black hollow, open before
  const NR = o.ribs ?? 4;
  if (p.heap < 0.3 && p.fling <= 0) b.ball(`${tag}hollow`, m.lip, T(add(rib, mul(chest[0], 0.2))), sub(T(add(rib, mul(chest[0], 2.7))), T(rib)), sub(T(add(rib, mul(chest[1], 3.7))), T(rib)), sub(T(add(rib, mul(chest[2], 5.2))), T(rib)), 4, 7, -0.4);
  for (let i = 0; i < NR; i++) for (const s of [1, -1]) {
    const z = 4.4 - (i * 8.4) / (NR - 1), w = [4.3, 4.9, 4.6, 3.6][Math.min(3, i)], at = (d: number): V3 => sum(rib, mul(chest[2], z - Math.abs(d) * 0.014), mul(chest[0], -1 + 4.6 * cos(180 - d)), mul(chest[1], s * w * sin(d)));
    const [x0, y0] = [at(0), at(148)], [x, y] = laid(x0, y0), off = (v: V3, k: number): V3 => (heaped ? sum(v, mul(sub(x, x0), 1 - k), mul(sub(y, y0), k)) : v);
    b.loft(`${tag}rib${i}${s}`, m.bone, along([0, 40, 85, 125, 148].map((d, j) => ({ p: T(off(at(d), j / 4)), x: [0.62, 0.66, 0.7, 0.6, 0.35][j] * thick, y: 0.55 * thick })), chest[2], 4), { cap: [true, true] });
  }
  // (none where it is flung to splinters: nothing round flies)
  if (o.skull === false || p.fling > 0.2) return;
  // the skull, small on a long neck, thrust forward; its two sparks
  bone('neck', neck, add(neck, mul(norm(sub(head, neck)), 3.6)), 0.8);
  const [ha, hz] = laid(add(head, mul(face[2], -3)), add(head, mul(face[2], 3))), hc = lerp3(ha, hz, 0.5), up = norm(sub(hz, ha)), ff = sq(face[0], up), fl = cross(up, ff), C = T(hc), k = len(sub(T(add(hc, up)), C));
  skullOf(b, m, `${tag}skull`, C, [norm(sub(T(add(hc, ff)), C)), norm(sub(T(add(hc, fl)), C)), norm(sub(T(add(hc, up)), C))], 3.9 * k, p.heap > 0.75 ? 0 : 1);
}
/** ONE OF HER DEAD at a pose. `who`: each lies in its own heap. */
export function paintDead(p: DeadPose, side: WuSide, who = 0, c: Canvas = DEAD_CANVAS, rim: string | null = WU_RIM, size = 1): Painted['px'] {
  const b = new Solid7(), m = hers(b);
  layDead(b, m, p, who, '', size === 1 ? {} : { thick: 0.9, put: (v) => mul(v, size) });
  const st = turnedStage(stage('front', c.ax, c.ay, c), SPIN[side]);
  return rimmed(paint7(b, st, [], c.w, c.h, null), rim, 90).px;
}
export const GIANT_CANVAS: Canvas = { w: 420, h: 340, ax: 210, ay: 230 };
/** THE GIANT (the way of flesh): many bodies grown together: one great one whose ribs stand round another's; two more out of its shoulder and its flank, each with
 * its own skull; one arm far too long. */
export function paintGiant(side: WuSide, P: DeadPose = GIANT_REST, c: Canvas = GIANT_CANVAS, rim: string | null = WU_RIM): Painted['px'] {
  const b = new Solid7(), m = hers(b), h = clamp(P.heap), K = 1.95, still = { ...P, px: 0, py: 0, lx: 9, rx: -7, lz: 0, rz: 0 };
  // (those grown out of it go where its trunk goes: round with its twist, forward and down with its hips; in the heap all lie on the floor)
  const tw = P.twist + 12, lean0 = (P.pitch - 20) * 0.6, go = (o: V3, k: number): V3 => { const x = o[0] + lean0 * 0.5 * (o[2] - 45) / 20, r: V3 = [x * cos(tw * 0.8) - o[1] * sin(tw * 0.8), x * sin(tw * 0.8) + o[1] * cos(tw * 0.8), o[2] + (P.pz + 2.6) * K - Math.abs(lean0) * 0.12]; return lerp3([r[0] + P.px * K, r[1], r[2]], [o[0], o[1] * 1.6, HIPS * k], h); };
  const at = (o: V3, k: number, yaw: number, lean: number, pitch: number): ((v: V3) => V3) => { const f = fr((yaw + tw * 0.8) * (1 - h), (pitch + lean0) * (1 - h)), L = lean * (1 - h), l = add(mul(f[1], cos(L)), mul(f[2], sin(L))), u = add(mul(f[2], cos(L)), mul(f[1], -sin(L))), O = go(o, k); return (v) => sum(O, mul(f[0], v[0] * k), mul(l, v[1] * k), mul(u, (v[2] - HIPS) * k)); };
  layDead(b, m, P, 1, 'a', { thick: 2.1, far: 2.0, put: (v) => mul(v, K) });
  layDead(b, m, { ...still, pitch: 26, bend: 20, twist: -12, hlx: 15, hly: 13, hlz: 24, pz: -2.6 }, 2, 'b', { thick: 1.4, legs: false, arms: [1], ribs: 4, put: at([2, 13, 62], 1.35, 16, -34, 6) });
  layDead(b, m, { ...still, pitch: 34, bend: 24, twist: -12, hlx: 20, hly: 13, hlz: 30, pz: -2.6 }, 3, 'c', { thick: 1.3, legs: false, arms: [1], ribs: 4, put: at([4, -12, 51], 1.2, -26, 42, 4) });
  // (ribs inside its ribs, and a second pair of legs within its own)
  layDead(b, m, { ...P, px: P.px * 1.2, lx: P.lx * 0.7 + P.px * 0.35, rx: P.rx * 0.7 + P.px * 0.35 }, 4, 'd', { thick: 1.3, arms: [], ribs: 3, skull: false, put: (v) => [v[0] * 1.5 - 3, v[1] * 1.5 + 4, v[2] * 1.5] });
  const st = turnedStage(stage('front', c.ax, c.ay, c), SPIN[side]);
  return rimmed(paint7(b, st, [], c.w, c.h, null), rim, 90).px;
}

/** (turned out of the aim to whichever hand shows it broader, by 26 degrees) */
function broad(side: WuSide): number {
  const st = turnedStage(stage('front', 0, 0, { w: 8, h: 8 }), SPIN[side]);
  const area = (o: number): number => { const F: V3 = [cos(o), sin(o), 0], U = sq(norm([0.1, 0.24, 1]), F), o0 = st.at([0, 0, 0]), f = st.at(F), u = st.at(U); return Math.abs((f[0] - o0[0]) * (u[1] - o0[1]) - (f[1] - o0[1]) * (u[0] - o0[0])); };
  return area(26) > area(-26) ? 26 : -26;
}
export const WHEEL_CANVAS: Canvas = { w: 340, h: 300, ax: 170, ay: 220 };
/** How far round the blade goes, from the scythe she lifted to the wheel: the three pictures between, then whole. */
export const CURL = [0.3, 0.6, 0.85, 1] as const;
/**
 * THE WHEEL OF BONE: the grown scythe itself, all of it, no smaller than she lifted it, its blade bent on round till the point nearly meets the root, turning
 * over and over along the aim; the haft its one spoke, a second blade of bone against it. `turn`: degrees; `step`: 1 to 3; `curl`: 0 the scythe, 1 the wheel.
 */
export function paintWheel(turn: number, side: WuSide, step = 3, curl = 1, look: ScytheLook = 'plain', c: Canvas = WHEEL_CANVAS, rim: string | null = WU_RIM): Painted['px'] {
  const b = new Solid7(), m = stuffs(b), g0 = growth(step), R = Math.max(g0.long / (g0.round * D), 37), round = g0.round + (318 - g0.round) * curl, mid: V3 = [0, 0, R + 4];
  // (it leans a little out of the upright and out of the aim, so that it is never seen on its edge)
  const out = broad(side), F: V3 = norm([cos(out), sin(out), 0]), U = sq(norm([0.1, 0.24, 1]), F), way = (a: number): V3 => add(mul(F, cos(a)), mul(U, sin(a))), n = norm(cross(way(0), way(90)));
  // (the blade leaves the haft's head 20 degrees up and bends about a middle that lies toward the butt: that middle is the wheel's)
  const w0 = way(90 - turn), b0 = way(-turn), top = sum(mid, mul(b0, -R * sin(20)), mul(w0, R * cos(20) + 1.5));
  scytheOf(b, m, { butt: add(top, mul(w0, -HAFT_LONG * (0.8 + 0.2 * step / 3))), top, way: w0, blade: b0 }, step * 0.9, look, { long: R * round * D, wide: g0.wide * 1.05, round });
  // (and across it, from the hub, one great rib: it holds the wheel, and one sees by it how fast it turns)
  if (curl > 0.5) for (const a of [205, 320]) { const A = a - turn; b.loft(`hold${a}`, m.bone, along([0, 0.3, 0.6, 0.85, 1].map((k) => ({ p: add(mid, mul(way(A + k * 40), 3 + (R - 6) * k)), x: 3 - 1.6 * k, y: 2 - 1.1 * k })), n, 5), { cap: [true, true] }); }
  const st = turnedStage(stage('front', c.ax, c.ay, c), SPIN[side]);
  return rimmed(paint7(b, st, [], c.w, c.h, null), rim).px;
}
/** ONE BONE that flies (to the blade, out of a burst): its kind (0 long and thin, 1 a rib, 2 a splinter: sharp, flat, split at one end), turned over. Nothing round. */
export function paintBone(kind: number, turn: number, c: Canvas = { w: 40, h: 40, ax: 20, ay: 20 }, rim: string | null = null): Painted['px'] {
  const b = new Solid7(), m = hers(b), a: V3 = [cos(turn), sin(turn) * 0.6, sin(turn)], w = norm(a), u = sq([0.2, -0.4, 1], w), n = cross(w, u);
  if (kind === 0) longBone(b, 'bone', m.bone, mul(w, -7), mul(w, 7), 0.85);
  else if (kind === 1) b.loft('rib', m.bone, along([-1, -0.4, 0.2, 0.7, 1].map((t) => ({ p: add(mul(w, t * 7), mul(u, 3 * (1 - t * t))), x: 0.95 * (1.15 - 0.6 * Math.abs(t)), y: 0.7 })), cross(w, u), 4), { cap: [true, true] });
  else {
    const P = (x: number, y: number, z = 0): V3 => sum(mul(w, x), mul(u, y), mul(n, z));
    for (const s of [1, -1]) { b.quad('shard', m.bone, P(7.5, 0), P(-1, 1.5), P(-5.5, 1.0), P(-3, 0.1, s * 0.8), 0.05); b.quad('shard', m.bone, P(7.5, 0), P(-1, -1.2), P(-7, -0.9), P(-3, 0.1, s * 0.8), -0.08); }
  }
  return rimmed(paint7(b, stage('front', c.ax, c.ay, c), [], c.w, c.h, null), rim, 0).px;
}
