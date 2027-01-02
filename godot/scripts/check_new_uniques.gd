## THE UNIQUES OF THE ASSASSIN, THE SPELLSLINGER AND THE CLERIC, HELD TO WHAT THEIR CARDS SAY (heroes/new_uniques.gd):
##   --only=newuniques --newuniques=1 --cls=<assassin|spellslinger|cleric> --part=urules     each piece's rule, each number on its card, by itself
##   --part=finds        they drop for him and for nobody else, their pictures are there, a save with one worn opens again
##   --part=ustrength --levels=30,50 --worn=<id or rare:slot,...>   a minute at one and a minute in a crowd of ten; tools/new_uniques_strength.py runs them and makes the table
extends "res://scripts/check_heroes6.gd"

const NU := preload("res://scripts/heroes/new_uniques.gd")


func _piece(id: String, floor_n := 20) -> Dictionary:
	var all: Array = M.loot.unique_pieces(id).filter(func(it): return int(it["floor"]) == floor_n)
	return all[0].duplicate(true) if not all.is_empty() else {}


func _place(id: String) -> String:
	return "ring1" if NU.ALL[id][2] == "ring" else str(NU.ALL[id][2])


## He wears `ids` and nothing else of his own; `tal`: these talents.
func _wear(ids: Array, tal: Array = []) -> void:
	for s in M.loot.EQUIP:
		if s != "mainhand":
			M.loot.gear[s] = null
	M.loot.gear["mainhand"] = M.loot._starters[h.cls].duplicate(true)
	for id in ids:
		M.loot.gear[_place(id)] = _piece(id)
	h.talents = tal.duplicate()
	M.loot.derive()
	h.talents_changed()
	K = h.kit
	await _fresh()
	h.unhurt = true
	await _go(0.1)


## (the floor's own, who come by themselves, are sent away: only who is set here stands here)
func _go(secs: float, each := Callable()) -> void:
	await super(secs, func() -> void:
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m) and not m.dead and m.speed > 0.0 and not m.has_meta("mine"):
				M._monsters.list.erase(m)
				m.queue_free()
		if each.is_valid():
			each.call())


func _urules() -> void:
	await _at(M._arg("cls"), 6)
	for id in NU.of(h.cls):
		await _wear([id])
		_line(h.uniques.wears(id), "%s is worn and works" % NU.ALL[id][0])
		await call("_u_" + id)


# =====================================================================================================================
# THE ASSASSIN

func _u_aspatience() -> void:
	var a = _foe(Vector2(1.5, 0))
	await _go(0.8)
	_line(h.unseen == null or not h.unseen.on(), "after 0.8 s he is seen yet")
	await _go(0.4)
	_line(h.unseen != null and h.unseen.lost(a) and K.own_u.ready_, "after 1.2 s nobody sees him")
	await _go(2.0)
	_line(h.unseen.lost(a), "standing 2 s more, still not")
	h.auto_dir = Vector2(-1, 0)
	await _go(1.5)
	_line(h.unseen.lost(a), "1.5 s on his feet, still not")
	await _go(0.9)
	_line(not h.unseen.lost(a) and K.own_u.ready_, "2.4 s on his feet he is seen; the stab is ready yet")
	h.auto_dir = Vector2.ZERO
	h.world = a.world - Vector2(1.5, 0)
	await _tap(a.world, 0.15)
	_line(_near(_share(a, 0), K.own_u.N["first"]) and K.marks_on(a) == 8, "the stab: %.0f%%, %d marks" % [_share(a, 0) * 100, K.marks_on(a)])
	var was: float = _share(a, 0)
	await _tap(a.world, 0.4)
	_line(_near(_share(a, 0) - was, 1.0), "the next: %.0f%%" % ((_share(a, 0) - was) * 100))


func _u_ascloak() -> void:
	var a = _foe(Vector2(2, 0))
	var b = M._monsters.call_up(kind, M._free_near(home + Vector2(-2, 1.5)), 900, Vector2(1, 0))
	b.max_life = 1e7
	b.life = 1e7
	b.state = "chase"
	b.set_meta("mine", true)
	var from: Vector2 = h.world
	await _hold(a.world, 0.3)
	_line(not K.own_u.cloak.is_empty() and (K.own_u.cloak["at"] as Vector2).distance_to(from) < 0.1, "the cloak stands where he stood")
	_line(K.own_u.takes(b) and _near(K.more_to(b), 1.0 + K.own_u.N["fooled"]), "one near goes for the cloak, and takes %.0f%% of his blows" % (K.more_to(b) * 100))
	await _go(2.4)
	_line(K.marks_on(b) >= 3, "it struck the cloak: %d marks on it" % K.marks_on(b))
	await _go(0.6)
	_line(K.own_u.cloak.is_empty(), "after 3.3 s the cloak is gone")
	await _hold(a.world, 0.4)
	_line(K.own_u.cloak.is_empty(), "another Deathblow 3.5 s after the first leaves none")
	await _go(2.5)
	await _hold(a.world, 0.4)
	_line(not K.own_u.cloak.is_empty(), "one 6.5 s after it does")


func _u_asslow() -> void:
	var a = _foe(Vector2(1.5, 0))
	K.mark(a, 4)
	await _go(5.05)
	_line(_near(_share(a, 0), 20.0 * K.own_u.N["bleed"], 0.12), "four marks for 5 s: %.0f%%" % (_share(a, 0) * 100))
	await _go(6.5)
	_line(K.marks_on(a) == 4, "after 11.5 s they are on it yet")
	await _go(1.0)
	_line(K.marks_on(a) == 0, "after 12.5 s they are not")


func _u_assheaths() -> void:
	var a = _foe(Vector2(4, 0))
	await _big(a.world, 1, 0.5)
	_line(K.bigs == 0 or K.knives.is_empty(), "with none loaded no knife flies")
	_clear()
	for q in 3:
		var b = _foe(Vector2(1.5, 0), 5.0)
		K.mark(b, 1)
		await _hold(b.world, 0.7)
	_line(K.own_u.loaded == 9, "three killed by Deathblow: %d loaded" % K.own_u.loaded)
	_clear()
	await _go(0.2)
	a = _foe(Vector2(4, 0))
	var n0: int = K.own_u.loaded
	K.hold_for = 0.3
	await _press(2, a.world)
	var most_ := [0]
	await _go(0.9, func() -> void: most_[0] = maxi(most_[0], K.knives.size()))
	_line(n0 == 9 and most_[0] == 9 and K.own_u.loaded == 0, "let go after 0.3 s: %d knives" % most_[0])
	await _go(1.5)
	_line(K.charges[2] == 1, "and no wait after it")
	K.own_u.loaded = 20
	K.own_u.loaded = mini(K.own_u.loaded, K.own_u.most_knives())
	_line(K.own_u.loaded == 9, "nine at most")


