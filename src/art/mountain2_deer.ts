// THE TWISTED DEER PAINTED AGAIN (floor 9; behind MOUNTAIN_TWO_ANEW, off). WHAT IT IS stays (twisted_deer.ts, act1/deer.gd): a deer the wood has grown
// wrong; it gores at 19 thirtieths, its head hooked up through him; it stamps at 0.45 and 0.6 s, bursts off at 0.93 s and gallops down its lane till 1.55 s,
// a hedge of bramble behind it.
// NOW ONE OF THE HOLLOW STAG'S (stag_anew.ts): his bone face, his ribs standing bare over the dark, his hide in torn plates. Its own outline: ONE
// ANTLER. The one on its left is as long as itself, swept out and forward like a scythe, its tines all on one side; the other is a stump. The weight of
// it has pulled its neck crooked and its withers up into a hump; out of its open flank the bramble stands in arches over its back.
import { Body, steps, WORLD, X, add, at, bent, chips, hash, keyed, lerp, mix3, mul, norm, puff, smooth, sub, tipped, turned } from './mountain2_solid';
import type { Clip, Fr, M, Pose, V3 } from './mountain2_solid';

const REST: Pose = { x: 0, h: 38, pitch: 3, roll: 0, twist: 0, neck: 16, bend: -20, head: 34, turn: -6, tilt: 13, fl: 2, flu: 0, fr: -3, fru: 0, hl: -3, hlu: 0, hr: 3, hru: 0, tail: 0, eyes: 1, gape: 0, limp: 0, burr: 0, dust: -1, dx: 18, tear: -1 };
const SEC = 10;
/** Points of one bent line through four. */
const curved = (L: readonly V3[], n: number): V3[] => Array.from({ length: n }, (_, i) => { const u = i / (n - 1), a = mix3(L[0], L[1], u), b = mix3(L[1], L[2], u), c = mix3(L[2], L[3], u); return mix3(mix3(a, b, u), mix3(b, c, u), u); });
/** Its trunk, rump to breast: along, up, half across, half high above and below its line. */
const TRUNK: readonly (readonly [number, number, number, number, number])[] = [[-20, 0.5, 2.4, 2.6, 4], [-17, 1.4, 5.6, 4.6, 7.4], [-12, 1.6, 6.4, 5, 8], [-6.5, 0.4, 4.4, 4.2, 5.4], [0, 0.4, 4.8, 4.4, 7], [6, 1.6, 6.2, 6.8, 9], [11.5, 2.4, 6.4, 7.8, 9.2], [16, 1, 4.8, 5.4, 7]];
const ring = (F: Fr, r: readonly number[], n = SEC): V3[] => Array.from({ length: n }, (_, j) => { const a = ((j + 0.5) / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), sq = Math.sign(c) * Math.abs(c) ** 0.8; return at(F, [r[0], sq * r[2], r[1] + s * (s > 0 ? r[3] : r[4])]); });
export function deerHead(P: Pose): { T: Fr; H: Fr; n0: V3; n1: V3; n2: V3 } {
  const T = turned(WORLD, [P.x, 0, P.h], P.pitch, P.roll, P.twist), n0 = at(T, [13.5, 0, 4]);
  const N1 = turned({ ...T, o: n0 }, [0, 0, 0], -P.neck, 0, P.turn * 0.4), n1 = at(N1, [11, 1.6, 0]), N2 = turned({ ...T, o: n1 }, [0, 0, 0], -(P.neck + P.bend + 34), 0, P.turn * 0.8), n2 = at(N2, [11, -1, 0]);
  return { T, H: turned({ ...T, o: n2 }, [0, 0, 0], P.head, P.tilt, P.turn), n0, n1, n2 };
}
/** The great antler's line, root to point, in its head's own ways: out, up, and swept forward over its nose. */
const BEAM: readonly V3[] = [[-2, 2.6, 4], [-7, 8, 12], [-6, 15, 22], [3, 19, 31], [15, 18, 36], [27, 12, 37]];
export const antler = (P: Pose): V3 => at(deerHead(P).H, BEAM[5]);

