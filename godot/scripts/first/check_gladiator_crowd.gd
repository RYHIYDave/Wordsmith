## THE CROWD ARMS HIM, every rule of it by itself (`--only=heroes6 --heroes6=1 --heroesfirst=gladiator --cls=gladiator --part=crowdarms [--arm=two] [--lines=favour,throw,net,trident,chain,words]`): a line a rule.
extends "res://scripts/check_heroes6.gd"


func _crowdarms() -> void:
	await _at("gladiator")
	_arm("two" if M._arg("arm") == "two" else "shield")
	K = h.kit
	_line(K.get("arena") != null and K.get_script().resource_path.ends_with("first/gladiator_kit.gd"), "his rules: %s" % K.get_script().resource_path)
	for q in (str(M._arg("lines")) if M._arg("lines") != "" else "feel,favour,throw,net,trident,chain,words").split(","):
		await call("_of_" + q)


## (here they never come near enough to strike: what they would have cost or won him is not what is asked)
func _foe(off: Vector2, life := 1.0e7):
	var m = super(off, life)
	m.def["range"] = 0.0
	return m


## The way off him that is open the farthest (a trident flies nine tiles), a unit, and how far.
func _open_way() -> Vector2:
	var best := Vector2(1, 0)
	var most := 0.0
	for a in 48:
		var u := Vector2.from_angle(a * TAU / 48.0)
		var d := 0.0
		while d < 12.0 and h.shot_clear(home.x + u.x * d, home.y + u.y * d):
			d += 0.25
		if d > most:
			most = d
			best = u
	print("HEROES6    open %.1f tiles that way" % most)
	return best


func _of_favour() -> void:
	await _fresh()
	K.last_with = -1
	var a = _foe(Vector2(1.7, 0))
	a.set_process(false)
	# (no blow of its own begins between two taps: a hit on one about to strike is a stylish one)
	a.h2 = null
	await _tap(a.world)
	print("HEROES6    after one: %s, last with %d, owed %s, since a roll %.1f, %s" % [K.favour, K.last_with, K.owed, K.since_roll, a.state])
	await _tap(a.world)
	_line(_near(K.favour, 2.0), "two taps running: favour %d" % K.favour)
	await _big(home + Vector2(3, 0), 1, 2.6)
	h.world = home
	var f: float = K.favour
	var b = _foe(Vector2(0, 1.7))
	b.set_process(false)
	b.h2 = null
	for m in M._monsters.list:
		if m != b:
			m.world = home + Vector2(-5, 0)
	await _tap(b.world)
	_line(_near(K.favour, f + 3.0), "a tap after his big move: %d more" % (K.favour - f))
	f = K.favour
	await _tap(b.world)
	_line(_near(K.favour, f + 1.0), "and the tap after that: %d more" % (K.favour - f))
	await _fresh()
	K.last_with = 0
	a = _foe(Vector2(1.7, 0))
	K._toasted = false
	await _hold(a.world, 0.7)
	await _tap(a.world)
	_line(_near(K.favour, K.full_at() / 3.0), "a salute, and the next hit: favour %.1f of %d" % [K.favour, K.full_at()])
	f = K.favour
	await _hold(a.world, 0.7)
	await _tap(a.world)
	_line(_near(K.favour, f + 3.0), "a second salute before a weapon came: %d more" % (K.favour - f))


