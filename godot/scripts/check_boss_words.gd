## THE BOSSES' WORDS NEW EACH VISIT, ITS CHECK (`--only=bosswords --shots=<dir>`; main.gd BOSS_WORDS_EACH_VISIT, shuffle_visit.gd
## bosses_anew). First every floor's files, then floors 3, 5, 8, 10, 15, 17 and 20 as the game lays them, two visits each by its own
## number, and an endless level (floor 13, its two bosses):
##   1  the rule: every boss of every floor's files (each laying of it) is what shuffle_visit.gd boss_made makes of his kind with his
##      own words: his name, life, blows, pace and shield just the files'.
##   2  made anew: on each visit every boss with words has as many as in the files, of the level's own (loot.gd words_found_at),
##      different, never two of Flame, Frost and Lightning; and on the second visit other words than on the first.
##   3  his numbers: as boss_made makes them with his new words; his kind, place, size, picture and pay the files'; the word he
##      carries first one of his new ones, as many carried as in the files; the boss in the game with those words, that name and life.
##   4  brought back: the run written and read back, the floor laid again: the same words, name, life, blows, pace and carried words.
## A line a thing, OK or WRONG; then the sum, BOSSWORDS. Each visit's bosses: <dir>/bosswords.txt.
extends RefCounted

const Main := preload("res://scripts/main.gd")
const ShuffleVisit := preload("res://scripts/shuffle_visit.gd")
const Save := preload("res://scripts/save.gd")
const BossFear := preload("res://scripts/boss_fear.gd")
const FLOORS := [3, 5, 8, 10, 15, 17, 20]
const ELEMENTS := ["fire", "frost", "lightning"]

