## FLOORS 6 TO 20 PAINTED ANEW, THEIR PICTURES (`--only=places --floor=6 --placesanew=6 --shots=<dir> --phone=1266x585 --touch=1`; without
## --placesanew the same places as they are today). `--at=x,y;x,y`: other places. `--part=walk`: every screen of the way, without the HUD.
## `--part=film`, floor 6's `--part=walls`: with --write-movie. The way it walks, fights and films is check_prison.gd's.
extends "res://scripts/check_prison.gd"

const Places := preload("res://scripts/places_anew.gd")
const FLOORS := {
	16: {
		"laying": "floor16",
		"views": {"first": Vector2(17.8, 107.6), "great": Vector2(37.6, 95.4), "fight": Vector2(57.6, 58.6), "hall": Vector2(66.4, 32.6)},
		"who": {
			"fight": [["swan", -2.2, -1.0], ["swan", 0.8, 2.0], ["gardener", 2.4, 1.2], ["swan", -1.0, 2.6], ["groom", -3.2, 1.8], ["pguard", 1.4, -2.4], ["swan", 3.6, -0.6], ["gardener", -0.4, -3.0]],
		},
	},
	9: {
		"laying": "floor9",
		"views": {"first": Vector2(107.5, 41.5), "fight": Vector2(83.5, 53.5), "great": Vector2(60.5, 55.0), "hall": Vector2(28.5, 95.5), "glade": Vector2(59.5, 116.5), "camp": Vector2(63.5, 31.5), "yard": Vector2(94.0, 23.5), "bridge": Vector2(76.0, 62.5)},
		"who": {
			"fight": [["deer", -2.2, -1.0], ["deer", 0.8, 2.0], ["wolf", 2.4, 1.2], ["wolf", -1.0, 2.6], ["cultist", -3.2, 2.6], ["dagger", 1.4, -2.4], ["wolf", 3.6, -0.6], ["deer", -0.4, -3.0]],
		},
	},
	11: {
		"laying": "floor11",
		"views": {"first": Vector2(17.5, 56.8), "fight": Vector2(49.0, 58.5), "great": Vector2(35.0, 59.5), "hall": Vector2(94.2, 52.6)},
		# (the boss out of his sleep for the picture; how many of the windows round his square are lit in it)
		"boss_at": Vector2(98.4, 50.6), "windows": 9,
		"who": {
			"fight": [["hushed", -2.2, -1.0], ["hushed", 0.8, 2.0], ["hound", 2.4, 1.2], ["hound", -1.0, 2.6], ["watch", 3.2, -1.2], ["hushed", 1.2, -2.6], ["scribe", -3.8, -2.6], ["hound", -2.8, 1.4]],
		},
	},
	13: {
		"laying": "floor13",
		"views": {"first": Vector2(33.5, 107.5), "fight": Vector2(61.5, 67.0), "great": Vector2(77.6, 56.6), "hall": Vector2(86.5, 30.5)},
		# (which way he goes for a moment before the picture: the shadows keep step with him)
		"goes": {"great": [Vector2(1, 0), 0.6]},
		# (and how long he then waits: till the claw is open and the beak)
		"waits": {"great": 3.0},
		"who": {
			"fight": [["fieldhand", -2.2, -1.0], ["fieldhand", 0.8, 2.0], ["fieldhand", 2.4, 1.2], ["fieldhand", -1.0, 2.6], ["carter", -3.2, 2.6], ["hushed", 1.4, -2.4], ["carter", 3.6, -0.6], ["fieldhand", -0.4, -3.0]],
		},
	},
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
	# (no first lesson about a stronghold across the top of the pictures)
	if M.quest610 != null:
		M.quest610.roll_taught = true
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
	# (floor 9's three bosses, one a run, a picture every half second: `--part=lord --who=stag` (warchief, mistwolf), `--secs=16`)
	if M._arg("part") == "lord":
		var from: Dictionary = {"stag": Vector2(36.0, 88.4), "warchief": Vector2(66.5, 36.5), "mistwolf": Vector2(59.4, 106.0)}
		_every = 15
		await _lord(M._arg("who"), M._arg("who"), from[M._arg("who")], float(M._arg("secs")) if M._arg("secs") != "" else 16.0)
		print("PLACES LORD DONE: most draw calls %d; %s" % [_most_calls, M.prison_anew.held() if M.prison_anew != null else ""])
		return
	if M._arg("part") == "shadows":
		_shadow_pics()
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
		if v == "hall" and F.has("boss_at"):
			for m in M._monsters.list:
				if is_instance_valid(m) and m.boss:
					m.world = F["boss_at"]
					m.face = (hero.world - m.world).normalized()
					m._place()
			hero.face = (F["boss_at"] - hero.world).normalized()
			if M.prison_anew != null and M.prison_anew.has_method("light_windows"):
				M.prison_anew.light_windows(int(F["windows"]), F["boss_at"])
			await M._wait(1.2)
		await M._wait(0.2 if v == "fight" else 0.1)
		if F.get("goes", {}).has(v):
			_go(_screen(F["goes"][v][0]))
			await M._wait(float(F["goes"][v][1]))
			_go(Vector2.ZERO)
			await M._wait(maxf(0.0, float(F.get("waits", {}).get(v, 0.0)) - 0.6))
		_no_cards()
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s_%s.png" % [dir, v, tag])
		_layers(false)
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s_%s_bare.png" % [dir, v, tag])
		print("PLACES %s %s: draw calls %d; textures %.1f MB" % [v, tag, _calls(), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])
		_layers(true)
		_go(Vector2.ZERO)
		if M.prison_anew != null:
			print("PLACES %s: %s" % [v, M.prison_anew.held()])
	print("PLACES DONE (%s)" % tag)


## (no card of the game's own over the picture)
func _no_cards() -> void:
	_quiet()
	if _m._hud != null:
		for k in ["quest_card", "quest", "toast"]:
			if _m._hud.get(k) is Dictionary:
				_m._hud.set(k, {})
		_m._hud.queue_redraw()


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

## (a picture of every frame for a film; for a look, of every so many)
var _every := 1
var _most_calls := 0
var _n := 0

func _frame() -> float:
	if _every == 1:
		return await super()
	await RenderingServer.frame_post_draw
	_n += 1
	_most_calls = maxi(_most_calls, _calls())
	if _on and _n % _every == 0:
		_m.get_viewport().get_texture().get_image().save_jpg("%s/f%06d.jpg" % [_dir, _n], 0.92)
	_h.life = maxf(_h.life, _h.max_life * 0.7)
	return _m.get_process_delta_time()


func _clear(at: Vector2, r: float) -> void:
	for m in _m._monsters.list:
		if is_instance_valid(m) and not m.boss and m.kind not in ["warchief", "mistwolf", "pswan"] and m.world.distance_to(at) < r:
			m.world = Vector2(-50, -50)
			m.state = "sleep"
			m._place()


## Floor 11's: in by the broken gate, the windows going out before him and lit again behind; a pack in the market, the pigeons; a pack in the ward; the
## clouds, the rain, the dark square; the Crier's entrance and the first half minute of his fight (he keeps behind him, at the great bell).
func _film_11() -> void:
	_h.world = Vector2(16.4, 56.6)
	_clear(_h.world, 200.0)
	await _for(4.6)
	_quiet()
	_mark("in")
	await _for(0.8)
	await _to(Vector2(23.5, 56.6), false)
	await _to(Vector2(30.5, 56.8), false)
	_pack(Vector2(35.5, 59.5), [["hushed", 0, 0], ["hushed", 1.4, 1.2], ["hound", -0.8, 2.0], ["hound", 2.2, -0.4], ["watch", 1.0, -1.8], ["scribe", 3.4, 1.6]])
	await _to(Vector2(35.5, 60.5), true, 8.0)
	await _to(Vector2(41.0, 57.6), false)
	await _to(Vector2(47.0, 57.0), false)
	_mark("ward")
	_clear(Vector2(58, 58), 60.0)
	_h.world = Vector2(57.0, 60.5)
	_pack(Vector2(61.5, 59.0), [["hushed", 0, 0], ["hushed", 1.2, 1.4], ["hound", -0.6, 2.0], ["hound", 2.4, -0.6], ["hound", 1.0, -2.0], ["watch", 2.8, 1.0], ["hushed", 0.2, 2.8], ["watch", -1.4, -1.8]])
	await _for(0.3)
	await _to(Vector2(62.5, 58.6), true, 8.0)
	_mark("rain")
	_clear(Vector2(75, 58), 60.0)
	await _to(Vector2(69.0, 58.0), false)
	await _to(Vector2(76.5, 58.4), false)
	await _to(Vector2(84.0, 58.6), false)
	var b = _m._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss)[0]
	await _to(Vector2(92.0, 60.0), false, 7.0)
	var t := 0.0
	# (his new fight, where it is in: the hand that plays its own films, check_crier_fight.gd)
	var hand = null
	if b.get("h2") != null and b.h2.get("fx") != null and ResourceLoader.exists("res://scripts/check_crier_fight.gd"):
		hand = load("res://scripts/check_crier_fight.gd").new()
		hand.M = _m
		hand.h = _h
		hand.boss = b
		hand.F = b.h2
		hand.kind = "crier"
		hand.reach = 1.9
	while hand != null and t < 36.0 and is_instance_valid(b) and not b.dead:
		_h.life = maxf(_h.life, _h.max_life * 0.55)
		var dt := await _frame()
		hand._play(dt)
		t += dt
	while hand == null and t < 34.0 and is_instance_valid(b) and not b.dead:
		var d: Vector2 = b.world - b.face * 1.7 - _h.world
		var near: bool = _h.world.distance_to(b.world) < 2.7
		# (round him, never through him)
		var step := d
		if near and d.length() > 1.6:
			var out: Vector2 = (_h.world - b.world).normalized()
			step = out.orthogonal() * signf(out.orthogonal().dot(d)) + out * 0.35
		_go(_screen(step) if d.length() > 0.7 else Vector2.ZERO)
		if near:
			_h._turn((b.world - _h.world).normalized())
		_h.auto_attack = near
		_h.life = maxf(_h.life, _h.max_life * 0.55)
		t += await _frame()
	_go(Vector2.ZERO)
	_mark("end")
	print("PLACES FILM DONE")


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
	await _for(8.5)
	var b = _m._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss)[0]
	var t := 0.0
	while t < 13.0:
		var d: Vector2 = b.world - _h.world
		_go(_screen(d) if d.length() > 2.6 else Vector2.ZERO)
		if d.length() <= 2.9:
			_h._turn(d.normalized())
		_h.auto_attack = d.length() <= 2.9
		t += await _frame()
	_go(Vector2.ZERO)
	_mark("end")
	print("PLACES FILM DONE")


