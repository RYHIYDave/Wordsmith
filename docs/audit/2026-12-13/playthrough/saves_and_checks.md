# Saves (`tools/audit/run_saves.sh`) and saves of older builds

```
SAVEAUDIT stage write: start in floor1, level 1, gold 0, stash used 0, lexicon {  }, known 0, deaths 0, saving true
SAVE 01 OK: written to user://wordsmith_save.json: the run and what outlasts him (12728 bytes)
SAVEAUDIT floor 3 laying floor3v4_n2, visit seed 1360322960, 287 monsters, 10 killed, 278 alive; save_now -> true
SAVEAUDIT the file: place in run.visit { "layout": "floor3v4_n2", "place": "floor3", "seed": 1360322960.0 }; run keys 63; bytes 12806
SAVEAUDIT done
SAVEAUDIT stage read: start in town, level 12, gold 4321, stash used 1, lexicon { "frost": 1 }, known 1, deaths 0, saving true
SAVEAUDIT back in town at (15.5, 14.5) (start (15.5, 14.5))
SAVEAUDIT floor 3 again: laying floor3v4_n1, visit seed 1281158467, 275 alive; of the 10 killed before the app closed, 0 stand where they stood
SAVEAUDIT done
SAVEAUDIT stage cost: start in town, level 12, gold 4321, stash used 1, lexicon { "frost": 1 }, known 1, deaths 0, saving true
SAVEAUDIT Save.write, stash empty (36 slots): median 1.95 ms, max 5.80 ms, 12989 bytes
SAVEAUDIT Save.write, stash full (36 slots): median 3.48 ms, max 6.50 ms, 41578 bytes
SAVEAUDIT done
SAVEAUDIT stage cut: start in floor1, level 1, gold 0, stash used 0, lexicon {  }, known 0, deaths 0, saving true
SAVEAUDIT cut file: read back NOTHING (a new game)
SAVEAUDIT after 7 s in floor1 the file is 1954 bytes: run level 1.0, lexicon {  }, stash used 0
SAVEAUDIT done
SAVEAUDIT stage hardcore: start in town, level 12, gold 4321, stash used 1, lexicon { "frost": 1 }, known 1, deaths 0, saving true
SAVEAUDIT hardcore written: run true
SAVEAUDIT hardcore fallen: hero alive false; file run <null>, meta lexicon { "frost": 1.0 }, stash used 1, deaths 1.0
SAVEAUDIT done
```

## A save written by main at fc6ba01a, read by today's game (`--only=save_read`)

```
SAVE 01 OK: the app opened again: a save there to read back
SAVE 02 WRONG: he is back in his town (town), at its start (0.00 off), his life and flasks full (287 of 287, flasks 3 of 3); no first lesson shown again (walked 40; the top line { "caption": "QUEST", "text": "Speak to the MYSTIC.", "sub": "" })
SAVE 03 OK: level 12, experience 1234, 5 points to place, strength 30, 4321 gold
SAVE 04 OK: his gear (his ring: Jasper Ring) and his bag (2 pieces)
SAVE 05 OK: his spare words (POWER x2, FLAME x1, SCALD x1) and LIGHTNING set in front of his Strike (["lightning"])
SAVE 06 OK: his tree (["warhammer", "heavyhead"]): the warhammer his weapon, its moves his (smash), his weapon a Warhammer, 'Iron Warhammer'
SAVE 07 OK: the ring lit, the furnace quest done, the Meldstone his, the fallen wordsmith searched
SAVE 08 WRONG: floors 6 to 10's quests: 3 runedust, the feather given, 2 of the ward-stone's pieces; the muster roll , 0 page, taught false
SAVE 09 WRONG: the floors: floor 8 reached, up from floor 7, 7 cleared; the gate down the mountain open (barred false); the town's cage not ridden up, as written (true)
SAVE 10 OK: the wordsmith's shelf, the word bought from it still gone: ["frost", <null>, "lightning"]
SAVE 11 OK: what outlasts him: the stash (Noxious Hide Gloves), FROST kept in the Lexicon, POWER known in front
SAVE: 11 things of the saved game read back, 8 as they were written; NOT: [2, 8, 9]
```

