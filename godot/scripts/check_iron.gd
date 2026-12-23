## THE BLACK IRON PRISON ANEW, ITS PICTURES (`--only=iron --prisonanew=0|1 --shots=<dir> --phone=1266x585 --touch=1 [--view=first,fight,edge,boss]
## [--at=x,y;x,y]`): the same places of floor 3 with the switch off and on, the same figures in them; each once with the HUD, once without it
## (for tools/solid_numbers.py), and the frame's draw calls.
extends RefCounted

const NewFloor := preload("res://scripts/new_floor.gd")
const Anew := preload("res://scripts/prison_anew.gd")
const VIEWS := {"first": Vector2(65.5, 59.5), "fight": Vector2(65.0, 83.4), "edge": Vector2(83.5, 187.0), "boss": Vector2(134.6, 212.6)}
## (who stands where: a kind, tiles from the hero)
const WHO := {
	"fight": [["skeleton", 1.7, -0.3], ["skeleton", 0.7, 2.1], ["skeleton", 3.6, 1.6], ["skeleton", 5.4, -1.4], ["archer", 7.6, 1.2], ["archer", 5.0, -4.8], ["skeleton", 2.6, 4.4], ["skeleton", 0.4, -3.0]],
	"edge": [["skeleton", 2.6, -2.2], ["archer", 4.0, -5.6]],
	"boss": [["chained", -9.6, -0.4]],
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
	var tag := "new" if Anew.ON else "today"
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
