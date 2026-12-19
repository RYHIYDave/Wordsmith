// THE CANYON WALLS' MEASURE (the bug he met in play, 18 Dec 2026: “The collision on canyon walls is bad”): for a level laid in
// the descent's open ground (floor 8, Echo Canyon; floor 7, the Ledge Road), the floor AS IT IS PAINTED (art/terrain.ts: the
// walkable tiles blurred, the floor where the field stands over its wandering edge) against the floor AS IT BLOCKS (the Godot
// game's floor_map.gd `fits` for the hero's body, radius 0.3, ported here line for line), sampled every tenth of a tile.
//
//   npx -y tsx tools/canyon_walls.ts <laying, e.g. floor8v3> [--mend] [--round 0.5] [--png <file>] [--json <file>] [--starts <file>]
//     [--grid x0,y0,x1,y1 <Godot's grid file>]
// (--starts: the places to run him from, for check_canyon_walls.gd; --grid: Godot's own fits over a box, from that check's --grid,
// set beside this port's, place by place: they must agree)
//
// For every place on the edge of where his middle may be (it fits, a neighbour does not) it asks how far the painted rock is from his
// middle: GAP = that distance less his radius, so 0 is his body's edge touching the painted rock's foot; more than 0, he is stopped
// short in open ground (he bumps into air); less than 0, his body stands over the painted rock. Stretches whose gap passes a third of a
// tile either way are listed, with their worst and their length. `--mend`: the blocking as mended (godot/scripts/floor_map.gd, the
// mend's switch on), to measure after. A MEASURE FOR THE CHECK ONLY; NOTHING OF THE GAME IMPORTS IT.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, deflateSync } from 'node:zlib';
import { terrainOf } from '../src/art/terrain';
import { CANYON_LOOK } from '../src/art/canyon';
import { ledgeLook } from '../src/art/ledge';
import type { Floor } from '../src/game/types';

const A = process.argv.slice(2);
const lay = A[0];
const arg = (k: string): string | undefined => {
  const i = A.indexOf(k);
  return i >= 0 ? A[i + 1] : undefined;
};
const MEND = A.includes('--mend');
const RES = 10;
const R = 0.3;
const DIR = 'godot/assets';

const J = (name: string): any => {
  const p = `${DIR}/${lay}/${name}`;
  if (existsSync(p)) return JSON.parse(readFileSync(p, 'utf8'));
  if (existsSync(p + '.gz')) return JSON.parse(gunzipSync(readFileSync(p + '.gz')).toString('utf8'));
  return undefined;
};
const L = J('layout.json');
const W: number = L.w;
const H: number = L.h;
const tiles: number[] = L.tiles;
const walk: number[] = L.walk;
const cut: number[] = L.cut ?? [];
const pier: number[] = L.pier ?? [];
const floor = { w: W, h: H, tiles, cut, depth: L.depth } as unknown as Floor;
const holds = (J('holds.json')?.holds ?? []) as { gx: number; gy: number }[];
const kind = lay.startsWith('floor8') ? 'canyon' : lay.startsWith('floor6') ? 'quarry' : lay.startsWith('floor9') ? 'pine' : lay.startsWith('floor10') ? 'fen' : 'ledge';
// (the painted floor's edge asks only a look's round, rag, fine and seed (art/terrain.ts ground): the Quarry's, the Pinewood's and
// the Fen's, from art/quarry.ts, art/pinewood.ts and art/fen.ts, laid over the canyon's for the rest, which the edge does not ask)
const EDGE: Record<string, { round: number; rag: number; fine: number; seed: number }> = {
  quarry: { round: 0.5, rag: 0.32, fine: 0.06, seed: 61 },
  pine: { round: 0.5, rag: 0.36, fine: 0.07, seed: 91 },
  fen: { round: 0.5, rag: 0.4, fine: 0.09, seed: 101 },
};
const look =
  kind === 'canyon'
    ? holds.length
      ? { ...CANYON_LOOK, cutIn: holds.map((q) => ({ x0: q.gx - 3.3, x1: q.gx + 3.3, y: q.gy, apron: [q.gx - 3, q.gy, q.gx + 3, q.gy + 3] as const })) }
      : CANYON_LOOK
    : EDGE[kind]
      ? { ...CANYON_LOOK, ...EDGE[kind], cutIn: undefined }
      : ledgeLook((tx, ty) => tiles[Math.max(0, Math.min(H - 1, ty)) * W + Math.max(0, Math.min(W - 1, tx))] === 3);
