You are a helper on Wordsmith, a phone action RPG in Godot 4.7.2 (`godot/`). READ docs/audit/2026-12-23/HELPERS.md FIRST, whole (section 7 is about the bosses' entrances, section 8 what was sent back lately), in its newest state. Then docs/audit/2026-12-20/boss-intros/HOW_TO_ADD.md and HOW_TO_DRAW.md. START THE IMPORT AT ONCE, in the background; read meanwhile.

YOUR JOB: THE FOUR SIDE BOSSES ARRIVE. Every floor's boss gets an entrance of his own, seven to ten seconds long, on a stage with black bars. The four who are fought on the way do not: today they simply stand there. They get an ARRIVAL each: THREE TO FOUR SECONDS, one strong thing, and the fight. The four: the STOKER, the KEYBEARERS, the TROLL CHIEFTAIN, the MIST WOLF. Find them in the code first (floors, places, what starts the fight, what they do in it, which pictures they have), and write that down in ten lines.

WHAT AN ARRIVAL IS, AND WHAT NOT
- One idea, born of who he is and of the place he stands in, that nobody else in the game has. Not one of his attacks played with bars above and below. New drawing where the idea needs it.
- Slow and heavy, then one quick thing. The great picture: he is large in it, his face the lightest thing, the hero small and whole in the same picture.
- It never strikes the hero unless that is the idea, and no two of the four alike.
- ONCE. After a fall it does not play again. A tap does not have to skip it: it is short enough; but while it plays nothing can hurt the hero (fix/scene-safe 490d5f403b4e26d48dfc98fb4c1191da965adea1: lay it on, code only).
- His name as the others' at the foot; no spoken line if he has none; the sounds the game has.
These four ideas are where to begin; a better one of your own is welcome, say why:
  STOKER: his furnace mouth is shut, the place dark and cold. One shovel of coal goes in. Nothing. The second. Then the door bursts, and the fire paints his shadow over the whole wall behind him, huge, the shovel in its hand, before he himself turns round.
  KEYBEARERS: they stand each with his back to the thing they guard and do not look up. One key turns in the air of itself, then all, all toward the hero, ringing; then the heads turn, all at once, the way the keys point.
  TROLL CHIEFTAIN: he sits on the ground among his own, eating, his back to us, a hill of a man. The small ones run. He puts the bone down, wipes his hand, takes hold of the club without looking, and the ground goes up with him as he stands.
  MIST WOLF: nothing but mist at knee height, and a wake in it that goes round the hero once, twice, narrower. It stops behind him. He turns; before him the mist lifts its head.
THE STAGE: godot/scripts/boss_cine.gd (its head lists the keys); one file each in godot/scripts/boss_cines/. The stage is being put in order at the same time on feat/all-entrances: change as little of it as you can, and write down every line you had to change and why. These fights do not begin at a gate: where the arrival starts, and that the hero and the camera are free again without a jump, is the hard part.

STEP 1, THIS TURN: STILLS. For each of the four, two pictures out of the running game, in his own place, at the phone's size (1266 x 585, black bars): the moment before, and the great picture. One sheet: docs/audit/2026-12-23/side-arrivals/poses.png. Judge it by section 4 of the helpers' page; mend; push; END YOUR TURN. The report's first line: "SIDE BOSSES: POSES".
AFTER THAT, when told: "SIDE BOSSES: THEY ARRIVE" (film with sound of each, and the checks), one switch each, off (STOKER_ARRIVES, KEYS_ARRIVE, CHIEF_ARRIVES, WOLF_ARRIVES).
Memory: at most 25 MB each while it plays, let go of as the fight begins.
RULES: only your own branch, feat/side-arrivals. No helper agents. No paid generation of any kind. If something fails twice, stop and say so. Nothing about the owner goes into the repository.
