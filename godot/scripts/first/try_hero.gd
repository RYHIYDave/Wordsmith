## EVERY MOVE OF A HERO DRAWN NEW, ONCE, SEEN (`--only=firsttry --of=<hero>`; for any of them, and for one as he was: `--heroesfirst=0`): <shots>/<hero>.png: a row a move, six pictures of it, he in the
## middle; under it on the log TRY <move>: the lists he was shown in, and FIRST MISSING (first.gd) for each he was asked for and has not. Meant for the packed copy: there his old pictures are not.
##   --held=crook,ebb: with these looks in his hand (skins.gd), his taps again in each     --town=1: in town too     --mem=1: what the pictures hold, in town and on the floor
extends "res://scripts/first/whole.gd"

const PICS := 6
const File_ := preload("res://scripts/first/first.gd").File
const CUT := Vector2i(300, 250)
var _pages: Array = []


func _snap_him() -> Image:
	# (only what is kept is drawn: it wants --fixed-fps)
	RenderingServer.render_loop_enabled = true
	for i in 2:
		await RenderingServer.frame_post_draw
	RenderingServer.render_loop_enabled = false
	var all: Image = M.get_viewport().get_texture().get_image()
	var at: Vector2 = M.get_viewport().get_canvas_transform() * (h.global_position - Vector2(0.0, 52.0))
	at *= Vector2(all.get_size()) / M.get_viewport().get_visible_rect().size
	var r := Rect2i(Vector2i(at.round()) - CUT / 2, CUT)
	var out := Image.create(CUT.x, CUT.y, false, Image.FORMAT_RGB8)
	var in_ := r.intersection(Rect2i(Vector2i.ZERO, all.get_size()))
	all.convert(Image.FORMAT_RGB8)
	out.blit_rect(all, in_, in_.position - r.position)
	return out


## `does` while `secs` go by; six pictures of it, from `from` on.
func _row(what_: String, secs: float, does: Callable, from := 0.05) -> void:
	_told = {}
	var pics: Array = []
	var was: int = File_.loads.size()
	var most := 0.0
	var t := 0.0
	while t < secs:
		does.call(t)
		if pics.size() < PICS and t >= from + (secs - from) * pics.size() / PICS:
			pics.append(await _snap_him())
		await _go(1.0 / 30.0)
		t += 1.0 / 30.0
		most = maxf(most, h.first.held() if h.first != null else 0.0)
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_dir = Vector2.ZERO
	_pages.append(pics)
	var came: Array = File_.loads.slice(was)
	print("TRY %s: %s | %d sheets came, the slowest %.1f ms; of his %.1f MB held" % [what_, " > ".join(_told.get("lists", [])), came.size(), came.reduce(func(a, q): return maxf(a, q[2]), 0.0), most])


func _rest_(secs := 1.0) -> void:
	h.auto_attack = false
	h.auto_whirl = false
	h.touch_aim = {}
	await _play(secs)
	_clear_waits()
	h._turn(side)


func _mem(where: String) -> void:
	print("TRY MEMORY %s: pictures %.1f MB, all %.1f MB" % [where, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0, Performance.get_monitor(Performance.MEMORY_STATIC) / 1048576.0])


func _moves_(where: String) -> void:
	var goes := func(t: float) -> void: h.auto_dir = _on_screen(side.rotated(t * 2.6))
	await _row(where + "stands", 1.2, func(_t: float) -> void: pass)
	await _row(where + "goes", 2.4, goes)
	await _rest_(0.5)
	var taps := func(t: float) -> void:
		h.touch_aim = {0: h.world + side * 2.5}
		h.auto_attack = t < 2.4
	await _row(where + "taps", 2.8, taps)
	await _rest_(1.8)
	await _row(where + "taps, going", 2.8, func(t: float) -> void:
		taps.call(t)
		goes.call(t))
	await _rest_(1.8)
	await _play(1.5)
	await _row(where + "hold", 2.4, func(t: float) -> void:
		h.touch_aim = {0: h.world + side * 2.5, 1: h.world + side * 3.0}
		h.auto_whirl = t < 1.6)
	await _rest_(1.8)
	await _row(where + "roll", 0.7, func(t: float) -> void:
		if t < 0.03:
			h.auto_roll = h.world + side * 2.5)
	await _rest_()
	await _row(where + "swipe and hold", 3.4, func(t: float) -> void:
		if t < 0.03:
			h.aim_hold.start(side, "test", 6.0)
		elif h.aim_hold.held and t > 2.2:
			h.aim_hold.let_go()
		elif h.aim_hold.held:
			h.aim_hold.aim(side.rotated(0.9 * sin(t * 3.2)))
		h.auto_dir = _on_screen(side.orthogonal()) if t > 1.2 and t < 2.0 else Vector2.ZERO)
	h.aim_hold.clear()
	await _rest_(1.8)
	for behind in [false, true]:
		await _row(where + "struck " + ("behind" if behind else "before"), 0.8, func(t: float) -> void:
			if t < 0.03:
				if h.kit != null and h.kit.has_method("rocked"):
					h.kit.rocked(behind)
				elif h.kit != null and h.kit.get("_struck_list") != null:
					# (who reads it off a blow that truly lands, and off who stands nearest: one laid on her, from before or behind)
					var m = M._monsters.call_up(M._monsters.list[0].kind if not M._monsters.list.is_empty() else "skeleton", h.world + h.face * (-0.9 if behind else 0.9), 900, h.face)
					h.unhurt = false
					h.life = h.max_life
					h.hurt_by(h.max_life * 0.3, "phys", [], {}, m, m.world if m != null else h.world + h.face)
					h.unhurt = true
				elif h._anew() and h.Moves.ON:
					h.moves.struck(h, side if behind else -side)
				else:
					h.painted.struck(side if behind else -side))
		await _rest_()