const T = terrainOf(floor, look);

// ---- THE BLOCKING: floor_map.gd fits, body_in_wall, into_wall (cut.ts) ----
const R2 = Math.SQRT1_2;
const cutHalf = (c: number): number => (c <= 4 ? c : c - 4);
const intoWall = (c: number, u: number, v: number): number => {
  switch (cutHalf(c)) {
    case 1:
      return (1 - u - v) * R2;
    case 2:
      return (u + v - 1) * R2;
    case 3:
      return (v - u) * R2;
    case 4:
      return (u - v) * R2;
  }
  return -1;
};
const fromStretch = (px: number, py: number, ax: number, ay: number, bx: number, by: number): number => {
  const dx = bx - ax;
  const dy = by - ay;
  const len = dx * dx + dy * dy;
  const t = len > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len)) : 0;
  const qx = ax + dx * t - px;
  const qy = ay + dy * t - py;
  return qx * qx + qy * qy;
};
const bodyInWall = (c: number, tx: number, ty: number, x: number, y: number, r: number): boolean => {
  const u = x - tx;
  const v = y - ty;
  if (u >= 0 && u <= 1 && v >= 0 && v <= 1 && intoWall(c, u, v) > 0) return true;
  const half = cutHalf(c);
  const k = half === 1 ? [1, 0, 0, 1, 0, 0] : half === 2 ? [1, 0, 0, 1, 1, 1] : half === 3 ? [0, 0, 1, 1, 0, 1] : [0, 0, 1, 1, 1, 0];
  const near = r * r - 1e-9;
  return fromStretch(u, v, k[0], k[1], k[2], k[3]) < near || fromStretch(u, v, k[2], k[3], k[4], k[5]) < near || fromStretch(u, v, k[4], k[5], k[0], k[1]) < near;
};
const PIER_HOLD = 0.4;
// THE LONE HALF TILES (floor_map.gd LONE, the same table)
const LONE: Record<string, { clear: number[][]; holes: [number[], number[], number, number, number][] }> = {
  floor7v3: { clear: [[179, 115], [158, 127]], holes: [[[231, 85], [232, 85], 232.0, 85.65, 0.34], [[185, 110], [185, 111], 185.43, 111.05, 0.28]] },
  floor7v3_n1: { clear: [[60, 274]], holes: [] },
  floor7v3_n2: { clear: [[269, 45], [84, 187]], holes: [] },
  floor7v3_n3: { clear: [[263, 73], [263, 74]], holes: [[[172, 126], [172, 127], 172.81, 127.23, 0.55]] },
  floor9: { clear: [[38, 82]], holes: [] },
  floor9_n3: { clear: [[36, 91], [36, 92]], holes: [] },
};
const LONE_AT = new Uint8Array(W * H);
const HOLES: [number, number, number][] = [];
if (LONE[lay]) {
  for (const [x, y] of LONE[lay].clear) LONE_AT[y * W + x] = 1;
  LONE[lay].holes.forEach((hl, k) => {
    HOLES.push([hl[2], hl[3], hl[4]]);
    for (const [x, y] of [hl[0], hl[1]]) LONE_AT[y * W + x] = 2 + k;
  });
}
export const fits = (x: number, y: number, r: number): boolean => {
  const hx = Math.floor(x);
  const hy = Math.floor(y);
  const big = r > PIER_HOLD;
  for (let ty = Math.floor(y - r); ty <= Math.floor(y + r); ty++) {
    for (let tx = Math.floor(x - r); tx <= Math.floor(x + r); tx++) {
      if (tx < 0 || ty < 0 || tx >= W || ty >= H) return false;
      const i = ty * W + tx;
      if (big && pier[i] === 1 && (tx < Math.floor(x - PIER_HOLD) || tx > Math.floor(x + PIER_HOLD) || ty < Math.floor(y - PIER_HOLD) || ty > Math.floor(y + PIER_HOLD))) continue;
      const c = cut[i] ?? 0;
      if (c !== 0 && MEND && LONE_AT[i]) {
        if (LONE_AT[i] >= 2) {
          const [hx2, hy2, hr] = HOLES[LONE_AT[i] - 2];
          if (Math.hypot(x - hx2, y - hy2) < r + hr) return false;
        }
        continue;
      }
      if (c !== 0) {
        if (MEND ? touchesCut(c, tx, ty, x, y, r) : bodyInWall(c, tx, ty, x, y, r)) return false;
        if (tiles[i] !== 1) {
          if (tx === hx && ty === hy) return false;
          continue;
        }
      } else if (walk[i] === 0) {
        if (MEND && rockish(i) && !touchesRock(tx, ty, x, y, r)) continue;
        return false;
      }
    }
  }
  return true;
};
// THE MEND (floor_map.gd ROUND_ROCK, ported line for line): on the painted outdoor floors the rock (a whole tile no body stands on that
// is not floor, and the wall half of a tile cut corner to corner) holds his body off by its own shape, his body a disc, not the square
// of tiles it spans; and every corner of that shape that stands out into the floor (less than half of a little ring round it rock:
// a whole tile's corner, the teeth of a run of half tiles) is rounded, ROUND across, as the painter rounds the floor's edge.
const ROUND = Number(arg('--round') ?? '0.5');
const rockAt = (x: number, y: number): boolean => {
  const tx = Math.floor(x);
  const ty = Math.floor(y);
  if (tx < 0 || ty < 0 || tx >= W || ty >= H) return true;
  const i = ty * W + tx;
  const c = cut[i] ?? 0;
  if (c) return intoWall(c, x - tx, y - ty) > 0;
  return tiles[i] !== 1;
};
const RING = 0.22;
const standsOut = (px: number, py: number): boolean => {
  let n = 0;
  for (let k = 0; k < 16; k++) {
    const a = ((k + 0.5) / 16) * Math.PI * 2;
    if (rockAt(px + Math.cos(a) * RING, py + Math.sin(a) * RING)) n++;
  }
  return n < 8;
};
// distance from (x, y) to a convex polygon (its corners in order round it), each corner that stands out rounded by ROUND; inside: 0
function toShape(poly: [number, number][], x: number, y: number): number {
  const n = poly.length;
  // inside?
  let inside = true;
  let sgn = 0;
  for (let k = 0; k < n; k++) {
    const [ax, ay] = poly[k];
    const [bx, by] = poly[(k + 1) % n];
    const cr = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
    if (cr !== 0) {
      if (sgn === 0) sgn = Math.sign(cr);
      else if (Math.sign(cr) !== sgn) inside = false;
    }
  }
  // each corner: rounded or not, and how far its rounding runs along its two sides
  const cut0: number[] = [];
  const C: ([number, number] | null)[] = [];
  for (let k = 0; k < n; k++) {
    const [px, py] = poly[k];
    const [ax, ay] = poly[(k + n - 1) % n];
    const [bx, by] = poly[(k + 1) % n];
    const ux = ax - px, uy = ay - py, vx = bx - px, vy = by - py;
    const lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy);
    const th = Math.acos(Math.max(-1, Math.min(1, (ux * vx + uy * vy) / (lu * lv))));
    if (!standsOut(px, py)) {
      cut0.push(0);
      C.push(null);
      continue;
    }
    const t = Math.min(ROUND / Math.tan(th / 2), lu * 0.5, lv * 0.5);
    const rr = t * Math.tan(th / 2);
    const bxn = ux / lu + vx / lv, byn = uy / lu + vy / lv;
    const bl = Math.hypot(bxn, byn);
    const dc = rr / Math.sin(th / 2);
    cut0.push(t);
    C.push([px + (bxn / bl) * dc, py + (byn / bl) * dc, rr] as unknown as [number, number]);
  }
  let best = Infinity;
  for (let k = 0; k < n; k++) {
    const [ax, ay] = poly[k];
    const [bx, by] = poly[(k + 1) % n];
    const L = Math.hypot(bx - ax, by - ay);
    const dx = (bx - ax) / L, dy = (by - ay) / L;
    const s0 = cut0[k], s1 = L - cut0[(k + 1) % n];
    const s = Math.max(s0, Math.min(s1, (x - ax) * dx + (y - ay) * dy));
    best = Math.min(best, Math.hypot(ax + dx * s - x, ay + dy * s - y));
  }
  let inArc = false;
  for (let k = 0; k < n; k++) {
    const c = C[k] as unknown as number[] | null;
    if (!c) continue;
    const [px, py] = poly[k];
    const [ax, ay] = poly[(k + n - 1) % n];
    const [bx, by] = poly[(k + 1) % n];
    const t = cut0[k];
    const la = Math.hypot(ax - px, ay - py), lb = Math.hypot(bx - px, by - py);
    const t1x = px + ((ax - px) / la) * t, t1y = py + ((ay - py) / la) * t;
    const t2x = px + ((bx - px) / lb) * t, t2y = py + ((by - py) / lb) * t;
    // (within the arc's wedge, from its middle between its two ends: the point, the corner and the middle on the same side)
    const wx = x - c[0], wy = y - c[1];
    const c1 = (t1x - c[0]) * wy - (t1y - c[1]) * wx;
    const c2 = wx * (t2y - c[1]) - wy * (t2x - c[0]);
    const c3 = (t1x - c[0]) * (t2y - c[1]) - (t1y - c[1]) * (t2x - c[0]);
    if (Math.sign(c1) === Math.sign(c3) && Math.sign(c2) === Math.sign(c3)) {
      const d = Math.hypot(wx, wy) - c[2];
      best = Math.min(best, Math.abs(d));
      if (inside && d > 0) inArc = true;
    }
  }
  if (inside && !inArc) return 0;
  return best;
}
const TRI: Record<number, [number, number][]> = {
  1: [[0, 0], [1, 0], [0, 1]],
  2: [[1, 0], [1, 1], [0, 1]],
  3: [[0, 0], [1, 1], [0, 1]],
  4: [[0, 0], [1, 0], [1, 1]],
};
const SQ: [number, number][] = [[0, 0], [1, 0], [1, 1], [0, 1]];
const rockish = (i: number): boolean => tiles[i] !== 1;
function touchesRock(tx: number, ty: number, x: number, y: number, r: number): boolean {
  return toShape(SQ.map(([a, b]) => [tx + a, ty + b]), x, y) < r;
}
function touchesCut(c: number, tx: number, ty: number, x: number, y: number, r: number): boolean {
  return toShape(TRI[cutHalf(c)].map(([a, b]) => [tx + a, ty + b]), x, y) < r;
}

