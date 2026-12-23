## HOW THE DUNES' PACKS WAIT, AND HOW THEY NOTICE HIM (desert.gd's packs in plain sight): one sits, one draws a stone along his blade, one lies
## on his back, one stands turned away and is the last to turn. Dealt so that no two neighbours wait alike; and as he comes near they notice
## him one after another, the nearest first, each getting up in his own way (lists `situp`, `honeup`, `lieup`: src/art/desert_raider.ts,
## desert_jackal.ts). What a body's waiting is lies in its own a1["wait"], and folk.gd shows it.
extends RefCounted

const WAYS := {"dune_raider": ["hone", "back", "sit", "lie"], "dune_archer": ["sit", "back", "stand"], "dune_jackal": ["lie", "stand", "back"]}
## (how long one turned away takes to turn round; one who stood looking, to start)
const TURN := 0.22
const START := 0.1


## Each of `all` its way of waiting: never that of one within three tiles while there is another; the least used first.
static func deal(all: Array) -> void:
	var had: Array = []
	for m in all:
		if not is_instance_valid(m) or not WAYS.has(m.kind) or m.h2 == null or not (m.h2.a1 is Dictionary):
			continue
		var best := ""
		var least := 1e9
		for w in WAYS[m.kind]:
			var k := randf() * 0.4
			for o in had:
				if o[1] == w:
					var d: float = o[0].world.distance_to(m.world)
					k += 0.15 + (4.0 / (0.6 + d) if d < 3.0 else 0.0)
			if k < least:
				least = k
				best = w
		had.append([m, best])
		m.h2.a1["wait"] = {"way": best, "t": randf() * 4.0, "up": -1.0, "at": 0.0}


## Seen for the first time, far off: which way each looks. One with his back to the hero; the rest about their pack's middle, not one line.
static func face(all: Array, hero: Vector2) -> void:
	var mid := Vector2.ZERO
	for m in all:
		mid += m.world / all.size()
	for m in all:
		var w = _of(m)
		if w == null:
			continue
		var f: Vector2 = m.world - hero if w["way"] == "back" else (mid - m.world if m.world.distance_to(mid) > 0.6 else hero - m.world)
		m.face = f.normalized().rotated(randf_range(-0.5, 0.5))


static func _of(m):
	return m.h2.a1.get("wait") if is_instance_valid(m) and m.h2 != null and m.h2.a1 is Dictionary else null


static func clear(m) -> void:
	if _of(m) != null:
		m.h2.a1.erase("wait")


## They have noticed him: when each begins to get up. False: none of them waits so.
static func notice(all: Array, hero: Vector2) -> bool:
	var L: Array = all.filter(func(m): return _of(m) != null and not m.dead)
	if L.is_empty():
		return false
	L.sort_custom(func(a, b): return a.world.distance_squared_to(hero) < b.world.distance_squared_to(hero))
	var t := 0.0
	for back in [false, true]:
		for m in L:
			var w: Dictionary = _of(m)
			if (w["way"] == "back") == back:
				w["at"] = minf(t, 0.85) + randf() * 0.08
				t += 0.06
	return true


## `dt` on for all of them, noticing (since `since` seconds; under 0 not yet). How many wait still.
static func tick(all: Array, dt: float, since: float, hero: Vector2) -> int:
	var left := 0
	for m in all:
		var w = _of(m)
		if w == null or m.dead:
			continue
		w["t"] = float(w["t"]) + dt
		if since < 0.0:
			left += 1
			continue
		# (struck where he sits, he is up)
		if since >= float(w["at"]) or m.life < m.max_life:
			w["up"] = maxf(0.0, float(w["up"])) + dt
			var to: Vector2 = hero - m.world
			if to.length() > 0.1 and (w["way"] != "back" or float(w["up"]) > TURN * 0.5):
				m.face = to.normalized()
		var long: float = TURN if w["way"] == "back" else (START if w["way"] == "stand" else m.art.length(w["way"] + "up"))
		if float(w["up"]) >= long or m.life < m.max_life:
			clear(m)
			m.held_in = false
			m.wake_up()
		else:
			left += 1
	return left


## Its picture while it waits: {list, i}; none, {}.
static func shown(m, a1) -> Dictionary:
	var w = a1.get("wait")
	if w == null:
		return {}
	if w["way"] in ["back", "stand"]:
		return {"list": "idle", "i": int(float(w["t"]) * 30.0) % m.art.count(0, "idle")}
	if float(w["up"]) >= 0.0:
		return {"list": w["way"] + "up", "i": int(float(w["up"]) * 30.0)}
	return {"list": w["way"], "i": int(float(w["t"]) * 30.0) % m.art.count(0, w["way"])}
