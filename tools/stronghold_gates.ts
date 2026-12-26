// THE STRONGHOLDS' DOORS AS THEY SWING, AND THE LIGHT THAT COMES OUT OF THEM (godot/scripts/act1/hold_gate.gd shows it; tools/stronghold_gates.py packs it):
//   npx tsx tools/stronghold_gates.ts <quarry|ledge|canyon|pinewood|fen> <laying> <out.json>      a gate some ten seconds; tools/stronghold_gates.sh: all of them
// The gatehouses stay as they are painted. Of each gate is made here, on the place's own laying (src/art/solid/world.ts):
//   THE DOOR, step by step (STEPS): its two leaves, the painted door's own boards cut down the middle and swung inward on their hinges, in the place's
//     numbers (`num`); and over them what the light does there (`glow`, colours): the first stones of the hallway and then the dark, the leaves' lit edges.
//   ITS SEAL (`seal`): what of the shut door burns.
//   THE LIGHT ON THE PLACE: for every dot of the ground and of what stands there: how light the dot itself is, how strongly the light of the doorway falls on
//     it (followed back through the doorway to where it comes from: whatever stands in its way throws its shade), and how far the leaves must be open for it.
//   (`fix`: the ground under an altar that was painted into the place, without its shade; `clear`: what one sees in a doorway once a cliff that ran
//     through it is out of it: the quarry's, and one of the canyon's)
import fs from 'node:fs';
import * as A from '../src/art/solid/world';
import { h2 } from '../src/art/solid/shapes';
import { PLACES, read } from './solid_places';
import * as Q from '../src/art/quarry_anew';
import * as L from '../src/art/ledge_kit';
import * as C from '../src/art/canyon_things';
import * as P from '../src/art/pinewood_anew';
import * as F from '../src/art/fen_anew';

const { abs: ab, max: mx, min: mn, hypot: hy } = Math;
/** Each gate's own measures: half its doorway's width, where its arch begins (0: it is square, `top` high), how far behind (gx, gy) its leaves hang and how thick
 *  they are, the depth they sort at, their stuffs, where iron lies on them. */
type Gate = { half: number; arch: number; top: number; in: number; thick: number; d: number; wood: number; iron: number; band: (a: number, z: number) => boolean; v?: (a: number) => number };
const studs = (a: number): boolean => ab(((a / 0.33 + 20.5) % 1) - 0.5) < 0.06;
const GATES: Record<string, Gate> = {
  quarry: { half: 0.66, arch: 1.35, top: 2.01, in: 0.42, thick: 0.06, d: -0.17, wood: Q.WOOD, iron: Q.IRON, band: studs },
  ledge: { half: 0.64, arch: 1.35, top: 1.99, in: 0.24, thick: 0.06, d: -0.17, wood: L.WOOD, iron: L.IRON, band: studs },
  canyon: { half: 0.66, arch: 1.35, top: 2.01, in: 0.42, thick: 0.06, d: -0.17, wood: C.WOOD, iron: C.IRON, band: studs },
  pinewood: { half: 0.68, arch: 0, top: 2.36, in: 0.35, thick: 0.07, d: -0.18, wood: P.WOOD, iron: P.IRON, band: (_a, z) => ab(ab(z - 1.2) - 0.75) < 0.07, v: (a) => ((((a / 0.2) % 1) + 1) % 1 < 0.14 ? -1 : 0.1) },
  fen: { half: 1.0, arch: 1.25, top: 2.25, in: 0.72, thick: 0.06, d: -0.86, wood: F.WOOD, iron: F.IRON, band: (_a, z) => ab(ab(z - 1.0) - 0.55) < 0.1, v: (a) => (ab((((a / 0.2) % 1) + 1.5) % 1 - 0.5) < 0.07 ? -1 : 0) },
};
/** How far each step has the leaves open, degrees. */
export const STEPS = [0, 3, 7, 12, 18, 25, 32, 39, 46, 53, 60, 66, 72, 77, 82, 87];
/** The light's own tones: out of the dark, hot pink, at its brightest toward gold (the enemy's). */
const PINK = [[13, 9, 20], [38, 12, 42], [84, 16, 70], [146, 26, 96], [212, 44, 124], [255, 92, 152], [255, 150, 160], [255, 206, 176]];
const pink = (v: number): number[] => PINK[mx(0, mn(PINK.length - 1, Math.round(v * (PINK.length - 1))))];

