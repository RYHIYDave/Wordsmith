// HOW FORMS PART, WITHOUT AN OUTLINE (the owner, 26 December 2026: “Nothing should have those black cartoony outlines.”). The one pass of the painters that laid a seam of ink:
//   - INSIDE: where one form stands before another and the two are nearly as light, the farther one is deeper there, IN ITS OWN STUFF, never near black; deeper still
//     where it lies far behind (through ribs). Where light and shade already part them, nothing is laid.
//   - ROUND HIM: none. His stuff goes to his border, falling on the side away from the light; a thin form (a bone, a finger) falls a tone more, so that it stays thin.
//   - IN THE DOT BETWEEN two forms close together: the hollow, the deepest of the stuff.
// A picture is numbers: each dot a stuff's first number and its tone (seven a stuff, the dark first). Not a dot more or less is covered than with the ink.
/** `dark`: no seam is darker than this (of 255); `apart`: by how much the one behind is darker than the one before it; `deeper`: more, where it lies far behind; `round`: how many tones
 *  the border falls on the side away from the light. */
export const SEAMS = { dark: 38, apart: 84, deeper: 80, round: 2 };
export interface Parting {
  w: number; h: number;
  /** The dots: 0 nothing. Changed in place. */ d: Uint8Array | Uint16Array;
  /** How many tones a stuff has (7). */ tones?: number;
  /** Which form owns a dot; under 0 none. */ own: ArrayLike<number>;
  /** How near the eye. */ near: ArrayLike<number>;
  /** The number of its stuff's first tone; its tone, 0 to 6. */ first: ArrayLike<number>; tone: ArrayLike<number>;
  colours: readonly (readonly number[])[];
  /** Whether what owns `e` is another form than `q`'s and stands before it (nearness aside). */ apart: (e: number, q: number) => boolean;
  /** Not of the body (air, breath): it has no border and parts from nothing. */ air?: (q: number) => boolean;
  /** It keeps its tone (a light, a void). */ kept?: (q: number) => boolean;
  /** It gives light. */ glows?: (q: number) => boolean;
}
export function partForms(P: Parting): void {
  const { w, h, d, own, near, first, tone } = P, air = P.air ?? (() => false), kept = P.kept ?? (() => false), glows = P.glows ?? (() => false);
  const lum = (i: number): number => { const c = P.colours[i]; return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; }, lows = new Map<number, number>();
  const low = (f: number): number => { let t = lows.get(f); if (t === undefined) { t = 0; while (t < (P.tones ?? 7) - 1 && lum(f + t) < SEAMS.dark) t++; lows.set(f, t); } return t; };
  const nbs = (x: number, y: number): number[] => [x > 0 ? y * w + x - 1 : -1, y > 0 ? (y - 1) * w + x : -1, x < w - 1 ? y * w + x + 1 : -1, y < h - 1 ? (y + 1) * w + x : -1];
  const DX = [-1, 0, 1, 0], DY = [0, -1, 0, 1], is = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < w && y < h && own[y * w + x] >= 0;
  const edges: number[] = [], body = d.slice();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const q = y * w + x, nb = nbs(x, y);
    if (own[q] < 0) {
      const by = nb.map((e) => (e >= 0 && own[e] >= 0 && !air(e) && body[e] ? e : -1));
      let from = -1;
      for (const e of by) if (e >= 0 && (from < 0 || (kept(from) && !kept(e)) || (kept(from) === kept(e) && lum(body[e]) > lum(body[from])))) from = e;
      if (from < 0) continue;
      const f = first[from], t = tone[from], fall = (n: number): number => f + Math.min(t, Math.max(low(f), t - n));
      const far = (i: number): boolean => (is(x + DX[i], y + DY[i]) && by[i] < 0) || is(x + DX[i], y + DY[i]) || is(x + 2 * DX[i], y + 2 * DY[i]);
      const shines = glows(from) || lum(body[from]) > 100;
      if ((!kept(from) || (shines && !glows(from))) && [0, 1, 2, 3].some((i) => by[i] >= 0 && far((i + 2) % 4))) { d[q] = f; continue; }
      // (a fire's border is its own deep pink; what is void goes on as it is)
      if (kept(from)) { d[q] = shines ? fall(2) : body[from]; continue; }
      const i = by.indexOf(from);
      let wide = 0;
      while (wide < 5 && is(x + DX[i] * (wide + 1), y + DY[i] * (wide + 1))) wide++;
      const lit = (by[2] >= 0 || by[3] >= 0) && by[0] < 0 && by[1] < 0;
      // (what is one dot thin, a string or a finger's end, stays one: beside it only its deep)
      d[q] = fall(wide <= 1 ? 4 : (lit ? 0 : SEAMS.round) + (wide <= 4 ? 1 : 0));
      edges.push(q);
      continue;
    }
    if (air(q) || kept(q) || glows(q) || !body[q]) continue;
    const f = first[q], t = tone[q], mine = lum(body[q]);
    let to = t;
    for (const e of nb) {
      if (e < 0 || own[e] < 0 || air(e) || !body[e] || !P.apart(e, q)) continue;
      const front = lum(body[e]);
      // (the farther one the lighter, by much: they part already, a tone is enough)
      if (mine - front >= SEAMS.apart * 0.6) { to = Math.min(to, t - 1); continue; }
      const by = SEAMS.apart + SEAMS.deeper * Math.max(0, Math.min(1, (near[e] - near[q] - 1.5) / 2.5));
      let k = t;
      while (k > 0 && front - lum(f + k) < by) k--;
      to = Math.min(to, k);
    }
    if (to < t) d[q] = f + Math.min(t, Math.max(low(f), to));
  }
  // (no lonely dot along his border: one that is like none beside it goes with the nearest in lightness)
  for (const q of edges) {
    const nb = nbs(q % w, (q / w) | 0).filter((e) => e >= 0 && d[e]);
    if (nb.length < 2 || nb.some((e) => d[e] === d[q])) continue;
    let to = -1;
    for (const e of nb) if (lum(d[e]) >= SEAMS.dark && (to < 0 || Math.abs(lum(d[e]) - lum(d[q])) < Math.abs(lum(d[to]) - lum(d[q])))) to = e;
    if (to >= 0) d[q] = d[to];
  }
}

