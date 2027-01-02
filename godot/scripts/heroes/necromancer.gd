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
	var n := climbed if holding() else up()
	return {"k": minf(1.0, n / float(most())), "n": n, "of": most()}


func most() -> int:
	return int(N["most"]) + (2 if h.has("ncmore") else 0)


## How many of hers stand (Stitched Together: the giant is as many as went into it).
func up() -> int:
	var n := 0
	for d in dead:
		n += int(d["n"]) if d["st"] == "follow" else 0
	return n


func on_kill(m) -> void:
	if m == null or not is_instance_valid(m) or m.boss:
		return
	raise_at(m.world)
	if h.has("ncfeed"):
		heal(0.02)
	if m.last_skill == 1 and h.has("nccorpse"):
		var at: Vector2 = m.world
		_after(0.12, func() -> void: h._blast(1, at, 1.6, 0.6 / float(_def(1)["dmg"]), "blast", false, -4.0))
	if m.last_skill == 2 and h.has("nccool"):
		cd[2] = maxf(0.0, cd[2] - 1.0)


func raise_at(at: Vector2) -> void:
	if h.has("ncgiant"):
		for d in dead:
			if d["st"] == "follow":
				d["n"] = mini(most(), int(d["n"]) + 1)
				d["t"] = life_of()
				risen += 1
				_say({"t": "ncRise", "x": d["x"], "y": d["y"]})
				return
	_next += 1
	dead.append({"id": _next, "x": at.x, "y": at.y, "t": life_of(), "st": "follow", "slot": _next % most(), "age": 0.0, "n": 1})
	while dead.size() > most():
		dead.pop_front()
	risen += 1
	_say({"t": "ncRise", "x": at.x, "y": at.y})


func life_of() -> float:
	return float(N["life"]) + (3.0 if h.has("nclonger") else 0.0)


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
				_burst(at, float(d["frac"]) * int(d["n"]))
				continue
			d["x"] = go.x
			d["y"] = go.y
			continue
		if not holding():
			d["t"] = float(d["t"]) - dt
		if float(d["t"]) <= 0.0:
			dead.remove_at(k)
			_say({"t": "ncGone", "x": at.x, "y": at.y, "n": d["n"]})
			if h.has("ncshards"):
				h._blast(1, at, 1.6, 0.4 / float(_def(1)["dmg"]), "blast", false, -6.0)
			continue
		var slot: Vector2 = h.world + by_her(int(d["slot"]), most())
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
	snd("nc_dead_burst", "explode", linear_to_db(0.5))
	var rad: float = float(_def(1)["radius"]) * float(h.loadout.r(1)["size"])
	_say({"t": "ncBurst", "x": at.x, "y": at.y, "r": rad})
	var had: Array = foes().filter(func(m): return m.world.distance_to(at) <= rad + m.r) if h.has("ncstun") else []
	h._blast(1, at, rad, frac, "blast", true, -4.0)
	for m in had:
		if is_instance_valid(m) and not m.dead:
			m.stun_for(0.6, "", true)


func _tap(_blow: int, from: Vector2, way: Vector2, _to: Vector2, frac: float, n: int, first: bool) -> void:
	# (as far as her blade is drawn: first/first.gd)
	var reach: float = h.drawn("reap", float(_def(0)["range"])) + (0.6 if h.has("nclong") else 0.0)
	if h.has("ncsoul"):
		frac *= 1.0 + 0.08 * up()
	_reaped = []
	h._strike(0, from, way, frac, n, not first, reach)
	var hit := _reaped
	_reaped = []
	for m in hit:
		if not is_instance_valid(m) or m.dead:
			continue
		if h.has("nclast") and finish_off(m, 0.12):
			continue
		if h.has("nchook") and _blow == 2:
			pull(m, 1.0)
	if h.has("ncdrain") and not hit.is_empty():
		heal(0.01)
	_dead_strike(frac)
	if h.has("ncopen") and first and n == 0:
		_reaps += 1
		if _reaps % 4 == 0:
			var at := from - way * 0.9
			raise_at(at if h._clear(at.x, at.y) else from)