func _u_asshears() -> void:
	var a = _foe(Vector2(1.5, 0))
	var b = _foe(Vector2(-2.6, 0.6))
	var c = _foe(Vector2(-4.9, -0.6))
	b.world = home + Vector2(-2.6, 0.6)
	K.mark(b, 5)
	K.mark(c, 5)
	for q in 3:
		await _tap(a.world, 0.05)
	_line(_hit(b) <= 0.0, "three stabs pay nothing")
	await _tap(a.world, 0.3)
	_line(_near(_share(b, 0), 5.0 * K.own_u.N["shears"]) and K.marks_on(b) == 0, "the 4th: five marks on one %.1f m off: %.0f%%" % [b.world.distance_to(h.world), _share(b, 0) * 100])
	_line(_hit(c) <= 0.0 and K.marks_on(c) == 5, "one 4.9 m off keeps its own")
	_line(_near(_share(a, 0), 4.0 + 4 * K.own_u.N["shears"]), "and the one he stabs: %.0f%%" % (_share(a, 0) * 100))


func _u_asbreath() -> void:
	var a = _foe(Vector2(1.5, 0))
	await _go(1.1)
	await _tap(a.world, 0.2)
	_line(_near(_share(a, 0), 4.0) and K.marks_on(a) == 4, "after 1.1 s: %.0f%%, %d marks" % [_share(a, 0) * 100, K.marks_on(a)])
	var was: float = _share(a, 0)
	await _tap(a.world, 0.2)
	_line(_near(_share(a, 0) - was, 1.0), "the next at once: %.0f%%" % ((_share(a, 0) - was) * 100))


func _u_asmask() -> void:
	var a = _foe(Vector2(3.5, 0))
	a.state = "chase"
	K.mark(a, 2)
	_line(not K.own_u.takes(a), "two marks: it sees him")
	K.mark(a, 1)
	_line(K.own_u.takes(a), "three, 3.5 m off: it does not")
	h.world = a.world - Vector2(1.1, 0)
	_line(not K.own_u.takes(a), "1.1 m off: it does")


func _u_asink() -> void:
	var a = _foe(Vector2(1.5, 0.3))
	await _roll(home + Vector2(3, 0), 0.5)
	_line(K.own_u.strips.size() == 1, "his roll leaves a strip %.1f m long" % (K.own_u.strips[0]["a"] as Vector2).distance_to(K.own_u.strips[0]["b"]) if not K.own_u.strips.is_empty() else "no strip")
	h.world = home + Vector2(5, 0)
	await _go(2.8)
	_line(K.marks_on(a) == 3, "3.3 s in it: %d marks" % K.marks_on(a))
	await _go(2.0)
	_line(K.own_u.strips.is_empty(), "after 5.3 s it is gone")


# =====================================================================================================================
# THE SPELLSLINGER

## Shots of Quickdraw at `a` till `n` have gone.
func _shots(a, n_: int) -> void:
	for q in n_:
		await _tap(a.world, 0.45)


func _u_sssingle() -> void:
	var a = _foe(Vector2(4, 0))
	_line(K.most() == 1 and K.loaded == 1, "one shot in his wands")
	await _shots(a, 1)
	_line(_near(_share(a, 0), K.own_u.N["single"]) and K.reload_t > 0.5, "it deals %.0f%%, and he reloads" % (_share(a, 0) * 100))
	await _go(1.6)
	_line(K.loaded == 1, "and has it again")
	await _wear(["sssingle"], ["ssload", "ssseven"])
	_line(K.most() == 2, "Seventh Shot: two")


func _u_ssbeat() -> void:
	var a = _foe(Vector2(4, 0))
	await _shots(a, 6)
	while K.reload_t > 0.15:
		await M.get_tree().process_frame
	await _press(0, a.world)
	h.auto_attack = false
	await _go(0.05)
	_line(K.reload_t <= 0.0 and K.own_u.count["beats"] == 1 and K.own_u.hot >= 5, "a TAP 0.15 s before its end: the reload is over, %d shots harder" % K.own_u.hot)
	await _go(0.5)
	var got := _share(a, 0)
	K.own_u.hot = 6
	K.loaded = 6
	K.reload_t = 0.0
	await _shots(a, 6)
	got = _share(a, 0) - got
	_line(_near(got, 6.0 * (1.0 + K.own_u.N["beat_more"])), "the six of them: %.0f%% (without it 600%%)" % (got * 100))
	# too early
	while K.reload_t > 0.8:
		await M.get_tree().process_frame
	await _press(0, a.world)
	h.auto_attack = false
	while K.reload_t > 0.12:
		await M.get_tree().process_frame
	await _press(0, a.world)
	h.auto_attack = false
	_line(K.own_u.count["missed"] == 1 and K.own_u.count["beats"] == 1, "a TAP too early: it runs on, and a second TAP does not mend it")


func _u_ssfist() -> void:
	var a = _foe(Vector2(2, 0))
	var b = _foe(Vector2(3, 1.5))
	var c = _foe(Vector2(5.5, 0))
	var d = _foe(Vector2(-2, 0))
	await _hold(a.world, 0.6)
	_line(_near(_share(a, 0), 6.0 * K.own_u.N["fist"]) and _near(_share(b, 0), 6.0 * K.own_u.N["fist"]), "six shots in one: %.0f%% and %.0f%% to those before him" % [_share(a, 0) * 100, _share(b, 0) * 100])
	_line(_hit(c) <= 0.0 and _hit(d) <= 0.0, "nothing to one 5.5 m off, nor behind him")
	_line(K.reload_t > 0.0, "then he reloads")


func _u_sscarousel() -> void:
	var a = _foe(Vector2(2, 0))
	await _hold(a.world, 0.4)
	_line(K.own_u.lights.size() == 6, "%d lights go round him" % K.own_u.lights.size())
	await _go(6.2)
	var each: float = float(K.own_u.N["ring_secs"]) / float(K.own_u.N["round"]) * 6.0 * float(K.own_u.N["ring"])
	_line(K.own_u.lights.is_empty() and _near(_share(a, 0), each, 0.25), "one standing in their way all the while: %.0f%% (%d touches)" % [_share(a, 0) * 100, K.own_u.count["ring"]])


