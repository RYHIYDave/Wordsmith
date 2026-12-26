// THE TALKING FACES: who speaks in the town's talk (godot/scripts/talk_panel.gd), painted as a bust of his own that PLAYS his lines. The wordsmith first: the man of
// the owner's yes of 8 October (docs/mockups/wordsmith/README.md), as the town painted anew has him: teal cowl up, teal mantle, night-blue robe, long white beard,
// heavy white brows, eyes that burn cyan and have a look, runes along the cowl's edge and one on his brow. He is deadpan: the joke falls on the last words, and there
// his face does ONE small thing. Those are his LOOKS.
//   HOW: a head of real places (talk_faces_brush.ts `holder`: turned, bowed, laid over), so that every look is the same man truly turned and one look can go over into
//   another; on it forms cut out of flat colour, three to five tones a stuff, light from the upper left, the portal's cyan on the side where the wheel stands.
//   One dot is one of the panel's units, as large as a dot of the town behind it (measured on the phone's own picture). Baked by tools/talk_faces_bake.ts, looked at with tools/talk_faces_look.ts.
import { Cut, curve, holder, lock } from './talk_faces_brush';
import type { Held, Mask, P2 } from './talk_faces_brush';
import type { Px } from '../engine/px';
import { GLYPH } from './icons';
import type { WordId } from '../game/types';

/** So many dots to one of the painter's measures below; the picture's size, the panel's window in it, and how much of him may stand over the window's upper edge: dots. */
const FINE = 2;
export const FACE_W = 104 * FINE, FACE_H = 130 * FINE;
export const WINDOW = { x: 12 * FINE, y: 30 * FINE, w: 81 * FINE, h: 90 * FINE };
export const OVER = 10 * FINE;
/** ... and how far his hands may reach out over its sides: dots. */
export const SIDE = 4 * FINE;
export const LOOKS = ['straight', 'brow', 'sidelong', 'shrug', 'sizes', 'pleased'] as const;
export type Look = (typeof LOOKS)[number];

const TEAL = ['#0b1734', '#10304e', '#185870', '#2a8896', '#58b8b8', '#a4e4dc'];
const BLUE = ['#0e0e34', '#161c54', '#22347c', '#365eaa', '#5c8cc8'];
const SKIN = ['#2c1428', '#5c2c38', '#8c4a42', '#c07450', '#eaa874', '#ffdca8'];
const SNOW = ['#1e2a5c', '#44609a', '#7a98c2', '#aac8dc', '#d8eef0', '#ffffff'];
const BURN = ['#0a4a66', '#1286a4', '#22c0d8', '#7af0f2', '#d8fffa', '#ffffff'];
const HOLLOW = '#0c0a22';
const D = Math.PI / 180;

/** A rune twice as fine, its steps smoothed. */
function twice(g: readonly string[]): string[][] {
  const at = (x: number, y: number): string => g[y]?.[x] ?? '.', out: string[][] = Array.from({ length: g.length * 2 }, () => []);
  g.forEach((row, y) => [...row].forEach((p, x) => { const a = at(x, y - 1), b = at(x + 1, y), c = at(x - 1, y), d = at(x, y + 1); out[y * 2][x * 2] = c === a && c !== d && a !== b ? a : p; out[y * 2][x * 2 + 1] = a === b && a !== c && b !== d ? b : p; out[y * 2 + 1][x * 2] = d === c && d !== b && c !== a ? c : p; out[y * 2 + 1][x * 2 + 1] = b === d && b !== a && d !== c ? d : p; }));
  return out;
}

interface Brow { in: [number, number]; mid: [number, number]; out: [number, number]; tuft: [number, number]; w?: number }
interface Eye { /** How far the lid is down over it, 0 to 1. */ lid?: number; up: number; low: number; gx: number; gy: number; tilt?: number; slit?: number }
/** A look: how he holds his head, brows and eyes (the picture's left one first), and what else goes with it. `lift`, `mouth`: the moustache's and the mouth's corners, up;
 *  `shoulders`: down (less: up); `lines`: folds in his brow; `glow`: the portal shines full on him. */
interface Man { held: Held; brow: [Brow, Brow]; eye: [Eye, Eye]; lift?: [number, number]; mouth?: [number, number]; body?: number; shoulders?: [number, number]; /** How much further to the right and down the hood's point lies. */ peak?: [number, number]; /** ... and its short end alone, bent down so many degrees about its root. */ tip?: number; /** The hood's rim pulled down over his brow; where on his brow his rune stands. */ rim?: number; glass?: number; lines?: [number, number]; glow?: number; /** His beard's near lock drawn in, out of a hand's way. */ bare?: boolean; hand?: (c: Cut) => void }

// (the runes on him are the game's own, as the Lexicon has them, art/icons.ts GLYPH: along the hood's edge words he has made, on his brow the hourglass)
const RUNES: readonly WordId[] = ['leech', 'power', 'fire', 'lightning'];

const face = (x: number, y: number): number => 17 * Math.sqrt(Math.max(0.04, 1 - (x / 18) ** 2 - ((y - 3) / 36) ** 2));

