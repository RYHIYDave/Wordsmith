// THE HEART IN THE OPEN, BAKED FOR GODOT (src/art/fleshmancer_open.ts, _open_moves.ts; drawn by godot/scripts/flesh_onearm_heart.gd, his fight with one great arm, off):
//   npx tsx tools/flesh_open_bake.ts
//     godot/assets/fx/openheart.png, _ink.png     the heart's films, one byte a dot
//     godot/assets/fx/openfloor.png, _ink.png     the five vessels over the floor: red the dot as it lies, green as it lies when it is spent, blue how far out it is, alpha which of the five
//     godot/assets/fx/openbeat.png, _ink.png      the beat on its way along each of them, and his own lump: a piece of the vessel each, laid over it
//     godot/assets/fx/openend.png, _ink.png       his end, in the look he has now (src/art/fleshmancer_end.ts)
//     godot/assets/fx/open.json                   where all of it is
import { writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { Solid7, paint7 } from '../src/art/anew_solid';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { WARM, paintFa } from '../src/art/fleshmancer_anew';
import { END, LAST, endFrame } from '../src/art/fleshmancer_end';
import { HEART_LIGHT } from '../src/art/fleshmancer_heart';
import { inHisLight } from '../src/art/fleshmancer_onearm';
import { T3, WAYS, forkWay, openFloor, openStuffs, wayOf } from '../src/art/fleshmancer_open';
import { HEART_FILMS, heartAt } from '../src/art/fleshmancer_open_moves';
import { stage } from '../src/art/skin';
import type { V3 } from '../src/art/skeleton';
import { shade } from './flesh_shade';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const D = 'godot/assets/fx/', V = EIGHT_VIEW.toward;
interface Pic { w: number; h: number; ox: number; oy: number; d: Uint32Array }
/** What there is of a picture, and where it is from (ax, ay). */
const cut = (px: Px, ax: number, ay: number, has: (k: number) => boolean = () => true, name = ''): Pic => {
  const { w, h } = px, v = new Uint32Array(px.d.buffer.slice(px.d.byteOffset, px.d.byteOffset + w * h * 4)); let x0 = w, x1 = -1, y0 = h, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (v[y * w + x] >>> 24 && has(y * w + x)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) return { w: 1, h: 1, ox: 0, oy: 0, d: new Uint32Array(1) };
  if (name && (x0 === 0 || y0 === 0 || x1 === w - 1 || y1 === h - 1)) console.log('CUT', name);
  const W = x1 - x0 + 1, H = y1 - y0 + 1, d = new Uint32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = (y + y0) * w + x + x0; if (has(k)) d[y * W + x] = v[k]; }
  return { w: W, h: H, ox: x0 - ax, oy: y0 - ay, d };
};
const inks = (all: readonly Uint32Array[], most = 255): { ink: number[]; of: Map<number, number> } => {
  // (each is taken for how much it fills and how far it is from those taken)
  const n = new Map<number, number>(); for (const d of all) for (const c of d) if (c >>> 24) n.set(c, (n.get(c) ?? 0) + 1);
  const cols = [...n].sort((a, b) => b[1] - a[1]).map(([c]) => c), dist = (a: number, b: number): number => [0, 8, 16].reduce((s, k) => s + (((a >>> k) & 255) - ((b >>> k) & 255)) ** 2, 0), ink: number[] = [], near = new Map<number, number>(cols.map((c) => [c, Infinity]));
  while (ink.length < most && ink.length < cols.length) { let best = -1, top = -1; for (const c of cols) { const s = Math.min(near.get(c)!, 9000) * Math.sqrt(n.get(c)!); if (s > top) { top = s; best = c; } } if (top <= 0) break; ink.push(best); for (const c of cols) near.set(c, Math.min(near.get(c)!, dist(c, best))); }
  return { ink, of: new Map(cols.map((c) => [c, ink.reduce((p, q, i) => (dist(c, q) < dist(c, ink[p]) ? i : p), 0) + 1])) };
};
const inkPng = (f: string, ink: readonly number[]): void => { const b = new Uint8Array(1024); ink.forEach((c, i) => { for (let k = 0; k < 4; k++) b[(i + 1) * 4 + k] = (c >>> (8 * k)) & 255; }); writeFileSync(f, encodePng(256, 1, Buffer.from(b))); };
/** All of `L` on one sheet of one byte a dot: where each is, [x, y, w, h, ox, oy]. */
const sheet = (name: string, L: readonly Pic[], W: number): number[][] => {
  const { ink, of } = inks(L.map((p) => p.d)), order = L.map((_, i) => i).sort((a, b) => L[b].h - L[a].h), at: number[][] = []; let x = 0, y = 0, row = 0;
  for (const i of order) { const p = L[i]; if (x + p.w > W) { x = 0; y += row + 1; row = 0; } at[i] = [x, y, p.w, p.h, p.ox, p.oy]; x += p.w + 1; row = Math.max(row, p.h); }
  const H = y + row, d = new Uint8Array(W * H); for (const i of order) { const p = L[i], [X, Y] = at[i]; for (let q = 0; q < p.h; q++) for (let r = 0; r < p.w; r++) { const c = p.d[q * p.w + r]; if (c >>> 24) d[(Y + q) * W + X + r] = of.get(c)!; } }
  const png = encodeGrey(W, H, d); writeFileSync(`${D}${name}.png`, png); inkPng(`${D}${name}_ink.png`, ink); console.log(`${name}: ${L.length} pictures, ${of.size} colours, ${W} x ${H}, ${(png.length / 1e6).toFixed(2)} MB`); if (H > 4096) console.log('TOO HIGH');
  return at;
};
const J: Record<string, unknown> = {};
// --- THE HEART ------------------------------------------------------------------------------------------------------------------------------------------------------
{ const C = { w: 460, h: 400, ax: 230, ay: 290 }, L: Pic[] = [], films: Record<string, [number, number]> = {}, tops: Record<string, number> = {};
  for (const [n, Q] of Object.entries(HEART_FILMS)) { films[n] = [L.length, Q.length]; for (const q of Q) { const b = new Solid7(); b.fire = WARM; heartAt(b, q); L.push(cut(paint7(b, stage(V, C.ax, C.ay, C), [], C.w, C.h, null, null, undefined, HEART_LIGHT).px, C.ax, C.ay, () => true, n)); } tops[n] = Math.min(...L.slice(films[n][0]).map((p) => p.oy)); }
  // (its shade on the floor: at rest, and dead)
  const sh = (i: string, k: number): Pic => { const b = new Solid7(); heartAt(b, HEART_FILMS[i][k]); const d = shade(b, stage(V, C.ax, C.ay, C).at as never, C); return cut({ w: C.w, h: C.h, d: new Uint8ClampedArray(d.buffer, d.byteOffset, d.length) } as unknown as Px, C.ax, C.ay); };
  const S = [sh('rest', 8), sh('dies', 13)], W = Math.max(...S.map((p) => p.w)), g = new Uint8Array(W * S.reduce((n, p) => n + p.h, 0)); let y = 0; J.shades = S.map((p) => { for (let q = 0; q < p.h; q++) for (let x = 0; x < p.w; x++) if (p.d[q * p.w + x] >>> 24) g[(y + q) * W + x] = 255; const r = [0, y, p.w, p.h, p.ox, p.oy]; y += p.h; return r; });
  writeFileSync(`${D}openshade.png`, encodeGrey(W, y, g)); J.films = films; J.heart = sheet('openheart', L, 2048); void tops; }
