// WHAT MOVES IN PICTURE 1, told by where in its round it is (0 to 1; at 0 everything stands as in the still). Each round is of a length of its own (live.py).
#pragma once
#include "eng.h"
struct Life {
  F br = 0, brL = 0, brT = 0;            // the chieftain's breath, 0 out to 1 full: his chest; the cloak, a quarter of a second behind it; its tips, behind that
  F air = 0;                              // the wind in leaves and trees: where in its round
  F gx = 0, gy = 0, lid = 0;              // where his eyes look to, from the still's place; how far the lids are down
  F grip[4] = {0, 0, 0, 0}, press[4] = {0, 0, 0, 0}; // each finger: how far it is lifted; how hard it then presses
  F load = 0, bre = 0, up = 0;            // the Warrior: his weight on the other foot; his own breath; how far he looks up
  F skirt = 0, scarf = 0, fire = 0, sign = 0;       // rounds: his strips, his scarf, the pans of fire, the burning stone
};
inline Life LIFE;
/** A swing of n to a round, from where `ph` says; it is 0 at the round's beginning, so that everything begins as the still has it. */
inline F osc(F p, int n, F ph) { return std::sin(TAU * (n * p + ph)) - std::sin(TAU * ph); }
/** The breath over its round: in, slow and heavy, held; out; a rest. */
inline F breath(F p) { p = p - std::floor(p); auto s = [](F t) { t = cl(t); return t * t * t * (t * (t * 6 - 15) + 10); }; return p < .42f ? s(p / .40f) : 1 - s((p - .46f) / .40f); }
