## THE SIX NEW HEROES, PLAYED (heroes/six.gd): `--only=heroes6 --heroes6=1 --cls=<id> --shots=<dir> --part=<...>`.
##   rules    (each by its own `--cls`) on floor 6, monsters set out by hand: every rule on his cards by itself, a line a rule
##   words    a word in front and behind of each of his three moves: nothing breaks, each does something
##   hands    his big move under a thumb, with one hand, on a pad's rules and by the key; the roll by a swipe
##   finds    of 600 finds his weapon; the shops; another hero's as ever; a piece turned back; his gear page
##   save     each saved, read back, another beside him; the switch off: he lies in the save as he was, his weapon in the stash what it was made of
##   select   the choice of heroes, at a phone's size: free, for sale, bought, saved; thirteen with the Warlock
##   own      a small bake made here, laid out as six_art.gd says, seen in the game with no code
##   stills   what he does, for us: a sheet a hero
##   film     twenty seconds of him on a floor (--floor=1 to 5) among its own monsters: frames in <dir>/film/, thirty a second
##   talents  each talent of his tree alone: what its card says and what the game does
##   hits     which of his pictures is shown as each blow does its harm, against the picture the blow is painted in (his bake's `hit`): within two of them
##   voices   each of the six in turn, his shout, his grunt, his line and his death asked for as the game asks (sfx.gd voice): which file was played, all of them his own
##   strength how strong he is, beside any other hero (check_heroes6_strength.gd)
extends RefCounted

const Six := preload("res://scripts/heroes/six.gd")
const Arms := preload("res://scripts/heroes/six_arms.gd")
const Art := preload("res://scripts/heroes/six_art.gd")
const Words := preload("res://scripts/words.gd")
const Save := preload("res://scripts/save.gd")
const Iso := preload("res://scripts/iso.gd")
const Talents := preload("res://scripts/talents.gd")

var M
var h
var K
var dir := ""
var n := 0
var bad: Array = []
var home := Vector2.ZERO
var kind := ""


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("HEROES6 %02d %s: %s" % [n, "OK" if ok else "WRONG", s])
	if not ok and h.blow_log is Array and not h.blow_log.is_empty():
		print("HEROES6    blows on him: ", h.blow_log.map(func(b): return [b["raw"], b["el"], b.get("blocked", false), b.get("by")]).slice(0, 4))


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	M.loot.taught = true
	if M._touch != null and str(M._arg("part")) != "hands":
		M._touch.set_process(false)
	var part := str(M._arg("part"))
	if part == "voices":
		await _heard_voices()
		return
	if part == "strength":
		await load("res://scripts/check_heroes6_strength.gd").new().run(main, hero, d)
		return
	# (a minute of the Gladiator, his rules before and after a change: first/check_gladiator_minute.gd)
	if part == "crowdarms" and not has_method("_crowdarms"):
		await load("res://scripts/first/check_gladiator_crowd.gd").new().run(main, hero, d)
		return
	if part in ["minute", "smear"] and not has_method("_minute"):
		await load("res://scripts/first/check_gladiator_minute.gd").new().run(main, hero, d)
		return
	# (one crowd of a floor's horde against one hero: check_six_crowd.gd)
	if part == "crowd":
		await load("res://scripts/check_six_crowd.gd").new().run(main, hero, d)
		return
	# (the same crowd, filmed: film_six_crowd.gd)
	if part == "crowdfilm":
		await load("res://scripts/film_six_crowd.gd").new().run(main, hero, d)
		return
	if has_method("_" + part):
		await call("_" + part)
	print("HEROES6 %s %s DONE: %d lines, %d WRONG %s" % [part, h.cls, n, bad.size(), str(bad) if not bad.is_empty() else ""])


# --- setting out ---

func _at(c: String, floor_n := 6) -> void:
	Save.restore_run(M, M.trial_run(Six.OF[c]["body"][4] if Six.OF.has(c) else c, floor_n))
	M.set_class(c, false)
	if Six.OF.has(c):
		M.loot.gear["mainhand"] = M.loot._starters[c].duplicate(true)
	M.loot.derive()
	h.loadout.set_level(M.loot.level, true)
	await M.go_to("floor%d" % floor_n, "start")
	await M._wait(0.2)
	K = h.kit
	M.trial = floor_n
	h.practice = false
	var best = null
	for r in M.map.rooms:
		if str(r["kind"]) != "boss" and (best == null or float(r["w"]) * float(r["h"]) > float(best["w"]) * float(best["h"])):
			best = r
	home = _open_place(best)
	# (no spikes under them: a trap takes a sixth of whoever stands on it, and that was once read as a blow)
	for t in M.find_children("*", "", true, false):
		if t.get_script() == preload("res://scripts/traps.gd"):
			t.set_process(false)
	if M.sight != null:
		M.sight.see_all()
	_clear()


## The most open spot of the floor: nothing in the way of a body within 6 tiles, or as near to that as there is.
func _open_place(_r) -> Vector2:
	var most := -1
	var out := Vector2.ZERO
	for r in M.map.rooms:
		if str(r["kind"]) == "boss":
			continue
		for x in range(1, int(r["w"]), 2):
			for y in range(1, int(r["h"]), 2):
				var p := Vector2(float(r["x"]) + x, float(r["y"]) + y)
				var k := 0
				for a in 16:
					for d in 13:
						var q := p + Vector2.from_angle(a * TAU / 16.0) * d * 0.5
						if not h._clear(q.x, q.y):
							break
						k += 1
				if k > most:
					most = k
					out = p
	print("HEROES6 the place: %d of 208 round it open" % most)
	return out


## Everybody gone, he in the middle, all of his fresh.
func _clear() -> void:
	if kind == "":
		var by := {}
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and not m.boss and not m.elite and M._monsters._plain.has(m.kind) and not bool(m.def.get("ranged", false)):
				by[m.kind] = int(by.get(m.kind, 0)) + 1
		for k in by:
			if str(M._arg("kind")) == k or (str(M._arg("kind")) == "" and (kind == "" or by[k] > by[kind])):
				kind = k
		print("HEROES6 the kind: %s of %s" % [kind, by])
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.queue_free()
	M._monsters.list.clear()
	if M.wakes != null:
		M.wakes.list.clear()
	h.world = home
	h._place()
	h.face = Vector2(1, 0)
	h.life = h.max_life
	h.mana = h.max_mana
	h._invuln = 0.0
	h.held = 0.0
	h.frozen_t = 0.0
	h.auto_dir = Vector2.ZERO
	if K != null:
		K.clear()
		K.swing_t = 0.0
		K.blow = -1
		K.since_roll = 99.0
		if K.get("favour") != null:
			K.favour = 0.0
		if K.get("loaded") != null:
			K.reload_t = 0.0
			K.loaded = K.most()
		for i in 3:
			K.charges[i] = K.max_charges[i]
			K.cd[i] = 0.0
		if h.roll != null:
			h.roll.stop()
		if h.big != null:
			h.big.stop()
			h.aim_hold.clear()


## A monster of the floor's plainest kind at `off` from him, held where it is; `life` of its own.
func _foe(off: Vector2, life := 1.0e7):
	var spot: Vector2 = M._free_near(home + off)
	var m = M._monsters.call_up(kind, spot, 900, h.world - spot)
	m.xp = 0
	m.max_life = life
	m.life = life
	m.speed = 0.0
	m.state = "recover"
	m._t = 1e9
	m._cd = 1e9
	m.def = m.def.duplicate()
	for k in ["armor", "resist"]:
		if m.def.has(k):
			m.def[k] = 0 if not m.def[k] is Dictionary else {}
	return m


func _hit(m) -> float:
	return m.max_life - m.life if is_instance_valid(m) else -1.0


## What 100% of attack damage by move `i` is now, on the average.
func _one(i: int) -> float:
	return h.avg_hit(i, 1.0) / float(K._def(i)["dmg"])


func _share(m, i: int) -> float:
	return _hit(m) / _one(i)


func _press(i: int, at: Vector2) -> void:
	h.touch_aim = {i: at}
	if i == 0:
		h.auto_attack = true
	elif i == 1:
		h.auto_whirl = true
	else:
		h.auto_lunge = at
	await M.get_tree().process_frame


## He does nothing for `secs` (`each`: every frame).
func _go(secs: float, each := Callable()) -> void:
	var t := 0.0
	while t < secs:
		if each.is_valid():
			each.call()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.mana = h.max_mana


## One tap at `at`, seen out.
func _tap(at: Vector2, wait := 0.6) -> void:
	while K.swing_t > 0.0 or not K.windup.is_empty() or not K.attack.is_empty():
		await M.get_tree().process_frame
	await _press(0, at)
	h.auto_attack = false
	await _go(wait)


func _hold(at: Vector2, wait := 0.9) -> void:
	await _press(1, at)
	h.auto_whirl = false
	# (THE HEROES FIRST: the Assassin drawn new goes through his shadow; the blade is in a tenth of a second later)
	await _go(wait + (0.1 if h.cls == "assassin" and K.large() else 0.0))


## His big move toward `at`, let go at step `s` (1 to 3).
func _big(at: Vector2, s: int, wait := 1.2) -> void:
	K.hold_for = ([0.0, 0.85, 1.4, 2.45] if h.cls == "cannoneer" else [0.0, 0.85, 1.65, 2.45])[s]
	await _press(2, at)
	# (`wait` counts from when his blow leaves him: with his own pictures a moment after he lets go)
	await _go(K.hold_for + wait + (h.big.lands() if h.big != null else 0.0))


func _roll(at: Vector2, wait := 0.4) -> void:
	h.auto_roll = at
	await _go(wait)


## His blows without luck: no critical hits, his weapon always as hard.
func _even() -> void:
	h.stats["crit_chance"] = 0.0
	h.stats["dodge"] = 0.0
	h.stats["dmg_max"] = h.stats["dmg_min"]
	h.might = 0.0
	for i in 3:
		for side in [h.loadout.front, h.loadout.behind]:
			for k in side[i].size():
				side[i][k] = null
	h.loadout.refresh()


func _fresh() -> void:
	_clear()
	await M.get_tree().process_frame
	_even()
	h.unhurt = false
	h.blow_log = []


func _near(a: float, b: float, by := 0.14) -> bool:
	return absf(a - b) <= maxf(0.02, absf(b) * by)


# --- the rules, each hero's ---

func _hits() -> void:
	await _at(M._arg("cls"))
	for q in ["tap1", "tap2", "tap3", "hold_end", "big_go 1", "big_go 3"]:
		if q in ["tap1", "hold_end", "big_go 1", "big_go 3"]:
			await _fresh()
		var name_: String = q.get_slice(" ", 0)
		var far := 1.8 if name_ != "big_go" else (3.0 if q.ends_with("1") else 6.0)
		var a = null
		# (whom the tap before struck: the nearest; a stone he has shed lies further off and is nobody's target)
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and name_.begins_with("tap") and q != "tap1" and (a == null or m.world.distance_to(h.world) < a.world.distance_to(h.world)):
				a = m
		if a == null:
			a = _foe(Vector2(far, 0))
		var was: float = a.life
		var said := {"got": ""}
		var see := func() -> void:
			# (a thing thrown does its harm where it gets to: her wheel is right if it leaves her hand in the picture of the throw)
			if name_ == "big_go" and K.get("wheels") is Array:
				if said["got"] == "" and not K.wheels.is_empty():
					said["got"] = "%s %d" % ["big_go" if str(K._shown[0]).begins_with("big_go") else str(K._shown[0]), K._shown[1]]
				return
			if said["got"] == "" and is_instance_valid(a) and a.life < was - 0.5 and (name_ != "big_go" or was - a.life > 0.0):
				if name_ == "big_go" and str(K._shown[0]) != "big_go" and str(K._shown[0]) != "big_end":
					was = a.life
					return
				said["got"] = "%s %d" % [K._shown[0], K._shown[1]]
		if name_.begins_with("tap"):
			while K.swing_t > 0.0 or not K.windup.is_empty() or not K.attack.is_empty():
				await M.get_tree().process_frame
			await _press(0, a.world)
			h.auto_attack = false
			await _go(0.55, see)
		elif name_ == "hold_end":
			K.hold_auto = true
			await _press(1, a.world)
			h.auto_whirl = false
			await _go(0.7)
			was = a.life
			K.hold_auto = false
			await _go(0.6, see)
		else:
			K.hold_for = 0.85 if q.ends_with("1") else 2.45
			await _press(2, a.world)
			await _go(K.hold_for + 1.4, see)
		# (her hold calls her dead, and has no picture of a blow of its own)
		if not h.art.lists.has(name_):
			continue
		var L: Dictionary = h.art.lists[name_]
		# (a move of many blows, the Gunslinger's Fan and Dance, has no one picture of its blow: `--part=rules` looks at those)
		if L.get("hit") == null:
			continue
		var want := roundi(float(L["hit"]) * float(L["fps"]))
		var got: String = said["got"]
		_line(got.get_slice(" ", 0) == name_ and absi(int(got.get_slice(" ", 1)) - want) <= 2, "%s: the harm is done in picture %s, the blow is painted in %d" % [q, got, want])


func _rules() -> void:
	var c := str(M._arg("cls"))
	await _at(c)
	_line(h.cls == c and h.loadout.id(0) == Six.moves(c)[0] and h.loadout.id(2) == Six.moves(c)[2], "%s plays: %s, %s, %s; his weapon %s" % [c, h.loadout.id(0), h.loadout.id(1), h.loadout.id(2), M.loot.gear["mainhand"]["name"]])
	# (the same for all: the roll, the charge's steps, its wait, what breaks it)
	await _fresh()
	await _roll(home + Vector2(5, 0))
	_line((_near(h.world.distance_to(home), 3.0, 0.06) or (h.roll.FREE and h.world.distance_to(home) > 2.2 and h.world.distance_to(home) < 2.6)) and h.roll.rolls >= 1, "SWIPE: a plain roll of %.2f tiles" % h.world.distance_to(home))
	if str(h.big.D["kind"]) == "charge":
		await _fresh()
		K.hold_for = 99.0
		await _press(2, home + Vector2(5, 0))
		var at: Array = []
		var t := 0.0
		var was := 0
		var longest := -1.0
		# (when each step is reached, and when it goes by itself: every charge's own, the Cannoneer's quicker: heroes/big/cannoneer.gd)
		var own_: Array = {"cannoneer": [0.6, 1.7, 5.0]}.get(c, [0.8, 2.4, 4.0])
		while t < 6.0 and longest < 0.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			var s: int = int(K.big.get("step", was)) if K.holding() else was
			if s > was:
				at.append(snappedf(t, 0.01))
				was = s
			if not K.holding():
				longest = t
		_line(at.size() == 3 and _near(at[0], own_[0], 0.08) and _near(at[2], own_[1], 0.05) and _near(longest, own_[2], 0.04), "SWIPE AND HOLD: steps at %s s, goes by itself at %.2f s" % [at, longest])
		_line(_near(K.cd[2], float(h.loadout.r(2)["cooldown"]), 0.12) and K.charges[2] == 0 and _near(float(K._def(2)["cooldown"]), 15.0, 0.001), "its wait counts from there: %.1f s" % K.cd[2])
		await _fresh()
		K.hold_for = 99.0
		await _press(2, home + Vector2(5, 0))
		await _go(1.0)
		h.held = 0.5
		await _go(0.2)
		_line(K.big.is_empty() and K.charges[2] == 0, "grabbed, he loses it, and it is spent")
	await call("_rules_" + c)


## THE CANNONEER LOADS WHILE HE WALKS, AND STOPS TO FIRE (`--cls=cannoneer --part=walks`).
func _walks() -> void:
	await _at("cannoneer")
	var P: float = h.walk_pace()
	var ring := Vector2(4.5, 1.5)
	for way_ in [Vector2.LEFT, Vector2.RIGHT, Vector2.UP, Vector2.DOWN]:
		await _fresh()
		K.hold_for = 99.0
		# (so that he walks through the middle of the room, and neither he nor his ring comes to a wall)
		h.world = home - Vector2(way_.x + way_.y, way_.y - way_.x).normalized() * 3.0
		h._place()
		h._turn(ring.normalized())
		h.aim_hold.start(ring, "test", ring.length())
		var seen := {"off": 0.0, "ring": 0.0, "sides": {}, "far": 0.0, "secs": 0.0, "pics": {}}
		await _go(0.1, func() -> void: h.auto_dir = way_)
		var last := {"p": h.world}
		await _go(1.85, func() -> void:
			h.auto_dir = way_
			var went: Vector2 = h.world - last["p"]
			last["p"] = h.world
			seen["far"] += went.length()
			seen["secs"] += M.get_process_delta_time() if went.length() > 0.0 else 0.0
			if went.length() > 0.001:
				seen["off"] = maxf(seen["off"], absf(rad_to_deg(h.face.angle_to(went))))
			seen["ring"] = maxf(seen["ring"], (h.big.spot() - h.world).distance_to(ring))
			seen["pics"][str(K._shown[0])] = true)
		_line(_near(seen["far"] / maxf(0.01, seen["secs"]), P * 2.0 / 3.0, 0.05) and h.big.steps == 3, "loading he walks %.2f tiles a second, two thirds of %.2f; loaded" % [seen["far"] / maxf(0.01, seen["secs"]), P])
		_line(seen["off"] < 1.0 and seen["ring"] < 0.16, "his body goes the way he walks (%.1f degrees off at most), the ring lies where the thumb has it (%.2f tiles off at most); he is seen in %s" % [seen["off"], seen["ring"], " ".join(seen["pics"].keys())])
		# (let go of, the stick still pushed)
		var spot: Vector2 = h.big.spot()
		var stood: Vector2 = h.world
		h.aim_hold.let_go()
		var secs := 0.0
		var sides := [h._side]
		while secs < 1.0 and h.big.st != "go":
			h.auto_dir = way_
			await M.get_tree().process_frame
			secs += M.get_process_delta_time()
			if sides[-1] != h._side:
				sides.append(h._side)
		var turned: float = absf(rad_to_deg(h.face.angle_to(spot - h.world)))
		var stayed: float = h.world.distance_to(stood)
		while h.big.st == "go":
			h.auto_dir = way_
			await M.get_tree().process_frame
			if not K.balls.is_empty():
				spot = spot if K.balls[0]["to"].distance_to(spot) < 0.05 else Vector2.INF
		var back: Vector2 = h.world - stood
		_line(secs < 0.2 and stayed < 0.12 and turned < 1.0 and spot != Vector2.INF, "let go he stands (%.2f tiles), is round to the ring after %.2f s through %d sides, and it goes where the ring lay" % [stayed, secs, sides.size()])
		_line(_near(back.length(), 3.0, 0.08) and absf(back.angle_to(-ring)) < 0.06, "thrown back %.2f tiles, straight, whatever the stick says" % back.length())
		h.auto_dir = Vector2.ZERO
		await _go(0.5)
	# (what breaks it)
	for when in ["as he walks", "as he swings round"]:
		await _fresh()
		K.hold_for = 99.0
		h.aim_hold.start(ring, "test", ring.length())
		await _go(1.2, func() -> void: h.auto_dir = Vector2.LEFT)
		if when != "as he walks":
			h.aim_hold.let_go()
			await _go(0.05)
		h.held = 0.5
		await _go(0.3)
		_line(not h.big.active() and K.balls.is_empty() and K.charges[2] == 0, "grabbed %s, he loses it, and it is spent" % when)
		h.auto_dir = Vector2.ZERO
	# (standing, as it always was)
	await _fresh()
	K.hold_for = 99.0
	h._turn(ring.normalized())
	h.aim_hold.start(ring, "test", ring.length())
	await _go(1.3)
	h.aim_hold.let_go()
	var t := 0.0
	var plants_ := false
	while t < 0.5 and h.big.st != "go":
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		plants_ = plants_ or h.big.st == "plant"
	_line(t < 0.08 and not plants_, "standing and looking at it, let go it goes at once (%.2f s)" % t)
	await _go(1.0)
	await _his_sounds(ring)


