// THE NECROMANCER ON HER NEW BODY, CHECKED BY NUMBER: npx tsx tools/heroes6_raven_check.ts [-v]
//   every picture of every move: a hand further than its arm, a foot further than its leg, a sole under the floor, the scythe under the floor or through her;
//   her walk: a foot that slides while it stands; THE FORWARD RULE (hands before her chest, the blade within 30 degrees of the way she looks), from each of her eight sides;
//   each blow: its picture, and where its point lands, beside the old one's (necromancer_queen_moves.ts): times, blows and reach stay to the dot;
//   the roll: in every picture the blade's point goes the way she goes; in how many of them one sees her face or a hand, and a boot, from each side;
//   standing: how tall she is, the crown above her head, how much of her is garnet, whether a boot is in sight, from each of her eight sides.
import { SIDES } from '../src/art/heroes6/necromancer';
import { HAFT, RREST, paintRaven, ravenBladeLine, ravenBones, ravenOver, RCANVAS } from '../src/art/heroes6/raven_queen';
import { PACE, RAVEN_MOVES, paintRavenMove, ravenEdgeAt, ravenPose } from '../src/art/heroes6/raven_queen_moves';
import { QUEEN_MOVES, queenEdge } from '../src/art/heroes6/necromancer_queen_moves';
import { add, dot, len, mul, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import type { WuSide } from '../src/art/warrior_up';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[] };
paintWithoutCanvas();
const near = (p: V3, a: V3, b: V3): number => { const ab = sub(b, a), k = Math.max(0, Math.min(1, dot(sub(p, a), ab) / dot(ab, ab))); return len(sub(p, [a[0] + ab[0] * k, a[1] + ab[1] * k, a[2] + ab[2] * k])); };
let bad = 0, all = 0;
for (const [name, m] of Object.entries(RAVEN_MOVES)) {
  const said: Record<string, [number, number][]> = {}, say = (w: string, f: number, v: number): void => { (said[w] ??= []).push([f, v]); };
  for (let f = 0; f < m.n; f++) {
    // (as she goes over: where a place lies then)
    const p = ravenPose(name, f), h = ravenBones(p), lies = ravenOver(p, h)?.lies ?? ((v: V3): V3 => v);
    all++;
    // (at her end nobody holds it any more)
    if (h.short > 0.5 && p.gone < 0.5) say('a hand beyond its arm', f, h.short);
    if (h.lame > 0.6) say('a foot beyond its leg', f, h.lame);
    for (const [an, ft] of [[h.anL, h.ftL], [h.anR, h.ftR]] as const) { const toe = lies(add(an, add(mul(ft[0], 5.4), mul(ft[2], -2.7)))), heel = lies(add(an, add(mul(ft[0], -1.6), mul(ft[2], -2.7)))), z = Math.min(toe[2], heel[2]); if (z < -0.8) say('a sole under the floor', f, z); }
    if (p.thrown) continue;
    const pts: V3[] = [...Array.from({ length: 21 }, (_, i): V3 => add(h.butt, mul(h.way, (HAFT * i) / 20))), ...ravenBladeLine(h.top, h.way, h.blade, p.grow)];
    let z = 9, d = 9;
    for (const q of pts) { z = Math.min(z, lies(q)[2]); for (const [a, b, r] of [[h.pelvis, h.waist, 5], [h.waist, h.neck, 4], [h.neck, h.head, 4]] as [V3, V3, number][]) d = Math.min(d, near(q, a, b) - r); }
    if (z < -2.6) say('the scythe under the floor', f, z);
    if (d < -0.6) say('the scythe in her', f, d);
  }
  for (const [w, fs] of Object.entries(said)) { bad += fs.length; console.log(`${name}: ${w} (${fs.reduce((a, b) => (Math.abs(b[1]) > Math.abs(a) ? b[1] : a), 0).toFixed(1)}): pictures ${fs.map((q) => q[0]).join(' ')}`); }
}
// --- her walk: the floor goes PACE dots back under her in a picture: a foot that stands goes with it
for (const [name, k] of [['run', 1], ['town_walk', 20 / 24]] as const) {
  let worst = 0; const n = RAVEN_MOVES[name].n;
  for (let f = 0; f < n; f++) for (const s of ['l', 'r'] as const) {
    const ball = (g: number): V3 => { const p = ravenPose(name, g), b = ravenBones(p), an = s === 'l' ? b.anL : b.anR, ft = s === 'l' ? b.ftL : b.ftR; return add(an, add(mul(ft[0], 5.4), mul(ft[2], -2.7))); }, a = ball(f), c = ball(f + 1);
    if (a[2] < 0.8 && c[2] < 0.8) worst = Math.max(worst, Math.abs(a[0] - c[0] - PACE * k));
  }
  console.log(`${name}: a foot that stands slides ${worst.toFixed(1)} dots a picture at most`); if (worst > 1.6) bad++;
}
const deg = (y: number, x: number): number => (Math.atan2(y, x) * 180) / Math.PI;
let off = 0, seen = 0;
const say = (w: string, bads: string[]): void => { seen++; if (bads.length) { off++; console.log(`FORWARD ${w}: ${bads.join('; ')}`); } };
const waits = (n: string, f: number, side: WuSide): void => {
  const p = ravenPose(n, f), h = ravenBones(p, side), bads: string[] = [], face = ((p.hy % 360) + 360) % 360, F = face > 180 ? face - 360 : face;
  for (const [w, ha, sh, l] of [['right', h.haR, h.shR, -1], ['left', h.haL, h.shL, 1]] as const) { if (ha[0] - h.ribs[0] < 0) bads.push(`${w} hand ${(h.ribs[0] - ha[0]).toFixed(1)} behind her chest`); const o = l * (ha[1] - sh[1]); if (o > 4.4) bads.push(`${w} hand ${o.toFixed(1)} outside its shoulder`); }
  if (!p.thrown) { const e = ravenBladeLine(h.top, h.way, h.blade, p.grow), a = deg(e[8][1] - e[0][1], e[8][0] - e[0][0]); if (Math.abs(a) > 30) bads.push(`the blade points ${a.toFixed(0)} degrees off`); }
  if (Math.abs(F) > 15) bads.push(`she looks ${F.toFixed(0)} degrees off`);
  if (h.short > 0.5) bads.push(`a hand ${h.short.toFixed(1)} beyond its arm`);
  say(`${n} ${f} ${side}`, bads);
};
for (const side of SIDES) { for (const n of ['stand', 'run', 'town_stand', 'town_walk', 'habit1', 'habit2', 'big_0', 'big_1', 'big_2', 'big_3', 'big_wait']) for (let f = 0; f < RAVEN_MOVES[n].n; f += 2) waits(n, f, side);
for (const n of ['tap1', 'tap2', 'tap3', 'hold', 'roll']) { if (n !== 'tap2' && n !== 'tap3') waits(n, 0, side); waits(n, RAVEN_MOVES[n].n, side); } }
// --- the roll: the blade's way in every picture; what one sees of her
{
  const M = RAVEN_MOVES.roll; let most = 0; const row: string[] = [];
  for (let f = 0; f < M.n; f++) { const p = ravenPose('roll', f), h = ravenBones(p), lies = ravenOver(p, h)?.lies ?? ((v: V3): V3 => v), e = ravenBladeLine(h.top, h.way, h.blade, 0).map(lies), a = deg(e[8][1] - e[0][1], e[8][0] - e[0][0]); most = Math.max(most, Math.abs(a)); if (Math.abs(a) > 30) { off++; console.log(`FORWARD roll ${f}: the blade points ${a.toFixed(0)} degrees off`); } seen++; }
  for (const side of SIDES) {
    let good = 0;
    for (let f = 0; f < M.n; f++) { const d = paintRavenMove('roll', f / 30, side, { dead: 5 }).drawn, n = d.names; let face = 0, hand = 0, boot = 0; d.piece.forEach((q, k) => { if (q < 0) return; const s = n[q]; if (s === 'head') { const [r, g, b] = [0, 1, 2].map((i) => d.px.d[k * 4 + i]); if (r > 150 && g > 130 && r - b < 40 && r > b - 10) face++; } else if (/^(hand|finger|thumb|palm)/.test(s)) hand++; else if (/^(boot|shaft|lace|buckle)/.test(s)) boot++; }); if ((face >= 10 || hand >= 8) && boot >= 12) good++; }
    row.push(`${side} ${good}`);
  }
  console.log(`THE ROLL: ${M.n} pictures; the blade at most ${most.toFixed(0)} degrees off the way she goes; her face or a hand, and a boot, in: ${row.join(', ')}`);
}
// --- the blows: when, and where the point is, hers and the old one's
let far = 0;
for (const n of ['tap1', 'tap2', 'tap3']) {
  const a = RAVEN_MOVES[n], b = QUEEN_MOVES[n], f = a.hit as number, e = ravenEdgeAt(n, f)[8], o = queenEdge(n, f)[8], A = deg(e[1], e[0]);
  const same = a.n === b.n && a.hit === b.hit && a.next === b.next && `${a.cut}` === `${b.cut}`;
  console.log(`${n} lands: the point ${e[0].toFixed(0)} before her, ${A.toFixed(0)} degrees off, ${e[2].toFixed(0)} up; the old one ${o[0].toFixed(0)}, ${deg(o[1], o[0]).toFixed(0)}, ${o[2].toFixed(0)}; times ${same ? 'the same' : 'NOT THE SAME'}`);
  if (!same || Math.abs(len([e[0], e[1], 0]) - len([o[0], o[1], 0])) > 2.5 || Math.abs(A) > 30) far++;
}
for (const n of Object.keys(RAVEN_MOVES)) if (QUEEN_MOVES[n] && (QUEEN_MOVES[n].n !== RAVEN_MOVES[n].n || QUEEN_MOVES[n].hit !== RAVEN_MOVES[n].hit)) { far++; console.log(`${n}: ${RAVEN_MOVES[n].n} pictures, hit ${RAVEN_MOVES[n].hit}; the old one ${QUEEN_MOVES[n].n}, ${QUEEN_MOVES[n].hit}`); }
const W = RCANVAS.w, tall: number[] = [], red: number[] = [];
let boots = 99, crowned = 0;
for (const side of SIDES) {
  const d = paintRaven(RREST, side, { t: 0.1 }).drawn, n = d.names; let her = 0, g = 0, sole = 0, top = 999, bone = 999, boot = 0;
  d.piece.forEach((q, k) => { if (q < 0) return; const s = n[q], y = Math.floor(k / W); if (/^(haft|knot|shoe|peg|wire|rag|blade|edge|skull|beak|jaw|socket|slit|soul)/.test(s)) return; her++; if (/^(dress|bodice|under|sleeve|cuff)/.test(s)) g++; if (/^(boot|shaft|lace|buckle)/.test(s)) { boot++; sole = Math.max(sole, y); } if (s === 'head') top = Math.min(top, y); if (/^bone\d/.test(s)) bone = Math.min(bone, y); });
  tall.push(sole - top + 1); red.push((100 * g) / her); boots = Math.min(boots, boot); crowned = Math.max(crowned, top - bone);
  if (process.argv.includes('-v')) console.log(`${side}: sole to head ${sole - top + 1}, crown ${top - bone} above, garnet ${((100 * g) / her).toFixed(0)} of 100, boots ${boot} dots`);
}
const mean = (v: number[]): number => v.reduce((a, b) => a + b, 0) / v.length;
console.log(`STANDING: ${mean(tall).toFixed(0)} dots from sole to head on the picture (${Math.min(...tall)} to ${Math.max(...tall)}), her crown at most ${crowned} above; garnet ${mean(red).toFixed(0)} of 100 (${Math.min(...red).toFixed(0)} to ${Math.max(...red).toFixed(0)}); boots at least ${boots} dots from every side`);
console.log(`FORWARD RULE: ${seen} poses, ${off} off`);
console.log(`RAVEN CHECK: ${all} pictures, ${bad} faults; ${far} blows or times off the old ones`);
