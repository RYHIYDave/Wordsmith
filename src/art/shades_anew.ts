// FLOOR 20'S OWN, ANEW: THE HUSHED SHAPE AND THE RIME SHADE. Behind the game's DANCERS_ANEW, off (godot/scripts/dancers_anew.gd).
// WHAT THEY ARE is as it was (art/hush_shapes.ts, art/rime_shade.ts: his picks of 29 Oct and 3 Nov): the Hush itself taking shape, no face but one
// open silent mouth, long arms that shut round you; and the shade of frost and fog whose breath sends a line of rime along the floor. “Grey fog, bone
// white, no colour at all”: only the pink deep in them.
// NEW: THE SHAPE is no hunched man any more: a torn length of fog reared up off the floor like a snake, built of slates of fog that hang over each
// other, all its front one MAW with lips of bone, and two arms like a mantis's, their elbows higher than itself. THE SHADE goes under a frozen fall:
// long icicles hang from both its outspread arms nearly to the floor, broken ice stands up out of its bowed back, more hangs from its hood.
import { D, TAU, bend, clamp01, dot3, hash, jointsOf, lerp, lerp3, seg } from './desert_kit';
import type { Canvas, Frame, Seg } from './desert_kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { lay, light, rgb } from './cult_light';
import type { Lit, Stuff } from './cult_light';
import { begin, skirt } from './cult_anew';
import { FOLK_FRAME, REST, enlist, hushOut, vnoise } from './city_folk';
import type { CityPose } from './city_folk';
import { onFloor } from './dancers_anew';
import { edge } from './kit';
import type { Px } from '../engine/px';

export const SHADE_CANVAS: Canvas = { w: 460, h: 330, ax: 230, ay: 215 };
export const ST2 = {
  fog: ['#0d0c17', '#171623', '#262534', '#3a394a', '#545363', '#767581', '#a6a4ad'],
  pale: ['#24222f', '#42404e', '#686672', '#92909a', '#bab8bd', '#dcdad8', '#f7f5f0'],
  bone: ['#322e3c', '#56525e', '#827d84', '#aeaaa8', '#d3cfc6', '#ebe7dc', '#fffcf4'],
  frost: ['#1e2233', '#384052', '#5c6677', '#8791a0', '#b1bac5', '#d6dde4', '#ffffff'],
  ice: ['#2a3144', '#4c576a', '#7a8798', '#a7b3c1', '#cfd8e1', '#ecf1f5', '#ffffff'],
  dark: ['#05040a', '#08070f', '#0d0c16', '#13111e', '#1b1928', '#262334', '#363346'],
  // (the same in another light: warmer; darker)
  fog2: ['#100d16', '#1d1822', '#302932', '#483f47', '#645a60', '#867b7d', '#b2a8a5'],
  pale2: ['#29242e', '#48414b', '#70676e', '#9b9193', '#c2b8b4', '#e0d8cf', '#f9f4ea'],
  fog3: ['#090914', '#11111f', '#1c1d2d', '#2d2f40', '#444758', '#646778', '#9396a4'],
  pale3: ['#1e2030', '#393c4e', '#5b5f71', '#848998', '#aeb3be', '#d3d7dd', '#f3f5f6'],
} as const;
export type STone = keyof typeof ST2;
export const SHADE_COLOURS: readonly Partial<Record<STone, STone>>[] = [{}, { fog: 'fog2', pale: 'pale2' }, { fog: 'fog3', pale: 'pale3' }];
/** (on floor 20 grey stands on grey: the enemy's thin edge carries them) */
const EDGE = '#e8407c';
export const PINK = { p: '#ff4f8a', q: '#b81c62', r: '#5a1036', h: '#ff9ec0' } as const;

// ================================================================================================ THE HUSHED SHAPE
export interface ShapePose {
  turn: number; at: V3;
  /** Its length: where it leaves the floor, its back at its highest, its maw; how far its tail streams after it, and to which side. */
  root: V3; hump: V3; head: V3; tail: V3;
  /** The maw: bowed, leant, turned; how wide (0 a slit, 1 all of it). How the pink burns in its throat. */
  look: V3; gape: number; glow: number;
  /** Its arms: the elbow's way, the hand. The fingers: 0 together, 1 spread. */
  elbowR: V3; elbowL: V3; handR: V3; handL: V3; open: number;
  /** Coming apart: 0 whole, 1 gone. The word it had swallowed: where (its height), 0 none. */
  torn: number; word: number; flick: number; dead: number;
}
export const SHAPE_SIZE = 1.06;
export const SHAPE_REST: ShapePose = {
  turn: 0, at: [0, 0, 0], root: [-2, 0, 7], hump: [-5, 0, 45], head: [8, 0, 45], tail: [-9, 0, 0], look: [-14, 0, 0], gape: 0.45, glow: 0.4,
  elbowR: [3, -19, 60], elbowL: [1, 18, 57], handR: [17, -13, 27], handL: [14, 14, 31], open: 0.5, torn: 0, word: 0, flick: 0, dead: 0,
};
export interface Shaded { px: Px; lit: Lit; eyes: readonly (readonly [number, number])[] }

