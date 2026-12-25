// THE PAIR'S ENTRANCE, PAINTED (floor 13; played by godot/scripts/boss_cines/scraper.gd, baked by tools/bake_pair_entrance.ts): YOU ARE DRAWN,
// AND SCRAPED OUT. Nothing of the game's own pictures is touched: the two of them are their own solids (art/quill.ts quillBits, art/scraper.ts
// scraperBits), put in poses of their own; new here are the sheet of wet pulp on the stones, the line (art/pair_portraits.ts), the gouges, the
// broken floor and the shavings.
//
// TWO MEASURES. A DOT: a picture's pixel, a world unit of the game (64 by 32 to a tile). A LENGTH: the figures' own (39.19 to a tile), in the
// scene's axes: X across the screen to the right, Y over the floor toward the eye, Z up.
import { Px } from '../engine/px';
import { hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { paintBits } from './new_mobs3';
import type { Bit, PanelSkin } from './new_mobs3';
import { stage } from './skin';
import type { Ramp } from './kit';
import type { V3 } from './skeleton';
import { INK, PULPG, SODDEN, leafSkin } from './pair_skins';
import { spun } from './warrior_up';
import * as Q from './quill';
import type { QlPose } from './quill';
import * as R from './scraper';
import type { SrPose } from './scraper';
import { lineOf } from './pair_portraits';
import type { HeroOf, InkDot } from './pair_portraits';

export interface Held {
  px: Px;
  ax: number;
  ay: number;
}
const D = Math.PI / 180;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => mul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));
const lerpV = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const sm = (v: number): number => {
  const k = Math.max(0, Math.min(1, v));
  return k * k * (3 - 2 * k);
};
/** Smooth noise, about 0 to 1, its lumps `size` dots. */
export function lumps(x: number, y: number, size: number, seed: number): number {
  const u = x / size;
  const v = y / size;
  const i = Math.floor(u);
  const j = Math.floor(v);
  const a = sm(u - i);
  const b = sm(v - j);
  const h = (p: number, q: number): number => hash(i + p + 300, j + q + 300, seed);
  return (h(0, 0) * (1 - a) + h(1, 0) * a) * (1 - b) + (h(0, 1) * (1 - a) + h(1, 1) * a) * b;
}

// ---------------------------------------------------------------------------------------------
// THE FLOOR: every picture of it is FLOOR.w by FLOOR.h, its middle (where the drawing's middle lies) at FLOOR.ax, FLOOR.ay.

export const FLOOR = { w: 560, h: 340, ax: 280, ay: 170 } as const;
/** The drawing: a dot of the sheet it is said on, in the floor's dots; how much of its height it keeps, lying there. (True to the floor a drawing
 *  is half as high as it is wide; it is drawn against the slant, longer than it should be, so that from where we stand it looks right.) */
export const INKED = { k: 1.4, flat: 0.7, mid: [100, 94] } as const;
export const toFloor = (x: number, y: number): [number, number] => [(x - INKED.mid[0]) * INKED.k, (y - INKED.mid[1]) * INKED.k * INKED.flat];

/** Wet pulp, thin over the stones: pale, the light of the sky lying in it. */
export const PULPW: Ramp = ['#5b584f', '#77736a', '#969186', '#b0ab9d', '#cbc6b6'];

/** How deep the pulp lies at a dot of the floor (0 none, 1 whole). */
export function depthAt(x: number, y: number): number {
  const a = Math.atan2(y * 1.6, x);
  const edge = 1 + 0.07 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 7 + 2.4) + 0.1 * (lumps(x, y * 2, 26, 61) - 0.5);
  const r = Math.hypot(x / 238, y / 146);
  return Math.max(0, Math.min(1, (edge - r) * 9));
}
/** THE WET SHEET: pulp run out thin over the slates. Its edge a low wet lip; where it is thin the courses of the stones still show in it; long
 *  flat gleams where the sky lies in it; a grey breath of old ink in it here and there, nothing that can be read. */
export function pulpSheet(): Held {
  const px = new Px(FLOOR.w, FLOOR.h);
  for (let j = 0; j < FLOOR.h; j++) {
    for (let i = 0; i < FLOOR.w; i++) {
      const x = i - FLOOR.ax;
      const y = j - FLOOR.ay;
      const d = depthAt(x, y);
      if (d <= 0) continue;
      let t = 2.75 + 1.0 * (lumps(x, y * 2.2, 40, 62) - 0.5) + 0.5 * (lumps(x, y * 2, 9, 63) - 0.5);
      // (the slates' courses under it)
      const course = Math.floor(j / 5);
      if (d < 1 || lumps(x, y * 2, 30, 64) > 0.66) if (j % 5 === 0 || (i + (course % 2) * 5) % 10 === 0) t -= 0.55;
      // (old ink gone grey in it)
      if (lumps(x, y * 3, 22, 65) > 0.74) t -= 0.55;
      // (the sky in it)
      const g = lumps(x * 0.35 + y * 0.6, y * 3.2, 11, 66);
      if (g > 0.77 && d >= 1) t += 0.95;
      // (its lip: dark under it toward us, a light along its top)
      if (d < 0.32) t = y > 0 ? 0.7 : 1.4;
      else if (d < 0.62) t = y > 0 ? 3.2 : 3.6;
      const c = PULPW[Math.max(0, Math.min(4, Math.round(t)))];
      px.set(i, j, c);
    }
  }
  return { px, ax: FLOOR.ax, ay: FLOOR.ay };
}

