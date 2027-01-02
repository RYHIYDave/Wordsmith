## A SHORTER BLOW STILL LANDS ON WHO STANDS BEFORE HIM: `--only=shortreach` (no screen needed). The Brawler's first tap and his first kick at one who stands 0.9 to 2.1 tiles off, with no word and with
## PRECISE in front (its area is smaller): how many of the thirteen places each strikes, and where it does not. A line each, SHORTREACH. He chooses his step by how far the blow goes (heroes/brawler.gd _step_in).
extends RefCounted


func run(M, h, _dir: String) -> void:
	M.loot.level = 30
	M.loot.ring_lit = true
	await M.go_to("floor4", "start")
	await M._wait(1.0)
	h.unhurt = true
	M.set_class("brawler", true)
	M.loot.level = 30
	M.loot.derive()
	h.loadout.set_level(30, true)
	var bad := 0
	# (open floor: four tiles before him and two to each side)
	var room: Vector2 = h.world
	var found := false
	for r in range(0, 40):
		for a in 24:
			var c: Vector2 = (h.world + Vector2.from_angle(TAU * a / 24.0) * r * 0.75).floor() + Vector2(0.5, 0.5)
			if not found and range(-1, 5).all(func(x): return range(-2, 3).all(func(y): return M.map.open_at(floori(c.x) + x, floori(c.y) + y) and M.map.walkable(floori(c.x) + x, floori(c.y) + y))):
				room = c
				found = true
	print("SHORTREACH he stands at %s, open floor %s" % [room, found])
	for w in ["", "precise"]:
		for i in 2:
			for s in ["front", "behind"]:
				for j in h.loadout.slots(i, s).size():
					h.loadout.take(i, s, j)
			if w != "":
				h.loadout.put(i, "front", w)
		h.loadout.refresh()
		for i in 2:
			var missed: Array = []
			for k in 13:
				var far := 0.9 + 0.1 * k
				for m in M._monsters.list.duplicate():
					if is_instance_valid(m):
						M._monsters.take_off(m)
				M._monsters.list.clear()
				h.world = room
				h._place()
				await M._wait(0.9)
				h.world = room
				h._place()
				var at: Vector2 = room + Vector2(far, 0.0)
				var m = M._monsters.call_up("golem", at, 900, Vector2(-1, 0))
				if m == null:
					print("SHORTREACH no room for a foe where he stands: run it again")
					return
				m.max_life = 1e7
				m.life = 1e7
				m.speed = 0.0
				m.world = at
				m._cd = 1e9
				h._turn(Vector2(1, 0))
				var u: int = h.uses[i]
				var t := 0.0
				while t < 0.9:
					h.touch_aim = {0: at, 1: at}
					h.auto_attack = i == 0 and h.uses[0] == u
					h.auto_whirl = i == 1 and h.uses[1] == u
					await M.get_tree().process_frame
					t += M.get_process_delta_time()
				h.auto_whirl = false
				if m.life >= 1e7 - 0.001:
					missed.append(snappedf(far - m.r, 0.01))
			# (a smaller blow may fall short of the farthest; never of one who stands within a tile of him)
			var holes: bool = missed.any(func(q): return q < 1.0)
			if holes:
				bad += 1
			print("SHORTREACH %s %s %s: strikes %d of 13; not one whose edge is %s tiles off" % ["WRONG" if holes else "OK", ["tap", "kick"][i], w if w != "" else "no word", 13 - missed.size(), missed])
	print("SHORTREACH DONE, %d wrong" % bad)