// --- THE VESSELS ----------------------------------------------------------------------------------------------------------------------------------------------------------
const F = { w: 1520, h: 940, ax: 760, ay: 490 }, st = stage(V, F.ax, F.ay, F), at = (p: V3): readonly number[] => st.at(p) as readonly number[], bk = st.back;
/** The floor's layer, painted: what is under the floor is not seen. */
const lay = (make: (b: Solid7) => void): Px => {
  const b = new Solid7(); b.fire = WARM; make(b); const dr = paint7(b, st, [], F.w, F.h, null), p = dr.px;
  for (let y = 0; y < F.h; y++) for (let x = 0; x < F.w; x++) { const k = y * F.w + x; if (!p.d[k * 4 + 3]) continue; const own = dr.stuff[k] >= 0 ? k : dr.stuff[k - 1] >= 0 ? k - 1 : k - F.w, z = bk[2][0] * ((own % F.w) + 0.5 - F.ax) + bk[2][1] * (Math.floor(own / F.w) + 0.5 - F.ay) + bk[2][2] * dr.z[own]; if (z < -0.3) p.d[k * 4 + 3] = 0; }
  return p;
};
const u32 = (p: Px): Uint32Array => new Uint32Array(p.d.buffer.slice(p.d.byteOffset, p.d.byteOffset + p.d.length));
const BLACK_ = 0x8a000000; // (shade: the floor under it at 0.46 of itself)
/** Every way from the hole to the wall: its places, how far out each is (tiles), how thick. */
const LINES = WAYS.map((w) => { const Q = [...wayOf(w, true), ...wayOf(w)], d0 = wayOf(w, true).length, n0 = Q.length - d0 - 1; return Q.map((p, i) => { const k = (i * 3) / T3; return { p, k, r: i < d0 ? w.r0 : w.r0 + (w.r1 - w.r0) * ((i - d0) / n0) ** 0.8, up: i >= d0 }; }); });
{ const calm = u32(lay((b) => openFloor(b, openStuffs(b), null))), spent = u32(lay((b) => openFloor(b, openStuffs(b, 0.66), null, { flat: 0.8 }))), sb = new Solid7(); openFloor(sb, openStuffs(sb), null); const sh = shade(sb, st.at as never, F);
  // (in the shade nothing is black: what is behind shows through)
  for (let k = 0; k < calm.length; k++) if (sh[k * 4 + 3]) { if (!(calm[k] >>> 24)) calm[k] = BLACK_; if (!(spent[k] >>> 24)) spent[k] = BLACK_; }
  const { ink, of } = inks([calm, spent]), S: [number, number, number, number, number][] = LINES.flatMap((L, w) => L.map((q) => { const [x, y] = at([q.p[0], q.p[1], q.up ? q.r * 0.4 : -q.r * 0.4]); return [x, y, q.k, w, q.r] as [number, number, number, number, number]; })), k0 = (x: number, y: number): number => { let b = Infinity, n = 0; for (let i = 0; i < S.length; i++) { const d = Math.hypot(S[i][0] - x, (S[i][1] - y) * 1.5) - S[i][4]; if (d < b) { b = d; n = i; } } return n; };
  let x0 = F.w, x1 = 0, y0 = F.h, y1 = 0; for (let k = 0; k < calm.length; k++) if ((calm[k] | spent[k]) >>> 24) { const x = k % F.w, y = (k / F.w) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const W = x1 - x0 + 1, H = y1 - y0 + 1, o = Buffer.alloc(W * H * 4); if (x0 === 0 || y0 === 0 || x1 === F.w - 1 || y1 === F.h - 1) console.log('CUT the floor');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = (y + y0) * F.w + x + x0, q = (y * W + x) * 4; if (!((calm[k] | spent[k]) >>> 24)) continue; const s = S[k0(x + x0 + 0.5, y + y0 + 0.5)]; o[q] = calm[k] >>> 24 ? of.get(calm[k])! : 0; o[q + 1] = spent[k] >>> 24 ? of.get(spent[k])! : 0; o[q + 2] = Math.max(1, Math.min(255, Math.round(s[2] * 14))); o[q + 3] = 255 - s[3]; }
  const png = encodePng(W, H, o); writeFileSync(`${D}openfloor.png`, png); inkPng(`${D}openfloor_ink.png`, ink); J.floor = [x0 - F.ax, y0 - F.ay, W, H]; console.log(`openfloor: ${of.size} colours, ${W} x ${H} x 4, ${(png.length / 1e6).toFixed(2)} MB`);
}
// --- THE BEAT ON ITS WAY, AND HIS LUMP -------------------------------------------------------------------------------------------------------------------------------------
const STEP = 0.5;
{ const L: Pic[] = [], calm = WAYS.map((_, k) => u32(lay((b) => openFloor(b, openStuffs(b), null, { only: k })))), beats: number[][] = [], lumps: number[][] = [];
  WAYS.forEach((_, w) => {
    // (only what has changed, and only so far from it as one sees it change)
    const long = LINES[w][LINES[w].length - 1].k, line = LINES[w].map((q) => { const [x, y] = at([q.p[0], q.p[1], q.up ? q.r * 0.4 : -q.r * 0.4]); return [x, y, q.k]; });
    const only_ = (make: (b: Solid7) => void, u: number, lo: number, hi: number): Pic => {
      const p = lay(make), v = u32(p), c = calm[w], near = (k: number): boolean => { const x = (k % F.w) + 0.5, y = Math.floor(k / F.w) + 0.5; let b = Infinity, n = 0; for (const q of line) { const d = (q[0] - x) ** 2 + ((q[1] - y) * 1.6) ** 2; if (d < b) { b = d; n = q[2]; } } return n > u - lo && n < u + hi; };
      const yes = new Uint8Array(v.length); for (let k = 0; k < v.length; k++) if (v[k] !== c[k] && v[k] >>> 24 && near(k)) yes[k] = 1;
      return cut(p, F.ax, F.ay, (k) => yes[k] === 1);
    };
    beats.push([]); for (let u = 0.5; u < long + 1.5; u += STEP) { beats[w].push(L.length); L.push(only_((b) => openFloor(b, openStuffs(b), u, { only: w }), u, 3.7, 1.4)); }
    lumps.push([]); for (let u = 0.5; u < long; u += STEP) { lumps[w].push(L.length); L.push(only_((b) => openFloor(b, openStuffs(b), null, { only: w, lump: u }), u, 1.4, 1.4)); }
    console.log(`way ${w}: ${long.toFixed(1)} tiles`);
  });
  J.beat = sheet('openbeat', L, 2048); J.beats = beats; J.lumps = lumps; J.step = STEP; J.from = 0.5; }
