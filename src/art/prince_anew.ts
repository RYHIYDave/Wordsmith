// THE PRINCE PAINTED ANEW: floor 17's boss, the same man: a black flower with a red heart. A solid of flat pieces under one light (art/anew_solid.ts).
// How he MOVES, his coat's cloth and the grey that runs out of him: art/prince_anew_moves.ts. What he sends out: art/prince_anew_fx.ts. The bake:
// tools/prince_anew_bake.ts. In the game behind PRINCE_ANEW (godot/scripts/prince_anew.gd), off.
//   HIS COAT is his outline: black velvet, tight at the waist, very full in the skirt, cut in four panels to the calf, lined in scarlet. Velvet drinks the
//   light: its faces are nearly black, and every edge of a fold is one thin cold line. HIS MASK is polished gold, a whole face, too wide a smile: the
//   lightest thing in the hall. His bonnet's plume is long and scarlet and always behind him. THE RAPIER is a line of light as long as his leg.
import { rgba } from '../engine/px';
import { Px } from '../engine/px';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { RGB } from './anew_solid';
import { edge, hash } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import type { MobCanvas } from './new_mobs3';
import { stage } from './skin';
import type { PaintView, Stage } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { Rot, Skeleton, V3 } from './skeleton';
import { BLADE, COLS, DIES, HATROOT, PA_BODY, PANELS, ROWS, bonesAt, clamp, panelWide, smooth } from './prince_anew_moves';
import type { PaFrame, Puff } from './prince_anew_moves';

const B = PA_BODY, D = Math.PI / 180;
/** His hat's and his collar's size, by his head's. */
const HK = 0.74;
/** His canvas, and the point on it that stands on the floor. */
export const PA_CANVAS = { w: 460, h: 400, ax: 230, ay: 250 };

// --- seven tones each, darkest first ---------------------------------------------------------------------------------------------------------------------
export const VELVET7 = ramp7('#070510', '#0d0a1c', '#16122e', '#262148', '#454878', '#7f93c4', '#c6dcf4');
export const SCARLET7 = ramp7('#22081e', '#4a0b22', '#861222', '#b81a1e', '#dc2f24', '#f8583a', '#ffa070');
export const GOLD7 = ramp7('#2a1232', '#5c2a30', '#985618', '#d08f22', '#f4c844', '#ffec96', '#fffce6');
/** The mask's own: a spot of white, yellow, brown, violet. */
export const MASK7 = ramp7('#25113c', '#4c2348', '#884a2a', '#c98a1e', '#efbe36', '#ffe88c', '#fffdee');
const BOOT7 = ramp7('#060510', '#0c0b1a', '#17162e', '#2a2b4e', '#4a5278', '#7484ac', '#a8bcdc');
const STEEL7 = ramp7('#343054', '#5a5a80', '#8c90b0', '#b8c0d6', '#dce4f0', '#f4faff', '#ffffff');
const KID7 = ramp7('#2e2848', '#524a6a', '#807a94', '#aaa6b6', '#d0ccd4', '#ece8ea', '#ffffff');
export const FOG7 = ramp7('#1e1a34', '#332e4c', '#504a68', '#716b88', '#9690a8', '#bcb8c8', '#e2e0e8');
const BLACK = ramp7('#07040c', '#07040c', '#0a0510', '#0a0510', '#0c0612', '#0c0612', '#0c0612');
const DULL = ramp7('#3a1030', '#5c1c44', '#8a2c5c', '#b04474', '#cc5c8a', '#e07ca0', '#ff9cb8');

export const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => { let p = add(c, mul(x, a)); if (y) p = add(p, mul(y, b)); if (z) p = add(p, mul(z, d)); return p; };
const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
export const spinAbout = (v: V3, k: V3, deg: number): V3 => { const c = Math.cos(deg * D), s = Math.sin(deg * D); return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c))); };

export interface Stuffs { gold: number; black: number; dull: number; inside: number }
/**
 * THE MASK: a long, beautiful, cruel face of polished gold, on its own lines (`f` out of it, `l` its left, `u` up), `k` its size (1: his own, not a sixth
 * of him): a narrow oval, a high brow, cheekbones, a straight nose, heavy lids half over dark holes, the lips shut in a thin smile that goes a finger too
 * far on both sides. `crack`: split so far, from the smile upward. `glow`: how lit its eyes are.
 */
