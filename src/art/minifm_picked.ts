// THE MINI FLESHMANCER AS HE PICKED HIM, PAINTED PROPERLY (docs/audit/2026-12-24/briefs/monsters-as-picked.md, number 3).
// October (docs/mockups/cultists): “no staff, a claw of fire in each hand, a skull mask, and bones round his shoulders”; darker plum than his master; he floats, his robe
// torn to flames at its hem; his fire whipped across the floor out of his two claws; his own fire takes him, and his mask lies on the heap of his robe.
// Body, poses, times are October's (cultists.ts MINI_FM; his fire, fleshmancer_action.ts miniActionMob), dressed moment by moment.
import { MINI_BODY as B, MINI_DIES, MINI_FM_LOOK, MINI_K as K, MINI_RAISE } from './cultists';
import { MINI_HIT, MINI_LONG, MINI_STOP, MINI_STRIKE, miniActionMob } from './fleshmancer_action';
import { FM_HEM_UP, fmTails, pelvisUpOf, withFmLook } from './fleshmancer';
import { momentOf } from './new_mobs3';
import type { MobMove, Moment } from './new_mobs3';
import { SIDES } from './dead_solid';
import type { Picture } from './dead_solid';
import { C, CULT_LOOK, TAU, cowled, mask, robe, sleeve, turned, waysOf } from './cult_picked';
import type { F3, Hoop } from './cult_picked';
import { Figure, add, clamp, cross, dot, hash, len, lerp3, mul, noise, norm, paintPicked, plus, step, sub } from './picked_solid';
import type { V3 } from './picked_solid';

const DIP = 2.6, HEM_WIDE = 1.8;
/** A torn tongue of the cult's fire on `foot`, `tall` high, leaning by `lean`: pink at its edge, gold at its heart. */
function tongue(o: Figure, group: string, foot: V3, way: V3, tall: number, r: number, hot: number, t: number, seed: number, air = false, behind = 0): void {
  const s = o.piece(C.Flame, group, { glow: true, noShade: true, air, behind, paint: (u, a) => { const q = u / tall, e = noise(u * 0.55 - t * 9 + seed * 5, a * 5 + seed, 71); return q > 0.42 && e < (q - 0.42) * 1.2 ? { gone: true } : { tone: Math.round(clamp(hot - q * 3.9 + (e - 0.5) * 1.9, 1, 6)) }; } });
  o.tube(s, Array.from({ length: 6 }, (_, j) => { const q = j / 5; return add(add(foot, mul(way, q * tall)), [Math.sin(t * 13 + seed * 1.7 - q * 4) * r * 0.55 * q, Math.cos(t * 11 + seed - q * 3) * r * 0.4 * q, 0]); }), [0.72, 1, 0.92, 0.66, 0.36, 0.06].map((w) => w * r), { n: 11 });
}
function spark(o: Figure, p: V3, tone: number, r = 0.45): void { const e = o.piece(C.Flame, 'spark', { air: true, glow: true, bold: 1.6, paint: () => ({ tone }) }); o.tube(e, [p, add(p, [0, 0, r * 1.8])], [r, r * 0.7], { n: 5 }); }

