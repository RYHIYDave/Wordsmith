# The Demon, a beast off its leash: the bare motion, for a look

three strengths: no longer made. Nothing is baked, nothing is in the game. His figure (`src/art/demon_anew.ts`) is untouched.

- FILMS: `bare.mp4` (18 s, the game's pace: stand, run, stop, three rakes, Damnation, Hellgate; then the roll, struck from in front and behind, Hellgate let go early, his fall), `bare_slow.mp4` (the same at a third of it). Left half from the front right, right half from behind left. No effect but the floor that opens.
- MOTION: `src/art/demon_beast.ts`; the crack: `src/art/demon_beast_floor.ts`. Made again with `tools/demon_beast_film.sh <folder>`.
- THE PICKS (the owner, 2 Jan 2027): “A beast off its leash”; the third rake “Both claws rip apart”; Damnation “Rips fire from the floor”; Hellgate “Falls into a crack”.
- REAL ACTION: a big cat's stalk and gallop; a bear's swipe, left and right; a carcass torn open with both hands; a root hauled out of the ground; a climber hanging from a ledge.
- TARGET: one man 35 tall, dead ahead at the rake's own 3.5 tiles; Damnation strikes a ring.

## No clipping (the dispatcher's gate of 2 Jan 2027)

- SHEETS: `sheets/<move>.webp`, the furthest pictures of every move from all eight sides, four times enlarged (`tools/demon_beast_sheets.ts`, `.py`).
- MEASURED: `npx tsx tools/demon_beast_clip.ts <part> <parts>`: every picture of every move (the stand every sixth) in his own solids as the painter lays them: how deep any arm, claw, wing, horn, head or leg lies inside trunk, skull, jaw, arms, shoulders or legs, for every way his wings are turned out by the side he is seen from; each shoulder's place on his ribs; how far an arm is behind his back. What lies inside him by build is measured on his old approved stance and only what is deeper than that counts. He is 100 tall in this measure; what is told starts at 1.6 over that.
- THE FIRST FILM (b49dfb31f) FAILED IT in most pictures of the rakes and Damnation: shoulders up to 18 off their place, up to 15 deep.
- NOW: no shoulder more than 5 off its place in any picture. 48 of the 446 pictures measured still have a touch, none deeper than 3.1 (under 2 game px): a wing's edge on the shoulder (Damnation 25 and 26) or on the upper arm (Hellgate's end 20), a thigh against his belly (the roll, 4). One picture of the first rake (13, in mid-swing) has the arm 55 degrees behind his chest; one of Hellgate (3) has both arms over his head, where only his claws are seen.
- Hellgate and his fall: what of him is under the floor is seen through the crack as far down as its near edge lets one see (`underFloor`, `crackEdge`).
- In Damnation broken stone stands round each fist; the holes stay after he has torn up.

## The force cards, the body alone (`node tools/force_card.mjs --body`, points by `tools/demon_beast_force.ts`), 2 Jan 2027

| | strike's path | fastest step | what it replaces | the card |
|---|---|---|---|---|
| first rake (QUICK) | 4.55 | 2.99 | 4.30, 2.26 | PASS |
| second rake (QUICK) | 3.74 | 1.99 | 3.55, 1.95 | PASS |
| third rake, each claw alone | | | 3.79, 1.98 | FAIL as a single claw; judged by both together (below) |
| Damnation (HEAVY) | 2.71 | 2.03 | 2.65, 1.89 | FAIL on the two rows that are granted only (reach; wind-up no shorter than the old) |

In space, the same from every side, from TOP to the blow: first 4.99 of his height, second 5.03, third 2.26 and 3.53, both claws together 5.79: **15% over the second**, in a pull of three pictures, claws never crossed. Damnation 2.87 and 3.28.

## Ruled by the dispatcher, 2 Jan 2027
- Third rake: judged by both claws together, without the reach row; a pull of three pictures, at least 15% over the second, without crossed claws.
- Damnation: without the reach row, and its wind-up may be shorter than the old slam's; its strike at least the old one's 2.65 and 1.89, better 15% over. It is 2% and 7% over.

