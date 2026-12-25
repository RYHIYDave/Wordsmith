// THE CROSSBOWMAN AS HE PICKED HIM (docs/audit/2026-12-24/briefs/monsters-as-picked.md; floor 19): October's own (keep_crossbowmen.ts), PAINTED PROPERLY. His bones, his moves, his
// times, his shield and his bow are the live game's (keep_crossbowmen_moves.ts). New is the painting (picked_solid.ts): the old king's own man: a kettle helm of cold steel, a drained
// grey face in its shade, grey breath; a jack of undyed linen, quilted; the royal blue tabard edged in old gold, the royal swan on breast and back; a heavy crossbow of walnut and
// steel; before him the tall blue shield with the same swan. At rest the bow lies on his shoulder, its prod over the helm; as he aims its
// stock is to his shoulder, level. The palace guards' switch, off (palace_guards.gd).
import { CB, CB_BODY as B, PAVISE, crossbowAt, royalSwan } from './keep_crossbowmen';
import type { Crossbow, LooseHelm, Pavise } from './keep_crossbowmen';
import { CB_DIES, CB_PLANT, CB_RELOAD, CB_RUN, CB_SHOT, CROSSBOWMAN, HELM, LAST_BOLT, STREAK_NEAR, boltInHand, bowAtMove, loadedAt, paviseAtMove, paviseDying } from './keep_crossbowmen_moves';
import { momentOf } from './new_mobs3';
import type { MobMove, Moment } from './new_mobs3';
import type { Picture } from './dead_solid';
import { SIDES } from './dead_solid';
import { CITY_LOOK, M, eyeAt, fist } from './city_picked';
import { TAU, hand, waysOf } from './cult_picked';
import type { F3 } from './cult_picked';
import type { OClip } from './orderly_picked';
import { Figure, add, clamp, cross, dot, hash, len, lerp3, mul, noise, norm, paintPicked, plus, step, sub } from './picked_solid';
import type { V3 } from './picked_solid';

const MOVES: Record<string, MobMove> = { stand: CROSSBOWMAN.stand, walk: CROSSBOWMAN.walk!, attack: CROSSBOWMAN.attack, plant: CROSSBOWMAN.more!.plant as MobMove, reload: CROSSBOWMAN.more!.reload as MobMove, reel: CROSSBOWMAN.reel!, dying: CROSSBOWMAN.dying! };
const leftOf = (way: V3): V3 => norm(cross([0, 0, 1], way), [0, 1, 0]);
/** Two bones to a hand: where the elbow is, toward `hint`. */
function elbowTo(sh: V3, h: V3, hint: V3): V3 {
  const d = sub(h, sh), L = Math.max(0.1, len(d)), w = mul(d, 1 / L), a = B.upperArm, b = B.foreArm, x = clamp((a * a - b * b + L * L) / (2 * L), -a, a), y = Math.sqrt(Math.max(0, a * a - x * x)), n = norm(sub(hint, mul(w, dot(hint, w))), [0, 0, -1]);
  return add(sh, add(mul(w, x), mul(n, y)));
}
/** A few degrees the bow on his shoulder is turned out about it, so that its prod keeps clear of the helm: as he turns his head toward it, as he is jolted, as it goes up there and comes off. */
function turnedOut(which: string, t: number, s: Moment['s']): number {
  const h = (a: number, b: number, c: number, d: number): number => step(a, b, t) * (1 - step(c, d, t));
  if (which === 'stand') return 10 * clamp((0.3 - dot(s.face[0], s.chest[1])) / 0.5);
  if (which === 'reel') return 3 + 12 * h(0, 0.08, 0.13, 0.36);
  if (which === 'attack') return t < 0.07 ? 3 + 18 * h(0, 0.033, 0.034, 0.066) - 3 * step(0.034, 0.066, t) : 0;
  if (which === 'plant') return 15 * h(0.69, 0.765, 0.768, 0.8) + 3 * step(0.768, 0.8, t);
  if (which === 'reload') return 15 * h(2.09, 2.165, 2.168, 2.2) + 3 * step(2.168, 2.2, t);
  return which === 'dying' ? 3 * (1 - step(0, 0.05, t)) : 0;
}
export interface Held { bow: Crossbow; dropped: boolean; under: number; crank: number }
/** HIM AND HIS BOW at a moment: the live game's; at rest the bow lies on his right shoulder, its prod clear over the helm. */
export function xbowMoment(which: string, t: number): { m: Moment; h: Held } {
  const m = { ...momentOf(CROSSBOWMAN, MOVES[which], t), dying: which === 'dying' }, s = { ...m.s }, was = bowAtMove(which, t, m.s, m.q);
  // (one foot is always on the floor)
  const up = Math.min(s.heelL[2], s.toeL[2], s.heelR[2], s.toeR[2]) - 0.3;
  if (which !== 'dying' && up > 0) for (const k of ['heelL', 'toeL', 'ankleL', 'heelR', 'toeR', 'ankleR'] as const) s[k] = add(s[k], [0, 0, -up]);
  let bow = was;
  const out = turnedOut(which, t, s);
  if (out > 0) {
    const a = (out * TAU) / 360, rot = (v: V3): V3 => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]], way = rot(was.way);
    bow = crossbowAt({ grip: sub(add(was.grip, mul(was.way, 3.6)), mul(way, 3.6)), way, across: rot(was.across) }, was.draw, 0);
    s.handR = bow.grip; s.elbowR = elbowTo(s.shoulderR, s.handR, sub(s.elbowR, s.shoulderR));
  }
  // (cranked, it is held a little higher and nearer him than October's, clear of the shield's top; as it kicks, clear of his cheek)
  const crankAt = which === 'reload' ? 1 - step(CB_RELOAD.laid + 0.06, CB_RELOAD.long - 0.14, t) : which === 'attack' ? step(0.1, 0.18, t) * (1 - step(0.52, 0.64, t)) + step(1.7, 1.86, t) : 0, kick = which === 'attack' ? step(CB_SHOT.strike[0], CB_SHOT.hit, t) * (1 - step(1.7, 1.86, t)) : 0;
  const hump = (a: number, b: number, c: number, d: number): number => step(a, b, t) * (1 - step(c, d, t)), pass = which === 'attack' ? hump(0.54, 0.6, 0.64, 0.7) + hump(1.72, 1.8, 1.84, 1.92) : 0, wide = which === 'plant' ? hump(0.3, 0.42, 0.6, 0.72) : 0, off = which === 'plant' ? hump(0.12, 0.22, 0.3, 0.42) : 0;
  const push: V3 = [-3.0 * crankAt + 0.8 * pass - 5 * wide + 1.5 * off, -2.6 * kick - 1.8 * pass - 8.4 * wide - 3.4 * off, 2.6 * crankAt + 1.5 * pass];
  if (which === 'plant') {
    // (the arm that swings the shield keeps on his own side of it)
    const k = hump(0.225, 0.25, 0.38, 0.46), n = paviseAtMove(which, t, m.s).n;
    if (k > 0) s.elbowL = lerp3(s.elbowL, elbowTo(s.shoulderL, s.handL, add(mul(n, -1), [0, 0, -0.5])), k);
  }
  if (len(push) > 0) {
    const by = push, onIt = len(sub(s.handR, bow.grip)) < 2.6 || len(sub(s.handR, bow.handle)) < 2.6, b0 = bow;
    bow = crossbowAt({ grip: add(b0.grip, by), way: b0.way, across: b0.across }, b0.draw, 0);
    // (its crank as it was turned)
    const d = sub(bow.grip, b0.grip); bow = { ...bow, knob: add(b0.knob, d), handle: add(b0.handle, d) };
    // (his left hand goes with it only where it is on it)
    const l = clamp(dot(sub(s.handL, b0.grip), b0.way), 0, CB.nose);
    if (which !== 'plant' && len(sub(s.handL, add(b0.grip, mul(b0.way, l)))) < 4.5) { s.handL = add(s.handL, by); s.elbowL = elbowTo(s.shoulderL, s.handL, sub(s.elbowL, s.shoulderL)); }
    if (onIt) { s.handR = add(s.handR, by); s.elbowR = elbowTo(s.shoulderR, s.handR, sub(s.elbowR, s.shoulderR)); }
  }
  // (his left hand is never farther out on the stock than his arm is long)
  if (which === 'attack' || which === 'reload') { const l0 = dot(sub(s.handL, bow.grip), bow.way); for (let q = 0; q < 14 && l0 - q * 0.5 > 3.5 && len(sub(s.handL, s.shoulderL)) > B.upperArm + B.foreArm - 0.1; q++) s.handL = add(s.handL, mul(bow.way, -0.5)); if (len(sub(s.handL, m.s.handL)) > 0.01) s.elbowL = elbowTo(s.shoulderL, s.handL, sub(s.elbowL, s.shoulderL)); }
  let dropped = false;
  if (which === 'dying' && t >= CB_DIES.drop) {
    // (flung from his hand: turning over, it comes down on its side out to his right)
    dropped = true;
    const at0 = CB_DIES.drop - 0.001, m0 = momentOf(CROSSBOWMAN, MOVES.dying, at0), b0 = bowAtMove('dying', at0, m0.s, m0.q), u = clamp((t - CB_DIES.drop) / 0.34), hop = clamp((t - CB_DIES.drop - 0.34) / 0.16), way1 = norm([0.62, -0.78, 0]), way = norm(lerp3(b0.way, way1, step(0, 1, u)), way1), g0 = b0.grip, land: V3 = [g0[0] + 5, g0[1] - 15, 3.3], z = g0[2] + 7 * 4 * u * (1 - u) * 0.6 + (land[2] - g0[2]) * u * u + 6 * hop * (1 - hop);
    bow = crossbowAt({ grip: [g0[0] + (land[0] - g0[0]) * u, g0[1] + (land[1] - g0[1]) * u, z], way, across: norm(lerp3(b0.across, leftOf(way1), u)) }, 0, 0);
  }
  return { m: { ...m, s }, h: { bow, dropped, under: len(sub(s.handL, bow.at(clamp(dot(sub(s.handL, bow.grip), bow.way), 3.6, 16), -1.6))), crank: len(sub(s.handR, bow.handle)) } };
}

