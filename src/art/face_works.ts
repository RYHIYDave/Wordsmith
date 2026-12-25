// FLOOR 15, FIRST PICTURES, THE OTHER THOUGHT: THE BLACKWORKS, where the Order boils its ink (the map, the measure and the brush are
// face_hall.ts's): one furnace, its fire the only light; long vats of boiling ink where the shelves were, iron racks of ink cast in cakes, soot.
import * as A from './solid/world';
import type { Layout, RGB, Skin, Stuff } from './solid/world';
import { capsule, h2, noise, oct } from './solid/shapes';
import { ground, pilaster, rowsOf, window } from './face_hall';
import type { Laid } from './face_floor';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
const FLOOR = 0, PANE = 1, BRICK = 2, STONE = 3, COPPER = 4, INK = 5, IRON = 6, WOOD = 7, FIRE = 8;
export const MIST = 9;
const STUFFS: Stuff[] = [
  /* flags  */ { warm: true, tones: [[24, 21, 34], [36, 32, 46], [52, 47, 60], [70, 64, 74], [92, 85, 92], [122, 114, 114], [158, 148, 140], [198, 188, 174], [236, 228, 212]] },
  /* pane   */ { tones: [[30, 28, 42], [44, 42, 58], [62, 62, 78], [84, 86, 100], [108, 112, 122], [138, 142, 146], [170, 173, 170], [205, 206, 198], [240, 238, 228]] },
  /* brick  */ { warm: true, tones: [[28, 18, 32], [42, 25, 40], [62, 34, 46], [84, 46, 52], [108, 61, 58], [138, 82, 70], [172, 112, 90], [206, 152, 124], [236, 200, 170]] },
  /* stone  */ { warm: true, tones: [[26, 22, 36], [40, 34, 50], [58, 50, 66], [80, 70, 84], [106, 94, 104], [136, 124, 128], [170, 158, 156], [206, 194, 184], [240, 232, 216]] },
  /* copper */ { warm: true, tones: [[34, 18, 32], [54, 28, 38], [80, 42, 42], [112, 60, 46], [148, 84, 54], [186, 116, 70], [220, 156, 98], [246, 202, 146], [255, 240, 206]] },
  /* ink    */ { warm: true, tones: [[17, 16, 29], [20, 19, 35], [26, 25, 44], [35, 34, 57], [48, 49, 76], [72, 76, 106], [114, 122, 148], [172, 182, 200], [234, 242, 248]] },
  /* iron   */ { warm: true, tones: [[20, 19, 34], [28, 27, 44], [40, 39, 58], [56, 55, 74], [76, 76, 94], [104, 104, 120], [142, 142, 152], [188, 188, 192], [234, 234, 232]] },
  /* wood   */ { warm: true, tones: [[28, 18, 30], [42, 28, 38], [62, 42, 46], [84, 58, 54], [110, 78, 64], [142, 104, 80], [178, 138, 106], [212, 178, 144], [240, 216, 186]] },
  /* fire   */ { tones: [[60, 18, 30], [104, 28, 32], [156, 44, 34], [204, 74, 36], [238, 116, 44], [252, 160, 66], [255, 200, 104], [255, 232, 164], [255, 250, 226]] },
  /* mist   */ { tones: [[34, 28, 42], [40, 33, 48], [47, 39, 55], [55, 46, 62], [65, 54, 70], [78, 65, 80], [95, 80, 92], [118, 100, 108], [150, 130, 132]] },
];
const HEAT: RGB[] = [[40, 18, 34], [68, 27, 38], [104, 42, 40], [146, 64, 42], [190, 96, 48], [224, 134, 62], [244, 176, 92], [252, 214, 140], [255, 242, 200]];
const hearth = { x: 63.6, y: 116 };
let spilt: number[][] = [];
const SKIN: Skin = {
  water: INK, mist: MIST, worked: [BRICK, STONE], ripple: (x, y) => Math.sin(x * 9 + Math.sin(y * 7) * 2) * 0.2,
  floor: (px, py, i, j) => {
    const w = 2, r = Math.floor(j / 1), o = (r & 1) * 1, fx = ((px + o) % w), fy = py - r, e = mn(fx, fy, w - fx, 1 - fy), s = h2(Math.floor((px + o) / w), r, 3);
    S.m = FLOOR; S.v = (s - 0.5) * 0.7 + (e < 0.025 ? -1.1 : fx < 0.07 || 1 - fy < 0.07 ? 0.4 : 0);
    // (soot lies thick round the furnace and along the feet of things)
    if (noise(px * 0.5, py * 0.5, 7) > 0.58) S.v -= 0.4;
    // a gutter of ink down the way between, from the furnace
    let k = ab(px - 62 - 0.12 * Math.sin(py * 1.3)) / 0.26;
    if (py < 117.4) k = 9;
    for (const q of spilt) k = mn(k, hy(px - q[0], (py - q[1]) * 1.4) / q[2] + (noise(px * 4, py * 4, 9) - 0.5) * 0.4);
    if (i < 52 || j < 116 || i > 73 || j > 139) k = 9;
    if (k < 1) { S.water = k; return; }
    if (k < 1.35 && ab(px - 62) < 0.6) { S.m = IRON; S.v = 0.2; }
  },
  stone: (px, py, pz, u, _x, _y, nz, what) => {
    let v = 0;
    if (ab(nz) < 0.6) {
      const uu = Number.isNaN(u) ? px + py : u, c = Math.floor(pz / 0.31), l = 0.72, q = (uu / l + (c & 1) * 0.5) % 1;
      S.m = what === 2 ? (pz > 3.7 ? STONE : BRICK) : S.m;
      v = (h2(Math.floor(uu / l + (c & 1) * 0.5), c, 5) - 0.5) * 0.8 + (pz - c * 0.31 < 0.035 || q * l < 0.03 ? -0.8 : 0) - mx(0, noise(uu * 0.6, pz * 0.4, 4) - 0.5) * 2.2;
    } else { S.m = what === 2 ? STONE : S.m; v = (noise(px, py, 8) - 0.5) * 0.3 + 0.1; }
    S.v = v;
  },
  other: (m, x, y, z) => { if (m === INK) { S.gloss = 0.8; S.v = -0.2; } else if (m === COPPER) { S.gloss = 0.7; S.v += noise(x * 2, z * 3 + y * 2, 3) > 0.62 ? -0.7 : 0.2; } else if (m === WOOD) S.v += (noise((x + y) * 1.2, z * 16, 5) - 0.5) * 0.9; },
};
/** THE FURNACE in the back wall: a brick mouth as high as two men, its fire in it, a hood that narrows to its chimney, iron round it. */
function furnace(): void {
  const { x, y } = hearth, T = A.onFace('y', y);
  const hole = (u: number, z: number): number => mx(ab(u) - 1.3, 0.35 - z, z > 1.5 ? hy(u, z - 1.5) - 1.3 : -1);
  A.carve(T((u, w, z) => mx(hole(u - x, z), -w - 1.1)), A.faceBox('y', y, x - 1.4, -1.2, 0.3, x + 1.4, 0.3, 2.9));
  A.add({ lampSafe: true, m: (_x, b, z) => (z < 0.4 && b > y ? IRON : BRICK), f: T((u, w, z) => { const g = u - x; return mx(mn(mx(ab(g) - 2.3, w - 0.5, z - 3.1), mx(ab(g) - 2.45, w - 0.62, ab(z - 3.1) - 0.13), mx(ab(g) - 2.2 + mx(0, z - 3.1) * 0.75, w - 0.42 + mx(0, z - 3.1) * 0.2, z - 6.6), mx(ab(g) - 1.9, w - 0.75, z - 0.35)), -mx(hole(g, z), -1.1 - w), -1.5 - w); }), box: A.faceBox('y', y, x - 2.5, -1.4, 0, x + 2.5, 0.8, 6.6) });
  A.add({ lampSafe: true, m: IRON, f: T((u, w, z) => { const g = u - x; return mn(mx(ab(hole(g, z) - 0.1) - 0.09, w - 0.58, -w + 0.3, 0.2 - z), mx(ab(ab(g) - 1.85) - 0.07, w - 0.57, 0.2 - w, z - 3), mx(ab(z - 2.95) - 0.06, ab(g) - 2.3, w - 0.57, 0.2 - w)); }), box: A.faceBox('y', y, x - 2.4, 0.2, 0, x + 2.4, 0.6, 3.1) });
  // the fire: lumps with a dark crust, seams between them white; torn tongues over them
  A.add({ lampSafe: true, clear: true, m: (a, _b, z) => { const t = noise(a * 3.2, z * 2.2 - 1, 21) * 1.2 + (1.9 - z) * 1.6 - ab(a - x) * 0.7; S.glow = mx(2, mn(8, 3.6 + t * 1.7)); if (z < 0.75) { const q = noise(a * 5, z * 6, 22); S.glow = q > 0.62 ? 1 : q > 0.45 ? 5 : 8; } return FIRE; }, f: T((u, w, z) => mx(hole(u - x, z), w + 0.35, -w - 1.1)), box: A.faceBox('y', y, x - 1.4, -1.1, 0.3, x + 1.4, -0.3, 2.9) });
  A.lamp(x, y + 1.0, 2.2, 27, 2.6, { fall: 60, sort: 9 });
  A.lamp(x, y - 0.2, 1.4, 3, 1.4, { fall: 2, sort: 9 });
}
/** VATS along a row: great round kettles of copper hooped with iron, each on a ring of brick; the ink in them boils, heaves and runs over. */
function vat(x0: number, x1: number, y: number, seed: number): void {
  const n = Math.round((x1 - x0) / 1.72), p = (x1 - x0) / n, R = 0.74, H = 1.3;
  for (let k = 0; k < n; k++) {
    const cx = x0 + (k + 0.5) * p, cy = y + 0.5, s = seed * 9 + k, st = { stand: true, d: cx + y + 0.5 };
    const wide = (z: number): number => R * (0.8 + 0.2 * mn(1, z / 0.6)), B: number[][] = [];
    for (let q = 0; q < 8; q++) B.push([cx + (h2(q, s, 1) - 0.5) * 0.9, cy + (h2(q, s, 2) - 0.5) * 0.9, 0.09 + 0.15 * h2(q, s, 3)]);
    const top = (a: number, b: number): number => { let t = 0; for (const [u, v, g] of B) { const e = hy(a - u, b - v); if (e < g) t = mx(t, Math.sqrt(g * g - e * e)); } return H - 0.17 + t * 0.8; };
    A.add({ ...st, m: (a, b, z) => { const q = hy(a - cx, b - cy); if (z < 0.24) return BRICK; if (q < R * 0.9 && z > H - 0.3 && z < top(a, b) + 0.03) { S.v = z > H - 0.12 ? 1.6 : 0.6; return INK; } return ab(z - 0.42) < 0.05 || ab(z - 0.92) < 0.05 || z > H - 0.05 ? IRON : COPPER; }, f: (a, b, z) => {
      const q = hy(a - cx, b - cy) + 0.01 * Math.cos(Math.atan2(b - cy, a - cx) * 12), hoop = ab(z - 0.42) < 0.05 || ab(z - 0.92) < 0.05 ? 0.03 : 0;
      return mn(mx(q - R * 0.86, z - 0.24), mx(q - wide(z) - hoop, z - H, -mx(q - R * 0.9, top(a, b) - z)), mx(ab(q - R) - 0.06, ab(z - H) - 0.05)) * 0.7;
    }, box: [cx - 0.86, cy - 0.86, 0, cx + 0.86, cy + 0.86, H + 0.2] });
    A.add({ ...st, m: INK, f: (a, b, z) => { let d = 9; const an = Math.atan2(b - cy, a - cx), q = hy(a - cx, b - cy) - wide(z) - 0.03; for (let c = 0; c < 4; c++) { const g = 0.1 + 1.45 * h2(c, s, 5), l = 0.15 + 0.9 * h2(c, s, 6); d = mn(d, mx(ab(an - g) * R - 0.05 - 0.06 * h2(c, s, 7), ab(q) - 0.045, z - H - 0.05, l - z)); } return d * 0.8; }, box: [cx - 0.86, cy - 0.86, 0, cx + 0.86, cy + 0.86, H + 0.06] });
  }
}
/** A RACK of iron and wood: on its boards ink cast in cakes, black and shining, drying toward the fire. */
function rack(x0: number, x1: number, y: number, seed: number, high = 3): void {
  const cx = (x0 + x1) / 2, hx = (x1 - x0) / 2, n = Math.round((x1 - x0) / 0.78), p = (x1 - x0) / n, H = 0.3 + (high - 1) * 0.62;
  A.add({ stand: true, d: cx + y + 0.5, m: (a, b, z) => { const u = (a - x0) / 1.72; if (ab(u - Math.round(u)) * 1.72 < 0.07 && (ab(b - y - 0.5) > 0.38 || z > H + 0.4)) return IRON; const f = (z - 0.3) / 0.62, g = f - Math.floor(f); return g > 0.95 || g < 0.12 ? WOOD : INK; }, f: (a, b, z) => {
    const u = ab(a - cx) - hx, w = ab(b - y - 0.5), g = (a - x0) / 1.72, post = mx(mn(ab(g - Math.round(g)) * 1.72, ab(u)) - 0.055, ab(w - 0.42) - 0.055, z - H - 0.5);
    let d = post;
    for (let k = 0; k < high; k++) {
      const h = 0.3 + 0.62 * k, i = Math.floor((a - x0) / p), c = a - x0 - (i + 0.5) * p;
      d = mn(d, mx(u, w - 0.46, ab(z - h) - 0.045));
      if (h2(i, k, seed) > 0.16) d = mn(d, mx(ab(c) - p * 0.36, w - 0.34, ab(z - h - 0.19) - 0.13));
      else d = mn(d, mx(ab(c) - p * 0.36, w - 0.34, z - h - 0.06, h - z) + 0.03);
    }
    return d * 0.9;
  }, box: [x0, y, 0, x1, y + 1, H + 0.55] });
}
export function layWorks(L0: Layout): Laid {
  A.roof(8.2, undefined, 7.6);
  A.colours(STUFFS, HEAT, (c) => c);
  const L = ground(L0);
  spilt = [];
  A.begin(L, SKIN, 1.95);
  for (let j = 0; j < A.H; j++) for (let i = 0; i < A.W; i++) if (A.isTall(i, j) || (j >= 114 && j <= 115 && i >= 60 && i <= 73 && A.wallHeight(i, j) > 0)) A.setWall(i, j, 3.98);
  A.faces((face, p, a, b) => {
    const n = mx(1, Math.round((b - a) / 3.4)), wide = (b - a) / n, by = (c: number): boolean => face === 'y' && p === 116 && ab(c - hearth.x) < 3.4;
    for (let i = 0; i <= n; i++) { const c = mn(b - 0.25, mx(a + 0.25, a + i * wide)); if (!by(c)) pilaster(face, p, c, 3.72); }
    for (let i = 0; i < n; i++) { const c = a + (i + 0.5) * wide; if (wide > 2.4 && !by(c) && face === 'x') window(face, p, c, 0.95, 1.95, 2.72, Math.round(c * 7 + p * 13), 5, false); }
  });
  furnace();
  // a thick pipe along the wall from the furnace, and down into the vats
  const y = 116;
  A.add({ m: COPPER, f: (a, b, z) => mn(capsule(a, b, z, [66.2, y + 0.3, 2.4], [73, y + 0.3, 2.4], 0.2, 0.2), mx(ab(((a / 1.7) % 1) - 0.5) * 1.7 - 0.08, hy(b - y - 0.3, z - 2.4) - 0.27)), box: [66, y, 2.1, 73, y + 0.6, 2.7] });
  for (const r of rowsOf(L0)) {
    const s = r.x0 * 7 + r.y;
    if (r.room !== 4) { if (h2(s, 3) < 0.5) vat(r.x0, r.x1, r.y, s); else rack(r.x0, r.x1, r.y, s); continue; }
    if (r.y === 118 ? r.x0 > 60 : (r.y - 118) % 6 === 3 || r.y > 134) vat(r.x0, r.x1, r.y, s);
    else rack(r.x0, r.x1, r.y, s, r.y > 122 ? 2 : 3);
    if (h2(s, 4) < 0.7) spilt.push([r.x0 + (r.x1 - r.x0) * h2(s, 6), r.y + 1.3, 0.4 + 0.5 * h2(s, 5)]);
  }
  for (const q of [[59.3, 123.3, 0.7], [64.6, 123.4, 0.9], [66.6, 123.5, 0.7], [71.2, 122.4, 0.8], [61.9, 119.6, 0.6], [61.4, 128.6, 0.6]]) spilt.push(q);
  for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) {
    if (L.tiles[j * L.w + i] !== 1 || L.walk[j * L.w + i] || L0.tiles[j * L.w + i] === 2) continue;
    // (a cask of finished ink)
    A.add({ stand: true, d: i + j + 1, m: (_a, _b, z) => (ab(ab(z - 0.5) - 0.28) < 0.05 ? IRON : z > 0.97 ? INK : WOOD), f: (a, b, z) => mx(oct(a - i - 0.5, b - j - 0.5, 0.42 - ab(z - 0.5) * 0.16), z - 1, -z), box: [i, j, 0, i + 1, j + 1, 1] });
  }
  A.seal();
  return { movers: [], more: {} };
}
