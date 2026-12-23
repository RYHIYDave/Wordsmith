// WHAT THE PRINCE PAINTED ANEW SENDS OUT (art/prince_anew.ts), at the times and places of today's (art/prince_fx.ts; act3/marks17.gd): THE RING OF
// PARTNERS, gowns and coats of fog, their gilt masks all toward you; A MASK thrown, turning over, light and dark, and in pieces; MIDNIGHT'S DUST: torn
// heaps of the floor's dust, dark crimson, the clock's gold on their crests, laid along each ring by the game (godot/scripts/prince_anew_fx.gd).
import { Px } from '../engine/px';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { FOG7, GOLD7, at3, layFog, maskSolid, spinAbout } from './prince_anew';
import type { Stuffs } from './prince_anew';
import { clamp, smooth } from './prince_anew_moves';
import type { Puff } from './prince_anew_moves';
import { DANCE_FX, danceRing } from './prince_fx';
import { stage } from './skin';
import { cross, lerp3, mul, norm } from './skeleton';
import type { V3 } from './skeleton';

const TAU = Math.PI * 2;
/** Two tones darker than the grey that runs out of him: only their masks are bright. */
const PALEFOG = ramp7('#100c22', '#1b1634', '#2a2446', '#3e385a', '#565072', '#746e90', '#928cae'), DARKFOG = ramp7('#0c091c', '#15112b', '#211b3b', '#322c4e', '#474064', '#625c80', '#7e789a');
const stuffs = (b: Solid7): Stuffs & { fog: number; dim: number } => {
  const gold = b.stuff({ ramp: GOLD7, gain: 1.4, lift: 0.16, gloss: 0.95, shine: 1, whole: 3, least: 2 }), black = b.stuff({ ramp: ramp7(...Array(7).fill('#0a0512')) }), dull = b.stuff({ ramp: ramp7(...Array(7).fill('#c45488')) }), inside = b.stuff({ ramp: GOLD7, gain: 0.6, lift: -0.22 });
  return { gold, black, dull, inside, fog: b.stuff({ ramp: PALEFOG, gain: 1.35, lift: 0.05, edge: true, soft: 0.5 }), dim: b.stuff({ ramp: DARKFOG, gain: 1.35, lift: 0.05, edge: true, soft: 0.5 }) };
};

