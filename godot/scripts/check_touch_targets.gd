## A FINGER'S TOUCH GROWN TO THE BUTTON NEAREST IT (touch_grow.gd, TOUCH_GROW): `--only=touchtargets --ptgp=<points a game
## pixel>` at a phone's size. On each screen (in play, the pause panel, the gear screen, its talents with points to spend, the
## wordsmith's half with its MELD tab, the start screen, its options, the class cards): each button's drawn size and the size of
## the place a finger may land on it, in the phone's points, before (TOUCH_GROW off) and after; then a grid of touches every two
## picture pixels over the whole screen, each given as touch.gd gives it: no touch that pressed one button before may press
## another now, none that pressed nothing may now press "End run" or DROP. Then the proved mis-taps: a touch in the two-point
## gap between "Audio" and "End run", and one a pixel inside "End run". The sum, TOUCHGROW.
extends RefCounted

const TG := preload("res://scripts/touch_grow.gd")

var M
var h
var n := 0
var bad: Array = []
var pt := 1.0


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("TOUCHGROW %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


## (a phone's points to a game pixel for a screen this size, assumed: an iPhone's 2 or 3 screen pixels a point by its size, an
## Android phone's short side over about 400 dp) -> [ratio, what was assumed, ratio]
func _phone_ratio() -> Array:
	var win: Vector2i = DisplayServer.window_get_size()
	var view: Vector2 = M.get_viewport().get_visible_rect().size
	var px_gp: float = float(win.x) / maxf(1.0, view.x) * 2.0
	var iphone := {Vector2i(1334, 750): 2.0, Vector2i(1792, 828): 2.0, Vector2i(2532, 1170): 3.0, Vector2i(2556, 1179): 3.0, Vector2i(2778, 1284): 3.0, Vector2i(2796, 1290): 3.0, Vector2i(2436, 1125): 3.0, Vector2i(2688, 1242): 3.0}
	var px_pt: float
	var what: String
	if iphone.has(win):
		px_pt = iphone[win]
		what = "an iPhone at %dx" % int(px_pt)
	else:
		px_pt = float(mini(win.x, win.y)) / 400.0
		what = "an Android phone, its short side about 400 dp"
	var r: float = px_gp / px_pt
	return [r, what, r]


## Whether a button (picture pixels) is under 44 points either way at this run's ratio; its size in points.
func _small(r: Rect2) -> bool:
	return r.size.x / 2.0 * pt < 44.0 or r.size.y / 2.0 * pt < 44.0


func _pts(r: Rect2) -> String:
	return "%.0f x %.0f pt" % [r.size.x / 2.0 * pt, r.size.y / 2.0 * pt]


## A point just outside a button, on a free side, on no button: where a touch presses nothing with the switch off.
func _outside_point(r: Rect2) -> Vector2:
	var T: Array = TG.targets(M)
	for c in [Vector2(r.get_center().x, r.position.y - 4.0), Vector2(r.get_center().x, r.end.y + 4.0), Vector2(r.position.x - 4.0, r.get_center().y), Vector2(r.end.x + 4.0, r.get_center().y)]:
		if _hit(T, c) < 0 and c.x >= 0.0 and c.y >= 0.0:
			return c
	return Vector2(-1, -1)


func _hit(T: Array, p: Vector2) -> int:
	for i in T.size():
		if (T[i][0] as Rect2).has_point(p):
			return i
	return -1


## One screen: its buttons, before and after, and the grid.
func _screen(name: String) -> void:
	var T: Array = TG.targets(M)
	if T.is_empty():
		_line(false, "%s: no buttons found" % name)
		return
	var view: Vector2 = M.get_viewport().get_visible_rect().size
	var lo := {}
	var hi := {}
	var moved := 0
	var crossed := 0
	var risky := 0
	var y := 0.0
	while y < view.y:
		var x := 0.0
		while x < view.x:
			var p := Vector2(x, y)
			var before := _hit(T, p)
			var at: Vector2 = TG.snap(M, p, T)
			var after := _hit(T, at)
			if after >= 0:
				if not lo.has(after):
					lo[after] = p
					hi[after] = p
				lo[after] = Vector2(minf(lo[after].x, p.x), minf(lo[after].y, p.y))
				hi[after] = Vector2(maxf(hi[after].x, p.x), maxf(hi[after].y, p.y))
			if before != after:
				moved += 1
				if before >= 0:
					crossed += 1
				elif str(T[after][1]) in TG.NEVER:
					risky += 1
			x += 2.0
		y += 2.0
	var small := 0
	var grown_ok := 0
	for i in T.size():
		var r: Rect2 = T[i][0]
		var dw: float = r.size.x / 2.0 * pt
		var dh: float = r.size.y / 2.0 * pt
		var tw: float = ((hi[i].x - lo[i].x) / 2.0 + 1.0) * pt if lo.has(i) else 0.0
		var th: float = ((hi[i].y - lo[i].y) / 2.0 + 1.0) * pt if lo.has(i) else 0.0
		if dw < 44.0 or dh < 44.0:
			small += 1
			if tw >= 44.0 and th >= 44.0:
				grown_ok += 1
		print("TOUCHGROW   %s | %s | drawn %.0f x %.0f pt | touch before %.0f x %.0f | after %.0f x %.0f" % [name, T[i][1], dw, dh, dw, dh, tw, th])
	_line(crossed == 0 and risky == 0, "%s: %d buttons, %d under 44 pt drawn, %d of those now 44 x 44 pt or more to a finger; of the grid's touches %d now land on a button they missed, %d moved from one button to another, %d onto End run or DROP" % [name, T.size(), small, grown_ok, moved, crossed, risky])


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	pt = TG.points_per_game_px(M)
	var from := "given (--ptgp)" if M._arg("ptgp") != "" else ("the phone's own" if OS.has_feature("mobile") else "this computer's: a point taken as a pixel, which no phone has")
	var also := ""
	if M._arg("ptgp") == "" and not OS.has_feature("mobile"):
		also = "; a phone of this size would be about %.2f (assumed: %s): run with --ptgp=%.2f to see it" % _phone_ratio()
	print("TOUCHGROW view %s game px, %.3f pt a game px, %s%s; switch %s" % [M.get_viewport().get_visible_rect().size / 2.0, pt, from, also, TG.on(M)])
	M._touch.on = true
	M.go_to("floor1", "start")
	await M._wait(2.0)
	h.unhurt = true
	await _screen("in play")
	var mini = M._mini
	mini.show_panel("pause")
	await _frames(4)
	await _screen("pause panel")
	# THE PROVED MIS-TAP: the gap between Audio and End run, and a pixel inside End run
	var hs := {}
	for e in mini._hits:
		hs[str(e[1])] = (e[0] as Rect2)
	var snd: Rect2 = hs["sound"]
	var quit: Rect2 = hs["quit"]
	var off: Vector2 = mini.global_position
	var gap := Vector2((snd.end.x + quit.position.x) / 2.0, snd.get_center().y) * 2.0 + off
	var inq := Vector2(quit.position.x + 1.0, quit.get_center().y) * 2.0 + off
	var T: Array = TG.targets(M)
	var g_to: int = _hit(T, TG.snap(M, gap, T))
	var q_to: int = _hit(T, TG.snap(M, inq, T))
	_line(g_to < 0 or str(T[g_to][1]) != "quit", "a touch in the gap between Audio and End run: %s (before: nothing)" % (str(T[g_to][1]) if g_to >= 0 else "nothing"))
	_line(q_to >= 0 and str(T[q_to][1]) == "quit", "a touch a pixel inside End run: %s, as before" % (str(T[q_to][1]) if q_to >= 0 else "nothing"))
	mini.show_panel("")
	await _frames(4)
	# THE GEAR SCREEN, ITS TALENTS, THE WORDSMITH'S MELD TAB
	var inv = M._inv
	inv.toggle()
	await M._wait(0.4)
	await _screen("gear screen")
	M.loot.level = 20
	inv._page = "talents"
	inv.queue_redraw()
	await M._wait(0.4)
	await _screen("talents")
	inv._page = "gear"
	inv.toggle()
	await _frames(4)
	M.go_to("town", "start")
	await M._wait(2.0)
	M.loot.meld = "open"
	inv.open_wordsmith()
	await M._wait(0.4)
	await _screen("wordsmith (MELD tab)")
	inv.toggle()
	await _frames(4)
	# THE START SCREEN, ITS OPTIONS, THE CLASS CARDS
	var ts = M.title_up(M.place)
	await M._wait(0.5)
	await _screen("start screen")
	ts.page = "options"
	await _frames(3)
	await _screen("start screen's options")
	ts.page = "menu"
	ts.open_cards()
	await _frames(4)
	await _screen("class cards")
	M._title_down()
	M.get_tree().paused = false
	await _frames(4)
	await _trembles()
	print("TOUCHGROW: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])


# --- A FINGER THAT TREMBLES: pressed, moved 1 and 2 picture pixels, lifted, through touch.gd as a finger is ---

func _finger(p: Vector2, moves: Array) -> void:
	var e := InputEventScreenTouch.new()
	e.index = 7
	e.pressed = true
	e.position = p
	M._touch._input(e)
	await _frames(2)
	var last := p
	for m in moves:
		var d := InputEventScreenDrag.new()
		d.index = 7
		d.position = p + m
		d.relative = p + m - last
		last = p + m
		M._touch._input(d)
		await _frames(2)
	var u := InputEventScreenTouch.new()
	u.index = 7
	u.pressed = false
	u.position = last
	M._touch._input(u)
	await _frames(3)


func _rect_of(name: String) -> Rect2:
	for t in TG.targets(M):
		if str(t[1]) == name:
			return t[0]
	return Rect2()


## A point outside the button, inside its grown area, nearer it than any other: along a free side.
func _grown_point(r: Rect2) -> Vector2:
	var T: Array = TG.targets(M)
	for c in [Vector2(r.get_center().x, r.position.y - 4.0), Vector2(r.get_center().x, r.end.y + 4.0), Vector2(r.position.x - 4.0, r.get_center().y), Vector2(r.end.x + 4.0, r.get_center().y)]:
		if _hit(T, c) >= 0:
			continue
		var to := _hit(T, TG.snap(M, c, T))
		if to >= 0 and (T[to][0] as Rect2) == r:
			return c
	return Vector2(-1, -1)


func _trembles() -> void:
	var tremble := [Vector2(1, 0), Vector2(2, 1)]
	M.go_to("floor1", "start")
	await M._wait(2.0)
	var mini = M._mini
	var inv = M._inv
	# IN PLAY: THE SMALL MAP AND THE PAUSE BUTTON UNDER IT; what the HUD claims stays its own
	var W := floorf(mini.size.x / 2.0)
	var mw := minf(66.0, floorf(W * 0.2))
	var mo: Vector2 = mini.global_position
	var map_r := Rect2(Vector2(W - mw - 4, 4) * 2.0 + mo, Vector2(mw, mini.MH) * 2.0)
	var pause_r := Rect2(Vector2(W - 14 - 4, mini.MH + 7) * 2.0 + mo, Vector2(14, 12) * 2.0)
	var on_map := Vector2(pause_r.get_center().x, map_r.end.y - 3.0)
	var to_pause: bool = pause_r.has_point(TG.snap(M, on_map, TG.targets(M)))
	await _finger(on_map, tremble)
	await _frames(3)
	var opened: String = mini.open
	mini.show_panel("")
	await _frames(4)
	_line(opened == "map", "in play, a finger on the small map's foot right over the pause button (%s, in the pause's grown area: %s): the large map opens ('%s')" % [on_map, to_pause, opened])
	var gap := Vector2(pause_r.get_center().x, (map_r.end.y + pause_r.position.y) / 2.0)
	await _finger(gap, tremble)
	await _frames(3)
	opened = mini.open
	mini.show_panel("")
	await _frames(4)
	if _small(pause_r):
		_line(opened == "pause", "in play, a finger in the gap between the small map and the pause button (%s): the pause panel ('%s')" % [gap, opened])
	else:
		_line(opened == "", "in play, the pause button not small here (%s): not grown; a finger in the gap under the small map (%s) presses nothing ('%s')" % [_pts(pause_r), gap, opened])
	var hud = M._hud
	var ib: Vector2 = (hud._inv_button.get_center() * 2.0) + hud.global_position
	await _finger(ib, tremble)
	await _frames(3)
	var inv_up: bool = inv.visible
	if inv_up:
		inv.toggle()
	await _frames(4)
	_line(inv_up and mini.open == "", "in play, a finger on INVENTORY (not grown): the gear screen opens (%s), not the pause panel" % inv_up)
	# THE PAUSE PANEL'S TOP ROW (TRY: SWIPE+HOLD), from its grown margin and from inside it
	mini.show_panel("pause")
	await _frames(4)
	var row := _rect_of("swipehold")
	var row_small := _small(row)
	var gp := _grown_point(row) if row_small else _outside_point(row)
	var SH = load("res://scripts/swipe_hold.gd")
	var was: bool = SH.on
	await _finger(gp, tremble)
	var by_grown: bool = SH.on != was
	was = SH.on
	await _finger(row.get_center(), tremble)
	var by_inside: bool = SH.on != was
	if row_small:
		_line(gp.x >= 0.0 and by_grown and by_inside and mini.open == "pause", "a trembling finger on the pause panel's top row: from its grown margin %s it presses it (%s), as from inside (%s); the panel still up" % [gp, by_grown, by_inside])
	else:
		_line(gp.x >= 0.0 and not by_grown and by_inside and mini.open == "pause", "the pause panel's top row not small here (%s): not grown; a trembling finger just outside it %s presses nothing (%s), from inside it presses it (%s)" % [_pts(row), gp, by_grown, by_inside])
	mini.show_panel("")
	await _frames(4)
	# A TALENT STONE
	M.loot.level = 20
	inv.toggle()
	inv._page = "talents"
	inv.queue_redraw()
	await M._wait(0.4)
	var stone := Rect2()
	var sid := ""
	for t in TG.targets(M):
		if str(t[1]).begins_with("stone:") and _small(t[0]) and _grown_point(t[0]).x >= 0.0:
			stone = t[0]
			sid = str(t[1]).trim_prefix("stone:")
			break
	var stone_small := sid != ""
	if not stone_small:
		for t in TG.targets(M):
			if str(t[1]).begins_with("stone:") and _outside_point(t[0]).x >= 0.0:
				stone = t[0]
				sid = str(t[1]).trim_prefix("stone:")
				break
	inv._tal.sel = ""
	await _finger(_grown_point(stone) if stone_small else _outside_point(stone), tremble)
	var s1: String = inv._tal.sel
	inv._tal.sel = ""
	await _finger(stone.get_center(), tremble)
	var s2: String = inv._tal.sel
	if stone_small:
		_line(sid != "" and s1 == sid and s2 == sid and inv._drag.is_empty(), "a trembling finger by a talent stone (%s): from its grown margin it picks it ('%s'), as from inside ('%s'); nothing dragged" % [sid, s1, s2])
	else:
		_line(sid != "" and s1 == "" and s2 == sid and inv._drag.is_empty(), "talent stones not small here (%s, %s): not grown; a trembling finger just outside it picks nothing ('%s'), from inside it picks it ('%s')" % [sid, _pts(stone), s1, s2])
	inv._page = "gear"
	inv.queue_redraw()
	await M._wait(0.3)
	# A PIECE HE WEARS AND ONE IN THE BAG: never grown; a tap inside picks it, a true drag still drags
	var worn := _rect_of("worn")
	var gear0: String = JSON.stringify(M.loot.gear)
	var bag0: String = JSON.stringify(M.loot.bag)
	inv._picked = {}
	var outside := Vector2(worn.position.x - 3.0, worn.get_center().y)
	var o_hit: int = _hit(TG.targets(M), TG.snap(M, outside, []))
	await _finger(outside, tremble)
	var picked_out: bool = not inv._picked.is_empty()
	_line(not picked_out and inv._piece_drag.is_empty() and JSON.stringify(M.loot.gear) == gear0, "a trembling finger 3 px beside a worn piece: not grown, nothing picked or dragged, his gear as it was (the touch lands on %s)" % (str(TG.targets(M)[o_hit][1]) if o_hit >= 0 else "nothing"))
	await _finger(worn.get_center(), tremble)
	var picked_in: bool = not inv._picked.is_empty()
	_line(picked_in and inv._piece_drag.is_empty() and JSON.stringify(M.loot.gear) == gear0 and JSON.stringify(M.loot.bag) == bag0, "a trembling finger on a worn piece: picked (%s), not dragged, his gear and bag as they were" % picked_in)
	inv._picked = {}
	await _frames(3)
	# (a true drag begun inside it: the piece carried while the finger moves)
	var e := InputEventScreenTouch.new()
	e.index = 8
	e.pressed = true
	e.position = worn.get_center()
	M._touch._input(e)
	await _frames(2)
	var moving := false
	for i in 8:
		var d := InputEventScreenDrag.new()
		d.index = 8
		d.position = worn.get_center() + Vector2(0, 6.0 * (i + 1))
		d.relative = Vector2(0, 6)
		M._touch._input(d)
		await _frames(2)
		moving = moving or bool(inv._piece_drag.get("moving", false)) or not inv._drag.is_empty()
	var u := InputEventScreenTouch.new()
	u.index = 8
	u.pressed = false
	u.position = worn.get_center() + Vector2(0, 48)
	M._touch._input(u)
	await _frames(3)
	_line(moving, "a true drag begun on a worn piece still drags it (%s)" % moving)
	inv._picked = {}
	inv.toggle()
	await _frames(4)
	# THE MELD TAB
	M.go_to("town", "start")
	await M._wait(2.0)
	M.loot.meld = "open"
	inv.open_wordsmith()
	await M._wait(0.4)
	var tab := _rect_of("ws_tab")
	var tab_small := _small(tab)
	var tg := _grown_point(tab) if tab_small else _outside_point(tab)
	var w0: String = inv.wsmith
	await _finger(tg, tremble)
	var w1: String = inv.wsmith
	await _finger(tab.get_center(), tremble)
	var w2: String = inv.wsmith
	if tab_small:
		_line(tg.x >= 0.0 and w1 != w0 and w2 != w1, "a trembling finger by the MELD tab: from its grown margin %s it turns the page (%s to %s), as from inside (back to %s)" % [tg, w0, w1, w2])
	else:
		_line(tg.x >= 0.0 and w1 == w0 and w2 != w1, "the MELD tab not small here (%s): not grown; a trembling finger just outside it %s leaves the page (%s), from inside it turns it (%s)" % [_pts(tab), tg, w1, w2])
	inv.toggle()
	await _frames(4)