func _u_ssbank() -> void:
	# (up to the nearest wall)
	var best := Vector2.ZERO
	var bd := 99.0
	for k in 32:
		var u := Vector2.from_angle(k * TAU / 32.0)
		var d := 0.0
		while d < 14.0 and h.shot_clear(home.x + u.x * d, home.y + u.y * d):
			d += 0.25
		if d < bd:
			bd = d
			best = u
	h.world = home + best * maxf(0.0, bd - 2.0)
	# (somebody three or four metres off whom a wall can show him)
	var spot: Vector2 = M._free_near(h.world - best * 1.0 + best.orthogonal() * 3.0)
	var most_w := 0
	for k in 90:
		var p: Vector2 = M._free_near(h.world + Vector2.from_angle(k * 2.4) * (2.5 + (k % 5) * 0.8))
		var w: int = K.own_u._follow(h.world, K.own_u.best_way_to(h.world, p), {"world": p, "r": 0.3}) if p.distance_to(h.world) > 2.0 and M._monsters.sees(h.world, p) else 0
		if w > most_w:
			most_w = w
			spot = p
	var a = M._monsters.call_up(kind, spot, 900, h.world - spot)
	a.max_life = 1e7
	a.life = 1e7
	a.speed = 0.0
	a.state = "recover"
	a._t = 1e9
	a._cd = 1e9
	a.def = a.def.duplicate()
	for k in ["armor", "resist"]:
		if a.def.has(k):
			a.def[k] = 0 if not a.def[k] is Dictionary else {}
	var t0 := Time.get_ticks_usec()
	var u: Vector2 = K.own_u.best_way(h.world, (a.world - h.world).normalized())
	var took := (Time.get_ticks_usec() - t0) / 1000.0
	var n_: int = K.own_u._follow(h.world, u, a)
	_line(n_ >= 1, "by a wall he finds a way off %d walls (found in %.1f ms)" % [n_, took])
	var way_ := []
	await _tap(a.world, 0.0)
	await _go(2.2, func() -> void:
		for p in K.shots:
			way_.append("%.2f,%.2f>%.2f,%.2f b%s" % [p["x"], p["y"], p["vx"] / 22.0, p["vy"] / 22.0, p.get("flats", 0)]))
	print("WAY from %s goes %s to %s: %s" % [h.world, u, a.world, way_.slice(0, 30)])
	_line(_near(_share(a, 0), 0.8 * pow(1.0 + K.own_u.N["bank"], n_), 0.2), "the shot: %.0f%%" % (_share(a, 0) * 100))


func _u_ssband() -> void:
	var l: Array = []
	for q in 3:
		l.append(_foe(Vector2(3 + q * 0.9, 0), 2.0))
	var z = _foe(Vector2(6.5, 0))
	await _hold(l[0].world, 2.0)
	_line(K.own_u.count["again"] == 3 and l.all(func(m): return not is_instance_valid(m) or m.dead), "three killed by it, %d shots more" % K.own_u.count["again"])
	_line(_near(_share(z, 0), 6 * 0.7, 0.2), "the one behind them has six of the nine: %.0f%%" % (_share(z, 0) * 100))


func _u_ssduster() -> void:
	K.hold_for = 1.5
	await _press(2, home + Vector2(4, 0))
	await _go(0.8)
	var near := {"pos": h.world + Vector2(5, 0), "dir": Vector2(-1, 0), "speed": 1.0, "left": 9.0, "r": 0.2, "hit": false, "dmg": 5.0, "by": {"el": "phys", "words": [], "half": {}}}
	var far := near.duplicate()
	far["pos"] = h.world + Vector2(7.5, 0)
	var A: Array = M._monsters._arrows
	A.append(near)
	A.append(far)
	K.own_u._shoots_down()
	_line(near["hit"] and not far["hit"], "an arrow 5 m off is shot down, one 7.5 m off is not yet")
	A.erase(near)
	A.erase(far)
	await _go(1.2)


func _u_ssbrim() -> void:
	for q in 3:
		h.uniques.dodged()
	_line(K.loaded == 9, "three hits dodged: %d shots" % K.loaded)
	for q in 9:
		h.uniques.dodged()
	_line(K.loaded == 12, "twelve at most")
	K.loaded = 1
	K._empty()
	h.uniques.dodged()
	await _go(1.6)
	_line(K.loaded == 7, "dodged while he reloads: %d after it" % K.loaded)


# =====================================================================================================================
# THE CLERIC

func _blow_at_her(dmg: float, from: Vector2) -> void:
	h.hurt_by(dmg, "phys", [], {}, null, from)


func _wards(on: bool) -> void:
	K.hold_auto = on
	if on:
		await _press(1, h.world + Vector2(3, 0))
		h.auto_whirl = false


func _u_clreck() -> void:
	h.unhurt = false
	var a = _foe(Vector2(1.4, 0))
	await _wards(true)
	await _go(0.4)
	var d: float = h.max_life * 0.1
	_blow_at_her(d, h.world + Vector2(2, 0))
	_blow_at_her(d, h.world + Vector2(2, 0))
	_line(_near(K.own_u.ball, d * 2.0, 0.1), "two blows stopped: %.0f in the ball" % K.own_u.ball)
	await _wards(false)
	await _go(0.9)
	_line(_near(_hit(a), 0.6 * _one(0) + d, 0.1), "the ward's burst as ever: %.0f%%" % (_share(a, 0) * 100))
	h.unhurt = true
	var was := _hit(a)
	for q in 2:
		await _tap(a.world, 0.7)
	_line(_near((_hit(a) - was) / _one(0), 2.0), "the first two blows as ever: %.0f%%" % ((_hit(a) - was) / _one(0) * 100))
	was = _hit(a)
	await _tap(a.world, 0.9)
	_line(_near(_hit(a) - was, 1.7 * _one(0) + K.own_u.N["reck"] * d * 2.0, 0.1) and K.own_u.ball == 0.0, "the third: %.0f besides its 170%%" % (_hit(a) - was - 1.7 * _one(0)))


func _u_clcomet() -> void:
	var a = _foe(Vector2(2.0, 0))
	for q in 3:
		await _tap(a.world, 0.05)
	while not K.attack.is_empty():
		await M.get_tree().process_frame
	_line(K.own_u.comet > 3.0, "after the third the ball is out")
	var b = _foe(h.world - home + Vector2(-2.0, 0))
	var was := _hit(b)
	var left: float = K.own_u.comet
	await _wards(true)
	await _go(left + 0.3)
	await _wards(false)
	var turns: float = left / float(K.own_u.N["turn"])
	_line(_near((_hit(b) - was) / _one(0), turns * 0.5, 0.2), "%.1f s on one behind her, her ward up: %.0f%%" % [left, (_hit(b) - was) / _one(0) * 100])
	_line(K.own_u.comet <= 0.0, "then it is back")


func _u_clheads() -> void:
	h.unhurt = false
	for q in 5:
		_blow_at_her(1.0, h.world + Vector2(2, 0))
	_line(K.own_u.heads.size() == 4, "five blows taken: %d balls more" % K.own_u.heads.size())
	h.unhurt = true
	var a = _foe(Vector2(1.7, 0))
	await _tap(a.world, 0.6)
	_line(_near(_share(a, 0), 1.1 * (1.0 + 4 * K.own_u.N["head"])), "the first blow: %.0f%%" % (_share(a, 0) * 100))
	M._monsters.take_off(a)
	await _go(8.0)
	_line(K.own_u.heads.is_empty(), "after 8 s they are gone (%s, blows %d)" % [K.own_u.heads, K.own_u.count["heads"]])


