## THE TINKERER A TURRET HERO, CHECKED, MEASURED AND FILMED (heroes/tinkerer_turrets.gd TINK_TURRETS).
##   --only=tinkturrets --tinkturrets=1   the rules: from level 1 with no talent her tap is a turret; three stand; a fourth ends the
##     oldest in a blast that strikes, and lands; mashed as fast as she can throw, every tap is taken; the Golem planted, never
##     walking, his slam, his small shots, his big shot; planted again, he goes there. OK or WRONG a line.
##   --only=tinkdmg --tinkturrets=0|1     THE MEASURE, the same both ways (one run each): at levels 1, 3, 20 and 50, no words, no
##     talents, her starting gear: ONE, her tap held down and her hold as often as it is ready, 24 s into one that cannot die, damage
##     a second after the first 4; PACK, into six held in a knot, all their damage; LIVE, eight of the floor's own, awake and coming
##     from 8 tiles off, till all are dead: seconds, and the life she lost.
##   --only=tinkfilm --tinkturrets=1 --phone=1266x585 --touch=1   the film: level 3, floor 2.
extends RefCounted

const TK := preload("res://scripts/heroes/tinkerer_turrets.gd")
const Dmg := preload("res://scripts/check_dmg.gd")
const Iso := preload("res://scripts/iso.gd")

const LIVES := 16.0

var M
var h
var dir := ""
var D
var n := 0
var bad: Array = []
var shot := 0


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("TINKTURRETS %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.first_levels = true
	M.set_class("tinkerer", true)
	M.loot.level = 3
	M.go_to("floor2", "down")
	await M._wait(1.4)
	_level(3)
	h.walked = 100000.0
	for f in ["met", "quick", "slow", "evade", "flask"]:
		M.guide.set(f, true)
	D = Dmg.new()
	D.M = M
	D.h = h
	match M._arg("only"):
		"tinkdmg":
			await _measure()
		"tinkfilm":
			await _film()
		_:
			await _rules()


func _level(lv: int) -> void:
	M.loot.level = lv
	M.loot.derive()
	h.arm()
	h.life = h.max_life
	h.mana = h.max_mana


func _set_out() -> void:
	if M.sight != null:
		M.sight.see_all()
	D._arena()
	await D._set_out()
	# (always the same kind, whatever the floor laid most of this time)
	D.kind = "skeleton"
	D.way = _open_way(D.spot)


func _open_way(at: Vector2) -> Vector2:
	var best := Vector2.RIGHT
	var far := 0
	for a in 16:
		var w := Vector2(cos(a * PI / 8.0), sin(a * PI / 8.0))
		var st := 1
		while st < 14 and h._clear((at + w * st).x, (at + w * st).y):
			st += 1
		if st > far:
			far = st
			best = w
	return best


func _knot(at: Vector2, k: int, of: int) -> Vector2:
	var a := TAU * k / of
	return at + Vector2(cos(a), sin(a)) * (0.55 if of > 1 else 0.0)


## `count` held at `reach`, her tap held and her hold as often as it is ready: their damage a second, all together.
func _dps(count: int, reach: float) -> float:
	D._clear()
	h.kit.clear()
	h.kit.golems.clear()
	await M._wait(0.8)
	D._clear()
	await M.get_tree().process_frame
	var at: Vector2 = D.spot + D.way * reach
	var ms: Array = []
	for k in count:
		var m = D._one(_knot(at, k, count))
		m.max_life = 1e9
		m.life = 1e9
		m.seen = true
		ms.append(m)
	var was: Array = ms.map(func(m): return m.life)
	h.world = D.spot
	h._place()
	h._turn(D.way)
	var t := 0.0
	var from := -1.0
	while t < 24.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
		h.mana = h.max_mana
		h.auto_attack = true
		_hold_as_played()
		h.world = D.spot
		for k in count:
			ms[k].world = _knot(at, k, count)
			D._hold(ms[k])
			if ms[k].life < was[k] - 1e5:
				# (the hall's own trap, a share of the life of what stands on it: not hers, given back)
				ms[k].life = was[k]
			was[k] = ms[k].life
		if from < 0.0 and t >= 4.0:
			from = _left(ms)
	return (from - _left(ms)) / 20.0


func _left(ms: Array) -> float:
	var s := 0.0
	for m in ms:
		if is_instance_valid(m) and not m.dead:
			s += m.life
	return s


## Eight of the floor's own, awake, coming for her from 8 tiles off: [seconds till all are dead, the life she lost, as a share].
func _live(count: int) -> Array:
	D._clear()
	h.kit.clear()
	h.kit.golems.clear()
	await M._wait(0.8)
	D._clear()
	await M.get_tree().process_frame
	var ms: Array = []
	var side := Vector2(D.way.y, -D.way.x)
	for k in count:
		var m = M._monsters.call_up(D.kind, D.spot + D.way * (7.0 + 0.8 * (k / 4)) + side * ((k % 4) - 1.5) * 0.8, 900, -D.way)
		m.xp = 0
		m.seen = true
		m.wake_up()
		ms.append(m)
	h.world = D.spot
	h._place()
	h._turn(D.way)
	h.mana = h.max_mana
	h.life = h.max_life
	var lost := 0.0
	var near := 99.0
	h.blow_log = []
	var t := 0.0
	while t < 20.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
		if not h.alive:
			print("TINKDMG she fell at %.1f" % t)
			break
		h.auto_attack = true
		_hold_as_played()
		near = minf(near, M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead).reduce(func(b, m): return minf(b, m.world.distance_to(h.world)), 99.0))
		if M._arg("trace") != "" and int(t * 30.0) % 15 == 0:
			print("TINKTRACE %.1f kind %s hero life %d/%d: %s; turrets %d vials %d" % [t, D.kind, h.life, h.max_life, " ".join(ms.map(func(m): return "-" if not is_instance_valid(m) or m.dead else "%s:%.0f@%.1f" % [m.state, m.life, m.world.distance_to(h.world)])), h.kit.contraptions.size(), h.kit.vials.size()])
		if ms.all(func(m): return not is_instance_valid(m) or m.dead):
			break
	for b in h.blow_log:
		lost += float(b.get("dmg", 0.0))
	h.blow_log = null
	return [t, lost / h.max_life, near]


