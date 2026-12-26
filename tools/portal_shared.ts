// THE LIGHT IN THE PORTAL, the same in every town: godot/assets/portal/shared.solid (npx tsx tools/godot_portal.ts shared; godot/scripts/portal.gd draws it).
//   `well`: its round, one picture under another, a byte a dot: 0 nothing, 1 to 13 its inks;  `map`: how early each dot tears open (1 to 255), and how far out it lies, torn;
//   `drift`, `hand`: what drifts in it and the hand that comes up, a byte a dot, rows of their own colours (`pal`), where each picture lies (`cells`);
//   `place<floor>`: what is seen when it has torn open (tools/portal_views.py cuts it out of a picture of that floor as the game shows it), half as large: it is far down.  Who looks out in a fifth: tools/portal_greats.ts.
import * as P from '../src/art/portal_anew';
import { noise } from '../src/art/solid/shapes';
import { PNG } from './portal_png';
import { COLD, HAND, KINDS, SPOILS, TURNS, drift, hand, spoil } from '../src/art/portal_drift';
import { sheet } from './portal_greats';
import { paintWithoutCanvas } from '../tests/helpers';

type RGB = [number, number, number];
const mx = Math.max, mn = Math.min, ab = Math.abs, PI2 = Math.PI * 2;
export const ROUND = 72, VIEWS = 'tools/portal_views';
/** The mouth on the screen, its middle at (0, 0): every dot of it, and where it lies on the disc (-1 to 1). */
const HX = Math.ceil(P.WELL_R * 32) + 1, HY = Math.ceil(P.WELL_R * Math.hypot(16, 39.2)) + 1, W = HX * 2, H = HY * 2;
function at(px: number, py: number): [number, number] | null {
  // (the disc's face is a little behind the wheel's own plane; the dot's middle; 0.86: what is left of a dot by the height the wheel's middle stands at)
  const y = P.WELL_Y + 0.02, x = (px + 0.5) / 32 + y, z = ((x + y) * 16 - (py + 0.5) + Math.round(P.HIGH * 39.2) - P.HIGH * 39.2) / 39.2, u = x / P.WELL_R, v = z / P.WELL_R;
  return u * u + v * v < 1 ? [u, v] : null;
}
export const MOUTH = [W, H];
/** Whether that dot, so far from the wheel's middle, is inside the light. */
export const inMouth = (x: number, y: number): boolean => at(Math.floor(x), Math.floor(y)) !== null;
/** Nine tones of a light of the colour `c`, from its shade (night, a little of it) to nearly white. */
const tones = (c: RGB): RGB[] => { const N: RGB = [14, 13, 44], K = [0.05, 0.15, 0.28, 0.44, 0.62, 0.8, 1]; return [...K.map((k) => c.map((v, i) => Math.round(N[i] * (1 - k) * 0.9 + v * k)) as RGB), ...[0.45, 0.84].map((k) => c.map((v) => Math.round(v + (255 - v) * k)) as RGB)]; };
/** THE PLACES, in the order they fly past: the floor, its view (tools/portal_views/<floor>.png), about which lightness it is drawn apart (`mid`) and how much (`hard`), its colour (`rich`), its light (`up`), and the nine tones of the light it throws into the town. */
export const PLACES: { floor: number; mid: number; hard: number; rich: number; up: number; light: RGB[] }[] = [
  { floor: 1, mid: 84, hard: 1.25, rich: 1.15, up: 1.1, light: tones([150, 186, 230]) },
  { floor: 12, mid: 70, hard: 1.25, rich: 1.15, up: 1.2, light: tones([92, 190, 134]) },
  { floor: 17, mid: 60, hard: 1.35, rich: 1.2, up: 1.35, light: tones([104, 214, 138]) },
  { floor: 3, mid: 84, hard: 1.2, rich: 1.12, up: 1.08, light: [[32, 12, 38], [66, 20, 42], [110, 32, 42], [158, 48, 40], [206, 76, 42], [240, 114, 54], [254, 160, 78], [255, 208, 126], [255, 246, 204]] },
  { floor: 7, mid: 104, hard: 1.35, rich: 1.15, up: 1.14, light: tones([178, 192, 228]) },
  { floor: 19, mid: 70, hard: 1.25, rich: 1.12, up: 1.15, light: tones([242, 178, 66]) },
  { floor: 9, mid: 110, hard: 1, rich: 1, up: 1, light: tones([172, 214, 168]) },
  { floor: 13, mid: 110, hard: 1.15, rich: 1.15, up: 1.06, light: tones([236, 206, 116]) },
  { floor: 2, mid: 62, hard: 1.4, rich: 1.15, up: 1.4, light: tones([96, 156, 172]) },
  { floor: 16, mid: 130, hard: 1.12, rich: 1.35, up: 1.02, light: [[26, 20, 58], [48, 36, 88], [78, 56, 112], [114, 82, 126], [154, 112, 136], [196, 148, 144], [226, 186, 156], [246, 220, 184], [255, 248, 226]] },
  { floor: 6, mid: 104, hard: 1.3, rich: 1.2, up: 1.16, light: tones([226, 202, 156]) },
  { floor: 18, mid: 88, hard: 1.4, rich: 1.1, up: 1.12, light: tones([176, 178, 238]) },
  { floor: 4, mid: 80, hard: 1.35, rich: 1.15, up: 1.12, light: tones([224, 188, 110]) },
  { floor: 11, mid: 88, hard: 1.35, rich: 1.25, up: 1.18, light: tones([164, 166, 214]) },
  { floor: 8, mid: 110, hard: 1, rich: 1, up: 1, light: tones([240, 144, 84]) },
  { floor: 14, mid: 100, hard: 1.25, rich: 1.12, up: 1.08, light: tones([216, 192, 214]) },
  { floor: 10, mid: 80, hard: 1.3, rich: 1.2, up: 1.12, light: [[18, 20, 40], [32, 38, 46], [52, 62, 50], [82, 92, 52], [122, 122, 56], [166, 150, 62], [210, 184, 80], [242, 218, 124], [255, 246, 196]] },
  // (21 THE BROKEN TUSK, the jungle; 22 THE FROZEN FALL, the lake; 23 THE LAST MOORING, the ships' graveyard: the storm's slate and sea green, and at its brightest the one lamp in the wreck)
  { floor: 21, mid: 100, hard: 1.12, rich: 1.08, up: 1.02, light: tones([186, 206, 84]) },
  { floor: 22, mid: 120, hard: 1.15, rich: 1.12, up: 1.02, light: tones([150, 200, 206]) },
  { floor: 23, mid: 64, hard: 1.32, rich: 1.2, up: 1.2, light: [[14, 18, 44], [22, 34, 66], [34, 56, 88], [54, 88, 110], [90, 126, 130], [140, 162, 144], [198, 196, 148], [238, 220, 162], [255, 246, 212]] },
];
/** Dark gold: the light of floor 15 when his strokes have run off it. */
const DUSK: RGB[] = [[14, 8, 14], [28, 16, 20], [48, 28, 22], [76, 46, 24], [108, 70, 28], [142, 96, 36], [176, 124, 48], [208, 156, 70], [240, 200, 116]];
const CYAN = P.CYAN_LIGHT, FIFTH = P.FIFTH_INK.slice(0, 9);