// ---- THE RASTERS, a tenth of a tile a cell ----
const NW = W * RES;
const NH = H * RES;
const at = (i: number, j: number): [number, number] => [(i + 0.5) / RES, (j + 0.5) / RES];
const painted = new Uint8Array(NW * NH); // 1 painted floor
const can = new Uint8Array(NW * NH); // 1 his middle may be here
const prop = new Uint8Array(NW * NH); // 1 on a solid thing's tile (a prop: painted standing, not floor's rock)
const props = (L.props ?? []) as { tx: number; ty: number; solid?: boolean }[];
const propTile = new Uint8Array(W * H);
for (const p of props) if (p.solid !== false) propTile[p.ty * W + p.tx] = 1;
// (a floor tile no body may stand on, not cut and not under a prop: something stands there, the stairs he came down, the waypoint, a
// stone of the land's dressing; counted apart, `held`, and kept out of the rock's measure as a prop is)
let heldTiles = 0;
for (let i = 0; i < W * H; i++)
  if (tiles[i] === 1 && walk[i] === 0 && !(cut[i] ?? 0) && !propTile[i]) {
    propTile[i] = 1;
    heldTiles++;
  }
for (let j = 0; j < NH; j++)
  for (let i = 0; i < NW; i++) {
    const [x, y] = at(i, j);
    const k = j * NW + i;
    painted[k] = T.ground(x, y) ? 1 : 0;
    can[k] = fits(x, y, R) ? 1 : 0;
    prop[k] = propTile[Math.floor(y) * W + Math.floor(x)];
  }

