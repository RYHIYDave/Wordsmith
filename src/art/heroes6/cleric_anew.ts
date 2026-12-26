// THE CLERIC (heroes6): A WARRIOR NUN. A heavy, sure woman of forty: a long dark veil, a clean white band across her brow and down beside both cheeks into a
// broad white collar, her chin and jaw bare; a plain steel breastplate and steel on both shoulders over a grey-blue habit, a wide belt, sleeves rolled up over
// strong forearms, iron bracers, the habit open in front for the step with her boots under it. In her right hand A FLAIL: a haft, six black links, a round
// ball of steel with six spikes. Before her open left hand A SHIELD: a tall pane of pale light. Painted as all the heroes are now: a true solid of flat pieces
// under one light (art/anew_solid.ts), the pane laid through it by its depth. Her moves: cleric_moves.ts. What flies and burns: cleric_fx.ts.
//   When she strikes the whole ball glows, in her element. Every dot of that and of its light on her is one of a few colours known here (`recolours`), so that
//   the game can turn them. The pane is always the friend's cyan.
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
export const CLERIC: Build = buildOf(56.5, 1.1, { shoulders: 1.2, chest: 1.12, waist: 1.04, hips: 1.14, depth: 1.1, limbs: 1.18, legs: 1.03, arms: 1.04, pad: 1.3 });
/** Her canvas: the chain goes three arm-lengths out to every side, and over her head. */
export const CANVAS = { w: 400, h: 270, ax: 200, ay: 190 };
void CANVAS3;