export function maskSolid(b: Solid7, name: string, m: Stuffs, c: V3, f: V3, l: V3, u: V3, k = 1, crack = 0, glow = 0, NR = 12, NC = 10): void {
  const W = 4.6 * k, H = 7.0 * k, fine = NR > 20, soft = fine ? 1 : 0.3;
  const bump = (d: number): number => (d >= 1 ? 0 : (1 - d * d) ** 2);
  // (its outline: the high brow, the cheekbones its widest, long hollow cheeks, a fine chin)
  const half = (z: number): number => (z > 0.05 ? Math.sqrt(Math.max(0, 1 - ((z - 0.05) / 0.97) ** 2.3)) : 1 - 0.6 * ((0.05 - z) / 1.05) ** 1.7) * (z < -0.93 ? 0.8 : 1);
  const deep = (y: number, z: number): number => {
    const a = Math.abs(y);
    const nose = bump(a / 0.2) * (z < 0.3 && z > -0.24 ? 0.2 + 0.62 * clamp((0.3 - z) / 0.5) : z >= 0.3 ? 0.2 * clamp((0.5 - z) / 0.2) : 0);
    const cheek = 0.2 * bump(Math.hypot((a - 0.62) / 0.36, (z - 0.02 - 0.2 * (a - 0.6)) / 0.2)), hollow = -0.16 * bump(Math.hypot((a - 0.6) / 0.34, (z + 0.36) / 0.24));
    const brow = 0.16 * bump(Math.hypot((a - 0.42) / 0.5, (z - 0.4) / 0.12)), sock = -0.2 * bump(Math.hypot((a - 0.42) / 0.34, (z - 0.2) / 0.17));
    const lips = 0.1 * bump(Math.hypot(y / 0.42, (z + 0.47) / 0.13)), chin = 0.17 * bump(Math.hypot(y / 0.34, (z + 0.84) / 0.2));
    return 1.02 - 0.72 * y * y - 0.26 * z * z + nose * (fine ? 1 : 0.6) + (cheek + hollow + brow + sock + lips + chin) * soft;
  };
  const P = (y: number, z: number): V3 => at3(c, f, (deep(y, z) * 4.7) * k, l, y * W, u, z * H);
  const paint = (q: number, v: number, t: number): number | readonly [number, number] => {
    const z = 1 - 2 * q, y = (2 * v - 1) * half(z), a = Math.abs(y);
    if (crack > 0.01) {
      const line = y + 0.1 - 0.12 * Math.sin(z * 9) - 0.07 * Math.sin(z * 23), up = -0.44 + 1.5 * crack, fork = z > 0.3 ? y - 0.05 - 0.75 * (z - 0.3) + 0.06 * Math.sin(z * 31) : 9;
      if (z > -0.44 && z < up && (Math.abs(line) < 0.07 + 0.05 * crack || (Math.abs(fork) < 0.07 && crack > 0.5))) return [m.black, 1];
    }
    // (small, its eyes and its lips are laid dot by dot, below)
    if (!fine) return 0;
    // THE EYES: two dark holes, long, tilted up at their outer ends, a heavy lid come down half over each; something dull far back in them
    const ex = a - 0.43, ez = z - 0.17 - ex * 0.26, e = (ex / (fine ? 0.3 : 0.28)) ** 2 + (ez / (fine ? 0.16 : 0.2)) ** 2, lid = (fine ? 0.05 : 0.1) - 0.12 * ex;
    if (e < 1 && ez < lid) return Math.hypot(ex / 0.09, (ez + 0.03) / 0.05) < 1 && fine ? [m.dull, glow > 0.5 ? 6 : 3] : [m.black, 1];
    if (e < 1.05 && fine) return ez > lid + 0.1 ? -1 : Math.max(0, 4 - t);
    // THE LIPS, shut: one thin curved line, a finger too far on both sides and turned up at its ends; the under lip has the light on it
    const mz = fine ? -0.5 + 0.5 * a ** 2.1 : -0.53 + 0.46 * a * a, th = fine ? (k < 3 ? 0.046 : 0.026) * (1 - 0.5 * (a / 0.8) ** 3) : 0.105;
    if (a < 0.8 && Math.abs(z - mz) < th) return [m.black, 1];
    if (fine) {
      if (a < 0.4 && z < mz && z > mz - 0.085 * (1 - (a / 0.42) ** 2)) return 1;
      if (a < 0.36 && z > mz && z < mz + 0.06 * (1 - (a / 0.38) ** 2) * (a < 0.05 ? 0.6 : 1)) return -1;
      if (Math.abs(a - 0.83) < 0.035 && z > mz - 0.1 && z < mz + 0.12) return -1;
      if (a > 0.12 && a < 0.8 && Math.abs(z - (0.44 - 0.5 * (a - 0.5) ** 2 + 0.05 * a)) < 0.022 * (1.3 - a)) return -2;
      if (a > 0.05 && a < 0.13 && Math.abs(z + 0.22) < 0.025) return -3;
    }
    return 0;
  };
  // (polished: one small spot of white, over yellow and brown into violet on the side away from the light)
  const g = b.stuff({ ...b.stuffs[m.gold], ramp: MASK7, lift: fine ? -0.03 : 0.02, gain: fine ? 1.6 : 1.3, least: fine ? 1 : 3, gloss: fine ? 0.985 : 0.98, shine: 1, whole: fine ? undefined : 3, paint });
  const rows: V3[][] = Array.from({ length: NR + 1 }, (_, i) => { const z = 1 - (2 * i) / NR, w = Math.max(0.05, half(z)); return Array.from({ length: NC + 1 }, (_, j) => P((1 - (2 * j) / NC) * -w, z)); });
  b.loft(name, g, rows, { open: true, back: m.inside });
  if (!fine) {
    // two dark holes and one curved line: each laid on the very dots it is seen at, so that it never breaks up
    for (const sg of [1, -1]) for (const [y, z] of [[0.22, 0.12], [0.36, 0.12], [0.5, 0.15], [0.62, 0.2], [0.36, 0.23], [0.5, 0.25], [0.64, 0.29]]) b.dot(P(sg * y, z), m.black, 1, name, 0, 0, 4);
    for (let i = 0; i <= 26; i++) { const y = -0.72 + (1.44 * i) / 26; b.dot(P(y, -0.55 + 0.52 * y * y), m.black, 1, name, 0, 0, 4); }
  }
  // (its thickness, all round: a rolled rim)
  const rim: V3[] = [...rows.map((r) => r[0]), ...rows.map((r) => r[NC]).reverse()];
  const inn = rim.map((p) => at3(lerp3(p, c, 0.02), f, -1.2 * k));
  b.loft(`${name}rim`, m.gold, [rim, inn], { back: m.inside, dk: () => -0.1 });
}

/** The rapier: pommel, guard and point, from the grip `g` along `way`; `flex` bends the blade (its belly toward `belly`). */
export function rapierSolid(b: Solid7, m: { steel: number; gold: number; black: number }, g: V3, way: V3, across: V3, flex: number, glow: number): V3[] {
  const kn = norm(cross(way, across), [0, 0, 1]), guard = at3(g, way, 3.0), pts: V3[] = [];
  for (let i = 0; i <= 10; i++) { const k = i / 10; pts.push(at3(guard, way, BLADE * k * (1 - 0.1 * Math.abs(flex)), kn, flex * 13 * Math.sin(Math.PI * k))); }
  b.loft('blade', m.steel, along(pts.map((p, i) => ({ p, x: 0.95 - 0.055 * i, y: 0.95 - 0.055 * i })), kn, 4, 0), { cap: [true, true], dk: (i) => (glow > 0 ? 0.3 : 0) + (i % 3 === 1 ? -0.12 : 0.05) });
  b.loft('grip', m.black, along([-3.6, -1, 2.4].map((h) => ({ p: at3(g, way, h), x: 0.9, y: 0.9 })), kn, 5), { cap: [true, true] });
  b.ball('pommel', m.gold, at3(g, way, -4.6), mul(way, 1.6), mul(across, 1.4), mul(kn, 1.4), 3, 6);
  // (the swept hilt: a shell over the fist, a bow from it to the pommel, two arms across)
  b.loft('hilt', m.gold, [ring(at3(guard, way, 1.2), mul(across, 1.4), mul(kn, 1.4), 8), ring(guard, mul(across, 3.7), mul(kn, 3.7), 8), ring(at3(guard, way, -1.5), mul(across, 4.4), mul(kn, 4.4), 8)], { back: m.gold });
  for (const [o, w] of [[kn, 1], [add(mul(kn, 0.5), mul(across, 0.86)), 0.8]] as const) b.loft('hiltbow', m.gold, along([0, 0.3, 0.65, 1].map((q) => ({ p: at3(at3(guard, way, -1.5 - 6 * q), o as V3, 4.4 * Math.cos((q * Math.PI) / 2) ** 0.6 + 0.4), x: 0.62 * w, y: 0.62 * w })), across, 4));
  for (const sg of [1, -1]) b.loft('quillon', m.gold, along([1, 4, 7].map((q, i) => ({ p: at3(at3(guard, across, sg * q), way, i * i * 0.5 * sg), x: 0.8 - i * 0.12, y: 0.8 - i * 0.12 })), way, 4), { cap: [true, true] });
  return pts;
}

