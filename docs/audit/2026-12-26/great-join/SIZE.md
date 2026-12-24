# How large the game is with everything in

Measured on a real export (24 December, feat/great-join at 1a5d51417: Friday, Saturday, places, fights, heroes with the Brawler's own moves, the last old things, the town,
the city's second half). `tools/how_big.py <a .pck>` counts it: the Windows pack as it is; Google's data pack as the bundle deflates it (Friday so reckoned: 998 MB; really 1,002).

| | Friday | everything in, as merged | everything in, now | aim | limit |
|---|---|---|---|---|---|
| Windows | 1,234 MB | 1,893 MB | **1,700 MB** | 1,850 | 2,000 |
| Google's data pack | 1,002 MB | about 1,600 MB | **1,416 MB** | 1,430 | 1,500 |

## What was done
1. THE MIDDLE BODIES OUT (77 MB): warden2, headsman_anew, fleshmancer_anew, chained_anew0 to 2, cantor_anew, crier_anew, physician_anew, princess_anew, prince_anew: their sheets only,
   in the three export filters. Each boss has his old body (his row off) and his newest (on). Their files stay here. With the new floors on and the new fights off he meets today's body.
2. THE FIRST REPAINT OF THE WARRIOR'S SIX SWORDS OUT (7 MB): in the row "New paint and new blows" their own moves (`-moves`, `_moves`) take its place always.
3. THE SWAMP COLOSSUS'S SHEETS IN HALF THE ROOM (102 MB, now 55 on Windows and 47 as counted here): his 121 sheets have thousands of colours, and Godot's import packs those badly. The packer packs them itself,
   without loss (pack_pictures.py `whole`).
4. ONE BODY, SEVEN WEAPONS (about 75 MB): a hero with each of his weapons is nearly the same body over again. The sheets of one name of a hero's weapons are packed in one go
   (pack_pictures.py `sets`). Every dot is held against its PNG as before: 7,253 sheets right, none wrong. Taking such a sheet in opens the whole set's (at most 25 MB for a moment).
The old floors nobody walks on were out of the exports already: 8.8 MB of layouts are left of them, 1 MB as Google packs it.
Tried and left: Brotli in place of zstd (6 in 100 smaller; packing afresh would take a build machine over an hour); sheets of one boss packed together (2 to 7 in 100); harder WebP for the
bosses' own sheets (1 in 100).

## What each old boss gives back the day he goes (MB of Google's pack)
moth 125, colossus 48, amalgam 42, queen 37, chained 26, unfinished 26, ratking 13, wsboss 12, stag 10, cantor 10, gking 9.5, stoker 8.8, warchief 8.6, fleshmancer 7.1, censor 6.8,
scraper 6.2, mistwolf 5.9, crier 4.9, princess 4.8, quill 4.2, headsman 4.0, prince 3.1, physician 3.1, warden 2.0, gqueen 1.8. Together 440.

## The large lists (.json), for a packed form later, not on Saturday
1,019 of them: 337 MB on Windows, 58 deflated. The largest, and who reads them: monsters/amalgam.json 32.5 (baked_figure.gd), loot/imbue.json 6.3 and items.json 3.6 (loot.gd), act3/wsboss.json 5.4 (act3/wsboss.gd),
monsters/cantor, ratking, fleshmancer, queen, wsboss .json 2.5 to 4.4 (baked_figure.gd), then every hero's with each weapon, 1.7 to 2.2 each (baked_hero.gd). Nearly all of it is `frames`, `parts` and `at`: whole
numbers, which as 16 bits each would be a fifth of it on Windows and load without a parse.

## If it ever stands at the limit again: two packs (written down only)
Google lets a bundle carry more than one install-time asset pack; the limit is believed to be 1.5 GB for each and 4 GB together (to be read up before it is built on). Godot puts all its data in one, `assetPacks/installTime`.
A second would be a folder of the same shape in the Android build template with its own `build.gradle` (`assetPack { packName = "installTime2"; dynamicDelivery { deliveryType = "install-time" } }`) named in
the app's `assetPacks`; files of both lie in the same `assets/` once installed, so `res://` finds them unchanged. The step after the export and before `bundleRelease` would move, say, `assets/ink/monsters` over.

## Files nobody names
`python3 tools/unasked_files.py <a .pck>` lists what is shipped and named by no script or list. Most of what it finds is named in pieces as the game runs, so it is where to look, not what to throw away.