var M
var h
var dir := ""
var n := 0
var bad: Array = []
var txt := ""


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("BOSSWORDS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _json(path: String):
	return JSON.parse_string(FileAccess.get_file_as_string(path))


func _go(place: String, seed: int) -> void:
	if seed >= 0:
		M.visit_next = seed
	M.go_to(place, "start")
	await M._wait(0.3)
	var t := 0.0
	while (M.place != place or M._going) and t < 20.0:
		await M._wait(0.2)
		t += 0.2
	await M._wait(0.3)


func _snap() -> Dictionary:
	var live := {}
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			live[str(m.kind)] = {"words": (m.words as Array).duplicate(), "title": str(m.title), "max": float(m.max_life)}
	return {"seed": M.visit_seed, "lay": M.visit_lay.duplicate(true), "mdata": M.visit_mdata.duplicate(true), "live": live}


func _bosses(ms: Array) -> Array:
	return ms.filter(func(m): return m is Dictionary and bool(m.get("boss", false)))


## (a prize on an endless level: Plundering or Greed carried, and fought with: main.gd RARE_CARRY, after the visit's words)
func _unprized(m: Dictionary, ws: Array) -> Array:
	var c: Array = m.get("carries", [])
	var mw: Array = (m.get("words", []) as Array).duplicate()
	if c.size() == 1 and (c[0] == "plundering" or c[0] == "greed") and not ws.has(c[0]):
		mw.erase(c[0])
	return mw


func run(main, hero, out_dir: String) -> void:
	M = main
	h = hero
	dir = out_dir
	M.chained_seed = 5
	M.altar_seed = 5
	_line(Main.BOSS_WORDS_EACH_VISIT and Main.NEW_EACH_VISIT and M.visit_roll and Main.SHUFFLE_EACH_VISIT, "the switches BOSS_WORDS_EACH_VISIT, NEW_EACH_VISIT and SHUFFLE_EACH_VISIT are on")
	_rule()
	for d in FLOORS:
		await _floor(d, false)
	M.endless = 1
	M.in_endless = true
	M.endless_floor = 13
	await _floor(13, true)
	M.in_endless = false
	M.endless = 0
	var f := FileAccess.open(dir + "/bosswords.txt", FileAccess.WRITE)
	if f != null:
		f.store_string(txt)
		f.close()
	print("BOSSWORDS: %d checks, %s" % [n, "all OK" if bad.is_empty() else "WRONG: %s" % [bad]])


## 1 the rule, over every floor's files
func _rule() -> void:
	var faults: Array = []
	var seen := 0
	var worded := 0
	var d := DirAccess.open("res://assets")
	var names: Array = []
	for s in d.get_directories():
		if s.begins_with("floor"):
			names.append(s)
	names.sort()
	for s in names:
		var Mo = _json("res://assets/%s/monsters.json" % s)
		if not (Mo is Dictionary):
			continue
		var depth := int(s.trim_prefix("floor").get_slice("v", 0))
		for m in _bosses(Mo["monsters"]):
			seen += 1
			if not (m.get("words", []) as Array).is_empty():
				worded += 1
			var defs: Dictionary = Mo["defs"]
			if not defs.has(str(m["kind"])):
				faults.append("%s %s: no def" % [s, m["kind"]])
				continue
			var diff := ShuffleVisit.boss_differs(m, ShuffleVisit.boss_made(m, m.get("words", []), defs[str(m["kind"])], depth))
			if not diff.is_empty():
				faults.append("%s %s %s" % [s, m["kind"], diff])
	_line(faults.is_empty() and seen >= 20, "the rule: every boss of the floors' files (%d floors' layings, %d bosses, %d with words) is what boss_made makes of his kind with his own words, name, life, blows, pace and shield just the files' %s" \
		% [names.size(), seen, worded, faults.slice(0, 6)])


func _floor(d: int, endless: bool) -> void:
	var place := "floor%d" % d
	var fdir: String = Main.dir_of(place)
	var Mo: Dictionary = _json(fdir + "/monsters.json")
	var s0 := (5000 if endless else 2000) + d
	await _go(place, s0)
	var A := _snap()
	await _go(place, s0 + 1000)
	var B := _snap()
	var tag := "%s %d (%s), visits %d and %d" % ["an endless level, floor" if endless else "floor", d, fdir.get_file(), int(A["seed"]), int(B["seed"])]
	var P: int = M.endless_power() if M.in_endless else d
	var pool: Array = M.loot.words_found_at(P)
	var files := {}
	for m in _bosses(Mo["monsters"]):
		files[int(m["id"])] = m
	var defs: Dictionary = Mo["defs"]
	txt += "%s\n" % tag
	# 2 made anew
	var faults: Array = []
	var same := 0
	var worded := 0
	for id in files:
		var f: Dictionary = files[id]
		var nw := (f["words"] as Array).size()
		if nw == 0:
			continue
		worded += 1
		var got: Array = []
		for V in [A, B]:
			var r = (V["lay"].get("bosses", {}) as Dictionary).get(id)
			if r == null:
				faults.append("%s %d not made anew on visit %d" % [f["kind"], id, int(V["seed"])])
				got.append([])
				continue
			var ws: Array = r["words"]
			got.append(ws)
			txt += "  visit %d: %s %d, %s (the files' %s) -> %s\n" % [int(V["seed"]), f["kind"], id, ws, f["words"], _boss_in(V, id).get("name", "?")]
			if ws.size() != nw:
				faults.append("%s %d with %d words, the files' %d" % [f["kind"], id, ws.size(), nw])
			for w in ws:
				if not pool.has(w):
					faults.append("%s %d's word %s not of the level's" % [f["kind"], id, w])
				if ws.count(w) > 1:
					faults.append("%s %d's word %s twice" % [f["kind"], id, w])
			if ws.filter(func(w): return ELEMENTS.has(w)).size() > 1:
				faults.append("%s %d with two elements %s" % [f["kind"], id, ws])
		if got.size() == 2 and str(got[0]) == str(got[1]):
			same += 1
	_line(faults.is_empty() and worded > 0 and same == 0, "%s: %d bosses with words, each with as many new ones as in the files, of the level's (%d), never two elements; other words on the second visit (%d the same) %s" \
		% [tag, worded, pool.size(), same, faults.slice(0, 6)])
	# 3 his numbers
	faults = []
	var checked := 0
	for V in [A, B]:
		for id in files:
			var f: Dictionary = files[id]
			if (f["words"] as Array).is_empty():
				continue
			var m := _boss_in(V, id)
			var r = (V["lay"].get("bosses", {}) as Dictionary).get(id)
			if m.is_empty() or r == null:
				faults.append("%s %d missing" % [f["kind"], id])
				continue
			checked += 1
			var ws: Array = r["words"]
			if str(_unprized(m, ws)) != str(ws):
				faults.append("%s %d's words %s, the roll's %s" % [f["kind"], id, m["words"], ws])
			var diff := ShuffleVisit.boss_differs(m, ShuffleVisit.boss_made(f, ws, defs[str(f["kind"])], d))
			if not diff.is_empty():
				faults.append("%s %d %s" % [f["kind"], id, diff])
			for k in ["kind", "x", "y", "r", "figure", "xp", "packId", "boss"]:
				if str(m.get(k)) != str(f.get(k)):
					faults.append("%s %d's %s %s, the files' %s" % [f["kind"], id, k, str(m.get(k)), str(f.get(k))])
			# (what he carries, as the roll makes it: the files' boss rolled here by the visit's number. In the game it is tilted and
			# kept to what may drop after, as every carried word is (main.gd), and on an endless level may be a prize: its count held to)
			var again := {"monsters": (Mo["monsters"] as Array).filter(func(o): return bool(o.get("boss", false))).map(func(o): return (o as Dictionary).duplicate(true)), "defs": defs}
			ShuffleVisit.bosses_anew(again, int(V["seed"]), pool, d, {})
			var g: Dictionary = _boss_in({"mdata": again}, id)
			var gc: Array = g.get("carries", [])
			if str(g["words"]) != str(ws) or gc.size() != (f["carries"] as Array).size() or (not gc.is_empty() and not ws.has(gc[0])) or (gc.size() > 1 and gc.slice(1).any(func(w): return ws.has(w))):
				faults.append("%s %d rolled again carries %s with words %s (the visit's %s; the files' carried %s)" % [f["kind"], id, gc, g["words"], ws, f["carries"]])
			var c: Array = m.get("carries", [])
			var prized: bool = c.size() == 1 and (c[0] == "plundering" or c[0] == "greed") and not ws.has(c[0])
			if not prized and c.size() != (f["carries"] as Array).size():
				faults.append("%s %d carries %s in the game (the files' %s)" % [f["kind"], id, c, f["carries"]])
			var live: Dictionary = V["live"].get(str(f["kind"]), {})
			if live.is_empty() or str(live["words"]) != str(m["words"]) or str(live["title"]) != str(m["name"]):
				faults.append("%s in the game: %s" % [f["kind"], live])
			elif not endless:
				# (in the game times his profile's life, as every boss's: monster.gd, boss_fear.gd)
				var lk: float = float(BossFear.val(str(f["kind"]), "life", 1.0)) if BossFear.has(str(f["kind"])) else 1.0
				var want := maxf(1.0, roundf(float(m["maxLife"]) * lk))
				if absf(float(live["max"]) - want) > 0.5:
					faults.append("%s in the game with life %.0f, his %.0f x%.2f" % [f["kind"], float(live["max"]), float(m["maxLife"]), lk])
	_line(faults.is_empty() and checked > 0, "%s: %d bosses made anew (both visits), each's name, life, blows, pace and shield as boss_made makes them with his new words, his kind, place, size, picture and pay the files', his first carried word one of his new ones, the boss in the game so %s" \
		% [tag, checked, faults.slice(0, 6)])
	# 4 brought back
	var run: Dictionary = Save.run_of(M)
	Save.restore_run(M, JSON.parse_string(JSON.stringify(run)))
	await _go(place, -1)
	var C := _snap()
	var diffs: Array = []
	for id in files:
		var b := _boss_in(B, id)
		var c := _boss_in(C, id)
		for k in ["words", "name", "maxLife", "dmgMin", "dmgMax", "speed", "shield", "carries"]:
			if str(b.get(k)) != str(c.get(k)):
				diffs.append("%s %d's %s %s, before %s" % [files[id]["kind"], id, k, str(c.get(k)), str(b.get(k))])
	_line(int(C["seed"]) == int(B["seed"]) and diffs.is_empty(), "%s: the run written and read back, the floor laid again (visit %d): its %d bosses as on the visit before %s" \
		% [tag, int(C["seed"]), files.size(), diffs.slice(0, 6)])


func _boss_in(V: Dictionary, id: int) -> Dictionary:
	for m in V["mdata"]["monsters"]:
		if m is Dictionary and int(m.get("id", -1)) == id:
			return m
	return {}
