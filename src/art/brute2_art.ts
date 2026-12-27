// THE BRUTE REDRAWN: HIS PICTURES, a frame at a time (his sculpt, art/brute2_sculpt.ts, at his moves' poses, art/brute2_moves.ts),
// from each of his FOUR SIDES each truly turned, never one of them flipped (the art rulebook's Monsters 9, his words of 8 Dec 2026:
// “I want all mobs to have 4 real paintings for directions, and bosses to have 8”), with what his blows throw about: AFTER-IMAGES and
// a SMEAR through his strikes' two frames (Movement 9), SPEED LINES off the club's head; where his slam lands, the FLASH of it, the
// floor CRACKED out from the club's head, DUST thrown up and CHIPS of stone flung and falling back (the old brute's slam threw the
// same: Hits 4, what flies off a hit is the thing's: stone off the floor). Nothing of it glows cyan; the blow's flash is the enemy's
// gold (Pillars 4). Mock-up only: the game's brute is as it was until his yes (Godot: monster.gd BRUTE_REDRAW, off).

import { BODY_ONLY } from './body_only';
import { Px } from '../engine/px';
import type { Light, Sprite } from '../engine/px';
import { toSprite } from './kit';
import { BR_CANVAS, BR_EYE, GD_CANVAS, GD_ROOM, clubHead, clubOf, sculptBrute } from './brute2_sculpt';
import type { V3 } from './skeleton';
import { add, mul } from './skeleton';
import { BR_CLIPS, CH_CLIPS, GD_CLIPS, GD_DROP, GD_STRENGTH, gdSwing, poseAt } from './brute2_moves';
import type { BrClip } from './brute2_moves';
import { MIST, bigBurst, bigShock, burst, chips, crackRay, dust, ghost, plume, smear, speedLines, withRoom } from './f9_bosses_paint';
import { FLAME } from './mkit';

/** The bare test's switch: on, his pictures with every effect left out (no arc, smear, after-image, speed lines, flash, dust,
 *  crack); for its films only, never baked. */
export const BR_BARE = { on: false };
/** FOR THE FORCE CARD'S MEASURES ONLY (tools/guardian_force_points.ts): one effect of the red troll's swing left out, so that its
 *  own pixels are told from the rest by the difference ('smear': his club's glowing sweep; 'burst': the flash where it lands). */
export const BR_FX_OFF = { kind: '' };
// (the slam's burst: the floor cracked, the shock ring and its plume, the flash, the dust and the chips where it lands)

/** His sides, as Godot numbers a figure baked from four (scripts/baked_figure.gd frame): 0 toward the eye facing right, 1 away facing
 *  right, 2 toward the eye facing left, 3 away facing left. `turn`: degrees to his left from the first. */
export const BR_SIDES: readonly { name: string; turn: number }[] = [
  { name: 'front', turn: 0 },
  { name: 'back', turn: 90 },
  { name: 'frontL', turn: -90 },
  { name: 'backL', turn: 180 },
];

/** His lists as the game has the brute's (godot/assets/monsters/lists.json "brute"), those made so far. */
export const BR_LISTS: readonly { name: string; fps: number; frames: number }[] = ['idle', 'walk', 'attack', 'die', 'chargeWind', 'charge', 'chargeStop'].map((name) => ({ name, fps: BR_CLIPS[name].fps, frames: BR_CLIPS[name].frames }));

/** His pool of light: the enemy's pink, dim, about his chest. */
export const BR_AURA: Light = { x: BR_CANVAS.ax, y: BR_CANVAS.ay - 40, r: 52, color: '#ff3a78', a: 0.13 };
/** The leader's: bigger, a little brighter. */
export const CH_AURA: Light = { x: BR_CANVAS.ax, y: BR_CANVAS.ay - 52, r: 66, color: '#ff3a78', a: 0.16 };
/** The leader's lists as the game has his (godot/assets/monsters/lists.json "chieftain"). */
export const CH_LISTS: readonly { name: string; fps: number; frames: number }[] = ['idle', 'walk', 'attack', 'die', 'swing'].map((name) => ({ name, fps: CH_CLIPS[name].fps, frames: CH_CLIPS[name].frames }));

