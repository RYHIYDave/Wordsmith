## THE GLADIATOR (six.gd; the frame he shares, six_kit.gd). One way of playing: he fights for the crowd, and its favour is his great blow.
##   TAP, THRUST          100% to everybody nearly straight before him. A blow that lands wins 1 favour, a STYLISH one 3: within 1 s after a roll,
##                        at somebody about to strike, at two or more at once, or one that kills. Full at 30; a blow he takes costs 3.
##   HOLD, THE FINISH     takes the favour he has: from a third 90% within 1.4 tiles, from two thirds 150% within 1.8, full 240% within 2.2, all of
##                        them thrown up. With less he lifts his sword to them, and his next hit is stylish.
##   BIG, THE DISCUS      a charge: his shield leaps 3, 5, 8 times from one to the next, 120, 170, 240% each, and comes back: 5 favour.
##   HIS TWO WAYS (six_arms.gd), by what is in his off hand: SWORD AND SHIELD, a blow from before him caught one time in three, and that is stylish;
##   TWO SWORDS, twice as quick at 70% each, and nothing to catch a blow with. With two:
##     THE FINISH         one sword goes up; he turns three times under it, a fifth of the blow each time round; he catches it and tears both open, the
##                        rest of it, and that throws them up. A roll breaks it off.
##     BIG, OVER THEIR HEADS (big/gladiator_two.gd)   he leaps from shoulder to shoulder, 3, 5, 8 of them, for what the Discus does, and home.
##   DRAWN NEW (first/first.gd, its switch): the tap has FOUR blows (stab, slash, the shield in the face, one long lunge; with two swords stab, slash, once round with both, both driven in), and what the
##     big move with two does is ENCORE in place of the leaps: on his feet, a blur from one to the next, 3, 5 or 8 of them, a cut as he goes through each, and a pose where he stops (`_dash`).
##   THE ROLL TURNED      (glside) a sidestep that keeps him facing them; the next hit wins threefold again.
extends "res://scripts/heroes/six_kit.gd"

const Arms := preload("res://scripts/heroes/six_arms.gd")
const First := preload("res://scripts/first/first.gd")


## Whether he is drawn new: then his tap has four blows and his big move with two swords is ENCORE.
static func anew() -> bool:
	return First.on("gladiator")


## (FINISHER on his tap, class_words.gd) The last blow of his combo is this one; null: he counts as every other.
func combo_ends():
	return blow == chain() - 1 if anew() else null


## (first/first.gd) Which file of new pictures he is shown out of.
func first_arms() -> String:
	return "two" if arms() == "two" else ""


const REACH := {"shield": [2.1, 2.4, 1.7, 2.9], "two": [2.1, 2.2, 2.1, 2.7]}
func chain() -> int:
	return 4 if anew() else 3


## (the stab, the slash, the shield, the lunge: of the three sounds there are, the one that is most like each)
func tap_sound(b: int) -> int:
	return ([1, 3, 2, 3] if arms() == "shield" else [1, 2, 3, 3])[clampi(b, 0, 3)] if anew() else super(b)


static var N := {"full": 30.0, "hit": 1.0, "style": 3.0, "after": 1.0, "cost": 3.0, "tiers": [[1.0, 2.4, 2.2], [0.6666, 1.5, 1.8], [0.3333, 0.9, 1.4]],
	"leaps": [3, 5, 8], "dmg": [1.2, 1.7, 2.4], "again": 0.5, "speed": 17.0, "leap": 6.0, "first": 10.0, "back": 5.0, "catch": 0.3333, "two": [2.0, 0.7], "up": 0.6,
	# (two swords: the Finish's blows, [seconds after its first, its share]; how far off the first he leaps at may be, how fast he goes over them, how long he stands on one)
	"turns": [[0.0, 0.2], [0.23, 0.2], [0.46, 0.2]], "tear": [0.86, 0.4], "cuts": 0.4, "up_to": 6.0, "over": 15.0, "stand": 0.1,
	# (ENCORE: gone here and there in the same breath: tiles a second, the shortest and the longest way there takes; how long the cut is as he goes through; how far past whom he cuts he comes out, how much
	# the way out turns off the way in, so that each cut is from another side; how far he goes with nobody there)
	"dash": 46.0, "dash_secs": [0.067, 0.134], "cut": 0.15, "past": 0.9, "off": 0.75, "alone": 4.0}

