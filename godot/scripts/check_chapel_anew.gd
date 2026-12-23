## THE CHAPEL OF BONES ANEW, ITS STILLS (`--only=chapelanew --prisonanew=0|1 --shots=<dir> --phone=1266x585 --touch=1 [--view=first,fight,edge,hall]
## [--at=x,y;x,y] [--laying=floor4v4_n1]`): the same places of floor 4 with the switch off and on, the same figures in them, each with the HUD and
## without; and the frame's draw calls at each.
extends RefCounted

const NewFloor := preload("res://scripts/new_floor.gd")
const Anew := preload("res://scripts/prison_whole.gd")
const VIEWS := {"first": Vector2(220.5, 184.5), "fight": Vector2(69.5, 107.5), "edge": Vector2(163.5, 194.5), "hall": Vector2(53.5, 59.0)}
## (who stands where: a kind, tiles from the hero)
const WHO := {
	"fight": [["skeleton", -1.9, -1.3], ["skeleton", 0.4, 2.4], ["skeleton", 2.4, 1.2], ["shade", 4.6, -0.6], ["dagger", -4.6, 1.6], ["archer", 0.6, -5.6], ["brute", -3.0, 3.6], ["cultist", 5.6, -3.8]],
	"edge": [["skeleton", -4.5, -2.4], ["skeleton", -5.6, 0.6], ["archer", -7.0, -3.5]],
	"hall": [["amalgam", -5.6, 0.4]],
}