/** The red troll's lists as the game has his (godot/assets/monsters/lists.json "guardian"), in that order. */
export const GD_LISTS: readonly { name: string; fps: number; frames: number }[] = ['idle', 'walk', 'attack', 'die', 'swing', 'chargeWind', 'charge', 'chargeStop'].map((name) => ({ name, fps: GD_CLIPS[name].fps, frames: GD_CLIPS[name].frames }));
/** His pool of light: the enemy's pink, a size up again, about his chest. */
export const GD_AURA: Light = { x: GD_CANVAS.ax, y: GD_CANVAS.ay - 54, r: 70, color: '#ff3a78', a: 0.16 };
/** Which troll: the green (false), his pack's leader (true), the red troll ('guard'). */
export type Who = boolean | 'guard';
const clipsOf = (who: Who): Record<string, BrClip> => (who === 'guard' ? GD_CLIPS : who ? CH_CLIPS : BR_CLIPS);

/** Lay one picture over another where it has colour. */
function over(dst: Px, src: Px): void {
  for (let i = 0; i < src.d.length; i += 4) {
    if (!src.d[i + 3]) continue;
    dst.d[i] = src.d[i];
    dst.d[i + 1] = src.d[i + 1];
    dst.d[i + 2] = src.d[i + 2];
    dst.d[i + 3] = src.d[i + 3];
  }
}

const yawOf = (v: number): number => 45 + BR_SIDES[v].turn;
const timeOf = (c: BrClip, i: number): number => (c.loop ? (i / c.fps) % c.long : Math.min(c.long, i / c.fps));