## Floor 16's (laying floor16): in by the gate before dawn, the eleven up off the water and over him; a pack at the stair; the parterre, where they sit before him
## again; the maze, a hand clipped out of its hedge; the rose terrace; the lake in gold, her lawn, her entrance, her first blows.
func _film_16() -> void:
	_h.world = Vector2(17.6, 108.0)
	_clear(_h.world, 200.0)
	await _for(5.0)
	_quiet()
	_mark("in")
	await _for(1.6)
	await _to(Vector2(21.6, 107.6), false)
	await _for(2.4)
	await _to(Vector2(27.5, 107.8), false, 3.0)
	_mark("second")
	_h.world = Vector2(38.5, 101.2)
	await _for(0.2)
	await _to(Vector2(35.6, 96.4), false, 4.0)
	await _for(1.8)
	_pack(Vector2(48.0, 91.6), [["swan", 0, 0], ["swan", 1.2, 1.4], ["swan", -0.6, 1.8], ["gardener", 2.4, -0.8], ["groom", 1.8, 2.6], ["swan", 2.8, 0.8], ["pguard", 3.4, -1.6]])
	await _to(Vector2(47.0, 91.6), true, 11.0)
	_mark("maze")
	_clear(Vector2(41, 74), 60.0)
	_h.world = Vector2(39.0, 82.6)
	await _for(0.3)
	await _to(Vector2(39.6, 78.2), false, 4.0)
	await _for(1.6)
	await _to(Vector2(39.8, 75.6), false, 3.0)
	await _for(1.0)
	_mark("roses")
	_h.world = Vector2(59.4, 65.4)
	await _for(0.2)
	await _to(Vector2(57.6, 58.4), false)
	await _to(Vector2(52.6, 56.0), false, 4.0)
	await _for(3.2)
	_mark("hall")
	_clear(Vector2(62, 34), 60.0)
	_h.world = Vector2(44.6, 34.4)
	await _for(0.3)
	await _to(Vector2(54.6, 33.6), false, 6.0)
	await _to(Vector2(60.4, 34.0), false, 3.0)
	var b = _m._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss)[0]
	var t := 0.0
	while t < 30.0 and is_instance_valid(b) and not b.dead:
		var d: Vector2 = b.world - _h.world
		var scene: bool = b.get("cine") != null and not b.cine.waiting
		if scene:
			_go(Vector2.ZERO)
			_h.auto_attack = false
		else:
			# (in for a few blows from the side of her, out again)
			var out: bool = fposmod(t, 3.4) > 2.4 and d.length() < 3.8
			var side := Vector2(d.x, d.y) + Vector2(-1.4, 1.4)
			_go(_screen(Vector2(-d.y, d.x) - d * 0.7) if out else _screen(side) if d.length() > 2.3 else Vector2.ZERO)
			if d.length() <= 2.7 and not out:
				_h._turn(d.normalized())
			_h.auto_attack = d.length() <= 2.7 and not out
		t += await _frame()
	_go(Vector2.ZERO)
	_h.auto_attack = false
	_mark("end")
	print("PLACES FILM DONE")


