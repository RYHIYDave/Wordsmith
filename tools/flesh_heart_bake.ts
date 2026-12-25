// THE FLESHMANCER'S LAST ACT AND HIS END, BAKED (src/art/fleshmancer_heart.ts, _chest.ts, _end.ts; drawn by godot/scripts/flesh_heart_fx.gd):
//   npx tsx tools/flesh_heart_bake.ts
//     godot/assets/fx/fleshheart.png, _ink.png, .json   the heart, the stones at the ribs' feet, his end: one byte a dot (his end on a sheet of its own, fleshend.png,
//                                                       held only as he dies)
//     godot/assets/fx/fleshchest.png, _ink.png          the floor: red the dot as it lies, green as the beat passes, blue how far out it is, alpha which vessel
//     godot/assets/fx/fleshrib.png                      a rib and a vessel unrolled: red a tone more or less, green what it is there, blue how far its edge goes
import { writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { Solid7, paint7 } from '../src/art/anew_solid';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { paintFa, WARM } from '../src/art/fleshmancer_anew';
import { T3, at, burst, chestFloor, paths, OUT, ROOTS } from '../src/art/fleshmancer_chest';
import { END, LAST, endFrame } from '../src/art/fleshmancer_end';
import { HEART_LIGHT, cage, heart, heartStuffs } from '../src/art/fleshmancer_heart';
import { hash } from '../src/art/kit';
import { ENEMY_RIM } from '../src/art/mkit';
import { stage } from '../src/art/skin';
import { norm } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const D = 'godot/assets/fx/';
type Pic = { px: Px; ax: number; ay: number };
const films: Record<string, Pic[]> = {};
const C = { w: 260, h: 260, ax: 130, ay: 190 };
const solid = (make: (b: Solid7) => void, from?: V3, turned?: (v: V3) => V3, rim: string | null = null): Pic => {
  const b = new Solid7(); b.fire = WARM; make(b);
  if (turned) for (const t of b.tris) { t.p = t.p.map(turned) as never; const o = turned([0, 0, 0]); t.n = turned(t.n).map((v, i) => v - o[i]) as never; }
  return { px: paint7(b, stage(EIGHT_VIEW.toward, C.ax, C.ay, C), [], C.w, C.h, rim, null, undefined, from).px, ax: C.ax, ay: C.ay };
};
const smooth = (k: number): number => { const v = Math.max(0, Math.min(1, k)); return v * v * (3 - 2 * v); };
/** Its measure, and how high its middle is painted over the floor under it. */
export const R = 27, MID = 36;
const beat = (s: number, c: number, h: number, dead = 0): Pic => {
  const p = solid((b) => { const m = heartStuffs(b); if (dead) for (const st of b.stuffs) (st as { ramp: unknown }).ramp = st.ramp.map((q) => { const l = q[0] * 0.4 + q[1] * 0.45 + q[2] * 0.15; return [0, 1, 2].map((i) => Math.round((q[i] + (l * [0.96, 0.92, 1.12][i] - q[i]) * 0.62 * dead) * (1 - 0.3 * dead))); }) as never; cage(b, m, [0, 0, MID], R, s - c); heart(b, m, [0, 0, MID], R, s, c, h); }, HEART_LIGHT, undefined, dead ? null : ENEMY_RIM);
  return p;
};
// --- THE HEART. `idle`: sixteen pictures of a quiet beat, clenched at 0.12 of it (the hall's giants glow with it: flesh_workshop.gd). `hard`: the beat that
// strikes: 0 to 5 it swells, 6 full and held, 7 and 8 it clenches, 9 to 11 it lets go.
films.idle = Array.from({ length: 16 }, (_, k) => { const u = k / 16, c = u < 0.125 ? smooth((u - 0.03) / 0.07) : 1 - smooth((u - 0.2) / 0.22), s = u < 0.06 ? 1 : smooth((u - 0.45) / 0.5); return beat(s * (1 - c) * 0.75, c * 0.6, 0.12 + 0.6 * c); });
films.hard = [[0.2, 0, 0.1], [0.45, 0, 0.15], [0.7, 0, 0.2], [0.95, 0, 0.3], [1.2, 0, 0.4], [1.4, 0, 0.5], [1.55, 0, 0.6], [0, 0.8, 1], [0, 1.25, 1], [0, 1, 0.9], [0, 0.65, 0.6], [0, 0.3, 0.3]].map(([s, c, h]) => beat(s, c, h));
// (it has stopped: full, and nothing; then cold, on the floor on its side, burst flatter as it strikes)
films.still = [beat(1.3, 0, 0.12), beat(1.1, 0, 0, 0.45)];
const down = (deg: number, flat: number, dead: number): Pic => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return solid((b) => { const m = heartStuffs(b); for (const st of b.stuffs) (st as { ramp: unknown }).ramp = st.ramp.map((q) => { const l = q[0] * 0.4 + q[1] * 0.45 + q[2] * 0.15; return [0, 1, 2].map((i) => Math.round((q[i] + (l * [0.96, 0.92, 1.12][i] - q[i]) * 0.62 * dead) * (1 - 0.3 * dead))); }) as never; heart(b, m, [0, 0, 0], R, 0.7, 0, 0); }, [-0.5, 0.75, 0.62], ([x, y, z]) => { const Y = y * c - z * s, Z = y * s + z * c; return [x, Y * (1 + 0.25 * (1 - flat)), Math.max(0.2, Z * flat + 21 * flat)]; }); };
films.lies = [down(-46, 0.62, 0.25), down(-54, 0.96, 0.35), down(-58, 0.84, 0.45)];
for (let n = 0; n < 3; n++) { films[`far${n}`] = [solid((b) => burst(b, n, true))]; films[`near${n}`] = [solid((b) => burst(b, n, false))]; films[`bare${n}`] = [solid((b) => burst(b, n, false, true))]; }
// --- HIS END, from the one side it is seen from
const E = { w: 640, h: 600, ax: 320, ay: 420 }, step: number[] = [], skull: [number, number][] = [];
films.end = [];
for (let i = 0; i < LAST.n; i++) { const h = LAST.hold!(i); if (h < i && step[h] !== undefined) { step.push(step[h]); skull.push(skull[h]); continue; } const { fr, o } = endFrame(Math.min(i, h)), p = paintFa(fr, EIGHT_VIEW.frontL, { ...o, canvas: E }); step.push(films.end.length); films.end.push({ px: p.px, ax: p.ax, ay: p.ay }); skull.push([Math.round(p.marks.skull[0] - p.ax), Math.round(p.marks.skull[1] - p.ay)]); }

