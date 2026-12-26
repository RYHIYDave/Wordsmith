# ITEMS A STEP PLAINER, RUNES A STEP BETTER (branch art/items-runes)

The owner, 26 December, playing the live game on his phone: “The runes look archaic compared to everything else.  The item sprites look too good”, and then: “I’m saying The item sprites are actually too good.  They need to be less good.”

So both are measured against one thing: the heroes and monsters as they are painted now. Items come DOWN to it, runes come UP to it.

## What one sees today (`the_bag_now.jpg` beside this file; larger: docs/audit/2026-12-24/menus/play_and_gear/phone.png on feat/join-26-dec)
- An ITEM is painted in dots HALF as large as the hero's beside it, with many tones, gleams, filigree and rims. It looks like a picture from another, finer game.
- A RUNE is a grey square tile with a little flat icon on it, 24 dots, the same for every stone; in the larger menus those dots are blown up to six. It looks like an old game.
- The hero on his stand between them: large calm planes, each stuff in three to five clear tones a good step apart.

## What it is to be
ONE DOT AND ONE BRUSH ON THE WHOLE SCREEN: the hero's.
- ITEMS: the same things in the same shapes, colours and places (he picked them on 24 December: “Yes, all like this”); one still knows each at a glance. Drawn AGAIN at the hero's dot, not scaled down and not blurred: three to five tones a stuff in large planes, one gleam at most, no gradient, no filigree, no specks; the thin seam of deep indigo and the one-dot rim in the rarity's colour stay. The difference must be plain at the phone's size: “less good” is what he asked for, and a page on which one has to search for it is wrong.
- RUNES: real stones, each broken a little differently, with thickness, a lit upper edge and a shaded one; the sign CUT into the stone, and the word's own light standing in the cut (flame, frost, lightning, poison, power and the rest each in its colour). The measure is the portal's great wheel in town, whose carved stones he loves. THE SIGNS THEMSELVES STAY THE SAME SIGNS, so that everybody knows them again; only painted better, larger on the stone and readable at the smallest size. Every size the game shows is painted for itself at the hero's dot, nothing is blown up. A melded stone looks like two that have grown together.
- No letters, no real alphabet beyond the signs the game has, no signs of far-right groups (HELPERS.md, rule 12), no black outlines.

## Where
Items: src/art/items_anew.ts, items_a.ts and its neighbours, items_uniq_arms.ts, tools/items_anew_bake.py; godot/scripts/items_anew.gd (what each sheet is for). Runes: godot/scripts/slate.gd (`stone`, `runes`, `point`), rune_bag_anew.gd, ws_rune.gd, meld_stone.gd, assets kit.png and the pictures "word:…" of the HUD's sheet. List first where a rune is seen: the bag, the lexicon, the bar at the bottom of the play screen, the attack page, the meld bench, on the ground, over the final boss. They all change together.

## FIRST STEP, AND THEN STOP
ONE PAGE for the owner, as the phone shows it (1266 x 584) and once more twice as large:
- the bag screen NOW and the same screen NEW, with the hero on his stand;
- in it at least ten items (sword, axe, hammer, bow, wand, helmet, armour, gloves, ring, amulet) and all runes of that screen, two melded ones among them;
- below, in one row at one size: a hero, two monsters, five items, five runes, all new.
Only the few pictures needed are painted. Commit it with the report "ITEMS AND RUNES: THE PAGE" (first line in capitals, then eight lines or more) and end your turn. All the rest (count how many pictures it is, and say it in the report) is painted after his yes.
