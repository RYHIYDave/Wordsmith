## THE BARS BY THE FIGURE (the launch audit, 13 Dec 2026; fix F): a monster's life bar and name stand over its head, as high as its
## figure's FIGURE_SIZE top (fx_looks.gd, assets/fx/looks.json; monster.gd _head). The figures redrawn since have none of their own,
## so they took their old figure's: the redrawn Cave Bat's bar 14 game pixels down inside its body. With the switch on, each of
## them its own top, measured from its standing picture (the front's first, game pixels over its floor point; the launch audit's
## tools/audit/monster_heads.py); with it off, as today. BEHIND ITS SWITCH, OFF, until he has seen the pictures
## (docs/mockups/bars_by_figure/). `--barsbyfigure=1` (or 0) for the checks and pictures.
extends RefCounted

## (ON at his yes, 13 Dec 2026, by pop-up: “Yes, turn it on (Recommended)”)
static var BARS_BY_FIGURE := true

## (figure: its own top, game pixels; only those whose top differs from the one they took by 3 or more)
const TOPS := {
	"bat4": 35.0, "brute4": 34.0, "qgolem4": 43.5, "wolf4": 26.5, "spawn4": 28.0, "climber8": 21.0, "turnkey8": 29.5,
}

static var _arg := -1

## THE NEW GUARDIAN'S OWN TOP (the release of 19 Dec 2026: guardian4, act1/brute2.gd GUARDIAN_REDRAW, a third bigger than the old
## guardian). Not in TOPS, he took his kind's: FIGURE_SIZE "brute", 28 (monster.gd _head: his kind is "brute"), and his bar, name and
## lock sign sat across his head and shoulders. His own, measured as TOPS' are (the front's first frame, game pixels over his
## floor point): 47.5. BEHIND ITS SWITCH, OFF (`--guardiantop=1` sets it on for a run; main.gd): off, exactly as tonight.
static var GUARDIAN_TOP := false
const GUARDIAN := {"guardian4": 47.5}


static func on() -> bool:
	if _arg < 0:
		_arg = 2
		for a in preload("res://scripts/test_switches.gd").args():
			if a.begins_with("--barsbyfigure="):
				_arg = int(a.substr(15))
	return BARS_BY_FIGURE if _arg == 2 else _arg == 1


## Its figure's own top with the switch on, else -1 (FIGURE_SIZE's, as today).
static func top_of(figure: String) -> float:
	if GUARDIAN_TOP and GUARDIAN.has(figure):
		return float(GUARDIAN[figure])
	return float(TOPS[figure]) if on() and TOPS.has(figure) else -1.0
