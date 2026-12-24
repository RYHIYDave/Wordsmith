// THE ASSASSIN: a narrow man who stands so still that only the hem of his cloak moves, and then is somewhere else. Painted as a true solid of flat
// pieces under one light by the heroes' own tool (art/anew_solid.ts), on the heroes' own bones (art/skeleton.ts). His moves: assassin_moves.ts.
//   HIS CLOAK is black outside and jade inside: hung from his shoulders as a real sheet (`Cloth`: a net of points, stepped 120 times a second, kept out
//   of his body), so that the jade is seen when he moves and only then.
//   HIS MASK: white over the eyes, black lacquer under them; on the black a white smile. HE WEARS WHAT HE COUNTS: the smile grows with every mark he has
//   left on somebody, 0 to 8, a thin line to ear to ear; the same smile is on the back of his cloak, for when he is seen from behind.
//   EVERY PICTURE HOLDS ALL NINE SMILES: a dot that belongs to the smile from the fifth mark on is painted in a colour that says "five" (`GRIN`), and whoever
//   shows the picture turns it white or dark (`smiled`). So one bake serves for all of them.
//   HIS DAGGERS are held blade down, out of the bottom of the fist. `wAz`, `wEl` point the right one, `pAz`, `pEl` the left one.
import type { Px } from '../../engine/px';
import { Solid7, paint7, ramp7, ring } from '../anew_solid';
import type { Drawn7, RGB } from '../anew_solid';
import { add, buildOf, cross, dot, heading, len, lerp3, mul, norm, solve, sub } from '../skeleton';
import type { Build, Bones, Posed, Skeleton, V3 } from '../skeleton';
import { Sheet, stage } from '../skin';
import { sweep } from '../warrior_anew';
import { turnedStage } from '../warrior_up';

/** HIS BODY: 56 dots from sole to hood, narrow in the shoulder, long in shin, arm and hand. */
export const AS_BODY: Build = buildOf(55, 1.3, { shoulders: 0.86, chest: 0.84, depth: 0.88, waist: 0.76, hips: 0.8, legs: 1.0, arms: 1.06, trunk: 0.97, limbs: 0.8, pad: 1.0 });
/** The canvas: wide enough for nine turning blades over his head. */
export const AS_CANVAS = { w: 200, h: 200, ax: 100, ay: 144 };
/** His eight sides, by the way he is turned from the first (as every hero's: art/warrior_up.ts WU_SPIN). */
export const AS_SIDES = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'] as const;
export type AsSide = (typeof AS_SIDES)[number];
export const AS_SPIN: Readonly<Record<AsSide, number>> = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 };
export const AS_RIM = '#22d0e0';

// --- HIS COLOURS, seven tones each
const CLOAK = ramp7('#0a0819', '#110f28', '#191936', '#262a50', '#38406c', '#54638f', '#7f93b4');
const JADE = ramp7('#062430', '#0a3f4a', '#0f665f', '#1a9577', '#36c08e', '#78e0ac', '#c4fbd6');
const SUIT = ramp7('#12122c', '#1f2542', '#30405a', '#475f72', '#66858c', '#8eaca8', '#bcd4c8');
const BOOT = ramp7('#0d0a20', '#19163a', '#282850', '#3b4068', '#545e84', '#7886a6', '#a6b4ca');
const LINEN = ramp7('#1d1738', '#3b3158', '#625676', '#918696', '#bdb2b0', '#e2d9ca', '#fdf8ea');
const MASK = ramp7('#322a5c', '#62579a', '#9a90c6', '#ccc6e6', '#f0edfa', '#ffffff', '#ffffff');
const LACQUER = ramp7('#0a0818', '#120f28', '#1a1738', '#26244c', '#343462', '#4c5080', '#8088b0');
/** HIS DAGGERS, BY THEIR COLOURS (blade, hilt): one outline for all of them, so that what he holds, throws and juggles is what lies in the bag.
 * 0 the plain ones; 1 black glass; 2 bone; 3 copper. */