func run(M, hero, dir: String) -> void:
	hero.unhurt = true
	M.loot.taught = true
	hero.walked = 500.0
	M._touch.on = true
	NewFloor.on = true
	var lay: String = M._arg("laying") if M._arg("laying") != "" else "floor4v4"
	M.visit_keep = {"place": "floor4", "seed": 4242, "layout": lay}
	await M.go_to("floor4", "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	var tag := "new" if Anew.PRISON_ANEW else "today"
	# (THE WAY AND THE FILM go as floor 1's do: check_prison.gd)
	var C = load("res://scripts/check_prison.gd").new()
	C._m = M
	C._h = hero
	C._dir = dir
	match M._arg("part"):
		"walk":
			await C._walk(lay, tag)
			return
		"film":
			await _film(C, M, hero)
			return
		"cave":
			# (the wall coming down, as ways.gd shows it, he right before it)
			var at := Vector2(M.map.ways["cave"]["spot"]["a"] + 1.5, M.map.ways["cave"]["spot"]["plane"])
			hero.world = at + Vector2(-0.5, 4.2)
			for m in M._monsters.list:
				if is_instance_valid(m):
					m.state = "sleep"
			await M._wait(1.2)
			for i in 34:
				M.look.show_variant("cave", minf(1.0, i / 28.0))
				await M._wait(0.15)
				await _shot(M, dir, "cave_%02d" % i)
			return
		"quests":
			await _quests(M, hero, dir)
			return
	var only: Array = Array(M._arg("view").split(",", false))
	var used: Array = []
	# (`--at=x,y;x,y`: any other places, by themselves)
	var spots: Dictionary = VIEWS.duplicate()
	if M._arg("at") != "":
		spots = {}
		only = []
		for q in M._arg("at").split(";"):
			spots["at_" + q.replace(",", "_")] = Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1)))
	for v in spots:
		if not only.is_empty() and not only.has(v):
			continue
		hero.world = spots[v]
		hero.face = Vector2(1, 0.0) if v != "hall" else Vector2(-1, 0)
		hero._place()
		var far := 0
		for m in M._monsters.list:
			if is_instance_valid(m):
				m.state = "sleep"
				if m.world.distance_to(hero.world) < 24.0:
					m.world = Vector2(190.5 + far % 6, 200.5) if v not in ["first", "edge"] else Vector2(20.5 + far % 6, 160.5)
					far += 1
					m._place()
		await M._wait(1.4)
		# (`--cave=0..1`: the way on to floor 5 so far open)
		if M._arg("cave") != "":
			M.look.show_variant("cave", float(M._arg("cave")))
			await M._wait(1.2)
		if M._hud != null:
			M._hud.card = {}
			M._hud.floor_card = {}
		if M.guide != null:
			M.guide._speak = {}
		hero.world = spots[v]
		# (set down only now, so that they stand where they are meant to as the picture is taken)
		for w in WHO.get(v, []):
			for m in M._monsters.list:
				if is_instance_valid(m) and m.kind == w[0] and not used.has(m):
					used.append(m)
					m.world = spots[v] + Vector2(w[1], w[2])
					m.face = (hero.world - m.world).normalized()
					m.state = "chase"
					m._place()
					break
		# (the boss's own great pictures come in off to the side: waited for)
		if v == "hall":
			for m in M._monsters.list:
				if is_instance_valid(m) and m.boss:
					var t0 := Time.get_ticks_msec()
					while Time.get_ticks_msec() - t0 < 20000 and (m.art.lazy or m.art.near and not m.art.whole()):
						await M._wait(0.05)
						m.world = spots[v] + Vector2(WHO["hall"][0][1], WHO["hall"][0][2])
						hero.world = spots[v]
					print("BOSS lazy %s near %s whole %s visible %s tex %s mod %s at %s" % [m.art.lazy, m.art.near, m.art.whole(), m._sprite.visible, m._sprite.texture, m._sprite.modulate, m.position])
		if v == "fight":
			await M._wait(0.2)
		else:
			await M._wait(0.1)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s_%s.png" % [dir, v, tag])
		if M._hud != null:
			for n in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
				n.visible = false
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s_%s_bare.png" % [dir, v, tag])
		if M.prison_anew != null:
			print("MEMORY ", M.prison_anew.held())
		var vp: Viewport = M.get_viewport()
		var calls := 0
		for ty in [Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_TYPE_CANVAS]:
			calls += vp.get_render_info(ty, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)
		print("CHAPEL %s %s: draw calls %d; textures %.1f MB" % [v, tag, calls, RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])
		if M._arg("cost") == "2":
			var see := Rect2(M.get_viewport().get_canvas_transform().affine_inverse() * Vector2.ZERO, Vector2(1266, 585)).grow(120.0)
			var parts2 := {"": func(m): return [m], "_sprite": func(m): return [m._sprite], "_lights": func(m): return [m._lights], "_over": func(m): return [m._over]}
			for w in [false, true]:
				for k in parts2:
					var L: Array = []
					for m in M._monsters.list:
						if is_instance_valid(m) and see.has_point(m.position) == w:
							for c in parts2[k].call(m):
								if c != null and c.get_parent() != null:
									L.append([c, c.get_parent(), c.get_index()])
					for c in L:
						c[1].remove_child(c[0])
					await RenderingServer.frame_post_draw
					await RenderingServer.frame_post_draw
					print("COST monsters %s, %d %s: %d" % ["on the screen" if w else "off it", L.size(), k, calls - int(vp.get_render_info(Viewport.RENDER_INFO_TYPE_CANVAS, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME))])
					for c in L:
						c[1].add_child(c[0])
		# (`--cost=1`: what each part of the place takes of them)
		if M._arg("cost") == "1" and M.prison_anew != null:
			var P = M.prison_anew
			var parts := {"ground": P._under, "flat": P._flat, "cast": P._cast, "air": P._air, "stands": P.stands, "deep far": P._deep[0], "deep near": P._deep[1]}
			for k in parts:
				if parts[k] == null or not parts[k] is CanvasItem:
					continue
				parts[k].visible = false
				await RenderingServer.frame_post_draw
				await RenderingServer.frame_post_draw
				print("COST %s: %d" % [k, calls - int(vp.get_render_info(Viewport.RENDER_INFO_TYPE_CANVAS, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME))])
				parts[k].visible = true
		for n in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
			n.visible = true
	print("CHAPEL DONE (%s)" % tag)


