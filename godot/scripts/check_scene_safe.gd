## NOBODY TOUCHES HIM WHILE A BOSS'S ENTRANCE HOLDS HIM (scene_safe.gd). `--only=scenesafe [--bosskind=headsman|chained|unfinished]
## [--cls=tinkerer|warlock ...] --shots=<ABS dir> --phone=1266x585 --touch=1`, WS_LAYING for another laying of the floor.
## Five monsters, an archer one of them, walk in with the hero (check_boss_intro.gd walks him, the game's own way in). As the fight
## begins he burns and is poisoned, a mark is going off under him, a fire burns on the floor where he stands, a shot is in the air.
##   ON: from the first frame he is held to 0.6 s after he is let go, his life is what it was, to the point, what is on him has not
##     run down; no monster strikes or speaks, none is moved by a jump, none runs; all five live; within 2 s of the end all five
##     are at him again; the boss's first blow lands.
##   CUT: the same, the boss put down 2 s into it.
##   OFF (`BOSS_INTROS` false): today's game: nobody is held or set aside, and he is hurt through the opening. (Not the Unfinished.)
## WS_SCENESAFE_FILM=1: the ON pass alone, for `--write-movie`; line SCENESAFE FRAMES gives the frames held and let go.
## A line a thing; the last, "SCENESAFE: N checks, M wrong".
extends "res://scripts/check_boss_intro.gd"

const Safe := preload("res://scripts/scene_safe.gd")
const KINDS := ["skeleton", "archer", "brute", "skeleton", "cultist"]