## HIS SOUNDS IN IT: each stroke's thud as the rammer is home in the pictures, walking and standing; the stamp before the shot; his heels as he is down; the barrel's skid only where he kicks it (HARD BOOT).
func _his_sounds(ring: Vector2) -> void:
	var count := func(n: String) -> int: return K.sounds.filter(func(x): return x[0] == n).size()
	for walks in [true, false]:
		await _fresh()
		K.hold_for = 99.0
		K.sounds.clear()
		h._turn(ring.normalized())
		h.aim_hold.start(ring, "test", ring.length())
		var thuds := []
		var homes := []
		var clock := {"t": 0.0, "n": 0, "was": ["", 0]}
		await _go(2.0, func() -> void:
			h.auto_dir = Vector2.LEFT if walks else Vector2.ZERO
			clock["t"] += M.get_process_delta_time()
			if count.call("cn_ram") > clock["n"]:
				clock["n"] += 1
				thuds.append(clock["t"] + 0.155)
			# (the picture the rammer is home in: 20 of the first stroke, 18 of the ramming, 13 of his walk's round)
			var now: Array = K._shown
			var home_: int = {"big_in": 20, "big_1": 18, "big_2": 18, "big_walk": 13, "big_walk_2": 13}.get(str(now[0]), 99)
			var w: Array = clock["was"]
			if int(now[1]) >= home_ and (int(w[1]) < home_ or str(w[0]) != str(now[0]) and not (str(w[0]).begins_with("big_walk") and int(w[1]) >= home_)):
				homes.append(clock["t"])
			clock["was"] = [now[0], now[1]])
		var off := 0.0
		for i in mini(thuds.size(), homes.size()):
			off = maxf(off, absf(thuds[i] - homes[i]))
		_line(thuds.size() == homes.size() and thuds.size() >= 2 and off < 0.07, "%s: %d strokes seen, %d heard, the thud %.3f s off the picture at most" % ["walking" if walks else "standing", homes.size(), thuds.size(), off])
		h.aim_hold.let_go()
		await _go(1.0)
		h.auto_dir = Vector2.ZERO
		var names: Array = K.sounds.map(func(x): return x[0])
		_line(count.call("cn_plant") == (1 if walks else 0) and count.call("cn_heels") == 1 and names.find("cn_plant") < names.find("cn_big_go") and names.find("cn_big_go") < names.find("cn_heels"), "%s, let go: %s" % ["walking" if walks else "standing", " ".join(names.slice(names.rfind("cn_ram") + 1))])
	for off_ in [0.0, 4.5]:
		await _fresh()
		K.sounds.clear()
		h.talents = ["cnboot"] if off_ > 0.0 else []
		if off_ > 0.0:
			_foe(ring.normalized() * off_)
		await _hold(home + ring.normalized() * maxf(off_, 0.1))
		await _go(1.0)
		_line(count.call("cn_keg_skid") == (1 if off_ > 0.0 else 0) and count.call("cn_keg_down") == 1, "a barrel %s: %s" % ["shoved %.1f tiles" % off_ if off_ > 0.0 else "set down", " ".join(K.sounds.map(func(x): return x[0]))])


func _rules_necromancer() -> void:
	await _fresh()
	var a = _foe(Vector2(1.6, 0.3))
	var b = _foe(Vector2(0.6, 1.7))
	var off = _foe(Vector2(-2.0, 0))
	await _tap(home + Vector2(2, 0))
	_line(_near(_share(a, 0), 0.9) and _near(_share(b, 0), 0.9) and _hit(off) == 0.0, "TAP: %.0f%% and %.0f%% to two in the arc, nothing behind her" % [_share(a, 0) * 100, _share(b, 0) * 100])
	await _fresh()
	for i in 7:
		_foe(Vector2(1.2, -0.9 + 0.3 * i), 1.0)
	await _tap(home + Vector2(2, 0))
	_line(K.dead.size() == 5, "what she kills rises, five at most: 7 killed, %d stand" % K.dead.size())
	var c = _foe(Vector2(2.2, 0))
	await _go(0.4)
	var d0: int = K.dead_strikes
	await _tap(home + Vector2(2, 0))
	_line(K.dead_strikes - d0 == 5 and _near(_share(c, 0), 0.9 + 5 * 0.45), "each strikes when she strikes, for half: %d struck, %.0f%% in all" % [K.dead_strikes - d0, _share(c, 0) * 100])
	var t := 0.0
	K.raise_at(home)
	while not K.dead.is_empty() and t < 9.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	_line(_near(t, 6.0, 0.05), "they stand 6 s: the last gone after %.1f" % t)
	await _fresh()
	for i in 3:
		K.raise_at(home + Vector2(-0.5, i * 0.4))
	var e = _foe(Vector2(4.5, 0))
	await _hold(e.world, 1.4)
	_line(K.dead.is_empty() and _near(_share(e, 1), 2.7), "HOLD: three run there and burst, %.0f%% in all" % (_share(e, 1) * 100))
	await _fresh()
	await _hold(home + Vector2(3, 0))
	_line(K.dead.size() == 1, "HOLD with none: one climbs out of the ground")
	for s in 3:
		await _fresh()
		var near = _foe(Vector2(3.0, 0))
		var far = _foe(Vector2([5.0, 7.0, 9.0][s] + 1.6, 0)) if s == 0 else null
		for i in 2:
			K.raise_at(home)
		await _big(home + Vector2(5, 0), s + 1, 1.8)
		var want: float = [1.5, 2.5, 4.0][s] * 1.2 * 1.5
		_line(_near(_share(near, 2), want) and K.wheels.is_empty() and (far == null or _hit(far) == 0.0), "BIG, step %d: out and back %.0f%% (two on the blade: %.0f%%)" % [s + 1, _share(near, 2) * 100, want * 100])
	await _fresh()
	h.talents = ["ncswap"]
	K.raise_at(home + Vector2(2.5, 0.5))
	var p := Vector2(K.dead[0]["x"], K.dead[0]["y"])
	h.auto_roll = home + Vector2(3, 0)
	await _go(0.36)
	_line(h.world.distance_to(p) < 1.6 and h.roll.last_kind == "ncswap" and Vector2(K.dead[0]["x"], K.dead[0]["y"]).distance_to(home) < 2.6, "THE ROLL TURNED: she stands where it stood, it where she did")


func _rules_assassin() -> void:
	await _fresh()
	var a = _foe(Vector2(1.6, 0))
	var b = _foe(Vector2(1.6, 1.4))
	var t := 0.0
	var u0: int = h.uses[0]
	while t < 3.0:
		h.touch_aim = {0: a.world}
		h.auto_attack = true
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.world = home
	h.auto_attack = false
	var many: int = h.uses[0] - u0
	_line(many >= 5 and _near(_hit(a) / _one(0) / many, 1.0) and _hit(b) == 0.0, "TAP: %d stabs in 3 s, %.0f%% each, the one beside untouched" % [many, _hit(a) / _one(0) / many * 100])
	_line(K.marks_on(a) == mini(8, many), "a mark each: %d" % K.marks_on(a))
	while K.marks_on(a) < 12 and K.stabs < 14:
		await _tap(a.world, 0.3)
	_line(K.marks_on(a) == 8, "eight at most: %d" % K.marks_on(a))
	var was := _hit(a)
	await _hold(a.world, 0.5)
	_line(_near((_hit(a) - was) / _one(1), 4.8) and K.marks_on(a) == 0 and h.world.x > a.world.x, "HOLD: all paid at once, %.0f%%; he stands behind it" % ((_hit(a) - was) / _one(1) * 100))
	await _fresh()
	a = _foe(Vector2(3.0, 0))
	await _hold(a.world, 0.5)
	_line(_near(_share(a, 1), 1.0) and h.world.x > a.world.x, "HOLD with no marks: behind it and one stab, %.0f%%" % (_share(a, 1) * 100))
	await _fresh()
	a = _foe(Vector2(1.6, 0))
	await _tap(a.world)
	await _go(3.6)
	_line(K.marks_on(a) == 0, "the marks are gone 4 s after the last")
	for s in 3:
		await _fresh()
		var row: Array = []
		for i in 7:
			row.append(_foe(Vector2.from_angle((i - 3) * 0.17) * 4.0))
		await _big(home + Vector2(5, 0), s + 1, 2.4)
		var sum := 0.0
		var marked := 0
		for m in row:
			sum += _share(m, 2)
			marked += K.marks_on(m)
		_line(sum >= [3, 6, 9][s] * 0.6 * 0.95 and sum <= [3, 6, 9][s] * 1.2 * 1.35 and K.knives.is_empty(), "BIG, step %d: %d knives, %.0f%% in all out and back, %d marks" % [s + 1, [3, 6, 9][s], sum * 100, marked])
	await _fresh()
	h.talents = ["asthrough"]
	a = _foe(Vector2(1.5, 0))
	await _roll(home + Vector2(3, 0))
	_line(K.marks_on(a) == 1 and h.world.x > a.world.x, "THE ROLL TURNED: through it, a mark on it")


## THE ASSASSIN IN A CROWD (`--part=chain --cls=assassin --hordes=1`): the marks that leap, and THE LAST ONE that goes on (heroes/assassin.gd _leap, _chain).
func _rabble_at(off: Vector2):
	var H = M._monsters.horde
	var p: Vector2 = home + off
	if not M._monsters.clear(p.x, p.y, 0.25):
		return null
	var m = H.one(H.FOLK[H.depth], p, {})
	m._cd = 1e9
	m.speed = 0.0
	return m


## So many of the rabble between `lo` and `hi` tiles of him, evenly strewn.
func _crowd_of(many: int, lo: float, hi: float) -> Array:
	var out: Array = []
	var k := 0
	while out.size() < many and k < 400:
		k += 1
		var m = _rabble_at(Vector2.from_angle(k * 2.39996) * lerpf(lo, hi, sqrt(fmod(k * 0.61803, 1.0))))
		if m != null:
			out.append(m)
	return out


func _chain() -> void:
	await _at("assassin")
	if M._monsters.horde == null:
		_line(false, "no horde here: --hordes=1")
		return
	M._monsters.horde.crowds.clear()
	await _fresh()
	var a = _rabble_at(Vector2(1.5, 0))
	var b = _foe(Vector2(3.2, 0.8))
	await _tap(a.world, 0.3)
	_line((not is_instance_valid(a) or a.dead) and K.marks_on(b) == 1, "it dies of the stab: its mark is on the next (%d)" % K.marks_on(b))
	a = _rabble_at(Vector2(1.5, 0))
	K.mark(a, 3)
	await _tap(a.world, 0.3)
	_line(K.marks_on(b) == 5, "three on it and the stab's own: four leap to the one with one (%d)" % K.marks_on(b))
	await _fresh()
	a = _rabble_at(Vector2(1.5, 0))
	K.mark(a, 2)
	await _tap(a.world, 0.3)
	var hung: int = K.loose.size()
	b = _foe(Vector2(3.5, 0))
	await _go(0.2)
	_line(hung == 1 and K.marks_on(b) == 3 and K.loose.is_empty(), "nobody near: they hang there, and go to the first who comes (%d)" % K.marks_on(b))
	for all in [[], ["aslong", "asthrough", "asten", "asburst", "asvanish", "asagain", "asbehind", "asspread", "asvenom", "asfirst"]]:
		await _fresh()
		h.talents = all
		h.talents_changed()
		var them := _crowd_of(26, 1.3, 5.6)
		await _go(0.2)
		var first = them[0]
		for m in them:
			if m.world.distance_to(h.world) < first.world.distance_to(h.world):
				first = m
		K.mark(first, 10)
		var want: int = K.marks_on(first)
		var at0: Vector2 = h.world
		# (how many stand within 2 tiles of a place where they stand thickest)
		var thick: int = them.map(func(o): return them.filter(func(m): return m.world.distance_to(o.world) < 2.0).size()).max()
		var aim := Vector2(1, 0)
		await _press(1, at0 + aim * 3.0)
		h.auto_whirl = false
		var far := 0.0
		var stood := 0
		var hurtable := false
		var secs := 0.0
		var began := false
		while secs < 2.0 and (not began or not K.move.is_empty()):
			await M.get_tree().process_frame
			secs += M.get_process_delta_time()
			began = began or not K.move.is_empty()
			if began and not K.move.is_empty():
				far = maxf(far, K.move["next"].world.distance_to(at0))
				hurtable = hurtable or h._invuln <= 0.0
				stood = them.filter(func(m): return is_instance_valid(m) and m.dead).size()
		var steps: int = K.chains[-1][0]
		var near_him: int = them.filter(func(m): return is_instance_valid(m) and not m.dead and not K.is_cut(m) and m.world.distance_to(h.world) < 2.0).size()
		var near_mid: int = them.filter(func(m): return is_instance_valid(m) and not m.dead and m.world.distance_to(at0) < 2.0).size()
		_line(steps == want and stood == 0 and far <= 5.4 and not hurtable, "%s: %d marks, %d steps in %.2f s, nobody fell before the last, the furthest %.1f tiles from where he began, never to be hurt" % ["with ten of his talents" if not all.is_empty() else "THE CHAIN", want, steps, secs, far])
		_line(near_him * 3 <= thick, "he is out of the thick of it: %d within 2 tiles of him, %d where they stood thickest (%d where he began)" % [near_him, thick, near_mid])
		var order: Array = K.cut_ones.map(func(q): return q["m"])
		var fell: Array = []
		var t := 0.0
		while t < 1.2:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			for m in order:
				if not fell.has(m) and (not is_instance_valid(m) or m.dead):
					fell.append(m)
		_line(fell == order and fell.size() == want, "they fall in the order he went through them: %d of %d" % [fell.size(), want])
		if not all.is_empty():
			# (nothing of his winds the count up by itself)
			_line(K.marks.values().reduce(func(s, e): return s + int(e["n"]), 0) == 0 and K.move.is_empty(), "and it is over: no mark is left by the chain itself")
	await _fresh()
	h.talents = []
	h.talents_changed()
	var big = _foe(Vector2(2.0, 0), h.avg_hit(1, 1.0) * 2.6)
	var rest := _crowd_of(8, 2.8, 4.6)
	K.mark(big, 8)
	await _hold(big.world, 1.9)
	_line((not is_instance_valid(big) or big.dead) and K.chains[-1][0] == 6, "a big one takes what it needs (3 of 8) and he goes on: %d steps, %d of the others down" % [K.chains[-1][0], rest.filter(func(m): return not is_instance_valid(m) or m.dead).size()])
	await _fresh()
	b = _foe(Vector2(2.0, 0))
	b.boss = true
	_crowd_of(8, 2.8, 4.6)
	K.mark(b, 8)
	var chains0: int = K.chains.size()
	# (no gate of his here, and no entrance: he does not wait behind it)
	await _go(0.02, func() -> void: b.waits = false)
	b.waits = false
	K._hold(h.world, Vector2(1, 0), b.world, 1.0, 0, true)
	await _go(0.6, func() -> void: b.waits = false)
	_line(_near(_share(b, 1), 4.8) and K.chains.size() == chains0, "a boss: all eight into him, %.0f%%" % (_hit(b) / _one(1) * 100))
	await _fresh()
	b = _rabble_at(Vector2(2.0, 0))
	K.mark(b, 8)
	await _hold(b.world, 0.4)
	var left: int = K.loose.reduce(func(s, q): return s + int(q["n"]), 0)
	_line(K.chains[-1][0] == 1 and K.move.is_empty(), "only one there: one step, and he stands (%d of the marks hang there)" % left)
	await _fresh()
	big = _foe(Vector2(2.2, 0.8), h.avg_hit(1, 1.0) * 3.5)
	var few := _crowd_of(4, 1.4, 3.6)
	K.mark(few[0], 8)
	await _press(1, few[0].world)
	h.auto_whirl = false
	var through: Array = []
	for i in 40:
		await M.get_tree().process_frame
		for q in K.cut_ones:
			if not through.has(q["m"]):
				through.append(q["m"])
	_line(through.size() == 5 and through[-1] == big and K.chains[-1][0] == 5, "marks enough for all of them (4 light, and 4 for the big one): %d steps, the big one %s" % [K.chains[-1][0], "last" if not through.is_empty() and through[-1] == big else "not last"])


