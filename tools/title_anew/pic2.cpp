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
  Args A = args(c, v); Scene S; const bool tall = A.what == "tall"; inks(S); lights(S); rangerInks(S); stokerInks(S); lootInks(S); letterInks(S);
  S.W = FULLW; S.H = FULLH; const F D = 8, f = 800; S.dotAt = .01f; S.aoR = .34f;
  S.cam.o = {0, .8f, D}; S.cam.f = f; S.cam.cx = PX + 316.5f; S.cam.cy = PY + 185; // (level; what is .8 high lies in line 185 of the phone's picture)
  S.amb0 = .10f; S.amb = {.05f, .07f, .05f};
  Put P(S);
  // --- THE HERO ---
  // --- A SACK at his back, full to bursting, tied with a cord: what he leans on ---
  { S.stuff("sack", ramp({"#1c1030", "#2e1c3a", "#483042", "#684848", "#8a6654", "#aa8664", "#c8a87e", "#e4caa0", "#f8ecd0"})); Stuff &q = S.M[S.m("sack")]; q.facet = .08f; q.jit = .3f; q.step = 1.15f; q.tint = .45f; V c{1.07f, .76f, -.17f}, nk{1.17f, 1.20f, -.20f}; auto ang = [=](V p) { return std::atan2(p.x - nk.x + .3f * (nk.y - p.y), p.z - nk.z); };
    P("sack", c, {.40f, .60f, .38f}, [=](V p) { F a = ang(p), hi = ss(.75f, 1.12f, p.y); F d = ell(p, c, {.285f, .37f, .27f}); d = smin(d, ell(p, c + V{-.02f, -.20f, .02f}, {.31f, .20f, .29f}), .08f); d = smin(d, cap(p, c + V{.08f, .22f, -.02f}, nk, .17f, .055f), .10f); d = smin(d, cap(p, nk, nk + V{.05f, .10f, .0f}, .050f, .095f), .03f); return (d + (.004f + .020f * hi) * std::sin(a * 9 + 2 * p.y)) * .8f; }, [=](V p, Surf &s) { F a = ang(p); s.v += 1.5f; if (std::sin(a * 9 + 2 * p.y) > .72f && p.y > .82f) s.v -= 1.5f; if (ab(p.y - .86f) < .10f && ab(p.x - .95f) < .085f && p.z > -.1f) { F e = mn(.10f - ab(p.y - .86f), .085f - ab(p.x - .95f)); s.v += e < .014f ? (fr((p.x + p.y) * 26) < .5f ? 1.6f : -1.4f) : .9f; } if (n3(p * 9, 4) > .74f) s.v -= .9f; }, .8f);
    P("rope", nk, {.12f, .08f, .12f}, [=](V p) { F r = std::hypot(p.x - nk.x, p.z - nk.z) - .062f; return mn(std::hypot(r, p.y - nk.y + .012f) - .016f, std::hypot(r, p.y - nk.y - .018f) - .016f); }); P.limb("rope", {nk + V{-.04f, .0f, .055f}, nk + V{-.09f, -.07f, .10f}, nk + V{-.08f, -.16f, .12f}}, {.013f, .012f, .010f}); }
  S.who = 1; V seat{.50f, .40f, .36f}; V co = rangerRests(S, at(seat) * turn(0, 22, 0));
  { T q; q.c = nrm({-.35f, .10f, .9f}); q.a = nrm(cross({0, 1, 0}, q.c)); q.b = cross(q.c, q.a); q.t = co; Put C(S, q); C("gold", {0, 0, 0}, {.07f, .07f, .03f}, [](V p) { return mx(std::hypot(p.x, p.y) - .052f, ab(p.z) - .008f); }, [](V p, Surf &s) { F r = std::hypot(p.x, p.y); s.v += 1; if (r > .040f) s.v += .8f; else if (r > .034f) s.v -= 1.6f; }); }
  // --- WHO IS BEHIND HIM ---
  S.who = 2; const F u = .046f; V E{1.00f, 2.04f, -1.55f}; stoker(S, at(E), u);
  // --- THE HEAP ---
  S.who = 0;
  { P("gold", {.6f, .3f, 0}, {3.6f, .8f, 2.0f}, [](V p) { return (p.y - hill(p.x, p.z)) * .7f; }, [](V p, Surf &s) { Cell k = cell2(p.x * 13, p.z * 13 + p.y * 6, 5, .8f); s.v += -2.1f + (k.e < .16f ? -1.3f : 0) + (h1(k.id, 2) - .5f) * 1.8f; s.facet = 0; }, .7f); }
  int ho = S.m("hot"); auto free_ = [](F x, F z) { return !(x > .15f && x < 1.35f && z > .05f && z < .62f && 0) && hill(x, z) > .03f; };
  strew(P, hill, 860, -2.3f, 3.3f, -.6f, 1.25f, free_, .050f, 1);
  strew(P, hill, 260, -3.2f, 3.4f, 1.15f, 2.6f, [](F, F) { return true; }, .056f, 3);
  // (what he leans on: a chest, thrown open)
  chest(P, at({1.42f, .42f, -.08f}) * turn(0, -28, 5), .34f, .22f, .34f, 1.75f);
  { T t = at({1.98f, .62f, .10f}) * turn(-12, -14, 14); shield(P, t, .33f, "red"); }
  helm(P, at({2.30f, .30f, .62f}) * turn(-10, -32, 18), 1.15f); helm(P, at({-2.02f, .06f, .74f}) * turn(8, 40, -64), 1.05f, false);
  crown(P, at({.18f, .50f, .52f}) * turn(18, 0, -16), 1.05f); goblet(P, at({1.72f, .42f, .66f}) * turn(0, 0, -14), 1.05f); goblet(P, at({-.10f, .36f, .92f}) * turn(0, 20, 78), 1.0f);
  flask(P, at({1.16f, .30f, 1.02f}) * turn(-6, 0, 12), 1.15f); flask(P, at({-.72f, .19f, .98f}) * turn(0, 0, -24), 1.1f);
  skull(P, at({.02f, .35f, .62f}) * turn(-12, -30, 14), 1.15f);
  // (a sword nobody has pulled out yet)
  { T q = basis({2.62f, .16f, .18f}, nrm({.26f, 1, -.12f}), {.2f, 0, 1}); Put W(S, q); W("iron", {0, .55f, 0}, {.1f, .65f, .04f}, [](V p) { F w = .034f; return mx((ab(p.x) + ab(p.z) * 3 - w) * .32f, mx(-p.y - .1f, p.y - .86f)); }, [](V p, Surf &s) { if (ab(p.x) < .007f) s.v -= 1.6f; else s.v += p.x < 0 ? 1.2f : -.6f; }); W("gold", {0, .9f, 0}, {.2f, .06f, .05f}, [](V p) { return cbox(p, {0, .88f + .5f * p.x * p.x, 0}, {.135f, .018f, .022f}, .008f); }); W("strap", {0, 1.0f, 0}, {.05f, .14f, .05f}, [](V p) { return cyl(p, {0, 0, 0}, .017f, .89f, 1.07f); }, [](V p, Surf &s) { if (fr(p.y * 22 + p.x * 8) < .35f) s.v -= 1.6f; }); W("gold", {0, 1.1f, 0}, {.06f, .06f, .06f}, [](V p) { return sph(p, {0, 1.095f, 0}, .030f); }); }
  // --- HIS FIRE, in somebody's shield ---
  V fi{-.50f, .40f, .55f}; shield(P, at(fi + V{0, -.12f, 0}) * turn(90, 0, 0) * turn(0, 0, 30), .30f, "blue");
  // (what burns: chair legs, a broken shaft; their ends glow)
  { struct Lg { V a, b; F r; }; for (auto &l : {Lg{{-.27f, -.02f, .10f}, {.12f, .12f, -.02f}, .030f}, Lg{{.26f, -.03f, .08f}, {-.10f, .13f, .01f}, .028f}, Lg{{-.06f, -.05f, .20f}, {.05f, .15f, -.05f}, .027f}}) { int i = int(l.r * 1000); timber(P, "wood", fi + l.a, fi + l.b, {0, 0, 1}, l.r, l.r, i, -1.2f, .006f).paint = [ho](V q, Surf &s) { F e = fr(q.y * 7 + n3(q * 30, 4)); s.v += -1.5f + (e < .25f ? -1 : 0); if (q.y > .02f && n3(q * 34, 8) > .52f) { s.m = ho; s.glow = 3.2f + 2.6f * n3(q * 50, 9); } }; } }
  { Put Q(S, at(fi + V{0, .02f, .05f})); S.lay = 1; flame(Q, "hot", .17f, .40f, 3); S.lay = 0; }
  // --- THE NAME, hung up in his hall ---
  { NameSay q; q.gap = .075f; q.wide = .030f; S.who = 3; if (tall) signTwo(S, at({-1.78f, 2.50f, .55f}), .365f, 2.4f, q); else signboard(S, at({-2.76f, 1.86f, .55f}), .352f, 2.4f, q); S.who = 0; }
  if (tall) { Lamp h{{-1.0f, 1.55f, 2.2f}, 5.0f, 1.3f, 1, false}; h.gate = [](V p) { return p.z > .30f && p.y > 1.6f ? 1.f : 0.f; }; S.L.push_back(h); Lamp k{{.4f, 3.0f, 1.8f}, 3.0f, 1.2f, 4, false}; k.gate = h.gate; S.L.push_back(k); }
  // --- HIS SHOVEL, leaned against a post on the left ---
  { StInk I(S); V foot{-3.18f, .0f, -1.55f}, top{-1.62f, 2.15f, -2.9f}; V way = nrm(top - foot); T q = basis(foot, way, {.35f, .1f, 1}); Put W(S, q); F k = .041f;
    W("iron", {0, .75f, 0}, {.8f, .9f, .4f}, [k](V p) { V o = p / k; F y = o.y, w = 13.5f - .09f * y; F bowl = .012f * o.x * o.x + .02f * (y - 16) * (y - 16) * .4f; F d = mx(mx(ab(o.x) - w, mx(-y, y - 30)), ab(o.z + bowl - 2) - .8f); F wall = mx(mx(ab(ab(o.x) - w) - .8f, mx(4 - y, y - 30)), ab(o.z + bowl - 4.2f) - 2.8f); F back = mx(mx(ab(o.x) - w, ab(y - 29.5f) - .9f), ab(o.z + bowl - 4.2f) - 2.8f); return mn(d, mn(wall, back)) * k * .8f; }, [=](V p, Surf &s) { V o = p / k; stIron(I, p, s, o.y < 9 ? .9f : 0, 31); s.v -= .9f; if (o.y < 2.6f + 1.6f * n2(o.x * .4f, 1, 3)) { s.m = I.hot; s.glow = 3.6f - o.y * .9f; } else if (o.y < 6) s.m = n3(p * 9, 5) > .5f ? I.viol : I.straw; });
    W("wood", {0, 2.1f, 0}, {.14f, 1.1f, .14f}, [k](V p) { return mx(std::hypot(p.x, p.z) - .072f - .006f * std::sin(p.y * 7), mx(29 * k - p.y, p.y - 3.0f)); }, [](V p, Surf &s) { F n = n2(p.x * 40, p.y * 2.2f, 5); s.v += (n > .64f ? -1.1f : n < .3f ? .6f : 0); });
    W("iron", {0, 1.5f, 0}, {.16f, .3f, .16f}, [k](V p) { return mx(std::hypot(p.x, p.z) - .098f, ab(p.y - 31 * k) - .16f); }); }
  // --- THE HALL: its floor, its columns, bars far off with a dull glow behind them ---
  P("slate", {.5f, -.2f, -3}, {9, .3f, 6}, [](V p) { return p.y + .0f; }, [](V p, Surf &s) { F r = std::floor(p.z / .6f), x = fr(p.x / .9f + h1((int)r, 3)); if (x < .03f || fr(p.z / .6f) < .05f) s.v -= 1.5f; s.v += (h2((int)std::floor(p.x / .9f + h1((int)r, 3)), (int)r, 4) - .5f) * 1.2f; });
  for (F x : {6.9f}) { P("slate", {x, 2.4f, -6.5f}, {.6f, 3.6f, .6f}, [x](V p) { V q = p - V{x, 0, -6.5f}; F r = mx(ab(q.x), ab(q.z), (ab(q.x) + ab(q.z)) * .7071f); return mn(r - .34f, mx(r - .46f, p.y - .5f)); }, [](V p, Surf &s) { F r = std::floor(p.y / .42f); if (fr(p.y / .42f) < .07f) s.v -= 1.5f; s.v += (h1((int)r, 9) - .5f); }); }
  // (the wall behind it all, a barred fire far off in it)
  P("slate", {0, 3, -8.2f}, {8, 5, .5f}, [](V p) { F d = p.z + 8.0f; F a = mx(p.y - 1.9f > 0 ? std::hypot(p.x - 5.72f, p.y - 1.9f) - .62f : ab(p.x - 5.72f) - .62f, .75f - p.y); return mx(d, -mx(a, -8.6f - p.z)); }, [](V p, Surf &s) { F r = std::floor(p.y / .36f), x = p.x / .74f + (int(r) & 1) * .5f; if (fr(p.y / .36f) < .07f || fr(x) < .04f) s.v -= 1.4f; s.v += (h2((int)std::floor(x), (int)r, 14) - .5f) * 1.0f - .9f; });
  P("hot", {5.72f, 1.6f, -8.5f}, {.8f, 1.2f, .2f}, [](V p) { return mx(ab(p.z + 8.5f) - .05f, ab(p.x - 5.72f) - .7f, ab(p.y - 1.6f) - 1.f); }, [](V p, Surf &s) { s.glow = 1.7f + 2.2f * cl(1.9f - p.y) * n2(p.x * 7, p.y * 5, 3) - .8f * cl(p.y - 1.9f); });
  P("iron", {5.72f, 1.6f, -8.1f}, {.7f, 1.1f, .1f}, [](V p) { F x = p.x - 5.72f; F d = std::hypot(x - std::round(x / .26f) * .26f, p.z + 8.1f) - .045f; for (F y : {1.2f, 1.85f}) d = mn(d, mx(ab(p.y - y) - .04f, ab(p.z + 8.1f) - .05f)); return mx(d, ab(x) - .64f, ab(p.y - 1.6f) - 1.0f); }, [](V, Surf &s) { s.v -= 3; });
  // --- LIGHT ---
  { Lamp h{fi + V{.02f, .30f, .10f}, 7.4f, 1.6f, 1, true, false, .15f}; h.gate = [](V p) { return p.z < -.7f ? mix(1.f, .30f, ss(1.5f, 2.5f, p.y) * ss(1.1f, -.9f, p.x)) : 1.f; }; /* (less of it high up behind the name; no edge to that) */ S.L.push_back(h); }
  { Lamp h{{-.75f, 1.05f, 2.3f}, 5.2f, 1.3f, 1, true}; h.gate = [](V p) { return ss(-.55f, -.1f, p.z) * ss(.18f, .5f, p.y); }; S.L.push_back(h); } // (the same fire, as far as it reaches him from the front)
  S.L.push_back({{E.x, .66f, -2.0f}, 3.6f, .9f, 1, true}); // (his coals, from behind)
  S.L.push_back({{E.x, E.y - .05f, E.z + .52f}, 1.0f, .28f, 5, false}); // (his eyes)
  // (cold light: a barred window high on the left; its bars lie on the wall behind him)
  { Lamp m{{-9.5f, 9.0f, -1.6f}, 5.5f, 9.0f, 4, true}; m.gate = [](V p) { F t = (-8.0f - p.z) / 1.f; (void)t; F x = p.x + 4.75f + (p.y - 1.6f) * .34f, y = p.y - 1.62f; F w = mx(ab(x) - .92f, ab(y) - 1.02f); F bar = mn(ab(ab(x) - .31f), ab(y - .1f)) - .07f; return p.z < -5 ? (w < 0 && bar > 0 ? 1.f : .05f) : .55f; }; S.L.push_back(m); }
  tellStuffs(S);
  Render r(S, A.ns, A.x0, A.y0, A.w, A.h); r.run(); keep(A.out, r, r.paint());
}
