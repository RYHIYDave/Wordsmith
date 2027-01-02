## THE CROWD ARMS HIM: THE GLADIATOR'S RULES WHILE HE IS DRAWN NEW (first.gd `on`; main.gd takes this in place of heroes/gladiator.gd, and is that in everything not said here).
##   FAVOUR               as it was: every hit wins 1, a stylish one 3. One new way to be stylish, the chief one: A HIT WITH ANOTHER ATTACK THAN THE ONE BEFORE (tap, hold, swipe).
##   THE THROW            at full favour it is spent, and the crowd throws him a net, a trident or a spiked chain, never the one he had last. It comes in a high bow from outside the picture, wherever he goes; he
##                        snatches it without a look and without stopping: as he stands, in his stride, or in the first or third blow of his tap. He wears it, and holds one: favour goes on filling, and the next
##                        comes as soon as this one is used.
##   HOLD, SHOWSTOPPER    is that weapon. His sword hangs in the loop at his hip for as long as it takes.
##     THE NET            up to 6 tiles off: 2.5 round whom it lands on, each held 2.5 s and hurt more by him meanwhile; a boss slowed.
##     THE TRIDENT        up to 9 tiles, through everybody in its way: the hardest single blow he has; the last of them is pinned a moment.
##     THE CHAIN          half round before him out to 5 tiles, and then all it struck are hauled to his feet.
##     WITHOUT ONE        he salutes: his next hit wins a third of the favour, once between two weapons; after that a stylish hit's.
##   HIS TAP FLOWS        its pictures are one long round of four blows, gone through from landing to landing (`_of_taps`): what follows a blow is on its way to the next as long as he goes on striking, and his way home
##                        when he stops.
extends "res://scripts/heroes/gladiator.gd"

const ARENA := ["net", "trident", "chain"]
## wind, follow: the hold with a weapon; salute: without one
static var A := {"salute_wind": 0.3, "salute_rest": 0.35, "salute": 0.3333, "fly": 1.1, "pace": 38.0,
	"net": {"reach": 6.0, "r": 2.5, "dmg": 0.8, "secs": 2.5, "more": 0.5, "slow": 0.4, "air": 0.3},
	"trident": {"reach": 9.0, "wide": 0.55, "dmg": 4.0, "pin": 0.8, "speed": 33.0},
	"chain": {"reach": 5.0, "dmg": 2.0, "from": 0.17, "haul": 0.24, "to": 0.7}}
## The picture of each tap a blow lands in; the picture from which his way home goes; the one the left hand, the right arm snatches in.
const HIT := 8
const HOME := 18
const SNATCH := {"shield": {0: 18, 2: 19}, "two": {0: 12, 2: 12}}
const AT_HAND := 8
const HOLD_HIT := 18

## What he wears of theirs: "", "net", "trident", "chain"; what he had last; what the hold under way is made with ("" a salute)
var arena := ""
var had_last := ""
var using := ""
## {what, left: seconds till it is in his hand, st: "wait" (they cheer) or "air", t, side: -1 or 1, the edge of the picture it comes from}
var coming := {}
## {how: "stand", "run", "tap", what, t, i: its picture, got: it is in his hand}
var catching := {}
## what is on its way or lies: first/gladiator_look.gd shows them
var nets: Array = []
var spears: Array = []
var lashes: Array = []
## whom a net holds, till when (the clock)
var netted := {}
## (for the checks) [what, seconds from the throw to his hand, how he took it], and how often each was used
var throws: Array = []
var last_with := -1
var _toasted := false


func look_path() -> String:
	return "res://scripts/first/gladiator_look.gd"


# --- FAVOUR ---

## A hit with another attack than the one before it.
func mixed(i: int) -> bool:
	return last_with >= 0 and last_with != i


func struck_with(i: int) -> void:
	last_with = i


func more_to(m) -> float:
	return super(m) * (1.0 + float(A["net"]["more"]) if float(netted.get(m, -1.0)) > _clock else 1.0)


## (Unmoved) as long as he carries a weapon of theirs.
func guard() -> float:
	return 0.75 if h.has("gltower") and arms() == "shield" and arena != "" else 1.0


func _salute(from: Vector2) -> void:
	attack["t"] = minf(float(attack.get("t", 0.0)), float(A["salute_rest"]))
	owed = maxf(owed, style_n() if _toasted else full_at() * float(A["salute"]))
	_toasted = true
	snd("gl_salute", "equip", linear_to_db(0.8))
	_say({"t": "glSalute", "x": from.x, "y": from.y})


