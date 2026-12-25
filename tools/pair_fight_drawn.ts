// THE PAIR'S FIGHT, DRAWN (floor 13; for the owner's eyes, before anything of it is built):  npx tsx tools/pair_fight_drawn.ts <hall pictures' dir> <out dir> [row]
// Three moments a move, painted by their own painters over the bare hall (`check_pair_anew.gd`'s bare pictures), a panel a file; tools/pair_fight_drawn.py lays them out
// with their lines. The hero is his baked picture. All in the game's own dots; every place below is a dot of its panel, `z` dots over the floor.
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { hash } from '../src/art/kit';
import { QA_MOVES, SA_MOVES, aim, qaFrames, saFrames } from '../src/art/pair_anew_moves';
import { paintSa, tipsOfClaw } from '../src/art/scraper_anew';
import type { Painted7, SaPose } from '../src/art/scraper_anew';
import { paintQa, pointOf } from '../src/art/quill_anew';
import type { QaPose } from '../src/art/quill_anew';
import { BURN, FEATHER, HORN, IRON, LINEN, STEEL, SUNNED, THREAD } from '../src/art/pair_anew_kit';
import { worldOf } from '../src/art/scraper';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';

const [hall, out, only] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const W = 396, H = 158;
type C3 = readonly [number, number, number];
type P2 = readonly [number, number];
type Side = keyof typeof EIGHT_VIEW;
const raw = (f: string): { d: Buffer; w: number; h: number } => {
  const [w, h] = execFileSync('python3', ['-c', `from PIL import Image;print(*Image.open("${f}").size)`]).toString().split(' ').map(Number);
  return { w, h, d: execFileSync('python3', ['-c', `import sys;from PIL import Image;sys.stdout.buffer.write(Image.open("${f}").convert("RGBA").tobytes())`], { maxBuffer: 1 << 28 }) };
};
const halls = new Map<number, ReturnType<typeof raw>>();
const HEROES = JSON.parse(execFileSync('cat', ['godot/assets/heroes/warrior.json'], { maxBuffer: 1 << 28 }).toString());
const sheets = (HEROES.sheets as string[]).map((f) => raw(`godot/assets/heroes/${f}`));
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v)), mix = (a: number, b: number, k: number): number => a + (b - a) * k;

