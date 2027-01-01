// WHAT THE CROWD THROWS HIM (1 January 2027, his pick: “The crowd arms him”: a net, a trident or a spiked chain): the three of them, as he wears them, as they lie in his hand and as they go. Painted by the same
// painter as he is, in the same lengths and the same light, at one dot to a dot.
//   THE TRIDENT   as long as he is tall: a dark shaft bound in bronze and red, a bronze head, three barbed tines, the middle one longest: no fork.
//   THE NET       real netting: a square mesh of pale cord, a thick cord round it and lead weights on that.
//   THE CHAIN     iron links, each turned a quarter against the next, spikes along it, a spiked ball at its end.
// Lengths are the skeleton's. Nothing here knows a move: gladiator_crowd.ts says where each is, picture by picture.
import { GF_BODY as B } from './gladiator_bones';
import type { GfPosed } from './gladiator_bones';
import { Form, add, at3, clamp, cross, dot, len, lerp3, mul, norm, ring, sq, step, sub, tones } from './gladiator_paint';
import type { Look, Stuff, V3 } from './gladiator_paint';
import { about } from '../skeleton';

// --- WHAT THEY ARE MADE OF
const soft = (lo: number, hi: number, dark: number, sky: number) => (d: Look): number => { const lit = lo + (hi - lo) * d.nl, night = dark + sky * clamp(d.ny); return night + (lit - night) * step(0.3, 0.7, d.sun) - 0.7 * d.occ; };
const metal = (d: Look): number => { const lit = 0.9 + 2.75 * d.nl + 0.45 * step(0.86, 0.97, d.nl), night = 0.75 + 0.9 * clamp(0.7 * d.ny + 0.35 * d.nz); return night + (lit - night) * step(0.3, 0.7, d.sun) - 0.6 * d.occ; };
const WOOD = tones('#2a1a3c', '#4a2c40', '#7a4a40', '#b0764a', '#e0b070'), GOLD = tones('#332152', '#623f38', '#b07c26', '#f5c43c', '#fff8c4'), STEEL = tones('#1d1c4e', '#4a64a0', '#94b8d0', '#e2f2f2', '#fffef6');
const IRON = tones('#17163c', '#343a66', '#5f7196', '#9cb2c6', '#eaf4f4'), RED = tones('#4a1046', '#74103a', '#bd1a2a', '#f2402c', '#ff8c56'), ROPE = tones('#4a3050', '#8c6650', '#cda670', '#f4dca0', '#fffbe0'), LEAD = tones('#1d1c4e', '#46507c', '#7e90ac', '#c0d2dc', '#f4fcfc');
const CYAN = tones('#1295b2', '#22d0e0', '#7af0f0', '#d8fffa');
const wood: Stuff = { tones: WOOD, shade: soft(1.0, 3.9, 0.7, 0.8), rim: 0.6, under: 0.8, whole: 3, bold: 1.4 };
const gold: Stuff = { tones: GOLD, shade: metal, rim: 0.8, under: 0.8, whole: 3, bold: 1.3 };
const steel: Stuff = { tones: STEEL, shade: (d) => 1.7 + 2.6 * d.nl + 0.6 * clamp(d.ny) - (d.sun > 0.4 ? 0 : 0.5), rim: 0.8, under: 0.3, least: 1, whole: 2, bold: 1.5 };
const red: Stuff = { tones: RED, shade: soft(1.4, 3.8, 1.0, 0.7), rim: 0.4, under: 0.8, whole: 3, bold: 1.3 };
const iron: Stuff = { tones: IRON, shade: (d) => 1.1 + 2.9 * d.nl + 0.5 * clamp(d.ny) - (d.sun > 0.4 ? 0 : 0.5), rim: 0.9, under: 0.7, least: 0, whole: 2, bold: 1.6 };
const rope: Stuff = { tones: ROPE, shade: (d) => 1.9 + 1.9 * d.nl - (d.sun > 0.4 ? 0 : 0.6) - 0.5 * d.occ, rim: 0.4, under: 0.5, least: 1, whole: 1, bold: 2.6 };
/** Cord that lies behind other cord. */
const shade_: Stuff = { tones: ROPE, shade: (d) => 0.5 + 1.4 * d.nl - 0.5 * d.occ, rim: 0, under: 0.6, whole: 4 };
const lead: Stuff = { tones: LEAD, shade: metal, rim: 0.8, under: 0.5, whole: 2, bold: 1.8 };
const light: Stuff = { tones: CYAN, shade: (d) => 3.2 * d.u, glows: true, bold: 1.4 };

