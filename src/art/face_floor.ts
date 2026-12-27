// FLOOR 15 ANEW, THE HALL OF FACES: the whole floor laid with the kit of face_hall.ts, on today's map tile for tile: benches of busts where the
// shelves were, posts, niches and portraits, daubed windows, the judges' round hall; and what is alive in it, told to godot (`more`):
//   runs    in every room a row of faces a wet stroke goes along, one after another (each a mover `face<i>`: how much of the stroke is on it)
//   panes   every window: where it is and where its day falls, so that it can be struck blind (places as the shader wants them: faces_anew.gd)
//   sun     his hall's one brushed window, its day going slowly over the round floor (its picture, bit for bit)
//   own     the bust with the hero's own head, one mover for each hero (`own<i>`), in the last room before the hall
import * as A from './solid/world';
import type { Layout } from './solid/world';
import { h2, oct } from './solid/shapes';
import * as K from './face_hall';
import { FLOOR, GILT, HEROES, INK, MARBLE, PAINT, STONE, WALL } from './face_hall';
import type { Face } from './face_hall';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
type Things = Parameters<typeof A.add>[0][];
export type Mover = { kind: string; i: number; x: number; y: number; steps: (Things | null)[]; well?: undefined };
export type Laid = { movers: Mover[]; more: Record<string, unknown> };
type Room = { id: number; x: number; y: number; w: number; h: number; kind: string; path: number };
/** What stands by name on today's floor and must stand here (its recorded look: godot/assets/looks/floor15.json). */
const BELLS = [[82, 115], [78, 87], [86, 100], [77, 105], [90, 110], [90, 120]], CLOSING = [101, 98];
const DOORS = [{ x: 28, y0: 10, y1: 13, on: true }, { x: 104, y0: 180, y1: 183, on: false }];
/** The room with nobody left: the last before his hall. */
const LAST = 9;

/** The benches: every run of shut low tiles inside a room, whichever way it goes. */
export function benches(L: Layout): { alongX: boolean; a0: number; a1: number; p: number; room: number }[] {
  const out: { alongX: boolean; a0: number; a1: number; p: number; room: number }[] = [], W = L.w, at = (x: number, y: number): boolean => L.tiles[y * W + x] === 2;
  for (const r of L.rooms as Room[]) {
    let nx = 0, ny = 0;
    const in_ = (x: number, y: number): boolean => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h && at(x, y);
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (in_(x, y)) (nx += in_(x + 1, y) ? 1 : 0), (ny += in_(x, y + 1) ? 1 : 0);
    if (!nx && !ny) continue;
    const alongX = nx >= ny;
    for (let p = 0; p < (alongX ? r.h : r.w); p++) for (let a = 0; a < (alongX ? r.w : r.h); a++) {
      const is = (q: number): boolean => (alongX ? in_(r.x + q, r.y + p) : in_(r.x + p, r.y + q));
      if (!is(a)) continue;
      let e = a;
      while (is(e)) e++;
      out.push(alongX ? { alongX, a0: r.x + a, a1: r.x + e, p: r.y + p, room: r.id } : { alongX, a0: r.y + a, a1: r.y + e, p: r.x + p, room: r.id });
      a = e;
    }
  }
  return out;
}
/** How many of a room are struck already, 0 to 1: more and more the nearer to him. */
const struckIn = (r: Room): number => (r.id === LAST || r.id === 11 || r.kind === 'boss' ? 1 : r.path < 0 ? [0.3, 0.55][r.id === 14 || r.id === 15 ? 1 : 0] : mn(1, 0.12 + r.path * 0.098));