## HIS TAP AS IT IS SEEN (`--lines=feel`): held down, then tapped twice a second. From the tap to the blow; the harm in the picture it lands in; the three pictures of each cut all shown, one after the other; nothing
## between two blows goes back, is left out by more than it must be, or starts for home.
func _of_feel() -> void:
	for beat in [0.0, 0.5]:
		await _fresh()
		await _go(1.2)
		h.unhurt = true
		var a = _foe(Vector2(1.7, 0))
		a.set_process(false)
		h._turn(Vector2(1, 0))
		var S := {"t": 0.0, "was": a.life, "first": -1.0, "at": [], "seen": [], "next": 0.0, "lands": []}
		await _go(0.05)
		await _go(5.0, func() -> void:
			var dt: float = M.get_process_delta_time()
			S["t"] += dt
			var shown := "%s %d" % [h.first.now.get("name", "?"), int(h.first.now.get("i", -1))]
			(S["seen"] as Array).append(shown)
			if a.life < float(S["was"]) - 0.5:
				S["was"] = a.life
				if float(S["first"]) < 0.0:
					S["first"] = float(S["t"])
				(S["at"] as Array).append(shown)
				(S["lands"] as Array).append((S["seen"] as Array).size() - 1)
			# (a thumb is down for a tenth of a second)
			if beat == 0.0 or float(S["t"]) >= float(S["next"]):
				h.auto_attack = true
				if beat > 0.0 and float(S["t"]) >= float(S["next"]) + 0.1:
					S["next"] = float(S["next"]) + beat)
		h.auto_attack = false
		var how := "held" if beat == 0.0 else "tapped each half second"
		var seen: Array = S["seen"]
		if M._arg("told") == "1":
			print("SEEN %s %s" % [how, ",".join(seen)])
		_line(float(S["first"]) > 0.0 and float(S["first"]) <= 0.21, "%s: from the tap to the blow %.2f s" % [how, S["first"]])
		_line((S["at"] as Array).all(func(q): return str(q).ends_with(" 8")) and (S["at"] as Array).size() >= 4, "%s: the harm is done in %s" % [how, S["at"]])
		var cut := 0
		for l in S["lands"]:
			# (the game holds the picture of the blow for a moment)
			var on: int = l
			while on < seen.size() and seen[on] == seen[l]:
				on += 1
			if l > 0 and on < seen.size() and str(seen[l - 1]).ends_with(" 7") and str(seen[on]).ends_with(" 9"):
				cut += 1
		_line(cut >= (S["lands"] as Array).size() - 1, "%s: of %d blows %d with the picture before and the one after" % [how, (S["lands"] as Array).size(), cut])
		# (along the round of four, in pictures: what he is in)
		var place := func(q: String) -> float:
			var b := int(q.get_slice(" ", 0).trim_prefix("tap").left(1)) - 1
			var at_ := 0.0
			for k in b:
				at_ += K._long(k)
			return at_ + int(q.get_slice(" ", 1))
		var round_: float = K._long(0) + K._long(1) + K._long(2) + K._long(3)
		var most := 0.0
		var odd := []
		for i in range(int((S["lands"] as Array)[0]) + 1, int((S["lands"] as Array)[-1]) + 1):
			if not str(seen[i]).begins_with("tap") or "home" in str(seen[i]):
				odd.append(seen[i])
				continue
			var d := fposmod(place.call(seen[i]) - place.call(seen[i - 1]), round_)
			if d > round_ * 0.5:
				odd.append("%s after %s" % [seen[i], seen[i - 1]])
			else:
				most = maxf(most, d)
		_line(odd.is_empty(), "%s: from blow to blow he goes on, %.0f pictures at most in one; %s" % [how, most, "nothing back, nothing home" if odd.is_empty() else str(odd.slice(0, 6))])


## He stands, runs, strikes: what he is thrown, how long it takes, how he takes it; and that it takes nothing from him.
func _of_throw() -> void:
	await _fresh()
	h.unhurt = true
	K.N = K.N.duplicate()
	K.N["cost"] = 0.0
	var ring: Array = []
	for i in 9:
		K.arena = ""
		K.favour = K.full_at()
		await _go(2.2)
		ring.append(K.arena)
	var same := 0
	for i in range(1, ring.size()):
		same += 1 if ring[i] == ring[i - 1] else 0
	_line(same == 0 and "" not in ring and ["net", "trident", "chain"].all(func(w): return w in ring), "nine throws as he stands: %s, never one twice running; %s" % [ring, K.throws.slice(-2)])
	# (one is enough: the favour goes on filling, and the next comes when this one is used)
	K.favour = K.full_at()
	await _go(1.6)
	var n: int = K.throws.size()
	_line(K.is_full() and K.coming.is_empty(), "he holds the %s: the favour stays full, nothing is thrown" % K.arena)
	_foe(Vector2(3, 0))
	await _hold(home + Vector2(3, 0), 2.6)
	_line(K.throws.size() == n + 1 and K.arena != "", "used: the next one is there, a %s, and the favour begins again at %d" % [K.arena, K.favour])
	# (in a run, round in a ring)
	for w in 4:
		await _fresh()
		K.arena = ""
		K.throws.clear()
		K.favour = K.full_at()
		var t := 0.0
		var went := 0.0
		var was: Vector2 = h.world
		while t < 2.6:
			h.auto_dir = Vector2.from_angle(t * 1.3 + w)
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			went += h.world.distance_to(was)
			was = h.world
		h.auto_dir = Vector2.ZERO
		_line(K.throws.size() == 1 and K.throws[0][2] == "run", "in a run: %s; he went %.1f tiles in %.1f s" % [K.throws, went, t])
	# (as he strikes, on and on)
	for w in 3:
		await _fresh()
		K.arena = ""
		K.throws.clear()
		var a = _foe(Vector2(1.6, 0))
		var t := 0.0
		var u0: int = h.uses[0]
		while t < 5.0:
			h.touch_aim = {0: a.world}
			h.auto_attack = true
			if t > 0.9 + 0.35 * w and K.throws.is_empty() and K.coming.is_empty():
				K.favour = K.full_at()
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			h.world = home
		h.auto_attack = false
		_line(K.throws.size() >= 1 and K.throws[0][2] == "tap", "as he strikes: %s; %d blows in %.1f s" % [K.throws, h.uses[0] - u0, t])


