## GOLD SINKS (docs/audit/2026-12-14/gold.md). His note, 14 Dec 2026: “People are saying they have too much gold and nothing to spend
## it on.” Asked how to mend it, his words: “The gambling with the stranger should be much more expensive.  And maybe add a gold cost
## to melding.  Or slow down the gold scaling and have the wordsmiths costs not scale so hard.  Or leave the words at a tiered price.
## Damage words are $x, shaping words are $y”. His first two ideas, built behind switches (pictures: docs/audit/2026-12-14/gold/);
## his pick, 14 Dec 2026: “Stranger and meld (Recommended)”: the stranger's ON that day; the meld's ON at his yes to its picture,
## 15 Dec 2026: “Yes, next update (Recommended)”. Their numbers in assets/loot/gold_sinks.json (items.json is written by
## tools/godot_loot.ts).
##   THE STRANGER DEARER (STRANGER_DEARER; `--dearer=0/1`): a throw costs `gamble.mult` (10) times today's price (loot.gd
##     gamble_price); and with `gamble.noPlain` (true) what would have been a plain piece is magic, rare and the unique's dice as today
##     (loot.gd gamble). noPlain false: ten times dearer, the odds as they are.
##   GOLD AT THE MELD (MELD_GOLD; `--meldgold=0/1`): a meld (and a Rank II, made the same way at the bench) costs gold beside its
##     runedust, `meld.goldPerFloor` (100) for each floor cleared, never less than one floor's worth (loot.gd meld_gold); too little
##     gold, "Not enough gold" and nothing taken; paid once, as it is made. THE FIRST MELD IS FREE: while he has never made a meld
##     (loot.gd `meld_taught` false, the meld the wordsmith teaches), it costs no gold.
extends RefCounted

const FILE := "res://assets/loot/gold_sinks.json"

## (ON at his pick, 14 Dec 2026, by pop-up: “Stranger and meld (Recommended)”: a throw ten times as much and never a plain piece. The
## meld's gold ON at his pick, 15 Dec 2026, by pop-up, shown the melding page's pictures and asked whether it should go into the
## next update with a line in the gameplay rulebook: “Yes, next update (Recommended)”. `--meldgold=0` is the way before, for a run.)
static var STRANGER_DEARER := true
static var MELD_GOLD := true
static var _dearer = null
static var _meld = null
static var _t := {}


static func T() -> Dictionary:
	if _t.is_empty():
		_t = JSON.parse_string(FileAccess.get_file_as_string(FILE))
	return _t


static func _arg(name: String, dflt: bool) -> bool:
	var v := dflt
	for a in preload("res://scripts/test_switches.gd").args():
		if a.begins_with("--%s=" % name):
			v = a.split("=", true, 1)[1] == "1"
	return v


static func dearer_on() -> bool:
	if _dearer == null:
		_dearer = _arg("dearer", STRANGER_DEARER)
	return bool(_dearer)


static func meld_gold_on() -> bool:
	if _meld == null:
		_meld = _arg("meldgold", MELD_GOLD)
	return bool(_meld)


## (the checks: a switch thrown while the game runs)
static func set_dearer(v: bool) -> void:
	_dearer = v


static func set_meld_gold(v: bool) -> void:
	_meld = v


## How many times today's price a throw costs (1 off).
static func gamble_mult() -> float:
	return float(T()["gamble"]["mult"]) if dearer_on() else 1.0


## Does the stranger never hand over a plain piece?
static func no_plain() -> bool:
	return dearer_on() and bool(T()["gamble"]["noPlain"])


## A meld's gold, `cleared` floors cleared (0 off).
static func meld_gold(cleared: int) -> int:
	if not meld_gold_on():
		return 0
	return int(T()["meld"]["goldPerFloor"]) * maxi(1, cleared)
