// THE HOUSE OF QUIET ANEW (floor 14): the city's infirmary by night, hard rain on its tall windows, a street lamp outside. Made solid (solid/world.ts
// knows how), of the pieces in quiet_house_kit.ts, on today's map tile for tile (tools/floor14_things.json: what stands where). Baked by
// tools/godot_solid.ts, drawn by godot/scripts/solid_place.gd and house_anew.gd.
//   THE LIGHT: each room has its windows in ONE of its two far walls, the longer (`turned`), and its street lamp out there: warm panes on violet night.
//     The rain that crawls in them is godot's: whatever that light falls on lies in its stuff's third row (Skin.litRow).
//   THE GLASS VEIN: from over the beds thin pipes go up and join on the walls' heads, an arm thick, then a man, all one way, to the Theatre (`VEIN`).
//   `more`: panes, veins (the beads' ways, on the screen), the bulb, nests (what small ones may come out of), rain, rows.
import * as A from './solid/world';
import type { Layout } from './solid/world';
import type { Deep } from './solid/deep';
import { about } from './solid/deep';
import { h2 } from './solid/shapes';
import * as K from './quiet_house_kit';
import type { Region, Things, Zone } from './quiet_house_kit';
import { layTheatre } from './physician_theatre';
import * as HIGH from './high_windows';

const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
type Room = { id: number; x: number; y: number; w: number; h: number; kind: string };
export type Told = { things: [string, number, number, number, number, number][] };
export type Mover = { kind: string; i: number; x: number; y: number; steps: (Things | null)[]; well?: undefined; again?: undefined };
/** The rooms' floors, by their number; the halls between them: x, y, w, h. */
const ZONES: Zone[] = ['hall', 'hall', 'ward', 'hall', 'ward', 'hall', 'pharmacy', 'hall', 'ward', 'hall', 'passage', 'theatre', 'hall', 'chapel', 'ward', 'ward', 'ward', 'ward', 'ward', 'ward', 'hall', 'pharmacy'];
/** The beds of the Theatre's row, by where they stand, that make way for his own three. */
const MADE_WAY = [175.5, 177.5, 179.5];
const TILED = [10]; // (the passage to the Theatre)

/** THE VEIN's runs, over the walls' heads: tile by tile corners, [x, y] of a wall's tile; each joins the one it names at its end. The first is the great one. */
const VEIN: { at: [number, number][]; from: number; to: number; into: number }[] = [
  { from: 0.05, to: 0.2, into: -1, at: [[38, 51], [38, 74], [42, 74], [42, 77], [40, 77], [40, 100], [42, 100], [42, 105], [37, 105], [37, 122], [47, 122], [47, 117], [50, 117], [50, 116], [77, 116], [77, 112], [87, 112], [87, 125], [80, 125], [80, 130], [77, 130], [77, 137], [73, 137], [73, 132], [55, 132], [55, 139], [51, 139], [51, 138], [36, 138], [36, 145], [43, 145], [43, 149], [41, 149], [41, 159], [47, 159], [47, 163], [35, 163]] },
  { from: 0.045, to: 0.06, into: 0, at: [[65, 45], [53, 45], [53, 52], [50, 52], [50, 51], [38, 51]] },
  { from: 0.045, to: 0.06, into: 0, at: [[67, 90], [50, 90], [50, 94], [46, 94], [46, 88], [46, 77], [42, 77]] },
  { from: 0.045, to: 0.07, into: 0, at: [[12, 81], [12, 69], [32, 69], [32, 81], [25, 81], [25, 85], [34, 85], [34, 88], [40, 88]] },
  { from: 0.04, to: 0.05, into: 3, at: [[7, 102], [7, 84], [17, 84], [17, 92], [19, 92], [19, 85], [25, 85]] },
  { from: 0.04, to: 0.05, into: 0, at: [[24, 118], [24, 100], [28, 100], [28, 97], [34, 97], [34, 92], [40, 92]] },
  // (its beginning, in the first room: out of the wall by which he stands, and on ahead of him)
  { from: 0.045, to: 0.055, into: 0, at: [[36, 17], [36, 19], [43, 19], [43, 30], [42, 30], [42, 46], [43, 46], [43, 51], [38, 51]] },
  { from: 0.045, to: 0.06, into: 0, at: [[101, 113], [90, 113], [90, 120], [87, 120]] },
];

