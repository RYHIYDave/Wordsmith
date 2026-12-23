// WHO LIVES IN THE LOGGING CAMP, as true figures: solids of flat pieces under one light (anew_solid.ts, taken unchanged), any side they turn to.
// THE LOGGERS ARE WARM (rust, ochre, undyed wool, leather, raw sawdust on whatever looks up). THE FOREST IS COOL: green that goes blue as it
// darkens, the sky lying along the edges of its leaves. That is how the two are told apart in the shade. The hornets are the walking herd's own
// (herd_folk_small.ts). Pictures only so far (tools/jungle_look.ts); jungle_camp.ts lays them into a scene.
// `f` forward, `l` to its left, `u` up; `yaw` 90 faces right across the picture, 0 at the eye, -90 left, 180 away.
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { Stuff } from './anew_solid';
import { stage } from './herd_folk_kit';
import { HORNET, limb } from './herd_folk_small';
import type { Thing } from './jungle_camp';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { D, STILL, TAU, dot3, hash, len3, offRod, jointsOf, lerp, lerp3, mod, seg, vnoise } from './jungle_kit';
import type { Canvas, Frame, ManPose, Seg } from './jungle_kit';

// ------------------------------------------------------------------------------------------------ WHAT THEY ARE MADE OF
const WOOL = ramp7('#2a1a40', '#5a3e5c', '#967470', '#ccaa8c', '#f0d8ac', '#fcecc8', '#fffaea');
const RUST = ramp7('#240c30', '#541434', '#92202e', '#cc3a2a', '#f06430', '#ff9a4c', '#ffd890');
/** (the shirt of the camp's men: a stuff of its own, so that a list of colours can give another man another shirt: SHIRTS) */
export const SHIRT = ramp7('#250c30', '#551434', '#93202e', '#cd3a2a', '#f16430', '#fe9a4c', '#ffd891');
const OCHRE = ramp7('#22122e', '#4c2834', '#80482e', '#b8742e', '#e0a03c', '#f6cc68', '#fff0b0');

const EARTH = ramp7('#150c28', '#281a3c', '#40294a', '#5c3e50', '#80595a', '#ac8068', '#dcb48c');
const HIDE = ramp7('#140922', '#28122e', '#401c30', '#5e2c30', '#824432', '#ac6a40', '#dca468');
const SKIN = [ramp7('#3a1a34', '#6a3440', '#9c5a4c', '#c88464', '#e6ac84', '#f8ceaa', '#fff0d8'), ramp7('#2a1430', '#50263a', '#7a4240', '#a4644c', '#c88a64', '#e6b48a', '#fce0bc'), ramp7('#221030', '#40203a', '#60343c', '#885044', '#ac7454', '#d09c74', '#f0ccA0')] as const;
const SAWDUST = ramp7('#6a3c4a', '#94584a', '#c07c44', '#e4a44c', '#f8c868', '#ffe49a', '#fff8d4');
const HAIR = [ramp7('#120a22', '#241430', '#40243a', '#663a3c', '#8e5a44', '#b88458', '#e0b484'), ramp7('#1c0e2a', '#421c34', '#7a3430', '#b05a30', '#d88840', '#f4b860', '#ffe4a0'), ramp7('#1a142e', '#342a46', '#5a4c5e', '#867678', '#b0a096', '#d6cab8', '#f6f0dc')] as const;
const HAFT = ramp7('#1e1028', '#44243a', '#744438', '#a86c3c', '#d49a50', '#f2c878', '#fff0b8');
const IRON = ramp7('#12102a', '#26264a', '#444870', '#6c7296', '#9ca2c0', '#d0d2e2', '#fffcf4');
const EDGE = ramp7('#4a4c74', '#6e7298', '#989cbc', '#c0c4d8', '#e4e4ee', '#fdf8f2', '#ffffff');
const COAT = [ramp7('#160c26', '#301a36', '#54303a', '#80503e', '#ac784c', '#d4a468', '#f4d49a'), ramp7('#140a22', '#2a1430', '#482436', '#6c3a3a', '#945844', '#c08656', '#e8bc84')] as const;
const SADDLE = ramp7('#06061a', '#0e0e28', '#1a1a3a', '#2c2c4e', '#444468', '#686a8c', '#9ca0b8');
const PALE = ramp7('#3a2a44', '#6a5464', '#a08c8a', '#ccbcaa', '#e8dcc4', '#f8f0dc', '#fffcf2');
/** (canvas, a cold grey blue: nothing of the mud is in it; and boots white with dried mud) */
const CANVAS = ramp7('#141a3a', '#263256', '#42547c', '#667ca0', '#90a6be', '#bccad4', '#e6ecea');
const CAKED = ramp7('#2c2240', '#54445a', '#8a7678', '#b8a494', '#d8c8b0', '#f0e4cc', '#fffaea');
const PLUM = ramp7('#120a34', '#281452', '#472474', '#6a3a96', '#9058b4', '#b886cc', '#e4bee8');
export const SHIRTS = [PLUM, WOOL] as const;
const MAW = ramp7('#1c0820', '#3a0e2a', '#641a32', '#92303c', '#c0504a', '#e08468', '#f8c0a0');
const TOOTH = ramp7('#5a4858', '#8c7878', '#c0ac98', '#e6d6b8', '#f8eed4', '#fffaea', '#ffffff');
const BURN = ramp7('#c0206a', '#ff4f8a', '#ff4f8a', '#ff7a80', '#ffb070', '#fff0a0', '#fff8d0');
const BLACK = ramp7('#040714', '#050918', '#070c1e', '#0a1226', '#0e1a30', '#14243c', '#1c3048');
export const LEAFY = ramp7('#08102c', '#10244a', '#175058', '#28784a', '#5ca042', '#a8c848', '#f0f08c');
const YOUNG = ramp7('#0e1c38', '#1e4450', '#3c7844', '#7cac3c', '#bcd04c', '#ecec7c', '#fffcc8');
/** (the sky on whatever is wet: the forest's own edge of light; blue, never the friend's cyan) */
const SKY = ramp7('#1c2458', '#36428a', '#5a6cb4', '#8898d8', '#b4c0ee', '#dce2fa', '#ffffff');
const VINE = ramp7('#0a1030', '#142a4a', '#22504c', '#407440', '#78983e', '#b4bc54', '#ecea9c');
const WOODY = ramp7('#100e2a', '#221e40', '#3e3448', '#665048', '#94744e', '#c49e62', '#eed094');
const BARK = ramp7('#0c0c28', '#1a1a3c', '#302c48', '#524450', '#7c6450', '#ac8c5c', '#dcc084');
const MOSS = ramp7('#0a1230', '#122c48', '#1c5048', '#3c7840', '#7ca23c', '#bcc850', '#f0ee94');
const RAW = ramp7('#4a1e34', '#7c3a34', '#b46838', '#e0964c', '#f8c470', '#ffe6a0', '#fff8d8');
const ASH = ramp7('#0c0818', '#181226', '#282034', '#3c3242', '#544a54', '#746a6c', '#9c948e');
const EMBER = ramp7('#7a1c1c', '#a82c18', '#d84818', '#f87824', '#ffa83c', '#ffd468', '#fff4b8');
const DEAD = ramp7('#1e1030', '#46203a', '#7a3a34', '#b0642e', '#d8963a', '#f2c45c', '#fff0a8');

/** Sawdust lying on whatever the light finds. `s`: the stuff it is. */
const dusted = (s: () => number, much: number, seed: number, own?: Stuff['paint']): NonNullable<Stuff['paint']> => (u, v, t, p) => {
  if (t >= 3 && vnoise(p, 4.6, seed) * 0.75 + vnoise(p, 2, seed + 1) * 0.25 + (t - 3) * 0.05 > 0.94 - 0.3 * much) return [s(), t];
  return own ? own(u, v, t, p) : 0;
};
/** Bark along a limb: long plates, dark between them, moss where the light falls. `n` plates round it, `l` along it. */
const barked = (n: number, l: number, seed: number, moss: () => number, green: number): NonNullable<Stuff['paint']> => (u, v, t, p) => {
  const x = v * n + 0.3 * Math.sin(u * 9 + seed) + (vnoise(p, 6, seed + 5) - 0.5) * 0.9, c = Math.floor(x), a = u * l + hash(c, 1, seed) * 3, f = mod(x, 1), g = mod(a, 1);
  if (green && t >= 2 && vnoise(p, 13, seed) * 0.5 + vnoise(p, 5, seed + 2) * 0.3 + vnoise(p, 2.2, seed + 3) * 0.2 > 1 - green) return [moss(), t];
  if (f < 0.26) return -2;
  if (g < 0.07 && hash(c, Math.floor(a), seed + 6) > 0.6) return -1;
  return hash(c, Math.floor(a), seed + 3) > 0.7 ? 1 : f > 0.86 ? 1 : 0;
};

export interface Look7 extends Thing { }
/** All of a figure turned, moved and made larger as one; nothing of it under the floor. */
function whole(b: Solid7, s: Seg, k: number): Solid7 {
  const X = (p: V3): V3 => mul(s.to(p), k);
  b.tris.forEach((t, i) => { b.tris[i] = { ...t, p: [X(t.p[0]), X(t.p[1]), X(t.p[2])], n: s.way(t.n) }; });
  b.dots.forEach((d, i) => { b.dots[i] = { ...d, p: X(d.p) }; });
  return b;
}
/** Painted, on a picture `C`, with each dot's nearness as the scene counts it. `flat`: all of it in one colour (an outline). */
export function shown(b: Solid7, yaw: number, C: Canvas, rim: string | null = ENEMY_RIM): Thing {
  const p = paint7(b, stage((90 - yaw) / 45, C.w, C.h, C.ax, C.ay), [], C.w, C.h, rim), z = new Float32Array(p.z.length);
  for (let i = 0; i < z.length; i++) {
    const n = p.z[i], sy = Math.floor(i / C.w) - C.ay;
    if (!Number.isFinite(n)) { z[i] = -Infinity; continue; }
    // (the ground's line under the dot and the height over it, from the two ways it is seen)
    const y = 0.866 * n + 0.5 * sy, h = 0.5 * n - 0.866 * sy;
    z[i] = 0.75 * y + 0.433 * h;
  }
  return { d: { px: p.px, z } as unknown as Thing['d'], C, g: undefined as unknown as Thing['g'] };
}
/** A ring of a body's part, in that part's own place. */
const belt = (s: Seg, f: number, u: number, rf: number, rl: number, n = 8): V3[] => ring([f, 0, u], [rf, 0, 0], [0, rl, 0], n, undefined, 180 / n).map(s.to);
const blk = (b: Solid7, name: string, m: number, s: Seg, c: V3, r: V3, dk = 0): void => b.block(name, m, s.to(c), s.way([r[0], 0, 0]), s.way([0, r[1], 0]), s.way([0, 0, r[2]]), dk);

