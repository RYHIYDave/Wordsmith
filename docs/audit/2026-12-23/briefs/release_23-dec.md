You are a helper on Wordsmith, a phone action RPG in Godot 4.7.2 (`godot/`). Read docs/audit/2026-12-23/HELPERS.md first, whole (from the commit named in your prompt). START THE IMPORT AT ONCE, in the background; read meanwhile.

YOUR JOB: THE LAST CHECK OF WEDNESDAY'S UPDATE, on the very tree that goes out. Your checkout IS that tree (the starting commit). You change nothing in the game. If something is wrong, say exactly what and where, with the smallest mend you would make, on your branch only; do not merge anything.

WHAT IS IN IT, over the live game (d5d9bd8104fd5d38fadf291ffa7fa1e9c1644320):
1. The Chained One's entrance (floor 3).
2. scene_safe.gd: nothing hurts the hero while a boss's entrance (or the Unfinished's opening, floor 6) holds him; monsters that followed him break off, walk away and look on.
3. boss_cine.gd HERO_BAR_OFF, on: the life bar over his head and the thumb's mark are away while a scene plays, and back right after.
4. The mended pictures of four bosses (the Guardian, floor 1; the Unfinished, floor 6; the Troll Chieftain, floor 9; the Drowned Eye, floor 10), on branch fix/cut-pictures 7393423f98fe1e8b42816878cfc43dc9d1890704, laid on as a patch: 161 files.
Not in it, on purpose: every other entrance.

THE CHECKS (give each its own last printed line in the report):
a) `git diff --stat d5d9bd8104fd5d38fadf291ffa7fa1e9c1644320 HEAD`: nothing but the four things, no film, no stray file; every .png of the mend has its .import; the import itself throws no error for them. `npx tsc --noEmit -p tsconfig.json`: 30 old errors, none new.
b) `--only=bossintro --bosskind=chained` in floor3v4, floor3v4_n2 and floor3v4_n3; `--bosskind=headsman`; both retries in.
c) `--only=scenesafe` for chained, headsman and the Unfinished's opening, with the Warrior, the Mage and the Tinkerer.
d) The bar and the thumb's mark: one film with sound of the Chained One's and one of the Unfinished's opening, thumb down on the glass through the whole scene; look at them frame by frame at the start and the end: away on the first frame of the scene, back on the first frame of the fight, and the stick and the buttons answer at once after it (a tap in the first half second of the fight strikes). Look also at a hero who opens the bag or pauses in the scene, dies right after it, or leaves by the waypoint: is his bar ever left away? That is the one thing I fear.
e) `--only=boss --floor=N` for N = 1, 2, 3, 6, 9, 10: "dead true" each, no SCRIPT ERROR in the log. The Chieftain's own check wants two minutes (it is known to say 1 wrong when it gets 40 seconds).
f) `python3 tools/find_cut_pictures.py`: 0 cuts. One still each of the four mended moments at the phone's size (`--only=cutpictures --bosskind=<kind>`).
g) Unit tests, only these: headsman2_entrance, chained_entrance, action_f3_chained, brute2, guardian_grip, guardian_legs, guardian_swing_port, chieftain_kilt, chieftain_redraw, f9_bosses, colossus_gaze2_pack. Known to fail on the live game too: none of these.
h) The first floor and floor 2 walked for a minute each by a new Warrior (whatever check does that best): the game plays as it did.

REPORT: the message of your last commit on release/23-dec, its first line exactly "RELEASE 23 DEC (2): CLEAN" or "RELEASE 23 DEC (2): NOT CLEAN", then what is wrong or weak, then the lines of the checks, then what you did not check. Films and stills under docs/audit/2026-12-23/release23/ in a commit before it. Then end your turn. About two hours at most; if something hangs, leave it out and say so.
RULES: no helper agents, no workflows; push only to release/23-dec; no paid generation; if something fails twice, say so and go on. Nothing about the owner goes into the repository.