/** The crowd's light along the edge of what he wears of theirs. */
const cyan: Stuff = { tones: CYAN, shade: (d) => 0.4 + 2.2 * d.nl, glows: true, bold: 2 };

export type Thing =
  | { what: 'trident'; /** the middle of its grip */ at: V3; way: V3; /** the line its tines lie along */ flat: V3; /** edged with the crowd's light */ lit?: boolean }
  | { what: 'chain'; /** its middle line, from the end he has to the ball */ line: readonly V3[]; lit?: boolean; /** what its links lie flat to, where it lies on him */ on?: V3; ball?: V3; /** no ball at its end: a piece of it */ tail?: boolean }
  | { what: 'net'; /** where a place of it is: `r` 0 its middle to 1 its rim, `a` radians round it */ of: (r: number, a: number) => V3; /** how many cords each way */ cords: number; lit?: boolean; thick?: number; /** cord behind cord is darker than this far from the eye */ }
  | { what: 'fold'; /** the net hung over him: its middle line over the shoulder, how broad it is there, the way out from him */ line: readonly V3[]; out: readonly V3[]; wide: readonly number[]; lit?: boolean };

// --- THE TRIDENT
export const TRIDENT = { butt: -36, socket: 20, bar: 24.5, tip: 53, half: 10.2 } as const;
/** A tine: a flat blade along points of its own, [out to the side, along]: how broad at each. Its barbs stand back. */
function trident(f: Form, t: Thing & { what: 'trident' }): void {
  const w = t.way, s = sq(t.flat, w), n = norm(cross(w, s)), T = TRIDENT, P = (d: number, a = 0, b = 0): V3 => at3(t.at, w, d, s, a, n, b), rod = (name: string, st: Stuff, rows: readonly (readonly [number, number])[], sh = 0): void => { f.begin(name, st, sh); f.loft(rows.map(([d, r]) => ring(P(d), s, r, n, r, 10)), { cap: [true, true] }); };
  rod('tri_shaft', wood, [[T.butt + 3, 1.35], [-20, 1.5], [0, 1.55], [T.socket, 1.5]]);
  rod('tri_butt', gold, [[T.butt - 3, 0.1], [T.butt + 0.5, 1.9], [T.butt + 2, 2.1], [T.butt + 4, 1.9]], 0.2);
  for (const [i, d] of [-13, 9].entries()) rod(`tri_band${i}`, gold, [[d - 1, 1.9], [d + 1, 1.9]], 0.1);
  rod('tri_wrap', red, [[-11.5, 1.95], [-4, 2.05], [4, 2.05], [7.5, 1.95]]);
  rod('tri_socket', gold, [[T.socket - 4, 2.0], [T.socket - 1, 2.1], [T.socket + 1, 2.9], [T.bar - 2, 2.5], [T.bar + 1.5, 2.9]], 0.2);
  // (two red tails where the head is bound on)
  for (const g of [1, -1]) { f.begin(`tri_tail${g}`, red, g > 0 ? 0.2 : -0.4); const c = P(T.socket - 3, g * 1.6), fall = norm(add(mul(w, -0.55), add([0, 0, -0.8], mul(s, g * 0.4)))), a = sq(n, fall); f.loft([[0, 1.0], [3, 1.5], [6.5, 1.3], [10, 0.2]].map(([d, r]) => [at3(c, fall, d, a, -r), at3(c, fall, d, n, 0.3 * g, a, r)]), { open: true }); }
  const tine = (name: string, pts: readonly (readonly [number, number, number])[], sh: number): void => {
    // (each point: aside, along, half its breadth; a ridge down its middle, so that one side is bright)
    const Q = pts.map(([a, d]) => P(d, a)), dir = Q.map((_, i) => norm(sub(Q[Math.min(Q.length - 1, i + 1)], Q[Math.max(0, i - 1)]), w)), ac = dir.map((d) => norm(cross(n, d)));
    for (const g of [1, -1]) { f.begin(`${name}${g > 0 ? 'a' : 'b'}`, steel, g > 0 ? 0.7 : -0.5 + sh); for (const o of [1, -1]) f.loft(Q.map((q, i) => [at3(q, ac[i], g * pts[i][2]), at3(q, n, o * Math.min(1.25, pts[i][2] * 0.7))]), { open: true, hard: true }); }
  };
  const head = (name: string, x: number, root: readonly (readonly [number, number, number])[], tip: number, big: number, sh: number): void => tine(name, [...root, [x, tip - 10 * big, 1.2], [x, tip - 9.2 * big, 1.2], [x, tip - 12 * big, 4.5 * big], [x, tip - 9.4 * big, 3.3 * big], [x, tip - 4 * big, 1.7 * big], [x, tip, 0.05]], sh);
  head('tri_mid', 0, [[0, T.bar, 2.0], [0, T.bar + 5, 1.5]], T.tip, 1.12, 0);
  for (const g of [1, -1]) head(`tri_side${g > 0 ? 'L' : 'R'}`, g * T.half, [[0, T.bar - 0.4, 1.7], [g * 5.4, T.bar - 0.2, 1.6], [g * 9.2, T.bar + 2.4, 1.5], [g * T.half, T.bar + 7, 1.25]], T.tip - 6.5, 0.9, g > 0 ? 0.1 : -0.1);
  if (t.lit) { f.begin('tri_light', light); for (const [x, d0, d1] of [[0, T.bar + 4, T.tip - 12], [T.half, T.bar + 6, T.tip - 17], [-T.half, T.bar + 6, T.tip - 17]] as const) for (const o of [1, -1]) { const a = P(d0, x - 0.4, o * 1.3), b = P(d1, x - 0.4, o * 1.3), c = P(d1, x + 0.4, o * 1.3), d = P(d0, x + 0.4, o * 1.3), q = mul(n, o); f.tri(a, b, c, q, q, q, [0.4, 0], [1, 0], [1, 0]); f.tri(a, c, d, q, q, q, [0.4, 0], [1, 0], [0.4, 0]); } }
}

