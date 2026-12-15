# A save each: pictures for his yes

His pick, 15 Dec 2026, by pop-up: “Yes, a save each (Recommended)”. Each hero keeps a save of his own, so trying a new hero
never costs the old one. Behind a switch, `SAVE_EACH` in `godot/scripts/save.gd`, OFF till his yes to these pictures.

All at the phone's size (1266x585, touch), the switch on unless said; the Warrior in play (level 5, dungeon 3), the Warlock
bought and saved (level 6, dungeon 4), the Tinkerer and the Brawler for sale.

- `a_title_hero_saved.png`: the start screen as today: CONTINUE takes the hero last played, his line over it.
- `b_hero_page_two_saved.png`: NEW GAME, the hero page: a small tab in the friend's cyan on each saved hero's card, his level
  and dungeon in it (and HARDCORE in red for a Hardcore hero); the price on the two for sale, as today.
- `c_saved_hero_picked.png`: a saved hero picked: CONTINUE (pink) carries on with him; START OVER beside it begins him again;
  under the cards, in cyan, "Carry on with your Warlock (level 6, dungeon 4), or start over."
- `d_start_over_warning.png`: START OVER pressed once: "Press START OVER again to start over. Your saved Warlock will be lost."
  Pressed again within 5 s, he begins again; nothing else is lost.
- `e_unsaved_hero_picked.png`: a hero with no save picked: CONFIRM, as today, with no warning: the others all kept.
- `g_hero_page_switch_off.png`: the switch off: the page exactly as today.

## The fork for him

- NEW GAME keeps its name (our pick, `a_title_hero_saved.png`), or is called HEROES, since it now leads to every hero's own save
  as well as to new ones (`f_fork_title_heroes.png`), or, a third way, NEW GAME while no hero has a save (a new player sees how
  to begin, `i_heroes_word_no_save.png`) and HEROES once any hero has one (`h_heroes_word_hero_saved.png`): its own switch,
  `HEROES_WORD` in `godot/scripts/title.gd`, OFF.

## What stays as it is

The Lexicon, the stash and the heroes bought are shared by all, as today. "End run" and a Hardcore hero's death end that hero's
run only. A save from before is read as it is and becomes its hero's own save. Saves that follow him to a new phone are not in
this (after launch).
