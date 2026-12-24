// FLOOR 18'S REFLECTIONS ANEW: A BROKEN MIRROR THAT KEPT THE HERO IT LAST SAW. Behind the game's DANCERS_ANEW, off.
// Made from the pictures of the heroes' NEW bodies as their copies were baked from them (assets/monsters/reflection*_anew of feat/heroes-join
// 967ec2982): every move is the hero's own, dot for dot; the Warlock, who has no new body, from today's copy of him. What is done to each picture:
//   1. COLD SILVER: its light only is kept, in seven tones of a mirror's silver; what glows on it keeps the enemy's pink.
//   2. IT IS BROKEN: nine pieces, their edges straight, the same nine on the body whatever it does; no two lie quite in one plane, so each has slid a
//      dot or two from the next, shows it a tone lighter or darker, with its own band of light across it; between them one sees through.
//   3. Struck, the pieces start apart and fall to again; woken, they come together; struck down and thrown, they go each its own way.
import { hash } from './desert_kit';
import { edge } from './kit';
import { ENEMY_RIM } from './mkit';
import { Px } from '../engine/px';

export const RT = {
  silver: ['#0f1230', '#20274e', '#3c4a74', '#667a9c', '#98abc2', '#cbd8e2', '#ffffff'],
  silver2: ['#141030', '#29244e', '#4b4672', '#777499', '#a6a5be', '#d5d4e0', '#ffffff'],
  silver3: ['#0c1428', '#1a2b44', '#345064', '#5c7f8e', '#8fadb6', '#c6d8dc', '#ffffff'],
  glow: ['#4a0c34', '#8a1650', '#c42468', '#f0447e', '#ff7ca4', '#ffb8cc', '#fff2f4'],
} as const;
export const BROKEN_COLOURS: readonly Record<string, string>[] = [{}, { silver: 'silver2' }, { silver: 'silver3' }];
export interface Src { w: number; h: number; d: Uint8Array; ax: number; ay: number }
/** The nine pieces' middles on the body, dots from its feet; the way each has slid; how it leans to the light. */
const PIECES: readonly (readonly [number, number, number, number, number])[] = [
  [1, -60, 0, -1, 1], [17, -47, 2, 0, -1], [-14, -45, -2, 0, 0], [1, -37, 0, 1, 1], [17, -33, 2, 1, 0], [-10, -25, -1, 1, -1], [7, -20, 1, 0, 1], [-7, -7, -1, 0, 0], [12, -5, 2, 1, -1],
];
const tones = (k: keyof typeof RT): readonly (readonly [number, number, number])[] => RT[k].map((s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)] as const);
const SILVER = tones('silver'), GLOW = tones('glow');
export interface Break { apart: number; dim?: number; flash?: number; fly?: number; whole?: boolean; dead?: boolean; dull?: boolean }
export const BROKEN_CANVAS = { w: 420, h: 380, ax: 210, ay: 240 };
export function broken(s: Src, o: Break): Px {
  const C = BROKEN_CANVAS;
  const px = new Px(C.w, C.h);
  const near = (X: number, Y: number): number => { let b = 0, bd = 1e9; PIECES.forEach(([a, c], i) => { const d = (X - a) ** 2 * 1.25 + (Y - c) ** 2; if (d < bd) { bd = d; b = i; } }); return b; };
  const lie = (i: number): readonly [number, number] => {
    const [a, c, u, v] = PIECES[i];
    let x = u * o.apart, y = v * o.apart;
    if (o.fly !== undefined) {
      // (each its own way: out and up, over, and down on the floor, where it lies)
      const t = o.fly, r = hash(i, 3, 2);
      x += (a * 1.5 + (r - 0.5) * 22) * t * 1.5 - 14 * t; y += Math.min(-c - 2 - 5 * hash(i, 5, 2), (-46 - 26 * r) * t + 128 * t * t);
    }
    return [Math.round(x), Math.round(y)];
  };
  const off = PIECES.map((_, i) => lie(i));
  // (the light on it: its own light and dark spread over the seven tones)
  const L = (k: number): number => (s.d[k] * 0.32 + s.d[k + 1] * 0.52 + s.d[k + 2] * 0.16) / 255;
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const k = (y * s.w + x) * 4;
    if (s.d[k + 3] < 250) continue;
    const r = s.d[k], g = s.d[k + 1], b = s.d[k + 2];
    const X = Math.round(x - s.ax), Y = Math.round(y - s.ay);
    const glow = r - g > 58 && r > b * 0.98 && r > 90;
    const i = near(X, Y);
    let c: readonly [number, number, number];
    let dx = 0, dy = 0;
    if (glow && !o.dull) { c = GLOW[Math.max(0, Math.min(6, Math.floor(L(k) * 6.9)))]; if (o.fly !== undefined || Math.abs(X) < 26) { if (!o.whole && o.fly !== undefined) [dx, dy] = off[i]; } } else {
      let t = Math.max(0, Math.min(6.6, 0.35 + L(k) ** 0.82 * 7.1));
      if (!o.whole) {
        [dx, dy] = off[i];
        t += PIECES[i][4] * 0.62;
        // (its own band of light, slanting)
        const band = (((X + Y * 0.62 + i * 11) % 27) + 27) % 27;
        if (band < 5) t += 1.25; else if (band < 6.2 || band > 25.6) t += 0.6;
        // (the edge of the piece: lit where it faces the light, dark where it does not)
        const e1 = near(X - 1, Y - 1) !== i, e2 = near(X + 1, Y + 1) !== i;
        if (e1) t = Math.max(t + 1.6, 5.2); else if (e2) t = Math.min(t - 1.6, 1.4);
      }
      t += (o.flash ?? 0) * 2.4 - (o.dim ?? 0);
      c = SILVER[Math.max(0, Math.min(6, Math.floor(t)))];
    }
    const u = C.ax + X + dx, v = C.ay + Y + dy;
    if (u < 1 || v < 1 || u >= C.w - 1 || v >= C.h - 1) continue;
    px.d.set([c[0], c[1], c[2], 255], (v * C.w + u) * 4);
  }
  if (!o.dead) edge(px, ENEMY_RIM);
  return px;
}

