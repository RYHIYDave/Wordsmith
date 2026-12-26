// THE RAT KING DRAWN ANEW: what his hall does in his fight, by the same hand (ratking_anew.ts): the sluice's flood as a true wave with a
// torn lip, the wheel and the lifting grille that tell it, a drain pipe, bricks knocked loose.
import { M, V3, Heap, add, cross, jar, limb, mix, mul, norm, rng } from './ratking_anew';

const N2 = (s: number) => { const R = rng(s), T = Array.from({ length: 64 }, () => R()); return (x: number): number => { const i = Math.floor(x), f = x - i, g = f * f * (3 - 2 * f); return T[i & 63] * (1 - g) + T[(i + 1) & 63] * g; }; };
/** ONE LANE'S FLOOD: low and fast, sheet over sheet, each with a torn edge that runs ahead in tongues; at its head a white rag of a lip.
 *  From `a` (the gate) to `b` (its front), `w` half its width, `hi`: how high its head stands. `swim`: who is carried in it. */
export function flood(H: Heap, a: V3, b: V3, w: number, hi = 0.5, seed = 1): void {
  const f = norm(add(b, a, -1)), s: V3 = [-f[1], f[0], 0], L = Math.hypot(b[0] - a[0], b[1] - a[1]), R = rng(seed + 3), U: V3 = [0, 0, 1], P = (x: number, y: number, z: number): V3 => add(add(add(a, f, x), s, y), U, z);
  const wide = (x: number): number => w * Math.min(1.05, 0.62 + x * 0.16), N = Math.max(3, Math.round(L / 1.35));
  // sheets, the hindmost lowest: each lies over the one that ran before it, thin, flat, its front torn
  for (let k = 0; k <= N; k++) {
    const x1 = L * (k / N), head = k === N, x0 = Math.max(0, x1 - (head ? 2.6 : 3.4)), n = 20, na = N2(seed + k * 7), nb = N2(seed + k * 7 + 3), z1 = head ? hi : 0.1 + 0.1 * R(), z0 = 0.03, off = (R() - 0.5) * 0.5, ww = wide(x1) * (head ? 1.05 : 0.7 + 0.35 * R());
    const F = (j: number): number => { const y = j / n * 2 - 1; return x1 + (na(j * 0.3) - 0.55) * (head ? 1.8 : 2.4) - 0.95 * y * y; }, Y = (j: number, x: number): number => Math.max(-wide(x1) * 1.08, Math.min(wide(x1) * 1.08, (j / n * 2 - 1) * ww + off)) * (1 + 0.34 * (na(x * 0.7 + 20) - 0.6));
    H.owner++; const m = 4; for (let j = 0; j < n; j++) { const band = nb(j * 0.9), t0 = band > 0.68 ? 0.6 : band > 0.42 ? 0 : -0.5; for (let i = 0; i < m; i++) { const q = (jj: number, ii: number): V3 => { const u = ii / m, x = x0 + (F(jj) - x0) * u; return P(x, Y(jj, x), z0 + (z1 - z0) * u ** 1.6 * (1 - 0.5 * (jj / n * 2 - 1) ** 4)); }; H.quad(q(j, i), q(j, i + 1), q(j + 1, i + 1), q(j + 1, i), M.Water, t0 - 1.2 + (i === m - 1 ? 0.7 : 0) + (head ? 0.4 : 0), U, 0.97); } }
    // the torn lip: white rags, long and short, that hang over its edge
    H.owner++; for (let j = 0; j < n; j++) { const skip = R() < (head ? 0.06 : 0.45); if (skip) continue; const zz = (jj: number): number => z1 * (1 - 0.5 * (jj / n * 2 - 1) ** 4), A = P(F(j), Y(j, F(j)), zz(j)), B = P(F(j + 1), Y(j + 1, F(j + 1)), zz(j + 1)), bk = (head ? 0.34 : 0.16) * (0.5 + R()), Ab = P(F(j) - bk, Y(j, F(j)), zz(j) + 0.02), Bb = P(F(j + 1) - bk * (0.4 + R()), Y(j + 1, F(j + 1)), zz(j + 1) + 0.02), l = head ? 0.05 + (R() < 0.3 ? 0.4 : 0.14) * R() : 0.06 + R() * 0.1, tip = add(add(mix(A, B, 0.2 + 0.6 * R()), f, l), U, -zz(j) * (0.6 + 0.4 * R()));
      H.quad(Ab, A, B, Bb, M.Water, head ? 2.9 - R() * 1.8 : 0.9, U, 0.8); if (R() < 0.45) H.tri(A, tip, B, M.Water, head ? 1.6 + (R() - 0.3) * 1.4 : 0.6, add(U, f, 0.4), 0.7); if (head) H.quad(add(A, f, -0.04), P(F(j) + 0.05, Y(j, F(j)), 0.01), P(F(j + 1) + 0.05, Y(j + 1, F(j + 1)), 0.01), add(B, f, -0.04), M.Water, -2.2, f, 0.5); }
  }
  // long streaks that run with it, broken
  for (let i = 0; i < L * 1.3; i++) { const x = R() * (L - 1.4), y = (R() * 2 - 1) * wide(x) * 0.85, l = 0.8 + R() * 2.0, z = 0.2 + 0.06 * R(); H.owner++; H.quad(P(x, y, z), P(x + l, y + 0.02, z), P(x + l * 0.9, y + 0.05, z), P(x + 0.1, y + 0.045, z), M.Water, 0.2 + R() * 1.1, U, 0.9); }
  for (let i = 0; i < 22; i++) { const p = P(L + 0.1 + R() * 1.1, (R() * 2 - 1) * w, hi * (0.3 + R() * 1.3)), r = 0.025 + R() * 0.05, d: V3 = norm([R() - 0.5, R() - 0.5, R() - 0.3]); H.owner++; H.tri(add(p, d, r * 1.8), add(p, cross(d, f), r), add(p, cross(d, f), -r), M.Water, 3 + R() * 1.5, U, 0.6); }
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
