// THE NAME: nine letters forged out of bars, no two bent alike, the T a hammer somebody left there. Each is flat on the plane x, y (its foot at y 0, 1 high),
// thick along z. `d2`: how far a place is from its outline; `cut`: how far from the groove cut in it, where the rune light burns; `bars`: how each was put
// together (for its seams, rivets and hammer marks).
#pragma once
#include "kit.h"
struct Bar { P2 a, b; F wa, wb; F ca = 0, cb = 0; }; // (from a to b, half so wide; its ends cut at a slant)
inline F barD(F x, F y, const Bar &q, F *along_ = nullptr) { F u = q.b.x - q.a.x, v = q.b.y - q.a.y, l = std::hypot(u, v); u /= l; v /= l; F s = (x - q.a.x) * u + (y - q.a.y) * v, t = -(x - q.a.x) * v + (y - q.a.y) * u; if (along_) *along_ = s / l; F w = mix(q.wa, q.wb, cl(s / l)); return mx(ab(t) - w, mx(-s - q.ca * t, s - l - q.cb * t)); }
struct Letter { char c; F w; vector<Bar> b; vector<vector<P2>> run; vector<P2> riv; };
inline const vector<Letter> &letters() {
  static const vector<Letter> L = {
    {'W', 1.00f, {{{.115f, 1.02f}, {.275f, -.01f}, .120f, .108f, .18f, 0}, {{.275f, -.02f}, {.495f, .70f}, .100f, .078f, 0, .30f}, {{.735f, -.02f}, {.500f, .74f}, .100f, .080f, 0, -.34f}, {{.900f, 1.00f}, {.735f, -.01f}, .122f, .108f, -.14f, 0}}, {{{.125f, .90f}, {.262f, .13f}, {.462f, .60f}}, {{.540f, .60f}, {.738f, .13f}, {.888f, .88f}}}, {{.275f, .035f}, {.735f, .035f}, {.498f, .66f}}},
    {'O', .86f, {}, {}, {}}, // (a ring, bent out of one bar)
    {'R', .78f, {{{.125f, -.01f}, {.125f, 1.01f}, .118f, .112f, .10f, -.12f}, {{.20f, .905f}, {.545f, .905f}, .100f, .096f, 0, .55f}, {{.600f, .930f}, {.600f, .505f}, .098f, .098f, .55f, -.55f}, {{.200f, .500f}, {.560f, .500f}, .090f, .094f, 0, .45f}, {{.330f, .500f}, {.655f, -.02f}, .105f, .118f, .5f, .55f}}, {{{.125f, .12f}, {.125f, .89f}}, {{.225f, .905f}, {.590f, .895f}, {.600f, .520f}, {.300f, .500f}}, {{.420f, .39f}, {.600f, .10f}}}, {{.125f, .905f}, {.125f, .500f}}},
    {'D', .82f, {{{.125f, -.01f}, {.125f, 1.01f}, .116f, .118f, -.12f, .08f}, {{.200f, .905f}, {.500f, .905f}, .098f, .098f, 0, .60f}, {{.480f, .930f}, {.695f, .690f}, .096f, .096f, .4f, -.4f}, {{.690f, .740f}, {.690f, .270f}, .098f, .098f, .4f, -.4f}, {{.695f, .315f}, {.480f, .070f}, .096f, .096f, .4f, -.4f}, {{.200f, .095f}, {.500f, .095f}, .098f, .098f, 0, -.60f}}, {{{.125f, .12f}, {.125f, .88f}}, {{.225f, .905f}, {.485f, .905f}, {.690f, .670f}, {.690f, .335f}, {.485f, .095f}, {.225f, .095f}}}, {{.125f, .905f}, {.125f, .095f}}},
    {'S', .74f, {{{.690f, .905f}, {.240f, .905f}, .104f, .098f, .5f, .5f}, {{.160f, .950f}, {.160f, .560f}, .100f, .100f, .45f, .45f}, {{.130f, .640f}, {.590f, .375f}, .102f, .102f, 0, 0}, {{.575f, .450f}, {.575f, .060f}, .100f, .100f, .45f, .45f}, {{.035f, .095f}, {.500f, .095f}, .106f, .098f, -.5f, -.5f}}, {{{.600f, .905f}, {.180f, .900f}, {.160f, .640f}, {.575f, .395f}, {.570f, .110f}, {.130f, .095f}}}, {{.160f, .885f}, {.575f, .115f}}},
    {'M', 1.00f, {{{.125f, -.01f}, {.135f, 1.01f}, .118f, .108f, .10f, 0}, {{.150f, 1.01f}, {.500f, .330f}, .108f, .088f, 0, -.2f}, {{.850f, 1.01f}, {.500f, .330f}, .108f, .088f, 0, .2f}, {{.880f, -.01f}, {.868f, 1.01f}, .118f, .108f, -.10f, 0}}, {{{.126f, .11f}, {.134f, .84f}}, {{.225f, .87f}, {.500f, .400f}, {.775f, .87f}}, {{.878f, .11f}, {.868f, .84f}}}, {{.145f, .925f}, {.858f, .925f}, {.500f, .325f}}},
    {'I', .36f, {{{.180f, .00f}, {.180f, 1.00f}, .112f, .116f, 0, 0}, {{.010f, .925f}, {.350f, .905f}, .088f, .096f, .4f, .3f}, {{.005f, .085f}, {.355f, .090f}, .096f, .088f, -.4f, -.3f}}, {{{.180f, .20f}, {.180f, .80f}}}, {{.180f, .915f}, {.180f, .088f}}},
    {'T', .86f, {{{.430f, -.05f}, {.430f, .80f}, .082f, .070f, 0, 0}, {{.020f, .855f}, {.300f, .860f}, .165f, .135f, 0, 0}, {{.280f, .860f}, {.600f, .860f}, .125f, .125f, 0, 0}, {{.580f, .860f}, {.850f, .872f}, .130f, .070f, 0, .5f}}, {{{.140f, .860f}, {.700f, .862f}}}, {}},
    {'H', .84f, {{{.125f, -.01f}, {.125f, 1.01f}, .118f, .114f, -.10f, .14f}, {{.715f, -.01f}, {.715f, 1.01f}, .114f, .120f, .12f, -.10f}, {{.120f, .500f}, {.720f, .515f}, .092f, .096f, 0, 0}}, {{{.125f, .12f}, {.125f, .88f}}, {{.250f, .505f}, {.595f, .512f}}, {{.715f, .12f}, {.715f, .88f}}}, {{.125f, .503f}, {.715f, .513f}}}};
  return L;
}
/** The O: an iron ring, never quite round, its two ends hammered over each other low on the right. */
inline F ringO(F x, F y, F *an = nullptr) { F u = x - .43f, v = (y - .5f); F a = std::atan2(v, u); if (an) *an = a; F r = std::hypot(u / .415f, v / .505f) * .46f; F R = .355f + .008f * std::sin(a * 3 + 1) + .006f * std::sin(a * 5); F k = md(a + .95f + PI, TAU) - PI; F th = .102f + (ab(k) < .20f ? .016f : 0) + .004f * std::sin(a * 7); F corner = .012f * ab(std::sin(a * 5 + .4f)); return ab(r - R) - th + corner; }
inline F letterD(const Letter &L, F x, F y) { if (L.c == 'O') return ringO(x, y); F d = 9; for (auto &b : L.b) d = mn(d, barD(x, y, b)); return d; }
inline F grooveD(const Letter &L, F x, F y) { if (L.c == 'O') { F a; ringO(x, y, &a); F u = x - .43f, v = y - .5f, r = std::hypot(u / .415f, v / .505f) * .46f; F k = md(a + .95f + PI, TAU) - PI; return mx(ab(r - .355f), .10f * (1.5f - ab(k) * 5)); } F d = 9; for (auto &r : L.run) for (size_t i = 0; i + 1 < r.size(); i++) d = mn(d, seg2(x, y, r[i], r[i + 1])); return d; }
inline void letterInks(Scene &S) {
  S.stuff("forged", ramp({"#0a0a1c", "#12122a", "#1c1d3c", "#2a2d50", "#3e4468", "#5a6386", "#8490ac", "#b8c4d4", "#eef4f8"}), .7f); { Stuff &q = S.M[S.m("forged")]; q.facet = 0; q.step = 1.0f; q.tint = .7f; }
  S.stuff("haft", ramp({"#180e22", "#2c1a2c", "#462a34", "#643e3c", "#845646", "#a47456", "#c4966e", "#e2be94", "#f8e6c8"})); S.M[S.m("haft")].step = 1.05f;
  if (!S.mi.count("rust")) S.stuff("rust", ramp({"#1c0a1a", "#36141e", "#5a2620", "#823e22", "#ac602e", "#c47c3c", "#de9c58", "#f6c68c", "#ffecc8"}));
  if (!S.mi.count("hot")) S.stuff("hot", ramp({"#4a0c1c", "#7a141a", "#aa2418", "#d84416", "#fb7a1c", "#ffa22c", "#ffc84c", "#ffe88c", "#fffbe4"}));
}
/** One letter, its foot's left corner at 0 of `t`, 1 high there; `rune` how bright its groove burns (0 none); `heat` 0 cold to 1 just out of the coals. */
inline void letter(Scene &S, const Letter &L, T t, F rune = 1, F heat = 0, F deep = .11f, F wide = .026f, int seed = 0, F fat = 0) {
  int fo = S.m("forged"), ha = S.m("haft"), ho = S.m("hot"), ru = S.m("blade"), rs = S.m("rust"); (void)rs; const Letter *l = &L; int sd = seed + L.c;
  F e = .045f;
  auto f = [=](V p) { F d = letterD(*l, p.x, p.y) - fat; if (l->c == 'T') { F h = barD(p.x, p.y, l->b[0]) - fat * .6f; F rest = mn(barD(p.x, p.y, l->b[1]), mn(barD(p.x, p.y, l->b[2]), barD(p.x, p.y, l->b[3]))) - fat; F a = mx(mx(rest, ab(p.z) - deep * 1.15f), (rest + ab(p.z) - deep * 1.15f + .05f) * .7071f), b = thick(h, p.z, deep * .52f, .05f); if (rune > 0 && p.z > 0) a = mx(a, -mx(grooveD(*l, p.x, p.y) - wide * 1.25f, deep * 1.15f - .035f - p.z)); return mn(a, b) * .9f; }
    F wob = .012f * (n3(p * 7, 3 + sd) - .5f); F q = mx(mx(d + wob, ab(p.z) - deep), (d + ab(p.z) - deep + e) * .7071f); if (rune > 0 && p.z > 0) q = mx(q, -mx(grooveD(*l, p.x, p.y) - wide * 1.25f, deep - .035f - p.z)); for (auto &r : l->riv) q = mn(q, ell(p, {r.x, r.y, deep}, {.046f, .046f, .026f})); return q * .9f; };
  auto pa = [=](V p, Surf &s) {
    s.m = fo; bool haft = l->c == 'T' && p.y < .745f && ab(p.x - .43f) < .1f;
    if (haft) { s.m = ha; F n = n2(p.x * 46, p.y * 3, 5); s.v += (n > .64f ? -1.1f : n < .3f ? .6f : 0); if (p.y < .30f) { s.v -= .6f; if (fr(p.y * 17 + p.x * 3) < .3f) s.v -= 1.2f; } return; }
    // (hammer marks, scale, worn edges; the seams where a bar was laid over another)
    Cell c = cell2(p.x * 7.5f + sd, p.y * 7.5f, 7, .8f); s.v += .1f + (h1(c.id, 4) - .5f) * 1.0f + (c.e < .10f ? -.4f : 0); if (n3(p * 19, 9 + sd) > .80f) s.v -= 1.1f;
    F d1 = 9, d2 = 9; for (auto &b : l->b) { F q = barD(p.x, p.y, b); if (q < d1) { d2 = d1; d1 = q; } else if (q < d2) d2 = q; } if (d1 < -.012f && d2 > -.004f && d2 < .014f) s.v -= 1.8f;
    if (l->c == 'O') { F a; ringO(p.x, p.y, &a); F k = md(a + .95f + PI, TAU) - PI; if (ab(ab(k) - .20f) < .028f) s.v -= 2.0f; }
    F cr = ab(p.x * .8f + p.y * .3f + .05f * std::sin(p.y * 21 + sd) - .20f - .3f * h1(sd, 8)); if (cr < .0075f && p.y > .28f * h1(sd, 9) && p.y < .28f * h1(sd, 9) + .34f && p.z > 0) s.v -= 2.2f;
    if (rune > 0 && p.z > 0) { F g = grooveD(*l, p.x, p.y); F al = p.x * 1.7f + p.y * 2.3f, br = n2(al * 2.1f + sd, sd, 33), tick = fr(al * 2.6f + .37f * sd); bool gap = tick < .075f;
      if (g < wide && p.z < (l->c == 'T' ? deep * 1.15f : deep) - .012f) { if (gap) { s.v -= 2.5f; return; } s.m = ru; s.gk = 2; s.glow = cl((g < wide * .5f ? 4.6f + 3.4f * ss(.50f, .72f, br) : 3.4f + 2.0f * ss(.45f, .75f, br)) * rune, 1, 8); return; } if (g < wide * 2.1f && !gap) s.v += .6f * rune; }
    if (heat > 0) { F in = cl(-letterD(*l, p.x, p.y) / .09f), sc = fb3(p * 5.5f + V{F(sd), 0, 0}, 3, 21), fl = fb2(p.x * 13 + sd, p.y * 4.5f, 2, 27); F q = heat * 7.6f - 1.5f * (1 - in) - 1.8f * ss(.2f, 1.f, p.y) * (1.2f - heat) + 1.6f * (n3(p * 3.1f, 23 + sd) - .5f) + .9f * s.n.y - .7f * ab(s.n.x) * (s.n.x > 0 ? 1 : 0); s.m = ho; s.glow = cl(q, .6f, 8); if (sc > .60f && fl > .48f) s.glow = cl(q - 4.2f, .2f, 3.4f); else if (sc > .57f && fl > .44f) s.glow = cl(q - 1.4f, .5f, 7); }
  };
  Obj &o = S.add(f, {-.06f - fat, -.09f - fat, -deep * 1.2f}, {L.w + .06f + fat, 1.08f + fat, deep * 1.25f}, fo, t, pa); o.k = .85f;
}
/** THE LOGO, as it was made for picture 3: the letters narrow and close, the O a third greater than the rest and hung lower, the T a hammer that has slipped a little,
 *  each letter on chains of its own. `h` how high a letter is; the name's middle (`left`: its left end) at 0 of t, its foot at y 0; `up` how far the chains go;
 *  from, to: which of the nine; `heat`: how hot each still is (picture 3 has its last two so); `fat`: every stroke that much wider on both sides; `hooks`: where
 *  the chains end, one after another, if not far above. Given back: where the O's middle is, and how wide it all is. */