# --- THE THROW AND THE CATCH ---

func _throw() -> void:
	favour = 0.0
	var from: Array = ARENA.filter(func(w): return w != had_last) if not wears("glold") else ["trident"]
	# (HEAVY HAUL, TO THE DEATH: every second time it is the one he lives by)
	for q in [["glhaul", "net"], ["gldeath", "chain"]]:
		if from.has(q[1]) and wears(q[0]):
			from = [q[1]]
	coming = {"what": from.pick_random(), "left": float(A["fly"]), "st": "wait", "t": 0.0, "side": -1 if randf() < 0.5 else 1, "was": _clock}
	snd("gl_favour_full", "power", linear_to_db(0.8))
	_say({"t": "glThrow", "x": h.world.x, "y": h.world.y})


func _comes(dt: float) -> void:
	if coming.is_empty():
		# (nothing is thrown as long as he holds one, or is still about its use)
		if is_full() and arena == "" and not wears("gluproar") and (attack.is_empty() or int(attack["skill"]) != 1):
			_throw()
		return
	var q := coming
	q["t"] = float(q["t"]) + dt
	var need := float(A["fly"]) * 0.8 if q["st"] == "wait" else float(q["left"]) / 1.7
	var when := _free(str(q["what"]), need)
	if q["st"] == "wait":
		# (sent so that it is there as his hand is free; a moment for the cheer)
		if float(q["t"]) >= 0.12 and (float(when[0]) <= float(A["fly"]) * 1.25 or float(q["t"]) > 1.6):
			q["st"] = "air"
			q["left"] = clampf(float(when[0]), float(A["fly"]) * 0.8, float(A["fly"]) * 1.25)
			q["dur"] = q["left"]
		return
	# (a little quicker or slower on its way, never so that it is seen)
	q["left"] = float(q["left"]) - dt * clampf(float(q["left"]) / maxf(0.02, float(when[0])), 0.6, 1.7)
	if catching.is_empty():
		_reaches(q)
	elif not _still_reaching():
		catching = {}
	if not catching.is_empty() and not catching["got"]:
		if int(catching["i"]) >= int(catching["at"]):
			_got(str(catching["how"]))
		else:
			q["left"] = clampf(float(q["left"]), 0.01, 0.6)
	elif float(q["left"]) <= 0.0:
		_got("")


## Seconds, `need` or more of them, till his hand is free for it, and how he will take it ("" in the midst of something else: it goes to its place by itself).
func _free(what: String, need: float) -> Array:
	if not catching.is_empty():
		return [maxf(0.01, (int(catching["at"]) - int(catching["i"])) / float(catching["fps"])), catching["how"]]
	if not h.alive or (h.big != null and h.big.active()) or (h.roll != null and h.roll.showing()) or not attack.is_empty() and int(attack["skill"]) != 0:
		return [maxf(need, 0.05), ""]
	if not _seq.is_empty() and (_firing() or float(_seq["pos"]) < HOME):
		# (in the first blow of the four and in the third, after it has landed)
		var S: Dictionary = SNATCH[arms()]
		var b := int(_seq["b"])
		for k in 5:
			var c := (b + k) % 4
			if S.has(c) and (k > 0 or float(_seq["pos"]) <= HIT + 0.5):
				var lands: float = (float(_seq["land"]) - _clock) + k * _every
				var t: float = lands + SNAP + (int(S[c]) - HIT - 1) / _runs(c)
				if t >= need:
					return [t, "tap"]
		return [maxf(need, 0.05), ""]
	if _way_of() >= 0 and _pace > 0.5 and h.art.lists.has("run_catch"):
		var n := 18.0
		var a_second: float = _pace / maxf(0.1, float(h.art.lists["run"]["stride"])) * n
		var t: float = (fposmod(_starts(what) - _gait(), n) + AT_HAND) / a_second
		while t < need:
			t += n / a_second
		return [t, "run"]
	return [maxf(need, AT_HAND / 30.0), "stand"]


## The picture of his stride in which the arm that takes it is on its way (src/art/first/gladiator_crowd.ts RUN_FROM).
func _starts(what: String) -> float:
	return 0.0 if what == "chain" else 9.0


func _gait() -> float:
	return fposmod(h.walked / maxf(0.1, float(h.art.lists.get("run", {}).get("stride", 1.0))) * 18.0, 18.0)