/** One frame of him: list `which` frame `i`, from side `v` (BR_SIDES). His picture on his canvas, and its lights. */
export function brPainted(which: string, i: number, v: number, chief: Who = false): { px: Px; lights: Light[] } {
  const room = chief === 'guard' ? GD_ROOM : { left: 0, top: 0 };
  return withRoom(room.left, room.top, () => paintedIn(which, i, v, chief, room));
}
function paintedIn(which: string, i: number, v: number, chief: Who, room: { left: number; top: number }): { px: Px; lights: Light[] } {
  // (the red troll's swing at the film's strength: GD_STRENGTH, 3 the one baked)
  const K = chief === 'guard' && which === 'swing' ? GD_STRENGTH.k : 1;
  const c = chief === 'guard' && which === 'swing' ? gdSwing(K) : clipsOf(chief)[which];
  const t = timeOf(c, i);
  const yaw = yawOf(v);
  const Q = poseAt(c, t);
  const d = sculptBrute('front', Q, yaw);
  const pr = (f: number, l: number, u: number): readonly number[] => d.at([f, l, u]);
  const out = new Px(d.px.w, d.px.h);
  const lights: Light[] = [];
  if (Q.eyes > 0.3) for (const e of d.eyes) lights.push({ ...xy(d.at(e)), r: 3, color: BR_EYE[2], a: 0.35 });
  // (THE BARE TEST, the dispatcher's of 19 Dec 2026: “Effects cannot carry a weak motion. The body has to hit.”: him alone, every
  // effect out, his club's own burning bands kept, for the bare films)
  if (BR_BARE.on || BODY_ONLY.on) return { px: d.px, lights };

  // THE FLOOR CRACKED where his slam lands (under him), from the club's head out
  const T3 = c.slam ?? 0;
  const at3 = c.slam !== undefined ? landOf(c, t) : null;
  if (at3 && t >= T3 && BR_FX_OFF.kind !== 'burst') {
    const after = t - T3;
    const k = Math.min(1, after / 0.12);
    const cr = new Px(out.w, out.h);
    const big = chief === 'guard' ? 2.4 : 1;
    for (let n = 0; n < 7; n++) crackRay(cr, pr, at3[0], at3[1], (n / 7) * Math.PI * 2 + 0.3, (16 + (n % 3) * 7) * big, k, 1, 71 + n);
    // (thinning away before the rampage ends, so that nothing of it is left to vanish at once as he goes back to his stand)
    const life = Math.min(0.72, c.long - T3 - 0.02);
    const left = 1 - Math.max(0, Math.min(1, (after - life * 0.58) / (life * 0.42)));
    for (let y = 0; y < cr.h; y++) for (let x = 0; x < cr.w; x++) {
      const i = (y * cr.w + x) * 4;
      if (!cr.d[i + 3] || hashOf(x - room.left, y - room.top) >= left) continue;
      for (let q = 0; q < 4; q++) out.d[i + q] = cr.d[i + q];
    }
  }
  // HIS STRIKES: after-images of where he was a third and two thirds of a frame ago, and the smear the club's head swept, under him
  // (THE RED TROLL'S SWING HAS ONE SWIPE AND NOTHING BESIDE IT: `swept`, below)
  const oneSwipe = chief === 'guard' && which === 'swing';
  for (const [a, b] of oneSwipe ? [] : c.strikes ?? []) {
    if (t < a - 1e-6 || t > b + 0.034) continue;
    for (const [dt, k] of [[0.033, 0.45], [0.017, 0.7]] as const) {
      const tg = Math.max(a, t - dt);
      if (tg >= t - 1e-6) continue;
      ghost(out, sculptBrute('front', poseAt(c, tg), yaw).px, MIST, k, 300 + Math.round(tg * 100));
    }
    const head: (readonly number[])[] = [];
    const mid: (readonly number[])[] = [];
    const from = Math.max(a, t - 0.075);
    for (let s = 0; s <= 10; s++) {
      const ts = from + ((Math.min(t, b) - from) * s) / 10;
      const q = poseAt(c, ts);
      const { end, dir } = clubOf(q);
      head.push(pr(...(add(end, mul(dir, 44)) as unknown as [number, number, number])));
      mid.push(pr(...(add(end, mul(dir, 24)) as unknown as [number, number, number])));
    }
    if (chief === 'guard') continue;
    if (t <= b + 1e-6 && t - from > 0.01) smear(out, head, 3, MIST, 1, mid);
  }
  // THE RED TROLL'S BLOWS GLOW (FORCE, the dispatcher's of 19 Dec 2026: “an arc that GLOWS in his club's pink-to-gold for the whole
  // sweep”, as the old red troll's does): his slam's, the whole sweep from where it began, from pink at its tail to gold at its head;
  // his swing's, the sheet his club itself tears (`swept`)
  if (oneSwipe && BR_FX_OFF.kind !== 'smear') swept(out, pr, c, t);
  if (chief === 'guard' && !oneSwipe && BR_FX_OFF.kind !== 'smear') for (const [a, b] of c.strikes ?? []) {
    if (t < a + 0.01 || t > b + 0.001) continue;
    const head: (readonly number[])[] = [];
    const mid: (readonly number[])[] = [];
    const to = Math.min(t, b);
    for (let s = 0; s <= 16; s++) {
      const q = poseAt(c, a + ((to - a) * s) / 16);
      const { end, dir } = clubOf(q);
      head.push(pr(...(add(end, mul(dir, 48)) as unknown as [number, number, number])));
      mid.push(pr(...(add(end, mul(dir, 18)) as unknown as [number, number, number])));
    }
    for (let s = 1; s <= 16; s++) {
      const u = s / 16;
      const ramp = u < 0.35 ? [FLAME[0], FLAME[1], FLAME[2]] : u < 0.7 ? [FLAME[1], FLAME[2], FLAME[3]] : [FLAME[2], FLAME[3], FLAME[4]];
      smear(out, head.slice(s - 1, s + 1), 4, ramp, 1, mid.slice(s - 1, s + 1));
    }
  }
  // HIS OTHER MOVES' DUST, under him (the helper's review, 11 Dec 2026: dust drawn over his legs turned him to a blob): his foot
  // scraping the floor before his rush, his feet skidding as he pulls up, the floor shaken as he falls and the club let go hitting it
  // (the red troll's follow-through drags him round: his left foot slides in dust as the blow carries him)
  if (chief === 'guard' && which === 'swing') for (const at of [0.6, 0.7]) dust(out, pr, Q.footL[0], Q.footL[1], (t - at) / 0.35, 81 + at * 100, 7 + 4 * (K - 1), 18 * (1 + 0.5 * (K - 1)));
  if (chief === 'guard' && which === 'swing' && K >= 2) for (const at of [0.6, 0.66]) dust(out, pr, Q.footR[0], Q.footR[1], (t - at) / 0.4, 85 + at * 100, 6 * (K - 1), 16 * K);
  // (FORCE, the red troll's charge: dust kicked up at every step of his run, a spray of it ahead of his feet as he skids, longer than he
  // is, and his foot's scraping before it throws more)
  if (chief === 'guard' && which === 'charge') {
    const ph = ((t / c.long) % 1 + 1) % 1;
    for (const [f, o] of [[Q.footR, 0], [Q.footL, 0.5]] as const) dust(out, pr, f[0] - 6, f[1], ((ph - o + 1) % 1) / 0.75, 97 + o * 10, 10, 20);
  }
  if (chief === 'guard' && which === 'chargeStop' && t < 0.62) {
    const k = t / 0.62;
    for (let j = 0; j < 7; j++) dust(out, pr, (Q.footL[0] + Q.footR[0]) / 2 + 8 + j * 13 * (0.4 + k), (j % 2 ? 1 : -1) * (6 + j * 2.5), 0.15 + k * 0.8, 101 + j, 10, 16 + j * 2);
  }
  if (chief === 'guard' && which === 'chargeWind') for (const at of [0.3, 0.42, 0.54, 0.66]) dust(out, pr, Q.footR[0] - 8, Q.footR[1], (t - at) / 0.35, 63 + at * 100, 8, 20);
  if (which === 'chargeWind') for (const at of [0.42, 0.66]) dust(out, pr, Q.footR[0] - 4, Q.footR[1], (t - at) / 0.4, 61 + at * 100, 5, 12);
  if (which === 'chargeStop' && t < 0.55) {
    for (const f of [Q.footL, Q.footR]) dust(out, pr, f[0] + 4, f[1], 0.25 + t / 0.75, 67 + Math.round(f[1]), 6, 14);
  }
  if (which === 'die') {
    // (the club's one puff where it strikes the floor: the red troll's where his club lands, GD_DROP, as its head hits and the haft
    // slaps down after it; the brutes' where theirs does)
    if (chief === 'guard') dust(out, pr, GD_DROP.head[0] + 10, GD_DROP.head[1], (t - 0.29) / 0.6, 71, 10, 24);
    else dust(out, pr, -12, -30, (t - 0.42) / 0.5, 71, 5, 12);
    dust(out, pr, (Q.fallAt ?? 10) + 26, 0, (t - 0.78) / 0.27, 73, 12, 36);
    // (FORCE: the red troll comes down in a cloud of dust wider than he is long, thrown up along the whole of him, and again where his
    // chest slams back down; gone before his last frame)
    if (chief === 'guard') {
      plume(out, pr, (Q.fallAt ?? 10) + 30, 0, (t - 0.78) / 0.26, 72, 87, 18, 20);
      for (let j = 0; j < 5; j++) dust(out, pr, (Q.fallAt ?? 10) + 4 + j * 14, (j % 2 ? 1 : -1) * 14, (t - 0.8 - j * 0.01) / 0.24, 89 + j, 10, 22);
    }
  }
  // (FORCE, the dispatcher's of 19 Dec 2026: the red troll's slam bursts wider than he is tall, a ring of shock and dust out along the
  // floor and the stone thrown up, under him)
  if (chief === 'guard' && at3 && t >= T3 - 1e-6 && BR_FX_OFF.kind !== 'burst') {
    bigShock(out, pr, at3[0], at3[1], 48, (t - T3) / 0.27, 6, 77);
    plume(out, pr, at3[0], at3[1], (t - T3) / 0.27, 24, 83, 12, 12);
  }
  if (at3 && t >= T3 - 1e-6) {
    const life = Math.min(0.72, c.long - T3 - 0.02);
    dust(out, pr, (Q.footL[0] + Q.footR[0]) / 2, (Q.footL[1] + Q.footR[1]) / 2, (t - T3) / Math.min(0.5, life), 53, 6, 16);
  }
  over(out, d.px);
  // (FORCE: speed lines streaming off the red troll as he runs)
  if (chief === 'guard' && which === 'charge') {
    const ph = ((t / c.long) % 1 + 1) % 1;
    for (const u of [20, 40, 60]) {
      const a = pr(-8, 0, u);
      const b = pr(12, 0, u);
      speedLines(out, a[0], a[1], b[0] - a[0], b[1] - a[1], 4, 16, 600 + u + Math.round(ph * 6), MIST[3]);
    }
  }
  // OFF HIS STRIKES: speed lines off the club's head, the way it goes
  for (const [a, b] of oneSwipe ? [] : c.strikes ?? []) {
    if (t < a + 0.03 || t > b + 0.04) continue;
    const p0 = pr(...(clubHead(poseAt(c, t - 0.02)) as unknown as [number, number, number]));
    const p1 = pr(...(clubHead(Q) as unknown as [number, number, number]));
    speedLines(out, p1[0], p1[1], p1[0] - p0[0], p1[1] - p0[1], 7, 9, 500 + Math.round(a * 10), MIST[3]);
  }
  // WHERE THE RED TROLL'S SWING LANDS: a flash no more than twice as broad as his club's head, in two pictures, over him so that it is
  // seen from behind too. (26 Dec 2026, the owner, playing: “The guardian swing is way too big a glitching out”: till then a fan three
  // clubs long, cut off at the picture's edge, and a ring of rays as broad as two of him, five pictures long.)
  if (oneSwipe && BR_FX_OFF.kind !== 'burst') {
    const b = (c.strikes ?? [[0, 0]])[0][1];
    const n = Math.round((t - b) * 30);
    if (n === 0 || n === 1) {
      const h = pr(...(clubHead(poseAt(c, b)) as unknown as [number, number, number]));
      const h0 = pr(...(clubHead(poseAt(c, b - 0.012)) as unknown as [number, number, number]));
      struck(out, h[0], h[1], Math.atan2((h[1] - h0[1]) / 0.8, h[0] - h0[0]), n);
      lights.push({ ...xy(h), r: 26, color: '#ffb070', a: n ? 0.2 : 0.45 });
    }
  }
  // THE SLAM: its flash, the dust thrown up, the chips of stone flung up and falling back; dust off his feet as he lands
  if (at3 && t >= T3 - 1e-6 && BR_FX_OFF.kind !== 'burst') {
    const after = t - T3;
    const p = pr(at3[0], at3[1], 2);
    burst(out, p[0], p[1], after / 0.2, 16, 9);
    // (FORCE: the red troll's slam: a flash of his club's fire over the blow)
    if (chief === 'guard') bigBurst(out, p[0], p[1] - 4, after / 0.22, 13, 79);
    // (all of it gone by the end of the blow's pictures: nothing left to vanish at once as he goes back to his stand)
    const life = Math.min(0.72, c.long - T3 - 0.02);
    dust(out, pr, at3[0], at3[1], after / life, 31, 12, 34);
    chips(out, pr, at3[0], at3[1], after * Math.max(1, 0.9 / life), 47, 16);
    if (after < 0.25) lights.push({ ...xy(p), r: 40, color: '#ffb070', a: 0.45 * (1 - after / 0.25) });
  }
  return { px: out, lights };
}
/** HOW LONG THE SHEET HANGS behind the red troll's club (seconds); how fast it is eaten up after the blow, and its last picture then. */
const HANGS = 0.075;
const GONE = 0.11;
const LAST = 0.05;
/** THE RED TROLL'S SWIPE: the one sheet his club tears out of the air, laid from the places the club itself has been: from over his fist to its
 *  very tip and no further, its front edge the club where it is painted now, its tail where the club was HANGS ago, never before the blow
 *  began. White gold at the wood, gold, pink, dark at the tail; torn along the way it goes, in streaks, its tail frayed; after the blow
 *  it runs on with the club and is eaten up from its tail. */
