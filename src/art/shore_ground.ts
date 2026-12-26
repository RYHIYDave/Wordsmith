// THE GROUND OF THE LAST MOORING, painted dot by dot before it is lit (ship_shore.ts floorSkin asks it): what a tide leaves when it goes. Nothing on it has a drawn edge: broad lights go over into
// one another in the sand's own grain; RIPPLES, short, broken, forking, each with a flank in the light and one out of it, follow the shore; FOAM has dried in scallops where each wave stood last;
// RUNNELS carry the last of the water back; and small things: shell grit, worm casts, the tracks of gulls and a crab, weed with its bladders, planks half sunk with the nails in them, a rope.
//   In tiles as the place has them (`x`, `y`), and in dots of the picture from the middle of his ring (`sx`, `sy`). Inside the ring almost none of it: there the marks of the fight are read.
import { h2, noise } from './solid/shapes';

export interface Shore { SAND: number; WET: number; PLANK: number; IRON: number; ROPE: number; WEED: number; SHELL: number; mid: readonly [number, number]; ring: number; inland: (x: number, y: number) => number; wet: (x: number, y: number) => number; tone?: (x: number, y: number) => number }
const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot, sin = Math.sin, cos = Math.cos;
export const GW = 2600, GH = 1500, GX = 1300, GY = 800;
const NONE = 255;
/** What is laid on the sand dot by dot: its stuff, and how much lighter or darker (`T`: told as a tone outright). */
let m: Uint8Array | null = null, v: Float32Array, lit: Uint8Array;
let W: Shore;
const at = (sx: number, sy: number): [number, number] => [(sx / 32 + sy / 16) / 2 + W.mid[0], (sy / 16 - sx / 32) / 2 + W.mid[1]];
const dot = (x: number, y: number): [number, number] => { const a = x - W.mid[0], b = y - W.mid[1]; return [(a - b) * 32, (a + b) * 16]; };
const ringed = (x: number, y: number): number => hy(x - W.mid[0], y - W.mid[1]) - W.ring;

/** DRY SAND BLOWN OVER THE WET, all from the land's side: few long tongues, each with one crisp edge toward the sea, running out in streaks behind it. How deep in one a place is
 *  (over 0: its dry part, 0 to 1 from the edge back; under 0: how near before its edge, to -1), or -9: none near. */
function tongue(x: number, y: number): number {
  const s = y, t = W.inland(x, y); let best = -9;
  const ci = Math.floor(s / 11), cj = Math.floor(t / 5.6);
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
    const i = ci + a, j = cj + b; if (h2(i, j, 915) > 0.62) continue;
    const s0 = (i + 0.2 + 0.6 * h2(i, j, 916)) * 11, t0 = (j + 0.2 + 0.6 * h2(i, j, 917)) * 5.6, L = 3.4 + 2.4 * h2(i, j, 918), B = 0.8 + 0.7 * h2(i, j, 919), u = (s - s0) / L;
    if (ab(u) >= 1) continue;
    const edge = t0 + 0.8 * B * u * u + 0.32 * sin(s * 0.9 + i) + 0.16 * sin(s * 2.3 + j * 2), d = t - edge, w = B * (1 - u * u) ** 0.75;
    if (d < 0) { if (d > -0.1 * mn(1, w * 2)) best = mx(best, d * 10); continue; }
    // (behind its broad part it runs out: long streaks, fewer and fewer)
    if (d < w * 0.8 || (d < w * 2 && noise(s * 0.26 + i * 3, t * 3.4 + 0.5 * sin(s * 0.7), 920) > 0.4 + (d / w - 0.8) * 0.36)) best = mx(best, mn(0.999, d / (w * 2)));
  }
  return best;
}
/** The sand itself: how much lighter or darker it is there, before the light: three calm tones in large shapes, dark toward the water, dry high up; the tongues over them. */
export function sandAt(x: number, y: number): number {
  const e = W.inland(x, y), r = ringed(x, y), big = noise(x * 0.34 + 2, y * 0.17, 904) * 0.7 + noise(x * 0.95, y * 0.42, 905) * 0.3, own = W.tone ? W.tone(x, y) : 0;
  let w = -0.95 + (big < 0.4 ? -0.55 : big > 0.6 ? 0.5 : 0) * (r < 1 ? 0.5 : 1);
  if (r < 0) return w + 0.1;
  w += own + (e < 3.2 + 1.2 * noise(y * 0.4, 7, 906) ? -0.4 : 0) + (own > -0.3 && e > 11 + 3 * noise(y * 0.3, 2, 907) ? 0.35 : 0);
  if (r > 0.8 && own > -1.2) {
    const t = tongue(x, y);
    if (t > -1.01 && t < 0) return w - 0.85;
    if (t >= 0) { const c = (t * 6 + 0.4 * sin(y * 1.7 + x)) % 1; return w + (t < 0.04 ? 2.4 : t > 0.4 ? 0.85 : t < 0.3 && c > 0.7 ? 1.05 : 1.6); }
  }
  // RIPPLES where the last water ran: their crests run with the shore, long and few
  const bend = noise(x * 0.5, y * 0.24, 911) * 1.1 + noise(x * 1.5, y * 0.8, 912) * 0.22, L = 0.42, q = (e + bend) / L, n = Math.floor(q), c = q - n;
  const field = e > 6.5 ? -1 : noise(x * 0.32 + 7, y * 0.22, 913) + mx(0, 1 - e / 6) * 0.3 - 0.63 - mx(0, 0.35 - r) * 0.6, there = noise(y * 0.9 + n * 11.3, n * 2.7, 914);
  if (field > 0 && e > 0.25 && there > 0.5) w += c < 0.2 ? 0.6 : c < 0.56 && c > 0.38 ? -0.6 : 0;
  return w;
}
/** Whether something lies on the sand there: [its stuff, its tone, whether that is told outright], or null. */
export function lies(x: number, y: number): [number, number, boolean] | null {
  if (!m) paint();
  const [sx, sy] = dot(x, y), i = Math.floor(sx) + GX, j = Math.floor(sy) + GY;
  if (i < 0 || j < 0 || i >= GW || j >= GH) return null;
  const k = j * GW + i;
  return m![k] === NONE ? null : [m![k], v[k], lit[k] === 1];
}
export function begin(w: Shore): void { W = w; m = null; }

