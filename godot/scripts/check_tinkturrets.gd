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

const LIVES := 8.0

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
	await _ready_up(main, hero, d)
	await _which()


func _ready_up(main, hero, d: String) -> void:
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


func _which() -> void:
	match M._arg("only"):
		"tinkdmg":
			await _measure()
		"tinkfilm":
			await _film()
		"tinkfilm2":
			await _film2()
		"tinktree":
			await _tree()
		"tinkwords":
			await _words()
		"tinkcards":
			await _cards()
		"tinkstones":
			await _stones()
		"tinkfilm3":
			await _film2()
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


## The two lines of the Golem when he is the roller: out at her hold and his fists landing; then nine seconds of him: in and at it again and again, each time from another side, and never a shot.
func _rolls_in(one: bool, m, l0: float, held: Array) -> void:
	var t := 1.0
	while t < 2.5 and m.life >= l0:
		await _wait(0.03, held)
		t += 0.03
	_line(one and m.life < l0, "her hold: the roller out, his fists on him (%.0f in %.1f s)" % [l0 - m.life, t])
	var went: Array = []
	var shots := 0
	var idle := 0
	var was := ""
	var at_life: float = m.life
	t = 0.0
	while t < 9.0:
		await _wait(0.03, held)
		t += 0.03
		var g: Dictionary = h.kit.golems[0]
		var a: String = g["act"]
		if a != was:
			if a == "punch":
				went.append(Vector2(g["x"], g["y"]))
				at_life = m.life
			elif was == "punch" and m.life >= at_life:
				idle += 1
			shots += 1 if a in ["cannon", "charge"] else 0
		was = a
	var sides := 0
	for i in range(1, went.size()):
		sides += 1 if (went[i] - m.world).dot(went[i - 1] - m.world) < 0.0 else 0
	_line(went.size() >= 4 and idle == 0 and shots == 0 and sides == went.size() - 1, "nine seconds: he goes in %d times, %d of them struck nothing, %d times from the other side; %d shots" % [went.size(), idle, sides, shots])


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
		seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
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
			print("TINKLIVE all: %s" % [ts.map(func(q): return snappedf(q, 0.1))])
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
	if load("res://scripts/heroes/tinkerer_roller.gd").now():
		# (her Golem is THE ROLLER, tinkerer_roller.gd: he shoots nothing and stands nowhere, he goes in and strikes; all his rules: --only=roller)
		await _rolls_in(one, m, l0, held)
	else:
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


# ------------------------------------------------------------------------------------------------ her tree, and her uniques
#   --only=tinktree --tinkturrets=1: each talent at work, and each unique that names a bomb, a Golem or the whistle

const Talents := preload("res://scripts/talents.gd")


func _take(list: Array) -> void:
	h.talents = list.duplicate()
	h.talents_changed()
	h.arm()


## A fresh field: `n` held at `at`, none of hers standing.
func _field(at: Vector2, count := 1) -> Array:
	h.kit.clear()
	D._clear()
	if M.wakes != null:
		M.wakes.list.clear()
	await _wait(0.1)
	h.world = D.spot
	h._place()
	h._turn(D.way)
	var held: Array = []
	for k in count:
		var p := _knot(at, k, count)
		var m = D._one(p)
		m.max_life = 1e6
		m.life = 1e6
		m.seen = true
		held.append([m, p, m.life])
	h.fx.seen = {}
	return held


## A turret blown up at `at`: set there, and three more by it.
func _blow(at: Vector2, held: Array, times := 1) -> void:
	var K = h.kit
	var b0: int = K.blown
	for k in 40:
		K._throw_contraption(0, D.spot, at, 1.0, true)
		await _wait(0.5, held)
		if K.blown >= b0 + times:
			return


