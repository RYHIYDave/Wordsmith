// draft 2
import { Cut, holder, lock } from './talk_faces_brush';
import type { Held, Mask, P2 } from './talk_faces_brush';
import type { Px } from '../engine/px';

export const FACE_W = 104, FACE_H = 130;
export const WINDOW = { x: 12, y: 30, w: 81, h: 90 };
export const LOOKS = ['straight', 'brow', 'sidelong', 'shrug', 'sizes', 'pleased'] as const;
export type Look = (typeof LOOKS)[number];

const TEAL = ['#0b1734', '#10304e', '#185870', '#2a8896', '#58b8b8', '#a4e4dc'];
const BLUE = ['#0e0e34', '#161c54', '#22347c', '#365eaa', '#5c8cc8'];
const SKIN = ['#2a1230', '#542440', '#8c4544', '#c07450', '#eaa874', '#ffdca8'];
const SNOW = ['#1e2a5c', '#44609a', '#7a98c2', '#aac8dc', '#d8eef0', '#ffffff'];
const BURN = ['#0a4a66', '#1286a4', '#22c0d8', '#7af0f2', '#d8fffa', '#ffffff'];
const HOLLOW = '#0c0a22';

interface Brow { in: [number, number]; mid: [number, number]; out: [number, number]; tuft: [number, number]; w?: number }
interface Eye { up: number; low: number; gx: number; gy: number; tilt?: number; slit?: number }
interface Man { held: Held; brow: [Brow, Brow]; eye: [Eye, Eye]; lift?: [number, number]; mouth?: [number, number]; body?: number; shoulders?: [number, number]; lines?: [number, number]; cheeks?: [number, number]; glow?: number; sway?: number; hand?: (c: Cut) => void }

const MARKS = [['#.#', '.#.', '.#.', '.#.', '#.#'], ['###', '.#.', '#.#', '.#.', '###'], ['#..', '.#.', '..#', '.#.', '#..'], ['#.#', '###', '#.#', '###', '#.#'], ['#.#', '.#.', '.#.', '#.#', '#..']];
const GLASS = ['######', '.#..#.', '..##..', '..##..', '.#..#.', '######'];

const face = (x: number, y: number): number => 17 * Math.sqrt(Math.max(0.04, 1 - (x / 18) ** 2 - ((y - 3) / 36) ** 2));

