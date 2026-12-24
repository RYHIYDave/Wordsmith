// THE WARPED WORDSMITH PAINTED ANEW, the last boss of endless mode, on his boar and on foot. A solid of flat pieces under one light (art/anew_solid.ts). How he
// moves: art/wsboss_anew_moves.ts. His boar: art/wsboss_anew_boar.ts. The bake: tools/wsboss_anew_bake.ts. In the game behind WSBOSS_ANEW, off.
// THE OWNER'S OWN WORDS OF HIM, kept: “a warped runesmith”, “A new runesmith of his own”; “Maybe a big wooly boar would kinda satisfy the mix of the two”; “I don’t
//   want the wordsmith to be huge, at least at the start ... I think he’s a little taller than the hero”; “His burning rune-staff held high (Recommended)” is what he
//   is known by; “Never kindly, never the Old Skald (Recommended)”; of the boar “Maybe some armor, pink energy pulsing out of its eyes and runes”, “Spiked hoof
//   plates”; “I see his staff swapping hands.  It’s gonna have to get unmirrored at some point”; of his shade “I like the old shade better”; his death: he “implodes in pink
//   energy that dissipates into tiny runes that blink out until nothing is left”; the boar's: “like he turns to ash after the rune power seeps out of him”.
// HE IS A SMITH: broad, old, bent from the saddle; long white hair, a beard singed short on his right, on his left a plait to his belt with iron rings; an iron band on
//   his brow, its stone cracked and burning; his order's cloak gone to violet rags. What he holds high is A SMITH'S LONG TONGS WITH A BURNING RUNE-STONE IN THEIR JAW. From
//   the right elbow down he is black iron, an anvil's horn for a knuckle.
// HIS SKIN IS CRACKED LIKE IRON COOLED TOO FAST, AND IN THE CRACKS HIS WORDS BURN. Before he speaks one they do what it does: Power swells them, Flame runs up them,
//   Frost turns them white and smokes, Lightning jumps in them, Poison weeps out of them. HIS BODY IS THE WARNING.
// WHAT HE TOOK FROM THOSE WHO FELL: a knight's shoulder plate, a hunter's empty quiver, a mage's dead crystal, a fighter's wrapped fist nailed to the boar's armour. Dead
//   grey-blue, never glowing, never cyan.
import { Px, rgba } from '../engine/px';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { RGB } from './anew_solid';
import { DEATH, SHADE, deathGrains, implodeAt, overwhelmAt, wsSmooth as sm } from './endless_boss';
import { edge, hash } from './kit';

import { stage } from './skin';
import type { PaintView, Stage } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { Skeleton, V3 } from './skeleton';
import { APRON, TAU, TONGS, WN_BODY, boarHead, clamp, momentAt, wordIn } from './wsboss_anew_moves';
import type { WnFrame, Word } from './wsboss_anew_moves';
import { boarSolid } from './wsboss_anew_boar';
import { great } from './wsboss_look';

const B0 = WN_BODY, D = Math.PI / 180, TAU2 = Math.PI * 2;

// --- seven tones each, darkest first ----------------------------------------------------------------------------------------------------------------------
const FLESH7 = ramp7('#120a20', '#261430', '#44243c', '#6a3c48', '#966054', '#c08e6c', '#e6c69e');
export const IRON7 = ramp7('#030309', '#070813', '#0c0f1f', '#141a30', '#27334f', '#6480a8', '#d4e8fa');
export const RAG7 = ramp7('#140a24', '#22123a', '#361e54', '#4e3070', '#6a478c', '#8a66aa', '#b294cc');
export const LEATHER7 = ramp7('#08050d', '#120a13', '#20111b', '#341c23', '#4e2c2b', '#6e4437', '#966a52');
export const BOOT7 = ramp7('#0e0c18', '#1a1626', '#2c2434', '#443644', '#665056', '#92766e', '#c4a890');
const CLOTH7 = ramp7('#100c20', '#1c1632', '#2e2648', '#443a60', '#5e527a', '#7e7298', '#aaa0bc');
const HAIR7 = ramp7('#241c46', '#3c3462', '#625a88', '#9a94b2', '#d0cad4', '#f2ece2', '#ffffff');
const CHAR7 = ramp7('#120c22', '#221830', '#3a2a3a', '#584244', '#7a6058', '#9c8474', '#c4ae98');
export const DEAD7 = ramp7('#0a0c1c', '#121830', '#1c2642', '#2c3c5c', '#465c7c', '#7894ae', '#bcd4e2');
export const SLATE7 = ramp7('#16143a', '#2a2856', '#443f70', '#66608a', '#8e88a8', '#bab6c8', '#e8e6ec');
const PALE7 = ramp7('#3a3460', '#5a5278', '#847a94', '#b0a6b0', '#d6cec8', '#f0ebe0', '#ffffff');
/** What burns in him: his own pink to gold; and each word's own colour. */
export const HOT7 = ramp7('#4a0c40', '#8a1258', '#cc246e', '#ff4f8a', '#ff8c7a', '#ffc878', '#fff4c0');
export const WORD7: Record<Word, readonly RGB[]> = {
  power: ramp7('#3a0818', '#7a0e24', '#c01a30', '#f43c44', '#ff7662', '#ffbc9c', '#fff2e2'), flame: ramp7('#4a1008', '#8a2208', '#d04608', '#ff7c10', '#ffb02a', '#ffde60', '#fff8c8'),
  frost: ramp7('#24346e', '#4068b4', '#74a8e6', '#aed6f6', '#dcf0fc', '#f6fbff', '#ffffff'), lightning: ramp7('#5a2c08', '#a26612', '#e2ac1a', '#ffe232', '#fff268', '#fffab4', '#ffffff'),
  poison: ramp7('#142a08', '#2c5410', '#52881a', '#8ec422', '#bae434', '#def674', '#f8ffc4'),
};
/** THE ONE FIRE: his stone, his crack, his eyes; and its light on all of him, in five steps from white gold to deep red. */
export const FIRE1 = ramp7('#3a0a20', '#8a1430', '#d8303a', '#ff6a34', '#ffb044', '#ffe08a', '#fffbe6');
export const LAMP5 = ramp7('#4c0c1a', '#9c2212', '#e65c14', '#ffa834', '#ffeeb4');
export const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => { let p = add(c, mul(x, a)); if (y) p = add(p, mul(y, b)); if (z) p = add(p, mul(z, d)); return p; };
export const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
export const mixr = (a: readonly RGB[], z: readonly RGB[], k: number): readonly RGB[] => (k <= 0 ? a : a.map((c, i) => c.map((v, j) => Math.round(v + (z[i][j] - v) * k)) as unknown as RGB));

// --- THE CRACKS: lines on a skin, by degrees round it (0 before him, + to his left) and how far up it (0 to 1) -------------------------------------------------
type Line = readonly (readonly [number, number])[];
// (ONE GREAT CRACK, from his left eye down through his cheek and his chest)
const CHEST: readonly Line[] = [[[34, 1.02], [20, 0.88], [31, 0.74], [12, 0.6], [22, 0.44], [4, 0.28], [10, 0.12]], [[31, 0.74], [48, 0.68]], [[12, 0.6], [-6, 0.53]]];
const ARM: readonly Line[] = [];
const VEIN: readonly Line[] = [[[20, 0], [48, 0.22], [14, 0.46], [40, 0.72], [18, 1]], [[48, 0.22], [96, 0.4], [120, 0.7]], [[200, 0.05], [172, 0.35], [206, 0.62], [180, 1]], [[14, 0.46], [-30, 0.6], [-52, 0.9]]];
const FACE: readonly Line[] = [[[29, 0.56], [36, 0.42], [27, 0.3], [35, 0.14], [30, 0]]];
/** Which way a line of the cracks is nearest: how far, and where along all of it. */
function nearest(L: readonly Line[], deg: number, h: number, ra: number, rh: number): [number, number] {
  let best = 1e9, where = 0, n = 0;
  for (const l of L) for (let i = 0; i + 1 < l.length; i++, n++) {
    const wrap = (d: number): number => ((d + 540) % 360) - 180, ax = wrap(l[i][0] - deg) * ra, ay = (l[i][1] - h) * rh, bx = ax + wrap(l[i + 1][0] - l[i][0]) * ra, by = (l[i + 1][1] - h) * rh, dx = bx - ax, dy = by - ay;
    const u = clamp(-(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)), d = Math.hypot(ax + dx * u, ay + dy * u);
    if (d < best) { best = d; where = n + u; }
  }
  return [best, where];
}
export interface Told { /** Out: not painted. */ noBoar?: boolean; /** The entrance's own things in his hands. */ more?: (b: Solid7, s: Skeleton, hot: number, iron: number, leather: number) => void; noTongs?: boolean; /** His shade: only he. */ shade?: boolean; near?: boolean; /** His arms and breast run with fire (0 to 1; the drawn fight). */ veins?: number }
export interface Built { b: Solid7; hot: number; heart: V3; stone: V3 }

