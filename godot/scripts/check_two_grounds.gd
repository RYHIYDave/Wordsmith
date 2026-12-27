## SCALD, HAILSTORM AND WILDFIRE BEHIND, BY WHAT LIES ON THE GROUND (`--only=twogrounds --cls=mage --shots=<dir>`): the first attack's wake laid under one enemy, two and six that stay in it:
## the grounds that lie there, the states they give, what the enemies lose in 9 seconds against one hit of the attack, whether he is hidden in it, and by a blow of his own.
## With --pics=1 (on a screen) pictures of Scald's ground from her own attack. A line each (TWOGROUNDS OK or WRONG).
extends "res://scripts/check_damage_words.gd"

const LIES := {"scald": ["burn", "ice", "steam"], "hailstorm": ["ice", "storm"], "wildfire": ["burn", "storm"]}


func _hold(at: Vector2, many: int) -> void:
	for k in M._w_pack.size():
		var m = M._w_pack[k]
		m.held_in = false
		m.stun_t = 5.0
		m.world = at + Vector2.from_angle(k * 1.2) * (0.4 if k > 0 else 0.0) if k < many else at + M._w_face * (30.0 + 2.0 * k)


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	if not await _setup():
		print("TWOGROUNDS WRONG: no pack")
		return
	var cls: String = main._arg("cls") if main._arg("cls") != "" else "mage"
	main.set_class(cls, true)
	main._kit_look()
	await _wait(0.3)
	_stats0 = h.stats.duplicate(true)
	for m in M._w_pack:
		m.max_life = 1e6
	var wrong := 0
	for w in LIES:
		for many in [1, 2, 6]:
			_put(0, [], [w])
			_whole({}, 100.0, 100.0)
			for m in M._w_pack:
				m.life = m.max_life
			var at: Vector2 = M._w_home + M._w_face * 2.0
			_hold(at, many)
			h.wakes.list.clear()
			var hit: float = h.avg_hit(0, 1.0)
			Mon.trace = {}
			Mon.tracing = true
			h._wake(0, at, 1.0, 1.0)
			var kinds: Array = []
			for z in h.wakes.list:
				kinds.append(z["kind"])
				kinds.append_array((z.get("with", []) as Array).map(func(q): return q["kind"]))
			kinds.sort()
			var a = M._w_pack[0]
			var most := {"burn": 0.0, "chill": 0.0, "shock": 0.0}
			var hidden := false
			var was: Vector2 = h.world
			var t := 0.0
			while t < 9.0:
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
				_hold(at, many)
				h.life = h.max_life
				most["burn"] = maxf(most["burn"], a.burn_dps * 3.0 / hit if a.burn_t > 0.0 else 0.0)
				most["chill"] = maxf(most["chill"], a.chill if a.chill_t > 0.0 else 0.0)
				most["shock"] = maxf(most["shock"], a.shock_dmg / hit)
				if t > 1.0 and t < 2.0:
					h.world = at
					hidden = hidden or M._monsters.hero_hidden()
					h.world = was
			Mon.tracing = false
			var lost := 0.0
			for k in mini(many, M._w_pack.size()):
				lost += M._w_pack[k].max_life - M._w_pack[k].life
			var ok: bool = kinds == LIES[w] and hidden == (w == "scald")
			wrong += 0 if ok else 1
			print("TWOGROUNDS %s %s, %s, %s: lie %s; Burn %d%%, Chill %.1f%%, Shock %d%% of a hit; hidden %s; lost in 9 s %d%% of a hit (%s)" % ["OK" if ok else "WRONG", cls, w, "%d in it" % many, str(kinds),
				roundi(most["burn"] * 100.0), most["chill"] * 100.0, roundi(most["shock"] * 100.0), str(hidden), roundi(lost / hit * 100.0), str(Mon.trace).left(260)])
	if main._arg("pics") == "1":
		_put(0, [], ["scald"])
		h.wakes.list.clear()
		h.unhurt = true
		h.world = M._w_home
		h._turn(M._w_face)
		if h.kit != null and h.kit.has_method("_use_basic"):
			h.kit._use_basic(M._w_home + M._w_face * 5.0)
		else:
			h._begin_strike()
		for k in 4:
			await _wait(0.6)
			await main._snap("%s/scald_%d.png" % [dir, k])
		print("TWOGROUNDS her own attack leaves: ", h.wakes.list.map(func(z): return [z["kind"], (z.get("with", []) as Array).size()]))
	print("TWOGROUNDS %d wrong" % wrong)
