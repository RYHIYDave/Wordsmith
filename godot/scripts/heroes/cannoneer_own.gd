## THE CANNONEER'S OWN UNIQUES (heroes/new_uniques.gd: what each is and says): six cannons, a ring, a coat. Made by his kit (cannoneer.gd `own_u`); it does nothing
## while none of them is worn. Every number of theirs stands in N.
##   BEAR HUG      his HOLD kept down: the barrel stays in his arms and he walks with it (`hug`); let go, or after 3 s, it goes off there. A mere tap sets it down as ever.
##   LEAKY KEG     powder runs out behind him from each barrel he has set down (`trails`); his next shot lights his end of it, or the barrel the other.
##   BIG MOUTH     his HOLD puts the barrel into the gun (`loaded`), his next shot sends it (`flies`).
##   SWIVEL GUN    after the second of his two shots he and his gun go once round (`spin`).
##   GHOST SHIP    his Broadside is a ship's (`ships`): a strip across the picture, cannon by cannon. No ring, no recoil.
##   NINEPINS      his ball rolls (`rolls`) through all in its way, and sets off the barrels it meets.
##   SLOW MATCH    his barrels wait; his roll is the match (`strikes`).
##   SCORCHED COAT his own blasts near him are Barrier for a while (`blast_at`; over his own, as much as it gives: `lent`).
## What of it is seen: heroes/cannoneer_own_look.gd.
extends RefCounted

const N := {"hug": 3.0, "each": 1.0,
	"trail": 10.0, "powder": 1.5, "wide": 0.55, "runs": 15.0, "burns": 0.5,
	"mouth": 2.5, "mouth_far": 10.0, "mouth_r": 3.0, "mouth_speed": 17.0,
	"swivel": 2.0, "swivel_r": 2.2, "spin": 0.3,
	"ship_long": 12.0, "ship_wide": 4.0, "ship_guns": [4, 6, 8], "ship_dmg": [2.0, 3.0, 4.0], "ship_comes": 0.35, "ship_gap": 0.07, "ship_goes": 0.9,
	"roll_far": 12.0, "roll_speed": 13.0, "roll_wide": 0.5, "roll_more": 0.25, "roll_most": 2.0,
	"wait": 20.0, "match": 1.3, "lie": 6,
	"coat_r": 3.0, "coat": 0.08, "coat_secs": 5.0, "coat_most": 0.32}
## The strip lies across the picture: along it, and across it.
const ALONG := Vector2(0.70710678, -0.70710678)
const ACROSS := Vector2(0.70710678, 0.70710678)

var k   # cannoneer.gd
var h   # hero.gd
## {t, frac, more: the shares of Twin's and Echo's}; {} his arms are empty
var hug := {}
## {g: its barrel, pts, long, lit: how far the fire has run from his end (-1 not lit), back: lit at the barrel's end, had, out: seconds since it has burnt out}
var trails: Array = []
var loaded := 0.0
var flies: Array = []
## {t, frac, way}
var spin := {}
var ships: Array = []
var rolls: Array = []
var lent := 0.0
var _lent: Array = []
var _bar := 0.0
## (for the checks)
var count := {"hugged": 0, "burnt": 0, "mouth": 0, "spun": 0, "ships": 0, "pins": 0, "matched": 0, "coat": 0.0}


func _init(kit) -> void:
	k = kit
	h = kit.h


func wears(id: String) -> bool:
	return h.uniques != null and not h.uniques.worn.is_empty() and h.uniques.wears(id)


func step(dt: float) -> void:
	_hugs(dt)
	_leaks(dt)
	_mouths(dt)
	_spins(dt)
	_ships(dt)
	_rolls(dt)
	_lends(dt)


# --- BEAR HUG ---

## His barrel is ready to be set down: true, he keeps it in his arms.
func keeps(frac: float, own: bool) -> bool:
	if not wears("cabear"):
		return false
	if not own:
		if hug.is_empty():
			return false
		hug["more"].append(frac)
		return true
	if not k._holding():
		return false
	hug = {"t": 0.0, "frac": frac, "more": []}
	k.attack = {}
	return true


func _hugs(dt: float) -> void:
	if hug.is_empty():
		return
	if not h.alive:
		hug = {}
		return
	hug["t"] = float(hug["t"]) + dt
	if k._holding() and float(hug["t"]) < float(N["hug"]):
		return
	var q := hug
	hug = {}
	count["hugged"] += 1
	var times: float = 1.0 + float(N["each"]) * minf(float(N["hug"]), float(q["t"]))
	var at: Vector2 = h.world + h.face * 0.4
	k._boom({"x": at.x, "y": at.y, "frac": q["frac"]}, times)
	for i in (q["more"] as Array).size():
		var f: float = q["more"][i]
		k._after(0.12 * (i + 1), func() -> void: k._boom({"x": h.world.x, "y": h.world.y, "frac": f}, times))