function paint(): void {
  m = new Uint8Array(GW * GH).fill(NONE); v = new Float32Array(GW * GH); lit = new Uint8Array(GW * GH);
  const { SAND, WET, PLANK, IRON, ROPE, WEED, SHELL } = W;
  const put = (X: number, Y: number, stuff: number, tone: number, told = 0): void => { const x = Math.floor(X) + GX, y = Math.floor(Y) + GY; if (x < 0 || y < 0 || x >= GW || y >= GH) return; const k = y * GW + x; m![k] = stuff; v[k] = tone; lit[k] = told; };
  /** (sand made lighter or darker by a working of its own, over what the sand is there) */
  const sand = (X: number, Y: number, by: number): void => { const [x, y] = at(Math.floor(X) + 0.5, Math.floor(Y) + 0.5); put(X, Y, SAND, sandAt(x, y) * 0.6 + by); };
  const free = (X: number, Y: number, gap: number): boolean => { const [x, y] = at(X, Y); return W.inland(x, y) > 0.3 && ringed(x, y) > gap; };
  const wet = (X: number, Y: number): boolean => { const [x, y] = at(X, Y); return W.wet(x, y) > 0; };

  // --- FOAM, dried where a wave stood last: scallops, a thin broken line with its bubbles, the sand behind it still dark
  for (const [n, [e0, deep, long]] of ([[0.75, 0.5, 2.6], [1.5, 0.8, 3.7], [2.75, 1.0, 4.6], [4.3, 0.9, 5.4], [6.0, 1.1, 6.3]] as [number, number, number][]).entries()) {
    for (let y = 12; y < 72; y += 0.011) {
      const lobe = y / long + 0.35 * noise(y * 0.3, n, 921), f = lobe - Math.floor(lobe), k = Math.floor(lobe), far = deep * (0.35 + 0.9 * h2(k, n, 922)) * Math.sqrt(mx(0, 1 - (2 * f - 1) ** 2)), e = e0 + far + 0.07 * noise(y * 3, n, 923), gone = noise(y * 0.7, n + 3, 924);
      if (gone < 0.34 || h2(k, n, 925) > 0.82) continue;
      const x = W.inland(0, y) * -1 + e, [X, Y] = dot(x, y);
      if (!free(X, Y, 0.35)) continue;
      const g = noise(y * 9, n, 926);
      if (g > 0.3) { put(X, Y, SHELL, n < 2 ? -1.6 : -2.5); if (g > 0.6) put(X + 1, Y, SHELL, -3.1); if (g > 0.74) { put(X - 2, Y - 1, SHELL, -2.7); put(X - 3, Y + 1, SHELL, -3.2); } }
      sand(X - 1, Y + 1, -0.75); if (g > 0.4) sand(X - 2, Y + 1, -0.5);
    }
  }
  // --- RUNNELS: thin winding water that goes back to the sea, one bank in shade, one in the light; two run into one
  const RUN: [number, number, number, number][] = [[34.4, 48.4, 0, 1], [33.4, 51.6, 1, 0.8], [39.2, 57.6, 2, 1.1], [37.4, 31.4, 3, 0.9], [33.7, 33.2, 4, 0.8], [47.6, 50.4, 5, 0.9], [52.2, 42.4, 6, 0.7], [35.2, 61.5, 7, 0.9], [44.6, 61.0, 8, 1]];
  for (const pass of [0, 1, 2]) for (const [x0, y0, s, g] of RUN) {
    let x = x0, y = y0;
    for (let i = 0; i < 1500 && W.inland(x, y) > -0.1; i++) {
      const u = i * 0.02, dy = 0.75 * cos(u * 1.7 + s) + 0.55 * cos(u * 4.3 + s * 2) + 0.35;
      x -= 0.02 * 0.82; y += 0.02 * dy * 0.75;
      if (ringed(x, y) < 0.35) { y += y > W.mid[1] ? 0.02 : -0.02; }
      const broad = g * (1.2 + 2.2 * mn(1, i / 500) + 1.1 * noise(u * 1.3, s, 931)), [X, Y] = dot(x, y);
      for (let q = -broad - 1.5; q <= broad + 1.5; q += 0.6) {
        const over = ab(q) - broad;
        // (it runs against the shore: across it is along y)
        const PX = X - q * 0.89, PY = Y + q * 0.45;
        if (pass === 0 && over > -0.4) sand(PX, PY, q < 0 ? 0.95 : -1.3);
        if (pass === 1 && over <= -0.3) put(PX, PY, WET, 5.1 + (noise(u * 6, q * 0.5 + s, 932) > 0.66 ? 1.5 : 0) - (q > broad * 0.4 ? 0.9 : 0), 1);
      }
    }
  }
  // --- SHELLS, along the foam's lines, seldom elsewhere; each with its own shade
  for (let i = 0; i < 9000; i++) {
    const X = (h2(i, 1, 941) - 0.5) * 2 * GX * 0.96, Y = (h2(i, 2, 941) - 0.5) * 2 * 700, [x, y] = at(X, Y), e = W.inland(x, y);
    if (!free(X, Y, 0.1) || wet(X, Y)) continue;
    const thick = noise(x * 0.9, y * 0.35, 942) ** 2 * (e < 7 ? 1.15 : 0.6);
    if (h2(i, 3, 941) > thick) continue;
    const s = h2(i, 4, 941);
    if (s > 0.86) { put(X, Y, SHELL, 0.2); put(X + 1, Y, SHELL, -0.5); put(X + 2, Y, SHELL, -1.7); put(X, Y - 1, SHELL, 0.6); put(X + 1, Y - 1, SHELL, 0); sand(X + 3, Y, -1.8); sand(X + 2, Y + 1, -1.8); sand(X + 1, Y + 1, -1.6); }
    else if (s > 0.6) { put(X, Y, SHELL, -1); put(X + 1, Y, SHELL, -1.8); sand(X + 2, Y, -1.4); }
  }
  // --- WORM CASTS in companies: a little coil of squeezed sand, the hole beside it
  for (let q = 0; q < 46; q++) {
    const cx = (h2(q, 1, 951) - 0.5) * 2000, cy = (h2(q, 2, 951) - 0.5) * 1150;
    for (let i = 0; i < 9; i++) {
      const X = Math.round(cx + (h2(q, i, 952) - 0.5) * 150), Y = Math.round(cy + (h2(q, i, 953) - 0.5) * 70);
      if (!free(X, Y, 0.6) || wet(X, Y)) continue;
      const coil = ['.xo..', 'xoxo.', 'oxox-', '.---.'], big = h2(q, i, 954) > 0.5;
      coil.forEach((l, b) => [...l].forEach((c, a) => { if (c !== '.' && (big || (a < 4 && b > 0))) sand(X + a, Y + b, c === 'x' ? 1.5 : c === 'o' ? 0.2 : -1.9); }));
      sand(X + 8, Y + 2, -2.6); sand(X + 9, Y + 2, -2.2); sand(X + 9, Y + 3, 0.9);
    }
  }
  // --- TRACKS: gulls, each foot three toes and a spur, one before the other; a crab, that goes sideways, two rows of pricks
  const GULLS: [number, number, number, number][] = [[31.6, 44.6, -0.5, 15], [47.4, 34.4, 2.3, 13], [36.6, 50.4, 0.35, 17], [50.0, 44.6, 1.9, 14], [33.4, 37.4, -1.2, 9], [42.2, 55.8, -2.7, 15], [52.0, 38.6, 0.6, 10]];
  for (const [n, [x0, y0, a0, many]] of GULLS.entries()) {
    let x = x0, y = y0, a = a0;
    for (let i = 0; i < many; i++) {
      a += (h2(n, i, 961) - 0.5) * 0.5; x += cos(a) * 0.3; y += sin(a) * 0.3;
      const s = i & 1 ? 0.075 : -0.075, [X, Y] = dot(x - sin(a) * s, y + cos(a) * s);
      if (!free(X, Y, 0.3)) continue;
      for (const [t, l] of [[-0.62, 5.2], [0, 6.4], [0.62, 5.2], [Math.PI, 1.8]]) { const [dx, dy] = [(cos(a + t) - sin(a + t)) * 0.7071, (cos(a + t) + sin(a + t)) * 0.3536]; for (let q = 0; q <= l; q += 0.5) { sand(X + dx * q * 1.25, Y + dy * q * 1.25 + 1, 0.9); } }
      for (const [t, l] of [[-0.62, 5.2], [0, 6.4], [0.62, 5.2], [Math.PI, 1.8]]) { const [dx, dy] = [(cos(a + t) - sin(a + t)) * 0.7071, (cos(a + t) + sin(a + t)) * 0.3536]; for (let q = 0; q <= l; q += 0.5) sand(X + dx * q * 1.25, Y + dy * q * 1.25, -2.3); }
    }
  }
  for (const [n, [x0, y0, a0, many]] of ([[34.6, 30.6, 1.2, 70], [50.4, 47.2, 2.6, 60], [32.0, 49.0, 0.5, 46]] as [number, number, number, number][]).entries()) {
    let x = x0, y = y0, a = a0;
    for (let i = 0; i < many; i++) {
      a += 0.09 * sin(i * 0.21 + n * 2); x += cos(a) * 0.075; y += sin(a) * 0.075;
      for (const s of [-0.15, -0.09, 0.09, 0.15]) { const [X, Y] = dot(x - sin(a) * s + 0.02 * h2(i, n, 963), y + cos(a) * s); if ((i + (ab(s) > 0.1 ? 0 : 1)) % 2 === 0 && free(X, Y, 0.3)) { sand(X, Y, -2.4); sand(X, Y + 1, 0.7); } }
    }
  }
  // --- WEED by the strand: long bent ribbons out of one root, their bladders in pairs, the wet under them dark
  for (let q = 0; q < 120; q++) {
    const y0 = 14 + 56 * h2(q, 1, 971), near = h2(q, 2, 971) < 0.62, x0 = -W.inland(0, y0) + (near ? 1.3 + 1.5 * h2(q, 3, 971) : 3 + 17 * h2(q, 3, 971)), [X0, Y0] = dot(x0, y0);
    if (!free(X0, Y0, 0.5)) continue;
    const n = 3 + Math.floor(4 * h2(q, 4, 971)), a0 = 1.4 + 1.4 * (h2(q, 5, 971) - 0.5);
    for (const pass of [0, 1]) for (let b = 0; b < n; b++) {
      let X = X0, Y = Y0, a = a0 + (b - n / 2) * 0.55 + (h2(q, b, 972) > 0.6 ? Math.PI : 0); const l = 12 + 26 * h2(q, b, 973);
      for (let i = 0; i < l; i++) {
        a += 0.16 * sin(i * 0.35 + b * 2 + q); X += cos(a + 1.2) * 1.0; Y += sin(a + 1.2) * 0.5;
        if (!pass) { sand(X + 1, Y + 1, -1.9); sand(X, Y + 1, -1.9); continue; }
        const t = i / l; put(X, Y, WEED, -1.4 + 1.1 * h2(b, Math.floor(i / 3), 974)); if (t < 0.75) put(X + 1, Y, WEED, -2.5);
        if (i % 7 === 4) { put(X, Y - 1, WEED, 0.7); put(X + 1, Y - 1, WEED, -0.3); put(X + 2, Y, WEED, -1.2); }
      }
    }
  }
  // --- PLANKS half sunk: their upper face, the grain of it, one edge in the light and one in shade, nails and the rust that has run from them; the sand has taken an end
  const PLANKS: [number, number, number, number, number, number][] = [[46.9, 47.9, 0.5, 1.5, 0.17, 0.35], [33.0, 41.6, 1.25, 1.15, 0.15, 0.3], [51.7, 40.9, 2.2, 1.3, 0.16, 0.45], [37.8, 32.2, 0.1, 1.2, 0.14, 0.3], [40.4, 51.4, 2.9, 0.8, 0.13, 0.2], [31.4, 53.2, 0.8, 1.4, 0.17, 0.4], [55.6, 47.6, 1.7, 1.3, 0.16, 0.3], [43.4, 59.4, 0.3, 1.6, 0.17, 0.4]];
  for (const [n, [cx, cy, yaw, l, b, sunk]] of PLANKS.entries()) {
    const [X0, Y0] = dot(cx, cy), R = Math.ceil(l * 46) + 4;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const X = X0 + i, Y = Y0 + j, [x, y] = at(X, Y), s = (x - cx) * cos(yaw) + (y - cy) * sin(yaw), t = -(x - cx) * sin(yaw) + (y - cy) * cos(yaw);
      const end = l - 0.16 * h2(Math.floor((t + 1) * 22), n, 981), over = s + 0.3 * (noise(t * 6, s * 2 + n, 982) - 0.5) + l - sunk * 2;
      if (ab(s) > end + 0.1 || ab(t) > b + 0.09) continue;
      if (over < 0) { if (over > -0.12 && ab(t) < b) sand(X, Y, 0.7); continue; } // (sand drifted over it)
      if (s < end && ab(t) < b) {
        const g = noise(s * 2.2 + n * 5, t * 30, 983), nail = ab(ab(s - 0.1) - l * 0.62) < 0.035 && ab(ab(t) - b * 0.5) < 0.035, split = ab(t - 0.03 * sin(s * 4 + n)) < 0.012 && s > 0.1;
        put(X, Y, nail ? IRON : PLANK, nail ? 0.4 : split ? -2.8 : (g > 0.66 ? -1.4 : g < 0.32 ? 0.2 : -0.6) + (s > end - 0.1 ? 0.9 : 0));
        if (!nail && ab(ab(s - 0.1) - l * 0.62 - 0.08) < 0.06 && ab(ab(t) - b * 0.5) < 0.02) put(X, Y, IRON, -0.6);
      } else { const lee = (x - cx) * 0.92 - (y - cy) * 0.38 - (s * (0.92 * cos(yaw) - 0.38 * sin(yaw))) + (s > end ? 0.92 * cos(yaw) - 0.38 * sin(yaw) : 0); if (lee > 0) sand(X, Y, -2.2); else if (ab(t) < b + 0.045) sand(X, Y, 0.9); }
    }
  }
  // --- A ROPE's end, in lazy loops, laid of three strands
  for (const [x0, y0, a1, l, s] of [[44.8, 49.8, 2.4, 190, 1], [52.4, 43.9, 1.0, 130, 2], [34.8, 53.4, -0.4, 150, 3]] as [number, number, number, number, number][]) for (const pass of [0, 1]) {
    let [X, Y] = dot(x0, y0), a = a1;
    for (let i = 0; i < l; i += 0.5) {
      a += 0.024 * sin(i * 0.055 + s) + 0.013 + 0.012 * sin(i * 0.17); X += cos(a) * 0.5; Y += sin(a) * 0.27;
      const nx = -sin(a), ny = cos(a) * 0.6;
      if (!pass) { for (let q = 0; q < 3; q++) sand(X + nx + 1 + q * 0.5, Y + 2, -2.2); continue; }
      for (let q = -1.4; q <= 1.4; q += 0.7) put(X + nx * q, Y + ny * q, ROPE, ((i + q * 1.6) % 4.5 + 4.5) % 4.5 < 1.3 ? -2.4 : q * ny + q * nx < -0.3 ? 0.4 : -0.9);
    }
  }
}
