# The words the paid heroes unlock

Build lane, branch `build/class-words`. Code: `godot/scripts/class_words.gd` (the rules), `godot/scripts/fx_class_words.gd`
(the looks), `godot/assets/words/class_words.json` (the words and their numbers), `godot/scripts/check_class_words.gd` (the check).

## His words

- 11 Dec 2026: “I think what I would like to do is up the price of each character to $2.99 and tack on a word that the class unlocks as well.  Hexing probably for the warlock.”
- His picks, by pop-up: what buying does with the word, “Give it, and drop from floor 1 (Recommended)”; the Brawler's word, “Charging”; the Tinkerer's word, “Smoking”.
- Smoking was picked from: “Blasts leave thick smoke. Enemies inside lose sight of you and their attacks often miss.”
- Charging was picked from: “The attack lunges you forward at the enemy before it lands, closing the gap.”
- And, as the work began: “Obv the necromancer is going to use reaping so I'd like keep the current pool as strong as possible”.
- 14 Dec 2026, shown the rulebook's line on bought words (the Warlock brings Hexing at once and from floor 1, while everyone else
  finds it from floor 11 down): “No we’re removing hexing and giving it to the warlock, same as the other two classes”. So Hexing
  is the Warlock's own, owners' alone as Smoking and Charging are, in place of his pick of 11 Dec for it (rule 3, below).

## The table

One line a hero (`class_words.json`, `of`). A later Necromancer → Reaping is one more line.

| Hero | Word | Already in the game? |
|---|---|---|
| Warlock | Hexing | Yes, but owners only since 14 Dec 2026 (rule 3): no longer found by anyone else |
| Tinkerer | Smoking | No: new, owners only |
| Brawler | Charging | No: new, owners only |

## The rules

1. **Buying gives one copy, once per save.** A real purchase, a restore, or the stand-in shop (`--shop=fake`) puts one copy of the
   hero's word among his words. The save remembers it (`classWords` in the save's meta, `main.gd class_words_given`), so a
   restart, a restore or the purchase heard twice never gives a second. A save that already owned the hero gets the word the first
   time it loads with the switch on. It is given as the game proper begins (CONTINUE, or a new hero begun) or at once if bought in
   play; not to a test hero (the level select, the practice room), whose run is not saved.
2. **From floor 1, for an owner.** For a player who owns the hero, the word is one more among the words a level gives: dropped
   (`loot.gd tilt_word`), carried by monsters (the same roll), and on the wordsmith's shelf (`roll_word_stock`). Where the level
   already gives it (Hexing from floor 11), nothing is added, so an owner's chance of it there is everyone's. Each owned word is as
   likely as any other word of the level: on floor 1 (6 words), with all three heroes owned, each is 1 in 9.
3. **The shared pool is never weakened, save Hexing.** His rule (above): a word already in the game stays in everyone's pool exactly
   as it is (Reaping, for a later Necromancer). HEXING IS THE EXCEPTION, at his word of 14 Dec 2026: owners' alone, as Smoking and
   Charging are (`class_words.json ownersOnly`; `class_words.gd OWNERS_ONLY`, ON; `--ownersonly=0` for a run). For a player who
   does not own the Warlock, Hexing, its Rank II and every meld made with it are never among what a level gives: dropped, carried
   by a monster (which gives up another), on the shelf, in a chest or vault, the jar's reward. `loot.gd may_drop` says no, so
   `drop_ok` and `drops_at` give another of the level's words in its place: as many words as before, only Hexing is not one of
   them. The bench and its hollows refuse Hexing and its melds to him, in the game's words: “Only an owner of the Warlock melds
   Hexing”. A monster that fights with Hexing keeps its fight. What a save already holds (Hexing, its melds, gear with it burned
   in, the Lexicon's kept words) is kept and works as before. The check: `--only=hexowners` (check_hexing_owners.gd).
4. **A non-owner's game is exactly as today, save Hexing (rule 3).** No roll is made for a player who owns no hero that was not made before: the
   check rolls 3000 words on floor 1 both ways and compares every word and the random generator's state after each.
5. **Where there is no shop** (a computer build, the checks without `--shop=fake`): nothing is locked, every hero is free to play,
   but nothing has been *bought*. So no word is given and none drops from floor 1, and Smoking and Charging are not found: the game
   is exactly as before, and no existing check sees a change. Only a store's purchase (or the stand-in shop's) unlocks a word.
   Since 14 Dec 2026 one change is seen there: no one owns the Warlock, so Hexing is held back (rule 3), in the checks too (a check
   that wants Hexing at the bench or among the drops runs as an owner: `CW.bought`, `--shop=fake`, or `--ownersonly=0`). The iPhone
   and the Windows copy count every hero bought while FREE_WITHOUT_SHOP holds, so Hexing is there as before.
