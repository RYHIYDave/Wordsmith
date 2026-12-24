// THE CANYON SCORPION PAINTED AGAIN (floor 8; behind MOUNTAIN_TWO_ANEW, off). WHAT IT IS stays (act1_figs/scorpion.ts; act1/scorpion.gd): it darts and stands
// dead still; both its pincers held wide and snapped shut at 17 thirtieths, two tiles before it; acid spat out of its sting at 26 thirtieths.
// NOW: A SHIELD, A HOOK AND A HAMMER. Low and broad, its back one wide plate of the canyon's red rock; its left claw a crusher as big as its
// body, carried before it like a shield, its right one long and thin; behind them the tail stands up, each joint heavier than the last, and the sting
// hangs over all of it, the one thing in it that glows. (Before: a small thing of even orange beads.)
import { Body, settled, steps, WORLD, X, add, along, at, bent, chips, hash, keyed, lerp, mix3, mul, norm, plate, puff, smooth, sub, tipped, turned } from './mountain2_solid';
import type { Clip, Fr, Pose, V3 } from './mountain2_solid';

const REST: Pose = { x: 0, h: 9.5, pitch: -3, roll: 0, twist: 0, t0: 128, tb: 30, sw: 0, lf: 27, ll: 14, lu: 11, lo: 0.5, rf: 29, rl: -13, ru: 10, ro: 0.5, run: 0, ph: 0, wide: 1, glow: 0.7, eyes: 1, limp: 0, spit: -1, clap: -1, dust: -1 };
const SEG = 6, LINK = 7.4;
/** Where its sting's point is when it spits, its own lengths before it and up: as act1/scorpion.gd SPIT_FROM has it. */
const SPIT_AT: readonly [number, number] = [20.98, 23.51];
/** Its tail's joints, the sting's point the last: `t0` how it leaves its body (degrees, 90 straight up, more is backward), `tb` how much each joint turns on. */
export function tail(P: Pose): V3[] {
  const T = turned(WORLD, [P.x, 0, P.h], P.pitch, P.roll, P.twist), pts: V3[] = [at(T, [-15, 0, 2])];
  let a = P.t0;
  for (let i = 0; i <= SEG; i++) { const l = i === SEG ? 10 : LINK, r = (a * Math.PI) / 180, s = (P.sw * Math.PI * (i + 1)) / (180 * SEG); pts.push(add(add(add(pts[i], T.x, Math.cos(r) * Math.cos(s) * l), T.y, Math.sin(s) * l), T.z, Math.sin(r) * l)); a -= P.tb * (i < 1 ? 0.5 : i === SEG - 1 ? 1.5 : 1); }
  return pts;
}
const aimed = (q: Pose): Pose => { let b = { ...q }, d = 1e9; for (let t0 = 90; t0 < 178; t0 += 1.5) for (let tb = 5; tb < 34; tb += 0.75) { const p = tail({ ...q, t0, tb }), e = p[p.length - 1], m = Math.hypot(e[0] - SPIT_AT[0], e[2] - SPIT_AT[1]); if (m < d) { d = m; b = { ...q, t0, tb }; } } return b; };

