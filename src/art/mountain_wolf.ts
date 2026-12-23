// THE FOG WOLF PAINTED AGAIN (floor 9; behind MOUNTAIN_SMALL_ANEW, off). WHAT IT IS stays (wolf2_sculpt.ts, wolf2_moves.ts; his brief of 15
// Oct): a wolf made of fog, lean, hip-high to the knight, eyes burning pink-gold, only its eyes and teeth solid; it glides, its feet never on
// the ground; its pack strike leaps clean through him (crouched by 0.25 s, two pictures of flight at 17 to 19 thirtieths, the game carrying
// it); it blows apart into fog, its eyes the last to go. Never a friendly ghost dog.
// WHAT WAS WRONG: scraps with a pig's snout. NOW A WOLF'S OUTLINE FIRST: a wedge of a head carried low, tall ears, a heavy neck and
// ruff up to high withers, a deep chest, a tucked waist, long legs with real hocks, a full tail; and the fog TEARS OFF IT BEHIND: its
// PAINTED A SECOND TIME (23 Dec): the first, white and high on thin legs, was a greyhound: heavy in front now, a mane from skull to shoulders,
// the withers highest, the head low and broad, blue grey, only its brow and the mane's edge in the light. Its
// flank is open on its ribs, bars of mist over the dark in it, its haunch and tail run out into rags, its feet are lost in it.
import { WORLD, turned } from './dead_solid';
import { Body, X, add, clamp, hash, keyed, lerp, mix3, mul, norm, smooth } from './mountain_solid';
import type { Clip, Fr, M, Pose, V3 } from './mountain_solid';

const REST: Pose = { x: 0, up: 0, pitch: 0, bend: 0, crouch: 0, stretch: 0, neck: 0, turn: 0, tilt: 0, gape: 0.12, ears: 0.2, tail: -58, wag: 0, fl: 6, fr: -8, hl: -6, hr: 8, torn: 0, eyes: 1, solid: 0, fog: 0, gone: 0 };
/** Its trunk, rump to breast: along, up, half across, half high above and below its line. */
const TRUNK: readonly (readonly [number, number, number, number, number])[] = [[-17, 26, 1.6, 2, 2.6], [-14.5, 27, 4, 3.6, 5.4], [-10, 27.4, 4.7, 4, 6], [-4.5, 26.6, 3.7, 3.8, 5.2], [1, 26.6, 4.3, 4.2, 7.6], [6.5, 27.6, 5.4, 6.8, 8.2], [11, 27.8, 5.4, 6.4, 7.6], [14.5, 26.6, 4, 4.6, 5.4]];
const SEC = 12;
const ring = (F: Fr, r: readonly number[], n = SEC): V3[] => Array.from({ length: n }, (_, j) => { const a = ((j + 0.5) / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), sq = Math.sign(c) * Math.abs(c) ** 0.8; return add(add(add(F.o, F.x, r[0]), F.y, sq * r[2]), F.z, r[1] + s * (s > 0 ? r[3] : r[4])); });