export function paintShape(yaw0: number, Q: ShapePose, C0: Canvas = SHADE_CANVAS): Shaded {
  const o = onFloor(yaw0, SHAPE_SIZE, Q.at[0], Q.at[1]);
  const C: Canvas = { ...C0, ax: C0.ax + Math.round(o[0]), ay: C0.ay + Math.round(o[1] - Q.at[2] * SHAPE_SIZE) };
  const { fig: g, stuff, of } = begin(yaw0 + Q.turn);
  const st = (t: STone, more: Partial<Stuff> = {}): number => of({ tones: ST2[t], hollow: 0.2, ...more });
  const fog = st('fog', { hollow: 0.24 }), pale = st('pale', { least: 0.6 }), bone = st('bone', { least: 0.72 }), dark = st('dark');
  const tn = Q.torn;
  // (one slate of it: as it comes apart each goes its own way, up and off, smaller, the higher first)
  const slate = (m: number, piece: string, n: number, a: V3, b: V3, c: V3, d: V3 | null, thick = 0.8): void => {
    const c0 = lerp3(a, c, 0.5);
    const when = clamp01(tn * 1.9 - 0.9 * hash(n, 1, 3) - 0.3 * clamp01(1 - c0[2] / 60));
    if (when > 0.96) return;
    const go: V3 = [when * 16 * (hash(n, 2, 3) - 0.6), when * 26 * (hash(n, 3, 3) - 0.5), when * when * 34 + when * 6];
    const k = 1 - when * 0.75;
    const q = (p: V3): V3 => add(add(c0, mul(sub(p, c0), k)), go);
    g.tri(m, piece, q(a), q(b), q(c), thick, 0.2); if (d) g.tri(m, piece, q(a), q(c), q(d), thick, 0.2);
  };
  // ITS LENGTH: from the tail streaming on the floor, up through its back, over and down into the maw
  const P: V3[] = [];
  const R: number[] = [];
  const tip = add(Q.root, [Q.tail[0] * 1.9, Q.tail[1] * 1.9, -4.6]), low = add(Q.root, [Q.tail[0], Q.tail[1], -2.6]);
  const belly = add(lerp3(Q.root, Q.hump, 0.5), [2.4, 0, 0]);
  const knots: [V3, number][] = [[tip, 1], [low, 3.2], [Q.root, 5.4], [lerp3(Q.root, belly, 0.6), 6.6], [belly, 7.8], [lerp3(belly, Q.hump, 0.55), 9.6], [Q.hump, 10.2], [lerp3(Q.hump, Q.head, 0.55), 8.6]];
  knots.forEach(([p, r]) => { P.push([p[0], p[1], Math.max(1.4, p[2])]); R.push(r); });
  if (tn < 0.35) g.rod(dark, 'core', P, R.map((r) => r * 0.66), 1);
  let n = 0;
  for (let i = P.length - 1; i > 0; i--) {
    const up = norm(sub(P[i], P[i - 1]), [0, 0, 1]);
    const x = norm(sub([1, 0, 0.001], mul(up, dot3([1, 0, 0.001], up)))), y = cross(up, x);
    const N = 7;
    for (let j = 0; j < N; j++) {
      const a = ((j + (i % 2) * 0.5) / N) * TAU;
      const w = (TAU / N) * 0.62;
      const ring = (c: V3, r: number, b: number): V3 => { const q = add(c, add(mul(x, Math.cos(b) * r), mul(y, Math.sin(b) * r))); return [q[0], q[1], Math.max(0.8, q[2])]; };
      const flap = 1.12 + 0.34 * hash(i, j, 7);
      const down = lerp3(P[i], P[i - 1], 1.05 + 0.34 * hash(j, i, 8));
      const sway: V3 = [Q.tail[0] * 0.16, Q.tail[1] * 0.16, 0];
      const e = add(ring(down, R[i - 1] * flap + 0.8, a + 0.06), sway);
      slate(i > 5 && hash(i, j, 4) < 0.4 ? pale : fog, 'slate' + i + '-' + (j % 7), n++, ring(P[i], R[i] * 0.96, a - w), ring(P[i], R[i] * 0.96, a + w), add(e, mul(sub(ring(down, R[i - 1] * flap, a + w * 0.55), e), 0.5)), add(e, mul(sub(ring(down, R[i - 1] * flap, a - w * 0.55), e), 0.5)));
    }
  }
  if (tn < 0.4) g.ell(fog, 'cap', add(Q.hump, [-0.6, 0, 1.6]), [8.8, 9.8, 7], 1);
  // (torn ends standing off its back)
  for (let i = 0; i < 3; i++) { const q = 0.2 + i * 0.36; const c = lerp3(add(Q.hump, [-7, 0, 4]), add(lerp3(belly, Q.root, 0.3), [-7, 0, 0]), q); const l = (i % 2 ? 9 : 13) * (1 - q * 0.3); slate(fog, 'rag' + i, 90 + i, add(c, [2, -3.4, 2]), add(c, [2, 3.4, 2]), add(c, [-l + Q.tail[0] * 0.5, (i % 2 ? 4 : -4) + Q.tail[1] * 0.7, 3 - q * 5]), null); }
  // THE MAW: lips of bone, long and short, round a throat of darker ones, and that round nothing
  const H: Seg = seg([0, 0, 0], Q.look[0], Q.look[1], Q.look[2], Q.head);
  const G = Q.gape;
  if (tn < 0.5) { g.ell(fog, 'cowl', [-5, 0, 1], [6.4, 8.6, 9 + 4.4 * G], 1, undefined, H); g.ell(dark, 'throat', [0.8, 0, -0.6], [2.6, 7.0, 8 + 6 * G], 0, undefined, H); }
  const M = 10;
  for (const [rr, f0, f1, m, k] of [[1, -1.5, 5, bone, 1], [0.99, -2.5, 2.4, pale, 1]] as const) for (let j = 0; j < M; j++) {
    const a = ((j + (rr < 1 ? 0.5 : 0)) / M) * TAU, w = (TAU / M) * 0.56;
    const ry = 7.6 * rr, rz = (8.4 + 6.8 * G) * rr;
    const pt = (b: number, f: number, q: number): V3 => H.to([f, Math.cos(b) * ry * q, Math.sin(b) * rz * q - 0.6]);
    const long = (0.7 + 0.6 * hash(j, 5, rr < 1 ? 2 : 1)) * (Math.abs(Math.sin(a)) > 0.6 ? 1.25 : 0.85);
    slate(m, 'lip' + (rr < 1 ? 'i' : 'o') + (j % 2), 60 + j + (rr < 1 ? 20 : 0), pt(a - w, f0, 1.02), pt(a + w, f0, 1.02), pt(a + w * 0.3, f0 + (f1 - f0) * long * k, rr < 1 ? 1.5 : 1.2), pt(a - w * 0.3, f0 + (f1 - f0) * long * k, rr < 1 ? 1.5 : 1.2), 0.75);
  }
  // ITS ARMS: the elbow over it, one long blade of fog down to a hand of bone
  for (const s of ['R', 'L'] as const) {
    const y = s === 'L' ? 1 : -1;
    const sh = add(Q.hump, [2, y * 7.4, 2]), el = s === 'L' ? Q.elbowL : Q.elbowR, ha = s === 'L' ? Q.handL : Q.handR;
    const seg2 = (a: V3, b: V3, w0: number, w1: number, piece: string, k: number): void => {
      const d = norm(sub(b, a)); const wd = norm(cross(d, [0, y, 0.2]), [1, 0, 0]);
      const mid = lerp3(a, b, 0.34);
      slate(k > 100 ? pale : fog, piece, k, add(a, mul(wd, -w0 * 0.5)), add(mid, mul(wd, -w0)), b, add(mid, mul(wd, w1)), 1.5);
      if (tn < 0.3) g.cone(k > 100 ? pale : fog, piece, a, b, 2.4, 1.9, 0.5);
      // (rags off its under side)
      for (const q of [0.3, 0.55]) { const c = lerp3(a, b, q); slate(fog, piece + 'r', k + 3 + q * 10, add(c, mul(d, -2)), add(c, mul(d, 2.6)), add(c, [-2 + Q.tail[0] * 0.3, Q.tail[1] * 0.3, -7 + q * 4]), null, 0.5); }
    };
    seg2(sh, el, 3.2, 2.6, 'up' + s, 100 + (s === 'L' ? 40 : 0)); seg2(el, ha, 2.8, 1.8, 'fore' + s, 120 + (s === 'L' ? 40 : 0));
    const d = norm(sub(ha, el)); const side = norm(cross(d, [0, 0, 1]), [0, 1, 0]); const inn = norm(cross(side, d));
    if (tn < 0.5) { g.ellOn(bone, 'hand' + s, ha, mul(d, 2.6), mul(side, 2.2), mul(inn, 1.3), 0.5);
      for (let i = 0; i < 4; i++) { const q = i - 1.5; const a = add(ha, add(mul(d, 1.6), mul(side, q * 1.3))); const b = add(a, add(mul(d, 6), add(mul(side, q * 2.6 * Q.open), mul(inn, -1.4 + 2 * Q.open)))); const c = add(b, add(mul(d, 5.4), add(mul(side, q * 1.6 * Q.open), mul(inn, -4.4 + 1.4 * Q.open)))); g.cone(bone, 'hand' + s, a, b, 1.0, 0.8, 0.2); g.cone(bone, 'hand' + s, b, c, 0.8, 0.3, 0.1); }
      g.cone(bone, 'hand' + s, add(ha, mul(side, -y * 1.6)), add(ha, add(mul(side, -y * 4.6), mul(d, 4.4))), 0.95, 0.35, 0.2); }
  }
  const lit = light(g.sc, stuff, C.ax, C.ay, C.w, C.h, null, { rim: false, size: SHAPE_SIZE });
  if (Q.dead < 0.5) edge(lit.px, EDGE, 235);
  const eyes: [number, number][] = [];
  const own: V3 = norm([1, -1, Math.SQRT2 * Math.tan(30 * D)]);
  const fw = H.way([1, 0, 0]);
  if (tn < 0.25 && dot3(own, add(mul(g.F, fw[0]), add(mul(g.L, fw[1]), [0, 0, fw[2]]))) > 0.12) {
    const p = g.W(H.to([3.4, 0, -4.6 - 4.6 * G])); const q = lit.at(p);
    const rows = Q.glow > 0.8 ? ['r.....r', 'qr...rq', 'qqr.rqq', 'pqqqqqp', '.pppqp.', '..ppp..'] : Q.glow > 0.3 ? ['r....r', 'rr..rr', 'qrrrrq', '.qqqq.'] : ['r...r', '.rrr.'];
    lay(lit, p, rows, PINK, 2.6);
    eyes.push([q[0], q[1]]);
  }
  mist(lit, C, Q.flick, 0.5 * (1 - tn), add(Q.root, [Q.tail[0] * 1.1, Q.tail[1] * 1.1, 0]), g, SHAPE_SIZE);
  if (Q.word > 0) {
    const p = lit.at(g.W(add(Q.head, [2, 0, 6 + Q.word * 34])));
    const X = Math.round(p[0]) - 5, Y = Math.round(p[1]) - 6;
    const c = Q.word < 0.3 ? PINK.p : Q.word < 0.6 ? '#ffd0dc' : '#fffaf0', b = Q.word < 0.3 ? PINK.r : '#6a6676';
    GLYPH.forEach((r, j) => [...r].forEach((k, i) => { if (k === '.') return; const v = rgb(k === '#' ? c : b); lit.px.d.set([v[0], v[1], v[2], 255], ((Y + j) * C.w + X + i) * 4); }));
  }
  return { px: lit.px, lit, eyes };
}
const GLYPH = ['..oooooo...', '.o######o..', 'o##oooo##o.', 'o#o.o##o#o.', 'o#o.o#oo#o.', 'o##oo##o#o.', '.o####oo#o.', '..oooo.o##o', '......o##o.', '.....ooo...'];
/** Fog off its foot: torn, low, thinning after it. */
function mist(L: Lit, C: Canvas, t: number, amt: number, at: V3, g: ReturnType<typeof begin>['fig'], size: number): void {
  if (amt < 0.05) return;
  const p = L.at(g.W([at[0], at[1], 1.6]));
  const R = 15 * size;
  for (let y = -9; y <= 5; y++) for (let x = -Math.ceil(R); x <= R; x++) {
    const X = Math.round(p[0]) + x, Y = Math.round(p[1]) + y;
    if (X < 0 || Y < 0 || X >= C.w || Y >= C.h) continue;
    const k = Y * C.w + X;
    if (L.px.d[k * 4 + 3] === 255 && L.z[k] !== -Infinity) continue;
    const per = 6, w = (((x / 4 + t * per) % per) + per) % per;
    const n = lerp(vnoise(w, y / 2.2 + 9, 5), vnoise(w - per, y / 2.2 + 9, 5), w / per);
    const e = 1 - Math.hypot(x / R, y / 7) + (n - 0.5) * 0.9;
    if (e < 1 - amt) continue;
    if (e < 1.16 - amt && (X + Y) % 2) continue;
    const c = rgb(e > 1.3 - amt * 0.6 ? ST2.fog[4] : ST2.fog[3]);
    L.px.d.set([c[0], c[1], c[2], 255], k * 4);
  }
}

