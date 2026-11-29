## A PHONE'S NOTCH AND ROUNDED CORNERS (main.gd safe_insets, place_safe): `--only=safe --safe=L,T,R,B` (screen pixels, as a phone
## gives them). The HUD, the small map and the gear screen stand within the safe part; presses on the flask, the INVENTORY
## button and the pause button still land where they are now drawn, and not where they were; pictures of the HUD and the gear
## screen. With `--upright=1` too, a phone held upright.
extends RefCounted

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("SAFE %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _wait(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	M.go_to("floor1", "start")
	await _wait(1.6)
	h.unhurt = true
	h.walked = 1000.0
	M.loot.taught = true
	var s: Dictionary = M.safe_insets()
	var hud = M._hud
	var mini = M._mini
	var inv = M._inv
	_line(s["l"] + s["t"] + s["r"] + s["b"] > 0.0, "the safe area's insets in game pixels: left %d, top %d, right %d, bottom %d" % [s["l"], s["t"], s["r"], s["b"]])
	var all_in := true
	for c in [hud, mini, inv]:
		all_in = all_in and is_equal_approx(c.position.x, s["l"] * 2.0) and is_equal_approx(c.position.y, s["t"] * 2.0) \
			and is_equal_approx(c.size.x, M.get_viewport().get_visible_rect().size.x - (s["l"] + s["r"]) * 2.0) \
			and is_equal_approx(c.size.y, M.get_viewport().get_visible_rect().size.y - (s["t"] + s["b"]) * 2.0)
	_line(all_in, "the HUD, the small map and the gear screen each stand within it: at %s, %s across" % [str(hud.position / 2.0), str(hud.size / 2.0)])
	await _wait(0.3)
	await M._snap(dir + "/safe_hud.png")
	# (the flask and the INVENTORY button, where they are drawn now, in the view's game pixels)
	var off: Vector2 = hud.position / 2.0
	var flask: Vector2 = hud._flask.get_center() + off
	var invb: Vector2 = hud._inv_button.get_center() + off
	_line(hud.claims(flask) and hud.claims(invb), "a press on the flask (%s) and on the INVENTORY button (%s), where they are now drawn: the HUD's" % [str(flask), str(invb)])
	var old_flask: Vector2 = hud._flask.get_center()
	_line(not hud.claims(old_flask) or s["l"] + s["b"] == 0.0, "a press where the flask was before (%s): not the flask's" % str(old_flask))
	var W := floorf(mini.size.x / 2.0)
	var pause: Vector2 = Vector2(W - 14 - 4 + 7, mini.MH + 7 + 6) + mini.position / 2.0
	_line(mini.claims(pause), "a press on the pause button where it is now drawn (%s): the small map's" % str(pause))
	# (the INVENTORY button pressed by a click there: the gear screen opens)
	var ev := InputEventMouseButton.new()
	ev.button_index = MOUSE_BUTTON_LEFT
	ev.pressed = true
	ev.position = invb * 2.0
	hud._input(ev)
	await _wait(0.5)
	_line(inv.visible, "a click on the INVENTORY button as drawn: the gear screen opens (%s)" % ("open" if inv.visible else "shut"))
	await M._snap(dir + "/safe_gear.png")
	if inv.visible:
		inv.toggle()
	print("SAFE: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])


## PLAY UPRIGHT TAKEN OUT (main.gd UPRIGHT_ON, at his word): `--only=noupright`. With fingers, the pause panel and the start
## screen's OPTIONS no longer offer it, and the game is held sideways; pictured.
func noupright(main, hero, dir: String) -> void:
	M = main
	h = hero
	M.go_to("floor1", "start")
	await _wait(1.2)
	M._touch.on = true
	M._mini.show_panel("pause")
	await _wait(0.4)
	await M._snap(dir + "/pause_touch.png")
	var hits: Array = M._mini._hits.map(func(x): return x[1])
	_line(not hits.has("turn") and hits.has("aim"), "the pause panel with fingers: %s, no PLAY UPRIGHT" % ", ".join(PackedStringArray(hits)))
	M._mini.show_panel("")
	await _wait(0.2)
	var ts = M.title_up("floor1")
	ts.page = "options"
	await _wait(0.5)
	await M._snap(dir + "/options_touch.png")
	var ids: Array = ts._items().map(func(x): return x[0])
	_line(not ids.has("turn") and ids.has("aim"), "the start screen's OPTIONS with fingers: %s, no PLAY UPRIGHT" % ", ".join(PackedStringArray(ids)))
	_line(not M.upright, "the game held sideways (upright: %s)" % str(M.upright))
	print("NOUPRIGHT: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])


## THE OTHER SCREENS WITH A PHONE'S NOTCH (`--only=safescreens --safe=L,T,R,B`): the pause panel, the large map, a fallen hero's
## screen, the start screen and its OPTIONS, the class cards and a town service, with fingers, pictured; what each has within the
## safe part said.
func screens(main, hero, dir: String) -> void:
	M = main
	h = hero
	M.go_to("floor1", "start")
	await _wait(1.6)
	h.unhurt = true
	M.loot.taught = true
	M._touch.on = true
	for p in ["pause", "map", "death"]:
		M._mini.show_panel(p)
		await _wait(0.6)
		await M._snap(dir + "/safe_%s.png" % p)
	M._mini.show_panel("")
	await _wait(0.3)
	M.go_to("town", "way")
	await _wait(1.4)
	var town = M.town
	var at = M._speech._where(town, "armourer")
	if at != null:
		h.world = M._free_near(at + Vector2(1.6, 0.6))
	await _wait(0.5)
	town._do("talk")
	await _wait(0.8)
	await M._snap(dir + "/safe_service.png")
	if M._inv.visible:
		M._inv.toggle()
	await _wait(0.3)
	var ts = M.title_up("floor1")
	await _wait(1.2)
	await M._snap(dir + "/safe_title.png")
	ts.page = "options"
	await _wait(0.5)
	await M._snap(dir + "/safe_options.png")
	ts.get_parent().queue_free()
	await _wait(0.3)
	M.cards_up("floor1")
	await _wait(1.2)
	await M._snap(dir + "/safe_cards.png")
	print("SAFESCREENS: pictured")



## LEVEL UP AND WHAT E WOULD DO, AS BUTTONS A THUMB CAN PRESS (`--only=tapbuttons`; hud.gd _level_button, _use_button): with
## fingers, by the armourer, his button TOUCH_BUTTON_H tall and pressed as a finger presses it (touch.gd: claimed by the HUD, then a
## click), his shelves open; a level gained, LEVEL UP's button, pressed, the gear page open; pictured.
func tap_buttons(main, hero, dir: String) -> void:
	M = main
	h = hero
	M.go_to("town", "way")
	await _wait(1.4)
	h.unhurt = true
	M.loot.taught = true
	M.loot.quest_given = true
	M._touch.on = true
	var hud = M._hud
	var at = M._speech._where(M.town, "armourer")
	h.world = M._free_near(at + Vector2(1.2, 0.4))
	await _wait(0.6)
	var r: Rect2 = hud._use_button
	_line(r.size.y >= hud.TOUCH_BUTTON_H and r.size.x >= hud.TOUCH_BUTTON_W, "by the armourer, with fingers, his button: %s (%d by %d game pixels)" % [str(M.prompt()), r.size.x, r.size.y])
	await M._snap(dir + "/tap_use.png")
	var c: Vector2 = r.get_center() + hud.position / 2.0
	_line(hud.claims(c), "a finger on it is the HUD's, not a blow")
	await _press(c)
	await _wait(0.6)
	_line(M._inv.visible, "pressed: the armourer's shelves open (%s)" % ("open" if M._inv.visible else "shut"))
	await M._snap(dir + "/tap_use_pressed.png")
	if M._inv.visible:
		M._inv.toggle()
	await _wait(0.3)
	M.loot.points = 1
	await _wait(0.4)
	r = hud._level_button
	_line(r.size.y >= hud.TOUCH_BUTTON_H and r.size.x >= hud.TOUCH_BUTTON_W, "a level gained: LEVEL UP's button, %d by %d game pixels" % [r.size.x, r.size.y])
	await M._snap(dir + "/tap_level.png")
	c = r.get_center() + hud.position / 2.0
	_line(hud.claims(c), "a finger on LEVEL UP is the HUD's")
	await _press(c)
	await _wait(0.6)
	_line(M._inv.visible and M._inv._page == "gear", "pressed: the gear page open, where the +5 is placed (%s, %s)" % ["open" if M._inv.visible else "shut", M._inv._page])
	await M._snap(dir + "/tap_level_pressed.png")
	print("TAPBUTTONS: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])


## A press at `p` (game pixels) as touch.gd gives the HUD one: a click there, given to the game as an event is (with the next
## frame's input, before anything is processed), let go a moment later.
func _press(p: Vector2) -> void:
	for down in [true, false]:
		var ev := InputEventMouseButton.new()
		ev.button_index = MOUSE_BUTTON_LEFT
		ev.pressed = down
		ev.button_mask = MOUSE_BUTTON_MASK_LEFT if down else 0
		ev.position = p * 2.0
		ev.global_position = p * 2.0
		# (as touch.gd's own: not a real mouse, so the game stays played with fingers)
		ev.device = InputEvent.DEVICE_ID_EMULATION
		Input.parse_input_event(ev)
		await M.get_tree().process_frame


## A PIECE PICKED WITH A FINGER, AND CARRIED (`--only=tappick`; inventory.gd _picked, _tap_piece, _piece_drag): with fingers, at
## the armourer a tap on a piece of the bag sells nothing but picks it, its card and its SELL button shown; the button sells it.
## On the gear screen a piece of the bag carried onto his gear is worn, one he wears carried onto the bag is taken off; a tap on
## one he wears picks it (TAKE OFF). Pictured.
func tap_pick(main, hero, dir: String) -> void:
	M = main
	h = hero
	M.go_to("town", "way")
	await _wait(1.4)
	h.unhurt = true
	M.loot.taught = true
	M._touch.on = true
	var inv = M._inv
	M.open_shop("armourer")
	await _wait(0.5)
	var wares: Array = M.loot.shops.get(inv.shop, [])
	_line(inv.visible and inv.shop != "" and not wares.is_empty(), "the armourer's shelves open (%s, %d pieces)" % [inv.shop, wares.size()])
	if wares.is_empty():
		print("TAPPICK: %d checks, %d wrong%s" % [n, bad.size(), " " + str(bad)])
		return
	M.loot.bag.append((wares[0] as Dictionary).duplicate(true))
	var gold0: int = M.loot.gold
	var n0: int = M.loot.bag.size()
	await _wait(0.3)
	var cell := _cell(inv, false, n0 - 1)
	await _tap(inv, cell["r"].get_center())
	await _wait(0.3)
	_line(M.loot.bag.size() == n0 and not inv._picked.is_empty(), "a finger's tap on a piece of the bag: not sold (%d in the bag, %d gold), picked (%s)" % [M.loot.bag.size(), M.loot.gold, str(inv._picked.get("action", ""))])
	await M._snap(dir + "/pick_shop.png")
	var br := Rect2()
	for b in inv._card_buttons:
		if b[1] == "pick_do":
			br = b[0]
	_line(br.has_area() and inv._pick_label().begins_with("SELL FOR"), "its card pinned and its button: %s" % inv._pick_label())
	await _tap(inv, br.get_center())
	await _wait(0.3)
	_line(M.loot.bag.size() == n0 - 1 and M.loot.gold > gold0 and inv._picked.is_empty(), "the button pressed: sold (%d in the bag, %d gold from %d)" % [M.loot.bag.size(), M.loot.gold, gold0])
	inv.toggle()
	inv.shop = ""
	await _wait(0.3)
	# (the gear screen: a piece carried onto his gear, worn)
	inv.toggle()
	await _wait(0.4)
	var piece: Dictionary = (wares[0] as Dictionary).duplicate(true)
	var slot: String = M.loot.slots_for(piece)[0]
	if M.loot.gear[slot] != null:
		M.loot.unequip(slot)
	M.loot.bag.append(piece)
	await _wait(0.3)
	var from := _cell(inv, false, M.loot.bag.size() - 1)
	var to := _cell(inv, true, slot)
	await _drag(inv, from["r"].get_center(), to["r"].get_center())
	await _wait(0.3)
	_line(M.loot.gear[slot] == piece, "a piece of the bag carried onto his gear: worn in %s (%s)" % [slot, "yes" if M.loot.gear[slot] == piece else "no"])
	await M._snap(dir + "/pick_worn.png")
	# (a tap on one he wears: picked, TAKE OFF)
	to = _cell(inv, true, slot)
	await _tap(inv, to["r"].get_center())
	await _wait(0.3)
	_line(not inv._picked.is_empty() and inv._pick_label() == "TAKE OFF" and M.loot.gear[slot] == piece, "a tap on a piece he wears: picked, its button %s, still worn" % (inv._pick_label() if not inv._picked.is_empty() else "-"))
	await M._snap(dir + "/pick_takeoff.png")
	# (carried back onto the bag: taken off)
	var empty := _cell(inv, false, M.loot.bag.size())
	await _drag(inv, to["r"].get_center(), empty["r"].get_center())
	await _wait(0.3)
	_line(M.loot.gear[slot] == null and M.loot.bag.has(piece), "carried from his gear onto the bag: taken off (%s)" % ("in the bag" if M.loot.bag.has(piece) else "not"))
	print("TAPPICK: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])


func _cell(inv, worn: bool, where) -> Dictionary:
	for c in inv._cells:
		if bool(c["worn"]) == worn and typeof(c["where"]) == typeof(where) and c["where"] == where:
			return c
	return {"r": Rect2()}


## A finger's tap at `p` (the gear screen's own measure) as its events reach it.
func _tap(inv, p: Vector2) -> void:
	for down in [true, false]:
		var ev := InputEventMouseButton.new()
		ev.button_index = MOUSE_BUTTON_LEFT
		ev.pressed = down
		ev.position = inv._to_screen(p)
		inv._gui_input(ev)
		await M.get_tree().process_frame


## A finger pressed at `a`, carried to `b` and lifted.
func _drag(inv, a: Vector2, b: Vector2) -> void:
	var ev := InputEventMouseButton.new()
	ev.button_index = MOUSE_BUTTON_LEFT
	ev.pressed = true
	ev.position = inv._to_screen(a)
	inv._gui_input(ev)
	await M.get_tree().process_frame
	for k in range(1, 7):
		var mv := InputEventMouseMotion.new()
		mv.position = inv._to_screen(a.lerp(b, k / 6.0))
		inv._gui_input(mv)
		await M.get_tree().process_frame
	var up := InputEventMouseButton.new()
	up.button_index = MOUSE_BUTTON_LEFT
	up.pressed = false
	up.position = inv._to_screen(b)
	inv._gui_input(up)
	await M.get_tree().process_frame