/** A gloved hand: a fist (`open` 0) or a long open hand, palm toward `n`. */
function hand(b: Solid7, name: string, m: number, w: V3, d: V3, n: V3, side: number, open: number, k = 1): void {
  const a = norm(cross(n, d));
  if (open < 0.3) {
    b.block(`${name}p`, m, at3(w, d, 1.0), mul(d, 2.3 * k), mul(a, 2.1 * k), mul(n, 1.7 * k));
    for (let i = 0; i < 2; i++) b.block(`${name}f${i}`, m, at3(at3(w, d, 1.2), n, 1.9 * k, a, (i - 0.5) * 2.2 * k), mul(d, 1.6 * k), mul(a, 0.95 * k), mul(n, 0.8 * k), 0.05);
    return;
  }
  b.loft(`${name}p`, m, [ring(w, mul(a, 1.5 * k), mul(n, 1.1 * k), 6), ring(at3(w, d, 2.6 * k), mul(a, 2.3 * k), mul(n, 1.0 * k), 6), ring(at3(w, d, 4.0 * k), mul(a, 2.0 * k), mul(n, 0.8 * k), 6)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const s = (i - 1.5) / 1.5, dir = norm(at3(d, a, s * 0.42, n, 0.16)), L = [4.0, 5.0, 4.8, 3.6][i] * k, p0 = at3(at3(w, d, 3.8 * k), a, s * 1.6 * k), p1 = at3(p0, dir, L * 0.55), p2 = at3(p1, norm(at3(dir, n, 0.35 + 0.25 * i * 0.3)), L * 0.5);
    b.loft(`${name}f${i}`, m, along([p0, p1, p2].map((p, j) => ({ p, x: (0.85 - j * 0.16) * k, y: (0.85 - j * 0.16) * k })), n, 4, 45), { cap: [true, true] });
  }
  const t0 = at3(at3(w, d, 0.8 * k), a, side * 1.6 * k);
  b.loft(`${name}t`, m, along([t0, at3(t0, a, side * 1.9 * k, d, 1.7 * k), at3(t0, a, side * 2.5 * k, d, 3.6 * k)].map((p, j) => ({ p, x: (0.95 - j * 0.2) * k, y: (0.95 - j * 0.2) * k })), n, 4, 45), { cap: [true, true] });
}

/** A thing that has left him: thrown from `p` at `v`, turning about `k` at `w` degrees a second, till it lies `rest` over the floor. */
const thrown = (p: V3, v: V3, t: number, rest: number): { p: V3; k: number } => {
  const g = 460, T = (v[2] + Math.sqrt(Math.max(0, v[2] ** 2 + 2 * g * Math.max(0, p[2] - rest)))) / g, u = Math.min(t, T);
  return { p: [p[0] + v[0] * u, p[1] + v[1] * u, Math.max(rest, p[2] + v[2] * u - (g * u * u) / 2)], k: T > 0 ? u / T : 1 };
};

export interface Told {
  /** The rapier not in his hand; the left hand open, whichever way (the palm). */
  bare?: boolean;
  palm?: V3 | null;
  rpalm?: V3 | null;
  /** A second mask lying on his open left palm (the way it looks), how great. */
  gift?: V3 | null;
  giftBig?: number;
  /** Seen close: the mask in its whole fineness. */
  fine?: boolean;
}
/** Him as a solid; `lie`-ing down and all. */
export function build(fr: PaFrame, told: Told = {}, flat = false): { b: Solid7; tip: V3; eyes: V3[]; blade: V3[] } {
  const { s, x, cloth, m } = fr;
  const b = new Solid7();
  b.fire = SCARLET7;
  const velvet = b.stuff({ ramp: VELVET7, gain: 1.0, lift: -0.165, hem: 5, whole: 4 });
  const skirt = b.stuff({ ramp: VELVET7, gain: 1.05, lift: -0.155, hem: 5, whole: 3 });
  const lining = b.stuff({ ramp: SCARLET7, gain: 1.2, lift: 0.0, whole: 4 });
  const red = b.stuff({ ramp: SCARLET7, gain: 1.15, lift: 0.06, whole: 3 });
  const plumeM = b.stuff({ ramp: SCARLET7, gain: 1.3, lift: 0.03, edge: true });
  const gold = b.stuff({ ramp: GOLD7, gain: 1.45, lift: 0.17, gloss: 0.95, shine: 1, whole: 3, least: 2 });
  const trim = b.stuff({ ramp: GOLD7, gain: 1.2, lift: 0.1, bold: 1.5 });
  const boot = b.stuff({ ramp: BOOT7, gain: 1.25, lift: -0.12, hem: 4, whole: 3 });
  const steel = b.stuff({ ramp: STEEL7, gain: 1.0, lift: 0.3, bold: 4 });
  const kid = b.stuff({ ramp: KID7, gain: 1.3, lift: 0.13, bold: 1.5 });
  const black = b.stuff({ ramp: BLACK, takes: 0 });
  const dull = b.stuff({ ramp: DULL, takes: 0, paint: (_u, _v, t) => -t + 3 });
  const inside = b.stuff({ ramp: GOLD7, gain: 0.6, lift: -0.24 });
  const fog = b.stuff({ ramp: FOG7, gain: 1.0, lift: 0.06, soft: 0.9 });
  const M: Stuffs = { gold, black, dull, inside };
  void flat;
  const lie = x.lie, gone = x.gone > 0.55;
  // (THE EMPTY COAT LIES DOWN: its hem stays, all over it sinks and goes back from it, flattening as it comes)
  const away = norm([-0.62, 0.78, 0] as V3);
  const L = (p: V3): V3 => {
    if (lie <= 0) return p;
    const a = lie * 86 * D, o = dot(sub(p, s.pelvis), away), side = sub(sub(p, [s.pelvis[0], s.pelvis[1], 0]), add(mul(away, o), [0, 0, p[2]]));
    const thin = 1 - 0.72 * lie, h = p[2] * (1 - 0.22 * lie) - 6 * lie * (1 - lie);
    return add(add([s.pelvis[0], s.pelvis[1], 0], mul(side, 1 + 0.16 * lie)), add(mul(away, o * thin * Math.cos(a) + h * Math.sin(a) + o * 0.1 * lie), [0, 0, Math.max(0.7, h * Math.cos(a) - o * thin * Math.sin(a) + 1.6 * lie)]));
  };
  const lofty = (name: string, mm: number, rings: V3[][], o: Parameters<Solid7['loft']>[3] = {}): void => b.loft(name, mm, rings.map((r) => r.map(L)), o);

  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips, [ff, fl, fu] = s.face;
  // --- HIS LEGS: long black boots to the middle of the thigh, a turned top, a heel; scarlet above them ---------------------------------------------------
  if (!gone) for (const S of ['L', 'R'] as const) {
    const hip = S === 'L' ? s.hipL : s.hipR, kn = S === 'L' ? s.kneeL : s.kneeR, an = S === 'L' ? s.ankleL : s.ankleR, he = S === 'L' ? s.heelL : s.heelR, to = S === 'L' ? s.toeL : s.toeR;
    const ahead = norm(sub(to, he)), th = norm(sub(kn, hip)), sh = norm(sub(an, kn));
    b.loft(`thigh${S}`, red, along([{ p: hip, x: 4.4, y: 4.2 }, { p: lerp3(hip, kn, 0.5), x: 3.9, y: 3.7 }], ahead, 6, 30), { cap: [true, true], dk: () => -0.08 });
    b.loft(`top${S}`, boot, along([{ p: lerp3(hip, kn, 0.42), x: 5.0, y: 4.8 }, { p: lerp3(hip, kn, 0.66), x: 4.2, y: 4.0 }], ahead, 6, 30), { back: black, dk: () => 0.05 });
    b.loft(`boot${S}`, boot, along([{ p: lerp3(hip, kn, 0.5), x: 3.9, y: 3.7 }, { p: lerp3(hip, kn, 0.86), x: 3.4, y: 3.2 }, { p: at3(kn, th, 0.4), x: 3.5, y: 3.1, o: 0.3 }, { p: lerp3(kn, an, 0.3), x: 3.7, y: 3.3, o: -0.7 }, { p: lerp3(kn, an, 0.72), x: 2.5, y: 2.3, o: -0.2 }, { p: at3(an, sh, 0.6), x: 2.1, y: 2.0 }], ahead, 6, 30), { cap: [true, true] });
    // (the foot: narrow, a long toe; the heel a block of its own)
    const up = norm(cross(cross(ahead, [0, 0, 1]), ahead), [0, 0, 1]), sd = cross(up, ahead), F = (h: number, w: number, z0: number, z1: number): V3[] => [at3(he, ahead, h, sd, w, up, z0), at3(he, ahead, h, sd, w * 0.7, up, z1), at3(he, ahead, h, sd, -w * 0.7, up, z1), at3(he, ahead, h, sd, -w, up, z0)];
    b.loft(`foot${S}`, boot, [F(0.2, 1.5, 1.6, 4.4), F(3.4, 1.7, 1.3, 5.0), F(7.0, 2.1, 0.2, 3.2), F(10.2, 1.9, 0, 2.0), F(13.4, 0.5, 0.2, 1.0)], { cap: [true, true] });
    b.loft(`heel${S}`, black, [F(-0.1, 1.2, -0.2, 2), F(2.4, 1.2, -0.2, 2)], { cap: [true, true] });
  }

  // --- THE COAT'S SKIRT: four panels, each folded as much as it is gathered; velvet out, scarlet in ------------------------------------------------------
  const FINE = 3, NC = (COLS - 1) * FINE, wideAt = panelWide;
  for (let p = 0; p < PANELS; p++) {
    const g = cloth.g[p], rows: V3[][] = [];
    for (let i = 0; i < ROWS; i++) {
      const r = g[i];
      let have = 0;
      for (let j = 1; j < COLS; j++) have += len(sub(r[j], r[j - 1]));
      const want = wideAt(i), slack = Math.sqrt(Math.max(0, want * want - have * have)), amp = Math.min(3.0, (slack / NC) * 0.62) * clamp(i / 2);
      const dn = norm(sub(g[Math.min(ROWS - 1, i + 1)][COLS >> 1], g[Math.max(0, i - 1)][COLS >> 1]), [0, 0, -1]);
      rows.push(Array.from({ length: NC + 1 }, (_, J) => {
        const a = J / FINE, j = Math.min(COLS - 2, Math.floor(a)), q = lerp3(r[j], r[j + 1], a - j), ac = norm(sub(r[Math.min(COLS - 1, j + 1)], r[Math.max(0, j - (a > j ? 0 : 1))])), out = norm(cross(ac, dn), hf);
        // (deep folds: out, out, in, in: broad faces, not a comb)
        const z = [0.7, 1, -0.2, -1, -0.8, 0.3][(J + p * 2) % 6];
        const o = dot(out, sub(q, s.pelvis)) < 0 && p < 0 ? -1 : -1;
        return at3(q, out, o * z * -amp);
      }));
    }
    const front = p === 0 ? 0 : p === 3 ? NC - 1 : -1;
    // (flung out, its edges roll over and show their scarlet)
    const hr = g[ROWS - 2];
    let far = 0;
    for (let j = 1; j < COLS; j++) far += len(sub(hr[j], hr[j - 1]));
    const roll = far > wideAt(ROWS - 2) * 0.72 ? 1 : 0;
    const hemCut = rows[ROWS - 1].map((q, J) => at3(q, norm(sub(q, rows[ROWS - 2][J])), 0.8 * hash(J >> 1, p, 3)));
    rows[ROWS - 1] = hemCut;
    const smoothRows = rows;
    for (let part = 0; part < 1; part++) {
      // (and the seam down his back: scarlet)
    const e0 = front === 0 ? 2 : p === 2 ? 1 : roll, e1 = front > 0 ? 2 : p === 1 ? 1 : roll, cut = [[0, e0, 1], [e0, NC - e1, 0], [NC - e1, NC, 1]].filter(([a, z]) => z > a);
      for (const [j0, j1, face] of cut) lofty(`skirt${p}${face ? `r${j0}` : ''}`, face ? red : skirt, smoothRows.map((r) => r.slice(j0, j1 + 1)), { open: true, back: lining, dk: (i, j) => (face ? 0.04 : ((j + j0 + p * 2) % 6 < 2 ? 0.05 : -0.05)) - (i < 1 ? 0.05 : 0) });
    }
  }

  // --- HIS TRUNK: broad, then tight; a strip of scarlet down the front of it ------------------------------------------------------------------------------
  const N = 12, waistC = add(s.pelvis, mul(hu, 3.2));
  const T = (c: V3, f: V3, l: V3, rx: number, ry: number): V3[] => ring(c, mul(f, rx), mul(l, ry), N, undefined, 15);
  const body = [T(at3(s.neck, cu, 1.6, cf, 0.6), cf, cl, 4.6, 5.0), T(at3(s.neck, cu, -1.4), cf, cl, 6.0, 11.6), T(at3(s.neck, cu, -5.2), cf, cl, 7.4, 11.6), T(at3(s.ribs, cu, 2.4), cf, cl, 7.0, 9.4), T(s.waist, norm(add(cf, hf)), norm(add(cl, hl)), 5.5, 6.4), T(waistC, hf, hl, B.waistDeep + 2.8, B.waistHalf + 2.8)];
  lofty('trunk', velvet, body, { back: lining, dk: (_i, j) => (j % 3 === 0 ? 0.04 : -0.03) });
  if (!gone || lie > 0) {
    const F = (i: number, w: number, o = 0.7): V3[] => { const r = body[i], a = lerp3(r[0], r[N - 1], 0.5), c = mul(r.reduce((q, p) => add(q, p), [0, 0, 0] as V3), 1 / N), out = norm(sub(a, c)), sd = norm(sub(r[0], r[N - 1])); return [at3(a, out, o, sd, -w), at3(a, out, o + 0.5), at3(a, out, o, sd, w)]; };
    lofty('vest', red, [F(1, 3.4), F(2, 3.6), F(3, 2.8), F(4, 1.8), F(5, 1.5)], { open: true, dk: (_i, j) => (j ? -0.08 : 0.08) });
    for (const i of [1, 2, 3, 4]) { const [, q] = F(i, 1, 1.0), q2 = F(Math.min(5, i + 1), 1, 1.0)[1]; for (const h of [0.1, 0.6]) { const p = L(lerp3(q, q2, h)); b.ball(`btn${i}${h}`, trim, p, mul(cf, 0.7), mul(cl, 0.75), mul(cu, 0.75), 2, 4, 0.1); } }
  }
  {
    // (the scarlet seam down his back, from the collar to the waist)
    const Z = (i: number, w: number): V3[] => { const r = body[i], a = lerp3(r[5], r[6], 0.5), c = mul(r.reduce((q, p) => add(q, p), [0, 0, 0] as V3), 1 / N), out = norm(sub(a, c)), sd = norm(sub(r[5], r[6])); return [at3(a, out, 0.7, sd, w), at3(a, out, 0.7, sd, -w)]; };
    lofty('seam', red, [Z(1, 1.0), Z(2, 0.9), Z(3, 0.8), Z(4, 0.7), Z(5, 0.7)], { open: true, back: red });
  }
  lofty('sash', red, [T(at3(waistC, hu, 1.7), hf, hl, B.waistDeep + 3.1, B.waistHalf + 3.1), T(at3(waistC, hu, -0.9), hf, hl, B.waistDeep + 3.6, B.waistHalf + 3.6)], { back: lining, dk: () => -0.04 });

  // --- HIS COLLAR: stiff, standing behind his head from ear to ear, scarlet inside, a gold edge -------------------------------------------------------------
  {
    const NN = 10, at = (h: number, j: number): V3 => { const a = (62 + (j / NN) * 236) * D, bk = 0.5 - 0.5 * Math.cos(((j / NN) * 2 * Math.PI)); return at3(at3(s.neck, cu, 0.4 + h * (2.6 + 5.8 * bk)), cf, Math.cos(a) * (4.4 + h * 2.6) - 0.6 - h * 0.5, cl, Math.sin(a) * (5.2 + h * 3.2)); };
    const rows = [0, 0.55, 1].map((h) => Array.from({ length: NN + 1 }, (_, j) => at(h, j)));
    lofty('collar', velvet, rows.reverse(), { open: true, back: lining });
    lofty('collarrim', trim, [Array.from({ length: NN + 1 }, (_, j) => at(1.07, j)), Array.from({ length: NN + 1 }, (_, j) => at(0.95, j))], { open: true, back: trim });
  }

  // --- HIS ARMS: a full shoulder, a narrow sleeve, a deep scarlet cuff edged in gold; kid gloves -------------------------------------------------------------
  for (const S of ['L', 'R'] as const) {
    const sh = S === 'L' ? s.shoulderL : s.shoulderR, el = S === 'L' ? s.elbowL : s.elbowR, ha = S === 'L' ? s.handL : s.handR, sg = S === 'L' ? 1 : -1;
    const ua = norm(sub(el, sh)), fa = norm(sub(ha, el)), ref = sq(cf, ua), limp = gone ? 0.62 : 1;
    lofty(`sleeve${S}`, velvet, along([{ p: at3(sh, ua, -4.2, cl, -sg * 0.6), x: 2.6, y: 2.6 }, { p: at3(sh, ua, -1.8), x: 5.4, y: 5.0 }, { p: at3(sh, ua, 3.2), x: 5.9, y: 5.4 }, { p: at3(sh, ua, 7.2), x: 3.9, y: 3.7 }, { p: at3(el, ua, -2), x: 3.1 * limp, y: 3.0 * limp }], ref, 7, 20), { cap: [true, true], dk: (i, j) => (i === 1 || i === 2 ? (j % 2 ? 0.05 : -0.04) : 0) });
    const r2 = sq(add(cu, mul(cf, 0.3)), fa);
    lofty(`fore${S}`, velvet, along([{ p: at3(el, ua, -2.4), x: 3.2 * limp, y: 3.1 * limp }, { p: at3(el, fa, 1.4), x: 3.2 * limp, y: 3.1 * limp }, { p: at3(ha, fa, -5.2), x: 2.4 * limp, y: 2.4 * limp }], r2, 6, 0), { cap: [true, true] });
    lofty(`cuff${S}`, red, along([{ p: at3(ha, fa, -10.4), x: 5.2, y: 4.8 }, { p: at3(ha, fa, -8.6), x: 4.4, y: 4.2 }, { p: at3(ha, fa, -2.8), x: 2.9, y: 2.8 }], r2, 7, 0), { back: lining });
    lofty(`cuffrim${S}`, trim, along([{ p: at3(ha, fa, -11.2), x: 5.6, y: 5.2 }, { p: at3(ha, fa, -10.0), x: 5.2, y: 4.8 }], r2, 7, 0), { back: trim });
    if (gone) continue;
    if (S === 'R') { if (told.rpalm) hand(b, 'handR', kid, at3(ha, fa, -1), fa, told.rpalm, -1, 1, 1.1); else hand(b, 'handR', kid, at3(ha, fa, -1), x.drop === null && !told.bare ? sq(fa, s.point) : fa, x.drop === null && !told.bare ? norm(cross(s.point, sq(fa, s.point))) : norm(sub(s.head, ha)), -1, x.drop === null && !told.bare ? 0 : 1, 1.05); }
    else { const pal = told.palm ?? (x.drop !== null ? norm(sub(s.head, ha)) : sq(add(mul(cl, -0.8), [0, 0, 0.35]), fa)); hand(b, 'handL', kid, at3(ha, fa, -1), fa, sq(pal, fa), 1, x.fan > 0 ? 0 : 1, 1.1); }
  }

  // --- THE GREY in his collar, where a neck would be -------------------------------------------------------------------------------------------------------
  if (!gone) b.loft('neck', fog, along([{ p: at3(s.neck, cu, -0.5), x: 3.0, y: 3.2 }, { p: lerp3(s.neck, s.head, 0.5), x: 2.6, y: 2.8 }, { p: at3(s.head, fu, -3), x: 3.0, y: 3.3 }], cf, 7), {});

  // --- HIS HEAD: a black coif; the mask; the bonnet, its plume --------------------------------------------------------------------------------------------------
  const faced = x.off === null, hr = B.headR, eyes: V3[] = [-1, 1].map((q) => at3(at3(s.head, ff, 4.6), fl, q * 2, fu, 1));
  const mc = at3(s.head, ff, 0.9, fu, -0.6);
  if (faced) {
    b.ball('coif', velvet, at3(s.head, ff, -1.0), mul(ff, hr[0] * 0.98), mul(fl, hr[1] * 1.1), mul(fu, hr[2] * 0.98), 5, 8);
    maskSolid(b, 'mask', M, mc, ff, fl, fu, 1, x.crack, x.warn, told.fine ? 44 : 12, told.fine ? 34 : 10);
  }
  const hat = (c: V3, f: V3, l: V3, u: V3, plume: V3[]): void => {
    // (soft velvet: a tight gold band, then a broad fallen crown, low, lying over to his right)
    const Q = (z: number, rx: number, ry: number, sx = 0, sy = 0, wob = 0): V3[] => ring(at3(at3(c, u, z * HK), f, sx * HK, l, sy * HK), mul(f, rx * HK), mul(l, ry * HK), 11, (_d, j) => 1 + wob * (j % 2 ? 1 : -0.6));
    b.loft('band', gold, [Q(9.8, 7.0, 7.4, -3.0), Q(7.2, 7.6, 7.9, -2.8)], { dk: (_i, j) => (j % 2 ? 0.05 : -0.05) });
    b.loft('bonnet', velvet, [Q(14.6, 4.0, 4.4, -5.4, -2.6), Q(13.8, 8.8, 9.8, -5.4, -2.4, 0.05), Q(11.2, 10.6, 12.0, -5.4, -2.8, 0.07), Q(9.2, 7.4, 7.8, -3.2, -0.6)], { cap: [true, false], dk: (i, j) => (i === 1 ? (j % 3 ? 0.03 : -0.05) : 0) });
    const n = plume.length - 1;
    // (ONE LONG SLENDER FEATHER: a quill, and close along both sides of it short barbs swept back to its point)
    for (let i = 0; i < n; i++) for (const sd of [1, -1]) {
      const p = plume[i], p1 = plume[i + 1], t = norm(sub(p1, p)), q = (i + 0.5) / n, ac = norm(cross(t, norm(cross(l, t), u)), l);
      const w = (0.9 + 2.0 * Math.sin(Math.PI * Math.min(1, 0.16 + q * 0.84)) ** 0.8) * (0.85 + 0.3 * hash(i, sd + 2, 4)), dk = (sd > 0 ? 0.08 : -0.1) + (i % 2 ? 0.05 : -0.04);
      b.quad(`plume${sd}`, plumeM, p, p1, at3(at3(p1, ac, sd * w * 0.92), t, 0.9), at3(at3(p, ac, sd * w), t, 0.9), dk);
      b.tri(`plume${sd}`, plumeM, at3(p, ac, sd * w * 0.9), at3(p1, ac, sd * w * 0.8), at3(at3(p1, ac, sd * (w + 1.0)), t, 1.8), dk);
    }
    { const t = norm(sub(plume[n], plume[n - 1])), ac = norm(cross(t, u), l); b.tri('plume1', plumeM, at3(plume[n], ac, 0.9), at3(plume[n], ac, -0.9), at3(plume[n], t, 4)); }
    b.loft('quill', trim, along(plume.slice(0, n - 1).map((p, i) => ({ p: at3(p, u, 0.3), x: 0.55 - 0.035 * i, y: 0.55 - 0.035 * i })), l, 4));
  };
  if (faced) hat(s.head, norm(ff), fl, fu, cloth.plume);

  // --- what has left him: his rapier, his mask, his bonnet, each lying where it fell ------------------------------------------------------------------------------
  const own = m;
  let tip = s.handR, bl: V3[] = [];
  if (x.drop !== null) {
    const s0 = bonesAt(own, DIES.drop), th = thrown(s0.handR, [18, -40, 10], x.drop, 1), q = th.k, a0 = Math.atan2(s0.point[1], s0.point[0]) / D, az = (a0 + 70 * q) * D, el = -38 * (1 - q) * D;
    bl = rapierSolid(b, { steel, gold, black }, th.p, [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)], [-Math.sin(az), Math.cos(az), 0], 0, 0);
  } else if (!told.bare) { bl = rapierSolid(b, { steel, gold, black }, s.handR, s.point, s.across, x.flex, x.warn); tip = bl[bl.length - 1]; }
  if (x.off !== null) {
    const s0 = bonesAt(own, DIES.off), [f0, l0, u0] = s0.face as Rot;
    const th = thrown(at3(s0.head, f0, 4), [8, 40, 26], x.off, 2.6), q = th.k;
    // (it turns once over and lies face up, tipped to be seen, smiling)
    const F1 = norm([0.62, 0.0, 0.78]), a = 360 * q, f1 = norm(lerp3(spinAbout(f0, l0, a), F1, smooth(0.6, 1, q))), l1 = sq(lerp3(l0, [0, 1, 0], smooth(0.5, 1, q)), f1), u1 = cross(f1, l1);
    maskSolid(b, 'mask', M, th.p, f1, l1, u1, 1.12, 0.45, 0);
    const hb = thrown(at3(s0.head, u0, 5), [-46, 20, 30], Math.max(0, x.off - 0.04), -2.4), hq = hb.k, u2 = norm(lerp3(u0, norm([-0.3, 0.3, 0.9]), hq)), f2 = sq(spinAbout(f0, u0, 140 * hq), u2), l2 = cross(u2, f2);
    const root = at3(hb.p, u2, 7), pl = cloth.plume.map((_, i) => { const w = i * 4.4; return at3(at3(root, f2, -4 - w * 0.8, l2, 3 + w * 0.42), [0, 0, 1], Math.max(1.4 - root[2], 5 * Math.sin(Math.PI * Math.min(1, i / 8)) * (1 - 0.4 * hq))); });
    hat(hb.p, f2, l2, u2, pl);
  }
  // --- THE FAN OF MASKS in his left hand: five, each smiling, each his own size nearly ------------------------------------------------------------------------------
  if (x.fan > 0) {
    const fa = norm(sub(s.handL, s.elbowL)), look = sq(norm([1, 0.1, 0.12]), fa), side = cross(fa, look);
    for (let i = 0; i < 5; i++) {
      const a = (i - 2) * 41 * x.fan, d = norm(add(mul(fa, Math.cos(a * D)), mul(side, Math.sin(a * D)))), c = at3(at3(s.handL, d, 17), look, 1.2 * (2 - i) * 0.7);
      maskSolid(b, `fan${i}`, M, c, look, cross(d, look), d, 1.18, 0, x.warn, 10, 10);
      b.loft(`rib${i}`, trim, along([{ p: at3(s.handL, look, 0.5), x: 0.5, y: 0.5 }, { p: at3(c, d, -7), x: 0.5, y: 0.5 }], look, 4));
    }
  }
  if (told.gift) { const f = norm(told.gift), l = sq([-f[1], f[0], 0], f), u = cross(f, l), k = (told.giftBig ?? 0.9) * 1.3, fa = norm(sub(s.handL, s.elbowL)); maskSolid(b, 'gift', M, at3(at3(s.handL, fa, 3), [0, 0, 1], 1.6, u, 6.5 * k), f, l, u, k); }
  // (his mask lights his collar and shoulders a little: polished gold)
  if (faced && !gone) b.glows.push({ a: at3(mc, ff, 7), b: at3(mc, ff, 7, fu, -5), r: 6, k: 0.55 });
  return { b, tip, eyes, blade: bl };
}

