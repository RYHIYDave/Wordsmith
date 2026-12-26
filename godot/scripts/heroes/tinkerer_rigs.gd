## THE TINKERER'S NEW TALENTS, THEIR RULES (heroes/tinkerer_turrets.gd: the switch, their numbers and cards; tinkerer_rigs_look.gd: how they
## look; heroes/tinkerer.gd keeps one of these, `rigs`, and asks it).
##   TOTEM          a turret thrown on another is bolted on top: `tw` the tower's own number (its first turret's id), `lvl` its storey.
##                  A tower counts as its turrets. One gone from under it, the rest drop a storey with a clang.
##   ASSEMBLY LINE  five may stand, each a quarter weaker.
##   CROSSFIRE      `mark`, `mark_at`: whom a turret shot at last, and when.
##   SADDLE GUNS    `ride`: the Golem a turret rides on, `seat` which shoulder.
##   ON THE MARCH   `march`: up and trotting after her, by the ways the Golem's own feet once went (tinkerer.gd _way_round).
extends RefCounted

const TK := preload("res://scripts/heroes/tinkerer_turrets.gd")

# (held loosely: her kit holds this, and the two would keep each other for ever)
var _kit: WeakRef
var kit:
	get:
		return _kit.get_ref()
var h
## (what has happened, for the checks)
var told := {"bolt": 0, "drop": 0, "saddle": 0, "shake": 0, "walked": 0.0, "hop": 0, "flame": 0}


func _init(k) -> void:
	_kit = weakref(k)
	h = k.h


func most() -> int:
	return int(TK.ASSEMBLY["most"]) if h.has("assemblyline") else int(kit.TT["contraption"]["most"])


## What each turret's hits are a share of.
func share() -> float:
	return (float(TK.ASSEMBLY["share"]) if h.has("assemblyline") else 1.0) * (1.0 + float(TK.MARCH["hit"]) if h.has("onthemarch") else 1.0)


static func up(c: Dictionary) -> bool:
	return float(c["broke"]) < 0.0


## The turrets of `c`'s tower, the lowest first (one alone is a tower of one).
func tower(c: Dictionary) -> Array:
	if not c.has("tw"):
		return [c]
	var out: Array = kit.contraptions.filter(func(q): return up(q) and q.get("tw") == c["tw"])
	out.sort_custom(func(a, b): return int(a["lvl"]) < int(b["lvl"]))
	return out


func on_top(c: Dictionary) -> int:
	return maxi(0, tower(c).size() - 1) if c.has("tw") else 0


## How much farther, and how much harder, a turret shoots for those bolted on its tower.
func far(c: Dictionary) -> float:
	return on_top(c) * float(TK.TOTEM["far"])


func hard(c: Dictionary) -> float:
	return 1.0 + on_top(c) * float(TK.TOTEM["hit"])


## Whether it stands on the floor itself (not on another, not on the Golem).
static func grounded(c: Dictionary) -> bool:
	return int(c.get("lvl", 0)) == 0 and not c.has("ride")


## Where one thrown at `p` comes to rest on something of hers: {} the floor; {"ride", "seat"} a Golem's shoulder; {"on"} a turret. `goes`:
## the one about to be blown up to make room, no longer counted (null: none).
func seat_for(p: Vector2, goes) -> Dictionary:
	if h.has("saddleguns"):
		for g in kit._up():
			if g["act"] == "arrive" or Vector2(g["x"], g["y"]).distance_to(p) > float(TK.SADDLE["snap"]):
				continue
			var taken: Array = kit.contraptions.filter(func(q): return up(q) and q != goes and q.get("ride") == g).map(func(q): return int(q["seat"]))
			for s in int(TK.SADDLE["most"]):
				if not taken.has(s):
					return {"ride": g, "seat": s}
	if h.has("totem"):
		var best = null
		var bd: float = TK.TOTEM["snap"]
		for q in kit.contraptions:
			if not up(q) or not grounded(q):
				continue
			var d := Vector2(q["x"], q["y"]).distance_to(p)
			# (the last of its tower, and going: nothing left to stand on)
			if d <= bd and not (q == goes and tower(q).size() == 1):
				bd = d
				best = q
		if best != null:
			return {"on": best}
	return {}


## The new one `c` set where seat_for said.
func sit(c: Dictionary, seat: Dictionary) -> void:
	if seat.has("ride"):
		c["ride"] = seat["ride"]
		c["seat"] = seat["seat"]
		told["saddle"] += 1
	elif seat.has("on"):
		var q: Dictionary = seat["on"]
		if not q.has("tw"):
			q["tw"] = q["id"]
			q["lvl"] = 0
		var high := tower(q).size()
		c["tw"] = q["tw"]
		c["lvl"] = high
		told["bolt"] += 1


