// What every picture's program shares: its size, the part of it that is made, what it writes.
#pragma once
#include <fstream>
#include <sstream>
#include "eng.h"
// The whole picture is 768 x 512 dots; a phone held sideways (1266 x 585) sees 633 x 292 of it, from (PX, PY).
const int FULLW = 768, FULLH = 512, PX = 67, PY = 132;
struct Args { int ns = 2, x0 = PX, y0 = PY, w = 633, h = 292; string out = "pic"; string what = ""; };
/** What is told a picture besides, as name=word: of a moving one which moment it is (life.h), and what alone is to be seen of it (`only`). */
inline map<string, string> TOLD; inline F par(const char *n, F d = 0) { auto i = TOLD.find(n); return i == TOLD.end() ? d : (F)atof(i->second.c_str()); } inline string word(const char *n) { auto i = TOLD.find(n); return i == TOLD.end() ? string() : i->second; }
/** <program> <samples> <out> [phone | full | x0,y0,w,h in the phone's own dots] [what] */
inline Args args(int c, char **v) { Args a; if (c > 1) a.ns = atoi(v[1]); if (c > 2) a.out = v[2]; if (c > 3) { string s = v[3]; if (s == "full") { a.x0 = a.y0 = 0; a.w = FULLW; a.h = FULLH; } else if (s != "phone") { int x, y, w, h; if (sscanf(s.c_str(), "%d,%d,%d,%d", &x, &y, &w, &h) == 4) { a.x0 = PX + x; a.y0 = PY + y; a.w = w; a.h = h; } } } for (int i = 4; i < c; i++) { string s = v[i]; size_t e = s.find('='); if (e == string::npos) a.what = s; else TOLD[s.substr(0, e)] = s.substr(e + 1); } return a; }
/** Parts of a scene by name: what was put in between two calls is that part's. `alone`: only these are seen, though all of it still throws its shade. */
struct Parts { vector<std::pair<string, size_t>> at; void operator()(Scene &S, const string &n) { at.push_back({n, S.O.size()}); } string of(size_t i) const { string q; for (auto &a : at) if (a.second <= i) q = a.first; return q; }
  void alone(Scene &S, const string &which) const { for (size_t i = 0; i < S.O.size(); i++) { string n = of(i), l = "," + which + ","; if (l.find("," + n + ",") == string::npos) S.O[i].seen = false; } }
  void without(Scene &S, const string &which) const { for (size_t i = 0; i < S.O.size(); i++) { string n = of(i), l = "," + which + ","; if (l.find("," + n + ",") != string::npos) S.O[i].seen = false; } } };
inline Parts PARTS;
/** One picture; or, with list=<file>, one for each of its lines, each line what that one is told (name=number ...), written <out>_000, _001 ... */
template <class G> int pictures(int c, char **v, G one) { Args a = args(c, v); string l = word("list"); if (l.empty()) { one(a); return 0; } std::ifstream f(l); string q; const map<string, string> all = TOLD; int k = 0;
  while (std::getline(f, q)) { TOLD = all; std::istringstream is(q); string t; while (is >> t) { size_t e = t.find('='); if (e != string::npos) TOLD[t.substr(0, e)] = t.substr(e + 1); } PARTS.at.clear(); Args b = a; char n[16]; snprintf(n, 16, "_%03d", k++); b.out += n; one(b); } return 0; }
/** Stuffs a paint function tells by a number below 0: -1 a black slit, -2 the belt's, -3 gold. */
inline void tellStuffs(Scene &S) { int cy = S.m("blade"), ink = S.m("ink"), st = S.m("belt"), go = S.mi.count("gold") ? S.m("gold") : st; for (auto &o : S.O) if (o.paint) { Paint p = o.paint; o.paint = [p, ink, st, go, cy](V a, Surf &s) { p(a, s); if (s.m == -1) { s.m = ink; s.v = -2; } if (s.m == -2) s.m = st; if (s.m == -3) s.m = go; if (s.m == -4) s.m = cy; }; } }
