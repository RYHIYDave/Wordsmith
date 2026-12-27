// A, THE DRAGON'S QUEEN: the dragon's skull is her helm and her crown, its lower jaw her collar, its wing her cloak, one of its claws the blade of her scythe.
// Black, bone, and deep wine inside the wing. Lengths as heroes6/queen_solid.ts: x the way she faces, y to her left, z up.
import { Clay, D, add, at3, clamp, cross, curve, dot, even, len, lerp3, mixn, mul, norm, ramp, read, rnd, sm, sub, turn } from './queen_solid';
import type { Stamp, V3 } from './queen_solid';
import { crescent, fist, frame, openHand, reach } from './queen_kit';

const U: V3 = [0, 0, 1];
/** The plane one sees her in from in front: to her right and ahead (P), up. */
const PL: V3 = [Math.SQRT1_2, -Math.SQRT1_2, 0], TO: V3 = [Math.SQRT1_2, Math.SQRT1_2, 0];

export interface DragonPose {
  hip: V3; waist: V3; chest: V3; neck: V3; head: V3;
  /** How her head is turned: up (degrees), to her left. */
  up: number; left: number;
  shoulderL: V3; shoulderR: V3;
  handL: V3; handR: V3; elbowL: V3; elbowR: V3;
  /** The scythe: the place of the near hand on it, the way from its butt to its head, how much of it is above that hand. */
  grip: V3; haft: V3; above: number; long: number;
  /** The blade's middle line in the scythe's plane: along the haft past its head, away from her; and the plane's other way. */
  blade: readonly V3[]; plane: V3; inner: V3;
  /** Each wing: its knuckle over the shoulder, the tips of its fingers from the first to the last, how each is bowed. */
  wingL: { knuckle: V3; tips: readonly V3[]; bow: readonly V3[]; root: V3 };
  wingR: { knuckle: V3; tips: readonly V3[]; bow: readonly V3[]; root: V3 };
  /** Her gown's hem: how it is dragged. */
  hem: { c: V3; ahead: number; behind: number; side: number; swirl: number };
}
export const STAND: DragonPose = {
  hip: [-1.2, 3, 40], waist: [0.6, 1, 49], chest: [2.4, -0.4, 56.5], neck: [1.6, -0.5, 63.5], head: [3.4, -0.6, 74], up: 9, left: 0,
  shoulderL: [0.6, 9.2, 61.2], shoulderR: [1, -9.8, 62.4],
  handR: [21, -25, 61], elbowR: [9, -18, 54], elbowL: [-5, 18, 49], handL: [6, 17.5, 41.5],
  grip: [9.5, 16.5, 41], haft: norm(add(mul(PL, 0.615), mul(U, -0.788))), above: 56, long: 103,
  blade: [[17.3, 14.6, 0], [30.3, 10, 0], [44.2, 14.6, 0], [54.5, 28, 0], [59, 45, 0], [56.5, 62, 0]].map(([p, z]) => add(add(mul(PL, p), [13, 13, 0]), [0, 0, z]) as V3), plane: TO, inner: [13, 13, 60],
  wingL: { root: [-3, 7, 62], knuckle: [-6, 13, 69], tips: [[-38, 38, 9], [-26, 32, 2], [-14, 22, 1], [-10, 8, 2]], bow: [[-2, 6, 6], [-2, 6, 3], [-3, 4, 0], [-4, 1, 0]] },
  wingR: { root: [-3, -7, 62], knuckle: [-7, -13, 68], tips: [[-16, -30, 8], [-20, -20, 3], [-18, -8, 2], [-12, 3, 2]], bow: [[-2, -5, 4], [-3, -3, 2], [-3, 0, 0], [-4, 0, 0]] },
  hem: { c: [1, 1, 2], ahead: 15, behind: 17, side: 14, swirl: 0 },
};

const BLACK = ramp('#0c0a1a', '#15112a', '#201b3c', '#302a54', '#474070', '#6a6494', '#a09cc0');
const SCALE = ramp('#0a0916', '#131026', '#1e1a38', '#2d2950', '#443f6c', '#6d6a98', '#b4b2d0');
const OUTER = ramp('#0b0916', '#131022', '#1d1832', '#2b2344', '#403458', '#604e76', '#907a9c');
const WINE = ramp('#1a0818', '#300c20', '#4c1028', '#701830', '#982a3c', '#c04a50', '#e08474');
const BONE = ramp('#2c2038', '#54405a', '#86706e', '#b89f88', '#dcc9a8', '#f2e8cc', '#fffbee');
const HORN = ramp('#171226', '#2c2238', '#4c3c4c', '#786460', '#a8907c', '#d6c4a4', '#f8eed2');
const SKIN = ramp('#2c2048', '#50406c', '#8474a0', '#b8aac8', '#ddd4e2', '#f4f0f4', '#ffffff');
const SHAFT = ramp('#120d1c', '#22182c', '#38283e', '#543e50', '#7a6068', '#a88e88', '#d8c4b0');