// --- on one sheet, in one list of colours
const all: { w: number; h: number; ox: number; oy: number; d: Uint32Array }[] = [], out: Record<string, [number, number]> = {}, count = new Map<number, number>();
for (const [n, L] of Object.entries(films)) {
  out[n] = [all.length, L.length];
  for (const p of L) {
    const { w, h } = p.px, v = new Uint32Array(p.px.d.buffer.slice(p.px.d.byteOffset, p.px.d.byteOffset + w * h * 4)); let x0 = w, x1 = -1, y0 = h, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (v[y * w + x] >>> 24) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x0 === 0 || y0 === 0 || x1 === w - 1 || y1 === h - 1) console.log('CUT', n);
    const W = x1 - x0 + 1, H = y1 - y0 + 1, d = new Uint32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = v[(y + y0) * w + x + x0]; d[y * W + x] = c; if (c >>> 24) count.set(c, (count.get(c) ?? 0) + 1); }
    all.push({ w: W, h: H, ox: x0 - p.ax, oy: y0 - p.ay, d });
  }
}
const inks = (count_: Map<number, number>): { ink: number[]; of: Map<number, number> } => {
  // (each of the 255 is taken for how much it fills and how far it is from those taken)
  const cols = [...count_].sort((a, b) => b[1] - a[1]).map(([c]) => c), dist = (a: number, b: number): number => [0, 8, 16].reduce((s, k) => s + (((a >>> k) & 255) - ((b >>> k) & 255)) ** 2, 0), ink: number[] = [];
  const near = new Map<number, number>(cols.map((c) => [c, Infinity]));
  while (ink.length < 255 && ink.length < cols.length) { let best = -1, most = -1; for (const c of cols) { const s = Math.min(near.get(c)!, 9000) * Math.sqrt(count_.get(c)!); if (s > most) { most = s; best = c; } } if (most <= 0) break; ink.push(best); for (const c of cols) near.set(c, Math.min(near.get(c)!, dist(c, best))); }
  return { ink, of: new Map(cols.map((c) => [c, ink.reduce((p, q, i) => (dist(c, q) < dist(c, ink[p]) ? i : p), 0) + 1])) };
};
const inkPng = (f: string, ink: number[]): void => { const b = new Uint8Array(1024); ink.forEach((c, i) => { for (let k = 0; k < 4; k++) b[(i + 1) * 4 + k] = (c >>> (8 * k)) & 255; }); writeFileSync(f, encodePng(256, 1, Buffer.from(b))); };
const { ink, of } = inks(count), pics: number[][] = [], sizes: string[] = [];
for (const end of [false, true]) {
  const order = all.map((_, i) => i).filter((i) => i >= out.end[0] === end).sort((a, b) => all[b].h - all[a].h), W = 1024;
  let x = 0, y = 0, row = 0;
  for (const i of order) { const p = all[i]; if (x + p.w > W) { x = 0; y += row + 1; row = 0; } pics[i] = [x, y, p.w, p.h, p.ox, p.oy]; x += p.w + 1; row = Math.max(row, p.h); }
  const H = y + row, sheet = new Uint8Array(W * H);
  for (const i of order) { const p = all[i], [X, Y] = pics[i]; for (let q = 0; q < p.h; q++) for (let r = 0; r < p.w; r++) { const c = p.d[q * p.w + r]; if (c >>> 24) sheet[(Y + q) * W + X + r] = of.get(c)!; } }
  writeFileSync(`${D}${end ? 'fleshend' : 'fleshheart'}.png`, encodeGrey(W, H, sheet)); sizes.push(`${end ? 'his end' : 'the heart'} ${W} x ${H}`);
}
inkPng(`${D}fleshheart_ink.png`, ink);

