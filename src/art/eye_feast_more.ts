// THE DROWNED EYE'S FIGHT, WHAT LIES ROUND HIM AND IN HIM (floor 10; eye_feast.ts, godot/scripts/act1/eye_feast*.gd): the rest of the army he swallowed,
// standing in the water; the water that comes back as a wave; his stomach, its ribs like a ship's, its gullet, the drowned who walk in it; his eye as it
// bursts. All of it in flat pieces by the hand that made him (eye_bog.ts). The space is eye_eats.ts's, in lengths: X across, Y up, Z toward the camera.
import { add3, axes, h3, spline, vn, type V } from './eye_eats';
import { Heap, type HeapView, type Stuff } from './eye_bog';
import { crown, type Group, type Shot } from './eye_feast';

const SEA = -24, TAU = Math.PI * 2;
const cl = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const sm = (a: number, b: number, v: number): number => { const u = cl((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const at = (p: V, ...q: (V | number)[]): V => { let r = p; for (let i = 0; i < q.length; i += 2) r = add3(r, q[i] as V, q[i + 1] as number); return r; };
const X1: V = [1, 0, 0], Y1: V = [0, 1, 0], Z1: V = [0, 0, 1];
const lamp = (x: number, z: number, r = 150, k = 1): HeapView['lamps'][number] => ({ p: [x, -70, z], r, k });
const pole = (H: Heap, a: V, b: V, r: number, m: Stuff, sd: number, sides = 5, bow = 0): void => H.shaft([0, 0.25, 0.5, 0.75, 1].map((t): V => [lerp(a[0], b[0], t) + (h3(t * 9, sd, 1) - 0.5) * r * 0.7 + bow * Math.sin(t * Math.PI), lerp(a[1], b[1], t), lerp(a[2], b[2], t) + (h3(t * 9, sd, 2) - 0.5) * r * 0.7]), [r, r * 0.92, r * 0.84, r * 0.7], m, { seed: sd, sides });

// --- THE ARMY HE SWALLOWED: what still stands of it ------------------------------------------------------------------------------------------------------
/** How far down it stands on the swamp's bed. */
const BED = -152;
/** A torn cloth hung from `a` to `b`, `l` long: strips of it, each ending where it tore. */
function cloth(H: Heap, a: V, b: V, l: number, sd: number, m: Stuff = 'pale', dk = -2): void {
  const n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2], b[1] - a[1]) / 17));
  for (let i = 0; i < n; i++) {
    const p = (u: number): V => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)], L = l * (0.45 + 0.7 * h3(i, 1, sd)), k = 3, sway = (h3(i, 2, sd) - 0.5) * 9; let l0 = p(i / n), r0 = p((i + 1.12) / n);
    for (let e = 1; e <= k; e++) { const u = e / k, l1 = at(p((i + 0.06 * e) / n), Y1, -L * u, X1, sway * u, Z1, 5 * Math.sin(u * 3 + i)), r1 = at(p((i + 1.1 - 0.1 * e * h3(i, e, sd + 3)) / n), Y1, -L * u * (e === k ? 0.7 + 0.5 * h3(i, 9, sd) : 1), X1, sway * u, Z1, 5 * Math.sin(u * 3 + i + 0.8)); H.slab([l0, r0, r1, l1], [0.15 * (h3(i, e, sd + 5) - 0.5), 0.12 * (e - 2), 1], m, { high: 0.8, thick: 1.6, dk: dk + (h3(i, e, sd + 6) > 0.6 ? 1 : 0) }); l0 = l1; r0 = r1; }
  }
}
function wheel(H: Heap, c: V, R: number, n: V, sd: number, gone = 2): void {
  const ax = axes(Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], n), p = (a: number, r: number, z = 0): V => at(c, ax[0], Math.cos(a) * r, ax[1], Math.sin(a) * r, ax[2], z);
  for (let e = 0; e < 12; e++) { if (e >= 12 - gone) continue; const a0 = e * TAU / 12 + 0.02, a1 = a0 + TAU / 12 - 0.04; H.slab([p(a0, R * 0.8), p(a0, R), p(a1, R), p(a1, R * 0.8)], ax[2], 'wood', { high: 1, thick: 6, dk: h3(e, 1, sd) > 0.6 ? 1 : 0 }); H.slab([p(a0, R, -6), p(a0, R, 1), p(a1, R, 1), p(a1, R, -6)], at([0, 0, 0], ax[0], Math.cos(a0 + 0.2), ax[1], Math.sin(a0 + 0.2)), 'iron', { high: 0.5, thick: 0 }); if (e % 2 === 0) pole(H, p(a0 + 0.2, R * 0.1), p(a0 + 0.2, R * 0.84), 3, 'wood', e + sd, 4); }
  H.slab([0, 1, 2, 3, 4, 5].map((e) => p(e * 1.047, R * 0.2, 5)), ax[2], 'iron', { high: 3, thick: 6, dk: 1 });
}
const weeds = (H: Heap, pts: V[], sd: number): void => pts.forEach((p, i) => H.hang(p, 16 + 34 * h3(i, 1, sd), 6 + 4 * h3(i, 2, sd), i + sd * 9, i % 3 ? 'weed' : 'slime'));
function tree(H: Heap, sd: number, high: number): void {
  const limb = (a: V, w: V, l: number, r: number, d: number, s: number): void => { const P: V[] = [a]; let p = a, q = w; for (let i = 1; i < 5; i++) { q = [q[0] + (h3(s, i, sd) - 0.5) * 0.7, q[1] + (h3(s, i, sd + 1) - 0.42) * 0.5, q[2] + (h3(s, i, sd + 2) - 0.5) * 0.7]; const m = Math.hypot(...q); q = [q[0] / m, q[1] / m, q[2] / m]; p = at(p, q, l / 4); P.push(p); } H.shaft(P, [r, r * 0.85, r * 0.7, r * 0.42], 'bark', { seed: s, sides: d ? 4 : 6 }); if (d < 3) for (let i = 0; i < (d ? 2 : 5); i++) { const e = 2 + (i + d) % 3, a1 = h3(s, i, sd + 5) * TAU; limb(P[e], [q[0] * 0.4 + Math.cos(a1) * 0.9, 0.35 + 0.4 * h3(s, i, sd + 6), q[2] * 0.4 + Math.sin(a1) * 0.5], l * (0.42 + 0.22 * h3(s, i, sd + 7)), r * 0.42, d + 1, s * 7 + i + 1); } if (d === 1 || d === 2) H.hang(p, 20 + 30 * h3(s, 8, sd), 5, s, 'weed'); };
  limb([0, BED, 0], [0.12 * (sd % 2 ? 1 : -1), 1, 0.05], high, 21, 0, sd);
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + sd; pole(H, [0, BED + 34, 0], [Math.cos(a) * 60, BED - 6, Math.sin(a) * 50], 9, 'bark', i + sd, 4); }
}
export const ARMY = ['mast', 'mast_low', 'wheel', 'ladder', 'spears', 'tower', 'banner', 'tree', 'tree_2', 'arm', 'spears_2', 'stakes', 'wagon', 'ladder_2'] as const;
export function army(H: Heap, k: (typeof ARMY)[number]): void {
  if (k === 'mast') { pole(H, [-14, BED, 0], [16, 268, -8], 11, 'wood', 3, 6); pole(H, [-92, 176, -4], [104, 206, -2], 6, 'wood', 5); cloth(H, [-80, 176, 4], [84, 202, 6], 112, 4); pole(H, [15, 262, -6], [92, 208, 0], 1.4, 'wood', 7, 3); pole(H, [15, 262, -6], [-84, 180, 0], 1.4, 'wood', 8, 3); pole(H, [12, 236, 2], [70, SEA - 10, 40], 1.6, 'wood', 9, 3, 6); for (const y of [40, 128]) for (let e = 0; e < 5; e++) { const a = e * 1.25, q = (b: number, z: number): V => [-2 + y * 0.07 + Math.cos(b) * 13, y + z, Math.sin(b) * 13 - 3]; H.slab([q(a, -5), q(a + 1.2, -5), q(a + 1.2, 5), q(a, 5)], [Math.cos(a + 0.6), 0, Math.sin(a + 0.6)], 'iron', { high: 1, thick: 2 }); } weeds(H, [[-60, 178, 4], [52, 198, 4], [90, 204, 2], [4, 90, 10]], 1); }
  if (k === 'mast_low') { pole(H, [-60, BED, 10], [74, 106, -12], 12, 'wood', 13, 6); pole(H, [20, 58, 0], [88, 28, 26], 5, 'wood', 14); for (let e = 0; e < 5; e++) H.slab([[70 + e * 3, 96 + e * 2, -14 + e * 4], [76 + e * 3, 98, -12 + e * 4], [84 + 9 * h3(e, 1, 3), 122 + 26 * h3(e, 2, 3), -14 + e * 4]], [0.2, 0.3, 0.9], 'wood', { high: 1, thick: 3, dk: 1 }); cloth(H, [30, 54, 6], [84, 32, 28], 58, 15); weeds(H, [[0, 32, 10], [44, 78, 4], [62, 38, 18]], 2); }
  if (k === 'wheel') { wheel(H, [0, 8, 0], 62, [0.32, 0.12, 0.94], 4, 2); pole(H, [0, 8, 4], [14, -2, -70], 7, 'wood', 5); pole(H, [14, -2, -70], [10, BED, -74], 6, 'wood', 6); wheel(H, [22, -40, -86], 60, [0.32, 0.12, 0.94], 9, 4); weeds(H, [[-30, 52, 8], [20, 66, 6], [44, 30, 8]], 3); }
  if (k === 'ladder' || k === 'ladder_2') { const s = k === 'ladder' ? 1 : -1, top = k === 'ladder' ? 214 : 128, p = (y: number, e: number): V => [s * (y - BED) * 0.27 + e * 17, y, -y * 0.12 + e * 2]; pole(H, p(BED, -1), p(top, -1), 5, 'wood', 21 + s); pole(H, p(BED, 1), p(top - 46, 1), 5, 'wood', 23 + s); for (let y = BED + 20, i = 0; y < top - 14; y += 27, i++) { if (h3(i, s, 5) > 0.78) continue; const tl = h3(i, s, 6) > 0.8 ? 16 : 0; if (y < top - 50 || tl) H.slab([at(p(y, -1), Y1, 3), at(p(y, 1), Y1, 3 - tl), at(p(y, 1), Y1, -4 - tl), at(p(y, -1), Y1, -4)], [0, 0.3, 1], 'wood', { high: 1, thick: 4, dk: i % 2 }); } weeds(H, [p(20, 1), p(70, -1), p(110, 1)], 4); }
  if (k === 'spears' || k === 'spears_2') { const n = k === 'spears' ? 9 : 6; for (let i = 0; i < n; i++) { const r = (z: number): number => h3(i, z, n), x = (i - n / 2) * 15 + 10 * r(1), z = 40 * (r(2) - 0.5), lx = 70 * (r(3) - 0.5), y = 70 + 92 * r(4), a: V = [x, BED + 30, z], b: V = [x + lx, y, z - 14]; if (r(5) > 0.86) { pole(H, a, at(a, [lx * 0.5, y * 0.4 - BED * 0.6, 0], 1), 2.8, 'wood', i); continue; } pole(H, a, b, 2.6, 'wood', i, 4); const w: V = [lx, y - BED, -14], l = Math.hypot(...w), u: V = [w[0] / l, w[1] / l, w[2] / l]; H.slab([at(b, u, -3, X1, -1.6), at(b, u, 9, X1, -5.6), at(b, u, 30), at(b, u, 9, X1, 5.6), at(b, u, -3, X1, 1.6)], [-0.25, 0.1, 1], 'iron', { high: 1.6, thick: 2, dk: 1 }); if (r(6) > 0.6) cloth(H, at(b, u, -6), at(b, u, -30, X1, 6), 34, i + 40, i % 2 ? 'pale' : 'flesh', 0); } if (k === 'spears') { const c: V = [16, 18, 26]; for (let e = 0; e < 6; e++) { const a0 = e * 1.047, a1 = a0 + 1.0, q = (a: number, r: number): V => at(c, X1, Math.cos(a) * r, Y1, Math.sin(a) * r * 0.94, Z1, -Math.sin(a) * r * 0.24); H.slab([q(a0, 6), q(a0, 31), q((a0 + a1) / 2, 32), q(a1, 31), q(a1, 6)], [0.1, 0.25, 1], e % 3 ? 'wood' : 'iron', { high: 1.6, thick: 4, dk: e % 2 }); } H.slab([0, 1, 2, 3, 4].map((e) => at(c, X1, Math.cos(e * 1.257) * 9, Y1, Math.sin(e * 1.257) * 9, Z1, 4)), [0, 0.2, 1], 'iron', { high: 5, thick: 2, dk: 1 }); } weeds(H, [[-20, 40, 4], [24, 60, 0]], 5); }
  if (k === 'tower') {
    // (three of its floors stand out of the water, the fourth hangs in splinters; its drawbridge down, its hides torn)
    const c = (x: number, y: number, z: number): V => [x + (y + 150) * 0.085, y, z - (y + 150) * 0.03], W = 84, D = 62, top = 268;
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) pole(H, c(x * W, BED, z * D), c(x * W * 0.86, top - (x > 0 ? 74 : 0) - (z > 0 ? 18 : 0), z * D * 0.86), 9, 'wood', x * 3 + z + 9, 5);
    for (let f = 0; f < 5; f++) { const y = -96 + f * 82, w = W * (1 - 0.035 * f), d = D * (1 - 0.035 * f); if (f < 4 || true) for (const [a, b] of [[[-w, d], [w, d]], [[w, d], [w, -d]], [[-w, d], [-w, -d]]] as const) { if (f === 4 && a[0] > 0) continue; pole(H, c(a[0], y, a[1]), c(b[0], y, b[1]), 6, 'wood', f * 5 + a[0], 4); }
      if (f < 4) { for (let e = 0; e < 11; e++) { const r = (z: number): number => h3(e, f, z + 60); if (r(1) > (f < 3 ? 0.84 : 0.45) || (f === 2 && e > 3 && e < 8)) continue; const x0 = -w + e * w * 2 / 11, x1 = x0 + w * 2 / 11 - 1.5, y1 = y + 76 * (f === 3 ? 0.4 + 0.6 * r(2) : 1) + 5 * r(4); H.slab([c(x0, y + 5 * r(3), d), c(x1, y + 5 * r(5), d), c(x1, y1 - 6 * r(6), d), c((x0 + x1) / 2, y1 + 6 * r(7), d), c(x0, y1, d)], [0, 0.04, 1], 'wood', { high: 1, thick: 5, dk: r(8) > 0.7 ? 0 : r(8) < 0.3 ? -2 : -1 }); }
        for (let e = 0; e < 6; e++) { const r = (z: number): number => h3(e, f, z + 90); if (r(1) > 0.76) continue; const z0 = d - e * d * 2 / 6, z1 = z0 - d * 2 / 6 + 1.5; H.slab([c(-w, y, z0), c(-w, y, z1), c(-w, y + 74 - 14 * r(2), z1), c(-w, y + 74 - 14 * r(3), z0)], [-1, 0, 0.2], 'wood', { high: 1, thick: 5, dk: r(4) > 0.6 ? 1 : 0 }); }
        pole(H, c(-w, y + 2, d + 5), c(w, y + 78, d + 5), 4.4, 'wood', f + 30, 4); } }
    for (let e = 0; e < 7; e++) H.slab([c(-42 + e * 12, 72, 60), c(-31 + e * 12, 72, 60), c(-31 + e * 12, 22 + 8 * h3(e, 1, 3), 132), c(-42 + e * 12, 20 + 14 * h3(e, 2, 3), 136)], [0, 0.85, 0.5], 'wood', { high: 1, thick: 4, dk: e % 3 === 1 ? 0 : 1 });
    cloth(H, c(-86, 226, 60), c(6, 226, 60), 92, 31, 'bark', 0); cloth(H, c(34, 138, 62), c(84, 138, 62), 70, 33, 'bark', 0); pole(H, c(-70, 250, 50), c(-64, 356, 46), 3.4, 'wood', 41, 4); cloth(H, c(-64, 350, 48), c(-4, 336, 48), 40, 35, 'flesh', 1); weeds(H, [c(-60, 148, 66), c(10, 146, 66), c(60, 66, 66), c(-86, 66, 40), c(-20, 66, 66)], 6);
  }
  if (k === 'banner') { pole(H, [0, BED, 0], [-26, 224, -6], 5, 'wood', 51, 5); pole(H, [-62, 200, -4], [34, 214, -4], 3.4, 'wood', 52, 4); cloth(H, [-56, 199, 0], [28, 210, 0], 134, 53, 'flesh', 1); H.slab([[-34, 224, -4], [-26, 252, -6], [-16, 226, -4], [-25, 216, -2]], [-0.2, 0.2, 1], 'iron', { high: 3, thick: 3, dk: 1 }); weeds(H, [[-50, 200, 2], [18, 208, 2]], 7); }
  if (k === 'tree') tree(H, 3, 236); if (k === 'tree_2') tree(H, 8, 178);
  if (k === 'arm') { pole(H, [-40, BED, 0], [-14, 96, 0], 10, 'wood', 61, 5); pole(H, [44, BED, 8], [-10, 98, 2], 9, 'wood', 62, 5); pole(H, [-112, 30, 14], [130, 188, -10], 9, 'wood', 63, 6); H.slab([[-130, 34, 24], [-96, 52, 24], [-84, 16, 30], [-118, -4, 30]], [-0.1, 0.2, 1], 'stone', { high: 5, thick: 26, dk: 0 }); pole(H, [130, 188, -10], [116, 60, 6], 1.6, 'wood', 65, 3, 14); H.slab([[104, 60, 6], [128, 62, 6], [122, 40, 10], [110, 38, 10]], [0, 0.2, 1], 'bark', { high: 4, thick: 3 }); weeds(H, [[-60, 66, 14], [40, 128, 2], [90, 160, 0]], 8); }
  if (k === 'stakes') { for (let i = 0; i < 7; i++) { const x = -96 + i * 31 + 12 * h3(i, 1, 9), y = 34 + 40 * h3(i, 2, 9); pole(H, [x, BED, 10 * h3(i, 3, 9)], [x + 26 * (h3(i, 4, 9) - 0.5), y, 0], 7, 'wood', i + 70, 5); H.slab([[x - 8, y - 4, 4], [x, y + 20, 0], [x + 8, y - 4, 4]], [-0.2, 0.3, 1], 'wood', { high: 2, thick: 4, dk: 1 }); } pole(H, [-100, 14, 6], [96, 22, 4], 4.4, 'wood', 78, 4); weeds(H, [[-60, 12, 8], [30, 18, 8]], 9); }
  if (k === 'wagon') { const c = (x: number, y: number, z: number): V => [x * 0.86 - y * 0.5, y * 0.86 + x * 0.5 - 14, z]; for (let i = 0; i < 6; i++) H.slab([c(-78, i * 11, 32), c(74, i * 11, 32), c(74 - 8 * h3(i, 1, 2), i * 11 + 10, 32), c(-76, i * 11 + 10, 32)], [0, 0.1, 1], 'wood', { high: 1, thick: 4, dk: i % 2 ? -1 : 0 }); for (const x of [-70, -20, 34, 70]) pole(H, c(x, -6, 36), c(x + 3, 76, 36), 4, 'wood', x, 4); wheel(H, c(44, -4, 44), 40, [0.1, 0.1, 1], 81, 3); pole(H, c(-60, -10, 0), [-70, BED, 0], 7, 'wood', 83); pole(H, c(40, -10, 0), [30, BED, 0], 7, 'wood', 84); for (const x of [-42, 48]) pole(H, c(x, 60, 20), c(x, 122, 6), 3, 'wood', x, 4); cloth(H, c(-42, 118, 6), c(48, 118, 6), 66, 85); weeds(H, [c(-40, 20, 38), c(20, 40, 38)], 10); }
}