export function dragonQueen(q: DragonPose): { clay: Clay; stamps: Stamp[] } {
  const c = new Clay();
  const M = {
    gown: c.stuff({ ramp: BLACK, gain: 1.12, lift: -0.02, rim: 1, whole: 9 }),
    scale: c.stuff({ ramp: SCALE, gain: 1.15, lift: 0, rim: 1, whole: 7 }),
    outer: c.stuff({ ramp: OUTER, gain: 1.1, lift: -0.02, rim: 1, whole: 10 }),
    wine: c.stuff({ ramp: WINE, gain: 1.25, lift: 0.02, whole: 10 }),
    bone: c.stuff({ ramp: BONE, gain: 1.25, lift: 0.06, rim: 1, whole: 4 }),
    horn: c.stuff({ ramp: HORN, gain: 1.25, lift: 0.04, rim: 1, whole: 5 }),
    skin: c.stuff({ ramp: SKIN, gain: 1.2, lift: 0.1, whole: 3, least: 1 }),
    claw: c.stuff({ ramp: BONE, gain: 1.2, lift: 0.08, whole: 5 }),
    shaft: c.stuff({ ramp: SHAFT, gain: 1.3, lift: 0.02, rim: 1, whole: 4, bold: 1.3 }),
    dark: c.stuff({ ramp: ramp('#0d0817', '#140c20', '#1c122c', '#281a3a'), gain: 0.8, whole: 3 }),
    strut: c.stuff({ ramp: HORN, gain: 1.2, lift: 0, rim: 1, bold: 1.5, whole: 3 }),
  };
  body(c, M, q);
  wing(c, M, q, 'L'); wing(c, M, q, 'R');
  helm(c, M, q);
  collar(c, M, q);
  arms(c, M, q);
  scythe(c, M, q);
  return { clay: c, stamps: [] };
}
type Mats = Record<string, number>;

function body(c: Clay, M: Mats, q: DragonPose): void {
  // her trunk: a narrow waist, ribs, breast, shoulders sloping into a long neck
  const y: V3 = norm(sub(q.shoulderL, q.shoulderR)), rows: [V3, number, number, number][] = [
    // place, ahead, behind, aside
    [q.hip, 7.0, 7.6, 8.4], [lerp3(q.hip, q.waist, 0.45), 6.2, 6.6, 7.8], [q.waist, 4.4, 4.6, 5.4], [lerp3(q.waist, q.chest, 0.5), 4.9, 4.8, 6.2], [q.chest, 6.4, 5, 7.3], [lerp3(q.chest, q.neck, 0.5), 5.2, 4.8, 8.2], [add(q.neck, [0, 0, -1.6]), 3.2, 3.6, 6.4], [add(q.neck, [0, 0, 0.6]), 2.2, 2.4, 2.7]];
  const x = norm(cross(y, U));
  c.skin('trunk', M.scale, rows.map(([p, a, b, s]) => Array.from({ length: 18 }, (_, j) => { const t = (j / 18) * Math.PI * 2, co = Math.cos(t), si = Math.sin(t); return at3(p, x, co * (co > 0 ? a : b), y, si * s); })), { closed: true });
  // the breast: two forms under one bodice
  for (const s of [1, -1]) c.lump('trunk', M.scale, at3(q.chest, x, 3.4, y, s * 3.1, U, -0.4), x, 3.7, y, 3.4, U, 3.6, { n: 12, up: 6 });
  c.tube('neck', M.skin, [add(q.neck, [-0.4, 0, -1]), lerp3(q.neck, q.head, 0.35), lerp3(q.neck, q.head, 0.62)], [2.6, 2.2, 2.4], { n: 10, steps: 6, ref: [1, 0, 0] });
  // THE GOWN: gathered at her hip on the near side, its folds run from there round and down; its hem drawn out ahead of her and behind
  const N = 16, lines: V3[][] = [];
  for (let j = 0; j <= N; j++) {
    const a0 = (j / N) * 360, ridge = j % 2 === 0, k = ridge ? 1 : -1, wob = (rnd(j % N, 3) - 0.5) * 12;
    const P = (t: number): V3 => {
      const a = (a0 + wob * t + 46 * sm((t - 0.15) / 0.85) + q.hem.swirl * t) * D, co = Math.cos(a), si = Math.sin(a);
      const c0 = read([q.hip[0], q.hip[0] + 0.8, 0.6, q.hem.c[0]], t), c1 = read([q.hip[1], q.hip[1] - 0.8, 0.8, q.hem.c[1]], t), z = mixn(q.hip[2] + 1.5, q.hem.c[2], t);
      const f = read([7, 6.6, 5.6, 6.6, q.hem.ahead], t), b = read([7.6, 7.2, 6.4, 8.4, q.hem.behind], t), s = read([8.4, 7.8, 6.2, 7.4, q.hem.side], t), deep = read([0, 0.06, 0.16, 0.2, 0.17], t);
      return [c0 + co * (co > 0 ? f : b) * (1 + k * deep), c1 + si * s * (1 + k * deep), z + (ridge ? 0 : 1.2) * t];
    };
    lines.push(Array.from({ length: 9 }, (_, i) => P(i / 8)));
  }
  c.folds('gown', M.gown, lines, { steps: 20, soft: 0.25, back: M.dark });
}

