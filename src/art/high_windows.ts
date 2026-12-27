// WINDOWS THAT STAND HIGHER THAN A ROOM'S WALL, so that every light on its floor has an opening one sees (the owner, 26 December 2026: “I need all the light beams in all
// levels looked at.  Especially indoor levels.”). On a far wall stands a gable of the wall's own stuff with tall windows in it; the light falls through them
// and through nothing else, each patch the window's own picture, the air lit from the glass down to it. A place gives its own windows (`Look`).
// (king_vault.ts is the same for the tomb, whose vault is broken.)
//   `room`: some other room's floor lies so near behind that the gable would hide it: it is then a thing that stands, marked with its own number (world.ts `tag`,
//   twice the number and two), and godot takes it away while he is behind it (high_windows.gd).
import * as A from './solid/world';
import type { F3 } from './solid/shapes';

const mx = Math.max, mn = Math.min, ab = Math.abs, { S } = A;
/** One window: its middle along the wall, its sill, how wide, how high. */
export type Pane = { c: number; z: number; w: number; h: number };
export type Look = {
  /** What the gable is made of, and how it is worked where its stuff alone does not say it. */
  wall: number; v?: F3;
  /** The frame round a window, how broad; its sill. */
  frame: number; broad: number;
  /** Below 0 inside a window: u across from its middle, b up from its sill. */
  inn: (u: number, b: number, q: Pane) => number;
  /** Whether light comes through there (no bar, no snow, no daub). */
  comes: (u: number, b: number, q: Pane) => boolean;
  /** The glass as it is seen: sets S (a glow), gives its stuff. */
  glass: (u: number, b: number, q: Pane) => number;
};
export type Gable = { face: 'x' | 'y'; p: number; u0: number; u1: number; /** how high the wall under it is */ from: number; /** how high the gable stands */ top: (u: number) => number; panes: Pane[]; look: Look; /** the light's way in this room is the mirrored one (Skin.turned) */ turned?: boolean; /** or its own (Skin.aim) */ way?: [number, number];
  /** how thick; a coping along its head (a stuff, how high) */ thick?: number; coping?: [number, number]; /** no air lit in its light */ clear?: boolean };
/** Every gable of the place, for godot: [face (0 x, 1 y), the wall's line, from, to, its mark (0: it hides nobody)]. */
export let gables: number[][] = [];
export const fresh = (): void => { gables = []; };

/** How many tiles are free behind a wall's tile, as the eye looks. */
const freeBehind = (i: number, j: number): number => { for (let k = 1; k < 15; k++) for (const [a, b] of [[0, 0], [0, 1], [1, 0]]) if (A.isOpen(i - k + a, j - k + b)) return k; return 15; };

