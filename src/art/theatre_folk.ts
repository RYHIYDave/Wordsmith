// THREE NEW ENEMIES FOR FLOOR 14, THE PHYSICIAN'S THEATRE, as solids of flat pieces under one light from the upper left. Pictures first: nothing of the game shows them.
//   STEADY HAND (small, in crowds): a surgeon's hand kept in a jar of spirit. It hangs from the lid by a brass cuff; under the jar are five steel legs, and each does what one finger does.
//     The first finger's leg ends in a lancet.
//   THE PUPIL (throws): one of those who sat and watched: wine-red doublet, a white ruff as broad as his shoulders, a surgeon's roll of blades laid over his left forearm as a waiter's cloth, three lancets in his right hand.
//   THE DISPENSARY (large): a giant who carries the theatre's medicine cabinet on his back: drawers on both sides of it, shelves of jars behind, more jars lashed on top.
// Places: s forward, l to his left, u up, in dots (a hero is 58 high).
import { D, Folk, X, Y, Z, add, along, at3, bend, clamp, cross, dot, egg, eyeOf, face, foot, grip, headWay, lerp3, mixn, mul, norm, ramp7, rod, sized, sq, sub, turn } from './folk_kit';
import type { Can, Maker, PaintView, V3 } from './folk_kit';
import { ring } from './anew_solid';

// --- stuffs, darkest first ---
const STEEL = ramp7('#14142e', '#282c50', '#444e74', '#6a7a9a', '#98aabe', '#c8d8de', '#f6fcf6');
const BRASS = ramp7('#1e0c1c', '#3e1c22', '#6a3a26', '#9a662e', '#c8963e', '#ecc868', '#fff2b4');
const PEWTER = ramp7('#100e24', '#1e1e3a', '#343854', '#545c78', '#7c889c', '#aebac2', '#e4ecea');
const SPIRIT = ramp7('#0c1220', '#12222c', '#1c3a38', '#305a44', '#568452', '#90b468', '#dcecaa');
const AIR = ramp7('#0e0c22', '#181830', '#262a46', '#3c4462', '#5c6886', '#8c9cb4', '#d2e2ea');
const KEPT = ramp7('#1c3038', '#3a4c48', '#6a705a', '#a29c78', '#d2c49c', '#f0e4c0', '#fffbe6');
const WAX = ramp7('#08060f', '#120e1c', '#201a2c', '#342c40', '#4e4458', '#746878', '#aca0a8');
const SKIN = ramp7('#1c1028', '#38223c', '#604248', '#90685e', '#bd9478', '#dfbe9c', '#f8e6ca');
const LINEN = ramp7('#2a2848', '#484868', '#6e7090', '#989cb4', '#c4c8d2', '#e8ead8', '#fffef0');
const WINE = ramp7('#0e0618', '#1e0a20', '#360e2a', '#541430', '#781e38', '#9e3444', '#cc6a62');
const BLACK = ramp7('#070414', '#0e0a20', '#181430', '#262244', '#3a365c', '#565478', '#8886a4');
const HOSE = ramp7('#0c081c', '#171230', '#262044', '#3a335a', '#544c72', '#766e90', '#a8a2b8');
const SHOE = ramp7('#08040f', '#120a1a', '#1e1426', '#302234', '#483646', '#6a5460', '#9c8888');
const HIDE = ramp7('#1a0c1e', '#341a26', '#583230', '#84543a', '#ae7c4e', '#d2a66c', '#f2d49c');
const DARKHIDE = ramp7('#0c0614', '#1a0e1e', '#2e1a28', '#482c32', '#66443e', '#8c6450', '#ba9270');
const WOOD = ramp7('#0c0616', '#1a0c1e', '#301624', '#4c2428', '#6c382e', '#925638', '#c48c5a');
const TRIM = ramp7('#100818', '#221020', '#3c1e26', '#5e342c', '#845036', '#ae7a4c', '#dcb47c');
const SMOCK = ramp7('#0e1020', '#1c2030', '#303a40', '#4c5a54', '#70806a', '#9aa886', '#ccd4ae');
const PITCH = ramp7('#08040f', '#08040f', '#0c0614', '#100a1a', '#140e22', '#1a122a', '#201830');
const RED = ramp7('#14061a', '#2a0a20', '#4a1026', '#70202e', '#983a36', '#c06c54', '#f0b890');
const DULL = ramp7('#0c0e1e', '#1a1e26', '#30362a', '#525632', '#7e7e44', '#aeac68', '#eae6b0');
const BONE = ramp7('#2a2030', '#4a3c44', '#74645c', '#a2927a', '#cabc9a', '#e8dec0', '#fffae6');

const shine = (ramp: ReturnType<typeof ramp7>, want: (u: number, v: number, p: V3) => number) => ({ ramp, takes: 0, glows: true, paint: (u: number, v: number, t: number, p: V3) => clamp(Math.round(want(u, v, p)), 0, 6) - t });

