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
import { SHADE, wsSmooth as sm } from './endless_boss';
import { edge, hash } from './kit';

import { stage } from './skin';
import type { PaintView, Stage } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { Skeleton, V3 } from './skeleton';
import { APRON, END, TAU, TONGS, WN_BODY, boarHead, boarPt, clamp, crushAt, momentAt, overAt, wordIn } from './wsboss_anew_moves';
import type { BoarN, WnFrame, Word } from './wsboss_anew_moves';
import { boarSolid } from './wsboss_anew_boar';
import { SIGNS, SIGN_NAMES } from './wsboss_signs';

const B0 = WN_BODY, D = Math.PI / 180, TAU2 = Math.PI * 2;

// --- seven tones each, darkest first ----------------------------------------------------------------------------------------------------------------------
export const FLESH7 = ramp7('#120a20', '#261430', '#44243c', '#6a3c48', '#966054', '#c08e6c', '#e6c69e');
export const IRON7 = ramp7('#030309', '#070813', '#0c0f1f', '#141a30', '#27334f', '#6480a8', '#d4e8fa');
export const RAG7 = ramp7('#140a24', '#22123a', '#361e54', '#4e3070', '#6a478c', '#8a66aa', '#b294cc');
export const LEATHER7 = ramp7('#08050d', '#120a13', '#20111b', '#341c23', '#4e2c2b', '#6e4437', '#966a52');
export const BOOT7 = ramp7('#0e0c18', '#1a1626', '#2c2434', '#443644', '#665056', '#92766e', '#c4a890');
export const CLOTH7 = ramp7('#100c20', '#1c1632', '#2e2648', '#443a60', '#5e527a', '#7e7298', '#aaa0bc');
const HAIR7 = ramp7('#2a2444', '#443d60', '#686080', '#918aa4', '#b9b3c2', '#ddd8da', '#f8f4ec');
export const CHAR7 = ramp7('#120c22', '#221830', '#3a2a3a', '#584244', '#7a6058', '#9c8474', '#c4ae98');
export const DEAD7 = ramp7('#0a0c1c', '#121830', '#1c2642', '#2c3c5c', '#465c7c', '#7894ae', '#bcd4e2');
export const SLATE7 = ramp7('#16143a', '#2a2856', '#443f70', '#66608a', '#8e88a8', '#bab6c8', '#e8e6ec');
export const PALE7 = ramp7('#3a3460', '#5a5278', '#847a94', '#b0a6b0', '#d6cec8', '#f0ebe0', '#ffffff');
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

// --- HIS OWN STUFFS -----------------------------------------------------------------------------------------------------------------------------------------
/** His skin, the life gone grey out of it. */
const ASH8 = ramp7('#1c1528', '#372d42', '#5c5062', '#887a88', '#b4a6ae', '#d8cccc', '#f4ece6');
/** His order's coat and cloak: violet. */
const ROBE7 = ramp7('#110a20', '#201138', '#351d58', '#4e2e7c', '#6c469e', '#9068bc', '#bc9ada');
const WOOD7 = ramp7('#0c0810', '#1a1118', '#2e1f26', '#483238', '#684a4a', '#8e6c62', '#bc9a86'), PLATE = ramp7('#08080f', '#12131f', '#202334', '#343a50', '#525b78', '#8490ac', '#d4dfee');
const BREECH7 = ramp7('#0b0913', '#161222', '#242034', '#373148', '#4f485f', '#6e667c', '#9a92a6'), BOOT8 = ramp7('#08060c', '#130e16', '#221922', '#362a32', '#514046', '#7a6666', '#b09c94');
/** The light of his staff's ring on what is near it. */
const PINK5 = ramp7('#54163e', '#9c2c50', '#d8606a', '#ffa678', '#ffe2a8');

// --- THE RUNES CUT IN HIS SKIN: lines by degrees round it (0 before him, + to his left) and how far up it (0 to 1) ----------------------------------------------
type Line = readonly (readonly [number, number])[];
const FORE: readonly Line[] = [0, 120, 240].flatMap((o): Line[] => [[[o + 20, 0.42], [o + 20, 0.6]], [[o + 20, 0.52], [o + 58, 0.44]], [[o + 20, 0.68], [o + 52, 0.76], [o + 20, 0.84]], [[o + 20, 0.9], [o + 20, 1]]]);
const VEIN: readonly Line[] = FORE;
const FACE: readonly Line[] = [[[46, 0.4], [40, 0.26], [46, 0.14]], [[40, 0.26], [58, 0.3]], [[-46, 0.36], [-46, 0.16]], [[-46, 0.28], [-60, 0.2]]];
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
export interface Told { /** Out: not painted. */ noBoar?: boolean; /** Where he is seen from (a sign reads the right way round from before and from behind). */ eye?: V3; /** Only the boar (its outline's measure). */ noMan?: boolean; /** The entrance's own things in his hands. */ more?: (b: Solid7, s: Skeleton, hot: number, iron: number, leather: number) => void; /** His staff not painted. */ noTongs?: boolean; /** His shade: only he. */ shade?: boolean; near?: boolean; /** (the drawn fight's) */ veins?: number }
export interface Built { b: Solid7; hot: number; heart: V3; stone: V3 }

/** HIS STAFF: old black wood, twisted, shod in iron; runes cut down it on every side, burning; at its head an iron ring held in four claws, and in the ring HIS GREAT RUNE: a stave, two arms
 * thrown up, two let down. `rune` false: the ring empty. */
