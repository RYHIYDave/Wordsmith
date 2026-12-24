// WALLS THAT CLOSE. A map tells which tiles are floor and which wall; a place that opens rooms of its own behind the map's walls (the town's bays, the camp's
// lanes) must see to it that the walls round them are whole again. THE RULE, for every meeting of four tiles round a point (and nothing is patched by hand):
//   1. THE RING: round every floor, on all eight sides of it, stands a wall (where nothing stood: a wall now), so that every outer corner has its corner piece.
//   2. THE POINT: two walls that touch only at a point, void on both other sides, are joined by a piece between them: no top ends in a point.
//   3. THE NOTCH: void no wider than `gap` between two walls on one line, open to the outside only, is filled: the outline goes straight on.
// `leaks` is the check, on tiles; tools/check_corners.ts asks the same of the painted dots.
export type Tiles = { w: number; h: number; tiles: number[] };
const at = (L: Tiles, i: number, j: number): number => (i < 0 || j < 0 || i >= L.w || j >= L.h ? 0 : L.tiles[j * L.w + i]);
/** `keep`: void that must stay open (a gate's way out). Gives back how many pieces each rule put. */
export function closeWalls(L: Tiles, gap = 2, keep: (i: number, j: number) => boolean = () => false): [number, number, number] {
  const n: [number, number, number] = [0, 0, 0], put = (i: number, j: number, rule: 0 | 1 | 2): void => { L.tiles[j * L.w + i] = 2; n[rule]++; };
  for (let j = 1; j < L.h - 1; j++) for (let i = 1; i < L.w - 1; i++) if (!at(L, i, j) && !keep(i, j)) {
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (at(L, i + a, j + b) === 1 && !at(L, i, j)) put(i, j, 0);
  }
  for (let again = true; again;) {
    again = false;
    for (let j = 1; j < L.h - 1; j++) for (let i = 1; i < L.w - 1; i++) {
      if (at(L, i, j) || keep(i, j)) continue;
      const run = (dx: number, dy: number): number => { let k = 1; while (k <= gap + 1 && !at(L, i + dx * k, j + dy * k) && !keep(i + dx * k, j + dy * k)) k++; return at(L, i + dx * k, j + dy * k) === 2 ? k : 99; };
      if (run(1, 0) + run(-1, 0) - 1 <= gap || run(0, 1) + run(0, -1) - 1 <= gap) { put(i, j, 2); again = true; }
    }
    for (let j = 0; j < L.h - 1; j++) for (let i = 0; i < L.w - 1; i++) {
      const a = at(L, i, j), b = at(L, i + 1, j), c = at(L, i, j + 1), d = at(L, i + 1, j + 1);
      // (the piece goes to the side away from the eye: it hides nothing)
      if (a === 2 && d === 2 && !b && !c) { put(keep(i + 1, j) ? i : i + 1, keep(i + 1, j) ? j + 1 : j, 1); again = true; } else if (b === 2 && c === 2 && !a && !d) { put(keep(i, j) ? i + 1 : i, keep(i, j) ? j + 1 : j, 1); again = true; }
    }
  }
  return n;
}
/** Every point where the walls do not close: a floor that looks out into the void beside it or over a corner; two walls that touch at a point only. */
export function leaks(L: Tiles, keep: (i: number, j: number) => boolean = () => false): [number, number, string][] {
  const out: [number, number, string][] = [];
  for (let j = 0; j < L.h - 1; j++) for (let i = 0; i < L.w - 1; i++) {
    const q = [at(L, i, j), at(L, i + 1, j), at(L, i, j + 1), at(L, i + 1, j + 1)];
    if ([0, 1, 2, 3].some((k) => keep(i + (k & 1), j + (k >> 1)))) continue;
    if (q.includes(1) && q.includes(0)) out.push([i, j, 'a floor and the void meet']);
    if ((q[0] === 2 && q[3] === 2 && !q[1] && !q[2]) || (q[1] === 2 && q[2] === 2 && !q[0] && !q[3])) out.push([i, j, 'two walls meet in a point']);
  }
  return out;
}