// ------------------------------------------------------------------------------------------------ THE LOGGERS
const FRAME: Frame = { hipU: 30, hipOut: 4.2, thigh: 15.4, shin: 14.8, waist: [0, 0, 33], shoulder: [0, 9.8, 47], neck: [0.8, 0, 50.5], armUp: 13, armFore: 13.2 };
export interface Look extends Partial<ManPose> {
  tool: 'axe' | 'hook' | 'none';
  /** which way the haft points out of his right hand; how far along it his left hand is */
  arm: V3; both?: number; back?: number; shaft?: number;
  seed?: number; big?: boolean; k?: number;
  /** his head turned to this yaw; how far up he looks */
  look?: number; fall?: readonly number[];
  /** he wears a hat as broad as his shoulders (the camp's own men do) */
  hat?: boolean;
}
/** THE HANDS GIVE WAY TO THE BODY: wherever the haft would lie in his chest, hips, thighs or head, both hands are moved out of it, as far as his arms go. */
function giveWay(P: ManPose, L: Look, G: number, big: boolean, way: V3): void {
  const cb = big ? 1.12 : 1, hr = big ? 6.6 : 7.4, M = 2.6;
  for (let n = 0; n < 40; n++) {
    const J = jointsOf(FRAME, P), R = J.arm.R.fist, w0 = L.both ? norm(sub(J.arm.L.fist, R)) : way, w = L.both && L.both < 0 ? mul(w0, -1) : w0, a = -(L.back ?? 6), b = L.shaft ?? 30;
    let most = 0.05, out: V3 = [0, 0, 0], at = 0;
    const say = (d: number, o: V3, t: number): void => { if (d > most) { most = d; out = o; at = t; } };
    for (let i = 0; i <= 26; i++) {
      const t = a + ((b - a) * i) / 26, p = add(R, mul(w, t));
      for (const [s, lo, hi, f, l] of [[J.chest, 38, 51.5, 8 * G * cb, 11.4 * G], [J.waist, 32, 40, 7.4 * G, 9 * G], [J.hips, 24, 34, 7 * G, 8.6 * G]] as const) { const q = s.back(p); if (q[2] < lo || q[2] > hi) continue; const e = Math.hypot(q[0] / (f + M), q[1] / (l + M)), d = Math.hypot(q[0], q[1]); if (e < 1) say(d > 0.5 ? d * (1 / e - 1) : f, s.way(d > 0.5 ? [q[0] / d, q[1] / d, 0] : [1, 0, 0]), t); }
      for (const e of ['R', 'L'] as const) { const g = J.leg[e], o = offRod(p, g.hip, g.knee), rr = 6.2 * G + M; if (o.d < rr) say(rr - o.d, o.out, t); }
      const c = J.head.to([1, 0, 60]), v = sub(p, c), d = len3(v); if (d < hr + M) say(hr + M - d, norm(v, [1, 0, 0]), t);
    }
    if (most <= 0.05) return;
    // (the hand nearer to where it presses gives most)
    const lt = L.both ?? 0, k = L.both ? Math.max(0, Math.min(1, at / lt)) : 0, step = Math.min(most, 2.4);
    P.handR = add(R, mul(out, step * (L.both ? 1.15 - 0.6 * k : 1)));
    if (L.both) P.handL = add(J.arm.L.fist, mul(out, step * (0.55 + 0.6 * k)));
  }
}
export const MAN7: Canvas = { w: 380, h: 330, ax: 190, ay: 240 };
export function logger(yaw: number, L: Look): Solid7 {
  const b = new Solid7(), sd = L.seed ?? 1, big = !!L.big, G = big ? 1.26 : [1, 1.08, 0.96][sd % 3], k = L.k ?? (big ? 1.2 : 1);
  const kind = big ? 3 : L.hat ? 0 : sd % 3;
  let dust = 0;
  const S = (): number => dust, cloth = L.hat || (big && L.hat === false) ? SHIRT : [WOOL, RUST, PLUM][(sd * 2 + (sd >> 2)) % 3], scarfR = cloth === RUST ? OCHRE : RUST;
  dust = b.stuff({ ramp: SAWDUST, lift: 0.1 });
  const shirt = b.stuff({ whole: 4, ramp: cloth, lift: 0.13, gain: 1.15, edge: true, paint: dusted(S, 0.62, sd, (_u, _v, t, p) => (vnoise([p[0], p[1], p[2] * 0.4], 2.8, sd + 5) < 0.27 ? -1 : t > 9 ? 1 : 0)) });
  const trou = b.stuff({ whole: 4, ramp: CANVAS, lift: 0.05, gain: 1.15, edge: true, paint: dusted(S, 0.12, sd + 2) });
  const hide = b.stuff({ whole: 4, ramp: HIDE, lift: 0.04, gain: 1.2, edge: true, gloss: 0.93, shine: 1, paint: dusted(S, 0.42, sd + 3, (_u, _v, _t, p) => { const n = vnoise([p[0] + p[2] * 0.6, p[1], p[2] * 0.5], 4, sd + 9); return Math.abs(n - 0.5) < 0.022 ? 2 : n < 0.26 ? -1 : 0; }) });
  const boot = b.stuff({ ramp: CAKED, lift: -0.02, gain: 1.15, edge: true }), dark = b.stuff({ ramp: HIDE, lift: -0.2 });
  const skin = b.stuff({ ramp: SKIN[sd % 3], least: 1, lift: 0.05 }), hair = b.stuff({ ramp: HAIR[(sd >> 1) % 3], edge: true, lift: 0.04, paint: dusted(S, 0.4, sd + 6, (_u, v) => (mod(v * 9, 1) < 0.3 ? -1 : 0)) });
  const rag = b.stuff({ ramp: scarfR, edge: true, lift: 0.1, gain: 1.1, paint: dusted(S, 0.35, sd + 7, (u, v) => (mod(u * 2 + v * 0.5, 1) < 0.2 ? -1 : 0)), whole: 3 }), wound = b.stuff({ ramp: WOOL, lift: 0.02, paint: (u) => (mod(u * 3.4, 1) < 0.28 ? -2 : 0) });
  const wood = b.stuff({ ramp: HAFT, bold: 1.7, lift: 0.06 }), iron = b.stuff({ ramp: IRON, gloss: 0.8, shine: 1, lift: -0.02 }), steel = b.stuff({ ramp: EDGE, lift: 0.16, bold: 1.6 }), eye = b.stuff({ ramp: BURN, lift: 0.5, bold: 2.5 }), pit = b.stuff({ ramp: SKIN[2], lift: -0.36 });
  const way = norm(L.arm), handR = L.handR ?? ([8, -8, 36] as V3);
  const P: ManPose = { hip: [0, 0, -2], hips: [6, 0, 0], chest: [12, 0, 0], head: [-6, 0, 0], footR: [-9, -5, 3], footL: [10, 5, 3], elbowR: [-0.6, -0.8, -0.3], elbowL: [-0.2, 0.9, -0.6], ...L, handR, handL: L.both ? add(handR, mul(way, L.both)) : L.handL ?? [4, 13, 34] };
  if (L.look !== undefined) P.head = [P.head[0], P.head[1], Math.max(-74, Math.min(74, mod(L.look - (yaw + P.hips[2] + P.chest[2]) + 180, 360) - 180))];
  // (no sole under the floor, however he stands on his toes or his heels)
  for (const e of ['R', 'L'] as const) { const a = ((e === 'R' ? P.toeR : P.toeL) ?? 0) * D, foot = e === 'R' ? P.footR : P.footL, low = Math.min(...[[-4, -3], [10.6, -3]].map(([x, z]) => -Math.sin(a) * x + Math.cos(a) * z)); if (foot[2] + low < 0) P[e === 'R' ? 'footR' : 'footL'] = [foot[0], foot[1], -low]; }
  if (L.tool !== 'none') giveWay(P, L, G, big, way);
  const J = jointsOf(FRAME, P), H0 = J.head, hs = big ? 0.86 : 0.96, no = FRAME.neck;
  const H: Seg = { to: (q) => H0.to(add(no, mul(sub(q, no), hs))), way: (v) => mul(H0.way(v), hs), back: H0.back };

  // THE LEGS: breeches cut wide and bagged over the boot; boots to the knee, a cuff turned down, iron on the toe
  for (const s of ['R', 'L'] as const) {
    const { hip, knee, ankle, toe, out } = J.leg[s], a = out * D, t = toe * D, fx: V3 = [Math.cos(a) * Math.cos(t), Math.sin(a) * Math.cos(t), -Math.sin(t)], sx: V3 = [-Math.sin(a), Math.cos(a), 0], ux = cross(fx, sx);
    const mid = lerp3(knee, ankle, 0.28);
    b.loft('thigh' + s, trou, along([{ p: hip, x: 6.3 * G, y: 5.8 * G }, { p: lerp3(hip, knee, 0.55), x: 6.2 * G, y: 5.4 * G }, { p: knee, x: 5.2 * G, y: 4.9 * G }, { p: mid, x: 5.4 * G, y: 5.1 * G }], [1, 0, 0], 6, 30), { cap: [true, true] });
    b.loft('boot' + s, boot, along([{ p: lerp3(knee, ankle, 0.2), x: 4.5 * G, y: 4.2 * G }, { p: lerp3(knee, ankle, 0.55), x: 4.3 * G, y: 4.0 * G }, { p: ankle, x: 3.1, y: 3 }], [1, 0, 0], 6, 30), { cap: [true, true] });
    b.loft('cuff' + s, boot, along([{ p: lerp3(knee, ankle, 0.3), x: 5.6 * G, y: 5.2 * G }, { p: lerp3(knee, ankle, 0.5), x: 5.0 * G, y: 4.7 * G }], [1, 0, 0], 6, 30), { cap: [true, true] });
    const ft = (x: number, y: number, z: number): V3 => add(ankle, add(add(mul(fx, x), mul(sx, y)), mul(ux, z)));
    b.loft('foot' + s, boot, [[ft(-4, -2.6, -3), ft(-4, 2.6, -3), ft(-3.2, 2.1, 2.4), ft(-3.2, -2.1, 2.4)], [ft(3, -3.4, -3), ft(3, 3.4, -3), ft(2.6, 2.6, 2), ft(2.6, -2.6, 2)], [ft(8, -3.2, -3), ft(8, 3.2, -3), ft(7.6, 2.4, 0.2), ft(7.6, -2.4, 0.2)]], { cap: [true, true] });
    b.loft('toe' + s, iron, [[ft(7, -3.3, -3), ft(7, 3.3, -3), ft(6.8, 2.6, 0.7), ft(6.8, -2.6, 0.7)], [ft(10.6, -2, -3), ft(10.6, 2, -3), ft(10, 1.6, -1), ft(10, -1.6, -1)]], { cap: [true, true] });
  }
  // THE BODY: broad in the back, the shirt bagged over the belt
  b.loft('hips', trou, [belt(J.hips, 0, 25, 5 * G, 6.6 * G), belt(J.hips, 0, 29.5, 6.8 * G, 8.4 * G), belt(J.hips, 0, 34, 6.2 * G, 7.8 * G)], { cap: [true, false] });
  const cb = big ? 1.12 : 1;
  b.loft('body', shirt, [belt(J.waist, 0, 33, 6.6 * G, 8.2 * G), belt(J.waist, 0.4, 36.5, 7.4 * G, 9.2 * G), belt(J.chest, -0.2, 42, 7.8 * G * cb, 10.8 * G), belt(J.chest, -1, 47, 7.0 * G * cb, 11.6 * G), belt(J.chest, -0.6, 50.6, 4.4 * G, 6.4 * G)], { cap: [false, true] });
  b.loft('belt', dark, [belt(J.hips, 0, 31.6, 7.4 * G, 8.9 * G), belt(J.hips, 0, 34.6, 7.2 * G, 8.7 * G)], {});
  // THE APRON: stiff ox hide, a bib and two flaps that go with the legs
  const kn = [J.leg.R.knee, J.leg.L.knee] as const, ys = [-1, -0.5, 0, 0.5, 1];
  const bib = (s: Seg, u: number, w: number, f: number): V3[] => ys.map((y) => s.to([f * G * cb - y * y * 1.8, y * w * G, u]));
  b.loft('bib', hide, [bib(J.chest, 47, 4.2, 7.6), bib(J.chest, 42, 6, 8.7), bib(J.waist, 37, 7.4, 8.9), bib(J.hips, 33, 8.6, 8.2)], { open: true, back: dark });
  for (const i of [0, 1]) {
    const o = i ? 1 : -1, K0 = kn[i], hipF = J.hips.to([8.4 * G, o * 4.2 * G, 33]), fr = norm(add(sub(K0, J.leg[i ? 'L' : 'R'].hip), [2, 0, -2]));
    const outF = norm([Math.max(0.5, 1 - Math.abs(fr[0]) * 0.3), 0, 0.35]);
    const row = (c: V3, w: number, d: number, z: readonly number[]): V3[] => [-1, 0, 1].map((y, j) => add(add(c, mul(outF, d - (j === 1 ? 0 : 1.4))), [0, y * w * G, z[j]]));
    b.loft('flap' + i, hide, [row(hipF, 4.7, 0.4, [0, 0, 0]), row(lerp3(hipF, K0, 0.3), 5, 2.6, [0, 0, 0]), row(lerp3(hipF, K0, 0.62), 5.2, 4.4, [hash(sd, i, 2) * 3, -1, hash(sd, i, 3) * 4 - 2])], { open: true, back: dark, dk: (_r, j) => (j ? -0.05 : 0.05) });
  }
  // (its straps crossed on his back, and what hangs at his belt: wedges, a coil of line)
  for (const e of [-1, 1]) {
    limb(b, 'strap' + e, dark, [J.chest.to([6.4 * G * cb, e * 4 * G, 47.6]), J.chest.to([-0.4, e * 6.6 * G, 52]), J.chest.to([-8.4 * G * cb, e * 2.4 * G, 46]), J.waist.to([-8.2 * G, -e * 4 * G, 37]), J.hips.to([-6.6 * G, -e * 5.4 * G, 34])], [1.3, 1.4, 1.4, 1.4, 1.2], 4, [0, 1, 0]);
  }
  if (!big) { const c = J.hips.to([-5.4 * G, -6.4 * G, 29]); for (const q of [0, 1]) { const R = 5 - q * 1.6, pts = Array.from({ length: 9 }, (_, i): V3 => add(c, [Math.cos((i / 8) * TAU) * R * 0.7 - q * 0.8, Math.cos((i / 8) * TAU) * R * 0.7 - q, Math.sin((i / 8) * TAU) * R])); limb(b, 'coil' + q, wound, pts, pts.map(() => 1.1), 4, [0.7, 0.7, 0]); } }
  // (the big ones: a roll of raw hide over both shoulders, where the trunks lie)
  if (big) {
    const pts = ([[4, -13.6, 47], [-1, -11.6, 52.4], [-6.4, -5.4, 53.6], [-7.6, 0, 53.4], [-6.4, 5.4, 53.6], [-1, 11.6, 52.4], [4, 13.6, 47]] as V3[]).map((q) => J.chest.to([q[0] * 1.1, q[1] * 1.05, q[2]]));
    b.loft('yoke', hide, along(pts.map((p, i) => ({ p, x: [2.4, 3.8, 4.4, 4.6, 4.4, 3.8, 2.4][i], y: [2.4, 3.8, 4.4, 4.6, 4.4, 3.8, 2.4][i] })), [0, 0, 1], 6, 30), { cap: [true, true], dk: (i) => (i % 2 ? -0.06 : 0.05) });
    for (const e of [-1, 1]) limb(b, 'thong' + e, wound, [J.chest.to([-3, e * 8.6, 59]), J.chest.to([-8, e * 8, 53]), J.chest.to([-7, e * 9, 47])], [1.2, 1.2, 1.2], 4);
  }
  // THE ARMS: sleeves rolled over the elbow, the forearm bare, the hand wound in strips
  for (const s of ['R', 'L'] as const) {
    const { top, elbow, fist } = J.arm[s], a = norm(sub(fist, elbow)), wrist = add(fist, mul(a, -3)), A = big ? 1.22 : 1;
    b.loft('arm' + s, shirt, along([{ p: add(top, mul(norm(sub(top, elbow)), 2)), x: 4.4 * A, y: 4.2 * A }, { p: lerp3(top, elbow, 0.3), x: 5.6 * A, y: 5 * A }, { p: lerp3(top, elbow, 0.8), x: 4.6 * A, y: 4.2 * A }], [0, 0, 1], 6, 30), { cap: [true, true] });
    b.loft('roll' + s, shirt, along([{ p: lerp3(top, elbow, 0.72), x: 5.2 * A, y: 4.9 * A }, { p: lerp3(top, elbow, 0.98), x: 5.1 * A, y: 4.8 * A }], [0, 0, 1], 6, 30), { cap: [true, true], dk: () => 0.05 });
    b.loft('fore' + s, skin, along([{ p: lerp3(top, elbow, 0.9), x: 3.5 * A, y: 3.4 * A }, { p: elbow, x: 3.8 * A, y: 3.6 * A }, { p: lerp3(elbow, wrist, 0.35), x: 4.2 * A, y: 3.8 * A }, { p: wrist, x: 2.6 * A, y: 2.4 * A }], [0, 0, 1], 6, 30), { cap: [true, true] });
    b.loft('bind' + s, wound, along([{ p: lerp3(elbow, wrist, 0.58), x: 3.7 * A, y: 3.5 * A }, { p: add(wrist, mul(a, 0.6)), x: 3.0 * A, y: 2.8 * A }], [0, 0, 1], 6, 30), { cap: [true, true] });
    // (a fist round the haft: a block with four knuckles to it, the thumb over them)
    const g = s === 'R' || L.both ? way : norm(cross(a, [0.2, 0.3, 1]), [0, 1, 0]), fw = norm(sub(a, mul(g, dot3(a, g))), [0, 0, 1]), sde = cross(g, fw), Q = 1 * A;
    b.block('hand' + s, skin, add(fist, mul(fw, -0.4)), mul(g, 3.3 * Q), mul(fw, 2.7 * Q), mul(sde, 2.5 * Q));
    for (let i = 0; i < 4; i++) b.block('fing' + s + i, skin, add(add(fist, mul(g, (i - 1.5) * 1.6 * Q)), mul(fw, 2.2 * Q)), mul(g, 0.62 * Q), mul(fw, 1.2 * Q), mul(sde, 2.7 * Q), i % 2 ? -0.05 : 0.05);
  }
  // THE HEAD: skin only between hat and cloth, and in the shade there two eyes that burn; the cloth wound twice and hanging in a point on his chest
  b.loft('neck', skin, [belt(J.chest, 0, 48, 3.8 * G, 4.2 * G), belt(H, 0.6, 55, 3.6, 3.6)], {});
  b.loft('head', skin, [belt(H, 1.6, 53, 4, 3.8), belt(H, 1.4, 56, 5.8, 5.2), belt(H, 0.8, 61, 6.3, 5.6), belt(H, 0, 65, 5.4, 5), belt(H, -0.4, 67.4, 3, 2.8)], { cap: [true, true] });
  blk(b, 'pit', pit, H, [5.7, 0, 60.5], [1.6, 5.2, 2.1]); blk(b, 'nose', skin, H, [7.2, 0, 59.4], [1.1, 1.1, 2]);
  for (const e of [-1, 1]) { blk(b, 'eye' + e, eye, H, [7.4, e * 2.9, 60.4], [0.6, 1.5, 1.05]); blk(b, 'brow' + e, hair, H, [6.8, e * 2.9, 63], [0.9, 2.3, 0.6]); }
  b.loft('cloth', rag, [belt(H, 1.2, 50.4, 6.6, 7), belt(H, 1.8, 53.6, 7.6, 6.8), belt(H, 2.2, 56.6, 7.8, 6.3), belt(H, 1.8, 59, 6.6, 5.9)], { cap: [true, false] });
  { const p = (f: number, l: number, u: number): V3 => H.to([f, l, u]), c = (l: number, u: number): V3 => J.chest.to([9.2 * G * cb - Math.abs(l) * 0.2, l, u]); b.loft('bibend', rag, [[p(8, -5, 52), p(9.2, 0, 52.4), p(8, 5, 52)], [c(-3.6, 46.5), c(0.4, 46), c(4, 47)], [c(0.6, 40.5), c(1.2, 39.6), c(1.8, 40.6)]], { open: true, dk: (_i, j) => (j ? -0.06 : 0.06) }); }
  b.block('knot', rag, H.to([-6.6, 0.6, 56]), H.way([1.8, 0, 0]), H.way([0, 2.2, 0]), H.way([0, 0, 1.7]));
  for (const e of [-1, 1]) { const q = ([[-7, e * 0.8 + 0.4, 56], [-10.6, e * 2.4, 53.4], [-12.4 - e, e * 3.6, 47.6]] as V3[]).map(H.to); b.loft('tail' + e, rag, q.map((p, i) => [-1, 1].map((v) => add(p, H.way([0.3 * v, v * [1, 2, 1.5][i], v * 0.6])))), { open: true }); }
  if (kind === 0) { // A HAT of felt, its brim broad, sagging, burnt through at one side
    const at = (a: number, r: number, u: number): V3 => H.to([-0.4 + Math.cos(a) * r, Math.sin(a) * r, u]), felt = b.stuff({ ramp: sd % 2 ? EARTH : OCHRE, lift: 0.06, edge: true, paint: dusted(S, 0.66, sd + 8) }), under = b.stuff({ ramp: EARTH, lift: -0.18 });
    const N = 14, brim = (r: number, u: number, w: number): V3[] => Array.from({ length: N }, (_, i) => { const a = (i / N) * TAU, q = hash(i, sd, 5); return at(a, r * (L.hat ? 1.3 : 1) + (w ? (q - 0.5) * 2.2 - (i === 9 || i === 10 ? 3.4 : 0) - (L.hat && Math.cos(a) > 0.5 ? 4.4 : 0) : 0), u - w * (1.6 + 2.2 * Math.abs(Math.sin(a)) + q)); });
    b.loft('brim', felt, [brim(5.4, 64.6, 0), brim(9.4, 64.8, 0.3), brim(12.6, 64.6, 1)], { back: under, dk: (_i, j) => (hash(j, sd, 6) - 0.5) * 0.14 });
    b.loft('crown', felt, [belt(H, -0.4, 64, 6.4, 6.0), belt(H, -0.6, 68, 5.9, 5.4), belt(H, -0.8, 71.4, 4.4, 4.6), belt(H, -0.4, 70.2, 1.6, 2.6)], { cap: [false, true] });
    b.loft('band', dark, [belt(H, -0.4, 64.6, 6.8, 6.3), belt(H, -0.4, 66.2, 6.6, 6.1)], {});
  } else if (kind === 1) { // HIS OWN HAIR, cropped at the sides, a tail behind
    b.loft('hair', hair, [belt(H, -2.4, 58.6, 5, 5.9), belt(H, -1.2, 63, 6.6, 6.3), belt(H, -0.8, 67, 6.2, 5.8), belt(H, -1.2, 70, 3.4, 3.4)], { cap: [true, true], dk: (_i, j) => (j % 2 ? -0.07 : 0.05) });
    limb(b, 'queue', hair, ([[-6.6, 0, 65], [-10.6, 0.6, 63.6], [-12.6, 1, 58], [-12.4, 1.4, 52]] as V3[]).map(H.to), [2.2, 2.5, 2.0, 0.6], 5);
  } else if (kind === 2) { // A CLOTH TIED OVER HIS HEAD, its corners behind
    b.loft('cap', rag, [belt(H, -0.2, 62.4, 6.9, 6.3), belt(H, -0.4, 65.4, 6.7, 6.1), belt(H, -1, 68.4, 5, 4.7), belt(H, -1.4, 69.8, 2.4, 2.4)], { cap: [false, true] });
    for (const e of [-1, 1]) b.loft('ear' + e, rag, ([[-6.4, e * 0.6, 63], [-9.4, e * 3, 62.4], [-11.2, e * 5.4, 59]] as V3[]).map((p, i) => [-1, 1].map((v) => H.to(add(p, [0.4 * v, 0, v * [1, 2, 0.4][i]])))), { open: true });
  } else { // THE BIG ONE: a cap of hide drawn over his ears, laced; short beard beside the cloth
    const capd = b.stuff({ whole: 4, ramp: EARTH, lift: -0.06, edge: true });
    b.loft('cap', capd, [belt(H, -1.2, 57.4, 6.2, 6.6), belt(H, -0.6, 62.8, 7, 6.6), belt(H, -0.6, 66.4, 6.2, 5.9), belt(H, -1, 69, 3, 3)], { cap: [false, true], dk: (_i, j) => (j % 2 ? -0.05 : 0.05) });
    b.loft('capr', rag, [belt(H, -0.4, 62.2, 7.5, 7), belt(H, -0.4, 64, 7.3, 6.8)], {});
  }
  // WHAT HE HOLDS
  const Rf = J.arm.R.fist, w = L.both ? norm(sub(J.arm.L.fist, Rf)) : way, W = L.both && L.both < 0 ? mul(w, -1) : w, a0 = add(Rf, mul(W, -(L.back ?? 6))), b0 = add(Rf, mul(W, L.shaft ?? 30)), sd0 = norm(cross(W, [0, 0, 1]), [0, 1, 0]);
  if (L.tool === 'axe') {
    limb(b, 'haft', wood, [a0, lerp3(a0, b0, 0.5), b0], [1.7, 1.3, 1.4], 5, sd0);
    // THE AXE, broad as a face: poll, eye, cheeks, and a long bright bit, the way it falls
    const e = norm(sub([0.5, 0, -1], mul(W, dot3([0.5, 0, -1], W)))), c = add(b0, mul(W, -2.6));
    const sec = (x: number, up: number, dn: number, t: number): V3[] => [add(add(c, mul(e, x)), add(mul(W, up), mul(sd0, t))), add(add(c, mul(e, x)), add(mul(W, up), mul(sd0, -t))), add(add(c, mul(e, x)), add(mul(W, -dn), mul(sd0, -t))), add(add(c, mul(e, x)), add(mul(W, -dn), mul(sd0, t)))];
    b.loft('axe', iron, [sec(-3.8, 2.6, 2.6, 1.8), sec(2.2, 2.6, 2.6, 2), sec(5.4, 3.4, 3.6, 1.4), sec(9, 6.2, 6.6, 0.7)], { cap: [true, true] });
    b.loft('bit', steel, [sec(8.8, 6.2, 6.6, 0.8), sec(11.6, 7.8, 8.6, 0.25)], { cap: [true, true] });
  } else if (L.tool === 'hook') {
    limb(b, 'haft', wood, [a0, lerp3(a0, b0, 0.5), b0], [1.8, 1.6, 1.5], 5, sd0);
    // THE LOG HOOK: a spike to push with, and a claw as long as a forearm that swings on a ring under it
    const e = norm(sub([0.25, 0, -1], mul(W, dot3([0.25, 0, -1], W)))), q = (x: number, y: number): V3 => add(b0, add(mul(W, x), mul(e, y)));
    limb(b, 'sock', iron, [q(-12, 0), q(1, 0)], [2.3, 2.2], 6, sd0); limb(b, 'spike', steel, [q(0, 0), q(13, 0)], [1.8, 0.3], 4, sd0);
    limb(b, 'ring', iron, [q(-10, 0), q(-7.6, 0)], [3.2, 3.2], 7, sd0);
    limb(b, 'claw', iron, [q(-9, 2), q(-7, 8.6), q(-1, 14), q(7, 15), q(12.4, 10.6), q(13.4, 5.4)], [1.7, 2.1, 2.1, 1.9, 1.4, 0.3], 5, sd0); limb(b, 'clawt', steel, [q(12.2, 11), q(13.6, 4.8)], [1.5, 0.3], 4, sd0);
  }
  const own = L.fall && (L.fall[0] || L.fall[1]) ? seg([0, 0, 0], L.fall[0], L.fall[1], 0) : STILL;
  bones.tip = mul(own.to(L.tool === 'hook' ? add(b0, mul(W, 6)) : add(add(b0, mul(W, -2.6)), mul(norm(sub([0.5, 0, -1], mul(W, dot3([0.5, 0, -1], W)))), 11.6))), k); bones.chest = mul(own.to(J.chest.to([0, 0, 42])), k); bones.off = Math.max(len3(sub(J.arm.R.fist, handR)), L.both ? len3(sub(J.arm.L.fist, P.handL)) : 0);
  return settle(whole(b, own, k), own !== STILL);
}
/** Where the last figure built had its weapon's point and the middle of its chest, and how far a hand was from where the pose wanted it (for the checks). */
export const bones = { tip: [0, 0, 0] as V3, chest: [0, 0, 0] as V3, off: 0 };
/** Nothing of it under the floor: what lies is lifted till its lowest place touches. */
function settle(b: Solid7, on = true): Solid7 {
  if (!on) return b;
  const low = Math.min(...b.tris.flatMap((t) => t.p.map((p) => p[2])));
  b.tris.forEach((t, i) => { b.tris[i] = { ...t, p: [add(t.p[0], [0, 0, -low]), add(t.p[1], [0, 0, -low]), add(t.p[2], [0, 0, -low])] }; });
  return b;
}
/** (their blows, their work, and how they run) */
export const MEN: Readonly<Record<string, Look>> = {
  stand: { tool: 'axe', handR: [9, -12, 32], arm: [0.32, 0.86, 0.4], both: 17, hips: [2, 0, -8], chest: [6, 0, -6], head: [0, 0, 0], shaft: 30, back: 8, footR: [-6, -7, 3], footL: [8, 6, 3] },
  high: { tool: 'axe', handR: [-1, -8, 66], arm: [-0.62, 0.12, 0.68], both: -10, chest: [-13, 0, 14], hips: [-6, 0, 8], hip: [-1, 0, 0], head: [14, 0, -10], back: 15, shaft: 21, elbowR: [0.5, -1, 0.1], elbowL: [0.7, 1, 0.1], footR: [-14, -7, 3], footL: [13, 6, 3], outR: -30 },
  chop: { tool: 'axe', handR: [34, -2, 23], arm: [0.86, 0.1, -0.42], both: -8, chest: [34, 0, 16], hips: [18, 0, 8], hip: [5, 0, -6], head: [-34, 0, 0], back: 10, shaft: 23, footR: [-18, -6, 8.8], footL: [16, 6, 3], toeR: 36 },
  run: { tool: 'axe', handR: [24, -13, 32], arm: [0.12, 0.93, 0.3], both: 16, chest: [24, 0, -10], hips: [13, 0, 12], hip: [4, 0, -1], head: [-16, 0, 0], shaft: 26, footR: [17, -4, 8], footL: [-18, 4, 10], toeL: 50, toeR: -14 },
  flee: { tool: 'none', arm: [0.2, 0.3, 1], handR: [18, -12, 52], handL: [-12, 15, 35], elbowR: [0.1, -1, -0.8], elbowL: [-0.8, 0.8, 0.2], chest: [32, 0, 20], hips: [18, 0, -14], hip: [6, 0, -2], head: [-24, 0, 0], footL: [21, 4, 4.4], footR: [-20, -4, 13], toeR: 60, toeL: -16 },
  side: { tool: 'axe', handR: [1, -20, 38], arm: [-0.7, -0.6, 0.4], both: -9, chest: [8, 0, -52], hips: [8, 0, -26], head: [0, 0, 60], back: 13, shaft: 21, footR: [-13, -9, 3], footL: [14, 6, 3], outR: -40 },
  hook: { tool: 'hook', big: true, handR: [-3, -23, 36], arm: [0.98, 0.1, 0.0], both: 21, chest: [22, 0, -24], hips: [12, 0, -12], hip: [3, 0, -4], head: [-14, 0, 30], back: 30, shaft: 58, footR: [-19, -7, 7.4], footL: [16, 6, 3], toeR: 26, outR: -34 },
  hookhigh: { tool: 'hook', big: true, handR: [-4, -13, 52], arm: [0.8, 0.28, 0.46], both: 20, chest: [-6, 0, -30], hips: [0, 0, -14], head: [2, 0, 34], back: 28, shaft: 58, footR: [-16, -8, 3], footL: [14, 8, 3], outR: -36 },
  cower: { tool: 'axe', handR: [14, -10, 60], arm: [-0.2, 0.96, 0.16], both: 18, elbowR: [0.6, -1, -0.4], elbowL: [0.6, 1, -0.4], chest: [-16, 0, 0], hips: [-10, 0, 0], hip: [-4, 0, -9], head: [-6, 0, 0], shaft: 28, back: 10, footR: [-13, -8, 3], footL: [13, 7, 3], outR: -24 },
  hurt: { tool: 'axe', handR: [8, -20, 46], arm: [0.4, -0.66, 0.6], handL: [6, 20, 50], elbowL: [-0.4, 1, -0.2], chest: [-30, 0, 12], hips: [-16, 0, 0], head: [22, 0, 0], hip: [-6, 0, -5], shaft: 27, footR: [-9, -7, 3], footL: [17, 7, 5], toeL: -28 },
};