# --- LEAKY KEG ---

func laid(g: Dictionary) -> void:
	if wears("caleaky"):
		for q in trails:
			q["whole"] = true
		trails.append({"g": g, "pts": [Vector2(g["x"], g["y"])], "long": 0.0, "lit": -1.0, "back": false, "had": [], "out": 0.0, "whole": false, "frac": float(g["frac"])})


## A shot of his: the powder at his feet takes fire.
func lights() -> void:
	for q in trails:
		if float(q["lit"]) < 0.0 and float(q["long"]) > 0.3:
			q["lit"] = 0.0
			q["whole"] = true
			k.snd("cn_kick", "explode", linear_to_db(0.35))


func _leaks(dt: float) -> void:
	for i in range(trails.size() - 1, -1, -1):
		var q: Dictionary = trails[i]
		var P: Array = q["pts"]
		if not q["whole"]:
			var d: float = h.world.distance_to(P[-1])
			if d > 0.3:
				P.append(h.world)
				q["long"] = float(q["long"]) + d
				if float(q["long"]) >= float(N["trail"]):
					q["whole"] = true
		if float(q["lit"]) < 0.0:
			# (the barrel has gone up by itself: the fire runs from there)
			if not k.kegs.any(func(g): return is_same(g, q["g"])):
				q["lit"] = 0.0
				q["back"] = true
				q["whole"] = true
			continue
		var was := float(q["lit"])
		q["lit"] = was + float(N["runs"]) * dt
		if was >= float(q["long"]):
			q["out"] = float(q["out"]) + dt
			if float(q["out"]) > float(N["burns"]):
				trails.remove_at(i)
			continue
		for m in k.foes():
			if not (q["had"] as Array).has(m) and _on_powder(q, m.world, float(N["wide"]) + m.r, was, float(q["lit"])):
				(q["had"] as Array).append(m)
				count["burnt"] += 1
				h.hit_monster(m, 1, float(N["powder"]) * float(q["frac"]), (q["had"] as Array).size() > 2)
		if float(q["lit"]) >= float(q["long"]) and not q["back"]:
			q["g"]["t"] = minf(float(q["g"]["t"]), 0.0)


## The points of a trail from the end the fire came in at, each with how far along it lies.
func along(q: Dictionary) -> Array:
	var P: Array = (q["pts"] as Array).duplicate()
	if not q["back"]:
		P.reverse()
	var out := []
	var far := 0.0
	for i in P.size():
		if i > 0:
			far += (P[i] as Vector2).distance_to(P[i - 1])
		out.append([P[i], far])
	return out


func _on_powder(q: Dictionary, p: Vector2, r: float, from: float, to: float) -> bool:
	var P := along(q)
	for i in P.size() - 1:
		if float(P[i + 1][1]) >= from and float(P[i][1]) <= to and p.distance_to(Geometry2D.get_closest_point_to_segment(p, P[i][0], P[i + 1][0])) <= r:
			return true
	return false


# --- BIG MOUTH ---

func loads(frac: float) -> bool:
	if not wears("camouth"):
		return false
	loaded = maxf(loaded, frac)
	k.snd("cn_keg_down", "trapSet", 0.0)
	return true


## His shot with a barrel in the gun: true, that is what it was.
var _mouth_of := -99.0
var _mouth_frac := 0.0
func mouths(from: Vector2, way: Vector2, _to: Vector2, frac: float, n: int, first: bool) -> bool:
	if first and n == 0:
		_mouth_of = k._clock if loaded > 0.0 else -99.0
		_mouth_frac = loaded
	# (Twin's second leaves a moment after: a barrel too; an echo is a ball again)
	if not first or k._clock - _mouth_of > 0.13 * n + 0.1:
		return false
	if first and n == 0:
		count["mouth"] += 1
	var u := way.rotated(0.22 * n * (1 if n % 2 == 1 else -1))
	# (as far as the first who stands in its way, or as it can)
	var far := float(N["mouth_far"])
	for m in k.foes():
		var d: Vector2 = m.world - from
		if d.dot(u) > 0.0 and absf(d.cross(u)) <= 0.7 + m.r and h.monsters.friend_hurts(m):
			far = minf(far, maxf(0.8, d.dot(u)))
	var at := from
	while at.distance_to(from) < far and h.shot_clear(at.x + u.x * 0.25, at.y + u.y * 0.25):
		at += u * 0.25
	flies.append({"from": from, "to": at, "t": 0.0 if first else -0.15, "dur": maxf(0.16, from.distance_to(at) / float(N["mouth_speed"])), "frac": _mouth_frac * (1.0 if first and n == 0 else frac)})
	return true


