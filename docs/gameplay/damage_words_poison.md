# The damage words reworked: is Poison every hero's best? (Design, 30 Nov 2026)

A short part beside `damage_words_rework.md`, for the card `rework-the-damage-words-rules`. His pick, 30 Nov 2026, by 10:04
(his clock), told that with all five switches on every hero's best word in front came out a meld of Poison: “Design rebalances
it first (Recommended)”. What stands and is not touched here: his four answers of 29 Nov 2026 (Poison “25% harder, like the
other three (Recommended)”; the softer hit behind “It goes (Recommended)”; Lightning on one enemy hits those beside it “Yes, as
Flame and Frost do (Recommended)”; Shock “Every 2 seconds, lasting 4 (Recommended)”) and “have it convert just like every other
 damage word”.

## The short of it

- **No poison number needs to move.** The game counts poison rightly. The damage check's own sum did not.
- **The check counted Poison Damage twice on a meld of two kinds.** The check picks each hero's gear and words by a sum
  (`godot/scripts/check_dmg.gd`, `_dps()`, the line `dose = hit * ... / (1.0 + (gen + h._el_pct(el)) / 100.0)`). For a meld of
  two kinds (Fumes, Blight, Contagion, Frostbite) it takes the whole hit, with its poison half already made bigger by his
  Poison Damage, takes out only the FIRST kind's bonus, and puts Poison Damage on it again. With all-poison gear (+405%) the
  poison half's dose came out about five times too big. The game itself (`hero.gd hit_monster`, the lines after “the dose of a
  two-kind hit”) takes each half's own bonus out, so its Poison Damage counts once. So the sum sent every hero to poison
  melds and poison gear, and then the fight measured those builds honestly, which is why most heroes' totals fell. For one: the
  sum said 1,088,950 a second for the fire Mage's Fumes alone in front; the fight gave 327,671.
- **With that sum put right (a local test, not committed), Poison is no longer every hero's best.** It is the best only where
  the check makes the hero take it: the Ranger (his front must be Poison) and the Warrior (his front must be Power, and Blight
  is Power and Poison). Given Poison, the Brawler and the fire Mage do worse with it than with their fire.
- **The Ranger's poison now stands level with his fire, not above it.** Needle (Precise and Poison) into the elite: 3,543,748
  a second. Branding (Precise and Flame), the same three words around it: 3,366,120 with the switches on, and 3,471,249 with
  them all off, which is the game today. Poison went from far below his fire (Needle with the switches off: 1,110,079) to
  even with it: his “like every other  damage word”.

## The runs

All with the five switches on, on floor 20, the check's elite that cannot die, all four words in his quick attack, damage a
second. “Check as built” is Build's run; “check mended” is the same check with the one sum put right. Before is all five off.

| Hero | Before (all off) | Check as built | Check mended |
|---|---|---|---|
| Ranger (front must be Poison) | Blight, 1,217,997 | Fumes, 1,790,900 | Needle, 3,544,396 |
| Warrior (front must be Power) | Onslaught, 1,364,480 | Blight, 1,038,257 | Blight, 1,038,158 |
| Tinkerer (Lightning and Volatile) | Forking, 2,177,582 | Contagion, 1,150,536 | Contagion, 1,812,856 |
| Mage, fire | Rekindle, 1,003,948 | Fumes, 707,922 | Rekindle, 992,185 |
| Warlock | Firewalk, 1,076,120 | Fumes, 1,087,975 | Firewalk, 1,100,975 |
| Brawler | Rekindle, 2,148,721 | Fumes, 1,638,536 | Rekindle, 2,187,867 |
| Mage, frost | Scald, 907,783 | Frostbite, 671,095 | Flashfreeze, 558,522 |

Each hero made to take another kind (check mended, switches on), into the elite:

| Hero, front made to be | Word found | Damage a second | His own best (above) |
|---|---|---|---|
| Brawler, Poison | Fumes | 2,114,390 | 2,187,867 (fire) |
| Mage, fire, Poison | Fumes | 844,021 | 992,185 (fire) |
| Warrior, any word | Firewalk | 1,928,138 | 1,038,158 (held to Power) |
| Ranger, Fire (words held: Branding, Swift; Haymaker) | Branding | 3,366,120 | 3,543,748 (Needle, words held the same) |

