# ONE WEAPON IN EACH HAND: GUNSLINGER, ASSASSIN, GLADIATOR

Branch `feat/one-in-each-hand`, from main 4d9ff58d0. Effort: high.
His words, 27 Dec 2026: “The spellslinger has two wands, main hand and off hand.  Not two in the main hand slot and an empty off hand”; “I'm gonna guess the assassin has the
same issue?” He has, and the Gladiator too (one piece called "Sword and Shield" or "Twin Swords" in the main hand).

## Today
`godot/scripts/heroes/six_arms.gd`: what the game finds of a nearest kind is turned into the hero's own while he plays: the Gunslinger (`spellslinger`) Bow → "Bone Wands", the
Assassin Demonic Tome → "Twin Daggers", the Gladiator Greatsword → "Sword and Shield" or "Twin Swords". A pair is ONE piece, `hands` 2, so the off hand stays empty and refuses all
("Your weapon takes both hands", loot.gd `_fits_offhand`, `equip_from_bag`). The game already drops off-hand pieces: Shield, Quiver, Focus (assets/loot/items.json).

## Wanted
1. MAIN HAND one wand, one dagger, one sword. OFF-HAND the other wand, the other dagger, a shield or a second sword. Two pieces, two finds, two pictures, two cards, each with its own numbers,
   words and colour.
2. THE MAIN-HAND PIECE KEEPS TODAY'S NUMBERS TO THE LETTER (made of the same bow, tome, greatsword), so nobody hits harder or softer than today. Its name in the singular ("Bleached Wand",
   "Hooked Dagger", "Steel Sword"), and it no longer says that it takes both hands.
3. THE OFF-HAND PIECE is made of the off-hand pieces the game already drops, with their numbers: for the Gunslinger and the Assassin every quiver, focus and shield that is no unique becomes a
   wand, a dagger; for the Gladiator a shield stays a shield, quivers and focuses become a second sword. So nothing he finds for that hand is useless to him. Uniques stay what they are.
4. THE GLADIATOR'S WAY OF FIGHTING follows his off hand: a shield = sword and shield, a sword = two swords. Nothing in it = as with the shield (there is no one-sword way: the owner turned it down).
   Everywhere the game asks which way he fights (six_kit.gd, heroes/gladiator.gd, his look, cards, talents) asks the off hand now.
5. FROM THE FIRST MINUTE both hands are filled: a new hero starts with a plain piece in each.
6. SAVES: a pair worn, in the bag or in the stash becomes the main-hand piece with the same numbers, words and colour. If the off hand is then empty he is given the plain mate ONCE, so that no
   hero of today loads with an empty hand ("Twin Swords" gives a second sword, "Sword and Shield" a shield). Going back to an older save must not double anything.
7. Everything that shows or sells gear knows both: the figure's slots on the GEAR page with ghosts of their own for an empty hand (wand, dagger, sword or shield), the cards ("main hand", "off-hand"), the
   comparison with what is worn IN THAT HAND, drops, shops, the stranger's gamble, burning words into a piece, selling, the stash. A piece goes only into its own hand.
8. THE PICTURES: one weapon in each, in the very style of today's item pictures (the owner: “Keep the items”): the halves of today's pairs (assets/loot/six_arms.png by
   tools/heroes6_arms_icons.py, the wands from assets/heroes/spellslinger_anew_wands.png), laid as single pieces that fill their slot as well as any sword does; the off-hand one leans the other way,
   so that the two slots together read as a pair. Three of each kind, plain to best. Not smaller, not flatter, no new style.
9. Nobody else changes. Cleric, Brawler, Demon, Tinkerer, the old heroes: as today to the letter.

## Checks
A new hero of each of the three: both slots filled, his hit's numbers the same as on main (print both). A save of each from main with a pair worn, one in the bag, one in the stash: loaded, saved, loaded
again: the pieces listed each time. 500 finds a hero from the game's own tables: how many for each hand, none that he can never wear but uniques. The Gladiator changes his off hand in the menu: his
way of fighting, his picture and his cards follow at once. The finger test once (`tools/test_page_finger.py`) with the Gunslinger. All scripts load.

## For the owner's eye
One landscape page, 2556 x 1179, at his screen's true size: the GEAR page of the Gunslinger as it is now and as it will be; a second one with the Assassin and the Gladiator (both ways) as they will be.
Nothing of it goes live before he has said yes to it. Report: a commit whose message begins ONE WEAPON IN EACH HAND: DONE, the checks' numbers, what is weak; then one short message to the dispatcher.
