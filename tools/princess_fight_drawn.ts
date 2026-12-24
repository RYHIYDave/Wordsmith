// THE PRINCESS'S NEW FIGHT, DRAWN: the figures in it (tools/princess_fight_drawn.py lays them out over her lawn). Nothing of this is in the game.
//   npx tsx tools/princess_fight_drawn.ts <out dir> [names]     one picture an actor, and <name>.json: where its floor point is in it, and where its things are
import { mkdirSync, writeFileSync } from 'node:fs';
import { at3, paintPw } from '../src/art/princess_anew';
import { crown, feathered, flatF, swan, train, vine } from '../src/art/princess_flock';
import type { Neck, Sw } from '../src/art/princess_flock';
import { PW_MOVES, bonesAt, clothOf, extraAt, frameOf } from '../src/art/princess_anew_moves';
import type { P, PwFrame, PwMove } from '../src/art/princess_anew_moves';
import { Solid7, along, paint7, ramp7, ring } from '../src/art/anew_solid';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { edge, hash } from '../src/art/kit';
import { ENEMY_RIM } from '../src/art/mkit';
import { paintMobOn } from '../src/art/new_mobs3';
import { PR_CANVAS } from '../src/art/princess';
import { PRINCESS } from '../src/art/princess_moves';
import { stage } from '../src/art/skin';
import { add, buildOf, cross, dot, lerp3, mul, norm, solve, standing, sub } from '../src/art/skeleton';
import type { Skeleton, V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';

const out = process.argv[2], only = process.argv[3]?.split(',');
mkdirSync(out, { recursive: true });
const TAU = Math.PI * 2, D = Math.PI / 180;
/** How large it is drawn: 1.5 the lawn seen near, 1 as the phone shows it (an actor whose name ends in `_s`). */
let K = 1.5;
type Side = keyof typeof EIGHT_VIEW;
/** Her own size in the new fight: a little greater than she is painted now, legs and gown with her. */
export const BIG = 1.12;

const hands = (l: V3, r: V3, le = -30, re = 30): P => ({ lhIn: 1, lhx: l[0], lhy: l[1], lhz: l[2], le, rhIn: 1, rhx: r[0], rhy: r[1], rhz: r[2], re });
// --- the actors ------------------------------------------------------------------------------------------------------------------------------------------
interface Made { d: Uint8ClampedArray; w: number; h: number; ax: number; ay: number; keys: Record<string, readonly [number, number]> }
const crop = (d: Uint8ClampedArray, W: number, H: number, ax: number, ay: number, keys: Record<string, readonly [number, number]>): Made => {
  let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, o = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) o.set(d.subarray(((y + y0) * W + x0) * 4, ((y + y0) * W + x1 + 1) * 4), y * w * 4);
  return { d: o, w, h, ax: ax - x0, ay: ay - y0, keys };
};
/** A thing of its own, at the pictures' size. */
function thing(side: Side, make: (b: Solid7) => Record<string, V3> | void, rim: string | null = ENEMY_RIM, k = 1): Made {
  const b = new Solid7(), key = make(b) ?? {}, KK = K * k; for (const s of b.stuffs) if (s.whole) s.whole *= KK * KK * 0.7;
  for (const q of b.tris) (q as { p: unknown }).p = q.p.map((p) => mul(p, KK)); b.dots.forEach((d) => { d.p = mul(d.p, KK); });
  const o = stage(EIGHT_VIEW[side], 0, 0, { w: 4, h: 4 }); let x0 = 0, x1 = 0, y0 = 0, y1 = 0; for (const q of b.tris) for (const p of q.p) { const [x, y] = o.at(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const ax = Math.ceil(-x0) + 8, ay = Math.ceil(-y0) + 8, W = ax + Math.ceil(x1) + 8, H = ay + Math.ceil(y1) + 8, st = stage(EIGHT_VIEW[side], ax, ay, { w: W, h: H }), px = paint7(b, st, [], W, H, null).px;
  if (rim) edge(px, rim);
  const keys: Record<string, readonly [number, number]> = {}; for (const [n, v] of Object.entries(key)) { const q = o.at(mul(v, KK)); keys[n] = [q[0], q[1]]; }
  return crop(px.d as Uint8ClampedArray, W, H, ax, ay, keys);
}
interface Her { more?: (b: Solid7, s: Skeleton) => void; bare?: boolean; grip?: boolean; train?: readonly [number, number, number?] | null; pose?: P; deg?: number; grey?: boolean; old?: boolean }
/** Her, at a moment of a move she has; `pose`: some of it otherwise. */
function her(mv: string, i: number, side: Side, o: Her = {}): Made {
  let fr = frameOf(PW_MOVES[mv], i);
  if (o.pose) { const m: PwMove = { name: 'drawn', fps: 10, n: 1, long: 1, pose: () => ({ ...PW_MOVES[mv].pose(i / PW_MOVES[mv].fps), ...o.pose }), x: () => PW_MOVES[mv].x?.(i / PW_MOVES[mv].fps) ?? {} }; fr = { m, i: 0, t: 0, s: bonesAt(m, 0), x: extraAt(m, 0), cloth: clothOf(m)[0] } as PwFrame; }
  const more = (b: Solid7, s: Skeleton): void => { if (!o.old && fr.x.drop < 0.3) crown(b, s, o.grey); if (o.train !== null && !fr.x.steed) { const [l, a, z] = o.train ?? [96, 24, 0]; train(b, s, l, a, z ?? 0, o.grey); } o.more?.(b, s); };
  const p = paintPw(fr, EIGHT_VIEW[side], { bare: o.bare, grip: o.grip, more }, null, ENEMY_RIM, K * (o.old ? 1 : BIG), o.deg ?? 0), st = stage(EIGHT_VIEW[side], 0, 0, { w: 4, h: 4 }), kk = K * BIG, at = (v: V3): readonly [number, number] => { const q = st.at(mul(v, kk)); return [q[0], q[1]]; };
  { // (the burning hairs of the shoots she no longer has: loose dots in the air)
    const W = p.px.w, d = p.px.d, seen = new Uint8Array(W * p.px.h);
    for (let k = 0; k < seen.length; k++) { if (seen[k] || !d[k * 4 + 3]) continue; const q = [k]; seen[k] = 1; for (let i = 0; i < q.length; i++) for (const e of [-1, 1, -W, W, W + 1, W - 1, 1 - W, -W - 1]) { const n = q[i] + e; if (n >= 0 && n < seen.length && !seen[n] && d[n * 4 + 3]) { seen[n] = 1; q.push(n); } } if (q.length < 7) for (const n of q) d[n * 4 + 3] = 0; }
  }
  return crop(p.px.d as Uint8ClampedArray, p.px.w, p.px.h, p.ax, p.ay, { handL: at(fr.s.handL), handR: at(fr.s.handR), head: at(fr.s.head), vine: at(p.vine[p.vine.length - 1] ?? [0, 0, 0]) });
}
const ring11 = (r: number, gap: readonly number[] = [], turn = 0): { a: number; at: V3; i: number }[] => Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * 360 + turn; return { a, i, at: [Math.cos(a * D) * r, Math.sin(a * D) * r, 0] as V3 }; }).filter((q) => !gap.includes(q.i));
/** Of what goes round her: what stands behind her (`near` false) or before her. */
const NEAR = stage('front', 0, 0, { w: 4, h: 4 });
const half = <T extends { at: V3 }>(l: T[], near: boolean): T[] => l.filter((q) => NEAR.near(q.at) > 0 === near);
/** A flock, painted as one: the places of its birds go with it, for their shadows. */
const flock = (l: Sw[]): Made => thing('front', (b) => { const keys: Record<string, V3> = {}; l.forEach((q, i) => { swan(b, q, `s${i}`); keys['b' + i] = [q.at[0], q.at[1], 0]; }); return keys; });
/** They go round her: necks low, hissing, wings half open. */
const circling = (gap: number[], near: boolean, r = 122, turn = 0): Made => flock(half(ring11(r, gap, turn), near).map(({ a, at, i }) => ({ at, yaw: a + 98, neck: 'low' as const, look: -14 + 8 * Math.sin(i * 2), wings: [30 + 14 * Math.sin(i * 1.7), 62] as const, legs: 2 as const, gape: i % 3 ? 1 : 0.4 })));
const burst = (near: boolean): Made => flock(half(ring11(116, [], 8), near).map(({ a, at, i }) => ({ at, yaw: a, neck: 'up' as const, wings: [52 + 7 * Math.sin(i * 2.3), 6] as const, pitch: 48, legs: 1 as const, gape: 1, k: 1.08 })));
const runout = (near: boolean): Made => flock(half(ring11(190, [], 8), near).map(({ a, at, i }) => ({ at, yaw: a, neck: 'low' as const, wings: [i % 2 ? 48 : 22, 14] as const, pitch: 6, legs: 2 as const, gape: 1, k: 1.08 })));
const vee = (z: number, dx: number, dy: number, yaw: number, neck: Neck = 'fly', legs = false): Sw[] => Array.from({ length: 11 }, (_, i) => { const n = Math.ceil(i / 2), e = i % 2 ? 1 : -1, x = -n * dx, y = n * e * dy, c = Math.cos(yaw * D), s = Math.sin(yaw * D); return { at: [x * c - y * s, x * s + y * c, z + 3 * Math.sin(i * 2.1)] as V3, yaw, neck, wings: [[34, 4], [-8, 8], [14, 2]][n % 3] as unknown as readonly [number, number], gape: 0.8, legs: legs ? 2 : 0 } as Sw; });
/** They carry her: `n` birds in two lines have hold of her train and beat over her, `lift` high; she hangs under them, her lash trailing through the grass. */
function carried(n: number, side: Side, lift: number, lash = true, mv = 'walk', fr = 3): Made {
  return her(mv, fr, side, { train: null, bare: true, more: (b, s) => {
    for (const q of b.tris) (q as { p: unknown }).p = q.p.map((v) => [v[0], v[1], v[2] + lift]);
    const up = (v: V3): V3 => add(v, [0, 0, lift]), [f, l] = flatF(s), nk = up(add(s.neck, mul(s.chest[0], -4))), wide = 16 + 9.2 * n, top = add(nk, add(mul(f, -34), [0, 0, 52]));
    feathered(b, (u) => { const v = 0.02 + u, p = lerp3(nk, top, v); return { p: add(p, mul(l, 4 * Math.sin(v * 3.1))), l: f, w: 5 + 33 * v ** 1.2, b: norm(sub(top, nk)), n: mul(l, dot(l, [0.7, 0.7, 0]) > 0 ? 1 : -1) }; }, 74, false, 11);
    for (let i = 0; i < n; i++) { const q = n > 1 ? (i / (n - 1)) * 2 - 1 : 0, e = i % 2 ? 1 : -1, at = add(top, add(mul(f, q * wide - 14), add(mul(l, e * 17), [0, 0, 36 + 8 * (1 - q * q) + (e > 0 ? 14 : 0)]))), tip = swan(b, { at, yaw: Math.atan2(f[1], f[0]) / D, neck: 'haul', wings: [[48, 2], [20, 6], [-24, 10], [34, 2]][i % 4] as unknown as readonly [number, number], k: 0.8, pitch: 8 }, `c${i}`), hold = add(top, mul(f, q * 34)); if (Math.abs(q) > 0.3) vine(b, `hold${i}`, Array.from({ length: 7 }, (_, j) => add(lerp3(tip, hold, j / 6), [0, 0, -7 * Math.sin((j / 6) * 3.14)])), 1.3, 7); }
    if (lash) { const h = up(s.handR); vine(b, 'lash', Array.from({ length: 26 }, (_, i): V3 => { const u = i / 25; return [h[0] - f[0] * 190 * u + l[0] * 14 * Math.sin(u * 6), h[1] - f[1] * 190 * u + l[1] * 14 * Math.sin(u * 6), Math.max(2, h[2] * (1 - Math.min(1, u * 1.9)) ** 1.5 + 3)]; }), 3, 15, false, 1); }
  } });
}
/** Round her, their necks laid over her. */
const mourn = (n: number, near: boolean, r = 40): Made => flock(Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * 360 + 10, rr = r + (i % 2) * 9; return { a, i, at: [Math.cos(a * D) * rr, Math.sin(a * D) * rr, 0] as V3 }; }).filter((q) => q.i < n && NEAR.near(q.at) > 0 === near).map(({ a, at, i }) => ({ at, yaw: a + 180 + 8 * Math.sin(i * 3), neck: 'lay' as const, look: 10 * Math.sin(i * 2), wings: i % 3 === 1 ? ([-6, 66] as const) : 'fold' as const })));
const one = (o: Partial<Sw>, side: Side): Made => thing(side, (b) => { swan(b, { at: [0, 0, 0], yaw: 0, neck: 'up', wings: 'fold', ...o }); });
/** THE LARGEST HEAP (her entrance: tools/princess_entrance_drawn.py): wings laid over wings, closed over her (`o` 0) or opening like a flower (1). The half of them that is behind her, or before her. */
const heap = (o: number, near: boolean): Made => thing('front', (b) => {
  for (const [R, n, L, off, late] of [[27, 9, 60, 0, 0], [20, 7, 60, 25, 0.25], [12, 6, 58, 10, 0.5]] as const) for (let i = 0; i < n; i++) {
    const a = ((i / n) * 360 + off) * D, out: V3 = [Math.cos(a), Math.sin(a), 0], side: V3 = [-out[1], out[0], 0]; if (NEAR.near(out) > 0 !== near) continue;
    const q = Math.max(0, Math.min(1, o * 1.5 - late)), from = (14 + 50 * q + 9 * hash(i, n, 2)) * D, to = (-128 + (92 + 128) * q + 16 * hash(i, n, 4)) * D, m = 16;
    const pts: V3[] = [at3([0, 0, 1], out, R)]; for (let k = 0; k < m; k++) { const f = from + (to - from) * ((k + 0.5) / m); pts.push(add(pts[k], add(mul(out, (Math.sin(f) * L) / m), [0, 0, (Math.cos(f) * L) / m]))); }
    const at = (u: number): V3 => { const v = Math.min(0.999, Math.max(0, u)) * m, k = Math.floor(v); return lerp3(pts[k], pts[k + 1], v - k); };
    for (const f of [1, -1]) feathered(b, (u) => { const t = norm(sub(at(u + 0.06), at(u - 0.06))), nn = norm(cross(t, side)), o0 = dot(nn, add(out, [0, 0, 0.4])) < 0 ? mul(nn, -1) : nn; return { p: at3(at(u), o0, f * 0.8), l: side, w: (8 + 13 * Math.sin(Math.PI * Math.min(1, 0.22 + u * 0.7))) * (1 - 0.72 * u ** 3), b: t, n: mul(o0, f) }; }, L * 0.6, false, 9, f > 0 && o > 0.2 && i % 3 === 0);
  }
});
/** Asleep, its head under its wing; on its feet and hissing. */
const asleep = (v: Side): Made => one({ neck: 'sleep' }, v), hissing = (v: Side): Made => one({ neck: 'low', wings: [38, 34], gape: 1, legs: 1, pitch: 6, k: 1.04 }, v);
const V8 = ['front', 'side', 'sideL', 'frontL', 'back', 'away', 'backL', 'toward'] as const;
const ALL: Record<string, () => Made> = {
  old: () => { const p = paintMobOn(PRINCESS, 'stand', 0, stage(EIGHT_VIEW.frontL, PR_CANVAS.ax, PR_CANVAS.ay, PR_CANVAS)); return crop(p.px.d as Uint8ClampedArray, PR_CANVAS.w, PR_CANVAS.h, PR_CANVAS.ax, PR_CANVAS.ay, {}); },
  anew: () => her('idle', 4, 'frontL', { train: null, old: true }), new: () => her('idle', 4, 'frontL', { train: [104, 34] }), newR: () => her('idle', 4, 'front', { train: [104, -30] }), newB: () => her('idle', 4, 'back', { train: [104, 34] }), glide: () => her('walk', 3, 'frontL', { train: [104, 14, 0.25] }), glideT_s: () => her('walk', 3, 'toward', { train: [100, 30, 0.3] }), openR_s: () => her('eleven', 24, 'frontL', { bare: true, train: [54, 60] }), flungB_s: () => her('eleven', 30, 'back', { bare: true, train: [80, 10, 0.5] }), glideT: () => her('walk', 3, 'toward', { train: [100, 30, 0.3] }),
  still: () => her('idle', 4, 'frontL', { train: [54, 60] }), point: () => her('idle', 4, 'side', { bare: true, train: [60, 40], pose: { yaw: 0, twist: 14, pitch: 8, bend: 8, faceTurn: 0, faceUp: 2, ...hands([-8, 18, -10], [31, -9, 9], -40, 10) } }), alone: () => her('idle', 14, 'sideL', { bare: true, train: [84, -40] }),
  cocked: () => her('vow', 24, 'frontL', { bare: true, train: [54, 60] }), open: () => her('eleven', 24, 'frontL', { bare: true, train: [54, 60] }), fling: () => her('eleven', 30, 'side', { bare: true, train: [96, 10, 0.5] }),
  lash1: () => her('attack', 20, 'side', { train: [92, 30] }), lash2: () => her('attack', 24, 'side', { train: [84, 62, 0.4] }), lash3: () => her('attack', 26, 'side', { train: [84, 62] }),
  circB: () => circling([], false), circF: () => circling([], true), gapB: () => circling([1], false), gapF: () => circling([1], true), holeB: () => circling([9, 10], false, 122, 6), holeF: () => circling([9, 10], true, 122, 6),
  burstB: () => burst(false), burstF: () => burst(true), runB_s: () => runout(false), runF_s: () => runout(true),
  offB_s: () => flock(vee(16, 44, 40, 135, 'low', true).map((q, i) => ({ ...q, at: [q.at[0], q.at[1], i < 7 ? 10 + 26 * (1 - Math.ceil(i / 2) / 4) : 0] as V3, wings: [i % 2 ? 44 : -4, 6] as const, legs: i < 7 ? 0 : 2 }))),
  vee_s: () => flock(vee(20, 58, 62, -45)), veeB_s: () => flock(vee(20, 58, 62, -45).slice(3)), veeF_s: () => flock(vee(20, 58, 62, -45).slice(0, 3)),
  carry_s: () => carried(11, 'sideL', 62, false), swing: () => carried(11, 'sideL', 20), lowL: () => carried(8, 'sideL', 4), swing_s: () => carried(11, 'sideL', 20), low_s: () => carried(8, 'side', 6), lowL_s: () => carried(8, 'sideL', 4),
  down: () => her('snare', 27, 'frontL', { bare: true, train: [70, 70] }),
  spear: () => one({ neck: 'fly', wings: [40, 6], roll: -14, gape: 1, k: 1.1 }, 'side'), spear2: () => one({ neck: 'fly', wings: [-14, 10], roll: -10, gape: 1, k: 1.1 }, 'side'), spearUp: () => one({ neck: 'fly', wings: [30, 4], roll: 34, gape: 0, k: 1.05 }, 'back'), goes: () => one({ neck: 'low', wings: [50, 10], legs: 2, pitch: 10, gape: 1, k: 1.05 }, 'side'),
  ...Object.fromEntries(V8.flatMap((v) => [[`awake_${v}`, () => one({}, v)], [`dazed_${v}`, () => one({ neck: 'sleep' }, v)], [`fly1_${v}`, () => one({ neck: 'fly', wings: [40, 4], pitch: 10 }, v)], [`fly2_${v}`, () => one({ neck: 'fly', wings: [-12, 8], pitch: 6 }, v)], [`fly1_${v}_s`, () => one({ neck: 'fly', wings: [40, 4], pitch: 10 }, v)], [`fly2_${v}_s`, () => one({ neck: 'fly', wings: [-12, 8], pitch: 6 }, v)], [`hiss_${v}`, () => one({ neck: 'low', wings: [34, 60], legs: 2, gape: 1 }, v)], [`rear_${v}`, () => one({ neck: 'up', wings: [50, 6], pitch: 48, legs: 1, gape: 1, k: 1.08 }, v)]] as [string, () => Made][])),
  hush: () => her('vow', 24, 'frontL', { bare: true, train: [84, 40] }), gone: () => her('vow', 27, 'frontL', { bare: true, train: [60, 60], pose: { pz: -26, bend: 34, pitch: 16, faceUp: -30, ...hands([13, -7, -8], [13, 7, -8], -30, 30) } }), reel: () => her('reel', 3, 'sideL', { bare: true, train: [84, -50, 0.4] }),
  form: () => her('rideForm', 26, 'side'), leap: () => her('rideLeap', 19, 'side'), land: () => her('rideLeap', 27, 'side'),
  end1: () => her('die', 24, 'frontL', { bare: true, grey: true, train: [88, 34] }), end3: () => her('die', 48, 'frontL', { bare: true, train: null }), end2: () => her('die', 60, 'frontL', { bare: true, train: null }),
  ...Object.fromEntries([0, 0.3, 0.62, 1].flatMap((o, i) => [[`heap${i}B`, () => heap(o, false)], [`heap${i}F`, () => heap(o, true)], [`heap${i}B_s`, () => heap(o, false)], [`heap${i}F_s`, () => heap(o, true)]])),
  ...Object.fromEntries(V8.flatMap((v) => [[`asleep_${v}_s`, () => asleep(v)], [`awake_${v}_s`, () => one({}, v)], [`hissing_${v}`, () => hissing(v)], [`hissing_${v}_s`, () => hissing(v)], [`up1_${v}_b`, () => one({ neck: 'fly', wings: [46, 4], pitch: 14 }, v)], [`up2_${v}_b`, () => one({ neck: 'fly', wings: [-22, 8], pitch: 14 }, v)]])),
  crouch: () => her('vow', 27, 'frontL', { bare: true, train: null, pose: { pz: -20, bend: 30, pitch: 12, faceUp: -26 } }), lips: () => her('vow', 24, 'frontL', { bare: true, train: null }),
  mournB: () => mourn(11, false), mournF: () => mourn(11, true), heapB: () => mourn(11, false, 30), heapF: () => mourn(11, true, 30),
};
if (only?.[0] === 'list') { console.log(Object.keys(ALL).join(' ')); process.exit(0); }
for (const [n, f] of Object.entries(ALL)) {
  if (only && !only.includes(n)) continue;
  K = n.endsWith('_s') ? 1 : n.endsWith('_b') ? 3 : 1.5;
  const m = f(); writeFileSync(`${out}/${n}.png`, encodePng(m.w, m.h, Buffer.from(m.d))); writeFileSync(`${out}/${n}.json`, JSON.stringify({ ax: m.ax, ay: m.ay, w: m.w, h: m.h, keys: m.keys }));
}