function paint(m: Man): Px {
  const c = new Cut(FACE_W, FACE_H), H = holder(m.held), F = (x: number, y: number, z = 0, k?: number): P2 => H(x, y, face(x, y) - 17 + z, k);
  const [sl, sr] = m.shoulders ?? [0, 0], bx = m.body ?? 52, B = (x: number, y: number, k?: number): P2 => [bx + x, y + (x < 0 ? sl : sr) * Math.min(1, Math.abs(x) / 24), k];
  // the robe's sleeves, the mantle over them
  const robe = c.form([B(-46, 106), B(-34, 98), B(34, 98), B(46, 106), B(54, 136, 1), B(-54, 136, 1)], BLUE[2]);
  c.on(robe, [B(-60, 100), B(-32, 100), B(-28, 136), B(-60, 136)], BLUE[3]);
  c.on(robe, [B(34, 100), B(60, 100), B(60, 136), B(40, 136)], BLUE[1]);
  const mantle = c.form([B(-20, 82), B(-33, 87), B(-44, 96), B(-51, 112), B(-40, 113), B(-28, 119), B(-16, 134, 1), B(16, 134, 1), B(28, 119), B(40, 113), B(51, 112), B(44, 96), B(33, 87), B(20, 82)], TEAL[3], { ink: BLUE[0] });
  c.on(mantle, [B(-32, 84), B(-47, 96), B(-55, 114), B(-44, 113), B(-37, 101), B(-24, 92)], TEAL[4]);
  c.on(mantle, [B(10, 78), B(26, 88), B(30, 102), B(22, 134), B(60, 134), B(60, 84)], TEAL[2]);
  c.on(mantle, [B(37, 90), B(41, 104), B(37, 134), B(60, 134), B(60, 90)], TEAL[1]);
  // the hood: what hangs from it behind, its wide cloth, a deep fold down either side
  const O = (x: number, y: number, k?: number): P2 => H(x, y, -12, k);
  const hang = c.form([O(4, -44), O(17, -45), O(30, -37), O(38, -22), O(41, -4), O(40, 12), O(35, 24, 1), O(29, 16), O(26, -4)], TEAL[1], { ink: BLUE[0] });
  c.on(hang, [O(4, -44), O(17, -46), O(30, -37), O(37, -22), O(38, -8), O(32, -16), O(26, -28), O(14, -36)], TEAL[2]);
  const hood = c.form([O(-37, 40), O(-36, 22), O(-35, 2), O(-31, -18), O(-21, -34), O(-6, -43), O(9, -43), O(22, -34), O(31, -18), O(34, 2), O(35, 22), O(36, 40)], TEAL[3], { ink: BLUE[0] });
  c.on(hood, [O(-44, 44), O(-40, -4), O(-34, -20), O(-22, -38), O(-6, -48), O(6, -46), O(-1, -39), O(-13, -33), O(-24, -18), O(-29, 0), O(-31, 20), O(-34, 40)], TEAL[4]);
  c.on(hood, [O(13, -50), O(17, -38), O(26, -20), O(29, 4), O(28, 44), O(48, 44), O(48, -44)], TEAL[2]);
  // the hollow under it, his face
  const R = (x: number, y: number, k?: number): P2 => H(x, y, 8 - (x / 22) ** 2 * 10, k), RIM: [number, number][] = [[-19, 46], [-22, 26], [-23, 7], [-20.5, -10], [-12.5, -23], [-1, -28.5], [11.5, -24.5], [20, -11], [23, 6], [22, 26], [19, 46]];
  c.form(RIM.map(([x, y]) => R(x, y)), HOLLOW);
  const skin = c.form([F(-11, -21), F(0, -23), F(11, -21), F(14, -8), F(13.6, 4), F(12, 14), F(9, 24), F(0, 30), F(-9, 24), F(-12, 14), F(-13.6, 4), F(-14, -8)], SKIN[3]);
  // (the hood's shade over his brow and down the side away from the light; a lit cheekbone, a sunken cheek)
  c.on(skin, [F(6, -26), F(3, -10), F(3, 14), F(9, 26), F(24, 26), F(24, -26)], SKIN[2]);
  c.on(skin, [F(5, 8), F(10, 5.6), F(13, 5), F(12, 9), F(7, 13)], SKIN[3]);
  c.on(skin, [F(-22, -28), F(-18, -2), F(-12.6, -9), F(-7, -15), F(0, -18), F(7, -16), F(12, -10), F(18, -4), F(22, -28)], SKIN[1]);
  c.on(skin, [F(-22, -28), F(-18, -14), F(-9, -19), F(0, -21), F(9, -19), F(18, -14), F(22, -28)], SKIN[0]);
  // (his brow in folds where it goes up)
  ([-1, 1] as const).forEach((s, i) => { const k = m.lines?.[i] ?? 0; for (let j = 0; j < k; j++) c.stroke(skin, [[2.4, -11.4], [7, -13], [11.4, -10.6]].map(([x, y]) => { const q = F(s * x, y - j * 2.6, 0.4); return [q[0], q[1], 1] as const; }), s < 0 ? SKIN[2] : SKIN[1], true); });
  c.on(skin, [F(-15, 3), F(-9, 6), F(-4, 7), F(-4.6, 11), F(-9, 13), F(-15, 10)], SKIN[4]);
  // the hollows his eyes lie in
  for (const s of [-1, 1]) c.on(skin, [F(s * 2, -4), F(s * 7, -7), F(s * 13, -5), F(s * 14.4, 1), F(s * 11, 4.6), F(s * 6, 5), F(s * 2.8, 3)], SKIN[1]);
  // eyes
  ([-1, 1] as const).forEach((s, i) => {
    const e = m.eye[i], X = (t: number): number => s * 7.4 + t * 4.6, yy = (t: number): number => 0.8 + (e.tilt ?? 0) * t * s;
    const bow = (t: number): number => (1 - t * t) * (e.slit ?? 0), up = (t: number): number => yy(t) - e.up * (1 - Math.abs(t) ** 4) - bow(t), lo = (t: number): number => yy(t) + e.low * (1 - t * t) - bow(t);
    const T = [-1, -0.6, 0, 0.6, 1], line = [...T.map((t) => F(X(t), up(t), 0.4, Math.abs(t) === 1 ? 1 : 0)), ...T.slice(1, -1).reverse().map((t) => F(X(t), lo(t), 0.4))];
    const ball = c.form(line, BURN[2]), g = F(s * 7.4 + e.gx, 0.8 + e.gy, 0.4), at = (a: number, b: number): [number, number] => [Math.floor(g[0]) + a, Math.floor(g[1]) + b];
    c.on(ball, [F(X(-1.3), -5, 0.4), F(X(-0.62), -5, 0.4), F(X(-0.62), 6, 0.4), F(X(-1.3), 6, 0.4)], BURN[1], true);
    c.on(ball, [F(X(1.3), -5, 0.4), F(X(0.62), -5, 0.4), F(X(0.62), 6, 0.4), F(X(1.3), 6, 0.4)], BURN[1], true);
    for (let v = -2; v <= 2; v++) for (let u = -3; u <= 2; u++) { const q = Math.hypot(u + 0.5, v * 1.1); if (q < 2.7) c.dot(...at(u, v), BURN[q < 1.6 ? 5 : 3], ball); }
    c.stroke(null, T.map((t) => { const q = F(X(t * 1.1), up(t) - 0.6, 0.6); return [q[0], q[1], Math.abs(t) === 1 ? 1 : 1.5] as const; }), SKIN[0]);
    // (the bag under it, an old man's)
    c.stroke(skin, [-0.9, 0, 0.9].map((t) => { const q = F(X(t), lo(t * 0.8) + 1.7, 0.6); return [q[0], q[1], 1.6] as const; }), s < 0 ? SKIN[3] : SKIN[2]);
  });
  // the hood's rolled edge: over his brow and down past his face, his marks along it
  const mid = RIM.map(([x, y]) => { const k = 1 + 2.2 / Math.hypot(x, y - 8); return R(x * k, y < 24 ? (y - 8) * k + 8 : y); });
  const band = c.form(lock(mid.map(([x, y]) => [x, y, 6.6] as const)), TEAL[3], { ink: TEAL[0] });
  c.on(band, [R(-40, 50), R(-40, -40), R(-2, -46), R(-1, -30), R(-13, -22), R(-20, -8), R(-22, 6), R(-21, 50)], TEAL[4]);
  c.on(band, [R(10, -40), R(11, -24), R(20, -9), R(22, 6), R(18, 50), R(50, 50), R(50, -40)], TEAL[2]);
  // the beard: broad locks from cheek to breast
  const L = (from: readonly (readonly [number, number, number])[], end: readonly (readonly [number, number, number])[], tone: string, lit?: string, low?: string): Mask => {
    const ps = [...from.map(([x, y, w]) => { const q = F(x, y, 2); return [q[0], q[1], w] as const; }), ...end.map(([x, y, w]) => [bx + x, y, w] as const)];
    const f = c.form(lock(ps), tone, { ink: SNOW[1] });
    if (lit) c.stroke(f, ps.map(([x, y, w]) => [x - w * 0.42, y, w * 0.62] as const), lit);
    if (low) c.stroke(f, ps.map(([x, y, w]) => [x + w * 0.46, y, w * 0.56] as const), low);
    return f;
  };
  L([[13, 4, 3], [14, 14, 8], [14, 26, 12]], [[17, 98, 13], [22, 113, 5], [24, 118, 1]], SNOW[2], undefined, SNOW[1]);
  L([[-13, 4, 3], [-14, 14, 8], [-14, 26, 12]], [[-18, 98, 13], [-23, 111, 6], [-26, 117, 1]], SNOW[4], undefined, SNOW[3]);
  L([[9, 18, 8], [9, 30, 13]], [[10, 106, 14], [14, 130, 8]], SNOW[3], undefined, SNOW[2]);
  L([[-8, 18, 8], [-8, 30, 13]], [[-9, 106, 14], [-14, 130, 8]], SNOW[4], undefined, SNOW[3]);
  L([[0, 21, 9], [0, 32, 13]], [[-1, 108, 13], [3, 136, 8]], SNOW[4], undefined, SNOW[3]);
  // his mouth: a dark line and the lip under it
  const [ml, mr] = m.mouth ?? [0, 0];
  c.form([F(-5, 21, 3), F(0, 19, 4), F(5, 21, 3), F(3, 24, 3), F(-3, 24, 3)], SKIN[2]);
  const lip = [F(-5, 20.6 - ml, 3), F(-2, 20.2 - ml * 0.4, 4), F(2, 20.2 - mr * 0.4, 4), F(5, 20.6 - mr, 3)]; for (let i = 0; i < 3; i++) c.row(lip[i], lip[i + 1], SKIN[0]);
  // the moustache, two great locks
  const [ll, lr] = m.lift ?? [0, 0];
  const must = (s: number, lift: number): void => { const ps = [F(s * 0.6, 14.6, 5), F(s * 5.4, 16 - lift * 0.3, 6), F(s * 10.6, 21 - lift * 0.8, 5), F(s * 13.6, 30 - lift * 1.4, 3), F(s * 12.6, 40 - lift * 1.8, 2)], w = [4, 6.4, 7.6, 6, 1.6]; const f = c.form(lock(ps.map((q, i) => [q[0], q[1], w[i]] as const)), s < 0 ? SNOW[5] : SNOW[4], { ink: SNOW[1] }); c.stroke(f, ps.map((q, i) => [q[0] + (s < 0 ? w[i] * 0.3 : w[i] * 0.36), q[1] + w[i] * 0.44, w[i] * 0.5] as const), s < 0 ? SNOW[3] : SNOW[2]); };
  must(1, lr); must(-1, ll);
  // the nose
  const nose = c.form([F(-1.8, -5, 2), F(1.8, -5, 2), F(2.6, 3, 5), F(4.4, 11, 5), F(4.2, 14.4, 4), F(0, 16.4, 8), F(-4.2, 14.4, 4), F(-4.4, 11, 5), F(-2.6, 3, 5)], SKIN[4], { ink: SKIN[1], sides: 'low' });
  c.on(nose, [F(1, -6, 3), F(1.2, 5, 7), F(2, 11, 9), F(1.6, 18, 8), F(9, 18, 4), F(7, -6, 2)], SKIN[2]);
  c.on(nose, [F(-6, 14, 4), F(0, 14.6, 9), F(6, 14, 4), F(5, 19, 4), F(-5, 19, 4)], SKIN[1]);
  c.on(nose, [F(-2, 8, 8), F(0.2, 7.4, 9), F(0.8, 11.4, 10), F(-1.8, 11.6, 9)], SKIN[5], true);
  // the brows
  ([-1, 1] as const).forEach((s, i) => { const b = m.brow[i], w = b.w ?? 5.4, ps = [F(s * b.in[0], b.in[1], 4), F(s * b.mid[0], b.mid[1], 5), F(s * b.out[0], b.out[1], 5), F(s * b.tuft[0], b.tuft[1], 7)], ws = [w * 0.78, w, w * 0.84, 1.2]; const f = c.form(lock(ps.map((q, j) => [q[0], q[1], ws[j]] as const)), s < 0 ? SNOW[5] : SNOW[4], { ink: SKIN[1], sides: 'low' }); c.stroke(f, ps.map((q, j) => [q[0], q[1] + ws[j] * 0.44, ws[j] * 0.5] as const), s < 0 ? SNOW[3] : SNOW[2]); });
  c.calm(5);
  // his marks: one on his brow, some along the hood's edge
  const mark = (rows: readonly string[], q: P2, tone: string, on?: Mask): void => { const x0 = Math.round(q[0] - rows[0].length / 2), y0 = Math.round(q[1] - rows.length / 2); rows.forEach((r, j) => [...r].forEach((k, i) => { if (k === '#') c.dot(x0 + i, y0 + j, tone, on); })); };
  mark(GLASS, F(0, -14.6, 1), BURN[2]);
  [[0, 1, 2], [1, 2.45, 1], [2, 3.75, 2], [0, 6.2, 1], [3, 7.4, 1], [4, 8.6, 1]].forEach(([k, t, b]) => { const i = Math.floor(t), f = t - i, p = mid[i], q = mid[i + 1]; mark(MARKS[k], [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f], BURN[b], band); });
  m.hand?.(c);
  // the portal's light on the side where it stands
  c.edge([hood, hang, band, mantle], 1, 0, BURN[2], 1, 0, 124);
  return c.out();
}

