# The rising words (fx.gd RISING_WORDS, off)

## What was wrong

A word told to rise (a `{"t": "text"}` telling) is drawn by nothing on main (212f31cd): fx.gd `_handle`'s `match` has no `"text"`
arm and no default; only fx_melds3.gd looks at one (HEAT, for its flare, not its word). Seen on screen too, with the switch off:
`off_no_mana.jpg` (a Mage out of mana pressing her moves: "No mana" is told, nothing rises) and `off_hexed.jpg` (the hero Hexed by
a blow: only the blow's number rises).

## What the switch does

`fx.gd RISING_WORDS` (false; `--risingwords=1` for a run): a `"text"` telling rises through `float_text`, as the numbers do: at
its place, in its colour, over the hero above his head. Several at once stack upward, as the numbers do.

## Every telling (44), its colour, and his rule

His rule: what glows on a friend is cyan; pink and gold are the enemy's. **MARK** = the colour breaks it (a good thing of the
hero's in gold, pink or another tone; a harm to the hero in cyan). Our pick beside each mark; no colour is changed yet.

| words | over | colour | when | rule |
|---|---|---|---|---|
| Blocked | hero | #9ff6ff (was #9fe8c0) | a blow blocked (Guarding) | ok: CHANGED in the second pass, to cyan |
| heals | monster | #ff8a80 | a monster healed by his blow | ok |
| Unbreakable | hero | #7af8f0 | Unbreakable holds him at 1 life | ok |
| Hexed | hero | #ff8a80 | a monster's Hexing blow | ok |
| Slowed | hero | #ff8a80 | a monster's Stilling blow | ok |
| Rooted | hero | #ff8a80 | a monster's Binding blow | ok |
| Bleeding | hero | #ff8a80 | a monster's Bleeding blow | ok |
| -N | hero | #ff8a80 | gold stolen by a monster's blow | ok |
| No mana | hero | #58a8f0 | a move pressed without the mana (ABILITIES: MANA) | ok (mana's blue) |
| UP AGAIN | hero | #9ff6ff (was #ffe070) | down in the practice room | ok: CHANGED in the second pass, to cyan |
| FINISHER | hero (the Brawler) | #9ff6ff | his Finisher repeat | ok |
| FINISHER | monster | #9ff6ff | Finisher's repeat on another hero | ok |
| Unstoppable | hero | #9ff6ff | Charging behind | ok |
| Blinded | hero | #ff8a80 | a monster's Smoking blow | ok |
| No jump | hero | #8c8090 | a swipe without a jump | ok |
| FREE JUMP | hero | #9ff6ff (was #ffb040) | the Last Round's free swipe | ok: CHANGED in the second pass, to cyan; and told at his own place (it was 0.6 tiles off), so it starts above his head |
| No room | hero | #8c8090 | a summon or wall with no room (Warlock, Mage, Tinkerer, Warrior) | ok |
| DEVOURED | monster | #ff6a3c | the Warlock devours a monster | ok (over the enemy) |
| -N gold | hero | #ffd27a | Coin Toss, Contraption paid for | kept (the coin's own colour) |
| Frozen | hero | #ff8a80 | floor 20's mark | ok |
| Struck off | the king | #ffd27a | the king's words struck off | ok |
| SONGBIRD n / 3 | hero | the quest's green (#5cff8a) | a part of the songbird taken | ok (the quest pieces' colour) |
| Stands down | the captain | #e8dcc0 | the captain stands down | ok |
| HEAT | hero | #ff9a5a | full heat (Eruption) | kept (the meld's own colour) |
| THE X'S CARD | hero | #e8dcc0 | a royal card won | ok |
| +N | hero | #ffe070 | Greed's gold | kept (the coin's own colour) |
| Greed! | monster | #f0d8ff | Greed on a kill | ok |
| <Word> dark | hero | #b0a0c0 | a unique's word gone dark | ok |
| <WORD> | hero | #7af8f0 | a unique's word lit | ok |
| Invulnerable | monster | #ffd27a | a blow that did nothing | ok |
| Shielded | monster | #ff5fa8 / #ffd27a | a blow on a shield, on a ward | ok |
| Critical, Sundered, Cracked, Healing cut | hero | #ff8a80 | a monster's words on him | ok |
| Chilled, Frozen | hero | #ff8a80 (was #a5d8ff) | chilled, frozen by a monster | ok: CHANGED in the second pass, as the other harms to him |
| Heat! | monster | #ff8a80 | a monster's heat | ok |
| Searing, Seared shut, Fervor N | monster | #ffb070 | a monster's own words | ok |
| PLUNDERING!, GREED! | monster | #ffd24a, #f060c8 | a monster carrying a prize | ok |

