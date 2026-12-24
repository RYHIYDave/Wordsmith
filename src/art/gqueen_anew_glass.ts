// WHAT THE QUEEN OF GLASS DOES WITH GLASS, in her own pictures (art/gqueen_anew.ts paints her, _moves.ts moves her): her looking-glass gathered out of
// its pieces; she BREAKS INTO EIGHT PANES, each showing her from another side, and they are drawn through its frame; out of another they fly together
// into her, her face last; the slivers that rise round her; the way of her comb; her death, from the top down, her crown last.
// `paintList` is every picture of her as the game shows it.
import { Px, rgba } from '../engine/px';
import { EIGHT_VIEW } from './facings_turn';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ramp7 } from './anew_solid';
import { QA_CANVAS, clamp, combIn, crownOf, drawQa, layGlass, mixn, qaStage, tornLights } from './gqueen_anew';
import type { QaDrawn, QaFrame, Splinter } from './gqueen_anew';
import { DIE, GLASS_AT, IN_HIT, OUT_GO, OUT_HIT, QA_MOVES, SH, frameOf, glassInAt, ramp, stoodAt } from './gqueen_anew_moves';
import type { QaMove } from './gqueen_anew_moves';
import type { PaintView, Stage } from './skin';
import { add, mul } from './skeleton';
import type { V3 } from './skeleton';

const { w: W, h: H, ax: AX, ay: AY } = QA_CANVAS;
const TAU = Math.PI * 2;
const BLAZE = rgba('#ffffff'), COLD = rgba('#b9c8ff'), DARK = rgba('#231c58'), BODY = rgba('#6f76c8');
const over = (d: Uint8ClampedArray | Uint8Array, k: number, c: readonly number[], a: number): void => {
  const i = k * 4, A = d[i + 3] / 255, o = a + A * (1 - a);
  if (o <= 0) return;
  for (let n = 0; n < 3; n++) d[i + n] = Math.round((c[n] * a + d[i + n] * A * (1 - a)) / o);
  d[i + 3] = Math.round(o * 255);
};