function wing(c: Clay, M: Mats, q: DragonPose, side: 'L' | 'R'): void {
  const w = side === 'L' ? q.wingL : q.wingR, K = w.knuckle, n = `wing${side}`;
  // the arm of the wing: from behind her shoulder up to the knuckle, a claw on it
  c.tube(`${n}arm`, M.outer, [w.root, lerp3(w.root, K, 0.55), K], [2.6, 2.2, 1.9], { n: 8, steps: 6 });
  c.tube(`${n}claw`, M.horn, curve([K, add(K, [1.5, 0, 3]), add(K, [5, 0, 4.6])], 4), [1.5, 1.1, 0.1], { n: 6, steps: 7 });
  const fingers = w.tips.map((t, i) => curve([K, add(lerp3(K, t, 0.4), w.bow[i]), add(lerp3(K, t, 0.75), mul(w.bow[i], 0.6)), t], 5));
  fingers.forEach((f, i) => { if (i < 3) c.tube(`${n}f${i}`, M.strut, f, [1.35, 1.1, 0.8, 0.25], { n: 6, steps: 16 }); });
  // the skin between them, in folds that open from the knuckle; its hem drawn up between the tips
  for (let i = 0; i < fingers.length - 1; i++) {
    const A = fingers[i], B = fingers[i + 1], S = 4, lines: V3[][] = [];
    const nn = norm(cross(sub(A[A.length - 1], K), sub(B[B.length - 1], K)));
    for (let s = 0; s <= S; s++) {
      const v = s / S, hem = 1 - 0.17 * 4 * v * (1 - v), a = even(A, 12), b = even(B, 12);
      lines.push(Array.from({ length: 13 }, (_, k) => { const t = (k / 12) * hem, x = t * 12, i0 = Math.min(11, Math.floor(x)), g = x - i0, p = lerp3(lerp3(a[i0], a[i0 + 1], g), lerp3(b[i0], b[i0 + 1], g), v); return add(p, mul(nn, (-3.2 * 4 * v * (1 - v) + (s % 2 ? 0.9 : 0)) * t)); }));
    }
    c.folds(`${n}s${i}`, M.wine, lines, { steps: 14, soft: 0.3, back: M.outer });
  }
}