var favour := 0.0
## HIS OWN UNIQUES (new_uniques.gd; off, there is none of them to wear): gladiator_own.gd; null as long as he has worn none.
var own_u = null
func wears(id: String) -> bool:
	if h.uniques == null or h.uniques.worn.is_empty() or not h.uniques.wears(id):
		return false
	_own_up()
	return true


func _own_up() -> void:
	if own_u == null:
		own_u = preload("res://scripts/heroes/gladiator_own.gd").new(self)


## (SAND SANDALS: one with sand in its eyes strikes beside him: hero.gd _hurt_by; LUCKY SASH: a blow that would have killed him)
func misses(src) -> bool:
	return own_u != null and own_u.misses(src)


func saves() -> bool:
	return own_u != null and own_u.saves()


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
	if h.has("glduel"):
		var n := 0
		for o in foes():
			if o.state != "sleep" and o.world.distance_to(h.world) <= 4.0 + o.r:
				n += 1
		if n == 1:
			k *= 1.3
	return k * (own_u.more_to(m) if own_u != null else 1.0)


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
		cut(m, float(N["cuts"]))


## "shield" or "two", by what is in his off hand.
func arms() -> String:
	var L = h.monsters.loot if h.monsters != null else null
	return Arms.way_of(L.gear.get("offhand") if L != null else null)


func tap_k() -> float:
	if arms() != "two":
		return 1.0
	return float(N["two"][0]) * (1.15 if h.has("glquick") else 1.0) * (1.0 + 0.05 * blood)


func win(n: float) -> void:
	var was := favour
	favour = clampf(favour + n, 0.0, full_at())
	if was < full_at() and favour >= full_at():
		snd("gl_favour_full", "power", linear_to_db(0.6))
		_say({"t": "glFull", "x": h.world.x, "y": h.world.y})


func hit_taken() -> void:
	favour = maxf(0.0, favour - cost())
	if own_u != null:
		own_u.was_hit()


func cost() -> float:
	return float(N["cost"])


func _tap(_blow: int, from: Vector2, way: Vector2, _to: Vector2, frac: float, n: int, first: bool) -> void:
	var a := arms()
	# (drawn new each of the four reaches as far as its blade, or his shield, is drawn: tools/first/gladiator_reach.ts)
	var reach: float = float(REACH[a][clampi(_blow, 0, 3)]) if anew() else float(_def(0)["range"])
	var k: float = float(N["two"][1]) if a == "two" else 1.0
	if h.has("glthird") and _blow == chain() - 1:
		k *= 2.1 if anew() else 1.8
	if a == "shield" and _answer:
		k *= 1.8
		_answer = false
	var before := {}
	for m in foes():
		if m.world.distance_to(from) <= reach * float(h.loadout.r(0)["size"]) + m.r + 0.2:
			before[m] = [m.life, about_to_strike(m)]
	var always: bool = own_u != null and own_u.stylish(before.keys())
	if h.has("glshow") and (always or owed > 0.0 or mixed(0) or after_roll() or before.values().any(func(b): return b[1]) or before.size() >= 2):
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
	style = style or always or hits >= 2 or after_roll() or mixed(0)
	struck_with(0)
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


## (the crowd arms him, first/gladiator_kit.gd) Whether move `i` is another than the one he struck with last; and with which he has struck now.
func mixed(_i: int) -> bool:
	return false


func struck_with(_i: int) -> void:
	pass


