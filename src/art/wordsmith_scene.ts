// THE WARPED WORDSMITH'S ENTRANCE: the poses of its moments (art/wordsmith_entrance.ts paints them).
import { BOAR_STAND, STOMP, boarPoseAt, boarSoles, headAt, stompPoseAt } from './endless_boss';
import type { BoarPose } from './endless_boss';
import { HEAD, anvilOf } from './wordsmith_entrance';
import type { Work } from './wordsmith_entrance';
import { add, mul, norm } from './skeleton';
import type { V3 } from './skeleton';

/** Half the word's height, as it stands on the anvil. */
export const WORD = 7;
/** The boar while the iron rings over its neck: its head low, its ears laid flat, holding still. */
const COWED: BoarPose = { ...BOAR_STAND, low: 16, look: 0, flap: 0, breath: 0.6, pulse: 0.25, lift: [0, 0, 0, 0] };

/** Where the word is: on the anvil, on its edge, its broad side to us. */
export function wordAt(w: Work): V3 {
  const a = anvilOf(w.boar);
  return add(a.at, mul(a.u, WORD));
}


// =============================================================================================
// HOW ONE POSE GOES INTO ANOTHER

type Any = unknown;
function mixed(a: Any, b: Any, k: number): Any {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * k;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => mixed(v, b[i], k));
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const out: Record<string, Any> = {};
    for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const [x, y] = [(a as Record<string, Any>)[q], (b as Record<string, Any>)[q]];
      out[q] = x === undefined ? (typeof y === 'number' ? mixed(0, y, k) : y) : y === undefined ? (typeof x === 'number' ? mixed(x, 0, k) : x) : mixed(x, y, k);
    }
    return out;
  }
  return k < 1 ? a : b;
}
const D = Math.PI / 180;
export const mix = (a: Work, b: Work, k: number): Work => mixed(a, b, k) as Work;
const smooth = (v: number): number => { const c = Math.max(0, Math.min(1, v)); return c * c * (3 - 2 * c); };
/** A key: when, the pose, and how it is come to: `s` eased both ways, `in` faster and faster (a blow), `out` fast and dying away. */
type Key = readonly [number, Work, ('s' | 'in' | 'out')?];
function along(keys: readonly Key[], t: number): Work {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, b, e] = keys[i];
    if (t > t1) continue;
    const [t0, a] = keys[i - 1];
    const u = (t - t0) / (t1 - t0);
    return mix(a, b, e === 'in' ? u * u : e === 'out' ? 1 - (1 - u) ** 3 : smooth(u));
  }
  return keys[keys.length - 1][1];
}
const span = (from: number, to: number, fps: number): number[] => Array.from({ length: Math.max(1, Math.round((to - from) * fps)) }, (_, i) => from + i / fps);

// =============================================================================================
// AT WORK, HIS BACK TO US

const WORKING: BoarPose = { ...BOAR_STAND, low: 8, breath: 0.4, pulse: 0.1, lift: [0, 0, 0, 0] };
/** The hammer up (`k` 1) or down on the small thing he is making (0), a slow heavy tap out of his bent back. */
function tap(k: number, breath = 0.4): Work {
  const boar = { ...WORKING, breath };
  const a = anvilOf(boar);
  return {
    boar,
    eyes: [0, 0],
    up: [0, 0.5 + 1.5 * k],
    him: { pitch: 12 - 7 * k, bend: 20 - 9 * k, twist: 10 - 16 * k, hunch: 22 - 4 * k, faceTurn: 0, faceUp: -26 + 4 * k, faceTilt: 0, re: -45, le: 14 },
    fist: add(a.at, [-10 - 6 * k, -13 - 4 * k, 9 + 22 * k]),
    haft: [9 - 6 * k, 10 - 6 * k, 1 + 14 * k],
    face: [0.4 * k, 0.3 * k, -1],
    tongs: [13, 24, 62], reins: 15,
    jaws: add(a.at, [-3, 9, 1.5]),
    open: 0,
  };
}
/** One round of it: up, held, down, and slowly up again. */
export const WORK_LONG = 1.5;
export const TAP_AT = 0.86;
export function workAt(t0: number): Work {
  const t = ((t0 % WORK_LONG) + WORK_LONG) % WORK_LONG;
  return along([[0, tap(0.25, 0.2)], [0.55, tap(1, 0.6)], [0.74, tap(1.05, 0.6)], [TAP_AT, tap(0, 0.4), 'in'], [0.98, tap(0.02, 0.4)], [WORK_LONG, tap(0.25, 0.2)]], t);
}
/** THE TONGS HELD OUT FOR IT, open, behind him: he does not look round. */
function reached(open: number, back = 0): Work {
  const w = tap(0.3);
  return { ...w, him: { ...w.him, twist: 34 - 10 * back, bend: 8, faceTurn: 6, faceUp: -20, le: 10, side: -8 }, up: [0, 2], tongs: [-9 + 5 * back, 27 - 3 * back, 80 - 2 * back], jaws: [-20 + 9 * back, 45 - 6 * back, 86 - 3 * back], open };
}
/** When the tongs are out, and when they shut (seconds into it). */
export const REACH = { out: 0.5, snap: 2.1, long: 2.55 } as const;
export const reachAt = (t: number): Work => along([[0, workAt(1.3)], [REACH.out, reached(1), 'out'], [REACH.snap - 0.05, reached(1.05)], [REACH.snap + 0.02, reached(0, 0.5), 'in'], [REACH.snap + 0.16, reached(0, 1), 'out'], [REACH.long, reached(0, 0.8)]], t);