function helm(c: Clay, M: Mats, q: DragonPose): void {
  const f0 = turn([1, 0, 0], U, q.left), l0: V3 = turn([0, 1, 0], U, q.left), F = (deg: number): [V3, V3, V3] => [turn(f0, l0, -deg), l0, turn(U, l0, -deg)];
  const [hf, hl, hu] = F(q.up), H = (f: number, l: number, u: number): V3 => at3(q.head, hf, f, hl, l, hu, u);
  // her own head: a long skull, cheekbones, a narrow jaw
  c.skin('face', M.skin, ([[-6.3, 2.2, 0.5, 1.4, 0.9], [-5.2, 3.0, -0.8, 2.3, 1.2], [-3, 3.9, -3, 3.1, 0.9], [-0.6, 4.3, -4, 3.7, 0.4], [1.8, 4.3, -4.8, 4.0, 0], [4.4, 3.7, -4.6, 3.6, -0.2], [6, 2, -3, 2, -0.6]] as const).map(([u, a, b, s, o]) => Array.from({ length: 16 }, (_, j) => { const t = (j / 16) * Math.PI * 2, co = Math.cos(t), si = Math.sin(t); return H(o + co * (co > 0 ? a : -b), si * s, u); })), { closed: true });
  c.tube('nose', M.skin, [H(4.2, 0, 1.6), H(5.3, 0, -1.2)], [0.5, 0.9], { n: 6, steps: 3 });
  // THE DRAGON'S SKULL over it, tipped back
  const [sf, sl, su] = F(q.up + 13), S = (f: number, l: number, u: number): V3 => at3(add(q.head, mul(hu, 1.2)), sf, f, sl, l, su, u);
  // rows from its snout back: ahead, half its width, its top, its lower edge
  const rows = [[18, 1.2, 4.6, 3.4], [17, 2.2, 5.6, 2.7], [14, 2.6, 6.2, 2.6], [10.5, 3.0, 6.9, 2.4], [7.2, 4.2, 8.2, 2.1], [4, 5.6, 10.2, 1.9], [0.6, 6.1, 11, 1.4], [-3.4, 5.8, 10.6, 0.6], [-7, 4.6, 8.6, 0.4], [-9, 2.6, 6, 1.6]] as const;
  c.skin('skull', M.bone, rows.map(([f, w, t, b]) => [[-1, 0], [-1.02, 0.38], [-0.78, 0.74], [-0.3, 1], [0.3, 1], [0.78, 0.74], [1.02, 0.38], [1, 0], [0.55, 0.06], [-0.55, 0.06]].map(([l, u]) => S(f, l * w, b + u * (t - b)))), { closed: true, hard: true });
  for (const s of [1, -1]) {
    // the brow over its eye, a ridge that runs on into the horn
    c.tube('brow', M.bone, [S(8.2, s * 2.6, 8.2), S(4.6, s * 5.2, 10.4), S(0.5, s * 6.2, 11.4), S(-3.4, s * 5.2, 11.4)], [0.7, 1.3, 1.5, 1.2], { n: 6, steps: 9 });
    // the pit of its eye, and its nostril
    c.lump('pit', M.dark, S(3.6, s * 5.1, 7.2), norm(sub(S(1, -s * 0.2, 0), S(0, 0, 0))), 2.9, su, 1.9, norm(sub(S(0.35, s, 0), S(0, 0, 0))), 0.9, { n: 9, up: 5 });
    c.lump('pit', M.dark, S(15.6, s * 1.9, 5.3), sf, 1.2, su, 0.7, sl, 0.6, { n: 7, up: 4 });
    // the cheek: a bone that comes down beside her face to a point
    c.skin('cheek', M.bone, [[[5.4, 5.0, 2.6], [1.6, 6.0, 3.4], [-3, 5.8, 3]], [[4.6, 5.0, -0.4], [1.4, 5.7, -0.4], [-2.6, 5.6, -0.6]], [[3.4, 4.7, -3.4], [1.2, 5.1, -3.8], [-1.4, 5.0, -3.6]], [[2.6, 4.2, -6.6], [2.0, 4.3, -7], [1.4, 4.3, -6.8]]].map((r) => r.map(([f, l, u]) => S(f, s * l, u))), { back: M.dark });
    // its teeth, along the edge above her eyes
    for (const [f, w, l, r] of [[17, 1.5, 4.2, 1.0], [14.4, 2.3, 2.2, 0.75], [12, 2.7, 3.0, 0.85], [9.6, 3.0, 2.0, 0.7], [7.4, 3.9, 2.8, 0.85], [5.4, 4.8, 1.9, 0.7]]) c.tube('teeth', M.bone, [S(f, s * w, 3), S(f - 0.2, s * w * 1.04, 3 - l * 0.6), S(f - 0.7, s * w, 2.7 - l)], [r, r * 0.7, 0.08], { n: 5, steps: 4 });
    // THE HORNS: swept back and up in long curves, ringed; two shorter ones under each
    const horn = (pts: readonly (readonly [number, number, number])[], r: readonly number[], rings: number): void => { c.tube('horns', M.horn, pts.map(([f, l, u]) => S(f, s * l, u)), r, { n: 7, steps: 26, bump: (t) => (t < 0.72 ? 0.09 * (((t * rings) % 1) - 0.5) : 0) }); };
    horn([[-2.6, 4.6, 10], [-9, 6.8, 12], [-17, 9, 17], [-22.5, 10.2, 26], [-22.5, 10, 37], [-19, 8.8, 45]], [2.7, 2.7, 2.3, 1.7, 1.0, 0.1], 11);
    horn([[-5, 5.2, 6.6], [-10.5, 7.6, 7.6], [-16.5, 9.6, 11.5], [-19.5, 10.4, 16.5]], [1.8, 1.5, 0.9, 0.08], 6);
    horn([[-3.6, 5.6, 2.6], [-8, 7.6, 2.2], [-12.5, 9, 4.5]], [1.4, 1.0, 0.08], 5);
  }
  c.tube('horns', M.horn, [S(13, 0, 6), S(13, 0, 8.4), S(11.4, 0, 10.6)], [1.2, 0.8, 0.06], { n: 6, steps: 5 });
}

