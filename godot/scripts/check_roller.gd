## THE ROLLER AND HER NEW TURRETS, CHECKED, MEASURED AND FILMED IN THE RUNNING GAME (heroes/tinkerer_roller.gd). Every run: `--tinkereranew=1 --paintedmoves=1 --tinkturrets=1`.
##   --only=roller                      the rules, OK or WRONG a line
##   --only=rollerdmg [--roller=0] [--lv=20] [--gun=1]   THE MEASURE: her Golem alone, no turret, her hold asked once: his damage a second into one, five and ten that cannot die,
##                                      and into a boss that stands; `--roller=0` today's Golem the same way
##   --only=rollerlook                  pictures: him and the turrets from the eight sides in the game
##   --only=rollerfilm --floor=<n> [--laying=..] --placesanew=all --phone=1266x585 --touch=1    the film
extends "res://scripts/check_tinkturrets.gd"

const Roller := preload("res://scripts/heroes/tinkerer_roller.gd")


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var only: String = M._arg("only")
	if only != "rollerfilm":
		await _ready_up(main, hero, d)
	# (the aim is this check's own: the aim help would put each move at the one it has locked onto, the frame after)
	if M._touch != null and only != "rollerfilm":
		M._touch.set_process(false)
	match only:
		"rollerdmg":
			await _measure_him()
		"rollerlook":
			await _look()
		"rollerfilm":
			await _his_film()
		_:
			if M._arg("part") == "talents":
				await _his_talents()
			else:
				await _his_rules()


func _plain_her(lv: int, talents := []) -> void:
	_level(lv)
	h.talents = talents.duplicate()
	h.talents_changed()
	h.loadout.derive() if h.loadout.has_method("derive") else null


func _none() -> void:
	D._clear()
	h.kit.clear()
	h.kit.golems.clear()
	h.kit.contraptions.clear()


func _dummies(spots: Array) -> Array:
	var ms: Array = []
	for p in spots:
		var m = D._one(p)
		m.max_life = 1e9
		m.life = 1e9
		m.seen = true
		m.state = "chase"
		m._t = 0.0
		ms.append(m)
	return ms


## His damage a second into `spots`, held where they are; `boss`: one as wide as a boss, that is never thrown.
func _his_dps(spots: Array, secs := 124.0, boss := false) -> float:
	_none()
	await M._wait(0.6)
	_none()
	await M.get_tree().process_frame
	h.world = D.spot
	h._place()
	h._turn(D.way)
	var ms := _dummies(spots)
	if boss:
		# (as wide as a boss, not named one: a floor's boss is harmed by nothing till his own fight has begun)
		for m in ms:
			m.r = 0.9
	h.auto_attack = false
	var was: Array = ms.map(func(m): return m.life)
	h.touch_aim[1] = spots[1 if spots.size() > 1 else 0]
	var u: int = h.uses[1]
	for k in 60:
		h.auto_whirl = true
		await M.get_tree().process_frame
		h.mana = h.max_mana
		if h.uses[1] > u:
			break
	h.auto_whirl = false
	var t := 0.0
	var from := -1.0
	var last := -1.0
	var by := {}
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if t > 0.4:
			h.touch_aim.erase(1)
		h.life = h.max_life
		h.mana = h.max_mana
		h.auto_attack = false
		h.world = D.spot
		# (`--again=1`: her hold used each time it is ready, and how often)
		if M._arg("again") == "1":
			h.touch_aim[1] = spots[1 if spots.size() > 1 else 0]
			h.auto_whirl = h.kit.charges[1] > 0
		for k in ms.size():
			ms[k].world = spots[k]
			D._hold(ms[k])
			if ms[k].life < was[k] - 1e5:
				ms[k].life = was[k]
				last = -1.0
			was[k] = ms[k].life
		# (which of his blows it comes from)
		var now_left := _left(ms)
		if last >= 0.0 and last - now_left > 0.0 and from >= 0.0 and not h.kit._up().is_empty():
			var g: Dictionary = h.kit._up()[0]
			var what: String = str(g["act"]) + (str(g.get("hit_n", 0)) if g["act"] == "punch" else "")
			by[what] = by.get(what, 0.0) + (last - now_left) / (secs - 4.0)
		last = now_left
		if from < 0.0 and t >= 4.0:
			from = _left(ms)
	var out := (from - _left(ms)) / (t - 4.0)
	h.auto_whirl = false
	print("ROLLERDMG holds used in all: %d; from: %s" % [h.uses[1] - u, by])
	return out


