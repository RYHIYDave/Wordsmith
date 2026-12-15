## SWAP SIDES, ITS CHECK (touch.gd SWAP_SIDES, right_move; hud.gd, guide.gd, minimap.gd, title.gd): `--only=swapsides --shots=<dir>
## --phone=1266x585 --touch=1`. Finger presses as the phone gives them (touch.gd's clock held by the check: fake_now), the switch and
## the option turned by the check itself:
##   SWITCH OFF: no MOVE row in OPTIONS nor on the pause panel; a thumb on the right 40% pushed is no stick (as today), on the left it is.
##   ON, NOT TURNED: the row says MOVE: LEFT THUMB; the thumbs as today.
##   ON, TURNED (the row pressed, in OPTIONS and on the pause panel): MOVE: RIGHT THUMB, kept with the device; a thumb on the right 40%
##     pushed walks him; on the left a tap is the quick attack, a hold the slow one, a swipe the evade (SWIPE+HOLD off and on: the roll,
##     and swipe + hold the evade); the flask and the swipe's button mirrored (by the attacks' thumb, out from under the stick); the
##     screen's own buttons (INVENTORY at the left, the pause button and the flask at the right) still press; the lesson and the pause
##     panel say the right thumb moves.
##   ONE HAND, TURNED: one thumb is both: the HUD and the thumb as ONE HAND is today.
## Pictures: a_options_with_move_row, b_pause_with_move_row, c_fight_as_today, d_fight_sides_swapped (a thumb on the stick at the
## right). Last line: "SWAPSIDES: N checks, M wrong".
extends RefCounted

const Touch := preload("res://scripts/touch.gd")
const SwipeHold := preload("res://scripts/swipe_hold.gd")

