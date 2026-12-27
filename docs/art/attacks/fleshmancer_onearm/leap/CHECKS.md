# The Fleshmancer's one arm: THE LEAP, his blow in act two once one hand is off: CHECKS

The card (`CARD.txt`): BOSS, PASS (20 of 20), the body alone PASS (14 of 14), at the line 0, exceptions 0. Behind `--onearm=1` (flesh_onearm.gd ONE_ARM), off.

2.1 The move: passed as stills on 25 December (docs/audit/2026-12-25/flesh-one-arm-3/, the crutch and the leap off it); how it comes and how it ends: the brief.
2.2 The real action: a man on a crutch who vaults off it and brings it down over his head. READY he crouches on the great hand he stands on. WIND-UP he hauls it in beside him and gets right down on it
    (0.32 s), and it throws him up, the hand last to leave the floor (0.73 s). TOP he hangs at the height of it, bent back like a bow, the arm behind and over him (0.87 s). STRIKE it takes him over
    and down. CONTACT 5 tiles from where he crouched (1.00 s). FOLLOW-THROUGH he comes flat down behind it (1.06 s) and lies there until 1.95 s: that is the hero's moment (in the
    game those pictures go by twice as fast, half a second of lying: flesh_onearm_rules.gd UP_FROM_IT; the blow itself is untouched). RECOVERY he pulls it in, and
    is on it again; the move ends at 2.7 s. The target: a hero 31 high, where the hand comes down.
2.3 Class BOSS; its measure the Foreman's roughing-out smash, third sweep.   2.4 No exceptions.   2.5 It replaces the slap of his one hand (flesh_fight_rules.gd "slap" while `one`): its harm (0.62 of
    his blow) is kept; that one was never carded, so there is no `replaces`.

- THE FIRST DRAWING OF IT FAILED THE CARD (11 of 14): the arm went from the floor to the floor in one long throw of seven frames, no TOP in it. Drawn again: he hangs, then it comes over in four.
- Aimed as it begins: the whole of it is moved so that the hand comes down where the hero will be, 3.3 to 7.2 tiles before him, up to one to a side (flesh_onearm_rules.gd `_aims`); so on the card the target is
  where the hand comes down. Where his landing is blocked it falls short, and the stones that stir show the shorter one.
- His own other hand, walking about by itself, lies under it often enough: it is crushed, and he lies there 0.9 s longer. Where a fire bowl or a wall stands, it comes down beside it or short of it.
- The points: `tools/flesh_onearm_force.ts`, from the sculpt. The game's answer: `game.json`, from the running game's own log.
- The sign: 96 of 100 of what it strikes lie under loose flags (`--only=onearm --what=allsigns`), there for 0.88 s. The still at half of it: docs/audit/2026-12-26/flesh-one-arm-5/signs.jpg.
- `strip_bare.png`: every thirtieth of a second of the leap itself, bare, the card's view. `bare.gif`: from all eight sides. `full.gif`: shot in the game, on a hero who stands there. `beside_measure.gif`: beside
  its measure (docs/art/measure/rough_1x.gif on rules/force-measure). All four: `tools/flesh_onearm_attack.py`.
- Not done here: the look of a checker who did not draw it.
