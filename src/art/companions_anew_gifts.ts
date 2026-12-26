// WHAT EACH OF THE SIX LEAVES WHERE IT BITES (art/companions_anew.ts), in the friend's cyan: a shape with a body, a dark rim, a lit upper edge, every step of it
// crisp; no thin line, no dust of dots; gone in under a third of a second.
//   HAWK      four broad talons that close on the struck place: his next hit there is a sure one
//   SNAKE     THE GREATEST FANGS OF ALL: two long bent ones come down into the foe from above and stand in the wound four pictures, the venom running
//             down in them; then it bursts forward out of the wound in torn drops, the great ones in front, each with its thread
//   WOLF      a pair of jaws that shut and hold
//   BAT       heavy drops drawn up out of the bite to its mouth
//   FOX       three gusts, broad before and torn behind, thrown off its flanks as it darts away
//   TORTOISE  a bent wall of plates like its own shell's, stood up before its face one after another
// And THE STRIKE'S OWN WAKE: for two pictures one torn sheet of air behind what strikes, broad at its end (not the snake's: its neck is its trail).
import type { Px } from '../engine/px';
import { rgba } from '../engine/px';
import type { V3 } from './skeleton';
import type { Kind } from './companions_art_moves';

type P2 = readonly [number, number];
type Tones = readonly [string, string, string];
const CYAN: Tones = ['#0b5f80', '#22c4d8', '#c6fff8'];
const VENOM: Tones = ['#0a5a68', '#1fc4b4', '#c2ffe6'];
const WIND: Tones = ['#2b6f8c', '#7fd0da', '#e2fbf8'];
const AIR: Tones = ['#5b90a8', '#8fc4d0', '#d2eef0'];
/** How long a gift is seen (seconds). */
export const GIFT_SECS = 0.3;

