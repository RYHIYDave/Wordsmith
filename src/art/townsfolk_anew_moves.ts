// WHAT THE TOWN'S FOUR DO, thirty pictures a second (townsfolk_anew.ts paints a pose; here are the poses in time). Each has:
//   idle            he stands at his work, resting; a loop
//   act             HIS EVERYDAY BUSINESS, once through, from the idle's first picture back to it. The armourer carries his iron to the coals, heats it, strikes three times,
//                   looks along its edge. The mystic holds a bottle up to his lamp, swirls it, sets it down in its row. The wordsmith draws a rune in the air and it
//                   sinks into the slab. The stranger has none.
//   look0..2        his head lifted to somebody on his right, before him, on his left; a loop; up0..2: from the idle to it
//   cut0..          from every twelfth picture of his business to `look1`, eight pictures: he breaks off when somebody comes
//   se, ne, nw      turned to somebody who has come right up; a loop; turn: every fifteen degrees of the way round
//   thanks0..3      his small answer when one has bought, by where he looks (sw, se, ne, nw)
//   gaze0..4        the stranger only: his eyes follow you
// `BEATS`: what is heard or seen elsewhere as it happens (frame, what).
import type { Folk, Pose } from './townsfolk_anew';
import { add, lerp3 } from './skeleton';
import type { V3 } from './skeleton';

const clamp = (v: number): number => Math.max(0, Math.min(1, v));
const ease = (t: number): number => t * t * (3 - 2 * t);
/** A value on its way: [when, what] one after another; `hard`: it arrives at full speed (a blow). */
type Key<T> = readonly [at: number, v: T, hard?: boolean];
function way<T extends number | V3>(t: number, K: readonly Key<T>[]): T {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (t < K[i][0]) {
    const u = (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]), k = K[i][2] ? u * u : ease(u), a = K[i - 1][1], b = K[i][1];
    return (typeof a === 'number' ? a + ((b as number) - a) * k : lerp3(a as V3, b as V3, k)) as T;
  }
  return K[K.length - 1][1];
}
const sin = (u: number, o = 0): number => Math.sin((u + o) * Math.PI * 2);
const breath = (u: number): number => 0.5 - 0.5 * Math.cos(u * Math.PI * 2) * (1 - 0.25 * sin(u));

export type List = { n: number; loop: boolean; at: (i: number) => Pose; still?: boolean };
export const BEATS: Record<Folk, [frame: number, what: string][]> = { armourer: [[153, 'strike'], [182, 'strike'], [210, 'strike']], mystic: [[126, 'swirl']], wordsmith: [[30, 'write'], [156, 'sink']], stranger: [] };
/** While the armourer has the iron in his tongs, it does not lie on the anvil. */
export const CARRIED: [number, number] = [1, 306];

