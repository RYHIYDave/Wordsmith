// WHAT HER BLADE LEAVES IN THE AIR: the sheet its own edge has swept in the last pictures, torn like a feather's vane: made from where the blade was
// (necromancer_moves.ts edgeAt), so that it begins where the blade begins, runs as it runs, leans as it leans, and lies behind her where the blade did.
import { MOVES, edgeAt } from './necromancer_moves';
import type { Painted } from './necromancer';
import type { V3 } from '../skeleton';
import { SPIN } from './necromancer';
import { spun } from '../warrior_up';
import type { WuSide } from '../warrior_up';
import type { Px } from '../../engine/px';

const TONES = [[232, 255, 255], [138, 244, 244], [44, 180, 204], [20, 98, 126]] as const;
const noise = (a: number, b: number): number => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };
/** Laid into her picture (`p`), dot by dot nearer or further than she is. `long`: how many pictures back it reaches. */
export function sweepInto(p: Painted, name: string, f: number, w: number, h: number, long = 2.6, edge = edgeAt): Px {
  const cut = MOVES[name].cut;
  if (!cut || f < cut[0] || f > cut[1] + long) return p.px;
  const from = Math.max(cut[0], f - long), to = Math.min(cut[1], f), N = 150, M = 46, o = p.px.d, best = new Float32Array(w * h).fill(9), z = new Float32Array(w * h);
  for (let i = 0; i <= N; i++) {
    const t = from + ((to - from) * i) / N, line = edge(name, t), age = (f - t) / long;
    for (let j = 0; j <= M; j++) {
      const u = (j / M) * (line.length - 1), k = Math.min(line.length - 2, Math.floor(u)), e = u - k, q = [0, 1, 2].map((c) => line[k][c] + (line[k + 1][c] - line[k][c]) * e) as unknown as V3;
      const [x, y] = p.at(q), X = Math.floor(x), Y = Math.floor(y);
      if (X < 1 || Y < 1 || X >= w - 1 || Y >= h - 1) continue;
      const v = j / M, band = Math.floor(v * 11), torn = noise(band, Math.floor(f)) * 0.5 + 0.55 * Math.abs(v - 0.55) + (age > 0.3 && noise(band + 31, Math.floor(age * 9) + Math.floor(f)) < 0.3 ? 1 : 0);
      if (age > 1 - torn * 0.9) continue;
      for (const d of [0, 1]) { const n = Y * w + X + d; if (age < best[n]) { best[n] = age + (noise(band, 3) - 0.5) * 0.12; z[n] = p.drawn.st.near(q); } }
    }
  }
  for (let n = 0; n < w * h; n++) {
    if (best[n] > 1.2) continue;
    if (o[n * 4 + 3] && p.drawn.stuff[n] >= 0 && p.drawn.z[n] > z[n] - 1.5) continue;
    const c = TONES[best[n] < 0.12 ? 0 : best[n] < 0.4 ? 1 : best[n] < 0.72 ? 2 : 3];
    o[n * 4] = c[0]; o[n * 4 + 1] = c[1]; o[n * 4 + 2] = c[2]; o[n * 4 + 3] = best[n] < 0.72 ? 255 : 190;
  }
  return p.px;
}
export { SPIN, spun };
