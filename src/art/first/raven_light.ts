// THE RAW LIGHT OF HER BONEBURST, where one of her dead goes off: cyan, torn and uneven as fire is; no spikes, no stars, no stones. It goes off white, is thrown out low over the floor and a little up, and is eaten through from its middle
// by holes as it goes, its last rags drifting up. Painted dot for dot in the five tones of her trail (raven_stroke.ts AIR), so that a word can colour it. As wide as the blow reaches (1.6 tiles: 89 dots to either side, 45 down).
export const BURST = { w: 232, h: 176, ax: 116, ay: 118 }, BURNS = 13;
const TONES = ['167fb4', '22b4d6', '3fd9e8', '9df6f2', 'ffffff'].map((c) => [0, 2, 4].map((k) => parseInt(c.slice(k, k + 2), 16)));
const chance = (a: number, b: number, c: number): number => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
const soft = (x: number, y: number, s: number): number => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (chance(i, j, s) * (1 - a) + chance(i + 1, j, s) * a) * (1 - b) + (chance(i, j + 1, s) * (1 - a) + chance(i + 1, j + 1, s) * a) * b; };
const torn = (x: number, y: number, s: number): number => (soft(x, y, s) * 4 + soft(x * 2.1, y * 2.1, s + 1) * 2.4 + soft(x * 4.3, y * 4.3, s + 2) * 1.3) / 7.7;
export function burst(i: number, kind = 0): Uint8ClampedArray {
  const { w, h, ax, ay } = BURST, d = new Uint8ClampedArray(w * h * 4), t = i / (BURNS - 1), out = 1 - (1 - Math.min(1, t * 1.25 + 0.16)) ** 3, s = 11 * kind;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = x - ax, Y = y - ay + 10 * t;
    // (the floor's round, flat; over it a low dome, higher in some places than in others)
    const up = Y < 0 ? 78 * (0.72 + 0.66 * soft(X / 26 + 9, 2, s + 5)) : 40, q0 = Math.hypot(X / 84, Y / up);
    // (licks: drawn out the way it is thrown, each bent aside as it runs, none as long as the next)
    const bx = 30 * (torn(X / 34, Y / 26, s + 20) - 0.5), by = 22 * (torn(X / 34 + 40, Y / 26, s + 21) - 0.5), a = Math.atan2((Y + by) / up, (X + bx) / 84), r = Math.hypot((X + bx) / 84, (Y + by) / up), ca = Math.cos(a), sa = Math.sin(a);
    const lick = torn(ca * 2.7 + 7 + r * 0.9 - t, sa * 2.7 + 7 - r * 1.3 + 0.6 * t, s), fine = torn(ca * 6 + 20 - r * 1.5, sa * 6 + 20 + r * 2.2 - 2 * t, s + 8), long = out * (0.5 + 1.05 * lick);
    // (near its middle it boils, farther out it licks; and holes are eaten in it from the middle outward)
    const near = Math.max(0, 1 - r / 0.55), boil = torn((X + bx * 0.6) / 13, (Y + by * 0.6 + 34 * t) / 10, s + 40), hole = torn((X + bx * 0.4) / 24 + 3, (Y + 22 * t) / 15, s + 50);
    const q = (0.35 * q0 + 0.65 * r) / long, mixed = fine * (1 - near) + boil * near, eaten = 1.3 * t ** 1.5 * (1.15 - 0.6 * Math.min(1, q)) * (0.25 + 1.5 * hole), heat = 1.2 - 0.94 * q ** 1.6 + 0.8 * (mixed - 0.5) + 0.55 * (boil - 0.5) - eaten;
    if (heat < 0.14) continue;
    const c = TONES[heat > 0.8 ? 4 : heat > 0.6 ? 3 : heat > 0.34 ? 2 : heat > 0.2 ? 1 : 0], o = (y * w + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }
  // (no crumb of a dot or two left alone in the air)
  for (let r = 0; r < 2; r++) { const a = d.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const o = (y * w + x) * 4; if (!a[o + 3]) continue; let k = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) k += a[o + (v * w + u) * 4 + 3] ? 1 : 0; if (k < 5) d[o + 3] = 0; } }
  for (let x = 0; x < w; x++) for (const y of [0, 1, h - 1, h - 2]) d[(y * w + x) * 4 + 3] = 0;
  return d;
}