// ================================================================================================ THE RIME SHADE
export interface RimePose extends CityPose {
  turn: number;
  at: V3;
  /** Its ice: how long it hangs (1: as it stands). How bright the cold in its hollow. Coming apart. */
  ice: number;
  cold: number;
  torn: number;
}
export const RIME_SIZE = 1.14;
export const RFRAME: Frame = { ...FOLK_FRAME, shoulder: [0, 9.6, 44], armUp: 13, armFore: 13 };
export const RIME_REST: RimePose = {
  ...REST.porter, turn: 0, at: [0, 0, 0], ice: 1, cold: 0.3, torn: 0, gag: 1, tool: null, eyes: 1, hush: 0,
  hip: [-2, 0, 1], hips: [12, 0, 0], chest: [26, 0, 0], head: [-10, 0, 0], footR: [-3, -3, 6], footL: [1, 3, 6], handR: [10, -27, 41], handL: [12, 26, 44], elbowR: [-0.5, -0.3, 0.8], elbowL: [-0.5, 0.3, 0.8], openR: 0.5, openL: 0.5,
};
enlist('rime', RFRAME, RIME_REST);
export function paintRime(yaw0: number, Q: RimePose, C0: Canvas = SHADE_CANVAS): Shaded {
  const o = onFloor(yaw0, RIME_SIZE, Q.at[0], Q.at[1]);
  const C: Canvas = { ...C0, ax: C0.ax + Math.round(o[0]), ay: C0.ay + Math.round(o[1] - Q.at[2] * RIME_SIZE) };
  const { fig: g, stuff, of } = begin(yaw0 + Q.turn);
  if (Q.over || Q.by[0] || Q.by[1] || Q.by[2]) g.whole = seg([0, 0, 28], Q.over, 0, 0, Q.by);
  const J = jointsOf(RFRAME, Q);
  const st = (t: STone, more: Partial<Stuff> = {}): number => of({ tones: ST2[t], hollow: 0.2, ...more });
  const fog = st('fog', { hollow: 0.24 }), frost = st('frost', { least: 0.46, shine: 0.3 }), ice = st('ice', { least: 0.7, shine: 0.6 }), dark = st('dark');
  const tn = Q.torn;
  const gone = (n: number): number => clamp01(tn * 1.8 - 0.8 * hash(n, 4, 9));
  /** A splinter of ice from `a` along `d`: four-sided, one side lit, broken at its end. */
  const shard = (piece: string, n: number, a: V3, d: V3, long: number, w: number, m = ice): void => {
    const q = gone(n);
    if (q > 0.9 || long < 1) return;
    const b0 = add(a, [0, 0, -q * q * a[2]]);
    const u = norm(d), s = norm(cross(u, [0.6, 0.7, 0.2])), t = cross(u, s);
    const e0 = add(b0, mul(u, long * (1 - q * 0.6)));
    const e: V3 = [e0[0], e0[1], Math.max(0.7, e0[2])];
    const k = add(b0, mul(u, long * 0.3));
    for (const [p, r] of [[s, t], [t, mul(s, -1)], [mul(s, -1), mul(t, -1)], [mul(t, -1), s]] as const) { g.tri(m, piece, add(k, mul(p, w)), add(k, mul(r, w)), e, 0.35, 0.1); g.tri(m, piece, b0, add(k, mul(p, w)), add(k, mul(r, w)), 0.4, 0.1); }
  };
  const hx = J.hips.way([1, 0, 0]), hy = J.hips.way([0, 1, 0]);
  const belt = J.hips.to([0, 0, 32]);
  const body = tn < 0.99;
  // ------------------------------------------------------------------ ITS SHROUD: fog, going to nothing a hand over the floor; ice on its hem
  if (body) {
    const foot: V3 = [belt[0] - 3 + Q.trail[0] * 1.3, belt[1] + Q.trail[1] * 1.3, Math.max(5, belt[2] - 24 + Q.lift)];
    const ring = skirt(g, fog, 'shroud', { top: belt, tx: mul(hx, 6), ty: mul(hy, 7), foot, rx: 8.6, ry: 10, long: 24, n: 7, push: [], fwd: hx, whip: Q.whip, seed: 5, ragged: 7, thick: 0.8, back: 7 });
    ring.forEach((r, i) => { if (i % 3 === 0) shard('hem' + (i % 2), 40 + i, add(r[2], [0, 0, 1]), [Q.trail[0] * 0.02, Q.trail[1] * 0.02, -1], (4 + 5 * hash(i, 1, 2)) * Q.ice, 1.1, frost); });
    // ------------------------------------------------------------------ THE BOWED TRUNK, crusted
    g.ell(fog, 'body', [0, 0, 32], [6, 6.6, 4.6], 1.4, 'trunk', J.hips); g.cone(fog, 'body', [-0.4, 0, 33], [-0.6, 0, 39], 5.8, 6.6, 1.6, 'trunk', J.waist);
    g.ell(fog, 'body', [-1.8, 0, 41.6], [7, 9.6, 6.6], 2, 'trunk', J.chest);
    for (const s of [1, -1]) g.cone(fog, 'body', [-0.6, s * 3, 45], [-0.2, s * 9.4, 44], 3.4, 3.8, 1.6, 'trunk', J.chest);
    for (const s of [1, -1]) { g.tri(frost, 'plate' + s, J.chest.to([4.4, s * 3, 48.4]), J.chest.to([-5, s * 4, 49]), J.chest.to([-0.6, s * 14.6, 45]), 1.5, 0.3); g.tri(frost, 'plateb' + s, J.chest.to([4.6, s * 6, 46]), J.chest.to([5.4, s * 2.4, 39]), J.chest.to([1.6, s * 13, 40.6]), 1.1, 0.3); }
  }
  // (broken ice up out of its back, the tallest at the top of the bow)
  for (const [y, u, f, a, b, l, w, n] of [[0, 46, -4, -0.62, 0, 21, 3.0, 1], [5.4, 45, -3.6, -0.5, 0.5, 16, 2.5, 2], [-5.8, 45, -3.6, -0.56, -0.56, 18, 2.6, 3], [2.4, 40, -6.4, -1.3, 0.24, 13, 2.3, 4], [-3.4, 37, -6.4, -1.5, -0.3, 10, 2.0, 5]] as const) shard('back' + n, n, J.chest.to([f, y, u]), J.chest.way([a - 0.25, b, 1]), l * lerp(0.75, 1, Q.ice), w);
  // ------------------------------------------------------------------ THE ARMS, and THE FROZEN FALL under them
  for (const s of ['R', 'L'] as const) {
    const y = s === 'L' ? 1 : -1;
    const { top, elbow, fist } = J.arm[s];
    if (body) { g.cone(fog, 'arm' + s, top, elbow, 3.8, 3.0, 1); g.cone(fog, 'arm' + s, elbow, fist, 3.0, 2.2, 1); g.cone(frost, 'crust' + s, lerp3(elbow, fist, 0.1), lerp3(elbow, fist, 0.78), 3.3, 2.9, 0.2); }
    const L = [13, 21, 25, 19, 22, 13];
    L.forEach((l, i) => {
      const q = (i + 0.5) / L.length;
      const p = q < 0.42 ? lerp3(top, elbow, lerp(0.4, 1, q / 0.42)) : lerp3(elbow, fist, (q - 0.42) / 0.58);
      const d: V3 = [Q.trail[0] * 0.035 + (i % 2 ? 0.04 : -0.03), Q.trail[1] * 0.035, -1];
      shard('fall' + s + i, 10 + i + (y > 0 ? 10 : 0), add(p, [0, 0, -1.6]), d, Math.min(l * Q.ice, Math.max(4, p[2] - 5)), 2.0);
    });
    // (its fingers: four long icicles)
    const fa = norm(sub(fist, elbow)); const side = norm(cross(fa, [0, 0, 1]), [0, 1, 0]);
    const dn = norm(add(fa, [0, 0, -0.5]));
    if (body) g.ellOn(frost, 'palm' + s, add(fist, mul(fa, 0.8)), mul(fa, 2.6), mul(side, 2.6), mul(cross(side, fa), 1.5), 0.4);
    for (let i = 0; i < 4; i++) { const w = i - 1.5; shard('finger' + s + i, 30 + i + (y > 0 ? 4 : 0), add(fist, add(mul(fa, 2.4), mul(side, w * 1.6))), add(dn, mul(side, w * 0.24 * (0.4 + (s === 'L' ? Q.openL : Q.openR)))), i % 3 ? 10.5 : 8, 0.95); }
  }
  // ------------------------------------------------------------------ THE HOOD, its hollow, the ice hung round it
  const H = J.head;
  if (body) {
    g.ell(fog, 'cowl', [-1.6, 0, 52.6], [6.6, 6.4, 6.4], 1.4, undefined, H); g.cone(fog, 'cowl', [-2.4, 0, 45.6], [-1.6, 0, 50.6], 7, 5.8, 1.8, undefined, H);
    g.ell(fog, 'cowl', [5.8, 0, 51.6], [6.4, 5.0, 6.2], 0, undefined, H, true);
    g.ell(dark, 'hollow', [-0.8, 0, 51.4], [3.6, 4.8, 5.8], 0, undefined, H);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, b = ((i + 1) / 9) * TAU; const lip = (t: number): V3 => [2.0 + 0.8 * Math.abs(Math.sin(t)), Math.cos(t) * 5.5, 51.8 + Math.sin(t) * 6.2]; g.cone(frost, 'lip', lip(a), lip(b), 1.15, 1.15, 0.3, undefined, H); }
  }
  for (const [y, l] of [[-4.6, 9], [-2.6, 13], [0, 9.5], [2.6, 14.5], [4.6, 8]] as const) shard('beard' + y, 50 + y, H.to([2.6, y, 47 + Math.abs(y) * 0.5]), [0.1 + Q.trail[0] * 0.02, Q.trail[1] * 0.02, -1], l * lerp(0.7, 1, Q.ice), 1.25);
  const lit = light(g.sc, stuff, C.ax, C.ay, C.w, C.h, null, { rim: false, size: RIME_SIZE });
  if (Q.dead < 0.5) edge(lit.px, EDGE, 235);
  const eyes: [number, number][] = [];
  const own: V3 = norm([1, -1, Math.SQRT2 * Math.tan(30 * D)]);
  const fw = H.way([1, 0, 0]);
  const see = dot3(own, add(mul(g.F, fw[0]), add(mul(g.L, fw[1]), [0, 0, fw[2]])));
  if (body && see > 0.1 && Q.eyes > 0.3 && Q.dead < 0.5) for (const s of [1, -1]) {
    const p = g.W(H.to([3.2, s * 2.3, 53])); const q = lit.at(p);
    const right = (lit.at(g.W(H.to([3, 5, 53])))[0] > lit.at(g.W(H.to([3, -5, 53])))[0]) === (s === 1);
    lay(lit, p, right ? ['..p', 'ppp', 'qq.'] : ['p..', 'ppp', '.qq'], { p: Q.eyes > 1.4 ? PINK.h : PINK.p, q: PINK.q }, 6);
    eyes.push([q[0], q[1]]);
  }
  const m = lit.at(g.W(H.to([4.6, 0, 48.6])));
  if (body && see > 0.1 && Q.cold > 0.5) lay(lit, g.W(H.to([3.4, 0, 48.6])), Q.cold > 0.9 ? ['.aa.', 'abba', 'abba', '.aa.'] : ['aa', 'aa'], { a: ST2.frost[4], b: '#ffffff' }, 6);
  if (Q.hush > 0.05) hushOut(lit, m[0], m[1], m[2] + 6, Q.hush, Q.way, Q.flick, 6);
  if (tn > 0.2) {
    // (its fog goes out of it in rags, from the hem up and the edges in; its ice falls by itself)
    const px = lit.px, y1 = C.ay, hot = new Set<number>([...ST2.ice.slice(3)].map((c) => { const v = rgb(c); return (v[0] << 16) | (v[1] << 8) | v[2]; }));
    for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) {
      const k = (y * C.w + x) * 4;
      if (!px.d[k + 3] || hot.has((px.d[k] << 16) | (px.d[k + 1] << 8) | px.d[k + 2])) continue;
      const n = 0.7 * vnoise(x / 5, y / 9 + tn * 3, 11) + 0.3 * vnoise(x / 2.2, y / 3, 12) + 0.16 * clamp01((y1 - y) / 110);
      if (n < tn * 1.16 - 0.2) px.d[k + 3] = 0; else if (n < tn * 1.16 - 0.12) { const c = rgb(ST2.fog[4]); px.d.set([c[0], c[1], c[2], 255], k); }
    }
  }
  mist(lit, C, Q.flick, 0.55 * (1 - tn), [belt[0] - 4 + Q.trail[0], belt[1] + Q.trail[1], 0], g, RIME_SIZE);
  void bend;
  return { px: lit.px, lit, eyes };
}

