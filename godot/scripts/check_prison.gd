## THE PRISON ANEW, ITS FOUR STILLS (`--only=prison --prisonanew=0|1 --shots=<dir> --phone=1266x585 --touch=1 [--view=first,fight,edge,warden]`):
## the same four places of floor 1 with the switch off and on, the same figures in them; and the frame's draw calls at each.
extends RefCounted

const NewFloor := preload("res://scripts/new_floor.gd")
const Anew := preload("res://scripts/prison_anew.gd")
const VIEWS := {"first": Vector2(108.2, 54.5), "fight": Vector2(90.3, 74.8), "edge": Vector2(125.6, 63.2), "warden": Vector2(68.5, 163.5)}
## (who stands where: a kind, tiles from the hero)
const WHO := {
	"fight": [["skeleton", -2.3, -1.5], ["skeleton", 0.3, 2.9], ["skeleton", 2.7, 1.9], ["skeleton", 5.0, 0.0], ["archer", -5.6, 0.6], ["archer", 0.6, -6.0], ["brute", -3.4, 3.6], ["skeleton", 6.0, -3.6]],
	"edge": [["skeleton", -4.5, -3.0], ["skeleton", -6.0, -1.0], ["archer", -7.5, -4.5]],
	"warden": [["warden", -5.0, 0.6]],
}


func run(M, hero, dir: String) -> void:
	hero.unhurt = true
	M.loot.taught = true
	hero.walked = 500.0
	M._touch.on = true
	NewFloor.on = true
	M.visit_keep = {"place": "floor1", "seed": 4242, "layout": "floor1v4"}
	await M.go_to("floor1", "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	var tag := "new" if Anew.ON else "today"
	var only: Array = Array(M._arg("view").split(",", false))
	var used: Array = []
	for v in VIEWS:
		if not only.is_empty() and not only.has(v):
			continue
		hero.world = VIEWS[v]
		hero.face = Vector2(1, 0.0) if v != "warden" else Vector2(-1, 0)
		hero._place()
		var far := 0
		for m in M._monsters.list:
			if is_instance_valid(m):
				m.state = "sleep"
				if m.world.distance_to(hero.world) < 24.0:
					m.world = Vector2(20.5 + far % 6, 28.5)
					far += 1
					m._place()
		if Anew.ON:
			M.prison_anew.show_view(v)
		await M._wait(1.4)
		if M._hud != null:
			M._hud.card = {}
			M._hud.floor_card = {}
		if M.guide != null:
			M.guide._speak = {}
		hero.world = VIEWS[v]
		# (set down only now, so that they stand where they are meant to as the picture is taken)
		for w in WHO.get(v, []):
			for m in M._monsters.list:
				if is_instance_valid(m) and m.kind == w[0] and not used.has(m):
					used.append(m)
					m.world = VIEWS[v] + Vector2(w[1], w[2])
					m.face = (hero.world - m.world).normalized()
					m.state = "chase"
					m._place()
					break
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
		var vp: Viewport = M.get_viewport()
		var calls := 0
		for ty in [Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_TYPE_CANVAS]:
			calls += vp.get_render_info(ty, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)
		print("PRISON %s %s: draw calls %d; textures %.1f MB" % [v, tag, calls, RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])
		for n in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
			n.visible = true
	print("PRISON DONE (%s)" % tag)
