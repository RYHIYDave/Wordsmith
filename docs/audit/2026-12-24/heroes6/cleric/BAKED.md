# THE CLERIC, THE WARRIOR NUN, BAKED

`godot/assets/heroes/cleric_anew.json` and its sheets: she with the plain flail. `-star`, `-flanges`, `-bones`: the same lists with another flail (the Steel
Flail, the War Flail, any rare one). One byte a dot, two dots to a game pixel, thirty pictures a second, eight sides (front, back, toward, frontL, sideL, backL,
away, side), read by `godot/scripts/heroes/six_art.gd`.

| list | what | pictures | seconds | the blow lands in picture (from 0) | seconds | goes round from picture |
|---|---|---|---|---|---|---|
| `stand` | stands and breathes | 60 | 2.000 |  |  | 0 |
| `stand2` | a habit: lifts the ball before her and looks it over | 55 | 1.833 |  |  |  |
| `stand3` | a habit: swings the ball and lets it hang | 39 | 1.300 |  |  |  |
| `run` | runs | 16 | 0.533 |  |  | 0 |
| `tap1` | the flail round from over her shoulder | 23 | 0.767 | 8 | 0.267 |  |
| `tap2` | the shield shoved into them | 23 | 0.767 | 8 | 0.267 |  |
| `tap3` | the flail once round over her head and straight out | 23 | 0.767 | 8 | 0.267 |  |
| `hold` | the ward goes up; from picture 4 on also how she takes a blow on it | 9 | 0.300 | 4 | 0.133 |  |
| `hold_on` | the ward held (its first 8 are the raising) | 28 | 0.933 |  |  | 8 |
| `hold_end` | the ward let go, all her weight behind it; its first picture is the harm | 19 | 0.633 | 0 | 0 |  |
| `roll` | the roll | 13 | 0.433 |  |  |  |
| `big_in` | Judgement begins | 24 | 0.800 |  |  |  |
| `big_1` | first circle | 12 | 0.400 |  |  | 0 |
| `big_2` | second (first 12: the change to it) | 24 | 0.800 |  |  | 12 |
| `big_3` | third (first 12: the change to it) | 24 | 0.800 |  |  | 12 |
| `big_go` | Judgement comes down | 18 | 0.600 | 9 | 0.3 |  |
| `big_end` | gets up from it | 19 | 0.633 |  |  |  |
| `struck_f` | struck from in front | 12 | 0.400 |  |  |  |
| `struck_b` | struck from behind | 12 | 0.400 |  |  |  |
| `fall` | plants her feet and dies standing | 81 | 2.700 |  |  |  |
| `town_stand` | stands in town, no shield | 60 | 2.000 |  |  | 0 |
| `town_walk` | walks in town | 24 | 0.800 |  |  | 0 |
| `card` | the card | 175 | 5.833 |  |  | 0 |

Sheets with a number are held all the time; the named packs are taken in, one side at a time, as they are shown, and let go after.

| file | held | packs, all eight sides together, MB | on the disk |
|---|---|---|---|
| `cleric_anew` | 3.53 MB | big 8.95, habit 2.31, ward 1.68, fall 1.14, struck 0.98, town 0.86, card 0.13 | 1.98 MB |
| `cleric_anew-star` | 3.19 MB | big 7.23, ward 1.48, fall 1.14, struck 0.97, habit 0.74, town 0.53, card 0.08 | 1.68 MB |
| `cleric_anew-flanges` | 3.20 MB | big 7.25, ward 1.48, fall 1.15, struck 0.97, habit 0.74, town 0.53, card 0.08 | 1.66 MB |
| `cleric_anew-bones` | 3.23 MB | big 7.30, ward 1.49, fall 1.15, struck 0.99, habit 0.75, town 0.54, card 0.08 | 1.70 MB |

| what she throws | one sheet, held once it is shown | lists |
|---|---|---|
| `cleric_anew_fx` | 1.19 MB | `ward` 5 a side, `splinters` 7 a side, `shove` 5 a side |
| `cleric_anew_fx_fire` | 1.73 MB | `crater` 12, `wall_in` 2 a side, `wall` 5 a side, `wall_out` 3 a side, `ember` 12 |
| `cleric_anew_fx_frost` | 1.26 MB | `row0` 8 a side, `row1` 8 a side, `crater` 12 |
| `cleric_anew_fx_storm` | 0.40 MB | `leg` 12, `crater` 12 |

- AT ONCE: 7.90 MB at most, counted in the running game at each moment of the film, the plain flail and no word (`HOLDS` in the film's log: `film_nun.gd`). With another flail in her hand the plain
  one's sheets are let go of (`six_art.gd down`); what she throws is a byte a dot too, shown through its element's list of colours (`cleric_look.gd sheet`).
- EACH FLAIL'S FILE HAS HER COLOURS IN AN ORDER OF ITS OWN: `inks_of.<light|ember|frost|storm>` (as painted, and brighter) of one file never fits another's.
- HER HEAD is one of the page's eight in every upright picture (`heldHead` in `src/art/heroes6/cleric_anew.ts`; `page_heads.json` beside the page's pictures;
  `tools/heroes6_cleric_heads.ts` compares, dot for dot).
- JUDGEMENT'S BROKEN FLOOR is the floor's own stone, the attack kit's (`attack_pile.gd broken`), not a picture of hers.
- THE FIRE ALONG HER CHAIN after Judgement is no picture: `godot/scripts/heroes/fire_line.gd` paints it in a shader, any way she aims, in her fire's two colours (cyan, or the fire word's).
- THE WARD'S BURST (`splinters`) is `surge` and the pane's pieces, src/art/heroes6/cleric_fx.ts.
- THE TRAIL of her ball is drawn by the game, dot by dot, from `lists.<name>.tip` (`cleric_look.gd _torn`).

## Made again with

`tools/heroes6_cleric_bake.sh <scratch dir> [weapon ...]` (about four minutes, four at a time), `node --import tsx tools/heroes6_cleric_fx_bake.ts`, then the
game's import. A look at her: `tools/heroes6_cleric_look.ts`. Checks: `_heads.ts`, `_forward.ts`, `_check.ts`, `_force.ts`; in the game `--only=heroes6
--heroes6=1 --cls=cleric --part=rules|hits|voices|...`. The film: `tools/nun_film.sh <out.mp4> floor1 --placesanew=1 --kinds=skeleton --spot=57.5,166.5`.
