# THE ATTACKS: ROOM, AND ONE LETTER SIZE (on art/items-runes, on top of 27053cc36)

The owner, playing the live game on his iPhone (2556 x 1179), three notes in a row:
- “Spread the attacks out at the bottom so the text doesn't get squished and change font size” (attack_row_now.jpg)
- “Same with the attacks here” (attacks_page_now.jpg: the ATTACKS page beside the Mystic's shop)
- “There doesn't need to be runes next to the inventory button.  Or a number” (pack_corner_now.jpg)
A, B and C are quick mends and go into tonight's build after his look at the page of pictures. D and E come after.

## A. The row at the foot: godot/scripts/hud_anew.gd, name_lines, _name_reach, _attacks
Why it is so: the row is huddled in the middle (gap 22) although some 290 of its 1,080 dots are free, and name_lines gives EACH LINE a size of its own: LIGHTNING FLAIL small, everything round it large.
1. ONE SIZE FOR THE WHOLE ROW: every line of all names in S.LINE whenever the row can be laid so; only if it cannot, all of them in S.LOW together. Never two sizes in one row.
2. SPREAD OUT: the free width is shared evenly: the same space at the left end, between the first and the second, the second and the third, and at the right end. A block is as wide as what it really takes up: label and slab, and what the name reaches past them on either side. Names never nearer than NAMES_APART to one another; when room is short the two ends give first.
3. IT STANDS STILL: the places follow from the words in the slots alone. Nothing that happens in a fight (the ring's x3, a struck or darkened word, the opening of a new attack) moves the row sideways.
4. What stays: the label beside its slab, the name centred over its slab in one or two lines, broken where it is broken today; slabs, colours, the line of experience; a tap on a slab out of a fight opens the bag at that attack; a hero with one attack has it in the middle.
5. THE THUMB: TAP now stands nearer to where the left thumb steers, and hud.gd `claims` takes a touch on a slab away from the stick out of a fight. Make it as on the flask (thumbs.gd FLASK_STICK, touch.gd _on_flask): a finger put down there and pushed walks, a tap opens. Tried with real touch events.

## B. The ATTACKS page: godot/scripts/inventory_anew.gd, lay, _lay_attacks, attacks, head
Why it is so: beside a shop the bag's three rows and the line of words stand under the page, so `step` falls to 48 dots and a slab to 42, while its two lines of letters need 52. And each tab, each name, each number picks its own size (S.fit): GEAR and DONE large, ATTACKS, STATS, TALENTS small; 17-28 large, 71-292 small.
1. AT A SHOP the ATTACKS page is the very same as in his own inventory: no bag on it (the bag stands on GEAR, the page a shop opens on), his words and RUNES at the foot, the three rows at their full height, under them the attack's whole name and what it does. STATS and TALENTS there likewise as in his own inventory.
2. AT THE WORDSMITH'S STONE AND THE ALTAR, where one works with the words below, those stay; the rows take their room from what is not needed there. A slab is never lower than its two lines of letters with 5 dots of air above and below.
3. ONE SIZE FOR LIKE THINGS: the four tabs and DONE; the three names; TAP, HOLD, SWIPE+HOLD; the three hit numbers; the three times under them. If one has to be small, all of its kind are; rather give the numbers more width than make them small. (S.button takes a size.)
4. Nothing leaves its slab, nothing lies over something else, the rows are evenly spaced and use the height there is.

## C. Beside the pack: hud_anew.gd, _corner
Nothing stands beside the pack any more: the rune and its count (`if spare > 0:`), the quest's stone and the meld stone (the loop after it) go, and the count of points on the pack's corner too: its cyan glow and the LEVEL UP button under it say the same. The pack's slow blinking stays only while a word in the pouch could really go into an open slot now (a word for doors alone must not make it blink for ever). Whatever points to that rune today (guide, lessons, the first word, the first meld) points to the pack; the lessons are tried once from a new game with touches: tools/test_page_finger.py.

## The pictures
attacks_spread.png in docs/audit/2026-12-26/queue/ on your branch: the state of his own pictures (the Cleric, level 6; LIGHTNING FLAIL OF POWER, WARD OF VENOM, LIGHTNING JUDGEMENT OF FROST; one door word in the pouch) at 2556 x 1179: 1 in town, 2 at the Mystic with ATTACKS chosen; of each the live game above, the new one below, letters THE SAME AS NOW and NEW beside them, nothing else.
For me on a second page: the longest names there are (level 30, two words in front and two behind on all three), one attack alone, two attacks, with a pad, 1334 x 750, 2424 x 1080 with --android=1 --safe=100,0,100,0, a tablet 2360 x 1640; the ATTACKS page in his own inventory, at the stone, at the altar, with the ring's fourth row. And the number: of all twelve heroes with one word in front and one behind on each attack, in how many of a hundred deals the row must go small.
Report "THE ATTACKS: SPREAD OUT", eight lines or more. The joining takes that commit into tonight's build: keep it a small one, main stays f58444cd1.

## D. The same fault everywhere else (after that, without waiting)
He found it in two places; find the rest before he does. A check --only=textroom: every text drawn in a frame (S.text, S.pieces, the older pixel font) is a rectangle with a size; no two lie over one another; none leaves the slab, slot or panel it begins in; like things side by side (tabs, a row of buttons, the lines of a list, a column of numbers) have one size. Go with it through every page of the inventory, every shop, the wordsmith's pages, the stone, the altar, the stash, RUNES, the cards of a piece, a word and a talent, level up, PAUSED, the choice of heroes, the title, the end of a level, the talk panel, the map opened: with a hero of level 6 and one of level 30 with the longest words; at 2556 x 1179, 1334 x 750 and 2424 x 1080 as an Android phone.
And the two old cards that belong to it, his words of 13 December: “Android screen is getting cut off in the corners and the inventory proportions are wrong”. The mend of 14 December (android_fit.gd) is on, but the menus and the HUD were painted anew after it and nobody has looked at them in a Pixel's shape: --only=androidscreen --android=1 --touchfit=1 --phone=2424x1080 --safe=100,0,100,0 --corner=108 --hole=60 --more=1, once with --corner=150; the pictures of December in docs/mockups/android_screen/pixel/ beside them. Nothing under a corner or the camera, nothing squeezed or tiny beside the same page on an iPhone.
Mend what you find: room and size only, no new look. Report "THE MENUS: ROOM FOR EVERY WORD" with a page now and new of every place you changed.

## E. The signs in the glow (last; not for tonight)
Your question: yes. The flaring signs of the melds (fx_m52kit.gd _glyph, class_melds.json, fx.json tables/ph) show the same sign their rune now has: same glow, size and time as today, nothing else about an attack changes. The eight letters of the rings on the ground (hold_rings.gd GLYPHS) become eight of your own harmless signs. The portal's wheel stays as it is. One page now and new, report "THE SIGNS IN THE GLOW". Then end your turn.