// --- THE WATER THAT COMES BACK ---------------------------------------------------------------------------------------------------------------------------
/** THE WAVE, all of it, frame by frame of its way over the stone: a wall that rises, highest in its middle; its crest goes over and breaks; it runs off in
 *  tongues. Its place: the middle of its front's foot. `big` how high. */
export const N_WAVE = 12;
const wave = (big: number, sd: number) => (i: number): Shot => {
  const H = new Heap(), p = i / (N_WAVE - 1), W = 1780, up = sm(-0.1, 0.32, p) * (1 - 0.82 * sm(0.6, 1, p)), curl = sm(0.2, 0.56, p), flat = sm(0.56, 0.94, p);
  const high = (x: number): number => { const u = x / W * 2.5; return big * up * (0.4 + 0.72 * Math.exp(-((u * 1.55) ** 2)) + 0.26 * (vn(u * 3.4 + 7, 1, sd) - 0.5) + 0.2 * (vn(u * 13, 5, sd + p * 2) - 0.5) * (0.5 + curl)); };
  const front = (x: number): number => 46 * (vn(x * 0.0062, 3, sd) - 0.5) + 30 * (vn(x * 0.021, p * 1.5, sd + 2) - 0.5) + flat * 150 * Math.max(0, vn(x * 0.016, 8, sd + 5) - 0.34) - 60 * (x / W * 2) ** 2;
  /** Up its back, over, and down its face: `s` 0 the back's foot, 1 the crest's lip; and the lip thrown forward. */
  const prof = (x: number, s: number): V => { const h = high(x), z0 = front(x); if (s < 0.4) { const u = s / 0.4; return [x, SEA + (h + 24) * Math.sin(u * 1.45) ** 1.3, z0 - 150 + 104 * u]; } const u = Math.min(1, (s - 0.4) / 0.6), y = 1 - u; return [x, SEA + 24 * u + (h) * (y ** 0.72) + 4, z0 - 46 + (46 - 34 * Math.sin(u * Math.PI) * (0.4 + curl)) * u + 26 * curl * Math.sin(y * 2.6) * (y > 0.5 ? 1 : 0.6)]; };
  /** A piece of one flat tone, whatever its way: 0 the darkest of its stuff, 6 the lightest. */
  const flatly = (P: V[], m: Stuff, tone: number): void => { const k = H.tris.length; H.slab(P, [0, 0.1, 1], m, { high: 0, thick: 0, dk: tone - 1 }); for (let q = k; q < H.tris.length; q++) { H.tris[q].n = [0.78, 0, 0.62]; H.tris[q].u = [0, 0, 0, 0, 0, 0]; } };
  /** The water as it falls: from the crest, over, and down to the foot. `u` 0 the crest, 1 the stone. */
  const fall = (x: number, u: number, out = 0): V => { const h = high(x), z0 = front(x); return [x, SEA + 26 + h * (1 - Math.max(0, u) ** (1.05 + 1.15 * curl)) + 4 * curl * Math.sin(Math.min(1, u * 5) * Math.PI), z0 - 46 + 46 * u + curl * (0.16 * h + 6) * Math.sin(Math.min(1, u * 1.5) * 1.57) * (1 - 0.35 * u) + out]; };
  const n = 60, near = (x: number): number => Math.exp(-((x / 430) ** 2));
  // (its back, dark, long)
  for (let j = 0; j < n; j++) { const x0 = -W / 2 + j * W / n, w = W / n * 1.2; if (high(x0) < 4) continue; for (let e = 0; e < 2; e++) flatly([prof(x0, 0.08 + e * 0.17), prof(x0 + w, 0.08 + e * 0.17), prof(x0 + w, 0.25 + e * 0.17), prof(x0, 0.25 + e * 0.17)], 'deep', e ? 1 : 0); }
  // (behind the sheets HIS LIGHT: he is behind it, and it comes through where the water is thin; to both sides it is only water)
  for (let j = 0; j < n * 2; j++) { const x0 = -W / 2 + j * W / n / 2, w = W / n * 0.56; if (high(x0) < 5) continue; for (let e = 0; e < 6; e++) { const g = near(x0) * (0.55 + 0.75 * vn(x0 * 0.012, e * 0.5 + 3, sd + 30)) * (1 - 0.1 * e) * (1 - 0.75 * flat), u0 = 0.02 + e * 0.165; flatly([fall(x0, u0, -7), fall(x0 + w, u0, -7), fall(x0 + w, u0 + 0.18, -7), fall(x0, u0 + 0.18, -7)], g > 0.36 ? 'gold' : g > 0.2 ? 'glass' : 'deep', g > 0.72 ? 4 : g > 0.52 ? 3 : g > 0.36 ? 2 : g > 0.2 ? 4 : 1); } }
  // (THE SHEETS: few, tall, each from the crest to the foot in one piece and in one tone, torn along their sides; between them it is thin)
  const m = 46; for (let j = 0; j < m; j++) {
    const r = (z: number): number => h3(j, z, sd + 11), c = -W / 2 + (j + 0.5 + 0.5 * (r(1) - 0.5)) * W / m, h = high(c), half = W / m * (0.3 + 0.42 * r(2) ** 1.4) * (1 + 0.25 * (1 - near(c))), sway = (r(3) - 0.5) * 86; if (h < 6) continue;
    const green = r(4) < 0.42, tone = green ? (r(5) > 0.6 ? 3 : 2) : r(5) > 0.7 ? 4 : r(5) > 0.3 ? 3 : 2, k = 8, edge = (e: number, s: number): number => half * (0.62 + 0.62 * h3(j * 2 + (s > 0 ? 1 : 0), Math.floor(e * 0.6), sd + 13)) * (e === 0 ? 1.3 : 0.94 + 0.05 * e);
    for (let e = 0; e < k; e++) { const u0 = e / k, u1 = Math.min(1, (e + 1.04) / k), x = (u: number): number => c + sway * u * u; flatly([fall(x(u0) - edge(e, -1), u0), fall(x(u0) + edge(e, 1), u0), fall(x(u1) + edge(e + 1, 1), u1), fall(x(u1) - edge(e + 1, -1), u1)], green ? 'glass' : 'deep', tone); }
    // (one fold down it, a tone lighter, as long as it is)
    if (r(6) > 0.35) { const f0 = (r(7) - 0.5) * half * 1.1, fw = half * (0.1 + 0.16 * r(8)); for (let e = 0; e < k - 1; e++) { const u0 = e / k, u1 = (e + 1.04) / k, x = (u: number): number => c + sway * u * u + f0 * (1 - 0.4 * u); flatly([fall(x(u0) - fw, u0, 2), fall(x(u0) + fw, u0, 2), fall(x(u1) + fw, u1, 2), fall(x(u1) - fw, u1, 2)], green ? 'glass' : 'deep', Math.min(4, tone + 1)); } }
  }
  // (white only as a thin line, broken: along the crest, and where it strikes the stone)
  for (let j = 0; j < 190; j++) { const r = (z: number): number => h3(j, z, sd + 50), x = -W / 2 + j * W / 190, w = W / 190 * 1.08; if (high(x) < 14) continue; const on = vn(x * 0.017, 2, sd + 51); if (on > 0.4 - 0.12 * curl) flatly([fall(x, 0, 3), fall(x + w, 0, 3), at(fall(x + w, 0, 3), Y1, -2.2 - 1.6 * r(1)), at(fall(x, 0, 3), Y1, -2.2 - 1.6 * r(1))], 'water', on > 0.62 ? 6 : 5); const down = vn(x * 0.02, 7, sd + 52); if (curl > 0.25 && down > 0.5) flatly([at(fall(x, 1, 3), Y1, 2 + 3 * r(2)), at(fall(x + w, 1, 3), Y1, 2 + 3 * r(2)), fall(x + w, 1, 4), fall(x, 1, 4)], 'water', down > 0.66 ? 6 : 5); }
  // (as it falls it runs out in tongues, thin on the stone, a lit edge to each)
  if (flat > 0) for (let j = 0; j < 26; j++) { const r = (z: number): number => h3(j, z, sd + 70), x = -W * 0.46 + j * W * 0.92 / 26 + 20 * r(1), l = flat * (30 + 120 * r(2) ** 1.5), w = 20 + 20 * r(3), z0 = front(x) - 6, sw = (r(4) - 0.5) * 34, y = SEA + 27, m = r(5) > 0.5 ? 'deep' as const : 'glass' as const, tone = r(6) > 0.5 ? 3 : 2, E = [-1, -0.55, 0, 0.55, 1], end = (u: number): number => l * (1 - 0.3 * Math.abs(u) ** 2.4) + 5 * h3(j, Math.round(u * 9), sd); for (let e = 0; e < 4; e++) { const a0 = E[e], a1 = E[e + 1]; flatly([[x + a0 * w, y, z0], [x + a1 * w, y, z0], [x + a1 * w * 0.94 + sw, y, z0 + end(a1)], [x + a0 * w * 0.94 + sw, y, z0 + end(a0)]], m, tone); flatly([[x + a0 * w * 0.94 + sw, y + 0.6, z0 + end(a0) - 4], [x + a1 * w * 0.94 + sw, y + 0.6, z0 + end(a1) - 4], [x + a1 * w * 0.94 + sw, y + 0.6, z0 + end(a1)], [x + a0 * w * 0.94 + sw, y + 0.6, z0 + end(a0)]], 'water', r(7 + e) > 0.4 ? 5 : 4); } }
  // (what it brings with it)
  for (let e = 0; e < 17; e++) { if (e % 5 === 3) continue; const r = (z: number): number => h3(e, z, sd + 90), x = -W * 0.42 + e * W * 0.84 / 17 + 30 * r(1), s = 0.42 + 0.46 * ((r(2) + p * 0.7) % 1), c = fall(x, (s - 0.4) / 0.6 + 0.1, 5), d = (r(3) - 0.5) * 2.6 + p * 2, l = 22 + 30 * r(4); if (high(x) < 26) continue; if (e % 5 === 0) wheel(H, c, 21, [Math.sin(d) * 0.4, 0.3, 1], e, 3); else if (e % 5 === 3) H.hang(c, 30, 12, e, 'weed'); else H.shaft([-1, -0.3, 0.4, 1].map((q): V => at(c, [Math.cos(d), Math.sin(d) * 0.8, 0.25], q * l)), [5, 3.4], 'wood', { seed: e, sides: 4 }); }
  return { H, lamps: [lamp(0, 30, 260, 0.7)] };
};