## Floor 13's two, their outlines as they go along a line of washing, away from us and toward us (tools/millrace_shadows.py packs them):
## a picture each, and where its foot is.
func _shadow_pics() -> void:
	var told := {}
	for b in _m._monsters.list.filter(func(m): return is_instance_valid(m) and m.kind in ["scraper", "quill"]):
		for way in [1.0, -1.0]:
			for list in (["walk", "idle"] if _m._arg("moves") == "" else Array(_m._arg("moves").split(","))):
				if not b.art.has(list):
					continue
				var n: int = mini(b.art.count(0, list), 48)
				for i in range(0, n, maxi(1, n / 12)):
					var f: Dictionary = b.art.frame(way, 0.0, list, i, b.art.sides == 8)
					var tex: AtlasTexture = f["tex"]
					var img: Image = tex.atlas.get_image()
					if img.is_compressed():
						img.decompress()
					img = img.get_region(Rect2i(tex.region))
					if f["flip"]:
						img.flip_x()
					var name := "%s_%s_%s_%02d" % [b.kind, "on" if way > 0.0 else "back", list, i]
					img.save_png("%s/%s.png" % [_dir, name])
					told[name] = [f["offset"].x, f["offset"].y, float(f["scale"]) * float(b.look), b.art.fps(list), n]
	var o := FileAccess.open(_dir + "/shadows.json", FileAccess.WRITE)
	o.store_string(JSON.stringify(told))
	print("PLACES SHADOWS %d" % told.size())


