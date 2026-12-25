// RIGHT BEHIND YOU. A dark hall, one small fire. A hero lies on a heap of loot, at peace, a coin held up to the light. Behind him, as large as the picture,
// the Stoker leans down over him. He has not noticed. We have.
#include "scene.h"
#include "ranger.h"
#include "stoker.h"
#include "loot.h"
#include "letters.h"
F hill(F x, F z) { // (the heap: low where his fire is, high behind his back)
  F a = .62f * std::exp(-std::pow((x - 1.28f) / .62f, 2.f) - std::pow((z + .10f) / .75f, 2.f)), b = .40f * std::exp(-std::pow((x - .35f) / .75f, 2.f) - std::pow((z - .10f) / .85f, 2.f)), c = .26f * std::exp(-std::pow((x + .75f) / .8f, 2.f) - std::pow((z - .3f) / .8f, 2.f)), d = .34f * std::exp(-std::pow((x - 2.2f) / .8f, 2.f) - std::pow((z - .0f) / .9f, 2.f));
  return mx(a, b) * .55f + (a + b) * .42f + c + d * .6f + .035f * (n2(x * 3.1f, z * 3.1f, 7) - .5f) + .02f;
}
int main(int c, char **v) {
  Args A = args(c, v); Scene S; inks(S); lights(S); rangerInks(S); stokerInks(S); lootInks(S); letterInks(S);
  S.W = FULLW; S.H = FULLH; const F D = 8, f = 800; S.dotAt = .01f; S.aoR = .34f;
  S.cam.o = {0, .8f, D}; S.cam.f = f; S.cam.cx = PX + 316.5f; S.cam.cy = PY + 185; // (level; what is .8 high lies in line 185 of the phone's picture)
  S.amb0 = .10f; S.amb = {.05f, .07f, .05f};
  Put P(S);
  // --- THE HERO ---
  S.who = 1; V seat{.50f, .40f, .36f}; V co = rangerRests(S, at(seat) * turn(0, 22, 0));
  { T q; q.c = nrm({-.35f, .10f, .9f}); q.a = nrm(cross({0, 1, 0}, q.c)); q.b = cross(q.c, q.a); q.t = co; Put C(S, q); C("gold", {0, 0, 0}, {.07f, .07f, .03f}, [](V p) { return mx(std::hypot(p.x, p.y) - .052f, ab(p.z) - .008f); }, [](V p, Surf &s) { F r = std::hypot(p.x, p.y); s.v += 1; if (r > .040f) s.v += .8f; else if (r > .034f) s.v -= 1.6f; }); }
  // --- WHO IS BEHIND HIM ---
  S.who = 2; const F u = .046f; V E{.88f, 2.05f, -1.55f}; stoker(S, at(E), u);
  // --- THE HEAP ---
  S.who = 0;
  { P("gold", {.6f, .3f, 0}, {3.6f, .8f, 2.0f}, [](V p) { return (p.y - hill(p.x, p.z)) * .7f; }, [](V p, Surf &s) { Cell k = cell2(p.x * 13, p.z * 13 + p.y * 6, 5, .8f); s.v += -2.1f + (k.e < .16f ? -1.3f : 0) + (h1(k.id, 2) - .5f) * 1.8f; s.facet = 0; }, .7f); }
  auto free_ = [](F x, F z) { return !(x > .15f && x < 1.35f && z > .05f && z < .62f && 0) && hill(x, z) > .03f; };
  strew(P, hill, 900, -1.7f, 3.3f, -.6f, 1.25f, free_, .046f, 1);
  // (what he leans on: a chest, thrown open)
  chest(P, at({1.42f, .42f, -.08f}) * turn(0, -28, 5), .34f, .22f, .34f, 1.75f);
  { T t = at({1.98f, .62f, .10f}) * turn(-12, -14, 14); shield(P, t, .33f, "red"); }
  helm(P, at({2.30f, .30f, .62f}) * turn(-10, -32, 18), 1.15f); helm(P, at({-1.36f, .10f, .72f}) * turn(8, 40, -60), 1.05f, false);
  crown(P, at({.18f, .50f, .52f}) * turn(18, 0, -16), 1.05f); goblet(P, at({1.72f, .42f, .66f}) * turn(0, 0, -14), 1.05f); goblet(P, at({-.10f, .36f, .92f}) * turn(0, 20, 78), 1.0f);
  flask(P, at({1.16f, .30f, 1.02f}) * turn(-6, 0, 12), 1.15f); flask(P, at({-1.02f, .22f, .55f}) * turn(0, 0, -20), 1.1f);
  skull(P, at({.02f, .35f, .62f}) * turn(-12, -30, 14), 1.15f);
  // (a sword nobody has pulled out yet)
  { T q = basis({2.62f, .16f, .18f}, nrm({.26f, 1, -.12f}), {.2f, 0, 1}); Put W(S, q); W("iron", {0, .55f, 0}, {.1f, .65f, .04f}, [](V p) { F w = .034f; return mx((ab(p.x) + ab(p.z) * 3 - w) * .32f, mx(-p.y - .1f, p.y - .86f)); }, [](V p, Surf &s) { if (ab(p.x) < .007f) s.v -= 1.6f; else s.v += p.x < 0 ? 1.2f : -.6f; }); W("gold", {0, .9f, 0}, {.2f, .06f, .05f}, [](V p) { return cbox(p, {0, .88f + .5f * p.x * p.x, 0}, {.135f, .018f, .022f}, .008f); }); W("strap", {0, 1.0f, 0}, {.05f, .14f, .05f}, [](V p) { return cyl(p, {0, 0, 0}, .017f, .89f, 1.07f); }, [](V p, Surf &s) { if (fr(p.y * 22 + p.x * 8) < .35f) s.v -= 1.6f; }); W("gold", {0, 1.1f, 0}, {.06f, .06f, .06f}, [](V p) { return sph(p, {0, 1.095f, 0}, .030f); }); }
  // --- HIS FIRE, in somebody's shield ---
  V fi{-.50f, .40f, .55f}; shield(P, at(fi + V{0, -.12f, 0}) * turn(90, 0, 0) * turn(0, 0, 30), .30f, "blue");
  for (int i = 0; i < 5; i++) { F a = i * 1.26f + .3f; V b = fi + V{std::cos(a) * .19f, -.045f + .02f * (i % 2), std::sin(a) * .16f}, e = fi + V{-std::cos(a) * .07f, .085f, -std::sin(a) * .06f}; timber(P, "wood", b, e, {0, 0, 1}, .026f, .024f, i + 40, -1.f, .006f); }
  { Put Q(S, at(fi + V{0, .02f, .05f})); S.lay = 1; flame(Q, "hot", .17f, .40f, 3); S.lay = 0; }
  // --- THE NAME, hung up in his hall ---
  { T n = at({-2.72f, 1.90f, .55f}); NameSay q; q.gap = .085f; signboard(S, n, .315f, 2.2f, q); }
  // --- THE HALL: its floor, its columns, bars far off with a dull glow behind them ---
  P("slate", {.5f, -.2f, -3}, {9, .3f, 6}, [](V p) { return p.y + .0f; }, [](V p, Surf &s) { F r = std::floor(p.z / .6f), x = fr(p.x / .9f + h1((int)r, 3)); if (x < .03f || fr(p.z / .6f) < .05f) s.v -= 1.5f; s.v += (h2((int)std::floor(p.x / .9f + h1((int)r, 3)), (int)r, 4) - .5f) * 1.2f; });
  for (F x : {-3.9f, -2.2f, 4.0f}) { P("slate", {x, 2.4f, -6.5f}, {.6f, 3.6f, .6f}, [x](V p) { V q = p - V{x, 0, -6.5f}; F r = mx(ab(q.x), ab(q.z), (ab(q.x) + ab(q.z)) * .7071f); return mn(r - .34f, mx(r - .46f, p.y - .5f)); }, [](V p, Surf &s) { F r = std::floor(p.y / .42f); if (fr(p.y / .42f) < .07f) s.v -= 1.5f; s.v += (h1((int)r, 9) - .5f); }); }
  // (the wall behind it all, a barred fire far off in it)
  P("slate", {0, 3, -8.2f}, {8, 5, .5f}, [](V p) { F d = p.z + 8.0f; F a = mx(p.y - 1.9f > 0 ? std::hypot(p.x + 4.05f, p.y - 1.9f) - .62f : ab(p.x + 4.05f) - .62f, .75f - p.y); return mx(d, -mx(a, -8.6f - p.z)); }, [](V p, Surf &s) { F r = std::floor(p.y / .36f), x = p.x / .74f + (int(r) & 1) * .5f; if (fr(p.y / .36f) < .07f || fr(x) < .04f) s.v -= 1.4f; s.v += (h2((int)std::floor(x), (int)r, 14) - .5f) * 1.0f - .9f; });
  P("hot", {-4.05f, 1.6f, -8.5f}, {.8f, 1.2f, .2f}, [](V p) { return mx(ab(p.z + 8.5f) - .05f, ab(p.x + 4.05f) - .7f, ab(p.y - 1.6f) - 1.f); }, [](V p, Surf &s) { s.glow = 1.7f + 2.2f * cl(1.9f - p.y) * n2(p.x * 7, p.y * 5, 3) - .8f * cl(p.y - 1.9f); });
  P("iron", {-4.05f, 1.6f, -8.1f}, {.7f, 1.1f, .1f}, [](V p) { F x = p.x + 4.05f; F d = std::hypot(x - std::round(x / .26f) * .26f, p.z + 8.1f) - .045f; for (F y : {1.2f, 1.85f}) d = mn(d, mx(ab(p.y - y) - .04f, ab(p.z + 8.1f) - .05f)); return mx(d, ab(x) - .64f, ab(p.y - 1.6f) - 1.0f); }, [](V, Surf &s) { s.v -= 3; });
  // --- LIGHT ---
  S.L.push_back({fi + V{.02f, .30f, .10f}, 7.2f, 1.6f, 1, true, false, .15f});
  { Lamp h{{-.75f, 1.05f, 2.3f}, 5.2f, 1.3f, 1, true}; h.gate = [](V p) { return ss(-.55f, -.1f, p.z) * ss(.18f, .5f, p.y); }; S.L.push_back(h); } // (the same fire, as far as it reaches him from the front)
  S.L.push_back({{E.x, .66f, -2.0f}, 3.6f, .9f, 1, true}); // (his coals, from behind)
  S.L.push_back({{E.x, E.y - .05f, E.z + .52f}, 1.0f, .28f, 5, false}); // (his eyes)
  // (cold light: a barred window high on the left; its bars lie on the wall behind him)
  { Lamp m{{-9.5f, 9.0f, -1.6f}, 5.5f, 9.0f, 4, true}; m.gate = [](V p) { F t = (-8.0f - p.z) / 1.f; (void)t; F x = p.x + 3.2f + (p.y - 2.6f) * .42f, y = p.y - 2.7f; F w = mx(ab(x) - 1.05f, ab(y) - 1.5f); F bar = mn(ab(ab(x) - .36f), ab(y - .1f)) - .09f; return p.z < -5 ? (w < 0 && bar > 0 ? 1.f : .05f) : .55f; }; S.L.push_back(m); }
  tellStuffs(S);
  Render r(S, A.ns, A.x0, A.y0, A.w, A.h); r.run(); keep(A.out, r, r.paint());
}
