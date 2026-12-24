# THE THINGS IN THE BAG, PAINTED LIKE THE HEROES WHO CARRY THEM: ONE PAGE FIRST

START: the heroes' join (all twelve heroes with their new paint and weapons). Branch art/items-anew. READ: HELPERS.md, above all 9 (the bar for paint), 19 (all of it), 20 (one hand).

WHAT THERE IS. 292 small pictures in godot/assets/loot/icons.png (icons.json: key, x, y, w, h, ax, ay): 130 uniques (u:<id>), 56 words and melds (word:<id>), the ordinary gear in three qualities, gold, the drop of life, the flask, traps; and about 90 more in godot/assets/hud/hud.png (hud.json): the words again, every move's button, the flask, the key. Painted by src/art/items_a.ts, items_unique.ts, icons.ts, ability_icons.ts, brawler_icons.ts, tinkerer_icons.ts, veteran_icons.ts, warlock_icons.ts; brought into the game by tools/godot_loot.ts, tools/godot_hud.ts. Shown by inventory.gd `_icon` (16 K by 16 K in a slot), loot.gd (on the ground), hud.gd (the buttons). The six new heroes' eighteen buttons are painted already in the new way (assets/hud/six.png, tools/heroes6_buttons.py): match them.

WHY. Every hero, boss and floor is being painted anew; beside them these look like another game: 20 to 24 dots, the same glove, belt and boot in other colours, axes and hammers without a rim.

WHAT THE OWNER HAS PICKED (3 Nov 2026, docs/mockups/items_look/README.md): of three styles “A, painted”; how quality shows: “Finer and a rim”. Both stay: the plain one is worn and simple, the blue better made, the yellow the richest, the orange one a thing of its own; and round each the one-dot rim in its quality's colour (white, blue, yellow, orange) as today. The words' SIGNS stay exactly as they are (players know them): only the stone they are cut in is painted anew.

THE NEW LOOK
1. THE THING IN THE BAG IS THE THING IN THE HAND. Take the solids of the heroes' own painters (src/art/warrior_anew.ts, ranger_anew.ts, mage_anew.ts, brawler_anew, tinkerer, demon; src/art/heroes6/<id>.ts), turn them, light them as they are lit in play, and paint them at twice today's dots (up to 48 by 48; one dot of the picture = one dot of the figures).
2. One light from the upper left, its shadow on the thing itself; flat pieces with edges; six or seven tones a material going to violet and indigo; hardly any ink; no glints, no smooth shine, no dither.
3. ONE STRONG SHAPE that fills its square: a stranger names it in half a second at the size the phone shows it. A glove is not a hand on a plate, a boot has a side, a belt lies coiled.
4. NO TWO ALIKE. A unique is the thing its name says and its power does (read its name, words and power at the source: items.json `uniques`, the uniques' scripts): one detail that is only its own.
5. No books, pages or letters as decoration; no cross, star or real country's sign; cyan may glow on a friend's thing, pink and gold glows are the enemy's (the yellow rim is a rim, not a glow).

THE PAGE (nothing else yet): docs/audit/2026-12-24/items/one_page.png, 2400 wide.
- Upper half: THE BAG AS THE PHONE SHOWS IT (a real picture of the game at --phone=1266x585), today | new, the same things in it.
- Below, three times as large, today above, new below, the name under each, thirty things: the sword in its four qualities; battle axe, warhammer, bow, staff, wrench, wraps; the six new heroes' weapons (scythe, two daggers, ship's gun, sword and shield, flail, two bone wands); helm, hood, armour, gloves, boots, belt, ring, amulet; six uniques of your choice whose names give a picture (not six rings); the flask; the words POWER, FLAME, FROST and the meld ERUPTION as stones; the buttons STRIKE and WHIRLWIND.
- Before you send: the row at ONE times beside a hero in the bag, looked at with half-closed eyes: one hand?
Report "ITEMS: ONE PAGE" (what each thing costs to paint, how you would do the other 330, how many you can do an hour, how large the sheets become), then end your turn: the page goes to the owner, the rest follows on his yes. Two hours at most; no other work, no bake into the game yet.

Work alone, no helper agents, push only to your branch, no paid generation.
