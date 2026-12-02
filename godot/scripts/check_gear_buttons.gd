## GEAR'S BUTTONS, ITS PICTURES (`--only=gearbuttons --touch=1`; inventory.gd GEAR_BUTTONS_LOOK, a look behind its switch that is
## off). His words, from the queue's drop box, 30 Nov 2026, 12:06: “Gear need a drop button and a compare button.  Change wear to
## equip”. With fingers, on floor 1, the gear screen open, pieces of the bag and of his gear picked by a tap and pictured:
##   a: the switch OFF, as the game is (WEAR, the one button), then ON: a piece of the bag (EQUIP, COMPARE, DROP), one he wears
##      (TAKE OFF, DROP), one at the armourer's (SELL FOR, COMPARE, DROP);
##   b: COMPARE pressed, the two cards side by side (his answer to the first pictures, 1 Dec 2026: “The compare is way too big, I
##      don’t want it to take up the whole half of the screen.  Just put the two cards next to each other.”): one piece better on
##      every line, one mixed, an empty slot, a ring beside his left and then his right one, a unique, a weapon for both hands
##      beside his weapon and off-hand, a shield while his weapon takes both hands;
##   c: DROP pressed (his answer, by pop-up: “I don’t want it to ask, just drop it.  And it stays on the floor”): a piece of the bag
##      dropped at once, no question, out of the bag and on the floor; one he wears with words burned in, taken off and on the floor
##      with its words; the two lying beyond his reach, the gear screen shut.
## THE REAL ACTIONS (Build, 2 Dec 2026): EQUIP wears it, a ring's in place of the ring its tab chose; BACK; DROP (loot.gd
## drop_piece). The labels as he picked them: none over the tapped card, EQUIPPED over his. Its own fuller check of the drop:
## check_gear_drop.gd, `--only=geardrop`.
## `--gbstage=off` pictures only the switch-off stills (a01, a01b), for setting beside the same stills of the game without this look.
extends RefCounted

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("GEARBUTTONS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _wait(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


## A piece as the game's own are (assets/loot/items.json), its lines and its numbers agreeing.
func _piece(name: String, base: String, kind: String, slot: String, rarity: int, icon: String, implicit: Array, imods: Array, lines: Array, mods: Array, extra := {}) -> Dictionary:
	var it := {"name": name, "base": base, "kind": kind, "slot": slot, "rarity": rarity, "ilvl": 6, "req": 1, "icon": icon,
		"weapon": slot == "mainhand", "hands": 0, "aps": 0, "value": 40, "mods": imods + mods, "implicit": implicit, "lines": lines,
		"affixes": lines.size(), "has": [], "props": [], "imods": imods, "vbase": 16}
	for p in mods:
		it["props"].append({"mods": [p], "lines": []})
	it.merge(extra, true)
	return it


func _pieces() -> Dictionary:
	return {
		"cap": _piece("Iron Cap", "Iron Cap", "Helmet", "helm", 0, "helm:0", ["+5 Armour"], [["armor", 5]], [], []),
		"cap2": _piece("Sturdy Iron Cap of the Ram", "Iron Cap", "Helmet", "helm", 1, "helm:1", ["+5 Armour"], [["armor", 5]], ["+6 Armour", "+4 Strength"], [["armor", 6], ["str", 4]]),
		"sword": _piece("Noxious Iron Greatsword", "Iron Greatsword", "Greatsword", "mainhand", 1, "greatsword:1", ["Adds 7-11 Damage"], [["dmgMin", 7], ["dmgMax", 11]], ["+12% Poison Damage", "+6 Strength"], [["poisonPct", 12], ["str", 6]], {"hands": 2, "aps": 1.05}),
		"sword2": _piece("Grave Bite", "Iron Greatsword", "Greatsword", "mainhand", 2, "greatsword:2", ["Adds 7-11 Damage"], [["dmgMin", 7], ["dmgMax", 11]], ["Adds 2-4 Damage", "+8% Attack Speed", "+3 Strength", "+10 Max Life"], [["dmgMin", 2], ["dmgMax", 4], ["atkSpeed", 8], ["str", 3], ["maxLife", 10]], {"hands": 2, "aps": 1.05}),
		"greaves": _piece("Iron Greaves of the Hare", "Iron Greaves", "Boots", "boots", 1, "boots:1", ["+3 Armour"], [["armor", 3]], ["+5 Dexterity"], [["dex", 5]]),
		"jasper": _piece("Jasper Ring", "Jasper Ring", "Ring", "ring", 0, "ring:0", ["+5 Max Life"], [["maxLife", 5]], [], []),
		"circle": _piece("Bitter Circle", "Azurite Ring", "Ring", "ring", 2, "ring:2", ["+0.4% Cooldown Recovery"], [["maxMana", 4]], ["+13 Max Life", "+6% Lightning Damage", "+8% Gold Find"], [["maxLife", 13], ["lightPct", 6], ["goldFind", 8]]),
		"ring": _piece("Barbed Jasper Ring of the Hare", "Jasper Ring", "Ring", "ring", 1, "ring:1", ["+5 Max Life"], [["maxLife", 5]], ["Adds 1-2 Damage", "+3 Dexterity"], [["dmgMin", 1], ["dmgMax", 2], ["dex", 3]]),
		"wand": _piece("Smoky Twig Wand", "Twig Wand", "Wand", "mainhand", 1, "wand:1", ["Adds 4-6 Damage", "+2% Critical Chance"], [["dmgMin", 4], ["dmgMax", 6], ["critChance", 2]], ["+10% Fire Damage"], [["firePct", 10]], {"hands": 1, "aps": 1.5}),
		"buckler": _piece("Iron Buckler", "Iron Buckler", "Shield", "offhand", 0, "shield:0", ["+7 Armour", "+5 Max Life"], [["armor", 7], ["maxLife", 5]], [], []),
		"great": _piece("Iron Greatsword", "Iron Greatsword", "Greatsword", "mainhand", 0, "greatsword:0", ["Adds 7-11 Damage"], [["dmgMin", 7], ["dmgMax", 11]], [], [], {"hands": 2, "aps": 1.05}),
	}


func _tap(inv, p: Vector2) -> void:
	for down in [true, false]:
		var ev := InputEventMouseButton.new()
		ev.button_index = MOUSE_BUTTON_LEFT
		ev.pressed = down
		ev.position = inv._to_screen(p)
		inv._gui_input(ev)
		await M.get_tree().process_frame


func _cell(inv, worn: bool, where) -> Dictionary:
	for c in inv._cells:
		if bool(c["worn"]) == worn and typeof(c["where"]) == typeof(where) and c["where"] == where:
			return c
	return {"r": Rect2()}


## A button of the card or of a view, by what it does: tapped. False when it is not there.
func _button(inv, id: String) -> bool:
	for b in inv._card_buttons:
		if b[1] == id:
			await _tap(inv, b[0].get_center())
			await _wait(0.25)
			return true
	return false


## Whether `it` lies on the floor (the very piece, not a copy).
func _lying(L, it: Dictionary) -> bool:
	for d in L._drops:
		if d["kind"] == "gear" and is_same(d["item"], it):
			return true
	return false


func _labels(inv) -> Array:
	return inv._card_buttons.map(func(b): return b[1])


## His gear and his bag as the pictures want them: `worn` slot by slot, `bag` in order; everything else off.
func _dress(worn: Dictionary, bag: Array) -> void:
	var L = M.loot
	for s in L.EQUIP:
		L.gear[s] = worn.get(s)
	L.bag.clear()
	for it in bag:
		L.bag.append(it)
	L.derive()


## A piece tapped (of the bag: its index; of his gear: its slot), and pictured.
func _pick(inv, worn: bool, where, shot: String) -> bool:
	inv._picked = {}
	inv.queue_redraw()
	await _wait(0.2)
	var c := _cell(inv, worn, where)
	if not c["r"].has_area():
		return false
	await _tap(inv, c["r"].get_center())
	await _wait(0.3)
	if shot != "":
		await M._snap(shot)
	return not inv._picked.is_empty()


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	await _wait(1.4)
	h.unhurt = true
	# (no lesson in moving over the pictures)
	h.walked = 1000.0
	var L = M.loot
	L.taught = true
	L.level = 8
	M._touch.on = true
	var inv = M._inv
	var P := _pieces()
	_dress({"helm": P["cap"], "mainhand": P["sword"], "ring1": P["jasper"], "ring2": P["circle"]},
		[P["cap2"], P["sword2"], P["greaves"], P["ring"]])
	inv.toggle()
	inv._page = "gear"
	await _wait(0.5)
	# (a: the card and its buttons; first with the switch off, as the game was)
	inv.get_script().GEAR_BUTTONS_LOOK = false
	var ok: bool = await _pick(inv, false, 0, dir + "/a01_off_today_wear.png")
	_line(ok and inv._pick_label() == "WEAR" and _labels(inv) == ["pick_do"], "switch off: a piece of the bag picked, its one button %s" % inv._pick_label())
	ok = await _pick(inv, true, "helm", dir + "/a01b_off_today_take_off.png")
	_line(ok and inv._pick_label() == "TAKE OFF" and _labels(inv) == ["pick_do"], "switch off: a piece he wears picked, its one button %s" % inv._pick_label())
	if M._arg("gbstage") == "off":
		print("GEARBUTTONS: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
		return
	inv.get_script().GEAR_BUTTONS_LOOK = true
	ok = await _pick(inv, false, 0, dir + "/a02_bag_piece_equip_compare_drop.png")
	_line(ok and inv._pick_label() == "EQUIP" and _labels(inv) == ["pick_do", "gb_compare", "gb_drop"], "switch on: a piece of the bag picked: %s, COMPARE, DROP" % inv._pick_label())
	ok = await _pick(inv, true, "helm", dir + "/a03_worn_piece_take_off_drop.png")
	_line(ok and inv._pick_label() == "TAKE OFF" and _labels(inv) == ["pick_do", "gb_drop"], "switch on: a piece he wears picked: TAKE OFF, DROP")
	# (b: COMPARE)
	ok = await _pick(inv, false, 0, "")
	await _button(inv, "gb_compare")
	await M._snap(dir + "/b01_compare_better_on_every_line.png")
	_line(inv._gb_view == "compare" and _labels(inv) == ["pick_do", "gb_back", "gb_drop"], "COMPARE tapped: the helm's card beside his own's; EQUIP, BACK, DROP under it")
	await _button(inv, "gb_back")
	_line(inv._gb_view == "" and not inv._picked.is_empty(), "BACK: the card again")
	await M._snap(dir + "/b01b_back_to_the_card.png")
	ok = await _pick(inv, false, 1, "")
	await _button(inv, "gb_compare")
	await M._snap(dir + "/b02_compare_mixed.png")
	ok = await _pick(inv, false, 2, "")
	await _button(inv, "gb_compare")
	await M._snap(dir + "/b03_compare_empty_slot.png")
	ok = await _pick(inv, false, 3, "")
	await _button(inv, "gb_compare")
	await M._snap(dir + "/b04_compare_ring_beside_the_left.png")
	_line(inv._gb_ring == "ring1" and _labels(inv).has("gb_ring2"), "a ring: first beside the one EQUIP would replace (%s), the other by its tab" % inv._gb_ring)
	await _button(inv, "gb_ring2")
	await M._snap(dir + "/b05_compare_ring_beside_the_right.png")
	_line(inv._gb_ring == "ring2", "RIGHT RING tapped: beside the right one")
	# (EQUIP follows the tab: the ring in place of his right one, which goes into the bag)
	await _button(inv, "pick_do")
	_line(is_same(L.gear["ring2"], P["ring"]) and is_same(L.gear["ring1"], P["jasper"]) and L.bag.has(P["circle"]),
		"EQUIP with RIGHT RING chosen: on in place of his right ring, the left kept, the right one into the bag")
	# (a unique: what only it does)
	var uq = L.unique_piece("brokenshackles")
	if uq != null:
		_dress({"helm": P["cap"], "mainhand": P["sword"], "boots": P["greaves"]}, [uq])
		await _wait(0.2)
		await _pick(inv, false, 0, "")
		await _button(inv, "gb_compare")
		await M._snap(dir + "/b06_compare_a_unique.png")
	# (a weapon for both hands beside a wand and a buckler)
	_dress({"helm": P["cap"], "mainhand": P["wand"], "offhand": P["buckler"]}, [P["great"]])
	await _wait(0.2)
	await _pick(inv, false, 0, "")
	await _button(inv, "gb_compare")
	await M._snap(dir + "/b07_compare_both_hands.png")
	_line(inv._gb_worn(P["great"])["pieces"].size() == 2, "a weapon for both hands: beside his weapon and his off-hand both")
	# (a shield while his weapon takes both hands)
	_dress({"helm": P["cap"], "mainhand": P["great"]}, [P["buckler"]])
	await _wait(0.2)
	await _pick(inv, false, 0, "")
	await _button(inv, "gb_compare")
	await M._snap(dir + "/b09_compare_shield_weapon_takes_both_hands.png")
	_line(inv._gb_worn(P["buckler"]).has("note"), "a shield while his weapon takes both hands: Nothing on, and why")
	# (a: at the armourer's)
	_dress({"helm": P["cap"], "mainhand": P["sword"], "ring1": P["jasper"], "ring2": P["circle"]}, [P["cap2"], P["sword2"], P["greaves"], P["ring"]])
	inv.toggle()
	await _wait(0.2)
	inv.open_shop("armourer")
	await _wait(0.4)
	ok = await _pick(inv, false, 1, dir + "/a04_at_the_armourer_sell_compare_drop.png")
	_line(ok and inv._pick_label().begins_with("SELL FOR") and _labels(inv).has("gb_compare"), "at the armourer's: %s, COMPARE, DROP" % inv._pick_label())
	await _button(inv, "gb_compare")
	await M._snap(dir + "/b08_compare_at_the_armourer.png")
	inv.toggle()
	inv.shop = ""
	await _wait(0.3)
	# (c: DROP: at once, no question, onto the floor where he stands)
	inv.toggle()
	inv._page = "gear"
	await _wait(0.4)
	var before: int = L.bag.size()
	var gone: Dictionary = L.bag[1]
	await _pick(inv, false, 1, dir + "/c00_before_drop.png")
	await _button(inv, "gb_drop")
	await M._snap(dir + "/c01_dropped_at_once.png")
	_line(L.bag.size() == before - 1 and not L.bag.has(gone) and _lying(L, gone) and inv._picked.is_empty() and not _labels(inv).has("gb_back"),
		"DROP tapped: dropped at once, no question: out of the bag (%d to %d), on the floor" % [before, L.bag.size()])
	# (one he wears, with two words burned in: taken off and dropped, its words with it)
	var sw: Dictionary = L.gear["mainhand"]
	sw["imbues"] = [{"word": "fire", "lines": ["+4-7 Fire Damage"], "stats": ["fireMin"], "mods": []}, {"word": "swift", "lines": ["+5% Attack Speed"], "stats": ["atkSpeed"], "mods": []}]
	await _pick(inv, true, "mainhand", "")
	await _button(inv, "gb_drop")
	await M._snap(dir + "/c03_dropped_worn_with_words.png")
	_line(L.gear["mainhand"] == null and _lying(L, sw) and sw.get("imbues", []).size() == 2 and L.bag.size() == before - 1,
		"DROP on one he wears: off him and on the floor, not into the bag, its two words in it")
	inv.toggle()
	await _wait(1.0)
	var far := true
	for d in L._drops:
		if d["kind"] == "gear" and (is_same(d["item"], gone) or is_same(d["item"], sw)):
			far = far and (d["at"] as Vector2).distance_to(h.world) > L.GEAR_TAKE
	await M._snap(dir + "/c05_lying_on_the_floor.png")
	_line(far and _lying(L, gone) and _lying(L, sw), "the two lie beyond his reach, not taken straight back up")
	print("GEARBUTTONS: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
