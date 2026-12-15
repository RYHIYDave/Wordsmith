## THE BRAWLER'S COMBOS, A SAVE EACH, AS IN PLAY (heroes/brawler5.gd mend_save; save.gd SAVE_EACH; class_words.gd OWN_WORD_EACH):
## `--only=brawlersave_live --shop=fake --brawlercombos=1 --shots=<dir>`, the game saving for real and begun again between the steps
## (as check_save_each_live.gd). A line a case, OK or WRONG; BRAWLERSAVELIVE: N checks, M wrong.
##   a a Brawler saved before the combos (talents taken, two Charging among his words, one burned on a piece in his bag), kept among
##     the heroes, the Warrior in play: carried on from the hero page, he is mended: his talents handed back, his Charging a
##     Finisher each (none more from his own word), the piece's Charging kept; told so in town; his file marked `b5Mended`;
##   b begun again with him in play (the title's CONTINUE): not mended again;
##   c a Brawler saved before the combos, in play, who never had Charging (it went to another hero): at the title's CONTINUE his own
##     word is one Finisher, his talents handed back.
extends RefCounted

const Save := preload("res://scripts/save.gd")
const B5 := preload("res://scripts/heroes/brawler5.gd")
static var stage := 0
static var n := 0
static var bad: Array = []
var M
var h


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("BRAWLERSAVELIVE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


func _file() -> Dictionary:
	if not FileAccess.file_exists(Save.PATH):
		return {}
	var d = JSON.parse_string(FileAccess.get_file_as_string(Save.PATH))
	return d if d is Dictionary else {}


func _bring_back(run: Dictionary) -> void:
	Save.restore_run(M, run)
	M._restored = run
	M.set_class(str(run.get("cls", "warrior")), false)
	M.restore_talents(run)
	Save.restore_bought(M, run)


## A hero of `cls` at level `d`, as a save holds him (the run written as today's game writes it).
func _hero(cls: String, d: int) -> Dictionary:
	_bring_back(M.trial_run(cls, d))
	M.hero_mode = "normal"
	return JSON.parse_string(JSON.stringify(Save.run_of(M)))


## A Brawler as saved before the combos: no `b5Mended`, no `ownWord`, talents taken; `charging` copies among his words, and a piece
## in his bag with Charging burned on it if `piece`.
func _old_brawler(charging: int, piece: bool) -> Dictionary:
	var run := _hero("brawler", 8)
	run.erase("b5Mended")
	run.erase("ownWord")
	run["talents"] = ["vstiffjab", "vviperjab"]
	var w: Dictionary = run.get("words", {})
	w.erase("finisher")
	if charging > 0:
		w["charging"] = charging
	else:
		w.erase("charging")
	run["words"] = w
	if piece:
		var bag: Array = run.get("bag", [])
		bag.append({"slot": "ring", "base": "ring", "name": "Burned Ring", "rarity": "rare", "level": 8, "words": ["charging"]})
		run["bag"] = bag
	return run


func _count(w: String) -> int:
	var c := int(M.loot.words.get(w, 0))
	for side in [M.hero.loadout.front, M.hero.loadout.behind]:
		for g in side:
			for x in g:
				if x == w:
					c += 1
	return c


func _told() -> bool:
	return M.loot.msgs.filter(func(m): return str(m.get("text", "")) == B5.MENDED).size() > 0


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


func _clear() -> void:
	for p in [Save.PATH, Save.NEW, Save.BAK]:
		if FileAccess.file_exists(p):
			DirAccess.remove_absolute(p)


func run(main, hero, _d: String) -> void:
	M = main
	h = hero
	if M.shop != null:
		M.shop.owned["brawler"] = true
		preload("res://scripts/class_words.gd").sync(M.shop)
	await _frames(10)
	match stage:
		0:
			M.class_words_given["brawler"] = true
			var br := _old_brawler(2, true)
			Save.others = {}
			var wa := _hero("warrior", 3)
			Save.others = {"brawler": br}
			Save.write(M)
			var f := _file()
			_line(B5.on() and f["run"]["cls"] == "warrior" and f.get("heroes", {}).has("brawler") and not f["heroes"]["brawler"].has("b5Mended"),
				"made: the Warrior in play, a Brawler saved before the combos among the heroes (Charging x%d, a piece with Charging in his bag)" % int(br["words"]["charging"]))
			stage = 1
			M.get_tree().reload_current_scene()
		1:
			var cc = await _cards()
			await _choose(cc, "brawler")
			stage = 2
			await _press(cc, "confirm")
		2:
			await M._wait(0.8)
			var f := _file()
			var piece_kept: bool = M.loot.bag.any(func(it): return it is Dictionary and (it.get("words", []) as Array).has("charging"))
			_line(M.hero.cls == "brawler" and M.hero.talents == preload("res://scripts/talents.gd").starting("brawler"),
				"carried on from the hero page: the Brawler, his talents handed back (%s, %d points to spend)" % [M.hero.talents, preload("res://scripts/talents.gd").points(M.loot.level)])
			_line(_count("charging") == 0 and _count("finisher") == 2 and piece_kept,
				"his Charging (2) two Finisher (%d), none left among his words or moves (%d), no third from his own word; the piece's Charging kept (%s)" % [_count("finisher"), _count("charging"), piece_kept])
			_line(_told() and f.get("run", {}).get("b5Mended") == true and f.get("run", {}).get("cls") == "brawler",
				"told in town (\"%s\": %s); his file marked b5Mended (%s)" % [B5.MENDED, _told(), f.get("run", {}).get("b5Mended")])
			M.hero.talents = ["vstiffjab"]
			Save.write(M)
			stage = 3
			M.get_tree().reload_current_scene()
		3:
			await M._wait(0.4)
			M._resume()
			await M._wait(0.4)
			_line(M.hero.cls == "brawler" and M.hero.talents == ["vstiffjab"] and _count("finisher") == 2 and not _told(),
				"begun again with him in play, CONTINUE: not mended again (talents %s, Finisher %d, told %s)" % [M.hero.talents, _count("finisher"), _told()])
			_clear()
			Save.others = {}
			var br := _old_brawler(0, false)
			_bring_back(br)
			M.own_word_given = false
			M._restored = br
			Save.write(M, br)
			stage = 4
			M.get_tree().reload_current_scene()
		4:
			await M._wait(0.4)
			M._resume()
			await M._wait(0.4)
			_line(M.hero.cls == "brawler" and M.hero.talents == preload("res://scripts/talents.gd").starting("brawler") and _count("finisher") == 1 and _count("charging") == 0,
				"a Brawler saved before, in play, who never had Charging: at CONTINUE his own word one Finisher (%d), no Charging (%d), talents handed back (%s)" % [_count("finisher"), _count("charging"), M.hero.talents])
			_clear()
			print("BRAWLERSAVELIVE: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " %s" % [bad]])
			M.get_tree().quit()