function build(P: Pose): Body {
  const o = new Body(), { T, H, n0, n1, n2 } = deerHead(P);
  // ITS LEGS: haunch and shoulder in plates of hide, the bone bare from hock and knee, dark split hooves
  const leg = (fore: boolean, e: number, f: number, u: number): void => {
    const hip = at(T, fore ? [11, e * 5, -1] : [-13.5, e * 5, 0]);
    let ft: V3 = [(fore ? 14 : -17) + f + P.x, e * 6.4, u];
    if (P.limp > 0) ft = mix3(ft, at(T, fore ? [20, e * 7, -22] : [-22, e * 7, -24]), P.limp);
    const lit = e > 0 ? 0.02 : -0.06, h: M = e > 0 ? X.hide : X.hidedark;
    if (fore) {
      const fet = add(ft, [-1.5, 0, 5]), { j: kn, e: en } = bent(hip, fet, 16.5, 16, [1, 0, 0.1]);
      o.next(lit); o.rod([at(T, [10, e * 4.4, 5]), mix3(hip, kn, 0.45), kn], [5.4, 4, 2.3], h, 6); o.next(lit + 0.03); o.rod([kn, mix3(kn, en, 0.5), en], [2.3, 1.7, 1.9], e > 0 ? X.bone : h, 5); o.next(-0.05); o.rod([en, add(en, [3.3, 0, -4.4])], [2, 2.7], X.horn, 5);
    } else {
      const fet = add(ft, [-1, 0, 5]), hk0 = add(fet, [-5, 0, 11]), { j: kn, e: hk } = bent(hip, hk0, 13, 14, [1, 0, 0.35]), toe = add(hk, [5, 0, -11]);
      o.next(lit); o.rod([at(T, [-13, e * 4.6, 3]), mix3(hip, kn, 0.5), kn], [6.4, 6, 3.2], h, 6); o.next(lit); o.rod([kn, hk], [3, 1.9], h, 5); o.next(lit + 0.03); o.rod([add(hk, norm(sub(hk, toe)), 1.6), toe], [2, 1.7], e < 0 ? X.bone : h, 5); o.next(-0.05); o.rod([toe, add(toe, [2.8, 0, -4.4])], [1.9, 2.6], X.horn, 5);
    }
  };
  leg(false, -1, P.hr, P.hru); leg(true, -1, P.fr, P.fru); leg(false, 1, P.hl, P.hlu); leg(true, 1, P.fl, P.flu);
  // ITS TRUNK, its flank open between haunch and shoulder: the dark in it, ribs over the dark
  o.next(0);
  o.loft(TRUNK.map((r) => ring(T, r)), (i, j) => { const a = ((j + 1) / SEC) * 360; return i >= 2 && i <= 4 && !(a > 50 && a < 130) ? null : (i + j) % 5 === 0 || a > 220 ? X.hidedark : X.hide; }, (i, j) => (hash(i, j, 4) - 0.5) * 0.12);
  o.next(-0.1); o.loft(TRUNK.slice(1, 7).map((r) => ring(T, [r[0], r[1], r[2] * 0.62, r[3] * 0.7, r[4] * 0.7])), () => X.void);
  for (const e of [-1, 1]) for (let i = 0; i < 5; i++) { const x = -8.5 + i * 3.8, w = lerp(5, 6.4, i / 4), lo = lerp(5, 9.4, i / 4), gone = i === 1 && e > 0 ? 0.55 : 1; o.next(0.06); o.rod([[x, e * 1.6, 5], [x + 0.6, e * w, 2.4], [x + 2, e * w * 0.92, 2.4 - lo * 0.7], [x + 3.4, e * 1.6, 1 - lo]].slice(0, gone < 1 ? 3 : 4).map((p) => at(T, p as unknown as V3)), [1.1, 1.6, 1.35, 0.7], X.bone, 4); }
  // (plates of hide lying loose on haunch, back and hump, and torn off over the ribs)
  for (let i = 0; i < 20; i++) { const x = [-18, -14.5, -11, 5, 8.5, 12, 15][i % 7], e = i % 2 ? 1 : -1, a = 0.4 + 1.1 * hash(i, 3), k = TRUNK.reduce((b, r) => (Math.abs(r[0] - x) < Math.abs(b[0] - x) ? r : b)), y = Math.cos(a) * k[2] * 1.02 * e, z = k[1] + Math.sin(a) * k[3] * 1.05; const r = at(T, [x + 2.4, y, z]), q = at(T, [x - 5.4 - 2 * hash(i, 5), y * 1.12, z - 2.6]); o.next(0.1 * (hash(i, 7) - 0.35)); o.blade(r, q, add(mul(T.y, Math.sin(a)), T.z, -Math.cos(a) * e), 5.4, i % 4 ? X.hide : X.hidedark, hash(i, 8) > 0.6); }
  // ITS NECK, crooked, a ragged mane under it
  o.next(0); o.rod([n0, mix3(n0, n1, 0.5), n1, n2], [7, 5.6, 4.6, 3.8], X.hide, 7);
  for (let i = 0; i < 12; i++) { const k = i / 12, c = k < 0.5 ? mix3(n0, n1, k * 2) : mix3(n1, n2, k * 2 - 1), e = i % 2 ? 1 : -1; o.next(-0.04 + 0.1 * hash(i, 1)); o.blade(add(add(c, T.y, e * 3.4), T.z, -1), add(add(c, T.z, -9 - 5 * hash(i, 2)), T.x, -3 + P.burr * -5), T.x, 4.6, i % 3 ? X.hidedark : X.hide, hash(i, 4) > 0.5); }
  // ITS HEAD: bare bone, a long wedge, a black socket with the fire in it
  const h = (p: V3): V3 => at(H, p), R = (x: number, z: number, w: number, a: number, b: number): V3[] => ring(H, [x, z, w, a, b], 8);
  o.next(0.06); o.loft([R(-3.4, 0.4, 3, 2.8, 3), R(1, 1.2, 4, 3.2, 3), R(6, 0.6, 3, 2.2, 2), R(12, -0.4, 2, 1.5, 1.4), R(16, -1, 2, 1.4, 1.3)], () => X.bone);
  o.next(); o.ball(H, [16, 0, -0.6], [1.3, 1.7, 1.3], X.void, 6, 4);
  { const J = turned(H, [0, 0, -2.4], P.gape * 34, 0, 0); o.next(-0.05); o.rod([at(J, [0, 0, 0]), at(J, [8, 0, -0.8]), at(J, [14.6, 0, -0.4])], [2.4, 1.7, 1], X.bone, 5); }
  for (const e of [1, -1]) {
    o.next(-0.2); o.ball(H, [3.6, e * 3.2, 1.4], [2.3, 1.2, 1.8], X.void, 6, 4);
    if (P.eyes > 0.2) { const p = h([4.2, e * 4.6, 1.6]); o.mark(p, X.eye, P.eyes > 1.2 ? 5 : 3, 2, 2, 2.2); o.shines.push({ p, r: 2.6, color: '#ff9a60', a: 0.42 * Math.min(1, P.eyes) }); }
    o.next(0); o.blade(h([-2, e * 3, 1.4]), h([-6, e * 10.4, 0.4]), H.x, 4.2, e > 0 ? X.hide : X.hidedark);
  }
  // THE ANTLER: one long scythe, its tines on its outer side; on the right a splintered stump
  o.next(0.1); o.rod(BEAM.map(h), [2.7, 2.6, 2.4, 2.1, 1.6, 0.3], X.bone, 5);
  for (const [i, k, t] of [[1, 0.2, [6, 5, 18]], [2, 0.1, [-9, 24, 32]], [2, 0.9, [-4, 26, 43]], [3, 0.7, [8, 25, 48]], [4, 0.3, [19, 21, 47]]] as const) { const a = mix3(BEAM[i], BEAM[i + 1], k); o.next(0.1); o.rod([h(a), h(mix3(a, t as unknown as V3, 0.5)), h(t as unknown as V3)], [1.9, 1.4, 0.25], X.bone, 4); }
  o.next(0.08); o.rod([h([-2, -2.6, 4]), h([-6, -6, 9]), h([-6.6, -8.6, 13])], [2.7, 2.4, 1.7], X.bone, 5); o.rod([h([-6, -6, 9]), h([-11, -6.6, 12])], [1.7, 0.3], X.bone, 4);
  for (const [a, l] of [[2, 9], [3, 11], [4, 7]] as const) { const p = h(BEAM[a]); o.next(-0.02); o.blade(p, add(p, [-1 - 3 * P.burr, 0, -l]), T.x, 3, X.moss, a === 3); }
  // THE BRAMBLE: out of the hollow of it, arched over its back, barbed
  for (let i = 0; i < 6; i++) {
    // (each out between two ribs, over the back or down the other flank, no two alike)
    const a: V3 = [[-6, 3, 3], [-3, -3, 3], [1, 3, 3], [4, -3, 3], [-9, 1, 3], [0, -4, 0]][i] as unknown as V3, w = P.burr * 4, t: V3 = [[-21, 9, 11 + w], [-19, -10, 13 + w], [-9, 12, 14 + w], [13, -7, 19 + w], [-30, 2, 8 + w], [-8, -14, 7 + w]][i] as unknown as V3, m: V3 = [(a[0] * 1.4 + t[0] * 0.6) / 2, (a[1] + t[1]) * 0.42, Math.max(a[2], t[2]) + [6, 4, 7, 3, 9, 3][i]], e: V3 = [t[0] + (i === 3 ? 7 : -5), t[1] * 1.45, t[2] - [11, 8, 13, 4, 9, 10][i]], L = [a, m, t, e].map((p) => at(T, p));
    const Q = curved(L, 9); o.next(i % 2 ? -0.05 : 0.05); o.rod(Q, Q.map((_, j) => 1.9 * (1 - j / 9.4) + 0.2), X.thorn, 4);
    for (let j = 1; j < 9; j++) { const g = j * 2.3 + i; o.next(0.14); o.blade(Q[j], add(add(Q[j], T.z, 4.2 * Math.cos(g) + 1.4), T.y, 4.4 * Math.sin(g)), T.x, 2.6, X.thorn); }
  }
  // (its tail, a rag)
  o.next(0); o.blade(at(T, [-20, 0, 3]), at(T, [-27, P.tail * 5, -3]), T.y, 4.4, X.hide, true);
  if (P.dust >= 0) { puff(o, [P.x + P.dx, 0, 0], 17, P.dust, 8, 5); chips(o, [P.x + P.dx, 0, 1], P.dust * 0.4, 6, 8, [X.thorn, X.hidedark], 60, 1.8, Math.PI); }
  return o;
}
const idle = (f: number): Pose => { const a = (f / 30) * 6.283, t = Math.max(0, Math.sin(a * 2 - 1)) ** 6; return { ...REST, h: 38 + 0.6 * Math.sin(a), neck: 16 + 3 * Math.sin(a), turn: -6 + 9 * Math.sin(a), tilt: 13 + 3 * Math.sin(a) - 12 * t, tail: Math.sin(a * 3), gape: 0.3 * t, burr: 0.2 * Math.sin(a) }; };
// (ITS LIMP: a deer's walk, one forefoot dragged; the head dips over the bad one)
const HALF = 17.6;
const walk = (f: number): Pose => {
  const p = f / 8, s = Math.sin(p * 6.283), F = (q0: number, k = 1): [number, number] => { const q = ((q0 % 1) + 1) % 1; return q < 0.55 ? [lerp(HALF / 2, -HALF / 2, q / 0.55), 0] : [lerp(-HALF / 2, HALF / 2, smooth((q - 0.55) / 0.45)), 6 * k * Math.sin(((q - 0.55) / 0.45) * Math.PI)]; };
  const [hl, hlu] = F(p), [fl, flu] = F(p - 0.22), [hr, hru] = F(p + 0.5), [fr, fru] = F(p + 0.28, 0.4);
  return { ...REST, hl, hlu, fl, flu, hr, hru, fr, fru, h: 37 + 1.4 * Math.cos(p * 12.566), roll: 3 * s, neck: 10 + 8 * s, turn: -5, head: 34 + 4 * s, tail: s, burr: 0.25 * s };
};
const R0 = idle(0);
// THE GORE: head down to the ground, all its weight back on its haunches, held; two frames: flung forward, the scythe hooked up through him, forefeet off the ground
const gore = keyed(R0, [[0, {}], [4, { neck: -8, head: 20, x: -2 }], [9, { x: -11, h: 32, pitch: 13, neck: -38, bend: 4, head: 14, tilt: 34, turn: 24, hl: 8, hr: 12, fl: 12, fr: 6, eyes: 1.5, gape: 0.3 }, 'out'], [16.4, { x: -13, h: 31, tilt: 38, turn: 28 }, 'lin'], [17, { x: -8 }, 'lin'], [18, { x: 6, h: 34, pitch: 6, neck: -28, head: 22, tilt: 10, turn: 24, hl: -6, hr: -10, fl: 16, flu: 5, fr: 14, fru: 7 }, 'lin'], [19, { x: 17, h: 37, pitch: -17, neck: 30, bend: 6, head: -10, tilt: -24, turn: 24, hl: -7, hr: -12, fl: 14, flu: 17, fr: 10, fru: 12, burr: 1.2, tear: 0 }, 'lin'], [23, { x: 22, h: 39, pitch: -23, neck: 50, head: -16, tilt: -26, turn: 26 }, 'out'], [32, { x: 14, h: 35, pitch: 7, neck: 4, bend: -8, head: 24, turn: -4, tilt: 8, fl: 6, flu: 0, fr: 2, fru: 0, hl: -8, hr: -6, burr: -0.6, eyes: 1, dust: 0.05, dx: 16 }, 'io'], [36, { x: 10, h: 38, pitch: 3, dust: 1, gape: 0 }], [37, { dust: -1 }], [48, { ...R0 }]]);
// THE CHARGE: head down and the antler levelled; two stamps; held; off (the game carries it), four long bounds, forelegs braced, a skid, up again
const run0 = keyed({ ...R0, go: 0 }, [[0, {}], [8, { h: 35, pitch: 8, neck: -20, bend: -4, head: 22, tilt: 24, turn: 14, x: -4, eyes: 1.5 }], [11, { fl: 4, flu: 13, x: -5 }], [13.5, { fl: 10, flu: 0, dust: 0.05, dx: 22 }, 'in'], [15.5, { flu: 12, fl: 2, dust: 0.6 }], [18, { fl: 10, flu: 0, dust: 0.05 }, 'in'], [24, { x: -12, h: 31, pitch: 12, neck: -28, hl: 8, hr: 12, fl: 14, dust: 1 }, 'out'], [25, { dust: -1 }], [27.4, { x: -14, h: 30 }, 'lin'], [29, { x: 0, h: 38, pitch: -4, neck: -20, go: 1, dust: 0.1, dx: -18 }, 'lin'], [36, { dust: 1 }, 'lin'], [37, { dust: -1 }], [41, { go: 1, pitch: 2 }], [43, { go: 0, x: 2, h: 31, pitch: 14, neck: 2, head: 20, fl: 18, fr: 14, hl: 14, hr: 10, flu: 0, fru: 0, hlu: 0, hru: 0, dust: 0.1, dx: 24, burr: -1 }, 'out'], [50, { dust: 1, h: 34, pitch: 8 }], [51, { dust: -1 }], [58, { h: 39, pitch: -2, neck: 24, tilt: 0, turn: 24, burr: 0.6, fl: 4, fr: 2, hl: 2, hr: 4, x: 0, eyes: 1 }], [64, { turn: -20 }], [75, { ...R0 }]]);
const charge = (f: number): Pose => {
  const q = run0(f), g = q.go;
  if (g < 0.5) return q;
  const p = (f - 29) / 6, a = p * 6.283, s = Math.sin(a);
  return { ...q, x: q.x, h: 38 + 6 * s, pitch: -9 * Math.cos(a), hl: -4 + 19 * Math.cos(a + 0.2), hlu: 5 + 8 * Math.max(0, s) + 5, hr: 19 * Math.cos(a - 0.2) - 4, hru: 10 + 6 * s, fl: 6 + 22 * Math.cos(a + 2.7), flu: 9 + 8 * s, fr: 22 * Math.cos(a + 3.2) + 4, fru: 8 + 8 * s, neck: -14 + 8 * Math.cos(a), burr: 1 + 0.6 * s, tail: 1 };
};
const reel = keyed(R0, [[0, {}], [1.4, { x: -9, h: 36, pitch: -13, roll: -9, twist: 12, neck: 46, turn: 50, head: 10, tilt: -14, gape: 1, eyes: 1.5, fl: 2, flu: 9, fr: 8, fru: 3, hl: 6, hr: -8, burr: 1.3 }, 'snap'], [6, { x: -9, h: 34, pitch: 2, flu: 0, fru: 0, turn: 14, neck: 6, burr: -0.5 }, 'in'], [14, { ...R0 }]]);
const D0 = { ...R0, over: 0, hop: 0, tip: 0 };
// (it dies: up on its hind legs, its neck thrown back; its forelegs fold; over on its side, the antler last, its bramble sinking)
const die = keyed(D0, [[0, {}], [4, { x: -8, h: 39, pitch: -26, neck: 50, head: 6, turn: 30, gape: 1.1, flu: 20, fru: 16, fl: 6, fr: 10, hl: 10, hr: 6, eyes: 1.6, burr: 1.4 }, 'snap'], [12, { h: 27, pitch: 16, neck: 6, flu: 0, fru: 0, fl: -12, fr: -14, turn: 0, gape: 0.4, eyes: 0.9, burr: 0 }, 'in'], [20, { over: -78, limp: 1, h: 30, pitch: 2, neck: 14, head: 20, turn: 24, hop: 0 }, 'in'], [23, { over: -84, burr: -1.4, neck: 4, turn: 30, eyes: 0.4 }], [32, { eyes: 0, burr: -2.4 }], [45, {}]]);
const fly = keyed(D0, [[0, {}], [2, { x: -10, over: 46, hop: 16, pitch: -14, neck: 44, turn: -40, gape: 1.1, limp: 0.6, eyes: 1.6, burr: 1.6 }, 'snap'], [8, { over: 140, hop: 18, x: -16, limp: 0.8 }, 'lin'], [12, { over: 96, hop: 0, limp: 1, neck: 10, turn: -20, burr: -1, eyes: 0.5 }, 'in'], [18, { over: 86, neck: 2, eyes: 0, burr: -2 }], [28, {}]]);
const over = (g: (f: number) => Pose) => (f: number): Body => { const q = g(f); return tipped(build(q), q.x, 32, q.over, q.hop); };
// (asleep: down on its folded legs, its neck laid along the ground, the bramble sunk over it like a bush)
const SLEEP: Pose = { ...R0, h: 15, pitch: 0, neck: -16, bend: -26, head: 12, turn: -34, tilt: 20, fl: 8, fr: -8, hl: 10, hr: 12, eyes: 0, burr: -0.8 };
const wake = keyed(SLEEP, [[0, {}], [3, { eyes: 1.5, neck: 10, turn: 0 }], [8, { h: 34, pitch: -8, neck: 30, turn: 16, burr: 1, fl: 6, fr: 0, hl: 4, hr: 6 }, 'out'], [12, { ...R0 }]]);
const of = (g: (f: number) => Pose) => (f: number): Body => build(g(f));
/** A clump of the hedge its charge leaves: `k` 0 to 1 how far it has burst up, `w` its writhing, `gone` 0 to 1 how far it has withered, `s` which of four:
 *  1 a briar arching high, 2 a low broad tangle, 3 canes that stand up in a fan, 4 a few sprouts for the end of the row. */
