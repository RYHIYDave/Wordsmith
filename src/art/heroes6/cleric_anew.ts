// THE CLERIC (heroes6): a heavy, sure woman in a slate habit with a broad strip of linen down it, a white band at her brow under a dark veil, her
// forearms bare; one thick copper braid over her shoulder; and THE FLAIL, a block of black iron with coals in it, on a chain that is wound round her right forearm to the elbow. Painted as all the heroes
// are now: a true solid of flat pieces under one light (art/anew_solid.ts). Her moves: cleric_moves.ts. Her smoke, her ward, her fire: cleric_fx.ts.
//   ONE IDEA OF LIGHT: the coals. They light the flail's own ribs, her skirt and her arm; the longer she fights the brighter (`heat`), and their colour is
//   her element. Every dot of them and of their light on her is one of a few colours known here (`recolours`), so that the game can turn them.
import type { Px } from '../../engine/px';
import { Solid7, paint7, ramp7, ring, steady, along } from '../anew_solid';
import type { Drawn7, RGB, Stuff } from '../anew_solid';
import { CANVAS3, girdle, mid, stage } from '../skin';
import type { Stage } from '../skin';
import { add, buildOf, cross, dot, len, lerp3, mul, norm, sub, trunkOf } from '../skeleton';
import type { Build, Skeleton, V3 } from '../skeleton';
import { WU_RIM, WU_SPIN, turnedStage } from '../warrior_up';
import type { WuSide } from '../warrior_up';

export type Side = WuSide;
export const SIDES: readonly Side[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
/** Her body: 57 dots with her veil, broad and planted, thick in the arm. */
export const CLERIC: Build = buildOf(56.5, 1.1, { shoulders: 1.12, chest: 1.1, waist: 0.98, hips: 1.18, depth: 1.1, limbs: 1.18, legs: 1.03, arms: 1.04, pad: 1.3 });
/** Her canvas: the chain goes three arm-lengths out to every side, and over her head. */
export const CANVAS = { w: 320, h: 260, ax: 160, ay: 190 };
void CANVAS3;

const HABIT = ramp7('#100f2e', '#1d2148', '#303a68', '#4b5a8c', '#6d80ae', '#9ab0cf', '#d2e0ea');
const VEIL = ramp7('#0e0b26', '#191538', '#292350', '#3d3468', '#564b84', '#776ca4', '#a79fc8');
const LINEN = ramp7('#2c2048', '#4e3f66', '#7e6c86', '#b49fa2', '#dccbb8', '#f5e8d2', '#fffaf0');
const SKIN = ramp7('#3c1a42', '#6c3450', '#a4585a', '#cf8068', '#eca684', '#fccba6', '#ffeed2');
const IRON = ramp7('#120f2a', '#232144', '#3a3860', '#5a5882', '#8482a6', '#b6b4cc', '#f2f0f4');
const BLACK = ramp7('#0c0a1e', '#191731', '#29274a', '#3f3d64', '#5e5c86', '#9290b4', '#dcdaec');
const COPPER = ramp7('#260c20', '#4a1a28', '#7a3028', '#b0502c', '#d87c3c', '#f4b060', '#fde0a4');
const LEATHER = ramp7('#150b20', '#2b1626', '#48262c', '#6b3c34', '#925a42', '#bd8258', '#e6b888');
const CHARRED = ramp7('#140a20', '#251430', '#3c2540', '#5a3d50', '#7e5e68', '#a48482', '#c8a89c');
const MOUTH = ramp7('#3c1230', '#6a1c3c', '#9c3048', '#b84450', '#cc5c5c', '#dc7c70', '#f0a890');
const INK7 = ramp7(...Array.from({ length: 7 }, () => '#0e0a22'));

export type Element = 'light' | 'ember' | 'frost' | 'storm';
export const ELEMENTS: readonly Element[] = ['light', 'ember', 'frost', 'storm'];
/** The coals: a crust, then hotter and hotter. */
export const COALS: Record<Element, readonly RGB[]> = {
  light: ramp7('#0a2c50', '#0c5478', '#128aa8', '#22c4da', '#6cf0f0', '#c8fff8', '#ffffff'),
  ember: ramp7('#3c0c18', '#7c1c14', '#bc3a10', '#f06a14', '#ffa030', '#ffd868', '#fff8d0'),
  frost: ramp7('#16245c', '#24489c', '#3c78cc', '#6cacec', '#a4d8fc', '#dcf4ff', '#ffffff'),
  storm: ramp7('#28125c', '#4a2aa4', '#6c50e0', '#9a88ff', '#c8c0ff', '#f0ecff', '#ffffff'),
};
/** What her coals throw on whatever is near them: art/anew_solid.ts paints it in the friend's cyan; for the other elements it is turned (`recolours`). */
const GLOW: Record<Element, readonly RGB[]> = {
  light: ramp7('#0c3a62', '#0e5678', '#127c98', '#1ea8c0', '#48d4e0', '#98f2f0', '#e8ffff'),
  ember: ramp7('#561222', '#7c2018', '#a83c18', '#dc641c', '#fc9434', '#ffc868', '#fff0b8'),
  frost: ramp7('#1c2c6c', '#28489c', '#3c70c4', '#5c9ce4', '#8cc8f8', '#c4e8ff', '#f4fcff'),
  storm: ramp7('#2a1668', '#442c98', '#6448cc', '#8870f0', '#ac9cff', '#d4ccff', '#f6f4ff'),
};
const key = (r: number, g: number, b: number): number => (r << 16) | (g << 8) | b;
/** Every colour of hers that is her coals' or their light, and what it becomes in another element. */
export function recolours(to: Element): Map<number, number> {
  const m = new Map<number, number>();
  COALS.light.forEach((c, i) => m.set(key(c[0], c[1], c[2]), key(...(COALS[to][i] as [number, number, number]))));
  for (const ramp of [HABIT, VEIL, LINEN, SKIN, IRON, BLACK, COPPER, LEATHER, CHARRED, INK7, BRASS, VERDI, BONEY]) ramp.forEach((c, t) => {
    for (const f of [0.78, 0.5]) {
      const mix = (e: RGB): number => key(...([0, 1, 2].map((i) => Math.round(c[i] + (e[i] - c[i]) * f)) as [number, number, number]));
      m.set(mix(GLOW.light[Math.min(5, t)]), mix(GLOW[to][Math.min(5, t)]));
    }
  });
  return m;
}
/** The coals `by` steps brighter (or duller, below 0): every colour of theirs and of their light on her, and what it becomes (all in the plain cyan). A dead
 * coal stays dead. */
export function coalColours(by: number): Map<number, number> {
  const m = new Map<number, number>(), C = COALS.light, k3 = (c: RGB): number => key(c[0], c[1], c[2]);
  if (!by) return m;
  C.forEach((c, i) => { if (i) m.set(k3(c), k3(C[Math.max(1, Math.min(6, by > 0 ? i + by : i + Math.round(by * (i > 3 ? 1.35 : 0.7))))])); });
  for (const ramp of [HABIT, VEIL, LINEN, SKIN, IRON, BLACK, COPPER, LEATHER, CHARRED, BRASS, VERDI, BONEY]) ramp.forEach((c, t) => {
    const mix = (f: number): number => k3([0, 1, 2].map((i) => Math.round(c[i] + (GLOW.light[Math.min(5, t)][i] - c[i]) * f)) as unknown as RGB);
    const to = by < -2 ? [0, 0] : by < -1 ? [0.5, 0] : by < 0 ? [0.5, 0.5] : [0.78, 0.78];
    [0.78, 0.5].forEach((f, j) => m.set(mix(f), to[j] ? mix(to[j]) : k3(c)));
  });
  return m;
}
export function recoloured(px: Px, to: Element): Px {
  if (to === 'light') return px;
  const m = recolours(to), d = px.d;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const c = m.get(key(d[i], d[i + 1], d[i + 2]));
    if (c !== undefined) { d[i] = (c >> 16) & 255; d[i + 1] = (c >> 8) & 255; d[i + 2] = c & 255; }
  }
  return px;
}

