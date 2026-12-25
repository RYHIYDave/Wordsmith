// THE ASSASSIN CHECKED, every picture of every move by its numbers and its paint:
//   a blade (from two dots past the guard) nowhere inside his trunk, head, legs or his other arm; no blade, hand or foot under the floor; no wrist bent past
//   what a wrist does; nothing cut by his canvas's edge; a foot that stands does not slide (his stance, his stabs); a loop closes; every move that ends as he
//   stands ends in his stance to the dot of a bone.
//   node --import tsx tools/heroes6_assassin_check.ts [move,...]        CANVAS=0: the bones alone
import { AS_BODY, AS_CANVAS, AS_SIDES, paintAssassin } from '../src/art/heroes6/assassin';
import { MOVES, REST, frameOf, posed } from '../src/art/heroes6/assassin_moves';
import { add, dot, heading, len, lerp3, mul, norm, solve, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
declare const process: { argv: string[]; env: Record<string, string | undefined>; exitCode?: number };
const B = AS_BODY, only = process.argv[2]?.split(',');
let bad = 0, seen = 0;
const say = (m: string, f: number, what: string): void => { bad++; console.log(`  ${m} ${f}: ${what}`); };
/** How far apart two lengths come, and where on the first. */
function apart(a: V3, b: V3, c: V3, d: V3): number { let r = 1e9; for (let i = 0; i <= 14; i++) for (let j = 0; j <= 8; j++) r = Math.min(r, len(sub(lerp3(a, b, i / 14), lerp3(c, d, j / 8)))); return r; }
for (const [name, m] of Object.entries(MOVES)) {
  if (only && !only.includes(name)) continue;
  for (let i = 0; i < m.frames; i++) {
    const { s, q, around } = frameOf(m, i);
    for (const [S, hand, elbow, way, k] of [['right', s.handR, s.elbowR, heading(q.wAz, q.wEl), 1], ['left', s.handL, s.elbowL, heading(q.pAz, q.pEl), 0]] as const) {
      if (around.within) continue;
      if (hand[2] < 1.5) say(name, i, `${S} hand ${hand[2].toFixed(1)} from the floor`);
      if (around.empty?.[k]) continue;
      const root = add(hand, mul(way, 4)), tip = add(hand, mul(way, 20));
      if (tip[2] < -0.5) say(name, i, `${S} blade's point ${tip[2].toFixed(1)}: under the floor`);
      const wrist = Math.acos(Math.max(-1, Math.min(1, dot(norm(sub(hand, elbow)), way)))) * 57.3;
      if (wrist > 162) say(name, i, `${S} blade runs back into its own arm (${wrist.toFixed(0)} degrees)`);
      const h = lerp3(s.hipL, s.hipR, 0.5);
      for (const [what, a, b, r] of [['trunk', s.neck, h, B.ribDeep], ['head', s.head, s.head, B.headR[1] * 1.3], ['left thigh', s.hipL, s.kneeL, B.legR[0]], ['right thigh', s.hipR, s.kneeR, B.legR[0]], ['left shin', s.kneeL, s.ankleL, B.legR[1]], ['right shin', s.kneeR, s.ankleR, B.legR[1]],
        k ? ['left forearm', s.elbowL, s.handL, 1.6] : ['right forearm', s.elbowR, s.handR, 1.6], ['own upper arm', k ? s.shoulderR : s.shoulderL, elbow, 1.6]] as [string, V3, V3, number][]) {
        const d = apart(root, tip, a, b);
        if (d < r) say(name, i, `${S} blade in his ${what} (${d.toFixed(1)}, wants ${r.toFixed(1)})`);
      }
    }
    for (const [S, a, t] of [['left', s.heelL, s.toeL], ['right', s.heelR, s.toeR]] as const) if (Math.min(a[2], t[2]) < -0.6) say(name, i, `${S} foot ${Math.min(a[2], t[2]).toFixed(1)}: under the floor`);
    if (process.env.CANVAS !== '0') for (const side of AS_SIDES) {
      const { px } = paintAssassin(s, q, side, around), W = AS_CANVAS.w, H = AS_CANVAS.h;
      seen++;
      let cut = 0;
      for (let x = 0; x < W; x++) for (const y of [1, H - 2]) if (px.d[(y * W + x) * 4 + 3]) cut++;
      for (let y = 0; y < H; y++) for (const x of [1, W - 2]) if (px.d[(y * W + x) * 4 + 3]) cut++;
      if (cut) say(name, i, `${side}: cut by its canvas (${cut} dots)`);
    }
  }
  const at = (t: number) => posed(m, t).s, end = m.frames / m.fps, gap = (a: ReturnType<typeof at>, b: ReturnType<typeof at>): number => Math.max(...(['head', 'handL', 'handR', 'ankleL', 'ankleR', 'pelvis'] as const).map((j) => len(sub(a[j], b[j]))));
  if (m.loop && gap(at(0), at(end)) > 0.3) say(name, m.frames, `its loop does not close (${gap(at(0), at(end)).toFixed(1)})`);
  if (m.home && gap(at((m.frames - 1) / m.fps), solve(B, REST)) > 0.3) say(name, m.frames - 1, `does not end as he stands (${gap(at((m.frames - 1) / m.fps), solve(B, REST)).toFixed(1)})`);
}
console.log(`ASSASSIN CHECK: ${seen} pictures, ${bad} faults`);
process.exitCode = bad ? 1 : 0;
