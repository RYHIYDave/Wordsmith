// THE DUST DEVIL REDRAWN (his card “Upgrade the ten dumbest-looking enemies to the new art rules”; his words, 11 Dec 2026: “Find the 10
// dumbest looking enemies and upgrade them using our new art ruleset”). Behind its switch (Godot: act1/devil2.gd), off until his yes.
//
// HIS BRIEF FOR IT, 15 Oct 2026 (docs/mockups/act1_canyon/README.md, “The Dust Devils' brief”), kept: a RED SAND WHIRLWIND WITH A CULT
// BELL INSIDE (a spinning column of canyon dust, a small bronze bell of the cult tumbling at its heart, burning pink); waist-high, thin
// and tall; weaving, never still; NOT A CARTOON TORNADO WITH A FACE (its bell's glow is all the face it has); struck, it flickers and
// stutters; it dies as the wind dies, its sand pouring down in a heap, its bell dropping, ringing once and going out. Its palette his
// (art/dust_devils.ts DUST, DEEP, HEART, GRIT, HEAP). Its twister (his pick of 1 Nov 2026, art/action_f6_canyon.ts): spun up and
// burst into a sand twister taller than the knight, crackling, throwing lightning onto the floor round its foot at the game's own
// places and moments (TW_BOLTS, copied in godot/scripts/act1/devil.gd), then collapsing back.
//
// WHAT WAS WRONG WITH IT: a funnel of stacked rings of stripes, a cone of hoops (his rule of 24 Oct, “make sure the characters don’t
// just look like circles and squares slapped together”), seen from two sides and flipped.
//
// HERE: wind made of what it carries. Hundreds of streaks of sand each riding its own spiral up a column that narrows to a thread at
// the floor and flares open at the top, faster at its foot, the column swaying and snaking, its near side lit hot orange and its far
// side seen dark red through it, grit and pebbles flung round it, a skirt of dust whirled along the floor at its foot; at its heart its
// BELL (sculpted: crown, shoulder, waist, flared lip, clapper), tumbling, its mouth burning pink and lighting the sand round it. The
// enemy's pink edge round where its sand is thick. Drawn from four true sides (Monsters 9): the same wind seen from each.

import { Px } from '../engine/px';
import type { Light, Sprite } from '../engine/px';
import { toSprite } from './kit';
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { DEEP as RED_DEEP, DUST as RED_DUST, GRIT as RED_GRIT, HEART } from './dust_devils';
import { TW_BOLTS } from './action_f6_canyon';
import { BOLT, tileAt } from './action_f6_fx';
import type { PaintView } from './skin';
import { add, mul, norm, sub, cross } from './skeleton';
import type { V3 } from './skeleton';
import { Sculpt, draw } from '../dev/sculpt';
import type { Hit } from '../dev/sculpt';

