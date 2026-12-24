# A hero's own pictures: what the game reads, so that a finished bake needs no code

`godot/assets/heroes/<id>_anew.json` with its sheets beside it (ids: necromancer, assassin, cannoneer, gladiator, cleric, spellslinger). As soon as
the file is there the hero is drawn from it; till then from his stand-in. Read by `godot/scripts/heroes/six_art.gd`, tried on a small bake made by
`--only=heroes6 --cls=cleric --part=own`.

| in the file | what |
|---|---|
| `sheets`, `frames`, `parts`, `keys`, `packs` | as every hero's bake (`baked_hero.gd`): eight sides in the bake's order; `keys` one per `place`: `dungeon`, `town`, and `card` if he has one |
| `lists` | by NAME: `{"tap1": {"at": 6, "n": 18, "fps": 30, "hit": 0.2, "loop": null, "tip": [[[x, y], ...], ...]}, ...}` |
| `at` | the list's place among the key's lists (left out: the order they stand in) |
| `hit` | seconds from the list's start to the picture in which the blow lands: it is played so that this picture falls on the rule's blow |
| `loop` | seconds from which a held one goes round (`0` from its start; `null`: once, held on its last) |
| `tip` | by side, by picture: the point of the weapon or the muzzle, dots from his foot |
| `stride` | of `run`: tiles a whole round of it takes him (his feet then grip the floor); left out: by the clock |
| `inks` | one byte a dot: the list of colours, `"#rrggbb"` each, place 0 empty; or a picture `<id>_anew-inks.png` beside it |

Names: `stand stand2 stand3 run town_stand town_walk tap1 tap2 tap3 hold hold_on hold_end roll big_in big_1 big_2 big_3 big_on big_go big_end big_walk
struck_f struck_b fall card`. One that is missing is played by its nearest (`big_2` by `big_1`, `tap3` by `tap2`, ...), so a half finished bake can be looked at.

What he WEARS that counts is a number every frame, `kit.worn()`: `{"k": 0 to 1, "n": how many, "of": of how many}`: her dead (halo), his marks (smile),
his kegs, the favour (crest), the coals (with `el`, her element), the shots (hat band). His look has them as `k`, `n`, `of`; the stand-in marks are
drawn in `worn_on` only while his own pictures are not there. WHERE on the painted body it lies has to come from the bake: tell me how you give it.
