# The next heroes, and the six words made ready for the owner's look (lane: code)

Base: join/heroes-two ceec2afaa5ffc43517f83f30de2461d809c3a0c0 (main 99e595f3d is its 4ae91e0de without the sleeping heroes' pictures). Your branch: join/heroes-three. Awake and live: Brawler, Assassin, Spellslinger, Warrior, Mage. Asleep, their films before
the owner: Ranger, Cannoneer, Tinkerer, Gladiator, Cleric, Necromancer. Read the last commit messages of the base and the rules for a release in docs/audit/2027-01-01/queue/wake_and_words.md.

## 1. THREE ERRORS THE BUILDS TEST MET (first)
- free_roll.gd:695 asked after an enemy already gone (LIVE).
- With --herowords=1: hero_words.gd:558 (no `venge`) and :670 (no `vengeance`).
Find the case, mend it, a check for each.

## 2. TWO SIGNS OF THE SIX WORDS (behind --herowords=1)
No sign in this game may be a cross, and none may need explaining.
- RUTHLESS and of Ruthlessness: the thin splinter that turns over every slowed or held enemy is a CROSS each time it stands broadside, and nobody reads it. In its place THE WORD'S OWN RUNE: a small guillotine blade of cyan light, its edge slanted as on
  the rune, hanging over the head, a little tilted, still; as the hero's blow lands it drops through the enemy and is gone. About 9 by 9 dots, two or three clear tones, readable on a phone; none over an enemy that is dead. At most one a head.
- DUELING: the cross of light on an enemy standing alone. In its place what its rune shows: two short bolts of light that come from left and right and meet on him (a clash, not a plus): each tapered, never one straight line through, never with an upright through it. On the same
  enemy before the blow: nothing new.
Look at both enlarged four times, over dark and light ground, in a crowd of twelve.

## 3. THE PAGE OF THE SIX, WITH TODAY'S HEROES
docs/audit/2026-12-27/hero_words/index.html shows the old drawings of the Assassin, Gladiator, Spellslinger, Cannoneer and Cleric. New pictures with the new ones (`--heroesfirst=1`), same place and cut; the Demon's with the Warrior stay. Under the six a strip with a few of the melds' runes, large enough to
read on a phone: one of each word with Power, Flame and Frost, its name under it (runes210.png has the right way of drawing; the three renamed: Torchlit, Unfeeling, Disappearing), and the line “210 new melds: every one of the six melds with every other word.” Cut everything from “How strong they are” down to
one short list in plain words, no table: strong, middle, weak. In the texts: “A cross of light” goes with the cross.

## 4. WAKING A HERO
When the owner says yes, I name the hero to you: into `IN` of first.gd, tools/old_files.py, tools/waiting_files.py, tools/first/head.py <hero>; `--only=firstcheck`; the packed try of that hero on the release's tree (without the folders still asleep); --names, say_what_happens, noit says: 0. Push, and one message: TO RELEASE, sha, folders to leave out.
Do 1 first; a hero named to you goes before 2 and 3.

## How
Alone, no helpers, lean: no whole suite, no films. Push only to your own branch, no pull request. Commit messages in plain words with numbers, no model names, nothing about the owner's person, his usage or his plans for prices. Near 300k tokens of context: push, say so, stop.