// =============================================================================================
// THE THREE BLOWS

/** THE BLOW LANDED, `s` how heavy: up off his seat, his whole back thrown over the iron, the hammer's head square on the word; the boar driven down under it. */
function landed(s: number, high: number): Work {
  const boar: BoarPose = { ...COWED, z: -1.5 - 3 * s, low: 16 + 5 * s, flap: 0.6 * s, breath: 1 };
  const a = anvilOf(boar);
  const top = add(a.at, [0, 0, high + HEAD[0]]);
  return {
    boar,
    eyes: [0, 0],
    up: [-12, 9 - 2 * s],
    him: { pitch: 22 + 6 * s, bend: 18 + 8 * s, twist: 28 + 8 * s, hunch: 14 + 4 * s, faceTurn: 8, faceUp: 0, faceTilt: 0, re: -38, le: -20 },
    fist: add(top, [-12, -10, 3]),
    haft: [12, 10, -3],
    face: [-0.2, 0, -1],
    tongs: [9, 15, 68 - 2 * s],
    jaws: add(a.at, [-2.5, 5.5, 5]),
  };
}
/** HOW HE STANDS OVER IT, the hammer carried up over his shoulder: the word is there to see before him. */
function poised(s: number): Work {
  const boar: BoarPose = { ...COWED, z: -0.5, low: 13, breath: 0.2 };
  const a = anvilOf(boar);
  return {
    boar,
    eyes: [0, 0],
    up: [-9 - 2 * s, 8 + 3 * s],
    him: { pitch: 2 - 6 * s, bend: 2 - 6 * s, twist: -8 - 8 * s, hunch: 6, faceTurn: 12, faceUp: -14, faceTilt: 0, re: 10, le: -20 },
    fist: [-5 - 5 * s, -16, 96 + 3 * s],
    haft: [-0.15 - 0.25 * s, -0.22, 0.85],
    face: [1, 0, 0.5],
    tongs: [4 - 3 * s, 14, 70],
    jaws: add(a.at, [-2.5, 5.5, 5]),
  };
}
/** WOUND UP: he stands in his stirrups, bent back like a bow, and the hammer has gone right over and hangs down behind his back. */
function wound(s: number): Work {
  const w = poised(s);
  return {
    ...w,
    boar: { ...w.boar, z: 0.5 - 1.5 * s },
    up: [-10 - 7 * s, 9 + 5 * s],
    him: { ...w.him, pitch: -6 - 14 * s, bend: -6 - 16 * s, twist: -18 - 18 * s, hunch: 2, faceUp: -10 },
    fist: [-18 - 14 * s, -18, 96 + 1 * s],
    haft: [-0.7 + 0.1 * s, -0.16, 0.25 - 1.45 * s],
    face: [0.2, 0, 1],
    tongs: [-6 * s, 14, 71],
  };
}
/** Over the top (`k` 0), and down (1): his hips and shoulder already through, the fist following, the head last. */
function over(s: number, k: 0 | 1): Work {
  const w = mix(wound(s), landed(s, 12), k ? 0.62 : 0.26);
  return k
    ? { ...w, fist: [5, -13, 100 + 4 * s], haft: [0.85, 0.12, 0.55], face: [0.6, 0, -1] }
    : { ...w, fist: [-9 - 3 * s, -17, 103 + 6 * s], haft: [-0.35, -0.15, 1], face: [1, 0, 0.3] };
}
export const BLOWS = [0.45, 0.72, 1] as const;
/** How high the word stands under each. */
const HIGH = [13, 11.5, 9.5] as const;
/** When he is wound up; when the blow lands, three pictures later; how long the hammer lies where it struck; when it is up again; how long the whole of it is. */
export const BLOW = { top: 0.34, hit: 0.44, lies: 0.62, up: 0.92, long: 1.1 } as const;
export function blowAt(n: number, t: number): Work {
  const s = BLOWS[n];
  const L = landed(s, HIGH[n]);
  return along([[0, poised(n === 0 ? 0.3 : BLOWS[n - 1])], [BLOW.top, wound(s)], [BLOW.hit - 0.0667, over(s, 0)], [BLOW.hit - 0.0333, over(s, 1)], [BLOW.hit, L],
    [BLOW.hit + 0.08, landed(s * 1.12, HIGH[n])], [BLOW.lies, L], [BLOW.up, poised(s)], [BLOW.long, poised(s)]], t);
}

