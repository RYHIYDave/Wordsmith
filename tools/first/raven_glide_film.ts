// HER BARE MOTION, BEFORE ANYTHING IS BAKED: she sets off, glides, turns, stops, goes into Reap and back to the hold, twice side by side: from her front right, and from behind her left; picture by picture as the game will
// show it (thirty a second, a side at a time, src/art/first/raven_moves.ts), no stroke, no flash. npx tsx tools/first/raven_glide_film.ts <folder>  (PART=0/4: every fourth); tools/first/raven_glide_film.sh makes the film.
import { mkdirSync, writeFileSync } from 'node:fs';
import { png } from '../queen_png';
import { paintRaven } from '../../src/art/first/raven';
import { MOVES, PACE, TILE, shotOf } from '../../src/art/first/raven_moves';
import { Stage, breath, seen, turned } from './raven_stage';
import type { P2 } from './raven_stage';

const dir = process.argv[2], [part, of] = (process.env.PART ?? '0/1').split('/').map(Number), W = 300, H = 250, K = 2, V = PACE * TILE;
mkdirSync(dir, { recursive: true });
/** [list, its pictures from, to, how fast she goes (1 her pace), the side she is seen from] by eighths */
const ACT: readonly (readonly [string, number, number, number, 0 | 1])[] = [['stand', 0, 12, 0, 0], ['go', 0, 12, 1, 0], ['run', 0, 14, 1, 0], ['turn_l', 0, 12, 1, 1], ['run', 0, 8, 1, 1], ['halt', 0, 24, 0, 1], ['tap1', 0, 18, 0, 1], ['tap2', 0, 18, 0, 1], ['tap3', 0, 50, 0, 1], ['stand', 0, 12, 0, 1]];
const PANELS = [['toward', 'front'], ['away', 'backL']] as const;
const film: { m: string; i: number; fast: number; s: 0 | 1 }[] = ACT.flatMap(([m, a, b, fast, s]) => Array.from({ length: b - a }, (_, k) => ({ m, i: Math.floor((a + k) * (MOVES[m].fps / 30) + 1e-6) % MOVES[m].frames, fast, s })));
if (!part) writeFileSync(`${dir}/act.json`, JSON.stringify({ frames: film.length, from: Object.fromEntries(ACT.map(([m], k) => [`${k} ${m}`, ACT.slice(0, k).reduce((a, x) => a + x[2] - x[1], 0)])) }));
const sees = PANELS.map((sides) => {
  let at: P2 = [0, 0], cam: P2 = [0, 0]; const out: { at: P2; cam: P2; hem: P2; fast: number }[] = [];
  for (const f of film) { const side = sides[f.s], d = turned([(V * f.fast) / 30, 0], side); at = [at[0] + d[0], at[1] + d[1]]; const k = 0.16; cam = [cam[0] + (at[0] - cam[0]) * k, cam[1] + (at[1] - cam[1]) * k]; const { around } = shotOf(f.m, f.i), ring = around.hang.gown.map((r) => r[r.length - 1]), mid = ring.reduce((a, p) => [a[0] + p[0] / ring.length, a[1] + p[1] / ring.length], [0, 0]), h = turned([mid[0], mid[1]], side); out.push({ at, cam, hem: [at[0] + h[0], at[1] + h[1]], fast: V * f.fast }); }
  return out;
});
film.forEach((f, n) => {
  if (n % of !== part) return;
  const all = new Stage(W * 2 + 2, H);
  PANELS.forEach((sides, p) => {
    const side = sides[f.s], S = sees[p], me = S[n], s = new Stage(W, H), cx = W / 2, cy = H * 0.68, to = (q: P2, up = 0): P2 => { const [x, y] = seen([q[0] - me.cam[0], q[1] - me.cam[1]], up); return [cx + x, cy + y]; };
    s.floor(me.cam, cx, cy);
    const sh = to(me.hem); s.shadow(sh[0], sh[1], 9);
    breath(s, n / 30 + 10, (t) => { const u = Math.max(0, (t - 10) * 30), i = Math.min(S.length - 1, Math.floor(u)), j = Math.min(S.length - 1, i + 1), k = u - i; return { at: [S[i].hem[0] * (1 - k) + S[j].hem[0] * k, S[i].hem[1] * (1 - k) + S[j].hem[1] * k], fast: S[i].fast }; }, to);
    const { q, around } = shotOf(f.m, f.i), on = to(me.at); s.her(paintRaven(q, side, around), on[0], on[1]);
    for (let y = 0; y < H; y++) all.d.set(s.d.subarray(y * W * 4, (y + 1) * W * 4), (y * all.w + p * (W + 2)) * 4);
  });
  for (let y = 0; y < H; y++) for (let x = W; x < W + 2; x++) all.dot(x, y, [20, 20, 30]);
  png(`${dir}/f${String(n).padStart(4, '0')}.png`, all.w * K, H * K, all.large(K));
});