const D = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const sq = (v: V3, w: V3, or: V3 = [1, 0, 0]): V3 => norm(sub(v, mul(w, dot(v, w))), or);
const sum = (...v: V3[]): V3 => v.reduce((a, b) => add(a, b));
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, e = 0): V3 => {
  const p = y ? sum(c, mul(x, a), mul(y, b)) : add(c, mul(x, a));
  return z ? add(p, mul(z, e)) : p;
};
const floor = (p: V3, least = 0): V3 => (p[2] < least ? [p[0], p[1], least] : p);

/** She at a moment: her bones, her iron, and what hangs from her. */
export interface Pose {
  s: Skeleton;
  /** The chain, from her fist to the flail's ring; and the middle of the flail's head. */
  chain: readonly V3[];
  iron: V3;
  /** The flail's own up (toward its ring), and how it is turned round it. */
  up: V3;
  turn: number;
  /** How many turns of chain are still wound on her forearm (0 to 5). */
  wound: number;
  /** Her left hand: 0 a fist, 1 open, thrown out against something, 2 laid flat. */
  open: number;
  /** The light of the coals: 0 dead, 1 low, 2, 3 white. */
  heat: number;
  /** Cloth: how far it is left behind (figure's space), how far turned back round her (degrees), how far flung out. */
  lag: V3;
  spun: number;
  fling: number;
  /** The veil's lower edge left behind. */
  veil: V3;
}
export interface Weapon { roof: readonly RGB[]; body: readonly RGB[]; kind: 'block' | 'star' | 'flanges' | 'ribs' }
export const PLAIN: Weapon = { roof: BLACK, body: BLACK, kind: 'block' };
const BRASS = ramp7('#1e0e24', '#3e1e2c', '#6c3c2c', '#a06c34', '#d0a04c', '#f2d480', '#fff8d8');
const VERDI = ramp7('#0e142e', '#14304a', '#1e5460', '#348078', '#5cac94', '#98d4b4', '#dcf6dc');
const BONEY = ramp7('#241a40', '#443660', '#726284', '#a4949e', '#d2c4b4', '#f2e8d0', '#fffcf0');
export const WEAPONS: Record<string, Weapon> = {
  plain: PLAIN,
  star: { roof: BRASS, body: BLACK, kind: 'star' },
  flanges: { roof: VERDI, body: BLACK, kind: 'flanges' },
  bones: { roof: BONEY, body: BLACK, kind: 'ribs' },
};

/** THE FLAIL'S HEAD: `c` its middle, `u` up to its ring: a block of black iron as big as her own head, its coals seen only through the slits between its ribs.
 * Half its height is 7; its studs stand out to 9. */