## A blow right after a roll is stylish; THE ROLL IS FREE: only after one that a hit went past him in (free_roll.gd saves).
func after_roll() -> bool:
	return since_roll <= float(N["after"]) and (_past or not Aimed.FreeWords.on())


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
			if arms() == "two":
				_turns(share, float(t[1]) * frac, float(t[2]) * float(h.loadout.r(1)["size"]))
				return
		var rad: float = float(t[2]) * float(h.loadout.r(1)["size"])
		var near: Array = foes().filter(func(m): return m.world.distance_to(from) <= rad + m.r)
		snd("gl_finish", "power", linear_to_db(0.9))
		h.kick(2.0 + 2.0 * share)
		_say({"t": "glFinish", "x": from.x, "y": from.y, "r": rad, "k": share})
		var hits: int = h._blast(1, from, rad, frac * float(t[1]), "slam", true, -2.0)
		for m in near:
			if is_instance_valid(m) and not m.dead and not m.boss:
				m.stun_for(float(N["up"]) * (0.5 if m.elite else 1.0), "", true)
				m.throw_from(from, 0.6)
		if first and n == 0:
			finishes.append({"share": share, "hits": hits, "r": rad, "at": _clock})
			_finished(share, near)
		return
	if first and n == 0:
		# (two swords: he only shows them off: no turns)
		if arms() == "two" and not attack.is_empty():
			attack["t"] = minf(float(attack["t"]), 0.35)
		owed = style_n()
		snd("gl_salute", "equip", linear_to_db(0.8))
		_say({"t": "glSalute", "x": from.x, "y": from.y})
		tell("Watch this")


## TWO SWORDS: his turns under the one he has thrown up, then both torn open. `all`: the whole of it, as a share.
var _turning := 0
var _turned_at := -99.0
func _turns(share: float, all: float, rad: float) -> void:
	_turning += 1
	_turned_at = _clock
	var me := _turning
	# (as quick as his hands are: his pictures go by the same pace)
	var pace := maxf(0.2, float(attack.get("pace", 1.0)))
	var row := {"share": share, "hits": 0, "r": rad}
	finishes.append(row)
	snd("gl_finish", "power", linear_to_db(0.8))
	for q in N["turns"]:
		var turn := func() -> void:
			if me != _turning or attack.is_empty() or not h.alive:
				return
			h.kick(1.0 + share)
			_say({"t": "glTurn", "x": h.world.x, "y": h.world.y, "r": rad, "k": share})
			row["hits"] = maxi(row["hits"], h._blast(1, h.world, rad, all * float(q[1]), "whirl", true, -5.0))
		if float(q[0]) <= 0.0:
			turn.call()
		else:
			_after(float(q[0]) / pace, turn)
	_after(float(N["tear"][0]) / pace, func() -> void:
		if me != _turning or attack.is_empty() or not h.alive:
			return
		var near: Array = foes().filter(func(m): return m.world.distance_to(h.world) <= rad + m.r)
		snd("gl_finish", "power", linear_to_db(0.9))
		h.kick(2.0 + 2.0 * share)
		_say({"t": "glFinish", "x": h.world.x, "y": h.world.y, "r": rad, "k": share})
		row["hits"] = maxi(row["hits"], h._blast(1, h.world, rad, all * float(N["tear"][1]), "slam", true, -2.0))
		for m in near:
			if is_instance_valid(m) and not m.dead and not m.boss:
				m.stun_for(float(N["up"]) * (0.5 if m.elite else 1.0), "", true)
				m.throw_from(h.world, 0.6)
		_finished(share, near))


func _finished(share: float, near: Array) -> void:
	if h.has("glheal"):
		heal(0.02 * near.size())
	if h.has("glencore") and share >= 0.999:
		favour = full_at() / 3.0
	if h.has("glthumb"):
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
	if arms() == "two":
		_leap(i, from, way, frac * float(N["dmg"][i]), _first)
		return
	if h.has("glring"):
		discs.append({"x": from.x, "y": from.y, "st": "round", "t": 0.0, "frac": frac * 0.6, "had": {}, "left": 0, "to": null, "dir": way, "far": [2.0, 3.0, 4.0][i]})
		snd("gl_disc_go", "whirl", linear_to_db(0.8))
		return
	discs.append({"x": from.x, "y": from.y, "dir": way, "to": null, "left": leaps(i), "frac": frac * float(N["dmg"][i]), "had": [], "st": "out", "far": float(N["first"]), "t": 0.0})
	snd("gl_disc_go", "whirl", linear_to_db(0.8))
	h.kick(1.0 + step)


func leaps(i: int) -> int:
	return int(N["leaps"][i])


# --- OVER THEIR HEADS ---