func _mouths(dt: float) -> void:
	for i in range(flies.size() - 1, -1, -1):
		var q: Dictionary = flies[i]
		q["t"] = float(q["t"]) + dt
		if float(q["t"]) >= float(q["dur"]):
			flies.remove_at(i)
			k._boom({"x": q["to"].x, "y": q["to"].y, "frac": float(q["frac"]) * float(N["mouth"])}, 1.0, float(N["mouth_r"]) + (1.0 if h.has("cnbigger") else 0.0))


# --- SWIVEL GUN ---

func swivels(frac: float, way: Vector2) -> void:
	if wears("caswivel"):
		k._after(0.1, func() -> void:
			if h.alive:
				spin = {"t": 0.0, "way": way}
				count["spun"] += 1
				k.snd("gl_cn_swivel", "whirl", linear_to_db(0.8))
				h._blast(0, h.world, float(N["swivel_r"]) * float(h.loadout.r(0)["size"]), frac * float(N["swivel"]) / float(k._def(0)["dmg"]), "land", true, -6.0))


func _spins(dt: float) -> void:
	if spin.is_empty():
		return
	spin["t"] = float(spin["t"]) + dt
	var u := clampf(float(spin["t"]) / float(N["spin"]), 0.0, 1.0)
	h._turn((spin["way"] as Vector2).rotated(TAU * u))
	if u >= 1.0 or not h.alive:
		spin = {}


# --- GHOST SHIP ---

func sails(step: int, spot: Vector2, frac: float, first: bool) -> bool:
	if not wears("caghost"):
		return false
	var i := clampi(step, 1, 3) - 1
	count["ships"] += 1
	var size: float = float(h.loadout.r(2)["size"])
	ships.append({"at": spot, "t": 0.0 if first else -0.5, "guns": int(N["ship_guns"][i]), "shot": 0, "frac": frac * float(N["ship_dmg"][i]), "had": [], "long": float(N["ship_long"]) * size, "wide": float(N["ship_wide"]) * size})
	k.snd("cn_big_go", "explode", linear_to_db(0.4))
	return true


func _ships(dt: float) -> void:
	for i in range(ships.size() - 1, -1, -1):
		var q: Dictionary = ships[i]
		q["t"] = float(q["t"]) + dt
		var n := int(q["guns"])
		while int(q["shot"]) < n and float(q["t"]) >= float(N["ship_comes"]) + int(q["shot"]) * float(N["ship_gap"]):
			var j := int(q["shot"])
			q["shot"] = j + 1
			var part: float = float(q["long"]) / n
			var mid: Vector2 = (q["at"] as Vector2) + ALONG * (-float(q["long"]) / 2.0 + part * (j + 0.5))
			k.snd("cn_ball_blow", "explode", linear_to_db(0.7))
			h.kick(2.5)
			q["flash"] = [j, float(q["t"])]
			k._say({"t": "cnBoom", "x": mid.x, "y": mid.y, "r": 2.0, "keg": true})
			for m in k.foes():
				var d: Vector2 = m.world - mid
				if not (q["had"] as Array).has(m) and absf(d.dot(ALONG)) <= part / 2.0 + m.r and absf(d.dot(ACROSS)) <= float(q["wide"]) / 2.0 + m.r and h.monsters.friend_hurts(m):
					(q["had"] as Array).append(m)
					h.hit_monster(m, 2, float(q["frac"]), (q["had"] as Array).size() > 3)
					k.last_big["hits"] = int(k.last_big.get("hits", 0)) + 1
			for g in k.kegs:
				var d := Vector2(g["x"], g["y"]) - mid
				if absf(d.dot(ALONG)) <= part / 2.0 and absf(d.dot(ACROSS)) <= float(q["wide"]) / 2.0:
					g["t"] = minf(float(g["t"]), 0.1)
			blast_at(mid)
			h._landed_on(2)
		if float(q["t"]) > float(N["ship_comes"]) + n * float(N["ship_gap"]) + float(N["ship_goes"]):
			ships.remove_at(i)


# --- NINEPINS ---