// ------------------------------------------------------------------------------------------------ THE GUARD DOG
export const DOG7: Canvas = { w: 230, h: 180, ax: 115, ay: 120 };
/** Deep in the chest, thin in the flank, cropped ears, iron on its neck. `gait` 0 gathered under itself to 1 flung out; `air` off the ground; `jaw` open. */
export function dog(gait: number, sd: number, o: { air?: number; pitch?: number; jaw?: number; look?: number; k?: number; low?: number; roll?: number } = {}): Solid7 {
  const b = new Solid7(), air = o.air ?? 0, jaw = o.jaw ?? 1, j = lerp(-1, 1, gait), R = COAT[sd % 2];
  let du = 0;
  du = b.stuff({ ramp: SAWDUST, lift: 0.08 });
  const m = b.stuff({ ramp: R, lift: 0.03, gain: 1.2, edge: true, whole: 5, paint: dusted(() => du, 0.2, sd, (_u, _v, _t, p) => (mod(p[0] * 0.13 + vnoise(p, 7, sd) * 1.4, 1) < 0.24 && p[2] > 24 ? -1 : 0)) });
  const black = b.stuff({ ramp: SADDLE, lift: 0.02, gain: 1.15, edge: true, whole: 5, paint: dusted(() => du, 0.1, sd + 3) }), pale = b.stuff({ ramp: PALE, lift: 0.04, gain: 1.15, edge: true }), red = b.stuff({ ramp: RUST, lift: 0.14, gain: 1.15, edge: true });
  const hide = b.stuff({ ramp: SADDLE, lift: 0.06, edge: true, gloss: 0.92, shine: 1 }), iron = b.stuff({ ramp: IRON, gloss: 0.8, shine: 2, lift: 0.05, bold: 1.5 }), maw = b.stuff({ ramp: MAW, lift: 0.1 }), tooth = b.stuff({ ramp: TOOTH, lift: 0.25, bold: 2 }), eye = b.stuff({ ramp: BURN, lift: 0.4 }), nose = b.stuff({ ramp: BLACK, gloss: 0.8, shine: 3 });
  const arch = (1 - gait) * 5;
  const spine: { p: V3; x: number; y: number }[] = [{ p: [-23, 0, 28 - arch * 0.4], x: 5, y: 6 }, { p: [-17, 0, 29], x: 8.4, y: 9.4 }, { p: [-8, 0, 30 + arch], x: 6.8, y: 7.4 }, { p: [1, 0, 29 + arch], x: 9, y: 9.6 }, { p: [9, 0, 30 + arch * 0.4], x: 12.4, y: 13.4 }, { p: [16, 0, 31], x: 10.8, y: 12.4 }, { p: [20, 0, 31], x: 7, y: 8 }];
  b.loft('body', m, along(spine, [0, 0, 1], 8, 22.5), { cap: [true, true] });
  // (a coat of quilted hide girt on it, for the thorns)
  b.loft('coat', hide, along([{ p: [-3, 0, 30.4 + arch], x: 8.2, y: 9.2 }, { p: [4, 0, 29.6 + arch * 0.8], x: 11.2, y: 12.2 }, { p: [10, 0, 30.4 + arch * 0.35], x: 13.2, y: 14.4 }], [0, 0, 1], 8, 22.5), { dk: (_i, q) => (q % 2 ? -0.05 : 0.05) });
  // (a black saddle from the withers to the root of the tail, a pale chest: it is seen on any ground)
  b.loft('saddle', black, spine.slice(0, 6).map(({ p, x, y }) => [-78, -52, -26, 0, 26, 52, 78].map((q) => add(p, [0, Math.sin(q * D) * (y + 1.1), Math.cos(q * D) * (x + 1.1)] as V3))), { open: true, back: black, dk: (_i, q) => [-0.1, -0.04, 0.02, 0.05, 0, -0.06][q] });
  b.ball('breast', pale, [17.4, 0, 27], [5.4, 0, 0], [0, 8.6, 0], [1.4, 0, 8.4], 5, 9);
  for (const e of [1, -1]) {
    // (its shoulders stand higher than its head)
    b.ball('sh' + e, m, [12, e * 11, 34.6], [6.8, 0, 0], [0, 5.4, 0], [0, 0, 7.6], 5, 8);
    const f = e > 0 ? 1 : 0.74, w = 11.6 * e, wh = 9.6 * e, lift = Math.max(0, j) * 6 * f;
    const el: V3 = [10 + 4 * j * f, w, 19.5], wr: V3 = [14 + 15 * j * f, w, 11 + lift * 0.9], pa: V3 = [16 + 21 * j * f, w, 3 + lift];
    b.loft('fu' + e, m, along([{ p: [12, w * 0.95, 30], x: 5.8, y: 5 }, { p: el, x: 4.6, y: 4.1 }], [1, 0, 0], 6, 30), { cap: [true, true] });
    b.loft('fl' + e, m, along([{ p: el, x: 4, y: 3.7 }, { p: wr, x: 3, y: 2.9 }, { p: pa, x: 2.7, y: 2.7 }], [1, 0, 0], 6, 30), { cap: [true, true] });
    b.block('fp' + e, pale, add(pa, [2.2, 0, -0.9]), [3.6, 0, 0], [0, 3.2, 0], [0.4, 0, 1.9]);
    const kn: V3 = [-10 - 4 * j * f, wh, 18], ho: V3 = [-21 - 9 * j * f, wh, 13 + 2 * j], hp: V3 = [-19 - 19 * j * f, wh, 3 + Math.max(0, j) * 2.4 * f];
    b.loft('hu' + e, m, along([{ p: [-17, wh * 0.8, 30], x: 7.8, y: 5.8 }, { p: lerp3([-17, wh * 0.8, 30], kn, 0.6), x: 6.2, y: 4.4 }, { p: kn, x: 3.8, y: 3.4 }], [1, 0, 0], 6, 30), { cap: [true, true] });
    b.loft('hl' + e, m, along([{ p: kn, x: 3.7, y: 3.2 }, { p: ho, x: 2.4, y: 2.2 }, { p: hp, x: 2.3, y: 2.1 }], [1, 0, 0], 6, 30), { cap: [true, true] });
    b.block('hp' + e, m, add(hp, [1.6, 0, -0.9]), [3.6, 0, 0], [0, 2.6, 0], [0, 0, 1.9]);
  }
  limb(b, 'tail', m, [[-23, 0, 31], [-30, 1, 35], [-36, 2, 41], [-39, 2, 47]], [2.4, 2, 1.5, 0.5], 5);
  // THE HEAD low and forward on a neck like a post
  const nk = seg([18, 0, 31], o.low ?? 14, 0, o.look ?? 0), hd: V3 = [30, 0, 30.5];
  b.loft('neck', m, along([{ p: [12, 0, 33], x: 9, y: 9.4 }, { p: [19, 0, 33.4], x: 7.6, y: 7.4 }, { p: nk.to([26, 0, 32.4]), x: 6.2, y: 5.8 }], [0, 0, 1], 8, 22.5), { cap: [true, true] });
  const box = (f: number, u: number, w0: number, h: number): V3[] => ((w: number) => [[-w, -h], [w, -h], [w, h * 0.5], [w * 0.62, h], [-w * 0.62, h], [-w, h * 0.5]] as const)(w0 * 1.22).map(([l, z]) => nk.to([hd[0] + f, l, hd[2] + u + z]));
  b.loft('skull', m, [box(-6, 0, 4.4, 4.2), box(-1, 1, 6, 5.4), box(4, 0.4, 5.4, 4.6)], { cap: [true, true] });
  b.loft('snout', pale, [box(3.4, -0.4, 4.4, 3.4), box(6.6, -0.8, 3.9, 2.9), box(9.6, -1, 3.4, 2.4)], { cap: [true, true] });
  b.block('nose', nose, nk.to([hd[0] + 10, 0, hd[2] + 0.6]), nk.way([1, 0, 0]), nk.way([0, 1.7, 0]), [0, 0, 1.1]);
  const dn = jaw * 6.4, lo = (f: number, u: number, w: number): V3[] => [nk.to([hd[0] + f, -w, hd[2] + u]), nk.to([hd[0] + f, w, hd[2] + u]), nk.to([hd[0] + f, w * 0.8, hd[2] + u - 2.4]), nk.to([hd[0] + f, -w * 0.8, hd[2] + u - 2.4])];
  b.loft('maw', maw, [lo(1.4, -2.6, 3.6), lo(6, -3 - dn * 0.4, 2.8), lo(9, -3.2 - dn * 0.8, 2)], { cap: [true, true] });
  b.loft('jaw', pale, [lo(0, -3.4, 4.4), lo(5.6, -4.4 - dn * 0.55, 3.6), lo(9.4, -3.8 - dn, 2.6)], { cap: [true, true] });
  for (const e of [1, -1]) {
    for (const [f, l] of [[9, 3.6], [6.6, 2.2], [4.6, 1.8]] as const) limb(b, `up${f}${e}`, tooth, [nk.to([hd[0] + f, e * 2.6, hd[2] - 2.6]), nk.to([hd[0] + f + 0.3, e * 2.6, hd[2] - 2.6 - l])], [0.95, 0.2], 3);
    for (const [f, l] of [[8.6, 3.2], [6, 1.8]] as const) limb(b, `dn${f}${e}`, tooth, [nk.to([hd[0] + f, e * 2, hd[2] - 3.6 - dn * (f / 11.4)]), nk.to([hd[0] + f - 0.3, e * 2, hd[2] - 3.6 - dn * (f / 11.4) + l])], [0.9, 0.2], 3);
    b.block('eye' + e, eye, nk.to([hd[0] + 4.4, e * 4.4, hd[2] + 4.2]), nk.way([1.5, 0, 0]), nk.way([0, 1.3, 0]), [0, 0, 1.2]);
    b.loft('ear' + e, black, [[nk.to([hd[0] - 1, e * 3, hd[2] + 5]), nk.to([hd[0] - 4.6, e * 4.6, hd[2] + 4])], [nk.to([hd[0] - 7.4, e * 9, hd[2] + 12]), nk.to([hd[0] - 9.6, e * 9.4, hd[2] + 9.6])]], { open: true });
  }
  const c0: V3 = [20.6, 0, 33], cw = norm([1, 0, 0.1]), cu = norm(cross(cw, [0, 1, 0]));
  b.loft('collar', red, [ring(add(c0, mul(cw, -2.6)), mul(cu, 8.7), [0, 8.5, 0], 10), ring(add(c0, mul(cw, 2.6)), mul(cu, 7.9), [0, 7.6, 0], 10)], {});
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, q = add(mul(cu, Math.cos(a)), [0, Math.sin(a) * 0.96, 0]); limb(b, 'spk' + i, iron, [add(c0, mul(q, 7.6)), add(c0, mul(q, 12.4))], [1.4, 0.2], 4, cw); }
  // (its back is never one straight line: the hindquarters go a little to one side, so that from before and behind there is more of it than a chest)
  const bent = (p: V3): V3 => [p[0], p[1] + (p[0] < 4 ? 9 * ((4 - p[0]) / 27) ** 1.3 : 0), p[2]];
  b.tris.forEach((t, i) => { b.tris[i] = { ...t, p: [bent(t.p[0]), bent(t.p[1]), bent(t.p[2])] }; });
  return settle(whole(b, seg([0, 0, 26], o.pitch ?? 0, o.roll ?? 0, 0, [0, 0, air]), o.k ?? 1.06), !!o.roll);
}