func _u_clmarch() -> void:
	var a = _foe(Vector2(4.6, 0))
	var from: Vector2 = h.world
	await _tap(a.world, 0.7)
	_line(h.world.distance_to(from) > 2.5 and _hit(a) > 0.0, "one blow carries her %.1f m to one 4.6 m off, and hits" % h.world.distance_to(from))
	for q in 6:
		await _tap(a.world, 0.02)
	_line(_near(K.own_u.pace_k(), 1.0 + K.own_u.N["most"], 0.02), "in a row: %.0f%% faster" % ((K.own_u.pace_k() - 1.0) * 100))
	await _go(2.3)
	_line(K.own_u.pace_k() == 1.0, "2.3 s without a hit: as ever")


func _u_clbrittle() -> void:
	h.unhurt = false
	var a = _foe(Vector2(-5, 0))
	await _wards(true)
	await _go(0.4)
	var all: float = K.holds_most()
	_blow_at_her(all * 0.6, h.world + Vector2(2, 0))
	_blow_at_her(all * 0.6, h.world + Vector2(2, 0))
	await _go(0.6)
	await _wards(false)
	_line(_near(_hit(a), all * K.own_u.N["shard"], 0.1), "the ward broken: %.0f to one 5 m behind her (it had stopped %.0f)" % [_hit(a), all])
	h.unhurt = true


func _u_clverdict() -> void:
	h.unhurt = false
	K.charges[2] = 0
	K.cd[2] = 10.0
	K.full[2] = 15.0
	await _wards(true)
	await _go(0.4)
	var was: float = K.cd[2]
	for q in 3:
		_blow_at_her(1.0, h.world + Vector2(2, 0))
	_line(_near(was - K.cd[2], 3.0, 0.02), "three blows stopped: %.1f s sooner" % (was - K.cd[2]))
	await _wards(false)
	h.unhurt = true


# =====================================================================================================================
# HOW STRONG (one enemy, and a crowd, a minute each)

const SECS := 60.0
var _done := 0.0
var _blows := 0


## A good rare of floor 20 for slot `s`: of ten of his kind the third best by what it gives to his blow.
func _rare(s: String) -> Dictionary:
	var R: Dictionary = M.loot.full_rares(20)
	# (of his own kind, out of whichever list it lies in)
	var all: Array = (R.get(s, []) as Array).duplicate()
	if s == "mainhand":
		for q in R:
			if str(q).begins_with("mainhand:"):
				all.append_array((R[q] as Array).filter(func(it): return str(it.get("kind", "")) == M.loot.own_kind()))
	var worth := func(it) -> float:
		var v := 1.0
		for m in it.get("mods", []):
			match str(m[0]):
				"dmgPct": v *= 1.0 + float(m[1]) / 100.0
				"atkSpeed": v *= 1.0 + float(m[1]) / 100.0
				"critChance": v *= 1.0 + float(m[1]) / 200.0
				"dex", "str", "int": v *= 1.0 + float(m[1]) / 200.0
		return v
	if all.is_empty():
		all = (M.loot._lists_at(20)[2] as Array).filter(func(it): return str(it.get("slot", "")) == s and int(it.get("ilvl", 0)) >= 18)
	all.sort_custom(func(a, b): return worth.call(a) > worth.call(b))
	return (all[int(all.size() * 0.3)] as Dictionary).duplicate(true) if not all.is_empty() else {}


func _ustrength() -> void:
	var c := str(M._arg("cls"))
	await _at(c, 4)
	# (`--corner=1`: not on the most open ground but two or three tiles from two walls, where BANK SHOT has them)
	if M._arg("corner") == "1":
		for k in 900:
			var p: Vector2 = home + Vector2.from_angle(k * 2.4) * 0.5 * sqrt(float(k))
			var d := []
			for a in 4:
				var u := Vector2.from_angle(a * PI / 2.0)
				var f := 0.0
				while f < 9.0 and h.shot_clear(p.x + u.x * f, p.y + u.y * f):
					f += 0.25
				d.append(f)
			if h._clear(p.x, p.y) and minf(d[0], d[2]) > 1.9 and minf(d[0], d[2]) < 3.1 and minf(d[1], d[3]) > 1.9 and minf(d[1], d[3]) < 3.1:
				home = p
				print("CORNER %s, walls %s" % [p, d])
				break
	# (each asked for alone: a piece by its id, or the good rare of a slot, `rare:<slot>`; the table is made of the MINUTE lines: tools/new_uniques_strength.py)
	for lv in (str(M._arg("levels")) if M._arg("levels") != "" else "30").split(","):
		for id in str(M._arg("worn")).split(","):
			var slot: String = id.get_slice(":", 1) if id.begins_with("rare:") else str(NU.ALL[id][2])
			for many in ([1, 10] if M._arg("many") == "" else [int(M._arg("many"))]):
				await _minute_of(c, int(lv), {slot: _rare(slot) if id.begins_with("rare:") else _piece(id)}, many, id)


