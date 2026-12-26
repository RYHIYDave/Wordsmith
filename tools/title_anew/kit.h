// THE TITLE'S PAINTER, THE KIT: the inks (the heroes' own, read out of their approved pictures; the town's own, src/art/town_anew.ts), and what figures and
// things are put together from: limbs, cloth, hands, chains, ropes, boards.
#pragma once
#include "eng.h"
#include "life.h"

inline void inks(Scene &S) {
  // the town's and the places'
  S.stuff("stone", ramp({"#120e28", "#221d44", "#312c5e", "#444178", "#5e6096", "#8288b6", "#aeb4d0", "#d8dae2", "#f8f5ec"}), 0, 0, 0.3f);
  S.stuff("wood", ramp({"#160e24", "#261730", "#3a2338", "#52343e", "#704b46", "#926854", "#b68e6c", "#d6b892", "#f0e0c2"}));
  S.stuff("iron", ramp({"#0e0e22", "#161832", "#212544", "#30375a", "#465074", "#687496", "#94a2bc", "#c6d2de", "#f2f8f8"}), 0.55f);
  S.stuff("rope", ramp({"#241e40", "#363058", "#4e4872", "#6a668c", "#8a86a4", "#aca8b8", "#ccc8ca", "#e6e2d8", "#faf6ea"}));
  S.stuff("snow", ramp({"#141534", "#1a1d42", "#222854", "#2e386a", "#405086", "#5e74a8", "#88a2ca", "#bcd2e6", "#eef8fc"}));
  S.stuff("ember", ramp({"#341024", "#5c1c26", "#8e2c26", "#c24626", "#e86c2c", "#fa9a3c", "#ffc660", "#ffe696", "#fffade"}));
  S.stuff("ink", ramp({"#08061a", "#0c0a20", "#0e0c24", "#120f2c", "#17123a", "#1f1a48", "#2a2458", "#383068", "#4a4078"}));
  // the Warrior's
  S.stuff("plate", ramp({"#17123a", "#2f2864", "#4a4390", "#6c66ae", "#8c86c8", "#aca6e2", "#c8c4f0", "#dcd8f8", "#ffffff"}), 0.5f);
  S.stuff("red", ramp({"#260728", "#4c0f36", "#821830", "#ae2430", "#dc302c", "#ea4034", "#f8543e", "#ff7a56", "#ffb088"}));
  S.stuff("scarf", ramp({"#1c0824", "#3a0b30", "#4c0f36", "#66142e", "#821a42", "#9c2240", "#ae2c4c", "#cc4458", "#ee7a74"}));
  S.stuff("mail", ramp({"#0e0c24", "#17123a", "#1f1a48", "#2f2864", "#40387c", "#4a4390", "#6860ac", "#7d76c4", "#aca6e2"}));
  S.stuff("strap", ramp({"#140a1c", "#28141e", "#402224", "#5c3426", "#7a4a34", "#8e5c3c", "#a87048", "#c8966a", "#ecc89c"}));
  S.stuff("belt", ramp({"#2a0c2c", "#4c1c3c", "#6c3450", "#8a4c66", "#a4647a", "#bc8092", "#d4a0ac", "#ecc8cc", "#ffeef0"}));
  // (how flat the pieces are that each is made of, and how far apart its tones stand)
  auto fl = [&](const char *n, F f, F j, F st) { Stuff &q = S.M[S.m(n)]; q.facet = f; q.jit = j; q.step = st; };
  fl("plate", .075f, .25f, 1.35f); fl("red", .07f, .3f, 1.3f); fl("scarf", .06f, .3f, 1.3f); fl("mail", .06f, .3f, 1.2f); fl("strap", .05f, .3f, 1.2f);
  S.stuff("blade", ramp({"#0a3a5c", "#0b5478", "#0f7f9c", "#1cacc0", "#3cdce8", "#5ce8ee", "#8af4f4", "#c8fcfa", "#ffffff"}));
}
/** The kinds of light: 1 fire, 2 the friend's cyan, 3 the light of a place, 4 the moon, 5 the enemy's pink. */
inline void lights(Scene &S) {
  S.K.resize(6);
  S.K[1] = {ramp({"#2a0a1c", "#4c1420", "#7e2620", "#b44a22", "#de7428", "#f89c3c", "#ffc05c", "#ffe08e", "#fff8dc"}), 0.28f, 0.56f};
  S.K[2] = {ramp({"#06183a", "#0a2c56", "#0f4a74", "#147098", "#1c9cb8", "#2cc8d8", "#6ce8ec", "#b4f8f6", "#f4fffe"}), 0.38f, 0.74f};
  S.K[3] = {ramp({"#0c2030", "#14383c", "#235444", "#417444", "#749444", "#b4b44c", "#e6d464", "#fcee9c", "#fffce4"}), 0.38f, 0.74f};
  S.K[4] = {ramp({"#0c1030", "#161c48", "#243064", "#3a4c86", "#5a74aa", "#84a0c8", "#b0c8e0", "#d8e8f0", "#fafefe"}), 0.16f, 0.34f};
  S.K[5] = {ramp({"#2a0628", "#560c40", "#8a1454", "#c0206a", "#ec3a7c", "#ff6490", "#ff9a94", "#ffd09c", "#fff4d0"}), 0.4f, 0.76f};
}