/** A round of him laid out as a net: rows of rings from the lowest up. `on`: (turns round him, height in dots from the lowest). */
function shell(o: Figure, m: number, group: string, rings: readonly { c: V3; u: V3; v: V3 }[], how: { from?: number; to?: number; out?: number; dk?: number; inside?: number; bump?: (a: number, z: number) => number; paint?: (x: number, z: number, wide: number, high: number) => { dk?: number; m?: number; tone?: number; gone?: boolean } | null }): V3[][] {
  const f0 = how.from ?? 0, f1 = how.to ?? 1, N = Math.max(10, Math.round(72 * (f1 - f0))), rows: V3[][] = [], zs: number[] = [], xs: number[][] = [];
  let z = 0;
  rings.forEach((b, i) => {
    const a = rings[Math.max(0, i - 1)], n = i ? 4 : 1;
    for (let q = 1; q <= n; q++) {
      const k = i ? q / n : 1, c = lerp3(a.c, b.c, k), u = lerp3(a.u, b.u, k), v = lerp3(a.v, b.v, k);
      if (i) z += len(sub(b.c, a.c)) / n;
      zs.push(z);
      xs.push(Array.from({ length: N + 1 }, (_, j) => Math.sin((f0 + ((f1 - f0) * j) / N) * TAU) * len(v)));
      rows.push(Array.from({ length: N + 1 }, (_, j) => { const an = (f0 + ((f1 - f0) * j) / N) * TAU, d = add(mul(u, Math.cos(an)), mul(v, Math.sin(an))); return add(c, mul(d, 1 + ((how.out ?? 0) + (how.bump?.(an, z) ?? 0)) / Math.max(1, len(d)))); }));
    }
  });
  const s = o.piece(m, group, { dk: how.dk ?? 0, inside: how.inside ?? m, insideDk: -0.2, paint: how.paint ? (a, h) => how.paint!(a, h, 0, z) : undefined });
  o.net(s, rows, (i, j) => [f0 + ((f1 - f0) * j) / N, zs[i]], { closed: f1 - f0 > 0.999 });
  return rows;
}