## A minute of hero `c` at level `lv` with `gear` and rares else: [harm a second, blows that came at him].
func _minute_of(c: String, lv: int, gear: Dictionary, many: int, _name: String) -> Array:
	seed(77 + int(M._arg("seed")))
	var t0_ := Time.get_ticks_msec()
	for s in M.loot.EQUIP:
		var of: String = str(s).trim_suffix("1").trim_suffix("2")
		M.loot.gear[s] = null if s == "offhand" else _rare(of)
		if M.loot.gear[s] is Dictionary and (M.loot.gear[s] as Dictionary).is_empty():
			M.loot.gear[s] = null
	for s in gear:
		M.loot.gear[s] = gear[s]
	M.loot.level = lv
	print("IN HAND ", M.loot.gear["mainhand"]["name"] if M.loot.gear["mainhand"] != null else "-", " ", M.loot.gear["mainhand"].get("kind") if M.loot.gear["mainhand"] != null else "", " ", M.loot.gear["mainhand"].get("mods") if M.loot.gear["mainhand"] != null else "")
	h.talents = []
	for p in 20:
		for t in Talents.tree(c)["talents"]:
			if Talents.take_problem(c, lv, h.talents, t["id"]) == "":
				h.talents.append(t["id"])
	M.loot.derive()
	h.talents_changed()
	h.loadout.set_level(lv, true)
	K = h.kit
	_clear()
	await M.get_tree().process_frame
	h.unhurt = true
	h.blow_log = []
	_done = 0.0
	_blows = 0
	# (they strike at him only where the piece lives of it, `--wild=1`: else what they do to his feet is chance that hides what the piece does)
	var calm: bool = M._arg("wild") != "1"
	var life: float = h.avg_hit(0, 1.0) * (1e6 if many == 1 else 7.0)
	var t := 0.0
	var mine: Array = []
	var was := {}
	while t < SECS:
		var dt: float = M.get_process_delta_time()
		t += dt
		for m in mine.duplicate():
			if not is_instance_valid(m) or m.dead or m.life <= 0.0:
				_done += float(was.get(m.get_instance_id() if is_instance_valid(m) else 0, 0.0))
				if is_instance_valid(m):
					was.erase(m.get_instance_id())
				mine.erase(m)
			else:
				_done += maxf(0.0, float(was[m.get_instance_id()]) - m.life)
				was[m.get_instance_id()] = m.life
		while mine.size() < many:
			var a := randf() * TAU
			var m = M._monsters.call_up(kind, M._free_near(h.world + Vector2.from_angle(a) * (randf_range(3.0, 6.0) if many > 1 else 2.0)), 900, Vector2(1, 0))
			m.xp = 0
			m.max_life = life
			m.life = life
			m.state = "chase"
			if not calm:
				# (a blow as on a floor of the hero's own level: 7% of his life)
				m.dmg_min = h.max_life * 0.07
				m.dmg_max = m.dmg_min
			if calm:
				m._cd = 1e9
				if many == 1:
					m.speed = 0.0
			mine.append(m)
			was[m.get_instance_id()] = life
		for m in mine:
			if calm and is_instance_valid(m):
				m._cd = 1e9
		# (nobody else comes)
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m) and not mine.has(m) and not m.dead:
				M._monsters.list.erase(m)
				m.queue_free()
		if h.world.distance_to(home) > 9.0:
			h.world = home
		h.mana = h.max_mana
		call("_plays_" + c, mine, dt, many, t)
		if M._arg("trace") == "1" and int(t * 30.0) % 30 == 0:
			print("TRACE %.1f att %s move %s stood %.1f hid %s marks %s near %.1f kills %d bigs %d loaded %s big %s" % [t, K.attack.get("skill", "-"), K.move.get("kind", "-"), K.own_u.stood if K.own_u != null and "stood" in K.own_u else -1.0, h.unseen != null and h.unseen.on(), K.marks.size(), _nearest(mine).world.distance_to(h.world), K.chains.size() if "chains" in K else 0, K.bigs, K.own_u.get("loaded") if K.own_u != null else 0, h.big.st if h.big != null else ""])
		await M.get_tree().process_frame
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_dir = Vector2.ZERO
	print("MINUTE %s lv %d %s %d: %.0f a second, blows %d, hit %.0f at %.2f, own %s, real %.0f s" % [c, lv, _name, many, _done / SECS, h.blow_log.size(), h.avg_hit(0, 1.0), float(h.loadout.r(0)["rate"]), K.own_u.count if K.get("own_u") != null else {}, (Time.get_ticks_msec() - t0_) / 1000.0])
	return [_done / SECS, h.blow_log.size() if h.blow_log is Array else 0]


func _nearest(mine: Array):
	var best = null
	for m in mine:
		if is_instance_valid(m) and not m.dead and (best == null or m.world.distance_to(h.world) < best.world.distance_to(h.world)):
			best = m
	return best


func _w(id: String) -> bool:
	return h.uniques.wears(id)


## The hand that plays the Assassin: stabs the nearest; Deathblow at full marks (at once where his piece asks for it); his big move as it is ready; with PATIENCE and HELD BREATH he waits for them.
func _plays_assassin(mine: Array, _dt: float, many: int, _t_: float) -> void:
	var m = _nearest(mine)
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_dir = Vector2.ZERO
	if m == null or K.roll_busy() or h.roll != null and h.roll.busy():
		return
	var most_marks := 0
	var of = m
	for o in mine:
		if is_instance_valid(o) and K.marks_on(o) > most_marks and o.world.distance_to(h.world) < 4.8 and M._monsters.friend_sees(h.world, o):
			most_marks = K.marks_on(o)
			of = o
	var free: bool = K.attack.is_empty() and K.windup.is_empty() and K.move.is_empty()
	if not free or K.holding():
		return
	var big_ok: bool = K.charges[2] > 0 and m.world.distance_to(h.world) < 5.0
	if _w("assheaths"):
		big_ok = K.own_u != null and K.own_u.loaded >= 9 - 4 * int(many == 1)
	if big_ok:
		K.hold_for = 0.15 if _w("assheaths") else 2.45
		h.auto_lunge = m.world
		return
	# (so many marks that they are worth a Deathblow: full, or enough to go from one to the next)
	var want := 8 if many == 1 else 3
	if _w("asshears"):
		want = 99 if many == 1 else 7
	if _w("asslow") and many > 1:
		want = 99
	if most_marks >= want:
		h.touch_aim = {1: of.world}
		h.auto_whirl = true
		return
	# (PATIENCE, HELD BREATH: at one enemy he waits for it each time; in a crowd he goes on)
	if many == 1 and (_w("aspatience") and K.own_u != null and not K.own_u.ready_ or _w("asbreath") and K.own_u != null and not K.own_u.all_four()):
		return
	if m.world.distance_to(h.world) > 2.3 + m.r:
		h.auto_dir = (m.world - h.world).normalized()
		return
	h.touch_aim = {0: m.world}
	h.auto_attack = true


## The Spellslinger's: shoots the nearest, steps back from who is close, Scattershot at many (or whenever his piece lives of it), the Dance among three; ON THE BEAT he hits two beats of three.
var _beat_luck := 0
func _plays_spellslinger(mine: Array, _dt: float, many: int, _t_: float) -> void:
	var m = _nearest(mine)
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_dir = Vector2.ZERO
	if m == null or K.roll_busy() or K.holding():
		return
	var d: float = m.world.distance_to(h.world)
	var lives: bool = _w("ssfist") or _w("sscarousel") or _w("ssband")
	if K.reload_t > 0.0:
		if _w("ssbeat") and K.reload_t < 0.14 and not K.own_u._tapped and _beat_luck % 3 < 2:
			h.auto_attack = true
		elif _w("ssbeat") and K.own_u._tapped or K.reload_t < 0.03:
			pass
		if d < 1.6:
			h.auto_dir = (h.world - m.world).normalized()
		return
	if K.loaded == K.most() and K.since_full < 0.05:
		_beat_luck += 1
	if not K.attack.is_empty():
		return
	if K.charges[2] > 0 and d < 4.0:
		K.hold_for = 3.2
		h.auto_lunge = m.world
		return
	if K.charges[1] > 0 and (K.loaded >= K.most() - 1 and (lives or many > 1) or _w("sssingle") and false) and d < (3.4 if _w("ssfist") else 7.0):
		h.touch_aim = {1: m.world}
		h.auto_whirl = true
		return
	h.touch_aim = {0: m.world}
	h.auto_attack = true