/** SHE WHO IS IN HIS ARM: a gown of fog, hair of fog, no face. */
function lady(b: Solid7, s: Skeleton): void {
  const fog = b.stuff({ ramp: FOG7, gain: 1.35, lift: 0.1, soft: 0.8, edge: true });
  const f: V3 = norm([s.hips[0][0], s.hips[0][1], 0]), l: V3 = [-f[1], f[0], 0], c: V3 = add([s.pelvis[0], s.pelvis[1], 0], mul(f, 17)), z: V3 = [0, 0, 1];
  const R = (h: number, r: number, o: number, fold: number, trail = 0): V3[] => ring(at3(c, f, o - 0.0, z, h, l, trail), mul(f, r), mul(l, r), 14, (_d, j) => 1 + fold * (j % 2 ? 1 : -1));
  b.loft('ladygown', fog, [R(66, 2.6, 2, 0), R(63, 5.2, 2.4, 0), R(54, 5.4, 2, 0), R(46, 3.9, 1, 0), R(36, 9.5, 1.5, 0.05, -2), R(20, 16, 3, 0.09, -5), R(6, 21, 5, 0.12, -9), R(1.5, 19, 6, 0.3, -11)], { back: fog, dk: (_i, j) => (j % 2 ? 0.06 : -0.08) });
  const h = at3(c, f, 1.5, z, 73);
  b.ball('ladyhead', fog, h, mul(f, 4.6), mul(l, 4.2), [0, 0, 5.4], 5, 8);
  b.loft('ladyhair', fog, along([{ p: at3(h, z, 4, f, 1), x: 4.4, y: 4.6 }, { p: at3(h, f, 5, z, 0), x: 4.6, y: 4.8 }, { p: at3(h, f, 8, z, -10, l, -4), x: 3.4, y: 4.0 }, { p: at3(h, f, 11, z, -20, l, -10), x: 1.0, y: 1.6 }], l, 7), { cap: [true, true], dk: () => -0.1 });
  // (one arm along his, the hand in his)
  b.loft('ladyarm', fog, along([{ p: at3(c, f, 1, l, -5, z, 62), x: 2, y: 2 }, { p: lerp3(at3(c, l, -7, z, 60), s.handR, 0.6), x: 1.6, y: 1.6 }, { p: s.handR, x: 1.2, y: 1.2 }], z, 5));
}

