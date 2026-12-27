// THE CLERIC'S MOVES CHECKED by numbers, every half picture of every move: npx tsx tools/heroes6_cleric_check.ts
//   IRON IN HER, CHAIN IN HER: the flail's middle or a point of the chain inside her trunk, her head or her skirt's body; UNDER THE FLOOR; A FOOT SLIDES (a sole on
//   the floor that goes on, in a move the game does not carry); A JUMP: from one move's last picture to the first of what follows it.
import { CLERIC as B } from '../src/art/heroes6/cleric_anew';
import { FR, MOVES, UNITS, WHIRL_STRIDE, poseOf } from '../src/art/heroes6/cleric_moves';
import { add, dot, len, lerp3, mul, sub, trunkOf } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
let bad = 0;
const say = (t: string): void => { bad++; console.log(t); };
for (const m of Object.values(MOVES)) {
  const seen = new Map<string, number[]>();
  const note = (k: string, f: number): void => { const l = seen.get(k); if (l) l.push(f); else seen.set(k, [f]); };
  for (let f = 0; f <= m.frames - 1; f += 0.5) {
    const p = poseOf(m, f * FR), s = p.s, solids = trunkOf(B, s);
    const deep = (q: V3, pad: number): boolean => solids.some((o) => { const d = sub(q, o.c); return Math.hypot(dot(d, o.r[0]) / (o.h[0] + pad), dot(d, o.r[1]) / (o.h[1] + pad), dot(d, o.r[2]) / (o.h[2] + pad)) < 1; }) || len(sub(q, s.head)) < 4.5 + pad;
    const hips = lerp3(s.hipL, s.hipR, 0.5), knees = lerp3(s.kneeL, s.kneeR, 0.5);
    const skirt = (q: V3, r: number): boolean => { const a = sub(knees, hips), u = dot(sub(q, hips), a) / dot(a, a); return u > 0 && u < 1.2 && len(sub(q, add(hips, mul(a, u)))) < r; };
    if (deep(p.iron, 3.5) || skirt(p.iron, 9)) note('IRON IN HER', f);
    let n = 0;
    p.chain.forEach((q, i) => { if (i > 0) for (const k of [0.25, 0.5, 0.75, 1]) { const w = lerp3(p.chain[i - 1], q, k); if (len(sub(w, s.handR)) > 4 && deep(w, 0)) n++; } });
    if (n) note('CHAIN IN HER', f);
    if (p.iron[2] < 4) note('IRON UNDER THE FLOOR', f);
    for (const [a, b] of [[s.toeL, s.heelL], [s.toeR, s.heelR]]) if (Math.min(a[2], b[2]) < -0.9) note('A FOOT UNDER THE FLOOR', f);
    if (f >= 1 && !['run', 'town_walk', 'hold_walk', 'roll'].includes(m.name)) {
      // (as she walks under her flying iron the floor goes back under her: so much a picture)
      const goes: V3 = [m.name.startsWith('big_walk') ? (WHIRL_STRIDE * UNITS) / 24 : 0, 0, 0], w0 = poseOf(m, (f - 1) * FR).s, w = { toeL: sub(w0.toeL, goes), heelL: sub(w0.heelL, goes), toeR: sub(w0.toeR, goes), heelR: sub(w0.heelR, goes) };
      for (const [a, b, h, k] of [[s.toeL, w.toeL, s.heelL, w.heelL], [s.toeR, w.toeR, s.heelR, w.heelR]] as const) if (a[2] < 0.35 && b[2] < 0.35 && h[2] < 1.2 && k[2] < 1.2 && len(sub(a, b)) > 1.6 && len(sub(h, k)) > 1.6) note('A FOOT SLIDES', f);
    }
  }
  for (const [k, l] of seen) say(`${m.name}: ${k}: ${l.join(' ')}`);
}
const NEXT: [string, number, string, number][] = [['stand', 0, 'tap1', 0], ['tap1', 13, 'tap2', 0], ['tap2', 13, 'tap3', 0], ['tap1', 22, 'stand', 0], ['tap2', 22, 'stand', 0], ['tap3', 22, 'stand', 0], ['stand', 0, 'hold', 0], ['hold', 8, 'hold_on', 0], ['hold_on', 0, 'hold_end', 0], ['hold_end', 22, 'stand', 0], ['roll', 13, 'stand', 0], ['stand', 0, 'big_in', 0], ['big_in', 24, 'big_1', 0], ['big_1', 0, 'big_2in', 0], ['big_2in', 11, 'big_2', 11], ['big_2', 0, 'big_3in', 0], ['big_3in', 11, 'big_3', 11], ['big_3', 0, 'big_go', 0], ['big_go', 17, 'big_end', 0], ['big_end', 18, 'stand', 0], ['stand_coals', 54, 'stand', 0], ['stand_chain', 38, 'stand', 0], ['struck_f', 11, 'stand', 0], ['struck_b', 11, 'stand', 0]];
for (const [a, f, b, g] of NEXT) {
  const p = poseOf(MOVES[a], f * FR), q = poseOf(MOVES[b], g * FR), far = Math.max(...(['pelvis', 'neck', 'handL', 'handR', 'ankleL', 'ankleR', 'kneeL', 'kneeR'] as const).map((j) => len(sub(p.s[j], q.s[j])))), iron = len(sub(p.iron, q.iron));
  if (far > 1.5 || iron > 3) say(`A JUMP: ${a} ${f} -> ${b} ${g}: joints ${far.toFixed(1)}, iron ${iron.toFixed(1)}`);
}
console.log(`CLERIC CHECK: ${Object.keys(MOVES).length} moves, ${bad} to look at`);
