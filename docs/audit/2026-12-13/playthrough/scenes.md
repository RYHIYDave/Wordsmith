# Scenes, frame by frame (`--only=audit_scenes`)

Frame 0 of each scene follows the check's own screenshot of the scene before: not counted as a hitch in the report.

## Sq_warrior

```
start_floor11: 150 frames, median 58.3 ms, p95 72.9, max 75.9 (frame 19), hitches (>4x median) 0; draws 139, nodes 1949, mem 417 MB, tex 312 MB
load camp: 1602 ms
after_load_camp: 60 frames, median 42.7 ms, p95 55.8, max 64.1 (frame 14), hitches (>4x median) 0; draws 188, nodes 419, mem 386 MB, tex 266 MB
town_idle: 150 frames, median 35.6 ms, p95 46.9, max 208.5 (frame 0), hitches (>4x median) 1; draws 185, nodes 419, mem 386 MB, tex 266 MB
town_gear_screen: 150 frames, median 37.0 ms, p95 45.9, max 183.8 (frame 0), hitches (>4x median) 1; draws 377, nodes 419, mem 386 MB, tex 266 MB
town_gear_closed: 60 frames, median 43.8 ms, p95 55.8, max 219.9 (frame 0), hitches (>4x median) 1; draws 185, nodes 419, mem 386 MB, tex 266 MB
meld chainreaction put in front:  
load floor1: 2436 ms
after_load_floor1: 60 frames, median 79.5 ms, p95 101.7, max 104.0 (frame 14), hitches (>4x median) 0; draws 130, nodes 3484, mem 428 MB, tex 168 MB
floor1_idle: 120 frames, median 73.3 ms, p95 96.3, max 209.9 (frame 0), hitches (>4x median) 0; draws 126, nodes 3484, mem 428 MB, tex 168 MB
floor1_boss: 240 frames, median 67.4 ms, p95 92.9, max 323.9 (frame 154), hitches (>4x median) 1; draws 90, nodes 3493, mem 436 MB, tex 427 MB
load floor5: 3163 ms
after_load_floor5: 60 frames, median 112.3 ms, p95 140.1, max 155.5 (frame 22), hitches (>4x median) 0; draws 52, nodes 4597, mem 525 MB, tex 290 MB
floor5_idle: 120 frames, median 118.9 ms, p95 156.4, max 218.8 (frame 0), hitches (>4x median) 0; draws 48, nodes 4597, mem 525 MB, tex 290 MB
floor5_boss: 240 frames, median 140.4 ms, p95 190.9, max 286.6 (frame 0), hitches (>4x median) 0; draws 96, nodes 4653, mem 531 MB, tex 483 MB
load floor6: 3399 ms
after_load_floor6: 60 frames, median 64.2 ms, p95 82.0, max 88.4 (frame 15), hitches (>4x median) 0; draws 147, nodes 5963, mem 480 MB, tex 343 MB
floor6_idle: 120 frames, median 64.2 ms, p95 83.1, max 247.8 (frame 0), hitches (>4x median) 0; draws 143, nodes 5963, mem 480 MB, tex 343 MB
floor6_boss: 240 frames, median 60.4 ms, p95 82.8, max 276.0 (frame 0), hitches (>4x median) 1; draws 136, nodes 5967, mem 482 MB, tex 608 MB
load floor10: 2870 ms
after_load_floor10: 60 frames, median 73.1 ms, p95 94.8, max 108.3 (frame 44), hitches (>4x median) 0; draws 126, nodes 13124, mem 487 MB, tex 369 MB
floor10_idle: 120 frames, median 69.4 ms, p95 87.1, max 217.5 (frame 0), hitches (>4x median) 0; draws 122, nodes 13124, mem 487 MB, tex 369 MB
floor10_boss: 240 frames, median 78.4 ms, p95 100.3, max 158.6 (frame 0), hitches (>4x median) 0; draws 150, nodes 13134, mem 502 MB, tex 429 MB
load floor11: 2270 ms
after_load_floor11: 60 frames, median 59.1 ms, p95 76.9, max 81.9 (frame 55), hitches (>4x median) 0; draws 140, nodes 1962, mem 449 MB, tex 343 MB
floor11_idle: 120 frames, median 61.4 ms, p95 75.2, max 299.3 (frame 0), hitches (>4x median) 1; draws 136, nodes 1962, mem 449 MB, tex 343 MB
floor11_boss: 240 frames, median 65.6 ms, p95 87.4, max 283.7 (frame 0), hitches (>4x median) 1; draws 184, nodes 1964, mem 451 MB, tex 767 MB
load floor13: 2456 ms
after_load_floor13: 60 frames, median 91.5 ms, p95 114.2, max 119.2 (frame 2), hitches (>4x median) 0; draws 102, nodes 2015, mem 453 MB, tex 330 MB
floor13_idle: 120 frames, median 82.8 ms, p95 109.5, max 324.7 (frame 0), hitches (>4x median) 0; draws 99, nodes 2015, mem 454 MB, tex 330 MB
floor13_boss: 240 frames, median 78.5 ms, p95 113.0, max 257.7 (frame 2), hitches (>4x median) 0; draws 120, nodes 2017, mem 455 MB, tex 1259 MB
load floor16: 2450 ms
after_load_floor16: 60 frames, median 75.5 ms, p95 106.3, max 121.1 (frame 42), hitches (>4x median) 0; draws 131, nodes 2443, mem 433 MB, tex 338 MB
floor16_idle: 120 frames, median 78.8 ms, p95 103.3, max 219.6 (frame 0), hitches (>4x median) 0; draws 127, nodes 2443, mem 433 MB, tex 338 MB
floor16_boss: 240 frames, median 86.7 ms, p95 124.1, max 172.6 (frame 0), hitches (>4x median) 0; draws 148, nodes 2445, mem 434 MB, tex 495 MB
load floor20: 2039 ms
after_load_floor20: 60 frames, median 45.5 ms, p95 61.4, max 68.3 (frame 30), hitches (>4x median) 0; draws 143, nodes 1196, mem 434 MB, tex 393 MB
floor20_idle: 120 frames, median 45.2 ms, p95 56.2, max 185.7 (frame 0), hitches (>4x median) 1; draws 139, nodes 1196, mem 434 MB, tex 393 MB
floor20_boss: 240 frames, median 51.8 ms, p95 78.6, max 202.2 (frame 0), hitches (>4x median) 0; draws 136, nodes 1198, mem 436 MB, tex 538 MB
load floor6: 2427 ms
after_load_floor6: 60 frames, median 57.3 ms, p95 70.8, max 71.7 (frame 46), hitches (>4x median) 0; draws 112, nodes 6169, mem 503 MB, tex 366 MB
stronghold: lay , open true
stronghold_wave5: 450 frames, median 68.4 ms, p95 88.5, max 106.5 (frame 324), hitches (>4x median) 0; draws 78, nodes 6312, mem 510 MB, tex 374 MB
floor_gear_screen: 150 frames, median 31.8 ms, p95 43.4, max 138.9 (frame 0), hitches (>4x median) 1; draws 264, nodes 6312, mem 510 MB, tex 374 MB
done
```

