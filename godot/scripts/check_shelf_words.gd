## THE WORDSMITH'S SHELF BY THE FLOOR'S OWN LIST, ITS CHECK (loot.gd SHELF_BY_FLOOR, roll_word_stock): `--only=shelfwords --shots=<dir>`.
## For a hero come home from floors 10, 11, 15, 16 and 20, and from an endless level (on floor 18), his shelf rolled 400 times (his
## level changed each time, as the shelf's draw takes it): which words ever come up. A line a floor, OK or WRONG, then SHELFWORDS.
##   each floor: what comes up is the floor's own list (items.json words.at), less Plundering and Mirroring (an endless level's and
##   the Glass Queen's alone): so the city's five from 11 on, the High City's five more from 16 on; nothing else.
extends RefCounted

var n := 0
var bad := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("SHELFWORDS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _seen(loot, depth: int) -> Array:
	var seen := {}
	var lv0: int = loot.level
	for k in 400:
		loot.level = 1 + k
		loot.roll_word_stock(depth)
		for w in loot.word_stock:
			seen[str(w)] = true
	loot.level = lv0
	var out := seen.keys()
	out.sort()
	return out


func run(main, _h, _dir: String) -> void:
	var loot = main.loot
	var CW = load("res://scripts/class_words.gd")
	var keep = CW.bought
	CW.bought = {}
	var at: Dictionary = loot._words["at"]
	for d in [10, 11, 15, 16, 20, 18]:
		var endless: bool = d == 18
		main.in_endless = endless
		var want: Array = (at[str(d)] as Array).filter(func(w): return not ["plundering", "greed", "chains", "siege", "toll", "crown", "mirroring"].has(str(w)))
		want.sort()
		var got := _seen(loot, d)
		var missing: Array = want.filter(func(w): return not got.has(w))
		var extra: Array = got.filter(func(w): return not want.has(w))
		_line(missing.is_empty() and extra.is_empty(), "%s: %d words come up (of %d to come); never: %s; not his: %s" % ["an endless level on floor 18" if endless else "floor %d" % d, got.size(), want.size(), missing, extra])
	main.in_endless = false
	CW.bought = keep
	print("SHELFWORDS: %d lines, %d WRONG" % [n, bad])