paintWithoutCanvas();
export async function bake(pack: (file: string, more: object, pics: any[]) => void): Promise<void> {
  const cols = 9, rows = ROUND / cols, well = Buffer.alloc(W * cols * H * rows), map = Buffer.alloc(W * H * 2), pics: any[] = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const q = at(x - HX, y - HY);
    if (!q) continue;
    const [u, v] = q;
    for (let n = 0; n < ROUND; n++) well[((Math.floor(n / cols) * H + y) * cols + (n % cols)) * W + x] = 1 + P.wellDot(u, v, n / ROUND, true);
    // (IT TEARS OPEN along one rip down its length, crooked, no two bends alike, which gapes to both sides; the last of the light hangs on the stones. Never from the middle in arms:
    //  whatever turns about a point with arms is a sign none of ours may be)
    const K = [[-1.05, 0.1], [-0.78, -0.09], [-0.5, 0.16], [-0.31, -0.02], [-0.04, 0.12], [0.2, -0.17], [0.38, -0.04], [0.7, -0.2], [1.05, 0.02]], k = K.findIndex((e, n) => n + 1 < K.length && v < K[n + 1][0]), A = K[mx(0, k)], B = K[mx(0, k) + 1], mid = A[1] + ((B[1] - A[1]) * (v - A[0])) / (B[0] - A[0]);
    const off = ab(u - mid), rag = noise(v * 7 + (u > mid ? 40 : 0), off * 2.2, 411) * 0.55 + noise(v * 19 + (u > mid ? 40 : 0), off * 5, 412) * 0.45;
    map[(y * W + x) * 2] = mx(1, mn(255, Math.round((off * 0.78 + ab(v) * ab(v) * 0.22 + (rag - 0.5) * 0.3 + 0.06) * 250)));
    // (and, for the places that fly past as it spins: how far out it is, torn)
    map[(y * W + x) * 2 + 1] = mx(1, mn(255, Math.round((Math.hypot(u - 0.06, v - 0.05) * 0.82 + (noise(u * 4.2 + 9, v * 4.2, 413) - 0.5) * 0.42 + (noise(u * 11, v * 11 + 5, 414) - 0.5) * 0.16 + 0.08) * 240)));
  }
  pics.push({ key: 'well', x: -HX, y: -HY, w: W * cols, h: H * rows, b: well }, { key: 'map', x: -HX, y: -HY, w: W, h: H, b: map });
  for (const p of PLACES) {
    const i = PNG.read(`${VIEWS}/${p.floor}.png`), b = Buffer.alloc(W * H * 4);
    if (i.w !== W || i.h !== H) throw new Error(`the view of floor ${p.floor} is ${i.w} x ${i.h}`);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      // (its own light, stronger: one looks out of a dim hall into it)
      const c0 = i.at(x, y), g = c0[0] * 0.3 + c0[1] * 0.55 + c0[2] * 0.15, c = [0, 1, 2].map((k) => mx(0, mn(255, Math.round((p.mid + (g + (c0[k] - g) * p.rich - p.mid) * p.hard) * p.up)))); b.set([c[0], c[1], c[2], 255], (y * W + x) * 4);
    }
    pics.push({ key: `place${p.floor}`, x: -HX, y: -HY, w: W, h: H, b });
  }
  // WHAT DRIFTS IN IT (src/art/portal_drift.ts): each kind turned over in TURNS pictures, near ones (as large as his chest) and far ones (half as large, half gone in the blue); and the hand
  const cells = (box: number, k: number, far: boolean): any[] => KINDS.flatMap((_, i) => Array.from({ length: TURNS }, (_q, n) => { const p = drift(i, n, box, k); return { w: box, h: box, ox: 0, oy: 0, at: (x: number, y: number) => { const o = (y * box + x) * 4, c = [p.d[o], p.d[o + 1], p.d[o + 2], p.d[o + 3]]; if (!far || !c[3]) return c; const l = Math.min(5.99, ((c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15) / 255) * 6.6), a = Math.floor(l), u = l - a; return [...[0, 1, 2].map((j) => Math.round(c[j] * 0.26 + 0.74 * (COLD[a][j] * (1 - u) + COLD[a + 1][j] * u))), 255]; } }; }));
  const S = sheet([...cells(38, 1.0, false), ...cells(24, 0.62, true)], 255, undefined, 1024), EYE = PNG.read(`${VIEWS}/9_eye.png`), T = sheet([...Array.from({ length: HAND }, (_, n) => { const p = hand(n, W, H); return { w: W, h: H, ox: -HX, oy: -HY, at: (x: number, y: number) => { const o = (y * W + x) * 4; return [p.d[o], p.d[o + 1], p.d[o + 2], p.d[o + 3]]; } }; }), ...Array.from({ length: EYE.w / 30 }, (_, n) => ({ w: 30, h: EYE.h, ox: -15, oy: -EYE.h / 2, at: (x: number, y: number) => EYE.at(n * 30 + x, y) }))], 255, undefined, 1024);
  // (after the hand, on its sheet: the Stag's eye between the firs of 9)
  pics.push({ key: 'drift', x: 0, y: 0, w: S.w, h: S.h, b: S.b }, { key: 'hand', x: 0, y: 0, w: T.w, h: T.h, b: T.b });
  // (and what falls out after him, on its own sheet: each piece's lists, where each begins)
  const L: any[] = [], lists: Record<string, Record<string, [number, number]>> = {};
  SPOILS.forEach((q, k) => { lists[q.name] = {}; q.views.forEach((v, l) => { lists[q.name][v.list] = [L.length, v.n]; for (let i = 0; i < v.n; i++) { const p = spoil(k, l, i); L.push({ w: q.box, h: q.box, ox: -q.box / 2, oy: -q.box / 2, at: (x: number, y: number) => { const o = (y * q.box + x) * 4; return [p.d[o], p.d[o + 1], p.d[o + 2], p.d[o + 3]]; } }); } }); });
  const O = sheet(L, 255, undefined, 512); pics.push({ key: 'loot', x: 0, y: 0, w: O.w, h: O.h, b: O.b });
  pack('shared', { round: ROUND, cols, mouth: [W, H], inks: [P.DEEP_INK, [...P.FIFTH_INK, ...P.DEEP_INK.slice(9)], [...DUSK, ...P.DEEP_INK.slice(9)]], lights: [CYAN, FIFTH, ...PLACES.map((p) => p.light), DUSK], places: PLACES.map((p) => p.floor), drift: { kinds: KINDS.map((k) => k.name), turns: TURNS, box: [38, 24], pal: S.pal, cells: S.cells }, hand: { pal: T.pal, cells: T.cells.slice(0, HAND), eye: T.cells.slice(HAND) }, loot: { pal: O.pal, cells: O.cells, lists } }, pics);
}