func _tree() -> void:
	await _set_out()
	M._touch.set_process(false)
	_level(50)
	var K = h.kit
	var L = M.loot
	var o: Vector2 = D.spot + D.way * 3.5
	var side := Vector2(D.way.y, -D.way.x)
	# --- the stones: the same ids, prices and places
	var now: Array = Talents.tree("tinkerer")["talents"].duplicate(true)
	TK.TINK_TURRETS = false
	Talents.D = {}
	var was: Array = Talents.tree("tinkerer")["talents"].duplicate(true)
	# (what a Tinkerer had bought before: Coin Toss with ten points; and Contraption, its pick made)
	var saved := [["bombsaway", "fortune", "cointoss", "clustervials", "tar", "lightningrod", "shrapnel", "markii", "prospector", "overdrive"],
		["bombsaway", "clustervials", "contraptions", "teslafence", "tar", "madmixture", "alchemy", "thebigone", "growthserum", "smokescreen"]]
	var kept0: Array = saved.map(func(q): return Talents.clean("tinkerer", 50, q))
	TK.TINK_TURRETS = true
	Talents.D = {}
	Talents.ready_up()
	var same := now.size() == was.size()
	var fresh: Array = []
	var name_of := func(x): return TK.NODES[x]["id"] if TK.NODES.has(x) else x
	for k in now.size():
		same = same and now[k]["id"] == name_of.call(was[k]["id"]) and now[k]["at"] == was[k]["at"] and now[k]["from"] == (was[k]["from"] as Array).map(name_of)
		if TK.IDS.has(now[k]["id"]):
			fresh.append(now[k]["name"])
	_line(same and fresh.size() == 5, "her tree: %d stones, as many as before, in the same places, joined the same way; new among them %s" % [now.size(), fresh])
	# (what she had: ten points each; the five that went are let go of, with what could only be reached through one of them)
	var kept: Array = saved.map(func(q): return Talents.clean("tinkerer", 50, q))
	_line(kept0[0].size() == 10 and kept0[1].size() == 10 and kept.all(func(q): return not q.any(func(x): return TK.NODES.has(x))) and kept[0].size() < 10, "two saved Tinkerers of ten points brought in: %d and %d still bought, none of the five among them" % [kept[0].size(), kept[1].size()])
	var odd: Array = []
	for t in now:
		for q in ["TAP becomes", "whistle", "Contraption", "Coin Toss", "HOLD to charge", "gold", "smoke"]:
			if q in str(t["text"]) or q in str(t["name"]):
				odd.append(t["name"])
	_line(odd.is_empty(), "no card speaks of what is gone (%s)" % [odd])
	# --- Drop In
	_take(["bombsaway"])
	var held: Array = await _field(o + D.way * 4.0)
	K._use_evasive(o, D.way)
	await _wait(1.4, held)
	_line(_up().size() == 1 and Vector2(_up()[0]["x"], _up()[0]["y"]).distance_to(h.world) < 1.2, "Drop In: %d turret where she lands" % _up().size())
	# --- the three on their bombs, and the bolts
	for q in [["clustervials", "Cluster Bombs"], ["tar", "Tar"], ["madmixture", "Mad Mixture"]]:
		_take([q[0]])
		held = await _field(o)
		await _tap(o, held)
		var got := false
		for k in 120:
			await _wait(0.034, held)
			match q[0]:
				"clustervials":
					got = got or K.vials.any(func(v): return v.get("little", false))
				"tar":
					got = got or not K.tars.is_empty()
				_:
					var m = held[0][0]
					got = got or m.chill_t > 0.0 or m.burn_t > 0.0 or m.poison_t > 0.0
			if got:
				break
		_line(got, "%s: a turret's bomb does it" % q[1])
	_take(["contraptions"])
	held = await _field(o)
	await _tap(o, held)
	await _wait(2.0, held)
	_line(int(h.fx.seen.get("contraptionBolt", 0)) > 0 and K.vials.is_empty() and h.loadout.grows[0] == "int", "Energy Turrets: %d bolts, no bombs, growing with %s" % [int(h.fx.seen.get("contraptionBolt", 0)), h.loadout.grows[0]])
	_take(["contraptions", "teslafence"])
	held = await _field(o)
	K._throw_contraption(0, D.spot, o + side * 1.6, 1.0, true)
	K._throw_contraption(0, D.spot, o - side * 1.6, 1.0, true)
	await _wait(2.0, held)
	_line(int(h.fx.seen.get("arc", 0)) > 0, "Tesla Fence: lightning between two turrets (%d)" % int(h.fx.seen.get("arc", 0)))
	# --- how they end
	_take(["thebigone"])
	held = await _field(o)
	K.blown = 0
	await _blow(o, held, 2)
	var s2: float = held[0][0].stun_t
	await _blow(o, held, 1)
	_line(K.blown == 3 and s2 <= 0.0 and held[0][0].stun_t > 0.5, "The Big One: the 3rd blast stuns (%.1f s left; the 2nd, %.1f)" % [held[0][0].stun_t, s2])
	# --- the Golem's
	_take(["growthserum"])
	held = await _field(o)
	K._plant(1, o - side * 1.2, 1.0)
	await _wait(1.0, held)
	await _blow(o, held)
	_line(float(K.golems[0]["grow_t"]) > 0.0, "Growth Serum: a blast beside him and he grows")
	var paces: Array = []
	for list in [[], ["overdrive"]]:
		_take(list)
		held = await _field(o)
		await _tap(o + side, held)
		await _wait(0.8, held)
		K._plant(1, o - side * 2.0, 1.0)
		h.fx.seen = {}
		await _wait(4.5, held)
		paces.append(int(h.fx.seen.get("vial", 0)))
	_line(paces[1] >= paces[0] * 1.6, "Overdrive: %d bombs from a turret in 4.5 s as he is planted, %d without" % [paces[1], paces[0]])
	_take(["markii"])
	held = await _field(o)
	for k in 3:
		K._plant(1, o + side * (k - 1) * 1.8, 1.0)
		await _wait(2.2, held)
	_line(K._up().size() == 2, "Mark II: planted three times, %d stand" % K._up().size())
	_take(["gunarm", "lightningrod", "shrapnel"])
	held = await _field(o)
	K._plant(1, o - side * 2.0, 1.0)
	await _wait(3.2, held)
	_line(int(h.fx.seen.get("golemCharged", 0)) > 0 and not h.monsters.decoys.is_empty(), "Gun Arm and Lightning Rod: the beam fired (%d), and he draws them" % int(h.fx.seen.get("golemCharged", 0)))
	_take(["bodyguard"])
	held = await _field(o)
	K._plant(1, D.spot + D.way * 1.5, 1.0)
	await _wait(1.0, held)
	_line(K.bodyguard(10.0) == 5.0, "Bodyguard: beside him she takes %.0f of 10" % K.bodyguard(10.0))
	# --- the mends: the oldest with nobody by it
	_take([])
	held = await _field(o)
	var far: Vector2 = D.spot - D.way * 0.0 + side * 0.0
	var b0: int = K.blown
	for k in 3:
		K._throw_contraption(0, D.spot, far, 1.0, true)
		await _wait(0.1, held)
	var l0: float = held[0][0].life
	K._throw_contraption(0, D.spot, o, 1.0, true)
	var folded: bool = K.contraptions.any(func(q): return float(q["broke"]) >= 0.0)
	await _wait(0.6, held)
	_line(folded and K.blown == b0 + 1 and held[0][0].life < l0, "the oldest far from any enemy folds up, and the new one, thrown at them, lands with the blast")
	b0 = K.blown
	D._clear()
	await _wait(0.1)
	K._throw_contraption(0, D.spot, o, 1.0, true)
	await _wait(0.6)
	_line(K.blown == b0, "with no enemy by either, no blast")
	held = await _field(o)
	h.monsters.decoys.clear()
	await _tap(o, held)
	await _wait(0.5, held)
	var eyes: Array = h.monsters.decoys.filter(func(q): return q.has("turret"))
	var looks: bool = h.monsters.decoy_for(held[0][0]) != null
	held[0][0].boss = true
	var boss_looks: bool = h.monsters.decoy_for(held[0][0]) != null
	held[0][0].boss = false
	await _tap(o + side, held)
	await _wait(0.5, held)
	_line(eyes.size() == 1 and looks and not boss_looks and h.monsters.decoys.filter(func(q): return q.has("turret")).size() <= 1, "a turret landing draws the eyes of the one by it, a boss's never, and the next one not again")
	# (free to strike: at the turret, with a clang, and not at her)
	held = await _field(o)
	var free = held[0][0]
	free.speed = float(free.def["speed"]) if free.def.has("speed") else 2.0
	free.state = "chase"
	free._cd = 0.0
	free._t = 0.0
	K._throw_contraption(0, D.spot, o + side * 0.5, 1.0, true)
	await _wait(2.0)
	_line(int(h.fx.seen.get("decoyStruck", 0)) > 0 and _up().size() == 1, "it strikes the turret (%d), and the turret stands" % int(h.fx.seen.get("decoyStruck", 0)))
	# --- her uniques
	h.uniques.told = [] if h.uniques.get("told") != null else null
	for q in [["stickywrench", "the Tarwrench"], ["foremanswrench", "the Foreman's Wrench"], ["secondwhistle", "the Second Whistle"], ["companyscrip", "the Company Scrip"], ["towline", "the Tow Line"]]:
		var piece = L.unique_piece(q[0])
		var gear0: Dictionary = L.gear.duplicate()
		L.gear[piece["slot"] if L.gear.has(piece["slot"]) else str(piece["slot"]) + "1"] = piece
		L.derive()
		held = await _field(o)
		var ok := false
		var says: Array = M._inv.does_of(piece)
		match q[0]:
			"stickywrench":
				await _tap(o, held)
				for k in 90:
					await _wait(0.034, held)
					ok = ok or K.vials.any(func(v): return v.has("stuck"))
			"foremanswrench":
				K._plant(1, o - side * 2.0, 1.0)
				await _wait(1.2, held)
				await _tap(o, held)
				ok = K.vials.any(func(v): return v.get("foreman", false))
			"secondwhistle":
				K._plant(1, o + side * 1.5, 1.0)
				await _wait(1.2, held)
				K._plant(1, o - side * 1.5, 1.0)
				await _wait(1.2, held)
				ok = K._up().size() == 2
			"companyscrip":
				L.gold = 10000
				K.charges[1] = 1
				h.touch_aim[1] = o
				h.auto_whirl = true
				await _wait(0.6, held)
				h.touch_aim.erase(1)
				# (her thumb up again: held on, it planted him anew in the Tow Line's ride)
				h.auto_whirl = false
				ok = K.charges[1] == 1 and K._up().size() == 1
			"towline":
				K._plant(1, o + side * 1.5, 1.0)
				await _wait(2.8, held)
				for k in 60:
					if K._up()[0]["act"] == "stand":
						break
					await _wait(0.034, held)
				# (one bracing for his big shot stays and fires it: his wait set well off)
				K._up()[0]["big_cd"] = 9.0
				K.charges[2] = 1
				K._use_evasive(D.spot - D.way * 0.0 + side * 4.0, side)
				await _wait(2.2, held)
				ok = Vector2(K._up()[0]["x"], K._up()[0]["y"]).distance_to(h.world) < 2.5
		_line(ok, "%s: \"%s\"" % [q[1], " ".join(says)])
		L.gear = gear0
		L.derive()
	print("TINKTURRETS DONE %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else ": " + str(bad)])


# ------------------------------------------------------------------------------------------------ the words on them
#   --only=tinkwords --tinkturrets=0|1 --slot=0|1 --side=front|behind: each word a new hero finds on floors 1 to 5, and Smoking, and each
#   meld of two of them, alone on her tap (0) or her hold (1): the damage a second into four held in a knot, against none, and what is
#   told that is not told without it, how often.

func _words() -> void:
	await _set_out()
	M._touch.set_process(false)
	_level(20)
	h.loadout.set_level(20, true)
	var slot := int(M._arg("slot"))
	var side: String = M._arg("side")
	var WD = preload("res://scripts/words.gd")
	var found: Array = M.loot.words_found_at(5).duplicate()
	# (and Volatile, the furnace's gift to her, and her own)
	for q in ["volatile", "smoking"]:
		if not found.has(q):
			found.append(q)
	var list: Array = [""]
	list.append_array(found)
	var of: Dictionary = WD.data()["melds"]["of"]
	if M._arg("melds") != "0":
		for m in of:
			if of[m].all(func(q): return found.has(q)):
				list.append(m)
	# (`--words=a,b`: these only)
	if M._arg("words") != "":
		list = [""]
		list.append_array(Array(M._arg("words").split(",")))
	var base := {}
	var base_d := 1.0
	var o: Vector2 = D.spot + D.way * 3.0
	for w in list:
		for s in 3:
			for k in h.loadout.front[s].size():
				h.loadout.front[s][k] = null
			for k in h.loadout.behind[s].size():
				h.loadout.behind[s][k] = null
		if w != "":
			(h.loadout.front if side == "front" else h.loadout.behind)[slot][0] = w
		h.loadout.refresh()
		h.arm()
		seed(11)
		var held: Array = await _field(o, 4)
		var t := 0.0
		while t < 9.0:
			if slot == 0:
				h.auto_attack = true
			else:
				h.auto_whirl = true
				if h.kit.get("hold_auto") != null and not TK.TINK_TURRETS:
					_hold_as_played()
			h.touch_aim[slot] = o
			await _wait(0.034, held)
			t += 0.034
			for q in held:
				# (the hall's own trap, a share of the life of what stands on it, given back)
				if q[0].life < float(q[2]) - 1e4:
					q[0].life = float(q[2])
				q[2] = q[0].life
		var lost := 0.0
		for q in held:
			lost += 1e6 - q[0].life
		if w == "":
			base = h.fx.seen
			base_d = maxf(1.0, lost)
			print("TINKWORD %s %d - : %.1f a second, %s" % [side, slot, lost / 9.0, base])
			continue
		var more: Array = []
		for k in h.fx.seen:
			var x: int = h.fx.seen[k]
			if not base.has(k):
				more.append("%s %d" % [k, x])
			elif x > int(base[k]) * 1.5 + 2:
				more.append("%s %d (not %d)" % [k, x, base[k]])
		print("TINKWORD %s %d %s: %.0f%% damage; %s" % [side, slot, w, lost / base_d * 100.0, ", ".join(more)])
	print("TINKWORDS DONE")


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


# --------------------------------------------------------------------------------------------------- the second film, her tree
#   --only=tinkfilm2 --tinkturrets=1 --floor=8 --phone=1266x585 --touch=1: the level select's hero for the floor, at level 12, with
#   Drop In, Cluster Bombs, Energy Turrets and Tesla Fence (four points: what level 20 has), Lightning in front of her tap; the floor's own
#   packs where they lie; played as most play, AUTO aim, a thumb on the stick and a thumb that taps, holds and swipes. First her tree's
#   own screen (tree.png), then the film's marks. `--still=1`: the place only, a picture of it.

const PLAN := ["bombsaway", "clustervials", "contraptions", "teslafence"]


func _film2() -> void:
	var f := int(M._arg("floor"))
	M.set_class("tinkerer", true)
	# (`--floor=1`: a new Tinkerer, level 1, no talents, on floor 1 by day)
	var fresh := f == 1
	var lv := 1 if fresh else 12
	var long := float(M._arg("secs")) if M._arg("secs") != "" else 41.0
	if fresh:
		M.loot.morning = true
		preload("res://scripts/night.gd").morning = true
	else:
		preload("res://scripts/save.gd").restore_run(M, M.trial_run("tinkerer", f))
	M.loot.level = lv
	M.loot.derive()
	await M.go_to("floor%d" % f, "down")
	await M._wait(1.5)
	M._cards = null if fresh else M._cards
	if not fresh:
		h.loadout.put(0, "front", "lightning")
	M.loot.derive()
	_take([] if fresh else PLAN)
	h.life = h.max_life
	M.loot.gold = 0 if fresh else 180
	if M._arg("still") != "":
		await M._snap("%s/still%d.png" % [dir, f])
		return
	var T = M._touch
	T.on = true
	T.mode = "auto"
	h.life = h.max_life
	await M._wait(0.5)
	print("TINKFILM floor %d, level %d, life %d, talents %s, tap %s" % [f, h.loadout.level, h.max_life, h.talents, h.loadout.fronts(0)])
	_mark("START")
	_film_t = 0.0
	var path := PackedVector2Array()
	var at := 0
	var path_t := 0.0
	var tap_t := 0.0
	var hold_t := 0.0
	# (her thumb lifted a moment between one hold and the next)
	var up_t := 0.0
	var swipe_t := 0.0
	var fights := 0
	while _film_t < long:
		await _frame()
		T.on = true
		var dt: float = M.get_process_delta_time()
		tap_t -= dt
		path_t -= dt
		if hold_t > 0.0:
			hold_t -= dt
			if hold_t <= 0.0:
				T.aim["active"] = false
				T.aim["held"] = false
		var awake: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.seen and not m.state in ["sleep", "rise"] and m.world.distance_to(h.world) < 7.5)
		if awake.is_empty():
			# (on to the next pack, along its way)
			if path_t <= 0.0 or at >= path.size():
				var next = null
				var bd := 1e9
				for m in M._monsters.list:
					if is_instance_valid(m) and not m.dead and not m.boss and not M._monsters.shut_in(m) and m.world.distance_to(h.world) < bd:
						bd = m.world.distance_to(h.world)
						next = m
				if next == null:
					break
				path = T._path_to(next.world)
				at = 0
				path_t = 2.0
			while at < path.size() - 1 and h.world.distance_to(path[at]) < 0.4:
				at += 1
			_stick(path[at] - h.world if at < path.size() else Vector2.ZERO)
			if fights == 1:
				_mark("over")
			fights = 0
			continue
		if fights == 0:
			fights = 1
			if fresh:
				tap_t = 0.5
			_mark("fight, %d awake" % awake.size())
		path_t = 0.0
		D.spot = h.world
		D.way = Vector2.ZERO
		_stick(_off())
		var near := awake.filter(func(m): return m.world.distance_to(h.world) < 3.3).size()
		swipe_t -= dt
		if awake.size() >= 3 and swipe_t <= 0.0 and h.move_open(2) and h.kit.charges[2] > 0 and h.kit.move.is_empty():
			# (nobody near: in among them, a turret coming down with her; some near: away over their heads)
			if near == 0 and T.lock != null:
				_way = (T.lock.world - h.world).normalized()
			elif _way == Vector2.ZERO:
				_way = -(awake[0].world - h.world).normalized()
			swipe_t = 7.0
			# (swiped: Drop In)
			T._flick = Iso.to_screen(_way.x, _way.y)
			_mark("swipe")
			continue
		up_t = 0.0 if hold_t > 0.0 else up_t + dt
		if up_t > 0.2 and h.kit.move.is_empty() and h.kit.charges[1] > 0 and h.move_open(1) and h.mana >= h.mana_of(1) and awake.size() >= 3 and T.lock != null:
			T.aim.merge({"active": true, "id": 98, "x": 420.0, "y": 170.0, "sx": 420.0, "sy": 170.0, "held": true}, true)
			hold_t = 0.45
			_mark("hold")
			continue
		if tap_t <= 0.0 and hold_t <= 0.0:
			T._tap = Vector2(430.0, 180.0)
			# (new to it: one, a look, two, a look, three)
			tap_t = (0.9 if fresh else 0.2) if _up().size() < 3 else 0.75
	_stick(Vector2.ZERO)
	await M._wait(0.8)
	_mark("END")
	print("TINKFILM life %d of %d, fell %s" % [h.life, h.max_life, not h.alive])


