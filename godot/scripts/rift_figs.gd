## THE RIFT'S FIGURES: the monsters of the place that shows through, in their own colours, as their own floors draw them (the desert's:
## dunefolk/; the winter's: the wolf, the stag, the dead and the troll of floors 1 to 9). Their sheets are read off the game's thread as he
## comes near (`fetch`), and let go with this (nothing else holds them).
extends RefCounted

const BakedFigure := preload("res://scripts/baked_figure.gd")
const Dunefolk := preload("res://scripts/dunefolk/folk.gd")
const DIR := "res://assets/monsters"
static var _info = null

## name -> BakedFigure
var figs := {}


func fetch(names: Array) -> void:
	if _info == null:
		_info = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json"))
	for n in names:
		if figs.has(n):
			continue
		var f
		if Dunefolk.is_one(n):
			f = BakedFigure.new(Dunefolk.dir_of(n), n, Dunefolk.info(), false, true)
		else:
			f = BakedFigure.new(DIR, n, _info, false, true)
			# (one who is dressed in new paint as he is made: his old sheets not asked for: nothing_old.gd)
			f.stand_in = f.stand_in or preload("res://scripts/nothing_old.gd").body(n)
		f.fetch()
		figs[n] = f


func step() -> bool:
	return whole()


func whole() -> bool:
	return not figs.is_empty() and figs.values().all(func(f): return f.whole())


func let_go() -> void:
	for f in figs.values():
		f.let_go()
	figs = {}