/** Which dots of a picture were laid where the ink had been (by the picture's own dots), 1 a hollow or a seam, 2 a lit border: what settles on a figure afterwards, dust, does not lie in a hollow. */
export const HOLLOWS = new WeakMap<Uint8ClampedArray, Uint8Array>();
/** THE SAME FOR A PICTURE IN COLOURS, its parts laid each on a sheet of its own (skin.ts `whole`): `o` the picture with the ink in it, `ids` whose dot is whose, `z` how near. A part's own
 *  colours, the dark first, are its tones. Only dots of the ink are changed. */
export function partSheets(o: Uint8ClampedArray, w: number, h: number, ids: Int16Array, z: Float32Array, sheets: readonly { d: ArrayLike<number> }[]): void {
  const N = w * h, T = 8, own = Int32Array.from(ids), first = new Uint16Array(N), tone = new Uint8Array(N), d = new Uint16Array(N), colours: number[][] = [[0, 0, 0]], glow = new Set<number>();
  const lum = (c: readonly number[]): number => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
  const had = new Map<number, Map<number, number>>();
  for (let k = 0; k < N; k++) if (ids[k] >= 0) { const s = sheets[ids[k]].d, c = (s[k * 4] << 16) | (s[k * 4 + 1] << 8) | s[k * 4 + 2]; let m = had.get(ids[k]); if (!m) had.set(ids[k], (m = new Map())); m.set(c, (m.get(c) ?? 0) + 1); }
  const at = new Map<string, number>(), rgb = (c: number): number[] => [(c >> 16) & 255, (c >> 8) & 255, c & 255], apartBy = (a: number[], b: number[]): number => { const la = lum(a) + 8, lb = lum(b) + 8; return Math.hypot(...[0, 1, 2].map((i) => a[i] / la - b[i] / lb)); };
  for (const [id, m] of had) for (const c0 of m.keys()) {
    // (its ramp: those of the part's colours that are of its own hue, and two deeper ones made of it where the part shows none)
    const v = rgb(c0), kin = [...m.keys()].map(rgb).filter((q) => apartBy(q, v) < 0.55 && lum(q) < lum(v)).sort((a, b) => lum(a) - lum(b)).slice(-(T - 3)), deep = (k: number): number[] => [26, 16, 48].map((q, i) => Math.round(v[i] + (q - v[i]) * k));
    const r = [...[deep(0.78), deep(0.5)].filter((q) => !kin.length || lum(q) < lum(kin[0]) - 8), ...kin, v], t = r.length - 1;
    while (r.length < T) r.push(v);
    const f = colours.length;
    colours.push(...r); at.set(`${id}:${c0}`, f * 16 + t);
    if (v[0] > 170 && v[0] > v[1] + 60 && v[0] >= v[2]) glow.add(f);
  }
  for (let k = 0; k < N; k++) if (ids[k] >= 0) { const s = sheets[ids[k]].d, q = at.get(`${ids[k]}:${(s[k * 4] << 16) | (s[k * 4 + 1] << 8) | s[k * 4 + 2]}`) as number; first[k] = q >> 4; tone[k] = q & 15; d[k] = first[k] + tone[k]; }
  const ink = d.slice(), deep = new Uint8Array(N);
  HOLLOWS.set(o, deep);
  partForms({ w, h, d, own, near: z, first, tone, tones: T, colours, kept: (k) => glow.has(first[k]), glows: (k) => glow.has(first[k]), apart: (e, q) => { const dz = z[e] - z[q]; return ids[e] !== ids[q] && (dz > 0.4 || (dz > -0.4 && ids[e] > ids[q])); } });
  for (let k = 0; k < N; k++) {
    if (!o[k * 4 + 3] || !d[k] || o[k * 4] !== 14 || o[k * 4 + 1] !== 12 || o[k * 4 + 2] !== 36) continue;
    // (its own colour may be the ink's: a face in the dark of a cowl)
    if (ids[k] >= 0 && ink[k] === d[k]) { const s = sheets[ids[k]].d; for (let i = 0; i < 3; i++) o[k * 4 + i] = s[k * 4 + i]; deep[k] = lum(colours[d[k]]) < 125 ? 1 : 2; continue; }
    for (let i = 0; i < 3; i++) o[k * 4 + i] = colours[d[k]][i];
    deep[k] = lum(colours[d[k]]) < 125 ? 1 : 2;
  }
}