/** The grey, laid in: each puff a round of soft edge, pale at its top and left, thinning from below as it ages; never before what stands nearer. */
export function layFog(out: Px, st: Stage, z: Float32Array, puffs: readonly Puff[]): void {
  const [ox, oy] = st.at([0, 0, 0]).map(Math.round), W = out.w, H = out.h, N = W * H, v = new Float32Array(N), t = new Float32Array(N);
  let any = false;
  for (const p of puffs) {
    const [cx, cy] = st.at(p.p), [qx, qy] = st.at(p.q), near = st.near(p.p), r = p.r, a = 1 - p.age, vx = cx - qx, vy = cy - qy, vv = vx * vx + vy * vy || 1;
    for (let y = Math.max(1, Math.floor(Math.min(cy, qy) - r)); y <= Math.min(H - 2, Math.max(cy, qy) + r); y++) for (let x = Math.max(1, Math.floor(Math.min(cx, qx) - r)); x <= Math.min(W - 2, Math.max(cx, qx) + r); x++) {
      const e = clamp(((x + 0.5 - qx) * vx + (y + 0.5 - qy) * vy) / vv), dx = (x + 0.5 - qx - vx * e) / r, dy = (y + 0.5 - qy - vy * e) / r, d = dx * dx + dy * dy;
      if (d > 1) continue;
      const k = y * W + x;
      if (z[k] > near + r * 0.3) continue;
      const q = (1 - d) * (0.35 + 0.8 * a) - (0.26 + 0.3 * p.age) * hash((x - ox) >> 1, ((y - oy) >> 1) + p.k, 11) - 0.16 * hash(((x - ox) >> 2) + p.k, (y - oy) >> 2, 12);
      if (q <= 0.1) continue;
      any = true;
      if (q > v[k]) { v[k] = q; t[k] = 0.5 - 0.32 * dy - 0.24 * dx + 0.3 * a; }
    }
  }
  if (!any) return;
  for (let k = 0; k < N; k++) if (v[k] > 0) {
    const c: RGB = FOG7[t[k] > 1.02 ? 6 : t[k] > 0.84 ? 5 : t[k] > 0.62 ? 4 : t[k] > 0.42 ? 3 : 2], i = k * 4;
    if (v[k] < 0.17 && ((k % W) + ((k / W) | 0)) % 2) continue;
    out.d[i] = c[0]; out.d[i + 1] = c[1]; out.d[i + 2] = c[2]; out.d[i + 3] = 255;
  }
}

