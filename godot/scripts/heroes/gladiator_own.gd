## THE GLADIATOR'S OWN UNIQUES (heroes/new_uniques.gd: what each is and says): four swords, a wreath, sandals, a sash. Made by his kit (gladiator.gd `own_u`);
## it does nothing while none of them is worn. Every number of theirs stands in N.
##   OLD FAVOURITE  the crowd throws tridents alone (gladiator_kit.gd _throw); his stays where it struck, goes with whom it sticks in, and he who comes near has it again (`fetches`).
##   HEAVY HAUL     his net stays on its rope (`hauls`): out of reach of it he pulls it after him, along the way he came himself, so that it goes round every corner he went round; whom it holds goes
##                  with it, never through a wall nor through him. A boss, or whoever is too large, stays where it stands.
##   TO THE DEATH   the strongest his chain struck stays on it (`ties`): farther than the chain is long it is pulled after him; a boss is not.
##   UPROAR         his hold at full favour calls for spears (`uproar`): one after another, steep out of the stands, each at somebody near him.
##   LAUREL WREATH  every hit of his is stylish as long as he is not struck (`stylish`).
##   SAND SANDALS   his roll throws sand in their eyes (`roll_begins`): they miss (hero.gd _hurt_by asks `misses`).
##   LUCKY SASH     what he carries of the crowd's breaks in his place (`saves`).
## What of it is seen: heroes/gladiator_own_look.gd.
extends RefCounted

const N := {"stuck": 8.0, "fetch": 1.5, "trident": 3.0, "lies": 0.45,
	"haul": 5.0, "rope": 3.0, "tick": 0.5, "drag": 0.4, "large": 0.55, "bundle": 1.05, "quick": 15.0,
	"tie": 8.0, "leash": 4.0, "tied": 0.75, "snaps": 7.0,
	"rain": 4.0, "a_second": 5.0, "spear": 0.8, "rain_r": 6.0, "falls": 0.42, "stands": 1.1,
	"calm": 5.0,
	"sand_r": 2.5, "sand": 2.0, "miss": 0.5, "miss_boss": 0.25,
	"saved": 0.3}

var k   # gladiator.gd
var h   # hero.gd
## HEAVY HAUL: {q: the net (gladiator_kit.gd nets), at, way: his own way since, t, tick, taut}
var haul := {}
## TO THE DEATH: {m, t, taut}
var tie := {}
## UPROAR: {t, next, frac}; and the spears: {m, at, t, lean: -1 or 1, frac, down}
var rains: Array = []
var falling: Array = []
## LAUREL WREATH: seconds till every hit is stylish again
var bare_for := 0.0
## SAND SANDALS: {id of one: [it, till when]}
var sanded := {}
## (for the checks)
var count := {"fetched": 0, "dragged": 0.0, "tied": 0, "spears": 0, "missed": 0, "saved": 0}


func _init(kit) -> void:
	k = kit
	h = kit.h


func wears(id: String) -> bool:
	return h.uniques != null and not h.uniques.worn.is_empty() and h.uniques.wears(id)


func step(dt: float) -> void:
	bare_for = maxf(0.0, bare_for - dt)
	for id in sanded.keys():
		if not is_instance_valid(sanded[id][0]) or float(sanded[id][1]) < k._clock:
			sanded.erase(id)
	_drags(dt)
	_tied(dt)
	_rains(dt)


## How much more he does to `m`.
func more_to(m) -> float:
	return 1.0 + float(N["tied"]) if not tie.is_empty() and is_same(tie["m"], m) else 1.0


func stylish(whom: Array) -> bool:
	return wears("gllaurel") and bare_for <= 0.0 or whom.any(func(m): return is_instance_valid(m) and sandy(m))


func was_hit() -> void:
	if wears("gllaurel"):
		if bare_for <= 0.0:
			k._say({"t": "glLeaves", "x": h.world.x, "y": h.world.y})
		bare_for = float(N["calm"])


# --- OLD FAVOURITE ---

## (gladiator_kit.gd _spears) His trident `q` that stands where it struck: true, he has it again.
func fetches(q: Dictionary) -> bool:
	if not q["own"] or not wears("glold"):
		return false
	if q["last"] != null and is_instance_valid(q["last"]) and not q["last"].dead:
		q["at"] = q["last"].world
	if float(q["t"]) < float(N["lies"]) or k.arena != "" or not k.coming.is_empty() or not h.alive or not k.attack.is_empty() and int(k.attack["skill"]) == 1:
		return false
	if h.world.distance_to(q["at"]) > float(N["fetch"]) + (q["last"].r if q["last"] != null and is_instance_valid(q["last"]) and not q["last"].dead else 0.0):
		return false
	k.arena = "trident"
	k.had_last = "trident"
	k._toasted = false
	count["fetched"] += 1
	k.snd("gl_got_trident", "equip", linear_to_db(0.55))
	k._say({"t": "glFetched", "x": q["at"].x, "y": q["at"].y})
	return true