export function layHouse(L0: Layout, t: Told, beds: { tx: number; ty: number }[]): { movers: Mover[]; more: Record<string, unknown> } {
  // (the street lamps stand low outside: their light comes in flat, far over the floor, by the windows one sees and by nothing else)
  A.setLight(K.FALL[0], K.FALL[1], 6.4, -5.2, 5.8);
  A.colours(K.STUFFS, K.GREEN, (c) => c, { below: { ramp: K.STREET, mix: [0, 0.5, 0.7] } });
  // (what is solid far from any floor is nothing: there the city goes on in the rain)
  const W = L0.w, o = L0.tiles.slice(), none = new Array(o.length).fill(0), at = (i: number, j: number): number => (i < 0 || j < 0 || i >= W || j >= L0.h ? 0 : L0.tiles[j * W + i]);
  for (let j = 0; j < L0.h; j++) for (let i = 0; i < W; i++) {
    if (o[j * W + i] !== 2) continue;
    let by = false;
    for (let b = -1; b <= 1 && !by; b++) for (let a = -1; a <= 1; a++) if (at(i + a, j + b) === 1) by = true;
    if (!by) o[j * W + i] = 0;
  }
  const L = { ...L0, tiles: o, height: L0.height ?? none, stair: L0.stair ?? none, cut: none } as Layout, rooms = L.rooms as Room[];
  // (HIS THEATRE'S NEAR WALLS, the whole of its two near sides, are one course high: nothing of the fight goes behind them, and no wall fills the picture. The
  // wall of the room beyond it stands low for the same)
  const hallR = rooms.find((r) => r.id === 11)!, HX = hallR.x + hallR.w, HY = hallR.y + hallR.h;
  const nearHall = (i: number, j: number): boolean => (j >= HY && j < HY + 3 && i >= hallR.x - 2 && i <= HX + 1) || (i >= HX && i < HX + 3 && j >= hallR.y + 1 && j <= HY);
  A.begin(L, K.SKIN, 1.9, (i, j) => (nearHall(i, j) ? K.COURSE : 1.9), (k, i, j) => (nearHall(i, j) ? K.COURSE : j >= HY && j < HY + 5 && i < HX + 4 && i > hallR.x ? 1.2 : k >= 4 ? K.TOPS : 1.9));
  const table = t.things.find((q) => q[0] === 'the operating table')!, R: Region[] = rooms.map((r) => ({ id: r.id, x: r.x, y: r.y, w: r.w, h: r.h, zone: ZONES[r.id], turned: r.w > r.h }));
  // (the halls between: every stretch of floor that is in no room)
  const seen = new Set<number>(), inRoom = (i: number, j: number): boolean => rooms.some((r) => i >= r.x && j >= r.y && i < r.x + r.w && j < r.y + r.h);
  for (let j = 0; j < L.h; j++) for (let i = 0; i < W; i++) {
    if (!A.isFloor(i, j) || inRoom(i, j) || seen.has(j * W + i)) continue;
    let w = 0, h = 0;
    while (A.isFloor(i + w, j) && !inRoom(i + w, j)) w++;
    while (A.isFloor(i, j + h) && !inRoom(i, j + h)) h++;
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) seen.add((j + b) * W + i + a);
    const door = w === 1, near = R.find((r) => r.id < 22 && ab(j + h / 2 - r.y - r.h / 2) < r.h && (r.x === i + 1));
    // (three tiles wide always: the way it runs says which wall is the long one)
    R.push({ id: R.length, x: i, y: j, w, h, zone: door ? near?.zone ?? 'hall' : j >= 145 && j < 170 ? 'passage' : 'hall', turned: door ? near?.turned ?? false : h === 3 });
  }
  void TILED;
  const drains = [[46.5, 147.5], [44.5, 153.5], [48.5, 156.5], [48.5, 161.5], [81.5, 128.5], [44.5, 103], [22, 139.4], [81, 122.5]].map(([x, y]) => ({ x, y }));
  K.tell(R, { x: table[1], y: table[2] }, drains);
  K.windows.length = 0;
  const movers: Mover[] = [], taken: [string, number, number, number][] = [];
  const free = (f: string, p: number, a: number, b: number): boolean => !taken.some((q) => q[0] === f && q[1] === p && q[3] > a && q[2] < b), take = (f: string, p: number, a: number, b: number): void => { taken.push([f, p, a, b]); };
  const key = (x: number, y: number): number => Math.floor(y) * W + Math.floor(x), heads = (f: 'x' | 'y', p: number, c: number): number => (f === 'y' ? A.wallHeight(Math.floor(c), p - 1) : A.wallHeight(p - 1, Math.floor(c)));

  // THE TWO WAYS, in and on: a door as wide as the hall in the wall along y
  for (const [p, c] of [[36, 13.5], [51, 192.5]]) take('x', p, c - 1.6, c + 1.6);
  K.doors('x', 36, 13.5, 0.9, K.OAK);
  K.wayDark(51, 192.5);
  movers.push({ kind: 'onward', i: 0, x: 51.5, y: 192.5, steps: [0, 0.14, 0.3, 0.46, 0.62, 0.8, 1].map((k) => K.wayLeaves(51, 192.5, k)) });
  // WHAT STANDS, by today's names
  const lying = new Set(beds.map((b) => key(b.tx, b.ty))), shut = new Set<number>(), nests: [number, number, string][] = [];
  let stirs = 0;
  const taps: [string, number, number][] = []; // (the thin pipes over the beds: the windows keep clear of them)
  for (const [what, x, y, solid, v] of t.things) {
    // (the great room's far walls are physician_theatre.ts's)
    if (x > 36 && x < 57 && y > 164 && y < 184 && (what === 'a cabinet of last words' || what === "the theatre's gallery" || what === "the Physician's ledger")) { if (what === "the Physician's ledger") { K.vialStand(x, y); shut.add(key(x, y)); } continue; }
    const s = Math.round(x * 13 + y * 7);
    if (solid) shut.add(key(x, y));
    if (what === 'an iron ward bed') {
      const alongX = v < 2, bx = alongX ? Math.floor(x) + 0.95 : x, by = alongX ? y : Math.floor(y) + 0.95, hall = x > 36 && x < 57 && y > 163;
      const who = v & 1 ? 1 : hall || lying.has(key(x, y)) ? 0 : h2(s, 3) < 0.62 ? 2 : h2(s, 4) < 0.5 ? 3 : 0;
      shut.add(key(bx - (alongX ? 0.5 : 0), by - (alongX ? 0 : 0.5))); shut.add(key(bx + (alongX ? 0.5 : 0), by + (alongX ? 0 : 0.5)));
      if (who === 3) {
        // (nobody is in it, and its sheet stirs)
        K.put(K.bed(bx, by, alongX, 0, s).slice(0, 3));
        movers.push({ kind: 'sheet', i: stirs++, x: bx, y: by, steps: [0, 1, 2, 1.3].map((n) => K.bed(bx, by, alongX, 3, s, n, true)) });
        nests.push([bx, by, 'bed']);
      } else if (hall && MADE_WAY.includes(y)) {
        // (three of the row go when his new fight begins: his own three, on wheels, stand in their places: act2/ph_hall.gd)
        movers.push({ kind: 'wardbed', i: MADE_WAY.indexOf(y), x: bx, y: by, steps: [K.bed(bx, by, alongX, who, s), null] });
      } else K.put(K.bed(bx, by, alongX, who, s));
      if (who === 0 && !hall && h2(s, 8) < 0.5) nests.push([bx, by, 'bed']);
      // (its own thin pipe, up the wall from over the pillow)
      const face = alongX ? 'x' : 'y', p = alongX ? Math.floor(bx) : Math.floor(by), c = (alongX ? by : bx) - 0.26, T = heads(face, p, c), q = (w: number, z: number): number[] => (face === 'x' ? [p + w, c, z] : [c, p + w, z]);
      if (T > 1 && A.kindAt(face === 'x' ? p - 1 : Math.floor(c), face === 'x' ? Math.floor(c) : p - 1) === 2) { taps.push([face, p, c]); K.pipe(q(0.3, 1.12), q(0.07, 1.36), 0.026); K.pipe(q(0.07, 1.36), q(0.07, T + 0.1), 0.026); K.pipe(q(0.07, T + 0.1), q(-0.3, T + 0.1), 0.026); }
    } else if (what === 'a ward screen') { K.screen(x, y, s); shut.add(key(x - 1, y)); shut.add(key(x - 0.5, y)); } else if (what === 'a coal stove') K.stove(x, y);
    else if (what === 'a washstand') K.washstand(x, y);
    else if (what === 'a bath chair') K.bathChair(x, y, s);
    else if (what === 'a stretcher, left') K.stretcher(x, y, s);
    else if (what === "the apothecary's shelves" || what === 'a cabinet of last words') { K.shelves(v ? Math.floor(x) + 0.3 : x, v ? y : Math.floor(y) + 0.3, !v, s, what[0] === 'a'); nests.push([x, y, 'cupboard']); } else if (what === "the apothecary's counter") { K.counter(x, y, !v); for (const e of [-0.5, 0.5]) shut.add(key(x + (v ? 0 : e), y + (v ? e : 0))); } else if (what === 'a rack of tonic vials') K.vials(x, y, s);
    else if (what === 'the operating table') { K.table(x, y); shut.add(key(x - 0.5, y)); shut.add(key(x + 0.5, y)); } else if (what === "a tray of the Physician's instruments") K.tray(x, y);
    else if (what === "the theatre's gallery") K.gallery(36, 164);
    else if (what === "the Physician's ledger") K.vialStand(x, y);
    else if (what === 'chapel pews') { K.pew(x, y); } else if (what === 'a stand of candles') K.candles(x, y);
    else if (what === "the ward's doors") { const f = v ? 'x' : 'y', p = v ? x : y, c = v ? y : x; take(f, p, c - 1, c + 1); K.doors(f, p, c); } else if (what === "a patient's call bell") { const f = v ? 'x' : 'y', p = v ? x : y, c = v ? y : x; take(f, p, c - 0.4, c + 0.4); } else if (what === 'an ink spill') K.spills.push({ x, y, r: 0.42, s });
    else if (solid && !['chest', 'barrel', 'urn', 'the chapel bell (the Muffled Bell)'].includes(what)) K.washstand(x, y);
  }
  for (const d of drains) nests.push([d.x, d.y, 'drain']);
  for (const p of L.props) { shut.add(key(p.x, p.y)); const f = p.kind === 'chest' ? K.chest : p.kind === 'barrel' ? K.locker : K.hamper; movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: [f(p.x, p.y, false), f(p.x, p.y, true)] }); }
  ((L as any).hazards as { x: number; y: number }[]).forEach((h, i) => movers.push({ kind: 'trap', i, x: h.x + 0.5, y: h.y + 0.5, steps: [0, 1, 2, 3, 4, 5, 6].map((k) => K.tonic(h.x + 0.5, h.y + 0.5, k, i)) }));
  // (the bells, by the game's own order: act2/bells.gd)
  const BELLS: ['x' | 'y', number, number][] = [['y', 85, 14.5], ['x', 25, 104.5], ['x', 8, 92.5], ['x', 13, 75.5], ['y', 70, 25.5], ['x', 38, 109.5]];
  BELLS.forEach(([f, p, c], i) => movers.push({ kind: `bell${i}`, i: 0, x: f === 'x' ? p + 0.5 : c, y: f === 'x' ? c : p + 0.5, steps: [0, 1, 2, 3, 4].map((k) => K.callBell(f, p, c, k)) }));
  movers.push({ kind: 'muffled', i: 0, x: 26.5, y: 90.5, steps: [0, 1, 2, 3].map((k) => K.chapelBell(26.5, 90.5, k)) });
  for (const w of [L.ways.way, L.ways.onward]) if (w) K.waystone(w.x, w.y);

  // (where it begins: a collar of brass in the whitewash, a thin pipe out of it and up)
  { const c = 17.5, T = heads('x', 37, c), q = (w: number, z: number): number[] => [37 + w, c, z]; taps.push(['x', 37, c]); if (T > 1) { K.pipe(q(-0.05, 1.45), q(0.1, 1.45), 0.05); K.pipe(q(0.1, 1.45), q(0.1, T + 0.1), 0.045); K.pipe(q(0.1, T + 0.1), q(-0.5, T + 0.1), 0.045); } }
  // THE GLASS VEIN on the walls' heads
  const ways: { p: number[][]; into: number; at: number }[] = [];
  const headAt = (x: number, y: number): number => { const h = A.kindAt(x, y) === 2 ? A.wallHeight(x, y) : 0; return h || 1.9; };
  for (const run of VEIN) {
    // (over a gap of a few tiles between two high walls it goes straight on, as high)
    const tiles: [number, number][] = [];
    run.at.forEach(([x1, y1], i) => { const [x0, y0] = run.at[mx(0, i - 1)], n = i ? ab(x1 - x0) + ab(y1 - y0) : 0; for (let q = i ? 1 : 0; q <= n; q++) tiles.push([x0 + Math.sign(x1 - x0) * q, y0 + Math.sign(y1 - y0) * q]); });
    const tops = tiles.map(([x, y]) => headAt(x, y));
    for (let q = 1; q < tops.length; q++) if (tops[q] < 3 && tops[q - 1] > 3) { let e = q; while (e < tops.length && tops[e] < 3) e++; if (e < tops.length && e - q <= 5) for (let w = q; w < e; w++) tops[w] = K.TOPS; }
    const high = new Map(tiles.map(([x, y], q) => [y * W + x, tops[q]]));
    const P: number[][] = [], total = run.at.slice(1).reduce((n, q, i) => n + ab(q[0] - run.at[i][0]) + ab(q[1] - run.at[i][1]), 0);
    let gone = 0;
    run.at.slice(1).forEach(([x1, y1], i) => {
      const [x0, y0] = run.at[i], n = ab(x1 - x0) + ab(y1 - y0), dx = Math.sign(x1 - x0), dy = Math.sign(y1 - y0);
      let from: number[] | null = null, was = -1;
      const put = (to: number[]): void => { if (from) { const r = run.from + (run.to - run.from) * (gone / total) ** 1.3, i0 = Math.floor((from[0] + to[0]) / 2), j0 = Math.floor((from[1] + to[1]) / 2), stands = !A.isTall(i0, j0) && A.kindAt(i0, j0) === 2; if (hy(from[0] - to[0], from[1] - to[1], from[2] - to[2]) > 0.02) { K.pipe(from, to, r, stands ? j0 * A.W + i0 : -1); } } };
      for (let q = 0; q <= n; q++) {
        const x = x0 + dx * q, y = y0 + dy * q, r = run.from + (run.to - run.from) * ((gone) / total) ** 1.3, z = high.get(y * W + x)! + r + 0.05, px = x + 0.5, py = y + 0.5;
        if (was >= 0 && ab(z - was) > 0.1) { for (const f of [0, 1]) { taps.push(['y', y + f, px - dx * 0.5 - 0.1], ['x', x + f, py - dy * 0.5 - 0.1]); taps.push(['y', y - dy + 1, px - dx * 0.5], ['x', x - dx + 1, py - dy * 0.5]); } const e = [px - dx * 0.5, py - dy * 0.5]; put([e[0], e[1], was]); from = [e[0], e[1], was]; put([e[0], e[1], z]); P.push([e[0], e[1], was], [e[0], e[1], z]); from = [e[0], e[1], z]; } else if (q && q % 2 === 0) { put([px, py, z]); from = [px, py, z]; }
        if (!from || q === 0) { from = [px, py, z]; }
        if (q === 0 || q === n) P.push([px, py, z]);
        if (q === n) put([px, py, z]);
        was = z; if (q) gone++;
      }
    });
    ways.push({ p: P, into: run.into, at: total });
  }
  // THE WINDOWS, in the wall the room has its light from: one to each second bed or so, never two alike apart; no light in the house but through one of them
  const panes: number[][] = [];
  const throwsOne = (q: K.Window, air = true): void => { K.throws(q, 0.036, air); panes.push([q.face === 'y' ? 1 : 0, q.p, q.c, q.z, q.w, q.h]); };
  const theatre = layTheatre();
  for (const q of K.windows) if (q.p === 164 && q.face === 'y') { panes.push([1, q.p, q.c, q.z, q.w, q.h]); K.throws(q, 0.036, false); take('y', 164, q.c - q.w / 2 - 0.2, q.c + q.w / 2 + 0.2); }
  for (const r of R) {
    const face = r.turned ? 'y' : 'x', p = r.turned ? r.y : r.x, a = r.turned ? r.x : r.y, b = a + (r.turned ? r.w : r.h), gap = r.zone === 'ward' ? 4 : r.zone === 'theatre' ? 3 : 2.4, w = r.id === 1 ? 1.45 : r.id === 11 ? 1.2 : 1.08;
    let c = a + (b - a < 5 ? (b - a) / 2 : 1.5 + (r.zone === 'ward' ? 0 : h2(r.id, 2) * 0.8));
    const over = taps.filter((q) => q[0] === face && q[1] === p).map((q) => q[2]).sort((u, v) => u - v);
    if (r.zone === 'ward' && over.length) c = over[0] + 0.76;
    for (; c < b - 0.65; c += gap) {
      if (over.some((q) => ab(q - c) < 0.62)) { c -= gap - 0.25; continue; }
      const top = heads(face, p, c), whole = [-0.7, 0, 0.7].every((e) => heads(face, p, c + e) >= top && A.kindAt(face === 'x' ? p - 1 : Math.floor(c + e), face === 'x' ? Math.floor(c + e) : p - 1) === 2);
      if (!whole || top < 2.3 || !free(face, p, c - w / 2 - 0.15, c + w / 2 + 0.15) || r.id === 11) { c -= gap - 0.5; continue; }
      const z = 1.12, q: K.Window = { face, p, c, z, w, h: top - 0.32 - z }, ox = face === 'x' ? p - 1.75 : c, oy = face === 'x' ? c : p - 1.75;
      const out = [-1, 0, 1].every((e) => A.kindAt(Math.floor(ox + e * 0.4), Math.floor(oy)) === 0 && A.kindAt(Math.floor(ox), Math.floor(oy + e * 0.4)) === 0);
      K.window(q, out && h2(Math.round(c * 3), p, 5) < 0.3);
      take(face, p, c - w / 2 - 0.2, c + w / 2 + 0.2);
      throwsOne(q);
    }
  }
  // (over the benches, behind the vein: the upper sashes, by whose light he cuts)
  HIGH.fresh();
  { const four = [39.7, 41.8, 43.9, 46.0]; HIGH.gable({ face: 'y', p: 163.35, u0: 38.2, u1: 47.0, from: K.TOPS, top: () => 5.75, thick: 0.4, coping: [K.FLAG, 0.12], turned: true, look: K.SASH, panes: four.map((c) => ({ c, z: 3.62, w: 1.5, h: 1.8 })) }); }
  // THE GREEN LAMPS, few: today's places, one in two, and none where a window is
  let on = 0;
  for (const [what, x, y, , v] of t.things) {
    if (what !== 'a lamp of green glass') continue;
    const f = v & 1 ? 'x' : 'y', p = v & 1 ? Math.floor(x) : Math.floor(y), c = v & 1 ? y : x;
    if ((f === 'x' && p === 36 && y > 164 && y < 173) || !free(f, p, c - 0.3, c + 0.3) || !(heads(f, p, c) > 1)) continue;
    take(f, p, c - 0.3, c + 0.3);
    K.wallLamp(f, p, c, v < 2 || on++ % 2 === 0);
  }

  // (where a room's own thin pipes come up they lie along its head to the run: the head is one with it. And in the Theatre: from the corner out over the table)
  const corner = ways[0].p[ways[0].p.length - 1], bulb = [table[1], table[2], 4.55];
  const steps = [[corner[0], corner[1], corner[2]], [corner[0] + 1.6, corner[1] + 1.6, corner[2] + 0.75], [bulb[0] - 2.4, bulb[1] - 2.4, 5.35]];
  void steps;
  // EVERY TILE THAT IS SHUT SHOWS WHY
  const bare: number[][] = [];
  for (let j = 0; j < L.h; j++) for (let i = 0; i < W; i++) if (L0.tiles[j * W + i] === 1 && !L.walk[j * W + i] && ![...[0]].some(() => shut.has(j * W + i)) && !(i < 39 && i > 35 && j > 163 && j < 168) && i !== 36 && i !== 51) bare.push([i, j]);
  A.seal();
  const r3 = (v: number): number => Math.round(v * 1000) / 1000, on2 = (p: number[]): number[] => [r3((p[0] - p[1]) * 32), r3((p[0] + p[1]) * 16 - p[2] * A.ZPX), r3(p[0] + p[1])];
  layHouse.told = JSON.stringify({ bare, windows: K.windows.length, panes: panes.length, stirs, nests: nests.length, movers: movers.length });
  return { movers, more: {
    veins: ways.map((w) => ({ p: w.p.map(on2), into: w.into })), bulb: bulb.map(r3), table: [table[1], table[2]],
    turned: R.filter((r) => r.turned).map((r) => [r.x, r.y, r.w, r.h]), rooms: R.map((r) => [r.x, r.y, r.w, r.h, r.turned ? 1 : 0]),
    windows: K.windows.map((q) => [q.face === 'y' ? 1 : 0, q.p, r3(q.c), q.z, q.w, r3(q.h)]), nests: nests.map((q) => [r3(q[0]), r3(q[1]), q[2]]),
    high: HIGH.gables, shut: theatre.shut, rows: { pane: A.rowOf(K.PANE), lamp: A.rowOf(K.LAMP), glass: A.rowOf(K.GLASS), lit: 7 * 27 }, sheets: stirs,
  } };
}
layHouse.told = '';

