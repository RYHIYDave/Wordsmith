// THE CANNONEER'S ELBOWS, EACH ONE'S WAY THROUGH A WHOLE MOVE FOUND AT ONCE.   npx tsx tools/first/cannoneer_elbows.ts [move ...]      writes src/art/first/cannoneer_elbows.ts
// Shoulder and hand say of an elbow only on what ring it hangs. Looked for picture by picture it jumps from one clear place to the next; drawn smooth afterwards it goes through his belly. So every place on the ring is weighed
// in every picture, with the painted skins themselves and by the limits of tools/first/cannoneer_arms.ts (a little inside them), and then the cheapest way through all the pictures is taken (Viterbi's): clear of him, near to where the
// pose has it, and no farther from one picture to the next than the arm itself is carried.
// Run it again whenever a pose in cannoneer_moves.ts is changed. (a move not in the table finds its elbows as before)
import fs from 'node:fs';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { CF_GUN, cfIron, elbowOn } from '../../src/art/first/cannoneer_bones';
import type { CfMove, CfPosed } from '../../src/art/first/cannoneer_bones';
import { buildCf } from '../../src/art/first/cannoneer';
import { CF_BLOWS, SUDDEN, gunIn, posed } from '../../src/art/first/cannoneer_moves';
import { CF_REST } from '../../src/art/first/cannoneer_stands';
import { CF_EASED, CF_ELBOWS } from '../../src/art/first/cannoneer_elbows';
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { CF_SPIN } from '../../src/art/first/cannoneer_dummy';
import { stage } from '../../src/art/skin';
import { turnedStage } from '../../src/art/warrior_up';
import { ACROSS, BEHIND, SINK, piece, wrong } from './cannoneer_arms';
import type { Tri } from './cannoneer_arms';
const FILE = new URL('../../src/art/first/cannoneer_elbows.ts', import.meta.url).pathname, STEP = 5, N = 360 / STEP, DEG = 180 / Math.PI;
const old: Record<string, readonly (readonly V3[])[]> = JSON.parse(JSON.stringify(CF_ELBOWS));
const eased: Record<string, readonly (readonly number[])[]> = { ...CF_EASED };
interface Ring { sh: V3; ha: V3; el: V3[]; out: V3[]; cost: number[] }
/** A skin made ready to be asked quickly: each piece's corners, its middle, how far that is from its corners, its way out times twice its size. */
type Skin = [string, { t: Tri; c: V3; r: number; n: V3 }[], V3, V3];
/** (as `inside` of the check, the far pieces weighed as points: the same to a tenth of a dot, and ten times as quick) */
function quick(p: V3, T: Skin[1]): number {
  let w = 0, d2 = 64; const near: Tri[] = [];
  for (const { t, c, r, n } of T) { const x = c[0] - p[0], y = c[1] - p[1], z = c[2] - p[2], q = x * x + y * y + z * z; if (q > 9 * r * r && q > (8 + r) * (8 + r)) w += (n[0] * x + n[1] * y + n[2] * z) / (q * Math.sqrt(q)); else near.push(t); }
  if (!near.length) return Math.abs(w) > 2 * Math.PI ? 8 : -8;
  for (const [a, b, c] of near) { const g = piece(p, a, b, c); w += g[0]; if (g[1] < d2) d2 = g[1]; }
  return Math.abs(w) > 2 * Math.PI ? Math.sqrt(d2) : -Math.sqrt(d2);
}
/** A picture as the finding needs it: him, and the skins of what an arm must not be in (the same wherever his hands are). */
interface Pic { p: CfPosed; skins: Skin[]; on: [boolean, boolean]; may: readonly boolean[]; deep: number; hard: number; press: [V3[], V3[]] }
function pic(m: CfMove, f: number): Pic {
  const p = posed(m, f), b = buildCf(p, 3), names = b.parts(), T: Record<string, Tri[]> = {};
  for (const t of b.tris) { const k = names[t.g]; if (/^(shirt|seat|face|beard|keg\d)$/.test(k)) (T[k] ??= []).push(t.p); }
  const skins = Object.entries(T).map(([k, t]): Skin => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const q of t) for (const v of q) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], v[i]); hi[i] = Math.max(hi[i], v[i]); } return [k, t.map((q) => { const c = mul(add(add(q[0], q[1]), q[2]), 1 / 3); return { t: q, c, r: Math.max(len(sub(q[0], c)), len(sub(q[1], c)), len(sub(q[2], c))), n: mul(cross(sub(q[1], q[0]), sub(q[2], q[0])), 0.5) }; }), lo as unknown as V3, hi as unknown as V3]; });
  const on = (['L', 'R'] as const).map((S) => { const g = S === 'L' ? p.gripL : p.gripR, ha = S === 'L' ? p.s.handL : p.s.handR, d = sub(ha, p.gun.p), x = dot(d, p.gun.u); return (Array.isArray(g) || 'over' in (g as object)) && !p.rod && x > -8 && x < CF_GUN.mouth && len(sub(d, mul(p.gun.u, x))) < 14; }) as unknown as [boolean, boolean];
  // (which of the eleven may be eased here: the gun where it is in his hands, a hand where it is free, the palm on the barrel, both on the rammer)
  let i = 0; while (i < m.keys.length - 2 && f >= m.keys[i + 1].f) i++;
  const say = (k: 'l' | 'r' | 'gs' | 'ou'): unknown[] => [m.keys[i], m.keys[Math.min(i + 1, m.keys.length - 1)]].map((q) => q.p[k] ?? CF_REST[k]), all = (k: 'l' | 'r', v: string): boolean => say(k).every((x) => x === v), end = !m.loop && (f === 0 || f === m.n);
  const g = !end && !say('gs').includes(1) && !p.rod, l = !end && (on[0] || (!p.rod && say('l').includes('free'))), r = !end && (on[1] || (!p.rod && say('r').includes('free'))), ou = !end && all('l', 'over') && on[0], rh = !end && all('l', 'rod') && all('r', 'rod');
  return { p, skins, on, may: [g, g, g, l, l, l, r, r, r, ou, rh], deep: gunIn(p).deep, hard: 1, press: [[], []] };
}
/** Both elbows' places and what each costs, his hands eased by `e`; `round`: only the places near to these. */
function rings(P: Pic, e: readonly number[] = NONE, near: readonly (V3 | null)[] = [null, null]): [Ring, Ring] {
  const { p, skins, on } = P, s = p.s, gun = { ...p.gun, p: add(p.gun.p, [e[0], e[1], e[2]]) };
  return (['L', 'R'] as const).map((S, k) => {
    const left = S === 'L', sd = left ? 1 : -1, sh = left ? s.shoulderL : s.shoulderR, own = left ? s.elbowL : s.elbowR, h0 = left ? s.handL : s.handR;
    const ha = add(add(add(h0, on[k] ? [e[0], e[1], e[2]] : [0, 0, 0]), left ? [e[3], e[4], e[5]] : [e[6], e[7], e[8]]), mul(gun.u, (left ? e[9] : 0) + e[10])), line = norm(sub(ha, sh)), x1 = norm(cross(line, Math.abs(line[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])), y1 = cross(line, x1), far = len(sub(ha, sh));
    const g = left ? p.gripL : p.gripR, bar: V3 | null = Array.isArray(g) ? (g as unknown as V3) : 'over' in (g as object) ? (g as { u: V3 }).u : null, held = (on[k] || !!p.rod) && bar, S2 = { ...s, handL: left ? ha : s.handL, handR: left ? s.handR : ha };
    const o: Ring = { sh, ha, el: [], out: [], cost: [] };
    for (let i = 0; i < N; i++) {
      const a = (i * STEP) / DEG, out = add(mul(x1, Math.cos(a)), mul(y1, Math.sin(a))), el = elbowOn(S2, left, out), q0 = near[k];
      if (q0 && len(sub(el, q0)) > 8) continue;
      const u = norm(sub(el, sh)), w = norm(sub(ha, el)), c: V3 = [dot(s.chest[0], u), dot(s.chest[1], u), dot(s.chest[2], u)];
      let t = (len(sub(el, q0 ?? own)) / 9) ** 2 * (q0 ? 0.6 : 0.25) + Math.max(0, far - 37.4) ** 2 * 4 + Math.max(0, 14 - far) ** 2;
      const level = Math.hypot(c[0], c[1]), across = level > 0.45 ? -Math.atan2(c[1] * sd, c[0]) * DEG : -90; if (across < 120) t += Math.max(0, across - ACROSS + 5) ** 2 / 10;
      t += Math.max(0, Math.asin(Math.max(-1, Math.min(1, -c[0]))) * DEG - BEHIND + 4) ** 2 / 10;
      // (an elbow is never higher than his shoulder but where the hand is)
      t += Math.max(0, c[2] - 0.25) ** 2 * 30;
      if (held) t += Math.max(0, 31 - Math.acos(Math.min(1, Math.abs(dot(norm(held), w)))) * DEG) ** 2 / 10;
      const at: [V3, number, boolean][] = [[lerp3(sh, el, 0.45), 7.4, true], [lerp3(sh, el, 0.72), 6.8, true], [el, 5.6, false], [lerp3(el, ha, 0.22), 7.4, false], [lerp3(el, ha, 0.45), 7.0, false], [lerp3(el, ha, 0.7), 5.8, false]], over = (d: number): number => Math.max(0, d - SINK + 0.5) ** 2 * 8 * P.hard;
      for (const [q, r] of at) { const d = sub(q, gun.p), x = dot(d, gun.u), y = len(sub(d, mul(gun.u, x))); t += over(Math.min(x > CF_GUN.mouth - 4 || x < CF_GUN.butt ? Math.min(CF_GUN.mouth - x, x - CF_GUN.butt) : 99, y < 1e-6 ? 9 : cfIron(x) - y) + r * 0.8); }
      for (const [name, tr, lo, hi] of skins) for (const [q, r, up] of at) { if (q.some((v, j) => v < lo[j] - 2 || v > hi[j] + 2)) continue; t += over(quick(q, tr) + r * (up && name === 'shirt' ? 0.55 : 0.8)); }
      // (from a side from which it was a ball with no arm to it: longer in that picture)
      for (const eye of P.press[k]) t += Math.max(0, 12.5 - 18.4 * Math.sqrt(Math.max(0, 1 - dot(u, eye) ** 2))) ** 2 * 0.8;
      o.el.push(el); o.out.push([dot(s.chest[0], out), dot(s.chest[1], out), dot(s.chest[2], out)]); o.cost.push(t);
    }
    return o;
  }) as unknown as [Ring, Ring];
}
const NONE = new Array<number>(11).fill(0), low = (r: Ring): number => (r.cost.length ? Math.min(...r.cost) : 400);
/** HIS HANDS EASED, where no place of an elbow is clear: by as little as does it, and never suddenly. */
function ease(m: CfMove, P: Pic[], el: V3[][]): number[][] {
  const E = P.map(() => [...NONE]), own = (f: number, e: number[]): number => { const [a, b] = rings(P[f], e, [el[0][f], el[1][f]]); let t = low(a) + low(b) + 0.12 * e.reduce((q, v) => q + v * v, 0); if (e[0] || e[1] || e[2]) { const d = gunIn({ ...P[f].p, gun: { ...P[f].p.gun, p: add(P[f].p.gun.p, [e[0], e[1], e[2]]) } }).deep; t += Math.max(0, d - Math.max(6.5, P[f].deep)) ** 2 * 3; } return t; };
  const C = P.map((_, f) => own(f, E[f])), tie = (f: number, e: number[]): number => { let t = 0; for (const g of [f - 1, f + 1]) { const q = m.loop ? E[(g + m.n) % m.n] : E[g]; if (q) for (let i = 0; i < 11; i++) t += 0.5 * (e[i] - q[i]) ** 2; } return t; };
  for (const step of [1.5, 1.5, 0.8, 0.8, 0.4, 0.4]) for (let f = 0; f < P.length; f++) {
    // (where nothing is wrong and no neighbour is eased there is nothing to do)
    if (C[f] < 2 && tie(f, E[f]) === 0) continue;
    for (let i = 0; i < 11; i++) if (P[f].may[i]) for (const d of [step, -step]) { const e = [...E[f]]; e[i] += d; if (Math.abs(e[i]) > (i > 2 && i < 9 && P[f].on[i < 6 ? 0 : 1] ? 0.9 : 5)) continue; const c = own(f, e); if (c + tie(f, e) < C[f] + tie(f, E[f]) - 1e-6) { E[f] = e; C[f] = c; } }
  }
  if (m.loop) E[m.n] = [...E[0]];
  return E.map((e) => e.map((v) => Math.round(v * 100) / 100));
}
/** The cheapest way through them. `a`, `z`: the place at the first and the last picture, where that is known. */
function way(R: Ring[], loop: boolean, a: number | null, z: number | null, blow: (f: number) => boolean): number[] {
  const go = (p: Ring, q: Ring, i: number, j: number, free: boolean): number => { const e = sub(q.el[j], p.el[i]), c = mul(add(sub(q.sh, p.sh), sub(q.ha, p.ha)), 0.5), d = len(sub(e, c)), far = len(e); return free ? (d / 7) ** 2 : (d / 4.5) ** 2 + Math.max(0, far - 12) ** 2 * 0.5; };
  const run = (first: number | null, last: number | null): { path: number[]; c: number } => {
    let c = R[0].cost.map((x, i) => (first === null || first === i ? x : 1e9)); const from: number[][] = [];
    for (let f = 1; f < R.length; f++) { const n: number[] = [], b: number[] = []; for (let j = 0; j < N; j++) { let best = 1e18, k = 0; for (let i = 0; i < N; i++) { if (c[i] >= 1e9) continue; const v = c[i] + go(R[f - 1], R[f], i, j, blow(f)); if (v < best) { best = v; k = i; } } n.push(best + R[f].cost[j]); b.push(k); } c = n; from.push(b); }
    let e = last ?? c.indexOf(Math.min(...c)); const t = c[e], path = [e]; for (let f = from.length - 1; f >= 0; f--) { e = from[f][e]; path.unshift(e); }
    return { path, c: t };
  };
  if (!loop) return run(a, z).path;
  // (a round: it ends where it began)
  const first = run(null, null).path, tries = [...new Set([first[0], first[first.length - 1], ...Array.from({ length: 12 }, (_, i) => (first[0] + i - 6 + N) % N)])].map((i) => run(i, i)); return tries.sort((x, y) => x.c - y.c)[0].path;
}
/** (the same pose, wherever it is found, has the same elbows: a move ends as the next one begins) */
const ENDS = new Map<string, number>(), sig = (r: Ring, left: boolean): string => `${left}${[...r.sh, ...r.ha].map((x) => Math.round(x)).join()}`;
const ROUNDS = Number(process.env.ROUNDS ?? 4), only = process.argv.slice(2), out: Record<string, (readonly V3[])[]> = {}, t0 = Date.now();
function write(o: Record<string, readonly (readonly V3[])[]>): void {
  // (the same feet, the same quiet before both shots: up to the flash the second has the first's arms)
  const a = o.tap1, b = o.tap2; if (a && b) { o.tap2 = b.map((v, k) => v.map((q, f) => (f <= 4 ? a[k][f] : q))); if (eased.tap2) eased.tap2 = eased.tap2.map((e, f) => (f <= 4 ? eased.tap1?.[f] ?? NONE : e)); }
  const table = (q: object): string => Object.keys(CF_BLOWS).filter((k) => k in q).map((k) => `  ${k}: ${JSON.stringify((q as Record<string, unknown>)[k]).replace(']],[[', ']],\n    [[')},`).join('\n');
  fs.writeFileSync(FILE, `// WHICH WAY HIS ELBOWS STAND OUT, left and right, in every picture of every blow; and by how much his hands are eased there: written by tools/first/cannoneer_elbows.ts, not by hand.\nexport const CF_ELBOWS: Record<string, readonly (readonly (readonly [number, number, number])[])[]> = {\n${table(o)}\n};\nexport const CF_EASED: Record<string, readonly (readonly number[])[]> = {\n${table(eased)}\n};\n`);
}
const PART = process.env.PART, names = Object.keys(CF_BLOWS).filter((n) => !only.length || only.includes(n));
if (!PART && names.length > 1) {
  // (four at a time, each its own moves; then all of it written once)
  const size = (n: string): number => CF_BLOWS[n].n, heaps: string[][] = [[], [], [], []], sum = (h: string[]): number => h.reduce((a, n) => a + size(n), 0);
  for (const n of [...names].sort((a, b) => size(b) - size(a))) heaps.sort((a, b) => sum(a) - sum(b))[0].push(n);
  const done = await Promise.all(heaps.filter((h) => h.length).map((h, i) => new Promise<string>((ok) => { const f = `${os.tmpdir()}/elbows_${process.pid}_${i}.json`; spawn('npx', ['tsx', process.argv[1], ...h], { stdio: 'inherit', env: { ...process.env, PART: f } }).on('close', () => ok(f)); })));
  for (const n of names) { delete old[n]; delete eased[n]; }
  for (const f of done) { const q = JSON.parse(fs.readFileSync(f, 'utf8')); Object.assign(old, q.out); Object.assign(eased, q.eased); fs.unlinkSync(f); }
  write(old); process.exit(0);
}
for (const k of Object.keys(CF_ELBOWS)) if (!only.length || only.includes(k)) { delete (CF_ELBOWS as Record<string, unknown>)[k]; delete (CF_EASED as Record<string, unknown>)[k]; }
for (const [name, m] of Object.entries(CF_BLOWS)) {
  if (only.length && !only.includes(name)) { if (old[name]) out[name] = old[name].map((x) => [...x]); continue; }
  const P = Array.from({ length: m.n + 1 }, (_, f) => pic(m, f)), path = (R: Ring[], left: boolean): number[] => { const end = (r: Ring): number | null => { const s = sig(r, left); if (!ENDS.has(s)) ENDS.set(s, r.cost.indexOf(Math.min(...r.cost))); return ENDS.get(s) as number; }; return way(R, !!m.loop, m.loop ? null : end(R[0]), m.loop ? null : end(R[R.length - 1]), (f) => (SUDDEN[name] ?? []).some(([a, z]) => f > a && f < z + 1)); };
  const all = (E: number[][]): { R: Ring[][]; w: number[][] } => { const r = P.map((p, f) => rings(p, E[f])), R = [r.map((x) => x[0]), r.map((x) => x[1])]; return { R, w: R.map((x, k) => path(x, k === 0)) }; };
  const E0 = P.map(() => [...NONE]), told = (A: { R: Ring[][]; w: number[][] }): V3[][] => [0, 1].map((k) => { const a = A.w[k].map((i, f) => A.R[k][f].out[i]); return a.map((v, f) => (f === 0 || f === a.length - 1 || dot(a[f - 1], v) < 0.85 || dot(a[f + 1], v) < 0.85 ? v : norm(add(add(a[f - 1], mul(v, 2)), a[f + 1])))).map((v) => v.map((x) => Math.round(x * 100) / 100) as unknown as V3); });
  // (found, held against the check itself, and where that still says no pressed harder; the best of them is kept)
  let E = E0, best = 1e9, line = '';
  for (let round = 0; round < ROUNDS && best > 0; round++) {
    let A = all(E); if (A.w.some((w, k) => w.some((i, f) => A.R[k][f].cost[i] >= 1.5))) { E = ease(m, P, A.w.map((w, k) => w.map((i, f) => A.R[k][f].el[i]))); A = all(E); }
    const t = told(A), T = CF_ELBOWS as Record<string, unknown>, U = CF_EASED as Record<string, unknown>; T[name] = t; U[name] = E;
    const no = P.map((_, f) => wrong(m, f).out), n = no.filter((x) => x.length).length, most = Math.max(...E.flat().map(Math.abs));
    if (n < best) { best = n; out[name] = t; if (most > 0) eased[name] = E; else delete eased[name]; line = `${name.padEnd(12)} ${String(n).padStart(3)} of ${P.length} wrong, eased by ${most.toFixed(1)} at the most, round ${round + 1}`; }
    no.forEach((o, f) => { if (f === 0 && !m.loop) return; for (const x of o) { if (x.what === 'ball') { const e = turnedStage(stage('front', 0, 0), CF_SPIN[x.side as keyof typeof CF_SPIN]).eye, k = x.who === 'L' ? 0 : 1; for (const g of [f - 1, f, f + 1]) P[g]?.press[k].push(norm(e as V3)); } else for (const g of [f - 1, f, f + 1]) if (P[g]) P[g].hard = Math.min(60, P[g].hard * (g === f ? 4 : 2)); } });
    delete T[name]; delete U[name];
  }
  console.log(line);
}
if (PART) fs.writeFileSync(PART, JSON.stringify({ out: Object.fromEntries(names.map((n) => [n, out[n]])), eased: Object.fromEntries(names.filter((n) => eased[n]).map((n) => [n, eased[n]])) })); else write(out);
