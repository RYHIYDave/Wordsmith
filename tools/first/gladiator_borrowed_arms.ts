// HIS ELBOWS AND HIS SHIELD WITH BOTH HANDS ON A SHAFT: where each elbow goes round the line from shoulder to fist, and which way the shield on the left forearm turns, so that nothing goes through anything and nothing jumps:
// every picture tries every place, and the cheapest way through all of them is taken. Writes src/art/first/gladiator_borrowed_arms.ts.   npx tsx tools/first/gladiator_borrowed_arms.ts [list ...]
import fs from 'node:fs';
import { ARMS, NUDGE } from '../../src/art/first/gladiator_borrowed_arms';
import { HITS, TRIDENT_MOVES, T_KEYS, nudged, tridentChain } from '../../src/art/first/gladiator_borrowed';
import { C_KEYS, N_KEYS, flailBones } from '../../src/art/first/gladiator_borrowed_flail';
import { GF_BODY as B, gfPosed } from '../../src/art/first/gladiator_bones';
import { poseAt } from '../../src/art/first/gladiator_keys';
import { add, dot, len, lerp3, mul, norm, sub } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { through } from './gladiator_borrowed_check';
import { joints } from './gladiator_clip';
import { over, seen, sum as tooMuch } from './gladiator_borrowed_shoulder';
const rounds = Number(process.argv.find((a) => /^\d+$/.test(a)) ?? 0), names = process.argv.slice(2).filter((a) => !/^\d+$/.test(a)), lists = names.length ? names : ['trident_stand', 'trident_chain'], OUT = 'src/art/first/gladiator_borrowed_arms.ts';
void gfPosed; void B;
/** The cheapest way from the first picture to the last through `cost[i][s]`, `step(i, a, b)` more for going from state a to b. */
function way(cost: number[][], step: (i: number, a: number, b: number) => number, round: boolean): number[] {
  const n = cost.length, S = cost[0].length; let best: number[] | null = null, least = 1e18;
  for (const first of round ? [cost[0].indexOf(Math.min(...cost[0]))] : [-1]) {
    let c = cost[0].map((v, s) => (first < 0 || s === first ? v : 1e9)); const from: number[][] = [];
    for (let i = 1; i < n; i++) { const d = Array(S).fill(1e18) as number[], f = Array(S).fill(0) as number[]; for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) { const v = c[a] + step(i, a, b); if (v < d[b]) { d[b] = v; f[b] = a; } } c = d.map((v, s) => v + cost[i][s]); from.push(f); }
    const end = round ? c.map((v, s) => v + step(0, s, first)) : c, k = end.indexOf(Math.min(...end)); if (end[k] < least) { least = end[k]; const out = [k]; for (let i = n - 2; i >= 0; i--) out.unshift(from[i][out[0]]); best = out; }
  }
  return best as number[];
}
const G = 15, S = 360 / G, smooth = (v: number[], round: boolean, hits: readonly number[]): number[] => { let a = v; for (let r = 0; r < 3; r++) a = a.map((x, i) => { const p = a[round ? (i + a.length - 1) % a.length : Math.max(0, i - 1)], q = a[round ? (i + 1) % a.length : Math.min(a.length - 1, i + 1)]; return hits.some((h) => i === h || i === h - 1) ? x : 0.25 * p + 0.5 * x + 0.25 * q; }); return a; };
const unwrap = (v: number[]): number[] => v.reduce<number[]>((o, x, i) => { o.push(i ? x + 360 * Math.round((o[i - 1] - x) / 360) : x); return o; }, []), sum = (m: Map<string, number>): number => [...m.values()].reduce((a, b) => a + b + 0.6, 0);
const KEYED: Record<string, readonly [typeof T_KEYS, typeof tridentChain]> = { trident_chain: [T_KEYS, tridentChain] };
const solve_ = (name: string): void => {
  const m = KEYED[name] ? KEYED[name][1](nudged(name, KEYED[name][0])) : TRIDENT_MOVES[name], n = m.loop ? m.n : m.n + 1, hits = m.order ?? [], A = { re: Array(n).fill(0) as number[], le: Array(n).fill(0) as number[], face: Array(n).fill(0) as number[] };
  ARMS[name] = A;
  const near = (i: number): number => (hits.some((h) => i >= h - 1 && i <= h + 1) ? 0.12 : 1), turn = (a: number, b: number): number => { const d = Math.abs(a - b) % S; return Math.min(d, S - d) * G; };
  const t0 = Date.now(), every = m.loop ? 4 : 1, I = Array.from({ length: Math.ceil(n / every) }, (_, i) => i * every);
  // (the shaft, the hands and his body stand; first the right elbow)
  const cR = I.map((i) => Array.from({ length: S }, (_, s) => { A.re[i] = s * G; const p = poseAt(m, i), up = norm(sub(p.s.elbowR, p.s.shoulderR)), b = joints(p, 'R')[1]; return 4 * [...through({ ...p, shield: null })].filter(([k]) => /right (upper arm|forearm)/.test(k)).reduce((a, [, d]) => a + d + 0.6, 0) + Math.max(0, b - 55) * 0.4 + 2.5 * Math.max(0, up[2] + 0.2); }));
  const home = m.loop ? null : ARMS[name.replace('chain', 'stand')]; if (home) for (const j of [0, cR.length - 1]) cR[j] = cR[j].map((_, s) => turn(s, home.re[0] / G));
  const fine = (v: number[]): number[] => Array.from({ length: n }, (_, i) => { const j = Math.floor(i / every), u = i / every - j, a = v[j], b = v[(j + 1) % v.length] ?? a; return j + 1 >= v.length ? a + (m.loop ? 360 * Math.round((a - b) / 360) + b - a : 0) * u : a + (b - a) * u; });
  A.re = fine(smooth(unwrap(way(cR, (i, a, b) => near(I[i]) * (turn(a, b) / 12) ** 2, !!m.loop).map((s) => s * G)), !!m.loop, hits));
  // (then the left one, and the shield's face: out along or against the square of arm and shaft; where he stands, the one that leaves both his hands on the shaft to be seen)
  const N: V3[][] = [], cL = I.map((i, j) => { N[j] = []; return Array.from({ length: S * 2 }, (_, s) => { A.le[i] = (s % S) * G; A.face[i] = s < S ? 1 : -1; const p = poseAt(m, i), up = norm(sub(p.s.elbowL, p.s.shoulderL)), b = joints(p, 'L')[1], c = (p.shield as NonNullable<typeof p.shield>), o = norm(sub(c.c, lerp3(p.s.ribs, p.s.neck, 0.3))); N[j][s] = c.n; return 4 * [...through(p)].filter(([k]) => /left (upper arm|forearm)|shield/.test(k)).reduce((a, [, d]) => a + d + 0.6, 0) + Math.max(0, b - 55) * 0.4 + 2.5 * Math.max(0, up[2] + 0.2) + 6 * Math.max(0, 0.25 - dot(c.n, o)) + 1.5 * Math.max(0, -c.n[2] - 0.3) + 1.2 * Math.max(0, c.n[2] - 0.7) + (/stand$/.test(name) && s < S ? 20 : 0); }); });
  if (home) for (const j of [0, cL.length - 1]) cL[j] = cL[j].map((_, s) => turn(s % S, home.le[0] / G) + ((s < S ? 1 : -1) === home.face[0] ? 0 : 500));
  const w = way(cL, (i, a, b) => near(I[i]) * ((turn(a % S, b % S) / 12) ** 2 + (Math.acos(Math.max(-1, Math.min(1, dot(N[(i + I.length - 1) % I.length][a], N[i][b])))) * 57.3 / 14) ** 2), !!m.loop);
  A.le = fine(smooth(unwrap(w.map((s) => (s % S) * G)), !!m.loop, hits)); A.face = Array.from({ length: n }, (_, i) => (w[Math.min(w.length - 1, Math.round(i / every))] < S ? 1 : -1));
  // (and exactly so in the first and the last picture)
  if (home) for (const e of ['re', 'le'] as const) for (let i = 0; i < 4; i++) for (const j of [i, n - 1 - i]) { const v = A[e][j], h = home[e][0]; A[e][j] = v + (h + 360 * Math.round((v - h) / 360) - v) * (1 - i / 4); }
  const rest = Array.from({ length: n }, (_, i) => sum(through(poseAt(m, i)))); console.log(`${name}: ${((Date.now() - t0) / 1000).toFixed(1)} s, still over in ${rest.filter((v) => v > 0).length} of ${n}`);
  for (const k of ['re', 'le'] as const) A[k] = A[k].map((v) => Math.round(v * 10) / 10);
};
/** THE KEYS THEMSELVES, a little aside where it does not go otherwise: where the right hand is, how far on the left one; as little as does it. */
const WHAT = ['faceUp', 'rhx', 'rhy', 'rhz', 'gap', 'twist', 'bend', 'side'] as const, DEAR: Record<string, number> = { faceUp: 0.01, rhx: 0.1, rhy: 0.06, rhz: 0.1, gap: 0.03, twist: 0.012, bend: 0.03, side: 0.03 }, BY: Record<string, number> = { faceUp: 3, rhx: 1, rhy: 1, rhz: 1, gap: 2, twist: 3, bend: 2, side: 2 };
const nudge = (name: string): void => {
  const [keys, make] = KEYED[name], N = (NUDGE[name] ??= keys.map(() => ({})));
  for (let j = 1; j < keys.length - 1; j++) {
    if (HITS.some((h) => keys[j].f === h)) continue; // (the blow itself stays as it is)
    const a = Math.ceil(keys[j - 1].f) + 1, b = Math.floor(keys[j + 1].f) - 1, has = (): number => { const m = make(nudged(name, keys)); let c = 0; for (let i = a; i <= b; i++) c += sum(through(poseAt(m, i))); for (const i of new Set([keys[j].f, (a + keys[j].f) / 2, (b + keys[j].f) / 2].map(Math.round))) c += 0.3 * over(seen(poseAt(m, i))).reduce((o, v) => o + tooMuch(v), 0); return 4 * c + WHAT.reduce((o, n) => o + DEAR[n] * (N[j][n] ?? 0) ** 2, 0); };
    let now = has(); if (now < 0.5) continue;
    for (let turn = 0; turn < 3; turn++) { const was = now; for (const n of WHAT) for (const g of [1, -1]) for (;;) { const o = N[j][n] ?? 0; N[j][n] = o + g * BY[n]; const c = has(); if (c < now - 0.02) now = c; else { N[j][n] = o; break; } } if (was - now < 0.3) break; }
    for (const n of WHAT) if (!N[j][n]) delete N[j][n];
  }
};
/** With chain and net the elbows are said by the keys; what is put aside is the left arm and the way the shield looks (bones alone: what bends finds its own way round him). */
const BENDS = { chain_chain: C_KEYS, net_chain: N_KEYS } as const, LEFT = { lhx: [1, 0.08], lhy: [1, 0.08], lhz: [1, 0.08], le: [8, 0.0012], sAz: [6, 0.002], sEl: [5, 0.003] } as Record<string, readonly [number, number]>;
const aside = (name: keyof typeof BENDS): void => {
  const keys = BENDS[name], N = (NUDGE[name] ??= keys.map(() => ({})));
  for (let j = 1; j < keys.length - 1; j++) {
    const a = Math.ceil(keys[j - 1].f) + 1, b = Math.floor(keys[j + 1].f), has = (): number => { const m = flailBones(name, keys); let c = 0; for (let i = a; i <= b; i++) { const p = poseAt(m, i); c += sum(through(name === 'net_chain' ? p : { ...p, swords: [] })); } return 4 * c + Object.entries(LEFT).reduce((o, [n, [, dear]]) => o + dear * (N[j][n] ?? 0) ** 2, 0); };
    let now = has(); if (now < 0.5) continue;
    for (let turn = 0; turn < 3; turn++) { const was = now; for (const [n, [by]] of Object.entries(LEFT)) for (const g of [1, -1]) for (;;) { const o = N[j][n] ?? 0; N[j][n] = o + g * by; const c = has(); if (c < now - 0.02) now = c; else { N[j][n] = o; break; } } if (was - now < 0.3) break; }
    for (const n of Object.keys(LEFT)) if (!N[j][n]) delete N[j][n];
  }
  console.log(`${name}: put aside`);
};
for (const name of lists) { if (name in BENDS) { aside(name as never); continue; } solve_(name); for (let r = 0; r < rounds && KEYED[name]; r++) { nudge(name); solve_(name); } }
void add; void len; void mul;
fs.writeFileSync(OUT, `// Written by tools/first/gladiator_borrowed_arms.ts: picture by picture, where his elbows go (degrees round the line from shoulder to fist) and to which side of arm and shaft his shield looks.\nexport const ARMS: Record<string, { re: number[]; le: number[]; face: number[] }> = {\n${Object.entries(ARMS).map(([k, a]) => `  ${k}: { re: [${a.re.join(', ')}], le: [${a.le.join(', ')}], face: [${a.face.join(', ')}] },`).join('\n')}\n};\n/** ... and each key's small corrections. */
export const NUDGE: Record<string, Record<string, number>[]> = {\n${Object.entries(NUDGE).map(([k, a]) => `  ${k}: ${JSON.stringify(a).replace(/"/g, '')},`).join('\n')}\n};\n`);
