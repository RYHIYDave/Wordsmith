## A SAVE FROM BEFORE, TAKEN OVER (save_over.gd): `--only=saveover --old=<the file as it was> [--test=<the test page's>]`, started on a phone that holds them
## (tools/save_over_check.py). A line a thing, SAVEOVER; last, DONE.
extends RefCounted

const Save := preload("res://scripts/save.gd")
var n := 0
var bad := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	bad += int(not ok)
	print("SAVEOVER %s: %s" % ["OK" if ok else "WRONG", what])


func _j(v) -> String:
	return JSON.stringify(JSON.parse_string(JSON.stringify(v)), "", true)


func run(M, h, _dir: String) -> void:
	for i in 30:
		await M.get_tree().process_frame
	var text := FileAccess.get_file_as_string(M._arg("old")) if M._arg("old") != "" else ""
	var d: Dictionary = JSON.parse_string(text) if text != "" else {}
	var tt := FileAccess.get_file_as_string(M._arg("test")) if M._arg("test") != "" else ""
	var t: Dictionary = JSON.parse_string(tt) if tt != "" else {}
	var second: bool = M._arg("second") == "1"
	var ts = M._title.get_child(0) if M._title != null else null
	var had = d.get("run") if not d.is_empty() else t.get("run")
	print("SAVEOVER %s, level %d: hero %s, %s, way %d, cleared %d, endless %d; told %s" % [M.PortalRun.name_here(M) if not M.portal.is_empty() else "-", M.PortalRun.level(M) if not M.portal.is_empty() else 0, h.cls, M.place, M.way_depth, M.loot.cleared, M.endless, str(preload("res://scripts/save_over.gd").told)])
	if text != "":
		_line(FileAccess.get_file_as_string("user://wordsmith_save_before.json") == text, "the old file kept beside it, dot for dot")
	if had is Dictionary:
		_line(M.is_home(M.place) or had.get("atBottom", false), "he stands in %s" % M.place)
		_line(h.life >= h.max_life and M.fallen_run.is_empty(), "unhurt")
		var deep := maxi(int(had.get("way", 1)), int(had["cleared"]) + 1)
		if int(had.get("endless", 0)) == 0:
			_line(M.PortalRun.level(M) == clampi(deep, 1, 20), "level %d, the deepest he had reached: %d" % [M.PortalRun.level(M), deep])
		else:
			_line(M.PortalRun.level(M) == 20 + int(had["endless"]), "level %d past the last floor" % M.PortalRun.level(M))
		var now: Dictionary = Save.run_of(M)
		if not second:
			_line(int(now["gold"]) >= int(had["gold"]) and int(now["level"]) == int(had["level"]) and int(now["xp"]) == int(had["xp"]), "gold %d of %d, level %d" % [now["gold"], had["gold"], now["level"]])
			var gone: Array = (had["words"] as Dictionary).keys().filter(func(w): return int(now["words"].get(w, 0)) < int(had["words"][w]))
			_line(gone.is_empty(), "every spare word is his still %s" % str(gone))
			var bag := (now["bag"] as Array).map(_j)
			_line((had["bag"] as Array).all(func(it): return it == null or bag.has(_j(it)) or bag.any(func(b): return b.contains(str(it.get("name", "?"))))), "the bag: %d, was %d" % [now["bag"].size(), had["bag"].size()])
			_line(had["gear"].keys().filter(func(s): return had["gear"][s] != null).all(func(s): return now["gear"].get(s) != null), "his gear on him")
			_line(_j([now["front"], now["behind"]]).length() > 0 and int(_words(now["front"])) + int(_words(now["behind"])) >= int(_words(had["front"])) + int(_words(had["behind"])), "the words set: %d, were %d" % [_words(now["front"]) + _words(now["behind"]), _words(had["front"]) + _words(had["behind"])])
		var meta: Dictionary = d["meta"] if not d.is_empty() else t["meta"]
		_line(M.loot.stash.filter(func(x): return x != null).size() == (meta["stash"] as Array).filter(func(x): return x != null).size(), "the stash whole")
	else:
		_line(ts != null and ts.resume == "", "nobody to carry on with")
	var want := {}
	for f in [d, t]:
		for r in [f.get("run")] + (f["heroes"].values() if f.get("heroes") is Dictionary else []):
			if r is Dictionary and not want.has(str(r["cls"])):
				want[str(r["cls"])] = int(r["level"])
	var here := {}
	if had is Dictionary:
		here[h.cls] = M.loot.level
	for c in Save.others:
		here[c] = int(Save.others[c]["level"])
	_line(here.size() == want.size() and want.keys().all(func(c): return here.get(c) == want[c]), "the heroes: %s, wanted %s" % [str(here), str(want)])
	if tt != "":
		_line(FileAccess.get_file_as_string("user://test/wordsmith_save.json") == tt, "the tester's own file untouched")
	if ts != null:
		_line(M.shop == null or preload("res://scripts/inventory.gd").CLASS_NAME.keys().all(func(c): return not M.shop.locked(c)), "no hero is shut")
	if had is Dictionary:
		M._resume()
		for i in 30:
			await M.get_tree().process_frame
		_line(M.save_now(), "written in the new way")
		var w: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("user://wordsmith_save.json"))
		_line(w["meta"].get("everythingOn") == true and w["run"].has("portal"), "and marked so")
	print("SAVEOVER DONE: %d things, %d WRONG" % [n, bad])
	M.get_tree().quit()


func _words(v) -> int:
	var c := 0
	for s in v:
		for w in (s if s is Array else [s]):
			c += int(w != null and str(w) != "")
	return c
