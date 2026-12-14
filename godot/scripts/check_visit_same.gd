## A FLOOR BROUGHT BACK IS THE SAME FLOOR (fix/visit-same; the launch audit's balance part, ten worst 9): `--only=visitsame
## --shots=<dir>`. For every story floor, 1 to 20, and three endless levels (on floors 2, 5 and 9, those with more than one laying):
## a visit by a fixed number laid; the run written and read back as the save does it (Save.run_of, restore_run, through JSON); the
## floor laid again: the same laying (new_floor.gd), and every monster the same, one for one by its number (kind, place, words,
## half, name, life, blows, pace, pay, pack, picture, the words it carries, a royal's touch). A line a floor, OK or WRONG; the sum, VISITSAME.
extends RefCounted

const Main := preload("res://scripts/main.gd")
const Save := preload("res://scripts/save.gd")

var M
var dir := ""
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("VISITSAME %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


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
	return {"seed": M.visit_seed, "files": Main.files_of(M.place), "mdata": M.visit_mdata.duplicate(true)}


func run(main, _hero, d0: String) -> void:
	M = main
	dir = d0
	for d in range(1, 21):
		await _one(d, false)
	for d in [2, 5, 9]:
		M.endless = d
		M.in_endless = true
		M.endless_floor = d
		await _one(d, true)
	M.in_endless = false
	M.endless = 0
	print("VISITSAME: %d checks, %s" % [n, "all OK" if bad.is_empty() else "WRONG: %s" % [bad]])


func _one(d: int, endless: bool) -> void:
	var place := "floor%d" % d
	await _go(place, (7000 if endless else 5000) + d)
	var B := _snap()
	# (`--dump=1`: each visit's monsters written out, to set a fresh visit's laying beside another build's: <shots>/visitsame_<n>.json)
	if M._arg("dump") == "1":
		var fa := FileAccess.open("%s/visitsame_%s%d.json" % [dir, "e" if endless else "f", d], FileAccess.WRITE)
		fa.store_string(JSON.stringify({"files": B["files"], "seed": B["seed"], "monsters": B["mdata"].get("monsters", [])}))
		fa.close()
	var run: Dictionary = Save.run_of(M)
	Save.restore_run(M, JSON.parse_string(JSON.stringify(run)))
	await _go(place, -1)
	var C := _snap()
	var at := {}
	for m in C["mdata"].get("monsters", []):
		at[int(m["id"])] = m
	var diffs: Array = []
	var bm: Array = B["mdata"].get("monsters", [])
	for m in bm:
		var o = at.get(int(m["id"]))
		if o == null:
			diffs.append("%s %d gone" % [m["kind"], int(m["id"])])
			continue
		for k in ["kind", "words", "half", "name", "maxLife", "dmgMin", "dmgMax", "speed", "xp", "x", "y", "packId", "figure", "carries", "royal"]:
			if str(o.get(k)) != str(m.get(k)):
				diffs.append("%s %d's %s %s, before %s" % [m["kind"], int(m["id"]), k, str(o.get(k)), str(m.get(k))])
				break
	if (C["mdata"].get("monsters", []) as Array).size() != bm.size():
		diffs.append("%d monsters, before %d" % [(C["mdata"].get("monsters", []) as Array).size(), bm.size()])
	var ok: bool = int(C["seed"]) == int(B["seed"]) and str(C["files"]) == str(B["files"]) and diffs.is_empty() and not bm.is_empty()
	_line(ok, "%s %d: visit %d on %s, brought back: visit %d on %s, %d monsters, %d otherwise %s" % ["endless level on floor" if endless else "floor", d,
		int(B["seed"]), B["files"], int(C["seed"]), C["files"], bm.size(), diffs.size(), diffs.slice(0, 4)])