# --- the film: from the first step through two fights to his door ---
func _film(C, M, hero) -> void:
	hero.unhurt = false
	hero.max_life = 900.0
	hero.life = 900.0
	hero.world = Vector2(220.5, 183.0)
	await C._for(6.5)
	if M.guide != null:
		M.guide._speak = {}
	C._mark("in")
	await C._for(2.6)
	await C._to(Vector2(216.5, 186.5), false, 5.0)
	await C._to(Vector2(221.5, 193.5), false, 6.0)
	await C._to(Vector2(214.5, 197.5), false, 5.0)
	C._mark("first")
	var away := func(at: Vector2, r: float) -> void:
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.boss and m.world.distance_to(at) < r:
				m.world = Vector2(20.5, 160.5)
	away.call(Vector2(195, 189), 19.0)
	hero.world = Vector2(201.5, 187.5)
	C._pack(Vector2(195.0, 189.0), [["skeleton", 0, 0], ["skeleton", 1.2, 1.6], ["skeleton", -1, -1.8], ["archer", -4.5, 0.5], ["dagger", -2.5, 3.5]])
	await C._to(Vector2(194.5, 190.0), true, 11.0)
	await C._for(0.6)
	C._mark("pit")
	hero.world = Vector2(88.5, 103.5)
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.boss and m.world.distance_to(Vector2(95, 98)) < 13.0:
			m.world = Vector2(190.5, 200.5)
	await C._for(0.6)
	await C._to(Vector2(95.5, 103.5), false, 6.0)
	await C._to(Vector2(95.5, 91.5), false, 7.0)
	# (the miners' drift, and what lies at its end)
	C._mark("mine")
	var o := Vector2(M.map.breach["o"][0], M.map.breach["o"][1]) if M.map.get("breach") is Dictionary else Vector2(102, 37)
	away.call(o + Vector2(-2, -10), 16.0)
	hero.world = o + Vector2(5.5, 1.5)
	await C._for(0.5)
	await C._to(o + Vector2(5.5, -11.0), false, 6.0)
	await C._to(o + Vector2(-8.5, -11.5), false, 6.0)
	await C._for(0.8)
	C._mark("second")
	hero.world = Vector2(75.5, 104.5)
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.boss and m.world.distance_to(Vector2(68, 105)) < 17.0:
			m.world = Vector2(190.5, 200.5)
	C._pack(Vector2(68.5, 106.5), [["skeleton", 0, 0], ["skeleton", 1.8, 1.2], ["skeleton", -1.8, 1.4], ["skeleton", 0.4, 3], ["shade", 3.4, -0.4], ["archer", -5.5, 1], ["cultist", -3, -5], ["brute", -2.5, 4.5]])
	await C._to(Vector2(67.5, 107.0), true, 15.0)
	await C._for(0.5)
	C._mark("door")
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.boss and m.world.distance_to(Vector2(64, 56)) < 15.0:
			m.world = Vector2(190.5, 200.5)
	hero.world = Vector2(74.5, 53.5)
	await C._to(Vector2(63.5, 56.5), false, 5.0)
	await C._to(Vector2(59.4, 56.5), false, 4.0)
	# (his end: the last blow, the wall of the dead comes down, and he goes to what is behind it)
	C._mark("wall")
	var spot: Dictionary = M.map.ways["cave"]["spot"]
	var at := Vector2(float(spot["a"]) + 1.5, float(spot["plane"]))
	hero.world = at + Vector2(0.5, 5.2)
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			m.world = at + Vector2(-2.2, 5.6)
			m.face = (hero.world - m.world).normalized()
			m._place()
			m.life = minf(m.life, 70.0)
	var t := 0.0
	while t < 9.0 and not M._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss and not m.dead).is_empty():
		var b = M._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss)[0]
		# (his entrance keeps him whole for its while: then a few blows)
		if t > 2.6:
			b.life = minf(b.life, 26.0)
		hero._turn((b.world - hero.world).normalized())
		hero.auto_attack = true
		t += await C._frame()
	hero.auto_attack = false
	await C._to(at + Vector2(0.6, 4.0), false, 2.0)
	hero._turn(Vector2(-0.2, -1.0).normalized())
	await C._for(4.8)
	await C._to(at + Vector2(0.0, 1.7), false, 3.0)
	await C._for(0.7)
	C._mark("end")
	print("CHAPEL FILM DONE")


