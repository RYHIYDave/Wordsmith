## A HAND NOT FREE, ITS CHECKS AND PICTURES (`--only=twohandnote --touch=1 --cls=mage`; inventory.gd TWOHAND_NOTE, a look behind its
## switch that is off). His words: “There's no indicator that tells a player they can't equip an off hand while using a two-handed
## weapon”. With a staff on (both hands), the gear screen open: a shield's card as it is (switch OFF: EQUIP, as if it would go on) and
## as it would be (ON, his pick “Short stock line (Recommended)”: “Cannot equip with a two-handed weapon” in red at the card's foot,
## EQUIP grey, a press only saying the line); the bag's off-hands marked, none with a wand, all but the quiver with a bow; every
## weapon for both hands Two-Handed in its kind's line (a magic staff's card pictured).
extends RefCounted

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("TWOHANDNOTE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _wait(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _base(L, name: String):
	for p in [1, 2, 3]:
		for lst in L._lists_at(p):
			for it in lst:
				if str(it.get("base", "")) == name and int(it["rarity"]) == 0:
					return it.duplicate(true)
	return null


## A magic piece of the game's own, by its base's name.
func _magic(L, name: String):
	for p in [1, 2, 3]:
		for lst in L._lists_at(p):
			for it in lst:
				if str(it.get("base", "")) == name and int(it["rarity"]) == 1:
					return it.duplicate(true)
	return null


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


func _pick(inv, i: int) -> void:
	inv._picked = {}
	inv.queue_redraw()
	await _wait(0.2)
	await _tap(inv, _cell(inv, false, i)["r"].get_center())
	await _wait(0.3)


func _button(inv, id: String) -> bool:
	for b in inv._card_buttons:
		if b[1] == id:
			await _tap(inv, b[0].get_center())
			await _wait(0.25)
			return true
	return false


## Which of the bag's pieces are marked (by their bases).
func _marked(inv, L) -> Array:
	var out: Array = []
	for i in L.bag.size():
		if inv._hand_problem(L.bag[i]) != "":
			out.append(str(L.bag[i]["base"]))
	return out


func _wear(L, main_hand, off) -> void:
	L.gear["mainhand"] = main_hand
	L.gear["offhand"] = off
	L.derive()


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	await _wait(1.4)
	h.unhurt = true
	h.walked = 1000.0
	var L = M.loot
	L.taught = true
	L.level = 3
	M._touch.on = true
	var inv = M._inv
	var Inv = inv.get_script()
	var staff = _base(L, "Walking Staff")
	var wand = _base(L, "Twig Wand")
	var bow = _base(L, "Short Bow")
	var great = _base(L, "Iron Greatsword")
	var buckler = _base(L, "Iron Buckler")
	var focus = _base(L, "Glass Focus")
	var quiver = _base(L, "Hide Quiver")
	L.bag.clear()
	for it in [buckler, focus, quiver, wand, great, bow, _base(L, "Linen Robe")]:
		L.bag.append(it)
	_wear(L, staff, null)
	inv.toggle()
	inv._page = "gear"
	await _wait(0.5)
	# (as it is: the switch off)
	Inv.TWOHAND_NOTE = false
	await _pick(inv, 0)
	await M._snap(dir + "/twohand_before.png")
	_line(inv._pick_label() == "EQUIP" and _marked(inv, L).is_empty(), "switch off: the shield's card offers %s, nothing marked in the bag" % inv._pick_label())
	# (as it would be)
	Inv.TWOHAND_NOTE = true
	await _pick(inv, 0)
	await M._snap(dir + "/twohand_after.png")
	var why: String = inv._hand_problem(buckler)
	_line(why == "Cannot equip with a two-handed weapon", "switch on: the shield's card says \"%s\" (at its foot, in red)" % why)
	_line(inv._pick_label() == "EQUIP" and inv._pick_blocked(), "its button: %s, greyed" % inv._pick_label())
	await _button(inv, "pick_do")
	_line(L.gear["offhand"] == null and L.bag.has(buckler) and is_same(L.gear["mainhand"], staff) and inv._note == why and not inv._picked.is_empty(),
		"a press on it: nothing put on or taken off, the card stays, and it says \"%s\"" % inv._note)
	await M._snap(dir + "/twohand_pressed.png")
	# (the bag: with the staff, the shield, the focus and the quiver marked)
	inv._picked = {}
	inv._note_t = 0.0
	await _wait(0.3)
	await M._snap(dir + "/twohand_bag.png")
	var m: Array = _marked(inv, L)
	_line(m == ["Iron Buckler", "Glass Focus", "Hide Quiver"], "with a staff, marked in the bag: %s" % [m])
	# (a wand: one hand, nothing marked)
	_wear(L, wand, null)
	L.bag.erase(wand)
	L.bag.append(staff)
	await _wait(0.3)
	m = _marked(inv, L)
	_line(m.is_empty() and inv._hand_problem(buckler) == "", "with a wand: nothing marked %s" % [m])
	await M._snap(dir + "/twohand_bag_wand.png")
	# (a bow: the quiver never marked, the shield and the focus are)
	_wear(L, bow, null)
	L.bag.erase(bow)
	L.bag.append(wand)
	await _wait(0.3)
	m = _marked(inv, L)
	_line(m == ["Iron Buckler", "Glass Focus"] and inv._hand_problem(quiver) == "", "with a bow: the quiver not marked, the others are %s" % [m])
	await M._snap(dir + "/twohand_bag_bow.png")
	# (every weapon for both hands: Two-Handed in its kind's line, whatever he wears; a one-handed one as ever)
	var kinds: Array = [inv._two_handed_kind(staff), inv._two_handed_kind(great), inv._two_handed_kind(bow), inv._two_handed_kind(wand)]
	_line(kinds == ["Normal Staff - Two-Handed", "Normal Greatsword - Two-Handed", "Normal Bow - Two-Handed", ""], "kinds' lines: %s" % [kinds])
	# (a magic staff's card, a wand and a shield on: MAGIC STAFF - TWO-HANDED; EQUIP puts it on, the shield into the bag, as ever)
	var mstaff = _magic(L, "Walking Staff")
	if mstaff == null:
		mstaff = staff
	L.bag.erase(buckler)
	L.bag.erase(staff)
	L.bag.push_front(mstaff)
	_wear(L, wand, buckler)
	L.bag.erase(wand)
	await _wait(0.3)
	await _pick(inv, 0)
	await M._snap(dir + "/twohand_swap.png")
	_line(inv._two_handed_kind(mstaff).ends_with("Staff - Two-Handed") and inv._pick_label() == "EQUIP" and not inv._pick_blocked(), "the staff's card: \"%s\", EQUIP as ever" % inv._two_handed_kind(mstaff))
	await _button(inv, "pick_do")
	_line(is_same(L.gear["mainhand"], mstaff) and L.gear["offhand"] == null and L.bag.has(buckler), "EQUIP: the staff on, the shield into the bag")
	Inv.TWOHAND_NOTE = false
	_line(inv._two_handed_kind(staff) == "" and inv._hand_problem(buckler) == "", "switch off: kinds' lines and cards as before")
	Inv.TWOHAND_NOTE = true
	inv.toggle()
	Inv.TWOHAND_NOTE = false
	print("TWOHANDNOTE: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