class Layer {
  d = new Float32Array(W * H * 4);
  put(x: number, y: number, c: C3, a = 1): void {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return;
    const i = (y * W + x) * 4, was = this.d[i + 3], n = a + was * (1 - a);
    for (let k = 0; k < 3; k++) this.d[i + k] = (c[k] * a + this.d[i + k] * was * (1 - a)) / n;
    this.d[i + 3] = n;
  }
  over(l: Layer): void { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (l.d[i + 3]) this.put(x, y, [l.d[i], l.d[i + 1], l.d[i + 2]], l.d[i + 3]); } }
  poly(ps: readonly P2[], c: C3 | ((x: number, y: number) => C3 | null), a = 1): void {
    const y0 = Math.max(0, Math.floor(Math.min(...ps.map((p) => p[1])))), y1 = Math.min(H - 1, Math.ceil(Math.max(...ps.map((p) => p[1]))));
    for (let y = y0; y <= y1; y++) {
      const xs: number[] = [], Y = y + 0.01;
      ps.forEach((p, i) => { const q = ps[(i + 1) % ps.length]; if ((p[1] <= Y) !== (q[1] <= Y)) xs.push(p[0] + ((Y - p[1]) / (q[1] - p[1])) * (q[0] - p[0])); });
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.round(xs[k])); x <= Math.min(W - 1, Math.round(xs[k + 1])); x++) { const q = typeof c === 'function' ? c(x, y) : c; if (q) this.put(x, y, q, a); }
    }
  }
  line(ps: readonly P2[], w: number, c: C3 | ((k: number) => C3 | null), a = 1): void {
    const L = ps.slice(1).map((p, i) => Math.hypot(p[0] - ps[i][0], p[1] - ps[i][1])), all = L.reduce((m, n) => m + n, 0) || 1; let s = 0;
    const seen = new Set<number>();
    ps.slice(1).forEach((p, i) => { const n = Math.ceil(L[i] * 2) || 1; for (let j = 0; j <= n; j++) {
      const k = j / n, x = mix(ps[i][0], p[0], k), y = mix(ps[i][1], p[1], k), q = typeof c === 'function' ? c((s + L[i] * k) / all) : c;
      if (q) for (let u = 0; u < w; u++) for (let v = 0; v < w; v++) { const X = Math.round(x + u - (w - 1) / 2), Y = Math.round(y + v - (w - 1) / 2), id = Y * 4096 + X; if (!seen.has(id)) { seen.add(id); this.put(X, Y, q, a); } } }
      s += L[i]; });
  }
  /** Its outline, one dot. */
  rim(c: C3): Layer { const l = new Layer(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!this.d[(y * W + x) * 4 + 3] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => x + u >= 0 && x + u < W && y + v >= 0 && y + v < H && this.d[((y + v) * W + x + u) * 4 + 3] > 0.5)) l.put(x, y, c); l.over(this); return l; }
}
const SHADE: C3 = [0.60, 0.55, 0.78], NIGHT: C3 = [26, 18, 52];
class Scene {
  g = new Layer();
  /** What throws a shape at the picture's foot: the pair and the hero, black. */
  dark = new Layer();
  constructor(n: number, x0: number, y0: number, public name: string) {
    let p = halls.get(n); if (!p) halls.set(n, (p = raw(`${hall}/bare_${n}.png`)));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = ((y + y0) * p.w + x + x0) * 4; this.g.put(x, y, [p.d[i], p.d[i + 1], p.d[i + 2]]); }
  }
  shade(at: (x: number, y: number) => boolean, k = 1): void { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y)) { const i = (y * W + x) * 4; for (let c = 0; c < 3; c++) this.g.d[i + c] *= mix(1, SHADE[c], k); } }
  /** The late sun's shadow of what stands at `Y`: long, down to the right, as the hall's posts throw theirs. */
  cast(l: Layer, Y: number, long = 0.62, up = 0): Uint8Array {
    const m = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (l.d[(y * W + x) * 4 + 3] > 0.5) { const h = Math.max(0, Y - y) + up; for (const e of [0, 0.5]) { const X = Math.round(x + (h + e) * long), Z = Math.round(Math.min(y, Y) + Math.max(0, Y - y) + (h + e) * long * 0.8 - (y > Y ? 0 : 0)); if (X >= 0 && X < W && Z >= 0 && Z < H) { m[Z * W + X] = 1; if (X + 1 < W) m[Z * W + X + 1] = 1; } } }
    return m;
  }
  stand(l: Layer, Y: number, o: { long?: number; up?: number; shadow?: boolean; dark?: boolean } = {}): void {
    if (o.shadow !== false) { const m = this.cast(l, Y, o.long, o.up); this.shade((x, y) => m[y * W + x] > 0); }
    this.g.over(l);
    if (o.dark !== false) for (let i = 0; i < W * H; i++) if (l.d[i * 4 + 3] > 0.5) { this.dark.d.set([18, 14, 34, 1], i * 4); }
  }
  save(): void {
    for (const [n, l] of [['', this.g], ['_dark', this.dark]] as const) { const b = Buffer.alloc(W * H * 4); for (let i = 0; i < W * H; i++) { for (let c = 0; c < 3; c++) b[i * 4 + c] = clamp(l.d[i * 4 + c], 0, 255); b[i * 4 + 3] = n ? l.d[i * 4 + 3] * 255 : 255; } writeFileSync(`${out}/${this.name}${n}.png`, encodePng(W, H, b)); }
  }
}
const lay = (p: Painted7, X: number, Y: number): Layer => { const l = new Layer(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x - X + p.ax, v = y - Y + p.ay; if (u < 0 || v < 0 || u >= p.px.w || v >= p.px.h) continue; const i = (v * p.px.w + u) * 4; if (p.px.d[i + 3] > 40) l.put(x, y, [p.px.d[i], p.px.d[i + 1], p.px.d[i + 2]], p.px.d[i + 3] / 255); } return l; };
interface Fig { l: Layer; X: number; Y: number; at: (p: V3) => P2 }
const sa = (P: SaPose, side: Side, X: number, Y: number, go = 0): Fig => { const m = { n: 1, fps: 30, pose: () => P, carried: () => go }, p = paintSa(saFrames(m, 'drawn')[0], EIGHT_VIEW[side], null); return { l: lay(p, X, Y), X, Y, at: (v) => { const q = p.at(v); return [q[0] - p.ax + X, q[1] - p.ay + Y]; } }; };
const ql = (P: QaPose, side: Side, X: number, Y: number, go = 0): Fig => { const m = { n: 1, fps: 30, pose: () => P, carried: () => go }, p = paintQa(qaFrames(m, 'drawn')[0], EIGHT_VIEW[side], null); return { l: lay(p, X, Y), X, Y, at: (v) => { const q = p.at(v); return [q[0] - p.ax + X, q[1] - p.ay + Y]; } }; };
const sp = (mv: string, t: number, f?: (P: SaPose) => void): SaPose => { const P = structuredClone(SA_MOVES[mv].pose(t)) as SaPose; P.flares = []; P.chips = []; f?.(P); return P; };
const qp = (mv: string, t: number, f?: (P: QaPose) => void): QaPose => { const P = structuredClone(QA_MOVES[mv].pose(t)) as QaPose; P.flares = []; P.chips = []; f?.(P); return P; };
const tips = (P: SaPose, k: number, f: Fig): [P2, P2] => tipsOfClaw(P, k).map((v) => f.at(worldOf(P, v))) as [P2, P2];
function hero(i: number, X: number, Y: number, flip = false): Layer {
  const [s, x0, y0, w, h, q] = HEROES.frames[i] as number[], g = HEROES.parts[q], ax = g.ax * 2, ay = g.ay * 2, p = sheets[s], l = new Layer();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = ((y + y0) * p.w + x + x0) * 4; if (p.d[k + 3] > 60) l.put(X + (flip ? ax - x : x - ax), Y + y - ay, [p.d[k], p.d[k + 1], p.d[k + 2]], 1); }
  return l;
}

