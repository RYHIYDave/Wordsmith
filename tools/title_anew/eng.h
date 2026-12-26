// THE TITLE'S PAINTER, THE ENGINE: things are built solid out of shapes (distances to a skin), lit, and then painted dot by dot out of a table of inks.
// Nothing smooth reaches a picture: a dot is looked at in N x N places; the part most of them see owns it, in the tone of the middle one of them.
//   THE TONE of a dot grows as the eye sees light, by doublings: T = 2.6 log2(1 + light) + what the thing itself is there (its own working, its edge).
//   ITS COLOUR: every stuff has nine inks, dark to light; each kind of light (fire, moon, rune ...) has nine of its own, laid over the stuff's in two hard
//   steps where that kind is most of the light there.
//   Lengths: 1 is a man's metre, more or less. x to the right, y up, z toward the eye.
#pragma once
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <functional>
#include <map>
#include <string>
#include <vector>
#include <omp.h>
using std::string; using std::vector; using std::function; using std::map;
typedef float F;
const F PI = 3.14159265f, TAU = 6.2831853f, D2R = PI / 180;
struct V { F x = 0, y = 0, z = 0; };
inline V operator+(V a, V b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
inline V operator-(V a, V b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
inline V operator-(V a) { return {-a.x, -a.y, -a.z}; }
inline V operator*(V a, F k) { return {a.x * k, a.y * k, a.z * k}; }
inline V operator*(F k, V a) { return a * k; }
inline V operator*(V a, V b) { return {a.x * b.x, a.y * b.y, a.z * b.z}; }
inline V operator/(V a, F k) { return a * (1 / k); }
inline V &operator+=(V &a, V b) { a = a + b; return a; }
inline F dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
inline F len(V a) { return std::sqrt(dot(a, a)); }
inline V nrm(V a) { F l = len(a); return l > 1e-9f ? a / l : V{0, 1, 0}; }
inline V cross(V a, V b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
inline F mn(F a, F b) { return a < b ? a : b; }
inline F mx(F a, F b) { return a > b ? a : b; }
inline F mn(F a, F b, F c) { return mn(a, mn(b, c)); }
inline F mx(F a, F b, F c) { return mx(a, mx(b, c)); }
inline F mn(F a, F b, F c, F d) { return mn(mn(a, b), mn(c, d)); }
inline F mx(F a, F b, F c, F d) { return mx(mx(a, b), mx(c, d)); }
inline F ab(F a) { return a < 0 ? -a : a; }
inline F cl(F a, F lo = 0, F hi = 1) { return a < lo ? lo : a > hi ? hi : a; }
inline F mix(F a, F b, F t) { return a + (b - a) * t; }
inline V mix(V a, V b, F t) { return a + (b - a) * t; }
inline F ss(F a, F b, F x) { F t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }
inline F fr(F x) { return x - std::floor(x); }
inline F md(F x, F m) { return x - m * std::floor(x / m); }
inline V vabs(V a) { return {ab(a.x), ab(a.y), ab(a.z)}; }
inline V vmin(V a, V b) { return {mn(a.x, b.x), mn(a.y, b.y), mn(a.z, b.z)}; }
inline V vmax(V a, V b) { return {mx(a.x, b.x), mx(a.y, b.y), mx(a.z, b.z)}; }

// --- chance that is always the same ---
inline uint32_t hsh(uint32_t n) { n = (n ^ (n >> 13)) * 1274126177u; n = (n ^ (n >> 15)) * 1911520717u; return n ^ (n >> 16); }
inline F h1(int i, int s = 0) { return hsh((uint32_t)i * 374761393u + (uint32_t)s * 1442695041u) / 4294967296.0f; }
inline F h2(int i, int j, int s = 0) { return hsh((uint32_t)i * 374761393u + (uint32_t)j * 668265263u + (uint32_t)s * 1442695041u) / 4294967296.0f; }
inline F h3(int i, int j, int k, int s = 0) { return hsh((uint32_t)i * 374761393u + (uint32_t)j * 668265263u + (uint32_t)k * 2246822519u + (uint32_t)s * 1442695041u) / 4294967296.0f; }
inline F n1(F x, int s = 0) { int i = (int)std::floor(x); F f = x - i, u = f * f * (3 - 2 * f); return h1(i, s) * (1 - u) + h1(i + 1, s) * u; }
inline F n2(F x, F y, int s = 0) {
  int i = (int)std::floor(x), j = (int)std::floor(y); F fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return mix(mix(h2(i, j, s), h2(i + 1, j, s), u), mix(h2(i, j + 1, s), h2(i + 1, j + 1, s), u), v);
}
inline F n3(V p, int s = 0) {
  int i = (int)std::floor(p.x), j = (int)std::floor(p.y), k = (int)std::floor(p.z); F fx = p.x - i, fy = p.y - j, fz = p.z - k;
  F u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
  return mix(mix(mix(h3(i, j, k, s), h3(i + 1, j, k, s), u), mix(h3(i, j + 1, k, s), h3(i + 1, j + 1, k, s), u), v),
             mix(mix(h3(i, j, k + 1, s), h3(i + 1, j, k + 1, s), u), mix(h3(i, j + 1, k + 1, s), h3(i + 1, j + 1, k + 1, s), u), v), w);
}
inline F fb2(F x, F y, int o, int s = 0) { F a = 0, k = 0.5f, t = 0; for (int i = 0; i < o; i++) { a += k * n2(x, y, s + i); t += k; x = x * 2.03f + 7.1f; y = y * 2.03f + 3.7f; k *= 0.5f; } return a / t; }
inline F fb3(V p, int o, int s = 0) { F a = 0, k = 0.5f, t = 0; for (int i = 0; i < o; i++) { a += k * n3(p, s + i); t += k; p = p * 2.03f + V{7.1f, 3.7f, 5.3f}; k *= 0.5f; } return a / t; }
/** The nearest of the points strewn over a plane, one to a square: d how far, e how much further the next one is, id which, c where. */
struct Cell { F d, e; int id; F cx, cy; };
inline Cell cell2(F x, F y, int s = 0, F jit = 0.8f) {
  int i = (int)std::floor(x), j = (int)std::floor(y); Cell c{9, 9, 0, 0, 0}; F b = 9;
  for (int v = -1; v <= 1; v++) for (int u = -1; u <= 1; u++) {
    F cx = i + u + 0.5f + jit * (h2(i + u, j + v, s) - 0.5f), cy = j + v + 0.5f + jit * (h2(i + u, j + v, s + 1) - 0.5f), d = std::hypot(x - cx, y - cy);
    if (d < c.d) { b = c.d; c.d = d; c.id = (i + u) * 7919 + (j + v) * 104729; c.cx = cx; c.cy = cy; } else if (d < b) b = d;
  }
  c.e = b - c.d; return c;
}

// --- shapes: how far a point is from their skin, below nothing inside ---
inline F smin(F a, F b, F k) { F h = mx(k - ab(a - b), 0) / k; return mn(a, b) - h * h * k * 0.25f; }
inline F smax(F a, F b, F k) { return -smin(-a, -b, k); }
inline F sph(V p, V c, F r) { return len(p - c) - r; }
inline F ell(V p, V c, V r) { V q = p - c, a = {q.x / r.x, q.y / r.y, q.z / r.z}, b = {q.x / (r.x * r.x), q.y / (r.y * r.y), q.z / (r.z * r.z)}; F k0 = len(a), k1 = len(b); return k1 < 1e-6f ? -mn(r.x, r.y, r.z) : k0 * (k0 - 1) / k1; }
inline F box(V p, V c, V r) { V q = vabs(p - c) - r; return len(vmax(q, {0, 0, 0})) + mn(mx(q.x, q.y, q.z), 0); }
inline F rbox(V p, V c, V r, F e) { return box(p, c, r - V{e, e, e}) - e; }
/** (its twelve edges cut off by e) */
inline F cbox(V p, V c, V r, F e) { V q = vabs(p - c) - r; F d = mx(q.x, q.y, q.z), k = 0.70711f; return mx(d, mx((q.x + q.y + e) * k, (q.y + q.z + e) * k, (q.x + q.z + e) * k)); }
/** From a to b, ra thick there, rb here. */
inline F cap(V p, V a, V b, F ra, F rb) {
  V ba = b - a, pa = p - a; F l2 = dot(ba, ba); if (l2 < 1e-10f) return len(pa) - mx(ra, rb);
  F rr = ra - rb, a2 = l2 - rr * rr, il2 = 1 / l2, y = dot(pa, ba), z = y - l2; V xq = pa * l2 - ba * y; F x2 = dot(xq, xq), y2 = y * y * l2, z2 = z * z * l2, k = (rr < 0 ? -1.f : 1.f) * rr * rr * x2;
  if (a2 <= 0) { F t = cl(y * il2); return len(pa - ba * t) - mix(ra, rb, t); }
  if ((z < 0 ? -1.f : 1.f) * a2 * z2 > k) return std::sqrt(x2 + z2) * il2 - rb;
  if ((y < 0 ? -1.f : 1.f) * a2 * y2 < k) return std::sqrt(x2 + y2) * il2 - ra;
  return (std::sqrt(x2 * a2 * il2) + y * rr) * il2 - ra;
}
inline F cap(V p, V a, V b, F r) { V pa = p - a, ba = b - a; F t = cl(dot(pa, ba) / (dot(ba, ba) + 1e-9f)); return len(pa - ba * t) - r; }
inline F torus(V p, V c, F R, F r) { V q = p - c; return std::hypot(std::hypot(q.x, q.y) - R, q.z) - r; } // (lying in the plane x, y)
/** A round bar along y from y0 to y1. */
inline F cyl(V p, V c, F r, F y0, F y1) { F d = std::hypot(p.x - c.x, p.z - c.z) - r, e = mx(y0 - p.y, p.y - y1); return mn(mx(d, e), 0) + std::hypot(mx(d, 0), mx(e, 0)); }
/** How far along a to b the nearest place is (0 to 1), and how far away. */
inline F along(V p, V a, V b, F &t) { V pa = p - a, ba = b - a; t = cl(dot(pa, ba) / (dot(ba, ba) + 1e-9f)); return len(pa - ba * t); }
inline V rx(V p, F a) { F c = std::cos(a), s = std::sin(a); return {p.x, c * p.y - s * p.z, s * p.y + c * p.z}; }
inline V ry(V p, F a) { F c = std::cos(a), s = std::sin(a); return {c * p.x + s * p.z, p.y, -s * p.x + c * p.z}; }
inline V rz(V p, F a) { F c = std::cos(a), s = std::sin(a); return {c * p.x - s * p.y, s * p.x + c * p.y, p.z}; }
/** Flat shapes: how far a place on a plane is from a line of points; from the inside of a shut one. */
struct P2 { F x, y; };
inline F seg2(F x, F y, P2 a, P2 b) { F u = b.x - a.x, v = b.y - a.y, t = cl(((x - a.x) * u + (y - a.y) * v) / (u * u + v * v + 1e-9f)); return std::hypot(x - a.x - u * t, y - a.y - v * t); }
inline F poly2(F x, F y, const vector<P2> &q) {
  F d = 1e9f; bool in = false; size_t n = q.size();
  for (size_t i = 0, j = n - 1; i < n; j = i++) { d = mn(d, seg2(x, y, q[i], q[j])); if ((q[i].y > y) != (q[j].y > y) && x < (q[j].x - q[i].x) * (y - q[i].y) / (q[j].y - q[i].y) + q[i].x) in = !in; }
  return in ? -d : d;
}
/** A flat shape's distance d made h thick to both sides of z, its rims cut by e. */
inline F thick(F d, F z, F h, F e = 0) { F w = ab(z) - h; F r = mn(mx(d, w), 0) + std::hypot(mx(d, 0), mx(w, 0)); return e > 0 ? mx(r, (d + w + e) * 0.70711f) : r; }

// --- where a thing stands and how it is turned ---
struct T {
  V a{1, 0, 0}, b{0, 1, 0}, c{0, 0, 1}, t{0, 0, 0}; F s = 1; // (its own ways as the world has them)
  V in(V p) const { V q = (p - t) / s; return {dot(q, a), dot(q, b), dot(q, c)}; }
  V dir(V p) const { return a * p.x + b * p.y + c * p.z; }
  V out(V p) const { return dir(p) * s + t; }
};
inline T operator*(const T &o, const T &i) { T r; r.a = o.dir(i.a); r.b = o.dir(i.b); r.c = o.dir(i.c); r.t = o.out(i.t); r.s = o.s * i.s; return r; }
inline T at(V t, F s = 1) { T r; r.t = t; r.s = s; return r; }
inline T turn(F x, F y, F z) { // (degrees: first about z, then x, then y)
  T r; auto f = [&](V p) { return ry(rx(rz(p, z * D2R), x * D2R), y * D2R); }; r.a = f({1, 0, 0}); r.b = f({0, 1, 0}); r.c = f({0, 0, 1}); return r;
}
/** Its y along `up`, its z as near `face` as may be. */
inline T basis(V t, V up, V face, F s = 1) { T r; r.b = nrm(up); r.a = nrm(cross(r.b, face)); r.c = cross(r.a, r.b); r.t = t; r.s = s; return r; }

// --- inks ---
struct RGB { F r = 0, g = 0, b = 0; };
inline RGB hex(const char *s) { if (*s == '#') s++; unsigned v = strtoul(s, 0, 16); return {F(v >> 16 & 255), F(v >> 8 & 255), F(v & 255)}; }
inline RGB mix(RGB a, RGB b, F t) { return {mix(a.r, b.r, t), mix(a.g, b.g, t), mix(a.b, b.b, t)}; }
struct Ramp { RGB c[9]; };
/** Nine inks from as many as are told (2 to 9), spread evenly. */
inline Ramp ramp(std::initializer_list<const char *> l) { vector<RGB> k; for (auto s : l) k.push_back(hex(s)); Ramp r; for (int i = 0; i < 9; i++) { F u = i / 8.f * (k.size() - 1); int a = mn((int)u, (int)k.size() - 2); r.c[i] = mix(k[a], k[a + 1], u - a); } return r; }
struct Stuff { string name; Ramp ink; F gloss = 0; F facet = 0; F jit = 0.35f; F takes = 1; F least = 0; F seam = 1.8f; F edge = 1; F step = 0; F tint = 1; };
struct Kind { Ramp ink; F k1 = 0.4f, k2 = 0.78f; }; // (a kind of light)

struct Surf { int m = 0; F v = 0, gloss = -1, glow = -1; V n; F edge = 1; int gk = -1; F facet = -1; F least = -1; bool noAo = false; F take = 1; };
typedef function<F(V)> SDF;
typedef function<void(V, Surf &)> Paint;
struct Obj { SDF f; V lo, hi; T t; int m = 0; int part = 0; int who = 0; F k = 0.9f; Paint paint; bool shade = true, seen = true, lamp = false; V wlo, whi; F bold = 1; int lay = 0; };
struct Lamp { V p; F pow = 3; F r = 2; int kind = 1; bool sh = true; bool sun = false; F wrap = 0; int skip = 0; F reach = 1e9f; function<F(V)> gate; F size = 0; };

struct Cam { V o{0, 1, 5}, a{1, 0, 0}, b{0, 1, 0}, c{0, 0, 1}; F f = 1; F cx = 0, cy = 0; bool flat = false; F upx = 50; }; // (f: dots for a slope of 1; cx, cy: the picture's place it looks straight at)
inline Cam look(V o, V at, F f, F cx, F cy, F roll = 0) { Cam c; c.o = o; c.c = nrm(o - at); c.a = nrm(cross({0, 1, 0}, c.c)); c.b = cross(c.c, c.a); if (roll) { V a = c.a * std::cos(roll) + c.b * std::sin(roll); c.b = cross(c.c, a); c.a = a; } c.f = f; c.cx = cx; c.cy = cy; return c; }
struct Dot { int part = -1, who = 0, m = 0, lay = 0; F T = 0; F w[6] = {0, 0, 0, 0, 0, 0}; F z = 1e9f; F glow = -1; int gk = -1; V n, p; F own = 0; };

struct Scene {
  vector<Obj> O; vector<Stuff> M; vector<Kind> K; vector<Lamp> L; map<string, int> mi;
  Cam cam; int W = 633, H = 292; V amb{0.35f, 0.5f, 0.2f}; F amb0 = 0.35f; // (what the dark itself gives: from above, from the left, from the front)
  F dotAt = 0.02f; // (how large a dot is where the middle of things is)
  function<bool(V o, V d, F t, Dot &)> sky; // (what is seen where nothing stands)
  F aoR = 0.5f; F gain = 2.6f; int nextPart = 1; function<F(V, V)> extra; // (light from all round at a place, facing n)
  int stuff(string n, Ramp r, F gloss = 0, F facet = 0, F jit = 0.35f) { Stuff s; s.name = n; s.ink = r; s.gloss = gloss; s.facet = facet; s.jit = jit; M.push_back(s); mi[n] = M.size() - 1; return M.size() - 1; }
  int m(const string &n) const { auto i = mi.find(n); if (i == mi.end()) { fprintf(stderr, "no stuff %s\n", n.c_str()); exit(1); } return i->second; }
  Obj &add(SDF f, V lo, V hi, int mat, T t = T(), Paint p = nullptr) {
    Obj o; o.f = f; o.lo = lo; o.hi = hi; o.m = mat; o.t = t; o.paint = p; o.part = nextPart++; o.who = who; o.lay = lay;
    o.wlo = {1e9f, 1e9f, 1e9f}; o.whi = {-1e9f, -1e9f, -1e9f};
    for (int i = 0; i < 8; i++) { V q = t.out({i & 1 ? hi.x : lo.x, i & 2 ? hi.y : lo.y, i & 4 ? hi.z : lo.z}); o.wlo = vmin(o.wlo, q); o.whi = vmax(o.whi, q); }
    O.push_back(o); return O.back();
  }
  int who = 0, lay = 0;
};
inline F boxD(V p, V lo, V hi) { V q = vmax(vmax(lo - p, p - hi), {0, 0, 0}); return len(q); }
struct Cand { int i; F t0, t1; };
/** The things in a tree of boxes, so that a line or a place asks only after what is near it. */
struct Tree {
  struct N { V lo, hi; int a, b; }; // (b < 0: the thing a)
  vector<N> n; vector<int> id;
  void make(const vector<Obj> &O) { n.clear(); id.resize(O.size()); for (size_t i = 0; i < O.size(); i++) id[i] = i; n.reserve(O.size() * 2); if (!O.empty()) grow(O, 0, O.size()); }
  int grow(const vector<Obj> &O, int l, int r) {
    int me = n.size(); n.push_back({}); V lo{1e9f, 1e9f, 1e9f}, hi{-1e9f, -1e9f, -1e9f}; for (int i = l; i < r; i++) { lo = vmin(lo, O[id[i]].wlo); hi = vmax(hi, O[id[i]].whi); }
    int a, b; if (r - l == 1) { a = id[l]; b = -1; } else {
      V clo{1e9f, 1e9f, 1e9f}, chi{-1e9f, -1e9f, -1e9f}; for (int i = l; i < r; i++) { V c = (O[id[i]].wlo + O[id[i]].whi) * .5f; clo = vmin(clo, c); chi = vmax(chi, c); } V e = chi - clo; int ax = e.x > e.y && e.x > e.z ? 0 : e.y > e.z ? 1 : 2;
      auto key = [&](int i) { V c = O[i].wlo + O[i].whi; return ax == 0 ? c.x : ax == 1 ? c.y : c.z; }; int m = (l + r) / 2; std::nth_element(id.begin() + l, id.begin() + m, id.begin() + r, [&](int p, int q) { return key(p) < key(q); }); a = grow(O, l, m); b = grow(O, m, r); }
    n[me] = {lo, hi, a, b}; return me;
  }
  template <class G> void line(V o, V iv, F tmax, G g) const {
    if (n.empty()) return; int st[64], k = 0; st[k++] = 0;
    while (k) { const N &q = n[st[--k]]; F ax = (q.lo.x - o.x) * iv.x, bx = (q.hi.x - o.x) * iv.x, ay = (q.lo.y - o.y) * iv.y, by = (q.hi.y - o.y) * iv.y, az = (q.lo.z - o.z) * iv.z, bz = (q.hi.z - o.z) * iv.z; F t0 = mx(mx(mn(ax, bx), mn(ay, by)), mn(az, bz)), t1 = mn(mn(mx(ax, bx), mx(ay, by)), mx(az, bz)); if (t1 < 0 || t0 > t1 || t0 > tmax) continue; if (q.b < 0) g(q.a, mx(t0, 0), mn(t1, tmax)); else { st[k++] = q.a; st[k++] = q.b; } }
  }
  template <class G> void ball(V p, F r, G g) const { if (n.empty()) return; int st[64], k = 0; st[k++] = 0; while (k) { const N &q = n[st[--k]]; if (boxD(p, q.lo, q.hi) >= r) continue; if (q.b < 0) g(q.a); else { st[k++] = q.a; st[k++] = q.b; } } }
};
struct Tracer {
  const Scene &S; const Tree &B; vector<Cand> c;
  Tracer(const Scene &s, const Tree &b) : S(s), B(b) { c.reserve(256); }
  void gather(V o, V d, F tmax, bool shade, int skip) {
    c.clear(); V iv{1 / (ab(d.x) < 1e-9f ? 1e-9f : d.x), 1 / (ab(d.y) < 1e-9f ? 1e-9f : d.y), 1 / (ab(d.z) < 1e-9f ? 1e-9f : d.z)};
    B.line(o, iv, tmax, [&](int i, F t0, F t1) { const Obj &q = S.O[i]; if (shade ? !q.shade || (skip && q.who == skip) : !q.seen) return; c.push_back({i, t0, t1}); });
    std::sort(c.begin(), c.end(), [](const Cand &a, const Cand &b) { return a.t0 < b.t0; });
  }
  /** The first thing met on a line; each is followed by itself between its box's two sides. */
  bool hit(V o, V d, F tmax, F eps, int &who, F &t, bool any = false, int skip = 0) {
    gather(o, d, tmax, any, skip); F best = tmax; who = -1;
    for (auto &q : c) {
      if (q.t0 >= best) break;
      const Obj &b = S.O[q.i]; V lo = b.t.in(o), ld{dot(d, b.t.a), dot(d, b.t.b), dot(d, b.t.c)}; F is = 1 / b.t.s, u = q.t0, end = mn(q.t1, best);
      for (int n = 0; n < 220 && u < end; n++) { F e = b.f(lo + ld * (u * is)) * b.t.s; if (e < eps) { best = u; who = q.i; break; } u += mx(e * b.k, eps * 0.7f); }
      if (any && who >= 0) return true;
    }
    t = best; return who >= 0;
  }
};
inline V gradOf(const Obj &o, V l, F e) { V g; const V k[4] = {{1, -1, -1}, {-1, -1, 1}, {-1, 1, -1}, {1, 1, 1}}; for (auto &q : k) g += q * o.f(l + q * e); return nrm(g); }

struct Render {
  Scene &S; int NS; vector<Dot> D; int W, H, X0, Y0;
  Render(Scene &s, int ns, int x0 = 0, int y0 = 0, int w = 0, int h = 0) : S(s), NS(ns), W(w ? w : s.W), H(h ? h : s.H), X0(x0), Y0(y0) { D.resize(W * H); }
  struct Smp { int part, who, m, gk, lay; F T, z, glow, bold; F w[6]; V n, p; };
  bool sample(Tracer &tr, F px, F py, Smp &r) {
    const Cam &C = S.cam; F u = (px - C.cx) / C.f, v = -(py - C.cy) / C.f; V d = nrm(C.a * u + C.b * v - C.c), o = C.o;
    if (C.flat) { o = C.o + C.a * ((px - C.cx) / C.upx) - C.b * ((py - C.cy) / C.upx); d = -C.c; }
    int i; F t; F eps = S.dotAt * 0.05f; if (!tr.hit(o, d, 1e5f, eps, i, t)) return false;
    shade(tr, i, o + d * t, d, t, r); return true;
  }
  void shade(Tracer &tr, int i, V p, V d, F t, Smp &r) {
    const Obj &b = S.O[i]; V l = b.t.in(p); F ds = S.dotAt / b.t.s; Surf s; s.m = b.m; V ln = gradOf(b, l, ds * 0.3f); s.n = ln;
    if (b.paint) b.paint(l, s);
    const Stuff &M = S.M[s.m]; F fc = s.facet >= 0 ? s.facet : M.facet; ln = s.n;
    if (fc > 0) {
      // (flat pieces: the skin's own way at the middle of the piece it is of)
      F g = fc / b.t.s; V q = l / g; int a = (int)std::floor(q.x), e = (int)std::floor(q.y), c = (int)std::floor(q.z); F bd = 99; V bc{0, 0, 0}; int id = 0;
      for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { V k{a + x + 0.15f + 0.7f * h3(a + x, e + y, c + z, 11), e + y + 0.15f + 0.7f * h3(a + x, e + y, c + z, 12), c + z + 0.15f + 0.7f * h3(a + x, e + y, c + z, 13)}; F w = dot(k - q, k - q); if (w < bd) { bd = w; bc = k; id = (a + x) * 7919 + (e + y) * 104729 + (c + z) * 1299709; } }
      V w = bc * g; for (int k = 0; k < 2; k++) { V gn = gradOf(b, w, ds * 0.8f); w = w - gn * b.f(w); } V fn = gradOf(b, w, ds * 1.2f); if (dot(fn, ln) > 0.3f) ln = nrm(fn * 0.8f + ln * 0.2f);
      s.v += (h1(id, 17) - 0.5f) * 2 * M.jit;
    }
    V n = b.t.dir(ln), gn = b.t.dir(gradOf(b, l, ds * 0.3f)); if (dot(gn, d) > 0) gn = -gn;
    r.part = b.part; r.who = b.who; r.m = s.m; r.z = t; r.n = n; r.p = p; r.glow = s.glow; r.gk = s.gk; r.bold = b.bold; r.lay = b.lay; for (F &q : r.w) q = 0;
    if (s.glow >= 0) { r.T = s.glow; return; }
    // edges catch light, hollows hold the dark
    F re = ds * 1.5f, ed = cl(1 + b.f(l - ln * re) / re - 0.14f) * s.edge * M.edge; F ao = 1;
    if (!s.noAo) {
      static const F HS[4] = {0.05f, 0.16f, 0.45f, 1.0f}; F oc = 0; F R = S.aoR; 
      // (only what is near is asked)
      int near[96], nn = 0; tr.B.ball(p, R, [&](int k) { const Obj &q = S.O[k]; if (nn < 96 && !q.lamp && q.shade) near[nn++] = k; });
      for (int h = 0; h < 4; h++) { F a = HS[h] * R; V q = p + gn * a; F e = a; for (int k = 0; k < nn; k++) { const Obj &o = S.O[near[k]]; if (boxD(q, o.wlo, o.whi) > e) continue; e = mn(e, o.f(o.t.in(q)) * o.t.s); } oc += cl(1 - e / a) * (h == 0 ? 0.2f : h == 1 ? 0.3f : h == 2 ? 0.28f : 0.22f); }
      ao = 1 - 0.88f * cl(oc);
    }
    F I = S.amb0 + S.amb.y * mx(0, n.y) + S.amb.x * mx(0, -n.x) + S.amb.z * mx(0, n.z); if (S.extra) I += S.extra(p, n); I *= ao; F all = I; r.w[0] = I;
    F gl = s.gloss >= 0 ? s.gloss : M.gloss;
    for (const Lamp &L : S.L) {
      V to = L.sun ? L.p : L.p - p; F q = L.sun ? 1e4f : len(to); if (!L.sun && q > L.reach) continue; to = L.sun ? nrm(L.p) : to / (q + 1e-6f);
      F c = dot(n, to), g = dot(gn, to); F a = mx(0, L.wrap + (1 - L.wrap) * c); if (g < -0.15f && L.wrap < 0.01f) a = 0; if (a <= 0) continue;
      F e = L.pow * a; if (!L.sun) e /= 1 + (q / L.r) * (q / L.r); if (L.gate) e *= L.gate(p); e *= s.take * M.takes; if (e < 0.02f) continue;
      if (L.sh) { V so = p + gn * (S.dotAt * 0.7f), td = to; if (L.size > 0) { F a1 = h3((int)(p.x * 9e3f), (int)(p.y * 9e3f), (int)(p.z * 9e3f), 5) * TAU; V j{std::cos(a1), std::sin(a1), std::sin(a1 * 3)}; td = nrm(to + j * L.size); } int w; F tt; if (tr.hit(so, td, L.sun ? 60.f : mx(0.01f, q - 0.05f), S.dotAt * 0.12f, w, tt, true, L.skip)) continue; }
      if (gl > 0) { V hv = nrm(to - d); F sp = std::pow(mx(0, dot(n, hv)), 18.f); e *= 1 + gl * 3.0f * sp; }
      e *= 0.55f + 0.45f * ao; I += e; r.w[L.kind] += e;
    }
    for (F &q : r.w) q /= I + 1e-6f; (void)all;
    F ls = s.least >= 0 ? s.least : M.least; r.T = mx(ls, S.gain * std::log2(1 + I) + s.v + ed * 1.05f);
  }
  void run() {
    int N = NS * NS; Tree tree; tree.make(S.O);
#pragma omp parallel
    {
      Tracer tr(S, tree); vector<Smp> q(N);
#pragma omp for schedule(dynamic, 2)
      for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
        int n = 0, sky = 0; for (int b = 0; b < NS; b++) for (int a = 0; a < NS; a++) { if (sample(tr, X0 + x + (a + 0.5f) / NS, Y0 + y + (b + 0.5f) / NS, q[n])) n++; else sky++; }
        Dot &D0 = D[y * W + x]; if (!n) { if (S.sky) sky_(x, y, D0); continue; }
        // (whose dot it is)
        F bw = 0; int bp = -1; for (int i = 0; i < n; i++) { bool done = false; for (int j = 0; j < i; j++) if (q[j].part == q[i].part) { done = true; break; } if (done) continue; F w = 0; for (int j = i; j < n; j++) if (q[j].part == q[i].part) w += q[j].bold; if (w > bw) { bw = w; bp = q[i].part; } }
        if (sky >= bw) { if (S.sky) sky_(x, y, D0); continue; }
        int k = 0; for (int i = 0; i < n; i++) if (q[i].part == bp) std::swap(q[k++], q[i]);
        // (its stuff: the one most of them see)
        int bm = 0, bc = 0; for (int i = 0; i < k; i++) { int c = 0; for (int j = 0; j < k; j++) if (q[j].m == q[i].m && (q[j].glow >= 0) == (q[i].glow >= 0)) c++; if (c > bc) { bc = c; bm = i; } }
        int mt = q[bm].m; bool gw = q[bm].glow >= 0; int c = 0; for (int i = 0; i < k; i++) if (q[i].m == mt && (q[i].glow >= 0) == gw) std::swap(q[c++], q[i]);
        std::sort(q.begin(), q.begin() + c, [](const Smp &a, const Smp &b) { return a.T < b.T; }); const Smp &M = q[c / 2];
        D0.part = bp; D0.who = M.who; D0.m = mt; D0.T = M.T; D0.glow = gw ? M.T : -1; D0.gk = M.gk; D0.lay = M.lay; D0.own = F(c) / N; D0.z = 0; D0.n = {}; D0.p = {}; for (F &w : D0.w) w = 0;
        for (int i = 0; i < c; i++) { D0.z += q[i].z / c; D0.n += q[i].n / c; D0.p += q[i].p / c; for (int j = 0; j < 6; j++) D0.w[j] += q[i].w[j] / c; }
      }
    }
  }
  void sky_(int x, int y, Dot &d) { const Cam &C = S.cam; F u = (X0 + x + 0.5f - C.cx) / C.f, v = -(Y0 + y + 0.5f - C.cy) / C.f; S.sky(C.o, nrm(C.a * u + C.b * v - C.c), 0, d); }

  /** The dots painted: `seam` where a part ends before another; scraps of a tone gone; the ink looked up. */
  vector<RGB> paint(int whole = 3, F seamZ = 0.03f) {
    vector<int> t(W * H, -1), row(W * H, 0); vector<RGB> out(W * H, RGB{0, 0, 0});
#pragma omp parallel for
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
      const Dot &d = D[y * W + x]; if (d.part < 0) continue; F v = d.T; const Stuff &M = S.M[d.m];
      if (d.glow < 0) {
        F cut = 0; for (auto [a, b] : {std::pair{0, -1}, {-1, 0}, {1, 0}, {0, 1}}) { int i = x + a, j = y + b; if (i < 0 || j < 0 || i >= W || j >= H) continue; const Dot &e = D[j * W + i]; if (e.part >= 0 && e.part != d.part && d.z - e.z > seamZ * 0.12f) cut = mx(cut, d.z - e.z > seamZ ? 1.f : 0.55f); }
        if (M.step > 0) { F q = M.step; v = std::floor(v / q + 0.5f) * q; }
        v -= cut * M.seam;
      }
      t[y * W + x] = (int)cl(std::floor(v + 0.5f), 0, 8);
      F a = 0; int k = 0; for (int j = 1; j < 6; j++) if (d.w[j] > a) { a = d.w[j]; k = j; }
      F jt = (n2(x * 0.45f, y * 0.45f, 71) - 0.5f) * 0.10f; row[y * W + x] = k && a + jt > 0.62f ? k * 2 : k && a + jt > 0.36f ? k * 2 - 1 : 0;
    }
    // (where one kind of light gives way to another the border is made whole: each dot goes with the most of those round it)
    for (int pass = 0; pass < 2; pass++) {
      vector<int> r2 = row;
#pragma omp parallel for
      for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
        const Dot &d = D[y * W + x]; if (d.part < 0 || d.glow >= 0) continue; int cnt[12] = {0}; for (int b = -2; b <= 2; b++) for (int a = -2; a <= 2; a++) { int i = x + a, j = y + b; if (i < 0 || j < 0 || i >= W || j >= H) continue; int e = j * W + i; if (D[e].part == d.part && D[e].glow < 0) cnt[row[e]]++; }
        int me = row[y * W + x], b = me; for (int k = 0; k < 12; k++) if (cnt[k] > cnt[b]) b = k; if (cnt[b] > cnt[me] + 3) r2[y * W + x] = b;
      }
      row = r2;
    }
    // (a scrap of a tone smaller than `whole` dots goes to what is round it)
    if (whole > 1) for (int pass = 0; pass < 2; pass++) {
      vector<int> seen(W * H, 0); vector<int> st, grp;
      for (int c0 = 0; c0 < W * H; c0++) {
        if (seen[c0] || D[c0].part < 0 || D[c0].glow >= 0) continue; grp.clear(); st.assign(1, c0); seen[c0] = 1;
        while (!st.empty()) { int c = st.back(); st.pop_back(); grp.push_back(c); int x = c % W, y = c / W; for (int k = 0; k < 4; k++) { int i = x + (k == 0) - (k == 1), j = y + (k == 2) - (k == 3); if (i < 0 || j < 0 || i >= W || j >= H) continue; int e = j * W + i; if (!seen[e] && D[e].part == D[c0].part && D[e].m == D[c0].m && t[e] == t[c0]) { seen[e] = 1; st.push_back(e); } } }
        if ((int)grp.size() >= whole) continue;
        int cnt[9] = {0}; for (int c : grp) { int x = c % W, y = c / W; for (int k = 0; k < 4; k++) { int i = x + (k == 0) - (k == 1), j = y + (k == 2) - (k == 3); if (i < 0 || j < 0 || i >= W || j >= H) continue; int e = j * W + i; if (D[e].part == D[c0].part && D[e].m == D[c0].m && t[e] != t[c0]) cnt[t[e]]++; } }
        int b = -1; for (int k = 0; k < 9; k++) if (cnt[k] && (b < 0 || cnt[k] > cnt[b])) b = k; if (b >= 0) for (int c : grp) t[c] = b;
      }
    }
    for (int i = 0; i < W * H; i++) { const Dot &d = D[i]; if (d.part < 0) { continue; } out[i] = d.glow >= 0 && d.gk >= 0 ? S.K[d.gk].ink.c[t[i]] : ink(d.m, t[i], row[i]); }
    tone = t; return out;
  }
  vector<int> tone;
  RGB ink(int m, int t, int row) const { RGB c = S.M[m].ink.c[t]; if (!row) return c; const Kind &K = S.K[(row + 1) / 2]; F k = (row & 1 ? K.k1 : K.k2) * S.M[m].tint; const RGB &b = S.M[m].ink.c[5]; F g = 0.72f + 0.28f * (b.r + b.g + b.b) / 420; const RGB &l = K.ink.c[t]; return {mn(255, c.r * (1 - k) + l.r * g * k), mn(255, c.g * (1 - k) + l.g * g * k), mn(255, c.b * (1 - k) + l.b * g * k)}; }
};
/** Kept as it is: for paint.py (RGBA, a part's number, whose it is, how far). */
inline void keep(const string &file, const Render &r, const vector<RGB> &c) {
  FILE *f = fopen((file + ".raw").c_str(), "wb"); int32_t h[4] = {r.W, r.H, r.X0, r.Y0}; fwrite(h, 4, 4, f);
  for (int i = 0; i < r.W * r.H; i++) { uint8_t q[4] = {(uint8_t)cl(c[i].r + 0.5f, 0, 255), (uint8_t)cl(c[i].g + 0.5f, 0, 255), (uint8_t)cl(c[i].b + 0.5f, 0, 255), (uint8_t)(r.D[i].part >= 0 ? 255 : 0)}; fwrite(q, 1, 4, f); }
  for (int i = 0; i < r.W * r.H; i++) { int16_t p = r.D[i].part; fwrite(&p, 2, 1, f); }
  for (int i = 0; i < r.W * r.H; i++) { uint8_t p = r.D[i].who; fwrite(&p, 1, 1, f); }
  for (int i = 0; i < r.W * r.H; i++) { float p = r.D[i].z; fwrite(&p, 4, 1, f); }
  fclose(f);
}
/** How much of each dot's light is of which kind (fire, cyan, the place's), and how much of each it would take were there more: three numbers a dot, 0 to 255. */
inline void keepLight(const string &file, const Render &r) { FILE *f = fopen((file + ".lit").c_str(), "wb"); for (int i = 0; i < r.W * r.H; i++) { const Dot &d = r.D[i]; uint8_t q[3] = {0, 0, 0}; if (d.part >= 0 && d.glow < 0) { q[0] = (uint8_t)cl(d.w[1] * 255 + .5f, 0, 255); q[1] = (uint8_t)cl(d.w[2] * 255 + .5f, 0, 255); q[2] = (uint8_t)cl(d.w[3] * 255 + .5f, 0, 255); } fwrite(q, 1, 3, f); } fclose(f); }