export function flail(b: Solid7, c: V3, u: V3, turn: number, w: Weapon, coal: number, iron: number, trim: number): void {
  const ref = sq(Math.abs(u[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], u), y0 = cross(u, ref), t = turn * D;
  const x = at3([0, 0, 0], ref, Math.cos(t), y0, Math.sin(t)), y = cross(u, x);
  const sqr = (h: number, r: number, cut = 0.7): V3[] => [[1, cut], [cut, 1], [-cut, 1], [-1, cut], [-1, -cut], [-cut, -1], [cut, -1], [1, -cut]].map(([i, j]) => at3(c, u, h, x, i * r, y, j * r));
  const rd = (h: number, r: number, n = 8): V3[] => ring(at3(c, u, h), mul(x, r), mul(y, r), n, undefined, 180 / n);
  const round = (a: number): V3 => at3([0, 0, 0], x, Math.cos(a * D), y, Math.sin(a * D));
  // (a blunt stud: a broad root, a flat face, standing out along `o`)
  const stud = (nm: string, m: number, at: V3, o: V3, from: number, to: number, r: number): void => {
    const e = sq(Math.abs(dot(o, u)) > 0.9 ? x : u, o), f = cross(o, e), q = (d: number, k: number): V3[] => ring(at3(at, o, d), mul(e, k), mul(f, k), 6);
    b.loft(nm, m, [q(from, r), q(to, r * 0.62)], { cap: [false, true] });
  };
  if (w.kind === 'block') {
    b.loft('coals', coal, [sqr(-5, 4.7, 0.85), sqr(0, 4.7, 0.85), sqr(5, 4.7, 0.85)]);
    b.loft('foot', iron, [sqr(-7.4, 4.4, 0.8), sqr(-6.6, 6.2, 0.8), sqr(-4.0, 6.5, 0.8), sqr(-3.8, 4.6, 0.8)], { cap: [true, false] });
    b.loft('crown', iron, [sqr(3.8, 4.6, 0.8), sqr(4.0, 6.5, 0.8), sqr(6.4, 6.2, 0.8), sqr(7.4, 4.0, 0.8)], { cap: [false, true] });
    for (const a of [45, 135, 225, 315]) { const o = round(a), e = cross(u, o); b.block('ribs', iron, at3(c, o, 6.9), mul(o, 1.5), mul(e, 1.35), mul(u, 4.2)); }
    // (one bar across each face with its stud: above it one long slit across the block, below it two short ones: whichever way it turns, never two alike side by side, like eyes)
    for (const a of [0, 90, 180, 270]) { const o = round(a), e = cross(u, o); b.block('ribs', iron, at3(c, o, 5.0), mul(o, 1.5), mul(e, 5), mul(u, 1.25)); b.block('ribs', iron, at3(c, o, 5.0, u, -2.6), mul(o, 1.5), mul(e, 1.25), mul(u, 1.5)); stud('studs', trim, c, o, 5.8, 9.6, 2.1); }
  } else if (w.kind === 'star') {
    // a round head, split round its middle by one band of fire, studded on every side
    b.loft('coals', coal, [rd(-2.4, 5.2), rd(0, 5.4), rd(2.4, 5.2)]);
    b.loft('foot', iron, [rd(-6.6, 2.2), rd(-5.0, 4.9), rd(-2.1, 6.4), rd(-2.0, 4.8)], { cap: [true, false] });
    b.loft('crown', iron, [rd(2.0, 4.8), rd(2.1, 6.4), rd(5.0, 4.9), rd(6.8, 2.2)], { cap: [false, true] });
    for (let k = 0; k < 6; k++) { const o = round(k * 60 + 15); stud('studs', trim, c, o, 4.6, 9.4, 2.2); }
    for (const v of [1, -1]) for (let k = 0; k < 4; k++) { const o = norm(at3([0, 0, 0], round(k * 90 + (v > 0 ? 45 : 0)), 1, u, v * 1.1)); stud('studs', trim, c, o, 5, 8.8, 1.9); }
  } else if (w.kind === 'flanges') {
    // six broad blades of metal stood on end round a core of coals
    b.loft('coals', coal, [rd(-5, 3.6), rd(0, 4.2), rd(5, 3.6)]);
    b.loft('foot', iron, [rd(-7.4, 2.2), rd(-6.8, 4.4), rd(-5, 4.2)], { cap: [true, true] });
    b.loft('crown', iron, [rd(5, 4.2), rd(6.4, 4.0), rd(7.4, 2.0)], { cap: [true, true] });
    for (let k = 0; k < 6; k++) {
      const o = round(k * 60 + 10), e = cross(u, o), P = ([[-6.6, 3.4], [-4.6, 8.4], [0, 9.6], [4.6, 8.4], [6.6, 3.4]] as const).map(([h, r]) => at3(c, u, h, o, r)), I = [-6.2, 0, 6.2].map((h) => at3(c, u, h, o, 2.6)), T = (q: V3, g: number): V3 => at3(q, e, g * 0.95);
      for (const g of [1, -1]) { b.quad(`flange${k}`, iron, T(I[0], g), T(P[0], g), T(P[1], g), T(P[2], g), g > 0 ? 0.06 : -0.06); b.quad(`flange${k}`, iron, T(I[0], g), T(P[2], g), T(P[3], g), T(P[4], g), g > 0 ? 0.02 : -0.1); }
      for (let i = 0; i < 4; i++) b.quad(`flange${k}`, trim, T(P[i], -1), T(P[i], 1), T(P[i + 1], 1), T(P[i + 1], -1), 0.12);
    }
  } else {
    // a fist of bone and iron: eight heavy ribs bent round the fire, bound by an iron belt with four knuckles on it
    b.loft('coals', coal, [rd(-4.6, 3.0), rd(0, 5.0), rd(4.6, 3.0)], { cap: [true, true] });
    for (let k = 0; k < 8; k++) {
      const o = round(k * 45 + 8);
      b.loft(`rib${k}`, trim, along([[6.2, 1.8], [4.0, 5.6], [0, 7.0], [-4.0, 5.6], [-6.2, 1.8]].map(([h, r]) => ({ p: at3(c, u, h, o, r), x: 1.05, y: 1.25 })), o, 4, 45), { cap: [true, true] });
    }
    b.loft('crown', iron, [rd(4.8, 3.4), rd(6.2, 3.4), rd(7.4, 1.8)], { cap: [true, true] });
    b.loft('foot', iron, [rd(-7.4, 1.8), rd(-6.2, 3.4), rd(-4.8, 3.4)], { cap: [true, true] });
    b.loft('belt0', iron, [rd(-1.5, 6.4), rd(-1.3, 7.9), rd(1.3, 7.9), rd(1.5, 6.4)]);
    for (const a of [0, 90, 180, 270]) stud('studs', iron, c, round(a), 6.6, 9.8, 2.2);
  }
  b.block('ring', iron, at3(c, u, 8.2), mul(x, 1.5), mul(y, 0.8), mul(u, 1.3), 0.08);
}

export interface Options { heat?: number; element?: Element; weapon?: Weapon; rim?: string | null; noIron?: boolean; /** On a canvas no bigger than she is in this pose (the bake: a third of the time). */ fit?: boolean }
export interface Painted7 { px: Px; ax: number; ay: number; st: Stage; drawn: Drawn7; iron: readonly [number, number] }

/** She, painted. `lit`: a pose she has hardly left, from which her light is taken (she stands still in it). */
export function paintCleric(p: Pose, side: Side, o: Options = {}, lit?: Pose | null): Painted7 {
  let C = CANVAS;
  if (o.fit) {
    const t = turnedStage(stage('front', 0, 0, CANVAS), WU_SPIN[side].spin), s = p.s, q = [...[s.head, s.elbowL, s.elbowR, s.handL, s.handR, s.kneeL, s.kneeR, s.toeL, s.toeR, s.heelL, s.heelR, s.pelvis].map((v) => [t.at(v), 24] as const), ...p.chain.map((v) => [t.at(v), 6] as const), [t.at(p.iron), 18] as const];
    // (in steps of 32, so that few sizes are ever made)
    const up = (v: number): number => Math.ceil(v / 32) * 32, l = up(Math.max(...q.map(([v, r]) => r - v[0]))), a = up(Math.max(...q.map(([v, r]) => r - v[1]))), w = l + up(Math.max(...q.map(([v, r]) => v[0] + r))), h = a + up(Math.max(...q.map(([v, r]) => v[1] + r)));
    C = { w, h, ax: l, ay: a };
  }
  const raw = stage('front', C.ax, C.ay, C), st = turnedStage(raw, WU_SPIN[side].spin);
  const b = build(p, st, o), still = lit ? build(lit, st, o) : null;
  const drawn = paint7(b, st, [], C.w, C.h, o.rim === undefined ? WU_RIM : o.rim, still);
  const [ix, iy] = st.at(p.iron);
  return { px: drawn.px, ax: C.ax, ay: C.ay, st, drawn, iron: [ix, iy] };
}
export { steady };

function build(p: Pose, st: Stage, o: Options): Solid7 {
  const B = CLERIC, s = p.s, eye = st.eye;
  const b = new Solid7();
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips, [ff, fl, fu] = s.face;
  const heat = o.heat ?? p.heat, w = o.weapon ?? PLAIN;
  const cloth: Partial<Stuff> = { steps: [1, 1, 2, 3, 4, 5, 5], whole: 6, seam: 0.8 };
  const habit = b.stuff({ ramp: HABIT, gain: 1.3, lift: 0.01, ...cloth, takes: 0.8 });
  const linen = b.stuff({ ramp: LINEN, gain: 1.2, lift: 0.03, ...cloth, seam: 0.6, takes: 0.75 });
  const band = b.stuff({ ramp: LINEN, gain: 1.0, lift: 0.1, steps: [2, 2, 3, 4, 5, 5, 6], whole: 3, takes: 0.4 });
  const veil = b.stuff({ ramp: VEIL, gain: 1.35, lift: 0.0, ...cloth, takes: 0.7 });
  const skin = b.stuff({ ramp: SKIN, gain: 1.05, lift: 0.2, steps: [2, 2, 2, 3, 4, 5, 5], least: 2, whole: 3, takes: 0.45 });
  const face = b.stuff({ ramp: SKIN, gain: 0.9, lift: 0.3, steps: [3, 3, 3, 3, 4, 5, 5], least: 3, whole: 3, takes: 0.2 });
  const iron = b.stuff({ ramp: w.body, gain: 1.6, lift: -0.02, steps: [1, 1, 2, 3, 3, 4, 5], seam: 0.4, whole: 3, takes: 0.9 });
  const roof = b.stuff({ ramp: w.roof, gain: 1.4, lift: -0.06, steps: [1, 1, 2, 3, 4, 4, 5], seam: 0.4, whole: 4, spark: 14, takes: 0.5 });
  const link = b.stuff({ ramp: IRON, gain: 1.3, lift: 0.14, steps: [1, 1, 2, 3, 4, 5, 5], bold: 1.7, takes: 0.5 });
  const leather = b.stuff({ ramp: LEATHER, gain: 1.25, lift: 0.02, steps: [1, 1, 2, 3, 4, 5, 5], whole: 5, seam: 0.5, takes: 0.6 });
  const charred = b.stuff({ ramp: CHARRED, gain: 1.1, lift: 0, ...cloth, takes: 0.8 });
  const ink = b.stuff({ ramp: INK7, takes: 0 });
  const hair = b.stuff({ ramp: COPPER, gain: 1.2, lift: 0.04, steps: [1, 1, 2, 3, 3, 4, 5], seam: 0.4, whole: 2, takes: 0.4 });
  const mouth = b.stuff({ ramp: MOUTH, takes: 0 });
  // (coal is lumps: a dark crust between them low in it, white seams above it, and the more of them the longer she fights)
  const hot = clamp(heat / 3);
  const coal = b.stuff({ ramp: COALS.light, takes: 0, glows: true, bold: 1.2, paint: (u, v, t) => {
    const lump = Math.sin(v * 41) * Math.cos(u * 17 + v * 9);
    const want = heat <= 0 ? 0 : (u < 0.42 ? 0.2 : 1.6) + hot * 4.1 + (lump > 0.25 ? -1.2 : 0.6);
    return Math.round(clamp(want, heat <= 0 ? 0 : 1, 6)) - t;
  } });

  // --- THE LEGS: dark wool, and heavy boots to the knee, broad and round in the toe -------------------------------------------------------------
  const [, lK, lA] = B.legR;
  const legs: V3[] = [];
  for (const [hip, knee, ankle] of [[s.hipL, s.kneeL, s.ankleL], [s.hipR, s.kneeR, s.ankleR]] as const) {
    for (const k of [0.3, 0.55, 0.8, 1]) legs.push(lerp3(hip, knee, k));
    for (const k of [0.2, 0.4, 0.6]) legs.push(lerp3(knee, ankle, k));
  }

  // --- THE HABIT: a heavy body in heavy wool, belted --------------------------------------------------------------------------------------------
  const [ribs, belly, pel] = trunkOf(B, s);
  const waist = girdle(pel, 0.6, 1.5);
  const wu = len(waist.u), wv = len(waist.v), wx = norm(waist.u), wy = norm(waist.v);
  const up = (q: { c: V3; r: readonly [V3, V3, V3]; h: V3 }, k: number): V3 => add(q.c, mul(q.r[2], q.h[2] * k));
  const FOLD = [0.2, 1, -0.6, 0.9, -1, 0.7, 0.4, 0.7, -1, 0.9, -0.6, 1];
  const trunk = ([
    [add(s.neck, mul(cu, 0.4)), cf, 2.9, cl, 3.4, 0],
    [add(s.neck, mul(cu, -1.0)), cf, 3.7, cl, B.shoulderHalf * 0.8, 0],
    [up(ribs, 0.42), cf, B.ribDeep * 1.12 + 0.6, cl, B.shoulderHalf * 1.02, 0.01],
    [up(ribs, -0.1), cf, B.ribDeep + 2.7, cl, B.ribHalf + 2.0, 0.02],
    [lerp3(up(ribs, -0.7), belly.c, 0.6), norm(add(cf, s.belly[0])), B.waistDeep + 1.7, norm(add(cl, s.belly[1])), B.waistHalf + 1.7, 0.05],
    [add(waist.c, mul(hu, 1.0)), wx, wu + 0.3, wy, wv + 0.3, 0.05],
  ] as const).map(([c, x, a, y, r, f], i) => ring(c, mul(x, a), mul(y, r), 12, (_, j) => 1 + f * FOLD[j] + (i === 3 ? [0.1, 0.24, 0.12, 0, 0, 0, 0, 0, 0, 0, 0.12, 0.24][j] : 0)));
  b.loft('habit', habit, trunk, { cap: [true, false] });

  // --- THE SKIRT: hung from the belt, stretched over whatever the legs do under it, its hem below the knee; left behind by every turn --------------
  const hipMid = mid(s.hipL, s.hipR), knees = mid(s.kneeL, s.kneeR);
  const tilt = clamp((0.72 - hu[2]) / 0.5), A = norm(lerp3([0, 0, -1], norm(sub(knees, hipMid)), tilt));
  const X = sq(norm([hf[0], hf[1], 0], hf), A, hf), Y = norm(cross(mul(A, -1), X));
  const FAR = B.thigh + B.shank * 0.42, lagLen = len(p.lag), lagC = lagLen > 9 ? mul(p.lag, 9 / lagLen) : p.lag;
  const ringAt = (k: number): V3[] => {
    const a = FAR * k;
    const near = legs.map((q) => sub(q, hipMid)).filter((v) => dot(v, A) < a + 4 && dot(v, A) > a - 9);
    let cx = 0, cy = 0;
    if (near.length) { cx = near.reduce((t, v) => t + dot(v, X), 0) / near.length; cy = near.reduce((t, v) => t + dot(v, Y), 0) / near.length; }
    const r0x = B.pelvisDeep + 1.8 + 3.8 * k, r0y = B.pelvisHalf + 1.6 + 3.4 * k;
    return Array.from({ length: 12 }, (_, j) => {
      const g = j * 30 * D, ox = Math.cos(g), oy = Math.sin(g);
      let far = Math.hypot(r0x * ox, r0y * oy) * (1 + (0.035 + 0.075 * k) * FOLD[j]);
      for (const v of near) far = Math.max(far, ((dot(v, X) - cx) * ox + (dot(v, Y) - cy) * oy + lK + 2.0) * (1.05 + 0.05 * k * Math.max(0, FOLD[j])));
      far += p.fling * k * k;
      const g2 = g + p.spun * D * k * k, q = at3(add(hipMid, mul(A, a)), X, cx + Math.cos(g2) * far, Y, cy + Math.sin(g2) * far);
      const lift = p.fling * 0.75 * k * k;
      return floor(add(add(q, mul(A, -lift - (j % 2 ? 0 : 0.9 * k))), mul(lagC, k * k)), 0.8);
    });
  };
  // (the wool is only so long: where a stride stretches it, its hem comes up)
  const first3 = ring(add(waist.c, mul(hu, 0.6)), mul(wx, wu), mul(wy, wv), 12, (_, j) => 1 + 0.04 * FOLD[j]);
  const levels = [first3, ...[0.18, 0.36, 0.54, 0.7, 0.85, 1].map(ringAt)];
  const cutAt = [0, 0.24, 0.6, 1].map(() => [] as V3[]);
  for (let j = 0; j < 12; j++) {
    const col = levels.map((l) => l[j]), cum = [0];
    for (let i = 1; i < col.length; i++) cum.push(cum[i - 1] + len(sub(col[i], col[i - 1])));
    const most = Math.min(cum[6], FAR + 7.5);
    [0, 0.24, 0.6, 1].forEach((f, n) => { const w0 = f * most; let i = 1; while (i < 6 && cum[i] < w0) i++; cutAt[n].push(lerp3(col[i - 1], col[i], clamp((w0 - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1])))); });
  }
  const skirt = cutAt;
  b.loft('skirt', habit, skirt, { back: veil, dk: (_, j) => (FOLD[j] > FOLD[(j + 1) % 12] ? -0.045 : 0.035) });

  // (what of her legs is under the wool is not laid at all: nothing of them can come through it)
  const hem = skirt[3].map((q) => { const v = sub(q, hipMid); return { g: Math.atan2(dot(v, Y), dot(v, X)), r: Math.hypot(dot(v, X), dot(v, Y)), a: dot(v, A) }; });
  const under = (q: V3): boolean => {
    const v = sub(q, hipMid), g = Math.atan2(dot(v, Y), dot(v, X));
    let best = hem[0], near = 9;
    for (const h of hem) { const e = Math.abs(Math.atan2(Math.sin(h.g - g), Math.cos(h.g - g))); if (e < near) { near = e; best = h; } }
    return dot(v, A) < best.a - 1.2;
  };
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L';
    const knee = left ? s.kneeL : s.kneeR, ankle = left ? s.ankleL : s.ankleR, heel = left ? s.heelL : s.heelR, toe = left ? s.toeL : s.toeR;
    const foot = norm(sub(toe, heel)), sd = norm(sub(ankle, knee));
    const sf = sq(foot, sd), ss = norm(cross(sd, sf));
    let t0 = 0.94;
    while (t0 > 0.04 && !under(lerp3(knee, ankle, t0))) t0 -= 0.06;
    const wide = (t: number): number => (t < 0.32 ? lK + 0.8 : lK + 0.8 + (lA + 1.1 - lK - 0.8) * Math.min(1, (t - 0.32) / 0.48));
    const shaft = (t: number, r: number): V3[] => ring(lerp3(knee, ankle, t), mul(sf, r), mul(ss, r * 0.94), 6);
    b.loft(`boot${S}`, leather, [shaft(t0, wide(t0)), shaft((t0 + 1.02) / 2, wide((t0 + 1.02) / 2)), shaft(1.02, lA + 1.3)], { cap: [true, true] });
    const fu0 = norm(sub([0, 0, 1], mul(foot, foot[2])), [0, 0, 1]), fs = norm(cross(fu0, foot)), L = len(sub(toe, heel));
    const sole = add(heel, mul(fu0, -Math.min(1, Math.max(0, heel[2]))));
    const row = (x: number, r: number, hi: number): V3[] => [[-1, 0], [-0.85, 0.7], [0, 1], [0.85, 0.7], [1, 0]].map(([l, z]) => floor(at3(at3(sole, foot, x), fs, l * r, fu0, z * hi), 0.02));
    b.loft(`foot${S}`, leather, [row(-1.7, 2.2, 3.4), row(L * 0.3, 2.9, 5.0), row(L * 0.78, 3.5, 3.9), row(L + 1.5, 2.6, 2.9), row(L + 2.3, 1.2, 1.4)], { cap: [true, true] });
  }

  // --- THE LINEN down her before and behind: over the habit, under the belt, its foot scorched by what she swings -----------------------------------
  const strip = (nm: string, j0: number, rows: readonly (readonly V3[])[], out: number, foot: boolean): void => {
    const pts = rows.map((r) => {
      const c = mul(r.reduce((a, q) => add(a, q), [0, 0, 0] as V3), 1 / r.length);
      return [-1, 0, 1].map((d) => { const q = r[(j0 + d + 12) % 12], m = r[j0]; const e = d ? lerp3(m, q, 0.86) : q; return add(e, mul(norm(sub(e, c)), out)); });
    });
    b.loft(nm, linen, pts, { open: true, dk: (_, j) => (j ? -0.05 : 0.03) });
    if (foot) {
      const a = pts[pts.length - 2], z = pts[pts.length - 1];
      const cut = (k: number): V3[] => a.map((q, i) => { const c = add(lerp3(q, z[i], k + (i === 1 ? 0.06 : 0)), [0, 0, 0]); return c; });
      b.loft(nm, charred, [cut(0.72), cut(1.02)].map((r) => r.map((q) => add(q, mul(sub(q, hipMid), 0.012)))), { open: true });
    }
  };
  for (const j0 of [0, 6]) {
    // (from the belt down only: nothing white near her face)
    const low = skirt.map((r, i) => (i === 3 ? r.map((q, j) => lerp3(skirt[2][j], q, 0.86)) : r));
    strip(`apron${j0}`, j0, low, 0.8, true);
  }
  // --- THE BELT: a hand broad, with an iron plate
  b.loft('belt', leather, [[2.0, 0.7], [1.8, 1.9], [-1.5, 2.0], [-1.7, 0.8]].map(([y, q]) => ring(add(waist.c, mul(hu, y)), mul(wx, wu + q), mul(wy, wv + q), 10, undefined, 18)));
  b.block('buckle', iron, at3(waist.c, wx, wu + 2.0, hu, 0.1), mul(wy, 2.2), mul(hu, 2.0), mul(wx, 0.6));

  // --- THE ARMS: sleeves rolled above the elbow, thick bare forearms; the chain wound round the right one ------------------------------------------
  const [aS, aE, aW] = B.armR;
  const first = p.chain.length > 1 ? norm(sub(p.chain[1], p.chain[0]), [0, 0, -1]) : ([0, 0, -1] as V3);
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L';
    const sh = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, hand = left ? s.handL : s.handR;
    const outS = mul(cl, left ? 1 : -1), ud = norm(sub(el, sh), [0, 0, -1]), fd = norm(sub(hand, el), cf);
    let bend = sub(ud, fd);
    bend = len(bend) > 0.15 ? norm(bend) : mul(cf, -1);
    const uf = sq(bend, ud), us = norm(cross(ud, uf));
    const sl = (t: number, r: number): V3[] => ring(lerp3(sh, el, t), mul(uf, r), mul(us, r), 6);
    b.loft(`sleeve${S}`, habit, [ring(add(sh, mul(ud, -1.4)), mul(uf, aS + 0.4), mul(us, aS + 0.4), 6), sl(0.2, aS + 1.7), sl(0.62, aS + 1.6), sl(0.78, aE + 1.5)], { cap: [true, true] });
    b.loft(`roll${S}`, habit, [sl(0.66, aE + 1.5), sl(0.7, aE + 2.6), sl(0.92, aE + 2.6), sl(0.98, aE + 1.0)], { cap: [false, true], dk: () => 0.06 });
    const vf = norm(add(mul(sq(bend, fd), 0.75), mul(sq(outS, fd), 0.65)), uf), vv = sq(vf, fd), vs = norm(cross(fd, vv));
    const fore = (t: number, r: number): V3[] => ring(lerp3(el, hand, t), mul(vv, r), mul(vs, r), 6);
    b.loft(`fore${S}`, skin, [fore(-0.06, aE + 0.2), fore(0.22, aE + 1.0), fore(0.5, aE + 0.6), fore(0.86, aW + 0.4)], { cap: [true, true] });
    if (!left) {
      const N = 4;
      for (let k = 0; k < N; k++) {
        if (k * 1.25 >= p.wound) continue;
        const t = 0.8 - k * 0.215, r = (k < 1 ? aW + 1.2 : aE + 1.6), c0 = lerp3(el, hand, t);
        const lean = (e: number): V3[] => ring(c0, mul(vv, r), mul(vs, r), 6).map((q, i) => add(q, mul(fd, e + 0.9 * Math.cos((i * Math.PI) / 3))));
        b.loft(`wound${k}`, link, [lean(-0.62), lean(0.62)], { dk: (_, j) => (j % 2 ? 0.06 : -0.16) });
      }
    } else b.loft('wrap', leather, [fore(0.62, aW + 1.3), fore(0.66, aW + 1.5), fore(0.9, aW + 1.3)], { cap: [true, true] });
    if (left && p.open > 0.5) {
      // AN OPEN HAND: the palm against what is before it (1), or laid flat on herself (2)
      const flat = p.open > 1.5, n = flat ? norm(mul(cf, -1)) : fd;
      const way = flat ? sq(fd, n, cu) : sq(add(cu, mul(outS, 0.15)), n, cu), ac = norm(cross(way, n));
      const c0 = add(hand, mul(fd, flat ? 0.4 : 1.4));
      b.block('handL', skin, add(c0, mul(way, flat ? 0.6 : 0.2)), mul(way, 2.1), mul(ac, 2.2), mul(n, 0.9));
      for (const [k, a, l] of [[-1.55, -16, 2.3], [0, 0, 2.7], [1.55, 16, 2.3]] as const) {
        const d = norm(at3([0, 0, 0], way, Math.cos(a * D), ac, Math.sin(a * D)));
        b.block('fingersL', skin, add(add(c0, mul(way, flat ? 2.6 : 2.2)), add(mul(ac, k), mul(d, l * 0.6))), mul(d, l * 0.72), mul(norm(cross(n, d)), 0.62), mul(n, 0.7), 0.05);
      }
      b.block('fingersL', skin, add(c0, add(mul(ac, cl[2] < 2 ? -2.7 : 2.7), mul(way, 0.6))), mul(ac, 1.2), mul(way, 0.7), mul(n, 0.7), -0.02);
      continue;
    }
    // A FIST round what it holds
    const g: V3 = left ? norm(cross(fd, bend), cl) : first;
    const reach = sq(fd, g, sq(cu, g)), over = norm(cross(g, reach)), bh = dot(over, sub(hand, ribs.c)) >= 0 ? over : mul(over, -1);
    const F = [[-2.6, 1.3, 2.3], [-0.3, 2.7, 2.8], [1.7, 2.6, 2.9], [3.0, 0.9, 2.8], [2.7, -1.8, 2.7], [0.2, -2.4, 2.6]] as const;
    const edge = ([x, q, z]: readonly [number, number, number], t: number): V3 => at3(hand, reach, x * 0.88, bh, q * 0.86, g, t * z * 0.84);
    for (let i = 0; i < 6; i++) b.quad(`fist${S}`, skin, edge(F[i], -1), edge(F[(i + 1) % 6], -1), edge(F[(i + 1) % 6], 1), edge(F[i], 1), i === 1 ? 0.14 : i === 2 ? 0 : -0.1);
    for (const t of [-1, 1]) for (let i = 1; i < 5; i++) b.tri(`fist${S}`, skin, edge(F[0], t), edge(F[i], t), edge(F[i + 1], t), -0.05);
    b.block(`thumb${S}`, skin, at3(hand, reach, 0.9, bh, -2.7, g, 1.4), mul(reach, 1.9), mul(g, 1.0), mul(bh, 0.8), 0.06);
  }

  // --- THE HEAD ------------------------------------------------------------------------------------------------------------------------------
  const R: V3 = [B.headR[0] * 1.04, B.headR[1] * 1.12, B.headR[2] * 1.02], HC = s.head;
  // (her face a little toward whoever looks, as every hero's)
  const side0 = dot(eye, fl), fwd0 = dot(eye, ff), look = clamp(Math.atan2(side0, fwd0) / D, -40, 40) * (fwd0 > 0 ? 0.4 : 0) * D;
  const F = norm(add(mul(ff, Math.cos(look)), mul(fl, Math.sin(look)))), Lf = norm(cross(fu, F));
  const h3 = (f: number, l: number, u: number): V3 => sum(HC, mul(F, f * R[0]), mul(Lf, l * R[1]), mul(fu, u * R[2]));
  b.loft('neck', skin, along([{ p: add(s.neck, mul(cu, -0.6)), x: 2.7, y: 2.8 }, { p: h3(-0.05, 0, -0.55), x: 2.5, y: 2.6 }], cf, 8, 22.5), { dk: () => -0.1 });
  {
    const H: readonly [number, readonly (readonly [number, number])[]][] = [
      [0.55, [[0.92, 0], [0.88, 0.34], [0.7, 0.68], [0.2, 0.9], [-0.5, 0.7], [-0.9, 0]]],
      [0.2, [[1.0, 0], [0.97, 0.36], [0.8, 0.7], [0.2, 0.9], [-0.5, 0.7], [-0.9, 0]]],
      [0.04, [[0.9, 0], [0.84, 0.36], [0.76, 0.68], [0.2, 0.9], [-0.5, 0.7], [-0.9, 0]]],
      [-0.2, [[0.96, 0], [0.94, 0.38], [0.76, 0.7], [0.2, 0.84], [-0.5, 0.66], [-0.9, 0]]],
      [-0.6, [[0.9, 0], [0.8, 0.28], [0.52, 0.48], [0.05, 0.62], [-0.4, 0.5], [-0.7, 0]]],
      [-0.92, [[0.84, 0], [0.7, 0.16], [0.42, 0.26], [0.0, 0.34], [-0.3, 0.3], [-0.5, 0]]],
    ];
    const rows = H.map(([u, r]) => [...r.map(([f, l]) => h3(f, l, u)), ...r.slice(1, 5).reverse().map(([f, l]) => h3(f, -l, u))]);
    b.loft('face', face, rows, { cap: [true, true] });
    const br = h3(0.9, 0, 0.14), tip = h3(1.22, 0, -0.22), wl = h3(0.9, 0.24, -0.24), wr = h3(0.9, -0.24, -0.24), un = h3(0.95, 0, -0.32);
    b.tri('face', face, br, wl, tip, 0.05); b.tri('face', face, br, tip, wr, 0); b.tri('face', face, tip, wl, un, -0.12); b.tri('face', face, tip, un, wr, -0.12);
    // (brows drawn down to the middle: she means it)
    for (const k of [1, -1]) {
      b.loft('brow', leather, along([{ p: h3(1.02, k * 0.14, 0.12), x: 0.4, y: 0.4 }, { p: h3(0.95, k * 0.5, 0.26), x: 0.45, y: 0.4 }, { p: h3(0.76, k * 0.76, 0.24), x: 0.25, y: 0.25 }], fu, 4), { cap: [true, true], dk: () => -0.16 });
      const e = h3(0.85, k * 0.42, 0.02);
      if (dot(sub(e, HC), eye) > 0.4) { b.dot(e, ink, 0, 'face'); }
    }
    // (her lips, dark: a line of three, and one under it)
    for (const [l, dy, t] of [[-0.16, 0, 1], [0.16, 0, 1], [0, 1, 3]] as const) b.dot(h3(0.92, l * 0.9, -0.55), mouth, t, 'face', 0, dy);
    // THE WHITE round her face: a band across the brow, down past the cheeks and under the chin
    const wrap = (u: number, r: number, cut: number): V3[] => Array.from({ length: 11 }, (_, j) => { const a = (cut + (j * (360 - 2 * cut)) / 10) * D; return h3(Math.cos(a) * r, Math.sin(a) * r * 1.04, u); });
    b.loft('band', band, [wrap(0.3, 1.0, 0), wrap(0.34, 1.13, 0), wrap(0.82, 1.06, 0)], { dk: () => 0.08 });
    // (a slate collar, open at the throat: no white below her brow)
    const col = (k: number, z: number): V3[] => Array.from({ length: 9 }, (_, j) => { const a = (42 + (j * 276) / 8) * D; return add(s.neck, add(add(mul(cf, Math.cos(a) * k + 0.4), mul(cl, Math.sin(a) * k * 1.12)), mul(cu, z - 0.5 * Math.cos(a)))); });
    b.loft('collar', habit, [col(3.3, 1.2), col(4.8, 0.7), col(5.6, -1.3)], { open: true, dk: () => 0.05 });
  }
  // HER BRAID: copper, as thick as her wrist, out from under the veil over her left shoulder and down before her to the belt; it comes after her
  {
    const lagV = len(p.veil) > 7 ? mul(p.veil, 7 / len(p.veil)) : p.veil;
    const on = (i: number, g: number, out: number): V3 => { const r = trunk[i], c0 = mul(r.reduce((a, q) => add(a, q), [0, 0, 0] as V3), 1 / 12), n = Math.floor(g), q = lerp3(r[n], r[n + 1], g - n); return add(q, mul(norm(sub(q, c0)), out)); };
    const way = [h3(-0.25, 1.12, -0.85), add(on(1, 2.3, 1.5), mul(cu, 0.6)), on(2, 1.15, 2.1), on(3, 0.8, 2.1), on(4, 0.65, 2.2), add(on(5, 0.6, 2.8), mul(hu, -2.4))];
    const path = way.map((q, i) => { const k = Math.max(0, i - 1) / 4, v = mul(lagV, 0.75 * k * k), inn = dot(v, cf); return add(q, inn < 0 ? sub(v, mul(cf, inn)) : v); });
    const N = 7, cum = [0];
    for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + len(sub(path[i], path[i - 1])));
    const P = (k: number): V3 => { const d = clamp(k) * cum[cum.length - 1]; let i = 1; while (i < path.length - 1 && cum[i] < d) i++; return lerp3(path[i - 1], path[i], clamp((d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]))); };
    // (plait upon plait, each a fat drop laid the other way)
    for (let k = 0; k < N; k++) {
      const a = P(k / N - 0.02), z = P((k + 1) / N + 0.03), m = lerp3(a, z, 0.42), r = 2.25 - 0.09 * k, sd = norm(cross(sub(z, a), cf), cl), o = mul(sd, k % 2 ? 0.5 : -0.5);
      b.loft(`plait${k}`, hair, along([{ p: a, x: r * 0.55, y: r * 0.6 }, { p: add(m, o), x: r, y: r * 1.12 }, { p: z, x: r * 0.5, y: r * 0.55 }], cf, 6), { cap: [true, true], dk: () => (k % 2 ? -0.07 : 0.05) });
    }
    const e = P(1), d = norm(sub(e, P(0.9)));
    b.loft('tie', leather, along([{ p: add(e, mul(d, -0.3)), x: 1.4, y: 1.5 }, { p: add(e, mul(d, 1.0)), x: 1.4, y: 1.5 }], cf, 6), { cap: [true, true] });
    b.loft('tuft', hair, along([{ p: add(e, mul(d, 0.9)), x: 1.2, y: 1.3 }, { p: add(e, mul(d, 2.6)), x: 1.6, y: 1.8 }, { p: add(e, mul(d, 4.6)), x: 0.3, y: 0.3 }], cf, 6), { cap: [true, true] });
  }
  // THE VEIL: heavy and dark, flat over the crown, hanging square behind her to the shoulder blades; it comes after her head
  {
    const ribPad = 3.9, n = 11;
    const clear = (q: V3): V3 => {
      const d = sub(q, ribs.c), e: V3 = [dot(d, cf) / (ribs.h[0] + ribPad), dot(d, cl) / (ribs.h[1] + ribPad + 2.4), dot(d, cu) / (ribs.h[2] + 3)];
      const m = Math.hypot(...e);
      return m >= 1 ? q : add(ribs.c, mul(d, 1 / Math.max(0.2, m)));
    };
    const tip = clamp((0.8 - cu[2]) / 0.7), down = norm(lerp3([0, 0, -1], mul(cu, -1), tip), [0, 0, -1]);
    const row = (u: number, r: number, wide: number, a0: number, fall: number, k: number): V3[] => Array.from({ length: n }, (_, j) => {
      const a = (a0 + (j * (360 - 2 * a0)) / (n - 1)) * D, f = [0, 0.1, -0.05, 0.1, -0.06, 0.06, -0.06, 0.1, -0.05, 0.1, 0][j] * k;
      const q = add(h3(Math.cos(a) * (r + f) - 0.06, Math.sin(a) * (r * wide + f), u), mul(down, fall));
      return floor(k > 0 ? clear(add(q, mul(p.veil, k * k * (1 - tip)))) : q, 0.5);
    });
    const top = h3(-0.12, 0, 1.16);
    const crown = [row(0.96, 0.7, 1, 0, 0, 0), row(0.74, 1.12, 1.02, 0, 0, 0)];
    b.loft('veil', veil, crown);
    for (let j = 0; j < n - 1; j++) b.tri('veil', veil, top, crown[0][j], crown[0][j + 1]);
    b.loft('veil', veil, [row(0.76, 1.13, 1.03, 22, 0, 0), row(0.6, 1.26, 1.05, 32, 0, 0), row(-0.3, 1.36, 1.2, 58, 0, 0.1), row(-1.0, 1.42, 1.62, 70, 1.0, 0.45), row(-1.0, 1.6, 1.95, 86, 5.6, 0.85), row(-1.0, 1.65, 1.9, 98, 11.8, 1)], { open: true, dk: (_, j) => (j % 2 ? -0.05 : 0.04) });
  }

  // --- THE CHAIN AND THE FLAIL ---------------------------------------------------------------------------------------------------------------
  if (!o.noIron) {
    const c = p.chain, L = 3.1;
    const cum = [0];
    for (let i = 1; i < c.length; i++) cum.push(cum[i - 1] + len(sub(c[i], c[i - 1])));
    const total = cum[cum.length - 1], n = Math.max(1, Math.round(total / L));
    const atD = (d: number): V3 => { let i = 1; while (i < c.length - 1 && cum[i] < d) i++; return lerp3(c[i - 1], c[i], clamp((d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]))); };
    for (let k = 0; k < n; k++) {
      // (a link broadside, the next one on its edge, counted from the flail so that they do not crawl)
      const long = total / n, a = atD(Math.max(0, total - (k + 1) * long)), z = atD(total - k * long), d = norm(sub(z, a), [0, 0, -1]), m = mid(a, z), ac = norm(cross(d, eye), [0, 1, 0]), th = norm(cross(ac, d));
      if (k % 2) { b.block('linkA', link, m, mul(d, long * 0.66), mul(ac, 0.6), mul(th, 0.9), 0.12); continue; }
      for (const g of [1, -1]) b.block('linkB', link, at3(m, ac, g * 1.12), mul(d, long * 0.5), mul(ac, 0.5), mul(th, 0.5), g > 0 ? -0.02 : -0.16);
      b.block('hole', ink, at3(m, th, -0.5), mul(d, long * 0.3), mul(ac, 0.62), mul(th, 0.2));
    }
    flail(b, p.iron, p.up, p.turn, w, coal, iron, roof);
    if (heat > 0) b.glows.push({ a: p.iron, b: add(p.iron, mul(p.up, -2)), r: 7 + heat * 2.6, k: 0.75 + heat * 0.22 });
  }
  return b;
}
