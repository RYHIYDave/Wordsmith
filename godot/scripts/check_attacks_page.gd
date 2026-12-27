## THE BAG STAYS ON THE ATTACKS PAGE (inventory_anew.gd _lay_attacks, attack_card): `--only=attackspage --part=pics,touch,turn,shop,lesson --shots=<dir> --phone=2556x1179 --safe=177,0,177,63 --touch=1`
##   pics   a new hero with one word and four pieces in his bag; his first lesson; level 6 with words on all three and a full bag; the longest there is; GEAR beside them; beside a shop
##   with nothing but a finger (each part by itself, so that they can run beside one another):
##   touch  a rune onto each attack, a weapon worn from the bag here (the hits change), a piece read, an attack tapped
##   turn   the page changed twenty times, RUNES
##   shop   beside a shop
##   lesson the first word waiting for its place
##   hands  one weapon in each hand: a piece of the bag goes into its own, on ATTACKS and on GEAR (--cls=spellslinger, assassin, gladiator)
## (the parts with a finger at --phone=1278x589 --safe=89,0,89,32: on a larger window the machine's own pointer stops at its screen's edge, and a tap further right is taken for a drag)
extends "res://scripts/check_attacks_spread.gd"


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("ATTACKSPAGE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


## (painted only for a picture: the waiting between goes many times faster unpainted; needs --fixed-fps)
func _shot(name: String) -> void:
	RenderingServer.render_loop_enabled = true
	for i in 4:
		await M.get_tree().process_frame
	await super(name)
	RenderingServer.render_loop_enabled = false


func run(main, hero, d: String) -> void:
	RenderingServer.render_loop_enabled = false
	M = main
	h = hero
	L = M.loot
	inv = M._inv
	dir = d
	dress()
	for k in ["met", "low", "quick", "slow", "evade", "flask"]:
		M.guide.set(k, true)
	for k in ["met", "trip", "life", "wheel", "after"]:
		preload("res://scripts/town_talk.gd").told(M)[k] = true
	L.cleared = 6
	await M.go_to("town", "gate")
	await M.get_tree().create_timer(3.0).timeout
	print("SCREEN ", M.get_viewport().get_visible_rect().size, " inv ", inv.position, inv.size)
	for part in M._arg("part").split(","):
		match part:
			"pics": await _pics()
			"touch": await _touches()
			"turn": await _turns()
			"shop": await _at_shop()
			"lesson": await _lesson()
			"hands": await _hands()
	print("ATTACKSPAGE DONE: %d checks, WRONG: %s" % [n, str(bad)])


func _few() -> void:
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/loot/items.json"))
	L.bag.clear()
	for k in ["greatsword:0", "helm:0", "ring:1", "boots:0"]:
		L.bag.append((_find(data, k) as Dictionary).duplicate(true))
	for s in L.gear:
		L.gear[s] = null
	L.gear["mainhand"] = (_find(data, "greatsword:0") as Dictionary).duplicate(true)
	L.gear["chest"] = (_find(data, "armor:0") as Dictionary).duplicate(true)
	L.gold = 34


func _open(pg := "attacks") -> void:
	if inv.visible:
		inv.toggle()
		await _wait(0.2)
	inv.toggle()
	await _wait(0.3)
	if inv._page != pg:
		await tab(pg)
	await _wait(0.6)


func _pics() -> void:
	h.first_levels = true
	_few()
	_state([], 2, {"power": 1})
	L.derive()
	await _open()
	await _shot("new_hero")
	await tab("gear")
	await _shot("new_hero_gear")
	L.taught = false
	_state([], 1, {"power": 1})
	L.taught = false
	await _open()
	await _shot("first_lesson")
	inv.toggle()
	h.first_levels = false
	dress()
	_state(HIS, 6, {"power": 3, "swift": 3, "fire": 3, "frost": 3, "lightning": 3, "poison": 3, "heavy": 1, "leech": 1})
	L.derive()
	await _open()
	await _shot("level6")
	await tab("gear")
	await _shot("level6_gear")
	_state(OWN, 30, {"power": 3, "swift": 3, "fire": 3})
	L.derive()
	await _open()
	await _shot("level30")
	inv.toggle()
	await _wait(0.2)
	_state(HIS, 6, {"power": 3, "swift": 3, "fire": 3, "frost": 3, "lightning": 3, "poison": 3, "heavy": 1, "leech": 1})
	L.roll_shops()
	inv.open_shop("mystic")
	await _wait(0.4)
	await tab("attacks")
	await _shot("shop")
	if inv._plates[1] != null:
		await tap(on(inv._plates[1]))
		await _shot("shop_read")
	inv.toggle()
	await _wait(0.2)


func _bag_places() -> Array:
	return inv._cells.filter(func(c): return not c["worn"]).map(func(c): return c["r"]) + inv._pouch.map(func(c): return c["r"]) + [inv._lex_r, inv._swap_r, inv._pouch_y, inv._bag_y, inv._done] + inv._tabs.map(func(t): return t["r"])


func _six() -> void:
	h.first_levels = false
	dress()
	# (the bag's best sword a better one than his)
	for it in L.bag:
		if str(it["icon"]) == "greatsword:2":
			it["mods"][0][1] = 14
			it["mods"][1][1] = 22
			it["imods"] = [["dmgMin", 14], ["dmgMax", 22]]
			it["implicit"] = ["Adds 14-22 Damage"]
	_state([], 6, {"power": 1, "swift": 1, "fire": 1, "frost": 1})
	L.derive()


## (the bag's cell with this thing in it, or {})
func _of(icon: String) -> Dictionary:
	for c in inv._cells:
		if not c["worn"] and c["item"] != null and str(c["item"]["icon"]) == icon:
			return c
	return {}


func _touches() -> void:
	_six()
	await _open()
	_line(inv._read_r.has_area() and inv._focus == 0, "ATTACKS opened: the tap's attack is read at the left, %s" % str(inv._read_r))
	# a rune onto each attack: dragged, dragged, tapped and tapped
	for i in 3:
		var w: String = ["power", "fire", "frost"][i]
		var from := Rect2()
		for c in inv._pouch:
			if c["w"] == w:
				from = c["r"]
		var to := Rect2()
		for c in inv._slots:
			if c["i"] == i and c["side"] == "front" and c["k"] == 0:
				to = c["r"]
		var was: Array = inv.hit_range(i)
		if i < 2:
			await drag(on(from), on(to))
		else:
			await tap(on(from))
			_line(inv._word == w and inv._reading() == "hand", "%s tapped: in hand, read" % w)
			await tap(on(to))
		_line(h.loadout.front[i][0] == w and inv._focus == i, "%s onto attack %d: %s, its hit %s, was %s" % [w, i + 1, str(h.loadout.front[i]), str(inv.hit_range(i)), str(was)])
		await M.get_tree().create_timer(1.3, true).timeout
	# a piece read, an attack tapped, the piece again
	await tap(on(_of("helm:2")["r"]))
	_line(not inv._picked.is_empty() and not inv._read_r.has_area(), "a helm of the bag tapped: its card is read in place of the attack's")
	await _shot("t_piece")
	await tap(on(inv._plates[1]))
	_line(inv._picked.is_empty() and inv._focus == 1 and inv._read_r.has_area(), "the second attack tapped: the attack's card is back, on that one")
	# a weapon put on, from here
	for icon in ["greatsword:2", "greatsword:0"]:
		var was: Array = [0, 1, 2].map(func(i): return inv.hit_range(i))
		await tap(on(_of(icon)["r"]))
		await _press_card("pick_do")
		await _shot("t_worn_%s" % icon.get_slice(":", 1))
		await M.get_tree().create_timer(1.6, true).timeout
		var now: Array = [0, 1, 2].map(func(i): return inv.hit_range(i))
		_line(str(L.gear["mainhand"]["icon"]) == icon and range(3).all(func(i): return was[i] != now[i]) and inv._page == "attacks", "%s worn from the bag on ATTACKS: hits %s, were %s" % [icon, str(now), str(was)])
	inv.toggle()
	await _wait(0.2)


## The page changed twenty times: nothing of the lower half moves.
func _turns() -> void:
	_six()
	await _open()
	var first := []
	var moved := 0
	for i in 20:
		await tab("gear" if i % 2 == 0 else "attacks")
		if first.is_empty():
			first = _bag_places()
		elif _bag_places() != first:
			moved += 1
	_line(inv._page == "attacks" and moved == 0, "the page changed twenty times: %d places of the tabs, the runes and the bag, moved %d times" % [first.size(), moved])
	await tap(on(inv._lex_r))
	_line(inv._lex and inv._rb_on == "game" and not inv._read_r.has_area(), "RUNES: every word he holds over the game's half, the attack's card gone")
	await tap(on(inv._lex_r))
	_line(not inv._lex and inv._read_r.has_area(), "RUNES again: the attack's card is back")
	inv.toggle()
	await _wait(0.2)


## Beside a shop: the wares are free till an attack is pressed; a piece of the bag is sold there as on GEAR.
func _at_shop() -> void:
	_six()
	L.roll_shops()
	inv.open_shop("armourer")
	await _wait(0.4)
	var first := _bag_places()
	await tab("attacks")
	_line(not inv._read_r.has_area() and _bag_places() == first, "beside a shop: his wares not covered, the lower half as on GEAR")
	await tap(on(inv._plates[2]))
	_line(inv._read_r.has_area(), "the third attack tapped there: read")
	await tap(on(inv._read_r))
	_line(not inv._read_r.has_area() and inv._shelf_pick.is_empty(), "its card tapped: put away")
	for i in 6:
		L.words[["lightning", "poison", "heavy", "leech", "twin", "vast"][i]] = 1
	await _wait(0.3)
	await tap(on(inv._swap_r))
	_line(inv._all and inv._pouch.size() == 10 and inv._cells.is_empty(), "RUNES there: his %d words where the bag was, as on GEAR" % inv._pouch.size())
	await _shot("t_shop_runes")
	await tap(on(inv._swap_r))
	_line(not inv._all and inv._cells.size() == L.BAG, "BAG: the bag is back")
	var gold: int = L.gold
	await tap(on(_of("hood:0")["r"]))
	await _press_card("pick_do")
	_line(L.gold > gold and _of("hood:0").is_empty(), "the hood sold from ATTACKS: gold %d, was %d" % [L.gold, gold])
	inv.toggle()
	await _wait(0.2)


func _lesson() -> void:
	dress()
	h.first_levels = true
	_state([], 1, {"power": 1})
	L.taught = false
	inv.toggle()
	await _wait(0.4)
	_line(inv._page == "attacks" and L.first_word_waits() and inv._coach() != "", "the first word waits: ATTACKS, %s" % inv._coach())
	await tap(on(inv._cells[0]["r"]))
	_line(inv._picked.is_empty(), "a piece of the bag tapped meanwhile: nothing")
	await drag(on(inv._pouch[0]["r"]), on(inv._cells[1]["r"]))
	_line(inv._pending.is_empty() and int(L.words.get("power", 0)) == 1, "the word carried to a piece: refused, %s" % inv._note)
	await tap(on(inv._pouch[0]["r"]))
	if inv._word == "":
		await tap(on(inv._pouch[0]["r"]))
	await tap(on(inv._slots[0]["r"]))
	_line(h.loadout.front[0][0] == "power" and not L.first_word_waits(), "tapped, and its slot tapped: %s" % str(h.loadout.front))
	inv.toggle()
	h.first_levels = false


## ONE WEAPON IN EACH HAND (heroes/six_arms.gd), WITH A FINGER, on ATTACKS and on GEAR: a piece of the bag goes into its own hand and the other keeps what it has (`--cls=spellslinger|assassin|gladiator`).
func _hands() -> void:
	const Arms := preload("res://scripts/heroes/six_arms.gd")
	M.set_class(h.cls, true)
	L.level = 12
	L.taught = true
	L.ring_lit = true
	L.bag.clear()
	var of := {}
	for it in L._lists_at(9)[1]:
		if it.get("six") is Dictionary and not of.has(str(it["kind"])):
			of[str(it["kind"])] = it
	for q in 2:
		for k in of:
			var it: Dictionary = (of[k] as Dictionary).duplicate(true)
			it["name"] = "%s %d" % [k, q]
			L.bag.append(it)
	L.derive()
	for pg in ["attacks", "gear"]:
		await _open(pg)
		for k in of:
			var i: int = range(L.bag.size()).filter(func(x): return str(L.bag[x]["kind"]) == k)[0]
			var it: Dictionary = L.bag[i]
			var hand: String = it["slot"]
			var other: String = "offhand" if hand == "mainhand" else "mainhand"
			var kept = L.gear[other]
			var cell: Array = inv._cells.filter(func(c): return not c["worn"] and is_same(c["item"], it))
			await tap(on(cell[0]["r"]))
			await _shot("hands_%s_%s_%s" % [h.cls, pg, k.to_lower().replace(" ", "_")])
			await _press_card("pick_do")
			await M.get_tree().create_timer(0.6, true).timeout
			_line(is_same(L.gear[hand], it) and is_same(L.gear[other], kept) and inv._page == pg, "%s, %s: %s tapped and put on: main hand %s, off hand %s" % [h.cls, pg.to_upper(), it["name"], L.gear["mainhand"]["name"], L.gear["offhand"]["name"]])
		inv.toggle()
		await _wait(0.3)