function collar(c: Clay, M: Mats, q: DragonPose): void {
  // THE LOWER JAW: two branches from behind her neck to where they meet over her breast, its teeth up
  const N = q.neck, J = (x: number, y: number, z: number): V3 => add(N, [x, y, z]);
  for (const s of [1, -1]) {
    const line = [J(10.4, 0, -4.2), J(8.2, s * 3.4, -3.4), J(4, s * 7.2, -1.8), J(-1.5, s * 9.6, 0.4), J(-5.5, s * 9.4, 3.6), J(-7, s * 8.2, 7)];
    c.tube(`jaw${s}`, M.bone, line, [1.3, 1.7, 1.8, 1.9, 1.7, 0.3], { ry: [1.0, 1.0, 1.0, 1.1, 0.9, 0.2], n: 7, steps: 16, ref: U });
    const L = even(line, 30);
    for (const [i, l, r] of [[2, 3.6, 0.9], [6, 2.4, 0.75], [10, 3.6, 0.9], [14, 2.6, 0.8], [18, 3.4, 0.85], [22, 2.2, 0.7]]) { const p = L[i], out = norm([p[0] - N[0], p[1] - N[1], 0]); c.tube('jawteeth', M.bone, [add(p, [0, 0, 0.8]), add(p, add(mul(out, 0.7), [0, 0, 1 + l * 0.6])), add(p, add(mul(out, 0.4), [0, 0, 1.4 + l]))], [r, r * 0.7, 0.06], { n: 5, steps: 4 }); }
  }
}

function arms(c: Clay, M: Mats, q: DragonPose): void {
  for (const s of [1, -1] as const) {
    const sh = s > 0 ? q.shoulderL : q.shoulderR, el = s > 0 ? q.elbowL : q.elbowR, ha = s > 0 ? q.handL : q.handR, n = s > 0 ? 'armL' : 'armR';
    c.tube(n, M.scale, [sh, lerp3(sh, el, 0.5), el, lerp3(el, ha, 0.5), ha], [2.9, 2.3, 1.9, 1.9, 1.35], { n: 9, steps: 18 });
    // a plate of bone along her forearm, to a spur behind the elbow
    const out = norm(sub(sub(el, lerp3(sh, ha, 0.5)), mul(U, 0)));
    c.tube(`${n}plate`, M.horn, [add(el, mul(out, 5)), add(lerp3(el, ha, 0.12), mul(out, 1.9)), add(lerp3(el, ha, 0.5), mul(out, 1.3)), add(lerp3(el, ha, 0.86), mul(out, 0.9))], [0.1, 1.5, 1.4, 0.7], { ry: [0.1, 0.8, 0.8, 0.5], n: 6, steps: 10 });
  }
  const look = { skin: M.skin, nail: M.dark, long: 9.6, wide: 1.95 };
  const wayR = norm(add(sub(q.handR, q.elbowR), [2, -1, -1]));
  openHand(c, 'handR', look, q.handR, wayR, norm([0.1, 0.35, 1]), { curl: [0.12, 0.2, 0.3, 0.42], fan: 22, thumb: 0.9, side: -1 });
  fist(c, 'handL', { ...look, wide: 2.0 }, q.grip, mul(q.haft, -1), norm([0.5, 0.8, 0.2]), q.handL, 1.25, { side: -1 });
}

function scythe(c: Clay, M: Mats, q: DragonPose): void {
  const top = at3(q.grip, q.haft, -q.above), head = at3(top, q.haft, q.long);
  // the shaft: a long bone, bound with dark leather, knuckled at both ends
  c.tube('shaft', M.shaft, [top, lerp3(top, head, 0.5), head], [1.1, 1.25, 1.4], { n: 7, steps: 30, bump: (t) => (t < 0.03 ? 0.5 : t > 0.96 ? 0.5 : 0) });
  crescent(c, 'blade', M.claw, q.blade, [3.4, 4.8, 5.2, 4.4, 2.9, 0.1], q.plane, q.inner, { thick: 1.5, edge: 0.34 });
}
void clamp; void dot; void len; void frame; void reach;