// =============================================================================================
// THE BRAND

/** Where on the boar's brow the word goes, and the plate's own ways there: down its face, and to its left. */
export function browOf(boar: BoarPose): { at: V3; down: V3; left: V3 } {
  const H = headAt(boar);
  return { at: H.at(10, 0, 3.4), down: add(mul(H.f, 0.85), mul(H.u, -0.53)), left: H.l };
}
/** Its two eyes; and the floor between its forefeet. */
export const eyeOf = (boar: BoarPose, k: number): V3 => headAt(boar).at(8.8, 5 * k, -1);
export function forefeet(boar: BoarPose): V3 {
  const [a, b] = boarSoles(boar);
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0];
}
/** Right down over its neck, all his weight on the tongs (`k` 1), or with the word still a hand's breadth off its brow (0). */
function branding(k: number, eyes: readonly [number, number], shake = 0): Work {
  const boar: BoarPose = { ...COWED, low: 10 + 5 * k, z: -0.5 - 2 * k, flap: 0.3 + 0.5 * k, pulse: 0.5, look: shake, tilt: 2 * shake };
  const b = browOf(boar);
  const j = add(b.at, mul(norm([-0.6, 0.1, 1]), 13 * (1 - k)));
  return {
    boar, eyes, folded: 1,
    up: [2 + 5 * k, 9],
    him: { pitch: 26 + 14 * k, bend: 26 + 10 * k, twist: -20 - 6 * k, hunch: 14 + 3 * k, faceTurn: 6, faceUp: -10 - 4 * k, faceTilt: 0, le: 20, re: 30 },
    // (both his hands on the tongs, one over the other)
    both: 1, fist: add(j, [-8.4, 5.6, 11.2]),
    tongs: add(j, [-16, 10, 21]), jaws: j,
  };
}
export const BRAND = { on: 0.24, eye1: 0.5, eye2: 0.7, long: 0.95 } as const;
export function brandAt(t: number): Work {
  const eyes: [number, number] = [t >= BRAND.eye1 ? 1 : 0, t >= BRAND.eye2 ? 1 : 0];
  const shake = t > BRAND.on ? 2.2 * Math.sin((t - BRAND.on) * 38) * Math.exp(-(t - BRAND.on) * 2.5) : 0;
  return { ...along([[0, branding(0, eyes)], [BRAND.on, branding(1, eyes, shake), 'in'], [BRAND.long, branding(1.08, eyes, shake)]], t), eyes };
}

// =============================================================================================
// THE REAR AND THE STAMP: his staff in his hand again; ends as the fight's own stand

