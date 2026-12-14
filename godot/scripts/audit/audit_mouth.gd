## AUDIT ONLY: what holds him at a walkway's mouth (`--only=audit_mouth`, WS_PUSH as audit_checks2's). At the place, for each push
## angle, his step tried as floor_map.gd slide tries it (x then y), and each refusal named the way fits() would meet it: the fence's
## point off the walkway's ground (its tile, whose walkways touch it, a board, what the tile was), a tile not walked (and the prop
## standing on it), or the step rule. Lines MOUTH.
extends "res://scripts/audit/audit_checks2.gd"

const FM := preload("res://scripts/floor_map.gd")


func _why(x: float, y: float, r: float) -> String:
	var mp = M.map
	var W = mp.walkways
	if W != null and not W.fence(x, y, r):
		var pts := [Vector2(x, y)]
		for k in 12:
			var a := TAU * k / 12.0
			pts.append(Vector2(x, y) + Vector2(cos(a), sin(a)) * r)
		for p in pts:
			if not W.ground_at(p):
				var i: int = floori(p.y) * mp.w + floori(p.x)
				var ks: Array = W.of_tile.get(i, [])
				var dists: Array = ks.map(func(k): return snappedf(W.dist(k, p), 0.01))
				return "FENCE: point (%.2f, %.2f) off ground; tile (%d, %d) walkways %s at %s from their middles (half %.2f), board %s, was %s, walk %d" % [p.x, p.y, floori(p.x), floori(p.y), ks, dists, W.half, W.boards.has(i), W.was.get(i, "-"), mp.walk[i]]
	for ty in range(floori(y - r), floori(y + r) + 1):
		for tx in range(floori(x - r), floori(x + r) + 1):
			var i: int = ty * mp.w + tx
			var c := int(mp.cut[i]) if i < mp.cut.size() else 0
			if c != 0:
				if FM.body_in_wall(c, tx, ty, x, y, r):
					return "CUT tile (%d, %d) cut %d" % [tx, ty, c]
			elif mp.walk[i] == 0:
				var pr := "none"
				for p in mp.props:
					if int(p.get("tx", -1)) == tx and int(p.get("ty", -1)) == ty:
						pr = "%s #%d (state %s, solid %s)" % [p.get("kind"), int(p.get("i", -1)), p.get("state"), p.get("solid")]
				return "WALK 0 at tile (%d, %d): tile kind %d, was a walkway edit %s, prop %s" % [tx, ty, mp.tiles[i], W.was.get(i, "-") if W != null else "-", pr]
			if not mp.step.is_empty() and not mp.may_overlap(floori(x), floori(y), tx, ty):
				return "STEP rule (%d, %d) -> (%d, %d)" % [floori(x), floori(y), tx, ty]
	return "fits"


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	for spec in OS.get_environment("WS_PUSH").split(";", false):
		var p := spec.split(":")
		await _go(p[0], 10)
		var start := Vector2(float(p[1]), float(p[2]))
		var way := Vector2(float(p[3]), float(p[4])).normalized()
		var r: float = 0.3
		print("MOUTH %s at (%.2f, %.2f), body r %.2f" % [p[0], start.x, start.y, r])
		for deg in [0.0, 15.0, -15.0, 30.0, -30.0]:
			var wd: Vector2 = way.rotated(deg_to_rad(deg)) * 0.15
			var to: Vector2 = M.map.slide(start, r, wd)
			var g: Vector2 = M.map.walkways.guide(start, to, wd, r) if M.map.walkways != null else to
			# (the hero himself pushed, as the push check does; where he comes to a stop, why)
			for m in _alive():
				if not m.boss and m.world.distance_to(start) < 16.0:
					m.damage(m.life * 10.0 + 1e6)
			h.auto_dir = Vector2.ZERO
			h.world = start
			await _secs(0.4, func(): _clear_near(start))
			var wdir: Vector2 = way.rotated(deg_to_rad(deg))
			h.auto_dir = Iso.to_screen(wdir.x, wdir.y).normalized()
			var prev: Vector2 = h.world
			var still := 0
			var said := false
			var tt := 0.0
			while tt < 3.0:
				await M.get_tree().process_frame
				tt += M.get_process_delta_time()
				_clear_near(start)
				if h.world.distance_to(prev) < 0.004:
					still += 1
				else:
					still = 0
				prev = h.world
				if still == 4 and not said:
					said = true
					var st: Vector2 = wdir * 0.153
					print("MOUTH   %+3d deg: HELD at (%.2f, %.2f), %.2f along; x-step: %s; y-step: %s" % [int(deg), h.world.x, h.world.y, (h.world - start).dot(way), _why(h.world.x + st.x, h.world.y, 0.3), _why(h.world.x, h.world.y + st.y, 0.3)])
			h.auto_dir = Vector2.ZERO
			if not said:
				var st2: Vector2 = wdir * 0.153
				print("MOUTH   %+3d deg: walks on, %.2f tiles along in 3 s, at (%.2f, %.2f); there x-step: %s; y-step: %s" % [int(deg), (h.world - start).dot(way), h.world.x, h.world.y, _why(h.world.x + st2.x, h.world.y, 0.3), _why(h.world.x, h.world.y + st2.y, 0.3)])
			print("MOUTH   %+3d deg: slide moves %.3f, guide %.3f; x-step: %s; y-step: %s" % [int(deg), to.distance_to(start), g.distance_to(start), _why(start.x + wd.x, start.y, r), _why(start.x, start.y + wd.y, r)])
		# the tiles round it
		var mp = M.map
		for ty in range(floori(start.y) - 3, floori(start.y) + 4):
			var row := ""
			for tx in range(floori(start.x) - 5, floori(start.x) + 6):
				var i: int = ty * mp.w + tx
				var ch := "#" if mp.walk[i] == 0 else "."
				if mp.walkways != null and mp.walkways.wt[i] == 1:
					ch = "w" if mp.walk[i] == 1 else "W"
				if tx == floori(start.x) and ty == floori(start.y):
					ch = "@"
				row += ch
			print("MOUTH   y %d x %d..%d: %s" % [ty, floori(start.x) - 5, floori(start.x) + 5, row])
		for pr in mp.props:
			if Vector2(float(pr.get("x", pr.get("tx", 0))), float(pr.get("y", pr.get("ty", 0)))).distance_to(start) < 4.0:
				print("MOUTH   prop near: %s #%d at (%s, %s) tile (%s, %s), state %s, solid %s" % [pr.get("kind"), int(pr.get("i", -1)), pr.get("x"), pr.get("y"), pr.get("tx"), pr.get("ty"), pr.get("state"), pr.get("solid")])