func rolls_it(from: Vector2, way: Vector2, frac: float, n: int, first: bool) -> bool:
	if not wears("canine"):
		return false
	var by: Array = k.kegs.filter(func(g): return h.world.distance_to(Vector2(g["x"], g["y"])) <= float(k.N["by"]))
	rolls.append({"at": from + way * 0.5, "way": way.rotated(0.2 * n * (1 if n % 2 == 1 else -1)), "left": float(N["roll_far"]) + (3.0 if h.has("cnlong") else 0.0), "t": 0.0 if first else -0.12, "frac": frac, "had": [], "by": by, "big": k.blow == k.chain() - 1})
	return true


func _rolls(dt: float) -> void:
	for i in range(rolls.size() - 1, -1, -1):
		var q: Dictionary = rolls[i]
		q["t"] = float(q["t"]) + dt
		if float(q["t"]) < 0.0:
			continue
		var a: Vector2 = q["at"]
		var b := a
		var go := minf(float(N["roll_speed"]) * dt, float(q["left"]))
		var wall := false
		while go > 0.0 and not wall:
			var p: Vector2 = b + (q["way"] as Vector2) * minf(go, 0.2)
			go -= 0.2
			wall = not h.shot_clear(p.x, p.y)
			if not wall:
				b = p
		q["left"] = float(q["left"]) - a.distance_to(b)
		q["at"] = b
		var wide: float = float(N["roll_wide"]) * float(h.loadout.r(0)["size"])
		var met: Array = k.foes().filter(func(m): return not (q["had"] as Array).has(m) and m.world.distance_to(Geometry2D.get_closest_point_to_segment(m.world, a, b)) <= wide + m.r and h.monsters.friend_hurts(m))
		met.sort_custom(func(x, y): return x.world.distance_to(a) < y.world.distance_to(a))
		for m in met:
			var n: int = (q["had"] as Array).size()
			(q["had"] as Array).append(m)
			count["pins"] += 1
			h.hit_monster(m, 0, float(q["frac"]) * minf(float(N["roll_most"]), 1.0 + float(N["roll_more"]) * n), n > 1)
			h._landed_on(0)
			k.snd("cn_keg_down", "hit", linear_to_db(0.8))
		for g in k.kegs:
			var at := Vector2(g["x"], g["y"])
			if at.distance_to(Geometry2D.get_closest_point_to_segment(at, a, b)) <= wide + 0.3 and not (q["by"] as Array).any(func(o): return is_same(o, g)):
				g["t"] = 0.0
		if wall or float(q["left"]) <= 0.01:
			k._say({"t": "cnStops", "x": b.x, "y": b.y})
			rolls.remove_at(i)


# --- SLOW MATCH ---

func strikes() -> void:
	if not wears("camatch") or k.kegs.is_empty() or h.in_town:
		return
	count["matched"] += k.kegs.size()
	k.snd("cn_kick", "explode", linear_to_db(0.4))
	for g in k.kegs:
		g["t"] = 0.06
		g["match"] = true


# --- SCORCHED COAT ---

func blast_at(at: Vector2) -> void:
	if not wears("cacoat") or not h.alive or at.distance_to(h.world) > float(N["coat_r"]):
		return
	var more: float = minf(float(N["coat"]) * h.max_life, float(N["coat_most"]) * h.max_life - lent)
	if more < 1.0:
		# (as much as it gives already: the oldest of it lasts as long again)
		if not _lent.is_empty():
			_lent.append([_lent.pop_front()[0], float(N["coat_secs"])])
		return
	h.barrier += more
	_bar = h.barrier
	lent += more
	_lent.append([more, float(N["coat_secs"])])
	count["coat"] += more
	k._say({"t": "cnSoot", "x": h.world.x, "y": h.world.y})


## (what strikes him takes of the lent first; what is left of it after its time goes)
func _lends(dt: float) -> void:
	if _lent.is_empty():
		_bar = h.barrier
		return
	var took := maxf(0.0, _bar - h.barrier)
	for q in _lent:
		var t := minf(took, float(q[0]))
		q[0] = float(q[0]) - t
		took -= t
		q[1] = float(q[1]) - dt
		if float(q[1]) <= 0.0:
			h.barrier = maxf(0.0, h.barrier - float(q[0]))
			q[0] = 0.0
	_lent = _lent.filter(func(q): return float(q[0]) > 0.5)
	lent = _lent.reduce(func(s: float, q) -> float: return s + float(q[0]), 0.0)
	_bar = h.barrier


func clear() -> void:
	hug = {}
	trails.clear()
	loaded = 0.0
	flies.clear()
	spin = {}
	ships.clear()
	rolls.clear()
	for q in _lent:
		h.barrier = maxf(0.0, h.barrier - float(q[0]))
	_lent.clear()
	lent = 0.0