// --- HER LOOKING-GLASS -------------------------------------------------------------------------------------------------------------------------
export const GLASS = { y: 28, half: 31, sill: 6, arch: 92, rise: 25 } as const;
const GILT = ramp7('#17122e', '#322a48', '#5c5264', '#94887e', '#ccc0a0', '#f2ead0', '#ffffff');
const SLATE = ramp7('#0b0b22', '#131636', '#1f2750', '#33427a', '#6d84c8', '#c6d4ff', '#ffffff');
const topAt = (x: number): number => GLASS.arch + GLASS.rise * Math.sqrt(Math.max(0, 1 - (x / GLASS.half) ** 2));
/** The glass as it is at a moment: how much of it has gathered, how much has burst again; ripples on it: where (across, up) and since when; how white. */
export interface GlassNow { form: number; gone: number; ripples: readonly (readonly [number, number, number])[]; white?: number }
interface Drawn { px: Px; z: Float32Array; pane: Uint8Array }
function drawGlass(st0: Stage, g: GlassNow, deg: number): Drawn {
  // (the glass is made across her left, then all of it turned round her to where it stands)
  const A = ((deg - 90) * Math.PI) / 180, ca = Math.cos(A), sa = Math.sin(A), round = (p: V3): V3 => [p[0] * ca - p[1] * sa, p[0] * sa + p[1] * ca, p[2]];
  const st = st0;
  const b = new Solid7();
  const gilt = b.stuff({ ramp: GILT, gain: 1.5, lift: 0.05, gloss: 0.8, shine: 1, edge: true });
  const slate = b.stuff({ ramp: SLATE, glows: true, takes: 0 });
  const tones: number[] = [];
  const stuffOf = (tone: number): number => (tones[tone] ??= b.stuff({ ramp: SLATE, glows: true, takes: 0, paint: (_u, _v, tn, q0) => {
    // (its own place on the glass, wherever that stands)
    const p: V3 = [q0[0] * ca + q0[1] * sa, 0, q0[2]];
    let v = tone;
    const q = (p[0] * 0.55 + p[2] + 300) % 47;
    if (q < 5) v += 1; else if (q > 9 && q < 11) v += 1;
    for (const [rx, rz, s] of g.ripples) {
      if (s < 0 || s > 0.45) continue;
      // (torn: each piece of a ring its own way out from the touch, most of it gone)
      const an = Math.floor(((Math.atan2(p[2] - rz, p[0] - rx) / TAU + 1) % 1) * 11), h = hash(an, Math.floor(rx * 3 + rz), 7);
      const d = Math.hypot(p[0] - rx, p[2] - rz) + (h - 0.5) * 9, r = s * 150;
      if (h < 0.52) continue;
      if (Math.abs(d - r) < 1.3) v = 5; else if (d < r && d > r - 4) v = Math.max(0, v - 1);
    }
    if (g.white) v = Math.max(v, Math.round(6 * g.white));
    return Math.max(0, Math.min(6, v)) - tn;
  } }));
  void slate;
  // the glass: five by eight crooked panes
  const C = 5, R = 8;
  const at = (i: number, j: number): [number, number] => {
    const x = ((i / C) * 2 - 1) * GLASS.half + (i && i < C ? (hash(i, j, 3) - 0.5) * 7 : 0), t = topAt(x);
    return [x, GLASS.sill + (t - GLASS.sill) * (j / R) + (j && j < R ? (hash(i, j, 4) - 0.5) * 7 : 0)];
  };
  for (let i = 0; i < C; i++) for (let j = 0; j < R; j++) {
    const c = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], mx = (c[0][0] + c[1][0] + c[2][0] + c[3][0]) / 4, mz = (c[0][1] + c[1][1] + c[2][1] + c[3][1]) / 4;
    const t0 = 0.55 * hash(i, j, 9), k = clamp((g.form - t0) / 0.45), e = 1 - (1 - k) ** 3, h = hash(i, j, 11), h2 = hash(i, j, 12);
    if (k <= 0.02) continue;
    const u0 = 0.25 * hash(i, j, 13), u = clamp((g.gone - u0) / (1 - u0));
    if (u >= 0.98) continue;
    // (it comes flying, turning, out of the dark beside her; it goes falling)
    const off: V3 = [(h - 0.5) * 90 * (1 - e) + (mx * 0.9) * u, -(20 + 40 * h2) * (1 - e) - (10 + 26 * h) * u, (30 - 60 * h) * (1 - e) + 14 * u - (mz + 14) * u * u];
    const spin = (1 - e) * (2 + 4 * h) + u * (1 + 4 * h2), size = (0.35 + 0.65 * e) * (1 - 0.45 * u);
    const P = c.map(([x, z]): V3 => { const dx = (x - mx) * size, dz = (z - mz) * size; return [mx + off[0] + dx * Math.cos(spin), GLASS.y + off[1] + dx * Math.sin(spin), Math.max(0.3, mz + off[2] + dz * (1 - 0.7 * u))]; });
    const loose = e < 0.97 || u > 0.02;
    b.quad('pane', stuffOf(loose ? (h < 0.4 ? 5 : h < 0.7 ? 1 : 3) : 1 + (h > 0.62 ? 1 : 0)), P[0], P[1], P[2], P[3]);
  }
  // the frame: drawn up both sides from its foot, silver gone gold
  const up = clamp(g.form * 1.15) * (1 - clamp(g.gone * 1.6));
  if (up > 0.03) {
    const way: V3[] = [];
    for (let i = 0; i <= 5; i++) way.push([-GLASS.half - 1.5, GLASS.y, mixn(1, GLASS.arch, i / 5)]);
    for (let i = 1; i < 10; i++) { const a = Math.PI * (1 - i / 10); way.push([Math.cos(a) * (GLASS.half + 1.5), GLASS.y, GLASS.arch + Math.sin(a) * (GLASS.rise + 1.5)]); }
    for (let i = 5; i >= 0; i--) way.push([GLASS.half + 1.5, GLASS.y, mixn(1, GLASS.arch, i / 5)]);
    const n = way.length - 1, m = Math.max(1, Math.round((n / 2) * up)), post = (w: V3[], nm: string): void => { if (w.length > 1) b.loft(nm, gilt, along(w.map((p, i) => ({ p, x: 3.1 + (i & 1) * 0.5, y: 2.6 })), [0, 1, 0], 6), { cap: [true, true] }); };
    if (up > 0.99) post(way, 'frame'); else { post(way.slice(0, m + 1), 'frameL'); post(way.slice(n - m).reverse(), 'frameR'); }
    b.block('sill', gilt, [0, GLASS.y, 2.6], [GLASS.half + 6, 0, 0], [0, 4, 0], [0, 0, 2.6]);
  }
  b.tris.forEach((t, i) => { b.tris[i] = { ...t, p: [round(t.p[0]), round(t.p[1]), round(t.p[2])], n: round(t.n) }; });
  const dr = paint7(b, st, [], W, H, null), names = dr.names, pane = new Uint8Array(W * H);
  for (let k = 0; k < W * H; k++) if (dr.piece[k] >= 0 && names[dr.piece[k]] === 'pane') pane[k] = 1;
  if (up > 0.99) {
    const T = GLASS.arch + GLASS.rise, S: Splinter[] = [[0, 24, 5], [-9, 15, 4], [10, 18, 4.4], [-17, 9, 3.4], [19, 10, 3.6]].map(([x, L, w]) => ({ a: [x - w, GLASS.y, T - Math.abs(x) * 0.28] as V3, b: [x + w, GLASS.y, T - Math.abs(x) * 0.28] as V3, tip: [x * 1.5, GLASS.y, T + L - Math.abs(x) * 0.2] as V3, k: 0.6 })).map((q) => ({ ...q, a: round(q.a), b: round(q.b), tip: round(q.tip) }));
    layGlass(dr.px, dr.z, st, S);
  }
  return { px: dr.px, z: dr.z, pane };
}
/** Her image laid in the panes of a glass, two tones colder; `k` how clear. */
function inGlass(g: Drawn, im: Px, k: number): void {
  for (let i = 0; i < W * H; i++) if (g.pane[i] && im.d[i * 4 + 3] > 100) {
    const c = [im.d[i * 4] * 0.62, im.d[i * 4 + 1] * 0.68, im.d[i * 4 + 2] * 0.86 + 14];
    over(g.px.d, i, c, k * (im.d[i * 4 + 3] / 255));
  }
}
/** Two pictures as one, the nearer over the further, dot by dot. */
function both(a: Px, za: Float32Array, b: Px, zb: Float32Array): void {
  for (let k = 0; k < W * H; k++) {
    const i = k * 4;
    if (!b.d[i + 3]) continue;
    if (!a.d[i + 3] || zb[k] > za[k]) {
      if (a.d[i + 3] && b.d[i + 3] < 255) over(a.d, k, [b.d[i], b.d[i + 1], b.d[i + 2]], b.d[i + 3] / 255);
      else for (let n = 0; n < 4; n++) a.d[i + n] = b.d[i + n];
      za[k] = zb[k];
    } else if (a.d[i + 3] < 255) {
      const c = [a.d[i], a.d[i + 1], a.d[i + 2]], al = a.d[i + 3] / 255;
      for (let n = 0; n < 4; n++) a.d[i + n] = b.d[i + n];
      over(a.d, k, c, al);
    }
  }
}