/** TORN STREAKS where what strikes has just been: through `pts` (oldest first, where each point of the blade was), in three tones, gone in frames. */
function streak(out: Px, st: Stage, z: Float32Array, from: V3[], to: V3[], seed: number, cols: readonly RGB[], fade: number): void {
  const W = out.w, n = from.length;
  for (let i = 0; i < n; i++) {
    const [x0, y0] = st.at(from[i]), [x1, y1] = st.at(to[i]), L = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), a0 = hash(i, seed, 1) * 0.55 + fade * 0.35, a1 = 1 - 0.12 * hash(i, seed, 2);
    const zz = (st.near(from[i]) + st.near(to[i])) / 2;
    for (let e = 0; e <= L; e++) {
      const k = e / L;
      if (k < a0 || k > a1 || hash(e >> 3, i + seed, 5) < 0.12 + 0.3 * (1 - k) + 0.4 * fade) continue;
      const x = Math.round(x0 + (x1 - x0) * k), y = Math.round(y0 + (y1 - y0) * k), q = y * W + x;
      if (x < 1 || y < 1 || x >= W - 1 || y >= out.h - 1 || (z[q] > zz - 3 && out.d[q * 4 + 3])) continue;
      const c = cols[Math.min(cols.length - 1, Math.floor(k * cols.length + hash(e >> 2, i, seed) * 0.8))];
      for (const d of k > 0.6 ? [0, 1] : [0]) { const j = (q + d * W) * 4; out.d[j] = c[0]; out.d[j + 1] = c[1]; out.d[j + 2] = c[2]; out.d[j + 3] = 255; }
    }
  }
}

