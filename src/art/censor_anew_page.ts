// WHAT THE CENSOR PAINTED ANEW STRIKES OUT IN HIS ENTRANCE (art/censor_scene.ts, its beats and its lines' places as they were passed): in place of the page
// of writing A SLAB OF MARBLE taller than himself, broken along its top, with THREE GREAT FACES cut in it, side by side, still alive: light in their
// eyes, breath on their cheeks, their mouths open and whispering. His first stroke goes through the three pairs of eyes, his second through the breath of
// them, his third through the mouths, and stops half way. What he has struck is grey stone.
import { Px } from '../engine/px';
import { hash } from './kit';
import { ramp7 } from './anew_solid';
import { INKY } from './censor_anew';
import { PAGE, ROWS } from './censor_page';
import type { Piece } from './censor_page';

const W = PAGE.w, H = 214;
/** Its foot stands on the floor: the floor point is as far under the lines as under the page's. */
const AY = PAGE.h + PAGE.lift;
type RGB = readonly number[];
const DEAD = ramp7('#1c2136', '#2f3650', '#495069', '#676d83', '#8a8f9f', '#aeb1b8', '#d2d1cf');
const ALIVE = ramp7('#3c2a42', '#6b4450', '#a06a5c', '#cf9a72', '#eec494', '#fbe4ba', '#fffaea');
const FIRE = ramp7('#a02a5a', '#e0506e', '#ff8a58', '#ffb45c', '#ffd884', '#fff0c0', '#fffdf0');

