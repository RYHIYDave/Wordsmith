## FLOORS 6 TO 20 PAINTED ANEW, THEIR PICTURES (`--only=places --floor=6 --placesanew=6 --shots=<dir> --phone=1266x585 --touch=1`; without
## --placesanew the same places as they are today). `--at=x,y;x,y`: other places. `--part=walk`: every screen of the way, without the HUD.
## `--part=film`, floor 6's `--part=walls`: with --write-movie. The way it walks, fights and films is check_prison.gd's.
extends "res://scripts/check_prison.gd"

const Places := preload("res://scripts/places_anew.gd")
const FLOORS := {
	6: {
		"laying": "floor6v3_n2",
		"views": {"first": Vector2(22.5, 91.8), "fight": Vector2(43.5, 96.5), "great": Vector2(33.5, 92.6), "hall": Vector2(110.6, 71.6)},
		"who": {
			"fight": [["rubbling", -2.0, -1.2], ["rubbling", 0.6, 2.2], ["rubbling", 2.4, 1.4], ["rubbling", -1.2, 2.6], ["qgolem", -3.4, 3.4], ["cultist", -4.4, 0.8], ["dagger", 1.0, 3.8], ["chanter", -4.6, -3.6]],
		},
	},
}


func run(M, hero, dir: String) -> void:
	var n := int(M._arg("floor"))
	var F: Dictionary = FLOORS[n]
	hero.unhurt = true
	M.loot.taught = true
	hero.walked = 500.0
	M._touch.on = true
	NewFloor.on = true
	var lay: String = M._arg("laying") if M._arg("laying") != "" else F["laying"]
	M.visit_keep = {"place": "floor%d" % n, "seed": 4242, "layout": lay}
	await M.go_to("floor%d" % n, "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	var tag := "new" if Places.ON.has(n) else "today"
	_m = M
	_h = hero
	_dir = dir
	print("PLACES floor %d, %s, %s: %s" % [n, lay, tag, "made" if M.prison_anew != null else "today's look"])
	if M._arg("part") == "walk":
		await _walk(lay, tag)
		return
	if M._arg("part") == "film":
		await call("_film_%d" % n)
		return
	if M._arg("part") == "walls":
		await _film_walls()
		return
	if M._arg("part") == "plates":
		await _plates()
		return
	if M._arg("part") == "boss":
		await _boss_out(tag)
		return
	var spots: Dictionary = F["views"].duplicate()
	if M._arg("at") != "":
		spots = {}
		for q in M._arg("at").split(";"):
			spots["at_" + q.replace(",", "_")] = Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1)))
	var only: Array = Array(M._arg("view").split(",", false))
	var used: Array = []
	for v in spots:
		if not only.is_empty() and not only.has(v):
			continue
		hero.world = spots[v]
		hero.face = Vector2(1, 0) if v != "hall" else Vector2(0, -1)
		hero._place()
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.boss:
				m.state = "sleep"
				if m.world.distance_to(hero.world) < 20.0 and not (m.get("carvers") in ["held"]):
					m.visible = false
					m.world += Vector2(0, 400)
		await M._wait(1.6)
		if M._hud != null:
			M._hud.card = {}
			M._hud.floor_card = {}
		if M.guide != null:
			M.guide._speak = {}
		hero.world = spots[v]
		for w in F["who"].get(v, []):
			for m in M._monsters.list:
				if is_instance_valid(m) and m.kind == w[0] and not used.has(m) and not m.boss:
					used.append(m)
					m.visible = true
					m.world = spots[v] + Vector2(w[1], w[2])
					m.face = (hero.world - m.world).normalized()
					m.state = "chase"
					m._place()
					break
		await M._wait(0.2 if v == "fight" else 0.1)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s_%s.png" % [dir, v, tag])
		_layers(false)
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s_%s_bare.png" % [dir, v, tag])
		print("PLACES %s %s: draw calls %d; textures %.1f MB" % [v, tag, _calls(), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])
		_layers(true)
	print("PLACES DONE (%s)" % tag)


func _layers(v: bool) -> void:
	for n in _m.get_tree().root.find_children("*", "CanvasLayer", true, false):
		n.visible = v


func _calls() -> int:
	var c := 0
	for ty in [Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_TYPE_CANVAS]:
		c += _m.get_viewport().get_render_info(ty, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)
	return c


## The boss's own entrance and the first of his fight, a picture every 0.4 s.
func _boss_out(tag: String) -> void:
	var b = _m._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss)[0]
	_h.world = b.world + Vector2(0.5, 11.0)
	_h._place()
	await _m._wait(1.0)
	_go(_screen(Vector2(0, -1)))
	var most := 0
	for i in 40:
		if i == 5:
			_go(Vector2.ZERO)
		await _m._wait(0.4)
		_h.life = _h.max_life
		await RenderingServer.frame_post_draw
		most = maxi(most, _calls())
		_m.get_viewport().get_texture().get_image().save_jpg("%s/boss_%s_%02d.jpg" % [_dir, tag, i], 0.92)
	print("PLACES BOSS DONE (%s): most draw calls %d" % [tag, most])