## (ENCORE uses the same: on the ground, `z` 0: _dash)
## Himself on his way over them: {st: "up" to the first, "on" to the next, "cut" on its shoulders, "home"; t, dur; a, b: from where to where; za, zb: how high; to: whom; left; had;
## frac; more: Twin's and Echo's, each a share of its own that follows a moment after; from: where he began}; {} on the ground.
var heads := {}


func _leap(i: int, from: Vector2, way: Vector2, frac: float, first: bool) -> void:
	if not first:
		# (he is one man: the second time and the echo are cuts that come after his own)
		if not heads.is_empty():
			heads["more"].append(frac)
		return
	heads = {"left": leaps(i), "had": [], "frac": frac, "more": [], "from": from, "dir": way, "at": from, "z": 0.0}
	# (nothing touches him from the very moment he is off: big/gladiator_two.gd keeps it so)
	h._invuln = maxf(h._invuln, 0.05)
	snd("gl_leap", "whirl", linear_to_db(0.7))
	h.kick(1.0 + i)
	# (the first: the nearest he can see that is before him)
	var to = null
	var best := float(N["up_to"])
	for m in foes():
		var d: Vector2 = m.world - from
		if m.state != "sleep" and h.monsters.friend_hurts(m) and d.length() - m.r < best and (d.normalized().dot(way) > 0.6 or d.length() < 1.2) and h.monsters.friend_sees(from, m):
			best = d.length() - m.r
			to = m
	if anew():
		heads["cuts"] = 0
		if to != null:
			_dash_to(to)
		else:
			_dash_on(way, float(N["alone"]))
		return
	if to != null:
		_off_to(to, "up")
	else:
		# (nobody there: one leap with its turn, as far as the ground is clear)
		var at := from
		for k in 10:
			var n: Vector2 = from + way * 0.3 * (k + 1)
			if not h._clear(n.x, n.y):
				break
			at = n
		_down_at(at)


func _top_of(m) -> float:
	return clampf(float(m._head()) * 2.0 - 16.0, 34.0, 120.0) * (1.0 - m.pressed())


## (he has one of them under his foot: hero.gd hit_monster)
func treads() -> bool:
	return not heads.is_empty() and not anew()


## On one hop of his, `s` of the way (0 to 1): [where over the floor, how high].
func on_the_way(q: Dictionary, s: float) -> Array:
	var a: Vector2 = q["a"]
	var b: Vector2 = q["b"]
	if anew():
		# (ENCORE: there at once; then out past whom he cut, as if it cost him nothing)
		var w := float(q["when"])
		return [a.lerp(q["c"], s / w) if s < w else (q["c"] as Vector2).lerp(b, 1.0 - (1.0 - (s - w) / (1.0 - w)) ** 2), 0.0]
	return [a.lerp(b, s), lerpf(float(q["za"]), float(q["zb"]), s) + (26.0 + 5.0 * a.distance_to(b)) * 4.0 * s * (1.0 - s) * (0.7 if q["st"] == "up" else 1.0)]


func _off_to(m, st: String) -> void:
	var a: Vector2 = heads["at"]
	heads.merge({"st": st, "to": m, "t": 0.0, "a": a, "za": float(heads["z"]), "dur": clampf(a.distance_to(m.world) / float(N["over"]), 0.2, 0.34)}, true)


func _down_at(at: Vector2) -> void:
	var a: Vector2 = heads["at"]
	heads.merge({"st": "home", "to": null, "t": 0.0, "a": a, "b": at, "za": float(heads["z"]), "zb": 0.0, "dur": clampf(a.distance_to(at) / float(N["over"]), 0.24, 0.42)}, true)


## Where he comes down: where he began, if he can see it from here and it is not far; else clear ground beside the last of them, on that side.
func _home() -> Vector2:
	var at: Vector2 = heads["at"]
	var from: Vector2 = heads["from"]
	if at.distance_to(from) <= 7.0 and h.monsters.sees(at, from) and h._clear(from.x, from.y):
		return from
	var u := (from - at).normalized() if at.distance_to(from) > 0.1 else -(heads["dir"] as Vector2)
	for far in [2.0, 1.5, 2.6, 1.1]:
		for turn in [0.0, 0.6, -0.6, 1.2, -1.2, 2.0, -2.0, PI]:
			var p: Vector2 = at + u.rotated(turn) * float(far)
			if h._clear(p.x, p.y) and h.monsters.sees(at, p):
				return p
	return from


