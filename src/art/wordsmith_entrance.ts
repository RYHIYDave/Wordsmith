// THE WARPED WORDSMITH'S ENTRANCE, HE BENDS YOUR WORD (the bottom of the shaft; played by godot/scripts/boss_cines/wsboss.gd). The man and
// his boar are art/endless_boss.ts's own, nothing of them changed; what is new is how they are posed, his hammer and his tongs, and the
// iron he works on: a small anvil standing out of the horn of his saddle, over the boar's neck, at the height of his breast.
// His staff stands meanwhile in a loop behind him, on his left.
// THE WORD ITSELF IS NOT HERE: it is the hero's own, whichever that is, drawn by the game (boss_cines/wsboss_rune.gd).
//
// THE LIGHT OF THE WORD (`glowOf`): a second picture of every pose, only what the word's light falls on: from how near the eye each dot
// is, which way the skin there faces, and so how much of a light standing at the word it takes. The game lays it over the pose in the
// word's colour, as strong as the word burns: so one painting does for the glow, the blows, the cyan and the pink.
// Nothing of the game imports this file.

import { boarBits, headAt, riderPose, saddleOf, WS_BODY, WS_IRON, wsArm, wsGripHand, wsHead, wsRobe, wsStaff, ASH } from './endless_boss';
import type { BoarPose } from './endless_boss';
import type { Painted, Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { paintBits } from './new_mobs3';
import type { Bit, Put, Shape } from './new_mobs3';
import { Px } from '../engine/px';
import { stage } from './skin';
import type { Sheet, Stage } from './skin';
import { add, cross, lerp3, mul, norm, solve, standing, sub } from './skeleton';
import type { Bones, Skeleton, V3 } from './skeleton';

const D = Math.PI / 180;
const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);

/** WORN IRON: his hammer's, its tongs' and his anvil's: his own iron, its faces beaten bright. */
const STEEL: Ramp = ['#16161e', '#2e2e3a', '#4c4c5a', '#7a7a88', '#b4b2bc'];
const HAFT: Ramp = ['#1c100c', '#38221a', '#5a3a2a', '#7c543c', '#a07452'];

/** One moment of it: the boar, him, and what he holds. Points are on the floor's axes (x the way the boar faces, y to its left, z up). */
export interface Work {
  boar: BoarPose;
  /** What his body does over his seat in the saddle. */
  him: Partial<Bones>;
  /** How far he is up off his seat, forward and up. */
  up?: readonly [number, number];
  /** His right fist, the way the haft runs from it to the head, and the way the head's striking face looks. */
  fist?: V3;
  haft?: V3;
  face?: V3;
  /** His left fist, and where the tongs' jaws are. */
  tongs?: V3;
  jaws?: V3;
  /** How wide the tongs stand open (0 shut on it ... 1). */
  open?: number;
  /** How far the tongs' reins run on behind his fist (6 unless said). */
  reins?: number;
  /** Its eyes, its right and its left: 0 dark (before the word is burnt into it) ... 1 as they burn in the fight. */
  eyes?: readonly [number, number];
  /** His staff in his hand again (else in its loop), his hammer hung away. */
  armed?: boolean;
  /** ... and its tilt forward (degrees; behind him if negative); his tongs still in his left hand, held to `jaws`. */
  staff?: number;
  waved?: boolean;
  /** His anvil folded away (1), as he goes down over the boar's brow. */
  folded?: number;
  /** Both his hands on the tongs (1), the hammer laid by: `fist` is where his right hand holds them. */
  both?: number;
  t?: number;
}
export const HAFT_LONG = 15.5;
/** Half the hammer's head: from face to face, and across. */
export const HEAD = [8, 5.8] as const;

/** Where his anvil's face is, its middle (it stands on the saddle, and goes with the boar), and its own ways. */
export function anvilOf(P: BoarPose): { at: V3; f: V3; l: V3; u: V3 } {
  const s = saddleOf(P);
  return { at: add(s.at, add(mul(s.f, 27), mul(s.u, 10))), f: s.f, l: s.l, u: s.u };
}

