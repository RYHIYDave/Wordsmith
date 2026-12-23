ENTRANCES: ONE STAGE (2)
========================
Base: feat/all-entrances 9837188a15763d75478c1dfdfb0fbfe470dc32ba. Your branch: feat/all-entrances-2. START THE IMPORT AT ONCE, in the background; read meanwhile: HELPERS.md (sections 1 to 3, 5, 7
and 8), docs/audit/2026-12-20/boss-intros/HOW_TO_ADD.md (its last section says what the stage can do) and docs/audit/2026-12-23/entrances/ALL.md.

THE JOB. Every boss gets an entrance of his own as the hero comes into his hall. Fourteen of them already live together on your base, each behind its own switch. Eight more have been finished since,
four of them new versions of old ones. Bring them in, so that an evening's update is one switch turned on, and make the next such update ready to go out.

1. FIRST THE UPDATE OF 23 DEC, the live game from tonight on: merge 683d09ac255cf58761dbd96333a6df9a54e82fcc (release/23-dec's code; its only parent is main d5d9bd810). Where the two differ, ITS lines
   win on: the hero's life bar (HERO_BAR_OFF is ON; `hero.bar_off = hero.scene_on and _k >= 0.05` in boss_cine.gd and act1/unfinished_cine.gd), the mended cut pictures, the memory (main.gd
   `_leave_nothing()`, chained.gd `_become`). Your base's lines win on the stage's own keys. After it: the Headsman and the Chained One play as in 683d09ac2 to the frame but for what ALL.md says.

2. THE EIGHT, code and game files only, no docs, no films: for a to d the difference against 9837188a1 itself; for e to h against `git merge-base <head> 8a66b273452d7936ea66cb40989422714266f687`;
   `git diff --binary <base> <head> -- . ':!docs' | git apply --index -3`; one commit each, pushed after each:
   a. feat/entrance-fleshmancer-2 aca73de601e4db5c1d86516c7b649e3b68d67f8d    takes the place of the sewing scene (its files are out)
   b. feat/entrance-eye-2         ec19c072f86acff73daba369738d1c1090609f9e    takes the place of the first Eye
   c. feat/entrance-censor-2      92c09e39dc488b95b62c28a30038fa4880300349    takes the place of the first Censor
   d. feat/entrance-physician-2   2632703def469ba86a0340a70c86e528b507ca60    takes the place of the first Physician
   e. feat/entrance-gking         863ef030cfab127f483f2e86fffcecc9ea6189ed    the King, floor 19
   f. art/stag-rears              190da15c56d8b3e2a5d22c4f766e5a8a2b0c02db    the Hollow Stag, floor 9 (his `ON` and `REAR` in boss_cines/stag.gd)
   g. feat/entrance-pair          98a4e9a3580a64b14bcc8a6ec451235dc9b071c5    the Quill and the Scraper, floor 13
   h. art/warden-redraw           c5185f7b718da6c061ee2897683c70bdce973ff7    the Warden, floor 1: his redraw and his entrance (his hammer's change of hold will be mended later: bring him as he is)
   Read the last commit message of each before you lay it: it says what it changed in the shared files and why.
   WHAT THE STAGE MUST TAKE FOR THE PAIR: boss_cine.gd `other`, `_take_other()` in wait() and begin(), `_let_other()` where the scene ends or he dies waiting; pose() for the other too; in "name" the keys
   `names` (card.free = 80); breath for both, `breath_other`; `pair`, `head_at`. doors.gd `both_names()`, `_intro()` lets a pair in if its spec has `pair`, `quiet` into a pair's scene. scene_safe.gd:
   sets_aside, stand_by and spend leave alone whoever's cine is the scene (WITHOUT IT THE QUILL WALKS OFF). monster.gd `_in_entrance()`: the other counts too. hud.gd `card_scale()`, `card.free`. main.gd
   `--pairintro`, `--only=pairintro`. check_boss_intro.gd: "scraper" out of OWN_WAY.
   FOR THE WARDEN: hero.gd and check_scene_safe.gd stay the joined stage's; boss_cine.gd must keep gate_waits and gate_now and the two places naming "warden" with eight sides; doors.gd its `late` branch; from
   check_boss_intro.gd the `late` lines in _begun, the `gate_t` lines, the `dark` lines in _pass's watch, the `gate_at` line.
   NOTHING IN ANY SCENE MAY LOOK OTHER THAN ON ITS OWN BRANCH: that is the measure, not the tidiness.

3. THE SWITCHES afterwards: every entrance OFF but the live two (the Headsman and the Chained One under BOSS_INTROS): so QUEEN_INTRO and FLESH_INTRO go off too. HERO_BAR_OFF ON. LINE_ONE_SIZE OFF: it changes
   scenes that are live, so the owner sees it first: docs/audit/2026-12-23/entrances/line_sizes.png, four scenes (the Headsman, the Chained One, the Queen, the Prince), the spoken line as it is without
   it | with it, as the phone shows them. Say in a table where each switch stands (file and line), so that turning one on is one line.

4. THE NEXT UPDATE, READY TO GO. The owner has said yes to four: the Prince, the Crier, the Cantor, the Princess. Make ONE commit with 683d09ac2 as its only parent, its tree = your joined code without docs/ and
   without the audit's films, PRINCE_INTRO, CRIER_INTRO, CANTOR_INTRO and PRINCESS_INTRO ON, every other new switch off; push it as branch feat/update-four. On THAT commit: --only=bossintro whole (off, on, cut,
   retry) for the four in every laying of their floors with the Warrior and once each with the other five heroes; --only=scenesafe for the four and the live two; --only=bossintro with everything off for one
   boss that is not live; tsc; the entrances' unit tests; how many MB the update adds on disk and what each scene holds in memory. Nothing else needs running: test what the change is about and stop.

5. ALL.md: the table for all twenty-two (boss, floor, switch, seconds from the gate to the fight, MB on disk, MB in memory, last lines of its check here, what is still weak), and all2.png: the great moments of the eight.

Report's first line exactly: "ENTRANCES: ONE STAGE (2)". Then end your turn; the answer comes as a message.
