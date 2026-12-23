// THE CATAPULT: as high as three men, on the legs of its own crew, eight of them frozen under its beams. It kneels; the arm is wound back by
// the men's own weight; it throws one of its own soldiers, curled up in a ball of ice.
import type { Ramp } from './kit';
import { add, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { D, Fig, STILL, TAU, hash, lerp3, mod, seg, shadeOf } from './snow_kit';
import type { Canvas, Seg } from './snow_kit';
import { BRASS, COAT, FELT, HIDE, STEEL, buildMan, iced } from './snow_army';
import type { Hat, ManLook, Shot } from './snow_army';
import { One, clearIce, drip, end, ghostsOf, glass, iceOf } from './snowfolk_kit';
import type { Ghost, State } from './snowfolk_kit';

export const ENGINE_CANVAS: Canvas = { w: 760, h: 640, ax: 380, ay: 460 };
const TIMBER: Ramp = ['#180e18', '#342026', '#5a3a34', '#8c6044', '#c4965e'];
const ROPE: Ramp = ['#2a1c24', '#4e3632', '#7c5a46', '#ac8662', '#d8b88c'];
const HATS: readonly Hat[] = ['cap', 'helm', 'hood', 'cap', 'cap', 'bare', 'cap', 'helm'];

/** A MAN CURLED UP IN A BALL OF ICE, his middle at `at`, turned over by `turn` degrees. */
function balled(g: Fig, at: V3, turn: number, ice: number, on: Seg, seed: number): void {
  const m = new One(g.yaw, g.sc, g.k, 'ball');
  const s = seg([0, 0, 24], turn, 0, 0, sub(at, [0, 0, 24]), on);
  const P: ManLook = { kind: 'empty', hat: 'cap', coat: 'red', seed, ice: Math.max(0.3, ice), eyes: 'shut', shout: 0.6, girth: 1, hip: [-3, 0, -7], hips: [38, 0, 0], chest: [52, 0, 0], head: [16, 0, 0], handR: [27, -11, 36], handL: [15, 7, 19], footR: [9, -5, 6], footL: [11, 5, 8], kneeR: [0.5, -0.4, 1], kneeL: [0.5, 0.4, 1], wind: [0.5, 0, 0.3] };
  const b = buildMan(m, P, s);
  const gh: Ghost[] = ghostsOf(m, b.J, COAT.red, FELT, 7);
  gh.push({ a: m.W(b.J.chest.to([0, 0, 34])), b: m.W(b.J.chest.to([0, 0, 44])), r: 8, ramp: COAT.red }, { a: m.W(b.J.head.to([1, 0, 54])), b: m.W(b.J.head.to([1, 0, 56])), r: 6.4, ramp: ['#5c363e', '#8c5a4e', '#b88066', '#d8a480', '#f0c8a4'] });
  g.whole = s;
  const M = glass(g, gh, seed, { size: 10, deep: 34, snow: 0.6 });
  g.ell(M, 'orb', [2, 0, 19], [15.5, 14.5, 15], 0.8);
  for (let i = 0; i < 8; i++) { const a = hash(i, 1, seed) * TAU, e = (hash(i, 2, seed) - 0.5) * 2.4; g.box(M, 'orb', [2 + Math.cos(a) * Math.cos(e) * 9.5, Math.sin(a) * Math.cos(e) * 9, 19 + Math.sin(e) * 9.5], [6, 5.6, 5.6], 1.2, 0.8, undefined, seg([5, 0, 21], hash(i, 3, seed) * 60, 0, 0)); }
  g.whole = STILL;
}
/** Its shot in the air, `up` over the snow. */
export function flown(yaw: number, up: number, turn: number, C: Canvas = ENGINE_CANVAS): Shot {
  const g = new Fig(yaw);
  balled(g, [0, 0, up], turn, 0.6, STILL, 13);
  return end(g, C, true);
}
/** `arm`: how far its long end is thrown forward of straight up (degrees; wound back it is -122). `kneel` 0 to 1. */
export function catapult(yaw: number, st: State, o: { arm?: number; kneel?: number; ball?: 'held' | 'gone'; pitch?: number } = {}, seed = 11, C: Canvas = ENGINE_CANVAS): Shot {
  const g = new Fig(yaw);
  const ice = iceOf(st);
  const arm = o.arm ?? (st === 'ice' ? -34 : st === 'awake' ? -124 : 38);
  const kneel = o.kneel ?? (st === 'ice' ? 0 : 1);
  const down = kneel * 12.5;
  const K = seg([0, 0, 0], o.pitch ?? (st === 'blow' ? 3 : 0), 0, 0, [0, 0, -down]);
  const M = (r: Ramp, own?: Parameters<typeof iced>[3], crust = 1): number => g.sc.mat({ ramp: r, paint: iced(r, ice, seed, own, crust) });
  const wood = M(TIMBER, (h) => { const q = g.own(h); return mod(q[0] * 0.25 + q[1] * 0.9 + q[2] * 0.9, 4.6) < 0.8 ? shadeOf(TIMBER, h.tone - 1) : null; });
  const iron = M(STEEL, undefined, 0.8), brass = M(BRASS), hide = M(HIDE), red = M(COAT.red), gold = M(COAT.gold);
  const rope = M(ROPE, (h) => (mod(h.p[2] * 1.4 + h.p[0], 2.6) < 0.9 ? shadeOf(ROPE, h.tone - 1) : null), 0.7);
  const cl = clearIce(g);
  // THE CREW: four to a side, the beam on their inner shoulders
  const FS = [50, 17, -17, -50] as const, PY = 25;
  const hands: V3[] = [];
  FS.forEach((f, i) => [1, -1].forEach((s) => {
    const n = i * 2 + (s > 0 ? 0 : 1), h = (a: number): number => hash(n, a, seed);
    const m = new One(yaw, g.sc, 1, 'c' + n);
    const inR = s > 0;
    const hold: V3 = [6 + h(1) * 3, -s * 7.6, 50 - down], free: V3 = i === 3 && st === 'awake' ? [-12, s * 6, 56 - down] : [9 + h(2) * 6, s * 13, 31 - down * 0.8 + h(3) * 8];
    const st1 = (i + (s > 0 ? 0 : 1)) % 2 ? 1 : -1;
    const legs: Partial<ManLook> = kneel > 0.5 ? { footR: [st1 * 12 - 1, -4.5, 2.8], footL: [-st1 * 12 - 1, 4.5, 2.8], toeR: st1 < 0 ? 60 : 0, toeL: st1 > 0 ? 60 : 0, kneeR: st1 < 0 ? [0.5, 0, -1] : [1, -0.4, 0], kneeL: st1 > 0 ? [0.5, 0, -1] : [1, 0.4, 0] } : { footR: [st1 * 10 - 1, -4, 2.8], footL: [-st1 * 10 - 1, 4, 2.8], toeR: st1 < 0 ? 34 : 0, toeL: st1 > 0 ? 34 : 0 };
    const P: ManLook = { kind: 'empty', hat: HATS[n], coat: (['red', 'gold', 'wine'] as const)[n % 3], seed: seed + n * 3, ice, girth: 1.05, eyes: st === 'ice' ? 'shut' : 'awake', shout: 0.6 + h(4) * 0.4, hip: [0, 0, -2 - down], hips: [8, 0, 0], chest: [8 + h(5) * 8, s * 5, 0], head: [-10, s * 10, s * (6 + h(6) * 18)], handR: inR ? hold : free, handL: inR ? free : hold, arm: [1, 0, 0.1], gripL: [1, 0, 0.1], ...legs };
    const b = buildMan(m, P, seg([0, 0, 0], 0, 0, 0, [f, s * PY, 0]));
    if (i === 3) hands.push(m.whole.to(b.J.arm[inR ? 'L' : 'R'].fist));
  }));
  g.whole = STILL;
  // THE BED: two great beams, cross timbers, all lashed
  const at = (p: V3): V3 => K.to(p);
  for (const s of [1, -1]) {
    g.boxOn(wood, 'beam' + s, at([0, s * 13.6, 50]), K.way([68, 0, 0]), K.way([0, 4.4, 0]), K.way([0, 0, 4.8]), 1.2);
    // (their ends shod in iron, carved to a blunt beak)
    g.cone(iron, 'beak' + s, at([66, s * 13.6, 50.5]), at([79, s * 13.6, 55]), 5.6, 2.2, 0.4);
    for (const f of [-62, -34, 0, 34, 60]) for (const q of [-1.6, 1.6]) g.boxOn(rope, 'lash' + s + f, at([f + q, s * 13.6, 50]), K.way([1.3, 0, 0]), K.way([0, 5.2, 0]), K.way([0, 0, 5.7]), 1.6, 0.4);
    // THE UPRIGHTS: an A of timber to a side, the axle over it
    g.cone(wood, 'upA' + s, at([32, s * 13, 54]), at([5, s * 12, 130]), 4.6, 4.0, 0.3);
    g.cone(wood, 'upB' + s, at([-28, s * 13, 54]), at([-1, s * 12, 130]), 4.6, 4.0, 0.3);
    g.cone(wood, 'upC' + s, at([20, s * 13, 88]), at([-15.5, s * 13, 88]), 3.0, 3.0, 0.3);
    for (const q of [-1.6, 1.6]) g.cone(rope, 'top' + s, at([2 + q, s * 12, 121]), at([2 + q, s * 12, 126]), 8, 7, 0.5);
    g.ell(brass, 'cap' + s, at([2, s * 18.5, 128]), [4.6, 2.6, 4.6], 0.4);
  }
  for (const f of [-58, -30, 32, 58]) g.boxOn(wood, 'cross' + f, at([f, 0, 55]), K.way([3.4, 0, 0]), K.way([0, 19, 0]), K.way([0, 0, 3]), 0.8);
  g.cone(iron, 'axle', at([2, -19, 128]), at([2, 19, 128]), 3.2, 3.2, 0.3);
  // (a quilt hung over its front bar, stiff: the army's own stuff, no sign on it)
  { const f = 34; for (let i = 0; i < 4; i++) { const w = i % 2 ? gold : red, y0 = -12 + i * 6, y1 = y0 + 6, lo = 26 + hash(i, 4, seed) * 6; const a = at([f + 3, y0, 57]), b = at([f + 3, y1, 57]), c = add(at([f + 5 + (st === 'blow' ? 9 : 0), y0, lo + down * 0.4]), [0, 0, 0]), d = add(at([f + 5 + (st === 'blow' ? 9 : 0), y1, lo + down * 0.4]), [0, 0, 0]); g.tri(w, 'quilt' + i, a, b, d, 0.9, 0.3); g.tri(w, 'quilt' + i, a, d, c, 0.9, 0.3); if (ice > 0.3) drip(g, cl, lerp3(c, d, 0.5), 4 + hash(i, 5, seed) * 8, 1.2); } }
  // THE ARM: a mast bound with iron, a ladle of iron at its long end, a cage of stones and ice at its short one
  const a = arm * D;
  const w = K.way([Math.sin(a), 0, Math.cos(a)]), side: V3 = [0, 1, 0];
  const nrm = norm([w[2], 0, -w[0]]);
  const piv = at([2, 0, 128]);
  const on = (t: number, n = 0, l = 0): V3 => add(add(piv, mul(w, t)), add(mul(nrm, n), mul(side, l)));
  g.cone(wood, 'arm', on(-36), on(40), 6.2, 5.4, 0.3);
  g.cone(wood, 'arm', on(40), on(98), 5.4, 3.8, 0.3);
  for (const t of [-22, -10, 12, 30, 48, 66, 84]) g.cone(iron, 'hoop' + t, on(t - 1.6), on(t + 1.6), 7.0 - Math.max(0, t) * 0.024, 7.0 - Math.max(0, t) * 0.024, 0.2);
  // (the ladle: a bowl of iron staves; it opens the way it throws)
  const LAD = 113;
  for (let i = 0; i < 10; i++) { const t = (i / 10) * TAU; const rim = on(LAD + Math.cos(t) * 17, 3, Math.sin(t) * 16), low = on(LAD + Math.cos(t) * 9, -10, Math.sin(t) * 9); g.cone(iron, 'ladle', low, rim, 2.6, 1.9, 0.8); const t2 = ((i + 1) / 10) * TAU; g.cone(iron, 'ladle', rim, on(LAD + Math.cos(t2) * 17, 3, Math.sin(t2) * 16), 1.9, 1.9, 0.3); }
  g.ellOn(iron, 'ladle', on(LAD, -11), mul(w, 11), mul(side, 11), mul(nrm, 3), 1);
  g.cone(iron, 'neck', on(92), on(LAD - 9, -9), 4.4, 4, 1);
  // (the weight)
  const stone = glass(g, [], seed + 5, { size: 8 });
  for (let i = 0; i < 9; i++) { const t = hash(i, 1, 21) * TAU; g.boxOn(stone, 'weight', on(-36 + (hash(i, 2, 21) - 0.5) * 12, Math.cos(t) * 6, Math.sin(t) * 5), mul(w, 6.5), mul(norm(add(side, mul(nrm, hash(i, 3, 21) - 0.5))), 6), mul(nrm, 6.5), 1, 0.6); }
  for (let i = 0; i < 4; i++) { const t = (i / 4) * TAU + 0.6; g.rod(iron, 'band' + i, [on(-22, Math.cos(t) * 6, Math.sin(t) * 5), on(-34, Math.cos(t) * 14, Math.sin(t) * 12), on(-49, Math.cos(t) * 5, Math.sin(t) * 5)], [1.6, 1.6, 1.6], 0.2); }
  // THE ROPES from the arm to the two hindmost men
  for (const [i, s] of [[0, 1], [1, -1]] as const) {
    const A = on(72, 0, s * 4.6), B = hands[i];
    if (st === 'awake') g.cone(rope, 'line' + i, A, B, 1.1, 1.1, 0.1);
    else { const n = 7, L = 78, wind: V3 = st === 'blow' ? [0.75, s * 0.3, -0.35] : [-0.1, s * 0.12, -1]; const pts = Array.from({ length: n }, (_, k) => { const t = k / (n - 1); return add(A, [wind[0] * L * t + (st === 'blow' ? Math.sin(t * 7) * 7 : 0), wind[1] * L * t, wind[2] * L * t - (st === 'blow' ? t * t * 40 - Math.sin(t * 7) * 6 : 0)] as V3); }); g.rod(rope, 'line' + i, pts, pts.map(() => 1.15), 0.2); if (ice > 0.3) for (let k = 1; k < n; k++) drip(g, cl, pts[k], 2 + hash(k, i, 23) * 6, 0.9); }
  }
  // ITS SHOT
  if ((o.ball ?? (st === 'blow' ? 'gone' : 'held')) === 'held') balled(g, on(LAD, 9), arm * 0.5 + (st === 'awake' ? 60 : 0), ice, STILL, seed + 2);
  if (st !== 'blow') for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; drip(g, cl, at([-64 + i * 5.1, s * 13.6, 45.6]), (3 + hash(i, 1, 24) * 13) * (st === 'ice' ? 1 : 0.5), 1.5); }
  if (st === 'ice') { const S = glass(g, [], seed + 9, { snow: 1.4 }); for (const [f, y, u, r] of [[-44, 0, 58, 12], [44, 2, 59, 11], [12, 0, 134, 6]] as const) g.ell(S, 'snow' + f, at([f, y, u]), [r, 13, 4.6], 1); for (let i = 0; i < 6; i++) drip(g, cl, on(-46, (i - 3) * 3, (i % 2) * 6 - 3), 6 + hash(i, 1, 25) * 16, 2); }
  return end(g, C, st !== 'ice', { tip: on(LAD), butt: piv });
}
