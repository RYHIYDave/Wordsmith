## THE BLACK IRON PRISON ANEW, ITS PICTURES (`--only=iron --prisonanew=0|1 --shots=<dir> --phone=1266x585 --touch=1 [--view=first,fight,edge,boss]
## [--at=x,y;x,y]`): the same places of floor 3 with the switch off and on, the same figures in them; each once with the HUD, once without it
## (for tools/solid_numbers.py), and the frame's draw calls.
extends RefCounted

const NewFloor := preload("res://scripts/new_floor.gd")
const Anew := preload("res://scripts/prison_whole.gd")
const VIEWS := {"first": Vector2(65.5, 59.5), "fight": Vector2(65.0, 83.4), "edge": Vector2(83.5, 187.0), "boss": Vector2(134.6, 212.6)}
## (who stands where: a kind, tiles from the hero)
const WHO := {
	"fight": [["skeleton", 1.7, -0.3], ["skeleton", 0.7, 2.1], ["skeleton", 3.6, 1.6], ["skeleton", 5.4, -1.4], ["archer", 7.6, 1.2], ["archer", 5.0, -4.8], ["skeleton", 2.6, 4.4], ["skeleton", 0.4, -3.0]],
	"edge": [["skeleton", 2.6, -2.2], ["archer", 4.0, -5.6]],
	"boss": [["chained", -8.0, 0.2]],
}


func run(M, hero, dir: String) -> void:
	hero.unhurt = true
	M.loot.taught = true
	hero.walked = 500.0
	M._touch.on = true
	NewFloor.on = true
	var lay: String = M._arg("laying") if M._arg("laying") != "" else "floor3v4"
	M.visit_keep = {"place": "floor3", "seed": 4242, "layout": lay}
	# (as the floor is when he comes to its boss: the crank turned, the hall's fire out)
	var after: bool = M._arg("view") == "boss" or M._arg("out") == "1"
	if after:
		M.loot.furnace = "out"
	await M.go_to("floor3", "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	if after and M.furnace != null:
		M.furnace._shown = "open"
		M.furnace._show_t = 0.0
	var tag := "new" if Anew.PRISON_ANEW else "today"
	if M._arg("part") != "":
		await _part(M, hero, dir, lay, tag)
		return
	var only: Array = Array(M._arg("view").split(",", false))
	var spots: Dictionary = VIEWS.duplicate()
	if M._arg("at") != "":
		spots = {}
		only = []
		for q in M._arg("at").split(";"):
			spots["at_" + q.replace(",", "_")] = Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1)))
	var used: Array = []
	for v in spots:
		if (not only.is_empty() and not only.has(v)) or (v == "boss" and not after):
			continue
		hero.world = spots[v]
		hero.face = Vector2(-1, 0) if v == "boss" else Vector2(1, 0)
		hero._turn(hero.face)
		hero._place()
		for m in M._monsters.list:
			if is_instance_valid(m):
				m.state = "sleep"
				if m.world.distance_to(hero.world) < 24.0 and not m.boss:
					m.world = Vector2(150.5, 8.5)
					m._place()
		await M._wait(1.4)
		if M._hud != null:
			M._hud.card = {}
			M._hud.floor_card = {}
		if M.guide != null:
			M.guide._speak = {}
		if M.furnace != null:
			M.furnace._show_t = 0.0
		hero.world = spots[v]
		for w in WHO.get(v, []):
			for m in M._monsters.list:
				if is_instance_valid(m) and m.kind == w[0] and not used.has(m):
					used.append(m)
					# (hung up between his pillars, his entrance's own place: he stays there)
					if m.has_meta("pillars"):
						break
					m.world = spots[v] + Vector2(w[1], w[2])
					m.face = (hero.world - m.world).normalized()
					# (he has not seen him yet: his gate stands open)
					m.state = "chase" if not m.boss else "sleep"
					m._place()
					break
		await M._wait(0.2)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s_%s.png" % [dir, v, tag])
		for n in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
			n.visible = false
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s_%s_bare.png" % [dir, v, tag])
		var vp: Viewport = M.get_viewport()
		var calls := 0
		for ty in [Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_TYPE_CANVAS]:
			calls += vp.get_render_info(ty, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)
		print("IRON %s %s: draw calls %d; textures %.1f MB" % [v, tag, calls, RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])
		for n in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
			n.visible = true
	print("IRON DONE (%s)" % tag)