function paint(m: Man): Px {
  const c = new Cut(FACE_W, FACE_H, FINE), H = holder(m.held), F = (x: number, y: number, z = 0, k?: number): P2 => H(x * 1.16, y * 1.13 + 1, face(x, y) - 17 + z, k);
  const [sl, sr] = m.shoulders ?? [0, 0], bx = m.body ?? 52, B = (x: number, y: number, k?: number): P2 => [bx + x, y + (x < 0 ? sl : sr) * Math.min(1, Math.abs(x) / 24), k];
  /** (his hem goes up only a little with a shoulder) */
  const N = (x: number, y: number, k?: number): P2 => [bx + x, y + (x < 0 ? sl : sr) * 0.2, k];
  // the robe's sleeves; the mantle over them (pulled up to his ears it bunches before the hood)
  const shrugs = sl < -10;
  const robe = c.form([N(-46, 106), N(-34, 98), N(34, 98), N(46, 106), N(54, 170, 1), N(-54, 170, 1)], BLUE[2]);
  c.on(robe, [N(-60, 100), N(-32, 100), N(-28, 170), N(-60, 170)], BLUE[3]);
  c.on(robe, [N(34, 100), N(60, 100), N(60, 170), N(40, 170)], BLUE[1]);
  const cape = (): Mask => {
    const a = c.form([B(-20, 86), B(-32, 88), B(-42, 95), N(-50, 111), N(-40, 113), N(-28, 119), N(-16, 134, 1), N(16, 134, 1), N(28, 119), N(40, 113), N(50, 111), B(42, 95), B(32, 88), B(20, 86)], TEAL[3], { ink: BLUE[0] });
    c.on(a, [B(-32, 84), B(-47, 96), B(-55, 114), B(-44, 113), B(-37, 101), B(-24, 92)], TEAL[4]);
    c.on(a, [B(10, 78), B(26, 88), B(30, 102), B(22, 134), B(60, 134), B(60, 84)], TEAL[2]);
    c.on(a, [B(37, 90), B(41, 104), B(37, 134), B(60, 134), B(60, 90)], TEAL[1]);
    return a;
  };
  const mantle0 = shrugs ? null : cape();
  // the hood: wide, heavy cloth; its point behind him, thick at its root: it stands up, bends once and is over, blunt and worn, back and outward; one heavy fold where it bends
  const far0 = Math.max(0, -m.held.yaw - 8) * 0.34, O = (x: number, y: number, k?: number): P2 => H(x - (x < 0 ? far0 * Math.min(1, -x / 20) : 0), y, -12, k), V = (x: number, y: number, k?: number): P2 => { const a = (m.tip ?? 0) * D, u = x - 20, v = y + 42; return Q(20 + u * Math.cos(a) - v * Math.sin(a), -42 + u * Math.sin(a) + v * Math.cos(a), k); }, Q = (x: number, y: number, k?: number): P2 => H(x + (m.peak?.[0] ?? 0) * Math.max(0, Math.min(1, (x - 6) / 24)), y + (m.peak?.[1] ?? 0) * Math.max(0, Math.min(1, (-24 - y) / 20)), -20, k);
  const hood = c.form([O(-22, 43), O(-29, 37), O(-33.5, 22), O(-35, 2), O(-31.6, -15), O(-24, -28), O(-11, -36.6), Q(3, -40.8), Q(12, -43.8), V(19.4, -47), V(24.6, -49.8, 1), V(31.2, -50.4), V(36.2, -51.4, 1), V(38.2, -50, 1), V(38.2, -47.6, 1), V(37.2, -47, 1), V(37, -45.6, 1), V(34.2, -42.8), V(32, -39.2), V(31.6, -33), O(32.2, -24), O(33.4, -14), O(34.8, -4), O(34.6, 6), O(33, 22), O(29, 37), O(22, 43)], TEAL[3], { ink: BLUE[0] });
  c.on(hood, [O(-44, 44), O(-42, -4), O(-36, -20), O(-24, -36), O(-6, -44), Q(12, -56), V(24, -60), V(42, -60), V(38, -49.4), V(27.4, -45.8), Q(18, -42.4), Q(4, -37.4), O(-12, -31), O(-23, -18), O(-29, 0), O(-31, 20), O(-34, 40)], TEAL[4]);
  c.on(hood, [O(12, -30), O(19, -24), O(26, -12), O(29, 4), O(28, 44), O(48, 44), O(48, -24), Q(33, -31), Q(28, -36), Q(18, -35)], TEAL[2]);
  c.on(hood, [V(27.4, -40), V(31, -44.4), V(40, -48.6), V(42, -40), V(31, -30)], TEAL[2]);
  c.stroke(hood, [V(25.4, -47.2), V(27, -44.6), V(29, -41.4)].map((q, i) => [q[0], q[1], [0.3, 1.7, 2.6][i]] as const), TEAL[2]);
  c.on(hood, [Q(36.4, -14), Q(35, -27), V(33, -37.6), V(28.4, -42.4, 1), Q(19, -39.6), O(6, -33.6), O(-8, -25.6, 1), O(8, -30), O(19, -27.6), O(27, -16), O(31, -2), O(36, -4)], TEAL[1]);
  if (shrugs) cape();
  // the hollow under it, his face
  // (the rim: a turned-over strip, its inner edge nearer to us than its outer; `rim`: how far it is pulled down over his brow)
  const low = (y: number): number => y + (m.rim ?? 0) * Math.max(0, Math.min(1, (6 - y) / 16)), RIM: P2[] = ([[-10, 45], [-19.5, 28], [-22.6, 8], [-20.4, -6], [-13, -15.4], [-1, -18.6], [12, -16], [20, -7], [22.8, 7], [19.5, 28], [10, 45]] as const).map(([x, y]) => [x, low(y)]);
  const inner = curve(RIM, false, 30), outer = curve(RIM.map(([x, y]) => { const q = Math.hypot(x, y - 8), w = y > 30 ? 5 : 8; return [x * (1 + w / q), y < 26 ? (y - 8) * (1 + w / q) + 8 : y] as P2; }), false, 30);
  const strip = (i: number, v: number): P2 => { const a = inner[i], b = outer[i], z = 9 - (a[0] / 22) ** 2 * 9; return H(a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, z + Math.sin(Math.min(1, v) * Math.PI) * 1.6 - v * 4); };
  const far1 = inner.length - 1, every = Array.from({ length: Math.floor(far1 / 5) + 1 }, (_, i) => i * 5), between = (v0: number, v1: number, from = 0, to = far1): P2[] => { const on = every.filter((i) => i >= from && i <= to); return [...on.map((i) => [...strip(i, v0).slice(0, 2), 1] as unknown as P2), ...[...on].reverse().map((i) => [...strip(i, v1).slice(0, 2), 1] as unknown as P2)]; };
  const open = c.form(between(0, 0, 0, far1).slice(0, every.length), HOLLOW);
  const skin = c.form([F(-11, -21), F(0, -23), F(11, -21), F(14, -8), F(13.6, 4), F(12, 14), F(9, 24), F(0, 30), F(-9, 24), F(-12, 14), F(-13.6, 4), F(-14, -8)], SKIN[3], { within: open });
  // (the hood's shade over his brow and down the side away from the light; a lit cheekbone, a sunken cheek)
  c.on(skin, [F(6, -26), F(3, -10), F(3, 14), F(9, 26), F(24, 26), F(24, -26)], SKIN[2]);
  c.on(skin, [F(5, 8), F(10, 5.6), F(13, 5), F(12, 9), F(7, 13)], SKIN[3]);
  const Z = m.rim ?? 0;
  c.on(skin, [F(-24, -30), F(-20, -13 + Z), F(-9, -11.4 + Z), F(1, -7.4 + Z * 0.7), F(9, -1), F(13, 5), F(22, 8), F(24, -30)], SKIN[2]);
  c.on(skin, [F(-24, -30), F(-20, -15.6 + Z), F(-8, -14 + Z), F(3, -10.6 + Z * 0.8), F(10, -5), F(15, 2), F(22, 4), F(24, -30)], SKIN[1]);
  c.on(skin, [F(-24, -30), F(-20, -17.6 + Z), F(-7, -16.6 + Z), F(5, -14 + Z * 0.8), F(11, -9.4), F(16, -3), F(24, -2), F(24, -30)], SKIN[0]);
  // (his brow in folds where it goes up)
  ([-1, 1] as const).forEach((s, i) => { const k = m.lines?.[i] ?? 0; for (let j = 0; j < k; j++) c.stroke(skin, [[2.4, -11.4], [7, -13], [11.4, -10.6]].map(([x, y]) => { const q = F(s * x, y - j * 2.6, 0.4); return [q[0], q[1], 1] as const; }), s < 0 ? SKIN[2] : SKIN[1], true); });
  c.on(skin, [F(-15, 3), F(-9, 6), F(-4, 7), F(-4.6, 11), F(-9, 13), F(-15, 10)], SKIN[4]);
  // (between his brows, at his eyes' corners: he is old)
  const thin = (m0: Mask | null, ps: readonly P2[], w: number, tone: string): void => { c.stroke(m0, ps.map((q, i) => [q[0], q[1], i === 0 || i === ps.length - 1 ? w * 0.5 : w] as const), tone, true); };
  // the hollows his eyes lie in
  for (const s of [-1, 1]) c.on(skin, [F(s * 2, -4), F(s * 7, -7), F(s * 13, -5), F(s * 14.4, 1), F(s * 11, 4.6), F(s * 6, 5), F(s * 2.8, 3)], s < 0 ? SKIN[2] : SKIN[1]);
  c.on(skin, [F(-2.2, -4), F(-3.6, -4.6), F(-7, -3.2), F(-12, -2.4), F(-13.6, 0.4), F(-11.6, 3.4), F(-7, 4), F(-3.6, 3)], SKIN[1]);
  for (const s of [-1, 1]) { thin(skin, [F(s * 1.5, -9.6), F(s * 1.1, -7.4), F(s * 1.9, -5)], 0.9, s < 0 ? SKIN[2] : SKIN[1]); thin(skin, [F(s * 11.6, 5.4), F(s * 13, 6.4), F(s * 14, 8.6)], 0.8, s < 0 ? SKIN[3] : SKIN[2]); }
  c.on(skin, [F(-12.6, 6.6), F(-9.4, 7.6), F(-6.6, 8.4), F(-9, 9.6), F(-12.4, 9)], SKIN[5]);
  // eyes
  ([-1, 1] as const).forEach((s, i) => {
    const e = m.eye[i], X = (t: number): number => s * 7.4 + t * 4.6, yy = (t: number): number => 0.8 + (e.tilt ?? 0) * t * s;
    const bow = (t: number): number => (1 - t * t) * (e.slit ?? 0), up = (t: number): number => yy(t) - e.up * (1 - Math.abs(t) ** 4) - bow(t), lo = (t: number): number => yy(t) + e.low * (1 - t * t) - bow(t);
    const T = [-1, -0.6, 0, 0.6, 1], line = [...T.map((t) => F(X(t), up(t), 0.4, Math.abs(t) === 1 ? 1 : 0)), ...T.slice(1, -1).reverse().map((t) => F(X(t), lo(t), 0.4))];
    const ball = c.form(line, BURN[1]), g = F(s * 7.4 + e.gx, 0.7 + e.gy, 0.4);
    const disc = (rx: number, ry: number): P2[] => Array.from({ length: 12 }, (_, j) => [g[0] + Math.cos(j * 30 * D) * rx, g[1] + Math.sin(j * 30 * D) * ry]);
    if (e.slit) {
      const arc = (to: number, w: number, tone: string): Cut => c.stroke(ball, T.map((t) => { const q = F(X(t * to), (up(t * to) + lo(t * to)) / 2, 0.4); return [q[0], q[1], Math.abs(t) === 1 ? w * 0.5 : w] as const; }), tone, true);
      arc(1, 2.1, BURN[2]); arc(0.86, 1.5, BURN[3]); arc(0.6, 0.9, BURN[5]);
    } else {
      // (dark at its corners, burning in the middle, white-hot where he looks)
      for (const q of [-1, 1]) c.on(ball, [F(X(q * 1.4), -6, 0.4), F(X(q * 0.74), -5, 0.4), F(X(q * 0.6), 1, 0.4), F(X(q * 0.74), 7, 0.4), F(X(q * 1.4), 7, 0.4)], BURN[0], true);
      c.on(ball, disc(3.3, 2.6), BURN[2], true); c.on(ball, disc(2.3, 1.9), BURN[3], true); c.on(ball, disc(1.35, 1.25), BURN[5], true);
    }
    // (the lid, as far down as it hangs; its edge a dark line)
    const k = e.lid ?? 0, li = (t: number): number => up(t) * (1 - k) + lo(t) * k - (1 - Math.abs(t)) * 0.3;
    if (k > 0) c.form([...T.map((t) => F(X(t * 1.08), up(t) - 1.6 * (1 - Math.abs(t)) - 0.5, 1)), ...[...T].reverse().map((t) => F(X(t * 1.08), li(t), 1))], s < 0 ? SKIN[3] : SKIN[2]);
    c.stroke(null, T.map((t) => { const q = F(X(t * 1.1), (k > 0 ? li(t) : up(t)) - 0.6, 0.6); return [q[0], q[1], Math.abs(t) === 1 ? 1 : 1.5] as const; }), SKIN[0]);
    // (the bag under it, an old man's; or his cheek pushed up under it)
    if (e.slit) c.on(skin, [F(s * 2.6, 4), F(s * 5, 1.8), F(s * 9, 1.4), F(s * 14, 3.4), F(s * 14, 8), F(s * 8, 9), F(s * 4, 8)], s < 0 ? SKIN[4] : SKIN[3]);
    else c.stroke(skin, [-0.9, 0, 0.9].map((t) => { const q = F(X(t), lo(t * 0.8) + 1.7, 0.6); return [q[0], q[1], 1.6] as const; }), s < 0 ? SKIN[3] : SKIN[2]);
  });
  // the rim over it, turned back: its rolled top in the light, no line between it and the hood, which is the same cloth
  const n0 = (t: number): number => Math.round((far1 * t) / 10), roll = c.form(between(0.78, 1), TEAL[4], { kin: [hood] }), band = c.form(between(0, 0.8), TEAL[3], { ink: HOLLOW, kin: [hood, roll] }), S = (x: number, y: number): P2 => H(x, low(y), 5);
  const MID = [S(-9, -44), S(-10, -27), S(-2, -20), S(10, -14), S(17, -4), S(19, 10), S(16, 50), S(50, 50), S(50, -44)], DARK = [S(8, -44), S(7, -26), S(14, -17), S(20, -6), S(21, 8), S(18, 50), S(50, 50), S(50, -44)];
  c.on(roll, MID, TEAL[3]).on(roll, DARK, TEAL[2]); c.on(band, MID, TEAL[2]).on(band, DARK, TEAL[1]);
  c.on(band, between(-0.3, 0.1, 0, n0(4.4)), TEAL[2]);
  // the beard: broad locks from cheek to breast
  const off = F(0, 28, 2)[0] - bx;
  if (shrugs) c.form([[bx - 26, 104], [bx - 8, 100], [bx + 10, 100], [bx + 26, 104], [bx + 30, 140, 1], [bx - 30, 140, 1]], TEAL[2]);
  // (it hangs from his chin, wherever that is held; between lock and lock no line, only the one's shade and the other's light)
  const locks: Mask[] = [c.form([...[[-12, 12], [-9, 22], [9, 22], [12, 12]].map(([x, y]) => F(x, y, 1)), [bx + off * 0.7 + 14, 108], [bx + off * 0.5 + 15, 140, 1], [bx + off * 0.5 - 15, 140, 1], [bx + off * 0.7 - 14, 108]], SNOW[3], { ink: SNOW[0] })];
  const L = (from: readonly (readonly [number, number, number])[], end: readonly (readonly [number, number, number])[], tone: string, lit?: string, low?: string, part?: string): Mask => {
    const ps = [...from.map(([x, y, w]) => { const q = F(x, y, 2); return [q[0], q[1], w] as const; }), ...end.map(([x, y, w], i) => [bx + x + off * (0.8 - 0.25 * i), y, w] as const)];
    const f = c.form(lock(ps), tone, { ink: SNOW[0], kin: locks }); locks.push(f);
    if (lit) c.stroke(f, ps.map(([x, y, w]) => [x - w * 0.42, y, w * 0.62] as const), lit);
    if (low) c.stroke(f, ps.map(([x, y, w]) => [x + w * 0.46, y, w * 0.6] as const), low);
    if (part) c.stroke(f, ps.slice(1).map(([x, y, w], i) => [x - w * 0.12 + (i % 2 ? 0.8 : 0), y + 2, Math.min(1.1, w * 0.16) * (i === 0 ? 0.4 : 1)] as const), part);
    return f;
  };
  const far = L([[13, 4, 3], [14, 14, 8], [13, 26, 11]], [[17, 98, 13], [22, 113, 5], [24, 118, 1]], SNOW[2], undefined, SNOW[1], SNOW[3]);
  if (m.bare) L([[-13, 4, 3], [-14, 14, 8], [-13, 26, 10]], [[-9, 92, 6], [-5, 98, 1]], SNOW[4], undefined, SNOW[3]);
  else L([[-13, 4, 3], [-14, 14, 8], [-14, 26, 12]], [[-18, 98, 13], [-23, 111, 6], [-26, 117, 1]], SNOW[4], undefined, SNOW[3], SNOW[3]);
  L([[9, 18, 8], [9, 30, 13]], [[10, 106, 14], [14, 130, 8]], SNOW[3], undefined, SNOW[2], SNOW[2]);
  L([[-8, 18, 8], [-8, 30, 13]], [[m.bare ? -3 : -9, 106, 14], [m.bare ? -6 : -14, 130, 8]], SNOW[4], undefined, SNOW[3], SNOW[3]);
  L([[0, 21, 13], [0, 32, 14]], [[-1, 108, 13], [3, 136, 8]], SNOW[4], undefined, SNOW[3], SNOW[3]);
  // his mouth: a dark line and the lip under it
  const [ml, mr] = m.mouth ?? [0, 0];
  const under = c.form([F(-2.8, 21.4, 3), F(0, 20.8, 4), F(2.8, 21.4, 3), F(1.7, 23.1, 3), F(-1.7, 23.1, 3)], SKIN[3]);
  c.on(under, [F(0.4, 20, 4), F(4, 20, 3), F(4, 25, 3), F(-3, 25, 3), F(-1, 22.6, 4)], SKIN[2]);
  // the moustache, two great locks
  const [ll, lr] = m.lift ?? [0, 0];
  c.form([F(-8, 15, 3), F(8, 15, 3), F(6.4, 20.6, 4), F(0, 20.8, 5), F(-6.4, 20.6, 4)], SNOW[3]);
  const must = (s: number, lift: number): void => {
    // (a loose end off its bow, the lock itself, its shade below, two partings along it)
    const e = [F(s * 7, 17.4 - lift * 0.4, 5), F(s * 13.4, 21.6 - lift, 4), F(s * 17.6, 29 - lift * 1.7, 2), F(s * 18.4, 34 - lift * 1.9, 1)], ew = [5, 4.6, 2.8, 0.2];
    const g = c.form(lock(e.map((q, i) => [q[0], q[1], ew[i]] as const)), s < 0 ? SNOW[4] : SNOW[3], { ink: SNOW[1], kin: [far] }); c.stroke(g, e.map((q, i) => [q[0], q[1] + ew[i] * 0.44, ew[i] * 0.5] as const), s < 0 ? SNOW[3] : SNOW[2]);
    const ps = [F(s * 0.2, 16.2, 6), F(s * 5.2, 16.8 - lift * 0.3, 6), F(s * 10.6, 21 - lift * 0.8, 5), F(s * 13.6, 30 - lift * 1.4, 3), F(s * 12.6, (m.bare && s < 0 ? 32 : 40) - lift * 1.8, 2)], w = [6.4, 7.4, 8, 5.4, 0.2];
    const f = c.form(lock(ps.map((q, i) => [q[0], q[1], w[i]] as const)), s < 0 ? SNOW[5] : SNOW[4], { ink: SNOW[1], kin: [g] });
    c.stroke(f, ps.map((q, i) => [q[0] + (s < 0 ? w[i] * 0.3 : w[i] * 0.36), q[1] + w[i] * 0.42, w[i] * 0.52] as const), s < 0 ? SNOW[3] : SNOW[2]);
    c.stroke(f, ps.slice(1).map((q, i) => [q[0] - s * w[i + 1] * 0.02, q[1] + w[i + 1] * 0.04, [0.3, 1, 1.1, 0.3][i]] as const), s < 0 ? SNOW[3] : SNOW[3]);
    c.stroke(f, ps.slice(0, 4).map((q, i) => [q[0] + s * w[i] * 0.2, q[1] - w[i] * 0.18, [0.2, 0.8, 0.9, 0.2][i]] as const), s < 0 ? SNOW[4] : SNOW[5]);
  };
  must(1, lr); must(-1, ll);
  const lip = [F(-4.6, 21.4 - ml * 1.4, 4), F(-2, 21 - ml * 0.4, 5), F(2, 21 - mr * 0.4, 5), F(4.6, 21.4 - mr * 1.4, 4)]; c.stroke(null, lip.map((q, i) => [q[0], q[1], i % 3 ? 1.1 : 0.6] as const), SKIN[0], true);
  // the nose
  const nose = c.form([F(-1.8, -5, 2), F(1.8, -5, 2), F(2.6, 3, 5), F(4.4, 11, 5), F(4.2, 14.4, 4), F(0, 16.4, 8), F(-4.2, 14.4, 4), F(-4.4, 11, 5), F(-2.6, 3, 5)], SKIN[4], { ink: SKIN[1], sides: 'low' });
  c.on(nose, [F(1, -6, 3), F(1.2, 5, 7), F(2, 11, 9), F(1.6, 18, 8), F(9, 18, 4), F(7, -6, 2)], SKIN[2]);
  c.on(nose, [F(-6, 14, 4), F(0, 14.6, 9), F(6, 14, 4), F(5, 19, 4), F(-5, 19, 4)], SKIN[1]);
  c.on(nose, [F(-1.6, 9, 8), F(-0.2, 8.6, 9), F(0.4, 11.2, 10), F(-1.4, 11.8, 9)], SKIN[5], true);
  thin(nose, [F(-0.7, -3.4, 4), F(-0.6, 1, 6), F(-0.4, 5.6, 7.4)], 1, SKIN[5]);
  thin(nose, [F(-3.4, 14.9, 5), F(-2.4, 15.3, 6.4), F(-1.4, 15.2, 7.4)], 1.2, SKIN[0]); thin(nose, [F(1.6, 15.2, 7.4), F(2.6, 15.3, 6.4), F(3.6, 14.9, 5)], 1.2, SKIN[0]);
  // the brows
  ([-1, 1] as const).forEach((s, i) => {
    const b = m.brow[i], w = b.w ?? 5.4, ps = [F(s * b.in[0], b.in[1], 4), F(s * b.mid[0], b.mid[1], 5), F(s * b.out[0], b.out[1], 5), F(s * b.tuft[0], b.tuft[1], 7)], ws = [w * 0.78, w, w * 0.84, 0.3], [lit, low, hair] = s < 0 ? [SNOW[5], SNOW[3], SNOW[4]] : [SNOW[4], SNOW[2], SNOW[5]];
    // (a tuft that stands off above, one that hangs below; then the brow itself)
    c.form(lock([[ps[1][0], ps[1][1] - 0.4, w * 0.8], [(ps[1][0] + ps[2][0]) / 2, (ps[1][1] + ps[2][1]) / 2 - 1.4, w * 0.62], [ps[2][0] + s * 2.2, ps[2][1] - 3, 0.3]]), low, { ink: SKIN[1], sides: 'low', kin: [open] });
    if (b.tuft[1] - b.out[1] < 5) c.form(lock([[ps[2][0] - s * 2, ps[2][1], w * 0.7], [ps[2][0] + s * 0.6, ps[2][1] + 2.4, w * 0.46], [ps[2][0] + s * 1.4, ps[2][1] + 5.6, 0.3]]), low, { ink: SKIN[1], sides: 'low', kin: [open] });
    const f = c.form(lock(ps.map((q, j) => [q[0], q[1], ws[j]] as const)), lit, { ink: SKIN[1], sides: 'low', kin: [open] });
    c.stroke(f, ps.map((q, j) => [q[0], q[1] + ws[j] * 0.42, ws[j] * 0.5] as const), low);
    c.stroke(f, ps.slice(0, 3).map((q, j) => [q[0] + s * 2.4, q[1] - ws[j] * 0.04, [0.3, 0.9, 0.3][j]] as const), hair === lit ? low : hair);
  });
  c.calm(12);
  // his runes, worked into the rim: they stand along it, bend and shorten with it; the third goes over its edge. On his brow two flat wedges, tip to tip: the hourglass
  const run = [0]; for (let i = 1; i <= far1; i++) run.push(run[i - 1] + Math.hypot(inner[i][0] + outer[i][0] - inner[i - 1][0] - outer[i - 1][0], inner[i][1] + outer[i][1] - inner[i - 1][1] - outer[i - 1][1]) / 2);
  ([[0, 2.2, 0.4], [1, 3.7, 0.4], [2, 6.3, 0.12], [3, 7.8, 0.4]] as const).forEach(([k, t, mid]) => {
    const right = t > 5, s0 = run[n0(t)], at = (u: number, v: number): P2 | null => { const S = s0 + (right ? -u : u); let i = n0(t); while (i < far1 && run[i] < S) i++; while (i > 0 && run[i] > S) i--; const w = mid + (right ? v : -v) / 8; return w < 0 || w > 1 ? null : strip(i, w); };
    c.stitch(band, at, twice(GLYPH[RUNES[k]]), 6, (q) => (q === 'o' ? (right ? BURN[4] : BURN[5]) : right ? BURN[2] : BURN[3]), BURN[2]);
  });
  const gy = m.glass ?? -12.4; for (const s of [-1, 1]) c.on(skin, [F(-2.5, gy + s * 2.9, 0.6, 1), F(2.5, gy + s * 2.9, 0.6, 1), F(2.1, gy + s * 1.9, 0.6, 1), F(0.3, gy + s * 0.2, 0.6, 1), F(-0.3, gy + s * 0.2, 0.6, 1), F(-2.1, gy + s * 1.9, 0.6, 1)], BURN[2], true);
  const body = c.forms;
  m.hand?.(c);
  // the portal's light on the side where it stands
  const lit = [hood, band, ...(mantle0 ? [mantle0] : [])], past = (m.held.at[0] + 14) * FINE;
  const top = WINDOW.y + 4;
  c.edge(lit, 1, 0, BURN[0], m.glow ? 11 : 4, past, true, top); if (m.glow) c.edge(lit, 1, 0, BURN[1], 6, past, true, top);
  c.edge(lit, 1, 0, BURN[2], 2, past, true, top);
  if (m.glow) c.edge([far], 1, 0, BURN[2], 2, past, false);
  return c.frame(WINDOW.x, WINDOW.x + WINDOW.w, body).out();
}

