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
const rgb = (c: string): [number, number, number] => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];

// ---------------------------------------------------------------------------------------------
// THE FLOOR: every picture of it is FLOOR.w by FLOOR.h, its middle (where the drawing's middle lies) at FLOOR.ax, FLOOR.ay.

export const FLOOR = { w: 560, h: 340, ax: 280, ay: 170 } as const;
/** The drawing: a dot of the sheet it is said on, in the floor's dots; how much of its height it keeps, lying there. (True to the floor a drawing
 *  is half as high as it is wide; it is drawn against the slant, longer than it should be, so that from where we stand it looks right.) */
export const INKED = { k: 1.4, flat: 0.7, mid: [100, 94] } as const;
export const toFloor = (x: number, y: number): [number, number] => [(x - INKED.mid[0]) * INKED.k, (y - INKED.mid[1]) * INKED.k * INKED.flat];

/** Wet pulp, thin over the stones: pale, the light of the sky lying in it. */
const PULPW: Ramp = ['#5b584f', '#77736a', '#969186', '#b0ab9d', '#cbc6b6'];

/** How deep the pulp lies at a dot of the floor (0 none, 1 whole). */
function depthAt(x: number, y: number): number {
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
function gougeAt(rakes: readonly Rake[], x: number, y: number): { k: number; side: number; lip: boolean } {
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
/** THE GOUGES: the pulp torn up to the stone in long furrows, their near wall in the light, their far one dark, the pulp pushed up in crumbs along them. */
export function gouges(rakes: readonly Rake[]): Held {
  const px = new Px(FLOOR.w, FLOOR.h);
  for (let j = 0; j < FLOOR.h; j++)
    for (let i = 0; i < FLOOR.w; i++) {
      const x = i - FLOOR.ax;
      const y = j - FLOOR.ay;
      const g = gougeAt(rakes, x, y);
      if (g.k > 0) {
        const n = lumps(x, y * 1.7, 3, 71);
        const c = g.side < -0.4 ? '#2f2d2c' : g.side > 0.45 ? PULPW[2] : n > 0.62 ? '#6b675e' : n > 0.3 ? '#57534c' : '#45423e';
        px.set(i, j, c);
      } else if (g.lip) {
        const n = lumps(x, y * 1.7, 3.4, 72);
        if (n > 0.34) px.set(i, j, g.side < 0 ? (n > 0.7 ? PULPW[4] : PULPW[3]) : n > 0.62 ? PULPW[4] : PULPW[1]);
      }
    }
  return { px, ax: FLOOR.ax, ay: FLOOR.ay };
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
        px.set(x, y, out ? (lit > 0.95 ? '#8b8fa4' : lit > 0.84 ? INK[4] : lit > 0.45 ? INK[3] : lit > 0 ? INK[2] : INK[1]) : edge ? INK[1] : lit < -0.6 ? PULPW[2] : lit < 0 ? PULPW[1] : PULPW[0]);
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
// THE GREAT MOMENT

/** Its own floor point as it comes up, from the drawing's middle (dots): under the crown of his head. */
export const HOLE: [number, number] = [38, -90];
const RX = 60;
const RY = 19;
/** It comes up at us bigger than it stands: so much, as it breaks the floor; its own size again by the time it is on its feet. */
export const BIG = 1.4;
/** ITS CLAWS UP OUT OF THE FLOOR, raking inward: `k` 0 as they are set, 1 as they meet. Its fore end out of the hole, its nose up, both arms
 *  thrown wide over the broken edge and bent in like a crab's, each claw's broad side full on us and its points in the floor. */
export function raking(k: number): SrPose {
  const S = R.standPose(0.4);
  const P: SrPose = { ...S, x: -4, y: 0, z: 21, pitch: -12, yaw: 0, roll: 0, open: [0.85, 0.85], glint: 0, eyes: 1.5, stalk: 10, chips: [], flares: [], ants: [[[74, 30], [80, 36], [74, 12], [60, -14]], [[80, 28], [86, 32], [80, 14], [62, -8]]] };
  const hands: V3[] = [];
  const grips: R.Grip[] = [];
  for (const side of [1, -1]) {
    // (its left claw a little ahead of its right)
    const q = sm(k + (side > 0 ? 0.08 : -0.08));
    const hand: V3 = [56 + 8 * q, side * (86 - 38 * q), 29 - 3 * q];
    const down = 0.62;
    const level = Math.sqrt(1 - down * down);
    const up: V3 = norm([EYE[1], 0, EYE[2]]);
    // (the way it points, in the plane that is broad to us: inward, and down it)
    const fwd = norm(add(mul([0, -side, 0], level), mul([EYE[2], 0, -EYE[1]], down)));
    hands.push(ownOf(P, hand));
    grips.push({ elbow: ownOf(P, [34, side * (60 - 14 * q), 50]), fwd: ownWay(P, fwd), up: ownWay(P, up) });
  }
  P.hands = [hands[0], hands[1]];
  P.grip = [grips[0], grips[1]];
  return P;
}
/** Its claws' points on the floor (dots from its floor point), left then right, the fixed finger then the moving one. */
export function tipsOf(P: SrPose, turn = 0): [number, number][] {
  const st = stage('front', 0, 0, CAN);
  return bitsOf(R.scraperBits, P)
    .filter((b) => /^(fixed|moving)/.test(b.piece))
    .map((b) => {
      const q = (b.shape as { b: V3 }).b;
      const [x, y] = st.at(mul(spun([q[0], q[1], 0], facing(turn)), BIG));
      return [x, y] as [number, number];
    });
}
export function breaking(k: number): { under: Held; claws: Held } {
  const P = raking(k);
  const all = bitsOf(R.scraperBits, P);
  const arms = all.filter((b) => b.part.startsWith('arm'));
  const body = all.filter((b) => !b.part.startsWith('arm') && !b.part.startsWith('leg') && b.part !== 'tail');
  const px = new Px(CAN.w, CAN.h);
  // the hole: the dark under the floor
  for (let y = -RY; y <= RY; y++)
    for (let x = -RX; x <= RX; x++) {
      const r = Math.hypot(x / RX, y / RY) + 0.16 * (lumps(x, y * 2, 12, 91) - 0.5);
      if (r < 1) px.set(CAN.ax + x, CAN.ay + y, r > 0.86 && y < 0 ? '#3f3c3a' : y < -8 ? '#1a181a' : '#0c0b0e');
    }
  // the slabs thrown up behind it and round its sides, then it, then those before it
  const back: Bit[] = [];
  const fore: Bit[] = [];
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * 360 + 8 * (hash(i, 1, 92) - 0.5);
    const c = Math.cos(a * D);
    const s = Math.sin(a * D);
    // (x toward us, y to its left: the screen's right)
    const front = c > 0.1;
    const big = 0.8 + 0.6 * hash(i, 2, 92);
    const at: V3 = [c * (RY * 2 / ACROSS) * 1.12, (s * RX * 1.08) / ACROSS, (front ? 3.5 : 8) + 5 * hash(i, 3, 92)];
    slab(front ? fore : back, `slab${i}`, at, 11 * big, 9 * big, 5, a + 40 * (hash(i, 4, 92) - 0.5), front ? 24 + 22 * hash(i, 5, 92) : 40 + 26 * hash(i, 5, 92), a + 180, i);
  }
  over(px, painted(back, 0, [0, 0, 0], null).px);
  const wet: Bit[] = body.slice();
  for (let i = 0; i < 7; i++) strand(wet, 'body', R.worldOf(P, [18 - 5 * i + 9, (i % 2 ? 1 : -1) * (12 - i * 0.4), -1]), 9 + 8 * hash(i, 6, 92), i);
  hung(wet, 'body', R.worldOf(P, [12, 13, 5]), 6, 9, [0, 1, 0.2], 1);
  hung(wet, 'body', R.worldOf(P, [2, -14, 4]), 7, 10, [0.3, 1, 0], 2);
  const B = painted(wet, 0, [P.x, P.y, P.z], ENEMY_RIM, BIG).px;
  for (let y = 0; y < B.h; y++)
    for (let x = 0; x < B.w; x++) {
      const u = (x - CAN.ax) / RX;
      const lip = Math.abs(u) < 1 ? RY * Math.sqrt(1 - u * u) : 0;
      if (y - CAN.ay > lip - 2) B.d[(y * B.w + x) * 4 + 3] = 0;
    }
  over(px, B);
  over(px, painted(fore, 0, [0, 0, 0], null).px);
  const claws: Bit[] = arms.slice();
  P.hands.forEach((h, i) => {
    const w = R.worldOf(P, h);
    const G = (P.grip as [R.Grip, R.Grip])[i];
    const o = R.worldOf(P, [0, 0, 0]);
    const f = sub(R.worldOf(P, G.fwd), o);
    for (let j = 0; j < 4; j++) strand(claws, `arm${i}`, add(w, add(mul(f, -14 + 11 * j), [2, 0, -7])), 7 + 9 * hash(i * 9 + j, 7, 92), 20 + i * 5 + j);
    const e = R.worldOf(P, G.elbow);
    const sh = R.worldOf(P, [26, i ? -10 : 10, -3]);
    hung(claws, `arm${i}`, add(lerpV(e, w, 0.3), [5, 0, 0]), 6, 9, [0, 1, 0], 5 + i);
    hung(claws, `arm${i}`, add(lerpV(sh, e, 0.72), [4, 0, 2]), 7, 11, sub(e, sh), 7 + i);
    hung(claws, `arm${i}`, add(lerpV(sh, e, 0.36), [4, 0, 2]), 5, 7, sub(e, sh), 9 + i);
  });
  const c = painted(claws, 0, [P.x, P.y, P.z], ENEMY_RIM, BIG).px;
  return { under: { px, ax: CAN.ax, ay: CAN.ay }, claws: { px: c, ax: CAN.ax, ay: CAN.ay } };
}

/** The first two blows of the three (Klak. Klak.), before this one: a claw's two points across his face from either side. */
const across = (x0: number, y0: number, x1: number, y1: number, bow: number, r: number, seed: number): Rake => ({
  pts: Array.from({ length: 9 }, (_, i): [number, number] => [x0 + ((x1 - x0) * i) / 8, y0 + ((y1 - y0) * i) / 8 + bow * Math.sin((Math.PI * i) / 8)]),
  r,
  seed,
});
const FIRST: Rake[] = [across(-52, -62, 88, -34, 9, 6, 121), across(-46, -44, 74, -16, 9, 5, 122), across(136, -40, 10, -6, 8, 6, 123), across(128, -20, 22, 10, 8, 5, 124)];
/** The furrows its claws have cut by `k`, over the floor (dots from the drawing's middle). */
export function furrows(k: number): Rake[] {
  const steps = 7;
  const at = Array.from({ length: steps }, (_, i) => tipsOf(raking((k * i) / (steps - 1))));
  const now = [0, 1, 2, 3].map((n): Rake => {
    const out = n < 2 ? 1 : -1;
    const pts = at.map((t): [number, number] => [t[n][0] + HOLE[0], t[n][1] + HOLE[1]]);
    return { pts: [[pts[0][0] + out * 13, pts[0][1] - 5], ...pts], r: n % 2 ? 7 : 8, seed: 100 + n };
  });
  return [FIRST[0], FIRST[1], ...now];
}
/** What comes up before its points, by `k`: the line and the pulp under it in long wet curls; and the scraps thrown over. */
export function curling(k: number): Held {
  const px = new Px(CAN.w, CAN.h);
  const curls: Curl[] = [];
  tipsOf(raking(k)).forEach(([x, y], n) => {
    const inw = n < 2 ? -1 : 1;
    const X = x / ACROSS;
    const Y = (y * 2) / ACROSS;
    const big = 0.5 + 0.5 * k;
    const low = n % 2 === 0;
    curls.push({ at: [X + inw * 2, Y + 2, 0.5], way: [inw, low ? 0.7 : 0.25, 0], up: [-inw * 0.1, 0.2, 1], long: (low ? 118 : 100) * big, broad: low ? 6 : 5, round: low ? 540 : 470, from: 30 });
    curls.push({ at: [X - inw * 16, Y + 5, 0.5], way: [-inw * 0.5, 0.8, 0.3], up: [-inw * 0.2, 0, 1], long: 58 * big, broad: 4, round: 430, from: 20 });
  });
  // (scraps of it thrown over and coming down)
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + hash(i, 1, 111);
    const far = 30 + 62 * hash(i, 2, 111);
    curls.push({ at: [Math.cos(a) * far * 0.8, 112 + Math.sin(a) * far * 0.6, 10 + 30 * hash(i, 3, 111)], way: norm([Math.cos(a), 0.5, 0.7 - hash(i, 4, 111)]), up: [hash(i, 9, 111) - 0.5, 0.3, 1], long: 24 + 26 * hash(i, 5, 111), broad: 2.4 + 1.4 * hash(i, 6, 111), round: 260 + 240 * hash(i, 7, 111) });
  }
  shavings(px, CAN.ax, CAN.ay, curls);
  return { px, ax: CAN.ax, ay: CAN.ay };
}

/** THE SCRAPER, up, where the drawing was: turned `turn` to the screen's left, its claws open before it, wet paper hanging off it. */
export function risen(turn: number, headTo = 0): Held {
  const S = R.standPose(0.5);
  const P: SrPose = { ...S, z: S.z + 3, pitch: -6, yaw: headTo, open: [0.5, 0.95], eyes: 1.5, stalk: 14, chips: [], hands: [[72, 27, 13], [54, -36, 47]] };
  const bits = bitsOf(R.scraperBits, P);
  for (let i = 0; i < 6; i++) strand(bits, 'body', R.worldOf(P, [26 - 9 * i, i % 2 ? 13 : -13, -2]), 8 + 5 * hash(i, 8, 92), 40 + i);
  hung(bits, 'body', R.worldOf(P, [14, 13, 5]), 6, 8, [1, 0.2, 0], 11);
  hung(bits, 'body', R.worldOf(P, [-6, 13, 6]), 7, 8, [1, 0, 0], 12);
  hung(bits, 'tail', R.worldOf(P, [-40, 12, 3]), 6, 8, [1, 0, 0], 13);
  P.hands.forEach((h, i) => {
    for (let j = 0; j < 3; j++) strand(bits, `arm${i}`, R.worldOf(P, add(h, [-8 + 10 * j, 0, -7])), 6 + 7 * hash(i * 7 + j, 9, 92), 50 + i * 4 + j);
    hung(bits, `arm${i}`, R.worldOf(P, add(h, [-14, 0, 2])), 5, 9, [1, 0, 0], 15 + i);
  });
  return { px: painted(bits, turn, [P.x, P.y, P.z]).px, ax: CAN.ax, ay: CAN.ay };
}
/** WHAT IS LEFT: the whole of it raked over, from every side. */
export function scraped(): Rake[] {
  const out: Rake[] = [...furrows(1)];
  for (let i = 0; i < 13; i++) {
    // (two points to a blow, each its own way over the floor, crossing the ones before; the fewest where there was least to scrape)
    const x = -92 + 196 * hash(i, 1, 131);
    const y = -70 + (i / 12) * 150 + 16 * (hash(i, 2, 131) - 0.5);
    const a = (hash(i, 3, 131) - 0.5) * 1.5 + (i % 2 ? 0.25 : -0.25);
    const half = 34 + 44 * hash(i, 4, 131);
    const [dx, dy] = [Math.cos(a) * half, Math.sin(a) * half * 0.6];
    const wide = 10 + 4 * hash(i, 5, 131);
    for (const n of [0, 1]) out.push(across(x - dx - n * Math.sin(a) * wide, y - dy + n * Math.cos(a) * wide, x + dx - n * Math.sin(a) * wide, y + dy + n * Math.cos(a) * wide, 16 * (hash(i, 6, 131) - 0.4), 5.5 + 2.5 * hash(i, 7 + n, 131), 140 + i * 2 + n));
  }
  return out;
}
/** The shavings come to rest over the floor, some still coming down (`fall` 0 none, 1 all of them high). On the floor's own picture. */
export function strewn(fall: number): Held {
  const px = new Px(FLOOR.w, FLOOR.h + 60);
  const curls: Curl[] = [];
  for (let i = 0; i < 17; i++) {
    const a = i * 2.4;
    const far = Math.sqrt((i + 1.5) / 18);
    const up = i % 3 === 0 ? fall * (24 + 60 * hash(i, 1, 132)) : 1;
    curls.push({ at: [(Math.cos(a) * far * 150) / ACROSS, (Math.sin(a) * far * 100 * 2) / ACROSS, up], way: [Math.cos(i * 1.7), Math.sin(i * 1.7) * 0.8, up > 2 ? 0.4 : 0.05], up: [0, 0.2, 1], long: 26 + 44 * hash(i, 2, 132), broad: 2.6 + 2.4 * hash(i, 3, 132), round: 330 + 230 * hash(i, 4, 132) });
  }
  shavings(px, FLOOR.ax, FLOOR.ay + 60, curls);
  return { px, ax: FLOOR.ax, ay: FLOOR.ay + 60 };
}
export type { InkDot };
export { rgb };
