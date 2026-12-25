// What every picture's program shares: its size, the part of it that is made, what it writes.
#pragma once
#include "eng.h"
// The whole picture is 768 x 512 dots; a phone held sideways (1266 x 585) sees 633 x 292 of it, from (PX, PY).
const int FULLW = 768, FULLH = 512, PX = 67, PY = 132;
struct Args { int ns = 2, x0 = PX, y0 = PY, w = 633, h = 292; string out = "pic"; string what = ""; };
/** <program> <samples> <out> [phone | full | x0,y0,w,h in the phone's own dots] [what] */
inline Args args(int c, char **v) { Args a; if (c > 1) a.ns = atoi(v[1]); if (c > 2) a.out = v[2]; if (c > 3) { string s = v[3]; if (s == "full") { a.x0 = a.y0 = 0; a.w = FULLW; a.h = FULLH; } else if (s != "phone") { int x, y, w, h; if (sscanf(s.c_str(), "%d,%d,%d,%d", &x, &y, &w, &h) == 4) { a.x0 = PX + x; a.y0 = PY + y; a.w = w; a.h = h; } } } if (c > 4) a.what = v[4]; return a; }
/** Stuffs a paint function tells by a number below 0: -1 a black slit, -2 the belt's, -3 gold. */
inline void tellStuffs(Scene &S) { int cy = S.m("blade"), ink = S.m("ink"), st = S.m("belt"), go = S.mi.count("gold") ? S.m("gold") : st; for (auto &o : S.O) if (o.paint) { Paint p = o.paint; o.paint = [p, ink, st, go, cy](V a, Surf &s) { p(a, s); if (s.m == -1) { s.m = ink; s.v = -2; } if (s.m == -2) s.m = st; if (s.m == -3) s.m = go; if (s.m == -4) s.m = cy; }; } }
