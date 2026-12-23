// THE STOKER PAINTED ANEW: floor 3's side boss, the same man, as a solid of flat pieces (art/anew_solid.ts). How he MOVES is art/stoker_anew_moves.ts; the
// bake, tools/stoker_anew_bake.ts. In the game behind STOKER_ANEW (godot/scripts/stoker_anew.gd), off.
// WHO HE IS stays (art/stoker.ts, docs/mockups/stoker): the prison's huge fire-stoker FUSED WITH THE FURNACE: an iron firebox for a chest, coals behind its
// grate, a flue on his back, a furnace mask with a grille, scorched leather, a great shovel; twice the knight; “Everything drawn should not just look like
// shapes”; his death, “Furnace explodes”.
// WHAT IS NEW: CAST IRON THAT HAS BEEN RED HOT TOO OFTEN: black scale that flakes, and under it, where it was glowing, straw, violet and blue. THE FIRE IS HIS
// LAMP (`lampOf`): deep behind thick bars; what of him it sees is lit by it, with the bars' shadow in it, and nothing else of him is.
// Lengths are the heroes' (art/skeleton.ts): x the way he faces, y to his left, z up; 1 is a picture dot.
import type { Px } from '../engine/px';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { RGB } from './anew_solid';
import { at3, clamp, grip, mixn, openHand, sm, sq, turn } from './gking_anew';
import { stage } from './skin';
import type { PaintView, Stage } from './skin';
import { ST_BODY } from './stoker';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { Skeleton, V3 } from './skeleton';

const D = Math.PI / 180, TAU = Math.PI * 2;
const B = ST_BODY;
/** The canvas, and the point on it that stands on the floor. */
export const SA_CANVAS = { w: 640, h: 480, ax: 320, ay: 330 };

// --- WHAT HE IS MADE OF: seven tones each, darkest first ----------------------------------------------------------------------------------
/** The black scale on him. */
const SCALE = ramp7('#0a0818', '#120f22', '#1b172c', '#282338', '#3a3346', '#565058', '#9c9290');
/** Iron where it is rubbed bare. */
const IRON = ramp7('#0e0c20', '#1a172e', '#2a263e', '#3e384c', '#585060', '#7e7476', '#c4b8ae');
/** The colours of burnt steel: straw nearest the fire, violet, blue. */
const STRAW = ramp7('#1e0c1e', '#381824', '#582e26', '#7e4c2a', '#a4703a', '#c89a5c', '#f0d49a');
const VIOL = ramp7('#120a24', '#1f1136', '#33194a', '#4c2a60', '#6a4278', '#906a98', '#ccaac8');
const BLUE = ramp7('#0b0c26', '#121738', '#1b254c', '#293764', '#3e5078', '#687c9c', '#aebccc');
const RUST = ramp7('#1c0a1a', '#36141e', '#5a2620', '#823e22', '#ac602e', '#d48c4c', '#f6c68c');
/** Scorched leather. */
const LEATHER = ramp7('#120818', '#200e1e', '#341a22', '#4c2826', '#683c2c', '#8c5a3c', '#c08e62');
/** Coal, by how hot it is: its crust; what is between. */
export const COAL = ramp7('#140a14', '#260e18', '#48121c', '#7e1e1a', '#bc3a18', '#f07420', '#ffbc48');
export const HOT = ramp7('#4a0c1c', '#8c1a1a', '#d23c16', '#fb7a1c', '#ffb236', '#ffe07c', '#fffbe4');
/** What his fire makes of a plane it falls on, four steps up. */
const LIT4 = [[122, 34, 26], [206, 74, 26], [250, 142, 44], [255, 214, 122]] as const;
const EYE = ramp7('#5a0c3a', '#8e1450', '#d02470', '#ff4f8a', '#ff86a8', '#ffc4c8', '#fff4ee');
const GOLD_EYE = ramp7('#5a2408', '#a04a10', '#e08a20', '#ffc040', '#ffdc70', '#fff0a8', '#fffbe0');

/** HIS SHOVEL: as broad as the hero; its lip where today's was. From the top of its haft, along it. */
export const SPADE = { haft: 57, blade: 31, half: 14.5, wall: 5.5, lift: 20 } as const;
export interface Spade { top: V3; socket: V3; heel: V3; lip: V3; way: V3; blade: V3; face: V3; across: V3 }
/** Where it is: `at` a point of the haft `hold` down from its top; the haft's way; the way its floor faces. */
export function spadeOf(at: V3, way: V3, faceHint: V3, hold: number): Spade {
  let f = sub(faceHint, mul(way, dot(faceHint, way)));
  f = len(f) > 1e-3 ? norm(f) : norm(cross(way, [0, 1, 0]), [0, 0, 1]);
  const across = norm(cross(f, way), [0, 1, 0]), top = at3(at, way, -hold), socket = at3(top, way, SPADE.haft);
  const blade = turn(way, across, -SPADE.lift), face = norm(cross(blade, across)), heel = at3(socket, blade, 1.5);
  return { top, socket, heel, lip: at3(heel, blade, SPADE.blade), way, blade, face, across };
}

/** Let go of, `k` of the way down: it falls flat at his right. */
export const droppedAt = (k: number): Spade => { const a = mixn(-34, 0, k) * D; return spadeOf([mixn(8, -14, k), -56, mixn(66, 2.6, k * k)], norm([0.86 * Math.cos(a), -0.42 * Math.cos(a), Math.sin(a)]), [0, 0, 1], 4); };
/** HIS FIREBOX'S MOUTH: half as wide; its foot under its middle; where its arch springs, and how high that goes. */
export const MOUTH = { half: 15, foot: -14, spring: 4, arch: 11, deep: 15, proud: 25.5, down: 3 } as const;
const archAt = (y: number): number => MOUTH.spring + MOUTH.arch * Math.sqrt(Math.max(0, 1 - (y / MOUTH.half) ** 2));
export interface Frame3 { c: V3; f: V3; l: V3; u: V3 }
/** The belly's own middle and ways (`sway`: hung behind his steps). */
export function bellyFrame(s: Skeleton, sway: V3 = [0, 0, 0]): Frame3 {
  const [f, l, u] = s.belly;
  return { c: add(at3(lerp3(s.waist, s.ribs, 0.55), f, 2.6, u, -2.4), sway), f, l, u };
}
export function mouthFrame(s: Skeleton, sway?: V3): Frame3 {
  const b = bellyFrame(s, sway);
  return { ...b, c: at3(b.c, b.f, MOUTH.proud, b.u, -MOUTH.down) };
}

/** What a moment says that the bones do not. */
export interface StokeSay {
  /** His fire: 0 out; 0.55 as he breathes; 1 roaring; 1.6 white. His two barred doors, 0 shut to 1 thrown wide. */
  heat: number; doorL: number; doorR: number;
  spade: Spade | null;
  /** Let go of: it falls and lies at his right: how far (0 to 1). */
  dropped?: number;
  /** His left hand: 0 hanging half shut, 1 open, 2 round `gripL` (a bar, the haft); the right one's if it has let go of the shovel. */
  left: number; gripL?: V3; right?: number; gripR?: V3;
  /** Coals heaped on the shovel (0 to 1), and how hot. */
  load: number; hot: number;
  gold: number;
  /** Fire thrown out of his mouth (0 to 1), how far; the shovel's lip scraping sparks off the floor; sparks out of his grate: how hard, how long since. */
  gout: number; reach: number; scrape: number; burst: { k: number; since: number } | null;
  smoke: number;
  /** His skirt flung up by the wind of it (0 to 1). `cold`: what the blade tears is air and old iron, no fire. The sparks his shovel ploughs up to both sides as he runs; sparks off his iron soles; his shovel out of his hands and elsewhere. */
  up?: number; cold?: number; bow?: number; soles?: number; gone?: number;
  /** His plates bursting (0 to 1): every seam white. */
  over: number;
  /** Where the lip was, these last moments (its heel and its lip, oldest first). */
  smear: readonly (readonly [V3, V3])[];
  /** What hangs, behind him: the skirt's hem dragged; the belly. */
  drag: V3; sway: V3;
}
export interface SaFrame { s: Skeleton; x: StokeSay; t: number; /** Seconds since he burst (stoker_anew_fall.ts). */ fall?: number }

