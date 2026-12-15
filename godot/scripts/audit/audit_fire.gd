## THE FURNACE'S FIRE TRIED (audit only): `--only=auditfire --cls=<class> --shots=<dir> [--fhlay=floor3v4,floor3v4_n1]`.
## Floor 3, the furnace burning, the gear not taken, FURNACE_HOLD off. The hero stands at the fire in the Chained One's gateway
## and uses each move that carries him (the swipe move, the plain roll, the attack and the hold move) aimed across it at
## three angles. A line a try: FIRE <class> <laying> <move> <angle>: CROSSED or HELD, where he ends.
extends RefCounted

var M
var h
var dir := ""
var shots := 0


func _run(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
		h.mana = h.max_mana
		M.loot.offer = ""


## The tiles he can walk to from `from` (four ways, the walk grid as it is now).
func _flood(from: Vector2) -> Dictionary:
	var map = M.map
	var w: int = map.w
	var seen := {}
	var q: Array = [Vector2i(floori(from.x), floori(from.y))]
	seen[q[0]] = true
	var i := 0
	while i < q.size():
		var c: Vector2i = q[i]
		i += 1
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var n: Vector2i = c + d
			if n.x < 0 or n.y < 0 or n.x >= w or n.y >= map.h or seen.has(n):
				continue
			if map.walkable(n.x, n.y):
				seen[n] = true
				q.append(n)
	return seen


func _kill_all_but_boss() -> void:
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not o.boss:
			M._monsters.list.erase(o)
			o.queue_free()
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.state = "sleep"


func run(main, hero, out: String) -> void:
	M = main
	h = hero
	dir = out
	h.unhurt = true
	M.visit_roll = false
	M.loot.level = 20
	M.loot.taught = true
	M.loot.word_tried = true
	M.loot.ring_lit = true
	M.loot.derive()
	var cls: String = M._arg("cls")
	var lays: Array = ["floor3v4", "floor3v4_n1"]
	if M._arg("fhlay") != "":
		lays = Array(M._arg("fhlay").split(","))
	var NF = preload("res://scripts/new_floor.gd")
	var crossed_any := 0
	var n := 0
	for lay in lays:
		M.loot.furnace = "asked"
		NF.on = true
		if not M.is_home(M.place):
			await M.go_to(M.home_place(), "start")
			await _run(0.5)
		M.visit_keep = {"place": "floor3", "seed": 1, "layout": lay}
		await M.go_to("floor3", "down")
		await _run(1.0)
		_kill_all_but_boss()
		if M._hud != null:
			M._hud.floor_card = {}
		var F = M.furnace
		if F == null or F._door.is_empty():
			print("FIRE %s %s: no fire here" % [cls, lay])
			continue
		var mid := Vector2(float(F._door["middle"]["x"]), float(F._door["middle"]["y"]))
		var boss = null
		for o in M._monsters.list:
			if is_instance_valid(o) and o.boss:
				boss = o
		var btile := Vector2i(floori(boss.world.x), floori(boss.world.y))
		# (his side of the fire: the floor beside it from which the boss cannot be walked to)
		var near_side := {}
		for dy in range(-3, 4):
			for dx in range(-3, 4):
				var c := Vector2i(floori(mid.x) + dx, floori(mid.y) + dy)
				if not M.map.walkable(c.x, c.y) or near_side.has(c):
					continue
				var fl := _flood(Vector2(c.x + 0.5, c.y + 0.5))
				if not fl.has(btile):
					near_side = fl
					break
			if not near_side.is_empty():
				break
		# (the fire's tiles: unwalkable on the walk grid while it burns)
		var fire_walk: Array = []
		for t in F._door["tiles"]:
			fire_walk.append(int(M.map.walk[int(t)]))
		# (where he stands: the floor tile on his side nearest the fire's middle, and the way across, toward the boss's side)
		var best := Vector2.INF
		for k in near_side:
			var c := Vector2(k.x + 0.5, k.y + 0.5)
			if best == Vector2.INF or c.distance_to(mid) < best.distance_to(mid):
				best = c
		var across: Vector2 = (mid - best).normalized()
		print("FIRE %s %s: the fire's %d tiles on the walk grid %s; sight through it %s; he stands at %s, the fire's middle %s, the boss at %s (on his side: %s)" % [
			cls, lay, fire_walk.size(), fire_walk, M._monsters.sees(best, mid + across * 2.0), best, mid, boss.world if boss else "-",
			near_side.has(Vector2i(floori(boss.world.x), floori(boss.world.y))) if boss else "-"])
		for mv in ["swipe", "roll", "attack", "hold"]:
			for ang in (Array(M._arg("angs").split(",")).map(func(a): return float(a)) if M._arg("angs") != "" else [-35.0, 0.0, 35.0]):
				var way := across.rotated(deg_to_rad(ang))
				h.world = best
				h._place()
				h.face = way
				h._lunge_cd = 0.0
				if h.roll != null:
					h.roll.cd = 0.0
				await _run(1.5)
				h._act = ""
				h._lunge_cd = 0.0
				if h.kit != null:
					h.kit.cd = [0.0, 0.0, 0.0]
				if h.roll != null:
					h.roll.cd = 0.0
				h.world = best
				h._place()
				h.face = way
				var from: Vector2 = h.world
				var far := best + way * 6.0
				match mv:
					"swipe":
						h.auto_lunge = far
					"roll":
						h.auto_roll = best + way * 3.0
					"attack":
						pass
					"hold":
						h.auto_whirl = true
				var t := 0.0
				while t < 1.6:
					if mv == "attack":
						h.auto_attack = true
						h.face = way
					await M.get_tree().process_frame
					t += M.get_process_delta_time()
					h.life = h.max_life
				var end: Vector2 = h.world
				var tile := Vector2i(floori(end.x), floori(end.y))
				var crossed: bool = not near_side.has(tile)
				n += 1
				if crossed:
					crossed_any += 1
				print("FIRE %s %s %s %+d: %s, from %s to %s (moved %.2f tiles)" % [cls, lay, mv, int(ang), "CROSSED" if crossed else "held", from, end, from.distance_to(end)])
				if crossed and shots < 1 and dir != "":
					shots += 1
					await _run(0.2)
					await M._snap("%s/fire_%s_%s_%s.png" % [dir, cls, lay, mv])
				if crossed and boss != null and lay == lays[0] and mv != "attack" and M._arg("after") != "0":
					# (and then: can he reach the boss, free him, kill him, and is the way on open to him?)
					var far_side := _flood(h.world)
					var reach_boss: bool = far_side.has(Vector2i(floori(boss.world.x), floori(boss.world.y))) or h.world.distance_to(boss.world) < 3.0
					var cr = M.get("chained_rare")
					var freed := false
					if cr != null and is_instance_valid(cr):
						h.world = M._spot_near(boss.world, 1.6, h.world)
						h._place()
						await _run(0.3)
						cr.unchain()
						await _run(1.0)
						freed = int(boss.chained) == 2
					boss.waits = false
					boss._take(1e9, "phys", false, false, [], false, false)
					await _run(8.0)
					var ways = M.get("ways")
					var open: bool = ways != null and ways.state == "open"
					var reach_way := false
					if open:
						var wt: Array = ways._way_tiles()
						var fs2 := _flood(h.world)
						for i2 in wt:
							for d2 in [Vector2i(0, 0), Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
								if fs2.has(Vector2i(int(i2) % M.map.w, int(i2) / M.map.w) + d2):
									reach_way = true
					print("FIRE %s %s AFTER %s: the boss walked to from where he landed %s; freed %s; dead %s; the door open %s; the door walked to %s; the quest '%s'" % [
						cls, lay, mv, reach_boss, freed, boss.dead, open, reach_way, M.loot.furnace])
					return_summary(cls, n, crossed_any)
					return
	return_summary(cls, n, crossed_any)


func return_summary(cls: String, n: int, c: int) -> void:
	print("FIRE %s DONE: %d tries, %d crossed" % [cls, n, c])
