// WHAT THE KING PAINTED ANEW SENDS OUT, as solids of flat pieces under the same light (art/anew_solid.ts): THE KNIGHTS OF HIS DECREE, THE FACES OF HIS
// DEEDS out of the bed's hangings, HIS CROWN grown huge. Baked by tools/gking_anew_fx_bake.ts; laid by godot/scripts/act3/gk_anew_marks.gd.
import type { Px } from '../engine/px';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import { FIRE7, at3, clamp, crownSolid, mixn, sm, sq, turn } from './gking_anew';
import { royalSwan } from './king';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, cross, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const D = Math.PI / 180;
export type Pic = { px: Px; ax: number; ay: number };
const shot = (b: Solid7, view: PaintView, w: number, h: number, ax: number, ay: number, rim = true): Pic => { const dr = paint7(b, stage(view, ax, ay, { w, h }), [], w, h, null); if (rim) edge(dr.px, ENEMY_RIM); return { px: dr.px, ax, ay }; };

/** A KNIGHT OF HIS, `u` through his step (0 to 1): a great helm, a kite shield with the royal swan worn off it, a spear levelled; below the knee he is mist. */
export function knight(u: number, view: PaintView, fall = -1): Pic {
  const b = new Solid7();
  const iron = b.stuff({ ramp: ramp7('#12122a', '#20203e', '#343658', '#525678', '#7c809c', '#b0b4c2', '#eceef0'), gain: 1.6, lift: -0.02, gloss: 0.9, shine: 1, edge: true });
  const cloth = b.stuff({ ramp: ramp7('#0e0c24', '#181638', '#242250', '#36346c', '#4e4e88', '#7678a8', '#acaecc'), gain: 1.4, lift: -0.04 });
  const mist = b.stuff({ ramp: ramp7('#16142a', '#24213c', '#38334e', '#544d66', '#7a7286', '#a8a0ac', '#dcd4d6'), gain: 1.3, lift: 0.0, glows: true });
  const gold = b.stuff({ ramp: ramp7('#1a0e26', '#321c30', '#523036', '#7a4c38', '#a47444', '#d2aa6a', '#fff2cc'), gain: 1.5, lift: 0.0 });
  const wood = b.stuff({ ramp: ramp7('#180c1e', '#2e1826', '#4c2a30', '#70443c', '#986850', '#c89a74', '#f2d8ac'), gain: 1.5, lift: 0.08, bold: 1.8 });
  const slit = b.stuff({ ramp: FIRE7, takes: 0, glows: true, bold: 2, paint: (q, _v, t) => Math.round(q) - t });
  const shield = b.stuff({ ramp: ramp7('#0a0c2a', '#121848', '#1c2866', '#2e4086', '#4a62a8', '#86a0cc', '#dce6f0'), gain: 1.5, lift: 0.02, paint: (q, v, t) => (q < 0.07 || q > 0.94 || v < 0.1 || v > 0.9 ? [iron, clamp(t + 1, 1, 5)] : royalSwan((v - 0.5) / 0.36, (0.44 - q) / 0.34) && hash(Math.floor(q * 26), Math.floor(v * 20), 3) > 0.26 ? [mist, clamp(t + 1, 2, 6)] : hash(Math.floor(q * 15), Math.floor(v * 12), 4) > 0.88 ? [iron, clamp(t, 1, 5)] : 0) });
  const a = u * Math.PI * 2, bob = 1.2 * Math.cos(a * 2), F: V3 = [1, 0, 0], L: V3 = [0, 1, 0], Z: V3 = [0, 0, 1], hip: V3 = [0, 0, 32 + bob], chest: V3 = [4, 1.4 * Math.sin(a), 47 + bob], head: V3 = [8, 1.2 * Math.sin(a), 60 + bob];
  for (const S of [1, -1]) {
    const w = Math.sin(a + (S > 0 ? 0 : Math.PI)), lift = Math.max(0, Math.cos(a + (S > 0 ? 0 : Math.PI))), h: V3 = [0, 4 * S, 31 + bob], k: V3 = [5 + 7 * w + 3 * lift, 4.4 * S, 17 + 4 * lift], f: V3 = [10 * w - 2, 4.6 * S, 2 + 5 * lift];
    b.loft(`leg${S}`, iron, along([{ p: h, x: 5, y: 4.6 }, { p: k, x: 3.8, y: 3.6 }], F, 6), { cap: [true, true] });
    b.ball(`knee${S}`, gold, at3(k, F, 1.4), [2.6, 0, 0], [0, 3, 0], [0, 0, 3], 3, 6);
    // (the shin runs out in rags)
    for (let i = 0; i < 3; i++) b.loft(`rag${S}${i}`, mist, along([{ p: at3(k, L, (i - 1) * 1.8, Z, -1), x: 2.4, y: 2.0 }, { p: at3(lerp3(k, f, 0.55), F, -2 - i, L, (i - 1) * 2.2), x: 2.0, y: 1.6 }, { p: at3(f, F, -6 - 3 * i, L, (i - 1) * 3), x: 0.3, y: 0.3 }], L, 4, 45), { cap: [true, true] });
  }
  b.loft('coat', cloth, [ring(at3(hip, Z, -11), [10 + 1.5 * Math.sin(a * 2), 0, 0], [0, 9.6, 0], 9, (_d, j) => 1 + (j % 2 ? 0.12 : -0.08)), ring(hip, [6.6, 0, 0], [0, 7.8, 0], 9), ring(at3(chest, Z, -6), [6.8, 0, 0], [0, 8, 0], 9)], { cap: [true, true], dk: (_i, j) => (j % 2 ? 0.05 : -0.06) });
  b.loft('mail', iron, [ring(at3(chest, Z, -8), [6.8, 0, 0], [0, 7.8, 0], 8), ring(chest, [7.8, 0, 0], [0, 10, 0], 8), ring(at3(chest, Z, 6), [5.0, 0, 0], [0, 7, 0], 8)], { cap: [true, true] });
  // the great helm: a flat-topped bucket with a cross of brass, a slit, what looks out of it
  const O = (r: number, z: number, f = 0): V3[] => ring(at3(head, Z, z, F, f), [r * 1.08, 0, 0], [0, r, 0], 10, undefined, 18);
  b.loft('helm', iron, [O(5.4, -6.5), O(6.2, -1), O(6.0, 3.6), O(4.6, 6.4), O(0.5, 7)], { cap: [true, false] });
  for (const S of [1, -1]) b.quad(`slit${S}`, slit, at3(head, F, 6.6, L, S * 0.9, Z, 1.6), at3(head, F, 5.1, L, S * 4.6, Z, 1.9), at3(head, F, 5.1, L, S * 4.6, Z, 0.5), at3(head, F, 6.6, L, S * 0.9, Z, 0.3), 0, -1, [4, 0, 4, 0]);
  b.block('nasal', gold, at3(head, F, 6.8, Z, -0.8), [0.5, 0, 0], [0, 0.8, 0], [0, 0, 5]);
  // his cloak of mist, dragged
  for (let i = 0; i < 5; i++) { const p = at3(chest, F, -5.5, L, (i - 2) * 4, Z, 5), w = Math.sin(a + i * 1.8) * 2; b.loft(`cloak${i}`, mist, along([{ p, x: 1.6, y: 3.0 }, { p: at3(p, F, -8, Z, -16, L, w * 0.5), x: 1.6, y: 3.4 }, { p: at3(p, F, -20 - 4 * (i % 2), Z, -34, L, w), x: 0.3, y: 0.4 }], F, 4, 45), { cap: [true, true], dk: () => (i % 2 ? -0.08 : 0.04) }); }
  // the spear, levelled under his right arm; the shield before him
  const hr: V3 = [9, -10, 44 + bob], way = norm([1, 0.05, -0.04]);
  for (const [n, s, e, g] of [['R', at3(chest, L, -10, Z, 3), [1, -14, 40 + bob], hr], ['L', at3(chest, L, 10, Z, 3), [6, 13.5, 41 + bob], [12, 9, 43 + bob]]] as [string, V3, V3, V3][]) {
    b.ball(`sh${n}`, iron, at3(s, Z, 0.6), [4.4, 0, 0], [0, 4.6, 0], [0, 0, 4.2], 4, 7);
    b.loft(`arm${n}`, iron, along([{ p: s, x: 3.2, y: 3.2 }, { p: e, x: 2.8, y: 2.8 }, { p: g, x: 2.4, y: 2.4 }], Z, 6), { cap: [true, true] });
  }
  b.loft('spear', wood, along([{ p: at3(hr, way, -24), x: 0.9, y: 0.9 }, { p: at3(hr, way, 34), x: 0.9, y: 0.9 }], Z, 5), { cap: [true, true] });
  b.loft('point', iron, [0, 3, 12].map((h, i) => { const p = at3(hr, way, 33 + h), w = [0.9, 2.4, 0.1][i], q = cross(way, Z); return [at3(p, Z, w), at3(p, q, 0.7), at3(p, Z, -w), at3(p, q, -0.7)]; }), { cap: [true, true] });
  const c: V3 = [15, 8, 41 + bob], n = norm([1, 0.35, 0.06]), sd = sq(L, n), up = cross(n, sd);
  const rows = [0, 0.12, 0.35, 0.6, 0.82, 1].map((k) => { const w = [7.4, 9.0, 9.0, 7.2, 4.2, 0.3][Math.round(k * 5.2)] ?? 0.3; return [-1, -0.5, 0, 0.5, 1].map((q) => at3(at3(c, up, 13 - 30 * k), sd, q * w, n, 2.6 * (1 - q * q))); });
  b.loft('shield', shield, rows, { open: true, back: wood });
  if (fall >= 0) fallsIn(b, fall, slit);
  return shot(b, view, 172, 132, 84, 95, fall < 0.3);
}

