# The boss fought again: the plan

His idea, 15 Dec 2026: “If you die to a boss, I'd like you to spawn right outside the boss's room with the boss reset at full life,
so you don't have to go through the entire level to fight the boss again.”

His pick on the cost, 15 Dec 2026, by pop-up: “A quarter of his gold (Recommended)”, the same price as any death today. He keeps
everything he found on the level and wakes at the boss's door.

Written from `main` at 6fc1ba2e. It is built for three bosses on the branch `fix/boss-retry`, behind a switch that is OFF
(`BOSS_RETRY`, `--bossretry=1`).

## The rule, in plain words

- **Who:** a NORMAL hero, on the story's floors. A HARDCORE hero is lost as today, and so is any hero on an endless level.
- **When:** he falls after the boss's fight has begun. A fight begins when the boss's gate falls behind him (floors 1 to 5); on the
  floors with no gate, when the boss meets him on his own ground (the game's own moment for the boss's line, his name across the
  screen and his fight music). A fall before that moment is an ordinary fall.
- **Where he wakes:** just outside the boss's hall: on the line through the gate's middle, 2.5 tiles out from it, on clear floor.
  Where there is no gate: where he stood as the boss met him, 2 tiles further back from the boss.
- **What he finds:** his life and his flasks full, nothing still on him (burning, poison and so on). The boss made again as the
  floor laid him: at his own place, at full life, asleep, his fight's own state new. Whatever the boss called up is gone. The gate
  is up. The rest of the floor is as he left it: what he killed stays dead, what he found he keeps, and the floor's other monsters
  go quiet as they do today when a fall is undone.
- **What it costs:** a quarter of the gold he carried into the floor, the same as any fall today. The number is kept in
  `godot/assets/boss_retry.json` as `goldShare`: 0.25, with his words beside it. It is the same quarter as a fall's
  (`main.gd` GOLD_SHARE). 0 works and costs nothing.
- **The save:** at the fall, the save is written as he will wake: as he stands, less the quarter. If the game is closed on the
  death screen or right after, he comes back in his town with what he found and no more taken. That is no worse than today,
  where a fall loses what he found too.
- **The screen:** “YOU FELL”, “You wake outside the boss's hall.”, what it cost, and a button “Fight again”. (These words are
  stand-ins for the Story lane.)

## Every boss: where he wakes, and what must be put back

Only the three rows marked **built** were checked in the game. The other rows come from how each boss's fight begins on today's
floors (their layouts: a gate on floors 1 to 5, the open ground on 6 to 16, an arena on 17 to 20) and from his fight's script; what
each leaves behind needs its own look in phase 2.

“Easy” means the boss can be made again from the floor's record and the gate or ground reset by what is already built. “Hard”
means his fight leaves something on the floor or in the run that must be put back by hand, and each needs its own look.