# --- HEAVY HAUL ---

func large(m) -> bool:
	return m.boss or m.r >= float(N["large"])


func hauls(q: Dictionary) -> void:
	haul = {"q": q, "at": q["at"], "way": [], "t": 0.0, "tick": 0.0, "taut": false, "frac": float(q["frac"]) / float(k.A["net"]["dmg"])}
	for e in q["caught"]:
		var m = e["m"]
		e["stays"] = large(m)
		e["off"] = ((m.world - (q["at"] as Vector2)) as Vector2).limit_length(float(N["bundle"]))


func _free(p: Vector2, r := 0.3) -> bool:
	return h.monsters.clear(p.x, p.y, r, false)


func _straight(a: Vector2, b: Vector2) -> bool:
	var n := ceili(a.distance_to(b) / 0.25)
	for i in range(1, n + 1):
		if not _free(a.lerp(b, float(i) / n), 0.26):
			return false
	return true


func _drags(dt: float) -> void:
	if haul.is_empty():
		return
	var q: Dictionary = haul["q"]
	haul["t"] = float(haul["t"]) + dt
	if float(haul["t"]) >= k.net_for(q) or not h.alive or not k.nets.has(q) or not (q["caught"] as Array).any(func(e): return is_instance_valid(e["m"]) and not e["m"].dead):
		if k.nets.has(q):
			q["t"] = maxf(float(q["t"]), float(k.A["net"]["air"]) + k.net_for(q))
		haul = {}
		return
	# (the net: pulled along his own way as soon as he is farther off than the rope is long; straight to him where nothing stands between)
	var at: Vector2 = haul["at"]
	var way: Array = haul["way"]
	if _straight(at, h.world):
		way.clear()
	elif way.is_empty() or h.world.distance_to(way[-1]) > 0.2:
		way.append(h.world)
	haul["taut"] = at.distance_to(h.world) > float(N["rope"]) - 0.15
	var go: float = float(N["quick"]) * dt
	while go > 0.0 and at.distance_to(h.world) > float(N["rope"]):
		var to: Vector2 = way[0] if not way.is_empty() else h.world
		var s: float = minf(minf(go, 0.1), at.distance_to(to))
		at = at.move_toward(to, s)
		go -= maxf(s, 0.001)
		if at.distance_to(to) < 0.02 and not way.is_empty():
			way.pop_front()
	haul["at"] = at
	q["at"] = at
	for e in q["caught"]:
		var m = e["m"]
		if e["stays"] or not is_instance_valid(m) or m.dead:
			continue
		var was: Vector2 = m.world
		_to(m, at + (e["off"] as Vector2), float(N["quick"]) * 1.1 * dt)
		count["dragged"] += was.distance_to(m.world)
	haul["tick"] = float(haul["tick"]) + dt
	if float(haul["tick"]) >= float(N["tick"]):
		haul["tick"] = float(haul["tick"]) - float(N["tick"])
		var n := 0
		for e in q["caught"]:
			if is_instance_valid(e["m"]) and not e["m"].dead:
				n += 1
				h.hit_monster(e["m"], 1, float(N["drag"]) * float(haul["frac"]), n > 1)


## `m` on toward `to`, as far as `go`, as a thrown one goes: along a wall, never into it; and never nearer to him than they have room for.
func _to(m, to: Vector2, go: float) -> void:
	var left := go
	while left > 0.0:
		var d: Vector2 = (to - m.world).limit_length(minf(left, 0.12))
		left -= 0.12
		if d.length() < 0.005:
			break
		var p: Vector2 = m.world + d
		var room: float = m.r + h.RADIUS + 0.12
		if p.distance_to(h.world) < room and p.distance_to(h.world) < m.world.distance_to(h.world):
			break
		var rr := minf(m.r, 0.42)
		if h.monsters.clear(p.x, m.world.y, rr, false):
			m.world.x = p.x
		if h.monsters.clear(m.world.x, p.y, rr, false):
			m.world.y = p.y
	m._place()


# --- TO THE DEATH ---

func ties(had: Array) -> void:
	var best = null
	for m in had:
		if is_instance_valid(m) and not m.dead and (best == null or _might(m) > _might(best)):
			best = m
	if best != null:
		tie = {"m": best, "t": float(N["tie"]) * float(h.loadout.r(1)["last"]), "taut": false}
		count["tied"] += 1


func _might(m) -> float:
	return float(m.max_life) * (100.0 if m.boss else 10.0 if m.elite else 1.0)


func _tied(dt: float) -> void:
	if tie.is_empty():
		return
	var m = tie["m"]
	tie["t"] = float(tie["t"]) - dt
	if not is_instance_valid(m) or m.dead or float(tie["t"]) <= 0.0 or not h.alive or m.world.distance_to(h.world) > float(N["snaps"]) and (not m.boss or not h.monsters.sees(h.world, m.world)):
		tie = {}
		k.snd("gl_got_chain", "chain_snap", linear_to_db(0.4))
		return
	# (a stride short of it: he goes on in this very step)
	var far: float = m.world.distance_to(h.world) - float(N["leash"]) + 0.18
	tie["taut"] = far > -0.25
	if far > 0.0 and not m.boss and m.thrown.is_empty():
		_to(m, m.world + (h.world - m.world).normalized() * far, far + 0.12)


