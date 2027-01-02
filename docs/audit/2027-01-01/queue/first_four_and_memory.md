# The first four heroes and the lighter game, one update (lane: code)

Your branch: join/heroes-two. Base: 76cea3a5d11c26fc2f5874075f35947065650c17 (join/heroes-and-words, NOT its tip): Brawler, Assassin, Spellslinger, Warrior and Mage
drawn new and awake, six asleep. Read its maker's commit messages, and docs/audit/2027-01-01/queue/wake_and_words.md (the release's rules, and Part 2).

## Part 1: THE UPDATE (tonight)

1. THE WARRIOR WITH THE SWORD FELLS FEWER. In a minute on floor 1 the test player felled 6, 10 and 13 foes with the new Warrior, on main 14, 14 and 16, though each
   blow deals the same harm. Find out why before he goes out: the time from tap to blow and from blow to the next tap, the reach and the width of each of the three
   blows, whether he still steps toward his foe, whether a blow is lost when one taps early, whether the test player itself only reads the old swing. Measure the same
   minute with the same seeds, five each, on main a6e50d441 and here (`--heroesfirst=` can wake and put to sleep). If it is the hero: mend it, so that he fells
   as many as main's within chance, WITHOUT making a blow smaller or its film another (the owner has said yes to it): timing of the return, what an early tap does,
   and the reach are where to look. If it is the test player: prove it in two lines. Look at the axe and the hammer with one run each.
2. THE LIGHTER GAME: merge fix/leaks-and-bloat c805da4b860657e2eb0fa0276117c0576a253bbb (docs/audit/2027-01-01/leaks_and_bloat.md says what it does). One conflict:
   export_presets.cfg (never print that file; run tools/old_files.py and tools/waiting_files.py after it).
3. REAPING: cherry-pick 16867dc48 and 7e995b35b from join/heroes-and-words (“reduce all cooldowns” for all twelve); the same mend in meldshigh_rules.gd `cool_move`
   (used by Dart and Coup, works for the Warrior only).
4. PROVE THE RELEASE'S TREE: a copy without the folders of heroes not awake (the list stands in wake_and_words.md's message: of godot/assets/first only brawler,
   assassin, spellslinger, warrior and mage stay, and whoever is named to you by then), packed: start, hero choice, town, floor 1 with its boss, home, bag, attacks, talents, Record
   Stone; each of the five on a floor; 0 missing, no script error. One big boss's floor (5) entered, fought for a minute and left, because its scripts are now read late.
   `--names` 0 wrong, say_what_happens 0 fail, noit says 0 fail.
5. Push. ONE message: TO RELEASE, with the sha, the folders to leave out, the Warrior's numbers, and what is weak.

More heroes may be named to you meanwhile: name into `IN` of first.gd, old_files.py, waiting_files.py, tools/first/head.py <hero>, his packed try, the same message.

## Part 2: THE SIX WORDS, behind their switch

Merge join/heroes-and-words 7e995b35b6c88a5eaa847810bcbfaa32aeb2ecb5 and finish what its maker left: a floor with a meld in front and another behind on one attack, with
two heroes; what the switch adds to memory and to the start; the texts with the switch on; an import and a pack. Push; one message: WORDS JOINED.

## How

Alone, no helpers, lean: no whole suite, no films. Push only to your own branch, no pull request. Commit messages in plain words with numbers, no model names, nothing about the
owner's person, his usage or his plans for prices. Near 300k tokens of context: push, say so, stop.