// --- THE CHAIN
export const CHAIN = { link: 6.6, ball: 5.2 } as const;
/** `line` at even steps of `by`. */
export function even(line: readonly V3[], by: number): V3[] {
  const out: V3[] = [line[0]]; let left = by;
  for (let i = 1; i < line.length; i++) { let a = line[i - 1]; const b = line[i]; let L = len(sub(b, a)); while (L >= left) { a = lerp3(a, b, left / L); out.push(a); L -= left; left = by; } left -= L; }
  return out;
}
function spike(f: Form, c: V3, way: V3, from: number, long: number, r: number): void { const x = sq([0.3, 0.5, 0.8], way), y = cross(way, x); f.loft([[from, r], [from + long * 0.5, r * 0.6], [from + long, 0.05]].map(([d, k]) => ring(at3(c, way, d), x, k, y, k, 6)), { cap: [true, false] }); }
/** `eye`: every second link lies open to whoever looks, the others stand on edge between them: so a chain is read as one from all sides. */
function chain(f: Form, t: Thing & { what: 'chain' }, eye: V3): void {
  const q = even(t.line, CHAIN.link), N = q.length, far = t.ball ?? t.line[t.line.length - 1];
  for (let i = 0; i + 1 < N; i++) {
    const a = q[i], b = q[i + 1], c = lerp3(a, b, 0.5), d = norm(sub(b, a)), u = sq(t.on ? sub(c, t.on) : eye, d, sq([0, 0, 1], d)), v = cross(d, u), flat = i % 2 === 0, x = flat ? v : u, y = flat ? u : v, L = CHAIN.link * 0.5 + 1.5, W = flat ? 3.6 : 2.6, r = 0.95;
    f.begin(`link${i % 2 ? 'B' : 'A'}${i % 4 < 2 ? 0 : 1}`, iron, flat ? 0.55 : -1.15);
    const M = 12, at = (j: number): { p: V3; o: V3 } => { const g = (j / M) * Math.PI * 2, co = Math.cos(g), si = Math.sin(g), e = Math.pow(Math.pow(Math.abs(co), 2.6) + Math.pow(Math.abs(si), 2.6), -1 / 2.6); return { p: at3(c, d, co * e * (L - r), x, si * e * (W - r)), o: norm(add(mul(d, co * 0.7), mul(x, si))) }; };
    f.loft(Array.from({ length: M + 1 }, (_, j) => { const { p, o } = at(j); return Array.from({ length: 5 }, (_2, k) => { const h = (k / 5) * Math.PI * 2; return at3(p, o, Math.cos(h) * r, y, Math.sin(h) * r); }); }));
    if (i % 4 === 1) { f.begin(t.lit ? 'chainlight' : 'chainspike', t.lit ? cyan : steel, 0.2); for (const g of t.on ? [1] : [1, -1]) spike(f, c, t.on ? u : mul(v, g), t.on ? 1.4 : W - 1, 4.2, 1.35); }
  }
  if (t.tail) return;
  // (the ball, all spikes)
  const e = norm(sub(far, q[Math.max(0, N - 1)]), norm(sub(far, t.line[Math.max(0, t.line.length - 2)]), [0, 0, -1])), x = sq([0.2, 0.3, 1], e), y = cross(e, x), R = CHAIN.ball, c = at3(far, e, R * 0.7);
  f.begin('ball', iron, 0.2);
  f.ball(c, mul(x, R), mul(y, R), mul(e, R), 8, 14);
  f.begin('ballspike', steel, 0.2);
  for (const w of [e, ...[0, 60, 120, 180, 240, 300].map((g) => about(x, e, g)), ...[30, 150, 270].map((g) => norm(add(about(x, e, g), mul(e, 0.9)))), ...[90, 210, 330].map((g) => norm(add(about(x, e, g), mul(e, -0.8))))]) spike(f, c, norm(w), R - 0.8, 4.6, 1.45);
}

