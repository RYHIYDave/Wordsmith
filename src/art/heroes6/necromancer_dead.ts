// HER DEAD: what dies by her gets up out of the bones that lay there. Pale and clean, a cyan spark in the skull, a small crown of thorn, one forearm grown
// into a long whetted bone: nobody takes them for the floor's skeletons. And what she makes of them: THE WHEEL (the harvest thrown), the splinters.
// One hand with her: the same stuffs, the same pieces (necromancer.ts). They are 40 dots tall to the crown of the skull.
import { Solid7, along, paint7 } from '../anew_solid';
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';
import { stage } from '../skin';
import { WU_RIM, turnedStage } from '../warrior_up';
import type { WuSide } from '../warrior_up';
import { HAFT_LONG, SPIN, longBone, rimmed, rnd, scytheOf, skullOf, stuffs } from './necromancer';
import type { Canvas, Painted, ScytheLook } from './necromancer';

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
export const DEAD_REST: DeadPose = { px: 0, py: 0, pz: 0, yaw: 0, twist: 0, pitch: 5, bend: 8, hy: 0, hp: 0, lx: 3, ly: 4, lz: 0, rx: -4, ry: -4, rz: 0, hlx: 9, hly: 9, hlz: 30, hrx: 4, hry: -12, hrz: 26, az: -50, el: 76, heap: 0, fling: 0 };
type DK = Partial<DeadPose>;
export interface DeadMove { keys: readonly (readonly [number, DK])[]; n: number; loop?: boolean; hit?: number }
const HEAP: DK = { heap: 1, pz: -6 };
export const DEAD_MOVES: Record<string, DeadMove> = {
  // (out of the heap: the bones slide together, the skull last, and it looks up)
  dead_rise: { n: 24, keys: [[0, HEAP], [4, { ...HEAP, heap: 0.96 }], [14, { heap: 0.06, pz: -7, pitch: 38, bend: 34, hp: 30, hlx: 13, hlz: 8, hrx: 12, hrz: 8, el: -10 }], [18, { heap: 0, pz: -4, pitch: 20, bend: 20, hp: 14, hlz: 14, hrz: 14 }], [24, {}]] },
  dead_stand: { n: 30, loop: true, keys: [[0, {}], [15, { pz: -0.9, hlz: 29, hrz: 24.8, hy: 10, el: 73 }], [30, {}]] },
  dead_run: { n: 14, loop: true, keys: [
    [0, { pitch: 20, bend: 14, lx: 11, lz: 1, rx: -10, rz: 3, pz: -1.4, hlx: -2, hlz: 24, hrx: 9, hrz: 28, az: -30, el: 58 }],
    [3.5, { pitch: 20, bend: 14, lx: 1, lz: 0, rx: -1, rz: 6, pz: 0.6, hlx: 5, hlz: 24, hrx: 6, hrz: 27, az: -30, el: 62 }],
    [7, { pitch: 20, bend: 14, lx: -10, lz: 3, rx: 11, rz: 1, pz: -1.4, hlx: 13, hlz: 26, hrx: 3, hrz: 26, az: -30, el: 66 }],
    [10.5, { pitch: 20, bend: 14, lx: -1, lz: 6, rx: 1, rz: 0, pz: 0.6, hlx: 6, hlz: 25, hrx: 6, hrz: 27, az: -30, el: 62 }],
    [14, { pitch: 20, bend: 14, lx: 11, lz: 1, rx: -10, rz: 3, pz: -1.4, hlx: -2, hlz: 24, hrx: 9, hrz: 28, az: -30, el: 58 }],
  ] },
  // (it strikes in the picture in which she does: hers land at 8, 9 and 9)
  dead_strike: { n: 18, hit: 8, keys: [
    [0, {}], [6, { px: -4, pitch: -8, bend: -10, twist: -40, hrx: -7, hry: -9, hrz: 38, az: -10, el: 118, hlx: 12, hly: 6, hlz: 27, lx: 4, rx: -7 }],
    [7, { px: 2, pitch: 4, bend: 2, twist: -16, hrx: 8, hry: -8, hrz: 42, az: -6, el: 78, hlx: 9, hlz: 24, lx: 10, lz: 3, rx: -8 }],
    [8, { px: 11, pz: -4, pitch: 30, bend: 24, twist: 26, hrx: 25, hry: -2, hrz: 27, az: 8, el: -4, hlx: 3, hly: 11, hlz: 22, lx: 18, rx: -8, rz: 2, hp: -8 }],
    [10, { px: 12, pz: -5, pitch: 31, bend: 26, twist: 34, hrx: 22, hry: 6, hrz: 24, az: 40, el: -10, hlx: 1, hly: 12, hlz: 22, lx: 18, rx: -8, rz: 2, hp: -8 }],
    [18, {}],
  ] },
  // (it throws itself at the spot: a crouch, and off the floor head first; where it lands it bursts)
  dead_leap: { n: 12, hit: 11, keys: [
    [0, {}], [3, { pz: -7, pitch: 34, bend: 26, hlx: -4, hlz: 14, hrx: -5, hrz: 14, el: -20, hp: -20 }],
    [5, { px: 6, pz: 8, pitch: 48, bend: 10, lx: -5, lz: 2, rx: -9, rz: 3, hlx: 23, hlz: 40, hrx: 25, hrz: 42, el: 36, hp: -30 }],
    [8, { px: 10, pz: 16, pitch: 76, bend: 6, lx: -12, lz: 25, rx: -16, rz: 27, hlx: 32, hlz: 42, hrx: 34, hrz: 44, el: 10, hp: -40 }],
    [11, { px: 12, pz: 2, pitch: 104, bend: 6, lx: -12, lz: 28, rx: -15, rz: 32, hlx: 34, hlz: 12, hrx: 34, hrz: 12, el: -30, hp: -30 }], [12, { px: 12, pz: 0, pitch: 106, bend: 6, lx: -11, lz: 28, rx: -15, rz: 32, hlx: 34, hlz: 10, hrx: 34, hrz: 10, el: -30, hp: -30 }],
  ] },
  dead_burst: { n: 12, keys: [[0, { heap: 0.3, fling: 0.25, pz: -4 }], [3, { heap: 1, fling: 0.75, pz: -6 }], [11, { heap: 1, fling: 1, pz: -6 }]] },
  dead_crumble: { n: 12, keys: [[0, {}], [3, { pz: -3, pitch: 20, bend: 22, hp: 24, heap: 0.08 }], [8, { ...HEAP, heap: 0.9 }], [12, HEAP]] },
};
const FIELDS = Object.keys(DEAD_REST) as (keyof DeadPose)[];
export function deadPose(name: string, f: number): DeadPose {
  const m = DEAD_MOVES[name], last = m.keys[m.keys.length - 1][0], x = m.loop ? f % m.n : Math.min(last, f), out = {} as DeadPose;
  let i = 0;
  while (i < m.keys.length - 2 && x >= m.keys[i + 1][0]) i++;
  const [ta, a] = m.keys[i], [tb, b] = m.keys[i + 1], u = (x - ta) / (tb - ta), quick = m.hit !== undefined && tb === m.hit, k = quick ? u * u : m.loop && name === 'dead_run' ? u : u * u * (3 - 2 * u);
  for (const q of FIELDS) { const v = a[q] ?? DEAD_REST[q], w = b[q] ?? DEAD_REST[q]; out[q] = v + (w - v) * k; }
  return out;
}
export const DEAD_CANVAS: Canvas = { w: 150, h: 130, ax: 75, ay: 88 };
/** ONE OF HER DEAD at a pose. `who`: each lies in its own heap. */
export function paintDead(p: DeadPose, side: WuSide, who = 0, c: Canvas = DEAD_CANVAS, rim: string | null = WU_RIM, size = 1): Painted['px'] {
  const b = new Solid7(), m = stuffs(b);
  const fr = (yaw: number, pitch: number): [V3, V3, V3] => { const f: V3 = [cos(pitch) * cos(yaw), cos(pitch) * sin(yaw), -sin(pitch)], l: V3 = [-sin(yaw), cos(yaw), 0]; return [f, l, cross(f, l)]; };
  const hips = fr(p.yaw, p.pitch), chest = fr(p.yaw + p.twist, p.pitch + p.bend), face = fr(p.yaw + p.hy, p.hp - 20);
  const pel: V3 = [p.px, p.py, 19 + p.pz], rib = sum(pel, mul(hips[2], 5), mul(chest[2], 5.5)), neck = add(rib, mul(chest[2], 4.6)), head = sum(neck, mul(chest[2], 2.4), mul(face[2], 3.8), mul(face[0], 1.8));
  const joint = (a: V3, z: V3, l1: number, l2: number, pole: V3): V3 => { const d = sub(z, a), r = Math.min(len(d), l1 + l2 - 0.05), x = norm(d), q = sq(pole, x), k = (l1 * l1 - l2 * l2 + r * r) / (2 * r); return sum(a, mul(x, k), mul(q, Math.sqrt(Math.max(0, l1 * l1 - k * k)))); };
  // every bone is two ends: standing, and where it lies in the heap
  let n = 0;
  const laid = (a: V3, z: V3): [V3, V3] => {
    const i = n++;
    if (p.heap <= 0 && p.fling <= 0) return [a, z];
    const L = len(sub(z, a)), g = rnd(who + 1, i) * 360, far = (3 + 9 * Math.sqrt(rnd(who + 3, i))) * (1 + p.fling * 3.2), h = 1.2 + 2.6 * rnd(who + 5, i) * (1 - p.fling) + p.fling * 22 * rnd(who + 9, i) * (1 - p.fling) * 3;
    const w = rnd(who + 7, i) * 180, c0: V3 = [p.px * (1 - p.heap * 0.3) + cos(g) * far, p.py + sin(g) * far, h], dir: V3 = norm([cos(w), sin(w), 0.25 * rnd(i, 2) + p.fling * (1 - p.fling) * 2]);
    const late = clamp((p.heap * 1.35 - 0.35 * rnd(who, i))), k = late * late * (3 - 2 * late), mid = lerp3(lerp3(a, z, 0.5), c0, k), way = norm(lerp3(norm(sub(z, a)), dir, k), dir), up: V3 = [0, 0, Math.sin(k * Math.PI) * 4];
    return [sum(mid, mul(way, -L / 2), up), sum(mid, mul(way, L / 2), up)];
  };
  const bone = (name: string, a: V3, z: V3, r: number, ref?: V3): void => { const [x, y] = laid(a, z); longBone(b, name, m.bone, x, y, size > 1.5 ? r * 1.7 : r, ref); };
  for (const s of [1, -1]) {
    const N = s > 0 ? 'L' : 'R', hip = add(pel, mul(hips[1], 2.6 * s)), ank: V3 = s > 0 ? [p.lx, p.ly, p.lz + 1.4] : [p.rx, p.ry, p.rz + 1.4], kn = joint(hip, ank, 9.4, 9.4, hips[0]);
    const e = joint(hip, ank, 9.4, 9.4, hips[0]), reach = sub(ank, hip), foot = len(reach) > 18.7 ? add(hip, mul(norm(reach), 18.7)) : ank;
    bone(`thigh${N}`, hip, e, 1.0); bone(`shin${N}`, kn, foot, 0.85); bone(`foot${N}`, add(foot, mul(hips[0], -0.8)), sum(foot, mul(hips[0], 4), [0, 0, -0.6]), 0.8);
    const sh = sum(neck, mul(chest[1], 5.4 * s), mul(chest[2], -1.4)), ha: V3 = s > 0 ? [p.hlx, p.hly, p.hlz] : [p.hrx, p.hry, p.hrz], hr = len(sub(ha, sh)) > 17.4 ? add(sh, mul(norm(sub(ha, sh)), 17.4)) : ha;
    const el = joint(sh, hr, 8.8, 8.8, sum(mul(chest[2], -1), mul(chest[1], 0.5 * s), mul(chest[0], -0.5)));
    bone(`upper${N}`, sh, el, 0.82); bone(`fore${N}`, el, hr, 0.78); bone(`collar${N}`, add(neck, mul(chest[2], -0.8)), sh, 0.75);
    if (s < 0) {
      // (the whetted bone: broad at the hand, a flat blade to a point)
      const w: V3 = [cos(p.el) * cos(p.az), cos(p.el) * sin(p.az), sin(p.el)], [x, y] = laid(hr, add(hr, mul(w, 17))), d = norm(sub(y, x)), a = sq([0, 0, 1], d), q = cross(d, a);
      const P = (t: number, u: number, o: number): V3 => sum(lerp3(x, y, t), mul(a, u - 1.2 * t * t), mul(q, o));
      for (const g of [1, -1]) { b.quad('whet', m.bone, P(0, 1.6, 0), P(0.7, 1.5, 0), P(0.7, 0.2, g * 0.7), P(0, 0.2, g * 0.9)); b.quad('whet', m.bone, P(0, 0.2, g * 0.9), P(0.7, 0.2, g * 0.7), P(0.7, -1.9, 0), P(0, -1.5, 0), 0.06); b.tri('whet', m.bone, P(0.7, 1.5, 0), P(1, 0, 0), P(0.7, -1.9, 0), 0.04); }
    } else for (const u of [-1, 0, 1]) bone(`finger${u}`, hr, sum(hr, mul(norm(sub(hr, el)), 3.4), mul(chest[1], u * 1.3)), 0.55);
  }
  bone('pelvis', add(pel, mul(hips[1], -3)), add(pel, mul(hips[1], 3)), 1.6, hips[2]);
  bone('spine', pel, rib, 0.95); bone('spine2', rib, neck, 0.95);
  // (the dark inside its chest, so that the hoops stand apart)
  if (p.heap < 0.3 && p.fling <= 0) b.ball('hollow', m.lip, add(rib, mul(chest[0], -0.2)), mul(chest[0], 2.5), mul(chest[1], 3.4), mul(chest[2], 4.4), 4, 7, -0.4);
  // the ribs: three broad hoops a side, open before
  for (let i = 0; i < 3; i++) for (const s of [1, -1]) {
    const z = 3.2 - i * 2.9, w = [4.4, 4.8, 3.9][i], at = (d: number): V3 => sum(rib, mul(chest[2], z - Math.abs(d) * 0.012), mul(chest[0], -1 + 4.4 * cos(180 - d)), mul(chest[1], s * w * sin(d)));
    const [x, y] = laid(at(0), at(150)), [x0, y0] = [at(0), at(150)], off = (v: V3, k: number): V3 => (p.heap > 0 || p.fling > 0 ? sum(v, mul(sub(x, x0), 1 - k), mul(sub(y, y0), k)) : v);
    b.loft(`rib${i}${s}`, m.bone, along([0, 40, 85, 125, 150].map((d, j) => ({ p: off(at(d), j / 4), x: [0.8, 0.85, 0.9, 0.75, 0.4][j], y: 0.6 })), chest[2], 4), { cap: [true, true] });
  }
  // the skull, its spark, its crown of thorn
  const [ha, hz] = laid(add(head, mul(face[2], -3)), add(head, mul(face[2], 3))), hc = lerp3(ha, hz, 0.5), up = norm(sub(hz, ha)), ff = sq(face[0], up), fl = cross(up, ff);
  skullOf(b, m, 'skull', hc, [ff, fl, up], 4.7, p.heap > 0.75 ? 0 : 1);
  for (let i = 0; i < 7; i++) {
    const g = i * 51.4 + 12, o = add(mul(ff, cos(g)), mul(fl, sin(g))), g2 = g + 51.4, o2 = add(mul(ff, cos(g2)), mul(fl, sin(g2)));
    const at = (v: V3, r: number, z: number): V3 => sum(hc, mul(v, r), mul(up, z));
    b.loft('thorn', m.haft, along([{ p: at(o, 4.1, 3.4), x: 0.7, y: 0.7 }, { p: at(o2, 4.1, 3.4), x: 0.7, y: 0.7 }], up, 4), { dk: () => -0.25 });
    b.loft(`spike${i}`, m.haft, along([{ p: at(o, 4.1, 3.4), x: 0.65, y: 0.65 }, { p: at(o, 5.0, 6.2 + (i % 2)), x: 0.15, y: 0.15 }], ff, 4), { cap: [true, true], dk: () => -0.2 });
  }
  if (size > 1.5) {
    // (THE GIANT: many grown into one: their skulls look out of its chest and shoulders, their long bones lie along its limbs)
    for (const [y, z, x, r0] of [[3.4, 1.8, 3.6, 2.0], [-2.6, -1.6, 4.0, 2.1], [6.0, 5.2, 0.6, 2.3], [-6.2, 4.6, 0.8, 2.2], [0.4, 4.8, 3.2, 1.7]]) skullOf(b, m, `many${y}`, sum(rib, mul(chest[0], x), mul(chest[1], y), mul(chest[2], z)), [norm(add(chest[0], mul(chest[1], y * 0.08))), chest[1], chest[2]], r0, 1);
    for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, a = i % 4 < 2 ? add(pel, mul(hips[1], 2.6 * s)) : sum(neck, mul(chest[1], 5.4 * s)), z: V3 = i % 4 < 2 ? (s > 0 ? [p.lx, p.ly, 2] : [p.rx, p.ry, 2]) : s > 0 ? [p.hlx, p.hly, p.hlz] : [p.hrx, p.hry, p.hrz], t = rnd(i, 1) * 0.6, o: V3 = [2.2 * (rnd(i, 2) - 0.3), 2.8 * (rnd(i, 3) - 0.5), 0]; longBone(b, `more${i}`, m.bone, add(lerp3(a, z, t), o), add(lerp3(a, z, t + 0.36), mul(o, 0.6)), 0.75); }
  }
  if (size !== 1) { for (const t of b.tris) (t as { p: unknown }).p = t.p.map((v) => mul(v, size)); for (const d of b.dots) d.p = mul(d.p, size); }
  const st = turnedStage(stage('front', c.ax, c.ay, c), SPIN[side]);
  return rimmed(paint7(b, st, [], c.w, c.h, null), rim, 90).px;
}

