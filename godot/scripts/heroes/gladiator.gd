## THE GLADIATOR (six.gd; the frame he shares, six_kit.gd). One way of playing: he fights for the crowd, and its favour is his great blow.
##   TAP, THRUST          100% to everybody nearly straight before him. A blow that lands wins 1 favour, a STYLISH one 3: within 1 s after a roll,
##                        at somebody about to strike, at two or more at once, or one that kills. Full at 30; a blow he takes costs 3.
##   HOLD, THE FINISH     takes the favour he has: from a third 90% within 1.4 tiles, from two thirds 150% within 1.8, full 240% within 2.2, all of
##                        them thrown up. With less he lifts his sword to them, and his next hit is stylish.
##   BIG, THE DISCUS      a charge: his shield leaps 3, 5, 8 times from one to the next, 120, 170, 240% each, and comes back: 5 favour.
##   HIS THREE ARMS (six_arms.gd), by the weapon he holds: SWORD AND SHIELD, a blow from before him caught one time in three, and that is stylish;
##   ONE SWORD, reach and harm a fifth more; TWO SWORDS, twice as quick at 60% each.
##   THE ROLL TURNED      (glside) a sidestep that keeps him facing them; the next hit wins threefold again.
extends "res://scripts/heroes/six_kit.gd"

static var N := {"full": 30.0, "hit": 1.0, "style": 3.0, "after": 1.0, "cost": 3.0, "tiers": [[1.0, 2.4, 2.2], [0.6666, 1.5, 1.8], [0.3333, 0.9, 1.4]],
	"leaps": [3, 5, 8], "dmg": [1.2, 1.7, 2.4], "again": 0.5, "speed": 17.0, "leap": 6.0, "first": 10.0, "back": 5.0, "catch": 0.3333, "one": 0.2, "two": [2.0, 0.6], "up": 0.6}

var favour := 0.0
## (his next hit stylish: a salute, a sidestep; and how much a stylish hit is then)
var owed := 0.0
## {x, y, to: the one it flies at, left, frac, had, st: "out" or "home"}
var discs: Array = []
var finishes: Array = []
var stylish := 0
var caught := 0


func worn() -> Dictionary:
	return {"k": favour / full_at(), "n": roundi(favour), "of": roundi(full_at())}


func full_at() -> float:
	return 25.0 if h.has("glborn") else float(N["full"])


func is_full() -> bool:
	return favour >= full_at() - 0.001


func guard() -> float:
	return 0.75 if h.has("gltower") and arms() == "shield" and is_full() else 1.0


func more_to(m) -> float:
	var k := 1.0
	if h.has("glduel") and arms() == "one":
		var n := 0
		for o in foes():
			if o.state != "sleep" and o.world.distance_to(h.world) <= 4.0 + o.r:
				n += 1
		if n == 1:
			k *= 1.3
	return k


func walk_slow() -> float:
	return super() * (1.12 if h.has("glfeet") and arms() == "two" else 1.0)


## (Blood Sport: strikes quicker for each kill, a while)
var blood := 0
var _blood_t := 0.0
func on_kill(_m) -> void:
	if h.has("glblood") and arms() == "two":
		blood = mini(6, blood + 1)
		_blood_t = 4.0


func on_hit(m, i: int, _dmg: float) -> void:
	if i == 0 and arms() == "two" and h.has("glcuts"):
		cut(m, 0.4)


## "shield", "one" or "two", by what he holds.
func arms() -> String:
	var L = h.monsters.loot if h.monsters != null else null
	var it = L.gear.get("mainhand") if L != null else null
	match str(it.get("kind", "")) if it is Dictionary else "":
		"Arena Sword":
			return "one"
		"Twin Swords":
			return "two"
	return "shield"


func tap_k() -> float:
	if arms() != "two":
		return 1.0
	return float(N["two"][0]) * (1.15 if h.has("glquick") else 1.0) * (1.0 + 0.05 * blood)


