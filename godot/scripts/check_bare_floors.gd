## FLOORS WITH NOBODY ON THEM, for laying a hero's drawn pictures on (--only=barefloors --floors=2,4,18 --shots=<dir> --phone=1266x585):
## the four most open places of each floor, the hero, the monsters and the screen's writing put by. <dir>/bare_<floor>_<i>.png, the
## floor point the hero would stand on printed beside each (picture px).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")


func run(M, h, dir: String) -> void:
	h.unhurt = true
	for n in str(M._arg("floors")).split(","):
		var fl: String = "floor" + n
		if M.place != fl:
			M.go_to(fl, "down")
			var t := 0.0
			await M._wait(0.4)
			while (M.place != fl or M._going) and t < 30.0:
				await M._wait(0.2)
				t += 0.2
		await M._wait(1.5)
		if M._veil != null:
			M._veil.visible = false
		for c in M.get_children():
			if c is CanvasLayer and c.layer > 0:
				c.visible = false
		var i := 0
		for w in _open(M.map):
			h.world = w
			h.position = Iso.to_screen(w.x, w.y)
			h.life = h.max_life
			if M._monsters != null:
				for m in M._monsters.list:
					if is_instance_valid(m):
						m.world = Vector2(-500, -500)
						m.state = "sleep"
			await M._wait(1.2)
			h.visible = false
			await RenderingServer.frame_post_draw
			await RenderingServer.frame_post_draw
			var img: Image = M.get_viewport().get_texture().get_image()
			var at: Vector2 = h.get_global_transform_with_canvas().origin * Vector2(img.get_width(), img.get_height()) / M.get_viewport().get_visible_rect().size
			img.save_png("%s/bare_%s_%d.png" % [dir, n, i])
			print("BAREFLOORS %s %d (%.1f, %.1f) at %d,%d of %dx%d" % [fl, i, w.x, w.y, at.x, at.y, img.get_width(), img.get_height()])
			h.visible = true
			i += 1
	print("BAREFLOORS DONE")


## Where the most ground lies round one, each at least nine tiles from the others.
func _open(map) -> Array:
	var all: Array = []
	for y in range(3, map.h - 3):
		for x in range(3, map.w - 3):
			if not map.walkable(x, y):
				continue
			var n := 0
			for dy in range(-5, 6):
				for dx in range(-5, 6):
					if x + dx >= 0 and y + dy >= 0 and x + dx < map.w and y + dy < map.h and map.walkable(x + dx, y + dy):
						n += 1
			all.append([n, Vector2(x + 0.5, y + 0.5)])
	all.sort_custom(func(a, b): return a[0] > b[0])
	var out: Array = []
	for a in all:
		if out.all(func(o): return o.distance_to(a[1]) > 9.0):
			out.append(a[1])
		if out.size() == 4:
			break
	return out
