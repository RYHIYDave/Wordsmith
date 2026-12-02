## GEAR'S DROP, THE REAL THING (`--only=geardrop --touch=1 --phone=1266x585`; inventory.gd GEAR_BUTTONS_LOOK, loot.gd drop_piece).
## His words, 1 Dec 2026: “I’m staring at a unique ring on the ground that I can’t pick up because my inventory is full.  And if I
## leave and come back the entire level resets.”; his answer, by pop-up: “I don’t want it to ask, just drop it.  And it stays on the
## floor”. With fingers, on floor 1 and then in town, every press a tap on the screen:
##   1-4: a full bag and a unique ring at his feet he cannot take up; a piece with words burned in dropped at once from the bag, no
##        question; the screen shut, the ring taken up, the piece lying beyond his reach with its words in it; walked onto with the
##        bag full again, it stays; with room, walked onto, it is his again, its words still in it;
##   5:   a ring he wears dropped (off him and on the floor, not into the bag; his life the less for it);
##   6:   COMPARE with rings: an empty ring slot, Nothing on; the left one's tab, EQUIPPED, and EQUIP in place of the left;
##   7:   with a mouse (no fingers): the right button picks a piece, its DROP clicked;
##   8:   in town: dropped on the town's floor, picked up again by walking onto it;
##   9:   saved and read back around a drop: what is saved is his gear and his bag, the piece dropped in neither; the place come into
##        again, nothing lies there: floor loot is not saved, and is gone with the place.
## A line a thing; then the sum, GEARDROP.
extends RefCounted

const Save := preload("res://scripts/save.gd")

