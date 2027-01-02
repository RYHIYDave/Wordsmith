// THE BORROWED ARMS, MEASURED IN THE BONES, every picture.   npx tsx tools/first/gladiator_borrowed_check.ts [list ...] [all]      (all: every picture that is over)
//   THROUGH      limbs through limbs and body (tools/first/gladiator_clip.ts), and the weapon: shaft and tines, the chain's links and ball, the net's gathered length, against trunk, head, legs, arms, shield, floor
//   HANDS        how far each fist is from what it holds; the shoulders off their place on the rib cage
//   POINTING     seen from above, the weapon against the way he faces: at most 5 degrees standing and wherever a list begins and ends, 10 running; and how far his face looks aside
//   FLOWING      the furthest any joint goes from one picture to the next outside the blows (shares of his height)
import { GF_BODY as B, GF_SHIELD } from '../../src/art/first/gladiator_bones';
import type { GfPosed } from '../../src/art/first/gladiator_bones';
import { TRIDENT } from '../../src/art/first/gladiator_arena';
import { poseAt } from '../../src/art/first/gladiator_keys';
import { rodsOf } from '../../src/art/first/gladiator_rope';
import type { Rod } from '../../src/art/first/gladiator_rope';
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { BORROWED } from './gladiator_borrowed_him';
import { clips, joints } from './gladiator_clip';
const D = 180 / Math.PI, args = process.argv.slice(2), all = args.includes('all'), names = args.filter((a) => a !== 'all');
const inRod = (q: V3, [a, b, ra, rb]: Rod, r: number): number => { const ab = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(q, a), ab) / (dot(ab, ab) || 1))); return ra + (rb - ra) * t + r - len(sub(q, lerp3(a, b, t))); };
const NAMES = ['left thigh', 'left shin', 'right thigh', 'right shin', 'left foot', 'right foot', 'belly', 'breast', 'head', 'hip L', 'rib L', 'hip R', 'rib R'];
/** What of the weapon is where: points, each so thick. `free`: how near a hand it may be to an arm. */
type Dot = readonly [q: V3, r: number, what: string];
function dots(p: GfPosed): Dot[] {
  const out: Dot[] = [];
  for (const t of p.arena ?? []) {
    if (t.what === 'trident') { const w = t.way, s = norm(sub(t.flat, mul(w, dot(t.flat, w)))), P = (d: number, a = 0): V3 => add(t.at, add(mul(w, d), mul(s, a))); for (let d = TRIDENT.butt - 2; d <= TRIDENT.bar; d += 2.5) out.push([P(d), 1.5, 'shaft']); for (const a of [-10.2, 0, 10.2]) for (let d = TRIDENT.bar + 1; d <= TRIDENT.tip - (a ? 6 : 0); d += 3) out.push([P(d, a), 1.4, 'tines']); }
    if (t.what === 'chain' && !t.tail) t.line.forEach((q, i) => out.push([q, i === t.line.length - 1 ? 5.5 : 2.2, i === t.line.length - 1 ? 'ball' : 'chain']));
    if (t.what === 'net') for (let i = 0; i < 16; i++) for (const r of [0.35, 0.7, 1]) out.push([t.of(r, (i / 16) * 6.283), 0.8, 'net']);
  }
  return out;
}
/** So deep may it press: a shaft lies to a hip; chain and net are soft. */
const MAY: Record<string, number> = { shaft: 1.2, tines: 0.6, chain: 2.4, ball: 2.4, net: 3.2 };
export function through(p: GfPosed): Map<string, number> {
  const out = new Map(clips(p)), s = p.s, R = rodsOf(p, 'R').slice(0, 13), arms: [string, Rod, V3][] = [['left upper arm', [s.shoulderL, s.elbowL, B.armR[0], B.armR[1]], s.handL], ['left forearm', [s.elbowL, s.handL, B.armR[1], B.armR[2]], s.handL], ['right upper arm', [s.shoulderR, s.elbowR, B.armR[0] + 1, B.armR[1]], s.handR], ['right forearm', [s.elbowR, s.handR, B.armR[1], B.armR[2]], s.handR]];
  const tri = (p.arena ?? []).find((a) => a.what === 'trident'); if (tri?.what === 'trident' && p.grips?.L) { const d = sub(s.handL, tri.at), o = len(sub(d, mul(tri.way, dot(d, tri.way)))); if (o > 0.6) out.set('left fist off the shaft', o - 0.6); }
  const guard: Rod = [add(s.shoulderR, add(mul(s.upper[1], -2), mul(s.upper[2], -1))), add(s.shoulderR, add(mul(s.upper[1], -1), mul(s.upper[2], 5))), 5.5, 4.5], tell = (k: string, what: string, d: number): void => { const v = d - MAY[what]; if (v > 0) out.set(k, Math.max(out.get(k) ?? 0, v)); };
  for (const [q, r, what] of dots(p)) {
    const near = Math.min(len(sub(q, s.handL)), len(sub(q, s.handR)));
    R.forEach((o, i) => { if (near > 5 || i > 8) tell(`${what} in ${NAMES[i]}`, what, inRod(q, o, r) - 1.2); });
    for (const [k, o, h] of arms) if (len(sub(q, h)) > 6.5) tell(`${what} in ${k}`, what, inRod(q, o, r));
    tell(`${what} in shoulder guard`, what, inRod(q, guard, r)); tell(`${what} under the floor`, what, r - q[2] + MAY[what] - 0.4);
    if (p.shield) { const d = sub(q, p.shield.c), h = dot(d, p.shield.n), f = len(sub(d, mul(p.shield.n, h))); if (f < GF_SHIELD.r - 1 && len(sub(q, s.handL)) > 5) tell(`${what} in shield`, what, r + 1 - Math.abs(h)); }
  }
  return out;
}
/** Which way it points, from above, degrees to his left; null: it hangs straight down. */
export function points(p: GfPosed): number | null {
  const t = (p.arena ?? []).find((a) => a.what === 'trident' || (a.what === 'chain' && !a.tail)), w = p.swords[0], v: V3 = t?.what === 'trident' ? t.way : t?.what === 'chain' ? sub(t.line[t.line.length - 1], t.line[0]) : w ? w.way : [1, 0, 0];
  return Math.hypot(v[0], v[1]) < 0.8 ? null : Math.atan2(v[1], v[0]) * D;
}
if (process.argv[1]?.endsWith('gladiator_borrowed_check.ts')) {
  let bad = 0;
  for (const n of names.length ? names.flatMap((a) => Object.keys(BORROWED).filter((b) => b === a || (!BORROWED[a] && b.includes(a)))) : Object.keys(BORROWED)) {
    const m = BORROWED[n], worst = new Map<string, [number, number, number[]]>(), last = m.loop ? m.n - 1 : m.n, far: Record<string, [number, number]> = {}, most = /run$/.test(n) ? 10 : 5, put = (k: string, v: number, i: number): void => { if (!far[k] || v > far[k][0]) far[k] = [v, i]; };
    let off = 0, wasP: GfPosed | null = null; const wide: number[] = [];
    for (let i = 0; i <= last; i++) {
      const p = poseAt(m, i), s = p.s;
      for (const [k, d] of through(p)) { const w = worst.get(k) ?? [0, 0, []]; w[2].push(i); if (d > w[0]) { w[0] = d; w[1] = i; } worst.set(k, w); }
      for (const S of ['L', 'R'] as const) { const [o, b] = joints(p, S); off = Math.max(off, o); put(`${S} arm behind the chest`, b, i); }
      const t = (p.arena ?? []).find((a) => a.what === 'trident'); if (t?.what === 'trident') for (const S of ['L', 'R'] as const) if (S === 'R' || p.grips?.L) { const d = sub(S === 'L' ? s.handL : s.handR, t.at); put(`${S} fist off the shaft`, len(sub(d, mul(t.way, dot(d, t.way)))), i); }
      const rests = m.loop || i < 2 || i > m.n - 3, a = points(p); if (rests && a !== null) { put('pointing aside', Math.abs(a), i); if (Math.abs(a) > most) wide.push(i); }
      if (rests) put('face aside', Math.abs(Math.atan2(s.face[0][1], s.face[0][0]) * D), i);
      if (wasP && !(m.order ?? []).some((h) => i >= h - 1 && i <= h + 2)) for (const j of ['handL', 'handR', 'elbowL', 'elbowR', 'kneeL', 'kneeR', 'head', 'pelvis', 'ankleL', 'ankleR'] as const) put('furthest step of a joint', (len(sub(s[j], wasP.s[j])) / B.tall), i);
      wasP = p;
    }
    const over = new Set([...worst.values()].flatMap((w) => w[2])).size; if (wide.length) bad++;
    console.log(`${n}: ${last + 1} pictures, ${over} with something in something; shoulders off ${off.toFixed(2)}; ${Object.entries(far).map(([k, [v, i]]) => `${k} ${v < 10 ? v.toFixed(2) : Math.round(v)} (${i})`).join(', ')}${wide.length ? `; POINTS ASIDE in ${wide.join(',')}` : ''}`);
    for (const [k, [d, i, at]] of [...worst].sort((a, b) => b[1][0] - a[1][0]).slice(0, all ? 99 : 14)) console.log(`  ${k}: ${d.toFixed(1)} at ${i}; ${at.length} pictures${all || at.length < 9 ? `: ${at.join(',')}` : `: ${at[0]}..${at[at.length - 1]}`}`);
  }
  console.log(bad ? `POINTING FAILS in ${bad} lists` : 'POINTING: all ahead');
}
void cross; void norm;