/** A canvas no greater than what is in the picture (the bake's: far quicker). */
function fitted(fr: PaFrame, b: Solid7, view: PaintView): MobCanvas {
  const st = stage(view, 0, 0, { w: 8, h: 8 }), { m, t, s, x } = fr;
  let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
  const see = (p: V3, r: number): void => { const [a, c] = st.at(p); x0 = Math.min(x0, a - r); x1 = Math.max(x1, a + r); y0 = Math.min(y0, c - r); y1 = Math.max(y1, c + r); };
  for (const q of b.tris) for (const p of q.p) see(p, 3);
  for (const p of fr.fog) { see(p.p, p.r + 2); see(p.q, p.r + 2); }
  if (x.lady > 0.02) for (const a of [0, 90, 180, 270]) for (const h of [0, 84]) see(add([s.pelvis[0] + 17 * s.hips[0][0], s.pelvis[1] + 17 * s.hips[0][1], h], [28 * Math.cos(a * D), 28 * Math.sin(a * D), 0]), 6);
  if (m.strike && t > m.strike[0] && t < m.strike[1] + 0.05) for (let i = 0; i <= 6; i++) { const q = bonesAt(m, m.strike[0] + ((Math.min(t, m.strike[1]) - m.strike[0]) * i) / 6); see(at3(q.handR, q.point, BLADE + 3), 9); see(q.handL, 26); see(q.head, 14); see(q.ankleL, 6); }
  // (so that what is strewn by its dots lies as on the great canvas)
  const on = (v: number): number => v + ((2 - (v % 4) + 4) % 4), ax = on(Math.ceil(-x0) + 3), ay = on(Math.ceil(-y0) + 3);
  return { w: ax + Math.ceil(x1) + 4, h: ay + Math.ceil(y1) + 4, ax, ay };
}