## It is near, and his hand goes up for it: `i` the picture of the catch he is in, `at` the one it is in his hand in, `n` how many there are.
func _reaches(q: Dictionary) -> void:
	var what := str(q["what"])
	var when := _free(what, 0.0)
	var right := what == "chain"
	match str(when[1]):
		"stand":
			if float(q["left"]) <= AT_HAND / 30.0 + 0.01:
				catching = {"how": "stand", "what": what, "list": "catch_r" if right else "catch", "i": 0, "at": AT_HAND, "n": 25, "t": 0.0, "fps": 30.0, "got": false}
		"run":
			var a_second: float = _pace / maxf(0.1, float(h.art.lists["run"]["stride"])) * 18.0
			var on := fposmod(_gait() - _starts(what), 18.0)
			if on < 2.0 and float(q["left"]) <= (AT_HAND - on) / a_second * 1.6 + 0.02:
				catching = {"how": "run", "what": what, "list": "run_catch_r" if right else "run_catch", "i": int(on), "at": AT_HAND, "n": 18, "t": 0.0, "fps": a_second, "got": false, "on": h.walked - on / 18.0 * float(h.art.lists["run"]["stride"])}
		"tap":
			var b := int(_seq.get("b", -1))
			var S: Dictionary = SNATCH[arms()]
			if S.has(b) and float(_seq["pos"]) >= HIT and float(_seq["pos"]) < HIT + 2.0:
				var v := _runs(b)
				if float(q["left"]) <= (int(S[b]) - float(_seq["pos"])) / v * 1.7 + 0.03:
					catching = {"how": "tap", "what": what, "list": "tap%d_catch" % (b + 1), "b": b, "i": int(_seq["pos"]), "at": S[b], "n": int(h.art.lists["tap%d" % (b + 1)]["n"]), "t": 0.0, "fps": v, "got": false}


## Whether he is still at it: what breaks it off is a roll, his big move, the hold, a fall, or that he goes or stands where he stood or went.
func _still_reaching() -> bool:
	if not h.alive or (h.big != null and h.big.active()) or (h.roll != null and h.roll.showing()) or not attack.is_empty() and int(attack["skill"]) != 0:
		return false
	match str(catching["how"]):
		"stand":
			return attack.is_empty() and _way_of() < 0
		"run":
			return attack.is_empty() and _way_of() >= 0
	return not _seq.is_empty() and int(_seq["b"]) == int(catching["b"]) and (attack.is_empty() == false or _way_of() < 0)


func _catches(dt: float) -> void:
	if catching.is_empty():
		return
	if not _still_reaching():
		catching = {}
		return
	match str(catching["how"]):
		"stand":
			catching["t"] = float(catching["t"]) + dt
			catching["i"] = int(float(catching["t"]) * 30.0 + 0.01)
		"run":
			catching["i"] = int((h.walked - float(catching["on"])) / maxf(0.1, float(h.art.lists["run"]["stride"])) * 18.0)
		"tap":
			catching["i"] = int(_seq["pos"])
	if int(catching["i"]) >= int(catching["n"]):
		if coming.is_empty():
			catching = {}
		else:
			_got("")
			catching = {}


## It is his.
func _got(how: String) -> void:
	arena = str(coming["what"])
	had_last = arena
	_toasted = false
	throws.append([arena, snappedf(_clock - float(coming["was"]), 0.01), how])
	coming = {}
	if not catching.is_empty():
		catching["got"] = true
	snd("gl_got_" + arena, {"net": "jun_hun_net_tear", "trident": "equip", "chain": "chain_snap"}[arena], linear_to_db(0.55))
	_say({"t": "glGot", "x": h.world.x, "y": h.world.y, "what": arena})


# --- SHOWSTOPPER ---

func _begin(i: int, at: Vector2, wind: float) -> void:
	if i == 1:
		using = arena
		if using == "":
			wind *= float(A["salute_wind"]) / maxf(0.01, float(_def(1)["windup"]))
	super(i, at, wind)
	_seq_goes(i, wind)


