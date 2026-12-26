// WHERE A PIECE OF THE FROZEN FALL STANDS IN THE MIST WOLF'S LAKE (src/art/wolf_fall_ice.ts paints the pieces, tools/wolf_lake_bake.ts bakes both; godot/scripts/snow/wolf_ice.gd shows it): it has
// gone INTO the ice, and one sees that it did. From the inside out:
//   THE HOLE it struck: dark water all round its foot, close against it; where it goes in, a line of the deepest dark along the whole of it.
//   PLATES of the lake's own ice, broken off round the hole and pushed up: most lean against the piece, some stand with their outer edge up; dark water between them; each as thick as the ice is.
//   THE WET RIM: the water that welled up and ran out over the ice, dark and smooth, its edge in tongues, a hair of light on it; and in it, before the piece, its own green light, in broken bars.
//   ITS SHADE: long, to the lower right, as everything on this lake has it; the outline of the piece itself, laid down.
//   GONE: when it has been struck to pieces, what is left: the hole with its broken ice in it, the plates, the rim. Never clean ice.
// Each dot has its moment (`when`, 1 to 255): the water shoots up first, the plates rise out of it, and it runs out over the ice.
import { hash } from './snow_kit';
import { clamp, crag, fbm, ink, mix, step, vn } from './wolf_lake';

export interface Layer { w: number; h: number; ax: number; ay: number; ink: Uint8Array; when: Uint8Array }
/** A piece as it stands: its picture (its foot, where the water is, at 0, 0), how high each dot of it stands over the water (128 and more; what is under it, less), from where to where the water cuts
 *  its front, how thick it is, how much of it is under the water. */
export interface Stood { w: number; h: number; ax: number; ay: number; ink: Uint8Array; over: Uint8Array; xl: number; xr: number; thick: number; deep: number }
/** What lies on the ice about it and makes it darker (`shade`): its long shade, further off and near its foot; soaked snow; that and the shade. */
export const FAR = 0, NEAR = 1, SOAKED = 2, BOTH = 3;
export interface Foot { flat: Layer; near: Layer; gone: Layer; shade: Layer }
/** What goes back from its front edge by one dot of its thickness: to the right, up the picture. */
export const BACK = [0.9, -0.46] as const;

const W = 372, UP = 74, DOWN = 66, AX = 140;
/** By how much the shade of a dot that stands one dot higher falls further off: to the right, and toward us. */
const FALLS = [1.32, 0.37] as const;
const layer = (): Layer => ({ w: W, h: UP + DOWN, ax: AX, ay: UP, ink: new Uint8Array(W * (UP + DOWN)), when: new Uint8Array(W * (UP + DOWN)) });
const put = (l: Layer, x: number, y: number, v: number, when: number): void => { const X = Math.round(x) + l.ax, Y = Math.round(y) + l.ay; if (X >= 0 && Y >= 0 && X < l.w && Y < l.h) { l.ink[Y * l.w + X] = v + 1; l.when[Y * l.w + X] = clamp(Math.round(when * 254) + 1, 1, 255); } };

/** ONE PLATE: where its middle lies (x, and g down the picture as the floor lies), half as long, half as deep (as the floor is measured), how it is turned, how high its middle, how thick, how it rises. */
interface Plate { x: number; g: number; l: number; d: number; turn: number; z: number; thick: number; sx: number; sg: number; near: boolean; late: number; snow: number; inner?: boolean }