// ------------------------------------------------------------------------------------------------ THE FOREST
/** One broad leaf: out along `d`, its face toward `n`, its tip hanging by `drop`; a rib, and the sky along its rim. */
function blade(b: Solid7, name: string, m: number, back: number, at: V3, d: V3, n: V3, len: number, wide: number, drop: number, dk = 0): void {
  const s = norm(cross(d, n), [0, 1, 0]), up = norm(cross(s, d));
  const row = (t: number, w: number): V3[] => [-1, 0, 1].map((v) => add(add(add(at, mul(d, len * t * (1 - 0.18 * t * drop))), [0, 0, -drop * len * t * t * 0.5]), add(mul(s, v * w * wide), mul(up, v === 0 ? 0 : wide * 0.26))));
  b.loft(name, m, [row(0, 0.12), row(0.22, 0.8), row(0.5, 1), row(0.78, 0.66), row(1, 0.04)], { open: true, back, dk: (_i, j) => (j ? -0.05 : 0.06) + dk });
}
interface Greens { leaf: number; young: number; under: number; vine: number; root: number; sky: number; pit: number; glint: number; dead: number }
function greens(b: Solid7, sd: number, burnt = 0): Greens {
  const G = {} as Greens;
  G.sky = b.stuff({ ramp: SKY, lift: 0.05 });
  // (burning: black where the fire has been, a red edge where it is)
  const ash = burnt ? b.stuff({ ramp: ASH, lift: 0.02 }) : 0, ember = burnt ? b.stuff({ ramp: EMBER, lift: 0.3 }) : 0;
  const fired = (own: NonNullable<Stuff['paint']>): NonNullable<Stuff['paint']> => !burnt ? own : (u, v, t, p) => { const n = vnoise(p, 7, sd + 40) * 0.7 + vnoise(p, 2.6, sd + 41) * 0.3 - burnt * 1.05 + 0.02; return n < 0 ? (n > -0.07 ? [ember, n > -0.03 ? 5 : 3] : [ash, Math.max(0, t - 1)]) : own(u, v, t, p); };
  // (the rim of a leaf that has light on it holds the sky; its rib is pale; a wet one shines across one half)
  const wet: NonNullable<Stuff['paint']> = (u, v, t, p) => {
    if ((v < 0.09 || v > 0.91) && u > 0.1) return [G.sky, Math.min(5, t + 1)];
    if (Math.abs(v - 0.5) < 0.045 && u < 0.86) return 2;
    if (v < 0.42 && v > 0.16 && t >= 3 && u > 0.3 && u < 0.62 && vnoise(p, 9, sd) > 0.56) return [G.sky, Math.min(6, t + 1)];
    return mod(u * 7 - Math.abs(v - 0.5) * 3, 1) < 0.16 ? -1 : 0;
  };
  G.leaf = b.stuff({ ramp: LEAFY, lift: 0.19, gain: 1.15, paint: fired(wet) }); G.young = b.stuff({ ramp: YOUNG, lift: 0.1, paint: fired(wet) }); G.under = b.stuff({ ramp: LEAFY, lift: -0.13, paint: fired((_u, v) => (Math.abs(v - 0.5) < 0.05 ? 1 : 0)) });
  G.vine = b.stuff({ ramp: VINE, lift: 0.14, gain: 1.2, edge: true, bold: 1.3, paint: fired((u, v, t, p) => (mod(u * 13 + v * 2, 1) < 0.12 ? -2 : v > 0.3 && v < 0.42 && t > 3 ? [G.sky, t] : vnoise(p, 3, sd) < 0.3 ? -1 : 0)) });
  G.root = b.stuff({ ramp: WOODY, lift: 0.1, gain: 1.2, edge: true, bold: 1.3, paint: (u, v) => (mod(v * 4 + Math.sin(u * 20) * 0.3, 1) < 0.24 ? -1 : 0) });
  G.pit = b.stuff({ ramp: BLACK, lift: -0.2 }); G.glint = b.stuff({ ramp: BURN, lift: 0.5 });
  G.dead = b.stuff({ ramp: DEAD, lift: 0.08, paint: (u, v) => (Math.abs(v - 0.5) < 0.06 ? 1 : mod(u * 6 - Math.abs(v - 0.5) * 3, 1) < 0.2 ? -1 : 0) });
  return G;
}
export interface VinePose { /** how far it bows forward (0 upright to 1) and to its left */ bow: number; side: number; /** where the ends of its two lashes are */ right: V3; left: V3; /** how high they arch on the way */ hump: readonly [number, number]; seed: number; /** its hollow turned (degrees to its left) and up */ turn: number; up: number; stride: number; k?: number; /** 0 a bush on the ground, 1 stood up */ rise?: number; /** struck apart: 0 whole, 1 all its leaves on the ground */ apart?: number; /** burnt: 0 to 1 */ burnt?: number }
export const VINES: Readonly<Record<string, VinePose>> = {
  // THE LASH: one arm flung over and forward, all of it gone after it, the other wound back
  lash: { bow: 1, side: 0.1, right: [62, -10, 24], left: [-20, 32, 30], hump: [46, 12], seed: 2, turn: 0, up: 0, stride: 1 },
  rear: { bow: -0.3, side: -0.2, right: [-20, -30, 84], left: [26, 28, 52], hump: [22, 16], seed: 5, turn: 0, up: 10, stride: 0.6 },
  grasp: { bow: 0.7, side: -0.1, right: [38, -14, 40], left: [40, 12, 46], hump: [18, 22], seed: 9, turn: 0, up: 0, stride: 0.8 },
  flee: { bow: 0.8, side: 0.15, right: [-34, -26, 60], left: [30, 24, 66], hump: [22, 20], seed: 7, turn: 70, up: 26, stride: 1.4 },
};
export const VINE7: Canvas = { w: 300, h: 260, ax: 150, ay: 185 };
/** A VINE SPIRIT: six creepers, woody and green, that stand up out of the ground on their own roots, wind round nothing, and at the top hold broad wet leaves
 * laid over one another like slates; under them a black hollow, and in the hollow something looks out. No head, no shoulders, no face of a man. */