/** A claw: its palm at `o` along `z`, open by `open` (0 shut), `k` how heavy, `m` its side. */
function claw(o: Body, w: V3, z: V3, open: number, k: number, s: number): void {
  const F = along(w, z, [0, 0, 1]), W = k, L = 13 + 3 * k, y = (v: number): number => -v * s; // (x of it is up, y across, z along)
  const ring = (d: number, a: number, b: number, off: number): V3[] => [[-1, -0.5], [-0.4, -1], [0.5, -1], [1, -0.4], [1, 0.4], [0.5, 1], [-0.4, 1], [-1, 0.5]].map(([p, q]) => at(F, [p * a, y(off + q * b), d]));
  o.next(0.02); o.loft([ring(-1.5, 2.2, 2.4, 0), ring(3, 3.6 * W, 5 * W, 0.6 * W), ring(8.5, 3.8 * W, 5.6 * W, 0.8 * W), ring(L * 0.72, 2.8 * W, 3.8 * W, 1.6 * W)], () => X.plate);
  // (a ridge on its back)
  o.next(0.08); o.blade(at(F, [3.4 * W, y(0.2), 1]), at(F, [3.6 * W, y(1), L * 0.86]), F.y, 3.4 * W, X.plate);
  // (the fixed finger, and the one that shuts on it)
  const f1 = [at(F, [0, y(2.6 * W), L * 0.6]), at(F, [0, y(4.6 * W + 1 * open), L * 0.6 + 7 * W]), at(F, [0, y(0.6 * W), L * 0.6 + 13.5 * W])];
  o.next(0.04); o.rod(f1, [2.7 * W, 2.1 * W, 0.3], X.plate, 5);
  const g = open * 1.05, h = at(F, [0, y(-2.8 * W), L * 0.6]), R = (a: number, b: number): V3 => at(F, [0, y(-2.8 * W + a * Math.cos(g) - b * Math.sin(g)), L * 0.6 + a * Math.sin(g) + b * Math.cos(g)]);
  o.next(-0.04); o.rod([h, R(-1.8 * W, 6.5 * W), R(2.6 * W, 12.6 * W)], [2.4 * W, 1.9 * W, 0.3], X.joint, 5);
  for (const b of [5, 8]) { o.next(0.2); o.rod([R(-0.6 * W, b * W), R(1.6 * W, (b + 0.6) * W)], [0.9 * W, 0.2], X.horn, 3); }
}
export function tips(P: Pose): V3 { const u = norm([1, 0, -0.1]); return add([P.lf + P.x, P.ll, P.lu], u, 24); }