export const RING_CANVAS = { w: 540, h: 420, ax: 270, ay: 262 };
/** One of the ring: at `at`, its mask toward `to`; `up` risen (0 to 1), `spin` its own turning, `reach` its arms flung in at you (0 to 1). */
function partner(b: Solid7, m: ReturnType<typeof stuffs>, i: number, at: V3, to: V3, up: number, spin: number, arms: number, reach: number, t: number): void {
  const f0 = norm([to[0], to[1], 0]), her = i % 2 === 0, turn = Math.sin(spin) * 42, f = spinAbout(f0, [0, 0, 1], turn), l: V3 = [-f[1], f[0], 0], l0: V3 = [-f0[1], f0[0], 0], z: V3 = [0, 0, 1], sink = (1 - up) * 84, fog = her ? m.fog : m.dim, N = `p${i}`;
  const lean = 9 * reach;
  const P = (x: number, y: number, h: number): V3 => at3(at3(at, f, x + (lean * h) / 70), l, y, z, h - sink);
  const R = (h: number, r: number, k = 1, fold = 0, tw = 0): V3[] => ring(P(0, 0, h), mul(f, r), mul(l, r * k), 14, (_d, j) => 1 + fold * (j % 2 ? 1 : -1) + 0.08 * Math.sin(j * 1.35 + spin * 2 + i), tw);
  if (her) b.loft(`${N}gown`, fog, [R(60, 3.6, 1.5), R(52, 4.8, 1.25), R(45, 3.6), R(38, 8), R(24, 15, 1, 0.06, spin * 9), R(8, 21, 1, 0.1, spin * 16), R(1.5, 22 + 2 * Math.sin(spin), 1, 0.24, spin * 20)], { back: m.dim, cap: [true, false], dk: (_q, j) => (j % 2 ? 0.05 : -0.08) });
  else {
    b.loft(`${N}coat`, fog, [R(64, 4.2, 1.9), R(58, 5.4, 1.75), R(48, 4.6, 1.15), R(40, 5.6, 1.1), R(28, 10.5, 1, 0.08, spin * 8), R(17, 15, 1, 0.16, spin * 14)], { back: m.dim, cap: [true, false], dk: (_q, j) => (j % 2 ? 0.05 : -0.08) });
    for (const s of [1, -1]) { const st = Math.sin(spin * 2 + (s > 0 ? 0 : Math.PI)); b.loft(`${N}leg${s}`, fog, along([{ p: P(0, s * 3, 38), x: 3.2, y: 3 }, { p: P(st * 4 + 2, s * 3.6, 20), x: 2.6, y: 2.4 }, { p: P(st * 7, s * 4, 3), x: 1.7, y: 1.7 }, { p: P(st * 7 + 6, s * 4.4, 0.8), x: 0.9, y: 1.2 }], f, 6), { cap: [true, true] }); }
  }
  // (its head: hair of fog, the mask turned on you whatever its body does)
  const hd = at3(P(1, 0, 73), z, 0), mf = norm([f0[0], f0[1], -0.05]), mu = cross(mf, l0);
  b.ball(`${N}head`, fog, at3(hd, f0, -1.5), mul(f0, 5.6), mul(l0, 5.2), [0, 0, 6.4], 5, 8, -0.06);
  if (her) { b.ball(`${N}knot`, fog, at3(hd, f0, -5, z, 6), mul(f0, 3.8), mul(l0, 3.8), [0, 0, 3.6], 4, 7); } else b.loft(`${N}tail`, fog, along([{ p: at3(hd, f0, -6, z, 1), x: 2.4, y: 2.2 }, { p: at3(hd, f0, -9, z, -8), x: 1.8, y: 1.8 }, { p: at3(hd, f0, -8, z, -15), x: 0.5, y: 0.6 }], l0, 5), { cap: [true, true] });
  if (up > 0.35) maskSolid(b, `${N}mask`, m, at3(hd, f0, 1.2), mf, l0, mu, 1.12, 0, t > 1.3 ? 1 : 0, 10, 10);
  // (its arms: held round nobody; lifted; flung in, the hands spread)
  for (const s of [1, -1]) {
    const sh = P(0, s * 7.5, her ? 59 : 62), hold: V3 = P(15, s * 9, s > 0 ? 62 : 55), lift: V3 = at3(at3(at, f0, 13), l0, s * 17, z, 84 - sink), into: V3 = at3(at3(at, f0, 38), l0, s * 7, z, 58 - sink);
    const ha = lerp3(lerp3(hold, lift, arms), into, reach), el = at3(lerp3(sh, ha, 0.5), l, s * 5 * (1 - reach), z, -3), d = norm([ha[0] - el[0], ha[1] - el[1], ha[2] - el[2]]);
    b.loft(`${N}arm${s}`, fog, along([{ p: sh, x: her ? 2.6 : 3.6, y: her ? 2.6 : 3.4 }, { p: el, x: her ? 2 : 2.9, y: her ? 2 : 2.8 }, { p: ha, x: 1.5, y: 1.5 }], z, 6), { cap: [true, true] });
    const ac = norm(cross(d, z), l0);
    for (let q = 0; q < 3; q++) b.loft(`${N}fin${s}${q}`, fog, along([{ p: ha, x: 0.9, y: 0.9 }, { p: at3(at3(ha, d, 5.5), ac, (q - 1) * 2.6 * (0.5 + arms * 0.7), z, 1), x: 0.4, y: 0.4 }], z, 4, 45), { cap: [true, true] });
  }
}
/** The ring, `t` seconds from his blow. */
export function ringAt(t: number): Px {
  const F = DANCE_FX, { w: W, h: H, ax, ay } = RING_CANVAS, st = stage('front', ax, ay, RING_CANVAS), q = danceRing(t), puffs: Puff[] = [], fade = clamp((t - F.hit) / (F.long - F.hit)), n = F.n;
  const place = (i: number, r = q.r, tn = q.turn): V3 => [r * Math.cos((i / n) * TAU + tn), r * Math.sin((i / n) * TAU + tn), 0];
  let out = new Px(W, H), z: Float32Array = new Float32Array(W * H).fill(-Infinity);
  if (fade < 0.3) {
    const b = new Solid7(), m = stuffs(b), arms = smooth(F.hold[0] - 0.08, F.hold[0] + 0.08, t);
    for (let i = 0; i < n; i++) { const p = place(i); partner(b, m, i, p, mul(p, -1), q.up, t * 5.2 + i * 0.8, arms, q.snapK, t); }
    // (what is under the floor is not there)
    const above = b.tris.filter((k) => k.p[0][2] + k.p[1][2] + k.p[2][2] > 0.6);
    b.tris.length = 0; b.tris.push(...above);
    const d = paint7(b, st, [], W, H, null);
    z = d.z; out = d.px;
    // (fog: rags out of them where they rise; their hems dissolve, all the while; and as the ring has shut they are in rags at once, those between the
    // eye and the hero first, their masks last)
    const foot = Array.from({ length: n }, (_, i) => { const p = place(i); return { y: st.at(p)[1], fore: p[0] + p[1] > 0 }; });
    for (let k = 0; k < W * H; k++) {
      if (d.piece[k] < 0) { if (!out.d[k * 4 + 3]) continue; }
      const x = (k % W) - ax, y = ((k / W) | 0) - ay, nm = d.piece[k] >= 0 ? d.names[d.piece[k]] : '', who = nm ? foot[+nm[1]] : null, mask = nm.endsWith('mask') || nm.endsWith('maskrim');
      const hem = who && !mask ? 0.95 * clamp(1 - (who.y + 8 - ((k / W) | 0)) / 34) ** 0.8 : 0;
      const thin = Math.max(fade > 0 ? fade * (mask ? 4 : who?.fore ? 14 : 7) + 0.2 : 0, (1 - q.up) * 0.75 * (mask ? 0.5 : 1), hem);
      const g = hash(x >> 1, (y >> 1) + Math.floor(t * 15) * 3, 31) * 0.45 + hash(x >> 2, y >> 3, 32) * 0.55;
      if (thin > 0.02 && g < thin) { out.d[k * 4 + 3] = 0; d.z[k] = -Infinity; }
    }
    // (an ink line left round what is gone: none)
    for (let k = W; k < W * H; k++) if (d.piece[k] < 0 && out.d[k * 4 + 3] && !((d.piece[k - 1] >= 0 && out.d[k * 4 - 1]) || (d.piece[k - W] >= 0 && out.d[(k - W) * 4 + 3]))) out.d[k * 4 + 3] = 0;
    // (the enemy's edge round them, but not round the rags of their hems)
    if (fade < 0.12) {
      const was = new Uint8Array(W * H);
      for (let k = 0; k < W * H; k++) was[k] = out.d[k * 4 + 3] ? 1 : 0;
      edge(out, ENEMY_RIM);
      for (let k = 0; k < W * H; k++) {
        if (was[k] || !out.d[k * 4 + 3]) continue;
        const x = k % W, y = (k / W) | 0;
        for (let i = 0; i < n; i++) { const p = st.at(place(i)); if (Math.abs(x - p[0]) < 34 && y > p[1] - 24 * q.up && y < p[1] + 24) out.d[k * 4 + 3] = 0; }
      }
    }
  }
  // THE FOG: it boils where each will stand; and as the ring snaps, all that is left of them
  for (let i = 0; i < n; i++) {
    const p = place(i);
    if (t < 0.55) for (let j = 0; j < 9; j++) { const a = hash(i, j, 41) * TAU, age = clamp(t / 0.62 - 0.35 * hash(i, j, 42)), c: V3 = [p[0] + Math.cos(a) * (6 + 16 * age), p[1] + Math.sin(a) * (6 + 16 * age), 3 + 34 * age * hash(i, j, 43)]; if (age > 0.02) puffs.push({ p: c, q: at3(c, [0, 0, 1], -4), r: 4 + 7 * age, age, k: i * 13 + j }); }
  }
  layFog(out, st, z, puffs);
  // IT SNAPS SHUT: torn rags of them, flying in at the hero and up round him, thinner and shorter, gone within the half second
  const s0 = (t - F.snap[0]) / 0.5;
  if (s0 > 0 && s0 < 1) {
    const b = new Solid7(), m = stuffs(b), pale = b.stuff({ ramp: FOG7, gain: 1.2, lift: 0.06, edge: true, bold: 1.6 }), mid = b.stuff({ ramp: FOG7, gain: 1.2, lift: -0.06, bold: 1.6 });
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * TAU + 0.5 * hash(i, 1, 71), late = 0.3 * hash(i, 2, 71), k = clamp((s0 - late) / (1 - late));
      if (k <= 0 || k >= 1) continue;
      const fore = Math.cos(a) + Math.sin(a) > 0.2, far = 26 + 70 * hash(i, 3, 71), high = fore ? 2 + 10 * hash(i, 4, 71) : 8 + 58 * hash(i, 4, 71), long = (22 + 30 * hash(i, 5, 71)) * (1 - k) ** 0.7, wide = (3.2 + 4.6 * hash(i, 6, 71)) * (1 - 0.65 * k) * (fore ? 0.6 : 1);
      // (it streams in head first, curling round him as it comes)
      const at = (q: number): V3 => { const rr = Math.max(3, far * (1 - k) ** 1.6 + q * long), an = a + 1.5 * k * (1 - q * 0.4); return [Math.cos(an) * rr, Math.sin(an) * rr, high + 16 * k * (1 - q) + 5 * Math.sin(q * 4 + i)]; };
      const rows: V3[][] = [0, 0.25, 0.5, 0.75, 1].map((q, j) => { const c = at(q), w = wide * [0.35, 1, 0.8, 0.9, 0.2][j] * (0.7 + 0.6 * hash(i, 10 + j, 71)), e0 = at(Math.max(0, q - 0.1)), e1 = at(Math.min(1, q + 0.1)), side: V3 = norm(cross([e1[0] - e0[0], e1[1] - e0[1], e1[2] - e0[2]], st.eye)); return [at3(c, side, w), at3(c, side, -w)]; });
      b.loft(`rag${i}`, i % 3 ? mid : pale, rows, { open: true, back: mid });
    }
    const d = paint7(b, st, [], W, H, null);
    for (let k = 0; k < W * H; k++) if (d.piece[k] >= 0 && d.z[k] > z[k] && hash((k % W) >> 1, ((k / W) | 0) >> 1, 72) > 0.12 + 0.5 * s0) for (let c = 0; c < 4; c++) out.d[k * 4 + c] = d.px.d[k * 4 + c];
  }
  return out;
}
export const RING_N = Math.ceil((DANCE_FX.snap[0] + 0.5) * 15);

