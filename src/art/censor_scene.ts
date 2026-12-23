// THE CENSOR'S ENTRANCE, AS IT MOVES (floor 15): HE STRIKES THINGS OUT, AND LAST OF ALL HIS OWN NAME. On his own body
// (art/censor2_sculpt.ts); the page and the ink are art/censor_page.ts. Baked by tools/bake_censor_entrance.ts, played by
// godot/scripts/boss_cines/censor.gd. Nothing of the game imports this file.
//   His clock here, `s`, starts as the scene does (before it, his WORK goes round: short strokes over the same place in the line).
//   A, B, C  three lines struck out, one after the other, lower each time: along, back, and along again; the third STOPS half way
//   TURN     his head comes round first, then the disc of pages with his body, then the brush, off the page, its ink running down in ropes
//   NAME     (the screen goes white with it) his name; the brush stood upright before him; his head tipped, reading it
//   HAUL     the brush hauled out over his right shoulder, hips and shoulders turned after it; held
//   STRIKE   across, before the letters from their first to their last: hips, shoulders, arms, and last his own brush, coming round TOWARD US and
//            so bigger to the eye (censor2_sculpt.ts nearer), its bristles pressed out on the letters and dragged
//   HELD     the brush runs on past him and takes him half a step with it; robe and ruff come after; he comes up, the brush upright, and looks at you
// THE BRUSH'S POINT IS WHERE THE INK ENDS: along the page the point is said (tipAt) and the brush is solved from it (`reachFor`).
// His hands change places on the shaft once, under the white of NAME: along the page his left leads, for the blow his right.
// `yaw` 0 is square to the eye, 90 side-on to the right. All of it in the picture's own dots from the floor point of the scene.

import { BRUSH_LONG, CENSOR_STAND, bristlesOf, nearer } from './censor2_sculpt';
import type { CensorPose } from './censor2_sculpt';
import { add, mul, norm, project } from './skeleton';
import type { V3 } from './skeleton';

const D = Math.PI / 180;
const cl = (v: number): number => Math.max(0, Math.min(1, v));
const sm = (v: number): number => cl(v) ** 2 * (3 - 2 * cl(v));
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

export const WORK = 1;
export const A = 1.15;
export const B0 = A + 0.26;
export const B = B0 + 1.45;
export const C0 = B + 0.26;
export const C = C0 + 0.7;
export const TURN = C + 0.22;
export const TURNED = TURN + 0.78;
export const NAME = TURNED + 0.14;
export const HAUL = NAME + 0.95;
export const STRIKE = HAUL + 0.84;
/** From behind him to the first letter; from the first to past the last; and on round him till it is spent. */
export const OUT = 0.1;
export const ACROSS = 0.15;
export const BACK = 0.15;
export const HELD = STRIKE + OUT + ACROSS + BACK;
export const RISEN = STRIKE + 1.3;
export const MELT = STRIKE + 1.6;
export const LONG = MELT + 0.8;

/** The three lines: how high each is on the page as he stands before it; where they begin and end; where the third is left. */
export const LINE_Y = [-92, -68, -44] as const;
export const LINE_X = [-111, 171] as const;
const FROM = 30;
const STOP = 2;
/** Where the brush's point is, and where he stands, at a moment of his work. */
export function tipAt(s: number): { x: number; y: number; feet: number } {
  const [l, r] = LINE_X;
  // (evenly: a man at his desk; eased only in and out)
  const run = (a: number, b: number): number => { const k = cl((s - a) / (b - a)); return mix(k, sm(k), 0.35); };
  if (s < A) { const k = run(0, A); return { x: mix(FROM, r, k), y: LINE_Y[0], feet: mix(-80, 46, k) }; }
  if (s < B0) { const k = sm((s - A) / (B0 - A)); return { x: r, y: mix(LINE_Y[0], LINE_Y[1], k), feet: mix(46, 52, k) }; }
  if (s < B) { const k = run(B0, B); return { x: mix(r, l, k), y: LINE_Y[1], feet: mix(52, -206, k) }; }
  if (s < C0) { const k = sm((s - B) / (C0 - B)); return { x: l, y: mix(LINE_Y[1], LINE_Y[2], k), feet: -206 }; }
  const k = cl((s - C0) / (C - C0));
  return { x: mix(l, STOP, mix(k, 1 - (1 - k) ** 1.6, 0.6)), y: LINE_Y[2], feet: mix(-206, -114, sm(k)) };
}
/** Before the scene: over the same place, there and back. */
export const workAt = (s: number): { x: number; y: number; feet: number } => ({ x: FROM + 9 * (1 - Math.cos((s / WORK) * 2 * Math.PI)), y: LINE_Y[0], feet: -80 });

