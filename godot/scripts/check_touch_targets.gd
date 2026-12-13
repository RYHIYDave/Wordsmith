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
	print("TOUCHGROW view %s game px, %.3f pt a game px, switch %s" % [M.get_viewport().get_visible_rect().size / 2.0, pt, TG.on(M)])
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
	print("TOUCHGROW: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
