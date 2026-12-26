// THE RANGER'S SNAKE, PAINTED ANEW (art/companions_anew.ts): thick, in two real bends, green with seven clean black rings, its head raised and as broad
// as a fist, its throat yellow. THE BITE IS THE BIG ONE: it draws back into a tight S with its jaws thrown open as wide as its head is long, two
// long fangs swung down, and the whole front half of it shoots out. The beats are art/companions_art_moves.ts's (COMP_ATTACK, COMP_GAIT), as they were.
import { FIVE, RAD, add, along, cross, cutRing, lerp3, limb, mul, norm, pelt, ramp7, sub, sum } from './companions_anew_kit';
import type { Solid7, V3 } from './companions_anew_kit';
import { COMP_ATTACK, COMP_GAIT, COMP_STAND, TAU, bump, easeIn, easeOut, fr, groundOf, keyed, shiver, sm, turn } from './companions_art_moves';

const GREEN = ramp7('#0c1438', '#123c48', '#1b6248', '#2f8e3e', '#62b63e', '#a6da50', '#e4f494');
const BLACK = ramp7('#090922', '#101236', '#181c46', '#252c58', '#38446e', '#56658c', '#8c9cb4');
const THROAT = ramp7('#3a2a44', '#7a5a42', '#b48a38', '#dcb63e', '#f4dc60', '#fff29a', '#ffffe0');
const MAW = ramp7('#2a0a2a', '#541434', '#8a2440', '#b8404a', '#dc6a58', '#f09678', '#fcc4a0');
const TOOTH = ramp7('#6a5a70', '#9a8a90', '#c8b8a8', '#f0e6d0', '#fff8e8', '#ffffff', '#ffffff');
const EYE = ramp7('#6a3010', '#a05a14', '#d08a1c', '#f0b428', '#ffd24a', '#ffe88a', '#fff8d0');
const INKS = ramp7('#0a0822', '#101030', '#1a1a3c', '#2c284e', '#46426a', '#7a78a0', '#c8c8e0');
const VENOM = ramp7('#0c4a6c', '#0c6a80', '#1494ac', '#22d0e0', '#6ce8ee', '#b8fff8', '#ffffff');

const N = 54, STEP = 1.2;
/** How thick it is along it, from its neck (0) to the end of its tail (1). */
const thick = (s: number): number => (s < 0.05 ? 2.1 : s < 0.26 ? 2.1 + 0.9 * sm((s - 0.05) / 0.21) : s < 0.5 ? 3.0 : 3.0 - 2.7 * Math.pow((s - 0.5) / 0.5, 1.15));
/** `big`: how large its head is (1 at rest: it swells as it strikes); `thin`: how much its neck is drawn out (0 at rest). */
export interface Coil { spine: V3[]; look: V3; gape: number; tongue: number; big: number; thin?: number }

/** THE S ON THE FLOOR, as a river winds: its way swings `turn` degrees to either side, `long` along it from bend to like bend. Where it is after `s` along it. */
const RIVERS = new Map<string, { x: Float64Array; y: Float64Array; wave: number }>();
const FINE = 0.1;
function river(turnDeg: number, long: number): (s: number) => readonly [number, number] {
  const deg = Math.round(turnDeg * 2) / 2, key = `${deg}:${long}`;
  let r = RIVERS.get(key);
  if (!r) {
    const n = Math.round(long / FINE), x = new Float64Array(n + 1), y = new Float64Array(n + 1);
    for (let i = 0; i < n; i++) { const a = deg * RAD * Math.sin((TAU * (i + 0.5)) / n); x[i + 1] = x[i] + Math.cos(a) * FINE; y[i + 1] = y[i] + Math.sin(a) * FINE; }
    const mid = (Math.min(...y) + Math.max(...y)) / 2;
    RIVERS.set(key, (r = { x, y: y.map((v) => v - mid), wave: x[n] }));
  }
  const q = r, n = q.x.length - 1;
  return (s) => { const k = Math.floor(s / long), i = Math.min(n, Math.round((s / long - k) * n)); return [q.x[i] + k * q.wave, q.y[i]]; };
}
/** How far along the S it is for each length straight on. */
const perWave = (turnDeg: number, long: number): number => river(turnDeg, long)(long)[0] / long;
/** Its body from its head down to the floor at `x0`, and on along the floor's S from `s0` of it backward. */
function lie(H: V3, look: V3, x0: number, turnDeg: number, long: number, s0: number, neck: number): V3[] {
  const R = river(turnDeg, long), [X0] = R(s0), on = (s: number, z: number): V3 => { const [x, y] = R(s); return [x - X0 + x0, y, z]; };
  const A = on(s0, thick(0.3)), back = norm(sub(on(s0 - 0.6, thick(0.3)), A));
  const P: V3[] = [];
  const c1 = add(H, mul(look, -neck)), c2 = sum(A, mul(back, -6), [0, 0, 3]);
  for (let i = 0; i <= 30; i++) { const u = i / 30, v = 1 - u; P.push(sum(mul(H, v * v * v), mul(c1, 3 * v * v * u), mul(c2, 3 * v * u * u), mul(A, u * u * u))); }
  for (let s = 0.2; s < 90; s += 0.2) P.push(on(s0 - s, 0));
  const out: V3[] = [P[0]];
  let need = STEP, from = P[0];
  for (let i = 1; i < P.length && out.length < N;) {
    const d = sub(P[i], from), l = Math.hypot(d[0], d[1], d[2]);
    if (l >= need) { from = add(from, mul(d, need / l)); out.push(from); need = STEP; } else { need -= l; from = P[i]; i++; }
  }
  return out.map((p, i) => { const r = thick(i / (N - 1)) * 0.94; return p[2] < r ? [p[0], p[1], r] : p; });
}
/** How it lies at rest: how far its S swings, how long a bend and its like, where the neck leaves the floor. Which way the first bend goes is chosen for
 * the side it is seen from (`left`), so that both bends lie open to him who looks and none behind the other. */