/** A point of his own lengths, on his picture. */
export function seen(q: V3, yaw: number): readonly number[] {
  const F0 = norm([1, -1, 0]);
  const L0 = norm([1, 1, 0]);
  const F = add(mul(F0, Math.cos(yaw * D)), mul(L0, Math.sin(yaw * D)));
  const L = add(mul(F0, -Math.sin(yaw * D)), mul(L0, Math.cos(yaw * D)));
  return project(add(add(mul(F, q[0]), mul(L, q[1])), [0, 0, q[2]]), 'front');
}
/** The pose with its brush pointed so that its point is seen at (x, y) from his feet; the nearest way to the one it had. */
function reachFor(p: CensorPose, yaw: number, x: number, y: number): CensorPose {
  const hand = add(p.handR, p.hip);
  const far = BRUSH_LONG * (1 - p.grip);
  const d0 = norm(add(p.brushAt, mul(p.handR, -1)));
  let az = Math.atan2(d0[1], d0[0]);
  let el = Math.asin(d0[2]);
  const at = (a: number, e: number): readonly number[] => seen(add(hand, mul([Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)], far)), yaw);
  for (let i = 0; i < 60; i++) {
    const o = at(az, el);
    const h = 1e-3;
    const a = at(az + h, el);
    const e = at(az, el + h);
    const [j, k, l, m] = [(a[0] - o[0]) / h, (e[0] - o[0]) / h, (a[1] - o[1]) / h, (e[1] - o[1]) / h];
    const [dx, dy] = [x - o[0], y - o[1]];
    if (Math.hypot(dx, dy) < 0.05) break;
    const det = j * m - k * l + (Math.abs(j * m - k * l) < 200 ? 200 * Math.sign(j * m - k * l || 1) : 0);
    az += Math.max(-0.12, Math.min(0.12, (dx * m - k * dy) / det));
    el += Math.max(-0.12, Math.min(0.12, (j * dy - dx * l) / det));
  }
  return { ...p, brushAt: add(p.handR, mul([Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)], 60)) };
}