func _hold(from: Vector2, way: Vector2, to: Vector2, frac: float, n: int, first: bool) -> void:
	var own := n == 0 and first
	if own:
		if using == "" and wears("gluproar") and is_full():
			_last_used = "uproar"
			own_u.uproar(frac, true)
			return
		if using == "":
			_last_used = ""
			_salute(from)
			return
		_last_used = using
		arena = ""
		finishes.append({"share": 1.0, "hits": 0, "r": 0.0, "at": _clock, "what": using})
	if _last_used == "":
		return
	match _last_used:
		"uproar":
			own_u.uproar(frac, false)
		"net":
			_cast_net(from, way, to, frac, n, own)
		"trident":
			spears.append({"at": from, "from": from, "dir": way, "left": float(A["trident"]["reach"]) * maxf(1.0, float(h.loadout.r(1)["size"])), "had": [], "frac": frac * (float(own_u.N["trident"]) if wears("glold") else float(A["trident"]["dmg"])), "own": own, "st": "fly", "t": 0.0, "last": null})
			snd("gl_trident_go", "atkSpear", linear_to_db(0.9))
			if own:
				h.kick(3.0)
		"chain":
			lashes.append({"from": from, "way": way, "had": [], "frac": frac * float(A["chain"]["dmg"]), "own": own, "t": 0.0, "hauled": false, "n": n})
			if own:
				snd("gl_chain_go", "chained_swing", linear_to_db(0.9))
				h.kick(2.5)


var _last_used := ""


## (whether anything of his hold is on its way yet: first/check_gladiator_minute.gd)
func holds_on() -> bool:
	return own_u != null and not own_u.rains.is_empty() or spears.any(func(q): return q["st"] == "fly" or float(q["t"]) < 0.3) or not lashes.is_empty() or nets.any(func(q): return float(q["t"]) < float(A["net"]["air"]) + 0.1)


## What a weapon of theirs that has struck is worth: a hit with another attack than the one before, and his talents'.
func _struck(row: Dictionary, near: Array) -> void:
	if not row["own"] or near.is_empty():
		return
	if not finishes.is_empty():
		finishes[-1]["hits"] = near.size()
	if mixed(1) or own_u != null and own_u.stylish(near):
		win(style_n())
		_styled()
	else:
		win(float(N["hit"]))
	last_with = 1
	_finished(1.0, near)


## (the talent Thrown Roses) Each Showstopper begins the favour for the next with a third of it.
func _finished(share: float, near: Array) -> void:
	super(0.0 if h.has("glencore") else share, near)
	if h.has("glencore"):
		win(full_at() / 3.0)


# - the net

func _cast_net(from: Vector2, way: Vector2, to: Vector2, frac: float, n: int, own: bool) -> void:
	var R: Dictionary = A["net"]
	var far := minf(float(R["reach"]), maxf(1.2, from.distance_to(to)))
	var at := from + way * far
	# (whom it lands on: the one nearest to where it was sent, Twin's second the next one beside; nobody there: the floor)
	var near: Array = foes().filter(func(m): return m.world.distance_to(from) <= float(R["reach"]) + m.r and m.world.distance_to(at) <= 2.0 + m.r and h.monsters.friend_sees(from, m))
	near.sort_custom(func(a, b): return a.world.distance_to(at) < b.world.distance_to(at))
	var on = near[mini(n, near.size() - 1)] if not near.is_empty() else null
	if on == null:
		for k in 24:
			var p: Vector2 = from.lerp(at, 1.0 - k / 24.0)
			if h.shot_clear(p.x, p.y):
				at = p
				break
	var r: float = float(R["r"]) * float(h.loadout.r(1)["size"])
	nets.append({"from": from, "to": at, "at": _before_him(on.world if on != null else at, way, r), "on": on, "way": way, "t": 0.0, "r": r, "frac": frac * float(R["dmg"]), "own": own, "down": false, "caught": [], "echo": not own})
	snd("gl_net_go", "jun_hun_net_throw", linear_to_db(0.9))


## Where a net `r` wide comes down that is thrown at `to`: never over him. Its near rim falls at his feet at the least, wherever he has run meanwhile, and who stands right at his body is caught by that rim.
func _before_him(to: Vector2, way: Vector2, r: float) -> Vector2:
	var d: Vector2 = to - h.world
	return to if d.length() >= r else h.world + (d + way * 0.6).normalized() * r