function build(P: Pose): Body {
  const o = new Body(), T = turned(WORLD, [P.x, 0, P.h], P.pitch, P.roll, P.twist);
  // ITS LEGS: four a side, bent high, sharp
  for (const e of [1, -1]) for (let i = 0; i < 4; i++) {
    const hip = at(T, [8 - i * 5, e * 7.6, -1]), q = (((P.ph + (i % 2 ? 0.5 : 0) + (e > 0 ? 0 : 0.5)) % 1) + 1) % 1, m = q < 0.5 ? lerp(0.5, -0.5, q * 2) : lerp(-0.5, 0.5, smooth(q * 2 - 1));
    let ft: V3 = [[15, 5, -6, -17][i] + P.x * (P.run ? 1 : 0.35) + 19.6 * m * P.run, e * [18, 21.5, 21, 17][i] * P.wide, q < 0.5 || !P.run ? 0 : 5 * Math.sin((q * 2 - 1) * Math.PI)];
    if (P.limp > 0) ft = mix3(ft, at(T, [2 - i * 2, e * (5 + i), -10]), P.limp);
    const { j, e: end } = bent(hip, ft, 10.5, 15, [[0.5, 0.15, -0.15, -0.5][i], e * 0.5, 1]);
    o.next(e > 0 ? 0.02 : -0.05); o.rod([hip, j], [2.6, 2.1], X.plate, 4); o.next(0.04); o.rod([j, end], [2.1, 0.35], X.plate, 4); o.next(0.05); o.rod([mix3(hip, j, 0.86), mix3(j, end, 0.1)], [2.5, 2.5], X.joint, 4);
  }
  // ITS BODY: belly, five plates narrowing back, the wide shield before them
  o.next(-0.1); o.ball(T, [-2, 0, -0.6], [15, 8.4, 4.4], X.plate, 8, 5);
  for (let i = 4; i >= 0; i--) {
    const x = -2.6 - i * 3.5, w = 10.6 - i * 1.35, p = (a: number, b: number, c: number): V3 => at(T, [x + a, b * w, c]), z = 5.4 - i * 0.35;
    o.next(i % 2 ? -0.05 : 0.02); o.quad(p(3.4, -0.5, z - 0.4), p(3.4, 0.5, z - 0.4), p(-2.6, 0.5, z + 1.2), p(-2.6, -0.5, z + 1.2), X.plate); for (const e of [-1, 1]) o.quad(p(3.4, 0.5 * e, z - 0.4), p(3.4, e, 0), p(-2.8, e * 1.06, 0), p(-2.6, 0.5 * e, z + 1.2), X.plate);
    o.next(-0.16); o.quad(p(-2.6, -0.5, z + 1.2), p(-2.6, 0.5, z + 1.2), p(-3.4, 0.5, z - 1.4), p(-3.4, -0.5, z - 1.4), X.joint);
  }
  o.next(0.05); plate(o, turned(T, [0, 0, 1.6], 7, 0, 0), [[-1.5, -8], [4, -11.6], [11, -9.8], [15.4, -4.4], [14, 0], [15.4, 4.4], [11, 9.8], [4, 11.6], [-1.5, 8]], 2.6, X.plate, 3.2, X.joint);
  for (const e of [1, -1]) { const p = at(T, [11.4, e * 2.8, 5.8]); if (P.eyes > 0.2) { o.mark(p, X.eye, P.eyes > 1.2 ? 5 : 3, 2, 1, 3); o.shines.push({ p, r: 2.2, color: '#ff4f8a', a: 0.35 * Math.min(1, P.eyes) }); } o.next(0.1); o.rod([at(T, [14, e * 2.2, 0.4]), at(T, [18.4, e * 1.4, -1.6])], [1.8, 0.4], X.horn, 4); }
  // ITS TAIL: joints like cut stones, each larger; the sting
  const J = tail(P);
  for (let i = 0; i < SEG; i++) { const a = J[i], b = J[i + 1], r = 2.9 + i * 0.36; o.next(-0.12); o.rod([mix3(a, b, 0.75), add(b, sub(b, a), 0.1)], [r * 0.7, r * 0.7], X.joint, 5); o.next(i % 2 ? -0.02 : 0.05); o.rod([a, mix3(a, b, 0.3), mix3(a, b, 0.86)], [r * 0.72, r * 1.12, r * 1.02], X.plate, 6); }
  { const a = J[SEG], b = J[SEG + 1], u = norm(sub(b, a)); o.next(0.1 * P.glow - 0.1); o.rod([a, add(a, u, 3), add(a, u, 6.4)], [2.6, 5, 2.4], X.sting, 7); o.next(0.1); o.rod([add(a, u, 5.8), b], [2, 0.25], X.horn, 5); if (P.glow > 0.05) o.shines.push({ p: add(a, u, 3), r: 5 + 4 * P.glow, color: '#ff4f8a', a: 0.4 * P.glow }); }
  // ITS CLAWS: the crusher on its left, the long one on its right
  for (const e of [1, -1]) {
    const sh = at(T, [12, e * 8, 0]), w: V3 = e > 0 ? [P.lf + P.x, P.ll, P.lu] : [P.rf + P.x, P.rl, P.ru], { j, e: end } = bent(sh, w, 11, 11, [-0.3, e * 1, 0.7]);
    o.next(-0.03); o.rod([sh, j], [2.7, 3], X.joint, 5); o.next(0.02); o.rod([j, end], [3, 2.4], X.plate, 5);
    const z = norm([1, -e * 0.24 - (w[1] * 0.5) / 40, -0.08 + (w[2] - 10) * 0.012]);
    claw(o, end, z, e > 0 ? P.lo : P.ro, e > 0 ? 1.5 : 0.8, e);
  }
  // (its claws clapped to: chips of horn and dust, where they meet)
  if (P.clap >= 0 && P.clap < 1) { const c: V3 = [P.x + 53, 0, 9]; chips(o, c, P.clap * 0.3, 12, 17, [X.horn, X.plate], 130, 1.7); puff(o, [c[0], 0, 5], 15, 0.12 + P.clap * 0.86, 9, 6); }
  // (the acid, as it leaves the sting)
  if (P.spit >= 0 && P.spit < 1) { const p = J[SEG + 1], u = norm(sub(p, J[SEG])); for (let i = 0; i < 7; i++) { const d = add(p, add(mul(u, 4), [3 * hash(i, 1) + 2, 6 * (hash(i, 2) - 0.5), 4 * (hash(i, 3) - 0.3)]), 0.6 + P.spit * 3); o.next(); o.ball({ ...WORLD, o: d }, [0, 0, 0], [2.6 * (1 - P.spit), 1.8 * (1 - P.spit), 1.8 * (1 - P.spit)], X.acid, 5, 4); } o.shines.push({ p, r: 9, color: '#d8e070', a: 0.5 * (1 - P.spit), always: true }); }
  if (P.dust >= 0) puff(o, [P.x, 0, 0], 22, P.dust, 9, 3);
  return o;
}
const idle = (f: number): Pose => { const a = (f / 16) * 6.283; return { ...REST, h: 9.5 + 0.5 * Math.sin(a), t0: 128 + 3 * Math.sin(a), sw: 7 * Math.sin(a), lo: 0.45 + 0.3 * Math.max(0, Math.sin(a * 2)), ro: 0.45 + 0.4 * Math.max(0, Math.sin(a * 2 + 2)), glow: 0.65 + 0.3 * Math.sin(a) }; };
const walk = (f: number): Pose => { const a = (f / 8) * 6.283; return { ...REST, run: 1, ph: f / 8, h: 9.2 + 0.7 * Math.sin(a * 2), sw: 8 * Math.sin(a), t0: 134, lo: 0.3, ro: 0.3, lu: 13, ru: 12, twist: 3 * Math.sin(a) }; };
const R0 = idle(0);
// THE SNAP: back on its hind legs, both claws thrown wide and high, held trembling; the whole beast flung forward, shut on the 17th
const snap = keyed(R0, [[0, {}], [3, { h: 7, x: -2, lf: 23, rf: 25 }, 'out'], [9, { x: -9, h: 13.5, pitch: -24, lf: 15, ll: 27, lu: 30, lo: 1.15, rf: 16, rl: -27, ru: 30, ro: 1.15, t0: 146, tb: 20, eyes: 1.5, glow: 1.2 }, 'out'], [15, { x: -10.5, pitch: -27, ll: 28 }, 'lin'], [16, { x: 6, pitch: -4, h: 10, lf: 28, ll: 20, lu: 15, rf: 30, rl: -20, ru: 14 }, 'lin'], [17, { x: 14, pitch: 11, h: 7.4, lf: 32, ll: 7, lu: 9, lo: -0.02, rf: 32, rl: -6.5, ru: 8, ro: -0.02, t0: 104, tb: 25, clap: 0.02 }, 'lin'], [21, { x: 13, h: 7.2, clap: 1 }, 'lin'], [22, { clap: -1 }, 'lin'], [27, { x: 4, h: 9, pitch: 0, eyes: 1 }], [30, { ...R0 }]]);
// THE SPIT: down in front, claws braced on the rock, its tail drawn far back, the sting swelling; whipped over, the glob leaves it on the 26th
const FLUNG = aimed({ ...R0, x: 2, h: 7.4, pitch: 9 });
const spit = keyed(R0, [[0, {}], [7, { x: -3, h: 8, pitch: 6, lf: 24, ll: 18, lu: 5, rf: 26, rl: -17, ru: 5, lo: 0.2, ro: 0.2, t0: 158, tb: 12, glow: 1 }, 'out'], [22, { x: -5, t0: 172, tb: 9, glow: 1.7, h: 7, eyes: 1.5 }, 'io'], [24, { x: -5, t0: 174 }, 'lin'], [26, { x: 2, h: 7.4, pitch: 9, t0: FLUNG.t0, tb: FLUNG.tb, sw: 0, spit: 0.01, glow: 1.3 }, 'lin'], [30, { x: 3, t0: FLUNG.t0 - 8, tb: FLUNG.tb + 1, spit: 0.95, glow: 0.2 }, 'out'], [31, { spit: -1 }, 'lin'], [40, { x: 0, h: 9, pitch: 0, glow: 0.3, eyes: 1 }], [48, { ...R0 }]]);
const reel = keyed(R0, [[0, {}], [1.4, { x: -9, h: 13, pitch: -24, roll: 14, twist: 14, lf: 20, ll: 24, lu: 27, lo: 1.1, rf: 19, rl: -24, ru: 23, ro: 1.1, t0: 100, tb: 14, sw: 40, eyes: 1.5 }, 'snap'], [6, { x: -9, h: 8, pitch: -4, roll: 4, sw: 10 }, 'in'], [14, { ...R0 }]]);
const D0 = { ...R0, over: 0, hop: 0 };
// (it dies: up, stung by its own tail's weight, over on its side; legs and tail wind in; the light in the sting the last to go)
const die = keyed(D0, [[0, {}], [3, { x: -8, h: 14, pitch: -30, lf: 21, ll: 23, lu: 22, rf: 21, rl: -23, ru: 22, lo: 1.2, ro: 1.2, t0: 96, tb: 8, sw: 30, eyes: 1.6 }, 'snap'], [9, { over: 120, hop: 4, limp: 0.3, tb: 24, t0: 120, h: 9, pitch: 0 }, 'in'], [12, { over: 178, hop: 0, limp: 0.6, eyes: 0, glow: 0.7 }, 'in'], [22, { limp: 1, tb: 44, sw: 10, lf: 22, rf: 22, ll: 11, rl: -11, lo: 0.2, ro: 0.2, glow: 0.3 }], [33, { glow: 0 }]]);
const fly = keyed(D0, [[0, {}], [2, { x: -8, over: -60, hop: 16, t0: 176, tb: 4, sw: 40, lf: 22, ll: 22, lu: 17, rf: 22, rl: -22, ru: 17, lo: 1.2, ro: 1.2, wide: 1.2, eyes: 1.5 }, 'snap'], [7, { over: -170, hop: 14, x: -12 }, 'lin'], [10, { over: -178, hop: 0, limp: 0.4, eyes: 0 }, 'in'], [18, { limp: 0.9, glow: 0.2, tb: 22 }], [22, { glow: 0 }]]);
const over = (g: (f: number) => Pose) => (f: number): Body => { const q = g(f); return tipped(build(q), q.x, 9, q.over, q.hop); };
// (asleep: flat on the rock, claws folded before its eyes, its tail laid round it)
const SLEEP: Pose = { ...REST, h: 5.4, pitch: 0, lf: 21, ll: 6, lu: 4, lo: 0, rf: 20, rl: -9, ru: 4, ro: 0, t0: 178, tb: 2, sw: 150, glow: 0.12, eyes: 0, wide: 0.9 };
const wake = keyed(SLEEP, [[0, {}], [4, { glow: 1.2, eyes: 1.4, t0: 160, sw: 50, tb: 14, h: 7 }], [9, { h: 13, pitch: -12, sw: 0, t0: 118, tb: 26, lf: 22, ll: 24, lu: 22, lo: 1.1, rf: 22, rl: -24, ru: 22, ro: 1.1 }, 'out'], [12, { ...R0 }]]);
/** The glob: a clot of acid that turns over, drawn out behind; drops come off it. */
function glob(f: number): Body {
  const o = new Body(); o.aloft = true; const a = (f / 6) * 6.283, F: Fr = turned(WORLD, [0, 0, 0], a * 57.3 / 2, 20, 0);
  o.next(-0.1); o.ball(F, [0, 0, 0], [6.6, 5.2, 5.6], X.acid, 7, 5); o.next(0.18); o.ball(F, [1.4, 1, 2.2], [3.6, 3, 2.8], X.acid, 6, 4);
  for (let i = 0; i < 4; i++) { const b = a + i * 1.7, r = 8 + 3 * hash(i, 2); o.next(); o.ball({ ...WORLD, o: [-Math.abs(Math.cos(b)) * r, Math.sin(b) * 4, 3 + 3 * Math.sin(b * 1.3)] }, [0, 0, 0], [1.7, 1.4, 1.4], X.acid, 5, 3); }
  o.shines.push({ p: [0, 0, 0], r: 8, color: '#d8e070', a: 0.5, always: true });
  return o;
}
const of = (g: (f: number) => Pose) => (f: number): Body => build(g(f));
export const SCORPION_POSES = { idle, snap, spit };
export const SCORPION: Record<string, Clip> = {
  idle: { frames: 16, fps: 10, draw: of(idle), hold: steps([0, 2]) }, walk: { frames: 8, fps: 16, draw: of(walk) },
  attack: { frames: 31, fps: 30, draw: (f) => { const q = snap(f); return build(f > 9 && f < 15 ? { ...q, lo: q.lo + (f % 2 ? 0.1 : 0) } : q); }, hold: steps([0, 3], [9, 2], [14, 1], [23, 4]) },
  die: { frames: 34, fps: 30, draw: over(die), hold: settled(24, 33, [0, 2], [12, 12]) }, reel: { frames: 15, fps: 30, draw: of(reel), hold: steps([0, 1], [2, 3]) },
  spit: { frames: 49, fps: 30, draw: of(spit), hold: steps([0, 4], [23, 1], [31, 6]) }, glob: { frames: 6, fps: 18, draw: glob },
  doze: { frames: 1, fps: 1, draw: () => build(SLEEP) }, wake: { frames: 13, fps: 30, draw: of(wake), hold: steps([0, 2]) }, fly: { frames: 24, fps: 30, draw: over(fly), hold: steps([0, 2], [10, 5]) },
};
export const STUNG = (f: number): V3 => { const p = tail(spit(f)); return p[p.length - 1]; };