export function staff(b: Solid7, wood: number, iron0: number, rim: number, hot: number, H: { butt: V3; up: V3; head: V3 }, across: V3, t = 0, rune = true, eye: V3 | null = null, rk = 1): void {
  const u = H.up, x = sq(across, u), y = cross(u, x), L = TONGS - 2.7 - 10.6 * rk, P = (h: number, a = 0, c = 0): V3 => at3(at3(H.butt, u, h), x, a, y, c);
  const n = 13, wob = (k: number): [number, number] => [0.7 * Math.sin(k * 9.4) * (1 - k * 0.5), 0.6 * Math.cos(k * 7.1) * (1 - k * 0.5)];
  b.loft('staff', wood, Array.from({ length: n + 1 }, (_, i) => { const k = i / n, [p, q] = wob(k), r = 1.7 + 0.45 * k + (i % 4 === 2 ? 0.3 : 0); return ring(P(L * k, p, q), mul(x, r), mul(y, r), 7, (_d, j) => (j % 3 === 0 ? 1.12 : 0.94), i * 26); }), { cap: [true, true] });
  // (its foot in iron; two bands; a wrapping of leather's own dark where his fist goes is his hand's)
  b.loft('stafffoot', iron0, along([{ p: P(-1.5), x: 0.6, y: 0.6 }, { p: P(1.2), x: 2.5, y: 2.5 }, { p: P(7), x: 2.75, y: 2.75 }], x, 8), { cap: [true, true] });
  for (const h of [L * 0.36, L * 0.985]) b.loft(`staffband${h > 40 ? 1 : 0}`, rim, along([{ p: P(h - 1.3), x: 2.9, y: 2.9 }, { p: P(h + 1.3), x: 3.0, y: 3.0 }], x, 8), { cap: [true, true] });
  // (the runes down it: four a side, each two or three strokes; they burn by turns, the light running up)
  // (cut on four sides, one under the other: an upright and what leans off it, or a bent stroke; a dot broad, so that each can be told from the next)
  for (let s = 0; s < 4; s++) { const a = (s * 90 + 45) * D, o = add(mul(x, Math.cos(a)), mul(y, Math.sin(a))), w = cross(u, o); for (let i = 0; i < 7; i++) { if ((i + s) % 2) continue; const h = L * (0.13 + 0.125 * i), [p, q] = wob(h / L), c = add(P(h, p, q), mul(o, 2.2 + 0.45 * h / L)), lit = 0.18 * Math.sin(t * TAU / 1.2 - i * 0.9); for (const [x0, z0, x1, z1] of i % 4 < 2 ? SIGNS.water : SIGNS.torch) { const e0 = at3(at3(c, w, -x0 * 1.9), u, z0 * 3.4), e1 = at3(at3(c, w, -x1 * 1.9), u, z1 * 3.4), sd = mul(norm(cross(sub(e1, e0), o)), 0.42); b.quad(`staffrune${i}`, hot, add(e0, sd), add(e1, sd), sub(e1, sd), sub(e0, sd), lit - 0.12); } } }
  // (the ring, its claws: it stands round its own fire and does not drown in it)
  const iron = b.stuff({ ...b.stuffs[iron0], takes: 0.8 });
  const R = 10.6 * rk, c = H.head, C = (d: number, r: number, o = 0): V3 => at3(at3(c, x, Math.cos(d * D) * r), u, Math.sin(d * D) * r, y, o);
  b.loft('ring', iron, Array.from({ length: 21 }, (_, i) => { const d = -90 + i * 18, o = norm(sub(C(d, 2), C(d, 1))), r = 1.5 + 0.4 * Math.abs(Math.cos((d * 2 + 0) * D)); return ring(C(d, R), mul(o, r), mul(y, r * 1.1), 6, undefined, 30); }), {});
  for (const d of [38, 142]) b.loft('ringclaw', rim, along([{ p: C(d, R - 0.5), x: 1.9, y: 2.0 }, { p: C(d + (d > 90 ? 4 : -4), R + 3.0), x: 1.1, y: 1.1 }, { p: C(d + (d > 90 ? -10 : 10), R + 6.4), x: 0.25, y: 0.25 }], y, 5), { cap: [true, true] });
  b.loft('ringneck', iron, along([{ p: P(L - 1), x: 2.7, y: 2.7 }, { p: P(L + 2.4), x: 3.4, y: 2.6 }, { p: C(-90, R - 1), x: 3.0, y: 2.0 }], x, 7), { cap: [true, true] });
  if (!rune) return;
  // (it BURNS: pink at its rim, gold in it, white gold in its heart; read the same from both faces)
  const flick = 0.05 * Math.sin(t * 13) + 0.05 * Math.sin(t * 7.3), fx = eye && dot(eye, y) < 0 ? 1 : -1;
  for (const [lay, w, deep, ex] of [['rim', 1.75, 0.9, 0.9], ['gold', 1.1, 1.35, 0.2], ['heart', 0.5, 1.75, -0.7]] as const) for (const [x0, z0, x1, z1] of SIGNS.word) {
    const a = at3(at3(c, x, fx * (x0 * 6.4 - 0.4) * rk), u, z0 * 6.6 * rk), e = at3(at3(c, x, fx * (x1 * 6.4 - 0.4) * rk), u, z1 * 6.6 * rk), d = norm(sub(e, a)), s = norm(cross(d, y));
    b.block(`rune${lay}`, hot, lerp3(a, e, 0.5), mul(d, len(sub(e, a)) / 2 + ex), mul(s, w), mul(y, deep), flick);
  }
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
  const dying = m.name === 'death', over = dying ? overAt(t) : 0, tick = Math.floor(t * 30);
  // (his power: a slow breathing; on foot he burns; at each great blow it flares)
  const flare = Math.max(0, ...(m.strike ?? []).map(([, h]) => (t > h - 0.3 && t < h + 0.45 ? Math.min(1, (t - h + 0.3) / 0.25, (h + 0.45 - t) / 0.4) : 0)));
  const spent = m.name === 'spent' ? sm(t / 0.35) * (1 - sm((t - 2.5) / 0.4)) : 0;
  const burn = clamp((m.foot || (m.name === 'fall' && t > 2.4) ? 0.6 : 0.42) + 0.14 * Math.sin((t / 2.4) * TAU) + 0.5 * flare + 0.45 * k + over - 0.62 * spent, 0, 1.6);
  const own = HOT7, main = word ? WORD7[word] : own;
  const dye = (r: readonly RGB[]): readonly RGB[] => (over > 0 ? mixr(r, HOT7, Math.round(Math.min(0.6, over * 0.65) * 5) / 5) : r);
  // (what burns: his staff's runes and his great rune in his own pink to gold; the runes in his skin too, till he speaks a word: then in its colour)
  const hot = b.stuff({ ramp: own, gain: 0, lift: -0.02 + 0.2 * Math.min(1.2, burn), takes: 0, glows: true, bold: 1.0 }), great7 = b.stuff({ ramp: own, gain: 0, lift: 0.12 + 0.16 * Math.min(1.2, burn), takes: 0, glows: true, bold: 1.1 }), cut = b.stuff({ ramp: main, gain: 0, lift: 0.0 + 0.22 * Math.min(1.2, burn) + (word ? 0.06 : 0), takes: 0, glows: true, bold: 1.5 });
  const runed = (L: readonly Line[], ra: number, rh: number, thin: number, flip = false) => (u: number, v: number, tone: number): number | readonly [number, number] => {
    const h = flip ? 1 - u : u, deg = v * 360, [d, w] = nearest(L, deg, h, ra, rh), wide = thin * (1 + 0.2 * burn + 0.9 * over);
    if (d < wide) { const run = 0.5 + 0.5 * Math.sin(w * 1.1 - t * 5.2); return burn < 0.12 ? -1 : [cut, Math.max(2, Math.min(6, Math.round(2.6 + 2.3 * Math.min(1.2, burn) * (0.5 + 0.6 * run))))]; }
    return d < wide + 0.8 ? -1 : 0;
  };
  const flesh = { ramp: dye(ASH8), gain: 1.45, lift: 0.0, edge: true, takes: 0.7, whole: 4 } as const;
  const skin = b.stuff({ ...flesh }), foreS = b.stuff({ ...flesh, paint: runed(FORE, 2.6 * D, 16, 0.62) }), robe = b.stuff({ ramp: dye(ROBE7), gain: 1.45, lift: 0.0, edge: true, whole: 4, takes: 0.55 }), rag = b.stuff({ ramp: dye(ROBE7), gain: 1.35, lift: -0.03, edge: true, whole: 4, takes: 0.55, paint: (u, v, tone) => (hash(Math.floor(v * 5), Math.floor(u * 5), 77) < 0.16 && tone > 1 ? -1 : 0) }), ragIn = b.stuff({ ramp: dye(ROBE7), gain: 0.9, lift: -0.2, takes: 0.4 }), trim = b.stuff({ ramp: dye(ROBE7), gain: 1.3, lift: 0.2, takes: 0.5 });
  const chest = b.stuff({ ramp: dye(ROBE7), gain: 1.45, lift: 0.0, edge: true, whole: 4, takes: 0.55, paint: (u, v, tone) => { const deg = v > 0.5 ? v * 360 - 360 : v * 360, a = Math.abs(deg), open = clamp((u - 0.42) / 0.4) * 34; if (a < open) return a > open - 7 ? [skin, 1] : [skin, Math.max(1, tone - (Math.floor(u * 22) % 3 === 0 && a > 8 ? 1 : 0))]; return a < open + 7 && open > 2 ? 1 : 0; } });
  const iron = b.stuff({ ramp: PLATE, gain: 1.5, lift: -0.12, gloss: 0.95, shine: 1, edge: true, takes: 0.9, whole: 3 }), rim = b.stuff({ ramp: PLATE, gain: 1.4, lift: 0.08, takes: 0.8 }), wood = b.stuff({ ramp: WOOD7, gain: 1.5, lift: 0.06, edge: true, takes: 0.9 }), leather = b.stuff({ ramp: dye(LEATHER7), gain: 1.4, lift: -0.12, edge: true, whole: 4, takes: 0.5, paint: (u, v, tone) => (hash(Math.floor(u * 9), Math.floor(v * 7), 76) < 0.13 && tone > 0 ? -1 : 0) });
  const boot = b.stuff({ ramp: dye(BOOT8), gain: 1.4, lift: -0.13, edge: true, gloss: 0.95, whole: 3, takes: 0.5 }), cloth = b.stuff({ ramp: dye(BREECH7), gain: 1.4, lift: 0.0, whole: 4, takes: 0.5 }), hair = b.stuff({ ramp: dye(HAIR7), gain: 1.4, lift: 0.05, edge: true, takes: 0.5, whole: 3, paint: (_u, v, tone) => { const r = hash(Math.floor(v * 31), 3, 74); return tone > 1 && r < 0.26 ? -1 : r > 0.9 && tone > 1 && tone < 5 ? 1 : 0; } }), char = b.stuff({ ramp: dye(ASH8), gain: 0, lift: -0.4, takes: 0 }), pale = b.stuff({ ramp: dye(HAIR7), gain: 1.2, lift: 0.08, takes: 0.4 }), slate = b.stuff({ ramp: dye(SLATE7), gain: 1.4, lift: -0.04, edge: true, takes: 0.6 });
  const great7s: number[] = []; void great7;
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips, [ff, fl, fu] = s.face, [uf, ul, uu] = s.upper;
  // ================= HIS BOAR ==========================================================================================================================
  const blow = m.name === 'charge' ? sm((t - 0.1) / 0.3) * (1 - sm((t - 2.3) / 0.3)) : Math.max(0.6 * k, ...(m.strike ?? []).map(([, h]) => sm((t - h + 0.62) / 0.3) * (1 - sm((t - h - 0.15) / 0.3))), M.boar && (M.boar.P.limp ?? 0) > 0 ? 0.3 : 0);
  if (M.boar && !told.noBoar && !told.shade) {
    // (which way what hangs on it trails: by where it was a tenth of a second ago)
    let drift: V3 = [0, 0, 0];
    if (!m.moment) { const e = 0.1, was = momentAt(m, m.loop || t >= e ? t - e : 0).boar, B = M.boar, run = m.carry ? m.carry(t) - m.carry(Math.max(0, t - e)) : 0; if (was) { const p1 = boarPt(B, [0, 0, 10]), p0 = boarPt(was, [0, 0, 10]), q = sub(p0, p1); drift = [q[0] - run, q[1], q[2]]; const L = len(drift); if (L > 13) drift = mul(drift, 13 / L); drift = [drift[0], drift[1], Math.max(0, drift[2]) + 0.22 * Math.hypot(drift[0], drift[1])]; } }
    boarSolid(b, M.boar, { iron, leather, pale, dead: iron, drift, fist: M.great || M.free > 0.5 || (M.boar.P.free ?? 0) > 0 ? undefined : undefined }, t, M.boar.P.pulse ?? 0.2, M.eyes, blow);
  }

  if (told.noMan) return { b, hot, heart: s.neck, stone: held.head };
  // ================= HIS LEGS: dark breeches, black riding boots ===============================================================================================
  for (const q of ['L', 'R'] as const) {
    const hip = q === 'L' ? s.hipL : s.hipR, kn = q === 'L' ? s.kneeL : s.kneeR, an = q === 'L' ? s.ankleL : s.ankleR, he = q === 'L' ? s.heelL : s.heelR, to = q === 'L' ? s.toeL : s.toeR, ah = norm(sub(to, he)), r1 = sq(ah, norm(sub(kn, hip))), r2 = sq(ah, norm(sub(an, kn)));
    b.loft(`thigh${q}`, cloth, along([{ p: hip, x: 4.2, y: 3.8 }, { p: lerp3(hip, kn, 0.4), x: 3.9, y: 3.5 }, { p: lerp3(hip, kn, 0.85), x: 3.1, y: 2.9 }, { p: kn, x: 3.0, y: 2.8 }], r1, 7, 25), { cap: [true, true], dk: (_i, j) => (j % 3 === 1 ? -0.07 : 0.02) });
    b.loft(`boot${q}`, boot, along([{ p: lerp3(kn, an, 0.10), x: 3.5, y: 3.3 }, { p: lerp3(kn, an, 0.4), x: 3.4, y: 3.1, o: -0.4 }, { p: lerp3(kn, an, 0.8), x: 2.4, y: 2.3 }, { p: an, x: 2.5, y: 2.4 }], r2, 7, 25), { cap: [true, true] });
    b.loft(`cuff${q}`, boot, along([{ p: lerp3(kn, an, 0.03), x: 4.1, y: 3.9 }, { p: lerp3(kn, an, 0.17), x: 3.9, y: 3.7 }], r2, 7, 25), { cap: [true, true], dk: () => 0.1 });
    b.loft(`foot${q}`, boot, along([{ p: at3(he, [0, 0, 1], 1.2), x: 2.1, y: 2.1 }, { p: at3(lerp3(he, to, 0.45), [0, 0, 1], 1.4), x: 2.2, y: 2.5 }, { p: at3(lerp3(he, to, 0.85), [0, 0, 1], 0.8), x: 1.7, y: 2.6 }, { p: at3(to, ah, 1.0, [0, 0, 1], 0.4), x: 0.9, y: 1.5 }], [0, 0, 1], 7, 25), { cap: [true, true] });
    b.block(`strap${q}`, leather, at3(lerp3(he, to, 0.42), [0, 0, 1], 3.0), mul(ah, 0.9), mul(cross([0, 0, 1], ah), 2.7), [0, 0, 1.0]);
  }
  // ================= HIS TRUNK: his order's long coat, open on a hollow breast ===================================================================================
  const T = (c: V3, f: V3, l: V3, rx: number, ry: number, back = 1): V3[] => ring(c, mul(f, rx), mul(l, ry), 14, (d) => { const c0 = Math.cos(d * D); return c0 < -0.2 ? 1 + (back - 1) * Math.min(1, -c0 * 1.3) : 1; });
  const mid = (a: V3, c: V3): V3 => norm(add(a, c)), rd = B0.ribDeep, rh = B0.ribHalf, top = s.neck;
  b.loft('chest', chest, [
    T(at3(s.pelvis, hu, 2), hf, hl, B0.waistDeep + 1.9, B0.waistHalf + 1.9), T(s.waist, mid(cf, hf), mid(cl, hl), B0.waistDeep + 1.0, B0.waistHalf + 1.2), T(at3(s.ribs, cu, -0.5), cf, cl, rd + 1.0, rh + 1.0, 1.08),
    T(at3(lerp3(s.ribs, top, 0.45), cf, 0.3), mid(cf, uf), mid(cl, ul), rd + 1.8, rh + 2.0, 1.2), T(at3(lerp3(s.ribs, top, 0.8), uf, 0.2), uf, ul, rd + 1.3, B0.shoulderHalf - 0.6, 1.3), T(at3(top, uu, -0.6), uf, ul, rd * 0.8, B0.shoulderHalf * 0.66, 1.3), T(at3(top, uu, 1.6, uf, 0.4), uf, ul, 2.9, 3.2),
  ], { cap: [true, true], dk: (i, j) => (i === 3 && (j === 0 || j === 13) ? -0.06 : i > 2 && j % 4 === 2 ? -0.05 : 0.01) });
  b.loft('neck', skin, along([{ p: at3(top, uu, -1), x: 2.7, y: 2.6 }, { p: at3(s.head, fu, -B0.headR[2] * 0.7, ff, -0.6), x: 2.4, y: 2.3 }], uf, 9, 0));
  b.loft('belt', leather, [ring(at3(s.pelvis, hu, 5.2), mul(hf, B0.waistDeep + 2.5), mul(hl, B0.waistHalf + 2.5), 12, undefined, 15), ring(at3(s.pelvis, hu, 1.8), mul(hf, B0.pelvisDeep + 2.3), mul(hl, B0.pelvisHalf + 1.7), 12, undefined, 15)], {});
  { const c = at3(s.pelvis, hu, 3.5, hf, B0.waistDeep + 2.8); b.loft('buckle', rim, [ring(c, mul(hl, 2.0), mul(hu, 1.9), 7, undefined, 12), ring(at3(c, hf, 0.9), mul(hl, 1.5), mul(hu, 1.4), 7, undefined, 12)], { cap: [false, true] }); }
  b.loft('seat', robe, [ring(at3(s.pelvis, hu, 2.4), mul(hf, B0.pelvisDeep + 1.8), mul(hl, B0.pelvisHalf + 1.2), 10), ring(at3(s.pelvis, hu, -3.0), mul(hf, B0.pelvisDeep + 1.6), mul(hl, B0.pelvisHalf + 1.4), 10)], { cap: [true, true] });
  // (the coat's skirts: two torn halves, open up the middle)
  for (const [n, from, to] of [['skR', 0, 2.8], ['skL', 3.2, APRON - 1]] as const) {
    const cols = 7, rows = hung.apron[0].map((_, r) => Array.from({ length: cols }, (_z, j) => { const a = from + ((to - from) * j) / (cols - 1), i = Math.min(APRON - 2, Math.floor(a)), p = lerp3(hung.apron[i][r], hung.apron[i + 1][r], a - i), out = norm(sub([p[0], p[1], 0], [s.pelvis[0], s.pelvis[1], 0])), last = r === hung.apron[0].length - 1; return add(at3(p, out, (j % 2 ? 1.0 : -0.1) + (r ? 0.4 : 0.8)), last ? [0, 0, -5 * (hash(j, from > 0 ? 1 : 0, 78) - 0.55)] : [0, 0, 0]); }));
    b.loft(n, robe, rows, { open: true, back: ragIn, dk: (_i, j) => (j % 2 ? -0.1 : 0.05) });
  }
  // ================= HIS ORDER'S CLOAK, GONE TO RAGS: a mantle over the shoulders, a torn collar, nine strips ====================================================
  {
    const N = 15, mt = (h: number, ox: number, oy: number, sp: number, jag = 0): V3[] => Array.from({ length: N }, (_, j) => { const a = (sp - (j / (N - 1)) * sp * 2) * D, c = Math.cos(a); return add(at3(at3(top, uf, -c * (rd * (c > 0 ? 1.25 : 1.0) + ox) - 0.4, ul, Math.sin(a) * (B0.shoulderHalf + oy)), uu, h), mul(uu, jag ? jag * (hash(j, 4, 79) - 0.6) : 0)); });
    b.loft('mantle', rag, [mt(4.6, 0.2, -4.9, 118, 2.4), mt(1.4, 0.0, -5.0, 122), mt(0.4, 1.4, 0.2, 132), mt(-3.0, 2.4, 2.9, 138), mt(-8.4, 2.8, 3.8, 136, 5)], { open: true, back: ragIn, dk: (i, j) => (j % 3 === 1 ? -0.1 : 0.03) + (i === 0 ? 0.05 : 0) });
    b.loft('brooch', rim, along([{ p: at3(at3(top, uf, rd + 1.4, uu, -2.4), ul, 6.4), x: 1.7, y: 1.7 }, { p: at3(at3(top, uf, rd + 2.6, uu, -2.6), ul, 6.4), x: 1.1, y: 1.1 }], uu, 7), { cap: [true, true] });
    hung.rags.forEach((c, i) => {
      const n = c.length - 1, rows = c.map((p, r) => { const u = r / n, tn = norm(sub(c[Math.min(n, r + 1)], c[Math.max(0, r - 1)]), [0, 0, -1]), o = sq(sub(p, lerp3(s.neck, s.waist, 0.5)), tn), ac = cross(tn, o), w = 3.0 * (u < 0.55 ? 1 : 1 - 0.7 * ((u - 0.55) / 0.45) ** 1.3) * (0.85 + 0.35 * hash(i, r, 77)), tear = r === n ? 3.4 * (hash(i, 3, 78) - 0.3) : 0; return [at3(at3(p, tn, tear), ac, -w, o, -0.3), at3(p, o, 1.0), at3(at3(p, tn, -tear * 0.6), ac, w, o, -0.3)]; });
      b.loft(`rag${i}`, rag, rows, { open: true, back: ragIn, dk: (_i, j) => (i % 2 ? -0.09 : 0.03) + (j ? -0.1 : 0.04) });
    });
  }
  // ================= HIS ARMS: wide torn sleeves, out of them forearms like roots, cut with runes ================================================================
  for (const left of [true, false]) {
    const q = left ? 'L' : 'R', a = left ? s.shoulderL : s.shoulderR, e = left ? s.elbowL : s.elbowR, h = left ? s.handL : s.handR, ua = norm(sub(e, a)), fa0 = norm(sub(h, e)), ref = sq(cu, ua);
    b.loft(`arm${q}`, robe, along([{ p: at3(a, ua, -2.6), x: 2.2, y: 2.2 }, { p: at3(a, ua, -0.4), x: 4.0, y: 3.8 }, { p: lerp3(a, e, 0.4), x: 3.8, y: 3.5 }, { p: lerp3(a, e, 0.98), x: 3.5, y: 3.3 }], ref, 8, 20), { cap: [true, true], dk: (i, j) => (j % 3 === 1 ? -0.07 : 0.02) + (i === 2 ? -0.03 : 0) });
    const wrist = !left && M.free < 0.5 ? held.grip : left && held.both > 0.6 && !M.leftUp ? held.left : h, fa = norm(sub(wrist, e), fa0), L = len(sub(wrist, e)), r2 = sq(cu, fa), kh = 1.32;
    b.loft(`fore${q}`, foreS, along([{ p: at3(e, fa, 0.5), x: 2.7, y: 2.6 }, { p: at3(e, fa, L * 0.34), x: 2.7, y: 2.5 }, { p: at3(e, fa, L * 0.68), x: 2.1, y: 2.0 }, { p: at3(e, fa, L - 3.2), x: 1.85, y: 2.0 }], r2, 9, 20), { cap: [true, true] });
    // (the sleeve: hangs open below the arm by its own weight, its hem in tatters)
    const droop = Math.max(0, 1 - Math.abs(fa[2])), sl = (k0: number, r0: number, dn: number, jag: number): V3[] => { const c = add(at3(e, fa, L * k0), [0, 0, -dn * droop]); return ring(c, mul(r2, r0 + dn * 0.55 * droop), mul(cross(fa, r2), r0), 11, undefined, 20).map((p, j) => at3(p, fa, jag * (hash(j, left ? 5 : 6, 80) - 0.5))); };
    b.loft(`sleeve${q}`, robe, [sl(-0.1, 3.4, 0, 0), sl(0.14, 4.0, 0.6, 0), sl(0.36, 4.7, 1.9, 0.6), sl(0.55, 5.3, 3.2, 4.2)], { back: ragIn, dk: (_i, j) => (j % 3 === 1 ? -0.1 : 0.03) });
    if (left) {
      if (M.leftUp) grip(b, 'handL', skin, h, M.leftUp, fa, 1, kh);
      else if (held.both > 0.6) grip(b, 'handL', skin, held.left, held.up, fa, 1, kh);
      else claw(b, 'handL', skin, at3(h, fa, -0.8), fa, norm(add(mul(cu, -0.75), mul(cf, 0.35))), 1, 1.32, 0.42 + 0.14 * Math.sin(t * 5));
    } else if (M.free > 0.5) claw(b, 'handR', skin, at3(h, fa, -0.8), fa, [0, 0, -1], -1, 1.32, 0.25); else grip(b, 'handR', skin, held.grip, held.up, fa, -1, kh);
  }
  // ================= HIS HEAD ==================================================================================================================================
  const [hx, hy, hz] = B0.headR, c = s.head;
  const P = (deg: number, z: number, o = 0): V3 => at3(at3(c, fu, z * hz), ff, Math.cos(deg * D) * (hx * 1.02 + o), fl, Math.sin(deg * D) * (hy * 1.06 + o));
  {
    const look = m.name === 'spent' ? 1 - spent : 1;
    const face = b.stuff({ ramp: dye(ASH8), gain: 1.35, lift: 0.06, least: 1, takes: 0.7, paint: (u, v, tone) => {
      const deg = v > 0.5 ? v * 360 - 360 : v * 360, a = Math.abs(deg), h = 1 - u;
      if (a > 9 && a < 56 && h > 0.42 && h < 0.66) return [char, 0];
      const [d] = nearest(FACE, deg, h, hx * D, hz * 2);
      if (d < 0.55 && burn > 0.12) return [cut, 3 + Math.round(Math.min(1.6, burn))];
      return a > 26 && a < 66 && h < 0.42 && h > 0.12 ? -1 : a > 56 && a < 80 && h > 0.4 && h < 0.5 ? 1 : 0;
    } });
    // (a long hollow head: the brow broad, the cheekbones out, the cheeks fallen in, the jaw narrow)
    const FR: readonly (readonly [number, number, number])[] = [[1.0, 0.5, 0.55], [0.78, 0.86, 0.88], [0.42, 1.0, 1.0], [0.24, 1.0, 1.04], [0.0, 1.04, 0.98], [-0.35, 0.82, 0.96], [-0.72, 0.68, 0.94], [-1.1, 0.42, 0.74]];
    b.loft('face', face, FR.map(([z, wy, dx]) => ring(at3(c, fu, z * hz), mul(ff, dx * hx), mul(fl, wy * hy * 1.06), 16)), { cap: [true, true] });
    for (const q of [1, -1]) b.tri('nose', skin, at3(c, ff, hx * 0.98, fu, hz * 0.26), at3(at3(c, ff, hx * 0.94, fu, -hz * 0.4), fl, q * hy * 0.24), at3(c, ff, hx * 1.42, fu, -hz * 0.3), q > 0 ? 0.12 : -0.1);
    // (his eyes: sunk deep, burning pink)
    const eyeS = b.stuff({ ramp: HOT7, gain: 0, lift: 0.1 + 0.16 * Math.min(1.2, burn), takes: 0, glows: true, bold: 2.4 });
    if (look > 0.3) for (const q of [1, -1]) { const p = P(q * 31, 0.07, 0.5), n = norm(sub(p, at3(c, fu, 0.07 * hz))), a = norm(cross(fu, n)); b.block('eyes', eyeS, p, mul(a, told.shade ? 1.5 : 1.3), mul(fu, told.shade ? 1.0 : 0.95), mul(n, 0.5), 0); if (burn > 0.75) b.tri('eyes', eyeS, at3(p, fu, 0.9), at3(p, fu, -0.6), at3(at3(p, a, q * 4.2 * Math.min(1.3, burn)), fu, 2.4), -0.25); }
    // (heavy white brows drawn down over them)
    for (const q of [1, -1]) b.loft(`brow${q}`, hair, along([{ p: P(q * 7, 0.2, 1.1), x: 0.9, y: 1.0 }, { p: P(q * 30, 0.31, 1.3), x: 1.05, y: 1.1 }, { p: P(q * 58, 0.4, 0.9), x: 0.4, y: 0.4 }], fu, 5), { cap: [true, true], dk: () => -0.02 });
    // --- his hair: white, thin over the crown, long and lank down his back and before his shoulders
    const HR = (z: number, from: number, kk: number, bk: number): V3[] => Array.from({ length: 13 }, (_, j) => { const a = (from + ((360 - 2 * from) * j) / 12) * D; return at3(at3(c, fu, z * hz), ff, Math.cos(a) * hx * kk - bk, fl, Math.sin(a) * hy * kk * 1.06); });
    b.loft('hair', hair, [HR(1.16, 0, 0.45, 0.2), HR(0.98, 22, 0.98, 0.2), HR(0.5, 66, 1.3, 0.6), HR(0.0, 76, 1.46, 1.1), HR(-0.7, 88, 1.56, 1.9), HR(-1.4, 98, 1.6, 3.0), HR(-2.1, 108, 1.55, 4.6), HR(-2.9, 122, 1.3, 5.4)], { open: true, cap: [true, false], dk: (_i, j) => (j % 3 === 1 ? -0.17 : j % 3 === 2 ? -0.05 : 0.02) + (_i < 2 ? 0 : -0.03) });
    hung.locks.forEach((l, i) => { const n = l.length - 1, rows = l.map((p, r) => { const u = r / n, tn = norm(sub(l[Math.min(n, r + 1)], l[Math.max(0, r - 1)]), [0, 0, -1]), o = sq(sub(p, lerp3(s.neck, s.waist, 0.4)), tn), ac = cross(tn, o), w = 2.0 * (1 - 0.75 * u ** 1.8); return [at3(p, ac, -w), at3(p, o, 0.9), at3(p, ac, w)]; }); b.loft(`lock${i}`, hair, rows, { open: true, dk: (_r, j) => (i % 2 ? -0.12 : 0.03) + (j ? -0.06 : 0.02) }); });
    // --- the iron band of his order on his brow, its stone cracked through and burning
    b.loft('band', iron, [[0.64, 1.27], [0.38, 1.33]].map(([z, kk]) => Array.from({ length: 11 }, (_, j) => { const a = (-105 + j * 21) * D; return at3(at3(c, fu, (z + (j === 0 ? 0.0 : 0)) * hz), ff, Math.cos(a) * hx * kk * 1.04 + (Math.cos(a) < 0 ? 0.8 * Math.cos(a) : 0), fl, Math.sin(a) * hy * kk * (Math.cos(a) < 0.5 ? 1.22 : 1.1)); })), { open: true, dk: (_i, j) => (j % 4 === 2 ? 0.06 : 0) });
    { const p = P(0, 0.54, 2.2); b.block('gem', slate, p, mul(fl, 1.7), mul(fu, 1.9), mul(ff, 0.8)); for (const [y0, z0, y1, z1] of [[-0.9, 1.9, 0.5, 0.2], [0.5, 0.2, -0.3, -1.9]] as const) { const a0 = at3(at3(p, fl, y0), fu, z0, ff, 1.0), a1 = at3(at3(p, fl, y1), fu, z1, ff, 1.0), sd = mul(norm(cross(sub(a1, a0), ff)), 0.6); b.quad('gemcrack', hot, add(a0, sd), add(a1, sd), sub(a1, sd), sub(a0, sd), 0.15); } }
    // --- HIS BEARD, TO HIS BELT: off the jaw in long lank locks, drawn together to a point
    const ch = hung.plait, on = (u: number): V3 => { const x = clamp(u) * (ch.length - 1), i = Math.min(ch.length - 2, Math.floor(x)); return lerp3(ch[i], ch[i + 1], x - i); };
    const BR = (z: number, wy: number, o: number): V3[] => Array.from({ length: 11 }, (_, j) => { const a = (-86 + j * 17.2) * D, r = 1 - 0.1 * (j % 2); return at3(at3(c, fu, z * hz), ff, Math.cos(a) * (hx * 0.92 + o) * r + 0.2, fl, Math.sin(a) * hy * wy); });
    b.loft('beard', hair, [BR(-0.3, 1.0, 0.1), BR(-0.62, 1.02, 1.3), BR(-1.05, 0.98, 1.8), BR(-1.6, 0.8, 1.6)], { open: true, dk: (_i, j) => (j % 2 ? -0.1 : 0.03) });
    for (let i = 0; i < 9; i++) {
      const g = (i - 4) / 4, front = i % 2 === 0, L = (front ? 1.0 : 0.82) - 0.26 * Math.abs(g) + 0.07 * hash(i, 5, 79), n = 6, r0 = at3(at3(c, fu, -(0.8 + 0.25 * (1 - Math.abs(g))) * hz), ff, Math.cos(g * 1.15) * hx * 0.98, fl, Math.sin(g * 1.15) * hy * 0.95);
      const pt = Array.from({ length: n + 1 }, (_, j) => { const u = j / n, v = Math.min(1, u * L), wd = (3.9 * (1 - v) ** 0.8 + 0.5) * g, q = add(on(v), add(mul(fl, wd + 0.45 * Math.sin(v * 9 + i * 2)), mul(uf, (front ? 1.0 : 0) + 0.6 * Math.sin(Math.PI * v)))); return lerp3(r0, q, sm(u * 2.2)); });
      b.loft(`strand${i}`, hair, along(pt.map((p, j) => ({ p, x: 1.55 * (1 - (j / n) ** 2.6) + 0.18, y: 1.35 * (1 - (j / n) ** 2.6) + 0.16 })), uf, 5, i * 20), { cap: [true, true], dk: () => (i % 3 === 1 ? -0.14 : i % 3 === 2 ? 0.04 : -0.03) });
    }
    for (const q of [1, -1]) b.loft(`lip${q}`, hair, along([{ p: P(q * 5, -0.42, 1.2), x: 0.85, y: 0.9 }, { p: P(q * 28, -0.58, 1.6), x: 0.95, y: 0.9 }, { p: at3(P(q * 38, -1.2, 1.7), [0, 0, 1], -2.2), x: 0.3, y: 0.3 }], fu, 5), { cap: [true, true], dk: () => 0.06 });
  }
  // ================= AT HIS BELT: a rune stone of his order, cracked, on a thong ===================================================================================
  if (!told.shade) {
    const st = hung.stone, dn = norm(sub(st[3], st[2]), [0, 0, -1]), sx = sq(cl, dn), n0 = cross(dn, sx), c0 = at3(st[3], dn, 1.6);
    b.loft('thong', leather, along(st.map((p) => ({ p, x: 0.6, y: 0.6 })), cl, 4), {});
    b.loft('runestone', slate, [-1.1, 1.1].map((o) => [[-1.9, -2.4], [1.6, -2.6], [2.5, -0.4], [2.0, 2.4], [-0.6, 3.0], [-2.4, 1.2]].map(([x, z]) => at3(at3(c0, sx, x), dn, z, n0, o))), { cap: [true, true] });
    for (const o of [1.25, -1.25]) for (const [x0, z0, x1, z1] of SIGNS.water.map(([p, q, r, w]) => [p * 1.5, -q * 1.9, r * 1.5, -w * 1.9] as const)) { const a0 = at3(at3(c0, sx, x0), dn, z0, n0, o), a1 = at3(at3(c0, sx, x1), dn, z1, n0, o), sd = mul(norm(cross(sub(a1, a0), n0)), 0.5); b.quad('runestonecut', hot, add(a0, sd), add(a1, sd), sub(a1, sd), sub(a0, sd), -0.1); }
  }
  // ================= HIS STAFF; ITS LIGHT ON HIM ===================================================================================================================
  const face0 = M.yaw * D, across: V3 = [Math.sin(face0 + 0.15), -Math.cos(face0 + 0.15), 0];
  if (!told.noTongs) { const gt = M.great ?? held; staff(b, wood, iron, rim, hot, gt, across, t, true, told.eye, told.shade ? 0.72 : 1); { const n7 = b.partNames(), F = (at: number): number => b.stuff({ ramp: HOT7, gain: 0, lift: at + 0.06 * Math.min(1.2, burn) - 0.3 * spent, takes: 0, glows: true, bold: 1.4 }), by: Record<string, number> = { runerim: F(0.1), runegold: F(0.33), runeheart: F(0.5) }; for (const q of b.tris) { const v = by[n7[q.g]]; if (v !== undefined) { q.m = v; great7s.push(v); } } } if (!told.shade) b.bulb = { at: gt.head, r: 27 + 7 * Math.min(1.4, burn), k: 0.56 + 0.18 * Math.min(1.4, burn), ramp: PINK5, skip: /^(staff|ring|rune|stafff)/ }; }
  const heart = lerp3(s.ribs, s.neck, 0.35);
  if (M.boar && !told.noBoar && !told.shade) beastAir(b, fr, hot);
  told.more?.(b, s, hot, iron, leather);
  // ================= HIS DEATH: crushed in to his heart ==============================================================================================================
  if (dying) {
    const g = crushAt(t), n = b.partNames(), mine = (q: { g: number }): boolean => !/^(staff|ring|rune(rim|gold|heart))/.test(n[q.g]);
    if (g <= 0.02) { const keep = b.tris.filter((q) => !mine(q)); b.tris.length = 0; b.tris.push(...keep); b.bulb = null; } else if (g < 1) for (const q of b.tris) if (mine(q)) (q as { p: unknown }).p = q.p.map((p) => { const d = sub(p, heart), a = 5 * (1 - g), c = Math.cos(a), s0 = Math.sin(a); return add(heart, mul([d[0] * c - d[1] * s0, d[0] * s0 + d[1] * c, d[2]] as V3, Math.max(0.02, g))); });
    // (the staff stands, its fire gone down; then it topples, and rings once on the stone)
    const out7 = sm((t - END.burst) / 1.2), f0 = clamp((t - END.staff[0]) / (END.staff[1] - END.staff[0])), fall = f0 >= 1 ? 1 - 0.035 * Math.max(0, Math.sin((t - END.staff[1]) * 16)) * Math.exp(-(t - END.staff[1]) * 9) : f0 ** 2.6;
    if (out7 > 0) for (const q of new Set([hot, ...great7s])) { b.stuffs[q].lift = (b.stuffs[q].lift ?? 0) * (1 - out7) - 0.34 * out7; }
    if (fall > 0) { const O = held.butt, a = fall * 87.5 * D, dx: V3 = [0.42, 0.91, 0], ax = cross([0, 0, 1], dx); for (const q of b.tris) if (!mine(q)) { const r = (v: V3): V3 => { const u = v[2], w = dot(v, dx), k = dot(v, ax); return add(add(mul(dx, w * Math.cos(a) + u * Math.sin(a)), mul(ax, k)), [0, 0, u * Math.cos(a) - w * Math.sin(a)]); }; (q as { p: unknown }).p = q.p.map((p) => { const v = add(O, r(sub(p, O))); return [v[0], v[1], v[2] + 2.2 * fall] as V3; }); (q as { n: V3 }).n = r(q.n); } }
  }
  void tick;
  return { b, hot, heart, stone: held.head };
}