func _measure_him() -> void:
	await _set_out()
	var lv := int(M._arg("lv")) if M._arg("lv") != "" else 20
	_plain_her(lv, ["gunarm"] if M._arg("gun") == "1" else [])
	seed(7)
	var o: Vector2 = D.spot + D.way * 3.5
	var side := Vector2(D.way.y, -D.way.x)
	var five: Array = range(5).map(func(k): return o + D.way * 0.75 * (k / 3) + side * ((k % 3) - 1.0) * 0.95)
	var ten: Array = range(10).map(func(k): return o + D.way * 0.75 * (k / 4) + side * ((k % 4) - 1.5) * 0.95)
	# (`--case=0..3`: one of the four alone, so that they are run side by side)
	var cases := [["ONE", [o], false], ["FIVE", five, false], ["TEN", ten, false], ["BOSS", [o], true]]
	for k in 4:
		if M._arg("case") != "" and int(M._arg("case")) != k:
			continue
		var dps: float = await _his_dps(cases[k][1], 124.0, cases[k][2])
		print("ROLLERDMG %s level %d%s: %s %.1f a second" % ["ROLLER" if Roller.now() else "TODAY ", lv, ", Gun Arm" if h.has("gunarm") else "", cases[k][0], dps])
	if Roller.now():
		print("ROLLERDMG told %s" % h.kit.roller.told)


func _put(at: Vector2) -> void:
	var k: int = h.kit._next_con
	for i in 60:
		h.touch_aim[0] = at
		h.auto_attack = true
		await M.get_tree().process_frame
		if h.kit._next_con > k:
			break
	h.auto_attack = false
	h.touch_aim.erase(0)
	await _wait(0.7)


func _hold(at: Vector2, held: Array = [], seen: Array = []) -> bool:
	var u: int = h.uses[1]
	h.kit.charges[1] = h.kit.max_charges[1]
	h.kit.cd[1] = 0.0
	for k in 60:
		h.touch_aim[1] = at
		h.auto_whirl = true
		await _wait(0.016, held)
		if h.uses[1] > u:
			h.auto_whirl = false
			# (it is let go of where it is aimed as it leaves her)
			for q in 11:
				await _wait(0.03, held)
				for g in h.kit._up():
					if seen.is_empty() or seen.back() != g["act"]:
						seen.append(g["act"])
			h.touch_aim.erase(1)
			return true
	h.auto_whirl = false
	h.touch_aim.erase(1)
	return false