export interface Rake {
  /** Its way over the floor (dots, from the drawing's middle), and half its breadth. */
  pts: [number, number][];
  r: number;
  seed: number;
}
/** How deep in a gouge a dot is (0 out of them all, up to 1 at the middle of one), and which side of its middle (+ toward the lower right). */
export function gougeAt(rakes: readonly Rake[], x: number, y: number): { k: number; side: number; lip: boolean } {
  let k = 0;
  let side = 0;
  let lip = false;
  for (const g of rakes) {
    let best = Infinity;
    let sd = 0;
    let end = 0;
    for (let i = 0; i + 1 < g.pts.length; i++) {
      const [ax, ay] = g.pts[i];
      const [bx, by] = g.pts[i + 1];
      const l2 = (bx - ax) ** 2 + ((by - ay) * 1.7) ** 2 || 1;
      const u = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay) * 2.89) / l2));
      const dx = x - (ax + (bx - ax) * u);
      const dy = (y - (ay + (by - ay) * u)) * 1.7;
      const d = Math.hypot(dx, dy);
      if (d < best) {
        best = d;
        sd = dx * 0.5 + dy;
        end = (i + u) / (g.pts.length - 1);
      }
    }
    const r = g.r * (0.55 + 0.45 * Math.min(1, end * 5)) * (0.82 + 0.36 * lumps(x, y * 1.7, 5, g.seed));
    if (best < r && 1 - best / r >= k) {
      k = Math.max(0.01, 1 - best / r);
      side = sd / r;
    } else if (best < r + 2.6 && k === 0) {
      lip = true;
      side = sd / r;
    }
  }
  return { k, side, lip };
}
/** THE LINE, wet: laid on the floor as far as `upto` of its whole length (0 to 1); torn away where the gouges run. */
export function inkLine(who: HeroOf, upto = 1, rakes: readonly Rake[] = []): Held {
  const px = new Px(FLOOR.w, FLOOR.h);
  const near = new Float32Array(FLOOR.w * FLOOR.h).fill(9);
  const line = lineOf(who, 0.35, INKED.flat);
  for (const q of line) {
    if (q.s > upto) break;
    const cx = (q.x - INKED.mid[0]) * INKED.k + FLOOR.ax;
    const cy = (q.y - INKED.mid[1] * INKED.flat) * INKED.k + FLOOR.ay;
    const r = Math.max(0.75, q.r * INKED.k * 1.12);
    // (still running at the nib: broader, wetter)
    const wet = r * (1 + 0.35 * Math.max(0, 1 - (upto - q.s) * 60));
    for (let j = Math.floor(cy - wet - 1); j <= cy + wet + 1; j++) {
      for (let i = Math.floor(cx - wet - 1); i <= cx + wet + 1; i++) {
        if (i < 0 || j < 0 || i >= FLOOR.w || j >= FLOOR.h) continue;
        const d = Math.hypot(i + 0.5 - cx, j + 0.5 - cy) / wet;
        if (d > 1) continue;
        const at = j * FLOOR.w + i;
        // (the wet light along the line's upper left, broken)
        const lit = -(i + 0.5 - cx) * 0.5 - (j + 0.5 - cy) * 0.86;
        const v = r > 1.7 && lit > 0.05 * r && lit < 0.62 * r && lumps(i, j, 7, 67) > 0.42 ? (lumps(i, j, 9, 68) > 0.66 ? 4 : 3) : d > 0.8 ? 1 : 0;
        if (d < near[at] - 0.15 || near[at] > 1) {
          near[at] = d;
          px.set(i, j, [INK[1], INK[1], INK[2], '#454258', '#a9aebf'][v]);
        }
      }
    }
  }
  if (rakes.length)
    for (let j = 0; j < FLOOR.h; j++)
      for (let i = 0; i < FLOOR.w; i++) {
        const at = (j * FLOOR.w + i) * 4;
        if (!px.d[at + 3]) continue;
        const g = gougeAt(rakes, i - FLOOR.ax, j - FLOOR.ay);
        if (g.k > 0 || g.lip) px.d[at + 3] = 0;
      }
  return { px, ax: FLOOR.ax, ay: FLOOR.ay };
}
/** A gouge's colour at a dot (null, none of it there). */
function gougeColour(g: { k: number; side: number; lip: boolean }, x: number, y: number): string | null {
  if (g.k > 0) {
    const n = lumps(x, y * 1.7, 3, 71);
    return g.side < -0.45 ? '#3a3734' : g.side > 0.4 ? '#d6d1c0' : n > 0.62 ? '#a7a294' : n > 0.28 ? '#8e897c' : '#6f6b61';
  }
  if (!g.lip) return null;
  const n = lumps(x, y * 1.7, 3.4, 72);
  return n <= 0.34 ? null : g.side < 0 ? (n > 0.6 ? '#dcd7c7' : PULPW[4]) : n > 0.62 ? PULPW[4] : PULPW[1];
}
/** THE GOUGES: the pulp torn up to its raw pale under side in long furrows, their near wall in the light, their far one dark, the pulp pushed up in crumbs along them. */
export function gouges(rakes: readonly Rake[]): Held {
  const px = new Px(FLOOR.w, FLOOR.h);
  for (let j = 0; j < FLOOR.h; j++)
    for (let i = 0; i < FLOOR.w; i++) {
      const x = i - FLOOR.ax;
      const y = j - FLOOR.ay;
      const c = gougeColour(gougeAt(rakes, x, y), x, y);
      if (c) px.set(i, j, c);
    }
  return { px, ax: FLOOR.ax, ay: FLOOR.ay };
}

/** THE LINE AS THE GAME LAYS IT: in each dot, red: when the nib comes to it (0 to 255 over the last of the line, from `s0` of its length; what was
 *  there before, 0), green: its shade (INK_SHADES), and whether it is there. */
export const INK_SHADES = [INK[1], INK[2], '#454258', '#a9aebf'];
export function inkForGame(who: HeroOf, s0: number): { px: Px; nib: [number, number, number][] } {
  const whole = inkLine(who).px;
  const when = new Uint8Array(FLOOR.w * FLOOR.h).fill(255);
  const nib: [number, number, number][] = [];
  for (const q of lineOf(who, 0.35, INKED.flat)) {
    const v = Math.max(0, Math.min(255, Math.round(((q.s - s0) / (1 - s0)) * 255)));
    const cx = (q.x - INKED.mid[0]) * INKED.k + FLOOR.ax;
    const cy = (q.y - INKED.mid[1] * INKED.flat) * INKED.k + FLOOR.ay;
    if (q.s >= s0 && (nib.length === 0 || q.s - nib[nib.length - 1][0] * (1 - s0) - s0 > (1 - s0) / 90)) nib.push([(q.s - s0) / (1 - s0), cx - FLOOR.ax, cy - FLOOR.ay]);
    const r = Math.max(0.75, q.r * INKED.k * 1.12) + 0.6;
    for (let j = Math.floor(cy - r); j <= cy + r; j++)
      for (let i = Math.floor(cx - r); i <= cx + r; i++) {
        if (i < 0 || j < 0 || i >= FLOOR.w || j >= FLOOR.h || Math.hypot(i + 0.5 - cx, j + 0.5 - cy) > r) continue;
        const at = j * FLOOR.w + i;
        if (v < when[at]) when[at] = v;
      }
  }
  const px = new Px(FLOOR.w, FLOOR.h);
  const shades = INK_SHADES.map((c) => parseInt(c.slice(1, 3), 16));
  for (let at = 0; at < when.length; at++) {
    if (!whole.d[at * 4 + 3]) continue;
    const g = shades.indexOf(whole.d[at * 4]);
    px.d.set([when[at], Math.max(0, g) * 80, 0, 255], at * 4);
  }
  return { px, nib };
}

// ---------------------------------------------------------------------------------------------
// THE TWO OF THEM

export const CAN = { w: 620, h: 460, ax: 310, ay: 300 } as const;
/** Which way it faces: degrees from straight at us, to the screen's left. */
export const facing = (left: number): number => -45 - left;

/** Solids turned about the up (degrees) and made `k` as big, about their floor point: so that the painter sees them as they stand. */
function turnedBits(bits: readonly Bit[], deg: number, k = 1): Bit[] {
  const w = (p: V3): V3 => mul(spun(p, deg), k);
  const t = (v: V3): V3 => spun(v, deg);
  return bits.map(({ part, piece, shape: q }): Bit => {
    switch (q.k) {
      case 'rod':
        return { part, piece, shape: { ...q, a: w(q.a), b: w(q.b), ra: q.ra * k, rb: q.rb * k } };
      case 'ball':
        return { part, piece, shape: { ...q, c: w(q.c), ax: [w(q.ax[0]), w(q.ax[1]), w(q.ax[2])] } };
      case 'panel': {
        const skin = q.skin;
        return { part, piece, shape: { ...q, c: w(q.c), u: w(q.u), v: w(q.v), skin: (a: number, b: number, f: boolean, tone: number): string | null => skin(a / k, b / k, f, tone) } };
      }
      case 'dot':
        return { part, piece, shape: { ...q, p: w(q.p), facing: t(q.facing) } };
      case 'mote':
        return { part, piece, shape: { ...q, p: w(q.p) } };
      case 'glow':
        return { part, piece, shape: { ...q, p: w(q.p), r: q.r * k } };
      default:
        throw new Error(`no turning a ${q.k}`);
    }
  });
}
function painted(bits: readonly Bit[], turn: number, ref: V3, rim: string | null = ENEMY_RIM, k = 1): { px: Px; lights: { x: number; y: number; r: number; color: string; a: number }[] } {
  const st = stage('front', CAN.ax, CAN.ay, CAN);
  const lights = paintBits(st, turnedBits(bits, facing(turn), k), mul(spun(ref, facing(turn)), k));
  return { px: st.whole(rim), lights: lights as never };
}
const bitsOf = <P>(f: (P: P, put: (part: string, piece: string, shape: Bit['shape']) => void) => void, P: P): Bit[] => {
  const out: Bit[] = [];
  f(P, (part, piece, shape) => out.push({ part, piece, shape }));
  return out;
};
/** A point of the world in its own frame (worldOf, the other way). */
function ownOf(P: SrPose, p: V3): V3 {
  const o = R.worldOf(P, [0, 0, 0]);
  const v = sub(p, o);
  const ax = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as V3[]).map((e) => sub(R.worldOf(P, e), o));
  return [dot(v, ax[0]), dot(v, ax[1]), dot(v, ax[2])];
}
const ownWay = (P: SrPose, v: V3): V3 => sub(ownOf(P, v), ownOf(P, [0, 0, 0]));

