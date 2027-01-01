// DOES HE FLOW: three things, measured in every move, picture by picture as the game shows them (thirty a second).       npx tsx tools/first/assassin_flowing.ts [all | move ...] [px=1]
//   STEP    outside the strike no joint goes farther from one picture to the next than a sixth of his height
//   CORNER  the path of a hand has none: where it goes faster than half of that before and after, it does not turn more than 75 degrees in one picture
//   SAME    (px=1) no picture is the one before: dots that differ, from four of his sides, the least of them (but as he lies dead)
//   HEAD    (the end of the third, the breath before the fourth, Deathblow) from no side does a blade run across his head for more than two pictures (an arm that is lowered goes by it)
// The strike of a move (`hit`, the rip of the fourth, the draw of Deathblow) is told beside it, with how far the fastest joint goes in it.
import { COMBO, MOVES, posed } from '../../src/art/first/assassin_moves';
import type { AfMove } from '../../src/art/first/assassin_moves';
import { AF_BODY, AF_DAGGER, AF_SIDES } from '../../src/art/first/assassin_bones';
import { seer } from '../../src/art/first/assassin_bare';
import { add, heading, mul, solve } from '../../src/art/skeleton';
import type { Posed, Skeleton, V3 } from '../../src/art/skeleton';
const args = process.argv.slice(2), px = args.includes('px=1'), only = args.filter((a) => !a.includes('=') && a !== 'all');
const MOST = AF_BODY.tall / 6, J = ['pelvis', 'neck', 'head', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'handL', 'handR', 'hipL', 'hipR', 'kneeL', 'kneeR', 'heelL', 'heelR', 'toeL', 'toeR'] as const;
/** The pictures into which a strike goes. */
const STRIKES: Record<string, number[]> = { tap1: [5], tap2: [3], tap3: [3], tap4: [6, 9, 10], hold: [1, 2, 3], hold_end: [7, 15, 16], step_low: [1, 2], step_over: [1, 2], step_round: [1, 2], step_up: [1, 2], flick: [5, 6], big_go: [4], roll: Array.from({ length: 13 }, (_, i) => i), struck_f: [1], struck_b: [1] };
const gap = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
let wrong = 0;
const tell = async (m: AfMove): Promise<void> => {
  const S = Array.from({ length: m.frames }, (_, i) => posed(m, i / m.fps)), hits = STRIKES[m.name.replace(/^in/, 'tap')] ?? [], said: string[] = [], row: string[] = [];
  const most = (a: Skeleton, b: Skeleton): [number, string] => J.reduce<[number, string]>((w, j) => { const d = gap(a[j] as V3, b[j] as V3); return d > w[0] ? [d, j] : w; }, [0, '']);
  for (let i = 1; i < m.frames; i++) {
    const [d, j] = most(S[i - 1].s, S[i].s), strike = hits.includes(i), under = (m.sink?.[i] ?? 0) >= 38 || (m.sink?.[i - 1] ?? 0) >= 99;
    row.push(strike ? `[${d.toFixed(0)}]` : d.toFixed(0));
    if (!strike && !under && d > MOST + 0.05) said.push(`STEP ${i - 1}>${i} ${j} ${d.toFixed(1)}`);
    if (i >= 2 && !under) for (const h of ['handR', 'handL'] as const) {
      const u = S[i - 1].s[h], a = [0, 1, 2].map((c) => u[c] - S[i - 2].s[h][c]), b = [0, 1, 2].map((c) => S[i].s[h][c] - u[c]), la = Math.hypot(...a), lb = Math.hypot(...b);
      if (la > MOST / 2 && lb > MOST / 2 && !strike && !hits.includes(i - 1)) { const t = (Math.acos((a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / la / lb) * 180) / Math.PI; if (t > 75) said.push(`CORNER at ${i - 1} ${h} ${t.toFixed(0)}`); }
    }
  }
  if (['tap3', 'tap4', 'hold_end'].includes(m.name)) for (const side of AF_SIDES) for (const h of ['R', 'L'] as const) {
    const see = seer(side, 0, 0), bad: string[] = [], [a0, b0] = m.name === 'tap3' ? [(m.hit as number) + 1, 10] : m.name === 'tap4' ? [0, 5] : [7, 24];
    for (let i = a0; i <= b0; i++) {
      const { s, q } = S[i], w = h === 'R' ? heading(q.wAz, q.wEl) : heading(q.pAz, q.pEl), f = h === 'R' ? s.handR : s.handL, a = see(add(f, mul(w, -4))), b = see(add(f, mul(w, AF_DAGGER.tip))), c = see(s.head), vx = b[0] - a[0], vy = b[1] - a[1], u = ((c[0] - a[0]) * vx + (c[1] - a[1]) * vy) / (vx * vx + vy * vy || 1), d = Math.hypot(a[0] + vx * u - c[0], a[1] + vy * u - c[1]);
      if (u > 0 && u < 1 && d < AF_BODY.headR[1] + 1) bad.push(`${i}:${d.toFixed(0)}`);
    }
    if (bad.length) row.push(`| a blade goes by behind or before his head, from ${side}: ${bad.join(" ")}`);
    if (bad.length > 2) said.push(`HEAD ${side} ${h} ${bad.join(' ')}`);
  }
  if (px) {
    const { frame } = await import('../../src/art/first/assassin_frames');
    const F = (i: number): Uint8ClampedArray[] => (['frontL', 'side', 'away', 'toward'] as const).map((s) => frame(m.name, i, s, true).px.d as Uint8ClampedArray);
    let was = F(0), least = 1e9, at = 0;
    for (let i = 1; i < m.frames; i++) { const now = F(i); now.forEach((d, k) => { let n = 0; for (let o = 0; o < d.length; o += 4) if (d[o] !== was[k][o] || d[o + 1] !== was[k][o + 1] || d[o + 2] !== was[k][o + 2] || d[o + 3] !== was[k][o + 3]) n++; if (n < least) { least = n; at = i; } if (n < 25 && (m.sink?.[i] ?? 0) < 99 && !(m.name === 'fall' && i > 44)) said.push(`SAME ${i - 1}=${i} ${k}: ${n}`); }); was = now; }
    row.push(`| least new dots ${least} at ${at}`);
  }
  wrong += said.length;
  console.log(`${m.name.padEnd(10)} ${row.join(' ')}${said.length ? `\n   WRONG ${said.join('; ')}` : ''}`);
};
const main = async (): Promise<void> => {
  console.log(`a sixth of his height: ${MOST.toFixed(1)}`);
  for (const m of Object.values(MOVES)) if (!only.length || only.includes(m.name)) await tell(m);
  if (!only.length || only.includes('combo')) { // (the four as one, as they come when he taps on)
    const all: { n: string; i: number; s: Skeleton; q: Posed; hit: boolean }[] = [];
    COMBO.from.forEach((f, k) => { const m = MOVES[`tap${k + 1}`], to = (COMBO.from[k + 1] ?? f + m.frames) - f; for (let i = 0; i < to; i++) all.push({ n: m.name, i, ...posed(m, i / 30), hit: (STRIKES[m.name] ?? []).includes(i) }); });
    let most = 0, at = '';
    for (let i = 1; i < all.length; i++) if (!all[i].hit) for (const j of J) { const d = gap(all[i].s[j] as V3, all[i - 1].s[j] as V3); if (d > most) { most = d; at = `${all[i].n}:${all[i].i} ${j}`; } }
    if (most > MOST + 0.05) wrong++;
    console.log(`the four as one: ${all.length} pictures, the farthest step outside the strikes ${most.toFixed(1)} (${at})${most > MOST + 0.05 ? ' WRONG' : ''}`);
  }
  void solve;
  console.log(wrong ? `${wrong} WRONG` : 'HE FLOWS: no step, no corner, no picture twice');
};
void main();