What each poison number would do, for the record (the Ranger's Needle, words held, check mended; 3,543,748 as it is):

| Change, tried locally | Into the elite | Less by |
|---|---|---|
| Venom's eight doses deep made four (`assets/words/words.json` `poison.stacks`) | 2,865,684 | 19% |
| A dose half as big, 10% + 0.2% a point (`words.gd resolve`, the `20.0` and `0.4` of the dose) | 2,790,789 | 21% |
| Poison's bonus to the hit not growing with Dexterity (`words.gd`, the `0.6` in `poison_more`) | 2,235,067 | 37% |

None is proposed. The first undoes his word that the Ranger's tree is where poison goes eight deep; the second would put
Needle below Branding and Poison back under the other words; the third would make Poison hit unlike “the other three”.

## Most heroes' totals fell: is that a problem?

Judged against the damage balance of 22 Nov 2026 (`docs/reports/damage_check_2026-11-22.md`), no:

- What 22 Nov set out to do was even the heroes out, not hold them at a height (“a warrior should not be 7x stronger”).
  Their tops have grown well past that day's since (the melds of 24 and 25 Nov), so a fall from today is not a fall below it.
- With the sum put right, the fire Mage, the Warlock and the Brawler are where they were (within 3%). The falls Build saw
  for them came from the check sending them to poison builds that do less.
- Three real falls are left, none of them poison's: the Warrior held to Power (Power now raises physical damage only, his
  “Physical only, change it”; given any word he finds Firewalk at 1,928,138, above his old 1,364,480); the Tinkerer, 17% less
  (Lightning's arcs at once are gone, his Shock); the frost Mage, 38% less (Scald is no longer her best, and her best now
  has no poison in it: the fall is the other new rules', not poison's). The frost Mage is now the lowest, which fits his 22 Nov word, “Frost is a bit more
  defensive so it having lower dps makes sense”.
- The spread of the tops, the lowest to the highest: before 907,783 to 2,177,582 (2.4 times); now 558,522 to 3,544,396 (6.3
  times). The high end is the Ranger, and it is not poison's: with Branding he does 3,471,249 today with every switch off. The
  Ranger's Precise melds being far above every other hero is a balance question of its own (a card for it, if he wants one).

## What Build must do

1. Mend the check's sum (`godot/scripts/check_dmg.gd _dps()`): for a meld of two kinds, take each half's own bonus out before
   Poison Damage goes on, as `hero.gd hit_monster` does. The local test did it with a helper that weighs the two halves as
   `_two_kinds` does: `(a + b) / (a × first kind's bonus + b × second kind's bonus)` in place of `1 / first kind's bonus`.
   Then run `--only=dmg` once with all five on and record it beside Build's own run.
2. A small one of the same kind, in the game: Contagion's Shock bolts poison what they strike (`melds.gd arc`,
   `o.dose(arc_dmg * ..., -1.0, "lightning")`). The bolt is sized by a hit whose poison half already has his Poison Damage, and
   the dose takes out only the lightning bonus. It is a pack effect only, and small; it should count Poison Damage once, as
   the hit's own dose does.
3. No poison number behind the switches changes: `POISON_HIT` 25, the dose 20% + 0.4% a point over 4 s, four doses deep
   (eight with Venom), as the design has them.

Nothing for Art or Sound. Nothing for him to decide.

## How this was checked

- The code read: `words.gd resolve` (Poison, Flame, the hit's bonus), `hero.gd hit_monster` (the dose of a two-kind hit),
  `monster.gd dose`, `check_dmg.gd` (`_dps`, `_two_kinds`, the gear and word choosing), `melds.gd`, `melds52_rules.gd`
  (Needle).
- Run, each once, Godot 4.7.2, `--only=dmg`, the same gear file as Build's (`tools/godot_dmg_gear.ts`), on the art branch at
  47652061 with local changes only for the test (the sum mended; switches to set the dose's figures, Venom's depth and a
  build's front, for a run; none committed): all seven heroes with all five on (13 min 43 s); six builds made to take another
  kind (13 min 5 s); the Ranger with his words held, five ways with all five on and two with all five off.