/** WHAT LIES BEYOND: the lower city in the rain: long wet roofs, a street between them with a lamp at its corner, its light on the wet stones. Few and large, going paler. */
const ROOFS: [number, number, number, number, number, number, number][] = [ // (along x or y, its middle x, y, half its length, half its breadth, eaves, ridge)
  [0, 6, 4.4, 6.6, 2.3, 2.3, 4.6], [0, 18.6, 6.4, 4.0, 2.2, 3.0, 5.4], [1, 4.6, 15.6, 6.2, 2.4, 2.8, 5.2], [1, 14.4, 17.6, 4.4, 2.2, 1.8, 4.0], [1, 21, 17.4, 5.2, 2.0, 3.4, 5.6],
];
const LAMPS: [number, number][] = [[9.6, 10.6], [18.0, 12.4], [10.2, 21.4], [1.6, 9.4], [14.6, 1.2], [9.4, 16.4], [22.4, 10.2]];
export const CITY: Deep = {
  top: 6.4, moon: null, shafts: [],
  near: (x, y, z, far) => {
    let d = 9;
    for (const [on, a, b, l, r, e, h] of ROOFS) {
      const u = ab(on ? about(y, b) : about(x, a)), w = ab(on ? about(x, a) : about(y, b)), s = (h - e) / r;
      d = mn(d, mx(u - l, w - r, z - e), mx(u - l - 0.14, w - r - 0.22, (z - h + w * s) / hy(1, s), e - 0.32 - z));
    }
    for (const [a, b, h] of [[3.2, 4.0, 5.3], [19.6, 6.6, 6.2], [4.4, 18.4, 5.9], [21.2, 14.8, 6.3]]) d = mn(d, mx(ab(about(x, a)) - 0.34, ab(about(y, b)) - 0.28, z - h));
    if (!far) for (const [a, b] of LAMPS) d = mn(d, mx(ab(about(x, a)) - 0.05, ab(about(y, b)) - 0.05, z - 1.9), mx(ab(about(x, a)) - 0.17, ab(about(y, b)) - 0.17, ab(z - 2.0) - 0.2));
    return mn(d, z - 0.02);
  },
  own: (x, y, z, nx, ny, nz, _v, far) => {
    let v = nz > 0.25 ? (nz > 0.9 ? 0.8 : ny > nx ? 4.2 : 2.5) : ny > nx ? 1.5 : 0.2;
    if (nz > 0.25 && nz < 0.9) { const u = ny > nx ? x : y, g = h2(Math.floor(u * 1.1), Math.floor(z * 2), 3); if (g > 0.9) v += 0.9; else if (g < 0.1) v -= 0.6; } // (a slate or two wet)
    let warm = 0;
    if (!far) for (const [a, b] of LAMPS) {
      const p = about(x, a), q = about(y, b), e = hy(p, q);
      if (z > 1.75 && z < 2.25 && e < 0.3) return 8;
      if (e < 3.4) warm = mx(warm, z < 0.1 ? (e < 1.0 ? 8 : e < 2.1 ? 7 : e < 3.0 ? 5.4 : 0) - (e > 1 && h2(Math.floor(x * 2), Math.floor(y * 3), 9) < 0.22 ? 1.6 : 0) : z < 2.8 && nz < 0.3 && nx * p + ny * q < 0 ? (e < 1.9 ? 7 : e < 2.6 ? 6 : 4.8) : 0);
    }
    if (warm > v) return warm;
    // (a window lit here and there under the eaves)
    if (nz < 0.2 && z > 0.9 && z < 1.7) { const u = ab(ny) > ab(nx) ? x : y, n = Math.round(u / 1.3); if (ab(u / 1.3 - n) < 0.15) return h2(n, Math.floor(z), far ? 7 : 5) > (far ? 0.6 : 0.5) ? 7 : v - 0.8; }
    const k = Math.round(mn(1, mx(0, 1 - z / 5)) * 3) / 3;
    v = v * (1 - k * 0.4) + 2.2 * k * 0.4;
    return far ? v * 0.4 + 2.2 : v;
  },
};