// --- PIECES CUT OUT OF A PICTURE -----------------------------------------------------------------------------------------------------------------
type P2 = readonly [number, number];
interface Piece { cut: readonly P2[]; from: Px; to: P2; size: number; turn: number; flat: number; glass: number; /** How flat it lies on the floor, 0 to 1. */ lie?: number }
/** A piece of a picture, cut along `cut`, laid with its middle at `to`, smaller, turned, its breadth folded by `flat`: its edges glass. */
function lay(out: Px, q: Piece): void {
  const n = q.cut.length, cx = q.cut.reduce((s, p) => s + p[0], 0) / n, cy = q.cut.reduce((s, p) => s + p[1], 0) / n;
  const c = Math.cos(q.turn), s = Math.sin(q.turn), fx = Math.max(q.glass < 1 ? 0.38 : 0.12, Math.abs(q.flat));
  const P = q.cut.map(([x, y]): P2 => { const u = (x - cx) * q.size * fx, v = (y - cy) * q.size; return [q.to[0] + u * c - v * s, q.to[1] + u * s + v * c]; });
  const low = 1 - 0.54 * (q.lie ?? 0);
  if (q.lie) P.forEach((p, i) => { P[i] = [p[0], q.to[1] + (p[1] - q.to[1]) * low]; });
  const area = P.reduce((a, p, i) => a + p[0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * p[1], 0), sg = Math.sign(area) || 1;
  const x0 = Math.max(1, Math.floor(Math.min(...P.map((p) => p[0])))), x1 = Math.min(W - 2, Math.ceil(Math.max(...P.map((p) => p[0]))));
  const y0 = Math.max(1, Math.floor(Math.min(...P.map((p) => p[1])))), y1 = Math.min(H - 2, Math.ceil(Math.max(...P.map((p) => p[1]))));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    let near = 1e9, lit = false, ok = true;
    for (let i = 0; i < n; i++) {
      const [ax, ay] = P[i], [bx, by] = P[(i + 1) % n], ex = bx - ax, ey = by - ay, L = Math.hypot(ex, ey) || 1;
      const d = (sg * (ex * (y + 0.5 - ay) - ey * (x + 0.5 - ax))) / L;
      if (d < 0) { ok = false; break; }
      if (d < near) { near = d; lit = sg * (ey * -0.62 + ex * 0.78) > 0; }
    }
    if (!ok) continue;
    const dx = x + 0.5 - q.to[0], dy = (y + 0.5 - q.to[1]) / low, u = (dx * c + dy * s) / (q.size * fx), v = (-dx * s + dy * c) / q.size;
    const X = Math.floor(cx + u), Y = Math.floor(cy + v), k = y * W + x;
    const i = X >= 0 && Y >= 0 && X < W && Y < H ? (Y * W + X) * 4 : -1, a = i >= 0 ? q.from.d[i + 3] / 255 : 0;
    if (a > 0) over(out.d, k, [q.from.d[i], q.from.d[i + 1], q.from.d[i + 2]], a);
    else if (q.glass > 0) over(out.d, k, BODY, 0.42 * q.glass);
    if (near < 0.95 && q.glass > 0 && 1) over(out.d, k, lit ? BLAZE : DARK, lit ? 1 : 0.9);
    else if (near < 2 && lit && q.glass >= 1) over(out.d, k, COLD, 0.4);
  }
}
/** Her eight panes: two across and four up over her as she stands, crooked. */
const PANES: P2[][] = (() => {
  const X = [-31, -3, 32], Y = [7, -25, -52, -83, -130], g = (i: number, j: number): P2 => [AX + X[i] + (i === 1 ? [5, -8, 6, -6, 4][j] : 0), AY + Y[j] + [-3, 4, -4][i] * (j && j < 4 ? 1.6 : 0)];
  const out: P2[][] = [];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) out.push([g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)]);
  return out;
})();
const SIDE_NAMES = ['front', 'side', 'away', 'backL', 'back', 'sideL', 'frontL', 'toward'] as const;
const KEPT = new Map<string, Px>();
/** Her as she is at one moment of a move from each of her sides, for her panes. */
function sideOf(m: QaMove, move: string, i: number, side: string): Px {
  const key = `${move}:${i}:${side}`;
  let p = KEPT.get(key);
  if (!p) { p = new Px(W, H); p.d.set(drawQa(frameOf(m, i), EIGHT_VIEW[side as 'front']).px.d); KEPT.set(key, p); }
  return p;
}
/** The panes at `k` of their way between her (0) and the glass (1): `st` says where the glass is in this picture. `inwards`: each in its own time. */
function panes(out: Px, st: Stage, goal: P2, m: QaMove, move: string, i: number, own: PaintView, k: number, skip = -1): void {
  const first = SIDE_NAMES.findIndex((n) => EIGHT_VIEW[n] === own);
  PANES.map((cut, n) => ({ cut, n })).sort((a, b) => hash(a.n, 1, 5) - hash(b.n, 1, 5)).forEach(({ cut, n }) => {
    if (n === skip) return;
    const t0 = 0.42 * hash(n, 2, 17), e = clamp((k - t0) / (1 - t0)), g = e ** 1.6;
    if (e >= 1) return;
    const cx = cut.reduce((s, p) => s + p[0], 0) / 4, cy = cut.reduce((s, p) => s + p[1], 0) / 4;
    // (first a hand's breadth apart, each tipped its own way; then drawn in, turning)
    const o = Math.min(1, k * 7), a = hash(n, 3, 17) * TAU, bow = Math.sin(e * Math.PI) * 14;
    const to: P2 = [mixn(cx + (cx - AX) * 0.34 * o, goal[0], g) + Math.cos(a) * bow, mixn(cy + (cy - AY + 66) * 0.12 * o, goal[1], g) + Math.sin(a) * bow];
    lay(out, { cut, from: sideOf(m, move, i, SIDE_NAMES[(first + [0, 3, 5, 1, 7, 2, 6, 4][n] + 8) % 8]), to, size: mixn(1, 0.16, g), turn: (hash(n, 4, 17) - 0.5) * (0.35 * o + 3.4 * g), flat: Math.cos((hash(n, 5, 17) - 0.3) * 5 * g), glass: 1 });
  });
}