/** THE HERON WRITES: bent over its line, its neck an arch, its nib straight down on the floor and never off it; `ph` where it is in its stride. */
export function writing(ph: number): QlPose {
  const W = Q.walkPose(ph * Q.QL_WALK.period);
  const z = 50;
  const pitch = 20;
  const P: QlPose = { ...W, z, pitch, roll: W.roll * 0.5, yaw: 0, headYaw: 0, gape: 0, glint: 0, chips: [], flares: [] };
  // (its neck's joints said over the floor, so that the nib is on it whatever its body does)
  const over: V3[] = [[15, 0, 52], [25, 0, 58], [35.5, 0, 57], [43, 0, 50], [46.5, 0, 41], [47, 0, 31.5]];
  const c = Math.cos(pitch * D);
  const s = Math.sin(pitch * D);
  P.neck = over.map((p, i): V3 => {
    if (i === 0) return [13, 0, 7];
    const v: V3 = [p[0], 0, p[2] - z];
    return [v[0] * c - v[2] * s, 0, v[0] * s + v[2] * c];
  });
  P.headPitch = 60 - pitch;
  return P;
}
/** IT IS DONE: stood back from it on both feet, its neck folded on itself, its breast out, looking down its nib at what it made. */
export function content(): QlPose {
  const P = Q.standPose(0);
  return { ...P, neck: [[13, 0, 7], [19, 0, 13], [17, 0, 20], [10, 0, 25], [8, 0, 32], [13, 0, 38]], headPitch: 30, headYaw: 0, spread: 0.06, chips: [] };
}
/** IT LOOKS AT HIM: drawn up to all its height, its head turned full on him, its nib a little down. */
export function looking(headYaw: number, dip = 14): QlPose {
  const P = Q.standPose(0);
  return { ...P, neck: [[13, 0, 7], [18, 0, 15], [18, 0, 24], [15, 0, 33], [15, 0, 42], [19, 0, 50]], headPitch: dip, headYaw, spread: 0.1, lift: 20, chips: [] };
}
export function heron(P: QlPose, turn: number): Held & { nib: [number, number] } {
  const { px } = painted(bitsOf(Q.quillBits, P), turn, [P.x, P.y, P.z]);
  const n = stage('front', CAN.ax, CAN.ay, CAN).at(spun(Q.nibOf(P), facing(turn)));
  return { px, ax: CAN.ax, ay: CAN.ay, nib: [n[0] - CAN.ax, n[1] - CAN.ay] };
}

/** Pulp running off a point of it: a slack grey string, thick where it leaves, a drop at its end. */
function strand(out: Bit[], part: string, p: V3, long: number, k: number): void {
  const sway: V3 = [(hash(k, 1, 81) - 0.5) * 3, (hash(k, 2, 81) - 0.5) * 3, -long];
  const q = add(p, sway);
  const low = q[2] < 1 ? 1 : q[2];
  const e: V3 = [q[0], q[1], low];
  out.push({ part, piece: `drip${k}`, shape: { k: 'rod', a: p, b: e, ra: 1.9, rb: 0.6, ramp: PULPG } });
  out.push({ part, piece: `drop${k}`, shape: { k: 'ball', c: e, ax: [[1.3, 0, 0], [0, 1.3, 0], [0, 0, 1.8]], skin: PULPG } });
}
/** A wet page hanging off it: folded over an edge, slack. */
function hung(out: Bit[], part: string, p: V3, w: number, h: number, way: V3, k: number): void {
  const u = norm(way);
  const v = norm([(hash(k, 3, 82) - 0.5) * 0.5, (hash(k, 4, 82) - 0.5) * 0.5, -1]);
  out.push({ part, piece: `page${k}`, shape: { k: 'panel', c: add(p, mul(v, h * 0.85)), u: mul(u, w), v: mul(v, h), skin: leafSkin(900 + k, w, h, SODDEN) } });
}

/** A slab of the floor torn up: a slate of its courses, wet pulp still on its top. */
function slab(out: Bit[], part: string, c: V3, w: number, h: number, thick: number, round: number, tip: number, tipTo: number, k: number): void {
  const turn = (v: V3): V3 => {
    // (turned about the up, then tipped about the level line square to `tipTo`)
    const a = round * D;
    const p: V3 = [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]];
    const ax: V3 = [-Math.sin(tipTo * D), Math.cos(tipTo * D), 0];
    const t = tip * D;
    return add(add(mul(p, Math.cos(t)), mul(cross(ax, p), Math.sin(t))), mul(ax, dot(ax, p) * (1 - Math.cos(t))));
  };
  const top: PanelSkin = (a, b, _f, tone) => {
    const ja = 1.6 * hash(Math.floor((b + 60) / 3), k, 83);
    const jb = 1.6 * hash(Math.floor((a + 60) / 3), k, 84);
    if (Math.abs(a) > w - ja || Math.abs(b) > h - jb) return null;
    if (lumps(a + k * 31, b, 11, 85) > 0.36) return PULPW[Math.max(1, Math.min(4, tone))];
    if (Math.abs((b + 60) % 6) < 0.9) return '#2b2a2c';
    return ['#2b2a2c', '#3c3b3b', '#504f4c', '#66645f', '#7b7871'][tone];
  };
  const side: PanelSkin = (_a, _b, _f, tone) => ['#161517', '#201f21', '#2e2c2d', '#403d3b', '#524e4a'][Math.max(0, tone - 1)];
  const [U, V, N] = [turn([1, 0, 0]), turn([0, 1, 0]), turn([0, 0, 1])];
  const half = thick / 2;
  const face = (n: V3, u: V3, v: V3, skin: PanelSkin): void => {
    out.push({ part, piece: `slab${k}`, shape: { k: 'panel', c: add(c, n), u, v, skin } });
  };
  face(mul(N, half), mul(U, w), mul(V, h), top);
  face(mul(N, -half), mul(U, w), mul(V, h), side);
  face(mul(U, w - 1), mul(V, h - 1), mul(N, half), side);
  face(mul(U, 1 - w), mul(V, h - 1), mul(N, half), side);
  face(mul(V, h - 1), mul(U, w - 1), mul(N, half), side);
  face(mul(V, 1 - h), mul(U, w - 1), mul(N, half), side);
}

