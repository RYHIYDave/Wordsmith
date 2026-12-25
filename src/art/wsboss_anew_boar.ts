// THE GREAT WOOLLY BOAR, NOVEMBER'S (art/endless_boss.ts boarBits; the owner: “Maybe a big wooly boar would kinda satisfy the mix of the two”; “Yes, lock them in”; “Yes, it's menacing”), painted richer
// under one light (art/anew_solid.ts), its outline his: a long dark wedge of a head carried low and far forward; a round back highest over the shoulders; ITS WOOL ONE PALE COAT that hangs from the
// spine to the knees like a skirt, long locks lying over one another in tones close together (“The wool looks like scales”; “Are the spikes on the bottom supposed to be icicles?”: never scales, never
// teeth, and no bandages); short thick dark legs, “Spiked hoof plates”; one great lapped plate on each shoulder and one over the haunch, one sign burnt into each; tusks in a wide open curve out of
// the lower jaw; small eyes that pour pink. Its bones and its moves: art/wsboss_anew_moves.ts.
import type { Solid7 } from './anew_solid';
import { along, ramp7 } from './anew_solid';
import { runeOn, RUNES_OUT } from './endless_boss';
import { hash } from './kit';
import { SIGNS } from './wsboss_signs';
import { add, cross, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { HOT7, at3, mixr, sq } from './wsboss_anew';
import { BS, LUMPS, TRUNK, boarDir, boarHead, boarPt, clamp, stirrup } from './wsboss_anew_moves';
import type { BoarN } from './wsboss_anew_moves';

const D = Math.PI / 180;
/** Its wool: a warm grey cream, its tones close together; only its very roots and what hangs under the belly go dark. */
export const WOOL7 = ramp7('#2c2631', '#544b52', '#7a6f6d', '#9d9287', '#bab09f', '#d3cab6', '#ece5d2');
export const FROST7 = ramp7('#5a5c70', '#777a8c', '#979ba8', '#b4bac2', '#ccd3d8', '#e2e8ea', '#f6fafa');
/** Its bare hide, brown black: face, ears, shanks. */
export const HIDE7 = ramp7('#0c080b', '#191116', '#2a1e24', '#40313a', '#5a4850', '#7b676c', '#a8959a');
const BRISTLE7 = ramp7('#0a070a', '#151015', '#241b21', '#372a31', '#4e3f46', '#6b5a60', '#94828a');
/** Blackened iron, old and dented, a cold edge on it. */
export const PLATE7 = ramp7('#09080f', '#14131d', '#22212d', '#343341', '#4d4d5e', '#777a8e', '#bcc2d2');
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
/** How high its back is at (x, y); null past its side. */
function topAt(x: number, y: number): number | null { let hi = -99; for (const [c, z, rx, ry, rz] of LUMPS) { const k = 1 - ((x - c) / rx) ** 2 - (y / ry) ** 2; if (k > 0) hi = Math.max(hi, z + rz * Math.sqrt(k)); } return hi < -90 ? null : hi; }
const val = (x: number, s: number): number => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return hash(i, s, 61) * (1 - k) + hash(i + 1, s, 61) * k; };
/** THE COAT, drawn once in its own room (all of its strands down from the spine, all round it): each strand its places on the body, then how far it hangs. */
interface Strand { body: V3[]; out: V3; hem: number; lock: number; f: number }
let COAT: Strand[] | null = null;
const ROWS = 10, HANG = 5;
function coat(): Strand[] {
  if (COAT) return COAT;
  // (its plan: a long round; its strands leave the spine and run out to it, bent a little back)
  const N = 168, out: Strand[] = [];
  // (where one lock ends and the next begins: 2.4 to 4 lengths broad, no two alike)
  const cuts: number[] = [0]; while (cuts[cuts.length - 1] < 100) cuts.push(cuts[cuts.length - 1] + 2.2 + 1.9 * hash(cuts.length, 3, 62));
  const all = cuts[cuts.length - 1];
  for (let j = 0; j < N; j++) {
    const a = (j / N) * Math.PI * 2, c = Math.cos(a), n = Math.sin(a), ex = Math.sign(c) * Math.abs(c) ** 0.72, ey = Math.sign(n) * Math.abs(n) ** 0.62, end: [number, number] = [-1.4 + (c > 0 ? 21.6 : 21.6) * ex, 8.95 * ey * (1 - 0.13 * Math.max(0, -c))], from = -3 + 15 * c;
    const at = (j / N) * all; let i = 0; while (i + 1 < cuts.length - 1 && cuts[i + 1] <= at) i++;
    const f = (at - cuts[i]) / (cuts[i + 1] - cuts[i]), body: V3[] = []; let z = 24;
    for (let r = 0; r <= ROWS; r++) {
      const u = 1 - (1 - r / ROWS) ** 1.7, x = from + (end[0] - from) * u - 1.6 * u * Math.abs(n) * (0.6 + 0.8 * hash(i, 5, 63)), y = end[1] * u, h = topAt(x, y * 0.985);
      z = h === null ? Math.max(21, z - 1.6) : r ? Math.min(z, h) : h; body.push([x, y, z]);
    }
    out.push({ body, out: norm([ex * 0.55, ey, 0]), hem: 11.2 + 3.2 * hash(i, 7, 64) - 1.7 * Math.sin(Math.PI * f) ** 0.6 + 2.2 * Math.max(0, c) + (Math.abs(n) < 0.5 && c < 0 ? 1.5 : 0), lock: i, f });
  }
  return (COAT = out);
}
export function boarSolid(b: Solid7, B: BoarN, m: BoarStuffs, t: number, pulse: number, eyes?: readonly [number, number], blow = 1): void {
  const P = B.P, ash = Math.round((P.ash ?? 0) * 6) / 6, gr = (r: readonly (readonly [number, number, number])[]): readonly (readonly [number, number, number])[] => mixr(r, ASH7, ash), ph = P.sway * Math.PI * 2, limp = P.limp ?? 0;
  const up = boarDir(B, [0, 0, 1]), sideV = boarDir(B, [0, 1, 0]), fw = boarDir(B, [1, 0, 0]), drift: V3 = m.drift ?? [0, 0, 0], S = BS;
  const W = (x: number, d: number, o = 0): V3 => skinAt(B, x, d, o), floor = (p: V3, h = 1.2): V3 => [p[0], p[1], Math.max(h, p[2])];
  // --- its stuffs
  const frost = b.stuff({ ramp: gr(FROST7), gain: 1.0, lift: 0.1, takes: 0.3 });
  // (strands down each lock, a tone and no more; frost matted in the tips of a few)
  const strand = (u: number, v: number, tone: number): number | readonly [number, number] => { const q = v * 230 + 2.4 * Math.sin(u * 7 + Math.floor(v * 40)), c = Math.floor(q), r = hash(c, Math.floor(u * 5 + 0.8 * hash(c, 1, 40)), 41), L = Math.floor(v * 34); if (u > 0.86 && hash(L, 2, 44) < 0.17 && hash(c, Math.floor(u * 40), 45) < 0.45) return [frost, Math.max(3, Math.min(6, tone + 1))]; return r < 0.17 && tone > 2 ? -1 : r > 0.88 && tone > 1 && tone < 5 ? 1 : 0; };
  const wool = b.stuff({ ramp: gr(WOOL7), gain: 0.92, lift: 0.17, takes: 0.55, whole: 3, paint: strand }), woolIn = b.stuff({ ramp: gr(WOOL7), gain: 0.6, lift: -0.2, takes: 0.3 }), under = b.stuff({ ramp: gr(WOOL7), gain: 0.8, lift: -0.02, takes: 0.4, whole: 3 });
  const hide = b.stuff({ ramp: gr(HIDE7), gain: 1.6, lift: 0.02, edge: true, takes: 0.7, whole: 3, gloss: 0.96, shine: 1, paint: (u, v, tone) => (hash(Math.floor(v * 22 + Math.sin(u * 9)), Math.floor(u * 7), 42) < 0.16 && tone > 1 ? -1 : 0) }), hide2 = b.stuff({ ramp: gr(HIDE7), gain: 1.4, lift: -0.04, edge: true, whole: 3, takes: 0.6 });
  const bristle = b.stuff({ ramp: gr(BRISTLE7), gain: 1.5, lift: 0.0, edge: true, takes: 0.5 }), tusk = b.stuff({ ramp: gr(TUSK7), gain: 1.55, lift: 0.06, edge: true, gloss: 0.93, takes: 0.5, paint: (u, v, tone) => (u < 0.22 ? -1 : hash(Math.floor(u * 11), Math.floor(v * 4), 47) < 0.13 && tone > 1 ? -1 : 0) });
  const iron = b.stuff({ ramp: gr(PLATE7), gain: 1.5, lift: -0.1, gloss: 0.95, shine: 1, edge: true, takes: 0.9, whole: 3, paint: (u, v, tone) => { const r = hash(Math.floor(u * 7 + 0.7 * Math.sin(v * 11)), Math.floor(v * 7), 43); return r < 0.1 ? -1 : r > 0.94 && tone > 1 ? 1 : 0; } }), rimI = b.stuff({ ramp: gr(PLATE7), gain: 1.4, lift: 0.06, takes: 0.8, bold: 1.2 });
  const leather = m.leather, dark = b.stuff({ ramp: gr(HIDE7), gain: 0, lift: -0.4, takes: 0 }), nose = b.stuff({ ramp: gr(HIDE7), gain: 1.7, lift: 0.0, gloss: 0.86, shine: 2, whole: 2, takes: 0.6 }), scar = b.stuff({ ramp: gr(ramp7('#1a1020', '#2a1a2c', '#3a2436', '#4a2e40', '#5a3a4a', '#6a4654', '#7a5460')), gain: 0.5, lift: -0.1, takes: 0.3, bold: 1.4 });
  const glow = clamp(0.25 + 0.75 * pulse + 0.35 * blow), hotAt = (when: number, more = 0): number => { const on = runeOn(P, when); return on ? b.stuff({ ramp: HOT7, gain: 0, lift: -0.1 + 0.22 * clamp(glow * on) + 0.24 * more, takes: 0, glows: true, bold: 1.7 }) : scar; };
  const core = b.stuff({ ramp: HOT7, gain: 0, lift: 0.2 + 0.2 * glow, takes: 0, glows: true, bold: 1.3 });

  // ================= ITS BODY; ITS COAT, one skin from the spine to the hem =====================================================================================
  const NR = 18;
  b.loft('boartrunk', under, TRUNK.map(([x]) => Array.from({ length: NR }, (_, j) => W(x, (j + 0.5) * (360 / NR), -0.4))), { cap: [true, true] });
  {
    const C = coat(), br = 1 + 0.045 * (1 - P.breath), down: V3 = limp > 0.4 ? boarDir(B, [0, 0, -1]) : [0, 0, -1], rows: V3[][] = [];
    for (let r = 0; r <= ROWS + HANG; r++) rows.push(C.map((c) => {
      const s = r <= ROWS ? (r / ROWS) * 0.62 : 0.62 + 0.38 * ((r - ROWS) / HANG), seed = c.lock;
      // (a lock: full in its middle; its body swells toward its end and lies on the next one's root, its ends at heights of their own)
      const lap = (s * 2.1 + hash(seed, 9, 65)) % 1, full = Math.sin(Math.PI * c.f) ** 0.75 * (0.35 + 0.55 * Math.min(1, s * 3)) + 0.5 * lap * Math.min(1, s * 4) * (0.5 + 0.5 * Math.sin(Math.PI * c.f));
      const q = c.body[Math.min(r, ROWS)], o = boarDir(B, c.out);
      let p = boarPt(B, [q[0], q[1] * br, q[2]]), n: V3 = r < ROWS ? norm(add(mul(o, s), mul(up, 0.75 - s))) : o;
      if (r > ROWS) { const k = (r - ROWS) / HANG, L = (q[2] - c.hem) * k, sway = Math.sin(ph + q[0] * 0.25 + seed) * 0.6 * k * k; p = add(p, add(mul(down, L * S * (1 - 0.35 * limp)), add(mul(o, (0.7 * k - 0.5 * k * k) * S), add(mul(fw, (sway - 0.8 * k) * S), mul(drift, 0.75 * k * k * (0.7 + 0.5 * hash(seed, 8, 65))))))); n = o; if (r === ROWS + HANG) n = mul(n, 0.35); }
      return floor(add(p, mul(n, full * 0.42 * S)));
    }));
    b.loft('boarcoat', wool, [...rows].map((r) => [...r, r[0]]), { open: true, back: woolIn, dk: (r, j) => -0.012 * Math.max(0, r - 7) - (r > ROWS + 2 ? 0.05 : 0) + (r < 3 ? 0.03 : 0) + 0.05 * (hash(Math.floor(r / 3), C[Math.min(j, C.length - 1)].lock, 66) - 0.5) });
  }
  // --- THE CREST: dark bristles down its spine, from its poll over the hump and down to its rump, laid back
  const rise = 0.75 + 0.35 * clamp(pulse) + 0.2 * blow, crestZ = (x: number): number => topAt(x, 0) ?? 26;
  for (let i = 0; i < 27; i++) {
    const x = 21 - i * 1.72; if (x < 8.4 && x > -7) continue; if (eyes && x < 16.5) continue;
    const h = (2.2 + 1.3 * hash(i, 5, 50)) * rise * (x < -18 ? 0.75 : 1);
    for (const [k, y] of [[0, 0], [1, 1.5], [2, -1.5]] as const) { const g = h * (k ? 0.72 : 1), z = crestZ(x) + 0.4, L = (dx: number, dy: number, dz: number): V3 => boarPt(B, [x + dx, y + dy, z + dz]), tip = add(L(-2.6, y * 0.25 + (hash(i, k, 52) - 0.5), g), mul(drift, 0.3)); b.tri(`boarmane${k}`, bristle, L(1.5, -1.0, -0.6), L(-1.4, 0, -0.6), tip, 0.05); b.tri(`boarmane${k}`, bristle, L(-1.4, 0, -0.6), L(1.5, 1.0, -0.6), tip, -0.06); }
  }
  { const r = boarPt(B, [-24.6, 0, 27.5]), e = add(r, add(mul(fw, -2.4 * S), add(mul(up, -4.6 * S), mul(sideV, 1.2 * S * Math.sin(ph * 2))))); b.loft('boartail', bristle, along([{ p: r, x: 2.2, y: 2.2 }, { p: lerp3(r, e, 0.5), x: 2.0, y: 2.0 }, { p: e, x: 2.8, y: 2.4 }, { p: floor(add(e, [0, 0, -5])), x: 0.4, y: 0.4 }], sideV, 6), { cap: [true, true] }); }

  // ================= ITS LEGS: short, thick and dark under the skirt, in iron, spiked ===========================================================================
  for (let i = 0; i < 4; i++) {
    const L = B.legs[i], hind = i >= 2, d1 = norm(sub(L.knee, L.top)), r1 = sq(fw, d1), d2 = norm(sub(L.fet, L.knee)), r2 = sq(fw, d2), n = `boarleg${i}`;
    b.loft(`${n}a`, under, along([{ p: at3(L.top, d1, -2 * S), x: (hind ? 4.6 : 4.2) * S, y: 3.8 * S }, { p: lerp3(L.top, L.knee, 0.5), x: 3.7 * S, y: 3.2 * S }, { p: at3(L.knee, d2, 0.4 * S), x: 2.6 * S, y: 2.5 * S }], r1, 10, 18), { cap: [true, true] });
    b.loft(`${n}b`, hide2, along([{ p: at3(L.knee, d2, -1.0 * S), x: 2.5 * S, y: 2.4 * S }, { p: at3(L.knee, d2, 1.8 * S), x: 2.3 * S, y: 2.2 * S }, { p: L.fet, x: 2.1 * S, y: 2.0 * S }], r2, 8, 20), { cap: [true, true] });
    b.loft(`${n}g`, iron, along([{ p: at3(L.knee, d2, 0.8 * S, r2, 0.3 * S), x: 2.7 * S, y: 2.5 * S }, { p: at3(lerp3(L.knee, L.fet, 0.5), r2, 0.2 * S), x: 2.4 * S, y: 2.25 * S }, { p: lerp3(L.knee, L.fet, 0.95), x: 2.2 * S, y: 2.1 * S }], r2, 8, 22), { cap: [true, true], dk: (k) => (k ? -0.03 : 0.05) });
    b.loft(`${n}e`, rimI, along([{ p: at3(L.knee, d2, 0.6 * S, r2, 0.3 * S), x: 2.85 * S, y: 2.65 * S }, { p: at3(L.knee, d2, 1.2 * S, r2, 0.3 * S), x: 2.8 * S, y: 2.6 * S }], r2, 8, 22), {});
    const kw = norm(add(mul(fw, hind ? -1 : 1), mul(d2, -0.7)));
    b.loft(`${n}s`, iron, along([{ p: at3(lerp3(L.knee, L.fet, 0.08), kw, 1.8 * S), x: 1.35 * S, y: 1.35 * S }, { p: at3(lerp3(L.knee, L.fet, 0.08), kw, 6.2 * S), x: 0.2, y: 0.2 }], d2, 5), { cap: [true, true] });
    b.loft(`${n}c`, hide2, along([{ p: L.fet, x: 1.9 * S, y: 1.8 * S }, { p: L.end, x: 2.0 * S, y: 1.9 * S }], r2, 7, 20));
    const dn = L.down, f = sq(fw, dn), sd = cross(dn, f), sole = at3(L.end, dn, 1.8 * S);
    for (const q of [1, -1]) b.loft(`boarhoof${i}${q}`, iron, along([{ p: at3(at3(L.end, dn, -0.9 * S), sd, q * 1.0 * S), x: 1.9 * S, y: 1.05 * S }, { p: at3(at3(sole, sd, q * 1.05 * S), f, 0.7 * S), x: 2.4 * S, y: 1.15 * S }], f, 7), { cap: [true, true], dk: () => (q > 0 ? 0.05 : -0.05) });
    for (const [fo, si] of [[3.2, 1.1], [3.2, -1.1], [0.4, i % 2 ? -2.6 : 2.6]] as const) { const p = at3(at3(sole, dn, -0.95 * S), f, fo * 0.85 * S, sd, si * 0.9 * S), o = norm(add(mul(f, fo), mul(sd, si))); b.loft(`boarhoof${i}s`, rimI, along([{ p, x: 0.95 * S, y: 0.95 * S }, { p: at3(p, o, 2.2 * S, dn, -0.6 * S), x: 0.15, y: 0.15 }], dn, 4), {}); }
  }

  // ================= ITS ARMOUR: a shell over the part it covers, in lapped lames, the wool all round it; ONE SIGN in it, burnt deep ============================
  /** A place on a shell: `a` across, `h` up, both from the middle of the plate `d0`, `o` off it. */
  const shell = (c: V3, r: V3, d0: V3, e1: V3, e2: V3) => (a: number, h: number, o: number): V3 => { const d = norm(add(d0, add(mul(e1, a), mul(e2, h)))); return boarPt(B, [c[0] + d[0] * (r[0] + o), c[1] + d[1] * (r[1] + o), c[2] + d[2] * (r[2] + o)]); };
  const plate = (name: string, at: (a: number, h: number, o: number) => V3, A: number, Hh: number, cuts: readonly number[], sign: string, k: number, z: number, mid: readonly [number, number]): void => {
    const nx = 9;
    for (let l = 0; l + 1 < cuts.length; l++) {
      const [h1, h0] = [cuts[l], cuts[l + 1]], wide = (h: number): number => A * Math.sqrt(Math.max(0.06, 1 - (h / Hh) ** 2)), row = (h: number, o: number): V3[] => Array.from({ length: nx + 1 }, (_, j) => at((-1 + (2 * j) / nx) * wide(h), h - 0.03 * (1 - ((2 * j) / nx - 1) ** 2), o));
      const hi = Math.min(h1, Hh * 0.97) + (l ? 0.07 : 0), lo = Math.max(h0, -Hh * 0.97), G = [row(hi, 1.1), row((hi + lo) / 2, 1.7), row(lo, 2.3)];
      b.loft(`${name}${l}`, iron, G, { open: true, back: iron, dk: (_i, j) => (j < 1 ? 0.05 : j > nx - 2 ? -0.06 : 0) - l * 0.02 });
      b.loft(`${name}${l}r`, rimI, [row(lo + 0.035, 2.45), row(lo, 2.45)], { open: true, back: rimI }); b.loft(`${name}${l}u`, dark, [row(lo, 2.3), row(lo - 0.02, 0.8)], { open: true, back: dark });
      for (const j of [0.09, 0.91]) { const p = at((-1 + 2 * j) * wide((hi + lo) / 2), (hi + lo) / 2 - 0.05, 2.6), n = norm(sub(p, at((-1 + 2 * j) * wide((hi + lo) / 2), (hi + lo) / 2 - 0.05, 0))); b.block(`${name}v`, rimI, at3(p, n, 0.4), mul(fw, 1.0), mul(norm(cross(n, fw)), 1.0), mul(n, 0.7), 0.12); }
    }
    for (const [lay, m1, w, o] of [['c', dark, 2.2, 2.9], ['', hotAt(RUNES_OUT.armour), 1.35, 3.15], ['v', core, 0.62, 3.4]] as const) { if (lay === 'v' && !runeOn(P, RUNES_OUT.armour)) continue; for (const [x0, y0, x1, y1] of SIGNS[sign]) for (let i = 0; i < 5; i++) { const u0 = i / 5 - (i ? 0.03 : lay === 'c' ? 0.12 : lay ? -0.1 : 0.03), u1 = (i + 1) / 5 + (i < 4 ? 0.03 : lay === 'c' ? 0.12 : lay ? -0.1 : 0.03), X = (u: number): number => mid[0] + (x0 + (x1 - x0) * u) * z * k * 0.9, Y = (u: number): number => mid[1] + (y0 + (y1 - y0) * u) * z, p = at(X(u0), Y(u0), o), q = at(X(u1), Y(u1), o), n = norm(sub(p, at(X(u0), Y(u0), 0))), s0 = mul(norm(cross(sub(q, p), n)), w); b.quad(`${name}sign${lay}`, m1, add(p, s0), add(q, s0), sub(q, s0), sub(p, s0)); } }
  };
  for (const q of [1, -1]) { const d0 = norm([0.42, q * 0.8, 0.42]), e1 = norm(cross([0, 0, 1], d0)), e2 = cross(d0, e1); plate(`boarplate${q}`, shell([9, 0, 27], [10.5, 10.2, 11.2], d0, e1, e2), 1.0, 1.02, [1.02, 0.36, -0.3, -1.02], 'word', 1, 0.62, [0.06, 0.02]); }
  { const d0 = norm([-0.55, 0, 0.83]), e1: V3 = [0, -1, 0], e2 = norm(cross(d0, e1)); plate('boarrump', shell([-15, 0, 24], [8.2, 8.4, 8.4], d0, e1, e2[0] > 0 ? e2 : mul(e2, -1)), 1.0, 0.95, [0.8, 0.1, -0.95], 'gate', 1, 0.42, [0, -0.28]); }
  // --- the saddle: old leather on the hump, a violet cloth in rags under it, iron before and behind, a girth
  { const g = Array.from({ length: 11 }, (_, i) => Array.from({ length: 5 }, (_z, j) => { const y = -9.0 + i * 1.8, x = 6.4 - j * 2.7; return boarPt(B, [x, y, (topAt(x, y) ?? 27.5) + 1.7 - (Math.abs(i - 5) > 4 ? 0.8 * (j % 2) : 0)]); })); b.loft('boarblanket', leather, g, { open: true, back: leather, dk: (i, j) => (j === 0 || j === 3 ? -0.08 : 0.02) + (i % 2 ? -0.03 : 0) }); }
  for (const [n, x, h, w] of [['pommel', 7.2, 3.4, 2.8], ['cantle', -4.8, 4.2, 4.2]] as const) { const c = boarPt(B, [x, 0, (topAt(x, 0) ?? 34) + 1]), q = mul(sideV, w * S), z = mul(up, h * S), f = mul(fw, 0.9 * S), rm: V3[] = [[-1, -0.3], [-0.95, 0.3], [-0.6, 0.8], [0, 1.04], [0.6, 0.8], [0.95, 0.3], [1, -0.3]].map(([a, e]) => add(c, add(mul(q, a), mul(z, e)))); b.loft(`boar${n}`, iron, [rm.map((p) => add(p, f)), rm.map((p) => sub(p, f))], { cap: [true, true] }); }
  b.loft('boarseat', leather, along([[7, 38.3, 3.0], [1, 37.4, 4.6], [-5, 36.4, 4.4]].map(([x, z, w]) => ({ p: boarPt(B, [x, 0, z]), x: 1.6 * S, y: w * S })), up, 8, 22), { cap: [true, true] });

  // ================= ITS HEAD: a long bare wedge, low and far forward ===========================================================================================
  const H = boarHead(B), h = H.at, gape = clamp((-P.low - 14) / 30) * 0.9 + 0.1 * P.breath;
  const HR: readonly (readonly [number, number, number, number])[] = [[-3, 0, 6.4, 6.4], [2, -0.5, 7.6, 7.2], [5, -1.5, 7.2, 6.6], [8, -2.8, 6.4, 5.8], [11, -4.2, 5.4, 4.9], [14, -5.4, 4.6, 4.2], [17, -6.5, 3.8, 3.6], [20, -7.3, 3.2, 3.1]];
  b.loft('boarhead', hide, HR.map(([x, z, hh, w], i) => Array.from({ length: 14 }, (_, j) => { const a = (j + 0.5) * (360 / 14) * D, c = Math.cos(a), cheek = i > 1 && i < 5 && Math.abs(Math.sin(a)) > 0.8 ? 1.07 : 1; return h(x, Math.sin(a) * w * cheek * (c > 0.35 ? 0.8 : 1), z + c * hh); })), { cap: [true, true] });
  // (its nose: small, dark and wet, cut off aslant)
  b.loft('boarsnout', nose, [[19.6, 3.2, 3.1, 0], [21.4, 3.1, 3.1, 0.5], [21.9, 2.5, 2.5, 0.5]].map(([x, hh, w, sl]) => Array.from({ length: 10 }, (_, j) => { const a = (j + 0.5) * 36 * D; return h(x - sl * 1.8 * Math.cos(a), Math.sin(a) * w, -7.5 + Math.cos(a) * hh); })), { cap: [false, true] });
  for (const q of [1, -1]) b.block(`boarnostril${q}`, dark, h(21.9, q * 1.15, -7.6), mul(H.f, 0.5 * S), mul(H.l, 0.5 * S), mul(H.u, 0.75 * S));
  const jw = (x: number, z: number): number => z - gape * 0.34 * Math.max(0, x);
  b.loft('boarjaw', hide2, [[1, -5.4, 3.2, 5.0], [6, -8.0, 3.0, 4.6], [11, -9.6, 2.5, 4.4], [15.5, -10.4, 2.1, 3.6], [18.5, -10.4, 1.4, 2.4]].map(([x, z, hh, w]) => Array.from({ length: 8 }, (_, j) => { const a = (j + 0.5) * 45 * D; return h(x, Math.sin(a) * w, jw(x, z) + Math.cos(a) * hh); })), { cap: [true, true] });
  if (gape > 0.25) { b.loft('boarmouth', dark, [[8, -7.6, 1.6, 3.2], [18, -9.0, 1.4, 2.6]].map(([x, z, hh, w]) => Array.from({ length: 6 }, (_, j) => { const a = j * 60 * D; return h(x, Math.sin(a) * w, z - gape * 0.17 * x + Math.cos(a) * hh); })), { cap: [true, true] }); }
  // (its ears: two dark points)
  for (const q of [1, -1]) { const fl = P.flap ?? 0, a = h(-1.2, q * 3.0, 6.4), e = h(2.6, q * 5.0, 5.4), g = h(0.0, q * 6.2, 3.4), tip = h(-3.0, q * (7.6 - 2.4 * fl * q), 9.6 + 0.8 * Math.abs(fl)); b.tri(`boarear${q}`, hide, a, e, tip, 0.08); b.tri(`boarear${q}`, hide2, e, g, tip, -0.05); b.tri(`boarear${q}`, hide2, g, a, tip, -0.16); }
  // (one small burning eye a side, under the iron; ITS LIGHT STREAMS BACK over the head)
  const eOn = runeOn(P, RUNES_OUT.eyes), eye = hotAt(RUNES_OUT.eyes, 0.6), pour = hotAt(RUNES_OUT.eyes, 0.1), wet = b.stuff({ ramp: HIDE7, gain: 0.6, lift: -0.02, takes: 0 }), lit = (q: number): boolean => !eyes || eyes[q > 0 ? 1 : 0] > 0;
  for (const q of [1, -1]) {
    b.block(`boarsock${q}`, dark, h(8.6, q * 5.0, -1.0), mul(H.f, 2.0 * S), mul(H.u, 1.35 * S), mul(H.l, 0.7 * S)); b.block(`boareye${q}`, lit(q) ? eye : wet, h(8.9, q * 5.5, -1.0), mul(H.f, 1.15 * S), mul(H.u, 0.75 * S), mul(H.l, 0.8 * S));
    if (eOn && lit(q)) { b.block(`boareyec${q}`, core, h(9.1, q * 6.0, -0.95), mul(H.f, 0.6 * S), mul(H.u, 0.38 * S), mul(H.l, 0.55 * S), 0.1);
      for (let i = 0; i < 3; i++) { const L = (4.5 + 6.5 * clamp(0.3 + pulse * 0.7 + 0.5 * blow)) * S * [1, 0.68, 0.45][i] * (0.85 + 0.3 * Math.sin(t * 21 + i * 2 + q)), p = h(8.0, q * 6.1, -0.8 + i * 0.5), mid = add(p, add(mul(H.f, -L * 0.5), mul(H.u, L * (0.2 + 0.2 * i) + 1.2 * Math.sin(t * 17 + i)))), e = add(p, add(mul(H.f, -L), mul(H.u, L * (0.42 + 0.2 * i)))); b.quad(`boarflare${q}${i}`, i ? pour : eye, at3(p, H.u, 0.7 * S), at3(mid, H.u, 0.5 * S), at3(mid, H.u, -0.25 * S), at3(p, H.u, -0.5 * S)); b.tri(`boarflare${q}${i}`, pour, at3(mid, H.u, 0.5 * S), at3(mid, H.u, -0.25 * S), e); } }
  }
  const ironF = b.stuff({ ramp: gr(PLATE7), gain: 1.5, lift: -0.2, gloss: 0.96, shine: 1, edge: true, takes: 0.9, whole: 3, paint: (u, v, tone, q) => { const r = hash(Math.floor((q[0] + q[2]) * 0.22), Math.floor(v * 9), 48); return r < 0.18 ? -1 : r > 0.9 && tone > 1 ? 1 : 0; } });
  // --- the plate down its brow and snout: three broad planes; the spike out of its brow
  const FP: readonly (readonly [number, number, number])[] = [[0.6, 8.0, 5.2], [6.6, 5.0, 4.6], [6.2, 5.6, 4.9], [12.2, 0.4, 3.7], [11.8, 1.0, 4.0], [18.2, -3.0, 2.8]];
  for (const k of [2, 1, 0]) { const G = FP.slice(k * 2, k * 2 + 2).map(([x, z, w]) => [h(x, w, z - 1.7), h(x, w * 0.5, z), h(x, 0, z + 0.7), h(x, -w * 0.5, z), h(x, -w, z - 1.7)]); b.loft(`boarface${k}`, ironF, G, { open: true, back: iron, dk: (_i, j) => [0.03, 0.05, -0.02, -0.06][j] }); const E = G[1]; b.loft(`boarface${k}r`, rimI, [E.map((p) => at3(p, H.f, -0.7, H.u, 0.35)), E.map((p) => at3(p, H.u, 0.3))], { open: true, back: rimI }); }
  b.loft('boarhorn', iron, along([{ p: h(2.6, 0, 7.4), x: 1.9 * S, y: 1.8 * S }, { p: h(4.8, 0, 10.0), x: 1.2 * S, y: 1.15 * S }, { p: h(7.0, 0, 13.0), x: 0.2, y: 0.2 }], H.l, 7), { cap: [true, true] });
  // --- ITS TUSKS: one great pair, in a wide open curve out of the lower jaw; iron at the root
  for (const q of [1, -1]) {
    const T: readonly (readonly [number, number, number, number])[] = [[14.6, 3.0, -9.6, 2.1], [17.4, 5.0, -9.6, 2.15], [19.7, 6.6, -7.2, 2.0], [20.7, 7.7, -3.0, 1.65], [19.7, 8.1, 1.0, 1.2], [17.7, 7.6, 3.8, 0.7], [15.8, 6.8, 5.2, 0.15]];
    const pt = T.map(([x, y, z, r]) => ({ p: floor(h(x, q * y, jw(x, z) + (z > -8 ? gape * 1.5 : 0))), x: r * S, y: r * S * 0.92 }));
    b.loft(`boartusk${q}`, tusk, along(pt, H.f, 8), { cap: [true, true], dk: (_i, j) => (j % 4 === 0 ? 0.03 : 0) });
    { const d = norm(sub(pt[2].p, pt[0].p)); b.loft(`boartuskband${q}`, iron, along([{ p: at3(pt[1].p, d, -1.3), x: pt[1].x + 0.7, y: pt[1].y + 0.7 }, { p: at3(pt[1].p, d, 1.3), x: pt[1].x + 0.7, y: pt[1].y + 0.7 }], H.f, 8), { cap: [true, true] }); }
  }
  if (eOn && (lit(1) || lit(-1))) for (const q of [1, -1]) b.glows.push({ a: h(10, q * 7, 0), b: h(4, q * 8, 2), r: 6 + 6 * glow, k: 0.7 });
  // --- the stirrups, outside the wool
  if ((P.free ?? 0) < 1) for (const q of [1, -1]) { const top = boarPt(B, [1, q * 8.4, 34.6]), z = stirrup(B, q); b.loft(`boarstrap${q}`, leather, along([{ p: top, x: 1.5, y: 0.8 }, { p: lerp3(top, z, 0.92), x: 1.5, y: 0.8 }], fw, 4, 45), {}); b.block(`boarstirrup${q}`, rimI, add(z, [0, 0, -1.0]), mul(fw, 3.0), mul(sideV, 3.0), mul(up, 0.8)); for (const e of [1, -1]) b.block(`boarstirrup${q}`, iron, at3(add(z, [0, 0, 2.6]), sideV, e * 3.0), mul(fw, 0.8), mul(sideV, 0.7), mul(up, 3.4)); }
}