/** NOBODY IN IT ANY MORE: the light in the slit out, the mist gone, and each piece of the armour falling by itself, `k` of the way (0 as it stood, 1 lying):
 * the legs fold first, the mail comes down on them, the helm last and rolls; the spear and the shield fall outward and lie flat. */
function fallsIn(b: Solid7, k: number, slit: number): void {
  const nm = (n: number): string => b.partNames()[n] ?? '';
  // [the parts, when it lets go and is down (of the whole), how high its middle lies, how far it goes on the floor, about what it turns, how much]
  const BODY: readonly [RegExp, number, number, number, V3, V3, number][] = [
    [/^(leg1|knee1)$/, 0, 0.5, 3.6, [3, 7, 0], [1, 0.25, 0], -78], [/^(leg-1|knee-1)$/, 0, 0.55, 3.6, [-3, -7, 0], [1, -0.4, 0], 82],
    [/^coat$/, 0.02, 0.6, 4.5, [-2, 0, 0], [0, 1, 0], 66], [/^mail$/, 0.05, 0.62, 8.5, [-3, 1, 0], [0.3, 1, 0], -34],
    [/^(shR|armR)$/, 0.08, 0.66, 4.5, [2, -9, 0], [1, 0.3, 0.2], 60], [/^(shL|armL)$/, 0.1, 0.7, 4.8, [5, 8, 0], [1, -0.4, 0], -64],
    [/^shield$/, 0.05, 0.6, 2.4, [9, 6, 0], [0, 1, 0], 82], [/^(spear|point)$/, 0.04, 0.7, 1.6, [2, -8, 0], [0, 1, 0], -3],
    [/^(helm|slit1|slit-1|nasal)$/, 0.16, 0.86, 6.4, [9, -4, 0], [0.5, 1, 0], 118]];
  if (k > 0.03) for (let i = b.tris.length - 1; i >= 0; i--) if (/^(rag|cloak)/.test(nm(b.tris[i].g))) b.tris.splice(i, 1);
  const dead = b.stuff({ ramp: ramp7('#05040c', '#07060f', '#090812', '#0b0a16', '#0d0c1a', '#100e1e', '#121022') });
  for (const t of b.tris) if (t.m === slit) (t as { m: number }).m = dead;
  if (k <= 0) return;
  for (const [of, t0, t1, high, off, ax0, deg] of BODY) {
    const mine = b.tris.filter((t) => of.test(nm(t.g)));
    if (!mine.length) continue;
    const m: [number, number, number] = [0, 0, 0];
    for (const t of mine) for (const p of t.p) for (let j = 0; j < 3; j++) m[j] += p[j] / (mine.length * 3);
    const u = clamp((k - t0) / (t1 - t0), 0, 1), drop = u * u, ax = norm(ax0), a = deg * D * (0.35 * u + 0.65 * drop), c = Math.cos(a), s = Math.sin(a);
    const turn = (q: V3): V3 => { const w = cross(ax, q), d = (q[0] * ax[0] + q[1] * ax[1] + q[2] * ax[2]) * (1 - c); return [q[0] * c + w[0] * s + ax[0] * d, q[1] * c + w[1] * s + ax[1] * d, q[2] * c + w[2] * s + ax[2] * d]; };
    const z = m[2] + (high - m[2]) * drop;
    const T = mine.map((t) => t.p.map((p) => { const q = turn([p[0] - m[0], p[1] - m[1], p[2] - m[2]]); return [m[0] + off[0] * u + q[0], m[1] + off[1] * u + q[1], z + q[2]] as V3; }));
    // (none of it through the floor)
    const under = Math.min(0, ...T.flat().map((p) => p[2] - 0.3));
    mine.forEach((t, i) => { const w = t as { p: readonly V3[]; n: V3 }; w.p = T[i].map((p) => [p[0], p[1], p[2] - under] as V3); w.n = turn(t.n); });
  }
}

