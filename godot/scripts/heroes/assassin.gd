## THE ASSASSIN'S KIT (heroes/assassin_class.gd: his switch, his class, his moves and where each number came from). OFF until he has
## seen him; `--assassin=1 --cls=assassin` plays him. His words in his moves as for every hero, every blow of his through the game's
## own (hero.gd _strike, hit_monster, _break_props: what is in front struck, the barrels, the bells, the doors in reach struck too):
##   STAB (tap): one dagger, then the other (`hand`), at what is in front, as the Strike finds its foe; each stab that lands marks
##     what it struck, one mark a stab, 8 at most; the marks gone 4 s after the last stab that marked it.
##   EXECUTE (hold): the marked enemy in front (as the Strike finds its foe, only those with marks): one blow of 60% for each mark on
##     it, and its marks are gone. With no marked enemy in front: nothing, nothing paid ("No marks" told).
##   DASH (swipe): a crouch, then across up to 6 tiles through enemies, each passed struck once for 60%, nothing reaching him.
## A STAND-IN: the Brawler's clips and his pictures (kit.gd picture: his punches, one hand then the other; his roll's pictures for the
## dash); it never goes live.
extends "res://scripts/heroes/kit.gd"

const AS := preload("res://scripts/heroes/assassin_class.gd")

## (which dagger strikes next, 0 his right, 1 his left; the stabs made and the executes, for the check)
var hand := 0
var stabs := 0
var executes := 0
var last_execute := {}
## (the marks: instance id -> {"m": the monster, "n": how many, "t": seconds left})
var marks := {}
var _deny := 0.0


func _init(hero) -> void:
	super(hero, AS.BODY)
	cls = "assassin"
	Talents.ready_up()


## How many marks are on `m` now.
func marks_on(m) -> int:
	if m == null or not is_instance_valid(m):
		return 0
	return int(marks.get(m.get_instance_id(), {}).get("n", 0))


func _mark(m) -> void:
	if m == null or not is_instance_valid(m) or m.dead:
		return
	var id: int = m.get_instance_id()
	var e: Dictionary = marks.get(id, {"m": m, "n": 0, "t": 0.0})
	e["n"] = mini(int(AS.TUNE["most"]), int(e["n"]) + 1)
	e["t"] = float(AS.TUNE["last"])
	marks[id] = e


func _step_own(dt: float) -> void:
	_deny = maxf(0.0, _deny - dt)
	for id in marks.keys():
		var e: Dictionary = marks[id]
		e["t"] = float(e["t"]) - dt
		if float(e["t"]) <= 0.0 or not is_instance_valid(e["m"]) or e["m"].dead:
			marks.erase(id)


## The marked enemy in front of him that the Execute would strike (the Strike's way of finding its foe, among the marked), or null.
func execute_target(from: Vector2, way: Vector2):
	var reach: float = float(Words.data()["skills"]["execute"]["range"]) * float(h.loadout.r(1)["size"])
	var best = null
	var best_score := INF
	for id in marks:
		var m = marks[id]["m"]
		if not is_instance_valid(m) or m.dead or m.state == "rise" or (h.monsters != null and h.monsters.shut_in(m)):
			continue
		var to: Vector2 = m.world - from
		var dist := to.length()
		var dot := way.dot(to / dist) if dist > 0.001 else 1.0
		if not ((dist <= reach + m.r and dot >= 0.35) or dist <= 0.9 + m.r):
			continue
		var score := dist - dot * 0.5
		if score < best_score:
			best_score = score
			best = m
	return best


## The Execute asked for: with no marked enemy in front, nothing, and nothing paid.
func _use_skill(i: int, at: Vector2) -> void:
	if i == 1 and str(_def(1)["kind"]) == "execute":
		var way: Vector2 = at - h.world
		way = way.normalized() if way.length() > 0.01 else h.face
		if execute_target(h.world, way) == null and execute_target(h.world, h.face) == null:
			if _deny <= 0.0:
				_deny = 0.8
				h._tell({"t": "text", "x": h.world.x, "y": h.world.y, "text": "No marks", "color": "#9ff6ff"})
			return
	super(i, at)


func _release_sound(def: Dictionary) -> void:
	if def["kind"] == "melee":
		h.sfx.play("swing", linear_to_db(0.7))
	else:
		super(def)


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
		# (one dagger, then the other; Twin, the other dagger a moment after: each stab that lands, a mark)
		for k in int(r["count"]):
			if k == 0:
				_stab(i, from, way, each, 0, echo)
			else:
				_after(0.13 * k, func() -> void: _stab(i, from if echo else h.world, way, each, k, echo))
	elif kind == "execute":
		var m = execute_target(from, way)
		if m == null:
			m = execute_target(from, h.face)
		if m != null:
			var n := marks_on(m)
			marks.erase(m.get_instance_id())
			var to_m: Vector2 = m.world - from
			var w: Vector2 = to_m.normalized() if to_m.length() > 0.01 else way
			_face(m.world)
			var life0: float = m.life
			# (the blow, the marks' worth (60% a mark), on the marked one itself, as the Strike's own blow lands (hero.gd _strike): told
			# as a swing, struck, landed, what the words behind it leave left, what is round it broken, Pulling's pull)
			var fr: float = each * n
			h._tell({"t": "swing", "x": from.x, "y": from.y, "dx": w.x, "dy": w.y, "reach": float(def["range"]) * float(r["size"]), "el": r["element"], "words": h.loadout.wfronts(i), "n": 0, "echo": echo})
			var at: Vector2 = m.world
			h.hit_monster(m, i, fr, false)
			if float(r["through"]) > 0.0 and h.last != null:
				h.last.pierce_on(i, m, at, w, fr * float(r["through"]))
			h._landed_on(i)
			h._break_props(i, at, 0.9)
			h.city.pull_in(i, at, 0.0, true)
			h._wake(i, at, 1.0, fr)
			executes += 1
			last_execute = {"marks": n, "frac": each * n, "life0": life0, "life1": m.life if is_instance_valid(m) else 0.0, "dead": not is_instance_valid(m) or m.dead}
			h.sfx.play("power", linear_to_db(0.8))
			_say({"t": "asExecute", "x": m.world.x if is_instance_valid(m) else from.x, "y": m.world.y if is_instance_valid(m) else from.y, "n": n})
	if primary and float(r["echo"]) > 0.0 and kind == "melee":
		var again := func() -> void: _deliver(i, from, to, float(h.loadout.r(i)["echo"]), false)
		h._echo_of(i, kind, from, way, again)
	if primary:
		_used(i, from, way, frac, true)