## Floor 9's (laying floor9): in under the needles, an eye that opens in the green wood; a pack at the stream; the trolls' camp in its evening and the
## glade in its night, each with its lord; the dead wood that looks back; the Stag's clearing, his entrance, his first blows.
func _film_9() -> void:
	_h.world = Vector2(107.5, 41.5)
	_clear(_h.world, 200.0)
	await _for(6.0)
	_quiet()
	_mark("in")
	await _for(1.6)
	await _to(Vector2(102.6, 38.4), false)
	await _for(2.2)
	await _to(Vector2(97.0, 43.0), false)
	_mark("stream")
	_h.world = Vector2(85.5, 55.5)
	_pack(Vector2(80.5, 58.0), [["deer", 0, 0], ["wolf", 1.6, 1.4], ["wolf", -1.0, 1.8], ["deer", -2.2, -0.8], ["cultist", -3.0, 2.0], ["dagger", 1.0, -1.8], ["wolf", 2.4, -0.4]])
	await _for(0.4)
	await _to(Vector2(74.5, 62.6), true, 9.0)
	_clear(Vector2(76, 60), 30.0)
	await _lord("camp", "warchief", Vector2(66.5, 36.5), 12.0)
	await _lord("glade", "mistwolf", Vector2(59.4, 106.0), 12.0)
	_mark("eyes")
	_clear(Vector2(38, 84), 30.0)
	_h.world = Vector2(44.5, 83.0)
	await _for(0.4)
	await _to(Vector2(37.0, 86.0), false, 4.0)
	await _for(1.4)
	await _lord("hall", "stag", Vector2(36.0, 88.4), 22.0)
	_mark("end")
	print("PLACES FILM DONE")


