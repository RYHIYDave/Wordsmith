// LEVEL 20, WHO LOOKS OUT: THE MOTH. She sits folded right behind the opening, bone white and grey, and what looks at him are the two great marks on her wings: her own (art/moth-anew at e8b9d7705,
// godot/assets/act3/moth_anew/wing_fore.png and wing_hind.png: a rosette of feathers, black within, ragged bone white round it). Then the wings open, slowly, and behind them there is nothing but fog.
//   npx tsx tools/portal_great/20_moth.ts <out.png>
// FRAMES pictures side by side, W x HIGH, the wheel's middle in the middle: from folded to gone behind the stones. Alpha 255: as painted; 100 + n: the black of a mark, n how far in (1 to 7): what glows in it is the game's.
import { writeFileSync } from 'node:fs';
import { paint7 } from '../../src/art/anew_solid';
import { V, bench, ramp7 } from '../../src/art/items_bench';
import type { V3 } from '../../src/art/items_bench';
import { Drift } from '../../src/art/portal_drift';
import { encodePng } from '../png.mjs';
import { paintWithoutCanvas } from '../../tests/helpers';
paintWithoutCanvas();
const FRAMES = 12, W = 120, HIGH = 150, B = 190, out = new Uint8Array(W * FRAMES * HIGH * 4);
const h3 = (a: number, b: number, c: number): number => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
const BONE = ramp7('#2c2636', '#4e4654', '#7c7278', '#aca094', '#d2c6b0', '#ece2cc', '#fffbf0'), PALE = ramp7('#262136', '#423c50', '#6a6270', '#948a8e', '#b8aea8', '#d8cec2', '#f6f0e6'), GREY = ramp7('#181428', '#2c2640', '#484058', '#686074', '#8c8290', '#b2a8ac', '#dcd4d0'), DARK = ramp7('#08070f', '#12101e', '#201c30', '#322c44', '#4a4258', '#6a6072', '#a0949c'), VIOL = ramp7('#0c0820', '#1c1638', '#342c58', '#544a7c', '#7c74a4', '#aca4c8', '#dcd8ec'), INK = ramp7('#010101', '#020202', '#030303', '#040404', '#050505', '#060606', '#070707');
const MARK = { x: 26, y: 5, r: 20 };
for (let n = 0; n < FRAMES; n++) {
  // (they breathe a little open and shut again before they go: the first two pictures)
  const A = [0, 5, 12, 20, 29, 38, 47, 56, 64, 72, 79, 85][n] * Math.PI / 180, d = new Drift((a, b, c) => V(a, b, c)), b = d.s.b; b.sun = 0.6; b.below = { from: [0.5, -0.8, 0.3] as unknown as V3, k: 0.6 };
  const st = (r: typeof PALE): number => d.s.mat(r, { low: r.map((c, i) => [0, 1, 2].map((j) => Math.round(c[j] * 0.45 + VIOL[i][j] * 0.55))) as never, lows: 1, whole: 3 }), bone = st(BONE), pale = st(PALE), grey = st(GREY), dark = st(DARK), ink = d.s.told(INK, true);
  for (const s of [-1, 1]) {
    // (each hangs from its outer edge like a shutter, and swings away from us)
    const at = (x: number, y: number, z: number): number[] => { const l = 66 - x; return [s * (66 - l * Math.cos(A) - z * Math.sin(A)), y + l * 0.05 * Math.sin(A), z * Math.cos(A) - l * Math.sin(A)]; }, v = (x: number, y: number, z: number): V3 => { const p = at(x, y, z); return V(p[0], p[1], p[2]); };
    const limb = (m: number, L: number[][], k = 5): void => d.limb(m, L.map(([x, y, z, r]) => [...at(x, y, z), r]), k);
    const edge = (y: number): number => 1.5 + 2.4 * Math.sin(y * 0.21 + s) + 2 * h3(Math.floor(y / 4), s, 5);
    for (let y = -78; y < 78; y += 6) d.s.b.quad(`bed${s}`, dark, v(edge(y), y, -5), v(70, y, -5), v(70, y + 6, -5), v(edge(y + 6), y + 6, -5));
    // (its veins run from the shoulder, above and outside, down and in; the scales lie along them, row over row, each over the one before, blotched in bands: bone, grey, dark)
    const root: [number, number] = [74, 92], way = (x: number, y: number): number => Math.atan2(y - root[1], x - root[0]);
    for (let r = 15; r >= 0; r--) for (let i = 0; i < 17; i++) {
      const k = r * 23 + i, a = -Math.PI + 0.12 + (1.5 * (i + 0.5 * (r % 2) + 0.4 * (h3(k, s, 1) - 0.5))) / 16, R = 26 + r * 10.4 + 3 * (h3(k, s, 2) - 0.5), x = root[0] + Math.cos(a) * R, y = root[1] + Math.sin(a) * R; if (x < edge(y) - 2 || x > 74 || y < -86) continue;
      const dx = (x - MARK.x) / MARK.r, dy = (y - MARK.y) / (MARK.r * 1.08), q = Math.hypot(dx, dy); if (q < 1.02) continue;
      const band = Math.sin(R * 0.105 + 0.9 * Math.sin(a * 5) + 0.7), t = band + 0.7 * (h3(k, s, 3) - 0.5), m = t > 0.35 ? bone : t > -0.25 ? pale : t > -0.72 ? grey : dark, l = 14 + 5 * h3(k, s, 4), c = Math.cos(a), e = Math.sin(a), z = 0.4 + (15 - r) * 0.34;
      limb(m, [[x - c * l * 0.4, y - e * l * 0.4, z - 1.6, 1.6], [x, y, z, 3.1], [x + c * l * 0.45, y + e * l * 0.45, z + 0.6, 2.4], [x + c * l * 0.75, y + e * l * 0.75, z + 0.4, 0.4]], 4);
    }
    for (let i = 0; i < 7; i++) { const a = -Math.PI + 0.2 + i * 0.215, L: number[][] = []; for (let R = 14; R < 190; R += 16) { const x = root[0] + Math.cos(a + 0.05 * Math.sin(R * 0.03)) * R, y = root[1] + Math.sin(a + 0.05 * Math.sin(R * 0.03)) * R, q = Math.hypot(x - MARK.x, (y - MARK.y) / 1.08); if (x < edge(y) - 3 || y < -84 || q < MARK.r * 1.2) break; L.push([x, y, 7.4, 1.25 - R * 0.004]); } if (L.length > 1) limb(dark, L, 4); }
    // THE MARK: feather over feather, from the outermost ring in; a black heart, a little sunk
    for (const [rr, cnt, len, wd, m, z] of [[1.0, 30, 10, 2.5, bone, 8], [0.86, 26, 8, 2.3, pale, 9.4], [0.74, 22, 7, 2.1, bone, 10.6]] as number[][]) for (let i = 0; i < cnt; i++) { const a = ((i + 0.5 * h3(i, rr * 9, s)) / cnt) * Math.PI * 2, l = len * (0.75 + 0.6 * h3(i, rr * 7, s + 3)), c = Math.cos(a + 0.35), e = Math.sin(a + 0.35), x = MARK.x + Math.cos(a) * MARK.r * rr * 0.92, y = MARK.y + Math.sin(a) * MARK.r * rr; limb(m, [[x - c * 2, y - e * 2, z, 1.4], [x + c * l * 0.4, y + e * l * 0.4, z + 0.8, wd], [x + c * l, y + e * l, z - 1, 0.4]], 4); }
    { const N = 18, ring = (r: number, z: number): V3[] => Array.from({ length: N }, (_, i) => { const a = (i / N) * Math.PI * 2, w = r * (0.94 + 0.12 * h3(i, s, 9)); return v(MARK.x + Math.cos(a) * w * 0.86, MARK.y + Math.sin(a) * w, z); }); d.s.b.loft('mark', ink, [ring(MARK.r * 0.74, 11.6), ring(MARK.r * 0.4, 12.4), ring(0.6, 12.6)], { cap: [false, true] }); }
    // (its inner edge: long fringes that lie over the other wing's)
    for (let i = 0; i < 25; i++) { const y = -76 + i * 6.4, l = 7 + 8 * h3(i, s, 6), x = edge(y) + 3; limb(i % 3 === 1 ? bone : i % 3 ? grey : dark, [[x + 5, y + 5, 5 + s, 1.6], [x, y, 6 + s, 2.0], [x - l * 0.62, y - l * 0.75, 5 + s, 0.4]], 4); }
  }
  const { px } = paint7(b, bench(1, B / 2, B / 2, B), [], B, B, null, null, undefined, [-0.42, 0.62, 0.66]);
  for (let y = 0; y < HIGH; y++) for (let x = 0; x < W; x++) {
    const i = ((y + (B - HIGH) / 2) * B + x + (B - W) / 2) * 4, o = (y * W * FRAMES + n * W + x) * 4; if (!px.d[i + 3]) continue;
    if (px.d[i] < 9 && px.d[i] === px.d[i + 1] && px.d[i] === px.d[i + 2]) {
      const X = x + 0.5 - W / 2, Yy = -(y + 0.5 - HIGH / 2), s = X > 0 ? 1 : -1, l = 66 - MARK.x, mx = s * (66 - l * Math.cos(A) - 12 * Math.sin(A)), r = Math.hypot((X - mx) / (MARK.r * 0.64 * Math.max(0.12, Math.cos(A))), (Yy - MARK.y - l * 0.05 * Math.sin(A)) / (MARK.r * 0.74));
      out.set([0, 0, 0, 100 + (r > 0.8 ? 1 : r > 0.62 ? 4 : r > 0.5 ? 5 : r > 0.4 ? 3 : 2)], o);
    } else out.set([px.d[i], px.d[i + 1], px.d[i + 2], 255], o);
  }
}
writeFileSync(process.argv[2], encodePng(W * FRAMES, HIGH, Buffer.from(out.buffer)));
