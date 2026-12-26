// WHAT LIES IN THE FEN ROUND THE DROWNED EYE'S STONE (floor 10; godot/scripts/act1/eye_feast_army.gd puts them there): four great wrecks of the army he
// swallowed, each its plain well-known self, half out of the water: a siege tower fallen over, a wagon, the ribs of a boat, a broken mast with its rag.
// Few large pieces in three tones (eye_bog.ts paints them); the space is eye_eats.ts's: X across, Y up, Z toward the camera.
import { add3, axes, h3, type V } from './eye_eats';
import { Heap, type Stuff } from './eye_bog';
import { wreck, type Group } from './eye_feast';

const TAU = Math.PI * 2, BED = -152, SEA = -24;
/** (each brought to its size on the phone: whole in the picture beside the stone) */
const SMALL = [0.74, 0.8, 0.62, 0.86];
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const at = (p: V, ...q: (V | number)[]): V => { let r = p; for (let i = 0; i < q.length; i += 2) r = add3(r, q[i] as V, q[i + 1] as number); return r; };
type Ax = [V, V, V];
/** A beam between two places, squared, thick. */
const beam = (H: Heap, a: V, b: V, r: number, sd: number, m: Stuff = 'wood', dk = 0): void => H.shaft([0, 0.34, 0.67, 1].map((t): V => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]), [r, r * 0.96, r * 0.92, r * 0.88], m, { seed: sd, sides: 4, dk });
function wheel(H: Heap, c: V, R: number, n: V, sd: number): void {
  const ax = axes(Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], n), p = (a: number, r: number, z = 0): V => at(c, ax[0], Math.cos(a) * r, ax[1], Math.sin(a) * r, ax[2], z);
  for (let e = 0; e < 10; e++) { const a0 = e * TAU / 10 + 0.02, a1 = a0 + TAU / 10 - 0.04; H.slab([p(a0, R * 0.74), p(a0, R), p(a1, R), p(a1, R * 0.74)], ax[2], 'wood', { high: 1, thick: 11, dk: h3(e, 1, sd) > 0.7 ? 1 : 0 }); }
  for (let e = 0; e < 3; e++) { const a = e * TAU / 6 + 0.3; beam(H, p(a, R * 0.8, -5), p(a + Math.PI, R * 0.8, -5), 5.5, e + sd); }
  H.slab([0, 1, 2, 3, 4, 5].map((e) => p(e * 1.047, R * 0.24, 5)), ax[2], 'iron', { high: 3, thick: 9, dk: 1 });
}
/** A torn cloth: three or four broad sheets of it, each one tone. */
function rag(H: Heap, a: V, b: V, l: number, n: number, sd: number, m: Stuff): void {
  for (let i = 0; i < n; i++) {
    const p = (u: number): V => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)], L = l * (0.6 + 0.5 * h3(i, 1, sd)), u0 = i / n - 0.02, u1 = (i + 1) / n + 0.03, sw = 16 * (h3(i, 2, sd) - 0.5), z = i % 2 ? 7 : 0;
    const A = at(p(u0), [0, 0, 1], z), B = at(p(u1), [0, 0, 1], z), C = at(p(u1), [0, -1, 0], L * 0.55, [1, 0, 0], sw * 0.5, [0, 0, 1], z + 9), D = at(p(u0), [0, -1, 0], L * 0.6, [1, 0, 0], sw * 0.5, [0, 0, 1], z + 9);
    H.slab([A, B, C, D], [0.1 * (i % 2 ? -1 : 1), 0.1, 1], m, { high: 1, thick: 2, dk: i % 2 ? -1 : 1 });
    H.slab([D, C, at(p(u1), [0, -1, 0], L * 0.8, [1, 0, 0], sw), at(p((u0 * 0.4 + u1 * 0.6)), [0, -1, 0], L * 1.0, [1, 0, 0], sw), at(p(u0 * 0.7 + u1 * 0.3), [0, -1, 0], L * 0.78, [1, 0, 0], sw), at(p(u0), [0, -1, 0], L * 0.95, [1, 0, 0], sw)], [0.1, -0.25, 1], m, { high: 1, thick: 2, dk: i % 2 ? -2 : 0 });
  }
}
export const HULKS = ['tower', 'wagon', 'boat', 'mast'] as const;
export function hulk(H: Heap, k: (typeof HULKS)[number]): void {
  if (k === 'tower') {
    // fallen over: its foot with two great wheels to the left, its fighting top to the right, higher; its planked side toward us
    const o: V = [-190, -18, 0], q = 0.36, X: V = [Math.cos(q), Math.sin(q), 0.0], Y: V = [-Math.sin(q), Math.cos(q), 0.22], Z: V = [0, -0.2, 0.98], g = (x: number, y: number, z: number): V => at(o, X, x, Y, y, Z, z), W = 58, D = 58, L = 400;
    for (const y of [-W, W]) for (const z of [-D, D]) beam(H, g(-10, y, z), g(L + (y > 0 ? 34 : 0) - (z < 0 ? 20 : 0), y * 0.86, z * 0.86), 9, y + z);
    for (let f = 0; f < 5; f++) { const x = 8 + f * 96, w = W * (1 - 0.035 * f), d = D * (1 - 0.035 * f); for (const [a, b] of [[[-w, d], [w, d]], [[w, d], [w, -d]], [[-w, -d], [w, -d]]] as const) beam(H, g(x, a[0], a[1]), g(x, b[0], b[1]), 7, f * 7 + a[0]); }
    // (its side: broad boards along it, some gone, one hanging)
    for (let f = 0; f < 4; f++) for (let e = 0; e < 4; e++) { if ((f === 1 && e === 2) || (f === 2 && e >= 2) || (f === 3 && e === 0)) continue; const x0 = 12 + f * 96, w = W * 0.96, y0 = -w + e * w / 2, r = h3(e, f, 6); H.slab([g(x0, y0 + 1.5, D), g(x0 + 90 - 16 * (r > 0.7 ? r : 0), y0 + 2, D * 0.97), g(x0 + 90, y0 + w / 2 - 2, D * 0.97), g(x0, y0 + w / 2 - 1.5, D)], Z, 'wood', { high: 1, thick: 6, dk: (e + f) % 3 === 0 ? -1 : 0 }); }
    for (let f = 0; f < 4; f++) H.slab([g(12 + f * 96, W + 3, D), g(102 + f * 96, W * 0.96 + 3, D), g(102 + f * 96, W * 0.96 + 3, -D), g(12 + f * 96, W + 3, -D)], Y, 'wood', { high: 1, thick: 5, dk: f % 2 ? 0 : 1 });
    // (its fighting top: merlons of plank)
    for (let e = 0; e < 3; e++) { const y = -48 + e * 40; H.slab([g(L - 6, y, D * 0.9), g(L + 44, y + 2, D * 0.9), g(L + 44, y + 25, D * 0.9), g(L - 6, y + 26, D * 0.9)], Z, 'wood', { high: 1, thick: 9, dk: 1 }); }
    H.slab([g(L - 8, -W, D * 0.93), g(L + 8, -W, D * 0.93), g(L + 8, W, D * 0.93), g(L - 8, W, D * 0.93)], Z, 'iron', { high: 1, thick: 6, dk: 1 });
    // (its hide, torn off and hanging over the hole)
    H.slab([g(190, 62, D + 6), g(300, 58, D + 6), g(294, 6, D + 12), g(262, -16, D + 14), g(240, 14, D + 12), g(206, -4, D + 14)], Z, 'flesh', { high: 3, thick: 4, dk: 1 });
    wheel(H, g(-6, W + 14, D + 14), 50, Z, 3); wheel(H, g(-6, W + 14, -D - 10), 50, Z, 8); beam(H, g(-6, W + 14, -D - 10), g(-6, W + 14, D + 14), 8, 4); wheel(H, g(-6, -W - 10, D + 14), 50, Z, 5);
  }
  if (k === 'wagon') wreck(H, 'wagon', [0, 34, 0], axes([-0.42, 0.88, 0.22], [-0.12, -0.12, 1]) as Ax, 2.15);
  if (k === 'boat') {
    // a boat's bones: its keel low out of the water, its ribs in pairs, its stem high at the left
    const x0 = -200, x1 = 190, wide = (u: number): number => 74 * Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.92)) ** 0.7;
    H.shaft([[-262, 176, -4], [-250, 110, 0], [-222, 36, 2], [-170, -26, 4], [0, -52, 6], [200, -52, 6]], [8, 11, 14, 15, 14, 12], 'wood', { seed: 4, sides: 4 });
    for (let i = 0; i < 8; i++) { const u = i / 7, x = lerp(x0 + 26, x1, u), w = wide(u), h = 118 - 46 * u + 16 * h3(i, 1, 2) - (i === 3 ? 52 : i === 6 ? 30 : 0);
      for (const s of [-1, 1]) { const top = s > 0 ? h * 0.74 : h; if (s > 0 && i === 5) continue; H.shaft([[x, -50, 6], [x + 4, -34, 6 + s * w * 0.62], [x + 2, 10, 6 + s * w], [x - 4, top * 0.62, 6 + s * w * 1.04], [x - 12, top, 6 + s * w * 0.9]], [10, 10, 9, 8, 5], 'wood', { seed: i * 3 + s, sides: 4, dk: s < 0 ? -1 : 0 }); } }
    // (two strakes still on her far side, one on the near)
    for (let e = 0; e < 2; e++) for (let i = 0; i < 6; i++) { if (e === 1 && i > 3) continue; const u0 = i / 7, u1 = (i + 1.06) / 7, y = 6 + e * 34, X = (u: number): number => lerp(x0 + 26, x1, u); H.slab([[X(u0), y, 6 - wide(u0) * 1.08], [X(u1), y - 3, 6 - wide(u1) * 1.08], [X(u1), y + 27, 6 - wide(u1) * 1.08], [X(u0), y + 30, 6 - wide(u0) * 1.08]], [0, 0.1, 1], 'wood', { high: 1, thick: 5, dk: -1 }); }
    for (let i = 0; i < 4; i++) { const u0 = i / 7, u1 = (i + 1.04) / 7, X = (u: number): number => lerp(x0 + 26, x1, u); H.slab([[X(u0), -26, 6 + wide(u0) * 1.12], [X(u1), -26, 6 + wide(u1) * 1.12], [X(u1), 6 + 4 * (i % 2), 6 + wide(u1) * 1.12], [X(u0), 6, 6 + wide(u0) * 1.12]], [0, 0.2, 1], 'wood', { high: 1, thick: 5, dk: i % 2 ? 0 : 1 }); }
  }
  if (k === 'mast') {
    H.shaft([[-26, BED, 0], [-10, -20, 0], [10, 130, -4], [26, 262, -8]], [15, 14.5, 13, 11.5], 'wood', { seed: 6, sides: 5 });
    for (let e = 0; e < 4; e++) H.slab([[18 + e * 5, 250, -2 + e], [24 + e * 5, 252, -2 + e], [22 + e * 7, 280 + 26 * h3(e, 1, 4), -8]], [0.1, 0.1, 1], 'wood', { high: 1, thick: 5, dk: 1 });
    beam(H, [-118, 158, 10], [138, 214, 4], 8, 9); rag(H, [-104, 160, 14], [70, 198, 14], 132, 4, 5, 'pale');
    beam(H, [18, 210, 0], [-150, -40, 60], 2, 11); beam(H, [24, 236, 0], [156, -40, 20], 2, 12);
    for (const y of [60, 150]) H.slab([[-13 + y * 0.1, y, 14], [15 + y * 0.1, y, 14], [16 + y * 0.1, y + 12, 14], [-12 + y * 0.1, y + 12, 14]], [0, 0, 1], 'iron', { high: 2, thick: 4, dk: 1 });
  }
}
/** Each twice: out of the water, and down to its feet (the swamp drunk dry). */
export const HULK: Group = { fps: 0, n: HULKS.length * 2, shot: (i) => { const H = new Heap(); hulk(H, HULKS[i >> 1]); const k = SMALL[i >> 1]; for (const t of H.tris) for (const q of ['a', 'b', 'c'] as const) t[q] = [t[q][0] * k, SEA + (t[q][1] - SEA) * k, t[q][2] * k]; return i & 1 ? { H, lamps: [], sea: BED + 8 } : { H, lamps: [] }; } };