var M
var h
var L
var inv
var n := 0
var bad: Array = []
var dir := ""


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("GEARDROP %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _wait(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _click(p: Vector2, button := MOUSE_BUTTON_LEFT) -> void:
	for down in [true, false]:
		var ev := InputEventMouseButton.new()
		ev.button_index = button
		ev.pressed = down
		ev.position = inv._to_screen(p)
		inv._gui_input(ev)
		await M.get_tree().process_frame


func _cell(worn: bool, where) -> Dictionary:
	for c in inv._cells:
		if bool(c["worn"]) == worn and typeof(c["where"]) == typeof(where) and c["where"] == where:
			return c
	return {"r": Rect2()}


## A piece tapped (of the bag: its place; of his gear: its slot); `button` the mouse's right one for a pointer's pick.
func _pick(worn: bool, where, button := MOUSE_BUTTON_LEFT) -> bool:
	inv._picked = {}
	inv.queue_redraw()
	await _wait(0.2)
	var c := _cell(worn, where)
	if not c["r"].has_area():
		return false
	await _click(c["r"].get_center(), button)
	await _wait(0.3)
	return not inv._picked.is_empty()


## A button of the card, by what it does: tapped. False when it is not there.
func _button(id: String) -> bool:
	for b in inv._card_buttons:
		if b[1] == id:
			await _click(b[0].get_center())
			await _wait(0.25)
			return true
	return false


## Where this very piece lies in the bag, or -1.
func _at(it: Dictionary) -> int:
	for i in L.bag.size():
		if is_same(L.bag[i], it):
			return i
	return -1


func _labels() -> Array:
	return inv._card_buttons.map(func(b): return b[1])


## The floor's drop that is this very piece, or {}.
func _lying(it: Dictionary) -> Dictionary:
	for d in L._drops:
		if d["kind"] == "gear" and is_same(d["item"], it):
			return d
	return {}


func _open() -> void:
	if not inv.visible:
		inv.toggle()
	inv._page = "gear"
	await _wait(0.4)


func _close() -> void:
	if inv.visible:
		inv.toggle()
	await _wait(0.2)


func _names(a: Array) -> Array:
	return a.map(func(it): return str(it["name"]) if it is Dictionary else "-")


## Twenty-four pieces of the game's own, each a name of its own (no two alike, so that each can be told in the save).
func _full_bag(skip: Array) -> Array:
	var out: Array = []
	var seen := {}
	for s in skip:
		seen[str(s["name"])] = true
	for k in ["1", "2", "3", "4", "0"]:
		for it in L._pools.get(k, []):
			if out.size() >= L.BAG:
				return out
			if not seen.has(str(it["name"])) and int(it.get("rarity", 0)) < 3:
				seen[str(it["name"])] = true
				out.append(it.duplicate(true))
	return out


func _ring(name: String, life: int) -> Dictionary:
	return {"name": name, "base": "Jasper Ring", "kind": "Ring", "slot": "ring", "rarity": 1, "ilvl": 6, "req": 1, "icon": "ring:1",
		"weapon": false, "hands": 0, "aps": 0, "value": 40, "mods": [["maxLife", life]], "implicit": [], "lines": ["+%d Max Life" % life],
		"affixes": 1, "has": [], "props": [{"mods": [["maxLife", life]], "lines": []}], "imods": [], "vbase": 16}


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	L = M.loot
	inv = M._inv
	await _wait(1.4)
	h.unhurt = true
	h.walked = 1000.0
	L.taught = true
	L.level = 8
	M._touch.on = true
	inv.get_script().GEAR_BUTTONS_LOOK = true
	var left := _ring("Jasper Ring of the Hare", 6)
	var right := _ring("Coral Ring of the Whale", 13)
	L.gear["ring1"] = left
	L.gear["ring2"] = right
	var uq = L.unique_piece("alloyband")
	if uq == null:
		_line(false, "the unique ring The Alloy Band to lay at his feet")
		return
	L.bag.clear()
	for it in _full_bag([left, right, uq]):
		L.bag.append(it)
	var worded: Dictionary = L.bag[5]
	worded["imbues"] = [{"word": "fire", "lines": ["+4-7 Fire Damage"], "stats": ["fireMin"], "mods": []}, {"word": "swift", "lines": ["+5% Attack Speed"], "stats": ["atkSpeed"], "mods": []}]
	# (every other slot of his filled too, so that nothing walked onto is worn at once in an empty one: loot.gd _take_item)
	for s in L.EQUIP:
		if L.gear[s] == null and not (s == "offhand" and L._two_handed()):
			for k in ["1", "2", "0"]:
				for it in L._pools.get(k, []):
					if L.gear[s] == null and str(it["slot"]) == s and int(it.get("rarity", 0)) < 3:
						L.gear[s] = it.duplicate(true)
	L.derive()
	# (1: the bag full, the unique ring at his feet)
	L._drop("gear", h.world + Vector2(0.25, 0.15), uq["icon"], {"item": uq})
	await _wait(1.2)
	await M._snap(dir + "/g01_full_bag_unique_ring_at_his_feet.png")
	_line(L.bag.size() == L.BAG and not _lying(uq).is_empty() and not L.bag.has(uq),
		"his bag full (%d of %d), both rings on him, the unique ring (%s) at his feet stays on the floor" % [L.bag.size(), L.BAG, uq["name"]])
	# (2: a piece with words in it dropped from the bag, at once)
	await _open()
	var ok := await _pick(false, 5)
	await M._snap(dir + "/g02_the_card_equip_compare_drop.png")
	_line(ok and inv._pick_label() == "EQUIP" and _labels() == ["pick_do", "gb_compare", "gb_drop"], "a piece of the bag tapped: EQUIP, COMPARE, DROP")
	await _button("gb_drop")
	await M._snap(dir + "/g03_dropped_at_once.png")
	var dw := _lying(worded)
	_line(L.bag.size() == L.BAG - 1 and not L.bag.has(worded) and not dw.is_empty() and inv._picked.is_empty() and inv._note.ends_with("dropped"),
		"DROP tapped: no question, out of the bag (%d), on the floor; it says \"%s\"" % [L.bag.size(), inv._note])
	# (3: the screen shut: the ring taken up, the piece left lying beyond his reach, its words in it)
	await _close()
	await _wait(1.0)
	dw = _lying(worded)
	var far: float = (dw["at"] as Vector2).distance_to(h.world) if not dw.is_empty() else 0.0
	await M._snap(dir + "/g04_ring_taken_piece_on_the_floor.png")
	_line(L.bag.has(uq) and _lying(uq).is_empty() and L.bag.size() == L.BAG, "the unique ring taken up into the bag (%d of %d)" % [L.bag.size(), L.BAG])
	_line(not dw.is_empty() and far > L.GEAR_TAKE and far < L.GEAR_TAKE + 1.2 and worded.get("imbues", []).size() == 2,
		"the piece dropped lies %.2f tiles off (his reach %.1f), not taken back; its two words still in it" % [far, L.GEAR_TAKE])
	# (4: walked onto with the bag full: it stays; with room: his again)
	h.world = dw["at"]
	await _wait(0.8)
	_line(not _lying(worded).is_empty() and not L.bag.has(worded), "walked onto with his bag full: it stays on the floor")
	h.world = dw["at"] + Vector2(-2.5, 0.0) if L.map.walkable(floori(dw["at"].x - 2.5), floori(dw["at"].y)) else dw["at"] + Vector2(0.0, -2.5)
	await _wait(0.5)
	await _open()
	await _pick(false, 0)
	await _button("gb_drop")
	await _close()
	h.world = dw["at"]
	await _wait(0.8)
	_line(L.bag.has(worded) and _lying(worded).is_empty() and worded.get("imbues", []).size() == 2,
		"another dropped to make room, walked onto again: his again (%d in the bag), its two words in it" % L.bag.size())
	# (5: a ring he wears dropped)
	await _wait(1.5)
	var life0: float = h.max_life
	var bag0: int = L.bag.size()
	await _open()
	ok = await _pick(true, "ring2")
	await M._snap(dir + "/g05_a_worn_ring_take_off_drop.png")
	_line(ok and inv._pick_label() == "TAKE OFF" and _labels() == ["pick_do", "gb_drop"], "a ring he wears tapped: TAKE OFF, DROP")
	await _button("gb_drop")
	_line(L.gear["ring2"] == null and not _lying(right).is_empty() and L.bag.size() == bag0 and h.max_life < life0,
		"DROP on it: off him and on the floor, not into the bag (%d); his life %.0f to %.0f" % [L.bag.size(), life0, h.max_life])
	# (6: COMPARE with rings: the empty one first, Nothing on; the left one's tab, EQUIPPED; EQUIP in place of the left)
	var ui := _at(uq)
	ok = await _pick(false, ui)
	await _button("gb_compare")
	await M._snap(dir + "/g06_compare_ring_nothing_on.png")
	_line(inv._gb_view == "compare" and inv._gb_ring == "ring2" and inv._gb_worn(uq)["pieces"].is_empty(), "COMPARE on the unique ring: beside his empty right ring, Nothing on")
	await _button("gb_ring1")
	await M._snap(dir + "/g07_compare_ring_left_equipped.png")
	_line(inv._gb_ring == "ring1" and inv._gb_worn(uq)["pieces"] == [left], "LEFT RING tapped: beside his left ring, EQUIPPED")
	await _button("pick_do")
	_line(is_same(L.gear["ring1"], uq) and L.gear["ring2"] == null and L.bag.has(left) and not L.bag.has(uq),
		"EQUIP: on in place of his left ring, as its tab chose (the right left empty), the left into the bag")
	await _close()
	# (7: with a mouse: the right button picks, DROP clicked)
	M._touch.on = false
	await _open()
	var mp: Dictionary = L.bag[1]
	ok = await _pick(false, 1, MOUSE_BUTTON_RIGHT)
	await M._snap(dir + "/g08_mouse_right_button_picks.png")
	_line(ok and _labels() == ["pick_do", "gb_compare", "gb_drop"], "with a mouse: the right button on a piece picks it, EQUIP, COMPARE, DROP")
	await _button("gb_drop")
	_line(not L.bag.has(mp) and not _lying(mp).is_empty(), "DROP clicked with the mouse: dropped")
	await _close()
	M._touch.on = true
	# (8: in town)
	await M.go_to("town", "gate")
	await _wait(3.0)
	h.unhurt = true
	await _open()
	var tp: Dictionary = L.bag[2]
	var tok := await _pick(false, 2)
	_line(tok and _labels() == ["pick_do", "gb_compare", "gb_drop"], "in town, his gear screen: a piece tapped, EQUIP, COMPARE, DROP")
	await _button("gb_drop")
	await _close()
	await _wait(0.8)
	var td := _lying(tp)
	var tfar: float = (td["at"] as Vector2).distance_to(h.world) if not td.is_empty() else 0.0
	await M._snap(dir + "/g09_dropped_in_town.png")
	_line(M.place == "town" and not td.is_empty() and L.map.walkable(floori(td["at"].x), floori(td["at"].y)) and tfar > L.GEAR_TAKE,
		"in town: dropped on the town's floor %.2f tiles off, not taken back" % tfar)
	if not td.is_empty():
		h.world = td["at"]
	await _wait(0.8)
	_line(_at(tp) >= 0 and _lying(tp).is_empty(), "in town, walked onto: his again")
	# (9: saved and read back around a drop)
	await _open()
	var sp: Dictionary = L.bag[3]
	await _pick(false, 3)
	await _button("gb_drop")
	await _close()
	await _wait(0.3)
	var bag_names := _names(L.bag)
	var gear_names := {}
	for s in L.gear:
		gear_names[s] = str(L.gear[s]["name"]) if L.gear[s] != null else "-"
	M.saving = true
	var wrote: bool = M.save_now()
	M.saving = false
	var file := Save.read()
	var run: Dictionary = file.get("run", {})
	var fbag: Array = _names(run.get("bag", []))
	_line(wrote and fbag == bag_names and not fbag.has(str(sp["name"])) and not _lying(sp).is_empty(),
		"saved with a piece just dropped (%s): his bag as it is (%d pieces), the piece dropped not in it nor on him" % [sp["name"], fbag.size()])
	Save.restore_run(M, run)
	var back := {}
	for s in L.gear:
		back[s] = str(L.gear[s]["name"]) if L.gear[s] != null else "-"
	var wb: Dictionary = {}
	for it in L.bag:
		if str(it["name"]) == str(worded["name"]):
			wb = it
	_line(_names(L.bag) == bag_names and back == gear_names and wb.get("imbues", []).size() == 2,
		"read back: the same bag (%d) and gear, the piece with words still holding its two" % L.bag.size())
	await M.go_to("town", "gate")
	await _wait(0.6)
	_line(L._drops.filter(func(x): return x["kind"] == "gear").is_empty() and not L.bag.map(func(it): return str(it["name"])).has(str(sp["name"])),
		"the place come into again: nothing lies there; floor loot is not saved, the piece dropped is gone with the place")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(Save.PATH))
	print("GEARDROP: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
