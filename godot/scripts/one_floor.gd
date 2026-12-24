## ONE FLOOR IS ONE RUN, behind ONE_FLOOR (0, off: the game as it was). Town; one floor; its boss; the waypoint home; town. No floor
## leads on into another; from town the way down leads to the deepest floor reached.
##   1: a floor's own way out bursts open as its boss falls, as it does today (stairs.gd, ways.gd), and the waypoint home lies in it;
##   2: nothing opens: the waypoint home rises out of the floor by where the boss fell.
## Both: home_way.gd draws it and takes him home. `--onefloor=1`, `--onefloor=2` for a run (`=0` off).
extends RefCounted

static var ONE_FLOOR := 0


static func on() -> bool:
	return ONE_FLOOR > 0


## A floor of a run: one the switch holds for (not the town, the camp, the Rim, the practice room, nor the bottom of the shaft).
static func here(main) -> bool:
	return ONE_FLOOR > 0 and main != null and str(main.place).begins_with("floor") and not main.practice and main.boss_fight == null