6. **Neither new word melds** (`words.gd NO_MELD`): a meld made of an owners-only word would be a word anyone could hold. The bench
   refuses them as it refuses Plundering. Hexing melds for an owner of the Warlock alone (rule 3).
7. **The cards.** A hero for sale shows its word under its blurb, in the word's colour with its rune stone: “+ the word Hexing”,
   “+ the word Smoking”, “+ the word Charging”. Chosen and locked, the line over the foot reads “Unlock the Warlock and the word
   Hexing. Yours to keep, on every save.” Only where the shop is open.

## Smoking (the Tinkerer's), Dexterity

| | What it does | Numbers |
|---|---|---|
| Front | On hit, the target is Smoked: it loses sight of the hero when he is not within 2 tiles, and misses 40% of its attacks | 3 s; 40% + 0.1% per Dexterity point, 60% at most; a boss misses half as often and never loses him |
| Behind | Leaves a Smoke Cloud where the attack lands; while the hero stands inside, enemies outside cannot target him (a boss can) | 4 s + 0.01 s per Dexterity point, 6 s at most; 1.6 to 2.6 tiles across, as the attack's own reach |
| On a monster | Its blows blind the hero: a dark vignette | 1.5 s |
| On gear | As Fleeting: Cooldown Recovery or Dexterity | |

