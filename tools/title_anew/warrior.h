// THE WARRIOR, LARGE (his approved picture: godot/assets/heroes/warrior-anew*): beaked helm with its low crest and point, round shoulder plates, red coat in
// pointed strips, wine-red scarf, mail sleeves, brown cuffs, a pouch, his great sword with its cyan blade. He faces +z; his left is +x.
#pragma once
#include "scene.h"
#include "kit.h"
#include "life.h"

struct Skel { V hip{0, .93f, 0}, waist{0, 1.08f, 0}, chest{0, 1.32f, 0}, neck{0, 1.49f, 0}, head{0, 1.665f, .015f}; V shL{.215f, 1.435f, 0}, elL, haL, shR{-.215f, 1.435f, 0}, elR, haR; V hiL{.10f, .90f, 0}, knL, anL, toL, hiR{-.10f, .90f, 0}, knR, anR, toR; };

/** A plate boot, greave and thigh. */
inline void warLeg(Put &P, V hi, V kn, V an, V to, V front) {
  P.limb("mail", {hi, kn, an}, {.088f, .062f, .05f}, .02f);
  // (thigh plate, open behind)
  { V d = nrm(kn - hi); T q = basis(mix(hi, kn, .5f), hi - kn, front); F l = len(kn - hi) * .5f; Put R(P.S, P.t * q); (void)d;
    R("plate", {0, 0, 0}, {.16f, l + .1f, .16f}, [l](V p) { F r = mix(.076f, .098f, (p.y + l) / (2 * l)); F o = std::hypot(p.x, p.z * 1.04f) - r; F d = mx(o, -(o + .016f)); d = mx(d, ab(p.y) - l * .72f, -p.z - .035f); F rim = mx(ab(o + .002f) - .012f, ab(ab(p.y) - l * .69f) - .012f, -p.z - .035f); return mn(d, rim); }, [l](V p, Surf &s) { F a = std::atan2(p.x, p.z); if (ab(a) < .07f) s.v += .8f; if (ab(ab(p.y) - l * .56f) < .006f) s.v -= 1.6f; (void)a; }); }
  // (the knee: a cup and its wing)
  { T q = basis(kn, hi - an, front); Put R(P.S, P.t * q); R("plate", {0, 0, .02f}, {.13f, .12f, .13f}, [](V p) { F d = ell(p, {0, 0, .022f}, {.076f, .07f, .07f}); d = mx(d, -p.z + .0f); F w = mx(ell(p, {.0f, 0, .0f}, {.105f, .05f, .05f}), ab(p.z - .005f) - .018f); return mn(d, w); }, [](V p, Surf &s) { if (ab(p.y) < .008f) s.v += .7f; }); }
  // (greave)
  { T q = basis(mix(kn, an, .5f), kn - an, front); F l = len(kn - an) * .5f; Put R(P.S, P.t * q);
    R("plate", {0, 0, 0}, {.14f, l + .06f, .14f}, [l](V p) { F u = (p.y + l) / (2 * l); F r = .056f + .030f * std::sin(cl(u * 1.05f) * 2.5f), o = std::hypot(p.x, p.z + (p.z < 0 ? -.012f * std::sin(u * 3) : 0)) - r; F d = mx(o, -(o + .02f)); d = mx(d, p.y - l * .80f, -l * .93f - p.y); F rm = mx(ab(o) - .011f, ab(p.y - l * .77f) - .012f); F rb = mx(ab(o) - .011f, ab(p.y + l * .88f) - .012f); return mn(d, mn(rm, rb)); }, [](V p, Surf &s) { F a = std::atan2(p.z, p.x); if (ab(a) < .05f || ab(ab(a) - PI) < .05f) s.v -= 1.7f; if (p.z > 0 && ab(p.x) < .006f) s.v += .9f; });
    // (the strap and buckle behind)
    R("strap", {0, 0, 0}, {.13f, .05f, .13f}, [](V p) { F o = std::hypot(p.x, p.z) - .083f; return mx(ab(o) - .009f, ab(p.y - .01f) - .016f); }); }
  // (the shoe of plates)
  { V f = nrm(to - an); f.y = 0; f = nrm(f); T q; q.b = {0, 1, 0}; q.c = f; q.a = cross(q.b, q.c); q.t = {an.x, 0, an.z}; Put R(P.S, P.t * q); F ay = an.y; (void)ay;
    R("plate", {0, .07f, .06f}, {.11f, .1f, .24f}, [](V p) { F u = cl((p.z + .08f) / .30f), w = mix(.052f, .058f, std::sin(u * 3.14f)) * (u > .75f ? 1 - (u - .75f) * 1.6f : 1), h = mix(.105f, .05f, ss(.1f, .95f, u)); V a = p; F d = smax(ab(a.x) - w, mx(a.y - h, .004f - a.y), .035f); d = smax(d, mx(p.z - .225f, -.082f - p.z), .04f); F la = fr((p.z - .015f) / .046f); return d - (p.z > .015f && p.z < .20f ? .006f * (1 - la) : 0); }, [](V p, Surf &s) { if (p.z > .012f && p.z < .20f && fr((p.z - .015f) / .046f) < .16f) s.v -= 1.5f; if (p.y < .02f) s.v -= 1.2f; }); }
}
/** Mail sleeve, elbow cup, forearm plate, brown cuff. */
inline void warArm(Put &P, V sh, V el, V ha, V back) {
  P.limb("mail", {sh, el, mix(el, ha, .8f)}, {.072f, .056f, .046f}, .02f, [](V p, Surf &s) { if (fr(p.y * 34 + .5f * std::floor(p.x * 40)) < .3f) s.v -= .8f; });
  { T q = basis(el, sh - ha, back); Put R(P.S, P.t * q); R("plate", {0, 0, 0}, {.12f, .12f, .12f}, [](V p) { F d = ell(p, {0, 0, .008f}, {.074f, .068f, .076f}); F w = mx(ab(ell(p, {0, 0, .0f}, {.095f, .05f, .09f})) - .006f, ab(p.y) - .012f); return mn(mx(d, -p.z - .02f), w); }, [](V p, Surf &s) { if (ab(p.y) < .007f) s.v += .8f; }); }
  { T q = basis(mix(el, ha, .52f), ha - el, back); F l = len(ha - el) * .5f; Put R(P.S, P.t * q); R("plate", {0, 0, 0}, {.12f, l + .04f, .12f}, [l](V p) { F u = (p.y + l) / (2 * l), r = mix(.070f, .052f, u) + .006f * std::sin(u * 3), o = std::hypot(p.x, p.z) - r; F d = mx(ab(o) - .008f, ab(p.y + .02f) - l * .62f); return mn(d, mx(ab(o - .004f) - .010f, ab(p.y + .02f + l * .58f) - .010f)); }, [](V p, Surf &s) { if (ab(p.x) < .006f && p.z > 0) s.v += .8f; F a = ab(std::atan2(p.z, p.x)); if (a < .06f || a > PI - .06f) s.v -= 1.6f; });
    R("strap", {0, l * .74f, 0}, {.12f, .1f, .12f}, [l](V p) { F y = p.y - l * .72f, r = .058f + .22f * mx(0, -y - .0f) * .6f, o = std::hypot(p.x, p.z) - r; return mx(ab(o) - .012f, ab(y) - .055f); }, [l](V p, Surf &s) { F y = p.y - l * .72f; if (ab(ab(y) - .042f) < .006f) s.v -= 1.5f; if (fr(std::atan2(p.x, p.z) * 5.1f) < .14f && ab(y) < .036f) s.v -= .9f; }); }
}
/** A shoulder: three plates one over the other, the topmost the greatest. */
inline void warShoulder(Put &P, V sh, V out, V up) {
  T q = basis(sh, up, out); Put R(P.S, P.t * q); // (its z out from the body)
  for (int i = 0; i < 3; i++) { F y = .045f - .052f * i, r = .142f - .012f * i; R("plate", {0, 0, .03f}, {.2f, .2f, .2f}, [=](V p) { F o = ell(p, {0, .012f - .02f * i, .022f + .004f * i}, {r, r * .96f, r * .92f}); F d = mx(ab(o + .006f) - .007f, y - .05f - p.y, p.y - (i ? y + .03f : 1.f)); d = mx(d, -p.z - .055f); F rim = mx(ab(o) - .010f, ab(p.y - y + .045f) - .009f, -p.z - .055f); return mn(d, rim); }, [=](V p, Surf &s) { if (!i && ab(p.x) < .006f && p.y > 0) s.v += .5f; F a = std::atan2(p.x, p.z); if (ab(p.y - y + .024f) < .008f && ab(ab(a) - .9f) < .05f) s.v += 1.5f; if (n3(p * 26, 3) > .74f) s.v -= .8f; }); }
}
/** His helm: a dome drawn up to a low point, a crest over it, a long beak of a visor on pivots, breaths cut in it, rivets along the foot. */
inline void warHelm(Put &P, V c, T look) {
  T q = look; q.t = c; Put R(P.S, P.t * q);
  auto dome = [](V p) { F e = ell(p, {0, .0f, -.005f}, {.121f, .150f, .140f}); F tip = cap(p, {0, .10f, -.03f}, {0, .183f, -.052f}, .075f, .012f); F d = smin(e, tip, .05f); return mx(d, -.125f - p.y); };
  R("plate", {0, .02f, 0}, {.17f, .22f, .19f}, [=](V p) { F d = dome(p); F cr = mx(d - .011f, ab(p.x) - .007f, -p.y - .06f); d = mn(d, cr); F neck = mx(ab(std::hypot(p.x * 1.08f, (p.z + .02f) * .96f) - .120f - mx(0, -p.y - .115f) * .75f) - .009f, ab(p.y + .138f) - .035f); return mn(d, neck); },
    [=](V p, Surf &s) { if (p.y > -.12f && ab(p.x) > .011f && ab(p.x) < .02f) s.v -= .9f; if (ab(p.x) < .008f) s.v += .9f; if (p.y < -.095f && p.y > -.112f) s.v -= 1.5f; if (p.y < -.118f && p.y > -.133f && fr(std::atan2(p.x, p.z) * 3.2f) < .26f) s.v += 1.4f; F g = p.x * .7f + p.y; if (p.z < 0 && ab(g - .035f) < .0035f && p.x > .02f) s.v -= 1.3f; });
  // (the visor: a beak)
  R("plate", {0, -.02f, .15f}, {.16f, .15f, .22f}, [](V p) { V a{0, -.005f, .045f}, b{0, -.062f, .285f}; F t; along(p, a, b, t); V m = mix(a, b, t); F w = mix(.118f, .012f, std::pow(t, .8f)), h = mix(.098f, .012f, std::pow(t, .75f)); V o = p - m; F d = (std::pow(std::pow(ab(o.x) / w, 1.5f) + std::pow(ab(o.y) / h, 1.5f), 1 / 1.5f) - 1) * mn(w, h) * .8f; d = mx(d, p.z - .285f, .03f - p.z); return d; },
    [](V p, Surf &s) { F sl = p.y - .030f + (p.z - .1f) * .12f; if (ab(sl) < .009f && p.z < .165f && ab(p.x) > .012f) { s.m = -1; s.v = -9; } if (p.y < -.01f && p.z > .13f && p.z < .23f && fr((p.z - .13f) / .032f) < .32f && fr((p.y + .01f) / .03f) < .4f) s.v -= 2.6f; if (ab(p.x) < .008f) s.v += 1; });
}
inline void warSword(Put &P, V hilt, V tip, V face, F glow = 0) {
  T q = basis(hilt, tip - hilt, face); F L = len(tip - hilt); Put R(P.S, P.t * q); // (y runs to the point; its flat looks along z)
  R("blade", {0, L * .6f, 0}, {.12f, L * .6f, .04f}, [L](V p) { F w = .048f - .008f * (p.y / L), tp = (L - p.y) * .55f; w = mn(w, tp); F d = mx((ab(p.x) + ab(p.z) * 3.2f - w) * .30f * 1.0f, .235f - p.y); return mx(d, p.y - L); },
    [L, glow](V p, Surf &s) { F w = mn(.048f - .008f * (p.y / L), (L - p.y) * .55f), u = ab(p.x); s.gk = 2; if (u < .0095f && p.y < L - .13f && p.y > .27f) { s.glow = 2.2f; } else if (u > w - .017f) s.glow = p.x > 0 ? 8 : 6.6f; else s.glow = (p.x > 0 ? 5.4f : 4.4f) + glow; }).bold = 1.3f;
  R("plate", {0, .2f, 0}, {.17f, .06f, .05f}, [](V p) { F y = p.y - .215f + .35f * p.x * p.x / .15f; return mx(cbox({p.x, y, p.z}, {0, 0, 0}, {.135f - .0f, .016f, .02f}, .008f), -1.f); });
  R("strap", {0, .1f, 0}, {.05f, .13f, .05f}, [](V p) { return cyl(p, {0, 0, 0}, .018f + .003f * std::sin(p.y * 130), .015f, .205f); }, [](V p, Surf &s) { if (fr(p.y * 24 + p.x * 9) < .35f) s.v -= 1.6f; });
  R("plate", {0, 0, 0}, {.06f, .06f, .06f}, [](V p) { return ell(p, {0, -.006f, 0}, {.032f, .028f, .024f}); });
}
/** From behind, before the light, a fist on his hip; scarf and strips are drawn to where it comes from.
 *  He is alive (life.h): `load` his weight goes over onto his right foot, hips first, then breast and head, the left knee gives; `bre` his breath; `up` he looks up.
 *  Its parts, for pictures of their own: "legs", "skirt", "upper", "scarf". */
