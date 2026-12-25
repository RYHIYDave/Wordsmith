// THE STOKER, AS LARGE AS THE PICTURE (his approved picture: src/art/stoker_anew.ts, docs/audit/2026-12-23/stoker-anew/look.png): a prison's fire-stoker grown
// into his furnace. A cap of iron low over two pink slits; a grille for a mouth, his fire behind it; under his chin the arch of his firebox, barred; shoulders
// like boilers; cast iron that has been red hot too often: black scale, and where it flaked straw, violet, blue, rust. Here he leans down over somebody.
//   Sizes: `u` is one dot of the approved picture. His eyes' middle is at 0, he looks along +z.
#pragma once
#include "kit.h"
inline void stokerInks(Scene &S) {
  auto fl = [&](const char *n, F f, F j, F st, F g) { Stuff &q = S.M[S.m(n)]; q.facet = f; q.jit = j; q.step = st; q.gloss = g; q.tint = .42f; };
  S.stuff("scale", ramp({"#07061a", "#0d0b1f", "#14112a", "#1d1936", "#2a2542", "#3c364e", "#585260", "#847a80", "#b8aeac"})); fl("scale", .105f, .55f, 1.15f, .5f);
  S.stuff("cast", ramp({"#0a0920", "#120f2a", "#1c1836", "#2a2644", "#3e384e", "#585060", "#7e7476", "#a89c98", "#d8ccc2"})); fl("cast", .105f, .5f, 1.15f, .7f);
  S.stuff("straw", ramp({"#1e0c1e", "#381824", "#582e26", "#7e4c2a", "#a4703a", "#bc8848", "#d8a862", "#f0c884", "#fff0c4"})); fl("straw", .09f, .4f, 1.1f, .5f);
  S.stuff("viol", ramp({"#120a24", "#1f1136", "#33194a", "#4c2a60", "#6a4278", "#825a8c", "#a07ea8", "#ccaac8", "#f0dcec"})); fl("viol", .09f, .4f, 1.1f, .5f);
  S.stuff("blue", ramp({"#0b0c26", "#121738", "#1b254c", "#293764", "#3e5078", "#56688e", "#7a90ac", "#aebccc", "#e4eef4"})); fl("blue", .09f, .45f, 1.1f, .6f);
  S.stuff("rust", ramp({"#1c0a1a", "#36141e", "#5a2620", "#823e22", "#ac602e", "#c47c3c", "#de9c58", "#f6c68c", "#ffecc8"})); fl("rust", .08f, .4f, 1.1f, 0);
  S.stuff("leather", ramp({"#120818", "#200e1e", "#341a22", "#4c2826", "#683c2c", "#7c4e34", "#946444", "#b08058", "#dcb084"})); fl("leather", .10f, .4f, 1.2f, 0);
  S.stuff("hot", ramp({"#4a0c1c", "#7a141a", "#aa2418", "#d84416", "#fb7a1c", "#ffa22c", "#ffc84c", "#ffe88c", "#fffbe4"}));
  S.stuff("eye", ramp({"#5a0c3a", "#8e1450", "#c01e66", "#e8367c", "#ff5a90", "#ff86a8", "#ffaab8", "#ffd4d8", "#fff8f4"}));
}
struct StInk { int scale, cast, straw, viol, blue, rust, leather, hot, eye; StInk(Scene &S) : scale(S.m("scale")), cast(S.m("cast")), straw(S.m("straw")), viol(S.m("viol")), blue(S.m("blue")), rust(S.m("rust")), leather(S.m("leather")), hot(S.m("hot")), eye(S.m("eye")) {} };
/** His iron at a place: what is left of its scale, what shows where that flaked; `heat`: how near his fire. */
inline void stIron(const StInk &I, V p, Surf &s, F heat = 0, int seed = 0) {
  F a = fb3(p * 1.9f, 3, 41 + seed), b = n3(p * 4.1f, 51 + seed), c = n3(p * 2.6f + V{3, 7, 1}, 61 + seed), l = ab(n3(p * 5.2f, 71 + seed) - .5f), g = n3(p * 9.f, 81 + seed);
  s.m = a > .56f ? I.cast : I.scale; if (a > .60f && b > .62f) s.v += 1.0f; if (a < .40f) s.v -= .6f;
  if (c > .66f && b > .40f) s.m = I.blue; else if (heat > 0 && c < .30f + .22f * heat && b > .45f) s.m = I.viol; else if (heat > .5f && b < .28f) s.m = I.straw;
  F st = n3({p.x * 9.f, p.y * 2.2f, p.z * 9.f}, 91 + seed), gt = n3(p * 1.7f, 93 + seed); (void)l;
  if (st > .80f && gt > .52f) { s.m = I.rust; s.v += .3f; } else if (g > .85f) s.v -= 1.5f;
}
/** Rivets round a ring in the plane x, z at height y (r: its radius; n of them); as a shape to be joined to it. */
inline F rivets(V p, F y, F rx, F rz, int n, F r) { F a = std::atan2(p.x / rx, p.z / rz), k = std::round(a / TAU * n) / n * TAU; return len(p - V{std::sin(k) * rx, y, std::cos(k) * rz}) - r; }