/** HIS HEAD under the kettle helm: the face of the Hushed, long and drained, in the brim's shade; a dull pink dot in each eye; the mouth hanging open. */
function head(o: Figure, m: Moment, v: number, lit: number, loose: LooseHelm | null): V3 {
  o.part = 'head';
  const { s } = m, eye = eyeAt(v), U0 = s.face[2], tip = norm(sub(eye, mul(U0, dot(eye, U0))), [1, 0, 0]), F = waysOf(s.face[0], loose ? U0 : norm(add(mul(U0, 0.99), mul(tip, -0.139)))), [ff, , fu] = F, R: V3 = [B.headR[0] * 1.02, B.headR[1] * 1.08, B.headR[2]], c = add(s.head, mul(fu, -0.3)), at = (f: number, l: number, u: number): V3 => plus(c, F, f * R[0], l * R[1], u * R[2]);
  const sk = o.piece(M.Skin, 'head', { dk: -0.05, paint: (a, z) => { const x = Math.abs(a > 0.5 ? a - 1 : a) * TAU; return x < 1.2 && z > 0.3 ? { dk: -0.2 } : x > 0.42 && x < 0.8 && z < -0.1 && z > -0.55 ? { dk: -0.12 } : x < 1.3 && z < -0.45 && noise(a * 40, z * 9, 33) > 0.55 ? { dk: -0.08 } : null; } });
  o.lump(sk, c, F, R, { nu: 26, nv: 16 });
  o.tube(sk, [plus(s.neck, s.chest as F3, 0, 0, -1.5), at(-0.2, 0, -0.4)], [2.9, 2.6], { n: 12 });
  o.tube(sk, [at(0.92, 0, 0.12), at(1.16, 0, -0.2), at(0.98, 0, -0.26)], [0.45, 0.7, 0.4], { n: 7 });
  if (!loose) for (const y of [-1, 1]) o.tube(o.piece(M.Hide, 'strap'), [at(0.05, y * 1.0, 0.3), at(0.3, y * 0.86, -0.45), at(0.5, y * 0.3, -1.02)], [0.38, 0.38, 0.38], { n: 6 });
  const mouth = at(0.98, 0, -0.52), jaw = clamp(m.jaw ?? 0.4);
  if (dot(ff, eye) > 0.05) {
    const S = SIDES[v], r = S.f[0] * ff[0] + S.l[0] * ff[1] >= 0, X = (l: number): number => { const p = at(0.84, l, 0); return p[0] * S.f[0] + p[1] * S.l[0]; }, side = X(0.3) < X(-0.3) === r ? 1 : -1;
    for (const y of [1, -1]) { const near = y === side; o.stamps.push({ s: sk, p: at(near ? 0.86 : 0.94, y * (near ? 0.46 : 0.34), 0.1), rows: near ? ['ep'] : ['p'], mid: near ? [r ? 0 : 1, 0] : [0, 0], through: near ? 2.6 : 3.4, ink: { p: lit > 0.4 ? [M.Mark, 1] : [M.Mark, 0], e: [M.Mark, 0] } }); }
    o.mark(sk, mouth, M.Mark, 0, { n: ff, w: 2, h: jaw > 0.55 ? 2 : 1, through: 2 });
  }
  helm(o, loose ? loose.c : c, loose ? [loose.ff, loose.fl, loose.fu] : F);
  return mouth;
}
/** THE KETTLE HELM: a round crown beaten out of one sheet, its comb from front to back, riveted to a broad brim that turns down all round. */
function helm(o: Figure, hc: V3, F: F3): void {
  o.part = 'helm';
  const [ff, fl, fu] = F, R: V3 = [B.headR[0] * 1.02, B.headR[1] * 1.08, B.headR[2]], base = add(hc, mul(fu, R[2] * 0.64));
  const cr = o.piece(M.Steel, 'helm', { paint: (a, z) => (z < 0.1 ? { dk: -0.22 } : z < 0.2 && (a * 14) % 1 < 0.3 ? { dk: 0.2 } : noise(a * 15, z * 5, 35) > 0.74 ? { dk: -0.09 } : null) });
  o.lump(cr, base, F, [R[0] * 1.12, R[1] * 1.12, R[2] * 1.02], { from: -0.04, nu: 36, nv: 12 });
  const cb = o.piece(M.Steel, 'helm', { dk: 0.1 });
  o.tube(cb, [plus(base, F, R[0] * 1.06, 0, R[2] * 0.36), plus(base, F, R[0] * 0.8, 0, R[2] * 0.78), plus(base, F, 0, 0, R[2] * 1.12), plus(base, F, -R[0] * 0.8, 0, R[2] * 0.78), plus(base, F, -R[0] * 1.06, 0, R[2] * 0.36)], [0.5, 0.65, 0.8, 0.65, 0.5], { n: 8 });
  const rim = (k: number, drop: number): V3[] => { const c = add(add(base, mul(fu, -drop)), mul(ff, -(k - 1.1) * 0.9)), u = add(mul(ff, R[0] * (1.1 + (k - 1.1) * 0.62)), mul(fu, (k - 1.1) * 1.6)), v = mul(fl, R[1] * k * 1.04); return Array.from({ length: 41 }, (_, j) => { const a = (j / 40) * TAU; return add(c, add(mul(u, Math.cos(a)), mul(v, Math.sin(a)))); }); };
  const br = o.piece(M.Steel, 'helm', { dk: 0.03, inside: M.Cord, insideDk: 0.05, paint: (a, k) => (k > 0.9 ? { dk: 0.16 } : noise(a * 24, k * 2, 36) > 0.76 ? { dk: -0.1 } : null) }), rs = [[1.12, 0.02], [1.34, 0.36], [1.55, 0.8], [1.8, 1.25], [2.0, 1.75]] as const;
  o.net(br, rs.slice().reverse().map(([k, d]) => rim(k, d)), (i, j) => [j / 40, 1 - i / 4], { closed: true });
}