# --- the floor's quests, each once: the lever and its gate, the sealed door, the room that locks, the breach ---
func _said(ok: bool, what: String) -> void:
	print("QUEST %s: %s" % ["OK" if ok else "WRONG", what])


## (which step of its picture door `i` shows, and of how many)
func _pic(M, i: int) -> Array:
	var m: Dictionary = M.prison_anew._movers["door%d" % i]
	return [m["shown"], m["steps"].size()]


func _shot(M, dir: String, name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/quest_%s.png" % [dir, name])


func _quests(M, hero, dir: String) -> void:
	hero.unhurt = true
	for i in M.map.doors.size():
		var d: Dictionary = M.map.doors[i]
		var mid := Vector2(d["middle"]["x"], d["middle"]["y"])
		if d["kind"] == "gate":
			_said(_pic(M, i)[0] == 0, "the lever's gate is seen down as he comes")
			var L: Dictionary = M.map.levers[0]
			hero.world = Vector2(float(L["x"]) + 0.5, float(L["y"]) + 1.6)
			for k in 60:
				await M._wait(0.05)
				if float(d["open"]) >= 1.0:
					break
			await _shot(M, dir, "lever")
			_said(float(d["open"]) >= 1.0 and _pic(M, i)[0] == _pic(M, i)[1] - 1, "the lever pulled: its gate up, and seen up")
		elif d["kind"] == "worddoor":
			_said(_pic(M, i)[0] == 0 and M.prison_anew._runes.size() == 2, "the sealed door is seen shut, its rune (%s) on it" % d["word"])
			hero.world = mid + (Vector2(0, 1.6) if d["alongX"] else Vector2(1.6, 0))
			await M._wait(0.3)
			await _shot(M, dir, "sealed")
			M._doors.unseal({"front": [d["word"]], "behind": []}, mid, 1.0)
			await M._wait(1.5)
			await _shot(M, dir, "unsealed")
			_said(float(d["open"]) >= 1.0 and _pic(M, i)[0] == _pic(M, i)[1] - 1 and not M.prison_anew._runes[1][1].visible, "a blow with its word: open, and seen open, the rune gone")
	for r in M.map.rooms:
		if not r.get("locks", false):
			continue
		var gates: Array = []
		for i in M.map.doors.size():
			if M.map.doors[i]["kind"] == "trapgate" and int(M.map.doors[i]["room"]) == int(r["id"]):
				gates.append(i)
		hero.world = Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
		await M._wait(1.6)
		_said(not gates.is_empty() and gates.all(func(i): return _pic(M, i)[0] == 0), "the room that locks: its %d gates seen down" % gates.size())
		await _shot(M, dir, "locked")
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.boss and m.world.x > float(r["x"]) and m.world.y > float(r["y"]) and m.world.x < float(r["x"]) + float(r["w"]) and m.world.y < float(r["y"]) + float(r["h"]):
				m.hurt(999999.0)
		await M._wait(2.2)
		_said(gates.all(func(i): return _pic(M, i)[0] == _pic(M, i)[1] - 1), "its pack dead: they are seen up")
	var B = M.breach
	_said(B != null and B.bare and B.fm_m != null, "the breach laid over the drift of this place, the lesser fleshmancer at his heap")
	hero.world = B.w(-11.0, -11.5)
	await M._wait(3.0)
	await _shot(M, dir, "breach")
	await M._wait(3.0)
	await _shot(M, dir, "breach_fight")
	B.fm_m.hurt(9999999.0)
	await M._wait(3.0)
	await _shot(M, dir, "breach_fell")
	_said(B.fell and int(B.box_prop["state"]) != 2, "he falls: the heap still, the miners' strongbox open to him (state %d)" % int(B.box_prop["state"]))
	print("QUESTS DONE")
