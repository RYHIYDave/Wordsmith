// THE LIGHT IN THE PORTAL, the same in every town: godot/assets/portal/shared.solid (npx tsx tools/godot_portal.ts shared <dir>; godot/scripts/portal.gd draws it).
//   `well`: its round, one picture under another, a byte a dot: 0 nothing, 1 to 13 its inks;  `map`: how early each dot tears open (1 to 255), and how far out it lies, torn;
//   `place<floor>`: what is seen when it has torn open, out of a picture of that floor as the game shows it (<dir>/<floor>.png, 1266 x 584, bare), half as large: it is far down;  `big<floor>`: the shape in every fifth.
import * as P from '../src/art/portal_anew';
import { capsule, h2, noise } from '../src/art/solid/shapes';
import { PNG } from './portal_png';
import fs from 'node:fs';

type RGB = [number, number, number];
const mx = Math.max, mn = Math.min, ab = Math.abs, PI2 = Math.PI * 2;
export const ROUND = 72, BARE = 36;
/** The mouth on the screen, its middle at (0, 0): every dot of it, and where it lies on the disc (-1 to 1). */
const HX = Math.ceil(P.WELL_R * 32) + 1, HY = Math.ceil(P.WELL_R * Math.hypot(16, 39.2)) + 1, W = HX * 2, H = HY * 2;
function at(px: number, py: number): [number, number] | null {
  // (the disc's face is a little behind the wheel's own plane; the dot's middle; 0.86: what is left of a dot by the height the wheel's middle stands at)
  const y = P.WELL_Y + 0.02, x = (px + 0.5) / 32 + y, z = ((x + y) * 16 - (py + 0.5) + Math.round(P.HIGH * 39.2) - P.HIGH * 39.2) / 39.2, u = x / P.WELL_R, v = z / P.WELL_R;
  return u * u + v * v < 1 ? [u, v] : null;
}
/** THE PLACES: which floor, the middle of what is cut out of its picture, and nine tones of its own light, dark to bright. */
/** (`mid`, `hard`, `rich`, `up`: about which lightness it is drawn apart, how much; its colour; its light) */
export const PLACES: { floor: number; x: number; y: number; mid: number; hard: number; rich: number; up: number; light: RGB[] }[] = [
  { floor: 9, x: 828, y: 446, mid: 74, hard: 1.5, rich: 1.22, up: 1.14, light: [[10, 18, 54], [16, 32, 88], [26, 52, 124], [40, 78, 160], [64, 112, 190], [100, 150, 214], [146, 188, 232], [196, 222, 244], [238, 248, 255]] },
  { floor: 10, x: 572, y: 168, mid: 80, hard: 1.3, rich: 1.2, up: 1.12, light: [[18, 20, 40], [32, 38, 46], [52, 62, 50], [82, 92, 52], [122, 122, 56], [166, 150, 62], [210, 184, 80], [242, 218, 124], [255, 246, 196]] },
  { floor: 16, x: 690, y: 160, mid: 130, hard: 1.12, rich: 1.35, up: 1.02, light: [[26, 20, 58], [48, 36, 88], [78, 56, 112], [114, 82, 126], [154, 112, 136], [196, 148, 144], [226, 186, 156], [246, 220, 184], [255, 248, 226]] },
  { floor: 3, x: 606, y: 224, mid: 80, hard: 1.35, rich: 1.1, up: 1.15, light: [[32, 12, 38], [66, 20, 42], [110, 32, 42], [158, 48, 40], [206, 76, 42], [240, 114, 54], [254, 160, 78], [255, 208, 126], [255, 246, 204]] },
];
const CYAN = P.CYAN_LIGHT, FIFTH = P.FIFTH_INK.slice(0, 9);