func _heads(dt: float) -> void:
	if heads.is_empty():
		return
	if not h.alive or h.big == null or not h.big.active():
		come_down()
		return
	if anew():
		_dash(dt)
		return
	var q := heads
	q["t"] = float(q["t"]) + dt
	var u := clampf(float(q["t"]) / float(q["dur"]), 0.0, 1.0)
	var m = q["to"]
	var gone: bool = q["st"] != "home" and (not is_instance_valid(m) or m.dead)
	var b: Vector2 = q["b"] if q["st"] == "home" or gone else m.world
	var zb: float = float(q.get("zb", 0.0)) if q["st"] == "home" or gone else _top_of(m)
	q["b"] = b
	q["zb"] = zb
	if q["st"] == "cut":
		q["at"] = b
		# (one that has died under him goes down, and he with it)
		q["z"] = zb * (1.0 - 0.3 * u if gone else 1.0)
	else:
		var a: Vector2 = q["a"]
		var on_: Array = on_the_way(q, u)
		q["at"] = on_[0]
		q["z"] = on_[1]
		if a.distance_to(b) > 0.15:
			h._turn((b - a).normalized())
	# (a hair nearer to us than whom he stands on: drawn over him)
	h.world = (q["at"] as Vector2) + (Vector2(0.03, 0.03) if q["st"] != "home" else Vector2.ZERO)
	h.fling_lift = float(q["z"])
	h._place()
	if u < 1.0:
		return
	match str(q["st"]):
		"home":
			come_down()
			win(float(N["back"]))
			snd("gl_landed", "equip", linear_to_db(0.9))
			_say({"t": "glHome", "x": h.world.x, "y": h.world.y})
		"cut":
			_next()
		_:
			if gone:
				_next()
				return
			var again: bool = (q["had"] as Array).has(m)
			m.trod = m.TROD
			q["came"] = {"a": q["a"], "b": b, "za": q["za"], "zb": zb, "st": q["st"], "dur": q["dur"]}
			var k := float(q["frac"]) * (float(N["again"]) if again else 1.0)
			h.hit_monster(m, 2, k, (q["had"] as Array).size() > 2)
			for i in (q["more"] as Array).size():
				var more: float = float(q["more"][i]) * (float(N["again"]) if again else 1.0)
				_after(0.1 * (i + 1), func() -> void:
					if is_instance_valid(m) and not m.dead:
						h.hit_monster(m, 2, more, true))
			h._landed_on(2)
			h._break_props(2, m.world, 0.6)
			if not again:
				(q["had"] as Array).append(m)
			last_big["hits"] = int(last_big.get("hits", 0)) + 1
			q["left"] = int(q["left"]) - 1
			_say({"t": "glClang", "x": b.x, "y": b.y, "z": zb})
			snd("gl_shoulder", "hit", linear_to_db(0.7))
			q["st"] = "cut"
			q["t"] = 0.0
			q["dur"] = float(N["stand"])


# --- ENCORE (drawn new): a dash on his feet, a blur from one to the next ---

## Off to `m`, and through: to clear ground on the far side of whom he cuts; where a wall is there, to his near side.
func _dash_to(m) -> void:
	var a: Vector2 = heads["at"]
	var d: Vector2 = m.world - a
	var u: Vector2 = d.normalized() if d.length() > 0.2 else (heads["dir"] as Vector2)
	var b: Vector2 = a
	var turn := float(N["off"]) * (1.0 if int(heads.get("cuts", 0)) % 2 == 0 else -1.0)
	for q in [[m.r + float(N["past"]), turn], [m.r + float(N["past"]), -turn], [m.r + float(N["past"]), 0.0], [m.r + 0.5, 0.0], [-(m.r + 0.45), 0.0]]:
		var p: Vector2 = m.world + u.rotated(float(q[1])) * float(q[0])
		if h._clear(p.x, p.y) and h.monsters.sees(m.world, p):
			b = p
			break
	_dash_off(a, b, m, u)


