NATURAL MONSTERS B: 62 figures looked at; 53 follow the rule; 5 break it (0 plain at a glance); 4 doubtful

# The natural check, part MONSTERS B (18 Dec 2026)

The rule: the art rulebook's Movement 11, "Held the natural way" (docs/art/RULEBOOK.md on claude/happy-shannon-jfjx0w,
263129811). A LOOK by eye at every monster figure from h to z in godot/assets/monsters, as the game shows it at main 0a446b77,
the bosses left to the other part (hshape, irons8, moth, prince, princess, qgolem, qgolem4, queen, ratking, turnkey8, warchief,
warchief8, warden, wsboss). Where the game draws a figure redrawn, the redrawn one was looked at (wolf4, inkling4, leech4,
rubbling4, spawn4, unfinished2: their switches are on). The named looks of a figure (hushed_1, kknight_1, reflection_3 ...) are
their own drawings, not recolours, and each was looked at. Nothing in the game was changed.

HOW: a contact sheet per figure (a small script over the baked .json frame lists and .png sheets): one row per painted side,
labelled, with the standing frame at the game's own size, then standing, one walking frame and two attack frames (the wind-up's
peak and the blow) at 2 to 5 times. The other moves (a headsman's flurry and wheel, a physician's rounds ...) and dying were not
looked at in this pass. Every sheet was opened and looked at.

SIDES: a four-sided figure is painted facing down-right (front), up-right (back), down-left and up-left; side 1 faces UP-RIGHT
(baked_figure.gd side_of). A first pass of mine had the two backs named the wrong way round, which made the marksman and the order
look as if they aimed off their facing; with the sides read right they aim true, and they follow.

HOW HANDS WERE TOLD: a figure facing down-right has its right hand on the screen's left; turned to face up-right, its right hand
is on the screen's right. A weapon that stays on the same screen side in both (or that is always on the side the figure faces
toward) has changed hands.

## Every figure