const g = (x: number, s: number): number => Math.exp(-((x / s) ** 2));
const sm = (v: number): number => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); };
/** [middle, half-width, jaw's share of it, how heavy the brow, how long the nose, hair: 0 curls, 1 parted and long, 2 none and lined, beard] */
const FACES = [[56, 44, 0.8, 1, 1, 0, 1], [160, 41, 0.62, 0.4, 0.86, 1, 0], [262, 45, 0.76, 1.3, 1.1, 2, 0]] as const;
/** How far a dot of the slab stands out toward the eye; how deep in a hollow it is; whose. */
const HT = new Float32Array(W * H), EYE = new Uint8Array(W * H), MOUTH = new Uint8Array(W * H), OUT = new Uint8Array(W * H), SKIN = new Uint8Array(W * H);
const top = (x: number): number => 30 + 12 * Math.abs(((x / 74) % 2) - 1) + 9 * hash(Math.floor(x / 13), 1, 3) + 3 * hash(Math.floor(x / 4), 2, 3) - (x > 120 && x < 205 ? 12 : 0);
{
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    OUT[i] = x >= 3 * hash(y >> 3, 1, 5) && x < W - 3 * hash(y >> 3, 2, 5) && y > top(x) ? 1 : 0;
    let z = 0.5 * hash(x >> 4, y >> 4, 7);
    for (const [cx, hw, jaw, brow, nose, hair, beard] of FACES) {
      const X = x - cx, a = Math.abs(X), eyeY = ROWS[4], mouthY = ROWS[6];
      // (the head: from under the hair to the chin at the slab's foot)
      const v = (y - 128) / 84, wide = hw * (v < 0 ? Math.max(0, 1 - Math.abs(v / 0.86) ** 2.7) ** 0.5 : Math.max(0, 1 - (1 - jaw) * v ** 1.4) * Math.sqrt(Math.max(0, 1 - Math.max(0, v - 0.62) ** 2 * 3.2)));
      if (wide > 2 && a < wide) {
        SKIN[i] = 1;
        let h = 26 * Math.sqrt(1 - (a / wide) ** 2) ** 0.8 * (0.86 + 0.14 * sm((210 - y) / 30));
        // the brow, the sockets, the nose, the cheeks, the lips, the chin
        h += 5 * brow * g(y - (eyeY - 13) - 0.012 * X * X * (brow > 0.8 ? -1 : 1), 5) * (1 - g(a, 5) * 0.4) * (a < hw * 0.74 ? 1 : 0.3);
        h -= 9 * g(a - 19, 11) * g(y - eyeY + 1, 8.5);
        h += 5.5 * g(a - 19, 8.5) * g(y - eyeY, 5.2);
        const nk = sm((y - (eyeY - 10)) / 34) * sm((eyeY + 36 * nose - y) / 5);
        h += (6 + 9 * nk) * g(X, 4.6 + 3.4 * nk) * sm((y - (eyeY - 14)) / 10) * sm((eyeY + 36 * nose - y) / 4);
        h += 3.6 * g(a - 9, 3.8) * g(y - (eyeY + 31 * nose), 4.4);
        h += 5 * g(a - 27, 12) * g(y - (eyeY + 21), 12);
        h -= 3 * g(a - 25, 7) * g(y - (mouthY - 6), 13);
        h += 5.5 * g(a, 15) * (g(y - mouthY + 7.5, 3) + 1.2 * g(y - mouthY - 8, 3.6));
        h += 5 * g(a, 11) * g(y - mouthY - 21, 6);
        if (a < 14.5 && Math.abs(y - mouthY) < 5.6 * Math.sqrt(1 - (a / 14.5) ** 2)) { h -= 12; MOUTH[i] = 1; }
        const ex = a - 19, ey = y - eyeY + 0.06 * ex * ex * 0.3;
        if (Math.abs(ex) < 9 && Math.abs(ey) < 4.4 * Math.sqrt(1 - (ex / 9) ** 2)) EYE[i] = Math.hypot(ex + (X > 0 ? 1 : -1) * 1.5, ey * 1.1) < 2.7 ? 2 : 1;
        if (Math.abs(Math.abs(ey) - 5) < 0.9 && Math.abs(ex) < 9.5) h += 2.4;
        if (hair === 2) h += 1.6 * Math.sin((y - 84) / 2.6) * g(y - 98, 13) * g(a, 26);
        if (beard && y > mouthY - 2 - 0.02 * a * a && !MOUTH[i] && !(a < 11 && y < mouthY + 13)) h += 4 + 2.6 * Math.sin(X / 2.7 + 2.4 * Math.sin(y / 7 + cx)) + 1.5 * Math.sin(y / 3.4 + X / 6);
        z = Math.max(z, h);
      }
      // the hair
      const r = Math.hypot(X / (hw + 6), (y - 110) / 62);
      if (hair === 0 && r < 1 && y < 122 - a * 0.1 && (y < 92 + 0.012 * X * X || a > hw * 0.86)) z = Math.max(z, 24 + 6 * Math.abs(Math.sin(X / 6.2 + 1.7 * Math.sin(y / 6)) * Math.sin(y / 5.6 + 1.3 * Math.sin(X / 8))) - 13 * r * r);
      if (hair === 1 && Math.hypot(X / (hw + 9), (y - 118) / 72) < 1 && (y < 86 + 0.02 * X * X || a > hw * 0.84 - 0.03 * (y - 120)) && y < 212) z = Math.max(z, 24 + 3.2 * Math.sin((a - (y - 60) * 0.32 + 3 * Math.sin(y / 16)) / 2.3) - 8 * (a / hw) ** 2);
    }
    HT[i] = z;
  }
}
/** Its seven tones, 0 to 6, lit from the upper left, its own shadows on it. */
const TONE = new Float32Array(W * H);
{
  const h = (x: number, y: number): number => (x < 0 || y < 0 || x >= W || y >= H ? 0 : HT[y * W + x]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, dx = (h(x + 1, y) - h(x - 1, y)) / 2, dy = (h(x, y + 1) - h(x, y - 1)) / 2, n = 1 / Math.hypot(dx, dy, 1.25);
    let l = (-dx * -0.6 * -1 + 0) * 0;
    l = (dx * 0.62 + dy * 0.52 + 1.25 * 0.6) * n;
    let sh = 0;
    for (let k = 1; k < 26; k++) if (h(Math.round(x - k * 0.76), Math.round(y - k * 0.64)) > HT[i] + k * 0.72 + 1.2) { sh = 1; break; }
    let occ = 0;
    for (let k = 0; k < 8; k++) { const a = k * 0.785; occ += Math.max(0, h(Math.round(x + Math.cos(a) * 5), Math.round(y + Math.sin(a) * 5)) - HT[i] - 1) / 40; }
    TONE[i] = 1.1 + 4.6 * Math.max(0, l) * (sh ? 0.3 : 1) - Math.min(1.6, occ * 1.5) + (hash(x >> 1, y >> 1, 9) - 0.5) * 0.25;
  }
}
const col = (px: Px, x: number, y: number, c: RGB, a = 255): void => { px.d.set([c[0], c[1], c[2], a], (y * px.w + x) * 4); };
const tone = (i: number, up = 0): number => Math.max(0, Math.min(6, Math.floor(TONE[i] + up)));

