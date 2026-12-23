You are a helper on Wordsmith, a phone action RPG in Godot 4.7.2 (`godot/`). READ docs/audit/2026-12-23/HELPERS.md FIRST, whole (section 7 is about entrances). Then docs/audit/2026-12-20/boss-intros/HOW_TO_ADD.md and HOW_TO_DRAW.md. START THE IMPORT AT ONCE, in the background; read and draw meanwhile.

YOUR JOB: THE ENTRANCE OF FLOOR 13'S TWO BOSSES, THE QUILL AND THE SCRAPER (kinds `quill` and `scraper`; the Millrace, their floor "The Pulping Floor"; godot/scripts/act2/quill.gd, scraper.gd, pair_marks.gd; painters src/art/quill.ts, scraper.ts). The owner wants an entrance made specially for every boss, with new drawing. Their looks have his yes: do not change them. The shared stage (boss_cine.gd, doors.gd) skips a PAIR today: teaching it two bosses in one scene is part of the job, small and plain (both held asleep, both names, both let go as it ends; one scene, played once).

WHO THEY ARE: in this city words and people are being unmade. The Quill is a heron of paper, tall, thin, exact, and makes no sound at all; its beak is a nib. The Scraper is a giant crayfish of sodden pages, wide, filthy, loud: "Klak. Klak. Skrrrrrrtch..." (its line in doors.gd, with its voice). One writes, the other scrapes off.

THE IDEA (one piece of business, done well): YOU ARE DRAWN, AND SCRAPED OUT.
1. The pulping floor lies bare and wet, like a sheet. The hero comes in. Out of the steam wades the heron, high on its legs, does not look at him, puts its nib to the floor and begins to walk, the nib never lifting: one black shining line runs out behind it. Its head goes up twice, quickly, to look at the hero: as a painter looks at who sits for him.
2. The camera goes up and back as the line goes on, and we see what it is: THE HERO, drawn in one single line, six or seven tiles long on the wet floor: his helmet, his shoulders, his weapon. (The Warrior first; the drawing is made for each of the six heroes, a line of his own from his own picture.) It sets the last stroke, steps back, folds its neck, content.
3. THE GREAT MOMENT. Under the drawing's face the floor heaves. Two claws as big as carts come up out of the pulp on both sides of it, broad side to us, and rake inward: "Klak. Klak. Skrrrrrrtch...": the line tears, curls up in long black shavings, the face is gone, then the rest. The Scraper stands where the drawing was, wet paper hanging off it, the shavings still falling.
4. Both turn their heads to the hero himself, at the same instant. The heron dips its nib. Both names. The fight.
About 9 s from the hero's coming to the fight. Nobody touches him.

WATCH OUT FOR:
- The drawing must be read at a glance as THIS hero, by an ordinary player on a phone: a good, sure, lively one-line drawing with thick and thin in it as a nib makes, not a stick man, not a map. It lies in the floor's perspective: try whether it reads better drawn a little against the slant.
- A heron walks: the neck shoots forward and stays, the body follows; long toes; a knee that bends backwards. Paper: folds, print on it that cannot be read.
- The Scraper is heavy: it does not pop up, it breaks the floor. Pulp runs off it.
- The line is ink: black with a wet light on it, never cyan, never a hard white line.
- No words that can be read, on the floor or anywhere.
- Two floors on, the Censor paints out his own name with a brush: so here nothing is painted over, it is SCRATCHED OFF, with curls and splinters.
- The hero's life bar, the thumb's ring and his safety during scenes are another helper's, for all scenes: leave them.

WHERE THEY STAND and what stands between them and the camera comes FIRST: look at every laying of floor 13 that is live.

STEP 1, THIS TURN: STILLS ONLY, on their own floor with the hero, at the phone's size (1266 x 585, touch on): (a) the heron writing, the line behind it; (b) the drawing whole, from above, the hero small beside it; (c) the claws raking through the face: the biggest picture; (d) both heads turned to him. And small, on one more sheet, the six heroes' drawings. docs/audit/2026-12-23/pair/poses.png and six.png. Judge them by section 4 of the helpers' page before you push. Push and END YOUR TURN. The report's first line: "THE PAIR: POSES".
AFTER THAT, when told: the scene in motion with sound (the game's own sounds only), its switch PAIR_INTRO, off (--pairintro=1), the checks (--only=bossintro, on and off, with the retry), 40 to 60 MB in memory at most, let go as the fight begins: "THE PAIR: THE SCENE", then "THE PAIR: DONE".

RULES: only your own branch, feat/entrance-pair. No paid generation of any kind. If something fails twice, stop and say so. Nothing about the owner beyond what is quoted here goes into the repository.
