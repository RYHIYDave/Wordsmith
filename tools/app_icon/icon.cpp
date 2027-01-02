// THE APP'S ICON, six to choose from: each built solid out of shapes with the title's own painter (tools/title_anew/eng.h, kit.h), lit from the upper left and
// painted dot by dot: 128 x 128 dots, eight of the finished 1024's to a dot. over.py lays what stands behind and what flies over it.
//   icon <which 1..6> <samples> <out>        (x to the right, y up, z toward the eye; the icon goes from -1 to 1 both ways: 64 dots to 1)
//   1 the W of iron, split; 2 the hammer; 3 the anvil; 4 the Warrior's helm; 5 the wordsmith's hood; 6 the wheel
#include "../title_anew/scene.h"
#include "../title_anew/letters.h"
#include "../title_anew/warrior.h"
#include "../title_anew/wheel.h"
const int N = 128; const F U = 64;
/** A torn way through points: how far off it, and how wide it is there (each point has its own width). */
struct Rift { vector<P2> q; vector<F> w; };
inline F riftD(const Rift &r, F x, F y) { F d = 9; for (size_t i = 0; i + 1 < r.q.size(); i++) { P2 a = r.q[i], b = r.q[i + 1]; F u = b.x - a.x, v = b.y - a.y, t = cl(((x - a.x) * u + (y - a.y) * v) / (u * u + v * v + 1e-9f)); d = mn(d, std::hypot(x - a.x - u * t, y - a.y - v * t) - mix(r.w[i], r.w[i + 1], t)); } return d; }
inline F riftsD(const vector<Rift> &r, F x, F y) { F d = 9; for (auto &q : r) d = mn(d, riftD(q, x, y)); return d; }
inline void more(Scene &S) {
  S.stuff("black", ramp({"#06050e", "#0c0a1a", "#14122a", "#1e1c3c", "#2e2c56", "#444676", "#646c9c", "#94a4c8", "#d0e0ee"})); S.M[S.m("black")].step = 1.1f;
  S.stuff("scarlet", ramp({"#1e0620", "#430b28", "#74142e", "#a82030", "#d43030", "#ee4a36", "#fb6c48", "#ff9a6c", "#ffd0a4"}), 0, 0, .2f); S.M[S.m("scarlet")].tint = .22f; S.M[S.m("scarlet")].step = 1.1f;
  S.stuff("gold", ramp({"#2a1024", "#54202e", "#84382a", "#c0742a", "#f0a838", "#ffd060", "#fff0a4", "#fffdea", "#ffffff"}));
  S.stuff("glowin", ramp({"#4a4c22", "#7c7c30", "#b0a43e", "#dcc650", "#f4e070", "#fcf0a0", "#fff8cc", "#fffce8", "#ffffff"})); S.M[S.m("glowin")].tint = 0;
  auto k = [&](const char *n, F f, F j, F st, F ti) { Stuff &q = S.M[S.m(n)]; q.facet = f; q.jit = j; q.step = st; q.tint = ti; };
  k("forged", 0, .3f, 1.1f, .75f); k("stone", 0, .3f, 1.1f, .7f); k("plate", 0, .2f, 1.15f, .7f); k("scarf", 0, .2f, 1.1f, .4f); k("red", 0, .2f, 1.1f, .4f); k("iron", 0, .25f, 1.1f, .7f); k("haft", 0, .2f, 1.1f, .6f);
}
/** From the upper left, cold and clear. */
inline void key(Scene &S, F pow = 3.2f, V from = {-5, 6.5f, 5.5f}, bool sh = true) { S.L.push_back({from, pow, 1, 4, sh, true}); }
/** The same, but grazing: what is black stays black, its edges shine. */
inline void graze(Scene &S, F pow = 4.f, bool sh = true) { key(S, pow, {-6, 7, 2.4f}, sh); }
inline void spot(Scene &S, V p, F pow, F r, int kind, bool sh = false, F wrap = .15f) { Lamp l{p, pow, r, kind, sh, false, wrap}; S.L.push_back(l); }

