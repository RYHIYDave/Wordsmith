# THE DROWNED EYE, BUILT: he eats the floor

START: art/eye-fight a095aaad32cc88920b000efe1f59d4f6744a7d3f (his fight drawn, his new paint, his stomach; all that came before is in it). Branch art/eye-build. HELPERS.md first (my branch), above all 12, 14, 16, 18 to 21. Then briefs/eye-eats-the-floor.md (2026-12-23), then on your start docs/audit/2026-12-23/eye-fight/: the two drawn pages, his_paint.png, line_up.png, and the messages of the last two reports (`git log`).

WHAT THE OWNER SAID. Of the drawn fight: "It's good.  I like the idea of the fight." Of its paint: "I just think you can do better on the art.  There's something off, something about the textures maybe." The paint was made again (his_paint.png) and is right. Of an earlier body: "He should not be humanoid in any way"; "I like how I made him, the mouth that opens and the tongue with the eye." His old words: "big ancient gross eldritch horror swamp monster with tentacles and a big eye."; "I want the eye as the end of the tongue and the whole head to split open down the center for the maw.  Spittle and goo all over the place.  And have him like constantly melting and dripping"; "And the eye waves around like its own tentacle"; "Less floating island and more eldritch horror."; "Yes, nowhere safe"; "Eye bursts, he melts". One of the FOUR BIG bosses: a level above every other.

## The fight, as he said yes to it
- Between his blows he is under the water: the LIGHT that swims there is he, and shows on which side he will come.
- EVERYDAY BLOW (about half): an arm out of the water across the stone.
- THE BITE: where you stand; the floor goes with it and stays gone. THREE bites in a fight (he is that big), each at a free side: the far side or a near corner, never at an obelisk (they stand at the middle of the two ends and before the middle of the near side), none may cut the stone in two.
- He SPITS what he has swallowed: a wagon, a ram, a mast; the beam of it JAMS HIS JAWS when he bites on it: five seconds at the eye.
- The EYE on its tongue sways, strikes, sticks in the stone. Two arms rake together. Once he DRINKS THE SWAMP DRY, lies there whole on the mud, then the wave comes back.
- THE END: he closes over the last island; the stomach, on the very pieces he ate (his stomach is built: act1/eye_belly.gd); the eye bursts from inside, he melts.

## How
His paint is made of flat triangles (src/art/eye_bog.ts, 6 to 9 s a still): bake to pictures, one byte a dot, only the views the camera sees (he lies in the water at the far side, left, right; decide which need their own painting: light always from the upper left). At most 45 MB held in the fight, 28 MB on disk. Spray, bitten stone, broken edge, the things he spits: the same hand (they are still the old painter's). Floor 10 painted anew 33f8d41d3651f87c26ef97fee931990babcd9f65 is his hall. What the drawing helper read in the code for the hole in the floor: floor_map.gd `fence` asked by `fits` (floor 10 sets one already: ask both as f10_gate.gd does, put back at death and retry); tiles to 0 as doors.gd with `nav`; a mask over the stone's picture plus the bitten rim. The belly's ISLES, CART, HIDES, TIMBER come from the fight.

## Steps
1. THE ARM AND THE BITE: light, arm, split, bite, hole. A film of 30 s for me (1266x584, sound). Report "DROWNED EYE: THE BITE". Go on.
2. THE WHOLE FIGHT, three acts and the end: 110 to 150 s for a middling hand; how deadly: the table of a big boss (middling at most 2 of 12, never dodging at most 5 of 12, no blow over 30%); a Ranger six tiles off has an answer to find; every move can hit (section 16); LEFT AND RIGHT clean. Film of 90 to 100 s under 12 MB, no captions, no quest lines, sounds.json, fight_music.m4a, SOUNDS.md (what is missing, one line each: what it is made of, how long, how it begins and ends), table old | new, line-up. Report "DROWNED EYE ANEW: HE FIGHTS". Then end your turn.
Switch EYE_FIGHT, off. Work alone, no helper agents, push only to your branch, no paid generation, a commit at least every hour. His voice is being made by somebody else: leave his lines silent places with their names.