// ---------------------------------------------------------------- cloth, thread, holes ----------------------------------------------------------------
type P3 = readonly [number, number, number];
const on = (p: P3): P2 => [p[0], p[1] - p[2]];
const INK: C3 = [18, 14, 34];
const RIM: C3 = [48, 34, 74];
/** A sheet: `f` gives each of its points (x, the floor's y, z); lit from up left behind; `thru`: how much of the low sun comes through it. */
function cloth(f: (u: number, v: number) => P3, o: { nu?: number; nv?: number; gap?: (u: number, v: number) => boolean; tint?: (u: number, v: number) => number; ramp?: readonly C3[]; lift?: number; rim?: boolean; soft?: number } = {}): Layer {
  const nu = o.nu ?? 60, nv = o.nv ?? 30, l = new Layer(), R = o.ramp ?? (LINEN as readonly C3[]), qs: { z: number; ps: P2[]; c: C3 }[] = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const u = (i + 0.5) / nu, v = (j + 0.5) / nv;
    if (o.gap?.(u, v)) continue;
    const e = 0.004, a = f(i / nu - e, j / nv - e), b = f((i + 1) / nu + e, j / nv - e), c = f((i + 1) / nu + e, (j + 1) / nv + e), d = f(i / nu - e, (j + 1) / nv + e);
    const p: V3 = [c[0] - a[0], (c[1] - a[1]) * 2, c[2] - a[2]], q: V3 = [d[0] - b[0], (d[1] - b[1]) * 2, d[2] - b[2]];
    let n: V3 = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]; const L = Math.hypot(...n) || 1; n = [n[0] / L, n[1] / L, n[2] / L];
    if (n[1] < 0) n = [-n[0], -n[1], -n[2]];
    const lit = 3.5 + (o.lift ?? 0) + (o.soft ? 0.72 : 0) * 2.7 * (1 - (o.soft ?? 1)) + (-0.62 * n[0] + 0.72 * n[2] + 0.12 * n[1]) * 2.7 * (o.soft ?? 1) + (o.tint?.(u, v) ?? 0);
    qs.push({ z: a[1] + a[2] * 0.01, ps: [on(a), on(b), on(c), on(d)], c: lit > 8 ? (SUNNED[Math.round(clamp(lit - 9, 2, 4))] as C3) : R[Math.round(clamp(lit, 0.6, 6))] });
  }
  qs.sort((m, n) => m.z - n.z).forEach((q) => l.poly(q.ps, q.c));
  return o.rim === false ? l : l.rim(RIM);
}
const BLACK = THREAD[1] as C3, SHINE = THREAD[5] as C3;
const thread = (l: Layer, ps: readonly P2[], hot = 0, w = 2): void => { l.line(ps.map((p) => [p[0], p[1] + 1]), w, NIGHT, 0.5); l.line(ps, w, hot ? (BURN[3] as C3) : BLACK); l.line(ps.map((p) => [p[0], p[1] - (w > 1 ? 1 : 0)]), 1, (k) => (hot ? (BURN[5] as C3) : hash(Math.floor(k * 90), 3, 1) > 0.45 ? SHINE : null)); };
const sag = (a: P2, b: P2, down: number, n = 14): P2[] => Array.from({ length: n + 1 }, (_, i): P2 => { const k = i / n; return [mix(a[0], b[0], k), mix(a[1], b[1], k) + down * Math.sin(Math.PI * k)]; });
/** Her long coat of a pose: standing, her neck as it is at rest, bent `pitch`. */
const NECK = (): V3[] => structuredClone(QA_MOVES.walk.pose(0).neck) as V3[];
/** Stitches in the ground from `a` to `b`: thread over, thread under; a hole with a chipped lip where the needle went in, each one a stab. */
function hem(l: Layer, a: P2, b: P2, n: number, hot = 0, up = 9): P2[] {
  const holes = Array.from({ length: n + 1 }, (_, i): P2 => [mix(a[0], b[0], i / n), mix(a[1], b[1], i / n) + (hash(i, 7, 2) - 0.5) * 3]);
  for (const h of holes) { for (let k = 0; k < 5; k++) { const a2 = k * 1.3 + h[0]; l.line([h, [h[0] + Math.cos(a2) * 11, h[1] + Math.sin(a2) * 5]], 1, [44, 34, 60]); } l.poly(disc(h, 6, 3.4), [206, 196, 202]); l.poly(disc([h[0], h[1] + 0.6], 5, 2.8), [22, 14, 34]); }
  for (let i = n % 2; i < n; i += 2) thread(l, sag(holes[i], holes[i + 1], -up, 10), hot, 3);
  return holes;
}
const disc = (c: P2, r: number, s: number, n = 16): P2[] => Array.from({ length: n }, (_, i): P2 => [c[0] + Math.cos((i / n) * Math.PI * 2) * r, c[1] + Math.sin((i / n) * Math.PI * 2) * s]);
/** The ground cut like cloth along `ps`: it gapes `wide(k)` dots; its lips turned up, frayed; dark earth and roots under it. */
function seam(l: Layer, ps: readonly P2[], wide: (k: number) => number): void {
  const n = 70, at = (k: number): P2 => { const u = k * (ps.length - 1), i = Math.min(ps.length - 2, Math.floor(u)); return [mix(ps[i][0], ps[i + 1][0], u - i), mix(ps[i][1], ps[i + 1][1], u - i)]; };
  const top: P2[] = [], low: P2[] = [];
  for (let i = 0; i <= n; i++) { const k = i / n, p = at(k), w = wide(k); top.push([p[0], p[1] - w * (0.42 + 0.35 * hash(i >> 1, 3, 5))]); low.push([p[0], p[1] + w * (0.42 + 0.35 * hash(i >> 1, 9, 5))]); }
  l.poly([...top, ...low.slice().reverse()], (x, y) => { const h = hash(x >> 1, y >> 1, 4); return h > 0.93 ? [78, 46, 58] : h > 0.8 ? [40, 24, 46] : [20, 12, 32]; });
  // (its far lip shows its thickness: the setts, then the earth)
  top.forEach((p, i) => { const w = wide(i / n); if (w > 3) { l.line([p, [p[0], p[1] + Math.min(5, w * 0.3)]], 2, hash(i, 1, 1) > 0.5 ? [104, 84, 96] : [84, 66, 84]); l.put(p[0], p[1] - 1, [214, 204, 206]); l.put(p[0] + 1, p[1] - 1, [214, 204, 206]); } });
  low.forEach((p, i) => { const w = wide(i / n); if (w > 3) { l.line([[p[0], p[1]], [p[0] + 1, p[1] + 1]], 1, [206, 196, 202]); if (i % 3 === 0) l.line(sag([p[0], p[1]], [p[0] + 3 - 6 * hash(i, 2, 2), p[1] - 4 - 5 * hash(i, 4, 2)], 1, 4), 1, [190, 172, 176]); } else l.put(p[0], p[1], NIGHT); });
}
const dust = (l: Layer, X: number, Y: number, n: number, r: number, c: C3 = [196, 184, 186], seed = 1): void => { for (let i = 0; i < n; i++) { const a = hash(i, seed, 1) * 6.28, d = r * (0.4 + 0.6 * hash(i, seed, 2)), s = 1 + 2.6 * hash(i, seed, 3); l.poly(disc([X + Math.cos(a) * d, Y + Math.sin(a) * d * 0.45 - 5 * hash(i, seed, 4)], s, s * 0.8, 8), c, 0.9); } };
const hit = (l: Layer, X: number, Y: number, r = 15, turn = 0): void => { for (let i = 0; i < 7; i++) { const a = turn + (i / 7) * 6.28, k = r * (0.6 + 0.5 * hash(i, 3, 3)), w = 0.2; l.poly([[X + Math.cos(a - w) * 4, Y + Math.sin(a - w) * 4], [X + Math.cos(a) * k, Y + Math.sin(a) * k], [X + Math.cos(a + w) * 4, Y + Math.sin(a + w) * 4]], [255, 232, 190]); } };
/** An arc that a limb drew through the air, as long as it was quick. */
const swish = (l: Layer, ps: readonly P2[], c: C3 = [236, 236, 246]): void => { for (let k = 0; k < 3; k++) l.line(ps.map((p, i) => [p[0], p[1] + k * 4 * (i / ps.length)]), 1, (u) => (u > k * 0.18 ? c : null), 0.35 + 0.25 * (2 - k) / 2); };
const curve = (a: P2, m: P2, b: P2, n = 16): P2[] => Array.from({ length: n + 1 }, (_, i): P2 => { const t = i / n; return [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * m[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * m[1] + t * t * b[1]]; });
/** Shears off their owner's arm: two blades on a rivet, `way` (degrees), `open`. */
function shears(c: P2, way: number, open: number, long = 46): Layer {
  const l = new Layer();
  for (const s of [-1, 1]) { const a = ((way + s * open) * Math.PI) / 180, d: P2 = [Math.cos(a), Math.sin(a)], n: P2 = [-d[1], d[0]], at = (u: number, v: number): P2 => [c[0] + d[0] * u + n[0] * v, c[1] + d[1] * u + n[1] * v];
    l.poly([at(-4, -4), at(long * 0.5, s * 7), at(long, 0), at(long * 0.45, -s * 2), at(-4, 4)], IRON[s > 0 ? 3 : 4] as C3); l.line([at(2, -s * 2), at(long, 0)], 1, STEEL[5] as C3); l.line([at(2, -s), at(long * 0.8, 0)], 1, STEEL[4] as C3);
    const b = at(-15, -s * 6); l.poly(disc(b, 8, 7), HORN[3] as C3); l.poly(disc(b, 4, 3.4), [60, 40, 70]); l.line([at(-9, -s * 3), at(0, 0)], 3, HORN[2] as C3); }
  l.poly(disc(c, 3, 3, 8), HORN[5] as C3);
  return l.rim(RIM);
}
function needle(a: P2, b: P2): Layer { const l = new Layer(), L = Math.hypot(b[0] - a[0], b[1] - a[1]), d: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n: P2 = [-d[1], d[0]]; const at = (u: number, v: number): P2 => [a[0] + d[0] * u + n[0] * v, a[1] + d[1] * u + n[1] * v]; l.poly([at(0, -2.6), at(L * 0.8, -2), at(L, 0), at(L * 0.8, 2), at(0, 2.6)], STEEL[3] as C3); l.line([at(1, -1.4), at(L, 0)], 1, STEEL[6] as C3); l.poly([at(4, -1), at(13, -1), at(13, 1), at(4, 1)], [30, 22, 50]); return l.rim(RIM); }

// ================================================================ THE MOVES ================================================================
const ROWS: Record<string, () => void> = {
  // 1 THE SNIP
  '1a': () => {
    const s = new Scene(0, 330, 210, '1a'), P = sp('idle', 0, (q) => { q.yaw = -16; q.x = -6; q.hands = [[60, 30, 14], [34, -56, 26]]; q.way = [[1, -0.1, -0.1], [0.75, -0.75, 0.12]]; q.open = [0.12, 1.1]; q.pitch = -7; q.z += 3; });
    const f = sa(P, 'side', 142, 104); s.stand(f.l, 110); s.stand(hero(1407, 288, 128), 128); s.save();
  },
  '1b': () => {
    const s = new Scene(0, 330, 210, '1b'), P = sp('idle', 0, (q) => { q.yaw = 9; q.x = 16; q.hands = [[34, 44, 22], [86, -20, 15]]; q.way = [[0.8, 0.6, 0.2], [1, 0.05, 0.02]]; q.open = [0.7, 0]; q.pitch = 4; });
    const f = sa(P, 'side', 142, 104); s.stand(f.l, 110); s.stand(hero(1015, 306, 128), 128); const [t] = tips(P, 1, f); hit(s.g, t[0] + 4, t[1], 19); for (let i = 0; i < 4; i++) s.g.line([[188 + i * 6, 122 + i * 4], [232 + i * 6, 112 + i * 3]], 1, [240, 238, 246], 0.6); s.save();
  },
  '1c': () => {
    const s = new Scene(0, 330, 210, '1c'), P = sp('idle', 0, (q) => { q.yaw = 7; q.x = 16; q.hands = [[40, 42, 22], [86, -20, 13]]; q.way = [[0.85, 0.5, 0.2], [1, 0.05, 0]]; q.open = [0.5, 0]; q.pitch = 4; });
    const f = sa(P, 'side', 142, 84); s.stand(f.l, 90); dust(s.g, 256, 144, 7, 14); for (let i = 0; i < 3; i++) s.g.line([[236 + i * 4, 124 + i * 7], [276 + i * 4, 123 + i * 7]], 1, [240, 238, 246], 0.6); s.stand(hero(259, 196, 148), 148); hit(s.g, 156, 106, 13); s.save();
  },
  // 2 THE HEM
  '2a': () => {
    const s = new Scene(0, 640, 196, '2a'), P = qp('attack', 0.6, (q) => { q.spread = 0.35; q.lift = 8; q.glint = 0; q.bend = 10; }), f = ql(P, 'side', 128, 122), t = f.at(pointOf(P));
    hem(s.g, [-14, t[1] + 2], [t[0], t[1] + 2], 9); s.stand(f.l, 124); s.stand(hero(1407, 306, 122), 122); dust(s.g, t[0], t[1], 6, 9); s.save();
  },
  '2b': () => {
    const s = new Scene(0, 640, 196, '2b'), P = qp('walk', 0.1, (q) => { q.pitch = -8; q.spread = 0.25; q.lift = 4; q.headPitch = 2; }), f = ql(P, 'side', 292, 148), t = f.at(pointOf(P));
    const h = hem(s.g, [-14, 134], [276, 142], 11); s.stand(hero(1834, 158, 112), 112); s.stand(f.l, 150); thread(s.g, curve(h[11], [t[0] - 4, 128], t), 0, 2); s.save();
  },
  '2c': () => {
    const s = new Scene(0, 640, 196, '2c'), P = qp('write', 0.78, (q) => { q.x = -6; q.lift = 2; q.glint = 0; q.spread = 0.6; q.pitch = -20; q.z -= 14; q.neck = NECK(); q.headPitch = -4; }), f = ql(P, 'sideL', 316, 146), t = f.at(pointOf(P));
    for (let i = 0; i < 12; i++) { const p: P2 = [-14 + i * 26.4, 134 + i * 0.7]; s.g.poly(disc(p, 6, 3.4), [206, 196, 202]); s.g.poly(disc([p[0], p[1] + 0.6], 5, 2.8), [22, 14, 34]); }
    dust(s.g, 150, 134, 14, 34); for (let i = 0; i < 5; i++) s.g.line([[78 + i * 7, 84 + i * 10], [140 + i * 5, 83 + i * 10]], 1, [240, 238, 246], 0.7);
    s.stand(f.l, 148); s.stand(hero(1134, 178, 128), 128, { up: 5 }); thread(s.g, [[-4, 126], [186, 106]], 1, 3); thread(s.g, [[186, 106], t], 1, 3); s.dark.line([[-4, 126], [186, 106], t], 3, INK); s.save();
  },
  // 3 THE SHEET COMES DOWN
  '3a': () => {
    const s = new Scene(5, 440, 190, '3a'), P = sp('idle', 0, (q) => { q.pitch = -30; q.z += 13; q.x = -8; q.hands = [[52, 24, 26], [66, -10, 34]]; q.way = [[1, 0.3, 0.1], [0.95, 0, 0.5]]; q.open = [0.35, 0.18]; q.abd = q.abd.map((v) => v + 9); }), f = sa(P, 'side', 116, 128), [t] = tips(P, 1, f);
    { const l = new Layer(); l.line([[366, 128], [366, 8]], 3, [52, 40, 70]); l.line([[365, 128], [365, 8]], 1, [104, 84, 104]); s.stand(l, 128, { dark: false }); }
    const c = cloth((u, v) => { const drop = (1 - u) ** 1.5 * 44, wave = Math.sin(u * 17 + v * 2) * 5 * (0.3 + v); return [mix(222, 364, u) - 12 * v * (1 - u), 118 - v * 6 + wave * 0.8, Math.max(2, 112 - drop - v * 66 + 6 * Math.sin(u * 9) * (1 - u) + 20 * v * (1 - u))]; }, { lift: 0.35 });
    s.shade((x, y) => (x - 292) ** 2 / 84 ** 2 + (y - 138) ** 2 / 17 ** 2 < 1); s.stand(hero(2030, 290, 143), 143); s.stand(c, 122, { shadow: false }); s.stand(f.l, 132);
    thread(s.g, sag([222, 50], [t[0] + 8, t[1] + 6], 9), 0, 2); hit(s.g, t[0], t[1], 13); s.save();
  },
  '3b': () => {
    const s = new Scene(5, 440, 190, '3b'), c = cloth((u, v) => { const x = u * 470 - 36, y = v * 200 - 22, d = Math.hypot((x - 200) * 0.7, y - 74), an = Math.atan2(y - 74, x - 200); return [x, y + 0, 34 * Math.exp(-((d / 46) ** 2)) + 2.6 * Math.sin(an * 9) * clamp(d / 40) * Math.exp(-d / 90) + 3 * Math.sin(x * 0.03 + y * 0.02)]; }, { nu: 130, nv: 60, lift: -0.05, soft: 0.5, rim: false });
    s.g.over(c);
    for (let i = 0; i < 13; i++) { const a = 0.15 + i * 0.49 + 0.2 * hash(i, 4, 4), r0 = 40 + 12 * hash(i, 1, 4), r1 = r0 + 40 + 60 * hash(i, 2, 4), q = (d: number, e: number): P2 => [203 + Math.cos(a + e) * d * 1.3, 78 + Math.sin(a + e) * d]; s.g.poly([q(r0, 0), q((r0 + r1) / 2, 0.05), q(r1, 0.02), q((r0 + r1) / 2, -0.03)], LINEN[3] as C3, 0.8); }
    // (their shadows on it, from the light behind, larger than they are)
    const big = (l: Layer, X: number, Y: number, k: number, gx: number, gy: number): void => s.shade((x, y) => { const u = Math.round((x - gx) / k + X), v = Math.round((y - gy) / k + Y); return u >= 0 && v >= 0 && u < W && v < H && l.d[(v * W + u) * 4 + 3] > 0.5; }, 1.35);
    big(sa(sp('attack', 0.38, (q) => { q.glint = 0; }), 'side', 120, 130).l, 120, 130, 1.0, 78, 146);
    big(ql(qp('attack', 0.5, (q) => { q.glint = 0; q.spread = 0.5; q.lift = 20; }), 'sideL', 280, 150).l, 280, 150, 0.98, 318, 158);
    const h = hero(2030, 206, 122); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (h.d[i + 3] > 0.5) { s.g.put(x, y, [h.d[i], h.d[i + 1], h.d[i + 2]], 0.93); s.dark.d.set([18, 14, 34, 1], i); } } s.save();
  },
  '3c': () => {
    const s = new Scene(5, 440, 190, '3c'), P = qp('walk', 0.15, (q) => { q.headPitch = 4; }), L = ql(P, 'sideL', 196, 146), t = L.at(pointOf(P));
    const c = cloth((u, v) => { const a = u * Math.PI * 2, r = v, up = 20 + 92 * (1 - r) ** 0.6 * (1 - 0.1 * Math.sin(a * 3)) + 5 * Math.sin(a * 7) * r, R2 = 15 + 44 * r ** 1.3 * (1 + 0.16 * Math.sin(a * 5 + 1)); return [186 + 20 * r + Math.cos(a) * R2, 132 + Math.sin(a) * R2 * 0.4, up]; }, { nu: 90, nv: 34, lift: 0.1 });
    s.stand(L.l, 148); s.stand(c, 134, { shadow: false }); s.stand(needle([t[0] + 34, t[1] - 1], [t[0] - 4, t[1] + 1]), 134, { shadow: false }); s.stand(hero(259, 300, 148), 148); hit(s.g, 252, 112, 16); for (let i = 0; i < 6; i++) s.g.poly([[244 + 5 * i, 94 - 7 * hash(i, 1, 1)], [251 + 5 * i, 92 - 7 * hash(i, 1, 1)], [248 + 5 * i, 98]], LINEN[5] as C3); s.save();
  },
  // 4 THE NET
  '4a': () => {
    const s = new Scene(8, 440, 214, '4a'), P = sp('walk', 0.2, (q) => { q.hands = [[58, 34, 34], [54, -26, 20]]; q.open = [0, 0.1]; q.way = [[0.5, 0.9, 0.1], [1, -0.3, 0]]; }), f = sa(P, 'toward', 66, 98, 160), Q1 = qp('walk', 0.2, (q) => { q.headYaw = -66; q.headPitch = 20; q.spread = 0.2; q.pitch = 14; q.z -= 12; }), g = ql(Q1, 'toward', 346, 116, 160), t = g.at(pointOf(Q1)), k = tips(P, 0, f)[0];
    s.stand(f.l, 104); s.stand(net(k, t, 0), 108, { long: 0.4 }); s.stand(g.l, 118); s.stand(hero(1323, 206, 152), 152); s.save();
  },
  '4b': () => {
    const s = new Scene(8, 440, 214, '4b'), P = sp('walk', 0.5, (q) => { q.hands = [[58, 34, 34], [54, -26, 20]]; q.open = [0, 0.1]; q.way = [[0.5, 0.9, 0.1], [1, -0.3, 0]]; }), f = sa(P, 'toward', 66, 110, 160), Q1 = qp('walk', 0.5, (q) => { q.headYaw = -66; q.headPitch = 20; q.spread = 0.2; q.pitch = 14; q.z -= 12; }), g = ql(Q1, 'toward', 346, 128, 160), t = g.at(pointOf(Q1)), k = tips(P, 0, f)[0];
    s.stand(f.l, 116); s.stand(net(k, t, 1), 120, { long: 0.4 }); s.stand(g.l, 130); s.stand(hero(1106, 206, 122), 128); for (let i = 0; i < 12; i++) { const a = i * 0.53, x = 206 + Math.cos(a) * (36 + 9 * hash(i, 1, 1)), y = 86 + Math.sin(a) * 30; s.g.poly([[x, y], [x + 8, y - 3], [x + 5, y + 5]], SUNNED[5] as C3); } s.save();
  },
  '4c': () => {
    const s = new Scene(8, 440, 214, '4c'), P = sp('reel', 0.2, (q) => { q.roll = 18; q.z -= 3; q.open = [0.7, 0.4]; }), f = sa(P, 'side', 146, 124), g = ql(qp('land', 0.5, (q) => { q.roll = -16; q.z -= 34; q.pitch = 10; q.lift = 6; q.bend = 0; q.spread = 0.6; q.headPitch = 30; q.neck = NECK(); }), 'sideL', 222, 108);
    s.stand(g.l, 116); s.stand(f.l, 130);
    const band = (x: number, y: number, r: number, z0: number, hi: number, tilt: number): Layer => cloth((u, v) => { const a = -0.3 + u * 3.7; return [x - Math.cos(a) * r + 6 * v, y + Math.sin(a) * 12, Math.max(0, z0 + hi * v + 16 * Math.sin(a) + tilt * (u - 0.5) * 30 + 3 * Math.sin(u * 20 + v))]; }, { nu: 80, nv: 14 });
    s.stand(band(170, 122, 54, 4, 26, 1), 130, { shadow: false }); s.stand(band(206, 118, 36, 32, 24, -1), 130, { shadow: false }); s.stand(hero(259, 326, 148), 148); hit(s.g, 274, 112, 14); s.save();
  },
  // 5 SHE SEWS HIS SHADOW DOWN
  '5a': () => {
    const s = new Scene(0, 640, 200, '5a'), P = qp('attack', 0.42, (q) => { q.glint = 0; q.lift = 6; q.bend = 0; q.spread = 0.6; q.z -= 16; q.x = 0; q.pitch = 6; aim(q, [104, 0, 30], 22, 60); }), f = ql(P, 'side', 122, 148), h = hero(1834, 218, 98);
    s.stand(h, 98, { long: 0.95 }); s.stand(f.l, 150); s.save();
  },
  '5b': () => {
    const s = new Scene(0, 640, 200, '5b'), h = hero(1386, 208, 92), m = s.cast(h, 92, 0.95), P = qp('walk', 0.1, (q) => { q.headPitch = 4; q.pitch = -8; }), f = ql(P, 'side', 92, 150), t = f.at(pointOf(P));
    s.stand(h, 92, { long: 0.95 }); pinned(s, m); for (let i = 0; i < W * H; i++) if (m[i] && !(i % 2)) s.dark.d.set([...INK, 1], i * 4); s.dark.line(sag([226, 112], t, 12), 2, INK); s.stand(f.l, 152); thread(s.g, sag([226, 112], t, 12), 0, 2);
    const S1 = sa(sp('idle', 0, (q) => { q.pitch = -12; q.z += 6; q.hands = [[58, 34, 34], [62, -26, 24]]; q.open = [1, 1]; }), 'sideL', 378, 124); s.stand(S1.l, 130); s.save();
  },
  '5c': () => {
    const s = new Scene(0, 640, 200, '5c'), P = sp('idle', 0, (q) => { q.pitch = 7; q.hands = [[86, 13, 6], [80, -14, 3]]; q.way = [[1, -0.2, -0.12], [1, 0.1, -0.1]]; q.open = [0.1, 0.05]; }), f = sa(P, 'sideL', 316, 130), h = hero(1015, 150, 88, true);
    s.stand(h, 106, { up: 10, long: 0.95 }); s.stand(f.l, 136); const holes: P2[] = [[170, 122], [184, 130], [196, 138], [160, 134], [178, 144]];
    holes.forEach((p, i) => { s.g.poly(disc(p, 4, 2.4), [206, 196, 202]); s.g.poly(disc(p, 3, 1.8), [22, 14, 34]); thread(s.g, curve(p, [p[0] - 6 + i * 3, p[1] - 20], [p[0] - 14 + i * 7, p[1] - 13]), 0, 2); }); hit(s.g, 200, 118, 17); for (let i = 0; i < 3; i++) s.g.line([[176 - i * 4, 104 - i * 9], [206 - i * 4, 112 - i * 9]], 1, [240, 238, 246], 0.6); s.save();
  },
  // 6 HE CUTS THE GROUND
  '6a': () => {
    const s = new Scene(0, 560, 214, '6a'), P = sp('walk', 0.3, (q) => { q.pitch = 13; q.x = 4; q.hands = [[80, 10, 2], [78, -14, 1]]; q.way = [[1, -0.1, -0.12], [1, 0.1, -0.12]]; q.open = [0.3, 0.55]; q.abd = q.abd.map((v, i) => v - 14 - i * 4); }), f = sa(P, 'side', 172, 108, 240), [t] = tips(P, 1, f);
    seam(s.g, [[-10, 132], [60, 128], [130, 134], [t[0], t[1] + 3]], (k) => 17 * (1 - k) ** 0.6 + 1); s.dark.poly([[0, 122], [60, 120], [130, 129], [t[0], t[1] + 3], [130, 139], [60, 137], [0, 142]], INK); s.stand(f.l, 116); dust(s.g, t[0], t[1] + 2, 9, 12); for (let i = 0; i < 6; i++) s.g.poly(disc([t[0] + 6 + i * 5, t[1] - 8 - 9 * hash(i, 1, 1)], 2.4, 1.8, 5), [150, 138, 150]); s.stand(hero(924, 346, 96), 96); s.save();
  },
  '6b': () => {
    const s = new Scene(0, 560, 214, '6b'), P = sp('idle', 0, (q) => { q.pitch = -3; q.z += 2; q.hands = [[64, 30, 10], [62, -26, 14]]; q.open = [0.9, 0.7]; }), f = sa(P, 'side', 120, 84);
    s.stand(f.l, 90); seam(s.g, [[-10, 128], [70, 118], [150, 126], [240, 112], [330, 108], [410, 92]], (k) => 28 * Math.sin(Math.PI * clamp(k * 0.86 + 0.12)) + 6); s.stand(hero(700, 262, 152), 152); s.save();
  },
  '6c': () => {
    const s = new Scene(0, 560, 214, '6c'), P = qp('write', 0.3, (q) => { q.glint = 0; q.lift = 2; q.spread = 0.3; }), f = ql(P, 'side', 208, 124), t = f.at(pointOf(P));
    const Y = (x: number): number => t[1] + 2 + 5 * Math.sin(x * 0.02) - 5 * Math.sin(t[0] * 0.02); seam(s.g, Array.from({ length: 15 }, (_, i): P2 => [-10 + i * 30, Y(-10 + i * 30)]), (k) => { const x = -10 + k * 420; return x > t[0] ? 24 * clamp((x - t[0]) / 46) + 2 : 1.4; });
    for (let x = 4; x < t[0] - 6; x += 12) { thread(s.g, [[x - 5, Y(x) + 6], [x + 5, Y(x) - 6]], 0, 2); thread(s.g, [[x + 5, Y(x) - 6], [x + 7, Y(x) + 6]], 0, 1); }
    s.stand(f.l, 126); s.stand(hero(434, 112, 118), 118); hit(s.g, 164, 72, 14); s.save();
  },
  // 7 THE ONE THAT IS LEFT
  '7a': () => {
    const s = new Scene(0, 560, 214, '7a'), d = SA_MOVES.die, dead = lay(paintSa(saFrames(d, 'die', [92])[0], EIGHT_VIEW.side, null), 322, 74);
    s.stand(dead, 80, { shadow: false, dark: false }); const P = qp('attack', 0.42, (q) => { q.glint = 0; q.lift = 16; q.bend = 0; q.spread = 0.7; q.headPitch = 4; q.z -= 12; q.x = 4; q.pitch = 8; q.neck = NECK(); }), f = ql(P, 'side', 86, 150), t = f.at(pointOf(P));
    s.stand(f.l, 152); s.stand(shears([t[0] - 10, t[1] + 1], 14, 24, 52), 152, { shadow: false }); s.stand(hero(924, 256, 150), 150); s.save();
  },
  '7b': () => {
    const s = new Scene(0, 560, 214, '7b'), P = sp('walk', 0.3, (q) => { q.pitch = -9; q.z += 4; q.hands = [[60, 12, 17], [48, -16, 12]]; q.way = [[0.95, -0.35, 0], [0.95, 0.35, 0]]; q.open = [0.12, 0.12]; }), f = sa(P, 'side', 124, 122, 160), a = tips(P, 1, f)[0];
    for (let i = 0; i < 30; i++) { const r = Math.sqrt(hash(i, 2, 8)), an = i * 2.4, x = 326 + 46 * r * Math.cos(an), y = 74 + 15 * r * Math.sin(an); s.g.poly([[x, y], [x + 13, y - 3], [x + 17, y + 3], [x + 3, y + 5]], (i % 4 ? FEATHER : SUNNED)[3 + (i % 3)] as C3); }
    s.stand(f.l, 128); s.stand(needle([a[0] - 70, a[1] - 3], [a[0] + 58, a[1] + 5]), 128, { shadow: false }); thread(s.g, curve([a[0] - 64, a[1] - 3], [a[0] - 108, a[1] + 34], [a[0] - 190, a[1] + 46])); for (let i = 0; i < 3; i++) s.g.line([[8, 92 + i * 11], [34, 92 + i * 11]], 1, [240, 238, 246], 0.6); s.stand(hero(2030, 326, 146), 146); s.save();
  },
  '7c': () => {
    const s = new Scene(0, 560, 214, '7c'), a = lay(paintSa(saFrames(SA_MOVES.die, 'die', [96])[0], EIGHT_VIEW.side, null), 112, 104), b = lay(paintQa(qaFrames(QA_MOVES.die, 'die', [52])[0], EIGHT_VIEW.sideL, null), 316, 150);
    s.stand(a, 110, { shadow: false }); s.stand(b, 152); s.stand(hero(1834, 216, 152), 152); s.save();
  },
};
/** The sheet stretched between them, `torn`: he is through its patch. */
function net(a: P2, b: P2, torn: number): Layer {
  const x0 = a[0] - 4, x1 = b[0] + 4, mid = 206, base = 112 + torn * 8;
  const ha = base - a[1] + 6, hb = base - b[1] + 4;
  const patch = (u: number, v: number): boolean => { const x = mix(x0, x1, u); return Math.abs(x - mid) < 25 && v > 0.22 && v < 0.8; };
  const f = (u: number, v: number): P3 => { const s = Math.sin(Math.PI * u); return [mix(x0, x1, u), base - 14 * s + 2.4 * Math.sin(u * 30) * v, Math.max(2, mix(ha, hb, u) - 13 * s - v * (62 - 8 * s) + 3 * Math.sin(u * 19 + v * 3))]; };
  const l = cloth(f, { nu: 100, nv: 26, gap: (u, v) => torn > 0 && patch(u, v) && hash(Math.floor(u * 100), Math.floor(v * 9), 3) > 0.06, tint: (u, v) => (patch(u, v) ? 9 : 0), lift: -0.2 });
  const at = (x: number, v: number): P2 => on(f((x - x0) / (x1 - x0), v));
  if (!torn) for (const [p, q] of [[[mid - 25, 0.22], [mid + 25, 0.22]], [[mid + 25, 0.22], [mid + 25, 0.8]], [[mid + 25, 0.8], [mid - 25, 0.8]], [[mid - 25, 0.8], [mid - 25, 0.22]]] as const) for (let i = 0; i < 8; i++) { const k = (i + 0.5) / 8, c = at(mix(p[0], q[0], k), mix(p[1], q[1], k)), up = p[1] === q[1]; l.line(up ? [[c[0] - 1, c[1] - 4], [c[0] + 1, c[1] + 4]] : [[c[0] - 4, c[1] - 1], [c[0] + 4, c[1] + 1]], 1, BLACK); }
  if (!torn) for (let i = -2; i <= 2; i++) l.line([at(mid + i * 9, 0.26), at(mid + i * 9, 0.76)], 1, SUNNED[4] as C3);
  return l;
}
/** His shadow, sewn to the ground round its edge. */
function pinned(s: Scene, m: Uint8Array): void {
  const e: P2[] = []; for (let y = 94; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (m[y * W + x] && (!m[y * W + x - 1] || !m[y * W + x + 1])) e.push([x, y]);
  const got: P2[] = []; for (const p of e) if (got.every((q) => Math.hypot(p[0] - q[0], (p[1] - q[1]) * 1.6) > 11)) got.push(p);
  s.shade((x, y) => m[y * W + x] > 0, 0.6);
  for (const p of got) { thread(s.g, [[p[0] - 4, p[1] - 3], [p[0] + 4, p[1] + 3]], 0, 1); thread(s.g, [[p[0] + 4, p[1] - 3], [p[0] - 4, p[1] + 3]], 0, 1); }
}
for (const [k, f] of Object.entries(ROWS)) if (!only || only.split(',').some((o) => k.startsWith(o))) f();