## S_warrior

```
start_floor11: 150 frames, median 66.9 ms, p95 94.0, max 109.3 (frame 20), hitches (>4x median) 0; draws 139, nodes 1933, mem 417 MB, tex 312 MB
load camp: 1957 ms
after_load_camp: 60 frames, median 53.8 ms, p95 71.2, max 87.1 (frame 44), hitches (>4x median) 0; draws 188, nodes 419, mem 386 MB, tex 266 MB
town_idle: 150 frames, median 57.5 ms, p95 78.0, max 258.4 (frame 0), hitches (>4x median) 1; draws 185, nodes 419, mem 386 MB, tex 266 MB
town_gear_screen: 150 frames, median 60.0 ms, p95 77.7, max 214.8 (frame 0), hitches (>4x median) 0; draws 377, nodes 419, mem 386 MB, tex 266 MB
town_gear_closed: 60 frames, median 53.4 ms, p95 72.8, max 269.9 (frame 0), hitches (>4x median) 1; draws 185, nodes 419, mem 386 MB, tex 266 MB
meld chainreaction put in front:  
load floor1: 2239 ms
after_load_floor1: 60 frames, median 86.7 ms, p95 109.7, max 125.0 (frame 40), hitches (>4x median) 0; draws 150, nodes 3340, mem 426 MB, tex 186 MB
floor1_idle: 120 frames, median 86.4 ms, p95 116.9, max 212.6 (frame 0), hitches (>4x median) 0; draws 146, nodes 3340, mem 426 MB, tex 186 MB
floor1_boss: 240 frames, median 89.8 ms, p95 125.4, max 381.0 (frame 168), hitches (>4x median) 1; draws 117, nodes 3352, mem 434 MB, tex 448 MB
load floor5: 3409 ms
after_load_floor5: 60 frames, median 119.5 ms, p95 152.6, max 166.7 (frame 34), hitches (>4x median) 0; draws 57, nodes 3970, mem 515 MB, tex 264 MB
floor5_idle: 120 frames, median 128.2 ms, p95 157.0, max 253.4 (frame 0), hitches (>4x median) 0; draws 53, nodes 3970, mem 515 MB, tex 264 MB
floor5_boss: 240 frames, median 132.8 ms, p95 171.2, max 313.0 (frame 0), hitches (>4x median) 0; draws 65, nodes 3985, mem 521 MB, tex 457 MB
load floor6: 3161 ms
after_load_floor6: 60 frames, median 86.6 ms, p95 101.8, max 118.6 (frame 22), hitches (>4x median) 0; draws 147, nodes 5939, mem 482 MB, tex 315 MB
floor6_idle: 120 frames, median 82.4 ms, p95 110.9, max 277.0 (frame 0), hitches (>4x median) 0; draws 143, nodes 5939, mem 482 MB, tex 315 MB
floor6_boss: 240 frames, median 81.3 ms, p95 116.1, max 318.7 (frame 0), hitches (>4x median) 0; draws 136, nodes 5943, mem 484 MB, tex 599 MB
load floor10: 3638 ms
after_load_floor10: 60 frames, median 97.0 ms, p95 128.4, max 135.7 (frame 23), hitches (>4x median) 0; draws 123, nodes 13048, mem 485 MB, tex 374 MB
floor10_idle: 120 frames, median 98.6 ms, p95 127.7, max 242.0 (frame 0), hitches (>4x median) 0; draws 119, nodes 13048, mem 485 MB, tex 374 MB
floor10_boss: 240 frames, median 93.7 ms, p95 128.7, max 210.8 (frame 0), hitches (>4x median) 0; draws 150, nodes 13058, mem 500 MB, tex 434 MB
load floor11: 2546 ms
after_load_floor11: 60 frames, median 78.9 ms, p95 107.3, max 132.8 (frame 15), hitches (>4x median) 0; draws 140, nodes 1950, mem 448 MB, tex 343 MB
floor11_idle: 120 frames, median 69.0 ms, p95 90.0, max 223.0 (frame 0), hitches (>4x median) 0; draws 136, nodes 1950, mem 449 MB, tex 343 MB
floor11_boss: 240 frames, median 80.7 ms, p95 113.1, max 202.8 (frame 0), hitches (>4x median) 0; draws 185, nodes 1952, mem 451 MB, tex 767 MB
load floor13: 2645 ms
after_load_floor13: 60 frames, median 94.3 ms, p95 125.2, max 144.8 (frame 40), hitches (>4x median) 0; draws 111, nodes 1991, mem 454 MB, tex 330 MB
floor13_idle: 120 frames, median 96.6 ms, p95 139.9, max 285.5 (frame 0), hitches (>4x median) 0; draws 110, nodes 1992, mem 454 MB, tex 330 MB
floor13_boss: 240 frames, median 103.9 ms, p95 139.7, max 552.1 (frame 2), hitches (>4x median) 1; draws 120, nodes 1993, mem 456 MB, tex 1259 MB
load floor16: 2951 ms
after_load_floor16: 60 frames, median 100.6 ms, p95 126.2, max 138.0 (frame 1), hitches (>4x median) 0; draws 142, nodes 2519, mem 434 MB, tex 338 MB
floor16_idle: 120 frames, median 99.5 ms, p95 140.9, max 309.3 (frame 0), hitches (>4x median) 0; draws 138, nodes 2519, mem 434 MB, tex 338 MB
floor16_boss: 240 frames, median 112.9 ms, p95 158.3, max 307.9 (frame 0), hitches (>4x median) 0; draws 152, nodes 2528, mem 435 MB, tex 495 MB
load floor20: 2895 ms
after_load_floor20: 60 frames, median 70.4 ms, p95 103.2, max 113.1 (frame 58), hitches (>4x median) 0; draws 143, nodes 1272, mem 437 MB, tex 402 MB
floor20_idle: 120 frames, median 72.2 ms, p95 105.8, max 259.6 (frame 0), hitches (>4x median) 0; draws 139, nodes 1272, mem 437 MB, tex 402 MB
floor20_boss: 240 frames, median 90.7 ms, p95 143.3, max 267.2 (frame 0), hitches (>4x median) 0; draws 139, nodes 1274, mem 439 MB, tex 701 MB
load floor6: 2794 ms
after_load_floor6: 60 frames, median 89.6 ms, p95 118.8, max 127.4 (frame 28), hitches (>4x median) 0; draws 119, nodes 6190, mem 506 MB, tex 387 MB
stronghold: lay , open true
stronghold_wave5: 450 frames, median 97.5 ms, p95 140.8, max 172.2 (frame 180), hitches (>4x median) 0; draws 128, nodes 6367, mem 514 MB, tex 382 MB
floor_gear_screen: 150 frames, median 63.9 ms, p95 80.8, max 197.2 (frame 0), hitches (>4x median) 0; draws 319, nodes 6366, mem 513 MB, tex 382 MB
done
```