## One stab of dagger `hand`, at what is in front (the Strike's own blow, hero.gd _strike); a mark on what it struck.
func _stab(i: int, from: Vector2, way: Vector2, frac: float, k: int, echo: bool) -> void:
	var reach: float = float(_def(i)["range"]) * float(h.loadout.r(i)["size"])
	var m = h.monsters.strike_target(from, way, reach) if h.monsters != null else null
	var life0: float = m.life if m != null else 0.0
	h._strike(i, from, way, frac, k, echo, float(_def(i)["range"]))
	stabs += 1
	_say({"t": "asStab", "x": from.x, "y": from.y, "dx": way.x, "dy": way.y, "hand": hand})
	hand = 1 - hand
	if m != null and is_instance_valid(m) and (m.dead or m.life < life0):
		_mark(m)


# =====================================================================================================================
# THE DASH: the Shoulder Charge's (heroes/warrior_arms.gd _use_evasive, _move_step, _through), with no landing

func _use_evasive(at: Vector2, way: Vector2) -> void:
	var def := _def(2)
	at = _evasive_at(at, way)
	if charges[2] < 1:
		return
	if h.mana < h.mana_of(2):
		h.no_mana()
		return
	var land := _reach_point(at, float(def["range"]))
	if land.distance_to(h.world) < 0.5:
		if _deny <= 0.0:
			_deny = 0.8
			h.sfx.play("deny")
			h._tell({"t": "text", "x": h.world.x, "y": h.world.y, "text": "No room", "color": "#8c8090"})
		return
	_pay_evasive()
	combo = 0
	combo_t = 0.0
	swing_step = {}
	_face(at)
	h.sfx.play("dodge", -4.0)
	var x0: Vector2 = h.world
	var dir: Vector2 = (at - x0).normalized() if at.distance_to(x0) > 0.0 else h.face
	h._cast(2, "leap", x0, dir)
	h._boons(2)
	h._time_word_sound(2)
	h.last.dodge_surge(x0)
	move = {"t": 0.0, "dur": float(def["secs"]), "from": x0, "to": land, "crouch": float(def["crouch"]), "hit": []}
	h._act = "lunge"
	if h.move_safe():
		h._invuln = maxf(h._invuln, 0.06)
	h.sfx.play("lunge", -6.0)
	_say({"t": "asDash", "x": x0.x, "y": x0.y, "tx": land.x, "ty": land.y})


func _move_step(dt: float) -> void:
	move["t"] = float(move["t"]) + dt
	_anim_t += dt
	if h.move_safe():
		h._invuln = maxf(h._invuln, 0.06)
	# (the crouch: still, then sudden)
	var off: float = float(move["t"]) - float(move["crouch"])
	var k := clampf(off / float(move["dur"]), 0.0, 1.0)
	h.world = (move["from"] as Vector2).lerp(move["to"], k)
	if off > 0.0:
		_through()
	if k >= 1.0:
		move = {}
		h._act = ""
		_anim_t = 0.0


## Every enemy he passes struck once (the Shoulder Charge's reach to them); what else is in his way struck as every blow strikes it.
func _through() -> void:
	var hit: Array = move["hit"]
	var before := hit.size()
	var r: Dictionary = h.loadout.r(2)
	var reach: float = float(T["tune"]["heroRadius"]) + float(Talents.D["tune"]["drilledLunge"]["reach"])
	if h.monsters != null:
		for m in h.monsters.list:
			if not is_instance_valid(m) or m.dead or hit.has(m) or m.state == "rise" or h.monsters.shut_in(m):
				continue
			if m.world.distance_to(h.world) > m.r + reach:
				continue
			hit.append(m)
			h.hit_monster(m, 2, float(r["count_dmg"]), hit.size() > 1)
	if before == 0 and not hit.is_empty():
		h._landed_on(2)
	h._break_props(2, h.world, reach)


## (the dash: the Brawler's roll pictures, by how far through it he is; standing in his crouch)
func _own_picture(side: int) -> Array:
	if not move.is_empty():
		var n: int = h.art.count(side, 40)
		if n <= 0:
			return []
		var k: float = clampf((float(move["t"]) - float(move["crouch"])) / float(move["dur"]), 0.0, 1.0)
		return [40, mini(n - 1, floori(k * n))]
	return []


func _clear_own() -> void:
	marks.clear()