/** (turned out of the aim to whichever hand shows it broader, by 26 degrees) */
function broad(side: WuSide): number {
  const st = turnedStage(stage('front', 0, 0, { w: 8, h: 8 }), SPIN[side]);
  const area = (o: number): number => { const F: V3 = [cos(o), sin(o), 0], U = sq(norm([0.1, 0.24, 1]), F), o0 = st.at([0, 0, 0]), f = st.at(F), u = st.at(U); return Math.abs((f[0] - o0[0]) * (u[1] - o0[1]) - (f[1] - o0[1]) * (u[0] - o0[0])); };
  return area(26) > area(-26) ? 26 : -26;
}
export const WHEEL_CANVAS: Canvas = { w: 230, h: 200, ax: 115, ay: 156 };
/** THE WHEEL OF BONE: the scythe turning over and over along the aim, as high as a door: her blade and a second one of bone after it, skulls and ribs between. `turn`: degrees; `step`: 1 to 3. */
export function paintWheel(turn: number, side: WuSide, step = 3, look: ScytheLook = 'plain', c: Canvas = WHEEL_CANVAS, rim: string | null = WU_RIM): Painted['px'] {
  const b = new Solid7(), m = stuffs(b), k = [0.76, 0.96, 1.2][step - 1], mid: V3 = [0, 0, 40 * k + 3];
  // (it leans a little out of the upright, so that it is never seen on its edge)
  const out = broad(side), F: V3 = norm([cos(out), sin(out), 0]), U: V3 = norm([0.1, 0.24, 1]), way = (a: number): V3 => add(mul(F, cos(a)), mul(sq(U, F), sin(a))), n = norm(cross(way(0), way(90)));
  const w0 = way(-turn), b0 = way(-turn - 90);
  scytheOf(b, m, { butt: add(mid, mul(w0, -HAFT_LONG * 0.5)), top: add(mid, mul(w0, HAFT_LONG * 0.5)), way: w0, blade: b0 }, 0.35, look);
  const R = 31, from = b.tris.length;
  for (const [a0, a1] of [[-10, -168], [172, 14]] as const) {
    // (a broad crescent of bone laid along the rim, thick where it leads, to a point behind)
    const N = 9, at = (i: number): { p: V3; o: V3; w: number } => { const t = i / N, a = -turn + a0 + (a1 - a0) * t, o = way(a); return { p: add(mid, mul(o, R - 6 + 13 * t * t)), o, w: 11 * Math.pow(1 - t, 0.6) * (t < 0.1 ? 0.7 + 3 * t : 1) }; };
    for (let i = 0; i < N; i++) {
      const A = at(i), B = at(i + 1), q = (v: typeof A, u: number, s: number): V3 => sum(v.p, mul(v.o, u * v.w), mul(n, s * 1.3));
      for (const s of [1, -1]) { b.quad(`rim${a0}`, m.steel, q(A, 0.5, 0), q(B, 0.5, 0), q(B, 0, s), q(A, 0, s)); b.quad(`rim${a0}`, m.steel, q(A, 0, s), q(B, 0, s), q(B, -0.35, 0), q(A, -0.35, 0), -0.05); }
      b.quad(`edge${a0}`, m.light, q(A, 0.5, 0), q(B, 0.5, 0), sum(q(B, 0.5, 0), mul(B.o, 1.7)), sum(q(A, 0.5, 0), mul(A.o, 1.7)));
      const L = 9 * (1 - i / N) + 4, r1 = rnd(i, a0), dir = norm(add(mul(A.o, 0.9), mul(way(-turn + a0 + (a1 - a0) * (i / N) + 90), 0.9)));
      if (i % 4 === 1) skullOf(b, m, `sk${a0}${i}`, sum(A.p, mul(A.o, -1), mul(n, i % 2 ? 2 : -2)), [mul(n, i % 2 ? 1 : -1), dir, A.o], 3.6, 1);
      else longBone(b, `bn${a0}${i}`, m.bone, sum(A.p, mul(A.o, 1), mul(n, r1 > 0.5 ? 1.8 : -1.8)), sum(A.p, mul(A.o, 1), mul(dir, L), mul(n, r1 > 0.5 ? 1.8 : -1.8)), 1.5, n);
    }
  }
  for (let i = 0; i < 2; i++) { const a = -turn + [62, 236][i]; b.loft(`spoke${i}`, m.bone, along([0, 0.3, 0.6, 0.85, 1].map((k) => ({ p: add(mid, mul(way(a + k * 46), 4 + 23 * k)), x: 2.4 * (1 - 0.6 * k), y: 1.7 * (1 - 0.6 * k) })), n, 5), { cap: [true, true] }); }
  for (let i = from; i < b.tris.length; i++) if (b.tris[i].m === m.light) (b.tris[i].uv as unknown as number[]).fill(4);
  if (k !== 1) for (const t of b.tris) (t as { p: unknown }).p = t.p.map((v) => add(mid, mul(sub(v, mid), k)));
  if (k !== 1) for (const d of b.dots) d.p = add(mid, mul(sub(d.p, mid), k));
  const st = turnedStage(stage('front', c.ax, c.ay, c), SPIN[side]);
  return rimmed(paint7(b, st, [], c.w, c.h, null), rim).px;
}
/** ONE BONE that flies (to the blade, out of a burst): its kind (0 long, 1 rib, 2 skull), turned over. */
export function paintBone(kind: number, turn: number, c: Canvas = { w: 40, h: 40, ax: 20, ay: 20 }, rim: string | null = null): Painted['px'] {
  const b = new Solid7(), m = stuffs(b), a: V3 = [cos(turn), sin(turn) * 0.6, sin(turn)], w = norm(a), u = sq([0.2, -0.4, 1], w);
  if (kind === 0) longBone(b, 'bone', m.bone, mul(w, -5.5), mul(w, 5.5), 1.35);
  else if (kind === 1) b.loft('rib', m.bone, along([-1, -0.4, 0.2, 0.7, 1].map((t) => ({ p: add(mul(w, t * 6.5), mul(u, 3.4 * (1 - t * t))), x: 1.3 * (1.15 - 0.5 * Math.abs(t)), y: 0.9 })), cross(w, u), 4), { cap: [true, true] });
  else skullOf(b, m, 'skull', [0, 0, 0], [w, cross(u, w), u], 3.9, 1);
  return rimmed(paint7(b, stage('front', c.ax, c.ay, c), [], c.w, c.h, null), rim, 0).px;
}
