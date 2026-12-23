LEFT AND RIGHT: WHERE A BLOW IS DRAWN AND WHERE IT COUNTS
=========================================================
Base: 72fd99b79d188b263d8a9ab0dac1c7d662820dc4 (the game as it goes out this evening). Branch: fix/left-and-right. Switch TRUE_HAND (`--truehand=1`), OFF: it changes boss fights, so the owner decides.

WHAT IS KNOWN
Until 11 December a monster facing screen-left was drawn as the mirror image of its other side. The rules allowed for that: `hand_of(f)` gives -1 when it faces screen-left, and `beside`, `from_figure` turn "to his left" round with it. Its comment still says "he is drawn turned over
when he faces screen-left". Since 11 December (godot/scripts/facings.gd, FACINGS on) every monster has true pictures of four sides and every boss of eight, and nothing is mirrored. The painter of the new Headsman found that his cuts and dashes now COUNT ON THE OTHER SIDE from where
they are DRAWN whenever he faces screen-left. The same function stands in: headsman.gd, act1/act1.gd (used by most bosses of floors 6 to 20: cantor, unfinished, crier, censor, physician, princess, gking ...), chained.gd, amalgam.gd, fleshmancer.gd, and in act1/spawn.gd, crawler.gd,
act2/carter.gd, dredger.gd, fieldhand.gd, hound.gd, patient.gd, act3/dancer.gd, pguard.gd, moth_paint.gd. A hero has one life now: a player who steps to the side where the blade is not must be right.

STEP 1, FIND OUT. Believe nothing above without seeing it. A check, check_left_right.gd (`--only=leftright`), headless if it can be: for every kind with a blow that is not the same on both sides, for each of its facings:
  - DRAWN: on which side of the line he strikes along the weapon (or fist, tail, shot) is at the moment of the blow. Take it from the baked pictures themselves (what is new in the blow's frame against the one two before it), not from the script.
  - COUNTED: on which side of that line the ground lies that the rules call struck, from the same function the fight asks.
  - WARNED: on which side the mark on the floor is painted.
A table docs/audit/2026-12-23/left-right/TABLE.md: kind, move, facing, drawn, counted, warned, agree or not, by how many tiles. Kinds whose pictures are still mirrored (tell which, and why) must come out as agreeing today.
Report's first line exactly: "LEFT AND RIGHT: FOUND". Then go on without waiting.

STEP 2, MEND, in one place: facings.gd answers which hand it is (1 when this kind's pictures are truly turned in this build, as today when they are mirrored), and all of the above ask it. Counted, warned and drawn agree for every kind, move and facing; no reach, time or harm changes.
Look also for the same thinking elsewhere: where a shot leaves the hand, where a thing is dropped, which way a boss dashes round you, what an entrance does (boss_cines). Off: the game to the byte as today.

STEP 3, SHOW IT: before_after.mp4 (20 to 30 s, the phone's size, captions at the top): the two or three moves where it was worst, today beside mended, at half speed, the struck ground tinted for the film only.
CHECKS: `--only=leftright` with the switch on: nothing disagrees. The own check of every boss whose table had a line that disagreed (`--only=boss --floor=N`), switch on. One floor with it off.
Report's first line exactly: "LEFT AND RIGHT: DONE". Then end your turn.