function swept(out: Px, pr: (f: number, l: number, u: number) => readonly number[], c: BrClip, t: number): void {
  const [a, b] = (c.strikes ?? [[0, 0]])[0];
  if (t < a + 0.01 || t > b + LAST) return;
  const from = Math.max(a, t - HANGS);
  const eaten = Math.max(0, (t - b) / GONE);
  const N = 90;
  const M = 96;
  // (laid from its tail to the club, the younger over the older)
  const at = Array.from({ length: N + 1 }, (_, i) => {
    const { end, dir } = clubOf(poseAt(c, from + ((t - from) * i) / N));
    return [pr(...(add(end, mul(dir, 12)) as unknown as [number, number, number])), pr(...(add(end, mul(dir, 47)) as unknown as [number, number, number]))] as const;
  });
  for (let i = 0; i < N; i++) for (let j = 0; j <= M; j++) {
    const z = j / M;
    // (each streak of it, some four dots broad, has a tail of its own; thin toward the fist, whole at the head)
    const lane = Math.floor(z * 13);
    const short = 0.34 * hashOf(lane, 3) + 0.5 * (1 - z) ** 1.6 + 0.85 * eaten;
    const [p0, p1] = [at[i], at[i + 1]];
    const x0 = p0[0][0] + (p0[1][0] - p0[0][0]) * z;
    const y0 = p0[0][1] + (p0[1][1] - p0[0][1]) * z;
    const x1 = p1[0][0] + (p1[1][0] - p1[0][0]) * z;
    const y1 = p1[0][1] + (p1[1][1] - p1[0][1]) * z;
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let s = 0; s < steps; s++) {
      const u = (i + s / steps) / N;
      if (u < short) continue;
      // (how young it is there: 0 where its streak ends, 1 at the wood; its outer rim a tone brighter, its inner a tone darker)
      const y = (u - short) / Math.max(0.05, 1 - short) + 0.16 * (hashOf(lane, 5) - 0.5) + (z > 0.86 ? 0.14 : z < 0.3 ? -0.16 : 0);
      const col = y > 0.9 ? '#fffaf0' : y > 0.7 ? FLAME[4] : y > 0.48 ? FLAME[3] : y > 0.26 ? FLAME[2] : y > 0.1 ? FLAME[1] : FLAME[0];
      const X = Math.round(x0 + ((x1 - x0) * s) / steps);
      const Y = Math.round(y0 + ((y1 - y0) * s) / steps);
      if (X >= 0 && Y >= 0 && X < out.w && Y < out.h) out.set(X, Y, col);
    }
  }
}
/** The flash where it meets what stands there, thrown the way the blow goes (`way`): picture 0 a torn splash of it, long before the blow and
 *  short behind it, no two of its tongues alike; picture 1 only the few sparks that fly on. */