func win(n: float) -> void:
	var was := favour
	favour = clampf(favour + n, 0.0, full_at())
	if was < full_at() and favour >= full_at():
		h.sfx.play("power", linear_to_db(0.6))
		_say({"t": "glFull", "x": h.world.x, "y": h.world.y})


func hit_taken() -> void:
	favour = maxf(0.0, favour - cost())


func cost() -> float:
	return float(N["cost"])


func _tap(_blow: int, from: Vector2, way: Vector2, _to: Vector2, frac: float, n: int, first: bool) -> void:
	var a := arms()
	var reach: float = float(_def(0)["range"]) * (1.0 + (float(N["one"]) if a == "one" else 0.0))
	var k: float = 1.0 + float(N["one"]) if a == "one" else (float(N["two"][1]) if a == "two" else 1.0)
	if a == "one" and h.has("gllong"):
		reach += 0.6
	if a == "one" and h.has("glthird") and _blow == 2:
		k *= 1.8
	if a == "shield" and _answer:
		k *= 1.8
		_answer = false
	var before := {}
	for m in foes():
		if m.world.distance_to(from) <= reach * float(h.loadout.r(0)["size"]) + m.r + 0.2:
			before[m] = [m.life, about_to_strike(m)]
	if a == "one" and h.has("glshow") and (owed > 0.0 or since_roll <= float(N["after"]) or before.values().any(func(b): return b[1]) or before.size() >= 2):
		k *= 1.25
	if a == "two" and h.has("glboth") and _blow == 2:
		h._tell({"t": "swing", "x": from.x, "y": from.y, "dx": way.x, "dy": way.y, "reach": reach, "el": h.loadout.r(0)["element"], "words": h.loadout.wfronts(0), "n": n, "echo": not first})
		h._blast(0, from, reach, frac * k, "whirl", true, -3.0)
	else:
		h._strike(0, from, way, frac * k, n, not first, reach)
	var hits := 0
	var style := false
	for m in before:
		if not is_instance_valid(m) or m.dead or m.life < float(before[m][0]):
			hits += 1
			style = style or before[m][1] or not is_instance_valid(m) or m.dead
	if hits == 0:
		return
	style = style or hits >= 2 or since_roll <= float(N["after"])
	if a == "two" and h.has("glapplause"):
		win(1.0)
	if owed > 0.0:
		win(owed)
		owed = 0.0
		_styled()
	elif style:
		win(style_n())
		_styled()
	else:
		win(float(N["hit"]))


func style_n() -> float:
	return float(N["style"])


func _styled() -> void:
	stylish += 1
	_say({"t": "glStylish", "x": h.world.x, "y": h.world.y})


func _hold(from: Vector2, _way: Vector2, _to: Vector2, frac: float, n: int, first: bool) -> void:
	var share := favour / full_at()
	if n > 0 or not first:
		# (Twin's and Echo's: the same finish again)
		if finishes.is_empty():
			return
		share = float(finishes[-1]["share"])
	for t in N["tiers"]:
		if share < float(t[0]) - 0.0001:
			continue
		if n == 0 and first:
			favour = 0.0
		var rad: float = float(t[2]) * float(h.loadout.r(1)["size"])
		var near: Array = foes().filter(func(m): return m.world.distance_to(from) <= rad + m.r)
		h.sfx.play("power", linear_to_db(0.9))
		h.kick(2.0 + 2.0 * share)
		_say({"t": "glFinish", "x": from.x, "y": from.y, "r": rad, "k": share})
		var hits: int = h._blast(1, from, rad, frac * float(t[1]), "slam", true, -2.0)
		for m in near:
			if is_instance_valid(m) and not m.dead and not m.boss:
				m.stun_for(float(N["up"]) * (0.5 if m.elite else 1.0), "", true)
				m.throw_from(from, 0.6)
		if first and n == 0:
			finishes.append({"share": share, "hits": hits, "r": rad})
			_finished(share, near)
		return
	if first and n == 0:
		owed = style_n()
		h.sfx.play("equip", linear_to_db(0.8))
		_say({"t": "glSalute", "x": from.x, "y": from.y})
		tell("Watch this")