// (exact Euclidean distance, in cells, to the nearest cell where `on` is 1: Felzenszwalb and Huttenlocher, across then down)
function edt(on: Uint8Array): Float32Array {
  const INF = 1e12;
  const f = new Float64Array(Math.max(NW, NH));
  const d = new Float64Array(Math.max(NW, NH));
  const v = new Int32Array(Math.max(NW, NH));
  const z = new Float64Array(Math.max(NW, NH) + 1);
  const g = new Float64Array(NW * NH);
  const one = (n: number): void => {
    let k = 0;
    v[0] = 0;
    z[0] = -INF;
    z[1] = INF;
    for (let q = 1; q < n; q++) {
      let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) {
        k--;
        s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      }
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < n; q++) {
      while (z[k + 1] < q) k++;
      d[q] = (q - v[k]) * (q - v[k]) + f[v[k]];
    }
  };
  for (let j = 0; j < NH; j++) {
    for (let i = 0; i < NW; i++) f[i] = on[j * NW + i] ? 0 : INF;
    one(NW);
    for (let i = 0; i < NW; i++) g[j * NW + i] = d[i];
  }
  const out = new Float32Array(NW * NH);
  for (let i = 0; i < NW; i++) {
    for (let j = 0; j < NH; j++) f[j] = g[j * NW + i];
    one(NH);
    for (let j = 0; j < NH; j++) out[j * NW + i] = Math.sqrt(d[j]);
  }
  return out;
}
const rock = new Uint8Array(NW * NH);
for (let k = 0; k < NW * NH; k++) rock[k] = painted[k] ? 0 : 1;
const toRock = edt(rock);
const toFloor = edt(painted);
const toProp = edt(prop);