/** A BLOCK OF IRON, six flat faces, each lit as one, its edges worn bright and dark. */
function block(put: Put, part: string, c: V3, a: V3, b: V3, d: V3, ramp: Ramp, mark?: (face: number, u: number, v: number, tone: number) => string | null): void {
  const F: [V3, V3, V3][] = [[a, b, d], [mul(a, -1), b, d], [b, a, d], [mul(b, -1), a, d], [d, a, b], [mul(d, -1), a, b]];
  F.forEach(([n, u, v], i) => {
    const lu = len(u), lv = len(v);
    // (the face's own light, whichever way round its two sides were given)
    const flip = cross(u, v);
    const out = flip[0] * n[0] + flip[1] * n[1] + flip[2] * n[2] > 0;
    put(part, 'block', {
      k: 'panel', c: add(c, n), u: out ? u : mul(u, -1), v,
      skin: (p, q, front, tone) => {
        if (!front) return null;
        const x = p / lu, y = q / lv;
        const e = Math.max((Math.abs(x) - 1) * lu, (Math.abs(y) - 1) * lv);
        const k = Math.max(1, tone);
        const m = mark?.(i, x, y, k);
        if (m) return m;
        return ramp[Math.min(4, e > -0.55 ? k + 1 : k)];
      },
    });
  });
}

const GRID_POWER = ['..#..', '#.#.#', '.###.', '..#..', '.###.', '#.#.#', '..#..'];

/** THE HAMMER: a great square head of old iron on a haft of ash, one rune of his cut in its side. */
function hammer(put: Put, g: V3, haft: V3, face: V3): void {
  const d = norm(haft);
  const h = norm(sub(face, mul(d, face[0] * d[0] + face[1] * d[1] + face[2] * d[2])));
  const w = cross(d, h);
  put('haft', 'haft', { k: 'rod', a: add(g, mul(d, -5)), b: add(g, mul(d, HAFT_LONG)), ra: 1.15, rb: 1.0, ramp: HAFT });
  const c = add(g, mul(d, HAFT_LONG));
  const [H, W] = HEAD;
  block(put, 'hammer', c, mul(h, H), mul(d, W), mul(w, W), STEEL, (i, x, y, tone) => {
    // (a band about its neck of darker iron, and on its two broad sides his rune, burning)
    const along = i >= 4 ? x : i >= 2 ? x : 9;
    if (along !== 9 && Math.abs(along) > 0.62 && Math.abs(along) < 0.74) return STEEL[Math.max(0, tone - 2)];
    if (i >= 4) {
      const gx = Math.floor(((i === 4 ? y : -y) * 0.62 + 0.5) * 5), gy = Math.floor((0.5 - x * 0.95) * 7);
      if (GRID_POWER[gy]?.[gx] === '#') return FLAME[1];
    }
    return null;
  });
  // (the haft's end through its eye)
  put('hammer', 'eye', { k: 'rod', a: add(c, mul(d, W)), b: add(c, mul(d, W + 1.4)), ra: 1.3, rb: 1.2, ramp: HAFT });
}

/** THE TONGS: two reins out of his fist, crossing at their rivet, their jaws shut on what lies between. The near jaw is `tongsNear`: it is
 * before the word, the rest behind it. */