## Till the net he has cast is down.
func _lands() -> void:
	for i in 60:
		if not K.nets.is_empty() and K.nets[-1]["down"]:
			return
		await M.get_tree().process_frame


func _of_net() -> void:
	await _fresh()
	var R: Dictionary = K.A["net"]
	var on = _foe(Vector2(4.5, 0))
	var by = _foe(Vector2(4.5, 2.0))
	var out = _foe(Vector2(4.5, -3.9))
	K.arena = "net"
	await _hold(on.world, 0.1)
	await _lands()
	var one := _share(on, 1)
	_line(_near(one, float(R["dmg"])) and _near(_share(by, 1), one) and _hit(out) == 0.0, "THE NET, 4.5 tiles off: %.0f%% to who stands under it, %.0f%% beside him, nothing to who is out of it" % [one * 100, _share(by, 1) * 100])
	var held := 0.0
	var life0: float = on.life
	while (on.stun_t > 0.0) and held < 5.0:
		if _near(held, 1.0, 0.02) and life0 == on.life:
			h.hit_monster(on, 0, 1.0, true)
		await M.get_tree().process_frame
		held += M.get_process_delta_time()
	_line(_near(held, float(R["secs"]), 0.05) and out.stun_t <= 0.0, "held for %.2f s" % held)
	_line(_near((life0 - on.life) / _one(0), 1.0 + float(R["more"])), "and struck meanwhile by a blow of 100%%: %.0f%%" % ((life0 - on.life) / _one(0) * 100))
	await _fresh()
	var boss = _foe(Vector2(4.0, 0))
	boss.boss = true
	boss.waits = false
	K.arena = "net"
	await _hold(boss.world, 0.1)
	await _lands()
	_line(boss.stun_t <= 0.0 and boss.still_t > 1.5 and _near(boss.still_k, float(R["slow"])), "a boss: not held, slowed by %.0f%% for %.1f s more" % [boss.still_k * 100, boss.still_t])
	# (never over him: thrown at who stands at his body, from each of the eight sides; and as he runs after it)
	var least := 99.0
	var caught := 0
	for k in 8:
		await _fresh()
		var u := Vector2.from_angle(k * TAU / 8.0)
		var close: Array = [_foe(u), _foe(u)]
		close[0].world = home + u * 0.8
		close[1].world = home + u.orthogonal() * 0.9
		K.arena = "net"
		await _hold(close[0].world, 0.1)
		await _lands()
		least = minf(least, K.nets[-1]["at"].distance_to(h.world) - float(K.nets[-1]["r"]))
		caught += close.filter(func(m): return _hit(m) > 0.0).size()
	_line(least > -0.01 and caught == 16, "thrown at two at his body, eight ways: its rim %.2f tiles before his feet at the nearest; %d of 16 caught" % [least, caught])
	await _fresh()
	var ahead = _foe(Vector2(3.0, 0))
	K.arena = "net"
	await _hold(ahead.world, 0.0)
	for i in 60:
		if not K.nets.is_empty():
			break
		await M.get_tree().process_frame
	while not K.nets[-1]["down"]:
		h.world += Vector2(0.12, 0.0)
		await M.get_tree().process_frame
	_line(K.nets[-1]["at"].distance_to(h.world) > float(K.nets[-1]["r"]) - 0.15 and _hit(ahead) > 0.0, "he runs after it: its middle %.2f tiles from him as it lands" % K.nets[-1]["at"].distance_to(h.world))


func _of_trident() -> void:
	await _fresh()
	var R: Dictionary = K.A["trident"]
	var u := _open_way()
	var v := u.orthogonal()
	var line: Array = [_foe(u * 2.0), _foe(u * 5.0 + v * 0.2), _foe(u * 8.3)]
	var side = _foe(u * 4.0 + v * 1.8)
	var far = _foe(u * 11.2)
	# (put where it is meant to stand: _foe sets everybody on the middle of a free tile, up to a tile and more nearer, where the tip still reaches its body)
	far.world = home + u * 10.9
	K.arena = "trident"
	print("HEROES6    they stand %s off the line, %s along it" % [line.map(func(m): return snappedf((m.world - home).dot(v), 0.1)), line.map(func(m): return snappedf((m.world - home).dot(u), 0.1))])
	await _hold(home + u * 3.0, 0.75)
	_line(line.all(func(m): return _near(_share(m, 1), float(R["dmg"]))) and _hit(side) == 0.0 and _hit(far) == 0.0, "THE TRIDENT: %s%% to the three in its way, out to 8.3 tiles; nothing beside it, nothing at %.1f" % [line.map(func(m): return roundi(_share(m, 1) * 100)), far.world.distance_to(home)])
	_line(line[2].stun_t > 0.0 and line[0].stun_t <= 0.0 and line[1].stun_t <= 0.0, "the last of them is pinned, %.1f s more; the others are not" % line[2].stun_t)