/** The dots inside some outlines. */
function mask(px: Px, polys: readonly (readonly P2[])[]): Uint8Array {
  const m = new Uint8Array(px.w * px.h);
  for (const q of polys) {
    const y0 = Math.max(1, Math.floor(Math.min(...q.map((p) => p[1])))), y1 = Math.min(px.h - 2, Math.ceil(Math.max(...q.map((p) => p[1]))));
    for (let y = y0; y <= y1; y++) for (let x = 1; x < px.w - 1; x++) {
      const X = x + 0.5, Y = y + 0.5;
      let on = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > Y !== q[j][1] > Y && X < ((q[j][0] - q[i][0]) * (Y - q[i][1])) / (q[j][1] - q[i][1]) + q[i][0]) on = !on;
      if (on) m[y * px.w + x] = 1;
    }
  }
  return m;
}
/** Some shapes laid: a dark rim, the body, light along the edge that is turned up and to the left. `under`: only where nothing of the animal is (or where nothing was: a map of it). */
function lay(px: Px, polys: readonly (readonly P2[])[], c: Tones, o: { alpha?: number; under?: boolean | Uint8Array } = {}): void {
  const m = mask(px, polys), W = px.w, [r, b, l] = c.map((q) => rgba(q));
  const inn = (k: number): boolean => m[k] === 1 && m[k - 1] === 1 && m[k + 1] === 1 && m[k - W] === 1 && m[k + W] === 1;
  for (let k = W; k < m.length - W; k++) {
    if (!m[k] || (o.under && (o.under === true ? px.d[k * 4 + 3] > 200 : o.under[k]))) continue;
    const t = !inn(k) ? r : !inn(k - 1) || !inn(k - W) ? l : b;
    px.d[k * 4] = t[0]; px.d[k * 4 + 1] = t[1]; px.d[k * 4 + 2] = t[2]; px.d[k * 4 + 3] = o.alpha ?? 255;
  }
}
const along = (a: P2, b: P2, k: number): P2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
/** A wedge from `root` to `tip`, `w` broad at its root. */
const wedge = (root: P2, tip: P2, w: number, bend = 0): P2[] => {
  const dx = tip[0] - root[0], dy = tip[1] - root[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, m = along(root, tip, 0.55);
  return [[root[0] + nx * w, root[1] + ny * w], [m[0] + nx * (w * 0.75 + bend), m[1] + ny * (w * 0.75 + bend)], tip, [m[0] - nx * (w * 0.75 - bend), m[1] - ny * (w * 0.75 - bend)], [root[0] - nx * w, root[1] - ny * w]];
};
/** A drop, its round end at `p`, its tail the way it came from. */
const drop = (p: P2, from: P2, r: number, long: number): P2[] => {
  const dx = from[0] - p[0], dy = from[1] - p[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, q: P2[] = [];
  for (let i = 0; i <= 8; i++) { const a = (-105 + (i * 210) / 8) * (Math.PI / 180), c = -Math.cos(a) * r, s = Math.sin(a) * r; q.push([p[0] + ux * c - uy * s, p[1] + uy * c + ux * s]); }
  q.push([p[0] + ux * long, p[1] + uy * long]);
  return q;
};
/** How far before the snake's snout its wound is, and how long its two fangs of light are (picture dots). */
export const WOUND = 18;
const FANG = 34;
/** A fang that stands on its point `e`: `long` high, `w` broad at its root, bowed the way it strikes (`sd`: to the right 1, to the left -1). How far to the side its middle is, `u` of the way up. */
const bowed = (u: number, sd: number): number => sd * (12 * Math.sin(Math.PI * 0.7 * u) - 2 * u);
const fangSide = (e: P2, long: number, w: number, sd: number, u: number, s: number): P2 => [e[0] + bowed(u, sd) + s * w * Math.pow(u, 0.72), e[1] - long * u];
const fang = (e: P2, long: number, w: number, sd: number): P2[] => {
  const U = [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 0.96], R = U.map((u) => fangSide(e, long, w, sd, u, 1)), L = U.map((u) => fangSide(e, long, w, sd, u, -1));
  return [...R, [e[0] + bowed(1, sd) + w * 0.5, e[1] - long * 1.02], [e[0] + bowed(1, sd) - w * 0.7, e[1] - long * 0.99], ...L.reverse()];
};
/** What runs down in it, from `a` to `b` of its way down. */
const vein = (e: P2, long: number, w: number, sd: number, a: number, b: number): P2[] => {
  const U = [0, 0.25, 0.5, 0.75, 1].map((k) => 1 - (a + (b - a) * k)), at2 = (u: number, s: number, i: number): P2 => [e[0] + bowed(u, sd) + s * w * (0.55 + 0.12 * i) * Math.min(1, u * 5 + 0.2), e[1] - long * u];
  return [...U.map((u, i) => at2(u, 1, i)), ...U.map((u, i) => at2(u, -1, i)).reverse()];
};
/** A thread that a drop draws behind it: from as broad as `w` to nothing, a little bent. */
const thread = (p: P2, from: P2, w: number): P2[] => {
  const dx = from[0] - p[0], dy = from[1] - p[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, far: P2 = [from[0] + dx * 0.6, from[1] + dy * 0.6], m: P2 = [from[0] + nx * 1.2, from[1] + ny * 1.2];
  return [[p[0] + nx * w, p[1] + ny * w], [m[0] + nx * 0.7, m[1] + ny * 0.7], [far[0] + nx * 0.5, far[1] + ny * 0.5], [far[0] - nx * 0.5, far[1] - ny * 0.5], [m[0] - nx * 0.7, m[1] - ny * 0.7], [p[0] - nx * w, p[1] - ny * w]];
};
/** A torn sheet along some points, thin at the first, `w` broad at the last, its thin end in rags. */
function sheet(line: readonly P2[], w: number, seed: number): P2[] {
  const L: P2[] = [], R: P2[] = [], n = line.length - 1;
  line.forEach((p, i) => {
    const q = line[Math.min(n, i + 1)], o = line[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy) || 1, k = i / n;
    const h = w * Math.pow(k, 0.8) * (i % 2 ? 1 : 0.62 + 0.3 * Math.abs(Math.sin(seed + i * 2.1)));
    L.push([p[0] - (dy / d) * h, p[1] + (dx / d) * h]); R.push([p[0] + (dy / d) * h * 0.85, p[1] - (dx / d) * h * 0.85]);
  });
  return [...L, ...R.reverse()];
}

/** What is laid on a picture of a bite (behind the biter, so that its jaws, its talons and its face stay in sight; the drops and the gusts before it): `since` its blow; `at`: where a point of its space is on the picture; `tip(t)`: where the end it strikes with is; `mid`: its middle now. */
export function layGift(px: Px, k: Kind, since: number, at: (p: V3) => P2, tip: (since: number) => V3, mid: V3): void {
  // (the snake's begins a picture before the blow: its fangs come down)
  if (since < (k === 'snake' ? -1.01 / 30 : -1e-6) || since > GIFT_SECS - 1e-6) return;
  const age = since / GIFT_SECS, T0 = tip(0), T: V3 = k === 'wolf' ? [T0[0] + 6, T0[1], T0[2]] : T0, c = at(T), last = age > 0.72;
  if (k === 'hawk') {
    const r = 17 - 10 * Math.min(1, since / 0.1), l = last ? 6 : 10;
    lay(px, [[1, 0.5], [1, -0.5], [-1, 0.5], [-1, -0.5]].map(([x, y]) => wedge([c[0] + x * (r + l) * 0.8, c[1] + y * (r + l) * 1.15], [c[0] + x * r * 0.55, c[1] + y * r * 0.8], last ? 2.2 : 3.8, x * y > 0 ? 1.2 : -1.2)), CYAN, { under: true });
  } else if (k === 'snake') {
    // (the way it strikes on the picture, and the wound: before its snout, where the foe is)
    const q = at([T0[0] + 10, T0[1], T0[2]]), n = Math.hypot(q[0] - c[0], q[1] - c[1]) || 1, wx = (q[0] - c[0]) / n, wy = (q[1] - c[1]) / n, way = Math.atan2(wy, wx), W: P2 = [c[0] + wx * WOUND, c[1] + wy * WOUND], sd = wx < 0 ? -1 : 1;
    const step = Math.round(since * 30);
    if (step < 4) {
      // (two fangs, each as long as its head and neck: above the foe as it strikes, then in the wound for four pictures; the venom runs down in them)
      const high = step < 0 ? 15 : step === 0 ? 1 : 0;
      for (const [x, y, k2] of [[9, -2, 0.92], [-7, 1.5, 1]] as const) {
        const e: P2 = [W[0] + sd * x, W[1] + y - high];
        lay(px, [fang(e, FANG * k2, 6.2 * k2, sd)], CYAN);
        const run = Math.min(1, (step + 2) / 5), r0 = Math.max(0.12, run - 0.45);
        lay(px, [vein(e, FANG * k2, 2.5, sd, r0, run)], ['#0c8f7e', '#eafff2', '#ffffff']);
      }
    } else {
      // (then it bursts forward out of the wound: torn drops, the great ones in front, the small behind, each with its thread)
      const s = since - 4 / 30 + 0.1;
      const D = ([[-0.05, 345, 4.6], [0.34, 292, 4], [-0.42, 268, 3.6], [0.66, 214, 2.9], [-0.74, 196, 2.6], [0.12, 150, 2.4], [-0.2, 104, 2], [0.36, 86, 1.8]] as const).map(([a, v, r]) => {
        const g = (t: number): P2 => [W[0] + Math.cos(way + a) * v * t * (1 - 1.5 * t), W[1] + Math.sin(way + a) * v * t * (1 - 1.5 * t) * 0.85 - 22 * t + 130 * t * t];
        return { p: g(s), o: g(Math.max(0, s - 0.075)), r: r * (step > 7 ? 0.75 : 1) };
      });
      const T2: Tones = ['#17a99c', '#17a99c', '#17a99c'];
      for (const d of D) lay(px, [thread(d.p, d.o, d.r * 0.6)], T2);
      for (const d of D) lay(px, [drop(d.p, d.o, d.r, d.r * 2.8)], VENOM);
    }
  } else if (k === 'wolf') {
    const shut = Math.min(1, since / 0.07), gap = 11 * (1 - shut), w = 13;
    for (const s of [-1, 1]) {
      const y0 = c[1] + s * (gap + 1.5), q: P2[] = [];
      // (the jaw: a bow of light, its fangs standing out of it toward the other's)
      for (let i = 0; i <= 8; i++) { const a = i / 8 - 0.5; q.push([c[0] + a * 2 * w, y0 + s * (9.5 - 26 * a * a)]); }
      const teeth = 4;
      for (let i = 0; i < teeth; i++) {
        const xr = w * 0.86 - ((i + 0) / teeth) * w * 1.72, xl = xr - (w * 1.72) / teeth, xm = (xr + xl) / 2 + s * 1.4, big = i === 0 || i === teeth - 1 ? 1 : 0.62;
        q.push([c[0] + xr, y0 + s * 3.6], [c[0] + xm, y0 - s * (last ? 0.5 : 4.4 * big)]);
      }
      q.push([c[0] - w * 0.86, y0 + s * 3.6]);
      lay(px, [q], CYAN, { under: true });
    }
  } else if (k === 'bat') {
    const to = at(tip(since));
    for (let i = 0; i < 4; i++) {
      const s = (since - i * 0.045) / 0.15;
      if (s < 0 || s > 1) continue;
      const go = (u: number): P2 => { const a: P2 = [c[0] + (i % 2 ? 9 : -7) * Math.sin(Math.PI * Math.min(1, u)) + 1, c[1] + 15 - 15 * u], b2 = along(a, [to[0], to[1] + 1], u); return b2; };
      lay(px, [drop(go(s), go(Math.max(0, s - 0.25)), 3.7 - 1.2 * s, 9 - 2.5 * s)], CYAN);
    }
  } else if (k === 'fox') {
    const m = at(mid), d0 = at([mid[0] + 10, mid[1], mid[2]]), ux = (d0[0] - m[0]) / 10, uy = (d0[1] - m[1]) / 10;
    [[-9, 0, 25], [1, 0.03, 30], [9, 0.015, 21]].forEach(([off, wait, long], i) => {
      const s = since - wait;
      if (s < 0) return;
      const f = 4 + 95 * s, l = long * (last ? 0.55 : Math.min(1, 0.5 + s * 7));
      const pt = (k2: number): P2 => { const u = f + 6 - k2 * l + l; const b = Math.sin(k2 * 2.6) * 4 * (i - 1 || 0.6); return [m[0] - ux * u + 0 * uy + b * 0.2, m[1] - uy * u + off + b]; };
      lay(px, [sheet([0, 0.17, 0.34, 0.5, 0.67, 0.84, 1].map(pt), last ? 1.7 : 2.9, i * 3)], WIND);
    });
  } else {
    // (the plates: a bent wall of them before its face, edge to edge, stood up one after another from the middle out; its head and its foreleg stay before them)
    const body = Uint8Array.from({ length: px.w * px.h }, (_, i) => (px.d[i * 4 + 3] > 200 ? 1 : 0)), h = at([T0[0] - 4, T0[1], T0[2]]), d0 = at(mid), d1 = at([mid[0] + 10, mid[1], mid[2]]), way = Math.atan2(d1[1] - d0[1], d1[0] - d0[0]);
    [-0.5, 0.5, -1.5, 1.5].forEach((o, i) => {
      const s = since - i * 0.025;
      if (s < 0) return;
      const a0 = way + o * 0.86, p: P2 = [h[0] + Math.cos(a0) * 15, h[1] + Math.sin(a0) * 15], g = Math.min(1, 0.55 + s / 0.06) * (last ? 0.72 : 1), r = 8 * g;
      const hex = (q: number): P2[] => [0, 1, 2, 3, 4, 5].map((j) => { const a = (j * 60 + 30) * (Math.PI / 180); return [p[0] + Math.cos(a) * r * q, p[1] + Math.sin(a) * r * q * 1.08] as P2; });
      lay(px, [hex(1)], ['#0b5f80', '#1798b8', '#c6fff8'], { alpha: 235, under: body });
      if (!last) lay(px, [hex(0.52)], ['#22c4d8', '#8af4f0', '#ffffff'], { alpha: 245, under: body });
    });
  }
}
/** The wake of the strike: behind the end that strikes, along the way it has come these last two pictures. */
export function layWake(px: Px, path: readonly P2[], w: number, seed: number): void {
  if (path.length < 3) return;
  lay(px, [sheet(path, w, seed)], AIR, { under: true });
}