/** HER OWN COLOURS: grey fog and bone white, no colour on her at all. What burns pink and gold in a fifth is the wheel; whoever looks out of it stands before that as he is. */
export const MOTH_INK: RGB[] = [[10, 10, 15], [37, 37, 47], [62, 62, 75], [94, 93, 106], [112, 111, 123], [160, 157, 163], [196, 192, 191], [226, 221, 211], [252, 249, 238]];
/** THE MOTH in the light of a twentieth level: her head, dark, with its two feathers of bone and two pale eyes, and behind it her wings from edge to edge, an eye open on each. -1: none of her. x to the right, y up, both from the middle in dots. */
export function moth(px: number, py: number): number {
  const s = px < 0 ? -1 : 1, x = ab(px), y = py + 12;
  // (her head: small, round, furred; two round eyes that burn; the light behind catches its edge)
  const head = Math.hypot(x, (y + 10) * 1.05) - 11 - 1.6 * noise(Math.atan2(x, y + 10) * 9, 3, 400), eyes = Math.hypot(x - 7.6, y + 10.5) - 4.6;
  if (eyes < 0) { const g = Math.hypot(px - s * 7.6 - 1.2, y + 9.2); return g < 1.4 ? 8 : g < 2.6 ? 7 : eyes > -1.2 ? 4 : 6; }
  if (head < 0) return head > -1.3 && y > -12 ? 5 : noise(x * 0.7, y * 0.5, 401) > 0.62 ? 2 : 1;
  // (her two feathers: a stem that bows up and out, barbs combed to both sides of it, longest in the middle)
  let q = 99, along = 0, ux = 0, uy = 1;
  for (let i = 0; i < 14; i++) { const f = (t: number): [number, number] => [3.5 + 25 * t + 5 * Math.sin(t * 3.1), -1 + 43 * t - 9 * t * t], [ax, ay] = f(i / 14), [bx, by] = f((i + 1) / 14), d = capsule(x, y, 0, [ax, ay, 0], [bx, by, 0], 0, 0); if (d < q) { const l = Math.hypot(bx - ax, by - ay); q = d; along = i / 14; ux = (bx - ax) / l; uy = (by - ay) / l; } }
  const barb = 8.5 * Math.pow(Math.sin(mn(1, along * 1.02 + 0.09) * 3.0), 0.7);
  if (q < 1.0) return 7;
  if (q < barb && along < 0.97) { const n = Math.floor((x * (ux + uy * 0.55) + y * (uy + ux * 0.55)) * 0.62 + 60); return n % 2 ? (q > barb - 1.6 ? 6 : 5) : 0; }
  // (her ruff, in tufts, spread over her shoulders)
  const ra = Math.atan2(x, y + 22), ruff = Math.hypot(x * 0.8, y + 22) - 19 - 6 * noise(ra * 8, 1, 402);
  if (ruff < 0) { const k = noise(ra * 14, Math.hypot(x, y + 22) * 0.2, 403); return ruff > -1.6 ? 4 : k > 0.68 ? 3 : k > 0.4 ? 2 : 1; }
  // (her wings, to the light's own edge: veins from the shoulder, scales between them, a torn hem; the upper pair over the lower)
  const wx = x - 6, wy = y + 14, an = Math.atan2(wy, wx), far = Math.hypot(wx, wy), upper = an > -0.16, f = ((an * 4.6 + 20) % 1) - 0.5, hem = (upper ? 66 + 14 * Math.sin((an - 0.1) * 2.2) : 52 + 4 * Math.sin(an * 3)) - 8 * f * f * 4 * 0.6 - 4 * noise(an * 11, 2, 404);
  if (far > hem) return -1;
  // (an eye on each, open, looking at him)
  const [ex, ey, big] = upper ? [33, 13, 1] : [25, -34, 0.9], a = (x - ex) / (13.5 * big), b = (y - ey - (upper ? (x - ex) * 0.22 : -(x - ex) * 0.2)) / (7.6 * big), lid = a * a + ab(b) - 1;
  if (lid < 0) { const p = Math.hypot(px - s * ex - 0.8, y - ey + 0.6) / big; return lid > -0.15 ? 0 : p < 1.6 ? 0 : p < 3 ? 8 : p < 4.9 ? 7 : p < 5.9 ? 4 : 6; }
  if (lid < 0.52) return lid < 0.2 ? 5 : lid < 0.36 ? 0 : 1;
  if (hem - far < 1.4) return 6;
  if (ab(f) > 0.5 - 1.0 / mx(9, far)) return 0;
  if (ab(an + 0.16) < 0.035) return 0;
  const sc = h2(Math.floor(far / 4.5), Math.floor(an * 12 + (Math.floor(far / 4.5) & 1) * 0.5), 405);
  return hem - far < 6 ? (sc > 0.5 ? 4 : 3) : far > 30 && far < 36 ? 1 : sc > 0.82 ? 3 : sc > 0.42 ? 2 : 1;
}