## The Cleric's: three blows and again; her ward when somebody is about to strike her and she has done her third (RECKONING, IRON VERDICT, BRITTLE LIGHT: as often as it is ready); Judgement as it is ready.
var _ward_for := 0.0
func _plays_cleric(mine: Array, dt: float, _many: int, _t_: float) -> void:
	var m = _nearest(mine)
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_dir = Vector2.ZERO
	if m == null or K.roll_busy() or K.holding():
		return
	var d: float = m.world.distance_to(h.world) - m.r
	if K.warding():
		_ward_for -= dt
		h.touch_aim = {1: m.world}
		K.hold_auto = _ward_for > 0.0
		return
	K.hold_auto = false
	if not K.attack.is_empty():
		return
	if d > 2.0 and not (_w("clmarch") and d < 4.5):
		h.auto_dir = (m.world - h.world).normalized()
		return
	if K.charges[2] > 0 and (K.own_u == null or K.own_u.comet <= 0.0):
		K.hold_for = 1.65
		h.auto_lunge = m.world
		return
	# (RECKONING: her ward before the third blow; after it else. COMET CHAIN: while the ball is out)
	if K.charges[1] > 0 and (M._arg("ward") == "1" and (K.blow == 1 if _w("clreck") else K.blow == 2) or K.own_u != null and K.own_u.comet > 0.0):
		_ward_for = 4.2 if _w("clbrittle") else 2.4
		K.hold_auto = true
		h.touch_aim = {1: m.world}
		h.auto_whirl = true
		return
	h.touch_aim = {0: m.world}
	h.auto_attack = true


# =====================================================================================================================
# THEY ARE FOUND, AND KEPT

func _finds() -> void:
	var c := str(M._arg("cls"))
	await _at(c, 6)
	var L = M.loot
	var got := {}
	for q in 3000:
		var it = L.make_pool_unique()
		if it != null:
			got[str(it["unique"])] = int(got.get(str(it["unique"]), 0)) + 1
	_line(NU.of(c).all(func(id): return got.has(id)), "all of his turn up in the pool: %s" % str(NU.of(c).map(func(id): return got.get(id, 0))))
	_line(NU.ALL.keys().all(func(id): return NU.of(c).has(id) or not got.has(id)), "and none of another hero's")
	for id in NU.of(c):
		var it: Dictionary = _piece(id)
		_line(L.pics.has(it["icon"]) and int(it["rarity"]) == 3 and it["does"].size() > 0 and not preload("res://scripts/items_anew.gd").large(it["icon"]).is_empty(), "%s: %s, %s, %s" % [it["name"], it["base"], it["implicit"], it["lines"]])
	M.set_class("warrior", false)
	var other := 0
	for q in 2000:
		var it = L.make_pool_unique()
		if it != null and NU.ALL.has(str(it["unique"])):
			other += 1
	_line(other == 0, "the Warrior finds none of them")
	await _at(c, 6)
	for id in NU.of(c):
		M.loot.gear[_place(id)] = _piece(id)
	M.loot.derive()
	var s = JSON.parse_string(JSON.stringify(Save.run_of(M)))
	if s is Dictionary and not s.is_empty():
		Save.restore_run(M, s)
		_line(NU.of(c).any(func(id): return h.uniques.wears(id)), "a save with them worn opens with them worn")


# =====================================================================================================================
# THE GLADIATOR (gladiator_own.gd)

func _given(what: String) -> void:
	K.coming = {}
	K.catching = {}
	K.nets.clear()
	K.spears.clear()
	K.arena = what
	K.favour = 0.0


func _u_glold() -> void:
	var what := {}
	for q in 8:
		K.arena = ""
		K.coming = {}
		K.favour = K.full_at()
		await _go(0.1)
		what[str(K.coming.get("what", "none"))] = 1
	_line(what.keys() == ["trident"], "eight times full: the crowd threw %s" % str(what.keys()))
	_given("trident")
	var a = _foe(Vector2(5, 0))
	await _hold(a.world, 0.8)
	_line(K.spears.size() == 1 and K.spears[0]["st"] == "stuck" and K.arena == "" and _near(_share(a, 1), 3.0), "thrown, it stands in him: %.0f%%" % (_share(a, 1) * 100))
	await _go(6.2)
	_line(K.spears.size() == 1, "7 s after yet")
	h.world = a.world - Vector2(1.9 + a.r, 0)
	await _go(0.1)
	_line(K.arena == "", "1.9 m off he has it not")
	h.world = a.world - Vector2(1.3, 0)
	await _go(0.1)
	_line(K.arena == "trident" and K.spears.is_empty(), "1.3 m off he has it again")
	h.world = home
	await _hold(a.world, 0.3)
	await _go(8.6)
	_line(K.spears.is_empty() and K.arena == "", "not fetched, it is gone after 8 s")


func _u_glhaul() -> void:
	_given("net")
	var a = _foe(Vector2(3.5, 0.3))
	var b = _foe(Vector2(3.9, -0.6))
	var big = _foe(Vector2(4.6, 0.8))
	big.r = 0.7
	a.r = 0.4
	b.r = 0.4
	var big_at: Vector2 = big.world
	await _hold(a.world, 0.75)
	_line(not K.own_u.haul.is_empty(), "the net is on its rope")
	var through := [0, 0, 0.0]
	var t0: float = K._clock
	var hit0: float = _share(big, 1)
	h.auto_dir = Vector2(-0.5, 1).normalized()
	await _go(2.2, func() -> void:
		if K.own_u.haul.is_empty():
			return
		for m in [a, b]:
			through[0] += int(m.world.distance_to(h.world) < m.r + h.RADIUS)
			through[1] += int(not M._monsters.clear(m.world.x, m.world.y, 0.2, false))
		through[2] = maxf(through[2], (K.own_u.haul["at"] as Vector2).distance_to(h.world)))
	h.auto_dir = Vector2.ZERO
	_line(through[0] == 0 and through[1] == 0, "none of them through him (%d) or in a wall (%d)" % [through[0], through[1]])
	_line(through[2] < 3.3 and K.own_u.count["dragged"] > 3.0, "the rope never longer than %.2f m; dragged %.1f m" % [through[2], K.own_u.count["dragged"]])
	_line(big.world.distance_to(big_at) < 0.4 and _share(big, 1) > hit0 + 1.0, "the large one stands where it stood (%.2f m), and is hurt: %.0f%%" % [big.world.distance_to(big_at), (_share(big, 1) - hit0) * 100])
	await _go(5.4 - (K._clock - t0))
	_line(K.own_u.haul.is_empty() and _near(_share(a, 1), (0.8 + 10 * 0.4 * 1.5), 0.2), "after 5 s it lets go: %.0f%% in all (with the net's own, and its half more)" % (_share(a, 1) * 100))


