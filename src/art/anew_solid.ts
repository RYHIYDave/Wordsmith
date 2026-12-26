// THE TOOL UNDER THE HEROES PAINTED ANEW (art/ranger_anew.ts): a figure as a solid of FLAT PIECES, painted by one light. Numbers in,
// colours out; nothing here knows whose figure it is. As the salt worm is painted, at a hero's size:
//   - ONE LIGHT, from the upper left of the picture, and THE FIGURE'S OWN SHADOW on itself, with a sharp edge (the light has its own
//     view of him, and what it does not see is in shadow);
//   - every stuff has SEVEN TONES whose colour turns as they darken, and its own answer to light (`Stuff`);
//   - NO INK where two parts meet: the one behind goes dark along the edge of the one before it, in its own colour. A dark line only
//     outside him, on the side away from the light;
//   - a picture dot is looked at in 16 places: the part most of them see owns it, in the tone of the middle one of them, so that a
//     plane stays one clean tone and an edge is one clean line (no smoothing);
//   - what glows (a string, a feather) throws its colour on the planes that face it, in two steps.
// WHAT THE WARRIOR ADDED (nothing changes for a figure that does not ask for it): `steps`, `seam` and `whole` of a stuff, `glows`; skins found by the
// old sculptor and solids the light alone sees (`skins`, `ghost`: art/anew_marched.ts).
// HOW TO PAINT A HERO WITH IT:
//   1. Take the posed skeleton as today's painter takes it; give back what it gives. Touch no bone, no length, no time.
//   2. A stuff (`stuff`): seven tones, warm and pale in the light, violet and indigo in the dark, his own loud colour in the small middle.
//   3. A part is ONE shape: few flat pieces (six round a limb), so that it shows a lit plane, a middle one and a dark one, each at least three dots
//      by two. `steps` holds a stuff to those few tones; `whole` gives any smaller scrap of a tone to what is round it.
//   4. A new name for each plate: the tool draws the edge between two names and never inside one. `seam` makes that edge a hard dark line.
//   5. Plates stand 0.6 or more over each other, or no edge shows. Cloth: two or three great folds a side.
//   6. A form that must stay to the dot (a helm), or is sculpted already (an axe): art/anew_marched.ts.
//   7. What glows goes in `glows` too, and lights the planes that face it.
//   (`glow`, paint7's last: the light of another than the friend's on a stuff, seven tones: the Cantor's pink, art/cantor_anew.ts.)
//   8. Look at it at one time, on a dark floor and a pale one, FIRST. Lit side as bright as today's or brighter, dark side clearly darker.
import { Px, rgba } from '../engine/px';
import { edge } from './kit';
import type { Sheet, Stage } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

export type RGB = readonly [number, number, number];
const hex = (c: string): RGB => rgba(c).slice(0, 3) as unknown as RGB;
export const ramp7 = (...c: string[]): readonly RGB[] => c.map(hex);

/** A stuff: its seven tones (darkest first) and how it takes the light. */
export interface Stuff {
  ramp: readonly RGB[];
  /** Added to all its light. */
  lift?: number;
  /** How strongly it turns from light to dark (1: as wool). */
  gain?: number;
  /** Polished: from this much of a mirror's answer on (0 to 1) it is `shine` tones lighter. None: matt. */
  gloss?: number;
  shine?: number;
  /** Its lit upper edge, worn or caught by the light, a tone lighter. */
  edge?: boolean;
  /** THE PRINCE ADDED: velvet: its faces drink the light, and its outer edge (the lit side) is a thin line of this tone, two less in a shadow. */
  hem?: number;
  /** Dots mixed where two tones meet (big soft cloth only): how wide. */
  soft?: number;
  /** It lets light through its shadows (skin): the least tone it goes to. */
  least?: number;
  /** What the glow of others does to it (1 as cloth; 0 nothing). */
  takes?: number;
  /** THE CARRION QUEEN ADDED: its seven tones where the lamp from below (`Solid7.below`) is what lights it; how much of that lamp it takes (1). */
  low?: readonly RGB[];
  lows?: number;
  /** Seen in more of a dot's 16 places than it is (thin things that must not break up). */
  bold?: number;
  /** For each of the seven tones the one it is painted in (a plate's lit, middle and dark plane and nothing between). */
  steps?: readonly number[];
  /** Where another part stands at least this much before it, a hard line of its darkest tone. */
  seam?: number;
  /** A scrap of a tone smaller than this many dots goes to the tone round it (but one glint a part). */
  whole?: number;
  /** One sharp glint of two dots on each part of it, high on its lit plane toward the light, if that plane has this many dots. */
  spark?: number;
  /** It throws no shadow. */
  glows?: boolean;
  /** Something of its own at a point (u, v as the piece was laid): a change of tone, or another stuff's number and a tone. */
  paint?: (u: number, v: number, tone: number, p: V3) => number | readonly [number, number];
}
/** THE WARPED WORDSMITH ADDED: ONE FIRE THAT LIGHTS THE WHOLE FIGURE: where it is, how far it carries, how strong; five colours, the furthest first; `skip`: the
 * parts that throw no shadow from it (what holds it). What stands between it and a plane keeps that plane dark. */
export interface Lamp { at: V3; r: number; k: number; ramp: readonly RGB[]; skip?: RegExp }
/** What glows and lights what is near it: a line from `a` to `b`. */
export interface Glow { a: V3; b: V3; r: number; k: number }

type Tri = { p: readonly [V3, V3, V3]; n: V3; uv: readonly [number, number, number, number, number, number]; m: number; back: number; g: number; dk: number };

/** A dot of a skin found another way (art/anew_marched.ts): it fills its picture dot. `tone`: painted so whatever the light; `lift`: tones more;
 * `base`: this tone in the light, two darker in a shadow; `ln`, `lp`: how it faces and where it is for the light's sums, if not as it is (`still`). */
export interface SkinDot { x: number; y: number; z: number; n: V3; p: V3; name: string; m: number; tone?: number; lift?: number; base?: number; ln?: V3; lp?: V3 }

export interface Lay {
  /** A tone's worth of light more or less (about 0.14 a tone), by where on it. */
  dk?: (i: number, j: number) => number;
  /** The stuff of its other side (a cloak's lining). */
  back?: number;
  /** Open round (a sheet), not closed on itself. */
  open?: boolean;
  /** A lid at its first and its last ring. */
  cap?: readonly [boolean, boolean];
}