# --- UPROAR ---

func uproar(frac: float, own: bool) -> void:
	if own:
		k.favour = 0.0
		k._toasted = false
		k.snd("gl_favour_full", "power", linear_to_db(0.9))
		k._say({"t": "glThrow", "x": h.world.x, "y": h.world.y})
		k.finishes.append({"share": 1.0, "hits": 0, "r": 0.0, "at": k._clock, "what": "uproar"})
		k._finished(1.0, k.foes().filter(func(m): return _reached(m)))
	rains.append({"t": float(N["rain"]) + 0.05, "next": 1.0 / float(N["a_second"]), "frac": frac})


func _reached(m) -> bool:
	return m.world.distance_to(h.world) <= float(N["rain_r"]) * maxf(1.0, float(h.loadout.r(1)["size"])) + m.r and h.monsters.friend_hurts(m) and h.monsters.friend_sees(h.world, m)


func _rains(dt: float) -> void:
	for i in range(rains.size() - 1, -1, -1):
		var q: Dictionary = rains[i]
		q["t"] = float(q["t"]) - dt
		q["next"] = float(q["next"]) - dt
		if float(q["next"]) <= 0.0 and h.alive:
			var near: Array = k.foes().filter(func(m): return m.state != "sleep" and _reached(m))
			if near.is_empty():
				near = k.foes().filter(func(m): return _reached(m))
			if near.is_empty():
				q["next"] = 0.0
			else:
				q["next"] = float(q["next"]) + 1.0 / float(N["a_second"])
				# (each at another, as long as there are others)
				var few := 99
				for m in near:
					few = mini(few, _on_way(m))
				var m = near.filter(func(o): return _on_way(o) == few).pick_random()
				falling.append({"m": m, "at": m.world, "t": 0.0, "lean": -1 if randf() < 0.5 else 1, "frac": float(q["frac"]) * float(N["spear"]), "down": false})
		if float(q["t"]) <= 0.0 or not h.alive:
			rains.remove_at(i)
	for i in range(falling.size() - 1, -1, -1):
		var q: Dictionary = falling[i]
		q["t"] = float(q["t"]) + dt
		var m = q["m"]
		var lives: bool = m != null and is_instance_valid(m) and not m.dead
		if not q["down"]:
			if lives:
				q["at"] = m.world
			if float(q["t"]) < float(N["falls"]):
				continue
			q["down"] = true
			if lives:
				count["spears"] += 1
				h.hit_monster(m, 1, float(q["frac"]), true)
				h._landed_on(1)
			k.snd("gl_trident_stuck", "atkSpear", linear_to_db(0.35))
			k._say({"t": "glSpear", "x": q["at"].x, "y": q["at"].y})
		elif float(q["t"]) > float(N["falls"]) + float(N["stands"]):
			falling.remove_at(i)


func _on_way(m) -> int:
	return falling.filter(func(q): return is_same(q["m"], m)).size()


# --- SAND SANDALS ---

func roll_begins() -> void:
	if not wears("glsand") or h.in_town:
		return
	var n := 0
	for m in k.foes():
		if m.state != "sleep" and m.world.distance_to(h.world) <= float(N["sand_r"]) + m.r and h.monsters.friend_sees(h.world, m):
			sanded[m.get_instance_id()] = [m, k._clock + float(N["sand"])]
			n += 1
	k._say({"t": "glSand", "x": h.world.x, "y": h.world.y, "r": float(N["sand_r"]), "n": n})


func sandy(m) -> bool:
	return m != null and sanded.has(m.get_instance_id()) and float(sanded[m.get_instance_id()][1]) >= k._clock


func misses(src) -> bool:
	if src == null or not is_instance_valid(src) or not sandy(src) or randf() >= float(N["miss_boss"] if src.boss else N["miss"]):
		return false
	count["missed"] += 1
	return true


# --- LUCKY SASH ---

## (hero.gd _hurt_by) He would be dead: false, he is.
func saves() -> bool:
	if not wears("glsash") or str(k.get("arena")) in ["", "<null>"]:
		return false
	k._say({"t": "glBroke", "x": h.world.x, "y": h.world.y, "what": k.arena})
	k.arena = ""
	k.catching = {}
	h.life = h.max_life * float(N["saved"])
	count["saved"] += 1
	k.snd("gl_got_chain", "chain_snap", linear_to_db(1.0))
	k.tell("Lucky")
	return true


func clear() -> void:
	haul = {}
	tie = {}
	rains.clear()
	falling.clear()
	sanded.clear()
	bare_for = 0.0