function legs(o: Figure, m: Moment): void {
  const { s } = m, [rH, rK, rA] = B.legR;
  for (const n of ['L', 'R'] as const) {
    const L = n === 'L', hip = L ? s.hipL : s.hipR, knee = L ? s.kneeL : s.kneeR, ankle = L ? s.ankleL : s.ankleR, up = (p: V3): V3 => [p[0], p[1], Math.max(0, p[2])], heel = up(L ? s.heelL : s.heelR), toe = up(L ? s.toeL : s.toeR);
    o.part = `leg${n}`;
    const th = o.piece(M.Trouser, o.part, { dk: 0.04, paint: (u, x) => (noise(u * 0.3, x * 7, 21) > 0.68 ? { dk: -0.1 } : null) });
    o.tube(th, [hip, lerp3(hip, knee, 0.5), knee, lerp3(knee, ankle, 0.42)], [rH * 1.1, rH * 1.04, rK * 1.1, rA * 1.24], { n: 14 });
    // (short boots, their tops turned down)
    const b = o.piece(M.Boot, `boot${n}`, { paint: (u, x) => (u > 4 && Math.sin(u * 3 + x * 7) > 0.65 ? { dk: -0.12 } : null) });
    o.tube(b, [lerp3(knee, ankle, 0.36), lerp3(knee, ankle, 0.7), ankle, add(ankle, [0, 0, -1])], [rK * 1.18, rA * 1.34, rA * 1.26, rA * 1.24], { n: 14 });
    o.tube(o.piece(M.Hide, `boot${n}`, { dk: 0.02 }), [lerp3(knee, ankle, 0.31), lerp3(knee, ankle, 0.42), lerp3(knee, ankle, 0.5)], [rK * 1.26, rK * 1.36, rK * 1.22], { n: 16, caps: false });
    o.part = `foot${n}`;
    const f = o.piece(M.Boot, `boot${n}`, { dk: 0.02, paint: (u) => (u > 7 ? { dk: 0.08 } : null) }), sl = o.piece(M.Cord, `boot${n}`, { dk: -0.08 });
    o.tube(f, [add(heel, [0, 0, 2.0]), add(lerp3(heel, toe, 0.35), [0, 0, 2.4]), add(lerp3(heel, toe, 0.72), [0, 0, 1.8]), add(toe, [0, 0, 1.4])], [1.9, 2.2, 2.1, 1.35], { n: 13 });
    o.tube(sl, [add(heel, [0, 0, 0.5]), add(lerp3(heel, toe, 0.6), [0, 0, 0.5]), add(toe, [0, 0, 0.5])], [1.8, 2.15, 1.3], { n: 10, flat: [[0, 0, 1], 0.28] });
  }
}
/** THE JACK, quilted in long channels; over it, breast and back, THE TABARD of royal blue edged in old gold, the royal swan on both; the belt; the bolt case. */
function clothes(o: Figure, m: Moment, lag: V3): void {
  const { s } = m, [cf, cl, cu] = s.chest, be = s.belly, [hf, hl, hu] = s.hips, G = (c: V3, u: V3, v: V3): { c: V3; u: V3; v: V3 } => ({ c, u, v }), waist = add(s.pelvis, mul(hu, B.waist * 0.6));
  const h0 = hf, lie = clamp((Math.abs(h0[2]) - 0.45) / 0.3), f0 = norm([h0[0], h0[1], 0], [1, 0, 0]), f = lie > 0 ? norm(lerp3(f0, h0, lie), h0) : f0, l: V3 = lie > 0 ? norm(lerp3([-f0[1], f0[0], 0], hl, lie), hl) : [-f[1], f[0], 0];
  const thigh = (down: number, pad: number): { c: V3; u: V3; v: V3 } => { const a = lerp3(s.hipL, s.kneeL, down), b = lerp3(s.hipR, s.kneeR, down), sf = Math.abs(dot(sub(a, b), f)), sl = Math.abs(dot(sub(a, b), l)), rT = B.legR[0] * 1.1, deep = Math.max(B.pelvisDeep + 3.0, sf / 2 + rT + 1.6); return G(add(lerp3(a, b, 0.5), mul(lag, 0.8)), mul(f, (lie > 0 ? deep + (sf / 2 + rT + 0.8 - deep) * lie : deep) + pad), mul(l, Math.max(B.pelvisHalf + 2.6, sl / 2 + rT + 1.2) + pad)); };
  o.part = 'jack';
  shell(o, M.Jack, 'jack', [thigh(0.2, 0), G(add(s.pelvis, mul(hu, -1)), mul(hf, B.pelvisDeep + 2.6), mul(hl, B.pelvisHalf + 2.7)), G(waist, mul(be[0], B.waistDeep + 2.0), mul(be[1], B.waistHalf + 2.0)), G(s.ribs, mul(cf, B.ribDeep + 2.2), mul(cl, B.ribHalf + 2.2)), G(lerp3(s.ribs, s.neck, 0.72), mul(cf, B.ribDeep + 1.5), mul(cl, B.shoulderHalf + 0.9)), G(add(s.neck, mul(cu, 0.6)), mul(cf, 3.8), mul(cl, 4.4))],
    { bump: (a) => 0.35 * Math.abs(Math.cos(a * 11)), paint: (a, z) => (Math.abs(((a * 22) % 1) - 0.5) > 0.34 ? { dk: -0.22 } : z < 1 ? { dk: -0.1 } : noise(a * 30, z * 0.5, 41) > 0.76 ? { dk: -0.08 } : null), dk: -0.14 });
  // THE TABARD
  o.part = 'tabard';
  const tab = [thigh(0.7, 0.8), G(add(add(s.pelvis, mul(hu, -1.4)), mul(lag, 0.4)), mul(hf, B.pelvisDeep + 3.4), mul(hl, B.pelvisHalf + 3.2)), G(add(s.pelvis, mul(hu, B.waist * 0.5)), mul(be[0], B.waistDeep + 2.7), mul(be[1], B.waistHalf + 2.7)), G(s.ribs, mul(cf, B.ribDeep + 2.9), mul(cl, B.ribHalf + 2.9)), G(lerp3(s.ribs, s.neck, 0.7), mul(cf, B.ribDeep + 2.2), mul(cl, B.shoulderHalf + 1.2)), G(add(s.neck, mul(cu, 0.3)), mul(cf, 4.2), mul(cl, 4.8))];
  const high = tab.reduce((q, r, i) => (i ? q + len(sub(r.c, tab[i - 1].c)) : 0), 0), top2 = len(sub(tab[5].c, tab[4].c)), chest = len(sub(tab[4].c, tab[3].c)), swanAt = high - top2 - chest * 0.62, half = B.ribHalf + 2.9;
  for (const k of [1, -1]) {
    const mid = k > 0 ? 0 : 0.5, w = 0.19, fold = (a: number, z: number): number => 0.5 * step(high * 0.55, 0, z) * Math.sin(a * 9 + k + 0.7 * Math.sin(m.wind * TAU));
    const rows = shell(o, M.Blue, 'tabard', tab, { from: mid - w, to: mid + w, inside: M.Blue, bump: fold, paint: (x, z) => {
      const a = (x - mid) / w, e = (1 - Math.abs(a)) * w * TAU * half, lat = Math.sin((x - mid) * TAU) * half * k;
      if (e < 1.15 || z < 1.25) return { m: M.Gold, dk: (e < 0.35 || z < 0.35 ? -0.1 : 0.02) + (noise(z * 0.7, x * 20, 43) > 0.74 ? -0.12 : 0) };
      if (e < 1.9 || z < 2.0) return { dk: -0.14 };
      const X = -lat * k / 6.4, Y = (z - swanAt) / 7;
      if (Math.abs(X) < 1 && Math.abs(Y) < 1) { if (royalSwan(X, Y)) return { m: M.Gold, dk: royalSwan(X, Y - 0.16) ? 0.06 : 0.2 }; if (royalSwan(X - 0.12, Y + 0.12)) return { dk: -0.16 }; }
      return noise(x * 40, z * 0.24, 44) > 0.7 ? { dk: -0.09 } : null;
    } });
    void rows;
  }
  // THE BELT; THE CASE at his right hip, the bolts' grey feathers out of it
  const wc = add(s.pelvis, mul(hu, B.waist * 0.42)), bt = o.piece(M.Hide, 'belt', { dk: -0.02, paint: (u) => (u % 3.6 < 0.5 ? { dk: -0.14 } : null) });
  o.tube(bt, Array.from({ length: 33 }, (_, i) => { const q = (i / 32) * TAU; return add(wc, add(mul(be[0], Math.cos(q) * (B.waistDeep + 3.0)), mul(be[1], Math.sin(q) * (B.waistHalf + 3.0)))); }), Array(33).fill(0.9), { n: 8, caps: false });
  o.lump(o.piece(M.Gold, 'belt', { dk: -0.04 }), add(wc, mul(be[0], B.waistDeep + 3.7)), be as F3, [0.6, 1.3, 1.2], { nu: 12, nv: 7 });
  o.part = 'case';
  const ct = add(s.pelvis, add(mul(hl, -(B.pelvisHalf + 4.4)), add(mul(hf, -0.6), mul(hu, B.waist * 0.25)))), cb = add(add(ct, add(mul(hu, -11), mul(hf, 2.2))), mul(lag, 0.8)), cw = norm(sub(ct, cb), [0, 0, 1]), cs = o.piece(M.Hide, 'case', { paint: (u, x) => (Math.abs(x - 0.4) < 0.03 ? { dk: -0.18 } : u > 9.5 ? { dk: 0.1 } : null) });
  o.tube(cs, [ct, lerp3(ct, cb, 0.5), cb], [2.0, 1.95, 1.65], { n: 14 });
  o.tube(o.piece(M.Gold, 'case', { dk: -0.05 }), [add(ct, mul(cw, 0.4)), add(ct, mul(cw, -0.8))], [2.2, 2.2], { n: 14, caps: false });
  for (let i = 0; i < 4; i++) { const a0 = add(ct, add(mul(hf, i % 2 ? 0.8 : -0.8), mul(hl, i < 2 ? 0.7 : -0.7))); o.tube(o.piece(M.Hem, 'case', { dk: 0.08 + 0.06 * (i % 2) }), [a0, add(a0, mul(cw, 3.0 + (i % 3) * 0.4))], [0.65, 0.4], { n: 5 }); }
}
/** AN ARM: the jack's sleeve, close to it, padded in long channels from shoulder to wrist, a seam at the elbow; a hide glove. */
function arm(o: Figure, n: 'L' | 'R', m: Moment, h: Held): void {
  const { s } = m, L = n === 'L', sh = L ? s.shoulderL : s.shoulderR, el = L ? s.elbowL : s.elbowR, hd = L ? s.handL : s.handR, [r0, r1, r2] = B.armR, fore = norm(sub(hd, el), [0, 0, -1]), [cf, cl] = s.chest, wrist = add(hd, mul(fore, -1.6)), b = h.bow;
  const pad = (long: number, turn: number) => (u: number, x: number): { dk: number } | null => { const q = (x * 6 + turn) % 1; return q < 0.34 ? { dk: -0.27 } : q > 0.55 && q < 0.8 ? { dk: 0.05 } : u > long - 0.7 ? { dk: -0.12 } : noise(u * 0.35, x * 9, 49) > 0.76 ? { dk: -0.07 } : null; };
  o.part = `arm${n}`;
  o.lump(o.piece(M.Jack, `arm${n}`, { dk: -0.18 }), sh, s.chest as F3, [r0 * 1.2, r0 * 1.2, r0 * 1.16], { nu: 16, nv: 10 });
  o.tube(o.piece(M.Jack, `arm${n}`, { dk: -0.18, paint: pad(len(sub(el, sh)), 0.3) }), [sh, lerp3(sh, el, 0.5), el], [r0 * 1.2, r0 * 1.16, r1 * 1.18], { n: 18 });
  o.part = `fore${n}`;
  o.tube(o.piece(M.Jack, `fore${n}`, { dk: -0.18, paint: pad(99, 0.6) }), [el, lerp3(el, wrist, 0.4), lerp3(el, wrist, 0.8)], [r1 * 1.18, r1 * 1.16, r2 * 1.24], { n: 18 });
  o.tube(o.piece(M.Hide, `glove${n}`, { paint: (u) => (u < 0.6 ? { dk: 0.12 } : null) }), [lerp3(el, wrist, 0.7), lerp3(el, wrist, 0.86), wrist], [r2 * 1.62, r2 * 1.42, r2 * 1.18], { n: 14, caps: false });
  if (!h.dropped && !L && h.crank < 2.2) fist(o, n, b.handle, b.across, el, 0.8, 1.12, M.Hide);
  else if (!h.dropped && !L && len(sub(hd, b.grip)) < 2.6) fist(o, n, b.at(clamp(dot(sub(hd, b.grip), b.way), -3, 3), -0.1), b.way, el, 1.35, 1.12, M.Hide);
  else if (!h.dropped && L && h.under < 3.2) fist(o, n, b.at(clamp(dot(sub(hd, b.grip), b.way), 4, 15), -0.2), b.way, add(hd, mul(b.top, -4)), 1.35, 1.12, M.Hide);
  else hand(o, n, hd, fore, L ? mul(cl, -1) : cl, 0.55, 1.2, M.Hide);
  void cf;
}
/** THE HEAVY CROSSBOW: the walnut tiller, thick at the butt; the steel prod lashed with hemp across its nose, bending back as it is spanned; the string; the stirrup; the long lever; the cranequin and its crank; the bolt. */
function bow(o: Figure, b: Crossbow, bolt: boolean): void {
  o.part = 'bow';
  const w = o.piece(M.Walnut, 'bow', { paint: (u, x) => (u < 1 ? { m: M.Steel, dk: -0.1 } : Math.abs(Math.sin(x * TAU + 0.3 * Math.sin(u * 0.5))) < 0.16 ? { dk: -0.14 } : noise(u * 0.4, x * 4, 51) > 0.74 ? { dk: -0.1 } : null) });
  o.tube(w, [b.at(-CB.butt - 0.6, -0.7), b.at(-CB.butt + 0.4, -0.6), b.at(-5, -0.3), b.at(-1.5, 0), b.at(6, 0.05), b.at(CB.nose - 0.5, 0.2)], [2.1, 2.15, 1.7, 1.4, 1.45, 1.2], { n: 10 });
  const st = o.piece(M.Steel, 'bow', { bold: 1.15 });
  o.tube(st, [b.at(CB.nose - 1, 0, -1.2), b.at(CB.nose + 1.8, 0, -2.3), b.at(CB.nose + 3.5, 0, -1.6), b.at(CB.nose + 3.5, 0, 1.6), b.at(CB.nose + 1.8, 0, 2.3), b.at(CB.nose - 1, 0, 1.2)], Array(6).fill(0.5), { n: 6 });
  const sweep = CB.sweep[0] + (CB.sweep[1] - CB.sweep[0]) * b.draw, arc: V3[] = [], rr: number[] = [];
  for (let i = -8; i <= 8; i++) { const u = i / 8; arc.push(add(b.prodC, add(mul(b.across, CB.span * u), mul(b.way, -sweep * u * u)))); rr.push(1.25 - 0.62 * Math.abs(u)); }
  o.tube(o.piece(M.Steel, 'prod', { dk: 0.04, bold: 1.2 }), arc, rr, { n: 8, flat: [b.way, 0.8] });
  o.tube(o.piece(M.Linen, 'prod', { dk: -0.18, paint: (u) => (u % 0.9 < 0.4 ? { dk: -0.16 } : null) }), [b.at(CB.prod - 1.3, 0.4), b.at(CB.prod + 1.3, 0.4)], [1.75, 1.75], { n: 10 });
  const sg = o.piece(M.Linen, 'string', { dk: -0.12, bold: 1.7, noShade: true });
  o.tube(sg, [b.tips[0], b.string, b.tips[1]], [0.3, 0.34, 0.3], { n: 5 });
  o.tube(o.piece(M.Steel, 'bow', { bold: 1.3, dk: -0.04 }), [b.at(1.2, -1.1), b.at(-2, -2.1), b.at(-6.8, -3.0)], [0.45, 0.42, 0.36], { n: 6 });
  const dr = o.piece(M.Steel, 'crank', { dk: -0.06 });
  o.lump(dr, b.drum, [b.way, b.top, b.across], [2.2, 2.2, 1.4], { nu: 14, nv: 8 });
  o.tube(dr, [b.at(-5.2, 1.5), b.at(CB.nut - 0.4, 1.5)], [0.45, 0.45], { n: 6 });
  o.tube(dr, [add(b.drum, mul(b.across, -1.2)), b.axle, b.knob], [0.48, 0.5, 0.46], { n: 6 });
  o.tube(o.piece(M.Walnut, 'crank', { dk: 0.06 }), [b.knob, b.handle], [0.8, 0.8], { n: 8 });
  if (bolt) dart(o, b.nock, b.head, b.top);
}
function dart(o: Figure, nock: V3, tip: V3, up: V3): void {
  const w = norm(sub(tip, nock), [1, 0, 0]), side = norm(cross(w, up), [0, 1, 0]), neck = add(tip, mul(w, -2.8));
  o.tube(o.piece(M.Ash, 'dart', { dk: 0.1, bold: 1.3 }), [nock, neck], [0.45, 0.45], { n: 6 });
  o.tube(o.piece(M.Steel, 'dart', { dk: 0.12, bold: 1.2 }), [neck, add(neck, mul(w, 0.8)), tip], [0.55, 0.85, 0.15], { n: 6 });
  for (const k of [-1, 1]) { const a = add(nock, mul(w, 0.4)), z = add(nock, mul(w, 3.8)), q = o.piece(M.Hem, 'dart', { dk: 0.14, bold: 1.3 }); o.tube(q, [a, add(lerp3(a, z, 0.3), mul(add(mul(up, 0.5), mul(side, k)), 0.9)), z], [0.3, 0.5, 0.25], { n: 5 }); }
}
/** THE SHIELD: planks under painted canvas, tall as his chest, its top corners cut; royal blue, a border of old gold, the royal swan; a raised spine; iron feet; behind it the bare planks, two straps, the prop. */
function shield(o: Figure, p: Pavise, how: { prop: V3 | null; stands: boolean }): void {
  o.part = 'shield';
  const { w: W, h: H, chamfer: K, thick } = PAVISE, { c, n, up, across } = p, at = (a: number, b: number, z: number): V3 => add(c, add(mul(across, a), add(mul(up, b), mul(n, z)))), half = (b: number): number => (b > H - K ? W - (b - (H - K)) : W), Nr = 30, Nc = 18;
  // (its face, a little hollowed toward its edges as canvas over a spine)
  const board = (z: number, turn: boolean): V3[][] => Array.from({ length: Nr + 1 }, (_, i) => { const b = -H + (2 * H * i) / Nr, x = half(b); return Array.from({ length: Nc + 1 }, (_, j) => { const a = (turn ? -1 : 1) * (-x + (2 * x * j) / Nc); return at(a, b, z + (turn ? 0 : 0.5 * (1 - Math.abs(a) / W))); }); }), uv = (turn: boolean) => (i: number, j: number): [number, number] => { const b = -H + (2 * H * i) / Nr, x = half(b); return [(turn ? -1 : 1) * (-x + (2 * x * j) / Nc), b]; };
  const face = o.piece(M.Blue, 'shield', { paint: (a, b) => {
    const x = Math.abs(a), e = Math.min(half(b) - x, H - Math.abs(b));
    if (e < 1.5) return { m: M.Gold, dk: (e < 0.5 ? -0.08 : 0.06) + (noise(a * 0.7, b * 0.5, 61) > 0.76 ? -0.16 : 0) };
    if (e < 2.4) return { dk: -0.18 };
    // (paint gone to the wood where boots and stones have been: at its foot, along its edges)
    if (noise(a * 0.9 + 5, b * 0.7, 62) > 0.9 - 0.16 * step(-H * 0.4, -H, b) - 0.06 * step(5, 2, e)) return { m: M.Plank, dk: 0.08 };
    const X = -a / (W - 2.2), Y = (b - 3) / (W - 0.6);
    if (Math.abs(X) < 1 && Math.abs(Y) < 1) { if (royalSwan(X, Y)) return { m: M.Gold, dk: royalSwan(X, Y - 0.1) ? 0.08 : 0.24 }; if (royalSwan(X - 0.09, Y + 0.09)) return { dk: -0.18 }; }
    return noise(a * 0.5, b * 0.16, 63) > 0.66 ? { dk: -0.08 } : x > 0.9 && x < 1.7 ? { dk: -0.1 } : null;
  } }), wood = o.piece(M.Plank, 'shield', { paint: (a, b) => (Math.abs(((a + 20) % 4.4) - 2.2) > 1.98 ? { dk: -0.22 } : Math.abs(Math.abs(b - 1) - 12) < 1.1 ? { dk: 0.12 } : noise(a * 1.4, b * 0.12, 64) > 0.66 ? { dk: -0.1 } : null) });
  // (seen from before, `across` runs to the right hand of whoever looks: rows go so that the outside is outside)
  o.net(face, board(0, false).map((r) => r.slice().reverse()), (i, j) => uv(false)(i, Nc - j));
  o.net(wood, board(-thick, true).map((r) => r.slice().reverse()), (i, j) => uv(true)(i, Nc - j));
  const edge: V3[] = [[-W, -H], [-W, H - K], [-W + K, H], [W - K, H], [W, H - K], [W, -H], [-W, -H]].map(([a, b]) => at(a, b, -thick / 2)), eg = o.piece(M.Gold, 'shield', { dk: -0.1 });
  for (let i = 0; i + 1 < edge.length; i++) o.tube(eg, [edge[i], edge[i + 1]], [0.85, 0.85], { n: 7 });
  o.tube(o.piece(M.Blue, 'shield', { dk: 0.06 }), [at(0, -H + 1.4, 0.4), at(0, H - 1.4, 0.4)], [0.8, 0.8], { n: 8 });
  for (const k of [-1, 1]) o.tube(o.piece(M.Steel, 'shield', { dk: -0.04 }), [at(k * (W - 1.1), -H + 2, -thick / 2), at(k * (W - 1.0), -H - 0.3, -thick / 2)], [1.0, 0.7], { n: 8 });
  for (const k of [-1, 1]) o.tube(o.piece(M.Hide, 'shield', { dk: 0.05 }), [at(k * 3.2, H * 0.55, -thick - 0.5), at(k * 3.4, H * 0.2, -thick - 1.2), at(k * 3.2, -H * 0.15, -thick - 0.5)], [0.6, 0.6, 0.6], { n: 6 });
  const hinge = at(0, H * 0.35, -thick - 0.5), foot: V3 = how.prop ?? (how.stands ? [hinge[0] - 13, hinge[1] + 1.5, 0.6] : at(0, -H * 0.75, -thick - 0.7));
  o.tube(o.piece(M.Plank, 'prop', { dk: 0.1 }), [hinge, foot], [0.75, 0.65], { n: 7 });
}
/** A scrap of what is in the air. */
const bit = (o: Figure, name: string, m: number, tone: number, a: V3, z: V3, r: number, r1 = r * 0.6): void => { o.tube(o.piece(m, name, { air: true, bold: 1.5, paint: () => ({ tone }) }), [a, z], [r, r1], { n: 5 }); };
/** THE GREY BREATH out of his open mouth in the keep's cold: a few torn scraps that roll forward and up past the brim and thin; and, as he dies, all of it leaving him. */
function breath(o: Figure, m: Moment, mouth: V3, which: string, t: number): void {
  o.part = 'air';
  const [ff, fl] = m.s.face, hard = which === 'attack' ? (t < CB_SHOT.hit ? (t > 0.7 ? 0.35 : 0.8) : 1.5) : which === 'dying' ? (t < 0.4 ? 1.7 : 0) : which === 'walk' ? 1.2 : 0.9, P = 1.2;
  if (hard > 0) for (let i = 0; i < 12; i++) {
    const k = ((t / P + i / 12) % 1 + 1) % 1, n = Math.floor(t / P + i / 12), h1 = hash(i, n, 71), h2 = hash(i, n, 72), age = k * 1.5;
    // (it goes out of him in puffs, not in a thread)
    if (age > 1 || age < 0.14 || hash(Math.floor(i / 4), n, 73) > 0.8) continue;
    const go = Math.sqrt(age), p = add(mouth, add(mul(ff, (1.2 + 8 * go) * (0.55 + 0.35 * hard)), add(mul(fl, (h2 - 0.5) * (1.5 + 6 * go)), [0, 0, 0.4 + 6 * age * age + 2 * go * h1])));
    bit(o, `hush${i}`, M.Hush, age < 0.3 ? 5 : age < 0.55 ? 4 : age < 0.78 ? 2 : 1, p, add(p, add(mul(ff, 1.5 * (1 - age)), [0, 0, 0.7])), (0.95 - 0.5 * age) * (0.7 + 0.3 * hard));
  }
  if (which !== 'dying') return;
  const [b0, b1] = CB_DIES.breath, k = (t - b0) / (b1 - b0);
  if (k > 0 && k < 1) for (let i = 0; i < 34; i++) {
    const age = (k - 0.45 * hash(i, 1, 75)) / 0.55;
    if (age <= 0 || age >= 1) continue;
    const a = hash(i, 2, 75) * TAU, r = (2 + 12 * Math.sqrt(age)) * (0.5 + 0.5 * hash(i, 3, 75)), z = 4 + 32 * Math.sqrt(age) * (0.6 + 0.4 * hash(i, 4, 75)), p = add(mouth, [Math.cos(a) * r, Math.sin(a) * r, z]);
    bit(o, `gone${i}`, M.Hush, age < 0.3 ? 6 : age < 0.55 ? 5 : age < 0.8 ? 3 : 1, p, add(p, [Math.cos(a) * 1.2, Math.sin(a) * 1.2, 1.6]), 1.5 - 0.9 * age);
  }
}
/** THE SHOT: the bolt's white streak out of it, a pink thread in its middle; the string's snap; THE LAST BOLT, straight up. THE SHIELD'S FOOT driven in, and the shield slapped down flat: low dark dust, out to the sides. */
function loosed(o: Figure, which: string, t: number): void {
  o.part = 'air';
  const s0 = CB_SHOT.strike[0], late = t - CB_SHOT.hit;
  if (which === 'attack' && t > s0 + 1e-6 && late < 0.075) {
    const b = xbowMoment('attack', s0).h.bow, age = Math.max(0, Math.round(late * 30)), reach = Math.min(1, ((t - s0) / (CB_SHOT.hit - s0)) * 1.6) * STREAK_NEAR, N = 22;
    for (const [j, off, m] of [[0, 0, M.Air], [1, 0.95, M.Air], [2, -0.95, M.Air], [3, 0.1, M.Pink]] as const) for (let i = 0; i < N; i++) {
      const a = (i / N) * reach, z = ((i + 0.8) / N) * reach;
      if (hash(i, j, 81) < 0.12 + 0.35 * age + (j === 1 || j === 2 ? 0.35 : 0) || (m === M.Pink && (i % 3 === 0 || age > 1))) continue;
      const q = (d: number): V3 => add(b.head, add(mul(b.way, d), mul(b.top, off)));
      bit(o, `streak${j}_${i}`, m, m === M.Pink ? (age ? 1 : 2) : Math.max(1, (j ? 4 : 6) - 2 * age), q(a), q(z), j ? 0.42 : 0.62, j ? 0.42 : 0.62);
    }
    // (where the prod's arms have just been)
    const e = xbowMoment('attack', Math.max(s0, Math.min(t, CB_SHOT.hit) - 0.034)).h.bow;
    if (age < 2) for (const tip of e.tips) for (let i = 0; i < 22; i++) if (hash(i, 3, 83) > 0.24 + 0.4 * age) { const p = add(lerp3(e.prodC, tip, 0.12 + 0.9 * hash(i, 4, 83)), mul(e.way, -3.5 + 7 * hash(i, 5, 83))); bit(o, `snap${tip === e.tips[0] ? 1 : 0}_${i}`, M.Air, Math.max(1, 6 - (i % 3) - 2 * age), p, add(p, mul(e.way, 2.4)), 0.62, 0.42); }
  }
  if (which === 'dying') {
    const u = t - CB_DIES.fire;
    if (u > 0 && u < LAST_BOLT.wake) {
      const b = xbowMoment('dying', CB_DIES.fire).h.bow, h = Math.min(LAST_BOLT.reach, u * LAST_BOLT.speed), low = Math.max(0, h - LAST_BOLT.tail - (u > 0.1 ? 14 : 0)), way = norm(lerp3(b.way, [0, 0, 1], 0.5));
      for (let i = 0; i < 16; i++) { const a = low + ((h - low) * i) / 16; if (hash(i, 5, 85) < u * 3.5) continue; bit(o, `last${i}`, M.Air, h >= LAST_BOLT.reach ? 3 : i > 10 ? 6 : i > 5 ? 4 : 2, add(b.head, mul(way, a)), add(b.head, mul(way, a + (h - low) / 18)), i > 10 ? 0.7 : 0.45); }
    }
  }
  const at = which === 'plant' ? CB_PLANT.slam : which === 'dying' ? CB_DIES.slap : 9, k = (t - at) / 0.4;
  if (k < -1e-6 || k >= 1) return;
  const p = which === 'plant' ? paviseAtMove('plant', CB_PLANT.slam, xbowMoment('plant', CB_PLANT.slam).m.s) : paviseDying(at + 0.2).pv;
  for (let i = 0; i < (which === 'plant' ? 52 : 34); i++) {
    const side = i % 2 ? 1 : -1, along = (hash(i, 1, 87) - 0.5) * 2, c = which === 'plant' ? add(add(p.c, mul(p.up, -PAVISE.h)), mul(p.across, side * PAVISE.w * (0.5 + 0.5 * hash(i, 4, 87)))) : add(p.c, add(mul(p.up, along * PAVISE.h), mul(p.across, side * PAVISE.w))), far = (1 + 13 * hash(i, 2, 87)) * Math.sqrt(Math.max(0, k)), z = 0.8 + 5 * hash(i, 3, 87) * 4 * Math.max(0, k) * (1 - k), q: V3 = [c[0] + (which === 'plant' ? along * 5 : 0) + p.across[0] * side * far, c[1] + p.across[1] * side * far, z];
    if (hash(i, 6, 87) < k - 0.1) continue;
    bit(o, `dust${i}`, M.Cap, 3 + (i % 3), q, add(q, [p.across[0] * side * 2.4 * (1 - k), p.across[1] * side * 2.4 * (1 - k), 0.3]), 1.3 - 0.75 * k);
  }
}