// --- the paint of each stuff --------------------------------------------------------------------------------------------------------------
export const smooth2 = (x: number, y: number, s: number): number => {
  const i = Math.floor(x), j = Math.floor(y), a = sm(x - i), c = sm(y - j);
  return mixn(mixn(hash(i, j, s), hash(i + 1, j, s), a), mixn(hash(i, j + 1, s), hash(i + 1, j + 1, s), a), c);
};
interface Mats { scale: number; iron: number; straw: number; viol: number; blue: number; rust: number; leather: number; strap: number; coal: number; seam: number; fire: number; hole: number; wall: number; eye: number; lip: number; wire: number; [k: string]: number }
/** A plate of cast iron: how big it is in dots (`w` along u, `h` round v), how hot it has been at a place of it (0 to 1), its own number. */
export function mats(b: Solid7, x: StokeSay): Mats & { cast: (w: number, h: number, burnt: (u: number, v: number) => number, id: number, bare?: number) => number } {
  const M = {} as Mats;
  M.iron = b.stuff({ ramp: IRON, gain: 1.7, lift: -0.02, gloss: 0.9, shine: 1, edge: true });
  M.straw = b.stuff({ ramp: STRAW }); M.viol = b.stuff({ ramp: VIOL }); M.blue = b.stuff({ ramp: BLUE }); M.rust = b.stuff({ ramp: RUST });
  M.scale = b.stuff({ ramp: SCALE, gain: 1.65, lift: -0.06, edge: true });
  M.leather = b.stuff({ ramp: LEATHER, gain: 1.45, lift: -0.09, edge: true, paint: (u, v, t) => { const n = smooth2(u * 9, v * 5, 21); return n > 0.7 ? -1 : n < 0.16 && t > 1 ? 1 : 0; } });
  M.strap = b.stuff({ ramp: LEATHER, gain: 1.5, lift: 0.02, edge: true });
  M.bar = b.stuff({ ramp: SCALE, gain: 1.3, lift: -0.16, edge: true });
  M.wire = b.stuff({ ramp: IRON, gain: 1.4, lift: 0.14, bold: 1.8 });
  // (tone by how hot it is, whatever the light: `u` says it)
  M.fire = b.stuff({ ramp: HOT, takes: 0, glows: true, bold: 1.5, paint: (u, _v, t) => clamp(Math.round(u), 0, 6) - t });
  M.coal = b.stuff({ ramp: COAL, takes: 0, glows: true, paint: (u, _v, t) => clamp(Math.round(u), 0, 6) - t });
  M.eye = b.stuff({ ramp: x.gold > 0.5 ? GOLD_EYE : EYE, takes: 0, glows: true, bold: 2, paint: (u, _v, t) => clamp(Math.round(u), 0, 6) - t });
  M.hole = b.stuff({ ramp: ramp7('#090514', '#090514', '#0e081a', '#130c22', '#1a122a', '#221834', '#2c2040'), takes: 0 });
  const cast = (w: number, h: number, burnt: (u: number, v: number) => number, id: number, bare = 0): number => b.stuff({
    ramp: SCALE, gain: 1.75, lift: -0.1, edge: true, gloss: 0.96, shine: 1,
    paint: (u, v, t) => {
      const X = u * w, Y = v * h, n = smooth2(X / 5.5, Y / 5.5, 300 + id) * 0.62 + smooth2(X / 2.2, Y / 2.6, 330 + id) * 0.38;
      const e = Math.min(X, w - X), q = burnt(u, v) + (n - 0.5) * 0.34;
      // (overloaded: it glows from its edges in)
if (x.over > 0.02) { const deep = Math.min(e, 9) / 9 + (n - 0.5) * 0.9, g = x.over * 1.35 - deep; if (g > 0) return [M.fire, clamp(1 + 9 * g, 1, 6)]; }
      // (flaked: where it glowed, much; elsewhere little. Under the black the steel in its colours, and a lit lower lip to each hole)
      const flake = n > mixn(0.76 - bare, 0.44, clamp(q * 1.3));
      if (flake) {
        const T = clamp(t + (smooth2(X / 5.5 - 0.25, Y / 5.5, 300 + id) * 0.62 + smooth2(X / 2.2 - 0.6, Y / 2.6, 330 + id) * 0.38 < mixn(0.76 - bare, 0.44, clamp(q * 1.3)) ? 1 : 0), 0, 6);
        return [q > 0.86 ? M.straw : q > 0.55 ? M.viol : q > 0.22 ? M.blue : M.iron, q > 0.22 ? Math.min(5, T) : T];
      }
      // (rust wept down from its upper edge)
      if (e < 9 && u < 0.6 && hash(Math.floor(Y / 1.7), id, 351) > 0.8 && X < 2 + 8 * hash(Math.floor(Y / 1.7), id, 352)) return [M.rust, Math.min(4, t)];
      if (n < 0.26 && t > 0) return -1;
      return 0;
    },
  });
  return Object.assign(M, { cast }) as ReturnType<typeof mats>;
}

/** A torn flame: its root, its way, how long, how wide there; its hottest and coolest tone. */
export function tongue(b: Solid7, name: string, m: number, p: V3, way: V3, L: number, w: number, hot: number, cool: number, t: number, id: number): void {
  const side = sq([0.3, 1, 0.2], way), o = cross(way, side), n = 4;
  const at = (k: number): V3 => at3(at3(p, way, L * k), side, Math.sin(k * 4.6 + t * 21 + id * 2.3) * w * 0.55 * k, o, Math.cos(k * 3.7 + t * 17 + id) * w * 0.45 * k);
  const ps = Array.from({ length: n + 1 }, (_, i) => ({ p: at(i / n), x: w * [0.75, 1, 0.72, 0.4, 0.04][i], y: w * [0.55, 0.7, 0.6, 0.3, 0.04][i] }));
  const rs = along(ps, side, 4, 20 + id * 31);
  for (let i = 0; i < n; i++) b.loft(name, m, [rs[i].map((q) => q), rs[i + 1]].map((r) => r), {});
  // (its tone falls toward its tip)
  const cnt = n * 4 * 2, T = b.tris.length;
  for (let i = 0; i < cnt; i++) { const k = Math.floor(i / 8) / (n - 1), v = mixn(hot, cool, k); (b.tris[T - cnt + i] as { uv: readonly number[] }).uv = [v, 0, v, 0, v, 0]; }
}
/** A lump of coal: few flat faces, its crust dark, the faces that look at the fire lit. */
function lump(b: Solid7, name: string, m: number, c: V3, r: number, tone: number, id: number): void {
  const nu = 3, nv = 5, rings: V3[][] = [];
  for (let i = 0; i <= nu; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / nu, k = Math.max(0.12, Math.cos(a));
    rings.push(Array.from({ length: nv }, (_, j) => { const g = ((j + hash(id, i, 401) * 0.7) / nv) * TAU, q = r * (0.78 + 0.44 * hash(i * 7 + j, id, 402)); return [c[0] + Math.cos(g) * k * q, c[1] + Math.sin(g) * k * q, c[2] + Math.sin(a) * q * 0.85] as V3; }));
  }
  const T = b.tris.length;
  b.loft(name, m, rings);
  for (let i = T; i < b.tris.length; i++) { const v = tone + Math.floor(hash(i - T >> 1, id, 403) * 2.4 - 0.7) - (b.tris[i].n[2] > 0.5 ? 1 : 0); (b.tris[i] as { uv: readonly number[] }).uv = [v, 0, v, 0, v, 0]; }
}
export const rivet = (b: Solid7, name: string, m: number, p: V3, n: V3, r = 1.15): void => { const a = sq([0.1, 0.2, 1], n), c = cross(n, a); b.loft(name, m, [ring(p, mul(a, r), mul(c, r), 5), ring(at3(p, n, 0.9), mul(a, r * 0.6), mul(c, r * 0.6), 5)], { cap: [false, true], dk: () => 0.12 }); };

/** THE FIRE'S LIGHT: what of him the coals see, past the bars. `ls`: how it is laid on: null, or a step from 1 to 4. */
export function lampOf(b: Solid7, M: Frame3, heat: number, blind: ReadonlySet<number>): ((p: V3, n: V3, own?: boolean) => number) & { sees: (p: V3) => boolean } {
  const o = at3(M.c, M.f, -5.5, M.u, -3), N = 420, SPAN = 3.4, z = new Float32Array(N * N).fill(1e9);
  const see = (p: V3): V3 => { const q = sub(p, o), f = dot(q, M.f); return [dot(q, M.l) / f, dot(q, M.u) / f, f]; };
  const X = (v: number): number => ((v + SPAN) / (2 * SPAN)) * N;
  for (const t of b.tris) {
    if (b.stuffs[t.m].glows || blind.has(t.g)) continue;
    const fs = t.p.map((p) => dot(sub(p, o), M.f));
    if (Math.min(...fs) < 0.8) continue;
    const [p, q, r] = t.p.map((v) => { const [a, c, f] = see(v); return [X(a), X(c), 1 / f] as V3; });
    const d = (q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1]);
    if (Math.abs(d) < 1e-9) continue;
    const x0 = Math.max(0, Math.ceil(Math.min(p[0], q[0], r[0]) - 0.5)), x1 = Math.min(N - 1, Math.floor(Math.max(p[0], q[0], r[0]) - 0.5));
    const y0 = Math.max(0, Math.ceil(Math.min(p[1], q[1], r[1]) - 0.5)), y1 = Math.min(N - 1, Math.floor(Math.max(p[1], q[1], r[1]) - 0.5));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5 - p[0], py = y + 0.5 - p[1], u = (px * (r[1] - p[1]) - (r[0] - p[0]) * py) / d, v = ((q[0] - p[0]) * py - px * (q[1] - p[1])) / d;
      if (u < -1e-6 || v < -1e-6 || u + v > 1.000001) continue;
      const f = 1 / (p[2] + (q[2] - p[2]) * u + (r[2] - p[2]) * v);
      if (f < z[y * N + x]) z[y * N + x] = f;
    }
  }
  const far = 30 + 26 * heat, k = 0.5 + 1.15 * heat;
  const o2 = at3(M.c, M.f, 15, M.u, -3);
  const by = (p: V3, n: V3): number => { const to = sub(o2, p), d = len(to), e = (k * 0.95 * Math.max(0, dot(n, to) / d)) / (1 + (d / (20 + 9 * heat)) ** 2.4), q = dot(sub(p, M.c), M.f); return q < -24 ? 0 : e > 0.6 ? 3 : e > 0.36 ? 2 : e > 0.15 ? 1 : 0; };
  // (whether the coals see it at all, however far: the bars' shadow on the floor)
  const sees = (p: V3): boolean => { const [a, c, f] = see(p); return f > 0.8 && Math.abs(a) < SPAN && Math.abs(c) < SPAN && z[Math.floor(X(c)) * N + Math.floor(X(a))] >= f - 1.3; };
  return Object.assign((p: V3, n: V3, own?: boolean) => Math.max(own ? 0 : by(p, n), past(p, n)), { sees });
  function past(p: V3, n: V3): number {
    const [a, c, f] = see(p);
    if (f < 0.8 || Math.abs(a) >= SPAN || Math.abs(c) >= SPAN) return 0;
    if (z[Math.floor(X(c)) * N + Math.floor(X(a))] < f - 1.3) return 0;
    const to = sub(o, p), d = len(to), nl = dot(n, to) / d;
    if (nl < 0.04) return 0;
    const e = (k * (0.22 + 0.78 * nl)) / (1 + (d / far) ** 2.2);
    return e > 0.98 ? 4 : e > 0.62 ? 3 : e > 0.36 ? 2 : e > 0.17 ? 1 : 0;
  }
}

