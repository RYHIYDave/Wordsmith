## FRIDAY'S TWO MENDS, AS A PLAYER MEETS THEM (`--only=fridaymends --cls=brawler --touch=1 --phone=1266x585`; main.gd sends it here):
## every press a finger's own touch at the place the button is drawn at, none of the page's functions called.
##   THE BUTTONS: every name the gear screen's pages put among their buttons reaches a line of `_press` (read from the scripts).
##   THE STRANGER'S CARDS: CARDS opens, a hand picked, HAND IN: its cards gone, its piece in the bag; the bag full, or no pair: why;
##   shut and opened again, nothing twice; GAMBLE again, and a throw.
##   THE RECORD STONE and the bag's head name the Brawler BRAWLER.
## A line a step (OK or WRONG), pictures; the sum, FRIDAYMENDS.
extends RefCounted

const RoyalCards := preload("res://scripts/act3/royal_cards.gd")
const Words := preload("res://scripts/words.gd")

var M
var I
var dir := ""
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("FRIDAYMENDS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


## A finger down and up at `p`, picture pixels, sent in as the phone sends it.
func _touch(p: Vector2) -> void:
	for down in [true, false]:
		var e := InputEventScreenTouch.new()
		e.index = 0
		e.position = M.get_viewport().get_final_transform() * p
		e.pressed = down
		Input.parse_input_event(e)
		for i in 4:
			await M.get_tree().process_frame
	await M._wait(0.25)


## A button of the gear screen touched at its middle; false where the page has none of that name.
func _tap(action: String, arg = null) -> bool:
	for x in I._hits:
		if x[1] == action and (arg == null or x[2] == arg):
			await _touch(I.get_global_transform_with_canvas() * I._to_screen((x[0] as Rect2).get_center()))
			return true
	return false


func _has(action: String) -> bool:
	return I._hits.any(func(x): return x[1] == action)


func _shut() -> void:
	await _touch(I.get_global_transform_with_canvas() * I._to_screen((I._done as Rect2).get_center()))


## Beside a place of the town's, and its button touched (hud.gd _use_button).
func _use(kind: String) -> void:
	for s in M.town.data["stations"]:
		if str(s["kind"]) == kind:
			M.hero.world = M._spot_near(Vector2(s["x"], s["y"]), 1.2, M.hero.world)
	await M._wait(0.6)
	await _touch((M._hud._use_button as Rect2).get_center() * 2.0 + M._hud.position)


## Every name put among the buttons, and whether `_press` has a line for it.
func _names() -> void:
	var src := FileAccess.get_file_as_string("res://scripts/inventory.gd")
	var body := src.substr(src.find("\nfunc _press(action"))
	body = body.substr(0, body.find("\nfunc ", 5))
	var arms := {}
	var word := RegEx.create_from_string("\"([a-z0-9_]+)\"")
	for l in body.split("\n"):
		if l.begins_with("\t\t\"") and l.strip_edges().ends_with(":"):
			for m in word.search_all(l):
				arms[m.get_string(1)] = true
	var names := {}
	for f in ["inventory", "meld_stone"]:
		var text := FileAccess.get_file_as_string("res://scripts/%s.gd" % f)
		for p in ["hits\\.append\\(\\[.*?, \"([a-z0-9_]+)\"", "_svc_button\\(.*, \"([a-z0-9_]+)\", ", "_button\\(Rect2.*, \"([a-z0-9_]+)\", "]:
			for m in RegEx.create_from_string(p).search_all(text):
				names[m.get_string(1)] = true
	for k in ["buy", "buyback"]:
		names[k] = true
	var dead: Array = names.keys().filter(func(k): return not arms.has(k))
	_line(names.size() > 30 and dead.is_empty(), "%d names among the pages' buttons, those a press does nothing on: %s" % [names.size(), dead])


func run(main, hero, to: String) -> void:
	M = main
	I = M._inv
	dir = to
	var loot = M.loot
	_names()
	loot.taught = true
	loot.ring_lit = true
	loot.quest = ""
	loot.furnace = "done"
	loot.meld_ask = true
	loot.level = 20
	loot.derive()
	hero.walked = 500.0
	M.last_floor = 5
	loot.cleared = 4
	await M.go_to("town", "gate")
	await M._wait(1.0)
	loot.bag.clear()
	loot.gold = 5000
	loot.cards = {"queen": 2, "king": 1}

	# --- THE STRANGER'S CARDS
	# (with cards held, the first press of his button is his quest's, THE ROYAL COURT; the next opens his page)
	await _use("stranger")
	if not I.visible:
		await _use("stranger")
	_line(I.visible and I.svc == "stranger" and _has("gm_tab") and not I.gm_cards, "the stranger's page open on his throws, CARDS at its top")
	await _tap("gm_tab")
	await M._snap(dir + "/f01_cards.png")
	_line(I.gm_cards and _has("cd_hand"), "CARDS touched: his cards page (%s)" % I.gm_cards)
	await _tap("cd_hand")
	await M._snap(dir + "/f02_picked.png")
	_line(I.cd_pick == "hand:pair:queen:" and _has("cd_in"), "the pair touched: picked ('%s'), HAND IN there: %s" % [I.cd_pick, _has("cd_in")])
	await _tap("cd_in")
	await M._snap(dir + "/f03_paid.png")
	var pays: Dictionary = RoyalCards.hand_pays({"kind": "pair", "main": "queen"})
	_line(loot.cards == {"king": 1} and loot.bag.size() == int(pays["n"]) and loot.bag.all(func(it): return int(it["rarity"]) == int(pays["rarity"])),
		"HAND IN touched: cards left %s, in the bag %s" % [loot.cards, loot.bag.map(func(it): return it["name"])])
	# (one card is no hand: the page says so, and has no hand to touch)
	_line(I.gm_cards and not _has("cd_hand") and not _has("cd_in"), "one King left: no hand to pick, the page says what the least is (f03)")
	# (the bag full: picked, but not handed in, and why)
	var had: Array = loot.bag.duplicate()
	while loot.bag.size() < loot.BAG:
		loot.bag.append((loot.royal["pieces"]["5"]["2"][0] as Dictionary).duplicate(true))
	loot.cards = {"king": 2}
	await M._wait(0.2)
	await _tap("cd_hand")
	await _tap("cd_in")
	await M._snap(dir + "/f04_full.png")
	_line(I._note == "Your bag is full" and loot.cards == {"king": 2} and loot.bag.size() == loot.BAG, "a pair of Kings, the bag full: '%s', the cards still his (%s)" % [I._note, loot.cards])
	loot.bag = had
	loot.cards = {"king": 1}
	# (shut and opened again: nothing twice)
	await _shut()
	var shut: bool = not I.visible
	await _use("stranger")
	var first: bool = I.visible and not I.gm_cards
	await _tap("gm_tab")
	_line(shut and first and I.gm_cards and not _has("cd_in") and loot.cards == {"king": 1} and loot.bag.size() == int(pays["n"]), "shut, opened again, CARDS again: %d in the bag, cards %s" % [loot.bag.size(), loot.cards])
	# (back to his throws, and one made)
	await _tap("gm_tab")
	var back: bool = not I.gm_cards and _has("gm_kind")
	var gold: int = loot.gold
	await _tap("gm_kind", 0)
	var cost: int = loot.gamble_price(0)
	await _tap("gm_throw")
	await M._snap(dir + "/f05_gamble.png")
	_line(back and loot.gold == gold - cost and loot.bag.size() == int(pays["n"]) + 1, "GAMBLE touched: his throws again; one thrown for: %d gold paid (%d), %d in the bag" % [gold - loot.gold, cost, loot.bag.size()])
	await _shut()

	# --- THE RECORD STONE
	M.open_endless(20)
	M.endless = 12
	M.delve_best_by = {"brawler": {"depth": 3, "endless": 22}, "mage": {"depth": 2, "endless": 19}}
	M.go_to("rim", "start")
	await M._wait(2.5)
	await _use("record")
	await M._snap(dir + "/f06_stone.png")
	var name := str(I.CLASS_NAME["brawler"])
	_line(I.visible and I.svc == "record" and name == Words.data()["classes"]["brawler"]["name"], "the record stone touched: its page, the Brawler's row %s, his name in the bag's head the same" % name.to_upper())
	print("FRIDAYMENDS: %d steps, %d right%s" % [n, n - bad.size(), "" if bad.is_empty() else "; NOT: " + str(bad)])