/** The plates as they lie over one another, column by column from the back to the front (as wolf_lake_things.ts `plates`, but lower, in water, each dot with its moment). */
function lay(to: Layer, P: readonly Plate[], seed: number, clear = 0): void {
  if (!P.length) return;
  const on = (p: Plate, i: number, x: number, g: number): number => {
    const X = x - p.x, Y = (g - p.g) * 2, c = Math.cos(p.turn), s = Math.sin(p.turn), u = (X * c + Y * s) / p.l, v = (Y * c - X * s) / p.d;
    const e = 1 - 0.20 * crag(v * 1.7 + 3, i, seed) - 0.08 * vn(v * 6, i, seed + 1), f = 1 - 0.28 * crag(u * 1.9 + 5, i, seed + 2) - 0.10 * vn(u * 7, i, seed + 3), cut = Math.abs(u) + Math.abs(v) - (1.36 + 0.30 * hash(i, u > 0 ? 1 : 2, seed + (v > 0 ? 5 : 6)));
    return Math.abs(u) > e || Math.abs(v) > f || cut > 0 ? -1e9 : p.z + p.sx * X + p.sg * (g - p.g); };
  const who = (x: number, g: number): [number, number] => { let k = -1, m = 0.4; for (let i = 0; i < P.length; i++) { const v = on(P[i], i, x, g); if (v > m) { m = v; k = i; } } return [k, m]; };
  for (let X = 0; X < to.w; X++) {
    const x = X - to.ax;
    for (let g = -UP + 4; g < DOWN - 2; g += 0.5) {
      const [k, H] = who(x, g); if (k < 0) continue;
      const p = P[k], y0 = Math.round(g - H), y1 = Math.round(g);
      for (let y = y0; y <= y1; y++) {
        const face = y - y0, z = H - face, lean = clamp(p.sg, -1, 1); let v: number;
        if (face < 1 && (who(x, g - 1)[0] !== k || who(x - 1.5, g)[0] !== k)) v = ink('fall', 8.4);
        else if (face < 1.2) {
          // (its top: snow lay on it, and lies there still where it can; the rest clear ice. What is turned toward us lies in shade)
          const lies = fbm(x / 15 + k * 9, g / 6, seed + 7, 2) < p.snow - 0.35 * Math.abs(lean);
          v = lies ? ink('snow', 5.3 + 1.6 * lean + 0.8 * (vn(x / 9, g / 4, seed + 8) - 0.5)) : ink('fall', 5.2 + 1.7 * lean + 1.7 * (vn((x + g * 3) / 7, (x - g) / 40, seed + 9) - 0.5));
        } else {
          // (its broken edge: as thick as the ice is, layer under layer; under it, dark)
          const q = face / p.thick; if (q > 1 && z > 1.2) v = ink('ice', 0); else v = ink('fall', q < 0.22 ? 7.6 : 4.4 - 3.0 * Math.sin(Math.PI * clamp(q * 0.9)) + 1.5 * (crag((x + z * 0.3) / 8, k * 3, seed + 12) - 0.5));
        }
        put(to, x, y, v, clear ? 0 : p.late + 0.020 * z + 0.03 * hash(x >> 1, k, seed));
      }
    }
  }
}

