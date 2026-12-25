// THE GREAT WOOLLY BOAR, as the owner picked it (12 Nov 2026: “Maybe a big wooly boar would kinda satisfy the mix of the two”; “Yes, lock them in”; docs/audit/2026-12-24/wsboss-as-picked/
// his_answers.md), painted under one light (art/anew_solid.ts): huge, high at the shoulders; LONG PALE WOOL matted with frost, in locks that lie over one another, each with its light and its dark
// side and a worn end (“The wool looks like scales”; “Are the spikes on the bottom supposed to be icicles?”: never scales, never teeth, never a sheep's curls); a dark crest down its spine;
// plates of blackened iron on shoulders, haunch, brow and snout, the wool round them; “Spiked hoof plates”; one great pair of tusks curling up out of its jaw; small eyes that pour pink; runes burnt
// into it that throb (“pink energy pulsing out of its eyes and runes”; “Yes, it's menacing”). Its bones and its moves: art/wsboss_anew_moves.ts.
import type { Solid7 } from './anew_solid';
import { along, ramp7 } from './anew_solid';
import { runeOn, RUNES_OUT } from './endless_boss';
import { hash } from './kit';
import { add, cross, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { HOT7, at3, mixr, sq } from './wsboss_anew';
import { BS, TRUNK, boarDir, boarHead, boarPt, clamp, stirrup } from './wsboss_anew_moves';
import type { BoarN } from './wsboss_anew_moves';

const D = Math.PI / 180;
/** Its wool: a cold cream in the light, going through grey mauve into a violet dark at the roots; matted frost on it. */
export const WOOL7 = ramp7('#1d1730', '#352c4a', '#584d66', '#867a86', '#b6aba8', '#dfd6ca', '#faf6ea');
export const FROST7 = ramp7('#2c3054', '#4a5480', '#7080a8', '#9cb0cc', '#c6d8e6', '#e6f2f6', '#ffffff');
/** Its bare hide, where no wool grows: face, shanks. */
export const HIDE7 = ramp7('#120c1a', '#23182c', '#3a2a3e', '#574352', '#78606a', '#a0868a', '#ccb6b2');
const BRISTLE7 = ramp7('#0b0812', '#160f1e', '#251a2c', '#392a3c', '#52404e', '#746068', '#a69290');
/** Blackened iron, old and dented, a cold edge on it. */
export const PLATE7 = ramp7('#07070f', '#10111d', '#1c1e2e', '#2d3146', '#474e68', '#7884a2', '#ccd8ea');
const TUSK7 = ramp7('#33263c', '#5c4a54', '#8a7468', '#b89f82', '#dcc8a0', '#f5e9c8', '#fffdf0');
const ASH7 = ramp7('#262436', '#3a3848', '#54525e', '#706e76', '#8e8c90', '#aeacac', '#ceccca');

export interface BoarStuffs { fist?: V3; iron: number; leather: number; pale: number; dead: number; /** How the air goes by it: what hangs on it trails so. */ drift?: V3 }
/** Where its skin is: `x` along it, `deg` round it from its ridge (+ to its left), `o` off it. */
function skinAt(B: BoarN, x: number, deg: number, o = 0): V3 {
  let i = 0;
  while (i < TRUNK.length - 2 && x < TRUNK[i + 1][0]) i++;
  const a = TRUNK[i], c = TRUNK[i + 1], k = clamp((x - a[0]) / (c[0] - a[0])), z = a[1] + (c[1] - a[1]) * k, h = a[2] + (c[2] - a[2]) * k, w = a[3] + (c[3] - a[3]) * k, br = 1 + 0.045 * (1 - B.P.breath), s = Math.sin(deg * D), co = Math.cos(deg * D), nar = co > 0 ? 1 - 0.3 * co ** 3 : 1;
  return boarPt(B, [x, s * (w * br * nar + o), z + co * (h + o)]);
}
export function boarSolid(b: Solid7, B: BoarN, m: BoarStuffs, t: number, pulse: number, eyes?: readonly [number, number], blow = 1): void {
  const P = B.P, ash = Math.round((P.ash ?? 0) * 6) / 6, gr = (r: readonly (readonly [number, number, number])[]): readonly (readonly [number, number, number])[] => mixr(r, ASH7, ash), ph = P.sway * Math.PI * 2, limp = P.limp ?? 0;
  const up = boarDir(B, [0, 0, 1]), sideV = boarDir(B, [0, 1, 0]), fw = boarDir(B, [1, 0, 0]), drift: V3 = m.drift ?? [0, 0, 0];
  // --- its stuffs. The wool: strands down each lock, a darker one where two mats part, frost caught in it here and there
  const frost = b.stuff({ ramp: gr(FROST7), gain: 1.2, lift: 0.1, takes: 0.3 });
  const strands = (seed: number) => (u: number, v: number, tone: number): number | readonly [number, number] => {
    const q = v * 9 + 1.1 * Math.sin(u * 6 + seed) + seed * 3.7, c = Math.floor(q), r = hash(c, Math.floor(u * 3 + 0.4 * hash(c, 1, 40)), 41);
    if (r > 0.93 && u > 0.12 && u < 0.8 && tone > 2) return [frost, Math.min(6, tone + 1)];
    return r < 0.24 ? -1 : r > 0.84 && tone > 2 ? 1 : 0;
  };
  const WL = [0, 1, 2, 3].map((i) => b.stuff({ ramp: gr(WOOL7), gain: 1.25, lift: [0.23, 0.17, 0.27, 0.14][i], edge: true, takes: 0.55, paint: strands(i) }));
  const root = b.stuff({ ramp: gr(WOOL7), gain: 1.0, lift: 0.04, takes: 0.4, paint: strands(5) });
  const hide = b.stuff({ ramp: gr(HIDE7), gain: 1.5, lift: 0.0, edge: true, takes: 0.6, paint: (u, v, tone) => (hash(Math.floor(v * 26 + Math.sin(u * 9)), Math.floor(u * 9), 42) < 0.2 && tone > 0 ? -1 : 0) }), hide2 = b.stuff({ ramp: gr(HIDE7), gain: 1.4, lift: -0.06, edge: true, whole: 3, takes: 0.5 });
  const bristle = b.stuff({ ramp: gr(BRISTLE7), gain: 1.6, lift: -0.02, edge: true, bold: 1.2, takes: 0.5 }), tusk = b.stuff({ ramp: gr(TUSK7), gain: 1.55, lift: 0.08, edge: true, gloss: 0.93, takes: 0.4, paint: (u, v, tone) => (u < 0.2 ? -1 : hash(Math.floor(u * 11), Math.floor(v * 4), 47) < 0.13 && tone > 1 ? -1 : 0) });
  const iron = b.stuff({ ramp: gr(PLATE7), gain: 1.5, lift: -0.23, gloss: 0.95, shine: 1, edge: true, takes: 0.9, whole: 3, paint: (u, v, tone) => { const r = hash(Math.floor(u * 7 + 0.7 * Math.sin(v * 11)), Math.floor(v * 7), 43); return r < 0.1 ? -1 : r > 0.93 && tone > 1 ? 1 : 0; } }), rimI = b.stuff({ ramp: gr(PLATE7), gain: 1.4, lift: -0.02, takes: 0.8, bold: 1.2 }), rivet = b.stuff({ ramp: gr(PLATE7), gain: 1.2, lift: 0.1, takes: 0.6 });
  const leather = m.leather, dark = b.stuff({ ramp: gr(HIDE7), gain: 0, lift: -0.4, takes: 0 }), snout = b.stuff({ ramp: gr(ramp7('#1a0c18', '#331a2a', '#54303e', '#7c4c54', '#a46e6c', '#c8968a', '#e8c4b0')), gain: 1.4, lift: 0.0, whole: 3, takes: 0.5 }), scar = b.stuff({ ramp: gr(ramp7('#1a1020', '#2a1a2c', '#3a2436', '#4a2e40', '#5a3a4a', '#6a4654', '#7a5460')), gain: 0.5, lift: -0.1, takes: 0.3, bold: 1.4 });
  // (its runes: they throb, dark pink to pink to gold, and at a blow they blaze; one gone out is a cold scar)
  const glow = clamp(0.25 + 0.75 * pulse + 0.35 * blow), hotAt = (when: number, more = 0): number => { const on = runeOn(P, when); return on ? b.stuff({ ramp: HOT7, gain: 0, lift: -0.1 + 0.22 * clamp(glow * on) + 0.24 * more, takes: 0, glows: true, bold: 1.7 }) : scar; };
  const core = b.stuff({ ramp: HOT7, gain: 0, lift: 0.18 + 0.22 * glow, takes: 0, glows: true, bold: 1.2 });
  const S = BS, W = (x: number, d: number, o = 0): V3 => skinAt(B, x, d, o), floor = (p: V3, h = 1.2): V3 => (limp > 0.3 ? [p[0], p[1], Math.max(h, p[2])] : [p[0], p[1], Math.max(h, p[2])]);

  // ================= ITS BODY, and the wool on it =========================================================================================================
  const NR = 18;
  b.loft('boartrunk', root, TRUNK.map(([x]) => Array.from({ length: NR }, (_, j) => W(x, (j + 0.5) * (360 / NR)))), { cap: [true, true] });
  /** A LOCK: from (x, d0) on its hide down `L` of its lengths, then hanging clear of the belly; twisted, a ridge along it (a lit side, a dark side), its end worn blunt. */
  const lock = (name: string, x0: number, d0: number, L: number, wide: number, seed: number, lay: number, dk: number, most = 108): void => {
    const q = d0 >= 0 ? 1 : -1, n = 7, rows: V3[][] = [], h1 = hash(seed, 1, 44), h2 = hash(seed, 2, 44), sw = Math.sin(ph + x0 * 0.3 + seed) * 0.7;
    let hang = 0;
    const back = 0.2 + 0.24 * h1;
    for (let i = 0; i <= n; i++) {
      const u = i / n, arc = L * u, d1 = Math.abs(d0) + arc * 4.7, d = Math.min(most, d1);
      hang = Math.max(0, (d1 - most) / 4.7);
      const x = x0 - back * arc * 0.55 + 0.75 * Math.sin(u * 5.2 + seed * 1.9) * (0.3 + u), free = clamp(hang / 5) + 0.25 * u * u, p0 = W(x, q * d, lay + 1.15 * Math.sin(Math.PI * Math.min(1, u * 1.1)));
      let p = add(p0, add(mul([0, 0, -1], hang * S), add(mul(fw, sw * free * S * 0.8), mul(drift, free * (0.55 + 0.6 * h2)))));
      if (limp > 0.4) p = lerp3(p, add(p0, mul(boarDir(B, [0, 0, -1]), hang * S * 0.7)), limp);
      p = floor(p);
      const w = wide * S * (u < 0.3 ? 0.72 + 0.93 * u : u < 0.72 ? 1 - 0.1 * (u - 0.3) : 0.96 - 0.62 * ((u - 0.72) / 0.28) ** 1.4), tw = (h1 - 0.5) * 0.9 * u, across = norm(add(mul(fw, Math.cos(tw)), mul(up, Math.sin(tw)))), out = norm(sub(W(x, q * d, 3), W(x, q * d, 0)));
      const end = i === n ? 1.5 * (h2 - 0.4) * S : 0;
      rows.push([add(p, add(mul(across, w), [0, 0, end])), at3(p, across, w * 0.3, out, 0.95 * S * (0.7 + 0.5 * h1)), at3(p, across, -w * 0.35, out, 0.35 * S), add(p, add(mul(across, -w), [0, 0, -end]))]);
    }
    b.loft(name, WL[seed % 4], rows, { open: true, dk: (i, j) => dk + (j === 0 ? 0.05 : j === 1 ? 0 : -0.09) - (i === 0 ? 0.05 : 0) + 0.06 * (hash(i, seed, 45) - 0.5) });
  };
  for (const q of [1, -1]) {
    const s0 = q > 0 ? 0 : 50, J = (i: number, k: number): number => hash(i + s0, k, 46);
    // (the undercoat's skirt: the longest, hanging clear under the belly)
    for (let i = 0; i < 12; i++) lock(`boarlow${q}${i}`, 17 - i * 3.35 + 1.3 * (J(i, 1) - 0.5), q * (58 + 16 * J(i, 2)), 11.5 + 5.5 * J(i, 3) + (i > 8 ? -1.5 : 0), 2.3 + 0.7 * J(i, 4), i + s0, 0.5, -0.06);
    // (the coat over it, from under the crest)
    for (let i = 0; i < 11; i++) lock(`boarmid${q}${i}`, 18.5 - i * 3.7 + 1.6 * (J(i, 5) - 0.5), q * (26 + 14 * J(i, 6)), 11.5 + 6 * J(i, 7), 2.4 + 0.8 * J(i, 8), 13 + i + s0, 1.5, 0.0);
    // (and the shortest on top: the hump, the loin, the rump)
    for (let i = 0; i < 8; i++) { const x = [19, 15.5, 12, 8.4, -8.4, -12.5, -16.5, -20][i]; lock(`boartop${q}${i}`, x + 1.2 * (J(i, 9) - 0.5), q * (5 + 7 * J(i, 10)), 7.5 + 4.5 * J(i, 11), 2.5 + 0.6 * J(i, 12), 27 + i + s0, 2.3, 0.05); }
    // (under its belly)
    for (let i = 0; i < 9; i++) lock(`boarbelly${q}${i}`, 14 - i * 3.5 + 1.4 * (J(i, 15) - 0.5), q * (112 + 30 * J(i, 16)), 5 + 2.5 * J(i, 17), 2.5, 60 + i + s0, 0.3, -0.04, 152);
    // (its breast, down between the forelegs; and the breeches of its haunch, behind)
    for (let i = 0; i < 4; i++) lock(`boarbreast${q}${i}`, 21.2 - i * 0.7, q * (18 + i * 27), 8 + 3 * J(i, 13), 2.4, 37 + i + s0, 1.2, -0.03, 150);
    for (let i = 0; i < 4; i++) lock(`boarbreech${q}${i}`, -20.6 - i * 0.7, q * (14 + i * 24), 9 + 3 * J(i, 14), 2.3, 43 + i + s0, 1.0, -0.02, 140);
  }
  // --- THE CREST: dark bristles from its brow down to its rump, laid back in overlapping tufts; higher over the hump, up as its blood is up
  const rise = 0.7 + 0.4 * clamp(pulse) + 0.25 * blow;
  for (let i = 0; i < 22; i++) {
    const x = 21.5 - i * 2.05;
    if (x < 5.6 && x > -9.2) continue;
    if (eyes && x < 16.5) continue;
    const h = (x > 4 ? 2.6 + 1.9 * Math.exp(-(((x - 12) / 6) ** 2)) : 2.4) * rise * (0.8 + 0.4 * hash(i, 1, 50));
    for (const [k, o] of [[0, 0], [1, 13], [2, -13], [3, 5], [4, -6]] as const) {
      const g = h * [1, 0.72, 0.72, 0.9, 0.86][k], x1 = x - (k > 2 ? 1 : 0), a0 = W(x1 + 1.7, o - 7, 1.6), a1 = W(x1 - 1.3, o + 7, 1.6), tip = add(W(x1 - 5.0 - 1.6 * (1.4 - rise), o * 1.7, 1.6 + g), mul(drift, 0.35)), c = W(x1, o + (k % 2 ? 6 : -6), 1.9);
      b.tri(`boarmane${i % 2}${k}`, bristle, a0, c, tip, 0.06); b.tri(`boarmane${i % 2}${k}`, bristle, c, a1, tip, -0.08);
    }
  }
  // (its tail: a rope with a brush, switching)
  { const r = W(-23.6, 0, -2), e = add(r, add(mul(fw, -3.6 * S), add(mul(up, -4.5 * S), mul(sideV, 1.6 * S * Math.sin(ph * 2))))); b.loft('boartail', hide2, along([{ p: r, x: 1.6, y: 1.6 }, { p: lerp3(r, e, 0.55), x: 1.0, y: 1.0 }, { p: e, x: 1.0, y: 1.0 }], sideV, 6), { cap: [true, true] }); b.loft('boartailb', bristle, along([{ p: e, x: 1.2, y: 1.2 }, { p: add(e, [0, 0, -3]), x: 2.4, y: 2.0 }, { p: floor(add(e, [0, 0, -9])), x: 0.4, y: 0.4 }], sideV, 6), { cap: [true, true] }); }

  // ================= ITS LEGS: wool to the knee, then bare shanks in iron =====================================================================================
  for (let i = 0; i < 4; i++) {
    const L = B.legs[i], hind = i >= 2, d1 = norm(sub(L.knee, L.top)), r1 = sq(fw, d1), d2 = norm(sub(L.fet, L.knee)), r2 = sq(fw, d2), n = `boarleg${i}`, side = mul(sideV, i % 2 ? -1 : 1);
    b.loft(`${n}a`, root, along([{ p: at3(L.top, d1, -4 * S), x: (hind ? 6.8 : 5.8) * S, y: 3.8 * S }, { p: lerp3(L.top, L.knee, 0.25), x: (hind ? 6.4 : 5.4) * S, y: 3.8 * S }, { p: lerp3(L.top, L.knee, 0.72), x: 4.0 * S, y: 3.1 * S }, { p: at3(L.knee, d2, 0.6 * S), x: 2.9 * S, y: 2.6 * S }], r1, 10, 18), { cap: [true, true] });
    // (four locks round it, over the knee)
    for (let k = 0; k < 5; k++) {
      const a = (-80 + 40 * k + 20 * (hash(i, k, 51) - 0.5)) * D, o0 = norm(add(mul(side, Math.cos(a)), mul(r1, Math.sin(a) * 1.1))), rows: V3[][] = [];
      for (let j = 0; j <= 5; j++) { const u = j / 5, along0 = u < 0.75 ? lerp3(lerp3(L.top, L.knee, 0.15), L.knee, u / 0.75) : add(L.knee, mul([0, 0, -1], ((u - 0.75) / 0.25) * (3.4 + 1.6 * hash(i, k, 52)) * S)), r = (hind ? 5.9 : 5.0) * S * (1 - 0.42 * u), p = floor(add(add(along0, mul(o0, r)), mul(drift, 0.35 * u * u)), 6), w = 2.5 * S * (u < 0.7 ? 1 : 1 - 0.6 * ((u - 0.7) / 0.3)), ac = norm(cross(d1, o0)); rows.push([at3(p, ac, w), at3(p, o0, 1.1 * S), at3(p, ac, -w)]); }
      b.loft(`${n}k${k}`, WL[(i + k) % 4], rows, { open: true, dk: (_q, j) => (j ? -0.09 : 0.03) });
    }
    b.loft(`${n}b`, hide2, along([{ p: at3(L.knee, d2, -1.0 * S), x: 2.5 * S, y: 2.2 * S }, { p: at3(L.knee, d2, 1.8 * S), x: 2.1 * S, y: 1.9 * S }, { p: lerp3(L.knee, L.fet, 0.7), x: 1.6 * S, y: 1.5 * S }, { p: L.fet, x: 2.0 * S, y: 1.8 * S }], r2, 8, 20), { cap: [true, true] });
    // (iron down its shank, a spike at the knee, his rune's stroke on it)
    b.loft(`${n}g`, iron, along([{ p: at3(L.knee, d2, 1.4 * S, r2, 0.7 * S), x: 2.7 * S, y: 2.5 * S }, { p: at3(lerp3(L.knee, L.fet, 0.5), r2, 0.5 * S), x: 2.2 * S, y: 2.1 * S }, { p: at3(lerp3(L.knee, L.fet, 0.92), r2, 0.4 * S), x: 2.3 * S, y: 2.2 * S }], r2, 8, 22), { cap: [true, true], dk: (k) => (k ? -0.03 : 0.05) });
    b.loft(`${n}e`, rimI, along([{ p: at3(L.knee, d2, 1.2 * S, r2, 0.7 * S), x: 2.95 * S, y: 2.75 * S }, { p: at3(L.knee, d2, 1.8 * S, r2, 0.7 * S), x: 2.9 * S, y: 2.7 * S }], r2, 8, 22), {});
    b.loft(`${n}s`, iron, along([{ p: at3(L.knee, r2, 2.6 * S, d2, 2 * S), x: 1.2 * S, y: 1.2 * S }, { p: at3(L.knee, r2, 6.0 * S, d2, 0.6 * S), x: 0.2, y: 0.2 }], d2, 5), { cap: [true, true] });
    b.loft(`${n}c`, hide2, along([{ p: L.fet, x: 1.8 * S, y: 1.7 * S }, { p: L.end, x: 1.9 * S, y: 1.8 * S }], r2, 7, 20));
    // (cloven, shod in iron, three spikes out of the shoe)
    const dn = L.down, f = sq(fw, dn), sd = cross(dn, f), sole = at3(L.end, dn, 1.8 * S);
    for (const q of [1, -1]) b.loft(`boarhoof${i}${q}`, iron, along([{ p: at3(at3(L.end, dn, -0.8 * S), sd, q * 1.0 * S), x: 2.0 * S, y: 1.15 * S }, { p: at3(at3(sole, sd, q * 1.45 * S), f, 0.8 * S), x: 3.0 * S, y: 1.4 * S }], f, 7), { cap: [true, true], dk: () => (q > 0 ? 0.05 : -0.05) });
    for (const [fo, si] of [[3.2, 1.3], [3.2, -1.3], [0.4, i % 2 ? -2.8 : 2.8]] as const) { const p = at3(at3(sole, dn, -0.95 * S), f, fo * 0.85 * S, sd, si * 0.9 * S), o = norm(add(mul(f, fo), mul(sd, si))); b.loft(`boarhoof${i}s`, rimI, along([{ p, x: 0.85 * S, y: 0.85 * S }, { p: at3(p, o, 2.6 * S, dn, -0.7 * S), x: 0.15, y: 0.15 }], dn, 4), {}); }
  }

  // ================= ITS ARMOUR: each plate its own curve over the wool, a turned rim, rivets ====================================================================
  const plate = (name: string, x0: number, x1: number, d0: number, d1: number, o0: number, dk: number, wave = 0.5): void => {
    const nx = 5, nd = 4, edgeX = (j: number, v: number): number => x0 + ((x1 - x0) * j) / nx + (v === nd ? 0 : 0), g = (o: number): V3[][] => Array.from({ length: nd + 1 }, (_, i) => Array.from({ length: nx + 1 }, (_z, j) => { const e = Math.abs(j / nx - 0.5) * 2, dd = (d1 - d0) * (i / nd), cut = i === nd ? wave * 9 * e * e * Math.sign(d1 - d0) : 0; return W(edgeX(j, i), d0 + dd - cut, o + 0.7 * Math.sin(Math.PI * (i / nd)) - 0.5 * e * e); }));
    const G = g(o0); b.loft(name, iron, G, { open: true, back: iron, dk: (i, j) => dk + (j === 0 ? 0.05 : j === nx - 1 ? -0.06 : 0) + (i === nd - 1 ? -0.03 : 0) });
    const L = G[nd], U = L.map((p, j) => add(p, mul(norm(sub(p, G[nd - 1][j])), 0.9))), In = L.map((p, j) => lerp3(p, W(x0 + ((x1 - x0) * j) / nx, d1, -0.5), 0.5));
    b.loft(`${name}r`, rimI, [L.map((p, j) => add(p, mul(norm(sub(p, W(x0 + ((x1 - x0) * j) / nx, d1, -3))), 0.45))), U], { open: true, back: rimI }); b.loft(`${name}u`, iron, [U, In], { open: true, back: iron, dk: () => -0.25 });
    for (const j of [0.5, 2.5, 4.5]) { const a = Math.floor(j), p = lerp3(lerp3(G[nd - 1][a], G[nd - 1][a + 1], j - a), lerp3(G[nd][a], G[nd][a + 1], j - a), 0.45), n = norm(sub(p, W(x0 + ((x1 - x0) * j) / nx, d1 * 0.8, -4))); b.block(`${name}v`, rivet, at3(p, n, 0.5), mul(fw, 0.85), mul(norm(cross(n, fw)), 0.85), mul(n, 0.6)); }
  };
  /** A RUNE BURNT IN: a charred edge, the burn in it, a hotter vein down the middle of each stroke while it throbs. */
  const strokes = (name: string, mat: number, c: readonly [number, number], z: number, o: number, q: number, G: readonly (readonly [number, number, number, number])[], wd = 0.62): void => {
    for (const [lay, m1, k, up1] of [['c', dark, 2.0, 0], ['', mat, 1.2, 0.35], ['v', core, 0.62, 0.7]] as const) { if (lay === 'v' && (mat === scar || glow < 0.55)) continue; for (const [a, e, a2, e2] of G) { const O = o + up1, p = W(c[0] + a * z, q * (c[1] - e * z * 5), O), r = W(c[0] + a2 * z, q * (c[1] - e2 * z * 5), O), n = norm(sub(p, W(c[0] + a * z, q * (c[1] - e * z * 5), O - 2))), f = mul(norm(cross(sub(r, p), n)), wd * k), g = mul(f, 0.55), m0 = lerp3(p, r, 0.4), ex = lay === 'c' ? mul(norm(sub(r, p)), 0.9) : [0, 0, 0] as V3, p1 = sub(p, ex), r1 = add(r, ex); b.quad(`${name}${lay}`, m1, add(p1, g), add(m0, f), sub(m0, f), sub(p1, g)); b.quad(`${name}${lay}`, m1, add(m0, f), add(r1, g), sub(r1, g), sub(m0, f)); } }
  };
  const R1 = [[0, -1.8, 0, 1.9], [0, 0.7, 1.4, 1.9], [0, 0.7, -1.4, 1.9], [0, -0.6, 1.4, 0.5], [0, -0.6, -1.4, 0.5]] as const, R2 = [[0, -1.9, 0, 1.9], [-1.3, 1.3, 1.3, -0.2], [1.3, -0.2, -1.3, -1.5]] as const;
  const arm = hotAt(RUNES_OUT.armour), brand = hotAt(RUNES_OUT.brand);
  for (const q of [1, -1]) {
    // (over each shoulder three lapped lames, his rune burning across them)
    plate(`boarplate${q}c`, 17.0, 8.6, q * 64, q * 84, 3.2, -0.05); plate(`boarplate${q}b`, 17.8, 7.8, q * 44, q * 69, 4.0, 0, 0.35); plate(`boarplate${q}a`, 17.0, 8.4, q * 26, q * 49, 4.8, 0.05, 0.35);
    strokes(`boarrune${q}`, arm, [12.7, 58], 2.1, 5.2, q, R1);
    // (over its haunch two)
    plate(`boarrump${q}b`, -13.0, -20.6, q * 34, q * 54, 3.2, -0.04); plate(`boarrump${q}a`, -12.4, -21.2, q * 10, q * 40, 4.0, 0.03, 0.4); strokes(`boarrumprune${q}`, arm, [-16.7, 34], 1.8, 4.9, q, R2);
    // (branded in its flank: the wool burnt away round it, the skin under it dark)
    const cc = W(-6.0, q * 84, 3.0), br = Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * 360 * D, r = 1 + 0.2 * (hash(i, q + 3, 53) - 0.5); return W(-6.0 + 3.5 * Math.cos(a) * r, q * (84 + 17 * Math.sin(a) * r), 2.7); });
    for (let i = 0; i < 11; i++) { const [a, e] = [br[i], br[(i + 1) % 11]]; if (q > 0) b.tri(`boarscar${q}`, hide2, cc, e, a, -0.1); else b.tri(`boarscar${q}`, hide2, cc, a, e, -0.1); }
    strokes(`boarbrand${q}`, brand, [-6.0, 84], 1.7, 3.6, q, R2);
  }
  // --- the saddle: old leather over a fold of its own wool, iron before and behind, a girth; chains to its bit
  { const g = Array.from({ length: 11 }, (_, i) => Array.from({ length: 5 }, (_z, j) => W(4.0 - j * 3.3 + (Math.abs(i - 5) > 3 ? 0.6 * (j % 2) : 0), -48 + i * 9.6, 3.1))); b.loft('boarblanket', leather, g, { open: true, back: leather, dk: (i, j) => (j === 0 || j === 3 ? -0.08 : 0.02) + (i % 2 ? -0.03 : 0) }); }
  for (const q of [1, -1]) b.loft(`boargirth${q}`, leather, [[1.2, 0], [-2.2, 0]].map(([x]) => [70, 88, 106, 126, 146].map((d) => W(x, q * d, 3.4))), { open: true, back: leather, dk: () => -0.05 });
  for (const [n, x, h, w] of [['pommel', 4.6, 5.6, 4.2], ['cantle', -8.8, 7.0, 5.0]] as const) { const c = boarPt(B, [x, 0, 36.4]), q = mul(sideV, w * S), z = mul(up, h * S), f = mul(fw, 1.0 * S), rm: V3[] = [[-1, -0.3], [-0.95, 0.3], [-0.6, 0.8], [0, 1.04], [0.6, 0.8], [0.95, 0.3], [1, -0.3]].map(([a, e]) => add(c, add(mul(q, a), mul(z, e)))); b.loft(`boar${n}`, iron, [rm.map((p) => add(p, f)), rm.map((p) => sub(p, f))], { cap: [true, true] }); b.loft(`boar${n}e`, rimI, [rm.map((p) => add(p, mul(f, 1.15))), rm.map((p) => add(add(p, mul(f, 0.75)), mul(up, 0.5)))], { open: true, back: rimI }); }
  b.loft('boarseat', leather, along([[4, 37.4, 3.4], [-2, 36.8, 4.8], [-8, 37.8, 4.8]].map(([x, z, w]) => ({ p: boarPt(B, [x, 0, z]), x: 1.7 * S, y: w * S })), up, 8, 22), { cap: [true, true] });
  for (const q of [1, -1]) { const H = boarHead(B), a = H.at(15, q * 4.0, -6.4), e = m.fist ?? boarPt(B, [4.6, q * 3.4, 38]), n = 20; for (let i = 0; i <= n; i++) { const u = i / n, p = add(lerp3(a, e, u), [0, 0, -5 * Math.sin(Math.PI * u)]), w = i % 2 ? sideV : up, d = norm(sub(e, a)); b.block(`boarrein${q}${i % 2}`, i % 2 ? rimI : iron, at3(p, sideV, q * 1.2), mul(d, 1.55), mul(w, 0.9), mul(cross(d, w), 0.45), i % 2 ? -0.05 : -0.05); } }

  // ================= ITS HEAD ==========================================================================================================================
  const H = boarHead(B), h = H.at, gape = clamp((-P.low - 14) / 30) * 0.9 + 0.12 * P.breath;
  const HR: readonly (readonly [number, number, number, number])[] = [[-5, 0.8, 8.8, 7.8], [0, 0.6, 9.0, 8.0], [4, -0.4, 7.9, 7.0], [8, -2.2, 6.0, 5.4], [12.5, -4.0, 4.6, 4.2], [17.5, -5.6, 3.8, 3.6], [21, -6.4, 3.8, 3.8]];
  b.loft('boarhead', hide, HR.map(([x, z, hh, w]) => Array.from({ length: 14 }, (_, j) => { const a = (j + 0.5) * (360 / 14) * D, c = Math.cos(a); return h(x, Math.sin(a) * w * (c > 0.3 ? 0.84 : 1), z + c * hh); })), { cap: [true, false], dk: (i, j) => (i === 2 && (j === 2 || j === 11) ? -0.1 : 0) });
  b.loft('boarsnout', snout, [[20.4, 4.0, 4.0], [22.0, 4.4, 4.4], [23.0, 3.8, 3.9], [23.2, 3.0, 3.1]].map(([x, hh, w]) => Array.from({ length: 12 }, (_, j) => { const a = (j + 0.5) * 30 * D; return h(x + 0.6 * Math.cos(a), Math.sin(a) * w, -6.6 + Math.cos(a) * hh); })), { cap: [false, true] });
  for (const q of [1, -1]) b.loft(`boarnostril${q}`, dark, along([{ p: h(22.6, q * 1.6, -6.4), x: 1.5, y: 1.15 }, { p: h(23.6, q * 1.7, -6.4), x: 1.9, y: 1.3 }], H.u, 7), { cap: [true, true] });
  // (its jaw; the dark of its mouth, a row of worn teeth)
  const jw = (x: number, z: number): number => z - gape * 0.34 * Math.max(0, x);
  b.loft('boarjaw', hide2, [[1, -6.8, 3.0, 5.4], [7, -8.4, 2.6, 4.4], [13, -10.0, 2.0, 3.4], [18, -10.9, 1.5, 2.8]].map(([x, z, hh, w]) => Array.from({ length: 8 }, (_, j) => { const a = (j + 0.5) * 45 * D; return h(x, Math.sin(a) * w, jw(x, z) + Math.cos(a) * hh); })), { cap: [true, true] });
  if (gape > 0.2) { b.loft('boarmouth', dark, [[8, -7.6, 1.6, 3.2], [18, -9.0, 1.4, 2.6]].map(([x, z, hh, w]) => Array.from({ length: 6 }, (_, j) => { const a = j * 60 * D; return h(x, Math.sin(a) * w, z - gape * 0.17 * x + Math.cos(a) * hh); })), { cap: [true, true] }); for (const q of [1, -1]) for (let i = 0; i < 4; i++) { const p = h(10.5 + i * 2.0, q * (3.2 - i * 0.22), jw(10.5 + i * 2, -8.2)); b.tri(`boartooth${q}`, tusk, at3(p, H.f, 0.9 * S), at3(p, H.f, -0.8 * S), at3(p, H.u, (1.4 + 0.7 * hash(i, q + 2, 54)) * S), 0); } }
  // (the beard of wool on its jaw, the great ruff of its cheeks and throat)
  const tuft = (name: string, p: V3, e: V3, w: number, out: V3, seed: number, dk: number): void => { const ac = norm(cross(norm(sub(e, p)), out)), rows = [0, 0.35, 0.7, 1].map((u) => { const q = add(add(lerp3(p, e, u), mul(out, 1.4 * Math.sin(Math.PI * u))), mul(drift, 0.3 * u * u)), k = w * [0.75, 1, 0.8, 0.28][Math.round(u * 3)]; return [at3(q, ac, k), at3(q, out, 1.3), at3(q, ac, -k)].map((v) => floor(v)); }); b.loft(name, WL[seed % 4], rows, { open: true, dk: (_r, j) => dk + (j ? -0.09 : 0.03) }); };
  for (let i = 0; i < 6; i++) { const q = i % 2 ? 1 : -1, x = 1 + i * 2.1, p = h(x, q * (4.6 - i * 0.3), jw(x, -8.8)); tuft(`boarchin${i}`, p, add(p, add([0, 0, -(5.5 + 3 * hash(i, 1, 51)) * S * 0.85], mul(fw, -1.8 * S))), 2.2 * S, norm(add(mul(H.l, q), [0, 0, -0.2])), i, -0.03); }
  for (const q of [1, -1]) for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { const p = h(1.0 - r * 3.2 + i * 0.4, q * (7.0 - r * 0.2 - i * 0.15), 5.4 - i * 3.3); tuft(`boarruff${q}${r}${i}`, p, add(p, add(mul(H.f, -(4.2 + 2.2 * hash(i, r, 55)) * S), add(mul(H.l, q * 1.8 * S), mul(H.u, -(3.4 + 2 * hash(i, r + 3, 55)) * S)))), 2.5 * S, norm(add(mul(H.l, q), mul(H.f, 0.3))), i + r * 2, r ? -0.04 : 0.02); }
  // (ears: ragged, laid back, wool at their roots)
  for (const q of [1, -1]) { const fl = (P.flap ?? 0) * 3, a = h(-0.6, q * 4.6, 8.4), e = h(3.0, q * 6.4, 7.0), g = h(0.4, q * 7.0, 5.2), tip = h(-5.4 - fl * 0.6, q * (13.4 + fl * q * 0.4), 11.6 - Math.abs(fl)), nick = h(-2.0, q * (10.6 + fl * q * 0.3), 8.0); b.tri(`boarear${q}`, hide, a, e, tip, 0.06); b.tri(`boarear${q}`, hide2, e, nick, tip, -0.08); b.tri(`boarear${q}`, hide2, e, g, nick, -0.1); b.tri(`boarear${q}`, hide2, g, a, tip, -0.16); }
  // (eyes: small, deep under the iron brow; HIS POWER POURS OUT OF THEM, back over its head in torn tongues)
  const eOn = runeOn(P, RUNES_OUT.eyes), eye = hotAt(RUNES_OUT.eyes, 0.3), pour = hotAt(RUNES_OUT.eyes, -0.05), wet = b.stuff({ ramp: HIDE7, gain: 0.6, lift: -0.02, takes: 0 }), lit = (q: number): boolean => !eyes || eyes[q > 0 ? 1 : 0] > 0;
  for (const q of [1, -1]) {
    b.block(`boarsock${q}`, dark, h(9.8, q * 4.9, 0.9), mul(H.f, 2.7 * S), mul(H.u, 1.9 * S), mul(H.l, 0.7 * S)); b.block(`boareye${q}`, lit(q) ? eye : wet, h(10.1, q * 5.5, 0.9), mul(norm(add(H.f, mul(H.u, 0.25))), 1.6 * S), mul(H.u, 1.0 * S), mul(H.l, 1.0 * S));
    if (eOn && lit(q)) b.block(`boareyec${q}`, core, h(10.4, q * 6.35, 1.0), mul(H.f, 0.8 * S), mul(H.u, 0.45 * S), mul(H.l, 0.5 * S));
    if (eOn && lit(q)) for (let i = 0; i < 3; i++) { const L = (5.5 + 7.5 * clamp(0.3 + pulse * 0.7 + 0.5 * blow)) * S * [1, 0.7, 0.5][i] * (0.85 + 0.3 * Math.sin(t * 21 + i * 2 + q)), p = h(9.4, q * 6.0, 1.2 + i * 0.6), mid = add(p, add(mul(H.f, -L * 0.5), mul(H.u, L * (0.22 + 0.22 * i) + 1.2 * Math.sin(t * 17 + i)))), e = add(p, add(mul(H.f, -L), mul(H.u, L * (0.5 + 0.2 * i)))); b.quad(`boarflare${q}${i}`, i ? pour : eye, at3(p, H.u, 1.2 * S), at3(mid, H.u, 0.95 * S), at3(mid, H.u, -0.4 * S), at3(p, H.u, -0.9 * S)); b.tri(`boarflare${q}${i}`, pour, at3(mid, H.u, 0.95 * S), at3(mid, H.u, -0.4 * S), e); }
  }
  // --- the plate down its brow and snout in three lapped pieces, a keel on it, his runes either side
  const FP: readonly (readonly [number, number, number, number])[] = [[0.6, 9.8, 5.2, 3.0], [5, 8.4, 4.8, 1.9], [6.2, 7.9, 4.4, 1.7], [9.8, 4.9, 3.6, 1.4], [11.0, 4.4, 3.4, 1.3], [15, 1.4, 3.1, 1.9], [18.8, -1.3, 2.9, 2.0]];
  const fpr = (a: number, e: number, o: number): V3[][] => FP.slice(a, e).map(([x, z, w, d]) => [h(x, w, z - d + o), h(x, w * 0.62, z + 0.2 + o), h(x, 0, z + 1.5 + o), h(x, -w * 0.62, z + 0.2 + o), h(x, -w, z - d + o)]);
  for (const [k, a, e, o] of [[0, 4, 7, 0], [1, 2, 5, 0.7], [2, 0, 3, 1.4]] as const) { const G = fpr(a, e, o); b.loft(`boarface${k}`, iron, G, { open: true, back: iron, dk: (_i, j) => (j === 0 || j === 3 ? -0.05 : 0.05) }); const E = G[G.length - 1]; b.loft(`boarface${k}r`, rimI, [E.map((p) => at3(p, H.u, 0.35)), E.map((p) => at3(p, H.f, 0.9, H.u, 0.1))], { open: true, back: rimI }); }
  for (const q of [1, -1]) { b.block(`boarbrow${q}`, rimI, h(9.6, q * 4.6, 3.3), mul(norm(add(H.f, mul(H.u, -0.4))), 3.0 * S), mul(H.l, 0.9 * S), mul(H.u, 0.5 * S)); for (const [x0, z0, x1, z1] of [[9.0, 6.6, 14.2, 3.3], [10.4, 5.6, 10.4, 3.9], [12.8, 4.2, 12.6, 2.4]] as const) { const a = h(x0, q * 2.3, z0 + 0.9), e = h(x1, q * 2.1, z1 + 0.9), s = mul(norm(cross(sub(e, a), H.u)), 0.62); b.quad(`boarfacerune${q}`, arm, add(a, s), add(e, s), sub(e, s), sub(a, s)); } }
  // --- ITS TUSKS: one great pair, out of its lower jaw, out and up and in at the tips; an iron band round the root; his runes cut in them
  const tr = hotAt(RUNES_OUT.tusks);
  for (const q of [1, -1]) {
    const T: readonly (readonly [number, number, number, number])[] = [[13.0, 3.0, -9.0, 2.3], [16.6, 7.6, -10.2, 2.5], [19.4, 12.4, -8.6, 2.4], [20.4, 15.8, -4.0, 2.1], [19.6, 17.0, 2.0, 1.7], [17.8, 16.8, 7.2, 1.2], [15.2, 15.2, 11.6, 0.2]];
    const pt = T.map(([x, y, z, r]) => ({ p: floor(h(x, q * y, jw(x, z))), x: r * S, y: r * S * 0.9 }));
    b.loft(`boartusk${q}`, tusk, along(pt, H.f, 8), { cap: [true, true], dk: (_i, j) => (j % 4 === 0 ? 0.03 : 0) });
    { const i = 1, d = norm(sub(pt[i + 1].p, pt[i - 1].p)); b.loft(`boartuskband${q}`, iron, along([{ p: at3(pt[i].p, d, -1.7), x: pt[i].x + 0.8, y: pt[i].y + 0.8 }, { p: at3(pt[i].p, d, 1.7), x: pt[i].x + 0.8, y: pt[i].y + 0.8 }], H.f, 8), { cap: [true, true] }); }
    for (const i of [2, 3]) { const a = lerp3(pt[i].p, pt[i + 1].p, 0.2), e = lerp3(pt[i].p, pt[i + 1].p, 0.75), o = mul(norm(cross(sub(e, a), H.f)), pt[i].x * 0.98), s = mul(norm(cross(sub(e, a), o)), 0.55); for (const z of [1, -1]) b.quad(`boartuskrune${q}`, tr, add(add(a, mul(o, z * 1.1)), s), add(add(e, mul(o, z * 1.1)), s), sub(add(e, mul(o, z * 1.1)), s), sub(add(a, mul(o, z * 1.1)), s)); }
    b.loft(`boartush${q}`, tusk, along([{ p: h(12.8, q * 3.4, -5.6), x: 1.2 * S, y: 1.1 * S }, { p: h(14.0, q * 5.6, -4.4), x: 1.0 * S, y: 1.0 * S }, { p: h(13.6, q * 6.8, -1.4), x: 0.2, y: 0.2 }], H.f, 6), { cap: [true, true] });
  }
  if (eOn && (lit(1) || lit(-1))) for (const q of [1, -1]) b.glows.push({ a: h(10, q * 7, 0.5), b: h(5, q * 8, 4), r: 7 + 7 * glow, k: 0.8 });
  // --- the stirrups
  if ((P.free ?? 0) < 1) for (const q of [1, -1]) { const top = W(-0.5, q * 58, 3.6), z = stirrup(B, q); b.loft(`boarstrap${q}`, leather, along([{ p: top, x: 1.6, y: 0.8 }, { p: lerp3(top, z, 0.92), x: 1.6, y: 0.8 }], fw, 4, 45), {}); b.block(`boarstirrup${q}`, rimI, add(z, [0, 0, -1.0]), mul(fw, 3.2), mul(sideV, 3.4), mul(up, 0.8)); for (const e of [1, -1]) b.block(`boarstirrup${q}`, iron, at3(add(z, [0, 0, 2.6]), sideV, e * 3.4), mul(fw, 0.8), mul(sideV, 0.7), mul(up, 3.6)); }
}