/** THE TONGS: two reins held shut in his fist, the rivet, two bent jaws, and in them a slab of slate broken at one corner, its great rune burning on both faces. */
export function tongs(b: Solid7, iron: number, slate: number, hot: number, H: { butt: V3; up: V3; head: V3 }, across: V3, open = 0, stone = true): void {
  const u = H.up, x = sq(across, u), y = cross(u, x), rivet = at3(H.head, u, -13);
  for (const q of [1, -1]) {
    const p0 = H.butt, L = TONGS - 13;
    b.loft(`rein${q}`, iron, along([[0, 2.6], [0.08, 2.1], [0.4, 1.5], [0.8, 1.4], [1, 1.5]].map(([k, o]) => ({ p: at3(at3(p0, u, L * k), x, q * (o + open * 6 * (1 - k))), x: 1.5, y: 1.4 })), x, 6), { cap: [true, true], dk: () => (q > 0 ? 0.04 : -0.05) });
    // (the jaw: out round the stone, and in over its shoulder)
    b.loft(`jaw${q}`, iron, along([[0, 1.5, 1.6], [2.0, 4.6, 1.9], [5.0, 8.0, 1.9], [9.0, 8.8, 1.7], [12.0, 7.6, 1.3], [13.4, 6.2, 0.7]].map(([up, o, r]) => ({ p: at3(at3(rivet, u, up), x, q * (o + open * 4)), x: r, y: r * 1.25 })), y, 6), { cap: [true, true] });
  }
  b.ball('rivet', iron, at3(rivet, u, 0.4), mul(x, 2.9), mul(y, 2.7), mul(u, 2.7), 4, 8, 0.05);
  b.ball('buttend', iron, H.butt, mul(x, 3.4), mul(y, 1.6), mul(u, 1.7), 4, 6);
  if (!stone) return;
  const c = at3(H.head, u, 1.5), RIM: readonly (readonly [number, number])[] = [[-4.4, -7.6], [3.8, -7.9], [6.6, -3.4], [6.9, 4.4], [3.4, 8.8], [1.2, 6.6], [-2.6, 9.6], [-6.8, 5.2], [-6.5, -3.6]];
  const f = (d: number, k: number): V3[] => RIM.map(([a, e]) => at3(at3(c, x, a * k), u, e * k, y, d));
  b.loft('stone', slate, [f(-4.4, 0.8), f(-3.2, 1), f(3.2, 1), f(4.4, 0.8)], { cap: [true, true], dk: (_i, j) => (j % 3 === 0 ? 0.06 : j % 3 === 1 ? -0.05 : 0) });
  // (the rune: a stave with two arms and a fork; and the crack it burst)
  const S: readonly (readonly [number, number, number, number, number])[] = [[0, -6.2, 0, 6.6, 1.15], [0, 2.4, -4.6, 6.6, 1.0], [0, 2.4, 4.4, 6.0, 1.0], [0, -2.2, -4.9, 1.4, 1.0], [0, -2.2, 4.9, 1.6, 1.0]];
  for (const q of [1, -1]) for (const [x0, y0, x1, y1, w] of S) {
    const a = at3(at3(c, x, x0), u, y0, y, q * 4.8), e = at3(at3(c, x, x1), u, y1, y, q * 4.8), s = mul(norm(cross(sub(e, a), y)), w);
    b.quad('rune', hot, add(a, s), add(e, s), sub(e, s), sub(a, s));
  }
  // (and on its two narrow sides, over the jaws, the rune's fork)
  for (const q of [1, -1]) for (const [y0, z0, y1, z1] of [[0, 0.4, 0, 6.2], [0, 1.6, -2.4, 5.2], [0, 1.6, 2.4, 5.2]] as const) { const a = at3(at3(c, x, q * 7.3), u, z0, y, y0), e = at3(at3(c, x, q * (q > 0 ? 7.0 : 6.9)), u, z1, y, y1), s = mul(norm(cross(sub(e, a), x)), 0.9); b.quad('rune', hot, add(a, s), add(e, s), sub(e, s), sub(a, s)); }
}
/** A fist closed round a bar: the bar's way `up`, his forearm's way `fore`. */
function grip(b: Solid7, name: string, m: number, at: V3, up: V3, fore: V3, side: number, k: number): void {
  const o = sq(fore, up), w = cross(up, o);
  b.loft(`${name}p`, m, [ring(at3(at, o, -3.4 * k), mul(w, 1.9 * k), mul(up, 2.1 * k), 8, undefined, 22), ring(at3(at, o, -1.6 * k), mul(w, 2.3 * k), mul(up, 2.7 * k), 8, undefined, 22), ring(at3(at, o, 0.6 * k), mul(w, 2.1 * k), mul(up, 2.7 * k), 8, undefined, 22)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const h = (1.95 - 1.3 * i) * k;
    b.loft(`${name}f${i}`, m, along([at3(at3(at, up, h), o, -0.6 * k, w, -side * 2.5 * k), at3(at3(at, up, h), o, 2.0 * k, w, -side * 2.1 * k), at3(at3(at, up, h), o, 2.7 * k, w, side * 0.6 * k), at3(at3(at, up, h), o, 1.0 * k, w, side * 2.1 * k)].map((p) => ({ p, x: 0.74 * k, y: 0.78 * k })), up, 5), { cap: [true, true], dk: () => (i % 2 ? -0.05 : 0.05) });
  }
  b.loft(`${name}t`, m, along([at3(at3(at, up, 1.0 * k), o, -1.6 * k, w, side * 2.2 * k), at3(at3(at, up, 2.2 * k), o, 0.6 * k, w, side * 2.5 * k), at3(at3(at, up, 2.7 * k), o, 2.2 * k, w, side * 1.4 * k)].map((p) => ({ p, x: 0.8 * k, y: 0.75 * k })), up, 5), { cap: [true, true] });
}
/** An open hand, its fingers half bent as if round a thing not there: the palm toward `n`. */
function claw(b: Solid7, name: string, m: number, w: V3, d: V3, n0: V3, side: number, k: number, curl: number): void {
  const n = sq(n0, d), a = cross(n, d);
  b.loft(`${name}p`, m, [ring(at3(w, d, -0.6 * k), mul(a, 1.5 * k), mul(n, 1.2 * k), 7), ring(at3(w, d, 1.6 * k), mul(a, 2.3 * k), mul(n, 1.3 * k), 7), ring(at3(w, d, 3.6 * k), mul(a, 2.2 * k), mul(n, 1.0 * k), 7)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const s = (i - 1.5) / 1.5, p0 = at3(at3(w, d, 3.2 * k), a, s * 1.75 * k), d1 = norm(at3(d, a, s * 0.34, n, 0.12 + 0.5 * curl)), d2 = norm(at3(d1, n, 0.5 + 1.2 * curl)), L = [2.2, 2.6, 2.5, 2.0][i] * k;
    b.loft(`${name}f${i}`, m, along([{ p: p0, x: 0.72 * k, y: 0.72 * k }, { p: at3(p0, d1, L), x: 0.66 * k, y: 0.66 * k }, { p: at3(at3(p0, d1, L), d2, L * 0.9), x: 0.4 * k, y: 0.4 * k }], n, 5), { cap: [true, true], dk: () => (i % 2 ? 0.05 : -0.05) });
  }
  const t0 = at3(at3(w, d, 0.8 * k), a, side * 1.6 * k);
  b.loft(`${name}t`, m, along([{ p: t0, x: 0.85 * k, y: 0.85 * k }, { p: at3(t0, a, side * 1.6 * k, d, 1.5 * k, n, 0.4 * k), x: 0.75 * k, y: 0.7 * k }, { p: at3(t0, a, side * 1.7 * k, d, 3.0 * k, n, 1.4 * k), x: 0.45 * k, y: 0.45 * k }], n, 5), { cap: [true, true] });
}

/** Him, and his boar under him, as one solid. */
export function build(fr: WnFrame, told: Told = {}): Built {
  const { m, t, M, hung } = fr, { s, held } = M, b = new Solid7(), k = wordIn(m, t), word: Word | null = m.word && k > 0.3 ? m.word : null;
  const dying = m.name === 'death', over = dying ? overwhelmAt(t) : 0, tick = Math.floor(t * 30);
  // (his power: a slow breathing in the saddle; on foot he burns; at each great blow it flares)
  const flare = Math.max(0, ...(m.strike ?? []).map(([, h]) => (t > h - 0.3 && t < h + 0.45 ? Math.min(1, (t - h + 0.3) / 0.25, (h + 0.45 - t) / 0.4) : 0)));
  const spent = m.name === 'spent' ? sm(t / 0.35) * (1 - sm((t - 2.5) / 0.4)) : 0;
  const burn = clamp((m.foot || (m.name === 'fall' && t > 2.4) ? 0.62 : 0.4) + 0.14 * Math.sin((t / 2.4) * TAU) + 0.5 * flare + 0.5 * k + over - 0.62 * spent, 0, 1.6);
  const main = word ? WORD7[word] : FIRE1;
  b.fire = main;
  const dye = (r: readonly RGB[]): readonly RGB[] => (over > 0 ? mixr(r, HOT7, Math.round(Math.min(0.6, over * 0.65) * 5) / 5) : r);
  const hot = b.stuff({ ramp: main, gain: 0, lift: word ? 0.36 : 0.34 + 0.12 * Math.min(1, burn), takes: 0, glows: true, bold: 1.6 }), pink = b.stuff({ ramp: FIRE1, gain: 0, lift: 0.0, takes: 0, glows: true });
  // ---- THE CRACKED SKIN ----
  const skinOf = (L: readonly Line[], ra: number, rh: number, thin: number, seed: number, flip = false) => (u: number, v: number, tone: number): number | readonly [number, number] => {
    const h = flip ? 1 - u : u, deg = v * 360, [d0, w] = nearest(L, deg, h, ra, rh), jag = 0.22 * (hash(Math.floor(w * 9), seed, 71) - 0.5), wide = thin * (1.0 + 0.5 * burn + (word === 'power' ? 0.7 * k * (0.7 + 0.3 * Math.sin(t * 26)) : 0) + 1.9 * over), d = d0 + jag;
    if (d < wide) {
      const core = d < wide * 0.62;
      if (word === 'flame') { const run = (((h * 2.4 - t * 3.4 + w * 0.13) % 1) + 1) % 1; return core ? [hot, run < 0.3 ? 6 : run < 0.55 ? 5 : 4] : [hot, run < 0.4 ? 4 : 2]; }
      if (word === 'lightning') { const on = hash(Math.floor(w * 1.6), tick >> 1, 72 + seed) < 0.28 + 0.4 * k; return on ? [hot, core ? 6 : 5] : [pink, 1]; }
      if (word === 'frost') return core ? [hot, 6] : [hot, 4];
      if (word === 'poison') return core ? [hot, 5] : [hot, 3];
      if (word === 'power') return core ? [hot, 5 + (tick % 4 < 2 ? 1 : 0)] : [hot, 3];
      const warm = 0.5 + 0.5 * Math.sin(w * 1.3 - t * 2.6);
      return burn < 0.12 ? [pink, 0] : core ? [hot, Math.round(3.4 + 2.4 * Math.min(1.1, burn) * (0.45 + 0.55 * warm))] : [pink, 2];
    }
    // (poison weeps down from every crack)
    if (word === 'poison' && !flip) { const c = Math.floor(deg / 9), below = nearest(L, c * 9 + 4, Math.min(1, h + 0.05), ra, rh)[0], drip = ((t * 0.9 + hash(c, seed, 73)) % 1) * 0.22; if (hash(c, seed, 74) < 0.62 && (below < 1.6 || (nearest(L, c * 9 + 4, Math.min(1, h + drip), ra, rh)[0] < 0.9 && Math.abs((deg % 9) - 4.5) < 3))) return [hot, 3]; }
    return d < wide + 0.9 ? -2 : 0;
  };
  const flesh = { ramp: dye(FLESH7), gain: 1.45, lift: -0.09, edge: true, takes: 1, whole: 5 } as const;
  const chest = b.stuff({ ...flesh, paint: skinOf(CHEST, (B0.ribDeep + 1) * D * 1.25, 27, 1.15, 1) }), armS = b.stuff({ ...flesh, paint: (u, v, tone) => { if (told.veins) { const d = nearest(VEIN, v * 360, u, 4.6 * D, 15)[0]; if (d < 0.75 * told.veins) return [hot, d < 0.4 ? 5 : 3]; if (d < 1.5 * told.veins) return -1; } return (Math.floor(v * 10 + 0.8 * Math.sin(u * 5)) % 3 === 0 && tone > 1 ? -1 : 0); } }), plain = b.stuff({ ...flesh, whole: 3 });
  const iron = b.stuff({ ramp: dye(IRON7), gain: 1.5, lift: -0.16, gloss: 0.95, shine: 1, edge: true, takes: 0.85, whole: 4 }), rag = b.stuff({ ramp: dye(RAG7), gain: 1.45, lift: 0.0, edge: true, whole: 4, takes: 0.6 }), ragIn = b.stuff({ ramp: dye(RAG7), gain: 0.9, lift: -0.12, takes: 0.5 });
  const leather = b.stuff({ ramp: dye(LEATHER7), gain: 1.4, lift: 0.0, whole: 4, edge: true, paint: (u, v, tone) => (u > 0.82 && hash(Math.floor(v * 16), 1, 75) < 0.6 ? -1 : hash(Math.floor(u * 9), Math.floor(v * 7), 76) < 0.12 ? -1 : 0) }), leather2 = b.stuff({ ramp: dye(LEATHER7), gain: 1.3, lift: -0.12, edge: true, whole: 3, takes: 0.65 });
  const boot = b.stuff({ ramp: dye(BOOT7), gain: 1.5, lift: 0.02, edge: true, gloss: 0.94, whole: 3 }), cloth = b.stuff({ ramp: dye(CLOTH7), gain: 1.4, lift: 0.04, whole: 4, takes: 0.6 }), hair = b.stuff({ ramp: dye(HAIR7), gain: 1.35, lift: 0.2, edge: true, takes: 0.5, whole: 3 }), char = b.stuff({ ramp: dye(CHAR7), gain: 1.1, lift: 0 }), dead = b.stuff({ ramp: dye(DEAD7), gain: 1.5, lift: -0.27, gloss: 0.96, shine: 2, edge: true, takes: 0.6 }), pale = b.stuff({ ramp: dye(PALE7), gain: 1.2, lift: 0.08, takes: 0.4 }), slate = b.stuff({ ramp: main, gain: 0.8, lift: (M.great ? 0.2 : 0.0) + 0.09 * Math.min(1.2, burn), takes: 0, glows: true });
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips, [ff, fl, fu] = s.face, [uf, ul, uu] = s.upper;
  // ================= HIS BOAR ==========================================================================================================================
  // (its scars burn only as a blow is coming: before each of its own, down the whole of a charge, and as he speaks a word)
  const blow = m.name === 'charge' ? sm((t - 0.1) / 0.3) * (1 - sm((t - 2.3) / 0.3)) : Math.max(k, ...(m.strike ?? []).map(([, h]) => sm((t - h + 0.62) / 0.3) * (1 - sm((t - h - 0.15) / 0.3))), M.boar && ((M.boar.P.limp ?? 0) > 0 || M.eyes) ? 1 : 0);
  if (M.boar && !told.noBoar && !told.shade) boarSolid(b, M.boar, { iron, leather: leather2, pale, dead, fist: held.both > 0.3 || M.great || M.free > 0.5 || (M.boar.P.free ?? 0) > 0 ? undefined : held.grip }, t, M.boar.P.pulse ?? 0.2, M.eyes, blow);

  // ================= HIS LEGS: heavy breeches, iron-shod boots to the knee ===================================================================================
  for (const q of ['L', 'R'] as const) {
    const hip = q === 'L' ? s.hipL : s.hipR, kn = q === 'L' ? s.kneeL : s.kneeR, an = q === 'L' ? s.ankleL : s.ankleR, he = q === 'L' ? s.heelL : s.heelR, to = q === 'L' ? s.toeL : s.toeR, ah = norm(sub(to, he)), r1 = sq(ah, norm(sub(kn, hip))), r2 = sq(ah, norm(sub(an, kn)));
    b.loft(`thigh${q}`, cloth, along([{ p: hip, x: 4.7, y: 4.3 }, { p: lerp3(hip, kn, 0.4), x: 4.6, y: 4.2 }, { p: lerp3(hip, kn, 0.85), x: 3.5, y: 3.3 }, { p: kn, x: 3.3, y: 3.1 }], r1, 7, 25), { cap: [true, true], dk: (_i, j) => (j % 3 === 1 ? -0.07 : 0.02) });
    b.loft(`boot${q}`, boot, along([{ p: lerp3(kn, an, 0.02), x: 3.9, y: 3.7 }, { p: lerp3(kn, an, 0.14), x: 4.2, y: 3.9 }, { p: lerp3(kn, an, 0.42), x: 3.8, y: 3.5, o: -0.5 }, { p: lerp3(kn, an, 0.85), x: 2.7, y: 2.6 }, { p: an, x: 2.7, y: 2.6 }], r2, 7, 25), { cap: [true, true] });
    b.loft(`knee${q}`, iron, [ring(at3(kn, r2, 2.2), mul(cross(r2, [0, 0, 1]), 2.6), [0, 0, 3.0], 6), ring(at3(kn, r2, 4.3), mul(cross(r2, [0, 0, 1]), 1.3), [0, 0, 1.5], 6)], { cap: [true, true] });
    b.loft(`foot${q}`, boot, along([{ p: at3(he, [0, 0, 1], 1.1), x: 2.1, y: 2.2 }, { p: at3(lerp3(he, to, 0.45), [0, 0, 1], 1.3), x: 2.3, y: 2.7 }, { p: at3(to, [0, 0, 1], 0.5), x: 1.6, y: 2.7 }], [0, 0, 1], 7, 25), { cap: [true, true] });
    b.loft(`cap${q}`, iron, along([{ p: at3(lerp3(he, to, 0.74), [0, 0, 1], 0.9), x: 2.15, y: 3.0 }, { p: at3(to, ah, 1.4, [0, 0, 1], 0.2), x: 1.1, y: 2.0 }], [0, 0, 1], 7, 25), { cap: [true, true] });
  }
  // ================= HIS TRUNK: a smith's: the shoulders and the back, the belly fallen in ======================================================================
  const T = (c: V3, f: V3, l: V3, rx: number, ry: number, back = 1): V3[] => ring(c, mul(f, rx), mul(l, ry), 14, (d) => { const c0 = Math.cos(d * D); return c0 < -0.2 ? 1 + (back - 1) * Math.min(1, -c0 * 1.3) : 1; });
  const mid = (a: V3, c: V3): V3 => norm(add(a, c)), rd = B0.ribDeep, rh = B0.ribHalf, top = s.neck;
  b.loft('chest', chest, [
    T(at3(s.pelvis, hu, 2), hf, hl, B0.waistDeep + 1.0, B0.waistHalf + 1.0), T(s.waist, mid(cf, hf), mid(cl, hl), B0.waistDeep + 0.3, B0.waistHalf + 0.6), T(at3(s.ribs, cu, -0.5), cf, cl, rd + 0.6, rh + 0.8, 1.06),
    T(at3(lerp3(s.ribs, top, 0.45), cf, 0.4), mid(cf, uf), mid(cl, ul), rd + 1.9, rh + 2.4, 1.14), T(at3(lerp3(s.ribs, top, 0.78), uf, 0.2), uf, ul, rd + 1.5, B0.shoulderHalf - 1.4, 1.2), T(at3(top, uu, -0.8), uf, ul, rd * 0.72, B0.shoulderHalf * 0.62, 1.3), T(at3(top, uu, 1.8, uf, 0.4), uf, ul, 3.4, 3.8),
  ], { cap: [true, true], dk: (i, j) => (i === 3 && (j === 0 || j === 13) ? -0.06 : i > 2 && j % 4 === 2 ? -0.05 : 0.01) });
  b.loft('neck', chest, along([{ p: at3(top, uu, -1), x: 3.7, y: 3.7 }, { p: at3(s.head, fu, -B0.headR[2] * 0.7, ff, -0.6), x: 3.1, y: 3.1 }], uf, 14, 0));
  // (a broad belt of old leather, and the apron hung from it: scorched, split up the middle, its hem burnt away)
  b.loft('belt', leather2, [ring(at3(s.pelvis, hu, 5.6), mul(hf, B0.waistDeep + 1.6), mul(hl, B0.waistHalf + 1.7), 12, undefined, 15), ring(at3(s.pelvis, hu, 1.4), mul(hf, B0.pelvisDeep + 2.2), mul(hl, B0.pelvisHalf + 1.7), 12, undefined, 15)], {});
  b.loft('seat', cloth, [ring(at3(s.pelvis, hu, 2.2), mul(hf, B0.pelvisDeep + 1.4), mul(hl, B0.pelvisHalf + 1.0), 10), ring(at3(s.pelvis, hu, -2.6), mul(hf, B0.pelvisDeep + 1.0), mul(hl, B0.pelvisHalf + 1.0), 10)], { cap: [true, true] });
  for (const [n, from, to] of [['aprR', 0, 3], ['aprL', 3, APRON - 1]] as const) {
    const rows = hung.apron[0].map((_, r) => Array.from({ length: (to - from) * 2 + 1 }, (_z, j) => { const a = from + j / 2, i = Math.min(APRON - 2, Math.floor(a)), p = lerp3(hung.apron[i][r], hung.apron[i + 1][r], a - i), out = norm(sub([p[0], p[1], 0], [s.pelvis[0], s.pelvis[1], 0])); return at3(p, out, (j % 2 ? 0.9 : -0.1) + (r ? 0.4 : 0.8)); }));
    b.loft(n, leather, rows, { open: true, back: leather2, dk: (_i, j) => (j % 2 ? -0.1 : 0.05) });
  }
  // ================= HIS CLOAK: a yoke over the back of his shoulders, and nine torn strips ====================================================================
  {
    const N = 11, yk = (h: number, o: number, sp: number): V3[] => Array.from({ length: N }, (_, j) => { const a = (sp - (j / (N - 1)) * sp * 2) * D; return at3(at3(top, uf, -Math.cos(a) * (rd * (o > 0.9 ? 1.18 : 0.8) + o) - 0.4, ul, Math.sin(a) * (B0.shoulderHalf + o - (o < 0.5 ? 5 : 0))), uu, h); });
    b.loft('yoke', rag, [yk(3.2, 0.2, 78), yk(1.6, 1.4, 88), yk(-3.4, 2.5, 90), yk(-7.2, 2.2, 84)], { open: true, back: ragIn, dk: (_i, j) => (j % 3 === 1 ? -0.1 : 0.03) });
    hung.rags.forEach((c, i) => {
      const n = c.length - 1, rows = c.map((p, r) => { const u = r / n, tn = norm(sub(c[Math.min(n, r + 1)], c[Math.max(0, r - 1)]), [0, 0, -1]), o = sq(sub(p, lerp3(s.neck, s.waist, 0.5)), tn), ac = cross(tn, o), w = 3.5 * (u < 0.55 ? 1 : 1 - 0.75 * ((u - 0.55) / 0.45) ** 1.3) * (0.85 + 0.3 * hash(i, r, 77)), tear = r === n ? 2.4 * (hash(i, 3, 78) - 0.3) : 0; return [at3(at3(p, tn, tear), ac, -w, o, -0.3), at3(p, o, 1.0), at3(at3(p, tn, -tear * 0.6), ac, w, o, -0.3)]; });
      b.loft(`rag${i}`, rag, rows, { open: true, back: ragIn, dk: (_i, j) => (i % 2 ? -0.09 : 0.03) + (j ? -0.1 : 0.04) });
    });
  }
  // ================= HIS ARMS =================================================================================================================================
  for (const left of [true, false]) {
    const q = left ? 'L' : 'R', a = left ? s.shoulderL : s.shoulderR, e = left ? s.elbowL : s.elbowR, h = left ? s.handL : s.handR, ua = norm(sub(e, a)), fa = norm(sub(h, e)), ref = sq(cu, ua), sd = left ? 1 : -1;
    b.loft(`arm${q}`, armS, along([{ p: at3(a, ua, -3.6), x: 3.2, y: 3.2 }, { p: at3(a, ua, -0.4), x: 6.4, y: 6.0 }, { p: lerp3(a, e, 0.3), x: 6.0, y: 5.5 }, { p: lerp3(a, e, 0.68), x: 4.8, y: 4.4 }, { p: lerp3(a, e, 0.97), x: 3.5, y: 3.5 }], ref, 8, 20), { cap: [true, true], dk: (i) => (i === 2 ? -0.05 : 0.02) });
    const r2 = sq(cu, fa);
    if (left) {
      b.loft('foreL', armS, along([{ p: at3(e, fa, -1.2), x: 3.5, y: 3.5 }, { p: lerp3(e, h, 0.3), x: 5.0, y: 4.5 }, { p: lerp3(e, h, 0.62), x: 3.8, y: 3.4 }, { p: at3(h, fa, -1.4), x: 2.4, y: 2.6 }], r2, 8, 20), { cap: [true, true] });
      b.loft('wristL', leather2, along([{ p: at3(h, fa, -3.4), x: 3.0, y: 3.1 }, { p: at3(h, fa, -1.8), x: 2.8, y: 2.9 }], r2, 8, 20), { cap: [true, true] });
      if (M.leftUp) grip(b, 'handL', plain, h, M.leftUp, fa, 1, 1.12);
      else if (held.both > 0.6) grip(b, 'handL', plain, held.left, held.up, fa, 1, 1.12);
      else claw(b, 'handL', plain, at3(h, fa, -0.8), fa, norm(add(mul(cu, -0.75), mul(cf, 0.35))), 1, 1.18, 0.5 + 0.18 * Math.sin(t * 5));
    } else {
      // (from the elbow down: black iron, in plates run together; the flesh burning where it stops)
      b.loft('seam', hot, along([{ p: at3(e, ua, -1.7), x: 3.7, y: 3.7 }, { p: at3(e, ua, -0.7), x: 3.8, y: 3.8 }], ref, 8, 20), {});
      b.ball('elbowR', iron, e, mul(ua, 5.8), mul(ref, 5.8), mul(cross(ua, ref), 5.5), 4, 7, 0.04);
      const wrist = M.free > 0.5 ? h : held.grip, wa = norm(sub(wrist, e)), r3 = sq(cu, wa), W = at3(wrist, wa, -3.4);
      b.loft('foreR', iron, along([{ p: at3(e, wa, 1), x: 5.8, y: 5.6 }, { p: lerp3(e, W, 0.36), x: 7.6, y: 7.0 }, { p: lerp3(e, W, 0.44), x: 6.4, y: 5.9 }, { p: lerp3(e, W, 0.8), x: 6.4, y: 5.9 }, { p: W, x: 4.6, y: 4.6 }], r3, 8, 22), { cap: [true, true], dk: (i) => (i === 1 ? -0.1 : 0.02) });
      if (M.free > 0.5) claw(b, 'handR', iron, at3(h, wa, -0.8), wa, [0, 0, -1], -1, 1.8, 0.25); else grip(b, 'handR', iron, held.grip, held.up, wa, -1, 1.75);
      // (the anvil's horn: out over his knuckles)
      const o = M.free > 0.5 ? wa : sq(wa, held.up), hu2 = M.free > 0.5 ? sq([0, 0, 1], wa) : held.up, w3 = cross(hu2, o), root = M.free > 0.5 ? at3(h, wa, 2.4, hu2, 2.0) : at3(at3(held.grip, o, 2.6), w3, 2.6);
      b.loft('horn', iron, along([{ p: at3(root, o, -2.2), x: 2.9, y: 2.6 }, { p: at3(root, o, 1.2), x: 2.7, y: 2.4 }, { p: at3(root, o, 5.2, hu2, 0.6), x: 1.7, y: 1.6 }, { p: at3(root, o, 9.4, hu2, 2.2), x: 0.35, y: 0.35 }], hu2, 7, 10), { cap: [true, true] });
    }
    // (what was a knight's: a small bright shoulder plate, two lames, wired on over the rags)
    if (left) {
      const o = norm(add(mul(ul, 0.8), mul(uu, 0.75))), fr1 = sq(uf, o), sd1 = cross(o, fr1), c0 = at3(a, o, 2.6, uu, 0.8);
      b.loft('plate', dead, [ring(at3(c0, o, 0.2), mul(fr1, 6.0), mul(sd1, 5.4), 9), ring(at3(c0, o, 2.4), mul(fr1, 4.9), mul(sd1, 4.4), 9), ring(at3(c0, o, 3.9), mul(fr1, 2.2), mul(sd1, 2.0), 9)], { cap: [false, true], dk: (_i, j) => (j % 3 === 0 ? 0.05 : -0.02) });
      b.loft('plate2', dead, along([{ p: at3(a, ua, 2.6, ul, 1.0), x: 5.9, y: 5.4 }, { p: at3(a, ua, 5.6, ul, 1.2), x: 6.2, y: 5.7 }], ref, 8, 20), { dk: () => -0.06 });
    }
    void sd;
  }
  // ================= HIS HEAD ==================================================================================================================================
  const [hx, hy, hz] = B0.headR, c = s.head;
  const P = (deg: number, z: number, o = 0): V3 => at3(at3(c, fu, z * hz), ff, Math.cos(deg * D) * (hx * 1.02 + o), fl, Math.sin(deg * D) * (hy * 1.08 + o));
  {
    const eyeOn = burn > 0.12 || !m.foot ? 1 : 0, look = m.name === 'spent' ? 1 - spent : 1;
    const face = b.stuff({ ramp: dye(FLESH7), gain: 1.2, lift: 0.0, least: 1, takes: 1, paint: (u, v, tone) => {
      const deg = v > 0.5 ? v * 360 - 360 : v * 360, a = Math.abs(deg), h = 1 - u;
      if (a > 7 && a < 60 && h > 0.4 && h < 0.68) return [char, 0];
      const [d] = nearest(FACE, deg, h, hx * D, hz * 2);
      return d < 0.5 ? [hot, 3 + Math.round(Math.min(1.5, burn))] : a > 30 && a < 70 && h < 0.42 && h > 0.2 ? -1 : 0;
    } });
    const FR: readonly (readonly [number, number, number])[] = [[1.0, 0.5, 0.55], [0.78, 0.86, 0.88], [0.42, 1.02, 1.02], [0.24, 1.04, 1.06], [0.0, 1.02, 0.98], [-0.35, 0.98, 1.0], [-0.72, 0.82, 0.98], [-1.02, 0.5, 0.74]];
    b.loft('face', face, FR.map(([z, wy, dx]) => ring(at3(c, fu, z * hz), mul(ff, dx * hx), mul(fl, wy * hy * 1.06), 16)), { cap: [true, true] });
    // (a long broken nose; heavy white brows drawn down)
    for (const q of [1, -1]) b.tri('nose', plain, at3(c, ff, hx * 0.98, fu, hz * 0.24), at3(at3(c, ff, hx * 0.96, fu, -hz * 0.36), fl, q * hy * 0.24), at3(c, ff, hx * 1.42, fu, -hz * 0.26), q > 0 ? 0.1 : -0.1);
    // (his eyes: two of gold, deep under ONE dark line of brow)
    const gold = b.stuff({ ramp: FIRE1, gain: 0, lift: 0.4, takes: 0, glows: true, bold: 2.2 }), browS = b.stuff({ ramp: dye(CHAR7), gain: 0.6, lift: -0.34, takes: 0.4, bold: 1.3 });
    if (eyeOn && look > 0.3) for (const q of [1, -1]) { const p = P(q * 30, 0.08, 0.5), n = norm(sub(p, at3(c, fu, 0.08 * hz))), a = norm(cross(fu, n)); b.block('eyes', gold, p, mul(a, 1.25), mul(fu, 0.95), mul(n, 0.5), 0); }
    // (the crack, out over his cheek and through his beard, down to his chest)
    if (over < 0.9 && burn > 0.1) { const cr = [P(30, 0.0, 0.8), P(40, -0.28, 1.2), P(33, -0.55, 2.3), P(44, -0.85, 3.0), P(36, -1.2, 3.2), at3(top, uf, rd * 0.95, ul, 5.2, uu, -1.5)]; for (let i = 0; i + 1 < cr.length; i++) { const d = norm(sub(cr[i + 1], cr[i])), s0 = mul(norm(cross(d, ff)), 0.95 - 0.06 * i); b.quad('cheekcrack', hot, add(cr[i], s0), add(cr[i + 1], s0), sub(cr[i + 1], s0), sub(cr[i], s0), 0.05); } }
    b.loft('brow', browS, along([-66, -40, -14, 0, 14, 40, 66].map((d) => ({ p: P(d, 0.36 + 0.13 * Math.min(1, Math.abs(d) / 40), 0.9), x: 1.0 + 0.3 * Math.cos(d * D), y: 1.0 })), fu, 6), { cap: [true, true] });
    // --- his hair: thin over the crown, long and lank down his back
    const HR = (z: number, from: number, kk: number, bk: number): V3[] => Array.from({ length: 11 }, (_, j) => { const a = (from + ((360 - 2 * from) * j) / 10) * D; return at3(at3(c, fu, z * hz), ff, Math.cos(a) * hx * kk - bk, fl, Math.sin(a) * hy * kk * 1.06); });
    b.loft('hair', hair, [HR(1.2, 0, 0.55, 0.4), HR(0.95, 38, 1.16, 0.4), HR(0.46, 84, 1.42, 0.7), HR(0.0, 88, 1.62, 1.1), HR(-0.7, 96, 1.78, 1.8)], { open: true, back: hair, dk: (_i, j) => (j % 3 === 1 ? -0.14 : 0.02) });
    hung.locks.forEach((l, i) => { const n = l.length - 1, rows = l.map((p, r) => { const u = r / n, tn = norm(sub(l[Math.min(n, r + 1)], l[Math.max(0, r - 1)]), [0, 0, -1]), o = sq(sub(p, lerp3(s.neck, s.waist, 0.4)), tn), ac = cross(tn, o), w = 1.9 * (1 - 0.8 * u ** 1.6); return [at3(p, ac, -w), at3(p, o, 0.8), at3(p, ac, w)]; }); b.loft(`lock${i}`, hair, rows, { open: true, back: hair, dk: (_r, j) => (i % 2 ? -0.13 : 0.03) + (j ? -0.05 : 0.02) }); });
    // --- his beard: thick on his jaw, and the length of it THROWN TO ONE SIDE BY THE HEAT, away from the stone
    const BR = (z: number, wy: number, o: number): V3[] => Array.from({ length: 9 }, (_, j) => { const a = (-84 + j * 21) * D, r = 1 - 0.12 * (j % 2); return at3(at3(c, fu, z * hz), ff, Math.cos(a) * (hx * 0.94 + o) * r + 0.2, fl, Math.sin(a) * hy * wy); });
    b.loft('beard', hair, [BR(-0.3, 1.1, 0.2), BR(-0.62, 1.26, 1.6), BR(-1.05, 1.2, 2.6), BR(-1.6, 0.9, 2.4), BR(-2.1, 0.45, 1.4)], { open: true, back: hair, cap: [false, true], dk: (_i, j) => (j % 2 ? -0.1 : 0.04) });
    const gt0 = (M.great ?? held).head, aw = sub(c, gt0), away = sq(add(norm([aw[0], aw[1], 0]), mul(fl, 0.9)), [0, 0, 1]), loopT = m.loop ? (t / m.long) * TAU2 * 5 : t * 8;
    for (let i = 0; i < 9; i++) {
      const g = i / 8, an = (-58 + 116 * g) * D, r0 = at3(at3(c, fu, -(0.62 + 0.42 * Math.cos(an)) * hz), ff, Math.cos(an) * hx * 1.02, fl, Math.sin(an) * hy * 0.94), L = 13 + 9 * hash(i, 5, 79) + 6 * Math.sin(Math.PI * g), sw = Math.sin(loopT + i * 0.9), n = 6;
      const pt = Array.from({ length: n + 1 }, (_, j) => { const u = j / n; return at3(add(r0, mul(away, L * (0.72 * u ** 1.25) + 0.9 * sw * u * u * 2)), [0, 0, 1], -L * (0.74 * u - 0.34 * u * u) + 1.2 * u * u * Math.sin(loopT * 1 + i * 1.7), ff, 2.6 * Math.sin(Math.PI * u) * Math.cos(an)); });
      b.loft(`strand${i}`, hair, along(pt.map((p, j) => ({ p, x: 1.75 * (1 - (j / n) ** 2.2) + 0.12, y: 1.35 * (1 - (j / n) ** 2.2) + 0.1 })), ff, 5), { cap: [true, true], dk: () => (i % 3 === 1 ? -0.16 : i % 3 === 2 ? 0.05 : -0.04) });
    }
    for (const q of [1, -1]) b.loft(`lip${q}`, hair, along([{ p: P(q * 4, -0.32, 1.2), x: 0.9, y: 0.9 }, { p: P(q * 30, -0.46, 1.6), x: 1.0, y: 0.9 }, { p: at3(P(q * 48, -0.85, 1.8), away, 2.5), x: 0.3, y: 0.3 }], fu, 5), { cap: [true, true], dk: () => 0.06 });
  }
  // ================= WHAT HE TOOK ================================================================================================================================
  if (!told.shade) {
    // (a hunter's quiver, empty, across his back; a mage's crystal, dead, on a chain)
    const q0 = at3(at3(s.ribs, uf, -(rd * 1.25 + 4.6)), ul, 1.5, uu, -7), way = norm(add(mul(uu, 0.9), mul(ul, -0.44))), x = sq(ul, way);
    b.loft('quiver', leather2, along([{ p: at3(q0, way, -6), x: 2.5, y: 2.1 }, { p: at3(q0, way, 11), x: 3.1, y: 2.3 }], x, 7), { cap: [true, false] });
    b.loft('quivermouth', dead, along([{ p: at3(q0, way, 9.6), x: 3.6, y: 3.0 }, { p: at3(q0, way, 12.0), x: 3.6, y: 3.0 }], x, 7), {}); b.loft('quiverin', char, along([{ p: at3(q0, way, 8), x: 3.0, y: 2.5 }, { p: at3(q0, way, 11.3), x: 3.0, y: 2.5 }], x, 7), { cap: [true, true], dk: () => -0.4 });
    const st = hung.stone, dn = norm(sub(st[3], st[2]), [0, 0, -1]), sx = sq(cl, dn);
    b.loft('stonechain', dead, along(st.map((p) => ({ p, x: 0.55, y: 0.55 })), cl, 4), {});
    b.loft('crystal', dead, along([{ p: at3(st[3], dn, -0.8), x: 0.5, y: 0.5 }, { p: at3(st[3], dn, 1.2), x: 1.9, y: 1.6 }, { p: at3(st[3], dn, 3.2), x: 1.6, y: 1.4 }, { p: at3(st[3], dn, 5.2), x: 0.2, y: 0.2 }], sx, 5), { cap: [true, true] });
  }
  // ================= THE TONGS, THE STONE; ITS LIGHT ON HIM =========================================================================================================
  const face0 = M.yaw * D, across: V3 = [Math.sin(face0 + 0.5) * -1, Math.cos(face0 + 0.5), 0];
  if (!told.noTongs) { const gt = M.great ?? held; tongs(b, iron, slate, hot, gt, across); if (!told.shade) b.lamp = { at: at3(gt.head, gt.up, 1.5, [cf[0], cf[1], 0], m.foot ? 15 : 11), r: 31 + 6 * Math.min(1.2, burn), k: 1.28 + 0.2 * Math.min(1.2, burn), ramp: word ? [1, 2, 3, 4, 5].map((i) => main[i]) : LAMP5, skip: /^(rein|jaw|rivet|stone|rune|buttend)/ }; }
  const heart = lerp3(s.ribs, s.neck, 0.35);
  if (k > 0.3) b.glows.push({ a: at3(heart, cf, 9), b: at3(s.neck, uf, 7), r: 6 + 4 * k, k: 0.55 });
  // ================= WHAT HIS WORD DOES ROUND HIM ==================================================================================================================
  if (word && !told.shade) wordRound(b, s, word, k, t, hot);
  if (M.boar && !told.noBoar && !told.shade) beastAir(b, fr, hot);
  told.more?.(b, s, hot, iron, leather2);
  // ================= HIS DEATH: crushed in to his heart ==============================================================================================================
  if (dying) {
    const g = implodeAt(t);
    if (g < 1) for (const q of b.tris) (q as { p: unknown }).p = q.p.map((p) => lerp3(heart, p, Math.max(0.02, g)));
  }
  return { b, hot, heart, stone: held.head };
}
/** The word's own doing about him: the smoke of cold, tongues of fire, bolts, drops; and for Power the heat that stands off him in splinters. */
function wordRound(b: Solid7, s: Skeleton, w: Word, k: number, t: number, hot: number): void {
  const heart = lerp3(s.ribs, s.neck, 0.6), [cf, cl, cu] = s.chest;
  if (w === 'frost') {
    const smoke = b.stuff({ ramp: ramp7('#5a6ea8', '#7c92c4', '#a2b8dc', '#c6d8ec', '#e2ecf6', '#f6fafe', '#ffffff'), gain: 1.1, lift: 0.16, takes: 0, glows: true });
    for (let i = 0; i < 9; i++) { const u = (t * 0.95 + i / 9) % 1, a = (i * 137) * D, r = 7 + 6 * u, p = at3(at3(at3(heart, cf, Math.cos(a) * r), cl, Math.sin(a) * r * 1.1), [0, 0, 1], -4 + 24 * u), z = (1.2 + 3.4 * Math.sin(Math.PI * Math.min(1, u * 1.15))) * k; if (u < 0.92 && z > 0.5) b.ball('smoke', smoke, p, [z * 1.25, z * 0.3, 0], [-z * 0.3, z, 0], [0, 0, z * 0.8], 6, 10); }
  } else if (w === 'flame') {
    for (let i = 0; i < 11; i++) { const u = (t * 1.7 + hash(i, 1, 81)) % 1, a = (i * 137) * D, p0 = at3(at3(at3(heart, cf, Math.cos(a) * 9), cl, Math.sin(a) * 12), cu, 2 + 6 * hash(i, 2, 81)), h = (5 + 9 * hash(i, 3, 81)) * k * Math.sin(Math.PI * u), sw = 2.4 * Math.sin(t * 11 + i), x: V3 = [Math.cos(i), Math.sin(i), 0], p = add(p0, [0, 0, 10 * u]); if (h < 2) continue; b.tri(`tongue${i}`, hot, at3(p, x, 1.7), at3(p, x, -1.6), add(at3(p, x, sw), [0, 0, h]), 0.1 + 0.12 * (i % 3)); b.tri(`tongue${i}`, hot, at3(p, x, 0.9), at3(p, x, -0.9), add(at3(p, x, sw * 0.5), [0, 0, h * 0.55]), 0.4); }
  } else if (w === 'lightning') {
    const fr = Math.floor(t * 15);
    for (let i = 0; i < 5; i++) { if (hash(i, fr, 82) > 0.72 * k) continue; let a = hash(i, fr, 83) * TAU, p = at3(at3(at3(heart, cf, Math.cos(a) * 9), cl, Math.sin(a) * 12), cu, 16 * (hash(i, fr, 84) - 0.6)); for (let j = 0; j < 4; j++) { a += (hash(j, fr + i, 85) - 0.5) * 2; const e = add(p, [Math.cos(a) * 5, Math.sin(a) * 5, 9 * (hash(j, fr * 3 + i, 86) - 0.4)]), n: V3 = [0, 0, 0.75 - 0.1 * j]; b.quad(`jump${i}`, hot, add(p, n), add(e, n), sub(e, n), sub(p, n), 0.4); p = e; } }
  } else if (w === 'poison') {
    for (let i = 0; i < 10; i++) { const u = (t * 1.25 + hash(i, 1, 87)) % 1, a = (i * 97 - 90) * D, p = at3(at3(at3(heart, cf, 6 + 4 * Math.cos(a)), cl, Math.sin(a) * 9), [0, 0, 1], -4 - 34 * u * u), z = 1.15 * k; if (z > 0.5) b.loft(`drop${i}`, hot, along([{ p: add(p, [0, 0, 3.2]), x: 0.2, y: 0.2 }, { p, x: z, y: z }, { p: add(p, [0, 0, -1.4]), x: 0.5, y: 0.5 }], [1, 0, 0], 5), { dk: () => -0.1 }); }
  } else {
    for (let i = 0; i < 10; i++) { const u = (t * 1.5 + hash(i, 4, 88)) % 1, a = (i * 137) * D, d: V3 = norm(add(add(mul(cf, Math.cos(a)), mul(cl, Math.sin(a))), [0, 0, 0.7])), p = at3(heart, d, 9 + 14 * u), z = 1.5 * (1 - u) * k; if (z > 0.35) b.block(`chip${i}`, hot, p, mul(d, z * 1.6), mul(sq([0, 0, 1], d), z * 0.6), mul(cross(d, sq([0, 0, 1], d)), z * 0.6)); }
  }
}

/** THE BOAR'S BREATH, in torn heaps out of its snout at each snort; and the SPARKS its iron hooves strike as they come down. */
const SNORTS: Record<string, readonly number[]> = { idle: [0.62, 3.32], charge: [0.36, 0.86, 1.5], gore: [0.5, 1.0], stomp: [0.5, 0.72], winded: [0.5, 1.17, 1.84, 2.5], power: [0.9], flame: [0.62], frost: [0.62], lightning: [0.62], poison: [0.62] };
function beastAir(b: Solid7, fr: WnFrame, hot: number): void {
  const { m, t, M } = fr, B = M.boar!;
  if ((B.P.limp ?? 0) > 0) return;
  const H = boarHead(B);
  let puff = -1;
  for (const s0 of SNORTS[m.name] ?? []) for (const q of [1, -1]) for (let i = 0; i < 3; i++) {
    const u = (t - s0 - i * 0.05) / (0.62 + 0.12 * i);
    if (u <= 0 || u >= 1) continue;
    if (puff < 0) puff = b.stuff({ ramp: ramp7('#4a4a78', '#666a94', '#888cae', '#aaaec6', '#c8cad8', '#d8d8e2', '#ece8ea'), gain: 0.9, lift: 0.1, takes: 0.3, glows: true, soft: 0.7 });
    const d = 6 + 30 * (1 - (1 - u) ** 2), p = add(H.at(23.4, q * (1.6 + u * 2.4), -6.8), add(mul(H.f, d), [0, 0, -5 * u + 9 * u * u + i * 1.2])), z = (1.8 + 4.8 * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.1))) * (1 - 0.75 * u ** 3) * (1 - i * 0.18), a = i * 2 + q + u;
    b.ball('puff', puff, p, [z * 1.35 * Math.cos(a), z * 1.35 * Math.sin(a), z * 0.2], [-z * Math.sin(a), z * Math.cos(a), 0], [0, 0, z * 0.75], 6, 10);
  }
  if (m.name !== 'charge' && m.name !== 'wheel' && m.name !== 'stomp' && m.name !== 'gore') return;
  for (let i = 0; i < 4; i++) for (let back = 0; back < 4; back++) {
    // (a hoof that came down `back` pictures ago)
    const at = t - back / 30, now = momentAt(m, at).boar?.P.feet?.[i], was = momentAt(m, at - 1 / 30).boar?.P.feet?.[i];
    if (!now || !was || at < 1 / 30 || now[2] > 0.05 || was[2] <= 0.05) continue;
    const e = B.legs[i].end;
    for (let j = 0; j < 5; j++) { const v = 0.6 + hash(i, j, 91), a = Math.PI + (hash(j, i, 92) - 0.5) * 2.4, u = back + 0.6, p: V3 = [e[0] + Math.cos(a) * v * 5 * u, e[1] + Math.sin(a) * v * 5 * u, Math.max(1, 2 + v * 5 * u - 1.3 * u * u)], d: V3 = norm([Math.cos(a), Math.sin(a), 0.9 - 0.5 * u]), z = 1.1 - 0.2 * back; b.block(`spark${i}${j}`, hot, p, mul(d, 2.6 * z), mul(sq([0, 0, 1], d), 0.75 * z), mul(cross(d, sq([0, 0, 1], d)), 0.75 * z), 0.3); }
  }
}
const HOT_RIM = '#ffd8e6';
/** So much greater than he: as tall as it was over the smaller man. */
export const SHADE_SIZE = 2.9;
export const SHADE7 = ramp7('#2a0618', '#4c0b2c', '#74163f', '#a41f5a', '#d2306e', '#f45690', '#ff9cc0');
/** HIS SHADE'S PLATES, dark plum to a dusty rose (its light is a small thing in its breast, not all of it), its hair paler; what is seen of its inside through the holes. */
export const SMOKE7 = ramp7('#120a1c', '#1f1129', '#341a3a', '#4e2850', '#6e3c66', '#9a5c84', '#d49ab4'), WISP7 = ramp7('#2c2038', '#46324e', '#6a4e6c', '#94748c', '#bc9cae', '#dcc4cc', '#f6e8ea');
const HOLLOW7 = ramp7('#0c0614', '#140a1e', '#200f2a', '#341636', '#542248', '#86385c', '#c05c7c'), RIBS7 = ramp7('#4a1236', '#8a2450', '#c8456c', '#ee7088', '#ffa090', '#ffd0a4', '#fff2d8');
export interface Painted { px: Px; ax: number; ay: number }
const fit = (pts: Iterable<V3>, view: PaintView, pad = 5): { w: number; h: number; ax: number; ay: number } => {
  const st = stage(view, 0, 0, { w: 8, h: 8 });
  let x0 = -8, x1 = 8, y0 = -8, y1 = 8;
  for (const p of pts) { const [a, c] = st.at(p); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, c); y1 = Math.max(y1, c); }
  const on = (v: number): number => v + ((2 - (v % 4) + 4) % 4), ax = on(Math.ceil(-x0) + pad), ay = on(Math.ceil(-y0) + pad);
  return { w: ax + Math.ceil(x1) + pad, h: ay + Math.ceil(y1) + pad, ax, ay };
};
/** The enemy's edge round him, as dull as it is round the Stoker and the Warden: the bright one was the loudest thing on him. */
const RIM = '#883d5f';
/** Him (and his boar), as the phone shows them: a canvas no greater than what is in it. */
export function paintWn(fr: WnFrame, view: PaintView, told: Told = {}, rim: string | null = RIM): Painted {
  const { m, t, M } = fr, gone = m.name === 'death' && implodeAt(t) <= 0.02, bl = gone ? null : build(fr, told);
  const boar = !m.foot && M.boar;
  const grains: [V3, string, number][] = m.name === 'death' && !told.shade ? deathGrains(t, bl?.heart ?? HEART()) : [];
  const pts = [...(bl ? bl.b.tris.flatMap((q) => q.p as readonly V3[]) : []), ...grains.map((g) => g[0])], can = fit(pts, view), { w: W, h: H, ax, ay } = can, st = stage(view, ax, ay, can);
  let out: Px, z: Float32Array | null = null;
  if (bl) {
    const dr = paint7(bl.b, st, [], W, H, null, null, HOT7);
    out = dr.px; z = dr.z;
    if (rim) { edge(out, rim); airy(out, dr); }
    if (boar && ((boar.P.ash ?? 0) > 0 || (boar.P.limp ?? 0) > 0)) ashen(out, dr, boar.P.crumble ?? 0, ay, st);
  } else out = new Px(W, H);
  const F = new Map<string, readonly number[]>();
  for (const [p, c, size] of grains) {
    const [X, Y] = st.at(p).map(Math.round), col = F.get(c) ?? (F.set(c, rgba(c)), F.get(c) as readonly number[]), d = st.near(p);
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const x = X + i, y = Y + j, k = y * W + x; if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1 || (z && z[k] > d + 2)) continue; out.d[k * 4] = col[0]; out.d[k * 4 + 1] = col[1]; out.d[k * 4 + 2] = col[2]; out.d[k * 4 + 3] = 255; }
  }
  return { px: out, ax, ay };
}
/** WHAT IS ONLY AIR about him (breath, smoke, sparks, drops) has no edge of the enemy's round it; breath and smoke are seen through. */
function airy(out: Px, d: { piece: Int32Array; names: readonly string[]; stuff: Int32Array }): void {
  const W = out.w, is = d.names.map((n) => (/^(puff|smoke)/.test(n) ? 2 : /^(spark|tongue|jump|drop|chip)/.test(n) ? 1 : 0));
  if (!is.some((v) => v)) return;
  const at = (k: number): number => (d.stuff[k] < 0 || d.piece[k] < 0 ? -1 : is[d.piece[k]]);
  for (let k = W * 2 + 2; k < W * (out.h - 2) - 2; k++) {
    if (!out.d[k * 4 + 3]) continue;
    const q = at(k);
    if (q === 2) out.d[k * 4 + 3] = 168;
    if (q >= 0) continue;
    let air = false, body = false;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const w = at(k + j * W + i); if (w > 0) air = true; else if (w === 0) body = true; }
    if (air && !body) out.d[k * 4 + 3] = 0;
  }
}
let HEART0: V3 | null = null;
const HEART = (): V3 => (HEART0 ??= [-4, 0, 48]);
/** THE DEAD BOAR: no pink edge on it any more; and as his ring meets its ash it goes in flakes, from its back down. */
function ashen(out: Px, d: { piece: Int32Array; names: readonly string[]; stuff: Int32Array }, cr: number, ay: number, st: Stage): void {
  void st;
  const W = out.w, H = out.h, is = d.names.map((n) => n.startsWith('boar')), mine = (k: number): number => (d.stuff[k] < 0 || d.piece[k] < 0 ? 0 : is[d.piece[k]] ? 1 : 2);
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    const k = y * W + x;
    if (!out.d[k * 4 + 3]) continue;
    const q = mine(k);
    if (q === 2) continue;
    if (q === 0) { let b = 0, o = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const w = mine(k + j * W + i); if (w === 1) b++; else if (w === 2) o++; } if (!b || o) continue; if (d.stuff[k] < 0 && (out.d[k * 4] > 90 || cr > 0)) out.d[k * 4 + 3] = 0; continue; }
    if (cr > 0 && 0.55 * hash(x >> 2, y >> 1, 9011) + 0.45 * clamp(1 - (ay - y) / 110) < cr * 1.3 - 0.05) out.d[k * 4 + 3] = 0;
  }
}
/** HIS SHADE: he, three men high, MADE OF THE SAME FLAT PIECES WITH EDGES AS HE IS, AND SEEN THROUGH BECAUSE PIECES OF IT ARE MISSING: holes in its rags, plates that no longer meet, a cage
 * of ribs with the light in it, and from the thighs down fewer and fewer of it. In its right fist THE ANVIL'S HAMMER (his word Power's own). `grow` how far it is risen. Its anchor is his floor point. */