## Nobody there: on along `way` as far as the ground is clear, at most `far`, with one cut.
func _dash_on(way: Vector2, far: float) -> void:
	var a: Vector2 = heads["at"]
	var b := a
	while b.distance_to(a) < far:
		var n: Vector2 = b + way * 0.3
		if not h._clear(n.x, n.y):
			break
		b = n
	heads["left"] = 0
	_dash_off(a, b, null, way)


func _dash_off(a: Vector2, b: Vector2, m, u: Vector2) -> void:
	var S: Array = N["dash_secs"]
	var c: Vector2 = m.world if m != null else a.lerp(b, 0.6)
	var there := clampf(a.distance_to(c) / float(N["dash"]), float(S[0]), float(S[1]))
	var dur: float = there + float(N["cut"])
	# (`c`: where he cuts; `when`: how far along he is, of 1, as he is there)
	heads.merge({"st": "on", "to": m, "t": 0.0, "a": a, "b": b, "c": c, "way": u, "when": there / dur, "done": false, "dur": dur, "cuts": int(heads.get("cuts", 0)) + 1}, true)
	h._turn(u)


func _dash(dt: float) -> void:
	var q := heads
	q["t"] = float(q["t"]) + dt
	var u := clampf(float(q["t"]) / float(q["dur"]), 0.0, 1.0)
	q["at"] = on_the_way(q, u)[0]
	q["z"] = 0.0
	h.world = q["at"]
	h._place()
	if not q["done"] and u >= float(q["when"]):
		q["done"] = true
		var out: Vector2 = (q["b"] as Vector2) - (q["c"] as Vector2)
		if out.length() > 0.2 and out.dot(q["way"]) > 0.0:
			h._turn(out.normalized())
		_dash_cuts(q["to"])
	if u < 1.0:
		return
	if int(q["left"]) > 0:
		var last_ = q["to"] if is_instance_valid(q["to"]) and not q["to"].dead else null
		var to = near_to(q["at"], float(N["leap"]), q["had"])
		if to == null:
			to = near_to(q["at"], float(N["leap"]), [last_] if last_ != null else [])
		if to == null:
			to = last_
		if to != null:
			_dash_to(to)
			snd("gl_hop", "", linear_to_db(0.7))
			return
	# (he stops, his back to them: big/gladiator_two.gd has the pose)
	come_down()
	win(float(N["back"]))
	snd("gl_landed", "equip", linear_to_db(0.9))
	_say({"t": "glHome", "x": h.world.x, "y": h.world.y})


## The cut as he goes through `m` (null: the air): as hard as a shoulder blow was; Twin's and Echo's a moment after his own.
func _dash_cuts(m) -> void:
	var q := heads
	if m == null or not is_instance_valid(m) or m.dead:
		return
	var again: bool = (q["had"] as Array).has(m)
	var k := float(q["frac"]) * (float(N["again"]) if again else 1.0)
	h.hit_monster(m, 2, k, (q["had"] as Array).size() > 2)
	for i in (q["more"] as Array).size():
		var more: float = float(q["more"][i]) * (float(N["again"]) if again else 1.0)
		_after(0.1 * (i + 1), func() -> void:
			if is_instance_valid(m) and not m.dead:
				h.hit_monster(m, 2, more, true))
	h._landed_on(2)
	h._break_props(2, m.world, 0.6)
	if not again:
		(q["had"] as Array).append(m)
	last_big["hits"] = int(last_big.get("hits", 0)) + 1
	q["left"] = int(q["left"]) - 1
	_say({"t": "glClang", "x": m.world.x, "y": m.world.y, "z": 30.0})
	snd("gl_shoulder", "hit", linear_to_db(0.7))


## On to the nearest he has not cut yet; with none, to one he has (half as hard); one alone is gone up and off again and again.
func _next() -> void:
	var q := heads
	if int(q["left"]) > 0:
		var at: Vector2 = q["at"]
		var last_ = q["to"] if is_instance_valid(q["to"]) and not q["to"].dead else null
		var to = near_to(at, float(N["leap"]), q["had"])
		if to == null:
			to = near_to(at, float(N["leap"]), [last_] if last_ != null else [])
		if to == null:
			to = last_
		if to != null:
			_off_to(to, "on")
			snd("gl_hop", "", linear_to_db(0.7))
			return
	_down_at(_home())


