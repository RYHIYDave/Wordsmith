## WHAT A WORD OR A MELD IS MADE OF, AND WHAT IT DOES WITH IT (docs/audit/2026-12-23/attacks/MATERIALS.md, whose table tools/materials_table.py writes out for the game:
## assets/attacks/words.json). PICTURES ONLY: how a move looks, never what it does.
extends RefCounted

const FILE := "res://assets/attacks/words.json"
## A word that brings no material: the blade's own light.
const OWN := "own"

static var _d := {}
static var _pair := {}


static func data() -> Dictionary:
	if _d.is_empty():
		_d = JSON.parse_string(FileAccess.get_file_as_string(FILE))
		# (THE MELDS OF THE SIX WORDS AND FINISHER, hero_melds.gd: of both their words' materials, done both their ways; only with the six words' switch on)
		var HM := load("res://scripts/hero_melds.gd")
		for k in HM.order():
			var of: Array = HM.T()["of"][k].duplicate()
			of.sort()
			var mats: Array = []
			var ways: Array = []
			for w in of:
				for x in _d["words"].get(w, [[], []])[0]:
					if not mats.has(x):
						mats.append(x)
				for x in _d["words"].get(w, [[], []])[1]:
					if not ways.has(x):
						ways.append(x)
			mats.sort()
			_d["melds"][k] = [mats, ways.slice(0, 2), of, []]
		for k in _d["melds"]:
			_pair["+".join(_d["melds"][k][2])] = k
	return _d


## The materials (none, one, two in the order of the alphabet) and the ways of a move: `front` the words before it, its melds taken apart; `meld` its meld, if it has one.
static func of(front: Array, meld) -> Array:
	var D := data()
	# (a film's hero strikes with the plain weapon: Power is in the blow and not drawn: bare_film.gd)
	if preload("res://scripts/bare_film.gd").ON:
		front = front.filter(func(w): return str(w) != "power")
	if meld != null and D["melds"].has(str(meld)):
		return D["melds"][str(meld)]
	var have: Array = front.filter(func(w): return D["words"].has(str(w)))
	if have.size() >= 2:
		var two := [str(have[0]), str(have[1])]
		two.sort()
		if _pair.has("+".join(two)):
			return D["melds"][_pair["+".join(two)]]
	return D["words"][str(have[0])] if not have.is_empty() else [[], []]