const [, , where, laying, to] = process.argv, G = GATES[where], place = PLACES[where];
const laid = place.lay(laying), holds = read(`godot/assets/${laying}/holds.json`).holds as { n: number; gx: number; gy: number; altar: { x: number; y: number } }[];
const lum = (n: number): number => { const c = A.NIGHT[n]; return c ? (c[0] * 0.35 + c[1] * 0.45 + c[2] * 0.2) / 255 : 0; };
const b64 = (a: Uint8Array): string => Buffer.from(a).toString('base64');
/** A tone lighter or darker, never out of its stuff's nine. */
const shift = (n: number, k: number): number => { if (!n) return 0; const t = (n - 1) % 9; return n - t + mx(0, mn(8, t + k)); };
const out: unknown[] = [];

for (const h of holds) {
  const X = h.gx, Yl = h.gy - G.in, D = X + h.gy + G.d;
  const under = (a: number, z: number): boolean => ab(a) < G.half && z > 0 && (G.arch ? z < G.arch || hy(a, z - G.arch) < G.half : z < G.top);
  /** Where the eye's line through a dot is at a height, and how high it is over the leaves' own plane. */
  const line = (sx: number, sy: number, z: number): [number, number] => { const s = (sy + 0.5 + A.ZPX * z) / 16, d = (sx + 0.5) / 32; return [(s + d) / 2, (s - d) / 2]; };
  const over = (sx: number, sy: number, y: number): number => (16 * (2 * y + (sx + 0.5) / 32) - sy - 0.5) / A.ZPX;
  const dot = (x: number, y: number, z: number): [number, number] => [Math.floor((x - y) * 32), Math.floor((x + y) * 16 - z * A.ZPX)];
  const DOORWAY = where === 'quarry' ? [X - 0.9, h.gy - 1.2, X + 0.9, h.gy + 0.32, 9] : [X - 0.7, h.gy - 1.2, X + 0.7, h.gy + 0.9, 2.3];
  const box = [X - G.half - 0.02, Yl - G.half, 0, X + G.half + 0.02, Yl + G.thick + 0.02, G.top + 0.05];

  // --- an altar painted into the place itself (floor 9's): the ground without it
  let fix: unknown = null;
  if (where === 'pinewood') {
    const [fx0, fy0] = [dot(h.altar.x - 1.2, h.altar.y + 0.7, 0)[0], dot(h.altar.x - 1.2, h.altar.y - 1.2, 0)[1] - 26], fw = 150, fh = 110;
    const see = (): Uint8Array => { const a = new Uint8Array(fw * fh); for (let j = 0; j < fh; j++) for (let i = 0; i < fw; i++) a[j * fw + i] = A.look(fx0 + i, fy0 + j, true).c; return a; };
    const was = see(), O = A.objsNow().filter((q) => ab(q.d - h.altar.x - h.altar.y) < 1e-6 && ab((q.x0 + q.x1) / 2 - h.altar.x) < 0.05);
    O.forEach((q) => (q.f = () => 9));
    const now = see();
    fix = { x: fx0, y: fy0, w: fw, h: fh, things: O.length, c: b64(now.map((v, i) => (v === was[i] ? 0 : v))) };
  }

  // --- the doorway: which dots of the picture look into it, past everything that stands before it
  const front = Yl + G.thick, [bx0] = dot(X - G.half, front, 0), [, by0] = dot(X - G.half, front, G.top), bx1 = dot(X + G.half, front, 0)[0] + 1, by1 = dot(X + G.half, front, 0)[1] + 1, w = bx1 - bx0 + 1, hh = by1 - by0 + 1;
  // (the place's cliff in its own doorway: the quarry's in all its layings, the canyon's in one)
  let rock = 0;
  for (let j = 0; j < hh; j += 3) for (let i = 0; i < w; i += 3) { const z = over(bx0 + i, by0 + j, front), [x] = line(bx0 + i, by0 + j, z); if (under(x - X, z)) { A.AT.what = 0; A.look(bx0 + i, by0 + j, false); if (A.AT.what === 4 && A.AT.y > front + 0.02 && A.AT.y < DOORWAY[3]) rock++; } }
  const mask = new Uint8Array(w * hh), cut = rock > 12;
  for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) {
    const sx = bx0 + i, sy = by0 + j, z = over(sx, sy, front), [x] = line(sx, sy, z);
    if (!under(x - X, z)) continue;
    if (cut) A.landless(DOORWAY);
    A.AT.y = -99; A.look(sx, sy, false);
    if (A.AT.y < front + 0.02) mask[j * w + i] = 1;
    A.landless(null);
  }
  let clear: unknown = null;
  if (cut) {
    const cx0 = bx0 - 44, cy0 = by0 - 14, cw = w + 60, ch = hh + 58, a = new Uint8Array(cw * ch);
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
      const sx = cx0 + i, sy = cy0 + j;
      A.AT.what = 0; A.look(sx, sy, false);
      const { what, x, y } = A.AT;
      if (what !== 4 || x < DOORWAY[0] || x > DOORWAY[2] || y < DOORWAY[1] || y > DOORWAY[3]) continue;
      A.landless(DOORWAY); const o = A.look(sx, sy, false).c; A.landless(null);
      // (the sill between the jambs: the gate's own stone, in its shade)
      const [u, v] = line(sx, sy, 0), e = ((((u - X) / 0.44) % 1) + 1) % 1 < 0.06;
      a[j * cw + i] = o || A.rowOf(where === 'quarry' ? Q.LIME : C.ROCK) + (e ? 1 : v > h.gy - 0.16 ? 3 : 2);
    }
    clear = { x: cx0, y: cy0, w: cw, h: ch, c: b64(a) };
    A.landless(DOORWAY);
  }
  // --- the painted door: as it is in the place; its boards alone, whole, with nothing before them
  const mover = (laid.movers as { kind: string; i: number; steps: any[][] }[]).find((m) => (m.kind === 'hold' && m.i === h.n) || m.kind === `hold${h.n}`)!, shut = mover.steps[0].slice(0, 1);
  const boards = [{ f: (x: number, y: number, z: number) => mx(under(x - X, mx(z, 0.01)) ? -0.02 : mx(ab(x - X) - G.half, G.arch && z > G.arch ? hy(x - X, z - G.arch) - G.half : z - G.top), ab(y - Yl) - G.thick), m: (x: number, _y: number, z: number) => (G.band(x - X, z) ? G.iron : G.wood), v: G.v ? (x: number) => G.v!(x - X) : undefined, stand: true, d: D, box }];
  const take = (things: any[], own: boolean): Uint8Array => A.withThings(things, () => { const a = new Uint8Array(w * hh); for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) a[j * w + i] = A.look(bx0 + i, by0 + j, false).c; return a; }, own);
  const whole = take(boards, true), real = take(shut, false), bare = take(boards, false);
  let sum = 0, many = 0;
  for (let i = 0; i < w * hh; i++) if (mask[i] && bare[i] && whole[i] && bare[i] <= 9 * 40) { const a = Math.floor((bare[i] - 1) / 9), b = Math.floor((whole[i] - 1) / 9); if (a === b) (sum += bare[i] - whole[i]), many++; }
  const dim = many ? sum / many : 0;
  const board = (a: number, z: number): number => { const [sx, sy] = dot(X + a, front, z); const i = mx(0, mn(w - 1, sx - bx0)), j = mx(0, mn(hh - 1, sy - by0)); for (const k of [0, 1, -1, 2, -2]) { const q = whole[j * w + mx(0, mn(w - 1, i + k))]; if (q) return q; } return whole[mn(hh - 1, j + 3) * w + i]; };
  const seal = new Uint8Array(w * hh * 4);
  for (let i = 0; i < w * hh; i++) if (mask[i] && real[i] && Math.floor((real[i] - 1) / 9) !== Math.floor((bare[i] - 1) / 9)) seal.set([...A.NIGHT[real[i]], 255], i * 4);

  // --- the hallway behind it, by the light in it: its first stones, then the dark
  const hall = (sx: number, sy: number, z0: number): number[] => {
    const wide = G.half + 0.3;
    for (let z = z0; ; z -= 0.008) {
      const [x, y] = line(sx, sy, mx(0, z)), a = x - X, deep = Yl - y;
      if (z > 0 && a > -wide) continue;
      const floor = a > -wide, u = floor ? a / 0.52 : deep / 0.6, v = floor ? deep / 0.4 : z / 0.33, row = Math.floor(v), q = u + (row & 1) * 0.5 + 0.13 * h2(row, 3), i = Math.floor(q), e = mn(q - i, 1 - q + i) * (floor ? 0.52 : 0.6), g = mn(v - row, row + 1 - v) * (floor ? 0.4 : 0.33);
      const far = 1 - (deep - 0.1) / (floor ? 1.75 : 1.5) - (floor ? 0 : 0.12 + z * 0.2) + (h2(i, row, floor ? 5 : 6) - 0.5) * 0.3;
      return pink(mx(0, far) * 0.84 + (e < 0.03 || g < 0.03 ? -0.17 : 0) + (h2(i, row, 9) - 0.5) * 0.08 * far);
    }
  };
  // --- the leaves at each step
  const steps = STEPS.map((deg, n) => {
    const t = (deg * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t), num = new Uint8Array(w * hh), glow = new Uint8Array(w * hh * 4);
    for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i;
      if (!mask[k]) continue;
      const sx = bx0 + i, sy = by0 + j, z0 = over(sx, sy, front);
      let hit = 0, a = 0, z = z0, was: number[][] = [];
      for (z = z0 + 0.004; z > 0 && !hit; z -= 0.006) {
        const [x, y] = line(sx, sy, z);
        for (const e of [-1, 1]) {
          const px = x - X - e * G.half, py = y - Yl, u = -e * c * px - s * py, q = -e * s * px + c * py, p = was[e + 1];
          if (u > 0 && u < G.half - 0.006 && ab(q) < G.thick && under(G.half - u, z)) { hit = !p ? 1 : p[0] >= G.half - 0.006 ? 2 : p[1] > 0 ? 1 : 3; a = e * (G.half - u); }
          was[e + 1] = [u, q];
          if (hit) break;
        }
      }
      if (!hit) { glow.set([...hall(sx, sy, mn(z0, G.top)), 255], k * 4); continue; }
      const q = shift(board(a, z), Math.round(dim - (hit === 2 ? 0 : 1.6 * s) + (hit === 3 ? -1 : 0)));
      num[k] = q || 1;
      // (the light on it: its free edge, all of it; a finger's breadth of its face beside the gap; the face itself once it is turned to the hall)
      const near = ab(a), on = n === 0 ? 0 : hit === 2 ? 1 : hit === 3 ? 0.6 : near < 0.035 + 0.02 * mn(n, 3) ? 0.9 : mx(0, (deg - 50) / 37) * (0.62 - 0.34 * (near / G.half) - 0.13 * Math.floor(z / 0.7)) + 0.02;
      if (on > 0.12) glow.set([...pink(mn(0.5, lum(q) * 1.25) * 0.9 + on * 0.55), on > 0.8 ? 255 : on > 0.5 ? 200 : on > 0.28 ? 165 : 115], k * 4);
      if (n === 1 && near < 0.03) glow.set([...PINK[6], 255], k * 4);
    }
    return { num: b64(num), glow: b64(glow) };
  });

  // --- the light on the place
  const lit = new Map<number, { d: number; x0: number; y0: number; x1: number; y1: number; p: number[] }>(), Sy = Yl - 1.8, Sz = 1.15, [gx0] = dot(X - 5, Yl + 7, 0), [, gy0] = dot(X, Yl, 3.2), [gx1] = dot(X + 5, Yl, 0), [, gy1] = dot(X + 2.5, Yl + 7, 0);
  for (let sy = gy0; sy <= gy1; sy++) for (let sx = gx0; sx <= gx1; sx++) {
    A.AT.x = NaN;
    const o = A.look(sx, sy, false), { x: px, y: py, z: pz, nx, ny, nz } = A.AT, front1 = py - Yl;
    if (!o.c || !(front1 > 0.03) || front1 > 7 || ab(px - X) > 1.2 + front1 * 0.95) continue;
    let strong = 0, first = 0;
    for (const f of [-0.5, -0.25, 0, 0.25, 0.5]) {
      const Sx = X + f, t = (Yl - py) / (Sy - py), cx = px + (Sx - px) * t, cz = pz + (Sz - pz) * t, a = ab(cx - X);
      if (!under(cx - X, cz)) continue;
      const l = hy(Sx - px, Sy - py, Sz - pz), to = (nx * (Sx - px) + ny * (Sy - py) + nz * (Sz - pz)) / l;
      if (to < 0.03 && !(nz > 0.75)) continue;
      if (hy(cx - px, Yl + 0.1 - py) > 0.14 && !A.clearTo(px + nx * 0.03, py + ny * 0.03, pz + nz * 0.03, cx, Yl + 0.1, cz, 0.05)) continue;
      strong += nz > 0.75 ? 0.2 : 0.2 * mn(1, 0.55 + to);
    }
    if (strong <= 0) continue;
    { const t = (Yl - py) / (Sy - py); first = (ab(px + (X - px) * t - X) / G.half) * 0.72; }
    // (weaker the further it has come; no even ring: each stone takes it a little sooner or later)
    const r = hy(px - X, front1), stone = (h2(Math.floor(px * 1.7 + 0.3 * Math.floor(py * 2)), Math.floor(py * 2), 17) - 0.5) * 0.12;
    const g = strong * mx(0, mn(1, 1.12 - r / 6.4 + stone * mn(1, r)));
    if (g < 0.05) continue;
    const id = o.stand ? o.id : 0;
    let q = lit.get(id);
    if (!q) lit.set(id, (q = { d: o.stand ? o.d : 0, x0: sx, y0: sy, x1: sx, y1: sy, p: [] }));
    q.x0 = mn(q.x0, sx); q.x1 = mx(q.x1, sx); q.y1 = sy;
    q.p.push(sx, sy, Math.round(lum(o.c) * 255), Math.round(g * 255), Math.round(mn(1, first) * 255));
  }
  const lights = [...lit].filter(([id, q]) => id === 0 || q.p.length > 5 * 12).map(([id, q]) => {
    const lw = q.x1 - q.x0 + 1, lh = q.y1 - q.y0 + 1, a = new Uint8Array(lw * lh * 3);
    for (let i = 0; i < q.p.length; i += 5) a.set(q.p.slice(i + 2, i + 5), ((q.p[i + 1] - q.y0) * lw + q.p[i] - q.x0) * 3);
    // (no loose dots: each as strong as the middle one of the nine about it)
    if (id === 0) { const o = a.slice(); for (let y = 1; y < lh - 1; y++) for (let x = 1; x < lw - 1; x++) { const n: number[][] = []; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const i = ((y + v) * lw + x + u) * 3; n.push([o[i + 1], i]); } n.sort((p, r) => p[0] - r[0]); const i = (y * lw + x) * 3, m = n[4]; a[i + 1] = m[0]; if (!o[i + 1] && m[0]) (a[i] = o[m[1]]), (a[i + 2] = o[m[1] + 2]); } }
    return { stand: id !== 0, d: q.d, x: q.x0, y: q.y0, w: lw, h: lh, c: b64(a) };
  });

  out.push({ n: h.n, x: X, y: h.gy, leaf: Yl, half: G.half, d: D, altar: h.altar, door: { x: bx0, y: by0, w, h: hh, steps, seal: b64(seal) }, lights, fix, clear });
  A.landless(null);
  console.log(laying, h.n, `door ${w}x${hh}, ${cut ? 'the cliff out of it, ' : ''}seen ${mask.reduce((a, b) => a + b, 0)}, tone ${dim.toFixed(1)} (${many}), lit pieces ${lights.length}: ${lights.map((q) => `${q.w}x${q.h}@${q.d.toFixed(2)}`).slice(0, 9).join(' ')}`);
}
fs.writeFileSync(to, JSON.stringify(out));
process.exit(0);