export function vine(q: VinePose): Solid7 {
  const b = new Solid7(), sd = q.seed, up = q.rise ?? 1, uh = Math.min(1, up / 0.72), ap = q.apart ?? 0, G = greens(b, sd, q.burnt ?? 0);
  const sp = (t: number): V3 => [(q.bow * (22 * t * t) - 3 * Math.sin(t * 3.1) * (1 + q.bow)) * up, (q.side * 24 * t + 3.4 * Math.sin(t * 4.4 + sd)) * up, (4 + 11 * up + t * (47 - 7 * Math.abs(q.bow)) * up) * (1 - 0.86 * ap)];
  // (a leaf struck off: out from the body, over, and down on the ground)
  const off = (p: V3, i: number): V3 => { if (!ap) return p; const a = hash(sd, i, 50) * TAU, d = (14 + 34 * hash(sd, i, 51)) * Math.sqrt(ap), g = p[2] + 26 * hash(sd, i, 52) * Math.sin(Math.min(1, ap * 1.2) * Math.PI); return [p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d, lerp(g, 1.4, ap * ap)]; };
  const rad = (t: number): number => (1 + 0.9 * ap) * (3.6 + 5.2 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.9)) ** 1.4 + (t > 0.62 ? (t - 0.62) * 9 : 0));
  // (what stands between the strands is dark)
  if (ap < 0.3) b.loft('core', G.pit, [0, 0.25, 0.5, 0.75, 1].map((t) => ring(sp(t), [rad(t) * 0.72, 0, 0], [0, rad(t) * 0.72, 0], 6)), { cap: [true, true] });
  const N = 6;
  for (let c = 0; c < N; c++) {
    const woody = c % 3 === 1, a0 = (c / N) * TAU + 0.4, tw = c % 2 ? 3.4 : -2.9, pts: { p: V3; x: number; y: number }[] = [], out = (17 + 9 * hash(sd, c, 1)) * (0.62 + 0.38 * up) * (1 + 0.5 * ap), r0 = woody ? 3.3 : 2.9;
    // (its root: out over the ground, a knee, then up into the body)
    const ga = a0 + (hash(sd, c, 2) - 0.5) * 0.5, gx = Math.cos(ga) * (1 + 0.35 * q.stride) - 0.12 * q.stride, gy = Math.sin(ga) * 0.9;
    for (const [d, z, r] of [[1.5, 0.9, 0.5], [1.12, 1.6, 0.62], [0.72, (6 + 4 * hash(sd, c, 3)) * (0.4 + 0.6 * up) * (1 - 0.7 * ap), 0.95]] as const) pts.push({ p: [gx * out * d, gy * out * d, z], x: r0 * r, y: r0 * r });
    for (let i = 0; i <= 11; i++) { const t = i / 11, a = a0 + tw * t, p = sp(t), R = rad(t) * (0.86 + 0.2 * Math.sin(c * 2.1 + t * 5)); pts.push({ p: [p[0] + Math.cos(a) * R, p[1] + Math.sin(a) * R, p[2]], x: r0 * (1.1 - t * 0.35), y: r0 * (1.1 - t * 0.35) }); }
    b.loft('c' + c, woody ? G.root : G.vine, along(pts, [0.3, 0.2, 1], 5, 18), { cap: [true, true] });
    const g = pts[1].p, h = [Math.cos(ga + 0.9), Math.sin(ga + 0.9), 0] as V3; limb(b, 'r' + c, woody ? G.root : G.vine, [pts[2].p, add(lerp3(pts[2].p, g, 0.8), [0, 0, 0.6]), add(g, add(mul(h, 8), [0, 0, -0.8]))], [1.8, 1.4, 0.4], 4);
    // (thorns)
    for (const i of [5, 8, 11]) { const p = pts[i].p, o = norm(sub(p, sp((i - 3) / 11))); limb(b, 't' + c + i, G.root, [p, add(p, add(mul(o, 6), [0, 0, 2.4]))], [1.3, 0.2], 3); }
  }
  // THE LASHES: two creepers laid round each other from the back of the body, thick at the root, splitting at the end into hooks
  for (const e of [-1, 1]) {
    const end = e < 0 ? q.right : q.left, hump = q.hump[e < 0 ? 0 : 1], s0 = add(sp(0.78), [-1, e * 6, 1]), M = 11, line = (t: number): V3 => flr( add(lerp3(s0, end, t), [0, e * Math.sin(t * Math.PI) * 9, Math.sin(Math.min(1, t * 1.06) * Math.PI) * hump]));
    for (const o of [0, 1]) {
      const pts = Array.from({ length: M + 1 }, (_, i) => { const t = i / M, p = line(t), a = t * 8 + o * Math.PI, R = 2.5 * (1 - t * 0.75), r = (o ? 2.7 : 3.3) * (1 - t * 0.68); return { p: flr(add(p, [Math.sin(a) * R * 0.5, Math.cos(a) * R, Math.sin(a) * R])), x: r, y: r }; });
      b.loft(`l${e}${o}`, o ? G.root : G.vine, along(pts, [0.2, 0.4, 1], 5, 18), { cap: [true, true] });
    }
    const dir = norm(sub(line(1), line(0.88)));
    for (const [y, z] of [[-0.7, 0.3], [0.6, 0.5], [0, -0.8]] as const) { const d = norm(add(dir, [0, y, z])); limb(b, `h${e}${y}`, G.root, [line(0.97), add(line(1), mul(d, 6)), add(add(line(1), mul(d, 10)), add(mul(dir, 1), [0, -y * 5, -z * 4 - 2]))], [1.6, 1.3, 0.25], 4); }
    for (const [t, y] of [[0.3, 1], [0.52, -1], [0.72, 1]] as const) blade(b, `al${e}${t}`, y > 0 ? G.young : G.leaf, G.under, off(line(t), e * 7 + t * 20), norm([-0.3 + dir[0] * 0.3, e * y * 0.8, 0.5]), [0.1, 0.1, 1], 13, 4.6, 0.8);
  }
  // THE HOLLOW and what looks out of it
  const o = sp(1), HS = seg(add(o, [0, 0, 2]), -q.up + q.bow * 9, q.side * 14, q.turn), O: V3 = add(o, [4, 0, 6]), hol = HS.to(O);
  if (uh > 0.96 && ap < 0.3) b.ball('hollow', G.pit, hol, HS.way([8.4, 0, 0]), HS.way([0, 8.6, 0]), HS.way([0, 0, 9.6]), 5, 9);
  for (const [f, l, u, r] of [[8.6, -2.6, 1.6, 2.1], [8.6, 3.4, 5.4, 1.1], [8.4, 2.6, -3.6, 0.9]] as const) if (uh > 0.96 && ap < 0.15) b.block('glint' + l, G.glint, HS.to(add(O, [f, l, u])), HS.way([0.9, 0, 0]), HS.way([0, r, 0.3]), HS.way([0, 0, r * 0.8]));
  // (its leaves: three rows from the nape forward, the hindmost longest, hanging down its back; none of them stands up to a point)
  let i = 0;
  for (const [n, R, len, wide, rise, back, f] of [[9, 7.4, 34, 9.4, 0.5, -1.0, 0.95], [7, 7, 26, 8.6, 0.62, -0.5, 1.1], [7, 6.2, 17, 6.8, 0.5, 0.26, 1.0]] as const) for (let j = 0; j < n; j++) {
    i++;
    const a = ((j - (n - 1) / 2) / (n - 1)) * Math.PI * (back > 0 ? 1.45 : 1.62), c = Math.cos(a), s = Math.sin(a), h = hash(sd, i, 6);
    // (`a` 0 is straight up over it; the side ones hang)
    const at = add(O, [back * 6 + 3, s * R, c * R * 1.05]), d = norm([back > 0 ? 0.3 + 0.2 * h : back * (0.6 + 0.3 * h), s * 1.0, c * 0.6 * rise + 0.12]);
    // (lying low it is a rosette: every leaf out from the root and up, as any bush's)
    const a1 = i * 2.4, dB: V3 = norm([Math.cos(a1), Math.sin(a1), 0.35 + 0.9 * h * (i > 12 ? 1.6 : 0.6)]), dd = uh > 0.98 ? HS.way(d) : norm(lerp3(dB, HS.way(d), uh)), at1: V3 = uh > 0.98 ? HS.to(at) : lerp3([Math.cos(a1) * 5, Math.sin(a1) * 5, 5 + (i > 12 ? 7 : 0)], HS.to(at), uh);
    blade(b, 'm' + i, h > 0.8 ? G.young : G.leaf, G.under, off(at1, i), ap > 0.4 ? norm([dd[0], dd[1], dd[2] * (1 - ap)]) : dd, up > 0.6 ? HS.way(norm([back > 0 ? 0.9 : -0.2, s * 0.5, c * 0.7 + 0.5])) : [0.01, 0, 1], len * (0.8 + 0.4 * h) * (0.72 + 0.28 * up) * (1 - 0.35 * (q.burnt ?? 0)), wide * (0.85 + 0.3 * h), f + (1 - c) * 0.35, (h - 0.5) * 0.12);
  }
  // (leaves on the body, few, large)
  for (const [t, a] of [[0.3, 0.8], [0.44, 3.6], [0.58, 5.2], [0.2, 2.4], [0.66, 2.2]] as const) { const p = sp(t), d: V3 = [Math.cos(a), Math.sin(a), 0]; blade(b, 'b' + t, t > 0.5 ? G.young : G.leaf, G.under, off(add(p, mul(d, rad(t))), t * 90), norm(add(d, [0, 0, 0.25])), norm(add(d, [0, 0, 1])), 16, 5.6, 1.1); }
  bones.tip = mul(q.right, q.k ?? 1); bones.chest = mul(sp(0.8), q.k ?? 1);
  return whole(b, STILL, q.k ?? 1);
}
/** (never under the floor) */
const flr = (p: V3): V3 => [p[0], p[1], Math.max(1.2, p[2])];
/** ONE CREEPER OF IT, got away: it draws itself together and out again, a few leaves on it. `k` 0 to 1, a crawl. */
export function creeper(k: number, sd = 4): Solid7 {
  const b = new Solid7(), G = greens(b, sd, 0), M = 12, l = 30 + 10 * Math.cos(k * TAU), hump = 9 - 7 * Math.cos(k * TAU);
  const at = (t: number): V3 => [(t - 0.5) * l, 3.4 * Math.sin(t * 7 + k * TAU), 1.8 + hump * Math.sin(t * Math.PI) ** 2 + 5 * Math.max(0, t - 0.85) * 4];
  b.loft('c', G.vine, along(Array.from({ length: M + 1 }, (_, i) => { const t = i / M, r = 0.7 + 2.2 * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.8)); return { p: at(t), x: r, y: r }; }), [0.1, 0.3, 1], 5, 18), { cap: [true, true] });
  for (const [t, y] of [[0.25, 1], [0.45, -1], [0.68, 1], [0.86, -1]] as const) blade(b, 'l' + t, t > 0.6 ? G.young : G.leaf, G.under, at(t), norm([-0.4, y, 0.6]), [0, 0, 1], 12, 4.2, 0.7);
  return b;
}