var Safe_was := {}


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("SCENESAFE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	film = OS.get_environment("WS_SCENESAFE_FILM") == "1"
	var kind: String = M._arg("bosskind") if M._arg("bosskind") != "" else "headsman"
	var was: bool = Cine.BOSS_INTROS
	Cine.BOSS_INTROS = true
	await _safe_pass(kind, "ON")
	if not film:
		await _safe_pass(kind, "CUT")
		if kind != "unfinished":
			Cine.BOSS_INTROS = false
			await _safe_pass(kind, "OFF")
	_rolling = false
	Cine.BOSS_INTROS = was
	print("SCENESAFE: %d checks, %d wrong" % [n, bad])


## (--cls=ranger, mage) Traps laid before the gate, and one just armed under the five; her orb set down among them, her aura on. The
## last two laid by the kits' own ways; `last`: once more as the scene is about to begin.
func _own_things(ahead: Vector2, last: bool) -> void:
	var K = h.kit
	if h.cls == "ranger":
		if not last:
			K._lay_trap(1, h.world - ahead * 0.8, 1.0)
		else:
			K._lay_trap(1, h.world + ahead * 0.5, 1.0)
			K.traps.back()["arm"] = 0.1
	elif h.cls == "mage":
		if not last:
			if not h.talents.has("aura"):
				h.talents.append("aura")
			h.picks["aura"] = "fire"
		else:
			K.orbs.clear()
			K._deliver(1, h.world, h.world + ahead * 1.5, 1.0, true)
			K.aura["on"] = 4.0
			K.aura["tick"] = 0.1


## What they are now: traps [how many, the time left them], orbs [how many, their time out, waves sent], the aura's time.
func _own_now() -> Dictionary:
	var K = h.kit
	if h.cls == "ranger":
		return {"traps": K.traps.size(), "life": K.traps.map(func(t): return snappedf(float(t["life"]), 0.01))}
	if h.cls == "mage":
		return {"orbs": K.orbs.size(), "out": K.orbs.map(func(o): return snappedf(float(o["t"]), 0.01)), "waves": K.orbs.map(func(o): return int(o["waves"])), "aura": snappedf(float(K.aura["on"]), 0.01)}
	return {}


## The five, set down round the hero, awake.
func _five(at: Vector2, ahead: Vector2) -> Array:
	var out: Array = []
	for i in KINDS.size():
		var p := at
		for k in 80:
			var q: Vector2 = at + ahead * (0.4 if KINDS[i] == "archer" else 0.0) + Vector2.from_angle(TAU * (i / 5.0 + 0.13 * k)) * (1.0 + 0.04 * k)
			if M._monsters.clear(q.x, q.y, 0.42) and out.all(func(m): return m.world.distance_to(q) > 0.8):
				p = q
				break
		# (a kind this laying cannot call up: a skeleton in its place)
		var m = null
		# (WS_SCENESAFE_KIND=vulture: that kind for all five but the archer, where the floor has it)
		var asked: String = OS.get_environment("WS_SCENESAFE_KIND")
		for kd in ([asked] if asked != "" and KINDS[i] != "archer" else []) + [KINDS[i], "skeleton", "archer"] + M._monsters._any.keys().filter(func(q): return not Door.entry(str(q)).size() > 0):
			if m == null:
				m = M._monsters.call_up(kd, p, 900, -ahead)
		if m != null:
			out.append(m)
	return out


func _safe_pass(kind: String, tag: String) -> void:
	await _onto(int(Door.entry(kind)[1]))
	var boss = _boss(kind)
	var mgr = M._monsters
	var w := {}
	if kind == "unfinished":
		w = {"from": M._free_near(boss.world + boss.face * 19.0), "to": boss.world}
	else:
		w = _ways_in(boss)[0]
	h.world = w["from"]
	h.unhurt = true
	h.blow_log = []
	h.stats["block_chance"] = 0.0
	h.stats["life_regen"] = 0.0
	var ahead: Vector2 = (Vector2(w["to"]) - Vector2(w["from"])).normalized()
	await _secs(0.4)
	if h.cls == "tinkerer":
		h.kit._whistle(1, h.world, 0.01, 1)
	if h.kit != null and h.kit.get("bound") != null:
		h.kit.bound = {"x": h.world.x + 1.0, "y": h.world.y, "fx": 1.0, "fy": 0.0, "act": "arrive", "t": 0.0, "walked": 0.0, "rake_cd": 0.0, "did": false, "target": null}
		h.kit.pact = 60.0
	if h.cls in ["ranger", "mage"]:
		_own_things(ahead, false)
	# (to the gateway, not yet so far in that it falls; the five set down about him there, awake and at him; then on, together)
	if w.has("gate"):
		var mid := Vector2(w["gate"]["middle"]["x"], w["gate"]["middle"]["y"])
		await _walk(mid + ahead * 1.6, 6.0, func() -> bool: return _begun(w))
	# (WS_SCENESAFE_OUT=1: left outside the gate, to see that they too give way)
	if OS.get_environment("WS_SCENESAFE_OUT") == "1":
		_five(w["from"], ahead)
	if film:
		_roll()
	var five := _five(h.world + ahead * (1.0 if w.has("gate") else 0.0), ahead)
	# (hardy enough to be there as the scene begins, her orb and her aura at them)
	if h.cls == "mage":
		for m in five:
			m.max_life *= 40.0
			m.life = m.max_life
	await _secs(0.6)
	# (a shot in the air and what is on him, before the scene begins: laid afresh each frame till it does)
	var archer = five[1]
	var own := {"laid": false}
	var burn := func() -> void:
		h.burn_dps = 12.0
		h.burn_t = 3.0
		h.poison_dps = 12.0
		h.poison_t = 4.0
	var spy := {"shot": 0.0}
	var until := func() -> bool:
		burn.call()
		spy["shot"] = float(spy["shot"]) - M.get_process_delta_time()
		if float(spy["shot"]) <= 0.0:
			spy["shot"] = 0.1
			var a: Vector2 = Vector2.from_angle(randf() * TAU)
			mgr.shoot(archer, a, 9.0, 12.0, 25.0)
			mgr._arrows.back()["pos"] = h.world + a * -2.2
		# (his own things laid afresh till the scene begins, so that they are new as it does)
		if h.cls in ["ranger", "mage"] and not Safe.on() and not _begun(w):
			if h.cls == "ranger" and own["laid"]:
				h.kit.traps.pop_back()
			# (her orb once: each one set down sends a wave at once)
			if h.cls == "ranger" or not own["laid"]:
				_own_things(ahead, true)
			own["laid"] = true
		if not Safe.on():
			spy["air"] = mgr._arrows.size()
		return Safe.on() or (kind != "unfinished" and _begun(w))
	var began := await _walk(w["to"], 14.0, until)
	h.unhurt = false
	var life: float = h.life
	var barrier: float = h.barrier
	var t0: Array = [h.burn_t, h.poison_t]
	mgr.perils.warn(h.world.x, h.world.y, 1.6, 0.5, 40.0, null)
	mgr.perils.warn(h.world.x, h.world.y, 1.6, 2.5, 40.0, null)
	var air: int = int(spy.get("air", 0))
	var on := tag != "OFF"
	var inside := 0
	for m in five:
		inside += 1 if not w.has("gate") or M._doors.FloorMap.in_room(M._doors.map.room(int(w["gate"]["room"])), m.world) else 0
	_line(began and five.size() == 5 and inside == 5 and air > 0, "%s: he and his five came in together (%d of 5 inside), %d shots in the air, %.0f life, burning and poisoned" % [tag, inside, air, life])
	if not on:
		var held := false
		await _walk_none(3.0, func() -> void: held = held or h.scene_on or Safe.scene != null)
		_line(not held and h.life < life, "OFF: as today: no scene holds him (%s), and he was hurt through the opening: %.0f life to %.0f" % [not held, life, h.life])
		return
	# (the Unfinished's scene begins with his act, a frame or two on)
	var k := 0
	while not h.scene_on and k < 30:
		k += 1
		life = h.life
		await _frames(1)
	print("SCENESAFE FRAMES %s held %d" % [tag, Engine.get_frames_drawn()])
	var S := {"low": life, "bar": barrier, "strikes": 0, "said": 0, "jump": 0.0, "arrows": 0, "asleep": 0, "still": true}
	var off0: Array = five.map(func(m): return Safe._off(m.world))
	var at: Array = five.map(func(m): return m.world)
	var off1: Array = off0.duplicate()
	var own0 := _own_now()
	var lives := func() -> float: return five.reduce(func(a, m): return a + (float(m.life) if is_instance_valid(m) and not m.dead else 0.0), 0.0)
	var lives0: float = lives.call()
	var alive0 := five.filter(func(m): return not m.dead).size()
	var t := 0.0
	var shot := 0
	var golem := {"fired": 0, "seen": false}
	while h.scene_on and t < 30.0:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		if not h.scene_on:
			break
		Safe_was = Safe._ways
		S["low"] = minf(float(S["low"]), h.life)
		S["bar"] = minf(float(S["bar"]), h.barrier)
		if t > 0.1:
			S["arrows"] = maxi(int(S["arrows"]), mgr._arrows.size())
		for i in five.size():
			var m = five[i]
			if not is_instance_valid(m) or m.dead:
				if not S.has("dead%d" % i):
					S["dead%d" % i] = true
					print("SCENESAFE %s a %s dead at %.2f s: burn %s hell %s poison %s curse %s" % ([tag, KINDS[i], t] + ([m.burn_dps, m.hell_dps, m.poison_dps, m.curse_dps] if is_instance_valid(m) else [0, 0, 0, 0])))
				continue
			# (one caught in the air in the middle of its dive comes down first and harms nobody, scene_safe.gd stand_by: counted apart)
			# (and the one frame it lands in)
			var diving: bool = m.Act1.away(m) and m.h2 != null and m.h2.get("act") != null
			var landing: bool = not diving and bool(S.get("diving%d" % i, false))
			S["diving%d" % i] = diving
			if diving or landing:
				S["down"] = int(S.get("down", 0)) + 1
				at[i] = m.world
				continue
			if t > 0.1:
				S["strikes"] = int(S["strikes"]) + (1 if m.state in ["windup", "charge", "act", "recover"] else 0)
				S["said"] = int(S["said"]) + (1 if m._said_t > 0.0 else 0)
				S["jump"] = maxf(float(S["jump"]), m.world.distance_to(at[i]))
			S["asleep"] = int(S["asleep"]) + (1 if m.state == "sleep" else 0)
			at[i] = m.world
			off1[i] = Safe._off(m.world)
		if h.kit != null and h.kit.get("golems") != null:
			for g in h.kit.golems:
				golem["seen"] = true
				golem["fired"] = int(golem["fired"]) + (1 if t > 0.1 and g["act"] in ["cannon", "charge"] else 0)
		if h.kit != null and h.kit.get("bound") != null and not h.kit.bound.is_empty():
			golem["seen"] = true
			golem["fired"] = int(golem["fired"]) + (1 if t > 0.1 and h.kit.bound["act"] == "rake" else 0)
			golem["pact"] = h.kit.pact
		if not film and t >= 0.8 * (shot + 1) and shot < 10:
			shot += 1
			await M._snap(dir.path_join("scenesafe_%s_%s_%02d.png" % [kind, tag, shot]))
		# (WS_SCENESAFE_BAR=<seconds>: the thumb down all through it; and at that moment, the game stood still, a still with the bar
		# and the thumb's mark put away and one without: boss_cine.gd HERO_BAR_OFF, `--herobaroff=1`)
		var bar_at := OS.get_environment("WS_SCENESAFE_BAR")
		if bar_at != "":
			_stick(Vector2(0.0, 1.0))
			if t >= float(bar_at) and not S.has("bar_still"):
				S["bar_still"] = true
				var put: bool = h.bar_off
				Engine.time_scale = 0.0
				for off in [true, false]:
					Cine.HERO_BAR_OFF = off
					h.bar_off = off
					await _frames(3)
					await M._snap(dir.path_join("herobar_%s_%s.png" % [kind, "off" if off else "on"]))
				Cine.HERO_BAR_OFF = true
				h.bar_off = true
				Engine.time_scale = 1.0
				_line(put, "%s: his bar put away while the black bars are on" % tag)
		if tag == "CUT" and t >= 2.0:
			boss.waits = false
			boss.hurt(1e9)
			# (one nothing reaches yet, the Unfinished in his wall: put down by hand)
			if not boss.dead:
				boss.life = 0.0
				boss._die()
	print("SCENESAFE %s let go: the boss dead %s, his framing %s" % [tag, boss.dead, [UCine._on.t, UCine._on.long] if UCine._on != null else "gone or the stage's"])
	print("SCENESAFE FRAMES %s let go %d (%.2f s)" % [tag, Engine.get_frames_drawn(), t])
	print("SCENESAFE %s the five: %s" % [tag, five.map(func(m): return m.kind)])
	var fmt := func(a: Array) -> String: return ", ".join(a.map(func(v): return "%.1f" % v))
	_line(is_equal_approx(h.life, life) and is_equal_approx(float(S["low"]), life) and is_equal_approx(float(S["bar"]), barrier), "%s: held %.2f s: his life %.1f as it began, %.1f at its lowest, %.1f at the end; barrier %.1f, %.1f" % [tag, t, life, S["low"], h.life, barrier, S["bar"]])
	_line(is_equal_approx(h.burn_t, t0[0]) and is_equal_approx(h.poison_t, t0[1]), "%s: what is on him stood still: burning %.2f s left then, %.2f now; poison %.2f, %.2f" % [tag, t0[0], h.burn_t, t0[1], h.poison_t])
	if int(S.get("down", 0)) > 0:
		print("SCENESAFE %s: %d frames of one caught in its dive coming down first" % [tag, int(S["down"])])
	_line(int(S["strikes"]) == 0 and int(S["said"]) == 0 and int(S["arrows"]) == 0, "%s: frames in which one of them struck %d, spoke %d; the most shots in the air %d" % [tag, S["strikes"], S["said"], S["arrows"]])
	_line(float(S["jump"]) < 0.25 and int(S["asleep"]) == 0, "%s: the furthest one was moved in a frame %.3f tiles; frames asleep %d" % [tag, S["jump"], S["asleep"]])
	for m in Safe_was:
		if not is_instance_valid(m):
			continue
		print("SCENESAFE %s %s at %s, way %s" % [tag, m.kind, m.world, Safe_was.get(m)])
	print("SCENESAFE %s how far from him, the boss and the line between: %s at first; %s at the end" % [tag, fmt.call(off0), fmt.call(off1)])
	if golem["seen"]:
		_line(int(golem["fired"]) == 0, "%s: his friend held its fire (%d frames of it)%s" % [tag, golem["fired"], ", the pact %.1f of 60" % golem["pact"] if golem.has("pact") else ""])
	if not own0.is_empty():
		var own1 := _own_now()
		_line(own0 == own1 and is_equal_approx(lives0, lives.call()), "%s: his own things as they were: %s as it began, %s as he is let go; the five's life together %.0f, %.0f" % [tag, own0, own1, lives0, lives.call()])
	var live := five.filter(func(m): return is_instance_valid(m) and not m.dead).size()
	var stood: Vector2 = h.world
	# LET GO: 0.6 s more of it, and they come on
	var from: Array = five.map(func(m): return m.world)
	var back: Array = [false, false, false, false, false]
	var grace := life
	var first := -1.0
	var ta := 0.0
	var boss_hit := -1.0
	h.blow_log = []
	while ta < (2.0 if tag == "CUT" else 25.0):
		await M.get_tree().process_frame
		ta += M.get_process_delta_time()
		if ta >= 1.8 and not S.has("own2") and not own0.is_empty():
			S["own2"] = _own_now()
			_line(S["own2"] != own0 and (h.cls != "mage" or lives.call() < lives0), "%s: and going on again 1.8 s after: %s; the five's life %.0f of %.0f" % [tag, S["own2"], lives.call(), lives0])
		if ta > 1.0 and OS.get_environment("WS_SCENESAFE_BAR") != "":
			_stick(Vector2.ZERO)
		if ta <= 1.0:
			S["walked"] = maxf(float(S.get("walked", 0.0)), h.world.distance_to(stood))
		if ta < 0.55:
			grace = minf(grace, h.life)
		for i in five.size():
			var m = five[i]
			# (one his friend has put down since, fighting again, had come back to be put down)
			if ta <= 2.0 and (not is_instance_valid(m) or m.dead):
				back[i] = true
			elif ta <= 2.0:
				var nearer: float = Vector2(from[i]).distance_to(h.world) - m.world.distance_to(h.world)
				if nearer > 0.3 or m.state in ["windup", "charge", "act", "recover"]:
					back[i] = true
		if h.life < life and first < 0.0:
			first = ta
		for b in h.blow_log:
			if boss_hit < 0.0 and is_instance_valid(boss) and is_same(b.get("by"), boss) and float(b.get("dmg", 0.0)) > 0.0:
				boss_hit = ta
		if ta > 0.7:
			h.life = h.max_life
		if ta > 2.0 and (boss_hit >= 0.0 or film):
			break
	if OS.get_environment("WS_SCENESAFE_BAR") != "":
		_line(float(S.get("walked", 0.0)) > 0.8 and not h.bar_off, "%s: the thumb never lifted: he walked %.2f tiles in the first second after; his bar back: %s" % [tag, float(S.get("walked", 0.0)), not h.bar_off])
		_stick(Vector2.ZERO)
	_line(is_equal_approx(grace, life), "%s: let go, untouched 0.6 s more: %.1f life of %.1f; first hurt %.2f s after" % [tag, grace, life, first])
	_line(live == alive0 and (alive0 == 5 or h.cls == "warlock") and not back.has(false), "%s: %d live as the scene begins, %d as he is let go, and at him again within 2 s: %s" % [tag, alive0, live, back])
	if tag == "ON" and not film:
		_line(boss_hit >= 0.0, "ON: the boss's first blow after it lands, %.2f s after" % boss_hit)
	h.unhurt = true


func _walk_none(s: float, each: Callable) -> void:
	await _secs(s, func(_t: float) -> void: each.call())