// --- what opens, rings, stings ---
/** THE GREAT DOORS in a wall that looks to the lower right, three tiles wide: black, brushed over; `open` 0 to 1 they slide apart into the wall. */
function doorFrame(x: number, y0: number, y1: number): void {
  const c = (y0 + y1) / 2, P = x + 1;
  A.carve((a, b, z) => mx(ab(b - c) - 1.5, z - 2.25, a - P - 0.1, x - 0.6 - a), [x - 0.7, y0, 0, P + 0.1, y1, 2.3]);
  A.add({ m: (_a, b, z) => (ab(ab(b - c) - 1.535) < 0.026 || ab(z - 2.285) < 0.026 ? GILT : STONE), f: (a, b, z) => { const u = ab(b - c); return mn(mx(mx(u - 1.72, z - 2.5), -mx(u - 1.5, z - 2.25), a - P - 0.14, P - 0.5 - a), mx(u - 1.8, ab(z - 2.54) - 0.06, a - P - 0.22, P - 0.5 - a), mx(ab(u - 1.63) - 0.17, z - 0.32, a - P - 0.2, P - 0.5 - a)); }, box: [P - 0.5, c - 2.2, 0, P + 0.36, c + 2.2, 2.62] });
  // (the wall over them, whole up to its rail)
  A.add({ m: () => { K.hung.on = true; return WALL; }, f: (a, b, z) => { const u = ab(b - c); return mx(u - 1.56, -mx(u - 1.5, z - 2.25), z - 3.98, a - P, x - 0.76 - a); }, box: [x - 0.76, y0 - 0.06, 0, P, y1 + 0.06, 3.98] });
  // (beyond them: steps up, and the first grey of the morning)
  A.add({ m: (a, _b, z) => { const n = mn(8, mx(3, Math.floor(3.2 + z * 1.4 + (x + 0.3 - a) * 3))); S.glow = n; return FLOOR; }, f: (a, b, z) => mx(ab(b - c) - 1.5, z - 2.25, a - x - 0.02 + Math.floor(z / 0.14) * 0.028, x - 0.7 - a), box: [x - 0.7, y0, 0, x + 0.04, y1, 2.25] });
}
function leaves(x: number, y0: number, y1: number, open: number): Things {
  const c = (y0 + y1) / 2, o = open * 1.46;
  return [-1, 1].map((s) => ({ stand: false, d: x + c + 1, m: (_a: number, b: number, z: number) => {
    const u = (b - c) * s - o, on = K.brushed((b - c + 1.6) / 3.2, (z - 1.4 - (b - c) * 0.26) / 0.32, 5, 0.7);
    if (ab(z - 0.22) < 0.03 || ab(z - 2.03) < 0.03 || u < 0.03) return GILT;
    if (hy(u - 0.12, z - 0.98) < 0.05) return GILT;
    if (on && open === 0) { S.lit = 3; S.v = -0.6; return INK; }
    S.v = ab(((u * 4) % 1) - 0.5) > 0.44 ? -0.9 : 0.1; return WALL;
  }, f: (a: number, b: number, z: number) => { const u = (b - c) * s; return mx(o - u, u - mn(1.5, 1.5 + o), ab(a - x - 0.62) - 0.08, z - 2.25, ab(ab(((u - o) % 0.5) - 0.25) - 0.17) < 0.02 ? 0.012 : -9); }, box: [x + 0.5, s < 0 ? c - 1.5 : c + o, 0, x + 0.72, s < 0 ? c - o : c + 1.5, 2.25] }));
}
/** A thing made smaller where it stands. */
const small = (t: Things, X: number, Y: number, k: number): Things => t.map((o) => ({ ...o, f: (x, y, z) => o.f(X + (x - X) / k, Y + (y - Y) / k, z / k) * k, m: typeof o.m === 'number' ? o.m : (x, y, z) => (o.m as (a: number, b: number, c: number) => number)(X + (x - X) / k, Y + (y - Y) / k, z / k),
  box: [X + (o.box[0] - X) * k, Y + (o.box[1] - Y) * k, o.box[2] * k, X + (o.box[3] - X) * k, Y + (o.box[4] - Y) * k, o.box[5] * k] }));