/** Laid over: every dot of `top` that is there, on `under`. */
export function over(under: Px, top: Px, dx0 = 0, dy0 = 0): void {
  const dx = Math.round(dx0);
  const dy = Math.round(dy0);
  for (let y = 0; y < top.h; y++)
    for (let x = 0; x < top.w; x++) {
      const i = (y * top.w + x) * 4;
      const a = top.d[i + 3];
      if (!a) continue;
      const X = x + dx;
      const Y = y + dy;
      if (X < 0 || Y < 0 || X >= under.w || Y >= under.h) continue;
      const o = (Y * under.w + X) * 4;
      const b = a / 255;
      const was = under.d[o + 3] / 255;
      const all = b + was * (1 - b);
      for (let c = 0; c < 3; c++) under.d[o + c] = Math.round((top.d[i + c] * b + under.d[o + c] * was * (1 - b)) / all);
      under.d[o + 3] = Math.round(all * 255);
    }
}

// ---------------------------------------------------------------------------------------------
// THE SHAVINGS: the line and the pulp under it, come up off the floor in long curls

export interface Curl {
  /** Where it comes up off the floor, in lengths of the scene (X, Y, Z); the way it runs as it leaves it; the way it rises (it curls over from the one toward the other and round). */
  at: V3;
  way: V3;
  up: V3;
  /** How long the strip is, how broad; how far round it has turned at its end (degrees), most of it near its end, as a plane's shaving; how it lies as it leaves (degrees up). */
  long: number;
  broad: number;
  round: number;
  from?: number;
}
const ACROSS = 1.1547;
const EYE: V3 = [0, Math.cos(30 * D), Math.sin(30 * D)];
export const onScreen = (p: V3): [number, number] => [p[0] * ACROSS, p[1] * 0.5 * ACROSS - p[2]];
const LIGHT = norm([-0.55, 0.25, 0.8]);
/** Curls painted together, each hiding what is behind it: black and wet on the side that was the floor's top, pale raw pulp inside. */
export function shavings(px: Px, ax: number, ay: number, curls: readonly Curl[]): void {
  const z = new Float32Array(px.w * px.h).fill(-1e9);
  const kind = new Int16Array(px.w * px.h);
  curls.forEach((q, n) => {
    const F = norm(q.way);
    const U = norm(sub(q.up, mul(F, dot(q.up, F))));
    // (across the strip)
    const A = cross(F, U);
    const steps = Math.ceil(q.long * 4);
    let c: V3 = q.at;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = ((q.from ?? 0) + q.round * (0.15 * t + 0.85 * t * t * t)) * D;
      const along = add(mul(F, Math.cos(a)), mul(U, Math.sin(a)));
      // (the way its outer side looks: the floor's old top is outside, and it curls up off it)
      const r = add(mul(F, Math.sin(a)), mul(U, -Math.cos(a)));
      c = add(c, mul(along, q.long / steps));
      const ragged = 0.86 + 0.28 * hash(Math.floor(i / 5), n, 112);
      const broad = q.broad * Math.min(1, 0.55 + t * 5, (1 - t) * 6 + 0.1) * ragged;
      const lit = dot(r, LIGHT);
      const out = dot(r, EYE) > 0;
      for (let u = -broad; u <= broad; u += 0.35) {
        // (it slews a little to one side as it goes, so that its rings do not lie on each other)
        const p0 = add(c, mul(A, u + 9 * t * t));
        const p: V3 = [p0[0], p0[1], Math.max(0, p0[2])];
        const [sx, sy] = onScreen(p);
        const x = Math.round(ax + sx);
        const y = Math.round(ay + sy);
        if (x < 0 || y < 0 || x >= px.w || y >= px.h) continue;
        const at = y * px.w + x;
        const near = dot(p, EYE);
        if (near <= z[at]) continue;
        z[at] = near;
        kind[at] = n + 1;
        const edge = Math.abs(u) > broad - 0.8;
        // (the floor's top, black and wet, is on the inside of the roll; outside, the pulp it was torn off with, stained through)
        const torn = lumps(i * 0.5 + 40 * q.long, u * 2, 3, 113);
        px.set(x, y, edge ? (torn > 0.6 ? PULPW[2] : INK[0]) : out ? (lit > 0.8 ? INK[3] : lit > 0.3 || torn > 0.74 ? INK[2] : INK[1]) : lit < -0.82 ? '#a9aebf' : lit < -0.5 ? INK[4] : lit < 0 ? INK[2] : INK[0]);
      }
    }
  });
  // (a dark seam round each)
  const had = kind.slice();
  for (let y = 1; y < px.h - 1; y++)
    for (let x = 1; x < px.w - 1; x++) {
      const at = y * px.w + x;
      if (had[at]) continue;
      if (had[at - 1] || had[at + 1] || had[at - px.w] || had[at + px.w]) px.set(x, y, '#0b0a10');
    }
}

// ---------------------------------------------------------------------------------------------
// ITS TIMES (seconds from the first picture), read by the game too (tools/bake_pair_entrance.ts writes them out)

/** The nib on the last of the line, from S0 of its length to its end; lifted; the drop on the floor; the heron stood back. */
export const S0 = 0.86;
export const WROTE = 2.3;
export const LIFTED = 2.75;
export const DROP = 3.0;
export const BACK = 3.95;
/** Under the head the floor gives; and by its own clock from then: up; the three rakes [from, to]; done. */
export const HEAVE = 4.35;
export const UP = 0.6;
export const RAKES: readonly [number, number][] = [[0.85, 1.1], [1.45, 1.7], [2.15, 2.7]];
export const RAKED = 2.95;
/** The cut to the wide picture; they turn to him; its claws knock, and knock; they stand as their fight has them. */
export const CUT = HEAVE + RAKED;
export const TURN = CUT + 0.4;
export const TURNED_BY = TURN + 0.5;
export const KLAK: readonly [number, number] = [TURNED_BY + 0.2, TURNED_BY + 0.52];
export const SETTLE = KLAK[1] + 0.45;
export const STOOD = SETTLE + 0.4;
export const LONG = STOOD + 0.35;

// ---------------------------------------------------------------------------------------------
// THE GREAT MOMENT: up behind his head, and three rakes down through it

/** Each face's middle, on the sheet as it lies there (pair_portraits.ts TURNED); the floor breaks so far over it (dots). */
const FACE: Record<HeroOf, [number, number]> = { warrior: [72, 44], ranger: [112, 62], mage: [86, 70], warlock: [106, 66], tinkerer: [90, 58], brawler: [90, 50] };
export const holeOf = (who: HeroOf): [number, number] => {
  const [x, y] = toFloor(...FACE[who]);
  return [Math.round(x), Math.round(y - 42)];
};
const RX = 60;
const RY = 19;
/** It comes up at us bigger than it stands (this one shot; its own size from the cut on). */
export const BIG = 1.4;

/** ITS POSE AS IT RAKES, `t` seconds from the floor's giving. The body does it: up out of the hole and back, then its whole fore end thrown down
 *  and forward with each blow; the claws last and furthest, broad side to us, their points in the floor from the blow's start to its end. */