## A tower with one gone from under it: the rest come down a storey, with a clang.
func settle() -> void:
	var seen := {}
	for c in kit.contraptions:
		if not c.has("tw") or not up(c) or seen.has(c["tw"]):
			continue
		seen[c["tw"]] = true
		var all := tower(c)
		var fell := false
		for k in all.size():
			var q: Dictionary = all[k]
			if int(q["lvl"]) != k:
				q["fell"] = 0.0
				q["fell_by"] = int(q["lvl"]) - k
				q["lvl"] = k
				fell = true
		if fell:
			told["drop"] += 1
			var low: Dictionary = all[0]
			kit._after(0.2, func() -> void:
				kit.hers("turret_down", "anvil", 0.6)
				kit._say({"t": "rigClang", "x": low["x"], "y": low["y"], "k": 1.3})
				kit._thump(2.0, Vector2(low["x"], low["y"])))


## The Golem one has blown up on: he staggers and shakes himself. He is not hurt.
func shaken(c: Dictionary) -> void:
	var g = c.get("ride")
	if g == null or not kit.golems.has(g) or g["act"] == "down":
		return
	g["shake"] = float(TK.SADDLE["shake"])
	told["shake"] += 1
	kit._after(0.12, func() -> void: kit._sfx("slam", 0.5))


# ----------------------------------------------------------------------------------------------------------------- crossfire

func marks(c: Dictionary, m) -> void:
	c["mark"] = m
	c["mark_at"] = h._clock


## How many of her turrets shoot at `m` now.
func at_it(m) -> Array:
	return kit.contraptions.filter(func(q): return up(q) and is_same(q.get("mark"), m) and h._clock - float(q["mark_at"]) <= float(TK.CROSS["secs"]))


func cross_k(m) -> float:
	var k := at_it(m).size()
	return 1.0 + minf(float(TK.CROSS["most"]), k * float(TK.CROSS["each"])) if k >= 2 else 1.0


## Of `near` (the nearest first), whom turret `c` shoots at: the nearest; with Crossfire, whoever the most of the others shoot at already;
## in a totem, each head one of its own, if there are as many.
func choose(c: Dictionary, near: Array) -> Array:
	if near.size() < 2:
		return near
	var first = near[0]
	if h.has("crossfire"):
		var top := 0
		for m in near:
			var k := at_it(m).filter(func(q): return q != c).size()
			if k > top:
				top = k
				first = m
	elif int(c.get("lvl", 0)) > 0:
		first = near[int(c["lvl"]) % near.size()]
	if first == near[0]:
		return near
	var out := near.duplicate()
	out.erase(first)
	out.push_front(first)
	return out


# ------------------------------------------------------------------------------------------------------------------- each step

func step(dt: float) -> void:
	for g in kit.golems:
		if float(g.get("shake", 0.0)) > 0.0:
			g["shake"] = maxf(0.0, float(g["shake"]) - dt)
	settle()
	var n := 0
	for c in kit.contraptions:
		if c.has("flame"):
			c["flame"] = float(c["flame"]) + dt
		if c.has("fell"):
			c["fell"] = float(c["fell"]) + dt
		if not up(c):
			continue
		if c.has("ride"):
			var g: Dictionary = c["ride"]
			if not kit.golems.has(g) or g["act"] == "down":
				# (he is gone from under it: it comes down where he stood)
				c.erase("ride")
				var p: Vector2 = kit._room_by(Vector2(c["x"], c["y"]))
				c["x"] = p.x
				c["y"] = p.y
				c["fell"] = 0.0
				c["fell_by"] = 2
			else:
				c["x"] = g["x"]
				c["y"] = g["y"]
			continue
		if int(c.get("lvl", 0)) > 0:
			continue
		if h.has("onthemarch"):
			_march(c, n, dt)
		elif c.get("march", false):
			c["march"] = false
		n += 1
	# (what is bolted on goes where its lowest goes)
	for c in kit.contraptions:
		if up(c) and int(c.get("lvl", 0)) > 0:
			var low: Dictionary = tower(c)[0]
			c["x"] = low["x"]
			c["y"] = low["y"]
			c["march"] = low.get("march", false)
			c["walked"] = low.get("walked", 0.0)
	if h.monsters != null:
		for d in h.monsters.decoys:
			if d.has("turret"):
				d["x"] = d["turret"]["x"]
				d["y"] = d["turret"]["y"]