const CLUMPS = [{ n: 6, hi: 17, more: 6, out: 0.8, arch: 1, thick: 2.8 }, { n: 5, hi: 4, more: 3, out: 0.9, arch: 1, thick: 2 }, { n: 5, hi: 14, more: 9, out: 0.4, arch: 0, thick: 2.2 }, { n: 3, hi: 3, more: 4, out: 0.45, arch: 0.4, thick: 1.5 }];
export function clump(o: Body, s: number, k: number, w: number, gone: number): void {
  const C = CLUMPS[(s - 1) % 4];
  for (let i = 0; i < C.n; i++) {
    const a = (i * 6.283) / C.n + s * 1.7 + 0.5 * hash(i, s, 5), r = (4 + 7 * hash(i, s)) * C.out, hi = (C.hi + C.more * hash(i, s, 2)) * k * (1 - 0.75 * gone), out = r + 9 * (0.5 + hash(i, s, 3)) * C.out, sw = 2 * Math.sin(w + i * 1.3) * k;
    const p0: V3 = [Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, 0], p1: V3 = [Math.cos(a) * r + sw * 0.6, Math.sin(a) * r, hi * 0.95], p2: V3 = [Math.cos(a + 0.5) * out * 0.9 + sw, Math.sin(a + 0.5) * out * 0.9, hi * 1.25], p3: V3 = [Math.cos(a + 0.8) * out * 1.25 + sw, Math.sin(a + 0.8) * out * 1.25, hi * lerp(1.6, 0.5, C.arch)], Q = curved([p0, p1, p2, p3], 7);
    o.next(i % 2 ? -0.06 : 0.05); o.rod(Q, Q.map((_, j) => (C.thick * (1 - j / 7.4) + 0.2) * (1 - 0.5 * gone)), X.thorn, 4);
    for (let j = 1; j < 7; j++) { const c = Q[j], g = j * 2.4 + i; o.next(0.14); o.blade(c, add(c, [4.2 * Math.cos(g) * (1 - gone), 4.2 * Math.sin(g) * (1 - gone), 1.8]), [0, 0, 1], 2.2, (i + j) % 4 ? X.thorn : X.bone); }
  }
}
export const DEER_POSES = { idle, gore, charge };
export const DEER: Record<string, Clip> = {
  idle: { frames: 30, fps: 15, draw: of(idle), hold: steps([0, 5]) }, walk: { frames: 8, fps: 16, draw: of(walk) },
  attack: { frames: 49, fps: 30, draw: of(gore), hold: steps([0, 3], [9, 8], [16, 1], [21, 3], [28, 5]) },
  die: { frames: 46, fps: 30, draw: over(die), hold: steps([0, 3], [24, 9]) }, reel: { frames: 15, fps: 30, draw: of(reel), hold: steps([0, 1], [2, 4]) },
  charge: { frames: 76, fps: 30, draw: of(charge), hold: steps([0, 5], [10, 2], [18, 5], [27, 1], [30, 2], [42, 1], [44, 7]) },
  doze: { frames: 1, fps: 1, draw: () => build(SLEEP) }, wake: { frames: 13, fps: 30, draw: of(wake), hold: steps([0, 3]) }, fly: { frames: 29, fps: 30, draw: over(fly), hold: steps([0, 3], [12, 8]) },
};