## Where one of them stands by her: round her sides and her back as the picture shows her, never before her (the picture is looked at from the floor's lower corner, 45 degrees), so that she
## is always free. Nobody straight behind her either (225 degrees): his skull would grow out of her crown.
static func by_her(slot: int, of: int) -> Vector2:
	var a := 45.0 + 88.0 + 128.0 * slot / maxf(1.0, of - 1.0)
	return Vector2.from_angle(deg_to_rad(a if a < 198.0 else a + 56.0)) * (1.5 if slot % 2 == 0 else 1.3)


## (whom this Reap has struck)
var _reaped: Array = []
var _reaps := 0
func on_hit(m, i: int, _dmg: float) -> void:
	if i == 0:
		_reaped.append(m)


func guard() -> float:
	return 1.0 - minf(0.25, 0.05 * up()) if h.has("ncwall") else 1.0


## Cold Flesh: one blow in four strikes one of her dead instead of her.
func catches(_by: Vector2, _raw: float) -> bool:
	if not h.has("nctake") or up() <= 0 or randf() >= 0.25:
		return false
	for d in dead:
		if d["st"] == "follow":
			d["t"] = float(d["t"]) - 2.0
			return true
	return false


func _dead_strike(frac: float) -> void:
	# (they stand round her sides and back: first whoever her own scythe reaches, then whoever is near to them)
	var off: Array = foes().filter(func(m): return m.world.distance_to(h.world) - m.r > h.drawn("reap", float(_def(0)["range"])))
	for d in dead.duplicate():
		if d["st"] != "follow":
			continue
		var at := Vector2(d["x"], d["y"])
		var m = near_to(at, float(N["reach"]) + 1.0, off)
		if m == null:
			m = near_to(at, float(N["reach"]))
		if m == null:
			continue
		var to: Vector2 = m.world - (m.world - at).normalized() * (float(m.r) + 0.4)
		if h._clear(to.x, to.y):
			d["x"] = to.x
			d["y"] = to.y
		dead_strikes += 1
		_say({"t": "ncStrike", "x0": at.x, "y0": at.y, "x1": m.world.x, "y1": m.world.y})
		var k: float = (0.75 if h.has("nckeen") else float(N["share"])) * int(d["n"])
		h.hit_monster(m, 0, frac * k, true)
		if h.has("ncheavy"):
			for o in foes():
				if o != m and o.world.distance_to(m.world) <= 1.5 + o.r:
					h.hit_monster(o, 0, frac * k, true)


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
		snd("nc_dead_rise", "slam", linear_to_db(0.4))


# --- THE HARVEST ---

func begins_big() -> void:
	climbed = 0
	_climb_t = 0.0


## (held: one of them up the blade every so often)
func climbs(dt: float) -> void:
	_climb_t += dt
	if _climb_t >= float(N["climb"]):
		var up: Array = dead.filter(func(d): return d["st"] == "follow")
		if up.is_empty():
			return
		_climb_t = 0.0
		climbed += 1
		up[0]["n"] = int(up[0]["n"]) - 1
		if int(up[0]["n"]) <= 0:
			dead.erase(up[0])
		_say({"t": "ncClimb", "x": up[0]["x"], "y": up[0]["y"]})


func _go(step: int, from: Vector2, way: Vector2, _spot: Vector2, frac: float, first: bool) -> void:
	var i := clampi(step, 1, 3) - 1
	var size: float = float(h.loadout.r(2)["size"])
	for s in ([-0.8, 0.8] if h.has("ncdouble") else [0.0]):
		var at: Vector2 = from + Vector2(-way.y, way.x) * s
		wheels.append({"x": at.x, "y": at.y, "dir": way, "left": float(N["far"][i]), "wide": float(N["wide"][i]) * size / 2.0 + 0.2, "step": step,
			"frac": frac * float(N["dmg"][i]) * (1.0 + float(N["each"]) * climbed) * (0.7 if s != 0.0 else 1.0), "back": false, "had": [], "t": 0.0, "mine": first})
	snd("nc_scythe_go", "whirl", linear_to_db(0.9))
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
			snd("nc_scythe_back", "equip", linear_to_db(0.8))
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
	# (the free roll waits for nothing: only one of them near where she rolls to, or she would fly about)
	var bd := 4.0 if not h.Roll.FREE else 2.0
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


# --- her own pictures ---

## Designed new (six_art.gd NECRO_NEW).
func anew() -> bool:
	return Art.NECRO_NEW and own()