struct Put {
  Scene &S; T t; string name;
  Put(Scene &s, T q = T()) : S(s), t(q) {}
  /** A shape, told where to look for it (c, r: more room than it needs does no harm: its own box is found). */
  Obj &operator()(const string &m, V c, V r, SDF f, Paint p = nullptr, F k = 0.9f) {
    const int N = 22; V lo{1e9f, 1e9f, 1e9f}, hi{-1e9f, -1e9f, -1e9f}, st = r * (2.f / N); F dg = len(st) * 0.5f * 1.25f; bool any = false;
    for (int z = 0; z < N; z++) for (int y = 0; y < N; y++) for (int x = 0; x < N; x++) { V q = c - r + V{st.x * (x + 0.5f), st.y * (y + 0.5f), st.z * (z + 0.5f)}; if (f(q) < dg) { lo = vmin(lo, q - st * 0.5f); hi = vmax(hi, q + st * 0.5f); any = true; } }
    if (!any) { fprintf(stderr, "nothing found: %s at %.2f %.2f %.2f\n", m.c_str(), c.x, c.y, c.z); lo = c - r; hi = c + r; }
    Obj &o = S.add(f, lo - st * 0.15f, hi + st * 0.15f, S.m(m), t, p); o.k = k; return o;
  }
  /** Through points, each so thick; `sq` pressed flat along z. */
  Obj &limb(const string &m, vector<V> q, vector<F> r, F k = 0.03f, Paint p = nullptr) {
    V lo{1e9f, 1e9f, 1e9f}, hi{-1e9f, -1e9f, -1e9f}; for (size_t i = 0; i < q.size(); i++) { V e{r[i], r[i], r[i]}; lo = vmin(lo, q[i] - e); hi = vmax(hi, q[i] + e); }
    V e{k, k, k}; auto f = [q, r, k](V a) { F d = 1e9f; for (size_t i = 0; i + 1 < q.size(); i++) d = i ? smin(d, cap(a, q[i], q[i + 1], r[i], r[i + 1]), k) : cap(a, q[i], q[i + 1], r[i], r[i + 1]); return d; };
    return S.add(f, lo - e * 0.4f, hi + e * 0.4f, S.m(m), t, p);
  }
};
/** Where the joint between two bones is: from a to c, bones l1 and l2, bent toward `pole`. */
inline V bend(V a, V c, F l1, F l2, V pole) { V d = c - a; F L = mn(len(d), (l1 + l2) * 0.999f); V u = nrm(d); F x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = std::sqrt(mx(0, l1 * l1 - x * x)); V w = pole - u * dot(pole, u); return a + u * x + nrm(w) * h; }
/** A smooth way through a few points. */
inline V spline(const vector<V> &q, F t) { int n = q.size() - 1; F u = cl(t) * n; int i = mn((int)u, n - 1); u -= i; V a = q[mx(0, i - 1)], b = q[i], c = q[i + 1], d = q[mn(n, i + 2)]; return (b * 2 + (c - a) * u + (a * 2 - b * 5 + c * 4 - d) * (u * u) + (b * 3 - a - c * 3 + d) * (u * u * u)) * 0.5f; }
/** CLOTH: a strip along a way, so wide at each place (`wide`), its breadth along `across`; `fold(u, t)`: how far it swells out of itself (u -1 to 1 across, t 0 to 1 along). */
struct Strip { vector<V> p, a, n; vector<F> w; F th = 0.006f; function<F(F, F)> fold; };
inline Strip strip(vector<V> way, vector<V> across, function<F(F)> wide, F th = 0.006f, function<F(F, F)> fold = nullptr, int N = 20) {
  Strip s; s.th = th; s.fold = fold; for (int i = 0; i <= N; i++) { F t = i / F(N); V q = spline(way, t), d = nrm(spline(way, mn(1, t + 0.02f)) - spline(way, mx(0, t - 0.02f))), a = spline(across, t); a = nrm(a - d * dot(a, d)); s.p.push_back(q); s.a.push_back(a); s.n.push_back(cross(d, a)); s.w.push_back(wide(t)); } return s;
}
/** (told besides: where on it, u and t) */
inline F stripD(const Strip &s, V p, F *uu = nullptr, F *tt = nullptr) {
  F best = 1e9f; int N = s.p.size() - 1;
  for (int i = 0; i < N; i++) {
    F t; V b = s.p[i + 1] - s.p[i]; F l2 = dot(b, b) + 1e-9f; t = dot(p - s.p[i], b) / l2; F tc = cl(t); V q = p - (s.p[i] + b * tc); V a = nrm(mix(s.a[i], s.a[i + 1], tc)), n = nrm(mix(s.n[i], s.n[i + 1], tc)); F w = mix(s.w[i], s.w[i + 1], tc);
    F u = dot(q, a), v = dot(q, n), e = (t - tc) * std::sqrt(l2); F T0 = (i + tc) / N; if (s.fold) v -= s.fold(cl(u / (w + 1e-6f), -1, 1), T0);
    F du = mx(ab(u) - w, 0), dv = mx(ab(v) - s.th, 0), d = std::sqrt(du * du + dv * dv + e * e); if (du == 0 && dv == 0 && e == 0) d = ab(v) - s.th; if (d < best) { best = d; if (uu) *uu = u / (w + 1e-6f); if (tt) *tt = T0; }
  }
  return best;
}
inline Obj &cloth(Put &P, const string &m, const Strip &s, Paint p = nullptr) { V lo{1e9f, 1e9f, 1e9f}, hi{-1e9f, -1e9f, -1e9f}; for (size_t i = 0; i < s.p.size(); i++) { V e{s.w[i] + 0.05f, s.w[i] + 0.05f, s.w[i] + 0.05f}; e = vabs(s.a[i]) * s.w[i] + V{0.05f, 0.05f, 0.05f}; lo = vmin(lo, s.p[i] - e); hi = vmax(hi, s.p[i] + e); } Obj &o = P.S.add([s](V q) { return stripD(s, q); }, lo, hi, P.S.m(m), P.t, p); o.k = 0.7f; return o; }
/** A HAND: at the wrist, the way the fingers go, the way the back of the hand looks; `curl` how far each finger is shut (0 to 1), `th` the thumb. `side` 1: a left hand. The palm's middle is given back. */
struct Hand { F c[4] = {0.2f, 0.25f, 0.3f, 0.35f}; F thumb = 0.3f; F spread = 0.1f; F thOut = 0.6f; };
inline V hand(Put &P, const string &m, V w, V way, V back, int side, Hand h = {}, F s = 1) {
  T q = basis(w, way, back, s); T old = P.t; P.t = old * q; // (its own ways: y along the fingers, z out of its back, x to the thumb of a right hand seen from its back is -x)
  F sd = side > 0 ? 1.f : -1.f; // (thumb toward +x for a left hand whose back looks at us ... the caller's `side`)
  P(m, {0, 0.05f, 0}, {0.09f, 0.1f, 0.06f}, [](V p) { return smin(rbox(p, {0, 0.05f, 0}, {0.043f, 0.048f, 0.017f}, 0.014f), cap(p, {0, -0.01f, 0}, {0, 0.03f, 0}, 0.027f, 0.034f), 0.02f); });
  for (int i = 0; i < 4; i++) {
    F x = (-0.033f + 0.022f * i) * sd * -1, l1 = (i == 0 ? 0.038f : i == 1 ? 0.043f : i == 2 ? 0.040f : 0.032f), c = h.c[i], a1 = c * 85 * D2R, a2 = a1 + c * 95 * D2R, a3 = a2 + c * 55 * D2R, sp = (i - 1.5f) * h.spread * -sd * 0.6f; V a{x, 0.096f, 0.002f};
    auto go = [&](F an, F l) { return V{sp * l * std::cos(an), std::cos(an) * l, -std::sin(an) * l}; }; V b = a + go(a1, l1), d = b + go(a2, l1 * 0.72f), e = d + go(a3, l1 * 0.6f); F r = i == 3 ? 0.0095f : 0.0112f;
    P.limb(m, {a, b, d, e}, {r * 1.08f, r * 1.04f, r, r * 0.86f}, 0.006f);
  }
  F tc = h.thumb; V a{0.034f * sd, 0.022f, -0.006f}, b = a + V{0.034f * sd * h.thOut, 0.03f, -0.014f - 0.016f * tc}, d = b + V{0.012f * sd * (1 - 1.9f * tc), 0.034f * (1 - 0.35f * tc), -0.012f - 0.02f * tc}, e = d + V{-0.004f * sd * (1 + 2.6f * tc), 0.024f * (1 - 0.5f * tc), -0.008f - 0.008f * tc}; P.limb(m, {a, b, d, e}, {0.018f, 0.0145f, 0.0125f, 0.0105f}, 0.01f);
  P.t = old; return q.out({0, 0.07f, -0.03f});
}
/** A chain from a to b, hanging through by `sag`: links by turns broadside and edge on; r half a link's length. */
inline void chain(Put &P, const string &m, V a, V b, F r, F sag = 0, F th = 0.28f) {
  F L = 0; const int N = 60; vector<V> q; for (int i = 0; i <= N; i++) { F t = i / F(N); q.push_back(mix(a, b, t) - V{0, sag * 4 * t * (1 - t), 0}); if (i) L += len(q[i] - q[i - 1]); }
  int n = mx(1, (int)std::round(L / (r * 1.42f))); F st = L / n; V side0 = nrm(ab(nrm(b - a).z) > 0.9f ? V{1, 0, 0} : V{0, 0, 1});
  F gone = 0; int k = 0; for (int i = 0; i < n; i++) { F want = (i + 0.5f) * st; while (k < N - 1 && gone + len(q[k + 1] - q[k]) < want) { gone += len(q[k + 1] - q[k]); k++; } F t = cl((want - gone) / (len(q[k + 1] - q[k]) + 1e-9f)); V c = mix(q[k], q[k + 1], t), d = nrm(q[k + 1] - q[k]); T l = basis(c, d, i & 1 ? side0 : cross(d, side0)); Put R(P.S, P.t * l);
    F h = r * 0.52f, w = r * 0.50f, e = r * th; P.S.add([h, w, e](V p) { F y = mx(ab(p.y) - h, 0); F x = std::hypot(std::hypot(p.x, y) - w, p.z); F u = std::hypot(p.x, y); (void)x; return mx(mx(ab(u - w) - e, ab(p.z) - e * 0.86f), (ab(u - w) + ab(p.z) - e * 1.35f) * 0.7071f); }, {-w - e, -h - w - e, -e}, {w + e, h + w + e, e}, P.S.m(m), R.t).part = P.S.nextPart - 1; }
}
/** A rope along a way: strands wound round it. */
inline Obj &rope(Put &P, const string &m, vector<V> way, F r, int N = 14, F lay = 9) {
  vector<V> q; vector<F> L{0}; for (int i = 0; i <= N; i++) { q.push_back(spline(way, i / F(N))); if (i) L.push_back(L.back() + len(q[i] - q[i - 1])); } V lo{1e9f, 1e9f, 1e9f}, hi{-1e9f, -1e9f, -1e9f}; for (V p : q) { lo = vmin(lo, p); hi = vmax(hi, p); } V e{r * 1.3f, r * 1.3f, r * 1.3f};
  F fq = lay; return P.S.add([q, r](V p) { F d = 1e9f, t; for (size_t i = 0; i + 1 < q.size(); i++) d = mn(d, along(p, q[i], q[i + 1], t)); return d - r; }, lo - e, hi + e, P.S.m(m), P.t, [q, L, r, fq](V p, Surf &s) { F d = 1e9f, t, l = 0; V ax, c; for (size_t i = 0; i + 1 < q.size(); i++) { F e = along(p, q[i], q[i + 1], t); if (e < d) { d = e; l = mix(L[i], L[i + 1], t); ax = nrm(q[i + 1] - q[i]); c = mix(q[i], q[i + 1], t); } } V u = nrm(cross(ax, {0.3f, 0.2f, 1})), v = cross(ax, u), w = p - c; F an = std::atan2(dot(w, v), dot(w, u)) / TAU; F h = fr(l / (r * fq * 0.33f) + an); s.v += h < 0.3f ? -1.7f : h > 0.72f ? 0.5f : 0; });
}
/** A sawn timber from a to b, half so wide (hx along `side`, hy across it): grain, splits, its ends paler. */
inline Obj &timber(Put &P, const string &m, V a, V b, V side, F hx, F hy, int s = 0, F v0 = 0, F cut = 0.02f) {
  T q = basis((a + b) * 0.5f, b - a, side); F l = len(b - a) * 0.5f; Put R(P.S, P.t * q);
  return R(m, {0, 0, 0}, {hy + 0.06f, l + 0.06f, hx + 0.06f}, [=](V p) { F wn = 0.02f * n2(p.y * 2.1f, s + (p.x > 0 ? 3 : 0) + (p.z > 0 ? 7 : 0), 21); return cbox(p, {0, 0, 0}, {hy - wn, l, hx - wn}, cut + 0.03f * mx(0, n2(p.y * 5, s, 22) - 0.6f)); },
           [=](V p, Surf &u) { F ed = l - ab(p.y); if (ed < 0.012f && ab(p.x) < hy && ab(p.z) < hx) { u.v += 1.6f + (fr(std::hypot(p.x, p.z) * 26) < 0.36f ? -1.1f : 0); return; } bool f = hy - ab(p.x) > hx - ab(p.z); F c = f ? p.x : p.z; F n = n2(p.y * 1.5f, c * 38 + s * 3 + (f ? 0 : 17), 23), k = n2(p.y * 1.7f + s, 3, 24); u.v += v0 + (n > 0.66f ? -1.2f : n < 0.27f ? 0.7f : 0); if (ab(c - (h1(s, 5) - 0.5f) * hx - 0.02f * std::sin(p.y * 3 + s)) < 0.006f && k > 0.52f) u.v -= 2.4f; F kx = p.y - (h1(s, 6) - 0.5f) * l, r = std::hypot(kx * 0.6f, c - (h1(s, 7) - 0.5f) * hx); if (r < 0.03f) u.v += r < 0.013f ? -2.2f : -0.9f; });
}

