// THE CANNONEER'S ARMS, MEASURED in every picture of every one of his moves and from all eight sides (the owner, 2 Jan 2027: “No there’s so much clipping and the second shot sends like shoulder into his chest”).
//   npx tsx tools/first/cannoneer_arms.ts [-v] [-s] [move ...]      `-v`: every picture's numbers; `-s`: one line a move
// IN THE BONES, and in the flesh as it is painted (the skins of art/first/cannoneer.ts themselves, not eggs put in their place):
//   off     a shoulder from its place on the rib cage (the place it has as he stands, carried along with his chest): at most a hand's breadth, 5 dots
//   across  an upper arm swung over his own breast: how far past straight ahead, degrees, as far as it is level at all; a man as broad as he is does not get past ACROSS
//   behind  an upper arm swung back past BEHIND degrees from hanging down: no shoulder does
//   rod     an elbow nearer than 12 degrees to straight
//   fold    an elbow shut past FOLD degrees: on arms as thick as his forearm and upper arm are then one lump
//   sunk    how deep the flesh of his arm is in something else, dots: the upper arm (from a third down) and the forearm in his trunk, his head and beard, his kegs, the gun. Flesh gives: SINK, a third of his forearm's thickness, is allowed (as he stands: 3.5)
//   grip    the hand from what it holds; and the forearm along the bar and not across it: nearer than 27 degrees to its line his wrist would have to break, and the gun's rear stands in his forearm
// SEEN from each of the eight sides, by what of him stands before what:
//   ball    a shoulder with no arm to it, on his chest or at the edge of him: his upper arm points at the eye or away from it, and hardly anything of it below the elbow is to be seen
//             (as he stands and runs, which the owner has said yes to: 9 dots from shoulder to elbow with 15 of 100 of the forearm seen, 8 with 20, his right arm straight from the front; less of both is a ball)
//   beard   an arm or a hand before his face
//   hole    a free fist seen along the bar that is not in it
//   heap    from behind him (the eye at his chest's back, whichever way he is turned): of an arm that is seen, more than half lies before his kegs; or, from straight behind and most of it seen (not at work before him), it does not stand out at least
//             3 dots past the kegs on its own side (left of them his left, right of them his right): kegs and arm are then one brown heap
import { CF_GUN, cfIron, gunR } from '../../src/art/first/cannoneer_bones';
import type { CfMove, CfPosed } from '../../src/art/first/cannoneer_bones';
import { CF_CANVAS, CF_SIDES, buildCf } from '../../src/art/first/cannoneer';
import { CF_SPIN } from '../../src/art/first/cannoneer_dummy';
import { CF_BLOWS, posed } from '../../src/art/first/cannoneer_moves';
import { CF_MOVES } from '../../src/art/first/cannoneer_stands';
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { stage } from '../../src/art/skin';
import { turnedStage } from '../../src/art/warrior_up';
import { paintWithoutCanvas } from '../../tests/helpers';
paintWithoutCanvas();
export const ACROSS = 25, BEHIND = 50, SINK = 4.6, OFF = 5, FOLD = 138, BALL = [9.5, 0.12] as const;
const DEG = 180 / Math.PI, ALL: Record<string, CfMove> = { ...CF_MOVES, ...CF_BLOWS };
export type Tri = readonly [V3, V3, V3];
type R3 = readonly [V3, V3, V3];
const into = (r: R3, v: V3): V3 => [dot(r[0], v), dot(r[1], v), dot(r[2], v)];
/** How far a point is from a skin: less than nothing outside it (the winding of the skin round it says which). */
export function inside(p: V3, T: readonly Tri[], far = 12): number {
  let w = 0, d2 = far * far;
  for (const [a, b, c] of T) { const g = piece(p, a, b, c); w += g[0]; if (g[1] < d2) d2 = g[1]; }
  return Math.abs(w) > 2 * Math.PI ? Math.sqrt(d2) : -Math.sqrt(d2);
}
/** One piece of a skin: how much of all round him it fills for that point, and how far it is (squared). */
export function piece(p: V3, a0: V3, b0: V3, c0: V3): [number, number] {
  const a = sub(a0, p), b = sub(b0, p), c = sub(c0, p), la = len(a), lb = len(b), lc = len(c), w = 2 * Math.atan2(dot(a, cross(b, c)), la * lb * lc + dot(a, b) * lc + dot(b, c) * la + dot(c, a) * lb);
  const e0 = sub(b, a), e1 = sub(c, a), d = dot(e0, e0), e = dot(e0, e1), f = dot(e1, e1), g = -dot(e0, a), h = -dot(e1, a), det = d * f - e * e; let u = 0, v = 0;
  if (det > 1e-9) { u = (f * g - e * h) / det; v = (d * h - e * g) / det; if (u >= 0 && v >= 0 && u + v <= 1) { const n = add(a, add(mul(e0, u), mul(e1, v))); return [w, dot(n, n)]; } }
  let best = 1e9; for (const [x, y] of [[a, b], [b, c], [c, a]] as const) { const q = sub(y, x), k = Math.max(0, Math.min(1, -dot(x, q) / (dot(q, q) || 1))), n = add(x, mul(q, k)), m = dot(n, n); if (m < best) best = m; }
  return [w, best];
}
const PLACE: Record<'L' | 'R', V3> = (() => { const s = posed(CF_MOVES.stand, 0).s; return { L: into(s.chest, sub(s.shoulderL, s.ribs)), R: into(s.chest, sub(s.shoulderR, s.ribs)) }; })();
export const placeOf = (s: CfPosed['s'], S: 'L' | 'R'): V3 => add(s.ribs, add(mul(s.chest[0], PLACE[S][0]), add(mul(s.chest[1], PLACE[S][1]), mul(s.chest[2], PLACE[S][2]))));
export interface Said { f: number; what: string; who: string; by: number; side?: string }
/** All that is wrong with his arms in a picture of a move. */
export function wrong(m: CfMove, f: number, seen = true): { out: Said[]; n: Record<string, number> } {
  const p = posed(m, f), s = p.s, b = buildCf(p, 3), names = b.parts(), out: Said[] = [], n: Record<string, number> = {};
  const T = new Map<string, Tri[]>(); for (const t of b.tris) { const k = names[t.g]; let l = T.get(k); if (!l) T.set(k, (l = [])); l.push(t.p); }
  const of = (...k: string[]): Tri[] => k.flatMap((x) => T.get(x) ?? []);
  const say = (what: string, who: string, by: number, side?: string): void => { out.push({ f, what, who, by, side }); };
  const kegs = [0, 1, 2].map((i) => of(`keg${i}`)), things: [string, Tri[]][] = [['trunk', of('shirt')], ['seat', of('seat')], ['head', of('face')], ['beard', of('beard')], ...kegs.map((k, i) => [`keg${i}`, k] as [string, Tri[]])];
  for (const S of ['L', 'R'] as const) {
    const sd = S === 'L' ? 1 : -1, sh = S === 'L' ? s.shoulderL : s.shoulderR, el = S === 'L' ? s.elbowL : s.elbowR, ha = S === 'L' ? s.handL : s.handR, u = norm(sub(el, sh)), w = norm(sub(ha, el)), c = into(s.chest, u);
    const off = len(sub(sh, placeOf(s, S))); n[`off${S}`] = off; if (off > OFF) say('off', S, off);
    const level = Math.hypot(c[0], c[1]), across = level > 0.45 ? -Math.atan2(c[1] * sd, c[0]) * DEG : -90; n[`across${S}`] = level > 0.45 ? across : NaN; if (across > ACROSS && across < 120) say('across', S, across);
    const behind = Math.asin(Math.max(-1, Math.min(1, -c[0]))) * DEG; n[`behind${S}`] = behind; if (behind > BEHIND) say('behind', S, behind);
    const bend = Math.acos(Math.max(-1, Math.min(1, dot(u, w)))) * DEG; n[`bend${S}`] = bend; if (bend < 12) say('rod', S, bend); if (bend > FOLD) say('fold', S, bend);
    // (the bones of it, as thick as he is painted there)
    const at: [V3, number, string][] = [[lerp3(sh, el, 0.45), 7.4, 'upper'], [lerp3(sh, el, 0.72), 6.8, 'upper'], [el, 5.6, 'elbow'], [lerp3(el, ha, 0.22), 7.4, 'fore'], [lerp3(el, ha, 0.45), 7.0, 'fore'], [lerp3(el, ha, 0.7), 5.8, 'fore']];
    let worst = -99, where = '';
    for (const [name, t] of things) { if (!t.length) continue; for (const [q, r, k] of at) { const d = inside(q, t) + r * (k === 'upper' && name === 'trunk' ? 0.55 : 0.8); if (d > worst) { worst = d; where = `${k} in ${name}`; } } }
    for (const [q, r, k] of at) { const g = sub(q, p.gun.p), x = dot(g, p.gun.u), d = Math.min(x > CF_GUN.mouth - 4 || x < CF_GUN.butt ? Math.min(CF_GUN.mouth - x, x - CF_GUN.butt) : 99, len(sub(g, mul(p.gun.u, x))) < 1e-6 ? 9 : cfIron(x) - len(sub(g, mul(p.gun.u, x)))) + r * 0.8; if (d > worst) { worst = d; where = `${k} in gun`; } }
    n[`sunk${S}`] = worst; if (worst > SINK) say(`sunk ${where}`, S, worst);
    const g = S === 'L' ? p.gripL : p.gripR, bar: V3 | null = Array.isArray(g) ? (g as unknown as V3) : 'over' in (g as object) ? (g as { u: V3 }).u : null, onGun = bar !== null && (Math.abs(gunR(p.gun, ha)) < 4 && dot(sub(ha, p.gun.p), p.gun.u) > -7 && dot(sub(ha, p.gun.p), p.gun.u) < CF_GUN.mouth);
    if (onGun && bar) { const a = Math.acos(Math.min(1, Math.abs(dot(norm(bar), w)))) * DEG; n[`wrist${S}`] = a; if (a < 27) say('grip along the bar', S, a); }
    else if (seen && Array.isArray(g)) for (const side of CF_SIDES) { const e = turnedStage(stage('front', 0, 0), CF_SPIN[side]), k = Math.abs(dot(norm(g as unknown as V3), norm(e.eye))); if (k > 0.8) n[`hole${S}`] = Math.max(n[`hole${S}`] ?? 0, k); }
  }
  if (p.miss > 2) say('grip off', '', p.miss);
  if (!seen) return { out, n };
  // --- as it is seen
  const W = CF_CANVAS.w, H = CF_CANVAS.h, kind = (k: string): number => (/^upperL/.test(k) ? 1 : /^foreL/.test(k) ? 2 : /^upperR/.test(k) ? 3 : /^foreR/.test(k) ? 4 : /^(shirt|traps|strap|belt)/.test(k) ? 5 : /^face/.test(k) ? 6 : /^keg/.test(k) ? 7 : /^gun/.test(k) ? 8 : /^beard/.test(k) ? 9 : 10);
  const tris = b.tris.map((t) => ({ t: t.p, k: kind(names[t.g]) }));
  for (const side of CF_SIDES) {
    const st = turnedStage(stage('front', CF_CANVAS.ax, CF_CANVAS.ay, CF_CANVAS), CF_SPIN[side]), z = new Float32Array(W * H).fill(-1e9), id = new Uint8Array(W * H), alone = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(() => new Uint8Array(W * H));
    for (const { t, k } of tris) {
      const A = st.at(t[0]), B = st.at(t[1]), C = st.at(t[2]), za = st.near(t[0]), zb = st.near(t[1]), zc = st.near(t[2]), D = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]); if (Math.abs(D) < 1e-6) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(A[0], B[0], C[0]) - 0.5)), x1 = Math.min(W - 1, Math.floor(Math.max(A[0], B[0], C[0]) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(A[1], B[1], C[1]) - 0.5)), y1 = Math.min(H - 1, Math.floor(Math.max(A[1], B[1], C[1]) - 0.5));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5 - A[0], py = y + 0.5 - A[1], v = (px * (C[1] - A[1]) - (C[0] - A[0]) * py) / D, w = ((B[0] - A[0]) * py - px * (B[1] - A[1])) / D; if (v < 0 || w < 0 || v + w > 1) continue; const i = y * W + x, q = za + (zb - za) * v + (zc - za) * w; alone[k][i] = 1; if (q > z[i]) { z[i] = q; id[i] = k; } }
    }
    const count = (k: number, of_: Uint8Array): number => { let c = 0; for (let i = 0; i < of_.length; i++) if (of_[i] === k) c++; return c; }, whole = (k: number): number => { let c = 0; const a = alone[k]; for (let i = 0; i < a.length; i++) c += a[i]; return c; };
    for (const S of ['L', 'R'] as const) {
      const sh = S === 'L' ? s.shoulderL : s.shoulderR, el = S === 'L' ? s.elbowL : s.elbowR, [u, fo] = S === 'L' ? [1, 2] : [3, 4], [x, y] = st.at(sh), [ex, ey] = st.at(el), X = Math.round(x), Y = Math.round(y);
      // (the trunk's outline alone, at the shoulder's own height: how far in the shoulder stands)
      let l = W, r = -1; for (let i = 0; i < W; i++) if (Y >= 0 && Y < H && alone[5][Y * W + i]) { l = Math.min(l, i); r = Math.max(r, i); }
      const deep = r < 0 ? -9 : Math.min(X - l, r - X), low = count(fo, id) / Math.max(1, whole(fo)), reach = Math.hypot(ex - x, ey - y);
      const key = `${S}:${side}`; n[`low${key}`] = low; n[`deep${key}`] = deep; n[`reach${key}`] = reach;
      const up = count(u, id), shown = up / Math.max(1, whole(u)); n[`shown${key}`] = shown; if (shown > 0.35 && low < BALL[1] && reach < BALL[0]) say('ball', S, reach, side);
      // (an arm before his face: of the face that would be seen without it)
      let over = 0, all = 0; const fa = alone[6]; for (let i = 0; i < fa.length; i++) if (fa[i]) { all++; if (id[i] === u || id[i] === fo) over++; }
      // (from behind: his arms beside his kegs, not on them)
      const back = -dot(s.chest[0], norm(st.eye)), seenOf = low * whole(fo) + up;
      if (!p.keg && back > 0.5 && seenOf > 60) {
        const kg = alone[7]; let on = 0, kl = W, kr = -1, al = W, ar = -1; for (let i = 0; i < kg.length; i++) { const c = i % W; if (kg[i]) { kl = Math.min(kl, c); kr = Math.max(kr, c); } if (id[i] === u || id[i] === fo) { if (kg[i]) on++; al = Math.min(al, c); ar = Math.max(ar, c); } }
        const out_ = S === 'L' ? kl - al : ar - kr; n[`heap${key}`] = on / seenOf; n[`past${key}`] = out_;
        if (on / seenOf > 0.5) say('heap', S, on / seenOf, side); else if (back > 0.8 && out_ < 3 && seenOf > 0.45 * (whole(u) + whole(fo))) say('heap past', S, out_, side);
      }
      n[`face${key}`] = over / Math.max(1, all); if (all > 40 && over / all > 0.45) say('beard', S, over / all, side);
    }
  }
  return { out, n };
}
if (process.argv[1]?.endsWith('cannoneer_arms.ts')) {
  const a = process.argv.slice(2), v = a.includes('-v'), short = a.includes('-s'), only = a.filter((x) => !x.startsWith('-')); let bad = 0, all = 0; const sum: string[] = [];
  for (const [name, m] of Object.entries(ALL)) {
    if (only.length && !only.includes(name)) continue;
    const last = m.loop ? m.n - 1 : m.n, kinds = new Map<string, { n: number; worst: number; at: string; fs: Set<number> }>(); let wrongPics = 0;
    for (let f = 0; f <= last; f++) {
      const w = wrong(m, f); all++; if (w.out.length) { bad++; wrongPics++; }
      for (const o of w.out) { const k = `${o.what.replace(/ (upper|elbow|fore) in/, ' in')} ${o.who}`.trim(), q = kinds.get(k) ?? { n: 0, worst: 0, at: '', fs: new Set<number>() }; q.fs.add(f); if (!q.n || (['rod', 'ball'].includes(o.what) || o.what.startsWith('grip along') ? o.by < q.worst : o.by > q.worst)) { q.worst = o.by; q.at = `${f}${o.side ? ` ${o.side}` : ''}`; } q.n++; kinds.set(k, q); }
      if (v) console.log(`${name} ${f}: ${['L', 'R'].map((S) => `${S} off ${w.n[`off${S}`].toFixed(1)} across ${Number.isNaN(w.n[`across${S}`]) ? '-' : w.n[`across${S}`].toFixed(0)} bend ${w.n[`bend${S}`].toFixed(0)} sunk ${w.n[`sunk${S}`].toFixed(1)}${w.n[`wrist${S}`] !== undefined ? ` wrist ${w.n[`wrist${S}`].toFixed(0)}` : ''}`).join(' | ')}  ${w.out.map((o) => `${o.what} ${o.who} ${o.by.toFixed(1)}${o.side ? ` ${o.side}` : ''}`).join('; ')}`);
    }
    sum.push(`${name.padEnd(12)} ${String(wrongPics).padStart(3)} of ${String(last + 1).padStart(3)}  ${[...kinds].sort((x, y) => y[1].fs.size - x[1].fs.size).map(([k, q]) => `${k} ${q.fs.size} (${q.worst.toFixed(1)} at ${q.at})`).join(', ')}`);
  }
  if (!v || short) console.log(sum.join('\n'));
  console.log(`ARMS: ${bad} of ${all} pictures wrong`);
}