/** A dot's own tone of the mirror's silver, or of what glows on it. */
const toned = (s: Src, k: number): { glow: boolean; t: number } => {
  const r = s.d[k], g = s.d[k + 1], b = s.d[k + 2], l = (r * 0.32 + g * 0.52 + b * 0.16) / 255;
  return r - g > 58 && r > b * 0.98 && r > 90 ? { glow: true, t: Math.min(6, l * 6.9) } : { glow: false, t: Math.max(0, Math.min(6.6, 0.35 + l ** 0.82 * 7.1)) };
};
const put = (px: Px, x: number, y: number, c: readonly [number, number, number]): void => { if (x > 0 && y > 0 && x < px.w - 1 && y < px.h - 1) px.d.set([c[0], c[1], c[2], 255], (y * px.w + x) * 4); };
const pieceAt = (X: number, Y: number): number => { let b = 0, bd = 1e9; PIECES.forEach(([a, c], i) => { const d = (X - a) ** 2 * 1.25 + (Y - c) ** 2; if (d < bd) { bd = d; b = i; } }); return b; };

/** STRUCK DOWN IT GOES TO SPLINTERS (43 pictures, 30 a second): white along every crack for a blink; then two dozen pieces of it out and up, each turning
 *  over as it goes, a glint as it is seen on its edge; they come down, hop once and lie, flat; and are gone one after another. */
export function splinters(s: Src, k: number): Px {
  const C = BROKEN_CANVAS, px = new Px(C.w, C.h);
  const N = 25;
  const cell = Array.from({ length: N }, (_, i): readonly [number, number] => { const row = Math.floor(i / 5); return [((i % 5) - 2) * 11 + (hash(i, 1, 41) - 0.5) * 9 + (row % 2 ? 5 : 0), -6 - row * 13 - hash(i, 2, 41) * 9]; });
  const of = (X: number, Y: number): number => { let b = 0, bd = 1e9; cell.forEach(([a, c], i) => { const d = (X - a) ** 2 + (Y - c) ** 2; if (d < bd) { bd = d; b = i; } }); return b; };
  const t = Math.max(0, k - 2) / 30;
  const go = cell.map(([a, c], i) => {
    const out = a * 2.1 + (hash(i, 3, 41) - 0.5) * 70 - 26, up = -(40 + 95 * hash(i, 4, 41)) + c * 0.5, g = 430;
    const lie = (hash(i, 5, 41) - 0.5) * 13;
    const fall = (-up + Math.sqrt(up * up + 2 * g * (lie - c))) / g;
    let x = out * t, y = up * t + 0.5 * g * t * t, down = false;
    if (t > fall) { const u = Math.min(1, (t - fall) / 0.16); x = out * fall + out * 0.12 * u; y = lie - c - 5 * Math.sin(Math.PI * u); down = u >= 1; }
    return { x, y, down, turn: down ? 1 : Math.cos(t * (3 + 21 * hash(i, 6, 41)) * (i % 2 ? 1 : -1)), left: k > 30 + 11 * hash(i, 7, 41) ? 0 : 1 };
  });
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const q = (y * s.w + x) * 4;
    if (s.d[q + 3] < 250) continue;
    const X = Math.round(x - s.ax), Y = Math.round(y - s.ay), i = of(X, Y), m = go[i];
    if (!m.left) continue;
    const v = toned(s, q);
    // (a blade's own light goes out as it breaks: only what of it is on him flies)
    if (v.glow && Math.hypot(X, Y + 30) > 44 && k > 2) continue;
    const rim = of(X - 1, Y - 1) !== i, lee = of(X + 1, Y + 1) !== i;
    const [a, c] = cell[i];
    const edgeOn = Math.abs(m.turn) < 0.28;
    let n = v.t + (k < 3 ? 1 : 0) + (rim ? 2 : lee ? -1.6 : 0) + (m.turn < 0 ? -1.4 : 0.3) + (hash(i, 8, 41) - 0.5) * 1.6;
    if (edgeOn) n = 6;
    const ramp = v.glow ? GLOW : SILVER;
    const col = ramp[Math.max(0, Math.min(6, Math.floor(k < 3 && (rim || lee) ? 6 : m.down ? Math.min(4.6, n - 0.6) : n)))];
    const xx = C.ax + a + m.x + (X - a) * (edgeOn ? 0.16 : m.turn), yy = C.ay + c + m.y + (Y - c) * (m.down ? 0.5 : 1);
    put(px, Math.round(xx), Math.round(yy), col);
  }
  return px;
}
/** ITS WAY OUT OF A GLASS (49 pictures, 30 a second; act3/reflection.gd STEP: through it at 0.72 s, stood before it): the pane as it hangs there (`pane`,
 *  its place), painted in silver plates; it shows in it, whole and dark; the glass cracks round it, and piece after piece of it comes out and they fit
 *  themselves together, and never quite do. */