export function rakingAt(t: number): SrPose {
  const S = R.standPose(0.4 + 0.35 * t);
  const [[a0, a1], [b0, b1], [c0, c1]] = RAKES;
  const P: SrPose = {
    ...S,
    x: R.KN(t, [[0, -14], [0.5, -6], [a0, -10], [a1, 4, 'in'], [b0, -10], [b1, 8, 'in'], [c0, -10], [c1, 8], [RAKED, 4]]),
    y: R.KN(t, [[0, 0], [b1, 0], [c0, 20], [c1, -4], [RAKED, -4]]),
    z: R.KN(t, [[0, -46], [0.36, 28, 'out'], [0.6, 22], [a0, 27], [a1, 15, 'in'], [b0, 27], [b1, 14, 'in'], [c0, 28], [c1, 14], [RAKED, 16]]),
    pitch: R.KN(t, [[0, -44], [0.45, -16], [a0, -24], [a1, -2, 'in'], [b0, -24], [b1, 0, 'in'], [c0, -24], [c1, 0], [RAKED, -6]]),
    yaw: R.KN(t, [[0, 0], [b1, 0], [c0, 16], [c1, -8], [RAKED, -6]]),
    roll: 0,
    glint: 0,
    eyes: 1.5,
    stalk: 10,
    chips: [],
    flares: [],
    ants: [[[74, 30], [80, 36], [74, 12], [60, -14]], [[80, 28], [86, 32], [80, 14], [62, -8]]],
  };
  // (its right claw a little behind its left, so that the two are never one machine)
  const hands: V3[] = [];
  const grips: R.Grip[] = [];
  const open: number[] = [];
  for (const side of [1, -1]) {
    const u = t;
    const at: V3 =
      side > 0
        ? R.KV(u, [[0, [24, 14, -44]], [0.3, [38, 58, 58], 'out'], [0.58, [50, 92, 40], 'in'], [a0, [47, 96, 44]], [a1, [53, 30, 30], 'in'], [b0 - 0.05, [58, 88, 56]], [b0, [78, 92, 46]], [b1, [84, 56, 30], 'in'], [c0 - 0.08, [30, 104, 58]], [c0, [12, 118, 44]], [c0 + 0.2, [24, 98, 36], 'lin'], [c0 + 0.32, [48, 80, 32], 'lin'], [c1, [98, 30, 30], 'out'], [RAKED, [98, 28, 30]]])
        : R.KV(u, [[0, [24, 14, -44]], [0.36, [38, 58, 56], 'out'], [0.64, [50, 90, 40], 'in'], [a0, [47, 94, 44]], [a1, [55, 60, 30], 'in'], [b0 - 0.05, [58, 86, 54]], [b0, [80, 90, 46]], [b1, [90, 28, 30], 'in'], [c0 - 0.08, [54, 76, 52]], [c0, [68, 80, 44]], [c1, [72, 58, 30], 'in'], [RAKED, [72, 57, 30]]]);
    const down = R.KN(u, [[0, -0.6], [0.3, -0.35], [0.58, 0.55], [a0, 0.6], [a1, 0.66], [b0 - 0.05, 0.2], [b0, 0.6], [b1, 0.66], [c0 - 0.08, 0.2], [c0, side > 0 ? 0.9 : 0.62], [c1, 0.66], [RAKED, 0.66]]);
    const level = Math.sqrt(1 - down * down);
    const up: V3 = [EYE[1], 0, EYE[2]];
    const fwd = norm(add(mul([0, -side, 0], level), mul([EYE[2], 0, -EYE[1]], down)));
    let hand: V3 = [at[0], side * at[1], at[2]];
    // (from a blow's start to its end its lower point is on the floor)
    const on = RAKES.some(([f, g]) => u >= f - 0.001 && u <= g + 0.001) || u > c1;
    const spread = 0.85 - 0.25 * (on ? 1 : 0);
    const grip = (h: V3): R.Grip => ({ elbow: ownOf(P, [h[0] * 0.5 + 6, side * (Math.abs(h[1]) * 0.6 + 8), Math.max(12, h[2] * 0.5 + 36)]), fwd: ownWay(P, fwd), up: ownWay(P, up) });
    if (on) {
      const inward = norm(cross(mul(up, side), fwd));
      const root = add(hand, mul(fwd, 19 * 0.78));
      const fix = add(add(root, mul(fwd, 26)), mul(inward, 2.2));
      const mov = add(add(root, mul(inward, -3.2)), mul(norm(add(fwd, mul(inward, -0.3 - 1.2 * spread))), 26 * 0.95));
      hand = [hand[0], hand[1], hand[2] + 0.8 - Math.min(fix[2], mov[2])];
    }
    hands.push(ownOf(P, hand));
    grips.push(grip(hand));
    open.push(spread);
  }
  P.hands = [hands[0], hands[1]];
  P.open = [open[0], open[1]];
  P.grip = [grips[0], grips[1]];
  return P;
}
/** Its claws' points over the floor (dots from its floor point): of its left claw, then its right, the fixed finger's and the moving one's. */
export function tipsOf(P: SrPose): [number, number][] {
  const st = stage('front', 0, 0, CAN);
  return bitsOf(R.scraperBits, P)
    .filter((b) => /^(fixed|moving)/.test(b.piece))
    .map((b) => {
      const q = (b.shape as { b: V3 }).b;
      const [x, y] = st.at(mul(spun([q[0], q[1], 0], facing(0)), BIG));
      return [x, y] as [number, number];
    });
}

/** ITS ARMS, SEEN SO NEAR: hoops of old page round them with dark seams between, rags of written paper pasted on, bristles, spines along the
 *  claws, and each finger's inner edge worn to a blade. Laid over its own solids, for this one shot. */