func _nets(dt: float) -> void:
	var R: Dictionary = A["net"]
	for k in range(nets.size() - 1, -1, -1):
		var q: Dictionary = nets[k]
		q["t"] = float(q["t"]) + dt
		if not q["down"]:
			if q["on"] != null and is_instance_valid(q["on"]) and not q["on"].dead:
				q["to"] = q["on"].world
			q["at"] = _before_him(q["to"], q["way"], float(q["r"]))
			if float(q["t"]) < float(R["air"]):
				continue
			q["down"] = true
			var at: Vector2 = q["at"]
			var near: Array = foes().filter(func(m): return m.world.distance_to(at) <= float(q["r"]) + m.r)
			snd("gl_net_down", "jun_hun_net_land", linear_to_db(0.9))
			_say({"t": "glNet", "x": at.x, "y": at.y, "r": q["r"]})
			h._blast(1, at, float(q["r"]), float(q["frac"]), "slam", true, -6.0, 0, q["echo"])
			var held: Array = []
			for m in near:
				if not is_instance_valid(m) or m.dead:
					continue
				netted[m] = _clock + net_for(q)
				if m.boss:
					slow(m, float(R["slow"]), float(R["secs"]))
				else:
					# (a strong one as long as the rest)
					m.stun_for((net_for(q) if not own_u_large(m) else float(R["secs"])) * (2.0 if m.elite else 1.0), "", true)
				held.append({"m": m, "ph": randf()})
			q["caught"] = held
			if own_u != null and q["own"] and wears("glhaul"):
				own_u.hauls(q)
			_struck(q, near)
		elif float(q["t"]) > float(R["air"]) + net_for(q) + 0.3:
			nets.remove_at(k)
	for m in netted.keys():
		if not is_instance_valid(m) or float(netted[m]) < _clock - 1.0:
			netted.erase(m)


## How long a net of his holds (HEAVY HAUL: as long as he has it on its rope); and whom that rope does not move.
func net_for(q: Dictionary) -> float:
	return float(own_u.N["haul"]) * float(h.loadout.r(1)["last"]) if q["own"] and wears("glhaul") else float(A["net"]["secs"])


func own_u_large(m) -> bool:
	return wears("glhaul") and own_u.large(m)


# - the trident

## How long a trident of his stands where it struck (OLD FAVOURITE: till he fetches it).
func stuck_for(q: Dictionary) -> float:
	return float(own_u.N["stuck"]) if q["own"] and wears("glold") else float(A["trident"]["pin"]) + 0.25

func _spears(dt: float) -> void:
	var R: Dictionary = A["trident"]
	for k in range(spears.size() - 1, -1, -1):
		var q: Dictionary = spears[k]
		q["t"] = float(q["t"]) + dt
		if q["st"] != "fly":
			if float(q["t"]) > stuck_for(q) or own_u != null and own_u.fetches(q):
				spears.remove_at(k)
			continue
		var a: Vector2 = q["at"]
		var b := a
		var go := minf(float(R["speed"]) * dt, float(q["left"]))
		var wall := false
		while go > 0.0:
			var p: Vector2 = b + (q["dir"] as Vector2) * minf(go, 0.25)
			if not h.shot_clear(p.x, p.y):
				wall = true
				break
			b = p
			go -= 0.25
		var wide: float = float(R["wide"]) * float(h.loadout.r(1)["size"])
		var before: int = (q["had"] as Array).size()
		sweep(1, a, b, wide, float(q["frac"]), q["had"])
		if (q["had"] as Array).size() > before:
			q["last"] = q["had"][-1]
			snd("gl_trident_hit", "gl_disc_hit", linear_to_db(0.8))
			_say({"t": "glPierce", "x": q["last"].world.x if is_instance_valid(q["last"]) else b.x, "y": q["last"].world.y if is_instance_valid(q["last"]) else b.y, "dx": q["dir"].x, "dy": q["dir"].y})
		q["left"] = float(q["left"]) - a.distance_to(b)
		q["at"] = b
		var ends: bool = wall or float(q["left"]) <= 0.01
		if not ends and q["last"] != null:
			# (nobody more in its way: it stays in the last of them)
			var far: Vector2 = b + (q["dir"] as Vector2) * float(q["left"])
			ends = not foes().any(func(m): return not (q["had"] as Array).has(m) and m.world.distance_to(Geometry2D.get_closest_point_to_segment(m.world, b, far)) <= wide + m.r)
		if ends:
			q["st"] = "stuck"
			q["t"] = 0.0
			var m = q["last"]
			if m != null and is_instance_valid(m):
				q["at"] = m.world
				if not m.dead:
					m.stun_for(float(R["pin"]) * (2.0 if m.elite else 1.0), "", true)
					if m.boss:
						slow(m, float(A["net"]["slow"]), float(R["pin"]))
				h.kick(3.0 if q["own"] else 1.0)
				h.hold_still(0.05) if h.has_method("hold_still") else null
			snd("gl_trident_stuck", "atkSpear", linear_to_db(0.6))
			_say({"t": "glPinned", "x": q["at"].x, "y": q["at"].y, "dx": q["dir"].x, "dy": q["dir"].y})
			_struck(q, q["had"])


# - the chain

