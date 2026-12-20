## "A THIRD", "A QUARTER" AS PERCENTAGES (the launch audit, 20 Dec 2026; his words of 19 Dec 2026 about another text: “A third is
## phrasing we don’t use.”). With the switch on, the rule texts a player reads say a percentage where they said a fraction word:
## the delve's warning (main.gd delve_deeper) and the gate page's delve line (inventory.gd _gate_depth), as they are shown; the
## melds' texts (melds52.json, class_melds.json: frontText, behindText, the gear note) as their tables are read (melds52.gd and
## class_melds.gd T()). (heroes/brawler4.gd's Quick Hands card, "not a third", is left: no player reads it while
## brawler5.gd BRAWLER_COMBOS is on, as the game is: talents.gd puts brawler5's cards first.) Only the exact phrases in SAYS are
## changed; everything else is left as it is. BEHIND ITS SWITCH, OFF till his yes (`--percentwords=1` for a run, read as the game
## starts, before any table is: _static_init; main.gd reads it too).
extends RefCounted

## ON since 20 Dec 2026: shown the picture, his pick: “Yes, tonight (Recommended)”
static var PERCENT_WORDS := true

## [as today, with the switch on]
const SAYS := [
	["Monsters a third stronger", "Monsters 33% stronger"],
	["monsters a third stronger again", "monsters 33% stronger again"],
	["is a third shorter", "is 33% shorter"],
	["lasts a third less time", "lasts 33% less time"],
	["each a quarter weaker than alone", "each 25% weaker than alone"],
]


static func _static_init() -> void:
	for a in preload("res://scripts/test_switches.gd").args():
		if a.begins_with("--percentwords="):
			PERCENT_WORDS = a == "--percentwords=1"


## `s` as a player reads it: with the switch on, each fraction phrase of SAYS as its percentage; off, as it is.
static func say(s: String, on = null) -> String:
	if not (PERCENT_WORDS if on == null else bool(on)):
		return s
	for p in SAYS:
		s = s.replace(p[0], p[1])
	return s


## (a table read from its file) Every string in it through say().
static func all(o):
	if not PERCENT_WORDS:
		return o
	if o is Dictionary:
		for k in o:
			o[k] = all(o[k])
	elif o is Array:
		for i in o.size():
			o[i] = all(o[i])
	elif o is String:
		return say(o)
	return o