## One of the floor's three bosses: walked up to from `from`; his entrance; then blows, stepping out between them, `secs` in all.
func _lord(mark: String, kind: String, from: Vector2, secs: float) -> void:
	var b = null
	for m in _m._monsters.list:
		if is_instance_valid(m) and m.kind == kind:
			b = m
	if b == null:
		print("PLACES FILM: no %s here" % kind)
		return
	_clear(b.world, 26.0)
	_h.world = from
	_h._place()
	_on = false
	await _for(0.9)
	_mark(mark)
	var t := 0.0
	while t < secs and is_instance_valid(b) and not b.dead:
		var d: Vector2 = b.world - _h.world
		var scene: bool = b.get("cine") != null and not b.cine.waiting
		# (a patrol that comes by is sent on: this is about him)
		for m in _m._monsters.list:
			if is_instance_valid(m) and m != b and m.kind not in ["wolf", "stag", "warchief", "mistwolf"] and m.world.distance_to(_h.world) < 22.0:
				m.world = Vector2(-50, -50)
				m._place()
		if scene:
			_go(Vector2.ZERO)
			_h.auto_attack = false
		else:
			# (in for a few blows, out again to the side of him)
			var out: bool = fposmod(t, 3.2) > 2.3 and d.length() < 3.6
			_go(_screen(Vector2(-d.y, d.x) - d * 0.6) if out else _screen(d) if d.length() > 2.3 else Vector2.ZERO)
			if d.length() <= 2.7 and not out:
				_h._turn(d.normalized())
			_h.auto_attack = d.length() <= 2.7 and not out
		t += await _frame()
	_go(Vector2.ZERO)
	_h.auto_attack = false
	if is_instance_valid(b) and mark != "hall":
		# (left where he is, out of the next picture)
		b.world = Vector2(-50, -50)
		b.state = "sleep"
		b._place()


## Floor 13's: in by the corn, the first line of washing; a pack at the dyers' water; the great row and what is seen on it; the last sheet torn away,
## their entrance (--pairintro=1), the first half minute of the fight.
func _film_13() -> void:
	_h.world = Vector2(32.0, 108.5)
	_clear(_h.world, 200.0)
	await _for(5.0)
	_quiet()
	_mark("in")
	await _for(1.4)
	await _to(Vector2(36.5, 106.8), false)
	await _to(Vector2(43.0, 103.0), false)
	await _for(1.0)
	_mark("water")
	_h.world = Vector2(57.5, 69.5)
	_pack(Vector2(61.0, 67.5), [["fieldhand", 0, 0], ["fieldhand", 1.4, 1.6], ["fieldhand", -0.8, 2.0], ["carter", 2.4, -0.6], ["hushed", 0.8, -2.2], ["fieldhand", 2.8, 1.0], ["fieldhand", 0.2, 3.0], ["carter", -1.6, -2.0]])
	await _for(0.4)
	await _to(Vector2(62.5, 66.0), true, 8.0)
	_mark("row")
	_clear(Vector2(77, 55), 40.0)
	_h.world = Vector2(70.5, 57.6)
	await _for(0.4)
	await _to(Vector2(78.6, 57.0), false)
	await _for(6.4)
	_mark("hall")
	_h.world = Vector2(78.2, 43.4)
	_clear(Vector2(80.0, 40.0), 30.0)
	await _for(1.0)
	await _to(Vector2(79.4, 41.6), false)
	await _for(0.6)
	await _to(Vector2(84.0, 33.5), false, 9.0)
	await _for(8.5)
	var t := 0.0
	while t < 28.0:
		var bs: Array = _m._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss and not m.dead)
		if bs.is_empty():
			break
		bs.sort_custom(func(a, b): return a.world.distance_squared_to(_h.world) < b.world.distance_squared_to(_h.world))
		var d: Vector2 = bs[0].world - _h.world
		_go(_screen(d) if d.length() > 2.6 else Vector2.ZERO)
		if d.length() <= 2.9:
			_h._turn(d.normalized())
		_h.auto_attack = d.length() <= 2.9
		t += await _frame()
	_go(Vector2.ZERO)
	_mark("end")
	print("PLACES FILM DONE")
