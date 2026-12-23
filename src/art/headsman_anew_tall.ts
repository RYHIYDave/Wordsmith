// THE HEADSMAN PAINTED ANEW, MADE TALL: today's bones (art/headsman2.ts) end at the crown where his pointed hood went on for a head and a half. With
// the peak hanging, that height is given back to HIM: a third more leg below the knee, a longer back, a neck, broad shoulders, longer arms. HIS HANDS
// STAY WHERE HIS MOVES PUT THEM, so the axe, its reach and its times are today's to the dot; his feet stand where they stood; the body rises
// between the two, and where an arm would not reach, the back bends to it.
import { H2_BODY as B } from './headsman2';
import { H2_READY } from './headsman2_moves';
import { about, add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { Bones, Rot, Skeleton, V3 } from './skeleton';

const SHIN = 1 / 3, BACK = 1.25, NECK = 4.2, WIDE = 1.12;
const UPPER = B.upperArm * 1.13, FORE = B.foreArm * 1.13, SHANK = B.shank * (1 + SHIN), THIGH = B.thigh;
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v)), soft = (v: number): number => { const k = clamp(v); return k * k * (3 - 2 * k); };
/** The middle joint and the end of a limb from `a` toward `to`, bent the way `pole`. */
function bent(a: V3, to: V3, l1: number, l2: number, pole: V3): { mid: V3; end: V3 } {
  const d = sub(to, a), n = norm(d, [0, 0, -1]), L = clamp(len(d), Math.abs(l1 - l2) + 0.5, l1 + l2 - 0.15), x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const p = norm(sub(pole, mul(n, dot(pole, n))), norm(cross(n, [0.2, 0.9, 0.3])));
  return { mid: add(add(a, mul(n, x)), mul(p, h)), end: add(a, mul(n, L)) };
}
const away = (a: V3, m: V3, e: V3): V3 => { const n = norm(sub(e, a), [0, 0, -1]), d = sub(m, a); return sub(d, mul(n, dot(d, n))); };

