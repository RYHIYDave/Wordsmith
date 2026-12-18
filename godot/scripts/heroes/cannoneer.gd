## THE CANNONEER'S KIT (heroes/cannoneer_class.gd: his switch, his class, his moves and where each number came from). OFF until he
## has seen him; `--cannoneer=1 --cls=cannoneer` plays him. His words in his moves as for every hero; every shot of his stepped as
## every hero's is (kit.gd _step_shots: stopped at a wall it rings a bell and breaks a barrel there), every burst laid as every
## hero's (hero.gd _blast: what is in it struck, the props, the bells, the doors in it too):
##   CANNON SHOT (tap): a slow, heavy ball; it bursts where it strikes (kit.gd _shot_hit, the Mage's Ball's burst: its look "ball").
##   POWDER KEG (hold): a keg put down at his feet; 3 s after it goes off; 3 lie at most, the oldest taken up.
##   DODGE (swipe): the plain roll: 3 tiles, quick at first and slowing, nothing touching him its first 0.22 s.
## A STAND-IN: the Warrior's clips and his pictures (kit.gd picture; the Warrior's roll pictures for the dodge); it never goes live.
extends "res://scripts/heroes/kit.gd"

const CN := preload("res://scripts/heroes/cannoneer_class.gd")

## (his kegs lying: {"x", "y", "t": seconds left, "skill", "frac", "id"}; the shots fired, the kegs laid and gone off, for the check)
var kegs: Array = []
var fired := 0
var laid := 0
var blown := 0
var _next := 0


func _init(hero) -> void:
	super(hero, CN.BODY)
	cls = "cannoneer"


func _release_sound(def: Dictionary) -> void:
	if def["kind"] == "projectile":
		h.sfx.play("explode", linear_to_db(0.45))
		h.sfx.play("shot", linear_to_db(0.9))
	else:
		super(def)


func _deliver(i: int, from: Vector2, to: Vector2, frac: float, primary: bool) -> void:
	var r: Dictionary = h.loadout.r(i)
	var def := _def(i)
	var way := to - from
	way = way / way.length() if way.length() >= 0.01 else h.face
	var each: float = frac * float(r["count_dmg"])
	var words: Array = h.loadout.wfronts(i)
	var echo := not primary
	var kind := str(def["kind"])
	h._cast(i, kind, from, way, echo)
	if primary:
		h._time_word_sound(i)
	if kind == "projectile":
		# (the ball: slow and heavy; Twin, a pair a little fanned, one list of who they have hit between them)
		var base := atan2(way.y, way.x)
		var n: int = r["count"]
		var hit: Array = []
		var sp: float = float(r["proj_speed"]) if float(r.get("proj_speed", 0.0)) > 0.0 else float(def["speed"])
		for k in n:
			var a := base + (0.0 if n == 1 else (k - (n - 1) / 2.0) * 0.16)
			var u := Vector2(cos(a), sin(a))
			shots.append({"x": from.x + u.x * 0.4, "y": from.y + u.y * 0.4, "vx": u.x * sp, "vy": u.y * sp,
				"r": minf(0.6, float(def["radius"]) * float(r["size"])), "dist": float(def["range"]), "dmg": each, "element": Words.look_el(r["element"]),
				"pierce": bool(r["pierce"]), "hit": hit, "volley": n > 1, "skill": i, "trail": 0.0, "words": words, "age": 0.0, "n": k, "flown": 0.0,
				"look": "ball", "cannon": true})
		fired += 1
		h._shake = maxf(h._shake, 0.08)
	elif kind == "keg":
		# (at his feet; Twin, a second beside it)
		var side := Vector2(-way.y, way.x) * float(CN.TUNE["twinApart"])
		for k in int(r["count"]):
			var at: Vector2 = from + side * (k - (int(r["count"]) - 1) / 2.0)
			if not h._clear(at.x, at.y):
				at = from
			_lay(i, at, each)
	if primary and float(r["echo"]) > 0.0:
		var again := func() -> void: _deliver(i, from, to, float(h.loadout.r(i)["echo"]), false)
		h._echo_of(i, kind, from, way, again)
	if primary:
		_used(i, from, way, frac, true)


func _lay(i: int, at: Vector2, frac: float) -> void:
	_next += 1
	kegs.append({"x": at.x, "y": at.y, "t": float(CN.TUNE["fuse"]), "skill": i, "frac": frac, "id": _next})
	while kegs.size() > int(CN.TUNE["most"]) * int(h.loadout.r(i)["count"]):
		kegs.pop_front()
	laid += 1
	h.sfx.play("trapSet")
	_say({"t": "cnKeg", "x": at.x, "y": at.y})


func _step_own(dt: float) -> void:
	for k in range(kegs.size() - 1, -1, -1):
		var g: Dictionary = kegs[k]
		g["t"] = float(g["t"]) - dt
		if float(g["t"]) <= 0.0:
			kegs.remove_at(k)
			_boom(g)


## A keg goes off: a burst as every hero's (hero.gd _blast), its words', 1.6 tiles round.
func _boom(g: Dictionary) -> void:
	var i: int = g["skill"]
	var at := Vector2(g["x"], g["y"])
	var rad: float = float(_def(i)["radius"]) * float(h.loadout.r(i)["size"])
	blown += 1
	h.sfx.play("trapBoom")
	h.kick(2.0)
	_say({"t": "cnBoom", "x": at.x, "y": at.y, "r": rad})
	h._blast(i, at, rad, float(g["frac"]), "blast", true, -4.0)


# =====================================================================================================================
# THE DODGE: the plain roll (roll.gd ROLL)

func _use_evasive(at: Vector2, way: Vector2) -> void:
	var def := _def(2)
	at = _evasive_at(at, way)
	if not _pay_evasive():
		return
	_face(at)
	h.sfx.play("dodge", -4.0)
	var x0: Vector2 = h.world
	var dir: Vector2 = (at - h.world).normalized()
	h._cast(2, "roll", x0, dir)
	h._boons(2)
	h._time_word_sound(2)
	h.last.dodge_surge(x0)
	var end := x0
	var go := 0.0
	while go < float(def["range"]):
		var n: Vector2 = end + dir * 0.15
		if not h._clear(n.x, n.y):
			break
		end = n
		go += 0.15
	move = {"from": x0, "to": end, "t": 0.0, "dur": float(CN.TUNE["secs"])}
	h._act = "lunge"
	h._invuln = maxf(h._invuln, 0.06)


func _move_step(dt: float) -> void:
	move["t"] = float(move["t"]) + dt
	# (nothing touches him for its first part)
	if float(move["t"]) <= float(CN.TUNE["safe"]):
		h._invuln = maxf(h._invuln, 0.06)
	var k := clampf(float(move["t"]) / float(move["dur"]), 0.0, 1.0)
	# (quick at first and slowing)
	var e := 1.0 - (1.0 - k) * (1.0 - k)
	h.world = (move["from"] as Vector2).lerp(move["to"], e)
	if k >= 1.0:
		move = {}
		h._act = ""
		_anim_t = 0.0


func _own_picture(side: int) -> Array:
	if not move.is_empty():
		var n: int = h.art.count(side, 40)
		if n <= 0:
			return []
		return [40, mini(n - 1, floori(float(move["t"]) / float(move["dur"]) * n))]
	return []


func _clear_own() -> void:
	kegs.clear()
