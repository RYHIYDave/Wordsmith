# Smoking's fair version, brought in (20 Dec 2026)

`fight_level8.png`: six frames of one floor 8 fight, the level select's Tinkerer throwing her Smoke vials at her own feet, the
switch on and the breather at 2.5 s, each labelled with its second and how many of the pack had lost her. Made by
`--only=smokefair --film=8 --shots=<dir> --phone=1266x585 --touch=1` (a frame each 0.2 s), cropped round her and enlarged 1.4x.
`film_level8.tsv`: that film's log, a row a frame: each of the pack, how far off, lost or not, how long lost, inside a cloud or
not, its state.

The fair version draws nothing new: no mark, no pose. A monster that has lost her stays where it is (its state still `chase`, no new pose)
for the breather, then walks in. Only what monsters do changes.

## The white square on the sheet (asked 20 Dec 2026)

In five of the six frames a soft white square with a ring of dots sits near the top of the cloud. It is the first dungeon's
TUTORIAL GHOST, not a vial and not a fault. The fight lesson's prompt was still up ("TAP + HOLD to WHISTLE", top of each frame),
because the level select's trial Tinkerer had not yet finished it. With touch on, the lesson draws a ghost of the gesture it asks
for: guide.gd `_on_monster("hold")` places it 10 game pixels above the nearest seen monster, and touch.gd `_ghost` "hold" draws it.
The white square is the ghost thumb, two crossed white rectangles. The dots are 20 of them on a ring 11 game pixels out, closing
in, in the HUD's accent colour; they show plainly when the ring is nearly full (4.2 s). Each frame was looked at full size
(f0021). A player sees the same on a phone while that lesson's line asks for a hold. It goes once a word has been set in a move
(guide.gd, the first word's prompts).

## Smoke's bosses (20 Dec 2026)

The Troll Chieftain, the Mist Wolf, the two Keybearers and the Stoker never lose her to smoke (class_words.gd SMOKE_BOSSES, his
“Yes”). They stay elites in the floor files. Smoked, they miss half as often, as a boss does (20%: his second “Yes”, the same day).

## The boss sentences (20 Dec 2026, SMOKE_CARD_BOSS, off)

First built on the attack's card, where the front sentence found no room (the card writes only whole sentences that fit, and
dropped it). Moved the same day onto Smoking's OWN texts (frontText, behindText, as class_words.gd reads its table; the JSON file
unchanged), which show on the word's own page (gear screen and town Lexicon, inventory.gd _ws_page), the start screen's Lexicon
(title.gd) and the first word's lesson (guide.gd). The attack's card is as before. `word_card_boss.png`: the word's own page and
the start screen's Lexicon, as it is and with the switch on, at the phone's size. Every word of both sentences shows. Nothing is cut,
dropped or overlapping, and ON GEAR and ON A DUNGEON still follow.
`word_card_boss_more.png`: the two other places, the slot preview while Smoking is held over the tap (in front, behind) and the
first word's lesson banner (in front, behind), as it is and with the switch on. Every word shows; the preview box grows to fit, and
the banner keeps its size and wraps the text inside it.