// --- the armourer
const HAMMER: V3 = [0.9, 0.3, 0.05], TONGS: V3 = [43, 5, 32.5], GRIP: V3 = [20, 11, 37.5];
function smithIdle(u: number): Pose { return { br: breath(u * 2 % 1), sway: 0.55 * sin(u), yaw: -10 + 5 * sin(u, 0.1), nod: 7 + 1.5 * sin(u, 0.4), R: add([12, -13, 36], [0, 0.6 * sin(u), 0.7 * breath((u * 2) % 1)]), L: add(GRIP, [0, 0.5 * sin(u), 0.3 * breath((u * 2) % 1)]) }; }
function smithAct(f: number): Pose {
  const t = f / 30, B = [4.4, 5.35, 6.3], up = [-3, -18, 70] as V3, hit = [26, 1.5, 41] as V3, rest = [12, -13, 36] as V3, UP = [-0.6, 0.3, 0.75] as V3, HIT = [0.93, 0.16, -0.33] as V3;
  const R: Key<V3>[] = [[0, rest], [4.1, rest]], W: Key<V3>[] = [[0, HAMMER], [4.1, HAMMER]], L: Key<number>[] = [[0, 0], [1.05, 0], [1.45, 0.55], [3.0, 0.5], [3.35, 0], [4.4, 0]], sw: Key<number>[] = [[0, 0], [0.4, 0.4], [4.4, 0]], nod: Key<number>[] = [[0, 7], [1.2, 14], [2.9, 13], [3.4, 6], [4.3, 13]];
  for (const b of B) {
    R.push([b + 0.48, up], [b + 0.6, add(up, [-1.5, 0, 1.5])], [b + 0.7, hit, true], [b + 0.78, add(hit, [-1, -0.5, 3])], [b + 0.95, add(hit, [-6, -5, 6])]);
    W.push([b + 0.48, UP], [b + 0.6, [-0.75, 0.3, 0.6]], [b + 0.7, HIT, true], [b + 0.78, [0.94, 0.16, -0.12]], [b + 0.95, [0.9, 0.2, 0.25]]);
    L.push([b + 0.5, -0.22], [b + 0.6, -0.26], [b + 0.7, 0.62, true], [b + 0.95, 0.3]); sw.push([b + 0.55, -0.8], [b + 0.7, 0.6, true], [b + 0.95, 0.1]); nod.push([b + 0.55, 4], [b + 0.72, 15], [b + 0.95, 12]);
  }
  R.push([7.9, [7, -16, 33]], [9.7, [7, -16, 33]], [10.6, rest]); W.push([7.9, [0.75, -0.1, -0.6]], [9.7, [0.75, -0.1, -0.6]], [10.6, HAMMER]); L.push([7.8, -0.12], [9.6, -0.1], [10.4, 0]); sw.push([7.9, -0.3], [9.6, 0.2], [10.8, 0]); nod.push([7.8, 1], [9.5, 0], [10.6, 7]);
  // (the iron: off the anvil, into the coals, back, struck, held up before one eye and turned)
  const tip = way(t, [[0, TONGS], [0.35, [43, 6, 41] as V3], [1.05, [44, 5, 44]], [1.45, [55, 3, 39]], [2.1, [54, 1.5, 39.5]], [2.7, [55, 3.5, 39]], [3.0, [55, 3, 39]], [3.35, [44, 5, 45]], [4.1, [43, 5, 40]], [4.4, TONGS], [7.2, TONGS], [7.9, [34, 3, 61]], [8.5, [35, -1, 62]], [9.1, [34, 4, 60.5]], [9.6, [34, 3, 61]], [10.2, TONGS]]);
  const hand = way(t, [[0, GRIP], [0.35, [19, 12, 42] as V3], [1.05, [18, 11, 44]], [1.45, [26, 9, 43]], [3.0, [26, 9, 43]], [3.35, [18, 11, 45]], [4.1, [20, 11, 42]], [4.4, GRIP], [7.2, GRIP], [7.9, [15, 11, 55]], [9.6, [15, 11, 55]], [10.2, GRIP]]);
  const spin = way(t, [[0, 0], [0.3, 0], [1.05, 127], [3.35, 127], [4.1, 0]]);
  return { spin, br: breath((t / 2.2) % 1), lean: way(t, L), sway: way(t, sw), nod: way(t, nod), yaw: way(t, [[0, -10], [1.2, 4], [3.3, 4], [4.2, -8], [7.2, -8], [7.8, 6], [8.5, 2], [9.1, 9], [9.6, 6], [10.6, -10]]), R: way(t, R), tool: way(t, W), L: hand, tip, iron: f >= CARRIED[0] && f < CARRIED[1], hem: way(t, [[0, 0], [0.7, -0.6], [1.1, 0.4], [1.5, 0], [3.4, 0], [3.8, 0.6], [4.2, -0.4], [4.6, 0]]) };
}
const smithTurned = (u: number, spin: number): Pose => ({ ...smithIdle(u), spin, yaw: 3 * sin(u), nod: -3, tip: null, L: [7, 17.5, 33], Lto: [0.2, -0.9, -0.5], Lup: [0.6, 0.7, 0.2], R: [11, -14, 34], tool: [0.72, 0.1, -0.55] });