function build(P: Pose, f: number): Body {
  const o = new Body();
  const T = turned(WORLD, [P.x, 0, P.up - P.crouch * 7], -P.pitch, 0, 0), st = P.stretch;
  const at = (p: V3): V3 => add(add(add(T.o, T.x, p[0] * (1 + st * 0.16)), T.y, p[1]), T.z, p[2] - 3.6 + P.bend * 4 * (1 - (p[0] / 15) ** 2) - P.crouch * Math.max(0, p[0]) * 0.18);
  const Fk = (x: number): Fr => ({ ...T, o: add(at([x, 0, 0]), T.x, 0) });
  const hold = 1 - P.solid;
  // THE FOG IT IS MADE OF: whole at its head and breast; behind, below and where it was struck, torn
  o.melt = (p, m) => {
    if (m === X.eye || m === X.tooth || m === X.gum) return P.gone > 0.35 ? 1 : 0;
    const q = p[0] - P.x, back = clamp((-9 - q) / 30), feet = clamp((7.5 + P.up * 0.4 - p[2]) / 7.5);
    if (m === X.mist || m === X.haze) return clamp(0.2 + 0.5 * P.gone + 0.25 * back);
    const head = q > 13 ? 0.45 : 1;
    return clamp(back * 0.8 * (0.75 + hold * 0.25) + feet * 1.05 + P.torn * (0.35 + 0.5 * hash(Math.floor(p[0] / 4), Math.floor(p[2] / 4), 2)) + P.gone * 1.15 * head * (0.75 + 0.5 * hash(Math.floor(p[0] / 6), Math.floor(p[2] / 5), 8)));
  };
  // ITS TRUNK: its flank open between the ribs
  const rings = TRUNK.map((r) => ring(Fk(r[0]), [0, ...r.slice(1)] as number[]));
  const open = (i: number, j: number): boolean => { const a = ((j + 1) / SEC) * 360; return i >= 2 && i <= 4 && ((a > 190 && a < 250) || (a > 290 && a < 350)); };
  o.next(0);
  o.loft(rings, (i, j) => (open(i, j) ? null : ((j + 1) / SEC) * 360 > 200 && ((j + 1) / SEC) * 360 < 340 ? X.fogdark : X.fog));
  // (the dark in it, and its ribs over the dark)
  o.next(-0.16);
  o.loft(TRUNK.slice(1, 7).map((r) => ring(Fk(r[0]), [0, r[1], r[2] * 0.72, r[3] * 0.7, r[4] * 0.86])), () => X.fogdark);
  for (const y of [-1, 1]) for (let i = 0; i < 4; i++) {
    const x = -7 + i * 4.1, t = clamp((x + 10) / 21), w = lerp(4.5, 5.4, t), lo = lerp(4.4, 9.2, t), F = Fk(x);
    o.next(-0.04);
    o.rod([add(add(F.o, T.y, y * w * 0.7), T.z, 29.6), add(add(add(F.o, T.y, y * w * 1.08), T.z, 26), T.x, 0.6), add(add(add(F.o, T.y, y * w * 0.86), T.z, 26 - lo * 0.62), T.x, 2), add(add(add(F.o, T.y, y * w * 0.3), T.z, 26 - lo), T.x, 3)], [0.9, 1.25, 1.1, 0.6], X.fog, 4);
  }
  // ITS LEGS: long, thin, hocks behind; the thigh and the shoulder flat plates on its side
  const leg = (fore: boolean, y: number, swing: number): void => {
    const s = swing * (Math.PI / 180), hip = at(fore ? [9.5, y * 3.7, 23] : [-11.5, y * 3.5, 25]);
    const go = (p: V3, a: number, l: number): V3 => add(add(p, T.x, Math.sin(a) * l), [0, 0, 1], -Math.cos(a) * l);
    const cr = P.crouch * 0.55, sk = o.s % 2 ? 0 : 0.02;
    o.next(sk);
    if (fore) {
      const el = go(hip, s * 0.8 - 0.5 - cr, 8.4), wr = go(el, s * 1.1 + 0.36 + cr * 1.7, 8.6), pw = go(wr, s * 1.1 + 0.06, 4.2);
      o.rod([add(hip, T.z, 3), el], [4.4, 2.4], y > 0 ? X.fog : X.fogdark, 6); o.next(); o.rod([el, wr], [2.2, 1.5], y > 0 ? X.fog : X.fogdark, 5); o.rod([wr, pw], [1.2, 1.3], X.fogdark, 5); o.next(0.05); o.rod([add(pw, T.x, -0.6), add(pw, T.x, 3.2)], [1.6, 0.9], X.fog, 5);
    } else {
      const kn = go(hip, s * 0.8 + 0.66 + cr, 8.8), hk = go(kn, s * 1.0 - 0.9 - cr * 1.8, 9.2), pw = go(hk, s * 1.05 + 0.22 + cr * 0.8, 6.6);
      o.rod([add(hip, T.z, 1), mix3(hip, kn, 0.6), kn], [5, 4.2, 2.3], y > 0 ? X.fog : X.fogdark, 6); o.next(); o.rod([kn, hk], [2.2, 1.4], y > 0 ? X.fog : X.fogdark, 5); o.rod([hk, pw], [1.15, 1.2], X.fogdark, 5); o.next(0.05); o.rod([add(pw, T.x, -0.6), add(pw, T.x, 3)], [1.5, 0.9], X.fog, 5);
    }
  };
  leg(true, 1, P.fl); leg(true, -1, P.fr); leg(false, 1, P.hl); leg(false, -1, P.hr);
  // ITS NECK: thick, forward and a little up; the head low on it, no higher than the withers
  const na = (-2 + P.neck) * (Math.PI / 180), n0 = at([10.5, 0, 28]), n1 = add(add(n0, T.x, Math.cos(na) * 9), T.z, Math.sin(na) * 9);
  o.next(0.02); o.rod([n0, mix3(n0, n1, 0.55), n1], [7.8, 7, 5], X.fog, 9);
  // (its ruff: long torn points of fog, lying back from the cheeks over neck and shoulder)
  for (let i = 0; i < 36; i++) {
    const row = Math.floor(i / 12), a = (i / 12) * Math.PI * 2 + row * 0.26, k = [0.82, 0.3, -0.4][row], c = mix3(n0, n1, k), r = [5.2, 7, 7][row], d = add(mul(T.y, Math.cos(a)), T.z, Math.sin(a));
    const root = add(c, d, r), tip = add(add(add(c, d, r + 2.6 + 2.2 * hash(i, 4)), T.x, -7 - 4 * hash(i, 5)), T.z, -2.4);
    o.next(Math.sin(a) > 0.2 ? 0.07 : -0.05); o.blade(root, tip, add(mul(T.y, -Math.sin(a)), T.z, Math.cos(a)), 6.4, Math.sin(a) < -0.2 ? X.fogdark : Math.sin(a) > 0.5 && i % 3 === 0 ? X.crest : X.fog, hash(i, 7) > 0.7);
  }
  // (its hackles, along the back)
  for (let i = 0; i < 8; i++) { const x = 9 - i * 3, r = at([x, 0, 33.4 - i * 0.46]); o.next(0.1); o.blade(r, add(add(r, T.x, -4.4), T.z, 2.6 + 1.6 * hash(i, 6) + P.crouch * 2), T.y, 2.6, X.fog); }
  // ITS HEAD: a long wedge; a flat brow, a long narrow muzzle, black at the end; jaws that open far back
  {
    const H = turned({ ...T, o: n1 }, [0, 0, 0], 16 - P.neck * 0.4 + P.tilt, 0, P.turn), h = (p: V3): V3 => add(add(add(H.o, H.x, p[0] * 1.12), H.y, p[1] * 1.36), H.z, p[2] * 1.24);
    const R = (x: number, z: number, w: number, a: number, b: number): V3[] => ring({ ...H, o: h([x, 0, 0]) }, [0, z * 1.24, w * 1.36, a * 1.24, b * 1.24], 10);
    o.next(0.05); o.loft([R(-2.6, 0.8, 3, 2.6, 3), R(0.8, 1.4, 4.1, 3.1, 2.8), R(4.2, 1.2, 3.4, 2.5, 2.2)], (_, j) => (j < 5 ? X.crest : X.fog));
    o.next(0.08); o.loft([R(3.6, 0.7, 2.7, 1.9, 1.6), R(7.4, 0.2, 2, 1.7, 1.4), R(10.8, 0, 1.7, 1.55, 1.2)], () => X.fog);
    o.next(); o.ball(H, [12.4, 0, 1], [1.1, 1.5, 1.2], X.void, 6, 4);
    const J = turned(H, [0.6, 0, -1.2], P.gape * 42, 0, 0), j = (p: V3): V3 => add(add(add(J.o, J.x, p[0] * 1.08), J.y, p[1] * 1.3), J.z, p[2] * 1.2), Q = (x: number, w: number, d: number): V3[] => ring({ ...J, o: j([x, 0, 0]) }, [0, -0.8, w * 1.3, 0.6, d * 1.2], 8);
    o.next(-0.03); o.loft([Q(0, 2.6, 1.6), Q(5, 1.7, 1.2), Q(9.4, 1.05, 0.8)], () => X.fogdark);
    if (P.gape > 0.2) { o.next(); o.quad(j([1, -1.9, 0.1]), j([1, 1.9, 0.1]), j([8.8, 0.7, 0.1]), j([8.8, -0.7, 0.1]), X.gum); o.quad(h([1.4, -2, -0.9]), h([1.4, 2, -0.9]), h([10.4, 0.9, -1]), h([10.4, -0.9, -1]), X.gum); }
    // (its fangs, solid)
    o.next(0.2);
    for (const y of [-1, 1]) {
      const u = 0.55 + 0.45 * smooth(P.gape * 4);
      for (const [x, l, b] of [[9.2, 3.4, 0.85], [7.2, 1.9, 0.75], [5.6, 1.9, 0.75], [3.8, 1.6, 0.7]] as const) o.tri(h([x - b, y * (1.2 + (10 - x) * 0.13), -0.9]), h([x + b, y * (1.2 + (10 - x) * 0.13), -0.9]), h([x + 0.2, y * (1.2 + (10 - x) * 0.13), -0.9 - l * u]), X.tooth);
      if (P.gape > 0.2) for (const [x, l] of [[8.6, 3], [6.4, 1.5], [4.4, 1.5]] as const) o.tri(j([x - 0.75, y * 1.2, 0]), j([x + 0.75, y * 1.2, 0]), j([x, y * 1.2, l]), X.tooth);
    }
    // (its ears: tall, sharp, laid back as it strikes; one of them left out in some looks)
    for (const y of [-1, 1]) {
      const m: M = y > 0 ? X.fog : X.ear, b = P.ears, tip = h([-1.4 - 5.4 * b, y * (4 + b * 0.6), 10 - 5 * b]);
      o.next(0.06); o.tri(h([1.8, y * 2, 3.3]), h([0.2, y * 4, 2.6]), tip, m); o.tri(h([-1.8, y * 2.4, 3]), h([1.8, y * 2, 3.3]), tip, m); o.next(-0.25); o.tri(h([0.2, y * 4, 2.6]), h([-1.8, y * 2.4, 3]), tip, m);
    }
    // ITS EYES, burning: a slant of two dots, and what they throw off
    if (P.eyes > 0.05) for (const y of [-1, 1]) {
      const p = h([4.4, y * 2.75, 1.9]);
      o.mark(p, X.eye, P.eyes > 1.15 ? 5 : P.eyes > 0.5 ? 3 : 1, 2, 1, P.gone > 0.4 ? 99 : 1.5); if (P.eyes > 0.5) o.mark(add(p, H.z, 1), X.eye, P.eyes > 1.15 ? 3 : 1, 1, 1, P.gone > 0.4 ? 99 : 1.5);
      o.shines.push({ p, r: 2.6 + P.eyes, color: '#ff9a60', a: clamp(0.42 * P.eyes), always: P.gone > 0.4 });
    }
  }
  // ITS TAIL: a full brush, its hairs run out into fog
  {
    const a0 = P.tail * (Math.PI / 180), w = P.wag * (Math.PI / 180), pts: V3[] = [at([-15.4, 0, 27.6])];
    for (let i = 0; i < 4; i++) { const a = a0 + (i === 0 ? 0.5 : 0) + st * 0.7, y = w * (i + 1) * 0.6; pts.push(add(add(add(pts[i], T.x, -Math.cos(a) * Math.cos(y) * 5), T.y, Math.sin(y) * 5), T.z, Math.sin(a) * 5)); }
    o.next(0); o.rod(pts, [2.6, 4.4, 5.2, 4.2, 0.8], X.fog, 7);
    for (let i = 0; i < 8; i++) { const k = 1 + (i % 3), r = add(pts[k], T.z, (hash(i, 3) - 0.5) * 5); o.next(-0.04 + 0.1 * hash(i, 1)); o.blade(r, add(add(r, norm(add(pts[k + 1], pts[k], -1)), 8 + 5 * hash(i, 2)), T.z, (hash(i, 9) - 0.5) * 5), T.z, 3, X.fog); }
  }
  // THE FOG THAT COMES OFF IT: rags drifting back from its haunch and flank, thinner the further; a low one under it where its feet are lost
  const all = P.gone;
  for (let i = 0; i < 40; i++) {
    const age = (hash(i, 11) + f / 24) % 1, y = (hash(i, 12) - 0.5) * (9 + 22 * all), x0 = lerp(3, -19, hash(i, 13)), z0 = lerp(12, 31, hash(i, 14));
    if (age > 0.8) continue;
    const c = add(at([x0 - age * (20 + 16 * st + 8 * all) + all * 14 * (hash(i, 17) - 0.3), y, z0]), [0, 0, 1], age * (4 + 9 * all)), s = (3 + 5.4 * hash(i, 15)) * (1 - age * 0.55) * (1 + all * 0.7) * (all > 0.8 ? 1 - (all - 0.8) * 4 : 1);
    if (s <= 0.4) continue;
    o.next(0.12 * (0.5 - age)); o.blade(add(c, T.x, s * 1.3), add(add(c, T.x, -s * 2), T.z, (hash(i, 16) - 0.4) * 3), [0, 0.2, 1], s, age > 0.45 ? X.haze : X.mist);
  }
  for (let i = 0; i < 15; i++) {
    const a = hash(i, 21) * Math.PI * 2, r = 5 + 13 * hash(i, 22), dr = ((f / 36 + hash(i, 23)) % 1) * 8, s = 3.4 + 3.4 * hash(i, 24), k = 1 - smooth((all - 0.6) / 0.4);
    if (k <= 0) continue;
    const c: V3 = [P.x + Math.cos(a) * r * 1.35 - dr - 2, Math.sin(a) * r * 0.8, 1 + 2 * hash(i, 25)];
    o.next(-0.1 + 0.2 * hash(i, 26)); o.quad(add(c, [-s * 1.7, 0, 0]), add(c, [0, -s * 0.6, 0.6]), add(c, [s * 1.7, 0, 0]), add(c, [0, s * 0.6, 0.6]), i % 3 ? X.haze : X.mist);
  }
  if (P.gone > 0.5) o.rimless = true;
  return o;
}