export function stepsOut(pane: Src, him: Src, k: number): Px {
  const C = BROKEN_CANVAS, px = new Px(C.w, C.h);
  const inPane = new Uint8Array(C.w * C.h);
  const IN: readonly [number, number] = [-34, -24];
  const crack = Math.max(0, Math.min(1, (k - 9) / 10));
  const seeds = Array.from({ length: 11 }, (_, i): readonly [number, number] => [IN[0] - 26 + 58 * hash(i, 1, 51), IN[1] - 104 + 116 * hash(i, 2, 51)]);
  const plate = (X: number, Y: number): number => { let b = 0, bd = 1e9; seeds.forEach(([a, c], i) => { const d = (X - a) ** 2 * 1.4 + (Y - c) ** 2 * 0.7; if (d < bd) { bd = d; b = i; } }); return b; };
  for (let y = 0; y < pane.h; y++) for (let x = 0; x < pane.w; x++) {
    if (pane.d[(y * pane.w + x) * 4 + 3] < 250) continue;
    const X = Math.round(x - pane.ax), Y = Math.round(y - pane.ay), u = C.ax + X, v = C.ay + Y;
    if (u < 1 || v < 1 || u >= C.w - 1 || v >= C.h - 1) continue;
    inPane[v * C.w + u] = 1;
    // (two broad slanting lights in it, and dark toward its foot)
    let t = 1.5 - Y / 150;
    const b = (((X + Y * 0.62) % 74) + 74) % 74;
    if (b < 11) t += 1.3; else if (b > 20 && b < 24) t += 0.8;
    const near = Math.hypot(X - IN[0], (Y - IN[1] + 34) * 0.7) < 14 + 78 * crack;
    if (crack > 0 && near) { const i = plate(X, Y); t += (hash(i, 4, 51) - 0.5) * 2.2; if (plate(X - 1, Y - 1) !== i) t = 5.4; else if (plate(X + 1, Y + 1) !== i) t = 0.3; }
    put(px, u, v, SILVER[Math.max(0, Math.min(5, Math.floor(t)))]);
  }
  for (let y = 0; y < him.h; y++) for (let x = 0; x < him.w; x++) {
    const q = (y * him.w + x) * 4;
    if (him.d[q + 3] < 250) continue;
    const X = Math.round(x - him.ax), Y = Math.round(y - him.ay), i = pieceAt(X, Y);
    // (each piece's own time: the feet first, the head among the last)
    const start = 15 + 1.35 * [7, 5, 6, 4, 8, 2, 3, 0, 1][i], e = Math.max(0, Math.min(1, (k - start) / 6)), m = e * e * (3 - 2 * e);
    const see = Math.max(0, Math.min(1, (k - 3) / 6));
    if (see < 1 && hash(X >> 1, Y >> 1, 9) > see) continue;
    const v = toned(him, q);
    const [,, su, sv, lean] = PIECES[i];
    const hop = Math.sin(Math.PI * e) * 7;
    const u = C.ax + Math.round(X + IN[0] * (1 - m) + su * (m + 2.2 * Math.sin(Math.PI * e))), w = C.ay + Math.round(Y + IN[1] * (1 - m) + sv * m - hop);
    if (m <= 0 && !inPane[w * C.w + u]) continue;
    let t = v.t;
    if (m > 0) { t += lean * 0.62; if (pieceAt(X - 1, Y - 1) !== i) t = Math.max(t + 1.6, 5.2); else if (pieceAt(X + 1, Y + 1) !== i) t = Math.min(t - 1.6, 1.4); if (e < 1) t += 1.2 * (1 - e); } else t = t * 0.62;
    const ramp = v.glow ? GLOW : SILVER;
    put(px, u, w, ramp[Math.max(0, Math.min(6, Math.floor(t)))]);
  }
  return px;
}
