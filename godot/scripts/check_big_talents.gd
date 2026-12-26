## THE TALENTS WITH SWIPE AND HOLD ON, CHECKED (big_talents.gd; `--only=bigtalents --swipeholdall=1 --shots=<dir>`; `--of=<class>`): each stone that turns a big move, and each talent
## that speaks of the roll or the big move now, does what its card says; no card speaks of an old swipe move. A line a step (TALENT nn OK or WRONG).
extends "res://scripts/check_big_moves.gd"

const Big := preload("res://scripts/big_talents.gd")
const FreeWords := preload("res://scripts/free_roll_words.gd")  # (THE ROLL IS FREE: his words of 26 Dec; the bigger moves themselves are looked at by check_free_roll.gd)
const ROW := [Vector2(2.0, 0.1), Vector2(3.0, -0.2), Vector2(4.0, 0.2)]


func _t(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("TALENT %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func made_with(cls: String, ids: Array, spots: Array, hold: float, look := "") -> Array:
	await ready(cls, ids)
	taps = maxf(1.0, h.avg_hit(0, 1.0))
	crowd(spots)
	h.aim_hold.start(Vector2(1, 0), "test")
	h.aim_hold.aim(Vector2(1, 0), 0.3)
	await _run(0.1)
	await till(hold)
	if look != "":
		await snap()
	h.aim_hold.let_go()
	for i in 6:
		await _run(0.1)
		if look != "":
			await snap()
	await _run(0.6)
	h.aim_hold.clear()
	return lost()


func roll_with(cls: String, ids: Array, spots: Array = []) -> void:
	await ready(cls, ids)
	crowd(spots)
	h.auto_roll = h.world + Vector2(3, 0)
	await _run(0.5)


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	var of: PackedStringArray = M._arg("of").split(",") if M._arg("of") != "" else PackedStringArray(["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler", "demon"])
	for cls in of:
		var old := []
		for t in Talents.tree(cls)["talents"]:
			for w in ["Warp ", "a Warp", "Blast Jump", "Smoke Step", "Shoulder Charge", "Trap holds", "flying blow", "Flying ", "jump's", "dodging jump", "SWIPE:"]:
				# (the free roll gives the Mage her Warp back in name and deed)
				if FreeWords.ON and cls == "mage" and w in ["Warp ", "a Warp"]:
					continue
				if str(t["text"]).contains(w):
					old.append([t["id"], w])
		# (her clockwork dragons on, aimed.gd TINK_DRAGONS: no card of hers speaks of a rocket)
		if cls == "tinkerer":
			for t in Talents.tree(cls)["talents"]:
				var said: String = str(t["name"]) + ": " + str(t["text"])
				if t["id"] in ["bigcluster", "bombsaway"]:
					print("CARD ", said)
				if FreeWords.ON and t["id"] == "rollbomb":
					continue
				if Aimed.dragons() and said.to_lower().contains("rocket"):
					old.append([t["id"], "rocket"])
		_t(old.is_empty(), "%s: no card speaks of an old swipe move %s" % [cls, str(old) if not old.is_empty() else ""])
		_t(Talents.tree(cls)["talents"].any(func(x): return str(x["id"]).begins_with("big")) , "%s: his big move's stone is in the tree" % cls)
		await call("_" + cls)
		lay("talents_" + cls)
	print("TALENTS DONE %d of %d OK%s" % [n - bad.size(), n, "" if bad.is_empty() else ", wrong: %s" % str(bad)])


func _warrior() -> void:
	var l := await made_with("warrior", ["greatsword", "sweepingcut", "bigskewer"], ROW, 1.75, "x")
	_t(foes_[0].world.distance_to(h.world) < 2.2 and l[0] > l[1] + 1.5, "Skewer: the first carried to where he stops and slammed (%s; %.1f tiles from him)" % [str(l), foes_[0].world.distance_to(h.world)])
	l = await made_with("warrior", ["greatsword", "sweepingcut", "drilledleap", "footwork"], ROW, 1.75)
	var was: float = h._lunge_cd
	h.killed(foes_[0])
	_t(absf(was - h._lunge_cd - 1.0) < 0.05, "Footwork: a kill, a second nearer (%.1f, %.1f); Drilled Lunge %s" % [was, h._lunge_cd, str(l)])
	await made_with("warrior", ["battleaxe", "rend", "redmist", "headlong"], ROW, 0.9)
	was = h.kit.cd[2]
	h.killed(foes_[0])
	_t(absf(was - h.kit.cd[2] - 1.0) < 0.05, "Headlong the same (%.1f, %.1f)" % [was, h.kit.cd[2]])
	await ready("warrior", ["warhammer", "heavyhead", "bulldozer"])
	crowd([Vector2(1.6, 0.0)])
	h.aim_hold.start(Vector2(1, 0), "test")
	await _run(0.6)
	h.aim_hold.let_go()
	await _run(0.15)
	_t(foes_[0].stun_t > 0.0, "Bulldozer: stunned where he stops (%.1f)" % foes_[0].stun_t)


func _ranger() -> void:
	var l := await made_with("ranger", ["fleet", "windrunner", "quickdraw", "bigbarrage"], ROW, 2.45, "x")
	_t(h.big.made == 1 and l.reduce(func(a, b): return a + b, 0.0) > 5.0, "Barrage: arrow on arrow (%s)" % str(l))
	await roll_with("ranger", ["fleet", "windrunner", "evasive", "quickdraw", "longshot", "lightstep", "huntersmark", "widetraps", "minefield"])
	_t(h.kit.traps.size() == 3, "Light Step and Minefield: the roll leaves 3 traps (%d)" % h.kit.traps.size())
	if FreeWords.ON:
		await _run(0.4)
		var stood: float = h.dodge_chance()
		h.auto_dir = Vector2(1, 0)
		await _run(0.3)
		var ran: float = h.dodge_chance()
		h.auto_dir = Vector2.ZERO
		await _run(0.3)
		_t(stood < 0.4 and ran >= 0.4 and h.dodge_chance() < 0.4, "Evasive: standing %.2f, running %.2f, standing again %.2f" % [stood, ran, h.dodge_chance()])
		return
	_t(h.evasive_t > 0.0, "Evasive after the plain roll (%.1f s)" % h.evasive_t)
	h.killed(M._monsters.list[0])
	_t(h.roll.cd <= 0.0, "Windrunner: a kill, the roll ready")


func _mage() -> void:
	var l := await made_with("mage", ["charged", "forking", "bigprism"], [Vector2(2.0, 0.0), Vector2(4.4, 1.05), Vector2(4.4, -1.05), Vector2(4.6, 0.0)], 1.5, "x")
	_t(l.all(func(x): return x > 0.5), "Prism: past the first it splits in 3 (%s)" % str(l))
	var g0: int = h.wakes.list.size()
	await roll_with("mage", ["kindling", "searing", "aura", "flamewarp", "stormwarp", "frostwarp"], [Vector2(0.8, 0.8), Vector2(3.4, 0.6)])
	_t(h.wakes.list.size() > g0 and foes_[0].freeze_immune > 0.0 and foes_[1].shock_t > 0.0, "the roll: Flame Trail's fire (%d), Frost Step's ice, Storm Step's lightning" % (h.wakes.list.size() - g0))


func _maw(cls: String, ids: Array) -> void:
	await ready(cls, ids)
	crowd([Vector2(4.8, 2.2), Vector2(4.8, -2.2)])
	h.aim_hold.start(Vector2(1, 0), "test")
	h.aim_hold.aim(Vector2(1, 0), 0.6)
	await _run(1.4)
	var at: Vector2 = h.big.spot()
	var near_ := foes_.map(func(m): return snappedf(m.world.distance_to(at), 0.1))
	h.aim_hold.let_go()
	await _run(0.6)
	h.aim_hold.clear()
	_t(near_.all(func(x): return x < 1.4), "The Maw: dragged to its middle from 2.2 tiles (%s)" % str(near_))


func _warlock() -> void:
	await _maw("warlock", ["hunger", "bigmaw"])
	var n0: int = M._monsters.decoys.size()
	await roll_with("warlock", ["branded", "hexchain", "phantomstep"])
	_t(M._monsters.decoys.size() == n0 + 1, "Phantom Step: the roll leaves his shadow")


func _demon() -> void:
	if not Talents.tree("demon").has("talents") or h == null:
		return
	await _maw("demon", ["dmpursuit", "dmfan", "bigmaw"])
	await ready("demon", ["dmpursuit"])
	crowd([Vector2(1.5, 0.0)])
	h.kit._light(foes_[0])
	h.kit.charges[2] = 0
	h.kit.cd[2] = 10.0
	h.auto_roll = h.world + Vector2(3, 0)
	await _run(0.4)
	if FreeWords.ON:
		_t(h.roll.last_kind == "shadow" and h.roll.waits.has("shadow") and float(h.roll.waits["shadow"][0]) < 2.8, "Shadow Step: through one that burns already, a second less to wait (%s)" % str(h.roll.waits))
		return
	_t(h.kit.cd[2] < 8.9, "Hot Pursuit: rolled through one that burns, a second nearer (%.1f after 0.4 s)" % h.kit.cd[2])


func _tinkerer() -> void:
	await ready("tinkerer", ["bombsaway", "bigcluster"])
	taps = maxf(1.0, h.avg_hit(0, 1.0))
	crowd([Vector2(3.0, 0.0)])
	h.aim_hold.start(Vector2(1, 0), "test")
	await _run(0.45)
	h.aim_hold.let_go()
	# (THE CLOCKWORK DRAGONS on, tinkerer_dragons.gd: the small ones are dragons too, in their own list; and what he loses is told blow by blow)
	if "dragons" in h.big:
		var most := 0
		var blows: Array = []
		var had: float = lost()[0]
		var t := 0.0
		while t < 1.9:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			most = maxi(most, h.big.dragons.filter(func(q): return q.get("bit_of", false)).size())
			if lost()[0] > had + 0.01:
				blows.append([snappedf(t, 0.01), snappedf(lost()[0] - had, 0.01)])
				had = lost()[0]
		_t(most == 3 and blows.size() == 2 and blows[1][0] - blows[0][0] < 0.3 and blows[1][1] < blows[0][1] * 0.5, "Cluster Rockets: %d small dragons out of it; Bombs Away: a second bomb ([when, taps] %s)" % [most, str(blows)])
		await _smoke_too()
		return
	await _run(0.65)
	var small: int = h.big.rockets.filter(func(q): return q["small"]).size()
	await _run(0.8)
	_t(small == 3 and lost()[0] > 1.9, "Cluster Rockets: %d small ones out of it; Bombs Away: a second bomb (%s)" % [small, str(lost())])
	await _smoke_too()


func _smoke_too() -> void:
	# (with her turrets on, On the March stands in its place: tinkerer_turrets.gd)
	if h.kit.TK.TINK_TURRETS:
		return
	await roll_with("tinkerer", ["bombsaway", "smokescreen"])
	_t(h.wakes.patch_at("smoke", h.world) != null, "Smoke Screen: the roll leaves smoke")


func _brawler() -> void:
	var l := await made_with("brawler", ["vswitchkick", "bigkicks"], [Vector2(1.2, 0.0), Vector2(1.2, 0.9), Vector2(1.4, -0.8)], 1.5, "x")
	_t(l.all(func(x): return x > 1.0), "Hundred Kicks: a wider arc, the axe kick at the end (%s)" % str(l))
	l = await made_with("brawler", ["vstiffjab", "vlauncher", "vmomentum"], [Vector2(1.1, 0.0), Vector2(1.3, 0.5)], 0.5)
	_t(h.kit.r5_primed, "Momentum: its last blow makes the next hit the third")
	await roll_with("brawler", ["vlightfeet", "vfirestarter"])
	if FreeWords.ON:
		await _run(0.2)
		_t(h.kit.r5_primed and h.roll.last_kind == "jump", "Light Feet: the roll is his Jump (%s); Fire Starter: the next hit the third" % h.roll.last_kind)
	else:
		_t(h.kit.r5_primed and absf(h.roll.full - 1.0) < 0.02, "Light Feet: the roll in %.2f s; Fire Starter: the next hit the third" % h.roll.full)
	h.kit.r5_primed = false
	await ready("brawler", ["vstoke"])
	crowd([Vector2(1.0, 0.0)])
	h.kit.charges[2] = 0
	h.kit.cd[2] = 12.0
	h.auto_dir = Vector2.ZERO
	h._turn(Vector2(1, 0))
	h.kit.r5_primed = true
	h.kit._press("tap")
	await _run(0.9)
	_t(h.kit.cd[2] < 10.4, "Stoke: the third hit of a combo, a second nearer (%.1f of 12 after 0.9 s)" % h.kit.cd[2])
