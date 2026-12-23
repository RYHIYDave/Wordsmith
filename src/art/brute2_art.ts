// THE BRUTE REDRAWN: HIS PICTURES, a frame at a time (his sculpt, art/brute2_sculpt.ts, at his moves' poses, art/brute2_moves.ts),
// from each of his FOUR SIDES each truly turned, never one of them flipped (the art rulebook's Monsters 9, his words of 8 Dec 2026:
// “I want all mobs to have 4 real paintings for directions, and bosses to have 8”), with what his blows throw about: AFTER-IMAGES and
// a SMEAR through his strikes' two frames (Movement 9), SPEED LINES off the club's head; where his slam lands, the FLASH of it, the
// floor CRACKED out from the club's head, DUST thrown up and CHIPS of stone flung and falling back (the old brute's slam threw the
// same: Hits 4, what flies off a hit is the thing's: stone off the floor). Nothing of it glows cyan; the blow's flash is the enemy's
// gold (Pillars 4). Mock-up only: the game's brute is as it was until his yes (Godot: monster.gd BRUTE_REDRAW, off).

import { Px } from '../engine/px';
import type { Light, Sprite } from '../engine/px';
import { toSprite } from './kit';
import { BR_CANVAS, BR_EYE, GD_CANVAS, GD_ROOM, clubHead, clubOf, sculptBrute } from './brute2_sculpt';
import type { V3 } from './skeleton';
import { add, mul } from './skeleton';
import { BR_CLIPS, CH_CLIPS, GD_CLIPS, GD_DROP, GD_STRENGTH, gdSwing, poseAt } from './brute2_moves';
import type { BrClip } from './brute2_moves';
import { MIST, bigBurst, bigShock, burst, chips, crackRay, dust, ghost, line, plume, radial, smear, speedLines, withRoom } from './f9_bosses_paint';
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
  if (BR_BARE.on) return { px: d.px, lights };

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
  for (const [a, b] of c.strikes ?? []) {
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
  // sweep”, as the old red troll's does): the whole sweep from where it began, his club's colours from pink at its tail to gold at its
  // head, held a frame after the blow
  if (chief === 'guard' && BR_FX_OFF.kind !== 'smear') for (const [a, b] of c.strikes ?? []) {
    if (t < a + 0.01 || t > b + (which === 'swing' ? 0.04 * K : 0.001)) continue;
    const head: (readonly number[])[] = [];
    const mid: (readonly number[])[] = [];
    const to = Math.min(t, b);
    for (let s = 0; s <= 16; s++) {
      const q = poseAt(c, a + ((to - a) * s) / 16);
      const { end, dir } = clubOf(q);
      head.push(pr(...(add(end, mul(dir, 48 + 34 * (K - 1) + 10 * (K - 1) * (K - 2))) as unknown as [number, number, number])));
      mid.push(pr(...(add(end, mul(dir, Math.max(2, 18 - 8 * (K - 1)))) as unknown as [number, number, number])));
    }
    const fade = t > b ? 0.5 : 1;
    for (let s = 1; s <= 16; s++) {
      const u = s / 16;
      const ramp = u < 0.35 ? [FLAME[0], FLAME[1], FLAME[2]] : u < 0.7 ? [FLAME[1], FLAME[2], FLAME[3]] : [FLAME[2], FLAME[3], FLAME[4]];
      if (fade < 1 && hashOf(s, 7) > 0.6) continue;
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
  for (const [a, b] of c.strikes ?? []) {
    if (t < a + 0.03 || t > b + 0.04) continue;
    const p0 = pr(...(clubHead(poseAt(c, t - 0.02)) as unknown as [number, number, number]));
    const p1 = pr(...(clubHead(Q) as unknown as [number, number, number]));
    speedLines(out, p1[0], p1[1], p1[0] - p0[0], p1[1] - p0[1], 7, 9, 500 + Math.round(a * 10), MIST[3]);
  }
  // WHERE THE RED TROLL'S SWING LANDS (FORCE): a flash and a shock arc about 60 across where his club's head meets what stands before
  // him, held three frames, drawn over him so that it is seen from every side, from behind too
  if (chief === 'guard' && which === 'swing' && BR_FX_OFF.kind !== 'burst') {
    const [, b] = (c.strikes ?? [[0, 0]])[0];
    const after = t - b;
    // (held three frames at 1, four at 2, five at 3; the flash and its ring half as big again at 2, twice at 3, sparks and cracks too)
    const held = 0.1 + 0.034 * (K - 1);
    if (after > -1e-6 && after < held) {
      const h = pr(...(clubHead(poseAt(c, b)) as unknown as [number, number, number]));
      const k = Math.min(0.95, after / held);
      // (the attack standard of 19 Dec 2026: wider across than half as much again as he is tall at 1, a fifth wider at each step)
      const big = 1.62 * 1.24 ** (K - 1);
      bigBurst(out, h[0], h[1], 0.15 + k * 0.7, 12 * big, 91);
      if (K >= 2) radial(out, h[0], h[1], 0.15 + k * 0.6, 8 + 6 * K, 20, 34 * big, 95, '#fffaf0');
      if (K >= 3) {
        chips(out, pr, ...(clubHead(poseAt(c, b)).slice(0, 2) as [number, number]), after * 3, 99, 22);
        for (let n = 0; n < 7; n++) crackRay(out, pr, clubHead(poseAt(c, b))[0], clubHead(poseAt(c, b))[1], (n / 7) * Math.PI * 2, 30 + (n % 3) * 12, Math.min(1, after / 0.05), 0.5, 120 + n);
      }
      // (the shock arc: a ring flung out from the blow, about 60 across at 1)
      const R = (14 + 16 * k) * big;
      for (let i = 0; i < 48; i++) {
        const a0 = (i / 48) * Math.PI * 2;
        const a1 = ((i + 1) / 48) * Math.PI * 2;
        if (k > 0.5 && i % 3 === 0) continue;
        line(out, [h[0] + Math.cos(a0) * R, h[1] + Math.sin(a0) * R * 0.75], [h[0] + Math.cos(a1) * R, h[1] + Math.sin(a1) * R * 0.75], i % 2 ? FLAME[4] : '#fffaf0', k < 0.5 ? 3 : 2);
      }
      radial(out, h[0], h[1], 0.2 + k * 0.6, 10, 10, 40, 93, FLAME[4]);
      lights.push({ ...xy(h), r: 46, color: '#ffb070', a: 0.5 * (1 - k * 0.7) });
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