export function paintShadeN(fr: WnFrame, t: number, view: PaintView, grow = 1, lean = 0): Painted {
  const s = fr.M.s, H = fr.M.held, { b } = build(fr, { shade: true, noBoar: true, noTongs: true }), O: V3 = [s.pelvis[0], s.pelvis[1], 0], k = 1 + (SHADE_SIZE - 1) * grow, far = Math.hypot(SHADE.behind, SHADE.side) * grow, a = Math.atan2(SHADE.side, -SHADE.behind);
  const off: V3 = [Math.cos(a) * far + lean, Math.sin(a) * far, SHADE.up * grow], nm = (): string[] => b.partNames(), [cf, cl, cu] = s.chest;
  for (const q of b.stuffs) {
    if (q.glows) { q.ramp = RIBS7; q.lift = 0.1; continue; }
    const pale = q.ramp === HAIR7;
    q.ramp = pale ? WISP7 : SMOKE7; q.paint = undefined; q.gloss = undefined; q.least = undefined; q.edge = true; q.gain = 1.5; q.lift = pale ? 0.02 : -0.05; q.takes = 0.9; q.whole = 8;
  }
  const inside = b.stuff({ ramp: HOLLOW7, gain: 1.1, lift: -0.16, takes: 1.3, whole: 8 });
  // --- the pieces that are gone (a quad's two halves share one way of facing)
  const names = nm(), nth = new Map<number, number>(), keep: typeof b.tris = [];
  let last: V3 | null = null, lost = false;
  for (const q of b.tris) {
    const n = names[q.g];
    if (q.n !== last) {
      last = q.n;
      const i = nth.get(q.g) ?? 0; nth.set(q.g, i + 1);
      const z = (q.p[0][2] + q.p[1][2] + q.p[2][2]) / 3, r = hash(i, q.g, 4711), chest = n === 'chest';
      const gone = /^(horn|seam|cheekcrack|quiver|belt)/.test(n) ? 1 : /^(face|brow|eyes|nose|beard|lip|hand)/.test(n) ? 0 : n === 'hair' ? (z > s.head[2] + 2 ? 0 : 0.4) : /^(strand|lock)/.test(n) ? 0.1 : chest ? 0.56 : /^rag/.test(n) ? 0.34 : /^yoke/.test(n) ? 0.18 : /^(arm|fore|elbow|plate|wrist)/.test(n) ? 0.2 : 0.3;
      lost = r < Math.max(gone, gone < 1 && z < 34 ? 1 - ((z + 4) / 38) ** 1.4 : 0);
    }
    if (lost) continue;
    if (!b.stuffs[q.m].glows && !/^(hair|beard|strand|lock|lip)/.test(n)) q.back = inside;
    keep.push(q);
  }
  // (each plate drawn in a little from its neighbours: its two halves together, about the middle of all four corners)
  for (let i = 0; i < keep.length; i++) {
    const q = keep[i], e = keep[i + 1], n = names[q.g];
    if (/^(face|brow|eyes|nose|hand|hair|beard|lip|strand)/.test(n)) continue;
    const pair = e && e.n === q.n && e.g === q.g, pts = pair ? [q.p[0], q.p[1], q.p[2], e.p[2]] : q.p, c = mul(pts.reduce((x, p) => add(x, p), [0, 0, 0] as V3), 1 / pts.length), g = (p: V3): V3 => lerp3(c, p, 0.9);
    (q as { p: unknown }).p = q.p.map(g); if (pair) { (e as { p: unknown }).p = e.p.map(g); i++; }
  }
  b.tris.length = 0; b.tris.push(...keep);
  // --- the cage of its ribs, and its back's bones, light in them
  const glow = b.stuff({ ramp: RIBS7, gain: 0.5, lift: 0.06, takes: 0, glows: true, bold: 1.2 }), rd = B0.ribDeep, rh = B0.ribHalf;
  for (let i = 0; i < 5; i++) { const u = i / 4, c = lerp3(at3(s.ribs, cu, -5), at3(s.neck, cu, -4), u), w = 0.72 + 0.2 * Math.sin(Math.PI * (0.25 + 0.6 * u)); for (const q of [1, -1]) b.loft(`rib${i}${q}`, glow, along([12, 48, 88, 128, 168].map((d, j) => ({ p: at3(at3(at3(c, cf, Math.cos(d * D) * (rd + 1) * w), cl, q * Math.sin(d * D) * (rh + 1) * w), cu, -2.4 * Math.cos(d * D)), x: 0.72 - 0.09 * j, y: 0.95 - 0.1 * j })), cu, 4), { cap: [true, true], dk: (_i, j) => (j % 2 ? -0.18 : 0.08) }); }
  for (let i = 0; i < 6; i++) b.block(`spine${i}`, glow, at3(lerp3(s.waist, s.neck, i / 6), cf, -rd * 0.62), mul(cf, 1.3), mul(cl, 1.5), mul(cu, 1.35), -0.2);
  for (const q of b.tris) (q as { p: unknown }).p = q.p.map((p) => add(add(mul(sub(p, O), k), O), off));
  b.glows.length = 0;
  // --- the hammer: as great and as heavy as when it falls (wsboss_look.ts `great`), its haft through the fist
  { const P = (p: V3): V3 => add(add(mul(sub(p, O), k), O), off), up = H.up, from = b.stuffs.length, haft = 96, kk = 1.25; great(b, at3(P(H.grip), up, (haft - 46) * kk), up, sq([Math.cos(fr.M.yaw * D), Math.sin(fr.M.yaw * D), -0.2], up), 0.35, kk, haft); for (const q of b.stuffs.slice(from)) if (!q.glows) { q.lift = (q.lift ?? 0) - 0.2; q.shine = 0; q.takes = 0.5; } else if (q.gain) q.lift = -0.24; }
  b.lamp = { at: add(add(mul(sub(lerp3(s.ribs, s.neck, 0.35), O), k), O), off), r: 17 * k, k: 1.25, ramp: [0, 1, 2, 3, 4].map((i) => RIBS7[i]), skip: /^(rib|spine|chest)/ };
  const can = fit(b.tris.flatMap((q) => q.p as readonly V3[]), view), st = stage(view, can.ax, can.ay, can), dr = paint7(b, st, [], can.w, can.h, null, null, HOT7), out = dr.px;
  // (how it comes apart and gathers is its shader's: godot/scripts/act3/ws_anew_shade.gd)
  void t;
  return { px: out, ax: can.ax, ay: can.ay };
}
void len;