## In the game (2 Jan 2027), asleep behind his own name: `--heroesfirst=demon`, or "demon" in `godot/scripts/first/first.gd` IN
- FILM: `game/demon.mp4`, 24 s (`tools/first/demon_film.sh`).
- FILES: `tools/first/demon_lists.ts`, `src/art/demon_beast_fx.ts` (trails, crack, blast, ripped fire), `godot/assets/first/demon/`, `godot/scripts/first/demon.gd` (which picture), `demon_kit.gd` (three rakes), `demon_look.gd` (effects), `demon_big.gd` (Hellgate), `portal.gd` HOMES `beast`.
- NEW LISTS, not in the bare film: his roar; each rake on the run, ahead and backwards (the same blow, only the legs stride); a stop out of four places in his stride; the first rake out of the third.
- THREE RAKES: 86%, 86%, 128% of one before. A minute on one that stands still, the same seed: 1194 harm in 62 rakes, before 1192 in 62. The third lands 0.13 s later than a rake did (wound up 0.6 s); the next begins when it always did.
- CHECKS: firstcheck 10 of 11 (the one: the third lands later, meant so); thumb 4 of 4; his rules as before; his talents 19 of 20 (Hellhide fails now and then with the old Demon too). Force cards as they were: the motion is untouched.
- CLIPPING of the new lists: ahead at most 3.9 of his 100; stepping backwards his tail is up to 4.4 in his thigh in five pictures.
- MEMORY: 10 MB standing, 30 at most in the film's fight; no sheet over 2.9 MB. On the disk 26 MB before packing, 1.1 for the floor's things (baked again after the packed run).
- PACKED again with him in the list (after Hellgate's last change): his rules check and the thumb on Hellgate run from it: 0 script errors, 0 missing, 0 grey. The film's own script stopped once at a floor's list the app does not carry; guarded since, not packed again for it. Held at most 23 MB there.
- NOT SEEN: his ride home through the portal (the check `--only=portal --part=home` stands still for the Brawler too).
- WHEN HE GOES IN: his name into IN, then `python3 tools/old_files.py` and `python3 tools/waiting_files.py`. Out of the build then, all in `assets/heroes` (34 MB): `demon-anew-*`, `demon_moves-*`, `demon_moves_big-*`, `demon_moves_walk-*`, `demon_moves_things-*`, `demon-card-*` (pictures only, the .json stay). `demon_fire` and `demon-shapes` stay in use; `attacks/demon_gate` is no longer his.

## For whoever bakes this (done: see above)
- THE LISTS: `DEMON_BEAST` in `src/art/demon_beast.ts`: stand 96 pictures and run 20 (both go round), go 8 (into the run at its picture 17, `GO_INTO`), halt 14 (out of the run's picture 0), tap1 and tap2 35 (blow on 14, the next may begin at 21), tap3 43 (claws in at 12, blow on 20, next 34), hold 49 (fists in at 8, blow on 24), big_in, big_1, big_2 24 each, big_3 16 (goes round), big_go 16 (shut at 5, the blast at 8, out at 12), big_end 25, big_drop_1 and big_drop_2 3 (then big_go from its picture 2), roll 13, struck_f and struck_b 13, fall 52 at 20 a second; all others 30 a second.
- NEW FOR THE GAME'S CODE: go and halt have no list today; tap3's blow is later than the other two (20, not 14); tap2 begins in tap1's picture 21, tap3 in tap2's, big_end in big_go's 15.
- HIS PICTURE at a moment: `drawBeast(move, picture, turn)`, 480 by 440, his foot's point at 240, 296. The widest: both claws and both wings out, so the sheets need more room than the old ones.
- THE CRACK is the game's own to draw (`demon_beast_floor.ts` crackTone, `crackAt`: how wide at each picture): it must be drawn at the same width as the picture of him was cut for.
- STILL TO MAKE: the claws' trails, the cracks of fire to every burning enemy in Damnation, the blast of Hellgate, the harm of three hits (the same a second as today), his checks, the film with a crowd.