export function tongs(put: Put, g: V3, j: V3, eye: V3, open = 0, tail = 6): void {
  const d = norm(sub(j, g));
  const s = norm(cross(d, eye));
  const n = norm(cross(s, d));
  const L = len(sub(j, g));
  const P = (along: number, side: number, near: number): V3 => add(g, add(mul(d, along), add(mul(s, side), mul(n, near))));
  for (const k of [-1, 1]) {
    const part = k > 0 ? 'tongsNear' : 'tongs';
    put('tongs', 'rein', { k: 'rod', a: P(-tail, k * (1.1 + tail * 0.1), 0), b: P(0, k * 0.55, 0), ra: 0.7, rb: 0.75, ramp: STEEL });
    put('tongs', 'rein', { k: 'rod', a: P(0, k * 0.55, 0), b: P(L - 5.6, -k * 0.3, 0), ra: 0.8, rb: 1.0, ramp: STEEL });
    put(part, 'jaw', { k: 'rod', a: P(L - 5.6, -k * 0.3, 0), b: P(L - 2.4, -k * (0.6 + 4.6 * open), k * 2.1 * (1 - open)), ra: 1.1, rb: 1.05, ramp: STEEL });
    put(part, 'jaw', { k: 'rod', a: P(L - 2.4, -k * (0.6 + 4.6 * open), k * 2.1 * (1 - open)), b: P(L + 3.2, -k * (0.2 + 3.4 * open), k * 1.5 * (1 - open)), ra: 1.05, rb: 0.9, ramp: STEEL });
  }
  put('tongs', 'rivet', { k: 'ball', c: P(L - 5.6, 0, 0.6), ax: [[1.5, 0, 0], [0, 1.5, 0], [0, 0, 1.5]], skin: STEEL });
}

function anvil(put: Put, P: BoarPose): void {
  const s = saddleOf(P);
  const A = anvilOf(P);
  const at = (f: number, l: number, u: number): V3 => add(A.at, add(mul(A.f, f), add(mul(A.l, l), mul(A.u, u))));
  // (its stalk: the horn of his saddle grown long, out over the boar's neck)
  const root = add(s.at, add(mul(s.f, 5.2), mul(s.u, 0.5)));
  const knee = add(s.at, add(mul(s.f, 17), mul(s.u, 2.2)));
  put('stalk', 'stalk', { k: 'rod', a: root, b: knee, ra: 2.3, rb: 2.0, ramp: WS_IRON });
  put('stalk', 'stalk', { k: 'rod', a: knee, b: at(0, 0, -5), ra: 2.0, rb: 2.2, ramp: WS_IRON });
  put('stalk', 'stalk', { k: 'ball', c: knee, ax: [[2.3, 0, 0], [0, 2.3, 0], [0, 0, 2.3]], skin: WS_IRON });
  block(put, 'anvil', at(0, 0, -5), mul(A.f, 3.0), mul(A.l, 4.0), mul(A.u, 1.6), WS_IRON);
  block(put, 'anvil', at(0, 0, -1.9), mul(A.f, 4.6), mul(A.l, 7.4), mul(A.u, 1.9), STEEL);
  put('anvil', 'horn', { k: 'rod', a: at(0, -7, -1.9), b: at(0, -14.5, -0.9), ra: 2.5, rb: 0.4, ramp: STEEL });
}

/** His bones at a moment. */
export function bonesOf(w: Work): Skeleton {
  const seat = riderPose(w.boar, 0);
  const [uf, uu] = w.up ?? [0, 0];
  const y = w.boar.yaw * D;
  const q = { ...standing(WS_BODY), ...seat, ...w.him } as Bones;
  q.px += uf * Math.cos(y);
  q.py += uf * Math.sin(y);
  q.pz += uu;
  if (w.fist && (!w.armed || w.waved)) [q.rhIn, q.rhx, q.rhy, q.rhz] = [2, ...w.fist];
  if (w.tongs && (!w.armed || w.waved)) [q.lhIn, q.lhx, q.lhy, q.lhz] = [2, ...w.tongs];
  return solve(WS_BODY, q as never);
}