function struck(out: Px, x: number, y: number, way: number, n: number): void {
  const put1 = (a: number, r: number, q: number, col: string): void => {
    const X = Math.round(x + Math.cos(a) * r - Math.sin(a) * q);
    const Y = Math.round(y + (Math.sin(a) * r + Math.cos(a) * q) * 0.8);
    if (X >= 0 && Y >= 0 && X < out.w && Y < out.h) out.set(X, Y, col);
  };
  const P = 11;
  for (let i = 0; i < P; i++) {
    const off = ((i + 0.9 * (hashOf(i, 11) - 0.5)) / P) * Math.PI * 2 - Math.PI;
    const a = way + off * 0.92;
    const on = 0.5 + 0.5 * Math.cos(off);
    const L = (9 + 25 * on ** 1.5) * (0.6 + 0.6 * hashOf(i, 13));
    if (n === 0) {
      const w = 3.5 + 3 * hashOf(i, 17);
      for (let r = 0; r <= L; r += 0.5) for (let q = -w * (1 - r / L); q <= w * (1 - r / L); q += 0.5) put1(a, r, q, r > L * 0.74 ? FLAME[2] : r > L * 0.52 ? FLAME[3] : r > 7 + 3 * on ? FLAME[4] : '#fffaf0');
    } else if (on > 0.45 && i % 4 !== 1) {
      for (let r = L * 0.95; r <= L * 1.35 + 3; r += 0.5) for (const q of [0, 1]) put1(a, r, q, r > L * 1.2 ? FLAME[4] : FLAME[3]);
    }
  }
}
const xy = (p: readonly number[]): { x: number; y: number } => ({ x: p[0], y: p[1] });
const hashOf = (x: number, y: number): number => {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Where his slam's club head meets the floor, his own lengths about the floor point under him at moment `t` (it lands at the slam's
 *  moment and stays where it landed: the ground the game carries him over is already taken off at the slam). */
function landOf(c: BrClip, t: number): V3 | null {
  const T3 = c.slam ?? 0;
  if (t < T3 - 1e-6) return null;
  const h = clubHead(poseAt(c, T3));
  const by = c.carry ? c.carry(t) - c.carry(T3) : 0;
  return [h[0] - by, h[1], 0];
}

/** The same frame as the game holds a figure (cropped, its floor point kept; its pool of light behind it). */
export function brSprite(which: string, i: number, v: number, chief: Who = false): Sprite {
  const f = brPainted(which, i, v, chief);
  const cv = chief === 'guard' ? GD_CANVAS : BR_CANVAS;
  return toSprite({ px: f.px, lights: f.lights }, chief === 'guard' ? GD_AURA : chief ? CH_AURA : BR_AURA, cv.ax, cv.ay);
}
