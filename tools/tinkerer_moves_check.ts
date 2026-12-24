// THE TINKERER'S NEW MOVES, LOOKED THROUGH, every half picture: what passes through what (her wrench, her forearms, her pack's rack and the rocket rack against
// her trunk, head and legs), a foot under the floor or sliding while it stands, a hand or the wrench's end jumping, a knee opened sideways.
//   node --import tsx tools/tinkerer_moves_check.ts [move ...]
import { add, cross, dot, len, lerp3, mul, norm, sub, trunkOf } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { TINKERER_BODY as B } from '../src/dev/sculpt_tinkerer';
import { D, FR, MOVES, POD_R, podFrame, stateAt, tipOf, wrenchOf } from '../src/art/tinkerer_moves_anew';
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(MOVES);
let all = 0;
/** How deep `p` is in an oblong of half-lengths `h` along `r` (over 0: in it). */
const within = (p: V3, c: V3, r: readonly V3[], h: readonly number[]): number => { const v = sub(p, c), e = Math.hypot(...r.map((a, i) => dot(v, a) / h[i])); return (1 - e) * Math.min(...h); };
const nearSeg = (p: V3, a: V3, z: V3): number => { const w = sub(z, a), k = Math.max(0, Math.min(1, dot(sub(p, a), w) / dot(w, w))); return len(sub(p, add(a, mul(w, k)))); };
for (const n of names) {
  const m = MOVES[n], worst = new Map<string, [number, number]>(), last = (m.round ? m.n : m.n - 1) * 2;
  const note = (k: string, v: number, f: number): void => { if (v > (worst.get(k)?.[0] ?? 0)) worst.set(k, [v, f]); };
  let was: { l: V3; r: V3; tip: V3; aL: V3; aR: V3; f: number } | null = null;
  for (let j = 0; j <= last; j++) {
    const { s, q } = stateAt(m, (j / 2) * FR), f = j / 2, w = wrenchOf(s, q), tip = tipOf(s, q), trunk = trunkOf(B, s), head = [B.headR[0], B.headR[1] * 1.1, B.headR[2]];
    const inBody = (p: V3, pad: number): number => Math.max(...trunk.map((t) => within(p, t.c, t.r, t.h.map((x) => x + pad))));
    // (the wrench: from outside her fist to its jaw, two and a half thick at the jaw)
    for (let i = 3; i <= 10; i++) { const p = add(w.c, mul(w.way, i * 1.85)), jaw = i > 7 ? 1.6 : 0.6; note('wrench in trunk', inBody(p, 0.4 + jaw * 0.5), f); note('wrench in head', within(p, s.head, s.face, head.map((x) => x + jaw)), f); for (const [a, z] of [[s.hipL, s.kneeL], [s.kneeL, s.ankleL], [s.hipR, s.kneeR], [s.kneeR, s.ankleR]] as const) note('wrench in leg', 2.6 + jaw - nearSeg(p, a, z), f); note('wrench in left arm', 1.6 + jaw - Math.min(nearSeg(p, s.shoulderL, s.elbowL), nearSeg(p, s.elbowL, s.handL)), f); note('wrench under floor', -(p[2] - jaw) - 0.2, f); }
    for (const [e, h, id] of [[s.elbowL, s.handL, 'left'], [s.elbowR, s.handR, 'right']] as const) for (const k of [0, 0.4, 0.8, 1.1]) { const p = lerp3(e, h, k); note(`${id} forearm in trunk`, inBody(p, 0.8), f); note(`${id} forearm in head`, within(p, s.head, s.face, head.map((x) => x + 1.0)), f); for (const [a, z] of [[s.hipL, s.kneeL], [s.hipR, s.kneeR]] as const) note(`${id} forearm in thigh`, 3.6 - nearSeg(p, a, z), f); }
    if (q.pod > 0.95) { const F = podFrame(s, q), o = 2.15 * POD_R, v = sub(s.head, F.c), x = Math.abs(dot(v, F.x)) - 11, y = -dot(v, F.y) - o - 0.7, z = Math.abs(dot(v, F.z)) - (q.open > 1.5 ? 3 * o : o); note('rack in head', Math.max(x, z) < B.headR[2] ? B.headR[1] - y : 0, f); }
    // (legs through each other; a knee that opens to the side of the way its foot points)
    for (let i = 1; i <= 4; i++) note('legs crossing', 3.2 - nearSeg(lerp3(s.kneeL, s.ankleL, i / 4), s.kneeR, s.ankleR), f);
    for (const [hip, knee, ankle, heel, toe, id] of [[s.hipL, s.kneeL, s.ankleL, s.heelL, s.toeL, 'left'], [s.hipR, s.kneeR, s.ankleR, s.heelR, s.toeR, 'right']] as const) {
      const low = Math.min(heel[2], toe[2]); note(`${id} foot under floor`, -low - 1.95, f);
      const fw = norm([toe[0] - heel[0], toe[1] - heel[1], 0]), out = sub(knee, lerp3(hip, ankle, 0.5)), flat = Math.hypot(out[0], out[1]); if (flat > 3 && Math.abs(toe[2] - heel[2]) < 5) note(`${id} knee off its foot's way`, Math.acos(Math.max(-1, Math.min(1, (out[0] * fw[0] + out[1] * fw[1]) / flat))) / D - 50, f);
    }
    if (was) {
      note('left hand jumps', len(sub(s.handL, was.l)) - 42, f); note('right hand jumps', len(sub(s.handR, was.r)) - 34, f);
      for (const [a, b, id] of [[s.ankleL, was.aL, 'left'], [s.ankleR, was.aR, 'right']] as const) if (a[2] < 2.5 && b[2] < 2.5 && !m.way && !/walk|fall/.test(n)) note(`${id} foot slides`, Math.hypot(a[0] - b[0], a[1] - b[1]) - 0.6, f);
    }
    was = { l: s.handL, r: s.handR, tip, aL: s.ankleL, aR: s.ankleR, f };
    void cross;
  }
  const said = [...worst].filter(([k, [v]]) => v > (/way/.test(k) ? 8 : /slides/.test(k) ? 0.2 : 0.8)); all += said.length;
  console.log(`${n}: ${said.length ? said.map(([k, [v, f]]) => `${k} ${v.toFixed(1)} at ${f}`).join('; ') : 'clear'}`);
}
console.log(`TINKMOVES looked through: ${all} to look at`);
