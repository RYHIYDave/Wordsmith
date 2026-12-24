## FLOOR 7 PAINTED ANEW, ITS PICTURES (`--only=ledgeanew --floor=7 --placesanew=7 --shots=<dir> --phone=1266x585 --touch=1`; without
## --placesanew the same places as they are today). `--at=x,y;x,y`: other places. `--part=walk`: every screen of the way, without the HUD.
## `--part=shadow`: her shadow, step by step. `--part=film`: with --write-movie (tools/ledge_film.sh). The way it walks, fights and films is check_prison.gd's.
extends "res://scripts/check_prison.gd"

const Places := preload("res://scripts/places_anew.gd")
const FLOORS := {
	7: {
		"laying": "floor7v3",
		"views": {"first": Vector2(301.5, 21.5), "fight": Vector2(163.5, 130.5), "great": Vector2(94.5, 163.5), "look": Vector2(172.5, 125.0), "hall": Vector2(25.5, 220.5)},
		"who": {"fight": [["crawler", -2.0, -1.2], ["crawler", 0.6, 2.2], ["vulture", 2.4, 1.4], ["crawler", -1.2, 2.6], ["cultist", -3.4, 2.4], ["dagger", 1.0, 3.8], ["chanter", -3.6, -2.6], ["vulture", 3.0, -2.0]]},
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
	print("LEDGE floor %d, %s, %s: %s" % [n, lay, tag, "made" if M.prison_anew != null else "today's look"])
	if M._arg("part") == "walk":
		await _walk(lay, tag)
		return
	if M._arg("part") == "film":
		await call("_film_%d" % n)
		return
	if M._arg("part") == "shadow":
		await _shadow()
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
		# (the great thing: her shadow as it stands over him, the third time)
		if v == "great" and M.prison_anew != null:
			M.prison_anew.shadow_now(2)
			await M._wait(2.0)
		await M._wait(0.2 if v == "fight" else 0.1)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s_%s.png" % [dir, v, tag])
		_layers(false)
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s_%s_bare.png" % [dir, v, tag])
		print("LEDGE %s %s: draw calls %d; textures %.1f MB" % [v, tag, _calls(), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])
		_layers(true)
	print("LEDGE DONE (%s)" % tag)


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
	print("LEDGE BOSS DONE (%s): most draw calls %d" % [tag, most])


## Her shadow, each of the three times, a picture every fifth of a second (`--at=k`: only that one).
func _shadow() -> void:
	var P = _m.prison_anew
	for k in 3:
		if _m._arg("at") != "" and int(_m._arg("at")) != k:
			continue
		var i := int((P._way_pts.size() - 1) * (float(P.SHADOWS[k][0]) + 0.02))
		_h.world = Vector2(P._way_pts[i][0], P._way_pts[i][1])
		_h._place()
		_clear(_h.world, 40.0)
		await _m._wait(1.4)
		_quiet()
		P.shadow_now(k)
		for f in 24:
			await _m._wait(0.18)
			if P._her.is_empty():
				break
			await RenderingServer.frame_post_draw
			_m.get_viewport().get_texture().get_image().save_jpg("%s/her%d_%02d.jpg" % [_dir, k, f], 0.9)
	print("LEDGE SHADOW DONE; %s" % P.held())


# --- the films ---

func _clear(at: Vector2, r: float) -> void:
	for m in _m._monsters.list:
		if is_instance_valid(m) and not m.boss and m.world.distance_to(at) < r:
			m.world = Vector2(-50, -50)
			m.state = "sleep"
			m._place()


## A place on the way, by how far along it is (0 where he comes in, 1 the eyrie).
func _at(f: float) -> Vector2:
	var P: Array = _m.prison_anew._way_pts
	var q: Array = P[clampi(int(f * (P.size() - 1)), 0, P.size() - 1)]
	# (the shortest way hugs the mountain: out from it, to the road's middle)
	var at := Vector2(q[0], q[1])
	for k in 5:
		if _m.map.walkable(floori(at.x + 1.6), floori(at.y + 1.6)) and _m.map.walkable(floori(at.x + 1.1), floori(at.y + 1.1)):
			at += Vector2(0.5, 0.5)
	return at


## The Ledge Road's film (laying floor7v3): the first steps in; her shadow, small; a pack on the road; the bridge that hangs, and her shadow nearer; a lookout; what
## she has carried home, and her shadow that stops; the eyrie: her entrance and her fight.
func _film_7() -> void:
	_h.world = _at(0.0)
	_clear(_h.world, 60.0)
	await _for(5.5)
	_quiet()
	_mark("in")
	await _for(1.0)
	await _to(_at(0.045), false, 6.0)
	_mark("first")
	_clear(_at(0.18), 45.0)
	_h.world = _at(0.145)
	await _for(0.3)
	await _to(_at(0.205), false, 7.0)
	_mark("fight")
	_clear(_at(0.36), 40.0)
	_h.world = _at(0.325)
	_pack(_at(0.36), [["crawler", 0, 0], ["vulture", 1.4, 1.2], ["crawler", -1.6, -1.6], ["cultist", -2.6, 1.0], ["dagger", 0.8, -1.4], ["vulture", -2.0, 2.2], ["crawler", 1.8, -2.4]])
	await _for(0.3)
	await _to(_at(0.375), true, 12.0)
	_mark("bridge")
	_clear(_at(0.47), 45.0)
	_h.world = _at(0.435)
	await _for(0.3)
	var b: Array = _m.prison_anew.head["more"]["bridge"]
	await _to(Vector2(b[0] - 1.0, b[1] - 1.5), false, 9.0)
	await _for(2.2)
	_mark("look")
	var l: Array = _m.prison_anew.head["more"]["looks"][1]
	_clear(Vector2(l[0], l[1]), 40.0)
	_h.world = Vector2(l[0] + 6.0, l[1] - 5.0)
	await _for(0.3)
	await _to(Vector2(l[0] + 0.5, l[1] - 0.5), false, 5.0)
	await _for(2.2)
	_mark("third")
	_clear(_at(0.73), 45.0)
	_h.world = _at(0.695)
	await _for(0.3)
	await _to(_at(0.735), false, 6.0)
	await _for(3.6)
	_mark("hall")
	_clear(_at(0.95), 40.0)
	_h.world = _at(0.935)
	await _for(0.4)
	# (till she is met: her scene takes him over)
	var w := 0.0
	while w < 14.0 and not (_m._doors._met and _m._doors.intro_t > 0.0):
		var on: Vector2 = _at(0.99) - _h.world
		if w > 4.0 or on.length() < 1.0:
			on = _m._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss)[0].world - _h.world
		_go(_screen(on))
		w += await _frame()
	_go(Vector2.ZERO)
	while _m._doors.intro_t > 0.0:
		await _frame()
	print("FILMHALL walked %.1f s till her scene" % w)
	var q = _m._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss)[0]
	var t := 0.0
	while t < 16.0 and is_instance_valid(q) and not q.dead:
		var side := Vector2(0.7, -0.7) if fposmod(t, 9.0) < 4.5 else Vector2(-0.7, 0.7)
		var d: Vector2 = q.world - _h.world
		var to: Vector2 = q.world + side * 2.2 + Vector2(0.5, 0.5) - _h.world
		_go(_screen(to) if to.length() > 0.7 else Vector2.ZERO)
		if d.length() <= 3.4:
			_h._turn(d.normalized())
		_h.auto_attack = d.length() <= 3.4
		t += await _frame()
	_go(Vector2.ZERO)
	_mark("end")
	print("LEDGE FILM DONE")