func _u_gldeath() -> void:
	_given("chain")
	var a = _foe(Vector2(2.5, 0.4))
	var b = _foe(Vector2(2.5, -0.5))
	b.max_life = 3e7
	b.life = 3e7
	await _hold(a.world, 0.8)
	_line(not K.own_u.tie.is_empty() and is_same(K.own_u.tie["m"], b) and _near(K.more_to(b), 1.75, 0.02) and _near(K.more_to(a), 1.0), "the stronger is on the chain, and takes %.0f%%" % (K.more_to(b) * 100))
	b.speed = 0.0
	var far := [0.0]
	h.auto_dir = Vector2(-0.5, 1).normalized()
	await _go(1.8, func() -> void:
		if not K.own_u.tie.is_empty():
			far[0] = maxf(far[0], b.world.distance_to(h.world)))
	h.auto_dir = Vector2.ZERO
	_line(far[0] > 3.0 and far[0] < 4.25, "he goes: it is never farther than %.2f m" % far[0])
	await _go(6.0)
	_line(K.own_u.tie.is_empty(), "after 8 s it is loose")


func _u_gluproar() -> void:
	K.favour = K.full_at()
	await _go(1.5)
	_line(K.coming.is_empty() and K.arena == "" and K.is_full(), "full, nobody throws him a weapon")
	var a = _foe(Vector2(3, 0))
	var b = _foe(Vector2(-5.5, 1))
	var c = _foe(Vector2(7.5, 0))
	await _hold(a.world, 0.5)
	_line(not K.own_u.rains.is_empty() and K.favour < 1.0, "his hold calls them, and takes the favour")
	await _go(5.2)
	_line(K.own_u.count["spears"] >= 19 and K.own_u.count["spears"] <= 21 and _near(_share(a, 1) + _share(b, 1), 16.0), "%d spears, %.0f%% and %.0f%%" % [K.own_u.count["spears"], _share(a, 1) * 100, _share(b, 1) * 100])
	_line(_hit(c) <= 0.0, "none at one 7.5 m off")


func _u_gllaurel() -> void:
	var a = _foe(Vector2(1.5, 0))
	a._cd = 1e9
	await _go(1.2)
	K.favour = 0.0
	K.last_with = 0
	await _tap(a.world, 0.3)
	_line(_near(K.favour, K.style_n()), "a plain tap wins %.0f" % K.favour)
	h.unhurt = true
	h.hurt_by(5.0, "phys", [], {}, a, Vector2.INF, true)
	K.favour = 0.0
	await _go(1.0, func() -> void:
		a._cd = 1e9)
	K.last_with = 0
	K.owed = 0.0
	K._past = false
	await _tap(a.world, 0.3)
	_line(_near(K.favour, 1.0), "struck, it wins %.0f" % K.favour)
	await _go(4.0)
	K.favour = 0.0
	await _tap(a.world, 0.3)
	_line(_near(K.favour, K.style_n()), "5 s on, %.0f again" % K.favour)


func _u_glsand() -> void:
	var a = _foe(Vector2(1.8, 0))
	var b = _foe(Vector2(4.5, 0))
	a._cd = 1e9
	await _roll(home + Vector2(0, 2), 0.05)
	_line(K.own_u.sandy(a) and not K.own_u.sandy(b), "sand in the eyes of one 1.8 m off, not 4.5 m")
	var n := 0
	for q in 1000:
		n += int(K.own_u.misses(a))
	a.boss = true
	var nb := 0
	for q in 1000:
		nb += int(K.own_u.misses(a))
	a.boss = false
	_line(absi(n - 500) < 60 and absi(nb - 250) < 60, "of 1000 blows %d miss, a boss's %d" % [n, nb])
	_line(K.own_u.stylish([a]) and not K.own_u.stylish([b]), "his hits on it are stylish")
	await _go(2.2)
	_line(not K.own_u.sandy(a) and not K.own_u.misses(a), "2 s on it sees again")


func _u_glsash() -> void:
	_given("trident")
	h.unhurt = false
	h.life = 5.0
	h.barrier = 0.0
	h._invuln = 0.0
	h.hurt_by(1e5, "phys", [], {}, null, Vector2.INF, true)
	_line(h.alive and _near(h.life / h.max_life, 0.3) and K.arena == "", "a blow of 100000 breaks the trident, and he has %.0f%% of his life" % (h.life / h.max_life * 100))
	h.unhurt = true


## The Gladiator's hand: strikes the nearest, his hold as soon as he has one of theirs, his big move as it is ready; OLD FAVOURITE: he fetches it; HEAVY HAUL: he goes round with them now and then.
func _plays_gladiator(mine: Array, _dt: float, many: int, _t_: float) -> void:
	var m = _nearest(mine)
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_dir = Vector2.ZERO
	if m == null or K.roll_busy() or K.holding() or not K.heads.is_empty() or not K.windup.is_empty():
		return
	var d: float = m.world.distance_to(h.world) - m.r
	if K.attack.is_empty():
		if (K.arena != "" or _w("gluproar") and K.is_full()) and d < (3.4 if K.arena == "chain" else 5.0):
			h.touch_aim = {1: m.world}
			h.auto_whirl = true
			return
		if K.charges[2] > 0 and d < 5.0:
			K.hold_for = 2.45
			h.auto_lunge = m.world
			return
		if _w("glsand") and h.roll != null and not h.roll.busy() and many > 1 and d < 1.4 and randf() < 0.02:
			h.auto_roll = h.world + (m.world - h.world).orthogonal().normalized() * 2.0
			return
		for q in K.spears:
			if _w("glold") and K.arena == "" and q["own"] and q["st"] == "stuck" and h.world.distance_to(q["at"]) > 1.4:
				h.auto_dir = ((q["at"] as Vector2) - h.world).normalized()
				return
	if d > 1.5:
		h.auto_dir = (m.world - h.world).normalized()
		return
	h.touch_aim = {0: m.world}
	h.auto_attack = true


# =====================================================================================================================
# THE CANNONEER (cannoneer_own.gd)

func _u_cabear() -> void:
	var a = _foe(Vector2(2.2, 0))
	K.hold_auto = true
	await _hold(a.world, 1.0)
	var from: Vector2 = h.world
	_line(not K.own_u.hug.is_empty() and K.kegs.is_empty() and _hit(a) <= 0.0, "kept down, the barrel is in his arms")
	h.auto_dir = Vector2(0, 1)
	await _go(0.4)
	h.auto_dir = Vector2.ZERO
	_line(h.world.distance_to(from) > 0.5, "he walks with it: %.1f m" % h.world.distance_to(from))
	var t0: float = K.own_u.hug.get("t", 0.0)
	h.world = a.world - Vector2(1.2, 0)
	K.hold_auto = false
	await _go(0.2)
	_line(_near(_share(a, 1), 1.0 + t0), "let go after %.1f s: %.0f%%" % [t0, _share(a, 1) * 100])
	await _go(2.0)
	K.charges[1] = 3
	K.hold_auto = true
	var was: float = _share(a, 1)
	await _hold(a.world, 3.8)
	K.hold_auto = false
	_line(_near(_share(a, 1) - was, 4.0), "kept for good it goes off after 3 s: %.0f%%" % ((_share(a, 1) - was) * 100))
	await _go(0.3)
	await _hold(a.world, 0.8)
	_line(K.kegs.size() == 1, "a mere tap sets it down")


