## THE PILLARS AND A THIN SHOT: THE TRY (act1/pillars.gd struck; heroes/kit.gd _step_shots). `--only=pillarshots --shots=<dir>
## --phone=1266x585`. Floor 10 (the Swamp Colossus's, where the cult's obelisks stand), the three lit where his fight lights them. At
## each, a thin shot (0.25 round: the Mage's Spear, the Ranger's arrow) flown at it from 4 tiles off, from 32 ways round it, and aimed
## at its foot and up to half a tile either side (past its corner): stepped as kit.gd steps a shot (0.25 a step, stopped where it may
## not fly: hero.gd shot_clear), each point it flies through given to the pillar's own `struck` as the shot's blow is
## (hero.gd _break_props), and the point where it is stopped given to hero.gd bells_at_wall as kit.gd does. A shot COUNTS where the pillar took a blow. Wanted: every shot aimed at its foot or within its tile counts.
## One line a pillar, PILLARSHOTS <i> ...; the misses listed; the last line PILLARSHOTS DONE: n shots, m fell short.
extends RefCounted

var M
var h


func _run(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if is_instance_valid(h):
			h.life = h.max_life


func run(main, hero, _out: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.level = 40
	M.loot.derive()
	M.way_depth = 10
	await M.go_to("floor10", "down")
	var t := 0.0
	while M._going and t < 10.0:
		await _run(0.1)
		t += 0.1
	await _run(0.5)
	var q6 = M.quest610
	var P = q6.pillars if q6 != null else null
	if P == null:
		print("PILLARSHOTS no pillars on floor 10 in this run: nothing to try")
		print("PILLARSHOTS DONE: 0 shots, 0 fell short")
		return
	if P.pillars.is_empty():
		P.light_at()
	var shots := 0
	var short := 0
	var r := 0.25
	for pi in P.pillars.size():
		var p: Dictionary = P.pillars[pi]
		var foot := Vector2(p["x"], p["y"])
		var tile_open: bool = h.shot_clear(foot.x, foot.y)
		var tried := 0
		var missed: Array = []
		for a in 32:
			var way := Vector2.RIGHT.rotated(TAU * a / 32.0)
			var side := Vector2(-way.y, way.x)
			for off in [0.0, 0.25, -0.25, 0.5, -0.5]:
				var aim: Vector2 = foot + side * off
				var from: Vector2 = aim + way * 4.0
				# (only from where a hero could loose it: open to shots, and a clear flight to within 1.5 of the aim)
				if not h.shot_clear(from.x, from.y):
					continue
				var clear := true
				for k in range(1, 11):
					var q: Vector2 = from.lerp(aim, k / 10.0 * (2.5 / 4.0))
					if not h.shot_clear(q.x, q.y):
						clear = false
						break
				if not clear:
					continue
				p["hits"] = 0
				p["last"] = -99.0
				p["lit"] = true
				var x := from
				var v := -way
				var flown := 0.0
				var stopped := Vector2.INF
				while flown < 8.0:
					var n: Vector2 = x + v * 0.25
					if not h.shot_clear(n.x, n.y):
						stopped = n
						# (where it is stopped, as kit.gd _step_shots: hero.gd bells_at_wall)
						h.bells_at_wall(n, r)
						break
					x = n
					flown += 0.25
					P.struck(n, r)
					if int(p["hits"]) > 0:
						break
				tried += 1
				shots += 1
				if int(p["hits"]) == 0:
					short += 1
					missed.append("way %d off %.2f: stopped %s, %.2f from its foot" % [a, off, "at %.2f,%.2f" % [stopped.x, stopped.y] if stopped != Vector2.INF else "never", stopped.distance_to(foot) if stopped != Vector2.INF else -1.0])
		p["hits"] = 0
		print("PILLARSHOTS %d at %.2f,%.2f (its tile open to shots %s; reach %.2f): %d shots, %d fell short%s" % [pi, foot.x, foot.y, tile_open,
			r + float(q6.Q["pillars"]["reach"]), tried, missed.size(), "" if missed.is_empty() else ": " + "; ".join(missed.slice(0, 8))])
	print("PILLARSHOTS DONE: %d shots, %d fell short" % [shots, short])