// ---------- 1: THE W ----------
inline void theW(Scene &S) {
  static const vector<Bar> B = {{{-.800f, .84f}, {-.420f, -.80f}, .190f, .150f, .16f, 0}, {{-.420f, -.80f}, {.000f, .40f}, .145f, .120f, 0, .34f}, {{.420f, -.80f}, {.000f, .40f}, .145f, .120f, 0, -.34f}, {{.800f, .84f}, {.420f, -.80f}, .190f, .150f, -.16f, 0}};
  static const vector<Rift> R = {{{{-.80f, .80f}, {-.73f, .50f}, {-.66f, .38f}, {-.645f, .12f}, {-.53f, -.08f}, {-.53f, -.33f}, {-.41f, -.57f}}, {.050f, .066f, .034f, .060f, .032f, .056f, .030f}},
    {{{-.41f, -.57f}, {-.30f, -.38f}, {-.27f, -.20f}, {-.14f, -.06f}, {-.11f, .14f}, {-.005f, .25f}}, {.030f, .050f, .026f, .050f, .026f, .046f}},
    {{{.005f, .25f}, {.10f, .05f}, {.16f, -.04f}, {.20f, -.24f}, {.33f, -.36f}, {.41f, -.57f}}, {.046f, .026f, .048f, .026f, .046f, .030f}},
    {{{.41f, -.57f}, {.46f, -.36f}, {.56f, -.24f}, {.56f, .02f}, {.68f, .20f}, {.67f, .44f}, {.79f, .80f}}, {.030f, .056f, .030f, .060f, .034f, .064f, .046f}},
    // (splits that run out to an edge)
    {{{-.655f, .25f}, {-.55f, .30f}, {-.44f, .26f}}, {.030f, .016f, .006f}}, {{{.20f, -.24f}, {.10f, -.34f}, {.09f, -.44f}}, {.024f, .014f, .004f}}, {{{.68f, .20f}, {.78f, .10f}, {.86f, .12f}}, {.028f, .016f, .006f}}, {{{-.53f, -.20f}, {-.64f, -.28f}, {-.70f, -.27f}}, {.026f, .014f, .004f}}};
  const F deep = .17f, e = .115f; int ru = S.m("blade"), ho = S.m("hot"); T t = at({.015f, -.01f, 0}, .925f) * turn(5, -11, 0);
  auto out = [](F x, F y) { F d = 9; for (auto &b : B) d = mn(d, barD(x, y, b)); d = mx(d, -.86f - y); return d; };
  Put P(S, t); P("forged", {0, 0, 0}, {1.06f, .96f, .24f}, [=](V p) { F d = out(p.x, p.y) + .010f * (n2(p.x * 9, p.y * 9, 3) - .5f); F q = mx(mx(d, ab(p.z) - deep), (d + ab(p.z) - deep + e) * .7071f); if (p.z > 0) q = mx(q, -mx(riftsD(R, p.x, p.y) - .012f, deep - .10f - p.z)); return q * .8f; },
    [=](V p, Surf &s) { F g = riftsD(R, p.x, p.y); if (p.z > 0 && g < .012f && p.z < deep - .015f) { s.m = ru; s.gk = 2; s.glow = cl(4.2f - g * 95, 3.2f, 8); return; }
      Cell c = cell2(p.x * 4.2f, p.y * 4.2f, 7, .8f); s.v += (h1(c.id, 4) - .5f) * .8f - .35f; 
      // (its feet are still hot from the coals)
      F h = -.44f - p.y + .22f * (fb2(p.x * 3.5f, p.y * 3.5f, 2, 21) - .5f) * 2; if (h > 0) { s.m = ho; s.glow = cl(1.0f + 13 * h + 1.2f * s.n.y - .9f * s.n.x, .6f, 6.4f); } }).k = .8f;
  graze(S, 4.4f); key(S, .5f); spot(S, {.3f, -1.5f, 1.2f}, 2.2f, .8f, 1); for (V q : {V{-.62f, .2f, .35f}, V{.0f, .1f, .35f}, V{.62f, .2f, .35f}}) spot(S, q, .9f, .30f, 2);
}
// ---------- a sign, cut in and burning: -1 to 1 both ways ----------
/** THE SMITH'S SIGN, as on his coat and his hammer (tools/title_anew/smith.h): a square on its point, here opened at both sides, a whole one in it. */
inline F signD(F x, F y) { F a = ab(x) * 1.12f, b = ab(y) * .88f, q = a + b; return mn(mx(ab(q - .76f) - .135f, .20f - b), q - .26f) * .7f; }