/** THE FELLED ONE. They cut it down and it came back up, on what is left of its branches, crown down. What it turns to you is where they sawed it: a
 * disc as wide as a table, pale, all its years in it, split across by the fall. Behind it, by the strip of bark that never tore, comes its own stump.
 * `step`: -1 to 1, which legs are forward; `slam`: its fore legs drawn up and the face thrown forward (0 to 1). */
export const FELLED7: Canvas = { w: 560, h: 400, ax: 310, ay: 275 };
export interface FelledPose { /** its walk, 0 to 1; how much of it (0: it stands) */ walk: number; gait: number; /** its fore limbs up, the face thrown forward */ slam: number; /** its trunk moved on its limbs, forward and up */ sway: readonly number[]; /** turned broadside (degrees to its left), let down on the ground (0 to 1), rolled about itself (degrees), limbs laid along it (0 to 1) */ turn: number; flat: number; spin: number; fold: number; /** where its stump is on the round it swings (degrees: 197 dragged behind, 90 over it, -18 before it); 0 of `up`: on the ground behind */ flail: number; up: number; /** the shoot out of its cut */ shoot: number }
export const STANDS7: FelledPose = { walk: 0, gait: 0, slam: 0, sway: [0, 0], turn: 0, flat: 0, spin: 0, fold: 0, flail: 197, up: 0, shoot: 0 };
export function felled(sd = 3, step = 0.4, slam = 0, k = 1): Solid7 { return felledOne({ ...STANDS7, walk: Math.acos(Math.max(-1, Math.min(1, step))) / TAU, gait: 1, slam }, sd, k); }
export function felledOne(q: FelledPose, sd = 3, k = 1): Solid7 {
  const slam = q.slam;
  const b = new Solid7(), G = greens(b, sd);
  let mo = 0;
  mo = b.stuff({ ramp: MOSS, lift: 0.1, gain: 1.2, soft: 0.9 });
  const bark = b.stuff({ ramp: BARK, lift: 0.09, gain: 1.3, edge: true, paint: barked(15, 3, sd, () => mo, 0.42) }), limbS = b.stuff({ ramp: BARK, lift: 0.02, gain: 1.25, edge: true, paint: barked(5, 3, sd + 4, () => mo, 0.4) });
  const base: V3 = [-30 + q.sway[0], 0, 46 + q.sway[1] * 0.6], face: V3 = add([42 + q.sway[0], 0, 88 + q.sway[1]], mul([10, 0, 12], slam)), ax = norm(sub(face, base)), side: V3 = [0, 1, 0], U = norm(cross(ax, side))[2] < 0 ? mul(norm(cross(ax, side)), -1) : norm(cross(ax, side)), R = 34;
  // (its years: ring in ring, close together where they were lean, off the middle toward one side; the saw's own strokes across)
  const fa = q.flail * D, sc: V3 = lerp3([-150, 16, 24], [-24 + q.sway[0] + 128 * Math.cos(fa), 6, Math.max(26, 62 + 128 * Math.sin(fa))], q.up), sa = norm(lerp3([0.8, 0.3, 0.16], [-Math.cos(fa), 0.1, -Math.sin(fa)], q.up)), sx = norm(cross(sa, [0, 0, 1])), sz = norm(cross(sx, sa));
  // (where the cut is and how it lies, once the whole trunk has been turned: its rings go with it)
  const cutAt = { o: face, x: side, y: U };
  const years: NonNullable<Stuff['paint']> = (_u, _v, t, p0) => { const p = mul(p0, 1 / k), own = len3(sub(p, cutAt.o)) < len3(sub(p, sc)), v = sub(p, own ? cutAt.o : sc), x = dot3(v, own ? cutAt.x : sx), y = dot3(v, own ? cutAt.y : sz), r = Math.hypot(x - 5, y + 4) + vnoise([x, y, own ? 0 : 40], 9, sd) * 4.4, w = 3.6 + 1.2 * Math.sin(r * 0.21); if (r < 4) return -2; if (Math.hypot(x, y) > (own ? R - 3.4 : 20)) return -2; return mod(r, w) < 1.3 ? -2 : mod(x * 0.8 + y * 0.6, 7) < 0.7 && t > 3 ? 1 : 0; };
  const cut = b.stuff({ ramp: RAW, lift: 0.1, gain: 0.8, paint: years }), raw = b.stuff({ ramp: RAW, lift: 0.1, bold: 1.5, edge: true }), deep = b.stuff({ ramp: MAW, lift: -0.3 }), hot = b.stuff({ ramp: BURN, lift: 0.4, paint: (_u, _v, _t, p) => (vnoise(p, 3, 5) > 0.55 ? 0 : -3) });
  const at = (t: number): V3 => lerp3(base, face, t), rib = (deg: number, s: number): number => 1 + 0.055 * Math.sin(deg * D * 7 + s) + 0.03 * Math.sin(deg * D * 3 + s * 2);
  b.loft('trunk', bark, [[-0.1, 0.74], [0.08, 0.92], [0.4, 0.93], [0.75, 0.98], [1, 1]].map(([t, r], i) => ring(at(t), mul(side, R * r), mul(U, R * r), 18, (d) => rib(d, i * 0.35))), { cap: [true, false] });
  const on = (a: number, c: number, o = 0): V3 => add(add(face, mul(ax, o)), add(mul(side, a), mul(U, c)));
  b.loft('cut', cut, [ring(on(0, 0, 0.6), mul(side, R * 0.955), mul(U, R * 0.955), 18, (d) => rib(d, 1.4)), ring(on(0, 0, 0.8), mul(side, 0.1), mul(U, 0.1), 18)], {});
  // THE SPLIT across it, jagged, widest low on one side, dark, and far in it something burns
  const cr: readonly (readonly [number, number, number])[] = [[-33, 17, 0.4], [-24, 9, 2.2], [-15, 12, 3], [-7, 1, 4.4], [2, 4, 4.8], [9, -8, 4.2], [18, -6, 2.8], [28, -19, 0.6]];
  for (let i = 0; i + 1 < cr.length; i++) { const [a, c, r] = cr[i], [d, e, s] = cr[i + 1]; b.quad('split', deep, on(a, c + r, 1.5), on(d, e + s, 1.5), on(d, e - s, 1.5), on(a, c - r, 1.5)); if (i > 0 && i < 6) b.quad('hot', hot, on(a, c + r * 0.34 - 0.6, 1.9), on(d, e + s * 0.34 - 0.6, 1.9), on(d, e - s * 0.42 - 0.6, 1.9), on(a, c - r * 0.42 - 0.6, 1.9)); }
  for (const [a, c, d, e] of [[-15, 12, -19, 28], [2, 4, 9, 27], [-7, 1, -14, -22], [9, -8, 7, -29], [18, -6, 28, 6]] as const) { const n = mul(norm(sub(on(d, e), on(a, c))), 1), w = mul(norm(cross(n, ax)), 1.5); b.tri('split', deep, add(on(a, c, 1.4), w), add(on(a, c, 1.4), mul(w, -1)), on(d, e, 1.4)); }
  // (the hinge, where it tore: splinters stood up along its lower rim)
  for (let i = 0; i < 11; i++) { const a = -20 + i * 4, y = -Math.sqrt(R * R * 0.93 - a * a); limb(b, 'spl' + i, raw, [on(a, y + 2, -4), on(a * 1.05, y, 5), on(a * 1.12, y - 2, 9 + hash(sd, i, 6) * 17)], [2.8, 2.2, 0.3], 4); }
  // (branches broken short on its back, one still in leaf)
  for (const [t, y, l] of [[0.3, 0.55, 26], [0.6, -0.75, 20], [0.82, 0.3, 14]] as const) { const p = add(add(at(t), mul(U, R * 0.72)), mul(side, y * R * 0.6)), e = add(p, add(mul(U, l), add(mul(ax, -l * 0.5), mul(side, y * l * 0.6)))); b.loft('stub' + t, limbS, along([{ p, x: 8, y: 7.4 }, { p: lerp3(p, e, 0.6), x: 6, y: 5.6 }, { p: e, x: 5.4, y: 5 }], ax, 7), { cap: [true, false] }); const n = norm(sub(e, p)); b.loft('stubc' + t, raw, [ring(e, mul(norm(cross(n, side)), 5.2), mul(norm(cross(n, norm(cross(n, side)))), 5), 7), ring(add(e, n), [0.1, 0, 0], [0, 0.1, 0], 7)], {}); }
  { const p = add(at(0.45), mul(U, R * 0.85)), pts: V3[] = [p, add(p, [-12, 6, 20]), add(p, [-30, 14, 30]), add(p, [-46, 16, 32])]; b.loft('bough', limbS, along(pts.map((q, i) => ({ p: q, x: [6, 4.4, 3, 1][i], y: [6, 4.4, 3, 1][i] })), [0, 1, 0], 6), {}); for (let i = 0; i < 9; i++) { const t = 0.3 + i * 0.085, q = t < 0.66 ? lerp3(pts[1], pts[2], (t - 0.3) * 2.7) : lerp3(pts[2], pts[3], (t - 0.66) * 2.7), e = i % 2 ? 1 : -1; blade(b, 'bl' + i, i % 3 === 2 ? G.dead : G.leaf, G.under, q, norm([-0.5, e * 0.9, 0.35 - 0.2 * (i % 3)]), [-0.2, 0, 1], 19, 6.2, 0.9, (hash(i, sd, 7) - 0.5) * 0.1); } }
  // WHAT IT WALKS ON: the great limbs of its crown, an elbow in each, their ends broken into forks that dig in
  const up = slam * 34, last = b.tris.length;
  const legs: readonly (readonly V3[])[] = [[[8, 22, 58], [30, 50, 66 + up * 0.8], [50, 60, 30 + up], [56, 66, up * 0.7]], [[8, -22, 58], [34, -48, 64 + up], [58, -56, 32 + up * 1.2], [68, -58, up]], [[-28, 20, 46], [-34, 54, 58], [-48, 66, 26], [-48, 74, 0]], [[-28, -20, 46], [-32, -54, 60], [-42, -70, 26], [-38, -78, 0]], [[-38, 4, 44], [-66, 10, 58], [-86, 16, 26], [-92, 20, 0]]];
  legs.forEach((p0, i) => {
    // (its walk: no two of them up at once; the trunk goes over those that stand)
    const ph = mod(q.walk + [0, 0.5, 0.7, 0.2, 0.4][i], 1), on1 = ph < 0.7, go = q.gait * 13 * (on1 ? 1 - 2 * (ph / 0.7) : -1 + 2 * ((ph - 0.7) / 0.3)), lift = q.gait * (on1 ? 0 : 17 * Math.sin(((ph - 0.7) / 0.3) * Math.PI));
    // (laid along the trunk: every joint drawn in to it, one behind the other)
    const o0 = p0[1][1] > 0 ? 1 : -1, hug: readonly V3[] = [p0[0], [p0[0][0] - 14, o0 * (i === 4 ? 6 : 32), p0[0][2] + 14], [p0[0][0] - 40, o0 * (i === 4 ? 14 : 26), p0[0][2] - 4], [p0[0][0] - 62, o0 * 16, p0[0][2] - 14]];
    const p = p0.map((v, j) => { const w: V3 = [v[0] + (j === 3 ? go : j === 2 ? go * 0.9 : j === 1 ? go * 0.3 : 0) + q.sway[0] * [1, 0.7, 0.25, 0][j], v[1], v[2] + (j === 3 ? lift : j === 2 ? lift * 0.8 : j === 1 ? lift * 0.3 : 0) + q.sway[1] * [0.8, 0.6, 0.2, 0][j]]; return lerp3(w, hug[j], q.fold); });
    const o = p[1][1] > 0 ? 1 : -1, wob = (a: V3, c: V3, n: number, q: number): V3 => add(lerp3(a, c, 0.5), [(hash(sd + i, n, 31) - 0.5) * q, (hash(sd + i, n, 32) - 0.5) * q, (hash(sd + i, n, 33) - 0.4) * q]);
    const w1 = wob(p[0], p[1], 1, 10), w2 = wob(p[1], p[2], 2, 12), w3 = wob(p[2], p[3], 3, 8);
    b.loft('leg' + i, limbS, along(([[p[0], 13], [w1, 10.4], [p[1], 11.6], [w2, 8], [p[2], 9], [w3, 6.6], [add(p[3], [0, 0, 3]), 6.4]] as const).map(([q, r]) => ({ p: q, x: r, y: r * 0.92 })), [1, 0.2, 0.3], 8, 10, (j, d) => 1 + 0.12 * Math.sin(d * D * 3 + j * 1.7 + i)), { cap: [true, true] });
    const e = p[3];
    for (const [x, y, z] of [[15, 0, 0], [6, 13, 0], [5, -13, 0], [-11, 4, 0]] as const) limb(b, `claw${i}${x}${y}`, limbS, [add(e, [0, 0, 8]), add(e, [x * 0.55, y * 0.55, 4.6]), add(e, [x, y, z + 0.4])], [4.6, 3.6, 0.7], 5);
    // (a broken twig at the elbow, brown leaves on it)
    const k0 = p[1], tw = add(k0, [-4 - i, o * 13, 15]); limb(b, 'tw' + i, limbS, [k0, tw, add(tw, [-6, o * 9, 4])], [4.4, 2.8, 0.8], 5);
    for (let n = 0; n < 6; n++) blade(b, `lv${i}${n}`, n === 1 || n === 4 ? G.leaf : G.dead, G.under, lerp3(k0, tw, 0.4 + n * 0.14), norm([-0.7 + n * 0.3, o * (n % 2 ? 1 : 0.3), n % 2 ? 0 : 0.7]), [0, 0, 1], 19, 6.2, 1.2);
    // (and on what is left of a side branch further down)
    const k1 = lerp3(p[1], p[2], 0.55), tx = add(k1, [i % 2 ? 9 : -9, o * 11, 5]); limb(b, 'tx' + i, limbS, [k1, tx, add(tx, [i % 2 ? 6 : -6, o * 5, -3])], [3.6, 2.4, 0.7], 5);
    for (let n = 0; n < 3; n++) blade(b, `lx${i}${n}`, n === 1 ? G.dead : G.leaf, G.under, lerp3(k1, tx, 0.6 + n * 0.25), norm([(i % 2 ? 0.5 : -0.5) + n * 0.2, o * (1 - n * 0.4), 0.2 - n * 0.2]), [0, 0, 1], 15, 5, 1.3);
  });
  // (a shoot out of the cut, once it lies still: two leaves, then four)
  if (q.shoot > 0) { const g0 = on(-3, 2, 1), h = 40 * q.shoot, st: V3[] = [g0, add(g0, add(mul(ax, h * 0.4), [0, 0, h * 0.2])), add(g0, add(mul(ax, h * 0.5), [0, 0, h * 0.75]))]; limb(b, 'shoot', G.vine, st, [2.4, 2, 1], 5); for (let i = 0; i < (q.shoot > 0.6 ? 5 : 2); i++) blade(b, 'sprig' + i, G.young, G.under, lerp3(st[1], st[2], i < 2 ? 1 : 0.2 + i * 0.15), norm([Math.cos(i * 2.6), Math.sin(i * 2.6 + 1), 0.7]), [0, 0, 1], 18 * q.shoot, 6 * q.shoot, 0.6); }
  // ITS TRUNK AND ITS LIMBS AS ONE BODY: rolled about its own length, let down level, turned broadside
  if (q.spin || q.flat || q.turn) {
    const mid = lerp3(base, face, 0.45), sl = Math.asin(ax[2]) * q.flat, cs = Math.cos(q.spin * D), sn = Math.sin(q.spin * D), cl = Math.cos(sl), s1 = Math.sin(sl), tw = seg([0, 0, 0], 0, 0, q.turn);
    const way = (v: V3): V3 => { const a = dot3(v, ax), y = dot3(v, side), z = dot3(v, U), y1 = y * cs - z * sn, z1 = y * sn + z * cs, w = add(add(mul(ax, a), mul(side, y1)), mul(U, z1)); return tw.way([w[0] * cl + w[2] * s1, w[1], -w[0] * s1 + w[2] * cl]); };
    b.tris.forEach((t, i) => { const X = (p: V3): V3 => add(way(sub(p, mid)), [mid[0] * (1 - q.flat), 0, mid[2]]); b.tris[i] = { ...t, p: [X(t.p[0]), X(t.p[1]), X(t.p[2])], n: way(t.n) }; });
    const low = Math.min(...b.tris.flatMap((t) => t.p.map((p) => p[2])));
    cutAt.o = add(add(way(sub(face, mid)), [mid[0] * (1 - q.flat), 0, mid[2]]), [0, 0, -low * Math.max(q.flat, low < 0 ? 1 : 0)]); cutAt.x = way(side); cutAt.y = way(U);
    // (it lies on the ground, and nothing of it under it)
    b.tris.forEach((t, i) => { const dz = -low * Math.max(q.flat, low < 0 ? 1 : 0); b.tris[i] = { ...t, p: t.p.map((p) => add(p, [0, 0, dz])) as unknown as [V3, V3, V3] }; });
  }
  void last;
  // THE STUMP IT DRAGS, over on its side, its roots clawing the air, and the strip that never tore
  b.loft('stump', bark, ([[-16, 27], [-4, 25], [16, 24]] as const).map(([u, r], i) => ring(add(sc, mul(sa, u)), mul(sx, r), mul(sz, r), 14, (d) => rib(d, i))), { cap: [true, false] });
  b.loft('stumpc', cut, [ring(add(sc, mul(sa, 16.4)), mul(sx, 23), mul(sz, 23), 14, (d) => rib(d, 2)), ring(add(sc, mul(sa, 17)), mul(sx, 0.1), mul(sz, 0.1), 14)], {});
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, o = add(mul(sx, Math.cos(a)), mul(sz, Math.sin(a))), c = add(add(sc, mul(sa, -14)), mul(o, 17)), l = 0.7 + 0.6 * hash(sd, i, 8), g = (v: V3): V3 => [v[0], v[1], Math.max(1.6, v[2])]; limb(b, 'rt' + i, limbS, [c, g(add(c, add(mul(sa, -12 * l), mul(o, 10 * l)))), g(add(c, add(mul(sa, -17 * l), mul(o, 22 * l)))), g(add(c, add(mul(sa, -28 * l), mul(o, 27 * l))))], [8, 5.4, 3.4, 0.6], 6); }
  { const s0: V3 = q.flat ? [mul(seg([0, 0, 0], 0, 0, q.turn).way(ax), -30)[0], mul(seg([0, 0, 0], 0, 0, q.turn).way(ax), -30)[1], lerp(30, 24, q.flat)] : add(at(-0.02), [-8, 0, -16]), e0 = add(sc, add(mul(sa, 14), mul(sz, -10))), low = lerp(1, 0, q.up), pts: V3[] = [s0, ...[0.32, 0.55, 0.78].map((t, i): V3 => { const p = lerp3(s0, e0, t); return add(p, [0, 0, -low * [10, 16, 9][i] + q.up * 14 * Math.sin(t * Math.PI)]); }).map((p): V3 => [p[0], p[1], Math.max(5, p[2])]), e0]; b.loft('strip', raw, pts.map((p, i) => [-1, 0, 1].map((v) => add(p, [0, v * [8, 6, 4.6, 5, 8][i], v ? 0 : 1.6]))), { open: true, back: bark, dk: (_i, j) => (j ? -0.07 : 0.07) }); }
  for (let i = 0; i < 5; i++) blade(b, 'sh' + i, G.young, G.under, add(sc, [-4 + i * 3, -6 + i * 4, 24]), norm([-0.5 + i * 0.25, -0.6 + i * 0.3, 1]), [0.4, 0.3, 0.6], 16, 4.6, 0.5);
  bones.tip = mul(sc, k); bones.chest = mul(lerp3(base, face, 0.6), k);
  return whole(b, STILL, k);
}
/** THE HORNET is the walking herd's own, laid in here as it is: `clip` and picture of it. */
export function hornet(yaw: number, clip: 'fly' | 'wind' | 'sting' | 'stuck' = 'fly', f = 0): Thing {
  const p = HORNET.paint(clip, f, (90 - yaw) / 45, true);
  return { d: { px: { w: p.w, h: p.h, d: p.d }, z: new Float32Array(p.w * p.h).fill(NaN) } as unknown as Thing['d'], C: { w: p.w, h: p.h, ax: p.ox, ay: p.oy }, g: undefined as unknown as Thing['g'] };
}
export const man = (yaw: number, n: keyof typeof MEN, seed: number, more: Partial<Look> = {}): Thing => shown(logger(yaw, { ...MEN[n], seed, ...more }), yaw, MAN7);