// --- THE NET: a square mesh, each cord followed from rim to rim
function net(f: Form, t: Thing & { what: 'net' }): void {
  const N = t.cords, k0 = t.thick ?? 0.62, at = (x: number, y: number): V3 => t.of(Math.min(1, Math.hypot(x, y)), Math.atan2(y, x));
  for (const way of [0, 1] as const) for (let i = 0; i < N; i++) {
    const c = ((i + 0.5) / N) * 2 - 1, h = Math.sqrt(Math.max(0, 1 - c * c)), M = Math.max(3, Math.round(h * N * 1.5)), pts = Array.from({ length: M + 1 }, (_, j) => { const s = ((j / M) * 2 - 1) * h; return way ? at(s, c) : at(c, s); });
    f.begin(`cord${way}`, rope, way ? -0.35 : 0.3);
    f.tube(pts, pts.map(() => k0), [0.1, 0.2, 1], 4);
  }
  const M = Math.max(24, N * 4), rim = Array.from({ length: M + 1 }, (_, i) => at(Math.cos((i / M) * Math.PI * 2), Math.sin((i / M) * Math.PI * 2)));
  f.begin('netrim', rope, 0.5);
  f.tube(rim, rim.map(() => k0 * 1.6), [0.1, 0.2, 1], 5, { cap: [false, false] });
  const W = Math.max(10, Math.round(N * 1.5)); f.begin('netlead', lead, 0.2);
  for (let i = 0; i < W; i++) { const p = at(Math.cos((i / W) * Math.PI * 2), Math.sin((i / W) * Math.PI * 2)); f.ball(p, [1.9, 0, 0], [0, 1.9, 0], [0, 0, 2.1], 5, 8); }
}
/** The net as it hangs over his shoulder: three folds of it one over the other, the mesh seen on the uppermost, the leads at both its ends. */
function fold(f: Form, t: Thing & { what: 'fold' }): void {
  const L = t.line, n = L.length, dir = L.map((_, i) => norm(sub(L[Math.min(n - 1, i + 1)], L[Math.max(0, i - 1)]))), ac = L.map((_, i) => norm(cross(t.out[i], dir[i]))), J = 13;
  const row = (i: number, lift: number, wide: number): V3[] => Array.from({ length: J }, (_, j) => { const s = (j / (J - 1)) * 2 - 1, pl = 0.9 * Math.cos(s * Math.PI * 2.5 + i * 0.35); return at3(at3(L[i], ac[i], s * t.wide[i] * wide), t.out[i], lift + pl * (1 - 0.3 * Math.abs(s)) - 1.5 * s * s); });
  f.begin('netback', shade_, -0.2);
  f.loft(L.map((_, i) => row(i, 0.4, 1)), { open: true });
  // (the mesh: cords aslant both ways over it, each followed from edge to edge)
  const on = (u: number, s: number, lift: number): V3 => { const i = clamp(u, 0, 1) * (n - 1), a = Math.min(n - 2, Math.floor(i)), k = i - a, q = (r: number): V3 => { const pl = 0.9 * Math.cos(s * Math.PI * 2.5 + r * 0.35); return at3(at3(L[r], ac[r], s * t.wide[r]), t.out[r], lift + pl * (1 - 0.3 * Math.abs(s)) - 1.5 * s * s); }; return lerp3(q(a), q(a + 1), k); };
  const long = L.reduce((a, p, i) => (i ? a + len(sub(p, L[i - 1])) : 0), 0), wide = Math.max(...t.wide) * 2, du = wide / long, C = Math.round(long / 6.4);
  for (const g of [1, -1]) { f.begin(g > 0 ? 'cord0' : 'cord1', rope, g > 0 ? 0.2 : -0.3); for (let i = -2; i <= C; i++) { const u0 = i / C, pts: V3[] = []; for (let j = 0; j <= 8; j++) { const s = (j / 8) * 2 - 1, u = u0 + du * 1.05 * (g > 0 ? j / 8 : 1 - j / 8); if (u >= 0 && u <= 1) pts.push(on(u, s, 1.15)); } if (pts.length > 1) f.tube(pts, pts.map(() => 0.58), [0.1, 0.2, 1], 4); } }
  f.begin(t.lit ? 'netlight' : 'netrim', t.lit ? cyan : rope, 0.5);
  for (const s of [-1, 1]) f.tube(L.map((_, i) => on(i / (n - 1), s, 0.9)), L.map(() => 0.85), [0.1, 0.2, 1], 5);
  for (const u of [0, 1]) { f.begin('netrim', rope, 0.5); f.tube(Array.from({ length: 7 }, (_, j) => on(u, (j / 6) * 2 - 1, 1)), Array.from({ length: 7 }, () => 0.95), [0.1, 0.2, 1], 5); f.begin('netlead', lead, 0.2); for (let j = 0; j < 4; j++) { const p = on(u, (j / 3) * 2 - 1, 1), e = u ? dir[n - 1] : mul(dir[0], -1); f.ball(at3(p, e, 1.8 + (j % 2)), [1.9, 0, 0], [0, 1.9, 0], [0, 0, 2.3], 5, 8); } }
}
export function things(f: Form, all: readonly Thing[], eye: V3 = [0, 0, 1]): void { for (const t of all) { if (t.what === 'trident') trident(f, t); else if (t.what === 'chain') chain(f, t, eye); else if (t.what === 'net') net(f, t); else fold(f, t); } }