/** HIS CLAW, the hand of a dead man: long bones, five fingers of three joints spread round the fire that stands in it. `open` 0: held up round it; 1: thrown out along the arm. */
function claw(o: Figure, n: 'L' | 'R', at: V3, fore: V3, out: V3, open: number, curl: number, fire: number, charge: number, lit: number, t: number): void {
  o.part = `claw${n}`;
  const g = o.part, up = norm(add(mul(norm(add([0, 0, 1], mul(fore, 0.45))), 1 - open), mul(fore, open)), fore), x = norm(sub(out, mul(up, dot(out, up))), [1, 0, 0]), y = cross(up, x), size = 1.22;
  const palm = add(at, mul(up, 0.9)), P = o.piece(C.Bone, g, { dk: 0.12 });
  o.lump(P, palm, [x, y, up], [1.5 * size, 1.5 * size, 0.95 * size], { nu: 12, nv: 7 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + 0.3, d = add(mul(x, Math.cos(a)), mul(y, Math.sin(a))), wide = 1.5 - 0.7 * open, reach = (i === 0 ? 0.8 : 1) * size, b1 = norm(add(mul(d, wide), mul(up, 0.55 + 0.5 * open))), b2 = norm(add(mul(d, wide * 0.42 - curl * 0.2), mul(up, 1))), b3 = norm(add(mul(d, -0.1 - 0.5 * curl), mul(up, 1)));
    const k0 = add(palm, mul(d, 1.15 * size)), k1 = add(k0, mul(b1, 2.5 * reach)), k2 = add(k1, mul(b2, 2.1 * reach)), k3 = add(k2, mul(b3, 1.7 * reach));
    for (const [p, q, r, e] of [[k0, k1, 0.6, 0.66], [k1, k2, 0.55, 0.6], [k2, k3, 0.48, 0.12]] as const) { const f = o.piece(C.Bone, g, { dk: i % 2 ? 0.04 : 0.16 }); o.tube(f, [p, lerp3(p, q, 0.5), q], [r * 1.2, r * 0.95, e], { n: 7 }); }
  }
  if (lit < 0.05 || fire < 0.05) return;
  // (the fire in it: a ball of tongues, one in another, that leans back as he goes; its light on his arm, his mask, his mantle)
  const heart = add(palm, mul(up, 4.3 * size)), big = Math.min(1, fire) * lit * (1 + 0.42 * charge), way = norm(add(mul(up, 0.35 + 0.4 * open), [0, 0, 1]));
  for (const [k, w, h] of [[0, 1, 1], [1, 0.72, 0.8], [2, 0.42, 0.56]] as const) tongue(o, `fire${n}`, add(heart, mul(way, -2.4 * big + k * 0.35)), way, (8.6 + 3.4 * charge) * big * h, 2.35 * big * w, [3.1, 5.2, 7.2][k], t, 3 * k + (n === 'L' ? 0 : 11), false, 10 - 2.5 * k);
  for (const s of [-1, 1]) tongue(o, `fire${n}`, add(heart, add(mul(x, s * 1.5), mul(way, -1.4))), norm(add(way, mul(x, s * 0.35))), (5 + 2.2 * charge) * big, 1.25 * big, 3.4, t, 20 + s + (n === 'L' ? 0 : 7), false, 11);
  for (let i = 0; i < 4; i++) { const q = (t * 1.9 + hash(i, 1, 41)) % 1; if (hash(i, 2, 41) < 0.35 + 0.5 * fire) spark(o, add(heart, [Math.sin(i * 2.4 + t * 5) * 2.2, Math.cos(i * 3.1 + t * 4) * 1.6, 3 + q * 9]), q < 0.5 ? 4 : 2, 0.42); }
  o.fires.push({ p: heart, r: 11 + 5 * charge, k: (0.75 + 0.35 * charge) * big });
  o.hearths.push({ p: heart, r: 13 + 7 * charge, a: (0.3 + 0.14 * charge) * big, c: '#ff6a86' });
}

/** HIM, at a moment, seen from side `v`. `which`: the move. */
export function minifm(m: Moment, v: number, which = ''): Figure {
  const o = new Figure(), { s, q } = m, Cf = s.chest as F3, [cf, cl, cu] = Cf, be = s.belly as F3, ph = m.wind, t = m.t, lit = 1 - clamp(q.out), gale = clamp(q.gale), charge = clamp(q.pAz - 1), handFire = Math.max(0, q.pAz);
  const raw = mul(m.come, -1.4), lag: V3 = len(raw) > 3 ? mul(raw, 3 / len(raw)) : raw, dying = which === 'dying';
  const f = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]), l: V3 = [-f[1], f[0], 0];
  // --- HIS ROBE: from his neck, narrow at the waist, hanging plumb to a hem that is off the floor and on fire ---
  const waist = add(s.pelvis, mul(s.hips[2], B.waist * 0.6)), hemZ = FM_HEM_UP * K + (s.pelvis[2] - pelvisUpOf(MINI_FM_LOOK)), hipZ = s.pelvis[2] - 1.5 * K, blown = 1.5 * K * gale;
  const low = (k: number): [V3, V3, V3] => { const d = B.pelvisDeep + 2.6 * K + (HEM_WIDE * K - 2.6 * K) * k + blown * k, w = B.pelvisHalf + 2.6 * K + (HEM_WIDE * K - 2.6 * K) * k + blown * k; return [[s.pelvis[0] + lag[0] * k, s.pelvis[1] + lag[1] * k, hipZ + (hemZ - hipZ) * k], mul(f, d), mul(l, w)]; };
  const pts: [V3, V3, V3, number][] = [
    [add(s.neck, mul(cu, K)), mul(cf, 4.2 * K), mul(cl, 5.2 * K), 0.1], [lerp3(s.ribs, s.neck, 0.7), mul(cf, B.ribDeep + 2 * K), mul(cl, B.shoulderHalf + 0.2 * K), 0.25], [s.ribs, mul(cf, B.ribDeep + 1.9 * K), mul(cl, B.ribHalf + 2.1 * K), 0.4],
    [waist, mul(be[0], B.waistDeep + 1.9 * K), mul(be[1], B.waistHalf + 1.9 * K), 0.45], [...low(0), 0.7], [...low(0.5), 1.0], [...low(1), 1.3]];
  let at = 0;
  const hoops: Hoop[] = pts.map(([c, u, v, fold], i) => { if (i) at += Math.max(0.8, len(sub(c, pts[i - 1][0]))); return { c, u, v, fold, at }; });
  const [hc, hu, hv] = low(1);
  hoops.push({ c: add(hc, [lag[0] * 0.3, lag[1] * 0.3, -4.6 * K]), u: mul(hu, 1.16), v: mul(hv, 1.16), fold: 1.7, at: at + 4.6 * K });
  o.part = 'robe';
  robe(o, 'robe', hoops, { m: C.Plum, folds: 8, seed: 4.4, torn: 7.5, ph, inside: C.Lining, burn: lit > 0.05 ? 0.6 : 0, parts: true, dk: -0.06 });
  // (its tatters, trailing and curling up at their ends, the pink lining showing, each burning at its tip; embers dropping off them)
  withFmLook(MINI_FM_LOOK, () => fmTails({ c: hc, f: norm(hu), l: norm(hv), deep: len(hu), wide: len(hv) }, ph * TAU, gale, lag)).forEach(({ pts: T, r }, j) => {
    const L = T.map((_, k) => (k ? len(sub(T[k], T[k - 1])) : 0)).reduce<number[]>((a, d) => [...a, (a[a.length - 1] ?? 0) + d], []), end = L[L.length - 1], out = norm(sub(T[T.length - 1], T[0]), f), side = norm(cross([0, 0, 1], out));
    const p = o.piece(C.Plum, 'robe', { inside: C.Lining, dk: j % 2 ? -0.13 : -0.05, paint: (u, a) => { const left = end - u, e = noise(u * 0.9 - t * 3 + j * 3, a * 4, 12); if (lit > 0.05 && left < 0.5 + 2.4 * e * e) return { m: C.Flame, tone: left < 0.5 && e > 0.6 ? 4 : e > 0.45 ? 2 : 1 }; return left < 3.2 ? { m: C.Lining, dk: -0.04 } : Math.sin(a * TAU * 2) > 0.7 ? { dk: -0.12 } : null; } });
    o.tube(p, T.map((v, k) => (k ? v : add(v, [0, 0, 1.5]))), T.map((_, k) => (r * 1.5 + 0.35) * (1 - 0.86 * (k / (T.length - 1)))), { n: 9, flat: [norm(cross(side, norm(sub(T[1], T[0])))), 0.45] });
    if (lit > 0.05) { const life = (ph * 2 + hash(j, 1, 223)) % 1, tip = T[T.length - 1], z = tip[2] - 9 * (life / 0.65) ** 1.6; if (life < 0.65 && z > 0.6) spark(o, [tip[0], tip[1], z], life < 0.25 ? 4 : life < 0.45 ? 3 : 2, 0.45); }
  });
  if (lit > 0.05 && s.pelvis[2] > 6) { o.fires.push({ p: add(hc, [0, 0, -5]), r: 10, k: 0.5 * lit }); o.hearths.push({ p: [s.pelvis[0], s.pelvis[1], 0.5], r: 15 + 3 * gale, a: 0.3 * lit, c: '#ff4f8a' }); }

  // --- HIS ARMS: the sleeves fallen back to the elbow, bare bone out of them; a claw of fire in each hand ---
  for (const n of ['L', 'R'] as const) {
    const L = n === 'L', el = L ? s.elbowL : s.elbowR, h = L ? s.handL : s.handR, [fore, , e2] = sleeve(o, n, L ? s.shoulderL : s.shoulderR, el, h, { m: C.Plum, up: 2.7 * K, mouth: 3.5 * K, reach: 1.5 * K, hang: (3.6 + 2 * gale) * K, lag, arm: 0.72, bare: C.Bone, inside: C.Lining });
    o.part = `arm${n}`;
    // (the second bone of his forearm beside the first, the wrist's knob)
    const b2 = o.piece(C.Bone, o.part, { dk: -0.12 });
    o.tube(b2, [add(el, add(mul(fore, 1), mul(e2, 0.9))), add(lerp3(el, h, 0.55), mul(e2, 1.25)), add(h, add(mul(fore, -0.6), mul(e2, 0.5)))], [0.75, 0.55, 0.7], { n: 7 });
    claw(o, n, h, fore, norm([h[0] - s.ribs[0], h[1] - s.ribs[1], 0], cl), clamp((1 - handFire) / 0.8), clamp(q.draw), handFire, charge, lit, t);
  }

  // --- THE MANTLE, stiff and broad over his shoulders; BONES ROUND IT, each hung on its cord from the edge ---
  const face = s.face as F3, capeC = add(add(s.neck, mul(cu, -7.6 * K)), mul(lag, 0.4)), capeU = B.ribDeep + (4.4 + gale) * K, capeV = B.shoulderHalf + (6.6 + gale) * K, N = 72;
  const edge = (a: number): V3 => { const rear = Math.max(0, -Math.cos(a)), fore = Math.max(0, Math.cos(a)) ** 3; return add(add(capeC, add(mul(cf, Math.cos(a) * capeU), mul(cl, Math.sin(a) * capeV))), [0, 0, (-rear * 2.6 - fore * DIP + Math.sin(ph * TAU * 2 + a * 3) * 0.4 - gale * rear * 1.5) * K]); };
  const fold = (a: number, k: number): number => 1 + 0.055 * k * (0.65 * Math.sin(a * 9 + 1.2) + 0.35 * Math.sin(a * 14 + 0.4));
  o.part = 'mantle';
  const cape = o.piece(C.Plum, 'mantle', { dk: 0, inside: C.Lining, insideDk: -0.2, paint: (a, k) => (k > 0.93 ? { dk: -0.16 } : k > 0.86 && Math.sin(a * TAU * 46) > 0.2 ? { m: C.Bone, dk: -0.2 } : noise(a * 24, k * 5, 13) > 0.76 ? { dk: -0.07 } : null) }), rows: V3[][] = [];
  for (let i = 0; i <= 9; i++) {
    const k = i / 9, A = add(s.neck, mul(cu, 3.2 * K)), M = add(s.neck, mul(cu, -0.6 * K));
    rows.push(Array.from({ length: N + 1 }, (_, j) => { const a = (j / N) * TAU, ca = Math.cos(a), sa = Math.sin(a), w = fold(a, k), top = add(A, add(mul(cf, ca * 4.6 * K), mul(cl, sa * 5.4 * K))), mid = add(M, add(mul(cf, ca * (B.ribDeep + 3.4 * K)), mul(cl, sa * (B.shoulderHalf + 5.0 * K)))), low2 = edge(a), p = k < 0.4 ? lerp3(top, mid, k / 0.4) : lerp3(mid, low2, (k - 0.4) / 0.6), c = lerp3(A, capeC, k); return add(c, mul(sub(p, c), w)); }));
  }
  o.net(cape, rows.reverse(), (i, j) => [j / N, 1 - i / 9], { closed: true });
  for (let i = 0; i < 15; i++) {
    const a = ((i + 0.5) / 15) * TAU, top = add(edge(a), mul(norm(sub(edge(a), capeC)), 0.5)), long = (4.2 + 1.8 * hash(i, 1, 331)) * K, sw = Math.sin(ph * TAU * 2 + i * 0.8) * 0.7 + gale * 1.5, out = norm([Math.cos(a) * cf[0] + Math.sin(a) * cl[0], Math.cos(a) * cf[1] + Math.sin(a) * cl[1], 0]), end = add(top, add([0, 0, -long], add(mul(out, sw * 0.6), mul(lag, 0.5)))), g = `bone${i}`;
    const b = o.piece(C.Bone, g, { dk: i % 2 ? -0.06 : 0.05 }), p = lerp3(top, end, 0.12);
    o.tube(b, [p, lerp3(p, end, 0.25), lerp3(p, end, 0.7), end], [0.82, 0.58, 0.55, 0.92], { n: 8 });
  }
  // (his head held up a little out of October's stoop, so that one sees the whole of his mask from above, as October laid it)
  const seen = waysOf(norm([face[0][0], face[0][1], face[0][2] * 0.35 + 0.3]), face[2]);
  cowled(o, plus(s.head, face, 1.3 * K, 0, 1.6 * K), seen, [7.0 * K, 6.5 * K, 7.4 * K], { v, lag, ph, glare: dying && s.head[2] < -2 ? 0 : lit * (1 + 0.8 * clamp(q.pt)), m: C.Plum, dk: -0.1, mask: true, point: 1.15 });

  o.part = 'air';
  // HIS FIRE as it pours from between his claws: a blaze there, white gold at its heart
  if (which === 'attack' && lit > 0.05) {
    const c = add(lerp3(s.handL, s.handR, 0.5), add(mul(cf, 2.6 * K), [0, 0, 1.6])), on = step(MINI_HIT - 0.05, MINI_HIT, t) * (1 - step(MINI_STOP, MINI_STOP + 0.2, t)), burst = on * (1 - step(MINI_HIT, MINI_HIT + 0.22, t));
    if (on > 0.05) {
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + t * 7, d = add(mul(cl, Math.cos(a)), [0, 0, Math.sin(a)]); tongue(o, 'blast', add(c, mul(d, 0.8)), norm(add(mul(cf, 0.8 + burst), mul(d, 0.8))), (5.5 + 5 * burst) * on, (1.7 + 1.0 * burst) * on, 5.6, t, 40 + i); }
      const w = o.piece(C.Flame, 'blast', { glow: true, noShade: true, paint: () => ({ tone: 6 }) });
      o.lump(w, c, waysOf(cf, [0, 0, 1]), [2.4 * on, 2.7 * on, 2.5 * on]);
      o.fires.push({ p: c, r: 17 + 8 * burst, k: 0.9 * on }); o.hearths.push({ p: c, r: 18 + 14 * burst, a: 0.42 * on, c: '#ff8a6a' });
    }
    if (t > MINI_STRIKE[0] + 1e-6 && t < MINI_HIT + 0.07) torn(o, t);
  }
  // EMBERS up off the floor round him as he calls the dead
  if (which === 'raise' && lit > 0.05) {
    const pull = step(MINI_RAISE.rise - 0.5, MINI_RAISE.rise - 0.1, t) * (1 - step(MINI_RAISE.hold, MINI_RAISE.hold + 0.3, t));
    for (let i = 0; i < 20; i++) { if (hash(i, 9, 341) > pull + 0.02) continue; const life = (t * 1.3 + hash(i, 1, 341)) % 1, a = hash(i, 2, 341) * TAU, r = (9 + 11 * hash(i, 3, 341)) * K; spark(o, [s.pelvis[0] + Math.cos(a) * r, s.pelvis[1] + Math.sin(a) * r, 1 + life * 34 * K], life < 0.4 ? 4 : 2, 0.5); }
    if (pull > 0.05) o.hearths.push({ p: [s.pelvis[0], s.pelvis[1], 2], r: 24 * K, a: 0.3 * pull, c: '#ff7a6c' });
  }
  if (dying) ends(o, m, v);
  return o;
}
/** THE AIR HIS CLAWS TEAR as he throws them forward: two torn sheets, his fire's own colours, seen only past him. */
function torn(o: Figure, t: number): void {
  const N = 14, age = Math.round(Math.max(0, t - MINI_HIT) * 30), to = Math.min(t, MINI_HIT);
  for (const n of ['handL', 'handR'] as const) {
    const rows: V3[][] = [];
    for (let i = 0; i <= N; i++) { const g = momentOf(miniActionMob(), MOVES().attack, MINI_STRIKE[0] - 0.01 + ((to - MINI_STRIKE[0] + 0.01) * i) / N).s; rows.push(Array.from({ length: 6 }, (_, j) => add(g[n], [0, 0, (j - 1.5) * 1.35 * (0.4 + (0.6 * i) / N)]))); }
    const s = o.piece(C.Flame, 'air', { air: true, bold: 1.5, behind: 30, paint: (u, x) => { const k = u / N, lane = Math.floor(x * 5), begins = 0.12 + 0.5 * hash(lane, 5, n === 'handL' ? 7 : 9) + age * 0.3; return k < begins + 0.1 * noise(lane * 3, u * 0.8, 9) ? { gone: true } : { tone: clamp((k > 0.75 ? 4 : k > 0.45 ? 2 : 1) - age, 0, 6) }; } });
    o.net(s, rows, (i, j) => [i, j / 5]);
  }
}
/** HIS OWN FIRE TAKES HIM: it runs up his arms and out of his mask; a ring of it bursts up off the floor and he burns down into it; the scorch, the heap of his empty robe,
 *  and his mask, spat out, tumbling, lying on the heap. */