/** A FACE OF HIS DEEDS, out of the stuff of the hangings: pressed through the cloth from behind, the cloth torn off round it and streaming. `kind`: 0 grim, 1
 * weeping, 2 shouting, 3 gentle; `s`: turned to the right of the picture (1) or the left (-1); `f`: its fluttering. */
export function face(kind: number, s: number, f: number): Pic {
  const b = new Solid7();
  const vel = b.stuff({ ramp: ramp7('#0e0a26', '#1c1440', '#30245e', '#4a3a80', '#6e5ea6', '#a496cc', '#e6def2'), gain: 1.8, lift: -0.04, edge: true });
  const gold = b.stuff({ ramp: ramp7('#1a0e26', '#321c30', '#523036', '#7a4c38', '#a47444', '#d2aa6a', '#fff2cc'), gain: 1.5, lift: 0.06, bold: 1.4 });
  const dark = b.stuff({ ramp: ramp7('#07050f', '#07050f', '#0c0818', '#120c20', '#1a122a', '#241a36', '#302444') });
  const NU = 18, NV = 15, g = (x: number, y: number, cx: number, cy: number, rx: number, ry: number): number => Math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));
  const mouth = [0.05, 0.22, 0.42, 0.0][kind], brow = [-0.1, 0.12, 0.05, 0.03][kind], droop = [0.02, -0.12, 0.0, 0.06][kind];
  // (x -1 to 1 across, y -1 the chin to 1 the brow)
  const relief = (x: number, y: number): number => {
    const ax = Math.abs(x);
    let z = 11 * Math.sqrt(Math.max(0, 1 - (x / 1.06) ** 2 * 0.8 - (y / 1.1) ** 2 * 0.5));
    z += 5.6 * g(x, y, 0, -0.02, 0.13, 0.3) + 2.6 * g(x, y, 0, -0.2, 0.2, 0.1);
    z += 2.6 * g(ax, y, 0.38, 0.4 + brow * (0.4 - ax) * 2.4, 0.3, 0.1) + 1.8 * g(ax, y, 0.52, -0.08, 0.2, 0.16);
    z -= 5.4 * g(ax, y, 0.36, 0.2 + droop * 0.3, 0.17, 0.12) + 1.6 * g(ax, y, 0.5, -0.42, 0.18, 0.2);
    z += 1.6 * g(x, y, 0, -0.42, 0.28, 0.06) - (3 + 9 * mouth) * g(x, y, 0, -0.56 - mouth * 0.12, 0.2 + mouth * 0.12, 0.06 + mouth * 0.34) + 1.8 * g(x, y, 0, -0.8 - mouth * 0.2, 0.26, 0.1);
    return z;
  };
  const yaw = s * 38 * D, F: V3 = norm([Math.cos(yaw), Math.sin(yaw) * 1, -0.05]), Lf = sq([0, 1, 0], F), U = cross(F, Lf), ph = (f / 3) * Math.PI * 2;
  const P = (i: number, j: number): V3 => {
    const y = 1 - (i / NU) * 2.1, x = (j / NV) * 2 - 1, out = Math.max(0, Math.hypot(x * 0.98, y * 0.86) - 0.86);
    // (past the face's edge the cloth falls back, and flies)
    const w = out * 13 * Math.sin(ph + x * 5 + y * 4), z = relief(x, y) - out * 46;
    return at3(at3([0, 0, 0], F, z), Lf, x * (15 + out * 6) + w * 0.5, U, y * 19 + out * 10 + w * 0.6);
  };
  const rows = Array.from({ length: NU + 1 }, (_, i) => Array.from({ length: NV + 1 }, (_q, j) => P(i, j)));
  b.loft('face', vel, rows, { open: true, dk: (i, j) => (hash(j, 1, 6) - 0.5) * 0.07 + (i < 0 ? 0.1 : 0) });
  for (const S of [1, -1]) {
    const y = 0.2 + droop * 0.3, c = at3(at3([0, 0, 0], F, relief(0.36, y) + 0.7), Lf, S * 0.36 * 15, U, y * 19), h = [1.3, 1.5, 2.6, 0.9][kind], t = S * (kind === 1 ? 0.35 : kind === 0 ? -0.35 : 0);
    b.quad(`eye${S}`, dark, at3(c, Lf, -3.2, U, h * 0.3 + 3.2 * t), at3(c, U, h), at3(c, Lf, 3.2, U, h * 0.3 - 3.2 * t), at3(c, U, -h));
  }
  if (mouth > 0.03) { const c = at3([0, 0, 0], F, relief(0, -0.56 - mouth * 0.12) + 1.2, U, (-0.56 - mouth * 0.14) * 19), w = 2.4 + 5 * mouth, h = 1 + 9 * mouth; b.loft('mouth', dark, [ring(c, mul(Lf, w), mul(U, h), 8), ring(c, mul(Lf, 0.1), mul(U, 0.1), 8)]); }
  // (its torn ends flying behind it, one with the hangings' gold fringe)
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.3, from = at3(at3([0, 0, 0], F, -4), Lf, Math.cos(a) * 13, U, Math.sin(a) * 16), L = 26 + 20 * hash(i, kind, 7), w = Math.sin(ph + i * 1.9) * 5;
    b.loft(`strip${i}`, i % 3 ? vel : gold, along([{ p: from, x: 1.0, y: 5 }, { p: at3(from, F, -L * 0.45, U, w * 0.4, Lf, w * 0.4), x: 0.9, y: 3.8 }, { p: at3(from, F, -L, U, w + 4, Lf, w), x: 0.3, y: 0.5 }], U, 4, 45), { cap: [true, true], dk: (_i, j) => (j % 2 ? -0.08 : 0.04) });
  }
  return shot(b, 'toward', 150, 120, 75, 60);
}

