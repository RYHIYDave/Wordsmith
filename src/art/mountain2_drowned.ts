// THE DROWNED PAINTED AGAIN (floor 10; behind MOUNTAIN_TWO_ANEW, off). WHAT HE IS stays (drowned.ts; act1/drowned.gd): a corpse that rises out of the
// water and grabs you: his hands clutch shut at 22 thirtieths, frost racing out from them; he retches bog at 25 thirtieths; he rises in 1.9 s.
// NOW ONE OF THE MEN THE EYE SWALLOWED, as they are painted in his belly (eye_feast_more.ts): a kettle hat, a rusted breastplate over a soaked coat in
// strips, two gold sparks under the brim, weed for hair. His own outline: the wide flat hat, two long arms reaching out before him, and the broken shaft
// of the spear that killed him still standing out of his back with its rag. (Before: a hooded robe with round eyes.)
import { Body, steps, WORLD, X, add, at, bent, chips, dir, hash, keyed, lerp, limb, mix3, mul, norm, plate, smooth, sub, tipped, turned } from './mountain2_solid';
import type { Clip, Fr, M, Pose, V3 } from './mountain2_solid';

const REST: Pose = { x: 0, h: 25, lean: 16, roll: 0, twist: 0, nod: -20, look: 0, cock: 9, lf: 21, ll: 8, lu: 34, rf: 16, rl: -9, ru: 28, lg: 0.75, rg: 0.6, af: 5, al: 5, au: 0, bf: -6, bl: -5.4, bu: 0, eyes: 1, drip: 0, jaw: 0, sunk: 0, ring: -1, rime: 0, spew: -1, pool: 0, slack: 0, shaft: 1 };
export function joints(P: Pose): { T: Fr; H: Fr; hands: [V3, V3] } {
  const T = turned(WORLD, [P.x, 0, P.h - P.sunk], P.lean, P.roll, P.twist);
  return { T, H: turned({ ...T, o: at(T, [2.4, 0, 24]) }, [0, 0, 0], P.nod - P.lean * 0.6, P.cock, P.look), hands: [[P.lf + P.x, P.ll, P.lu - P.sunk], [P.rf + P.x, P.rl, P.ru - P.sunk]] };
}
function hand(o: Body, w: V3, z: V3, open: number, s: number, cold: number): void {
  const F = { o: w, z, y: norm(sub([0, s, 0], mul(z, z[1] * s))), x: [0, 0, 1] as V3 }, x = norm([F.z[1] * F.y[2] - F.z[2] * F.y[1], F.z[2] * F.y[0] - F.z[0] * F.y[2], F.z[0] * F.y[1] - F.z[1] * F.y[0]]), p = (a: number, b: number, c: number): V3 => add(add(add(w, F.y, a), x, b), F.z, c);
  o.next(0.08); o.rod([p(0, 0, -1), p(0, 0, 4)], [2, 2.6], X.pale, 5);
  for (let i = 0; i < 4; i++) { const b = (i - 1.5) * 1.7, c = 1 - open; o.next(0.12); o.rod([p(0, b, 3.4), p(1 + 2.2 * open, b * (1 + open * 0.8), 7.4 - c), p(-3.2 * c + 1.4 * open, b * (1 + open * 1.2), 11 - 3.4 * c)], [1.25, 1, 0.35], cold > 0.5 ? X.rime : X.pale, 4); }
  o.next(0.12); o.rod([p(-1, -1, 2), p(-4.4, -1.6, 5)], [1.2, 0.4], X.pale, 4);
}
function build(P: Pose): Body {
  const o = new Body(), { T, H, hands } = joints(P); o.floorCut = P.sunk > 0;
  const lo = (p: V3): V3 => [p[0], p[1], p[2] - P.sunk];
  // HIS LEGS: rags, one boot, one bare shin
  for (const s of [1, -1]) {
    const hip = at(T, [0, s * 4, 0]), want = lo(s > 0 ? [P.af, P.al, P.au] : [P.bf, P.bl, P.bu]), { j, e } = bent(hip, add(want, [-0.6, 0, 3.6]), 13, 13, [1, s * 0.2, 0]), ft = add(e, [0.6, 0, -3.6]);
    o.next(s > 0 ? 0 : -0.06); o.rod([hip, j], [4.4, 3.4], X.coat, 5); o.next(); o.rod([j, e], [3.2, 2.5], s > 0 ? X.iron : X.pale, 5); o.next(-0.04); o.rod([add(ft, [-2.4, 0, 1.8]), add(ft, [3, 0, 1.8]), add(ft, [6.4, 0, 1])], [2.4, 2.5, 1.1], s > 0 ? X.iron : X.pale, 5);
  }
  // HIS COAT: soaked strips from the belt, each its own length; weed among them
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + 0.2, w = 0.42, l = (12 + 7 * hash(i, 1)) * (1 - P.slack * 0.3), r = 6.6, q = (b: number, k: number, z: number): V3 => at(T, [Math.cos(b) * r * k * 0.82, Math.sin(b) * r * k, z]), m: M = i % 3 === 1 ? X.weed : X.coat, sway = 1.4 * Math.sin(P.drip + i), t0 = q(a, 1.34, 2 - l); o.next(i % 2 ? -0.06 : 0.02); o.quad(q(a - w, 1, 3), q(a + w, 1, 3), q(a + w * 0.9, 1.26, 3 - l * 0.7), q(a - w * 0.9, 1.26, 3 - l * 0.7), m); o.tri(q(a - w * 0.9, 1.26, 3 - l * 0.7), q(a + w * 0.9, 1.26, 3 - l * 0.7), [t0[0] - sway, t0[1], Math.max(t0[2], 1.5)], m); }
  // HIS TRUNK: a coat, over it the breastplate, broken open on one side, ribs in the hole
  o.next(-0.02); o.shell(T, [[-1, 5.2, 6.4], [6, 5, 6.2], [13, 6, 7.8], [20, 5.2, 8, -0.4], [24, 3, 4]], X.coat, 0.2, 9);
  o.next(0.03); o.shell(T, [[4, 6, 7, 0.4], [11, 7.2, 8.8, 0.5], [18, 6.6, 8.6, 0.2], [21, 4.6, 6.4]], X.iron, 0.25, 9, (a, i) => a > 20 && a < 95 && i < 2);
  for (let i = 0; i < 3; i++) { o.next(0.04); o.rod([at(T, [6, 1.4, 6 + i * 3.4]), at(T, [5.6, 5, 6.6 + i * 3.4]), at(T, [1, 7.4, 8 + i * 3.4])], [0.9, 1.1, 0.7], X.bone, 4); }
  for (const s of [1, -1]) { o.next(0.06); plate(o, turned({ ...T, o: at(T, [-0.4, s * 8.4, 20]) }, [0, 0, 0], 0, -s * 26, 0), [[-5, -4], [4.6, -4.4], [5.6, 1.6], [0, 5.4], [-5, 3]], 1.4, X.iron, 1.8); }
  // WHAT KILLED HIM: a spear's shaft, in at the back, broken off; its rag
  if (P.shaft > 0.5) { const a = at(T, [-4, -2.4, 16]), b = at(T, [-25, -8, 34]), u = dir(a, b); o.next(0.08); limb(o, a, b, [1.5, 1.4], X.thorn, [0, 0, 1]); o.next(0.1); o.blade(b, add(b, u, 4), [0, 1, 0.4], 2.4, X.bone); const c = mix3(a, b, 0.9), d = mix3(a, b, 0.58); o.next(0); o.quad(c, d, add(d, [-1, 0, -8 - 1.5 * Math.sin(P.drip)]), add(c, [-3, 0, -12 + 1.5 * Math.sin(P.drip)]), X.flesh); }
  // HIS ARMS, long, the sleeves torn at the elbow
  for (const s of [1, -1]) {
    const sh = at(T, [0.4, s * 9, 19]), w = hands[s > 0 ? 0 : 1], { j, e } = bent(sh, w, 12.6, 13.4, [-0.4, s * 0.8, -0.8]), g = s > 0 ? P.lg : P.rg;
    o.next(s > 0 ? 0.02 : -0.04); o.rod([sh, j], [3.7, 2.9], X.coat, 5); o.next(0.05); o.rod([j, e], [2.4, 1.8], X.pale, 5); o.next(-0.02); o.rod([mix3(j, e, -0.1), mix3(j, e, 0.36)], [3.3, 3], s > 0 ? X.iron : X.coat, 5);
    o.next(-0.05); o.blade(mix3(sh, j, 0.8), add(mix3(sh, j, 0.8), [-2, 0, -11 - 2 * Math.sin(P.drip + s)]), T.x, 4, X.weed);
    hand(o, e, norm(add(dir(j, e), [0.5, -s * 0.2, 0])), g, s, P.rime);
  }
  // HIS HEAD: a skull in the shadow of the hat; the hat's brim wide and dinted; hair of weed
  o.next(-0.02); o.shell(H, [[-3, 2.6, 2.8, 1], [0.4, 4.2, 4.2, 0.6], [5, 4.6, 4.6], [8, 4, 4.2]], X.pale, 0.1, 8);
  o.next(-0.2); o.quad(at(H, [5, -3.6, 5.8]), at(H, [5, 3.6, 5.8]), at(H, [5.4, 3, 2.4]), at(H, [5.4, -3, 2.4]), X.void);
  if (P.jaw > 0.1) { o.next(-0.3); o.quad(at(H, [5.2, -2, 1.6]), at(H, [5.2, 2, 1.6]), at(H, [4.6, 1.6, 1 - 4 * P.jaw]), at(H, [4.6, -1.6, 1 - 4 * P.jaw]), X.void); }
  o.next(0.04); o.shell(H, [[6.2, 10.6, 10.4, 0.2], [7, 10.8, 10.6, 0.2], [8, 6.2, 6]], X.iron, 0, 10);
  o.next(0.02); o.shell(H, [[7.6, 6, 5.8], [11, 5.8, 5.5], [14, 4.2, 4], [15.6, 1.4, 1.3]], X.iron, 0, 8); o.next(-0.14); o.shell(H, [[7.8, 6.4, 6.2], [9.2, 6.3, 6.1]], X.slate, 0, 8);
  o.next(0.14); o.rod([at(H, [6, 0, 8.4]), at(H, [4.4, 0, 14.2]), at(H, [-4.4, 0, 14.2]), at(H, [-6, 0, 8.4])], [0.8, 0.9, 0.9, 0.8], X.iron, 4);
  o.next(-0.16); { const n = 10, P0 = (i: number, r: number, z: number): V3 => at(H, [0.4 + Math.cos((i / n) * 6.283) * r, Math.sin((i / n) * 6.283) * r, z]); for (let i = 0; i < n; i++) o.quad(P0(i, 10.4, 6), P0(i + 1, 10.4, 6), P0(i + 1, 4.4, 6.6), P0(i, 4.4, 6.6), X.iron); }
  if (P.eyes > 0.15) for (const s of [1, -1]) { const p = at(H, [6.4, s * 2.1, 3.2]); o.mark(p, X.gold, P.eyes > 1.2 ? 5 : 3, 2, 2, 7); o.shines.push({ p, r: 2.2, color: '#ffb84c', a: 0.4 * Math.min(1, P.eyes) }); }
  for (let i = 0; i < 6; i++) { const a = 1.7 + i * 0.58, p = at(H, [Math.cos(a) * 4.6, Math.sin(a) * 4.8, 5]); o.next(i % 2 ? 0 : -0.06); o.blade(p, add(p, [-1 + Math.cos(a) * 2, Math.sin(a) * 3, -11 - 6 * hash(i, 2)]), add(mul(T.y, Math.cos(a)), T.x, -Math.sin(a)), 3.8, X.weed, i % 3 === 0); }
  // (water running off him)
  for (let i = 0; i < 7; i++) { const u = (hash(i, 1) + P.drip / 6.283) % 1, a = hash(i, 2) * 6.28, z = lerp(P.h + 14, 0, u * u) - P.sunk; if (z > 0.5 && P.slack < 0.5) o.mark([P.x + 2 + Math.cos(a) * 9, Math.sin(a) * 9, z], X.water, 5, 1, 2, 2); }
  // THE WATER HE COMES OUT OF: torn rings that widen, a skirt of it round him
  if (P.ring >= 0) for (let r = 0; r < 3; r++) { const t = (P.ring + r / 3) % 1, R = 9 + 17 * t; for (let i = 0; i < 12; i++) { if (hash(i, r, 3) < 0.25 + 0.5 * t) continue; const a = (i / 12) * 6.283 + r, b = a + 0.42, w = 1.6 * (1 - t) + 0.6; o.next(-0.1 - 0.3 * t); o.quad([P.x + Math.cos(a) * R, Math.sin(a) * R, 0.4], [P.x + Math.cos(b) * R, Math.sin(b) * R, 0.4], [P.x + Math.cos(b) * (R + w), Math.sin(b) * (R + w), 0.4], [P.x + Math.cos(a) * (R + w), Math.sin(a) * (R + w), 0.4], X.water); } }
  // THE FROST between his hands as they shut: splinters of rime that stand out from them
  if (P.rime > 0) { const c = mix3(hands[0], hands[1], 0.5), k = Math.min(1, P.rime); for (let i = 0; i < 13; i++) { const a = (i / 13) * 6.283, l = (7 + 9 * hash(i, 3)) * k, d: V3 = [0.5 + 0.5 * hash(i, 5), Math.cos(a), Math.sin(a) * 0.9]; o.next(0.1 * (hash(i, 7) - 0.6)); o.blade(add(add(c, [9, 0, 0]), d, 2), add(add(c, [9, 0, 0]), d, l), [0.2, -Math.sin(a), Math.cos(a)], 3.2 * k, X.rime, i % 3 === 0); } o.shines.push({ p: add(c, [9, 0, 0]), r: 9, color: '#c8dcf0', a: 0.4 * k, always: true }); }
  // THE BOG OUT OF HIM: a heavy rope of it, breaking up as it goes out and down
  if (P.spew >= 0) { const m = at(H, [6.4, 0, 0]), n = 11; for (let i = 0; i < n; i++) { const u = i / n; if (u > P.spew * 1.6 || u < P.spew * 1.6 - 1) continue; const c: V3 = [m[0] + 50 * u, m[1] + 16 * (hash(i, 2) - 0.5) * u, Math.max(1, m[2] + 5 * u - 48 * u * u)], r = 2.4 + 3.4 * u * (0.5 + hash(i, 4)); o.next(0.16 * (hash(i, 5) - 0.6)); o.ball(turned(WORLD, c, 30 * i, 20, 40 * i), [0, 0, 0], [r * 1.6, r, r * 0.8], X.bile, 6, 4); } chips(o, [m[0] + 34, 0, 8], Math.max(0, P.spew - 0.3) * 0.4, 9, 6, [X.bile, X.weed], 90, 2); }
  if (P.pool > 0) { const n = 13, pt = (i: number, r: number): V3 => [P.x + 6 + Math.cos((i / n) * 6.283) * r * (0.8 + 0.4 * hash(i % n, 8)), Math.sin((i / n) * 6.283) * r * (0.75 + 0.4 * hash(i % n, 8)), 0.2]; for (let i = 0; i < n; i++) { o.next(-0.32 + 0.1 * hash(i, 9)); o.tri([P.x + 6, 0, 0.2], pt(i, 26 * P.pool), pt(i + 1, 26 * P.pool), X.water); } }
  return o;
}
const idle = (f: number): Pose => { const a = (f / 26) * 6.283; return { ...REST, h: 25 + 0.5 * Math.sin(a), lean: 16 + 2 * Math.sin(a), roll: 3 * Math.sin(a), look: 10 * Math.sin(a), cock: 5 + 3 * Math.sin(a), lu: 34 + 1.6 * Math.sin(a + 0.6), ru: 28 + 1.6 * Math.sin(a), lg: 0.75 + 0.2 * Math.sin(a * 2), drip: a }; };
// (HIS SHAMBLE: 0.7 tiles a second; the bad leg drawn after the good, the trunk falling over it each time)
const HALF = 17.15;
const walk = (f: number): Pose => { const p = f / 10, a = p * 6.283, F = (q0: number, k: number): [number, number] => { const q = ((q0 % 1) + 1) % 1; return q < 0.5 ? [lerp(HALF / 2, -HALF / 2, q * 2), 0] : [lerp(-HALF / 2, HALF / 2, smooth(q * 2 - 1)), k * Math.sin((q * 2 - 1) * Math.PI)]; }, [af, au] = F(p, 5), [bf, bu] = F(p + 0.5, 1.4); return { ...REST, af: af + 1, au, bf: bf - 1, bu, h: 24.4 + 0.9 * Math.cos(a * 2), lean: 20 + 4 * Math.sin(a), roll: 7 * Math.sin(a), twist: 6 * Math.cos(a), lu: 37 + 2 * Math.sin(a), ru: 33 - 2 * Math.sin(a), lf: 23, rf: 21, look: -4 * Math.cos(a), drip: a }; };
const R0 = idle(0);
// THE GRAB: arms thrown wide and high, his back bent till the hat tips; he falls on you with all of him, the hands clap shut an arm and a half out
const grab = keyed(R0, [[0, {}], [5, { h: 22, lean: 26, lf: 14, ll: 14, lu: 24, rf: 12, rl: -14, ru: 22 }], [14, { x: -7, h: 26, lean: -20, nod: -10, lf: -2, ll: 21, lu: 62, rf: -4, rl: -21, ru: 60, lg: 1.2, rg: 1.2, af: 6, bf: -13, eyes: 1.5, jaw: 0.8, rime: 0 }, 'out'], [20, { x: -8, lean: -23, lu: 63, ru: 61 }, 'lin'], [21, { x: 6, lean: 16, h: 25, lf: 18, ll: 15, lu: 48, rf: 18, rl: -15, ru: 47, af: 18, au: 5, nod: -14 }, 'lin'], [22, { x: 15, lean: 46, h: 20, lf: 27, ll: 3.4, lu: 25, rf: 27, rl: -3.4, ru: 24, lg: 0, rg: 0, af: 24, au: 0, bf: -4, nod: -24, rime: 1 }, 'lin'], [28, { x: 16, lean: 50, h: 19, rime: 1.1 }, 'out'], [34, { rime: 0.01, jaw: 0.3 }], [35, { rime: 0 }], [44, { x: 8, lean: 28, h: 23, lf: 20, ll: 9, lu: 30, rf: 18, rl: -10, ru: 27, lg: 0.6, rg: 0.6, eyes: 1, nod: -6, af: 10, bf: -6 }], [57, { ...R0 }]]);
// THE RETCH: he folds over his own belly, swells back, and it comes out of him
const retch = keyed(R0, [[0, {}], [8, { h: 22, lean: 40, lf: 9, ll: 5, lu: 20, rf: 8, rl: -5, ru: 18, lg: 0.2, rg: 0.2, nod: 16 }], [12, { lean: 34 }], [15, { lean: 42, h: 21 }], [22, { x: -7, h: 27, lean: -24, nod: -18, jaw: 1.2, lf: 2, ll: 13, lu: 32, rf: 0, rl: -13, ru: 30, lg: 1, rg: 1, eyes: 1.5, bf: -12 }, 'out'], [24, { lean: -26 }, 'lin'], [25, { x: 7, lean: 34, h: 23, nod: -34, lf: 4, ll: 19, lu: 24, rf: 2, rl: -19, ru: 22, af: 16, spew: 0.12 }, 'lin'], [40, { x: 9, lean: 42, h: 21, spew: 1 }, 'lin'], [41, { spew: -1 }, 'lin'], [52, { x: 4, lean: 34, jaw: 0.4, nod: 4, lf: 14, ll: 9, lu: 22, rf: 12, rl: -10, ru: 20, eyes: 1, af: 8, bf: -6 }], [66, { ...R0 }]]);
// HE RISES: the hat first, as if it floated; the two sparks under it; hands on the edge; up, the water falling off him
const rise = keyed({ ...R0, sunk: 58, ring: 0, nod: 0, cock: 4 }, [[0, {}], [10, { sunk: 48, ring: 0.8 }, 'out'], [16, { sunk: 47, ring: 1.3, look: 30 }], [20, { look: -20, eyes: 1.5, ring: 1.7 }], [31, { sunk: 14, lean: 34, lf: 26, ll: 15, lu: 20, rf: 24, rl: -15, ru: 20, look: 0, ring: 2.6, nod: -20 }, 'in'], [38, { sunk: 0.01, lean: -8, h: 27, lf: 12, ll: 18, lu: 40, rf: 10, rl: -18, ru: 38, ring: 3.2, jaw: 0.6 }, 'out'], [39, { sunk: 0 }, 'lin'], [50, { ring: 3.95, lean: 24, h: 24, jaw: 0, eyes: 1 }], [51, { ring: -1 }, 'lin'], [57, { ...R0, ring: -1, sunk: 0 }]]);
const reel = keyed(R0, [[0, {}], [1.4, { x: -8, lean: -26, roll: 12, twist: -24, look: 34, nod: -16, cock: 24, lf: 4, ll: 20, lu: 44, rf: -6, rl: -20, ru: 40, lg: 1.2, rg: 1.2, bf: -15, eyes: 1.5, jaw: 0.8 }, 'snap'], [6, { x: -8, lean: 8, h: 22, lu: 28, ru: 22, look: 8 }, 'in'], [14, { ...R0 }]]);
const D0 = { ...R0, over: 0, hop: 0, flat: 0 };
// (he dies: a step back, down on his knees, the water goes out of him; over on his face, the hat rolling on its brim)
const die = keyed(D0, [[0, {}], [3, { x: -7, lean: -24, nod: -16, lf: 6, ll: 20, lu: 48, rf: -2, rl: -20, ru: 44, lg: 1.2, rg: 1.2, eyes: 1.6, jaw: 1, bf: -14 }, 'snap'], [10, { h: 13, lean: 12, af: -8, bf: -14, lu: 18, ru: 14, lf: 12, rf: 8, pool: 0.4, eyes: 0.8 }, 'in'], [15, { lean: 20, pool: 0.6 }], [20, { h: 10, lean: 80, lf: 32, ll: 13, lu: 3, rf: 26, rl: -15, ru: 3, lg: 0.8, rg: 0.8, nod: -40, af: -20, bf: -24, pool: 0.8, eyes: 0, slack: 1 }, 'in'], [30, { pool: 1, h: 9 }], [40, {}]]);
const fly = keyed(D0, [[0, {}], [2, { x: -10, lean: -30, flat: -20, hop: 12, lf: 12, ll: 22, lu: 50, rf: 8, rl: -22, ru: 46, lg: 1.3, rg: 1.3, af: 14, au: 6, bf: 10, bu: 3, eyes: 1.6, jaw: 1 }, 'snap'], [6, { shaft: 0 }], [7, { flat: -76, hop: 13, x: -18, lean: -6 }, 'lin'], [10, { flat: -88, hop: 0, lean: 0, nod: -20, eyes: 0.4, lf: -2, lu: 30, ll: 25, rf: 0, ru: 46, rl: -20, au: 0, bu: 0, af: -16, bf: -20 }, 'in'], [18, { eyes: 0, slack: 1 }], [24, {}]]);
const of = (g: (f: number) => Pose) => (f: number): Body => build(g(f));
const over = (g: (f: number) => Pose) => (f: number): Body => { const q = g(f); return tipped(build(q), q.x, 24, 0, q.hop, q.flat); };
export const DROWNED_POSES = { idle, grab, retch };
export const DROWNED: Record<string, Clip> = {
  idle: { frames: 26, fps: 10, draw: of(idle), hold: steps([0, 4]) }, walk: { frames: 10, fps: 8, draw: of(walk) },
  attack: { frames: 58, fps: 30, draw: of(grab), hold: steps([0, 3], [14, 6], [20, 1], [24, 3], [36, 5]) }, die: { frames: 41, fps: 20, draw: of(die), hold: steps([0, 2], [20, 10]) },
  reel: { frames: 15, fps: 30, draw: of(reel), hold: steps([0, 1], [2, 3]) }, rise: { frames: 58, fps: 30, draw: of(rise), hold: steps([0, 3]) },
  retch: { frames: 67, fps: 30, draw: of(retch), hold: steps([0, 3], [24, 1], [26, 2], [42, 5]) },
  doze: { frames: 1, fps: 1, draw: () => build({ ...R0, h: 13, lean: 34, af: 9, bf: -12, lf: 16, ll: 9, lu: 5, rf: 13, rl: -9, ru: 5, eyes: 0, nod: 26, lg: 0.3, rg: 0.3 }) },
  wake: { frames: 13, fps: 30, draw: of(keyed({ ...R0, h: 13, lean: 34, af: 9, bf: -12, lf: 16, ll: 9, lu: 5, rf: 13, rl: -9, ru: 5, eyes: 0, nod: 26, lg: 0.3, rg: 0.3 }, [[0, {}], [4, { eyes: 1.5, nod: -20 }], [12, { ...R0 }]])), hold: steps([0, 3]) },
  fly: { frames: 25, fps: 30, draw: over(fly), hold: steps([0, 2], [10, 6]) },
};