/** A HAND BELL on its post: 0 stopped with a rag, 1 awake, 2 and 3 ringing, 4 hanging still. */
function handBell(X: number, Y: number, k: number): Things {
  const sw = [0, 0, 0.5, -0.5, 0][k], cs = Math.cos(sw), sn = Math.sin(sw), H = 1.78;
  return [{ stand: true, d: X + Y + 0.02, m: (x, y, z) => { S.v = k === 1 || k > 1 ? 0.5 : -0.4; const u = ((x - X) - (y - Y)) * 0.7071, zz = (z - H) * cs - u * sn; if (k === 0 && zz < -0.22) { S.v = 0.2; return PAINT; } return z > H - 0.02 || hy(ab((x - X) - (y - Y)) * 0.7071 - 0.3, 0) < 0.05 ? STONE : GILT; }, f: (x, y, z) => {
    const u0 = ((x - X) - (y - Y)) * 0.7071, w = ((x - X) + (y - Y)) * 0.7071, z0 = z - H, u = u0 * cs + z0 * sn, zz = z0 * cs - u0 * sn, r = hy(u, w);
    const yoke = mn(mx(ab(ab(u0) - 0.3) - 0.035, ab(w) - 0.05, z - H - 0.06, 1.0 - z), mx(ab(u0) - 0.34, ab(w) - 0.05, ab(z0 - 0.03) - 0.04));
    const bell = mx(r - (0.1 + 0.05 * mx(0, -zz - 0.05) + 0.5 * mx(0, -zz - 0.32) ** 1.3 + 0.12 * mn(1, mx(0, -zz - 0.02) * 6)), -zz - 0.52, zz + 0.03, -mx(r - 0.15, zz + 0.4));
    const rag = k === 0 ? mx(r - 0.27 - 0.02 * Math.sin(Math.atan2(w, u) * 6 + zz * 14), ab(zz + 0.42) - 0.16) : 9;
    return mn(yoke, bell, mx(r - 0.05, ab(zz + 0.53) - 0.05), rag) * 0.75;
  }, box: [X - 0.5, Y - 0.5, 1.0, X + 0.5, Y + 0.5, 1.9] }];
}
/** THE CLOSING BELL, as high as two men, in its frame, no wider than a man's chest: 0 bound in sacking, 1 free, 2 and 3 tolling. */
function closing(X: number, Y: number, k: number): Things {
  const sw = [0, 0, 0.36, -0.36][k], cs = Math.cos(sw), sn = Math.sin(sw), H = 2.45, B = 0.6;
  return [{ stand: true, d: X + Y, m: (x, y, z) => { const u = ((x - X) - (y - Y)) * 0.7071, zz = ((z - H) * cs - u * sn) / B; if (z < 0.12 || ab(ab(u) - 0.5) < 0.07 || z > H - 0.06) return STONE; if (k === 0) { S.v = 0.2; return ab(((zz * 2.2 + u * 0.8 + 20) % 1) - 0.5) < 0.09 ? GILT : PAINT; } S.v = ab(zz + 1.28) < 0.05 || ab(zz + 0.5) < 0.03 ? 1.2 : 0; return GILT; }, f: (x, y, z) => {
    const u0 = ((x - X) - (y - Y)) * 0.7071, w = ((x - X) + (y - Y)) * 0.7071, z0 = z - H, u = u0 * cs + z0 * sn, zz = z0 * cs - u0 * sn, r = hy(u, w) / B, a = -zz / B;
    const frame = mn(mx(ab(ab(u0) - 0.5) - 0.055, ab(w) - 0.06 - mx(0, 0.5 - z) * 0.3, z - H - 0.1), mx(ab(u0) - 0.62, ab(w) - 0.07, ab(z0 - 0.04) - 0.07), mx(ab(u0) - 0.6, ab(w) - 0.26, z - 0.08));
    const R = 0.2 + 0.17 * mn(1, a * 3) + 0.1 * mx(0, a - 0.3) + 0.55 * mx(0, a - 0.95) ** 1.5, bell = mx(r - R, a - 1.42, 0.02 - a, -mx(r - R + 0.07, 0.9 - a));
    return mn(frame, mn(bell, mx(r - 0.09, ab(a - 1.45) - 0.09), k === 0 ? mx(r - R - 0.06 - 0.025 * Math.sin(Math.atan2(w, u) * 7 + a * 9), a - 1.6, 0.1 - a) : 9) * B) * 0.75;
  }, box: [X - 0.95, Y - 0.95, 0, X + 0.95, Y + 0.95, 2.65] }];
}
function chest(X: number, Y: number, open: boolean): Things {
  return [{ stand: true, d: X + Y, box: [X - 0.55, Y - 0.75, 0, X + 0.55, Y + 0.45, 1.0], m: (x, y, z) => { const a = x - X, b = y - Y; return open && ab(a) < 0.36 && ab(b) < 0.22 && z < 0.4 ? INK : ab(ab(a) - 0.3) < 0.05 || ab(z - 0.46) < 0.035 || (ab(a) < 0.09 && ab(z - 0.4) < 0.1) || ab(a) > 0.41 ? GILT : WALL; }, f: (x, y, z) => {
    const a = x - X, b = y - Y, body = mx(ab(a) - 0.42, ab(b) - 0.28, z - 0.48, -z, open ? -mx(ab(a) - 0.34, ab(b) - 0.2, 0.12 - z) : -9);
    return mn(body, open ? mx(ab(a) - 0.44, ab((b + 0.36) * 0.94 + (z - 0.62) * 0.34) - 0.06, ab((z - 0.62) * 0.94 - (b + 0.36) * 0.34) - 0.26) : mx(ab(a) - 0.44, ab(b) - 0.3, 0.48 - z, z - 0.7 + ab(b) * 0.5));
  } }];
}
/** An urn of marble, or (`cask`) one of the Order's casks of ink; broken: its sherds, and what ran out. */
function urn(X: number, Y: number, cask: boolean, broken: boolean): Things {
  const s = Math.round(X * 31 + Y * 17), B = [X - 0.5, Y - 0.5, 0, X + 0.5, Y + 0.5, 1.02];
  if (broken) return [{ stand: false, d: X + Y, box: B, m: (_x, _y, z) => (cask && z < 0.02 ? INK : cask ? STONE : MARBLE), f: (x, y, z) => { let q = cask ? mx(hy(x - X, (y - Y) * 1.2) - 0.36 - 0.06 * Math.sin(Math.atan2(y - Y, x - X) * 5), z - 0.012) : 9; for (let i = 0; i < 7; i++) { const a = x - X - (h2(i, s) - 0.5) * 0.7, b = y - Y - (h2(i, s, 1) - 0.5) * 0.7, t = h2(i, s, 2) * 3; q = mn(q, mx(ab(a * Math.cos(t) + b * Math.sin(t)) - 0.05 - 0.07 * h2(i, s, 3), ab(b * Math.cos(t) - a * Math.sin(t)) - 0.05, z - 0.05 - 0.07 * h2(i, s, 4) - a * 0.4)); } return q * 0.9; } }];
  if (cask) return [{ stand: true, d: X + Y, box: B, m: (_a, _b, z) => (ab(ab(z - 0.44) - 0.26) < 0.04 ? GILT : z > 0.85 ? INK : STONE), f: (a, b, z) => mx(oct(a - X, b - Y, 0.37 - ab(z - 0.44) * 0.16), z - 0.88, -z) }];
  return [{ stand: true, d: X + Y, box: B, m: (_x, _y, z) => (ab(z - 0.5) < 0.035 || z > 0.8 ? GILT : MARBLE), f: (x, y, z0) => { const z = z0 / 1.12, r = z < 0.42 ? 0.14 + 0.32 * z : z < 0.62 ? 0.275 - (z - 0.42) * 0.65 : 0.13 + (z > 0.7 ? 0.05 : 0); return mx(oct(x - X, y - Y, r * 1.1), z - 0.78, -z) * 0.75; } }];
}
type Hazard = { x: number; y: number; w: number; h: number };
/** The floor's spikes: nibs of black iron up through holes in a slab, their points bright. */
function nibs(h: Hazard, k: number): Things {
  const top = [0.1, 0.24, 0.5, 0.78, 0.95, 1.0][k - 1] ?? 0;
  return [{ f: (x, y, z) => { const a = ab((((x - h.x) * 3) % 1) - 0.5) / 3, b = ab((((y - h.y) * 3) % 1) - 0.5) / 3; return mx(mx(a, b) - 0.062 * mx(0, 1 - (z / top) * 0.96), z - top, x - h.x - 1, h.x - x, y - h.y - 1, h.y - y) * 0.7; }, m: (_x, _y, z) => { S.v = 0.6; return z > top * 0.55 ? MARBLE : STONE; }, stand: true, d: h.x + h.y + 1, box: [h.x, h.y, 0, h.x + 1, h.y + 1, top + 0.02] }];
}
function holes(h: Hazard): void {
  A.add({ m: (_x, _y, z) => (z < 0.03 ? INK : STONE), f: (x, y, z) => { const a = ab((((x - h.x) * 3 + 30) % 1) - 0.5) / 3, b = ab((((y - h.y) * 3 + 30) % 1) - 0.5) / 3; return mx(ab(x - h.x - 0.5) - 0.47, ab(y - h.y - 0.5) - 0.47, z - 0.045, -mx(mx(a, b) - 0.085, 0.012 - z)); }, box: [h.x, h.y, 0, h.x + 1, h.y + 1, 0.05] });
}

