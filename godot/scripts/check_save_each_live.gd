## A SAVE EACH, AS IN PLAY (save.gd SAVE_EACH; main.gd _title_carried, _title_picked, _ready's `carried`): `--only=saveeach_live
## --shop=fake --shots=<dir>`, the game saving for real and begun again between the steps as the app is (a static stage, as
## check_title.gd's title_live), each step's file read back from the disk after the begin-again. A line a case, OK or WRONG;
## SAVEEACHLIVE: N checks, M wrong.
##   a the Warrior in play, the Warlock (bought) among the heroes; the Warlock carried on from his card's CONTINUE: after the
##     begin-again he is the hero, in his town, at his level, his talents and his words his own, no start screen, the game going on,
##     the title's theme let go of, the welcome said once; the file's run his, the Warrior among the heroes, both as written;
##   b the Warrior carried on again: the same, the other way;
##   c the Warlock carried on again, then the Ranger (no save) picked: a new Ranger, the Warlock and the Warrior kept whole;
##   d the game begun again (the Ranger saved, in play); START OVER twice on the Warrior's card: a new Warrior, the Ranger and the
##     Warlock kept, the old Warrior gone;
##   e the switch off: a Warrior saved alone, a Mage over him (warned, CONFIRM again): today's way, the file byte for byte today's.
extends RefCounted