export function gable(G: Gable): void {
  const { face, p, from, look } = G, X = face === 'x', th = G.thick ?? 0.5, T = A.onFace(face, p), low = mn(from, ...G.panes.map((q) => q.z)) - 0.25;
  let hides = false;
  for (let u = G.u0 + 0.25; u < G.u1; u += 0.5) if (A.K * G.top(u) > freeBehind(X ? Math.ceil(p) - 1 : Math.floor(u), X ? Math.floor(u) : Math.ceil(p) - 1) + 0.6) hides = true;
  const mark = hides ? gables.length + 1 : 0;
  gables.push([X ? 0 : 1, p, G.u0, G.u1, mark]);
  const box = (u0: number, w0: number, z0: number, u1: number, w1: number, z1: number): number[] => A.faceBox(face, p, u0, w0, z0, u1, w1, z1);
  type Put = Omit<Parameters<typeof A.add>[0], 'stand' | 'tag' | 'd' | 'box'>;
  // (cut into stretches: a dot asks only what is near it, and each piece that stands sorts at its own depth)
  const along = (a: number, b: number, w0: number, z0: number, w1: number, z1: number, o: Put, dd = 0): void => {
    const n = hides ? 1 : 3;
    for (let u = a; u < b - 0.01; u = mn(b, (Math.floor(u / n + 0.001) + 1) * n)) {
      const e = mn(b, (Math.floor(u / n + 0.001) + 1) * n), f: F3 = X ? (x, y, z) => mx(o.f(x, y, z), u - y, y - e) : (x, y, z) => mx(o.f(x, y, z), u - x, x - e);
      A.add({ ...o, f, box: box(u, w0, z0, e, w1, z1), ...(hides ? { stand: true, tag: mark * 2 + 2, d: p + u + dd - 0.4 } : {}) });
    }
  };
  let head = from; for (let u = G.u0; u <= G.u1; u += 0.1) head = mx(head, G.top(u));
  const holes = (u: number, z: number, g = 0): number => { let d = 9; for (const q of G.panes) d = mn(d, ab(u - q.c) > q.w / 2 + 1 ? 1 : look.inn(u - q.c, z - q.z, q) - g); return d; };
  // THE GABLE, over the wall's own head (what of a window lies lower is carved out of the wall)
  along(G.u0, G.u1, -th, from - 0.02, 0, head, { m: look.wall, v: look.v, f: T((u, w, z) => mx(w, -w - th, from - 0.02 - z, z - G.top(u), -holes(u, z))) });
  if (G.coping) { const [m, h] = G.coping; along(G.u0 - 0.08, G.u1 + 0.08, -th - 0.1, from, 0.12, head + h, { m, f: T((u, w, z) => mx(ab(w + th / 2 - 0.01) - th / 2 - 0.09, z - G.top(u) - h, G.top(u) - z) * 0.8) }, 0.01); }
  const [WX, WY] = G.way ?? (G.turned ? [A.AY, A.AX] : [A.AX, A.AY]), Dn = X ? WX : WY, Da = X ? WY : WX, one = Math.hypot(WX, WY, 1);
  for (const q of G.panes) {
    const r = q.w / 2, z1 = q.z + q.h, b = look.broad;
    if (q.z < from) A.carve(T((u, w, z) => mx(look.inn(u - q.c, z - q.z, q), -w - 1.05)), box(q.c - r, -1.05, q.z, q.c + r, 0.2, mn(z1, from + 0.2)));
    along(q.c - r - b - 0.02, q.c + r + b + 0.02, -0.1, q.z - b, 0.1, z1 + b + 0.05, { m: look.frame, clear: true, f: T((u, w, z) => { const e = look.inn(u - q.c, z - q.z, q); return mx(e - b, -e, w - 0.08, -w - 0.08); }) }, 0.02);
    along(q.c - r - b - 0.12, q.c + r + b + 0.12, -0.1, q.z - b - 0.12, 0.2, q.z, { m: look.frame, clear: true, f: T((_u, w, z) => mx(ab(z - q.z + 0.07) - 0.06, w - 0.17, -w - 0.1)) }, 0.03);
    along(q.c - r - 0.02, q.c + r + 0.02, -0.28, q.z, -0.18, z1, { m: X ? (_x, y, z) => look.glass(y - q.c, z - q.z, q) : (x, _y, z) => look.glass(x - q.c, z - q.z, q), clear: true, f: T((u, w, z) => mx(look.inn(u - q.c, z - q.z, q), ab(w + 0.23) - 0.03)) }, -0.02);
    // ITS LIGHT, on the floor and on whatever stands in its way: from (u, z) in the window down along the light
    const at = (x: number, y: number, z = 0): [number, number] => { const k = ((X ? x : y) - p) / Dn; return [(X ? y : x) - Da * k - q.c, z + k - q.z]; };
    const n0 = p + Dn * q.z, n1 = p + Dn * z1, a0 = q.c - r + mn(Da * q.z, Da * z1), a1 = q.c + r + mx(Da * q.z, Da * z1);
    const hull = (x: number, y: number): boolean => { const [u, h] = at(x, y); return h > 0 && look.inn(u, h, q) < 0; };
    A.open({
      ...(X ? { x0: n0, x1: n1, y0: a0, y1: a1 } : { x0: a0, x1: a1, y0: n0, y1: n1 }), whole: true, own: true, hull: G.clear ? () => false : hull,
      f: (x, y) => { const [u, h] = at(x, y); return h > 0 && look.inn(u, h, q) < 0 && look.comes(u, h, q); },
      // (inside the room only, and nothing of it over a floor that lies behind the wall)
      air: (x, y, _z, px, py) => (X ? px : py) > p - 0.02 && (X ? x : y) > p + 0.05,
      to: (x, y) => { const k = ((X ? x : y) - p) / Dn; return k < -0.02 ? -1 : mx(0.02, k * one - 0.12); },
    });
  }
  void S;
}