/** Where the hammer's head is. */
export function headOfHammer(w: Work): V3 {
  const s = bonesOf(w);
  return add(add(s.handR, add(mul(s.chest[0], -0.4), mul(s.chest[1], 0.2))), mul(norm(w.haft ?? [0, 1, 0]), HAFT_LONG));
}
/** THE WHOLE OF THEM AS SOLIDS. */
export function workBits(st: Stage, w: Work): Bit[] {
  const bits: Bit[] = [];
  const put: Put = (part, piece, shape) => bits.push({ part, piece, shape });
  const s = bonesOf(w);
  const P = w.boar;
  const t = w.t ?? 0;
  const a = P.yaw * D;
  const lf: V3 = [-Math.sin(a), Math.cos(a), 0];
  const near = st.near(lf) > 0 ? 1 : -1;
  boarBits(P, put, near, st);
  wsRobe(put, s, P.sway, 0, t);
  put('neck', 'neck', { k: 'rod', a: lerp3(s.ribs, s.neck, 0.5), b: lerp3(s.neck, s.head, 0.5), ra: 1.6, rb: 1.3, ramp: ASH });
  wsHead(put, st, s, t, 0);
  if (w.armed) {
    const tilt = w.staff ?? 64 * (P.ride?.cast?.hammer ?? 0);
    if (w.waved) {
      const tw = norm(sub(w.jaws!, s.handL));
      const mine: Bit[] = [];
      wsArm((p, q, sh) => mine.push({ part: p, piece: q, shape: sh }), s, 'L', s.chest[2], 0.32, 1.25);
      for (const b of mine) if (b.part !== 'handL') bits.push(b);
      wsGripHand(put, 'L', s.handL, tw, norm(sub(s.handL, s.elbowL)));
      tongs(put, s.handL, w.jaws!, st.eye, w.open);
    } else wsArm(put, s, 'L', s.chest[2], 0.32, 1.25);
    // (his own staff, in his right hand, as his fight has it)
    const up = norm([0.08 * Math.cos(a) + 0.12 * Math.sin(a), 0.08 * Math.sin(a) - 0.12 * Math.cos(a), 1]);
    wsArm(put, s, 'R', s.chest[2], 1, 0, up);
    wsStaff(put, s, t, tilt);
  } else {
    if (!w.folded) anvil(put, P);
    const jaws = w.jaws ?? anvilOf(P).at;
    const tw = norm(sub(jaws, s.handL));
    const hw = w.both ? tw : norm(w.haft ?? [0, 1, 0]);
    // (his arms, their fists closed round what they hold: the tongs' two reins in his left, the haft in his right)
    wsArm(put, s, 'R', s.chest[2], 1, 0, hw);
    const mine: Bit[] = [];
    wsArm((p, q, sh) => mine.push({ part: p, piece: q, shape: sh }), s, 'L', s.chest[2], 0.32, 1.25);
    for (const b of mine) if (b.part !== 'handL') bits.push(b);
    wsGripHand(put, 'L', s.handL, tw, norm(sub(s.handL, s.elbowL)));
    if (!w.both) hammer(put, add(s.handR, add(mul(s.chest[0], -0.4), mul(s.chest[1], 0.2))), hw, w.face ?? [0, 0, -1]);
    tongs(put, s.handL, jaws, st.eye, w.open, w.reins ?? 6);
    // (his staff, in its iron loop behind him)
    const sd = saddleOf(P);
    // (leaning well back over the boar's haunch: out of the way of his arm, and its burning head low enough to be seen)
    const at = add(sd.at, add(mul(sd.f, -10), add(mul(sd.l, 12), mul(sd.u, 3))));
    wsStaff(put, { ...s, handR: at, hips: [sd.f, sd.l, sd.u] as never }, t, -86);
    put('loop', 'loop', { k: 'rod', a: add(sd.at, add(mul(sd.f, -5), mul(sd.l, 7))), b: at, ra: 0.9, rb: 1.5, ramp: WS_IRON });
  }
  return w.eyes ? dimEyes(bits, P, w.eyes) : bits;
}

/** THE BOAR'S EYES BEFORE THE BRAND: small and dark, only a wet glint in them; each lit in its turn. */
function dimEyes(bits: Bit[], P: BoarPose, lit: readonly [number, number]): Bit[] {
  const H = headAt(P);
  const mid = H.at(8.8, 0, -1);
  let n = 0;
  return bits.filter((b) => {
    if (b.piece !== 'eyeGlow' && b.piece !== 'eyeWisps') return true;
    const p = (b.shape as { p: V3 }).p;
    const d = sub(p, mid);
    return lit[d[0] * H.l[0] + d[1] * H.l[1] + d[2] * H.l[2] < 0 ? 0 : 1] > 0;
  }).map((b) => {
    if (b.part !== 'boarHead' || b.piece !== 'eyes' || b.shape.k !== 'ball') return b;
    if (lit[n++] > 0) return b;
    return { ...b, shape: { ...b.shape, skin: (u: V3) => (u[2] > 0.35 && u[0] > 0 ? '#c8b8b0' : u[2] > -0.2 ? '#3a2622' : '#140c0c') } };
  });
}

