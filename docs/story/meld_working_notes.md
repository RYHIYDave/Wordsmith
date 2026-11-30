# Meld rewriting: working notes (the Story chat's, not for the game)

Numbers found in the rules for the melds' OWN effects, to write their texts from. A "stun" a meld
gives through H.stun or stun_for without `big` is a STAGGER now (monster.gd STUNS_RARE).

## How to list every meld
words.json `words` (kind meld: the first 23) and melds52.json `words` (the rest), `of` their two
words; the shown text is melds52.json `redo[id]` where there is one. Numbers: words.json
`melds.tune` and `melds.eightTune`, melds52.json `tune`; the redone twists in meldsredo_rules.gd,
meldsredo2.gd, meldsredo3.gd; the High City's in mh_*.gd and meldshigh_rules.gd.

## Power's melds (from tune and the redo files)
- Eruption: front, each hit leaves molten ground 3 s, 30% of attack damage a second; behind, heat 5, then the next hit erupts 150% within 2 tiles.
- Avalanche: front, shoves 1.2 tiles, one stopped short is chilled-then-frozen (never a boss); behind, +30% on the chilled.
- Thunder: front, one bolt 50% harder instead of arcs, a 0.5 s stagger; behind, every 4 hits a clap round him 80%, 2.4 tiles.
- Blight: front, no softer hit, poison up to 2x as life runs out; a poisoned one dying leaves a cloud 1 tile, 4 s. Behind, the poisoned take 20% more; a hit on a poisoned one poisons up to 3 within 1.3 tiles (half its poison, 3 s).
- Demolition: front, explosions 50% wider and harder, elites and bosses explode once at half life; behind, one rune, 2x wide, 2x hard, 2.4 s.
- Bloodlust: front, at full life the healing is damage instead (tune over 1.0), and a spray hits up to 3 within 1.4 tiles for 25%; behind, a life orb picked up gives 1 Might and throws back those within 2 tiles (0.8).
- Duelist: front, one with no other enemy within 2.5 tiles takes a certain critical (tune alone 3.0: check) and is bound 1 s (once in 3 s); behind, the marked takes 25% more, mark 6 s, a ring 2 tiles throws others out.
- Berserk: front, each Frenzy stack also +6% damage; at full Frenzy each blow throws back up to 6 within 1.6 tiles; behind, a kill adds 1 Might and a roar throws back those within 2.5 tiles.
- Bulwark: front, while his Barrier holds each use throws back those before him within 2.4 tiles (tune more 0.2: check what); behind, in the ward Might builds 2x; its edge knocks enemies back out; the ward 5 s.
- Momentum: front, each hit +4% up to 10, held 3 s; at 10 each blow rolls on 3.5 tiles for 30%; behind, Might lasts 50% longer and 2 stacks higher; at full a drum staggers those within 2.2 tiles (0.35 s, once in 2 s).
- Haymaker: front, 40% less wind-up; what it hits is thrown 1.8 tiles and up to 4 where it lands take 40% and a 0.3 s stagger (never a boss); behind, Might builds 2x and fades in half the time; at full a crack staggers those within 1.8 tiles 0.4 s.
- Cataclysm: front, 60% bigger area, +8% for each enemy caught up to 80%; catching 4 or more throws them back; behind, the splash 1.6x, and staggers up to 4 within 1.2 tiles 0.2 s.
- Doom: front, each hit on a Hexed one deepens the Hex by 50%, up to 3; the third drops a hammer, 100% on it and 50% on up to 5 within 1.4 tiles; behind, hits on those in the Hex Circle build Might 2x; one dying inside Hexes (15%, 4 s) and staggers (0.3 s) up to 6 within 1.4 tiles; the circle 5 s.
- Onslaught, Maw, Splinter, Stasis, Shackle, Charnel: see melds52.json tune. Impaler, Gore, Guillotine, Upheaval: no tune; mh_pierce.gd, mh_bleed.gd, mh_cull.gd, mh_surge.gd.

## From Design, 29 Nov (the dispatcher's notes; branch design/change-the-shape-words-rules, docs/gameplay/seven_small_rule_changes.md, its section "What the Story chat must know": READ IT)
- The Mirror: 25% (Design's), 6 s, one at a time, every attack. Stagger is one for the whole game: 0.5 s (an elite 0.25, a boss never), not again for 1.5 s.
- CHILL MEANS MOVEMENT ONLY now: the texts of Chill and Frozen Ground should say what is slowed is movement (his "Slowed by 30%" to be mended with his yes: "30% reduced movement speed").
- "Reduced action speed" on an enemy: its attacks and waits that much slower. Stilling on a monster slows only his cooldowns: not "reduced action speed".
- The Time Bubble: shots fly at full speed (his pick, 22:31): the Stilling melds that say "crawl" or "their shots crawl" lose it (Slow Burn, Clot, Standstill, Frostlock, Stagnation, Horizon, Stasis, Torpor, Timeslip, Limbo, Sundial, Respite).
- Thorns no longer cut: the Bleeding melds that say "cut" (Mangle, Butcher, Galvanic, Rimeblood, Gangrene, Briar, Hemorrhage, Papercut, Clot and ten more: the doc's part 3).
- Guarding: nothing can hurt an ally today; "You and Allies" stands. Six Guarding melds have a "you" line of their own (Parry, Redoubt, Carapace, Windward, Riposte, Thornshield): his alone unless he says allies too.
- Door words: on the rune the range, "100% to 200% more ..."; strongholds 6 at most.
- The game's shown texts to replace: Plundering in front's "and sometimes an extra item"; Heavy in front's "stuns for 0.8 s".
