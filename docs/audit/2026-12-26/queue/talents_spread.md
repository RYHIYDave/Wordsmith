# THE TALENTS: EVERY ARROW SEEN

His words, 26 December, evening, playing the live build with his Cleric on an iPhone (2556 x 1179):
“Spread out the talent points enough so I can see all the arrows showing the possible branch connections to the next available nodes”

## What he sees today (looked at and counted by me on main 9f51fe8c5)
- `godot/scripts/tree_shapes.gd` draws a full arrow only where the road between two talents is longer than about 78 dots. On many roads it is shorter; there only a short light stub is left
  between two plates. Too short today: Assassin 12 of 19 roads, Necromancer 10 of 19, Ranger 10 of 27, Cannoneer 7 of 19, Tinkerer 7 of 21, Warrior 6 of 39, Brawler 6 of 33, Mage 4 of 28,
  Cleric 3 of 19, Demon 2 of 20, Gunslinger 1 of 19, Gladiator 0 of 18.
- Arrows stand ONLY at the talents one begins with (`out`). After the first point the roads to what can be taken next (`open`) are a groove with a slightly lighter lip: no arrow at all.
- The whole tree has 588 x 462 dots, the right half of the page; the left half is the game with the hero and the talent's card at its foot. Plates 46 and 58 dots, 66 for a beginning.

## What to build
A. ROOM. On TALENTS the tree gets as much of the screen as it needs, not half of it. My guess: a narrow column on the left (about 300 to 380 dots) for the talent's card with its button, the tree in all the rest
   (about 750 to 830 x 470 dots on his iPhone); the hero's picture beside it may go. No dragging and no zooming: the whole tree is seen at once.
   MEASURE: between the rims of any two joined plates lie at least 44 dots of free road, on his iPhone and on a Pixel (2424 x 1080); on an iPhone SE and a tablet the whole may be scaled, never under 0.85.
   Talents that are not joined keep apart by at least 24 dots rim to rim. Plates do not get smaller than today (a finger must hit them).
B. THE ARROWS. FROM EVERY TALENT HE HAS, AND FROM START, AN ARROW TO EVERY TALENT HE CAN TAKE NEXT, at every moment of the game: a clear bright road and a whole arrow head that ends just before the plate it
   leads to. With a point to spend they are at their brightest; with none they stay, a step calmer. The roads that lead on after that carry a small dim head too, so that one sees at any time how a branch runs.
   What he has taken lies in calm cyan as today. Two arrows into one talent are both seen. NOTHING LIES OVER AN ARROW: no plate, no title, no START, no other road; no two roads cross.
   The lines that only draw the hero's shape (`thin`, `cut`) are no roads: no heads on them, and a tone quieter than any road, so that nobody takes them for a way.
C. WHAT HAS HIS YES STAYS: each tree vaguely shaped like its hero (“Vaguely like those shapes, not exactly drawn like those shapes”); START beside the first talents; what can be taken next in full colour, the rest dim;
   every branch's title at its far end, one size, its own colour; the Gladiator's THE CROWD under the middle; the Warrior's three buttons AXE, SWORD, HAMMER with the chosen one lit; no shield. A wider ground may
   make a shape broader: keep it recognisable, only better laid out.
D. One letter size for like things, no text squeezed, over another or out of its box; the card never covers the tree. Taps with real touch events.

## Where
Begin on this branch (it already holds the runes' and the attacks' new menus; leave GEAR, ATTACKS, STATS to art/items-runes, which goes on with them; you own TALENTS alone).
godot/scripts/tree_shapes.gd (lines, arrows, plates), talents_anew.gd (the page: `lay_out`, `_poured`, `_titles`, `_start_words`, `draw`), talents_page.gd (what a press does), inventory_anew.gd and slate.gd only by adding.
Where things stand and how the roads run: tools/tree_shapes/shapes.py; tools/tree_shapes/lay.py makes godot/assets/menus/tree_shapes.json of it and holds it against the trees. Pictures of all twelve as he said yes to them:
`git show 6f391a679:docs/audit/2026-12-26/trees-shaped/all_twelve_titles.jpg`. The page of a tree is also opened by a tap on NEW TALENT in the game: try that way too.

## Checks (in `--only=treeshapes`, extended)
- For all twelve: every road's free length, no crossing, nothing over an arrow; the smallest number of each tree in the report.
- For each hero 200 random builds, point by point as one really takes them: every talent that can be taken next has its whole arrow; no arrow to one that cannot.
- The finger test (tools/test_page_finger.py) and one run in which a real finger opens TALENTS, picks a next one by its arrow and takes it; iPhone, Pixel, SE, tablet.

## What to push
1. "THE TALENTS: EVERY ARROW SEEN": docs/audit/2026-12-26/queue/talents_now_new.jpg: the Cleric at hero level 7 with one point spent and one to spend, whole phone screen, today's above, the new one below, and
   talents_twelve_1.jpg, talents_twelve_2.jpg (six trees each, two points spent, so that arrows show). They are looked at on a phone: landscape pictures, cut close, no tall sheets.
   In the message: what changed, the counts, what you decided, what is weak, what nobody checked. No switch: the new page is simply on.
2. Rest after that. The joiner takes what this branch adds over 2107bc6265f3474123a57ee29a3548698be3efe1.
