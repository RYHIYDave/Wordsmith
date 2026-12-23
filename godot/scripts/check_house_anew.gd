## FLOOR 14 ANEW, THE HOUSE OF QUIET, ITS PICTURES (`--only=houseanew --placesanew=14 --shots=<dir> --phone=1266x585 --touch=1`; without --placesanew the
## same places as they are today). `--view=first,fight,great,hall`; `--at=x,y;x,y`: other places. `--part=walk`: every screen of the way, bare, its numbers
## by tools/solid_numbers.py. `--part=boss`: his entrance and the first of his fight. `--part=fall`: his death and what the vein does. `--part=film`: with
## --write-movie (tools/house_film.sh). The way it walks, fights and films is check_prison.gd's.
extends "res://scripts/check_prison.gd"

const Places := preload("res://scripts/places_anew.gd")
const SPOTS := {"first": Vector2(41.5, 13.5), "fight": Vector2(45.5, 60.5), "great": Vector2(44.5, 153.5), "hall": Vector2(47.5, 177.5)}
const CROWD := {
	"fight": [["patient", -2.0, -1.2], ["patient", 0.8, 2.2], ["patient", 2.4, 1.0], ["patient", -1.4, 2.4], ["orderly", 3.4, -1.0], ["patient", 0.2, -2.8], ["orderly", -3.6, 0.8], ["patient", 2.0, -2.6]],
}


func run(M, hero, dir: String) -> void:
	hero.unhurt = true
	M.loot.taught = true
	hero.walked = 500.0
	M._touch.on = true
	await M.go_to("floor14", "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	var tag := "new" if Places.ON.has(14) else "today"
	_m = M
	_h = hero
	_dir = dir
	print("HOUSE %s: %s" % [tag, "made" if M.prison_anew != null else "today's look"])
	match M._arg("part"):
		"walk":
			await _walk("floor14", tag)
			return
		"film":
			await _film_house()
			return
		"boss":
			await _boss_out(tag)
			return
		"fall":
			await _fall_out(tag)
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
		hero.face = Vector2(1, 0) if v != "hall" else Vector2(0, -1)
		hero._place()
		var k := 0
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.boss:
				m.state = "sleep"
				# (who lies in his bed lies on)
				if m.world.distance_to(hero.world) < 20.0 and not (m.h2 != null and int((m.h2.get("a1") if m.h2.get("a1") is Dictionary else {}).get("bed", 0)) == 1):
					m.visible = false
					m.world = Vector2(8.5 + k % 8, 300.5 + k / 8)
					k += 1
		await M._wait(1.6)
		_quiet()
		hero.world = spots[v]
		for w in CROWD.get(v, []):
			for m in M._monsters.list:
				if is_instance_valid(m) and m.kind == w[0] and not used.has(m) and not m.boss and int((m.h2.get("a1") if m.h2.get("a1") is Dictionary else {}).get("bed", 0)) == 0:
					used.append(m)
					m.visible = true
					m.world = spots[v] + Vector2(w[1], w[2])
					m.face = (hero.world - m.world).normalized()
					m.state = "chase"
					m._place()
					break
		if v == "hall":
			for m in M._monsters.list:
				if is_instance_valid(m) and m.boss:
					m.world = spots[v] + Vector2(-2.6, -3.4)
					m.state = "sleep"
					m._place()
			await M._wait(1.2)
		await M._wait(0.2 if v == "fight" else 0.1)
		await _keep("%s_%s" % [v, tag])
		_layers(false)
		await RenderingServer.frame_post_draw
		await _keep("%s_%s_bare" % [v, tag])
		print("HOUSE %s %s: draw calls %d; textures %.1f MB" % [v, tag, _calls(), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])
		_layers(true)
		if M.prison_anew != null:
			print("HOUSE %s: %s" % [v, M.prison_anew.held()])
	print("HOUSE DONE (%s)" % tag)


func _layers(v: bool) -> void:
	for n in _m.get_tree().root.find_children("*", "CanvasLayer", true, false):
		n.visible = v


func _calls() -> int:
	var c := 0
	for ty in [Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_TYPE_CANVAS]:
		c += _m.get_viewport().get_render_info(ty, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)
	return c


func _boss_out(_tag: String) -> void:
	pass


func _fall_out(_tag: String) -> void:
	pass


func _film_house() -> void:
	pass
