// THE STROKE THROUGH A SHAFT OF THE DAY, painted as on his drawn page (docs/audit/2026-12-23/censor-anew/fight_drawn.png, row 5):  npx tsx tools/censor_shaft_stroke.ts
// Makes godot/assets/fx/censor_shaft_stroke.png, 480 by 5 rows of 112, one for each shaft, a dot for a dot of the game: begun fat and round where the bristles came down
// (0.4 of his height), narrower as it runs, torn into hairs from its middle on, each hair as long as its ink; wet lines of light along it; ink hanging from its under side.
import { writeFileSync } from 'node:fs';
import { hash } from '../src/art/kit';
import { INKY } from '../src/art/censor_anew';
import { encodePng } from './png.mjs';
const W = 480, H = 112, R = 5, d = Buffer.alloc(W * H * R * 4);
const wave = (x: number, s: number): number => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return hash(i, s, 7) * (1 - k) + hash(i + 1, s, 7) * k; };
for (let r = 0; r < R; r++) {
  const own = new Int8Array(W * H).fill(-1), at = (x: number, y: number): number => (x < 0 || y < 0 || x >= W || y >= H ? -1 : own[y * W + x]);
  const mid = (u: number): number => 44 + 5 * Math.sin(u * 3 + r) - 3 * u, half = (u: number): number => (u < 0.06 ? 28 * Math.sqrt(Math.max(0, 1 - ((0.06 - u) / 0.06) ** 2)) : 28 - 3 * Math.sin(Math.min(1, (u - 0.06) / 0.3) * Math.PI) - 17 * Math.max(0, (u - 0.3) / 0.7) ** 1.1);
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
    const u = x / W, v = (y + 0.5 - mid(u)) / Math.max(1, half(u)), edge = 1 + 0.09 * (wave(x / 30, r * 5 + (v > 0 ? 1 : 0)) - 0.5) + 0.05 * (wave(x / 8, r * 5 + 2 + (v > 0 ? 1 : 0)) - 0.5);
    if (Math.abs(v) > edge) continue;
    // (hair by hair, told by where across the brush it is: the outer ones run dry first)
    const n = (v + 1.1) * 11, hair = Math.floor(n), f = n - hair, to = 0.5 + 0.52 * hash(hair, r, 13) - 0.16 * v * v, dry = Math.max(0, (u - to * 0.62) / (to * 0.38));
    if (u > to || (dry > 0 && Math.abs(f - 0.5) > 0.56 - 0.4 * dry * (0.5 + hash(hair, r, 17)))) continue;
    const on = wave(x / 46 + hair * 7.3, hair + r * 31 + 90), high = Math.exp(-(((v + 0.55) / 0.3) ** 2));
    own[y * W + x] = f > 0.25 && f < 0.72 && on > 0.94 - 0.42 * high ? (on > 1.06 - 0.42 * high ? 6 : 5) : hash(hair, r, 23) > 0.6 && on > 0.55 ? 2 : 0;
  }
  // (what hangs from it: threads with a heavy end)
  for (let i = 0; i < 17; i++) {
    const x = Math.round(14 + 330 * hash(i, r, 41) ** 1.2);
    let y = H - 1;
    while (y > 0 && at(x, y) < 0) y--;
    const l = 5 + 24 * hash(i, r, 42) ** 1.6, w = 1 + Math.round(1.4 * hash(i, r, 43));
    for (let k = 0; k < l; k++) { const b = k > l - 6 && k < l - 1.5 ? w + 0.9 : w * (1 - 0.35 * (k / l)); for (let g = -Math.round(b); g <= Math.round(b); g++) if (y + k < H - 1 && x + g >= 0) own[Math.round(y + k) * W + x + g] = g === -Math.round(b) && k > l - 4 ? 5 : 0; }
  }
  for (let i = 0; i < W * H; i++) if (own[i] >= 0) { const c = INKY[own[i]]; d.set([c[0], c[1], c[2], 255], (r * W * H + i) * 4); }
}
writeFileSync('godot/assets/fx/censor_shaft_stroke.png', encodePng(W, H * R, d));
