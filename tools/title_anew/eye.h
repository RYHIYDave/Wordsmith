// THE GREAT WET EYE (the swamp eye's own, as approved: docs/audit/2026-12-25/swamp-eye/the_look_2.jpg): heavy lids in torn folds, a raw wet rim, a white gone
// yellow with veins in it, an iris of gold fibres round an upright slit. It looks along +z of its place; `r` is half the ball's breadth.
#pragma once
#include "kit.h"
inline void eyeInks(Scene &S) {
  auto fl = [&](const char *n, F f, F j, F st, F g) { Stuff &q = S.M[S.m(n)]; q.facet = f; q.jit = j; q.step = st; q.gloss = g; q.tint = .5f; };
  S.stuff("lid", ramp({"#1c0c26", "#34122e", "#521c38", "#742c40", "#964448", "#b46052", "#d0846a", "#e8b090", "#fbdcc0"})); fl("lid", .10f, .35f, 1.1f, .8f);
  S.stuff("raw", ramp({"#30102a", "#5a1a34", "#8a2c3e", "#b44648", "#d46a5a", "#e8907a", "#f6b8a0", "#fcd8c8", "#fff6ee"})); fl("raw", 0, .2f, 1.0f, 1.6f);
  S.stuff("white", ramp({"#2e1c30", "#54384a", "#806264", "#aa8c7c", "#cdb496", "#e4d2ac", "#f4e8c4", "#fdf6dc", "#ffffff"})); fl("white", 0, 0, 1.0f, .6f);
  S.stuff("iris", ramp({"#2c0c18", "#5c2014", "#8e3c12", "#c0661a", "#e49228", "#f8bc44", "#ffdc74", "#fff2b0", "#fffde8"}));
  S.stuff("hide", ramp({"#0c0c20", "#141530", "#1e1f42", "#2c2c54", "#3e3c66", "#56517a", "#746c92", "#9c94b0", "#ccc6d4"})); fl("hide", .16f, .55f, 1.1f, .7f);
}
/** `gx`, `gy`: where it looks (the iris's middle, in parts of r); `open` how far; `slit` how wide. */
inline void wetEye(Scene &S, T t, F r, F gx, F gy, F open = 1, F slit = .20f) {
  Put P(S, t); int iw = S.m("white"), ii = S.m("iris"), ik = S.m("ink"), ir = S.m("raw");
  auto cut = [=](F x, F y) { F u = x / (1.02f * r), k = mx(0, 1 - u * u); F up = .60f * r * open * std::pow(k, .72f), lo = -.40f * r * open * std::pow(k, .80f); return mx(y - up, lo - y); }; // (the opening between the lids: below 0 inside)
  P("white", {0, 0, 0}, {r * 1.1f, r * 1.1f, r * 1.1f}, [=](V p) { return sph(p, {0, 0, -.18f * r}, r * 1.0f); }, [=](V p, Surf &s) {
    F x = p.x / r - gx, y = p.y / r - gy, q = std::hypot(x, y), a = std::atan2(y, x); s.noAo = false;
    F lidshade = ss(-.30f, .02f, cut(p.x, p.y) / r); (void)lidshade; F up = (.60f * r * open * std::pow(mx(0, 1 - (p.x / (1.02f * r)) * (p.x / (1.02f * r))), .72f) - p.y) / r; // (how far under the upper lid)
    F sh = up < .10f ? 2.2f : up < .19f ? 1.1f : 0;
    if (q < .47f) { F sl = ab(x) - slit * std::sqrt(mx(0, 1 - (y / .43f) * (y / .43f))) * (.5f + .5f * std::sqrt(mx(0, 1 - ab(y) / .43f))); if (sl < 0) { s.m = ik; s.glow = .3f; return; } s.m = ii; F fi = n2(a * 5, q * 4, 5), f2 = fr(a * 3.5f + fi * .7f); F v = 6.8f - 5.0f * std::pow(q / .47f, 2.4f) + (q > .16f ? (f2 < .26f ? -1.3f : f2 > .74f ? .9f : 0) : 0) + (sl < .035f ? 1.4f : 0) - sh * 1.1f; s.glow = cl(v, .6f, 8); return; }
    if (q < .515f) { s.m = ii; s.glow = .5f; return; }
    F ve = 9; for (int i = 0; i < 13; i++) { F b = h1(i, 41) * TAU, rr = std::hypot(p.x, p.y) / r, an = std::atan2(p.y, p.x), d = md(an - b - .22f * std::sin(rr * 9 + i * 2) - .12f * std::sin(rr * 21 + i) + PI, TAU) - PI; if (rr > .56f + .28f * h1(i, 42)) ve = mn(ve, ab(d) * rr - .010f * (rr - .3f)); } if (ve < .008f) { s.m = ir; s.v -= 1.0f; }
    s.v += .6f - sh - 1.2f * ss(.72f, 1.f, std::hypot(p.x, p.y) / r); (void)iw; });
  // THE LIDS: a hood of hide over it and one under, folds torn into them, the raw wet edge
  P("lid", {0, 0, .1f * r}, {r * 1.9f, r * 1.6f, r * 1.4f}, [=](V p) { F c = cut(p.x, p.y); F d = ell(p, {0, .03f * r, -.22f * r}, {1.75f * r, 1.38f * r, 1.32f * r}); F rho = c / r; F fo = 0; if (rho > 0) fo = .050f * std::sin(rho * 25 + 1.2f * std::sin(p.x / r * 2)) * ss(0, .1f, rho) * (p.y > 0 ? 1.f : .7f); fo += .035f * (n3(p * (5 / r), 3) - .5f) * 2; d = d - fo * r; return mx(d, -(c + .0f)) * .62f; }, [=](V p, Surf &s) { F rho = cut(p.x, p.y) / r; if (rho < .055f) { s.m = ir; s.v += .9f; if (rho > .040f) s.v -= 1.7f; } else { F k = std::sin(rho * 25 + 1.2f * std::sin(p.x / r * 2)); if (k < -.80f) s.v -= 1.8f; else if (k > .82f) s.v += .6f; if (n3(p * (9 / r), 8) > .74f) s.v -= 1.1f; } }, .62f);
}
