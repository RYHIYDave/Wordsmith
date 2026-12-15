# The melds' three faults (15 Dec 2026)

Your pick: “Keep rule, mend faults (Recommended)”. The three-quarters rule stays exactly as it is. Each mend is behind a switch of
its own that is off until you say yes. Branch `fix/meld-faults`.

The numbers come from the audit's test: the Warrior's Strike on six held skeletons, the dice the same each time, run twice each
way. Each figure is how much the pack lost compared with a Strike with no word (1.00x).

**Avalanche** (Power + Frost). *What was wrong:* its shove throws what it hits 1.2 tiles back, but a melee swing reaches only 1.7.
The first Strike hit three skeletons and pushed all three out of reach, and the next Strike hit nothing. So in front of a melee
attack it did less than no word at all. *What changes* (`AVALANCHE_REACH`): on a melee attack the shove stops where the swing still
reaches. It still pushes, and one stopped short is still frozen. Other attacks are as before, and the card says so. *Before → after:*
0.48x → **4.92x** in front of the Strike (Frost alone 4.00x, Power alone 2.67x). Behind: 1.50x either way.

**Vast in a meld.** *What was wrong:* a meld's two words each work at three quarters, but Vast's softer hit (15% less damage) came
into a meld whole. *What changes* (`VAST_PART`): in a meld its softer hit is three quarters too, so 11% less damage instead of 15%.
The card shows the new figure. Vast alone is unchanged. One thing you should know: Vast's bigger area was not cut to three quarters
in a meld before either, and it still is not. *Before → after:* 22 Vast melds in front each gain about 4%: Aegis, Aftermath,
Bloodtide and the others 0.85x → 0.89x; Starburst 1.54x → 1.61x; Inferno 5.61x → 5.86x. Vast alone in front: 0.85x both ways.
Behind: unchanged.

**Flicker** (Piercing + Fleeting). *What was wrong:* nothing in its numbers, which are Piercing's own. Its twist is that 0.12 s after
the hit it strikes again for a third and blinks you to the end of its line. On a Strike, the blink carries you past the pack, so the
next swing finds one skeleton where Piercing's finds three. That is the meld's design, a dash through, not a fault, so **nothing is
built for it**. In a real fight you turn around, and the test cannot, so the test's 0.90x shows its worst case. If you would rather it
did not blink on a melee attack, that would be a new rule of yours.

The three-quarters rule (MELD_RANK2, MELD_PART 0.75) is untouched, and so is the rulebook.
