## THE NECROMANCER (six.gd; the frame she shares, six_kit.gd). One way of playing: she makes her own army out of what she kills, and spends it.
##   TAP, REAP          a wide arc, 90%. What she kills, however, gets up as hers for 6 s, five at most, the oldest going. They follow her and do
##                      nothing by themselves: when she strikes, each strikes the nearest enemy by it for half of her blow. A boss does not rise.
##   HOLD, BONE BURST   all of them run at the spot and burst, 90% each within 1.6 tiles; with none up, one climbs out of the ground beside her.
##   BIG, THE HARVEST   a charge. Her dead crumble one after another onto the blade, each a tenth more; let go, a wheel of bone out and back.
##   THE ROLL TURNED    (ncswap) she changes places with the one of her dead nearest where she rolls to.
## HER DEAD ARE NO MONSTERS: kept here, in `dead`, never in the monsters' list; gone with the place, never saved.
extends "res://scripts/heroes/six_kit.gd"

static var N := {"most": 5, "life": 6.0, "share": 0.5, "pace": 6.0, "near": 2.0, "reach": 3.0, "run": 12.0,
	"far": [5.0, 7.0, 9.0], "wide": [1.0, 1.5, 2.0], "dmg": [1.5, 2.5, 4.0], "back": 0.5, "each": 0.1, "speed": 14.0, "climb": 0.22}

## {id, x, y, t: seconds left, st: "follow" or "run", tx, ty, frac, slot}
var dead: Array = []
## the wheels thrown: {x, y, dir, left, wide, frac, back: on its way home, had}
var wheels: Array = []
var climbed := 0
var _climb_t := 0.0
var _next := 0
var risen := 0
var bursts := 0
var dead_strikes := 0


## (worn: the halo, a long bone lit for each that stands; on the blade, for each that climbed it)
func worn() -> Dictionary:
	var n := climbed if holding() else dead.size()
	return {"k": minf(1.0, n / 5.0), "n": n, "of": 5}


func most() -> int:
	return int(N["most"])


func on_kill(m) -> void:
	if m == null or not is_instance_valid(m) or m.boss:
		return
	raise_at(m.world)


func raise_at(at: Vector2) -> void:
	_next += 1
	dead.append({"id": _next, "x": at.x, "y": at.y, "t": life_of(), "st": "follow", "slot": _next % most(), "age": 0.0})
	while dead.size() > most():
		dead.pop_front()
	risen += 1
	_say({"t": "ncRise", "x": at.x, "y": at.y})


func life_of() -> float:
	return float(N["life"])


func _goes_on(dt: float) -> void:
	if not h.alive:
		dead.clear()
		return
	_wheels_go(dt)
	if h.scene_pace > 0.0:
		return
	for k in range(dead.size() - 1, -1, -1):
		var d: Dictionary = dead[k]
		var at := Vector2(d["x"], d["y"])
		d["age"] = float(d["age"]) + dt
		if d["st"] == "run":
			var to := Vector2(d["tx"], d["ty"])
			var go: Vector2 = at.move_toward(to, float(N["run"]) * dt)
			if at.distance_to(to) <= 0.05 or not h._clear(go.x, go.y):
				dead.remove_at(k)
				_burst(at, float(d["frac"]))
				continue
			d["x"] = go.x
			d["y"] = go.y
			continue
		if not holding():
			d["t"] = float(d["t"]) - dt
		if float(d["t"]) <= 0.0:
			dead.remove_at(k)
			_say({"t": "ncGone", "x": at.x, "y": at.y})
			continue
		var slot: Vector2 = h.world + Vector2.from_angle(float(d["slot"]) / most() * TAU) * 1.2
		var far := at.distance_to(h.world)
		if far > 10.0:
			at = slot
		elif far > float(N["near"]) or at.distance_to(slot) > 0.3:
			var n: Vector2 = at.move_toward(slot, float(N["pace"]) * dt)
			if h._clear(n.x, n.y) or far > float(N["near"]):
				at = n
		d["x"] = at.x
		d["y"] = at.y


func _burst(at: Vector2, frac: float) -> void:
	bursts += 1
	h.sfx.play("explode", linear_to_db(0.5))
	var rad: float = float(_def(1)["radius"]) * float(h.loadout.r(1)["size"])
	_say({"t": "ncBurst", "x": at.x, "y": at.y, "r": rad})
	h._blast(1, at, rad, frac, "blast", true, -4.0)


func _tap(_blow: int, from: Vector2, way: Vector2, _to: Vector2, frac: float, n: int, first: bool) -> void:
	h._strike(0, from, way, frac, n, not first, float(_def(0)["range"]))
	_dead_strike(frac)


