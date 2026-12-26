// THE WHEEL, LARGE: the portal as approved (src/art/portal_anew.ts; its signs are taken from there, stroke for stroke): twenty rune stones in an iron
// hoop, one of them oak, joints bound with rope, iron cramps, wedges; it rolls on two wagon wheels between two wagon beams, the children's chalk still on the front
// one; two posts and a beam over it, all lashed; a bent old sword for its tongue.
//   Along the wheel: a its angle from the top, as a clock goes; r how far from its middle; t across a stone, w out of its face (toward the eye). 1 is the wheel's own
//   measure (its hoop 2.3); the picture tells how large it stands.
#pragma once
#include "kit.h"
struct Stroke { int arc; F a, b, c, d, e, k; };
inline const map<int, vector<Stroke>> &signs() { static const map<int, vector<Stroke>> Q = {
  {1, {{1, 0.0f, 0.5f, 0.36f, 0.0f, 360.0f, 1.0f}, {0, 0.0f, 0.12f, 0.0f, -0.86f, 0, 0}, {0, 0.0f, -0.72f, 0.46f, -0.72f, 0, 0}}}, // a key: the prison
  {2, {{0, -0.42f, -0.86f, 0.12f, 0.86f, 0, 0}, {1, -0.06f, 0.42f, 0.66f, -46.0f, 62.0f, 1.0f}}}, // an axe: the headsman's yard
  {3, {{1, 0.5f, -0.06f, 0.95f, 118.0f, 236.0f, 1.0f}, {1, -0.36f, -0.2f, 0.8f, -58.0f, 34.0f, 1.0f}, {0, 0.06f, -0.18f, 0.06f, -0.62f, 0, 0}}}, // a flame: the foundry
  {4, {{1, 0.0f, 0.1f, 0.56f, 0.0f, 180.0f, 1.35f}, {0, -0.56f, 0.1f, -0.56f, -0.8f, 0, 0}, {0, 0.56f, 0.1f, 0.56f, -0.8f, 0, 0}}}, // an arch: the chapel
  {5, {{0, -0.72f, 0.8f, 0.5f, -0.8f, 0, 0}, {1, 0.36f, 0.3f, 0.44f, -120.0f, 130.0f, 1.0f}}}, // a needle and its thread: the Fleshmancer
  {6, {{0, -0.98f, 0.72f, -0.62f, 0.72f, 0, 0}, {0, -0.62f, 0.72f, -0.62f, 0.16f, 0, 0}, {0, -0.62f, 0.16f, -0.26f, 0.16f, 0, 0}, {0, -0.26f, 0.16f, -0.26f, -0.42f, 0, 0}, {0, -0.26f, -0.42f, 0.06f, -0.42f, 0, 0}, {0, 0.06f, -0.42f, 0.06f, -0.86f, 0, 0}, {0, 0.06f, -0.86f, 0.9f, -0.86f, 0, 0}, {0, 0.62f, 0.98f, 0.62f, 0.3f, 0, 0}, {0, 0.46f, 0.14f, 0.78f, 0.14f, 0, 0}, {0, 0.46f, -0.12f, 0.78f, -0.12f, 0, 0}}}, // steps down to one block on a hook: the quarry
  {7, {{0, -0.8f, -0.24f, 0.12f, -0.24f, 0, 0}, {0, 0.12f, -0.24f, 0.24f, -0.88f, 0, 0}, {1, 0.36f, 0.42f, 0.34f, 0.0f, 360.0f, 1.0f}}}, // the sun beyond an edge: the ledge
  {8, {{0, -0.98f, 0.8f, -0.6f, 0.8f, 0, 0}, {0, -0.6f, 0.8f, -0.6f, -0.86f, 0, 0}, {0, 0.98f, 0.8f, 0.6f, 0.8f, 0, 0}, {0, 0.6f, 0.8f, 0.6f, -0.86f, 0, 0}, {1, 0.0f, 1.02f, 0.86f, 226.0f, 314.0f, 1.0f}}}, // two walls and a rope bridge between them: the canyon
  {9, {{1, -0.66f, 0.0f, 1.04f, -52.0f, 52.0f, 1.0f}, {1, 0.66f, 0.0f, 1.04f, 128.0f, 232.0f, 1.0f}, {0, 0.0f, -0.95f, 0.0f, 0.3f, 0, 0}}}, // a leaf: the wood
  {10, {{1, 0.0f, -0.62f, 1.04f, 38.0f, 142.0f, 1.0f}, {1, 0.0f, 0.62f, 1.04f, 218.0f, 322.0f, 1.0f}, {1, 0.0f, 0.0f, 0.2f, 0.0f, 360.0f, 1.0f}}}, // an eye: the Drowned Eye
  {11, {{1, 0.0f, 0.12f, 0.46f, 0.0f, 180.0f, 1.5f}, {0, -0.46f, 0.12f, -0.7f, -0.5f, 0, 0}, {0, 0.46f, 0.12f, 0.7f, -0.5f, 0, 0}, {0, -0.7f, -0.5f, 0.7f, -0.5f, 0, 0}, {1, 0.0f, -0.78f, 0.1f, 0.0f, 360.0f, 1.0f}}}, // a bell: the crier
  {12, {{1, 0.0f, -0.24f, 0.5f, 148.0f, 392.0f, 1.0f}, {0, -0.43f, 0.03f, 0.0f, 0.9f, 0, 0}, {0, 0.43f, 0.03f, 0.0f, 0.9f, 0, 0}, {1, 0.0f, -0.24f, 0.16f, 200.0f, 300.0f, 1.0f}}}, // a drop: the cistern
  {13, {{1, -0.4f, 0.3f, 0.42f, 10.0f, 170.0f, 0.8f}, {1, 0.42f, 0.38f, 0.42f, 190.0f, 350.0f, 0.8f}, {1, -0.4f, -0.5f, 0.42f, 10.0f, 170.0f, 0.8f}, {1, 0.42f, -0.42f, 0.42f, 190.0f, 350.0f, 0.8f}}}, // two waves: the mill's race
  {14, {{0, -0.72f, 0.16f, 0.72f, 0.16f, 0, 0}, {1, 0.0f, 0.16f, 0.66f, 180.0f, 360.0f, 1.3f}, {0, 0.16f, 0.16f, 0.62f, 0.9f, 0, 0}}}, // a bowl and what is ground in it: the physician
  {15, {{0, -0.62f, 0.82f, 0.62f, 0.82f, 0, 0}, {0, 0.62f, 0.82f, 0.62f, -0.82f, 0, 0}, {0, 0.62f, -0.82f, -0.62f, -0.82f, 0, 0}, {0, -0.62f, -0.82f, -0.62f, 0.82f, 0, 0}, {0, -0.24f, 0.82f, -0.24f, -0.82f, 0, 0}, {0, 0.12f, 0.34f, 0.36f, 0.34f, 0, 0}}}, // a book, shut: the Censor
  {16, {{1, 0.06f, 0.52f, 0.32f, -20.0f, 190.0f, 1.0f}, {1, -0.02f, -0.34f, 0.62f, 120.0f, 372.0f, 0.74f}, {0, -0.26f, 0.48f, -0.36f, 0.08f, 0, 0}}}, // a swan: the gardens
  {17, {{1, 0.06f, 0.0f, 0.8f, 70.0f, 290.0f, 1.0f}, {1, 0.44f, 0.0f, 0.74f, 108.0f, 252.0f, 1.0f}}}, // a moon: the masque
  {18, {{0, 0.0f, 0.88f, 0.58f, 0.0f, 0, 0}, {0, 0.58f, 0.0f, 0.0f, -0.88f, 0, 0}, {0, 0.0f, -0.88f, -0.58f, 0.0f, 0, 0}, {0, -0.58f, 0.0f, 0.0f, 0.88f, 0, 0}, {0, -0.14f, 0.34f, -0.3f, 0.06f, 0, 0}}}, // a pane of glass: the gallery
  {19, {{0, -0.62f, -0.6f, 0.62f, -0.6f, 0, 0}, {0, -0.62f, -0.6f, -0.7f, 0.52f, 0, 0}, {0, -0.7f, 0.52f, -0.3f, -0.02f, 0, 0}, {0, -0.3f, -0.02f, 0.0f, 0.72f, 0, 0}, {0, 0.0f, 0.72f, 0.3f, -0.02f, 0, 0}, {0, 0.3f, -0.02f, 0.7f, 0.52f, 0, 0}, {0, 0.7f, 0.52f, 0.62f, -0.6f, 0, 0}}}, // a crown: the throne
  {20, {{1, -0.44f, 0.06f, 0.38f, 0.0f, 360.0f, 1.25f}, {1, 0.44f, 0.06f, 0.38f, 0.0f, 360.0f, 1.25f}, {1, -0.4f, 0.5f, 0.4f, 0.0f, 74.0f, 1.1f}, {1, 0.4f, 0.5f, 0.4f, 106.0f, 180.0f, 1.1f}, {0, 0.0f, 0.3f, 0.0f, -0.82f, 0, 0}}}, // a moth: the Moth
}; return Q; }
inline F signAt(int place, F x, F y) {
  F q = 9; for (auto &s : signs().at(place)) { if (!s.arc) { q = mn(q, seg2(x, y, {s.a, s.b}, {s.c, s.d})); continue; }
    F u = x - s.a, v = (y - s.b) / s.k, an = std::atan2(v, u) / D2R, off = md(an - s.d, 360); bool whole = s.e - s.d >= 360; if (whole || off <= s.e - s.d) q = mn(q, ab(std::hypot(u, v) - s.c) * mn(1, s.k)); else for (F e : {s.d, s.e}) q = mn(q, std::hypot(x - s.a - std::cos(e * D2R) * s.c, y - s.b - std::sin(e * D2R) * s.c * s.k)); }
  return q;
}
const int STONES = 20; const F PITCH = TAU / STONES, WR = 2.3f, WRO = 2.16f, WRI = 1.47f, WTH = .21f, WMID = (WRO + WRI) / 2; const int PLACE_OF[20] = {9, 5, 1, 13, 10, 7, 16, 3, 12, 18, 2, 15, 8, 11, 6, 20, 19, 4, 14, 17}; const int OAK = 17;
/** The wheel at t (its middle at 0, its face to +z), turned by `turn`; `lit`: the stone the tongue has stopped on, which burns. */
inline void wheel(Scene &S, T t, F turn_, int lit = -1) {
  Put P(S, t); int st = S.m("stone"), wo = S.m("wood"), pl = S.m("glowin"); auto pol = [turn_](V p, F &r, F &a) { r = std::hypot(p.x, p.y); a = md(std::atan2(p.x, p.y) - turn_, TAU); };
  struct Own { F ri, w, tip, g; }; static Own own[20]; for (int k = 0; k < 20; k++) { bool b = PLACE_OF[k] % 5 == 0; own[k] = {WRI + .10f * (h1(k, 301) - .5f) + (b ? -.05f : 0), .06f * (h1(k, 302) - .5f) + (b ? .02f : 0), .09f * (h1(k, 303) - .5f), .014f + .012f * h1(k, 304)}; }
  P("stone", {0, 0, 0}, {2.35f, 2.35f, .32f}, [=](V p) { F r, a; pol(p, r, a); if (r < WRI - .35f || r > WR + .2f) return mx(WRI - .19f - r, r - WR, ab(p.z) - .3f); int k = (int)std::floor(a / PITCH + .5f) % STONES; F da = md(a + PITCH / 2, PITCH) - PITCH / 2; const Own &q = own[k]; F tt = r * std::sin(da), side = r * std::sin(ab(da) - PITCH / 2) + q.g, w = p.z - q.w - q.tip * (r - WMID);
      F e0 = -side, e1 = r - q.ri, e2 = WTH - w, n = n2(tt * 9 + k * 7, r * 9, 302), nn = n2(tt * 5 + k * 3, w * 7 + r * 4, 303), cut = .022f + .075f * mx(0, n - .42f) + (h2(k, tt > 0, 304) > .55f ? .07f : 0) * mx(0, 1 - e1 * 5); F d = mx(mx(side, q.ri - r + .03f * (nn - .5f)), mx(r - WRO, ab(w) - WTH)); d = mx(d, (cut - mn(e0 + e2, e1 + e2, e0 + e1)) * .7071f);
      // (the sign: cut in)
      if (w > WTH - .06f && d < .06f) { F s = signAt(PLACE_OF[k], tt / .212f, (r - WMID) / .262f) * .22f - .031f; d = mx(d, -mx(s, WTH - .045f - w)); } return d * .8f; },
    [=](V p, Surf &s) { F r, a; pol(p, r, a); int k = (int)std::floor(a / PITCH + .5f) % STONES; F da = md(a + PITCH / 2, PITCH) - PITCH / 2, tt = r * std::sin(da), m = r - WMID; bool face = p.z > WTH - .075f + own[k].w, black = PLACE_OF[k] % 5 == 0; F cr = (h1(k, 306) - .5f) * .3f, bend = tt - cr - .24f * (n2(r * 6, k, 305) - .5f) - m * (h1(k, 307) - .5f) * .9f; F v; F side = r * std::sin(ab(da) - PITCH / 2) + own[k].g;
      if (face && side > -.034f) { s.m = pl; s.gk = 3; s.glow = cl(3.4f - 5.f * m + 2.f * (n2(r * 14, k * 3, 4) - .5f), .8f, 7); return; } // (the light presses through the joints)
      if (k == OAK) { s.m = wo; v = .3f + (n2(tt * 17 + std::sin(r * 7) * .7f, r * 2.2f, 306) - .5f) * 2.4f; if (std::hypot(tt - .12f, m * .7f + .12f) < .035f) v = -1.9f; }
      else { v = (black ? -2.6f : 0) + (h1(k, 308) - .5f) * (black ? .3f : 1.4f) + (n2(tt * 5 + k * 5, r * 5, 307) - .5f) * (black ? .6f : 1.1f); if (!black && ab(md(m * 6.5f + tt * (h1(k, 309) - .5f) * 6 + n2(tt * 4, k, 308) * 1.3f, 1) - .5f) > .455f) v -= .7f; if (face && ab(bend) < .011f && h1(k, 310) > .45f && n2(r * 5, k * 3, 309) > .3f) v -= 2.2f; if (n2(tt * 11 + 3, r * 11 + k, 310) > .80f) v -= 1; Cell c = cell2(tt * 8 + k, r * 8, 5, .9f); if (c.e < .05f && h1(c.id, 3) > .55f) v -= .9f; }
      if (face) { F q = signAt(PLACE_OF[k], tt / .212f, m / .262f) * .22f; if (q < .0319f) { if (k == lit) { s.m = pl; s.gk = 3; s.glow = 7.4f; return; } v = k == OAK ? -3.f : black ? 1.6f : -3.0f; } else if (q < .052f) v += black ? 0.6f : .8f; }
      s.v += v; if (black) s.m = st; }, .8f);
  // THE HOOP: three lengths of iron, lapped and bolted; a peg at each joint
  const F LAPS[3] = {.42f, 2.7f, 4.55f}; auto lap = [=](F a) { F q = 9; for (F c : LAPS) q = mn(q, ab(a - c)); return q; };
  P("iron", {0, 0, .08f}, {2.55f, 2.55f, .46f}, [=](V p) { F r, a; pol(p, r, a); if (r < WRO - .17f) return WRO - .09f - r; F over = lap(a) < .12f ? .03f : 0, dent = .02f * (n2(a * 3.2f, 1, 311) - .5f); F d = mx(ab(r - (WRO + WR) / 2 - dent - over / 2) - (WR - WRO) / 2 - over / 2, ab(p.z) - .235f - over); F j = (fr(a / PITCH) - .5f) * PITCH * r; d = mn(d, cap({j, p.z, r}, {0, .20f, WRO + .065f}, {0, .42f, WRO + .07f}, .05f, .045f), len(V{j, (p.z - .44f) * 1.2f, r - WRO - .07f}) - .066f); if (over > 0) d = mn(d, len(V{(lap(a) - .06f) * r, r - WRO - .07f, p.z - .27f}) - .04f); return d * .9f; },
    [=](V p, Surf &s) { F r, a; pol(p, r, a); if (n2(a * 11, r * 9, 312) > .66f) s.v -= 1; if (lap(a) < .12f && lap(a) > .10f) s.v -= 1.8f; if (p.z > .33f) s.v += 1.2f; });
  // WHAT HOLDS IT TOGETHER
  auto near = [=](V p, F at_, F &tt, F &rr) { F r, a; pol(p, r, a); F d = md(a - at_ + PI, TAU) - PI; tt = r * std::sin(d); rr = r * std::cos(d); };
  auto spot = [=](F at_, F r) { F a = at_ + turn_; return V{std::sin(a) * r, std::cos(a) * r, WTH}; };
  struct Cr { F k, at; }; for (auto &q : {Cr{6, .13f}, Cr{6, -.12f}, Cr{13.1f, .02f}, Cr{9.12f, .05f}}) { F an = q.k * PITCH, ra = WMID + q.at; P("iron", spot(an, ra), {.26f, .26f, .1f}, [=](V p) { F tt, r; near(p, an, tt, r); F s = tt + (r - WMID) * .25f; F d = mx(ab(s) - .165f, mx(ab(r - ra) - .032f, ab(p.z - WTH - .03f) - .04f)); for (F e : {-.135f, .135f}) d = mn(d, len(V{s - e, r - ra, p.z - WTH - .07f}) - .032f); return d; }); }
  for (F kk : {10.5f, 14.5f}) P("rope", spot(kk * PITCH, WMID + .05f), {.56f, .56f, .36f}, [=](V p) { F tt, r; near(p, kk * PITCH, tt, r); F c = mx(ab(r - WMID - .05f) - .44f, ab(p.z) - .26f), n = fr(tt / .075f + r * 1.2f) - .5f; return mx(ab(c) - .034f + ab(n) * .024f, ab(tt) - .155f) * .75f; }, [=](V p, Surf &s) { F tt, r; near(p, kk * PITCH, tt, r); F n = fr(tt / .075f + r * 1.2f) - .5f; s.v += ab(n) > .36f ? -2.4f : fr(r * 9 + tt * 12) < .3f ? -1 : .3f; });
  struct Wd { F j, big; }; for (auto &q : {Wd{2.5f, 1}, Wd{15.5f, 1.25f}, Wd{18.5f, .9f}, Wd{8.5f, 1.05f}}) P("wood", spot(q.j * PITCH, WRI + .26f), {.24f, .24f, .24f}, [=](V p) { F tt, r; near(p, q.j * PITCH, tt, r); F e = (r - WRI - .08f) / .3f; return mx(mx(ab(tt - .01f) - .05f * q.big * mn(1, .55f + e * .6f), ab(r - WRI - .22f) - .17f), mx(p.z - WTH - .06f - .09f * e * q.big, -p.z)) * .9f; }, [](V p, Surf &s) { s.v += n2(p.x * 30, p.y * 30, 3) > .6f ? -.6f : .6f; });
}
/** One of the two wagon wheels it rolls on (its face to +z): an iron tyre, five spokes, a nave. */
inline void roller(Scene &S, T t, F an) { Put P(S, t); int iw = S.m("iron"); const F r0 = .39f; P("wood", {0, 0, 0}, {.42f, .42f, .2f}, [=](V p) { F q = std::hypot(p.x, p.y), a = std::atan2(p.x, p.y) - an; return mx(mn(ab(q - r0 + .045f) - .045f, q - .10f, mx(ab(std::sin(a * 2.5f)) * q * .4f - .026f, q - r0)), ab(p.z) - (q < .1f ? .17f : .06f)) * .8f; }, [=](V p, Surf &s) { F q = std::hypot(p.x, p.y); if (q > r0 - .03f || q < .055f) { s.m = iw; } else if (q > r0 - .09f) s.v -= .3f; }); }