/** When it is up; how long it stands there; when its forefeet are down; the whole of it. */
export const STAMP = { round: 0.3, up: 0.62, hold: 1.03, hit: 1.13, long: 2.03 } as const;
const BOAR_STAND_LIFT: BoarPose = { ...BOAR_STAND, lift: [0, 0, 0, 0] };
type Foot = readonly [number, number, number, number];
/** (its hooves where it stands, as places: so that they go down on to them) */
const PLANTED: readonly Foot[] = boarSoles(BOAR_STAND_LIFT).map((s) => [s[0], s[1], 0, 0]);
const RIDE = { lean: 0, brace: 0, still: true, cast: { raise: 0, hammer: 0, write: 0, stroke: 0, lead: 0 } };
const stood = (): Work => ({ boar: { ...boarPoseAt('stand', 0), feet: PLANTED, ride: RIDE }, him: {}, armed: true, staff: 0, t: 0 });
/** Gathered on its haunches as it comes round, its head down, before it goes up. */
function gathered(): Work {
  return { boar: { ...BOAR_STAND, z: -5, x: -3, pitch: 4, low: 24, flap: 0.6, pulse: 0.7, breath: 1, feet: PLANTED, ride: RIDE }, him: { bend: 14 }, armed: true, staff: -30, t: 0 };
}
/** REARED, `p` degrees: up on its hind legs, planted; both forelegs thrown open in the air, one high and one low; its head held in and down so that brow and
 *  tusks stand out against the dark; he is thrown back in the saddle, holding on by his knees, the staff trailing behind him and the tongs flung high. `beat`: the
 *  forelegs beating. */
function reared(p: number, beat: number): Work {
  // (it turns about the tops of its hind legs, its haunches let down a little)
  const HA = 1.5;
  const c = Math.cos(p * D), sn = Math.sin(p * D);
  const [hx, hz] = [-14 * HA, (22.8 - 24) * HA];
  const boar: BoarPose = {
    ...BOAR_STAND, x: hx - (hx * c - hz * sn) - 2, z: hz - (hx * sn + hz * c) - 1, pitch: p, low: 12 + 5 * beat, look: 0, flap: -0.8, breath: 1, pulse: 1, ride: RIDE, feet: [null, null, null, null],
  };
  // (a point beside its chest, as it is reared: forward of its breast and up along it)
  const local = (f: number, l: number, u: number): V3 => {
    const x = f * HA, z = (u - 24) * HA;
    return [x * c - z * sn + boar.x, l * HA, x * sn + z * c + 24 * HA + boar.z];
  };
  const foot = (f: number, l: number, u: number, fold: number): Foot => { const q = local(f, l, u); return [q[0], q[1], q[2] - 2.7, fold]; };
  const seat = local(1, 0, 37.2);
  const k = p / 50;
  return {
    boar: { ...boar, feet: [foot(27 + beat, 8, 4 + 4 * beat, 15), foot(14 - beat, -8, -3 - 3 * beat, 70), [PLANTED[2][0] + 7, PLANTED[2][1], 0, 0], [PLANTED[3][0] - 5, PLANTED[3][1], 0, 0]] },
    him: { pitch: 4 - 24 * k, bend: -14 * k, twist: 12, hunch: 2, faceUp: 14, faceTurn: 0, re: -20, le: 20 },
    armed: true, waved: true, staff: -62, t: 0,
    fist: [seat[0] - 15, -15, seat[2] + 27],
    tongs: [seat[0] - 9, 12, seat[2] + 42], jaws: [seat[0] + 2, 18, seat[2] + 63], open: 1,
  };
}
/** Its forefeet just down: the whole weight of it thrown on to them, its haunches up behind, its head driven down; he is thrown forward on it, his staff struck down with it. */
function crashed(): Work {
  const P = stompPoseAt(STOMP.hit);
  const feet = (P.feet ?? []).map((f, i) => (f && i < 2 ? ([f[0] + 7, f[1] * 1.35, 0, 0] as const) : f));
  return {
    boar: { ...P, x: P.x + 3, z: P.z - 1.5, pitch: -15, low: 6, feet, flap: 1, pulse: 1, ride: { lean: 30, brace: 0, still: true, cast: { raise: 1, hammer: 0.75, write: 0, stroke: 0, lead: 1 } } },
    him: { faceUp: 6 }, armed: true, staff: 48, t: 0,
  };
}
export function stampAt(t: number): Work {
  const beat = Math.sin((t - STAMP.up) * 17);
  if (t < STAMP.up) {
    const w = t < STAMP.round ? along([[0, stood()], [STAMP.round, gathered()]], t) : along([[STAMP.round, gathered()], [STAMP.up, reared(52, 0), 'out']], t);
    // (the tongs come up with him as he goes up)
    if (t <= STAMP.round) return w;
    const u = (t - STAMP.round) / (STAMP.up - STAMP.round), r = reared(52, 0), z = 24 * (1 - u) ** 2;
    const less = (v: V3): V3 => [v[0] + 8 * (1 - u), v[1], v[2] - z];
    return { ...w, waved: true, open: 1, fist: less(r.fist!), tongs: less(r.tongs!), jaws: less(r.jaws!) };
  }
  if (t < STAMP.hold) return reared(52 + 2.5 * Math.sin((t - STAMP.up) * 6), beat);
  if (t < STAMP.hit - 0.001) {
    const u = (t - STAMP.hold) / (STAMP.hit - STAMP.hold);
    const w = mix({ ...reared(52 * (1 - u * u), 0.3), waved: false, fist: undefined, tongs: undefined, jaws: undefined, open: 0 }, crashed(), u * u);
    return { ...w, armed: true, waved: false };
  }
  return along([[STAMP.hit, crashed()], [STAMP.hit + 0.2, crashed()], [STAMP.long - 0.14, stood()]], t);
}
/** Which side of them the eye is on: it wheels from the side of the brand, past the eye, to its broad side, rears and comes down so; and settles round to the side
 *  his fight's first picture has, his face to the hero. */
