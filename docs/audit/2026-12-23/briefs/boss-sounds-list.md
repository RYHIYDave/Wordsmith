# A BOSS'S SOUNDS, LISTED, SO THAT HE CAN GET A SET OF HIS OWN (23 Dec, evening)

The owner has said yes to the Hollow Stag's new sounds and wants the other new bosses to get theirs the same way. HELPERS.md section 14 is the rule. The Stag's list is the pattern: git fetch origin art/stag-anew; bbe823b6985264342b6e363fea2cbeee6df32581:
docs/audit/2026-12-23/stag-anew/ (sounds.json) and the listener 550a5efd9 (sfx_log.gd, `--soundlog=`): take that one script and its hook over by cherry-pick, it touches nothing of the game.

What to hand in, in your own folder:
1. `sounds.json`: every sound of the film the owner has said yes to, {t, name, file, pitch, db, who}, `who` in plain words ("her rake: the blow").
2. `fight_music.m4a`: the same film's music alone (the effects' bus silent), same length, same start.
3. In the report: a table who | sound | how often | keep, strike out or replace. One act, one sound. She at most 1.2 a second, her helpers together 0.6. The rattlers (atkBones by default, f2_gibbet, shatter, crit_2, atkBite, step_water_4) go
   unless the thing really is that.
4. What is missing: at most ten sounds, each in one line: what makes the noise, of what stuff, how large, how long, how it begins and ends (this line is what the sound is made from). Nothing under half a line. No helper generates sounds.
5. The measure of the film as it is (docs/audit/2026-12-23/sound/film_sound.py on claude/happy-shannon-jfjx0w).
No rebuild of the fight, no new film. Then end your turn; the new files come as a message, with a table like the Stag's (docs/audit/2026-12-23/stag-sounds/HOW.md on claude/happy-shannon-jfjx0w).