const EVEN: Brow = { in: [2.2, -4.6], mid: [7.6, -6.6], out: [13.4, -5.4], tuft: [19, -1] };
const HIGH: Brow = { in: [2.4, -7.6], mid: [7.6, -13.4], out: [13.6, -11.6], tuft: [19.4, -7] };
const PRESSED: Brow = { in: [2, -2.6], mid: [7.8, -4.8], out: [13.6, -4.4], tuft: [19, 0.4] };
export function talkFace(look: Look): Px {
  const e: Eye = { up: 1.7, low: 2.3, gx: 0, gy: 0 };
  switch (look) {
    case 'brow': return paint({ held: { yaw: 12, nod: 2, roll: -10, at: [51, 69] }, body: 53, brow: [HIGH, PRESSED], eye: [{ ...e, up: 2.8 }, { ...e, up: 1, low: 1.8 }], lines: [2, 0], mouth: [0, 1.4], lift: [0, 2] });
    case 'sidelong': return paint({ held: { yaw: -17, nod: 2, roll: -5, at: [48, 68] }, body: 50, brow: [{ ...EVEN, in: [2.2, -6.6], mid: [7.6, -8.4] }, { ...HIGH, in: [2.4, -7], mid: [7.6, -10], out: [13.4, -8] }], eye: [{ ...e, up: 2, gx: 3.2 }, { ...e, up: 2.2, gx: 3 }], glow: 1 });
    case 'shrug': return paint({ held: { yaw: 8, nod: 4, roll: 11, at: [57, 71] }, body: 54, shoulders: [-9, -4], brow: [{ ...HIGH, mid: [7.6, -11] }, { ...HIGH, in: [2.4, -7], mid: [7.6, -11], out: [13.4, -9], tuft: [19, -4] }], eye: [{ ...e, up: 1.2 }, { ...e, up: 1.2 }], lines: [1, 1], mouth: [-1.6, -1.6] });
    case 'sizes': return paint({ held: { yaw: -6, nod: 13, roll: 4, at: [52, 68] }, brow: [PRESSED, { ...HIGH, mid: [7.6, -10], out: [13.4, -8.4], tuft: [19, -4] }], eye: [{ ...e, up: 0.2, low: 2.6, gy: 1.6 }, { ...e, up: 0.2, low: 2.8, gy: 1.8 }], lines: [0, 1] });
    case 'pleased': return paint({ held: { yaw: 7, nod: -9, roll: 6, at: [52, 68] }, brow: [{ ...EVEN, mid: [7.6, -8.4], in: [2.2, -5.6] }, { ...EVEN, mid: [7.6, -8.4], in: [2.2, -5.6] }], eye: [{ ...e, up: 0.7, low: 0.7, slit: 1.8 }, { ...e, up: 0.7, low: 0.7, slit: 1.8 }], lift: [6, 1], mouth: [2, 0] });
    default: return paint({ held: { yaw: 0, nod: 0, roll: 0, at: [52, 68] }, brow: [EVEN, EVEN], eye: [e, e] });
  }
}