/** THE SAME, `K` TIMES AS BIG: a close picture painted at its size, its grain (the wool's strokes, the rivets) not finer for it. */
export function bigger(bits: ReadonlyArray<Bit>, K: number): Bit[] {
  if (K === 1) return [...bits];
  const m = (v: V3): V3 => mul(v, K);
  const G = 1 + (K - 1) * 0.6;
  const skinOf = (sk: unknown): never => (typeof sk === 'function' ? ((u: V3, tone: number, x: number, y: number) => (sk as (u: V3, tone: number, x: number, y: number) => string | null)(u, tone, Math.floor(x / G), Math.floor(y / G))) : sk) as never;
  const one = (b: Bit): Bit => {
    const s = b.shape;
    let o: Shape;
    if (s.k === 'rod') o = { ...s, a: m(s.a), b: m(s.b), ra: s.ra * K, rb: s.rb * K };
    else if (s.k === 'ball') o = { ...s, c: m(s.c), ax: [m(s.ax[0]), m(s.ax[1]), m(s.ax[2])], skin: skinOf(s.skin) };
    else if (s.k === 'cloth') o = { ...s, rings: s.rings.map((r) => ({ ...r, c: m(r.c), u: m(r.u), v: m(r.v) })) };
    else if (s.k === 'band') o = { ...s, ring: { ...s.ring, c: m(s.ring.c), u: m(s.ring.u), v: m(s.ring.v) }, rows: Math.round(s.rows * K) };
    else if (s.k === 'panel') o = { ...s, c: m(s.c), u: m(s.u), v: m(s.v), skin: (p: number, q: number, f: boolean, tone: number) => s.skin(p / K, q / K, f, tone) };
    else if (s.k === 'thread') o = { ...s, a: m(s.a), b: m(s.b) };
    // (a dot on a skin grows with it: a bead sunk in it)
    else if (s.k === 'dot') o = { k: 'ball', c: m(s.p), ax: [[0.62 * K, 0, 0], [0, 0.62 * K, 0], [0, 0, 0.62 * K]], skin: () => s.c };
    else if (s.k === 'mote') o = { ...s, p: m(s.p), size: Math.max(1, Math.round(s.size * K * 0.8)) };
    else if (s.k === 'glow') o = { ...s, p: m(s.p), r: s.r * K };
    else o = s;
    return { ...b, shape: o };
  };
  return bits.map(one);
}

export interface Canvas { w: number; h: number; ax: number; ay: number }
export interface Lit { px: Px; lights: Painted['lights']; glow: Px; near: Px; at: (p: V3) => readonly [number, number] }