export const ARMS: readonly { name: string; blade: readonly RGB[]; hilt: readonly RGB[] }[] = [
  { name: 'plain', blade: ramp7('#0c2836', '#17505c', '#2c8288', '#5cbab4', '#a4e6d8', '#e4fff6', '#ffffff'), hilt: ramp7('#120c26', '#251a3c', '#3f2c50', '#614564', '#8a6a7c', '#b8989c', '#e4ccc0') },
  { name: 'black glass', blade: ramp7('#07061a', '#131236', '#242658', '#38447e', '#4f74a4', '#a4f0fa', '#ffffff'), hilt: ramp7('#1d1738', '#3b3158', '#625676', '#918696', '#bdb2b0', '#e2d9ca', '#fdf8ea') },
  { name: 'bone', blade: ramp7('#2a1f3c', '#54455e', '#8a7780', '#bca99a', '#e2d6ba', '#fbf5de', '#ffffff'), hilt: ramp7('#062430', '#0a3f4a', '#0f665f', '#1a9577', '#36c08e', '#78e0ac', '#c4fbd6') },
  { name: 'copper', blade: ramp7('#24101e', '#4e2230', '#843e36', '#b8684a', '#dc9c70', '#f8d8b0', '#fff8ea'), hilt: ramp7('#0c1a2c', '#142e42', '#20505c', '#347a7a', '#5ca89c', '#96d0bc', '#d4f4e0') },
];
/** Painted in colours that only say which tone of which (as the smile is), told by `seen`. */
const STEEL = ramp7(...Array.from({ length: 7 }, (_, k) => `#fd0${k}01`)), HILT = ramp7(...Array.from({ length: 7 }, (_, k) => `#fd1${k}01`));
/** Which tone of blade or hilt a painted colour stands for. */
export const armOf = (r: number, g: number, b: number): { hilt: boolean; tone: number } | null => (r === 0xfd && b === 1 && g < 0x20 ? { hilt: g >= 0x10, tone: g & 15 } : null);
/** THE SMILE'S OWN COLOURS, one to a mark: never seen as they are (`smiled`). On the mask and on the back of the cloak. */
export const GRIN = { mask: ramp7(...Array.from({ length: 7 }, (_, k) => `#fe0${k}01`)), mask2: ramp7(...Array.from({ length: 7 }, (_, k) => `#fe1${k}01`)), back: ramp7(...Array.from({ length: 7 }, (_, k) => `#fe2${k}01`)), back2: ramp7(...Array.from({ length: 7 }, (_, k) => `#fe3${k}01`)) };
/** What a dot of the smile looks like with so many marks: lit or not. */
export const GRIN_ON: RGB = [255, 255, 246], GRIN_OFF_MASK: RGB = [26, 23, 56], GRIN_OFF_BACK: RGB = [25, 25, 54], GRIN_ON_BACK: RGB = [206, 240, 226];
/** A colour of a picture as it is seen with `marks` marks. */
export function grinOf(r: number, g: number, b: number): { from: number; back: boolean } | null {
  return r === 0xfe && b === 1 && g < 0x40 ? { from: (g & 15) + ((g >> 4) & 1) * 7, back: g >= 0x20 } : null;
}
/** The picture as it is seen: with so many marks, and with these daggers. */
export function smiled(px: Px, marks: number, arms = 0): Px {
  const d = px.d;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const w = armOf(d[i], d[i + 1], d[i + 2]);
    if (w) { d.set(ARMS[arms][w.hilt ? 'hilt' : 'blade'][w.tone], i); continue; }
    const s = grinOf(d[i], d[i + 1], d[i + 2]);
    if (!s) continue;
    const c = s.from <= marks ? (s.back ? GRIN_ON_BACK : GRIN_ON) : s.back ? GRIN_OFF_BACK : GRIN_OFF_MASK;
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
  }
  return px;
}

const D = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const sq = (v: V3, w: V3): V3 => norm(sub(v, mul(w, dot(v, w))), [1, 0, 0]);
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, e = 0): V3 => {
  const p = y ? add(add(c, mul(x, a)), mul(y, b)) : add(c, mul(x, a));
  return z ? add(p, mul(z, e)) : p;
};
const floor = (p: V3, least = 0.05): V3 => (p[2] < least ? [p[0], p[1], least] : p);

// ---------------------------------------------------------------------------------------------
// THE CLOAK

const COLS = 13, ROWS = 9;
/** How long each strip is, root to hem: two long points, a notch between them behind, the front edges short. */
const LONG = [30, 34, 38, 41, 38, 33, 29, 33, 38, 41, 38, 34, 30];
/** Where round his neck and shoulders each strip hangs from (degrees from straight ahead, his left first). `shut`: in town, drawn together before him. */
const round = (j: number, shut: number): number => { const a = 52 - 42 * shut; return a + ((360 - 2 * a) * j) / (COLS - 1); };
function rootsOf(s: Skeleton, shut: number): V3[] {
  const [cf, cl, cu] = s.upper;
  return Array.from({ length: COLS }, (_, j) => {
    const a = round(j, shut) * D, c = Math.cos(a), n = Math.sin(a);
    const wide = AS_BODY.shoulderHalf + 1.3 + 1.2 * shut, deep = c < 0 ? 4.0 : 4.4;
    // (over the point of each shoulder it lies lower than at the nape)
    return at3(s.neck, cl, n * wide, cf, c * deep, cu, 0.5 - Math.abs(n) ** 3 * 0.9);
  });
}
type Cap = readonly [V3, V3, number];
function bodyOf(s: Skeleton, shut = 0): Cap[] {
  const B = AS_BODY, h = mid(s.hipL, s.hipR);
  return [
    [s.head, s.head, B.headR[2] * 1.45],
    [at3(s.neck, s.chest[1], B.ribHalf * 0.45, s.chest[2], -3.4), at3(s.waist, s.hips[1], B.waistHalf * 0.35), B.ribDeep + 0.9],
    [at3(s.neck, s.chest[1], -B.ribHalf * 0.45, s.chest[2], -3.4), at3(s.waist, s.hips[1], -B.waistHalf * 0.35), B.ribDeep + 0.9],
    [at3(h, s.hips[1], B.pelvisHalf * 0.4), at3(h, s.hips[1], -B.pelvisHalf * 0.4), B.pelvisDeep + 1.0],
    ...(['L', 'R'] as const).flatMap((S): Cap[] => {
      const L = S === 'L', kn = L ? s.kneeL : s.kneeR;
      return [
        [L ? s.hipL : s.hipR, kn, B.legR[0] + 0.7], [kn, L ? s.ankleL : s.ankleR, B.legR[1] + 1.1],
        ...(shut ? [] : [[L ? s.shoulderL : s.shoulderR, L ? s.elbowL : s.elbowR, B.armR[0] + 0.7], [L ? s.elbowL : s.elbowR, L ? s.handL : s.handR, B.armR[1] + 0.8]] as Cap[]),
      ];
    }),
  ];
}
const mid = (a: V3, b: V3): V3 => lerp3(a, b, 0.5);
export type Sheetful = readonly (readonly V3[])[];