func _rules_cannoneer() -> void:
	await _fresh()
	var a = _foe(Vector2(5.0, 0))
	var b = _foe(Vector2(5.0, 1.3))
	await _tap(a.world, 1.0)
	_line(_near(_share(a, 0), 0.9) and _near(_share(b, 0), 0.54), "TAP: %.0f%%, its burst %.0f%% beside it" % [_share(a, 0) * 100, _share(b, 0) * 100])
	await _fresh()
	a = _foe(Vector2(2.4, 0))
	await _hold(a.world, 0.5)
	var lies: int = K.kegs.size()
	var left: float = K.kegs[0]["t"] if lies > 0 else 0.0
	await _go(left - 0.2)
	var before := _hit(a)
	await _go(0.4)
	_line(lies == 1 and before == 0.0 and _near(_share(a, 1), 1.0), "HOLD: a keg, up after 3 s, %.0f%%" % (_share(a, 1) * 100))
	_line(K.max_charges[1] == 3 and K.charges[1] in [2, 3], "three on his back, one gone till it comes back")
	await _fresh()
	a = _foe(Vector2(3.5, 0))
	K.lay(home + Vector2(2.5, 0), 1.0)
	await _tap(a.world, 0.8)
	_line(K.kegs.is_empty() and K.blown >= 2 and _share(a, 1) > 0.95, "a ball that bursts by a keg sets it off")
	for s in 3:
		await _fresh()
		a = _foe(Vector2(5.0, 0))
		b = _foe(Vector2(5.0, [2.0, 3.0, 4.0][s] - 0.2))
		var c = _foe(Vector2(5.0, -[2.0, 3.0, 4.0][s] - 1.8))
		K.hold_for = [0.85, 1.4, 2.45][s]
		await _press(2, home + Vector2(5, 0))
		await _go(K.hold_for + 1.2)
		var want: float = [2.0, 3.3, 5.2][s]
		_line(_near(_share(a, 2), want) and _near(_share(b, 2), want) and (_hit(c) == 0.0 or c.world.distance_to(home + Vector2(5, 0)) < s + 2.0 + c.r), "BIG, step %d: %.0f%% in the middle, %.0f%% near the edge, within %d tiles; %.0f%% a tile outside" % [s + 1, _share(a, 2) * 100, _share(b, 2) * 100, [2, 3, 4][s], _share(c, 2) * 100])
		_line(_near(home.x - h.world.x, s + 1.0, 0.12), "it throws him back %.2f tiles" % (home.x - h.world.x))
	await _fresh()
	h.talents = ["cnkick"]
	a = _foe(Vector2(0.9, 0.4) if not h.roll.FREE else Vector2(-3.6, 0.4))
	await _roll(home + Vector2(-3, 0), 0.4 if not h.roll.FREE else 0.9)
	_line(_near(home.x - h.world.x, 4.0, 0.06) and _near(_share(a, 0), 0.8), "THE ROLL TURNED: thrown %.1f tiles, %.0f%% to who stood there" % [home.x - h.world.x, _share(a, 0) * 100])


func _rules_gladiator() -> void:
	await _fresh()
	var a = _foe(Vector2(1.7, 0))
	var side = _foe(Vector2(0.2, 2.7))
	# (no blows of their own: a hit on one about to strike is a stylish one, and one of theirs costs him favour)
	a.h2 = null
	side.h2 = null
	await _tap(a.world)
	_line(_near(_share(a, 0), 1.0) and _hit(side) == 0.0 and _near(K.favour, 1.0), "TAP: %.0f%%, nothing at his side; favour %d" % [_share(a, 0) * 100, K.favour])
	# (THE ROLL IS FREE: only a roll that a hit went past him in)
	if h.roll.FREE:
		K.since_roll = 0.0
		K._past = false
		await _tap(a.world)
		_line(_near(K.favour, 2.0), "right after a roll that nothing was dodged in: favour %d, a plain hit's" % K.favour)
		K.favour = 1.0
		K._past = true
	K.since_roll = 0.0
	await _tap(a.world)
	_line(_near(K.favour, 4.0) or _near(K.favour, 2.0) and K.since_roll > 1.0, "right after a roll: favour %d" % K.favour)
	# (a real one, awake, winding up a real blow of its own)
	M._monsters.list.clear()
	a.queue_free()
	side.queue_free()
	h.world = home
	h.unhurt = true
	K.since_roll = 99.0
	var f := 0.0
	var real = M._monsters.call_up(kind, home + Vector2(1.5, 0), 900, Vector2(-1, 0))
	real.max_life = 1e6
	real.life = 1e6
	M._monsters.wake(real)
	var seen := false
	var tt := 0.0
	while tt < 8.0:
		await M.get_tree().process_frame
		tt += M.get_process_delta_time()
		if K.about_to_strike(real) and K.swing_t <= 0.0:
			seen = true
			f = K.favour
			h._invuln = 9.0
			await _tap(real.world, 0.35)
			break
	h._invuln = 0.0
	h.unhurt = false
	print("HEROES6    it wound up: %s, after %.1f s; a %s" % [seen, tt, kind])
	_line(_near(K.favour, f + 3.0), "one about to strike: favour %d" % K.favour)
	M._monsters.list.clear()
	real.queue_free()
	h.world = home
	a = _foe(Vector2(1.6, 0))
	var two = _foe(Vector2(1.6, 0.6))
	f = K.favour
	await _tap(a.world)
	_line(_near(K.favour, f + 3.0) and _hit(two) > 0.0, "two at once: favour %d" % K.favour)
	h._invuln = 0.0
	f = K.favour
	h.face = Vector2(1, 0)
	h.hurt_by(5.0, "phys", [], {}, null, home + Vector2(-3, 0))
	_line(_near(K.favour, f - 3.0), "a blow he takes costs 3: %d" % K.favour)
	var got := 0
	for i in 600:
		h._invuln = 0.0
		h.life = h.max_life
		h.face = Vector2(1, 0)
		var c0: int = K.caught
		h.hurt_by(1.0, "phys", [], {}, null, home + Vector2(3, 0))
		got += K.caught - c0
	_line(absf(got / 600.0 - 0.333) < 0.07, "SWORD AND SHIELD: %d of 600 blows from before him caught" % got)
	# (the crowd arms him: his hold is first/check_gladiator_crowd.gd's)
	var arms_him: bool = K.get("arena") != null
	for q in [[10.0, 0.9, 1.4], [20.0, 1.5, 1.8], [30.0, 2.4, 2.2]] if not arms_him else []:
		await _fresh()
		a = _foe(Vector2(1.2, 0))
		var out = _foe(Vector2(0, q[2] + 1.0))
		K.favour = q[0]
		await _hold(a.world, 0.8)
		_line(_near(_share(a, 1), q[1]) and _hit(out) == 0.0 and K.favour < 0.01, "HOLD with %d favour: %.0f%% within %.1f tiles, and it is spent" % [q[0], _share(a, 1) * 100, q[2]])
	await _fresh()
	a = _foe(Vector2(1.7, 0))
	K.favour = 4.0
	await _hold(a.world, 0.9)
	await _tap(a.world)
	_line(_near(K.favour, 7.0 if not arms_him else 14.0) and _near(_share(a, 0), 1.0), "HOLD with less: he salutes, the next hit is stylish: favour %d" % K.favour)
	for s in 3:
		await _fresh()
		var all: Array = []
		for i in 9:
			all.append(_foe(Vector2(3.0 + (i % 3) * 1.3, -1.4 + 1.4 * (i / 3))))
		await _big(home + Vector2(5, 0), s + 1, 2.6)
		var hit := 0
		for m in all:
			if _hit(m) > 0.0:
				hit += 1
		_line(hit == [3, 5, 8][s] and _near(_share(all.filter(func(m): return _hit(m) > 0.0)[0], 2), [1.2, 1.7, 2.4][s]) and K.discs.is_empty() and _near(K.favour, 5.0), "BIG, step %d: %d struck, %.0f%% each, favour %d" % [s + 1, hit, _share(all.filter(func(m): return _hit(m) > 0.0)[0], 2) * 100, K.favour])
	for q in [["two", 0.7]]:
		await _fresh()
		Arms.arm(M.loot, q[0])
		a = _foe(Vector2(1.6, 0))
		var t := 0.0
		var u0: int = h.uses[0]
		while t < 4.0:
			h.touch_aim = {0: a.world}
			h.auto_attack = true
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			h.world = home
		h.auto_attack = false
		var many: int = h.uses[0] - u0
		_line(_near(_hit(a) / _one(0) / many, q[1]), "%s: %d blows in 4 s, %.0f%% each" % [q[0], many, _hit(a) / _one(0) / many * 100])
	await _rules_two_swords()
	_arm("shield")
	await _fresh()
	h.talents = ["glside"]
	a = _foe(Vector2(2.0, 0))
	h.auto_roll = home + Vector2(0, 3)
	await _go(0.2)
	var faced: float = h.face.dot((a.world - h.world).normalized())
	await _go(0.3)
	_line(faced > 0.6 and _near(K.owed, 9.0 if not h.roll.FREE else 0.0), "THE ROLL TURNED: he faces it all the way, the next hit wins %d%s" % [K.owed, "" if not h.roll.FREE else " (the free roll: a hit sidestepped wins them, part talents)"])


## The piece of that way ("two", "shield") put in his off hand as the bag would put it: his pictures, his moves' names and his big move with it.
func _arm(k: String) -> void:
	Arms.arm(M.loot, k)
	M.loot.derive()
	h.dress(M.loot.gear["mainhand"], M.loot.gear["offhand"])


## THE GLADIATOR WITH TWO SWORDS: nothing caught, the Finish in turns, Over Their Heads; and an Arena Sword of old.
func _rules_two_swords() -> void:
	_arm("two")
	await _fresh()
	await _go(0.1)
	_line(K.arms() == "two" and h.big.key == "gladiator_two" and Words.data()["skills"]["gldiscus"]["name"] == ("Encore" if K.anew() else "Somersault") and str(h.art._group_of) == "gladiator_two_anew", "TWO SWORDS: his own pictures (%s), his big move %s" % [h.art._group_of, h.big.key])
	var c0: int = K.caught
	for i in 200:
		h._invuln = 0.0
		h.life = h.max_life
		h.face = Vector2(1, 0)
		h.hurt_by(1.0, "phys", [], {}, null, home + Vector2(3, 0))
	_line(K.caught == c0, "nothing caught of 200 blows")
	for q in [[10.0, 0.9, 1.4], [20.0, 1.5, 1.8], [30.0, 2.4, 2.2]] if K.get("arena") == null else []:
		await _fresh()
		var a = _foe(Vector2(1.2, 0))
		var out = _foe(Vector2(0, q[2] + 1.0))
		K.favour = q[0]
		await _press(1, a.world)
		h.auto_whirl = false
		var ta := 0.0
		while _hit(a) == 0.0 and ta < 1.0:
			await M.get_tree().process_frame
			ta += M.get_process_delta_time()
		var one := _share(a, 1)
		await _go(1.5)
		_line(_near(one, q[1] * 0.2) and _near(_share(a, 1), q[1]) and _hit(out) == 0.0 and K.favour < 0.01, "HOLD with %d favour: the first turn %.0f%%, in all %.0f%% within %.1f tiles" % [q[0], one * 100, _share(a, 1) * 100, q[2]])
	if K.get("arena") == null:
		await _fresh()
		var b = _foe(Vector2(1.2, 0))
		K.favour = 30.0
		await _press(1, b.world)
		h.auto_whirl = false
		var tb := 0.0
		while _hit(b) == 0.0 and tb < 1.0:
			await M.get_tree().process_frame
			tb += M.get_process_delta_time()
		h.auto_roll = home + Vector2(0, 3)
		await _go(1.4)
		_line(_near(_share(b, 1), 0.48), "a roll breaks it off: %.0f%% done, no more" % (_share(b, 1) * 100))
	for s in 3:
		await _fresh()
		var all: Array = []
		for i in 9:
			all.append(_foe(Vector2(3.0 + (i % 3) * 1.3, -1.4 + 1.4 * (i / 3))))
		K.hold_for = [0.85, 1.65, 2.45][s]
		await _press(2, home + Vector2(5, 0))
		var up := 0.0
		var hurt := false
		var tt := 0.0
		var b0: int = K.bigs
		while K.bigs == b0 or not K.heads.is_empty():
			await M.get_tree().process_frame
			tt += M.get_process_delta_time()
			if tt > 9.0:
				break
			if not K.heads.is_empty():
				up = maxf(up, h.fling_lift)
				var l0: float = h.life
				h.hurt_by(5.0, "phys", [], {}, null, home)
				hurt = hurt or h.life < l0
		await _go(0.5)
		var got: Array = all.filter(func(m): return _hit(m) > 0.0)
		_line(got.size() == [3, 5, 8][s] and _near(_share(got[0], 2), [1.2, 1.7, 2.4][s]) and _near(K.favour, 5.0) and (up == 0.0 if K.anew() else up > 50.0 and h.world.distance_to(home) < 0.3) and not hurt and h.fling_lift == 0.0 and h._clear(h.world.x, h.world.y),
			"BIG, step %d: %d struck, %.0f%% each, favour %d; %d dots up, hurt there %s; %.1f s in all, down %.1f tiles from where he began" % [s + 1, got.size(), _share(got[0], 2) * 100 if not got.is_empty() else 0.0, K.favour, up, hurt, tt - K.hold_for, h.world.distance_to(home)])
	await _fresh()
	var lone = _foe(Vector2(3.0, 0))
	await _big(lone.world, 3, 4.5)
	_line(_near(_share(lone, 2), 2.4 + 7 * 1.2) and K.heads.is_empty(), "one alone: %.0f%% (once whole, seven times half)" % (_share(lone, 2) * 100))
	await _fresh()
	await _big(home + Vector2(3, 0), 1, 1.0)
	_line(K.heads.is_empty() and h._clear(h.world.x, h.world.y) and h.fling_lift == 0.0, "nobody there: a leap of %.1f tiles, and he stands" % h.world.distance_to(home))
	# (one of old: a saved Arena Sword is a sword for his main hand, with all its own numbers)
	var old: Dictionary = M.loot._starters["gladiator"].duplicate(true)
	old.merge({"kind": "Arena Sword", "base": "Steel Arena Sword", "name": "Steel Arena Sword", "icon": "six:13"}, true)
	var run := {"gear": {"mainhand": old}, "bag": [old.duplicate(true)]}
	Arms.mended(run)
	var g: Dictionary = run["gear"]["mainhand"]
	_line(g["kind"] == "Sword" and str(g["name"]) == "Iron Sword" and g.get("mods") == old.get("mods") and run["bag"][0]["kind"] == "Sword", "an Arena Sword of old: %s, %s" % [g["name"], g["icon"]])
	var found := {}
	for i in 400:
		found[Arms.own("gladiator")] = true
	_line(found.keys() == ["Sword"], "what he finds: %s" % str(found.keys()))


func _rules_cleric() -> void:
	await _fresh()
	var a = _foe(Vector2(2.2, 0))
	var s = _foe(Vector2(0.2, 2.2))
	var far = _foe(Vector2(3.5, 0.2))
	var had: Array = [0.0, 0.0, 0.0]
	var got: Array = []
	for b in 3:
		await _tap(a.world, 0.62)
		got.append([snappedf((_hit(a) - had[0]) / _one(0), 0.01), snappedf((_hit(s) - had[1]) / _one(0), 0.01), snappedf((_hit(far) - had[2]) / _one(0), 0.01)])
		had = [_hit(a), _hit(s), _hit(far)]
		if b == 1:
			_line(a.still_t > 0.0 and _near(a.still_k, 0.3), "the low one slows by %.0f%%" % (a.still_k * 100))
	# (drawn new, first/cleric_kit.gd: each blow a step on, the wide swing, the shove no wider than her shield is drawn, and all the way round)
	var anew: bool = preload("res://scripts/first/first.gd").on("cleric")
	var right: bool = _near(got[0][0], 1.1) and _near(got[0][1], 1.1) and _near(got[1][0], 0.9) and got[1][1] == 0.0 and got[2].all(func(x): return _near(x, 1.7)) if anew else _near(got[0][0], 1.1) and _near(got[0][1], 1.1) and _near(got[1][0], 0.9) and _near(got[2][0], 1.7) and got[2][1] == 0.0 and _near(got[2][2], 1.7) and got[0][2] == 0.0
	_line(right, "TAP: before her, beside her, 3.4 tiles off: %s" % [got])
	await _fresh()
	a = _foe(Vector2(1.8, 0))
	K.hold_auto = true
	await _press(1, a.world)
	h.auto_whirl = false
	await _go(0.4, func() -> void: h.touch_aim = {1: a.world})
	h._invuln = 0.0
	var l0: float = h.life + h.barrier
	for i in 3:
		h.hurt_by(12.0, "phys", [], {}, a)
	var kept: float = h.life + h.barrier
	h.hurt_by(12.0, "phys", [], {}, null, home + Vector2(-3, 0))
	_line(K.warding() and kept == l0 and h.life + h.barrier < l0 and _near(K.stored, 36.0), "HOLD: three blows from before her stopped and stored (%.0f), one from behind not" % K.stored)
	var want: float = 0.6 + 18.0 / _one(1)
	K.hold_auto = false
	await _go(0.5)
	_line(not K.warding() and _near(_share(a, 1), want), "let go: %.0f%% (60%% and half of what it stored: %.0f%%)" % [_share(a, 1) * 100, want * 100])
	await _fresh()
	a = _foe(Vector2(1.8, 0))
	K.hold_auto = true
	await _press(1, a.world)
	h.auto_whirl = false
	await _go(0.3)
	h._invuln = 0.0
	h.hurt_by(h.max_life * 0.4, "phys", [], {}, a)
	await _go(0.1)
	_line(not K.warding() and h.life == h.max_life, "it breaks once it has taken a third of her life")
	K.hold_auto = false
	for q in 3:
		await _fresh()
		a = _foe(Vector2([3.0, 4.5, 6.0][q], 0))
		var in_ = _foe(Vector2(0, 1.2))
		await _big(home + Vector2(5, 0), q + 1, 1.4)
		var hit := _share(a, 2)
		var w: float = [2.0, 3.2, 5.0][q]
		_line(hit >= w * 0.88 and hit <= (w + 0.6) * 1.14 and _share(in_, 2) >= 0.25 * [2.0, 5.0, 8.0][q], "BIG, step %d: %.0f%% where it comes down; the one under the circle %.0f%%" % [q + 1, hit * 100, _share(in_, 2) * 100])
	await _fresh()
	h.talents = ["clpush"]
	a = _foe(Vector2(1.6, 0.2))
	var at0: Vector2 = a.world
	await _roll(home + Vector2(3, 0), 0.6)
	_line(_near(_share(a, 1), 0.6) and a.world.distance_to(at0) > 0.6, "THE ROLL TURNED: %.0f%%, thrown %.1f tiles aside" % [_share(a, 1) * 100, a.world.distance_to(at0)])