/** WHAT THE WORD'S LIGHT FALLS ON: white, dot for dot, as strong as it falls there. `L`: where the word is; `reach`: how far off its light is half. */
function glowOf(st: Stage, px: Px, ids: Int16Array, sheets: Sheet[], K: number, can: Canvas, L: V3, reach: number): Px {
  const W = px.w, H = px.h;
  const z = new Float32Array(W * H).fill(NaN);
  for (let k = 0; k < W * H; k++) {
    if (ids[k] < 0) continue;
    const s = sheets[ids[k]];
    z[k] = Number.isNaN(s.z[k]) ? s.near : s.z[k];
  }
  return glowFrom(st, px, ids, z, K, can, L, reach);
}
/** The same, from how near each dot is (`z`, not a number: nothing there) and whose it is (`ids`). */
export function glowFrom(st: Stage, px: Px, ids: ArrayLike<number>, z: Float32Array, K: number, can: Canvas, L: V3, reach: number): Px {
  const W = px.w, H = px.h;
  const out = new Px(W, H);
  const [bx, by, bz] = [st.back[0], st.back[1], st.back[2]];
  const pt = (x: number, y: number, n: number): V3 => {
    const p = x + 0.5 - can.ax, q = y + 0.5 - can.ay;
    return [bx[0] * p + bx[1] * q + bx[2] * n, by[0] * p + by[1] * q + by[2] * n, bz[0] * p + bz[1] * q + bz[2] * n];
  };
  const LK = mul(L, K);
  const eye = st.eye;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x;
    if (Number.isNaN(z[k])) continue;
    const i = k * 4;
    // (which way the skin faces: from the dots either side of it on the same part)
    const g = (dx: number, dy: number): number => {
      let sum = 0, n = 0;
      for (const r of [1, 2]) for (const sg of [-1, 1]) {
        const xx = x + dx * r * sg, yy = y + dy * r * sg;
        if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        const j = yy * W + xx;
        if (ids[j] !== ids[k] || Math.abs(z[j] - z[k]) > 5 * r) continue;
        sum += ((z[j] - z[k]) * sg) / r;
        n++;
      }
      return n ? sum / n : 0;
    };
    const p = pt(x, y, z[k]);
    const dx = sub(pt(x + 1, y, z[k] + g(1, 0)), p);
    const dy = sub(pt(x, y + 1, z[k] + g(0, 1)), p);
    let n = norm(cross(dx, dy), eye);
    if (n[0] * eye[0] + n[1] * eye[1] + n[2] * eye[2] < 0) n = mul(n, -1);
    const to = sub(LK, p);
    const far = len(to) / K;
    const u = mul(to, 1 / Math.max(1e-6, len(to)));
    const nl = n[0] * u[0] + n[1] * u[1] + n[2] * u[2];
    // (round the edge of a thing a little of it still comes)
    const v = Math.max(0, (nl + 0.25) / 1.25) / (1 + (far / reach) * (far / reach));
    // (in five steps, as his own skin's tones are)
    const step = v > 0.62 ? 1 : v > 0.4 ? 0.72 : v > 0.24 ? 0.48 : v > 0.13 ? 0.28 : v > 0.065 ? 0.13 : 0;
    if (step <= 0) continue;
    // (the darker the thing, the less of it; never none, or black iron would not show)
    const lum = (0.3 * px.d[i] + 0.59 * px.d[i + 1] + 0.11 * px.d[i + 2]) / 255;
    const c = Math.round(255 * step * Math.min(1, 0.16 + 1.15 * lum));
    out.d[i] = out.d[i + 1] = out.d[i + 2] = c;
    out.d[i + 3] = 255;
  }
  return out;
}

/** THEM PAINTED: `view` degrees round from the game's front; `K` times their size in the fight; the word at `L`. */
export function paintWork(w: Work, view: number, K: number, can: Canvas, L: V3, reach = 26): Lit {
  const raw = stage(view === 0 ? 'front' : (`turn${view}` as never), can.ax, can.ay, can);
  const sheets: Sheet[] = [];
  const st: Stage = { ...raw, part: (q) => { const p = raw.part(q); sheets.push(p); return p; } };
  const all = bigger(workBits(st, w), K);
  const before = all.filter((b) => b.part === 'tongsNear');
  const lights = paintBits(st, all.filter((b) => b.part !== 'tongsNear'), mul([0, 0, 60], K));
  let ids = new Int16Array(0);
  const px = st.whole(ENEMY_RIM, (x) => (ids = x.slice()));
  const glow = glowOf(st, px, ids, sheets, K, can, L, reach);
  const st2 = stage(view === 0 ? 'front' : (`turn${view}` as never), can.ax, can.ay, can);
  paintBits(st2, before, mul([0, 0, 60], K));
  const near = st2.whole(null);
  return { px, lights, glow, near, at: (p) => st2.at(mul(p, K)) as readonly [number, number] };
}
