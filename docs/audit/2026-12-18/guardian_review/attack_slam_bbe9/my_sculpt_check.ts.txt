import { jointsOf, clubHead, THIGH, SHIN, trunkOf } from '/tmp/claude-0/s/798812822521/scratchpad/src_g5/src/art/brute2_sculpt';
import { GD_CLIPS, poseAt } from '/tmp/claude-0/s/798812822521/scratchpad/src_g5/src/art/brute2_moves';
type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V3): V3 => mul(a, 1 / len(a));
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const D = Math.PI / 180;
const c = GD_CLIPS.attack;
let prev: V3 | null = null;
let worstLeg = 0, toesUnder = 0, outside = 0, maxTurn = 0;
const rows: string[] = [];
for (let i = 0; i < c.frames; i++) {
  const q: any = poseAt(c, i / c.fps);
  const J = jointsOf(q);
  // legs
  const legs = [1, -1].map((s) => len(sub(J.leg[s as 1 | -1].ankle, J.leg[s as 1 | -1].hip)));
  worstLeg = Math.max(worstLeg, ...legs);
  // toes: claw tips per the sculpt's own foot
  let minToe = 99;
  for (const s of [1, -1]) {
    const ankle = (s > 0 ? q.footL : q.footR) as V3;
    const toe = s > 0 ? q.toeL : q.toeR;
    const pitch = toe * 50 * D;
    const fx = norm([Math.cos(pitch), s * 0.22, -Math.sin(pitch)]);
    const fu = norm([Math.sin(pitch), 0, Math.cos(pitch)]);
    const fl = norm(cross(fu, fx));
    const heel = add(ankle, [-2.6, 0, -2.6]);
    const mid = add(heel, add(mul(fx, 6), mul(fu, 0.6)));
    for (const k of [-1, 0, 1]) {
      const root = add(add(mid, mul(fx, 5.4)), mul(fl, k * 3));
      const tip = add(add(root, mul(fx, 4 - Math.abs(k) * 0.8)), mul(fu, -0.8));
      const claw = add(add(tip, mul(fx, 2.4)), mul(fu, -1.0));
      // the toe's own bottom: tip minus its radius ~1.6
      minToe = Math.min(minToe, tip[2] - 1.6, claw[2]);
    }
    minToe = Math.min(minToe, heel[2] + 1.2 - 3); // heel ellipsoid bottom
  }
  if (minToe < -0.5) toesUnder++;
  // hand roll (right arm = arm[-1])
  const A = J.arm[-1];
  const fa = norm(sub(A.fist, A.elbow));
  const up = sub(A.top, A.elbow);
  const b = norm(sub(up, mul(fa, dot(up, fa))));
  const cl = norm(q.club as V3);
  const t = norm(sub(cl, mul(fa, dot(cl, fa))));
  const th = Math.atan2(dot(cross(b, t), fa), dot(b, t)) / D;
  if (th < -85 || th > 90) outside++;
  // test's back-of-hand turn
  const ax = norm(sub(fa, mul(cl, dot(fa, cl))));
  const T = trunkOf(q);
  const o = T([0, 0, 0]);
  const back = norm(cross(cl, ax));
  const loc: V3 = [dot(back, sub(T([1, 0, 0]), o)), dot(back, sub(T([0, 1, 0]), o)), dot(back, sub(T([0, 0, 1]), o))];
  let turn = 0;
  if (prev) turn = Math.acos(Math.max(-1, Math.min(1, dot(prev, loc)))) / D;
  maxTurn = Math.max(maxTurn, turn);
  prev = loc;
  const bendDeg = Math.acos(Math.max(-1, Math.min(1, dot(norm(sub(A.top, A.elbow)), norm(sub(A.fist, A.elbow)))))) / D;
  rows.push(`${i}\tlegs ${legs.map((x) => x.toFixed(2)).join('/')}\ttoe-min-z ${minToe.toFixed(2)}\thand roll ${th.toFixed(0)}\telbow ${bendDeg.toFixed(0)}\tturn ${turn.toFixed(0)}\ttwoHand ${q.twoHand ?? 0}`);
}
console.log(rows.join('\n'));
console.log(`LEG MAX ${worstLeg.toFixed(2)} (limit ${THIGH + SHIN}); toes-under frames ${toesUnder}; hand outside -85..90: ${outside}; biggest turn ${maxTurn.toFixed(0)}`);