## S_tinkerer

```
start_floor11: 150 frames, median 72.1 ms, p95 103.9, max 136.2 (frame 142), hitches (>4x median) 0; draws 137, nodes 1979, mem 392 MB, tex 282 MB
load camp: 2122 ms
after_load_camp: 60 frames, median 62.6 ms, p95 100.0, max 103.9 (frame 23), hitches (>4x median) 0; draws 186, nodes 421, mem 361 MB, tex 272 MB
town_idle: 150 frames, median 64.1 ms, p95 76.6, max 234.8 (frame 0), hitches (>4x median) 0; draws 183, nodes 421, mem 361 MB, tex 272 MB
town_gear_screen: 150 frames, median 72.0 ms, p95 84.7, max 289.8 (frame 0), hitches (>4x median) 1; draws 374, nodes 421, mem 361 MB, tex 272 MB
town_gear_closed: 60 frames, median 64.0 ms, p95 68.0, max 242.0 (frame 0), hitches (>4x median) 0; draws 183, nodes 421, mem 361 MB, tex 272 MB
meld chainreaction put in front:  
load floor1: 2349 ms
after_load_floor1: 60 frames, median 88.0 ms, p95 131.2, max 157.1 (frame 55), hitches (>4x median) 0; draws 93, nodes 3410, mem 403 MB, tex 170 MB
floor1_idle: 120 frames, median 88.0 ms, p95 147.7, max 300.9 (frame 0), hitches (>4x median) 0; draws 89, nodes 3410, mem 403 MB, tex 170 MB
floor1_boss: 240 frames, median 87.2 ms, p95 122.6, max 441.2 (frame 228), hitches (>4x median) 1; draws 116, nodes 3428, mem 411 MB, tex 544 MB
load floor5: 4061 ms
after_load_floor5: 60 frames, median 128.0 ms, p95 205.9, max 243.1 (frame 9), hitches (>4x median) 0; draws 56, nodes 4456, mem 504 MB, tex 407 MB
floor5_idle: 120 frames, median 124.0 ms, p95 160.1, max 273.5 (frame 0), hitches (>4x median) 0; draws 52, nodes 4456, mem 504 MB, tex 407 MB
floor5_boss: 240 frames, median 136.0 ms, p95 212.0, max 363.0 (frame 0), hitches (>4x median) 0; draws 91, nodes 4510, mem 511 MB, tex 735 MB
load floor6: 3501 ms
after_load_floor6: 60 frames, median 88.0 ms, p95 100.5, max 111.8 (frame 9), hitches (>4x median) 0; draws 120, nodes 6184, mem 456 MB, tex 421 MB
floor6_idle: 120 frames, median 84.3 ms, p95 112.0, max 242.7 (frame 0), hitches (>4x median) 0; draws 116, nodes 6184, mem 456 MB, tex 430 MB
floor6_boss: 240 frames, median 82.6 ms, p95 143.0, max 310.6 (frame 0), hitches (>4x median) 0; draws 160, nodes 6188, mem 458 MB, tex 727 MB
load floor10: 4669 ms
after_load_floor10: 60 frames, median 105.2 ms, p95 120.4, max 134.0 (frame 35), hitches (>4x median) 0; draws 125, nodes 13123, mem 463 MB, tex 484 MB
floor10_idle: 120 frames, median 100.0 ms, p95 108.3, max 254.1 (frame 0), hitches (>4x median) 0; draws 121, nodes 13123, mem 463 MB, tex 484 MB
floor10_boss: 240 frames, median 88.0 ms, p95 150.5, max 179.3 (frame 0), hitches (>4x median) 0; draws 148, nodes 13133, mem 477 MB, tex 586 MB
load floor11: 2505 ms
after_load_floor11: 60 frames, median 75.3 ms, p95 83.8, max 105.8 (frame 9), hitches (>4x median) 0; draws 140, nodes 1941, mem 424 MB, tex 433 MB
floor11_idle: 120 frames, median 80.0 ms, p95 131.0, max 246.2 (frame 0), hitches (>4x median) 0; draws 136, nodes 1941, mem 424 MB, tex 433 MB
floor11_boss: 240 frames, median 76.6 ms, p95 104.1, max 368.4 (frame 0), hitches (>4x median) 1; draws 183, nodes 1943, mem 426 MB, tex 898 MB
load floor13: 2576 ms
after_load_floor13: 60 frames, median 100.0 ms, p95 119.1, max 124.0 (frame 12), hitches (>4x median) 0; draws 119, nodes 2109, mem 430 MB, tex 461 MB
floor13_idle: 120 frames, median 104.0 ms, p95 164.1, max 276.8 (frame 0), hitches (>4x median) 0; draws 121, nodes 2106, mem 430 MB, tex 461 MB
floor13_boss: 240 frames, median 117.9 ms, p95 176.5, max 679.0 (frame 1), hitches (>4x median) 1; draws 117, nodes 2109, mem 432 MB, tex 1390 MB
load floor16: 3085 ms
after_load_floor16: 60 frames, median 97.1 ms, p95 165.0, max 187.6 (frame 10), hitches (>4x median) 0; draws 130, nodes 2506, mem 409 MB, tex 428 MB
floor16_idle: 120 frames, median 104.0 ms, p95 168.7, max 235.3 (frame 0), hitches (>4x median) 0; draws 126, nodes 2506, mem 409 MB, tex 428 MB
floor16_boss: 240 frames, median 101.1 ms, p95 165.8, max 380.8 (frame 0), hitches (>4x median) 0; draws 148, nodes 2509, mem 410 MB, tex 626 MB
load floor20: 2752 ms
after_load_floor20: 60 frames, median 69.9 ms, p95 112.9, max 141.8 (frame 9), hitches (>4x median) 0; draws 144, nodes 1219, mem 412 MB, tex 492 MB
floor20_idle: 120 frames, median 64.2 ms, p95 90.6, max 214.7 (frame 0), hitches (>4x median) 0; draws 140, nodes 1219, mem 412 MB, tex 492 MB
floor20_boss: 240 frames, median 73.9 ms, p95 115.6, max 224.0 (frame 0), hitches (>4x median) 0; draws 133, nodes 1221, mem 413 MB, tex 883 MB
load floor6: 2542 ms
after_load_floor6: 60 frames, median 86.4 ms, p95 119.3, max 145.6 (frame 45), hitches (>4x median) 0; draws 141, nodes 6242, mem 484 MB, tex 421 MB
stronghold: lay , open true
stronghold_wave5: 450 frames, median 95.5 ms, p95 132.4, max 154.3 (frame 199), hitches (>4x median) 0; draws 123, nodes 6383, mem 491 MB, tex 528 MB
floor_gear_screen: 150 frames, median 66.5 ms, p95 87.3, max 219.3 (frame 0), hitches (>4x median) 0; draws 313, nodes 6383, mem 491 MB, tex 528 MB
done
```