/** The cloak at every picture of a move. `pose`: his bones at a moment; `gone`: how far the game has carried him by then (dots, the way he faces); `air`: a
 * wind of the move's own (dots a second, at a moment). `loop`: seconds of a move that goes round. */
export function hang(pose: (t: number) => { s: Skeleton; q: Posed }, frames: number, fps: number, o: { gone?: (t: number) => number; air?: (t: number) => V3; loop?: boolean; shut?: number; from?: (t: number) => { s: Skeleton; q: Posed }; calm?: number; free?: (t: number) => number } = {}): Sheetful[] {
  const H = 1 / 120, sub1 = Math.round(1 / fps / H), shut = o.shut ?? 0, span = frames / fps, far = o.gone ?? (() => 0);
  const lap = o.loop ? far(span) : 0;
  const start = o.loop ? -Math.max(2, Math.ceil(2.4 / span)) * span : -1.2;
  const when = (t: number): { s: Skeleton; X: number; q: Posed } => {
    if (o.loop) { const n = Math.floor(t / span + 1e-9), u = Math.max(0, t - n * span), p = pose(u); return { ...p, X: far(u) + n * lap }; }
    return t < 0 ? { ...(o.from ?? pose)(0), X: 0 } : { ...pose(t), X: far(t) };
  };
  const f0 = when(start), P: number[][] = [], O: number[][] = [], move = (p: V3, X: number): V3 => [p[0] + X, p[1], p[2]];
  rootsOf(f0.s, shut).forEach((r, j) => { for (let i = 0; i < ROWS; i++) { const p = move(r, f0.X), d = (LONG[j] * i) / (ROWS - 1), [u0, , u2] = f0.s.upper, q = [p[0] - (u0[0] * 0.3 + u2[0]) * d, p[1] - (u0[1] * 0.3 + u2[1]) * d, Math.max(1, p[2] - u2[2] * d)]; P[i * COLS + j] = [...q]; O[i * COLS + j] = [...q]; } });
  const out: Sheetful[] = [];
  let blow = 0;
  let was: V3 = move(f0.s.neck, f0.X);
  const total = Math.round((span - start) / H);
  for (let n = 0; n <= total; n++) {
    const t = start + n * H;
    const before = -start / H;
    if (n >= Math.round(before) && (n - Math.round(before)) % sub1 === 0 && out.length < frames) {
      const X = when(t).X;
      out.push(Array.from({ length: ROWS }, (_, i) => Array.from({ length: COLS }, (_2, j): V3 => { const p = P[i * COLS + j]; return [p[0] - X, p[1], p[2]]; })));
    }
    const w = when(t + H), R = rootsOf(w.s, shut), air = o.air?.(o.loop ? ((t % span) + span) % span : Math.max(0, t)) ?? [0, 0, 0];
    const neckAt = move(w.s.neck, w.X), ahead = norm([w.s.upper[0][0], w.s.upper[0][1], 0], [1, 0, 0]), fore = !shut, hold = 1 - (o.free?.(Math.max(0, t)) ?? 0), left = norm([w.s.upper[1][0], w.s.upper[1][1], 0], [0, 1, 0]);
    const vb = [0, 1, 2].map((c) => clamp((neckAt[c] - was[c]) / H, -400, 400));
    was = neckAt;
    const gust = clamp(Math.hypot(air[0], air[1], air[2]) / 170);
    if (gust > blow) blow += (gust - blow) * 0.1;
    blow += (clamp(Math.hypot(vb[0], vb[1], vb[2]) / 260) - blow) * (Math.hypot(vb[0], vb[1], vb[2]) / 260 > blow ? 0.25 : 0.012);
    const caps = bodyOf(w.s, shut).map(([a, b, r]) => [move(a, w.X), move(b, w.X), r] as const);
    for (let i = 1; i < ROWS; i++) for (let j = 0; j < COLS; j++) {
      const p = P[i * COLS + j], v = O[i * COLS + j], k = i / (ROWS - 1);
      // (the air holds it back; a breath of its own at the hem)
      const br = Math.sin((t * Math.PI * 2 * (o.loop ? Math.max(1, Math.round(span / 2)) : 1)) / (o.loop ? span : 2) + j * 0.8) * 9 * k * (o.calm ?? 1);
      // (some of the air goes with him, and what has swung over before his breast is let fall back)
      const an = Math.sin(round(j, shut) * D) * (AS_BODY.shoulderHalf + 1.5) * (1 + k * (0.15 + blow * 0.9)), wide = (an - dot(sub(p as unknown as V3, neckAt), left)) * (30 + 260 * blow + 700 * shut) * hold,
        before = shut ? (Math.cos(round(j, shut) * D) * 7.5 - dot(sub(p as unknown as V3, neckAt), ahead)) * 500 * (Math.cos(round(j, shut) * D) > 0.2 ? 1 : 0) : 0;
      // (in the wind its two front edges turn over, and the jade is seen)
      const curl = Math.abs(j - 6) >= 4 && !shut ? 900 * blow * k * hold : 0;
      const drag = 5, over = fore ? Math.max(0, dot(sub(p as unknown as V3, neckAt), ahead) - 3) : 0;
      for (let c = 0; c < 3; c++) {
        const vel = (p[c] - v[c]) / H, a = (c === 2 ? -820 + curl : 0) + (air[c] + vb[c] * 0.35 - vel) * drag - ahead[c] * over * 260 * hold + (c < 2 ? br : 0) + left[c] * wide + ahead[c] * before;
        v[c] = p[c];
        p[c] = p[c] + vel * H * 0.997 + a * H * H;
      }
    }
    for (let it = 0; it < 10; it++) {
      for (let j = 0; j < COLS; j++) { const r = move(R[j], w.X); P[j] = [...r]; if (it === 0) O[j] = [...r]; }
      const tie = (a: number, b: number, most: number, least: number): void => {
        const p = P[a], q = P[b], dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz) || 1e-6;
        const want = L > most ? most : L < least ? least : 0;
        if (!want) return;
        const top = a < COLS, both = !top && b >= COLS, k = ((L - want) / L) * (both ? 0.5 : 1);
        if (!top) { p[0] += dx * k; p[1] += dy * k; p[2] += dz * k; }
        if (b >= COLS) { q[0] -= dx * k; q[1] -= dy * k; q[2] -= dz * k; }
      };
      for (let i = 0; i < ROWS - 1; i++) for (let j = 0; j < COLS; j++) tie(i * COLS + j, (i + 1) * COLS + j, LONG[j] / (ROWS - 1), 0);
      for (let i = 1; i < ROWS; i++) for (let j = 0; j < COLS - 1; j++) tie(i * COLS + j, i * COLS + j + 1, 2.7 + (2.6 * i) / (ROWS - 1), (1.3 + (0.5 * i) / (ROWS - 1)) * (1 + blow * 1.1));
      for (let i = 0; i < ROWS - 2; i++) for (let j = 0; j < COLS; j++) tie(i * COLS + j, (i + 2) * COLS + j, 99, (LONG[j] / (ROWS - 1)) * 1.25);
      for (let i = 1; i < ROWS; i++) for (let j = 0; j < COLS; j++) {
        const p = P[i * COLS + j];
        for (const [a, b, r] of caps) {
          const ab = sub(b, a), f = clamp(dot(sub(p as unknown as V3, a), ab) / (dot(ab, ab) || 1)), c = at3(a, ab, f), d = sub(p as unknown as V3, c), L = len(d);
          if (L >= r + 0.8 || L < 1e-6) continue;
          const k = (r + 0.8) / L;
          p[0] = c[0] + d[0] * k; p[1] = c[1] + d[1] * k; p[2] = c[2] + d[2] * k;
        }
        // (it never goes over his head, nor through between his arms before his breast)
        const nx = p[0] - neckAt[0], ny = p[1] - neckAt[1], nz = p[2] - neckAt[2], [tf, , tu] = w.s.upper, hi = nx * tu[0] + ny * tu[1] + nz * tu[2] - 1.2 - 40 * (1 - hold);
        if (hi > 0) for (let c = 0; c < 3; c++) { p[c] -= tu[c] * hi; if (it === 0) O[i * COLS + j][c] += (p[c] - O[i * COLS + j][c]) * 0.25; }
        const fr = nx * tf[0] + ny * tf[1] + nz * tf[2] - (fore ? 6 : 9) - 60 * (1 - hold) - 60 * Math.max(0, -tf[2] - 0.45);
        if (fr > 0) for (let c = 0; c < 3; c++) p[c] -= tf[c] * fr;
        if (p[2] < 0.6) { p[2] = 0.6; const v = O[i * COLS + j]; v[0] += (p[0] - v[0]) * 0.3; v[1] += (p[1] - v[1]) * 0.3; }
      }
    }
  }
  while (out.length < frames) out.push(out[out.length - 1]);
  return out;
}

