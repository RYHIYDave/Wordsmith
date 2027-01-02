// NO CLIPPING: every picture of every move measured in the bones, all eight sides at once (what goes through her here goes through her from everywhere). npx tsx tools/first/raven_clip.ts [move ...]
//   Of each picture: how deep shaft and blade go into trunk, neck, head, crown and robe, how deep an arm goes into trunk, head or crown (dots; nothing may be over 0.5), where shaft or blade goes through her cape, whether both
//   hands are on the shaft (`miss`), how far a shoulder is from its place on her, what is under the floor.
import { crestAt } from '../../src/art/first/raven';
import { MOVES, boneAt, shotOf } from '../../src/art/first/raven_moves';
import type { Sk } from '../../src/art/first/raven_bones';
import { add, at3, cross, dot, even, len, lerp3, mul, norm, sub } from '../../src/art/heroes6/queen_solid';
import type { V3 } from '../../src/art/heroes6/queen_solid';
type Ball = readonly [V3, number];
/** her body as it is painted (raven.ts trunk, head): rings with a front, a back and a breadth */
const rows = (s: Sk): [V3, V3, V3, number, number, number][] => { const [f, l, u] = s.trunk, hf = s.hips[0], hl = s.hips[1]; return [[at3(s.hip, s.hips[2], -2), hf, hl, 6.2, 6.8, 7.2], [at3(s.hip, s.hips[2], 3), hf, hl, 5.6, 6.0, 6.9], [s.waist, norm(add(f, hf)), norm(add(l, hl)), 4.4, 4.4, 5.0], [lerp3(s.waist, s.chest, 0.55), f, l, 5.0, 4.8, 5.8], [s.chest, f, l, 5.6, 5.2, 7.0], [at3(s.chest, u, 4), f, l, 4.6, 4.8, 7.4], [at3(s.neck, u, -1), f, l, 2.8, 3.2, 4.2]]; };
export const inTrunk = (s: Sk, p: V3, r: number): number => { let d = -99; const R = rows(s); for (let i = 0; i < R.length - 1; i++) for (let k = 0; k <= 3; k++) { const t = k / 3, a = R[i], b = R[i + 1], c = lerp3(a[0], b[0], t), ax = norm(sub(b[0], a[0])), q = sub(p, c), h = dot(q, ax); if (Math.abs(h) > 2) continue; const x = dot(q, a[1]), y = dot(q, a[2]), fr = a[3] * (1 - t) + b[3] * t, bk = a[4] * (1 - t) + b[4] * t, w = a[5] * (1 - t) + b[5] * t, e = Math.hypot(x / (x > 0 ? fr : bk), y / w), l = Math.hypot(x, y); d = Math.max(d, (e < 1e-6 ? w : l / e - l) + r); } return d; };
export const headOf = (s: Sk): Ball[] => { const [f, , u] = s.face, H = (a: number, b: number): V3 => at3(at3(s.head, f, a * 1.12), u, b * 1.12); return [[H(-1, 5), 7.5], [H(4, 7), 5], [H(9, 4), 2.4], [H(11, 0), 1.2], [H(0, 0), 5.5], [H(0.5, -4), 4.2], [lerp3(s.neck, s.head, 0.3), 2.3]]; };
export const crownOf = (s: Sk): Ball[] => crestAt(s).flatMap((l) => even(l, 24).map((p, i): Ball => [p, 1.5 - i * 0.05]));
export const inBalls = (b: readonly Ball[], p: V3, r: number): number => Math.max(...b.map(([c, q]) => q + r - len(sub(p, c))));
export const inRobe = (g: V3[][], p: V3, r: number): number => { const H = g[0].length; let d = -99; for (let k = 1; k < H; k++) { const ring = g.map((l) => l[k]), c = mul(ring.reduce((a, q) => add(a, q), [0, 0, 0] as V3), 1 / ring.length), n = norm(cross(sub(ring[0], c), sub(ring[4], c))), h = Math.abs(dot(sub(p, c), n)); if (h > 2.6) continue; const q = sub(p, c), best = ring.map((e) => { const o = sub(e, c); return [dot(norm(o), norm(q)), len(o)] as const; }).sort((a, b) => b[0] - a[0])[0]; d = Math.max(d, best[1] - len(q) + r); } return d; };
/** where a line goes through her cape: as many times as it does */
export const pierced = (cape: V3[][], a: V3, b: V3): number => { let n = 0; const hit = (p: V3, q: V3, r: V3): boolean => { const d = sub(b, a), e1 = sub(q, p), e2 = sub(r, p), h = cross(d, e2), k = dot(e1, h); if (Math.abs(k) < 1e-6) return false; const s = sub(a, p), u = dot(s, h) / k; if (u < 0 || u > 1) return false; const w = cross(s, e1), v = dot(d, w) / k; if (v < 0 || u + v > 1) return false; const t = dot(e2, w) / k; return t >= 0 && t <= 1; }; for (let c = 0; c < cape.length - 1; c++) { if (c === 5) continue; for (let k = 0; k < cape[c].length - 1; k++) if (hit(cape[c][k], cape[c + 1][k], cape[c + 1][k + 1]) || hit(cape[c][k], cape[c + 1][k + 1], cape[c][k + 1])) n++; } return n; };
export interface Found { what: string; deep: number; at: number }
export function clip(m: string, i: number): { deep: Record<string, number>; cape: string } {
  const s = boneAt(m, i), { around } = shotOf(m, i), deep: Record<string, number> = {}, put = (k: string, d: number): void => { if (d > (deep[k] ?? -99)) deep[k] = d; }, head = headOf(s), crown = crownOf(s), M = MOVES[m], bare = !!M.thrown && i >= M.thrown[0] && i < M.thrown[1]; let cape = '';
  if (!bare) {
    const shaft = Array.from({ length: 51 }, (_, k): Ball => [lerp3(s.s.butt, s.s.joint, k / 50), 1.2]), blade = even(s.s.blade, 30).map((p, k): Ball => [p, k > 24 ? 0.5 : 0.8]);
    for (const [n, l] of [['shaft', shaft], ['blade', blade]] as const) for (const [p, r] of l) { put(`${n} in trunk`, inTrunk(s, p, r)); put(`${n} in head`, inBalls(head, p, r)); put(`${n} in crown`, inBalls(crown, p, r)); put(`${n} in robe`, inRobe(around.hang.gown, p, r)); put('under the floor', -p[2]); }
    const c = around.hang.cape; if (c) { const a = pierced(c, s.s.butt, s.s.joint), b = blade.slice(1).reduce((x, [p], k) => x + pierced(c, blade[k][0], p), 0); if (a) cape += ` shaft ${a}`; if (b) cape += ` blade ${b}`; }
  }
  for (const S of ['L', 'R'] as const) { const A = s[S], l: Ball[] = [...Array.from({ length: 8 }, (_, k): Ball => [lerp3(A.sh, A.el, 0.45 + (0.55 * k) / 7), 2.0]), ...Array.from({ length: 10 }, (_, k): Ball => [lerp3(A.el, A.w, k / 9), 1.8]), [A.grip ? A.grip.at : at3(A.w, A.z, 5), 2]]; for (const [p, r] of l) { put(`arm ${S} in trunk`, inTrunk(s, p, r)); put(`arm ${S} in head`, inBalls(head, p, r)); put(`arm ${S} in crown`, inBalls(crown, p, r)); } const sh0 = at3(at3(at3(s.neck, s.trunk[1], (S === 'L' ? 1 : -1) * 9.6), s.trunk[2], -3.8), s.trunk[0], 1.4); put('shoulder out of place', len(sub(A.sh, sh0)) - 2.6); }
  { const c = around.hang.cape; if (c) for (const S of ['L', 'R'] as const) { const A = s[S], n = pierced(c, lerp3(A.sh, A.el, 0.35), A.el) + pierced(c, A.el, A.w) + pierced(c, A.w, A.grip ? A.grip.at : at3(A.w, A.z, 8)); if (n) cape += ` arm${S} ${n}`; } }
  put('a hand off the shaft', bare ? 0 : s.miss);
  return { deep, cape };
}
if (process.argv[1].endsWith('raven_clip.ts')) {
  const only = process.argv.slice(2); let bad = 0;
  for (const [m, M] of Object.entries(MOVES)) {
    if (only.length && !only.includes(m)) continue;
    const worst: Record<string, { d: number; at: number; n: number }> = {}, capes: string[] = [];
    for (let i = 0; i < M.frames; i++) { const { deep, cape } = clip(m, i); for (const [k, d] of Object.entries(deep)) if (d > 0.5) { const w = (worst[k] ??= { d: 0, at: 0, n: 0 }); w.n++; if (d > w.d) { w.d = d; w.at = i; } } if (cape) capes.push(`${i}${cape}`); }
    const told = Object.entries(worst).sort((a, b) => b[1].d - a[1].d).map(([k, w]) => `${k} ${w.d.toFixed(1)} at ${w.at} (${w.n})`); if (told.length || capes.length) bad++;
    console.log(`${m.padEnd(11)} ${told.length ? told.join('; ') : 'clear'}${capes.length ? ` | through her cape: ${capes.join(', ')}` : ''}`);
  }
  console.log(bad ? `${bad} moves to mend` : 'nothing goes through her anywhere');
}