## How long after it leaves ahead of him it is at a place `a` degrees to his left of that (the pictures': 18 ahead, 22 at 82 degrees); what is to his right it has struck before.
func _reached(a: float) -> float:
	return maxf(0.0, a) / 82.0 * 0.105


func _lashes(dt: float) -> void:
	var R: Dictionary = A["chain"]
	for k in range(lashes.size() - 1, -1, -1):
		var q: Dictionary = lashes[k]
		q["t"] = float(q["t"]) + dt
		var from: Vector2 = q["from"]
		var reach: float = float(R["reach"]) * maxf(1.0, float(h.loadout.r(1)["size"]))
		if float(q["t"]) <= float(R["from"]):
			for m in foes():
				if (q["had"] as Array).has(m):
					continue
				var d: Vector2 = m.world - from
				var a := -rad_to_deg(wrapf(d.angle() - (q["way"] as Vector2).angle(), -PI, PI))
				if d.length() - m.r > reach or (absf(a) > 95.0 and d.length() - m.r > 0.6) or float(q["t"]) < _reached(a) or not h.monsters.friend_sees(from, m):
					continue
				(q["had"] as Array).append(m)
				h.hit_monster(m, 1, float(q["frac"]), (q["had"] as Array).size() > 3)
				h._landed_on(1)
			h._break_props(1, from + (q["way"] as Vector2) * reach * 0.5, reach * 0.5)
			continue
		if not q["hauled"]:
			q["hauled"] = true
			_struck(q, q["had"])
			if (q["had"] as Array).is_empty():
				continue
			snd("gl_chain_haul", "chained_taut", linear_to_db(0.9))
			for m in q["had"]:
				if not is_instance_valid(m) or m.dead or m.boss:
					continue
				# (to his feet: as near as their own breadth lets them, side by side as they were)
				var d: Vector2 = m.world - h.world
				var to: Vector2 = h.world + (d.normalized() if d.length() > 0.05 else (q["way"] as Vector2)) * (m.r + float(R["to"]))
				var go: Vector2 = to - m.world
				m.stun_for((float(R["haul"]) + 0.1) * (2.0 if m.elite else 1.0), "", true)
				if d.length() > to.distance_to(h.world):
					m.thrown = {"vx": go.x / float(R["haul"]), "vy": go.y / float(R["haul"]), "t": float(R["haul"])}
			if own_u != null and q["own"] and wears("gldeath"):
				own_u.ties(q["had"])
			_say({"t": "glHaul", "x": h.world.x, "y": h.world.y, "n": (q["had"] as Array).size()})
		elif float(q["t"]) > 0.6:
			lashes.remove_at(k)


func _goes_on(dt: float) -> void:
	super(dt)
	_pace = lerpf(_pace, (h.walked - _walked) / maxf(0.001, dt), minf(1.0, dt * 12.0)) if h.walked >= _walked else 0.0
	_walked = h.walked
	_seq_on(dt)
	_catches(dt)
	_comes(dt)
	_nets(dt)
	_spears(dt)
	_lashes(dt)


func _go(step: int, from: Vector2, way: Vector2, spot: Vector2, frac: float, first: bool) -> void:
	super(step, from, way, spot, frac, first)
	last_with = 2


func _gone() -> void:
	super()
	nets.clear()
	spears.clear()
	lashes.clear()
	netted.clear()
	coming = {}
	catching = {}
	_seq = {}
	last_with = -1


# --- HIS TAP, ONE ROUND OF FOUR ---

## {b: which of the four, pos: the picture of it he is in (over its last: the first ones of the next), land: when it lands, home: pictures of his way home, less than 0 while he is not on it}
var _seq := {}
## seconds from one of his blows to the next, as he strikes now
var _every := 1.0
## seconds from a tap of his to its landing, as he strikes now
var _wind := 0.2
## THE CUT IS NEVER HURRIED NOR SKIPPED, however fast he strikes: the picture before it lands, the one it lands in and the one after are a thirtieth of a second each; what lies between two blows (he runs out,
## rests, pulls in, is drawn tight) has the rest of the time.
const SNAP := 1.0 / 30.0
var _fire_at := -99.0
## (when the tap was last pressed down, and how long after the time before)
var _pressed := -99.0
var _gap := 99.0
var _pace := 0.0
var _walked := 0.0


func _act(dt: float, way: Vector2, hooked: bool) -> bool:
	var down: bool = Input.is_action_pressed("attack") or h.auto_attack
	if down:
		if _clock - _fire_at > dt * 1.5:
			_gap = _clock - _pressed
			_pressed = _clock
		_fire_at = _clock
	return super(dt, way, hooked)