const D = Math.PI / 180;
const TAU = Math.PI * 2;
const dot3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const shadeOf = (r: Ramp, k: number): string => r[Math.max(0, Math.min(4, Math.round(k)))];
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (k: number): number => {
  const v = clamp01(k);
  return v * v * (3 - 2 * v);
};
const hash = (a: number, b: number, s: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

export const DV_CANVAS = { w: 280, h: 300, ax: 140, ay: 230 } as const;
export const TILE3 = 39.191835884530846;
const BRONZE: Ramp = ['#2a1a0c', '#5a3a16', '#8a6024', '#c4943a', '#f0cc6a'];

/** THE WIND AT A MOMENT: how tall and how open it is, how far it has turned, how it sways, where its bell is, how it burns. */
export interface DvPose {
  /** Its height, its foot's and its top's half across. */
  high: number;
  foot: number;
  top: number;
  /** How far it has turned (turns), how far its sand has climbed (heights), its streaks' count. */
  spun: number;
  climbed: number;
  streaks: number;
  /** Its sway: how far its top is thrown, and which way (radians on the floor), how its middle snakes. */
  sway: number;
  swayAt: number;
  snake: number;
  /** Leant back as it travels (its own lengths, its top behind its foot). */
  trail: number;
  /** Its bell: how high, its tumble (degrees), its glow (0 out to 1.5). */
  bellUp: number;
  tumble: number;
  glow: number;
  /** How much of its sand has fallen (its dying: 0 spinning to 1 a heap on the floor). */
  fallen: number;
  /** Its bell dropped onto the floor (its dying): where it lies, and its ring (0 to 1, a ring of sound going out once). */
  bellDown?: { at: V3; ring: number };
  /** Static crackling round it (0 none to 1). */
  crackle: number;
  /** Stalled, stuttering (struck): its streaks shaken. */
  stutter: number;
  alive: boolean;
}

const WAIST = { high: 31, foot: 2.2, top: 9 };
const TWIST = { high: 104, foot: 4, top: 30 };

/** Where the column's middle is at height `u`. */
function axisAt(Q: DvPose, u: number): V3 {
  const k = u / Math.max(1, Q.high);
  const s = Q.sway * k * k;
  const sn = Math.sin(k * 5 + Q.snake) * Q.high * 0.025 * k;
  return [Math.cos(Q.swayAt) * s - Q.trail * k + Math.cos(Q.swayAt + 1.6) * sn, Math.sin(Q.swayAt) * s + Math.sin(Q.swayAt + 1.6) * sn, u];
}
function radiusAt(Q: DvPose, u: number): number {
  const k = clamp01(u / Math.max(1, Q.high));
  return Q.foot + (Q.top - Q.foot) * k ** 1.6;
}

/** ITS COLOURS, where they are not the canyon's red (the open dunes', art/desert_devil.ts): its near sand, its far sand, its grit; and its
 *  far and its near sand given back apart as well (`layers`), so that who it runs through can be drawn inside it. */
export interface DvSkin { dust: Ramp; deep: Ramp; grit: readonly string[]; layers?: boolean }

/** ONE FRAME OF IT from side `yaw` (degrees, its own turn), its pictures and its lights. `world` points (game-world, its own lengths,
 *  about its foot) are drawn where they lie whatever way it faces: the lightning's places are the game's. */
export function dvPaint(Q: DvPose, yaw: number, t: number, bolts: boolean, view: PaintView = 'front', skin?: DvSkin): { px: Px; lights: Light[]; far?: Px } {
  const DUST = skin?.dust ?? RED_DUST;
  const DEEP = skin?.deep ?? RED_DEEP;
  const GRIT = skin?.grit ?? RED_GRIT;
  const a = yaw * D;
  // (its own forward and left in the world, as the other figures' frames are built: art/qgolem2_sculpt.ts frameOf)
  const F0 = norm([1, -1, 0]);
  const L0 = norm([1, 1, 0]);
  const F = add(mul(F0, Math.cos(a)), mul(L0, Math.sin(a)));
  const L = add(mul(F0, -Math.sin(a)), mul(L0, Math.cos(a)));
  const P = (q: V3): V3 => add(add(mul(F, q[0]), mul(L, q[1])), [0, 0, q[2]]);
  // ITS BELL, sculpted: crown, shoulder, waist, flared lip, its mouth burning pink, its clapper; tumbling
  const sc = new Sculpt();
  const bronze = sc.mat({ ramp: BRONZE, paint: (h: Hit) => (h.prim.tag === 'mouth' ? (Q.glow < 0.05 ? DEEP[0] : shadeOf(FLAME, 1.6 + Q.glow * 1.6 + (h.tone >= 2 ? 0.6 : 0))) : null) });
  const bellAt: V3 = Q.bellDown ? Q.bellDown.at : add(axisAt(Q, Q.bellUp), [Math.cos(Q.spun * TAU) * 1.2, Math.sin(Q.spun * TAU) * 1.2, 0]);
  const tb = Q.tumble * D;
  const axisB = norm([Math.cos(t * 1.3), Math.sin(t * 1.3), 0.4]);
  const rot = (v: V3): V3 => {
    const c = Math.cos(tb);
    const s = Math.sin(tb);
    return add(add(mul(v, c), mul(cross(axisB, v), s)), mul(axisB, dot3(axisB, v) * (1 - c)));
  };
  // (a small bell: a third smaller than it was drawn first, its heart's size in the little devil)
  const B = (q: V3): V3 => P(add(bellAt, rot(mul(q, 0.62))));
  const BA = (r: V3): readonly [V3, V3, V3] => [sub(B([r[0], 0, 0]), B([0, 0, 0])), sub(B([0, r[1], 0]), B([0, 0, 0])), sub(B([0, 0, r[2]]), B([0, 0, 0]))];
  const K = 0.62;
  const floor = { cuts: [{ n: [0, 0, -1] as V3, o: 0 }] };
  sc.cone(bronze, 'bell', B([0, 0, 4.4]), B([0, 0, 5.4]), 0.9 * K, 0.7 * K, 0.3, { ...floor, tag: 'crown' });
  sc.ell(bronze, 'bell', B([0, 0, 3.2]), BA([2.4, 2.4, 1.6]), 1.0, { ...floor, tag: 'shoulder' });
  sc.cone(bronze, 'bell', B([0, 0, 3]), B([0, 0, -1.6]), 2.3 * K, 3.6 * K, 1.2 * K, { ...floor, tag: 'waist' });
  sc.ell(bronze, 'bell', B([0, 0, -1.8]), BA([3.9, 3.9, 0.7]), 0.6, { ...floor, tag: 'lip' });
  sc.ell(bronze, 'mouth', B([0, 0, -2.2]), BA([3.1, 3.1, 0.5]), 0.2, { ...floor, tag: 'mouth' });
  sc.ell(bronze, 'clapper', B([0.6, 0, -2.9]), BA([0.8, 0.8, 0.8]), 0.2, { ...floor, tag: 'clapper' });
  const d = draw(sc, view, DV_CANVAS.ax, DV_CANVAS.ay, DV_CANVAS, undefined, Q.alive ? ENEMY_RIM : null);
  const pr = (q: V3): readonly number[] => d.st.at(P(q));
  // (which way is toward the eye, on the floor: what is that way is in front)
  // (the red one's as it was baked; a new skin's by the camera's own way: art/skeleton.ts `project`)
  const eyeW: V3 = skin ? [1, -1, 0] : [1, 1, 0];
  const eyeOwn = [dot3(eyeW, F), dot3(eyeW, L)];
  const nearOf = (q: V3, c: V3): number => ((q[0] - c[0]) * eyeOwn[0] + (q[1] - c[1]) * eyeOwn[1]) / Math.SQRT2;
  const back = new Px(d.px.w, d.px.h);
  const front = new Px(d.px.w, d.px.h);
  const put = (px: Px, x: number, y: number, col: string): void => {
    const X = Math.round(x);
    const Y = Math.round(y);
    if (X < 0 || Y < 0 || X >= px.w || Y >= px.h) return;
    const i = (Y * px.w + X) * 4;
    px.d[i] = parseInt(col.slice(1, 3), 16);
    px.d[i + 1] = parseInt(col.slice(3, 5), 16);
    px.d[i + 2] = parseInt(col.slice(5, 7), 16);
    px.d[i + 3] = 255;
  };
  const line = (px: Px, p0: readonly number[], p1: readonly number[], col: string): void => {
    const n = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1])));
    for (let i = 0; i <= n; i++) put(px, lerp(p0[0], p1[0], i / n), lerp(p0[1], p1[1], i / n), col);
  };
  // THE SKIRT OF DUST whirled along the floor at its foot (under all of it)
  const skirt = Q.foot * 2.6 + 6;
  for (let k = 0; k < 70 * (1 - Q.fallen * 0.7); k++) {
    const th = hash(k, 1, 3) * TAU + Q.spun * TAU;
    const r = skirt * (0.4 + hash(k, 2, 3) * 0.8);
    const q: V3 = [Math.cos(th) * r, Math.sin(th) * r, hash(k, 4, 3) * 2.5];
    const p = pr(q);
    put(nearOf(q, [0, 0, 0]) > 0 ? front : back, p[0], p[1], hash(k, 5, 3) < 0.5 ? DUST[1] : DUST[2]);
  }
  // THE HEAP its sand leaves as it falls (its dying)
  if (Q.fallen > 0) {
    const hh = 7 * Q.fallen;
    for (let k = 0; k < 260 * Q.fallen; k++) {
      const th = hash(k, 6, 3) * TAU;
      const r = Math.sqrt(hash(k, 7, 3)) * 11;
      const u = hh * Math.max(0, 1 - (r / 11) ** 2) * hash(k, 8, 3);
      const p = pr([Math.cos(th) * r, Math.sin(th) * r * 0.9, u]);
      put(back, p[0], p[1], u > hh * 0.6 ? DUST[3] : u > hh * 0.25 ? DUST[2] : DUST[1]);
    }
  }
  // ITS SAND: streaks each riding its own spiral up the column, faster at its foot; the near side lit, the far side dark
  const N = Q.streaks;
  for (let k = 0; k < N; k++) {
    const u0 = hash(k, 11, 3);
    // (each climbing it whole turns and whole heights a round, so that a round closes)
    const climb = (u0 + Q.climbed) % 1;
    let u = climb * Q.high;
    // (falling, as the wind dies: each streak let go and dropping)
    if (Q.fallen > 0) u *= 1 - smooth(Q.fallen * (0.8 + hash(k, 13, 3) * 0.6));
    if (u < 0.3) continue;
    const r = radiusAt(Q, u) * (0.75 + hash(k, 14, 3) * 0.45);
    const speed = climb < 0.45 ? 2 : 1;
    const th0 = hash(k, 15, 3) * TAU + Q.spun * TAU * speed + (Q.stutter ? Math.sin(k * 3.1 + t * 90) * Q.stutter * 0.4 : 0);
    const arc = 0.28 + hash(k, 16, 3) * 0.3;
    const c = axisAt(Q, u);
    const pts: (readonly number[])[] = [];
    let nearSum = 0;
    for (let j = 0; j <= 3; j++) {
      const th = th0 - arc * (j / 3);
      const q: V3 = [c[0] + Math.cos(th) * r, c[1] + Math.sin(th) * r, u - j * 0.35];
      pts.push(pr(q));
      nearSum += nearOf(q, c);
    }
    const near = nearSum > 0;
    // (lit as the light falls: from the upper left, so its left side as the eye sees it; near the bell its pink)
    const cp = pr(c);
    const lit = clamp01(-(pts[0][0] - cp[0]) / Math.max(2, r * 0.9) * 0.5 + 0.5) * 2 - 1;
    const byBell = !Q.bellDown && Math.abs(u - Q.bellUp) < 5 && Q.glow > 0.2;
    let col: string;
    if (near) col = byBell && hash(k, 17, 3) < 0.25 ? shadeOf(HEART, 2.6 + Q.glow) : shadeOf(DUST, 2.4 + lit * 1.4 + hash(k, 18, 3) * 0.9);
    else col = byBell ? shadeOf(HEART, 1.5 + Q.glow * 0.8) : shadeOf(DEEP, 2 + lit);
    for (let j = 0; j < 3; j++) line(near ? front : back, pts[j], pts[j + 1], col);
  }
  // GRIT AND PEBBLES flung round it
  const gritN = Math.round(Q.high * 1.1 * (1 - Q.fallen));
  for (let k = 0; k < gritN; k++) {
    const u = ((hash(k, 21, 3) + Q.climbed) % 1) * Q.high * 1.05;
    const r = radiusAt(Q, u) * (1.15 + hash(k, 22, 3) * 0.6);
    const th = hash(k, 23, 3) * TAU + Q.spun * TAU * (k % 2 ? 1 : 2);
    const c = axisAt(Q, u);
    const q: V3 = [c[0] + Math.cos(th) * r, c[1] + Math.sin(th) * r, u];
    const p = pr(q);
    const px = nearOf(q, c) > 0 ? front : back;
    const col = GRIT[Math.floor(hash(k, 24, 3) * 4)];
    put(px, p[0], p[1], col);
    if (Q.high > 60 && k % 5 === 0) put(px, p[0] + 1, p[1], col);
  }
  // STATIC crackling over it
  const out = new Px(d.px.w, d.px.h);
  const lights: Light[] = [];
  const zig = (px: Px, p0: readonly number[], p1: readonly number[], seed: number, col: string, core: string): void => {
    let prev = p0;
    const n = 6;
    for (let i = 1; i <= n; i++) {
      const k = i / n;
      const jx = i < n ? (hash(seed, i, 7) - 0.5) * 10 : 0;
      const jy = i < n ? (hash(seed, i, 8) - 0.5) * 6 : 0;
      const p = [lerp(p0[0], p1[0], k) + jx, lerp(p0[1], p1[1], k) + jy];
      line(px, prev, p, col);
      line(px, [prev[0] + 1, prev[1]], [p[0] + 1, p[1]], core);
      prev = p;
    }
  };
  // (composed: its far sand, its bell, its near sand)
  const over = (dst: Px, src: Px): void => {
    for (let i = 0; i < src.d.length; i += 4) {
      if (!src.d[i + 3]) continue;
      for (let q = 0; q < 4; q++) dst.d[i + q] = src.d[i + q];
    }
  };
  over(out, back);
  over(out, d.px);
  const far = skin?.layers ? new Px(out.w, out.h) : undefined;
  if (far) {
    far.d.set(out.d);
    out.d.fill(0);
  }
  // (the near sand thinned before its bell, so that its bell is seen through it)
  if (!Q.bellDown) {
    const bp = pr(bellAt);
    for (let y = -7; y <= 7; y++) for (let x = -6; x <= 6; x++) {
      if ((x + y + Math.floor(t * 30)) % 2 === 0) continue;
      const X = Math.round(bp[0] + x);
      const Y = Math.round(bp[1] + y);
      if (X < 0 || Y < 0 || X >= front.w || Y >= front.h) continue;
      front.d[(Y * front.w + X) * 4 + 3] = 0;
    }
  }
  over(out, front);
  if (Q.crackle > 0) {
    for (let k = 0; k < 3; k++) {
      if (hash(k, Math.floor(t * 20), 31) > Q.crackle) continue;
      const u0 = (0.3 + hash(k, Math.floor(t * 20), 32) * 0.6) * Q.high;
      const c0 = axisAt(Q, u0);
      const r0 = radiusAt(Q, u0);
      const th = hash(k, Math.floor(t * 20), 33) * TAU;
      const p0 = pr([c0[0] + Math.cos(th) * r0, c0[1] + Math.sin(th) * r0, u0]);
      const p1 = pr([c0[0] + Math.cos(th + 1.2) * r0, c0[1] + Math.sin(th + 1.2) * r0, u0 + 8]);
      zig(out, p0, p1, k + Math.floor(t * 20) * 7, BOLT.violet, BOLT.white);
    }
  }
  // THE LIGHTNING it throws onto the floor round its foot, at the game's places and moments: crackling first, then the strike
  if (bolts) {
    for (const b of TW_BOLTS) {
      // (where it strikes: the game's own place, its floor's tiles laid on the picture as the game lays them)
      const spot = tileAt(DV_CANVAS.ax, DV_CANVAS.ay, Math.cos(b.a) * b.d, Math.sin(b.a) * b.d);
      const dt = t - b.t;
      if (dt > -0.3 && dt < 0) {
        // (crackling on the floor where it will strike)
        const n = Math.round(6 + 10 * (1 + dt / 0.3));
        for (let k = 0; k < n; k++) {
          const ang = hash(k, Math.floor(t * 30), 41) * TAU;
          const rr = 2 + hash(k, Math.floor(t * 30), 42) * 7;
          put(out, spot[0] + Math.cos(ang) * rr, spot[1] + Math.sin(ang) * rr * 0.5, k % 3 ? BOLT.violet : BOLT.white);
        }
      }
      if (dt >= 0 && dt < 0.13) {
        const from = axisAt(Q, Q.high * 0.55);
        const fp = pr(from);
        zig(out, fp, spot, Math.round(b.t * 100), BOLT.violet, BOLT.white);
        lights.push({ x: spot[0], y: spot[1], r: 40, color: '#c060ff', a: 0.4 * (1 - dt / 0.13) });
      }
      if (dt >= 0 && dt < 0.45) {
        // (its scorch on the floor, fading)
        const k = 1 - dt / 0.45;
        for (let q = 0; q < 14 * k; q++) {
          const ang = hash(q, 3, 43) * TAU;
          const rr = hash(q, 4, 43) * 6;
          put(out, spot[0] + Math.cos(ang) * rr, spot[1] + Math.sin(ang) * rr * 0.5, q % 2 ? '#2a0a10' : BOLT.deep);
        }
      }
    }
  }
  // (its bell dropped: a ring going out from it once)
  if (Q.bellDown && Q.bellDown.ring > 0 && Q.bellDown.ring < 1) {
    const bp = pr(Q.bellDown.at);
    const R = 4 + Q.bellDown.ring * 18;
    for (let k = 0; k < 40; k++) {
      const ang = (k / 40) * TAU;
      if ((k + Math.floor(Q.bellDown.ring * 10)) % 3 === 0) continue;
      put(out, bp[0] + Math.cos(ang) * R, bp[1] + Math.sin(ang) * R * 0.5, Q.glow > 0.1 ? FLAME[2] : GRIT[2]);
    }
  }
  // ITS PINK EDGE round where its sand is thick, while it lives
  if (Q.alive) {
    const W0 = out.w;
    const H0 = out.h;
    const full = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < W0 && y < H0 && out.d[(y * W0 + x) * 4 + 3] > 0;
    const edge: number[] = [];
    for (let y = 1; y < H0 - 1; y++) for (let x = 1; x < W0 - 1; x++) {
      if (full(x, y)) continue;
      let n = 0;
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) n += full(x + ox, y + oy) ? 1 : 0;
      if (n >= 6) edge.push(x, y);
    }
    for (let i = 0; i < edge.length; i += 2) put(out, edge[i], edge[i + 1], ENEMY_RIM);
  }
  // (its bell's light, the enemy's pink)
  if (Q.glow > 0.1) {
    const bp = pr(bellAt);
    lights.push({ x: bp[0], y: bp[1], r: 10 + Q.glow * 10, color: HEART[3], a: Math.min(0.6, 0.2 + Q.glow * 0.25) });
  }
  return { px: out, lights, far };
}

export { WAIST as DV_WAIST, TWIST as DV_TWIST };