# ------------------------------------------------------------------------------------------- the numbers on her cards, measured
#   --only=tinkcards --tinkturrets=1: 100% is what a Warrior's Strike does with the same weapon numbers (100 a hit, no criticals, no
#   attributes counted: each hero's own taken out); each percent, count, distance and time her cards give, as the game makes it.

var _unit := 1.0


## The weapon made plain: 100 a hit, no criticals, nothing on top.
func _plain() -> void:
	for k in h.stats:
		if str(k).ends_with("_pct") or str(k) in ["crit_chance", "fire_min", "fire_max", "frost_min", "frost_max", "light_min", "light_max", "poison_min", "poison_max"]:
			h.stats[k] = 0.0
	h.stats["dmg_min"] = 100.0
	h.stats["dmg_max"] = 100.0
	h.might = 0.0


## The share of a hit that is his attributes' alone: taken out of what is measured.
func _attr(i: int) -> float:
	var WD = preload("res://scripts/words.gd")
	var id: String = h.loadout.id(i)
	return float(h.loadout.r(i)["dmg_mult"]) / (float(WD.data()["skills"][id]["dmg"]) * float(WD.EVEN.get(id, 1.0)))


## What `m` loses at each blow over `secs`, as a percent of Strike's 100%.
func _blows(held: Array, i: int, secs: float, which := 0) -> Array:
	var m = held[which][0]
	var out: Array = []
	var was: float = m.life
	var t0: float = h._clock
	while h._clock - t0 < secs:
		_plain()
		await _wait(0.01, held)
		if m.life < was - 0.01:
			out.append((was - m.life) / _attr(i) / _unit * 100.0)
		m.life = 1e6
		was = m.life
	return out


