// WHAT THE WARPED WORDSMITH SENDS OUT, PAINTED ANEW (art/wsboss_anew.ts): the pieces of his words and his melds, each by today's name, as many pictures, at today's
// moments (art/endless_boss.ts; art/act1_figs/wsboss.ts WS_THING_MAKERS), in flat pieces under his one light. Baked by tools/wsboss_anew_fx_bake.ts.
//   hammer   Power: “a big hammer materializes from the rune and slams down”, “have it crush straight down, top of the hammer first”: a sledge of iron red from the fire
//   meteor   Flame: a torn lump of slag with its fire dragged out behind it; where it strikes a crown of torn sheets, then low tongues over coals
//   ice      Frost: cut spikes, hard planes      orb   Lightning: “one big orb”, “More crackle”: no ball, a knot of bolts about a white heart
//   flight, trap, cloud   Poison: “poison runes on the ground that trigger like a trap”: the rune cut in a slab the floor has thrown up      tree   Blight: dead wood
import { Px } from '../engine/px';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import { BLIGHT_TREES, FIRE, FROST, METEOR_FROM, POWER, SPORE, SPORE_PODS, blightBits, powerHammerAt, wsSmooth as sm } from './endless_boss';
import { GLYPH } from './icons';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { stage } from './skin';
import { add, cross, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { HOT7, IRON7, SLATE7, at3, sq } from './wsboss_anew';

const D = Math.PI / 180, TAU = Math.PI * 2;
const FIRE7 = ramp7('#4a0c30', '#9a1c34', '#d8441c', '#ff7c18', '#ffb038', '#ffe07a', '#fffbe0'), SLAG7 = ramp7('#120c28', '#241834', '#3c2840', '#5a3c48', '#80564e', '#ac7c60', '#dcb088');
const REDHOT7 = ramp7('#0c0610', '#2c0a14', '#6c1414', '#c43410', '#ff7a1c', '#ffc050', '#fff2c0'), ICE7 = ramp7('#1a2458', '#2a4488', '#4474bc', '#74a8e2', '#aed2f2', '#dceefa', '#ffffff');
const BOLT7 = ramp7('#a01a60', '#e83a80', '#ff7a5a', '#ffc02a', '#ffe848', '#fff8a8', '#ffffff'), GAS7 = ramp7('#1c2a30', '#304434', '#4c6434', '#728a34', '#9cb040', '#c4d060', '#e8ec9a'), POIS7 = ramp7('#142a08', '#2c5410', '#52881a', '#8ec422', '#bae434', '#def674', '#f8ffc4');
const BARK7 = ramp7('#0e0c24', '#1c1a34', '#322e40', '#4e4a4a', '#70705a', '#9a9c78', '#cccca8'), GONE7 = ramp7('#2a2a3c', '#3e3e4e', '#565662', '#72727a', '#909096', '#b0b0b2', '#d0d0ce');

export interface Thing { px: Px; ax: number; ay: number }
/** Painted, on a canvas no greater than it is. `thin`: these names are seen through, as much; `edged`: the names that have the enemy's edge. */
function painted(b: Solid7, edged: RegExp | null, thin?: readonly [RegExp, number, number]): Thing {
  if (!b.tris.length) return { px: new Px(1, 1), ax: 0, ay: 0 };
  const s0 = stage('front', 0, 0, { w: 8, h: 8 });
  let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
  for (const q of b.tris) for (const p of q.p) { const [x, y] = s0.at(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const on = (v: number): number => v + ((2 - (v % 4) + 4) % 4), ax = on(Math.ceil(-x0) + 4), ay = on(Math.ceil(-y0) + 4), W = ax + Math.ceil(x1) + 5, H = ay + Math.ceil(y1) + 5, st = stage('front', ax, ay, { w: W, h: H }), dr = paint7(b, st, [], W, H, null, null, HOT7), out = dr.px;
  const kind = dr.names.map((n) => edged?.test(n) ?? false), at = (k: number): number => (dr.stuff[k] < 0 || dr.piece[k] < 0 ? -1 : kind[dr.piece[k]] ? 1 : 0);
  if (edged) edge(out, ENEMY_RIM);
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    const k = y * W + x;
    if (!out.d[k * 4 + 3]) continue;
    if (at(k) < 0) { let own = false; for (let j = -2; j <= 2 && !own; j++) for (let i = -2; i <= 2; i++) if (at(k + j * W + i) === 1) { own = true; break; } if (!own) out.d[k * 4 + 3] = 0; }
    else if (thin && thin[0].test(dr.names[dr.piece[k]])) out.d[k * 4 + 3] = 0.6 * hash((x + (y >> 1)) >> 3, y >> 2, 93) + 0.4 * hash(x >> 1, y >> 1, 94) < thin[2] ? 0 : Math.round(255 * thin[1]);
  }
  return { px: out, ax, ay };
}
const hotOf = (b: Solid7, r = FIRE7, lift = 0.1): number => b.stuff({ ramp: r, gain: 0, lift, takes: 0, glows: true });
/** The seven tones of what burns, each a stuff of its own: no light falls on it. */
const seven = (b: Solid7, r: typeof FIRE7): number[] => r.map((_, i) => hotOf(b, r, (i + 0.5) / 6.9 - 0.42));
/** A TONGUE OF FIRE: a torn sheet, bent, broad below its middle, its outside darker than its heart. */
function tongue(b: Solid7, m: readonly number[], p: V3, h: number, w: number, bend: V3, seed: number, turn: number): void {
  const x: V3 = [Math.cos(turn), Math.sin(turn), 0], W = [0.72, 1.0, 0.78, 0.42, 0], Z = [0, 0.26, 0.55, 0.8, 1];
  const C = (i: number, k = 1): V3 => add(add(p, [0, 0, h * Z[i] * k]), mul(bend, Z[i] ** 1.6));
  for (const [n, k, tn] of [['a', 1, 2], ['b', 0.72, 3], ['c', 0.5, 4], ['d', 0.28, 6]] as const) {
    const o: V3 = [0.6 * (1 - k), -0.6 * (1 - k), 0.2];
    const rows = Z.map((_, i) => { const j = 0.75 + 0.5 * hash(seed, i, 61), l = 0.75 + 0.5 * hash(seed, i, 62), c = add(C(i, 0.35 + 0.65 * k), mul(o, 3)); return [at3(c, x, -w * W[i] * k * j), at3(c, x, w * W[i] * k * l)]; });
    b.loft(`fire${n}`, m[tn], rows, { open: true });
  }
}
/** A lump of slag: a ball knocked out of round. */
function lump(b: Solid7, name: string, m: number, c: V3, r: number, seed: number, spin = 0): void {
  const nu = 4, nv = 7, rings = Array.from({ length: nu + 1 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / nu, q = Math.max(0.08, Math.cos(a)); return Array.from({ length: nv }, (_z, j) => { const t = (j / nv) * TAU + spin, k = r * (0.78 + 0.42 * hash(seed + i * 7, j, 63)); return add(c, [Math.cos(t) * q * k, Math.sin(t) * q * k, Math.sin(a) * k * 0.92]); }); });
  b.loft(name, m, rings, { dk: (i, j) => 0.12 * (hash(i + seed, j, 64) - 0.5) });
}

function hammer(t: number): Thing {
  const hm = powerHammerAt(t), b = new Solid7();
  if (hm.formed <= 0 || hm.gone >= 1) return painted(b, null);
  const k = 1 - hm.swing / -165, up = 128 + 5 * Math.sin(t * 3.1), sc = (0.35 + 0.65 * sm(hm.formed)) * (1 - 0.6 * hm.gone), c: V3 = [0, 0, up + (25 - up) * k], a = (1 - k) * 2.5 * Math.sin(t * 23) * D;
  const X0 = norm([1, 0.55, 0] as V3), Y = norm([-0.55, 1, 0] as V3), X = add(mul(X0, Math.cos(a)), [0, 0, Math.sin(a)] as V3), Z = cross(X, Y), P = (x: number, y: number, z: number): V3 => at3(at3(c, X, x * sc), Y, y * sc, Z, z * sc);
  // (GLOWING IRON: white gold in its middle, red toward its corners, and black where it has cooled, in broken plates of scale that come off it as it hangs)
  const heat = 0.5 + 0.5 * Math.sin(t * 9), SEV = seven(b, REDHOT7), sm1 = (x: number, y: number, s: number): number => { const i = Math.floor(x), j = Math.floor(y), a = x - i, e = y - j, A = a * a * (3 - 2 * a), E = e * e * (3 - 2 * e), h = (p: number, q: number): number => hash(p, q, s); return (h(i, j) * (1 - A) + h(i + 1, j) * A) * (1 - E) + (h(i, j + 1) * (1 - A) + h(i + 1, j + 1) * A) * E; }, scaleAt = (u: number, v: number): number => 0.62 * sm1(u * 9 + v * 4, v * 13 - u * 3, 65) + 0.38 * sm1(u * 22, v * 34 + u * 9, 67);
  const red = b.stuff({ ramp: REDHOT7, gain: 0.7, lift: 0.1, takes: 0, glows: true, paint: (u, v, tone) => { const q = scaleAt(u, v), edgeU = Math.abs(u - 0.5) * 2, cool = 0.2 + 0.42 * edgeU ** 2; return q < cool ? [SEV[q > cool - 0.05 ? 1 : 0], q > cool - 0.05 ? 1 : 0] : q < cool + 0.07 ? [SEV[3], 3] : Math.max(-2, Math.min(1, Math.round(1.2 - 2 * edgeU + 0.6 * heat))); } }), iron = b.stuff({ ramp: IRON7, gain: 1.6, lift: -0.08, edge: true, gloss: 0.94 }), hot = hotOf(b, REDHOT7, 0.4);
  // (its head: a sledge's, eight-sided, drawn in at the cheeks, the two faces spread by use)
  const R = (x: number, r: number, h: number): V3[] => [[1, 0.5], [0.5, 1], [-0.5, 1], [-1, 0.5], [-1, -0.5], [-0.5, -1], [0.5, -1], [1, -0.5]].map(([y, z]) => P(x, y * r, z * h));
  b.loft('ham', red, [R(-41, 19, 20), R(-38, 24, 25), R(-30, 25, 26), R(-17, 17, 19), R(-9, 19, 21), R(9, 19, 21), R(17, 17, 19), R(30, 25, 26), R(38, 24, 25), R(41, 19, 20)], { cap: [true, true], dk: (i, j) => (i === 0 || i === 8 ? 0.07 : 0) + (j % 2 ? -0.05 : 0.03) });
  // (the haft: up out of its eye, bound in iron, a ring at its end)
  b.loft('hamhaft', iron, along([{ p: P(0, 0, 18), x: 6.4 * sc, y: 6.4 * sc }, { p: P(0, 0, 30), x: 5.0 * sc, y: 5.0 * sc }, { p: P(0, 0, 76), x: 4.4 * sc, y: 4.4 * sc }], X, 8), { cap: [true, true], dk: (_i, j) => (j % 2 ? -0.05 : 0.03) });
  for (const z of [36, 50, 64]) b.loft(`hamband${z}`, iron, along([{ p: P(0, 0, z), x: 5.8 * sc, y: 5.8 * sc }, { p: P(0, 0, z + 4), x: 5.8 * sc, y: 5.8 * sc }], X, 8), { cap: [true, true] });
  b.ball('hamend', iron, P(0, 0, 80), mul(X, 7.6 * sc), mul(Y, 7.6 * sc), mul(Z, 6.6 * sc), 4, 8);
  // (cracked, and burning in the cracks: on each side that is seen)
  const crack = (f: (x: number, z: number) => V3, n: V3, L: readonly (readonly [number, number])[], w: number): void => { for (let i = 0; i + 1 < L.length; i++) { const p = f(L[i][0], L[i][1]), e = f(L[i + 1][0], L[i + 1][1]), s = mul(norm(cross(sub(e, p), n)), w * sc * (1 - 0.12 * i)); b.quad('hamcrack', hot, add(p, s), add(e, s), sub(e, s), sub(p, s)); } };
  for (const [q, n] of [[1, Y], [-1, mul(Y, -1)]] as const) { const f = (x: number, z: number): V3 => P(x, q * 21.4, z); crack(f, n, [[-13, 6], [-6, 2], [-1, 7], [5, -1], [12, 3]], 1.5); crack(f, n, [[5, -1], [2, -9], [7, -14]], 1.2); crack(f, n, [[-6, 2], [-9, -8]], 1.1); }
  crack((x, z) => P(x, z, 22.6), Z, [[-13, -4], [-7, 2], [6, 6], [13, 1]], 1.4);
  for (const q of [1, -1]) crack((x, z) => P(q * 42, x, z), X, [[-12, 9], [-3, 2], [2, 8], [10, -4], [4, -13]], 1.6);
  // (its scale flaking off: black plates, their undersides still red, turning as they fall)
  for (let i = 0; i < 13; i++) { const u = (t * (0.8 + 0.5 * hash(i, 1, 68)) + hash(i, 2, 68)) % 1, a = hash(i, 3, 68) * TAU, o: V3 = [Math.cos(a) * (30 + 9 * u), Math.sin(a) * (30 + 9 * u), 16 - 70 * u * u], q = add(c, mul(o, sc)), sp = t * 9 + i * 2, d: V3 = [Math.cos(sp), Math.sin(sp) * 0.6, Math.sin(sp) * 0.8], e: V3 = [-Math.sin(sp * 0.7), Math.cos(sp * 0.7), 0.3], z = (6.4 - 3 * u) * sc * (0.6 + 0.6 * hash(i, 4, 68)); if (q[2] > 1 && z > 0.6) b.quad(`flake${i}`, SEV[u < 0.35 ? 3 : u < 0.6 ? 2 : i % 3 ? 0 : 1], at3(q, d, z), at3(q, e, z * 0.7), at3(q, d, -z), at3(q, e, -z * 0.7)); }
  b.glows.push({ a: P(-14, -26, 0), b: P(14, -26, 0), r: 14 * sc, k: 0.35 }); b.fire = HOT7;
  // (forming, and breaking: splinters of its own iron)
  const go = Math.max(1 - hm.formed, hm.gone);
  if (go > 0.02) for (let i = 0; i < 16; i++) { const d = norm([hash(i, 1, 66) - 0.5, hash(i, 2, 66) - 0.5, hash(i, 3, 66) - 0.4] as V3), r = 24 + 66 * go * (0.5 + hash(i, 4, 66)), z = (2.4 + 3.4 * hash(i, 5, 66)) * (1 - 0.7 * go); b.block(`hambit${i}`, i % 3 ? red : hot, add(c, mul(d, r)), mul(d, z * 1.7), mul(sq([0, 0, 1], d), z * 0.7), mul(cross(d, sq([0, 0, 1], d)), z * 0.5)); }
  return painted(b, /^ham/);
}
function meteor(k: number, u: number): Thing {
  const b = new Solid7(), fr = Math.round(u * 15), fire = seven(b, FIRE7), slag = b.stuff({ ramp: SLAG7, gain: 1.5, lift: 0.0, edge: true });
  b.fire = FIRE7;
  if (u < 0) {
    const w = (u + FIRE.fall) / FIRE.fall, p = mul(METEOR_FROM, 520 * (1 - w ** 1.15)), back = METEOR_FROM;
    lump(b, 'rock', slag, p, 11, k * 13, fr * 0.7);
    // (its cracks burn; its fire is dragged out behind in torn strips, each its own length)
    for (let i = 0; i < 7; i++) { const a = i * 2.4 + fr, n = norm([Math.cos(a) * 0.8 + 0.3, Math.sin(a) * 0.8 - 0.5, 0.3 - 0.1 * i] as V3), q = add(p, mul(n, 9.8)), x = sq([0, 0, 1], n); b.quad('crack', fire[5], at3(q, x, 3.6), at3(q, cross(n, x), 1.2), at3(q, x, -3.2), at3(q, cross(n, x), -1.2), ); }
    for (let i = 0; i < 15; i++) {
      const a = (i / 15) * TAU, x = sq([Math.cos(a), Math.sin(a), 0], back), L = 34 + 78 * hash(i, fr + k, 67) ** 1.4, r = 10.5 - 0.4 * (i % 4), w0 = 3.4 + 2.6 * hash(i, 3, 67), s = cross(back, x), wav = 4 * Math.sin(i * 2 + fr * 1.9), at = (d: number, o: number, y: number): V3 => at3(at3(at3(p, back, d), x, o), s, y);
      for (const [f, g, tn] of [[1, 1, 1 + (i % 3)], [0.66, 0.6, 4 + (i % 2)], [0.36, 0.34, 6]] as const) { const o = 1 + (1 - f) * 1.6, z = (d: number, y: number): V3 => at(3 + d * L * f, r * (1 - 0.6 * d) * (0.75 + 0.25 * f), y * g + wav * d); b.loft(`fire${tn}`, fire[tn], [[z(0, -w0), z(0, w0)], [z(0.35, -w0 * 1.1), z(0.35, w0)], [z(0.72, -w0 * 0.55), z(0.72, w0 * 0.55)], [z(1, 0), z(1, 0)]].map((q) => q.map((p2) => at3(p2, [0.61, -0.61, 0.5], o))), { open: true }); }
    }
    return painted(b, /^rock/);
  }
  if (u < 0.5) for (let i = 0; i < 9; i++) { const a = i * 2.4 + k, v = 70 + 90 * hash(k, i, 68), q: V3 = [Math.cos(a) * v * u, Math.sin(a) * v * u, 4 + (80 + 80 * hash(k, i, 69)) * u - 300 * u * u]; if (q[2] > 1) lump(b, `bit${i}`, slag, q, 2.4 + 2 * hash(i, 2, 70), i, u * 20); }
  // (the blow: a crown of torn sheets thrown out, two pictures of it whole, gone in four)
  if (u < 0.3) for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU + k, s = 0.5 + 0.8 * hash(k + i, 1, 71), o = 8 + 130 * u, g = Math.max(0, 1 - u / 0.3); tongue(b, fire, [Math.cos(a) * o, Math.sin(a) * o, 0], (26 + 46 * s) * g ** 0.6, (6 + 5 * s) * g ** 0.4, [Math.cos(a) * 26 * s, Math.sin(a) * 26 * s, 0], i + k * 9 + fr, a + Math.PI / 2 + 0.5); }
  // (after: coals, and low fire over them that never stands still)
  const big = 1 + 0.9 * Math.exp(-u * 6);
  for (let i = 0; i < 7; i++) { const a = i * 2.4 + k, r = 5 + 11 * hash(k, i, 72); lump(b, `coal${i}`, slag, [Math.cos(a) * r, Math.sin(a) * r, 1.2], 2.8 + 2.2 * hash(k, i, 73), i + k * 5); }
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + k * 0.7, r = i ? 4 + 11 * hash(k, i, 74) : 0, h = (12 + 17 * hash(k * 31 + i, fr, 75)) * big * (1 - r / 34); tongue(b, fire, [Math.cos(a) * r, Math.sin(a) * r, 0.5], h, 4 + 2.4 * hash(i, fr, 76), [5 * Math.sin(fr * 1.7 + i), 4 * Math.cos(fr * 1.3 + i * 2), 0], i * 5 + fr, -Math.PI / 4 + 0.8 * (hash(i, 1, 77) - 0.5)); }
  b.glows.push({ a: [0, 0, 8], b: [0, 0, 14], r: 10, k: 0.7 });
  return painted(b, /^(coal|bit)/);
}
function ice(v: number, big: number, u: number): Thing {
  const b = new Solid7(), grow = Math.min(1, u / FROST.grow), gone = sm((u - FROST.stand) / 0.18);
  if (gone >= 1) return painted(b, null);
  const m = b.stuff({ ramp: ICE7, gain: 1.7, lift: 0.1, edge: true, gloss: 0.86, shine: 1 }), core = hotOf(b, HOT7, 0.1), n = 4 + ((v + big) % 2), k0 = 977 + v * 31 + big * 7;
  for (let i = 0; i < n; i++) {
    const k = k0 * 100 + i, off: V3 = i ? [(hash(k, 1, 8994) - 0.5) * 17, (hash(k, 2, 8995) - 0.5) * 17, 0] : [0, 0, 0], lean = norm([(hash(k, 3, 8996) - 0.5) * 0.8 + off[0] * 0.05, (hash(k, 4, 8997) - 0.5) * 0.8 + off[1] * 0.05, 1] as V3), tall = (i ? 15 + 15 * hash(k, 5, 8998) : 38) * (1 + 0.2 * big), r = i ? 4 + 2.4 * hash(k, 6, 8999) : 7.4, h = tall * (grow < 1 ? 0.25 + 0.75 * grow : 1 + 0.08 * Math.exp(-(u - FROST.grow) * 12)) * (1 - 0.7 * gone), x = sq([1, 0, 0], lean), y = cross(lean, x);
    const f = (_d: number, j: number): number => 0.72 + 0.5 * hash(k, j, 78), at = (z: number): V3 => at3(off, lean, z);
    b.loft(`ice${i}`, m, [ring(at(-2), mul(x, r * 1.1), mul(y, r * 1.1), 5, f), ring(at(h * 0.3), mul(x, r), mul(y, r), 5, f), ring(at(h * 0.72), mul(x, r * 0.62), mul(y, r * 0.62), 5, f), ring(add(at(h), mul(x, r * 0.2)), mul(x, 0.2), mul(y, 0.2), 5)], { dk: (_i, j) => (j % 2 ? -0.1 : 0.08) });
    if (!i) { const p = at(h * 0.18), e = at(h * 0.5), n1: V3 = [0.7, -0.7, 0]; b.quad('heart', core, at3(p, x, 0.8, n1, r * 1.12), at3(e, x, 0.6, n1, r * 0.92), at3(e, x, -0.6, n1, r * 0.92), at3(p, x, -1.0, n1, r * 1.12)); }
    if (u < 0.15 || gone > 0) { const w = u < 0.15 ? u : u - FROST.stand; for (let q = 0; q < 3; q++) { const a = q * 2.1 + i * 1.3, c: V3 = [off[0] + Math.cos(a) * (5 + 90 * w), off[1] + Math.sin(a) * (5 + 90 * w), 3 + 60 * w - 200 * w * w + (gone > 0 ? h * 0.5 : 0)], d = norm([Math.cos(a), Math.sin(a), 1] as V3); if (c[2] > 0) b.block(`iceshard${i}${q}`, m, c, mul(d, 3.2), mul(sq([0, 0, 1], d), 1.2), mul(cross(d, sq([0, 0, 1], d)), 0.8)); } }
  }
  return painted(b, /^ice/);
}
function orb(t: number, swell: number): Thing {
  const b = new Solid7(), hot = seven(b, BOLT7), c: V3 = [0, 0, 70], R = 25 * (1 + 0.42 * swell), fr = Math.round(t * 15), n = 15 + Math.round(6 * swell);
  // (a white heart, ragged; and round it bolts bent about one another, broken, never the same twice)
  lump(b, 'heart', hot[3], c, R * 0.5, fr); lump(b, 'heart2', hot[5], add(c, [3, -3, 2.4]), R * 0.4, fr + 3); lump(b, 'heart3', hot[6], add(c, [8, -8, 6.5]), R * 0.27, fr + 5);
  const seg = (p: V3, e: V3, w: number, tn: number, name: string): void => { const d = norm(sub(e, p)), to: V3 = norm([0.61, -0.61, 0.5]), s = norm(cross(d, to), [0, 0, 1]); b.quad(`${name}${tn}`, hot[tn], at3(p, s, w), at3(e, s, w * 0.8), at3(e, s, -w * 0.8), at3(p, s, -w)); b.quad(`${name}6`, hot[6], at3(p, s, w * 0.46, to, 0.8), at3(e, s, w * 0.38, to, 0.8), at3(e, s, -w * 0.38, to, 0.8), at3(p, s, -w * 0.46, to, 0.8)); };
  for (let i = 0; i < n; i++) {
    const ax = norm([hash(i, fr >> 1, 79) - 0.5, hash(i, fr >> 1, 80) - 0.5, hash(i, fr >> 1, 81) - 0.5] as V3), x = sq([0, 0, 1], ax), y = cross(ax, x), a0 = hash(i, fr, 82) * TAU, arc = 1.4 + 2.2 * hash(i, 2, 82), N = 7, tilt = (hash(i, fr, 83) - 0.5) * 0.9;
    let p: V3 | null = null;
    for (let j = 0; j <= N; j++) { const a = a0 + (arc * j) / N, r = R * (0.82 + 0.36 * hash(i * 9 + j, fr, 84)), e = at3(at3(at3(c, x, Math.cos(a) * r), y, Math.sin(a) * r), ax, tilt * R * 0.7); if (p) seg(p, e, 2.0 * (1 - 0.09 * j), i % 3 === 0 ? 1 : i % 3 === 1 ? 3 : 4, 'bolt'); p = e; }
    // (and out of it, crackling away to nothing)
    if (i % 3 === 0 && p) { let d = norm(sub(p, c)); for (let j = 0; j < 4; j++) { d = norm(add(d, [hash(i, j + fr, 85) - 0.5, hash(i, j + fr, 86) - 0.5, hash(i, j + fr, 87) - 0.5] as V3)); const e = add(p, mul(d, 6 + 5 * swell)); seg(p, e, 1.5 - 0.3 * j, 3, 'bolt'); p = e; } }
  }
  return painted(b, null);
}
const LEX = GLYPH.poison as readonly string[];
function trap(u: number, sw: number): Thing {
  const b = new Solid7(), grow = sm(u / SPORE.sprout), pulse = 0.5 + 0.5 * Math.sin(u * 4), R = 19 * (0.6 + 0.4 * grow) * (1 + 0.15 * sw), s = b.stuff({ ramp: SLATE7, gain: 1.4, lift: -0.02, edge: true }), hot = hotOf(b, POIS7, sw > 0.3 ? 0.44 : 0.1 + 0.2 * pulse);
  // (the floor broken up round it in five slabs, each tilted its own way, the seams between them burning; the rune cut across them)
  for (let i = 0; i < 6; i++) { const a0 = (i / 6) * TAU + 0.2, a1 = ((i + 0.86) / 6) * TAU + 0.2, h = 2.2 * grow + 2.4 * sw * hash(i, 1, 88), r = R * (0.88 + 0.2 * hash(i, 2, 88)), top = (a: number, q: number): V3 => [Math.cos(a) * r * q, Math.sin(a) * r * q, h * (0.55 + 0.6 * q)], bot = (p: V3): V3 => [p[0] * 1.05, p[1] * 1.05, 0], A = top(a0, 0.16), B = top(a0, 1), C = top((a0 + a1) / 2, 1.08), E = top(a1, 0.94), F = top(a1, 0.16); b.tri(`slab${i}`, s, A, B, C, 0.06); b.tri(`slab${i}`, s, A, C, E, 0.0); b.tri(`slab${i}`, s, A, E, F, -0.05); for (const [p, e] of [[B, C], [C, E], [E, F]] as const) b.quad(`slab${i}`, s, p, e, bot(e), bot(p), -0.1); }
  b.loft('glowin', hot, [ring([0, 0, 0.3], [R * 0.95, 0, 0], [0, R * 0.95, 0], 12), ring([0, 0, 0.5], [R * 0.1, 0, 0], [0, R * 0.1, 0], 12)], {});
  const n = LEX.length, m = LEX[0].length, z = (R * 1.18) / Math.max(n, m), x: V3 = [0.7, 0.7, 0], y: V3 = [-0.7, 0.7, 0], lift = 3.6 * grow + 1.6 * sw;
  if (grow > 0.5) LEX.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '.') return; const c = at3(at3([0, 0, lift], x, (i - (m - 1) / 2) * z), y, ((n - 1) / 2 - j) * z); b.quad('rune', hot, at3(c, x, z * 0.52, y, z * 0.52), at3(c, x, -z * 0.52, y, z * 0.52), at3(c, x, -z * 0.52, y, -z * 0.52), at3(c, x, z * 0.52, y, -z * 0.52), ch === 'o' ? 0.3 : 0.12); }));
  return painted(b, /^slab/);
}
function cloud(u: number): Thing {
  const b = new Solid7(), fade = 1 - sm((u - SPORE.cloud * 0.55) / (SPORE.cloud * 0.45)), gas = b.stuff({ ramp: GAS7, gain: 0.95, lift: 0.0, soft: 1.5, takes: 0 });
  for (let j = 0; j < 30; j++) { const a = j * 2.4, sp = (8 + 38 * Math.sqrt(Math.min(1, u / 0.5))) * Math.sqrt((j + 0.6) / 30), r = (9 + 9 * Math.min(1, u / 0.4)) * (0.8 + 0.35 * hash(j, 1, 89)) * (1.15 - 0.4 * (j / 30)) * (0.8 + 0.2 * fade), c: V3 = [Math.cos(a) * sp, Math.sin(a) * sp, r * 0.5 + 15 * (1 - j / 34) +  12 * Math.min(1, u / 0.7) * hash(j, 2, 89) + 5 * u]; if (r > 2) b.ball('gas', gas, c, [r, 0, 0], [0, r * 0.94, 0], [0, 0, r * 0.62], 7, 12); }
  return painted(b, null, [/^gas/, 0.4 + 0.38 * fade, 0.95 * (1 - fade)]);
}
function flight(t: number): Thing {
  const b = new Solid7(), m = b.stuff({ ramp: POIS7, gain: 1.4, lift: -0.04, edge: true }), hot = hotOf(b, POIS7, 0.1);
  for (const [i, pod] of SPORE_PODS.entries()) {
    if (!(t > SPORE.burst && t < pod.land)) continue;
    const at = (q: number): V3 => { const u = Math.max(0, q - SPORE.burst) / (pod.land - SPORE.burst); return [pod.at[0] * u, pod.at[1] * u, 70 * (1 - u) + 50 * Math.sin(Math.PI * u)]; }, p = at(t), back = norm(sub(at(t - 0.06), p), [0, 0, 1]);
    lump(b, `pod${i}`, m, p, 4.6, i, t * 14);
    if (len(back) > 0) b.loft('trail', hot, along([{ p: at3(p, back, 2), x: 2.6, y: 2.6 }, { p: at3(p, back, 9), x: 1.7, y: 1.7 }, { p: at3(p, back, 18), x: 0.2, y: 0.2 }], sq([0, 0, 1], back), 4), {});
  }
  return painted(b, /^pod/);
}
/** The Blight's trees: today's very limbs, as wood: six-sided, their bark split; and as they die they pale and fall to pieces. */
function tree(n: number, u: number, life: number): Thing {
  const tr = BLIGHT_TREES[n], b = new Solid7(), old = Math.max(0, u - life * 0.72) / (life * 0.28), O: V3 = [tr.at[0], tr.at[1], 0], bark = b.stuff({ ramp: old > 0.15 ? GONE7 : BARK7, gain: 1.6, lift: 0.0, edge: true, paint: (a, v) => (hash(Math.floor(v * 12), Math.floor(a * 5 + 3 * hash(Math.floor(v * 12), 1, 90)), 91) < 0.24 ? -1 : 0) }), hot = hotOf(b, HOT7, 0.1);
  let i = 0;
  blightBits(tr.t + u, (_part, _piece, q) => {
    i++;
    if (q.k === 'rod' && q.rb < 12 && len(sub(q.b, q.a)) > 3) {
      const p = sub(q.a, O), e = sub(q.b, O), d = norm(sub(e, p)), x = sq([1, 0, 0], d), bow = at3(lerp3(p, e, 0.5), x, len(sub(e, p)) * 0.05 * (hash(i, 1, 92) - 0.5) * 2);
      b.loft(`tree${i}`, bark, along([{ p: at3(p, d, -q.ra * 0.5), x: q.ra * 1.06, y: q.ra }, { p: bow, x: (q.ra + q.rb) * 0.54, y: (q.ra + q.rb) * 0.48 }, { p: at3(e, d, q.rb * 0.4), x: Math.max(0.5, q.rb), y: Math.max(0.5, q.rb * 0.92) }], x, 6, 15), { cap: [true, true], dk: (_a, j) => (j % 2 ? -0.06 : 0.04) });
      if (q.ra > 6 && old < 0.1) { const y = norm([0.7, -0.7, 0] as V3); b.quad('split', hot, at3(at3(p, d, 4), y, q.ra * 1.12, x, 0.9), at3(at3(e, d, -4), y, q.rb * 1.14, x, 0.4), at3(at3(e, d, -4), y, q.rb * 1.14, x, -0.4), at3(at3(p, d, 4), y, q.ra * 1.12, x, -0.9)); }
    }
  }, (x, y) => Math.hypot(x - tr.at[0], y - tr.at[1]) < 1);
  return painted(b, old > 0.1 ? null : /^tree/);
}
/** Today's names: how many pictures each has, and how one is painted (`fps` 15). */
export const TREES = [0, 1, 2, 3, 5, 8, 12];
export function thing(name: string, i: number, fig: { FALL: number; LAND: number; ICE_U: readonly number[]; TRAP: { grow: number; pulse: number; snap: number }; TREE_LIFE: number }): Thing {
  const t = i / 15, k = Number(name.slice(-1));
  if (name === 'hammer') return hammer(POWER.cast + t);
  if (name.startsWith('meteor')) return meteor(k, i < fig.FALL ? -FIRE.fall + t : i < fig.FALL + fig.LAND ? (i - fig.FALL) / 15 : 0.6 + (i - fig.FALL - fig.LAND) / 15);
  if (name.startsWith('ice')) return ice(Number(name[3]), Number(name[4]), fig.ICE_U[i]);
  if (name.startsWith('orb')) return orb(t, [0, 0.5, 1][k]);
  if (name === 'flight') return flight(SPORE.burst + t);
  if (name === 'trap') return i < fig.TRAP.grow ? trap(t, 0) : i < fig.TRAP.grow + fig.TRAP.pulse ? trap(SPORE.sprout + (i - fig.TRAP.grow) / 15, 0) : trap(SPORE.sprout, (i - fig.TRAP.grow - fig.TRAP.pulse + 1) / fig.TRAP.snap);
  if (name === 'cloud') return cloud(t);
  return tree(TREES[k], t, fig.TREE_LIFE);
}