export async function bake(pack: (file: string, more: object, pics: any[]) => void, dir: string): Promise<void> {
  const cols = 9, rows = ROUND / cols, well = Buffer.alloc(W * cols * H * rows), map = Buffer.alloc(W * H * 2), pics: any[] = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const q = at(x - HX, y - HY);
    if (!q) continue;
    const [u, v] = q;
    for (let n = 0; n < ROUND; n++) well[((Math.floor(n / cols) * H + y) * cols + (n % cols)) * W + x] = 1 + P.wellDot(u, v, n / ROUND);
    // (IT TEARS OPEN along one rip down its length, crooked, no two bends alike, which gapes to both sides; the last of the light hangs on the stones. Never from the middle in arms:
    //  whatever turns about a point with arms is a sign none of ours may be)
    const K = [[-1.05, 0.1], [-0.78, -0.09], [-0.5, 0.16], [-0.31, -0.02], [-0.04, 0.12], [0.2, -0.17], [0.38, -0.04], [0.7, -0.2], [1.05, 0.02]], k = K.findIndex((e, n) => n + 1 < K.length && v < K[n + 1][0]), A = K[mx(0, k)], B = K[mx(0, k) + 1], mid = A[1] + ((B[1] - A[1]) * (v - A[0])) / (B[0] - A[0]);
    const off = ab(u - mid), rag = noise(v * 7 + (u > mid ? 40 : 0), off * 2.2, 411) * 0.55 + noise(v * 19 + (u > mid ? 40 : 0), off * 5, 412) * 0.45;
    map[(y * W + x) * 2] = mx(1, mn(255, Math.round((off * 0.78 + ab(v) * ab(v) * 0.22 + (rag - 0.5) * 0.3 + 0.06) * 250)));
    // (and, for the places that fly past as it spins: how far out it is, torn)
    map[(y * W + x) * 2 + 1] = mx(1, mn(255, Math.round((Math.hypot(u - 0.06, v - 0.05) * 0.82 + (noise(u * 4.2 + 9, v * 4.2, 413) - 0.5) * 0.42 + (noise(u * 11, v * 11 + 5, 414) - 0.5) * 0.16 + 0.08) * 240)));
  }
  // (and the deep with nothing in it, for a fifth: whoever looks out of that has it to himself)
  const few = BARE / cols, bare = Buffer.alloc(W * cols * H * few);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = at(x - HX, y - HY); if (q) for (let n = 0; n < BARE; n++) bare[((Math.floor(n / cols) * H + y) * cols + (n % cols)) * W + x] = 1 + P.wellDot(q[0], q[1], n / BARE, true); }
  pics.push({ key: 'bare', x: -HX, y: -HY, w: W * cols, h: H * few, b: bare });
  pics.push({ key: 'well', x: -HX, y: -HY, w: W * cols, h: H * rows, b: well }, { key: 'map', x: -HX, y: -HY, w: W, h: H, b: map });
  for (const p of PLACES) {
    const i = PNG.read(`${dir}/${p.floor}.png`), b = Buffer.alloc(W * H * 4);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      // (far down in the light: half as large as he will walk through it, dot for dot the one most of the four are of)
      const q = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, c]) => i.at(p.x + (x - HX) * 2 + a, p.y + (y - HY) * 2 + c)), mid = [0, 1, 2].map((k) => (q[0][k] + q[1][k] + q[2][k] + q[3][k]) / 4);
      const worth = (c: number[]): number => q.filter((e) => e[0] === c[0] && e[1] === c[1] && e[2] === c[2]).length * 1000 - ab(c[0] - mid[0]) - ab(c[1] - mid[1]) - ab(c[2] - mid[2]);
      const c0 = q.reduce((z, e) => (worth(e) > worth(z) ? e : z));
      // (its own light, stronger: one looks out of a dim hall into it)
      const g = c0[0] * 0.3 + c0[1] * 0.55 + c0[2] * 0.15, c = c0.map((e) => mx(0, mn(255, Math.round((p.mid + (g + (e - g) * p.rich - p.mid) * p.hard) * p.up)))); b.set([c[0], c[1], c[2], 255], (y * W + x) * 4);
    }
    pics.push({ key: `place${p.floor}`, x: -HX, y: -HY, w: W, h: H, b });
  }
  const big = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const n = at(x - HX, y - HY) ? moth(x - HX, HY - y) : -1; if (n >= 0) big.set([...MOTH_INK[n], 255], (y * W + x) * 4); }
  pics.push({ key: 'big20', x: -HX, y: -HY, w: W, h: H, b: big });
  pack('shared', { round: ROUND, bare: BARE, cols, mouth: [W, H], inks: [P.DEEP_INK, [...P.FIFTH_INK, ...P.DEEP_INK.slice(9)]], lights: [CYAN, FIFTH, ...PLACES.map((p) => p.light)], places: PLACES.map((p) => p.floor) }, pics);
  void fs;
}
