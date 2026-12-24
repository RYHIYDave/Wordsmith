# What the eight cost, new and today

`--only=anew --what=cost --floor=N` (`--bossesanew=1` or not): 30 s of the fight each, nothing else running, no graphics card. Pictures in MB of memory; a frame in ms, in software: only new against today says anything.

| Boss | On disk, new (PNG, .bin, data) | Today's on disk, of it goes once this is taken | Held in the fight, new | today | All textures, new | today | Draw calls, middling / most, new | today | Longest frame, new | today |
|---|---|---|---|---|---|---|---|---|---|---|
| Cantor (8) | 6.9 | 11.0, all | 44.3 | 557.4 | 313 | 996 | 179 / 242 | 176 / 203 | 103 | 60 |
| Crier (11) | 9.8 | 7.0, all but crier_entrance_props | 18.0 | 329.1 | 197 | 645 | 178 / 199 | 170 / 218 | 80 | 57 |
| Rat King (12) | 11.1 | 16.5, of it `ratking`; his entrance still shows `ratking_entrance` | 71.6 | 343.4 | 274 | 636 | 180 / 213 | 167 / 192 | 51 | 46 |
| Physician (14) | 6.7 | 3.4, all but physician_bed | 11.0 | 136.6 | 172 | 357 | 146 / 277 | 141 / 178 | 41 | 50 |
| Princess (16) | 9.9 | 4.6, `princess`, `_entrance_far`, `_entrance_near`; the swans and what lies by her stay | 27.3 | 123.1 | 208 | 349 | 128 / 213 (1004 before its lanes were laid in one) | 107 / 130 | 60 | 51 |
| Prince (17) | 6.8 | 3.5, all | 18.1 | 120.5 | 206 | 354 | 163 / 172 | 159 / 180 | 43 | 44 |
| Queen of glass (18) | 6.7 | 2.7, all | 19.8 | 92.0 | 230 | 341 | 157 / 432 | 147 / 164 | 59 | 104 |
| King (19) | 16.6 | 14.2, all | 18.0 | 621.6 | 273 | 681 | 228 / 390 | 161 / 210 | 58 | 394 |

Besides: the arrivals and the city's small ones, 5.6 MB on disk. Nothing of today's was taken out: what may go was read off the scripts that load it, not tried.
Two entrances ask for the old scene's file before they begin, whichever figure is on: crier.gd:130 (crier_entrance.json) and prince.gd:78 (prince_entrance.json). Change those two lines before those files go, or the two scenes do not play.