| Figure | Holds or carries | Moves, sides looked at | Verdict | The fault, its frames | How plain |
| --- | --- | --- | --- | --- | --- |
| headsman | a long axe | stand, walk, attack; 8 sides | DOUBTFUL | stand, sides "away" and "backL": the axe held straight out sideways at shoulder height beside him, as if shown, where a resting axe lies on the shoulder or hangs | SEEN IF YOU LOOK |
| hound | nothing | 4 + true back | FOLLOWS | | |
| hushed, hushed_1, hushed_2 | nothing | 4 | FOLLOWS | | |
| inkling4 | nothing | 4 | FOLLOWS | | |
| keyblade | a curved knife | 8 | FOLLOWS (the raised knife is a ready pose a body holds; one hand throughout) | | |
| keyflame | a key on the belt, a flame | 8 | FOLLOWS (the key hidden from behind) | | |
| kknight | a sword; a banner pole on the back | 4 | BREAKS | stand and walk: the sword is on the screen's right facing down-right (his left hand) and facing up-right (his right hand): it changes hands; DOUBTFUL also: facing up-right the banner pole stands beside his shoulder, off his back, where facing up-left it rises from the middle of the back | ONLY CLOSE UP |
| kknight_1 | a sword | 4 | BREAKS | the same change of hands as kknight (no banner) | ONLY CLOSE UP |
| lady | a hand mirror | 4 | DOUBTFUL | stand and walk, every side: the mirror's glass is shown to the eye from front and back alike, as if turned to the player; held to her own face its back would show from the front | ONLY CLOSE UP |
| leech4 | nothing | 4 | FOLLOWS | | |
| marksman | a bow | 4 + true back | FOLLOWS (aims along its facing on every side) | | |
| minifm | flames in both hands | 8 | FOLLOWS | | |
| mistwolf | nothing | 8 | FOLLOWS | | |
| mite | nothing | 4 | FOLLOWS | | |
| order, order_1 | a powder throw | 4 | FOLLOWS | | |
| order_2 | a white mask | 4 | DOUBTFUL | stand and attack, both backs: the mask still shows its eyes toward the player from behind | ONLY CLOSE UP |
| orderly | a mallet | 4 | FOLLOWS | | |
| palimpsest, _1, _2 | nothing | 2 (mirrored) | FOLLOWS | | |
| patient | nothing | 4 | FOLLOWS | | |
| pguard, pguard_1, _2, _3 | a spear; a sword and shield | 4 | FOLLOWS (spear in the right hand throughout; the shield's plain back shown from behind) | | |
| physician | a cane and a vial | 8 | FOLLOWS | | |
| priest | a staff and a flame | 4 | BREAKS | stand, walk, attack, all four sides: the staff always on the screen's left and the flame on its right, so facing down-right the staff is in his right hand and facing up-right in his left: both change hands | SEEN IF YOU LOOK |
| qguard | a sword | 4 | BREAKS | stand and walk: the sword is always on the side he faces toward (screen right facing down-right and up-right, left facing down-left and up-left): it changes hands | ONLY CLOSE UP |
| quill | nothing (a heron) | 8 + true back | FOLLOWS | | |
| rat | nothing | 4 + true back | FOLLOWS | | |
| reflection, reflection_1 to _7 | a sword, a bow, a staff, flames, fists, an axe, a maul | 8 each | FOLLOWS (looked at small; nothing turned to the eye seen) | | |
| rshade | nothing | 4 | DOUBTFUL | stand and walk, both backs: a lit eye on the head, as if it looks back at the player over its shoulder | ONLY CLOSE UP |
| rshadow, rshadow_1, _2, _3 | a lash; a sword | 4 + true back | FOLLOWS | | |
| rubbling4 | nothing | 4 | FOLLOWS | | |
| scorpion | nothing | 4 + true back | FOLLOWS | | |
| scraper | nothing (a crayfish) | 8 + true back | FOLLOWS | | |
| scribe | a blade and a book | 4 | FOLLOWS | | |
| shade | nothing | 4 + true back | FOLLOWS | | |
| skeleton | a sword | 4 | BREAKS | stand and walk: the sword on the screen's right facing down-right (left hand) and facing up-right (right hand): it changes hands | ONLY CLOSE UP |
| spawn4 | nothing | 4 | FOLLOWS | | |
| stag | nothing | 8 + true back | FOLLOWS | | |
| stoker | a shovel | 8 | FOLLOWS (hidden from behind) | | |
| swan | nothing | 4 + true back | FOLLOWS | | |
| unfinished2 | nothing | 8 | FOLLOWS (a first look at a small size seemed to show his face from "away"; at 4 times his head is only bowed) | | |
| vulture | nothing | 4 + true back | FOLLOWS | | |
| watch, watch_1 | a halberd and a lantern | 4 | FOLLOWS (lantern in the off hand, hidden where the body hides it) | | |
| wolf4 | nothing | 4 | FOLLOWS | | |
| xbow | a crossbow and a pavise | 4 | FOLLOWS (the pavise's plain back from behind; aims along its facing) | | |

## The breaks, worst first

1. priest (BREAKS, seen if you look): the staff and the flame keep their screen sides in all four sides, so both change hands
   between his front and his back. A real body keeps the staff in one hand: facing up-right it would be on the screen's right.
   Pictures: monsters_b/priest_sheet.png, priest_fault_4x.png (front down-right and back up-right, standing).
2. kknight (BREAKS, only close up): the sword changes hands between front and back; and doubtful, the banner pole beside his
   shoulder in one back view. monsters_b/kknight_sheet_a.png and _b.png, kknight_fault_4x.png.
3. kknight_1 (BREAKS, only close up): the same change of hands. kknight_1_sheet.png, kknight_1_fault_4x.png.
4. qguard (BREAKS, only close up): the sword always on the side he faces toward. qguard_sheet.png, qguard_fault_4x.png.
5. skeleton (BREAKS, only close up): the sword changes hands between front and back. skeleton_sheet.png, skeleton_fault_4x.png.

## The breaks of hands: flip or a painting of its own, and which hand on which side

Each side's standing frame was laid over the opposite side's, mirrored about the figure's own foot point (its anchor), and
compared: a flip would match in outline and in every colour. NONE IS A FLIP: every faulty side is a painting of its own with the
thing in the other hand. (Outline overlap, then the share of the overlap whose colour differs: priest 70% / 39% and 73% / 34%;
skeleton 70% / 63% and 64% / 62%; qguard 82% / 62% and 85% / 53%; kknight 68% / 54% and 72% / 47%; kknight_1 88% / 54% and
92% / 46%; for comparison two that follow, pguard 73% / 49%, watch 62% / 43%. The qguard's and kknight_1's left-facing sides
follow the right-facing outline closely, a pose drawn as a mirror of it, but are painted afresh, their light from the same side.)

Which hand holds it, side by side (a side is named by the way the figure faces on the screen):
- priest: STAFF in the RIGHT hand facing down-right and down-left, in the LEFT hand facing up-right and up-left; the FLAME the
  other way round (left hand on the two fronts, right hand on the two backs). The faulty sides: the two backs (or the two fronts;
  one pair of them has to change).
- skeleton: SWORD in the LEFT hand facing down-right and down-left; in the RIGHT hand facing up-right and up-left.
- qguard: SWORD in the LEFT hand facing down-right and up-left; in the RIGHT hand facing up-right and down-left (always on the
  side he faces toward).
- kknight: SWORD in the LEFT hand facing down-right and up-left; in the RIGHT hand facing up-right and down-left.
- kknight_1: the same as kknight.

The doubtful: headsman (the axe held out sideways at rest, "away" and "backL"), lady (the mirror's glass to the eye on every
side), order_2 (the mask's eyes seen from behind), rshade (an eye looking back from behind). Their sheets and 4x crops are in
monsters_b/.

## The contact sheets committed

Every figure that holds or carries something has its contact sheet in monsters_b/, those that follow the rule too, for
spot-checking: <figure>_sheet.png, or, where it is tall, <figure>_sheet_a.png and <figure>_sheet_b.png (cut between rows of
sides; none is wider than 1840 pixels, so none is shown reduced). The breaking and doubtful ones also have <figure>_fault_4x.png.
(rshade holds nothing; its sheet is there as it is doubtful.)

## Not looked at

The moves past the first attack (setOff, halt, flurry, wheel, vault, dash, banner, javelin, lantern, knife, rush, gurney, censer,
the reflections' heavy and stepOut, the unfinished's stomp, hurl and rockslide ...), and dying and reeling. The eight-sided
reflections were looked at only small.

One line of another kind: none.