const REST = { turn: 71, long: 48, x0: 8 } as const;
export function snakeCoil(which: string, t: number, left: boolean): Coil {
  const S0at = REST.long * (left ? 4 / 6 : 1 / 6);
  if (which === 'walk') {
    // (one bend and its like to each turn of its going: the S lies still on its spot of the floor and it runs along it)
    const ph = fr(t / COMP_GAIT.snake.period), wave = groundOf('snake') * COMP_GAIT.snake.period, TURN = 62, long = Math.round((wave / perWave(TURN, 60)) * 10) / 10, s0 = ph * long;
    const x0 = 8.5, yH = river(TURN, long)(s0 + 9)[1] * 0.3, H: V3 = [15.5, yH, 24.5], look = norm([1, -yH * 0.05, -0.12]);
    return { spine: lie(H, look, x0, TURN, long, s0, 6), look, big: 1, gape: 0, tongue: ph < 0.5 ? Math.sin(Math.PI * ph * 2) : 0 };
  }
  const stand = (tt0: number): Coil & { H: V3; hy: number; hp: number } => {
    const T = COMP_STAND.period, tt = fr(tt0 / T) * T, a = (TAU * tt) / T;
    const hy = 12 * Math.sin(a + 0.4) + 16 * bump(tt, 1.3, 2.0), hp = 5 * Math.sin(a * 2);
    const H: V3 = [13.5 + 0.6 * Math.sin(a * 2), 1.0 + 1.6 * Math.sin(a), 20 + 0.9 * Math.sin(a * 2 + 0.6)];
    const look = norm(turn([1, 0, 0], hy, 6 - hp, 0));
    const flick = Math.max(bump(tt, 0.2, 0.42), bump(tt, 0.5, 0.72), bump(tt, 1.55, 1.77));
    return { spine: lie(H, look, REST.x0, REST.turn, REST.long, S0at, 7.5), look, big: 1, gape: 0, tongue: flick, H, hy, hp };
  };
  if (which === 'stand') return stand(t);
  const A = COMP_ATTACK, S0 = stand(0);
  type K = { hx: number; hy: number; hz: number; neck: number; x0: number; tn: number; gape: number; lp: number; big: number };
  const K0: K = { hx: S0.H[0], hy: S0.H[1], hz: S0.H[2], neck: 7.5, x0: 8, tn: REST.turn, gape: 0, lp: 6, big: 1 };
  const COIL: K = { hx: 1.5, hy: 0, hz: 21.5, neck: -7, x0: 4.5, tn: 92, gape: 1, lp: -6, big: 1.12 };
  const OPEN: K = { hx: 18.5, hy: 0, hz: 17.5, neck: 10, x0: 9.5, tn: 62, gape: 1.2, lp: -4, big: 1.36 };
  const BITE: K = { hx: 29.5, hy: 0, hz: 12.5, neck: 10, x0: 13, tn: 48, gape: 1.12, lp: 2, big: 1.36 };
  const HOLD: K = { hx: 34.5, hy: 0, hz: 8.5, neck: 10, x0: 16.5, tn: 42, gape: 0.42, lp: 10, big: 1.2 };
  const BACK: K = { hx: 16, hy: 0.4, hz: 17, neck: 7.5, x0: 8.5, tn: 66, gape: 0, lp: 6, big: 1 };
  let k = keyed(t, [[0, K0, sm], [A.coiled, COIL, sm], [A.strike, COIL, sm], [A.strike + 1 / 30, OPEN, easeIn], [A.hit, BITE, (v) => v], [A.through, HOLD, easeOut], [0.68, BACK, sm], [A.long, K0, sm]]);
  if (t > A.coiled - 0.04 && t < A.strike) { const w = sm((t - (A.coiled - 0.04)) / 0.05); k = { ...k, hx: k.hx + 0.2 * shiver(t, 7) * w, hz: k.hz + 0.15 * shiver(t, 8) * w }; }
  const look = norm(turn([1, 0, 0], S0.hy * (t < 0.1 ? 1 - t / 0.1 : t > 0.7 ? (t - 0.7) / 0.1 : 0), k.lp, 0));
  return { spine: lie([k.hx, k.hy, k.hz], look, k.x0, k.tn, REST.long, S0at, k.neck), look, gape: k.gape, tongue: 0, big: k.big, thin: Math.max(0, (k.big - 1.24) / 0.12) };
}