/** `held`: how much his left hand is left to his moves (0: it is only his guard's, and closes on his belt at the side of the hip). */
export function leftHeld(q: Bones): number {
  if (q.lhIn !== H2_READY.lhIn) return 1;
  return soft((Math.hypot(q.lhx - H2_READY.lhx, q.lhy - H2_READY.lhy, q.lhz - H2_READY.lhz) - 1) / 9);
}
/** `onL`, `onR`: how much each hand is on the haft (1 closed on it, 0 well away from it). */
export function tall(s: Skeleton, q: Bones, onL: number, onR: number): Skeleton {
  const [, hl0, hu] = s.hips, down = soft(1 - (Math.min(s.ankleL[2], s.ankleR[2]) - B.ankle - 3) / 16);
  // how far the shins lift him (standing: as far as both feet and both bent knees allow)
  const lift = mul(add(sub(s.kneeL, s.ankleL), sub(s.kneeR, s.ankleR)), SHIN * 0.5), up0: V3 = [lift[0] * 0.25, lift[1] * 0.25, Math.max(0, lift[2])];
  const stand = (k: number): boolean => (['L', 'R'] as const).every((S) => len(sub(add(S === 'L' ? s.hipL : s.hipR, mul(up0, k)), S === 'L' ? s.ankleL : s.ankleR)) < (THIGH + SHANK) * 0.985);
  let lo = 0, hi = 1;
  if (!stand(1)) { for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (stand(m)) lo = m; else hi = m; } } else lo = 1;
  const build = (raise: number, tilt: number, axis: V3): { sh: (S: 'L' | 'R') => V3; o: Record<string, unknown>; miss: number } => {
    const pel0 = add(s.pelvis, mul(up0, raise * lo)), turn = (v: V3): V3 => (tilt ? about(v, axis, tilt) : v);
    const spine = (p: V3): V3 => add(pel0, turn(mul(sub(p, s.pelvis), BACK))), rot = (r: Rot): Rot => r.map(turn) as unknown as Rot;
    const neck = spine(s.neck), chest = rot(s.chest), top = (p: V3): V3 => add(neck, add(turn(sub(p, s.neck)), mul(chest[2], NECK)));
    // (in the air there is no floor to rise from: he hangs by his hands, and it is his feet that go out further)
    const drop = mul(sub(add(s.neck, mul(up0, raise * lo)), neck), 1 - down), D = (p: V3): V3 => add(p, drop);
    const sh = (S: 'L' | 'R'): V3 => { const p = sub(S === 'L' ? s.shoulderL : s.shoulderR, s.neck), side = dot(p, s.chest[1]); return D(add(neck, turn(add(p, mul(s.chest[1], side * (WIDE - 1)))))); };
    const hipD = add(mul(up0, raise * lo), drop);
    const o: Record<string, unknown> = { pelvis: D(pel0), waist: D(spine(s.waist)), ribs: D(spine(s.ribs)), back: D(spine(s.back)), neck: D(neck), skull: D(top(s.skull)), head: D(top(s.head)), belly: rot(s.belly), chest, upper: rot(s.upper), hipL: add(s.hipL, hipD), hipR: add(s.hipR, hipD) };
    let miss = 0;
    miss = Math.max(-1, len(sub(s.handR, sh('R'))) - (UPPER + FORE) * 0.985 - (1 - onR) * 40, len(sub(s.handL, sh('L'))) - (UPPER + FORE) * 0.985 - (1 - onL) * 40);
    return { sh, o, miss };
  };
  // (an arm that would not reach: the back bends to the haft, and only then does he stand less high)
  const mid = lerp3(s.handR, s.handL, onL / Math.max(0.01, onL + onR)), reachTo = sub(mid, s.neck), axis = norm(cross(sub(s.neck, s.pelvis), reachTo), hl0);
  let g = build(1, 0, axis);
  if (g.miss > 0) {
    let a = 0, b = 34;
    if (build(1, b, axis).miss <= 0) for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (build(1, m, axis).miss > 0) a = m; else b = m; }
    g = build(1, b, axis);
    if (g.miss > 0) { let u = 0, v = 1; for (let i = 0; i < 12; i++) { const m = (u + v) / 2; if (build(m, b, axis).miss > 0) v = m; else u = m; } g = build(u, b, axis); }
  }
  const o = { ...s, ...g.o } as unknown as Record<string, unknown>, drop = sub(o.hipL as V3, add(s.hipL, mul(up0, lo)));
  for (const S of ['L', 'R'] as const) {
    const hip = o[`hip${S}`] as V3, k0 = s[`knee${S}`], a0 = s[`ankle${S}`], h0 = s[`hip${S}`], pole = away(h0, k0, a0);
    // (in the air: the shin goes on past where today's foot was)
    const hung = add(add(k0, drop), mul(sub(a0, k0), 1 + SHIN)), want = lerp3(hung, a0, down), r = bent(hip, want, THIGH, SHANK, len(pole) > 0.4 ? pole : s.hips[0]), by = sub(r.end, a0);
    o[`knee${S}`] = r.mid; o[`ankle${S}`] = r.end; o[`heel${S}`] = add(s[`heel${S}`], by); o[`toe${S}`] = add(s[`toe${S}`], by);
    const sh = g.sh(S), hand0 = s[`hand${S}`], on = S === 'L' ? onL : onR;
    let hand = add(hand0, mul(sub(sh, s[`shoulder${S}`]), 0.8 * (1 - on))), elbow = away(s[`shoulder${S}`], s[`elbow${S}`], hand0);
    // (both hands on the haft, longer arms would stick their elbows out level: they hang)
    elbow = add(norm(elbow, mul(s.hips[0], -1)), [0, 0, -1.1 * onL * onR]);
    if (S === 'L' && on < 1) {
      // HIS LEFT HAND, when it has nothing to do: closed on his belt at the side of the hip, the elbow out behind
      const h = Math.max(on, leftHeld(q)), belt = add(add(add(o.pelvis as V3, mul(hu, B.waist * 0.5)), mul(hl0, 12.4)), mul(s.hips[0], 1.8));
      hand = lerp3(belt, hand, h); elbow = lerp3(add(mul(hl0, 1), mul(s.hips[0], -0.85)), norm(elbow, hl0), h);
    }
    const a = bent(sh, hand, UPPER, FORE, elbow);
    o[`shoulder${S}`] = sh; o[`elbow${S}`] = a.mid; o[`hand${S}`] = on > 0.999 ? hand0 : a.end;
  }
  return o as unknown as Skeleton;
}