export const MASK_CANVAS = { w: 56, h: 56, ax: 28, ay: 28 }, MASK_N = 16, BURST_N = 7;
/** A mask in the air: it turns over as it flies, its face, its edge, its hollow back. */
export function flungAt(i: number): Px {
  const st = stage('front', MASK_CANVAS.ax, MASK_CANVAS.ay, MASK_CANVAS), b = new Solid7(), m = stuffs(b), a = (i / MASK_N) * 360;
  let f = norm([0.78, 0.52, 0.42]), l = norm(cross([0, 0, 1], f)), u = cross(f, l);
  const ax = norm(at3(mul(u, 1), l, 0.35));
  f = spinAbout(f, ax, a); l = spinAbout(l, ax, a); u = spinAbout(u, ax, a);
  maskSolid(b, 'mask', m, mul(f, -3), f, l, u, 1.5, 0, 1);
  // (its ribbon, late for everything)
  for (const s of [1, -1]) b.loft(`rib${s}`, m.dull, along([0, 1, 2, 3].map((k) => ({ p: at3(at3(mul(l, s * 8), u, 2 - k * 0.6), spinAbout(l, ax, -28 * k), s * k * 3.4), x: 0.7, y: 0.7 })), u, 4), {});
  const px = paint7(b, st, [], MASK_CANVAS.w, MASK_CANVAS.h, null).px;
  edge(px, ENEMY_RIM);
  return px;
}
/** ... and in pieces at the end of its way: gold shards, each with a light side and a dark, and a breath of grey. */
export function burstAt(i: number): Px {
  const W = 110, H = 100, st = stage('front', 55, 62, { w: W, h: H }), b = new Solid7(), m = stuffs(b), k = (i + 0.6) / BURST_N, puffs: Puff[] = [];
  for (let j = 0; j < 13; j++) {
    const a = (j / 13) * TAU + hash(j, 1, 51), sp = 16 + 30 * hash(j, 2, 51), e = 1 - (1 - k) ** 2, c: V3 = [Math.cos(a) * sp * e + 10 * e, Math.sin(a) * sp * e, 4 + (26 * hash(j, 3, 51) + 6) * e - 34 * k * k], r = (2.2 + 3.4 * hash(j, 4, 51)) * (1 - 0.45 * k), ax = norm([hash(j, 5, 51) - 0.5, hash(j, 6, 51) - 0.5, 0.6]);
    if (k > 0.75 && hash(j, 7, 51) < 0.5) continue;
    const x = spinAbout([1, 0, 0], ax, 500 * k + j * 40), y = spinAbout([0, 1, 0], ax, 500 * k + j * 40);
    b.tri(`s${j}`, m.gold, at3(c, x, r), at3(c, x, -r * 0.7, y, r * 0.8), at3(c, x, -r * 0.4, y, -r), 0, m.inside);
  }
  for (let j = 0; j < 9; j++) { const a = hash(j, 8, 52) * TAU, c: V3 = [Math.cos(a) * 17 * k ** 0.6, Math.sin(a) * 17 * k ** 0.6, 2 + 16 * k * hash(j, 9, 52)]; puffs.push({ p: c, q: at3(c, [Math.cos(a), Math.sin(a), 0.4], -4), r: 4 + 5 * k ** 0.5, age: k, k: j }); }
  const d = paint7(b, st, [], W, H, null);
  layFog(d.px, st, d.z, puffs);
  return d.px;
}

