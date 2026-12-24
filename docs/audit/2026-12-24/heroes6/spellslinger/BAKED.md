# The Gunslinger, baked: what is where

He is December's figure (docs/mockups/heroes6_idles/spellslinger_idle.ts at 49fc64c6c), by its own painter: src/art/heroes6/spellslinger.ts and spellslinger_moves.ts; what December had not is in spellslinger_more.ts, the same bones, cloth and light.
Files, all in `godot/assets/heroes/`: `spellslinger_anew.json` and `spellslinger_anew-<pack>-<side>.png` (97), one byte a dot; `spellslinger_anew_fx.png`, `.json`; `spellslinger_anew_wands.png`, `_large.png` (four pairs).
Sides, in the keys' order: 0 front, 1 back, 2 toward, 3 frontL, 4 sideL, 5 backL, 6 away, 7 side. Always turned, never flipped.

| list | pictures | a second | seconds | the blow in picture | tiles a round | wand |
|---|---|---|---|---|---|---|
| stand | 120 | 30 | 4.00, round |  |  | r |
| glide | 30 | 30 | 1.00, round |  | 1.02 | r |
| run | 14 | 30 | 0.47, round |  | 2.15 | r |
| tap1 | 38 | 30 | 1.27 | 10 |  | l |
| tap2 | 38 | 30 | 1.27 | 10 |  | r |
| tap3 | 38 | 30 | 1.27 | 10 |  | l |
| reload | 66 | 30 | 2.20 | 45 |  | both |
| hold | 8 | 30 | 0.27 |  |  | r |
| hold_on | 18 | 30 | 0.60, round | every third |  | r |
| hold_end | 20 | 30 | 0.67 |  |  | r |
| roll | 13 | 30 | 0.43 |  |  | r |
| struck_f, struck_b | 20 each | 30 | 0.67 |  |  | r |
| big_in | 10 | 30 | 0.33 |  |  | both |
| big_on | 24 | 60 | 0.40, round |  |  | both |
| big_end | 34 | 30 | 1.13 |  |  | both |
| fall | 61 | 24 | 2.54, the last stays |  |  | r |
| stand2 | 106 | 30 | 3.53 |  |  | r |
| reload_run | 55 | 30 | 1.83 | 45 |  | both |

- HELD LIKE PISTOLS (`Moment.pistol`): in every list but the flourishes the grip goes down, the barrel lies along where he looks, each arm on its own side; tools/heroes6_spellslinger_pistol.ts measures it. stand is his rest (`restAt`). December's legs, coat, body and beat are kept in glide, run, the shots and the reload; the arms, hands and wands are new. December's whole stand, arms crossed, is stand2, pictures 14 to 91, with 14 pictures into it and 14 out; the game plays it when he has been left alone 14 to 28 seconds.
- The last 8 pictures of each tap and of the reload are his way home into the stance he stands in: new. reload_run: his running legs under the reload's arms: new.
- `stride`: tiles a round; the picture is chosen by how far he has gone, so that his feet grip. He glides under 2.2 tiles a second, runs above it.
- Not in his pictures, laid by the game: the bullet (`shot_<angle>_<0-2>`), its burst (`strike_<angle>_<0-4>`), the ring on the floor (`sparks_<0-8>`, 2.5 tiles). All three by his own painter, drawn at half size (k 0.5).
- THE DRUM over his head: `cyl_<6 or 7>_0_<0-9>`, a loaded chamber `lit_0` (of seven: `lit7_0`). HIS numbers RING and LEANS in heroes/spellslinger_look.gd are CYL's in spellslinger_fx.ts.
- `inks` hold clearness too (his edge, the soft glow round a light). `wands`: the numbers of the bone and the light, and the four pairs' colours.
- big_on is one set of pictures for all sides, taken up at the picture that looks the way he looks. In big_end he stands from its first picture; only the coat goes on.
- The whirl's shots, laid by the game: the flash (`flash<0 or 1>_<angle>_<0-2>`), the line to whom it meets (`dash_<angle x 10>_<0-2>`, piece after piece), and from the third turn on what hangs of the flash (`spent_<angle>_<0-4>`).
- struck_f: the blow came from before him; struck_b: from behind.
- HIS COAT IN THE WHIRL is not December's skirt of panels but two torn tails, at times three, with a lining (`flung` in spellslinger.ts, told by `Moment.spun`); it is December's again as he lowers his wands. The dust off his boots is laid by the game: `draw_dust` in heroes/spellslinger_look.gd with heroes/floor_dust.gdshader (what lies there, made lighter or darker).
- THE ROLL (`rollHere`): both wands crossed on his chest, the coat wrapped round him (`wrapped`, told by `Moment.wrap`), set down on the floor by whatever of him is lowest. Its dust, where the shoulder meets the floor and where the boots land, is laid by the game (`ROLL_DUST` in heroes/spellslinger_look.gd).
- MEMORY: a pack is one move from one side; the game takes its sheet in when a picture of it is first wanted and lets it go 6 seconds after the last (baked_hero.gd PACK_KEEP). `--only=gunslingerfilm --all=1` tells what is held (HELD).