func _dead_strike(frac: float) -> void:
	for d in dead.duplicate():
		if d["st"] != "follow":
			continue
		var at := Vector2(d["x"], d["y"])
		var m = near_to(at, float(N["reach"]))
		if m == null:
			continue
		var to: Vector2 = m.world - (m.world - at).normalized() * (float(m.r) + 0.4)
		if h._clear(to.x, to.y):
			d["x"] = to.x
			d["y"] = to.y
		dead_strikes += 1
		_say({"t": "ncStrike", "x0": at.x, "y0": at.y, "x1": m.world.x, "y1": m.world.y})
		h.hit_monster(m, 0, frac * float(N["share"]), true)


func _hold(from: Vector2, way: Vector2, to: Vector2, frac: float, n: int, _first: bool) -> void:
	var spot := _reach_point(to, float(_def(1)["range"]))
	var sent := 0
	for d in dead:
		if d["st"] == "follow":
			d.merge({"st": "run", "tx": spot.x, "ty": spot.y, "frac": frac}, true)
			sent += 1
	if sent > 0:
		_say({"t": "ncCharge", "x": spot.x, "y": spot.y})
	elif n == 0:
		var at := from + way * 1.1
		raise_at(at if h._clear(at.x, at.y) else from)
		h.sfx.play("slam", linear_to_db(0.4))


# --- THE HARVEST ---

func _big_begins() -> void:
	climbed = 0
	_climb_t = 0.0


func _charging(dt: float) -> void:
	_climb_t += dt
	if _climb_t >= float(N["climb"]):
		var up: Array = dead.filter(func(d): return d["st"] == "follow")
		if up.is_empty():
			return
		_climb_t = 0.0
		climbed += 1
		dead.erase(up[0])
		_say({"t": "ncClimb", "x": up[0]["x"], "y": up[0]["y"]})


func _go(step: int, from: Vector2, way: Vector2, _spot: Vector2, frac: float, first: bool) -> void:
	var i := clampi(step, 1, 3) - 1
	var size: float = float(h.loadout.r(2)["size"])
	wheels.append({"x": from.x, "y": from.y, "dir": way, "left": float(N["far"][i]), "wide": float(N["wide"][i]) * size / 2.0 + 0.2, "step": step,
		"frac": frac * float(N["dmg"][i]) * (1.0 + float(N["each"]) * climbed), "back": false, "had": [], "t": 0.0, "mine": first})
	h.sfx.play("whirl", linear_to_db(0.9))
	h.kick(2.0 + step)


func _wheels_go(dt: float) -> void:
	for k in range(wheels.size() - 1, -1, -1):
		var w: Dictionary = wheels[k]
		w["t"] = float(w["t"]) + dt
		var at := Vector2(w["x"], w["y"])
		var go: float = float(N["speed"]) * dt
		var n: Vector2
		if w["back"]:
			n = at.move_toward(h.world, go)
		else:
			n = at + (w["dir"] as Vector2) * go
			w["left"] = float(w["left"]) - go
			if float(w["left"]) <= 0.0 or not h.shot_clear(n.x, n.y):
				w["back"] = true
				w["had"] = []
				h._wake(2, at, float(w["wide"]), float(w["frac"]))
				h.bells_at_wall(n, float(w["wide"]))
				n = at
		sweep(2, at, n, float(w["wide"]), float(w["frac"]) * (float(N["back"]) if w["back"] else 1.0), w["had"])
		w["x"] = n.x
		w["y"] = n.y
		if w["back"] and n.distance_to(h.world) < 0.4:
			wheels.remove_at(k)
			h.sfx.play("equip", linear_to_db(0.8))
			_caught()


func _caught() -> void:
	pass


# --- the roll turned ---

func roll_kind() -> String:
	return "ncswap" if h.has("ncswap") else ""


func roll_begins(mv: Dictionary) -> void:
	if mv["kind"] != "ncswap":
		return
	var best = null
	var bd := 4.0
	for d in dead:
		var p := Vector2(d["x"], d["y"])
		if d["st"] == "follow" and h._clear(p.x, p.y) and p.distance_to(mv["to"]) < bd:
			bd = p.distance_to(mv["to"])
			best = d
	if best == null:
		return
	mv["to"] = Vector2(best["x"], best["y"])
	best["x"] = mv["from"].x
	best["y"] = mv["from"].y
	mv["safe"] = mv["dur"]
	_say({"t": "ncSwap", "x": mv["from"].x, "y": mv["from"].y})


func _gone() -> void:
	dead.clear()
	wheels.clear()
	climbed = 0