const r3 = (v: number): number => Math.round(v * 1000) / 1000;
// (the places of each way, to the picture's right and up it, tiles; how far out; how thick, dots; and where it lies free on the floor)
J.ways = LINES.map((L) => ({ p: L.filter((_, i) => i % 4 === 0 || i === L.length - 1).map((q) => [r3(q.p[1] / T3), r3(-q.p[0] / T3), r3(q.k), r3(q.r * 1.155), q.up ? 1 : 0]) }));
// (where each branch ends, how thick it is there, and whether it is cut short: those that are not go down between two flags)
J.ends = WAYS.flatMap((w) => (w.forks ?? []).map(([u, S, L, r], q) => { const P = wayOf(w), Z = forkWay(P, Math.round(u * (P.length - 1)), S, L, (w.r0 + w.r1) / 2), e = Z[Z.length - 1]; return [r3(e[1] / T3), r3(-e[0] / T3), r, w.cut?.[q] ? 1 : 0]; }));
// --- HIS END ----------------------------------------------------------------------------------------------------------------------------------------------------------------
{ const E = { w: 640, h: 600, ax: 320, ay: 420 }, L: Pic[] = [], step: number[] = [], skull: number[][] = [];
  for (let i = 0; i < LAST.n; i++) { const h = LAST.hold!(i); if (h < i && step[h] !== undefined) { step.push(step[h]); skull.push(skull[h]); continue; } const { fr, o } = endFrame(Math.min(i, h)), p = paintFa(fr, EIGHT_VIEW.frontL, { ...inHisLight(fr, o), canvas: E }); step.push(L.length); L.push(cut(p.px, p.ax, p.ay, () => true, 'end')); skull.push([Math.round(p.marks.skull[0] - p.ax), Math.round(p.marks.skull[1] - p.ay)]); }
  J.end = { ...END, fps: LAST.fps, step, skull, pics: sheet('openend', L, 1024) }; }
writeFileSync(`${D}open.json`, JSON.stringify(J));