## Pictures (switch on, `--phone=1266x585 --touch=1`, floor 2)

`on_no_mana`, `on_blocked`, `on_up_again`, `on_hexed`, `on_rooted`, `on_three_at_once` (Hexed, Slowed, Rooted with the blow's
number, stacked upward), `on_finisher` (over the Brawler as his last hit goes again), `on_free_jump`, `on_songbird`; and the two
`off_` pictures. Looked at: each readable, each in the play space well clear of the HUD; several at once stack upward without
covering one another. FREE JUMP rises from where he jumped, so in the first frames it overlaps his head as he leaves the ground.
In most frames the monster beside him is down on the floor, not fighting: the words were made by the game's own paths (a blow, a
press, a fall), but not in a full fight.

## The second pass (15 Dec 2026, late)

- Four colours changed, as picked: Blocked, UP AGAIN and FREE JUMP to cyan #9ff6ff; Chilled and Frozen (foe_words.gd) to #ff8a80.
  HEAT, the coins' "-N gold" and "+N", and every other word kept as they were.
- FREE JUMP's start: it was told 0.6 tiles behind him, so float_text did not see it as over the hero and gave it none of the lift
  above his head that the hero's words get. Now told at his own place: it starts above his head as the others do. Only that one
  telling changed; float_text itself is as it was.
- Pictures made again: `on_blocked`, `on_up_again`, `on_free_jump` (now clear of his head), and new: `on_chilled` (a monster's
  chilling blow, CHILLED in the harms' pink over the blow's number and CRITICAL), `on_big_monster` (INVULNERABLE over the floor's
  Headsman: it rises from the middle of his body, at his waist, not over his head: the monsters' words start at the same small
  height whatever the body's size; not changed).

## The third pass: a word over a monster starts above its head

- A word told over a monster (fx.gd `_over_monster`): the nearest living monster within 0.9 tiles of the telling's place, unless the
  hero is nearer to it (some are told a little off the monster's feet: Finisher's 0.8 tiles behind, DEVOURED's 0.5). It rises from
  that monster's place, starting above its head, its life bar (5 px over its head) and its name (8 more, and its pair's lift), and,
  for an elite or a boss, above the word stones it carries (`_monster_top`), 4 px clear. With no monster there, the word rises where
  it was told, as before. The numbers are untouched; only the "text" tellings, only with the switch on.
- Pictures: `on_big_monster` (INVULNERABLE over the Headsman, clear above his stone; no other monster's plate in its path) and
  `on_small_monster` (HEALS over a cultist, above its head; the skeleton's bar beside it, not touched).

## The fourth pass: FINISHER

- The Brawler's own FINISHER is told at his own place (it was 0.6 tiles behind him, where a monster standing behind him would have
  taken it): it rises above his head. `on_finisher` made again.
- Finisher on another hero's move (class_words.gd fin_again): its word is told once a use (the first monster that use's repeat
  lands on), at that monster's own place; a Whirlwind turn that repeats on four raises one FINISHER, not four. `on_finisher_other`
  (new): the Warrior's Whirlwind among four, one FINISHER.
