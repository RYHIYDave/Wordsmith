THE CULT ANEW: THE CULTIST, THE KNIFE MAN AND THE PRIEST
========================================================
Base: main d5d9bd810. Your branch: art/prison-cult. Behind a switch, CULT_ANEW (`--cultanew=1`), OFF.

WHY
The owner was shown old and new monsters side by side and says yes to doing floors 1 to 5 next, their monsters with them. The cult is the enemy of the
whole story: its robes are on floors 2 to 10 and beyond, and in the Fleshmancer's hall by the dozen. Its three figures are among the oldest we have.

WHAT IS WRONG TODAY (looked at, blow by blow, beside the new monsters)
- A purple cone with a flame in the hand. He stands upright and lifts an arm; the robe hardly moves.
- The cultist and the priest have NO drawing for being struck.
- Two painted sides, flipped (the cultist, the priest). The owner: "I want all mobs to have 4 real paintings for directions".
- Flat: three tones of violet and a line round them; on a dark floor a dark blot.

WHAT THEY MUST STAY
- THE CULTIST: a long robe of the cult's violet, a deep cowl with a point and two burning eyes in its dark, a pink stole, a living flame over one palm; he
  THROWS that flame. THE KNIFE MAN (dagger): lean, wiry, hunched, the robe girded up to the knees, shins in rags, a long wavy dagger of bone; he RUNS at
  you. THE PRIEST: the cult's elder, he is what the priest is today in the fight. The cult's own mark is the shrieking skull with its jaw dropped wide;
  never a cross. No writing on them.
- Their size, speed, reach, life, blow times and what they do in a fight: unchanged.

WHAT WE WANT
1. PEOPLE IN THOSE ROBES. A back bent from kneeling, thin wrists, scarred bare forearms, bare dirty feet or rag shoes, a chin or a shaved, branded scalp
   when the cowl falls back. The eyes stay two burning slits in the dark. NEVER a black face with a white-rimmed mouth, big teeth or a turban, in no form.
   THREE LOOKS each out of the same bones (a woman, an old man, a huge one with his cowl torn; another hem, another stole), so that a pack is not eight
   times the same man.
2. PAINTED AS THE SALT WORM IS (HELPERS.md section 9): heavy cloth in big folds with hard shadow in them, light from the upper left, the flame lighting the
   hand, the sleeve and the cowl's rim from below as a second, small, warm light; six or seven tones that turn to indigo in the dark; hardly any ink; the
   enemy's one-dot pink edge. They must stand out on a dark floor AND on a light one at one times.
3. MOVES WITH THE WHOLE BODY (docs/art/ATTACK_STANDARD.md, and the owner's: "as big and wild and kinetic and weighty as possible. I'd rather it be a notch
   too high than a notch too low"):
   - WALK: the cultist glides in small quick steps, head low, robe dragging and lagging behind; at least 14 drawings. The knife man RUNS bent double, blade
     trailing; the priest strides with his staff or what he has today.
   - THE THROW: he feeds the flame with both hands, it swells over his cowl and lights him, he steps and HURLS it with his whole body like a stone, the
     robe whips round him, he ends bent over his front knee.
   - THE KNIFE: a leap from the run, both hands on the dagger, down with his whole weight; a miss leaves him sprawling and scrambling up.
   - THE PRIEST'S own things as big as his rank.
   - STRUCK (new): thrown half round, the cowl knocked back so that one sees the face for a moment, the flame guttering. Large blows: down on one knee.
   - DEATH, two kinds, dealt by chance: thrown back in a heap of cloth; or his own flame takes him: he burns as he falls and only the robe is left lying.
4. FOUR TRUE SIDES, each really turned, never flipped.

STEP 1, NOW: STILLS. docs/audit/2026-12-23/prison/cult_look.png: for each, TODAY above and NEW below, the four sides at six times, one at twelve times, the three
looks, and at one times in a pack of eight on floor 4 and on floor 6 (the running game's floor). And cult_poses.png: the key drawings of the throw, the leap,
struck, a death (three to five each). One version only.
Report's first line exactly: "THE CULT ANEW: STILLS". Then GO ON WITHOUT WAITING to the motion unless I have written: all moves, baked, in the game behind the
switch, force cards for the blows; film docs/audit/2026-12-23/prison/cult_move.mp4 (30 to 45 s with sound, ending in a real fight on floor 4). The mini fleshmancer,
the keyblade and the keyflame are kin of these: look at them and say what they need.
Budget: together at most 34 MB in memory (one byte a dot with a list of colours), 7 MB on disk; every monster's own numbers and timings byte for byte as
today with the switch off. Report's first line exactly: "THE CULT ANEW: THEY MOVE". Then end your turn.

Where things are: src/art/monster_cultist.ts (the cultist in the game), src/art/cultists.ts (the knife man, the mini fleshmancer), src/art/bat2_*.ts and
tools/godot_bake_bat2.ts (a small monster redrawn in four sides and how it got into Godot), godot/scripts/baked_figure.gd, godot/assets/monsters/lists.json. The new
monsters to stand beside: art/desert-monsters 94631f103; the salt cultist on art/desert-salt-monsters a9652a972 (a robe painted in the new way), their tools and force
cards.