function dressed(bits: readonly Bit[], big = 1): Bit[] {
  const out: Bit[] = bits.slice();
  for (const i of [0, 1]) {
    const part = `arm${i}`;
    const rod = (re: RegExp): { a: V3; b: V3 } => (bits.find((q) => q.part === part && re.test(q.piece)) as Bit).shape as { a: V3; b: V3 };
    const palm = (bits.find((q) => q.part === part && /^palm\d/.test(q.piece)) as Bit).shape as { c: V3; ax: readonly [V3, V3, V3] };
    const { a: sh, b: el } = rod(/^upper/);
    const wr = rod(/^fore/).b;
    const ha = palm.c;
    const hoops = (a: V3, b: V3, n: number, r0: number, r1: number, ink: boolean): void => {
      const f = norm(sub(b, a));
      const s = norm(cross(f, Math.abs(f[2]) > 0.92 ? [1, 0, 0] : [0, 0, 1]));
      const t = cross(s, f);
      const L = Math.hypot(...sub(b, a));
      for (let j = 0; j < n; j++) {
        const k = (j + 0.5) / n;
        const r = (r0 + (r1 - r0) * k) * (0.94 + 0.12 * hash(j + i * 7, 1, 141)) * (0.6 + 0.4 * big);
        const c = lerpV(a, b, k);
        const half = (L / n) * 0.56;
        // (fuller at its fore end, so that each laps the next)
        out.push({ part, piece: `hoop${ink ? 'f' : 'u'}${j}`, shape: { k: 'rod', a: add(c, mul(f, -half)), b: add(c, mul(f, half * 0.8)), ra: r * 0.84, rb: r, ramp: ink ? INK : SODDEN } });
        for (let m = -3; m <= 3; m++) {
          const g = m * 0.42;
          const rim = add(add(c, mul(f, half * 0.95)), add(mul(add(mul(t, Math.cos(g)), mul(s, Math.sin(g))), r * 1.02), [0, 0, 0]));
          out.push({ part, piece: 'seam', shape: { k: 'mote', p: add(rim, [0.8, 0, 0]), c: ink ? '#5c5670' : '#1b1a19', size: 2 } });
        }
        // (a rag of page pasted on every other one)
        if (!ink) {
          const face = norm(add([EYE[1], 0, EYE[2]], mul(t, 0.6)));
          const u = norm(cross(face, f));
          out.push({ part, piece: `rag${j}`, shape: { k: 'panel', c: add(c, mul(face, r * 0.96)), u: mul(f, half * 0.95), v: mul(u, r * 0.8 * (j % 2 ? 1 : 0.7)), skin: leafSkin(940 + j + i * 9, half * 0.95, r * 0.8, j % 2 ? SODDEN : ['#34322e', '#5a564c', '#827c6c', '#a29a86', '#bdb5a0']) } });
        }
        // (bristles, along its under side and its outer one)
        for (let m = 0; m < 3; m++) {
          const g = Math.PI * (0.55 + 0.45 * m) + hash(j * 3 + m, i, 142);
          const o = add(mul(t, Math.cos(g)), mul(s, Math.sin(g)));
          const at = add(add(c, mul(f, (m - 1) * half * 0.5)), mul(o, r * 0.9));
          out.push({ part, piece: 'bristle', shape: { k: 'rod', a: at, b: add(at, add(mul(o, (4.5 + 3 * hash(j, m, 143)) * big), mul(f, -2))), ra: 0.85, rb: 0.3, ramp: ink ? INK : PULPG } });
        }
      }
    };
    hoops(sh, lerpV(sh, el, 0.94), 5, 5.4, 6.0, false);
    hoops(lerpV(el, wr, 0.1), wr, 3, 6.0, 7.2, true);
    // (spines along the claw's back edge)
    const f = norm(palm.ax[0]);
    const inw = norm(palm.ax[1]);
    const up = norm(palm.ax[2]);
    for (let m = 0; m < 5; m++) {
      const k = -0.75 + 0.36 * m;
      const at = add(add(ha, mul(f, 19 * k)), mul(inw, -11 * Math.sqrt(1 - k * k) * 0.94));
      out.push({ part, piece: 'spine', shape: { k: 'rod', a: at, b: add(at, mul(add(mul(inw, -4.6), mul(f, 2.5)), big)), ra: 1.8, rb: 0.4, ramp: INK } });
    }
    // (the blades: a thin worn edge along each finger, toward the other)
    const rods = bits.filter((b) => b.part === part && /^(fixed|moving)/.test(b.piece)).map((b) => b.shape as { a: V3; b: V3 });
    rods.forEach((q, n) => {
      const other = rods[1 - n];
      const along = norm(sub(q.b, q.a));
      const to = sub(lerpV(other.a, other.b, 0.6), lerpV(q.a, q.b, 0.6));
      const toward = norm(sub(to, mul(along, dot(to, along))));
      const L = Math.hypot(...sub(q.b, q.a));
      const wide = 3.1 * big;
      const edge: PanelSkin = (a, b) => {
        // (a: along the finger, b: out from it; worn: nicks in it, thinner to its point)
        const k = (a + L / 2) / L;
        const reach = wide * (1.02 - 0.75 * k) - 1.3 * (hash(Math.floor((a + L) / 2.2), n + i * 2, 144) > 0.72 ? 1 : 0);
        if (b > reach) return null;
        return b > reach - 0.9 ? '#e6eaf2' : b > reach - 2 ? '#9aa2b2' : '#5a6272';
      };
      const mid = add(lerpV(q.a, q.b, 0.5), mul(toward, 2.7 * big));
      out.push({ part, piece: `blade${n}`, shape: { k: 'panel', c: add(add(mid, mul(toward, 0)), mul(up, 0.6)), u: mul(along, L / 2), v: mul(toward, wide), skin: edge } });
    });
  }
  return out;
}
/** THE HOLE, and the floor thrown up round it, `u` 0 whole to 1 broken. With it, `mid`, what is in the hole (cut at its near lip), or nothing. */
export function broken(u: number, inside: Px | null): Px {
  const px = new Px(CAN.w, CAN.h);
  const w = RX * (0.35 + 0.65 * u);
  const h = RY * (0.35 + 0.65 * u);
  for (let y = -RY; y <= RY; y++)
    for (let x = -RX; x <= RX; x++) {
      const r = Math.hypot(x / w, y / h) + 0.16 * (lumps(x, y * 2, 12, 91) - 0.5);
      if (r < 1) px.set(CAN.ax + x, CAN.ay + y, r > 0.86 && y < 0 ? '#3f3c3a' : y < -8 ? '#1a181a' : '#0c0b0e');
    }
  const back: Bit[] = [];
  const fore: Bit[] = [];
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * 360 + 8 * (hash(i, 1, 92) - 0.5);
    const c = Math.cos(a * D);
    const s = Math.sin(a * D);
    const front = c > 0.1;
    const big = 0.8 + 0.6 * hash(i, 2, 92);
    const lift = sm(u * 1.3 - 0.3 * hash(i, 6, 92));
    const at: V3 = [c * ((h * 2) / ACROSS) * 1.12, (s * w * 1.08) / ACROSS, -2 + ((front ? 5.5 : 10) + 5 * hash(i, 3, 92)) * lift];
    slab(front ? fore : back, `slab${i}`, at, 11 * big, 9 * big, 5, a + 40 * (hash(i, 4, 92) - 0.5), (front ? 24 + 22 * hash(i, 5, 92) : 40 + 26 * hash(i, 5, 92)) * lift, a + 180, i);
  }
  over(px, painted(back, 0, [0, 0, 0], null).px);
  if (inside) {
    for (let y = 0; y < inside.h; y++)
      for (let x = 0; x < inside.w; x++) {
        const q = (x - CAN.ax) / w;
        const lip = Math.abs(q) < 1 ? h * Math.sqrt(1 - q * q) : 0;
        if (y - CAN.ay > lip - 2) inside.d[(y * inside.w + x) * 4 + 3] = 0;
      }
    over(px, inside);
  }
  over(px, painted(fore, 0, [0, 0, 0], null).px);
  return px;
}
const held = (px: Px): Held => ({ px, ax: CAN.ax, ay: CAN.ay });
export const holeAlone = (): Held => held(broken(1, null));
/** Its body in the hole, `t` from the floor's giving; and its arms over it (the shavings go between the two). */
export function bodyAt(t: number): Held {
  const P = rakingAt(t);
  const body = bitsOf(R.scraperBits, P).filter((b) => !b.part.startsWith('arm') && !b.part.startsWith('leg') && b.part !== 'tail');
  for (let i = 0; i < 7; i++) strand(body, 'body', R.worldOf(P, [18 - 5 * i + 9, (i % 2 ? 1 : -1) * (12 - i * 0.4), -1]), 9 + 8 * hash(i, 6, 92), i);
  hung(body, 'body', R.worldOf(P, [12, 13, 5]), 6, 9, [0, 1, 0.2], 1);
  hung(body, 'body', R.worldOf(P, [2, -14, 4]), 7, 10, [0.3, 1, 0], 2);
  return held(broken(sm(t / 0.34), painted(body, 0, [P.x, P.y, P.z], ENEMY_RIM, BIG).px));
}
export function armsAt(t: number): Held {
  const P = rakingAt(t);
  const arms = dressed(bitsOf(R.scraperBits, P).filter((b) => b.part.startsWith('arm')));
  P.hands.forEach((h, i) => {
    const w = R.worldOf(P, h);
    const G = (P.grip as [R.Grip, R.Grip])[i];
    const f = ownWayBack(P, G.fwd);
    for (let j = 0; j < 4; j++) strand(arms, `arm${i}`, add(w, add(mul(f, -14 + 11 * j), [2, 0, -7])), 6 + 9 * hash(i * 9 + j, 7, 92) * (1 - 0.25 * t), 20 + i * 5 + j);
    const e = R.worldOf(P, G.elbow);
    const sh = R.worldOf(P, [26, i ? -10 : 10, -3]);
    hung(arms, `arm${i}`, add(lerpV(sh, e, 0.72), [4, 0, 1]), 6, 9, sub(e, sh), 7 + i);
    hung(arms, `arm${i}`, add(lerpV(sh, e, 0.3), [4, 0, 1]), 4, 6, sub(e, sh), 9 + i);
  });
  const px = painted(arms, 0, [P.x, P.y, P.z], ENEMY_RIM, BIG).px;
  // (what of them is still under the floor: cut at the hole's near lip)
  if (t < 0.24)
    for (let y = 0; y < px.h; y++)
      for (let x = 0; x < px.w; x++) {
        const q = (x - CAN.ax) / RX;
        const lip = Math.abs(q) < 1 ? RY * Math.sqrt(1 - q * q) : 0;
        if (y - CAN.ay > lip - 2) px.d[(y * px.w + x) * 4 + 3] = 0;
      }
  return held(px);
}
function ownWayBack(P: SrPose, v: V3): V3 {
  return sub(R.worldOf(P, v), R.worldOf(P, [0, 0, 0]));
}

