## WHAT A WORD LEAVES BEHIND (check_swipe_true.gd --film=left [--floor=floor3] [--just=venom: only that one, only new]): the ground of each of the four, laid by the rules' own node, with one standing in it and one struck
## beside it; today and new, at the same moments: <dir>/<today|new>_<thing>_<nn>.png (tools/left_sheet.py).
extends RefCounted

const Swipe := preload("res://scripts/swipe_true.gd")
const Kit := preload("res://scripts/attack_kit.gd")
const Iso := preload("res://scripts/iso.gd")
const AT := [3, 10, 24, 48, 78, 86]


func run(C) -> void:
	var M = C.M
	var h = C.h
	if M._arg("floor") == "floor3":
		C.first_of = "skeleton"
	await C._place_him(2.0, 3)
	var way: Vector2 = Iso.screen_dir_to_world(Vector2(1, 0.12).normalized()).normalized()
	for on in ([true] if M._arg("just") != "" else [false, true]):
		Swipe.ON = on
		Kit.ON = on
		for q in [["burn", "fire", "burn"], ["ice", "frost", "chill"], ["storm", "lightning", "shock"], ["venom", "poison", "venom"]]:
			if M._arg("just") != "" and M._arg("just") != q[0]:
				continue
			h.fx.kit.clear()
			h.fx.clear()
			M._w_put(h, 0, "front", [q[1]])
			C.back(way)
			C.targets(3, way)
			_well(C)
			await C.frames(20)
			h.fx.kit.clear()
			h.fx.clear()
			C.back(way)
			C.targets(3, way)
			_well(C)
			seed(7)
			var P: Vector2 = h.world + way * 2.4
			var node = h.fx.wakes
			node.list.clear()
			for one in [[P, 1.7], [h.world + way.rotated(1.35) * 2.0, 0.7]]:
				node.list.append({"kind": q[0], "x": one[0].x, "y": one[0].y, "r": one[1], "t": 0.0, "dur": 2.9, "element": q[1] if q[1] != "poison" else "phys", "dmg": 0.0, "slow": 0.0, "tick": 0.2, "skill": 0, "hit": {}, "on_it": {}})
			for m in C.pack.size():
				C.pack[m].world = [P, P + way.orthogonal() * 1.1 + way * 0.4, P + way * 2.6][m]
				C.pack[m]._place()
			for k in 90:
				if k == 30:
					# (Shock's beat from body to body; ice breaking; what the ground does to one who steps in)
					var a = C.pack[0]
					var b = C.pack[2]
					if q[0] == "storm":
						h.fx._handle({"t": "shockBeat", "from": [[a.world.x, a.world.y], [a.world.x, a.world.y]], "to": [[b.world.x, b.world.y], [C.pack[1].world.x, C.pack[1].world.y]]})
					h.fx._handle({"t": "groundState", "state": q[2], "kind": q[0], "id": a.id, "m": a, "x": a.world.x, "y": a.world.y})
				if q[0] == "ice" and k == 46:
					h.fx._handle({"t": "shatter", "x": C.pack[2].world.x, "y": C.pack[2].world.y})
				await RenderingServer.frame_post_draw
				if k in AT or k == 32:
					var img: Image = M.get_viewport().get_texture().get_image()
					var c: Vector2 = M.get_viewport().get_canvas_transform() * h.position
					img.convert(Image.FORMAT_RGBA8)
					var shot := Image.create(560, 330, false, Image.FORMAT_RGBA8)
					shot.blit_rect(img, Rect2i(maxi(0, int(c.x) - 110), maxi(0, int(c.y) - 170), 560, 330), Vector2i.ZERO)
					shot.save_png("%s/%s_%s_%02d.png" % [C.dir, "new" if on else "today", q[0], k])
				await M.get_tree().process_frame
			node.list.clear()
	print("FILM done")


func _well(C) -> void:
	for m in C.pack:
		for q in ["chill_t", "chill", "frozen_t", "poison_t", "burn_t", "shock_dmg", "stun_t"]:
			if m.get(q) != null:
				m.set(q, 0.0)