/** What lies behind him: the night, and of his ring two stones, a near one and a far one. As large as the window. */
export function talkGround(): Px {
  const w = 81, h = 90, c = new Cut(WINDOW.w, WINDOW.h, FINE);
  c.form([[-1, -1, 1], [w + 1, -1, 1], [w + 1, h + 1, 1], [-1, h + 1, 1]], '#0a0a2a');
  const near = c.form([[-6, h + 4, 1], [-5, 30], [-3, 12, 1], [5, 3, 1], [13, 8, 1], [17, 26], [21, h + 4, 1]], '#171a4c');
  c.on(near, [[-8, 40], [-4, 10], [5, 0], [8, 6], [4, 20], [5, h + 6], [-8, h + 6]], '#232a68');
  const off = c.form([[60, h + 4, 1], [66, 30], [70, 14, 1], [77, 9, 1], [84, 16, 1], [88, h + 4, 1]], '#10123e');
  c.on(off, [[76, 4], [74, 20], [73, h + 6], [96, h + 6], [96, 4]], '#0d0e34');
  return c.out();
}

const EVEN: Brow = { in: [2.2, -4.2], mid: [7.6, -5.8], out: [13.4, -5.6], tuft: [19.4, -2.4] };
const LEVEL: Brow = { in: [2, -4.4], mid: [7.6, -5.8], out: [13.4, -3.8], tuft: [19, 0] };
const HIGH: Brow = { in: [2.4, -7.6], mid: [7.6, -13.4], out: [13.6, -11.6], tuft: [19.4, -7] };
const PRESSED: Brow = { in: [2, -2.6], mid: [7.8, -4.8], out: [13.6, -4.4], tuft: [19, 0.4] };
const HELPLESS: Brow = { in: [2.4, -10.6], mid: [7.4, -10.4], out: [13, -6.4], tuft: [17.6, -0.6] };

