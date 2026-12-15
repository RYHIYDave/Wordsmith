1. While the furnace burns, the fire in the Chained One's gateway is now an invisible wall: no hero walks, leaps, warps or blinks past it, no shot goes through, and nothing sees through it.
2. Nothing new is drawn and the fire looks the same; the only change on screen is that the small map no longer shows the hall beyond the fire before he has been in it.
3. Turning the crank takes the wall away the moment the fire goes out, and the gateway is as it was: he walks and leaps through it.
4. Tried with all six heroes (the Warrior with all three weapons) on all four layings of level 3: 384 moves at the fire, none crossed, none left him standing where he may not.
5. Apply with `git am fix-fire-wall.patch` on release/15-dec (made on 5de0c96ac; checked to apply on 57deb1b25 too); `--firewall=0` turns it off for a run.
