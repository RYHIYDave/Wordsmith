// HER WHOLE BARE FILM, before anything is baked: npx tsx tools/first/raven_bare_film.ts <folder> (PART=0/4: every fourth picture); tools/first/raven_bare_film.sh makes the film. On a calm light floor, thirty pictures a second,
// no stroke, no flash, no flying scythe: she stands, sets off, glides once round through all eight sides and stops; then each blow by itself and home again, seen at once from front right and behind left; then the three sweeps in a row, and she falls, from front left and from behind. Close: she fills half the picture's height.
import { mkdirSync, writeFileSync } from 'node:fs';
import { png } from '../queen_png';
import { paintRaven } from '../../src/art/first/raven';
import { MOVES, PACE, TILE, shotOf } from '../../src/art/first/raven_moves';
import { Stage, breath, seen, turned } from './raven_stage';
import type { P2 } from './raven_stage';
const dir = process.argv[2], [part, of] = (process.env.PART ?? '0/1').split('/').map(Number), W = 213, H = 240, V = PACE * TILE, LIGHT = [136, 134, 146] as const;
mkdirSync(dir, { recursive: true });
type Shot = { m: string; i: number; fast: number; side?: string; two?: readonly [string, string] };
const some = (m: string, a = 0, b = MOVES[m].frames, fast = 0, side?: string): Shot[] => { const k = MOVES[m].fps / 30, n = Math.round((b - a) / k); return Array.from({ length: n }, (_, j) => ({ m, i: Math.floor(a + j * k + 1e-6) % MOVES[m].frames, fast, side })); };
const ROUND = ['side', 'back', 'away', 'backL', 'sideL', 'frontL', 'toward', 'front'];
const one: Shot[] = [...some('stand', 0, 5, 0, 'front'), ...some('go', 0, 12, 1, 'front'), ...ROUND.flatMap((s) => [...some('turn_l', 0, 12, 1, s), ...some('run', 0, 2, 1, s)]), ...some('run', 2, 5, 1, 'front'), ...some('halt', 0, 20, 0, 'front')];
const late = (m: string, hit: string, to: number): Shot[] => [...some(m), ...some(hit, MOVES[m].frames, to)];
const blows: Shot[] = [...some('tap1', 0, 57), ...late('in2', 'tap2', 55), ...late('in3', 'tap3', 50), ...some('raise', 0, 27), ...some('hold', 0, 28), ...some('big_in'), ...some('big_go'), ...some('big_wait', 0, 2), ...some('big_end', 0, 24)];
const row: Shot[] = [...some('tap1', 0, 20), ...some('tap2', 0, 18), ...some('tap3', 0, 50), ...some('fall', 0, 44)];
const film: { shot: Shot; wide: boolean }[] = [...one.map((shot) => ({ shot, wide: true })), ...blows.map((shot) => ({ shot: { ...shot, two: ['front', 'backL'] as const }, wide: false })), ...row.map((shot) => ({ shot: { ...shot, two: ['frontL', 'away'] as const }, wide: false }))];
if (!part) { writeFileSync(`${dir}/act.json`, JSON.stringify({ frames: film.length, seconds: film.length / 30 })); console.log(`${film.length} pictures, ${(film.length / 30).toFixed(1)} s`); }
const at: P2[] = [], cam: P2[] = [], hem: P2[] = []; { let a: P2 = [0, 0], c: P2 = [0, 0]; for (const { shot } of film) { const side = shot.side ?? 'front', d = turned([(V * shot.fast) / 30, 0], side); a = [a[0] + d[0], a[1] + d[1]]; c = [c[0] + (a[0] - c[0]) * 0.16, c[1] + (a[1] - c[1]) * 0.16]; at.push(a); cam.push(c); const g = shotOf(shot.m, shot.i).around.hang.gown, m = g.reduce((o, l) => [o[0] + l[l.length - 1][0] / g.length, o[1] + l[l.length - 1][1] / g.length], [0, 0]), h = turned([m[0], m[1]], side); hem.push([a[0] + h[0], a[1] + h[1]]); } }
film.forEach(({ shot, wide }, n) => {
  if (n % of !== part) return;
  const all = new Stage(W * 2, H), { q, around } = shotOf(shot.m, shot.i), sides = wide ? [shot.side!] : shot.two!, w = wide ? W * 2 : W;
  sides.forEach((side, p) => {
    const s = new Stage(w, H), cx = wide ? w / 2 : w * { front: 0.43, backL: 0.55, frontL: 0.56, away: 0.5 }[side as 'front'], cy = H * (0.72 - (shot.m === 'fall' ? 0.13 * Math.min(1, shot.i / 18) : 0)), c: P2 = wide ? cam[n] : [0, 0], me: P2 = wide ? at[n] : [0, 0], to = (x: P2, up = 0): P2 => { const [a, b] = seen([x[0] - c[0], x[1] - c[1]], up); return [cx + a, cy + b]; };
    s.floor(c, cx, cy, false, LIGHT);
    const g = around.hang.gown, m = g.reduce((o, l) => [o[0] + l[l.length - 1][0] / g.length, o[1] + l[l.length - 1][1] / g.length], [0, 0]), sh = to(wide ? hem[n] : turned([m[0], m[1]], side)); s.shadow(sh[0], sh[1], 9);
    if (wide) breath(s, n / 30 + 10, (t) => { const u = Math.max(0, Math.min(one.length - 1, (t - 10) * 30)), i = Math.floor(u), j = Math.min(one.length - 1, i + 1), k = u - i; return { at: [hem[i][0] * (1 - k) + hem[j][0] * k, hem[i][1] * (1 - k) + hem[j][1] * k], fast: one[i].fast * V }; }, to);
    const on = to(me); s.her(paintRaven(q, side, around), on[0], on[1]);
    for (let y = 0; y < H; y++) all.d.set(s.d.subarray(y * w * 4, (y + 1) * w * 4), (y * all.w + p * W) * 4);
  });
  png(`${dir}/f${String(n).padStart(4, '0')}.png`, all.w, H, all.d);
});
