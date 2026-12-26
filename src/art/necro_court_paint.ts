// THE PAINTER OF HER DEAD COURT (necro_dead_court.ts). NO BLACK OUTLINE, round nothing and round no part of him: bone goes right to its border and the one dot of the friend's light lies on it.
// It takes the solids of picked_solid.ts (`Figure`: pieces with places of their own that can be drawn on) and paints them as dead_solid.ts paints the game's own small skeletons. FORMS PART BY LIGHT
// AND SHADE ALONE:
//   - one light from the upper left; what stands in another part's shadow is dark, with a crisp edge (cloth throws none on itself: its folds are read by the way they turn);
//   - of two things that cross, the one behind is a tone darker where they cross, and right beside the one in front it takes the deep tone of ITS OWN stuff; never as dark as a hollow;
//   - his head throws a deeper shade on neck, collarbones and first rib: that parts the chin from them;
//   - an edge toward the light is a little lighter; the outside away from the light is in its own shade (so he stands out on a pale floor without a line);
//   - a gap is what is behind it: the dark inside of a cage, or the floor;
//   - a round thing keeps no nub of one to three dots where its turn is caught just above a row.
// NOTHING IS BLACK: the darkest tone of any stuff is about 42 of 255 (the ramps: necro_dead_court.ts), for hollows and the deepest folds of the cape. COUNTED by docs/audit/2026-12-26/tools/outlines.py
// (branch claude/happy-shannon-jfjx0w); that counter sees only what is darker than 34, so count these with its DARK at 48 too.
import { SIDES } from './dead_solid';
import type { Picture } from './dead_solid';
import { add, clamp, cross, dot, len, mul, norm, sub } from './picked_solid';
import type { Figure, Look, V3 } from './picked_solid';

const LIGHT = norm([-0.58, 0.46, 0.68]);
const EYE: V3 = [0, Math.sqrt(3) / 2, 0.5];
const HALF = norm(add(LIGHT, EYE));
const ACROSS = 1.1547, NEAR = 0.57735, SS = 4, LS = 3;