/** The parts of him that fly off whole as he bursts, by the first letters of their names (moves.ts). */
export const PIECES = ['paulL', 'paulR', 'armL', 'armR', 'mask', 'flue', 'hood', 'doorL', 'doorR', 'bootL', 'bootR', 'bowl', 'shell', 'skirt', 'spade'] as const;

export function solidOf(fr: SaFrame): { b: Solid7; mouth: Frame3; lamp: ReturnType<typeof lampOf> } {
  const b = new Solid7(), { s, x, t } = fr, M = mats(b, x), bf = bellyFrame(s, x.sway), mo = mouthFrame(s, x.sway);
  const [uf, ul, uu] = s.upper, [cf, cl, cu] = s.chest, H = x.heat;
  const S3 = (f: Frame3, a: number, l: number, u: number): V3 => at3(f.c, f.f, a, f.l, l, f.u, u);

  // --- THE FIREBOX: one great cast pot; its front a flat plate with the mouth in it --------------------------------------------------------
  const round = (c: V3, f: V3, l: V3, fw: number, bw: number, w: number, n: number, a0: number, a1: number, e = 2.5): V3[] => Array.from({ length: n }, (_, j) => {
    const a = mixn(a0, a1, j / (n - 1)) * D, C = Math.cos(a), Z = Math.sin(a), r = (Math.abs(C) ** e + Math.abs(Z) ** e) ** (-1 / e);
    return at3(c, f, C * r * (C > 0 ? fw : bw), l, Z * r * w);
  });
  const near = (v: number): number => Math.min(v, 1 - v), P = MOUTH.proud;
  const cc = at3(s.ribs, cf, 1.2, cu, 9.5);
  const bump = (i: number, j: number): number => (hash(i, j, 71) - 0.5) * 0.09;
  const bowl = M.cast(20, 118, (_u, v) => 0.75 - near(v) * 5.0, 1), shell = M.cast(22, 120, (u, v) => 0.8 - near(v) * 4.6 - 0.15 * u, 2);
  b.loft('bowl', bowl, [round(at3(s.pelvis, s.hips[2], -4), s.hips[0], s.hips[1], 15, 14, 16, 15, 32, 328), round(S3(bf, 0, 0, -15), bf.f, bf.l, P - 1.5, 21, 25, 15, 34, 326), round(S3(bf, 0, 0, -5), bf.f, bf.l, P, 23.5, 28.5, 15, 34, 326)], { open: true, dk: bump });
  b.loft('shell', shell, [round(S3(bf, 0, 0, -3), bf.f, bf.l, P - 0.4, 22.6, 27.8, 15, 34, 326), round(S3(bf, 0, 0, 9), bf.f, bf.l, P - 0.4, 23.6, 28.4, 15, 34, 326), round(cc, cf, cl, 22.5, 24, 27.6, 15, 34, 326)], { open: true, dk: (i, j) => bump(i + 5, j) });
  // (the belt cast round him where the two halves are bolted; bolts, big and few)
  const belt = (h: number, o: number): V3[] => round(S3(bf, 0, 0, h), bf.f, bf.l, P + o - 0.6, 23.6 + o, 28.6 + o, 15, 36, 324);
  b.loft('belt', M.cast(6, 120, (_u, v) => 0.6 - near(v) * 4, 3, 0.02), [belt(-6.6, 0), belt(-6.2, 2.2), belt(-1.8, 2.2), belt(-1.2, 0)], { open: true, dk: (i, j) => (i === 0 ? -0.08 : i === 2 ? 0.1 : 0) + bump(i, j) });
  belt(-4, 2.2).forEach((p, j) => { if (j % 2) rivet(b, `bolt${j}`, M.iron, p, norm(sub(p, S3(bf, 0, 0, -4))), 1.5); });
  // (one plate of it has cracked, on his left flank, and is wired; the fire shows in the crack)
  {
    const q = [[62, 8], [66, 4.5], [60, 1.5], [65, -1.2]] as const, pt = (a: number, h: number, o: number): V3 => { const r = round(S3(bf, 0, 0, h), bf.f, bf.l, P, 23.4, 28.2, 2, a, a + 1)[0]; return at3(r, norm(sub(r, S3(bf, 0, 0, h))), o); };
    for (let i = 0; i < 3; i++) { const [a0, h0] = q[i], [a1, h1] = q[i + 1], w = [1.0, 1.7, 1.3, 0.4], v = clamp(1.4 + 3 * H, 1, 6); b.quad('crack', M.fire, pt(a0 - w[i], h0 + 0.4, 0.6), pt(a0 + w[i], h0, 0.6), pt(a1 + w[i + 1], h1, 0.6), pt(a1 - w[i + 1], h1 + 0.4, 0.6), 0, -1, [v, 0, v, 0]); }
    for (const h of [6.4, 2.6]) b.loft('wire', M.wire, along([{ p: pt(54, h - 1.4, 0.2), x: 0.8, y: 0.8 }, { p: pt(58, h, 1.8), x: 0.8, y: 0.8 }, { p: pt(66, h + 1, 1.8), x: 0.8, y: 0.8 }, { p: pt(71, h + 0.4, 0.2), x: 0.8, y: 0.8 }], bf.u, 4), {});
  }
  // THE FRONT: a thick plate round the mouth, and a heavy cast arch on it
  const A = Array.from({ length: 17 }, (_, i) => { // (the mouth's own line: up his left, over, down his right)
    if (i < 3) return [MOUTH.half, mixn(MOUTH.foot, MOUTH.spring, i / 3)] as const;
    if (i > 13) return [-MOUTH.half, mixn(MOUTH.spring, MOUTH.foot, (i - 13) / 3)] as const;
    const a = ((i - 3) / 10) * Math.PI; return [Math.cos(a) * MOUTH.half, MOUTH.spring + Math.sin(a) * MOUTH.arch] as const;
  });
  const line = (k: number, o: number, f: number): V3[] => A.map(([y, z]) => { const oy = y / MOUTH.half, oz = z > MOUTH.spring ? (z - MOUTH.spring) / MOUTH.arch : 0; return S3(mo, f, y * k + oy * o * (z > MOUTH.spring ? 1 : 1), z + oz * o); });
  const front = M.cast(10, 90, (u) => 0.8 - 0.6 * u, 4, 0.0);
  b.loft('front', front, [line(1, 3, 0.6), line(1, 7.2, -0.8), line(1, 9.4, -5)], { open: true, dk: bump });
  const foot = (o: number, z: number, f: number): V3[] => [S3(mo, f, MOUTH.half + o, z), S3(mo, f, 5, z - 0.6), S3(mo, f, -5, z - 0.6), S3(mo, f, -MOUTH.half - o, z)];
  b.loft('front', front, [foot(3, MOUTH.foot - 2.6, 0.6), foot(5.5, MOUTH.foot - 7, -1.5), foot(1, MOUTH.foot - 12, -8)], { open: true, dk: bump });
  // (the arch, and the sill under it, glowing on their inner edge)
  const warm = clamp(Math.round(1.2 + 2.6 * H), 1, 5), glowq = (n: string, r: V3[][], v: number): void => { const T = b.tris.length; b.loft(n, M.fire, r, { open: true }); for (let i = T; i < b.tris.length; i++) (b.tris[i] as { uv: readonly number[] }).uv = [v, 0, v, 0, v, 0]; };
  const arch = M.cast(8, 80, (u) => 0.62 - 0.5 * u, 5, -0.04);
  b.loft('arch', arch, [line(1, 0.9, 3.4), line(1, 3.6, 3.2), line(1, 4.4, -0.4)], { open: true, dk: (i, j) => (i ? -0.12 : 0.06) + bump(i, j) });
  glowq('archin', [line(1, -0.2, 1.2), line(1, 0.9, 3.4)], warm);
  const sill = (z: number, f: number): V3[] => [S3(mo, f, MOUTH.half + 4, z), S3(mo, f, 0, z), S3(mo, f, -MOUTH.half - 4, z)];
  b.loft('arch', arch, [sill(MOUTH.foot + 0.6, 4), sill(MOUTH.foot - 3.4, 4), sill(MOUTH.foot - 4.4, 0)], { open: true, dk: (i) => (i ? -0.14 : 0.06) });
  glowq('archin', [sill(MOUTH.foot + 0.9, -1), sill(MOUTH.foot + 0.6, 4)], clamp(warm + 1, 1, 6));
  for (const i of [1, 5, 8, 11, 15]) { const [y, z] = A[i], oz = z > MOUTH.spring ? (z - MOUTH.spring) / MOUTH.arch : 0; rivet(b, `archb${i}`, M.iron, S3(mo, 3.4, y + (y / MOUTH.half) * 2.3, z + oz * 2.3), mo.f, 1.2); }

  // --- INSIDE HIM: walls that glow less the higher and the nearer; a deep bed of coal, dark lumps with white-hot seams between -------------------------
  const nIn = b.tris.length;
  {
    const wall = (f: number, k: number): V3[] => A.map(([y, z]) => S3(mo, f, y * k, MOUTH.foot + (z - MOUTH.foot) * k));
    const W = [wall(1.4, 1), wall(-6, 0.98), wall(-MOUTH.deep, 0.9)];
    for (let i = 0; i < 2; i++) for (let j = 0; j < A.length - 1; j++) { const zz = (A[j][1] - MOUTH.foot) / 29, v = 0.4 + 2.6 * H - 2.2 * zz + i * 0.9 + (hash(i, j, 81) - 0.5) * 0.8; b.quad(`inw${j}`, M.fire, W[i][j], W[i + 1][j], W[i + 1][j + 1], W[i][j + 1], 0, -1, [v, 0, v, 0]); }
    const back = S3(mo, -MOUTH.deep, 0, MOUTH.foot + 8);
    for (let j = 0; j < A.length - 1; j++) { const zz = (A[j][1] - MOUTH.foot) / 29, v = 1.0 + 3 * H - 2.6 * zz; b.tri('inback', M.fire, back, W[2][j], W[2][j + 1], 0, -1, [v + 1, 0, v, 0, v, 0]); }
    // (the bed: from the sill up to the back; its seams)
    const bed = (f: number, z: number): V3[] => [-1, -0.5, 0, 0.5, 1].map((k) => S3(mo, f, -k * MOUTH.half * 0.98, MOUTH.foot + z + 1.6 * Math.sin(k * 5 + f)));
    const hotv = clamp(2.5 + 3.1 * H, 2, 6), T = b.tris.length;
    b.loft('inbed', M.fire, [bed(0.4, 1.6), bed(-5, 6), bed(-10, 9.5), bed(-MOUTH.deep, 11)], { open: true });
    for (let i = T; i < b.tris.length; i++) (b.tris[i] as { uv: readonly number[] }).uv = [hotv, 0, hotv, 0, hotv, 0];
    let id = 0;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
      const h1 = hash(r, c, 82), h2 = hash(r, c, 83), y = (c - 2 + (r % 2 ? 0.45 : -0.05) + (h1 - 0.5) * 0.5) * 6.3, f = -1.2 - r * 3.9 + h2, pul = 0.35 * Math.sin(t * 5.2 + id * 1.9);
      id++;
      if (Math.abs(y) > 13.4 || (H < 0.02 && r > 2)) continue;
      lump(b, `incoal${id}`, M.coal, S3(mo, f, y, MOUTH.foot + 2.4 + r * 2.9 + h2 * 1.6), 2.9 + 1.5 * h1, 0.4 + 2.3 * H + pul + (r === 0 ? -0.6 : 0.2), id);
    }
    // (flames off it, few, torn; more as he draws his breath)
    const nf = Math.round(3 + 6 * clamp(H - 0.35));
    for (let i = 0; i < nf; i++) { const y = ((i + 0.5) / nf * 2 - 1) * 10.5 + 1.5 * Math.sin(t * 3 + i * 2), fl = 0.65 + 0.35 * Math.sin(t * 13 + i * 2.7); tongue(b, `inflame${i}`, M.fire, S3(mo, -7 - (i % 3) * 2, y, MOUTH.foot + 8.5), mo.u, (5 + 13 * H) * fl * (0.7 + 0.6 * hash(i, 1, 84)), 2.0 + 1.4 * H, 3.2 + 2.4 * H, 1.6 + 2 * H, t, i); }
  }
  const inside = new Set<number>();
  for (let i = nIn; i < b.tris.length; i++) inside.add(b.tris[i].g);

  // --- HIS TWO BARRED DOORS -------------------------------------------------------------------------------------------------------------------
  for (const S of [1, -1]) {
    const k = S > 0 ? x.doorL : x.doorR, a = 118 * clamp(k) * D, hinge = S3(mo, 2.6, S * (MOUTH.half - 0.4), 0), way = norm(add(mul(mo.l, -S * Math.cos(a)), mul(mo.f, Math.sin(a)))), out = norm(cross(mul(way, S), mo.u), mo.f), nm = `door${S > 0 ? 'L' : 'R'}`;
    const bar = M.bar;
    const Q = (d: number, z: number, o: number): V3 => at3(hinge, way, d, mo.u, z, out, o);
    const upr = (d: number, w: number): void => { const top = archAt(MOUTH.half - d) - 0.8, z0 = MOUTH.foot + 0.8; b.loft(nm, bar, [z0, (z0 + top) / 2, top].map((z, i) => { const ww = w * [1.05, 0.95, 1][i]; return [Q(d - ww, z, 0.4), Q(d - ww * 0.55, z, 1.9), Q(d + ww * 0.55, z, 1.9), Q(d + ww, z, 0.4), Q(d + ww * 0.6, z, -1.2), Q(d - ww * 0.6, z, -1.2)]; }), { cap: [true, true] }); };
    upr(1.2, 1.3); upr(7.4, 1.5); upr(13.3, 1.35);
    b.loft(nm, bar, [0, 14.4].map((d) => [Q(d, -4.6, 0.6), Q(d, -4.2, 2.6), Q(d, -1.8, 2.6), Q(d, -1.4, 0.6)]), { cap: [true, true], dk: () => 0.06 });
    b.loft(nm, bar, [0.6, 4, 8, 12, 14.4].map((d) => { const z = archAt(MOUTH.half - d); return [Q(d, z - 3.2, 0), Q(d, z - 3, 2), Q(d, z - 0.9, 2), Q(d, z - 0.7, 0)]; }), {});
    b.loft(nm, bar, [0.2, 14.4].map((d) => [Q(d, MOUTH.foot + 0.6, 0), Q(d, MOUTH.foot + 0.8, 2.2), Q(d, MOUTH.foot + 3.2, 2.2), Q(d, MOUTH.foot + 3.4, 0)]), { cap: [true, true] });
    for (const z of [-9, 5]) b.block(`hinge${nm}`, M.iron, Q(0, z, 1.2), mul(way, 1.6), mul(mo.u, 1.9), mul(out, 1.8));
  }

  // --- THE HOOD: the cast yoke of his shoulders, its hump behind his head the highest of him -----------------------------------------------------
  {
    const nk = s.neck, hood = M.cast(34, 110, (u, v) => 0.06 + clamp(0.8 - Math.hypot((v - 0.44) * 6, (u - 0.45) * 2)) * 0.9, 9, 0.02);
    const rg = (f: number, u: number, fw: number, bw: number, w: number, a = 0): V3[] => round(at3(nk, uf, f, uu, u), uf, ul, fw, bw, w, 17, a, 360 - a, 2.3);
    b.loft('hood0', hood, [rg(-2, -11, 23.5, 25, 29.5), rg(-3, -3, 21.5, 26, 30.5), rg(-5, 5, 17.5, 25, 27)], { open: true, dk: (i, j) => bump(i + 9, j) * 1.6 });
    // (the lid on it, riveted down, a hand's breadth narrower: a boiler's top, not a skull)
    b.loft('hood1', M.cast(16, 90, (u, v) => 0.05 + clamp(0.7 - Math.hypot((v - 0.44) * 6, (u - 0.2) * 2)), 19, 0.02), [rg(-5.6, 3.4, 18.2, 24.4, 26.4), rg(-5.8, 7.2, 18, 24.2, 25.4), rg(-8.4, 13.4, 13.4, 19, 19), rg(-10, 16.4, 7.5, 12, 11.5), rg(-10, 16.8, 1, 1, 1)], { open: true, dk: (i, j) => (i === 0 ? 0.04 : i > 1 ? -0.1 : -0.03) + bump(i + 14, j) * 1.7 });
    rg(-5.8, 5.4, 18.4, 24.6, 26.2).forEach((p, j) => { if (j % 2) rivet(b, `hrow${j}`, M.iron, p, norm(sub(p, at3(nk, uf, -5.8, uu, 0))), 1.3); });
    // (its rolled edge over the firebox; the seam down his spine, bolted)
    const lipR = (u: number, o: number): V3[] => rg(-2, u, 23.5 + o, 25 + o, 29.5 + o, 22);
    b.loft('hoodlip', M.cast(5, 110, (_u, v) => 0.3 - near(v) * 3, 10, 0.02), [lipR(-8.6, 0), lipR(-9, 2), lipR(-12.6, 2.2), lipR(-13, -0.5)], { open: true, dk: (i, j) => (i === 0 ? 0.08 : i === 2 ? -0.12 : 0) + bump(i, j) });
    lipR(-10.8, 2.2).forEach((p, j) => { if (j % 2 === 0 && j > 1 && j < 15) rivet(b, `hbolt${j}`, M.iron, p, norm(sub(p, at3(nk, uu, -10))), 1.4); });
  }

  // --- HIS MASK, hung low before the hump: a squat furnace door for a face ------------------------------------------------------------------------
  {
    const [ff, fl, fu] = s.face, hc = at3(at3(s.neck, uf, 13.5, uu, 8.5), sub(s.head, at3(s.neck, uf, 3.6, uu, 12.6)), 0.35), h = (a: number, y: number, z: number): V3 => at3(hc, ff, a, fl, y, fu, z);
    b.loft('maskneck', M.scale, along([{ p: at3(s.neck, uf, -2, uu, -3), x: 13, y: 14 }, { p: at3(hc, ff, -6, fu, -2), x: 9.5, y: 10 }], uu, 8), {});
    const mk = M.cast(24, 60, (u, v) => 0.25 + clamp((u - 0.55) * 1.8) * (near(v) < 0.5 ? 1 : 1) * clamp(1.4 - Math.abs(v - 0.5) * 3.2) * 0.9, 11, 0.06);
    const hr = (z: number, fw: number, bw: number, w: number, o = 0): V3[] => Array.from({ length: 10 }, (_, j) => { const a = (-180 + 18 + j * 36) * D, C = Math.cos(a), Z = Math.sin(a), r = (Math.abs(C) ** 3 + Math.abs(Z) ** 3) ** (-1 / 3); return h(o + C * r * (C > 0 ? fw : bw), Z * r * w, z); });
    b.loft('mask', mk, [hr(11, 4.5, 7, 6), hr(9.2, 8, 9.5, 9.6), hr(4, 10, 10.4, 11.2), hr(-3, 11.2, 9.6, 11.4), hr(-10.5, 12.2, 7, 10.4), hr(-12.4, 10, 5, 8.6)], { cap: [true, true], dk: (i, j) => bump(i + 20, j) });
    // (the brow: a visor's heavy lip, beaten down in the middle: he scowls)
    const bw = (o: number, z: number): V3[] => [[-11.6, 3], [-8.4, 9.6], [0, 11.6], [8.4, 9.6], [11.6, 3]].map(([y, f]) => h(f + o, y, z + Math.abs(y) * 0.22));
    b.loft('brow', M.cast(6, 40, () => 0.3, 12, 0.14), [bw(0.2, 6.6), bw(2.8, 5.4), bw(2.9, 2.9), bw(0.2, 2.4)], { open: true, dk: (i) => [0.1, 0, -0.2][i] });
    // (his eyes: two long slits, burning, slanted under it; the darkest place of him round them)
    for (const S of [1, -1]) {
      b.quad(`socket${S}`, M.hole, h(11.5, S * 1.0, 2.6), h(9.6, S * 9.6, 4.6), h(9.9, S * 9.8, -1.4), h(12.0, S * 1.0, -2.2));
      const v = x.gold > 0.5 ? 5 : 3.4 + clamp(H - 0.5);
      b.quad(`eye${S}`, M.eye, h(12.4, S * 2.2, 1.0), h(10.6, S * 8.4, 3.0), h(10.8, S * 8.2, 0.6), h(12.6, S * 2.6, -1.5), 0, -1, [v, 0, v, 0]);
      b.quad(`pupil${S}`, M.eye, h(12.8, S * 3.4, 0.6), h(11.5, S * 6.2, 1.4), h(11.6, S * 6.2, 0.4), h(12.9, S * 3.6, -0.7), 0, -1, [6, 0, 6, 0]);
    }
    // (the grille: a mouth cut wide in the jaw, four thick bars before the fire in him)
    const g0 = clamp(2.2 + 2.4 * H, 1, 4.6), mw = 8;
    b.quad('grille', M.fire, h(12.6, -mw, -4), h(12.6, mw, -4), h(12.9, mw - 1, -10.2), h(12.9, -mw + 1, -10.2), 0, -1, [g0, 0, g0 - 2, 0]);
    for (let i = -2; i <= 2; i++) { const y = i * 3.7; b.loft(`gbar`, M.hole, along([{ p: h(12.6 - Math.abs(i) * 0.4, y, -3.2), x: 1.0, y: 0.9 }, { p: h(13.9 - Math.abs(i) * 0.4, y, -7), x: 1.0, y: 0.95 }, { p: h(12.8 - Math.abs(i) * 0.4, y * 0.9, -11), x: 1.0, y: 0.9 }], ff, 4, 45), {}); }
    for (const z of [-3.2, -10.8]) b.loft('grim', M.cast(4, 20, () => 0.3, 13, -0.05), along([-1, -0.4, 0.4, 1].map((k) => ({ p: h(12.6 - Math.abs(k) * 1.4, k * (mw + 1.2), z), x: 1.3, y: 1.3 })), ff, 5), { cap: [true, true] });
    for (const S of [1, -1]) rivet(b, `tb${S}`, M.iron, h(1, S * 11.4, 6), mul(fl, S), 1.5);
  }

  // --- THE FLUE: a heavy stove pipe out of his back, knocked crooked, its cowl burnt through -----------------------------------------------------
  {
    const ft = at3(s.neck, uf, -16, ul, 12, uu, 2), p1 = at3(s.neck, uf, -25, ul, 14, uu, 12), p2 = at3(s.neck, uf, -25.5, ul, 16, uu, 28), p3 = at3(s.neck, uf, -23, ul, 19, uu, 44), up = norm(sub(p3, p2));
    const fl = (id: number, hot: number): number => M.cast(16, 38, (u) => hot * (1 - u), id, 0.05);
    b.loft('flue0', fl(14, 0.95), along([{ p: ft, x: 9.4, y: 9.4 }, { p: lerp3(ft, p1, 0.6), x: 8, y: 8 }, { p: at3(p1, uu, 3), x: 7, y: 7 }], uf, 8), { dk: bump });
    b.loft('flue1', fl(15, 0.5), along([{ p: at3(p1, uu, -2), x: 7.9, y: 7.7 }, { p: lerp3(p1, p2, 0.6), x: 7.2, y: 7.4 }, { p: at3(p2, up, 2), x: 7.0, y: 7.1 }], uf, 8, 10), { dk: bump });
    b.loft('flue2', fl(16, 0.2), along([{ p: at3(p2, up, -1.6), x: 8.2, y: 8.2 }, { p: at3(p2, up, 2), x: 7.8, y: 7.9 }, { p: at3(p2, up, 2.4), x: 6.8, y: 6.9 }, { p: at3(p3, up, -2), x: 6.9, y: 6.7 }], uf, 8, 22), { dk: bump });
    // (its mouth flared, a bite out of its rim; inside it, his fire's glow)
    const rim = (r: number, o: number, jag: number): V3[] => ring(at3(p3, up, o), mul(sq(uf, up), r), mul(cross(up, sq(uf, up)), r), 9).map((p, j) => at3(p, up, -jag * ([0, 0, 5, 7, 2, 0, 0, 1, 0][j])));
    b.loft('flue3', M.cast(10, 40, (u) => 0.2 + 0.6 * u, 17, 0), [rim(6.8, -3, 0), rim(8.8, 3, 0.3), rim(9.4, 7, 1)], { dk: bump });
    b.loft('flue3', M.hole, [rim(8.4, 6.6, 1), rim(6, -2, 0)]);
    const c0 = at3(p3, up, -1.5), r0 = ring(c0, mul(uf, 6.4), mul(ul, 6.4), 7), gv = clamp(0.4 + 2.6 * H, 0, 6);
    r0.forEach((p, j) => b.tri('fluefire', M.fire, c0, p, r0[(j + 1) % 7], 0, -1, [gv, 0, gv - 1, 0, gv - 1, 0]));
    if (H > 0.85) for (let i = 0; i < 4; i++) tongue(b, `flueflame${i}`, M.fire, at3(c0, uf, (i % 2 ? 2.5 : -2.5), ul, i > 1 ? 2.5 : -2), norm(at3(up, [0, 0, 1], 0.5)), (H - 0.7) * (20 + 16 * hash(i, 3, 91)) * (0.7 + 0.3 * Math.sin(t * 19 + i * 2)), 3.4, 5, 2, t, 20 + i);
    // (stayed to the hood by one strap)
    b.loft('fluestay', M.iron, along([{ p: at3(s.neck, uf, -14, ul, 4, uu, 14), x: 1.6, y: 1 }, { p: at3(lerp3(p1, p2, 0.6), ul, -7), x: 1.6, y: 1 }], uu, 4), {});
  }

  // --- HIS ARMS -------------------------------------------------------------------------------------------------------------------------------------
  for (const S of ['L', 'R'] as const) {
    const L = S === 'L', q = L ? 1 : -1, sh = L ? s.shoulderL : s.shoulderR, el = L ? s.elbowL : s.elbowR, hd = L ? s.handL : s.handR, o = mul(ul, q);
    const ud = norm(sub(el, sh)), fd = norm(sub(hd, el), cf), rf = sq(uf, ud), r2 = sq(uu, fd), n = `arm${S}`, wr = at3(hd, fd, -6);
    // (the upper arm: leather bound round it, wrap over wrap, thick as a barrel at the top)
    for (let i = 0; i < 4; i++) { const k0 = 0.2 + i * 0.19, k1 = k0 + 0.25, w = [12.2, 12, 11.2, 9.8][i]; b.loft(`${n}w${i}`, M.leather, along([{ p: lerp3(sh, el, k0), x: w, y: w * 0.96 }, { p: lerp3(sh, el, k1), x: w + 0.5, y: w }, { p: lerp3(sh, el, k1 + 0.02), x: w - 3, y: w - 3 }], turn(rf, ud, 14 * (i % 2 ? 1 : -1)), 8, i * 17), { cap: [true, true], dk: (a, j) => (a ? -0.1 : 0) + (hash(j, i, 72) - 0.5) * 0.14 }); }
    // (the elbow: a cast knuckle)
    const bk = norm(sub(ud, fd), mul(uf, -1)), ex = norm(cross(ud, bk), ul), ey = cross(bk, ex);
    b.loft(`${n}cup`, M.cast(9, 40, () => 0.1, 21 + q, 0.12), [ring(at3(el, bk, -3), mul(ex, 9.4), mul(ey, 10), 8, undefined, 22), ring(at3(el, bk, 4.5), mul(ex, 8.8), mul(ey, 9.2), 8, undefined, 22), ring(at3(el, bk, 9.4), mul(ex, 4), mul(ey, 4.4), 8, undefined, 22)], { cap: [false, true], dk: bump });
    // (the forearm in a length of furnace pipe, wide at the elbow, bolted up its side, its cuff burnt)
    const fa = M.cast(24, 60, (u) => clamp(u * 1.3 - 0.35), 24 + q, 0.04);
    b.loft(`${n}fore`, fa, along([{ p: lerp3(el, wr, 0.02), x: 10.5, y: 10.2 }, { p: lerp3(el, wr, 0.22), x: 12.6, y: 12 }, { p: lerp3(el, wr, 0.6), x: 11.6, y: 11 }, { p: lerp3(el, wr, 0.92), x: 9.4, y: 9 }], r2, 9, 12), { cap: [true, true], dk: bump });
    b.loft(`${n}cuff`, M.cast(8, 60, (u) => 0.5 * u, 26 + q, 0.02), along([{ p: lerp3(el, wr, 0.74), x: 11.4, y: 10.8 }, { p: lerp3(el, wr, 0.8), x: 12.6, y: 12 }, { p: lerp3(el, wr, 1.02), x: 12.0, y: 11.4 }, { p: lerp3(el, wr, 1.0), x: 7, y: 7 }], r2, 9, 12), { cap: [true, true], dk: (i, j) => (i === 0 ? 0.08 : 0) + bump(i, j) });
    for (const k of [0.3, 0.5]) { const p = lerp3(el, wr, k), sd = norm(at3(mul(cross(fd, r2), q), r2, 0.5)); rivet(b, `${n}b${k}`, M.iron, at3(p, sd, 11.8), sd, 1.4); }
    // (the hand: a gauntlet of plates as big as the hero's head)
    const from = sub(el, hd), g = L ? (x.left === 2 ? x.gripL : undefined) : x.right === undefined ? x.spade?.way : x.gripR;
    if (g) grip(b, `${n}h`, M.iron, hd, g, from, 2, 2.3);
    else { const op = clamp(L ? x.left : (x.right ?? 0)); openHand(b, `${n}h`, M.iron, at3(hd, fd, -5), fd, sq(at3(mul(ul, q), uf, 0.4), fd), L ? 1 : -1, mixn(0.72, 0.12, op), 2.0, 0.9, 1.05); }

    // (THE SHOULDER: a slab of the furnace's own casing, three plates down the arm; the left's top one split)
    const upv = norm(at3(at3([0, 0, 0.7], uu, 0.4), o, 0.5)), sidew = norm(sub(o, mul(upv, dot(o, upv)))), fv0 = cross(sidew, upv), fv = dot(fv0, uf) < 0 ? mul(fv0, -1) : fv0;
    const c0 = at3(at3(sh, uu, -3.5, o, 3), ud, 1.5), big = L ? 1 : 1.1;
    const slab = (c: V3, a0: number, a1: number, r: number, m = 3): V3[][] => Array.from({ length: m + 1 }, (_, i) => { const a = mixn(a0, a1, i / m) * D; return Array.from({ length: 11 }, (_q, j) => { const g2 = ((j + 0.5) / 11) * TAU, C = Math.cos(g2), Z = Math.sin(g2), e = (Math.abs(C) ** 2.6 + Math.abs(Z) ** 2.6) ** (-1 / 2.6); return at3(at3(c, upv, Math.cos(a) * 13.5 * r), fv, C * e * Math.sin(a) * 17 * r, sidew, Z * e * Math.sin(a) * 15.5 * r); }); });
    b.loft(`paul${S}2`, M.cast(12, 90, () => 0.15, 30 + q, 0.05), slab(at3(c0, ud, 11), 56, 94, 0.86 * big, 2), { dk: bump });
    b.loft(`paul${S}1`, M.cast(12, 90, () => 0.2, 33 + q, 0.05), slab(at3(c0, ud, 5.5), 48, 92, 0.96 * big, 2), { dk: bump });
    b.loft(`paul${S}0`, M.cast(20, 100, (u) => 0.28 - 0.2 * u, 36 + q, 0.04), slab(c0, 6, 80, 1.05 * big, 3), { cap: [true, false], dk: bump });
    slab(c0, 72, 72, 1.07 * big, 1)[0].forEach((p, j) => { if (j % 2 === (L ? 0 : 1)) rivet(b, `paul${S}b${j}`, M.iron, p, norm(sub(p, c0)), 1.4); });
  }

  // --- HIS LEGS: short, far apart, each boot a casting --------------------------------------------------------------------------------------------
  for (const S of ['L', 'R'] as const) {
    const L = S === 'L', q = L ? 1 : -1, hip = L ? s.hipL : s.hipR, kn = L ? s.kneeL : s.kneeR, an = L ? s.ankleL : s.ankleR, he = L ? s.heelL : s.heelR, to = L ? s.toeL : s.toeR;
    const ff = norm([to[0] - he[0], to[1] - he[1], 0], s.hips[0]), sd: V3 = [-ff[1], ff[0], 0], n = `boot${S}`, kd = norm(sub(an, kn)), kf = sq(ff, kd);
    b.loft(`${n}thigh`, M.leather, along([{ p: hip, x: 12.5, y: 12 }, { p: lerp3(hip, kn, 0.6), x: 12, y: 11.6 }, { p: kn, x: 10, y: 10 }], ff, 8), { dk: bump });
    b.loft(`${n}shin`, M.cast(22, 60, () => -0.05, 41 + q, 0.02), along([{ p: at3(kn, kd, 1), x: 11, y: 11 }, { p: lerp3(kn, an, 0.4), x: 12.2, y: 11.4 }, { p: lerp3(kn, an, 0.8), x: 10.6, y: 10.4 }, { p: at3(an, kd, 1), x: 11, y: 10.8 }], kf, 9, 20), { dk: bump });
    // (the foot: heel to toe, broad, a cap of iron over its toes, a sole)
    const pitch = norm(sub(to, he), ff), fu = norm(cross(pitch, sd), [0, 0, 1]), F = (d: number, y: number, z: number): V3 => { const p = at3(at3(he, pitch, d), sd, y, fu, z); return [p[0], p[1], Math.max(0.15, p[2])]; };
    const sec = (d: number, w: number, h: number, z0 = 1.8): V3[] => [F(d, -w, z0), F(d, -w, h * 0.55), F(d, -w * 0.6, h), F(d, w * 0.6, h), F(d, w, h * 0.55), F(d, w, z0)];
    b.loft(`${n}foot`, M.cast(26, 30, () => -0.1, 47 + q, 0.02), [sec(-4.5, 7, 9), sec(1, 9.4, 14), sec(9, 9.8, 13.4), sec(15, 10.4, 10.4)], { cap: [true, true], dk: bump });
    b.loft(`${n}toe`, M.cast(10, 30, () => 0.02, 50 + q, 0.1), [sec(13, 11, 11.6), sec(20, 11, 9.8), sec(24.5, 8.4, 6)], { cap: [true, true], dk: bump });
    b.loft(`${n}sole`, M.scale, [-5.4, 4, 15, 25].map((d, i) => { const w = [7.4, 9.8, 11.4, 8.8][i]; return [F(d, -w, 0), F(d, -w, 2.4), F(d, w, 2.4), F(d, w, 0)]; }), { cap: [true, true], dk: () => -0.1 });
  }

  // --- THE SKIRT: hides as thick as a hand, lapped, burnt to rags at the hem, which smokes ----------------------------------------------------------
  {
    const c0 = at3(s.pelvis, s.hips[2], 0.5), [hf, hl] = s.hips, legs = [[s.hipL, s.kneeL, 13.6], [s.hipR, s.kneeR, 13.6], [s.kneeL, s.ankleL, 14.5], [s.kneeR, s.ankleR, 14.5]] as const;
    const hang = (a: number, r0: number, z: number, k: number): V3 => {
      const dir = norm(add(mul(hf, Math.cos(a)), mul(hl, Math.sin(a)))), d: V3 = norm([dir[0], dir[1], 0], dir), o: V3 = [c0[0] + x.drag[0] * k * k, c0[1] + x.drag[1] * k * k, z];
      let r = r0;
      // (out over whatever of his legs is under it)
      for (const [p, e, w] of legs) { const u = clamp((z - p[2]) / ((e[2] - p[2]) || 1e-6)), g = lerp3(p, e, u); if (Math.abs(g[2] - z) > w) continue; const qx = g[0] - o[0], qy = g[1] - o[1], m = qx * d[0] + qy * d[1], w2 = w * w - (g[2] - z) ** 2, h2 = w2 - (qx * qx + qy * qy - m * m); if (h2 > 0) r = Math.max(r, m + Math.sqrt(h2)); }
      return [o[0] + d[0] * r, o[1] + d[1] * r, Math.max(1.2, z)];
    };
    const N = 7, zt = c0[2], hem = 19;
    for (let i = 0; i < N; i++) {
      const mid = (i / N) * TAU, w = (TAU / N) * 0.62, lift = i % 2 ? 1.6 : 0, up = x.up ?? 0, L = mixn(hem + 4 * hash(i, 1, 95) - 2, zt - 3 + 5 * hash(i, 5, 95), 0.8 * up);
      const cols = [-1, -0.68, -0.36, 0, 0.3, 0.64, 1], rows = [0, 0.33, 0.66, 1].map((k) => cols.map((c) => { const fold = lift + (1.9 * Math.sin(c * 5.1 + i * 2.3) + 0.9 * Math.sin(c * 9 + i)) * k; return hang(mid + c * w, 19 + fold + (6 + 15 * up) * k, mixn(zt, L, k), k); }));
      rows.push(cols.map((c, j) => { const p = hang(mid + c * w * 0.94, 24.5 + lift + 17 * up, L, 1); return [p[0], p[1], Math.max(1.0, p[2] - 1.5 - 8 * hash(i * 7 + j, 2, 95))] as V3; }));
      const glow = b.stuff({ ramp: LEATHER, gain: 1.5, lift: -0.1, edge: true, paint: (u, v, tn) => {
        const g = smooth2(u * 7, v * 5 + i * 3, 96), e = u + (g - 0.5) * 0.26;
        if (e > 0.985 && hash(Math.floor(v * 12), i, 97) > 0.45) return [M.fire, 2 + Math.round(1.6 * hash(Math.floor(v * 12), Math.floor(t * 5), 98))];
        if (e > 0.86) return [M.hole, 3];
        return g > 0.72 ? -1 : v < 0.07 || v > 0.93 ? (tn > 1 ? 1 : 0) : 0;
      } });
      b.loft(`skirt${i}`, glow, rows, { open: true, dk: (r, j) => [0.06, 0.02, -0.03, -0.08][r] + (hash(j, i, 74) - 0.5) * 0.12 });
    }
    // (the belt that carries it, wide; its buckle a stove's latch, small, on his side)
    const bt = (z: number, r: number): V3[] => Array.from({ length: 12 }, (_, j) => at3(at3(c0, s.hips[2], z), hf, Math.cos((j / 12) * TAU) * r, hl, Math.sin((j / 12) * TAU) * r * 1.04));
    b.loft('skirtbelt', M.strap, [bt(-3.4, 19.4), bt(-2.8, 21.2), bt(1.6, 21), bt(2.2, 18)], { dk: (i, j) => (i === 0 ? -0.1 : 0) + bump(i, j) });
  }

  // --- THE SHOVEL -----------------------------------------------------------------------------------------------------------------------------------
  const held = x.dropped !== undefined ? droppedAt(x.dropped) : x.spade;
  if (held) {
    const n0 = b.tris.length;
    spadeSolid(b, M, held, H, x.load, x.hot, t);
    // (what of it is driven into the floor is not seen)
    for (let i = n0; i < b.tris.length; i++) { const q = b.tris[i] as { p: readonly [V3, V3, V3] }; if (q.p.some((p) => p[2] < 0.2)) q.p = q.p.map((p) => [p[0], p[1], Math.max(0.2, p[2])] as V3) as unknown as [V3, V3, V3]; }
  }

  // --- FIRE THAT LEAVES HIM -----------------------------------------------------------------------------------------------------------------------------
  if (x.gout > 0.02) {
    for (let i = 0; i < 26; i++) {
      const h1 = hash(i, 1, 101), h2 = hash(i, 2, 101), h3 = hash(i, 3, 101), a = (h1 - 0.5) * 78 * D, sp = Math.sin(a), z0 = 2 + 12 * h2, from = S3(mo, 1 + x.reach * 0.35 * h3, sp * 12, MOUTH.foot + z0);
      const way = norm(add(add(mul(mo.f, Math.cos(a)), mul(mo.l, sp)), [0, 0, 0.1 + 0.34 * h2])), fl = 0.75 + 0.25 * Math.sin(t * 31 + i * 1.7);
      tongue(b, `gout${i}`, M.fire, from, way, x.reach * (0.4 + 0.6 * h3) * x.gout * fl, (6 + 6 * h2) * Math.sqrt(x.gout), 6 - (i % 3 === 0 ? 1 : 0), 1.5 + h2, t, 40 + i);
    }
  }
  if (x.burst && x.burst.since >= 0) {
    const { k, since } = x.burst;
    for (let i = 0; i < Math.round(22 * k); i++) {
      const h1 = hash(i, 1, 105), h2 = hash(i, 2, 105), h3 = hash(i, 3, 105), Lf = 0.24 + 0.34 * h3, u = since / Lf;
      if (u >= 1) continue;
      const v0 = norm(add(add(mul(mo.f, 1), mul(mo.l, (h1 - 0.5) * 1.8)), [0, 0, 0.2 + h2])), P1 = (w: number): V3 => { const p = at3(S3(mo, 3, (h1 - 0.5) * 22, MOUTH.foot + 24 * h2), v0, (60 + 70 * h3) * w * Lf * 2.2); return [p[0], p[1], Math.max(0.6, p[2] - 190 * (w * Lf) ** 2)]; };
      spark(b, `sp${i}`, M.fire, P1(Math.max(0, u - 0.07)), P1(u), 2.2, u < 0.3 ? 6 : u < 0.6 ? 4 : 3);
    }
  }
  if (x.scrape > 0 && x.spade) {
    const w = x.spade;
    for (let i = 0; i < Math.round(9 + 14 * x.scrape); i++) {
      const h1 = hash(i, 1, 109), h2 = hash(i, 2, 109), Lf = 0.22 + 0.16 * h2, u = (t / Lf + h1) % 1, out = norm([w.blade[0], w.blade[1], 0], [1, 0, 0]), s2: V3 = [-out[1], out[0], 0], y = (hash(i, 3, 109) - 0.5) * 2;
      const P2 = (v: number): V3 => { const p = at3(at3(w.lip, w.across, y * SPADE.half), out, 22 * v * h1 + 2, s2, y * 9 * v); return [p[0], p[1], 0.7 + (14 + 20 * h2) * x.scrape * v * (1 - v) * 1.7]; };
      spark(b, `sc${i}`, M.fire, P2(Math.max(0, u - 0.14)), P2(u), 1.6, u < 0.35 ? 6 : u < 0.7 ? 4 : 2.6);
    }
  }
  if (x.bow && x.spade) {
    // (a bow wave: up off the edge, out to both sides and back past him)
    const w = x.spade, out = norm([w.blade[0], w.blade[1], 0], [1, 0, 0]), side: V3 = [-out[1], out[0], 0], foot: V3 = [w.lip[0], w.lip[1], 1];
    for (let i = 0; i < Math.round(46 * x.bow); i++) {
      const h1 = hash(i, 1, 121), h2 = hash(i, 2, 121), h3 = hash(i, 3, 121), S = i % 2 ? 1 : -1, Lf = 8 / 30 / (1 + (i % 2)), u = (t / Lf + h1) % 1, P2 = (v: number): V3 => { const p = at3(at3(foot, side, S * (SPADE.half * 0.7 + (14 + 34 * h2) * v)), out, 4 - (26 + 60 * h3) * v); return [p[0], p[1], 1 + (26 + 46 * h3) * v * (1 - v) * 1.9]; };
      spark(b, `bow${i}`, M.fire, P2(Math.max(0, u - 0.16)), P2(u), u < 0.45 ? 2.8 : 1.9, u < 0.3 ? 6 : u < 0.6 ? 4.4 : 2.8);
    }
  }
  if (x.soles) for (let i = 0; i < Math.round(40 * x.soles); i++) {
    const L = i % 2 === 0, toe = L ? fr.s.toeL : fr.s.toeR, h1 = hash(i, 1, 123), h2 = hash(i, 2, 123), h3 = hash(i, 3, 123), u = (t / 0.2 + h1) % 1, P2 = (v: number): V3 => [toe[0] + 6 + (30 + 40 * h3) * v, toe[1] + (h2 - 0.5) * (10 + 40 * v), 1 + (22 + 30 * h2) * v * (1 - v) * 1.8];
    spark(b, `sole${i}`, M.fire, P2(Math.max(0, u - 0.18)), P2(u), 2.2, u < 0.35 ? 6 : u < 0.65 ? 4.4 : 2.8);
  }
  // (sheets of torn air behind the blade, in his fire's own colours: broad, ragged, gone in frames)
  if (x.smear.length > 1) {
    const n = x.smear.length - 1, torn = x.cold ? b.stuff({ ramp: IRON, takes: 0, glows: true, paint: (u, _v, tn) => clamp(Math.round(u), 0, 6) - tn }) : M.fire;
    // (torn into tongues along the way it went: broad at the blade, each of its own length, the outermost hottest)
    for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) {
      const age = 1 - (i + 1) / n, h2 = hash(i, j, 113), len0 = [0.34, 0.56, 0.66, 0.6, 0.44][j] * (x.cold ? 0.85 : 1) * (0.85 + 0.25 * hash(j, Math.round(t * 30), 112));
      if (age > len0) continue;
      // (each a torn tongue: ragged down both its sides, to a point where the air has closed again)
      const rag = (k: number, w: number): number => { const a1 = clamp((len0 - k) / len0); return (x.cold ? 0.27 : 0.17) * a1 ** 0.5 * (0.7 + 0.5 * hash(w, j, 114)); };
      const v = clamp([1.4, 2.6, 3.4, 5, 6][j] - (age / len0) * 3.2 + (h2 > 0.7 ? -1 : 0), 0.6, 6), m = 0.1 + j * 0.205, hw = rag(age + 1 / n, i), hw1 = rag(age, i + 1), [g0, t0] = x.smear[i], [g1, t1] = x.smear[i + 1], q = (g: V3, e: V3, k: number): V3 => lerp3(g, e, k);
      b.quad(`smear${j}`, torn, q(g0, t0, m - hw), q(g0, t0, m + hw), q(g1, t1, m + hw1), q(g1, t1, m - hw1), 0, -1, [v, 0, v, 0]);
    }
  }

  // --- THE LIGHT OF IT ON HIM ---------------------------------------------------------------------------------------------------------------------------
  const lamp = lampOf(b, mo, H, inside), glows = b.stuffs.map((q) => !!q.glows || q.ramp[0][0] === 9 && q.takes === 0);
  b.lamp = (p, n, m, tone): RGB | null => {
    if (glows[m]) return null;
    const k = lamp(p, n, m === M.bar);
    if (!k) return null;
    const c = b.stuffs[m].ramp[clamp(Math.round(tone + k), 0, 6)], w = [0, 0.5, 0.62, 0.7, 0.78][k], e = LIT4[k - 1];
    return [c[0] + (e[0] - c[0]) * w, c[1] + (e[1] - c[1]) * w, c[2] + (e[2] - c[2]) * w];
  };
  return { b, mouth: mo, lamp };
}
export function spark(b: Solid7, n: string, m: number, p0: V3, p1: V3, w: number, v: number): void {
  const d = norm(sub(p1, p0), [0, 0, 1]), o = mul(sq([0.3, 0.2, 1], d), w * 0.6), c = lerp3(p0, p1, 0.7);
  b.quad(n, m, p0, add(c, o), at3(p1, d, 0.6), sub(c, o), 0, -1, [v, 0, v, 0]);
}
/** THE GREAT SHOVEL: a haft of iron bar, bound where he holds it; a scoop with walls, its lip worn bright and burning. */
export function spadeSolid(b: Solid7, M: ReturnType<typeof mats>, w: Spade, heat: number, load: number, hot: number, t: number): void {
  const { half: h, blade: L, wall: W } = SPADE, P = (d: number, y: number, z: number): V3 => at3(at3(w.heel, w.blade, d), w.across, y, w.face, z);
  b.loft('spadehaft', M.iron, along([{ p: w.top, x: 2.1, y: 2.1 }, { p: lerp3(w.top, w.socket, 0.5), x: 1.9, y: 1.9 }, { p: at3(w.socket, w.way, 1), x: 2.5, y: 2.5 }], w.face, 6), { cap: [true, true], dk: (i, j) => (j % 2 ? 0.05 : -0.05) });
  b.loft('spadebound', M.strap, along([{ p: at3(w.top, w.way, 9), x: 2.7, y: 2.7 }, { p: at3(w.top, w.way, 24), x: 2.6, y: 2.6 }], w.face, 6, 20), { cap: [true, true] });
  // (the D of its grip)
  const g = (a: number, y: number): V3 => at3(at3(w.top, w.way, a), w.across, y);
  b.loft('spadegrip', M.iron, along([g(3, 1), g(-3, 5), g(-8, 5.4), g(-8, -5.4), g(-3, -5), g(3, -1)].map((p) => ({ p, x: 1.5, y: 1.5 })), w.face, 5), { cap: [true, true] });
  b.loft('spadesock', M.cast(12, 20, () => 0.3, 61), along([{ p: at3(w.socket, w.way, -8), x: 3.2, y: 3.2 }, { p: at3(w.socket, w.way, 0), x: 4.2, y: 4.4 }, { p: P(6, 0, -1), x: 1.6, y: 5.6 }], w.face, 6), { cap: [true, true] });
  // (its floor, seen from above and from under; burnt toward the lip; the lip glowing)
  const floor = b.stuff({ ramp: SCALE, gain: 1.7, lift: 0.0, edge: true, paint: (u, v, tn) => {
    const n = smooth2(u * 6, v * 5, 121), q = u + (n - 0.5) * 0.2;
    if (q > 0.93) return [M.fire, clamp(2.2 + 2.6 * heat + (q > 0.99 ? 1 : 0), 1, 6)];
    if (q > 0.84) return [M.fire, clamp(0.6 + 1.6 * heat, 0, 4)];
    if (q > 0.76) return [M.straw, clamp(tn, 1, 4)];
    if (q > 0.66) return [M.viol, clamp(tn, 1, 4)];
    if (q > 0.54) return [M.blue, clamp(tn, 1, 4)];
    return n > 0.66 ? [M.iron, clamp(tn, 0, 5)] : -1;
  } });
  const row = (d: number, z: number, k = 1): V3[] => [-1, -0.34, 0.34, 1].map((y) => P(d, y * h * k, z));
  b.loft('spadefloor', floor, [row(0, 0, 0.92), row(L * 0.5, -0.8), row(L, 0.4, 1.02)], { open: true, dk: (_i, j) => [-0.04, 0.04, 0][j] });
  b.loft('spadeunder', M.scale, [row(0, -1.6, 0.92), row(L * 0.5, -2.4), row(L - 0.6, -0.6, 1.0)], { open: true, dk: (_i, j) => [-0.05, 0.05, 0][j] });
  const wm = M.cast(30, 8, (u) => clamp(u * 1.2 - 0.35), 62, 0.1);
  for (const S of [1, -1]) b.loft(`spadewall${S}`, wm, [[P(-0.6, S * h * 0.92, -1.6), P(-0.6, S * (h * 0.92 + 1), W), P(-0.6, S * (h * 0.92 - 1), W), P(-0.6, S * (h * 0.92 - 1), 0)], [P(L * 0.6, S * h, -2), P(L * 0.6, S * (h + 1.2), W * 0.8), P(L * 0.6, S * (h - 0.8), W * 0.8), P(L * 0.6, S * (h - 0.8), 0)], [P(L, S * h * 1.02, -0.6), P(L, S * (h * 1.02 + 0.6), 1.2), P(L, S * (h * 1.02 - 0.6), 1.2), P(L, S * (h * 1.02 - 0.6), 0.2)]], { cap: [true, true] });
  b.loft('spadeback', wm, [[P(-1.4, -h * 0.94, -1.4), P(-2, -h * 0.94, W), P(0, -h * 0.94, W), P(0.4, -h * 0.94, 0)], [P(-2.4, 0, -1.4), P(-3.4, 0, W + 1.4), P(-1.2, 0, W + 1.4), P(-0.2, 0, 0)], [P(-1.4, h * 0.94, -1.4), P(-2, h * 0.94, W), P(0, h * 0.94, W), P(0.4, h * 0.94, 0)]], { cap: [true, true] });
  if (load > 0.02) {
    let id = 200;
    for (let i = 0; i < 17; i++) {
      const h1 = hash(i, 1, 125), h2 = hash(i, 2, 125), up = i > 10 ? 1 : 0;
      if (i / 17 > load) continue;
      lump(b, `load${i}`, M.coal, P(4 + (L - 8) * h1 * (up ? 0.75 : 1), (h2 * 2 - 1) * (h - 4) * (up ? 0.6 : 1), 3 + up * 4.5), 3.4 + 1.8 * hash(i, 3, 125), 2.2 + 2.6 * hot * hash(i, 4, 125) + hot, id++);
    }
    for (let i = 0; i < Math.round(5 * hot); i++) tongue(b, `loadf${i}`, M.fire, P(6 + i * 4.4, (hash(i, 5, 125) - 0.5) * h, 5), [0, 0, 1], (9 + 9 * hash(i, 6, 125)) * load * (0.75 + 0.25 * Math.sin(t * 17 + i * 2)), 3.2, 5.4, 2, t, 70 + i);
  }
}

