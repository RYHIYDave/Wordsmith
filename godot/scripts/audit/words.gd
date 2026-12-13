## THE LAUNCH AUDIT (13 Dec 2026, report branch audit/balance): EVERY WORD'S WORTH ON ONE TEST HERO.
##   --only=audit_words --shots=<dir>   (`--ids=a,b`: those alone)
## The ten melds' dump's fight (check_ten_melds_dump.gd _fight: the Warrior with the greatsword, level 20's slots, floor 2's pack of
## six skeletons held in place, one an elite; six Strikes half a second apart, two at 40% life, two kills, his dodge, six seconds
## after; then five turns of the Whirl with the word in front), stepped by hand, the dice the same, for EVERY word the game knows
## (each base word, rank, meld, the class words and the class melds), alone in front of the Strike, alone behind it, and in front of
## the Whirl; and with no word, the measure. What the pack lost in all is each case's worth. Written <shots>/audit_words.tsv.
extends "res://scripts/check_ten_melds_dump.gd"

var _rows: Array = []
var _last := 0.0
var _cur := ""


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	# (main.gd _words_shots's own gathering of floor 2's pack, as the dumps have it)
	M.go_to("floor2", "down")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	h.walked = 5.0
	if not M._w_find():
		print("AUDITWORDS no hall")
		return
	var first = M._nearest_kind(M._w_home, "skeleton", 0.0)
	var near: Array = []
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.kind == "skeleton" and not m.elite and not m.boss:
			near.append(m)
	near.sort_custom(func(a, b) -> bool: return a.world.distance_to(first.world) < b.world.distance_to(first.world))
	M._w_pack = near.slice(0, M.W_FORM.size())
	for o in M._monsters.list:
		if is_instance_valid(o) and not M._w_pack.has(o):
			o.queue_free()
	M._w_reset(h)
	await M._wait(0.5)
	await run2(main, hero, dir)


## (on the words check's own pack, gathered by main.gd _words_shots: --only=wordsaudit)
func run2(main, hero, dir: String) -> void:
	M = main
	h = hero
	var all: Array = ["_none"]
	for w in Words.data()["words"]:
		all.append(str(w))
	var only: String = str(M._arg("ids"))
	if only != "":
		var want := Array(only.split(","))
		all = all.filter(func(w): return want.has(w) or w == "_none")
	ids = all
	print("AUDITWORDS %d words" % ids.size())
	_fight()
	var rows: Array = ["id\tkind\tof\tside\tlost\tlost8\tput"]
	rows.append_array(_rows)
	var fa := FileAccess.open("%s/audit_words.tsv" % dir, FileAccess.WRITE)
	fa.store_string("\n".join(rows) + "\n")
	fa.close()
	print("AUDITWORDS done %d rows" % _rows.size())


func _case(i: int, side: String, id: String) -> Dictionary:
	var why := ""
	if id == "_none":
		M._w_put(h, i, side, [])
	else:
		M._w_put(h, i, side, [id])
		why = "in" if h.loadout.has(i, id) else "REFUSED"
	_fresh()
	seed(20261201)
	Mon.trace = {}
	Mon.tracing = false
	var w: Dictionary = Words.word(id) if id != "_none" else {}
	_cur = "%s\t%s\t%s\t%s" % [id, str(w.get("kind", "")), ",".join(w.get("of", [])) if w.get("of") is Array else "", "whirl" if i == 1 else side]
	_cur_why = why
	return h.loadout.r(i)


var _cur_why := ""


var _l8: Array = []


## (what the pack lost: the six through the first eight Strikes (before two are made to die); then the four left, to the end,
## what the two kills, the dodge and six seconds after did to them besides)
func _say(what: String) -> void:
	if what.ends_with(" hurt strike 2"):
		_l8 = M._w_lost().duplicate()
	elif what.ends_with(" after"):
		var a: Array = M._w_lost()
		var s := float(_l8[0]) + float(_l8[1])
		for k in range(2, a.size()):
			s += float(a[k])
		var s8 := 0.0
		for x in _l8:
			s8 += float(x)
		_rows.append("%s\t%.0f\t%.0f\t%s" % [_cur, s, s8, _cur_why])