// --- AS HE WEARS THEM
const down: V3 = [0, 0, -1];
/** Slung low across his back (the owner's helper on the first one, its tines up behind his head: “like horns or a crown”): over the right shoulder, the tines down and out behind his left hip. */
export function tridentWorn(p: GfPosed): Thing & { what: 'trident' } {
  const s = p.s, [cf, cl, cu] = s.upper, over = at3(at3(lerp3(s.neck, s.shoulderR, 0.5), cu, 3.6), cf, -5.5), way = norm(add(add(mul(cu, -0.56), mul(cl, 0.7)), mul(cf, -0.44)));
  return { what: 'trident', at: at3(over, way, 19), way, flat: sq(cu, way), lit: true };
}
/** Over his left shoulder: one end on his breast, the other down his back. */
export function netWorn(p: GfPosed, lag: V3 = [0, 0, 0]): Thing & { what: 'fold' } {
  const s = p.s, [cf, cl, cu] = s.upper, top = at3(lerp3(s.neck, s.shoulderL, 0.62), cu, 4.6), line: V3[] = [], out: V3[] = [], wide: number[] = [];
  const fall = norm(add(add(down, mul(cu, -0.5)), mul(lag, 0.05)));
  const F = at3(top, cf, 9.4, cu, -5.2), K = at3(top, cf, -8.6, cu, -4.4);
  for (let i = 3; i >= 1; i--) { line.push(at3(F, fall, i * 5.6, cl, -i * 1.5, cf, 1.2 - 0.2 * i)); out.push(norm(add(cf, mul(cl, 0.15)))); wide.push(6.4 + 0.5 * i); }
  for (const g of [-62, -30, 0, 30, 62]) { const a = (g * Math.PI) / 180; line.push(g < 0 ? at3(top, cf, 9.2 * Math.sin(-a), cu, 9.4 * (Math.cos(a) - 1)) : at3(top, cf, -8.4 * Math.sin(a), cu, 8.6 * (Math.cos(a) - 1))); out.push(norm(at3([0, 0, 0], cf, Math.sin(-a), cu, Math.cos(a)))); wide.push(5.9); }
  for (let i = 1; i <= 5; i++) { line.push(at3(K, fall, i * 5.4, cl, -i * 1.1, cf, -0.9 - 0.12 * i)); out.push(norm(add(mul(cf, -1), mul(cl, 0.15)))); wide.push(6.3 + 0.35 * i); }
  return { what: 'fold', line, out, wide, lit: true };
}
/** Wound round his right forearm, the ball hanging from the wrist. */
export function chainWorn(p: GfPosed, lag: V3 = [0, 0, 0], turns = 3): Thing & { what: 'chain' } {
  const s = p.s, el = s.elbowR, ha = s.handR, d = norm(sub(ha, el)), x = sq(s.upper[1], d), y = cross(d, x), line: V3[] = [], N = Math.round(turns * 14);
  for (let i = 0; i <= N; i++) { const u = i / N, g = u * turns * Math.PI * 2, r = 5.9 - 0.7 * u; line.push(at3(at3(lerp3(el, ha, 0.02 + 0.74 * u), x, Math.cos(g) * r), y, Math.sin(g) * r)); }
  const fall = norm(add(down, mul(lag, 0.06))), e = line[line.length - 1]; for (let i = 1; i <= 4; i++) line.push(at3(e, fall, i * 3.4, norm(add(s.upper[1], [0, 0, 0])), -i * 0.5));
  return { what: 'chain', line, lit: true, on: lerp3(el, ha, 0.4) };
}
void dot;