// ---------- 2: THE HAMMER ----------
inline void theHammer(Scene &S) {
  int ru = S.m("blade"), ho = S.m("hot"); const F lean = 13; T h = at({-.10f, .27f, .02f}, .96f) * turn(0, 0, lean) * turn(0, 24, 0); Put P(S, h); // (its y up its head, its x along the haft)
  const F L = .60f;
  P("forged", {0, 0, 0}, {.50f, .74f, .50f}, [=](V p) { F w = .30f; F d = cbox(p, {0, .02f, 0}, {w, L - .12f, w}, .075f); F a = cbox(p, {0, -L + .11f, 0}, {.40f, .13f, .40f}, .085f), b = cbox(p, {0, L - .07f, 0}, {.36f, .09f, .36f}, .07f); F q = mn(d, mn(a, b)); if (p.z > .2f) q = mx(q, -mx(signD(p.x / .25f, (p.y - .05f) / .25f) * .25f, .30f - .05f - p.z)); return q * .85f; },
    [=](V p, Surf &s) { F g = signD(p.x / .25f, (p.y - .05f) / .25f); if (p.z > .2f && p.z < .30f - .008f && g < .03f) { s.m = ru; s.gk = 2; s.glow = g < -.06f ? 7.6f : 5.6f; return; } Cell c = cell2(p.x * 4 + p.z * 3, p.y * 4, 7, .8f); s.v += (h1(c.id, 4) - .5f) * .7f - .1f; if (p.y < -L + .10f) { F q = (-L + .10f - p.y) * 30; s.m = ho; s.glow = cl(2.5f + q, 2, 7); } });
  P("haft", {.9f, 0, 0}, {.95f, .14f, .14f}, [](V p) { return mx(std::pow(std::pow(ab(p.y) / .098f, 2.6f) + std::pow(ab(p.z) / .080f, 2.6f), 1 / 2.6f) * .08f - .08f, ab(p.x - .85f) - .9f); }, [](V p, Surf &s) { s.v += .2f; if (p.x > .60f && fr(p.x * 6.5f + p.y * 2.2f) < .22f) s.v -= 1.7f; });
  P("iron", {.37f, 0, 0}, {.1f, .18f, .18f}, [](V p) { return cbox(p, {.37f, 0, 0}, {.060f, .145f, .13f}, .035f); });
  // THE RUNE STONE it has come down on: split in two by the blow, each half thrown over to its own side, the light breaking out between them
  auto half = [&](T r, F sd, int s0) { Put Q(S, r); static const vector<Rift> R = {{{{.0f, .12f}, {.20f, .10f}, {.32f, -.02f}, {.52f, .02f}}, {.034f, .024f, .024f, .006f}}, {{{.24f, .08f}, {.30f, .18f}}, {.018f, .005f}}};
    Q("stone", {sd * .38f, -.06f, 0}, {.48f, .40f, .48f}, [=](V p) { F x = p.x * sd; F d = cbox(V{x, p.y, p.z}, {.38f, -.06f, 0}, {.38f, .28f, .38f}, .09f) + .03f * (n3(p * 5, 4 + s0) - .5f); d = mx(d, .012f + .055f * ss(-.20f, .26f, p.y) + .018f * std::sin(p.y * 17 + p.z * 3 + s0) - x); if (p.z > .2f) d = mx(d, -mx(riftsD(R, x, p.y), .38f - .07f - p.z)); return d * .75f; },
      [=](V p, Surf &s) { F x = p.x * sd, g = riftsD(R, x, p.y); if ((p.z > .2f && g < .012f && p.z < .37f) || x < .030f + .055f * ss(-.20f, .26f, p.y)) { s.m = ru; s.gk = 2; s.glow = g >= .012f || p.z < .2f ? cl(7.6f + 9 * (p.y - .12f), 2.4f, 8) : cl(5.0f - 70 * g, 4, 8); return; } Cell c = cell2(p.x * 3.4f + p.z * 2, p.y * 3.4f, 9 + s0, .8f); s.v += (h1(c.id, 4) - .5f) * .9f - .9f; }); };
  half(at({.045f, -.66f, 0}) * turn(0, 20, 12), -1, 0); half(at({.055f, -.70f, 0}) * turn(0, 20, -8), 1, 5);
  graze(S, 3.0f); key(S, .7f); spot(S, {.05f, -.34f, .85f}, 4.2f, .46f, 2); spot(S, {1.1f, -.2f, .6f}, 1.3f, .7f, 1);
}
// ---------- 3: THE ANVIL ----------
inline void theAnvil(Scene &S) {
  int ru = S.m("blade"); T t = at({.05f, -.34f, 0}, .90f) * turn(13, -24, 0); Put P(S, t); static const vector<Rift> R = {{{{.05f, .40f}, {.10f, .22f}, {.00f, .08f}, {.08f, -.08f}, {.01f, -.30f}}, {.036f, .026f, .030f, .018f, .006f}}, {{{.09f, .20f}, {.26f, .16f}, {.36f, .24f}}, {.020f, .016f, .005f}}, {{{.0f, .08f}, {-.12f, .00f}, {-.14f, -.12f}}, {.020f, .014f, .004f}}};
  P("forged", {0, 0, 0}, {1.16f, .60f, .42f}, [=](V p) { F w = cl((p.y + .50f) / .9f), nar = .30f + .24f * std::pow(ab(w - .48f) * 2, 2.f); F body = smax(ab(p.x - .02f) - nar, mx(ab(p.z) - (.17f + .12f * std::pow(ab(w - .48f) * 2, 2.f)), ab(p.y) - .44f), .04f); F foot = cbox(p, {.02f, -.43f, 0}, {.60f, .085f, .31f}, .05f), top = cbox(p, {.12f, .335f, 0}, {.66f, .125f, .27f}, .035f);
      V a = p - V{-.50f, .335f, 0}; F u = cl(-a.x / .60f); F hr = mix(.185f, .012f, std::pow(u, 1.35f)); F horn = mx(std::hypot(a.y - .020f - .055f * u, a.z * .85f) - hr, mx(a.x - .05f, -a.x - .60f)); F step = cbox(p, {-.50f, .30f, 0}, {.12f, .105f, .21f}, .03f); F d = mn(mn(smin(body, foot, .05f), top), mn(horn, step)); if (p.z > .05f) d = mx(d, -mx(riftsD(R, p.x, p.y) - .006f, -(p.z - .01f))); return d * .8f; },
    [=](V p, Surf &s) { F g = riftsD(R, p.x, p.y); if (p.z > .05f && g < .008f) { s.m = ru; s.gk = 2; s.glow = cl(4.6f - 80 * g, 3.6f, 8); return; } Cell c = cell2(p.x * 3.6f + p.z * 2, p.y * 3.6f, 9, .8f); s.v += (h1(c.id, 4) - .5f) * .6f - .5f; }, .8f);
  // (the rune stone, set down on its foot: a broad slab, its head broken at a slant)
  static const vector<P2> O = {{-.36f, 0}, {.34f, 0}, {.56f, .20f}, {.60f, .50f}, {.40f, .68f}, {.33f, .96f}, {-.10f, 1.02f}, {-.47f, .84f}, {-.60f, .42f}, {-.52f, .16f}}; T r = t * at({.10f, .46f, .02f}, .80f) * turn(-4, 14, 4); Put Q(S, r); auto sg = [](F x, F y) { return signD(x / .40f, (y - .50f) / .40f) * .40f; };
  Q("stone", {0, .5f, 0}, {.68f, .62f, .24f}, [=](V p) { F d = poly2(p.x, p.y, O) + .014f * (n2(p.x * 9, p.y * 9, 3) - .5f); F q = mx(mx(d, ab(p.z) - .17f), (d + ab(p.z) - .17f + .10f) * .7071f); if (p.z > .05f) q = mx(q, -mx(sg(p.x, p.y), .17f - .05f - p.z)); return q * .85f; }, [=](V p, Surf &s) { F g = sg(p.x, p.y); if (p.z > .05f && g < .008f && p.z < .162f) { s.m = ru; s.gk = 2; s.glow = cl(6.0f - g * 40, 5, 8); return; } if (g < .05f && p.z > .1f) s.v += .8f; Cell c = cell2(p.x * 4, p.y * 4, 9, .8f); s.v += (h1(c.id, 4) - .5f) * .8f - .7f; });
  // (the block it stands on, run off the foot)
  Put G(S); G("iron", {0, -.99f, 0}, {1.3f, .2f, 1.0f}, [](V p) { return cbox(rx(p, -13 * D2R), {0, -1.03f, .0f}, {1.3f, .16f, .95f}, .03f); }, [](V p, Surf &s) { s.v -= 2.6f; (void)p; });
  graze(S, 2.4f); key(S, .35f); spot(S, t.out({.08f, .90f, .75f}), 2.8f, .50f, 2); spot(S, {1.3f, -.9f, -.3f}, 3.4f, 1.0f, 1, false, .0f); spot(S, {-1.3f, -1.0f, -.3f}, 2.2f, .8f, 1, false, 0);
}
// ---------- 4: THE HELM ----------
inline void theHelm(Scene &S) {
  int ru = S.m("blade"), in = S.m("ink"); T t = at({-.03f, .15f, 0}, .90f) * turn(4, -17, 0); Put P(S, t);
  auto slit = [](V p) { F a = ab(p.x); return mx(ab(p.y - .000f - .34f * a) - (.050f + .085f * a), mx(.055f - a, a - .45f)); };
  // (the skull: drawn up to a low point, a ridge over it)
  P("plate", {0, .10f, -.05f}, {.66f, .90f, .72f}, [=](V p) { F e = ell(p, {0, .02f, -.06f}, {.560f, .66f, .62f}); e = smin(e, cap(p, {0, .44f, -.12f}, {0, .78f, -.20f}, .30f, .03f), .22f); F c = mx(e - .050f, ab(p.x) - .030f, -p.y + .18f); e = mn(e, c); e = mx(e, -mx(p.y - .25f, .44f - .80f * ab(p.x) - p.z)); return mx(e, -.52f - p.y); }, [](V p, Surf &s) { if (ab(p.x) > .040f && ab(p.x) < .066f && p.y > .2f) s.v -= 1.2f; });
  // (the visor: two planes that meet in a keel, drawn down to a point; a slit for the eyes, breaths in its left cheek)
  P("plate", {0, -.16f, .32f}, {.62f, .60f, .56f}, [=](V p) { F a = ab(p.x), y = p.y; F top = .285f - .10f * a; F fr_ = .72f - .78f * a - .10f * std::pow(ab(y + .02f) * 1.6f, 2.f) * 1.4f; F f = (p.z - fr_) * .70f; F side = a - .56f + .40f * mx(0, -y - .10f); F low = -y - .58f + .52f * a; F d = mx(mx(f, -p.z + .02f), mx(side, mx(y - top, low))); F rim = mx(mx(f - .035f, -p.z + .02f), mx(side - .01f, ab(y - top + .03f) - .035f)); d = mn(d, rim); d = mx(d, -mx(slit(p), -.085f - f)); F b = 9; for (int i = 0; i < 3; i++) b = mn(b, mx(ab(a - .15f - .105f * i) - .024f, ab(y + .225f - .05f * i) - (.085f - .014f * i))); d = mx(d, -mx(b, -.06f - f)); return d * .8f; },
    [=](V p, Surf &s) { F a = ab(p.x), y = p.y, fr_ = .72f - .78f * a - .10f * std::pow(ab(y + .02f) * 1.6f, 2.f) * 1.4f, f = (p.z - fr_) * .70f; if (f < -.020f && slit(p) < .012f) { F u = (a - .250f) / .170f, v = (y - .000f - .34f * a) / (.040f + .060f * a); F q = u * u + v * v * (v < 0 ? .8f : 1.1f); if (q < 1.5f) { s.m = ru; s.gk = 2; s.glow = q < .40f ? 8.f : q < .9f ? 6.3f : 4.2f; } else { s.m = in; s.v = -4; s.least = 0; } return; } if (f < -.016f && y < -.08f && a > .1f && a < .42f) { s.m = in; s.v = -4; s.least = 0; return; } s.v -= .55f; if (a < .026f) s.v += .8f; });
  // (two rivets at his temples)
  for (F sd : {-1.f, 1.f}) P("plate", {sd * .53f, .17f, .16f}, {.10f, .10f, .10f}, [sd](V p) { return ell(p, {sd * .535f, .17f, .15f}, {.06f, .07f, .07f}); });
  // THE SCARF: three broad turns laid over one another, run off the foot like a cloak's collar, its two ends torn away to the right
  auto wrap = [&](V o, V r, F rr, F sag, F tilt, F s0) { Put K(S, at(o) * turn(0, 0, tilt)); auto mid = [=](F a) { return -sag * (.5f + .5f * std::cos(a + .25f * std::sin(s0 * 3))) + .02f * std::sin(a * 3 + s0); }; auto fold = [=](F a, F v) { return std::sin((v / rr) * 3.1f + 1.1f * std::sin(a * 1.2f + s0) + s0); };
    K("scarlet", {0, -sag * .5f, 0}, {r.x + rr + .1f, rr + sag * .5f + .12f, r.z + rr + .1f}, [=](V p) { F a = std::atan2(p.x / r.x, p.z / r.z); F u = (std::hypot(p.x / r.x, p.z / r.z) - 1) * mn(r.x, r.z), v = p.y - mid(a); return (std::hypot(u * 1.1f, v) - rr - .026f * fold(a, v)) * .5f; }, [=](V p, Surf &s) { F a = std::atan2(p.x / r.x, p.z / r.z), v = p.y - mid(a), f = fold(a, v); if (f < -.72f) s.v -= 1.3f; else if (f > .80f) s.v += .5f; s.v -= .5f; }, .7f); };
  wrap({.03f, -.60f, .02f}, {.60f, 0, .44f}, .135f, .44f, -4, 5.1f); wrap({.0f, -.47f, .05f}, {.52f, 0, .44f}, .125f, .30f, 7, 2.6f); wrap({.0f, -.37f, .06f}, {.42f, 0, .40f}, .105f, .18f, -6, 1.0f);
  // (his shoulders, run off the foot)
  for (F sd : {-1.f, 1.f}) P("plate", {sd * .80f, -1.22f, -.05f}, {.62f, .60f, .60f}, [sd](V p) { F d = 9; for (int i = 0; i < 3; i++) { F r = .50f - .015f * i, y = -.96f - .15f * i; F o = ell(p, {sd * (.80f + .035f * i), -1.30f - .05f * i, -.10f}, {r, r * .98f, r}); d = mn(d, mx(o, y - p.y, i ? p.y - y - .17f : -9.f)); d = mn(d, mx(o - .018f, ab(p.y - y - .018f) - .022f)); } return d * .9f; }, [](V, Surf &s) { s.v -= 1.1f; });
  P("mail", {0, -1.1f, -.1f}, {1.0f, .42f, .6f}, [](V p) { return ell(p, {0, -1.22f, -.12f}, {.90f, .40f, .48f}); }, [](V, Surf &s) { s.v -= 1.5f; });
  Put K(S, at({.02f, -.50f, 0})); auto tail = [&](vector<V> way, F w0, F w1, int sd) { Strip st = strip(way, {{0, 1, .3f}, {.1f, 1, .2f}, {-.1f, 1, .5f}}, [=](F t) { return mix(w0, w1, t); }, .02f, [sd](F u, F t) { return .022f * std::sin(u * 2.6f + t * 7 + sd) * (.3f + t); }, 30); cloth(K, "scarlet", st, [st, sd](V p, Surf &s) { F u, t; stripD(st, p, &u, &t); F k = std::sin(u * 2.6f + t * 11 + sd); s.v += .5f + (k > .5f ? 1.0f : k < -.55f ? -1.3f : 0); }).k = .4f; };
tail({{.30f, -.06f, -.24f}, {.58f, .00f, -.26f}, {.80f, .20f, -.28f}, {1.20f, .30f, -.30f}}, .12f, .19f, 1); tail({{.40f, -.16f, -.10f}, {.66f, -.22f, -.12f}, {.90f, -.10f, -.14f}, {1.2f, -.16f, -.16f}}, .10f, .13f, 4);
  key(S, 2.2f); graze(S, 1.8f); spot(S, t.out({-.24f, .06f, .95f}), .8f, .18f, 2); spot(S, t.out({.24f, .06f, .95f}), .8f, .18f, 2); spot(S, {1.6f, -.3f, -.5f}, 2.4f, .9f, 2, false, 0);
}
// ---------- 5: THE HOOD ----------
inline void theHood(Scene &S) {
  int ru = S.m("blade"), in = S.m("ink"); T t = at({-.02f, .065f, 0}, .95f) * turn(8, -14, 0); Put P(S, t); S.M[S.m("black")].tint = .55f;
  // (its mouth: a point above, broad at the cheeks, open below down to his breast)
  static const vector<P2> M = {{.02f, .50f}, {-.15f, .38f}, {-.29f, .14f}, {-.35f, -.14f}, {-.31f, -.42f}, {-.17f, -.70f}, {.0f, -.86f}, {.17f, -.70f}, {.31f, -.42f}, {.35f, -.14f}, {.30f, .14f}, {.17f, .38f}};
  auto hole = [](V p) { return poly2(p.x, p.y, M); };
  P("black", {0, -.05f, -.05f}, {.92f, 1.15f, .84f}, [=](V p) { F a = std::atan2(p.x, p.z + .10f); F d = ell(p, {0, .02f, -.12f}, {.56f, .66f, .58f}); d = smin(d, cap(p, {.02f, .46f, -.10f}, {.15f, .72f, -.24f}, .27f, .115f), .18f); d = smin(d, cap(p, {.15f, .72f, -.24f}, {.30f, .815f, -.36f}, .115f, .03f), .08f); d = smin(d, cap(p, {.0f, -.46f, -.08f}, {.0f, -.90f, -.06f}, .46f, .56f), .20f);
      F k = fr(a * 1.45f + .22f * std::sin(p.y * 3.3f) + .07f), cr = ab(k - .5f) * 2; d += .075f * cr * ss(.80f, .0f, p.y) * ss(.10f, .5f, ab(a)) - .02f; F front = p.z - .47f - .13f * p.y + .10f * ab(p.x); d = mx(d, front); F h = hole(p); d = mx(d, -mx(h, .02f - p.z)); F lip = mx(ab(h - .035f) - .045f, ab(front + .05f) - .065f); return smin(d, lip, .03f) * .62f; },
    [=](V p, Surf &s) { F h = hole(p); if (p.z > .22f && h > .085f && h < .115f) s.v -= 1.3f; if (h < .01f && p.z < .30f) { s.m = in; s.v -= 1.5f; } }, .7f);
  // (nothing in it but the light: it burns up out of his breast, torn, darker where the brow hangs over it)
  Obj &o = P("blade", {0, -.16f, .05f}, {.42f, .78f, .2f}, [=](V p) { return mx(hole(p) - .02f, ab(p.z - .05f) - .02f) * .8f; }, [=](V p, Surf &s) { F y = (p.y + .86f) / 1.36f, x = p.x - .035f * std::sin(p.y * 8 + .6f) - .02f * std::sin(p.y * 19); F w = .30f * std::sin(cl(y * 1.02f) * PI * .92f + .22f) * (1 - .35f * y); F r = ab(x) / mx(w, .01f); F to = fr(x * 7.5f + .8f * std::sin(p.y * 6) + .25f); F cut = y + .30f * ab(to - .5f) * 2; F g = 9.2f - 4.6f * r - 7.5f * ss(.50f, 1.15f, cut) - 3.0f * ss(.16f, -.05f, y); s.gk = 2; if (g < .9f) { s.m = in; s.glow = -1; s.v = -3; s.noAo = true; } else s.glow = cl(g, 1.f, 8); }); o.shade = false;
  // (his shoulders under the cloak: heavy folds that hang from the neck)
  P("black", {0, -1.05f, -.14f}, {1.30f, .62f, .66f}, [](V p) { F a = std::atan2(p.x, p.z + .2f); F d = ell(p, {0, -1.30f, -.16f}, {1.12f, .70f, .60f}); F k = fr(a * 1.7f + .15f * std::sin(p.y * 4)), cr = ab(k - .5f) * 2; return (d + .07f * cr - .02f) * .65f; });
  graze(S, 3.0f); key(S, .55f); spot(S, t.out({0, -.30f, .62f}), 2.2f, .24f, 2); spot(S, t.out({.05f, -.95f, .8f}), 2.0f, .30f, 2); spot(S, {1.9f, .5f, -.7f}, 3.0f, 1.0f, 2, false, 0);
}
// ---------- 6: THE WHEEL ----------
/** The portal's wheel (tools/title_anew/wheel.h) made for so small a picture: twelve stones for its twenty, their signs large, the light pressing through the joints. */
inline void bigWheel(Scene &S, T t) {
  Put P(S, t); int gl = S.m("glowin"); const F ri = .535f, ro = .86f, mid = (ri + ro) / 2, pit = TAU / 12; static const int place[12] = {19, 3, 11, 9, 12, 1, 17, 18, 20, 3, 10, 4}; const int lit = 1;
  auto pol = [=](V p, F &r, int &k, F &tt, F &side) { r = std::hypot(p.x, p.y); F a = md(std::atan2(p.x, p.y) + pit * .5f, TAU); k = (int)std::floor(a / pit) % 12; F da = md(a, pit) - pit / 2; tt = r * std::sin(da); side = r * std::sin(ab(da) - pit / 2); };
  P("stone", {0, 0, 0}, {.95f, .95f, .14f}, [=](V p) { F r, tt, sd; int k; pol(p, r, k, tt, sd); F in = ri + .035f * (h1(k, 301) - .5f), z = p.z - .035f * (h1(k, 302) - .5f); F d = mx(mx(sd + .014f, in - r), r - ro), q = mx(mx(d, ab(z) - .10f), (d + ab(z) - .10f + .035f) * .7071f); if (p.z > .03f) { F g = signAt(place[k], tt / .098f, (r - mid) / .112f) * .098f - .0165f; q = mx(q, -mx(g, .10f - .04f - z)); } return q * .7f; },
    [=](V p, Surf &s) { F r, tt, sd; int k; pol(p, r, k, tt, sd); if (sd > -.018f) { s.m = gl; s.gk = 3; s.glow = cl(5.2f - 7 * (r - ri), 2.0f, 7); return; } s.v += (h1(k, 308) - .5f) * 1.1f - .2f; if (p.z > .02f) { F g = signAt(place[k], tt / .098f, (r - mid) / .112f) * .098f - .0165f; if (g < .004f) { if (k == lit) { s.m = gl; s.gk = 3; s.glow = 6.2f; } else s.v -= 2.4f; } } }, .8f);
  P("iron", {0, 0, .01f}, {1.0f, 1.0f, .2f}, [=](V p) { F r, tt, sd; int k; pol(p, r, k, tt, sd); F d = mx(ab(r - ro - .035f) - .045f, ab(p.z) - .15f); F b = mx(ab(tt) - .050f, mx(ab(r - ro - .03f) - .075f, ab(p.z) - .175f)); return mn(d, k % 3 == 2 ? b : 9.f) * .9f; }, nullptr, .8f);
}
inline void theWheel(Scene &S) {
  V c{.0f, .085f, -.6f}; S.M[S.m("scarf")].ink = ramp({"#1e0620", "#3a0a26", "#5e102a", "#861a2c", "#a82230", "#c42c30", "#d83a34", "#e84c3a", "#f26a4c"}); S.M[S.m("scarf")].tint = .2f; S.M[S.m("red")].tint = .2f; bigWheel(S, at(c) * turn(0, -8, 0)); int st = S.m("stone");
  Put F_(S); F_("stone", {0, -.96f, 0}, {1.3f, .14f, 1.3f}, [](V p) { return box(p, {0, -1.00f, 0}, {1.25f, .115f, 1.2f}); }, [st](V p, Surf &s) { s.m = st; F r = std::floor((p.z + 5) / .30f), x = p.x / .44f + .37f * r; if (p.y > -.90f) { if (fr(x) < .07f || fr((p.z + 5) / .30f) < .09f) s.v -= 1.6f; s.v += (h2((int)std::floor(x), (int)r, 6) - .5f) * .9f; } else s.v -= 1; });
  S.who = 1; warriorBefore(S, at({-.02f, -.885f, .35f}, .68f) * turn(0, 156, 0)); S.who = 0;
  for (V o : {V{-.25f, .25f, .35f}, V{.28f, .0f, .30f}, V{0, -.30f, .34f}}) spot(S, c + o, 2.0f, .42f, 3, false, .1f); key(S, 1.7f); spot(S, {.02f, -.1f, -.40f}, 4.2f, .5f, 3, true, 0);
}
int main(int n, char **v) {
  int q = n > 1 ? atoi(v[1]) : 1, ns = n > 2 ? atoi(v[2]) : 3; string out = n > 3 ? v[3] : "icon"; Scene S; inks(S); lights(S); letterInks(S); more(S); S.W = S.H = N; S.dotAt = 1 / U; S.aoR = .30f; S.cam.flat = true; S.cam.upx = U; S.cam.o = {0, 0, 12}; S.cam.cx = S.cam.cy = N / 2.f; S.amb0 = .16f; S.amb = {.16f, .14f, .10f};
  if (q == 6) S.cam = [&] { Cam c = look({0, .9f, 9}, {0, -.02f, 0}, 1, N / 2.f, N / 2.f); c.flat = true; c.upx = U; return c; }(); if (q == 2) S.cam = [&] { Cam c = look({0, 1.9f, 9}, {0, 0, 0}, 1, N / 2.f, N / 2.f); c.flat = true; c.upx = U; return c; }();
  switch (q) { case 1: theW(S); break; case 2: theHammer(S); break; case 3: theAnvil(S); break; case 4: theHelm(S); break; case 5: theHood(S); break; default: theWheel(S); }
  tellStuffs(S); Render R(S, ns); R.run(); keep(out, R, R.paint(5)); return 0;
}