/** THE BOAR'S BREATH, in torn heaps out of its snout at each snort; and the SPARKS its iron hooves strike as they come down. */
const SNORTS: Record<string, readonly number[]> = { idle: [0.62, 3.32], charge: [0.36, 0.86, 1.5], gore: [0.5, 1.0], stomp: [0.5, 0.72], winded: [0.5, 1.17, 1.84, 2.5], power: [0.9], flame: [0.62], frost: [0.62], lightning: [0.62], poison: [0.62] };
function beastAir(b: Solid7, fr: WnFrame, hot: number): void {
  const { m, t, M } = fr, B = M.boar!;
  if ((B.P.limp ?? 0) > 0) return;
  const H = boarHead(B);
  let puff = -1;
  // (torn streaks blown down and out of each nostril: they start close, spread, thin out, break, and are gone in under half a second)
  for (const s0 of SNORTS[m.name] ?? []) for (const q of [1, -1]) for (let i = 0; i < 5; i++) {
    const u = (t - s0 - hash(i, q + 2, 95) * 0.07) / (0.3 + 0.1 * hash(i, q + 3, 96));
    if (u <= 0 || u >= 1) continue;
    if (puff < 0) puff = b.stuff({ ramp: ramp7('#a4a6bc', '#b2b4c8', '#c2c4d4', '#d2d4de', '#e0e0e6', '#ecebee', '#f8f6f4'), gain: 0.4, lift: 0.3, takes: 0, glows: true });
    const k = 1 - (1 - u) ** 2.2, fan = (i - 2) / 2, way = norm(add(H.f, add(mul(H.l, q * (0.3 + 0.12 * i)), [0, 0, 0.2 * fan - 0.12]))), root = H.at(23.4, q * 1.6, -6.8), far = (15 + 20 * hash(i, q + 4, 97)) * k, long = (5 + 15 * Math.sin(Math.PI * Math.min(1, u * 1.1))) * (0.7 + 0.5 * hash(i, 5, 98)), y = cross(way, sq([0, 0, 1], way)), x = cross(way, y), bits = u > 0.45 ? 4 : 3;
    for (let j = 0; j < bits; j++) { const v = (j + 0.5) / bits, w = (0.62 - 0.16 * j) * (1 - 0.6 * u), L = long / bits * (0.62 - 0.3 * u), at0 = far - long * v, bow = 1.8 * Math.sin(at0 * 0.2 + i * 1.7) * u; if (at0 < 0 || w < 0.1) continue; b.block('puff', puff, add(root, add(mul(way, at0), add(mul(y, bow), [0, 0, 2.4 * u * u]))), mul(way, L), mul(x, w), mul(y, w), 0.15); }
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
const HOT_RIM = '#ffd2e4';
/** So much greater than he: three men high. */
export const SHADE_SIZE = 2.02;
/** HIS SHADE'S LIGHT: its body dark wine, thin as smoke; its edges, hands, beard and hair bright. */
export const WINE = ramp7('#22051c', '#320823', '#460c2c', '#5e1236', '#7c1a44', '#a02858', '#cc4274'), GLARE = ramp7('#6e1440', '#9a2054', '#cc386e', '#f45c90', '#ff8cb0', '#ffbcd0', '#fff0ec');
export const SMOKE7 = WINE, WISP7 = GLARE;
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
  const { m, t, M } = fr, bl = build(fr, { ...told, eye: stage(view, 0, 0, { w: 8, h: 8 }).eye });
  const boar = !m.foot && M.boar;
  const grains: [V3, string, number][] = [];
  const pts = [...(bl ? bl.b.tris.flatMap((q) => q.p as readonly V3[]) : []), ...grains.map((g) => g[0])], can = fit(pts, view), { w: W, h: H, ax, ay } = can, st = stage(view, ax, ay, can);
  let out: Px, z: Float32Array | null = null;
  if (bl) {
    const dr = paint7(bl.b, st, [], W, H, null, null, HOT7);
    out = dr.px; z = dr.z;
    if (rim) { edge(out, rim); airy(out, dr); }
    if (boar && ((boar.P.ash ?? 0) > 0 || (boar.P.limp ?? 0) > 0)) ashen(out, dr, boar, t, st, M.held.head, M.held.butt);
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
    if (q === 2) out.d[k * 4 + 3] = 190;
    if (q >= 0) continue;
    let air = false, body = false;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const w = at(k + j * W + i); if (w > 0) air = true; else if (w === 0) body = true; }
    if (air && !body) out.d[k * 4 + 3] = 0;
  }
}
let HEART0: V3 | null = null;
const HEART = (): V3 => (HEART0 ??= [-4, 0, 48]);
/** THE DEAD BOAR: no pink edge on it any more. First the fire of its signs runs out of it over the floor to him, up his staff and into the ring; then it goes grey from the legs up, and falls in on
 * itself as ash. */
