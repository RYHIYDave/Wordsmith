## THE CHAPEL OF BONES ANEW, ITS STILLS (`--only=chapelanew --prisonanew=0|1 --shots=<dir> --phone=1266x585 --touch=1 [--view=first,fight,edge,hall]
## [--at=x,y;x,y] [--laying=floor4v4_n1]`): the same places of floor 4 with the switch off and on, the same figures in them, each with the HUD and
## without; and the frame's draw calls at each.
extends RefCounted

const NewFloor := preload("res://scripts/new_floor.gd")
const Anew := preload("res://scripts/prison_anew.gd")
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
	var tag := "new" if Anew.ON else "today"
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
		var vp: Viewport = M.get_viewport()
		var calls := 0
		for ty in [Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_TYPE_CANVAS]:
			calls += vp.get_render_info(ty, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)
		print("CHAPEL %s %s: draw calls %d; textures %.1f MB" % [v, tag, calls, RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])
		for n in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
			n.visible = true
	print("CHAPEL DONE (%s)" % tag)