## Her hold as often as it is ready; today's big shot held till it is full (a second) and let go, as she is played.
func _hold_as_played() -> void:
	h.auto_whirl = true
	h.kit.hold_auto = h.kit.golems.any(func(g): return g["act"] == "charge" and float(g["act_t"]) < 1.0)


func _measure() -> void:
	await _set_out()
	var says: Array = []
	# (`--lv=<n>`: one level only, so that the levels are run side by side)
	for lv in ([int(M._arg("lv"))] if M._arg("lv") != "" else [1, 3, 20, 50]):
		_level(lv)
		seed(7)
		# (`--part=dps` or `--part=live`: one part only)
		var part: String = M._arg("part")
		var one: float = await _dps(1, 3.5) if part != "live" else 0.0
		var pack: float = await _dps(6, 3.5) if part != "live" else 0.0
		# (the life of floor 2's own is a new hero's to fight: live only at levels 1 and 3)
		var ls := ""
		if lv <= 3 and part != "dps":
			# (the middle one of LIVES fights: one straggler caught on a wall is not her doing)
			var ts: Array = []
			var lost := 0.0
			var near := 0.0
			for k in LIVES:
				var r: Array = await _live(8)
				ts.append(r[0])
				lost += r[1] / LIVES
				near += r[2] / LIVES
			ts.sort()
			ls = "; LIVE %.1f s, the nearest came to %.1f tiles, %.0f%% of her life lost" % [(ts[int(LIVES / 2.0)] + ts[int(LIVES / 2.0) - 1]) / 2.0, near, lost * 100.0]
		var s := "TINKDMG %s level %d: ONE %.1f a second; PACK %.1f a second%s (her tap %.2f a second)" % ["TURRETS" if TK.TINK_TURRETS else "TODAY  ", lv, one, pack, ls, h.loadout.r(0)["rate"]]
		print(s)
		says.append(s)
	var f := FileAccess.open("%s/tinkdmg_%s%s%s.txt" % [dir, "turrets" if TK.TINK_TURRETS else "today", M._arg("lv"), M._arg("part")], FileAccess.WRITE)
	f.store_string("\n".join(says) + "\n")