/** HIM, at a moment, seen from side `v`. */
export function crossbowman(which: string, t: number, v: number, asleep = 0): Figure {
  const { m, h } = xbowMoment(which, t), o = new Figure(), raw = mul(m.come, -1.5), lag: V3 = len(raw) > 3 ? mul(raw, 3 / len(raw)) : raw, lit = Math.min(1 - clamp(m.q.out), 1 - asleep), loose = which === 'dying' ? HELM.at(t) : null;
  if (asleep > 0) { const [a, b, u] = m.s.face as F3, n = asleep * 0.45; m.s = { ...m.s, face: [add(mul(a, Math.cos(n)), mul(u, -Math.sin(n))), b, add(mul(u, Math.cos(n)), mul(a, Math.sin(n)))] }; }
  legs(o, m);
  clothes(o, m, lag);
  arm(o, 'L', m, h); arm(o, 'R', m, h);
  const mouth = head(o, m, v, lit, loose);
  bow(o, h.bow, loadedAt(which, t));
  const q = which === 'reload' ? boltInHand(t, m.s, h.bow) : null;
  if (q) { o.part = 'bow'; dart(o, q.nock, q.head, m.s.chest[2]); }
  const pv = paviseAtMove(which, t, m.s);
  shield(o, pv, { prop: which === 'dying' ? paviseDying(t).prop : null, stands: which !== 'walk' && !(which === 'plant' && t < CB_PLANT.slam) });
  if (which === 'walk' || (which === 'plant' && t < CB_PLANT.grab)) {
    // (the strap it is carried by: over his left shoulder to the fist at his breast)
    const over = add(m.s.shoulderL, mul(m.s.chest[2], B.armR[0] * 1.32 + 0.7)), top = add(pv.c, add(mul(pv.up, PAVISE.h - 2), add(mul(pv.across, pv.across[1] > 0 ? 3.2 : -3.2), mul(pv.n, -PAVISE.thick - 0.5))));
    o.part = 'strap';
    o.tube(o.piece(M.Hide, 'strap', { dk: 0.05 }), [top, over, lerp3(over, m.s.handL, 0.5), m.s.handL], [0.6, 0.65, 0.65, 0.6], { n: 7 });
  }
  if (asleep < 1) breath(o, m, mouth, which, t);
  loosed(o, which, t);
  return o;
}
export const paintCrossbowman = (which: string, t: number, v: number, how: { rim?: boolean } = {}): Picture & { flat: Uint8Array } => paintPicked(crossbowman(which, t, v), v, CITY_LOOK, how);

