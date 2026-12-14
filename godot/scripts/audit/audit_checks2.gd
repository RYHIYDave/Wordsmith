## AUDIT ONLY, the dispatcher's three checks (`--only=audit_checks2`, WS_CHECK=push|boss|ladies):
##   push    floor 10's three stall places: he stood there, held a push along the walkway and at 15 and 30 degrees either side, 3 s each
##           (WS_PUSH="laying:x:y:dx:dy;..."): how far he goes along it. Lines CHECK2 PUSH.
##   boss    WS_BOSS_LAYS="3:floor3v4,3:floor3v4_n1,...": each laying played by the autopilot (its gate-closer and aim as audit_run's),
##           again and again (its 20 s set-aside cleared each time) until the boss is dead or 1,500 s of game; CHECK2 BOSS lines.
##   ladies  floor 18: the Ranger at the stall place beside the waypoint and on the Ladies' own level at the same distance, shooting
##           12 s at each; then 20 s standing still: do they come to him? CHECK2 LADIES lines.
extends "res://scripts/audit/audit_run.gd"



func _go(laying: String, f: int) -> void:
	M.visit_keep = {"place": "floor%d" % f, "seed": -1, "layout": laying}
	await M.go_to("floor%d" % f, "down")
	await M._wait(2.0)


func _alive() -> Array:
	return M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead)


func _secs(s: float, each := Callable()) -> void:
	var t := 0.0
	while t < s:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		h.life = h.max_life
		if each.is_valid():
			each.call()


## (as he comes within reach of a sealed door whose word his attacks carry, his blow at it: the game's own unseal, doors.gd)
class Sealer extends Node:
	var M
	var h
	func _process(_d: float) -> void:
		if M._doors == null or not is_instance_valid(M._doors) or M.map == null:
			return
		for d in M.map.doors:
			if d["kind"] == "worddoor" and int(d["want"]) == 0:
				var mid := Vector2(float(d["middle"]["x"]), float(d["middle"]["y"]))
				if mid.distance_to(h.world) < 2.2:
					var fr: Array = []
					for side in [h.loadout.front, h.loadout.behind]:
						for a in side:
							fr += a
					if fr.has(str(d.get("word", ""))):
						M._doors.unseal({"front": fr, "behind": []}, h.world, 2.2)
						if int(d["want"]) != 0:
							print("CHECK2 BOSS the %s seal at %s broken by his blow" % [d["word"], mid])