/** THE FURROWS of the three rakes, from its claws' own points, with when each dot of them is cut. From its floor point, on a picture GOUGE. */
export const GOUGE = { w: 380, h: 170, ax: 190, ay: 30 } as const;
export function furrows(): { px: Px; when: Px } {
  const px = new Px(GOUGE.w, GOUGE.h);
  const when = new Px(GOUGE.w, GOUGE.h);
  RAKES.forEach(([f, g], n) => {
    const steps = 9;
    const at = Array.from({ length: steps }, (_, i) => tipsOf(rakingAt(f + ((g - f) * i) / (steps - 1))));
    for (const q of [0, 1, 2, 3]) {
      const rake: Rake = { pts: at.map((t): [number, number] => t[q]), r: (q % 2 ? 8 : 9) + (n === 2 && q < 2 ? 3 : 0), seed: 160 + n * 4 + q };
      for (let j = 0; j < GOUGE.h; j++)
        for (let i = 0; i < GOUGE.w; i++) {
          const x = i - GOUGE.ax;
          const y = j - GOUGE.ay;
          const k = gougeAt([rake], x, y);
          const c = gougeColour(k, x, y);
          if (!c) continue;
          const o = (j * GOUGE.w + i) * 4;
          // (a lip never laid over a furrow cut before)
          if (px.d[o + 3] && k.k === 0) continue;
          // (when: how far along its way this dot is, of the blow's time; the points come fast at first and slower)
          let best = Infinity;
          let far = 0;
          rake.pts.forEach(([a, b], m) => {
            const d = Math.hypot(x - a, (y - b) * 1.7);
            if (d < best) {
              best = d;
              far = m / (steps - 1);
            }
          });
          const w = Math.round(((f + (g - f) * far) / 3) * 255);
          px.set(i, j, c);
          const had = when.d[o + 3] ? when.d[o] : 255;
          const v = Math.min(had, w);
          when.d.set([v, v, v, 255], o);
        }
    }
  });
  return { px, when };
}

// ---------------------------------------------------------------------------------------------
// THE THREE SHAVINGS

const CURL = { w: 200, h: 150, ax: 100, ay: 110 } as const;
const curlOf = (c: Curl[]): Held => {
  const px = new Px(CURL.w, CURL.h);
  shavings(px, CURL.ax, CURL.ay, c);
  return { px, ax: CURL.ax, ay: CURL.ay };
};
/** Rolled up before a claw that goes to the screen's right (`way` 1) or left (-1), `k` how much of it is up. */
export const rolled = (way: number, k: number): Held => curlOf([{ at: [0, 0, 0.5], way: [way, 0.12, 0], up: [0, 0, 1], long: 24 + 150 * k, broad: 6.5, round: 180 + 520 * k, from: 28 }]);
/** Sprung off and turning over in the air, `k` once round. */
export const flung = (k: number): Held => curlOf([{ at: [0, 0, 34], way: [Math.cos(k * 2 * Math.PI), 0.35, Math.sin(k * 2 * Math.PI)], up: [-Math.sin(k * 2 * Math.PI), 0.2, Math.cos(k * 2 * Math.PI)], long: 172, broad: 6, round: 640, from: 0 }]);
/** Come down, and slowly uncoiling, `k` 0 to 1. */
export const lain = (way: number, k: number): Held => curlOf([{ at: [-way * (18 + 26 * k), 0, 0.5], way: [way, 0.25, 0], up: [0, 0, 1], long: 165, broad: 6, round: 640 - 330 * k, from: 4 }]);
/** As the wide picture has them: one fallen flat on its side, half undone; one smaller, upright. */
export const flat = (k: number): Held => curlOf([{ at: [30, 0, 5], way: [-1, 0.3, 0], up: [0.2, 1, 0.12], long: 150, broad: 4.6, round: 380 - 150 * k, from: 6 }]);
export const small = (k: number): Held => curlOf([{ at: [12, 0, 0.5], way: [-1, 0.4, 0], up: [0, 0.35, 1], long: 84, broad: 4.4, round: 600 - 220 * k, from: 4 }]);
/** Small torn scraps of it. */
export const scrap = (i: number): Held => curlOf([{ at: [0, 0, 8], way: [1, 0.4, 0.3], up: [0.2, 0.2, 1], long: 13 + 5 * i, broad: 2.4, round: 200 + 40 * i, from: 30 * i }]);