func _his_rules() -> void:
	await _set_out()
	_plain_her(20)
	var K = h.kit
	_line(Roller.now(), "her new look, moves and turrets are on, and the roller with them")
	var side := Vector2(D.way.y, -D.way.x)
	h.world = D.spot
	h._place()
	h._turn(D.way)
	h.auto_attack = false
	# --- turrets behind the foes' near side; he is sent past two on the way to a third
	await _put(D.spot + D.way * 1.6 + side * 0.8)
	await _put(D.spot + D.way * 1.6 - side * 0.8)
	print("ROLLER turrets at %s" % [K.contraptions.map(func(c): return Vector2(c["x"], c["y"]))])
	h.auto_attack = false
	var spots: Array = [D.spot + D.way * 2.9, D.spot + D.way * 3.9 + side * 0.25, D.spot + D.way * 5.4]
	var ms := _dummies(spots)
	var life: Array = ms.map(func(m): return m.life)
	var T: Dictionary = K.roller.told
	var acts: Array = []
	await _hold(spots[2], [], acts)
	h.auto_attack = false
	var fast := 0.0
	var t := 0.0
	var hits_front := 0
	var thrown_to: Array = []
	var from2: Vector2 = spots[2]
	var six := -1.0
	var began := -1.0
	while t < 3.2:
		var g0 = K._up()[0] if not K._up().is_empty() else null
		var p0: Vector2 = Roller.at(g0) if g0 != null else Vector2.ZERO
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		h.life = h.max_life
		if g0 == null:
			continue
		if acts.is_empty() or acts.back() != g0["act"]:
			acts.append(g0["act"])
		if M._arg("trace") != "" and int(t * 30.0) % 3 == 0:
			print("ROLLTRACE %.2f %s at %s; foes %s" % [t, g0["act"], p0, ms.map(func(m): return [m.world, m.state, m.r, m.id])])
		if g0["act"] == "roll":
			fast = maxf(fast, Roller.at(g0).distance_to(p0) / maxf(dt, 0.001))
		if g0["act"] == "punch" and began < 0.0:
			began = t
		if g0["act"] == "punch" and int(g0.get("hit_n", 0)) >= 6 and six < 0.0:
			six = t - began
	_line(acts.slice(0, 4) == ["arrive", "roll", "open", "punch"], "sent, he drops in, rolls, springs open, strikes: %s" % [acts])
	_line(fast > 6.0 and fast < 16.0, "he rolls %.1f tiles a second" % fast)
	_line(int(T["rolled"]) >= 2, "rolled over on the way: %d" % T["rolled"])
	_line(six > 0.0 and six < 1.05, "six blows in %.2f s" % six)
	_line(ms[2].life < life[2] and ms[0].life < life[0], "the one she aimed at is struck, and one on the way")
	_line(int(T["back"]) >= 1, "thrown back toward the turrets: %d" % T["back"])
	_line(ms[2].world.distance_to(D.spot + D.way * 1.6) < from2.distance_to(D.spot + D.way * 1.6) - 0.8, "the one aimed at now lies %.1f tiles nearer the turrets" % (from2.distance_to(D.spot + D.way * 1.6) - ms[2].world.distance_to(D.spot + D.way * 1.6)))
	# --- a new target at once
	_none()
	ms = _dummies([D.spot + D.way * 3.0, D.spot + D.way * 3.0 + side * 5.0 if h._clear((D.spot + D.way * 3.0 + side * 5.0).x, (D.spot + D.way * 3.0 + side * 5.0).y) else D.spot + D.way * 6.0])
	var second: Vector2 = ms[1].world
	var held := [[ms[0], ms[0].world], [ms[1], second]]
	await _hold(ms[0].world, held)
	await _wait(1.0, held)
	var g: Dictionary = K._up()[0]
	var doing: String = g["act"]
	await _hold(second, held)
	await _wait(0.06, held)
	_line(is_same(g.get("foe"), ms[1]) and g["act"] in ["fold", "roll"], "HOLD again while he does \"%s\": off to the new one at once (%s)" % [doing, g["act"]])
	await _wait(1.6, held)
	_line(Roller.at(g).distance_to(second) < 2.0, "and there he is, %.1f tiles from it" % Roller.at(g).distance_to(second))
	# --- nobody near: home, never before her as she walks, never in front of her for more than a blink
	_none_foes()
	await _wait(4.0)
	g = K._up()[0]
	_line(Roller.at(g).distance_to(h.world) < 3.0 and g["act"] in ["stand", "home", "open"], "nobody left: he is %.1f tiles from her and does \"%s\"" % [Roller.at(g).distance_to(h.world), g["act"]])
	var ahead := 0.0
	var worst := 0.0
	var walked := 0.0
	for leg in [D.way, -D.way, side, -side, D.way]:
		_stick(leg)
		var s := 0.0
		while s < 1.1:
			await M.get_tree().process_frame
			var dt: float = M.get_process_delta_time()
			s += dt
			walked += dt
			h.life = h.max_life
			var d: Vector2 = Roller.at(g) - h.world
			if s > 0.3 and d.length() < 1.6 and d.length() > 0.2 and d.normalized().dot(h.face) > 0.7:
				ahead += dt
				worst = maxf(worst, ahead)
			else:
				ahead = 0.0
	_stick(Vector2.ZERO)
	_line(worst < 0.35, "five turns walked, %.1f s: close before her for %.2f s at the longest" % [walked, worst])
	# --- he falls in with a scene, folds with her death, two with Mark II
	_plain_her(20, ["markii"])
	_none()
	ms = _dummies([D.spot + D.way * 3.0, D.spot + D.way * 4.5])
	held = [[ms[0], ms[0].world], [ms[1], ms[1].world]]
	h.world = D.spot
	h._place()
	await _hold(ms[0].world, held)
	await _wait(0.4, held)
	await _hold(ms[1].world, held)
	await _wait(1.2, held)
	_line(K._up().size() == 2, "Mark II: %d out" % K._up().size())
	print("ROLLER told %s" % K.roller.told)
	print("ROLLER DONE: %d lines, wrong: %s" % [n, bad])