// ================================================================================================ THE GRIP, round whoever it has
/** ITS ARMS SHUT ROUND HIM (act3/marks20.gd, `hshape:grip`): three turns of its slates, and over them its two hands of bone. `shut` 1 round him, 0 wide
 *  open; `torn` coming apart; `half` which half is asked for: 'far' behind him, 'near' before him. His floor point is the anchor. */
export const COIL_CANVAS: Canvas = { w: 200, h: 180, ax: 100, ay: 120 };
export function paintCoils(o: { shut: number; torn: number; squeeze: number }, half: 'far' | 'near'): Px {
  const C = COIL_CANVAS;
  const { fig: g, stuff, of } = begin(45);
  g.floor = true;
  const fog = of({ tones: ST2.fog, hollow: 0.24 }), pale = of({ tones: ST2.pale, hollow: 0.2, least: 0.22 }), bone = of({ tones: ST2.bone, hollow: 0.2, least: 0.5 });
  const R0 = lerp(40, 12.6, o.shut) - o.squeeze * 1.6;
  const eye = (p: V3): number => { const w = g.W(p); return w[0] * Math.SQRT1_2 - w[1] * Math.SQRT1_2; };
  const N = 23;
  const P = (q: number): V3 => { const a = q * TAU * 1.75 + 0.9; const r = R0 + 1.8 * Math.sin(q * 9) + 1.4 * q; return [Math.cos(a) * r, Math.sin(a) * r, 7 + 31 * q + 5 * Math.sin(a + 0.4)]; };
  for (let i = 0; i < N; i++) {
    const q = i / N, a = P(q), b = P((i + 2.3) / N), c = lerp3(a, b, 0.5);
    if ((eye(c) > 0) !== (half === 'near')) continue;
    const when = clamp01(o.torn * 1.7 - 0.7 * hash(i, 1, 6));
    if (when > 0.94) continue;
    const go: V3 = [c[0] * when * 1.1, c[1] * when * 1.1, when * 14 * (hash(i, 2, 6) + 0.4)];
    const k = 1 - 0.7 * when, w = (3.0 + 2.4 * hash(i, 3, 6)) * Math.sin(Math.min(1, 0.25 + 2.4 * Math.min(q, 1 - q)) * 1.5);
    const at = (p: V3, u: number): V3 => { const v = add(c, mul(sub([p[0], p[1], p[2] + u], c), k)); return add(v, go); };
    const m = hash(i, 4, 6) < 0.34 ? pale : fog;
    const tipd = at(lerp3(a, b, 1.25), (hash(i, 5, 6) - 0.5) * 7), mid = lerp3(a, b, 0.45);
    g.tri(m, 'coil' + (i % 9), at(a, w * 0.5), at(mid, w), tipd, 1.3, 0.2); g.tri(m, 'coil' + (i % 9), at(a, w * 0.5), tipd, at(mid, -w * 0.9), 1.3, 0.2); g.tri(m, 'coil' + (i % 9), at(a, w * 0.5), at(mid, -w * 0.9), at(a, -w * 0.5), 1.3, 0.2);
  }
  // (the two hands, one over the other, on the side to the eye)
  if (half === 'near' && o.torn < 0.4) for (const s of [1, -1]) {
    const f = -45 + s * 62, r = R0 + 3;
    const at = (deg: number, z: number, out = 0): V3 => [Math.cos(deg * D) * (r + out), Math.sin(deg * D) * (r + out), z];
    const z = 26 + s * 5;
    g.ellOn(bone, 'grip' + s, at(f, z), [2.2, 0, 0], [0, 2.4, 0], [0, 0, 2.8], 0.5);
    for (let i = 0; i < 4; i++) { const u = z + (i - 1.5) * 2.7; g.cone(bone, 'grip' + s, at(f, z + (i - 1.5) * 1.2), at(f - s * 20, u, 0.6), 1.1, 0.95, 0.2); g.cone(bone, 'grip' + s, at(f - s * 20, u, 0.6), at(f - s * 46, u - 1.4, -0.4), 0.95, 0.4, 0.1); }
  }
  return light(g.sc, stuff, C.ax, C.ay, C.w, C.h, null, { rim: o.torn < 0.2 }).px;
}
/** 24 pictures of it, 30 a second: shut in three, tight till 13, then to pieces. */
export const coilsAt = (k: number): { shut: number; torn: number; squeeze: number } => ({ shut: k < 1 ? 0.45 : k < 2 ? 0.85 : 1, squeeze: k < 3 ? 1 : 0.5 + 0.5 * Math.sin(k * 1.4), torn: clamp01((k - 13) / 11) });

