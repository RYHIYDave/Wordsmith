// NO CLIPPING: her iron, its spikes and every link against the very surfaces the painter lays (habit, veil, arms, legs, trunk, head, the pane of light) and the floor, in every picture of every list. It is measured in
// her own room, so it holds for all eight sides at once.    npx tsx tools/first/cleric_clip.ts [lists]     IRON=star|flanges|bones: her better flails    WAS=1: as it was keyed    LOUD=1: each picture that fails     JSON=<file>: the worst of each list, for the sheet
//   iron: how deep a surface goes into the ball; spike: how much of a spike is through one; link: how far one goes into a link (1.5 thick from its middle line). A tenth of a dot is nothing: half a dot is told.
import fs from 'node:fs';
import { facets } from '../../src/art/first/cleric';
import { KEYED, MOVES, poseOf } from '../../src/art/first/cleric_blows';
import { frame } from '../../src/art/first/cleric_frames';
import { CF_STANDING, frameOf } from '../../src/art/first/cleric_stand';
import type { ShieldAt } from '../../src/art/first/cleric_bones';
import type { Form } from '../../src/art/first/cleric_paint';
import { chainOf, haftOf } from '../../src/art/first/cleric_bones';
import type { V3 } from '../../src/art/skeleton';
const was = !!process.env.WAS, only = process.argv.slice(2), names = [...Object.keys(CF_STANDING), ...Object.keys(MOVES)].filter((n) => !only.length || only.includes(n));
class Got extends Error { constructor(readonly f: Form) { super(); } }
const formOf = (n: string, i: number): Form => { try { frame(n, i, 'front', { keyed: was, iron: process.env.IRON, with: (f: Form) => { throw new Got(f); } } as never); } catch (e) { if (e instanceof Got) return e.f; throw e; } throw new Error('no form'); };
type T = [number, number, number, number, number, number, number, number, number];
/** how far a point is from a three-cornered piece */
function far(px: number, py: number, pz: number, t: ArrayLike<number>): number {
  const ax = t[0], ay = t[1], az = t[2], bx = t[3] - ax, by = t[4] - ay, bz = t[5] - az, cx = t[6] - ax, cy = t[7] - ay, cz = t[8] - az, x = px - ax, y = py - ay, z = pz - az;
  const d00 = bx * bx + by * by + bz * bz, d01 = bx * cx + by * cy + bz * cz, d11 = cx * cx + cy * cy + cz * cz, d20 = x * bx + y * by + z * bz, d21 = x * cx + y * cy + z * cz, den = d00 * d11 - d01 * d01;
  if (den > 1e-9) { const v = (d11 * d20 - d01 * d21) / den, w = (d00 * d21 - d01 * d20) / den; if (v >= 0 && w >= 0 && v + w <= 1) return Math.hypot(x - v * bx - w * cx, y - v * by - w * cy, z - v * bz - w * cz); }
  const seg = (sx: number, sy: number, sz: number, ex: number, ey: number, ez: number): number => { const q = ex * ex + ey * ey + ez * ez || 1e-9, k = Math.max(0, Math.min(1, ((x - sx) * ex + (y - sy) * ey + (z - sz) * ez) / q)); return Math.hypot(x - sx - k * ex, y - sy - k * ey, z - sz - k * ez); };
  return Math.min(seg(0, 0, 0, bx, by, bz), seg(0, 0, 0, cx, cy, cz), seg(bx, by, bz, cx - bx, cy - by, cz - bz));
}
/** where along a line it goes through a piece (null: it does not) */
function cuts(a: V3, b: V3, t: ArrayLike<number>): number | null {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e = [t[3] - t[0], t[4] - t[1], t[5] - t[2]], g = [t[6] - t[0], t[7] - t[1], t[8] - t[2]], h = [d[1] * g[2] - d[2] * g[1], d[2] * g[0] - d[0] * g[2], d[0] * g[1] - d[1] * g[0]], q = e[0] * h[0] + e[1] * h[1] + e[2] * h[2]; if (Math.abs(q) < 1e-9) return null;
  const s = [a[0] - t[0], a[1] - t[1], a[2] - t[2]], u = (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]) / q; if (u < 0 || u > 1) return null;
  const r = [s[1] * e[2] - s[2] * e[1], s[2] * e[0] - s[0] * e[2], s[0] * e[1] - s[1] * e[0]], v = (d[0] * r[0] + d[1] * r[1] + d[2] * r[2]) / q; if (v < 0 || u + v > 1) return null;
  const k = (g[0] * r[0] + g[1] * r[1] + g[2] * r[2]) / q; return k >= 0 && k <= 1 ? k : null;
}
const kind = (p: string): string => (/^skirt|^apron|^gown|^hips|^belt|^clasp/.test(p) ? 'habit' : /veil/.test(p) ? 'veil' : /L$|L\d*$/.test(p) && /palm|finger|thumb|fore|bracer|roll|sleeve|lame/.test(p) ? 'armL' : /palm|finger|thumb|fore|bracer|roll|sleeve|lame/.test(p) ? 'armR' : /thigh|cuisse|greave|cop|shoe|toe/.test(p) ? 'leg' : p === 'PANE' ? 'pane' : /breast|back|collar|face|band|wimple/.test(p) ? 'trunk' : p);
const mine = (p: string): boolean => /^(link|ring|cap$|ball|spike|haft|pommel)/.test(p), worst: Record<string, { i: number; deep: number; free: number; near: string; what: string }[]> = {};
const tot = { iron: 0, link: 0, spike: 0 }; let pics = 0, fails = 0;
console.log(`${was ? 'AS IT WAS KEYED' : 'NOW'}: list, pictures, how many clip (over half a dot); deepest: iron, spike, link; lowest spike over the floor; through what (pictures)`);
for (const n of names) {
  const w = CF_STANDING[n], N = (w ?? MOVES[n]).frames, by = new Map<string, number>(), deep = { iron: 0, spike: 0, link: 0 }; let bad = 0, low = 1e9; worst[n] = [];
  for (let i = 0; i < N; i++) {
    const f = formOf(n, i), P = f.P, own = f.part, tris: [ArrayLike<number>, string][] = []; let iron: V3, links: V3[], sh: ShieldAt | null, grown = 0;
    if (w) { const { s, around } = frameOf(w, i), { tip } = haftOf(s); iron = was ? w.head(s, i) : (around.head as V3); links = was ? chainOf(tip, iron).pts : (around.links as V3[]); sh = around.shield ?? null; }
    else { const q = was ? KEYED[n](i) : poseOf(MOVES[n], i); iron = q.iron; links = was || !q.links ? chainOf(q.tip, q.iron, Math.max(4, Math.round(5 * q.out)), 24 * q.out).pts : q.links; sh = q.there > 0.5 ? q.shield : null; grown = q.grown; }
    for (let k = 0; k < own.length; k++) { const p = f.names[own[k]]; if (!mine(p)) tris.push([P.slice(k * 9, k * 9 + 9), p]); }
    if (sh) { const { edge, heart } = facets(sh, 1 + grown); edge.forEach((e, k) => { const z = edge[(k + 1) % edge.length]; tris.push([[...e, ...z, ...heart] as unknown as T, 'PANE']); }); }
    const tips: V3[] = []; f.names.forEach((p, id) => { if (!p.startsWith('spike')) return; let m = 0, t: V3 = iron; for (let k = 0; k < own.length; k++) if (own[k] === id) for (let c = 0; c < 3; c++) { const o = k * 9 + c * 3, d = Math.hypot(P[o] - iron[0], P[o + 1] - iron[1], P[o + 2] - iron[2]); if (d > m) { m = d; t = [P[o], P[o + 1], P[o + 2]]; } } tips.push(t); });
    low = Math.min(low, ...tips.map((t) => t[2]));
    let free = 1e9, by_ = ''; const hit: Record<string, number> = {}, parts: string[] = [], note = (what: string, p: string, d: number): void => { if (d > 0.5) parts.push(`${what}:${p}`); const k = `${what} ${kind(p)}`; if (d > (hit[k] ?? 0)) hit[k] = d; };
    for (const [t, p] of tris) {
      const cx = (t[0] + t[3] + t[6]) / 3, cy = (t[1] + t[4] + t[7]) / 3, cz = (t[2] + t[5] + t[8]) / 3, d = Math.hypot(cx - iron[0], cy - iron[1], cz - iron[2]);
      if (d < 40) { const o = far(iron[0], iron[1], iron[2], t), q = 7.8 - o; if (o - 13.4 < free) { free = o - 13.4; by_ = `iron ${kind(p)}`; } if (q > 0) note('iron', p, q); if (d < 30) for (const e of tips) { const k = cuts(iron, e, t); if (k !== null) note('spike', p, (1 - k) * 13.4); } }
      // (the first link comes out of the cap in her fist: her own fingers are beside it)
      for (let j = 0; j < links.length - 1; j++) { const a = links[j], b = links[j + 1]; if (Math.hypot(cx - a[0], cy - a[1], cz - a[2]) > 30) continue; if (cuts(a, b, t) !== null) { note('link', p, 1.5); continue; } for (const k of [0, 0.5, 1]) { const o = far(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, t), q = 1.5 - o; if ((j || k) && o - 1.5 < free) { free = o - 1.5; by_ = `link ${kind(p)}`; } if (q > 0) note('link', p, q); } }
    }
    if (process.env.PARTS) console.log(n, i, [...new Set(parts)].join(' ')); const all = Object.entries(hit).filter(([, d]) => d > 0.5); for (const [k, d] of Object.entries(hit)) { const q = k.split(' ')[0] as 'iron'; deep[q] = Math.max(deep[q], d); }
    if (all.length) { bad++; for (const [k] of all) by.set(k, (by.get(k) ?? 0) + 1); if (process.env.LOUD) console.log(`   ${n} ${i}: ${all.map(([k, d]) => `${k} ${d.toFixed(1)}`).join(', ')}`); }
    worst[n].push({ i, deep: Math.max(0, ...Object.values(hit)) - Math.min(50, free) / 1000, free, near: by_, what: Object.entries(hit).sort((a, b) => b[1] - a[1]).slice(0, 1).map(([k, d]) => `${k} ${d.toFixed(1)}`).join() });
  }
  pics += N; fails += bad; for (const k of ['iron', 'spike', 'link'] as const) tot[k] = Math.max(tot[k], deep[k]);
  console.log(`${n.padEnd(12)} ${String(N).padStart(3)} ${String(bad).padStart(3)} | ${deep.iron.toFixed(1).padStart(4)} ${deep.spike.toFixed(1).padStart(4)} ${deep.link.toFixed(1).padStart(4)} | ${low.toFixed(1).padStart(5)} | ${[...by].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} (${v})`).join(', ')}`);
}
console.log(`ALL: ${pics} pictures, ${fails} clip; deepest iron ${tot.iron.toFixed(1)}, spike ${tot.spike.toFixed(1)}, link ${tot.link.toFixed(1)}`);
if (process.env.JSON) fs.writeFileSync(process.env.JSON, JSON.stringify(Object.fromEntries(Object.entries(worst).map(([n, l]) => [n, l.sort((a, b) => b.deep - a.deep)[0]]))));