// ------------------------------------------------------------------------------------------------------------------------------------------------ STEADY HAND
export const HAND_CAN: Can = { w: 130, h: 110, ax: 65, ay: 76 };
/** Each finger and its leg: which way the leg goes (degrees to the left of ahead), how far out its knee and its foot are, how high they are. */
export interface HandPose { body: V3; legs: readonly { way: number; knee: [number, number]; foot: [number, number] }[] }
export const HAND_WAITS: HandPose = {
  body: [0, 0, 9],
  legs: [
    { way: 78, knee: [17.5, 20], foot: [20, 0] },
    { way: 4, knee: [17, 26], foot: [28, 8] },
    { way: -56, knee: [18, 21], foot: [21, 0] },
    { way: -122, knee: [17.5, 20], foot: [20, 0] },
    { way: 146, knee: [18, 21], foot: [21, 0] },
  ],
};
/** THE JAR, and what hangs in it: its foot `c`, which way is up in it, how broad and how high its glass is. Seen through: its near wall is left out. */
function jarMats(b: Folk): void {
  b.mat('brass', { ramp: BRASS, gain: 1.4, lift: 0.04, edge: true, bold: 1.3, least: 1 });
  b.mat('lid', { ramp: PEWTER, gain: 1.4, lift: -0.02, edge: true, whole: 3 });
  b.mat('wax', { ramp: WAX, gain: 1.35, lift: -0.06, edge: true, whole: 3 });
  b.mat('cord', { ramp: BONE, gain: 1.1, lift: 0.1, bold: 1.3, least: 2 });
  b.mat('kept', { ramp: KEPT, gain: 1.1, lift: 0.5, least: 4, takes: 0 });
}
function jarOf(b: Folk, view: PaintView, c: V3, up: V3, R: number, H: number, bare = false): void {
  const M = b.m, eye = sq(eyeOf(view), up), side = cross(up, eye), ax = sq(X, up), ay = cross(up, ax), n0 = `jar${b.stuffs.length}`;
  // (the spirit, seen through to the jar's far wall: dark where the glass bends away, brightest low on the side away from the light)
  const sx = (p: V3): number => dot(sub(p, c), side) / R, shade = (r: typeof SPIRIT, w: (x: number, h: number) => number) => b.stuff(shine(r, (_u, _v, p) => w(sx(p), dot(sub(p, c), up) / H)));
  const spirit = shade(SPIRIT, (x, h) => (Math.abs(x) > 0.88 ? 1 : x > 0.52 && h < 0.62 ? 4 : x > 0.3 || h < 0.16 ? 3 : 2)), air = shade(AIR, (x) => (Math.abs(x) > 0.8 ? 1 : 2)), top = shade(SPIRIT, () => 5), glint = shade(AIR, () => 6), pale = shade(SPIRIT, () => 6);
  const P = (r: number, a: number, u: number): V3 => at3(c, ax, Math.cos(a * D) * r, ay, Math.sin(a * D) * r, up, u), hoop = (u: number, r: number): V3[] => Array.from({ length: 18 }, (_, j) => P(r, j * 20, u));
  const N = 24, FULL = H * 0.86, prof: [number, number][] = [[1.6, R - 1.2], [3, R], [FULL, R], [FULL + 0.01, R], [H, R], [H + 1.4, R - 0.6]];
  for (let i = 0; i + 1 < prof.length; i++) for (let j = 0; j < N; j++) {
    const a0 = (j / N) * 360, a1 = ((j + 1) / N) * 360, nn = norm(sub(c, P(1, (a0 + a1) / 2, 0)));
    if (dot(nn, eye) < -0.02) continue;
    const [u0, r0] = prof[i], [u1, r1] = prof[i + 1], A = P(r0, a0, u0), B = P(r1, a0, u1), C = P(r1, a1, u1), E = P(r0, a1, u0), mt = i < 2 ? spirit : air;
    b.tri(`${n0}glass`, mt, A, B, C, 0, mt, undefined, nn); b.tri(`${n0}glass`, mt, A, C, E, 0, mt, undefined, nn);
  }
  b.loft(`${n0}glass`, spirit, [hoop(1.6, R - 1), hoop(1.6, 0.1)], { back: spirit });
  b.loft(`${n0}top`, top, [hoop(FULL, R - 0.2), hoop(FULL, R * 0.82)], { back: top });
  // (the light on the glass: one long line down its lit side, a short one beside it, one low on the other)
  const line = (x: number, u0: number, u1: number, w: number, m: number): void => {
    const at = (dx: number, u: number): V3 => { const y = x + dx, g = Math.sqrt(Math.max(0, 1 - y * y)); return at3(c, side, y * (R + 0.4), eye, g * (R + 0.4), up, u); };
    b.loft(`${n0}shine`, m, [[at(-w, u0), at(w, u0)], [at(-w, u1), at(w, u1)]], { open: true, back: m });
  };
  line(-0.72, H * 0.2, H - 1, 0.9 / R, glint); line(0.8, H * 0.18, H * 0.46, 0.7 / R, pale);
  if (!bare) line(-0.48, H - 9, H - 2, 0.6 / R, glint);
  // (its cover: a waxed black cloth drawn over the mouth and tied; its skirt stands out below the cord)
  const cloth = (u: number, r: number, f: number): V3[] => Array.from({ length: 20 }, (_, j) => P(r * (1 + (j % 2 ? f : -f)), j * 18, u + (j % 2 ? -f * 9 : f * 5)));
  b.loft(`${n0}cap`, M.wax, [cloth(H - 1.2, R + 1.3, 0.06), cloth(H + 1.4, R - 0.4, 0.02)], { back: M.wax, dk: (_i, j) => (j % 2 ? 0.07 : -0.09) });
  b.loft(`${n0}tie`, M.cord, [hoop(H + 1.1, R - 0.5), hoop(H + 1.2, R + 0.6), hoop(H + 2.2, R + 0.7), hoop(H + 2.3, R + 0.2)], { dk: (_i, j) => (j % 2 ? -0.08 : 0.04) });
  b.loft(`${n0}cap`, M.wax, [hoop(H + 1.9, R + 0.5), hoop(H + 3.4, R - 0.1), hoop(H + 4.8, R * 0.76), hoop(H + 5.3, R * 0.4), hoop(H + 5.4, 0.4)], { cap: [false, true], dk: (i, j) => [-0.04, 0.06, 0.0, 0.0][i] + (j % 3 ? 0 : 0.06) });
  // --- A HAND: hung by a brass cuff, its fingers down and spread. It hangs free, and turns: its broad side is toward whoever looks at it ---
  const K = (R / 12) * 0.96, top0 = H - 3.4 * K, hl = side, hf = eye, q = (u: number, l = 0, f = 0): V3 => at3(c, up, top0 - u * K, hl, l * K, hf, (f + 4) * K);
  b.loft(`${n0}cuff`, M.brass, [egg(q(-1), hf, hl, 2.8 * K, 3.6 * K, 8), egg(q(5.8), hf, hl, 2.8 * K, 3.6 * K, 8)], { cap: [true, true] });
  const palm = (u: number, w: number, t: number, l = 0): V3[] => egg(q(u, l), hf, hl, t * K, w * K, 10, 2.6);
  b.loft(`${n0}palm`, M.kept, [palm(5, 2.4, 2.1), palm(8.8, 2.4, 2.1), palm(11, 4.4, 2.3, 0.2), palm(15, 5.5, 2.3, 0.1), palm(16.6, 5.3, 2.0)], { cap: [true, true], dk: (n) => (n === 0 ? -0.16 : 0) });
  // (each finger: where on the palm it begins, how far out its tip goes, how long it is, how far it is bent toward the glass, how thick)
  const FING: readonly (readonly [number, number, number, number, number])[] = bare ? [[4.2, 3.4, 9, 1.4, 1.9], [0, 0, 10.6, 2, 1.9], [-4.2, -3.4, 8.6, 1.4, 1.8]] : [[4.5, 2.8, 10, 1.4, 1.35], [1.6, 1.1, 12.2, 2.2, 1.45], [-1.5, -1.1, 11.6, 1.6, 1.45], [-4.5, -3.6, 9, 1.2, 1.3]];
  for (const [i, [l, out, long, fwd, r]] of FING.entries()) rod(b, `${n0}finger${i}`, M.kept, [[q(15.4, l), (r + 0.1) * K], [q(16 + long * 0.5, l + out * 0.6, fwd), r * K], [q(16 + long, l + out, fwd * 0.5), r * 0.62 * K]], 6, hf, 0, (n) => (n ? 0 : -0.14));
  rod(b, `${n0}thumb`, M.kept, [[q(10.6, 2.6), 1.8 * K], [q(13, 7.4, 0.8), 1.6 * K], [q(17.4, 9.8, 1.4), 1.0 * K]], 6, hf);
}
export const steadyHand = (q: HandPose): Maker => (view: PaintView): Folk => {
  const b = new Folk(), M = b.m, c = q.body, R = 11, H = 33;
  jarMats(b);
  b.mat('steel', { ramp: STEEL, gain: 1.5, lift: 0.02, bold: 1.7, least: 1 });
  b.mat('edge', { ramp: STEEL, gain: 0.6, lift: 0.5, bold: 1.8, least: 4, takes: 0 });
  jarOf(b, view, c, Z, R, H);
  const hoop = (u: number, r: number): V3[] => ring(at3(c, Z, u), mul(X, r), mul(Y, r), 18);
  b.loft('hoop', M.lid, [hoop(-2.4, R - 1), hoop(-2, R + 1.3), hoop(1.8, R + 1.3), hoop(2.3, R - 0.4)], { cap: [true, false], dk: (i) => [-0.1, 0, 0.16][i] });
  // --- THE FIVE LEGS: two bars to the knee, a brass pin through it, one to the floor ---
  for (const [i, g] of q.legs.entries()) {
    const d: V3 = [Math.cos(g.way * D), Math.sin(g.way * D), 0], n = cross(Z, d), at = (r: number, u: number): V3 => [c[0] + d[0] * r, c[1] + d[1] * r, u], hip = at(R, c[2] - 0.4), kn = at(g.knee[0], g.knee[1]), ft = at(g.foot[0], g.foot[1]);
    for (const s of [1, -1]) rod(b, `thigh${i}`, M.steel, [[at3(hip, n, s * 1.7), 0.8], [at3(kn, n, s * 1.2), 0.75]], 4, n, 45, () => (s > 0 ? 0.04 : -0.06));
    b.ball(`pin${i}`, M.brass, hip, mul(d, 1.7), mul(n, 2.6), mul(Z, 1.7), 4, 6);
    b.ball(`pin${i}`, M.brass, kn, mul(d, 1.8), mul(n, 2.2), mul(Z, 1.8), 4, 6, 0.06);
    if (i !== 1) { rod(b, `shin${i}`, M.steel, [[kn, 1.2], [lerp3(kn, ft, 0.55), 1.0], [ft, 0.5]], 5, n); continue; }
    // (the lancet: a short shank, then a leaf of steel with a bright edge)
    const t = norm(sub(ft, kn)), up = cross(t, n), blade = (k: number, w: number, th: number): V3[] => { const p = lerp3(kn, ft, k); return [at3(p, up, w), at3(p, n, th), at3(p, up, -w), at3(p, n, -th)]; };
    rod(b, 'shank', M.steel, [[kn, 1.3], [lerp3(kn, ft, 0.34), 1.2]], 6, n);
    b.loft('lancet', M.edge, [blade(0.3, 1.5, 0.9), blade(0.46, 3.0, 0.9), blade(0.7, 2.6, 0.8), blade(1, 0.2, 0.1)], { cap: [true, true], dk: (_i, j) => [0.2, 0.2, -0.24, -0.24][j] });
  }
  return b;
};

