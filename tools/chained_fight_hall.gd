## THE EMPTY PIT, for the drawn fight. Not run on this branch: on art/scale-floor3 (e60d8ef2) as godot/scripts/check_pit_hall.gd, called from main.gd for
## `--only=pithall --prisonanew=1 "--at=113,219;119,223;119,223;119,223;119,223;119,216;114,212;124,212;114,222;128,216" --shots=<dir>/shots --phone=1266x585 --touch=1`
extends RefCounted
const NewFloor := preload("res://scripts/new_floor.gd")
func run(M, hero, dir: String) -> void:
	hero.unhurt = true
	M.loot.taught = true
	hero.walked = 500.0
	NewFloor.on = true
	M.visit_keep = {"place": "floor3", "seed": 4242, "layout": "floor3v4"}
	if M._arg("lit") != "1":
		M.loot.furnace = "out"
	await M.go_to("floor3", "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.state = "sleep"
			m.set_process(false)
			m.position = Vector2(-90000, -90000)
			m.visible = false
			if m.boss:
				print("PIT BOSS ", m.world)
			m.world = Vector2(-900, -900)
	M._monsters.set_process(false)
	hero.set_process(false)
	M.set_process(false)
	var n := 0
	for q in M._arg("at").split(";"):
		hero.world = Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1)))
		hero._place()
		await M._wait(1.2)
		hero.visible = false
		for c in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
			c.visible = false
		var cam: Camera2D = M.get_viewport().get_camera_2d()
		var was: Vector2 = cam.zoom
		if n == 0:
			hero.visible = true
			await M._wait(0.2)
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/hero.png" % dir)
			hero.visible = false
		for z in [1.0, 1.5]:
			cam.zoom = was * z
			for i in 4:
				await M.get_tree().process_frame
				cam.zoom = was * z
			cam.force_update_scroll()
			M.get_viewport().canvas_transform = cam.get_canvas_transform() if false else M.get_viewport().canvas_transform
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/pit%d_%s.png" % [dir, n, str(z)])
		cam.zoom = was
		print("PIT ", n, " ", q, " ", was)
		n += 1