const HABIT = ramp7('#10122e', '#1b2446', '#2a3860', '#3e5080', '#5a709e', '#84a0c2', '#c4d6e6');
const VEIL = ramp7('#0e0a24', '#1a1436', '#2a204c', '#3c2f64', '#53437e', '#75649e', '#a596c4');
const LINEN = ramp7('#2a2448', '#4c4870', '#7c7c9e', '#b0b2c6', '#d8dae2', '#f2f2f0', '#ffffff');
const STEEL = ramp7('#16183a', '#2c3458', '#4c5a82', '#7486ac', '#a2b4d0', '#d2e0ee', '#ffffff');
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
  storm: ramp7('#2c1a60', '#6a4cb4', '#c8922c', '#f4cc34', '#fff07c', '#fffbd0', '#ffffff'),
};
/** What her coals throw on whatever is near them: art/anew_solid.ts paints it in the friend's cyan; for the other elements it is turned (`recolours`). */
const GLOW: Record<Element, readonly RGB[]> = {
  light: ramp7('#0c3a62', '#0e5678', '#127c98', '#1ea8c0', '#48d4e0', '#98f2f0', '#e8ffff'),
  ember: ramp7('#561222', '#7c2018', '#a83c18', '#dc641c', '#fc9434', '#ffc868', '#fff0b8'),
  frost: ramp7('#1c2c6c', '#28489c', '#3c70c4', '#5c9ce4', '#8cc8f8', '#c4e8ff', '#f4fcff'),
  storm: ramp7('#2e1c62', '#5c449c', '#b08434', '#e0bc3c', '#fae474', '#fff6b8', '#fffef0'),
};
const key = (r: number, g: number, b: number): number => (r << 16) | (g << 8) | b;
/** Every colour of hers that is her coals' or their light, and what it becomes in another element. */
export function recolours(to: Element): Map<number, number> {
  const m = new Map<number, number>();
  COALS.light.forEach((c, i) => m.set(key(c[0], c[1], c[2]), key(...(COALS[to][i] as [number, number, number]))));
  for (const ramp of [HABIT, VEIL, LINEN, STEEL, SKIN, IRON, BLACK, COPPER, LEATHER, CHARRED, INK7, BRASS, VERDI, BONEY]) ramp.forEach((c, t) => {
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
  for (const ramp of [HABIT, VEIL, LINEN, STEEL, SKIN, IRON, BLACK, COPPER, LEATHER, CHARRED, BRASS, VERDI, BONEY]) ramp.forEach((c, t) => {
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
  /** The end of the haft (it goes through her fist to there); the chain, from it to the ball's ring; and the middle of the ball. */
  tip: V3;
  chain: readonly V3[];
  iron: V3;
  /** The flail's own up (toward its ring), and how it is turned round it. */
  up: V3;
  turn: number;
  /** The shield before her left palm: how far it is open (0 folded into her hand, 1 whole), how far grown to the ward (1), how bright it flares (1), how many
   * of its four facets still stand. */
  pane: { s: number; grown: number; flare: number; facets: number };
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
  /** SHE STRIDES (her run, her walk in town; no other move has it): where she is in her two steps, 0 to 1, and her bones now and one, two, three, four pictures
   * ago. Then the habit is open in front from the belt down and the legs come through it (`robe`). */
  robe?: { at: number; was: readonly Skeleton[] };
}
export interface Weapon { roof: readonly RGB[]; body: readonly RGB[]; kind: 'ball' | 'star' | 'flanges' | 'ribs' }
export const PLAIN: Weapon = { roof: IRON, body: IRON, kind: 'ball' };
const BRASS = ramp7('#1e0e24', '#3e1e2c', '#6c3c2c', '#a06c34', '#d0a04c', '#f2d480', '#fff8d8');
const VERDI = ramp7('#0e142e', '#14304a', '#1e5460', '#348078', '#5cac94', '#98d4b4', '#dcf6dc');
const BONEY = ramp7('#241a40', '#443660', '#726284', '#a4949e', '#d2c4b4', '#f2e8d0', '#fffcf0');
export const WEAPONS: Record<string, Weapon> = {
  plain: PLAIN,
  star: { roof: BRASS, body: IRON, kind: 'star' },
  flanges: { roof: VERDI, body: IRON, kind: 'flanges' },
  bones: { roof: BONEY, body: IRON, kind: 'ribs' },
};

/** THE FLAIL'S HEAD: `c` its middle, `u` up to its ring. The plain one: a round ball of dull steel, 12 across, and six stout spikes, three leaning up and three
 * down, so that from every side four or five of them stand out. (The three others are of the look before: they wait for her yes.) */
export function flail(b: Solid7, c: V3, u: V3, turn: number, w: Weapon, coal: number, iron: number, trim: number): void {
  const ref = sq(Math.abs(u[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], u), y0 = cross(u, ref), t = turn * D;
  const x = at3([0, 0, 0], ref, Math.cos(t), y0, Math.sin(t)), y = cross(u, x);
  const rd = (h: number, r: number, n = 8): V3[] => ring(at3(c, u, h), mul(x, r), mul(y, r), n, undefined, 180 / n);
  const round = (a: number): V3 => at3([0, 0, 0], x, Math.cos(a * D), y, Math.sin(a * D));
  if (w.kind === 'ball') {
    b.loft('ball', coal >= 0 ? coal : iron, [rd(-6.1, 1.8), rd(-4.6, 4.3), rd(-1.7, 6.0), rd(1.7, 6.0), rd(4.6, 4.3), rd(6.1, 1.8)], { cap: [true, true] });
    for (let k = 0; k < 6; k++) {
      const o = norm(at3([0, 0, 0], round(k * 60 + 12), 1, u, k % 2 ? 0.55 : -0.55)), e = sq(u, o), f = cross(o, e), q = (d: number, r: number): V3[] => ring(at3(c, o, d), mul(e, r), mul(f, r), 5);
      b.loft(`spike${k}`, coal >= 0 ? coal : trim, [q(4.6, 2.5), q(7.2, 1.7), q(10.6, 0.25)], { cap: [false, true], dk: () => (coal >= 0 ? 0.1 : 0.05) });
    }
    b.block('ring', iron, at3(c, u, 7.0), mul(x, 1.5), mul(y, 0.8), mul(u, 1.4), 0.08);
    return;
  }
  // THE THREE OTHERS: the same size, the same chain, the same glow of the whole head as she strikes; each its own shape and its own metal
  const M = coal >= 0 ? coal : iron, T = coal >= 0 ? coal : trim, hotter = coal >= 0 ? 0.1 : 0.04;
  if (w.kind === 'star') {
    // a many-sided head with ten short, blunt brass points standing out all round it: a morning star
    b.loft('ball', M, [rd(-6.0, 2.4, 6), rd(-3.6, 5.4, 6), rd(3.6, 5.4, 6), rd(6.0, 2.4, 6)], { cap: [true, true] });
    for (let k = 0; k < 10; k++) {
      const o = k < 6 ? round(k * 60) : norm(at3([0, 0, 0], round((k - 6) * 180 + (k < 8 ? 30 : 120)), 1, u, k < 8 ? 1.3 : -1.3)), e = sq(Math.abs(dot(o, u)) > 0.9 ? x : u, o), f = cross(o, e), q = (d: number, r: number): V3[] => ring(at3(c, o, d), mul(e, r), mul(f, r), 4);
      b.loft(`spike${k}`, T, [q(4.2, 2.2), q(8.8, 0.4)], { cap: [false, true], dk: () => hotter });
    }
  } else if (w.kind === 'flanges') {
    // a round steel core, and five thick wedges of green copper standing out of it, each to one blunt point: a mace's flanges
    b.loft('ball', M, [rd(-6.0, 1.8), rd(-4.2, 4.6), rd(4.2, 4.6), rd(6.0, 1.8)], { cap: [true, true] });
    for (let k = 0; k < 5; k++) {
      const o = round(k * 72 + 10), e = cross(u, o), p = (h: number, r: number, g: number): V3 => at3(at3(c, u, h, o, r), e, g), tip = [p(2.4, 9.4, 0), p(-2.4, 9.4, 0)];
      for (const g of [1, -1]) { b.quad(`spike${k}`, T, p(5.6, 3.8, g * 1.1), tip[0], tip[1], p(-5.6, 3.8, g * 1.1), hotter + (g > 0 ? 0.06 : -0.1)); }
      b.tri(`spike${k}`, T, p(5.6, 3.8, 1.1), p(5.6, 3.8, -1.1), tip[0], hotter + 0.14); b.tri(`spike${k}`, T, p(-5.6, 3.8, 1.1), p(-5.6, 3.8, -1.1), tip[1], hotter - 0.12);
    }
  } else {
    // a ball of iron with five great blunt teeth of bone let into it round its middle, and one below
    b.loft('ball', M, [rd(-5.8, 2.0), rd(-4.0, 4.8), rd(-1.2, 6.2), rd(1.2, 6.2), rd(4.0, 4.8), rd(5.8, 2.0)], { cap: [true, true] });
    for (let k = 0; k < 6; k++) {
      const o = k < 5 ? norm(at3([0, 0, 0], round(k * 72 + 8), 1, u, k % 2 ? 0.25 : -0.3)) : mul(u, -1), e = sq(k < 5 ? u : x, o), f = cross(o, e), q = (d: number, r: number, up = 0): V3[] => ring(at3(at3(c, o, d), e, up), mul(e, r), mul(f, r), 5);
      b.loft(`spike${k}`, T, [q(4.8, 2.9), q(7.4, 2.5, 0.3), q(10.0, 0.9, 1.4)], { cap: [false, true], dk: () => hotter });
    }
  }
  b.block('ring', iron, at3(c, u, 7.0), mul(x, 1.5), mul(y, 0.8), mul(u, 1.4), 0.08);
}

export interface Options { heat?: number; element?: Element; weapon?: Weapon; rim?: string | null; noIron?: boolean; noPane?: boolean; /** Told of her picture before the pane is laid on it. */ bare?: (px: Px) => void; /** How many blows the ward holds. */ hits?: number; /** On a canvas no bigger than she is in this pose (the bake: a third of the time). */ fit?: boolean }
export interface Painted7 { px: Px; ax: number; ay: number; st: Stage; drawn: Drawn7; iron: readonly [number, number] }

/** She, painted. `lit`: a pose she has hardly left, from which her light is taken (she stands still in it). */
export function paintCleric(p: Pose, side: Side, o: Options = {}, lit?: Pose | null): Painted7 {
  let C = CANVAS;
  if (o.fit) {
    const t = turnedStage(stage('front', 0, 0, CANVAS), WU_SPIN[side].spin), s = p.s, q = [...[s.head, s.elbowL, s.elbowR, s.handL, s.handR, s.kneeL, s.kneeR, s.toeL, s.toeR, s.heelL, s.heelR, s.pelvis].map((v) => [t.at(v), 24] as const), ...(p.pane.s > 0.1 ? [[-1, 1.03], [1, 1.03], [-1, 0], [1, 0]].map(([u, v]) => [t.at(paneAt(p).at(u, v)), 4] as const) : []), [t.at(p.tip), 6] as const, ...p.chain.map((v) => [t.at(v), 6] as const), [t.at(p.iron), 18] as const];
    // (in steps of 32, so that few sizes are ever made)
    const up = (v: number): number => Math.ceil(v / 32) * 32, l = up(Math.max(...q.map(([v, r]) => r - v[0]))), a = up(Math.max(...q.map(([v, r]) => r - v[1]))), w = l + up(Math.max(...q.map(([v, r]) => v[0] + r))), h = a + up(Math.max(...q.map(([v, r]) => v[1] + r)));
    C = { w, h, ax: l, ay: a };
  }
  const raw = stage('front', C.ax, C.ay, C), st = turnedStage(raw, WU_SPIN[side].spin);
  const b = build(p, st, o), still = lit ? build(lit, st, o) : null;
  const drawn = paint7(b, st, [], C.w, C.h, o.rim === undefined ? WU_RIM : o.rim, still);
  o.bare?.(drawn.px);
  if (!o.noPane) pane(drawn, st, p, o.hits ?? 0, C.w, C.h);
  const [ix, iy] = st.at(p.iron);
  return { px: drawn.px, ax: C.ax, ay: C.ay, st, drawn, iron: [ix, iy] };
}
export { steady };

/**
 * THE HABIT ON THE WAY: one heavy sheet from the belt, open in front. Rows from the belt to the hem, each from her left front edge round behind her to the right
 * one. Where a leg goes forward its edge is pushed aside and lies on the outside of the thigh, and falls to again half a beat after the leg is gone; behind, the
 * wool hangs over the leg that pushes off, and streams a little.
 */
export function robe(p: Pose, waist: { c: V3; u: V3; v: V3 }): V3[][] {
  const B = CLERIC, R = p.robe as NonNullable<Pose['robe']>, s = p.s, [hf, , hu] = s.hips, hip = mid(s.hipL, s.hipR), lK = B.legR[1];
  const X = norm([hf[0], hf[1] * 0.5, 0]), Y: V3 = [-X[1], X[0], 0], FAR = B.thigh + B.shank * 0.72, HALF = 7, ph = R.at * Math.PI * 2;
  // (a leg at a height: how far before her, how far to her left; from her own hips then, so that what lags is the cloth and not she)
  const leg = (q: Skeleton, S: 'L' | 'R', a: number): [number, number] => {
    const m = mid(q.hipL, q.hipR), P = [q[`hip${S}`], q[`knee${S}`], q[`ankle${S}`]].map((v) => sub(v, m));
    for (let i = 1; i < 3; i++) if (-P[i][2] >= a || i === 2) { const u = clamp((a + P[i - 1][2]) / Math.min(-1e-6, P[i - 1][2] - P[i][2]) * -1); const v = lerp3(P[i - 1], P[i], u); return [dot(v, X), dot(v, Y)]; }
    return [0, 0];
  };
  const soft = (v: number): number => { const u = clamp(v); return u * u * (3 - 2 * u); };
  const caps: [V3, V3, number][] = (['L', 'R'] as const).flatMap((S) => [[s[`hip${S}`], s[`knee${S}`], lK + 3.6], [s[`knee${S}`], s[`ankle${S}`], lK + 3.6], [s[`heel${S}`], s[`ankle${S}`], 5]] as [V3, V3, number][]);
  const row = (k: number): V3[] => {
    const a = FAR * k, late = [0, 1, 2, 3, 4].map((n) => ({ L: leg(R.was[n], 'L', a), R: leg(R.was[n], 'R', a) }));
    const opened = (S: 'L' | 'R'): number => Math.max(...late.map((q, n) => soft((q[S][0] - 6.5) / 6) * (1 - 0.3 * n)));
    const oL = opened('L'), oR = opened('R'), edge = (o: number): number => 7 + 3 * k + 56 * o * soft((k - 0.2) / 0.5);
    const rx = B.pelvisDeep + 1.8 + 3.4 * k, ry = B.pelvisHalf + 1.6 + 3.0 * k, trail = (4.2 + 1.3 * Math.cos(2 * ph - 2.6)) * k ** 1.5;
    return Array.from({ length: 2 * HALF + 1 }, (_, j) => {
      const left = j <= HALF, u = left ? j / HALF : (2 * HALF - j) / HALF, e = edge(left ? oL : oR), g = (left ? 1 : -1) * (e + (180 - e) * u) * D, ox = Math.cos(g), oy = Math.sin(g);
      // (two broad folds to each side)
      const fold = 1 + (0.03 + 0.09 * k) * Math.cos(u * Math.PI * 4 + (left ? 0 : 0.6) + 0.5 * Math.sin(ph + (left ? 0 : Math.PI)));
      let far = Math.hypot(rx * ox, ry * oy) * fold;
      if (ox < 0.35) late.slice(0, 3).forEach((q, n) => { for (const S of ['L', 'R'] as const) far = Math.max(far, (q[S][0] * ox + q[S][1] * oy + lK + 2.2) * fold - n * 1.1); });
      // (before her each half hangs over its own knee, and from the knee straight down, until that leg is far enough out to come through)
      else { const o = left ? oL : oR; let over = far; for (const up of [0, 3, 6, 9, 12]) if (a > up) { const q = leg(s, left ? 'L' : 'R', a - up); over = Math.max(over, q[0] * ox + q[1] * oy + lK + 2.8); } far += (over - far) * (1 - o); }
      let q = add(add(hip, [0, 0, -a]), add(mul(X, ox * far - trail * (0.4 + 0.6 * u)), mul(Y, oy * far)));
      // (never through a leg: pushed out of it, to its own side)
      for (let t = 0; t < 4; t++) for (const [A, Z, r] of caps) {
        const d = sub(Z, A), w = clamp(dot(sub(q, A), d) / dot(d, d)), c = lerp3(A, Z, w), off = sub(q, c), l = len(off);
        if (l < r) { const w0 = left ? 1 : -1, y = dot(off, Y); q = add(c, mul(norm(add(off, mul(Y, (Math.max(0, y * w0) * w0 - y + w0 * 2.4) * (left ? oL : oR)))), r)); }
      }
      return floor(q, 0.8);
    });
  };
  const top = Array.from({ length: 2 * HALF + 1 }, (_, j) => { const left = j <= HALF, u = left ? j / HALF : (2 * HALF - j) / HALF, g = (left ? 1 : -1) * (3 + 177 * u) * D; return add(add(waist.c, mul(hu, 0.6)), add(mul(waist.u, Math.cos(g)), mul(waist.v, Math.sin(g)))); });
  const rows = [top, ...[0.18, 0.36, 0.54, 0.7, 0.85, 1].map(row)], CUT = [0, 0.2, 0.42, 0.64, 0.83, 1], out = CUT.map(() => [] as V3[]);
  // (the wool is only so long: where a stride stretches it, its hem comes up)
  for (let j = 0; j <= 2 * HALF; j++) {
    const col = rows.map((l) => l[j]), cum = [0];
    for (let i = 1; i < col.length; i++) cum.push(cum[i - 1] + len(sub(col[i], col[i - 1])));
    const most = Math.min(cum[6], FAR + 1.5) * (j === 0 || j === 2 * HALF ? 0.92 : 1);
    CUT.forEach((f, n) => { const w = f * most; let i = 1; while (i < 6 && cum[i] < w) i++; out[n].push(lerp3(col[i - 1], col[i], clamp((w - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1])))); });
  }
  return out;
}

/**
 * HER HEAD IS ONE OF EIGHT: her face is a handful of dots, and the least turn or half a dot's shift made another face of them. So as long as she is upright her
 * head is the head she stands with, seen from one of the eight sides, dot for dot, lying the same way on the dots, whatever the rest of her does (`STAND`: her
 * face and her head's place in the first picture of the stand, cleric_moves.ts). Thrown back or bowed low it goes by steps of 20 degrees; upside down, as it is.
 */
const STAND = { yaw: -2, tilt: 2, at: [1.591663159037679, 0.11981849313593634, 52.03201712434459] as V3 };
function heldHead(s: Skeleton, st: Stage): { HC: V3; ff: V3; fl: V3; fu: V3 } {
  const [f0, l0, u0] = s.face;
  if (u0[2] < 0.3) return { HC: s.head, ff: f0, fl: l0, fu: u0 };
  const yaw = (Math.hypot(f0[0], f0[1]) > 0.2 ? Math.atan2(f0[1], f0[0]) : Math.atan2(-l0[0], l0[1])) / D - STAND.yaw, turned = ((yaw + 540) % 360) - 180, tilt = Math.asin(clamp(f0[2], -1, 1)) / D - STAND.tilt;
  const az = (STAND.yaw + (Math.abs(turned) < 40 ? 0 : Math.round(turned / 45) * 45)) * D, el = (STAND.tilt + (Math.abs(tilt) < 17 ? 0 : Math.round(tilt / 20) * 20)) * D;
  const ff: V3 = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)], fl: V3 = [-Math.sin(az), Math.cos(az), 0], fu = norm(cross(ff, fl));
  const part = (v: number): number => v - Math.floor(v), [x, y] = st.at(s.head), [xs, ys] = st.at(STAND.at), [x0, y0] = st.at([0, 0, 0]);
  const right = norm([st.at([1, 0, 0])[0] - x0, st.at([0, 1, 0])[0] - x0, 0]), wide = st.at(right)[0] - x0, high = st.at([0, 0, 1])[1] - y0;
  const dx = Math.round(x - part(xs)) + part(xs) - x, dy = Math.round(y - part(ys)) + part(ys) - y;
  return { HC: add(add(s.head, mul(right, dx / wide)), [0, 0, dy / high]), ff, fl, fu };
}
function build(p: Pose, st: Stage, o: Options): Solid7 {
  const B = CLERIC, s = p.s, eye = st.eye;
  const b = new Solid7();
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips;
  const heat = o.heat ?? p.heat, w = o.weapon ?? PLAIN;
  const cloth: Partial<Stuff> = { steps: [1, 1, 2, 3, 4, 5, 5], whole: 6, seam: 0.8 };
  const habit = b.stuff({ ramp: HABIT, gain: 1.3, lift: -0.05, ...cloth, steps: [1, 1, 2, 3, 3, 4, 4], takes: 0.8 });
  const linen = b.stuff({ ramp: LINEN, gain: 1.2, lift: 0.03, ...cloth, seam: 0.6, takes: 0.75 });
  const band = b.stuff({ ramp: LINEN, gain: 1.0, lift: 0.1, steps: [2, 2, 3, 4, 5, 5, 6], whole: 3, takes: 0.4 });
  const gown = b.stuff({ ramp: HABIT, gain: 1.2, lift: -0.17, ...cloth, steps: [1, 1, 2, 2, 3, 3, 4], takes: 0.8 });
  const lining = b.stuff({ ramp: HABIT, gain: 0.7, lift: -0.3, steps: [0, 0, 1, 1, 1, 2, 2], takes: 0.5 });
  const hose = b.stuff({ ramp: HABIT, gain: 1.0, lift: -0.12, ...cloth, steps: [1, 1, 1, 2, 2, 3, 3], takes: 0.5 });
  const greave = b.stuff({ ramp: STEEL, gain: 1.1, lift: 0.08, steps: [2, 2, 3, 3, 4, 4, 4], seam: 0.5, whole: 3, spark: 10, takes: 0.4 });
  const collar = b.stuff({ ramp: LINEN, gain: 1.1, lift: 0.04, steps: [2, 2, 3, 3, 4, 5, 6], whole: 4, seam: 0.7, takes: 0.4 });
  const shade = b.stuff({ ramp: LINEN, gain: 0.5, lift: -0.25, steps: [1, 1, 1, 1, 1, 2, 2], takes: 0.2 });
  const veil = b.stuff({ ramp: VEIL, gain: 1.35, lift: -0.08, ...cloth, steps: [1, 1, 2, 2, 3, 4, 4], takes: 0.7 });
  const skin = b.stuff({ ramp: SKIN, gain: 1.05, lift: 0.2, steps: [2, 2, 2, 3, 4, 5, 5], least: 2, whole: 3, takes: 0.45 });
  const throat = b.stuff({ ramp: SKIN, gain: 0.6, lift: -0.2, steps: [1, 1, 1, 1, 2, 2, 2], takes: 0.2 });
  const face = b.stuff({ ramp: SKIN, gain: 0.9, lift: 0.3, steps: [3, 3, 3, 3, 4, 5, 5], least: 3, whole: 3, takes: 0.2 });
  const iron = b.stuff({ ramp: w.body, gain: 1.6, lift: -0.02, steps: [1, 1, 2, 3, 3, 4, 5], seam: 0.4, whole: 3, takes: 0.9 });
  const roof = b.stuff({ ramp: w.roof, gain: 1.4, lift: -0.06, steps: [1, 1, 2, 3, 4, 4, 5], seam: 0.4, whole: 4, spark: 14, takes: 0.5 });
  const link = b.stuff({ ramp: BLACK, gain: 1.4, lift: 0.18, steps: [1, 2, 3, 4, 4, 5, 5], bold: 1.8, takes: 0.4 });
  const steel = b.stuff({ ramp: STEEL, gain: 1.35, lift: -0.08, steps: [1, 1, 2, 3, 4, 4, 5], seam: 0.5, whole: 4, spark: 10, takes: 0.6 });
  const dull = b.stuff({ ramp: STEEL, gain: 1.5, lift: 0.02, steps: [1, 2, 2, 3, 4, 5, 6], seam: 0.6, whole: 3, spark: 8, takes: 0 });
  const bracer = b.stuff({ ramp: IRON, gain: 1.4, lift: 0.0, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.4, whole: 3, takes: 0.6 });
  const leather = b.stuff({ ramp: LEATHER, gain: 1.25, lift: 0.02, steps: [1, 1, 2, 3, 4, 5, 5], whole: 5, seam: 0.5, takes: 0.6 });
  const ink = b.stuff({ ramp: INK7, takes: 0 });
  const brow = b.stuff({ ramp: LEATHER, takes: 0 });
  const features = b.stuff({ ramp: SKIN, takes: 0 });
  const white = b.stuff({ ramp: LINEN, takes: 0 });
  const mouth = b.stuff({ ramp: MOUTH, takes: 0 });
  // (the ball when she strikes: all of it light, its planes still planes; between blows it is steel)
  const hot = heat >= 2.05;
  const coal = b.stuff({ ramp: COALS.light, gain: 1.2, lift: -0.04 + 0.1 * (heat - 2), steps: [2, 2, 3, 4, 5, 5, 6], takes: 0, glows: true, bold: 1.2, whole: 3 });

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
  const FAR = B.thigh + B.shank * 0.84, lagLen = len(p.lag), lagC = lagLen > 9 ? mul(p.lag, 9 / lagLen) : p.lag;
  const ringAt = (k: number): V3[] => {
    const a = FAR * k;
    const near = legs.map((q) => sub(q, hipMid)).filter((v) => dot(v, A) < a + 4 && dot(v, A) > a - 9);
    let cx = 0, cy = 0;
    if (near.length) { cx = near.reduce((t, v) => t + dot(v, X), 0) / near.length; cy = near.reduce((t, v) => t + dot(v, Y), 0) / near.length; }
    const r0x = B.pelvisDeep + 1.8 + 4.2 * k, r0y = B.pelvisHalf + 1.6 + 4.0 * k;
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
    const most = Math.min(cum[6], FAR + 1.5);
    // (open in front: from the knee down it parts, and the step goes out through it)
const open = clamp((len(sub(s.ankleL, s.ankleR)) - 11) / 16), wide = clamp((len(sub(s.ankleL, s.ankleR)) - 30) / 12), part = j === 0 ? 0.9 - 0.18 * open - 0.12 * wide : j === 1 || j === 11 ? 1 - 0.14 * wide : j > 4 && j < 8 ? 1 - 0.16 * wide : 1;
    [0, 0.24, 0.6, 1].forEach((f, n) => { const w0 = f * part * most; let i = 1; while (i < 6 && cum[i] < w0) i++; cutAt[n].push(lerp3(col[i - 1], col[i], clamp((w0 - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1])))); });
  }
  const skirt = cutAt;
  if (p.robe) b.loft('skirt', gown, robe(p, waist), { open: true, back: lining });
  else b.loft('skirt', gown, skirt, { back: veil, dk: (_, j) => (FOLD[j] > FOLD[(j + 1) % 12] ? -0.045 : 0.035) });

  // (what of her legs is under the wool is not laid at all: nothing of them can come through it)
  const hem = skirt[3].map((q) => { const v = sub(q, hipMid); return { g: Math.atan2(dot(v, Y), dot(v, X)), r: Math.hypot(dot(v, X), dot(v, Y)), a: dot(v, A) }; });
  const under = (q: V3): boolean => {
    const v = sub(q, hipMid), g = Math.atan2(dot(v, Y), dot(v, X));
    // (the hem's own height there: between two of its folds, between them)
    const e = hem.map((h) => Math.abs(Math.atan2(Math.sin(h.g - g), Math.cos(h.g - g)))), i = e.indexOf(Math.min(...e)), l = (i + 11) % 12, r = (i + 1) % 12, n = e[l] < e[r] ? l : r, w = e[i] / Math.max(1e-6, e[i] + e[n]);
    return dot(v, A) < hem[i].a + (hem[n].a - hem[i].a) * w - 1.0;
  };
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L';
    const knee = left ? s.kneeL : s.kneeR, ankle = left ? s.ankleL : s.ankleR, heel = left ? s.heelL : s.heelR, toe = left ? s.toeL : s.toeR;
    const foot = norm(sub(toe, heel)), sd = norm(sub(ankle, knee));
    const sf = sq(foot, sd), ss = norm(cross(sd, sf));
    let t0 = p.robe ? 0.04 : 0.94;
    while (!p.robe && t0 > 0.04 && !under(lerp3(knee, ankle, t0))) t0 -= 0.06;
    const wide = (t: number): number => (t < 0.32 ? lK + 0.8 : lK + 0.8 + (lA + 1.1 - lK - 0.8) * Math.min(1, (t - 0.32) / 0.48));
    const shaft = (t: number, r: number): V3[] => ring(lerp3(knee, ankle, t), mul(sf, r), mul(ss, r * 0.94), 6);
    b.loft(`boot${S}`, leather, [shaft(t0, wide(t0)), shaft((t0 + 1.02) / 2, wide((t0 + 1.02) / 2)), shaft(1.02, lA + 1.3)], { cap: [true, true] });
    if (p.robe) {
      // (on the way the whole leg is there: dark wool to the knee, and over the boot a steel greave with its knee piece)
      const hip = left ? s.hipL : s.hipR, th = norm(sub(knee, hip)), tf = sq(sf, th), ts = norm(cross(th, tf)), lH = B.legR[0], thigh = (t: number, r: number): V3[] => ring(lerp3(hip, knee, t), mul(tf, r), mul(ts, r * 0.94), 6);
      b.loft(`thigh${S}`, hose, [thigh(0.05, lH * 0.92), thigh(0.5, (lH + lK) / 2 + 0.3), thigh(1.02, lK + 0.5)], { cap: [true, true] });
      b.loft(`greave${S}`, greave, [shaft(0.1, lK + 1.4), shaft(0.34, lK + 1.7), shaft(0.68, lA + 2.0), shaft(0.72, lA + 1.1)], { cap: [true, true], dk: (i) => (i === 0 ? 0.04 : 0) });
      b.loft(`knee${S}`, greave, [shaft(-0.16, lK + 0.4), shaft(-0.07, lK + 1.9), shaft(0.08, lK + 1.9), shaft(0.14, lK + 0.8)], { cap: [true, true], dk: () => 0.08 });
    }
    const fu0 = norm(sub([0, 0, 1], mul(foot, foot[2])), [0, 0, 1]), fs = norm(cross(fu0, foot)), L = len(sub(toe, heel));
    const sole = add(heel, mul(fu0, -Math.min(1, Math.max(0, heel[2]))));
    const row = (x: number, r: number, hi: number): V3[] => [[-1, 0], [-0.85, 0.7], [0, 1], [0.85, 0.7], [1, 0]].map(([l, z]) => floor(at3(at3(sole, foot, x), fs, l * r, fu0, z * hi), 0.02));
    b.loft(`foot${S}`, leather, [row(-1.7, 2.2, 3.4), row(L * 0.3, 2.9, 5.0), row(L * 0.78, 3.5, 3.9), row(L + 1.5, 2.6, 2.9), row(L + 2.3, 1.2, 1.4)], { cap: [true, true] });
  }

  // --- THE BREASTPLATE: plain steel round her front, one ridge down it, a bright lip at its foot; and a plain backplate under the veil ----------------
  {
    const T = trunk.map((r) => ({ r, c: mul(r.reduce((a, q) => add(a, q), [0, 0, 0] as V3), 1 / r.length) }));
    const on = (i: number, k: number, j: number, out: number): V3 => { const n = (j + 12) % 12, a = lerp3(T[i].r[n], T[i + 1].r[n], k), c0 = lerp3(T[i].c, T[i + 1].c, k); return add(a, mul(norm(sub(a, c0)), out)); };
    const sheet = (from: number, to: number, i: number, k: number, out: number, mid0 = 0.9): V3[] => Array.from({ length: to - from + 1 }, (_, n) => on(i, k, from + n, out + (from + n === 0 ? mid0 : 0)));
    b.loft('plate', steel, [sheet(-3, 3, 1, 0.75, 0.7), sheet(-3, 3, 2, 0.3, 1.1), sheet(-3, 3, 3, 0.1, 1.3), sheet(-3, 3, 4, 0.05, 1.0)], { open: true, dk: (_, j) => [-0.12, -0.1, 0.02, -0.02, -0.16, -0.16][j] });
    b.loft('lip', steel, [sheet(-3, 3, 3, 0.86, 1.5), sheet(-3, 3, 4, 0.5, 1.9), sheet(-3, 3, 4, 0.62, 0.8)], { open: true, dk: () => 0.34 });
    b.loft('backplate', steel, [sheet(3, 9, 1, 0.8, 0.6, 0), sheet(3, 9, 2, 0.5, 0.9, 0), sheet(3, 9, 4, 0.1, 0.9, 0)], { open: true, dk: () => -0.14 });
  }
  // --- THE BELT: a hand broad, with an iron plate
  b.loft('belt', leather, [[2.0, 0.9], [1.8, 2.1], [-2.0, 2.2], [-2.2, 1.0]].map(([y, q]) => ring(add(waist.c, mul(hu, y)), mul(wx, wu + q), mul(wy, wv + q), 10, undefined, 18)));
  b.block('buckle', steel, at3(waist.c, wx, wu + 2.2, hu, -0.1), mul(wy, 1.9), mul(hu, 1.6), mul(wx, 0.6), 0.1);

  // --- THE ARMS: sleeves rolled above the elbow, thick bare forearms; the chain wound round the right one ------------------------------------------
  const [aS, aE, aW] = B.armR;
  const first = norm(sub(p.tip, s.handR), [0, 0, 1]);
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
    // (an iron bracer, open at the palm: from the middle of the forearm to the wrist)
    b.loft(`bracer${S}`, bracer, [fore(0.42, aE + 0.6), fore(0.46, aE + 1.6), fore(0.88, aW + 1.5), fore(0.92, aW + 0.5)], { cap: [true, true], dk: (i) => (i === 0 ? 0.1 : 0) });
    // STEEL ON THE SHOULDER: a broad cap and one lame under it
    {
      const o0 = norm(add(mul(outS, 0.8), mul(cu, 0.75))), dn = norm(add(mul(ud, 0.75), mul(outS, 0.35))), pf = sq(cf, dn), ps = norm(cross(dn, pf));
      const lame = (d: number, r: number, k = 1): V3[] => ring(add(add(sh, mul(o0, 0.3)), mul(dn, d)), mul(pf, r), mul(ps, r * k), 6, undefined, 30);
      b.loft(`lame${S}`, steel, [lame(1.2, aS + 0.9), lame(4.4, aS + 1.7), lame(4.8, aS + 0.6)], { cap: [false, true], dk: () => -0.14 });
      b.loft(`cap${S}`, steel, [lame(-2.6, 1.6), lame(-1.2, aS + 0.9), lame(2.0, aS + 2.2), lame(2.4, aS + 1.0)], { cap: [true, true], dk: (i) => (i === 1 ? -0.04 : 0.06) });
    }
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
  const R: V3 = [B.headR[0] * 1.04, B.headR[1] * 1.16, B.headR[2] * 1.12], { HC, ff, fl, fu } = heldHead(s, st);
  // (her face a little toward whoever looks, as every hero's)
  const side0 = dot(eye, fl), fwd0 = dot(eye, ff), seenAt = Math.atan2(side0, fwd0) / D, look = Math.abs(seenAt) < 100 ? clamp(seenAt, -95, 95) * 0.27 * D : 0;
  const F = norm(add(mul(ff, Math.cos(look)), mul(fl, Math.sin(look)))), Lf = norm(cross(fu, F));
  const h3 = (f: number, l: number, u: number): V3 => sum(HC, mul(F, f * R[0]), mul(Lf, l * R[1]), mul(fu, u * R[2]));
  b.loft('neck', throat, along([{ p: add(s.neck, mul(cu, -0.6)), x: 2.7, y: 2.8 }, { p: h3(-0.05, 0, -0.55), x: 2.5, y: 2.6 }], cf, 8, 22.5), { dk: () => -0.34 });
  {
    const H: readonly [number, readonly (readonly [number, number])[]][] = [
      [0.55, [[0.92, 0], [0.88, 0.34], [0.7, 0.68], [0.2, 0.9], [-0.5, 0.7], [-0.9, 0]]],
      [0.2, [[1.0, 0], [0.97, 0.36], [0.8, 0.7], [0.2, 0.9], [-0.5, 0.7], [-0.9, 0]]],
      [0.04, [[0.9, 0], [0.84, 0.36], [0.76, 0.68], [0.2, 0.9], [-0.5, 0.7], [-0.9, 0]]],
      [-0.2, [[0.96, 0], [0.94, 0.38], [0.76, 0.7], [0.2, 0.84], [-0.5, 0.66], [-0.9, 0]]],
      [-0.72, [[0.93, 0], [0.84, 0.36], [0.6, 0.6], [0.05, 0.7], [-0.4, 0.5], [-0.7, 0]]],
      [-1.3, [[0.9, 0], [0.78, 0.26], [0.5, 0.42], [0.0, 0.46], [-0.3, 0.3], [-0.5, 0]]],
    ];
    const rows = H.map(([u, r]) => [...r.map(([f, l]) => h3(f, l, u)), ...r.slice(1, 5).reverse().map(([f, l]) => h3(f, -l, u))]);
    b.loft('face', face, rows, { cap: [true, true] });
    const br = h3(0.9, 0, 0.14), tip = h3(1.24, 0, -0.3), wl = h3(0.9, 0.26, -0.34), wr = h3(0.9, -0.26, -0.34), un = h3(0.95, 0, -0.42);
    b.tri('face', face, br, wl, tip, 0.05); b.tri('face', face, br, tip, wr, 0); b.tri('face', face, tip, wl, un, -0.12); b.tri('face', face, tip, un, wr, -0.12);
    // HER FACE, dot by dot: two dark brows drawn down to the middle, two eyes of one dark and one light dot, the nose lit down one side, one dark line of a mouth
    for (const k of [1, -1]) {
      const e = h3(0.9, k * 0.42, 0.1);
      if (dot(sub(e, HC), eye) < 0.7) continue;
      const out = dot(mul(Lf, k), norm(cross([0, 0, 1], [eye[0], eye[1], 0]))) > 0 ? 1 : -1;
      b.dot(e, ink, 0, 'face', 0, 0, 2.4); b.dot(e, white, 5, 'face', out, 0, 2.4);
      b.dot(e, brow, 1, 'face', 0, -1, 2.4); b.dot(e, brow, 1, 'face', out, -1, 2.4); b.dot(e, features, 2, 'face', out, 1, 2.4);
    }
    { const m = h3(0.92, 0, -0.74); b.dot(m, mouth, 0, 'face', 0, 0, 2.4); b.dot(m, mouth, 0, 'face', 1, 0, 2.4); b.dot(m, mouth, 1, 'face', -1, 0, 2.4); b.dot(m, features, 2, 'face', 0, 1, 2.4); }
    // THE WHITE round her face: a band across the brow, down past the cheeks and under the chin
    const wrap = (u: number, r: number, cut: number): V3[] => Array.from({ length: 11 }, (_, j) => { const a = (cut + (j * (360 - 2 * cut)) / 10) * D; return h3(Math.cos(a) * r, Math.sin(a) * r * 1.04, u); });
    b.loft('band', band, [wrap(0.42, 1.0, 0), wrap(0.46, 1.14, 0), wrap(0.94, 1.02, 0)], { dk: () => 0.08 });
    // (down beside both cheeks, behind the jaw, and into the collar: her chin stands free before it)
    for (const k of [1, -1]) {
      const side = (u: number, f0: number, f1: number, r: number): V3[] => [h3(f0, k * r * 0.94, u), h3((f0 + f1) / 2, k * r * 1.1, u), h3(f1, k * r, u)];
      b.loft('band', band, [side(0.7, 0.62, -0.6, 1.08), side(-0.2, 0.56, -0.6, 1.12), side(-0.75, 0.42, -0.7, 1.12), side(-1.35, 0.3, -0.8, 1.18)], { open: true, dk: () => 0.04 });
    }
    // THE COLLAR: broad, white, lying on her chest and over the shoulders, deeper before; dark at the throat where her chin throws its shadow
    const lie = (i: number, k: number, out: number, dip: number): V3[] => Array.from({ length: 12 }, (_, j) => {
      const deep = k + dip * Math.max(0, Math.cos(j * 30 * D)) ** 2, n = Math.min(trunk.length - 2, i + Math.floor(deep)), u = n === i ? deep : deep - 1, q = lerp3(trunk[n][j], trunk[n + 1][j], u), c0 = lerp3(up(ribs, 0.8), up(ribs, 0), clamp((n - 1 + u) / 2));
      return add(q, mul(norm(sub(q, c0)), out));
    });
    b.loft('throat', shade, [ring(add(s.neck, mul(cu, 1.9)), mul(cf, 3.0), mul(cl, 3.3), 12), ring(add(s.neck, mul(cu, -0.1)), mul(cf, 5.0), mul(cl, 5.2), 12)]);
    b.loft('collar', collar, [ring(add(s.neck, mul(cu, 0.1)), mul(cf, 4.9), mul(cl, 5.2), 12), lie(1, 0.05, 1.3, 0.1), lie(1, 0.85, 2.0, 0.55), lie(1, 0.9, 1.0, 0.55)], { dk: (i, j) => (j % 2 ? -0.04 : 0.04) - (i ? 0 : 0.02) });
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
    const top = h3(-0.16, 0, 1.15);
    const crown = [row(1.12, 0.74, 1, 0, 0, 0), row(0.88, 1.13, 1.05, 0, 0, 0)];
    b.loft('veil', veil, crown);
    for (let j = 0; j < n - 1; j++) b.tri('veil', veil, top, crown[0][j], crown[0][j + 1]);
    b.loft('veil', veil, [row(0.9, 1.13, 1.05, 24, 0, 0), row(0.6, 1.26, 1.06, 58, 0, 0), row(-0.3, 1.42, 1.26, 84, 0, 0.1), row(-1.0, 1.5, 1.7, 90, 1.0, 0.45), row(-1.0, 1.7, 2.1, 92, 5.6, 0.85), row(-1.0, 1.75, 2.1, 100, 11.6, 1)], { open: true, dk: (_, j) => (j % 2 ? -0.05 : 0.04) });
  }

  // --- THE CHAIN AND THE FLAIL ---------------------------------------------------------------------------------------------------------------
  if (!o.noIron) {
    // (the haft: dark wood shod with iron, from a hand under her fist to its end)
    const hd = first, he = sq(eye, hd), hs = norm(cross(hd, he)), hr = (d: number, r: number): V3[] => ring(add(s.handR, mul(hd, d)), mul(he, r), mul(hs, r), 6), HL = len(sub(p.tip, s.handR));
    b.loft('haft', leather, [hr(-5.5, 1.4), hr(HL - 2, 1.4)], { cap: [true, true], dk: () => 0.16 });
    b.loft('shoe', bracer, [hr(HL - 2.2, 1.9), hr(HL + 0.2, 1.9)], { cap: [true, true], dk: () => 0.06 });
    const c = p.chain, L = 4.0;
    const cum = [0];
    for (let i = 1; i < c.length; i++) cum.push(cum[i - 1] + len(sub(c[i], c[i - 1])));
    const total = cum[cum.length - 1], n = Math.max(1, Math.round(total / L));
    const atD = (d: number): V3 => { let i = 1; while (i < c.length - 1 && cum[i] < d) i++; return lerp3(c[i - 1], c[i], clamp((d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]))); };
    for (let k = 0; k < n; k++) {
      // (a link broadside, the next one on its edge, counted from the flail so that they do not crawl)
      const long = total / n, a = atD(Math.max(0, total - (k + 1) * long)), z = atD(total - k * long), d = norm(sub(z, a), [0, 0, -1]), m = mid(a, z), ac = norm(cross(d, eye), [0, 1, 0]), th = norm(cross(ac, d));
      if (k % 2) { b.block('linkA', link, m, mul(d, long * 0.6), mul(ac, 0.55), mul(th, 1.3), 0.2); continue; }
      for (const g of [1, -1]) b.block('linkB', link, at3(m, ac, g * 1.5), mul(d, long * 0.42), mul(ac, 0.6), mul(th, 0.6), g > 0 ? 0.02 : -0.1);
      for (const g of [1, -1]) b.block('linkB', link, at3(m, d, g * long * 0.4), mul(d, 0.5), mul(ac, 1.7), mul(th, 0.6), 0.04);
      b.block('hole', ink, at3(m, th, -0.5), mul(d, long * 0.24), mul(ac, 0.8), mul(th, 0.15));
    }
    flail(b, p.iron, p.up, p.turn, w, hot ? coal : -1, w.kind === 'ball' ? dull : iron, w.kind === 'ball' ? steel : roof);
    if (hot) b.glows.push({ a: p.iron, b: add(p.iron, mul(p.up, -2)), r: 7 + heat * 2.6, k: 0.75 + heat * 0.22 });
  }
  return b;
}