/** `o` from side `v` (dead_solid.ts SIDES), (0, 0) the floor's point under him; a byte a dot: `K.index` of its stuff and tone, `K.rim` the edge of light. */
export function paintSoft(o: Figure, v: number, K: Look, how: { rim?: boolean } = {}): Picture & { flat: Uint8Array } {
  const S = SIDES[v];
  const E = (p: V3): V3 => [p[0] * S.f[0] + p[1] * S.l[0], p[0] * S.f[1] + p[1] * S.l[1], p[2]];
  const pr = (p: V3): V3 => [p[0] * ACROSS, p[1] * NEAR - p[2], dot(p, EYE)];
  const T = o.tris, W = T.map((t) => t.p.map(E) as [V3, V3, V3]), Nn = T.map((t) => t.n.map(E) as [V3, V3, V3]);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const Q = W.map((t) => t.map((p) => { const q = pr(p); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); return q; }) as [V3, V3, V3]);
  const ox = Math.floor(x0) - 3, oy = Math.floor(y0) - 3, w = Math.ceil(x1) + 3 - ox, h = Math.ceil(y1) + 3 - oy;
  /** Every place a flat covers: which flat, where on it, how near. */
  const raster = (P: [V3, V3, V3][], bw: number, bh: number, skip?: (n: number) => boolean): { z: Float32Array; t: Int32Array; b: Float32Array } => {
    const z = new Float32Array(bw * bh).fill(-1e9), tt = new Int32Array(bw * bh).fill(-1), bb = new Float32Array(bw * bh * 2);
    for (let n = 0; n < P.length; n++) {
      if (skip && skip(n)) continue;
      const [a, b, c] = P[n], den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
      if (Math.abs(den) < 1e-9) continue;
      const g = o.pieces[T[n].s], U = T[n].u, wz = W[n];
      const X0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]) - 0.5)), X1 = Math.min(bw - 1, Math.floor(Math.max(a[0], b[0], c[0]) - 0.5));
      const Y0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]) - 0.5)), Y1 = Math.min(bh - 1, Math.floor(Math.max(a[1], b[1], c[1]) - 0.5));
      for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
        const px = x + 0.5 - c[0], py = y + 0.5 - c[1];
        const i = ((b[1] - c[1]) * px + (c[0] - b[0]) * py) / den, j = ((c[1] - a[1]) * px + (a[0] - c[0]) * py) / den, k = 1 - i - j;
        if (i < -1e-6 || j < -1e-6 || k < -1e-6) continue;
        const d = i * a[2] + j * b[2] + k * c[2], q = y * bw + x;
        if (d <= z[q]) continue;
        if (o.floorCut && i * wz[0][2] + j * wz[1][2] + k * wz[2][2] < 0) continue;
        if (g.paint) { const m = g.paint(U[0] * i + U[2] * j + U[4] * k, U[1] * i + U[3] * j + U[5] * k, false); if (m && m.gone) continue; }
        z[q] = d; tt[q] = n; bb[q * 2] = i; bb[q * 2 + 1] = j;
      }
    }
    return { z, t: tt, b: bb };
  };
  const B = raster(Q.map((t) => t.map((p) => [(p[0] - ox) * SS, (p[1] - oy) * SS, p[2]] as V3) as [V3, V3, V3]), w * SS, h * SS);
  // (the light's own view of him: his shadow on himself)
  const lx = norm(cross([0, 0, 1], LIGHT)), ly = cross(LIGHT, lx);
  let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
  const LQ = W.map((t) => t.map((p) => { const q: V3 = [dot(p, lx), dot(p, ly), dot(p, LIGHT)]; u0 = Math.min(u0, q[0]); u1 = Math.max(u1, q[0]); v0 = Math.min(v0, q[1]); v1 = Math.max(v1, q[1]); return q; }) as [V3, V3, V3]);
  const lw = Math.ceil((u1 - u0) * LS) + 5, lh = Math.ceil((v1 - v0) * LS) + 5;
  const L = raster(LQ.map((t) => t.map((p) => [(p[0] - u0) * LS + 2, (p[1] - v0) * LS + 2, p[2]] as V3) as [V3, V3, V3]), lw, lh, (n) => !!o.pieces[T[n].s].noShade || !!o.pieces[T[n].s].air);

  const own = new Int32Array(w * h).fill(-1), mat = new Int16Array(w * h), tone = new Float32Array(w * h), deep = new Float32Array(w * h).fill(-1e9), fixed = new Uint8Array(w * h), warm = new Float32Array(w * h);
  const fires = o.fires.map((e) => ({ ...e, p: E(e.p) }));
  type Seen = { s: number; c: number; z: number; f: number; mk: Map<number, [number, number, number]> };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const seen: Seen[] = [];
    let all = 0;
    for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) {
      const q = (y * SS + j) * w * SS + x * SS + i, n = B.t[q];
      if (n < 0) continue;
      const t = T[n], g = o.pieces[t.s], a = B.b[q * 2], b = B.b[q * 2 + 1], c = 1 - a - b;
      all += g.bold;
      const P = add(add(mul(W[n][0], a), mul(W[n][1], b)), mul(W[n][2], c));
      let N = norm(add(add(mul(Nn[n][0], a), mul(Nn[n][1], b)), mul(Nn[n][2], c)));
      const F = norm(cross(sub(W[n][1], W[n][0]), sub(W[n][2], W[n][0]))), back = dot(F, EYE) * Math.sign(dot(F, N) || 1) < 0;
      if (dot(N, EYE) < 0) N = back ? mul(N, -1) : norm(sub(N, mul(EYE, dot(N, EYE) * 1.02)));
      const inside = back && g.inside !== undefined;
      const touch = g.paint ? g.paint(t.u[0] * a + t.u[2] * b + t.u[4] * c, t.u[1] * a + t.u[3] * b + t.u[5] * c, back) : null;
      const m = inside ? g.inside! : touch?.m ?? g.m, st = K.stuffs[m];
      const X = Math.floor((dot(P, lx) - u0) * LS + 2), Y = Math.floor((dot(P, ly) - v0) * LS + 2);
      // (cloth throws no shade on itself: its folds are read by the way they turn, calm)
      const e2 = X >= 0 && Y >= 0 && X < lw && Y < lh ? Y * lw + X : -1, own2 = e2 >= 0 && L.t[e2] >= 0 && T[L.t[e2]].s === t.s && g.inside !== undefined;
      const dark = e2 >= 0 && !own2 && L.z[e2] > dot(P, LIGHT) + 1.2, l = Math.max(0, dot(N, LIGHT));
      let k = st.base + 0.07 * Math.max(0, N[2]) + (dark ? 0.24 * l : st.gain * l);
      if (st.shine && !dark) k += st.shine * Math.max(0, dot(N, HALF)) ** (st.tight ?? 14);
      k += g.dk + (inside ? g.insideDk ?? 0 : 0) + (touch?.dk ?? 0);
      if (touch?.tone !== undefined) k = (touch.tone + 0.5) / 7;
      let e = seen.find((r) => r.s === t.s);
      if (!e) seen.push((e = { s: t.s, c: 0, z: -1e9, f: 0, mk: new Map() }));
      for (const q2 of fires) { const d2 = sub(q2.p, P), far = len(d2); if (far < q2.r) e.f += g.bold * q2.k * (0.04 + 0.96 * Math.max(0, dot(N, d2) / Math.max(0.1, far))) * (1 - far / q2.r) ** 1.2; }
      e.c += g.bold; e.z = Math.max(e.z, B.z[q]);
      const r = e.mk.get(m);
      if (r) { r[0]++; r[1] += k; if (touch?.tone !== undefined) r[2]++; } else e.mk.set(m, [1, k, touch?.tone !== undefined ? 1 : 0]);
    }
    if (all < SS * SS * 0.47) continue;
    // (what is nearer counts a little more, the dark inside of him a little less)
    const worth = (e: Seen): number => e.c * (K.voids.includes(o.pieces[e.s].m) ? 0.7 : 1) + e.z * 0.05;
    let g = seen[0];
    for (const e of seen) if (worth(e) > worth(g)) g = e;
    const q = y * w + x;
    let bm = 0, bc: [number, number, number] = [0, 0, 0];
    for (const [m, r] of g.mk) if (r[0] > bc[0]) { bm = m; bc = r; }
    own[q] = g.s; mat[q] = bm; tone[q] = bc[1] / bc[0]; deep[q] = g.z; warm[q] = g.f / g.c; fixed[q] = bc[2] * 2 > bc[0] ? 1 : 0;
  }

  // (a round thing has no nub on it: one to three dots alone on a row far longer than they are, the turn of the round caught just above a row, are taken off)
  for (const [ax, ay] of [[0, -1], [0, 1], [-1, 0], [1, 0]] as const) {
    const is = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < w && y < h && own[y * w + x] >= 0, round = (x: number, y: number): boolean => is(x, y) && o.pieces[own[y * w + x]].part === 'skull';
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const sx = ay ? 1 : 0, sy = ax ? 1 : 0;
      if (!round(x, y) || is(x + ax, y + ay) || is(x - sx, y - sy)) continue;
      let n = 1;
      while (is(x + sx * n, y + sy * n)) n++;
      if (n > 3) continue;
      let under = true;
      for (let k = -2; k < n + 2; k++) under = under && round(x + sx * k - ax, y + sy * k - ay);
      if (under) for (let k = 0; k < n; k++) own[(y + sy * k) * w + x + sx * k] = -1;
    }
  }

  const nbs = (x: number, y: number): number[] => [x > 0 ? y * w + x - 1 : -1, y > 0 ? (y - 1) * w + x : -1, x < w - 1 ? y * w + x + 1 : -1, y < h - 1 ? (y + 1) * w + x : -1];
  const head = (q: number): boolean => { const e = o.pieces[own[q]].part; return e === 'skull' || e === 'jaw'; };
  const bodily = (q: number): boolean => own[q] >= 0 && !o.pieces[own[q]].air && !o.pieces[own[q]].glow;
  // (the pits of a skull have a calm edge: a dot of the dark that hangs on them by one side only is bone again; the nose, being small, is left)
  const pit = (q: number): boolean => q >= 0 && own[q] >= 0 && K.voids.includes(mat[q]) && o.pieces[own[q]].part === 'skull', seenPit = new Uint8Array(w * h);
  for (let q0 = 0; q0 < w * h; q0++) {
    if (seenPit[q0] || !pit(q0)) continue;
    const all = [q0]; seenPit[q0] = 1;
    for (let i = 0; i < all.length; i++) for (const e of nbs(all[i] % w, (all[i] / w) | 0)) if (pit(e) && !seenPit[e]) { seenPit[e] = 1; all.push(e); }
    if (all.length < 6) continue;
    for (const q of all.filter((e) => nbs(e % w, (e / w) | 0).filter(pit).length < 2)) {
      const by = nbs(q % w, (q / w) | 0).filter((e) => e >= 0 && own[e] === own[q] && !pit(e));
      if (by.length) { mat[q] = mat[by[0]]; tone[q] = by.reduce((a, e) => a + tone[e], 0) / by.length; fixed[q] = 0; }
    }
  }
  // --- WHERE ONE THING ENDS BEFORE ANOTHER, by shade ---
  const t7 = new Int8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const q = y * w + x;
    if (own[q] < 0) continue;
    let k = tone[q];
    const me = o.pieces[own[q]], st = K.stuffs[mat[q]], nb = nbs(x, y);
    if (me.air || me.glow || K.voids.includes(mat[q])) { t7[q] = Math.floor(clamp(k, 0, 0.999) * 7); fixed[q] = 1; continue; }
    // (something of another piece close before it: a tone darker; right beside it, the deep tone of its own stuff)
    let near = 0, by = 0;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      const X = x + i, Y = y + j, e = Y * w + X;
      if ((!i && !j) || X < 0 || Y < 0 || X >= w || Y >= h || !bodily(e) || own[e] === own[q] || K.voids.includes(mat[e])) continue;
      const step = deep[e] - deep[q], kin = o.pieces[own[e]].group === me.group;
      if (step > (kin ? 1.3 : 1.0)) { near = Math.max(near, kin ? 0.5 : 1); if (Math.abs(i) + Math.abs(j) === 1) by = Math.max(by, kin ? 0.6 : 1); }
    }
    const lit = [nb[0], nb[1]].some((e) => e < 0 || own[e] < 0 || (own[e] !== own[q] && deep[e] < deep[q] - 1.6)), lee = [nb[2], nb[3]].some((e) => e < 0 || own[e] < 0);
    if (!fixed[q]) {
      // (under his head: its shade on the neck, the collarbones, the first rib; that is what parts the chin from them)
      if (!head(q)) for (let j = 3; j >= 1; j--) { const e = q - j * w; if (e >= 0 && own[e] >= 0 && head(e) && deep[e] > deep[q] + 0.8) k = Math.min(k, [0.2, 0.27, 0.41][j - 1]); }
      // (what stands behind is a tone or two darker, never as dark as a hollow)
      if (by > 0) k = Math.max(Math.min(k, 0.16), Math.min(k - 0.2 * by, by === 1 ? 0.4 : 0.52));
      else {
        if (near > 0) k = Math.max(Math.min(k, 0.3), k - 0.13 * near);
        if (lit && k > 0.3) k += st.edge ?? 0.1;
        if (lee) k = Math.min(k - 0.1, 0.45);
      }
    }
    t7[q] = Math.floor(clamp(k, 0, 0.999) * 7);
  }
  // (no lone dots in the shading of one piece)
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const q = y * w + x;
    if (own[q] < 0 || fixed[q]) continue;
    const nb = nbs(x, y).filter((e) => own[e] === own[q] && mat[e] === mat[q]).map((e) => t7[e]);
    if (nb.length < 3) continue;
    const lo = Math.min(...nb), hi = Math.max(...nb);
    if (t7[q] < lo) t7[q] = lo; else if (t7[q] > hi) t7[q] = hi;
  }
  // --- what a light of his own lights takes its colours ---
  if (K.ember !== undefined) for (let q = 0; q < w * h; q++) {
    if (!bodily(q) || (K.unlit ?? []).includes(mat[q]) || warm[q] <= 0.2) continue;
    t7[q] = Math.floor(clamp(Math.max(warm[q], tone[q] * 0.5 + warm[q] * 0.55), 0, 0.999) * 7); mat[q] = K.ember;
  }
  const d = new Uint8Array(w * h);
  for (let q = 0; q < w * h; q++) if (own[q] >= 0) d[q] = K.index(mat[q], t7[q]);
  // --- the small marks, on whole dots ---
  const eyes: [number, number, number][] = [];
  for (const e of o.marks) {
    if (e.n && dot(E(e.n), EYE) < 0.12) continue;
    const p = pr(E(e.p)), X = Math.round(p[0] - ox - e.w / 2), Y = Math.round(p[1] - oy - e.h / 2);
    let shown = false;
    for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) {
      const xx = X + i, yy = Y + j, q = yy * w + xx;
      if (xx < 0 || yy < 0 || xx >= w || yy >= h || own[q] < 0 || deep[q] > p[2] + e.through) continue;
      if (o.pieces[own[q]].part !== o.pieces[e.s].part || (e.on !== undefined && mat[q] !== e.on)) continue;
      d[q] = e.tone < 0 ? K.index(mat[q], clamp(t7[q] + e.tone, 0, 6)) : K.index(e.m, e.tone);
      shown = true;
    }
    if (shown && e.eye) eyes.push([X + ox + e.w / 2, Y + oy + e.h / 2, e.eye]);
  }
  const flat = new Uint8Array(w * h);
  for (let q = 0; q < w * h; q++) flat[q] = d[q] && !(own[q] >= 0 && o.pieces[own[q]].air) ? 1 : 0;
  // --- the edge of light: one dot, straight on him, only round the outside of him (never in the gaps between his bones) ---
  if (how.rim !== false) {
    const out = new Uint8Array(w * h), st = [0];
    out[0] = 1;
    while (st.length) { const q = st.pop()!; for (const e of nbs(q % w, (q / w) | 0)) if (e >= 0 && !out[e] && !d[e]) { out[e] = 1; st.push(e); } }
    for (let q = 0; q < w * h; q++) if (!d[q] && out[q]) { const n = nbs(q % w, (q / w) | 0).filter((e) => e >= 0 && flat[e]).length; if (n > 0 && n < 3) d[q] = K.rim; }
  }
  const hearths = o.hearths.map((e) => { const p = pr(E(e.p)); return [p[0], p[1], e.r, e.a, e.c] as unknown as [number, number, number, number]; });
  return { w, h, x: ox, y: oy, d, eyes, flat, hearths };
}