// --- the mystic
const PALM: V3 = [18, -14, 47.5], CLOTH: V3 = [17, 11.5, 37];
function mysticIdle(u: number): Pose { return { br: breath(u * 2 % 1), sway: 0.5 * sin(u), up: 1.1 * sin(u * 2 % 1), round: 72 * u, hem: 0.6 * sin(u, 0.3), yaw: 6 + 5 * sin(u, 0.15), nod: 1.5 * sin(u, 0.5), R: add(PALM, [0, 0, 0.6 * sin(u * 2 % 1, 0.2)]), L: add(CLOTH, [1.6 * sin(u), 0.8 * sin(u, 0.3), 0]) }; }
function mysticAct(f: number): Pose {
  const t = f / 30, u = t / 9, sw = clamp((t - 2.5) / 0.3) * clamp((4.6 - t) / 0.4), a = (t - 2.5) * 1.55 * Math.PI * 2, high = [27, 0, 61] as V3;
  const L = add(way(t, [[0, CLOTH], [0.65, [24, 8, 36] as V3], [0.85, [24, 8, 37]], [1.8, high], [4.6, high], [5.3, [26, -1, 64]], [6.2, [26, -1, 63]], [7.3, [24, 8, 38.5]], [7.6, [24, 8, 37]], [8.4, CLOTH]]), [1.5 * sw * Math.cos(a), 2.1 * sw * Math.sin(a), 0]);
  return { br: breath((t / 2.25) % 1), sway: way(t, [[0, 0], [1.8, -0.7], [6, -0.5], [8.4, 0]]), lean: way(t, [[0, 0], [0.7, 0.3], [1.8, -0.1], [6.2, -0.1], [7.3, 0.3], [8.4, 0]]), up: 1.1 * sin((u * 4) % 1) * (1 - clamp(t / 0.6) * clamp((8.6 - t) / 0.6)) - 0.5 * clamp(t / 0.6) * clamp((8.6 - t) / 0.6), round: 72 * u * 3, hem: 0.7 * sin((u * 3) % 1),
    R: way(t, [[0, PALM], [1.4, [7, -19, 34] as V3], [6.6, [7, -19, 34]], [8.4, PALM]]), L, Lto: way(t, [[0, [1, -0.25, -0.35] as V3], [0.8, [0.9, -0.3, 0.1]], [7.4, [0.9, -0.3, 0.1]], [8.4, [1, -0.25, -0.35]]]), Lup: way(t, [[0, [0.2, 0, 1] as V3], [0.8, [0.1, 1, 0.35]], [7.4, [0.1, 1, 0.35]], [8.4, [0.2, 0, 1]]]), Lshut: way(t, [[0, 0.25], [0.6, 0.2], [0.85, 0.85], [7.4, 0.85], [7.7, 0.2], [8.4, 0.25]]),
    bottle: f >= 24 && f < 224 ? 13 * sw * Math.sin(a - 1.1) + way(t, [[4.6, 0], [5.3, 24], [6, 20], [6.5, 0]]) : null, yaw: way(t, [[0, 6], [0.7, 12], [1.8, -2], [6.2, 0], [7.3, 12], [8.6, 6]]), nod: way(t, [[0, 0], [0.7, 10], [1.8, -9], [6.2, -10], [7.3, 11], [8.6, 0]]) };
}