## The boss's hall with nobody in it, a dot to a dot, for drawn pages (tools/unfinished_drawn.py): first with him in his wall's place, then
## his hole in the cliff and the sun through it.
func _plates() -> void:
	var b = _m._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss)[0]
	var p: Vector2 = b.world
	print("PLATES he is at %s, zoom %s" % [p, _m.get_viewport().get_camera_2d().zoom])
	for out in [false, true]:
		# (he himself is far off: only his place is looked at; told that he is free, his wall opens)
		b.world = p + Vector2(0, 400)
		b.state = "sleep"
		if out:
			b.h2.a1["form"] = 1
			await _m._wait(6.0)
		for q in [Vector2(0, 0), Vector2(0, 8), Vector2(8, 4), Vector2(-8, 4), Vector2(0, 14), Vector2(-8, 12)]:
			_h.world = p + q
			_h._place()
			for m in _m._monsters.list:
				if is_instance_valid(m):
					m.visible = false
					m.modulate.a = 0.0
			_h.modulate.a = 0.0
			await _m._wait(0.7)
			var cam = _m.get_viewport().get_camera_2d()
			cam.zoom = Vector2.ONE
			_layers(false)
			for i in 3:
				_h.life = _h.max_life
				cam.zoom = Vector2.ONE
				await RenderingServer.frame_post_draw
			_m.get_viewport().get_texture().get_image().save_png("%s/plate_%s_%d_%d.png" % [_dir, "out" if out else "in", int(q.x), int(q.y)])
			_layers(true)
	print("PLATES DONE")


# --- the films ---

func _clear(at: Vector2, r: float) -> void:
	for m in _m._monsters.list:
		if is_instance_valid(m) and not m.boss and m.world.distance_to(at) < r:
			m.world = Vector2(-50, -50)
			m.state = "sleep"
			m._place()


## Floor 6's cut walls (`--part=walls`, laying floor6v3_n2): along the pit's edge, along the wall and a small fight under it, the way to his hall.
func _film_walls() -> void:
	_h.world = Vector2(30.5, 91.5)
	_clear(_h.world, 60.0)
	await _for(5.5)
	_quiet()
	_mark("in")
	await _for(0.6)
	await _to(Vector2(38.0, 90.5), false, 5.0)
	await _to(Vector2(44.5, 96.5), false, 6.0)
	await _to(Vector2(50.5, 102.5), false, 4.0)
	_mark("wall")
	_clear(Vector2(66, 34), 40.0)
	_pack(Vector2(71.0, 30.5), [["rubbling", 0, 0], ["rubbling", 1.4, 1.2], ["rubbling", -0.8, 1.6], ["cultist", 2.6, -0.4]])
	_h.world = Vector2(58.5, 36.5)
	await _for(0.3)
	await _to(Vector2(65.0, 33.0), false, 5.0)
	await _to(Vector2(71.5, 31.0), true, 10.0)
	_mark("before")
	_clear(Vector2(104, 60), 34.0)
	_h.world = Vector2(62.5, 55.5)
	await _for(0.3)
	await _to(Vector2(71.5, 49.5), false, 5.0)
	await _for(0.4)
	await _to(Vector2(88.5, 50.5), false, 6.0)
	await _to(Vector2(97.5, 54.5), false, 4.0)
	await _to(Vector2(103.5, 60.5), false, 4.0)
	await _for(1.3)
	_mark("end")
	print("PLACES FILM DONE")


## Floor 6's (laying floor6v3_n2): the first step in, he over the pit and a slab that breaks from him, a pack among the blocks, the cult's
## camp, his hall: his entrance and his first blows.
func _film_6() -> void:
	_h.world = Vector2(22.0, 91.6)
	_clear(_h.world, 60.0)
	_pack(Vector2(43.5, 96.0), [["rubbling", 0, 0], ["rubbling", 1.4, 1.6], ["rubbling", -0.6, 2.0], ["rubbling", 2.2, -0.6], ["cultist", 4.0, 2.4], ["dagger", 3.0, 0.8]])
	await _for(5.5)
	_quiet()
	_mark("in")
	await _for(2.6)
	await _to(Vector2(30.5, 92.5), false)
	await _for(1.8)
	await _to(Vector2(36.5, 93.5), false)
	await _for(1.0)
	await _to(Vector2(44.5, 97.0), true, 15.0)
	_mark("second")
	_clear(Vector2(59, 90), 30.0)
	_pack(Vector2(59.0, 84.0), [["qgolem", 0, 0], ["rubbling", 1.6, 1.0], ["rubbling", -1.6, 1.4], ["cultist", 2.0, -3.4], ["chanter", -2.4, -3.8], ["dagger", 0.6, 2.4], ["rubbling", 0.2, 3.0]])
	_h.world = Vector2(58.5, 92.5)
	await _for(0.3)
	await _to(Vector2(59.0, 82.5), true, 17.0)
	_mark("hall")
	_clear(Vector2(110, 68), 34.0)
	_h.world = Vector2(98.5, 56.0)
	await _for(0.6)
	await _to(Vector2(108.5, 66.5), false, 9.0)
	await _for(7.0)
	# (out onto the floor, where all of the light is seen that falls through his hole)
	var b = _m._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss)[0]
	await _to(Vector2(114.5, 73.0), false, 6.0)
	await _for(1.2)
	var t := 0.0
	while t < 11.0:
		var d: Vector2 = b.world - _h.world
		_go(_screen(d) if d.length() > 2.6 else Vector2.ZERO)
		if d.length() <= 2.9:
			_h._turn(d.normalized())
		_h.auto_attack = d.length() <= 2.9
		t += await _frame()
	_go(Vector2.ZERO)
	_mark("end")
	print("PLACES FILM DONE")
