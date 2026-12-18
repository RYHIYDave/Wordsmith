## THE NECROMANCER'S KIT (heroes/necromancer_class.gd: her switch, her class, her moves and where each number came from). OFF until he
## has seen her; `--necromancer=1 --cls=necromancer` plays her. Her words in her moves as for every hero, every blow of hers and her
## dead's through the game's own (hero.gd _strike, hit_monster, _blast: what is in reach struck, the props, the bells, the doors).
##   SCYTHE (tap): a sweep through every enemy in a wide arc (the Cleave's own way, hero.gd _strike). As she strikes, each of her dead
##     strikes too: the nearest enemy within 3 tiles of it, the skeleton stepping to it, for half of her hit (her tap's words).
##   HER DEAD: what she kills rises where it fell (not a boss), a skeleton of hers for 6 s, 5 at most (the oldest going). They do
##     nothing by themselves: they follow her, keeping within 2 tiles, and wait. THEY ARE HERS, NOT MONSTERS: they are kept here, in
##     `dead`, never in the monsters' list, so nothing that looks there finds them: not her blows, not the enemies' aim, not words that
##     seek enemies, not the camera, not a boss room's count of what is left in it. They are gone with the place (kit.gd clear: a
##     floor's end, the town), with her death, and are never saved; in a boss's picture (h.scene_pace) they stand still and do not age.
##   THE DEAD'S CHARGE (hold): every one of them runs at the spot she aims (6.5 tiles at most, as near as she can see) at 12 tiles a
##     second, and bursts into bone there (or where a wall stops it), 1.6 tiles round, 90% (her hold's words). With none standing:
##     nothing, nothing paid, "No dead" told in cyan.
##   GLIDE (swipe): to the one of her dead nearest where she swipes, within 6 tiles, and it to where she was; with none there, a plain
##     glide as far, stopping at a wall. 0.3 s across, nothing reaching her.
## A STAND-IN: the Mage's clips and pictures (her glide in the Mage's roll pictures); it never goes live.
extends "res://scripts/heroes/kit.gd"

const NC := preload("res://scripts/heroes/necromancer_class.gd")

## (her dead: {"id", "x", "y", "t": seconds left, "state": "follow" or "charge", "tx", "ty", "frac", "slot"})
var dead: Array = []
var _next := 0
var _deny := 0.0
## (for the check: risen, strikes of the dead, bursts, swaps)
var risen := 0
var dead_strikes := 0
var bursts := 0
var swaps := 0


func _init(hero) -> void:
	super(hero, NC.BODY)
	cls = "necromancer"


## (a kill of hers, hero.gd killed) It rises as one of her dead, where it fell: not a boss.
func on_kill(m) -> void:
	if m == null or not is_instance_valid(m) or m.boss:
		return
	raise_at(m.world)


func raise_at(at: Vector2) -> void:
	_next += 1
	dead.append({"id": _next, "x": at.x, "y": at.y, "t": float(NC.TUNE["life"]), "state": "follow", "slot": _next % int(NC.TUNE["most"])})
	while dead.size() > int(NC.TUNE["most"]):
		dead.pop_front()
	risen += 1
	_say({"t": "ncRise", "x": at.x, "y": at.y})


func _step_own(dt: float) -> void:
	_deny = maxf(0.0, _deny - dt)
	if not h.alive:
		dead.clear()
		return
	# (in a boss's picture: still, not ageing)
	if h.scene_pace > 0.0:
		return
	for k in range(dead.size() - 1, -1, -1):
		var d: Dictionary = dead[k]
		var at := Vector2(d["x"], d["y"])
		if d["state"] == "charge":
			var to := Vector2(d["tx"], d["ty"])
			var far := at.distance_to(to)
			var go := minf(far, float(_def(1)["speed"]) * dt)
			var n: Vector2 = at + (to - at) / maxf(0.001, far) * go
			if far <= 0.05 or not h._clear(n.x, n.y):
				dead.remove_at(k)
				_burst(at, float(d["frac"]))
				continue
			d["x"] = n.x
			d["y"] = n.y
			continue
		d["t"] = float(d["t"]) - dt
		if float(d["t"]) <= 0.0:
			dead.remove_at(k)
			_say({"t": "ncGone", "x": at.x, "y": at.y})
			continue
		# (they follow her, each to its own place round her, and wait)
		var a := float(d["slot"]) / float(NC.TUNE["most"]) * TAU
		var slot: Vector2 = h.world + Vector2(cos(a), sin(a)) * 1.2
		var dd := at.distance_to(h.world)
		if dd > 10.0:
			d["x"] = slot.x
			d["y"] = slot.y
		elif dd > float(NC.TUNE["near"]) or at.distance_to(slot) > 0.3:
			var step: Vector2 = (slot - at)
			var n: Vector2 = at + step / maxf(0.001, step.length()) * minf(step.length(), float(NC.TUNE["pace"]) * dt)
			if h._clear(n.x, n.y) or dd > float(NC.TUNE["near"]):
				d["x"] = n.x
				d["y"] = n.y


## One of her dead bursts into bone at `at` (her hold's words: hero.gd _blast).
func _burst(at: Vector2, frac: float) -> void:
	var rad: float = float(_def(1)["radius"]) * float(h.loadout.r(1)["size"])
	bursts += 1
	h.sfx.play("explode", linear_to_db(0.5))
	_say({"t": "ncBurst", "x": at.x, "y": at.y, "r": rad})
	h._blast(1, at, rad, frac, "blast", true, -4.0)