/** A figure being built. */
export class Solid7 {
  readonly tris: Tri[] = [];
  readonly stuffs: Stuff[] = [];
  readonly glows: Glow[] = [];
  /** NO BLACK SEAM (the owner, 26 December 2026: “Nothing should have those black cartoony outlines.”): where two forms meet and light and shade part them already, nothing is laid; where they are nearly
   *  as light, the farther one takes the deep tone of its own stuff along the edge, never near black; and so does his border. Off: a line of ink, as the painters had it. (art/ranger_calm.ts, art/mage_calm.ts) */
  deepSeams = false;
  /** THE FLESHMANCER ADDED: the glow is fire, not the friend's cyan: these seven tones by a plane's own, and it lights a plane two tones up near, one further off. */
  fire: readonly RGB[] | null = null;
  /** NO DARK LINE (the owner, 26 December 2026): where a stuff asks for a seam it is its own deep tone and never near black, and round him goes his own stuff, two tones down, where the
   *  dark line went. The Tinkerer's small machines ask for it (tools/tinkerer_roller_bake.ts, tinkerer_salvo_bake.ts); the heroes and the bosses keep what the owner said yes to. */
  parted = false;
  /** THE STOKER ADDED: a lamp of his own: the colour of a dot at `p`, facing `n`, of stuff `m` in tone `t`, as it lights it; null: it does not. */
  lamp: ((p: V3, n: V3, m: number, t: number) => RGB | null) | null = null;
  /** THE CARRION QUEEN ADDED: a second light, from under her: where it comes from (by the picture: right, toward the eye, up), how strong; it throws
   * shadows as the first does, and what it lights more than the first is painted in its stuff's `low` tones. None: one light, as ever. */
  below: { from: V3; k: number } | null = null;
  /** THE WARPED WORDSMITH ADDED: a light at one place of the picture itself, seen six ways round it, its own five tones; null: none. */
  bulb: Lamp | null = null;
  readonly skins: SkinDot[] = [];
  /** Solids only the light sees. */
  readonly ghosts: (readonly [V3, V3, V3])[] = [];
  readonly dots: { p: V3; m: number; tone: number; on: number; dx: number; dy: number; through: number }[] = [];
  private names = new Map<string, number>();
  stuff(s: Stuff): number {
    this.stuffs.push(s);
    return this.stuffs.length - 1;
  }
  /** How strong the light is where it falls on him (the Ranger's 0.55), and whether what is drawn over him (his string, his arrow) is held to be
   * no part of him when his tones are held still (`steady`), so that no part's old tone is laid over it. */
  sun = 0.5;
  overOwn = false;
  /** Whether a dot put on a part (an eye, a tooth) keeps its own colour when his tones are held still (`steady`). */
  dotsOwn = false;
  /** THE GUNSLINGER ADDED: dots of the picture where a part is not laid (a knee that comes through his coat by a few dots): by the dot, the parts' numbers. Null: every part is laid everywhere. */
  unlaid: Map<number, readonly number[]> | null = null;
  /** THE RANGER AND THE MAGE ADDED: ONE STUFF, ONE TONE IN EVERY MOVE. Parts that belong together (a sleeve; a skirt), and by how much the light on all of them is raised or lowered (`shiftOf` says by how much, so that they are as light
   * as they are while the figure stands). Their stuffs are held to `steps`. */
  readonly keeps: { name: string; parts: RegExp; shift: number }[] = [];
  /** Only told, not painted: how much light every dot of those parts has, and of which stuff it is (dots in the shade of another part left out: those thin rims are gone when the crumbs are). */
  told: Map<string, Told> | null = null;
  /** THE SAME TWO ADDED: A PICTURE CARRIED ALONG: the tone each place of a piece had in a picture of the same figure, piece for piece (by the piece's number: where on it, and the tone). A place takes the tone of the nearest that was
   * seen there, whatever the light, and it is no crumb. So a figure that only breathes keeps the picture it began with. */
  worn: ReadonlyMap<number, readonly (readonly [number, number, number])[]> | null = null;
  /** THE SAME TWO ADDED: this figure, piece for piece, at other moments of its move (itself among them, if it is to count): how light a place of it is, is the mean of how light that place is in all of them, so that no plane
   * blinks as it turns through the light. Those of another number of pieces are left out. Null: its own light alone. */
  amid: readonly Solid7[] | null = null;
  /** How much each of `amid` counts; null: all alike. */
  amidWeights: readonly number[] | null = null;
  /** THE MAGE ADDED: CLOTH LIES OVER WHAT IT COVERS: a part of these (a knee) that comes through the outer face of that cloth by less than `by` is not laid there. */
  readonly covers: { cloth: RegExp; under: RegExp; by: number }[] = [];
  /** Whether the picture tells which place of the solid each of its dots shows (`Drawn7.places`). */
  tells = false;
  /** The parts' names, by their numbers. */
  parts(): string[] { return [...this.names.keys()]; }
  /** The same, as the Fleshmancer's painter asks for them. */
  partNames(): string[] { return this.parts(); }
  /** A name's number. */
  named(name: string): number { return this.g(name); }
  private g(name: string): number {
    let n = this.names.get(name);
    if (n === undefined) this.names.set(name, (n = this.names.size));
    return n;
  }
  tri(name: string, m: number, a: V3, b: V3, c: V3, dk = 0, back = -1, uv: Tri['uv'] = [0, 0, 1, 0, 0, 1], n?: V3): void {
    const f = n ?? norm(cross(sub(b, a), sub(c, a)), [0, 0, 1]);
    this.tris.push({ p: [a, b, c], n: f, uv, m, back, g: this.g(name), dk });
  }
  /** One flat piece of four corners. */
  quad(name: string, m: number, a: V3, b: V3, c: V3, d: V3, dk = 0, back = -1, uv: readonly [number, number, number, number] = [0, 0, 1, 1]): void {
    const n = norm(cross(sub(c, a), sub(d, b)), [0, 0, 1]);
    const [u0, v0, u1, v1] = uv;
    this.tri(name, m, a, b, c, dk, back, [u0, v0, u1, v0, u1, v1], n);
    this.tri(name, m, a, c, d, dk, back, [u0, v0, u1, v1, u0, v1], n);
  }
  /** A skin over rings of points (each ring as many): u along the rings, v round one. */
  loft(name: string, m: number, rings: readonly (readonly V3[])[], o: Lay = {}): void {
    const nr = rings.length - 1;
    const nc = rings[0].length;
    const cols = o.open ? nc - 1 : nc;
    for (let i = 0; i < nr; i++) for (let j = 0; j < cols; j++) {
      const k = (j + 1) % nc;
      this.quad(name, m, rings[i][j], rings[i + 1][j], rings[i + 1][k], rings[i][k], o.dk ? o.dk(i, j) : 0, o.back ?? -1, [i / nr, j / cols, (i + 1) / nr, (j + 1) / cols]);
    }
    for (const [on, ri] of [[o.cap?.[0], 0], [o.cap?.[1], nr]] as const) {
      if (!on) continue;
      const r = rings[ri];
      const c = mul(r.reduce((s, p) => add(s, p), [0, 0, 0] as V3), 1 / nc);
      for (let j = 0; j < nc; j++) this.tri(name, m, c, r[j], r[(j + 1) % nc], 0, -1, [ri ? 1 : 0, 0.5, ri ? 1 : 0, 0.5, ri ? 1 : 0, 0.5]);
    }
  }
  /** A block: its middle and its three half-lengths. */
  block(name: string, m: number, c: V3, x: V3, y: V3, z: V3, dk = 0): void {
    const at = (a: number, b: number, d: number): V3 => add(c, add(mul(x, a), add(mul(y, b), mul(z, d))));
    this.loft(name, m, [[at(-1, -1, -1), at(-1, 1, -1), at(-1, 1, 1), at(-1, -1, 1)], [at(1, -1, -1), at(1, 1, -1), at(1, 1, 1), at(1, -1, 1)]], { cap: [true, true], dk: () => dk });
  }
  /** A ball of flat pieces. */
  ball(name: string, m: number, c: V3, x: V3, y: V3, z: V3, nu = 5, nv = 8, dk = 0): void {
    const rings: V3[][] = [];
    for (let i = 0; i <= nu; i++) {
      const a = -Math.PI / 2 + (Math.PI * i) / nu;
      const r = Math.max(0.05, Math.cos(a));
      rings.push(Array.from({ length: nv }, (_, j) => {
        const b = ((j + 0.5) / nv) * Math.PI * 2;
        return add(c, add(mul(z, Math.sin(a)), add(mul(x, Math.cos(b) * r), mul(y, Math.sin(b) * r))));
      }));
    }
    this.loft(name, m, rings, { dk: () => dk });
  }
  /** A dot put where its point is seen on the piece `on`: an eye. */
  dot(p: V3, m: number, tone: number, on: string, dx = 0, dy = 0, through = 1.6): void {
    this.dots.push({ p, m, tone, on: this.g(on), dx, dy, through });
  }
}