## On his feet again, wherever that finds him: never inside a wall.
func come_down() -> void:
	if heads.is_empty():
		return
	var at: Vector2 = heads["b"] if heads.get("st", "") == "home" else heads["at"]
	var from: Vector2 = heads["from"]
	heads = {}
	h.fling_lift = 0.0
	h.world = at if h._clear(at.x, at.y) else from
	h._place()


func _goes_on(dt: float) -> void:
	_heads(dt)
	if own_u == null and h.uniques != null and h.uniques.worn.any(func(id): return preload("res://scripts/heroes/new_uniques.gd").ALL.has(id)):
		_own_up()
	if own_u != null:
		own_u.step(dt)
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
				snd("gl_disc_back", "equip", linear_to_db(0.9))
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
			snd("gl_disc_hit", "hit", linear_to_db(0.7))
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
	if own_u != null:
		own_u.roll_begins()
	if mv["kind"] != "glside":
		return
	var m = near_to(h.world, 6.0)
	_faced = (m.world - h.world).normalized() if m != null else -(mv["dir"] as Vector2)
	h._turn(_faced)


## SIDESTEP: a low hop, both feet off the floor, his eyes, blade and shield on them all the while; and down into his stand.
func roll_look(mv: Dictionary, t: float) -> Array:
	if mv["kind"] != "glside":
		return []
	if t < 0.034:
		return pic_of("tap1_home", 5)
	if t < float(mv["dur"]):
		return pic_of("run", 6)
	return pic_of("tap1_home", 1 + int((t - float(mv["dur"])) * 30.0 + 0.01))


func roll_goes(mv: Dictionary, _dt: float) -> void:
	if mv["kind"] == "glside":
		h._turn(_faced)


## (THE ROLL IS FREE: SIDESTEP, each hit he has sidestepped wins 9 favour)
func rolled_through(_src) -> void:
	if h.has("glside"):
		win(9.0)


## (whether a hit went past him in the last roll he made)
var _past := false
func roll_ends(mv: Dictionary) -> void:
	_past = not (mv.get("past", {}) as Dictionary).is_empty()
	if mv["kind"] == "glside" and not Aimed.FreeWords.on():
		owed = style_n() * 3.0


func _gone() -> void:
	come_down()
	if own_u != null:
		own_u.clear()
	_turning += 1
	discs.clear()
	owed = 0.0


# --- his own pictures ---

## The plume on his helmet comes alight as his favour grows (nine steps); his blade and shield the pair he carries.
func colours() -> void:
	looks_and_worn(["plain", "ivory", "night", "verdigris"])


## While his shield flies his arm is bare.
func own_picture(moving: bool) -> Array:
	# (drawn new, too little favour: he lifts his sword to the crowd, no more)
	if anew() and arms() == "shield" and not attack.is_empty() and int(attack["skill"]) == 1 and let_go_t < 0.0 and (favour / full_at() < 0.3333 if not windup.is_empty() else owed > 0.0) and (finishes.is_empty() or finishes[-1].get("at", -99.0) < _clock - float(attack["age"])):
		return named("stand2", float(attack["age"]) + 0.15)
	# (two swords, too little favour: he only turns them in his fingers for the crowd)
	if arms() == "two":
		if not attack.is_empty() and int(attack["skill"]) == 1 and (favour / full_at() < 0.3333 if not windup.is_empty() else owed > 0.0) and (finishes.is_empty() or _clock - float(attack["age"]) > _turned_at):
			return named("stand2", float(attack["age"]))
		return []
	if discs.is_empty() or not attack.is_empty() or not h.art.lists.has("stand_bare"):
		return []
	if moving:
		var L: Dictionary = h.art.lists["run_bare"]
		_shown = ["run_bare", posmod(roundi(h.walked / maxf(0.1, float(L["stride"])) * int(L["n"])), int(L["n"]))]
		return [Art.number("run_bare"), _shown[1]]
	return named("stand_bare", _anim_t, true)