inline void warriorBefore(Scene &S, T t) {
  const Life &A = LIFE; const F Lo = A.load; const V hp{-.056f * Lo, -.004f * std::sin(Lo * PI), 0}, cs{-.030f * Lo, .013f * A.bre, -.016f * A.up}, nc{-.022f * Lo, .013f * A.bre, -.026f * A.up};
  Put P(S, t); Skel k; k.knL = {.165f, .51f, .10f}; k.anL = {.205f, .10f, .09f}; k.toL = {.27f, 0, .30f}; k.knR = {-.155f, .50f, .0f}; k.anR = {-.185f, .10f, -.11f}; k.toR = {-.30f, 0, .05f};
  k.hiL += hp + V{0, -.016f * Lo, 0}; k.hiR += hp + V{0, .010f * Lo, 0}; k.knL += hp * .42f + V{.016f * Lo, -.008f * Lo, .050f * Lo}; k.knR += hp * .50f; k.shL += cs + V{0, .012f * Lo, 0}; k.shR += cs + V{0, -.013f * Lo, 0}; k.head += V{-.013f * Lo, .012f * A.bre - .010f * A.up, -.040f * A.up};
  k.haL = V{.215f, 1.045f, -.045f} + hp + V{0, -.012f * Lo, 0}; k.elL = bend(k.shL, k.haL, .31f, .29f, {1, .10f - .16f * Lo, -.30f + .22f * Lo}); k.haR = V{-.375f, .90f, .07f} + cs * .9f + V{-.010f * Lo, -.012f * Lo, .030f * std::sin(Lo * PI)}; k.elR = bend(k.shR, k.haR, .31f, .29f, {-.75f, 0, -.7f});
  PARTS(S, "legs"); warLeg(P, k.hiL, k.knL, k.anL, k.toL, {.25f, 0, 1}); warLeg(P, k.hiR, k.knR, k.anR, k.toR, {-.4f, 0, 1});
  // THE COAT: one piece over chest and back, its folds drawn in to the belt
  PARTS(S, "upper"); auto coat = [=](V p) { F u = ss(1.04f, 1.42f, p.y); return p - V{mix(hp.x, cs.x, u), mix(hp.y, cs.y, u), cs.z * u}; };
  P("red", {0, 1.27f, 0}, {.36f, .34f, .28f}, [=](V p) { p = coat(p); F y = p.y, u = cl((y - 1.03f) / .42f), a = std::atan2(p.x, -p.z); F w = mix(.172f, .232f, ss(0, .75f, u)) - .05f * ss(.82f, 1.05f, u), d = mix(.128f, .150f, ss(0, .7f, u)) - .03f * ss(.8f, 1.05f, u); F fo = (1 - u) * .011f * std::sin(a * 9 + 1.3f) + .007f * std::sin(a * 5 + y * 6); F r = std::pow(std::pow(ab(p.x) / w, 2.4f) + std::pow(ab(p.z) / d, 2.4f), 1 / 2.4f); return mx((r - 1) * d * .85f - fo, 1.02f - y, y - 1.50f); },
    [=](V p, Surf &s) { p = coat(p); if (ab(p.x + .004f) < .006f) s.v -= 1.3f; else if (p.x > 0 && p.x < .012f) s.v += .5f; if (ab(p.y - 1.40f + .5f * p.x * p.x) < .005f) s.v -= 1.1f; });
  // (the belt, its pouch, the strap of his sword over the back)
  Put Hp(S, t * at(hp)), Cs(S, t * at(cs)), Nk(S, t * at(nc));
  Hp("belt", {0, 1.05f, 0}, {.26f, .06f, .22f}, [](V p) { F r = std::hypot(p.x / 1.32f, p.z) - .137f; return mx(ab(r) - .010f, ab(p.y - 1.045f + .03f * p.x) - .022f); }, [](V p, Surf &s) { if (ab(p.y - 1.045f + .03f * p.x) > .015f) s.v -= .8f; });
  Hp("strap", {.12f, 1.0f, -.15f}, {.09f, .1f, .08f}, [](V p) { F d = rbox(p, {.115f, .985f, -.155f}, {.052f, .056f, .034f}, .016f); return mn(d, rbox(p, {.115f, 1.012f, -.163f}, {.057f, .030f, .034f}, .012f)); }, [](V p, Surf &s) { if (ab(p.x - .115f) < .008f && p.y < 1.0f && p.y > .97f) { s.m = -2; s.v = 1.5f; } });
  Cs("strap", {0, 1.27f, -.1f}, {.3f, .3f, .12f}, [](V p) { F e = (p.x + .17f) * .55f + (p.y - 1.42f) * .835f * 1.0f; F d = p.x * .30f; (void)d; F r = std::pow(std::pow(ab(p.x) / .240f, 2.4f) + std::pow(ab(p.z) / .163f, 2.4f), 1 / 2.4f); return mx((r - 1) * .13f, ab(e) - .020f, p.z, p.y - 1.5f); }, [](V p, Surf &s) { F e = (p.x + .17f) * .55f + (p.y - 1.42f) * .835f; if (ab(ab(e) - .014f) < .004f) s.v -= 1.3f; });
  // THE STRIPS: seven pointed ones, one over the next, blown toward the light; the wind runs through them from one side to the other
  PARTS(S, "skirt");
  for (int i = 0; i < 8; i++) { F a = (i * 45 + 12) * D2R, sx = std::sin(a), sz = -std::cos(a); F bk = mx(0, -sz); V o{sx, 0, sz}, ac{-sz * -1, 0, -sx}; ac = nrm(cross({0, 1, 0}, o)); F fl = .11f + .05f * h1(i, 31); const F f0 = h1(i, 34) * .16f - i * .11f, g1 = .62f * osc(A.skirt, 2, f0) + .36f * osc(A.skirt, 3, f0 + .4f) + .20f * osc(A.skirt, 5, h1(i, 35)), g2 = .7f * osc(A.skirt, 2, f0 + .22f) + .3f * osc(A.skirt, 5, h1(i, 36)); V b{sx * .180f, 1.035f, sz * .140f}, d{-.075f - .05f * h1(i, 32) - .046f * g1, .012f * g2, .05f + .05f * bk + .030f * g2}; fl *= 1 + .20f * g2; F ln = .40f + .05f * h1(i, 33) + .02f * bk;
    Strip st = strip({b, b + o * (fl * .55f) + V{0, -ln * .33f, 0} + d * .25f, b + o * (fl * .95f) + V{0, -ln * .68f, 0} + d * .75f, b + o * (fl * 1.05f) + V{0, -ln, 0} + d * 1.7f}, {ac, ac, nrm(ac + V{0, .18f, 0})}, [i](F t) { F w = .070f + .038f * t; return t > .80f ? w * (1 - (t - .80f) / .20f * .93f) : w; }, .007f, [i](F u, F t) { return .016f * std::sin(u * 3.4f + i * 1.7f + t * 1.5f - TAU * 2 * LIFE.skirt) * (.3f + t); });
    cloth(Hp, "red", st, [i](V, Surf &) {}); }
  // (his mail under it)
  PARTS(S, "legs"); Hp("mail", {0, .92f, 0}, {.22f, .14f, .18f}, [](V p) { return ell(p, {0, .93f, 0}, {.175f, .12f, .135f}); });
  PARTS(S, "upper"); warArm(P, k.shL, k.elL, k.haL, {.3f, .5f, -1}); warArm(P, k.shR, k.elR, k.haR, {-1, 0, -.3f});
  Hand h; h.c[0] = .3f; h.c[1] = .36f; h.c[2] = .42f; h.c[3] = .5f; h.thumb = .5f; hand(P, "strap", k.haR, {-.02f, -1, .12f}, {-1, 0, -.2f}, -1, h, 1.12f);
  Hand g; g.c[0] = .80f; g.c[1] = .84f; g.c[2] = .88f; g.c[3] = .92f; g.thumb = .6f; hand(P, "strap", k.haL, {-.75f, -.35f, .55f}, {.35f, .55f, -.75f}, 1, g, 1.12f);
  warShoulder(P, k.shL + V{.035f, .012f, 0}, {1, .22f, -.12f}, {-.25f, 1, 0}); warShoulder(P, k.shR + V{-.02f, .0f, 0}, {-1, .1f, -.1f}, {.1f, 1, 0});
  T hd = turn(-14 - 27 * A.up, -34 + 4 * A.up, 6 - 2.5f * Lo); warHelm(P, k.head, hd);
  // THE SCARF: round his neck in three thick turns, its two ends out toward the light
  Nk("scarf", {0, 1.50f, 0}, {.26f, .14f, .24f}, [](V p) { F d = 1e9f; for (int i = 0; i < 3; i++) { F y = 1.462f + .034f * i, r = .142f - .012f * i, a = std::atan2(p.x, p.z); F yy = y + .014f * std::sin(a + i * 2.1f) + .008f * std::sin(a * 3 + i); F q = std::hypot(std::hypot(p.x, p.z * 1.05f) - r, (p.y - yy) * 1.0f) - .030f - .005f * std::sin(a * 6 + i * 2); d = i ? smin(d, q, .008f) : q; } return d * .8f; }, [](V p, Surf &s) { F a = std::atan2(p.x, p.z); if (fr(a * 2.1f + p.y * 22) < .16f) s.v -= 1.2f; });
  // (two ends, thin cloth: broad, in deep folds, the light comes through; frayed)
  PARTS(S, "scarf");
  auto tail = [&](vector<V> way, F w0, F w1, int sd) { const F q0 = sd * .13f, gust = 1 + .22f * osc(A.scarf, 1, .1f); for (size_t j = 1; j < way.size(); j++) { F s = j / F(way.size() - 1), a = .122f * std::pow(s, 1.05f) * gust; way[j] += V{-.34f * a * osc(A.scarf, 2, .3f - 1.0f * s + q0), a * (.74f * osc(A.scarf, 2, -.95f * s + q0) + .40f * osc(A.scarf, 3, .3f - 1.55f * s + q0) + .12f * osc(A.scarf, 5, -2.2f * s)), a * (.60f * osc(A.scarf, 2, .25f - .95f * s + q0) + .36f * osc(A.scarf, 3, .1f - 1.6f * s))}; } Strip st = strip(way, {{0, 1, .15f}, {.1f, 1, -.45f}, {.1f, .8f, .7f}, {-.2f, 1, -.3f}, {.1f, .9f, .5f}}, [=](F t) { F q = mix(w0, w1, std::pow(t, .8f)); return q * (t > .90f ? 1 - .55f * (t - .90f) / .10f : 1); }, .006f, [sd](F u, F t) { const F w = TAU * LIFE.scarf; return .034f * std::sin(u * 3.4f + t * 13 + sd - 3 * w) * (.25f + t) + .016f * std::sin(u * 7 - t * 17 + 4 * w); }, 30);
    cloth(Nk, "scarf", st, [st, sd](V p, Surf &s) { F u, t; stripD(st, p, &u, &t); F k = std::sin(u * 3.4f + t * 13 + sd - 3 * TAU * LIFE.scarf); s.v += 2.7f + (k > .55f ? 1.2f : k < -.5f ? -1.3f : 0) + 1.0f * t; if (ab(u) > .84f) s.v += .9f; s.edge = 0; }); };
  tail({{-.05f, 1.51f, -.13f}, {-.27f, 1.50f, -.10f}, {-.52f, 1.66f, .02f}, {-.80f, 1.56f, .16f}, {-1.08f, 1.76f, .32f}, {-1.36f, 1.70f, .44f}, {-1.60f, 1.86f, .54f}}, .050f, .135f, 1);
  tail({{-.04f, 1.47f, -.14f}, {-.22f, 1.42f, -.13f}, {-.44f, 1.47f, -.02f}, {-.68f, 1.33f, .10f}, {-.96f, 1.43f, .22f}}, .045f, .100f, 4);
  // HIS SWORD on his back
  PARTS(S, "upper"); warSword(P, V{-.335f, 1.735f, -.20f} + cs + V{.004f * Lo, 0, 0}, V{.36f, .56f, -.215f} + mix(cs, hp, .55f) + V{-.010f * Lo, 0, .008f * A.up}, {0, .05f, -1});
}