/** HIS CROWN, `k` times as big, turned `spin` and tipped `tip` degrees toward `to`; its ring's lower rim on the point it stands on. */
export function crown(k: number, spin: number, tip = 0, to = 0, open = 0): Pic {
  const b = new Solid7();
  const worn = ramp7('#1a0e26', '#381e30', '#5e3634', '#8c5834', '#ba8440', '#e8be72', '#fff6d6');
  const gold = b.stuff({ ramp: worn, gain: 1.7, lift: 0.02, gloss: 0.9, shine: 1, edge: true, paint: (u, v, t) => { const h = hash(Math.floor(u * 11), Math.floor(v * 15), 8); return h > 0.9 ? (t >= 3 ? 2 : 1) : h < 0.1 ? -1 : 0; } });
  const gem = b.stuff({ ramp: ramp7('#0a0a34', '#14187a', '#2432b4', '#4460e4', '#86a4fa', '#ccdcff', '#ffffff'), gain: 1.6, lift: 0.1, gloss: 0.8, shine: 2 });
  const dark = b.stuff({ ramp: ramp7('#0e0818', '#180e24', '#28182e', '#402638', '#5c3a40', '#805648', '#a87c5c'), gain: 1.4, lift: -0.06 });
  const t: V3 = [Math.cos(to * D), Math.sin(to * D), 0], ax = cross([0, 0, 1], t), up = turn([0, 0, 1], ax, tip), fwd = turn(turn([1, 0, 0], [0, 0, 1], spin), ax, tip);
  crownSolid(b, { gold, gem, dark }, [0, 0, 1.6 * k + 6.6 * k * Math.sin(tip * D)], up, fwd, k);
  // (SPRUNG OPEN, `open` 0 to 1: cracked in two down the middle, each half thrown over outward on its foot, till it lies with its points away from whom it fell on)
  if (open > 0) for (const t of b.tris as unknown as { p: V3[]; n: V3 }[]) {
    const S = t.p[0][1] + t.p[1][1] + t.p[2][1] > 0 ? 1 : -1, a = S * open * 78 * D, foot = 7.4 * k, c = Math.cos(a), s = Math.sin(a);
    const go = (p: V3): V3 => { const y = p[1] - S * foot, z = p[2]; return [p[0] * (1 + 0.1 * open), S * (foot + 2.2 * k * open) + y * c + z * s, Math.max(0.5, z * c - y * s)]; };
    t.p = t.p.map(go); t.n = [t.n[0], t.n[1] * c + t.n[2] * s, t.n[2] * c - t.n[1] * s];
  }
  return shot(b, 'toward', open > 0 ? 320 : 150, 200, open > 0 ? 160 : 75, 145);
}
void mixn; void sm; void add; void norm; void sub;