/** WHAT IS LEFT, at the cut: the whole of it raked over, from every side. */
export function scraped(who: HeroOf): Rake[] {
  const out: Rake[] = [];
  const [hx, hy] = holeOf(who);
  // (and the weapon, by its point, where the line ended)
  const line = lineOf(who, 2, INKED.flat);
  const tip = line[line.length - 1];
  const [tx, ty] = [(tip.x - INKED.mid[0]) * INKED.k, (tip.y - INKED.mid[1] * INKED.flat) * INKED.k];
  for (let i = 0; i < 19; i++) {
    // (two points to a blow, each its own way over the floor; most where his face was)
    const arms = i >= 15;
    const x = arms ? tx - 14 + 12 * hash(i, 1, 131) : i < 6 ? hx + 70 * (hash(i, 1, 131) - 0.5) : -92 + 196 * hash(i, 1, 131);
    const y = arms ? ty - 1 + (i - 15) * 25 : i < 6 ? hy + 34 + i * 9 : -76 + ((i - 6) / 8) * 158 + 14 * (hash(i, 2, 131) - 0.5);
    const a = (hash(i, 3, 131) - 0.5) * 1.3 + (i % 2 ? 0.25 : -0.25);
    const half = (arms ? 30 : 44) + (arms ? 16 : 40) * hash(i, 4, 131);
    const [dx, dy] = [Math.cos(a) * half, Math.sin(a) * half * 0.6];
    const wide = 10 + 4 * hash(i, 5, 131);
    const bow = 16 * (hash(i, 6, 131) - 0.4);
    for (const n of [0, 1]) {
      const [ox, oy] = [-n * Math.sin(a) * wide, n * Math.cos(a) * wide];
      out.push({ pts: Array.from({ length: 9 }, (_, m): [number, number] => [x - dx + ox + (dx * m) / 4, y - dy + oy + (dy * m) / 4 + bow * Math.sin((Math.PI * m) / 8)]), r: 5.5 + 2.5 * hash(i, 7 + n, 131), seed: 140 + i * 2 + n });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// THE WIDE PICTURE: the two of them, by the scene's own clock

const mixN = (a: number, b: number, k: number): number => a + (b - a) * k;
const mixQ = (a: QlPose, b: QlPose, k: number): QlPose => ({
  ...a,
  x: mixN(a.x, b.x, k), y: mixN(a.y, b.y, k), z: mixN(a.z, b.z, k), yaw: mixN(a.yaw, b.yaw, k), pitch: mixN(a.pitch, b.pitch, k), roll: mixN(a.roll, b.roll, k),
  neck: a.neck.map((p, i) => lerpV(p, b.neck[i], k)), headPitch: mixN(a.headPitch, b.headPitch, k), headYaw: mixN(a.headYaw, b.headYaw, k),
  gape: mixN(a.gape, b.gape, k), glint: mixN(a.glint, b.glint, k), spread: mixN(a.spread, b.spread, k), lift: mixN(a.lift, b.lift, k),
  feet: [lerpV(a.feet[0], b.feet[0], k), lerpV(a.feet[1], b.feet[1], k)], ankle: [mixN(a.ankle[0], b.ankle[0], k), mixN(a.ankle[1], b.ankle[1], k)], eye: mixN(a.eye, b.eye, k), chips: [], flares: [],
});
const mixS = (a: SrPose, b: SrPose, k: number): SrPose => ({
  ...a,
  x: mixN(a.x, b.x, k), y: mixN(a.y, b.y, k), z: mixN(a.z, b.z, k), yaw: mixN(a.yaw, b.yaw, k), pitch: mixN(a.pitch, b.pitch, k), roll: mixN(a.roll, b.roll, k),
  feet: a.feet.map((p, i) => lerpV(p, b.feet[i], k)), knee: a.knee.map((p, i) => mixN(p, b.knee[i], k)), abd: a.abd.map((p, i) => mixN(p, b.abd[i], k)), fan: mixN(a.fan, b.fan, k),
  hands: [lerpV(a.hands[0], b.hands[0], k), lerpV(a.hands[1], b.hands[1], k)], open: [mixN(a.open[0], b.open[0], k), mixN(a.open[1], b.open[1], k)], glint: mixN(a.glint, b.glint, k),
  ants: [0, 1].map((s) => a.ants[s].map((p, i): [number, number] => [mixN(p[0], b.ants[s][i][0], k), mixN(p[1], b.ants[s][i][1], k)])) as SrPose['ants'],
  eyes: mixN(a.eyes, b.eyes, k), stalk: mixN(a.stalk, b.stalk, k), chips: [], flares: [],
});
/** Which way the heron faces while it writes; and both of them at the end: full on him, the screen's left, as their fight has them there. */
export const WRITES = 58;
export const AT_HIM = 90;
/** The heron, its nib on the line, `ph` round its stride (it goes backwards: the stride runs the other way). */
export const heronWrites = (ph: number): Held & { nib: [number, number] } => heron(writing((1 - ph) % 1), WRITES);
/** Its beak lifted off the end of the line, `k`: its neck drawn up and back. */
export const heronLifts = (k: number): Held & { nib: [number, number] } => heron(mixQ(writing(0), content(), sm(k)), WRITES);
/** It steps back from it, looking down its nib at what it made. */
export const heronBacks = (ph: number): Held => {
  const W = Q.walkPose(((1 - ph) % 1) * Q.QL_WALK.period);
  return heron({ ...W, neck: content().neck, headPitch: 30, headYaw: 0, chips: [] }, WRITES);
};
/** Its neck goes up and over like a question mark, `k`; its body comes round to him under it. */
export function heronTurns(k: number): Held {
  const ask: QlPose = { ...looking(0, 26), neck: [[13, 0, 7], [15, 0, 17], [11, 0, 27], [10, 0, 38], [16, 0, 47], [25, 0, 48]] };
  const n = sm(k * 1.35);
  return heron(mixQ(content(), ask, n), mixN(WRITES, AT_HIM, sm(k)));
}
export const heronSettles = (k: number): Held => heron(mixQ({ ...looking(0, 26), neck: [[13, 0, 7], [15, 0, 17], [11, 0, 27], [10, 0, 38], [16, 0, 47], [25, 0, 48]] }, { ...Q.standPose(0), chips: [] }, sm(k)), AT_HIM);

/** THE SCRAPER in the wide picture, `t` by the scene's clock from the cut: over what is left, its claws still down in it; round to him, the near
 *  claw up; the two knocked together before it, and again; then as its fight has it. */
export function scraperWide(t: number): Held {
  const S = R.standPose(0.5);
  const F = R.standPose(0);
  const T0 = TURN - CUT;
  const T1 = TURNED_BY - CUT;
  const [K0, K1] = [KLAK[0] - CUT, KLAK[1] - CUT];
  const E0 = SETTLE - CUT;
  const E1 = STOOD - CUT;
  const low: SrPose = { ...S, z: S.z - 2, pitch: 7, open: [0.35, 0.4], eyes: 1.5, stalk: 14, chips: [], hands: [[74, 30, 7], [70, -34, 7]] };
  const high: SrPose = { ...S, z: S.z + 5, pitch: -10, open: [0.8, 0.95], eyes: 1.5, stalk: 14, chips: [], hands: [[66, 34, 22], [54, -36, 47]] };
  const knock: SrPose = { ...high, z: S.z + 2, pitch: -3, open: [0, 0], hands: [[70, 13, 34], [70, -13, 36]] };
  let P = mixS(low, high, sm((t - T0) / (T1 - T0)));
  for (const k of [K0, K1]) {
    if (t > k - 0.1 && t < k + 0.2) P = mixS(high, knock, t <= k ? ((t - k + 0.1) / 0.1) ** 2 : 1 - sm((t - k - 0.04) / 0.16));
  }
  const e = sm((t - E0) / (E1 - E0));
  if (t > E0) P = mixS(high, { ...F, chips: [] }, e);
  // (its arms as they were seen near, drawn in as it settles into its fight's own picture)
  const bits = e < 0.98 ? dressed(bitsOf(R.scraperBits, P), 1 - e) : bitsOf(R.scraperBits, P);
  // (what hangs off it runs down and drops as it goes)
  const left = 1 - Math.max(0, Math.min(1, (t - 0.2) / (E0 - 0.1)));
  for (let i = 0; i < 6; i++) if (left > i / 6) strand(bits, 'body', R.worldOf(P, [26 - 9 * i, i % 2 ? 13 : -13, -2]), (8 + 5 * hash(i, 8, 92)) * (0.5 + 0.5 * left), 40 + i);
  if (left > 0.05) hung(bits, 'body', R.worldOf(P, [14, 13, 5]), 6 * left + 1, 8 * left + 1, [1, 0.2, 0], 11);
  if (left > 0.25) hung(bits, 'body', R.worldOf(P, [-6, 13, 6]), 7 * left + 1, 8 * left + 1, [1, 0, 0], 12);
  if (left > 0.1)
    P.hands.forEach((h, i) => {
      for (let j = 0; j < 3; j++) strand(bits, `arm${i}`, R.worldOf(P, add(h, [-8 + 10 * j, 0, -7])), (5 + 6 * hash(i * 7 + j, 9, 92)) * left, 50 + i * 4 + j);
    });
  return held(painted(bits, mixN(40, AT_HIM, sm((t - T0) / (T1 - T0))), [P.x, P.y, P.z]).px);
}