# ---------------------------------------------------------------------------------------------------------------- the rules

func _wait(secs: float, held: Array = []) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
		h.mana = h.max_mana
		for q in held:
			if is_instance_valid(q[0]) and not q[0].dead:
				q[0].world = q[1]
				D._hold(q[0])


func _tap(at: Vector2, held: Array = []) -> bool:
	var u: int = h.uses[0]
	for k in 40:
		h.touch_aim[0] = at
		h.auto_attack = true
		await _wait(0.02, held)
		if h.uses[0] > u:
			h.touch_aim.erase(0)
			return true
	h.touch_aim.erase(0)
	return false


func _up() -> Array:
	return h.kit.contraptions.filter(func(q): return float(q["broke"]) < 0.0)


func _rules() -> void:
	await _set_out()
	_level(1)
	h.talents = []
	h.talents_changed()
	var K = h.kit
	var side := Vector2(D.way.y, -D.way.x)
	var o: Vector2 = D.spot + D.way * 3.5
	h.world = D.spot
	h._place()
	_line(h.loadout.id(0) == "contraption", "at level 1, no talent taken, her tap is \"%s\"" % h._skill_name(0) if h.has_method("_skill_name") else "at level 1, no talent taken, her tap is %s" % h.loadout.id(0))
	var m = D._one(o)
	m.max_life = 1e6
	m.life = 1e6
	m.seen = true
	var held := [[m, o]]
	await _tap(o - side * 1.2, held)
	await _tap(o + D.way * 1.2, held)
	await _tap(o + side * 1.2, held)
	var three: int = _up().size()
	var first: int = int(_up()[0]["id"])
	var none = K.next_to_blow()
	await _wait(1.5, held)
	var l0: float = m.life
	await _wait(1.5, held)
	_line(three == 3 and none != null and int(none["id"]) == first, "three taps, %d standing, the first marked to go next" % three)
	_line(m.life < l0, "standing, they strike the one among them (%.0f lost in 1.5 s, her thumb still)" % (l0 - m.life))
	# (the fourth)
	var b0: int = K.blown
	K.vials.clear()
	l0 = m.life
	await _tap(o + D.way * 2.0, held)
	var after: Array = _up()
	_line(after.size() == 3 and not after.any(func(q): return int(q["id"]) == first) and m.life < l0 and K.blown == b0 + 1,
		"a fourth: the oldest gone in a blast that struck (%.0f), the new one thrown, %d standing" % [l0 - m.life, after.size()])
	# (mashed)
	var u0: int = h.uses[0]
	var id0: int = K._next_con
	for k in 6:
		await _tap(o + side * (k % 3 - 1), held)
	_line(h.uses[0] - u0 == 6 and K._next_con - id0 == 6 and _up().size() == 3, "six more as fast as she throws: %d uses, %d turrets thrown, %d standing" % [h.uses[0] - u0, K._next_con - id0, _up().size()])
	# (with nothing near, time up: it only falls apart)
	K.clear()
	D._clear()
	await _tap(o)
	var b1: int = K.blown
	var t := 0.0
	while t < 14.0 and not _up().is_empty():
		await _wait(0.1)
		t += 0.1
	_line(_up().is_empty() and K.blown == b1 and K.contraptions.size() == 1, "its time up with nothing near, it falls apart, no blast (%.1f s)" % t)
	# --- the Golem ---
	_level(3)
	m = D._one(o)
	m.max_life = 1e6
	m.life = 1e6
	m.seen = true
	held = [[m, o]]
	K.clear()
	h.touch_aim[1] = o - D.way * 1.0
	h.auto_whirl = true
	await _wait(0.4, held)
	var one: bool = K.golems.size() == 1
	l0 = m.life
	await _wait(0.6, held)
	_line(one and m.life < l0, "her hold: the Golem out, his slam as he lands struck (%.0f)" % (l0 - m.life))
	var at := Vector2(K.golems[0]["x"], K.golems[0]["y"])
	var small := 0
	var big := 0
	var was := ""
	t = 0.0
	while t < 9.0:
		await _wait(0.03, held)
		t += 0.03
		var a: String = K.golems[0]["act"]
		if a != was:
			small += 1 if a == "cannon" else 0
			big += 1 if a == "charge" else 0
		was = a
	h.world = D.spot + D.way * 0.0
	_line(small >= 2 and big == 2 and at.distance_to(Vector2(K.golems[0]["x"], K.golems[0]["y"])) < 0.01, "nine seconds: %d small shots, %d big ones, and he has not moved" % [small, big])
	var to: Vector2 = D.spot + side * 0.0 + D.way * 5.5
	# (where she points: the touch screen's own aim help kept out of it)
	M._touch.set_process(false)
	D._clear()
	held = []
	await _wait(0.3)
	var u1: int = h.uses[1]
	for k in 60:
		h.touch_aim[1] = to
		h.auto_whirl = true
		await _wait(0.03, held)
		if h.uses[1] > u1:
			break
	await _wait(2.4, held)
	h.touch_aim.erase(1)
	var now := Vector2(K.golems[0]["x"], K.golems[0]["y"])
	_line(K.golems.size() == 1 and now.distance_to(to) < 0.8, "her hold again: the same Golem, %.1f tiles from where she pointed" % now.distance_to(to))
	print("TINKTURRETS DONE %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else ": " + str(bad)])


# ----------------------------------------------------------------------------------------------------------------- the film

var _film_t := 0.0


func _mark(s: String) -> void:
	print("TINKFILM %d %s" % [Engine.get_frames_drawn(), s])


func _frame() -> void:
	await M.get_tree().process_frame
	_film_t += M.get_process_delta_time()


## Her thumb on the stick, walking her `way` (none: let go).
func _stick(way: Vector2) -> void:
	var T = M._touch
	if way == Vector2.ZERO:
		T.stick["active"] = false
		T.stick["dx"] = 0.0
		T.stick["dy"] = 0.0
		return
	var d: Vector2 = Iso.to_screen(way.x, way.y).normalized()
	T.stick.merge({"active": true, "id": 99, "ox": 78.0, "oy": 205.0, "dx": d.x, "dy": d.y, "moved": 40.0}, true)


func _go(way: Vector2, secs: float) -> void:
	_stick(way)
	var t := 0.0
	while t < secs:
		await _frame()
		t += M.get_process_delta_time()
	_stick(Vector2.ZERO)


## A touch where she points: a tap (0) or a hold (1), while the stick walks her `way`.
func _press(i: int, at: Vector2, way := Vector2.ZERO) -> void:
	var T = M._touch
	var u: int = h.uses[i]
	_stick(way)
	for k in 45:
		T.on = true
		var p: Vector2 = T.to_view(at) - Vector2(0, 8)
		if i == 0:
			T._tap = p
		else:
			T.aim.merge({"active": true, "id": 98, "x": p.x, "y": p.y, "sx": p.x, "sy": p.y, "held": true}, true)
		await _frame()
		if h.uses[i] > u:
			break
	T.aim["active"] = false
	T.aim["held"] = false


func _pack(at: Vector2, count: int, wide := 0.8) -> Array:
	var side := Vector2(D.way.y, -D.way.x)
	var ms: Array = []
	for k in count:
		var p: Vector2 = at + D.way * (0.8 * (k / 4)) + side * ((k % 4) - 1.5) * wide
		if not h._clear(p.x, p.y):
			p = at
		var m = M._monsters.call_up(D.kind, p, 900, -D.way)
		m.seen = true
		m.wake_up()
		ms.append(m)
	return ms


func _about(ms: Array, at: Vector2, r: float) -> int:
	return ms.filter(func(m): return m.world.distance_to(at) <= r).size()


## The one with the most of them round it, within `r` of her.
func _crowd(ms: Array, r: float):
	var best = null
	var most := 0
	for m in ms:
		var k := _about(ms, m.world, 1.5)
		if m.world.distance_to(h.world) <= r and k > most:
			most = k
			best = m
	return best


## The way she walks to keep off them: where the nearest is farthest, on open floor, no farther than a few tiles from the hall's middle;
## none while they are 1.9 tiles off.
var _way := Vector2.ZERO
func _off() -> Vector2:
	var m = M._monsters.nearest(h.world, 1.9)
	if m == null:
		_way = Vector2.ZERO
		return _way
	var best := Vector2.ZERO
	var top := -1e9
	for a in 16:
		var w := Vector2(cos(a * PI / 8.0), sin(a * PI / 8.0))
		var sc := 0.0
		for st in [0.6, 1.2, 1.8, 2.4, 3.0]:
			var p: Vector2 = h.world + w * st
			if not h._clear(p.x, p.y):
				sc -= 3.0
			for q in M._monsters.list:
				if is_instance_valid(q) and not q.dead:
					sc -= 1.0 / maxf(0.3, q.world.distance_to(p))
		sc += w.dot(_way) * 0.6 - (h.world + w * 3.0).distance_to(D.spot + D.way * 4.0) * 0.35
		if sc > top:
			top = sc
			best = w
	_way = best
	return best


func _film() -> void:
	await _set_out()
	_level(3)
	h.talents = []
	h.talents_changed()
	h.world = D.spot + D.way * 1.5
	h._place()
	h._turn(D.way)
	var W: Vector2 = D.way
	var S := Vector2(W.y, -W.x)
	M._touch.on = true
	M._touch.mode = "tap"
	await M._wait(1.2)
	print("TINKFILM hall: way %s, kind %s, at %s" % [W, D.kind, h.world])
	_mark("START")
	_film_t = 0.0
	# (she sees them coming and sets three ahead of them)
	_pack(h.world + W * 9.5, 10)
	var o: Vector2 = h.world
	await _press(0, o + W * 4.0 - S * 0.5)
	_mark("one")
	await _press(0, o + W * 3.0 + S * 0.9)
	await _press(0, o + W * 1.9 - S * 0.5)
	_mark("three")
	# (then she keeps off them, and every tap waits till they are over the oldest)
	var held := 0.0
	var second := false
	var planted := 0
	while _film_t < 17.0:
		var way := _off()
		_stick(way)
		await _frame()
		held += M.get_process_delta_time()
		var alive: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead)
		if not second and _film_t > 6.0:
			second = true
			_pack(o + W * 9.5, 14)
			continue
		var big = _crowd(alive, 6.0)
		if big == null:
			if second and alive.is_empty():
				break
			continue
		if h.kit.charges[1] > 0 and ((planted == 0 and _film_t > 4.6) or (planted == 1 and _film_t > 9.5)):
			await _press(1, big.world, way)
			planted += 1
			_mark("golem")
			continue
		var c = h.kit.next_to_blow()
		var over: int = _about(alive, Vector2(c["x"], c["y"]), 2.3) if c != null else 9
		if over >= 4 or held > 1.5:
			# (ahead of them, between her and the thick of them)
			var to: Vector2 = big.world - h.world
			await _press(0, h.world + to.normalized() * clampf(to.length() - 1.0, 1.2, 3.0), way)
			_mark("tap, %d by the oldest" % over)
			held = 0.0
	_stick(Vector2.ZERO)
	await M._wait(1.0)
	_mark("END")
	print("TINKFILM life %d of %d" % [h.life, h.max_life])