## (`--only=roller --part=talents`) Each of her talents that touches her Golem, with the roller: OK or WRONG a line.
func _his_talents() -> void:
	await _set_out()
	var K = h.kit
	var side := Vector2(D.way.y, -D.way.x)
	var spots: Array = [D.spot + D.way * 3.0, D.spot + D.way * 3.2 + side * 1.0, D.spot + D.way * 3.2 - side * 1.0]
	# (his six blows into three held foes: his damage in 2.4 s, and what stood out meanwhile)
	var go := func(talents: Array, each := Callable(), secs := 2.4) -> float:
		_plain_her(20, talents)
		_none()
		await M._wait(0.3)
		h.world = D.spot
		h._place()
		h._turn(D.way)
		h.monsters.decoys.clear()
		var ms := _dummies(spots)
		var held: Array = range(3).map(func(k): return [ms[k], spots[k]])
		await _hold(spots[0], held)
		var t := 0.0
		while t < secs:
			await _wait(0.016, held)
			t += M.get_process_delta_time()
			if each.is_valid():
				each.call()
		return ms.reduce(func(a, m): return a + 1e9 - m.life, 0.0)
	seed(7)
	var T: Dictionary = K.roller.told
	var c0: int = T["combo"]
	var plain: float = await go.call([])
	print("ROLLERTALENTS none: %.0f into three, %d rounds of six" % [plain, T["combo"] - c0])
	var decoy := [0.0]
	await go.call(["lightningrod"], func() -> void: decoy[0] = maxf(decoy[0], h.monsters.decoys.reduce(func(a, q): return maxf(a, float(q["t"])), 0.0)))
	_line(decoy[0] > 2.5, "Lightning Rod: after the sixth he draws them for %.1f s" % decoy[0])
	var sh: float = await go.call(["shrapnel"])
	_line(sh > plain * 1.05, "Shrapnel: %.0f into the same three" % sh)
	var zap := [0]
	var arm := [""]
	await go.call(["gunarm"], func() -> void:
		arm[0] = K.arm_of()
		zap[0] = maxi(zap[0], int(K._up()[0].get("hit_n", 0)) if not K._up().is_empty() else 0))
	_line(arm[0] == "tesla" and zap[0] == 6, "Gun Arm: his arm is \"%s\", and he got to his sixth" % arm[0])
	c0 = T["combo"]
	await go.call(["overdrive"], Callable(), 4.6)
	var fast: int = T["combo"] - c0
	c0 = T["combo"]
	await go.call([], Callable(), 4.6)
	var slow: int = T["combo"] - c0
	_line(fast > slow, "Overdrive: %d rounds of six in 4.6 s, %d without" % [fast, slow])
	# (Growth Serum: a turret blown up beside him)
	var most := [0.0]
	await go.call(["growthserum"])
	if not K._up().is_empty():
		var g: Dictionary = K._up()[0]
		await _put(Roller.at(g))
		if not K.contraptions.is_empty():
			K._blow_turret(K.contraptions.back())
		for k in 12:
			await _wait(0.03)
			most[0] = maxf(most[0], K.golem_grow(g))
		_line(most[0] > 1.9 and K.golem_might(g) > 1.9, "Growth Serum: a turret blown up beside him: %.1f times as big, %.1f times as strong" % [most[0], K.golem_might(g)])
	# (Saddle Guns: one thrown onto him, and it goes where he goes)
	_plain_her(20, ["saddleguns"])
	_none()
	h.world = D.spot
	await _hold(D.spot + D.way * 2.0)
	_none_foes()
	await _wait(2.6)
	if not K._up().is_empty():
		var g: Dictionary = K._up()[0]
		await _put(Roller.at(g))
		var rides: Array = K.contraptions.filter(func(q): return q.has("ride"))
		_stick(D.way)
		await _wait(1.2)
		_stick(Vector2.ZERO)
		_line(rides.size() == 1 and Vector2(rides[0]["x"], rides[0]["y"]).distance_to(Roller.at(g)) < 0.6, "Saddle Guns: %d on him, and with him as he rolls" % rides.size())
	# (Bodyguard: within three tiles of her)
	_plain_her(20, ["bodyguard"])
	await _wait(2.0)
	var left: float = K.bodyguard(100.0)
	_line(left < 100.0, "Bodyguard: of a blow of 100, %.0f is left for her as he stands by her" % left)
	print("ROLLERTALENTS DONE: %d lines, wrong: %s" % [n, bad])


