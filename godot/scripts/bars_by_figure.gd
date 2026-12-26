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
	# (the Turnkey painted anew, his cap; behind turnkey_anew.gd TURNKEY_ANEW)
	"turnkey_anew": 44.0,
	# (the Warden drawn anew, his horns; behind act1/warden2.gd WARDEN_REDRAW)
	"warden2": 69.0,
	# (and wearing the prison, the points of his gate: act1/warden_anew.gd)
	"warden_anew": 70.0,
}

static var _arg := -1

const DancersAnew := preload("res://scripts/dancers_anew.gd")
## THE NEW GUARDIAN'S OWN TOP (the release of 19 Dec 2026: guardian4, act1/brute2.gd GUARDIAN_REDRAW, a third bigger than the old
## guardian). Not in TOPS, he took his kind's: FIGURE_SIZE "brute", 28 (monster.gd _head: his kind is "brute"), and his bar, name and
## lock sign sat across his head and shoulders. His own, measured as TOPS' are (the front's first frame, game pixels over his
## floor point): 47.5. ON at the owner's yes to its picture (docs/audit/2026-12-19/guardian-top/before_after.png), passed on by the
## main chat, 20 Dec 2026; `--guardiantop=0` sets it off for a run (main.gd): off, as the release of 19 Dec.
static var GUARDIAN_TOP := true
const GUARDIAN := {"guardian4": 47.5}

## MORE TOPS (the launch audit, round seven): the figures whose bar stood 6 game pixels or more off their own head, taking their kind's
## top. Each the top of its HEAD read from its standing picture (tools/audit/monster_heads.py --sheet; helm, horns, crown or hat
## counted; a held weapon, a banner pole, a raised arm or what stands on its back not): the Unfinished made again, his spiked crown
## (114.5; the stone on his back reaches 127); a reflection's second look, her hat (35.5). Not the Troll Chieftain made again
## (warchief8): his antlers' tips reach 102 in his standing picture, but as the game draws him his name and bar at today's 86 already
## stand at their tips, over his crown of skulls, and at 102 they floated over him (docs/audit/2026-12-19/more-tops/
## left_out_troll_chieftain.png). BEHIND ITS SWITCH, OFF (`--moretops=1` sets it on for a run; main.gd): off, exactly as tonight.
## ON since 20 Dec 2026: shown the picture, his pick: “Yes, tonight (Recommended)”
static var MORE_TOPS := true
const MORE := {"unfinished2": 114.5, "reflection_2": 35.5}


## THE FLESHMANCER AND HIS APPRENTICE PAINTED ANEW (fleshmancer_anew.gd FLESH_ANEW, off): shown only behind that switch, so no switch of their own.
## Counted to the tip of the fire on the staff, the highest of his standing pictures, for it is in the fire that the bar lay; what a move raises it by
## is fleshmancer_anew.gd HIGH.
const FLESH := {"fleshmancer_anew": 67.0, "minifm_anew": 55.0, "flesh_fight": 80.0, "flesh_onearm": 66.0}


static func on() -> bool:
	if _arg < 0:
		_arg = 2
		for a in preload("res://scripts/test_switches.gd").args():
			if a.begins_with("--barsbyfigure="):
				_arg = int(a.substr(15))
	return BARS_BY_FIGURE if _arg == 2 else _arg == 1


## Its figure's own top with the switch on, else -1 (FIGURE_SIZE's, as today).
static func top_of(figure: String) -> float:
	# (THE DANCERS AND THE SHADES ANEW, off: over their masks' tips: dancers_anew.gd)
	if DancersAnew.DANCERS_ANEW and DancersAnew.top_of(figure) > 0.0:
		return DancersAnew.top_of(figure)
	if FLESH.has(figure):
		return float(FLESH[figure])
	if GUARDIAN_TOP and GUARDIAN.has(figure):
		return float(GUARDIAN[figure])
	if MORE_TOPS and MORE.has(figure):
		return float(MORE[figure])
	return float(TOPS[figure]) if on() and TOPS.has(figure) else -1.0
