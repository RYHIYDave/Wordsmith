## THE WORDSMITH'S SHELF BY THE FLOOR'S OWN LIST, ITS CHECK (loot.gd SHELF_BY_FLOOR, roll_word_stock): `--only=shelfwords --shots=<dir>`.
## For a hero come home from floors 10, 11, 15, 16 and 20, and from an endless level (on floor 18), his shelf rolled 400 times (his
## level changed each time, as the shelf's draw takes it): which words ever come up. A line a floor, OK or WRONG, then SHELFWORDS.
##   each floor: what comes up is the floor's own list (items.json words.at), less Plundering and Mirroring (an endless level's and
##   the Glass Queen's alone): so the city's five from 11 on, the High City's five more from 16 on; nothing else. And Hexing (14 Dec
##   2026, class_words.gd OWNERS_ONLY): never for a player who does not own the Warlock, floors 11 to 20 and an endless level; on it
##   for an owner (floors 1, 11, 20); floors 1 to 10 the same with SHELF_BY_FLOOR on as off.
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
	# (A PLAYER WHO DOES NOT OWN THE WARLOCK, floors 11 to 20 and an endless level: the floor's own list less Hexing, held back from
	# him at his word of 14 Dec 2026, class_words.gd OWNERS_ONLY; the other deep words all come up)
	var hex_seen := 0
	for d in [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, -18]:
		var endless: bool = d < 0
		var f: int = absi(d)
		main.in_endless = endless
		var want: Array = (at[str(f)] as Array).filter(func(w): return not ["plundering", "greed", "chains", "siege", "toll", "crown", "mirroring"].has(str(w)) and not CW.withheld(str(w)))
		want.sort()
		var got := _seen(loot, f)
		if got.has("hexing"):
			hex_seen += 1
		var missing: Array = want.filter(func(w): return not got.has(w))
		var extra: Array = got.filter(func(w): return not want.has(w))
		_line(missing.is_empty() and extra.is_empty() and not got.has("hexing"), "%s, a player who does not own the Warlock, 400 visits: %d words come up (of %d to come); Hexing %s; never: %s; not his: %s" % ["an endless level on floor 18" if endless else "floor %d" % f, got.size(), want.size(), "on it" if got.has("hexing") else "never", missing, extra])
	main.in_endless = false
	# (AN OWNER OF THE WARLOCK: Hexing can stand on it, from floor 1 and in the deep floors)
	CW.bought = {"warlock": true}
	var own: Array = []
	for f in [1, 11, 20]:
		if _seen(loot, f).has("hexing"):
			own.append(f)
	_line(own == [1, 11, 20], "an owner of the Warlock, 400 visits each: Hexing on the shelf from floors %s (1, 11 and 20 asked)" % [own])
	CW.bought = {}
	# (FLOORS 1 TO 10 AS BEFORE: the shelf drawn with SHELF_BY_FLOOR on and off, visit for visit, the same)
	var same := true
	var lv0: int = loot.level
	for f in range(1, 11):
		for k in 40:
			loot.level = 1 + k
			loot.get_script().SHELF_BY_FLOOR = true
			loot.roll_word_stock(f)
			var a1: Array = loot.word_stock.duplicate()
			loot.get_script().SHELF_BY_FLOOR = false
			loot.roll_word_stock(f)
			if a1 != loot.word_stock:
				same = false
	loot.get_script().SHELF_BY_FLOOR = true
	loot.level = lv0
	_line(same, "floors 1 to 10, 40 visits each: the shelf with SHELF_BY_FLOOR on the same as off, visit for visit")
	CW.bought = keep
	print("SHELFWORDS: %d lines, %d WRONG" % [n, bad])