// ------------------------------------------------------------------------------------------------------------------------------------------------ THE PUPIL
export const PUPIL_CAN: Can = { w: 130, h: 120, ax: 62, ay: 92 };
export interface PupilPose {
  pelvis: V3; waist: V3; chest: V3; neck: V3; head: V3; yaw: number; pitch: number;
  hipL: V3; kneeL: V3; ankL: V3; hipR: V3; kneeR: V3; ankR: V3; toeL: number; toeR: number;
  shL: V3; handL: V3; shR: V3; handR: V3; poleL: V3; poleR: V3; fan: V3;
}
export const PUPIL_WAITS: PupilPose = {
  pelvis: [-1, 0, 36], waist: [-1, 0, 41], chest: [1.5, 0, 52], neck: [3.4, 0, 58.5], head: [6.4, 0, 66], yaw: -4, pitch: 12,
  hipL: [0, 3.4, 35], kneeL: [5.5, 5.2, 19.5], ankL: [5, 6.2, 3], hipR: [-1.5, -3.4, 35], kneeR: [-2.5, -5.8, 19.5], ankR: [-8, -7, 3], toeL: 12, toeR: -24,
  shL: [1, 8.6, 54.5], handL: [13.5, 3, 42], shR: [0, -8.6, 54.5], handR: [3, -18, 34], poleL: [-0.5, 1, -0.4], poleR: [-1, -0.5, 0], fan: norm([0.66, -0.34, -0.68]),
};
export const pupil = (q: PupilPose): Maker => (): Folk => {
  const b = new Folk(), M = b.m;
  b.mat('wine', { ramp: BLACK, gain: 1.4, lift: 0.02, edge: true, whole: 4 });
  b.mat('slash', { ramp: WINE, gain: 1.0, lift: 0.2, whole: 2, least: 3 });
  b.mat('black', { ramp: WINE, gain: 1.35, lift: 0.0, edge: true, whole: 5 });
  b.mat('lining', { ramp: WINE, gain: 0.9, lift: -0.26, whole: 4 });
  b.mat('hose', { ramp: WINE, gain: 1.35, lift: 0.0, whole: 3 });
  b.mat('shoe', { ramp: SHOE, gain: 1.2, lift: 0.0, edge: true });
  b.mat('ruff', { ramp: LINEN, gain: 1.5, lift: 0.14, least: 1 });
  b.mat('ruffin', { ramp: LINEN, gain: 0.9, lift: 0.02, least: 2 });
  b.mat('skin', { ramp: SKIN, gain: 1.35, lift: 0.1, whole: 2, least: 2 });
  b.mat('nose', { ramp: SKIN, gain: 1.2, lift: 0.2, whole: 1, least: 2 });
  b.mat('dark', { ramp: PITCH, takes: 0 });
  b.mat('beard', { ramp: SHOE, gain: 1.1, lift: -0.02 });
  b.mat('hide', { ramp: HIDE, gain: 1.35, lift: 0.0, edge: true, whole: 3 });
  b.mat('loop', { ramp: DARKHIDE, gain: 1.1, lift: 0.0 });
  b.mat('steel', { ramp: STEEL, gain: 1.0, lift: 0.2, bold: 1.4, least: 3, takes: 0 });
  b.mat('haft', { ramp: WAX, gain: 1.2, lift: 0.04, bold: 1.5 });
  b.mat('brass', { ramp: BRASS, gain: 1.3, lift: 0.1, least: 2, bold: 1.3 });
  // --- legs: full breeches to the knee, tight hose, shoes with a strap ---
  for (const S of ['L', 'R'] as const) {
    const hip = S === 'L' ? q.hipL : q.hipR, kn = S === 'L' ? q.kneeL : q.kneeR, an = S === 'L' ? q.ankL : q.ankR, yaw = S === 'L' ? q.toeL : q.toeR, F = turn(X, Z, yaw);
    rod(b, `hose${S}`, M.hose, [[lerp3(hip, kn, 0.7), 3.2], [kn, 3.1], [lerp3(kn, an, 0.35), 3.3, 3.1], [lerp3(kn, an, 0.8), 2.0], [an, 2.0]], 7, F, 20);
    b.loft(`breech${S}`, M.wine, along([{ p: hip, x: 5, y: 4.8 }, { p: lerp3(hip, kn, 0.34), x: 6.4, y: 6 }, { p: lerp3(hip, kn, 0.72), x: 6, y: 5.6 }, { p: lerp3(hip, kn, 0.96), x: 3.8, y: 3.7 }, { p: lerp3(hip, kn, 1.06), x: 3.7, y: 3.6 }], F, 8, 20), { cap: [true, true], dk: (i, j) => (j % 2 ? -0.07 : 0.04) + (i === 3 ? 0.08 : 0) });
    foot(b, `shoe${S}`, M.shoe, an, yaw, 7, 2.8, 2.5, 3.8);
  }
  // --- trunk: a close doublet, slashed down the breast; its skirt of few flaps; a short black cape behind ---
  const e25 = (c: V3, w: number, t: number): V3[] => egg(c, X, Y, t, w, 12, 2.4, 0.5);
  b.loft('doublet', M.wine, [e25(at3(q.pelvis, Z, -1), 7.4, 5.6), e25(q.waist, 6.6, 5), e25(lerp3(q.waist, q.chest, 0.55), 8, 6), e25(q.chest, 9.2, 6.4), e25(at3(q.chest, Z, 4), 8, 5.4), e25(at3(q.neck, Z, 0), 3.6, 3.6)], { cap: [true, true] });
  b.loft('belt', M.loop, [e25(at3(q.waist, Z, -1.3), 7.6, 5.8), e25(at3(q.waist, Z, 0.9), 7.4, 5.7)], {});
  for (let j = 0; j < 8; j++) { const g = ((j + 0.5) / 8) * 360, g1 = (a: number, r: number, u: number): V3 => at3(at3(q.waist, Z, u), X, Math.cos(a * D) * r * 0.8, Y, Math.sin(a * D) * r); b.loft(`flap${j}`, M.wine, [[g1(g - 21, 7.4, -0.8), g1(g + 21, 7.4, -0.8)], [g1(g - 21, 10, -7), g1(g + 21, 10, -7)]], { open: true, back: M.lining, dk: () => (j % 2 ? -0.05 : 0.05) }); }
  for (const s of [-1, 0, 1]) b.loft(`slash${s}`, M.slash, [[0.05, 5.5], [0.5, 6.9], [0.95, 6.8]].map(([k, f]) => { const p = lerp3(q.waist, q.chest, k); return [at3(p, X, f + 0.2 - Math.abs(s) * 0.7, Y, s * 3.4 * (0.7 + k * 0.4) - 0.55), at3(p, X, f + 0.3 - Math.abs(s) * 0.7, Y, s * 3.4 * (0.7 + k * 0.4) + 0.55)]; }), { open: true, back: M.slash });
  const cape = (k: number): V3[] => Array.from({ length: 9 }, (_, j) => { const g = mixn(96, 264, j / 8) * D, r = mixn(1, 1.5, k), f = 1 + (j % 2 ? 0.06 : -0.03) * k; return at3(at3(q.chest, Z, mixn(5.5, -22, k), X, -1 - 3.4 * k), X, Math.cos(g) * 7.4 * r * f, Y, Math.sin(g) * 10.4 * r * f); });
  b.loft('cape', M.black, [cape(0), cape(0.3), cape(0.65), cape(1)], { open: true, back: M.lining, dk: (i, j) => (j % 2 ? -0.06 : 0.05) + (i === 0 ? 0.08 : 0) });
  // --- arms: sleeves full above, tight below, a white cuff ---
  for (const S of ['L', 'R'] as const) {
    const sh = S === 'L' ? q.shL : q.shR, ha = S === 'L' ? q.handL : q.handR, el = bend(sh, ha, 13.5, 13.5, S === 'L' ? q.poleL : q.poleR), ref = norm(sub(el, lerp3(sh, ha, 0.5)));
    b.loft(`sleeve${S}`, M.wine, along([{ p: at3(sh, Z, 1), x: 3.4, y: 3.4 }, { p: lerp3(sh, el, 0.25), x: 4.8, y: 4.6 }, { p: lerp3(sh, el, 0.7), x: 4.6, y: 4.4 }, { p: el, x: 3.2, y: 3.1 }, { p: lerp3(el, ha, 0.35), x: 2.9, y: 2.8 }, { p: lerp3(el, ha, 0.78), x: 2.2, y: 2.2 }], ref, 8, 20), { cap: [true, true], dk: (i, j) => (i < 2 && j % 2 ? -0.07 : 0.02) });
    const f = norm(sub(ha, el)); b.loft(`cuff${S}`, M.ruff, along([{ p: at3(ha, f, -4.6), x: 2.3, y: 2.3 }, { p: at3(ha, f, -3.9), x: 3.5, y: 3.5 }, { p: at3(ha, f, -2.2), x: 3.3, y: 3.3 }, { p: at3(ha, f, -1.8), x: 2, y: 2 }], ref, 8), { cap: [true, true], dk: (_i, j) => (j % 2 ? -0.06 : 0.04) });
  }
  // --- THE RUFF: a millstone of starched linen, folded in eights all round ---
  {
    const c = add(q.neck, [0.8, 0, 0.6]), t = norm([0.2, 0, 1]), fx = sq(X, t), fy = cross(t, fx), K = 26, R = (r0: number, r1: number, h: number): V3[] => Array.from({ length: K }, (_, j) => { const g = (j / K) * 2 * Math.PI, r = j % 2 ? r0 : r1; return at3(c, fx, Math.cos(g) * r, fy, Math.sin(g) * r * 1.06, t, h + (j % 2 ? 0.5 : -0.1)); });
    b.loft('ruff', M.ruff, [R(3.2, 3.2, -1.8), R(11.2, 11.9, -1.6), R(11.9, 12.8, 0), R(11.2, 11.9, 1.7), R(3.6, 3.6, 2.0)], { cap: [true, true], dk: (i, j) => (j % 2 ? -0.13 : 0.05) + [-0.16, -0.16, 0.0, 0.08][i] });
  }
  // --- his head: bare, gaunt, pale ---
  {
    const h = headWay(q.head, q.yaw, q.pitch, 0, 1.08);
    face(b, h, { skin: M.skin, nose: M.nose, dark: M.dark }, { gaunt: 1, nose: 0.7, ears: true });
  }
  // --- THE ROLL OF BLADES over his left forearm: a leather cloth, five tools in its loops, points down ---
  {
    const el = bend(q.shL, q.handL, 13.5, 13.5, q.poleL), a = lerp3(el, q.handL, 0.14), z = lerp3(el, q.handL, 0.8), w = norm(sub(z, a)), o = sq(add(X, mul(Y, 0.9)), w), up = Z, rowP = (k: number, d: number, u: number): V3 => at3(lerp3(a, z, k), o, d, up, u);
    const row = (d: number, u: number): V3[] => Array.from({ length: 6 }, (_, j) => rowP(j / 5, d + (j % 2 ? 0.35 : 0), u));
    b.loft('roll', M.hide, [row(-3.6, -8), row(-3.4, 0.6), row(-1.4, 3.1), row(1.4, 3.1), row(3.5, 0.6), row(3.9, -6), row(4.1, -19)], { open: true, back: M.hide, dk: (i) => [-0.1, 0, 0.14, 0.14, 0.02, -0.02][i] });
    b.loft('loops', M.loop, [row(4.5, -2.2), row(4.7, -4)], { open: true, back: M.loop }); b.loft('loops2', M.loop, [row(4.6, -8.6), row(4.6, -10)], { open: true, back: M.loop });
    const TOOLS: readonly [number, number, number][] = [[0.14, 16, 1.0], [0.5, 17, 1.5], [0.86, 14.5, 0.9]];
    for (const [i, [k, L, wd]] of TOOLS.entries()) {
      const S = (u: number, x: number): V3[] => [at3(rowP(k, 4.9, u), w, -x), at3(rowP(k, 5.5, u), w, 0), at3(rowP(k, 4.9, u), w, x)];
      b.loft(`tool${i}`, M.haft, [S(1.2, 0.5), S(0.6, 0.9), S(-4, 0.8)], { cap: [true, true] });
      b.loft(`tool${i}`, M.steel, [S(-4, 0.9), S(-4 - (L - 4) * 0.45, wd), S(-4 - (L - 4) * 0.8, wd * 0.9), S(-L, 0.15)], { cap: [true, true], dk: (_i, j) => (j ? -0.2 : 0.1) });
    }
    b.loft('handL', M.skin, along([{ p: at3(q.handL, w, -2), x: 1.7, y: 2.2 }, { p: at3(q.handL, w, 0.6), x: 1.9, y: 2.7 }, { p: at3(q.handL, w, 3.4, Z, -0.6), x: 1.4, y: 2.5 }, { p: at3(q.handL, w, 5.6, Z, -2), x: 0.9, y: 1.9 }], Z, 7), { cap: [true, true], dk: (_i, j) => (j % 2 ? -0.06 : 0.03) });
  }
  // --- THREE LANCETS between the fingers of his right hand, spread ---
  {
    const el = bend(q.shR, q.handR, 13.5, 13.5, q.poleR), f = norm(sub(q.handR, el)), n = norm(cross(q.fan, f)), spread = sq(cross(n, q.fan), q.fan);
    grip(b, 'handR', M.skin, q.handR, norm(cross(q.fan, spread)), sub(el, q.handR), 0.9, 0.92);
    for (const g of [-1, 0, 1]) {
      const d = norm(add(mul(q.fan, Math.cos(g * 24 * D)), mul(spread, Math.sin(g * 24 * D)))), e = sq(spread, d), h = cross(d, e), p0 = at3(q.handR, d, 0.5), sec = (r: number, w: number, t: number): V3[] => [at3(p0, d, r, e, w), at3(p0, d, r, h, t), at3(p0, d, r, e, -w), at3(p0, d, r, h, -t)];
      b.loft(`held${g}`, M.haft, [sec(-2, 0.7, 0.7), sec(7, 0.75, 0.7)], { cap: [true, true] });
      b.loft(`held${g}`, M.steel, [sec(7, 0.8, 0.5), sec(9, 1.25, 0.5), sec(13, 1.1, 0.4), sec(18, 0.15, 0.1)], { cap: [true, true], dk: (_i, j) => (j < 2 ? 0.14 : -0.2) });
    }
  }
  return b;
};

