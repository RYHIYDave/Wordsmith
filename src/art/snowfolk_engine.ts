// THE CATAPULT: as high as three men, on the legs of its own crew, eight of them frozen under its beams. It kneels; the arm is wound back by
// the men's own weight; it throws one of its own soldiers, curled up in a ball of ice; close to, they whirl it round, the arm's end low.
// Its moves: snowfolk_moves.ts.
import type { Ramp } from './kit';
import { add, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { D, Fig, STILL, TAU, hash, lerp3, mod, seg, shadeOf } from './snow_kit';
import type { Canvas, Seg } from './snow_kit';
import { BRASS, COAT, FELT, FURRY, HIDE, IRON, STEEL, WOOD, buildMan, iced } from './snow_army';
import type { Hat, ManLook, Shot } from './snow_army';
import { One, clearIce, drip, end, ghostsOf, glass } from './snowfolk_kit';

export const ENGINE_CANVAS: Canvas = { w: 820, h: 720, ax: 410, ay: 500 };
const TIMBER = WOOD, ROPE = FURRY;
const HATS: readonly Hat[] = ['cap', 'helm', 'hood', 'cap', 'helm', 'bare', 'cap', 'hood'];

/** A MAN CURLED UP IN A BALL OF ICE, his middle at `at`, turned over by `turn` degrees. */
function balled(g: Fig, at: V3, turn: number, on: Seg, seed: number, coat: keyof typeof COAT = 'red'): void {
  const m = new One(g.yaw, g.sc, g.k, 'ball');
  m.floor = false;
  const s = seg([0, 0, 24], turn, 0, 0, sub(at, [0, 0, 24]), on);
  const P: ManLook = { kind: 'empty', hat: 'helm', coat, seed, ice: 0, plain: true, drips: false, eyes: 'shut', shout: 0.6, girth: 1, hip: [-3, 0, -7], hips: [38, 0, 0], chest: [52, 0, 0], head: [16, 0, 0], handR: [27, -11, 36], handL: [15, 7, 19], footR: [9, -5, 6], footL: [11, 5, 8], kneeR: [0.5, -0.4, 1], kneeL: [0.5, 0.4, 1], wind: [0.5, 0, 0.3] };
  const b = buildMan(m, P, s);
  g.whole = s;
  const M = glass(g, ghostsOf(m, b.J, COAT[coat], FELT, 7), seed, { size: 9, deep: 26, snow: 0.7 });
  for (let i = 0; i < 9; i++) { const a = hash(i, 1, seed) * TAU, e = (hash(i, 2, seed) - 0.5) * 2.6; g.box(M, 'orb', [2 + Math.cos(a) * Math.cos(e) * 7.5, Math.sin(a) * Math.cos(e) * 7.5, 19 + Math.sin(e) * 7.5], [7.4, 7, 7], 1, 0.5, undefined, seg([5, 0, 21], hash(i, 3, seed) * 60, hash(i, 4, seed) * 40, 0)); }
  g.whole = STILL;
}
export const BALL_CANVAS: Canvas = { w: 120, h: 120, ax: 60, ay: 70 };
/** Its shot in the air, turned over (its middle is its picture's anchor). */
export function flown(yaw: number, turn: number, coat: keyof typeof COAT = 'red'): Shot {
  const g = new Fig(yaw);
  g.floor = false;
  balled(g, [0, 0, 0], turn, STILL, 13, coat);
  return end(g, BALL_CANVAS, true);
}
/** THE ENGINE in a moment. `arm`: how far its long end is thrown forward of straight up (degrees; wound back it is -122); `kneel` 0 to 1;
 *  `pitch`, `roll`, `sink` its bed's own; `ball` in the ladle; `step` the round of the crew's legs and `go` their stride; `pull` 0 to 1 how far
 *  the hindmost two hang in the ropes; `slack` the ropes' whip; `fall` 0 to 1: it comes down, the crew under it; `turn` round (degrees). */
export interface EnginePose { arm: number; kneel: number; pitch: number; roll: number; ball: boolean; step: number; go: number; pull: number; slack: number; fall: number; turn: number; shout: number; eyes: number; drips?: boolean }
export function catapult(yaw0: number, P: EnginePose, seed = 11, C: Canvas = ENGINE_CANVAS): Shot {
  const g = new Fig(yaw0 + P.turn);
  const yaw = g.yaw;
  const { arm, kneel, fall } = P;
  const down = kneel * 12.5 + fall * 36;
  const K = seg([0, 0, 0], P.pitch, P.roll, 0, [0, 0, -down]);
  const M = (r: Ramp, own?: Parameters<typeof iced>[3], more = {}): number => g.sc.mat({ ramp: r, paint: iced(r, 0, seed, own), ...more });
  const grain = (h: { tone: number }, v: number): string | null => (mod(v, 5.2) < 0.9 ? shadeOf(TIMBER, h.tone - 1) : null);
  const wood = M(TIMBER, (h) => { const q = K.back(g.own(h)); return grain(h, q[1] * 0.9 + q[2] * 0.9 + Math.sin(q[0] * 0.11) * 1.6); });
  const iron = M(IRON, undefined, { crease: 0.2 }), brass = M(BRASS), red = M(COAT.red), gold = M(COAT.gold), slate = M(COAT.wine), steel = M(STEEL);
  const rope = M(ROPE, (h) => (mod(h.p[2] * 1.4 + h.p[0], 2.6) < 0.9 ? shadeOf(ROPE, h.tone - 1) : null));
  const cl = clearIce(g);
  // THE CREW: four to a side, the beam on their inner shoulders; the hindmost two have the ropes
  const FS = [50, 17, -17, -50] as const, PY = 25;
  const hands: V3[] = [];
  FS.forEach((f, i) => [1, -1].forEach((s) => {
    const n = i * 2 + (s > 0 ? 0 : 1), h = (a: number): number => hash(n, a, seed);
    const m = new One(yaw, g.sc, 1, 'c' + n);
    const inR = s > 0, low = kneel * 12.5 + fall * 16;
    // (where the beam is over him, he has his hand on it, and is as low as it presses him)
    const beam = K.to([f + 6, s * 13.6, 50]);
    const hang = i === 3 ? P.pull : 0;
    const hold: V3 = fall > 0.4 ? [14, -s * 9, 12] : [6 + h(1) * 3, -s * 7.6, Math.max(18, beam[2])];
    const free: V3 = hang > 0.02 ? [-4 - 8 * hang, s * 3, 62 - low - hang * 14] : fall > 0.4 ? [12, s * 12, 9] : [9 + h(2) * 6, s * 13, 31 - low * 0.8 + h(3) * 8];
    const ph = (P.step + (n % 2) * 0.5 + (i % 2) * 0.25) * TAU, st = Math.sin(ph) * P.go, up = Math.max(0, Math.cos(ph)) * P.go * 0.6, up2 = Math.max(0, -Math.cos(ph)) * P.go * 0.6;
    const st1 = (i + (s > 0 ? 0 : 1)) % 2 ? 1 : -1, wide = 10 + kneel * 2;
    const foot = (w: number, u: number): V3 => [P.go ? w : 0, 0, u];
    const R0 = P.go ? foot(st, up) : [st1 * wide, 0, 0], L0 = P.go ? foot(-st, up2) : [-st1 * wide, 0, 0];
    const knees = kneel > 0.5 && !P.go ? { toeR: st1 < 0 ? 60 : 0, toeL: st1 > 0 ? 60 : 0, kneeR: (st1 < 0 ? [0.5, 0, -1] : [1, -0.4, 0]) as V3, kneeL: (st1 > 0 ? [0.5, 0, -1] : [1, 0.4, 0]) as V3 } : { toeR: P.go ? (up > 1 ? 34 : 0) : st1 < 0 ? 34 : 0, toeL: P.go ? (up2 > 1 ? 34 : 0) : st1 > 0 ? 34 : 0 };
    const L: ManLook = { kind: 'empty', hat: HATS[n], coat: (['red', 'gold', 'wine'] as const)[n % 3], seed: seed + n * 3, ice: 0, plain: true, drips: !!P.drips, girth: 1.05, eyes: P.eyes > h(9) * 0.8 ? 'awake' : 'shut', shout: P.shout * (0.6 + h(4) * 0.4),
      hip: [-hang * 7, 0, -2 - low], hips: [8 - hang * 22 + fall * 20, 0, 0], chest: [8 + h(5) * 8 + P.go * 0.6 - hang * 16 + fall * 26, s * 5, 0], head: [-10 + fall * 20, s * 10 * (1 - hang), s * (6 + h(6) * 18)], handR: inR ? hold : free, handL: inR ? free : hold, arm: [1, 0, 0.1], gripL: [1, 0, 0.1],
      footR: [R0[0] - 1, -4.5, 2.8 + R0[2]], footL: [L0[0] - 1, 4.5, 2.8 + L0[2]], ...knees };
    const b = buildMan(m, L, seg([0, 0, 0], 0, 0, 0, [f, s * (PY + fall * 9), 0]));
    if (i === 3) hands.push(m.whole.to(b.J.arm[inR ? 'L' : 'R'].fist));
  }));
  g.whole = STILL;
  // THE BED: two great beams, cross timbers, all lashed
  const at = (p: V3): V3 => K.to(p);
  for (const s of [1, -1]) {
    g.boxOn(wood, 'beam' + s, at([0, s * 13.6, 50]), K.way([68, 0, 0]), K.way([0, 4.4, 0]), K.way([0, 0, 4.8]), 0.9);
    // (their ends shod in iron, square)
    g.boxOn(iron, 'shoe' + s, at([65, s * 13.6, 50]), K.way([4.6, 0, 0]), K.way([0, 5, 0]), K.way([0, 0, 5.4]), 0.8);
    for (const f of [-62, -34, 0, 34]) for (const q of [-1.6, 1.6]) g.boxOn(rope, 'lash' + s + f, at([f + q, s * 13.6, 50]), K.way([1.3, 0, 0]), K.way([0, 5.2, 0]), K.way([0, 0, 5.7]), 1.4, 0.4);
    // THE UPRIGHTS: an A of timber to a side, the axle over it (it folds as the whole comes down)
    const bow = fall * 26;
    g.cone(wood, 'upA' + s, at([32 + bow * 0.3, s * 13, 54]), at([5, s * 12, 130]), 4.6, 4.0, 0.3);
    g.cone(wood, 'upB' + s, at([-28 - bow * 0.3, s * 13, 54]), at([-1, s * 12, 130]), 4.6, 4.0, 0.3);
    g.cone(wood, 'upC' + s, at([20, s * 13, 88]), at([-15.5, s * 13, 88]), 3.0, 3.0, 0.3);
    for (const q of [-1.6, 1.6]) g.cone(rope, 'top' + s, at([2 + q, s * 12, 121]), at([2 + q, s * 12, 126]), 8, 7, 0.5);
    g.ell(brass, 'cap' + s, at([2, s * 18.5, 128]), [4.6, 2.6, 4.6], 0.4);
  }
  for (const f of [-58, -30, 32, 58]) g.boxOn(wood, 'cross' + f, at([f, 0, 55]), K.way([3.4, 0, 0]), K.way([0, 19, 0]), K.way([0, 0, 3]), 0.8);
  g.cone(iron, 'axle', at([2, -19, 128]), at([2, 19, 128]), 3.2, 3.2, 0.3);
  // (a quilt of rags hung over its front bar, against arrows)
  for (let i = 0; i < 4; i++) { const w = [red, gold, slate, gold][i], y0 = -12 + i * 6, y1 = y0 + 6, lo = 24 + hash(i, 4, seed) * 9, sw = P.slack * 9, a = at([37, y0, 57]), b = at([37, y1, 57]), lowest = Math.max(2, a[2] - (57 - lo)), c: V3 = [a[0] + 2 + sw, y0, lowest], d: V3 = [b[0] + 2 + sw, y1, lowest + 1.5]; g.tri(w, 'quilt' + i, a, b, d, 0.9, 0.3); g.tri(w, 'quilt' + i, a, d, c, 0.9, 0.3); if (P.drips) drip(g, cl, lerp3(c, d, 0.5), 4 + hash(i, 5, seed) * 8, 1.2); }
  // THE ARM: a mast bound with iron, a ladle of iron at its long end, a cage of stones and ice at its short one
  const a = arm * D;
  const w = K.way([Math.sin(a), 0, Math.cos(a)]), side: V3 = K.way([0, 1, 0]);
  const nrm = norm(K.way([Math.cos(a), 0, -Math.sin(a)]));
  const piv = at([2, 0, 128]);
  const on = (t: number, n = 0, l = 0): V3 => add(add(piv, mul(w, t)), add(mul(nrm, n), mul(side, l)));
  g.cone(wood, 'arm', on(-36), on(40), 6.2, 5.4, 0.3);
  g.cone(wood, 'arm', on(40), on(98), 5.4, 3.8, 0.3);
  for (const t of [-22, 12, 30, 48, 66, 84]) g.cone(iron, 'hoop' + t, on(t - 1.6), on(t + 1.6), 7.0 - Math.max(0, t) * 0.024, 7.0 - Math.max(0, t) * 0.024, 0.2);
  // (the ladle: a bowl of iron staves; it opens the way it throws)
  const LAD = 113;
  for (let i = 0; i < 10; i++) { const t = (i / 10) * TAU; const rim = on(LAD + Math.cos(t) * 17, 3, Math.sin(t) * 16), low = on(LAD + Math.cos(t) * 9, -10, Math.sin(t) * 9); g.cone(iron, 'ladle', low, rim, 2.6, 1.9, 0.8); const t2 = ((i + 1) / 10) * TAU; g.cone(iron, 'ladle', rim, on(LAD + Math.cos(t2) * 17, 3, Math.sin(t2) * 16), 1.9, 1.9, 0.3); }
  g.ellOn(iron, 'ladle', on(LAD, -11), mul(w, 11), mul(side, 11), mul(nrm, 3), 1);
  g.cone(iron, 'neck', on(92), on(LAD - 9, -9), 4.4, 4, 1);
  // (the weight)
  const stone = glass(g, [], seed + 5, { size: 8 });
  for (let i = 0; i < 9; i++) { const t = hash(i, 1, 21) * TAU; g.boxOn(stone, 'weight', on(-36 + (hash(i, 2, 21) - 0.5) * 12, Math.cos(t) * 6, Math.sin(t) * 5), mul(w, 6.5), mul(norm(add(side, mul(nrm, hash(i, 3, 21) - 0.5))), 6), mul(nrm, 6.5), 1, 0.4); }
  for (let i = 0; i < 4; i++) { const t = (i / 4) * TAU + 0.6; g.rod(iron, 'band' + i, [on(-22, Math.cos(t) * 6, Math.sin(t) * 5), on(-34, Math.cos(t) * 14, Math.sin(t) * 12), on(-49, Math.cos(t) * 5, Math.sin(t) * 5)], [1.6, 1.6, 1.6], 0.2); }
  // THE ROPES from the arm to the two hindmost men: taut as they hang in them, whipping as it is let go, else hanging in a bow
  for (const [i, s] of [[0, 1], [1, -1]] as const) {
    const A = on(72, 0, s * 4.6), B = hands[i], n = 7, long = Math.hypot(...sub(B, A)), bow = (1 - P.pull) * Math.max(6, 96 - long) * 0.45, far = long > 104;
    const pts = Array.from({ length: n }, (_, k) => { const t = k / (n - 1), tip2: V3 = far || P.slack > 0.05 ? add(A, [P.slack * 60 - 6, s * 14, -76 + P.slack * 44]) : B; const p = lerp3(A, tip2, t); return [p[0] + Math.sin(t * 7) * P.slack * 8, p[1] + Math.sin(t * Math.PI) * s * 3, Math.max(1.4, p[2] - Math.sin(t * Math.PI) * bow + Math.sin(t * 7) * P.slack * 6)] as V3; });
    g.rod(rope, 'line' + i, pts, pts.map(() => 1.15), 0.2);
    if (P.drips) for (let k = 1; k < n; k++) drip(g, cl, pts[k], Math.min(pts[k][2] - 1, 2 + hash(k, i, 23) * 6), 0.9);
  }
  // ITS SHOT
  if (P.ball) balled(g, on(LAD, 9), arm * 0.5 + 30, STILL, seed + 2);
  if (P.drips) for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; drip(g, cl, at([-64 + i * 5.1, s * 13.6, 45.6]), 3 + hash(i, 1, 24) * 13, 1.5); }
  void steel; void HIDE;
  return end(g, C, true, { tip: on(LAD), butt: at([52, 0, 50]), chest: on(-36) });
}