func _u_caleaky() -> void:
	var a = _foe(Vector2(-2.2, 0.2))
	var b = _foe(Vector2(-2.2, 2.2))
	await _hold(home + Vector2(1, 0), 0.5)
	h.auto_dir = Vector2(-1, 0)
	await _go(1.2)
	h.auto_dir = Vector2.ZERO
	_line(K.own_u.trails.size() == 1 and float(K.own_u.trails[0]["long"]) > 2.5, "behind him %.1f m of powder" % float(K.own_u.trails[0]["long"]) if not K.own_u.trails.is_empty() else "no powder")
	a.speed = 0.0
	b.speed = 0.0
	a.world = K.own_u.trails[0]["pts"][13]
	b.world = a.world + Vector2(0, 2.0)
	var was: float = _share(a, 1)
	await _tap(h.world + Vector2(0, -4), 0.9)
	_line(_near(_share(a, 1) - was, 1.5) and _share(b, 1) <= 0.01, "his shot lights it: %.0f%% to one on it, %.0f%% to one 2 m beside" % [(_share(a, 1) - was) * 100, _share(b, 1) * 100])
	_line(K.kegs.is_empty(), "and the barrel goes up")


func _u_camouth() -> void:
	var a = _foe(Vector2(5, 0))
	await _hold(a.world, 0.6)
	_line(K.own_u.loaded > 0.0 and K.kegs.is_empty(), "the barrel is in the gun")
	await _tap(a.world, 1.0)
	_line(_near(_share(a, 1), 2.5) and K.own_u.loaded <= 0.0, "his shot sends it: %.0f%%" % (_share(a, 1) * 100))
	var was: float = _share(a, 1)
	await _tap(a.world, 1.0)
	_line(_near(_share(a, 1) - was, 0.9), "the next is a ball: %.0f%%" % ((_share(a, 1) - was) * 100))


func _u_caswivel() -> void:
	var a = _foe(Vector2(-1.6, 0.2))
	await _tap(home + Vector2(5, 0), 0.7)
	_line(_hit(a) <= 0.0, "the 1st shot: nothing")
	await _tap(home + Vector2(5, 0), 0.7)
	_line(_near(_share(a, 0) * float(K._def(0)["dmg"]), 2.0), "the 2nd: one behind him takes %.0f%%" % (_share(a, 0) * float(K._def(0)["dmg"]) * 100))


func _u_caghost() -> void:
	var U: Vector2 = K.own_u.ALONG
	var a = _foe(Vector2(4, 0))
	var b = _foe(Vector2(4, 0) + U * 5.0)
	var c = _foe(Vector2(4, 0) + K.own_u.ACROSS * 4.2)
	b.world = home + Vector2(4, 0) + U * 5.0
	c.world = home + Vector2(4, 0) + K.own_u.ACROSS * 4.2
	var from: Vector2 = h.world
	await _big(a.world, 3, 2.0)
	var one: float = _share(a, 2)
	_line(_near(one, 4.0) and _near(_share(b, 2), 4.0) and _share(c, 2) <= 0.01, "one in the middle %.0f%%, one 5 m along %.0f%%, one 4.2 m across %.0f%%" % [one * 100, _share(b, 2) * 100, _share(c, 2) * 100])
	_line(h.world.distance_to(from) < 0.4, "it throws him nowhere: %.1f m" % h.world.distance_to(from))


func _u_canine() -> void:
	var all := []
	for i in 5:
		var m = _foe(Vector2(1.6 + i * 1.3, 0))
		m.world = home + Vector2(1.6 + i * 1.3, 0)
		all.append(m)
	await _tap(home + Vector2(8, 0), 1.3)
	var s: Array = all.map(func(m): return snappedf(_share(m, 0), 0.01))
	_line(_near(s[1] / maxf(0.01, s[0]), 1.25, 0.1) and _near(s[4] / maxf(0.01, s[0]), 2.0, 0.1), "five in a row: %s" % str(s))


func _u_camatch() -> void:
	var a = _foe(Vector2(1.2, 0))
	await _hold(a.world, 0.5)
	await _go(4.0)
	_line(K.kegs.size() == 1 and _hit(a) <= 0.0, "4 s after it still stands")
	await _roll(home + Vector2(-3, 0), 0.5)
	_line(K.kegs.is_empty() and _near(_share(a, 1), 1.3), "his roll sets it off: %.0f%%" % (_share(a, 1) * 100))


func _u_cacoat() -> void:
	h.unhurt = true
	await _go(1.0)
	var was: float = h.barrier
	K._boom({"x": h.world.x + 2.0, "y": h.world.y, "frac": 1.0})
	await _go(0.1)
	_line(_near((h.barrier - was) / h.max_life, 0.08), "a blast 2 m off: %.1f%% of his life as Barrier" % ((h.barrier - was) / h.max_life * 100))
	K._boom({"x": h.world.x + 4.0, "y": h.world.y, "frac": 1.0})
	await _go(0.1)
	_line(_near((h.barrier - was) / h.max_life, 0.08), "one 4 m off: none")
	await _go(5.0)
	_line(absf(h.barrier - was) < 1.0, "after 5 s it is gone")


## The Cannoneer's hand: shoots, puts a barrel among them and shoots it, his big move as it is ready.
func _plays_cannoneer(mine: Array, _dt: float, many: int, t_: float) -> void:
	var m = _nearest(mine)
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_dir = Vector2.ZERO
	K.hold_auto = K.own_u != null and not K.own_u.hug.is_empty()
	if m == null or K.roll_busy() or K.holding():
		return
	var d: float = m.world.distance_to(h.world) - m.r
	if K.hold_auto:
		if d > 1.0:
			h.auto_dir = (m.world - h.world).normalized()
		return
	if not K.attack.is_empty() or not K.windup.is_empty():
		return
	if K.charges[2] > 0 and d < 7.0:
		K.hold_for = 1.75
		h.auto_lunge = m.world
		return
	if _w("camatch") and K.kegs.size() >= 3 and not h.roll.busy():
		h.auto_roll = h.world + (h.world - m.world).normalized() * 2.0
		return
	if d > (1.2 if many == 1 or _w("cabear") or _w("caswivel") else 2.0):
		h.auto_dir = (m.world - h.world).normalized()
		return
	if K.charges[1] > 0 and not (_w("camouth") and K.own_u != null and K.own_u.loaded > 0.0):
		K.hold_auto = _w("cabear")
		h.touch_aim = {1: m.world}
		h.auto_whirl = true
		return
	if _w("caleaky") and not K.own_u.trails.is_empty() and float(K.own_u.trails[-1]["lit"]) < 0.0 and float(K.own_u.trails[-1]["long"]) < 3.0 and many > 1:
		h.auto_dir = (m.world - h.world).orthogonal().normalized()
		return
	h.touch_aim = {0: m.world}
	h.auto_attack = true
