// LOOKS FOR THE SHAPE OF AN OPEN WING that is a wing from every side: SEED=1 npx tsx tools/first/raven_wing_find.ts <L or R> <seconds> (as she would hold each pose, without what flies late). What is good is told by raven_wing.ts; the shape stands in raven_hang.ts (WING).
import { WING, hangIn } from '../../src/art/first/raven_hang';
import { MOVES } from '../../src/art/first/raven_moves';
import { NARROW, wingsSeen } from './raven_wing';
const [wing, secs] = [process.argv[2] as 'L' | 'R', Number(process.argv[3])], n = wing === 'L' ? 0 : 1; const STEP = Number(process.env.STEP ?? 3); let seed = Number(process.env.SEED ?? 1) * 7919;
const rnd = (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const WHICH: Record<string, [number, number, number]> = wing === 'L' ? { tap2: [9, 20, 1], tap3: [6, 20, 1], hold: [5, 20, 1], big_go: [5, 19, 1], big_wait: [0, 2, 3], glide: [2, 14, 0.5] } : { tap1: [9, 20, 1], tap3: [6, 27, 1], big_go: [5, 19, 1], big_wait: [0, 2, 3], glide: [2, 14, 0.5] };
type S = [number, number, number, number, number, number, number, number];
const LOW: S = [0, 40, 24, -60, 0.4, 0, 0, 0.5], HIGH: S = [45, 92, 62, 0, 2.2, 30, 16, 2];
export const cost = (say = false): number => {
  let all = 0, count = 0;
  for (const [m, [a, b, k]] of Object.entries(WHICH)) {
    const M = MOVES[m]; let sum = 0, c = 0;
    for (let i = a; i <= b; i += STEP) { const q = M.pose(i / M.fps), bare = !!M.thrown && i >= M.thrown[0] && i < M.thrown[1]; for (const w of wingsSeen(q, hangIn(q).plumes, bare)) if (w.wing === wing) { c++; sum += (Math.max(0, NARROW + 8 - w.broad) / 10) ** 2 + Math.max(0, w.over + 1) * 0.12 + 7 * w.face + 3 * w.hands + 3 * w.steel; } }
    all += k * sum; count += k * c; if (say) console.log(m, (sum / Math.max(1, c)).toFixed(2), c);
  }
  return all / count;
};
const put = (s: S): void => { WING[n] = { out: [s[0], s[1]], up: [s[2], s[3]], ease: s[4], curl: s[5], hang: s[6], fall: s[7] }; };
const price = (s: S): number => { put(s); return cost() + Math.max(0, 80 - (s[2] - s[3])) * 0.03 + Math.max(0, 40 - s[2]) * 0.01; };
if (process.argv[1]?.endsWith('raven_wing_find.ts')) {
  const t0 = Date.now(); let best: S = LOW.map((a, i) => a + (HIGH[i] - a) * rnd()) as S, c = price(best), tries = 0, wide = 0.5; console.log('now', cost(true).toFixed(3));
  const first: S[] = Array.from({ length: 12 }, () => LOW.map((a, i) => a + (HIGH[i] - a) * rnd()) as S); for (const f of first) { const p = price(f); if (p < c) { c = p; best = f; } }
  while (Date.now() - t0 < secs * 1000) { const s = best.map((x, i) => (rnd() < 0.45 ? Math.max(LOW[i], Math.min(HIGH[i], x + (rnd() - 0.5) * wide * (HIGH[i] - LOW[i]))) : x)) as S, p = price(s); tries++; if (p < c) { c = p; best = s; } else wide = Math.max(0.12, wide * 0.985); }
  put(best); console.log(wing, 'cost', c.toFixed(3), 'tries', tries, JSON.stringify(WING[n], (_, v) => (typeof v === 'number' ? Math.round(v * 10) / 10 : v))); cost(true);
}