// ---------------------------------------------------------------------------------------------
// HE

/** `stuck`: so much of it is in somebody (0 to 1). */
export interface Blade { at: V3; way: V3; long?: number; stuck?: number }
export interface Around {
  cloth: Sheetful;
  /** Blades in the air, or anywhere but in his hands (the point's way). */
  loose?: readonly Blade[];
  /** No daggers in his hands (town; the juggler; the fall's end): left, right. */
  empty?: readonly [boolean, boolean];
  /** The mask is off him and lies or rolls there: its middle, its three ways. */
  mask?: { at: V3; f: V3; l: V3; u: V3; flat?: number; turn?: number };
  /** The sheets his blades have just swept: root and point, the newest first (one list to a blade). */
  swept?: readonly (readonly (readonly [V3, V3])[])[];
  /** How much of him is gone (0 to 1): torn away in pieces of cloth, from the feet up. */
  gone?: number;
  /** His legs too are under the cloak that has come down over him (his fall's end). */
  under?: boolean;
  /** His arms are inside the shut cloak (town). */
  within?: boolean;
  /** The open hand (the juggler's palms, the bow): left, right. */
  open?: readonly [boolean, boolean];
}
export interface AsFrame { px: Px; drawn: Drawn7; point: { r: V3; l: V3 }; s: Skeleton }