/** THE SLAB, dead: grey stone; its broken edge; its thickness down its right side. */
export function slab(): Piece {
  const px = new Px(W + 28, H + 6);
  const ox = 14, on = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < W && y < H && OUT[y * W + x] === 1;
  for (let y = 0; y < H + 4; y++) for (let x = 0; x < W + 12; x++) {
    if (on(x, y)) {
      const i = y * W + x, rim = !on(x, y - 2) || !on(x - 2, y);
      col(px, ox + x, y, DEAD[EYE[i] === 2 ? 1 : MOUTH[i] ? 0 : rim ? 6 : tone(i, -0.4)]);
    } else for (let k = 1; k < 11; k++) if (on(x - k, y + (k >> 1))) { col(px, ox + x, y, DEAD[k < 3 ? 2 : hash(x >> 2, y >> 3, 3) > 0.6 ? 1 : 0]); break; }
  }
  return { px, ax: ox + W / 2, ay: AY };
}
/** One band of it still alive, warm, its eyes or its mouths alight; laid over the slab, to be uncovered from one end. */
export function alive(row: number): Piece {
  const h = 110, y0 = ROWS[row] - h / 2, px = new Px(W, h);
  const lo = ROWS[row] - (row === 4 ? 54 : 12), hi = ROWS[row] + (row === 6 ? 17 : 12);
  for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) {
    const Y = y + y0, i = Y * W + x;
    if (Y < lo || Y >= hi || Y >= H || !SKIN[i]) continue;
    // (up the brow the life in it thins out, dot by dot)
    if (row === 4 && Y < ROWS[4] - 22 && hash(x >> 1, Y >> 1, 13) > (Y - lo) / 32) continue;
    const e = EYE[i], m = MOUTH[i];
    if (e) col(px, x, y, FIRE[e === 2 ? 2 : 5]);
    else if (m) { const q = (Y - ROWS[6] + 5) / 10 + 0.1 * Math.sin(x / 2.1); col(px, x, y, FIRE[q > 0.72 ? 5 : q > 0.5 ? 3 : q > 0.3 ? 1 : 0]); }
    else {
      let glow = 0;
      for (const [cx] of FACES) glow = Math.max(glow, row === 4 ? Math.max(g(x - cx - 19, 13), g(x - cx + 19, 13)) * g(Y - ROWS[4], 9) : row === 6 ? g(x - cx, 19) * g(Y - ROWS[6], 11) : 0);
      col(px, x, y, ALIVE[tone(i, 0.25 + 1.1 * glow)]);
    }
  }
  return { px, ax: W / 2, ay: AY - ROWS[row] + h / 2 };
}
/** His stroke through a band, wet, laid from the left; uncovered as he goes. */
export function struck(row: number): Piece {
  const h = 58, mid = 19, px = new Px(W, h);
  const wave = (x: number, s: number): number => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return hash(i, s, 7) * (1 - k) + hash(i + 1, s, 7) * k; };
  for (let y = 0; y < h; y++) for (let x = 13; x < W - 12; x++) {
    const half = 9.5 + 2.6 * wave(x / 26, row + 40), m = mid + 2.6 * (wave(x / 60, row + 50) - 0.5) * 2, v = (y - m) / half, hair = Math.floor((v * 0.5 + 0.5) * 17);
    if (Math.abs(v) > 0.84 + 0.2 * wave(x / 19 + hair * 3, row + 60) || x < 13 + 9 * hash(hair, row, 3) || x > W - 13 - 12 * hash(hair, row, 4)) continue;
    let t = wave(x / 44 + hair * 3.7, row + 70) > 0.62 ? 3 : wave(x / 30 + hair * 5, row + 71) > 0.5 ? 2 : 1;
    if (v < -0.2 && wave(x / 28 + hair * 7, row + 72) > 0.72) t = v < -0.45 ? 5 : 4;
    col(px, x, y, INKY[t]);
  }
  for (let k = 0; k < 15; k++) {
    const x = 22 + Math.floor(hash(k, row, 91) * (W - 46)), n = 5 + Math.floor(24 * hash(k, row, 92) ** 1.7), w = 2 + (hash(k, row, 93) > 0.6 ? 1 : 0);
    for (let y = 0; y < n && mid + 8 + y < h; y++) for (let a = 0; a < w; a++) col(px, x + a, mid + 8 + y, INKY[a === 0 && y > n - 5 ? 5 : a === 0 ? 3 : 1]);
    if (mid + 9 + n < h) for (let a = -1; a <= w; a++) for (let q = 0; q < 2; q++) col(px, x + a, mid + 7 + n + q, INKY[1]);
  }
  return { px, ax: W / 2, ay: AY - ROWS[row] + mid };
}
