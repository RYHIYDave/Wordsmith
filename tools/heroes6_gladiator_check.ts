// THE GLADIATOR'S MOVES, checked on his bones, picture by picture: the blade or the shield through his head, trunk, legs or the floor; a foot under the floor, or
// sliding while it stands (in a run: against the pace of the floor); a joint that jumps.   npx tsx tools/heroes6_gladiator_check.ts [move ...]
import { G_BUILD, SHIELD_R } from '../src/art/heroes6/gladiator';
import type { GPosed } from '../src/art/heroes6/gladiator';
import { MOVES as SHIELD, poseAt as poseOf } from '../src/art/heroes6/gladiator_moves';
import type { GMove } from '../src/art/heroes6/gladiator_moves';
import { ONE, SHIELD as FWD, TWO } from '../src/art/heroes6/gladiator_ways';
import { add, cross, dot, len, mul, norm, sub, trunkOf } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
// (his other two ways by `one:tap1`, `two:hold`; `ways`: all of both)
const WAYS: Record<string, GMove> = Object.fromEntries([...Object.entries(ONE).map(([k, m]) => [`one:${k}`, m]), ...Object.entries(TWO).map(([k, m]) => [`two:${k}`, m]), ...Object.entries(FWD).map(([k, m]) => [`shield:${k}`, m])]), MOVES: Record<string, GMove> = { ...SHIELD, ...WAYS };
const poseAt = (m: GMove, f: number): GPosed => { const w = Object.keys(WAYS).find((k) => WAYS[k] === m); return poseOf(m, f, w && !w.startsWith('shield') ? { arms: w.startsWith('one') ? 'one' : 'two' } : {}); };
const near = (a: V3, b: V3, c: V3, d: V3): number => { let best = 1e9; for (let i = 0; i <= 16; i++) { const p = add(a, mul(sub(b, a), i / 16)), v = sub(d, c), t = Math.max(0, Math.min(1, dot(sub(p, c), v) / Math.max(1e-6, dot(v, v)))); best = Math.min(best, len(sub(p, add(c, mul(v, t))))); } return best; };
const names = process.argv[2] === 'ways' ? Object.keys(WAYS).filter((k) => !k.startsWith('one')) : process.argv.length > 2 ? process.argv.slice(2) : Object.keys(SHIELD), RUNS = ['run', 'run_bare', 'town_walk', 'two:run', 'two:town_walk', 'shield:run', 'shield:run_bare', 'shield:town_walk'];
let faults = 0, pics = 0;
for (const n of names) {
  const m = MOVES[n], say: Record<string, string[]> = {}, bad = (k: string, f: number, v: number): void => { faults++; (say[k] ??= []).push(`${f}:${v.toFixed(1)}`); };
  let was: GPosed | null = null, fast = 0;
  for (let f = 0; f <= m.n; f++) {
    pics++;
    const p = poseAt(m, f), s = p.s, town = p.q.stow > 0.5, limbs = [['thighL', s.hipL, s.kneeL, 3.0], ['thighR', s.hipR, s.kneeR, 3.0], ['shinL', s.kneeL, s.ankleL, 2.6], ['shinR', s.kneeR, s.ankleR, 2.6]] as const;
    const deep = (q: V3): number => Math.min(...trunkOf(G_BUILD, s).map((o) => { const d = sub(q, o.c); return Math.hypot(dot(d, o.r[0]) / o.h[0], dot(d, o.r[1]) / o.h[1], dot(d, o.r[2]) / o.h[2]); }));
    if (p.q.laidSword < 0.5) for (const w of p.blades) {
      const a = add(w.hilt, mul(w.way, 3)), b = add(w.hilt, mul(w.way, w.long + 3));
      if (near(a, b, s.head, s.head) < 6.4) bad('blade head', f, near(a, b, s.head, s.head));
      for (const [k, c, d, r] of limbs) if (near(a, b, c, d) < r) bad(`blade ${k}`, f, near(a, b, c, d));
      let t = 9; for (let i = 0; i <= 20; i++) t = Math.min(t, deep(add(a, mul(sub(b, a), i / 20))));
      if (t < 1) bad('blade trunk', f, t);
      if (Math.min(a[2], b[2]) < -0.4) bad('blade floor', f, Math.min(a[2], b[2]));
      if (p.shield && p.q.laidShield < 0.5) { const da = dot(sub(a, p.shield.c), p.shield.n), db = dot(sub(b, p.shield.c), p.shield.n); if (da * db < 0) { const x = add(a, mul(sub(b, a), da / (da - db))); if (len(sub(x, p.shield.c)) < SHIELD_R) bad('blade shield', f, len(sub(x, p.shield.c))); } }
    }
    if (p.shield && !town && p.q.laidShield < 0.5) {
      const { c, n: nn } = p.shield, x = norm(cross(nn, [0.2, 0.3, 0.9])), y = cross(nn, x);
      let lowest = 9, head = 99, body = 9; const leg: Record<string, number> = {};
      for (let i = 0; i < 24; i++) for (const r of [SHIELD_R, SHIELD_R * 0.6, 1]) {
        const q = add(c, add(mul(x, Math.cos(i * 0.2618) * r), mul(y, Math.sin(i * 0.2618) * r)));
        lowest = Math.min(lowest, q[2]); head = Math.min(head, len(sub(q, s.head))); body = Math.min(body, deep(q));
        for (const [k, a, b, rr] of limbs) { const d = near(a, b, q, q) - rr; if (d < 0) leg[k] = Math.min(leg[k] ?? 0, d); }
      }
      if (lowest < -0.4) bad('shield floor', f, lowest);
      if (head < 6.2) bad('shield head', f, head);
      if (body < 0.95) bad('shield trunk', f, body);
      for (const k of Object.keys(leg)) bad(`shield ${k}`, f, leg[k]);
    }
    for (const [k, h, t] of [['L', s.heelL, s.toeL], ['R', s.heelR, s.toeR]] as const) if (Math.min(h[2], t[2]) < -0.7) bad(`foot ${k} under`, f, Math.min(h[2], t[2]));
    if (was && !(n === 'roll' && f > 1 && f < 11)) {
      const run = RUNS.includes(n) ? 6.01 : 0;
      for (const [k, t0, t1, h0, h1] of [['L', was.s.toeL, s.toeL, was.s.heelL, s.heelL], ['R', was.s.toeR, s.toeR, was.s.heelR, s.heelR]] as const) if (t0[2] < 0.5 && t1[2] < 0.5) {
        const d = Math.min(Math.hypot(t1[0] - t0[0] + run, t1[1] - t0[1]), h0[2] < 0.5 && h1[2] < 0.5 ? Math.hypot(h1[0] - h0[0] + run, h1[1] - h0[1]) : 99);
        if (d > 1.9) bad(`foot ${k} slides`, f, d);
      }
      // (a joint jumps: an elbow or a knee that goes much further than the hand or the foot it serves)
      for (const [k, a, b, c, d, e, g] of [['elbowL', was.s.elbowL, s.elbowL, was.s.handL, s.handL, was.s.shoulderL, s.shoulderL], ['elbowR', was.s.elbowR, s.elbowR, was.s.handR, s.handR, was.s.shoulderR, s.shoulderR], ['kneeL', was.s.kneeL, s.kneeL, was.s.ankleL, s.ankleL, was.s.hipL, s.hipL], ['kneeR', was.s.kneeR, s.kneeR, was.s.ankleR, s.ankleR, was.s.hipR, s.hipR]] as const) {
        const j = len(sub(b, a)) - Math.max(len(sub(d, c)), len(sub(g, e))); if (j > 5) bad(`${k} jumps`, f, j);
      }
    }
    void fast; was = p;
  }
  console.log(`${n} (${m.n}):`, Object.entries(say).map(([k, v]) => `${k} ${v.join(' ')}`).join(' | ') || 'clean');
}
console.log(`GLADIATOR CHECK: ${names.length} moves, ${pics} pictures, ${faults} faults`);