func _falls_() -> void:
	h.unhurt = false
	h.alive = false
	h._down_for = 0.0
	await _row("falls", 2.0, func(t: float) -> void: h._down_for = t)
	h.alive = true
	h._down_for = 0.0
	h.unhurt = true
	await _rest_()


func run(main, hero, d: String) -> void:
	seed(20270101)
	File_.loads = []
	await start(main, hero, d)
	who = M._arg("of") if M._arg("of") != "" else "mage"
	side = Vector2(0.94, -0.34).normalized()
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor4", "start")
	await M._wait(1.6)
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	M.loot.words = {}
	M._touch.set_process(false)
	h.in_town = false
	RenderingServer.render_loop_enabled = false
	_clear()
	var room := _place()
	h.world = room
	h._place()
	M.get_tree().process_frame.connect(_still)
	for w in (Array(M._arg("arms").split(",")) if M._arg("arms") != "" else ["greatsword"]) if who == "warrior" else [""]:
		await ready(who, [w] if w != "" else [])
		# (--arms=two: the Gladiator with two swords)
		if who == "gladiator" and M._arg("arms") != "":
			preload("res://scripts/heroes/six_arms.gd").arm(M.loot, M._arg("arms"))
			M.loot.derive()
			h.dress(M.loot.gear["mainhand"], M.loot.gear["offhand"])
		M._kit_look()
		h.unhurt = true
		h.world = room
		h._place()
		await _play(0.8)
		# (--just=town: the town alone, with the way home; =held: what he holds alone)
		if M._arg("just") == "":
			await _moves_(w + " " if w != "" else "")
	if M._arg("just") == "":
		await _falls_()
	for look in Array(M._arg("held").split(",", false)):
		M.loot.gear["mainhand"] = (M.loot.gear["mainhand"] as Dictionary).duplicate(true)
		# (body0 to body3: one of the six's own weapons by its make, the last the rare ones')
		if look.begins_with("body"):
			var k := int(look.trim_prefix("body"))
			M.loot.gear["mainhand"].merge({"base": str(h.kit.Bodies[mini(k, 2)]), "rarity": 3 if k > 2 else 0}, true)
		else:
			M.loot.gear["mainhand"] = M.loot.unique_piece(look)
		M.loot.derive()
		h.dress(M.loot.gear["mainhand"])
		await _play(0.5)
		print("TRY HELD %s: %s, his pictures %s" % [look, h.skin, h.first.file.d["sheets"][0] if h.first != null else "-"])
		await _row("taps with " + look, 2.0, func(t: float) -> void:
			h.touch_aim = {0: h.world + side * 2.5}
			h.auto_attack = t < 1.7)
		await _rest_(1.0)
	_mem("floor")
	# (the town last: its first talk lets nobody out again)
	if M._arg("town") == "1":
		M.get_tree().process_frame.disconnect(_still)
		h.lean = Vector2.ZERO
		M.go_to("town", "start")
		await M._wait(3.0)
		_mem("town")
		if M.sight != null:
			M.sight.see_all()
		await _row("in town, stands", 1.2, func(_t: float) -> void: pass)
		await _row("in town, goes", 2.4, func(t: float) -> void: h.auto_dir = Vector2.from_angle(t * 2.6))
		# (out of the portal: thrown home, portal.gd HOMES)
		var P = M.town.portal
		if P != null:
			h.auto_dir = Vector2.ZERO
			h.world = Vector2(P.at.x + P.LANDS.x, P.at.y + P.LANDS.y)
			h._place()
			await _play(0.6)
			P.come_out()
			await _row("flies home", 2.3, func(_t: float) -> void: pass)
	var hand: Array = File_.loads.filter(func(q): return not q[1]).slice(0, h.first.file.hot.size() if h.first != null else 0)
	print("TRY LOADS as he comes onto a floor: %d sheets, %.1f MB, %.0f ms together" % [hand.size(), hand.reduce(func(s, q): return s + q[3], 0.0), hand.reduce(func(s, q): return s + q[2], 0.0)])
	var mid: Array = File_.loads.filter(func(q): return q[1])
	mid.sort_custom(func(a, b): return a[2] > b[2])
	print("TRY LOADS in the middle of a fight: %d; the slowest: %s" % [mid.size(), ", ".join(mid.slice(0, 4).map(func(q): return "%s %.1f ms, %.2f MB" % [q[0], q[2], q[3]]))])
	var sheet := Image.create(CUT.x * PICS, CUT.y * _pages.size(), false, Image.FORMAT_RGB8)
	for y in _pages.size():
		for x in _pages[y].size():
			sheet.blit_rect(_pages[y][x], Rect2i(Vector2i.ZERO, CUT), Vector2i(x * CUT.x, y * CUT.y))
	sheet.save_png("%s/%s.png" % [dir, who])
	print("CHECK %s tried, %d moves, %d missing" % [who, _pages.size(), preload("res://scripts/first/first.gd").missing.size()])
	M.get_tree().quit()
