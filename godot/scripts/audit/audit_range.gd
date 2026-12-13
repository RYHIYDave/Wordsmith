## AUDIT ONLY: does a ranged hero hit a monster close to him? (`--only=audit_range --cls=<c>`). Floor 1 laid from a fixed number; a
## Skeleton made unkillable and held still (its own clock stopped) at 1.0, 1.5, 2, 3 and 4 tiles; he holds his quick attack 6 s
## at each. Damage a second and hits a second. Lines RANGEAUDIT.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
var M
var h


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	seed(4242)
	M.visit_next = 777
	await M.go_to("floor1", "stairs")
	await M._wait(1.0)
	var m = null
	var bd := INF
	for x in M._monsters.list:
		if is_instance_valid(x) and not x.dead and not x.boss and str(x.def.get("name", "")) == "Skeleton" and h.world.distance_to(x.world) < bd:
			bd = h.world.distance_to(x.world)
			m = x
	var dir := Vector2(1, 0)
	for cand in [Vector2(1, 0), Vector2(0, 1), Vector2(-1, 0), Vector2(0, -1), Vector2(1, 1).normalized()]:
		var ok := true
		for i in range(0, 9):
			var q: Vector2 = h.world + cand * float(i) * 0.5
			if not M.map.walkable(floori(q.x), floori(q.y)):
				ok = false
		if ok:
			dir = cand
			break
	m.process_mode = Node.PROCESS_MODE_DISABLED
	m.speed = 0.0
	h.unhurt = true
	for dist in [1.0, 1.5, 2.0, 3.0, 4.0]:
		m.world = h.world + dir * dist
		m.position = Iso.to_screen(m.world.x, m.world.y)
		m.state = "chase"
		m.max_life = 1e9
		m.life = 1e9
		var dealt := 0.0
		var hits := 0
		var t := 0.0
		while t < 6.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			m.world = h.world + dir * dist
			if m.life < 1e9:
				dealt += 1e9 - m.life
				hits += 1
				m.life = 1e9
			h._turn(dir)
			h.auto_attack = true
		h.auto_attack = false
		M._snap(d + "/range_%s_%.1f.png" % [h.cls, dist])
		print("RANGEAUDIT %s at %.1f tiles: %.1f damage a second, %.2f hits a second" % [h.cls, dist, dealt / 6.0, hits / 6.0])
		await M._wait(1.0)
