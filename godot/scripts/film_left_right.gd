## LEFT AND RIGHT, ON FILM (`--only=leftrightfilm --kinds=<one kind> --act=<its act> --at=<before it>,<to its true left> (`--near=<kind>`: where one of that
## kind stands) --secs=<n>
## --shots=<dir>`, with `--truehand=1` or without; `--place=floorN`; facings.gd TRUE_HAND, check_left_right.gd): one act of a kind made
## at the hero in its own place, facing down and to the left and then up and to the left, the hero standing at one spot before it; the
## ground that counts, asked of the fight as the check asks it, laid pale over the floor from a moment before each blow to a moment
## after (for the film only). Every frame saved, sixty to a second: shown at thirty, half speed.
extends "res://scripts/check_left_right.gd"

const CELL := 0.3
var tint: Node2D
var cells: Array = []  # [act's clock, where]
var clock := -1.0


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	mgr = M._monsters
	P = mgr.perils
	if M.sight != null:
		M.sight.see_all()
	h.stats["dodge"] = 0.0
	h.stats["block_chance"] = 0.0
	h.practice = true
	var kind: String = M._arg("kinds")
	var rec := {}
	for r in _who():
		if rec.is_empty():
			rec = r
	rec["art"] = BakedFigure.new(DIR, rec["drawn"], mgr._info, false, true)
	# (where it stands on its floor, or the widest ground near there)
	for m in mgr.list:
		if is_instance_valid(m) and m.kind == (M._arg("near") if M._arg("near") != "" else kind):
			C = m.world
			break
	C = _widest(C)
	tint = Node2D.new()
	tint.draw.connect(_tinted)
	P.add_child(tint)
	P.move_child(tint, 0)
	var A := []
	var i := -1
	var keep_main = mgr.main
	var at: PackedStringArray = M._arg("at").split(",")
	var n_f := 0
	for f in [Vector2(0, 1), Vector2(-1, 0)]:
		RenderingServer.render_loop_enabled = false
		_still(true)
		mgr.main = null
		_sweep()
		var probe = _make(rec, f)
		A = acts_of(probe.h2)
		_sweep()
		i = A.find_custom(func(a): return str(a["id"]) == M._arg("act"))
		cells = []
		var x := -1.0
		while x < 7.0:
			var y := -3.6
			while y < 3.7:
				for q in _play(rec, i, f, Vector2(x, y))["hits"]:
					cells.append([q[0], C + f * x + _left(f) * y])
				y += CELL
			x += CELL
		mgr.main = keep_main
		h.fx.clear()
		h.life = h.max_life
		h.world = C + f * 3.0
		for k in (400 if n_f == 0 else 30):
			await M.get_tree().process_frame
		var m = _make(rec, f)
		h.world = C + f * float(at[0]) + _left(f) * float(at[1])
		h.face = -f
		h._place()
		m.art.fetch()
		var act = null
		_still(false)
		h.set_process(true)
		M.set_process(false)
		RenderingServer.render_loop_enabled = true
		clock = -0.4
		# (the picture's middle between the two of them)
		var cam: Camera2D = M.get_viewport().get_camera_2d()
		var eye := Iso.to_screen(C.x + f.x * 2.2, C.y + f.y * 2.2)
		var act_i: int = i
		# (a moment's stand before it begins)
		for k in int((0.4 + float(M._arg("secs"))) * 60.0):
			var dt := 1.0 / 60.0
			clock += dt
			h.life = maxf(h.life, h.max_life * 0.5)
			# (no door line and no entrance holds it)
			m.waits = false
			m._said_t = 0.0
			if act == null and clock <= 0.0:
				m.face = f
				m._anim_t += dt
				m._place()
				m._show()
			elif act == null:
				# (begun on a hero dead ahead, as the check begins it)
				var stood: Vector2 = h.world
				h.world = C + f * 3.0
				m.state = "chase"
				_begin(m, A, i)
				act = m.h2.act
				h.world = stood
			if act != null and is_instance_valid(m):
				if m.h2.act == null or not is_same(m.h2.act, act):
					# (over: it stands)
					m._cd = 9.0
					m.h2.act = null
					m._anim_t += dt
				else:
					m._cd = 9.0
					m.step(dt, h)
				P._process(dt)
			cam.global_position = eye
			cam.reset_smoothing()
			# (the buttons, cards and names off the picture: the ground is what it is about)
			for c in M.find_children("*", "CanvasLayer", true, false):
				if c.layer > 0:
					c.visible = false
			tint.queue_redraw()
			P.queue_redraw()
			await M.get_tree().process_frame
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_jpg("%s/f%04d.jpg" % [dir, n_f], 0.95)
			n_f += 1
		clock = -9.0
		_sweep()
	print("LEFTRIGHT FILM at %s, room %s" % [C, M.map.w])
	print("LEFTRIGHT FILM %s: %d frames" % [M._arg("act"), n_f])


func _still(on: bool) -> void:
	for o in [M, h, mgr, P]:
		o.set_process(not on)
	mgr.set_process(false)
	P.set_process(false)


func _widest(near: Vector2) -> Vector2:
	var best := near
	var room := -1.0
	for dy in range(-14, 15):
		for dx in range(-14, 15):
			var p := near + Vector2(dx, dy)
			var r := 0.0
			while r < 7.0 and range(16).all(func(k): var q := p + Vector2(r, 0).rotated(k * TAU / 16.0); return M.map.walkable(floori(q.x), floori(q.y))):
				r += 0.5
			if r - 0.02 * Vector2(dx, dy).length() > room:
				room = r - 0.02 * Vector2(dx, dy).length()
				best = p
	return best


## The ground that counts, from 0.35 s before it does to 0.2 s after.
func _tinted() -> void:
	var seen := {}
	for q in cells:
		if clock < float(q[0]) - 0.35 or clock > float(q[0]) + 0.2 or seen.has(q[1]):
			continue
		seen[q[1]] = true
		var w: Vector2 = q[1]
		var d := CELL / 2.0
		tint.draw_colored_polygon(PackedVector2Array([Iso.to_screen(w.x - d, w.y - d), Iso.to_screen(w.x + d, w.y - d), Iso.to_screen(w.x + d, w.y + d), Iso.to_screen(w.x - d, w.y + d)]),
			Color(1.0, 1.0, 0.85, 0.42))