// --- the wordsmith
const CUP: V3 = [15.5, -12, 41.5], OVER: V3 = [14, 13.5, 45], AIR: V3 = [25, 2, 50];
/** (a lozenge, drawn from its top round to its top) */
const D: V3[] = [[0, 0, 11], [0, 9, 0], [0, 0, -11], [0, -9, 0]], STROKES = [[0, 1], [1, 2], [2, 3], [3, 0]];
function wordIdle(u: number): Pose { return { br: breath(u * 2 % 1), sway: 0.45 * sin(u), up: 0.9 * sin(u * 2 % 1, 0.1), round: 360 * u, hem: 0.6 * sin(u, 0.25), yaw: 4 * sin(u, 0.6), nod: 8 + 1.5 * sin(u, 0.3), R: add(CUP, [0, 0, 0.5 * sin(u * 2 % 1)]), L: add(OVER, [0.8 * sin(u, 0.4), 0, 0.8 * sin(u)]) }; }
function wordAct(f: number): Pose {
  const t = f / 30, drawn = clamp((t - 1.0) / 2.2), n = drawn * 4, i = Math.min(3, Math.floor(n)), pen = add(add(AIR, [-7.5, 0, 0]), lerp3(D[STROKES[i][0]], D[STROKES[i][1]], ease(n - i)));
  // (between two strokes the hand goes over quickly)
  const L = way(t, [[0, OVER], [0.95, add(add(AIR, [-7.5, 0, 0]), D[0])]]), w = clamp((t - 0.9) / 0.1) * (t < 3.2 ? 1 : 0), after = way(t, [[3.2, pen], [3.75, [13, 9, 50] as V3], [3.95, [12, 9, 51]], [4.9, [22, 8, 38]], [5.3, [22, 8, 36]], [6.6, OVER]]);
  const small = f < 12 ? 1 - f / 12 : f > 216 ? (f - 216) / 24 : 0;
  return { br: breath((t / 2) % 1), sway: way(t, [[0, 0], [1, -0.4], [3.2, 0.2], [5, 0], [7, 0]]), lean: way(t, [[0, 0], [3.2, 0.05], [3.8, -0.12], [4.9, 0.32], [5.4, 0.3], [6.6, 0]]), nod: way(t, [[0, 8], [1, 2], [3.2, 2], [3.9, 0], [5.2, 18], [5.8, 16], [7, 8]]), yaw: way(t, [[0, 0], [1, 6], [3.2, -4], [4, 0], [8, 0]]), hem: way(t, [[0, 0], [3.8, -0.5], [4.9, 0.9], [5.6, -0.3], [6.4, 0]]) + 0.2 * sin((t / 4) % 1),
    R: way(t, [[0, CUP], [1, [13, -13, 36] as V3], [3.2, [13, -13, 36]], [3.75, [13, -9, 50]], [3.95, [12, -9, 51]], [4.9, [22, -8, 38]], [5.3, [22, -8, 36]], [6.6, CUP]]), Rto: way(t, [[3.2, [0.86, 0.5, 0.05] as V3], [3.8, [0.35, 0.1, 0.95]], [5.3, [0.75, 0.1, 0.35]], [6.6, [0.86, 0.5, 0.05]]]), Rup: way(t, [[3.2, [0, 0.1, -1] as V3], [3.8, [-1, -0.1, 0.35]], [5.3, [-0.5, -0.1, 0.9]], [6.0, [0, -0.9, -0.2]], [6.6, [0, 0.1, -1]]]),
    L: t < 0.95 ? L : t < 3.2 ? lerp3(L, pen, w) : after, Lto: way(t, [[0, [0.8, -0.6, 0.1] as V3], [0.9, [0.95, -0.2, 0.25]], [3.2, [0.95, -0.2, 0.25]], [3.8, [0.35, -0.1, 0.95]], [5.3, [0.75, -0.1, 0.35]], [6.6, [0.8, -0.6, 0.1]]]), Lup: way(t, [[0, [0.1, 0.1, 1] as V3], [3.2, [-0.2, 0.5, 0.9]], [3.8, [-1, 0.1, 0.35]], [5.3, [-0.5, 0.1, 0.9]], [6.6, [0.1, 0.1, 1]]]), Lshut: way(t, [[0, 0.45], [0.9, 0.55], [3.2, 0.55], [3.8, 0.1], [5.3, 0.1], [6.6, 0.45]]), Rshut: way(t, [[0, 0.4], [3.2, 0.5], [3.8, 0.1], [5.3, 0.1], [6.6, 0.4]]),
    ...(small > 0 ? { runeBig: small, up: 0 } : { rune: t < 1 ? 0 : t < 5.2 ? Math.max(0.02, (i + ease(n - i)) / 4) : 0, runeAt: way(t, [[3.95, AIR], [5.2, [47, 0, 27] as V3, true]]), runeBig: way(t, [[3.4, 1], [3.8, 1.16], [5.2, 0.6]]) }) };
}

// --- the stranger
const gaze = (i: number, n: number, k: number): Pose => { const u = i / n; return { br: breath(u), yaw: -14 + 15 * k + 1.5 * sin(u), nod: 0.8 * sin(u, 0.3), eyes: k * 0.8, shut: i > 96 && i < 101 }; };