// --- THE FLOOR
const F = { w: 700, h: 360, ax: 350, ay: 185 }, L = paths(), lay = (hot: boolean): Px => { const b = new Solid7(); chestFloor(b, hot, L); return paint7(b, stage(EIGHT_VIEW.toward, F.ax, F.ay, F), [], F.w, F.h, null).px; };
const calm = new Uint32Array(lay(false).d.buffer.slice(0)), hot = new Uint32Array(lay(true).d.buffer.slice(0)), fc = new Map<number, number>();
for (const v of [calm, hot]) for (const c of v) if (c >>> 24) fc.set(c, (fc.get(c) ?? 0) + 1);
const fi = inks(fc), st = stage(EIGHT_VIEW.toward, F.ax, F.ay, F), Q: [number, number, number, number, number][] = [];
L.forEach((q, i) => q.p.forEach((p, j) => { const [X, Y] = st.at(at(p)); Q.push([X, Y, q.k[j], i, q.r0 + (q.r1 - q.r0) * (j / q.p.length)]); }));
let x0 = F.w, x1 = 0, y0 = F.h, y1 = 0;
for (let k = 0; k < calm.length; k++) if ((calm[k] | hot[k]) >>> 24) { const X = k % F.w, Y = (k / F.w) | 0; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
if (x0 === 0 || y0 === 0 || x1 === F.w - 1 || y1 === F.h - 1) console.log('CUT floor');
const fw = x1 - x0 + 1, fh = y1 - y0 + 1, fl = Buffer.alloc(fw * fh * 4);
for (let Y = 0; Y < fh; Y++) for (let X = 0; X < fw; X++) {
  const k = (Y + y0) * F.w + X + x0, a = calm[k], b = hot[k], o = (Y * fw + X) * 4;
  if (!((a | b) >>> 24)) continue;
  let best = Infinity, n = 0;
  for (let i = 0; i < Q.length; i++) { const dx = Q[i][0] - (X + x0) - 0.5, dy = (Q[i][1] - (Y + y0) - 0.5) * 1.6, d = Math.hypot(dx, dy) - Q[i][4] * 0.8; if (d < best) { best = d; n = i; } }
  fl[o] = a >>> 24 ? fi.of.get(a)! : 0; fl[o + 1] = b >>> 24 ? fi.of.get(b)! : 0; fl[o + 2] = Math.max(1, Math.min(255, Math.round(Q[n][2] * 200))); fl[o + 3] = 255 - Q[n][3];
}
writeFileSync(`${D}fleshchest.png`, encodePng(fw, fh, fl)); inkPng(`${D}fleshchest_ink.png`, fi.ink);

// --- A RIB AND A VESSEL UNROLLED: 256 along (root to tip) by 32 across (its outer edge to its inner), four of them under each other: three ribs, one vessel.
// red: 128 and 24 for a tone; green: 0 bone, 80 dried flesh, 160 black, 240 nothing (chipped away); blue 255: a wet light.
const RW = 256, RH = 32, rib = Buffer.alloc(RW * RH * 4 * 4);
for (let n = 0; n < 4; n++) {
  const T = new Float32Array(RW * RH), M = new Uint8Array(RW * RH), B = new Uint8Array(RW * RH), put = (X: number, Y: number, f: (k: number) => void): void => { const a = Math.round(X), b = Math.round(Y); if (a >= 0 && a < RW && b >= 0 && b < RH) f(b * RW + a); };
  if (n < 3) {
    // (stains: old, yellow and brown, long along it, ragged)
    for (let q = 0; q < 11; q++) { const cx = 20 + 225 * hash(q, n, 70), cy = 5 + 22 * hash(q, n, 71), rx = 8 + 20 * hash(q, n, 72), ry = 2 + 4 * hash(q, n, 73), dn = q % 3 === 0 ? 1 : -1; for (let Y = 0; Y < RH; Y++) for (let X = 0; X < RW; X++) if (((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2 < 0.75 + 0.5 * hash(X >> 3, Y >> 1, q + n * 20)) T[Y * RW + X] += dn; }
    // (grooves worn along it, each a dark line with a pale lip under it, that stop and begin again; the deep one near its inner edge)
    for (const [y0_, deep, sd] of [[9, 1, 1], [15, 1, 2], [23, 2, 3]] as const) for (let X = 22; X < 236; X++) { if (hash(X >> 4, sd, n + 80) < (deep > 1 ? 0.12 : 0.36)) continue; const Y = y0_ + 2.2 * Math.sin(X * 0.035 + sd * 2 + n); put(X, Y, (k) => (T[k] -= deep)); put(X, Y + 1, (k) => (T[k] -= deep > 1 ? 1 : 0)); put(X, Y - 1, (k) => (T[k] += 0.8)); }
    // (cracks: down across it from an edge, forked, hair thin at the end; the light catches their far lip)
    for (let q = 0; q < 5; q++) { let X = 34 + 40 * q + 26 * hash(q, n, 90), Y = hash(q, n, 91) < 0.7 ? 1 : 30; const S = Y < 9 ? 1 : -1, len = 9 + 15 * hash(q, n, 92); let dx = (hash(q, n, 93) - 0.5) * 2.4; for (let k = 0; k < len; k++) { put(X, Y, (i) => (M[i] = 160)); if (k < len * 0.5) put(X + 1, Y, (i) => (M[i] = 160)); put(X + (k < len * 0.5 ? 2 : 1), Y, (i) => (T[i] += 1)); if (hash(k, q, n + 94) < 0.3) dx = (hash(k, q, n + 95) - 0.5) * 3.4; X += dx; Y += S; if (k === Math.floor(len * 0.45)) { let fx = X, fy = Y; const fd = dx > 0 ? -1.3 : 1.3; for (let j = 0; j < 6; j++) { put(fx, fy, (i) => (M[i] = 160)); fx += fd; fy += S * 0.6; } } } }
    // (pits)
    for (let q = 0; q < 16; q++) { const X = 24 + 215 * hash(q, n, 100), Y = 4 + 24 * hash(q, n, 101); put(X, Y, (k) => (T[k] -= 2)); put(X + 1, Y, (k) => (T[k] -= 2)); put(X, Y + 1, (k) => (T[k] += 1)); }
    // (chips off its edges)
    for (let q = 0; q < 12; q++) { const c = 30 + 220 * hash(q, n, 110), w = 3 + 6 * hash(q, n, 111), top = q % 2 === 0, deep = 1.5 + 3 * hash(q, n, 112); for (let X = Math.floor(c - w); X < c + w; X++) { const h = deep * (1 - Math.abs(X - c) / w) + 0.7 * hash(X, q, n); for (let j = 0; j < h; j++) put(X, top ? j : RH - 1 - j, (k) => (M[k] = 240)); put(X, top ? Math.ceil(h) : RH - 1 - Math.ceil(h), (k) => (T[k] += top ? 1 : -2)); } }
    // (dried flesh at its root: ragged tongues of it up the bone, strands between them, a dark edge under each)
    for (let Y = 0; Y < RH; Y++) { const up = 26 + 16 * Math.sin(Y * 0.55 + n * 2) + 16 * hash(Y >> 2, n, 120) + (hash(Y, n, 121) < 0.2 ? 14 : 0); for (let X = 0; X < up; X++) { const k = Y * RW + X; M[k] = 80; T[k] = Math.sin(Y * 0.9 + X * 0.06 + n) * 1.1 + (X > up - 3 ? 1 : 0) - (X < 12 ? 0.6 : 0); } put(up, Y, (k) => (M[k] = 160)); put(up + 1, Y, (k) => (T[k] -= 1)); }
    // (and a strap of sinew grown across it further up)
    for (let Y = 0; Y < RH; Y++) for (let X = 0; X < 7; X++) put(74 + n * 21 + X + 3 * Math.sin(Y * 0.2), Y, (k) => { M[k] = 80; T[k] = X === 0 ? 1 : X === 6 ? -2 : X % 3 === 1 ? 0 : -0.8; });
    // (its tip: worn, split along)
    for (let X = 226; X < RW; X++) { const Y = 16 + 2 * Math.sin(X * 0.3); put(X, Y, (k) => (M[k] = 160)); if (X > 244) for (let j = 0; j < (X - 244) * 0.7; j++) put(X, 31 - j, (k) => (M[k] = 240)); }
  } else for (let Y = 0; Y < RH; Y++) for (let X = 0; X < RW; X++) {
    // (a vessel stretched: three strands wound about each other, a thin violet vein on it, a wet light here and there)
    const k = Y * RW + X, s = (Y / RH) * 1.9 + X * 0.017 + 0.25 * Math.sin(X * 0.06), f = s - Math.floor(s); M[k] = 80; T[k] = f < 0.1 ? -1.6 : f < 0.42 ? 0.7 : f > 0.8 ? -0.7 : 0; if (hash(X >> 3, Math.floor(s), 130) < 0.16 && f > 0.25 && f < 0.42) B[k] = 255;
  }
  for (let k = 0; k < RW * RH; k++) { const o = (n * RW * RH + k) * 4; rib[o] = Math.max(0, Math.min(255, Math.round(128 + 24 * T[k]))); rib[o + 1] = M[k]; rib[o + 2] = B[k]; rib[o + 3] = 255; }
}
writeFileSync(`${D}fleshrib.png`, encodePng(RW, RH * 4, rib));
writeFileSync(`${D}fleshheart.json`, JSON.stringify({ films: out, pics, end: { ...END, fps: LAST.fps, step, skull }, mid: MID, roots: ROOTS, out: OUT, floor: [x0 - F.ax, y0 - F.ay], paths: L.map((q) => ({ p: q.p.map((p) => p.map((v) => Math.round(v * 1000) / 1000)), k: q.k.map((v) => Math.round(v * 1000) / 1000), main: q.main, from: q.from })) }));
console.log(`${all.length} pictures (his end ${films.end.length}), ${count.size} colours; ${sizes.join('; ')}; floor ${fw} x ${fh} x 4, ${fc.size} colours`);
void norm; void T3;