struct LogoSay { int from = 0, to = 9; F deep = .10f, wide = .026f, fat = 0, up = 4, link = 1; bool left = false; vector<F> heat; vector<P2> hooks; };
struct Logo { V o; F w = 0; };
inline Logo logo(Scene &S, T t0, F h, const LogoSay &q = {}) {
  const F k = h / 75, u = h * .504f, gap = 3.6f * k, wide = .82f; Logo r; F widths[9]; F sum = -gap; int i = -1; for (auto &L : letters()) { i++; widths[i] = L.c == 'O' ? 94 * k : L.c == 'I' ? L.w * h : L.w * h * wide; if (i >= q.from && i < q.to) sum += widths[i] + gap; }
  Put P(S, t0); F x = q.left ? 0 : -sum / 2; i = -1; size_t hk = 0; auto end = [&](V d) { return hk < q.hooks.size() ? V{q.hooks[hk].x * h, q.hooks[hk++].y * h, d.z} : d; };
  for (auto &L : letters()) { i++; if (i < q.from || i >= q.to) continue;
    const bool O = L.c == 'O'; const F hh = O ? 100 * k : h, y0 = O ? -14 * k : (h1(i, 5) - .5f) * 5 * k, tilt = i == 5 ? -4.f : (h1(i, 6) - .5f) * 1.6f, sx = widths[i] / (L.w * hh), hot = i < (int)q.heat.size() ? q.heat[i] : 0.f;
    T t = at({x + widths[i] / 2, y0 + hh / 2, 0}) * turn(0, 0, tilt);
    // (narrowed: the letter's own x is drawn together; its thickness stays)
    { size_t n0 = S.O.size(); letter(S, L, T(), hot > 0 ? 0.f : 1.f, hot, q.deep, O ? q.wide * .77f : q.wide, i, q.fat); Obj &o = S.O[n0]; auto f0 = o.f; auto p0 = o.paint; F W = L.w; V lo = o.lo, hi = o.hi; S.O.pop_back(); T w = t0 * t; w.s = hh * t0.s; F q2 = mn(1.f, sx);
      Obj &m = S.add([f0, sx, W, q2](V p) { return f0({p.x / sx + W / 2, p.y + .5f, p.z}) * q2; }, {(lo.x - W / 2) * sx, lo.y - .5f, lo.z}, {(hi.x - W / 2) * sx, hi.y - .5f, hi.z}, S.m("forged"), w, [p0, sx, W](V p, Surf &s) { p0({p.x / sx + W / 2, p.y + .5f, p.z}, s); }); m.k = .8f; }
    if (O) r.o = t0.out(t.t);
    // (its chains, from its own shoulders up into the dark; a ring where each takes hold)
    { const bool one = L.c == 'I' || L.c == 'R' || L.c == 'D' || L.c == 'S' || L.c == 'T'; const V kn = t.out({L.c == 'T' ? .02f * u : 0, hh * .47f + (L.c == 'I' ? .0f : .42f * u), 0}); const F lk = k * q.link;
      for (F f : {-1.f, 1.f}) { if (L.c == 'I' && f > 0) continue; F a = L.c == 'I' ? 0 : f * widths[i] * (O ? .30f : L.c == 'T' ? .27f : .36f), y = hh * (O ? .40f : .47f); V b = t.out({a, y, 0}); if (!one) chain(P, "iron", b, end({b.x + f * .06f * u, q.up, -.05f * u}), (O ? 7.8f : 6.6f) * lk, 0, .32f); else if (L.c != 'I') chain(P, "iron", b, kn, 5.4f * lk, 0, .32f); }
      if (one) chain(P, "iron", kn, end({kn.x + .05f * u * (h1(i, 9) - .5f), q.up, -.05f * u}), 6.8f * lk, 0, .32f); }
    x += widths[i] + gap; }
  r.w = sum; return r;
}
/** Its light, the same in every picture: cold from above on the left, a little warm from below. `is`: how much of it a place gets (what is of the name; less up the chains). */
inline void logoLight(Scene &S, function<F(V)> is, F cold = 1.7f, F warm = 1.1f) { Lamp a{{-5.0f, 6.5f, 5.0f}, cold, 1, 4, false, true}; a.gate = is; S.L.push_back(a); Lamp b{{.8f, -5.0f, 2.6f}, warm, 1, 1, false, true}; b.gate = is; S.L.push_back(b); }
/** The logo in two rows, for a picture not much wider than it is high: SMITH hangs from WORD, set in a little. The upper row's left foot at 0 of t; 3.62 h wide. */
inline Logo logoTwo(Scene &S, T t, F h, LogoSay q = {}) {
  const F in = .25f, dn = 1.56f; q.left = true; LogoSay a = q, b = q; a.to = 4; b.from = 4; for (P2 p : {P2{.60f, .04f}, P2{1.06f, .06f}, P2{1.60f, -.10f}, P2{1.93f, .04f}, P2{2.58f, .05f}, P2{3.02f, .06f}, P2{3.36f, .14f}}) b.hooks.push_back({p.x - in, p.y + dn});
  Logo r = logo(S, t, h, a); logo(S, t * at({in * h, -dn * h, 0}), h, b); r.w = 3.62f * h; return r;
}
/** The whole name on a line, `h` high, its left end at 0 of t; where each letter's middle is, is given back. */
struct NameSay { int from = 0, to = 9; F gap = .115f; F rune = 1; int crooked = 7; F tilt = -5; F drop = -.03f; F deep = .11f; F wide = .034f; };
inline vector<V> theName(Scene &S, T t, F h, NameSay q = {}) {
  vector<V> m; F x = 0; int i = -1; for (auto &L : letters()) { i++; if (i < q.from || i >= q.to) continue; T l = at({x * h, 0, 0}, h); if (i == q.crooked) { T c = at({(x + L.w * .5f) * h, (.5f + q.drop) * h, 0}); l = c * turn(0, 0, q.tilt) * at({-L.w * .5f * h, -.5f * h, 0}, h); } letter(S, L, t * l, q.rune, 0, q.deep, q.wide, i); m.push_back(t.out({(x + L.w * .5f) * h, .5f * h, 0})); x += L.w + q.gap; } return m;
}
inline F nameWide(F h, F gap = .115f, int from = 0, int to = 9) { F x = 0; int i = -1; for (auto &L : letters()) { i++; if (i >= from && i < to) x += L.w + gap; } return (x - gap) * h; }