// ================================================================================================ FROZEN IN PLACE
/** THE RIME CLOSING OVER THE HERO'S LEGS (act3/marks20.gd, `rshade:ice`), in the Shade's own ice: broad broken splinters up round him in four pictures,
 *  leaning out, the tallest behind; held; then they burst and lie. `k` of 34, 30 a second; `half` as the coils. */
export function paintIce(k: number, half: 'far' | 'near'): Px {
  const C = COIL_CANVAS, { fig: g, stuff, of } = begin(45);
  const ice = of({ tones: ['#1d2332', '#2c3546', '#3d485b', '#56637a', '#7a889d', '#a9b5c4', '#ffffff'], hollow: 0.2, least: 0.3, shine: 0.6 }), frost = of({ tones: ['#1a1f2d', '#262e3e', '#343e50', '#48546a', '#66738a', '#8f9cb0', '#dfe6ee'], hollow: 0.2, least: 0.2 });
  const up = k < 1 ? 0.35 : k < 2 ? 0.8 : k < 3 ? 1.12 : 1, out = clamp01((k - 23) / 10);
  const N = 13;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU + (hash(i, 1, 71) - 0.5) * 0.3, r = 9.5 + 3.5 * hash(i, 2, 71);
    const p: V3 = [Math.cos(a) * r, Math.sin(a) * r, 0];
    const w0 = g.W(p), near = w0[0] - w0[1] > 0;
    if (near !== (half === 'near')) continue;
    const tall = (near ? 9 + 7 * hash(i, 3, 71) : 20 + 13 * hash(i, 3, 71)) * up, wd = 2.4 + 1.5 * hash(i, 4, 71);
    const lean: V3 = norm([Math.cos(a) * 0.42, Math.sin(a) * 0.42, 1]);
    // (burst: each in two, thrown out from him, and down)
    for (const [f0, f1, j] of out > 0 ? [[0, 0.5, 0], [0.5, 1, 1]] as const : [[0, 1, 0]] as const) {
      if (out > 0.55 + 0.45 * hash(i, 6 + j, 71)) continue;
      const go: V3 = [Math.cos(a) * out * (16 + 14 * j), Math.sin(a) * out * (16 + 14 * j), out > 0 ? Math.max(-tall * f0, 26 * out * j - 60 * out * out) : 0];
      const at = (q: number): V3 => { const v = add(add(p, mul(lean, tall * q)), go); return [v[0], v[1], Math.max(0.6, v[2])]; };
      const s = norm(cross(lean, [0.6, 0.7, 0.2])), t = cross(lean, s), m = i % 4 === 1 ? frost : ice;
      const wide = (q: number): number => wd * (q < 0.3 ? 0.75 + q : 1.05 * (1 - (q - 0.3) / 0.76));
      const [A, B] = [at(f0), at(f1)];
      for (const [x, y] of [[s, t], [t, mul(s, -1)], [mul(s, -1), mul(t, -1)], [mul(t, -1), s]] as const) {
        const c = (q: number, o: V3, d: V3): V3 => add(o, mul(d, wide(q)));
        const M = at(lerp(f0, f1, 0.34)), mq = lerp(f0, f1, 0.34);
        g.tri(m, 'ice' + i + j, c(f0, A, x), c(f0, A, y), c(mq, M, x), 0.35, 0.1); g.tri(m, 'ice' + i + j, c(f0, A, y), c(mq, M, y), c(mq, M, x), 0.35, 0.1);
        g.tri(m, 'ice' + i + j, c(mq, M, x), c(mq, M, y), B, 0.35, 0.1);
      }
    }
  }
  const px = light(g.sc, stuff, C.ax, C.ay, C.w, C.h, null, { rim: false }).px;
  // (white only on the splinters' upper edges)
  if (k < 24) {
    const top: number[] = [];
    for (let y = 1; y < C.h; y++) for (let x = 0; x < C.w; x++) { const i = (y * C.w + x) * 4; if (px.d[i + 3] && !px.d[i - C.w * 4 + 3]) top.push(i); }
    for (const i of top) px.d.set([238, 243, 248, 255], i);
    edge(px, EDGE, 235);
  }
  return px;
}