## What the whole Dance is worth, of his attack damage: eight shots of 45% a second; drawn new (first/first.gd) ten of 36%.
const First := preload("res://scripts/first/first.gd")
func _dance() -> float:
	return 30.0 * 0.36 if First.on("spellslinger") else 24.0 * 0.45


func _rules_spellslinger() -> void:
	await _fresh()
	var a = _foe(Vector2(6.0, 0))
	var near = _foe(Vector2(0, 1.8))
	var shot := 0
	var t := 0.0
	var gap := 0.0
	while t < 9.0 and K.novas == 0:
		# (the floor's own pack wanders in and takes a shot meant for the one aimed at: it is set down far off)
		for m in M._monsters.list:
			if is_instance_valid(m) and m != a and m != near and not m.dead and m.world.distance_to(home) < 14.0:
				m.world = home + (m.world - home).normalized() * 40.0
		h.touch_aim = {0: a.world}
		h.auto_attack = K.reload_t <= 0.0
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if K.reload_t > 0.0:
			gap += M.get_process_delta_time()
	h.auto_attack = false
	shot = h.uses[0]
	await _go(0.6)
	_line(_near(gap, 1.5, 0.05) and _near(_hit(a) / _one(0), 6.0) and _near(_share(near, 0), 0.9), "TAP: six at 100%% (%.0f%% in all), then %.2f s, then the ring: %.0f%% to the one 1.8 off" % [_hit(a) / _one(0) * 100, gap, _share(near, 0) * 100])
	for left in [6, 2]:
		await _fresh()
		K.loaded = left
		a = _foe(Vector2(1.4, 0))
		a.r = 1.4
		await _hold(a.world, 0.7)
		_line(_near(_share(a, 1), 0.7 * left) and K.loaded == 0 and K.reload_t > 0.0, "HOLD with %d left: %.0f%% in all, and he reloads" % [left, _share(a, 1) * 100])
	await _fresh()
	var ring: Array = []
	for i in 6:
		ring.append(_foe(Vector2.from_angle(i * TAU / 6.0) * 3.4))
	K.loaded = 1
	K.hold_for = 9.0
	await _press(2, home + Vector2(5, 0))
	await _go(1.0)
	h.knock(Vector2(1, 0), 3.0)
	h.held = 1.0
	await _go(2.6)
	var sum := 0.0
	var least := INF
	for m in ring:
		sum += _share(m, 2)
		least = minf(least, _share(m, 2))
	_line(_near(sum, _dance() * K.h_pace(), 0.1) and K.last_big["shots"] >= (28 if First.on("spellslinger") else 36) and least > 0.0 and K.loaded == 6 and h.world.distance_to(home) < 0.6 and K.big.is_empty(), "BIG: 3 s, %d shots, worth eight of 45%% a second and his attack speed: %.0f%% in all over six of them, none left out; not pushed, not held; six again" % [K.last_big["shots"], sum * 100])
	await _fresh()
	h.talents = ["ssload"]
	K.loaded = 2
	await _roll(home + Vector2(3, 0), 0.4 if not h.roll.FREE else 0.6)
	_line(K.loaded == 6, "THE ROLL TURNED: all six again")


# --- a word in front and behind of each move ---

func _words() -> void:
	var c := str(M._arg("cls"))
	await _at(c)
	for q in [["fire", "frost"], ["lightning", "poison"], ["twin", "twin"], ["swift", "heavy"], ["power", "volatile"], ["guarding", "leech"]]:
		await _fresh()
		for i in 3:
			for side in [h.loadout.front, h.loadout.behind]:
				if side[i].is_empty():
					side[i].append(null)
			h.loadout.front[i][0] = q[0]
			h.loadout.behind[i][0] = q[1]
		h.loadout.refresh()
		var did: Array = []
		for i in 3:
			_clear()
			await M.get_tree().process_frame
			var a = _foe(Vector2(1.7, 0))
			var b = _foe(Vector2(2.4, 0.8))
			if i == 0:
				for k in 3:
					await _tap(a.world, 0.5)
			elif i == 1:
				if c == "gladiator":
					_armed(["net", "trident", "chain"][randi() % 3])
				if c == "necromancer":
					K.raise_at(home)
				K.hold_auto = c == "cleric"
				await _press(1, a.world)
				h.auto_whirl = false
				await _go(0.6)
				K.hold_auto = false
				await _go(3.0 if c == "cannoneer" else 1.0)
			else:
				await _big(a.world, 1, 1.8)
			did.append(roundi((_hit(a) + _hit(b)) / _one(i) * 100))
		_line(did.min() > 0, "%s in front, %s behind: TAP %d%%, HOLD %d%%, BIG %d%% to two" % [q[0], q[1], did[0], did[1], did[2]])


# --- the big move in his hands ---

func _touch(i: int, p: Vector2, down: bool) -> void:
	var e := InputEventScreenTouch.new()
	e.index = i
	e.position = p * 2.0
	e.pressed = down
	M._touch._input(e)


func _drag(i: int, p: Vector2) -> void:
	var e := InputEventScreenDrag.new()
	e.index = i
	e.position = p * 2.0
	M._touch._input(e)


func _hands() -> void:
	var c := str(M._arg("cls"))
	await _at(c)
	var T = M._touch
	T.set_process(true)
	T.on = true
	T.mode = "tap"
	# (with no window the game thinks it was put away, and shows its pause panel)
	M._mini.show_panel("")
	await _real(0.1)
	await _fresh()
	var size: Vector2 = T.view_size()
	var p := Vector2(size.x * 0.62, size.y * 0.6)
	# a swipe let go: the roll
	var r0: int = h.roll.rolls if h.roll != null else 0
	_touch(1, p, true)
	for i in 4:
		_drag(1, p + Vector2(7 * (i + 1), 0))
		await M.get_tree().process_frame
	_touch(1, p + Vector2(28, 0), false)
	await _go(0.5)
	_line(h.roll.rolls == r0 + 1 and K.bigs == 0 and K.big.is_empty(), "a swipe let go is the roll")
	# kept down: the big move; slid: the aim; lifted: it goes
	await _fresh()
	_touch(1, p, true)
	for i in 4:
		_drag(1, p + Vector2(7 * (i + 1), 0))
		await M.get_tree().process_frame
	await _real(0.35)
	var began: bool = K.holding() and h.aim_hold.src == "touch"
	var d0: Vector2 = K.big.get("dir", Vector2.ZERO)
	_drag(1, p + Vector2(28, 30))
	await _go(0.4)
	var d1: Vector2 = K.big.get("dir", Vector2.ZERO)
	_line(began and d0.dot(Iso.screen_dir_to_world(Vector2(1, 0))) > 0.95 and d1.dot(Iso.screen_dir_to_world(Vector2(0, 1))) > 0.95, "kept down, it begins the way it was swiped; slid down, the aim follows")
	await _go(0.6)
	_touch(1, p + Vector2(28, 30), false)
	await _go(0.25)
	_line(not K.holding() and K.bigs == 1, "lifted, it goes")
	# lifted before the first step: it goes at once, for half
	if str(h.big.D["kind"]) == "charge":
		await _fresh()
		var b0: int = K.bigs
		_touch(1, p, true)
		for i in 4:
			_drag(1, p + Vector2(7 * (i + 1), 0))
			await M.get_tree().process_frame
		await _real(0.3)
		_touch(1, p + Vector2(28, 0), false)
		var still: bool = K.holding()
		await _go(1.0)
		_line(still and K.bigs == b0 + 1 and h.big.last_step == 0, "lifted at once, it goes at once, as the first step for half")
	# AUTO AIM: at the one locked onto
	await _fresh()
	T.mode = "auto"
	var m = _foe(Vector2(0, 4.0))
	m.seen = true
	await _go(0.3)
	_touch(1, p, true)
	for i in 4:
		_drag(1, p + Vector2(7 * (i + 1), 0))
		await M.get_tree().process_frame
	await _real(0.35)
	_line(K.holding() and (K.big["dir"] as Vector2).dot((m.world - h.world).normalized()) > 0.95, "AUTO AIM: it begins at the enemy locked onto")
	_touch(1, p, false)
	await _go(1.2)
	T.on = false
	T.set_process(false)
	# the key
	await _fresh()
	Input.action_press("lunge")
	await _go(0.4)
	var held: bool = K.holding() and h.aim_hold.src == "keys"
	await _go(0.7)
	Input.action_release("lunge")
	await _go(0.4)
	_line(held and not K.holding(), "Space kept down holds it, let go it goes")


## (the thumb's rest is told by the clock on the wall)
func _real(secs: float) -> void:
	var t0 := Time.get_ticks_msec()
	while Time.get_ticks_msec() - t0 < secs * 1000.0:
		await M.get_tree().process_frame


# --- his weapon ---

func _finds() -> void:
	for c in Six.IDS:
		M.set_class(c, true)
		var kinds := {}
		var others := {}
		var icons := true
		for d in [2, 9, 17]:
			M.loot._by_rarity.clear()
			for i in 260:
				var it: Dictionary = M.loot._piece_of(d, i % 3)
				if str(it.get("slot", "")) != "mainhand":
					continue
				if Arms.KINDS.has(it["kind"]):
					kinds[it["kind"]] = int(kinds.get(it["kind"], 0)) + 1
					icons = icons and M.loot.pics.has(it["icon"]) and Arms.KINDS[it["kind"]][1].any(func(x): return it["base"] == x)
				else:
					others[it["kind"]] = int(others.get(it["kind"], 0)) + 1
		var from: String = Arms.FROM[c][0]
		_line(kinds.size() == Arms.FROM[c][1].size() and not others.has(from) and icons and M.loot.gear["mainhand"]["kind"] == Arms.FROM[c][1][0], "%s finds %s, no %s; starts with %s" % [c, kinds, from, M.loot.gear["mainhand"]["name"]])
	var keep: Dictionary = M.loot.gear["mainhand"].duplicate(true)
	M.set_class("ranger", true)
	var bows := 0
	var theirs := 0
	for i in 400:
		var it: Dictionary = M.loot._piece_of(9, i % 3)
		bows += int(it.get("kind") == "Bow")
		theirs += int(Arms.KINDS.has(str(it.get("kind", ""))))
	_line(bows > 20 and theirs == 0, "the Ranger after them finds bows again (%d), none of theirs" % bows)
	Arms.home(keep)
	_line(not keep.has("six") and keep["kind"] == "Bow" and str(keep["icon"]).begins_with("bow:"), "a piece turned back is what it was: %s, %s" % [keep["name"], keep["icon"]])


# --- saved and read back ---

func _save() -> void:
	for c in Six.IDS:
		var run: Dictionary = M.trial_run(Six.OF[c]["body"][4], 9)
		run["cls"] = c
		run["level"] = 40
		run["gold"] = 777
		Save.restore_run(M, run)
		M.set_class(c, false)
		M.loot.gear["mainhand"] = M.loot._starters[c].duplicate(true)
		M.restore_talents({"talents": Talents.tree(c)["talents"].filter(func(t): return (t["from"] as Array).is_empty()).map(func(t): return t["id"]).slice(0, 1)})
		var had: Array = h.talents.duplicate()
		var a: Dictionary = JSON.parse_string(JSON.stringify(Save.run_of(M)))
		M.set_class("warrior", true)
		Save.restore_run(M, a)
		M.set_class(c, false)
		M.restore_talents(a)
		var b: Dictionary = JSON.parse_string(JSON.stringify(Save.run_of(M)))
		_line(had.size() == 1 and h.talents == had and b["cls"] == c and M.loot.gold == 777 and M.loot.gear["mainhand"]["kind"] == Arms.FROM[c][1][0] and JSON.stringify(a) == JSON.stringify(b), "%s saved and read back: %s, %d gold, his %s, all the same" % [c, h.talents, M.loot.gold, M.loot.gear["mainhand"]["name"]])
	# the switch off
	var stash_piece: Dictionary = M.loot._starters["spellslinger"].duplicate(true)
	Six.HEROES6 = false
	Save.restore_meta(M, {"stash": [stash_piece]})
	var s = M.loot.stash[0]
	_line(s["kind"] == "Bow" and not s.has("six"), "the switch off: his weapon in the stash is the %s it was made of" % s["name"])
	_line(Six.not_here("cleric") and not Six.is_six("cleric") and Six.for_sale().is_empty(), "the switch off: no such hero, none for sale, his save kept unopened")
	Six.HEROES6 = true


# --- the choice of heroes ---

func _select() -> void:
	# (every move's button has its picture, and the picture is there after it is drawn: one let go is a white square)
	var P_ := preload("res://scripts/heroes/six_pics.gd")
	var without: Array = []
	for c in Six.OF:
		for q in Six.hud_skills(c):
			if P_.at("ability:" + str(q["icon"])).is_empty():
				without.append(q["id"])
		if P_.at("ability:" + str(load("res://scripts/heroes/big/%s.gd" % c).MOVE["icon"])).is_empty():
			without.append(c)
	_line(without.is_empty() and P_.tex() != null and P_._tex == P_.tex(), "a picture of its own for every button of the six; without one: %s" % [without])
	var Cards := preload("res://scripts/class_cards.gd")
	for q in [["open", {}, {}, "", true], ["shop", {"warlock": true, "cleric": true}, {"warrior": "level 12, dungeon 7", "gladiator": "level 5, dungeon 3"}, "assassin", false]]:
		Six.OPEN = q[4]
		M.shop.on = not q[4]
		M.shop.owned = q[1]
		var layer := CanvasLayer.new()
		layer.layer = 60
		var cc = Cards.new()
		cc.main = M
		cc.sfx = M.sfx
		cc.saves = q[2]
		cc.one_life = true
		cc.no_mode = true
		layer.add_child(cc)
		M.add_child(layer)
		await _go(0.5)
		if q[3] != "":
			cc.chosen = q[3]
		await _go(1.0)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/select_%s.png" % [dir, q[0]])
		var ids: Array = cc.K["order"]
		var L: Dictionary = cc._layout()
		var inside := true
		for r in L["cards"]:
			inside = inside and Rect2(0, 0, cc._W(), cc._H() - 22.0).encloses(r)
		_line(Six.IDS.all(func(x): return ids.has(x)) and inside and (cc._locked("assassin") == (q[4] == false)) and not cc._locked("warrior") and not cc._locked("cleric"), "%s: %d heroes, %s; cards %d by %d; the Assassin %s, the Cleric (bought) open" % [q[0], ids.size(), ids, L["cw"], L["ch"], "for sale" if cc._locked("assassin") else "open"])
		var bare: Array = Six.IDS.filter(func(x): return cc._art[x] == null or cc._art[x].count(0, 0) == 0 or cc._art[x].count(0, 2) == 0) if cc.get("_art") is Dictionary else ["?"]
		_line(bare.is_empty(), "each of the six stands on his card and moves on it%s" % ("" if bare.is_empty() else ": not " + str(bare)))
		layer.queue_free()
		await M.get_tree().process_frame
	Six.OPEN = true


# --- his own pictures, laid in without a line of code ---

func _own() -> void:
	var at := "user://six_art"
	DirAccess.make_dir_recursive_absolute(at)
	var names: Array = Art.NAMES.filter(func(x): return x != "card" and x != "stand3")
	var frames: Array = []
	var parts: Array = [{"w": 24, "h": 32, "ax": 12, "ay": 30, "density": 1}]
	var img := Image.create(24 * 48, 32 * names.size(), false, Image.FORMAT_L8)
	var lens: Array = []
	var where: Array = []
	var lists := {}
	for side in 8:
		lens.append(names.map(func(_x): return 6))
	for k in names.size():
		lists[names[k]] = {"at": k, "fps": 12.0, "hit": 0.25, "loop": 0.0 if names[k] in ["stand", "run", "big_1", "big_2", "big_3", "big_on"] else null, "tip": range(8).map(func(_s): return [[10, -20]])}
		for side in 8:
			for i in 6:
				var x := (side * 6 + i) * 24
				img.fill_rect(Rect2i(x + 4, k * 32 + 4, 16, 26), Color8(1 + k % 5, 0, 0))
				img.fill_rect(Rect2i(x + 6 + i * 2, k * 32 + 8, 3, 3), Color8(6, 0, 0))
				where.append_array([side, k, i, frames.size()])
				frames.append([0, x, k * 32, 24, 32, 0])
	img.save_png(at + "/cleric_anew-0.png")
	var key := {"place": "dungeon", "vet": false, "cls": "cleric", "lens": lens, "at": where}
	var f := FileAccess.open(at + "/cleric_anew.json", FileAccess.WRITE)
	f.store_string(JSON.stringify({"sheets": ["cleric_anew-0.png"], "frames": frames, "parts": parts, "keys": [key], "lists": lists, "inks": ["#00000000", "#38c8e8", "#a8383c", "#d8a860", "#8ae4ac", "#b8a0e8", "#ffffff"]}))
	f.close()
	Art.DIR = at
	await _at("cleric")
	await _fresh()
	_line(K.own() and h.art.lists.size() == names.size() and h.arts["town"].lists.has("stand"), "a file %s/cleric_anew.json is there: %d lists seen by name, a town too" % ["assets/heroes", h.art.lists.size()])
	var seen := {}
	var look := func() -> void: seen[K._shown[0]] = true
	_foe(Vector2(1.8, 0))
	await _go(0.5, look)
	h.auto_dir = Vector2(1, 0)
	await _go(0.4, look)
	h.auto_dir = Vector2.ZERO
	for i in 3:
		await _press(0, home + Vector2(2, 0))
		h.auto_attack = false
		while K.swing_t > 0.0 or not K.attack.is_empty():
			look.call()
			await M.get_tree().process_frame
	K.hold_auto = true
	await _press(1, home + Vector2(2, 0))
	h.auto_whirl = false
	await _go(0.6, look)
	K.hold_auto = false
	await _go(0.4, look)
	K.hold_for = 2.7
	await _press(2, home + Vector2(2, 0))
	await _go(3.3, look)
	var want := ["stand", "run", "tap1", "tap2", "tap3", "hold_on", "hold_end", "big_in", "big_1", "big_2", "big_3", "big_go"]
	_line(want.all(func(x): return seen.has(x)), "each move in its own list: %s" % [seen.keys()])
	_line(K.tip() == Vector2(20, -40), "the point of the weapon, as the bake says: %s" % K.tip())
	await _press(0, home + Vector2(2, 0))
	h.auto_attack = false
	h.auto_roll = home + Vector2(-3, 0)
	await _go(0.12)
	var rl: Array = h.roll.look(h._side)
	_line(rl.size() == 5 and rl[0] == Art.number("roll"), "he rolls in his own roll")
	await _go(0.6)
	await _snap("own")
	h.alive = false
	h._down_for = 0.1
	K.picture(h._side)
	_line(K._shown[0] == "fall", "and falls his own way")
	h.alive = true
	Art.DIR = "res://assets/heroes"