export const DUST = ramp7('#160a18', '#2c1022', '#4a1a2a', '#6e2c32', '#9a5240', '#cf9254', '#f6d692');
export const DUST_CANVAS = { w: 46, h: 34 }, DUST_KINDS = 5, DUST_N = 5;
/** A heap of Midnight's dust: torn, leaning the way it goes, its crest in the clock's gold; `i` how it rises and falls (0 to DUST_N - 1). */
export function dustAt(kind: number, i: number): Px {
  const { w: W, h: H } = DUST_CANVAS, px = new Px(W, H), grow = [0.55, 0.85, 1, 1.05, 1.1][i], torn = [0.02, 0.06, 0.16, 0.36, 0.6][i], rise = [0, 1, 3, 5, 7][i];
  // (rolled heaps, great and small, side by side and over each other; low; they go to rags from the floor up)
  const rolls = Array.from({ length: 9 }, (_, j) => { const u = (j + 0.5) / 9, m = 1 - Math.abs(u - 0.5) * 1.5, r = (3.2 + 5.2 * hash(j, kind, 61)) * (0.55 + 0.6 * m) * grow; return { x: 3 + u * (W - 6) + 3 * (hash(j, kind, 62) - 0.5), y: H - 3 - r * 0.62 - (hash(j, kind, 63) * 7 * m + rise * hash(j, kind, 64)), r }; });
  for (let y = 0; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    let lit = -9;
    for (const q of rolls) { const dx = (x + 0.5 - q.x) / q.r, dy = (y + 0.5 - q.y) / (q.r * 0.8), d = dx * dx + dy * dy; if (d < 1) lit = Math.max(lit, 2.5 - 2.5 * dy - 1.2 * dx + 0.5 * d); }
    if (lit < -5) continue;
    if (hash(x >> 1, y >> 1, kind * 11 + i) * 0.55 + hash(x >> 2, y >> 2, kind * 11 + 5) * 0.45 < torn * (0.6 + 0.6 * (y / H))) continue;
    const c = DUST[Math.max(0, Math.min(6, Math.floor(lit + 0.9 * (hash(x >> 1, y >> 1, kind + 3) - 0.5) - i * 0.25)))], j = (y * W + x) * 4;
    px.d[j] = c[0]; px.d[j + 1] = c[1]; px.d[j + 2] = c[2]; px.d[j + 3] = 255;
  }
  return px;
}
/** A puff of the grey by itself: more of it runs out of him as his life goes (godot/scripts/prince_anew.gd). */
export const WISP_N = 6;
export function wispAt(i: number): Px {
  const W = 28, H = 28, st = stage('front', 14, 16, { w: W, h: H }), px = new Px(W, H), k = i / WISP_N, z = new Float32Array(W * H).fill(-Infinity);
  layFog(px, st, z, [0, 1, 2].map((j) => ({ p: [2 * Math.cos(j * 2.1), 2 * Math.sin(j * 2.1), 4 * k + j] as V3, q: [2 * Math.cos(j * 2.1) - 1, 2 * Math.sin(j * 2.1), 4 * k + j - 4] as V3, r: 3 + 3.6 * k, age: 0.1 + 0.85 * k, k: j * 5 })));
  return px;
}