func _says(ok: bool, card: String, says: String, does: String) -> void:
	_line(ok, "%s: the card %s; the game %s" % [card, says, does])


func _is(a: float, b: float, by := 0.6) -> bool:
	return absf(a - b) <= by


func _cards() -> void:
	await _set_out()
	M._touch.set_process(false)
	var o: Vector2 = D.spot + D.way * 3.5
	var side := Vector2(D.way.y, -D.way.x)
	# --- the measure itself: the Warrior's Strike
	M.set_class("warrior", true)
	_level(50)
	h.talents = []
	D._clear()
	var w = D._one(D.spot + D.way * 1.0)
	w.max_life = 1e6
	w.life = 1e6
	_plain()
	await _wait(0.1)
	w.life = 1e6
	h.hit_monster(w, 0, 1.0, false)
	_unit = (1e6 - w.life) / _attr(0)
	print("TINKCARD Strike's 100%% is %.1f from a weapon of 100" % _unit)
	M.set_class("tinkerer", true)
	_level(50)
	M._kit_look()
	_take([])
	var K = h.kit
	var L = M.loot
	L.gold = 0
	# --- TURRET
	var held: Array = await _field(o)
	K._throw_contraption(0, D.spot, o + side * 0.5, 1.0, true)
	var b: Array = await _blows(held, 0, 0.55)
	_says(b.size() == 1 and _is(b[0], 18.0), "TURRET", "18% where it lands", "%s" % [b.map(func(q): return snappedf(q, 0.1))])
	b = await _blows(held, 0, 4.0)
	_says(b.size() >= 2 and b.all(func(q): return _is(q, 18.0)), "TURRET", "bombs for 18%", "%s" % [b.map(func(q): return snappedf(q, 0.1))])
	K.vials.clear()
	K._blow_turret(K.contraptions[0])
	b = await _blows(held, 0, 0.2)
	# (the blast is made at once: what it took is read from the life before)
	held = await _field(o)
	K._throw_contraption(0, D.spot, o + side * 0.5, 1.0, true)
	await _wait(0.5, held)
	K.vials.clear()
	_plain()
	held[0][0].life = 1e6
	K._blow_turret(K.contraptions[0])
	var hit: float = (1e6 - held[0][0].life) / _attr(0) / _unit * 100.0
	_says(_is(hit, 45.0), "TURRET", "blows up for 45%", "%.1f" % hit)
	var r: float = held[0][0].r
	var ins: Array = []
	for d in [2.25, 2.4]:
		held = await _field(o)
		_plain()
		held[0][0].life = 1e6
		K._blow_at(o + D.way * (float(d) + r), 0, 1.0, false)
		ins.append(held[0][0].life < 1e6)
	_says(ins == [true, false], "TURRET", "within 2.3 tiles", "at 2.25 struck %s, at 2.4 %s" % ins)
	_says(is_equal_approx(float(K._def(0)["range"]), 6.0) and is_equal_approx(float(K._C()["reach"]), 7.0) and int(K._C()["most"]) == 3 and is_equal_approx(float(TK.EYES["secs"]), 1.0), "TURRET", "6 tiles, enemies within 7, up to 3, 1 second", "%.0f, %.0f, %d, %.0f" % [K._def(0)["range"], K._C()["reach"], K._C()["most"], TK.EYES["secs"]])
	# --- GOLEM
	held = await _field(o)
	K._plant(1, o - side * 1.0, 1.0)
	b = await _blows(held, 1, 0.7)
	_says(b.size() >= 1 and _is(b[0], 40.0), "GOLEM", "40% where he lands", "%s" % [b.map(func(q): return snappedf(q, 0.1))])
	var at_big: Array = []
	var small: Array = []
	var big: Array = []
	var t := 0.0
	var c0: float = h._clock
	var seen0: int = int(h.fx.seen.get("golemCharged", 0))
	while t < 21.0 and at_big.size() < 3:
		b = await _blows(held, 1, 0.01)
		t = h._clock - c0
		for q in b:
			(big if q > 120.0 else small).append(q)
		if int(h.fx.seen.get("golemCharged", 0)) > seen0:
			seen0 = int(h.fx.seen.get("golemCharged", 0))
			at_big.append(t)
	_says(not small.is_empty() and small.all(func(q): return _is(q, 75.0, 1.0)), "GOLEM", "shoots for 75%", "%s" % [small.map(func(q): return snappedf(q, 0.1))])
	_says(not big.is_empty() and big.all(func(q): return _is(q, 200.0, 2.0)), "GOLEM", "a big shot for 200%", "%s" % [big.map(func(q): return snappedf(q, 0.1))])
	_says(at_big.size() >= 3 and absf(at_big[2] - at_big[1] - 6.0) < 0.5, "GOLEM", "every 6 seconds", "%.1f apart" % (at_big[2] - at_big[1] if at_big.size() >= 3 else 0.0))
	# --- her tree
	_take(["clustervials"])
	held = await _field(o)
	K._throw_contraption(0, D.spot, o + side * 0.5, 1.0, true)
	await _wait(0.5, held)
	b = await _blows(held, 0, 3.0)
	var firsts: Array = b.filter(func(q): return q > 10.0)
	var littles := 0
	t = 0.0
	var share := 0.0
	while t < 2.5 and littles == 0:
		await _wait(0.034, held)
		t += 0.034
		var ls: Array = K.vials.filter(func(v): return v.get("little", false))
		littles = ls.size()
		if littles > 0:
			share = float(ls[0]["frac"]) / float(TK.SHOT)
	_says(littles == 3 and _is(share * 100.0, 35.0) and is_equal_approx(float(K._T()["cluster"]["far"]), 1.5) and not firsts.is_empty(), "CLUSTER BOMBS", "3, 1.5 tiles, 35% of the bomb's", "%d, %.1f tiles, %.0f%%" % [littles, K._T()["cluster"]["far"], share * 100.0])
	_take(["tar"])
	held = await _field(o)
	K._throw_contraption(0, D.spot, o + side * 0.5, 1.0, true)
	t = 0.0
	while t < 3.0 and K.tars.is_empty():
		await _wait(0.034, held)
		t += 0.034
	var slow: float = 1.0 - K.tar_k(held[0][0])
	K.contraptions.clear()
	K.vials.clear()
	var tar_t := 0.0
	c0 = h._clock
	while not K.tars.is_empty() and tar_t < 5.0:
		await _wait(0.01, held)
		tar_t = h._clock - c0
	_says(_is(slow, 0.8, 0.01) and _is(tar_t, 3.0, 0.7), "TAR", "3 seconds, slowed by 80%", "%.1f s from the last bomb's, %.0f%%" % [tar_t, slow * 100.0])
	_take(["contraptions"])
	held = await _field(o)
	K._throw_contraption(0, D.spot, o + side * 0.5, 1.0, true)
	await _wait(0.5, held)
	b = await _blows(held, 0, 3.0)
	_says(b.size() >= 2 and b.all(func(q): return _is(q, 17.0)), "ENERGY TURRETS", "Energy Bolts for 17%", "bolts of %s" % [b.map(func(q): return snappedf(q, 0.1))])
	_take(["teslafence"])
	held = await _field(o)
	K._throw_contraption(0, D.spot, o + side * 3.0, 1.0, true)
	K._throw_contraption(0, D.spot, o - side * 3.0, 1.0, true)
	await _wait(0.8, held)
	for c in K.contraptions:
		c["next"] = 1e9
	K.vials.clear()
	await _wait(0.6, held)
	b = await _blows(held, 0, 5.05)
	_says(absi(b.size() - 10) <= 1 and b.all(func(q): return _is(q, 20.0)), "TESLA FENCE", "every 0.5 seconds for 20%", "%d in 5 s, of %s" % [b.size(), b.slice(0, 3).map(func(q): return snappedf(q, 0.1))])
	var spans: Array = []
	for d in [6.9, 7.1]:
		K.contraptions.clear()
		for s in [0.0, float(d)]:
			K.contraptions.append({"id": 900 + int(s), "x0": o.x, "y0": o.y, "x": o.x + s, "y": o.y, "t": 5.0, "next": 1e9, "shot_age": 9.0, "fx": 1.0, "fy": 0.0, "broke": -1.0, "echo": 0.0, "woke": true, "skill": 0, "frac": 1.0})
		h.fx.seen = {}
		K._fence()
		spans.append(int(h.fx.seen.get("arc", 0)) > 0)
	K.contraptions.clear()
	_says(spans == [true, false], "TESLA FENCE", "up to 7 tiles apart", "at 6.9 %s, at 7.1 %s" % spans)
	_take(["thebigone"])
	var got: Array = []
	for d in [4.5, 4.75]:
		held = await _field(o)
		K.blown = 2
		held[0][0].life = 1e6
		K._blow_at(o + D.way * (float(d) + r), 0, 1.0, false)
		got.append(held[0][0].life < 1e6)
		if got.size() == 1:
			got.append(snappedf(held[0][0].stun_t, 0.1))
	held = await _field(o)
	held[0][0].elite = true
	K.blown = 2
	K._blow_at(o, 0, 1.0, false)
	got.append(snappedf(held[0][0].stun_t, 0.1))
	held = await _field(o)
	held[0][0].boss = true
	K.blown = 2
	K._blow_at(o, 0, 1.0, false)
	got.append(held[0][0].stun_t)
	held[0][0].boss = false
	_says(got[0] and not got[2] and _is(got[1], 1.2, 0.05) and _is(got[3], 0.6, 0.05) and got[4] <= 0.0, "THE BIG ONE", "100% wider (4.6 tiles), 1.2 seconds, half on Elites, no Bosses", "at 4.5 struck %s, at 4.75 %s; %.1f s, an Elite %.1f, a Boss %.1f" % [got[0], got[2], got[1], got[3], got[4]])
	_take(["gunarm"])
	held = await _field(o)
	K._plant(1, o - side * 1.5, 1.0)
	await _wait(0.8, held)
	b = await _blows(held, 1, 5.0)
	var zaps: Array = b.filter(func(q): return q < 100.0)
	var beams: Array = b.filter(func(q): return q >= 100.0)
	_says(zaps.size() >= 2 and zaps.all(func(q): return _is(q, 30.0)) and not beams.is_empty() and beams.all(func(q): return _is(q, 150.0, 1.5)), "GUN ARM", "30% a zap, a beam for 150%", "%s, %s" % [zaps.map(func(q): return snappedf(q, 0.1)), beams.map(func(q): return snappedf(q, 0.1))])
	_says(is_equal_approx(float(K._T()["tesla"]["every"]), 1.0) and int(K._T()["tesla"]["leaps"]) == 2, "GUN ARM", "every second, 2 more enemies", "%.0f s, %d" % [K._T()["tesla"]["every"], K._T()["tesla"]["leaps"]])
	_take(["shrapnel"])
	held = await _field(o, 2)
	held[1][1] = o + D.way * (1.35 + r)
	held[0][1] = o
	K._plant(1, o - D.way * 2.5, 1.0)
	K.golems[0]["act"] = "stand"
	K.golems[0]["big_cd"] = 1e9
	await _wait(0.2, held)
	# (his own shots at it left out: what the one aimed at the other throws)
	b = (await _blows(held, 1, 3.0, 1)).filter(func(q): return q < 60.0)
	_says(not b.is_empty() and b.all(func(q): return _is(q, 45.0, 1.0)), "SHRAPNEL", "within 1.4 tiles, 60% of the shot's (45 of 75)", "%s at 1.35 tiles" % [b.map(func(q): return snappedf(q, 0.1))])
	_take(["growthserum"])
	held = await _field(o)
	K._plant(1, o - side * 2.0, 1.0)
	await _wait(1.0, held)
	K._blow_at(o - side * 1.5, 0, 1.0, false)
	var gs: Array = [K.golem_might(K.golems[0]), float(K.golems[0]["grow_t"]), float(K._T()["growth"]["big"])]
	_says(gs[0] == 2.0 and _is(gs[1], 5.0, 0.05) and gs[2] == 2.0, "GROWTH SERUM", "100% bigger, 100% more damage, 5 seconds", "x%.0f, x%.0f, %.0f s" % [gs[2], gs[0], gs[1]])
	_take(["overdrive"])
	held = await _field(o)
	K._plant(1, o - side * 2.0, 1.0)
	_says(is_equal_approx(K._over_turrets, 5.0) and float(K._T()["overdrive"]["fast"]) == 2.0 and is_equal_approx(float(K.golems[0]["over_t"]), 5.0), "OVERDRIVE", "100% faster for 5 seconds", "x%.0f, turrets %.0f s, the Golem %.0f s" % [K._T()["overdrive"]["fast"], K._over_turrets, K.golems[0]["over_t"]])
	_take(["lightningrod", "bodyguard", "markii"])
	held = await _field(o)
	K._plant(1, D.spot + D.way * 1.5, 1.0)
	await _wait(1.0, held)
	h.monsters.decoys.clear()
	K._rod(K.golems[0])
	var rod: Dictionary = h.monsters.decoys[0]
	_says(float(rod["r"]) == 4.0 and float(rod["t"]) == 3.0, "LIGHTNING ROD", "4 tiles, 3 seconds", "%.0f, %.0f" % [rod["r"], rod["t"]])
	var near: float = K.bodyguard(10.0)
	K.golems[0]["x"] = h.world.x + 3.1
	K.golems[0]["y"] = h.world.y
	_says(near == 5.0 and K.bodyguard(10.0) == 10.0, "BODYGUARD", "within 3 tiles, 50%", "%.0f of 10 near, %.0f at 3.1 tiles" % [near, K.bodyguard(10.0)])
	_says(K.golems_most() == 2, "MARK II", "2 Golems", "%d" % K.golems_most())
	await _new_cards(o, side)
	# --- the Tarwrench
	_take(["contraptions"])
	var gear0: Dictionary = L.gear.duplicate()
	L.gear["mainhand"] = L.unique_piece("stickywrench")
	L.derive()
	held = await _field(o)
	K._throw_contraption(0, D.spot, o + side * 0.5, 1.0, true)
	t = 0.0
	while t < 3.0 and K.tars.is_empty():
		await _wait(0.034, held)
		t += 0.034
	K.contraptions.clear()
	held[0][1] += D.way * 1.5
	await _wait(0.1, held)
	var stuck: float = K.tar_k(held[0][0])
	var drop_t := 0.1
	c0 = h._clock - 0.1
	while not K.tars.is_empty() and drop_t < 5.0:
		await _wait(0.01, held)
		drop_t = h._clock - c0
	_says(stuck == 0.5 and _is(drop_t, 2.0, 0.3), "TARWRENCH", "tar that goes with it, slowed by 50%, 2 seconds", "%.0f%% after it was moved 1.5 tiles, %.1f s" % [(1.0 - stuck) * 100.0, drop_t])
	_says(is_equal_approx(float(h.uniques.ut["sticky"]["wide"]), 2.0), "TARWRENCH", "100% wider", "x%.0f" % float(h.uniques.ut["sticky"]["wide"]))
	L.gear = gear0
	L.derive()
	print("TINKTURRETS DONE %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else ": " + str(bad)])


## The five new ones' numbers, and Flames'.
func _new_cards(o: Vector2, side: Vector2) -> void:
	var K = h.kit
	var rows: Array = []
	# --- TOTEM: one, two and three high: each bomb, and how far
	_take(["totem"])
	for high in [1, 2, 3]:
		var held: Array = await _field(o)
		for k in high:
			K._throw_contraption(0, D.spot, o + side * 0.5, 1.0, true)
		await _wait(0.55, held)
		var b: Array = await _blows(held, 0, 2.6)
		# (its heads shoot as one: what lands at once shared among them)
		b = b.map(func(q): return q / high)
		var top: float = b.max() if not b.is_empty() else 0.0
		rows.append([K.rigs.tower(K.contraptions[0]).size(), snappedf(b.min() if not b.is_empty() else 0.0, 0.1), K.rigs.far(K.contraptions[0]), top])
	var T: Dictionary = TK.TOTEM
	_says(rows.map(func(q): return q[0]) == [1, 2, 3] and rows.map(func(q): return q[2]) == [0.0, 1.0, 2.0] and range(3).all(func(k): return _is(rows[k][1], 18.0 * (1.0 + float(T["hit"]) * k), 0.8)), "TOTEM", "up to 3 high, 1 tile farther and %.0f%% harder for each on top (18, %.1f, %.1f)" % [float(T["hit"]) * 100.0, 18.0 * (1.0 + float(T["hit"])), 18.0 * (1.0 + 2.0 * float(T["hit"]))], "bombs of %s, %s tiles farther" % [rows.map(func(q): return q[1]), rows.map(func(q): return q[2])])
	# --- ASSEMBLY LINE
	_take(["assemblyline"])
	var held: Array = await _field(o)
	K._throw_contraption(0, D.spot, o + side * 0.5, 1.0, true)
	await _wait(0.55, held)
	var b: Array = await _blows(held, 0, 2.6)
	var sh: float = TK.ASSEMBLY["share"]
	_says(int(K._C()["most"]) == 5 and not b.is_empty() and b.all(func(q): return _is(q, 18.0 * sh)), "ASSEMBLY LINE", "5 at once, each %.0f%% less (18 made %.1f)" % [(1.0 - sh) * 100.0, 18.0 * sh], "%d, bombs of %s" % [K._C()["most"], b.map(func(q): return snappedf(q, 0.1))])
	# --- CROSSFIRE
	_take(["crossfire"])
	var X: Dictionary = TK.CROSS
	var ks: Array = []
	for many in [1, 2, 3]:
		held = await _field(o)
		for k in many:
			K._throw_contraption(0, D.spot, o + side * (k - 1) * 1.4 - D.way * 0.7, 1.0, true)
		await _wait(1.3, held)
		var one: Array = (await _blows(held, 0, 1.3)).map(func(q): return q / many)
		ks.append(snappedf(one.min() if not one.is_empty() else 0.0, 0.1))
	_says(range(3).all(func(k): return _is(ks[k], 18.0 * (1.0 if k == 0 else 1.0 + float(X["each"]) * (k + 1)), 0.7)), "CROSSFIRE", "%.0f%% more for each of 2 or more, up to %.0f%%" % [float(X["each"]) * 100.0, float(X["most"]) * 100.0], "bombs of %s from one, two and three turrets" % [ks])
	# --- SADDLE GUNS, ON THE MARCH
	_says(int(TK.SADDLE["most"]) == 2 and float(TK.MARCH["from"]) == 4.0, "SADDLE GUNS, ON THE MARCH", "up to 2; more than 4 tiles", "%d; %.0f" % [TK.SADDLE["most"], TK.MARCH["from"]])
	# --- FLAMES
	_take(["contraptions"])
	h.picks["contraptions"] = "flames"
	held = await _field(o)
	K._throw_contraption(0, D.spot, o + side * 1.0, 1.0, true)
	await _wait(1.0, held)
	var f0: int = K.rigs.told["flame"]
	var c0: float = h._clock
	b = await _blows(held, 0, 3.0)
	var pace: float = (K.rigs.told["flame"] - f0) / (h._clock - c0)
	var fl: float = float(TK.FLAME["share"]) / TK.TAP * 100.0
	var whole: Array = b.filter(func(q): return q > fl * 0.8)
	var burns: bool = held[0][0].burn_t > 0.0
	var ins: Array = []
	for d in [2.9, 3.2]:
		held = await _field(o)
		K._throw_contraption(0, D.spot, o - D.way * float(d), 1.0, true)
		f0 = K.rigs.told["flame"]
		await _wait(1.4, held)
		ins.append(K.rigs.told["flame"] > f0)
	h.picks.erase("contraptions")
	_says(whole.size() >= 8 and _is(whole.min(), fl, 0.8) and _is(pace, 4.0, 0.3) and burns and ins == [true, false], "FLAMES", "%.0f%% 4 times a second, up to 3 tiles, Burn" % fl, "%.1f, %.1f times a second; at 2.9 %s, at 3.2 %s; burning %s" % [whole.min() if not whole.is_empty() else 0.0, pace, ins[0], ins[1], burns])


## Her tree's own screen, at three stones: --only=tinkstones.
func _stones() -> void:
	_level(50)
	_take(["bombsaway", "assemblyline", "totem", "contraptions", "clustervials", "lightningrod"])
	M._touch.on = true
	var inv = M._inv
	inv.toggle()
	inv._page = "talents"
	for id in ["totem", "contraptions", "saddleguns"]:
		inv._tal.sel = id
		inv.queue_redraw()
		await M._wait(0.4)
		await M._snap("%s/stones_%s.png" % [dir, id])
	inv.toggle()