func _snap(name: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


## For us: seven moments of his, in the game, one sheet.
func _stills() -> void:
	var c := str(M._arg("cls"))
	await _at(c)
	await _fresh()
	# (--word=frost: with that word before each of his moves)
	if M._arg("word") != "":
		for i in 3:
			h.loadout.front[i][0] = M._arg("word")
		h.loadout.refresh()
	h.unhurt = true
	var out: Array = []
	var crowd := func(life: float) -> void:
		# (all round him, for who fights all round; else a block before him)
		if true:
			kind = str(M._arg("kind")) if M._arg("kind") != "" else "dagger"
			for i in 9:
				_foe(Vector2.from_angle(i * TAU / 9.0 + 0.2) * (2.6 + 1.1 * (i % 2)), life)
			return
		for i in 9:
			_foe(Vector2(2.2 + (i % 3) * 1.1, -1.4 + 1.4 * (i / 3)), life)
	var take := func() -> void:
		await RenderingServer.frame_post_draw
		var im: Image = M.get_viewport().get_texture().get_image()
		out.append(im.get_region(Rect2i(im.get_width() / 2 - 300, im.get_height() / 2 - 230, 760, 400)))
	crowd.call(1.0e7)
	for i in 3:
		await _press(0, home + Vector2(3, 0))
		h.auto_attack = false
		await _go(0.45 if c == "cleric" else (0.2 if c == "spellslinger" else 0.34))
		await take.call()
		await _go(0.4)
	if c == "gladiator":
		K.favour = 30.0
	if c == "necromancer":
		for i in 5:
			K.raise_at(home + Vector2.from_angle(i * 1.3) * 1.3)
		await _go(0.5)
	if c == "assassin":
		for m in M._monsters.list.slice(0, 2):
			K.mark(m, 6)
	await _press(1, home + Vector2(3.3, 0))
	h.auto_whirl = false
	K.hold_auto = c == "cleric"
	await _go(0.4)
	await take.call()
	K.hold_auto = false
	await _go(3.0 if c == "cannoneer" else 0.6)
	if c == "necromancer":
		for i in 5:
			K.raise_at(home + Vector2.from_angle(i * 1.3) * 1.3)
	h.world = home
	K.hold_for = 2.6
	await _press(2, home + Vector2(5, 0))
	await _go(1.6)
	for i in (4 if c == "spellslinger" else 0):
		await take.call()
		await _go(0.07)
	await _go(0.8)
	await take.call()
	await _go(0.5)
	await take.call()
	await _go(0.22)
	await take.call()
	h.auto_roll = home + Vector2(-3, 0)
	await _go(1.0)
	h.auto_roll = home + Vector2(3, 1)
	await _go(0.15)
	await take.call()
	var W: int = 760
	var sheet := Image.create(W * 2 + 8, 408 * ceili(out.size() / 2.0), false, out[0].get_format())
	for i in out.size():
		sheet.blit_rect(out[i], Rect2i(0, 0, W, 400), Vector2i((i % 2) * (W + 8), (i / 2) * 408))
	sheet.save_png("%s/stills_%s.png" % [dir, c])


# --- his talents, each alone: what its card says and what the game does ---

var _was_i := -1


func _with(id: String) -> void:
	await _fresh()
	h.talents = [id] if id != "" else []
	h.talents_changed()
	_even()
	for i in 3:
		K.charges[i] = K.max_charges[i]


## A line for a talent: with it alone `val` is what `want` says.
func _t(id: String, ok: bool, said: String) -> void:
	_line(ok, "%s (%s): %s" % [Talents.of(h.cls, id)["name"], id, said])
	_told[id] = true


var _told := {}


## The harm (percent of attack damage) one tap, the hold or the big move at step `s` does to one before him.
func _deals(i: int, off := Vector2(1.6, 0), s := 1, each := Callable()) -> float:
	var a = _foe(off)
	if each.is_valid():
		each.call(a)
	if i == 0:
		await _tap(a.world, 0.7)
	elif i == 1:
		await _hold(a.world, 1.0)
	else:
		await _big(a.world, s, 2.2)
	return _hit(a) / _one(0)


func _talents() -> void:
	var c := str(M._arg("cls"))
	await _at(c)
	await call("_tal_" + c)
	var all: Array = Talents.tree(c)["talents"].map(func(t): return t["id"])
	_line(all.size() == {"gladiator": 19, "cannoneer": 21}.get(h.cls, 20) and all.all(func(x): return _told.has(x)), "%d talents, every one of them measured%s" % [all.size(), "" if all.all(func(x): return _told.has(x)) else ": not " + str(all.filter(func(x): return not _told.has(x)))])
	_line(all.all(func(x): return Talents.ported(c, x)), "every one of them can be taken")
	# (the tree taken to the end: no two of them fall over each other)
	h.talents = all.duplicate()
	h.talents_changed()
	_clear()
	for k in 6:
		_foe(Vector2(2.0 + (k % 3), -1.0 + (k / 3) * 2.0), 400.0)
	for k in 3:
		await _tap(home + Vector2(2, 0), 0.4)
	await _hold(home + Vector2(2, 0), 1.0)
	await _roll(home + Vector2(-3, 0))
	await _big(home + Vector2(4, 0), 3, 2.5)
	_line(h.alive, "with all twenty at once every move still goes")


func _tal_necromancer() -> void:
	await _with("ncswap")
	K.raise_at(home + Vector2(2.4, 0.4))
	var p0 := home + Vector2(2.4, 0.4)
	h.auto_roll = home + Vector2(3, 0)
	await _go(0.36)
	_t("ncswap", h.roll.last_kind == "ncswap" and h.world.distance_to(p0) < 0.6 and K.dead[0]["x"] < h.world.x - 0.3, "they have changed places")
	await _with("nclonger")
	K.raise_at(home)
	_t("nclonger", _near(K.dead[0]["t"], 9.0, 0.02), "it stays %.1f s" % K.dead[0]["t"])
	await _with("ncmore")
	for i in 9:
		K.raise_at(home)
	_t("ncmore", K.dead.size() == 7 and K.worn()["of"] == 7, "%d stand" % K.dead.size())
	await _with("nckeen")
	K.raise_at(home)
	var v := await _deals(0)
	_t("nckeen", _near(v, 0.9 * 1.75), "one skeleton: %.0f%% with hers" % (v * 100))
	await _with("ncshards")
	K.raise_at(home)
	K.dead[0]["t"] = 0.02
	var a = _foe(Vector2(1.0, 0))
	await _go(0.4)
	_t("ncshards", _near(_hit(a) / _one(0), 0.4), "%.0f%%" % (_hit(a) / _one(0) * 100))
	await _with("ncopen")
	for i in 4:
		await _tap(home + Vector2(2, 0), 0.4)
	_t("ncopen", K.dead.size() == 1, "after 4 Reaps %d stands" % K.dead.size())
	await _with("ncwall")
	for i in 5:
		K.raise_at(home)
	_t("ncwall", _near(K.guard(), 0.75, 0.01), "five stand: %.0f%% less" % ((1 - K.guard()) * 100))
	await _with("ncdouble")
	v = await _deals(2, Vector2(3, 0), 3)
	_t("ncdouble", K.wheels.is_empty() and _near(v, 4.0 * 0.7 * 1.5 * 2), "step 3, both, out and back: %.0f%%" % (v * 100))
	await _with("ncgiant")
	for i in 4:
		K.raise_at(home)
	v = await _deals(0)
	_t("ncgiant", K.dead.size() == 1 and K.up() == 4 and _near(v, 0.9 * 3.0), "four in one: %.0f%% with hers" % (v * 100))
	await _with("ncheavy")
	K.raise_at(home)
	a = _foe(Vector2(1.6, 0))
	var b = _foe(Vector2(2.9, 1.2))
	await _tap(a.world)
	_t("ncheavy", _near(_hit(b) / _one(0), 0.45) or _near(_hit(b) / _one(0), 1.35), "the one beside its target: %.0f%%" % (_hit(b) / _one(0) * 100))
	await _with("nctake")
	K.raise_at(home)
	var got := 0
	for i in 800:
		K.dead[0]["t"] = 6.0
		if K.catches(home + Vector2(1, 0), 1.0):
			got += 1
	_t("nctake", _near(got / 800.0, 0.25, 0.2) and K.dead[0]["t"] <= 6.0, "%d of 800 blows" % got)
	await _with("ncfeed")
	h.life = h.max_life * 0.5
	_foe(Vector2(1.5, 0), 1.0)
	await _tap(home + Vector2(1.5, 0), 0.3)
	_t("ncfeed", h.life >= h.max_life * 0.519, "a kill: %.1f%% of her life" % ((h.life / h.max_life - 0.5) * 100))
	await _with("ncstun")
	K.raise_at(home)
	a = _foe(Vector2(2, 0))
	var st := [0.0]
	await _press(1, a.world)
	h.auto_whirl = false
	await _go(1.0, func() -> void: st[0] = maxf(st[0], a.stun_t))
	_t("ncstun", _near(st[0], 0.6, 0.1), "%.2f s" % st[0])
	await _with("nccorpse")
	K.raise_at(home)
	var weak = _foe(Vector2(2.4, 0), 1.0)
	b = _foe(Vector2(4.1, 0))
	await _hold(home + Vector2(1.1, 0), 1.2)
	_t("nccorpse", _near(_hit(b) / _one(0), 0.6), "one beyond the first burst: %.0f%%" % (_hit(b) / _one(0) * 100))
	await _with("ncsoul")
	for i in 5:
		K.raise_at(home + Vector2(-9, 0))
	for d in K.dead:
		d["st"] = "run"
		d["tx"] = d["x"]
	K.dead.clear()
	for i in 5:
		K.raise_at(home)
	v = await _deals(0)
	_t("ncsoul", _near(v, 0.9 * 1.4 * (1 + 2.5)), "five stand: %.0f%% with theirs" % (v * 100))
	await _with("nclong")
	a = _foe(Vector2(3.3, 0))
	await _tap(a.world)
	var with := _hit(a)
	await _with("")
	b = _foe(Vector2(3.3, 0))
	await _tap(b.world)
	_t("nclong", with > 0.0 and _hit(b) == 0.0, "one 3.3 off is struck, without it not")
	await _with("ncdrain")
	h.life = h.max_life * 0.5
	_foe(Vector2(1.5, 0))
	await _tap(home + Vector2(1.5, 0), 0.45)
	_t("ncdrain", h.life >= h.max_life * 0.509, "%.1f%% of her life" % ((h.life / h.max_life - 0.5) * 100))
	await _with("nclast")
	a = _foe(Vector2(1.5, 0))
	a.life = a.max_life * 0.11
	await _tap(a.world)
	_t("nclast", not is_instance_valid(a) or a.dead, "one at 11% is dead")
	await _with("nchook")
	a = _foe(Vector2(2.3, 0))
	var d0: float = a.world.distance_to(home)
	for i in 3:
		h.world = home
		await _tap(home + Vector2(2, 0), 0.7)
	_t("nchook", d0 - a.world.distance_to(home) > 0.6, "after the third %.1f tiles nearer" % (d0 - a.world.distance_to(home)))
	await _with("nccool")
	for i in 3:
		_foe(Vector2(2 + i, 0), 1.0)
	await _big(home + Vector2(3, 0), 1, 0.4)
	var left: float = K.cd[2]
	_t("nccool", left < K.full[2] - 3.0, "three killed: %.1f of %.1f s left" % [left, K.full[2]])


func _tal_assassin() -> void:
	await _with("asthrough")
	var a = _foe(Vector2(1.5, 0))
	await _roll(home + Vector2(3, 0))
	_t("asthrough", K.marks_on(a) == 1, "%d mark" % K.marks_on(a))
	await _with("aslong")
	a = _foe(Vector2(1.5, 0))
	await _tap(a.world, 0.1)
	_t("aslong", float(K.marks[a.get_instance_id()]["t"]) > 6.5, "%.1f s" % float(K.marks[a.get_instance_id()]["t"]))
	await _with("asvenom")
	a = _foe(Vector2(1.5, 0))
	await _tap(a.world, 0.1)
	var p: float = a.poison_dps * 4.0 / _one(0)
	_t("asvenom", _near(p, 0.25), "%.0f%% over 4 s" % (p * 100))
	await _tap(a.world, 0.1)
	_line(a.poison_dps * 4.0 / _one(0) > 0.7, "it stacks: %.0f%%" % (a.poison_dps * 4.0 / _one(0) * 100))
	await _with("asvenom")
	h.talents = ["asvenom", "asnumb"]
	a = _foe(Vector2(1.5, 0))
	await _tap(a.world, 0.1)
	_t("asnumb", _near(a.still_k, 0.2) and a.still_t > 3.5, "%.0f%% for %.1f s" % [a.still_k * 100, a.still_t])
	await _with("asspread")
	a = _foe(Vector2(1.5, 0), 5.0)
	var b = _foe(Vector2(3.2, 0.6))
	a.dose(3.0, 4.0)
	await _tap(a.world, 0.2)
	_t("asspread", b.poison_t > 3.0 and b.poison_dps > 0.0, "%.1f a second on its neighbour" % b.poison_dps)
	await _with("asblack")
	a = _foe(Vector2(1.5, 0))
	a.dose(10.0, 4.0)
	var worth: float = a.poison_dps * a.poison_t
	var l0 := _hit(a)
	await _press(1, a.world)
	h.auto_whirl = false
	await _go(0.4 if K.large() else 0.3)
	_t("asblack", a.poison_t <= 0.0 and _hit(a) - l0 > _one(0) + worth * 0.7, "%.0f of poison paid at once" % worth)
	await _with("asthick")
	a = _foe(Vector2(1.5, 0))
	K.mark(a, 5)
	await _tap(a.world, 0.2)
	_t("asthick", _near(_hit(a) / _one(0), 1.1, 0.03), "five marks: %.0f%%" % (_hit(a) / _one(0) * 100))
	await _with("asburst")
	a = _foe(Vector2(1.5, 0))
	b = _foe(Vector2(3.0, 1.0))
	K.mark(a, 8)
	await _hold(a.world, 0.4)
	_t("asburst", _near(_hit(b) / _one(0), 1.5), "%.0f%% to its neighbour" % (_hit(b) / _one(0) * 100))
	await _with("asshadow")
	if h.roll.FREE:
		# (THE ROLL IS FREE: gone, once a hit has found him rolling)
		a = _foe(Vector2(1.5, 0))
		await _roll(home + Vector2(3, 0), 0.6)
		var not_yet: bool = h.unseen == null or not h.unseen.on()
		h.auto_roll = home + Vector2(-3, 0)
		await _go(0.1)
		h.hurt_by(5.0, "phys", [], {}, a)
		_t("asshadow", not_yet and h.unseen != null and h.unseen.lost(a) and _near(h.unseen.t, 1.5, 0.1), "a plain roll: not gone (%s); rolled through a hit: gone for %.1f s" % [str(not_yet), h.unseen.t if h.unseen != null else 0.0])
		h.unseen.stop()
		await _go(0.6)
	else:
		await _roll(home + Vector2(3, 0), 0.4)
		_t("asshadow", h._invuln > 0.3, "%.2f s more" % h._invuln)
	await _with("asbehind")
	a = _foe(Vector2(1.5, 0))
	await _hold(a.world, 0.5)
	h.world = home
	var had := _hit(a)
	for i in 4:
		await _tap(a.world, 0.3)
	_t("asbehind", _near((_hit(a) - had) / _one(0), 3 * 1.4 + 1.0, 0.05), "four stabs after it: %.0f%%" % ((_hit(a) - had) / _one(0) * 100))
	await _with("asfirst")
	a = _foe(Vector2(4.4, 0))
	await _roll(home + Vector2(3, 0), 0.35 if not h.roll.FREE else 0.6)
	if h.roll.FREE:
		a.world = h.world + Vector2(1.4, 0)
		K._vanish_for(1.5)
	await _press(0, a.world)
	h.auto_attack = false
	await _go(0.4)
	_t("asfirst", K.marks_on(a) == 3, "%d marks" % K.marks_on(a))
	await _with("asvanish")
	a = _foe(Vector2(1.5, 0), 1.0)
	h.roll.cd = 1.2
	await _hold(a.world, 0.3)
	if h.roll.FREE:
		_t("asvanish", h.unseen != null and h.unseen.on() and h.unseen.t > 1.5, "nobody sees him for %.1f s more" % (h.unseen.t if h.unseen != null else 0.0))
		h.unseen.stop()
	else:
		_t("asvanish", h.roll.cd <= 0.0 and h._invuln > 0.6, "the roll ready, %.1f s untouched" % h._invuln)
	await _with("asslip")
	var got := 0
	for i in 1000:
		got += int(K.catches(home, 1.0))
	_t("asslip", _near(got / 1000.0, 0.12, 0.3), "%d of 1000" % got)
	await _with("asagain")
	a = _foe(Vector2(1.5, 0))
	K.mark(a, 5)
	await _hold(a.world, 0.3)
	_t("asagain", K.marks_on(a) == 3, "%d left" % K.marks_on(a))
	await _with("asthrow")
	a = _foe(Vector2(5.0, 0))
	for i in 3:
		await _tap(home + Vector2(2, 0), 0.5)
	_t("asthrow", _near(_hit(a) / _one(0), 0.6), "one 5 tiles off: %.0f%%" % (_hit(a) / _one(0) * 100))
	await _with("assleeves")
	_t("assleeves", K.many(0) == 5 and K.many(2) == 11, "5, 8, 11 knives")
	await _with("ashome")
	a = _foe(Vector2(3.0, 0))
	await _big(a.world, 1, 0.45)
	var m1: int = K.marks_on(a)
	await _go(1.2)
	_t("ashome", K.marks_on(a) > m1, "%d marks out, %d after they are home" % [m1, K.marks_on(a)])
	await _with("asround")
	a = _foe(Vector2(-3.0, 0))
	await _big(home + Vector2(3, 0), 1, 1.6)
	_t("asround", K.many(0) == 6 and _hit(a) > 0.0, "%d, one behind him struck" % K.many(0))
	await _with("asquick")
	_t("asquick", _near(K.tap_k(), 1.35 * 1.15, 0.01), "%.2f times as quick" % (K.tap_k() / 1.35))
	await _with("asten")
	a = _foe(Vector2(1.5, 0))
	K.mark(a, 12)
	_t("asten", K.marks_on(a) == 10, "%d" % K.marks_on(a))


func _tal_cannoneer() -> void:
	await _with("cnkick")
	var a = _foe(Vector2(0.9, 0.4) if not h.roll.FREE else Vector2(-3.6, 0.4))
	await _roll(home + Vector2(-3, 0), 0.4 if not h.roll.FREE else 0.9)
	_t("cnkick", _near(home.x - h.world.x, 4.0, 0.06) and _near(_hit(a) / _one(0), 0.8), "%.1f tiles, %.0f%%" % [home.x - h.world.x, _hit(a) / _one(0) * 100])
	await _with("cnfour")
	_t("cnfour", K.max_charges[1] == 4 and K.worn()["of"] == 4, "%d kegs" % K.max_charges[1])
	await _with("cnbigger")
	a = _foe(Vector2(0, 3.4))
	K.lay(home, 1.0)
	await _go(3.3)
	_t("cnbigger", _near(_hit(a) / _one(0), 1.0), "one 3.4 off: %.0f%%" % (_hit(a) / _one(0) * 100))
	await _with("cnchain")
	a = _foe(Vector2(4.2, 0))
	K.lay(home, 1.0)
	K.lay(home + Vector2(2.3, 0), 1.0)
	K.kegs[1]["t"] = 9.0
	await _go(3.6)
	_t("cnchain", _near(_hit(a) / _one(0), 1.4), "the second: %.0f%%" % (_hit(a) / _one(0) * 100))
	await _with("cnnails")
	a = _foe(Vector2(1.0, 0))
	K.lay(home, 1.0)
	K.kegs[0]["t"] = 0.05
	await _go(0.12)
	var bl: float = a.bleed_dps * 3.0 / _one(0)
	_t("cnnails", _near(bl, 0.6) and a.bleed_t > 2.5, "%.0f%% over 3 s" % (bl * 100))
	await _with("cntrip")
	K.lay(home, 1.0)
	a = _foe(Vector2(0.9, 0))
	await _go(0.6)
	_t("cntrip", K.kegs.is_empty() and _near(_hit(a) / _one(0), 1.3), "touched: %.0f%%" % (_hit(a) / _one(0) * 100))
	await _with("cnboot")
	a = _foe(Vector2(2.0, 0))
	await _hold(home + Vector2(4.0, 0), 0.9)
	_t("cnboot", _near(_hit(a) / _one(0), 0.5) and Vector2(K.kegs[0]["x"], K.kegs[0]["y"]).distance_to(home) > 3.7, "one on the way %.0f%%" % (_hit(a) / _one(0) * 100))
	await _with("cnshort")
	K.lay(home, 1.0)
	_t("cnshort", _near(K.kegs[0]["t"], 1.5, 0.01), "%.1f s" % K.kegs[0]["t"])
	await _with("cnleave")
	await _roll(home + Vector2(3, 0))
	_t("cnleave", K.kegs.size() == 1 and Vector2(K.kegs[0]["x"], K.kegs[0]["y"]).distance_to(home) < 0.3 and K.charges[1] == (2 if h.roll.FREE else 3), "one lies there, %s gone from his back" % ("one of his three" if h.roll.FREE else "none"))
	await _with("cnbutt")
	a = _foe(Vector2(1.4, 0))
	var at0: Vector2 = a.world
	await _tap(a.world)
	_t("cnbutt", _near(_hit(a) / _one(0), 1.6) and _near(a.world.distance_to(at0), 1.5, 0.25), "%.0f%%, %.1f tiles" % [_hit(a) / _one(0) * 100, a.world.distance_to(at0)])
	await _with("cnbutt")
	h.talents = ["cnbutt", "cnwide"]
	a = _foe(Vector2(1.4, 0))
	var b = _foe(Vector2(0.4, 1.5))
	await _tap(a.world)
	_t("cnwide", _near(_hit(b) / _one(0), 1.6) and _near(_hit(a) / _one(0), 1.6), "%.0f%% beside him too" % (_hit(b) / _one(0) * 100))
	await _with("cnbelly")
	_t("cnbelly", _near(K.guard(), 0.88, 0.001), "%.0f%% less" % ((1 - K.guard()) * 100))
	await _with("cnland")
	a = _foe(Vector2(-1.8, 0))
	await _big(home + Vector2(8, 0), 1, 0.4)
	_t("cnland", _near(_hit(a) / _one(0), 1.5), "%.0f%% where he comes down" % (_hit(a) / _one(0) * 100))
	await _with("cnfirm")
	h.knock(Vector2(1, 0), 2.0)
	await _go(0.3)
	K.hold_for = 99.0
	await _press(2, home + Vector2(5, 0))
	await _go(0.5)
	h.held = 0.3
	await _go(0.2)
	_t("cnfirm", h.world.distance_to(home) < 0.1 and K.holding(), "not pushed, the charge goes on")
	h.held = 0.0
	await _with("cnbutt")
	h.talents = ["cnbutt", "cnbell"]
	a = _foe(Vector2(1.4, 0))
	var st := [0.0]
	await _press(0, a.world)
	h.auto_attack = false
	await _go(0.8, func() -> void: st[0] = maxf(st[0], a.stun_t))
	_t("cnbell", _near(st[0], 0.8, 0.1), "%.2f s" % st[0])
	await _with("cngrape")
	for i in 3:
		await _tap(home + Vector2(4, 0), 0.0 if i == 2 else 0.6)
	while K.shots.is_empty():
		await M.get_tree().process_frame
	var balls: int = K.shots.size()
	_t("cngrape", balls == 5 and _near(K.shots[-1]["dmg"] * 0.9, 0.4), "%d balls, the small ones %.0f%%" % [balls, K.shots[-1]["dmg"] * 90])
	await _with("cnhot")
	a = _foe(Vector2(3, 0))
	await _tap(a.world, 0.4)
	while a.burn_t <= 0.0 and K._clock < 1e6 and not K.shots.is_empty():
		await M.get_tree().process_frame
	_t("cnhot", _near(a.burn_dps * 3.0 / _one(0), 0.3), "%.0f%% over 3 s" % (a.burn_dps * 3.0 / _one(0) * 100))
	await _with("cnlong")
	a = _foe(Vector2(10.4, 0))
	var free: bool = a.world.distance_to(home) > 9.5
	K.shots.clear()
	await _tap(home + Vector2(5, 0), 0.45)
	_t("cnlong", not K.shots.is_empty() and K.shots[0]["dist"] + K.shots[0]["flown"] > 10.9 or not free, "it flies %.1f tiles" % (K.shots[0]["dist"] + K.shots[0]["flown"] if not K.shots.is_empty() else 0.0))
	await _with("cnbroad")
	a = _foe(Vector2(5, 0))
	b = _foe(Vector2(8.4, 0))
	await _big(a.world, 1, 1.6)
	_t("cnbroad", _near(_hit(a) / _one(0), 3.0) and _hit(b) > 0.0, "the middle takes all three, %.0f%%; one 3.4 behind %.0f%%" % [_hit(a) / _one(0) * 100, _hit(b) / _one(0) * 100])
	await _with("cnchainshot")
	a = _foe(Vector2(3, 0))
	await _tap(a.world, 0.5)
	_t("cnchainshot", _near(a.still_k, 0.25) and a.still_t > 0.5, "%.0f%%" % (a.still_k * 100))
	await _with("cnbring")
	K.charges[1] = 1
	K.cd[1] = 3.0
	_foe(Vector2(3, 0), 1.0)
	await _tap(home + Vector2(3, 0), 0.8)
	_t("cnbring", K.cd[1] < 1.3, "%.1f s left" % K.cd[1])


## His hold at its most: his favour full, or (first/gladiator_kit.gd) a weapon of the crowd's on him.
func _armed(what := "net") -> void:
	if K.get("arena") != null:
		K.arena = what
	else:
		K.favour = 30.0


func _tal_gladiator() -> void:
	# (the crowd's net has its wind-up and its way through the air before it catches anybody)
	var lands := 0.6 if K.get("arena") == null else 1.1
	var arm := func(k: String) -> void: _arm(k)
	await _with("glside")
	h.auto_roll = home + Vector2(0, 3)
	await _go(0.5)
	if h.roll.FREE:
		var a = _foe(Vector2(1.5, 0))
		var was: float = K.favour
		await _go(0.2)
		h.auto_roll = home + Vector2(0, -3)
		await _go(0.1)
		h.hurt_by(5.0, "phys", [], {}, a)
		h.hurt_by(5.0, "phys", [], {}, a)
		_t("glside", _near(K.favour - was, 9.0), "one hit sidestepped, struck at twice by the same one: %d favour" % (K.favour - was))
	else:
		_t("glside", _near(K.owed, 9.0), "the next hit wins %d" % K.owed)
	await _with("glborn")
	_t("glborn", _near(K.full_at(), 25.0) and K.worn()["of"] == 25, "full at %d" % K.full_at())
	await _with("glwall")
	_t("glwall", _near(K.catch_k(), 0.5), "%.0f%%" % (K.catch_k() * 100))
	await _with("glanswer")
	var a = _foe(Vector2(1.6, 0))
	h.face = Vector2(1, 0)
	while not K.catches(a.world, 1.0):
		pass
	K.owed = 0.0
	await _tap(a.world)
	var one := _hit(a) / _one(0)
	await _tap(a.world)
	_t("glanswer", _near(one, 1.8) and _near(_hit(a) / _one(0) - one, 1.0), "the next %.0f%%, the one after %.0f%%" % [one * 100, (_hit(a) / _one(0) - one) * 100])
	await _with("glspikes")
	a = _foe(Vector2(1.6, 0))
	h.face = Vector2(1, 0)
	while not K.catches(a.world, 1.0):
		pass
	_t("glspikes", _near(_hit(a) / _one(0), 0.6), "%.0f%%" % (_hit(a) / _one(0) * 100))
	await _with("gltower")
	var g0: float = K.guard()
	K.favour = 30.0
	if K.get("arena") != null:
		K.arena = "net"
	_t("gltower", g0 == 1.0 and _near(K.guard(), 0.75, 0.001), "full: %.0f%% less" % ((1 - K.guard()) * 100))
	await _with("glheal")
	for i in 3:
		# (the crowd's net comes down before him, never over him: the three stand before him then)
		_foe(Vector2.from_angle(float(i) if K.get("arena") == null else (i - 1) * 0.6) * 1.9)
	_armed()
	h.life = h.max_life * 0.5
	await _hold(home + Vector2(1, 0), lands)
	_t("glheal", h.life >= h.max_life * 0.558, "three struck: %.1f%% of his life" % ((h.life / h.max_life - 0.5) * 100))
	await _with("glring")
	a = _foe(Vector2(1.9, 0))
	await _big(home + Vector2(3, 0), 1, 2.8)
	_t("glring", _hit(a) / _one(0) >= 1.7 and _hit(a) / _one(0) <= 2.6 and K.discs.is_empty(), "2 s round him: %.0f%% to one" % (_hit(a) / _one(0) * 100))
	await _with("glduel")
	a = _foe(Vector2(1.6, 0))
	await _tap(a.world)
	one = _hit(a) / _one(0)
	_foe(Vector2(-2.6, 0))
	await _tap(a.world)
	_t("glduel", _near(one, 1.3) and _near(_hit(a) / _one(0) - one, 1.0), "alone %.0f%%, with another near %.0f%%" % [one * 100, (_hit(a) / _one(0) - one) * 100])
	await _with("glthird")
	a = _foe(Vector2(1.6, 0))
	for i in K.chain():
		await _tap(a.world, 0.3)
	_t("glthird", _near(_hit(a) / _one(0), 5.1 if K.anew() else 3.8), "%d: %.0f%%" % [K.chain(), _hit(a) / _one(0) * 100])
	await _with("glthumb")
	a = _foe(Vector2(1.3, 0))
	a.life = a.max_life * 0.19
	_armed()
	await _hold(a.world, lands)
	_t("glthumb", not is_instance_valid(a) or a.dead, "one at 19% is dead")
	await _with("glshow")
	a = _foe(Vector2(1.6, 0))
	K.owed = 3.0
	await _tap(a.world)
	_t("glshow", _near(_hit(a) / _one(0), 1.25), "%.0f%%" % (_hit(a) / _one(0) * 100))
	await _with("glencore")
	_armed()
	if K.get("arena") != null:
		_foe(Vector2(1.5, 0))
	await _hold(home + Vector2(1, 0), lands)
	_t("glencore", _near(K.favour, 10.0 if K.get("arena") == null else 11.0), "%d kept" % K.favour)
	arm.call("two")
	await _with("glquick")
	_t("glquick", _near(K.tap_k(), 2.3, 0.01), "%.2f times as quick" % (K.tap_k() / 2.0))
	await _with("glcuts")
	a = _foe(Vector2(1.6, 0))
	await _tap(a.world, 0.3)
	_t("glcuts", _near(a.bleed_dps * 3.0 / _one(0), 0.4), "%.0f%% over 3 s" % (a.bleed_dps * 3.0 / _one(0) * 100))
	await _with("glapplause")
	a = _foe(Vector2(1.6, 0))
	await _tap(a.world, 0.3)
	_t("glapplause", _near(K.favour, 2.0), "%d for one hit" % K.favour)
	await _with("glboth")
	# (near behind him: each blow takes him a third of a metre on, and not every foe is a broad one)
	a = _foe(Vector2(-1.1, 0))
	a.world = home + Vector2(-1.3, 0)
	for i in K.chain():
		await _tap(home + Vector2(2, 0), 0.25)
	_t("glboth", _near(_hit(a) / _one(0), float(K.N["two"][1])), "one behind him: %.0f%%" % (_hit(a) / _one(0) * 100))
	await _with("glfeet")
	_t("glfeet", _near(K.walk_slow(), 1.12, 0.001), "%.0f%% faster" % ((K.walk_slow() - 1) * 100))
	await _with("glblood")
	for i in 3:
		K.on_kill(null)
	_t("glblood", _near(K.tap_k(), 2.0 * 1.15, 0.01), "three kills: %.0f%% faster" % ((K.tap_k() / 2.0 - 1) * 100))
	arm.call("shield")


func _tal_cleric() -> void:
	await _with("clpush")
	var a = _foe(Vector2(1.6, 0.2))
	var at0: Vector2 = a.world
	await _roll(home + Vector2(3, 0), 0.6)
	_t("clpush", _near(_hit(a) / _one(0), 0.6) and a.world.distance_to(at0) > 0.6, "%.0f%%, %.1f tiles" % [_hit(a) / _one(0) * 100, a.world.distance_to(at0)])
	await _with("clchain")
	a = _foe(Vector2(3.5, 0))
	await _tap(a.world)
	_t("clchain", _hit(a) > 0.0, "one 3.5 off is struck by the first")
	await _with("clember")
	a = _foe(Vector2(1.8, 0))
	await _tap(a.world, 0.5)
	_t("clember", _near(a.burn_dps * 3.0 / _one(0), 0.3), "%.0f%% over 3 s" % (a.burn_dps * 3.0 / _one(0) * 100))
	await _with("clhot")
	a = _foe(Vector2(1.8, 0))
	K.heat = 1.0
	await _tap(a.world)
	_t("clhot", _near(_hit(a) / _one(0), 1.32, 0.03), "%.0f%%" % (_hit(a) / _one(0) * 100))
	await _with("clblaze")
	a = _foe(Vector2(1.8, 0))
	await _ward(a, 0.3)
	_t("clblaze", _near(a.burn_dps * 3.0 / _one(0), 0.6), "%.0f%% over 3 s" % (a.burn_dps * 3.0 / _one(0) * 100))
	await _with("clashes")
	await _big(home + Vector2(4, 0), 1, 0.5)
	a = _foe(Vector2(3, 0))
	await _go(4.2)
	_t("clashes", _hit(a) / _one(0) > 1.1 and _hit(a) / _one(0) < 1.8 and K.ashes.is_empty(), "%.0f%% to one who came to stand there" % (_hit(a) / _one(0) * 100))
	await _with("clwarm")
	a = _foe(Vector2(1.8, 0), 1.0)
	a.set_alight(0.01, 3.0)
	h.life = h.max_life * 0.5
	await _tap(a.world, 0.6)
	_t("clwarm", h.life >= h.max_life * 0.519, "%.1f%% of her life" % ((h.life / h.max_life - 0.5) * 100))
	await _with("clmartyr")
	h.life = h.max_life * 0.3
	a = _foe(Vector2(1.8, 0))
	await _tap(a.world)
	_t("clmartyr", _near(_hit(a) / _one(0), 1.43, 0.03), "%.0f%%" % (_hit(a) / _one(0) * 100))
	await _with("clcold")
	a = _foe(Vector2(1.8, 0))
	for i in 3:
		await _tap(a.world, 0.1)
	await _go(0.3)
	_t("clcold", a.chill_t > 0.0 and _near(a.chill, 0.3), "%.0f%%" % (a.chill * 100))
	await _with("clnumb")
	a = _foe(Vector2(1.8, 0))
	for i in 2:
		await _tap(a.world, 0.1)
	await _go(0.2)
	_t("clnumb", _near(a.still_k, 0.5), "%.0f%%" % (a.still_k * 100))
	await _with("clthick")
	_t("clthick", _near(K.holds_most(), h.max_life * 0.5), "%.0f of %.0f" % [K.holds_most(), h.max_life])
	await _with("clshatter")
	a = _foe(Vector2(1.8, 0))
	a.still_k = 0.1
	a.still_t = 5.0
	await _tap(a.world)
	_t("clshatter", _near(_hit(a) / _one(0), 1.375, 0.03), "%.0f%%" % (_hit(a) / _one(0) * 100))
	await _with("clwalk")
	K.hold_auto = true
	await _press(1, home + Vector2(2, 0))
	h.auto_whirl = false
	await _go(0.4)
	_t("clwalk", K.warding() and K.walk_slow() == 1.0, "%.0f%% of her pace" % (K.walk_slow() * 100))
	K.hold_auto = false
	await _go(0.4)
	await _with("cldeep")
	a = _foe(Vector2(1.8, 0))
	await _ward(a, 0.1)
	_t("cldeep", a.frozen_t > 0.3, "%.1f s" % a.frozen_t)
	await _with("clstatic")
	# (near enough that he is still within 5 m after her three steps: drawn new she goes 2.25 m on)
	var b = _foe(Vector2(-2.5, 0))
	for i in 3:
		await _tap(home + Vector2(2, 0), 0.3)
	_t("clstatic", _near(_hit(b) / _one(0), 0.4), "one behind her: %.0f%%" % (_hit(b) / _one(0) * 100))
	await _with("clquick")
	_t("clquick", _near(K.tap_k(), 0.9 * 1.12, 0.01), "%.2f times as quick" % (K.tap_k() / 0.9))
	await _with("clanswer")
	a = _foe(Vector2(1.8, 0))
	K.hold_auto = true
	await _press(1, a.world)
	h.auto_whirl = false
	await _go(0.4)
	h._invuln = 0.0
	h.hurt_by(5.0, "phys", [], {}, a)
	_t("clanswer", _near(_hit(a) / _one(0), 0.5), "%.0f%%" % (_hit(a) / _one(0) * 100))
	K.hold_auto = false
	await _go(0.4)
	await _with("clthree")
	a = _foe(Vector2(1.6, 0.0))
	b = _foe(Vector2(6.0, 0))
	await _big(home + Vector2(6, 0), 3, 1.6)
	_t("clthree", _hit(a) / _one(0) > 2.4 and _hit(b) / _one(0) > 2.4, "the near one %.0f%%, the far one %.0f%%" % [_hit(a) / _one(0) * 100, _hit(b) / _one(0) * 100])
	await _with("clwaves")
	await _big(home + Vector2(4, 0), 1, 0.25)
	_t("clwaves", K.waves.size() == 3, "%d" % K.waves.size())
	await _with("clcircle")
	a = _foe(Vector2(0, 1.2))
	K.hold_for = 9.0
	await _press(2, home + Vector2(5, 0))
	await _go(1.3)
	_t("clcircle", _near(_hit(a) / _one(0), 0.4 * 5, 0.22), "1.3 s under it: %.0f%%" % (_hit(a) / _one(0) * 100))


func _ward(a, after: float) -> void:
	K.hold_auto = true
	await _press(1, a.world)
	h.auto_whirl = false
	await _go(0.5)
	K.hold_auto = false
	await _go(after)


func _tal_spellslinger() -> void:
	# (his new rules: five shots a little less, the last one double; the old ones: all alike)
	var one: float = K.share_of(false) if K.has_method("share_of") else 1.0
	var last: float = K.share_of(true) if K.has_method("share_of") else 1.0
	await _with("ssload")
	K.loaded = 1
	await _roll(home + Vector2(3, 0), 0.4 if not h.roll.FREE else 0.6)
	_t("ssload", K.loaded == 6, "%d" % K.loaded)
	await _with("ssseven")
	K.loaded = K.most()
	_t("ssseven", K.most() == 7 and K.worn()["of"] == 7, "%d" % K.most())
	await _with("ssjump")
	var a = _foe(Vector2(3, 0))
	var b = _foe(Vector2(5.0, 1.5))
	await _tap(a.world, 0.7)
	_t("ssjump", _near(_hit(b) / _one(0), 0.5 * one), "%.0f%% to the next" % (_hit(b) / _one(0) * 100))
	await _with("ssjump")
	h.talents = ["ssjump", "sstwice"]
	a = _foe(Vector2(3, 0))
	b = _foe(Vector2(5.0, 1.5))
	var d = _foe(Vector2(5.6, 4.4))
	await _tap(a.world, 1.0)
	_t("sstwice", _near(_hit(d) / _one(0), 0.25 * one) or _near(_hit(b) / _one(0), 0.25 * one), "%.0f%% to the third" % (_hit(d) / _one(0) * 100))
	await _with("sswall")
	await _tap(home + Vector2(3, 0), 0.0)
	await _go(0.3)
	_t("sswall", not K.shots.is_empty() and K.shots[0].get("bounce", false), "the shot is told to come off a wall once")
	await _with("ssstorm")
	a = _foe(Vector2(0, 4.0))
	# (straight on the line of one of the eight: a cell's middle lies half a tile beside it, where a shot only grazes him, now and then)
	a.world = home + Vector2(0, 4.0)
	K.shots.clear()
	K.full_again()
	var many: int = K.shots.size()
	await _go(0.6)
	_t("ssstorm", many == 8 and _near(_hit(a) / _one(0), 0.6), "%d, one 4 off: %.0f%%" % [many, _hit(a) / _one(0) * 100])
	await _with("ssboth")
	await _press(1, home + Vector2(4, 0))
	h.auto_whirl = false
	await _go(0.3)
	_t("ssboth", K.fan_n == 8, "%d" % K.fan_n)
	await _with("ssring")
	a = _foe(Vector2(1.5, 0))
	a.r = 1.0
	K.hold_for = 9.0
	await _press(2, home + Vector2(5, 0))
	await _go(3.4)
	_t("ssring", K.last_big["shots"] >= 48 and _hit(a) / _one(0) > 0.6 * 6, "%d shots, %.0f%% to one near" % [K.last_big["shots"], _hit(a) / _one(0) * 100])
	await _with("ssaim")
	await _go(0.8)
	a = _foe(Vector2(3, 0))
	await _tap(a.world)
	_t("ssaim", _near(_hit(a) / _one(0), 1.6 * one), "%.0f%%" % (_hit(a) / _one(0) * 100))
	await _with("sssixth")
	a = _foe(Vector2(3, 0))
	K.loaded = 1
	await _tap(a.world, 0.5)
	_t("sssixth", _near(_hit(a) / _one(0), 3.0 if last > 1.0 else 2.0), "%.0f%%" % (_hit(a) / _one(0) * 100))
	# (its card says what it does, and a whole round with it is worth what it was: 700%)
	print("HEROES6    Save the Last says: ", Talents.of("spellslinger", "sssixth")["text"], " A round: %.0f%%" % ((5.0 * one + (3.0 if last > 1.0 else 2.0)) * 100))
	await _with("ssfar")
	a = _foe(Vector2(7.5, 0))
	await _tap(a.world, 0.7)
	_t("ssfar", _near(_hit(a) / _one(0), 1.4 * one) or a.world.distance_to(home) < 6.8, "7.5 off: %.0f%%" % (_hit(a) / _one(0) * 100))
	await _with("ssheart")
	a = _foe(Vector2(2, 0))
	b = _foe(Vector2(4, 0))
	K.loaded = 1
	await _tap(a.world, 0.5)
	_t("ssheart", _near(_hit(b) / _one(0), last) and _hit(a) > 0.0, "the one behind: %.0f%%" % (_hit(b) / _one(0) * 100))
	await _with("ssfast")
	_t("ssfast", _near(K.reload_secs(), 1.0, 0.001), "%.1f s" % K.reload_secs())
	await _with("sscold")
	a = _foe(Vector2(2, 0), 1.0)
	K.loaded = 1
	await _tap(a.world, 0.35)
	_t("sscold", K.loaded == 6, "%d at once" % K.loaded)
	for q in [["ssflame", 6], ["ssfrost", 5], ["ssbolt", 4]]:
		await _with(q[0])
		a = _foe(Vector2(3, 0))
		b = _foe(Vector2(4.0, 2.2))
		K.loaded = q[1]
		await _tap(a.world, 0.5)
		match q[0]:
			"ssflame":
				_t(q[0], _near(a.burn_dps * 3.0 / _one(0), 0.4), "the first: %.0f%% over 3 s" % (a.burn_dps * 3.0 / _one(0) * 100))
			"ssfrost":
				_t(q[0], _near(a.still_k, 0.3) and a.burn_t <= 0.0, "the second: %.0f%% slower" % (a.still_k * 100))
			"ssbolt":
				_t(q[0], _near(_hit(b) / _one(0), 0.3), "the third: %.0f%% to another" % (_hit(b) / _one(0) * 100))
	await _with("sscurse")
	a = _foe(Vector2(3, 0))
	K.hexed[a] = [6, 4.0]
	await _tap(a.world)
	_t("sscurse", _near(_hit(a) / _one(0), 1.24 * one, 0.045), "after six: %.0f%%" % (_hit(a) / _one(0) * 100))
	await _with("sswide")
	_t("sswide", _near(K.nova_r(), 3.2, 0.001), "%.1f tiles" % K.nova_r())
	await _with("ssfull")
	a = _foe(Vector2(1.5, 0))
	K.full_again()
	await _go(0.1)
	_t("ssfull", _near(_hit(a) / _one(0), 1.6), "%.0f%%" % (_hit(a) / _one(0) * 100))


# --- his tree as the phone shows it, and his cards ---

func _tree() -> void:
	var c := str(M._arg("cls"))
	await _at(c)
	M.loot.level = 50
	h.loadout.set_level(50, true)
	var fails: Array = []
	for t in Talents.tree(c)["talents"]:
		var path: Array = [t["id"]]
		while not (Talents.of(c, path[0])["from"] as Array).is_empty():
			path.push_front(Talents.of(c, path[0])["from"][0])
		var took: Array = []
		for x in path:
			if Talents.take_problem(c, 50, took, x) != "":
				fails.append(t["id"])
			took.append(x)
		if Talents.unlearn_problem(c, took, t["id"]) != "" or Talents.clean(c, 50, took).size() != took.size():
			fails.append(t["id"])
	_line(fails.is_empty(), "each can be reached, taken, undone and read back %s" % str(fails if not fails.is_empty() else ""))
	var CT := preload("res://scripts/cards_true.gd")
	CT.CARDS_TRUE = true
	for i in 3:
		print("HEROES6 CARD %s | %s" % [Six.moves(c)[i], CT.move(Six.moves(c)[i], Words.data()["skills"][Six.moves(c)[i]]["desc"])])
	for t in Talents.tree(c)["talents"]:
		var said: String = CT.talent(c, t["id"], t["text"])
		if said != t["text"]:
			print("HEROES6 CARD %s | %s" % [t["id"], said])
	h.talents = Talents.tree(c)["talents"].map(func(t): return t["id"]).slice(0, 6)
	h.talents_changed()
	M._inv.toggle()
	M._inv._page = "talents"
	await _go(0.8)
	await _snap("tree")


## `--part=chaintalents --hordes=1`: what each of the talents that touch THE LAST ONE does when it goes on through a crowd.
func _chaintalents() -> void:
	await _at("assassin")
	M._monsters.horde.crowds.clear()
	# (a chain of eight through a crowd, he with `t` alone; `at`: called as it is over)
	var go := func(t: Array, extra := Callable()) -> Array:
		await _fresh()
		h.talents = t
		h.talents_changed()
		if h.roll != null:
			h.roll.cd = 5.0
		var them := _crowd_of(30, 1.3, 5.4)
		if extra.is_valid():
			extra.call(them)
		var first = them[0]
		for m in them:
			if m.world.distance_to(h.world) < first.world.distance_to(h.world):
				first = m
		K.mark(first, 12)
		await _press(1, home + Vector2(3, 0))
		h.auto_whirl = false
		await _go(0.15)
		while not K.move.is_empty():
			await M.get_tree().process_frame
		return them
	var down := func(them: Array) -> int: return them.filter(func(m): return not is_instance_valid(m) or m.dead).size()
	var them: Array = await go.call([])
	await _go(1.0)
	var plain: int = down.call(them)
	_line(plain == 8, "nothing: %d fall" % plain)
	# (he ends at their edge, where now and then nobody stands within the ring's reach of the last one: done again till two do)
	var by := 0
	var gone_ := 0
	var tries := 0
	while by < 2 and tries < 8:
		tries += 1
		them = await go.call(["asburst"])
		var last_ = K.cut_ones[-1]["m"]
		by = them.filter(func(m): return is_instance_valid(m) and not m.dead and not K.is_cut(m) and m.world.distance_to(last_.world) <= 2.5).size()
		await _go(1.0)
		gone_ = down.call(them)
	_line(by >= 2 and gone_ > 8, "PARTING CUT: the ring opens at the last of the eight: %d stood within its reach, %d fall in all (chain %d)" % [by, gone_, tries])
	them = await go.call(["asvanish"])
	await _go(0.35)
	var ready_: bool = h.roll == null or h.roll.cd <= 0.0
	var safe: float = h._invuln
	await _go(0.9)
	_line(ready_ and safe > 0.8 and h._invuln <= 0.05, "VANISH: the roll ready, %.2f s from the first that falls, and not again with each of the eight (%.2f left after them)" % [safe, h._invuln])
	them = await go.call(["asten"])
	await _go(1.2)
	_line(down.call(them) == 10 and K.chains[-1][0] == 10, "TEN: %d steps, %d fall" % [K.chains[-1][0], down.call(them)])
	them = await go.call(["asbehind"])
	_line(K._sharp == 3, "BEHIND YOU: his next %d stabs are the harder" % K._sharp)
	them = await go.call(["asvenom", "asnumb", "asspread"], func(all: Array) -> void:
		for m in all:
			m.dose(0.4, 4.0))
	await _go(1.0)
	var spread: int = them.filter(func(m): return is_instance_valid(m) and not m.dead and m.poison_dps > 0.45).size()
	_line(spread > 0, "CATCHING: what the fallen had in them goes on to %d who stand" % spread)
	await _fresh()
	h.talents = ["aslong"]
	var a = _rabble_at(Vector2(1.5, 0))
	K.mark(a, 2)
	await _tap(a.world, 0.3)
	_line(K.loose.size() == 1 and float(K.loose[0]["t"]) > 6.0, "LONG MEMORY: marks with nobody to go to hang there %.1f s" % (float(K.loose[0]["t"]) if not K.loose.is_empty() else 0.0))
	await _fresh()
	h.talents = ["asslip", "asagain"]
	var big = _foe(Vector2(3.0, 0))
	a = _rabble_at(Vector2(1.5, 0))
	K.mark(a, 4)
	await _hold(a.world, 0.6)
	_line(K.marks_on(big) == 3 and K.move.is_empty(), "ONCE MORE: a big one that lives through the last of them keeps %d, and he stops there" % K.marks_on(big))


## `--part=juggle --hordes=1`: three, six and nine knives into forty of the rabble before him: how many fall, what marks are left, and on how many. Then VANISH: his hold pressed
## as often as a quick thumb can (every 0.35 s) in a crowd that does not end, for ten seconds: how long of them nothing could have hurt him.
func _juggle() -> void:
	await _at("assassin")
	M._monsters.horde.crowds.clear()
	for round_ in 2:
		for s in 3:
			await _fresh()
			h.unhurt = true
			var them: Array = []
			var k := 0
			while them.size() < 40 and k < 500:
				k += 1
				var m = _rabble_at(Vector2.from_angle(lerpf(-1.0, 1.0, fmod(k * 0.61803 + round_ * 0.37, 1.0))) * lerpf(1.6, 7.5, sqrt(fmod(k * 0.7548777, 1.0))))
				if m != null:
					them.append(m)
			await _big(home + Vector2(5, 0), s + 1, 2.4)
			var on: Array = them.filter(func(m): return is_instance_valid(m) and K.marks_on(m) > 0).map(func(m): return K.marks_on(m))
			on.sort()
			_line(true, "JUGGLING %d knives into 40 of the rabble: %d fall, marks left on those who stand %s" % [K.many(s), them.filter(func(m): return not is_instance_valid(m) or m.dead).size(), on])
	for all in [[], ["asvanish"], ["asvanish", "asten", "aslong", "asround", "ashome", "assleeves", "asthrough", "asfirst", "asagain"]]:
		await _fresh()
		h.talents = all
		h.talents_changed()
		var them: Array = []
		var again := 0.0
		var t := 0.0
		var safe := 0.0
		var fell := 0
		var n0: int = K.chains.size()
		while t < 10.0:
			them = them.filter(func(m): return is_instance_valid(m) and not m.dead)
			while them.size() < 20:
				var m = _rabble_at(h.world - home + Vector2.from_angle(randf() * TAU) * randf_range(1.2, 4.0))
				if m == null:
					break
				them.append(m)
				fell += 1
			h.life = h.max_life
			h.auto_attack = true
			again -= 1.0 / 30.0
			if again <= 0.0 and K.move.is_empty():
				h.auto_whirl = true
				again = 0.35
			await M.get_tree().process_frame
			var dt: float = M.get_process_delta_time()
			t += dt
			safe += dt if h._invuln > 0.0 else 0.0
		h.auto_whirl = false
		h.auto_attack = false
		_line(safe < 8.0, "his hold every 0.35 s for ten seconds in a crowd without end, %s: %d fell, %d chains, untouchable for %.1f s of the ten" % [all, fell - 20, K.chains.size() - n0, safe])


## `--part=movecards`: his three moves as the attacks page reads them out, a picture each, as a phone has it.
func _movecards() -> void:
	await _at(str(M._arg("cls")))
	# (--arm=two: the Gladiator's other way)
	if M._arg("arm") != "":
		_arm(M._arg("arm"))
	for i in 3:
		print("HEROES6    his card, move %d: %s" % [i + 1, preload("res://scripts/cards_true.gd").move(h.loadout.id(i), str(Words.data()["skills"][h.loadout.id(i)]["desc"]))])
	preload("res://scripts/cards_true.gd").CARDS_TRUE = true
	h.loadout.refresh()
	M._inv.toggle()
	M._inv._page = "attacks"
	for i in 3:
		M._inv._press("plate", i)
		M._inv.queue_redraw()
		await _go(0.5)
		await _snap("card_%d" % (i + 1))
		_card_room(i, "bare")
	# (and with a word in every slot, each a line more: what the card leaves off when the screen has no room for it)
	for i in 3:
		for side in ["front", "behind"]:
			for w in ["lightning", "frost", "power", "heavy", "fire", "swift", "runic", "echoing"]:
				if h.loadout.slots(i, side).has(null):
					h.loadout.put(i, side, w)
	h.loadout.refresh()
	for i in 3:
		M._inv._press("plate", i)
		M._inv.queue_redraw()
		await _go(0.5)
		await _snap("card_%d_words" % (i + 1))
		_card_room(i, "with %s" % [h.loadout.slots(i, "front") + h.loadout.slots(i, "behind")])


## Whether all of move `i`'s card is on the screen: its lines as they are wrapped at the width the card has, and the room they have.
func _card_room(i: int, how: String) -> void:
	var I = M._inv
	if I._nu == null:
		return
	I._sl = true
	var rows: Array = I._nu._attack_rows(i, I._read_r.size.x - 36.0)
	var own: int = I._wrap(str(h.loadout.r(i)["lines"][0]), I._read_r.size.x - 36.0, I.SMALL).size()
	var tall := 0.0
	var before := 0.0
	var seen := 0
	for r in rows:
		tall += minf(3.0, r["gap"]) if r.has("gap") else I._row_h(r)
		if r.has("t"):
			seen += 1
			if seen <= 1 + own:
				before = tall
	I._sl = false
	var room: float = I._vh() - 24.0 - 36.0
	_line(before <= room, "card %d, %s, screen %d by %d: %d wide, its own text %d lines, %d of %d high; with its words' lines %d" % [i + 1, how, I.size.x, I.size.y, I._read_r.size.x, own, before, room, tall])


## His nine knives with nobody in their way: in the stone, and torn out one after another.
## WHAT THE HEAVY MOMENTS COST (`--part=heavy`, with a window): the floor's plain ones by the forty round the hero, he idle; then the Necromancer with all her dead
## about her (seven, `ncmore` taken) and as they are sent, or the Cannoneer's Big One, the third step, into the forty (anybody else: his hold at them). A line a phase: the
## game's own work of a frame in milliseconds (the scripts: from the frame's start to its drawing) its middle and its worst, draw calls, and the memory
## of pictures and of all else.
func _measure(name: String, secs: float, each := Callable()) -> void:
	var work: Array = []
	var draws: Array = []
	var began := [0]
	var a := func() -> void: began[0] = Time.get_ticks_usec()
	var b := func() -> void:
		if began[0] > 0:
			work.append((Time.get_ticks_usec() - began[0]) / 1000.0)
			draws.append(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))
	M.get_tree().process_frame.connect(a)
	RenderingServer.frame_pre_draw.connect(b)
	await _go(secs, each)
	M.get_tree().process_frame.disconnect(a)
	RenderingServer.frame_pre_draw.disconnect(b)
	work.sort()
	draws.sort()
	if work.is_empty():
		return
	print("HEAVY %-12s %-34s work %.1f ms (worst %.1f)  draws %d (most %d)  pictures %.0f MB  other memory %.0f MB  frames %d" % [h.cls, name, work[work.size() / 2], work[-1], draws[draws.size() / 2], draws[-1],
		Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0, Performance.get_monitor(Performance.MEMORY_STATIC) / 1048576.0, work.size()])


