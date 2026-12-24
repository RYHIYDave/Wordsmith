// THE WARPED WORDSMITH'S BOAR, PAINTED ANEW (art/wsboss_anew.ts): as big as a cart horse, its hump higher than the hero. “a big wooly boar”: long matted wool down its
// flanks, and along its high back a mane of iron bristles; its armour the owner's yes (“Maybe some armor, pink energy pulsing out of its eyes and runes”; “Spiked hoof
// plates”): lapped shoulder plates, a plate over its rump, a face plate with a horn. Small mad eyes, deep; tusks bound with iron, the right one broken and filed sharp.
import type { Solid7 } from './anew_solid';
import { along, ramp7, ring } from './anew_solid';
import { runeOn, RUNES_OUT } from './endless_boss';
import { hash } from './kit';
import { add, cross, dot, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { DEAD7, HOT7, at3, mixr, sq } from './wsboss_anew';
import { BROAD, BS, TRUNK, boarDir, boarHead, boarPt, clamp } from './wsboss_anew_moves';
import type { BoarN } from './wsboss_anew_moves';

const D = Math.PI / 180;
export const WOOL7 = ramp7('#030307', '#07060e', '#0c0a17', '#151325', '#25263e', '#50608a', '#b4cae6');
export const HIDE7 = ramp7('#030307', '#06060d', '#0b0a15', '#131220', '#1f2034', '#3e4a6c', '#90a8c8');
const BRISTLE7 = ramp7('#030307', '#07070f', '#0d0d1a', '#17182a', '#2c3450', '#6480aa', '#cce0f4');
/** (its eyes: two coals) */
const EMBER7 = ramp7('#4a0c0c', '#8a1a0c', '#d8380e', '#ff6a1c', '#ff9a34', '#ffcc70', '#fff2c0');
const TUSK7 = ramp7('#2c2450', '#564666', '#8a7478', '#bca488', '#e2cea2', '#f8ecca', '#ffffff');
const ASH7 = ramp7('#262436', '#3a3848', '#54525e', '#706e76', '#8e8c90', '#aeacac', '#cecccA'.toLowerCase());

export interface BoarStuffs { fist?: V3; iron: number; leather: number; pale: number; dead: number }
/** Where its skin is: `x` along it, `deg` round it from its ridge (+ to its left), `o` off it. */
function skinAt(B: BoarN, x: number, deg: number, o = 0): V3 {
  let i = 0;
  while (i < TRUNK.length - 2 && x < TRUNK[i + 1][0]) i++;
  const a = TRUNK[i], c = TRUNK[i + 1], k = clamp((x - a[0]) / (c[0] - a[0])), z = a[1] + (c[1] - a[1]) * k, h = a[2] + (c[2] - a[2]) * k, w = a[3] + (c[3] - a[3]) * k, br = 1 + 0.035 * (1 - B.P.breath), s = Math.sin(deg * D), co = Math.cos(deg * D), nar = co > 0 ? 1 - 0.34 * co ** 3 : 1;
  return boarPt(B, [x, s * (w * br * nar + o), z + co * (h + o)]);
}
export function boarSolid(b: Solid7, B: BoarN, m: BoarStuffs, t: number, pulse: number, eyes?: readonly [number, number], blow = 1): void {
  const P = B.P, ash = Math.round((P.ash ?? 0) * 6) / 6, gr = (r: readonly (readonly [number, number, number])[]): readonly (readonly [number, number, number])[] => mixr(r, ASH7, ash), ph = P.sway * Math.PI * 2;
  const up = boarDir(B, [0, 0, 1]), sideV = boarDir(B, [0, 1, 0]), fw = boarDir(B, [1, 0, 0]);
  const hideP = (u: number, v: number): number => { const r = hash(Math.floor(v * 40), Math.floor(u * 14 + 3 * hash(Math.floor(v * 40), 2, 41)), 42); return r < 0.2 ? -1 : r > 0.9 ? 1 : 0; };
  const hide = b.stuff({ ramp: gr(HIDE7), least: 1, gain: 1.4, lift: -0.1, edge: true, takes: 0.2, paint: hideP }), hide2 = b.stuff({ ramp: gr(HIDE7), gain: 1.4, lift: -0.08, edge: true, whole: 3, takes: 0.25 });
  const wool = b.stuff({ ramp: gr(WOOL7), gain: 1.5, lift: -0.06, edge: true, gloss: 0.94, shine: 1, takes: 0.25 }), woolIn = b.stuff({ ramp: gr(WOOL7), gain: 1.0, lift: 0.0, least: 1 }), bristle = b.stuff({ ramp: gr(BRISTLE7), gain: 1.6, lift: 0.0, edge: true, bold: 1.3, takes: 0.3 });
  const tusk = b.stuff({ ramp: gr(TUSK7), gain: 1.5, lift: 0.1, edge: true, gloss: 0.9 }), iron = b.stuff({ ramp: gr(b.stuffs[m.iron].ramp as never), gain: 1.45, lift: -0.22, takes: 0.3, steps: [0, 0, 1, 1, 2, 2, 3] }), cold = b.stuff({ ramp: gr(b.stuffs[m.iron].ramp as never), gain: 1.5, lift: 0.0, takes: 0.3, bold: 1.2, steps: [0, 1, 2, 3, 3, 4, 5] }), leather = true ? b.stuff({ ramp: gr(b.stuffs[m.leather].ramp as never), gain: 1.1, lift: -0.3, takes: 0.25, steps: [0, 0, 0, 1, 1, 2, 2] }) : m.leather;
  const dark = b.stuff({ ramp: gr(HIDE7), gain: 0, lift: -0.4, takes: 0 }), snout = b.stuff({ ramp: gr(ramp7('#08040a', '#140a14', '#251320', '#3c202c', '#5a343c', '#82545a', '#b48c8c')), gain: 1.3, lift: 0.0, whole: 3 });
  const scar = b.stuff({ ramp: gr(ramp7('#1c060c', '#2c0a12', '#400e18', '#54141e', '#661a24', '#78222a', '#8a2c30')), gain: 0.5, lift: -0.1, takes: 0.3, bold: 1.5 });
  const hotAt = (when: number, more = 0): number => (runeOn(P, when) ? blow < 0.12 && !more ? scar : b.stuff({ ramp: when === RUNES_OUT.eyes ? EMBER7 : HOT7, gain: 0, lift: 0.05 + 0.3 * clamp(blow + more - 0.1), takes: 0, glows: true, bold: 1.5 }) : dark);
  const fistS = b.stuff({ ramp: gr(DEAD7), gain: 1.3, lift: -0.12, steps: [0, 1, 2, 2, 3, 4, 4], takes: 0.4 });
  const S = BS, W = (x: number, d: number, o = 0): V3 => skinAt(B, x, d, o);

  // ================= ITS BODY ==========================================================================================================================
  const NR = 16;
  b.loft('boartrunk', hide, TRUNK.map(([x]) => Array.from({ length: NR }, (_, j) => W(x, (j + 0.5) * (360 / NR)))), { cap: [true, true], dk: (i, j) => (i > 2 && i < 5 && j % 4 === 1 ? -0.05 : 0) });
  // --- the wool: three rows of long locks, each hanging over the next, none as long or as broad as its neighbour
  const lock = (name: string, x: number, d0: number, d1: number, wide: number, drop: number, seed: number, dk: number): void => {
    const rows: V3[][] = [], n = 6, sw = Math.sin(ph + x * 0.35 + seed) * 0.9;
    for (let i = 0; i <= n; i++) {
      const u = i / n, on = Math.min(1, u / 0.62), free = Math.max(0, (u - 0.62) / 0.38), d = d0 + (d1 - d0) * on, lean = -1.8 * u - 1.4 * free * (hash(seed, 1, 43) - 0.3) + sw * free;
      const p0 = W(x + lean, d, 1.0 + 0.7 * Math.sin(Math.PI * on)), p = add(p0, mul([0, 0, -1], drop * free * S)), w = wide * (0.72 + 0.4 * Math.sin(Math.PI * Math.min(1, 0.25 + u * 0.75))) * (1 - 0.34 * free ** 3) * S, q = d0 > 0 ? 1 : -1, o = mul(sideV, q * 0.62 * S);
      const lo = (P.limp ?? 0) > 0.5 ? p : [p[0], p[1], Math.max(1.5, p[2])] as V3;
      rows.push([add(lo, mul(fw, w)), add(lo, o), add(lo, mul(fw, -w))]);
    }
    b.loft(name, wool, rows, { open: true, back: woolIn, dk: (i, j) => dk * 1.6 + 0.26 * (hash(seed, Math.round(x), 52) - 0.55) + (j ? -0.07 : 0.03) - (i > 4 ? 0.05 : 0) });
  };
  for (const q of [1, -1]) {
    for (let i = 0; i < 17; i++) { const x = 13.8 - i * 2.2 + 1.2 * (hash(i, q + 4, 44) - 0.5); lock(`boarlow${q}${i}`, x, q * 84, q * 124, 1.45 + 0.5 * hash(i, q + 2, 45), 3.0 + 4.2 * hash(i, q + 6, 46), i + (q > 0 ? 0 : 20), -0.04 + (i % 2 ? -0.05 : 0.02)); }
    for (let i = 0; i < 16; i++) { const x = 12 - i * 2.15 + 1.4 * (hash(i, q + 4, 47) - 0.5); lock(`boarmid${q}${i}`, x, q * 54, q * 98, 1.4 + 0.5 * hash(i, q + 2, 48), 1.8 + 2.6 * hash(i, q + 6, 49), 40 + i + (q > 0 ? 0 : 20), i % 2 ? 0.03 : -0.05); }
    for (let i = 0; i < 7; i++) { const x = 7 - i * 4.2; if (x > -11 && x < 5) continue; lock(`boartop${q}${i}`, x, q * 24, q * 66, 2.2, 0.8, 80 + i, 0.02); }
    // (its breast's wool, down between its forelegs)
    for (let i = 0; i < 3; i++) lock(`boarbreast${q}${i}`, 20 - i * 2.4, q * (120 - i * 8), q * (156 - i * 6), 2.0, 5 - i, 90 + i, -0.05);
  }
  // --- the mane of iron: great blades of bristle from its brow to its rump, laid back; standing up as its blood is up
  const rise = 0.75 + 0.35 * clamp(pulse);
  for (let i = 0; i < 15; i++) {
    const x = 21 - i * 3.0;
    if (x < 5 && x > -11.5) continue;
    // (his anvil stands over it: laid flat)
    if (eyes && x < 16.5) continue;
    const h = (x > 4 ? 6.6 + 4.6 * Math.exp(-(((x - 12) / 7) ** 2)) : 5.6) * rise;
    for (const [q, o] of [[0, 0], [1, 9], [-1, -9]] as const) {
      const g = h * (q ? 0.8 : 1) * (0.85 + 0.3 * hash(i, q + 3, 50)), a0 = W(x + 2.0, o - 4, -0.4), a1 = W(x - 2.1, o - 4, -0.4), c = W(x, o + 7, -0.4), tip = add(W(x - 3.4 - 1.2 * (1 - rise), o * 1.3, g), mul(fw, 0));
      b.tri(`boarmane${i}${q}`, bristle, a0, c, tip, 0.05); b.tri(`boarmane${i}${q}`, bristle, c, a1, tip, -0.05); b.tri(`boarmane${i}${q}`, bristle, a1, a0, tip, -0.12);
    }
  }
  // (its tail: a short rope with a brush)
  { const r = W(-23.6, 0, -2), e = add(r, add(mul(fw, -3.6 * S), add(mul(up, -4.5 * S), mul(sideV, 1.2 * S * Math.sin(ph * 2))))); b.loft('boartail', hide2, along([{ p: r, x: 1.5 * S * 0.6, y: 1.5 * S * 0.6 }, { p: lerp3(r, e, 0.55), x: 0.8, y: 0.8 }, { p: e, x: 1.8, y: 1.6 }, { p: add(e, [0, 0, -5]), x: 0.3, y: 0.3 }], sideV, 6), { cap: [true, true] }); }

  // ================= ITS LEGS ==========================================================================================================================
  for (let i = 0; i < 4; i++) {
    const L = B.legs[i], hind = i >= 2, d1 = norm(sub(L.knee, L.top)), r1 = sq(fw, d1), d2 = norm(sub(L.fet, L.knee)), r2 = sq(fw, d2), n = `boarleg${i}`, a = lerp3(L.top, L.knee, 0);
    b.loft(`${n}a`, hide2, along([{ p: at3(a, d1, -4 * S), x: (hind ? 6.4 : 5.4) * S, y: 3.4 * S }, { p: lerp3(L.top, L.knee, 0.25), x: (hind ? 5.8 : 4.8) * S, y: 3.4 * S }, { p: lerp3(L.top, L.knee, 0.7), x: 3.3 * S, y: 2.6 * S }, { p: L.knee, x: 2.4 * S, y: 2.1 * S }], r1, 8, 20), { cap: [true, true] });
    b.loft(`${n}b`, hide2, along([{ p: at3(L.knee, d2, -1.4 * S), x: 2.6 * S, y: 2.2 * S }, { p: at3(L.knee, d2, 1.6 * S), x: 2.2 * S, y: 1.9 * S }, { p: lerp3(L.knee, L.fet, 0.7), x: 1.6 * S, y: 1.5 * S }, { p: L.fet, x: 1.9 * S, y: 1.7 * S }], r2, 7, 20), { cap: [true, true] });
    // (iron on its shin, a spike at the knee)
    b.loft(`${n}g`, iron, along([{ p: at3(L.knee, r2, 0.5 * S), x: 2.7 * S, y: 2.5 * S }, { p: at3(lerp3(L.knee, L.fet, 0.45), r2, 0.5 * S), x: 2.2 * S, y: 2.1 * S }, { p: at3(lerp3(L.knee, L.fet, 0.86), r2, 0.4 * S), x: 2.0 * S, y: 1.9 * S }], r2, 7, 20), { cap: [true, true], dk: (k) => (k ? -0.03 : 0.05) });
    if (!hind) b.loft(`${n}s`, iron, along([{ p: at3(L.knee, r2, 2.4 * S), x: 1.2 * S, y: 1.2 * S }, { p: at3(L.knee, r2, 5.4 * S, d2, -1.2 * S), x: 0.2, y: 0.2 }], d2, 5), { cap: [true, true] });
    b.loft(`${n}c`, hide2, along([{ p: L.fet, x: 1.7 * S, y: 1.6 * S }, { p: L.end, x: 1.7 * S, y: 1.6 * S }], r2, 7, 20));
    // (cloven, shod in iron, three spikes out of the shoe)
    const dn = L.down, f = sq(fw, dn), sd = cross(dn, f), sole = at3(L.end, dn, 1.8 * S);
    for (const q of [1, -1]) b.loft(`boarhoof${i}${q}`, iron, along([{ p: at3(at3(L.end, dn, -0.7 * S), sd, q * 0.95 * S), x: 1.8 * S, y: 1.0 * S }, { p: at3(at3(sole, sd, q * 1.25 * S), f, 0.7 * S), x: 2.6 * S, y: 1.15 * S }], f, 6), { cap: [true, true], dk: () => (q > 0 ? 0.04 : -0.04) });
    for (const [fo, si] of [[3.2, 1.2], [3.2, -1.2], [0.4, i % 2 ? -2.6 : 2.6]] as const) { const p = at3(at3(sole, dn, -0.9 * S), f, fo * 0.8 * S, sd, si * 0.85 * S), o = norm(add(mul(f, fo), mul(sd, si))); b.loft(`boarhoof${i}s`, iron, along([{ p, x: 0.8 * S, y: 0.8 * S }, { p: at3(p, o, 2.2 * S, dn, -0.5 * S), x: 0.15, y: 0.15 }], dn, 4), {}); }
  }

  // ================= ITS ARMOUR ==========================================================================================================================
  const plate = (name: string, x0: number, x1: number, d0: number, d1: number, o0: number, o1: number, dk: number, nx = 3, nd = 3): void => {
    const g = (o: number): V3[][] => Array.from({ length: nd + 1 }, (_, i) => Array.from({ length: nx + 1 }, (_z, j) => W(x0 + ((x1 - x0) * j) / nx, d0 + ((d1 - d0) * i) / nd, o + (o1 - o0) * (i / nd))));
    b.loft(name, iron, g(o0), { open: true, back: iron, dk: () => dk });
    // (its rim, turned out: an edge that takes the light)
    const L = g(o0)[nd], U = g(o0 - 1.1)[nd]; b.loft(name, iron, [L, U], { open: true, dk: () => dk }); const V = g(o0 + 0.25)[nd].map((p, j) => lerp3(p, g(o0 + 0.25)[nd - 1][j], 0.24)); b.loft(`${name}e`, cold, [V, g(o0 + 0.25)[nd]], { open: true });
  };
  const strokes = (name: string, mat: number, c: readonly [number, number], z: number, o: number, q: number, G: readonly (readonly [number, number, number, number])[]): void => { for (const [a, e, a2, e2] of G) { const p = W(c[0] + a * z, q * (c[1] - e * z * 5), o), r = W(c[0] + a2 * z, q * (c[1] - e2 * z * 5), o), n = norm(sub(p, W(c[0] + a * z, q * (c[1] - e * z * 5), o - 2))), s = mul(norm(cross(sub(r, p), n)), 0.72); b.quad(name, mat, add(p, s), add(r, s), sub(r, s), sub(p, s)); } };
  const R1 = [[0, -1.7, 0, 1.8], [0, 0.9, 1.2, 1.9], [0, 0.9, -1.2, 1.9], [0, -0.5, 1.3, 0.3], [0, -0.5, -1.3, 0.3]] as const, R2 = [[0, -1.9, 0, 1.9], [-1.3, 1.2, 1.3, -0.4], [-1.3, 0.1, 1.3, -1.5]] as const;
  const arm = hotAt(RUNES_OUT.armour), brand = hotAt(RUNES_OUT.brand);
  for (const q of [1, -1]) {
    // (over each shoulder three lapped lames, the middle one with his rune in it)
    plate(`boarplate${q}c`, 18.2, 8.0, q * 82, q * 110, 2.0, 2.6, -0.06); plate(`boarplate${q}b`, 18.8, 7.0, q * 54, q * 88, 2.7, 3.5, 0); plate(`boarplate${q}a`, 18.0, 7.6, q * 30, q * 60, 3.3, 4.3, 0.05);
    strokes(`boarrune${q}`, arm, [12.9, 72], 2.1, 4.0, q, R1);
    // (over its rump)
    plate(`boarrump${q}`, -12.2, -21.2, q * 8, q * 52, 2.4, 3.2, 0.02); strokes(`boarrumprune${q}`, arm, [-16.4, 32], 1.7, 3.9, q, R2);
    // (branded in its haunch: the wool burnt away round it, an old scar)
    const br = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => W(-15.4 + 3.8 * Math.cos(i * 45 * D) * (1 + 0.15 * (i % 2)), q * (80 + 19 * Math.sin(i * 45 * D)), 2.6)), cc = W(-15.4, q * 80, 3.2);
    for (let i = 0; i < 8; i++) { const [a, e] = [br[i], br[(i + 1) % 8]]; if (q > 0) b.tri(`boarscar${q}`, hide2, cc, e, a, -0.03); else b.tri(`boarscar${q}`, hide2, cc, a, e, -0.03); }
    strokes(`boarbrand${q}`, brand, [-15.4, 80], 1.9, 3.7, q, R2);
  }
  // --- the saddle: a blanket of leather, iron before and behind, a girth; chains to its bit
  { const g = Array.from({ length: 9 }, (_, i) => Array.from({ length: 4 }, (_z, j) => W(4.6 - j * 5.2, -66 + i * 16.5, 1.7))); b.loft('boarblanket', leather, g, { open: true, back: leather, dk: (i, j) => ((i + j) % 3 === 0 ? -0.06 : 0.02) }); }
  for (const [n, x, h, w] of [['pommel', 3.6, 5.4, 4.0], ['cantle', -9.6, 7.0, 5.0]] as const) { const c = boarPt(B, [x, 0, 37]), q = mul(sideV, w * S), z = mul(up, h * S), f = mul(fw, 0.9 * S), rm: V3[] = [[-1, -0.3], [-0.85, 0.5], [-0.35, 0.95], [0.35, 0.95], [0.85, 0.5], [1, -0.3]].map(([a, e]) => add(c, add(mul(q, a), mul(z, e)))); b.loft(`boar${n}`, iron, [rm.map((p) => add(p, f)), rm.map((p) => sub(p, f))], { cap: [true, true] }); }
  b.loft('boarseat', leather, along([[3, 40.4, 3.2], [-2, 39.6, 4.4], [-8.5, 40.6, 4.6]].map(([x, z, w]) => ({ p: boarPt(B, [x, 0, z]), x: 1.5 * S, y: w * S })), up, 8, 22), { cap: [true, true] });
  for (const q of [1, -1]) { const H = boarHead(B), a = H.at(15, q * 4.0, -6.4), e = m.fist ?? boarPt(B, [3.6, q * 3.4, 38]), n = 18; for (let i = 0; i <= n; i++) { const u = i / n, p = add(lerp3(a, e, u), [0, 0, -4 * Math.sin(Math.PI * u)]), w = i % 2 ? sideV : up, d = norm(sub(e, a)); b.block(`boarrein${q}`, iron, at3(p, sideV, q * 1.0), mul(d, 1.5), mul(w, 0.85), mul(cross(d, w), 0.4), i % 2 ? 0.05 : -0.1); } }
  // (a fighter's fist, wrapped, nailed to the plate on its rump)
  { const c = W(-18.6, 36, 5.4), n = norm(sub(c, W(-18.6, 36, 1))), f = sq(up, n), a = cross(n, f); b.block('boarfist', fistS, at3(c, n, 0.4), mul(f, 4.0), mul(a, 3.4), mul(n, 2.6)); for (let i = 0; i < 4; i++) b.block(`boarfist${i}`, fistS, at3(at3(c, f, 4.0), a, (i - 1.5) * 1.75, n, 0.9), mul(f, 1.6), mul(a, 0.8), mul(n, 2.1), i % 2 ? 0.05 : -0.08); b.block('boarfistnail', iron, at3(c, n, 3.2), mul(f, 0.7), mul(a, 0.7), mul(n, 0.6), 0.1); }

  // ================= ITS HEAD ==========================================================================================================================
  const H = boarHead(B), h = H.at, gape = clamp((-P.low - 14) / 30) * 0.9 + 0.12 * P.breath;
  const HR: readonly (readonly [number, number, number, number])[] = [[-5, 0.6, 8.2, 7.2], [0, 0.4, 8.6, 7.4], [4, -0.6, 7.4, 6.4], [8, -2.4, 5.6, 4.9], [12.5, -4.2, 4.3, 3.8], [17.5, -5.8, 3.5, 3.2], [21, -6.6, 3.5, 3.4]];
  b.loft('boarhead', hide, HR.map(([x, z, hh, w]) => Array.from({ length: 12 }, (_, j) => { const a = (j + 0.5) * 30 * D, c = Math.cos(a); return h(x, Math.sin(a) * w * (c > 0.3 ? 0.82 : 1), z + c * hh); })), { cap: [true, false], dk: (i, j) => (i === 2 && (j === 2 || j === 9) ? -0.1 : 0) });
  b.loft('boarsnout', snout, [[20.6, 3.7, 3.6], [22.2, 4.0, 3.9], [22.9, 3.2, 3.2]].map(([x, hh, w]) => Array.from({ length: 10 }, (_, j) => { const a = (j + 0.5) * 36 * D; return h(x + 0.5 * Math.cos(a), Math.sin(a) * w, -6.7 + Math.cos(a) * hh); })), { cap: [false, true] });
  for (const q of [1, -1]) b.block(`boarnostril${q}`, dark, h(23.0, q * 1.5, -6.6), mul(H.f, 0.5 * S), mul(H.l, 0.75 * S), mul(H.u, 1.0 * S));
  // (its jaw; the dark of its mouth; teeth)
  const jw = (x: number, z: number): number => z - gape * 0.34 * Math.max(0, x);
  b.loft('boarjaw', hide2, [[1, -6.4, 2.8, 5.0], [7, -8.2, 2.4, 3.9], [13, -9.8, 1.8, 2.9], [18, -10.6, 1.3, 2.3]].map(([x, z, hh, w]) => Array.from({ length: 8 }, (_, j) => { const a = (j + 0.5) * 45 * D; return h(x, Math.sin(a) * w, jw(x, z) + Math.cos(a) * hh); })), { cap: [true, true] });
  if (gape > 0.2) { b.loft('boarmouth', dark, [[8, -7.6, 1.6, 3.0], [18, -9.0, 1.4, 2.2]].map(([x, z, hh, w]) => Array.from({ length: 6 }, (_, j) => { const a = j * 60 * D; return h(x, Math.sin(a) * w, z - gape * 0.17 * x + Math.cos(a) * hh); })), { cap: [true, true] }); }
  // (its beard of wool, and the ruff behind its ears)
  for (let i = 0; i < 6; i++) { const q = i % 2 ? 1 : -1, x = 1 + i * 2.1, p = h(x, q * (4.2 - i * 0.3), jw(x, -8.6)), e = add(p, add([0, 0, -(4.6 + 2 * hash(i, 1, 51)) * S * 0.8], mul(fw, -1.6 * S))); b.loft(`boarchin${i}`, wool, [[at3(p, H.f, 2.2 * S), at3(p, H.l, q * 1.0), at3(p, H.f, -2.2 * S)], [at3(lerp3(p, e, 0.5), H.f, 1.7 * S), at3(lerp3(p, e, 0.5), H.l, q * 1.2), at3(lerp3(p, e, 0.5), H.f, -1.6 * S)], [at3(e, H.f, 0.5 * S), e, at3(e, H.f, -0.5 * S)]], { open: true, back: woolIn, dk: (_r, j) => (j ? -0.1 : 0.02) }); }
  for (const q of [1, -1]) for (let i = 0; i < 4; i++) { const p = h(-3.4 + i * 0.5, q * (6.6 - i * 0.2), 3 - i * 3.6), e = add(p, add(mul(H.f, -4.6 * S), add(mul(H.l, q * 2.4 * S), mul(H.u, -3.0 * S)))); b.loft(`boarruff${q}${i}`, wool, [[at3(p, H.u, 2.2 * S), at3(p, H.l, q * 1.4 * S), at3(p, H.u, -2.2 * S)], [at3(e, H.u, 0.8 * S), e, at3(e, H.u, -0.8 * S)]], { open: true, back: woolIn, dk: (_r, j) => (j ? -0.09 : 0.03) + (i % 2 ? -0.04 : 0.02) }); }
  // (ears: ragged, laid back)
  for (const q of [1, -1]) { const fl = (P.flap ?? 0) * 3, a = h(-1, q * 4.4, 7.6), e = h(2.8, q * 6.2, 6.4), tip = h(-5.0 - fl * 0.6, q * (14.5 + fl * q * 0.4), 9.4 - Math.abs(fl)); b.tri(`boarear${q}`, hide2, a, e, tip, 0.05); b.tri(`boarear${q}`, hide2, e, h(0.2, q * 6.6, 4.8), tip, -0.1); b.tri(`boarear${q}`, hide2, h(0.2, q * 6.6, 4.8), a, tip, -0.15); }
  // (eyes: small, deep under the plate, mad)
  const eye = hotAt(RUNES_OUT.eyes, 0.35), wet = b.stuff({ ramp: HIDE7, gain: 0.6, lift: -0.02, takes: 0 }), lit = (q: number): boolean => !eyes || eyes[q > 0 ? 1 : 0] > 0;
  for (const q of [1, -1]) { b.block(`boarsock${q}`, dark, h(7.7, q * 4.75, -0.6), mul(H.f, 2.1 * S), mul(H.u, 1.5 * S), mul(H.l, 0.5 * S)); b.block(`boareye${q}`, lit(q) ? eye : wet, h(7.9, q * 5.15, -0.6), mul(H.f, 1.5 * S), mul(H.u, 1.0 * S), mul(H.l, 0.9 * S)); if (blow > 0.3 && runeOn(P, RUNES_OUT.eyes) && lit(q)) { const L = (3 + 7 * clamp(pulse)) * S, p = h(7.4, q * 5.6, 0), e = add(p, add(mul(H.f, -L * 0.9), mul(H.u, L * 0.42))); b.tri(`boarflare${q}`, eye, at3(p, H.u, 0.9 * S), at3(p, H.u, -0.7 * S), e); } }
  // --- the plate down its face, a keel on it, the horn out of its brow, his runes either side
  b.loft('boarface', iron, [[1.0, 8.9, 4.6, 2.6], [5, 7.6, 5.0, 3.0], [9.5, 4.3, 4.2, 2.9], [14, 1.4, 3.2, 2.4], [18.4, -1.6, 2.4, 1.9]].map(([x, z, w, d]) => [h(x, w, z - d), h(x, w * 0.55, z + 0.1), h(x, 0, z + 1.2), h(x, -w * 0.55, z + 0.1), h(x, -w, z - d)]), { open: true, back: iron, dk: (i, j) => (j === 0 || j === 3 ? -0.03 : 0.04) + (i % 2 ? -0.03 : 0.02) });
  b.loft('boarhorn', iron, along([{ p: h(4.4, 0, 8.0), x: 2.3 * S, y: 2.1 * S }, { p: h(7.6, 0, 10.2), x: 1.7 * S, y: 1.6 * S }, { p: h(11.0, 0, 12.4), x: 1.0 * S, y: 0.95 * S }, { p: h(14.4, 0, 14.8), x: 0.2, y: 0.2 }], H.l, 7), { cap: [true, true] });
  for (const q of [1, -1]) for (const [x0, z0, x1, z1] of [[10.4, 4.5, 14.6, 1.7], [11.6, 3.6, 12.0, 2.0], [13.2, 2.6, 13.6, 1.0]] as const) { const a = h(x0, q * 1.9, z0 + 0.4), e = h(x1, q * 1.7, z1 + 0.4), s = mul(norm(cross(sub(e, a), H.u)), 0.95); b.quad(`boarfacerune${q}`, arm, add(a, s), add(e, s), sub(e, s), sub(a, s)); }
  // --- its tusks: out of its lower jaw, great hooks bound with iron; the right one broken off short, a band round it, filed to a chisel
  const tr = hotAt(RUNES_OUT.tusks);
  for (const q of [1, -1]) {
    // (they stand out past its shoulders, seen from before: a beast's head and no sack; the broken one is still a hook)
    const T: readonly (readonly [number, number, number, number])[] = q > 0 ? [[13.5, 3.2, -8.6, 2.2], [16.4, 9.5, -9.0, 2.4], [17.6, 16.0, -6.4, 2.2], [17.4, 20.0, 0.0, 1.8], [15.8, 20.4, 6.6, 1.2], [12.8, 18.0, 12.0, 0.15]] : [[13.5, 3.2, -8.6, 2.2], [16.4, 9.5, -9.0, 2.4], [17.6, 15.8, -6.6, 2.2], [17.6, 19.2, -1.6, 1.9], [16.8, 19.8, 3.8, 0.35]];
    const pt = T.map(([x, y, z, r]) => ({ p: h(x, q * y, jw(x, z)), x: r * S, y: r * S * 0.9 }));
    b.loft(`boartusk${q}`, tusk, along(pt, H.f, 7), { cap: [true, true] });
    for (const i of q > 0 ? [1, 3] : [1, 3]) { const d = norm(sub(pt[i + 1].p, pt[i - 1].p)); b.loft(`boartuskband${q}${i}`, iron, along([{ p: at3(pt[i].p, d, -1.3), x: pt[i].x + 0.7, y: pt[i].y + 0.7 }, { p: at3(pt[i].p, d, 1.3), x: pt[i].x + 0.7, y: pt[i].y + 0.7 }], H.f, 8), { cap: [true, true] }); }
    { const a = pt[2].p, e = pt[3].p, o = mul(norm(cross(sub(e, a), H.f)), pt[2].x * 0.8), s = mul(norm(cross(sub(e, a), o)), 0.9); for (const z of [1, -1]) b.quad(`boartuskrune${q}`, tr, add(add(a, mul(o, z * 1.15)), s), add(add(e, mul(o, z * 1.15)), s), sub(add(e, mul(o, z * 1.15)), s), sub(add(a, mul(o, z * 1.15)), s)); }
    b.loft(`boartush${q}`, tusk, along([{ p: h(12.6, q * 3.2, -5.4), x: 1.1 * S, y: 1.0 * S }, { p: h(13.6, q * 5.2, -4.2), x: 0.9 * S, y: 0.9 * S }, { p: h(13.0, q * 6.4, -1.6), x: 0.15, y: 0.15 }], H.f, 5), { cap: [true, true] });
  }
  if (blow > 0.3 && runeOn(P, RUNES_OUT.eyes) && lit(1)) b.glows.push({ a: h(12, 0, -2), b: h(6, 0, 3), r: 8 + 8 * clamp(pulse), k: 0.4 });
  // --- the stirrups, empty once he is thrown
  if ((P.free ?? 0) < 1) for (const q of [1, -1]) { const top = W(-1, q * 62, 2.2), ft = boarPt(B, [-1.5, q * 12.6 * 1.14 / BROAD, 26.8]); const z: V3 = [ft[0], ft[1], ft[2]]; b.loft(`boarstrap${q}`, leather, along([{ p: top, x: 1.5, y: 0.8 }, { p: lerp3(top, z, 0.92), x: 1.5, y: 0.8 }], fw, 4, 45), {}); b.block(`boarstirrup${q}`, iron, add(z, [0, 0, -0.9]), mul(fw, 3.4), mul(sideV, 3.2), mul(up, 0.7)); }
  void ring; void dot; void t;
}
