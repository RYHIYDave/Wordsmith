# What each of the town's monsters must do to fit its streets

For whoever draws and codes them. Who stands in for each now, with its life, blow and pace: `KINDS` in `tools/godot_oasis_town.ts`; where
each stands: `packs` in `src/art/oasis_town.ts`. The streets are 8 to 9 tiles wide, the lanes 5 to 7; in the bazaar a stall stands every five
tiles or so. All of them are seen by lamplight on blue stone: a light shape on a dark ground.

- **Camel raider** (now the deer). Waits far down a street and charges its whole length, 12 to 17 tiles, in a straight line, with a warning
  one can see from that far. A stall in its way bursts: call `props.strike(place, reach)`, as a blow of the hero's does; it goes on through.
  A house stops it, and it must stand dazed there a moment. Turns wide. Eight to eleven at once: they must not melt into one dark mass, so
  each needs a light saddle cloth or the like, and a gap to the next.
- **Fire imp** (now the rubbling). Small, in packs of 8 to 15. In the burning market it leaps from one fire to the next, up to 7 tiles, and
  comes out hotter; fire never hurts it. The fires are in `oasis_town.gd` `_fires` (`at`, `r`). With no fire near it only runs and bites.
- **Ember lizard** (now the centipede). Comes up out of a fire round him (`under`: `_erupt`, already there). Fire does not hurt it. It should
  leave a short burning trail, two or three tiles, gone in a few seconds: `ignite(place, 0.6, 2.5)`.
- **Cursed guard and archer** (now the shieldbearer and the archer). The wall of the street: a line, shields to him, archers behind; slow,
  and turned with a step to the side. The one that fire is worth using on: it walks into it after him and burns.
- **Smoke vulture** (now the vulture). Fears fire: keeps 4 tiles from any, and rises when one catches under it. So the burning part of the
  market is the place to be rid of it. Flies over stalls, cloths and low roofs, never under a cloth.
- **Street snake** (now the leech). In the lanes and by the pool, low and quick, in packs of 9 to 14. Must be seen against the carpets.

Fire now hurts every foe but the vulture (`oasis_town.gd` `_step_fires`): the imp and the lizard must be left out of it there. Whatever
strikes from under a cloth is seen first: the cloths clear to 11 tiles (`CLEAR_TO`). One that shoots further needs that number raised.