## (designed new: the whole wheel of bone goes out and comes back with sounds of its own, and each kind of her dead strikes with his: necromancer_look.gd)
func snd(own_: String, borrowed: String, db: float, also := "", also_db := 0.0) -> void:
	if anew():
		var whole: bool = int(last_big.get("step", 1)) >= 3
		# (each of her dead is heard as himself; climbing out and falling to pieces only when he is seen to: necromancer_look.gd `rises`, necromancer_new_dead.gd `_go_down`)
		if own_ == "nc_dead_strike" or (own_ in ["nc_dead_rise", "nc_dead_up", "nc_dead_gone"] and also != "own") or (own_ == "nc_scythe_back" and whole):
			return
		if also == "own":
			also = ""
		if own_ == "nc_scythe_go" and whole:
			super("nc_wheel_go", borrowed, 0.0)
			return
	super(own_, borrowed, db, also, also_db)


## (designed new) Struck as she stands with nothing in hand, she rocks with it and sets her skull straight; it holds nothing up: whatever she does next is seen at once.
var _blow_seen = null
var _struck := -9.0
var _struck_list := "struck_f"
func own_picture(moving: bool) -> Array:
	if not anew():
		return super(moving)
	if not is_same(h.last_blow, _blow_seen):
		_blow_seen = h.last_blow
		if h.last_blow is Dictionary and float(h.last_blow.get("dmg", 0.0)) >= h.max_life * 0.04 and _clock - _struck > 0.8:
			_struck = _clock
			_struck_list = "struck_f"
			# (from where: the one nearest her; behind her, she is thrown forward)
			var near = null
			for m in foes():
				if near == null or m.world.distance_to(h.world) < near.world.distance_to(h.world):
					near = m
			if near != null and near.world.distance_to(h.world) < 3.0 and (near.world - h.world).dot(h.face) < 0.0:
				_struck_list = "struck_b"
	if attack.is_empty() and channel.is_empty() and not moving and _tail.is_empty() and _clock - _struck < _secs(_struck_list) and h.art.lists.has(_struck_list):
		return named(_struck_list, _clock - _struck)
	return super(moving)


## (solid_place.gd) Her dead stand in the place's light, as everybody.
func in_light() -> Array:
	return look.in_light() if anew() and look != null else []


## (hero.gd) She glides: her hem is heard in place of steps, but where the ground has a sound of its own (bog, boards): [what, how loud, seconds to the next].
## DRAWN NEW (first/necromancer.gd) she touches no ground at all: a soft rush of feathers, whatever lies under her.
func hem_for(step: String) -> Array:
	if h.First.on(cls):
		return ["pair_wings", -11.0, 0.66]
	return ["nc_hem", 0.0, 0.42] if anew() and step in ["step_stone", "step_earth", "step_gravel", "step_carpet"] else []


## (roll.gd) Her roll has a sound of its own.
func rolls_with() -> String:
	return "nc_roll" if anew() or h.First.on(cls) else ""


const Bodies := ["Field Scythe", "Bone Scythe", "Grave Scythe"]
## (designed new) Which scythe is seen in her hands: each she finds is painted, by its name; the one she comes with (six_arms.gd `first`; in a save from before, the plain one of the first
## level) is her own, whatever words are burned into it.
func scythe() -> String:
	var it = h.uniques.loot.gear.get("mainhand") if h.uniques != null and h.uniques.loot != null else null
	if not it is Dictionary:
		return ""
	var i := Bodies.find(str(it.get("base", "")))
	if i == 0 and (it.get("first", false) or (int(it.get("rarity", 0)) == 0 and int(it.get("ilvl", 1)) <= 1)):
		return ""
	return "" if i < 0 else ["spine", "moon", "thorn"][i]


## The ring behind her head: a bone lit for each of hers that stands. Her scythe the one she carries.
func colours() -> void:
	if anew():
		h.art.hold_weapon(scythe())
		return
	h.art.hold_weapon(["", "spine", "moon", "thorn"][weapon_look(Bodies)])
	if h.art.more.has("inks_by_dead"):
		var L: Array = h.art.more["inks_by_dead"]
		var i := clampi(int(worn()["n"]), 0, L.size() - 1)
		h.art.relit("dead %d" % i, L[i])