func _clear_near(at: Vector2) -> void:
	for m in _alive():
		if not m.boss and m.world.distance_to(at) < 16.0:
			m.damage(m.life * 10.0 + 1e6)
	h.chill_t = 0.0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	rec = Rec.new()
	rec.M = M
	rec.h = h
	M.add_child(rec)
	h.unhurt = true
	var what := OS.get_environment("WS_CHECK")
	if what == "push":
		for spec in OS.get_environment("WS_PUSH").split(";", false):
			var p := spec.split(":")
			await _go(p[0], 10)
			var start := Vector2(float(p[1]), float(p[2]))
			var way := Vector2(float(p[3]), float(p[4])).normalized()
			# (the monsters near cleared, so that only the ground holds him)
			for m in _alive():
				if m.world.distance_to(start) < 18.0 and not m.boss:
					m.damage(m.life * 10.0 + 1e6)
			await _secs(2.0, func(): _clear_near(start))
			for deg in [0.0, 15.0, -15.0, 30.0, -30.0]:
				h.auto_dir = Vector2.ZERO
				h.world = start
				await _secs(0.4, func(): _clear_near(start))
				var w0: Vector2 = h.world
				var wd: Vector2 = way.rotated(deg_to_rad(deg))
				h.auto_dir = Iso.to_screen(wd.x, wd.y).normalized()
				var near_n := [0]
				await _secs(3.0, func():
					_clear_near(start)
					near_n[0] = maxi(near_n[0], _alive().filter(func(m): return m.world.distance_to(h.world) < 3.0).size()))
				var along: float = (h.world - w0).dot(way)
				print("CHECK2 PUSH %s from (%.2f, %.2f) along (%.2f, %.2f) at %+.0f deg: went %.2f tiles (%.2f along the walkway), to (%.2f, %.2f); monsters within 3 tiles at most %d" % [p[0], w0.x, w0.y, way.x, way.y, deg, h.world.distance_to(w0), along, h.world.x, h.world.y, near_n[0]])
				if absf(deg) < 0.1 or along < 1.0:
					h.auto_dir = Vector2.ZERO
					h.world = start
					await _secs(0.3, func(): _clear_near(start))
					h.auto_dir = Iso.to_screen(wd.x, wd.y).normalized()
					await _secs(0.8, func(): _clear_near(start))
					M._snap(dir + "/push_%s_%+d.png" % [p[0], int(deg)])
			h.auto_dir = Vector2.ZERO
	elif what == "boss":
		var sealer := Sealer.new()
		sealer.M = M
		sealer.h = h
		M.add_child(sealer)
		# (WS_FRONT_WORDS: words set in his attacks, as a player carrying them would, for the floors' sealed doors)
		var slot := 0
		for w in OS.get_environment("WS_FRONT_WORDS").split(",", false):
			M.loot.words[w] = int(M.loot.words.get(w, 0)) + 1
			print("CHECK2 BOSS put %s in front of move %d: '%s'" % [w, slot % 2, h.loadout.put(slot % 2, "front", w)])
			slot += 1
		for spec in OS.get_environment("WS_BOSS_LAYS").split(",", false):
			var p := spec.split(":")
			var f := int(p[0])
			await _go(p[1], f)
			var lay := str(M.files_of("floor%d" % f))
			var all := _alive().size()
			var t := 0.0
			var tries := 0
			var boss_dead := false
			CAP = 500.0
			while t < 1500.0 and not boss_dead:
				tries += 1
				var r := await _play(f, 0.2 if tries == 1 else 1.0)
				t += float(r["t"]) + 4.0
				boss_dead = r["boss"]
				if r["t"] < 1.0 and not boss_dead:
					await _secs(5.0)
					t += 5.0
			var way := "?"
			if M._stairs != null:
				way = "stairs open" if M._stairs.opened >= 0 else "stairs shut"
			elif M.ways != null and is_instance_valid(M.ways):
				way = "%s, state '%s'" % [M.ways.way_kind(), M.ways.state]
			print("CHECK2 BOSS floor %d laying %s: boss %s after %.0f s of game in %d goes; %d of %d monsters left alive; the way on %s" % [f, lay, "DEAD" if boss_dead else "ALIVE", t, tries, _alive().size(), all, way])
			if not boss_dead:
				M._snap(dir + "/boss_alive_%s.png" % lay)
	elif what == "ladies":
		await _go("floor18", 18)
		var ladies: Array = _alive().filter(func(m): return str(m.def.get("name", "")).contains("Lady"))
		print("CHECK2 LADIES %d Ladies-in-Waiting on the floor" % ladies.size())
		var pack: Array = ladies.filter(func(m): return m.world.distance_to(Vector2(18.25, 51.7)) < 4.0)
		print("CHECK2 LADIES the pack by the gallery's start: %d, at %s; their words %s" % [pack.size(), pack.map(func(m): return m.world), pack.map(func(m): return m.words) if not pack.is_empty() else []])
		if pack.is_empty():
			return
		var mid := Vector2.ZERO
		for m in pack:
			mid += m.world
		mid /= pack.size()
		var spots := [Vector2(13.40, 52.24)]
		# (a tile on their own level at the same distance: the map's height there the same as under them)
		var hh: int = M.map.height[floori(mid.y) * M.map.w + floori(mid.x)] if not M.map.height.is_empty() else -999
		var best := Vector2.INF
		for ty in range(floori(mid.y) - 8, floori(mid.y) + 9):
			for tx in range(floori(mid.x) - 8, floori(mid.x) + 9):
				var c := Vector2(tx + 0.5, ty + 0.5)
				var dd := c.distance_to(mid)
				if dd < 4.3 or dd > 5.3 or not M.map.passable(tx, ty):
					continue
				if hh != -999 and M.map.height[ty * M.map.w + tx] != hh:
					continue
				if not M._monsters.sees(c, mid):
					continue
				if best == Vector2.INF or absf(dd - 4.9) < absf(best.distance_to(mid) - 4.9):
					best = c
		spots.append(best)
		print("CHECK2 LADIES their middle %s, height there %s; the same-level spot %s (height %s)" % [mid, hh, best, M.map.height[floori(best.y) * M.map.w + floori(best.x)] if hh != -999 and best != Vector2.INF else "?"])
		var names := ["beside the waypoint (the stall place)", "on their own level"]
		for i in spots.size():
			if spots[i] == Vector2.INF:
				continue
			for m in pack:
				m.life = m.max_life
			var lives: Array = pack.map(func(m): return m.life)
			h.world = spots[i]
			h.auto_dir = Vector2.ZERO
			await _secs(0.5)
			var misses := [0]
			await _secs(12.0, func():
				h.auto_attack = true
				h.touch_aim = {0: mid, 1: mid, 2: mid}
				var tt: Vector2 = mid - h.world
				h._turn(tt.normalized()))
			h.auto_attack = false
			h.touch_aim = {}
			var lost := 0.0
			for k in pack.size():
				lost += float(lives[k]) - (pack[k].life if is_instance_valid(pack[k]) and not pack[k].dead else 0.0)
			M._snap(dir + "/ladies_%d.png" % i)
			print("CHECK2 LADIES from %s at %s (%.1f tiles): their life lost in 12 s of shooting %.1f (of %.1f)" % [names[i], spots[i], spots[i].distance_to(mid), lost, pack.reduce(func(a, m): return a + m.max_life, 0.0)])
		# do they come to him?
		h.world = spots[0]
		var d0: Array = pack.map(func(m): return m.world.distance_to(h.world) if is_instance_valid(m) else -1.0)
		await _secs(20.0)
		var d1: Array = pack.map(func(m): return m.world.distance_to(h.world) if is_instance_valid(m) and not m.dead else -1.0)
		print("CHECK2 LADIES standing 20 s beside the waypoint: their distances %s -> %s, states %s" % [d0, d1, pack.map(func(m): return m.state if is_instance_valid(m) else "-")])


## (a sealed door whose word he carries in an attack: struck at, as a player who reads "The FLAME seal..." strikes it)
func _spots(kept: Dictionary) -> Array:
	var out: Array = super._spots(kept)
	var carried: Array = []
	for side in [h.loadout.front, h.loadout.behind]:
		for a in side:
			carried += a
	for d in M.map.doors:
		if d["kind"] == "worddoor" and int(d["want"]) == 0 and carried.has(str(d.get("word", ""))):
			var k := "seal%d_%d" % [int(d["middle"]["x"] * 10), int(d["middle"]["y"] * 10)]
			if not kept.has(k):
				var dd: Dictionary = d
				var sp := Spot.new("sealed door (%s)" % d["word"], Vector2(float(d["middle"]["x"]), float(d["middle"]["y"])), func(): return int(dd["want"]) != 0)
				sp.strike = true
				kept[k] = sp
			out.append(kept[k])
	return out
