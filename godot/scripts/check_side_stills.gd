## THE SIDE BOSSES' ARRIVALS, IN STILLS (--only=sidestills [--side=stoker|keys|chief|wolf] [--probe=1] --shots=<ABS dir>
## --phone=1266x585 --touch=1): the Stoker (floor 3), the two Keybearers (5), the Troll Chieftain and the Mist Wolf (9), each in his
## own place in the running game.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const WHERE := {"stoker": ["floor3", ["stoker"]], "keys": ["floor5", ["keyblade", "keyflame"]], "chief": ["floor9", ["warchief"]], "wolf": ["floor9", ["mistwolf"]]}

var M
var h


func _of(kind: String):
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == kind and not m.dead:
			return m
	return null


func _shot(path: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(path)


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	M.way_depth = maxi(M.way_depth, 9)
	DirAccess.make_dir_recursive_absolute(dir)
	for side in WHERE:
		if M._arg("side") != "" and M._arg("side") != side:
			continue
		await M.go_to("town", "down")
		await M._wait(0.3)
		await M.go_to(WHERE[side][0], "down")
		await M._wait(0.5)
		if M._arg("probe") == "1":
			await _probe(side, dir)
		else:
			await _stills(side, dir)
	print("SIDESTILLS done")


const Pics := preload("res://scripts/arrival_pics.gd")
var L  # look.gd
var _cine: CanvasLayer
var _cam_at := Vector2.ZERO
var _cam_z := 1.0
var _spots: Array = []


## The screen as a scene has it: bars, the screen's writing away, everyone still, the camera the scene's own.
func _scene_on() -> void:
	L = M.look
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.set_process(false)
	M._monsters.set_process(false)
	M._monsters.set_physics_process(false)
	M._hud.visible = false
	if M._mini != null:
		M._mini.visible = false
	for c in M.get_children():
		if c is CanvasLayer and c != M._hud:
			c.visible = false
	_cine = CanvasLayer.new()
	_cine.layer = 90
	M.add_child(_cine)
	var V: Vector2 = M.get_viewport().get_visible_rect().size
	var b := roundf(V.y * 0.09)
	for y in [0.0, V.y - b]:
		var r := ColorRect.new()
		r.color = Color.BLACK
		r.position = Vector2(0, y)
		r.size = Vector2(V.x, b)
		_cine.add_child(r)
	M.sight.see_all()


func _hero_at(w: Vector2, face: Vector2) -> void:
	h.world = w
	h.face = face.normalized()
	h.held = 99.0
	h.position = Iso.to_screen(w.x, w.y) - Vector2(0, float(M.map.lift_at(w.x, w.y)))


func _hold(secs: float) -> void:
	var n := int(secs * 30.0)
	for i in n:
		h.held = 9.0
		h._cam.zoom = Vector2(_cam_z, _cam_z)
		h.lean = _cam_at - h.position - Vector2(0, -24)
		for s in _spots:
			L.spot(s[0] / 2.0, s[1], s[2])
		await M.get_tree().process_frame


func _snap(name: String, dir: String) -> void:
	await _hold(1.2)
	await _shot("%s/%s.png" % [dir, name])


func _screen(w: Vector2) -> Vector2:
	return Iso.to_screen(w.x, w.y) - Vector2(0, float(M.map.lift_at(w.x, w.y)))


func _free(a: Array) -> void:
	for n in a:
		if is_instance_valid(n):
			n.queue_free()
	a.clear()


## Something bright over the dark: its light.
func _glow(at: Vector2, r: Vector2, c: Color, z := 52) -> Sprite2D:
	var g := GradientTexture2D.new()
	g.fill = GradientTexture2D.FILL_RADIAL
	g.fill_from = Vector2(0.5, 0.5)
	g.fill_to = Vector2(1.0, 0.5)
	g.width = 64
	g.height = 64
	var gr := Gradient.new()
	gr.set_color(0, c)
	gr.set_color(1, Color(c.r, c.g, c.b, 0.0))
	g.gradient = gr
	var s := Sprite2D.new()
	s.texture = g
	s.scale = r * 2.0 / 64.0
	s.position = at
	s.z_index = z
	var m := CanvasItemMaterial.new()
	m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	s.material = m
	L.stands.add_child(s)
	return s


func _stills(side: String, dir: String) -> void:
	await M._wait(0.3)
	var two := [_of("keyblade"), _of("keyflame")]
	_scene_on()
	var a = _of(WHERE[side][1][0])
	for k in WHERE[side][1]:
		var m = _of(k)
		m.visible = false
		m._over.visible = false
		M._monsters.list.erase(m)
	for m in M._monsters.list:
		if is_instance_valid(m):
			m._over.visible = false
			if side != "chief":
				m.visible = false
	match side:
		"stoker":
			await _stoker(a, dir)
		"keys":
			await _keys(two[0], two[1], dir)
		"chief":
			await _chief(a, dir)
		"wolf":
			await _wolf(a, dir)


func _stoker(_m, dir: String) -> void:
	var R: Dictionary = M.map.arena["room"]
	var x0 := float(R["x"])
	var y0 := float(R["y"])
	print("SIDESTILLS stoker arena %s laying %s" % [M.map.arena, load("res://scripts/new_floor.gd").pick])
	var mouth := Vector2(float(M.map.arena["furnace"]["a"]) + 2.0, y0)
	var him := mouth + Vector2(-1.3, 1.9)
	var kept: Array = []
	L.show_variant("furnace", 1.0)
	_hero_at(him + Vector2(3.3, 3.9), Vector2(-1, -1))
	var p := _screen(him)
	kept.append(Pics.put(L.stands, "stoker_feeds", p))
	_cam_at = p + Vector2(10, -28)
	_cam_z = 1.55
	_spots = [[p + Vector2(0, -60), 75.0, 0.8], [_screen(mouth), 70.0, 0.5], [h.position, 40.0, 0.7]]
	await _snap("stoker_1", dir)
	_free(kept)
	var wall := _screen(Vector2(x0, y0))
	# (the lit wall in strips, each sorted as the room's own wall is there: behind who stands on the floor before it)
	var w0 := Pics.put(L.stands, "stoker_wall", wall)
	var W := w0.texture.get_width()
	for i in range(0, W, 16):
		var s := Pics.put(L.stands, "stoker_wall", wall)
		var foot := (W - i) * 0.5 + 6.0
		s.region_enabled = true
		s.region_rect = Rect2(i, 0, mini(16, W - i), w0.texture.get_height())
		s.position.y += foot
		s.offset += Vector2(i, -foot)
		kept.append(s)
	w0.queue_free()
	kept.append(Pics.put(L.stands, "stoker_fire", _screen(mouth) + Vector2(0, -26), 20.0))
	kept.append(Pics.put(L.stands, "stoker_up", p, 40.0))
	kept.append(_glow(_screen(mouth + Vector2(-0.8, 2.2)), Vector2(300, 150), Color(1.0, 0.42, 0.1, 0.42)))
	_cam_at = p + Vector2(-105, -72)
	_cam_z = 1.3
	_spots = [[p + Vector2(0, -60), 120.0, 1.0], [_screen(mouth) + Vector2(-40, -40), 170.0, 1.0], [wall + Vector2(-150, -60), 230.0, 1.0], [h.position + Vector2(0, -20), 60.0, 0.9]]
	await _snap("stoker_2", dir)


func _keys(k, f, dir: String) -> void:
	var kept: Array = []
	_hero_at(k.world + Vector2(-3.2, 1.5), Vector2(1, -0.3))
	var a := _screen(k.world)
	var b := _screen(f.world)
	print("SIDESTILLS keys: %s %s gate %s hero %s" % [k.world, f.world, M.map.key_gate, h.world])
	kept.append(Pics.put(L.stands, "blade_bowed", a))
	kept.append(Pics.put(L.stands, "flame_bowed", b))
	kept.append(Pics.put(L.stands, "key_cold", (a + b) / 2.0 + Vector2(4, -84), 60.0))
	kept.append(_glow((a + b) / 2.0 + Vector2(4, -70), Vector2(70, 90), Color(1.0, 0.7, 0.35, 0.35)))
	_cam_at = (a + b) / 2.0 + Vector2(-70, -46)
	_cam_z = 2.3
	_spots = [[a + Vector2(0, -40), 70.0, 0.9], [b + Vector2(0, -40), 70.0, 0.9], [h.position + Vector2(0, -30), 50.0, 0.9]]
	await _snap("keys_1", dir)
	_free(kept)
	kept.append(Pics.put(L.stands, "blade_turned", a))
	kept.append(Pics.put(L.stands, "flame_turned", b))
	var to: Vector2 = h.position + Vector2(0, -46)
	# (two rows of them in the air over and under the two, great ones near, small ones far, not one before a face; each at the hero's heart)
	for q in [[44, 200, 0.8], [30, 262, 1.0], [48, 330, 1.15], [35, 398, 1.2], [21, 372, 0.95], [24, 480, 1.25], [12, 500, 0.9], [-24, 214, 0.8], [-38, 268, 1.0], [-27, 336, 1.15], [-15, 420, 1.0], [-33, 440, 1.2], [-2, 440, 1.1], [58, 250, 0.9]]:
		var ang := deg_to_rad(float(q[0]))
		var at := to + Vector2(cos(ang), -sin(ang)) * float(q[1]) * 0.8
		var d := clampi(roundi((180.0 + q[0] - 135.0) / 6.0), 0, 15)
		var s := Pics.put(L.stands, "key_%d" % d, at, 0.0, q[2])
		s.z_index = 53
		kept.append(s)
	kept.append(_glow((a + b) / 2.0 + Vector2(10, -50), Vector2(300, 190), Color(1.0, 0.5, 0.3, 0.38)))
	_cam_at = to + Vector2(178, 0)
	_cam_z = 2.0
	_spots = [[a + Vector2(0, -40), 150.0, 1.0], [b + Vector2(0, -40), 150.0, 1.0], [h.position + Vector2(0, -30), 90.0, 1.0]]
	await _snap("keys_2", dir)


## How far the floor runs open from a place, the ways nearest the eye: what is close to its near edge is behind the wood.
func _clear(w: Vector2) -> float:
	var out := 99.0
	for d in [Vector2(1, 1), Vector2(1, 0), Vector2(0, 1), Vector2(1, 0.5), Vector2(0.5, 1)]:
		var n := 0.0
		while n < 9.0 and M.map.walkable(floori(w.x + d.x * n), floori(w.y + d.y * n)):
			n += 0.5
		out = minf(out, n * (d.x + d.y))
	return out


func _chief(m, dir: String) -> void:
	var kept: Array = []
	# (his seat: in his own camp, as far up it from the near trees as leaves the hero room before him)
	var best := -1e9
	var seat: Vector2 = m.world
	for dx in range(-9, 10):
		for dy in range(-9, 10):
			var w: Vector2 = m.world + Vector2(dx, dy)
			if not M.map.walkable(floori(w.x), floori(w.y)) or not M._monsters.clear(w.x, w.y, 0.9):
				continue
			var hw := w + Vector2(-2.6, 1.9)
			if not M.map.walkable(floori(hw.x), floori(hw.y)):
				continue
			var sc: float = minf(_clear(w), 6.0) * 1.2 + minf(_clear(hw), 6.0) - w.distance_to(m.world) * 0.25
			if sc > best:
				best = sc
				seat = w
	var p := _screen(seat)
	_hero_at(seat + Vector2(-2.6, 1.9), Vector2(1, -0.7))
	print("SIDESTILLS chief %s seat %s (%.1f) hero %s boss %s" % [load("res://scripts/new_floor.gd").pick, seat, best, h.world, m.world])
	# (his own, round him: three of them left in the picture, off at a run)
	var i := 0
	for o in M._monsters.list:
		if not is_instance_valid(o) or o.kind != "brute" or o.world.distance_to(m.world) > 14.0:
			o.visible = false
			continue
		var at: Vector2 = seat + ([Vector2(1.8, -4.6), Vector2(4.8, -2.4), Vector2(-2.6, -4.4), Vector2(6.2, -5.4)][i] if i < 4 else Vector2.ZERO)
		o.visible = i < 4 and M.map.walkable(floori(at.x), floori(at.y))
		i += 1
		o.world = at
		o.face = (at - seat).normalized()
		o._set_list("walk", true)
		o._anim_t = 0.13 * i
		o._place()
		o._show()
	kept.append(Pics.put(L.stands, "chief_sits", p))
	_cam_at = p + Vector2(-50, -52)
	_cam_z = 1.7
	_spots = []
	await _snap("chief_1", dir)
	_free(kept)
	kept.append(Pics.put(L.stands, "chief_up", p, 30.0))
	for q in [[0, Vector2(-84, 6), 10, 1.0], [4, Vector2(112, -8), 0, 1.0], [1, Vector2(62, 44), 40, 0.9], [3, Vector2(-34, 52), 60, 0.9], [2, Vector2(170, -120), 0, 0.8], [5, Vector2(-150, -150), 0, 0.9], [3, Vector2(96, -200), 0, 0.8]]:
		kept.append(Pics.put(L.stands, "turf_%d" % q[0], p + q[1], q[2], q[3]))
	for j in 30:
		var g := j * 2.4
		var r := 100.0 + (j * 37 % 90)
		kept.append(Pics.put(L.stands, "clod_%d" % (j % 8), p + Vector2(cos(g) * r * 1.3, -90 + sin(g) * r), 30.0 if j % 2 else -30.0))
	_cam_at = p + Vector2(-42, -112)
	_cam_z = 1.5
	await _snap("chief_2", dir)


func _wolf(m, dir: String) -> void:
	var kept: Array = []
	_hero_at(M._free_near(m.world + Vector2(-1.5, 1.5)), Vector2(1, -1))
	var p: Vector2 = h.position
	var box := Rect2(p - Vector2(1000, 700), Vector2(2000, 1400))
	var under := Pics.mist(L.flat_layer, p, p.y, box)
	var over := Pics.mist(L.stands, p, p.y + 1.0, box)
	over.material.set_shader_parameter("foot", p.y - 20.0)
	for g in [under, over]:
		g.material.set_shader_parameter("wake", Vector4(330.0, 105.0, 1.35, 0.09))
	kept.append(under)
	kept.append(over)
	_cam_at = p + Vector2(20, -24)
	_cam_z = 1.6
	await _snap("wolf_1", dir)
	for g in [under, over]:
		g.material.set_shader_parameter("wake", Vector4(0, 0, 0, 0))
	h.face = Vector2(1, -0.6).normalized()
	var at := p + Vector2(330, 44)
	kept.append(Pics.put(L.stands, "mist_head", at + Vector2(0, -236), 236.0))
	var f2 := Pics.mist(L.stands, p, at.y + 2.0, box)
	f2.material.set_shader_parameter("foot", at.y - 34.0)
	f2.material.set_shader_parameter("rag", 26.0)
	kept.append(f2)
	_cam_at = p + Vector2(176, -160)
	_cam_z = 1.0
	await _snap("wolf_2", dir)


func _probe(side: String, dir: String) -> void:
	var a = _of(WHERE[side][1][0])
	if a == null:
		print("SIDESTILLS %s: not on the floor (%s)" % [side, M.place])
		return
	print("SIDESTILLS %s: %s at %s, face %s, title %s, state %s, art %s, r %s; start %s; laying %s" % [side, M.place, a.world, a.face, a.title, a.state, a.art.name, a.r, M.map.start, load("res://scripts/new_floor.gd").pick])
	for m in M._monsters.list:
		if is_instance_valid(m) and m.world.distance_to(a.world) < 9.0:
			print("   near: %s %s %s pack %s" % [m.kind, m.world, m.state, m.pack_id])
	var c0: Vector2 = a.world.floor()
	for y in range(int(c0.y) - 13, int(c0.y) + 14):
		var row := ""
		for x in range(int(c0.x) - 14, int(c0.x) + 15):
			row += "B" if Vector2(x, y) == c0 else ("." if M.map.walkable(x, y) else "#")
		print("   %4d %s" % [y, row])
	print("   x from %d" % (int(c0.x) - 14))
	for m in M._monsters.list:
		m.set_process(false)
	var i := 0
	for off in [Vector2(-5, 0), Vector2(0, -5), Vector2(0, 5), Vector2(5, 0)]:
		h.world = M._free_near(a.world + off)
		M.sight.see_all()
		await M._wait(0.8)
		h.held = 9.0
		h._cam.zoom = Vector2.ONE
		h.lean = (a.position - h.position) * 0.5
		await M._wait(0.3)
		await _shot("%s/probe_%s_%d.png" % [dir, side, i])
		i += 1