// ------------------------------------------------------------------------------------------------------------------------------------------------ THE DISPENSARY
export const DISP_CAN: Can = { w: 300, h: 220, ax: 130, ay: 172 };
export interface DispPose {
  pelvis: V3; waist: V3; ribs: V3; chest: V3; yoke: V3; neck: V3; head: V3; yaw: number; pitch: number;
  hipL: V3; kneeL: V3; ankL: V3; hipR: V3; kneeR: V3; ankR: V3; toeL: number; toeR: number;
  shL: V3; handL: V3; poleL: V3; shR: V3; handR: V3; poleR: V3;
  /** The cabinet: the middle of its foot, which way is up in it, how far each side's drawers stand out (left from the top, right from the top). */
  box: V3; up: V3; outL: readonly number[]; outR: readonly number[];
}
export const DISP_WAITS: DispPose = {
  pelvis: [-5, 0, 37], waist: [-3, 0, 46], ribs: [1.5, 0, 57], chest: [7, 0, 67], yoke: [11, 0, 74], neck: [16, 0, 78], head: [23, 0, 81], yaw: 6, pitch: 6,
  hipL: [-5, 8, 36], kneeL: [3, 14, 20], ankL: [-3, 16, 4], hipR: [-5, -8, 36], kneeR: [6, -13, 20], ankR: [4, -17, 4], toeL: 18, toeR: -14,
  shL: [8, 22, 71], handL: [20, 15, 58], poleL: [-0.3, 1, -0.7], shR: [8, -22, 71], handR: [17, -33, 34], poleR: [-1, -0.6, 0],
  box: [-27, 0, 36], up: norm([0.27, 0, 0.96]), outL: [0, 7, 0, 2.5], outR: [3, 0, 6, 0],
};
export const dispensary = (q: DispPose): Maker => (view: PaintView): Folk => {
  const b = new Folk(), M = b.m;
  jarMats(b);
  b.mat('wood', { ramp: WOOD, gain: 1.35, lift: -0.02, edge: true, whole: 5 });
  b.mat('drawer', { ramp: WOOD, gain: 1.2, lift: 0.1, edge: true, whole: 3 });
  b.mat('trim', { ramp: TRIM, gain: 1.4, lift: 0.04, edge: true, whole: 3 });
  b.mat('hollow', { ramp: PITCH, takes: 0 });
  b.mat('knob', { ramp: BRASS, gain: 1.2, lift: 0.2, least: 3, bold: 1.4, takes: 0 });
  b.mat('smock', { ramp: SMOCK, gain: 1.4, lift: -0.06, edge: true, whole: 6 });
  b.mat('skin', { ramp: SKIN, gain: 1.55, lift: 0.0, edge: true, whole: 6, least: 1 });
  b.mat('face', { ramp: SKIN, gain: 1.4, lift: 0.06, whole: 2, least: 1 });
  b.mat('nose', { ramp: SKIN, gain: 1.2, lift: 0.16, least: 2 });
  b.mat('dark', { ramp: PITCH, takes: 0 });
  b.mat('hide', { ramp: HIDE, gain: 1.35, lift: -0.04, edge: true, whole: 3 });
  b.mat('strap', { ramp: DARKHIDE, gain: 1.25, lift: 0.0, edge: true, whole: 3 });
  b.mat('trouser', { ramp: HOSE, gain: 1.35, lift: -0.02, whole: 4 });
  b.mat('wrap', { ramp: BONE, gain: 1.35, lift: -0.1, edge: true, whole: 3 });
  b.mat('shoe', { ramp: SHOE, gain: 1.25, lift: 0.0, edge: true, whole: 3 });
  b.mat('rope', { ramp: HIDE, gain: 1.1, lift: 0.14, bold: 1.4, least: 2 });
  const JAR = { amber: SPIRIT, green: DULL, red: RED, bone: BONE } as const;
  for (const [k, r] of Object.entries(JAR)) b.mat(k, { ramp: r, gain: 1.15, lift: k === 'bone' ? 0 : 0.08, gloss: 0.965, shine: 2, least: 1 });
  b.mat('cork', { ramp: HIDE, gain: 1.1, lift: 0.1 });

  // --- his legs: bent under the load ---
  for (const S of ['L', 'R'] as const) {
    const hip = S === 'L' ? q.hipL : q.hipR, kn = S === 'L' ? q.kneeL : q.kneeR, an = S === 'L' ? q.ankL : q.ankR, yaw = S === 'L' ? q.toeL : q.toeR, F = turn(X, Z, yaw);
    rod(b, `leg${S}`, M.trouser, [[hip, 9.4, 9], [lerp3(hip, kn, 0.6), 9, 8.6], [kn, 7.6, 7.4], [lerp3(kn, an, 0.4), 7, 6.6], [lerp3(kn, an, 0.7), 5.4]], 9, F, 20, (i, j) => [0.03, -0.04, 0.05, -0.04, 0.03, -0.02, 0.04, -0.05, 0][j] + (i === 2 ? 0.05 : 0));
    b.loft(`bind${S}`, M.wrap, along([0.34, 0.48, 0.5, 0.64, 0.66, 0.82, 0.84, 1.0].map((k, i) => ({ p: lerp3(kn, an, k), x: 6.9 - k * 1.5 + (i % 2) * 0.5, y: 6.7 - k * 1.5 + (i % 2) * 0.5 })), F, 9, 20), { cap: [true, true], dk: (i) => (i % 2 ? -0.16 : 0.04) });
    foot(b, `foot${S}`, M.shoe, an, yaw, 14, 6, 6.2, 8.4);
  }
  // --- his trunk in a sleeveless smock, tied with a rope; its skirt to the knee ---
  const ov = (c: V3, w: number, t: number, e = 2.5, n = 16): V3[] => egg(c, norm([0.9, 0, -0.35]), Y, t, w, n, e, 0.5), flat = (c: V3, w: number, t: number, n = 16): V3[] => egg(c, X, Y, t, w, n, 2.3, 0.5);
  b.loft('smock', M.smock, [flat(at3(q.pelvis, Z, -1), 15, 12), flat(q.waist, 15.4, 12.4), ov(q.ribs, 19, 14), ov(q.chest, 21.5, 14), ov(q.yoke, 19, 11.5), ov(lerp3(q.yoke, q.neck, 0.7), 9.5, 8.6)], { cap: [true, true], dk: (i, j) => (i < 2 ? [0.05, -0.05, 0.02, -0.04][j % 4] : 0) });
  const skirt = (u: number, w: number, t: number, f: number): V3[] => Array.from({ length: 20 }, (_, j) => { const g = ((j + 0.5) / 20) * 2 * Math.PI, k = 1 + f * (j % 2 ? 1 : -1); return at3(at3(q.pelvis, Z, u, X, 1), X, Math.cos(g) * t * k, Y, Math.sin(g) * w * k, Z, u < -8 ? [0, 1.4, -0.6, 0.8, -1.2][j % 5] : 0); });
  b.loft('skirt', M.smock, [skirt(8, 15.2, 12.2, 0), skirt(0, 17, 13.4, 0.02), skirt(-8, 18.6, 14.8, 0.04), skirt(-17, 20, 16, 0.06)], { back: M.hollow, dk: (i, j) => (j % 2 ? 0.05 : -0.07) * (0.5 + i * 0.4) });
  b.loft('cord', M.rope, [skirt(5.4, 16.2, 13.2, 0), skirt(6.4, 16.9, 13.9, 0), skirt(7.6, 16.9, 13.9, 0), skirt(8.4, 16, 13, 0)], { dk: (_i, j) => (j % 2 ? -0.1 : 0.06) });
  // --- his arms, bare, long ---
  for (const S of ['L', 'R'] as const) {
    const sg = S === 'L' ? 1 : -1, sh = S === 'L' ? q.shL : q.shR, ha = S === 'L' ? q.handL : q.handR, el = bend(sh, ha, 21, 22, S === 'L' ? q.poleL : q.poleR), ud = norm(sub(el, sh)), fd = norm(sub(ha, el)), ref = norm(sub(el, lerp3(sh, ha, 0.5)));
    b.loft(`delt${S}`, M.skin, along([{ p: at3(sh, ud, -6), x: 3, y: 4 }, { p: at3(sh, ud, -2), x: 7.6, y: 8.4 }, { p: at3(sh, ud, 3.6), x: 8.6, y: 9 }, { p: at3(sh, ud, 10), x: 6.4, y: 6.8 }], sq(mul(Y, sg), ud), 9, 10), { cap: [true, true], dk: () => 0.03 });
    b.loft(`upper${S}`, M.skin, along([{ p: at3(sh, ud, 3), x: 6.2, y: 6.2 }, { p: lerp3(sh, el, 0.6), x: 6.6, y: 6.2 }, { p: el, x: 5, y: 5 }], ref, 8, 20), { cap: [true, true] });
    b.ball(`upper${S}`, M.skin, at3(el, ref, 0.6), mul(sq(Z, ref), 5), mul(cross(ref, sq(Z, ref)), 5), mul(ref, 4.8), 5, 8);
    b.loft(`fore${S}`, M.skin, along([{ p: el, x: 5, y: 5 }, { p: lerp3(el, ha, 0.28), x: 7.4, y: 6.8 }, { p: lerp3(el, ha, 0.62), x: 6, y: 5.6 }, { p: lerp3(el, ha, 0.9), x: 4.4, y: 4.2 }], ref, 8, 20), { cap: [true, true] });
    b.loft(`band${S}`, M.strap, along([{ p: lerp3(el, ha, 0.56), x: 6.8, y: 6.4 }, { p: lerp3(el, ha, 0.86), x: 5.2, y: 5 }], ref, 8, 20), { cap: [true, true] });
    grip(b, `hand${S}`, M.face, ha, S === 'L' ? norm([-0.3, 0.1, 1]) : norm([1, 0.1, -0.1]), sub(el, ha), S === 'L' ? 1.6 : 0.5, 1.95);
    void fd;
  }
  // --- his head: small, shaven, low before the load ---
  {
    rod(b, 'nape', M.skin, [[at3(q.neck, X, -6, Z, -3), 9, 8], [q.neck, 7.4, 7.4], [lerp3(q.neck, q.head, 0.7), 5.6]], 9, Z);
    face(b, headWay(q.head, q.yaw, q.pitch, 0, 1.5), { skin: M.face, nose: M.nose, dark: M.dark }, { nose: 1.1 });
  }

  // --- THE CABINET ---
  const U = q.up, F = sq(X, U), B = q.box, dp = 10.5, wd = 21, HH = 62, P = (f: number, l: number, u: number): V3 => at3(B, F, f, Y, l, U, u);
  const slab = (nm: string, m: number, f0: number, f1: number, l0: number, l1: number, u0: number, u1: number, dk = 0): void => b.block(nm, m, P((f0 + f1) / 2, (l0 + l1) / 2, (u0 + u1) / 2), mul(F, (f1 - f0) / 2), mul(Y, (l1 - l0) / 2), mul(U, (u1 - u0) / 2), dk);
  const MID = 29;
  slab('carcass', M.wood, -dp + 1, dp, -wd + 1, wd - 1, 2, MID, -0.02);
  slab('back', M.wood, dp - 2.5, dp, -wd + 1, wd - 1, MID, HH - 2);
  for (const s of [1, -1]) slab(`flank${s}`, M.wood, -dp + 1, dp, s > 0 ? wd - 3 : -wd + 1, s > 0 ? wd - 1 : -wd + 3, MID, HH - 2);
  slab('inside', M.hollow, dp - 3, dp - 2.4, -wd + 3, wd - 3, MID, HH - 2);
  slab('foot', M.trim, -dp - 1.2, dp + 0.6, -wd - 0.8, wd + 0.8, -0.6, 3);
  slab('mid', M.trim, -dp - 0.6, dp + 0.4, -wd - 0.3, wd + 0.3, MID, MID + 2.2);
  slab('shelf', M.trim, -dp + 1, dp - 2.5, -wd + 3, wd - 3, MID + 15, MID + 16.4, 0.05);
  slab('cornice', M.trim, -dp - 1.6, dp + 1, -wd - 1.4, wd + 1.4, HH - 2.6, HH + 0.4); slab('cornice2', M.trim, -dp - 2.6, dp + 1.8, -wd - 2.6, wd + 2.6, HH + 0.4, HH + 2.6, 0.06);
  for (const s of [1, -1]) for (const f of [-dp + 0.4, dp - 1.4]) slab(`post${s}${f > 0}`, M.trim, f - 0.6, f + 1.6, s * (wd - 0.8) - 1.2, s * (wd - 0.8) + 1.2, 2, HH - 2, 0.02);
  // (behind: three rows of four drawers; above them two shelves of jars)
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) {
    const l0 = mixn(-wd + 2.6, wd - 2.6, k / 4) + 0.5, l1 = mixn(-wd + 2.6, wd - 2.6, (k + 1) / 4) - 0.5, u0 = 4 + r * 8.3, out = [[0, 0, 4, 0], [0, 0, 0, 0], [0, 6, 0, 0]][r][k];
    if (out) slab(`dr${r}${k}in`, M.hollow, -dp - out + 1, -dp + 1, l0 + 0.8, l1 - 0.8, u0 + 6.4, u0 + 7.0);
    slab(`dr${r}${k}`, M.drawer, -dp - 0.4 - out, -dp + 1, l0, l1, u0, u0 + 7.0, out ? 0.06 : ((r + k) % 2) * -0.05);
    b.ball(`kn${r}${k}`, M.knob, P(-dp - 1.2 - out, (l0 + l1) / 2, u0 + 3.6), mul(F, 1.1), mul(Y, 1.25), mul(U, 1.25), 4, 6);
  }
  const jar = (nm: string, m: number, c: V3, r: number, h: number, neck: number, up = U, cork = M.cork): void => {
    const fx = sq(X, up), fy = cross(up, fx), R = (u: number, k: number): V3[] => ring(at3(c, up, u), mul(fx, k), mul(fy, k), 9);
    b.loft(nm, m, [R(0, r * 0.9), R(h * 0.08, r), R(h * 0.66, r), R(h * 0.84, r * neck), R(h, r * neck)], { cap: [true, true] });
    b.loft(`${nm}c`, cork, [R(h, r * neck * 0.8), R(h + 1, r * neck * 1.25), R(h + 2.2, r * neck * 1.2)], { cap: [true, true], dk: () => 0.05 });
  };
  const ROWS: readonly (readonly [string, number, number, number, number])[][] = [
    [['amber', -14, 3.4, 9, 0.5], ['bone', -6.4, 3, 7.4, 0.8], ['green', 0.6, 3.2, 10, 0.42], ['amber', 7.6, 2.8, 8, 0.7], ['red', 14.2, 3.3, 9.6, 0.45]],
    [['green', -14.2, 3, 8, 0.7], ['red', -7.2, 2.7, 9, 0.5], ['bone', 0, 3.4, 7.6, 0.8], ['amber', 7.6, 3.1, 9.4, 0.45], ['green', 14.4, 2.7, 8, 0.6]],
  ];
  for (const [r, row] of ROWS.entries()) for (const [i, [k, l, rad, h, n]] of row.entries()) jar(`jar${r}${i}`, M[k], P(-dp + 4.6 + (i % 2) * 0.8, l, MID + 2.2 + r * 14.2), rad, h, n);
  for (const u of [MID + 5.6, MID + 19.6]) b.loft(`rail${u}`, M.rope, along([{ p: P(-dp + 0.3, -wd + 2, u), x: 0.6, y: 0.6 }, { p: P(-dp + 0.3, wd - 2, u), x: 0.6, y: 0.6 }], U, 4), {});
  // (its two sides: a drawer above a drawer, some of them come open)
  for (const s of [1, -1]) for (let r = 0; r < 4; r++) {
    const u1 = HH - 5.4 - r * 13.6, u0 = u1 - 11.6, out = (s > 0 ? q.outL : q.outR)[r], a = s * (wd - 1), z = s * (wd + 0.4 + out), lo = Math.min(a, z), hi = Math.max(a, z);
    if (out > 1) slab(`sd${s}${r}in`, M.hollow, -dp + 4, dp - 4.4, s > 0 ? lo : lo + 1.2, s > 0 ? hi - 1.2 : hi, u1 - 0.9, u1 + 0.05);
    slab(`sd${s}${r}`, M.drawer, -dp + 3, dp - 3.4, lo, hi, u0, u1 - 0.1, out > 1 ? 0.05 : r % 2 ? -0.04 : 0.02);
    for (const f of [-3.4, 3]) b.ball(`sk${s}${r}${f}`, M.knob, P(f, z + s * 0.9, u0 + 6.4), mul(F, 1.3), mul(Y, 1.1), mul(U, 1.3), 4, 6);
  }
  // (on top, lashed: three of the jars that Steady Hands come out of)
  jarOf(b, view, P(0, -13, HH + 2.6), U, 6.8, 15, true); jarOf(b, view, P(0, 0.6, HH + 2.6), U, 5.3, 13, true); jarOf(b, view, P(0, 13.2, HH + 2.6), U, 6.6, 18, true);
  const lash = (pts: V3[]): void => b.loft('lash', M.rope, along(pts.map((p) => ({ p, x: 0.8, y: 0.8 })), F, 5), { cap: [true, true] });
  for (const f of [7.6, -7.6]) lash([P(f * 0.8, -wd - 1, HH + 2.6), P(f * 0.95, -18.4, HH + 8.5), P(f, -13, HH + 9), P(f * 0.96, 0.6, HH + 8.6), P(f, 13.2, HH + 9.4), P(f * 0.95, 18.8, HH + 8.6), P(f * 0.8, wd + 1, HH + 2.6)]);
  // --- THE HARNESS: a broad strap from the cabinet's head over each shoulder, down his breast and back under the arm to its foot ---
  for (const s of [1, -1]) {
    const way: [V3, V3][] = [[P(dp, s * 12.6, HH - 10), norm([0.4, 0, 1])], [[2, s * 12.6, 83.5], norm([0, 0, 1])], [[13, s * 12.4, 80.5], norm([0.5, 0, 1])], [[20.5, s * 12.8, 72], norm([1, 0, 0.4])], [[19.4, s * 14, 62], norm([1, 0, -0.1])], [[14.6, s * 16.4, 53], norm([1, s * 0.5, -0.2])], [[4, s * 19.4, 46.4], norm([0.2, s, 0])], [P(dp, s * 15, 6), norm([0, s, 0])]];
    b.loft(`strap${s}`, M.strap, way.map(([p, w], i) => { const t = norm(sub(way[Math.min(way.length - 1, i + 1)][0], way[Math.max(0, i - 1)][0])), e = norm(cross(t, w)); return [at3(p, e, -2.9), at3(p, e, -2.3, w, 1.2), at3(p, e, 2.3, w, 1.2), at3(p, e, 2.9)]; }), { open: true, back: M.strap, dk: (_i, j) => (j === 1 ? 0.03 : -0.12) });
  }
  return b;
};

export const THEATRE = {
  hand: { make: sized(steadyHand(HAND_WAITS), 0.9), can: HAND_CAN },
  pupil: { make: pupil(PUPIL_WAITS), can: PUPIL_CAN },
  dispensary: { make: sized(dispensary(DISP_WAITS), 0.83), can: DISP_CAN },
} as const;