## The dead's charge asked for with none standing: nothing, nothing paid.
func _use_skill(i: int, at: Vector2) -> void:
	if i == 1 and str(_def(1)["kind"]) == "deadcharge" and dead.filter(func(d): return d["state"] == "follow").is_empty():
		if _deny <= 0.0:
			_deny = 0.8
			h._tell({"t": "text", "x": h.world.x, "y": h.world.y, "text": "No dead", "color": "#9ff6ff"})
		return
	super(i, at)


func _deliver(i: int, from: Vector2, to: Vector2, frac: float, primary: bool) -> void:
	var r: Dictionary = h.loadout.r(i)
	var def := _def(i)
	var way := to - from
	way = way / way.length() if way.length() >= 0.01 else h.face
	var each: float = frac * float(r["count_dmg"])
	var echo := not primary
	var kind := str(def["kind"])
	h._cast(i, kind, from, way, echo)
	if primary:
		h._time_word_sound(i)
	if kind == "melee":
		# (her scythe; Twin, a second sweep a moment after: each sweep her dead strike with her)
		for k in int(r["count"]):
			if k == 0:
				h._strike(i, from, way, each, 0, echo, float(def["range"]))
				_dead_strike(i, each)
			else:
				_after(0.13 * k, func() -> void:
					h._strike(i, from if echo else h.world, way, each, k, echo, float(def["range"]))
					_dead_strike(i, each))
	elif kind == "deadcharge":
		var spot := _reach_point(to, float(def["range"]))
		for d in dead:
			if d["state"] == "follow":
				d["state"] = "charge"
				d["tx"] = spot.x
				d["ty"] = spot.y
				d["frac"] = each
		_say({"t": "ncCharge", "x": spot.x, "y": spot.y})
	if primary and float(r["echo"]) > 0.0 and kind == "melee":
		var again := func() -> void: _deliver(i, from, to, float(h.loadout.r(i)["echo"]), false)
		h._echo_of(i, kind, from, way, again)
	if primary:
		_used(i, from, way, frac, true)


## As she strikes, each of her dead strikes: the nearest enemy within 3 tiles of it, stepping to it, for half her hit.
func _dead_strike(i: int, frac: float) -> void:
	if h.monsters == null:
		return
	for d in dead:
		if d["state"] != "follow":
			continue
		var at := Vector2(d["x"], d["y"])
		var best = null
		var bd: float = float(NC.TUNE["reach"])
		for o in h.monsters.list:
			if not is_instance_valid(o) or o.dead or o.state == "rise" or h.monsters.shut_in(o):
				continue
			var dd: float = o.world.distance_to(at) - float(o.r)
			if dd < bd:
				bd = dd
				best = o
		if best == null:
			continue
		var to: Vector2 = best.world - (best.world - at).normalized() * (float(best.r) + 0.4)
		if h._clear(to.x, to.y):
			d["x"] = to.x
			d["y"] = to.y
		dead_strikes += 1
		_say({"t": "ncStrike", "x0": at.x, "y0": at.y, "x1": best.world.x, "y1": best.world.y})
		h.hit_monster(best, i, frac * float(NC.TUNE["share"]), true)


# =====================================================================================================================
# THE GLIDE

func _use_evasive(at: Vector2, way: Vector2) -> void:
	var def := _def(2)
	at = _evasive_at(at, way)
	var reach: float = float(def["range"])
	var pick = null
	var pd := INF
	for d in dead:
		if d["state"] != "follow":
			continue
		var p := Vector2(d["x"], d["y"])
		if p.distance_to(h.world) > reach or not h._clear(p.x, p.y):
			continue
		if p.distance_to(at) < pd:
			pd = p.distance_to(at)
			pick = d
	if not _pay_evasive():
		return
	var x0: Vector2 = h.world
	var end: Vector2
	if pick != null:
		end = Vector2(pick["x"], pick["y"])
	else:
		var dir: Vector2 = (at - x0).normalized() if at.distance_to(x0) > 0.01 else h.face
		end = x0
		var go := 0.0
		while go < reach:
			var n: Vector2 = end + dir * 0.15
			if not h._clear(n.x, n.y):
				break
			end = n
			go += 0.15
	_face(end)
	h.sfx.play("warp", linear_to_db(0.6))
	h._cast(2, "warp", x0, (end - x0).normalized() if end.distance_to(x0) > 0.01 else h.face)
	h._boons(2)
	h._time_word_sound(2)
	h.last.dodge_surge(x0)
	move = {"from": x0, "to": end, "t": 0.0, "dur": float(NC.TUNE["glide"]), "swap": pick["id"] if pick != null else -1}
	h._act = "lunge"
	h._invuln = maxf(h._invuln, 0.06)
	_say({"t": "ncGlide", "x": x0.x, "y": x0.y, "tx": end.x, "ty": end.y})


func _move_step(dt: float) -> void:
	move["t"] = float(move["t"]) + dt
	h._invuln = maxf(h._invuln, 0.06)
	var k := clampf(float(move["t"]) / float(move["dur"]), 0.0, 1.0)
	h.world = (move["from"] as Vector2).lerp(move["to"], k * (2.0 - k))
	if k >= 1.0:
		var id: int = move["swap"]
		var x0: Vector2 = move["from"]
		move = {}
		h._act = ""
		_anim_t = 0.0
		for d in dead:
			if int(d["id"]) == id:
				d["x"] = x0.x
				d["y"] = x0.y
				swaps += 1
				_say({"t": "ncSwap", "x": x0.x, "y": x0.y})


func _own_picture(side: int) -> Array:
	if not move.is_empty():
		var n: int = h.art.count(side, 40)
		if n <= 0:
			return []
		return [40, mini(n - 1, floori(float(move["t"]) / float(move["dur"]) * n))]
	return []


func _clear_own() -> void:
	dead.clear()