## SB_warrior

```
start_floor11: 150 frames, median 83.3 ms, p95 120.2, max 137.9 (frame 132), hitches (>4x median) 0; draws 139, nodes 1962, mem 417 MB, tex 275 MB
load floor3: 3426 ms
after_load_floor3: 60 frames, median 117.9 ms, p95 156.7, max 170.8 (frame 49), hitches (>4x median) 0; draws 55, nodes 4174, mem 456 MB, tex 379 MB
floor3_idle: 60 frames, median 104.0 ms, p95 140.6, max 229.2 (frame 0), hitches (>4x median) 0; draws 51, nodes 4174, mem 456 MB, tex 379 MB
floor3_boss: 240 frames, median 111.9 ms, p95 156.6, max 493.7 (frame 1), hitches (>4x median) 1; draws 79, nodes 4186, mem 460 MB, tex 1515 MB
boss Chained One on floor 3: tex 1515 MB after 240 frames beside him
load floor4: 4778 ms
after_load_floor4: 60 frames, median 115.5 ms, p95 157.0, max 185.8 (frame 24), hitches (>4x median) 0; draws 65, nodes 5772, mem 844 MB, tex 459 MB
floor4_idle: 60 frames, median 133.7 ms, p95 190.0, max 318.6 (frame 0), hitches (>4x median) 0; draws 60, nodes 5772, mem 844 MB, tex 459 MB
floor4_boss: 240 frames, median 143.7 ms, p95 186.7, max 448.0 (frame 0), hitches (>4x median) 0; draws 70, nodes 5789, mem 856 MB, tex 1143 MB
boss Ossuary Amalgamation on floor 4: tex 1143 MB after 240 frames beside him
load floor8: 4172 ms
after_load_floor8: 60 frames, median 91.2 ms, p95 117.7, max 133.7 (frame 58), hitches (>4x median) 0; draws 148, nodes 10971, mem 524 MB, tex 301 MB
floor8_idle: 60 frames, median 90.6 ms, p95 124.0, max 311.4 (frame 0), hitches (>4x median) 0; draws 144, nodes 10971, mem 524 MB, tex 301 MB
floor8_boss: 240 frames, median 105.9 ms, p95 143.8, max 426.9 (frame 0), hitches (>4x median) 1; draws 142, nodes 10986, mem 528 MB, tex 1076 MB
boss The Cantor on floor 8: tex 1076 MB after 240 frames beside him
load floor9: 5831 ms
after_load_floor9: 60 frames, median 288.5 ms, p95 364.4, max 381.9 (frame 50), hitches (>4x median) 0; draws 394, nodes 19674, mem 619 MB, tex 639 MB
floor9_idle: 60 frames, median 309.1 ms, p95 357.6, max 577.4 (frame 0), hitches (>4x median) 0; draws 391, nodes 19682, mem 619 MB, tex 639 MB
floor9_boss: 240 frames, median 240.0 ms, p95 300.4, max 636.7 (frame 0), hitches (>4x median) 0; draws 377, nodes 19664, mem 620 MB, tex 1375 MB
boss The Hollow Stag on floor 9: tex 1375 MB after 240 frames beside him
load floor12: 4721 ms
after_load_floor12: 60 frames, median 85.3 ms, p95 112.5, max 121.4 (frame 9), hitches (>4x median) 0; draws 130, nodes 2501, mem 473 MB, tex 242 MB
floor12_idle: 60 frames, median 83.0 ms, p95 124.0, max 272.6 (frame 0), hitches (>4x median) 0; draws 126, nodes 2501, mem 473 MB, tex 242 MB
floor12_boss: 240 frames, median 88.9 ms, p95 119.1, max 218.8 (frame 0), hitches (>4x median) 0; draws 155, nodes 2502, mem 476 MB, tex 676 MB
boss The Rat King on floor 12: tex 676 MB after 240 frames beside him
load floor14: 2555 ms
after_load_floor14: 60 frames, median 83.3 ms, p95 112.7, max 144.6 (frame 46), hitches (>4x median) 0; draws 108, nodes 2773, mem 434 MB, tex 207 MB
floor14_idle: 60 frames, median 81.3 ms, p95 109.5, max 200.5 (frame 0), hitches (>4x median) 0; draws 104, nodes 2773, mem 434 MB, tex 207 MB
floor14_boss: 240 frames, median 89.6 ms, p95 120.4, max 355.2 (frame 0), hitches (>4x median) 0; draws 155, nodes 2774, mem 435 MB, tex 389 MB
boss The Physician on floor 14: tex 389 MB after 240 frames beside him
load floor15: 2480 ms
after_load_floor15: 60 frames, median 80.5 ms, p95 109.9, max 117.5 (frame 40), hitches (>4x median) 0; draws 146, nodes 2952, mem 442 MB, tex 217 MB
floor15_idle: 60 frames, median 82.0 ms, p95 109.9, max 223.2 (frame 0), hitches (>4x median) 0; draws 142, nodes 2952, mem 442 MB, tex 217 MB
floor15_boss: 240 frames, median 100.9 ms, p95 133.6, max 297.4 (frame 0), hitches (>4x median) 0; draws 158, nodes 2953, mem 444 MB, tex 1131 MB
boss The Censor on floor 15: tex 1131 MB after 240 frames beside him
load floor17: 2926 ms
after_load_floor17: 60 frames, median 93.4 ms, p95 119.1, max 161.1 (frame 46), hitches (>4x median) 0; draws 147, nodes 2793, mem 472 MB, tex 1537 MB
floor17_idle: 60 frames, median 92.0 ms, p95 132.5, max 253.7 (frame 0), hitches (>4x median) 0; draws 143, nodes 2793, mem 472 MB, tex 1537 MB
floor17_boss: 240 frames, median 93.7 ms, p95 125.1, max 306.7 (frame 0), hitches (>4x median) 0; draws 168, nodes 2793, mem 473 MB, tex 1696 MB
boss The Prince on floor 17: tex 1696 MB after 240 frames beside him
load floor18: 2436 ms
after_load_floor18: 60 frames, median 70.5 ms, p95 91.8, max 93.4 (frame 31), hitches (>4x median) 0; draws 129, nodes 1950, mem 435 MB, tex 1138 MB
floor18_idle: 60 frames, median 84.5 ms, p95 118.1, max 205.2 (frame 0), hitches (>4x median) 0; draws 128, nodes 1950, mem 436 MB, tex 1138 MB
floor18_boss: 240 frames, median 80.4 ms, p95 106.3, max 291.7 (frame 0), hitches (>4x median) 0; draws 158, nodes 1963, mem 437 MB, tex 1256 MB
boss The Queen on floor 18: tex 1256 MB after 240 frames beside him
load floor19: 2199 ms
after_load_floor19: 60 frames, median 71.6 ms, p95 101.7, max 112.2 (frame 41), hitches (>4x median) 0; draws 126, nodes 1575, mem 433 MB, tex 1214 MB
floor19_idle: 60 frames, median 69.9 ms, p95 99.2, max 240.4 (frame 0), hitches (>4x median) 0; draws 122, nodes 1575, mem 433 MB, tex 1214 MB
floor19_boss: 240 frames, median 83.4 ms, p95 118.9, max 503.4 (frame 0), hitches (>4x median) 1; draws 154, nodes 1576, mem 434 MB, tex 1809 MB
boss The King on floor 19: tex 1809 MB after 240 frames beside him
done
```