## (On the March) The `n`th of those on the floor: its place behind her, the first at her back, the rest to either side of it; up and
## off when she is far from it, round what stands in the way, and settled when it is there.
func _march(c: Dictionary, n: int, dt: float) -> void:
	if float(c["t"]) < float(kit._C()["set"]):
		return
	var M: Dictionary = TK.MARCH
	var at := Vector2(c["x"], c["y"])
	var gap: float = at.distance_to(h.world)
	if not c.get("march", false):
		if gap > float(M["from"]):
			c["march"] = true
			c["stuck"] = 0.0
			c["via_t"] = 0.0
			kit.hers("turret_up", "trapSet", 0.35, -8.0)
		elif gap < 0.75 and kit.walked_way.length() > 0.1 and (at - h.world).dot(kit.walked_way) > 0.0:
			# (in her way: a hop aside)
			_go(c, at + Vector2(-kit.walked_way.y, kit.walked_way.x).normalized() * (0.8 if (at - h.world).cross(kit.walked_way) < 0.0 else -0.8), 5.0, dt)
			c["aside"] = 0.15
			return
		else:
			c["aside"] = maxf(0.0, float(c.get("aside", 0.0)) - dt)
			return
	c["aside"] = 0.0
	var side: float = [0.0, 0.85, -0.85, 1.6, -1.6][n % 5]
	var goal: Vector2 = h.world - h.face.rotated(side) * float(M["back"])
	if not kit._stands(goal):
		goal = h.world
	if at.distance_to(goal) <= float(M["to"]) or (goal == h.world and gap < 1.2):
		c["march"] = false
		kit._say({"t": "rigClang", "x": c["x"], "y": c["y"], "k": 0.7})
		kit.hers("turret_down", "trapSet", 0.3, -8.0)
		return
	var pace: float = h.SPEED * (1.0 + float(h.stats["move_speed"]) / 100.0) * float(M["pace"]) * clampf(0.6 + gap * 0.15, 0.8, 1.5)
	var went := _go(c, goal, pace, dt)
	c["stuck"] = float(c["stuck"]) + dt if went < pace * dt * 0.2 else 0.0
	if float(c["stuck"]) > float(M["stuck"]) or gap > 18.0:
		# (no way through, or left far behind: it comes down beside her)
		var p: Vector2 = kit._room_by(goal if kit._stands(goal) else h.world)
		c["x"] = p.x
		c["y"] = p.y
		c["stuck"] = 0.0
		c["fell"] = 0.0
		c["fell_by"] = 3
		told["hop"] += 1


## One step of `c` toward `goal`, by the floor's ways: how far it went.
func _go(c: Dictionary, goal: Vector2, pace: float, dt: float) -> float:
	var r := 0.3
	var at: Vector2 = kit._pop_out(Vector2(c["x"], c["y"]), r)
	c["via_t"] = float(c.get("via_t", 0.0)) - dt
	if float(c["via_t"]) <= 0.0:
		# (the way round looked for eight times a second, not every step)
		c["via_t"] = 0.12
		c["via"] = kit._way_round(at, goal, r)
	var via = c.get("via")
	if via != null and at.distance_to(via) < 0.12:
		c["via_t"] = 0.0
	var v: Vector2 = (via if via != null else goal) - at
	if v.length() < 1e-4:
		return 0.0
	var mv := v.normalized() * minf(v.length(), pace * dt)
	var was := at
	at = h.map.slide(at, r, mv)
	at = kit._round_corner(at, r, mv, was)
	var went := at.distance_to(was)
	c["x"] = at.x
	c["y"] = at.y
	c["walked"] = float(c.get("walked", 0.0)) + went
	told["walked"] += went
	c["mx"] = mv.x
	c["my"] = mv.y
	# (it looks where it goes, unless it has just shot)
	if went > 1e-4 and float(c["shot_age"]) > 0.5:
		c["fx"] = v.normalized().x
		c["fy"] = v.normalized().y
	return went


# --------------------------------------------------------------------------------------------------------------------- flames

## Turret `c` breathes at `near`'s first: all in its cone burnt, the farthest off its reach. False: nothing near.
func breathe(c: Dictionary, near: Array, reach: float, frac: float) -> bool:
	if near.is_empty():
		return false
	var F: Dictionary = TK.FLAME
	var at := Vector2(c["x"], c["y"])
	var i: int = c["skill"]
	var m = near[0]
	marks(c, m)
	var way: Vector2 = (m.world - at).normalized() if m.world.distance_to(at) > 0.05 else Vector2(c["fx"], c["fy"])
	c["fx"] = way.x
	c["fy"] = way.y
	c["flame"] = 0.0
	c["flame_far"] = reach
	c["flame_to"] = maxf(1.2, m.world.distance_to(at))
	told["flame"] += 1
	var hit := frac * float(F["share"])
	var in_it: Array = [m]
	for q in near.slice(1):
		var d: Vector2 = q.world - at
		if absf(way.angle_to(d)) <= float(F["wide"]) + asin(minf(1.0, q.r / maxf(q.r, d.length()))):
			in_it.append(q)
	for k in in_it.size():
		h.hit_monster(in_it[k], i, hit, k > 0)
	kit._brew_on(in_it, "burn", i, hit * float(F["burn"]))
	# (what her tree does with a bomb or a bolt, a flame does once a second)
	if h._clock - float(c.get("lick", -9.0)) >= 1.0 and is_instance_valid(m):
		c["lick"] = h._clock
		kit._sfx("fire", 0.35)
		kit.flame_does(m, i, frac)
	return true
