## ANDROID'S SCREEN (his words, 13 Dec 2026, on an Android phone: “Android screen is getting cut off in the corners and the
## inventory proportions are wrong”): `--only=androidscreen --touchfit=1 --phone=WxH [--safe=L,T,R,B] [--corner=R] [--hole=D]`.
## Sized as the phone sizes itself (main.gd fit_screen's touch rule, `--touchfit=1`), the game pictured in play, the gear screen,
## the pause panel, the wordsmith's page and the start screen; each picture at the phone's own pixels, and a copy with the
## phone's rounded corners (radius `--corner`, screen pixels) and a camera hole at the left short edge (diameter `--hole`) laid
## over it in red. What falls under them, a line a thing: the HUD's place name, life globe, small map, pause button, INVENTORY,
## flask, attack plates and swipe plate, and on the gear screen its tabs, DONE and its bag; how many of its pixels. Then the sum,
## ANDROID. (A desktop window stands in for the phone: the safe area is what `--safe` says Android reports.)
extends RefCounted

var M
var h
var dir := ""
var n := 0
var bad: Array = []
var corner := 0.0
var hole := 0.0
var k := 1.0
## (`--holeside=r`: the camera on the right, the phone turned over)
var hole_right := false
## (`--more=1`: the pictures of a whole fight, a piece of gear's card and a shop as well)
var more := false


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("ANDROID %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _frames(c: int) -> void:
	for i in c:
		await M.get_tree().process_frame


## Under the corners or the hole: a screen pixel.
func _masked(x: float, y: float, W: float, H: float) -> bool:
	if corner > 0.0:
		for c in [Vector2(corner, corner), Vector2(W - corner, corner), Vector2(corner, H - corner), Vector2(W - corner, H - corner)]:
			var inx: bool = (x < corner and c.x == corner) or (x > W - corner and c.x == W - corner)
			var iny: bool = (y < corner and c.y == corner) or (y > H - corner and c.y == H - corner)
			if inx and iny and Vector2(x, y).distance_to(c) > corner:
				return true
	if hole > 0.0:
		var hc := Vector2(W - hole * 0.7 - hole / 2.0 if hole_right else hole * 0.7 + hole / 2.0, H / 2.0)
		if Vector2(x, y).distance_to(hc) < hole / 2.0:
			return true
	return false


## The screen as the phone shows it, at its own pixels (the view's picture, k screen pixels to one), and the masked copy.
func _shot(name: String) -> Image:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	var win: Vector2i = DisplayServer.window_get_size()
	img.resize(img.get_width() * int(k), img.get_height() * int(k), Image.INTERPOLATE_NEAREST)
	# (the view drawn whole in the middle of the window, a remainder of a few pixels round it: as the engine lays it)
	var full := Image.create(win.x, win.y, false, img.get_format())
	full.fill(Color(0.024, 0.027, 0.035))
	full.blit_rect(img, Rect2i(Vector2i.ZERO, img.get_size()), Vector2i((win.x - img.get_width()) / 2, (win.y - img.get_height()) / 2))
	full.save_png("%s/%s.png" % [dir, name])
	var m: Image = full.duplicate()
	var boxes: Array = []
	var cr := int(corner) + 2
	if corner > 0.0:
		boxes += [Rect2i(0, 0, cr, cr), Rect2i(win.x - cr, 0, cr, cr), Rect2i(0, win.y - cr, cr, cr), Rect2i(win.x - cr, win.y - cr, cr, cr)]
	if hole > 0.0:
		boxes.append(Rect2i(win.x - int(hole * 2.5) if hole_right else 0, int(win.y / 2.0 - hole), int(hole * 2.5), int(hole * 2.0)))
	for b in boxes:
		for y in range(maxi(0, b.position.y), mini(win.y, b.end.y)):
			for x in range(maxi(0, b.position.x), mini(win.x, b.end.x)):
				if _masked(x, y, win.x, win.y):
					var c: Color = m.get_pixel(x, y)
					m.set_pixel(x, y, c.lerp(Color(1, 0, 0), 0.75))
	m.save_png("%s/%s_masked.png" % [dir, name])
	return full


## How many screen pixels of a rect (game pixels, from the view's top left) fall under the corners or the hole.
func _under(name: String, r: Rect2) -> int:
	var win: Vector2i = DisplayServer.window_get_size()
	var view: Vector2 = M.get_viewport().get_visible_rect().size
	var off := Vector2((win.x - view.x * k) / 2.0, (win.y - view.y * k) / 2.0)
	var a: Vector2 = r.position * 2.0 * k + off
	var b: Vector2 = r.end * 2.0 * k + off
	var c := 0
	var y := a.y
	while y < b.y:
		var x := a.x
		while x < b.x:
			if _masked(x, y, win.x, win.y):
				c += 1
			x += 1.0
		y += 1.0
	if c > 0:
		print("ANDROID   under the corners or the hole: %s, %d screen pixels (its box %s game px)" % [name, c, r])
	return c


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	corner = float(M._arg("corner")) if M._arg("corner") != "" else 0.0
	hole = float(M._arg("hole")) if M._arg("hole") != "" else 0.0
	hole_right = M._arg("holeside") == "r"
	more = M._arg("more") == "1"
	var win: Vector2i = DisplayServer.window_get_size()
	var view: Vector2 = M.get_viewport().get_visible_rect().size
	k = roundf(float(win.x) / view.x) if view.x > 0.0 else 1.0
	var s: Dictionary = M.safe_insets()
	print("ANDROID screen %s: %d screen px to a picture px, %d to a game px; the game %s game px; safe insets (game px) %s; corner radius %.0f px, hole %.0f px; the switch %s" % [win, k, k * 2, view / 2.0, s, corner, hole, M._arg("androidfit")])
	M._touch.on = true
	M.go_to("floor1", "start")
	await M._wait(2.5)
	h.unhurt = true
	await _shot("a_play")
	if more:
		# (A FIGHT, the whole HUD up: the hero set beside the nearest of the floor's monsters, and left to it a while)
		var best = null
		var bd := INF
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < bd:
				bd = m.world.distance_to(h.world)
				best = m
		if best != null:
			h.world = best.world + Vector2(-1.2, 0.4)
		await M._wait(1.6)
		await _shot("a_fight")
	var hud = M._hud
	var mini = M._mini
	var ho: Vector2 = hud.position / 2.0
	var mo: Vector2 = mini.position / 2.0
	var W := floorf(mini.size.x / 2.0)
	var mw := minf(66.0, floorf(W * 0.2))
	var hits := 0
	var place_w: float = preload("res://scripts/pixel_font.gd").width(hud._place_name())
	var items := [["the place's name", Rect2(Vector2(4, 3) + ho, Vector2(place_w, 8))], ["the life globe", Rect2(Vector2(5, 15) + ho, Vector2(28, 28))],
		["the small map", Rect2(Vector2(W - mw - 4, 4) + mo, Vector2(mw, mini.MH))], ["the pause button", Rect2(Vector2(W - 18, mini.MH + 7) + mo, Vector2(14, 12))],
		["INVENTORY", Rect2(hud._inv_button.position + ho, hud._inv_button.size)], ["the flask", Rect2(hud._flask.position + ho, hud._flask.size)],
		["the swipe plate", Rect2(hud._lunge.position + ho, hud._lunge.size)]]
	for i in hud._plates.size():
		if hud._plates[i] is Rect2:
			items.append(["attack plate %d" % i, Rect2(hud._plates[i].position + ho, hud._plates[i].size)])
	for it in items:
		hits += 1 if _under(it[0], it[1]) > 0 else 0
	_line(hits == 0, "in play: %d of the HUD's %d things under the corners or the hole" % [hits, items.size()])
	# THE GEAR SCREEN
	var inv = M._inv
	inv.toggle()
	await M._wait(0.5)
	await _shot("b_gear")
	if more:
		# (a piece of gear's card up: what he wears in his weapon's slot, picked as a finger picks it)
		var slot := ""
		for sl in M.loot.EQUIP:
			if M.loot.gear.get(sl) != null:
				slot = sl
				break
		if slot != "":
			inv._picked = {"action": "worn", "where": slot, "item": M.loot.piece(slot)}
			inv.queue_redraw()
			await M._wait(0.4)
			await _shot("b_gear_card")
			inv._picked = {}
			inv.queue_redraw()
			await _frames(3)
		print("ANDROID   the gear screen: its half %s game px, the window's %s; the inventory at %s, %s game px; a piece's card: %s" % [Vector2(inv._hw(), inv._vh()) / 2.0, view / 2.0, inv.position / 2.0, inv.size / 2.0, slot])
	var io: Vector2 = inv.position / 2.0
	var gh := 0
	var gi := 0
	# (the gear screen lays its parts out in its panel's own place, the screen's halves swapped round to it: each put back where
	# it is drawn, inventory.gd _to_screen)
	var gr := func(r: Rect2) -> Rect2: return Rect2(inv._to_screen(r.position) / 2.0 + io, r.size / 2.0)
	for t in inv._tabs:
		gi += 1
		gh += 1 if _under("gear tab " + str(t["page"]), gr.call(t["r"])) > 0 else 0
	gi += 1
	gh += 1 if _under("the gear screen's DONE", gr.call(inv._done)) > 0 else 0
	for e in inv._hits:
		gi += 1
		gh += 1 if _under("gear screen's " + str(e[1]), gr.call(e[0])) > 0 else 0
	for c in inv._cells:
		gi += 1
		gh += 1 if _under("a bag or word cell", gr.call(c["r"])) > 0 else 0
	# (its parts inside the screen: the bag's lowest and rightmost cells against the view; its tabs clear of DONE)
	var lowest := 0.0
	var right := 0.0
	for c in inv._cells:
		if not bool(c["worn"]):
			var sr: Rect2 = gr.call(c["r"])
			lowest = maxf(lowest, sr.end.y)
			right = maxf(right, sr.end.x)
	var under_done := []
	for t in inv._tabs:
		if (t["r"] as Rect2).intersects(inv._done):
			under_done.append(str(t["page"]))
	var vh := view.y / 2.0
	var vw := view.x / 2.0
	_line(gh == 0 and lowest <= vh and right <= vw and under_done.is_empty(), "the gear screen: %d of its %d buttons and cells under the corners or the hole; the bag's lowest cell's foot at %.0f of the view's %.0f game px, its rightmost edge at %.0f of %.0f; tabs under DONE: %s" % [gh, gi, lowest, vh, right, vw, under_done])
	inv.toggle()
	await _frames(4)
	mini.show_panel("pause")
	await _frames(4)
	await _shot("c_pause")
	var ph := 0
	for e in mini._hits:
		ph += 1 if _under("pause panel's " + str(e[1]), Rect2((e[0] as Rect2).position + mo, (e[0] as Rect2).size)) > 0 else 0
	_line(ph == 0, "the pause panel: %d of its buttons under the corners or the hole" % ph)
	mini.show_panel("")
	await _frames(4)
	M.go_to("town", "start")
	await M._wait(2.0)
	# (THE WORDSMITH'S TALK, which opens by itself over everything in town: each line pictured, how far its last row is from the row of dashes; then heard, so that the pages lie bare)
	# (and the longest he says later)
	if M.talk_up():
		var TT := preload("res://scripts/town_talk.gd")
		M.talk.lines += ["wordsmith.remind", "wordsmith.meld", "wordsmith.word"].map(func(k): return TT.pick(M, k))
	var i := 0
	var low := []
	while M.talk_up() and i < 12:
		var P = M.talk
		P.t = 9.0
		await _frames(3)
		if M.talk.foot > M.talk.dashes - 3.0:
			low.append(i + 1)
		await _shot("d_talk_%d" % (i + 1))
		P.on()
		i += 1
		await _frames(2)
	_line(i > 0 and low.is_empty(), "the wordsmith's talk: %d lines; into the row of dashes: %s" % [i, low])
	inv.open_wordsmith()
	await M._wait(0.5)
	await _shot("d_wordsmith")
	inv.toggle()
	await _frames(4)
	if more:
		inv.open_shop("armourer")
		await M._wait(0.6)
		await _shot("d_shop")
		inv.toggle()
		await _frames(4)
	var ts = M.title_up(M.place)
	await M._wait(1.0)
	await _shot("e_title")
	var L: Dictionary = ts.layout()
	var th := 0
	for r in L["rects"]:
		th += 1 if _under("a start screen button", r as Rect2) > 0 else 0
	_line(th == 0, "the start screen: %d of its buttons under the corners or the hole" % th)
	print("ANDROID: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
