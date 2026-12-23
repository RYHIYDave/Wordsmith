# How deadly, with TRUE_HAND off and on

Both on commit 85ffad96a, by `--only=bossprofile` (check_boss_profile.gd), six heroes, one fight each: "dodges" is the good player at 0.6 s, "never dodges" the
careless one. The bosses by their live profiles. A fight goes on after a fall, so one hero may fall more than once.

| Floor | Boss | Hand | Heroes who fell, off / on (of 6) | Falls, off / on | By what, off | By what, on |
|---|---|---|---|---|---|---|
| 2 | The Headsman | dodges | 2 / 0 | 2 / 0 | vault 2 | - |
| | | never dodges | 1 / 2 | 1 / 2 | lunge | lunge, wheel |
| 3 | The Chained One | dodges | 2 / 1 | 2 / 1 | whirl, hook | whirl |
| | | never dodges | 6 / 6 | 17 / 19 | whirl 9, lash 4 | lash 10, whirl 5 |
| 5 | The Fleshmancer | dodges | 0 / 0 | 0 / 0 | - | - |
| | | never dodges | 2 / 0 | 3 / 0 | rings 2, fire | - |
| 8 | The Cantor | dodges | 0 / 1 | 0 / 1 | - | rockfall |
| | | never dodges | 4 / 5 | 11 / 13 | strike 5, shout 4 | shout 5, rockfall 4, strike 3 |
| 14 | The Physician | dodges | 0 / 0 | 0 / 0 | - | - |
| | | never dodges | 0 / 0 | 0 / 0 | - | - |
| 15 | The Censor | dodges | 6 / 6 | 14 / 11 | strike 10, ink 3 | strike 5, ink 5 |
| | | never dodges | 6 / 6 | 14 / 15 | ink 7, strike 5 | strike 10, ink 3 |
| 18 | The Queen | dodges | 0 / 1 | 0 / 3 | - | shatter 2, comb |
| | | never dodges | 3 / 2 | 3 / 3 | out, shatter, comb | shatter, comb, out |
| 19 | The King | dodges | 0 / 0 | 0 / 0 | - | - |
| | | never dodges | 1 / 1 | 1 / 1 | decree | charge |
| | **All** | | **33 / 31 of 96** | **68 / 69** | | |

**No boss gets clearly harder.** The Cantor alone reached two more in twelve (4 / 6), so he was fought twice more with other dice. All three rounds, 36 fights
a side: 14 / 17 heroes fell, 53 / 38 falls. Never dodges: 14 / 15 heroes of 18; dodges: 0 / 2 of 18 (the Brawler, by the rockfall and by the shout).
The Chained One's lash brings down the one who never dodges more often (4 / 10 falls), his whirl less (9 / 5).

## How far to believe it

- One fight a hero is a small sample; the same fight run twice does not always end the same.
- The one who dodges reads the RULES, not the pictures: today he steps away from where the blow counts, which a person, watching the axe, cannot do. So this
  says that the fights themselves are no harder. It cannot say how much today's wrong side costs a person; with the switch on that cost is gone.
- NOT to be laid beside how_deadly.md (feat/one-life): its heroes carried Flame and Power on their moves; the profile fight's own, used here, do not. So the Censor
  brings down all twelve here, off and on alike, where that page has two of twelve. Only off against on is like against like.
- The Queen: the test player's own script fails to read one of her dangers (check_boss_profile.gd `_born`, no `len`), off and on alike; the game is not touched by it.
