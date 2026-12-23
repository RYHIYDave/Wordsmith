// THE FOREMAN, the logging camp's boss: a huge man who has cut down a forest and is not finished. His saw is a two-man saw, longer than he
// is, a grip at each end, and he swings it alone. WHAT IS HIS AND NOBODY ELSE'S: THE OTHER MAN'S GLOVES. The far grip is still held: a pair
// of gloves, laced tight round it, nobody in them, the torn cuffs flapping. The forest took whoever wore them. He has never unlaced them,
// and he still leaves the pause in his stroke for the other to pull. (For the fight: at half his life the forest takes hold of that grip,
// and the saw is pulled from both ends again, as it was made to be.) Pictures only (tools/jungle_look.ts).
import type { Ramp } from './kit';
import { ENEMY_RIM } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import { IRON, OLD, ROPE } from './jungle_camp';
import type { Thing } from './jungle_camp';
import { APRON, HAIRS, LINEN, SKINS, SLATE, dusty } from './jungle_folk';
import { D, Fig, dot3, hash, jointsOf, lerp, lerp3, len3, mod, shadeOf, vnoise } from './jungle_kit';
import type { Canvas, Frame, ManPose } from './jungle_kit';

const F: Frame = { hipU: 28, hipOut: 5.4, thigh: 18, shin: 17.2, waist: [0, 0, 31], shoulder: [0, 12.6, 47.5], neck: [2, 0, 50], armUp: 14.4, armFore: 14 };
const STEEL: Ramp = ['#3c4068', '#7074a0', '#aeb0ce', '#e2deee', '#fffaf0'];
const GLOVE: Ramp = ['#5a2a1c', '#a05420', '#dc8e30', '#ffc860', '#fff0b4'];
export interface SawWay { /** the middle of the blade from his grip (0) to the far one (1); which way its teeth look there */ at: (t: number) => V3; teeth: (t: number) => V3 }
export interface ForemanLook extends Partial<ManPose> { saw: SawWay; peg: V3; both: boolean; look?: number }
export const FOREMAN: Canvas = { w: 860, h: 520, ax: 430, ay: 380 };
export function foreman(yaw: number, L: ForemanLook, k = 2.35): Thing & { tip: V3 } {
  const g = new Fig(yaw, undefined, k), sd = 5;
  const peg = norm(L.peg), hr = L.handR ?? ([14, -10, 40] as V3);
  const P: ManPose = { hip: [0, 0, -1], hips: [2, 0, 0], chest: [6, 0, 0], head: [0, 0, 0], footR: [-6, -9, 2.8], footL: [8, 9, 2.8], ...L, handR: hr, handL: L.both ? add(hr, mul(peg, 6.2)) : L.handL ?? [6, 14, 33] };
  if (L.look !== undefined) P.head = [P.head[0], P.head[1], Math.max(-62, Math.min(62, L.look - (yaw + P.hips[2] + P.chest[2])))];
  const J = jointsOf(F, P), q3 = 2.4;
  const d = (r: Ramp, much: number, own?: Parameters<typeof dusty>[3]) => { const f = dusty(r, much, sd, own); return (h: Parameters<typeof f>[0]): string | null => f({ ...h, p: mul(h.p, 1 / (k * 0.62)) }); };
  const shirt = g.sc.mat({ ramp: LINEN, paint: d(LINEN, 0.7, (h) => { const n = vnoise([h.p[0], h.p[1], h.p[2] * 0.35], 2.6, 7); return n < 0.33 ? shadeOf(LINEN, h.tone - 1) : null; }) });
  const pants = g.sc.mat({ ramp: SLATE, paint: d(SLATE, 0.45, (h) => (vnoise([h.p[0], h.p[1], h.p[2] * 0.3], 3, 8) < 0.3 ? shadeOf(SLATE, h.tone - 1) : null)) });
  // (the apron: ox hide, old cuts across it, a line of thongs at its edge)
  const hide = g.sc.mat({ ramp: APRON, paint: d(APRON, 0.5, (h) => { const n = Math.abs(vnoise([h.p[0] * 0.6 + h.p[2] * 0.5, h.p[1] * 0.6, h.p[2] * 0.4], 5, 9) - 0.5); return n < 0.012 ? APRON[4] : n < 0.03 ? APRON[0] : vnoise(h.p, 7, 10) < 0.35 ? shadeOf(APRON, h.tone - 0.8) : null; }) });
  const boot = g.sc.mat({ ramp: OLD, paint: d(OLD, 0.35) });
  const skin = g.sc.mat({ ramp: SKINS[0], meld: true, crease: 0.45, paint: (h) => { const p = mul(h.p, 1 / k); if (h.prim.tag === 'fore') { const s = Math.abs(vnoise([p[0] * 0.5, p[1], p[2] * 0.5], 3.2, 12) - 0.5); if (s < 0.018) return shadeOf(SKINS[0], h.tone + 1.4); if (vnoise(p, 1.2, 13) < 0.2) return shadeOf(SKINS[0], h.tone - 1); } return null; } });
  const grey = HAIRS[1];
  const hair = g.sc.mat({ ramp: grey, paint: (h) => { const q = J.head.back(g.own(h)), n = vnoise([q[0] * 2.2, q[1] * 2.2, q[2] * 0.6], 1.5, 14); if (h.n[2] > 0.25 && vnoise(q, 1.6, 15) > 0.62) return shadeOf(['#a8682e', '#c87e34', '#e8aa4e', '#ffd27c', '#ffeebc'], h.tone); return n < 0.36 ? shadeOf(grey, h.tone - 1.2) : n > 0.66 ? shadeOf(grey, h.tone + 0.8) : null; } });
  const iron = g.sc.mat({ ramp: IRON, crease: 0.1 }), wood = g.sc.mat({ ramp: ['#3a2020', '#6e4028', '#a46a38', '#d49c58', '#f6d08c'], crease: 0 }), rope = g.sc.mat({ ramp: ROPE, crease: 0.1 });
  const burn = g.sc.mat({ ramp: ['#ff4f8a', '#ff4f8a', '#ff7aa0', '#ffb070', '#fff0a0'], crease: 0, paint: () => '#ffb070' }), dark = g.sc.mat({ ramp: ['#1a0a1c', '#1a0a1c', '#2c1220', '#401a26', '#54242c'], crease: 0 });
  // LEGS like posts, breeches tucked in tall boots, iron cleats
  for (const s of ['R', 'L'] as const) {
    const { hip, knee, ankle, toe, out } = J.leg[s], a = out * D, t = toe * D, fx: V3 = [Math.cos(a) * Math.cos(t), Math.sin(a) * Math.cos(t), -Math.sin(t)], sx: V3 = [-Math.sin(a), Math.cos(a), 0];
    g.cone(pants, 'leg' + s, hip, knee, 7.2, 5.2, 2); g.ell(pants, 'leg' + s, lerp3(hip, knee, 0.45), [6.6, 6.8, 7], 2); g.cone(pants, 'leg' + s, knee, lerp3(knee, ankle, 0.42), 5.2, 5.0, 1.4);
    g.cone(boot, 'boot' + s, lerp3(knee, ankle, 0.3), ankle, 5.0, 3.6, 1); g.ell(boot, 'boot' + s, lerp3(knee, ankle, 0.32), [5.6, 5.6, 1.6], 0.5);
    g.cone(boot, 'boot' + s, add(ankle, mul(fx, -2)), add(ankle, add(mul(fx, 8.4), [0, 0, -0.4])), 3.2, 2.7, 1);
    for (const v of [0.3, 0.55, 0.8]) g.ell(rope, 'lace' + s + v, lerp3(knee, ankle, v + 0.1), [4.9 - v, 4.9 - v, 0.6], 0.1);
    for (const o of [-1, 1]) g.cone(iron, 'cleat', add(ankle, add(mul(fx, 9), add(mul(sx, o * 1.6), [0, 0, -1.4]))), add(ankle, add(mul(fx, 12.4), add(mul(sx, o * 2), [0, 0, -2]))), 0.9, 0.2, 0.2);
  }
  // THE BODY: a back that has carried trunks; the shirt open at the neck
  g.ell(pants, 'hip', [0, 0, 28.5], [7.4, 8.8, 6], 2, undefined, J.hips);
  g.cone(shirt, 'body', [0, 0, 31], [0.6, 0, 38], 7.8, 9.0, 3, undefined, J.waist); g.ell(shirt, 'body', [2.4, 0, 33.5], [7.4, 8.6, 5.6], 2.6, undefined, J.waist);
  g.ell(shirt, 'body', [0.6, 0, 42.5], [8.6, 12.4, 8], 3, undefined, J.chest); for (const s of [1, -1]) { g.ell(shirt, 'body', [4.2, s * 5.4, 43.4], [4.8, 5.8, 4.8], 2, undefined, J.chest); g.ell(shirt, 'body', [-3.6, s * 6.6, 46], [5.2, 6.6, 5.6], 2.4, undefined, J.chest); g.ell(shirt, 'body', [0, s * 12.2, 47], [5.6, 5.2, 5.4], 2, undefined, J.chest); }
  g.ell(skin, 'neck', [6, 0, 48], [3.6, 3.6, 3], 1, undefined, J.chest);
  // (the pad on his right shoulder where the saw has lain these thirty years)
  g.ell(hide, 'pad', [0, -11.6, 50.6], [6.6, 6.2, 2.4], 0.8, undefined, J.chest); g.ell(hide, 'pad', [0, -16.2, 47.4], [5.6, 2.2, 4.6], 1, undefined, J.chest);
  g.rod(hide, 'strap', [[5.6, -9, 49.4], [9.2, -1, 43], [8.6, 7, 37]].map((p) => J.chest.to(p as unknown as V3)), [1.5, 1.5, 1.5], 0.2); g.rod(hide, 'strap', [[-4, -9, 50.4], [-8, 0, 45], [-7, 7, 37]].map((p) => J.chest.to(p as unknown as V3)), [1.5, 1.5, 1.5], 0.2);
  // THE APRON to his shins, split, heavy
  const kn = [J.leg.R.knee, J.leg.L.knee], an = [J.leg.R.ankle, J.leg.L.ankle];
  const wd = [[42, 5, J.chest, 9.0], [36, 7, J.waist, 9.8], [31, 8.4, J.hips, 9.2]] as const;
  const row = wd.map(([u, w, s, f]) => [-1, -0.34, 0.34, 1].map((y) => s.to([f - Math.abs(y) * 1.2, y * w, u])));
  const legRow = (v: number): V3[] => [0, 1].flatMap((i) => { const a = lerp3(kn[i], an[i], v), o = i ? 1 : -1, f = norm(sub(kn[i], lerp3(J.leg.R.hip, J.leg.L.hip, 0.5))), fw: V3 = [Math.max(0.5, f[0]), f[1] * 0.4, 0]; const c = add(a, mul(norm(fw), 6.4 + v * 1.6)); const pr: V3[] = [add(c, [-1.6, o * 5.4, -v * 1.6 + hash(i, 1, 3) * 2]), add(c, [0.6, -o * 2.2, v * 1.8])]; return i ? [pr[1], pr[0]] : pr; });
  row.push(legRow(0.04), legRow(0.52));
  for (let j = 0; j + 1 < row.length; j++) for (let i = 0; i < 3; i++) { if (j === 3 && i === 1) continue; g.tri(hide, 'apron', row[j][i], row[j][i + 1], row[j + 1][i + 1], 0.8, 0.5); g.tri(hide, 'apron', row[j][i], row[j + 1][i + 1], row[j + 1][i], 0.8, 0.5); }
  g.ell(boot, 'belt', [0.6, 0, 32.4], [9.6, 9.7, 1.9], 0.3, undefined, J.hips); g.box(iron, 'buck', [10.2, 0, 32.4], [0.7, 2.6, 2.3], 0.6, 0.1, undefined, J.hips);
  // (iron wedges in his belt; a hatchet behind)
  for (const y of [-6.6, -4.2, 5.4]) { const p = J.hips.to([9.4 - Math.abs(y) * 0.28, y, 34.6]); g.cone(iron, 'wdg' + y, p, add(p, [0.4, 0, -6.6]), 1.5, 0.5, 0.1); }
  // ARMS as thick as other men's legs, bare to above the elbow
  for (const s of ['R', 'L'] as const) {
    const { top, elbow, fist } = J.arm[s], wrist = add(fist, mul(norm(sub(elbow, fist)), 3.8));
    g.cone(shirt, 'arm' + s, top, lerp3(top, elbow, 0.72), 5.8, 5.2, 2); g.ell(shirt, 'roll' + s, lerp3(top, elbow, 0.74), [5.8, 5.8, 3.4], 0.6);
    g.cone(skin, 'fore' + s, lerp3(top, elbow, 0.6), elbow, 4.5, 4.2, 1.4, 'fore'); g.ell(skin, 'fore' + s, lerp3(elbow, wrist, 0.3), [4.9, 4.9, 4.9], 1.8, 'fore'); g.cone(skin, 'fore' + s, elbow, wrist, 4.4, 3.0, 1.4, 'fore'); g.cone(hide, 'wb' + s, lerp3(elbow, wrist, 0.72), lerp3(elbow, wrist, 0.98), 3.7, 3.5, 0.2);
    g.hand(skin, 'hand' + s, wrist, fist, s === 'R' || L.both ? peg : [0.9, 0.3, 0.3], 1.4, 0.95);
  }
  // THE HEAD: broad, weathered; a great grey beard full of sawdust; hair tied back; eyes deep under the brow
  const z = 1.6, hk = 0.8, no: V3 = [2, 0, 49];
  // (smaller to his body than other men's: he is that much larger)
  const H = { to: (q: V3): V3 => J.head.to(add(no, mul(sub(q, no), hk))), way: (v: V3): V3 => mul(J.head.way(v), hk), back: J.head.back };
  g.cone(skin, 'face', [0.6, 0, 47], [2.4, 0, 53 + z], 4.6, 4.1, 1.6, undefined, H); g.ell(skin, 'face', [2.8, 0, 57 + z], [6.4, 6.0, 7], 1.4, undefined, H); g.ell(skin, 'face', [5.0, 0, 53.6 + z], [4.4, 5.2, 3.4], 1.4, undefined, H);
  g.rod(skin, 'face', [[8.6, 0, 60 + z], [10.6, 0.3, 57 + z], [10.4, 0.2, 55.8 + z]].map((p) => H.to(p as unknown as V3)), [0.88, 1.28, 1.36], 0.8);
  for (const s of [1, -1]) { g.ell(skin, 'face', [7.4, s * 3.6, 55.6 + z], [2.2, 2.2, 1.7], 1, undefined, H); g.ell(dark, 'sock' + s, [8.5, s * 2.7, 58.5 + z], [0.9, 1.9, 1.1], 0.2, undefined, H); g.ell(burn, 'eye' + s, [9.3, s * 2.7, 58.3 + z], [0.8, 1.05, 0.62], 0.05, undefined, H); g.ell(skin, 'face', [7.6, s * 2.8, 60.6 + z], [1.9, 3.0, 1.2], 0.9, undefined, H); g.ell(hair, 'brow' + s, [9.0, s * 3.2, 60.7 + z], [0.7, 2.4, 0.55], 0.2, undefined, H); g.ell(skin, 'ear' + s, [1.8, s * 6.2, 57 + z], [1.5, 1.0, 2.1], 0.4, undefined, H); }
  g.ell(hair, 'hair', [-0.4, 0, 61.4 + z], [6.7, 6.3, 5], 1, undefined, H); g.ell(hair, 'hair', [-3.2, 0, 57 + z], [4.2, 6.0, 6], 1, undefined, H); for (const o of [-3, 0, 3]) g.rod(hair, 'hair', [[-5, o, 62 + z], [-8.4, o * 1.2, 57 + z], [-9.4, o * 1.3, 51 + z]].map((p) => H.to(p as unknown as V3)), [2.6, 2.3, 0.6], 1);
  for (const s of [1, -1]) { g.rod(hair, 'beard', [[3, s * 5.6, 56 + z], [6, s * 5, 52 + z], [9, s * 2.4, 47 + z]].map((p) => H.to(p as unknown as V3)), [1.36, 2.24, 2.40], 1.4); g.rod(hair, 'tash' + s, [[10.4, s * 0.6, 54.2 + z], [9.8, s * 3.4, 52.8 + z], [8.4, s * 5.4, 50 + z]].map((p) => H.to(p as unknown as V3)), [1.12, 1.28, 0.40], 0.6); }
  g.rod(hair, 'beard', [[7.6, 0, 50 + z], [10.2, 0, 45 + z], [11.4, 0.6, 41 + z], [10.6, 1, 37.5 + z]].map((p) => H.to(p as unknown as V3)), [3.36, 3.68, 2.72, 0.64], 2);

  // THE SAW
  const S = L.saw, N = 44, prof = (t: number): number => 3.7 + 2.9 * Math.sin(Math.PI * t) ** 0.8;
  const steel = g.sc.mat({ ramp: STEEL, crease: 0, paint: (h) => { h = { ...h, tone: Math.min(4, h.tone + (L.both ? 0.8 : 1.9)) }; const p = mul(h.p, 1 / k), n = vnoise([p[0], p[1], p[2]], 9, 21) * 0.6 + vnoise(p, 2.2, 22) * 0.4; return n > 0.69 ? shadeOf(['#5a2c2c', '#8a4a34', '#b87444', '#dca468', '#f4d09c'], h.tone) : n < 0.3 ? shadeOf(STEEL, h.tone - 1) : null; } }), tooth = g.sc.mat({ ramp: ['#6c6e98', '#a0a2c4', '#d4d2e6', '#f6f0ee', '#ffffff'], crease: 0, paint: (h) => { const p = mul(h.p, 1 / k), n = vnoise(p, 1.5, 24) * 0.6 + vnoise(p, 5, 25) * 0.4; return n < 0.4 ? shadeOf(['#1e0e1c', '#3a1c24', '#5e3230', '#8a5238', '#b87c48'], h.tone) : n > 0.64 ? shadeOf(['#8a4a34', '#b87434', '#dc9c48', '#f6c870', '#ffe8a8'], h.tone) : null; } });
  const edge = (t: number, o: number): V3 => add(S.at(t), mul(norm(S.teeth(t)), o));
  for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, p = prof(a), q = prof(b); g.tri(steel, 'saw', edge(a, -p * 0.75), edge(a, p), edge(b, q), 0.42, 0.15); g.tri(steel, 'saw', edge(a, -p * 0.75), edge(b, q), edge(b, -q * 0.75), 0.42, 0.15); }
  const Lg = len3(sub(S.at(1), S.at(0))), T = Math.round(Lg / 2.7);
  // (its teeth in fives, as a hand is made: four long, then the short one that clears the cut)
  // (pitch and sawdust baked on them; two broke off in some tree and were never replaced)
  for (let i = 1; i < T - 1; i++) { if (i === Math.round(T * 0.36) || i === Math.round(T * 0.71)) { const t = (i + 0.4) / T, w = 0.36 / T, p = prof(t); g.tri(steel, 'tooth' + (i % 2), edge(t - w, p - 0.6), edge(t + w * 0.7, p - 0.6), edge(t - w * 0.5, p + 1.3), 0.4, 0.1); continue; } const m = mod(i, 5), t = (i + 0.5) / T, w = 0.42 / T, p = prof(t); g.tri(m === 4 ? steel : tooth, 'tooth' + (i % 2), edge(t - w, p - 0.6), edge(t + w, p - 0.6), edge(t + (m < 2 ? -w : w) * 0.5, p + (m === 4 ? 2.0 : 4.6)), 0.4, 0.1); }
  // the grips
  const nearA = add(hr, mul(peg, L.both ? -4.4 : -5)), nearB = add(hr, mul(peg, L.both ? 11 : 7.5));
  g.cone(wood, 'peg0', nearA, nearB, 1.35, 1.2, 0.2);
  const e = S.at(1), way = norm(sub(e, S.at(0.94))), up = mul(norm(S.teeth(1)), -1), P1 = add(e, mul(way, 1.6)), pa = add(P1, mul(up, -4)), pb = add(P1, mul(up, 15));
  g.cone(wood, 'peg1', pa, pb, 1.4, 1.3, 0.2); g.box(iron, 'ferr', e, [2.4, 2.4, 2.4], 0.7, 0.2);
  // THE OTHER MAN'S GLOVES, laced round it, the cuffs torn open and empty
  const glove = g.sc.mat({ ramp: GLOVE, paint: (h) => (h.prim.tag === 'cuff' && vnoise(mul(h.p, 1 / k), 1.3, 31) < 0.3 ? shadeOf(GLOVE, h.tone - 1) : null) }), empty = g.sc.mat({ ramp: ['#1a0a18', '#1a0a18', '#2a1420', '#3a1e28', '#4a2830'], crease: 0 }), rag = g.sc.mat({ ramp: LINEN, paint: (h) => (mod(g.own(h)[2], 3.2) < 1 ? shadeOf(SLATE, h.tone) : null) });
  // (the way to the eye, so that the rags are seen flat)
  const cam: V3 = [Math.cos(yaw * D), -Math.sin(yaw * D), 0.58];
  const outw = norm(add(way, [0, 0, -0.35]));
  for (const [u, sg] of [[3.6, 1], [10, -1]] as const) {
    const fist = add(P1, mul(up, u)), wr = add(fist, add(mul(outw, 5.4), mul(cross(way, up), sg * 1.6))), end = add(wr, add(mul(outw, 7.4), [0, 0, -2.4 - (sg < 0 ? 0 : 1.6)]));
    g.hand(glove, 'gl' + sg, wr, fist, up, 1.5, 0.95); g.cone(glove, 'gl' + sg, wr, end, 2.7, 4.2, 0.6, 'cuff'); g.ell(empty, 'hole' + sg, add(end, mul(norm(sub(end, wr)), 3.0)), [2.9, 2.9, 2.9], 0.1);
    g.ell(rope, 'tie' + sg, wr, [3.3, 3.3, 1.6], 0.2); for (const o of [0, 1]) g.strip(rag, 'rag' + sg + o, [end, add(end, [mul(outw, 5)[0], (o - 0.5) * 3 + mul(outw, 5)[1], -3.5]), add(end, [mul(outw, 9)[0], (o - 0.5) * 6 + mul(outw, 9)[1], -9.5])], [4.4, 4.2, 3.4], norm(cross(add(outw, [0, 0, -0.9]), cam)), 0.45, 5);
  }
  void q3; void dot3; void lerp;
  return { d: draw(g.sc, 'front', FOREMAN.ax, FOREMAN.ay, FOREMAN, undefined, ENEMY_RIM), C: FOREMAN, g, tip: P1 };
}
const curve = (a: V3, b: V3, bow: V3, ring = 0): ((t: number) => V3) => (t) => add(add(lerp3(a, b, t), mul(bow, 4 * t * (1 - t))), mul(norm(bow), ring * Math.sin(t * Math.PI * 3) * t));
/** HE STANDS, the saw over his shoulder, both its ends hanging: its bow. */
const hs: V3 = [20, -17, 41];
export const STANDS: ForemanLook = { handR: hs, peg: [0.35, -0.5, 0.8], both: false, hip: [0, 0, 6], handL: [9.6, 12.5, 40], elbowL: [-0.7, 1, 0.1], elbowR: [0, -0.9, -0.6], hips: [0, 0, -4], chest: [2, -3, -6], head: [3, 0, 0], footR: [-8, -10, 2.8], footL: [10, 11, 2.8], outR: -26, outL: 24, look: 38,
  // (flat over the shoulder, its teeth away from his neck)
  saw: { at: curve([19, -18, 43], [-86, -19, 44], [2, 0, 23]), teeth: (t) => [Math.sin((t - 0.45) * 2.2) * 0.35, -0.9, -0.34] } };
/** THE END OF THE SWING: his whole weight gone after it over the front foot; the blade still bent back by the way it came, and ringing. */
const hw: V3 = [38, -5, 53];
export const SWUNG: ForemanLook = { handR: hw, peg: [0.12, 0.42, 0.9], both: true, hip: [7, -1, -4], hips: [12, 0, -22], chest: [19, -5, -34], head: [-14, 0, 30], footR: [-30, -11, 2.8], footL: [25, 9, 2.8], toeR: 40, outR: -30, outL: 4, elbowR: [-0.1, -1, -0.6], elbowL: [0, 1, -0.4],
  saw: { at: curve([40, -6, 54], [140, 14, 59], [4, -25, 5], 2.2), teeth: () => [0.05, -0.72, -0.7] } };
