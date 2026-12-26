# LETTERS AND BUTTONS ABOUT A THIRD SMALLER, EVERYWHERE

His words, 26 December, evening, playing the live build on an iPhone (2556 x 1179; a dot of the menus is two of the glass's):
“Disagree if you want, but I feel the font and the buttons could be at least 30% smaller”
He was told: yes, everywhere, with two limits: the smallest letters stay as they are, or they get hard to read; and the spot a thumb hits stays as large as it is now. He sees a picture before it goes live.

## What changes
- LETTERS (slate.gd): BIG 6 to 4, HEAD 5 to 3, LINE 3 to 2, LOW 2 stays 2. Never a size between the dots of the glass. Where LINE and LOW told two things apart by size, they are told apart by colour and place now
  (the main thing in TEXT or its own colour, what only explains it in DIM), so that a page does not become one grey carpet: a clear head line, air between groups, columns that line up.
- BUTTONS, tabs, slabs, the talk panel, the prompt over a station, the pink NEW TALENT: drawn about 0.7 as high and wide as today, the text in its middle with a calm rim round it. S.THUMB stays 66 (a finger's 44 points):
  the place that hears the finger is larger than what is drawn; where two would overlap, they meet in the middle. Check it with real touches at the rim of each place.
- THE SCREEN IN PLAY: the corner (life, flask, level, gold, pack), the row of attacks at the foot, the pause button, the bars: letters and slabs by the same measure. The row keeps its one letter size and its even spread (his yes
  of tonight), it only gets smaller; more of the level is seen. The life globe goes down with the rest, but life must still be read at one glance in a fight: not under 0.75 of today.
- PICTURES OF ITEMS AND RUNES are painted for whole dots: they are not squeezed. Where the slot shrinks and there is a smaller painted size, take it; else the picture stays and only its rim gets tighter.
- WHAT STAYS: numbers of damage, names and life bars over foes, the labels over stations in the world, the title's logo.
- On an iPhone SE and a small Android the letters may not fall under what LOW is on his iPhone in millimetres (about 1.5 mm for a capital): there things shrink less. On a tablet nothing grows back.
- With so much more room: no page keeps an empty hole where the large letters stood. Close up, line up, leave air on purpose.

## The order of work
1. FIRST A PICTURE, before every page is done: "SMALLER LETTERS AND BUTTONS: THE PICTURE": docs/audit/2026-12-26/queue/smaller_play.jpg (in a level with foes, the row at the foot), smaller_gear.jpg (GEAR with a full bag),
   smaller_attacks.jpg (ATTACKS at a shop): each today's whole phone screen above, the new one below; landscape, looked at on a phone. Within about 40 minutes. Those three pages are really built, not mocked up.
2. Then every other page (STATS, RUNES, the wordsmith's, stash, stranger, options, pause, the talk panel, hero select, the page of the daily level), and with it the old point D: `--only=textroom`: like things in one size, no
   text out of its box, none over another, on an iPhone, a Pixel (2424 x 1080), an SE, a tablet: "THE MENUS: SMALLER, AND ROOM FOR EVERY WORD". The finger test (tools/test_page_finger.py) at the end.
TALENTS belongs to feat/talents-spread; it takes the same measures.