/** A ring round `c`: `n` points, `x` where 0 degrees is, `y` where 90 is; `f`: each point's own share of its radius. */
export function ring(c: V3, x: V3, y: V3, n: number, f?: (deg: number, j: number) => number, turn = 0): V3[] {
  return Array.from({ length: n }, (_, j) => {
    const a = ((j / n) * 360 + turn) * (Math.PI / 180);
    const k = f ? f((j / n) * 360 + turn, j) : 1;
    return add(c, add(mul(x, Math.cos(a) * k), mul(y, Math.sin(a) * k)));
  });
}
/** Rings along a bent line: at each place its middle, its half-lengths toward `ref` and across; square to the line there. */
export function along(ps: readonly { p: V3; x: number; y: number; o?: number }[], ref: V3, n: number, turn = 0, f?: (i: number, deg: number) => number): V3[][] {
  return ps.map((r, i) => {
    const t = norm(sub(ps[Math.min(ps.length - 1, i + 1)].p, ps[Math.max(0, i - 1)].p), [0, 0, 1]);
    const X = norm(sub(ref, mul(t, dot(ref, t))), norm(cross(t, [0.3, 0.9, 0.2])));
    const Y = cross(t, X);
    return ring(add(r.p, mul(X, r.o ?? 0)), mul(X, r.x), mul(Y, r.y), n, f ? (d) => f(i, d) : undefined, turn);
  });
}

const S = 4;
/** The light, by the picture: to its left, toward the eye, and up. */
const LIT = norm([-0.6, 0.42, 0.68] as V3);
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const DARK = hex('#120f2c');
/** Of the seams that are no ink (`Solid7.deepSeams`): how dark one may be at the most (of 255), and by how much two forms must differ in lightness to need none. */
const SEAM_DARK = 38, SEAM_APART = 40;
/** The friend's light on a stuff, at each of its tones. */
const GLOW = ramp7('#0c3a62', '#0e5678', '#127c98', '#1ea8c0', '#48d4e0', '#98f2f0', '#e8ffff');
/** How near to the shadow's edge counts as lit (lengths). */
const BIAS = 0.45;

/** `piece`, `tone`: which part each dot is of, and its tone (0 to 6), for `steady` and for the checks that a tone stands still (tools/*_anew_flicker.ts). */
export interface Drawn7 { px: Px; z: Float32Array; stuff: Int32Array; st: Stage; piece: Int32Array; tone: Int8Array; names: readonly string[]; places?: Places; /** Which dots lie where two forms meet (1), and which of them carry a seam (2; `Solid7.deepSeams`). */ seam?: Uint8Array }
/** Which piece of the solid each dot of a picture shows (-1: none), and where on it. */
export interface Places { tri: Int32Array; u: Float32Array; v: Float32Array; /** Which dots are a seam (2, `Solid7.deepSeams`): their tone is not the place's own. */ seam?: Uint8Array }

/** What the light sees of a figure, kept: one that lights a picture lights those beside it too (`amid`). */
const SEEN = new WeakMap<Solid7, { seen: string; of: { o: Solid7; map: Float32Array; a0: number; c0: number; w0: number } }>();
/** The figure painted, seen on a stage already turned to his side (`st`), with whatever was drawn on the stage's own parts. `still`: the same figure
 * piece for piece in a pose he has hardly left: his light is taken from it, so that a plate's tone does not jump from picture to picture while he stands. `from`: where his light comes from, by the
 * picture (right, toward the eye, up), if it is not the heroes' own (the town's people, each in the light he stands in). */