| Floor | Boss | How his fight begins | Where he wakes | What must be put back | Easy or hard |
|---|---|---|---|---|---|
| 1 | The Warden | his gate falls | outside the gate | life, place; the four dead he calls up; the gate | **built**, easy |
| 2 | The Headsman | his yard's gate falls (its own falling picture) | outside the yard's gate | life, place; the gate's own fallen picture | **built**, easy |
| 3 | The Chained One | his gate falls; the fire in his gateway (furnace) | outside the gate | life, place; his chains and ball (his `form`, kept as he breaks free); the gateway's fire | hard: his form and the furnace |
| 4 | The Ossuary Amalgamation | his gate falls | outside the gate | life, place; his bone mites and beasts; the bone rain on the floor | **built**, easy |
| 4 | (the diggers' breach, the lesser fleshmancer) | not a boss | — | — | — |
| 5 | The Fleshmancer | his gate falls; the temple door | outside the gate | life, place; the dead he raises; the temple door's state | middling: the temple door |
| 6 | The Unfinished | out on his ground; he tears himself out of the wall (his own opening) | where the boss met him | life, place; his opening scene must play again; the foreman's quarry | hard: his opening |
| 7 | The Carrion Queen | out on her ground | where she met him | life, place; her flock | middling |
| 8 | The Cantor | out on his ground | where he met him | life, place; his marks and bells on the floor | middling |
| 9 | The Hollow Stag | out on his ground | where he met him | life, place; his marks | middling |
| 9 | Side bosses: the Troll Chieftain (his camp), the Mist Wolf (its glade) | each its own ground (f9_boss.gd) | outside its ground | life, place; each is an elite of the floor, not the floor's boss: the switch does not reach them yet | to decide: are they “a boss” for this rule? |
| 10 | The Drowned Eye (the Swamp Colossus) | his stone's own rule (act1/stone.gd) | on the shore by his stone | life, phase; his tentacles; the obelisks' ward; his drawn death | hard: his whole fight is a script of its own |
| 11 | The Crier | out on his ground | where he met him | life, place | middling |
| 12 | The Rat King | out on his ground | where he met him | life, place; his rats | middling |
| 13 | The Scraper and the Quill (a pair) | out on their ground | where they met him | both remade, even if one had fallen | middling: the pair |
| 14 | The Physician | out on his ground | where he met him | life, place; his ward beds and who lies in them | hard: the beds |
| 15 | The Censor | out on his ground | where he met him | life, place; his marks | middling |
| 16 | The Princess | out on her ground | where she met him | life, place | middling |
| 17 | The Prince | his arena (no gate in the layout; the floor's `arena`) | to find | life, place; his arena | to find out |
| 18 | The Gilded Queen | her arena | to find | life, place; her arena | to find out |
| 19 | The Gilded King | his arena; the knight-captain | to find | life, place; the captain's part | to find out |
| 20 | The Moth | her arena | to find | life, place; her too-big pictures | to find out |
| Endless | The Warped Wordsmith | — | — | an endless level: the hero is lost as today | not reached |
| Strongholds | Their leaders | locked rooms (trap gates) | — | they are elites of rooms that lock, not bosses: left as today | not reached |

What cannot be put back by this rule: **the boss's own drawn opening** where a boss has one (the Unfinished's, the Eye's) without
playing it again; **a pair where one fell** (floor 13), which would come back whole; and **time-limited things in the run**
(a shrine's blessing used, a flask drunk) stay spent, but his flasks are filled.

## Phase 2 (15 Dec 2026, his pick: “Switch on, build the rest (Recommended)”)

Every boss tried through the same check (`--only=bossretry`, a case each: into his fight, the boss hurt and something called up,
the fall, the button, then the rows below), each put among `RETRY_KINDS` only when every row of his was right. The commit's report
has which are in and which are not, and why.

- **No pack beside him as he wakes (note 1).** Both: every monster of the floor drawn off its own post is sent back to it (each
  one's post kept as the floor lays it), and the spot is moved out, a tile at a time over the floor a body can stand on, to the
  nearest one out of the hall (or, with no hall, 10 tiles from every boss's own place) with nothing living of the floor's within
  10 tiles (more than a sleeping monster's 9-tile reach). Why both: sending back alone leaves a pack that was laid by the gate
  where it was laid; moving the spot alone leaves the pack that chased him to the gate there. On a floor too crowded for 10 tiles
  anywhere within 40 steps, the spot is the one farthest from the floor's monsters that was looked at.
- **The waking line (note 3).** Said as he wakes, in two short lines ("You wake outside the boss's hall." / "Lost: 250 of your own
  gold."), each marked so that, while a lesson's panel is up, the lines of what has just happened start below the panel instead
  of behind it (hud.gd). Held until the panel went was tried first and dropped: a new hero's HOW TO PLAY panel stays up until he
  has done every move on it, so the line waited its whole hold and then went behind it anyway.
- **The card's words** are as he saw them.
- **A saved game** (`--only=bossretry_live`, the game saving): closed on the YOU FELL card and opened again, he is where every run
  is brought back (his town, or floor 1's start while its stairs are fallen) with what he found and his gold less the quarter;
  closed after waking and opened again, the same with the gold as he woke. A run is never brought back on a floor, so the boss is
  as the floor is laid on his next visit.
- **Floor 13's pair:** both made again whole, at their own places, asleep, whichever had fallen.
- **The High City's arenas (17 to 20):** with no gate and no ground of their own, the fight counts as begun once the boss is awake
  and within 12 tiles of him (doors.gd ARENA_NEAR).

### Where every boss stands after phase 2

| Floor | Boss | In `RETRY_KINDS` | Why not, if not |
|---|---|---|---|
| 1 to 5 | Warden, Headsman, Ossuary Amalgamation, Chained One, Fleshmancer | yes | |
| 6 | The Unfinished | yes | |
| 7 | The Carrion Queen | yes | (first she met him at once as he woke: the spot was 10 tiles from her place but inside her ground; now kept out of every boss's ground) |
| 8 | The Cantor | yes | his floor is crowded round his ground: no spot near him where nothing of the floor's wakes to him, so he wakes back along the way he came (the nearest such spot he stood on, however far; in the check, 293 tiles back) |
| 9 | The Hollow Stag | yes | |
| 9 | The Troll Chieftain, the Mist Wolf (side bosses) | **no** | elites of the floor, each fought in his lair: a fall there is an ordinary fall; not built |
| 10 | The Drowned Eye | yes | his fight begun as his ground is come into (act1/stone.gd _meet) or as he is carried over; he wakes on the causeway's deck 1.5 tiles out from its gateway (F10_GATE on), or beside the landing (off), not on the stone. Made again, his fight is new (colossus_fight.gd made afresh with him: its phases, his arms, his death's mark); his arms taken off; the cult's obelisks unlit, the ward-stone's pieces set in them back in hand; the going-over armed again. His ground counts as come into (no second roar as he wakes in it), as it was when he first stood there (`strip/bossretry_eye_woken.png`, `strip/bossretry_eye_again.png`) |
| 11, 12 | The Crier, the Rat King | yes | |
| 13 | The Scraper and the Quill | yes | both made again whole, whichever had fallen (`strip/bossretry_pair_again.png`) |
| 14, 15, 16 | The Physician, the Censor, the Princess | yes | |
| 17, 18 | The Prince, the Gilded Queen | yes | |
| 19 | The Gilded King | yes | as the Cantor: back along the way he came (in the check, 92 tiles back) |
| 20 | The Moth | yes | the tower's top: her fight begins as the trapdoor slams; he wakes below, before the stair; the trapdoor open again (`strip/bossretry_moth_woken.png`) |

| Endless | The Warped Wordsmith (the bottom of the shaft) | **no, by his rule** | the bottom of the shaft is an endless level (main.gd go_final); a death there is the hero's end, Normal or Hardcore, his pick of 20 Oct 2026 (“The hero too”). With BOSS_RETRY on that is unchanged: checked, YOU DIED, “New run” |

**The way he came.** While he walks a floor out of a boss's fight, the spots he stands on with nothing near enough to wake to him
are kept (one a second, 3 tiles apart, the last 80). Where no spot near the boss is clear, he wakes at the newest of them that is
still clear; with none, the spot nearest the boss that was looked at.

## Phase 1, built here

The Warden (a gate, and the dead he calls up), the Headsman (his yard's own gate, with its own falling picture) and the Ossuary
Amalgamation (adds, the bone mites and beasts, and his phases). Every other boss is left as today: a fall in his fight wakes the
hero in town (`RETRY_KINDS` in `main.gd`, one line to widen).

Phase 2 (every other boss) only after he has seen the film.

## The Warden's case, at the phone's size (1266x585, touch), from the check

`strip/`, in order, every frame looked at:

1. `bossretry_warden_1_fight.png`: in his hall, the Warden under half his life, his four dead called up round the hero.
2. `bossretry_warden_2_fallen.png`: fallen: YOU FELL, “You wake outside the boss's hall.”, “Lost: 250 of your own gold.”, the
   button “Fight again”.
3. `bossretry_warden_3_woken.png`: up, outside the gate of his hall, nothing of the floor's near him, gold 850 (1,100 less 250),
   the two lines of what it cost below the HOW TO PLAY panel (phase 2; in phase 1 the line ran behind it).
4. `bossretry_warden_4_again.png`: he walks back in: the gate falls, THE WARDEN across the screen.
5. `bossretry_warden_5_fight_again.png`: the Warden at full life, his bar full, none of his dead left from before.

Phase 2's new pictures: `bossretry_pair_again.png` (floor 13: walking back in, the Scraper and the Quill both whole, both their
names across the screen) and `bossretry_moth_woken.png` (floor 20: woken below the Quiet Tower, before its stair, the line below
the panel).