function ends(o: Figure, m: Moment, v: number): void {
  const { s, t } = m, X = s.pelvis[0], Y = s.pelvis[1], { burst: T0, under, land, out } = MINI_DIES;
  const wild = step(0.12, 0.4, t) * (1 - step(0.9, under, t)), high = 56 * K * step(T0 - 0.04, T0 + 0.08, t) * (1 - step(1.15, out, t));
  if (wild > 0.05) {
    for (const [h, e, k] of [[s.handL, s.elbowL, 0], [s.handR, s.elbowR, 5]] as const) for (let i = 0; i < 3; i++) { const p = lerp3(h, e, 0.15 + i * 0.32); if (p[2] > 0) tongue(o, 'wild', p, [0, 0, 1], (6 + 6 * wild) * (1 - i * 0.2), 1.9, 5, t, 50 + i + k); }
    if (s.head[2] > 2) tongue(o, 'wild', add(s.head, [0, 0, 2]), [0, 0, 1], 12 * wild, 2.8, 5, t, 61);
  }
  if (high > 2) {
    for (let j = 0; j < 9; j++) { const a = (j / 9) * TAU + 0.3, r = (7 + 3.5 * step(T0, T0 + 0.3, t)) * K, tall = high * (0.42 + 0.4 * hash(j, 1, 711)) * (0.85 + 0.15 * Math.sin(t * 15 + j)); tongue(o, `ring${j % 2}`, [X + Math.cos(a) * r, Y + Math.sin(a) * r * 0.9, 0.2], norm([-Math.cos(a) * 0.12, -Math.sin(a) * 0.12, 1]), tall, 1.7 + 1.3 * hash(j, 2, 711) * (high / (56 * K)), j % 2 ? 5.0 : 3.9, t, 70 + j, true); }
    o.fires.push({ p: [X, Y, 9], r: 24, k: 0.85 * (high / (56 * K)) }); o.hearths.push({ p: [X, Y, 12], r: 24 + high * 0.45, a: 0.5 * clamp(high / (40 * K)), c: '#ff7a6c' });
    for (let i = 0; i < 12; i++) { const life = (t * 1.6 + hash(i, 3, 713)) % 1, a = hash(i, 4, 713) * TAU, r = (6 + 10 * hash(i, 5, 713) + 6 * life) * K; if (hash(i, 2, 713) < high / 40) spark(o, [X + Math.cos(a) * r, Y + Math.sin(a) * r, 6 + life * 60 * K], life < 0.4 ? 5 : 2, 0.5); }
  }
  // (the heap of the empty robe, sunk in folds, its edges still glowing; the soot round it)
  const heap = step(0.95, under, t);
  if (heap > 0.05) {
    o.part = 'heap';
    const g = 1 - step(1.75, out + 0.05, t), s2 = o.piece(C.Plum, 'heap', { dk: -0.02, paint: (a, k) => { const e = noise(a * 24, k * 5, 23); return k > 0.88 - 0.12 * e && (Math.sin(a * TAU * 13) > 0 || e > 0.5) ? { gone: true } : k > 0.66 && g > 0.05 && e > 0.62 ? { m: C.Flame, tone: 1 + Math.round(2 * g) } : k > 0.62 ? { dk: -0.18 } : Math.sin(a * TAU * 9 + k * 5) > 0.75 ? { m: C.Lining, dk: -0.1 } : null; } }), rows: V3[][] = [];
    for (let i = 0; i <= 10; i++) { const k = i / 10; rows.push(Array.from({ length: 61 }, (_, j) => { const a = (j / 60) * TAU, r = (0.3 + k * 14.5 * (1 + 0.13 * Math.sin(a * 5 + 1) + 0.07 * Math.sin(a * 11))) * K * heap; return [X + Math.cos(a) * r, Y + Math.sin(a) * r * 0.92, Math.max(0.15, (1 - k ** 1.5) * 5.6 * K * heap * (1 + 0.3 * Math.sin(a * 4 + k * 6) * k + 0.25 * Math.sin(a * 9) * k * (1 - k) * 4))] as V3; })); }
    o.net(s2, rows.reverse(), (i, j) => [j / 60, 1 - i / 10], { closed: true });
  }
  if (t < under) return;
  o.part = 'fallen';
  const a: V3 = [X, Y, 4 * K], b: V3 = [X + 3.4 * K, Y + 2.2 * K, 7.2 * K], k = clamp((t - under) / (land - under)), hop = clamp((t - land) / 0.14), z = k < 1 ? 4 * 26 * K * k * (1 - k) : 4 * 3 * K * hop * (1 - hop);
  // (it comes to lie on its back, tipped toward him who looks)
  const S = SIDES[v], F = turned([[S.f[1], S.l[1], 0], [-S.l[1], S.f[1], 0], [0, 0, 1]], 14, 52 + 720 * (1 - k) - 14 * Math.sin(hop * Math.PI), 12);
  mask(o, add(lerp3(a, b, k), [0, 0, z]), F, [4.4, 4.3, 5.0], 0, 'fallen');
}