const loop = (n: number, at: (u: number) => Pose): List => ({ n, loop: true, still: true, at: (i) => at(i / n) });
const mix = (a: Pose, b: Pose, k: number): Pose => { const o: Record<string, unknown> = { ...b }; for (const q of Object.keys(b) as (keyof Pose)[]) { const x = a[q], y = b[q]; if (typeof x === 'number' && typeof y === 'number') o[q] = x + (y - x) * k; else if (Array.isArray(x) && Array.isArray(y)) o[q] = lerp3(x as V3, y as V3, k); } return o as Pose; };
const TURN: Record<string, number> = { se: 90, ne: 180, nw: -90 };
/** Everything one of them has. */
export function lists(who: Folk): Record<string, List> {
  if (who === 'stranger') {
    const o: Record<string, List> = {};
    for (let k = 0; k < 5; k++) o[`gaze${k}`] = loop(150, (u) => gaze(Math.round(u * 150), 150, (k - 2) / 2));
    // (two fingers lifted from his sleeve, and a nod one could miss)
    o.thanks0 = { n: 42, loop: false, at: (i) => { const k = Math.sin(clamp(i / 41) * Math.PI) ** 0.8; return { ...gaze(i, 150, 0), nod: 11 * k, shut: i > 14 && i < 24 }; } };
    return o;
  }
  const idle = { armourer: smithIdle, mystic: mysticIdle, wordsmith: wordIdle }[who], act = { armourer: smithAct, mystic: mysticAct, wordsmith: wordAct }[who], n = who === 'wordsmith' ? 108 : 120;
  const look = (u: number, k: number): Pose => ({ ...idle(u), yaw: (k - 1) * 38 + 3 * sin(u), nod: -4 + 1.2 * sin(u, 0.4) });
  const turned = (u: number, spin: number): Pose => (who === 'armourer' ? smithTurned(u, spin) : { ...idle(u), spin, yaw: 3 * sin(u), nod: -2 });
  const o: Record<string, List> = { idle: loop(n, idle), act: { n: who === 'armourer' ? 330 : who === 'mystic' ? 270 : 240, loop: false, at: act } };
  for (let k = 0; k < 3; k++) { o[`look${k}`] = loop(n, (u) => look(u, k)); o[`up${k}`] = { n: 9, loop: false, at: (i) => mix(idle(0), look(0, k), ease((i + 1) / 10)) }; }
  for (let c = 0; c * 12 < o.act.n; c++) o[`cut${c}`] = { n: 8, loop: false, at: (i) => { const a = act(c * 12), k = ease((i + 1) / 9), e = look(0, 1); return { ...mix({ tool: HAMMER, tip: TONGS, L: idle(0).L, R: idle(0).R, spin: 0, lean: 0, hem: 0, Lto: undefined, ...a }, { lean: 0, spin: 0, hem: 0, ...(who === 'armourer' ? { tool: HAMMER, tip: TONGS } : {}), ...e }, k), iron: a.iron && i < 4, bottle: a.bottle !== undefined && a.bottle !== null && i < 5 ? a.bottle : null, ...(who === 'wordsmith' ? (i < 5 && a.rune ? { rune: a.rune, runeAt: a.runeAt, runeBig: (a.runeBig ?? 1) * (1 - i / 5) } : { rune: undefined, runeBig: (i + 1) / 8 }) : {}) }; } };
  for (const q of ['se', 'ne', 'nw']) o[q] = loop(n, (u) => turned(u, TURN[q]));
  o.turn = { n: 24, loop: false, at: (i) => ({ ...turned(0, i * 15) }) };
  ['sw', 'se', 'ne', 'nw'].forEach((q, m) => {
    const spin = TURN[q] ?? 0;
    o[`thanks${m}`] = { n: 45, loop: false, at: (i) => {
      const t = i / 44, k = ease(clamp(t / 0.28)) * ease(clamp((1 - t) / 0.35)), base = m ? turned(0, spin) : look(0, 1);
      // (the smith lifts his hammer to his brow; the mystic lays a hand on his breast and bows; the wordsmith bows his head, and the rune in his palm leaps up)
      if (who === 'armourer') return { ...base, spin, R: lerp3(base.R as V3, [14, -9, 66], k), tool: lerp3((base.tool ?? HAMMER) as V3, [-0.1, 0.5, 0.86], k), nod: (base.nod ?? 0) + 9 * Math.sin(clamp((t - 0.2) / 0.5) * Math.PI) };
      if (who === 'mystic') return { ...base, spin, L: lerp3(base.L as V3, [11.5, 2, 47], k), Lto: lerp3([1, -0.25, -0.35], [0.1, -1, 0.15], k), Lup: lerp3([0.2, 0, 1], [1, 0.1, 0.2], k), lean: 0.42 * k, nod: (base.nod ?? 0) + 16 * k };
      return { ...base, spin, nod: (base.nod ?? 0) + 15 * k, lean: 0.2 * k, up: (base.up ?? 0) + 9 * k, round: 720 * t };
    } };
  });
  return o;
}