/** A blade: a long leaf with a ridge, a short grip, a ring at its end. `c`: the middle of the fist; `w`: the point's way. `k`: how large; `stuck`: how much of it is in somebody. */
export function dagger(b: Solid7, name: string, steel: number, hilt: number, c: V3, w: V3, side: V3, k = 1, stuck = 0): void {
  const x = sq(side, w), y = cross(w, x), P = (u: number, o: number, z: number): V3 => at3(c, w, u * k, x, o * k, y, z * k);
  const leaf = (rows: readonly (readonly [number, number, number])[]): void => b.loft(name, steel, rows.map(([u, o, m]) => [P(u, m + o, 0), P(u, m, 0.95), P(u, m - o, 0), P(u, m, -0.95)]), { cap: [true, true] });
  if (stuck > 0) leaf([[2.0, 1.4, 0], [8, 2.3, 0], [20 - 18 * stuck, 2.2, 0]]);
  else leaf([[2.0, 1.3, 0], [8, 2.3, 0], [12, 2.2, 0], [20.5, 0.15, 0]]);
  b.loft(`${name}h`, hilt, [2.6, -3.2].map((u) => ring(P(u, 0, 0), mul(x, 1.0 * k), mul(y, 1.0 * k), 4)), { cap: [true, true] });
  b.block(`${name}g`, hilt, P(2.3, 0, 0), mul(x, 2.5 * k), mul(y, 1.1 * k), mul(w, 0.6 * k), 0.12);
  b.ball(`${name}p`, hilt, P(-4.0, 0, 0), mul(x, 1.3 * k), mul(y, 1.3 * k), mul(w, 1.2 * k), 3, 5, 0.12);
}

export function paintAssassin(s: Skeleton, q: Bones, side: AsSide, around: Around): AsFrame {
  const f = assemble(s, q, side, around);
  const drawn = paint7(f.b, f.st, f.sheets, AS_CANVAS.w, AS_CANVAS.h, AS_RIM);
  // (only where the cloak or the mask is still what is seen there: a sweep of the blade may lie over it)
  for (const [k, c] of f.grins) if (drawn.piece[k] >= 0 && ['cloak', 'mask'].includes(drawn.names[drawn.piece[k]])) drawn.px.d.set(c, k * 4);
  return { px: drawn.px, drawn, point: f.point, s };
}