export interface Painted { px: Px; ax: number; ay: number; mask: [number, number] | null; marks: { head: [number, number]; tip: [number, number]; top: number } }
export function paintPa(fr: PaFrame, view: PaintView, told: Told = {}, can0: MobCanvas | null = PA_CANVAS, rim: string | null = ENEMY_RIM): Painted {
  const { s, x, m, t } = fr, { b, tip, blade } = build(fr, told), can = can0 ?? fitted(fr, b, view);
  const { w: W, h: H, ax, ay } = can, st = stage(view, ax, ay, can);
  const dr = paint7(b, st, [], W, H, null);
  const out = dr.px;
  if (rim) edge(out, rim);
  if (x.lady > 0.02) {
    const b2 = build(fr, told).b;
    lady(b2, s);
    const st2 = stage(view, ax, ay, can), d2 = paint7(b2, st2, [], W, H, null), o = d2.px.d;
    const hem = st.at([s.pelvis[0], s.pelvis[1], 0])[1], her = new Uint8Array(W * H);
    // (she comes and goes in rags, her hem last to come)
    for (let k = 0; k < W * H; k++) { if (d2.piece[k] < 0 || !d2.names[d2.piece[k]].startsWith('lady')) continue; const y = (k / W) | 0, xx = k % W; if (hash((xx - ax) >> 1, (y - ay) >> 2, 21) * 0.6 + hash((xx - ax) >> 3, (y - ay) >> 3, 22) * 0.4 < x.lady * (1.05 - 0.6 * clamp((y - hem + 26) / 30))) her[k] = 1; }
    for (let k = W; k < W * H; k++) if (her[k] || (d2.piece[k] < 0 && (her[k - 1] || her[k - W]))) { for (let c = 0; c < 4; c++) out.d[k * 4 + c] = o[k * 4 + c]; if (her[k]) dr.z[k] = d2.z[k]; }
  }
  layFog(out, st, dr.z, fr.fog);
  // --- the strike: torn streaks along the way it came, two pictures of it and a thinner third
  const S = m.strike;
  if (S && t > S[0] + 1e-6 && t < S[1] + 0.05) {
    const late = t > S[1] + 1e-6 ? 1 : 0, ago = Math.max(S[0], t - (late ? 2.1 : 1.05) / 30), s0 = bonesAt(m, ago), grab = (q: Skeleton): V3[] => {
      if (m.name === 'masks') return Array.from({ length: 14 }, (_, i) => at3(q.handL, norm(sub(q.handL, q.elbowL)), 2 + (i % 5) * 2.4, q.chest[2], (i / 13 - 0.5) * 18));
      return Array.from({ length: 16 }, (_, i) => at3(q.handR, q.point, 3 + (BLADE * (m.name === 'attack' ? i / 15 : 0.3 + (0.7 * i) / 15)), q.across, m.name === 'attack' ? (hash(i, 3, 3) - 0.5) * 7 : 0));
    };
    const cols = [VELVET7[4], SCARLET7[3], GOLD7[4], STEEL7[5]] as const, N = 5;
    for (let j = 0; j < N; j++) { const a = ago + ((Math.min(t, S[1]) - ago) * j) / N, z1 = ago + ((Math.min(t, S[1]) - ago) * (j + 1)) / N; void s0; streak(out, st, dr.z, grab(bonesAt(m, a)), grab(bonesAt(m, z1)), 7 + j, j < N - 2 ? cols.slice(0, 2) : cols.slice(1), Math.min(1, late * 0.7 + (1 - (j + 1) / N) * 0.8)); }
    if (m.name === 'attack') {
      const pts = (q: Skeleton): V3[] => [q.head, q.neck, q.shoulderL, q.ribs, q.pelvis, q.kneeL, q.elbowL, q.ankleL, at3(q.head, [0, 0, 1], 9), q.waist];
      for (let j = 0; j < 3; j++) { const a = ago + ((Math.min(t, S[1]) - ago) * j) / 3, z1 = ago + ((Math.min(t, S[1]) - ago) * (j + 1)) / 3; streak(out, st, dr.z, pts(bonesAt(m, a)), pts(bonesAt(m, z1)), 40 + j, [VELVET7[3], VELVET7[4], SCARLET7[3]], Math.min(1, late * 0.6 + (2 - j) * 0.3)); }
    }
  }
  // --- the warning: the enemy's light runs down the blade to its point
  if (x.warn > 0.3 && blade.length && m.name !== 'masks') {
    const run = (t * 2.6) % 1, F = FLAME.map((c) => rgba(c));
    blade.forEach((p, i) => { const k = i / (blade.length - 1); if (Math.abs(k - run) > 0.12 && k < 0.9) return; const [X, Y] = st.at(p), c = F[Math.min(4, k >= 0.9 ? 4 : 3)]; for (const [dx, dy] of k >= 0.95 ? [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]] : [[0, 0], [1, 0]]) { const j = ((Math.round(Y) + dy) * W + Math.round(X) + dx) * 4; out.d[j] = c[0]; out.d[j + 1] = c[1]; out.d[j + 2] = c[2]; out.d[j + 3] = 255; } });
  }
  let top = H;
  for (let i = 0; i < W * H && top === H; i++) if (out.d[i * 4 + 3]) top = Math.floor(i / W);
  return { px: out, ax, ay, mask: x.off === null ? (st.at(at3(s.head, s.face[0], 6)) as [number, number]) : null, marks: { head: st.at(s.head) as [number, number], tip: st.at(tip) as [number, number], top } };
}