## Whether he goes on striking: the tap held down, or tapped again a moment ago; a mere tap counts as long as the beat he is tapped in lasts (half a second and a little, when it is the first), so that he does not
## start for home between two taps.
func _firing() -> bool:
	var tapped := _fire_at - _pressed < 0.25
	return _clock - _fire_at < (clampf(_gap * 1.25, 0.3, 0.7) if tapped and _gap < 0.7 else 0.55 if tapped else 0.3)


## How many pictures lie between the landing of blow `b` and of the one after it.
func _long(b: int) -> float:
	return float(h.art.lists.get("tap%d" % (b % 4 + 1), {"n": 30})["n"])


## How many pictures a second go by after blow `b` has landed, all but the three of the cut.
func _runs(b: int) -> float:
	return (_long(b) - 2.0) / maxf(0.05, _every - 2.0 * SNAP)


func _seq_goes(i: int, wind: float) -> void:
	if i != 0 or not own():
		_seq = {}
		return
	var b := clampi(int(attack.get("blow", blow)), 0, 3) if attack.has("blow") else clampi(blow, 0, 3)
	var from := 0.0
	if not _seq.is_empty() and float(_seq["home"]) < 0.0 and (int(_seq["b"]) + 1) % 4 == b:
		from = clampf(float(_seq["pos"]) - _long(int(_seq["b"])), 0.0, HIT - 1.0)
	_every = maxf(0.15, swing_t)
	_wind = wind
	_seq = {"b": b, "pos": from, "land": _clock + wind, "home": -1.0}


func _seq_on(dt: float) -> void:
	if _seq.is_empty():
		return
	var left: float = float(_seq["land"]) - _clock
	if left > 0.002:
		_seq["pos"] = _nearer(float(_seq["pos"]), HIT, left, dt)
		return
	if float(_seq["pos"]) < HIT:
		# (the picture of the blow itself, in which the harm is done: never passed over)
		_seq["pos"] = float(HIT)
		return
	var n := _long(int(_seq["b"]))
	if float(_seq["home"]) >= 0.0:
		_seq["home"] = float(_seq["home"]) + dt * 30.0
		if float(_seq["home"]) >= _home_long():
			_seq = {}
		return
	if _firing():
		# (to be in the picture the next one lands in when it lands)
		if float(_seq["pos"]) < HIT + 1.0:
			_seq["pos"] = float(_seq["pos"]) + dt / SNAP
		else:
			_seq["pos"] = _nearer(float(_seq["pos"]), n + HIT, swing_t + minf(_wind, 0.4 * _every), dt)
			if swing_t <= 0.0 and attack.is_empty():
				# (it waits for the next tap, drawn tight)
				_seq["pos"] = minf(float(_seq["pos"]), n + HIT - 2.0)
		return
	# (he stops: with his weight on its way to the next blow already he sinks back the way he came, and from there goes home; the last of the four ends in his stand by itself)
	var turns := n if int(_seq["b"]) == 3 else float(HOME)
	if float(_seq["pos"]) > turns + 1.5:
		_seq["pos"] = maxf(turns, float(_seq["pos"]) - dt * 50.0)
		return
	_seq["pos"] = float(_seq["pos"]) + dt * 30.0
	if float(_seq["pos"]) >= turns:
		if int(_seq["b"]) == 3:
			_seq = {}
		else:
			_seq["home"] = maxf(0.0, float(_seq["pos"]) - HOME)


## On from picture `pos` by `dt`, so that the blow lands in picture `to` in `left` seconds: evenly to the last but one, and that one as long as a picture is.
func _nearer(pos: float, to: float, left: float, dt: float) -> float:
	var calm := left + dt - SNAP
	if left <= SNAP + 0.001 or calm <= dt:
		return clampf(pos, to - 1.0, to - 0.01)
	return minf(to - 1.01, pos + maxf(0.0, to - 1.0 - pos) * dt / calm)


func _home_long() -> float:
	return float(h.art.lists.get("tap%d_home" % (int(_seq["b"]) + 1), {"n": 0})["n"])


func _of_taps(moving: bool) -> Array:
	if _seq.is_empty():
		return []
	if moving and attack.is_empty():
		_seq = {}
		return []
	var b := int(_seq["b"])
	if float(_seq["home"]) >= 0.0:
		return _pic("tap%d_home" % (b + 1), int(_seq["home"]))
	var i := int(float(_seq["pos"]) + 0.001)
	var n := int(_long(b))
	if i >= n:
		return _pic("tap%d" % ((b + 1) % 4 + 1), i - n)
	if not catching.is_empty() and str(catching["how"]) == "tap" and str(catching["what"]) != "chain":
		return _pic("tap%d_catch" % (b + 1), i)
	return _pic("tap%d" % (b + 1), i)