/** THE NAME HUNG UP: a bent iron rod, two chains to it from far above, every letter on its hooks. Its left end at 0 of t; `up` how far the chains go. */
inline F signboard(Scene &S, T t, F h, F up, NameSay q = {}) {
  theName(S, t, h, q); Put P(S, t); F W = nameWide(h, q.gap, q.from, q.to), y = h * 1.22f; F x = 0; int i = -1; auto sag = [=](F a) { F u = a / W; return y - .035f * h * std::sin(u * 9) - .05f * h * std::sin(u * PI); };
  vector<V> way; for (int k = 0; k <= 12; k++) { F a = -.10f * h + (W + .2f * h) * k / 12; way.push_back({a, sag(a), 0}); } { vector<F> r(way.size(), .034f * h); P.limb("iron", way, r, .001f); }
  for (auto &L : letters()) { i++; if (i < q.from || i >= q.to) continue; for (F f : {.22f, .78f}) { if (L.w < .5f && f > .5f) continue; F a = (x + L.w * (L.w < .5f ? .5f : f)) * h, dy = i == q.crooked ? (f < .5f ? .05f : -.03f) * h : 0; F top = h * (L.c == 'O' ? .955f - .25f * ab(f - .5f) : L.c == 'W' && f > .3f && f < .7f ? .7f : 1.0f) + dy; P.limb("iron", {{a, top - .06f * h, .10f * h}, {a, top + .05f * h, .10f * h}, {a, sag(a) - .01f * h, .055f * h}, {a, sag(a) + .055f * h, 0}, {a, sag(a) + .01f * h, -.055f * h}}, {.021f * h, .021f * h, .021f * h, .021f * h, .021f * h}, .001f); } x += L.w + q.gap; }
  for (F f : {.115f, .905f}) { F a = W * f; chain(P, "iron", {a, sag(a) + .02f * h, 0}, {a + (f - .5f) * .3f * h, y + up, -.02f}, .15f * h, 0, .30f); }
  return W;
}
/** The name in two rows, for a picture not much wider than it is high: the second hung from the first, set in a little. Its upper row's left foot at 0 of t. */
inline void signTwo(Scene &S, T t, F h, F up, NameSay q = {}) { NameSay a = q, b = q; a.to = 4; b.from = 4; const F dn = h * 1.52f; signboard(S, t, h, up, a); signboard(S, t * at({h * .42f, -dn, 0}), h, dn - h * 1.22f + .06f * h, b); }