const Save := preload("res://scripts/save.gd")
static var stage := 0
static var n := 0
static var bad: Array = []
static var want := {}
var M
var h
var dir := ""


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("SAVEEACHLIVE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


func _file() -> Dictionary:
	if not FileAccess.file_exists(Save.PATH):
		return {}
	var d = JSON.parse_string(FileAccess.get_file_as_string(Save.PATH))
	return d if d is Dictionary else {}


func _diff(a: Dictionary, b: Dictionary) -> Array:
	var out: Array = []
	for k in a:
		if not b.has(k) or JSON.stringify(a[k]) != JSON.stringify(b[k]):
			out.append(k)
	for k in b:
		if not a.has(k):
			out.append(k)
	return out


func _bring_back(run: Dictionary) -> void:
	Save.restore_run(M, run)
	M._restored = run
	M.set_class(str(run.get("cls", "warrior")), false)
	M.restore_talents(run)
	Save.restore_bought(M, run)


func _hero(cls: String, d: int) -> Dictionary:
	_bring_back(M.trial_run(cls, d))
	M.hero_mode = "normal"
	_bring_back(JSON.parse_string(JSON.stringify(Save.run_of(M))))
	return JSON.parse_string(JSON.stringify(Save.run_of(M)))


func _own() -> void:
	if M.shop != null:
		M.shop.owned["warlock"] = true


## The start screen's hero page: up if it is not, the cards open.
func _cards():
	var ts = M._title.get_child(0) if M._title != null else M.title_up(M.place)
	ts.pointer = Vector2(-50, -50)
	await _frames(4)
	ts.open_cards()
	await M._wait(0.6)
	ts.cards.pointer = Vector2(-50, -50)
	return ts.cards


func _choose(cc, cls: String) -> void:
	var L: Dictionary = cc._layout()
	cc.press_at((L["cards"][(cc.K["order"] as Array).find(cls)] as Rect2).get_center())
	await _frames(3)


func _press(cc, key: String) -> void:
	cc.press_at((cc._layout()[key] as Rect2).get_center())
	await _frames(3)


## (the same once both have been through the file's JSON: the game's numbers whole, the file's read back as decimals)
func _same(a, b) -> bool:
	return JSON.stringify(JSON.parse_string(JSON.stringify(a))) == JSON.stringify(JSON.parse_string(JSON.stringify(b)))


func _welcomes() -> int:
	return M.loot.msgs.filter(func(m): return str(m.get("text", "")).begins_with("Welcome back")).size()


## A hero carried on, seen after the begin-again: who he is, where, what is his; the file.
func _arrived(cls: String, other: String) -> void:
	await M._wait(0.6)
	var f := _file()
	var w: Dictionary = want[cls]
	var o: Dictionary = want[other]
	var d_run := _diff(w, f.get("run", {}) if f.get("run") is Dictionary else {})
	var d_other := _diff(o, f.get("heroes", {}).get(other, {}))
	var ok_hero: bool = M.hero.cls == cls and M.is_home(M.place) and M.loot.level == int(w["level"]) and _same(M.hero.talents, w.get("talents") if w.get("talents") != null else []) and _same(M.loot.words, w.get("words"))
	var ok_screen: bool = M._title == null and not M.get_tree().paused and not M.music.title_playing() and _welcomes() == 1
	_line(ok_hero and ok_screen and d_run.is_empty() and d_other.is_empty(),
		"the %s carried on: he is the hero (%s) in %s at level %d, his talents and words his own (%s); no start screen %s, going on %s, the theme off %s, welcomed %d time(s); the file's run his (differs in %s), the %s among the heroes as written (differs in %s)"
		% [cls, M.hero.cls, M.place, M.loot.level, ok_hero, M._title == null, not M.get_tree().paused, not M.music.title_playing(), _welcomes(), d_run, other, d_other])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	Save.SAVE_EACH = stage < 8
	_own()
	# (the switch off, the Mage just begun: the file as the game wrote it, beside what today's write makes of the game as it stands)
	var text0 := FileAccess.get_file_as_string(Save.PATH) if stage == 9 else ""
	var today0 := JSON.stringify({"v": Save.V, "run": Save.run_of(M), "meta": Save.meta_of(M)}) if stage == 9 else ""
	await _frames(10)
	match stage:
		0:
			# (the Warrior in play, the Warlock bought and among the heroes; his word already his, so that nothing is given between)
			M.class_words_given["warlock"] = true
			var wl := _hero("warlock", 4)
			Save.others = {}
			var wa := _hero("warrior", 3)
			want = {"warlock": wl, "warrior": wa}
			Save.others = {"warlock": wl}
			Save.write(M)
			var f := _file()
			_line(f["run"]["cls"] == "warrior" and (f.get("heroes", {}) as Dictionary).keys() == ["warlock"], "made: the Warrior in play, the Warlock among the heroes")
			stage = 1
			M.get_tree().reload_current_scene()
		1:
			var cc = await _cards()
			_line(cc.saves.has("warlock") and cc.saves.has("warrior"), "the hero page: both saved (%s)" % [cc.saves.keys()])
			await _choose(cc, "warlock")
			stage = 2
			await _press(cc, "confirm")
		2:
			await _arrived("warlock", "warrior")
			var cc = await _cards()
			await _choose(cc, "warrior")
			stage = 3
			await _press(cc, "confirm")
		3:
			await _arrived("warrior", "warlock")
			var cc = await _cards()
			await _choose(cc, "warlock")
			stage = 4
			await _press(cc, "confirm")
		4:
			await _arrived("warlock", "warrior")
			var cc = await _cards()
			await _choose(cc, "ranger")
			stage = 5
			await _press(cc, "confirm")
		5:
			await M._wait(0.8)
			var f := _file()
			var hs: Dictionary = f.get("heroes", {})
			var k: Array = hs.keys()
			k.sort()
			_line(M.hero.cls == "ranger" and M.loot.level == 1 and f.get("run") is Dictionary and f["run"]["cls"] == "ranger" and k == ["warlock", "warrior"] and _diff(want["warlock"], hs.get("warlock", {})).is_empty() and _diff(want["warrior"], hs.get("warrior", {})).is_empty(),
				"the Ranger (no save) picked: a new Ranger (level %d) in play and saved; the Warlock and the Warrior kept whole (%s)" % [M.loot.level, k])
			want["ranger"] = f["run"]
			stage = 6
			M.get_tree().reload_current_scene()
		6:
			var cc = await _cards()
			await _choose(cc, "warrior")
			await _press(cc, "over")
			var warned: bool = cc.note.begins_with("Press START OVER again") and cc.entering.is_empty()
			_line(warned, "START OVER on the Warrior once: warned (\"%s\"), no one begins" % cc.note)
			stage = 7
			await _press(cc, "over")
		7:
			await M._wait(0.8)
			var f := _file()
			var hs: Dictionary = f.get("heroes", {})
			var k: Array = hs.keys()
			k.sort()
			_line(M.hero.cls == "warrior" and M.loot.level == 1 and f["run"]["cls"] == "warrior" and int(f["run"]["level"]) == 1 and k == ["ranger", "warlock"] and _diff(want["warlock"], hs.get("warlock", {})).is_empty(),
				"START OVER again: a new Warrior (level %d), the old one gone; the Ranger and the Warlock kept (%s)" % [M.loot.level, k])
			# (the switch off from here: a Warrior saved alone)
			for p in [Save.PATH, Save.NEW, Save.BAK]:
				if FileAccess.file_exists(p):
					DirAccess.remove_absolute(p)
			Save.others = {}
			Save.SAVE_EACH = false
			_bring_back(want["warrior"])
			Save.write(M)
			stage = 8
			M.get_tree().reload_current_scene()
		8:
			var cc = await _cards()
			await _choose(cc, "mage")
			await _press(cc, "confirm")
			var warned: bool = cc.note.begins_with("Press CONFIRM again") and cc.entering.is_empty()
			_line(warned and cc.saves.is_empty(), "the switch off: the cards as today (no saves shown), a Mage over the Warrior warned first (\"%s\")" % cc.note)
			stage = 9
			await _press(cc, "confirm")
		9:
			await M._wait(0.8)
			var f := _file()
			var dk: Array = []
			if text0 != today0:
				dk = _diff(JSON.parse_string(today0)["run"], f["run"])
			_line(M.hero.cls == "mage" and f["run"]["cls"] == "mage" and not f.has("heroes") and text0 == today0,
				"the switch off: the Mage begun, the Warrior gone, today's way; the file today's, byte for byte (as today's write makes it of the game as it stands: %s, %d bytes%s)" % [text0 == today0, text0.length(), "" if dk.is_empty() else "; differing %s" % [dk]])
			for p in [Save.PATH, Save.NEW, Save.BAK]:
				if FileAccess.file_exists(p):
					DirAccess.remove_absolute(p)
			print("SAVEEACHLIVE: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " %s" % [bad]])
			M.get_tree().quit()
