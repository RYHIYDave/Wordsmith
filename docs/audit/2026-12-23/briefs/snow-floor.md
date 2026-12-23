THE SNOW'S FIRST FLOOR, WHOLE: ground, army, its five monsters and its boss in one
==================================================================================
Branch art/snow-floor. Your base is art/snow-monsters-2 dcb22eecb29866f47f0b24c05bccc49c65dbf382: the floor "The Battle That Stopped" with the army in its new dress and the five new monsters, all of them moving. Beside it stands art/snow-drummer e0fbceed4bd15f394306e6b75ce2770debdf29ad, the boss with his whole fight, on the older dress.
READ: the messages of dcb22eecb, 5c5874f1a55b9651d43fb9761846d04dd7136350, e0fbceed4, 65537722 and 724ada9f685aa9fe329cc9c950162577733ad527 (what stands, what was left weak); the pictures and films they name; the helpers' page, sections 4, 8 and 9. Everything is behind SNOW (`--snow=1 --place=battle`), off, and stays so.

WHAT IT IS. A white plain climbing toward a mountain under a red evening; an army frozen in the middle of its charge. A ring of thaw about four tiles to each side goes with the hero: what is in it wakes, what he leaves freezes again. At the last field stands the Drummer, a war elephant that beats its own drum; the army moves on that beat. The owner has seen the pictures and the Drummer's film; he judges the whole by YOUR film.

1. JOIN. The Drummer onto your base: his files, his few lines in shared ones; src/art/snow_army.ts and the two bakers are merged by hand (both sides changed them since 90aa3741; the list of what the floor's bakers need stands at the head of the file); the men of his fight wear the new dress. Bake, import, his seven force cards and the soldiers' again.

2. LAY THE FIVE MONSTERS on the floor. The way in teaches them one at a time: spearmen alone; the half-thawed sliding down at him; crossbowmen behind a rank; the shield wall across a narrow place; the high horse out of a brook's bank; the catapult far off on a rise, seen a whole screen before it throws; then two kinds together; before the last field all of them once. No heap of all five round his feet.

3. HOW HARD. A place past floor 20: a good hand falls at most in 1 of 6 walks, a careless one in 3 of 6 or more; no blow over 45% of a whole hero. It has grown too easy (lowest life 81% on a whole walk): shorten the waking (THAWS in soldier.gd) first, then their number in reach, last their blows. A whole walk 4 to 5 minutes with the fight. Six heroes: one walk each with a good hand; the careless hand with three.

4. THE DRUMMER'S ENTRANCE, made for him, stills first in your own working copy: loud silence; a crack runs up his frozen trunk; ice falls off him in slabs; the club that has hung over the drum since that day comes down ONCE: the snow jumps off the whole field, the ice drops off the army, and every head turns to the hero. Then the fight. 7 to 9 s from the gate, one thing happening, nothing strikes the hero. It stands on the joined stage's rules (docs/audit/2026-12-20/boss-intros/HOW_TO_ADD.md; the lessons in the helpers' page 7 and 8); if your base has not the stage's newer hooks, use drummer_fight.gd `_enter` and say what is to be done at the great join.

5. MENDS LEFT FROM BEFORE
- If the hero falls in the fight, the Drummer is set back to his beginning, whole, the army with him (his rule: he gets up outside the last field, the boss whole).
- The knot round the hero: at most six reach him at a time, the others stand off, circle, wait their turn; a fallen man leaves the picture sooner; the hero is found at once in every still.
- The thaw's edge is too white: slush, blue shade, brown ground coming through in torn patches, a thin line of light only toward the sun.
- The fallen sink into the snow, or are drifted over; they do not fade.
- Where the edge only touches a big one it wakes and freezes at once: it needs a hand's breadth of delay both ways.
- The shield wall lying flat from the front, and the horse in the evening light: a little lighter rim, one clear shape.
- The arrows may hit whoever stands still under them.
- The shouts in the air: the owner is being asked whether they are words of ice or something else, and he has just had great letters taken out of another place. Build SHOUT_LOOK so that the three looks (word, plume, blades of voice) and "none" are one number, and film with the VOICE look (no letters).
- Words over these monsters (Swift, Twin and so on), burning and chill on every one of them: looked at once each.

6. COUNT: pictures held in memory on the floor and in the fight; draw calls and men at the busiest view; script time. Under 110 MB for the whole place with the boss; under 270 draw calls. If a phone is likely to choke on the ground's shader, say so and offer the cheaper way.

FILM: docs/audit/2026-12-23/snow/floor.mp4, 100 to 120 s with sound, 1266 x 584, the phone's picture, no captions, one walk cut at most six times: the still beginning; the first men waking and freezing again behind him; each of the five monsters once at its best; a shout let loose; the Drummer's entrance; his fight at its three thirds; his fall, and the whole army turning to snow. The hero is played: he comes in from some tiles off, steps out of things, stands off when things fly. Look at it frame by frame before it goes up.
Report "SNOW, FLOOR ONE: IT STANDS" (first line exactly so), with what you decided, the walks' table, the counts, what is weak and what was not checked. Then end your turn.

RULES: only your own branch. No paid generation of any kind. If something fails twice, stop and say so. Nothing about the owner goes into the repository. Not a phone, not an ear has judged any of it: say so.