/** A point of his chest or his shoulders, turned and leaned with him (censor2_sculpt.ts T). */
export const onBody = (p: CensorPose, q: V3): V3 => {
  const [f0, l0, u0] = [q[0], q[1], q[2] - 50];
  const f = f0 * Math.cos(p.lean * D) + u0 * Math.sin(p.lean * D);
  const u = -f0 * Math.sin(p.lean * D) + u0 * Math.cos(p.lean * D);
  const [c, s] = [Math.cos(p.twist * D), Math.sin(p.twist * D)];
  return [f * c - l0 * s + p.hip[0], f * s + l0 * c + p.hip[1], u + 50 + p.hip[2]];
};
/** NO ARM LONGER THAN IT IS (his is 41): the brush, as it is held, brought in to him by as much as either hand is out of reach. */
const REACH = 40.6;
function inReach<P extends CensorPose>(p: P): P {
  let shift: V3 = [0, 0, 0];
  const way = norm(add(p.brushAt, mul(p.handR, -1)));
  for (let i = 0; i < 40; i++) {
    for (const [side, along] of [[-1, 0], [1, p.twoHand * 30]] as const) {
      const hand = add(add(add(p.handR, shift), mul(way, along)), p.hip);
      const to = add(onBody(p, [-0.5, side * 21.5, 85 + p.breath]), mul(hand, -1));
      const d = Math.hypot(...to);
      if (d > REACH) shift = add(shift, mul(to, (d - REACH) / d));
    }
  }
  return { ...p, handR: add(p.handR, shift), brushAt: add(p.brushAt, shift) };
}
type Full = CensorPose & { turn: number; elbowR: V3; elbowL: V3; headTilt: number };
const WIDE = { elbowR: [-0.2, -1, 0.1] as V3, elbowL: [0.2, 1, 0.1] as V3, headTilt: 0 };
/** At the page, `low` 0 on the line at his shoulder to 1 on the lowest; `out` 0 the brush drawn in to 1 reached out. */
function atPage(low: number, out: number, going: number, t: number): Full {
  return {
    ...CENSOR_STAND, ...WIDE, turn: 88, breath: 0.5 + 0.5 * Math.sin(t * 2.2),
    twist: mix(-10, -2, out), lean: mix(4, 10, out) + 13 * low, headTurn: 6, headUp: -7 * low, hip: [4 + 2 * low, 0, -1 - 16 * low + 0.7 * Math.sin(t * 5)], flare: 0.4 * low,
    handR: [mix(15, 22, out), -16, 86 - 8 * low], brushAt: [84, 24, 87 - 31 * low], grip: 0.15, twoHand: 0.62, ruff: 0.5 + 0.08 * Math.sin(t * 2.2), swing: [-9 * going, 0, 0],
  };
}
/** Him at his work at a moment: his pose, and how far over from the scene's floor point he is. */
function workPose(tip: { x: number; y: number; feet: number }, going: number, t: number): Full {
  const low = cl((tip.y - LINE_Y[0]) / (LINE_Y[2] - LINE_Y[0]));
  const p = atPage(low, cl((tip.x - tip.feet - 95) / 33), going, t);
  // (the point said, the arms no longer than they are: each put right after the other till both hold)
  let q = reachFor(p, p.turn, tip.x - tip.feet, tip.y) as Full;
  for (let i = 0; i < 6; i++) q = reachFor(inReach(q), p.turn, tip.x - tip.feet, tip.y) as Full;
  return q;
}
const TURNED_POSE: Full = {
  ...CENSOR_STAND, ...WIDE, elbowL: [0.2, 1, 0.3], turn: 66, twist: -8, lean: -4, headTurn: -56, headUp: 2, handR: [24, -16, 88], brushAt: [74, 22, 116], grip: 0.15, twoHand: 0.62, ruff: 0.85,
};
const READ: Full = {
  ...CENSOR_STAND, ...WIDE, turn: 0, twist: -6, lean: 0, headTurn: 0, headUp: -8, headTilt: 0, handR: [25, -15, 98], brushAt: [27, -22, 160], grip: 0.47, twoHand: -0.95, ruff: 0.75,
  elbowR: [-0.3, -1, -0.5], elbowL: [0, 1, -0.4],
};
/** One pose into another, each part by its own share; the brush by its way, so that it never shortens. */
function blend(a: Full, b: Full, k: (part: 'head' | 'body' | 'hand') => number): Full {
  const out: Record<string, unknown> = { ...b };
  for (const key of Object.keys(b)) {
    const kk = k(key.startsWith('head') ? 'head' : ['handR', 'brushAt', 'grip', 'twoHand', 'elbowR', 'elbowL'].includes(key) ? 'hand' : 'body');
    const x = (a as unknown as Record<string, unknown>)[key];
    const y = (b as unknown as Record<string, unknown>)[key];
    if (typeof x === 'number' && typeof y === 'number') out[key] = mix(x, y, kk);
    else if (Array.isArray(x) && Array.isArray(y)) out[key] = x.map((v: number, i) => mix(v, y[i] as number, kk));
  }
  const way = (p: Full): V3 => norm(add(p.brushAt, mul(p.handR, -1)));
  const kh = k('hand');
  const w = norm(add(mul(way(a), 1 - kh), mul(way(b), kh)));
  return { ...(out as unknown as Full), brushAt: add(out.handR as V3, mul(w, 60)) };
}

export interface Moment { readonly pose: Full; readonly feet: number }
/** A line through its keys [when, how much], smooth, never past them. */
function track(keys: readonly (readonly [number, number])[], t: number): number {
  const n = keys.length;
  if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 0;
  while (t > keys[i + 1][0]) i++;
  const sl = (j: number): number => (keys[j + 1][1] - keys[j][1]) / (keys[j + 1][0] - keys[j][0]);
  const at = (j: number): number => {
    if (j === 0 || j === n - 1) return 0;
    const [p, q] = [sl(j - 1), sl(j)];
    return p * q <= 0 ? 0 : (2 * p * q) / (p + q);
  };
  const h = keys[i + 1][0] - keys[i][0];
  const u = (t - keys[i][0]) / h;
  return keys[i][1] * (1 + 2 * u) * (1 - u) ** 2 + at(i) * h * u * (1 - u) ** 2 + keys[i + 1][1] * u * u * (3 - 2 * u) + at(i + 1) * h * u * u * (u - 1);
}
const H0 = HAUL - STRIKE;
const R1 = RISEN - STRIKE;
/** THE HAUL, THE STROKE AND WHAT COMES AFTER, `u` seconds from the stroke's first picture. Ways round him are said as the eye has them: 0 toward us, -90
 * to the letters' first, 90 to their last, 180 away. HIPS before SHOULDERS before HANDS before THE BRUSH. */
