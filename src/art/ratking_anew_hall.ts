// THE RAT KING DRAWN ANEW: what his hall does in his fight, by the same hand (ratking_anew.ts): the sluice's flood as a true wave with a
// torn lip, the wheel and the lifting grille that tell it, a drain pipe, bricks knocked loose.
import { M, V3, Heap, add, cross, jar, limb, mix, mul, norm, rng } from './ratking_anew';

const N2 = (s: number) => { const R = rng(s), T = Array.from({ length: 64 }, () => R()); return (x: number): number => { const i = Math.floor(x), f = x - i, g = f * f * (3 - 2 * f); return T[i & 63] * (1 - g) + T[(i + 1) & 63] * g; }; };
/** ONE LANE'S FLOOD: from `a` (the gate) to `b` (its front), `w` half its width. `hi`: how high the wave stands at its front. */
export function flood(H: Heap, a: V3, b: V3, w: number, hi = 1.15, seed = 1): void {
  const f = norm(add(b, a, -1)), s: V3 = [-f[1], f[0], 0], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n1 = N2(seed), n2 = N2(seed + 5), n3 = N2(seed + 9), R = rng(seed + 3), U: V3 = [0, 0, 1];
  const nx = Math.round(L / 0.42), ny = 11, edge = (x: number, y: number): number => y * Math.min(1, 0.55 + x * 0.2) * (w + (n1(x * 0.6 + (y > 0 ? 20 : 0)) - 0.45) * 1.15 + (x > L - 2 ? 0.25 : 0));
  // (its front runs ahead in tongues)
  const lead = (y: number): number => (n2(y * 2.2 + 7) - 0.4) * 1.0 - 0.75 * y * y;
  const top = (x: number, y: number): number => { const d = L - x, sw = hi * Math.exp(-((Math.max(0, d) / 1.5) ** 2)) * (0.72 + 0.55 * n3(y * 2.6 + 3)) * (1 - 0.55 * y ** 4); return 0.06 + 0.09 * n1(x * 1.3 + y * 3) + 0.07 * Math.sin(x * 1.7 + y * 4) * (1 - y * y) + sw; };
  const P = (i: number, j: number): V3 => { const y = j / (ny - 1) * 2 - 1, x0 = i / nx * L, x = x0 + lead(y) * Math.max(0, 1 - (L - x0) / 2.5); return add(add(add(a, f, x), s, edge(x0, y)), U, Math.abs(y) === 1 ? 0.015 : top(x0, y)); };
  H.owner++;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny - 1; j++) { const x = i / nx * L, y = (j + 0.5) / (ny - 1) * 2 - 1, st = n2(j * 1.7 + Math.floor((x + n1(j * 2.1) * 6) / 1.9) * 3.1), t = -1.7 + (st > 0.66 ? 2.3 : st > 0.48 ? 1.1 : st < 0.2 ? -0.9 : 0) + (Math.abs(y) > 0.86 ? -0.9 : 0) - (L - x < 1.6 ? 0 : 0.4); H.tri(P(i, j), P(i + 1, j), P(i + 1, j + 1), M.Water, t, U, 0.35); H.tri(P(i, j), P(i + 1, j + 1), P(i, j + 1), M.Water, t + (R() - 0.5) * 0.9, U, 0.35); }
  // the lip: it stands over and falls, torn into rags; dark under it
  const m = 17, C = (j: number, k: number): V3 => { const y = j / m * 2 - 1, h = top(L, y * 0.96), c = [[0, 1], [0.42, 1.06], [0.72, 0.82], [0.7, 0.42], [0.36, 0.2], [0.42, 0]][k]; const q = 0.75 + 0.6 * n1(j * 0.9 + 3); return add(add(add(a, f, L + lead(y) + c[0] * hi * 0.95 * q), s, edge(L, y)), U, c[1] * h); };
  for (let j = 0; j < m; j++) for (let k = 0; k < 5; k++) { H.owner++; const g = [0.4, 1.4, 0.2, -1.6, -0.8][k]; H.quad(C(j, k), C(j, k + 1), C(j + 1, k + 1), C(j + 1, k), M.Water, g + (R() - 0.5) * 2.4, k < 2 ? U : f, 0.4);
    if (k === 1 && R() < 0.85) { const c0 = C(j, 2), c1 = C(j + 1, 2), tip = add(add(mix(c0, c1, 0.2 + R() * 0.6), f, 0.18 + R() * 0.35), U, -0.05 - R() * 0.35); H.tri(c0, tip, c1, M.Water, 3.4 - R(), f, 0.3); } }
  // what flies off it: broken bits, never beads
  for (let i = 0; i < 26; i++) { const y = R() * 2 - 1, p = add(add(add(a, f, L + lead(y) + hi * (0.3 + R() * 1.1)), s, edge(L, y)), U, hi * (0.25 + R() * 1.25)), r = 0.03 + R() * 0.07, d: V3 = norm([R() - 0.5, R() - 0.5, R() - 0.3]); H.owner++; H.tri(add(p, d, r * 1.6), add(p, cross(d, f), r), add(p, cross(d, f), -r), M.Water, 3.5 + R() * 1.5, U, 0.6); }
}
/** WATER THAT RUNS AHEAD along the joints of the floor: thin crooked fingers, before the flood. */
export function trickle(H: Heap, a: V3, f: V3, L: number, w: number, seed = 1): void {
  f = norm(f); const s: V3 = [-f[1], f[0], 0], R = rng(seed); H.owner++;
  for (let k = 0; k < 5; k++) { let x = 0, y = (k - 2) / 2 * w * 0.85; const l = L * (0.45 + R() * 0.6); let r = 0.1;
    while (x < l) { const side = R() < 0.4, dx = side ? 0.04 : 0.45 + R() * 0.7, dy = side ? (R() - 0.5) * 0.8 : 0; const p = add(add(a, f, x), s, y), q = add(add(a, f, x + dx), s, cl(y + dy, w)); r *= 0.95; const n = norm(add(q, p, -1)), o: V3 = [-n[1] * r, n[0] * r, 0], u: V3 = [0, 0, 0.02]; H.quad(add(add(p, o), u), add(add(q, o), u), add(add(q, o, -1), u), add(add(p, o, -1), u), M.Water, R() < 0.3 ? 0.4 : -1.4, [0, 0, 1], 0.5); if (!side && R() < 0.5) H.quad(add(add(p, o, 0.5), [0, 0, 0.03]), add(add(q, o, 0.2), [0, 0, 0.03]), add(q, [0, 0, 0.03]), add(p, [0, 0, 0.03]), M.Water, 0.9, [0, 0, 1], 0.5); x += dx; y = cl(y + dy, w); }
  }
}
const cl = (v: number, w: number): number => Math.max(-w, Math.min(w, v));
/** A puddle left after. */
export function puddle(H: Heap, c: V3, r: number, seed: number): void {
  const R = rng(seed), n = 11, o = Array.from({ length: n }, (_, i): V3 => { const g = i / n * 6.283, q = r * (0.6 + 0.6 * R()); return add(c, [Math.cos(g) * q * 1.3, Math.sin(g) * q, 0.012]); }); H.owner++;
  for (let i = 0; i < n; i++) H.tri(add(c, [0, 0, 0.012]), o[i], o[(i + 1) % n], M.Water, -2.6, [0, 0, 1], 0.6); H.owner++; for (let i = 0; i < 2; i++) H.tri(add(o[i * 2], [0.1, 0.1, 0.01]), mix(o[i * 2 + 1], c, 0.35), mix(o[i * 2 + 2], c, 0.2), M.Water, -1.4, [0, 0, 1], 0.6);
}
/** THE SLUICE GATE in the wall: an arch of stone, a grille that lifts (`up` 0 to 1), the iron wheel beside it that turns. `f`: out of the wall. */
export function sluice(H: Heap, c: V3, f: V3, w: number, h: number, up: number, turn: number): void {
  f = norm(f); const s: V3 = [-f[1], f[0], 0], P = (x: number, y: number, z: number): V3 => add(add(add(c, f, x), s, y), [0, 0, 1], z), n = 10; H.owner++;
  const A = (i: number, r: number): V3 => { const g = Math.PI * i / n; return P(0, Math.cos(g) * w * r, h * 0.45 + Math.sin(g) * h * 0.55 * r); };
  for (let i = 0; i < n; i++) H.tri(P(0.01, 0, h * 0.4), add(A(i, 0.98), f, 0.01), add(A(i + 1, 0.98), f, 0.01), M.Ink, 0, f, 0); H.quad(P(0.01, -w, 0), P(0.01, w, 0), P(0.01, w, h * 0.46), P(0.01, -w, h * 0.46), M.Ink, 0, f, 0);
  for (let i = 0; i < n; i++) { H.owner++; const a = A(i, 1), b = A(i + 1, 1), a2 = A(i, 1.25), b2 = A(i + 1, 1.25), o = 0.14; H.quad(add(a, f, o), add(b, f, o), add(b2, f, o), add(a2, f, o), M.Brick, 0.6 + (i % 2) * 0.7, f, 0.4); H.quad(a2, b2, add(b2, f, o), add(a2, f, o), M.Brick, 0.8, [0, 0, 1], 0.4); H.quad(a, b, add(b, f, o), add(a, f, o), M.Brick, -1, [0, 0, -1], 0); }
  for (const y of [-1, 1]) for (let k = 0; k < 3; k++) { H.owner++; const z0 = h * 0.15 * k, z1 = z0 + h * 0.148; H.quad(P(0.14, y * w, z0), P(0.14, y * w * 1.25, z0), P(0.14, y * w * 1.25, z1), P(0.14, y * w, z1), M.Brick, 0.4 + (k % 2) * 0.7, f, 0.4); }
  const z0 = up * h * 0.62; for (let i = -3; i <= 3; i++) { const y = i / 3.4 * w, zt = h * 0.45 + Math.sqrt(Math.max(0, 1 - (y / w) ** 2)) * h * 0.52; H.owner++; if (zt > z0 + 0.05) limb(H, P(0.07, y, z0), P(0.07, y, zt), 0.045, 0.045, M.Iron, 1.2); if (zt > z0 + 0.05) { H.tri(P(0.07, y - 0.05, z0), P(0.07, y + 0.05, z0), P(0.07, y, z0 - 0.17), M.Iron, 1.5, f, 0); } }
  for (const z of [0.22, 0.5, 0.8]) { const q = z0 + z * h * 0.75, half = q < h * 0.45 ? 1 : Math.sqrt(Math.max(0, 1 - ((q - h * 0.45) / (h * 0.55)) ** 2)); if (half > 0.2 && q < h) limb(H, P(0.09, -w * half * 0.96, q), P(0.09, w * half * 0.96, q), 0.05, 0.05, M.Iron, 1); }
  // (the wheel, on its own post)
  const wc = P(0.34, w * 1.25 + 0.75, h * 0.62), R0 = h * 0.33; H.owner++; limb(H, P(0.1, w * 1.25 + 0.75, 0), P(0.1, w * 1.25 + 0.75, h * 0.62), 0.12, 0.1, M.Iron, 0.2); limb(H, add(wc, f, -0.24), add(wc, f, 0.1), 0.09, 0.09, M.Iron, 1.4);
  const Q = (g: number, r: number): V3 => add(add(wc, s, Math.cos(g) * r), [0, 0, 1], Math.sin(g) * r); for (let i = 0; i < 12; i++) limb(H, Q(i / 12 * 6.283, R0), Q((i + 1) / 12 * 6.283, R0), 0.06, 0.06, M.Iron, 1.6); for (let i = 0; i < 6; i++) limb(H, wc, Q(turn + i / 6 * 6.283, R0 * 1.18), 0.04, 0.04, M.Iron, 1.2);
}
/** Bricks knocked out of a wall or a floor. */
export function bricks(H: Heap, c: V3, n: number, r: number, up: number, seed: number, m: M = M.Brick, sz = 0.2): void {
  const R = rng(seed); for (let i = 0; i < n; i++) { const g = R() * 6.283, d = r * Math.sqrt(R()), p = add(c, [Math.cos(g) * d, Math.sin(g) * d, up * R() * (1 - d / r / 1.4) + 0.06]), a = norm([R() - 0.5, R() - 0.5, (R() - 0.5) * (up > 0.3 ? 1 : 0.2)]), b = norm(cross(a, [0.1, 0.2, 1])), e = cross(a, b), k = sz * (0.5 + R()); H.owner++;
    const V = (x: number, y: number, z: number): V3 => add(add(add(p, a, x * k), b, y * k * 0.6), e, z * k * 0.4); for (const [A, B, C, D, o] of [[V(-1, -1, 1), V(1, -1, 1), V(1, 1, 1), V(-1, 1, 1), e], [V(-1, -1, -1), V(1, -1, -1), V(1, 1, -1), V(-1, 1, -1), mul(e, -1)], [V(-1, 1, -1), V(1, 1, -1), V(1, 1, 1), V(-1, 1, 1), b], [V(-1, -1, -1), V(1, -1, -1), V(1, -1, 1), V(-1, -1, 1), mul(b, -1)], [V(1, -1, -1), V(1, 1, -1), V(1, 1, 1), V(1, -1, 1), a], [V(-1, -1, -1), V(-1, 1, -1), V(-1, 1, 1), V(-1, -1, 1), mul(a, -1)]] as const) H.quad(A, B, C, D, m, 0.4, o, 0); }
}
/** DUST thrown low, in flat torn pieces of the floor's own colours. */
export function dust(H: Heap, c: V3, d: V3, n: number, spread: number, seed: number, sz = 0.3): void {
  const R = rng(seed), f = norm(d), s: V3 = [-f[1], f[0], 0]; for (let i = 0; i < n; i++) { const x = R(), p = add(add(add(c, f, x * spread), s, (R() - 0.5) * spread * 0.7 * x), [0, 0, 1], (0.05 + R() * 0.5) * (1 - x * 0.6)), k = sz * (0.4 + R()) * (1 - x * 0.5), q: V3[] = []; for (let j = 0; j < 6; j++) { const g = j / 6 * 6.283 + R() * 0.7; q.push(add(p, [Math.cos(g) * k, 0.1, Math.sin(g) * k * 0.5])); } H.owner++; for (let j = 1; j < 5; j++) H.tri(q[0], q[j], q[j + 1], M.Soot, 0.9 + (j % 2) * 0.5, [-0.3, 0.6, 0.6], 0.8); }
}
export { jar };
