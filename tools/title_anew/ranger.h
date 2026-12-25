// THE RANGER, LARGE (his approved picture: godot/assets/heroes/ranger_anew*): sea-green cap with a feather, brown beard, tan skin, leaf-green coat, rose
// neckerchief, sea-green cape, indigo breeches, brown boots. Here he lies back on his loot, one leg over the other, a coin held up to the light.
#pragma once
#include "kit.h"
inline void rangerInks(Scene &S) {
  auto fl = [&](const char *n, F f, F j, F st) { Stuff &q = S.M[S.m(n)]; q.facet = f; q.jit = j; q.step = st; q.tint = .42f; };
  S.stuff("cap", ramp({"#120f2c", "#143a4a", "#134c74", "#187080", "#26a6a6", "#36b0ac", "#5cd0bc", "#8ee6cc", "#c8fbe8"})); fl("cap", .05f, .3f, 1.2f);
  S.stuff("cape", ramp({"#101638", "#12284a", "#143a5a", "#164e66", "#18707e", "#2a8f92", "#4ab4a8", "#7cd4b8", "#c4f2d4"})); fl("cape", .07f, .3f, 1.25f);
  S.stuff("leaf", ramp({"#12203a", "#173a30", "#185a44", "#258242", "#3a9844", "#58b048", "#94d05a", "#c4e87c", "#eefab4"})); fl("leaf", .055f, .3f, 1.25f);
  S.stuff("rose", ramp({"#2a1640", "#5f1c54", "#8c2a5a", "#b83c66", "#dc5478", "#f07488", "#ff9a98", "#ffc4b4", "#ffe8dc"})); fl("rose", .04f, .3f, 1.2f);
  S.stuff("skin", ramp({"#2a1434", "#4c2140", "#7a3a48", "#a85a50", "#cc7e60", "#e29a72", "#f4b88a", "#ffd4a8", "#fff0d0"})); fl("skin", .04f, .16f, 1.05f); S.M[S.m("skin")].tint = .25f;
  S.stuff("hair", ramp({"#1c0f22", "#2e1830", "#412146", "#5a2f3c", "#74443a", "#8e5a42", "#ac7850", "#cc9c6c", "#ecc896"})); fl("hair", .03f, .35f, 1.2f);
  S.stuff("breech", ramp({"#110f30", "#1b1a4a", "#262a62", "#342d8c", "#4a46a4", "#6460b8", "#847ccc", "#aaa4e0", "#d8d4f4"})); fl("breech", .07f, .3f, 1.3f);
  S.stuff("boot", ramp({"#180c26", "#2a1640", "#412146", "#5f2c54", "#7a3c50", "#925252", "#b06c5c", "#cc8a72", "#ecb898"})); fl("boot", .06f, .3f, 1.25f);
  S.stuff("bow", ramp({"#120f2c", "#1b1a4a", "#2a2866", "#43408a", "#5652b0", "#6e6cd0", "#8e90e6", "#b8bcf4", "#ecf0ff"}), .3f); fl("bow", .05f, .2f, 1.2f);
  S.stuff("gold", ramp({"#2c1230", "#54202e", "#84382a", "#b05c28", "#d8882c", "#f4b440", "#ffd868", "#fff0a4", "#fffdea"}), .6f); fl("gold", .05f, .2f, 1.1f); S.M[S.m("gold")].tint = .4f;
}
/** A boot, soft, its top turned down; the foot from the ankle to the toe, its sole `up`side told. */
inline void rgBoot(Put &P, V kn, V an, V to, V up) {
  P.limb("boot", {mix(kn, an, .32f), mix(kn, an, .62f), an}, {.066f, .064f, .050f}, .02f, [=](V p, Surf &s) { F t; along(p, kn, an, t); if (fr(t * 9 + n3(p * 14, 2) * 1.2f) < .16f && t > .5f) s.v -= 1.4f; });
  { T q = basis(mix(kn, an, .30f), kn - an, {0, 0, 1}); Put R(P.S, P.t * q); R("strap", {0, 0, 0}, {.12f, .07f, .12f}, [](V p) { F r = .072f + .18f * mx(0, p.y + .02f), o = std::hypot(p.x, p.z) - r; return mx(ab(o) - .010f, ab(p.y) - .034f); }, [](V p, Surf &s) { if (ab(ab(p.y) - .026f) < .005f) s.v -= 1; }); }
  { V f = nrm(to - an); T q = basis(an, f, up); Put R(P.S, P.t * q); F l = len(to - an); // (its y to the toe, its z out of the instep)
    R("boot", {0, l * .45f, 0}, {.1f, l * .8f, .12f}, [l](V p) { F u = cl((p.y + .06f) / (l + .06f)); F w = mix(.046f, .050f, std::sin(u * 3.1f)), h = mix(.058f, .034f, ss(.1f, 1, u)); F d = ell(p, {0, l * .42f, -.004f}, {w * 1.25f, l * .66f, h * 1.5f}); d = smin(d, sph(p, {0, .0f, 0}, .052f), .05f); return mx(d, -.052f - p.z); }, [](V p, Surf &s) { if (p.z < -.034f) s.v -= 1.9f; if (ab(p.y - .055f + p.z * .4f) < .006f) s.v -= 1.2f; });
    R("strap", {0, l * .45f, -.055f}, {.1f, l * .8f, .04f}, [l](V p) { F u = cl((p.y + .06f) / (l + .1f)); F w = u < .3f ? .040f : mix(.036f, .050f, std::sin((u - .3f) / .7f * 3.1f)); return mx(ab(p.z + .055f) - .010f, ab(p.x) - w, ab(p.y - l * .43f) - l * .62f); }, [](V p, Surf &s) { if (p.z < -.06f && fr(p.y * 22) < .3f) s.v -= 1; }); }
}
/** His head, looking along -x of its own place; up is y; his left is +z. The eyes and brow are drawn on it. */
inline void rgHead(Put &P0, T h) {
  Put P(P0.S, P0.t * h);
  // (skull, cheek, nose, brow, ear)
  P("skin", {-.02f, -.01f, 0}, {.17f, .19f, .13f}, [](V p) {
    F d = ell(p, {.015f, .035f, 0}, {.112f, .112f, .092f}); d = smin(d, ell(p, {-.040f, -.040f, 0}, {.070f, .080f, .070f}), .04f);
    d = smin(d, cap(p, {-.100f, .036f, 0}, {-.150f, -.020f, 0}, .013f, .021f), .016f); // the nose
    d = smin(d, ell(p, {-.140f, -.028f, .0f}, {.016f, .013f, .026f}), .010f);
    d = smin(d, cap(p, {-.094f, .046f, -.050f}, {-.094f, .046f, .050f}, .018f, .018f), .018f); // brow
    d = smax(d, -ell(p, {-.118f, .020f, .044f}, {.022f, .016f, .022f}), .010f); d = smax(d, -ell(p, {-.118f, .020f, -.044f}, {.022f, .016f, .022f}), .010f);
    d = smin(d, ell(p, {-.082f, -.012f, .052f}, {.028f, .022f, .020f}), .014f); // cheek
    return d; },
    [](V p, Surf &s) { // (told where he looks: his near eye, half shut, its lid, its brow)
      if (p.z > 0) { F u = p.x + .094f, v = p.y - .018f; if (ab(u) < .021f && ab(v + u * .1f) < .0065f) { s.v = -2.6f; s.edge = 0; if (u < -.004f && v > -.002f && u > -.014f) { s.v = 1.8f; } } else if (ab(u + .002f) < .026f && v > .006f && v < .017f) s.v += .5f; }
      if (p.x < -.07f && p.y < -.052f && p.y > -.060f) s.v -= 1.6f; });
  P("hair", {-.02f, -.03f, 0}, {.17f, .19f, .13f}, [](V p) { // beard and moustache, close and full, a short point; side of the hair
    F lock = .006f * std::sin(p.x * 90 + p.y * 30) + .005f * std::sin(p.z * 80 + p.y * 60);
    F d = ell(p, {-.052f, -.098f, 0}, {.066f, .064f, .066f}); d = smin(d, cap(p, {-.078f, -.120f, 0}, {-.104f, -.172f, 0}, .042f, .012f), .03f);
    d = smin(d, cap(p, {-.120f, -.052f, .006f}, {-.092f, -.068f, .054f}, .016f, .012f), .012f); d = smin(d, cap(p, {-.120f, -.052f, -.006f}, {-.092f, -.068f, -.054f}, .016f, .012f), .012f);
    d = smin(d, cap(p, {-.012f, .05f, .080f}, {-.020f, -.070f, .070f}, .022f, .024f), .03f); d = smin(d, cap(p, {-.012f, .05f, -.080f}, {-.020f, -.070f, -.070f}, .022f, .024f), .03f);
    d = smin(d, ell(p, {.060f, .000f, 0}, {.080f, .105f, .092f}), .03f);
    d = smax(d, -ell(p, {-.128f, -.082f, 0}, {.024f, .0085f, .030f}), .004f); // (where he smiles)
    return d - lock * .8f; }, [](V p, Surf &s) { if (fr(p.x * 13 + p.y * 7 + std::sin(p.y * 40) * .2f) < .24f) s.v -= 1.2f; });
  P("hair", {-.10f, .052f, .045f}, {.05f, .03f, .06f}, [](V p) { return cap(p, {-.112f, .050f, .018f}, {-.088f, .058f, .074f}, .0095f, .007f); });
  P("hair", {-.10f, .052f, -.045f}, {.05f, .03f, .06f}, [](V p) { return cap(p, {-.112f, .050f, -.018f}, {-.088f, .058f, -.074f}, .0095f, .007f); });
  P("skin", {.02f, .0f, .09f}, {.05f, .06f, .05f}, [](V p) { F d = ell(p, {.018f, .0f, .094f}, {.022f, .034f, .012f}); return smax(d, -ell(p, {.012f, .002f, .104f}, {.010f, .018f, .010f}), .006f); });
  // THE CAP: a band, over it a wide soft crown that sinks to the back and to us; the feather
  P("cap", {.03f, .10f, 0}, {.17f, .07f, .16f}, [](V p) { V q = rz(p - V{.012f, .088f, 0}, .10f); F r = std::hypot(q.x, q.z * 1.16f) - .122f; return std::hypot(mx(ab(r) - .006f, 0), mx(ab(q.y) - .020f, 0)) - .008f; }, [](V p, Surf &s) { V q = rz(p - V{.012f, .088f, 0}, .10f); if (q.y < -.012f) s.v -= 1.4f; });
  P("cap", {.06f, .15f, .02f}, {.27f, .13f, .24f}, [](V p) { V q = rz(p - V{.052f, .148f, .018f}, .20f); F an = std::atan2(q.z, q.x); F r = 1 + .035f * std::sin(an * 5 + 1) + .02f * std::sin(an * 9); F d = ell(q, {0, 0, 0}, {.192f * r, .062f, .168f * r}); d = smin(d, ell(q, {.10f, -.035f, .03f}, {.095f, .05f, .10f}), .05f); return d; },
    [](V p, Surf &s) { V q = rz(p - V{.052f, .148f, .018f}, .20f); F an = std::atan2(q.z, q.x), r = std::hypot(q.x, q.z); if (r > .05f && fr(an * 1.6f + .3f) < .10f) s.v -= 1.3f; if (std::hypot(q.x + .01f, q.z) < .016f && q.y > 0) s.v -= 1.6f; });
  { Strip f = strip({{.00f, .125f, .13f}, {.11f, .20f, .19f}, {.25f, .24f, .20f}, {.38f, .20f, .17f}}, {{-.3f, 1, .1f}, {-.5f, 1, 0}, {.1f, 1, 0}}, [](F t) { return .030f * std::sin(cl(t * 1.02f) * 3.05f + .1f) + .004f; }, .004f, nullptr, 16);
    cloth(P, "cape", f, [f](V p, Surf &s) { F u, t; stripD(f, p, &u, &t); if (ab(u) < .16f) s.v += 2.6f; else if (fr(t * 11 + ab(u) * .9f) < .28f) s.v -= 1.6f; else s.v += 1; }); }
}
/** Lying back: his seat is at 0, he faces -x, his left is toward us (+z). `coin`: where the coin is given back (in his place). */
inline V rangerRests(Scene &S, T t) {
  Put P(S, t);
  V hipN{0, .02f, .085f}, hipF{0, .02f, -.085f}, knF{-.315f, .325f, -.075f}, anF{-.505f, -.045f, -.055f}, knN{-.325f, .425f, .055f}, anN{-.675f, .215f, .115f}, shN{.285f, .515f, .165f}, shF{.300f, .505f, -.165f}, nk{.325f, .580f, 0}, hd{.300f, .772f, .0f};
  V haN{-.165f, .815f, .235f}, elN = bend(shN, haN, .30f, .29f, {-.1f, -1, .35f}), haF{.455f, .735f, -.115f}, elF{.690f, .800f, -.190f};
  // THE CAPE under him, over what he leans on
  cloth(P, "cape", strip({{.36f, .60f, -.02f}, {.50f, .40f, .0f}, {.52f, .12f, .05f}, {.50f, -.10f, .16f}, {.42f, -.26f, .32f}}, {{0, .1f, 1}, {.1f, 0, 1}, {.5f, 0, 1}, {1, 0, .7f}}, [](F t) { return mix(.17f, .34f, t); }, .008f, [](F u, F t) { return .030f * std::sin(u * 7 + t * 4) * (.25f + t); }, 24), [](V, Surf &) {});
  // far leg, far arm
  P.limb("breech", {hipF, mix(hipF, knF, .5f), knF, mix(knF, anF, .35f)}, {.098f, .090f, .070f, .062f}, .04f); rgBoot(P, knF, anF, {-.685f, -.075f, -.045f}, {0, 1, 0});
  P.limb("leaf", {shF, elF}, {.070f, .058f}, .02f); P.limb("skin", {mix(shF, elF, .72f), elF, haF}, {.050f, .044f, .032f}, .02f); hand(P, "skin", haF, {-.8f, .2f, .5f}, {.4f, 1, -.3f}, -1, {}, 1.15f);
  // THE BODY: coat, laced in front, belt, its skirt in leaf points
  P("leaf", {.15f, .28f, 0}, {.34f, .42f, .27f}, [](V p) { V a{.015f, .02f, 0}, b{.175f, .27f, 0}, c{.295f, .47f, 0}; F t1, t2; F d1 = along(p, a, b, t1), d2 = along(p, b, c, t2); (void)d1; (void)d2; auto slab = [&](V q, V u, F w, F dp, F h) { V o = p - q; V ax = nrm(u), fw{-ax.y, ax.x, 0}; F y = dot(o, ax), f = dot(o, fw); return (std::pow(std::pow(ab(o.z) / w, 2.3f) + std::pow(ab(f) / dp, 2.3f) + std::pow(ab(y) / h, 4.f), 1 / 2.3f) - 1) * mn(dp, w) * .8f; };
      F d = slab({.055f, .085f, 0}, {.55f, .85f, 0}, .150f, .122f, .155f); d = smin(d, slab({.225f, .365f, 0}, {.52f, .87f, 0}, .188f, .140f, .195f), .06f); F an = std::atan2(p.z, p.x); (void)an; return d - .006f * std::sin(p.y * 24 + p.z * 11 + p.x * 9); },
    [](V p, Surf &s) { V o = p - V{.225f, .365f, 0}; F f = dot(o, V{-.87f, .52f, 0}), y = dot(o, V{.52f, .87f, 0}); if (f > .05f && ab(p.z - .01f) < .008f && y > -.2f) s.v -= 1.8f; if (f > .06f && ab(p.z - .01f) < .034f && fr(y * 15) < .22f && y > -.1f) { s.v += 1.7f; } });
  P("strap", {.03f, .05f, 0}, {.22f, .2f, .22f}, [](V p) { V o = p - V{.035f, .055f, 0}; V ax = nrm({.55f, .85f, 0}), fw{-ax.y, ax.x, 0}; F y = dot(o, ax), f = dot(o, fw), r = std::pow(std::pow(ab(p.z) / .158f, 2.3f) + std::pow(ab(f) / .130f, 2.3f), 1 / 2.3f); return mx(ab((r - 1) * .12f) - .009f, ab(y) - .022f); }, [](V p, Surf &s) { if (p.x < -.05f && ab(p.z - .02f) < .026f) { s.m = -3; s.v = 1; } });
  P("leaf", {-.06f, .12f, 0}, {.30f, .30f, .28f}, [](V p) { V u = nrm({-.60f, .76f, 0}); F y = dot(p, u), an = std::atan2(p.z, p.x * .76f + p.y * .60f); F nt = ab(fr(an * 1.45f + .2f) - .5f) * 2; F d = smin(cap(p, {.05f, .07f, .03f}, {-.13f, .20f, .075f}, .150f, .134f), cap(p, {.05f, .07f, -.03f}, {-.13f, .17f, -.075f}, .150f, .126f), .05f); d += .008f * std::sin(an * 9); return mx(d, y - .295f + .075f * nt); }, [](V p, Surf &s) { F an = std::atan2(p.z, p.x * .76f + p.y * .60f); if (fr(an * 1.45f + .2f) < .10f) s.v -= 1.5f; });
  // near leg over it
  P.limb("breech", {hipN, mix(hipN, knN, .5f), knN, mix(knN, anN, .36f)}, {.105f, .096f, .074f, .064f}, .04f, [=](V p, Surf &s) { if (sph(p, mix(hipN, knN, .72f) + V{0, -.0f, .08f}, .034f) < 0) { s.v += 1.3f; } }); rgBoot(P, knN, anN, {-.800f, .345f, .150f}, {.55f, .8f, .1f});
  // THE ROSE CLOTH at his neck
  P("rose", {.30f, .575f, 0}, {.17f, .12f, .17f}, [](V p) { V q = rz(p - V{.310f, .578f, 0}, .42f); F r = std::hypot(q.x, q.z) - .083f, d = std::hypot(r, q.y * .85f) - .032f; F a = std::atan2(q.z, q.x); return d - .006f * std::sin(a * 7 + q.y * 40); }, [](V p, Surf &s) { if (fr(std::atan2(p.z, p.x - .31f) * 1.9f + p.y * 9) < .15f) s.v -= 1.2f; });
  P("rose", {.20f, .50f, .03f}, {.1f, .1f, .08f}, [](V p) { return mn(cap(p, {.232f, .535f, .02f}, {.155f, .465f, .05f}, .022f, .010f), cap(p, {.232f, .535f, .02f}, {.190f, .440f, .02f}, .020f, .009f)); });
  // THE HEAD, back against his own hand, chin up, eyes on the coin
  rgHead(P, at(hd, 1.12f) * turn(0, 20, -15));
  // THE NEAR ARM, the coin between thumb and finger
  P.limb("leaf", {shN + V{.01f, -.01f, -.02f}, mix(shN, elN, .55f), mix(shN, elN, .92f)}, {.082f, .070f, .066f}, .03f, [](V p, Surf &s) { if (fr(p.y * 11 + p.x * 9 + std::sin(p.z * 20) * .2f) < .15f) s.v -= 1.3f; });
  { V a = mix(shN, elN, .90f), d = nrm(elN - shN); T q = basis(a, d, {0, 0, 1}); Put R(P.S, P.t * q); R("cape", {0, 0, 0}, {.1f, .05f, .1f}, [](V p) { F o = std::hypot(p.x, p.z) - .066f; return std::hypot(mx(ab(o) - .004f, 0), mx(ab(p.y) - .016f, 0)) - .008f; }); }
  P.limb("skin", {mix(shN, elN, .86f), elN, mix(elN, haN, .32f), haN}, {.052f, .047f, .050f, .031f}, .02f);
  { V fo = nrm(haN - elN); T q = basis(mix(elN, haN, .70f), fo, {0, 0, 1}); Put R(P.S, P.t * q); R("strap", {0, 0, 0}, {.09f, .1f, .09f}, [](V p) { F r = mix(.050f, .040f, cl((p.y + .07f) / .14f)), o = std::hypot(p.x, p.z) - r; return mx(ab(o) - .008f, ab(p.y) - .062f); }, [](V p, Surf &s) { if (ab(ab(p.y) - .050f) < .005f) s.v -= 1.2f; if (ab(p.x) < .02f && p.z > 0 && fr(p.y * 34) < .4f) s.v += 1.6f; }); }
  Hand h; h.c[0] = .50f; h.c[1] = .66f; h.c[2] = .78f; h.c[3] = .84f; h.thumb = .20f; h.thOut = .35f; h.spread = .16f; V w = haN, way{-.42f, .90f, .02f}, back{.80f, .34f, .50f}; hand(P, "skin", w, way, back, 1, h, 1.22f);
  V co = haN + V{-.118f, .155f, .012f}; return t.out(co);
}