// --- laid ---
type Pane = [number, number, number, number, number, number, number];
const SUN = { w: 9, h: 13.5, seed: 21, cover: 0.7, fine: 24 };
/** `bare`: his hall without a bust on its floor (they are things of their own there: censor_busts.ts, godot/scripts/act2/censor_busts.gd). */
export function layFaces(L0: Layout, bare = false): Laid {
  A.roof(8.6, undefined, 8);
  A.colours(K.STUFFS, K.STUFFS[GILT].tones, (c) => c, { second: K.STUFFS[GILT].tones });
  const rows = benches(L0), t = L0.tiles.slice();
  for (const r of rows) for (let a = r.a0; a < r.a1; a++) t[r.alongX ? r.p * L0.w + a : a * L0.w + r.p] = 1;
  const L = K.ground({ ...L0, tiles: t }), rooms = L.rooms as Room[], boss = rooms.find((r) => r.kind === 'boss')!, movers: Mover[] = [], panes: Pane[] = [], faces: { f: Face; ran?: () => void }[] = [];
  A.begin(L, K.SKIN, 1.95);
  K.fresh();
  for (let j = 0; j < A.H; j++) for (let i = 0; i < A.W; i++) if (A.isTall(i, j)) A.setWall(i, j, 3.98);
  const roomAt = (x: number, y: number): Room | undefined => rooms.find((r) => x >= r.x - 1 && x <= r.x + r.w && y >= r.y - 1 && y <= r.y + r.h), inBoss = (x: number, y: number): boolean => roomAt(x, y) === boss;
  // his hall's far walls give way to the judges
  for (let j = boss.y - 8; j < boss.y + boss.h; j++) for (let i = boss.x - 8; i < boss.x + boss.w; i++) if (i >= 0 && j >= 0 && (i < boss.x || j < boss.y) && !A.isFloor(i, j)) A.setWall(i, j, A.wallHeight(i, j) ? 0.3 : 0);
  // and his hall's near side is ONE COURSE OF STONE from end to end, nothing behind it but the deep: no wall takes a part of the picture his fight is in (docs/audit/2026-12-23/scale/CUT_WALLS.md)
  for (let j = boss.y; j <= boss.y + boss.h + 1; j++) for (let i = boss.x; i <= boss.x + boss.w + 1; i++) {
    const out = mx(i - (boss.x + boss.w), j - (boss.y + boss.h));
    if (out < 0 || A.isFloor(i, j) || (j > boss.y + boss.h && i < boss.x + 5)) continue;
    if (A.wallHeight(i, j)) A.setWall(i, j, out === 0 ? 0.44 : 0, false);
  }
  const day = (p: number, y: number, z: number, w: number, h: number, s: number, cover = 1, seen = 0): void => { panes.push([p, y, z, w, h, s, seen]); K.dayFrom(p, y, z, w, h, s, cover); };
  /** The day laid so that its middle falls on (x, y). */
  const dayOn = (x: number, y: number, w: number, h: number, s: number, cover = 0.72, z = 5.6): void => day(x - A.AX * (z + h / 2), y - A.AY * (z + h / 2), z, w, h, s, cover);
  A.faces((face, p, a, b) => {
    const mid = (a + b) / 2, X = face === 'y' ? mid : p, Y = face === 'y' ? p : mid, r = roomAt(X, Y);
    if (r === boss || DOORS.some((d) => face === 'x' && ab(p - d.x) < 1.5 && a >= d.y0 - 0.1 && b <= d.y1 + 0.1)) return;
    const n = mx(1, Math.round((b - a) / 3.4)), wide = (b - a) / n, last = r?.id === LAST && face === 'y';
    for (let i = 0; i <= n; i++) if (n > 1 || b - a > 2) { const u = mn(b - 0.17, mx(a + 0.17, a + i * wide)); K.pilaster(face, p, u, 2.12); K.pilaster(face, p, u, 3.72, 2.28); }
    for (let i = 0; i < n; i++) {
      const c = a + (i + 0.5) * wide, s = Math.round(c * 7 + p * 13);
      if (wide < 2.4 || DOORS.some((d) => face === 'x' && p === d.x + 1 && ab(c - (d.y0 + d.y1) / 2) < 3)) continue;
      const what = last ? (i === 0 ? 'own' : 'niche') : face === 'x' ? (h2(s, 3) < 0.8 ? 'window' : 'niche') : h2(s, 3) < 0.42 ? 'portrait' : 'niche';
      if (what === 'window') { K.window(face, p, c, 0.95, 1.95, 2.72, s, 8, false); A.carve((x, y, zz) => { const k = (p - x) / A.AX, u = y - A.AY * k - c, v = zz - k - 0.95; return k < -0.3 ? 9 : mx(ab(u) - 1.0, -v - 0.02, v - 2.74, x - p - 0.3) * 0.5; }, [p - 6, c - 2, 0.9, p + 0.3, c + 4.4, 9], true); day(p, c, 0.95, 1.95, 2.72, s, 1, 1); }
      else if (what === 'own') niche(face, p, c, 0.7, 1.16, 1.98, 1, r?.id ?? -1, faces, true);
      else {
        // (where one great thing hung, two at a man's size, and over them a second, smaller row)
        const m = mx(1, Math.round(wide / 1.7)), w = wide / m;
        for (let k = 0; k < m; k++) {
          const u = c - wide / 2 + (k + 0.5) * w, g = Math.round(u * 11 + p * 13);
          if (k) K.pilaster(face, p, u - w / 2, 2.12);
          if (what === 'portrait') K.portrait(face, p, u, 0.8, 0.82, 1.08, g); else niche(face, p, u, 0.74, mn(w - 0.42, 1.24), 1.96, 2, r?.id ?? -1, faces, false);
          if (h2(g, 6) < (what === 'portrait' ? 0.7 : 0.35)) niche(face, p, u, 2.5, 0.72, 3.5, 1, r?.id ?? -1, faces, false); else K.portrait(face, p, u, 2.52, 0.7, 0.92, g + 3);
        }
      }
    }
  });
  // THE BENCHES
  for (const r of rows) {
    const id = r.room, tiers = id === 4 ? (r.p > 121 ? 2 : r.p < 121 ? 4 : 3) : h2(r.p, id, 9) < 0.3 ? 3 : 2;
    for (const { f, front, low } of K.bench(r.alongX, r.a0, r.a1, r.p, tiers, id)) faces.push({ f, ran: () => K.ran(f, r.alongX, front, low) });
    if (h2(r.a0, r.p, 5) < struckIn(rooms.find((q) => q.id === id)!)) for (let a = r.a0 + 0.6; a < r.a1; a += 1.3) { const h = h2(Math.round(a * 5), r.p, 71); if (h < 0.3) K.ink(r.alongX ? a : r.p + 1.12, r.alongX ? r.p + 1.12 : a, 0.3 + h, r.alongX ? 1.5 : 0.7); }
  }
  // EVERY TILE THAT IS SHUT shows why
  const taken = new Set<number>(), key = (x: number, y: number): number => Math.floor(y) * L.w + Math.floor(x);
  for (const p of L.props) { taken.add(key(p.x, p.y)); movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: p.kind === 'chest' ? [chest(p.x, p.y, false), chest(p.x, p.y, true)].map((q) => small(q, p.x, p.y, 0.86)) : [urn(p.x, p.y, p.kind === 'barrel', false), urn(p.x, p.y, p.kind === 'barrel', true)].map((q) => small(q, p.x, p.y, 0.8)) }); }
  BELLS.forEach(([x, y], i) => {
    taken.add(key(x, y));
    const X = x + 0.5, Y = y + 0.5;
    for (const o of small([{ stand: true, d: X + Y, m: STONE, f: (a, b, z) => mn(mx(oct(a - X, b - Y, 0.16), z - 1.0), mx(oct(a - X, b - Y, 0.3), z - 0.16), mx(ab((a - X) - (b - Y)) * 0.7071 - 0.36, ab((a - X) + (b - Y)) * 0.7071 - 0.07, ab(z - 1.02) - 0.05)), box: [X - 0.4, Y - 0.4, 0, X + 0.4, Y + 0.4, 1.1] }], X, Y, 0.74)) A.add(o);
    movers.push({ kind: 'bell', i, x: X, y: Y, steps: [0, 1, 2, 3, 4].map((k) => small(handBell(X, Y, k), X, Y, 0.74)) });
  });
  taken.add(key(CLOSING[0], CLOSING[1]));
  movers.push({ kind: 'muffled', i: 0, x: CLOSING[0] + 0.5, y: CLOSING[1] + 0.5, steps: [0, 1, 2, 3, 1].map((k) => closing(CLOSING[0] + 0.5, CLOSING[1] + 0.5, k)) });
  for (const d of DOORS) {
    for (let y = d.y0; y < d.y1; y++) taken.add(key(d.x, y));
    doorFrame(d.x, d.y0, d.y1);
    if (d.on) movers.push({ kind: 'onward', i: 0, x: d.x + 0.6, y: (d.y0 + d.y1) / 2, steps: Array.from({ length: 13 }, (_, k) => leaves(d.x, d.y0, d.y1, k / 12)) });
    else for (const q of leaves(d.x, d.y0, d.y1, 0)) A.add(q);
  }
  (((L as any).hazards ?? []) as Hazard[]).forEach((h, i) => { holes(h); movers.push({ kind: 'trap', i, x: h.x + 0.5, y: h.y + 0.5, steps: [null, ...Array.from({ length: 6 }, (_, k) => nibs(h, k + 1))] }); });
  const why: Record<string, number> = {};
  for (const [x, y, big] of K.BOWLS) K.bowl(x, y, big);
  for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) {
    const c = j * L.w + i;
    if (L0.tiles[c] !== 1 || L.walk[c] || taken.has(c)) continue;
    const r = roomAt(i + 0.5, j + 0.5), h = h2(i, j, 88), X = i + 0.5, Y = j + 0.5;
    // (THE THREE BOWLS stand where his desk stood no more, in the middle of his fight, but on the window's side, between two groups of faces, out of everybody's way: K.BOWLS;
    // the ground they stood on is free: godot/scripts/faces_anew.gd tells the map)
    if (r === boss && (bare || (i >= boss.x + 10 && i <= boss.x + 16 && j === 31))) continue;
    const what = r === boss ? 'post' : r?.id === LAST ? 'post' : h < 0.6 ? 'post' : h < 0.76 ? 'fallen' : h < 0.9 ? 'wrapped' : 'trestle';
    why[what] = (why[what] ?? 0) + 1;
    if (what === 'fallen') { K.fallen(X, Y, i * 3 + j * 7); K.ink(X + 0.5, Y + 0.5, 0.45); }
    else if (what === 'wrapped') K.wrapped(X, Y, i + j);
    else if (what === 'trestle') { K.trestle(X, Y); K.ink(X + 0.4, Y + 0.6, 0.4); }
    else for (const f of K.posts(X, Y, i * 3 + j * 7, r?.id ?? -1)) faces.push({ f });
  }
  // (what stands where nobody walks round it by day: the waypoint's low round step)
  const way = (L as any).waypoint as { x: number; y: number };
  A.add({ m: (_a, _b, z) => (z > 0.17 ? STONE : FLOOR), f: (a, b, z) => mn(mx(oct(a - way.x, b - way.y, 1.02), z - 0.1), mx(oct(a - way.x, b - way.y, 0.88), z - 0.2)), box: [way.x - 1.05, way.y - 1.05, 0, way.x + 1.05, way.y + 1.05, 0.2] });

  // WHO IS STRUCK, AND WHOM THE STROKE IS COMING FOR
  const live = new Map<Face, number>(), runs: { room: number; faces: number[][] }[] = [];
  let pulls = 0;
  const own = faces.find((q) => q.f.own !== undefined);
  for (const r of rooms) {
    const all = faces.filter((q) => q.f.room === r.id && q.f.own === undefined).map((q) => q.f);
    if (r === boss || r.id === LAST || r.id === 11 || all.length < 2) continue;
    const bench_ = rows.filter((q) => q.room === r.id);
    // (one pull of the brush takes two or three who stand together: `line` is of such little groups, the one the stroke ends on last)
    let line: Face[][] = [];
    if (bench_.length) {
      const want = r.id === 4 ? 121 : (() => { const c = bench_[0].alongX ? r.y + r.h / 2 : r.x + r.w / 2; return [...new Set(bench_.map((q) => q.p))].sort((a, b) => ab(a - c) - ab(b - c))[0]; })(), X = bench_[0].alongX;
      const row = all.filter((f) => f.z < 0.6 && ab((X ? f.y : f.x) - want - 0.6) < 0.5).sort((a, b) => (X ? a.x - b.x : a.y - b.y));
      for (let k = 0; k + 1 < row.length; k += 2) line.push([row[k], row[k + 1]]);
      if (line.length > 9) { const k = Math.floor((line.length - 9) / 2); line = line.slice(k, k + 9); }
    } else {
      // (from the one nearest to where the room begins, always on to the next one near)
      const sets: Face[][] = [];
      for (const f of all) { if (f.z > 1.6) continue; const g = sets.find(([q]) => q.stand === f.stand && q.z < 1.6 && (f.stand ? Math.floor(q.x) === Math.floor(f.x) && Math.floor(q.y) === Math.floor(f.y) : hy(q.x - f.x, q.y - f.y) < 0.75)); if (g) g.push(f); else sets.push([f]); }
      for (const g of sets) g.sort((a, b) => a.x + a.y - b.x - b.y);
      const rest = sets.sort(([a], [b]) => a.x + a.y - b.x - b.y);
      line.push(rest.shift()!);
      while (rest.length && line.length < 8) { const [q] = line[line.length - 1], far = ([f]: Face[]): number => hy(f.x - q.x, f.y - q.y) + mx(0, q.x + q.y - f.x - f.y) * 3; rest.sort((a, b) => far(a) - far(b)); if (hy(rest[0][0].x - q.x, rest[0][0].y - q.y) > 11) break; line.push(rest.shift()!); }
    }
    const told: number[][] = [];
    for (const g of line) { const i = pulls++, f = g[g.length - 1]; for (const q of g) live.set(q, i); told.push([f.x, f.y, f.z + 0.77 * f.k, mx(...g.map((q) => q.d)), i]); movers.push({ kind: 'face', i, x: f.x, y: f.y, steps: [null, ...[0.36, 0.7, 1].map((k) => g.map((q) => K.faceOf(q, k, true)))] }); }
    runs.push({ room: r.id, faces: told });
  }
  let clean = 0, done = 0;
  for (const { f, ran } of faces) {
    if (f.own !== undefined) continue;
    const r = rooms.find((q) => q.id === f.room), on = !live.has(f) && h2(f.seed, 3, 17) < (r ? struckIn(r) : 0.5);
    A.add(K.faceOf(f, on ? 1 : 0));
    if (on) { done++; if (ran && h2(f.seed, 8) < 0.7) ran(); } else if (!live.has(f)) clean++;
  }
  // HIS OWN: each hero's head, clean, then with more and more of the stroke
  if (own) HEROES.forEach((_, i) => movers.push({ kind: 'own', i, x: own.f.x, y: own.f.y, steps: [null, ...[0, 0.36, 0.7, 1].map((k) => [K.faceOf({ ...own.f, own: i }, k)])] }));
  // THE STROKE ITSELF, along x and along y, three shapes of each, laid up in the air where nothing is near
  const wx = boss.x + 12, wy = boss.y + 14;
  for (let k = 0; k < 6; k++) movers.push({ kind: 'wet', i: k, x: wx, y: wy, steps: [null, [K.wet(k < 3, k < 3 ? wx - 1.7 : wy - 1.7, k < 3 ? wy : wx, 5.5, 1.7, k % 3 + 1, wx + wy)]] });

  K.round(boss.x + 13, boss.y + 12.5, 11.6);
  K.judges(boss.x, boss.y, boss.x + boss.w, boss.y + boss.h);
  // THE DAY from windows above the picture. In the first rooms and the hall of rows where the eye falls; elsewhere one or two to a room
  const h4 = rooms[4];
  day(h4.x, 128.9, 9.2, 5.2, 7.4, 3, 0.72); day(h4.x, 130.2, 4.2, 4.6, 5.2, 8, 0.72); day(h4.x, 138.6, 6.4, 4.8, 7.4, 14, 0.72);
  dayOn(111, 180.4, 7.4, 8, 5, 0.56); dayOn(115, 175.6, 5, 5.4, 9, 0.56); dayOn(107, 187, 5, 6, 4, 0.56); dayOn(116.5, 185.5, 4.6, 6, 6, 0.56);
  if (own) dayOn(own.f.x + 1.6, 49.9, 3.4, 5, 12, 0.6);
  for (const r of rooms) {
    if (r === boss || r.id === 4 || r.id === 0) continue;
    const n = mx(1, Math.round((r.w * r.h) / 88));
    for (let k = 0; k < n; k++) dayOn(r.x + r.w * (0.32 + 0.5 * ((k * 0.618 + h2(r.id, 2)) % 1)), r.y + r.h * ((k + 0.5) / n), 5 + 1.4 * h2(r.id, k, 4), mn(7.4, r.w * 0.46), r.id * 7 + k * 3, 0.64);
  }
  // (and along the passages between them, one each seven tiles or so)
  const lit: number[][] = [];
  for (let j = 1; j < L.h - 1; j++) for (let i = 1; i < L.w - 1; i++) {
    if (!A.isFloor(i, j) || roomAt(i + 0.5, j + 0.5) || !(A.isFloor(i - 1, j) && A.isFloor(i + 1, j) && !A.isFloor(i - 2, j)) && !(A.isFloor(i, j - 1) && A.isFloor(i, j + 1) && !A.isFloor(i, j - 2))) continue;
    if (lit.some(([a, b]) => hy(a - i, b - j) < 6.5)) continue;
    lit.push([i, j]);
    dayOn(i + 0.5, j + 0.5, 3.8, 5, i + j, 0.56);
  }
  K.dayFrom(boss.x - 5.5, boss.y + 4.4, 7.6, 5.4, 10.5, 27, 0.72); // (upon the judges alone)
  K.inked();
  A.seal();
  const F = SUN.fine, W = Math.round(SUN.w * F), H = Math.round(SUN.h * F), bits: number[] = [];
  // (its picture as runs, dark first, row after row)
  let was = false, n = 0;
  for (let b = 0; b < H; b++) for (let a = 0; a < W; a++) { const on = K.daubed((a + 0.5) / F - SUN.w / 2, (b + 0.5) / F, SUN.w, SUN.h, SUN.seed, SUN.cover); if (on !== was) { bits.push(n); n = 0; was = on; } n++; }
  bits.push(n);
  layFaces.told = JSON.stringify(['faces', faces.length, 'struck', done, 'clean', clean, 'live', live.size, 'runs', runs.map((r) => `${r.room}:${r.faces.length}`).join(' '), 'panes', panes.length, 'shut tiles', why]);
  return { movers, more: {
    runs, panes: panes.map((q) => q.map((v) => Math.round(v * 1000) / 1000)), own: own ? [own.f.x, own.f.y, own.f.z + 0.95 * own.f.k, own.f.d] : null, wet: [wx, wy, 5.5],
    rows: { floor: A.rowOf(FLOOR), marble: A.rowOf(MARBLE), stone: A.rowOf(STONE), ink: A.rowOf(INK) }, last: [boss.x + 13, boss.y + 12.5, 11.6],
    sun: { p: boss.x - 9.5, y: boss.y + 15.6, z: 7.2, w: SUN.w, h: SUN.h, W, H, bits },
    drip: faces.map((q) => [q.f.x, q.f.y, q.f.z + 0.7 * q.f.k].map((v) => Math.round(v * 100) / 100)),
  } };
}
/** What was laid, in numbers, to be told by whoever asks. */
layFaces.told = '';
/** A NICHE in the wall, `w` wide, its shelf at `z0`, its round head at `top`, with `n` busts in it; `own`: one alone, unfinished, his. */
function niche(face: 'x' | 'y', p: number, c: number, z0: number, w: number, top: number, n: number, room: number, out: { f: Face }[], own: boolean): void {
  const T = A.onFace(face, p), hw = w / 2, r = mn(hw, 0.42);
  const inn = (u: number, z: number): number => { const a = ab(u - c) - hw, b = z - top, e = mx(z0 - z, a, b); return a > -r && b > -r ? mx(e, hy(a + r, b + r) - r) : e; };
  A.carve(T((u, q, z) => mx(inn(u, z), -q - 0.42)), A.faceBox(face, p, c - hw, -0.45, z0, c + hw, 0.2, top));
  A.add({ m: (x, y, z) => (ab(inn(face === 'y' ? x : y, z) - 0.025) < (own ? 0.03 : 0.02) ? GILT : STONE), f: T((u, q, z) => mn(mx(ab(inn(u, z) - 0.045) - 0.045, q - 0.06, -q - 0.1, z0 - z), mx(ab(u - c) - hw - 0.12, ab(z - z0 + 0.045) - 0.045, q - 0.16, -q - 0.4))), box: A.faceBox(face, p, c - hw - 0.12, -0.4, z0 - 0.09, c + hw + 0.12, 0.16, top + 0.1) });
  for (let i = 0; i < n; i++) {
    const u = c - hw + ((i + 0.5) * 2 * hw) / n, k = own ? 0.86 : K.BUST, q = own ? -0.04 : -0.13, g = Math.floor(h2(Math.round(u * 5 + z0 * 3), p, 51) * 97), turn = own ? 0.5 : 0.35 + 0.2 * h2(g, 4);
    out.push({ f: { x: face === 'y' ? u : p + q, y: face === 'y' ? p + q : u, z: z0, k, turn: face === 'y' ? turn : Math.PI / 2 - turn, who: g, seed: Math.round(u * 31 + p * 17 + z0 * 7), room, stand: false, d: c + p, own: own ? 0 : undefined } });
  }
}
