// THE GIANT AMALGAMATION'S STILLS (docs/audit/2026-12-23/amalgam-fight/look.png): its poses painted (src/art/amalgam_giant.ts) and the places they stand
// in its ossuary, in tiles from where it lies. Nothing of it is in the game yet.   npx tsx tools/amalgam_giant_look.ts <dir>   then:
//   WS_AM_SHOTS=<dir>/shots.json xvfb-run -a godot --path godot ... -- --only=amalgamposes --shots=<out> --phone=1266x585 --touch=1
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { hash } from '../src/art/kit';
import * as G from '../src/art/amalgam_giant';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
const DIR = process.argv[2];
const T = 39.19;
type P2 = [number, number];
type Pic = Record<string, unknown>;
type Way = 'toward' | 'front' | 'frontL';
const C = G.AG_CANVAS;
const save = (name: string, px: Px, ax: number, ay: number, at: P2, flat = false): Pic => {
  writeFileSync(`${DIR}/${name}.png`, Buffer.from(encodePng(px.w, px.h, px.d)));
  return { file: `${DIR}/${name}.png`, ax, ay, scale: 1, at, before: 0, flat };
};
const figure = (name: string, P: G.AgPose, v: Way): Pic => {
  const px = G.paintAg(P, EIGHT_VIEW[v]).px;
  for (let x = 0; x < C.w; x++) if (px.d[x * 4 + 3] || px.d[((C.h - 1) * C.w + x) * 4 + 3]) { console.log(`  ${name}: cut`); break; }
  return save(name, px, C.ax, C.ay, [0, 0]);
};
/** A floor picture: its shadow, and more on it. */
const ground = (name: string, rx: number, more?: (px: Px) => void, w = 700, h = 400): Pic => {
  const px = new Px(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const e = Math.hypot((x - w / 2) / rx, (y - h / 2) / (rx / 2)); if (e < 1) px.d.set([6, 4, 14, 165 * Math.min(1, (1 - e) * 2)], (y * w + x) * 4); }
  more?.(px);
  return save(name, px, w / 2, h / 2, [0, 0], true);
};
/** The floor broken where a palm came down: cracks with a depth and a lit edge, forking, none straight. `at` in dots of the floor picture. */
const cracks = (px: Px, cx: number, cy: number, R: number, seed: number): void => {
  const dot = (x: number, y: number, c: number[]): void => { const X = Math.round(x), Y = Math.round(y); if (X >= 0 && Y >= 0 && X < px.w && Y < px.h) px.d.set(c, (Y * px.w + X) * 4); };
  const run = (x: number, y: number, a: number, L: number, w: number, s: number): void => {
    for (let i = 0; i < L; i++) {
      if (i % 7 === 0) a += (hash(s, i, 3) - 0.5) * 1.1;
      x += Math.cos(a); y += Math.sin(a) * 0.5;
      const ww = w * (1 - i / L);
      for (let k = -Math.ceil(ww); k <= ww; k++) dot(x, y + k * 0.6, [8, 5, 14, 255]);
      dot(x, y + ww * 0.6 + 1, [122, 92, 96, 220]);
      if (i === Math.floor(L * 0.45) && w > 1.4) run(x, y, a + (hash(s, 5, 9) < 0.5 ? 0.8 : -0.8), L * 0.45, w * 0.6, s + 50);
    }
  };
  const n = 7;
  for (let i = 0; i < n; i++) run(cx, cy, ((i + 0.6 * hash(seed, i, 1)) / n) * 6.283, R * (0.6 + 0.6 * hash(seed, i, 2)), 2.6, seed * 100 + i);
};
/** Where a point of its own (forward, to its left) is on the screen, seen from `v`. */
const onFloor = (v: Way, f: number, l: number): P2 => { const k = Math.SQRT1_2; return v === 'toward' ? [l, f * 0.5] : v === 'front' ? [(f + l) * k, (f - l) * k * 0.5 * 1] : [(-f + l) * k, (f + l) * k * 0.5]; };
/** The way over the tiles it faces, each way being seen. */
const FACE: Record<Way, P2> = { toward: [Math.SQRT1_2, Math.SQRT1_2], front: [1, 0], frontL: [0, 1] };
const before = (v: Way, d: number, side = 0): P2 => [FACE[v][0] * d + FACE[v][1] * side, FACE[v][1] * d - FACE[v][0] * side];
const shots: Pic[] = [];
const shot = (name: string, v: Way, d: number, side: number, pics: Pic[], more: Pic = {}): void => {
  const hero = before(v, d, side), m = before(v, 1.7);
  shots.push({ name, bars: false, fight: 'giant', hero, face: [-FACE[v][0], -FACE[v][1]], frames: shots.length ? 60 : 330, pics,
    glows: [[...m, 300, 0.6]], lights: [[0, 0, 60, 150, 0.9], [...m, 20, 150, 1], [...hero, 10, 90, 0.8]], aim: hero, up: 62, zoom: 1, ...more });
};
const loose = (n: number, seed: number, f: (h: (k: number) => number, i: number) => V3): NonNullable<G.AgPose['loose']> => Array.from({ length: n }, (_, i) => { const h = (k: number): number => hash(seed + i, k, 991); return [f(h, i), 0.75 + 0.55 * h(9), seed + i] as const; });

shot('stands', 'front', 3.5, 0.3, [ground('g1', 105), figure('p1', G.STANDS, 'front')]);
shot('crown', 'toward', 3.3, 1.1, [ground('g2', 97), figure('p2', G.CROWN, 'toward')], { up: 128, lights: [[0, 0, 40, 140, 0.9], [0, 0, 120, 150, 1], [...before('toward', 2), 10, 150, 1]] });
shot('fan', 'front', 4.1, 0.35, [ground('g3', 123), figure('p3', G.FAN, 'front')]);
{
  const up = loose(52, 40, (h, i) => { const a = (i / 52) * 6.283 + 0.4 * h(1), r = 118 + 62 * h(2); return [48 + Math.cos(a) * r * 0.9, Math.sin(a) * r, 12 + 118 * h(3) * (1 - 0.4 * h(4))]; });
  shot('slam', 'front', 3.7, 0.4, [ground('g4', 123, (px) => { for (const [f, l] of [[112, 74], [112, -74], [34, 116], [34, -116]]) { const q = onFloor('front', f, l); cracks(px, px.w / 2 + q[0] * G.SIZE, px.h / 2 + q[1] * G.SIZE, f > 60 ? 104 : 66, f + l + 300); } }), figure('p4', { ...G.SLAM, loose: up }, 'front')]);
}
{
  // (what lies there is dragged along the floor into it, thicker toward the mouth)
  const drag = loose(34, 140, (h) => { const q = h(1) ** 1.3, d = 104 + 110 * q; return [d, (h(2) - 0.5) * 2 * (34 + 48 * q), 5 + 20 * h(3) * (1 - q)]; });
  shot('devour', 'toward', 3.9, 0.3, [ground('g5', 115), figure('p5', { ...G.DEVOUR, loose: drag }, 'toward')]);
}
shots.push({ name: 'today', bars: false, fight: 'own', hero: before('front', 2.3), face: [-1, 0], frames: 90 });
writeFileSync(`${DIR}/shots.json`, JSON.stringify(shots));
void T;