/** As the game asks for them (palace_guards.gd): the live lists, their lengths and times. Not yet woken he stands asleep on his feet behind his shield, chin on his breast. */
export const XBOW_CLIPS: Record<string, OClip> = {
  idle: { frames: 24, fps: 10, loop: true, step: 2, of: 'stand', at: (f) => f / 10 },
  walk: { frames: 12, fps: 20, loop: true, step: 1, of: 'walk', at: (f) => (f / 12) * (CB_RUN.frames / CB_RUN.fps) },
  attack: { frames: 64, fps: 30, step: 5, sharp: [[1, 5], [40, 45]], of: 'attack', at: (f) => f / 30 },
  die: { frames: 53, fps: 20, step: 4, sharp: [[0, 13]], of: 'dying', at: (f) => f / 20 },
  reel: { frames: 13, fps: 30, step: 2, sharp: [[0, 4]], of: 'reel', at: (f) => Math.min(0.399, f / 30) },
  plant: { frames: 25, fps: 30, step: 2, sharp: [[12, 16]], of: 'plant', at: (f) => Math.min(0.799, f / 30) },
  reload: { frames: 67, fps: 30, step: 4, of: 'reload', at: (f) => Math.min(2.199, f / 30) },
  doze: { frames: 30, fps: 10, loop: true, step: 6, of: 'stand', at: (f) => (f / 30) * 2.4, wakes: () => 0 },
  wake: { frames: 13, fps: 30, step: 2, of: 'stand', at: () => 0, wakes: (f) => f / 12 },
  // (thrown: the same fall, quicker, out of the same pictures)
  fly: { frames: 24, fps: 30, step: 1, of: 'dying', at: (f) => { const g = Math.round((f / 23) * 36); return (g <= 13 ? g : Math.max(13, g - (g % 4))) / 20; } },
};
export function xbowFrame(list: string, f: number, v: number): Picture {
  const c = XBOW_CLIPS[list], t = c.at(f);
  return paintPicked(crossbowman(c.of, t, v, c.wakes ? 1 - c.wakes(f) : 0), v, CITY_LOOK, { rim: c.of !== 'dying' || t < CB_DIES.slap });
}