func _finished(share: float, near: Array) -> void:
	if h.has("glheal"):
		heal(0.02 * near.size())
	if h.has("glencore") and share >= 0.999:
		favour = full_at() / 3.0
	if h.has("glthumb") and arms() == "one":
		for m in near:
			if is_instance_valid(m):
				finish_off(m, 0.2, 1)


## (hero.gd _hurt_by) His shield: a blow from before him caught, one time in three.
func catches(by: Vector2, _raw: float) -> bool:
	if arms() != "shield" or not discs.is_empty() or randf() >= catch_k():
		return false
	if (by - h.world).normalized().dot(h.face) < 0.35:
		return false
	caught += 1
	win(style_n())
	_styled()
	_answer = h.has("glanswer")
	if h.has("glspikes"):
		var m = near_to(by, 1.0, [], false)
		if m != null:
			h.hit_monster(m, 0, 0.6, true)
	return true


var _answer := false
func catch_k() -> float:
	return 0.5 if h.has("glwall") else float(N["catch"])


# --- THE DISCUS ---

func _go(step: int, from: Vector2, way: Vector2, _spot: Vector2, frac: float, _first: bool) -> void:
	var i := clampi(step, 1, 3) - 1
	if h.has("glring"):
		discs.append({"x": from.x, "y": from.y, "st": "round", "t": 0.0, "frac": frac * 0.6, "had": {}, "left": 0, "to": null, "dir": way, "far": [2.0, 3.0, 4.0][i]})
		h.sfx.play("whirl", linear_to_db(0.8))
		return
	discs.append({"x": from.x, "y": from.y, "dir": way, "to": null, "left": leaps(i), "frac": frac * float(N["dmg"][i]), "had": [], "st": "out", "far": float(N["first"]), "t": 0.0})
	h.sfx.play("whirl", linear_to_db(0.8))
	h.kick(1.0 + step)


func leaps(i: int) -> int:
	return int(N["leaps"][i])


func _goes_on(dt: float) -> void:
	if blood > 0:
		_blood_t -= dt
		if _blood_t <= 0.0:
			blood = 0
	for k in range(discs.size() - 1, -1, -1):
		var q: Dictionary = discs[k]
		var at := Vector2(q["x"], q["y"])
		var go: float = float(N["speed"]) * dt
		q["t"] = float(q["t"]) + dt
		if q["st"] == "round":
			_round(q)
			continue
		if q["st"] == "home":
			var n: Vector2 = at.move_toward(h.world, go * 1.2)
			q["x"] = n.x
			q["y"] = n.y
			if n.distance_to(h.world) < 0.4:
				discs.remove_at(k)
				win(float(N["back"]))
				h.sfx.play("equip", linear_to_db(0.9))
				_say({"t": "glCaught", "x": h.world.x, "y": h.world.y})
			continue
		if q["to"] == null:
			# (thrown: straight down the aim till it meets the first, or is out)
			var n: Vector2 = at + (q["dir"] as Vector2) * go
			q["far"] = float(q["far"]) - go
			for m in foes():
				if m.world.distance_to(Geometry2D.get_closest_point_to_segment(m.world, at, n)) <= 0.5 + m.r:
					q["to"] = m
					break
			if q["to"] == null and (float(q["far"]) <= 0.0 or not h.shot_clear(n.x, n.y)):
				q["st"] = "home"
				h.bells_at_wall(n, 0.5)
				continue
			q["x"] = n.x
			q["y"] = n.y
		if q["to"] == null:
			continue
		var m = q["to"]
		if not is_instance_valid(m) or m.dead:
			_leaps_on(q, at, null)
			continue
		var n: Vector2 = at.move_toward(m.world, go)
		q["x"] = n.x
		q["y"] = n.y
		if n.distance_to(m.world) <= m.r + 0.2:
			var again: bool = (q["had"] as Array).has(m)
			h.hit_monster(m, 2, float(q["frac"]) * (float(N["again"]) if again else 1.0), (q["had"] as Array).size() > 2)
			h._landed_on(2)
			h._break_props(2, m.world, 0.6)
			if not again:
				(q["had"] as Array).append(m)
			last_big["hits"] = int(last_big.get("hits", 0)) + 1
			q["left"] = int(q["left"]) - 1
			_say({"t": "glClang", "x": m.world.x, "y": m.world.y})
			h.sfx.play("hit", linear_to_db(0.7))
			_leaps_on(q, m.world, m)