func _snap(M, name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(name)


## `--part=walk`: every screen of the way to him, measured (check_prison.gd's own). `--part=states`: what changes on the floor, each at rest and
## changed: the furnace and its crank, his gateway, the way out, the traps, a sealed door, a cell come near. `--part=film`: the film.
func _part(M, hero, dir: String, lay: String, tag: String) -> void:
	var P = load("res://scripts/check_prison.gd").new()
	P._m = M
	P._h = hero
	P._dir = dir
	match M._arg("part"):
		"walk":
			await P._walk(lay, tag)
		"states":
			await _states(M, hero, dir, tag)
		"film":
			await _film(M, hero, P)
		"deep":
			# (what lives below: the same edge, a second apart)
			hero.world = Vector2(80.5, 188.5) - Vector2(0, 1.0)
			_quiet(M, hero)
			for n in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
				n.visible = false
			for i in 6:
				hero.lean = Vector2(-260, 260)
				await M._wait(0.8)
				await _snap(M, "%s/deep_%d.png" % [dir, i])
				var A = M.prison_anew
				if A != null:
					print("IRON DEEP %d: mid %s wheel %s smoke %s" % [i, A._mid(), A._wheel[1].map(func(s): return [s.position, s.visible]), A._smoke.map(func(q): return q[0].position)])


func _quiet(M, hero) -> void:
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.boss:
			m.state = "sleep"
			m.world = Vector2(hero.world.x + 60.0, hero.world.y + 60.0)
	if M.furnace != null:
		M.furnace._show_t = 0.0
	if M._hud != null:
		M._hud.floor_card = {}


func _states(M, hero, dir: String, tag: String) -> void:
	var map = M.map
	var spots: Array = []
	var A: Dictionary = map.arena["room"] if map.get("arena") is Dictionary else {}
	if A.is_empty():
		A = map.furnace["room"]
	var mid := Vector2(float(A["x"]) + 5.5, float(A["y"]) + 5.5)
	var gate := Vector2.ZERO
	var into := Vector2.ZERO
	var seal := Vector2.ZERO
	for d in map.doors:
		var out := (Vector2(0, 1) if d["alongX"] else Vector2(1, 0)) * float(d["out"])
		var at := Vector2(float(d["middle"]["x"]), float(d["middle"]["y"]))
		if d["kind"] == "bossgate":
			gate = at + out * 3.4
			into = at - out * 6.0
		elif d["kind"] == "worddoor":
			seal = at + out * 2.0
	var trap := Vector2.ZERO
	for h in map.hazards:
		if h["kind"] == "spikes" and trap == Vector2.ZERO:
			trap = Vector2(float(h["x"]) + float(h["w"]) / 2.0, float(h["y"]) + float(h["h"]) + 1.6)
	for q in [["furnace", mid], ["gate", gate], ["seal", seal], ["trap", trap]]:
		hero.world = q[1]
		hero._place()
		_quiet(M, hero)
		await M._wait(1.2)
		if q[0] == "trap":
			# (till its spikes stand)
			for i in 90:
				await M.get_tree().process_frame
				var up := false
				for t in M._place.get_children():
					if t.get("_traps") != null:
						for z in t._traps:
							if z["spot"]["kind"] == "spikes" and t._on(z["spot"], trap - Vector2(0, 1.7)) and int(z["k"]) == 7:
								up = true
				if up:
					break
		await _snap(M, "%s/state_%s_%s.png" % [dir, q[0], tag])
	# (the crank turned)
	if M.furnace != null:
		M.furnace.step = "out"
		M.furnace.turned = 0.0
		for k in [["turning", 1.6], ["wave", 1.7], ["wave2", 0.7], ["out", 2.6]]:
			hero.world = mid
			await M._wait(k[1])
			_quiet(M, hero)
			await _snap(M, "%s/state_furnace_%s_%s.png" % [dir, k[0], tag])
		hero.world = gate
		await M._wait(1.2)
		_quiet(M, hero)
		await _snap(M, "%s/state_gate_out_%s.png" % [dir, tag])
	var X: Dictionary = map.ways["exit"]
	var ex := Vector2(float(X["a"]) + 1.0, float(X["line"]) + 4.6) if X["alongX"] else Vector2(float(X["line"]) + 4.6, float(X["a"]) + 1.0)
	hero.unhurt = true
	hero.world = ex
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			m.state = "sleep"
	await M._wait(1.0)
	M.look.show_variant("exit", 1.0)
	await _snap(M, "%s/state_exit_%s.png" % [dir, tag])
	print("IRON STATES DONE (%s)" % tag)


# --- the film: from the first step through two fights to his door ---
func _film(M, hero, P) -> void:
	hero.unhurt = false
	hero.max_life = 900.0
	hero.life = 900.0
	M.loot.furnace = ""
	await P._for(4.5)
	if M.guide != null:
		M.guide._speak = {}
	P._mark("in")
	await P._for(1.0)
	await P._to(Vector2(60.5, 58.5))
	await P._to(Vector2(58.6, 60.5))
	await P._for(1.6)
	await P._to(Vector2(66.5, 66.5))
	await P._to(Vector2(70.5, 72.5))
	P._mark("cut")
	await _stage(M, hero, P, Vector2(75.5, 85.5), Vector2(67.0, 84.0), 30.0)
	P._pack(Vector2(66.5, 83.5), [["skeleton", 0, 0], ["skeleton", 1.4, 1.4], ["skeleton", -0.6, 2.4], ["archer", 1.5, -4.5]])
	P._mark("first")
	await P._to(Vector2(64.9, 83.4), true, 11.0)
	await P._to(Vector2(64.9, 83.4), false, 3.0)
	await P._for(1.4)
	P._mark("cut")
	await _stage(M, hero, P, Vector2(150.5, 158.8), Vector2(143.0, 160.0), 30.0)
	P._pack(Vector2(143.5, 158.6), [["skeleton", 0, 0], ["skeleton", 1.6, 0.6], ["skeleton", -1.4, 0.4], ["skeleton", -3.0, -0.4], ["archer", -6.5, 0.2]])
	P._mark("river")
	await P._to(Vector2(142.0, 158.8), true, 11.0)
	await P._to(Vector2(143.5, 161.0), false, 4.0)
	P._mark("cut")
	await _stage(M, hero, P, Vector2(78.0, 184.5), Vector2(84.0, 186.0), 30.0)
	P._mark("edge")
	await P._to(Vector2(88.0, 186.8), false, 6.0)
	await P._for(0.8)
	P._mark("cut")
	await _stage(M, hero, P, Vector2(137.0, 35.0), Vector2(136.0, 37.0), 24.0)
	if M.furnace != null:
		M.furnace.step = "gear"
		M.look.show_variant("crank_set", 1.0)
	P._mark("furnace")
	await P._for(0.6)
	await P._to(Vector2(132.9, 39.9), false, 6.0)
	await P._for(6.6)
	P._mark("cut")
	await _stage(M, hero, P, Vector2(147.5, 205.5), Vector2(140.0, 211.0), 30.0)
	P._mark("door")
	await P._to(Vector2(136.0, 212.5), false, 8.0)
	await P._for(0.6)
	await P._to(Vector2(123.0, 216.0), false, 6.0)
	await P._for(11.0)
	P._mark("end")
	print("IRON FILM DONE")


## (between two parts, not filmed: he is set down, whoever is about sent off, the ground waited for)
func _stage(M, hero, P, at: Vector2, about: Vector2, wide: float) -> void:
	P._on = false
	hero.world = at
	hero.life = hero.max_life
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.boss and m.world.distance_to(about) < wide:
			m.world = Vector2(150.5 + randf() * 3.0, 7.5 + randf() * 3.0)
			m.state = "sleep"
	await P._for(1.2)