/** THE SNAKE in a pose. */
export function snakeAnew(b: Solid7, C: Coil): { tip: V3; paws: V3[]; mid: V3 } {
  const sp = C.spine, n = sp.length, UP: V3 = [0, 0, 1];
  const green = pelt(b, GREEN, { edge: true, lift: 0.05, gloss: 0.97 }), black = pelt(b, BLACK, { lift: 0.04, gloss: 0.96 }), yellow = pelt(b, THROAT, { lift: 0.05 });
  const maw = pelt(b, MAW, { whole: 0, lift: 0.06 }), tooth = pelt(b, TOOTH, { whole: 0, bold: 1.5, least: 3 }), eye = pelt(b, EYE, { whole: 0 }), ink = pelt(b, INKS, { whole: 0 }), venom = pelt(b, VENOM, { whole: 0, bold: 2, least: 3 });
  // ---- THE BODY: one thick rope; seven black rings, each as clean as if laid on; yellow beneath ----
  const skin = b.stuff({ ramp: GREEN, steps: FIVE, whole: 8, lift: 0.05, edge: true, seam: 1.6, paint: (u, v, t) => {
    const q = (u - 0.13) * 8.1;
    if (q > 0 && q < 7 && q - Math.floor(q) < 0.31) return [black, Math.min(t, 4)];
    if (u > 0.965) return [black, Math.min(t, 4)];
    return u < 0.22 && Math.min(v, 1 - v) * 2 > 0.55 ? [yellow, t] : 0;
  } });
  const rings = along(sp.map((p, i) => { const u = i / (n - 1), r = thick(u) * (1 - 0.34 * (C.thin ?? 0) * bump(u, 0.02, 0.44)); return { p, x: r * 0.94, y: r * 1.04 }; }), UP, 9, 0);
  b.loft('body', skin, rings, { cap: [true, true] });

  // ---- THE HEAD: a blunt arrow, broad at the jowls, flat on top, a brow over each eye ----
  const f = C.look, l = norm(cross(UP, f), [0, 1, 0]), u = cross(f, l);
  const g = C.gape, up = g * 46 * RAD, hf = norm(add(mul(f, Math.cos(up)), mul(u, Math.sin(up)))), hu = cross(hf, l), hc = add(sp[0], mul(f, 0.4));
  const B = C.big, H = (x: number, y: number, z: number): V3 => sum(hc, mul(hf, x * B), mul(l, y * B), mul(hu, z * B));
  // (its cheeks: a black streak from the eye back to the jowl, yellow lips under it)
  const mask = b.stuff({ ramp: GREEN, steps: FIVE, whole: 4, lift: 0.07, edge: true, paint: (uu, v, t) => { const d = Math.min(v, 1 - v) * 2; return d > 0.68 ? [yellow, t] : d > 0.44 && uu < 0.5 ? [black, Math.min(4, t)] : 0; } });
  const cut = (x: number, z: number, w: number, a: number, d: number): V3[] => cutRing({ c: H(x, 0, z), w: w * B, up: a * B, dn: d * B, sq: 1.25 }, l, hu, 10);
  b.loft('head', mask, [cut(-2.6, 0.2, 2.2, 1.9, 1.5), cut(-0.6, 0.4, 3.9, 2.3, 1.5), cut(1.8, 0.4, 3.8, 2.3, 1.4), cut(4.4, 0.2, 2.9, 1.8, 1.3), cut(6.6, 0, 2.1, 1.3, 1.1), cut(7.5, -0.1, 1.2, 0.8, 0.8)], { cap: [true, true] });
  for (const s of [1, -1]) {
    limb(b, 'brow', green, [{ p: H(1.0, s * 2.9, 1.9), x: 0.6 * B, y: 0.7 * B }, { p: H(3.4, s * 2.6, 1.7), x: 0.6 * B, y: 0.7 * B }, { p: H(4.8, s * 2.0, 1.1), x: 0.3 * B, y: 0.4 * B }], hu, { n: 5 });
    const e = H(3.4, s * 3.1, 0.75);
    b.dot(e, eye, 4, 'head', 0, 0, 2.6); b.dot(e, eye, 4, 'head', s > 0 ? 1 : -1, 0, 2.6); b.dot(e, ink, 0, 'head', s > 0 ? -1 : 1, 0, 2.6);
    b.dot(H(7.2, s * 0.9, 0.2), ink, 1, 'head', 0, 0, 2);
  }
  // (the lower jaw, hinged at the jowls)
  const dn = (2 + g * 44) * RAD, jd = norm(add(mul(f, Math.cos(dn)), mul(u, -Math.sin(dn)))), ju = cross(jd, l), hinge = H(-0.4, 0, -1.4);
  const J = (x: number, y: number, z: number): V3 => sum(hinge, mul(jd, x * B), mul(l, y * B), mul(ju, z * B));
  const jc = (x: number, w: number, a: number, d: number): V3[] => cutRing({ c: J(x, 0, 0), w: w * B, up: a * B, dn: d * B, sq: 1.25 }, l, ju, 8);
  b.loft('jaw', yellow, [jc(-1.4, 2.6, 0.5, 1.5), jc(1.2, 3.4, 0.5, 1.4), jc(4.6, 2.6, 0.4, 1.1), jc(7.0, 1.4, 0.3, 0.7)], { cap: [true, true] });
  const snout = H(7.6, 0, -0.4), jaw = J(7.0, 0, 0);
  if (g > 0.08) {
    // (the mouth: the roof under the upper jaw, the floor on the lower, and the skin stretched between them at the corners)
    b.quad('roof', maw, H(0.2, 2.9, -1.3), H(6.6, 1.5, -1.25), H(6.6, -1.5, -1.25), H(0.2, -2.9, -1.3), 0.02, maw);
    b.quad('tong', maw, J(0.4, 2.6, 0.75), J(6.2, 1.2, 0.55), J(6.2, -1.2, 0.55), J(0.4, -2.6, 0.75), 0.08, maw);
    b.quad('throat', maw, H(0.4, 2.8, -1.2), H(0.4, -2.8, -1.2), J(0.8, -2.6, 0.7), J(0.8, 2.6, 0.7), -0.3, maw);
    for (const s of [1, -1]) b.tri('gum', maw, H(3.2, s * 2.6, -1.1), J(3.4, s * 2.6, 0.5), H(-0.6, s * 3.2, -1.1), -0.05, maw);
    // (two fangs, as long as the jaw is deep, curved back; a bead of the friend's venom on each)
    const L = (2.4 + 3.6 * Math.min(1, g)) * B;
    for (const s of [1, -1]) {
      const r = H(5.2, s * 1.85, -1.0), m = sum(r, mul(hu, -L * 0.55), mul(hf, 0.5)), e = sum(r, mul(hu, -L), mul(hf, -0.7));
      limb(b, `fang${s}`, tooth, [{ p: r, x: 0.8 * B, y: 0.6 * B }, { p: m, x: 0.55 * B, y: 0.45 * B }, { p: e, x: 0.15, y: 0.15 }], hf, { n: 5, dk: () => 0.1 });
      if (g > 0.5) b.block('venom', venom, sum(e, mul(hu, -0.7)), mul(l, 0.45), mul(hf, 0.45), mul(hu, 0.7));
    }
    for (const s of [1, -1]) limb(b, 'fang0', tooth, [{ p: J(5.6, s * 1.1, 0.3), x: 0.5, y: 0.5 }, { p: J(5.5, s * 1.0, 1.9), x: 0.12, y: 0.12 }], jd, { n: 4, dk: () => 0.1 });
  } else if (C.tongue > 0.15) {
    // (the tongue: out, forked at its end)
    const k = 1.2 + 3.6 * C.tongue, r = H(7.2, 0, -0.9), m = sum(r, mul(f, k)), end = (s: number): V3 => sum(m, mul(f, 1.8), mul(l, s * 1.2), mul(u, 0.4 * s));
    limb(b, 'tongue', maw, [{ p: r, x: 0.4, y: 0.5 }, { p: m, x: 0.4, y: 0.5 }], u, { n: 4, dk: () => 0.1 });
    for (const s of [1, -1]) limb(b, 'tongue', maw, [{ p: m, x: 0.4, y: 0.4 }, { p: end(s), x: 0.3, y: 0.3 }], u, { n: 4, dk: () => 0.1 });
  }
  void lerp3;
  return { tip: lerp3(snout, jaw, 0.5), paws: [], mid: sp[Math.floor(n / 2)] };
}
