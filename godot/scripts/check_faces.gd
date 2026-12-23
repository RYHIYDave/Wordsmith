## FLOOR 15, FIRST PICTURES (`--only=faces --placesanew=15 --idea=faces|works --shots=<dir> --phone=1266x585 --touch=1 [--view=rows,hall]`; without
## --placesanew the same places as they are today): the rows with the hero running and inklings getting up; the Censor's hall and he in it.
extends RefCounted

const FacesLook := preload("res://scripts/faces_look.gd")
const VIEWS := {"rows": Vector2(60.7, 122.7), "hall": Vector2(28.6, 28.4)}
## (inklings: tiles from the hero; each a little later than the one before)
const UP := [[0.9, 2.9], [9.7, -0.9], [4.9, 0.8], [-7.2, -1.2], [0.7, 5.9]]


func run(M, hero, dir: String) -> void:
	hero.unhurt = true
	M.loot.taught = true
	hero.walked = 500.0
	M._touch.on = true
	await M.go_to("floor15", "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	var tag: String = FacesLook.idea if M.prison_anew != null else "today"
	for v in VIEWS:
		if M._arg("view") != "" and not M._arg("view").split(",").has(v):
			continue
		var at: Vector2 = VIEWS[v]
		hero.world = at
		hero.face = Vector2(1, 0) if v == "rows" else Vector2(-0.7, -0.7)
		hero._place()
		for m in M._monsters.list:
			if is_instance_valid(m):
				m.state = "sleep"
				if m.world.distance_to(at) < 26.0:
					m.world = Vector2(110.5, 160.5)
					m._place()
		await M._wait(1.6)
		if M._hud != null:
			M._hud.card = {}
			M._hud.floor_card = {}
		if M.guide != null:
			M.guide._speak = {}
		if v == "rows":
			var inks: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and m.kind == "inkling" and not m.dead)
			print("FACES inklings on the floor: %d" % inks.size())
			for i in mini(UP.size(), inks.size()):
				inks[i].world = at + Vector2(UP[i][0], UP[i][1])
				inks[i].face = (at - inks[i].world).normalized()
				inks[i].rise(3.0, "rise")
				inks[i]._place()
				await M._wait(0.16)
			hero.world = at - Vector2(1.5, 0)
			hero._place()
			await M._wait(0.12)
			_go(M, hero, Vector2(32, 16).normalized())
		else:
			for m in M._monsters.list:
				if is_instance_valid(m) and m.boss:
					m.world = at + Vector2(-2.3, -3.1)
					m.face = (at - m.world).normalized()
					m.state = "chase"
					m._cd = 9.0
					m._place()
		for i in 10:
			await RenderingServer.frame_post_draw
			await M._wait(0.07)
			M.get_viewport().get_texture().get_image().save_png("%s/%s_%s_%d.png" % [dir, v, tag, i])
		_go(M, hero, Vector2.ZERO)
		for n in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
			n.visible = false
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s_%s_bare.png" % [dir, v, tag])
		for n in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
			n.visible = true
	print("FACES DONE (%s)" % tag)


func _go(M, hero, d: Vector2) -> void:
	var t = M._touch
	t.stick["active"] = d != Vector2.ZERO
	t.stick["ox"] = 88.0
	t.stick["oy"] = 226.0
	t.stick["dx"] = d.x * 40.0
	t.stick["dy"] = d.y * 40.0
	hero.auto_dir = d