const idle = (f: number): Pose => {
  const a = (f / 36) * Math.PI * 2, t = f / 15, g = smooth((t - 0.7) / 0.2) * (1 - smooth((t - 1.35) / 0.2)), l = Math.sin(clamp((t - 1.7) / 0.6) * Math.PI);
  return { ...REST, up: 1.5 + Math.sin(a) * 1.5, pitch: Math.sin(a + 1) * 1.5, neck: -4 - 14 * g + Math.sin(a * 2) * 1.5, turn: l * 34, gape: 0.1 + 0.3 * g, ears: 0.15 + 0.7 * g, tail: -60 - 8 * g + Math.sin(a) * 4, wag: Math.sin(a) * 9, fl: 5 + Math.sin(a) * 6, fr: -7 - Math.sin(a) * 6, hl: -4 - Math.sin(a + 1) * 6, hr: 7 + Math.sin(a + 1) * 6, eyes: 1 + 0.4 * g };
};
// (ITS GLIDE, a lope in the air: gathered, flung out, its back working)
const walk = (f: number): Pose => {
  const a = (f / 12) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
  return { ...REST, up: 3 + 2.2 * c, pitch: 5 * s, bend: 0.9 * -c, stretch: 0.35 + 0.35 * c, neck: -12 + 5 * s, gape: 0.22, ears: 0.6, tail: -34 + 9 * s, wag: 5 * c, fl: 8 + 36 * c, fr: 2 + 36 * Math.cos(a - 0.6), hl: -6 - 38 * Math.cos(a - 0.3), hr: -2 - 38 * Math.cos(a - 0.9), eyes: 1.1 };
};
const lunge = keyed(idle(0), [
  [0, {}], [4, { crouch: 0.5, x: -5, neck: -18 }], [7.5, { crouch: 1, x: -10, up: 0, pitch: -7, bend: 0.9, neck: -24, gape: 0.55, ears: 1, eyes: 1.5, tail: -66, wag: 0, fl: 40, fr: 30, hl: 30, hr: 22, torn: -0.2, turn: 0 }, 'out'], [16.6, { x: -12, crouch: 1.12 }, 'lin'],
  [18, { crouch: 0, stretch: 1.5, bend: -0.5, x: 4, up: 9, pitch: 9, neck: -8, gape: 1.25, solid: 1, fl: 76, fr: 64, hl: -72, hr: -60, tail: -14 }, 'lin'], [19, { x: 9, up: 5, pitch: -7, gape: 0, neck: -16, fl: 58, fr: 44, stretch: 1.1 }, 'lin'],
  [22, { x: 6, up: 0, crouch: 0.75, pitch: 9, stretch: 0, bend: 0.8, fl: 46, fr: 36, hl: 34, hr: 24, neck: -20, turn: 32, gape: 0.25, tail: -40, wag: 40 }, 'out'], [25, { turn: -30, wag: -30, x: 4 }], [28, { turn: 20, solid: 0, crouch: 0.4 }], [32, { turn: 0, wag: 0, gape: 0.4, torn: 0 }], [46, { ...idle(0) }],
]);
const reel = keyed(idle(0), [[0, {}], [1.6, { x: -9, pitch: 16, bend: 1, neck: 28, turn: -48, ears: 1, gape: 0.8, torn: 0.55, fl: 40, fr: 10, hl: 22, hr: 34, crouch: 0.4, eyes: 1.4 }, 'snap'], [5, { x: -11, torn: 0.42, neck: 6, turn: -20 }], [9, { x: -5, torn: 0.15, crouch: 0.2 }], [15, { ...idle(0) }]]);
const die = keyed(idle(0), [[0, {}], [3, { x: -10, up: 6, pitch: 26, bend: 1.2, neck: 34, turn: -30, gape: 1.2, ears: 1, torn: 0.35, eyes: 1.6, fl: 62, fr: 36, hl: -20, hr: 12, stretch: 0.3 }, 'snap'], [9, { x: -14, up: 8, gone: 0.1, torn: 0.35 }], [16, { gone: 0.45 }, 'lin'], [24, { gone: 1, x: -20, up: 10, stretch: 0.8 }], [26, { eyes: 1.3 }], [33, { eyes: 0 }], [43, {}]]);
// (asleep: curled in its own fog, its nose under its tail; it comes up out of it, shaking the rags off)
const sleep = (f: number): Pose => { const a = (f / 8) * Math.PI * 2; return { ...REST, up: -9 + 0.5 * Math.sin(a), crouch: 0.7, bend: 0.3, neck: -16, tilt: 16, turn: 40, ears: 0.8, gape: 0, eyes: 0, tail: -30, wag: 62, fl: 78, fr: 70, hl: 40, hr: 26 }; };
const wake = keyed(sleep(0), [[0, {}], [3, { eyes: 1.2, ears: 0, turn: 20 }], [9, { up: -2, crouch: 0.6, neck: 10, turn: 0, tilt: 0, fl: 20, fr: 10, hl: 12, hr: 4, wag: 10, gape: 0.2 }], [12, { up: 1, crouch: 0, turn: 24, torn: 0.25, neck: -6, wag: -20 }], [15, { turn: -20, wag: 20 }], [20, { ...idle(0) }]]);
// (THROWN: rolled over on its side, its legs after it; up again front first)
const down = keyed({ ...idle(0), roll: 0, hop: 0 }, [[0, {}], [3, { roll: 60, hop: 12, pitch: 12, torn: 0.35, neck: 24, gape: 0.8, fl: 50, fr: 20, hl: -30, hr: -50 }, 'out'], [8, { roll: 92, hop: 0, pitch: 0, neck: -4, fl: 20, fr: 44, hl: -14, hr: 16, torn: 0.2 }, 'in'], [17, { fl: 36, fr: 26, hl: 8, hr: -8, gape: 0.4 }], [22, { roll: 40, crouch: 0.6, fl: 30, fr: 30, hl: 40, hr: 40 }], [27, { roll: 0, crouch: 0.5, neck: -16 }], [32, { ...idle(0), roll: 0, hop: 0 }]]);
export function tipped(o: Body, x: number, roll: number, mid: number, hop: number): Body {
  if (Math.abs(roll) < 0.5) return o;
  const a = (roll * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), R = (p: V3): V3 => [p[0], p[1] * c - (p[2] - mid) * s, p[1] * s + (p[2] - mid) * c + mid];
  let low = 1e9;
  const thin = (m: M): boolean => m === X.haze || m === X.mist;
  for (const t of o.tris) { if (thin(t.m)) continue; t.p = t.p.map(R) as [V3, V3, V3]; t.n = [t.n[0], t.n[1] * c - t.n[2] * s, t.n[1] * s + t.n[2] * c]; for (const p of t.p) low = Math.min(low, p[2]); }
  const up: V3 = [0, 0, hop - low];
  for (const t of o.tris) if (!thin(t.m)) t.p = t.p.map((p) => add(p, up)) as [V3, V3, V3];
  for (const e of [...o.marks, ...o.fires, ...o.shines]) e.p = add(R(e.p), up);
  const m0 = o.melt;
  if (m0) o.melt = (p, m) => (m === X.haze || m === X.mist ? m0(p, m) : clamp((-10 - p[0] + x) / 24) * 0.8 + 0.12);
  return o;
}
const of = (g: (f: number) => Pose) => (f: number): Body => build(g(f), f);
export const WOLF: Record<string, Clip> = {
  idle: { frames: 36, fps: 15, draw: of(idle), hold: () => 3 }, walk: { frames: 12, fps: 16, draw: of(walk) },
  attack: { frames: 46, fps: 30, draw: (f) => { const q = lunge(f); return build(f > 7 && f < 17 ? { ...q, x: q.x + (f % 4 < 2 ? 0.6 : -0.6), neck: q.neck + (f % 4 < 2 ? 2 : -2) } : q, f); }, hold: (f) => (f < 16 ? 2 : f < 28 ? 1 : 3) },
  die: { frames: 43, fps: 30, draw: of(die), hold: (f) => (f < 6 ? 1 : 3) }, reel: { frames: 15, fps: 30, draw: of(reel), hold: (f) => (f < 4 ? 1 : 2) },
  sleep: { frames: 8, fps: 4, draw: of(sleep), hold: () => 2 }, wake: { frames: 21, fps: 30, draw: of(wake), hold: () => 2 }, down: { frames: 33, fps: 30, draw: (f) => { const q = down(f); return tipped(build(q, f), q.x, q.roll, 20, q.hop); }, hold: () => 2 },
};