// --- SLIVERS ---------------------------------------------------------------------------------------------------------------------------------------
const sliver = (c: V3, a: number, b: number, L: number, w: number): Splinter => {
  const v: V3 = [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)], s: V3 = [-Math.sin(a), Math.cos(a), 0.2];
  return { a: add(add(c, mul(s, w)), mul(v, -L * 0.4)), b: add(add(c, mul(s, -w)), mul(v, -L * 0.25)), tip: add(c, mul(v, L * 0.6)), k: 0.5 };
};
/** What rises and turns round her while she holds her greatest blow, and is thrown out by it. */
function storm(t: number, c: V3): Splinter[] {
  const out: Splinter[] = [], up = ramp(t, 0.3, 1.15), b = t > SH[1] ? (t - SH[1]) / 0.42 : 0;
  if (t < 0.3 || b >= 1) return out;
  for (let i = 0; i < 34; i++) {
    const h = hash(i, 1, 31), h2 = hash(i, 2, 31), h3 = hash(i, 3, 31), a = h * TAU + t * (1.6 + 1.6 * h2), r = 26 + 34 * h3 - 8 * up + 112 * b * (0.6 + 0.6 * h2);
    const z = 1 + up * (10 + 118 * h2 * h) * (1 - b) + 30 * b * (1 - b) * h3, turn = t * (3 + 5 * h3) + h * 6;
    if (h3 > 0.25 + up) continue;
    out.push(sliver([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, z], b > 0 ? a : turn, b > 0 ? 0 : 0.9 * Math.sin(turn * 0.7) + 0.5, (6 + 9 * h) * (1 + b), 1.4 + 1.9 * h2));
  }
  return out;
}
/** A handful of it turning about her lifted hand; swept down with it. */
function handful(t: number, c: V3): Splinter[] {
  const k = ramp(t, 0.35, 0.7), b = t > 1 ? (t - 1) / 0.2 : 0, out: Splinter[] = [];
  if (t < 0.35 || b >= 1) return out;
  for (let i = 0; i < 15; i++) {
    const h = hash(i, 1, 37), h2 = hash(i, 2, 37), a = h * TAU + t * (5 + 3 * h2), r = (9 + 9 * h2) * (1.7 - 0.7 * k) + b * 50;
    out.push(sliver([c[0] + Math.cos(a) * r + b * 20, c[1] + Math.sin(a) * r, c[2] + 5 * Math.sin(a * 2 + i) + 4 - b * 14], a + 1.3, 0.5 * Math.sin(t * 6 + i), 5 + 7 * h, 1.3 + 1.2 * h2));
  }
  return out;
}
/** THE WAY OF THE COMB in its two frames: each tooth's own cut through the air. */
function cuts(name: string, i: number, hit: number): Splinter[] {
  const m = QA_MOVES[name], n = i - hit;
  if (n < -1 || n > 1) return [];
  const to = combIn(stoodAt(m, Math.min(i, hit) / m.fps).s).tips, from = combIn(stoodAt(m, (hit - 2 + (n === 1 ? 1.1 : 0)) / m.fps).s).tips;
  return to.map((p, j) => [p, j] as const).filter(([, j]) => (n < 1 ? j !== 1 && j !== 4 : j === 2 || j === 5)).map(([p, j]) => ({ a: add(p, [0, 0, 1.1]), b: add(p, [0, 0, -1.1]), tip: add(from[j], mul(add(p, mul(from[j], -1)), n === 1 ? 0.8 : 0.68 + 0.05 * ((j * 2) % 5))), k: 0.7 }));
}