const FIRE_RUNS = [1.0, 2.05] as const;
const ASHES = [[44, 40, 52], [68, 63, 74], [94, 88, 97], [122, 116, 122], [150, 144, 147], [178, 172, 172], [206, 200, 197]] as const;
function ashen(out: Px, d: { piece: Int32Array; names: readonly string[]; stuff: Int32Array; tone: ArrayLike<number> }, B: BoarN, t: number, st: Stage, head: V3, butt: V3): void {
  const W = out.w, H = out.h, cr = B.P.crumble ?? 0, ash = B.P.ash ?? 0, is = d.names.map((n) => n.startsWith('boar')), burns = d.names.map((n) => /sign|vein|eye|flare/.test(n)), mine = (k: number): number => (d.stuff[k] < 0 || d.piece[k] < 0 ? 0 : is[d.piece[k]] ? 1 : 2);
  // (from its hooves to its back, on the picture; and its floor)
  const [ax, ay] = st.at(boarPt(B, [0, 0, 6])), [bx, by] = st.at(boarPt(B, [0, 0, 36])), L2 = Math.max(260, (bx - ax) ** 2 + (by - ay) ** 2);
  let low = 0;
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    const k = y * W + x;
    if (!out.d[k * 4 + 3]) continue;
    const q = mine(k);
    if (q === 2) continue;
    if (q === 0) { let b = 0, o = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const w = mine(k + j * W + i); if (w === 1) b++; else if (w === 2) o++; } if (!b || o) continue; if (d.stuff[k] < 0 && (out.d[k * 4] > 90 || cr > 0 || ash > 0)) out.d[k * 4 + 3] = 0; continue; }
    low = Math.max(low, y);
    const up = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / L2), grey = ash * 1.45 - 0.16 - up - 0.16 * (hash(x >> 1, y >> 1, 9012) - 0.5);
    if (grey <= 0) continue;
    if (grey < 0.05 && ash < 0.98) { const c = HOT7[hash(x, y >> 1, 9013) < 0.4 ? 4 : 2]; out.d[k * 4] = c[0]; out.d[k * 4 + 1] = c[1]; out.d[k * 4 + 2] = c[2]; continue; }
    const l = (out.d[k * 4] * 0.35 + out.d[k * 4 + 1] * 0.45 + out.d[k * 4 + 2] * 0.2) / 255, c = burns[d.piece[k]] ? ASHES[0] : ASHES[Math.max(0, Math.min(6, Math.round(0.7 + l * 6.2 - (hash(x >> 1, y >> 1, 9014) < 0.14 ? 1 : 0))))];
    out.d[k * 4] = c[0]; out.d[k * 4 + 1] = c[1]; out.d[k * 4 + 2] = c[2];
  }
  if (cr > 0) {
    // (it falls in: what is highest sinks deepest, breaking up as it goes, till a low heap of ash lies there and blows away)
    const was = out.d.slice(), him = (k: number): boolean => mine(k) === 2 || (mine(k) === 0 && was[k * 4 + 3] > 0), sink = 1 - 0.82 * sm(cr * 1.1);
    for (let k = 0; k < W * H; k++) if (mine(k) === 1) out.d[k * 4 + 3] = 0;
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
      const k = y * W + x; if (mine(k) !== 1 || !was[k * 4 + 3]) continue;
      const h = low - y, Y = Math.round(low - h * sink * (0.96 + 0.045 * Math.sin(x * 0.09) + 0.03 * hash(x >> 2, 4, 9015)) + 1.6 * cr * (hash(x >> 1, y >> 1, 9015) - 0.5)), X = Math.round(x + (x - ax) * 0.16 * cr), j = Y * W + X;
      if (cr > 0.62 && hash(x >> 1, y >> 1, 9011) < (cr - 0.62) * 2.4) continue;
      if (X < 2 || X >= W - 2 || Y < 2 || Y >= H - 2 || him(j)) continue;
      for (const g of [j, j + 1]) if (g === j || !out.d[g * 4 + 3]) for (let c = 0; c < 4; c++) out.d[g * 4 + c] = was[k * 4 + c];
    }
  }
  // --- the fire: three torn threads from the sign on its plate, along the floor, up him to the ring
  const u = (t - FIRE_RUNS[0]) / (FIRE_RUNS[1] - FIRE_RUNS[0]);
  if (u <= 0 || u >= 1) return;
  // (down off its shoulder, in a long bend over the floor to the staff's foot, and up it to the ring)
  const S0 = st.at(boarPt(B, [9, 0, 34])), S3 = st.at([butt[0], butt[1], 0]), S4 = st.at(head), S1: [number, number] = [S0[0] + (S3[0] - S0[0]) * 0.25, Math.max(S0[1], S3[1]) + 7], S2: [number, number] = [S0[0] + (S3[0] - S0[0]) * 0.75, Math.max(S0[1], S3[1]) + 5];
  const at = (v: number): [number, number] => { if (v > 0.68) { const e = clamp((v - 0.68) / 0.32); return [S3[0] + (S4[0] - S3[0]) * e, S3[1] + (S4[1] - S3[1]) * e]; } const e = v / 0.68, a = (1 - e) ** 3, b = 3 * e * (1 - e) ** 2, c = 3 * e * e * (1 - e), f = e ** 3; return [a * S0[0] + b * S1[0] + c * S2[0] + f * S3[0], a * S0[1] + b * S1[1] + c * S2[1] + f * S3[1]]; };
  const put = (x: number, y: number, c: number, a = 255): void => { x = Math.round(x); y = Math.round(y); if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return; const k = (y * W + x) * 4; out.d[k] = HOT7[c][0]; out.d[k + 1] = HOT7[c][1]; out.d[k + 2] = HOT7[c][2]; out.d[k + 3] = a; };
  for (let n = 0; n < 3; n++) {
    const h0 = u * 1.5 - n * 0.09, t0 = h0 - 0.55;
    for (let i = 0; i <= 260; i++) { const v = i / 260; if (v > h0 || v < t0) continue; const e = (v - t0) / 0.55, [x, y] = at(v), w = (Math.sin(v * 21 + n * 2.1 + t * 9) * 5 + (n - 1) * 5) * Math.sin(Math.PI * Math.min(1, v / 0.68)), r = e * 1.7; if (e < 0.45 && hash(i >> 3, n + Math.floor(t * 15), 9016) < 0.5 - e) continue; for (let o = -2; o <= 2; o++) { const q = Math.abs(o); if (q > r + 0.4) continue; put(x + w * 0.35, y + w * 0.5 + o, q < 0.6 ? (e > 0.5 ? 6 : 4) : q < 1.6 ? (e > 0.6 ? 5 : 3) : 2); } if (hash(i, n, 9017) < 0.05) put(x + w * 0.35 + 3 * (hash(i, 1, 9018) - 0.5), y + w * 0.5 - 3 - 6 * hash(i, 2, 9018), 4); }
  }
}
/** HIS SHADE, NOVEMBER'S (“I take it back, I like the old shade better”; art/endless_boss.ts paintShade): his own long thin figure made great, a staff in its fist, AND OF LIGHT: the body dark wine and
 * thin as smoke, the hall seen through it by a third; edges, hands, beard and hair bright; beard, hair and rags running upward in torn tongues; two burning eyes under the iron band; below the knee it
 * frays out into streaks. `grow` how far it is risen. Its anchor is his floor point. */