// --- HIS STOMACH -----------------------------------------------------------------------------------------------------------------------------------------
/** Lengths to one of the old measures its rules are in (eye_belly.gd: 22.6 of them a tile). */
export const BK = UNITK();
function UNITK(): number { return (640 / 17) / 22.627417; }
/** How high its floor lies there (the rules' measure): folds that run round it, a trough in its middle; what is wet lies in the folds. */
export function ground(x: number, z: number): number {
  const e = Math.hypot(x / 372, z / 262), a = Math.atan2(z / 262, x / 372), w = e * 9.2 + 1.5 * (vn(Math.cos(a) * 1.7 + 4, Math.sin(a) * 1.7 + 4, 2) - 0.5) * 2 + 0.5 * vn(x * 0.02, z * 0.03, 6);
  return -2 + 7.5 * Math.sin(w * Math.PI) * sm(0.05, 0.3, e) + 5 * (vn(x * 0.03, z * 0.04, 9) - 0.5) + 62 * Math.max(0, e - 0.7) ** 1.3;
}
const RX = 372 * BK, RY = 262 * BK, RZ = 262 * BK, CY = 16 * BK;
export const GUL: V = [24 * BK, 166 * BK, -214 * BK];
/** The inside of him: folds of raw flesh, a ship's timbers for ribs, bark between them, roots; along his walls what would not dissolve. */
export function stomach(): Heap {
  const H = new Heap(), G = (x: number, z: number): V => [x, ground(x / BK, z / BK) * BK, z], wall = (a: number, t: number, g = 1): V => { const c = Math.cos(t * 1.5), s = Math.sin(t * 1.5); return [Math.cos(a) * RX * c * g, CY * 0.4 + RY * s * g * 0.98, Math.sin(a) * RZ * c * g]; };
  // (the floor: slabs of flesh laid round it, ring in ring, each lapping over the next one in)
  for (let q = 13; q >= 0; q--) { const e0 = q / 14, e1 = (q + 1.5) / 14, n = Math.max(5, Math.round(6 + q * 5.2)); for (let j = 0; j < n; j++) { const r = (z: number): number => h3(q, j, z + 5), a0 = (j + 0.5 * r(1) + (q & 1) * 0.5) / n * TAU, a1 = a0 + TAU / n * (1.05 + 0.25 * r(2)), am = (a0 + a1) / 2, P = (a: number, e: number, u = 0): V => at(G(Math.cos(a) * e * RX, Math.sin(a) * e * RZ), Y1, u), j0 = e0 + 0.02 * (r(3) - 0.5), j1 = e1 + 0.03 * (r(4) - 0.5); H.slab([P(a0, j1), P(am, j1 * 1.01, 1), P(a1, j1), P(a1, j0 + 0.02 * r(5), 5), P(am + 0.1 * (r(6) - 0.5), j0 - 0.03 * r(7), 7), P(a0, j0, 5)], [-Math.cos(am) * 0.3, 1, -Math.sin(am) * 0.3 + 0.1], 'flesh', { high: 3 + 3 * r(8), thick: 11, dk: r(9) > 0.75 ? 2 : r(9) < 0.3 ? 0 : 1 }); } }
  const n1 = H.tris.length;
  // (his walls behind: rows of hide hanging, flesh where they part)
  H.under(Array.from({ length: 9 }, (_, i) => Array.from({ length: 34 }, (_, j) => wall(-Math.PI * (j / 33) * 1.08 + 0.125, i / 8 * 0.68, 1.03))), 'flesh', -1, (p) => [-p[0], -p[1] * 0.4, -p[2]]);
  H.under(Array.from({ length: 13 }, (_, i) => Array.from({ length: 40 }, (_, j) => at(G(Math.cos(j / 39 * TAU) * RX * i / 12, Math.sin(j / 39 * TAU) * RZ * i / 12), Y1, -9))), 'flesh', -1, () => [0, 1, 0]);
  for (let q = 0; q < 8; q++) { const n = 40 - q * 2; for (let j = 0; j < n; j++) { const r = (z: number): number => h3(q, j, z + 25), a0 = 0.12 - (Math.PI + 0.24) * (j + 0.4 * r(1)) / n, a1 = a0 - Math.PI / n * (1.15 + 0.3 * r(2)), t1 = 0.72 - q * 0.088 + 0.05 * r(10), t0 = Math.max(0, t1 - 0.12 - 0.06 * r(3)), am = (a0 + a1) / 2, nn: V = [-Math.cos(am), -0.25, -Math.sin(am)]; if (r(4) > 0.86) continue; H.slab([wall(a0, t1, 1), wall(a1, t1, 1), wall(a1, t0 + 0.02 * r(5), 0.955), wall(am, t0 - 0.03 * r(6), 0.95), wall(a0, t0 + 0.02 * r(7), 0.955)], nn, r(8) > 0.6 ? 'bark' : r(8) > 0.42 ? 'peat' : 'flesh', { high: 5, thick: 8, dk: r(8) > 0.42 ? (r(9) > 0.6 ? 1 : 0) : 1 }); } }
  // (his ribs: a wrecked ship's frames, hewn, split, each of its lengths scarfed onto the next)
  const RIBS = [-0.05, -0.36, -0.66, -0.95, -1.22, -1.92, -2.19, -2.48, -2.78, -3.09];
  RIBS.forEach((a, i) => { const m = 7; for (let e = 0; e < m; e++) { const r = (z: number): number => h3(i, e, z + 45), t0 = e / m * 0.7, t1 = (e + 1.12) / m * 0.7 * (e === m - 1 ? 0.97 + 0.1 * r(6) : 1), w0 = lerp(27, 12, t0) * (0.95 + 0.2 * r(1)), w1 = lerp(27, 12, t1) * (0.9 + 0.2 * r(2)), da = 0.05 * Math.sin(t0 * 4 + i), al: V = [-Math.sin(a), 0, Math.cos(a)], inn = (t: number, g: number, s: number, w: number): V => at(wall(a + da, t, g), al, s * w), n0: V = [-Math.cos(a), -0.2, -Math.sin(a)]; const dk = (r(3) > 0.6 ? 2 : 1);
    H.slab([inn(t0, 0.86, -1, w0), inn(t0 - 0.02, 0.86, 1, w0), inn(t1, 0.86, 1, w1), inn(t1 + 0.02, 0.86, -1, w1)], n0, 'wood', { high: 2.5, thick: 5, dk }); for (const s of [-1, 1]) H.slab([inn(t0, 0.86, s, w0), inn(t1, 0.86, s, w1), inn(t1, 0.985, s, w1 * 1.1), inn(t0, 0.985, s, w0 * 1.1)], at([0, 0, 0], al, s, n0, 0.15), 'wood', { high: 1.5, thick: 4, dk: dk - 1 });
    if (r(4) > 0.5) { const c = inn((t0 + t1) / 2, 0.85, (r(5) - 0.5) * 1.2, w0); H.slab([at(c, al, -4), at(c, Y1, 4), at(c, al, 4), at(c, Y1, -4)], n0, 'iron', { high: 3, thick: 2, dk: 1 }); } } });
  const n2 = H.tris.length;
  // (stringers from rib to rib, some sprung)
  for (let i = 0; i + 1 < RIBS.length; i++) for (const t of [0.16, 0.36, 0.55]) { if (h3(i, t * 9, 71) > 0.72) continue; const a = wall(RIBS[i], t + 0.02 * (h3(i, t * 9, 72) - 0.5), 0.92), b = wall(RIBS[i + 1], t + (h3(i, t * 9, 73) > 0.75 ? -0.1 : 0.01), 0.92), m = at([0, 0, 0], a, 0.5, b, 0.5), q = wall((RIBS[i] + RIBS[i + 1]) / 2, t, 0.95); H.shaft([a, at([0, 0, 0], a, 0.5, m, 0.1, q, 0.4), q, at([0, 0, 0], b, 0.5, m, 0.1, q, 0.4), b], [8, 7, 6], 'wood', { seed: i + 9, sides: 4, dk: -1 }); }
  // (roots that hang, and weed)
  for (let i = 0; i < 34; i++) { const r = (z: number): number => h3(i, z, 81), a = -0.1 - 2.95 * r(1), p = wall(a, 0.44 + 0.26 * r(2), 0.9), l = 50 + 130 * r(3), sw = (r(4) - 0.5) * 60; H.shaft(Array.from({ length: 6 }, (_, e): V => { const t = e / 5; return [p[0] * (1 - 0.05 * t) + sw * t * t + 9 * Math.sin(t * 5 + i), p[1] - l * t, p[2] * (1 - 0.06 * t)]; }), [6, 4.4, 3, 1.2], i % 3 ? 'bark' : 'peat', { seed: i, sides: 4, dk: 0 }); if (i % 3 === 0) H.hang(at(p, Y1, -l * 0.4), 40, 8, i, 'weed'); }
  // (what would not dissolve, against his walls: masts, a wheel, spears and shields, a ladder)
  const put = (k: (typeof ARMY)[number], a: number, e: number, s: number, yaw: number, up = 0, lie = 0): void => { const T = new Heap(); army(T, k); const o = G(Math.cos(a) * RX * e, Math.sin(a) * RZ * e), c = Math.cos(yaw), d = Math.sin(yaw), cl_ = Math.cos(lie), sl = Math.sin(lie), g = (p: V): V => { const y = (p[1] - SEA) * s, x = p[0] * s, x1 = x * cl_ + y * sl, y1 = -x * sl + y * cl_; return [o[0] + x1 * c + p[2] * s * d, o[1] + y1 + up, o[2] - x1 * d + p[2] * s * c]; }; const base = H.n; for (const t of T.tris) { if (t.a[1] < SEA - 20 && t.b[1] < SEA - 20 && t.c[1] < SEA - 20) continue; const n0 = t.n, y1 = -n0[0] * sl + n0[1] * cl_, x1 = n0[0] * cl_ + n0[1] * sl; H.tris.push({ ...t, a: g(t.a), b: g(t.b), c: g(t.c), n: [x1 * c + n0[2] * d, y1, -x1 * d + n0[2] * c], id: base + t.id }); } H.n = base + T.n + 1; };
  put('mast', -2.72, 0.8, 0.82, 0.2, 0, -0.32); put('wheel', -2.36, 0.86, 0.9, 0.5); put('spears', -2.02, 0.85, 0.85, 0.1, 0, 0.1); put('ladder', -0.62, 0.82, 0.86, -0.3, 0, -0.16); put('spears_2', -0.98, 0.84, 0.85, 0, 0, -0.14); put('mast_low', -0.26, 0.86, 0.8, 0.3); put('wagon', -3.0, 0.9, 0.6, 0.5); put('banner', -1.18, 0.86, 0.62, 0, 0, 0.12); put('wheel', -0.1, 0.92, 0.6, -0.5);
  // (his front is cut away: the edge of the cut, thick, layer on layer)
  for (let q = 0; q < 3; q++) { const n = 46; for (let j = 0; j < n; j++) { const r = (z: number): number => h3(q, j, z + 95), a0 = -0.12 + (Math.PI + 0.24) * j / n, a1 = a0 + (Math.PI + 0.24) / n * 1.1, e = 1.03 + q * 0.035, y = -q * 26, P = (a: number, g: number, u: number): V => { const p = G(Math.cos(a) * RX * 1.0, Math.sin(a) * RZ * 1.0); return [p[0] * g, p[1] + u, p[2] * g]; }; H.slab([P(a0, e, y + 4), P(a1, e, y + 4 * r(1)), P(a1, e + 0.015, y - 30 - 8 * r(2)), P((a0 + a1) / 2, e + 0.02, y - 38 - 10 * r(3)), P(a0, e + 0.015, y - 30 - 8 * r(4))], [Math.cos(a0) * 0.6, 0.1, Math.sin(a0)], q === 1 ? 'pale' : q ? 'bark' : 'flesh', { high: 3, thick: 6, dk: q === 1 ? -2 : q ? -1 : 1 }); } }
  CAST.tris = H.tris.filter((t, i) => i < n1 || i >= n2 || (t.m === 'wood' && t.a[0] > 40));
  return H;
}
/** (what of it throws a shade: not his walls, that stand between it and the light) */
export const CAST = new Heap();
/** HIS GULLET, high in the back of him: `o` how far it gapes. Lips of flesh lapping inward round a throat, blades of bone. Its place its middle. */
const gullet = (i: number): Shot => {
  const H = new Heap(), o = i / 4, ax = axes([0, 0.95, 0.3], [0, -0.3, 0.95]), P = (a: number, r: number, z: number): V => at([0, 0, 0], ax[0], Math.cos(a) * r, ax[1], Math.sin(a) * r * 0.86, ax[2], z), hole = lerp(9, 60, o);
  H.slab(Array.from({ length: 12 }, (_, e) => P(e / 12 * TAU, hole + 34, -30)), ax[2], 'flesh', { high: -22, thick: 0, dk: -4 });
  for (let q = 0; q < 5; q++) { const n = 15 - q, r0 = hole + 82 - q * 17, r1 = r0 - 27; for (let j = 0; j < n; j++) { const r = (z: number): number => h3(q, j, z + 7), a0 = (j + 0.5 * (q & 1)) / n * TAU, a1 = a0 + TAU / n * 1.14, am = (a0 + a1) / 2; H.slab([P(a0, r0, q * 5 - 12), P(a1, r0, q * 5 - 12), P(a1, r1, q * 6), P(am, Math.max(1, r1 - 9 - 7 * r(1)), q * 6 + 3 - 6 * (q > 3 ? 1 : 0)), P(a0, r1, q * 6)], at(ax[2], ax[0], -Math.cos(am) * 0.5, ax[1], -Math.sin(am) * 0.5), q === 0 ? 'bark' : 'flesh', { high: 4, thick: 7, dk: q === 0 ? -1 : r(2) > 0.65 ? 2 : r(2) < 0.3 ? 0 : 1 }); } }
  for (let j = 0; j < 11; j++) { const a = (j + 0.4 * h3(j, 1, 3)) / 11 * TAU, l = 24 + 20 * h3(j, 2, 3), b = P(a, hole + 14, 22), t = P(a + 0.06, hole + 14 - l, 34), s: V = at([0, 0, 0], ax[0], -Math.sin(a), ax[1], Math.cos(a)); H.slab([at(b, s, -6), t, at(b, s, 6)], ax[2], 'bone', { high: 3, thick: 4, dk: 0 }); }
  return { H, lamps: [], sea: null };
};