export function footOf(n: number, b: Stood): Foot {
  const seed = 400 + n * 37, T = b.thick, F = [[b.xl, 0], [b.xr, 0], [b.xr + BACK[0] * T, BACK[1] * T], [b.xl + BACK[0] * T, BACK[1] * T]], cx = (b.xl + b.xr + BACK[0] * T) / 2, cy = BACK[1] * T / 2;
  /** How far a place lies outside its foot, as the floor is measured (inside: less than 0); and by which of its four sides. */
  const off = (x: number, y: number): [number, number] => {
    let d = 1e9, on = false, k = 0;
    for (let i = 0, j = 3; i < 4; j = i++) {
      const [ax, ay0] = F[j], [bx, by0] = F[i], ay = ay0 * 2, by = by0 * 2, Y = y * 2; if (ay > Y !== by > Y && x < ((bx - ax) * (Y - ay)) / (by - ay) + ax) on = !on;
      const u = clamp(((x - ax) * (bx - ax) + (Y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)), e = Math.hypot(x - ax - u * (bx - ax), Y - ay - u * (by - ay)); if (e < d) { d = e; k = j; }
    }
    return [on ? -d : d, k];
  };
  const way = (x: number, y: number): number => Math.atan2((y - cy) * 2, x - cx) / Math.PI * 4;
  const hole = (x: number, y: number): number => 15 + 11 * crag(way(x, y) * 1.9 + 20, n, seed + 20) + 5 * (crag(x / 6, y / 3, seed + 21) - 0.5);
  const wet = (x: number, y: number): number => { const a = way(x, y); return 24 + 24 * vn(a * 1.6 + 20, n, seed + 22) ** 1.4 + 15 * (vn(x / 15, y / 2.4, seed + 23) - 0.5) + 13 * step(-0.2, 0.9, Math.cos((a - 1.7) * Math.PI / 4)); };
  const flat = layer(), near = layer(), gone = layer(), shade = layer();
  // ---- its shade: every dot of it laid down to the lower right, its edge torn a little; deeper near its foot
  for (let y = -6; y < DOWN - 1; y++) for (let x = b.xl - 14; x < W - AX - 1; x++) {
    let v = 0; const z = y / FALLS[1];
    // (what stands `z` over the ice throws its shade so far off)
    for (let e = 0; e <= T && !v; e += 2) { const zz = (y - BACK[1] * e) / FALLS[1]; if (zz < 0) continue; const X = Math.round(x - FALLS[0] * zz - 0.5 * e + b.ax + 2.4 * (vn(y / 3, x / 21, seed + 30) - 0.5)), Y = Math.round(b.ay - zz - 2); if (X >= 0 && X < b.w && Y >= 0 && Y < b.ay && b.ink[Y * b.w + X]) v = 1; }
    if (v) put(shade, x, y, z < 40 + 16 * vn(x / 11, y / 3, seed + 31) ? NEAR : FAR, 0.02 + 0.3 * clamp(z / 120));
  }
  // ---- the rim and the hole
  for (let y = -UP + 1; y < DOWN - 1; y++) for (let x = -AX + 1; x < W - AX - 1; x++) {
    const [d, side] = off(x, y), R = wet(x, y), hw = Math.min(hole(x, y), R - 3);
    // (round the water the snow is soaked, the ice wet: whatever lies there is a tone darker)
    if (d >= R) { const S = 5 + 15 * vn(way(x, y) * 2.3 + 20, n, seed + 35) + 9 * (vn(x / 17, y / 1.7, seed + 36) - 0.5); if (d < R + S) { const X = x + AX, Y = y + UP; put(shade, x, y, shade.ink[Y * W + X] ? BOTH : SOAKED, 0.50 + 0.40 * (d - R) / S + 0.08 * vn(x / 9, y / 2, seed + 25)); } continue; }
    if (d < hw) {
      // (dark water; it laps: here and there a short bright line on it)
      const lap = vn(x / 8, y / 1.1, seed + 24) > 0.80 && d > 3; put(flat, x, y, lap ? ink('fall', 3.4) : ink('ice', d > hw - 2.2 ? 1 : 0), 0.02 + 0.10 * clamp(d / hw)); continue;
    }
    const k = (d - hw) / Math.max(1, R - hw), edge = off(x, y + 1)[0] >= wet(x, y + 1) || off(x + 1, y)[0] >= wet(x + 1, y), lit = off(x, y - 1)[0] >= wet(x, y - 1) || off(x - 1, y)[0] >= wet(x - 1, y), t = 0.16 + 0.50 * k + 0.08 * vn(x / 9, y / 2, seed + 25);
    let v = ink('ice', 2.5 - 1.1 * k + 1.0 * (vn(x / 25, y / 3.4, seed + 26) - 0.5));
    // (its own green light in the wet ice before it: the piece upside down, in bars)
    if (y > 0 && side === 0) { const X = Math.round(x + 4 * (vn(y / 2, 3, seed + 27) - 0.5) + b.ax), Y = Math.round(b.ay - y * 1.7 - 3), m = X >= 0 && X < b.w && Y >= 0 ? b.ink[Y * b.w + X] : 0, bar = vn(x / 30, y / 1.5, seed + 28) > 0.30 + 0.011 * y; if (m && bar) v = ink('fall', 3.6 - 0.05 * y + 1.3 * (vn(x / 5, 2, seed + 29) - 0.3)); }
    if (edge) v = ink('ice', 0); else if (lit) v = vn(x / 10, y / 4, seed + 32) > 0.35 ? ink('ice', 6) : ink('ice', 4);
    put(flat, x, y, v, t);
  }
  // ---- the plates round it
  const P: Plate[] = [], N = 10;
  for (let i = 0; i < N; i++) {
    const a = ((i + 0.55 * hash(n, i, 401)) / N) * Math.PI * 2 + n, ux = Math.cos(a), uy = Math.sin(a) / 2, big = hash(n, i, 402), l = 11 + 13 * big, d = 8 + 7 * hash(n, i, 403); let r = 0; while (off(cx + ux * r, cy + uy * r)[0] < d + 5 + 4 * hash(n, i, 404)) r++;
    // (before it its foot is seen going in: only at its two corners a plate leans on it; the one between them lies further off, and low)
    const before = off(cx + ux * r, cy + uy * r)[1] === 0, inner = before && Math.abs(cx + ux * r - (b.xl + b.xr) / 2) < (b.xr - b.xl) * 0.36; if (inner) { if (P.some((p) => p.inner)) continue; r += 7; }
    const x = cx + ux * r, g = cy + uy * r, side = off(x, g)[1], h = 1, nx = off(x + h, g)[0] - off(x - h, g)[0], ny = (off(x, g + h)[0] - off(x, g - h)[0]) / 2, L = Math.hypot(nx, ny) || 1, out = [nx / L, ny / L];
    // (most lean on the piece, their inner edge up; some the other way; none quite along the rim)
    const inw = !inner && hash(n, i, 405) < 0.70, k = (inner ? 0.22 : inw ? -1 : 0.8) * (0.26 + 0.24 * hash(n, i, 406));
    P.push({ x, g, l, d, turn: Math.atan2(out[0], -out[1]) + 0.7 * (hash(n, i, 407) - 0.5), z: 1.5 + d * Math.abs(k) * 0.95, thick: 5 + 2.4 * hash(n, i, 408), sx: out[0] * k, sg: out[1] * k * 2, near: side === 0 || side === 1, late: 0.05 + 0.12 * hash(n, i, 409), snow: 0.62, inner });
  }
  lay(flat, P.filter((p) => !p.near), seed);
  // (where it goes in: a line of the deepest dark, all along its front and its side)
  for (let x = Math.floor(b.xl) - 2; x <= b.xr + BACK[0] * T + 2; x++) { const y0 = x <= b.xr ? 0 : (x - b.xr) * BACK[1] / BACK[0], j = 1.5 * (vn(x / 5, 1, seed + 33) - 0.5); for (let y = y0 - 1.4 + j; y <= y0 + 2.4 + j; y++) put(near, x, y, ink('ice', 0), 0.004); }
  lay(near, P.filter((p) => p.near), seed + 1);
  // (splinters on the wet ice)
  for (let i = 0; i < 16; i++) { const a = hash(n, i, 411) * Math.PI * 2, q = 26 + 44 * hash(n, i, 412); let r = 0; while (off(cx + Math.cos(a) * r, cy + Math.sin(a) * r / 2)[0] < q) r++; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r / 2, s = 3 + Math.floor(5 * hash(n, i, 413) ** 2), to = y > 0 ? near : flat; for (let e = 0; e < s; e++) { const h = Math.max(1, Math.round(s * 0.55 * (1 - Math.abs(e / s - 0.4)))); put(to, x + e + 1, y + 1, ink('ice', 0), 0.35); for (let j = 0; j < h; j++) put(to, x + e, y - j, ink('fall', j === h - 1 ? 8 : 4.6 - e / s * 2), 0.35); } }
  // ---- what is left when it has been struck to pieces: the hole, its own ice in it, broken small
  for (let y = -UP + 1; y < DOWN - 1; y++) for (let x = -AX + 1; x < W - AX - 1; x++) { const [d] = off(x, y); if (d < hole(x, y) + 1) put(gone, x, y, vn(x / 9, y / 1.4, seed + 34) > 0.74 ? ink('fall', 2.6) : ink('ice', d > hole(x, y) - 2 ? 1 : 0), 0); }
  const Q: Plate[] = [];
  for (let i = 0, M = 15; i < M; i++) { const r = Math.sqrt((i + 0.5) / M), a = i * 2.39996 + n, z = hash(n, i, 421), hx = (b.xr - b.xl + BACK[0] * T) / 2 + 3, hy = -BACK[1] * T / 2 + 5; Q.push({ x: cx + Math.cos(a) * r * hx, g: cy + Math.sin(a) * r * hy, l: 6 + 11 * z, d: 5 + 6 * hash(n, i, 422), turn: (hash(n, i, 423) - 0.5) * 2.4, z: 2.2 + 3.4 * hash(n, i, 424), thick: 4 + 3 * z, sx: 0.5 * (hash(n, i, 425) - 0.5), sg: 0.9 * (hash(n, i, 426) - 0.5), near: false, late: 0, snow: 0.34 }); }
  lay(gone, Q, seed + 2, 1);
  return { flat, near, gone, shade };
}
void mix;