export const stampView = (t: number): number => -90 + 135 * smooth(t / STAMP.round) - 45 * smooth((t - STAMP.hit - 0.22) / 0.45);

// =============================================================================================
// WHAT IS PAINTED

/** A clip: the moments of it that are painted (seconds), and the pose, the side and the word at each. `K`: how big over the fight's own size; `reach`: how far the
 *  word's light carries; `near`: whether the jaw before the word is painted by itself; `lit`: whether the word's light is painted. */
export interface Clip { at: readonly number[]; long: number; K: number; reach: number; near?: boolean; lit?: boolean; pose: (t: number) => Work; view: (t: number) => number; word: (w: Work) => { at: V3; across: V3; up: V3 } }
const UP: V3 = [0, 0, 1];
const X: V3 = [-0.71, 0.71, 0];
const small = (w: Work): { at: V3; across: V3; up: V3 } => ({ at: add(anvilOf(w.boar).at, [0, 0, 2]), across: X, up: UP });
const BACK = 118;
const strike = [...span(0, BLOW.top, 15), BLOW.top, BLOW.hit - 0.0667, BLOW.hit - 0.0333, BLOW.hit, BLOW.hit + 0.08, BLOW.lies - 0.04, ...span(BLOW.lies + 0.03, BLOW.up, 17), BLOW.up];
const blow = (n: number): Clip => ({
  at: strike, long: BLOW.long, K: 1.8, reach: 30, near: true, lit: true, pose: (t) => blowAt(n, t), view: () => -90,
  word: (w) => ({ at: add(anvilOf(w.boar).at, [0, 0, 0]), across: X, up: UP }),
});
export const CLIPS: Record<string, Clip> = {
  work: { at: span(0, WORK_LONG, 14), long: WORK_LONG, K: 1, reach: 22, lit: true, pose: workAt, view: () => BACK, word: small },
  close: { at: [...span(0, 0.74, 10), ...span(0.74, 0.9, 24), ...span(0.9, 1.7, 8)], long: 1.7, K: 2.2, reach: 22, lit: true, pose: workAt, view: () => BACK, word: small },
  reach: { at: [...span(0, REACH.out, 16), ...span(REACH.out, REACH.snap - 0.06, 7), ...span(REACH.snap - 0.06, REACH.snap + 0.18, 24), REACH.snap + 0.3], long: REACH.long, K: 1, reach: 30, near: true, lit: true, pose: reachAt, view: () => BACK, word: (w) => ({ at: add(w.jaws!, [-1, 2, 0]), across: X, up: UP }) },
  blow1: blow(0), blow2: blow(1), blow3: blow(2),
  brand: { at: [...span(0, BRAND.on, 20), ...span(BRAND.on, BRAND.eye2 + 0.05, 14), BRAND.long - 0.1], long: BRAND.long, K: 2, reach: 26, near: true, lit: true, pose: brandAt, view: () => -90, word: (w) => { const b = browOf(w.boar); return { at: w.jaws!, across: b.left, up: mul(b.down, -1) }; } },
  stamp: { at: [...span(0, STAMP.up, 24), ...span(STAMP.up, STAMP.hold, 12), STAMP.hold + 0.033, STAMP.hold + 0.067, STAMP.hit, ...span(STAMP.hit + 0.2, STAMP.long - 0.14, 16), STAMP.long - 0.14], long: STAMP.long, K: 1, reach: 40, pose: stampAt, view: stampView, word: (w) => { const b = browOf(w.boar); return { at: b.at, across: b.left, up: mul(b.down, -1) }; } },
};