const K = {
  hips: [[H0, 0], [H0 + 0.42, -24], [-0.1, -26], [0.13, 18], [0.3, 28], [0.62, 26], [R1, 0]],
  chest: [[H0, -6], [H0 + 0.48, -82], [-0.05, -88], [0.1, -44], [0.175, 8], [0.25, 46], [0.36, 78], [0.5, 86], [0.7, 78], [R1, 14]],
  look: [[H0, 8], [H0 + 0.4, -14], [0.08, -16], [0.24, 14], [0.4, 26], [0.75, 20], [R1, 0]],
  lean: [[H0, 0], [H0 + 0.48, -13], [-0.03, -15], [0.16, 10], [0.3, 7], [0.5, 4], [R1, 0]],
  // (where he is: along the letters, toward us, up)
  over: [[H0, 0], [H0 + 0.5, -32], [-0.08, -34], [0.07, -44], [0.175, 0], [0.26, 38], [0.5, 40], [0.75, 36], [R1, 24]],
  fore: [[H0, 0], [H0 + 0.5, -10], [-0.05, -11], [0.17, 14], [0.4, 8], [R1, 0]],
  down: [[H0, 0], [H0 + 0.3, -8], [-0.02, -10], [0.17, -6], [0.36, -9], [0.6, -7], [R1, 0]],
  // (his leading hand: which way from him, how far, how high)
  handAz: [[H0, -31], [H0 + 0.5, -108], [0, -112], [0.1, -66], [0.175, -8], [0.25, 40], [0.35, 84], [0.5, 98], [0.7, 90], [R1, 46]],
  handOut: [[H0, 29.2], [H0 + 0.5, 30], [0, 31], [0.12, 38], [0.23, 38], [0.4, 32], [0.7, 30], [R1, 29.2]],
  handUp: [[H0, 98], [H0 + 0.5, 112], [0, 112], [0.1, 90], [0.2, 90], [0.35, 92], [0.55, 98], [R1, 94]],
  // (the brush: which way its head is, and how far over level)
  way: [[H0, -74], [H0 + 0.25, -98], [H0 + 0.56, -128], [0, -135], [0.033, -125], [0.067, -94], [0.1, -54], [0.175, 0], [0.25, 50], [0.3, 76], [0.36, 108], [0.46, 134], [0.55, 142], [0.75, 134], [1.0, 100], [R1, 74]],
  up: [[H0, 83], [H0 + 0.25, 60], [H0 + 0.56, 14], [0, 8], [0.33, 10], [0.45, 24], [0.55, 26], [0.8, 46], [1.05, 72], [R1, 82]],
  grip: [[H0, 0.47], [H0 + 0.3, 0.27], [0.62, 0.27], [R1 - 0.1, 0.47]],
  near: [[-0.1, 0], [0.03, 1], [0.36, 1], [0.5, 0]],
  fan: [[H0, 0], [H0 + 0.5, 0.2], [0.05, 0.25], [0.1, 1.1], [0.175, 1], [0.205, 0.95], [0.235, 0.6], [0.32, 0.3], [0.5, 0]],
  ruff: [[H0, 0.75], [H0 + 0.5, 1], [0.1, 1], [0.4, 0.8], [R1, 0.75]],
  flare: [[H0, 0], [H0 + 0.35, 0.6], [0.05, 0.6], [0.3, 0.95], [0.6, 0.6], [R1, 0.3]],
} as const;
type Key = keyof typeof K;
const of = (k: Key, u: number): number => track(K[k] as unknown as readonly (readonly [number, number])[], u);
/** The middle of the letters' height, dots over his feet. */
export const NAME_Y = -25;
/** The middle of the hair that is pressed on the letters, as it is seen, dots from his floor point. */
export const hairAt = (p: CensorPose, yaw: number): readonly number[] => seen(nearer(bristlesOf(p).line[4], add(p.handR, p.hip), yaw, p.near ?? 0).p, yaw);
function strokeAt(u: number): Moment {
  const turn = of('hips', u);
  /** (a way of the eye's, in his own lengths) */
  const own = (fore: number, over: number, up: number): V3 => [fore * Math.cos(turn * D) + over * Math.sin(turn * D), -fore * Math.sin(turn * D) + over * Math.cos(turn * D), up];
  const round = (way: number, up: number): V3 => own(Math.cos(way * D) * Math.cos(up * D), Math.sin(way * D) * Math.cos(up * D), Math.sin(up * D));
  const chest = of('chest', u);
  const twist = chest - turn;
  // (what hangs comes after: where he was a moment ago)
  const late = (k: Key, by: number): number => (of(k, u - by) + of(k, u - by * 1.6)) / 2 - of(k, u);
  const strain = u < 0 && u > H0 + 0.56 ? Math.sin(u * 120) * 0.5 : 0;
  const out = of('handOut', u);
  const az = of('handAz', u);
  const handR = add(own(Math.cos(az * D) * out, Math.sin(az * D) * out, of('handUp', u) + strain), [0, 0, 0]);
  const lagged = Math.max(-46, Math.min(46, 0.8 * late('chest', 0.07)));
  const head = Math.max(-72, Math.min(72, of('look', u) - chest));
  const rise = cl((u - 0.7) / (R1 - 0.7));
  const poseTo = (dir: V3): Full => ({
    ...READ, turn, twist, lean: of('lean', u), headTurn: head, headUp: track([[H0, -13], [H0 + 0.35, -5], [0.3, -4], [R1, -5]], u), headTilt: track([[H0, 21], [H0 + 0.3, 0]], u),
    breath: 0.5 * (1 - cl((u - H0) / 0.3)) + 0.5 * sm(rise),
    hip: own(of('fore', u), of('over', u), of('down', u)), handR, brushAt: add(handR, mul(dir, 60)), grip: of('grip', u),
    ruff: of('ruff', u), flare: of('flare', u), ruffLag: lagged, swing: own(0.9 * late('fore', 0.06), Math.max(-22, Math.min(22, 0.75 * late('over', 0.08))), 0),
    near: of('near', u), fan: of('fan', u), drag: norm(add(mul(round(of('way', u) + 90, 0), Math.max(0, of('way', u) - of('way', u - 0.012)) * D), [0, 0, 0.02])),
    elbowR: [-0.4, -0.9, -0.5], elbowL: [0.5, 0.7, -0.5],
  });
  // (ON THE LETTERS the brush is as high as brings its hair to their middle, and comes to that and goes from it by steps)
  const on = sm((u - 0.03) / (OUT - 0.03)) * (1 - sm((u - OUT - ACROSS) / 0.09));
  const free = of('up', u);
  if (on <= 0) return { pose: poseTo(round(of('way', u), free)), feet: 0 };
  let [lo, hi] = [-40, 60];
  for (let i = 0; i < 24; i++) {
    const el = (lo + hi) / 2;
    if (hairAt(inReach(poseTo(round(of('way', u), el))), turn)[1] > NAME_Y) lo = el;
    else hi = el;
  }
  return { pose: poseTo(round(of('way', u), mix(free, lo, on))), feet: 0 };
}
/** HIM AT A MOMENT of the scene; before it (`s` less than 0), at his work, `WORK` seconds a round. */
export function momentAt(s: number): Moment {
  const m = poseAt(s);
  return s < TURN ? m : { ...m, pose: inReach(m.pose) };
}
function poseAt(s: number): Moment {
  if (s < 0) {
    const u = ((s % WORK) + WORK) % WORK;
    return { pose: workPose(workAt(u), 0, 0), feet: -80 };
  }
  if (s < TURN) {
    const tip = tipAt(s);
    const going = (tipAt(s + 0.05).feet - tipAt(s - 0.05).feet) / 16;
    // (stopped: dead still, the brush on the page)
    const t = Math.min(s, C);
    return { pose: workPose(tip, s > C ? 0 : going, t * cl(s / 0.4)), feet: tip.feet };
  }
  const last = momentAt(TURN - 1e-4);
  if (s < NAME) {
    const u = (s - TURN) / (TURNED - TURN);
    const p = blend(last.pose, TURNED_POSE, (part) => sm(part === 'head' ? u / 0.36 : part === 'body' ? (u - 0.24) / 0.5 : (u - 0.46) / 0.54));
    // (the head goes round by itself first: as his body comes after it, it stays on you)
    const total = mix(94, 10, sm(u / 0.36));
    return { pose: { ...p, headTurn: Math.max(-72, total - p.turn - p.twist) }, feet: last.feet };
  }
  if (s < HAUL) {
    // (HE READS IT: his head down to the letters and tipped, along them from their first to their last)
    const u = s - NAME;
    const down = sm((u - 0.16) / 0.2);
    const along = sm((u - 0.34) / 0.5);
    return { pose: { ...READ, headUp: mix(2, -13, down), headTilt: 21 * down, headTurn: mix(0, -20, down) + 34 * along, breath: 0.5 * down }, feet: 0 };
  }
  return strokeAt(s - STRIKE);
}
/** How much ink hangs from the brush: none till it is off the page, then more. */
export const runAt = (s: number): number => cl((s - TURN - 0.42) / 0.5);

/** His canvas here: room for the brush every way it goes. */
export const SCENE_CANVAS = { w: 400, h: 290, ax: 200, ay: 235 } as const;
/** And for his stroke: room for the brush as it comes round before us. */
export const STROKE_CANVAS = { w: 600, h: 330, ax: 300, ay: 235 } as const;