var M
var h
var T
var n := 0
var bad: Array = []
var dir := ""
var clock := 100000


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("SWAPSIDES %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


func _W() -> float:
	return M.get_viewport().get_visible_rect().size.x / 2.0


func _H() -> float:
	return M.get_viewport().get_visible_rect().size.y / 2.0


func _shot(name: String) -> void:
	if dir == "":
		return
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


# --- fingers, on the check's clock ---

func _ev_touch(p: Vector2, down: bool) -> void:
	var e := InputEventScreenTouch.new()
	e.index = 0
	e.position = p * 2.0
	e.pressed = down
	M.get_viewport().push_input(e, true)


func _ev_drag(p: Vector2) -> void:
	var e := InputEventScreenDrag.new()
	e.index = 0
	e.position = p * 2.0
	M.get_viewport().push_input(e, true)


func _tick(ms: int) -> void:
	clock += ms
	T.fake_now = clock


## A tap: down and up 80 ms apart.
func _tap(p: Vector2) -> void:
	_tick(10)
	_ev_touch(p, true)
	await _frames(1)
	_tick(80)
	_ev_touch(p, false)
	await _frames(3)


## A hold: down, kept still 700 ms (the check's clock), then let go; what was asked while it was held.
func _hold(p: Vector2) -> Array:
	T.asked = []
	_tick(10)
	_ev_touch(p, true)
	await _frames(1)
	var got: Array = []
	for i in 10:
		_tick(70)
		await _frames(1)
		if not T.asked.is_empty() and got.is_empty():
			got = T.asked.duplicate()
	_ev_touch(p, false)
	await _frames(3)
	return got


## A swipe: 40 game pixels within 120 ms; kept still after it for `rest` ms (SWIPE+HOLD's swipe + hold) or let go at once.
func _swipe(p: Vector2, rest: int) -> Array:
	T.asked = []
	_tick(10)
	_ev_touch(p, true)
	await _frames(1)
	for i in 4:
		_tick(30)
		_ev_drag(p + Vector2(10.0 * (i + 1), 0))
		await _frames(1)
	var k := 0
	while k < rest:
		_tick(50)
		k += 50
		await _frames(1)
	var got: Array = T.asked.duplicate()
	_ev_touch(p + Vector2(40, 0), false)
	await _frames(3)
	if got.is_empty():
		got = T.asked.duplicate()
	return got


## A thumb put down at `p` and pushed, kept: whether it is the stick, how hard, and how far he went (tiles).
func _push(p: Vector2, keep_down := false) -> Array:
	var from: Vector2 = h.world
	_tick(10)
	_ev_touch(p, true)
	await _frames(1)
	for i in 5:
		_tick(30)
		_ev_drag(p + Vector2(0, -6.0 * (i + 1)))
		await _frames(1)
	for i in 15:
		_tick(33)
		await _frames(1)
	var st: Dictionary = T.stick
	var out := [bool(st["active"]) and int(st["id"]) == 0, Vector2(float(st["dx"]), float(st["dy"])).length(), h.world.distance_to(from)]
	if not keep_down:
		_ev_touch(p + Vector2(0, -30), false)
		await _frames(3)
	return out


func _scene() -> void:
	await M.go_to("town", "down")
	await M._wait(0.3)
	await M.go_to("floor1", "down")
	await M._wait(0.8)
	h = M.hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 9999.0
	var best = null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and (best == null or m.world.distance_to(h.world) < best.world.distance_to(h.world)):
			best = m
	if best != null:
		h.world = M._free_near(best.world + Vector2(3.0, 3.0))
		best.wake_up()
	await M._wait(0.8)
	M.loot.potions = 3
	h.life = h.max_life * 0.5
	await _frames(3)


func _view(r: Rect2) -> Rect2:
	return Rect2(r.position + M._hud.position / 2.0, r.size)


func _options_ids() -> Array:
	var ts = M.title_up(M.place)
	ts.pointer = Vector2(-50, -50)
	await M._wait(0.4)
	ts.page = "options"
	await _frames(3)
	var items: Array = ts._items()
	M._title_down()
	await _frames(2)
	return items


func _pause_labels() -> Array:
	M._mini.show_panel("pause")
	await _frames(4)
	var out: Array = M._mini._hits.map(func(x): return str(x[1]))
	M._mini.show_panel("")
	M.get_tree().paused = false
	await _frames(3)
	return out


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	T = M._touch
	T.on = true
	T.set_mode("auto")
	var was := [Touch.SWAP_SIDES, T.right_move, SwipeHold.on]
	SwipeHold.on = false
	await _scene()
	var W := _W()
	var Hh := _H()
	var right := Vector2(W * 0.82, Hh * 0.7)
	var left := Vector2(W * 0.2, Hh * 0.6)
	# === SWITCH OFF ===
	Touch.SWAP_SIDES = false
	T.right_move = true
	var items: Array = await _options_ids()
	var hits: Array = await _pause_labels()
	_line(not items.any(func(i): return i[0] == "sides") and not hits.has("sides") and not T.swapped(),
		"switch off: no MOVE row in OPTIONS (%s) nor on the pause panel; touch.cfg's pick (right) not followed (swapped %s)" % [", ".join(items.map(func(i): return i[1])), T.swapped()])
	var pr: Array = await _push(right)
	var pl: Array = await _push(left, true)
	await _shot("c_fight_as_today")
	_ev_touch(left + Vector2(0, -30), false)
	await _frames(3)
	_line(not pr[0] and pl[0] and pl[2] > 0.2, "switch off: a thumb on the right pushed is no stick (%s); on the left it is (pushed %.2f, %.2f tiles)" % [pr[0], pl[1], pl[2]])
	# === ON, NOT TURNED ===
	Touch.SWAP_SIDES = true
	T.right_move = false
	items = await _options_ids()
	var row: Array = items.filter(func(i): return i[0] == "sides")
	_line(not row.is_empty() and row[0][1] == "MOVE: LEFT THUMB" and items.find(row[0]) == items.map(func(i): return i[0]).find("aim") + 1,
		"on: OPTIONS has the row under ATTACKS: %s" % ", ".join(items.map(func(i): return i[1])))
	pr = await _push(right)
	pl = await _push(left)
	_line(not pr[0] and pl[0], "on, not turned: the thumbs as today (right %s, left %s)" % [pr[0], pl[0]])
	var fl0: Rect2 = _view(M._hud._flask)
	var sw0: Rect2 = _view(M._hud._lunge)
	# === TURNED, by the row in OPTIONS ===
	var ts = M.title_up(M.place)
	ts.pointer = Vector2(-50, -50)
	await M._wait(0.4)
	ts.page = "options"
	await _frames(3)
	var L: Dictionary = ts.layout()
	var its: Array = ts._items()
	for i in its.size():
		if its[i][0] == "sides":
			ts.press_at((L["rects"][i] as Rect2).get_center())
	await _frames(4)
	await _shot("a_options_with_move_row")
	var kept := ConfigFile.new()
	kept.load(Touch.KEEP)
	_line(T.right_move and T.swapped() and T.sides_label() == "MOVE: RIGHT THUMB" and bool(kept.get_value("touch", "move_right", false)),
		"OPTIONS, the row pressed: \"%s\", kept with the device (touch.cfg move_right %s)" % [T.sides_label(), kept.get_value("touch", "move_right", false)])
	M._title_down()
	await _frames(3)
	M.get_tree().paused = false
	await _scene()
	# (the pause panel: the row, and its words)
	M._mini.show_panel("pause")
	await _frames(4)
	await _shot("b_pause_with_move_row")
	var phits: Array = M._mini._hits.map(func(x): return str(x[1]))
	M._mini.show_panel("")
	M.get_tree().paused = false
	await _frames(3)
	_line(phits.has("sides") and phits.has("aim"), "the pause panel: a MOVE row over ATTACKS (%s)" % ", ".join(phits))
	var lesson: Dictionary = M.guide._move_banner()
	_line(str(lesson["text"]) == "RIGHT THUMB to MOVE" and str(lesson["sub"]).contains("right"), "the lesson: \"%s\" / \"%s\"" % [lesson["text"], lesson["sub"]])
	# (the thumbs, turned)
	pr = await _push(right, true)
	await _shot("d_fight_sides_swapped")
	_ev_touch(right + Vector2(0, -30), false)
	await _frames(3)
	_line(pr[0] and pr[1] > 0.9 and pr[2] > 0.2, "turned: a thumb on the right 40%% pushed is the stick (pushed %.2f) and walks him (%.2f tiles)" % [pr[1], pr[2]])
	pl = await _push(left)
	_line(not pl[0], "turned: a thumb on the left pushed is no stick (%s)" % pl[0])
	T.asked = []
	await _tap(left)
	await _frames(2)
	var q: Array = T.asked.duplicate()
	_line(not q.is_empty() and q[0] == "quick", "turned: a tap on the left is the quick attack (%s)" % [q])
	var sl: Array = await _hold(left)
	_line(not sl.is_empty() and sl[0] == "slow", "turned: a hold on the left is the slow attack (%s)" % [sl])
	var sw: Array = await _swipe(left, 0)
	_line(not sw.is_empty() and (sw[0] == "evade" or sw[0] == "roll"), "turned, SWIPE+HOLD off: a swipe on the left is the evade (%s)" % [sw])
	SwipeHold.on = true
	await _frames(2)
	sw = await _swipe(left, 0)
	var swh: Array = await _swipe(left, 700)
	_line(not sw.is_empty() and sw[0] == "roll" and not swh.is_empty() and swh[0] == "swipehold", "turned, SWIPE+HOLD on: a swipe the roll (%s), a swipe + hold the swipe move (%s)" % [sw, swh])
	SwipeHold.on = false
	# (what stands by the thumbs)
	var fl1: Rect2 = _view(M._hud._flask)
	var sw1: Rect2 = _view(M._hud._lunge)
	_line(is_equal_approx(fl1.position.x, W - fl0.position.x - fl0.size.x) and is_equal_approx(sw1.position.x, W - sw0.position.x - sw0.size.x) and fl1.size == fl0.size and sw1.size == sw0.size,
		"turned: the flask %s (was %s) and the swipe's button %s (was %s) mirrored, their sizes kept" % [fl1, fl0, sw1, sw0])
	# (the screen's own buttons, both sides)
	M.loot.potions = 3
	h.life = h.max_life * 0.5
	await _tap(fl1.get_center())
	await _frames(3)
	_line(M.loot.potions == 2, "turned: a tap on the flask (now on the right) drinks (flasks %d of 3)" % M.loot.potions)
	await _tap(_view(M._hud._inv_button).get_center())
	await _frames(3)
	var inv_up: bool = M._inv.visible
	if inv_up:
		M._inv.toggle()
	M.get_tree().paused = false
	await _frames(3)
	_line(inv_up, "turned: a tap on INVENTORY (on the left, the attacks' side now) opens it (%s)" % inv_up)
	# (the pause button, as minimap.gd claims it: under the small map, at the right)
	var mw: float = floorf(M._mini.size.x / 2.0)
	var pb := Rect2(Vector2(mw - 18.0, float(M._mini.MH) + 7.0) + M._mini.position / 2.0, Vector2(14, 12))
	if pb.size.x > 0.0:
		await _tap(pb.get_center())
		await _frames(3)
		var up: bool = M._mini.open == "pause"
		M._mini.show_panel("")
		M.get_tree().paused = false
		await _frames(3)
		_line(up, "turned: a tap on the pause button (on the right, the stick's side now) opens the pause panel (%s)" % up)
	# (the pause panel's row pressed: back to the left thumb)
	M._mini.show_panel("pause")
	await _frames(4)
	for x in M._mini._hits:
		if str(x[1]) == "sides":
			M._mini._press("sides")
	await _frames(2)
	var back_left: bool = not T.right_move and T.sides_label() == "MOVE: LEFT THUMB"
	M._mini.show_panel("")
	M.get_tree().paused = false
	await _frames(3)
	_line(back_left, "the pause panel's row pressed: \"%s\"" % T.sides_label())
	# === ONE HAND, TURNED ===
	T.right_move = true
	T.set_mode("one")
	await _frames(4)
	var fl2: Rect2 = _view(M._hud._flask)
	_line(not T.swapped() and fl2 == fl0, "ONE HAND, turned: one thumb is both: nothing changes (swapped %s, the flask %s as today)" % [T.swapped(), fl2])
	T.set_mode("auto")
	Touch.SWAP_SIDES = was[0]
	T.right_move = was[1]
	SwipeHold.on = was[2]
	T.fake_now = -1
	print("SWAPSIDES: %d checks, %d wrong" % [n, bad.size()])