// --- HER DEATH ---------------------------------------------------------------------------------------------------------------------------------------
/** The line down the middle of her as the eye sees it, crown to hem. */
function spine(d: QaDrawn, fr: QaFrame): P2[] {
  return [add(fr.s.head, mul(fr.s.face[2], 9)), fr.s.head, fr.s.neck, fr.s.ribs, fr.s.pelvis, fr.cloth.c[3], [fr.s.pelvis[0], fr.s.pelvis[1], 0] as V3].map((p) => d.st.at(p) as unknown as P2);
}
/** The crack that runs down her from her crown, light out of it; how far down the picture it has come. */
function crackDown(d: QaDrawn, fr: QaFrame, k: number): number {
  const S = spine(d, fr), top = S[0][1], foot = S[S.length - 1][1], N = 13, pts: P2[] = [];
  if (k <= 0) return top;
  for (let i = 0; i <= N; i++) {
    const y = mixn(top, foot, clamp((i + (hash(i, 7, 53) - 0.5) * 0.9) / N));
    let j = 0;
    while (j < S.length - 2 && S[j + 1][1] < y) j++;
    const u = clamp((y - S[j][1]) / (S[j + 1][1] - S[j][1] || 1));
    pts.push([mixn(S[j][0], S[j + 1][0], u) + (hash(i, 2, 53) - 0.5) * 11, y]);
  }
  const line = (a: P2, b: P2): void => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(mixn(a[0], b[0], i / n)), y = Math.floor(mixn(a[1], b[1], i / n));
      for (let q = -1; q <= 1; q++) { const m = y * W + x + q; if (x + q > 0 && x + q < W && y > 0 && y < H && d.px.d[m * 4 + 3] > 0) over(d.px.d, m, q ? COLD : BLAZE, q ? 0.4 : 1); }
    }
  };
  for (let i = 0; i < Math.min(N, k * N); i++) {
    line(pts[i], pts[i + 1]);
    if (hash(i, 8, 53) > 0.68) { const s = hash(i, 6, 53) > 0.5 ? 1 : -1, L = 6 + 15 * hash(i, 5, 53), m: P2 = [pts[i][0] + s * L * 0.5, pts[i][1] + L * 0.15]; line(pts[i], m); line(m, [pts[i][0] + s * L, pts[i][1] + L * 0.9]); }
  }
  return mixn(top, foot, k) + 4;
}
const DEEP = [38, 46, 116], THIN = [150, 168, 246];
/** What of her is above `y` turned to glass: her own drawing in it thin and cold, the hall seen through her, one edge of her blazing and one dark. */
function toGlass(px: Px, y1: number): void {
  const was = px.d.slice(), at = (k: number): boolean => was[k * 4 + 3] > 0;
  for (let y = 1; y < Math.min(H - 1, y1); y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x, i = k * 4;
    if (!at(k)) continue;
    const l = clamp((was[i] * 0.3 + was[i + 1] * 0.55 + was[i + 2] * 0.15) / 225), lit = !at(k - 1) || !at(k - W), dark = !at(k + 1) || !at(k + W);
    for (let n = 0; n < 3; n++) px.d[i + n] = lit ? BLAZE[n] : dark ? DARK[n] : Math.round(DEEP[n] + (THIN[n] - DEEP[n]) * l + (l > 0.8 ? 60 : 0));
    px.d[i + 3] = lit ? 255 : dark ? 235 : Math.round(255 * (0.34 + 0.44 * l));
  }
}
/** SHE GOES FROM THE TOP DOWN, in ten great panes: each tips from where it stood, slides off her to its own side and lies. `t` seconds since the first. */
function goes(out: Px, own: Px, t: number): void {
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (own.d[(y * W + x) * 4 + 3] > 150) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  // (each as wide as she is there)
  const R = 5, yAt = (j: number): number => mixn(y0 - 1, y1 + 2, j / R), wide = (j: number): P2 => {
    let a = W, b = 0;
    for (let y = Math.max(0, Math.floor(yAt(j) - (j ? 5 : 0))); y < Math.min(H, yAt(j) + (j < R ? 7 : 0)); y++) for (let x = x0; x <= x1; x++) if (own.d[(y * W + x) * 4 + 3] > 150) { a = Math.min(a, x); b = Math.max(b, x); }
    return a > b ? [x0, x1] : [a - 1, b + 2];
  };
  const E = Array.from({ length: R + 1 }, (_, j) => wide(j));
  const g = (i: number, j: number): P2 => [i === 0 ? E[j][0] : i === 2 ? E[j][1] : mixn(E[j][0], E[j][1], 0.36 + 0.28 * hash(j, 1, 61)), yAt(j) + (j && j < R ? (i === 1 ? 4 : -4) * (j & 1 ? 1 : -1) : 0)];
  const all: { cut: P2[]; go: number; side: number; n: number }[] = [];
  for (let j = 0; j < R; j++) for (const i of [0, 1]) all.push({ cut: [g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)], go: 0.13 * j + 0.06 * ((i + j) & 1), side: i ? 1 : -1, n: j * 2 + i });
  // (the lowest first: what falls comes to lie over what fell before it, and before what still stands)
  for (const q of [...all].reverse()) {
    const cx = q.cut.reduce((s, p) => s + p[0], 0) / 4, cy = q.cut.reduce((s, p) => s + p[1], 0) / 4, u = t - q.go, h = hash(q.n, 3, 61), h2 = hash(q.n, 4, 61);
    if (u <= 0) { lay(out, { cut: q.cut, from: own, to: [cx, cy], size: 1, turn: 0, flat: 1, glass: 0 }); continue; }
    // (first it tips on its foot, then it goes)
    const row = q.n >> 1, floor = AY + [-13, 13, -2, 8, 3][row] + (q.side > 0 ? 5 : -3) + 4 * h, tipT = 0.12, v = Math.max(0, u - tipT * 0.6), T = Math.sqrt(Math.max(0.03, (floor - cy) / 330)), k = Math.min(1, v / T), tip = clamp(u / tipT);
    const x = cx + q.side * (3 * tip + ([46, 30, 38, 18, 9][row] + 10 * h2) * k), y = cy + (floor - cy) * k * k, slide = k >= 1 ? 4 * (1 - Math.exp(-(v - T) * 9)) : 0;
    lay(out, { cut: q.cut, from: own, to: [x + q.side * slide, y], size: 1, turn: q.side * (0.16 * tip + (0.5 + 0.7 * h) * k), flat: 1, glass: 0.75, lie: k * k });
  }
}
/** HER CROWN, alone: where she wore it till she is gone; it falls last, leaps once, rocks and lies. `t` seconds since it was let go. */
function crownAlone(out: Px, z: Float32Array | null, st: Stage, fr: QaFrame, t: number): void {
  if (t <= 0) { layGlass(out, z, st, crownOf(fr.s)); return; }
  const at = fr.s.head, z0 = at[2] + 7, T = Math.sqrt(z0 / 400), v = Math.max(0, t - T), k = clamp(t / T);
  const up = t < T ? z0 - 400 * t * t : 4 + (v < 0.2 ? 8 * Math.sin((v / 0.2) * Math.PI) : 0), tip = mixn(Math.asin(clamp(-fr.s.face[0][2], -1, 1)), 0.2, k) + 0.4 * (t > T ? Math.exp(-v * 5) * Math.sin(v * 17) : 0);
  layGlass(out, null, st, crownOf({ ...fr.s, head: [at[0] * (1 - 0.3 * k), at[1], up - 7], face: [[Math.cos(tip), 0, -Math.sin(tip)], [0, 1, 0], [Math.sin(tip), 0, Math.cos(tip)]] } as never));
}