// ---- THE EDGE OF WHERE HE MAY STAND, and the gap at each place on it ----
type Pt = { i: number; j: number; gap: number };
const edge: Pt[] = [];
const gapAt = new Float32Array(NW * NH).fill(NaN);
for (let j = 1; j < NH - 1; j++)
  for (let i = 1; i < NW - 1; i++) {
    const k = j * NW + i;
    if (!can[k]) continue;
    if (can[k - 1] && can[k + 1] && can[k - NW] && can[k + NW]) continue;
    // (beside a solid thing: what holds him there is the thing, painted standing; not the rock's)
    if (toProp[k] / RES < R + 0.45) continue;
    const s = painted[k] ? toRock[k] / RES : -toFloor[k] / RES;
    const gap = s - R;
    edge.push({ i, j, gap });
    gapAt[k] = gap;
  }

// stretches: edge places past a third of a tile either way, joined where they touch (8 ways)
const TH = 1 / 3;
const seen = new Uint8Array(NW * NH);
type Stretch = { kind: 'air' | 'rock'; n: number; worst: number; x: number; y: number; x0: number; y0: number; x1: number; y1: number };
const stretches: Stretch[] = [];
for (const p of edge) {
  const k0 = p.j * NW + p.i;
  if (seen[k0] || Math.abs(p.gap) <= TH) continue;
  const kindOf = p.gap > 0 ? 'air' : 'rock';
  const q = [k0];
  seen[k0] = 1;
  const st: Stretch = { kind: kindOf, n: 0, worst: 0, x: 0, y: 0, x0: 1e9, y0: 1e9, x1: -1, y1: -1 };
  while (q.length) {
    const k = q.pop()!;
    const i = k % NW;
    const j = (k - i) / NW;
    const g = gapAt[k];
    st.n++;
    if (Math.abs(g) > Math.abs(st.worst)) {
      st.worst = g;
      st.x = (i + 0.5) / RES;
      st.y = (j + 0.5) / RES;
    }
    st.x0 = Math.min(st.x0, i / RES);
    st.y0 = Math.min(st.y0, j / RES);
    st.x1 = Math.max(st.x1, (i + 1) / RES);
    st.y1 = Math.max(st.y1, (j + 1) / RES);
    for (let dj = -2; dj <= 2; dj++)
      for (let di = -2; di <= 2; di++) {
        const n = k + dj * NW + di;
        if (n < 0 || n >= NW * NH || seen[n]) continue;
        const gn = gapAt[n];
        if (Number.isNaN(gn) || Math.abs(gn) <= TH || (gn > 0) !== (kindOf === 'air')) continue;
        seen[n] = 1;
        q.push(n);
      }
  }
  stretches.push(st);
}
stretches.sort((a, b) => Math.abs(b.worst) - Math.abs(a.worst));
const gaps = edge.map((p) => p.gap).sort((a, b) => a - b);
const pct = (f: number): number => gaps[Math.min(gaps.length - 1, Math.floor(f * gaps.length))];
const airN = edge.filter((p) => p.gap > TH).length;
// (which of them has a cut tile within his reach: the half tiles' sawtooth)
const nearCut = (p: Pt): boolean => {
  const x = (p.i + 0.5) / RES;
  const y = (p.j + 0.5) / RES;
  for (let ty = Math.floor(y - R - 0.15); ty <= Math.floor(y + R + 0.15); ty++)
    for (let tx = Math.floor(x - R - 0.15); tx <= Math.floor(x + R + 0.15); tx++)
      if (tx >= 0 && ty >= 0 && tx < W && ty < H && (cut[ty * W + tx] ?? 0)) return true;
  return false;
};
const airCut = edge.filter((p) => p.gap > TH && nearCut(p)).length;
const rockN = edge.filter((p) => p.gap < -TH).length;
const sum = {
  lay,
  kind,
  heldTiles,
  edgePlaces: edge.length,
  edgeTiles: +(edge.length / RES).toFixed(1),
  gap: { min: +gaps[0].toFixed(2), p5: +pct(0.05).toFixed(2), median: +pct(0.5).toFixed(2), p95: +pct(0.95).toFixed(2), max: +gaps[gaps.length - 1].toFixed(2) },
  airPlaces: airN,
  airByCut: airCut,
  rockPlaces: rockN,
  airShare: +(airN / edge.length).toFixed(3),
  rockShare: +(rockN / edge.length).toFixed(3),
  stretchesAir: stretches.filter((s) => s.kind === 'air').length,
  stretchesRock: stretches.filter((s) => s.kind === 'rock').length,
  worstAir: stretches.filter((s) => s.kind === 'air').slice(0, 12).map((s) => ({ gap: +s.worst.toFixed(2), at: [+s.x.toFixed(1), +s.y.toFixed(1)], long: +(s.n / RES).toFixed(1) })),
  worstRock: stretches.filter((s) => s.kind === 'rock').slice(0, 12).map((s) => ({ gap: +s.worst.toFixed(2), at: [+s.x.toFixed(1), +s.y.toFixed(1)], long: +(s.n / RES).toFixed(1) })),
};
// (THE MONSTERS: where the files set each down, does its body fit, by its own radius (the biggest that walks, 0.42)?)
const mons = (J('monsters.json')?.monsters ?? []) as { x: number; y: number; r: number; boss?: boolean }[];
const inRock = mons.filter((m) => !fits(m.x, m.y, Math.min(0.42, m.r ?? 0.3)));
(sum as Record<string, unknown>).monsters = mons.length;
(sum as Record<string, unknown>).monstersInRock = inRock.length;
(sum as Record<string, unknown>).monstersInRockAt = inRock.slice(0, 6).map((m) => [m.x, m.y, m.r]);
console.log(JSON.stringify(sum));
// (`--grid x0,y0,x1,y1 <file>`: Godot's fits over a box (check_canyon_walls.gd --grid) set beside this port's: how many places differ)
if (arg('--grid')) {
  const [x0, y0, x1, y1] = arg('--grid')!.split(',').map(Number);
  const theirs = readFileSync(A[A.indexOf('--grid') + 2]);
  let k = 0;
  let diff = 0;
  const where: string[] = [];
  for (let j = y0 * 10; j < y1 * 10; j++)
    for (let i = x0 * 10; i < x1 * 10; i++) {
      const mine = fits((i + 0.5) / 10, (j + 0.5) / 10, R) ? 1 : 0;
      if (mine !== theirs[k]) {
        diff++;
        if (where.length < 8) where.push(`${((i + 0.5) / 10).toFixed(2)},${((j + 0.5) / 10).toFixed(2)} godot ${theirs[k]} port ${mine}`);
      }
      k++;
    }
  console.log(`GRID ${k} places, ${diff} differ`, where);
}
// (`--starts <file>`: places along the walls to run him from, one in each block of BLOCK tiles that the edge passes through, for the
// run along the walls, godot/scripts/check_canyon_walls.gd)
if (arg('--starts')) {
  const BLOCK = 4;
  const pick = new Map<number, Pt>();
  for (const p of edge) {
    const bx = Math.floor(p.i / RES / BLOCK);
    const by = Math.floor(p.j / RES / BLOCK);
    const key = by * 100000 + bx;
    const cx = (bx + 0.5) * BLOCK * RES;
    const cy = (by + 0.5) * BLOCK * RES;
    const q = pick.get(key);
    if (!q || Math.hypot(p.i - cx, p.j - cy) < Math.hypot(q.i - cx, q.j - cy)) pick.set(key, p);
  }
  writeFileSync(arg('--starts')!, JSON.stringify([...pick.values()].map((p) => [+((p.i + 0.5) / RES).toFixed(2), +((p.j + 0.5) / RES).toFixed(2)])));
}
if (arg('--json')) writeFileSync(arg('--json')!, JSON.stringify({ sum, stretches }));