function assemble(s: Skeleton, q: Bones, side: AsSide, around: Around): { b: Solid7; st: ReturnType<typeof stage>; sheets: Sheet[]; point: { r: V3; l: V3 }; grins: Map<number, RGB> } {
  const B = AS_BODY, raw = stage('front', AS_CANVAS.ax, AS_CANVAS.ay, AS_CANVAS), sheets: Sheet[] = [], part0 = raw.part;
  raw.part = (where) => { const p = part0(where); sheets.push(p); return p; };
  const st = turnedStage(raw, AS_SPIN[side]);
  const b = new Solid7();
  b.sun = 0.54;
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips, [ff, fl, fu] = s.face;
  const plain = [1, 1, 2, 3, 4, 5, 5] as const;
  const jade = b.stuff({ ramp: JADE, gain: 1.15, lift: 0.1, steps: [1, 1, 2, 3, 4, 4, 5], whole: 6 });
  // (the smile's dots, by where they are in the picture: laid on last, so that no tidying of tones changes a count)
  const grins = new Map<number, RGB>(), smile = (p: V3, k: number, back: boolean): void => {
    const [x, y] = st.at(p);
    grins.set(Math.floor(y) * AS_CANVAS.w + Math.floor(x), (back ? (k < 7 ? GRIN.back : GRIN.back2) : k < 7 ? GRIN.mask : GRIN.mask2)[k % 7]);
  };
  // (the smile on the back: a crescent across the shoulder blades, by the cloth's own measure)
  const cloak = b.stuff({
    ramp: CLOAK, gain: 1.2, lift: -0.02, steps: [1, 1, 2, 3, 3, 4, 4], whole: 7,
    paint: (u, v, _t, p) => {
      const x = (v - 0.5) / 0.25, lo = 0.47 - 0.3 * x * x;
      const y = (lo - u) / 0.04;
      for (let k = 1; k <= 8; k++) { const w = 0.16 + 0.105 * k; if (Math.abs(x) <= w && y >= 0 && y <= (0.8 + 0.2 * k) * (1.05 - (x / (w + 0.12)) ** 2)) { smile(p, k, true); break; } }
      return 0;
    },
  });
  const suit = b.stuff({ ramp: SUIT, gain: 1.2, lift: -0.05, steps: plain, seam: 0.5, whole: 5 });
  const boot = b.stuff({ ramp: BOOT, gain: 1.2, lift: -0.05, steps: plain, seam: 0.5, whole: 5 });
  const linen = b.stuff({ ramp: LINEN, gain: 1.25, steps: plain, seam: 0.5, whole: 4 });
  const steel = b.stuff({ ramp: STEEL, gain: 1.7, lift: 0.14, steps: [2, 2, 3, 3, 5, 5, 6], bold: 1.5, takes: 0 });
  const hilt = b.stuff({ ramp: HILT, gain: 1.2, lift: 0.04, steps: plain, takes: 0 });
  const hood = b.stuff({ ramp: CLOAK, gain: 1.3, lift: 0.02, steps: [1, 1, 2, 3, 4, 4, 5], whole: 6 });
  const ink = b.stuff({ ramp: ramp7(...Array.from({ length: 7 }, () => '#0a0818')), takes: 0 });
  const lacquer = b.stuff({ ramp: LACQUER, takes: 0 });

  // --- LEGS: long and narrow, bound in linen from the ankle up, a soft shoe with a point
  const [lH, lK, lA] = B.legR;
  for (const S of around.under ? [] : (['L', 'R'] as const)) {
    const left = S === 'L', hip = left ? s.hipL : s.hipR, knee = left ? s.kneeL : s.kneeR, ankle = left ? s.ankleL : s.ankleR, heel = left ? s.heelL : s.heelR, toe = left ? s.toeL : s.toeR;
    const foot = norm(sub(toe, heel)), td = norm(sub(knee, hip)), sd = norm(sub(ankle, knee)), tf = sq(foot, td), ts = norm(cross(td, tf)), sf = sq(foot, sd), ss = norm(cross(sd, sf));
    b.loft(`thigh${S}`, suit, [[-0.05, lH + 0.5], [0.4, lH + 0.6], [0.98, lK + 0.6]].map(([t, r]) => ring(lerp3(hip, knee, t), mul(tf, r), mul(ts, r), 6)), { cap: [true, true] });
    const shin = (t: number, r: number, calf: number): V3[] => ring(at3(lerp3(knee, ankle, t), sf, -calf), mul(sf, r), mul(ss, r * 0.95), 6);
    b.loft(`shin${S}`, suit, [shin(-0.06, lK + 0.7, 0), shin(0.3, lK + 0.8, 0.7), shin(0.62, lA + 0.9, 0.3)], { cap: [true, true] });
    b.loft(`bind${S}`, boot, [shin(0.5, lA + 1.3, 0.4), shin(0.78, lA + 1.0, 0), shin(1.04, lA + 1.0, 0)], { cap: [true, true] });
    const fu0 = norm(sub([0, 0, 1], mul(foot, foot[2])), [0, 0, 1]), fs = norm(cross(fu0, foot)), L = len(sub(toe, heel)), sole = add(heel, mul(fu0, -Math.min(1, Math.max(0, heel[2]))));
    const row = (x: number, w: number, hi: number): V3[] => [[-1, 0], [-0.75, 0.7], [0, 1], [0.75, 0.7], [1, 0]].map(([l, z]) => floor(at3(at3(sole, foot, x), fs, l * w, fu0, z * hi), 0.02));
    b.loft(`foot${S}`, boot, [row(-1.2, 1.5, 2.8), row(L * 0.3, 2.1, 4.4), row(L * 0.75, 2.4, 2.8), row(L + 1.0, 1.4, 1.5), row(L + 2.6, 0.4, 0.9)], { cap: [true, true] });
  }

  // --- THE TRUNK: one narrow coat of the suit, crossed over the breast, a broad sash of jade wound at the waist (the only colour on him when he is still)
  const up = (p: V3, u: number, x: V3, a: number, y: V3, w: number): V3[] => ring(at3(p, cu, u), mul(x, a), mul(y, w), 8, undefined, 22.5);
  b.loft('trunk', suit, [up(s.neck, -0.4, cf, 2.6, cl, 3.2), up(s.neck, -3.2, cf, B.ribDeep + 0.9, cl, B.shoulderHalf * 0.95), up(s.ribs, 1.4, cf, B.ribDeep + 1.0, cl, B.ribHalf + 1.0),
    ring(at3(s.waist, hu, 1.6), mul(norm(add(cf, hf)), B.waistDeep + 0.9), mul(norm(add(cl, hl)), B.waistHalf + 0.9), 8, undefined, 22.5), ring(s.pelvis, mul(hf, B.pelvisDeep + 1.1), mul(hl, B.pelvisHalf + 0.9), 8, undefined, 22.5),
    ring(at3(mid(s.hipL, s.hipR), hu, -2.6), mul(hf, B.pelvisDeep * 0.8), mul(hl, B.pelvisHalf * 0.8), 8, undefined, 22.5)], { cap: [true, true] });
  b.loft('sash', jade, [[3.4, 0.9], [3.0, 1.7], [-0.6, 1.8], [-1.2, 1.0]].map(([u, o]) => ring(at3(s.waist, hu, u - 1.4), mul(hf, B.waistDeep + o), mul(hl, B.waistHalf + o), 8, undefined, 22.5)), { dk: () => -0.1 });

  // --- THE ARMS: the suit to the elbow, linen wound from there to the knuckles; a narrow hand shut round the grip
  const [aS, aE, aW] = B.armR, way = { L: heading(q.pAz, q.pEl), R: heading(q.wAz, q.wEl) };
  const point = { r: s.handR, l: s.handL };
  for (const S of around.within ? [] : (['L', 'R'] as const)) {
    const left = S === 'L', sh = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, hand = left ? s.handL : s.handR, outS = mul(cl, left ? 1 : -1);
    const ud = norm(sub(el, sh), [0, 0, -1]), fd = norm(sub(hand, el), cf);
    let bend = sub(ud, fd);
    bend = len(bend) > 0.15 ? norm(bend) : mul(cf, -1);
    const uf = sq(bend, ud), us = norm(cross(ud, uf));
    b.ball(`cap${S}`, hood, at3(sh, outS, -0.2), mul(cf, aS + 1.0), mul(outS, aS + 0.8), mul(cu, aS + 0.7), 3, 6);
    b.loft(`upper${S}`, boot, [[0, aS + 0.5], [0.5, aS + 0.5], [1, aE + 0.6]].map(([t, r]) => ring(lerp3(sh, el, t), mul(uf, r), mul(us, r), 6)), { cap: [true, true] });
    const vv = sq(bend, fd), vs = norm(cross(fd, vv)), fore = (t: number, r: number): V3[] => ring(lerp3(el, hand, t), mul(vv, r), mul(vs, r), 6);
    b.loft(`fore${S}`, linen, [fore(-0.04, aE + 0.6), fore(0.35, aE + 0.9), fore(0.86, aW + 0.5)], { cap: [true, true] });
    const g = way[S], empty = around.empty?.[left ? 0 : 1] ?? false;
    if (around.open?.[left ? 0 : 1]) {
      // (an open hand: a flat palm, the fingers a little spread, the thumb off it)
      const n = sq(g, fd), a = norm(cross(fd, n)), palm = (u: number, w: number, t: number): V3[] => [at3(at3(hand, fd, u), a, w, n, t), at3(at3(hand, fd, u), a, -w, n, t), at3(at3(hand, fd, u), a, -w, n, -t), at3(at3(hand, fd, u), a, w, n, -t)];
      b.loft(`fist${S}`, linen, [palm(-1.6, 1.4, 0.9), palm(0.8, 2.2, 0.9), palm(3.0, 2.0, 0.7)], { cap: [true, true] });
      for (const i of [-1, 0, 1]) b.loft(`fist${S}`, linen, [2.6, 6.2].map((u, k) => ring(at3(at3(hand, fd, u), a, i * (1.4 + k * 1.1), n, k * 0.8), mul(a, 0.85), mul(n, 0.7), 4)), { cap: [true, true] });
      b.loft(`fist${S}`, linen, [ring(at3(hand, a, 1.8), mul(fd, 0.9), mul(n, 0.8), 4), ring(at3(at3(hand, a, 3.9), fd, 2.0, n, 1.0), mul(fd, 0.7), mul(n, 0.6), 4)], { cap: [true, true] });
    } else {
      const reach = sq(fd, g), over = norm(cross(g, reach)), bh = dot(over, sub(hand, s.ribs)) >= 0 ? over : mul(over, -1);
      const F = [[-2.2, 1.0], [-0.3, 2.0], [1.3, 2.0], [2.3, 0.7], [2.0, -1.5], [0.1, -1.9]] as const;
      b.loft(`fist${S}`, linen, [-2.1, 2.1].map((w) => F.map(([x, o]) => at3(hand, reach, x, bh, o, g, w))), { cap: [true, true], dk: (_, j) => (j === 1 ? 0.16 : j === 2 ? 0 : -0.1) });
    }
    if (!empty) {
      dagger(b, `dag${S}`, steel, hilt, hand, g, Math.abs(g[2]) > 0.96 ? bend : [0, 0, 1]);
      point[left ? 'l' : 'r'] = at3(hand, g, 20.5);
    }
  }
  around.loose?.forEach((d, i) => dagger(b, `air${i}`, steel, hilt, d.at, d.way, st.eye[2] > 0.99 ? [1, 0, 0] : cross(d.way, st.eye), d.long ?? 1, d.stuck ?? 0));

  // --- THE CLOAK
  const C = around.cloth;
  b.loft('cloak', cloak, [rootsOf(s, 0).map((_, j) => lerp3(C[0][j], s.neck, 0.55)), ...C].map((r) => r.slice()), { open: true, back: jade });
  // (its collar: turned up at the nape, a soft roll that hides where hood and cloak meet)
  b.loft('collar', hood, [ring(at3(s.neck, cu, -1.6), mul(cf, 4.4), mul(cl, B.shoulderHalf * 0.8), 9), ring(at3(s.neck, cu, 0.2), mul(cf, 3.9), mul(cl, 4.5), 9), ring(at3(s.neck, cu, 1.8), mul(cf, 2.4), mul(cl, 2.8), 9)]);

  // --- THE HOOD: open before, deep at the sides, its soft point hanging down behind (it never stands up)
  const R = B.headR, H = (x: number, w: number, hi: number, lo: number, drop = 0): V3[] => {
    const c = at3(at3(s.head, ff, x * R[0]), fu, -drop);
    return [[0, hi], [0.62, hi * 0.78], [1, hi * 0.12], [0.94, -lo * 0.55], [0.5, -lo], [-0.5, -lo], [-0.94, -lo * 0.55], [-1, hi * 0.12], [-0.62, hi * 0.78]].map(([l, u]) => at3(c, fl, l * w, fu, u));
  };
  b.loft('hood', hood, [H(0.3, R[1] * 1.2, R[2] * 1.12, R[2] * 1.0), H(0.42, R[1] * 1.42, R[2] * 1.3, R[2] * 1.15), H(-0.1, R[1] * 1.5, R[2] * 1.32, R[2] * 1.2), H(-0.75, R[1] * 1.22, R[2] * 0.98, R[2] * 1.15), H(-1.25, R[1] * 0.7, R[2] * 0.3, R[2] * 0.9, 1.2), H(-1.45, 0.9, 0.7, 1.4, 5.0)], { cap: [false, true] });
  {
    const r = H(0.25, R[1] * 1.3, R[2] * 1.2, R[2] * 1.05), c = at3(s.head, ff, 0.2 * R[0]);
    r.forEach((p, j) => b.tri('dark', ink, c, p, r[(j + 1) % r.length]));
  }
  // --- THE MASK
  {
    const m = around.mask, c = m?.at ?? at3(s.head, ff, 0.14 * R[0]);
    let F = m?.f ?? ff, L = m?.l ?? fl, U = m?.u ?? fu;
    if (m) {
      // (rolling it shows its face to whoever looks, wherever he stands; then it lies down on its back, tipped a little against the floor)
      const e = norm([st.eye[0], st.eye[1], 0]), right: V3 = [-e[1], e[0], 0], turn = m.turn ?? 0, k = 0.62 * (m.flat ?? 0);
      const up: V3 = norm([-e[0] * k, -e[1] * k, 1 - k]);
      F = norm(add(mul(e, 1 - k), [0, 0, k]));
      const u1 = sq(up, F), l1 = norm(cross(u1, F));
      void right;
      L = add(mul(l1, Math.cos(turn)), mul(u1, Math.sin(turn)));
      U = add(mul(l1, -Math.sin(turn)), mul(u1, Math.cos(turn)));
    }
    const face = b.stuff({
      ramp: MASK, gain: 1.35, lift: 0.16, steps: [1, 2, 2, 3, 4, 5, 5], least: 1, takes: 0,
      paint: (_u, _v, t, p) => {
        const d = sub(p, c), x = dot(d, L) / (R[1] * 1.28), y = dot(d, U) / R[2], a = Math.abs(x);
        // (the eyes: two long slits that rise to the outside)
        if (a > 0.17 && a < 0.8 && Math.abs(y - (0.47 + 0.34 * (a - 0.45))) < 0.13) return [ink, 0];
        if (y > 0.22 - 0.1 * (1 - a)) return 0;
        const lo = -0.92 + 0.8 * x * x;
        for (let k = 0; k <= 8; k++) { const w = 0.38 + 0.085 * k, th = (0.25 + 0.05 * k) * (1.08 - (x / (w + 0.14)) ** 2); if (a <= w && y >= lo - 0.03 && y <= lo + Math.max(0.2, th)) { smile(p, k, false); break; } }
        return [lacquer, t > 3 ? 2 : 1];
      },
    });
    const row = (y: number, w: number, f: number): V3[] => [[-1, 0.12], [-0.72, 0.68], [0, 1], [0.72, 0.68], [1, 0.12]].map(([l, x]) => at3(at3(c, U, y * R[2]), L, l * w * R[1] * 1.28, F, x * f * R[0] * 1.12));
    b.loft('mask', face, [row(0.98, 0.62, 0.72), row(0.45, 0.98, 0.98), row(-0.15, 1.0, 1.04), row(-0.62, 0.8, 1.0), row(-1.02, 0.34, 0.86)], { open: true });
  }
  if (around.gone) {
    // (torn away from below: whole flat pieces, by where they are)
    const g = around.gone, keep = b.tris.filter((t) => { const z = (t.p[0][2] + t.p[1][2] + t.p[2][2]) / 3; const h = Math.abs(Math.sin(t.g * 12.9 + Math.floor(z / 3) * 78.2) * 43758.5) % 1; return h * 0.6 + z / 90 > g; });
    b.tris.length = 0;
    b.tris.push(...keep);
  }
  for (const ends of around.swept ?? []) sweep(st, [], ends, s.head);
  return { b, st, sheets, point, grins };
}
/** ONE DAGGER ALONE, for the game to throw: `way` by the floor's own ways (x: down the picture to the right, y: down it to the left, z: up). The middle of its grip
 * is the middle of the picture. */