// --- THE DROWNED WHO WALK IN HIM -------------------------------------------------------------------------------------------------------------------------
/** As eye_belly_draw.gd `DOES` counts them: five sides of each thing he does; the second half carry a spear. */
const DOING: [string, number][] = [['walk', 8], ['wake', 6], ['strike', 6], ['fall', 5]];
const TURNS = [0, 0.8, 1.57, 2.36, 3.14];
function drowned(does: string, k: number, face: number, spear: boolean): Shot {
  const H = new Heap(), c = Math.cos(face), s = Math.sin(face), S = 1.06; let rise = 0, lean = 0.16, st = 0, aL = 0.55, aR = 0.5, fall = 0;
  if (does === 'walk') { st = k / 8 * TAU; lean = 0.2 + 0.05 * Math.sin(st * 2); aL = 0.7 + 0.2 * Math.sin(st); aR = 0.6 - 0.2 * Math.sin(st); }
  if (does === 'wake') { const u = sm(-0.5, 5, k); rise = -80 * (1 - u); lean = 0.75 * (1 - u) + 0.14; aL = 1.7 - u; aR = 1.4 - 0.8 * u; }
  if (does === 'strike') { st = [0, 0.3, 0.6, 1.5, 1.5, 0.8][k]; lean = [0, -0.2, -0.32, 0.62, 0.7, 0.36][k]; aR = [1.1, 2.1, 2.6, 0.7, 0.35, 0.5][k]; aL = [0.5, 0.2, 0.1, 0.9, 1, 0.7][k]; }
  if (does === 'fall') { fall = k / 4; lean = 0.3 + 1.05 * fall; rise = -24 * fall * fall; aL = 1.3; aR = 0.2; }
  // (his own space: x to his left, y up, z the way he looks)
  const bend = (p: V): V => { const h = Math.max(0, p[1] - 34), a = lean * Math.min(1, h / 22); return [p[0], (p[1] <= 34 ? p[1] : 34 + h * Math.cos(a) - p[2] * Math.sin(a) * 0.4) * (1 - 0.42 * fall), p[2] + h * Math.sin(a)]; };
  const g = (x: number, y: number, z: number): V => { const q = bend([x, y, z]); return [(q[0] * c + q[2] * s) * S, q[1] * S + rise, (-q[0] * s + q[2] * c) * S]; }, n = (x: number, y: number, z: number): V => [x * c + z * s, y, -x * s + z * c];
  const rod = (a: V, b: V, r: number, m: Stuff, sd: number, dk = 0): void => H.shaft([g(...a), g((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), g(...b)], [r, r * 0.8], m, { sides: 4, seed: sd, dk });
  for (const e of [-1, 1]) { const f = Math.sin(st + (e > 0 ? Math.PI : 0)), up = Math.max(0, Math.cos(st + (e > 0 ? Math.PI : 0))) * (does === 'walk' ? 6 : 0), kn: V = [e * 8, 17 + up, f * 9 + 4], ft: V = [e * 8.5, 2 + up, f * 16 - 1]; rod([e * 6, 36, 0], kn, 5.4, 'mud', 3 + e, 1); rod(kn, ft, 4.4, 'iron', 5 + e); H.slab([g(ft[0] - 4, ft[1] - 1, ft[2] - 5), g(ft[0] + 4, ft[1] - 1, ft[2] - 5), g(ft[0] + 4, ft[1] - 1, ft[2] + 11), g(ft[0] - 4, ft[1] - 1, ft[2] + 11)], [0, 1, 0], 'mud', { high: 3, thick: 3, dk: 1 }); }
  // (his coat in torn strips, over it a rusted breastplate, broken open; ribs in the hole)
  for (let e = 0; e < 8; e++) { const a = e / 8 * TAU, w = 0.46, p = (b: number, r: number, y: number): V => g(Math.sin(b) * r, y, Math.cos(b) * r * 0.75), l = 14 + 10 * h3(e, 1, 5); H.slab([p(a - w, 9.5, 39), p(a + w, 9.5, 39), p(a + w * 0.8, 12.5, 39 - l), p(a, 13, 34 - l), p(a - w * 0.9, 12.5, 40 - l)], n(Math.sin(a), 0.1, Math.cos(a)), e % 3 ? 'weed' : 'peat', { high: 1, thick: 2, dk: e % 2 ? 1 : 0 }); H.slab([p(a - w, 10.5, 38), p(a + w, 10.5, 38), p(a + w, 13, 52), p(a, 13.5, 58), p(a - w, 13, 52)], n(Math.sin(a), 0.15, Math.cos(a)), e === 1 ? 'pale' : e === 5 ? 'peat' : 'iron', { high: 2, thick: 3, dk: e === 1 ? 0 : h3(e, 2, 5) > 0.5 ? 1 : 0 }); }
  for (const e of [-1, 1]) { const A = e < 0 ? aL : aR, sh: V = [e * 14, 55, 0], el: V = [e * 18, 55 - 16 * Math.cos(A), 14 * Math.sin(A)], ha: V = [e * 15, 55 - 28 * Math.cos(A * 1.25), 28 * Math.sin(A * 1.1) + 4]; rod(sh, el, 4.2, 'iron', 9 + e); rod(el, ha, 3.2, 'pale', 11 + e); H.slab([g(sh[0] - 7, 53, -7), g(sh[0] + 7, 51, -7), g(sh[0] + 8, 51, 7), g(sh[0] - 6, 54, 7)], n(e * 0.4, 1, 0), 'iron', { high: 5, thick: 3, dk: 1 });
    if (e > 0) { const u: V = [0, Math.cos(2.3 - A), Math.sin(2.3 - A) + 0.3], q = (d: number, x: number): V => g(ha[0] + x, ha[1] + u[1] * d, ha[2] + u[2] * d); if (spear) { rod([ha[0], ha[1] - u[1] * 26, ha[2] - u[2] * 26], [ha[0], ha[1] + u[1] * 40, ha[2] + u[2] * 40], 1.7, 'wood', 15); H.slab([q(38, -1), q(45, -4), q(60, 0), q(45, 4), q(38, 1)], n(0.4, 0.2, 1), 'iron', { high: 1.2, thick: 1.6, dk: 2 }); } else { H.slab([q(-6, -1.6), q(5, -6), q(5, 6), q(-6, 1.6)], n(0.4, 0.2, 1), 'wood', { high: 1, thick: 2 }); H.slab([q(5, -3.4), q(30, -3.8), q(44, 1), q(28, 3), q(5, 3.4)], n(0.4, 0.2, 1), 'iron', { high: 1.2, thick: 1.8, dk: 1 }); } } }
  // (his skull under a kettle hat; two gold sparks in it; weed for hair)
  for (let e = 0; e < 6; e++) { const a = e / 6 * TAU, w = 0.56, p = (b: number, r: number, y: number): V => g(Math.sin(b) * r, y, Math.cos(b) * r + 3); H.slab([p(a - w, 6, 61), p(a + w, 6, 61), p(a + w, 7.6, 70), p(a - w, 7.6, 70)], n(Math.sin(a), 0, Math.cos(a)), e === 0 ? 'bone' : 'pale', { high: 1, thick: 2, dk: e === 0 ? -1 : -1 }); H.slab([p(a - w, 12.6, 69), p(a + w, 12.6, 69), p(a + w, 6.5, 74), p(a - w, 6.5, 74)], n(Math.sin(a), 0.8, Math.cos(a)), 'iron', { high: 0.6, thick: 2, dk: 1 }); H.slab([p(a - w, 6.8, 73), p(a + w, 6.8, 73), p(a, 0.5, 80)], n(Math.sin(a), 0.7, Math.cos(a)), 'iron', { high: 1, thick: 1, dk: e % 2 }); }
  for (const e of [-1, 1]) { const p = (x: number, y: number): V => g(e * 2.9 + x, 66.4 + y, 10.8); H.slab([p(-2, -1.5), p(2, -1.5), p(2, 1.6), p(-2, 1.6)], n(0, 0.2, 1), 'gold', { high: 0.2, thick: 0, dk: 1 }); }
  for (let e = 0; e < 5; e++) { const a = 1.9 + e * 0.62, l = 15 + 12 * h3(e, 4, 5); H.slab([g(Math.sin(a) * 8 - 3, 66, Math.cos(a) * 8), g(Math.sin(a) * 8 + 3, 66, Math.cos(a) * 8), g(Math.sin(a) * 11, 66 - l, Math.cos(a) * 11)], n(Math.sin(a), 0.1, Math.cos(a)), 'weed', { high: 1, thick: 1.4, dk: 1 }); }
  return { H, lamps: [], sea: 0 };
}

// --- HIS EYE BURSTS --------------------------------------------------------------------------------------------------------------------------------------
/** Jelly and water: one great skin of it flung open, torn, strings from it; it falls in on itself. Its place where the eye was. */
const N_JELLY = 11;
const jelly = (i: number): Shot => {
  const H = new Heap(), t = (i + 0.6) / N_JELLY, R = 40 + 230 * (1 - (1 - Math.min(1, t * 1.6)) ** 2), g = 330 * t * t;
  crown(H, 104, 84, 186, t * 0.8 + 0.05, 21, 15, 'jelly', 2.5); crown(H, 132, 108, 120, t * 0.86 + 0.04, 27, 17, 'water', 1.6); crown(H, 40, 34, 230, t * 0.78 + 0.05, 33, 7, 'jelly', 4);
  // (strings: from his throat's side to what flies)
  for (let e = 0; e < 13; e++) { const r = (z: number): number => h3(e, z, 33), a = r(1) * TAU, l = R * (0.7 + 0.6 * r(2)), up = 0.2 + 1.0 * r(3), e1: V = [Math.cos(a) * l, up * l * 0.6 - g * (0.9 + 0.5 * r(4)), Math.sin(a) * l * 0.7], w = 7 * (1 - 0.75 * t) * (0.5 + r(5)); if (t > 0.35 + 0.6 * r(6)) continue; H.shaft([0, 0.25, 0.5, 0.75, 1].map((u): V => [e1[0] * u, e1[1] * u - 60 * t * Math.sin(u * Math.PI), e1[2] * u]), [w, w * 0.6, w * 0.45, w * 0.9], 'jelly', { sides: 4, seed: e, dk: 1 }); H.hang(at(e1, Y1, w), 12 + 26 * r(7) * (0.4 + t), w * 2.4, e + 60, 'jelly', 1); }
  return { H, lamps: [], sea: null };
};

/** BEFORE IT: his eye, straight at us, close. 0 to 2 the slit tears open from end to end, and light stands in it; 3 to 8 the skin of it peels back, in four
 *  broad flaps, off what shines in it. Its place its middle. */
const N_PEEL = 9;
const peel = (i: number): Shot => {
  const H = new Heap(), S = 1.5, g = (x: number, y: number, z: number): V => [x * S, y * S, z * S], k = i < 3 ? 0 : (i - 2) / 6;
  // (its lids, pushed wide)
  for (let e = 0; e < 18; e++) { const a = (e + 0.3 * h3(e, 1, 6)) / 18 * TAU, a1 = a + TAU / 18 * 1.16, R0 = 1 + 0.1 * k, P = (b: number, r: number, z: number): V => g(Math.cos(b) * 60 * r * R0, Math.sin(b) * 47 * r * R0, z); H.slab([P(a, 0.98, 22), P(a1, 0.98, 22), P(a1, 1.3 + 0.2 * h3(e, 2, 6), 2), P((a + a1) / 2, 1.42 + 0.22 * h3(e, 3, 6), -6), P(a, 1.3 + 0.2 * h3(e, 4, 6), 2)], [Math.cos(a) * 0.6, Math.sin(a) * 0.6 + 0.2, 0.7], h3(e, 5, 6) > 0.4 ? 'bark' : 'peat', { high: 5, thick: 8, dk: h3(e, 6, 6) > 0.6 ? 1 : 0 }); }
  if (i < 3) {
    const E = H.eyes.length, w = [3, 7, 11][i], h = [30, 47, 58][i]; H.eyes.push({ p: g(0, 0, 0), side: X1, up: Y1, look: Z1, r: 62 * S, ir: 40 * S, slit: 0.1 }); const N = 16, q = (a: number, b: number): V => { const x = Math.cos(a) * b * 60, y = Math.sin(a) * b * 47; return g(x, y, 34 * Math.sqrt(Math.max(0, 1 - b * b)) + 4); };
    for (let a = 0; a < N; a++) for (let b = 0; b < 5; b++) H.quad(q(a / N * TAU, b / 5), q((a + 1) / N * TAU, b / 5), q((a + 1) / N * TAU, (b + 1) / 5), q(a / N * TAU, (b + 1) / 5), 'eye', 0, Z1, undefined, E);
    // (the tear, its two lips dark, light in it)
    const T = 9, x = (t: number, e: number): number => w * Math.sin(Math.PI * (t / T)) ** 0.7 * (0.8 + 0.35 * h3(t, e + 5, 8)); for (let t = 0; t < T; t++) { const y0 = lerp(-h, h, t / T), y1 = lerp(-h, h, (t + 1) / T); H.slab([g(-x(t, 0) - 3, y0, 43), g(x(t, 1) + 3, y0, 43), g(x(t + 1, 1) + 3, y1, 43), g(-x(t + 1, 0) - 3, y1, 43)], Z1, 'peat', { high: 0, thick: 0, dk: -3 }); H.slab([g(-x(t, 0), y0, 45), g(x(t, 1), y0, 45), g(x(t + 1, 1), y1, 45), g(-x(t + 1, 0), y1, 45)], Z1, 'gold', { high: 0, thick: 0, dk: 5 }); }
  } else {
    // (what shines in it: a deep cup, brightest in its middle)
    for (let q = 0; q < 4; q++) for (let e = 0; e < 14; e++) { const a = e / 14 * TAU, a1 = a + TAU / 14 * 1.05, r0 = 1 - q * 0.24, r1 = r0 - 0.26, P = (b: number, r: number, z: number): V => g(Math.cos(b) * 62 * r, Math.sin(b) * 52 * r - 7, z); H.slab([P(a, r0, -4 - q * 4), P(a1, r0, -4 - q * 4), P(a1, Math.max(0, r1), -9 - q * 4), P(a, Math.max(0, r1), -9 - q * 4)], [0, 0.1, 1], q === 0 ? 'flesh' : q === 1 ? 'jelly' : 'gold', { high: 0, thick: 0, dk: q === 0 ? 1 : q === 1 ? 2 : q === 2 ? 2 : 5 }); }
    // (the flaps: hinged at the rim, laid open past it, gold without, raw within)
    for (const [sx, sy, sd] of [[-1, 1, 1], [1, 1, 2], [-1, -1, 3], [1, -1, 4]] as const) { const th = (0.35 + 2.35 * sm(0, 1, k * (0.86 + 0.07 * sd))) , m = 5, L = 58, hin = (v: number): V => [sx * lerp(56, 34, v), sy * lerp(3, 43, v), 8], along = (v: number, u: number): V => { const h0 = hin(v), l = L * u * (1 - 0.35 * v) * (0.92 + 0.12 * h3(Math.round(v * 3), Math.round(u * 5), sd)), t = th * (0.55 + 0.45 * u) , cx = Math.cos(t) * l, cz = Math.sin(t) * l; return g(h0[0] - sx * cx * 0.94, h0[1] - sy * cx * 0.3, h0[2] + cz * 0.8); };
      for (let u = 0; u < m; u++) for (let v = 0; v < 3; v++) { const a = along(v / 3, u / m), b = along((v + 1) / 3, u / m), c = along((v + 1) / 3, (u + 1) / m), d = along(v / 3, (u + 1) / m), t = th * (0.55 + 0.45 * (u + 0.5) / m), raw = t > 1.57; H.slab([a, b, c, d], [raw ? sx * 0.4 : -sx * 0.3, 0.3, 1], raw ? 'flesh' : 'gold', { high: 2, thick: 4, dk: raw ? (h3(u, v, sd) > 0.5 ? 2 : 1) : (u > 2 ? 0 : -1) }); } }
    for (let e = 0; e < 6; e++) { const a = -0.35 - e * 0.49, l = 18 + 40 * k * h3(e, 1, 9); H.hang(g(Math.cos(a) * 50, Math.sin(a) * 50 - 6, 26), l * S, 6, e + 80, 'jelly', 1); }
  }
  return { H, lamps: [], sea: null };
};

/** Eyes that open along his arms: where along it (0 to 1), how far round from its back, how large; for the shader that bends them. */
export const ARM_EYES: [number, number, number][] = Array.from({ length: 15 }, (_, i): [number, number, number] => [0.24 + 0.58 * (i + 0.6 * h3(i, 1, 44)) / 15, (h3(i, 2, 44) - 0.5) * 1.7, (9 + 8 * h3(i, 3, 44) ** 2) * (1 - 0.45 * i / 15)]);

export const MORE: Record<string, Group> = {
  // each thing of the army twice: out of the water, and down to its feet
  army: { fps: 0, n: ARMY.length * 2, shot: (i) => { const H = new Heap(); army(H, ARMY[i >> 1]); return i & 1 ? { H, lamps: [], sea: BED + 8 } : { H, lamps: [] }; } },
  wave: { fps: 12, n: N_WAVE, shot: wave(196, 3) },
  wavelow: { fps: 12, n: N_WAVE, shot: wave(104, 8) },
  gullet: { fps: 0, n: 5, shot: gullet },
  drowned: { fps: 0, n: 250, shot: (i) => { let q = i % 125; for (const [d, n] of DOING) { if (q < n * 5) return drowned(d, q % n, TURNS[Math.floor(q / n)], i >= 125); q -= n * 5; } throw new Error(`${i}`); } },
  peel: { fps: 14, n: N_PEEL, shot: peel },
  jelly: { fps: 14, n: N_JELLY, shot: jelly },
};
void spline;