/** `u`: how large. `T`: where his eyes' middle is; how he is turned. The lean is in the numbers. */
inline void stoker(Scene &S, T t, F u, F fire = 1) {
  Put P(S, t); StInk I(S);
  // --- HIS HEAD: the cap, its rim, the brow in its shade, the mask ---
  { T h = t * turn(17, 0, -3); Put H(S, h);
    H("scale", {0, 14 * u, -4 * u}, {17 * u, 14 * u, 17 * u}, [u](V p) { V q = p / u; F d = ell(q, {0, 9.5f, -4}, {12.6f, 8.6f, 11.5f}); d = mx(d, 8.6f - q.y); F tier = ell(q, {0, 13.2f, -4.4f}, {8.8f, 6.2f, 8.2f}); tier = mx(tier, 14.6f - q.y); d = mn(d, tier); F r = std::hypot(q.x / 12.9f, (q.z + 4) / 11.9f); F rim = mx(ab((r - 1) * 11.5f + .1f) - .95f, ab(q.y - 8.2f + .010f * q.x * q.x) - 1.35f); d = mn(d, rim); return mn(d, rivets(q - V{0, 0, -4}, 8.4f, 13.5f, 12.5f, 22, .55f)) * u; },
      [u, I](V p, Surf &s) { V q = p / u; stIron(I, p + V{1, 2, 3}, s, 0, 1); if (ab(q.y - 9.9f) < .35f || ab(q.y - 14.4f) < .3f) s.v -= 1.8f; if (q.y < 9.4f && q.y > 6.6f) s.v += .8f; F a = std::atan2(q.x, q.z + 4); if (q.y > 10 && fr(a * 1.6f + .5f) < .03f) s.v -= 1.6f; });
    // (the mask: narrow, a little keeled; the eyes' slits and the mouth's cut through it)
    auto eye = [](V q) { F x = ab(q.x) - 5.3f, y = q.y - .2f - .42f * x; return mx(ab(x) - 3.0f, ab(y) - 1.25f - .10f * x); };
    auto slot = [](V q, F &k) { F x = q.x, c = std::round(x / 3.45f); c = cl(c, -2, 2); k = c; F w = 1.05f; return mx(ab(x - c * 3.45f) - w, ab(q.y + 9.0f + .10f * c * c) - 3.5f + .22f * ab(c)); };
    H("scale", {0, -3 * u, 3 * u}, {14 * u, 14 * u, 13 * u}, [=](V p) { V q = p / u; F w = 10.8f - .16f * mx(0, -q.y - 5) - .02f * q.y * q.y * .4f; F zf = 6.4f - .045f * q.x * q.x; F d = smax(smax(ab(q.x) - w, q.z - zf, 1.2f), mx(-14.8f - q.y, q.y - 9.f, -6 - q.z), .8f); d = mx(d, -mx(eye(q), 2.6f - q.z)); F k; d = mx(d, -mx(slot(q, k), 2.4f - q.z)); return d * u * .9f; },
      [=](V p, Surf &s) { V q = p / u; stIron(I, p, s, .3f, 2); s.m = I.scale; F e = eye(q), k; F m = slot(q, k); s.v = s.v * .4f - 2.3f; s.take = .55f; if (m < .5f && m > 0 && q.z > 2.5f) { s.m = I.rust; s.v += 1.6f; } if (q.z < 5.4f && m < .12f) { s.m = I.hot; s.glow = cl(6.4f - ab(k) * .9f + 1.6f * (n2(q.x * .8f, q.y * .5f, 5) - .5f) - mx(0, q.y + 8) * .5f - (q.z > 4.4f ? 1.2f : 0), 2.2f, 7.4f); } else if (q.z < 5.0f && e < .1f) { s.m = I.eye; s.gk = 5; s.glow = 2.6f; } });
    // (the bar across under the eyes, bolted; the brow's overhang; the jaw's plate; cheeks)
    H("cast", {0, -3.6f * u, 5.5f * u}, {13 * u, 3 * u, 6 * u}, [u](V p) { V q = p / u; F zf = 6.9f - .045f * q.x * q.x; F d = mx(mx(ab(q.x) - 11.2f, ab(q.y + 3.45f - .012f * q.x * q.x) - 1.15f), ab(q.z - zf + .6f) - .9f); d = mx(d, (ab(q.y + 3.45f) + ab(q.z - zf + .6f) - 1.55f) * .7f); for (F x : {-9.6f, 9.6f, 0.f}) d = mn(d, len(q - V{x, -3.45f + .012f * x * x, 7.2f - .045f * x * x}) - .72f); return d * u * .85f; }, [u, I](V p, Surf &s) { stIron(I, p, s, 0, 3); s.v += .9f; });
    H("scale", {0, 4.6f * u, 5 * u}, {13 * u, 4 * u, 7 * u}, [u](V p) { V q = p / u; F zf = 8.2f - .05f * q.x * q.x; F y = q.y - 4.4f + .27f * mx(0, 6 - ab(q.x)) - .05f * ab(q.x); return mx(mx(ab(q.x) - 11.6f, ab(y) - 1.35f), ab(q.z - zf + 1.8f) - 2.2f) * u * .85f; }, [u, I](V p, Surf &s) { stIron(I, p, s, 0, 4); s.v += .3f; });
    H("scale", {0, -15 * u, 3 * u}, {13 * u, 4 * u, 8 * u}, [u](V p) { V q = p / u; F zf = 7.6f - .06f * q.x * q.x; F d = mx(mx(ab(q.x) - 9.6f, ab(q.y + 14.6f - .03f * q.x * q.x) - 1.7f), ab(q.z - zf + 2.5f) - 3.0f); for (F x : {-7.f, -2.4f, 2.4f, 7.f}) d = mn(d, len(q - V{x, -14.4f + .03f * x * x, 8.0f - .06f * x * x}) - .6f); return d * u * .85f; }, [u, I](V p, Surf &s) { stIron(I, p, s, .7f, 5); s.v += .3f; });
    // (what burns behind them)
    H("eye", {0, 1 * u, 2 * u}, {12 * u, 4 * u, 3 * u}, [u](V p) { V q = p / u; return (mx(ab(q.z - 2.6f) - .4f, mx(ab(ab(q.x) - 5.3f) - 3.4f, ab(q.y - .4f) - 3.2f))) * u; }, [=](V p, Surf &s) { V q = p / u; F x = ab(q.x) - 5.3f, y = q.y - .2f - .42f * x; F d = std::hypot((x - .1f) / 2.6f, y / .95f); s.gk = 5; s.m = I.eye; s.glow = d < .50f ? 8 : d < .85f ? 6 : 4.4f; });
    H("hot", {0, -9 * u, 1 * u}, {11 * u, 6 * u, 3 * u}, [u](V p) { V q = p / u; return (mx(ab(q.z - 1.6f) - .4f, mx(ab(q.x) - 8.6f, ab(q.y + 9) - 4.6f))) * u; }, [=](V p, Surf &s) { V q = p / u; F n = n2(q.x * .55f, q.y * .4f + 3, 91), e = std::hypot(q.x / 9.5f, (q.y + 10.5f) / 5); s.glow = cl(7.4f - e * 2.6f + (n - .5f) * 2.2f, 3.4f, 7.6f); });
  }
  // --- HIS BACK: a dome of plates that run together over him ---
  P("scale", {0, 24 * u, -34 * u}, {42 * u, 40 * u, 32 * u}, [u](V p) { V q = p / u; F d = ell(q, {0, 18, -32}, {35, 32, 25}); F a = std::atan2(q.x, q.z + 30), k = fr(a * 1.45f + .5f); (void)k; return d * u * .95f; }, [u, I](V p, Surf &s) { V q = p / u; stIron(I, p, s, 0, 6); F r = std::hypot(q.x / 35, (q.y - 18) / 32); F a = std::atan2(q.x, q.y - 30); if (fr(a * 1.9f) < .035f) s.v -= 2; (void)r; });
  // --- SHOULDERS: two boilers' ends, a rim and rivets round each, bands under them down to the elbows ---
  for (F sd : {-1.f, 1.f}) {
    T a = at({sd * 41 * u, 10 * u, -21 * u}) * turn(8, sd * 24, sd * -20); Put A(S, t * a);
    A("scale", {0, 0, 0}, {24 * u, 24 * u, 24 * u}, [u](V p) { V q = p / u; F d = ell(q, {0, 0, 0}, {18.5f, 17, 17.5f}); d = mx(d, -10.5f - q.y); F r = std::hypot(q.x / 16.4f, q.z / 15.6f); F rim = mx(ab((r - 1) * 15) - 1.3f, ab(q.y + 9.6f) - 2.0f); d = mn(d, rim); d = mn(d, rivets(q, -9.6f, 17.4f, 16.6f, 20, .85f)); F top = mx(ab(ell(q, {0, 0, 0}, {18.9f, 17.4f, 17.9f})) - .45f, ab(q.x + 1) - 1.5f); return mn(d, top) * u * .9f; },
      [u, I, sd](V p, Surf &s) { V q = p / u; stIron(I, p, s, 0, sd > 0 ? 7 : 8); if (ab(q.y + 9.6f) < 2.1f && std::hypot(q.x / 16.4f, q.z / 15.6f) > .92f) { s.v += .7f; } if (ab(q.y + 7.3f) < .5f) s.v -= 2; if (ab(q.x + 1) < 1.7f) s.v += .5f; if (q.y > -7 && ab(ab(q.x + 1) - 2.1f) < .4f) s.v -= 1.6f; });
    V sh{sd * 43 * u, 2 * u, -21 * u}, el{sd * 54 * u, -21 * u, -12 * u}, ha = sd < 0 ? V{-51.5f * u, -30.6f * u, 25 * u} : V{44 * u, -33 * u, 6 * u};
    P.limb("scale", {sh, el}, {13 * u, 10.5f * u}, 2 * u, [=](V p, Surf &s) { stIron(I, p, s, 0, 9); });
    // (three bands round the lower arm, the last a cuff)
    for (int i = 0; i < 3; i++) { F f = .16f + .27f * i; V c = mix(el, ha, f); T q = basis(c, ha - el, {0, .4f, 1}); Put B(S, t * q); F r0 = (11.6f - 1.3f * i) * u; B("cast", {0, 0, 0}, {15 * u, 8 * u, 15 * u}, [=](V p) { F o = std::hypot(p.x, p.z) - r0 - .10f * p.y; F d = mx(ab(o) - 1.1f * u, ab(p.y) - 4.7f * u); F lip = mx(ab(o - .7f * u) - 1.0f * u, ab(ab(p.y) - 4.2f * u) - .8f * u); d = mn(d, lip); return mn(d, rivets(p, 0, r0 + 1.0f * u, r0 + 1.0f * u, 9, .8f * u)) * .9f; }, [=](V p, Surf &s) { stIron(I, p + V{F(i), 0, sd}, s, i == 2 ? .8f : 0, 10 + i); if (ab(ab(p.y) - 3.3f * u) < .35f * u) s.v -= 1.7f; }); }
    P.limb("scale", {el, ha}, {10.2f * u, 7.0f * u}, 2 * u, [=](V p, Surf &s) { stIron(I, p, s, 0, 13); s.v -= .8f; });
    // THE HAND: he holds on to what is before him, to look over it: a back of plates, four fingers over the edge, the thumb beside
    { V way = nrm({-sd * .24f, -.12f, .95f}), back = nrm({sd * .03f, .96f, .26f}); T q = basis(ha, way, back); Put G(S, t * q); F k = u * .74f;
      G("cast", {0, 6 * k, 1 * k}, {13 * k, 13 * k, 9 * k}, [k](V p) { V o = p / k; F d = rbox(o, {0, 6, 0}, {9.4f, 8.4f, 4.6f}, 2.6f); F pl = mx(rbox(o, {0, 4.5f, 2.4f}, {8.8f, 6.6f, 3.6f}, 1.2f), -99.f); d = mn(d, pl); for (int i = 0; i < 4; i++) d = mn(d, len(o - V{-7.f + 4.7f * i, 11.2f, 5.4f}) - 1.7f); return d * k * .9f; }, [=](V p, Surf &s) { stIron(I, p, s, 0, 14); V o = p / k; if (ab(o.y - 1.8f) < .5f && o.z > 3) s.v -= 1.7f; s.v += .2f; });
      for (int i = 0; i < 4; i++) { F x = (-7.1f + 4.75f * i) * k, L = (i == 0 || i == 3 ? .90f : 1.05f); V a0{x * 1.04f, 13.0f * k, 2.4f * k}, b0 = a0 + V{x * .16f, 7.6f * k * L, 2.0f * k}, c0 = b0 + V{x * .10f, 4.6f * k * L, -5.6f * k * L}, d0 = c0 + V{x * .04f, .2f * k, -6.2f * k * L};
        int j = 0; for (auto [m, n, r] : {std::tuple{a0, b0, 2.35f}, {b0, c0, 2.2f}, {c0, d0, 1.95f}}) { T z = basis(mix(m, n, .5f), n - m, {0, 0, 1}); Put N(S, t * q * z); F l = len(n - m) * .5f + .7f * k, rr = r * k; j++; N("cast", {0, 0, 0}, {4 * k, l + 2 * k, 4 * k}, [=](V p) { F w = rr * (1.06f - .10f * (p.y / l)); F d = rbox(p, {0, 0, 0}, {w, l, w * .92f}, rr * .5f); F cup = mx(ab(p.y + l * .72f) - .8f * k, rbox(p, {0, 0, 0}, {w + .45f * k, l + k, w * .92f + .45f * k}, rr * .5f)); return mn(d, cup) * .9f; }, [=](V p, Surf &s) { stIron(I, p + V{F(i) * 3, F(j), sd}, s, 0, 15 + i); s.v -= .9f; if (ab(p.y + l * .50f) < .32f * k) s.v -= 1.6f; }); } }
      { V a0{-sd * 9.0f * k, 3.0f * k, 0}, b0 = a0 + V{-sd * 5.4f * k, 5.0f * k, 1.0f * k}, c0 = b0 + V{-sd * .6f * k, 6.2f * k, -3.0f * k}; int j = 0; for (auto [m, n, r] : {std::tuple{a0, b0, 2.8f}, {b0, c0, 2.4f}}) { T z = basis(mix(m, n, .5f), n - m, {0, 0, 1}); Put N(S, t * q * z); F l = len(n - m) * .5f + .8f * k, rr = r * k; j++; N("cast", {0, 0, 0}, {4.6f * k, l + 2 * k, 4.6f * k}, [=](V p) { return rbox(p, {0, 0, 0}, {rr, l, rr * .92f}, rr * .5f) * .9f; }, [=](V p, Surf &s) { stIron(I, p + V{9, F(j), sd}, s, 0, 19); }); } } }
  }
  // --- HIS FIREBOX: the arch of it, its bars, the coals ---
  { T b = at({0, -30 * u, -9 * u}) * turn(-6, 0, 0); Put B(S, t * b);
    auto arch = [](F x, F y) { F d = y > 0 ? std::hypot(x, y * 1.08f) - 17.6f : ab(x) - 17.6f; return mx(d, -21 - y); };
    B("scale", {0, 0, -9 * u}, {40 * u, 34 * u, 22 * u}, [=](V p) { V q = p / u; F d = ell(q, {0, -2, -16}, {37, 31, 21}); d = smax(d, q.z - 1.5f, 3); d = mx(d, -mx(arch(q.x, q.y) - .5f, -18 - q.z)); return d * u * .9f; }, [=](V p, Surf &s) { V q = p / u; F a = arch(q.x, q.y); if (a < 1.4f) { s.m = I.hot; s.v -= 1.2f + mx(0, -q.z) * .12f; return; } stIron(I, p, s, cl(1.4f - a * .06f), 20); });
    // (the arch's frame: two bands, bolts)
    B("cast", {0, 0, 1 * u}, {26 * u, 26 * u, 6 * u}, [=](V p) { V q = p / u; F a = arch(q.x, q.y); F d = thick(ab(a - 3.1f) - 2.7f, q.z - 1.6f, 1.9f, .9f); F in = thick(ab(a - .5f) - .8f, q.z - 2.6f, 2.0f, .3f); d = mn(d, in); F an = std::atan2(q.x, mx(q.y, 0.f)); if (q.y > -2) { F k = std::round(an / .36f) * .36f; d = mn(d, len(q - V{std::sin(k) * 20.8f, std::cos(k) * 19.4f, 3.7f}) - 1.0f); } else { F k = std::round(q.y / 6.5f) * 6.5f; d = mn(d, len(V{ab(q.x), q.y, q.z} - V{20.8f, k, 3.7f}) - 1.0f); } return d * u * .85f; },
      [=](V p, Surf &s) { V q = p / u; F a = arch(q.x, q.y); stIron(I, p, s, 1, 21); if (a < 1.5f) { s.m = I.rust; s.v += .6f; } else { F n = n3(p * 3.f, 95); if (n > .60f) s.m = I.viol; else if (n < .36f) s.m = I.blue; } if (ab(a - 1.7f) < .30f || ab(a - 5.2f) < .3f) s.v -= 1.8f; });
    // (the bars: thick, two crossbars)
    B("scale", {0, 0, 0}, {20 * u, 24 * u, 4 * u}, [=](V p) { V q = p / u; F c = std::round((q.x - 2.9f) / 5.8f) * 5.8f + 2.9f; F d = std::hypot(q.x - c, q.z + .6f) - 1.25f; for (F y : {-6.5f, 4.5f}) d = mn(d, mx(ab(q.y - y) - 1.1f, ab(q.z + .8f) - 1.0f)); return mx(d, arch(q.x, q.y) - .4f) * u * .9f; }, [=](V p, Surf &s) { stIron(I, p, s, .6f, 22); s.v -= .8f; });
    // (the coals behind, lumps, white-hot low, dark crust above)
    B("hot", {0, -2 * u, -13 * u}, {19 * u, 24 * u, 6 * u}, [=](V p) { V q = p / u; return mx(ab(q.z + 13) - .6f, arch(q.x, q.y) - .6f) * u; }, [=](V p, Surf &s) { V q = p / u; Cell c = cell2(q.x * .21f, q.y * .23f, 97, .9f); F h = h1(c.id, 3), low = cl((-q.y + 8) / 26); s.glow = c.e < .10f ? 5.8f + low * 1.6f : h < .34f ? 1.0f + low : h < .72f ? 2.6f + low * 2.2f : 4.4f + low * 2.6f; if (q.y > 7 + 5 * n2(q.x * .2f, 1, 4)) s.glow = .6f + 1.4f * n2(q.x * .3f, q.y * .3f, 5); });
  }
  // --- THE FLUE over his left shoulder, its mouth red ---
  { T f = at({15 * u, 40 * u, -36 * u}) * turn(8, 0, -9); Put G(S, t * f); G("scale", {0, 18 * u, 0}, {13 * u, 26 * u, 13 * u}, [u](V p) { V q = p / u; F r = std::hypot(q.x, q.z), w = 8.6f + 1.6f * ss(30, 34, q.y); F d = mx(ab(r - w) - 1.2f, ab(q.y - 16) - 20); for (F y : {4.f, 18.f, 30.f}) d = mn(d, mx(ab(r - w - .8f) - 1.1f, ab(q.y - y) - 1.4f)); return d * u * .9f; }, [u, I](V p, Surf &s) { stIron(I, p, s, p.y / u > 26 ? .9f : 0, 23); }); }
  P("leather", {0, -56 * u, -18 * u}, {40 * u, 16 * u, 24 * u}, [u](V p) { V q = p / u; F a = std::atan2(q.x, q.z + 24); F r = 1 + .025f * std::sin(a * 13); F d = std::hypot(q.x / (33 * r), (q.z + 24) / (24 * r)) - 1; return mx(d * 24, ab(q.y + 58) - 12) * u * .8f; });
}