/** FIRE, seen from in front: a few torn tongues of clearly different sizes out of one root, pale at the heart, red at the rim, a rag or two gone up by itself.
 *  On the plane x, y; y 0 its foot. */
struct Tongue { F x, h, w, lean, bow; };
inline Obj &flame(Put &P, const string &m, F wide, F high, int s = 0, F big = 1) {
  F sg = h1(s, 1) < .5f ? 1.f : -1.f; vector<Tongue> L{{.02f * wide, high, wide * .46f, .16f * high * sg, .20f * wide * sg}, {-.46f * wide * sg, high * .58f, wide * .27f, -.10f * high * sg, .12f * wide}, {.50f * wide * sg, high * .44f, wide * .24f, .13f * high * sg, -.10f * wide}, {.80f * wide * sg, high * .22f, wide * .15f, .08f * high * sg, 0}, {-.82f * wide * sg, high * .27f, wide * .15f, -.07f * high * sg, 0}};
  if (s >= 100) { /* (each of its own: how many, how high, all drawn one way by the same draught) */ L.clear(); int n = 3 + (int)(3 * h1(s, 2)); F ln = (.12f + .30f * h1(s, 3)) * sg; for (int i = 0; i < n; i++) { F u = n > 1 ? i / F(n - 1) - .5f : 0, q = i == (int)(n * h1(s, 4)) ? 1.f : .26f + .46f * h1(i, s + 5); L.push_back({u * 1.7f * wide + .2f * wide * (h1(i, s + 6) - .5f), high * q, wide * (.20f + .26f * q), high * q * (ln + .16f * (h1(i, s + 7) - .5f)), wide * (.16f + .22f * h1(i, s + 8)) * (h1(i, s + 9) < .5f ? 1 : -1)}); } }
  /* (alive: each tongue leaps, leans and bends to its own beat) */ { int i = 0; for (auto &q : L) { const F f = LIFE.fire, a = h1(i, s + 61), b = h1(i, s + 62), c = h1(i, s + 63); q.h *= cl(1 + .17f * osc(f, 3 + i % 3, a) + .10f * osc(f, 7 + i % 2, b) + .06f * osc(f, 11, c), .55f, 1.5f); q.lean += high * (.11f * osc(f, 2 + i % 2, b) + .06f * osc(f, 5 + i % 3, c)); q.bow += wide * (.16f * osc(f, 4 + i % 3, c) + .10f * osc(f, 9, a)); i++; } }
  auto g = [=](F x, F y) { F d = 9; int i = 0; for (auto &q : L) { F t = cl(y / q.h, -.2f, 1.1f), cx = q.x * (1 - .45f * mx(0, t)) + q.lean * t * ab(t) + q.bow * std::sin(t * 4.6f + i * 1.3f) * t, w = q.w * std::pow(mx(0, 1 - t), .80f) * (.80f + 1.05f * mx(0, t) * (1 - t)); F e = t >= 1 ? mx(ab(x - cx), y - q.h) : mx(ab(x - cx) - w, -y - w * .25f); d = i ? smin(d, e, wide * .07f) : e; i++; } return d; };
  auto rag = [=](F x, F y) { F d = 9; for (int j = 0; j < 2; j++) { /* (scraps torn off its top: each climbs, grows thin and is gone, and the next is torn off) */ F up = fr(LIFE.fire * (4 + j) + .30f + .34f * j) - (.30f + .34f * j), cx = (.34f - .5f * j) * wide * sg + .16f * high * sg + .10f * high * up * (j ? -1 : 1), cy = high * (.86f + .26f * j + .62f * up), l = wide * (.20f - .06f * j) * cl(1 - .92f * up, 0, 1.2f) * (up < 0 ? 1 + .9f * up : 1), a = x - cx, b = y - cy; F u = cl(b / l * .5f + .5f); d = mn(d, mx(ab(a - .35f * l * std::sin(u * 3)) - l * .26f * std::sin(u * PI), ab(b) - l)); } return d; };
  Obj &o = P.S.add([=](V p) { return mx(mn(g(p.x, p.y), rag(p.x, p.y)), ab(p.z) - .01f) * .5f; }, {-wide * 1.6f, -wide * .3f, -.012f}, {wide * 1.6f, high * 2.15f, .012f}, P.S.m(m), P.t, [=](V p, Surf &u) { F d = g(p.x, p.y); if (d > 0) { u.glow = 2.6f; return; } F in = cl(-d / (wide * .30f)), t = cl(p.y / high); u.glow = cl((2.9f + 5.6f * std::sqrt(in) - 3.4f * t * (1.15f - .5f * in)) * big, 2.f, 8); }); o.k = .8f; o.shade = false; return o;
}