func _heavy() -> void:
	var c := str(M._arg("cls"))
	await _at(c)
	await _fresh()
	h.unhurt = true
	if c == "necromancer":
		await _with("ncmore")
	await _measure("alone", 2.0)
	for i in 40:
		_foe(Vector2.from_angle(i * 2.4) * (1.6 + 0.62 * sqrt(float(i))))
	await _go(0.5)
	await _measure("forty round him", 2.0)
	if c == "necromancer":
		for i in K.most():
			K.raise_at(home + Vector2.from_angle(i * 0.9) * 1.4)
		await _go(1.0)
		print("HEAVY her dead: %d of %d" % [K.up(), K.most()])
		await _measure("forty, all her dead about her", 3.0)
		await _press(1, home + Vector2(2.5, 0))
		await _measure("forty, her dead sent and bursting", 1.6)
	elif c == "cannoneer":
		K.hold_for = 2.45
		await _press(2, home + Vector2(2.5, 0))
		await _go(2.45)
		await _measure("forty, the Big One down among them", 1.8)
	elif c == "assassin":
		# (his own is in a crowd of the horde: the marks over their heads, then the chain; `--hordes=1`)
		await _fresh()
		h.unhurt = true
		var them := _crowd_of(40, 1.3, 5.4)
		await _measure("forty of the rabble round him", 2.0)
		for i in 8:
			K.mark(them[i * 4], 8)
		await _measure("forty, eight of them marked in full", 1.5)
		await _press(1, home + Vector2(3, 0))
		await _measure("forty, THE CHAIN of eight and their fall", 1.8)
	else:
		await _press(1, home + Vector2(2.5, 0))
		await _measure("forty, his hold", 1.8)