func _pic(n: String, i: int) -> Array:
	var L = h.art.lists.get(n)
	if L == null:
		return []
	_shown = [n, clampi(i, 0, int(L["n"]) - 1)]
	return [Art.number(n), _shown[1]]


# --- HIS PICTURES ---

## THE CROWD'S FAVOUR IS SEEN on the griffin of his shield and along the edges of his blades: gold and steel that turn to the crowd's cyan light, step by step of eight. (His mane stays red: hair that turns cyan is
## the Warrior's.)
const LIT := [Color("#0f6f8e"), Color("#22d0e0"), Color("#7af0f0"), Color("#d8fffa")]


func colours() -> void:
	# (which look his weapon has)
	var was_worn = h.art.more.get("worn")
	h.art.more.erase("worn")
	looks_and_worn(["plain", "ivory", "night", "verdigris"])
	if was_worn != null:
		h.art.more["worn"] = was_worn
	var step := clampi(floori(float(worn()["k"]) * 8.0 + 0.001), 0, 8)
	if step == 0 or not h.art.more.has("marks"):
		return
	var key := "%s %d crowd" % [look_name, step]
	if key == h.art._key_now:
		return
	var own: Dictionary = (h.art.more["looks"][look_name]["inks"] as Dictionary).duplicate()
	for q in [["sign", 1.0], ["blade", 0.7]]:
		for n in h.art.more["marks"][q[0]]:
			var k := str(int(n[0]))
			var at := float(n[1]) * (LIT.size() - 1)
			var to: Color = LIT[floori(at)].lerp(LIT[ceili(at)], at - floorf(at))
			own[k] = "#" + Color(str(own[k])).lerp(to, float(q[1]) * step / 8.0).to_html(false)
	h.art.relit(key, own)

## the hold as it is shown: {what, at: when it began, wind, pace}; seen out after it is over, as long as he stands
var _held := {}


func own_picture(moving: bool) -> Array:
	if not attack.is_empty() and int(attack["skill"]) == 1:
		if using == "":
			_held = {}
			return named("stand2", float(attack["age"]) + (0.15 if arms() == "shield" else 0.0))
		_held = {"what": using, "at": _clock - float(attack["age"]), "wind": float(attack["wind"]), "pace": float(attack.get("pace", 1.0))}
	elif moving or not attack.is_empty() or h.big != null and h.big.active():
		_held = {}
	if not _held.is_empty():
		var t: float = _clock - float(_held["at"])
		var w: float = maxf(0.01, float(_held["wind"]))
		var i := int(t / w * HOLD_HIT) if t < w else HOLD_HIT + int((t - w) * float(A["pace"]) * float(_held["pace"]) + 0.01)
		if i < int(h.art.lists.get("hold_" + str(_held["what"]), {"n": 0})["n"]):
			return _pic("hold_" + str(_held["what"]), i)
		_held = {}
	var tap := _of_taps(moving)
	if not tap.is_empty():
		return tap
	if not catching.is_empty() and str(catching["how"]) != "tap":
		return _pic(str(catching["list"]), int(catching["i"]))
	if not discs.is_empty() and attack.is_empty():
		return super(moving)
	# (no fidgeting with the crowd's weapon on him)
	if arena != "" and not moving and attack.is_empty():
		return named("stand", _anim_t, true)
	return []


## WHAT THE CROWD GAVE HIM, over the picture he is in: [the list of it (gladiator_arena.gd), its picture, whether it lies over whoever he strikes]; [] nothing.
func crowd_on() -> Array:
	var n := str(_shown[0])
	var i := int(_shown[1])
	if n.begins_with("hold_"):
		var what := n.trim_prefix("hold_")
		return [what + "_" + n, i, what == "chain" and i >= 16 and i < 34]
	if not catching.is_empty() and str(catching["how"]) != "":
		if not catching["got"]:
			return []
		if str(catching["list"]).trim_suffix("_r") == n.trim_suffix("_r") or str(catching["how"]) == "tap" and n.begins_with("tap%d" % (int(catching["b"]) + 1)):
			return [str(catching["what"]) + "_" + str(catching["list"]).trim_suffix("_r"), i, false]
	return [arena + "_" + n, i, false] if arena != "" else []
