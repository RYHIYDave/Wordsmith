// WHAT THE CENSOR'S ENTRANCE HAS BESIDES HIM (art/censor_scene.ts): THE PAGE he strikes out, hung taller than himself; the ink that runs off
// his brush in ropes; and THE STROKE over his own name, laid on the screen itself.
// THE WRITING IS STROKES, NOT WORDS (docs/art/RULEBOOK.md, Words in the world 3: no carved words): nothing in it can be read.

import { Px } from '../engine/px';

const hash = (a: number, b: number, s: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Smooth noise along a line, 0 to 1. */
const wave = (x: number, s: number): number => {
  const i = Math.floor(x);
  const f = x - i;
  const k = f * f * (3 - 2 * f);
  return hash(i, 0, s) * (1 - k) + hash(i + 1, 0, s) * k;
};
const cl = (v: number): number => Math.max(0, Math.min(1, v));

const VELLUM = ['#17110d', '#2a1f17', '#3d2e21', '#54402d', '#6f563b'] as const;
const WOOD = ['#0d0907', '#1f140e', '#38241a', '#5a3b28', '#80583a'] as const;
const BRASS = ['#3a2a10', '#6a4e1c', '#9c7a30', '#c8a24a', '#ecd078'] as const;
export const INKS = ['#020203', '#0a0a10', '#181822', '#2c2c3c', '#5c5c76', '#a6a6c4'] as const;

/** The page: how wide, how high; its floor point is under the middle of its lower edge, `lift` below it. */
export const PAGE = { w: 316, h: 204, lift: 6, cord: 150 } as const;
/** Its lines of writing: how far down the page each one's middle is, and how high the letters stand. The first `STRUCK` were struck out before you came. */
export const ROWS = [36, 60, 84, 108, 136, 160, 184] as const;
export const STRUCK = 4;
const MARGIN = 22;

/** Whether a line's writing has a stroke at (x, y), x along the line, y from its middle; 0 none, 1 thin, 2 its heavy part. */
function script(row: number, x: number, y: number): number {
  // (words of uneven length with gaps between; each a run of leaning strokes, some tall, some hung low, joined by a hairline)
  let at = 0;
  for (let w = 0; at < PAGE.w; w++) {
    const long = 22 + Math.floor(hash(row, w, 3) * 34);
    if (x >= at && x < at + long) {
      const cell = 7;
      const c = Math.floor((x - at) / cell);
      const kind = Math.floor(hash(row * 31 + w, c, 5) * 6);
      const u = x - at - c * cell;
      const top = kind === 0 ? -8 : kind === 1 ? -7 : -4;
      const low = kind === 2 ? 8 : kind === 3 ? 7 : 4;
      if (y >= top && y <= low) {
        const lean = Math.round(-y * 0.25);
        if (u - 2 - lean >= 0 && u - 2 - lean < 2) return 2;
        if (kind === 4 && y <= -2 && u >= 2 && u <= 5) return y === -4 ? 2 : 0;
        if (kind === 5 && Math.abs(y - (u - 3)) < 1) return 1;
      }
      if (y === Math.round(3 - ((u + 7) % 7) * 0.5) && x - at > 2) return 1;
      return 0;
    }
    at += long + 9;
  }
  return 0;
}
/** A brush's bar over a line, dots of the page: how high its ink is at x (half), and whether a bristle has left it bare. */
function barAt(row: number, x: number, y: number): boolean {
  const half = 7.5 + 2 * wave(x / 23, row + 40);
  const mid = 1.6 * (wave(x / 60, row + 50) - 0.5) * 2;
  if (Math.abs(y - mid) > half) return false;
  return !(Math.abs(y - mid) > half - 3 && hash(Math.floor(x / 9), Math.round(y), row + 60) < 0.35);
}

export interface Piece {
  readonly px: Px;
  readonly ax: number;
  readonly ay: number;
}
const span = [MARGIN, PAGE.w - MARGIN] as const;

/** THE PAGE, unlit: vellum gone brown, hung on two cords from a rod, a rod along its foot; its first lines long struck out. */
export function page(): Piece {
  const px = new Px(PAGE.w + 28, PAGE.h + PAGE.cord + 12);
  const ox = 14;
  const oy = PAGE.cord;
  for (const s of [0.16, 0.84]) for (let y = 0; y < oy; y++) for (let k = 0; k < 3; k++) px.set(ox + Math.round(PAGE.w * s) + k, y, WOOD[(Math.floor((y + k * 2) / 3) % 2) + 2 - (k === 2 ? 1 : 0)]);
  for (let y = 0; y < PAGE.h; y++) {
    const inL = Math.floor(3 * wave(y / 9, 71));
    const inR = Math.floor(3 * wave(y / 7, 72));
    for (let x = inL; x < PAGE.w - inR; x++) {
      // (its hang: soft folds down it, lit from the upper left; darker to its edges)
      const fold = Math.sin(x / 27 + 0.6) * 0.5 + Math.sin(x / 11 + y / 90) * 0.18;
      const rim = Math.min(x - inL, PAGE.w - inR - x, 26) / 26;
      const v = 1.5 + fold + rim * 0.9 - (y / PAGE.h) * 0.5 + (hash(x >> 1, y >> 1, 77) - 0.5) * 0.5;
      px.set(ox + x, oy + y, VELLUM[Math.max(0, Math.min(3, Math.round(v)))]);
      if (x === inL || x === PAGE.w - inR - 1) px.set(ox + x, oy + y, VELLUM[0]);
    }
  }
  ROWS.forEach((r, row) => {
    for (let y = -10; y <= 10; y++) for (let x = span[0]; x < span[1]; x++) {
      if (script(row, x - span[0], y)) px.set(ox + x, oy + r + y, VELLUM[0]);
      if (row < STRUCK && barAt(row, x, y)) px.set(ox + x, oy + r + y, INKS[y < -5 && hash(x >> 2, row, 8) < 0.5 ? 2 : 0]);
    }
    if (row < STRUCK) for (let k = 0; k < 7; k++) {
      const x = span[0] + Math.floor(hash(k, row, 81) * (span[1] - span[0]));
      const n = 4 + Math.floor(hash(k, row, 82) * 14);
      for (let y = 0; y < n; y++) px.set(ox + x, oy + r + 7 + y, INKS[0]);
    }
  });
  for (const [y0, over] of [[-4, 12], [PAGE.h - 3, 9]] as const) for (let y = 0; y < 8; y++) for (let x = -over; x < PAGE.w + over; x++) {
    const cap = x < -over + 5 || x >= PAGE.w + over - 5;
    const tone = y < 2 ? 4 : y < 4 ? 3 : y < 6 ? 2 : 1;
    px.set(ox + x, oy + y0 + y, (cap ? BRASS : WOOD)[tone]);
  }
  return { px, ax: ox + PAGE.w / 2, ay: oy + PAGE.h + PAGE.lift };
}
/** A line's writing alight, and its light on the page about it; laid over the page, to be uncovered from one end. */
export function lit(row: number): Piece {
  const h = 34;
  const px = new Px(PAGE.w, h);
  const near = new Float32Array(PAGE.w * h);
  for (let y = 0; y < h; y++) for (let x = span[0]; x < span[1]; x++) if (script(row, x - span[0], y - h / 2)) {
    for (let b = -7; b <= 7; b++) for (let a = -7; a <= 7; a++) {
      const X = x + a;
      const Y = y + b;
      if (X < 0 || Y < 0 || X >= PAGE.w || Y >= h) continue;
      const k = 1 - Math.hypot(a, b) / 8;
      if (k > near[Y * PAGE.w + X]) near[Y * PAGE.w + X] = k;
    }
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < PAGE.w; x++) {
    const s = script(row, x - span[0], y - h / 2);
    const on = x >= span[0] && x < span[1];
    if (on && s === 2) px.d.set([255, 246, 220, 255], (y * PAGE.w + x) * 4);
    else if (on && s === 1) px.d.set([240, 206, 146, 255], (y * PAGE.w + x) * 4);
    else px.d.set([226, 170, 104, Math.round(120 * near[y * PAGE.w + x] ** 1.5)], (y * PAGE.w + x) * 4);
  }
  return { px, ax: PAGE.w / 2, ay: PAGE.h + PAGE.lift - ROWS[row] + h / 2 };
}
/** His bar of ink over a line, wet, laid from the left; uncovered as he goes. */
export function bar(row: number): Piece {
  const h = 48;
  const px = new Px(PAGE.w, h);
  for (let y = 0; y < h; y++) for (let x = span[0] - 5; x < span[1] + 5; x++) {
    const v = y - 17;
    if (barAt(row, x, v)) px.set(x, y, INKS[v < -4 && hash(x >> 3, v, 9) < 0.55 ? 4 : v < -2 && hash(x >> 2, v, 19) < 0.4 ? 3 : 0]);
  }
  for (let k = 0; k < 11; k++) {
    const x = span[0] + Math.floor(hash(k, row, 91) * (span[1] - span[0]));
    const n = 4 + Math.floor(hash(k, row, 92) * 14);
    for (let y = 0; y < n; y++) for (let a = 0; a < 2; a++) px.set(x + a, 23 + y, INKS[a === 0 && y > n - 4 ? 4 : 0]);
  }
  return { px, ax: PAGE.w / 2, ay: PAGE.h + PAGE.lift - ROWS[row] + 17 };
}

// THE STROKE OVER HIS NAME, a dot to a game pixel (two of the phone's), wider than any phone's screen; its middle at `STROKE.mid`.
export const STROKE = { w: 860, h: 230, mid: 84 } as const;
/** How far a line of the brush's hair (0 its upper edge, 1 its lower) is above or below the stroke's middle at x, as the arm rode. */
const ride = (x: number): number => 6 * Math.sin(x / 190 + 0.5) - x * 0.01 + 4;
const thick = (x: number): number => 39 + 6 * wave(x / 120, 101) - 4 * cl((x - 520) / 340);

/** The stroke, laid on: what runs down from it is the game's to move (RUNS). */
export function stroke(): Piece {
  const { w, h, mid } = STROKE;
  const px = new Px(w, h);
  const HAIRS = 74;
  for (let x = 0; x < w; x++) {
    const t = thick(x);
    const m = mid + ride(x);
    // (how much ink is left in the brush: full, then dry at its edges, the hairs parting toward the end)
    const dry = cl((x - 250) / 560);
    for (let y = Math.floor(m - t - 9); y <= m + t + 9; y++) {
      if (y < 0 || y >= h) continue;
      const v = (y - m) / t;
      const a = Math.abs(v);
      const hair = Math.floor((v * 0.5 + 0.5) * HAIRS);
      const len = hash(hair, 3, 111);
      // (its edge is hair by hair: each reaches out by its own length, and that changes slowly along)
      const reach = 0.93 + 0.13 * wave(x / 55 + hair * 7.3, 112) + (len > 0.86 ? 0.06 : 0);
      if (a > reach) continue;
      // (bare streaks: long, thin, along the way it went; at the edges first, more of them as it dries)
      const gap = wave(x / 74 + hair * 3.7, 113 + (hair % 5));
      const bare = 0.1 + 0.2 * a * a + 0.3 * dry * (0.35 + 0.65 * a);
      if (gap < bare * 0.72 && a > 0.22 - 0.2 * dry) continue;
      // (wet: ridges of ink left by the hairs, a cold light along the upper side of each; the great sheen along its shoulder)
      const ridge = wave(x / 130 + hair * 1.9, 131);
      const sheen = Math.exp(-(((v + 0.5) / 0.13) ** 2)) * (0.35 + 0.65 * wave(x / 46, 133));
      let tone = 0;
      if (ridge > 0.62) tone = 1;
      if (ridge > 0.76 && v < 0.35) tone = 2;
      if (ridge > 0.88 && v < 0.1) tone = 3;
      if (sheen > 0.42) tone = Math.max(tone, 3);
      if (sheen > 0.6 && hair % 3 !== 1) tone = 4;
      if (sheen > 0.8 && hair % 3 === 0) tone = 5;
      px.set(x, y, INKS[tone]);
    }
  }
  // (thrown off as it went: drops over and under it, each with its tail behind it)
  for (let k = 0; k < 90; k++) {
    const x = Math.floor(hash(k, 1, 151) * w);
    const up = hash(k, 2, 151) < 0.55 ? -1 : 1;
    const y = Math.round(mid + ride(x) + up * (thick(x) + 5 + 34 * hash(k, 3, 151) ** 2));
    const r = 1.2 + 3.6 * hash(k, 4, 151) ** 2.4;
    // (none over him: his mask and his hands are where the eye is)
    if (up < 0 && x > w / 2 - 100 && x < w / 2 + 130) continue;
    for (let b = -4; b <= 4; b++) for (let a = -12; a <= 12; a++) if (((a < 0 ? a / 2.4 : a / 1.1) - b * 0.25) ** 2 + b * b <= r * r && y + b >= 0 && y + b < h && x + a >= 0 && x + a < w) px.set(x + a, y + b, INKS[b < -r * 0.4 && r > 2 ? 4 : 0]);
  }
  return { px, ax: w / 2, ay: mid + 7 };
}

/** THE INK THAT RUNS DOWN FROM IT: [how far along, how wide, where its top is from the stroke's middle, how far it gets in all, how soon it starts 0 to 1]. */
export const RUNS: readonly (readonly number[])[] = Array.from({ length: 46 }, (_, k) => {
  const x = Math.floor((k + 0.15 + 0.7 * hash(k, 1, 141)) * (STROKE.w / 46));
  const wide = 2 + Math.floor(hash(k, 2, 141) ** 1.6 * 9);
  return [x - STROKE.w / 2, wide, Math.floor(ride(x) + thick(x) * 0.8) - 7, 20 + 11 * wide + Math.round(80 * hash(k, 3, 141) ** 1.6), Math.round(100 * hash(k, 5, 141)) / 100];
});

const EMBER = ['#7a1030', '#c0206a', '#ff3a78', '#ffb070', '#fff0c0'] as const;
/** THE GREAT BRUSH'S HEAD, out over the screen, going to the right: brass, and under it the hair pressed flat on the letters and dragged
 * out behind it, wet. Its anchor is where the ferrule takes the shaft; `HEAD.touch` from there is the middle of the hair on the stroke. */
export const HEAD = { w: 190, h: 170, ax: 128, ay: 14, touch: [-26, 100] } as const;
export function broom(): Piece {
  const { w, h, ax, ay } = HEAD;
  const px = new Px(w, h);
  const solid = new Uint8Array(w * h);
  const put = (x: number, y: number, c: string): void => {
    if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) return;
    px.set(x, y, c);
    solid[y * w + x] = 1;
  };
  const HAIRS = 150;
  const root = ay + 26;
  for (let k = 0; k < HAIRS; k++) {
    const u = k / (HAIRS - 1);
    // (a hair: down out of the brass, bellying out, then laid over on the page and dragged; the front ones stay under the brush)
    const long = 112 + 14 * hash(k, 1, 161);
    const back = (24 + 52 * (1 - u)) * (0.85 + 0.3 * hash(k, 2, 161));
    const tone = hash(k, 3, 161);
    for (let i = 0; i <= 150; i++) {
      const v = i / 150;
      const belly = Math.sin(Math.PI * Math.min(1, v * 1.15)) * 24 * (u - 0.35);
      const x = ax + (u - 0.5) * (34 + 34 * v) + belly - back * v ** 2.2;
      const y = root + long * v - 10 * u * v;
      let c: string = INKS[tone > 0.8 && v < 0.8 ? 3 : tone > 0.5 ? 2 : tone > 0.25 ? 1 : 0];
      if (u < 0.5 && Math.abs(v - 0.34 - 0.1 * u) < 0.07 && tone > 0.35) c = INKS[4];
      if (u < 0.4 && Math.abs(v - 0.34 - 0.1 * u) < 0.03 && tone > 0.6) c = INKS[5];
      if (v > 0.93 && u < 0.6) c = EMBER[v > 0.98 ? 4 : v > 0.96 ? 3 : 2];
      put(Math.round(x), Math.round(y), c);
      put(Math.round(x) + 1, Math.round(y), c);
    }
  }
  for (let y = ay - 8; y <= root + 4; y++) {
    const half = y < ay ? 10 : 11 + ((y - ay) / 30) * 9;
    for (let x = Math.round(ax - half); x <= ax + half; x++) {
      const u = (x - ax) / half;
      const t = Math.max(0, Math.min(4, Math.round(3.4 - (u + 0.45) ** 2 * 3.2 + (y % 9 === 4 ? -1 : 0))));
      put(x, y, BRASS[t]);
    }
  }
  // (no light through the hair: a gap closed on both sides is ink)
  for (let y = root; y < h - 1; y++) for (let x = 6; x < w - 6; x++) {
    if (solid[y * w + x] || y > root + 104) continue;
    let [l, r] = [false, false];
    for (let a = 1; a < 6; a++) { l ||= !!solid[y * w + x - a]; r ||= !!solid[y * w + x + a]; }
    if (l && r) put(x, y, INKS[0]);
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (solid[y * w + x]) continue;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (solid[(y + b) * w + x + a]) { px.set(x, y, '#ff4f8a'); break; }
  }
  return { px, ax, ay };
}
/** Its shaft, laid flat: bamboo banded in lacquer, its hands' end at the left; drawn out between his hands and the brass. */
export function shaft(): Piece {
  const px = new Px(120, 16);
  const BAM = ['#4a4232', '#746a4e', '#a29470', '#c6b890', '#e2d6b0'];
  for (let x = 0; x < 120; x++) for (let y = 0; y < 16; y++) {
    const t = y === 0 || y === 15 ? -1 : y < 4 ? 3 : y < 7 ? 4 : y < 10 ? 2 : y < 13 ? 1 : 0;
    const band = [0.18, 0.5, 0.82].some((c) => Math.abs(x / 120 - c) < 0.05);
    const node = [0.34, 0.66].some((c) => Math.abs(x / 120 - c) < 0.01);
    px.set(x, y, t < 0 ? '#ff4f8a' : band ? INKS[Math.min(4, t)] : BAM[Math.max(0, t - (node ? 1 : 0))]);
  }
  return { px, ax: 0, ay: 8 };
}