export function paint7(b: Solid7, st: Stage, parts: readonly Sheet[], W: number, H: number, rim: string | null, still0?: Solid7 | null, glow: readonly RGB[] = GLOW, from: V3 = LIT): Drawn7 {
  const still = still0 && still0.tris.length === b.tris.length ? still0 : b;
  // (the picture's own ways, in his space: to the right, toward the eye along the ground, up)
  const [x0, y0] = st.at([0, 0, 0]);
  const rx = norm([st.at([1, 0, 0])[0] - x0, st.at([0, 1, 0])[0] - x0, 0]);
  const tw = norm([st.at([1, 0, 0])[1] - y0, st.at([0, 1, 0])[1] - y0, 0]);
  const L = norm(add(mul(rx, from[0]), add(mul(tw, from[1]), [0, 0, from[2]])));
  const eye = norm(add(mul(tw, 0.866), [0, 0, 0.5]));
  const half = norm(add(L, eye));
  // ---- what the eye sees, 16 places a dot ----
  let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
  const scr = b.tris.map((t) => t.p.map((p) => {
    const [x, y] = st.at(p);
    bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); by1 = Math.max(by1, y);
    return [x, y, st.near(p)] as V3;
  }));
  if (!b.tris.length) bx0 = by0 = bx1 = by1 = 0;
  const ox = Math.max(0, Math.floor(bx0) - 1), oy = Math.max(0, Math.floor(by0) - 1);
  const w = Math.min(W, Math.ceil(bx1) + 2) - ox, h = Math.min(H, Math.ceil(by1) + 2) - oy;
  const sw = w * S, sh = h * S;
  const Z = new Float32Array(sw * sh).fill(-Infinity), T = new Int32Array(sw * sh).fill(-1), U = new Float32Array(sw * sh), V = new Float32Array(sw * sh);
  const fill = (P: readonly V3[], w0: number, h0: number, put: (i: number, z: number, u: number, v: number) => void): void => {
    const [A, B, C] = P;
    const d = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]);
    if (Math.abs(d) < 1e-9) return;
    const xa = Math.max(0, Math.ceil(Math.min(A[0], B[0], C[0]) - 0.5)), xb = Math.min(w0 - 1, Math.floor(Math.max(A[0], B[0], C[0]) - 0.5));
    const ya = Math.max(0, Math.ceil(Math.min(A[1], B[1], C[1]) - 0.5)), yb = Math.min(h0 - 1, Math.floor(Math.max(A[1], B[1], C[1]) - 0.5));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const px = x + 0.5 - A[0], py = y + 0.5 - A[1];
      const u = (px * (C[1] - A[1]) - (C[0] - A[0]) * py) / d;
      const v = ((B[0] - A[0]) * py - px * (B[1] - A[1])) / d;
      if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
      put(y * w0 + x, A[2] + (B[2] - A[2]) * u + (C[2] - A[2]) * v, u, v);
    }
  };
  const onScreen = (P: readonly V3[]): V3[] => P.map((p) => [(p[0] - ox) * S, (p[1] - oy) * S, p[2]]);
  const cloths = b.covers.map((c) => {
    const names = b.parts(), over = names.map((n) => c.cloth.test(n)), front = new Float32Array(sw * sh).fill(-Infinity);
    b.tris.forEach((t, n) => { if (over[t.g] && dot(t.n, eye) > 0) fill(onScreen(scr[n]), sw, sh, (i, z) => { if (z > front[i]) front[i] = z; }); });
    return { front, below: names.map((n) => c.under.test(n)), by: c.by };
  });
  scr.forEach((P, n) => fill(onScreen(P), sw, sh, (i, z, u, v) => {
    if (z <= Z[i]) return;
    for (const c of cloths) if (c.below[b.tris[n].g] && z > c.front[i] && z < c.front[i] + c.by) return;
    if (b.unlaid?.get((Math.floor(Math.floor(i / sw) / S) + oy) * W + Math.floor((i % sw) / S) + ox)?.includes(b.tris[n].g)) return;
    Z[i] = z; T[i] = n; U[i] = u; V[i] = v;
  }));
  // ---- what the light sees ----
  const lx = norm(cross([0, 0, 1], L)), ly = cross(L, lx), LS = 4;
  let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
  const casts = [...still.tris.filter((t) => !b.stuffs[t.m].glows).map((t) => t.p), ...b.ghosts];
  for (const t of casts) for (const p of t) { const u = dot(p, lx), v = dot(p, ly); u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  if (!casts.length) u0 = u1 = v0 = v1 = 0;
  const lw = Math.ceil((u1 - u0) * LS) + 4, lh = Math.ceil((v1 - v0) * LS) + 4;
  const LZ = new Float32Array(lw * lh).fill(-Infinity);
  for (const t of casts) fill(t.map((p) => [(dot(p, lx) - u0) * LS + 2, (dot(p, ly) - v0) * LS + 2, dot(p, L)] as V3), lw, lh, (i, z) => { if (z > LZ[i]) LZ[i] = z; });
  // (and what it sees of the figure at the other moments that count, if there are any: `amid`)
  const seen = `${L.join()}|${LS}`, weighed = (b.amid ?? []).map((o, i) => ({ o, much: b.amidWeights?.[i] ?? 1 })).filter(({ o, much }) => much > 0 && o.tris.length === b.tris.length), whole = weighed.reduce((n, v) => n + v.much, 0);
  const amid = weighed.map(({ o, much }) => {
    const had = SEEN.get(o);
    if (had && had.seen === seen) return { ...had.of, much };
    const cs = o.tris.filter((t) => !o.stuffs[t.m].glows).map((t) => t.p);
    let a0 = 1e9, c0 = 1e9, a1 = -1e9, c1 = -1e9;
    for (const t of cs) for (const p of t) { const u = dot(p, lx), v = dot(p, ly); a0 = Math.min(a0, u); a1 = Math.max(a1, u); c0 = Math.min(c0, v); c1 = Math.max(c1, v); }
    const w0 = Math.ceil((a1 - a0) * LS) + 4, h0 = Math.ceil((c1 - c0) * LS) + 4, map = new Float32Array(w0 * h0).fill(-Infinity);
    for (const t of cs) fill(t.map((p) => [(dot(p, lx) - a0) * LS + 2, (dot(p, ly) - c0) * LS + 2, dot(p, L)] as V3), w0, h0, (i, z) => { if (z > map[i]) map[i] = z; });
    const of = { o, map, a0, c0, w0 };
    SEEN.set(o, { seen, of });
    return { ...of, much };
  });
  // (and what the lamp from below sees, if there is one: how much of it falls on a point)
  let lamp: ((P: V3, n: V3) => number) | null = null;
  if (b.below && casts.length) {
    const F = b.below.from, B = norm(add(mul(rx, F[0]), add(mul(tw, F[1]), [0, 0, F[2]]))), bx = norm(cross([0, 0, 1], B)), by = cross(B, bx), k = b.below.k, Q = 2;
    let a0 = 1e9, c0 = 1e9, a1 = -1e9, c1 = -1e9;
    for (const t of casts) for (const p of t) { const u = dot(p, bx), v = dot(p, by); a0 = Math.min(a0, u); a1 = Math.max(a1, u); c0 = Math.min(c0, v); c1 = Math.max(c1, v); }
    const w0 = Math.ceil((a1 - a0) * Q) + 4, h0 = Math.ceil((c1 - c0) * Q) + 4, BZ = new Float32Array(w0 * h0).fill(-Infinity);
    for (const t of casts) fill(t.map((p) => [(dot(p, bx) - a0) * Q + 2, (dot(p, by) - c0) * Q + 2, dot(p, B)] as V3), w0, h0, (i, z) => { if (z > BZ[i]) BZ[i] = z; });
    lamp = (P, n) => {
      const nl = dot(n, B);
      if (nl < 0.03) return 0;
      const i = Math.floor((dot(P, by) - c0) * Q + 2) * w0 + Math.floor((dot(P, bx) - a0) * Q + 2);
      return BZ[i] > dot(P, B) + 1.1 + (1 - nl) ? 0.12 * k * nl : k * nl;
    };
  }
  // ---- what the lamp sees: six ways round it, each plane as near as it is (one over its distance) ----
  const lp = b.bulb, CUBE = 192, seen6: Float32Array[] = [], lampStep = new Uint8Array(W * H);
  const AX: readonly (readonly [V3, V3, V3])[] = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [1, 0, 0], [0, 1, 0]]];
  if (lp) {
    const nm = b.partNames(), cast = b.tris.filter((t) => !b.stuffs[t.m].glows && !(lp.skip?.test(nm[t.g]) ?? false));
    for (const [n, x, y] of AX) {
      const m = new Float32Array(CUBE * CUBE);
      for (const t of cast) {
        const q = t.p.map((p) => { const d = sub(p, lp.at); return [dot(d, x), dot(d, y), dot(d, n)] as V3; });
        if (q.some((v) => v[2] < 0.6) || q.every((v) => v[0] > v[2]) || q.every((v) => v[0] < -v[2]) || q.every((v) => v[1] > v[2]) || q.every((v) => v[1] < -v[2])) continue;
        fill(q.map((v) => [(v[0] / v[2] + 1) * 0.5 * CUBE, (v[1] / v[2] + 1) * 0.5 * CUBE, 1 / v[2]] as V3), CUBE, CUBE, (i, z) => { if (z > m[i]) m[i] = z; });
      }
      seen6.push(m);
    }
  }
  /** How much of the lamp a plane has (0 to 5). */
  const lampOn = (P: V3, n: V3, takes: number): number => {
    if (!lp) return 0;
    const to = sub(lp.at, P), d = len(to) || 1, nl = (dot(n, to) / d + 0.18) / 1.18;
    if (nl <= 0.05) return 0;
    const v = mul(to, -1), a = v.map(Math.abs), f = a[0] >= a[1] && a[0] >= a[2] ? (v[0] > 0 ? 0 : 1) : a[1] >= a[2] ? (v[1] > 0 ? 2 : 3) : v[2] > 0 ? 4 : 5, [, x, y] = AX[f], z = Math.max(a[0], a[1], a[2]);
    const X = Math.min(CUBE - 1, Math.floor((dot(v, x) / z + 1) * 0.5 * CUBE)), Y = Math.min(CUBE - 1, Math.floor((dot(v, y) / z + 1) * 0.5 * CUBE));
    if (1 / Math.max(1e-6, seen6[f][Y * CUBE + X]) < z - 1.6 - 0.02 * z) return 0;
    const e = (lp.k * takes * (0.22 + 0.78 * nl)) / (1 + (d / lp.r) ** 2);
    return e > 0.74 ? 5 : e > 0.54 ? 4 : e > 0.37 ? 3 : e > 0.23 ? 2 : e > 0.12 ? 1 : 0;
  };
  // ---- each dot: whose it is, and how much light the middle one of its places has ----
  const N = W * H;
  const zb = new Float32Array(N).fill(-Infinity), stuff = new Int32Array(N).fill(-1), piece = new Int32Array(N).fill(-1);
  const K = new Float32Array(N), tone = new Int8Array(N), who = new Int32Array(N).fill(-1);
  const lit = new Uint8Array(N), glint = new Uint8Array(N), low = new Uint8Array(N);
  const at3 = (t: Tri, u: number, v: number): V3 => add(add(mul(t.p[0], 1 - u - v), mul(t.p[1], u)), mul(t.p[2], v));
  const facing = (t: Tri): V3 => (dot(t.n, eye) < 0 ? mul(t.n, -1) : t.n);
  const mat = (t: Tri): number => (t.back >= 0 && dot(t.n, eye) < 0 ? t.back : t.m);
  const light = (t: { dk: number }, P: V3, n: V3, bias = 0): [number, boolean] => {
    const nl = dot(n, L);
    let sun = nl > 0.02;
    if (sun) {
      const X = Math.floor((dot(P, lx) - u0) * LS + 2), Y = Math.floor((dot(P, ly) - v0) * LS + 2);
      if (LZ[Y * lw + X] > dot(P, L) + BIAS + bias + 0.5 * (1 - nl)) sun = false;
    }
    // (by the sky a little, from above; by the light where it comes; a breath of cold light thrown back from the floor on the right)
    const back = Math.max(0, -dot(n, L)) * 0.05;
    return [0.225 + 0.09 * n[2] + 0.05 * dot(n, eye) + back + (sun ? b.sun * nl : 0.07 * Math.max(0, nl) - 0.05 * dot(n, rx)) + t.dk * (sun ? 1 : 0.6), sun];
  };
  /** The mean light of a place of a piece over the moments that count, and whether the sun is on it in most of them. */
  const over = (n: number, u: number, v: number, flip: boolean): [number, boolean] => {
    let sum = 0, suns = 0;
    for (const { o, map, a0, c0, w0, much } of amid) {
      const t = o.tris[n], P = at3(t, u, v), m = flip ? mul(t.n, -1) : t.n, nl = dot(m, L);
      const sun = nl > 0.02 && map[Math.floor((dot(P, ly) - c0) * LS + 2) * w0 + Math.floor((dot(P, lx) - a0) * LS + 2)] <= dot(P, L) + BIAS + 0.5 * (1 - nl);
      if (sun) suns += much;
      sum += much * (0.225 + 0.09 * m[2] + 0.05 * dot(m, eye) + Math.max(0, -nl) * 0.05 + (sun ? b.sun * nl : 0.07 * Math.max(0, nl) - 0.05 * dot(m, rx)) + t.dk * (sun ? 1 : 0.6));
    }
    return [sum / whole, suns * 2 > whole];
  };
  const own = new Map<number, number>();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    own.clear();
    let all = 0;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const n = T[(y * S + j) * sw + x * S + i];
      if (n < 0) continue;
      const t = b.tris[n];
      const c = b.stuffs[t.m].bold ?? 1;
      all += c;
      own.set(t.g * 64 + t.m, (own.get(t.g * 64 + t.m) ?? 0) + c);
    }
    if (all < 7) continue;
    let best = -1, most = 0;
    for (const [g, c] of own) if (c > most) { most = c; best = g; }
    const ks: [number, number][] = [];
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const q = (y * S + j) * sw + x * S + i;
      if (T[q] < 0 || b.tris[T[q]].g * 64 + b.tris[T[q]].m !== best) continue;
      const t = b.tris[T[q]], l = still.tris[T[q]];
      ks.push([light(l, at3(l, U[q], V[q]), dot(t.n, eye) < 0 ? mul(l.n, -1) : l.n)[0], q]);
    }
    ks.sort((a, c) => a[0] - c[0]);
    const q = ks[ks.length >> 1][1];
    const k = (y + oy) * W + x + ox;
    const t = b.tris[T[q]];
    const l = still.tris[T[q]], n = dot(t.n, eye) < 0 ? mul(l.n, -1) : l.n;
    const [bright, sun] = amid.length ? over(T[q], U[q], V[q], dot(t.n, eye) < 0) : [ks[ks.length >> 1][0], light(l, at3(l, U[q], V[q]), n)[1]];
    const s = b.stuffs[mat(t)];
    zb[k] = Z[q]; stuff[k] = mat(t); piece[k] = t.g; K[k] = 0.42 + (bright - 0.42) * (s.gain ?? 1) + (s.lift ?? 0); who[k] = q; lit[k] = sun ? 1 : 0;
    if (sun && s.gloss !== undefined && dot(n, half) > s.gloss) glint[k] = 1;
    if (lamp && s.low) {
      const e = lamp(at3(l, U[q], V[q]), n) * (s.lows ?? 1);
      K[k] += e;
      if (e > 0.1 && (!sun || e > 0.5 * dot(n, L))) low[k] = 1;
      if (e > 0.1) lit[k] = 1;
    }
  }
  // (a skin found another way, nearer than the pieces at its dot, wins it)
  const skin = new Map<number, SkinDot>();
  for (const d of b.skins) {
    const k = d.y * W + d.x;
    if (d.z < zb[k]) continue;
    const s = b.stuffs[d.m], [l, sun] = light({ dk: 0 }, d.lp ?? d.p, d.ln ?? d.n, 0.7);
    skin.set(k, d);
    zb[k] = d.z; stuff[k] = d.m; piece[k] = b.named(d.name); K[k] = 0.42 + (l - 0.42) * (s.gain ?? 1) + (s.lift ?? 0); who[k] = -1; lit[k] = sun ? 1 : 0;
    glint[k] = sun && s.gloss !== undefined && dot(d.n, half) > s.gloss ? 1 : 0;
  }
  // (what was drawn of the old kind: nearer than the solid at a dot, it wins it)
  const other = new Uint32Array(N);
  parts.forEach((p, j) => {
    for (let k = 0, i = 0; k < N; k++, i += 4) {
      if (!p.d[i + 3]) continue;
      const z = p.z[k] !== p.z[k] ? p.near : p.z[k];
      if (z < zb[k]) continue;
      zb[k] = z; stuff[k] = 1000 + j; piece[k] = 100000 + j;
      other[k] = ((p.d[i] << 16) | (p.d[i + 1] << 8) | p.d[i + 2]) >>> 0;
    }
  });
  // ---- what keeps its tone: told, or raised and lowered ----
  if (b.keeps.length) {
    const of = b.parts().map((n) => b.keeps.findIndex((g) => g.parts.test(n)));
    for (let k = 0; k < N; k++) {
      if (stuff[k] < 0 || stuff[k] >= 1000 || piece[k] < 0 || of[piece[k]] < 0) continue;
      const g = b.keeps[of[piece[k]]];
      if (b.told) {
        const s = b.stuffs[stuff[k]];
        let rim0 = false;
        for (const j of [k - 1, k + 1, k - W, k + W]) {
          if (stuff[j] === undefined || stuff[j] < 0 || stuff[j] >= 1000) continue;
          const dz = zb[j] - zb[k];
          if (piece[j] !== piece[k] ? dz > 0.7 || (s.seam !== undefined && dz > s.seam && !b.stuffs[stuff[j]].glows) : dz > 3.2) rim0 = true;
        }
        if (rim0) continue;
        let q = b.told.get(g.name);
        if (!q) b.told.set(g.name, (q = []));
        q.push([K[k], stuff[k]]);
      } else K[k] += g.shift;
    }
    if (b.told) return null as unknown as Drawn7;
  }
  const places: Places | undefined = b.tells ? { tri: who.map((q) => (q < 0 ? -1 : T[q])), u: Float32Array.from(who, (q) => (q < 0 ? 0 : U[q])), v: Float32Array.from(who, (q) => (q < 0 ? 0 : V[q])) } : undefined;
  // ---- its tone: the dark of a fold, the edge of what stands before it, the light on its own edge ----
  const colour = new Uint32Array(N);
  const step = new Uint8Array(N), line = new Uint8Array(N);
  /** (the darkest tone of a stuff that is not near black) */
  const deepOf = (m: number): number => { const r = b.stuffs[m].ramp; for (let t = 0; t < 6; t++) if (0.3 * r[t][0] + 0.59 * r[t][1] + 0.11 * r[t][2] >= 38) return t; return 6; };
  const lamped = new Map<number, RGB>();
  // (the tone a dot has carried along, one more than it is; 0: none)
  const wears = new Int8Array(N);
  // (its own tone, whatever stands before it)
  const plain = new Int8Array(N), seam = new Uint8Array(N);
  // (to the canvas's own edge: a thrown axe or a sweep may be cut by it)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x;
    if (stuff[k] < 0 || stuff[k] >= 1000) continue;
    const s = b.stuffs[stuff[k]];
    let occ = 0;
    for (let i = 0; i < 12; i++) {
      const an = i * 0.5236, rr = i % 2 ? 2.4 : 4.6;
      const X = x + Math.round(Math.cos(an) * rr), Y = y + Math.round(Math.sin(an) * rr);
      if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const dz = zb[Y * W + X] - zb[k];
      if (dz > 1.2 && dz < 11) occ += 1 / 12;
    }
    // (a stuff held to a few tones takes no half shade from a fold: it would tip a plane from one to the next as he breathes)
    let v = (K[k] - (s.steps ? 0 : 0.25) * occ) * 6.9;
    if (s.soft) v += (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * s.soft;
    let t = Math.floor(v);
    const sk = skin.get(k);
    if (sk?.lift) t += sk.lift;
    if (s.steps) t = s.steps[Math.max(0, Math.min(6, t))];
    if (glint[k]) t += s.shine ?? 1;
    if (b.worn && !s.paint && who[k] >= 0) {
      const l = b.worn.get(T[who[k]]);
      if (l) { const u0 = U[who[k]], v0 = V[who[k]]; let near = 1e9; for (const [u, v, w] of l) { const d = (u - u0) ** 2 + (v - v0) ** 2 + (u - u0) * (v - v0); if (d < near) { near = d; wears[k] = w + 1; } } }
    }
    plain[k] = Math.max(1, Math.min(6, t));
    // (lit by many moments, a calm stuff takes no rim of shade from what stands before it: on a small part that rim would be all of it, now there and now gone; the line parts the two)
    const rimmed = !(amid.length && s.whole);
    let under = 0;
    let top = false;
    for (let i = 0; i < 4; i++) {
      const j = i === 0 ? k - 1 : i === 1 ? k + 1 : i === 2 ? k - W : k + W;
      if (stuff[j] < 0) { if (i === 0 || i === 2) top = true; continue; }
      const dz = zb[j] - zb[k];
      if (piece[j] !== piece[k]) {
        if (s.seam !== undefined && dz > s.seam && stuff[j] < 1000 && !b.stuffs[stuff[j]].glows) line[k] = 1;
        if (dz > 0.7 && stuff[j] < 1000 && rimmed) under = Math.max(under, dz > 3 ? 2 : 1);
        if (dz < -1.6 && (i === 0 || i === 2)) top = true;
      } else if (dz > 3.2 && rimmed) under = Math.max(under, 1);
    }
    if (line[k]) t = b.parted ? Math.min(Math.max(0, t), deepOf(stuff[k])) : 0;
    else if (under) t = Math.min(t - under, lit[k] ? 3 : 1);
    else if (s.edge && top && lit[k] && t >= 3) t++;
    else if (s.hem !== undefined && top) t = Math.max(t, s.hem - (lit[k] ? 0 : 2));
    if (wears[k] && !line[k]) t = wears[k] - 1;
    t = Math.max(s.least ?? 0, Math.min(6, t));
    const q = who[k], tr = sk ? null : b.tris[T[q]];
    let m = stuff[k];
    if (sk && s.paint && !line[k]) {
      const r = s.paint(0, 0, t, sk.p);
      if (typeof r === 'number') t = Math.max(0, Math.min(6, t + r));
      else { [m, t] = r; line[k] = 2; }
    }
    if (sk?.base !== undefined && !line[k]) t = Math.max(1, sk.base - (lit[k] ? 0 : 2));
    if (sk?.tone !== undefined) { t = sk.tone; line[k] = 2; }
    if (s.paint && tr && !line[k]) {
      const u = U[q], vv = V[q], uv = tr.uv;
      const r = s.paint(uv[0] * (1 - u - vv) + uv[2] * u + uv[4] * vv, uv[1] * (1 - u - vv) + uv[3] * u + uv[5] * vv, t, at3(tr, u, vv));
      if (typeof r === 'number') t += r;
      else [m, t] = r;
      t = Math.max(0, Math.min(6, t));
    }
    tone[k] = t;
    who[k] = m;
    if (b.lamp && tr) { const c = b.lamp(at3(tr, U[q], V[q]), facing(tr), m, t); if (c) lamped.set(k, c); }
    if (lp && (s.takes ?? 1) > 0) lampStep[k] = lampOn(tr ? at3(tr, U[q], V[q]) : (sk as SkinDot).p, tr ? facing(tr) : (sk as SkinDot).n, s.takes ?? 1);
    // (the glow of what he carries on the planes that face it)
    if ((s.takes ?? 1) > 0 && b.glows.length) {
      const P = tr ? at3(tr, U[q], V[q]) : (sk as SkinDot).p, n = tr ? facing(tr) : (sk as SkinDot).n;
      let e = 0;
      for (const g of b.glows) {
        const ab = sub(g.b, g.a);
        const f = Math.max(0, Math.min(1, dot(sub(P, g.a), ab) / (dot(ab, ab) || 1)));
        const to = sub(add(g.a, mul(ab, f)), P);
        const d = len(to);
        if (d > g.r * 2.2) continue;
        e = Math.max(e, (g.k * Math.max(0, dot(n, to) / (d || 1) * 0.8 + 0.2)) / (1 + (d / g.r) ** 2));
      }
      e *= s.takes ?? 1;
      step[k] = e > 0.52 ? 2 : e > 0.3 ? 1 : 0;
    }
  }
  // (a lone dot among its own stuff takes the tone round it: no speckle)
  const was = tone.slice();
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x;
    if (stuff[k] < 0 || stuff[k] >= 1000 || b.stuffs[stuff[k]].soft || wears[k]) continue;
    const js = [k - 1, k + 1, k - W, k + W].filter((j) => piece[j] === piece[k] && who[j] === who[k]);
    if (js.length >= 3 && js.every((j) => was[j] === was[js[0]]) && was[js[0]] !== was[k]) tone[k] = was[js[0]];
  }
  // (NO CRUMBS: a scrap of a tone smaller than its stuff allows takes the tone it touches most; the lines stay, and one glint a part)
  if (b.stuffs.some((s) => s.whole)) for (let k0 = 0; k0 < N; k0++) {
    // (a bit of a line that is no line, one or two dots, is none)
    if (line[k0] !== 1) continue;
    const own = [k0];
    line[k0] = 3;
    for (let i = 0; i < own.length; i++) for (const d of [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1]) if (line[own[i] + d] === 1) { line[own[i] + d] = 3; own.push(own[i] + d); }
    if (own.length < 4) for (const k of own) { line[k] = 0; if (wears[k]) tone[k] = wears[k] - 1; }
  }
  if (b.stuffs.some((s) => s.whole)) for (let pass = 0; pass < 3; pass++) {
    const seen = new Uint8Array(N), glints = new Map<number, number[]>(), small: number[][] = [], biggest = new Map<number, number[]>();
    for (let k0 = 0; k0 < N; k0++) {
      if (seen[k0] || stuff[k0] < 0 || stuff[k0] >= 1000 || line[k0] || wears[k0] || !b.stuffs[stuff[k0]].whole) continue;
      const own: number[] = [k0];
      seen[k0] = 1;
      for (let i = 0; i < own.length; i++) for (const j of [own[i] - 1, own[i] + 1, own[i] - W, own[i] + W]) {
        if (seen[j] || line[j] || piece[j] !== piece[k0] || who[j] !== who[k0] || tone[j] !== tone[k0]) continue;
        seen[j] = 1;
        own.push(j);
      }
      const big = biggest.get(piece[k0]);
      if (!big || big.length < own.length) biggest.set(piece[k0], own);
      if (own.length >= (b.stuffs[stuff[k0]].whole as number)) continue;
      const best = glints.get(piece[k0]);
      if (tone[k0] === 6 && (!best || best.length < own.length)) { if (best) small.push(best); glints.set(piece[k0], own); } else small.push(own);
    }
    // (the smallest first, one after another, and never the biggest there is of a part: two scraps side by side would only change places)
    small.sort((p, q) => p.length - q.length);
    for (const own of small) {
      if (biggest.get(piece[own[0]]) === own) continue;
      const votes = new Map<number, number>(), mine = new Set(own);
      for (const k of own) for (const j of [k - 1, k + 1, k - W, k + W]) if (!mine.has(j) && !line[j] && piece[j] === piece[k] && who[j] === who[k]) votes.set(tone[j], (votes.get(tone[j]) ?? 0) + 1);
      let to = -1, most = 0;
      for (const [t, c] of votes) if (c > most || (c === most && t > to)) { most = c; to = t; }
      if (to >= 0) for (const k of own) tone[k] = to;
    }
  }
  if (b.stuffs.some((s) => s.spark)) {
    const lits = new Map<number, number[]>();
    for (let k = 0; k < N; k++) if (stuff[k] >= 0 && stuff[k] < 1000 && b.stuffs[stuff[k]].spark && tone[k] === 5 && !line[k] && who[k] === stuff[k]) { const l = lits.get(piece[k]); if (l) l.push(k); else lits.set(piece[k], [k]); }
    for (const l of lits.values()) {
      if (l.length < (b.stuffs[stuff[l[0]]].spark as number)) continue;
      const has = new Set(l), far = (k: number): number => (k % W) + Math.floor(k / W);
      const inside = l.filter((k) => has.has(k - 1) && has.has(k - W) && has.has(k + 1) && has.has(k + W));
      if (!inside.length) continue;
      const k = inside.reduce((p, c) => (far(c) < far(p) ? c : p));
      tone[k] = 6;
      tone[k + (has.has(k + W - 1) ? W - 1 : 1)] = 6;
    }
  }
  const bright = (m: number, t: number): number => { const c = b.stuffs[m].ramp[t]; return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; }, deeps = new Map<number, number>();
  const deep = (m: number): number => { let t = deeps.get(m); if (t === undefined) { t = 1; while (t < 6 && bright(m, t) < SEAM_DARK) t++; deeps.set(m, t); } return t; };
  if (b.deepSeams) {
    const EIGHT = [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1], on: number[] = [], plane = new Int8Array(N);
    for (let k = 0; k < N; k++) if (stuff[k] >= 0 && stuff[k] < 1000 && (line[k] === 1 || line[k] === 3)) { on.push(k); seam[k] = 1; }
    // (the plane each of them lies on, by the dots of it beside it)
    for (const k of on) {
      const votes = new Map<number, number>();
      EIGHT.forEach((d, i) => { const j = k + d; if (!seam[j] && piece[j] === piece[k] && who[j] === who[k]) votes.set(tone[j], (votes.get(tone[j]) ?? 0) + (i < 4 ? 2 : 1)); });
      let to = plain[k], most = 0;
      for (const [t, c] of votes) if (c > most || (c === most && t > to)) { most = c; to = t; }
      plane[k] = Math.max(1, to);
    }
    const laid = new Uint8Array(N);
    for (const k of on) {
      const mine = bright(who[k], plane[k]);
      let apart = 1e9;
      for (const j of [k - 1, k + 1, k - W, k + W]) if (piece[j] !== piece[k] && stuff[j] >= 0 && stuff[j] < 1000 && zb[j] - zb[k] > (b.stuffs[stuff[k]].seam ?? 0)) apart = Math.min(apart, Math.abs(bright(who[j], seam[j] ? plane[j] : tone[j]) - mine));
      if (apart < SEAM_APART && deep(who[k]) < plane[k]) laid[k] = 1;
    }
    // (a scrap of a seam is none: one dot, or two of a border no longer than three)
    for (const [of, least] of [[seam, 4], [laid, 2]] as const) {
      const done = new Uint8Array(N);
      for (const k0 of on) {
        if (!of[k0] || done[k0]) continue;
        const own = [k0];
        done[k0] = 1;
        for (let i = 0; i < own.length; i++) for (const d of EIGHT) if (of[own[i] + d] && !done[own[i] + d]) { done[own[i] + d] = 1; own.push(own[i] + d); }
        if (own.length < least) for (const k of own) laid[k] = 0;
      }
    }
    for (const k of on) { tone[k] = laid[k] ? deep(who[k]) : plane[k]; seam[k] = laid[k] ? 2 : 1; }
    // (and no rim of shade falls as far as ink: not on what shines either, where its own darkest is ink)
    for (let k = 0; k < N; k++) if (stuff[k] >= 0 && stuff[k] < 1000 && tone[k] === 0 && (!b.stuffs[who[k]].glows || bright(who[k], 0) < SEAM_DARK) && line[k] !== 2) tone[k] = deep(who[k]);
  }
  const put: number[] = [];
  for (const d of b.dots) {
    const [fx, fy] = st.at(d.p);
    const k0 = Math.floor(fy) * W + Math.floor(fx);
    const k = k0 + d.dy * W + d.dx;
    // (`through` without end: a dot of a drawn face is seen where the face is, also when a hand or an arrow lies over the point it is told from)
    if (piece[k] !== d.on || (d.through !== Infinity && (piece[k0] !== d.on || zb[k0] - st.near(d.p) > d.through))) continue;
    who[k] = d.m;
    tone[k] = d.tone;
    step[k] = 0;
    put.push(k);
    lamped.delete(k);
  }
  if (b.dotsOwn) for (const k of put) piece[k] = -3;
  for (let k = 0; k < N; k++) {
    if (stuff[k] < 0) continue;
    if (stuff[k] >= 1000) { colour[k] = other[k]; continue; }
    const lc = lamped.get(k);
    if (lc) { colour[k] = ((Math.round(lc[0]) << 16) | (Math.round(lc[1]) << 8) | Math.round(lc[2])) >>> 0; continue; }
    const up = b.fire ? Math.min(6, tone[k] + step[k]) : tone[k];
    const c = ((low[k] ? b.stuffs[who[k]].low : null) ?? b.stuffs[who[k]].ramp)[up];
    const f = b.fire ? (step[k] === 2 ? 0.62 : step[k] === 1 ? 0.36 : 0) : step[k] === 2 ? 0.78 : step[k] === 1 ? 0.5 : 0;
    const e = b.fire ? b.fire[up] : glow[Math.min(5, tone[k])];
    if (lampStep[k] && lp) {
      const n = lampStep[k], q = b.stuffs[who[k]].ramp[Math.min(6, tone[k] + [0, 0, 1, 1, 2, 3][n])], l = lp.ramp[n - 1], g = [0, 0.5, 0.58, 0.64, 0.7, 0.76][n];
      colour[k] = ((Math.round(q[0] + (l[0] - q[0]) * g) << 16) | (Math.round(q[1] + (l[1] - q[1]) * g) << 8) | Math.round(q[2] + (l[2] - q[2]) * g)) >>> 0;
      continue;
    }
    colour[k] = ((Math.round(c[0] + (e[0] - c[0]) * f) << 16) | (Math.round(c[1] + (e[1] - c[1]) * f) << 8) | Math.round(c[2] + (e[2] - c[2]) * f)) >>> 0;
  }
  // ---- the picture: him, a dark line outside him where he ends, then the friend's edge ----
  const out = new Px(W, H);
  const o = out.d;
  const set = (k: number, r: number, g: number, bl: number): void => { o[k * 4] = r; o[k * 4 + 1] = g; o[k * 4 + 2] = bl; o[k * 4 + 3] = 255; };
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x;
    if (stuff[k] >= 0) set(k, (colour[k] >> 16) & 255, (colour[k] >> 8) & 255, colour[k] & 255);
    else if (stuff[k - 1] >= 0 || stuff[k - W] >= 0) {
      const f = b.parted ? [k - 1, k - W].find((j) => who[j] >= 0 && stuff[j] >= 0 && stuff[j] < 1000) : undefined;
      if (f === undefined) { set(k, DARK[0], DARK[1], DARK[2]); continue; }
      const c = b.stuffs[who[f]].ramp[Math.min(tone[f], Math.max(deepOf(who[f]), tone[f] - 2))];
      set(k, c[0], c[1], c[2]);
    }
  }
  const ud = st.under.d, vd = st.over.d;
  for (let k = 0; k < N; k++) {
    const i = k * 4;
    if (!o[i + 3] && ud[i + 3]) set(k, ud[i], ud[i + 1], ud[i + 2]);
    if (vd[i + 3]) {
      set(k, vd[i], vd[i + 1], vd[i + 2]);
      if (b.overOwn) piece[k] = -2;
    }
  }
  // (NO BLACK ROUND HIM either, `deepSeams`: the deep tone of his own stuff ends him, and the friend's edge lies round that)
  if (b.deepSeams) for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x;
    if (stuff[k] >= 0 || vd[k * 4 + 3]) continue;
    const j = [k - 1, k - W].find((q) => stuff[q] >= 0);
    if (j === undefined) continue;
    if (stuff[j] < 1000) { const c = b.stuffs[who[j]].ramp[deep(who[j])]; set(k, c[0], c[1], c[2]); continue; }
    // (what is no solid, the string and the arrow on it: its own colour, dark)
    const c = [(colour[j] >> 16) & 255, (colour[j] >> 8) & 255, colour[j] & 255], f = Math.max(0.24, 42 / Math.max(42, 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]));
    set(k, Math.round(c[0] * f * 0.8), Math.round(c[1] * f), Math.min(255, Math.round(c[2] * f * 1.25)));
  }
  if (rim) edge(out, rim);
  return { px: out, z: zb, stuff, st, piece, tone, names: b.parts(), ...(b.deepSeams ? { seam } : {}), ...(places ? { places: { ...places, seam } } : {}) };
}
/** How much light the dots of a part have, and the number of each one's stuff. */
export type Told = [number, number][];
/** The mean brightness (of 255) of such dots with their light raised by `d`. */
export function meanOf(b: Solid7, dots: Told, d = 0): number {
  let sum = 0;
  for (const [v, m] of dots) { const s = b.stuffs[m], f = Math.floor((v + d) * 6.9), u = s.steps ? s.steps[Math.max(0, Math.min(6, f))] : f, c = s.ramp[Math.max(s.least ?? 0, Math.min(6, u))]; sum += 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; }
  return sum / Math.max(1, dots.length);
}
/** The least their light must be raised or lowered by for their mean brightness to lie between `lo` and `hi`; if nothing brings it there, what brings it nearest. */
export function shiftOf(b: Solid7, dots: Told, [lo, hi]: readonly [number, number]): number {
  const far = (d: number): number => { const v = meanOf(b, dots, d); return Math.max(0, lo - v, v - hi); };
  let best = 0, off = far(0);
  for (let i = 1; i <= 32 && off > 0; i++) for (const d of [i * 0.012, -i * 0.012]) { const o = far(d); if (o < off - 0.01) { off = o; best = d; } if (off <= 0) break; }
  return best;
}
/**
 * A TONE STANDS STILL: a frame with those just before and after it (`near`, in their order, itself among them): a dot that belongs to one
 * and the same part in all of them takes the one of their colours whose brightness is the middle one, so that a plane that lies just at
 * the edge of two tones does not blink between them. Nothing moves, nothing trails: only dots of a part that is there all the while. `wide`: how
 * many frames to each side while they agree (else one).
 */
export function steady(near: readonly Drawn7[], self: number, wide: number): Px {
  const me = near[self], out = new Px(me.px.w, me.px.h);
  out.d.set(me.px.d);
  const lum = (d: ArrayLike<number>, i: number): number => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  for (let k = 0; k < me.piece.length; k++) {
    const g = me.piece[k];
    if (g < 0 || g >= 100000) continue;
    for (let w = wide; w > 0; w--) {
      const fs = near.slice(Math.max(0, self - w), self + w + 1);
      if (fs.length < 2 * w + 1 || !fs.every((f) => f.piece[k] === g)) continue;
      const by = fs.map((f) => [lum(f.px.d, k * 4), f] as const).sort((a, b) => a[0] - b[0])[w][1];
      for (let c = 0; c < 3; c++) out.d[k * 4 + c] = by.px.d[k * 4 + c];
      break;
    }
  }
  return out;
}
export { lerp3 };