## A save written by main at ceb32186, read by today's game (`--only=save_read`)

```
SAVE 01 OK: the app opened again: a save there to read back
SAVE 02 OK: he is back in his town (town), at its start (0.00 off), his life and flasks full (287 of 287, flasks 3 of 3); no first lesson shown again (walked 40; the top line {  })
SAVE 03 OK: level 12, experience 1234, 5 points to place, strength 30, 4321 gold
SAVE 04 OK: his gear (his ring: Jasper Ring) and his bag (2 pieces)
SAVE 05 OK: his spare words (POWER x2, FLAME x1, SCALD x1) and LIGHTNING set in front of his Strike (["lightning"])
SAVE 06 OK: his tree (["warhammer", "heavyhead"]): the warhammer his weapon, its moves his (smash), his weapon a Warhammer, 'Iron Warhammer'
SAVE 07 OK: the ring lit, the furnace quest done, the Meldstone his, the fallen wordsmith searched
SAVE 08 OK: floors 6 to 10's quests: 3 runedust, the feather given, 2 of the ward-stone's pieces; the muster roll asked, 1 page, taught true
SAVE 09 OK: the floors: floor 8 reached, up from floor 7, 7 cleared; the gate down the mountain open (barred false); the town's cage not ridden up, as written (false)
SAVE 10 OK: the wordsmith's shelf, the word bought from it still gone: ["frost", <null>, "lightning"]
SAVE 11 OK: what outlasts him: the stash (Noxious Hide Gloves), FROST kept in the Lexicon, POWER known in front
SAVE: 11 things of the saved game read back, 11 as they were written
```

## Gear-screen figure (`--only=audit_doll`)

```
DOLLAUDIT tinkerer: art res://scripts/baked_hero.gd, sides 8, idle frames on the doll's side 60
DOLLAUDIT tinkerer: gear screen: picture indices [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 0, 1, 2, 3, 4, 5, 6, 7, 8]
DOLLAUDIT tinkerer: gear screen: the picture changed 64 times in 66 frames; in play, 29 times in 90 frames
DOLLAUDIT warrior: art res://scripts/baked_hero.gd, sides 8, idle frames on the doll's side 12
DOLLAUDIT warrior: gear screen: picture indices [4, 5, 6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8]
DOLLAUDIT warrior: gear screen: the picture changed 64 times in 66 frames; in play, 89 times in 90 frames
```

## Close range (`--only=audit_range`)

```
RANGEAUDIT mage at 1.0 tiles: 13.7 damage a second, 1.00 hits a second
RANGEAUDIT mage at 1.5 tiles: 17.2 damage a second, 1.00 hits a second
RANGEAUDIT mage at 2.0 tiles: 14.7 damage a second, 1.00 hits a second
RANGEAUDIT mage at 3.0 tiles: 16.3 damage a second, 1.00 hits a second
RANGEAUDIT mage at 4.0 tiles: 14.8 damage a second, 1.00 hits a second
RANGEAUDIT ranger at 1.0 tiles: 12.5 damage a second, 1.50 hits a second
RANGEAUDIT ranger at 1.5 tiles: 12.7 damage a second, 1.50 hits a second
RANGEAUDIT ranger at 2.0 tiles: 13.2 damage a second, 1.50 hits a second
RANGEAUDIT ranger at 3.0 tiles: 11.3 damage a second, 1.50 hits a second
RANGEAUDIT ranger at 4.0 tiles: 11.8 damage a second, 1.50 hits a second
RANGEAUDIT warrior at 1.0 tiles: 21.8 damage a second, 1.17 hits a second
RANGEAUDIT warrior at 1.5 tiles: 18.8 damage a second, 1.17 hits a second
RANGEAUDIT warrior at 2.0 tiles: 19.0 damage a second, 1.17 hits a second
RANGEAUDIT warrior at 3.0 tiles: 0.0 damage a second, 0.00 hits a second
RANGEAUDIT warrior at 4.0 tiles: 0.0 damage a second, 0.00 hits a second
```