// --- WHAT IS LAID OVER HIM: smoke, by the dot --------------------------------------------------------------------------------------------------------
/** SMOKE: a torn, rolling heap lighter at its top, going to rags as it goes up. From `p` (its picture's dots), `t` its clock, `k` how much. */
export function smokeOn(px: Px, x0: number, y0: number, t: number, k: number, seed: number, big = 1, under: readonly [number, number, number] = [196, 82, 40]): void {
  if (k < 0.03) return;
  const N = 5, H = 62 * big * (0.6 + 0.4 * k), W = px.w, d = px.d;
  for (let i = 0; i < N; i++) {
    const u = (t * 0.55 + i / N) % 1, r = (5 + 15 * u) * big * (0.55 + 0.45 * k), cx = x0 + Math.sin(u * 5 + i * 2.1 + seed) * 7 * u * big + 14 * u * u * big, cy = y0 - 2 - H * u;
    for (let y = Math.floor(cy - r * 1.3); y <= cy + r * 1.3; y++) for (let x = Math.floor(cx - r * 1.4); x <= cx + r * 1.4; x++) {
      if (x < 1 || y < 1 || x >= W - 1 || y >= px.h - 1) continue;
      const q = (y * W + x) * 4, dx = (x - cx) / r, dy = (y - cy) / r, n = smooth2(x / 5.5 - i * 9, (y + t * 60) / 5.5, 500 + seed + i) * 0.65 + smooth2(x / 2.4, (y + t * 60) / 2.4, 520 + seed + i) * 0.35;
      const e = 1 - Math.hypot(dx, dy) + (n - 0.5) * 1.1 - 0.75 * u * u;
      if (e < 0.16) continue;
      const lit = -dy * 0.6 - dx * 0.4 + (n - 0.5) * 1.3, a = (1 - u) * (e > 0.42 ? 0.86 : 0.55) * Math.min(1, u * 9 + 0.3);
      const c = u < 0.16 && dy > 0.05 ? under : lit > 0.42 ? [138, 126, 134] : lit > 0.02 ? [96, 86, 100] : lit > -0.4 ? [64, 56, 74] : [42, 36, 54];
      const A = Math.round(a * 4) / 4, b0 = d[q + 3] / 255, o = A + b0 * (1 - A);
      if (A <= 0) continue;
      for (let z = 0; z < 3; z++) d[q + z] = Math.round((c[z] * A + d[q + z] * b0 * (1 - A)) / o);
      d[q + 3] = Math.round(o * 255);
    }
  }
}
/** What is painted of him once he has burst. */
export interface Fallen { b: Solid7; over: (px: Px, at: (p: V3) => [number, number]) => void }
export function paintSa(fr: SaFrame, view: PaintView, turned?: (st: Stage) => Stage, fallen?: Fallen): { px: Px; ax: number; ay: number; at: (p: V3) => [number, number] } {
  if (fr.fall !== undefined && !fallen) throw new Error('fallen: stoker_anew_fall.ts paintFall');
  const C = SA_CANVAS, st0 = stage(view, C.ax, C.ay, C), st = turned ? turned(st0) : st0, b = fallen ? fallen.b : solidOf(fr).b, dr = paint7(b, st, [], C.w, C.h, null);
  if (!fallen) edge(dr.px, ENEMY_RIM);
  const at = (p: V3): [number, number] => { const q = st.at(p); return [q[0], q[1]]; };
  // (his flue's smoke; wisps off his hem)
  const [uf, ul, uu] = fr.s.upper, top = at(at3(fr.s.neck, uf, -22, ul, 20, uu, 50));
  if (fallen) fallen.over(dr.px, at);
  else smokeOn(dr.px, top[0], top[1], fr.t, fr.x.smoke, 1);
  return { px: dr.px, ax: C.ax, ay: C.ay, at };
}
/** His shovel by itself, where he left it standing. */
export function paintSpade(w: Spade, x: StokeSay, view: PaintView): { px: Px; ax: number; ay: number } {
  const C = SA_CANVAS, b = new Solid7(); spadeSolid(b, mats(b, x), w, 0.4, 0, 0, 0);
  const dr = paint7(b, stage(view, C.ax, C.ay, C), [], C.w, C.h, null); edge(dr.px, ENEMY_RIM);
  return { px: dr.px, ax: C.ax, ay: C.ay };
}
void B; void turn; void norm;