## Ring of Bronze: the shield circles him; whoever it passes is struck, twice a second at most.
func _round(q: Dictionary) -> void:
	var at: Vector2 = h.world + Vector2.from_angle(float(q["t"]) * 9.0) * 1.9
	q["x"] = at.x
	q["y"] = at.y
	for m in foes():
		if m.world.distance_to(at) <= 0.8 + m.r and float(q["t"]) - float(q["had"].get(m, -9.0)) >= 0.5:
			q["had"][m] = float(q["t"])
			h.hit_monster(m, 2, float(q["frac"]), true)
			h._landed_on(2)
	if float(q["t"]) >= float(q["far"]):
		q["st"] = "home"


## On to the nearest it has not struck yet; with none, back to one it has (half as hard), so that one alone is struck again too.
func _leaps_on(q: Dictionary, at: Vector2, from) -> void:
	q["to"] = null
	if int(q["left"]) > 0:
		q["to"] = near_to(at, float(N["leap"]), q["had"])
		if q["to"] == null:
			q["to"] = near_to(at, float(N["leap"]), [from] if from != null and (q["had"] as Array).size() > 1 else [])
			# (one alone: out past it and back)
			if q["to"] == from and from != null:
				var u: Vector2 = (from.world - h.world).normalized().rotated(randf_range(-0.8, 0.8))
				q["x"] = from.world.x + u.x * 2.0
				q["y"] = from.world.y + u.y * 2.0
	if q["to"] == null:
		q["st"] = "home"


# --- the roll turned ---

func roll_kind() -> String:
	return "glside" if h.has("glside") else ""


var _faced := Vector2.ZERO
func roll_begins(mv: Dictionary) -> void:
	if mv["kind"] != "glside":
		return
	var m = near_to(h.world, 6.0)
	_faced = (m.world - h.world).normalized() if m != null else -(mv["dir"] as Vector2)
	h._turn(_faced)


func roll_goes(mv: Dictionary, _dt: float) -> void:
	if mv["kind"] == "glside":
		h._turn(_faced)


func roll_ends(mv: Dictionary) -> void:
	if mv["kind"] == "glside":
		owed = style_n() * 3.0


func _gone() -> void:
	discs.clear()
	owed = 0.0


# --- his own pictures ---

const Tiers := ["Iron", "Steel", "War"]
## The plume on his helmet comes alight as his favour grows (nine steps); his blade and shield the pair he carries.
func colours() -> void:
	if not h.art.more.has("looks"):
		return
	var it = h.uniques.loot.gear.get("mainhand") if h.uniques != null and h.uniques.loot != null else null
	var i := 0
	if it is Dictionary:
		for q in 3:
			if str(it.get("base", "")).begins_with(Tiers[q]):
				i = q
		if int(it.get("rarity", 0)) >= 3:
			i = 3
	var n: String = ["plain", "ivory", "night", "verdigris"][i]
	var step := clampi(floori(float(worn()["k"]) * 8.0 + 0.001), 0, 8)
	var key := "%s %d" % [n, step]
	if key != h.art._key_now:
		h.art.relit(key, (h.art.more["looks"][n]["inks"] as Dictionary).merged(h.art.more["worn"]["inks"][step], true))


## While his shield flies his arm is bare.
func own_picture(moving: bool) -> Array:
	if discs.is_empty() or not attack.is_empty() or not h.art.lists.has("stand_bare"):
		return []
	if moving:
		var L: Dictionary = h.art.lists["run_bare"]
		_shown = ["run_bare", posmod(roundi(h.walked / maxf(0.1, float(L["stride"])) * int(L["n"])), int(L["n"]))]
		return [Art.number("run_bare"), _shown[1]]
	return named("stand_bare", _anim_t, true)