export const LONE = { w: 56, h: 56, ax: 28, ay: 28 };
export function paintDagger(way: V3, stuck = 0, rim: string | null = AS_RIM): Px {
  const st = stage('front', LONE.ax, LONE.ay, LONE), b = new Solid7();
  const steel = b.stuff({ ramp: STEEL, gain: 1.7, lift: 0.14, steps: [2, 2, 3, 3, 5, 5, 6], bold: 1.5, takes: 0 }), hilt = b.stuff({ ramp: HILT, gain: 1.2, lift: 0.04, steps: [1, 1, 2, 3, 4, 5, 5], takes: 0 });
  const w = norm([way[0], -way[1], way[2]]);
  dagger(b, 'air0', steel, hilt, [0, 0, 0], w, cross(w, st.eye), 1, stuck);
  return paint7(b, st, [], LONE.w, LONE.h, rim).px;
}
/** HIS PAIR for the bag and the ground: crossed, points down, larger than in his hands. */
export const PAIR = { w: 72, h: 72, ax: 36, ay: 24 };
export function paintPair(rim: string | null = AS_RIM): Px {
  const st = stage('front', PAIR.ax, PAIR.ay, PAIR), b = new Solid7();
  const steel = b.stuff({ ramp: STEEL, gain: 1.7, lift: 0.14, steps: [2, 2, 3, 3, 5, 5, 6], takes: 0, whole: 5 }), hilt = b.stuff({ ramp: HILT, gain: 1.2, lift: 0.04, steps: [1, 1, 2, 3, 4, 5, 5], takes: 0 });
  // (across the picture: to its right on the floor is this way)
  const over = norm([1, 1, 0]), toward = norm([st.eye[0], st.eye[1], 0]);
  for (const [i, s] of [1, -1].entries()) {
    const right: V3 = Math.abs(dot(over, toward)) > 0.5 ? norm([1, -1, 0]) : over, w = norm(add(mul(right, -s * 0.62), [0, 0, -1]));
    dagger(b, `air${i}`, steel, hilt, add(mul(right, s * 13), mul(toward, i * 5)), w, right, 2, 0);
  }
  return paint7(b, st, [], PAIR.w, PAIR.h, rim).px;
}
export { solve };