// a top-down picture: painted floor sand, painted rock dark, his edge coloured by its gap (green fine, blue air, red in rock)
const png = arg('--png');
if (png) {
  const S = 2; // cells per picture pixel... the picture is a fifth of a tile a pixel
  const w = Math.floor(NW / S);
  const h = Math.floor(NH / S);
  const px = new Uint8Array(w * h * 3);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const k = y * S * NW + x * S;
      const o = (y * w + x) * 3;
      const c = painted[k] ? [205, 170, 130] : [70, 50, 45];
      px.set(can[k] ? c : c.map((v) => v * 0.8), o);
    }
  for (const p of edge) {
    const x = Math.floor(p.i / S);
    const y = Math.floor(p.j / S);
    const o = (y * w + x) * 3;
    px.set(p.gap > TH ? [40, 120, 255] : p.gap < -TH ? [255, 40, 40] : [40, 200, 80], o);
  }
  writeFileSync(png, pngOf(px, w, h));
}

function pngOf(rgb: Uint8Array, w: number, h: number): Buffer {
  const crcT = new Uint32Array(256).map((_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (b: Buffer): number => {
    let c = 0xffffffff;
    for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type: string, data: Buffer): Buffer => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const c = Buffer.alloc(4);
    c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 3 + 1)] = 0;
    for (let i = 0; i < w * 3; i++) raw[y * (w * 3 + 1) + 1 + i] = rgb[y * w * 3 + i];
  }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