const MOVES = (): Record<string, MobMove> => { const M = miniActionMob(); return { stand: M.stand, walk: M.walk!, attack: M.attack, reel: M.reel!, dying: M.dying!, ...(M.more as Record<string, MobMove>) }; };
export const miniMoment = (which: string, t: number): Moment => momentOf(miniActionMob(), MOVES()[which], t);
export function paintMini(which: string, t: number, v: number, how: { rim?: boolean } = {}): Picture & { flat: Uint8Array } {
  return paintPicked(minifm(miniMoment(which, t), v, which), v, CULT_LOOK, how);
}

/** As the game asks for them (fleshmancer_anew.gd): October's lists, their lengths and times; his glide sixteen pictures to its second where October had eight. */
export interface MClip { n: number; fps: number; of: string; at: (i: number) => number; hold?: (i: number) => number }
const F30 = (i: number): number => i / 30;
export const MINI_CLIPS: Readonly<Record<string, MClip>> = {
  idle: { n: 30, fps: 10, of: 'stand', at: (i) => i / 10 },
  walk: { n: 16, fps: 16, of: 'walk', at: (i) => i / 16 },
  attack: { n: 69, fps: 30, of: 'attack', at: (i) => Math.min(MINI_LONG, F30(i)), hold: (i) => (i > 22 && i < 46 ? i : i - (i % 2)) },
  die: { n: 41, fps: 20, of: 'dying', at: (i) => i / 20 },
  reel: { n: 13, fps: 30, of: 'reel', at: F30 },
  raise: { n: 67, fps: 30, of: 'raise', at: F30, hold: (i) => i - (i % 2) },
  setOff: { n: 13, fps: 30, of: 'setOff', at: F30 },
  halt: { n: 16, fps: 30, of: 'halt', at: F30 },
};
export function miniFrame(list: string, i: number, v: number): Picture {
  const c = MINI_CLIPS[list], t = c.at(c.hold ? c.hold(i) : i);
  // (his fire out: no enemy's edge of light on what lies)
  return paintMini(c.of, t, v, { rim: c.of !== 'dying' || t < MINI_DIES.out - 0.05 });
}