func _knives() -> void:
	await _at("assassin")
	await _fresh()
	h.unhurt = true
	K.hold_for = 2.45
	await _press(2, home + Vector2(4, 4))
	await _go(2.45)
	var out: Array = []
	for i in 6:
		await _go([0.42, 0.2, 0.25, 0.12, 0.1, 0.12][i])
		await RenderingServer.frame_post_draw
		var im: Image = M.get_viewport().get_texture().get_image()
		out.append(im.get_region(Rect2i(im.get_width() / 2 - 260, im.get_height() / 2 - 90, 520, 380)))
		print("HEROES6 knives: ", K.knives.map(func(q): return q["st"]))
	var sheet := Image.create(3 * 528, 2 * 388, false, out[0].get_format())
	for i in 6:
		sheet.blit_rect(out[i], Rect2i(0, 0, 520, 380), Vector2i((i % 3) * 528, (i / 3) * 388))
	sheet.save_png(dir + "/knives.png")


# --- his film ---

var _shot_n := 0
var _shooting := false
func _film() -> void:
	var c := str(M._arg("cls"))
	var f: int = int(M._arg("floor")) if M._arg("floor") != "" else 3
	var S_ = load("res://scripts/check_heroes6_strength.gd").new()
	S_.M = M
	S_.h = h
	# (nothing waits: no word without a place, no talent to spend: so nothing of the screen asks for a press)
	var r: Dictionary = S_.made(c, f)
	r["words"] = {}
	r["front"] = [[], [], []]
	r["furnace"] = "done"
	M.loot.taught = true
	M.set_class(c, true)
	Save.restore_run(M, r)
	M.set_class(c, false)
	h.talents = []
	for p in 12:
		for t in Talents.tree(c)["talents"]:
			if Talents.take_problem(c, M.loot.level, h.talents, t["id"]) == "" and not str(t["id"]) in ["ncgiant", "ncmore"]:
				h.talents.append(t["id"])
	h.talents_changed()
	M.loot.derive()
	h.loadout.set_level(M.loot.level, true)
	await M.go_to("floor%d" % f, "down" if f > 1 else "stairs")
	await M._wait(6.0)
	K = h.kit
	h.unhurt = true
	M.loot.taught = true
	M.loot.meld = ""
	M.trial = f
	h.walked = 1000.0
	DirAccess.make_dir_recursive_absolute(dir + "/film")
	# the pack: the floor's own, the plain ones, in its largest room
	var pool: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.boss and not m.elite and m.speed > 0.0 and not m.has_meta("piece") and m.chained != 1 and m.state != "rise" and not bool(m.def.get("ranged", false)))
	var best = null
	for q in M.map.rooms:
		if str(q["kind"]) != "boss" and (best == null or float(q["w"]) * float(q["h"]) > float(best["w"]) * float(best["h"])):
			best = q
	# (the slim ones first: he is to be seen among them)
	pool.shuffle()
	# (plain ones, of a man's size, with no word and so no name over them)
	pool = pool.filter(func(m): return (m.get("words") == null or (m.words as Array).is_empty()) and not str(m.kind) in ["rubbling", "qgolem", "golem", "inkling"] and (f != 6 or str(m.kind) == "dagger"))
	home = _open_place(best)
	h.world = home
	h._place()
	M._monsters.list.clear()
	if M.sight != null:
		M.sight.see_all()
	seed(77)
	var send := func(n_: int, far: float, life: float) -> void:
		for i in n_:
			var m = pool.pop_front() if not pool.is_empty() else M._monsters.call_up("dagger", M._free_near(h.world + Vector2(6, 0)), 900, Vector2(1, 0))
			if m == null:
				return
			if not M._monsters.list.has(m):
				M._monsters.list.append(m)
			m.world = M._free_near(h.world + Vector2.from_angle(TAU * (i + randf() * 0.6) / n_) * (far + randf() * 1.6))
			m.max_life *= life
			m.life = m.max_life
			m.speed *= 0.6
			M._monsters.wake(m)
	await M._wait(1.5)
	if M._arg("peek") != "":
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/peek.png" % dir)
		return
	_shooting = true
	_reel()
	var t0: int = M.get_tree().get_frame()
	send.call(6, 6.0, 0.5)
	await _go(0.5)
	await _taps(4.2)
	send.call(5, 6.0, 0.5)
	await _taps(1.0)
	await _hold_now(c)
	await _taps(1.6)
	h.auto_roll = h.world + _away() * 3.0
	await _go(0.55)
	await _taps(1.2)
	send.call(9, 4.2 if c == "spellslinger" else 5.5, 0.9)
	await _go(0.2)
	# the big move, full, into the thick of them
	var m = near_one(14.0)
	if m != null:
		var to: Vector2 = _thick()
		h.aim_hold.start(to - h.world, "test", to.distance_to(h.world))
		var t := 0.0
		while t < (3.4 if str(h.big.D["kind"]) == "channel" else 2.5):
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			if h.big.held():
				var at_: Vector2 = _thick()
				h.aim_hold.aim(at_ - h.world, -1.0, at_.distance_to(h.world))
		h.aim_hold.let_go()
	await _go(1.3)
	send.call(6, 6.0, 0.5)
	await _taps(1.9)
	await _hold_now(c)
	while _shot_n < 600:
		await _taps(0.3)
	_shooting = false
	# (what was heard, for whoever makes his sounds: t is the film's own second)
	var fj := FileAccess.open(dir + "/sounds.json", FileAccess.WRITE)
	fj.store_string("[\n" + ",\n".join(_heard.map(func(q): return JSON.stringify(q, "", false))) + "\n]\n")
	fj.close()
	print("HEROES6 film %s DONE: %d pictures, %d frames, %d sounds" % [c, _shot_n, M.get_tree().get_frame() - t0, _heard.size()])