“Loses sight” is the game's own line of sight for an attack (`monster.gd`, `los`, as Scald's steam), and more: a monster that has
lost him to the Smoke **holds where it is** till it sees him again (within 2 tiles, or the Smoke runs out, or he steps out of his
cloud). It does not walk into his cloud after him. Monsters with their own rules (bosses' acts) go by their own.

## Charging (the Brawler's), Strength

| | What it does | Numbers |
|---|---|---|
| Front | The attack first lunges the hero toward the enemy nearest where he aims (or the nearest to him, within 6 tiles), stopping short of it; after a lunge of 2 tiles or more, the blow hits harder | up to 3 tiles; 25% + 0.1% per Strength point, 40% at most, for that attack's hits (1 s) |
| Behind | On use, **of the Unstoppable** (his pick, 12 Dec 2026, in place of Momentum, which was Swift's Speed Burst again): he cannot be knocked back, slowed or stopped (rooted, held, frozen), and takes 20% less damage (`hero.gd unstoppable`) | 2 s; 20% |
| On a monster | It lunges at the hero before its blow | up to 3 tiles, from within 4.5, not again for 3 s; not a ranged monster |
| On gear | As Frenzied: Attack Speed, Movement Speed or Strength | |

The lunge goes only as far as his body may stand, step by step (0.1 tile), by the game's own rule for where he may stand (`hero.gd
_clear`, `floor_map.gd fits`): never into a pit, never through a wall; it stops at the first step that is not open floor. It comes
with an attack (the quick attack and the second move), not with a dodge or a jump: those move him already. The lunge is instant,
drawn as a streak.

## The looks

All painted in code (`fx_class_words.gd`), crisp, two picture pixels to a game pixel; what glows on the hero's side is cyan, the
enemy's pink (art/RULEBOOK.md, Pillars 4).

- **Smoke puff**: soot and the word's grey-green bursting round what was struck, a few cyan sparks; then smoke curling up round it
  while it is Smoked, thinning as it runs out.
- **Smoke Cloud**: a soot stain on the floor ringed with a broken cyan line, slow billows rolling and rising over it.
- **Lunge streak**: cyan speed lines from where he was to where he is, three afterimages of light, dust where he set off; a cyan
  flare where a long lunge ends.
- **Unstoppable glow**: a cyan shockwave and swirl as it is gained; while it lasts, a steady double cyan ring at his feet and four upright cyan plates round him like a shell; a cyan ripple each time he shrugs something off;
  the Stagger it gives, a cyan crack of light.
- **Blinded** (a monster's Smoking): a dark vignette closing in round him, its inner edge faintly pink.
- **A monster's lunge**: a streak of the enemy's pink.
- **Rune stones**: Smoking and Charging get stones painted from the game's own stone, carved with their own glyphs (`class_words.json
  glyph`), in their colours (Smoking #7c9a94, Charging #c86a3c).

## The switch

`class_words.gd`: `static var CLASS_WORDS`, and `--classwords=0` (or `1`) for a run. **ON** at his yes to the cards and the three
films (`docs/mockups/class_words/`), 11 Dec 2026: “Yes, in tomorrow's update (Recommended)”. Off (`--classwords=0`), nothing of this
is read: the words' tables, the drops, the wordsmith's shelf, the cards and the save are exactly as before.

## Pictures and films (docs/mockups/class_words/)

- `cards_with_words.png`: the class cards with the three words; `cards_warlock_chosen.png`: the Warlock chosen (BUY $2.99);
  `cards_switch_off.png`: the same with the switch off, as today.
- `smoking_tinkerer.mp4` (10.3 s): Smoking in front (the puff, the Smoked one losing him, its blows missing) and behind (the Smoke
  Cloud; those outside hold at its edge).
- `charging_brawler.mp4` (10.5 s): the lunge from 4 tiles off and its harder blow, a lunge stopped by something solid (a well), then
  Momentum (the glow, the Stagger, the faster run).
- `hexing_warlock_floor1.mp4` (10.1 s): a Warlock owner on floor 1; a skeleton falls and leaves Hexing; he takes it up (Hexing x2).
  The word that falls is the floor's own roll (`loot.gd tilt_word`), rolled until it came up Hexing, for the film.
- Stills: `ingame_smoked.png`, `ingame_smoke_cloud.png`, `ingame_lunge.png`, `ingame_momentum.png`, `ingame_blinded.png`,
  `ingame_foe_lunge.png`.
- Made with `--only=classwordsfilm --part=<smoke|charge|hex|blind> --paid=1 --shop=fake --owned=warlock,tinkerer,brawler
  --classwords=1 --frames=1 --shots=<dir>` and `--fixed-fps 30` (`film_class_words.gd`), frames to mp4 with ffmpeg at 30 a second.

## Checked

- `--only=classwords --paid=1 --shop=fake --classwords=1 --shots=<dir>`: the cards, buying once, the drops (unchanged for a
  non-owner, from floor 1 for an owner), Smoking (miss, sight, cloud, blind), Charging (lunge, walls, pits, Momentum, Stagger, a
  monster's lunge).
- `--classwords=0`: the switch off, as today.
- With the switch on and off: `paid`, `iosshop`, `firstmeld`, `runebag`, and the checks of the word lists: `rarerunes`,
  `doorrunes`, `visitwords`.

### Results with the switch ON, after merging main (12 Dec 2026)

- `classwords` (default, on): 32 checks, all OK; `--classwords=0`: 3 checks, all OK. `paid` 5 of 5, `iosshop` 31 of 31,
  `firstmeld` 89 checks 0 wrong, `runebag` 23 ok 0 wrong. No script errors.

### Results (11 Dec 2026, head of build/class-words)

- `classwords`, switch on: 32 checks, all OK. Switch off: 3 checks, all OK.
- `paid` 5 of 5 and `iosshop` 31 of 31, switch on and off. `firstmeld` 89 checks, 0 wrong, on and off. `runebag` 23 ok, 0 wrong;
  `rarerunes` 12, 0 wrong; `doorrunes` 11, 0 wrong: on, off, and on with all three heroes owned.
- `visitwords`: 14 of 43 WRONG (3, 4, 7, 10, 11, 12, 14, 17, 18, 19, 38, 39, 40, 42), the same lines on, off and owned, and the
  same on the code before this work (31313d68): not this change's. They are of monsters made anew against the floors' files.

## Not done, or left open

- Smoking and Charging are not listed in the Lexicon's pages (the words' `ids`): they are owners' alone, and a page with them
  would show them to everyone. To decide with him.
- No sounds of their own: the lunge plays the dodge's whoosh. The sound lane's, if he wants them.
- The trials' and the practice room's tables do not hold them (test heroes).
