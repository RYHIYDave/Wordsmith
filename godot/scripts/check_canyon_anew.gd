## ECHO CANYON PAINTED ANEW, ITS PICTURES (`--only=canyonanew --placesanew=8 --shots=<dir> --phone=1266x585 --touch=1`; without --placesanew the same places as
## they are today). `--view=first,fight,great,hall`; `--at=x,y;x,y`: other places; `--part=walk`: every screen of the way, no HUD; `--part=boss`: his
## entrance and his first blows, a picture every 0.4 s; `--part=film`: with --write-movie. The way it walks and fights is check_prison.gd's.
extends "res://scripts/check_prison.gd"

const Places := preload("res://scripts/places_anew.gd")
const LAYING := "floor8v3_n2"
const SPOTS := {"first": Vector2(262.6, 180.6), "fight": Vector2(176.5, 103.5), "great": Vector2(35.5, 38.5), "hall": Vector2(49.5, 25.0)}
const WITH := {
	"fight": [["scorpion", -2.2, -1.2], ["scorpion", 0.6, 2.4], ["scorpion", 2.4, 1.2], ["devil", -3.4, 1.8], ["devil", 3.8, -0.8], ["dagger", -4.6, -0.4], ["cultist", -1.0, -4.4], ["scorpion", 1.6, -2.8]],
	"hall": [["cantor", -3.6, 0.4]],
}


func run(M, hero, dir: String) -> void:
	hero.unhurt = true
	M.loot.taught = true
	hero.walked = 500.0
	M._touch.on = true
	NewFloor.on = true
	var lay: String = M._arg("laying") if M._arg("laying") != "" else LAYING
	M.visit_keep = {"place": "floor8", "seed": 4242, "layout": lay}
	await M.go_to("floor8", "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	var tag := "new" if Places.ON.has(8) else "today"
	_m = M
	_h = hero
	_dir = dir
	print("CANYON %s, %s: %s" % [lay, tag, "made" if M.prison_anew != null else "today's look"])
	match M._arg("part"):
		"walk":
			await _walk(lay, tag)
			return
		"film":
			await _film_8()
			return
		"boss":
			await _boss_out(tag)
			return
	var spots: Dictionary = SPOTS.duplicate()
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
		hero.face = Vector2(-1, 0)
		hero._place()
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.boss:
				m.state = "sleep"
				if m.world.distance_to(hero.world) < 20.0:
					m.visible = false
					m.world += Vector2(0, 400)
		await M._wait(1.6)
		if M._hud != null:
			M._hud.card = {}
			M._hud.floor_card = {}
		if M.guide != null:
			M.guide._speak = {}
		hero.world = spots[v]
		for w in WITH.get(v, []):
			for m in M._monsters.list:
				if is_instance_valid(m) and m.kind == w[0] and not used.has(m):
					used.append(m)
					m.visible = true
					m.world = spots[v] + Vector2(w[1], w[2])
					m.face = (hero.world - m.world).normalized()
					if not m.boss:
						m.state = "chase"
					m._place()
					break
		# (the sand, as it is with the first ridges some tiles past him)
		if (v == "great" or v.begins_with("at_")) and M.prison_anew != null and M._arg("sand") != "0" and M.prison_anew.get("_front") != null:
			M.prison_anew._loud = 1.0 if v == "great" else clampf(1.15 - M.prison_anew._heard_at(hero.world) / 130.0, 0.38, 1.0)
			M.prison_anew._front = M.prison_anew._heard_at(hero.world) + 3.0
		await M._wait(0.2 if v == "fight" else 0.1)
		if M.prison_anew != null and M.prison_anew.get("_front") != null:
			print("  the sand: %s, front %.1f, loud %.2f, he is %.1f off" % [M.prison_anew._sand.visible, M.prison_anew._front, M.prison_anew._loud, M.prison_anew._heard_at(hero.world)])
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s_%s.png" % [dir, v, tag])
		_layers(false)
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s_%s_bare.png" % [dir, v, tag])
		print("CANYON %s %s: draw calls %d; textures %.1f MB" % [v, tag, _calls(), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])
		_layers(true)
	print("CANYON DONE (%s)" % tag)


func _layers(v: bool) -> void:
	for n in _m.get_tree().root.find_children("*", "CanvasLayer", true, false):
		n.visible = v


func _calls() -> int:
	var c := 0
	for ty in [Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_TYPE_CANVAS]:
		c += _m.get_viewport().get_render_info(ty, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)
	return c


## His own entrance and the first of his fight, a picture every 0.4 s.
func _boss_out(tag: String) -> void:
	var b = _m._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss)[0]
	var way := _way(_m._monsters.map.start_at if _m._monsters.map.get("start_at") != null else _h.world, b.world)
	_h.world = way[maxi(0, way.size() - 17)] if way.size() > 17 else b.world + Vector2(-6, 8)
	_h._place()
	_clear(_h.world, 30.0)
	await _m._wait(0.6)
	var most := 0
	var t := 0.0
	var n := 0
	var next := 0.0
	while t < 34.0:
		var d: Vector2 = b.world - _h.world
		if _m.cine == null and d.length() > 2.6:
			var w := _way(_h.world, b.world)
			_go(_screen((w[mini(1, w.size() - 1)] if not w.is_empty() else b.world) - _h.world))
		else:
			_go(Vector2.ZERO)
		_h.auto_attack = d.length() < 2.9
		t += await _frame()
		if t >= next:
			next += 0.4
			most = maxi(most, _calls())
			_m.get_viewport().get_texture().get_image().save_jpg("%s/boss_%s_%02d.jpg" % [_dir, tag, n], 0.9)
			n += 1
	print("CANYON BOSS DONE (%s): most draw calls %d; his life %.0f of %.0f" % [tag, most, b.life, b.max_life])


func _film_8() -> void:
	pass
