# THE KING'S KNIGHTS: THE LOW SWEEP (branch art/knights-sweep)

From main 9f51fe8c56096ba0f98e361ef02693893c93e8e1. Set up as docs/audit/2026-12-23/HELPERS.md says; docs/art/RULEBOOK.md and docs/art/ATTACK_STANDARD.md lead.
The owner is playing and sends notes; he wants this soon. One version, drawn right the first time; no whole suite.
His words: “The kings knights need at least one more attack.  And they don’t do any damage if you’re close on the overhead swing”
HIS PICK of three moves, tonight: THE LOW SWEEP: "Both hands low on the sword, he mows a wide half circle in front of him at knee height."
(The overhead swing that does nothing up close is being mended in another chat of his: leave the cleave's own rules alone.)

WHO: floor 19, The Throne Hall. godot/scripts/act3/kknight.gd (the cleave, the banner; his gait), palace_guards.gd (his new pictures: knight, and knightless once the banner is
planted), painted by src/art/palace_soldiers*.ts after his old figure src/art/kings_knights.ts; docs/mockups/kings_knights (what the owner said yes to: “Huge and slow, one each”,
“Bigger still”, “Really big”). Eight sides, both looks.

THE MOVE
1. For a hero who stands close, before him or at his side: from 0 to about 3 tiles. Between his blows, never twice running; a hero far away still gets the cleave.
2. 0 to 0.9 s: he sets his front foot wide, sinks into his knees, turns hip and shoulders back until one sees his back plate, the blade drawn low behind him, flat, its point just over the
   stones; all the plate settles. That pose alone says what comes. 0.9 to 1.25 s: the hips go first, then shoulders, arms, blade: a wide half circle at knee height, so heavy that the
   weight drags his back foot round; sparks and a thin cut in the paving where the point kisses the stone. Then the blade runs on past him, he catches it, steps, straightens: an opening of
   about a second.
3. It strikes once, over the half circle in front of him, as far as the blade really reaches (measure it from the pictures), x1.1 of his blow; it throws a small foe or a barrel aside.
   Safe: behind him, or outside the blade. What stands low in its way (a stool, a candle stand) goes with it if the hall has such things.
4. The swipe is as large as the blade and follows it: one body of light with a form, thin at its tail; no coloured bands, no white smear, no shadow of its own (light and swipes throw none).
5. Hands: two real fists on the grip, the wrists as in life, the elbows close; the sword is steel, not cloth or glove; no arm stretched out like a pointer; the visor looks where the blade goes.
   From behind and from the side it reads as well as from the front. The blade's broad side is seen in the great moment.
6. Sound by script, no credits: the plate as he turns, a deep wide rush, steel on stone; short.
If his figure is baked again, run tools/body_twins.ts and .py after it if he is among its figures, and --only=guardianswing --twins=fit.

CHECKS in the running game: each of the eight sides, both looks, four moments, held beside the cleave at one size; a hero who stands still in front of him is struck, one behind him is not;
how often he uses it in three minutes against the Warrior up close and against the Ranger; how much life a middling hand loses to two knights at level 19 before and after; every script loads.

REPORT: a commit message, first line "THE KNIGHTS' SWEEP: READY", eight lines or more: sha, one page (eight sides, the great moment large), a film of 12 to 15 s in the hall with a hero who fights,
under 8 MB, both under docs/audit/2026-12-26/knights-sweep/; what was checked with numbers; what nobody checked. I look at it before he does.
Push only to your own branch, never to main; commit in small letters at least hourly. No paid generation. No model names, nothing about the owner's person in commits.
