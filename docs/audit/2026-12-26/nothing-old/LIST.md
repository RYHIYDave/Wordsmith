# Fetched and never drawn, with everything new on (the state of 04d323840)

23 runs, one game each: every level's place with its boss, the jungle, the last hall, the town alone; all thirteen heroes among them. In each: his town, the wheel, the
way (150 s of it, then set down by the boss), the boss to his end, home. Fetched = the engine has the file in hand. Drawn = its picture was bound at a real draw call
(tools/nothing_old/gl_seen.c sees that from outside; the game knows nothing of it). MB = as the engine counts a picture here, from the PNGs, four bytes a dot; a build
whose sheets are packed (ink.gd) holds about a quarter of that for the figures. All of it: before_by_family.txt.

## OLD, its new neighbour is on, and nothing can draw it any more: goes

| MB | what | where | seconds held | asked for by |
|---|---|---|---|---|
| 328 | the Rat King's old body, monsters/ratking-* (22 sheets) | sewers | 81 | baked_figure.gd `fetch`, through monsters.gd `_hold_near` (his new fight hides that body from first to last) |
| 79 + 3 | the old Stoker's films, fx-st-*, fx-true_st | furnace | 213 | perils.gd `warm`, `hold_true` |
| 30 | the old Prince and his old entrance, monsters/prince-7, prince_entrance*, his things | masque | 12 | assets/portal/ahead.json, a list made before he was new |
| 39 | the palace guard's two other looks, pguard_2, pguard_3 | garden, keep | 181 | monsters.gd `look_to`: taken in whole, the new paint put on the next moment |
| 35 | the old Queen's films, fx-qn-* | ledge | 263 | perils.gd `warm` |
| 33 | the Moth's old entrance: her body, her fight's eight pictures, the wall's top | tower | 10 | boss_cines/moth.gd `_show`, `_ready`: onto nodes that are never shown |
| 32, 28, 22, 16, 15, 14, 13, 9, 8, 5, 4 | the crowds' old bodies: hshape, dancer_4, lady, wolf4, order_1, patient, fieldhand_1, rat, hushed_1, swan, skeleton | tower, masque, gallery, pinewood, keep, ward, millrace, sewers, gate, garden, prison to lair | 5 to 71 | horde.gd `_figure`, and ahead.json |
| 46 | the old deer and wolf (and skeleton) behind the winter's rift | wherever one opens | 35 | rift_figs.gd `fetch` |
| 22 | the old Princess's films, fx-pr | garden | 304 | perils.gd `warm` |
| 17 | the Fleshmancer's films, fetched for the lesser one, who never uses any of them | ossuary to fen, 6 levels | 308 | perils.gd `warm` |
| 17 | the old Crier's entrance and its things | gate | 13 | ahead.json |
| 15, 12, 10, 9, 9, 7, 6, 6, 5, 4, 4, 3, 2, 2, 1, 1, 1 | the old films of the Amalgamation, the guards, the Prince, the deer, the firepot, the Rat King, the footman, the knight, the Stag, the Moth, the orderly, the quarry golem, the Warden, the Crier, the Unfinished, the chanter, the Physician | their levels | whole level | perils.gd `warm` |
| 9 | the old town's sheet, town/pics.png | every town | whole | town.gd `_lay_all` |
| 6 | the Brawler's own effects, for every other hero | the way home, all levels | 14 | ahead.json: what one hero's town took in stood on the list of all |
| 4 | the new Stoker's things, on every floor of the game | everywhere | whole | stoker_anew_fx.gd `draw_sa`: made ready though nothing of his is there |
| 1.7 twice | the old floors' stones, ground.png | every place painted anew | whole | main.gd `_build`, ground_art.gd |

AND ONE THAT WAS SEEN: with the hero's fire on the new Rat King a flat tint in the shape of the OLD king lay over the heap (fx_figures.gd `follow`, cut from the hidden
body's picture). That is why five of his old sheets count as drawn. It goes with the old body.

## Not drawn in one run, and right all the same: stays

- What he did not come near or did not do: the red guardian of a lair (67), the giants of the desert's rift (21), the Warlock's demon (44), the Tinkerer's dragons (29), the
  uniques' effects (6), the large pictures of things (6), a boss's moves he did not make, the prison's other dead.
- Bosses whose new fights are not among the finished ones, their old bodies as today: the Censor (1,186 MB held at his end), the pair (1,152), the Cantor (1,135), the Fleshmancer
  (543). They are taken in WHOLE; every new one is held a move at a time. The day their fights are switched on that is gone.
- The Mist Wolf's 456 MB behind the winter's rift: his old body IS the Winter Wolf there.

## In doubt: stays, for a later day

- THE DIGGERS' BREACH, 94 MB held through the whole ossuary (breachfm, breachgolem, breachdead, breach/place: diggers_breach.gd, `BakedFigure.new` whole): not old, but he may never go
  there. It would want to be held only near him, as every other figure is.
- The Censor's new ink and fire, 5 MB in every place of the game, new things off too (act2/censor_anew_marks.gd, censor_fight_marks.gd: `const ... preload`).
- fx-sigil (11), fx-rain (10), fx-brute (4), fx-smoke (2), fx-rime (1): not drawn on some levels, drawn on others by the same kinds. Still used.
- The Mage's fifth sheet (11), the Ranger's second (16): lists of theirs the painted moves have taken the place of, on sheets that hold others too.

## Sounds

1,518 taken in, 1,321 of them heard; the 197 others are 3.3 MB on the disk: another take of a cry that was heard, a boss's move not made. A sound is only taken in as it is first
asked for (sfx.gd `_takes_of`), so nothing old is fetched among them. Nothing to take out.

## Left to take out of the packs (after main 9066c21db; sizes as PNG or plain text, a pack holds less; none of it tried to the end)

- 42 MB, 134 files: today's small monsters under their new paint (monsters/, the bodies that a `dress` or cult_anew.gd `stands_in` covers). Their .json stay: the new ones are measured by them.
- 30 MB, 34 files: the main sheets of the old floors, looks/ floor1v4, 3v4, 4v4, 5v4, 8v3, 9, 11 to 18, 20, campclear. NOT 2, 6, 7, 10, 19: the new places cut things out of those.
- 110 MB of plain text, 85 files: the long .json of the old bosses and of today's heroes, and the mirrors' old likenesses. tools/pack_pictures.py `lists` must skip them too, or they come back packed.
- Stays, still asked for: the skeleton (raised by the lesser fleshmancer), the wolf behind the winter's rift, whoever hold_list.gd holds in his old paint (bat, brute, his guard, devil, leech, inkling, rubbling).
- Stays: the Cantor's, the Fleshmancer's and the Rat King's .json (measures), the stairs' pictures, the fen's gateway, the Censor and the pair, the Golem, the Warlock and his demon.
- Stays: sounds (about 3 MB never heard; their names are put together in the code, a missing one is only silent) and shaders (a few KB).
- How: the names go into tools/old_files.py, the filters are made again from it. Then tools/old_farm.py, all 23 places on it, and --only=doorwalk for every boss.
