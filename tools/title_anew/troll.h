// THE TROLL CHIEFTAIN, LARGE (his approved look: docs/audit/2026-12-23/chieftain-anew/look.png, "new"): slate-blue hide, his broad face painted white with one
// brow red, gold eyes set deep, a flat nose, a jaw that stands out with two great tusks, antlers; over his back a hill of autumn leaves. Head at 0, he looks along +z.
#pragma once
#include "kit.h"
inline void trollInks(Scene &S) {
  auto fl = [&](const char *n, F f, F j, F st) { Stuff &q = S.M[S.m(n)]; q.facet = f; q.jit = j; q.step = st; q.tint = .5f; };
  S.stuff("hide2", ramp({"#1c1640", "#2c2658", "#403c7c", "#565a9c", "#7080b8", "#90a4cc", "#b4c6de", "#d8e6ee", "#f6fcfc"})); fl("hide2", .085f, .35f, 1.15f);
  S.stuff("paintw", ramp({"#2c2450", "#4a4478", "#7274a0", "#9aa2c0", "#bccad8", "#d8e2e6", "#eef0ea", "#fbf9f0", "#ffffff"})); fl("paintw", .08f, .25f, 1.1f);
  S.stuff("paintr", ramp({"#2c1034", "#561a38", "#84303a", "#a8403a", "#c4523e", "#dc6c48", "#ee8c60", "#fab488", "#ffe0c0"})); fl("paintr", .08f, .3f, 1.1f);
  S.stuff("tusk", ramp({"#3a2c44", "#5e4a58", "#86706c", "#ac9884", "#ccbca0", "#e4d8bc", "#f4ecd6", "#fdf9ec", "#ffffff"})); fl("tusk", .07f, .2f, 1.1f);
  S.stuff("leafg", ramp({"#3a1c40", "#5c2e40", "#8a5038", "#b87c38", "#dca444", "#f0c25c", "#fadc84", "#fff0b4", "#fffce4"})); S.stuff("leafo", ramp({"#341440", "#561c40", "#8a3034", "#bc4c28", "#e07028", "#f49038", "#ffb45c", "#ffd48c", "#fff0cc"}));
  S.stuff("leafr", ramp({"#2c1040", "#481440", "#701c3c", "#982836", "#bc3a34", "#d85440", "#ee7a58", "#fca880", "#ffdcc0"})); S.stuff("leafy", ramp({"#2a2440", "#3c3c44", "#565c3c", "#767c3c", "#989c44", "#b8bc5c", "#d8d884", "#f0eeb4", "#fdfce0"}));
  for (const char *n : {"leafg", "leafo", "leafr", "leafy"}) { fl(n, 0, .2f, 1.0f); S.M[S.m(n)].takes = .50f; S.M[S.m(n)].edge = .5f; }
  S.stuff("gleam", ramp({"#6a2a10", "#a04a10", "#d87814", "#f8a41c", "#ffc83c", "#ffdc6c", "#ffec9c", "#fff8cc", "#ffffff"}));
}
inline void leafAt(Put &P, const string &m, V c, V down, V out, F l, F w, int s) { T q = basis(c, down, out); Put L(P.S, P.t * q); P.S.add([l, w](V p) { F u = cl(p.y / l), ww = w * std::sin(u * 2.9f + .22f) * (1 - .35f * u); F z = p.z + .22f * l * (u - .5f) * (u - .5f) * 2 + .25f * ab(p.x); return mx(mx(ab(p.x) - ww, ab(z) - .010f), mx(-p.y, p.y - l)) * .7f; }, {-w * 1.1f, -.01f, -w * .6f - l * .15f}, {w * 1.1f, l * 1.01f, .03f}, P.S.m(m), L.t, [w, s](V p, Surf &u) { u.v += (h1(s, 3) - .5f) * .9f; if (ab(p.x) < w * .12f) u.v += .7f; else if (p.x > 0) u.v -= .8f; }).k = .8f; }
/** `peek`: how he is turned. The hill of leaves behind him at `hc`, half as large as `hr`. */
inline void troll(Scene &S, T t, V hc, V hr) {
  Put P(S, t); int pw = S.m("paintw"), pr = S.m("paintr"), gl = S.m("gleam"), ik = S.m("ink"), hi = S.m("hide2"), bo = S.m("tusk");
  auto eye = [](V p) { F x = ab(p.x) - .235f, y = p.y - .055f - .30f * x; return mx(ab(x) - .118f, ab(y) - .052f - .10f * (x + .05f)); };
  P("hide2", {0, -.05f, 0}, {.9f, .9f, .8f}, [=](V p) { V a{ab(p.x), p.y, p.z}; F d = ell(p, {0, .10f, -.10f}, {.56f, .50f, .52f}); d = smin(d, rbox(p, {0, -.30f, .10f}, {.44f, .20f, .38f}, .14f), .16f); // skull and jaw
      d = smin(d, cap(a, {.05f, .145f, .44f}, {.46f, .30f, .26f}, .085f, .095f), .07f); // the brow, a V
      d = smin(d, ell(a, {.34f, -.10f, .36f}, {.17f, .13f, .13f}), .08f); d = smin(d, ell(p, {0, -.06f, .50f}, {.15f, .13f, .13f}), .06f); d = smin(d, ell(a, {.115f, -.105f, .52f}, {.075f, .062f, .075f}), .04f); // cheek, the flat nose
      d = smin(d, cap(p, {-.30f, -.44f, .40f}, {.30f, -.44f, .40f}, .085f, .085f), .07f); // the lower lip
      d = smax(d, -ell(a, {.235f, .055f, .50f}, {.155f, .085f, .14f}), .05f); d = smax(d, -ell(a, {.075f, -.135f, .60f}, {.030f, .026f, .05f}), .015f);
      F mo = p.y + .285f - .10f * a.x * a.x * 3; d = smax(d, -mx(mx(ab(mo) - .040f, a.x - .40f), .20f - p.z), .02f); return d; },
    [=](V p, Surf &s) { F e = eye(p); if (e < 0 && p.z > .2f) { s.m = gl; F x = ab(p.x) - .235f, q = std::hypot((x + .03f) / .10f, (p.y - .055f - .30f * x) / .05f); s.glow = q < .55f ? 7 : q < .95f ? 4.6f : 3.0f; return; } if (e < .040f && p.z > .2f) { s.m = ik; s.v = -1; return; }
      F mo = p.y + .285f - .10f * p.x * p.x * 3; if (ab(mo) < .046f && ab(p.x) < .41f && p.z > .22f && p.z < .52f) { s.m = ik; s.v = -2; return; }
      // (his paint: white over brow, cheeks and nose's bridge; the brow on his left red; it is worn)
      F w = n3(p * 9, 4), by = p.y - .16f - .26f * ab(p.x); bool brow = by > -.06f && by < .13f && p.z > .12f; bool cheek = p.y < .02f && p.y > -.24f && ab(p.x) > .21f && p.z > .16f; bool chin = p.y < -.40f && ab(p.x) < .20f; if (brow) s.m = p.x > .06f && w > .22f ? pr : p.x <= .06f && w > .14f ? pw : hi; else if (cheek && w > .30f) s.m = pw; else if (chin && w > .42f) s.m = pr; else if (ab(p.x) < .045f && p.y > -.02f && p.y < .16f && w > .3f) s.m = pw; if (n3(p * 17, 6) > .78f) s.v -= 1.1f; });
  // (teeth below; the tusks; ears; antlers with their tines)
  for (int i = 0; i < 6; i++) { F x = -.275f + .11f * i; P.limb("tusk", {{x, -.385f, .435f - .25f * x * x}, {x + .008f, -.262f - .025f * h1(i, 5), .465f - .3f * x * x}}, {.040f, .015f}, .01f, [](V, Surf &s) { s.v += 1.6f; s.noAo = true; }); }
  for (F sd : {-1.f, 1.f}) { P.limb("tusk", {{sd * .37f, -.42f, .34f}, {sd * .50f, -.36f, .47f}, {sd * .575f, -.17f, .50f}, {sd * .565f, .04f, .44f}, {sd * .50f, .19f, .38f}}, {.085f, .088f, .072f, .046f, .012f}, .03f, [bo](V p, Surf &s) { (void)bo; if (fr(p.y * 8 + n3(p * 9, 3) * .5f) < .12f) s.v -= 1.3f; });
    P.limb("hide2", {{sd * .50f, .12f, -.10f}, {sd * .72f, .20f, -.16f}, {sd * .92f, .16f, -.24f}}, {.13f, .10f, .02f}, .06f);
    F g = sd < 0 ? 1.f : .9f; vector<V> A{{sd * .26f, .48f, -.02f}, {sd * .46f, .78f, -.06f}, {sd * .56f, 1.16f * g, -.02f}, {sd * .50f, 1.56f * g, .06f}, {sd * .62f, 1.92f * g, .04f}}; P.limb("tusk", A, {.082f, .070f, .056f, .042f, .010f}, .03f, [](V p, Surf &s) { if (n3({p.x * 14, p.y * 5, p.z * 14}, 7) > .66f) s.v -= 1.2f; });
    P.limb("tusk", {A[1], A[1] + V{sd * .20f, .20f, .14f}, A[1] + V{sd * .24f, .42f, .20f}}, {.050f, .038f, .008f}); P.limb("tusk", {A[2], A[2] + V{sd * .24f, .14f, .06f}, A[2] + V{sd * .36f, .36f, .10f}}, {.044f, .034f, .008f}); P.limb("tusk", {A[3], A[3] + V{-sd * .18f, .16f, .04f}, A[3] + V{-sd * .22f, .34f, .04f}}, {.034f, .026f, .007f}); }
  // (neck, a chest like a boulder, the belly under it; the arm on our left, its fist set on the ground; the hill of leaves over them)
  P("hide2", {.1f, -1.0f, -.7f}, {1.7f, 1.5f, 1.2f}, [](V p) { F d = smin(ell(p, {0, -.35f, -.5f}, {.72f, .55f, .6f}), ell(p, {.05f, -.95f, -.72f}, {1.25f, .70f, .72f}), .3f); d = smin(d, ell(p, {.10f, -1.75f, -.55f}, {1.15f, .95f, .88f}), .3f); d = smin(d, cap(p, {-.05f, -1.1f, -.02f}, {-.42f, -1.0f, -.06f}, .20f, .24f), .16f); return d; }, [](V p, Surf &s) { s.v -= 2.3f + .9f * ss(-1.0f, -2.0f, p.y); if (n3(p * 6, 3) > .72f) s.v -= .9f; if (ab(p.x + .02f) < .02f && p.y < -1.05f) s.v -= 1.3f; });
  P.limb("hide2", {{-1.05f, -.80f, -.55f}, {-1.42f, -1.35f, -.30f}, {-1.38f, -1.62f, -.18f}}, {.44f, .36f, .33f}, .12f, [](V p, Surf &s) { s.v -= 1.7f; if (n3(p * 7, 5) > .72f) s.v -= 1.1f; }); P.limb("hide2", {{-1.38f, -1.60f, -.18f}, {-1.16f, -2.15f, .22f}, {-1.10f, -2.42f, .32f}}, {.34f, .30f, .24f}, .1f, [bo, pw](V p, Surf &s) { s.v -= 2.0f; F u = p.y + 1.95f; if (ab(u) < .16f && fr(u / .105f) < .55f) { s.m = pw; } if (n3(p * 7, 6) > .74f) s.v -= 1.1f; });
  for (int i = 0; i < 4; i++) { F x = -1.36f + .16f * i; P.limb("hide2", {{x, -2.44f, .44f}, {x + .01f, -2.52f, .62f}, {x + .02f, -2.68f, .60f}}, {.115f, .108f, .09f}, .03f); }
  // (his cloak: autumn leaves in clumps, over his back and down both shoulders; gold where the sun is, crimson and violet away from it)
  auto mane = [&](V hc, V hr, int n, int s, F sun0) {
    P("leafr", hc, hr * 1.1f, [=](V p) { return (ell(p, hc, hr * .93f) - .10f * n3(p * 2.6f, 3)) * .8f; }, [](V, Surf &s) { s.v -= 3.2f; });
    for (int i = 0; i < n; i++) { F a = h1(i, 81 + s) * TAU, z = h1(i, 82 + s) * 2 - 1, r = std::sqrt(1 - z * z); V o{r * std::cos(a), z, r * std::sin(a)}; if (o.z < -.15f) continue; V c = hc + o * hr, g = nrm({o.x / hr.x, o.y / hr.y, o.z / hr.z}); F lump = n3(c * 2.1f, 91); if (lump < .30f) continue; V dn = nrm(V{0, -1, 0} + V{(h1(i, 83 + s) - .5f) * 1.7f, (h1(i, 84 + s) - .5f) * .9f, .3f} + g * .55f); F sun = -.55f * o.x + .55f * o.y + .25f * o.z + sun0, q = .44f + .36f * sun + (n3(c * 1.3f, 85) - .5f) * .9f + (h1(i, 86 + s) - .5f) * .12f; const char *m = q < .40f ? "leafr" : q < .64f ? "leafo" : q < .94f ? "leafg" : "leafy"; leafAt(P, m, c + g * (.02f + .24f * (lump - .3f) + .07f * h1(i, 87 + s)), dn, nrm(g * .55f + V{(h1(i, 92 + s) - .5f) * .9f, .25f + (h1(i, 93 + s) - .5f) * .8f, .85f}), .30f + .13f * h1(i, 88 + s), .125f + .045f * h1(i, 89 + s), i); }
  };
  mane(hc, hr, 1900, 0, 0); mane({-1.10f, -.72f, -.42f}, {.66f, .60f, .62f}, 620, 200, -.12f); mane({1.02f, -.62f, -.45f}, {.70f, .60f, .60f}, 420, 300, -.55f);
}
/** His hand round something upright at `c` (radius r), seen from in front: three thick fingers and their nails come round its left side. */
inline void trollGrip(Put &P, V c, F r) { for (int i = 0; i < 4; i++) { F y = c.y + .30f - .19f * i, k = i == 0 || i == 3 ? .88f : 1; vector<V> q; for (int j = 0; j < 4; j++) { F a = (-100 + 42 * j * k) * D2R; q.push_back({c.x + std::sin(a) * (r + .06f), y - .03f * j, c.z + std::cos(a) * (r + .06f)}); } P.limb("hide2", q, {.115f, .108f, .098f, .085f}, .02f, [](V p, Surf &s) { if (n3(p * 14, 3) > .74f) s.v -= 1; }); V e = q[3]; F a = (-100 + 42 * 3 * k + 24) * D2R; P.limb("tusk", {e + V{0, 0, .03f}, {c.x + std::sin(a) * (r + .10f), y - .12f, c.z + std::cos(a) * (r + .10f)}}, {.062f, .014f}); } }