export function paintShadeN(fr0: WnFrame, t: number, view: PaintView, grow = 1, lean = 0, _banded = false): Painted {
  // (what hangs on it hangs as his does, blown back, and its last third licks upward like a flame's tip)
  const s = fr0.M.s, back = norm([-s.chest[0][0], -s.chest[0][1], 0] as V3), side: V3 = [s.chest[1][0], s.chest[1][1], 0], lick = (c: readonly V3[], up: number, out: number, k0: number): V3[] => { let L = 0; return c.map((p, i) => { if (i) L += len(sub(p, c[i - 1])); const u = i / (c.length - 1), a = Math.max(0, (u - 0.4) / 0.6), w = Math.sin(t * 5.2 + k0 * 2.1 - u * 4.5) * 1.5 * u; return add(p, add(mul(back, out * u ** 1.5 + 0.4 * w), add(mul(side, w), [0, 0, L * up * a * a]))); }); };
  const H = fr0.hung, hung = { ...H, rags: H.rags.map((c, i) => lick(c, 0.16 + 0.15 * (i % 3), 8 + (i % 4) * 2.4, i)), locks: H.locks.map((c, i) => lick(c, 0.28 + 0.14 * (i % 2), 6 + (i % 3) * 2, i + 9)), plait: lick(H.plait, 0.1, 0.5, 3) }, fr = { ...fr0, hung };
  const { b } = build(fr, { shade: true, noBoar: true, eye: stage(view, 0, 0, { w: 8, h: 8 }).eye }), O: V3 = [s.pelvis[0], s.pelvis[1], 0], k = 1 + (SHADE_SIZE - 1) * grow, far = Math.hypot(SHADE.behind, SHADE.side) * grow, a0 = Math.atan2(SHADE.side, -SHADE.behind);
  const off: V3 = [Math.cos(a0) * far + lean, Math.sin(a0) * far, SHADE.up * grow];
  for (const q of b.stuffs) { q.paint = undefined; q.gloss = undefined; q.takes = 0; q.edge = false; q.whole = 7; if (!q.glows) q.gain = 1.2; }
  for (const q of b.tris) (q as { p: unknown }).p = q.p.map((p) => add(add(mul(sub(p, O), k), O), off));
  b.glows.length = 0; b.bulb = null;
  const can = fit(b.tris.flatMap((q) => q.p as readonly V3[]), view, 12), st = stage(view, can.ax, can.ay, can), dr = paint7(b, st, [], can.w, can.h, null, null, HOT7), out = new Px(can.w, can.h), W = can.w, Hh = can.h, f = Math.floor(t * 8);
  // --- what each dot is: 1 its body, 2 what is bright on it (hair, beard, hands, face), 3 its staff, 4 what burns
  const kind = dr.names.map((n) => (/^(eyes|rune|staffrune|gemcrack)/.test(n) ? 4 : /^(staff|ring)/.test(n) ? 3 : /^(hair|beard|strand|lock|lip|brow|hand|fore|nose)/.test(n) ? 2 : 1)), at = (i: number): number => (dr.stuff[i] < 0 || dr.piece[i] < 0 ? 0 : kind[dr.piece[i]]);
  const noise = (x: number, y: number, q: number): number => { const i = Math.floor(x), j = Math.floor(y), a = x - i, e = y - j, A = a * a * (3 - 2 * a), E = e * e * (3 - 2 * e); return (hash(i, j, q) * (1 - A) + hash(i + 1, j, q) * A) * (1 - E) + (hash(i, j + 1, q) * (1 - A) + hash(i + 1, j + 1, q) * A) * E; };
  const kneeY = Math.min(st.at(add(mul(sub(s.kneeL, O), k), add(O, off)))[1], st.at(add(mul(sub(s.kneeR, O), k), add(O, off)))[1]) + 8, footY = can.ay - SHADE.up * grow * 0.8 + 26, heart = st.at(add(mul(sub(lerp3(s.ribs, s.neck, 0.3), O), k), add(O, off)));
  const set = (i: number, c: RGB, a: number): void => { out.d[i * 4] = c[0]; out.d[i * 4 + 1] = c[1]; out.d[i * 4 + 2] = c[2]; out.d[i * 4 + 3] = a; };
  for (let y = 2; y < Hh - 2; y++) for (let x = 2; x < W - 2; x++) {
    const i = y * W + x, q = at(i); if (!q) continue;
    // (below the knee it frays: upright streaks, fewer and thinner the lower)
    const low = clamp((y - kneeY) / Math.max(8, footY - kneeY)); if (low > 0 && q !== 3 && noise(x * 0.42, y * 0.045 - t * 1.6, 201) < 0.2 + 0.62 * low) continue; if (low > 0 && q === 3 && noise(x * 0.5, y * 0.05 - t, 202) < 0.15 + 0.4 * low) continue;
    const T = dr.tone[i], smoke = noise(x * 0.055 + 3, y * 0.045 + t * 1.3, 203) - 0.5;
    if (q === 4) { set(i, /^(rune(gold|heart)|eyes)/.test(dr.names[dr.piece[i]]) ? [255, 246, 220] : GLARE[3], 255); continue; }
    if (q === 2) { set(i, GLARE[Math.max(1, Math.min(6, T + 1))], 238); continue; }
    // (its edge: bright where it is turned to the light or away from the dark, broken, never one line round it)
    let rim = 0, inner = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const j = i + dy * W + dx; if (!at(j)) rim = dy < 0 || dx < 0 ? 2 : Math.max(rim, 1); else if (dr.piece[j] !== dr.piece[i] && dr.z[j] < dr.z[i] - 7) inner = 1; }
    const br = noise(x * 0.11, y * 0.11 + t * 1.8, 204);
    if (rim && br > (rim === 2 ? 0.2 : 0.5) + 0.3 * low) { set(i, GLARE[rim === 2 ? (br > 0.62 ? 4 : 3) : 2], 245); continue; }
    if (inner && br > 0.42) { set(i, GLARE[1], 220); continue; }
    if (q === 3) { set(i, WINE[Math.max(2, Math.min(6, T + 1))], 214); continue; }
    // (its body: three broad steps, warmer toward the heart, curls of smoke in it)
    const h = 1 - Math.hypot((x - heart[0]) / 58, (y - heart[1]) / 84), v = 0.55 * T + 2.1 * Math.max(0, h) + 3.2 * smoke; set(i, WINE[v < 1.1 ? 1 : v < 2.3 ? 2 : v < 3.4 ? 3 : 4], v < 1.1 ? 150 : 168);
  }
  // (torn tongues off its crown, its shoulders, its arms: they stand on what is bright)
  const src = out.d.slice();
  for (let x = 2; x < W - 2; x++) for (let y = 14; y < Hh; y++) { const i = y * W + x; if (!src[i * 4 + 3] || src[(i - W) * 4 + 3] || y > kneeY - 20) continue; const q = at(i), g = noise(x * 0.17 + 0.05 * y, f * 0.9, 205), L = (q === 3 ? 6 : 15) * Math.max(0, g - 0.5) * 2; for (let e = 1; e < L; e++) { const j = (y - e) * W + x + Math.round(0.25 * e * Math.sin(x * 0.2 + f)); if (y - e < 1 || src[j * 4 + 3]) break; set(j, GLARE[e < L * 0.35 ? 4 : e < L * 0.7 ? 2 : 1], e < L * 0.7 ? 235 : 170); } }
  void _banded;
  return { px: out, ax: can.ax, ay: can.ay };
}
void len;
