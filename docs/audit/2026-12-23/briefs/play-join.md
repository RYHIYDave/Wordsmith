# ONE BUILD OF THE NEW WAY TO PLAY: the run and the heroes together, and a test page to switch things on

Branch: feat/play-join. Start: 72fd99b79d188b263d8a9ab0dac1c7d662820dc4 (the game as it goes out tonight).

Two builds are finished, each on that very commit, each with everything switched OFF:

- THE RUN: 56e07d940a439ef057cc8abeec3e87886bfe9233 on feat/run-rules (its page: docs/audit/2026-12-23/run/BUILD.md there). One switch,
  `--run=1`: a floor is a run from town to town, one life with one rise, the waypoint that rises when the boss is down, quests that fit into one
  floor, the daily floor, the rift.
- THE HEROES: ab3db9e5c3addf4313cf9a6363c21101a91c356e on feat/all-heroes-2 (its page: docs/audit/2026-12-23/heroes/HEROES.md there). Warrior,
  Ranger and Mage painted anew, the Demon, the Tinkerer with turrets, cards and talents that say and do the truth; eight switches.

Nobody has seen them together. The owner plays on his phone; everything that is finished lies in branches where he cannot touch it. This job
makes ONE build of both and gives him a way to try it.

## 1. THE JOIN

Bring both in without docs and films, as two commits (three-way against 72fd99b79; the shared files are above all main.gd, hero.gd, monster.gd,
monsters.gd, save.gd, class_cards.gd, title.gd, hud.gd, inventory.gd, loot.gd, touch.gd, baked_figure.gd). Where both touch a line keep what each
wanted, not one of the two; say in your report where that was not possible. With everything off it is tonight's game again: prove it as both pages did
(the same frames, the same pictures, the same saves).

Then look for what only shows once both are on. Things I expect, there will be others:

- THE DAILY FLOOR deals a hero made ready beforehand (godot/assets/daily/days.json). The Tinkerer's tree has changed, talents that did nothing now
  do something: is every ready hero still allowed, still as strong as meant? A day may also belong to the Demon now (the rule: a paid hero is free
  for that one floor, the offer comes afterwards). The proof that a day is the same for everybody must stay EQUAL.
- A LOST HERO (one life) and a BOUGHT hero: he loses the hero, never the purchase. For all seven, the Demon and the Tinkerer above all.
- THE SELECT SCREEN: the Demon in the Warlock's place, the words "hardcore" and "normal" that no longer mean anything with the run on, the card
  that says he stands in the middle of a floor, START OVER asked twice, seven heroes on a small phone.
- A saved hero whose tree changes while he stands on a kept floor; a hero of the old kind that comes in with the run on.
- Turrets, the Golem, the Demon's burning ground and the companions: when the hero falls and rises, when the boss falls, when the waypoint rises,
  when the rift opens and shuts, when he goes home and comes back.
- The rift's guardian, the daily clock and the quests' prizes with each hero.
- Each switch off alone with the others on.

THE HORDES (crowds that grow floor by floor) are being made on the run's build on feat/hordes, and the left-and-right mend on fix/left-and-right:
I send you their final commits when they are done; take them in then, each a commit of its own.

Report: "THE NEW WAY TO PLAY: ONE BUILD" (what you did, checks with their own last lines, what is weak, what was not looked at).

## 2. THE FILM

docs/audit/2026-12-23/play/a_run.mp4, 90 to 120 s, sound, the phone's whole picture (1266x584, --touch=1 --phone=1266x585), no captions, from ONE
playing: the select screen (stop on the Demon and on the Tinkerer), town, the door, floor 2 with its boss and his entrance, the waypoint rising, town
again with what he brought, then TODAY'S FLOOR with its clock for some seconds. Cuts are allowed, tricks are not. The heroes in their new paint. It is
the first time the owner sees the whole thing at once: every second of it must show something.

## 3. THE TEST PAGE

A way for him to switch the new things on by himself, on the phone, without a computer. Off by itself, one switch, TEST_PAGE (`--testpage=1`), and
only ever for testers: find out how the practice room is kept from ordinary players in the shipped game and use the same gate.

- WHERE: in the practice room, a standing board one walks up to ("TRY THE NEW THINGS"), built like the other things one can use there.
- WHAT IT SHOWS: one row for each GROUP, not for each switch, in plain words, with ON and OFF, big enough for a thumb: "The new way to play", "New
  paint for the heroes", "The Demon", "Turrets for the Tinkerer", "Cards that tell the truth"; the list is a table in one file, a row is a line: name,
  one sentence, the flags it sets. The groups that come later (new floors, new bosses, the desert, the jungle, the snow) are rows to be added
  by others: write down how in the file's head.
- WHAT IT DOES: it writes the chosen rows into a small file in the game's own folder; at its next start the game reads the file before anything
  else and behaves exactly as if those flags had been given to it. One button, "START WITH THESE", closes and opens the game anew by itself;
  if that cannot be done on a phone it says so in one line.
- HIS REAL HEROES ARE SAFE, and that is the most important thing in this job: with the new way to play a hero can die for good and old quests are
  closed. So as soon as anything is on, the game plays with a SEPARATE set of saves (its own folder), the title says "TEST" in one corner, and with
  everything off the real saves are there again, byte for byte. A copy button "bring a hero over" may take a COPY of a real hero into the test
  saves. Prove it: a real save, everything on, a hero lost, everything off: the real file has the same bytes.
- A shipped game without the gate never reads the file.

Pictures: docs/audit/2026-12-23/play/test_page.png (the board in the room, the page with two rows on, the title with TEST), at the phone's size.
Report: "THE TEST PAGE: IT WORKS".

## Rules

The helpers' page (HELPERS.md) holds. Everything stays OFF. No floor, boss or monster changes here. A check that is changed to pass is named with
its reason. What fails on 72fd99b79 too is named as old. Sounds: none new. What you find broken in tonight's game itself goes to the top of the
report.
