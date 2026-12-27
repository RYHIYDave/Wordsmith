You are a helper on Wordsmith, a phone action RPG in Godot 4.7.2 (`godot/`). READ docs/audit/2026-12-23/HELPERS.md FIRST (sections 1 to 3, 5 and 7), then docs/audit/2026-12-20/boss-intros/HOW_TO_ADD.md. START THE IMPORT AT ONCE, in the background; read meanwhile.

YOUR JOB: ALL THE BOSSES' ENTRANCES ON ONE STAGE. Every boss gets an entrance of his own as the hero comes into his hall. Each was made by another helper on a branch of its own, all from the same start, and each taught the shared stage something (godot/scripts/boss_cine.gd, doors.gd, hero.gd, hud.gd, touch.gd, monster.gd, sight.gd, shadows.gd, check_boss_intro.gd). They shall now live together, each behind its own switch, off, so that an evening's update is one switch turned on.

1. BRING THEM IN, code and game files only, no docs and no films: for each head H below `B=$(git merge-base H 8a66b273452d7936ea66cb40989422714266f687); git diff --binary $B H -- . ':!docs' | git apply --index -3` (for release/24-dec and fix/scene-safe see their own line), one commit a boss, in this order. (Fetch each branch by its name first.)
   a. fix/scene-safe 6e89111bee24f68d9e4b96261ebad147a1be3dec, against 01ed580d4e630046ae98aae0f52c39d1ea152a17: NOBODY TOUCHES THE HERO while a scene holds him (scene_safe.gd); HERO_BAR_OFF.
   b. release/24-dec, its newest commit, against your base: the Carrion Queen and the Fleshmancer as they will go out. Its helper is still at the last checks: take it again at the end if it has moved.
   c. feat/entrance-ratking faf48bccd703b5f898d3da47ef74d569df7d9a60
   d. feat/entrance-amalgam e558b482a48e38e0e364301bbc34ab3ccadfbbae
   e. feat/entrance-eye 3062d0a875669c49ff6baf81ce8837b042073a10
   f. feat/entrance-prince b3841e01b70eedb36de19e62ebbf91187b5f4509
   g. feat/entrance-crier 00e870b450b54682f570c2b31e633ca4fc4ee481
   h. feat/entrance-censor 8fd4ed020575786c4a9c4520c1afdc2fb3c770bb
   i. feat/entrance-physician ba30384002949937aed73fb2a471a5ddbd469cf1
   j. feat/entrance-cantor 3d1505a1762a960a46bb947852c5c48b33485e7c
   k. feat/entrance-gqueen 815e46e4a3371b5287555e486c5d963ced94edeb
   Seven more are being finished (Hollow Stag, King, Moth, Princess, Warden, the pair of floor 13, the Warped Wordsmith): their heads will be sent to you.
   The last commit message of each says what it changed in the shared files and why: read it before you lay it.

2. ONE STAGE. Where two taught it the same thing in two ways, one way stays and both bosses use it. Known ones:
   - the hero's life bar and the thumb's ring put away: `bare` and `bare_now()` (Physician), `bar_off` (Rat King, scene-safe), `no_bar` and `bar_away` (Cantor), HERO_BAR_OFF (every scene): the last one is THE way; ON on this branch; the others' keys go.
   - where the camera looks and how close: `cam` {at, zoom} (Queen), `pan` (Fleshmancer), `camera` (Amalgam), `zoom`.
   - the spoken line: the same size on the glass in every scene, whatever the camera does; `line_at`, `line_gap` (Amalgam).
   - `silent` (Censor), `silence` (Crier: another thing, no sound at all: a name that says so).
   - the hero: `hero_out`, `hero_whole` (Censor), `looks`, hero_echo.gd's RAISED; `way` (Glass Queen: where the check sets him down).
   - `meet` in doors.gd: floors with a boss area (Censor) and floors with a land.json (does nothing there today).
   - the check: starting at a beat (WS_BOSSINTRO_FROM, --bossfromat, --bosscut, --bossend, --eyepart), every entrance cut short once.
   - the Amalgam has no switch of its own: give it one, AMALGAM_INTRO, off. ITS MAW_LIGHT, a pink light in his FIGHT, is on by default: turn it OFF: a change in a fight's look waits for the owner.
   HOW_TO_ADD.md says at the end what the stage can do, key by key, so that the next one is made without touching it.
   Nothing in any scene may look other than on its own branch: that is the measure, not the tidiness.

3. CHECK, each boss: --only=bossintro whole (off, on, cut, retry) in one laying; his great moment as a still beside the same moment of his own branch (cut from its film); --only=scenesafe for five of them; the entrances' unit tests; tsc with no error that is not on the base. ALL SWITCHES OFF: `--only=boss` on floors 2 and 3, the live two as they are.
   docs/audit/2026-12-23/entrances/ALL.md: a table: boss, floor, switch, seconds from the gate to the fight, MB on disk, MB in memory, checks' last lines, what is still weak. And all.png, the great moments side by side.

Push after every boss. When the eleven stand: the report's first line: "ENTRANCES: ONE STAGE"; push and END YOUR TURN.
RULES: only your own branch, feat/all-entrances. No paid generation of any kind. If something fails twice, stop and say so. Nothing about the owner goes into the repository.
