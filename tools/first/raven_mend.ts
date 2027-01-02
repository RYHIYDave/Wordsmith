// MENDING HER MOVES: looks for the smallest change of hands, shaft and elbows by which nothing goes through her, no joint goes too far in a picture and the head of the scythe is not turned over, and writes it to
// src/art/first/raven_mend.ts.   npx tsx tools/first/raven_mend.ts <group> [seconds]   (groups below; one after the other, for each begins where the last ended)
import { readFileSync, writeFileSync } from 'node:fs';
import { movesWith } from '../../src/art/first/raven_moves';
import { MEND } from '../../src/art/first/raven_mend';
import { capeAt, robeAt, robeOn } from '../../src/art/first/raven_hang';
import { solve } from '../../src/art/first/raven_bones';
import type { Bit, Pose, Sk } from '../../src/art/first/raven_bones';
import { at3, cross, dot, len, lerp3, mul, norm, sub } from '../../src/art/heroes6/queen_solid';
import type { V3 } from '../../src/art/heroes6/queen_solid';
import { pierced, rigid } from './raven_clip';
import { folded } from '../../src/art/first/raven';
type Mend = Record<string, Bit>;
const HANDS = ['ha', 'hr', 'hz'], ALL = [...HANDS, 'sa', 'se', 'sr'], ARMS = ['ele', 'ere', 'ls'], BODY = ['lean', 'twist', 'yaw', 'py', 'bend', 'arch'], WIDE: Record<string, number> = { ha: 9, hr: 3, hz: 3, sa: 9, se: 7, sr: 9, ele: 22, ere: 22, ls: 4, lx: 5, ly: 5, lz: 5, fold: 0.15, lean: 5, twist: 7, yaw: 7, py: 2, side: 4, bend: 5, arch: 5 };
/** [what may be another: its name, which numbers; what is looked at: move, from, to; where the head may not turn over: move, from, to] */
const GROUPS: Record<string, { may: [string, string[]][]; at: [string, number, number][]; still?: [string, number, number][]; hits?: [string, number][] }> = {
  one: { may: [['TIP', [...ALL, 'lx', 'ly', 'lz']], ['tap1 5', [...ALL, ...ARMS]], ['COIL1', [...ALL, ...ARMS]], ['tap1 9', HANDS], ['HIT1', [...HANDS, ...ARMS]], ['OVER1', [...ALL, ...ARMS, ...BODY]], ['tap1 15', [...ALL, ...ARMS, ...BODY]], ['LEFT', [...ALL, ...ARMS, ...BODY]], ['LEFT2', [...ALL, ...ARMS, ...BODY]]], at: [['tap1', 0, 30]], still: [['tap1', 0, 10]], hits: [['tap1', 10]] },
  home1: { may: [['tap1 36', ALL], ['BACK_C', [...ALL, ...ARMS, 'yaw', 'twist']], ['BACK_D', [...ALL, ...ARMS, 'yaw', 'twist']], ['UP_D', [...ALL, ...ARMS, 'lx', 'ly', 'lz']]], at: [['tap1', 30, 58], ['raise1', 0, 35]], still: [['tap1', 22, 58], ['raise1', 0, 35]] },
  home3: { may: [['UP_L', [...ALL, ...ARMS, 'fold', 'yaw', 'twist', 'lean']], ['OVER_L', [...ALL, 'lx', 'ly', 'lz', 'ele', 'ere', 'fold', 'yaw', 'twist', 'lean', 'side']]], at: [['tap3', 25, 53], ['raise3', 0, 35]], still: [['tap3', 25, 53], ['raise3', 0, 35]] },
  two: { may: [['tap2 4', [...ALL, ...ARMS]], ['COIL2', [...ALL, ...ARMS]], ['tap2 9', HANDS], ['HIT2', [...HANDS, ...ARMS]], ['OVER2', [...ALL, ...ARMS]], ['RIGHT', [...ALL, ...ARMS]], ['RIGHT2', [...ALL, ...ARMS]]], at: [['tap2', 0, 28]], still: [['tap2', 0, 10]], hits: [['tap2', 10]] },
  home2: { may: [['tap2 28', HANDS], ['BACK_A', [...ALL, ...ARMS]], ['BACK_B', [...ALL, ...ARMS]], ['UP_B', [...ALL, ...ARMS, 'lx', 'ly', 'lz', 'fold']]], at: [['tap2', 28, 57]], still: [['tap2', 22, 57]] },
  raise2: { may: [['raise2 8', ALL], ['raise2 19', ALL], ['raise2 27', ALL], ['raise2 33', ALL]], at: [['raise2', 0, 41]], still: [['raise2', 0, 41]] },
  three: { may: [['tap3 4', [...ALL, ...ARMS]], ['COIL3', [...ALL, ...ARMS]], ['tap3 10', HANDS], ['HIT3', [...HANDS, ...ARMS]], ['OVER3', [...ALL, ...ARMS, ...BODY]], ['tap3 16', [...ALL, ...ARMS, ...BODY]], ['ROUND3', [...ALL, ...ARMS, ...BODY]], ['ROUND4', [...ALL, ...ARMS]]], at: [['tap3', 0, 25]], still: [['tap3', 0, 11]], hits: [['tap3', 11]] },
  in: { may: [['in1 3', [...ALL, ...ARMS]], ['in1 6', [...ALL, ...ARMS]], ['in2 3', [...ALL, ...ARMS, 'lx', 'ly', 'lz']], ['in2 5', [...ALL, ...ARMS]], ['in3 5', [...ALL, ...ARMS]]], at: [['in1', 0, 9], ['in2', 0, 9], ['in3', 0, 10]], still: [['in1', 0, 9], ['in2', 0, 9], ['in3', 0, 10]] },
  burst: { may: [['DRAW', [...ALL, 'ere', 'lx', 'ly', 'lz', 'ele']], ['LEVEL', [...HANDS, 'ere', 'lx', 'ly', 'lz', 'ele']], ['hold 23', [...ALL, 'ere']]], at: [['hold', 0, 29]], still: [['hold', 0, 6], ['hold', 8, 29]] },
  harvest: { may: [['big_in 3', [...ALL, 'lx', 'ly', 'lz']], ['big_in 7', [...ALL, ...ARMS]], ['big_end 3', ALL], ['big_end 9', ALL]], at: [['big_in', 0, 13], ['big_end', 1, 27]], still: [['big_end', 3, 27]] },
  rest: { may: [['SWOOP', [...HANDS, 'ere', 'lx', 'ly', 'lz', 'ele']], ['roll 2', [...ALL, 'ere', 'lx', 'ly', 'lz']], ['roll 11', [...ALL, 'ere', 'lx', 'ly', 'lz']], ['struck_f 3', ['lx', 'ly', 'lz', 'ele']], ['struck_f 5', ['lx', 'ly', 'lz', 'ele']], ['struck_b 3', ['lx', 'ly', 'lz', 'ele', 'twist', 'lean']], ['struck_b 5', ['lx', 'ly', 'lz', 'ele']]], at: [['roll', 0, 13], ['struck_f', 0, 10], ['struck_b', 0, 10]] },
};
const [name, secs = '50'] = process.argv.slice(2), G = GROUPS[name];
/** how far the head turns about its own shaft from one picture to the next (the shaft brought over by the shortest way: 0) */
export const over = (p: Sk, q: Sk): number => { const a = p.s.way, b = q.s.way, ax = cross(a, b), s = len(ax), c = dot(a, b); let m = p.s.side; if (s > 1e-6) { const k = mul(ax, 1 / s), d = dot(k, m) * (1 - c), x = cross(k, m); m = [m[0] * c + x[0] * s + k[0] * d, m[1] * c + x[1] * s + k[1] * d, m[2] * c + x[2] * s + k[2] * d]; } return (Math.atan2(dot(q.s.side, cross(b, m)), dot(q.s.side, m)) * 180) / Math.PI; };
const J = (s: Sk): V3[] => [s.L.el, s.R.el, s.L.w, s.R.w];
const was = movesWith(MEND), tips = (G.hits ?? []).map(([m, h]) => [h - 2, h - 1, h, h + 1].map((i) => solve(was[m].pose(i / 30)).s.tip));
export function cost(mend: Mend, say = false): number {
  const M = movesWith(mend); let c = 0; const told: string[] = [];
  for (const [m, a, b] of G.at) { let last: Sk | null = null; for (let i = a; i <= b; i++) { const q = M[m].pose(i / M[m].fps), s = solve(q), d = rigid(s, robeOn(robeAt(s), q), !!M[m].thrown && i >= M[m].thrown![0] && i < M[m].thrown![1], 2); for (const [k, v] of Object.entries(d)) { const over = k === 'a hand off the shaft' ? v * 2 : v; if (over > 0.1) { c += (over - 0.1) ** 2 * 2 + 0.6; if (say && v > 0.5) told.push(`${m} ${i} ${k} ${v.toFixed(1)}`); } }
    { const cape = capeAt(s).lines; for (const S of folded(s) ? (['R'] as const) : (['L', 'R'] as const)) { const A = s[S], n = pierced(cape, lerp3(A.sh, A.el, 0.35), A.el) + pierced(cape, A.el, A.w) + pierced(cape, A.w, A.grip ? A.grip.at : at3(A.w, A.z, 8)); if (n) { c += 1.6 * n; if (say) told.push(`${m} ${i} arm ${S} through her cape`); } } }
    const hit = M[m].hit ?? (m.startsWith('in') ? M[m].frames : undefined); if (last && !(hit !== undefined && i > hit - 2 && i <= hit + 2)) { const A = J(last), B = J(s); A.forEach((p, k) => { const g = len(sub(B[k], p)); if (g > 13) { c += (g - 13) ** 2 * 1.5; if (say && g > 14) told.push(`${m} ${i} joint ${k} goes ${g.toFixed(1)}`); } }); { const n = Math.max(len(sub(s.neck, last.neck)), len(sub(s.hip, last.hip))), most = hit !== undefined && i > hit + 6 ? 2.6 : 14; if (n > most) c += (n - most) ** 2 * 1.2; } const tip = len(sub(s.s.tip, last.s.tip)); if (hit !== undefined && i > hit + 2 && tip > 34) c += (tip - 34) ** 2 * 0.1; if (hit === undefined && tip > 40) c += (tip - 40) ** 2 * 0.05; }
    last = s; } }
  for (const [m, a, b] of G.still ?? []) { let sum = 0, p = solve(M[m].pose(a / 30)); for (let i = a + 1; i <= b; i++) { const q = solve(M[m].pose(i / 30)); sum += over(p, q); p = q; } if (Math.abs(sum) > 33) c += (Math.abs(sum) - 33) ** 2 * 0.08; if (say) told.push(`${m} ${a} to ${b}: the head turns ${sum.toFixed(0)}`); }
  (G.hits ?? []).forEach(([m, h], n) => [h - 2, h - 1, h, h + 1].forEach((i, k) => { const g = len(sub(solve(M[m].pose(i / 30)).s.tip, tips[n][k])); c += (g / (k === 2 ? 3 : 7)) ** 2; if (say && k === 2) told.push(`${m}: its point lands ${g.toFixed(1)} from where it did`); }));
  if (say) console.log(told.join('\n'));
  return c;
}
const base: Mend = JSON.parse(JSON.stringify(MEND));
if (G) {
  // (what each number is now: read from the pose itself, by asking for it)
  const full = ((): Record<string, Pose> => { const o: Record<string, Pose> = {}; movesWith(new Proxy({}, { get: (_, k) => base[k as string] }) as Mend); return o; })(); void full;
  const now = new Map<string, number>(), first = (n: string, k: string): number | undefined => { const w = base[n]?.[k as keyof Bit]; return w; };
  // (an unmended number is asked of the source: `{k: v}` is laid over it, so what is looked for is told as how far it is from the one in the source)
  const src = readFileSync('src/art/first/raven_moves.ts', 'utf8'), find = (n: string, k: string): number | undefined => { const key = / \d+$/.test(n) ? null : n; let at = -1, end = -1; if (key) { at = src.indexOf(`P('${n}', {`); end = src.indexOf('}', at); } else { const [m, f] = n.split(' '); at = src.indexOf(`K('${m}', `); const line = src.indexOf('\n', at); at = src.indexOf(`{ f: ${f}, `, at); if (at > line) at = -1; end = src.indexOf('}', at); } if (at < 0) throw new Error(`no ${n}`); const own = src.slice(at, end), v = own.match(new RegExp(`\\b${k}: (-?[\\d.]+)`)); if (v) return Number(v[1]); const ref = own.match(/\.\.\.(\w+)/g)?.map((r) => r.slice(3)).reverse() ?? []; for (const r of ref) { if (r === 'TWO') { const w = src.slice(src.indexOf('const TWO: Bit = {')).match(new RegExp(`\\b${k}: (-?[\\d.]+)`)); if (w && src.slice(src.indexOf('const TWO: Bit = {'), src.indexOf('}', src.indexOf('const TWO: Bit = {'))).includes(`${k}:`)) return Number(w[1]); continue; } if (r === 'REST' || r === 'RUN' || r.startsWith('END')) continue; const w = base[r]?.[k as keyof Bit] ?? find(r, k); if (w !== undefined) return w; } return undefined; };
  const vars = G.may.flatMap(([n, ks]) => ks.map((k) => [n, k] as const)).filter(([n, k]) => { const v = first(n, k) ?? find(n, k); if (v === undefined) return false; now.set(`${n}|${k}`, v); return true; });
  const start = vars.map(([n, k]) => now.get(`${n}|${k}`)!), made = (x: readonly number[]): Mend => { const o: Mend = JSON.parse(JSON.stringify(base)); vars.forEach(([n, k], i) => { if (Math.abs(x[i] - start[i]) > 1e-6) (o[n] ??= {} as Bit as never), ((o[n] as Record<string, number>)[k] = Math.round(x[i] * 10) / 10); }); return o; };
  const worth = (x: readonly number[]): number => cost(made(x)) + x.reduce((a, v, i) => a + ((v - start[i]) / WIDE[vars[i][1]]) ** 2 * 0.12, 0);
  let seed = Number(process.env.SEED ?? 1); const rnd = (): number => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648), gauss = (): number => (rnd() + rnd() + rnd() - 1.5) * 1.4;
  let x = [...start], w = worth(x), step = 0.6, n = 0, won = 0; const t0 = Date.now(), w0 = w; console.log(`${name}: ${vars.length} numbers, ${w.toFixed(1)}`);
  while (Date.now() - t0 < Number(secs) * 1000) { const many = 1 + Math.floor(rnd() * 5), y = [...x]; for (let k = 0; k < many; k++) { const i = Math.floor(rnd() * vars.length); y[i] += gauss() * WIDE[vars[i][1]] * step; if (vars[i][1] === 'hr') y[i] = Math.max(8, Math.min(40, y[i])); if (vars[i][1] === 'ls') y[i] = Math.max(44, Math.min(56, y[i])); } const v = worth(y); n++; if (v < w) { x = y; w = v; won++; step = Math.min(1.2, step * 1.25); } else step = Math.max(0.05, step * 0.985); }
  const got = made(x); console.log(`${n} tried, ${won} better: ${w0.toFixed(1)} to ${w.toFixed(1)}`); cost(got, true);
  writeFileSync(process.env.OUT ?? '/dev/null', JSON.stringify({ w, got }));
  if (!process.env.OUT) writeFileSync('src/art/first/raven_mend.ts', `// WHAT WAS MENDED IN HER MOVES so that nothing goes through her: found and written by tools/first/raven_mend.ts; read by raven_moves.ts \`movesWith\`. A pose or a key (\`<move> <picture>\`) by its name: what of it is another.\nimport type { Bit } from './raven_bones';\nexport const MEND: Readonly<Record<string, Bit>> = {\n${Object.entries(got).map(([k, v]) => `  '${k}': { ${Object.entries(v).map(([a, b]) => `${a}: ${b}`).join(', ')} },`).join('\n')}\n};\n`);
}