type Dot = readonly [number, number];
/** A finger: from its root to its tip, `bow`: how far its middle lies off the straight line (to the left of its way). */
function finger(c: Cut, a: Dot, b: Dot, wide: number, bow: number, joints: readonly number[] = [0.36, 0.7]): Mask {
  const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy), m: Dot = [a[0] + dx * 0.52 + (dy / n) * bow, a[1] + dy * 0.52 - (dx / n) * bow];
  const f = c.form(lock([[a[0], a[1], wide], [m[0], m[1], wide * 1.02], [b[0] - (dx / n) * 1.2, b[1] - (dy / n) * 1.2, wide * 0.84], [b[0], b[1], wide * 0.44]]), SKIN[4], { ink: SKIN[1] });
  c.stroke(f, [[m[0], m[1] - wide * 0.2, 0.3], [(m[0] + b[0]) / 2, (m[1] + b[1]) / 2 - wide * 0.24, wide * 0.24], [b[0] - (dx / n) * 1.4, b[1] - (dy / n) * 1.4 - wide * 0.1, 0.3]], SKIN[5]);
  c.stroke(f, [[a[0] + 0.4, a[1] + wide * 0.44, wide * 0.5], [m[0] + 0.4, m[1] + wide * 0.44, wide * 0.5], [b[0] + 0.8, b[1] + wide * 0.36, wide * 0.4]], SKIN[3]);
  // (a crease at each joint)
  for (const q of joints) { const x = a[0] + dx * q + (dy / n) * bow * 0.9, y = a[1] + dy * q - (dx / n) * bow * 0.9; c.stroke(f, [[x + (dy / n) * wide * 0.3, y - (dx / n) * wide * 0.3, 0.7], [x - (dy / n) * wide * 0.4, y + (dx / n) * wide * 0.4, 0.7]], SKIN[2], true); }
  return f;
}
/** A sleeve's wide mouth and what comes up out of it: its middle at (x, y). */
function sleeve(c: Cut, x: number, y: number): void {
  const f = c.form([[x - 13, y + 1], [x - 4, y - 4], [x + 8, y - 3.4], [x + 15, y + 3], [x + 22, y + 34, 1], [x - 24, y + 34, 1], [x - 18, y + 10]], BLUE[3], { ink: BLUE[0] });
  c.on(f, [[x + 2, y - 6], [x + 5, y + 10], [x + 1, y + 34], [x + 40, y + 34], [x + 40, y - 6]], BLUE[2]);
  c.on(f, [[x - 14, y - 4], [x + 18, y - 4], [x + 16, y + 6], [x + 4, y + 8.6], [x - 8, y + 6.6], [x - 16, y + 4]], TEAL[3]);
  c.on(f, [[x + 6, y - 8], [x + 22, y - 6], [x + 18, y + 7], [x + 8, y + 8.6]], TEAL[2]);
  c.form([[x - 10.6, y + 1.4], [x - 3, y - 1.8], [x + 7, y - 1.4], [x + 12.6, y + 3], [x + 5, y + 5], [x - 5, y + 4.4]], BLUE[0]);
}
/** An open hand, palm up, let go to the side: `s` -1 his right (at the left of the picture), 1 his left; (x, y) the middle of the palm. His elbow is at his ribs, the forearm comes outward. */
function openHand(c: Cut, x: number, y: number, s: number): void {
  const X = (q: number): number => x - s * q, shut: readonly number[] = [0.4], cx = X(9.6), cy = y + 9.6;
  // (along the arm toward the hand, across it upward; the cuff's far lip, the narrow dark of its mouth)
  const P = (p: number, q: number, k?: number): P2 => [cx + s * 0.54 * p - s * 0.84 * q, cy - 0.84 * p - 0.54 * q, k], ring = (a: number, b: number): P2[] => Array.from({ length: 12 }, (_, i) => P(Math.cos(i * 30 * D) * b, Math.sin(i * 30 * D) * a));
  c.form(ring(9.6, 4), s < 0 ? TEAL[3] : TEAL[2], { ink: BLUE[0] }); c.form(ring(8.2, 2.7), BLUE[0]);
  // (thumb behind, then the fingers from the far one to the near one: long, loose, their ends coming up)
  const thumb = finger(c, [X(2), y - 2], [X(-5), y - 11.4], 4.8, s * -1.6, shut);
  const four = [finger(c, [X(-4), y - 2.6], [X(-15.6), y - 7.8], 4.2, s * -2, shut), finger(c, [X(-4.6), y - 0.8], [X(-18), y - 4], 4.4, s * -2.2, shut), finger(c, [X(-4.4), y + 1], [X(-17), y + 0.6], 4.4, s * -2.4, shut), finger(c, [X(-3.4), y + 2.8], [X(-14), y + 4.4], 4, s * -2.2, shut)];
  const palm = c.form([[X(-6), y - 2], [X(-2), y - 4.4], [X(4), y - 4.8], [X(8.6), y - 2.6], [X(13.4), y + 2.6], [X(18.6), y + 12, 1], [X(8.6), y + 18, 1], [X(4.6), y + 11.4], [X(1.8), y + 7.4], [X(-1.6), y + 5.4], [X(-5.6), y + 3]], SKIN[4], { ink: SKIN[1], kin: [thumb, ...four] });
  c.on(palm, [[X(-5), y - 0.6], [X(0), y - 2.8], [X(4.4), y - 1.4], [X(4), y + 1.6], [X(-1), y + 2.2]], SKIN[3]);
  c.stroke(palm, [[X(1), y - 4, 0.6], [X(3), y - 1, 1], [X(5.6), y + 4, 0.8], [X(8), y + 7.4, 0.3]], SKIN[2], true);
  c.on(palm, [[X(-7), y + 3.2], [X(-1), y + 3.8], [X(3), y + 6.4], [X(7.4), y + 10.4], [X(11.4), y + 18], [X(4), y + 20], [X(-9), y + 7]], SKIN[2]);
  if (s > 0) c.on(palm, [[X(10), y - 4], [X(9.6), y + 1], [X(15), y + 7], [X(20), y + 13], [X(24), y + 8], [X(18), y - 4]], SKIN[3]);
  c.stroke(palm, [[X(5), y - 3.8, 0.4], [X(9), y - 1, 1.5], [X(13), y + 3, 0.4]], s < 0 ? SKIN[5] : SKIN[4]);
  // the sleeve before it: its near lip lies across the wrist, thick; behind it the cloth in two folds down to the elbow
  const lip = [P(0.6, 9.6), P(-1.8, 7.4), P(-3.2, 2.8), P(-3.4, -2.8), P(-1.8, -7.4), P(0.6, -9.6)];
  const f = c.form([...lip, P(-7, -10.6), P(-15, -11.6), P(-34, -15, 1), P(-34, 7, 1), P(-15, 8.8), P(-7, 9.6)], s < 0 ? BLUE[3] : BLUE[2], { ink: BLUE[0] });
  c.on(f, [P(-5, 0), P(-14, 1.4), P(-36, 2), P(-36, s < 0 ? -20 : 20), P(-5, s < 0 ? -20 : 20)], s < 0 ? BLUE[2] : BLUE[1]);
  c.stroke(f, [P(-9, 9.6), P(-11.6, 4), P(-11, -3)].map((q, i) => [q[0], q[1], [0.4, 2, 0.4][i]] as const), s < 0 ? BLUE[1] : BLUE[0]);
  c.stroke(f, [P(-13.6, -10.6), P(-15.6, -4), P(-14.4, 3)].map((q, i) => [q[0], q[1], [0.4, 2.2, 0.4][i]] as const), s < 0 ? BLUE[1] : BLUE[0]);
  const cuff = c.form([...lip, P(-3.2, -10.4), P(-6, -7.8), P(-7.6, -2.8), P(-7.4, 2.8), P(-6, 7.8), P(-3.2, 10.2)], s < 0 ? TEAL[3] : TEAL[2], { ink: BLUE[0], kin: [] });
  c.stroke(cuff, lip.map((q, i) => { const e = P(-1, 0), o = P(0, 0); return [q[0] + (e[0] - o[0]) * 0.8, q[1] + (e[1] - o[1]) * 0.8, i === 0 || i === 5 ? 0.6 : 1.7] as const; }), s < 0 ? TEAL[4] : TEAL[3]);
  c.on(cuff, s < 0 ? [P(1, -5), P(-9, -4), P(-9, -14), P(2, -14)] : [P(1, 5), P(-9, 4), P(-9, 14), P(2, 14)], s < 0 ? TEAL[2] : TEAL[1]);
}
/** His hand at his beard: thumb to one side of it, first finger to the other, the rest curled under: (x, y) the middle of the fist. */
function atBeard(c: Cut, x: number, y: number): void {
  sleeve(c, x - 11, y + 13);
  const wrist = c.form(lock([[x - 11, y + 17, 9], [x - 6, y + 7, 9], [x - 1, y + 1, 10]]), SKIN[4], { ink: SKIN[1] });
  c.stroke(wrist, [[x - 6, y + 17, 5], [x - 1.4, y + 8, 5]], SKIN[2]);
  finger(c, [x + 4, y - 1], [x + 11, y - 15], 5.2, 1.6);
  const fist = c.form([[x - 7, y - 1], [x - 3, y - 5], [x + 4, y - 5], [x + 8.6, y - 1.6], [x + 9, y + 4], [x + 6, y + 9], [x - 1, y + 9.6], [x - 6, y + 5]], SKIN[4], { ink: SKIN[1] });
  c.on(fist, [[x - 6, y + 5], [x + 2, y + 4], [x + 12, y - 3], [x + 12, y + 12], [x - 8, y + 12]], SKIN[3]);
  finger(c, [x + 7.6, y + 1.6], [x - 3, y + 2.6], 4.8, 0.4, []); finger(c, [x + 6.6, y + 6], [x - 2, y + 7], 4.6, 0.4, []);
  finger(c, [x - 5, y - 1], [x - 8, y - 14], 5.6, -1.6);
  // (the ball of the thumb runs over into the hand)
  c.stroke(null, [[x - 5.4, y - 2.4, 3.8], [x - 4.8, y + 0.6, 4.4], [x - 3.6, y + 3, 1]], SKIN[4]);
  c.on(fist, [[x - 1, y - 4.4], [x + 3, y - 4.6], [x + 6.4, y - 2], [x + 4, y - 2.4], [x, y - 3]], SKIN[5]);
}
/** One look of his, painted: FACE_W by FACE_H dots, the panel's window at WINDOW in it. */
export function talkFace(look: Look): Px {
  const e: Eye = { up: 1.7, low: 2.3, gx: 0, gy: 0 };
  switch (look) {
    case 'brow': return paint({ held: { yaw: 14, nod: 1, roll: -13, at: [50, 71] }, peak: [5, 7], tip: 12, body: 54, brow: [HIGH, PRESSED], eye: [{ ...e, up: 2.8 }, { ...e, up: 1, low: 1.8 }], lines: [2, 0], mouth: [0, 1.4], lift: [0, 2] });
    case 'sidelong': return paint({ held: { yaw: -24, nod: 1, roll: -11, at: [45, 70] }, peak: [0, 7], tip: 12, body: 48, brow: [{ ...EVEN, in: [2.2, -6.6], mid: [7.6, -8.4] }, { ...HIGH, in: [2.4, -7], mid: [7.6, -10], out: [13.4, -8] }], eye: [{ ...e, up: 2, gx: 2.4 }, { ...e, up: 2.2, gx: 3 }], glow: 1 });
    case 'shrug': return paint({ held: { yaw: 3, nod: 5, roll: 12, at: [51, 71] }, peak: [-7, 2], body: 53, shoulders: [-24, -21], brow: [HELPLESS, HELPLESS], eye: [{ ...e, up: 1.9, lid: 0.3 }, { ...e, up: 1.9, lid: 0.3 }], lines: [1, 1], mouth: [-2.4, -2.4], bare: true, hand: (c) => { openHand(c, 27, 100, -1); openHand(c, 78, 101, 1); } });
    case 'sizes': return paint({ held: { yaw: -7, nod: 15, roll: 3, at: [49, 68] }, peak: [-2, 3.6], tip: 11, brow: [PRESSED, { ...HIGH, mid: [7.6, -10], out: [13.4, -8.4], tuft: [19, -4] }], eye: [{ ...e, up: 2, low: 2.8, gy: 2, lid: 0.55 }, { ...e, up: 2.2, low: 2.8, gy: 2, lid: 0.5 }], lines: [0, 1], hand: (c) => atBeard(c, 50, 104) });
    case 'pleased': return paint({ held: { yaw: 7, nod: -9, roll: 6, at: [52, 68] }, brow: [{ ...EVEN, mid: [7.6, -8.4], in: [2.2, -5.6] }, { ...EVEN, mid: [7.6, -8.4], in: [2.2, -5.6] }], eye: [{ ...e, up: 1, low: 1, slit: 2.4 }, { ...e, up: 1, low: 1, slit: 2.4 }], lift: [6, 1], mouth: [2, 0] });
    default: return paint({ held: { yaw: 0, nod: 17, roll: 0, at: [52, 73] }, peak: [0, 2.4], tip: 5, rim: 3, glass: -10.6, brow: [LEVEL, LEVEL], eye: [{ ...e, up: 1.9, gy: -0.7, lid: 0.14 }, { ...e, up: 1.9, gy: -0.7, lid: 0.14 }] });
  }
}
