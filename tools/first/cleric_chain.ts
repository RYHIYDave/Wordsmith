// IS HER CHAIN ALIVE, IN NUMBERS, as it was keyed and as it is worked out now (src/art/first/cleric_chain.ts).     npx tsx tools/first/cleric_chain.ts [lists]      SIDES=1: seen from each of the eight sides too
//   bend: how far the links lie off the straight line from the haft's cap to the iron, dots: the mean and how many pictures have less than one; outside the hit and the three pictures before it.
//   iron: how deep it is in her body, in the shield, in the floor at the worst; in how many pictures it is between her knees; how often it lies over her face (of the sides that see her face).
//   jump: the most its going changes from one picture to the next, outside the blow, and the joins.
import { CF_SIDES, sideCam } from '../../src/art/first/cleric';
import type { CfSide } from '../../src/art/first/cleric';
import { KEYED, LEFT, MOVES, NEXT, OFF, poseOf, wayOf } from '../../src/art/first/cleric_blows';
import type { Now } from '../../src/art/first/cleric_blows';
import { CF_BODY as B, CF_FLAIL as FL, CF_LINE, CF_SHIELD, chainOf, haftOf } from '../../src/art/first/cleric_bones';
import { CF_STANDING, frameOf } from '../../src/art/first/cleric_stand';
import { off } from '../../src/art/first/cleric_chain';
import { add, dot, len, lerp3, mul, solve, sub } from '../../src/art/skeleton';
import type { Posed, Skeleton, V3 } from '../../src/art/skeleton';
interface Pic { s: Skeleton; tip: V3; iron: V3; links: V3[]; gone: number; pane: Now['shield'] | null; grown: number }
const only = process.argv.slice(2), clamp = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, v));
const cap = (p: V3, a: V3, b: V3): number => { const d = sub(b, a), t = clamp(dot(sub(p, a), d) / (dot(d, d) || 1)); return len(sub(p, lerp3(a, b, t))); };
function pics(n: string, was: boolean): Pic[] {
  const w = CF_STANDING[n];
  if (w) return Array.from({ length: w.frames }, (_, f) => { const s = solve(B, w.bones(f) as Posed), { tip } = haftOf(s), a = frameOf(w, f).around, iron = was ? w.head(s, f) : (a.head as V3); return { s, tip, iron, links: was ? chainOf(tip, iron).pts : (a.links as V3[]), gone: 0, pane: a.shield ?? null, grown: 0 }; });
  const m = MOVES[n]; return Array.from({ length: m.frames }, (_, f) => { const p = was ? KEYED[n](f) : poseOf(m, f); return { s: p.s, tip: p.tip, iron: p.iron, links: was || !p.links ? chainOf(p.tip, p.iron, Math.max(4, Math.round(5 * p.out)), FL.chain * p.out).pts : p.links, gone: m.gone?.(f) ?? 0, pane: p.there > 0.5 ? p.shield : null, grown: p.grown }; });
}
const flat = (q: Pic, side: CfSide): number => { const c = sideCam(side), on = (p: V3): V3 => [dot(p, c.right), dot(p, c.up), 0]; return off(on(q.tip), [...q.links, q.iron].map(on), on(q.iron)); };
const inHit = (n: string, f: number): boolean => { const m = MOVES[n]; if (!m || m.hit === undefined || n.startsWith('hold')) return false; return f >= m.hit - 3 && f <= (n.startsWith('tap3') ? 13 : m.hit); };
const names = [...Object.keys(CF_STANDING), ...Object.keys(MOVES)].filter((n) => !only.length || only.includes(n));
const r1 = (v: number): string => v.toFixed(1);
console.log('list          n  | bend before mean, <1 | now mean, least, <1 | body  pane floor | knees | face was now | jump was now');
for (const n of names) {
  const one = (was: boolean): { mean: number; least: number; rod: number; n: number; body: number; pane: number; floor: number; knees: number; face: number; jump: number; at: number; sides: number[] } => {
    const P = pics(n, was), free = P.filter((_, f) => !inHit(n, f)), b = free.map((q) => off(q.tip, [...q.links, q.iron], q.iron)); let body = 0, pane = 0, floor = 0, knees = 0, face = 0, jump = 0, at = 0;
    P.forEach((q, f) => {
      const s = q.s, r = FL.iron, D = Math.max(r + 5 - cap(q.iron, s.pelvis, s.neck), r + 6 - len(sub(q.iron, s.head)), ...(['L', 'R'] as const).flatMap((S) => [r + 4 - cap(q.iron, s[`hip${S}`], s[`knee${S}`]), r + 3 - cap(q.iron, s[`knee${S}`], s[`ankle${S}`])])); body = Math.max(body, D); floor = Math.max(floor, r - q.iron[2]);
      if (q.pane) { const d = sub(q.iron, q.pane.c), k = 1 + q.grown, x = dot(d, q.pane.l), y = dot(d, q.pane.u), z = dot(d, q.pane.n), o = Math.hypot(x - clamp(x, -CF_SHIELD.half * k, CF_SHIELD.half * k), y - clamp(y, -CF_SHIELD.down * k, CF_SHIELD.up * k), z); pane = Math.max(pane, r - o); }
      const a = lerp3(s.hipL, s.kneeL, 0.6), c = s.ankleL, e = lerp3(s.hipR, s.kneeR, 0.6), g = s.ankleR; for (const h of [0.25, 0.5, 0.75]) if (Math.min(...[0, 0.5, 1].map((k) => len(sub(q.iron, lerp3(lerp3(a, c, k), lerp3(e, g, k), h))))) < r) { knees++; break; }
      for (const side of CF_SIDES) { const C = sideCam(side), fc = add(s.head, mul(s.face[0], B.headR[0])); if (dot(s.face[0], C.eye) < 0.15) continue; const d = sub(q.iron, fc); if (Math.hypot(dot(d, C.right), dot(d, C.up)) < r + 2.5 && dot(d, C.eye) > 0) face++; }
      if (f > 1 && !inHit(n, f) && !inHit(n, f - 1)) { const W = (k: number): V3 => add(P[k].iron, [P[k].gone, 0, 0]), j = len(sub(sub(W(f), W(f - 1)), sub(W(f - 1), W(f - 2)))); if (j > jump) { jump = j; at = f; } }
    });
    return { mean: b.reduce((x, y) => x + y, 0) / (b.length || 1), least: Math.min(...b), rod: b.filter((v) => v < 1).length, n: b.length, body, pane, floor, knees, face, jump, at, sides: CF_SIDES.map((side) => free.reduce((x, q) => x + flat(q, side), 0) / (free.length || 1)) };
  };
  const a = one(true), z = one(false);
  console.log(`${n.padEnd(12)} ${String(z.n).padStart(3)} | ${r1(a.mean).padStart(4)} ${String(a.rod).padStart(3)} | ${r1(z.mean).padStart(4)} ${r1(z.least).padStart(4)} ${String(z.rod).padStart(3)} | ${[z.body, z.pane, z.floor].map((v) => r1(Math.max(0, v)).padStart(4)).join(' ')} | ${z.knees} (was ${a.knees}) | ${a.face} ${z.face} | ${r1(a.jump)} ${r1(z.jump)} at ${z.at}`);
  if (process.env.SIDES) console.log(`${''.padEnd(12)} by side (${CF_SIDES.join(' ')}): was ${a.sides.map(r1).join(' ')}; now ${z.sides.map(r1).join(' ')}`);
}
if (!only.length) {
  const join = (what: string, a: { iron: V3; tip: V3 }, b: { iron: V3; tip: V3 }): void => console.log(`join ${what}: the iron, from the cap of the haft, goes ${r1(len(sub(sub(a.iron, a.tip), sub(b.iron, b.tip))))}`), at = (n: string, f: number, was = false): Pic => pics(n, was)[f], e = (n: string, was = false): Pic => pics(n, was).slice(-1)[0];
  for (const was of [true, false]) { console.log(was ? '--- as it was keyed' : '--- now'); join('one, two', at('tap1', NEXT, was), at('tap2', 0, was)); join('two, three', at('tap2', NEXT, was), at('tap3', 0, was)); join('one near, two', at('tap1_near', NEXT, was), at('tap2', 0, was)); join('hold, held', e('hold', was), at('hold_on', 0, was)); join('held, let go', at('hold_on', 9, was), at('hold_end', 0, was)); join('down, up', e('big_go0', was), at('big_end', 0, was)); join('in, round', e('big_in', was), at('big_1', 0, was));
    for (const n of ['tap1', 'tap2', 'tap3', 'tap1_near', 'hold_end', 'big_end', 'struck_f', 'roll']) join(`${n}, ${was ? 'stands' : 'settles'}`, e(n, was), at(was ? 'stand' : 'settle', 0, was)); if (!was) { join('settled, stands', e('settle'), at('stand', 36)); for (const f of [0, 4, 8, 12]) join(`run ${f}, settles`, at('run', f), at('settle', 0)); } for (const [n, [of, p]] of Object.entries(OFF)) { join(`${of}, ${n}`, at(of, LEFT[of.slice(0, 4)], was), at(n, 0, was)); join(`${n}, run`, e(n, was), at('run', Math.round(p * 16 + 10) % 16, was)); } }
}
void wayOf; void CF_LINE;