## THE SOUNDS OF A FILM: every one the game plays, as it begins it: the film's second, the name asked for (one of the six's own names with what it borrows
## today in `borrowed`, "" for a moment that makes no sound yet and has no file), the file, its pitch and how loud, and who: "hero" what he does, "hit" what any hero's blow or word sounds like as it lands, his being hurt too,
## "voice" his voice, "world" all else (the monsters, the steps, the floor).
const FROM_HIM := ["dodge", "lunge", "roll_tumble"]
const OF_BLOWS := ["hurt", "explode", "power", "slam", "hit", "crit", "fire", "frost", "zap", "arrowHit", "leech", "word_lasting", "word_fleeting", "word_vast"]
var _heard := []
func _listen() -> void:
	if h.sfx == null:
		return
	var mine: Array = K.sounds.duplicate() if K != null and K.get("sounds") != null else []
	if K != null and K.get("sounds") != null:
		K.sounds.clear()
	for q in h.sfx.heard:
		var of := {"t": snappedf(_shot_n / 30.0, 0.01), "name": str(q[0]), "file": str(q[1])}
		# (the player that began it last: the one that has played the least of it)
		var least := INF
		for p in h.sfx._voices + h.sfx._lines:
			if p.stream != null and p.stream.resource_path.get_file() == str(q[1]):
				var gone_: float = p.get_playback_position() if p.playing else 1000.0
				if gone_ < least:
					least = gone_
					of["pitch"] = snappedf(p.pitch_scale, 0.001)
					of["db"] = snappedf(p.volume_db, 0.1)
		of["who"] = "voice" if str(q[0]).begins_with(h.cls + "_") else ("hero" if str(q[0]) in FROM_HIM or str(q[0]).begins_with("step_") else ("hit" if str(q[0]) in OF_BLOWS else "world"))
		for m in mine:
			if str(q[0]) == str(m[0]) or str(q[0]) in str(m[1]).split(" + "):
				of["borrowed"] = str(m[1])
				of["name"] = str(m[0])
				of["who"] = "hero"
				break
		_heard.append(of)
	h.sfx.heard.clear()
	# (and the moments that have a name and no sound yet)
	for m in mine:
		if str(m[1]) == "" and h.sfx._takes_of(str(m[0])).is_empty():
			_heard.append({"t": snappedf(_shot_n / 30.0, 0.01), "name": str(m[0]), "file": "", "pitch": 1.0, "db": snappedf(float(m[2]), 0.1), "who": "hero", "borrowed": ""})


func _reel() -> void:
	while _shooting and _shot_n < 600:
		# (no numbers over everything: his is a film of him)
		if M.fx != null:
			M.fx._text.modulate.a = 0.0
			M.fx._text.visible = false
		_listen()
		await RenderingServer.frame_post_draw
		var im: Image = M.get_viewport().get_texture().get_image()
		im.save_jpg("%s/film/%04d.jpg" % [dir, _shot_n], 0.96)
		_shot_n += 1
		await M.get_tree().process_frame


func near_one(within: float):
	var pick = null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < within and (pick == null or m.world.distance_to(h.world) < pick.world.distance_to(h.world)):
			pick = m
	return pick


## Where the most of them stand together, up to eight tiles off.
func _thick() -> Vector2:
	var best: Vector2 = h.world + h.face * 4.0
	var most := 0
	for m in M._monsters.list:
		if not is_instance_valid(m) or m.dead or m.world.distance_to(h.world) > 8.0:
			continue
		var n_ := 0
		for o in M._monsters.list:
			if is_instance_valid(o) and not o.dead and o.world.distance_to(m.world) < 2.5:
				n_ += 1
		if n_ > most:
			most = n_
			best = m.world
	return best


func _away() -> Vector2:
	var m = near_one(9.0)
	return (h.world - m.world).normalized().rotated(0.7) if m != null else h.face


## Strikes at whoever is near, as a player does: goes up to one, strikes.
func _taps(secs: float) -> void:
	var reach: float = float({"necromancer": 1.9, "gladiator": 1.7, "cleric": 2.0, "assassin": 1.9}.get(h.cls, 5.5))
	var far_off := reach > 3.0
	var t := 0.0
	while t < secs:
		var m = near_one(12.0)
		# (one who shoots keeps off from them: goes round, a few steps at a time)
		if far_off and m != null and m.world.distance_to(h.world) < 2.6:
			var u: Vector2 = (h.world - _thick()).normalized()
			if home.distance_to(h.world) > 4.0:
				u = (u + (home - h.world).normalized().rotated(0.9) * 1.6).normalized()
			h.auto_dir = Iso.to_screen(u.x, u.y).normalized()
			h.touch_aim = {0: m.world}
			h.auto_attack = fmod(t, 0.9) < 0.45
			if h.auto_attack:
				h.auto_dir = Vector2.ZERO
		elif m != null and m.world.distance_to(h.world) - m.r <= reach:
			h.auto_dir = Vector2.ZERO
			h.touch_aim = {0: m.world}
			h.auto_attack = true
		elif m != null:
			h.auto_attack = false
			h.auto_dir = Iso.to_screen(m.world.x - h.world.x, m.world.y - h.world.y).normalized()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false


func _hold_now(c: String) -> void:
	var at := _thick()
	if c == "spellslinger":
		K.reload_t = 0.0
		K.loaded = K.most()
	# (his marks and his favour full, so that the great one of each is seen and heard)
	if c == "assassin" and near_one(3.0) != null:
		K.mark(near_one(3.0), 8)
	if c == "gladiator":
		K.win(100.0)
	for i in (2 if c == "cannoneer" else 1):
		h.touch_aim = {1: at}
		h.auto_whirl = true
		K.hold_auto = c == "cleric"
		await _go(0.8 if c != "cleric" else 1.4)
		K.hold_auto = false
	await _go(0.4)


## `--part=whirl`: what the whirl does to one, five and ten round him in its three seconds, how many shots, and whether each left where a wand pointed.
func _whirl() -> void:
	await _at("spellslinger")
	for many in ([1, 5, 10] if str(M._arg("round")) == "" else Array(str(M._arg("round")).split(",")).map(func(x): return int(x))):
		await _fresh()
		K.hold_for = 9.0
		var ring: Array = []
		for i in many:
			ring.append(_foe(Vector2.from_angle(i * TAU / many + 0.3) * (2.6 if i % 2 == 0 else 3.8)))
		var paces: Array = []
		var worth := _one(2)
		await _press(2, home + Vector2(5, 0))
		await _go(3.8, func() -> void: paces.append([snappedf(K.h_pace(), 0.01), K._round_him().size(), snappedf(_one(2) / worth, 0.01)]))
		print("HEROES6    pace, whom he can reach, what 100% is: ", paces[12], paces[40], paces[80])
		var sum := 0.0
		var least := INF
		var most := 0.0
		for m in ring:
			var s := _share(m, 2)
			sum += s
			least = minf(least, s)
			most = maxf(most, s)
		_line(_near(sum, _dance() * K.h_pace(), 0.1), "WHIRL at %d: %.0f%% in all (was %.0f%%), %d shots, the least struck %.0f%%, the most %.0f%%; loaded %d" % [many, sum * 100, 24.0 * 45.0 * K.h_pace(), K.last_big["shots"], least * 100, most * 100, K.loaded])


func _heard_voices() -> void:
	var S = h.sfx
	for c in Six.seats():
		await _at(c, 6)
		for kind_ in ["attack", "grunt", "line", "death"]:
			var files := {}
			for i in 6000:
				# (as if long since the last: how often they speak is not what is asked here)
				for q in S._cried:
					S._cried[q] = -1e9
				if kind_ == "grunt":
					S._cried["line"] = S._clock
				S.last_cry = []
				S.voice(str(h.cls), "hurt" if kind_ in ["grunt", "line"] else kind_)
				if S.last_cry.size() == 2 and S.last_cry[1] == kind_:
					files[str(S.last_player.stream.resource_path).get_file()] = true
			var want := 6 if kind_ == "attack" else (4 if kind_ == "grunt" else 2)
			_line(files.size() == want and files.keys().all(func(f): return str(f).begins_with(c + "_")), "%s, his %s: %s" % [c, kind_, " ".join(files.keys())])
	print("HEROES6 VOICES: %d checks, wrong %s" % [n, bad])