// --- EVERY PICTURE OF HER --------------------------------------------------------------------------------------------------------------------------------
export interface QaPicture { px: Px; ax: number; ay: number; lights: { x: number; y: number; r: number; color: string; a: number }[] }
export function paintList(name: string, i: number, view: PaintView): QaPicture {
  const side = Object.keys(EIGHT_VIEW).find((k) => EIGHT_VIEW[k as 'front'] === view) as string, deg = GLASS_AT[side];
  const m = name === 'glassIn' ? glassInAt(deg) : QA_MOVES[name], t = i / m.fps, fr = frameOf(m, i), lights: QaPicture['lights'] = [];
  const done = (px: Px, d: QaDrawn | null): QaPicture => {
    edge(px, ENEMY_RIM);
    if (d) {
      tornLights(d, fr);
      lights.push({ x: d.head[0], y: d.head[1] - 18, r: 26, color: '#aab8ff', a: 0.16 });
      if (d.hot > 0.1) lights.push({ x: d.tip[0], y: d.tip[1], r: 15, color: '#ff5a96', a: 0.3 * d.hot });
    }
    return { px, ax: AX, ay: AY, lights };
  };
  if (m.kind === 'in' || m.kind === 'out') {
    const st = qaStage(view), inn = m.kind === 'in', A = ((deg - 90) * Math.PI) / 180, on = (z: number): P2 => st.at([-Math.sin(A) * GLASS.y, Math.cos(A) * GLASS.y, z]);
    const g = drawGlass(st, inn
      ? { form: ramp(t, 0, 0.42) * 1.0, gone: clamp((t - 1.14) / 0.26), ripples: [[8, 78, t - 0.44], [2, 62, t - 0.9], [-6, 70, t - 1.0]] }
      : { form: ramp(t, 0, 0.36), gone: clamp((t - 0.95) / 0.4), ripples: [[0, 80, t - 0.34], [0, 66, t - 0.58]], white: t >= OUT_GO - 0.001 && t < OUT_HIT ? 0.8 : 0 }, deg);
    const hitI = Math.round(IN_HIT * 30), outI = Math.round(OUT_HIT * 30);
    const gpx = g.px, gz = g.z;
    if (inn && i < hitI) {
      const im = drawQa(fr, view, { glass: GLASS.y, glassAt: deg });
      inGlass(g, im.px, 0.9 * ramp(t, 0.36, 0.46));
      const d = drawQa(fr, view);
      both(d.px, d.z, gpx, gz);
      return done(d.px, d);
    }
    if (!inn && i >= outI) {
      const d = drawQa(fr, view);
      layGlass(d.px, d.z, d.st, cuts(name, i, outI));
      if (i === outI) {
        // (all of her but her face: that is still on its way)
        const [hx, hy] = d.head, cut: P2[] = [[hx - 11, hy + 10], [hx + 10, hy + 12], [hx + 13, hy - 10], [hx - 9, hy - 13]], own = new Px(W, H);
        own.d.set(d.px.d);
        for (let y = hy - 14; y < hy + 13; y++) for (let x = hx - 12; x < hx + 13; x++) { const k = Math.floor(y) * W + Math.floor(x); if (d.px.d[k * 4 + 3] > 200 && Math.abs(x - hx) + Math.abs(y - hy) * 0.8 < 15) over(d.px.d, k, DARK, 0.92); }
        both(d.px, d.z, gpx, gz);
        const go = on(74);
        lay(d.px, { cut, from: own, to: [mixn(hx, go[0], 0.45), mixn(hy, go[1], 0.45) - 8], size: 1, turn: 0.4, flat: 0.9, glass: 1 });
        return done(d.px, d);
      }
      both(d.px, d.z, gpx, gz);
      return done(d.px, d);
    }
    if (!inn && t > 0.2) {
      // SHE IS IN IT before she is out of it: small and dark, coming nearer; her eyes first
      const k = ramp(t, 0.2, 0.55), im = drawQa({ ...frameOf(m, outI), x: { ...fr.x, eyes: 2, hot: 0 } }, view, { glass: GLASS.y - 6, glassAt: deg });
      const far = new Px(W, H), z = 0.55 + 0.45 * k, [gx, gy] = on(20);
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const X = Math.floor(gx + (x - gx) / z), Y = Math.floor(gy + (y - gy) / z); if (X < 0 || Y < 0 || X >= W || Y >= H) continue; for (let n = 0; n < 4; n++) far.d[(y * W + x) * 4 + n] = im.px.d[(Y * W + X) * 4 + n]; }
      inGlass(g, far, 0.25 + 0.7 * k);
    }
    const px = new Px(W, H);
    px.d.set(gpx.d);
    if (inn) panes(px, st, on(62), m, `${name}${deg}`, hitI, view, clamp((t - IN_HIT + 1 / 30) / 0.36));
    else if (i >= Math.round(OUT_GO * 30)) panes(px, st, on(62), m, name, outI, view, i === outI - 1 ? 0.3 : 0.68, 6);
    return done(px, null);
  }
  if (m.kind === 'die' && t >= DIE.crack[0]) {
    // (she kneels still from here on; her comb lies where it fell, her crown is a thing of its own)
    const f0 = t < DIE.parts ? fr : frameOf(m, Math.round(DIE.parts * m.fps)), d = drawQa(f0, view, { crown: false, noComb: true }), comb = drawQa(f0, view, { onlyComb: true }), px = new Px(W, H);
    const k = ramp(t, DIE.crack[0], DIE.crack[1]);
    const far = crackDown(d, f0, clamp(k));
    toGlass(d.px, k >= 1 ? H : far);
    if (k >= 1) crackDown(d, f0, 1);
    px.d.set(comb.px.d);
    if (t < DIE.parts) { both(px, comb.z.slice(), d.px, d.z); crownAlone(px, d.z, d.st, f0, 0); return done(px, null); }
    goes(px, d.px, t - DIE.parts);
    crownAlone(px, null, d.st, f0, t - DIE.crown);
    return done(px, null);
  }
  const d = drawQa(fr, view);
  if (name === 'attack') layGlass(d.px, d.z, d.st, cuts(name, i, 24));
  if (m.kind === 'shatter') layGlass(d.px, d.z, d.st, storm(t, fr.s.pelvis));
  if (m.kind === 'reflect') layGlass(d.px, d.z, d.st, handful(t, fr.s.handL));
  return done(d.px, d);
}