func _of_chain() -> void:
	await _fresh()
	var R: Dictionary = K.A["chain"]
	var ring: Array = [[0, 4.6], [-70, 3.5], [75, 3.5], [40, 2.0]].map(func(q): return _foe(Vector2.from_angle(deg_to_rad(q[0])) * q[1]))
	var back = _foe(Vector2(-2.5, 0))
	var far = _foe(Vector2(6.5, 0.4))
	var stood: Vector2 = back.world
	K.arena = "chain"
	await _hold(home + Vector2(4, 0), 1.1)
	_line(ring.all(func(m): return _near(_share(m, 1), float(R["dmg"]))) and _hit(back) == 0.0 and _hit(far) == 0.0, "THE CHAIN: %s%% to the four in the half round before him out to 5 tiles; nothing behind him, nothing at 6.5" % [ring.map(func(m): return roundi(_share(m, 1) * 100))])
	_line(ring.all(func(m): return m.world.distance_to(h.world) - m.r < 1.3) and back.world.distance_to(stood) < 0.1, "and hauled in: they stand %s tiles from him" % [ring.map(func(m): return snappedf(m.world.distance_to(h.world) - m.r, 0.1))])
	await _fresh()
	var boss = _foe(Vector2(4.0, 0))
	boss.boss = true
	# (awake, and kept so: one that waits for him to come near is harmed by nobody, not by the hand either)
	var awake := func() -> void:
		if is_instance_valid(boss):
			boss.waits = false
	M.get_tree().process_frame.connect(awake)
	awake.call()
	K.arena = "chain"
	await _hold(boss.world, 0.5)
	print("HEROES6    lashes %s, using %s, he faces %s" % [K.lashes.map(func(q): return [q["way"], q["t"], q["had"].size()]), K.using, h.face])
	await _go(0.5)
	h.hit_monster(boss, 1, 1.0, true)
	print("HEROES6    waits %s, hit by hand %.0f" % [boss.waits, _hit(boss)])
	print("HEROES6    the boss: %.1f tiles off, r %.1f, seen %s, glances %s" % [boss.world.distance_to(h.world), boss.r, h.monsters.friend_sees(h.world, boss), boss.glances(h.world)])
	_line(_hit(boss) > 0.0 and boss.world.distance_to(home) > 3.8, "a boss is struck, %.0f%%, and stays where he is: %.1f tiles" % [_share(boss, 1) * 100, boss.world.distance_to(home)])
	M.get_tree().process_frame.disconnect(awake)
	# (a roll in the wind-up: nothing is lost)
	await _fresh()
	K.arena = "chain"
	await _press(1, home + Vector2(3, 0))
	h.auto_whirl = false
	await _go(0.15)
	h.auto_roll = home + Vector2(0, 3)
	await _go(0.8)
	_line(K.arena == "chain" and K.lashes.is_empty(), "rolled out of the wind-up: he still has the %s" % K.arena)


## Every weapon with every word, in front of his hold and behind it.
func _of_words() -> void:
	for w in ["net", "trident", "chain"]:
		for q in [["fire", "frost"], ["lightning", "poison"], ["twin", "twin"], ["swift", "heavy"], ["power", "volatile"], ["guarding", "leech"], ["charging", "echo"], ["finisher", "lasting"]]:
			await _fresh()
			for side in [h.loadout.front, h.loadout.behind]:
				if side[1].is_empty():
					side[1].append(null)
			h.loadout.front[1][0] = q[0] if Words.data()["words"].has(q[0]) else null
			h.loadout.behind[1][0] = q[1] if Words.data()["words"].has(q[1]) else null
			h.loadout.refresh()
			var a = _foe(Vector2(2.6, 0))
			var b = _foe(Vector2(3.4, 0.5))
			h.life = h.max_life * 0.6
			K.arena = w
			await _hold(a.world, 2.0)
			var s := (_hit(a) + _hit(b)) / _one(1)
			_line(s > 2.0 * float(K.A[w]["dmg"]) * 0.7, "%s, %s in front and %s behind: %.0f%% to two" % [w, h.loadout.front[1][0], h.loadout.behind[1][0], s * 100])
