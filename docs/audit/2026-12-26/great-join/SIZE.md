# How large the game is with everything in

Measured on a real export (24 December, feat/great-join at 1a5d51417: Friday, Saturday, places, fights, heroes with the Brawler's own moves, the last old things, the town,
the city's second half). `tools/how_big.py <a .pck>` counts it: the Windows pack as it is; Google's data pack as the bundle deflates it (Friday so reckoned: 998 MB; really 1,002).

| | Friday | everything in, as merged | without the middle bodies (1a5d51417) | with round three, before 5 | now | aim | limit |
|---|---|---|---|---|---|---|---|
| Windows | 1,234 MB | 1,893 MB | 1,700 MB | 1,777 MB | **1,534 MB** | 1,850 | 2,000 |
| Google's data pack | 1,002 MB | about 1,600 MB | 1,416 MB | 1,489 MB | **1,443 MB** (everything of 24 December in, the Unfinished whole with his sounds, the Gunslinger, six voices, the Headsman's yard, the Rim, the Gladiator's two ways, the Unfinished's fight, the menus, the items and the town too; the figures' sheets reckoned at a release's packing) | 1,430 | 1,500 |

## What was done
1. THE MIDDLE BODIES OUT (77 MB): warden2, headsman_anew, fleshmancer_anew, chained_anew0 to 2, cantor_anew, crier_anew, physician_anew, princess_anew, prince_anew: their sheets only,
   in the three export filters. Each boss has his old body (his row off) and his newest (on). Their files stay here. With the new floors on and the new fights off he meets today's body.
2. THE FIRST REPAINT OF THE WARRIOR'S SIX SWORDS OUT (7 MB): in the row "New paint and new blows" their own moves (`-moves`, `_moves`) take its place always.
3. THE SWAMP COLOSSUS'S SHEETS IN HALF THE ROOM (102 MB, now 55 on Windows and 47 as counted here): his 121 sheets have thousands of colours, and Godot's import packs those badly. The packer packs them itself,
   without loss (pack_pictures.py `whole`).
4. ONE BODY, SEVEN WEAPONS (about 75 MB): a hero with each of his weapons is nearly the same body over again. The sheets of one name of a hero's weapons are packed in one go
   (pack_pictures.py `sets`). Every dot is held against its PNG as before: 7,253 sheets right, none wrong. Taking such a sheet in opens the whole set's (at most 25 MB for a moment).
5. THE FIGURES' LONG LISTS PACKED (24 December): 255 .json of 200 KB and more (which picture of a sheet is which), 241 MB, now 22: zstd, those of one body together
   (pack_pictures.py `lists`, as the game is built; ink.gd `words` reads them; the .json stay in git). 297 lists read back in the packed game, none wrong.
7. THE LAST THREE WEAPON SETS (25 December, 30 MB): point 4 for the Warlock's seven books, his moves as the Demon and the Tinkerer's seven wrenches, which that list had missed.
   Every sheet held against its PNG: 7,262 right, none wrong. Before it, with everything of the night in: Windows 1,563, Google 1,472.
The old floors nobody walks on were out of the exports already: 8.8 MB of layouts are left of them, 1 MB as Google packs it.
Tried and left: Brotli in place of zstd (6 in 100 smaller; packing afresh would take a build machine over an hour); sheets of one boss packed together (2 to 7 in 100); harder WebP for the
bosses' own sheets (1 in 100).

## What each old boss gives back the day he goes (MB of Google's pack)
moth 125, colossus 48, amalgam 42, queen 37, chained 26, unfinished 26, ratking 13, wsboss 12, stag 10, cantor 10, gking 9.5, stoker 8.8, warchief 8.6, fleshmancer 7.1, censor 6.8,
scraper 6.2, mistwolf 5.9, crier 4.9, princess 4.8, quill 4.2, headsman 4.0, prince 3.1, physician 3.1, warden 2.0, gqueen 1.8. Together 440.

6. WHAT NOBODY CAN MEET, OUT (about 28 MB of Google's pack): the first Unfinished and the first Troll Chieftain (redrawn long ago, their switches on since), the middle Queen of Glass, the middle
   entrances of the Cantor, the Crier, the Fleshmancer, the Chained One, the Prince and the Queen of Glass, the refused giant Rat King. Sheets only, in the three export filters; the files stay here.
   Each fought or entered with his row on and off afterwards, in a copy without them: no picture missing.