// ---------------------------------------------------------------------------------------------------------------------------------------------------
// THE SHIELD: a pane of pale light, broad above and coming to a blunt point below, a hand's breadth before her open palm. Four large flat facets that meet in
// one low ridge, a bright rim, no pattern. It is laid through her picture by its depth: what of her is behind it is seen dimly through it, what is before it
// hides it. The WARD is the same pane grown to twice her height, its point on the floor.
export const PANE7 = ramp7('#10485e', '#1c7c94', '#38acc0', '#6cd6de', '#a4f0ee', '#d6fffa', '#fdfffe');
const EDGE: readonly (readonly [number, number])[] = [[0, 1.03], [0.9, 0.97], [1, 0.78], [0.86, 0.4], [0.2, 0], [-0.2, 0], [-0.86, 0.4], [-1, 0.78], [-0.9, 0.97]];
/** Where a place of the pane is: `u` across it (-1 to 1, her left), `v` up it (0 its point, 1 its top). */
export function paneAt(p: Pose): { at: (u: number, v: number, x?: number) => V3; half: number; tall: number; n: V3; m: V3 } {
  const s = p.s, g = p.pane.grown, fd = norm(sub(s.handL, s.elbowL), [1, 0, 0]), [cf] = s.chest;
  // (its face the way she looks, and never lying: a shield stands)
void cf;
  const n = norm([1.6 + Math.max(0, fd[0]) * 0.4, clamp(fd[1] * 0.2, -0.2, 0.2), 0], [1, 0, 0]), lean = clamp(fd[2] * 0.35, -0.22, 0.3) * (1 - g);
  const l = norm(cross([0, 0, 1], n)), up = norm(add([0, 0, 1], mul(n, -lean)));
  const half = (11.5 + 15.5 * g) * p.pane.s, tall = (34 + 72 * g) * p.pane.s, hold = 0.6, c = add(add(s.handL, mul(n, 4.2 + 5 * Math.min(1, g * 3))), mul(l, 2 * Math.min(1, g * 3)));
  const low = Math.max(c[2] - tall * hold, 1.2), foot: V3 = add([c[0], c[1], low], mul(n, 0));
  const deep = 3.2 + 4 * g;
  return { half, tall, n, m: add(foot, mul(up, tall * 0.6)), at: (u, v, x = 0) => add(add(foot, mul(up, v * tall)), add(mul(l, u * half), mul(n, x + deep * p.pane.s * (0.45 - u * u - 0.5 * (v - 0.6) ** 2)))) };
}
/** One flat piece of the pane laid over a picture: through the figure's own depth. */
function laid(d: Drawn7, W: number, H: number, P: readonly V3[], c: RGB, a: number, st: Stage): void {
  const q = P.map((p) => { const [x, y] = st.at(p); return [x, y, st.near(p)] as V3; }), x0 = Math.max(0, Math.floor(Math.min(...q.map((v) => v[0])))), x1 = Math.min(W - 1, Math.ceil(Math.max(...q.map((v) => v[0])))), y0 = Math.max(0, Math.floor(Math.min(...q.map((v) => v[1])))), y1 = Math.min(H - 1, Math.ceil(Math.max(...q.map((v) => v[1]))));
  const o = d.px.d;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) for (let i = 1; i < q.length - 1; i++) {
    const [A, B, C] = [q[0], q[i], q[i + 1]], e = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]);
    if (Math.abs(e) < 1e-6) continue;
    const X = x + 0.5 - A[0], Y = y + 0.5 - A[1], u = (X * (C[1] - A[1]) - (C[0] - A[0]) * Y) / e, v = ((B[0] - A[0]) * Y - X * (B[1] - A[1])) / e;
    if (u < 0 || v < 0 || u + v >= 1) continue;
    over7(d, W, x, y, A[2] + (B[2] - A[2]) * u + (C[2] - A[2]) * v, c, a);
    break;
  }
  void o;
}
function over7(d: Drawn7, W: number, x: number, y: number, z: number, c: RGB, a: number): void {
  const k = y * W + x, o = d.px.d, i = k * 4;
  if (x < 1 || y < 1 || x >= W - 1 || i + W * 4 >= o.length) return;
  if (o[i + 3]) {
    // (her edge has no depth of its own: it has that of the dot beside it)
    let near = d.z[k];
    if (near === -Infinity) near = Math.max(d.z[k - 1], d.z[k + 1], d.z[k - W], d.z[k + W]);
    if (near === -Infinity) near = Math.max(d.z[k - W - 1], d.z[k - W + 1], d.z[k + W - 1], d.z[k + W + 1]);
    if (near > z) return;
    if (o[i + 3] === 255) { for (let e = 0; e < 3; e++) o[i + e] = Math.round(o[i + e] * (1 - a) + c[e] * a); return; }
  }
  const was = o[i + 3] / 255, al = a + was * (1 - a);
  for (let e = 0; e < 3; e++) o[i + e] = Math.round((c[e] * a + o[i + e] * was * (1 - a)) / al);
  o[i + 3] = Math.round(al * 255);
}
function thread(d: Drawn7, W: number, a: V3, b: V3, c: RGB, al: number, w: number, st: Stage): void {
  const A = st.at(a), B = st.at(b), za = st.near(a), zb = st.near(b), n = Math.max(1, Math.ceil(Math.max(Math.abs(A[0] - B[0]), Math.abs(A[1] - B[1]))));
  const flat = Math.abs(A[0] - B[0]) > Math.abs(A[1] - B[1]);
  let was = -1;
  for (let i = 0; i <= n; i++) {
    const x = Math.floor(A[0] + ((B[0] - A[0]) * i) / n), y = Math.floor(A[1] + ((B[1] - A[1]) * i) / n);
    if (y * W + x === was) continue;
    was = y * W + x;
    for (let q = 0; q < w; q++) over7(d, W, x + (flat ? 0 : q), y + (flat ? q : 0), za + ((zb - za) * i) / n + 0.6, c, al);
  }
}
/** Where the ward's blows have struck it, and the cracks that run from there: each its own. */
const STRUCK = [[0.2, 0.6], [-0.5, 0.42], [0.55, 0.36], [-0.3, 0.8], [0.42, 0.84], [-0.05, 0.28]] as const;
const h7 = (x: number, y: number, s = 0): number => { let n = (x * 374761393 + y * 668265263 + s * 982451653) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
/** What has struck the ward stays in it: a white star, and cracks full of light from it. */
export function cracks(d: Drawn7, st: Stage, F: ReturnType<typeof paneAt>, hits: number, W: number, H: number): void {
  const C = PANE7;
  for (let h = 0; h < hits; h++) {
    const [u, v] = STRUCK[h % STRUCK.length], n = 4;
    for (let i = 0; i < n; i++) {
      const g = (i / n) * 6.283 + h * 1.3 + 0.7 * h7(i, h), r = 0.24 + 0.24 * h7(i, h, 3), q = (k: number, o: number): [number, number] => { const U = clamp(u + Math.cos(g + o) * r * k * 1.3, -0.95, 0.95); return [U, clamp(v + Math.sin(g + o) * r * k, 0.05 + 0.38 * Math.max(0, Math.abs(U) - 0.2), 0.96)]; };
      const a = q(0.12, 0), m = q(0.5, 0.35 * (h7(i, h, 4) - 0.5) * 2), e = q(1, 0), y = q(0.85, 0.6);
      const at = (w: readonly [number, number]): V3 => F.at(w[0], w[1], 0.3);
      thread(d, W, at(a), at(m), C[6], 1, 2, st); thread(d, W, at(m), at(e), C[6], 1, 1, st); thread(d, W, at(m), at(y), C[5], 1, 1, st);
    }
    const R = 0.13, star = Array.from({ length: 8 }, (_, i) => F.at(u + Math.cos(i * 0.785) * R * (i % 2 ? 0.45 : 1), v + Math.sin(i * 0.785) * R * 0.5 * (i % 2 ? 0.45 : 1), 0.4));
    laid(d, W, H, [F.at(u, v, 0.4), ...star, star[0]], C[6], 1, st);
  }
}
/** The pane, laid on her picture. */
export function pane(d: Drawn7, st: Stage, p: Pose, hits: number, W: number, H: number): void {
  const { s, flare, facets, grown } = p.pane;
  if (s < 0.12 || facets <= 0) return;
  const F = paneAt(p), E = EDGE.map(([u, v]) => F.at(u, v)), M = F.at(0, 0.66), C = PANE7, f = clamp(flare);
  // (upper: toward her right, toward her left; lower the same: each one tone, all of them different)
  const parts: readonly (readonly [readonly V3[], number, number])[] = [
    [[M, E[0], E[8], E[7]], 5, 0.44], [[M, E[2], E[1], E[0]], 3, 0.42], [[M, E[7], E[6], E[5], F.at(0, 0)], 4, 0.34], [[M, F.at(0, 0), E[4], E[3], E[2]], 2, 0.42],
  ];
  parts.forEach(([P, t, a], i) => { if (i < facets) laid(d, W, H, P, C[Math.round(t + (5.4 - t) * f)], a + (0.9 - a) * f, st); });
  const rim = (i: number): boolean => (i === 7 || i === 8 ? facets > 0 : i <= 1 ? facets > 1 : i >= 5 ? facets > 2 : facets > 3);
  for (const [a, b, t, al] of [[M, E[0], 5, 0.75], [M, E[7], 5, 0.6], [M, E[2], 4, 0.6], [M, F.at(0, 0), 5, 0.75]] as const) if (facets > 3) thread(d, W, a, b, C[t], al, 1, st);
  cracks(d, st, F, hits, W, H);
  E.forEach((a, i) => { if (rim(i)) thread(d, W, a, E[(i + 1) % E.length], C[f > 0.4 ? 6 : 5], 1, grown > 0.3 || f > 0.4 ? 2 : 1, st); });
}