func _none_foes() -> void:
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead:
			m.world = Vector2(-50, -50)
	D._clear()


func _look() -> void:
	await _set_out()
	_plain_her(20)
	h.world = D.spot
	h._place()
	var K = h.kit
	await _hold(D.spot + D.way * 3.0)
	await _wait(0.5)
	for a in 8:
		var way := Vector2.from_angle(a * PI / 4.0)
		var g: Dictionary = K._up()[0]
		g["fx"] = way.x
		g["fy"] = way.y
		g["show_a"] = rad_to_deg(way.angle())
		g["act"] = "punch"
		g["act_t"] = 7.5 / 30.0
		g["hit_n"] = 6
		await M.get_tree().process_frame
		await M._snap("%s/roller_side_%d" % [dir, a]) if M.has_method("_snap") else null


# ----------------------------------------------------------------------------------------------------------------------------- the film

var _spot0 := Vector2.ZERO


## Real foes of the floor's own kinds, coming from one side, and one big one: she sets her turrets down, sends him, sends him again.
func _his_film() -> void:
	var NewFloor := preload("res://scripts/new_floor.gd") if ResourceLoader.exists("res://scripts/new_floor.gd") else null
	h.first_levels = false
	M.set_class("tinkerer", true)
	var fl := int(M._arg("floor"))
	M.visit_keep = {"place": "floor%d" % fl, "seed": 4242, "layout": M._arg("laying") if M._arg("laying") != "" else "floor%d" % fl}
	M.loot.taught = true
	await M.go_to("floor%d" % fl, "down")
	await M._wait(1.4)
	_level(int(M._arg("lv")) if M._arg("lv") != "" else 12)
	h.talents = (M._arg("talents").split(",") as Array) if M._arg("talents") != "" else []
	# (`--pick=flames` or `energy`: what her turrets shoot, with --talents=contraptions)
	if M._arg("pick") != "":
		h.picks["contraptions"] = M._arg("pick")
	h.talents_changed()
	h.walked = 100000.0
	for f in ["met", "quick", "slow", "evade", "flask"]:
		M.guide.set(f, true)
	D = Dmg.new()
	D.M = M
	D.h = h
	if M.sight != null:
		M.sight.see_all()
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			m.queue_free()
	M._monsters.list.clear()
	var at := Vector2(float(M._arg("at").get_slice(",", 0)), float(M._arg("at").get_slice(",", 1)))
	# (to the right of the picture: a step of the floor's x with one back of its y)
	var W := Vector2(1, -1).normalized()
	var Dn := Vector2(1, 1).normalized()
	D.spot = at
	D.way = W
	h.world = at - W * 3.0
	h._place()
	h._turn(W)
	M._touch.on = true
	M._touch.mode = "tap"
	await M._wait(1.0)
	_mark("START")
	_film_t = 0.0
	var kinds: Array = (M._arg("kinds").split(",") as Array) if M._arg("kinds") != "" else ["skeleton"]
	var big: String = M._arg("big") if M._arg("big") != "" else "brute"
	var foes: Array = []
	print("ROLLERFILM the floor's own kinds: %s" % [M._monsters._defs.keys()])
	var call := func(kind: String, p: Vector2) -> void:
		var q := p
		for k in 12:
			if h._clear(q.x, q.y):
				break
			q -= W * 0.4
		if not M._monsters._plain.has(kind):
			M._monsters._plain[kind] = M._monsters.fresh_plain(kind)
		var m = M._monsters.call_up(kind, q, 900, -W)
		if m == null:
			print("ROLLERFILM no %s on this floor" % kind)
			return
		m.seen = true
		m.wake_up()
		if kind == big:
			# (the big one lasts: as an elite of his kind does)
			m.max_life *= 4.0
			m.life = m.max_life
		foes.append(m)
	# (three set down as she comes in)
	await _press(0, h.world + W * 1.6 - Dn * 1.5, W)
	await _press(0, h.world + W * 1.4 + Dn * 1.5, W)
	await _press(0, h.world + W * 1.2, Vector2.ZERO)
	_mark("three turrets")
	for k in 7:
		call.call(kinds[k % kinds.size()], at + W * (6.3 + 0.9 * (k % 3)) + Dn * (float(k) - 3.0) * 0.85)
	var step := 0
	var home: Vector2 = h.world
	while _film_t < 23.0:
		var alive: Array = foes.filter(func(m): return is_instance_valid(m) and not m.dead)
		var way := Vector2.ZERO
		var near = M._monsters.nearest(h.world, 2.0)
		if near != null:
			way = (h.world - near.world).normalized()
		# (she keeps to the open: gone three tiles from where she stood, round and back rather than on to the wall)
		var gone: Vector2 = h.world - home
		if way != Vector2.ZERO and gone.length() > 2.2 and way.dot(gone) > 0.0:
			way = (Vector2(-gone.y, gone.x).normalized() * (1.0 if way.dot(Vector2(-gone.y, gone.x)) >= 0.0 else -1.0) - gone.normalized() * 0.5).normalized()
		if step == 0 and _film_t > 2.3:
			# (HOLD: the farthest of them)
			alive.sort_custom(func(a, b): return a.world.distance_to(h.world) > b.world.distance_to(h.world))
			if not alive.is_empty():
				await _press(1, alive[0].world, way)
				_mark("hold 1")
			step = 1
		elif step == 1 and _film_t > 6.4:
			for k in 8:
				call.call(kinds[k % kinds.size()], at + W * (6.6 + 0.9 * (k % 3)) + Dn * (float(k) - 3.5) * 0.85)
			step = 2
		elif step == 2 and _film_t > 8.6:
			var m = alive.filter(func(q): return q.world.distance_to(h.world) > 3.0)
			if not m.is_empty():
				m.sort_custom(func(a, b): return a.world.distance_to(h.world) > b.world.distance_to(h.world))
				h.kit.charges[1] = h.kit.max_charges[1]
				h.kit.cd[1] = 0.0
				await _press(1, m[0].world, way)
				_mark("hold 2")
			step = 3
		elif step == 3 and _film_t > 13.0:
			call.call(big, at + W * 6.5)
			for k in 4:
				call.call(kinds[k % kinds.size()], at + W * 7.4 + Dn * (float(k) - 1.5) * 1.3)
			step = 4
		elif step == 4 and _film_t > 14.6:
			if not foes.is_empty() and foes.any(func(q): return is_instance_valid(q) and not q.dead and q.kind == big):
				var b = foes.filter(func(q): return is_instance_valid(q) and not q.dead and q.kind == big)[0]
				h.kit.charges[1] = h.kit.max_charges[1]
				h.kit.cd[1] = 0.0
				await _press(1, b.world, way)
				_mark("hold 3, the big one")
			step = 5
		elif step >= 1 and h.kit.contraptions.filter(func(q): return float(q["broke"]) < 0.0 and float(q["t"]) < 9.0).size() < 3 and int(_film_t * 2.0) % 5 == 0:
			await _press(0, h.world + W * 1.7 + Dn * (randf() * 3.0 - 1.5), way)
			_mark("turret")
		_stick(way)
		await _frame()
		h.life = maxf(h.life, h.max_life * 0.5)
		h.mana = h.max_mana
	_stick(Vector2.ZERO)
	_mark("END")
	print("ROLLERFILM told %s" % h.kit.roller.told)
